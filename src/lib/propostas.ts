import { hashTokenProposta, novoTokenProposta } from "@/lib/propostaToken";
export { hashTokenProposta, novoTokenProposta };
import { sbAdmin } from "@/lib/db";
import { limparDados } from "@/lib/dadosSite";
import { limparTextos } from "@/lib/textos";
import { getTipo, getEstilo } from "@/lib/negocios";
import { SITE_URL } from "@/lib/config";
import type { SiteData } from "@/lib/types";

export type PropostaSite = {
  id: string;
  dados_site: SiteData;
  parceiro_ref: string;
  estado: string;
  expira_em: string;
  created_at: string;
  claimed_by: string | null;
  claimed_site_id: string | null;
};

export async function criarPropostaPrivada(raw: unknown, opcoes: {
  parceiroRef?: string;
  criadoPor?: string | null;
  origem: "manual" | "api" | "prospeccao";
  integracaoId?: string | null;
}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Dados inválidos.");
  const b = raw as Record<string, unknown>;
  if (typeof b.tipo !== "string" || !getTipo(b.tipo)) throw new Error("Tipo de negócio inválido.");
  const validacao = limparDados(b);
  if ("erro" in validacao) throw new Error(validacao.erro);
  const parceiroRef = opcoes.parceiroRef ?? "";
  const dadosSite: SiteData = {
    tipo: b.tipo,
    ...validacao.valor,
    descricao: typeof b.descricao === "string" ? b.descricao.replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, 1000) : "",
    estilo: getEstilo(validacao.valor.estilo),
    textos: limparTextos(b.textos),
    imagens: {},
    ref: parceiroRef,
  };
  const token = novoTokenProposta();
  const expiraEm = new Date(Date.now() + 7 * 86400000).toISOString();
  const { data, error } = await sbAdmin().from("propostas_sites").insert({
    token_hash: hashTokenProposta(token),
    dados_site: dadosSite,
    parceiro_ref: parceiroRef,
    criado_por: opcoes.criadoPor ?? null,
    origem: opcoes.origem,
    estado: "ativa",
    expira_em: expiraEm,
    integracao_id: opcoes.integracaoId ?? null,
  }).select("id,expira_em").single();
  if (error || !data) {
    console.error("[propostas] criação falhou:", error?.message ?? "sem resposta");
    throw new Error("Não foi possível criar a proposta.");
  }
  return {
    id: data.id as string,
    url: SITE_URL.replace(/\/+$/, "") + "/proposta/" + token,
    expiraEm: data.expira_em as string,
    diasValidade: 7,
  };
}

export async function obterProposta(token: string): Promise<PropostaSite | null> {
  const { data, error } = await sbAdmin().from("propostas_sites")
    .select("id,dados_site,parceiro_ref,estado,expira_em,created_at,claimed_by,claimed_site_id")
    .eq("token_hash", hashTokenProposta(token)).maybeSingle();
  if (error) throw new Error(error.message);
  return data as PropostaSite | null;
}

export async function limparPropostasExpiradas() {
  const sb = sbAdmin();
  const agora = new Date().toISOString();
  const { error: expirarError } = await sb.from("propostas_sites").update({ estado: "expirada", updated_at: agora })
    .eq("estado", "ativa").lt("expira_em", agora);
  if (expirarError) throw new Error(expirarError.message);
  const corte = new Date(Date.now() - 90 * 86400000).toISOString();
  const { error: apagarError } = await sb.from("propostas_sites").delete()
    .in("estado", ["expirada", "cancelada"]).lt("expira_em", corte);
  if (apagarError) throw new Error(apagarError.message);
  return { expiradas: true };
}


export async function limparLogsPropostasIntegracoes() {
  const { data, error } = await sbAdmin().rpc("limpar_logs_propostas_integracoes");
  if (error?.code === "42883" || error?.code === "42P01") return { ignorado: true, apagados: 0 };
  if (error) throw new Error(error.message);
  return { ignorado: false, apagados: Number(data ?? 0) };
}
