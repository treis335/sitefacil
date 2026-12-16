import assert from "node:assert/strict";
import test from "node:test";
import { POLITICA_PRECOS, resolverPrecoInicial, calcularSuplementosDominio, calcularUpgradeDominioProporcional } from "../src/lib/pricingPolicy.ts";

test("os primeiros 50 clientes recebem a oferta de fundador", () => {
  assert.equal(resolverPrecoInicial(0).valorCent, 9900);
  assert.equal(resolverPrecoInicial(49).categoria, "founder");
  assert.equal(resolverPrecoInicial(49).lugaresFundadorRestantes, 0);
});

test("a partir do 51.º cliente aplica o preço regular e renovação bloqueada", () => {
  const preco = resolverPrecoInicial(50);
  assert.equal(preco.categoria, "regular");
  assert.equal(preco.valorCent, 15000);
  assert.equal(preco.renovacaoCent, 8900);
});

test("rejeita contagens de fundadores inválidas", () => {
  assert.throws(() => resolverPrecoInicial(Number.NaN), /inválido/);
  assert.throws(() => resolverPrecoInicial(-5), /inválido/);
  assert.throws(() => resolverPrecoInicial(1.5), /inválido/);
});

test("domínio standard até 15 euros não gera suplemento", () => {
  assert.deepEqual(calcularSuplementosDominio({ precoRegistoCent: 1200, moedaRegisto: "EUR", precoRenovacaoCent: 1500, moedaRenovacao: "EUR" }), { suplementoPrimeiroAnoCent: 0, suplementoRenovacaoAnualCent: 0 });
});

test("domínio premium calcula separadamente registo e renovação", () => {
  assert.deepEqual(calcularSuplementosDominio({ precoRegistoCent: 2400, moedaRegisto: "EUR", precoRenovacaoCent: 3900, moedaRenovacao: "EUR" }), { suplementoPrimeiroAnoCent: 900, suplementoRenovacaoAnualCent: 2400 });
});

test("não calcula suplemento com preço de registo ou renovação desconhecido", () => {
  assert.throws(() => calcularSuplementosDominio({ precoRegistoCent: 2000, moedaRegisto: "EUR", precoRenovacaoCent: 2000, moedaRenovacao: "USD" }), /cotação confirmada em EUR/);
});

test("upgrade cobra a diferença proporcional ao tempo restante", () => {
  assert.equal(calcularUpgradeDominioProporcional({ custoAtualAnualCent: 1500, novoCustoAnualCent: 3900, diasRestantes: 182, diasPeriodo: 364 }), 1200);
});

test("downgrade não gera crédito automático a meio do período", () => {
  assert.equal(calcularUpgradeDominioProporcional({ custoAtualAnualCent: 3900, novoCustoAnualCent: 1500, diasRestantes: 200, diasPeriodo: 365 }), 0);
});

test("rejeita custos e períodos inválidos", () => {
  assert.throws(() => calcularSuplementosDominio({ precoRegistoCent: -1, moedaRegisto: "EUR", precoRenovacaoCent: 1000, moedaRenovacao: "EUR" }));
  assert.throws(() => calcularUpgradeDominioProporcional({ custoAtualAnualCent: 1000, novoCustoAnualCent: 2000, diasRestantes: 400, diasPeriodo: 365 }));
  assert.equal(POLITICA_PRECOS.limiteFundadores, 50);
});