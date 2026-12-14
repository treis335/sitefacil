import "server-only";

import { randomUUID } from "node:crypto";
import { sbAdmin } from "@/lib/db";

type EstadoOperacaoCustomer = "preparacao" | "submetido" | "reconciliacao" | "confirmado";

type ReservaCustomer = {
  adquirido: boolean;
  estado: EstadoOperacaoCustomer;
  token: string;
  fornecedor_handle: string | null;
};

async function validarDominioDaConta(dominioId: string, utilizadorId: string) {
  const { data, error } = await sbAdmin()
    .from("dominios")
    .select("id, estado, fornecedor_contacto_id")
    .eq("id", dominioId)
    .eq("utilizador_id", utilizadorId)
    .maybeSingle();

  if (error) throw new Error("Não foi possível validar o domínio da conta.");
  if (!data || data.estado !== "a_registar") {
    throw new Error("O domínio não está disponível para preparar o titular.");
  }

  if (data.fornecedor_contacto_id) {
    const { data: operacao, error: erroOperacao } = await sbAdmin()
      .from("dominios_operacoes_customer")
      .select("estado, fornecedor_handle")
      .eq("dominio_id", dominioId)
      .maybeSingle();

    if (
      erroOperacao ||
      operacao?.estado !== "confirmado" ||
      operacao.fornecedor_handle !== data.fornecedor_contacto_id
    ) {
      throw new Error("O domínio já tem um titular associado que exige reconciliação.");
    }
  }
}

async function rpcBoolean(nome: string, args: Record<string, string>) {
  const { data, error } = await sbAdmin().rpc(nome, args);
  if (error) throw new Error("Não foi possível atualizar o estado seguro da operação do titular.");
  return data === true;
}

/**
 * Reserva atomicamente a criação do customer. Só uma execução pode preparar o POST.
 * Operações submetidas são sempre encaminhadas para reconciliação, nunca para um novo POST.
 */
export async function reclamarOperacaoCustomer(
  dominioId: string,
  utilizadorId: string,
): Promise<ReservaCustomer> {
  await validarDominioDaConta(dominioId, utilizadorId);
  const novoToken = randomUUID();
  const { data, error } = await sbAdmin().rpc("dominios_reclamar_operacao_customer", {
    p_dominio_id: dominioId,
    p_token: novoToken,
  });

  if (error) throw new Error("Não foi possível reservar a operação do titular.");
  const reserva = Array.isArray(data) ? data[0] : data;
  if (!reserva || typeof reserva.token !== "string" || typeof reserva.estado !== "string") {
    throw new Error("O estado da operação do titular é inválido.");
  }

  return {
    adquirido: reserva.adquirido === true,
    estado: reserva.estado as EstadoOperacaoCustomer,
    token: reserva.token,
    fornecedor_handle: typeof reserva.fornecedor_handle === "string" ? reserva.fornecedor_handle : null,
  };
}

export async function marcarCustomerSubmetido(dominioId: string, token: string) {
  return rpcBoolean("dominios_marcar_customer_submetido", {
    p_dominio_id: dominioId,
    p_token: token,
  });
}

export async function confirmarCustomer(
  dominioId: string,
  token: string,
  handle: string,
) {
  return rpcBoolean("dominios_confirmar_customer", {
    p_dominio_id: dominioId,
    p_token: token,
    p_handle: handle,
  });
}

export async function marcarCustomerEmReconciliacao(dominioId: string, token: string) {
  return rpcBoolean("dominios_marcar_customer_reconciliacao", {
    p_dominio_id: dominioId,
    p_token: token,
  });
}

export async function libertarCustomerNaoSubmetido(dominioId: string, token: string) {
  return rpcBoolean("dominios_liberar_customer_preparacao", {
    p_dominio_id: dominioId,
    p_token: token,
  });
}


export async function operacoesCustomerConfiguradas(): Promise<boolean> {
  try {
    const { error } = await sbAdmin()
      .from("dominios_operacoes_customer")
      .select("dominio_id")
      .limit(0);
    return !error;
  } catch {
    return false;
  }
}
