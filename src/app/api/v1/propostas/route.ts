import { NextResponse } from "next/server";
import { sbAdmin, db } from "@/lib/db";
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

  const tamanhoDeclarado = Number(req.headers.get("content-length") ?? 0);
  if (tamanhoDeclarado > 30_000) return resposta("Pedido demasiado grande.", 413);
  let raw = "";
  if (req.body) {
    const leitor = req.body.getReader();
    const partes: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await leitor.read();
      if (done) break;
      total += value.byteLength;
      if (total > 30_000) {
        await leitor.cancel().catch(() => {});
        return resposta("Pedido demasiado grande.", 413);
      }
      partes.push(value);
    }
    const combinado = new Uint8Array(total);
    let offset = 0;
    for (const parte of partes) { combinado.set(parte, offset); offset += parte.byteLength; }
    raw = new TextDecoder().decode(combinado);
  }
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return resposta("JSON inválido.", 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return resposta("Dados inválidos.", 400);

  const parceiroRef = integracao.parceiro_ref ?? "";
  if (parceiroRef) {
    try {
      if (!(await db.parceiroPorCodigo(parceiroRef))) return resposta("O parceiro associado já não está ativo.", 403);
    } catch {
      return resposta("Não foi possível validar o parceiro associado.", 503);
    }
  }

  try {
    const proposta = await criarPropostaPrivada(body, {
      parceiroRef,
      criadoPor: null,
      origem,
      integracaoId: integracao.id,
    });
    await Promise.allSettled([
      sb.from("propostas_integracoes").update({ ultimo_uso_em: new Date().toISOString() }).eq("id", integracao.id),
      sb.from("propostas_integracoes_logs").insert({ integracao_id: integracao.id, http_status: 201 }),
    ]);
    return NextResponse.json(proposta, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const mensagem = (e as Error).message;
    const status = mensagem === "Não foi possível criar a proposta." ? 503 : 400;
    try { await sb.from("propostas_integracoes_logs").insert({ integracao_id: integracao.id, http_status: status }); } catch {}
    return resposta(mensagem, status);
  }
}
