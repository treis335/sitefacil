import test from "node:test";
import assert from "node:assert/strict";

const codigoValido = (v) => typeof v === "string" && /^[a-z0-9-]{2,30}$/.test(v);

test("código de parceiro só aceita formato normalizado", () => {
  assert.equal(codigoValido("parceiro-2026"), true);
  assert.equal(codigoValido("ab"), true);
  assert.equal(codigoValido("AParceiro"), false);
  assert.equal(codigoValido("a b"), false);
  assert.equal(codigoValido("a"), false);
  assert.equal(codigoValido("x".repeat(31)), false);
});
