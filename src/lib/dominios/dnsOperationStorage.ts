import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { sbAdmin } from "@/lib/db";

export type RegistoDnsOperacao = {
  hostname: "@" | "www";
  type: "A" | "CNAME";
  value: string;
};

type EstadoOperacaoDns = "preparacao" | "submetido" | "reconciliacao" | "confirmado";

type ReservaDns = {
  adquirido: boolean;
  estado: EstadoOperacaoDns;
  token: string;
  fingerprint: string;
  registos: RegistoDnsOperacao[];
};

function validarRegistos(registos: RegistoDnsOperacao[]) {
  if (!Array.isArray(registos) || registos.length < 1 || registos.length > 10) {
    throw new Error("O plano DNS tem uma dimensão inválida.");
  }

  for (const registo of registos) {
    if (
      !registo ||
      !["@", "www"].includes(registo.hostname) ||
      !["A", "CNAME"].includes(registo.type) ||
      typeof registo.value !== "string" ||
      !registo.value.trim() ||
      registo.value.length > 253 ||
      (registo.type === "A" && isIP(registo.value.trim()) !== 4) ||
      (registo.type === "CNAME" && !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(registo.value.trim().replace(/\.$/, "")))
    ) {
      throw new Error("O plano DNS contém um registo inválido.");
    }
  }

  const unicos = new Set(registos.map((item) =>
    [item.hostname, item.type, item.value.trim().toLowerCase()].join("|")
  ));
  if (unicos.size !== registos.length) {
    throw new Error("O plano DNS contém registos duplicados.");
  }

  return registos;
}

function fingerprintDns(registos: RegistoDnsOperacao[]) {
  const canonicos = [...registos]
    .map((item) => ({
      hostname: item.hostname,
      type: item.type,
      value: item.value.trim().toLowerCase(),
    }))
    .sort((a, b) => [a.hostname, a.type, a.value].join("|").localeCompare([b.hostname, b.type, b.value].join("|")));

  return createHash("sha256").update(JSON.stringify(canonicos)).digest("hex");
}

export async function reclamarOperacaoDns(dominioId: string, registosEntrada: RegistoDnsOperacao[]): Promise<ReservaDns> {
  const registos = validarRegistos(registosEntrada);
  const fingerprint = fingerprintDns(registos);
  const { data, error } = await sbAdmin().rpc("dominios_reclamar_operacao_dns", {
    p_dominio_id: dominioId,
    p_token: randomUUID(),
    p_fingerprint: fingerprint,
    p_registos: registos,
  });
  if (error) throw new Error("Não foi possível reservar a operação DNS.");

  const reserva = Array.isArray(data) ? data[0] : data;
  if (
    !reserva ||
    typeof reserva.token !== "string" ||
    typeof reserva.estado !== "string" ||
    typeof reserva.fingerprint !== "string" ||
    !Array.isArray(reserva.registos)
  ) {
    throw new Error("O estado da operação DNS é inválido.");
  }

  return {
    adquirido: reserva.adquirido === true,
    estado: reserva.estado as EstadoOperacaoDns,
    token: reserva.token,
    fingerprint: reserva.fingerprint,
    registos: reserva.registos as RegistoDnsOperacao[],
  };
}

async function rpcBoolean(nome: string, args: Record<string, string>) {
  const { data, error } = await sbAdmin().rpc(nome, args);
  if (error) throw new Error("Não foi possível atualizar o estado seguro da operação DNS.");
  return data === true;
}

export function marcarDnsSubmetido(dominioId: string, token: string, fingerprint: string) {
  return rpcBoolean("dominios_marcar_dns_submetido", {
    p_dominio_id: dominioId,
    p_token: token,
    p_fingerprint: fingerprint,
  });
}

export function marcarDnsEmReconciliacao(dominioId: string, token: string) {
  return rpcBoolean("dominios_marcar_dns_reconciliacao", {
    p_dominio_id: dominioId,
    p_token: token,
  });
}

export function libertarDnsNaoSubmetido(dominioId: string, token: string) {
  return rpcBoolean("dominios_liberar_dns_preparacao", {
    p_dominio_id: dominioId,
    p_token: token,
  });
}

export function confirmarOperacaoDns(dominioId: string, token: string, fingerprint: string) {
  return rpcBoolean("dominios_confirmar_dns", {
    p_dominio_id: dominioId,
    p_token: token,
    p_fingerprint: fingerprint,
  });
}

export async function operacoesDnsConfiguradas(): Promise<boolean> {
  try {
    const { error } = await sbAdmin().from("dominios_operacoes_dns").select("dominio_id").limit(0);
    return !error;
  } catch {
    return false;
  }
}
