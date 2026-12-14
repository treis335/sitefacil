import test from "node:test";
import assert from "node:assert/strict";
import { novaChaveIntegracao, hashChaveIntegracao, formatoChaveIntegracao } from "../src/lib/integracaoToken.ts";

test("gera chaves de integração aleatórias no formato esperado", () => {
  const a = novaChaveIntegracao();
  const b = novaChaveIntegracao();
  assert.match(a.token, /^sf_live_[a-f0-9]{64}$/);
  assert.match(a.prefixo, /^sf_live_[a-f0-9]{8}$/);
  assert.notEqual(a.token, b.token);
  assert.equal(formatoChaveIntegracao(a.token), true);
});

test("guarda apenas hash e valida formato estrito", () => {
  const { token, hash } = novaChaveIntegracao();
  assert.equal(hash, hashChaveIntegracao(token));
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.equal(formatoChaveIntegracao("sf_live_" + "a".repeat(63)), false);
  assert.equal(formatoChaveIntegracao("sf_live_" + "g".repeat(64)), false);
  assert.equal(formatoChaveIntegracao(""), false);
});
