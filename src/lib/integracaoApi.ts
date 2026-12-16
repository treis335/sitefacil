import { NextResponse } from "next/server";
import { sbAdmin } from "@/lib/db";
import { permitirPedidoPorIdentificador } from "@/lib/rateLimit";
import { formatoChaveIntegracao, hashChaveIntegracao } from "@/lib/integracaoToken";

type IntegracaoLeitura = {
  id: string;
  scopes: unknown;
  ativo: boolean;
  revogado_em: string | null;
  limite_hora: number;
};

type ResultadoAutenticacao =
  | { sb: ReturnType<typeof sbAdmin>; integracao: IntegracaoLeitura; resposta?: never }
  | { resposta: NextResponse; sb?: never; integracao?: never };

const resposta = (erro: string, status: number) =>
  NextResponse.json({ erro }, { status, headers: { "Cache-Control": "no-store" } });

export async function autenticarIntegracaoLeitura(
  req: Request,
  scope: "propostas:read" | "prospeccao:read",
): Promise<ResultadoAutenticacao> {
  const autorizacao = req.headers.get("authorization") ?? "";
  const token = autorizacao.startsWith("Bearer ") ? autorizacao.slice(7).trim() : "";
  if (!formatoChaveIntegracao(token)) return { resposta: resposta("Credenciais inválidas.", 401) };

  let sb: ReturnType<typeof sbAdmin>;
  try {
    sb = sbAdmin();
    const { data, error } = await sb.from("propostas_integracoes")
      .select("id,scopes,ativo,revogado_em,limite_hora")
      .eq("key_hash", hashChaveIntegracao(token)).maybeSingle();
    if (error) return { resposta: resposta("Serviço temporariamente indisponível.", 503) };
    if (!data || !data.ativo || data.revogado_em) return { resposta: resposta("Credenciais inválidas.", 401) };
    const integracao = data as IntegracaoLeitura;
    const scopes = Array.isArray(integracao.scopes) ? integracao.scopes as string[] : [];
    if (!scopes.includes(scope)) return { resposta: resposta("A integração não tem permissão para consultar este recurso.", 403) };

    const permitido = await permitirPedidoPorIdentificador(
      "integracao-leitura:" + integracao.id,
      integracao.limite_hora,
      3600,
    );
    if (!permitido) return { resposta: resposta("Limite de utilização atingido. Tente mais tarde.", 429) };
    return { sb, integracao };
  } catch {
    return { resposta: resposta("Serviço temporariamente indisponível.", 503) };
  }
}

export async function registarPedidoIntegracao(
  sb: ReturnType<typeof sbAdmin>,
  integracaoId: string,
  httpStatus: number,
) {
  await Promise.allSettled([
    sb.from("propostas_integracoes")
      .update({ ultimo_uso_em: new Date().toISOString() })
      .eq("id", integracaoId),
    sb.from("propostas_integracoes_logs")
      .insert({ integracao_id: integracaoId, http_status: httpStatus }),
  ]);
}
