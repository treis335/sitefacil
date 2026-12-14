import { NextResponse } from "next/server";
import { sbAdmin } from "@/lib/db";
import { permitirPedidoPorIdentificador } from "@/lib/rateLimit";
import { criarPropostaPrivada } from "@/lib/propostas";
import { formatoChaveIntegracao, hashChaveIntegracao } from "@/lib/integracaoToken";

export const dynamic = "force-dynamic";

const resposta = (erro: string, status: number) =>
  NextResponse.json({ erro }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const autorizacao = req.headers.get("authorization") ?? "";
  const token = autorizacao.startsWith("Bearer ") ? autorizacao.slice(7).trim() : "";
  if (!formatoChaveIntegracao(token)) return resposta("Credenciais inválidas.", 401);

  const sb = sbAdmin();
  const { data: integracao, error } = await sb.from("propostas_integracoes")
    .select("id,scopes,ativo,revogado_em,limite_hora,parceiro_ref")
    .eq("key_hash", hashChaveIntegracao(token)).maybeSingle();
  if (error) return resposta("Serviço temporariamente indisponível.", 503);
  if (!integracao || !integracao.ativo || integracao.revogado_em) return resposta("Credenciais inválidas.", 401);

  const scopes = Array.isArray(integracao.scopes) ? integracao.scopes as string[] : [];
  if (!scopes.includes("propostas:create")) return resposta("A integração não tem permissão para criar propostas.", 403);
  const origem = scopes.includes("prospeccao:create") ? "prospeccao" : "api";

  try {
    const permitido = await permitirPedidoPorIdentificador("integracao-proposta:" + integracao.id, integracao.limite_hora, 3600);
    if (!permitido) return resposta("Limite de utilização atingido. Tente mais tarde.", 429);
  } catch {
    return resposta("Serviço temporariamente indisponível.", 503);
  }

  const raw = await req.text();
  if (raw.length > 30_000) return resposta("Pedido demasiado grande.", 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return resposta("JSON inválido.", 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return resposta("Dados inválidos.", 400);

  try {
    const proposta = await criarPropostaPrivada(body, {
      parceiroRef: integracao.parceiro_ref ?? "",
      criadoPor: null,
      origem,
    });
    await Promise.allSettled([
      sb.from("propostas_integracoes").update({ ultimo_uso_em: new Date().toISOString() }).eq("id", integracao.id),
      sb.from("propostas_integracoes_logs").insert({ integracao_id: integracao.id, http_status: 201 }),
    ]);
    return NextResponse.json(proposta, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const mensagem = (e as Error).message;
    const status = mensagem === "Não foi possível criar a proposta." ? 503 : 400;
    await sb.from("propostas_integracoes_logs").insert({ integracao_id: integracao.id, http_status: status }).then(() => {}).catch(() => {});
    return resposta(mensagem, status);
  }
}
