import "server-only";

import { randomUUID } from "node:crypto";
import { sbAdmin } from "@/lib/db";

type EstadoOperacaoRegisto = "preparacao" | "submetido" | "reconciliacao" | "confirmado";

type ReservaRegisto = {
  adquirido: boolean;
  estado: EstadoOperacaoRegisto;
  token: string;
  fornecedor_dominio_id: string | null;
  fornecedor_status: string | null;
};

async function rpcBoolean(nome: string, args: Record<string, string>) {
  const { data, error } = await sbAdmin().rpc(nome, args);
  if (error) throw new Error("Não foi possível atualizar o estado seguro do registo.");
  return data === true;
}

export async function reclamarOperacaoRegisto(dominioId: string, utilizadorId: string): Promise<ReservaRegisto> {
  const { data: dominio, error: erroDominio } = await sbAdmin()
    .from("dominios")
    .select("id, estado, fornecedor_contacto_id, fornecedor_dominio_id")
    .eq("id", dominioId)
    .eq("utilizador_id", utilizadorId)
    .maybeSingle();

  if (erroDominio || !dominio || dominio.estado !== "a_registar" || !dominio.fornecedor_contacto_id) {
    throw new Error("O domínio não tem titular confirmado ou não está disponível para registo.");
  }
  if (dominio.fornecedor_dominio_id) {
    throw new Error("O domínio já tem um identificador de registo. É necessária reconciliação.");
  }

  const { data, error } = await sbAdmin().rpc("dominios_reclamar_operacao_registo", {
    p_dominio_id: dominioId,
    p_token: randomUUID(),
  });
  if (error) throw new Error("Não foi possível reservar a operação de registo.");

  const reserva = Array.isArray(data) ? data[0] : data;
  if (!reserva || typeof reserva.token !== "string" || typeof reserva.estado !== "string") {
    throw new Error("O estado da operação de registo é inválido.");
  }

  return {
    adquirido: reserva.adquirido === true,
    estado: reserva.estado as EstadoOperacaoRegisto,
    token: reserva.token,
    fornecedor_dominio_id: typeof reserva.fornecedor_dominio_id === "string" ? reserva.fornecedor_dominio_id : null,
    fornecedor_status: typeof reserva.fornecedor_status === "string" ? reserva.fornecedor_status : null,
  };
}

export async function marcarRegistoSubmetido(dominioId: string, token: string) {
  return rpcBoolean("dominios_marcar_registo_submetido", { p_dominio_id: dominioId, p_token: token });
}

export async function marcarRegistoEmReconciliacao(dominioId: string, token: string) {
  return rpcBoolean("dominios_marcar_registo_reconciliacao", { p_dominio_id: dominioId, p_token: token });
}

export async function libertarRegistoNaoSubmetido(dominioId: string, token: string) {
  return rpcBoolean("dominios_liberar_registo_preparacao", { p_dominio_id: dominioId, p_token: token });
}

export async function confirmarRegisto(
  dominioId: string,
  token: string,
  fornecedorDominioId: string,
  fornecedorStatus: "ACT" | "REQ",
  registadoEm: string | null,
  expiraEm: string | null,
) {
  const estado = fornecedorStatus === "ACT" ? "registado" : "validacao_pendente";
  const { data, error } = await sbAdmin().rpc("dominios_confirmar_registo", {
    p_dominio_id: dominioId,
    p_token: token,
    p_fornecedor_dominio_id: fornecedorDominioId,
    p_fornecedor_status: fornecedorStatus,
    p_estado_dominio: estado,
    p_registado_em: registadoEm,
    p_expira_em: expiraEm,
  });
  if (error) throw new Error("Não foi possível confirmar o registo na conta.");
  return data === true;
}

export async function operacoesRegistoConfiguradas(): Promise<boolean> {
  try {
    const { error } = await sbAdmin().from("dominios_operacoes_registo").select("dominio_id").limit(0);
    return !error;
  } catch {
    return false;
  }
}
