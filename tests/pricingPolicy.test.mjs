import assert from "node:assert/strict";
import test from "node:test";
import {
  POLITICA_PRECOS,
  resolverPrecoInicial,
  calcularSuplementoDominio,
  calcularUpgradeDominioProporcional,
} from "../src/lib/pricingPolicy.ts";

test("os primeiros 50 clientes recebem a oferta de fundador", () => {
  assert.equal(resolverPrecoInicial(0).valorCent, 9900);
  assert.equal(resolverPrecoInicial(49).categoria, "founder");
  assert.equal(resolverPrecoInicial(49).lugaresFundadorRestantes, 0);
});

test("a partir do 51.º cliente aplica o preço regular sem alterar a renovação", () => {
  const preco = resolverPrecoInicial(50);
  assert.equal(preco.categoria, "regular");
  assert.equal(preco.valorCent, 15000);
  assert.equal(preco.renovacaoCent, 8900);
});

test("valores negativos ou não finitos nunca criam lugares de fundador", () => {
  assert.equal(resolverPrecoInicial(Number.NaN).categoria, "regular");
  assert.equal(resolverPrecoInicial(-5).categoria, "founder");
});

test("o domínio standard até 15 euros não gera suplemento", () => {
  assert.equal(calcularSuplementoDominio(1500), 0);
  assert.equal(calcularSuplementoDominio(1200), 0);
});

test("domínio acima do teto cobra apenas a diferença anual", () => {
  assert.equal(calcularSuplementoDominio(2400), 900);
});

test("upgrade de domínio cobra apenas a diferença proporcional ao tempo restante", () => {
  assert.equal(calcularUpgradeDominioProporcional({
    custoAtualAnualCent: 1500,
    novoCustoAnualCent: 3900,
    diasRestantes: 182,
    diasPeriodo: 364,
  }), 1200);
});

test("downgrade não gera crédito automático a meio do período", () => {
  assert.equal(calcularUpgradeDominioProporcional({
    custoAtualAnualCent: 3900,
    novoCustoAnualCent: 1500,
    diasRestantes: 200,
    diasPeriodo: 365,
  }), 0);
});

test("rejeita custos e períodos inválidos", () => {
  assert.throws(() => calcularSuplementoDominio(-1));
  assert.throws(() => calcularUpgradeDominioProporcional({
    custoAtualAnualCent: 1000, novoCustoAnualCent: 2000, diasRestantes: 400, diasPeriodo: 365,
  }));
  assert.equal(POLITICA_PRECOS.limiteFundadores, 50);
});
