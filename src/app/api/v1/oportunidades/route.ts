import { NextResponse } from "next/server";
import { sbAdmin } from "@/lib/db";
import { permitirPedidoPorIdentificador } from "@/lib/rateLimit";
import { formatoChaveIntegracao, hashChaveIntegracao } from "@/lib/integracaoToken";

export const dynamic = "force-dynamic";

const responder = (erro: string, status: number) =>
  NextResponse.json({ erro }, { status, headers: { "Cache-Control": "no-store" } });

const texto = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, max) : "";

const urlHttp = (v: string) => {
  try { const u = new URL(v); return u.protocol === "https:" || u.protocol === "http:"; }
  catch { return false; }
};
const urlGoogleMaps = (v: string) => {
  try {
    const u = new URL(v);
    const host = u.hostname.toLowerCase();
    const pathname = u.pathname.toLowerCase();
    const googleHost = host.startsWith("google.") || host.includes(".google.");
    const mapsPath = pathname === "/maps" || pathname.startsWith("/maps/");
    return host === "maps.app.goo.gl" ||
      (host === "goo.gl" && mapsPath) ||
      (googleHost && mapsPath);
  } catch { return false; }
};

export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!formatoChaveIntegracao(token)) return responder("Credenciais inválidas.", 401);

  const sb = sbAdmin();
  const { data: integracao, error: erroAuth } = await sb.from("propostas_integracoes")
    .select("id,scopes,ativo,revogado_em,limite_hora")
    .eq("key_hash", hashChaveIntegracao(token)).maybeSingle();
  if (erroAuth) return responder("Serviço temporariamente indisponível.", 503);
  if (!integracao || !integracao.ativo || integracao.revogado_em) return responder("Credenciais inválidas.", 401);
  const scopes = Array.isArray(integracao.scopes) ? integracao.scopes as string[] : [];
  if (!scopes.includes("prospeccao:create")) return responder("A integração não tem permissão para registar oportunidades.", 403);

  try {
    const permitido = await permitirPedidoPorIdentificador("integracao-lead:" + integracao.id, integracao.limite_hora, 3600);
    if (!permitido) return responder("Limite de utilização atingido. Tente mais tarde.", 429);
  } catch { return responder("Serviço temporariamente indisponível.", 503); }

  const declarado = Number(req.headers.get("content-length") ?? 0);
  if (declarado > 12000) return responder("Pedido demasiado grande.", 413);
  let raw = "";
  if (req.body) {
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 12000) { await reader.cancel().catch(() => {}); return responder("Pedido demasiado grande.", 413); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.byteLength; }
    raw = new TextDecoder().decode(bytes);
  }
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return responder("JSON inválido.", 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return responder("Dados inválidos.", 400);
  const b = body as Record<string, unknown>;
  const nome = texto(b.nome,120);
  const tipo = texto(b.tipo,60);
  const cidade = texto(b.cidade,100);
  const telefone = texto(b.telefone,40);
  const email = texto(b.email,160).toLowerCase();
  const natureza = texto(b.natureza_entidade,30) || "desconhecida";
  const fonte = texto(b.origem_nome,100);
  const fonteUrl = texto(b.origem_url,500);
  const licenca = texto(b.origem_licenca,300);
  const notas = texto(b.notas,1000);
  if (b.website_ausente_confirmado !== true || texto(b.website_url,500)) {
    return responder("Só são aceites oportunidades com ausência de website próprio confirmada.", 422);
  }
  if (/google maps/i.test(fonte) || urlGoogleMaps(fonteUrl)) return responder("Google Maps não é uma fonte autorizada para esta integração.", 400);
  if (b.fonte_confirmada !== true || nome.length < 2 || tipo.length < 2 || cidade.length < 2 || fonte.length < 2 || licenca.length < 5 || !urlHttp(fonteUrl)) {
    return responder("Dados incompletos ou fonte não confirmada.", 400);
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return responder("Email inválido.", 400);
  if (!["pessoa_coletiva","pessoa_singular","desconhecida"].includes(natureza)) return responder("Natureza da entidade inválida.", 400);

  const { data: existente, error: erroDuplicado } = await sb.from("prospeccao_leads").select("id")
    .ilike("nome_negocio",nome).ilike("cidade",cidade).limit(1).maybeSingle();
  if (erroDuplicado) return responder("Não foi possível verificar duplicados.", 503);
  if (existente) return responder("Esta oportunidade já está registada.", 409);

  const { data, error } = await sb.from("prospeccao_leads").insert({
    nome_negocio:nome,tipo_negocio:tipo,cidade,telefone,email,website_url:"",
    website_ausente_verificado_em:new Date().toISOString(),
    natureza_entidade:natureza,origem_nome:fonte,origem_url:fonteUrl,origem_licenca:licenca,
    origem_verificada_em:new Date().toISOString(),origem_integracao_id:integracao.id,origem_tipo:"api",
    notas,criado_por:null
  }).select("id").single();
  const status = error || !data ? (error?.code === "23505" ? 409 : 503) : 201;
  await Promise.allSettled([
    sb.from("propostas_integracoes").update({ultimo_uso_em:new Date().toISOString()}).eq("id",integracao.id),
    sb.from("propostas_integracoes_logs").insert({integracao_id:integracao.id,http_status:status})
  ]);
  if (status === 409) return responder("Esta oportunidade já está registada.",409);
  if (status !== 201 || !data) return responder("Não foi possível guardar a oportunidade.",503);
  return NextResponse.json({id:data.id,estado:"novo"}, {status:201,headers:{"Cache-Control":"no-store"}});
}
