import assert from "node:assert/strict";
import test from "node:test";
import {
  PRECOS_COMERCIAIS,
  precosDoContrato,
  precoRenovacaoBloqueado,
  suplementoDominioCent,
  suplementoUpgradeDominioCent,
} from "../src/lib/precos.ts";

test("define preços founder, regulares e legado sem alterar contratos antigos", () => {
  assert.deepEqual(precosDoContrato("fundador"), { primeiroAnoCent: 9900, renovacaoCent: 8900 });
  assert.deepEqual(precosDoContrato("regular"), { primeiroAnoCent: 15000, renovacaoCent: 8900 });
  assert.deepEqual(precosDoContrato("legado"), { primeiroAnoCent: 9900, renovacaoCent: 6000 });
  assert.equal(PRECOS_COMERCIAIS.vagasFundador, 50);
});

test("o preço de renovação bloqueado não acompanha alterações ao preço de tabela", () => {
  assert.equal(precoRenovacaoBloqueado("legado"), 6000);
  assert.equal(precoRenovacaoBloqueado("fundador"), 8900);
  assert.equal(precoRenovacaoBloqueado("regular"), 8900);
});

test("domínio até 15 euros não gera suplemento", () => {
  assert.equal(suplementoDominioCent(900), 0);
  assert.equal(suplementoDominioCent(1500), 0);
});

test("domínio acima de 15 euros cobra apenas a diferença", () => {
  assert.equal(suplementoDominioCent(2200), 700);
  assert.equal(suplementoDominioCent(4500), 3000);
});

test("não calcula suplemento com moeda desconhecida", () => {
  assert.throws(() => suplementoDominioCent(2000, "USD"), /cotação confirmada em EUR/);
});

test("upgrade de domínio cobra a diferença anual proporcional ao tempo restante", () => {
  assert.equal(suplementoUpgradeDominioCent({ precoAnualCent: 4500, diasRestantes: 365 }), 3000);
  assert.equal(suplementoUpgradeDominioCent({ precoAnualCent: 4500, diasRestantes: 182 }), 1496);
  assert.equal(suplementoUpgradeDominioCent({ precoAnualCent: 4500, diasRestantes: 0 }), 0);
});

test("rejeita montantes e períodos inválidos", () => {
  assert.throws(() => suplementoDominioCent(-1), /não negativo/);
  assert.throws(() => suplementoDominioCent(100.5), /inteiro/);
  assert.throws(() => suplementoUpgradeDominioCent({ precoAnualCent: 2000, diasRestantes: 366 }), /período/);
});
