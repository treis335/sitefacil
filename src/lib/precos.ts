/**
 * Regras comerciais aprovadas para a próxima versão do checkout.
 *
 * Este módulo é deliberadamente puro: não atribui vagas founder nem substitui
 * os preços atuais do checkout. A ativação exige contrato persistido e RPC
 * transacional, conforme docs/DECISOES-PRECO-DOMINIOS.md.
 */
export const PRECOS_COMERCIAIS = {
  fundador: { primeiroAnoCent: 9_900, renovacaoCent: 8_900 },
  regular: { primeiroAnoCent: 15_000, renovacaoCent: 8_900 },
  legado: { primeiroAnoCent: 9_900, renovacaoCent: 6_000 },
  limiteDominioCent: 1_500,
  vagasFundador: 50,
  moeda: "EUR",
} as const;

export type TipoContratoComercial = "fundador" | "regular" | "legado";

export function precosDoContrato(tipo: TipoContratoComercial) {
  return PRECOS_COMERCIAIS[tipo];
}

function validarMontante(valorCent: number, campo: string) {
  if (!Number.isSafeInteger(valorCent) || valorCent < 0) {
    throw new Error(`${campo} deve ser um montante inteiro, em cêntimos, não negativo.`);
  }
}

/** O cliente só paga a parte do custo anual do domínio que excede os 15 € incluídos. */
export function suplementoDominioCent(precoAnualCent: number, moeda = "EUR"): number {
  validarMontante(precoAnualCent, "O preço anual do domínio");
  if (moeda.toUpperCase() !== PRECOS_COMERCIAIS.moeda) {
    throw new Error("Não é possível calcular o suplemento sem uma cotação confirmada em EUR.");
  }
  return Math.max(0, precoAnualCent - PRECOS_COMERCIAIS.limiteDominioCent);
}

/** Upgrade a meio do período: cobra apenas o suplemento anual correspondente aos dias restantes. */
export function suplementoUpgradeDominioCent(args: {
  precoAnualCent: number;
  diasRestantes: number;
  diasPeriodo?: number;
  moeda?: string;
}): number {
  const suplementoAnual = suplementoDominioCent(args.precoAnualCent, args.moeda ?? "EUR");
  const diasPeriodo = args.diasPeriodo ?? 365;
  if (!Number.isSafeInteger(args.diasRestantes) || args.diasRestantes < 0) {
    throw new Error("Os dias restantes têm de ser um inteiro não negativo.");
  }
  if (!Number.isSafeInteger(diasPeriodo) || diasPeriodo <= 0 || args.diasRestantes > diasPeriodo) {
    throw new Error("O período de faturação indicado é inválido.");
  }
  return Math.ceil((suplementoAnual * args.diasRestantes) / diasPeriodo);
}

/** O preço de renovação é sempre o snapshot do contrato, nunca o preço global atual. */
export function precoRenovacaoBloqueado(tipo: TipoContratoComercial): number {
  return PRECOS_COMERCIAIS[tipo].renovacaoCent;
}
