export const POLITICA_PRECOS = {
  moeda: "EUR",
  precoRegularCent: 15000,
  precoFundadorCent: 9900,
  renovacaoAnualCent: 8900,
  limiteFundadores: 50,
  dominioIncluidoCent: 1500,
} as const;

export type CategoriaPreco = "founder" | "regular";

export function resolverPrecoInicial(fundadoresConfirmados: number): {
  categoria: CategoriaPreco;
  valorCent: number;
  renovacaoCent: number;
  lugaresFundadorRestantes: number;
} {
  const confirmados = Number.isFinite(fundadoresConfirmados)
    ? Math.max(0, Math.floor(fundadoresConfirmados))
    : POLITICA_PRECOS.limiteFundadores;
  const fundador = confirmados < POLITICA_PRECOS.limiteFundadores;
  return {
    categoria: fundador ? "founder" : "regular",
    valorCent: fundador ? POLITICA_PRECOS.precoFundadorCent : POLITICA_PRECOS.precoRegularCent,
    renovacaoCent: POLITICA_PRECOS.renovacaoAnualCent,
    lugaresFundadorRestantes: Math.max(0, POLITICA_PRECOS.limiteFundadores - confirmados - (fundador ? 1 : 0)),
  };
}

export function calcularSuplementoDominio(custoAnualCent: number): number {
  if (!Number.isSafeInteger(custoAnualCent) || custoAnualCent < 0) {
    throw new Error("O custo anual do domínio tem de ser um valor inteiro não negativo em cêntimos.");
  }
  return Math.max(0, custoAnualCent - POLITICA_PRECOS.dominioIncluidoCent);
}

export function calcularUpgradeDominioProporcional(args: {
  custoAtualAnualCent: number;
  novoCustoAnualCent: number;
  diasRestantes: number;
  diasPeriodo: number;
}): number {
  const { custoAtualAnualCent, novoCustoAnualCent, diasRestantes, diasPeriodo } = args;
  for (const valor of [custoAtualAnualCent, novoCustoAnualCent]) {
    if (!Number.isSafeInteger(valor) || valor < 0) throw new Error("Os custos têm de ser inteiros não negativos em cêntimos.");
  }
  if (!Number.isInteger(diasPeriodo) || diasPeriodo <= 0 || !Number.isInteger(diasRestantes) || diasRestantes < 0 || diasRestantes > diasPeriodo) {
    throw new Error("O período de upgrade é inválido.");
  }
  const diferenca = Math.max(0, novoCustoAnualCent - custoAtualAnualCent);
  return Math.round(diferenca * diasRestantes / diasPeriodo);
}
