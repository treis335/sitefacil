import "server-only";

import { randomUUID } from "node:crypto";
import { sbAdmin } from "@/lib/db";
import {
  validarRegistosDnsOperacao,
  fingerprintDnsOperacao,
  type RegistoDnsOperacao,
} from "./dnsOperationPlan";

export type { RegistoDnsOperacao } from "./dnsOperationPlan";

type EstadoOperacaoDns = "preparacao" | "submetido" | "reconciliacao" | "confirmado";

type ReservaDns = {
  adquirido: boolean;
  estado: EstadoOperacaoDns;
  token: string;
  fingerprint: string;
  registos: RegistoDnsOperacao[];
};

export async function reclamarOperacaoDns(dominioId: string, registosEntrada: RegistoDnsOperacao[]): Promise<ReservaDns> {
  const registos = validarRegistosDnsOperacao(registosEntrada);
  const fingerprint = fingerprintDnsOperacao(registos);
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
