import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/Comprar.tsx", "utf8");

test("a ajuda da pré-visualização explica como editar em computador e telemóvel", () => {
  assert.match(source, /Personalize o seu site antes de comprar/);
  assert.match(source, /use os botões Computador e Telemóvel para comparar/);
  assert.match(source, /No telemóvel, a pré-visualização adapta-se automaticamente ao ecrã/);
  assert.match(source, /também pode editar tocando nos textos e nas fotos/);
});

test("a pré-visualização mantém a indicação de que os dados ficam no navegador", () => {
  assert.match(source, /alterações e fotografias ficam guardadas neste navegador até finalizar a compra/);
});
