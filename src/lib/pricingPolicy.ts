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
  if (!Number.isSafeInteger(fundadoresConfirmados) || fundadoresConfirmados < 0) {
    throw new Error("O número de fundadores confirmados é inválido.");
  }
  const fundador = fundadoresConfirmados < POLITICA_PRECOS.limiteFundadores;
  return {
    categoria: fundador ? "founder" : "regular",
    valorCent: fundador ? POLITICA_PRECOS.precoFundadorCent : POLITICA_PRECOS.precoRegularCent,
    renovacaoCent: POLITICA_PRECOS.renovacaoAnualCent,
    lugaresFundadorRestantes: Math.max(0, POLITICA_PRECOS.limiteFundadores - fundadoresConfirmados - (fundador ? 1 : 0)),
  };
}

function validarCusto(custoCent: number, moeda: string, campo: string) {
  if (!Number.isSafeInteger(custoCent) || custoCent < 0) {
    throw new Error(`${campo} tem de ser um valor inteiro não negativo em cêntimos.`);
  }
  if (moeda.trim().toUpperCase() !== POLITICA_PRECOS.moeda) {
    throw new Error(`${campo} só pode ser calculado com uma cotação confirmada em EUR.`);
  }
}

/**
 * Calcula separadamente o suplemento de registo inicial e o suplemento anual
 * de renovação. Não permite escolher um domínio quando o fornecedor não confirma
 * ambos os preços em EUR.
 */
export function calcularSuplementosDominio(args: {
  precoRegistoCent: number;
  moedaRegisto: string;
  precoRenovacaoCent: number;
  moedaRenovacao: string;
}): {
  suplementoPrimeiroAnoCent: number;
  suplementoRenovacaoAnualCent: number;
} {
  validarCusto(args.precoRegistoCent, args.moedaRegisto, "O preço de registo");
  validarCusto(args.precoRenovacaoCent, args.moedaRenovacao, "O preço de renovação");
  return {
    suplementoPrimeiroAnoCent: Math.max(0, args.precoRegistoCent - POLITICA_PRECOS.dominioIncluidoCent),
    suplementoRenovacaoAnualCent: Math.max(0, args.precoRenovacaoCent - POLITICA_PRECOS.dominioIncluidoCent),
  };
}

/** Upgrade: cobra apenas o aumento de custo anual durante os dias ainda não utilizados. */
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