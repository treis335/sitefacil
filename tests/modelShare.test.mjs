import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/modelo/[tipo]/page.tsx", "utf8");
const share = readFileSync("src/components/PartilharModelo.tsx", "utf8");

test("a página do modelo inclui partilha junto das ações principais", () => {
  assert.match(page, /import PartilharModelo from "@\/components\/PartilharModelo"/);
  assert.match(page, /<PartilharModelo negocio=\{t\.nome\} \/>/);
  assert.match(page, /\?estilo=\$\{estilo\}/);
});

test("a partilha preserva o URL e o estilo atualmente selecionado", () => {
  assert.match(share, /const url = window\.location\.href/);
  assert.match(share, /navigator\.share\(dados\)/);
  assert.match(share, /navigator\.clipboard\.writeText\(url\)/);
  assert.match(share, /aria-live="polite"/);
  assert.match(share, /Ligação copiada\./);
});

test("cancelar a partilha nativa não dispara uma cópia inesperada", () => {
  assert.match(share, /erro\.name === "AbortError"/);
});
