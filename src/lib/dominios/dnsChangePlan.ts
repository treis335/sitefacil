import type { PlanoDnsVercel } from "./dnsPlanner";

export type PreCondicoesAlteracaoDns = {
  dominioRegistado: boolean;
  titularConfirmado: boolean;
  zonaAtivaNoFornecedor: boolean;
  delegacaoConfirmada: boolean;
  dominioPrincipalAssociadoAVercel: boolean;
  wwwAssociadoAVercel: boolean;
};

export type RegistoDnsParaAdicionar = {
  hostname: "@" | "www";
  type: "A" | "CNAME";
  value: string;
};

export type PlanoAlteracaoDns = {
  permitido: boolean;
  motivo: string[];
  adicionar: RegistoDnsParaAdicionar[];
};

/**
 * Constrói uma proposta estritamente aditiva.
 * Não chama fornecedores e nunca produz operações de update/delete.
 */
export function prepararAlteracoesDns(
  plano: PlanoDnsVercel,
  preCondicoes: PreCondicoesAlteracaoDns,
): PlanoAlteracaoDns {
  const motivo: string[] = [];

  if (!preCondicoes.dominioRegistado) motivo.push("O registo do domínio ainda não está confirmado.");
  if (!preCondicoes.titularConfirmado) motivo.push("A titularidade ainda não está confirmada.");
  if (!preCondicoes.zonaAtivaNoFornecedor || plano.zona !== "ativa") {
    motivo.push("A zona DNS não está confirmada como ativa no fornecedor.");
  }
  if (!preCondicoes.delegacaoConfirmada) motivo.push("A delegação pública ainda não coincide com os nameservers do fornecedor.");
  if (!preCondicoes.dominioPrincipalAssociadoAVercel || !preCondicoes.wwwAssociadoAVercel) {
    motivo.push("O domínio principal e www têm de estar associados ao projeto Vercel.");
  }

  const conflitos = plano.hosts.some((host) =>
    host.registos.some((registo) =>
      registo.estado === "conflito" ||
      registo.estado === "sem_recomendacao" ||
      registo.estado === "zona_indisponivel",
    ),
  );
  if (conflitos) motivo.push("Foi detetado um conflito ou falta de recomendação DNS; não serão feitas alterações.");

  const adicionar: RegistoDnsParaAdicionar[] = [];
  for (const host of plano.hosts) {
    for (const registo of host.registos) {
      if (registo.estado !== "adicionar") continue;
      if (!registo.valor.trim() || !["A", "CNAME"].includes(registo.tipo)) {
        motivo.push("O plano contém um registo incompleto ou não suportado.");
        continue;
      }
      adicionar.push({
        hostname: registo.hostname,
        type: registo.tipo,
        value: registo.valor,
      });
    }
  }

  if (motivo.length > 0) return { permitido: false, motivo, adicionar: [] };
  return { permitido: true, motivo: [], adicionar };
}
