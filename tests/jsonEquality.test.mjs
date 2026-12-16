import test from "node:test";
import assert from "node:assert/strict";
import { jsonCanonico, jsonIgual } from "../src/lib/igualdadeJson.ts";

test("compara objetos JSON independentemente da ordem das propriedades", () => {
  const antes = { "hero.titulo": "Bem-vindo", "tema.cor": "#0e7490", "cta.sub": "Contacte-nos" };
  const depois = { "cta.sub": "Contacte-nos", "tema.cor": "#0e7490", "hero.titulo": "Bem-vindo" };
  assert.equal(JSON.stringify(antes) === JSON.stringify(depois), false);
  assert.equal(jsonIgual(antes, depois), true);
});

test("normaliza também objetos aninhados sem alterar arrays", () => {
  assert.deepEqual(jsonCanonico({ b: { z: 1, a: 2 }, a: [{ y: 1, x: 2 }] }), {
    a: [{ x: 2, y: 1 }],
    b: { a: 2, z: 1 },
  });
  assert.equal(jsonIgual({ galeria: ["a", "b"] }, { galeria: ["b", "a"] }), false);
});

test("deteta diferenças reais em valores e listas", () => {
  assert.equal(jsonIgual({ cor: "#123456" }, { cor: "#654321" }), false);
  assert.equal(jsonIgual(["um", "dois"], ["um", "dois"]), true);
  assert.equal(jsonIgual(null, {}), false);
});
