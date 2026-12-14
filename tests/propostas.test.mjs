import test from "node:test";
import assert from "node:assert/strict";
import { hashTokenProposta, novoTokenProposta } from "../src/lib/propostaToken.ts";

test("gera tokens de proposta com 256 bits", () => {
  const token = novoTokenProposta();
  assert.match(token, /^[a-f0-9]{64}$/);
});

test("guarda apenas um hash SHA-256 do token", () => {
  const token = novoTokenProposta();
  const hash = hashTokenProposta(token);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.notEqual(hash, token);
  assert.equal(hashTokenProposta(token), hash);
});

test("tokens diferentes produzem hashes diferentes", () => {
  assert.notEqual(hashTokenProposta(novoTokenProposta()), hashTokenProposta(novoTokenProposta()));
});
