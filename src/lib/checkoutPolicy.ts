export type EstadoTentativaCheckout = "criando" | "aberta" | "aguarda_pagamento" | "falhada" | "expirada" | "paga";
export type EstadoSessaoStripe = "open" | "complete" | "expired" | null;
export type AcaoCheckout = "criar" | "reutilizar" | "expirar" | "aguardar" | "revisao";

const LIMITE_RECUPERACAO_MS = 20 * 60 * 60 * 1000;

export function decidirCheckout(input: {
  estado: EstadoTentativaCheckout;
  sessaoId: string | null;
  sessaoEstado: EstadoSessaoStripe;
  sessaoUrl: string | null;
  criadoEm: string;
  agora?: number;
}): AcaoCheckout {
  if (input.estado === "aguarda_pagamento" || input.sessaoEstado === "complete") return "aguardar";
  if (input.sessaoEstado === "open" && input.sessaoUrl) return "reutilizar";
  if (input.sessaoEstado === "expired") return "expirar";

  if (!input.sessaoId && input.estado === "criando") {
    const idade = (input.agora ?? Date.now()) - new Date(input.criadoEm).getTime();
    return Number.isFinite(idade) && idade <= LIMITE_RECUPERACAO_MS ? "criar" : "revisao";
  }
  return "revisao";
}
