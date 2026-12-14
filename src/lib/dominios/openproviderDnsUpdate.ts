import type { PlanoDnsVercel } from "./dnsPlanner";
import type { RegistoDnsOperacao } from "./dnsOperationPlan";

export type RegistoAdicionarOpenprovider = {
  name: string;
  ttl: 900;
  type: "A" | "CNAME";
  value: string;
};

export type PayloadAdicionarDnsOpenprovider = {
  id: number;
  name: string;
  records: { add: RegistoAdicionarOpenprovider[] };
};

/**
 * Constrói exclusivamente uma operação aditiva a partir do plano validado.
 * Nunca produz updates/deletes nem tenta resolver conflitos automaticamente.
 */
export function construirPayloadAdicionarDnsOpenprovider(
  plano: PlanoDnsVercel,
  zona: { id: number; name: string; active?: boolean | number; is_deleted?: boolean },
): { registos: RegistoDnsOperacao[]; payload: PayloadAdicionarDnsOpenprovider } {
  const dominio = plano.dominio.trim().toLowerCase().replace(/\.$/, "");
  const nomeZona = zona.name.trim().toLowerCase().replace(/\.$/, "");

  if (
    !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:pt|com)$/.test(dominio) ||
    nomeZona !== dominio ||
    !Number.isSafeInteger(zona.id) ||
    zona.id <= 0 ||
    zona.active !== true && zona.active !== 1 ||
    zona.is_deleted === true ||
    plano.zona !== "ativa"
  ) {
    throw new Error("A zona DNS não está confirmada e ativa para este domínio.");
  }

  const registos: RegistoDnsOperacao[] = [];
  for (const host of plano.hosts) {
    for (const item of host.registos) {
      if (item.estado === "conflito" || item.estado === "sem_recomendacao" || item.estado === "zona_indisponivel") {
        throw new Error("O plano DNS contém conflitos ou recomendações incompletas.");
      }
      if (item.estado === "ja_configurado") continue;
      if (item.estado !== "adicionar" || !item.valor) {
        throw new Error("O plano DNS contém uma operação não suportada.");
      }
      registos.push({
        hostname: item.hostname,
        type: item.tipo,
        value: item.valor,
      });
    }
  }

  if (registos.length === 0) {
    return {
      registos,
      payload: { id: zona.id, name: dominio, records: { add: [] } },
    };
  }

  if (registos.some((item) => item.hostname === "@" && item.type !== "A" || item.hostname === "www" && !["A", "CNAME"].includes(item.type))) {
    throw new Error("O plano DNS contém uma combinação de host e tipo inválida.");
  }

  const unicos = new Set(registos.map((item) => [item.hostname, item.type, item.value.toLowerCase()].join("|")));
  if (unicos.size !== registos.length) {
    throw new Error("O plano DNS contém registos duplicados.");
  }

  return {
    registos,
    payload: {
      id: zona.id,
      name: dominio,
      records: {
        add: registos.map((item) => ({
          name: item.hostname === "@" ? dominio : `www.${dominio}`,
          ttl: 900,
          type: item.type,
          value: item.value,
        })),
      },
    },
  };
}
