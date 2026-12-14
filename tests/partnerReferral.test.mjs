import test from "node:test";
import assert from "node:assert/strict";
import { codigoParceiroValido } from "../src/lib/referenciaParceiro.ts";

test("valida códigos de parceiro normalizados", () => {
  assert.equal(codigoParceiroValido("parceiro-2026"), true);
  assert.equal(codigoParceiroValido("ab"), true);
  assert.equal(codigoParceiroValido("AParceiro"), false);
  assert.equal(codigoParceiroValido("a b"), false);
  assert.equal(codigoParceiroValido("a"), false);
  assert.equal(codigoParceiroValido("x".repeat(31)), false);
  assert.equal(codigoParceiroValido(null), false);
});
