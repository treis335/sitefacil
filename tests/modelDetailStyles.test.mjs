import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/modelo/[tipo]/page.tsx", "utf8");
const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("a demonstração destaca os três estilos recomendados para a atividade", () => {
  assert.match(page, /MODELOS_RECOMENDADOS\[t\.id\]/);
  assert.match(page, /estilosPrincipais\.map/);
  assert.match(page, /aria-label="Estilos recomendados"/);
});

test("os restantes estilos continuam acessíveis sem ocupar o seletor principal", () => {
  assert.match(page, /<details className="estilos-extra">/);
  assert.match(page, /Explorar mais \{estilosAdicionais\.length\} estilos/);
  assert.match(page, /estilosAdicionais\.map/);
  assert.match(page, /aria-label="Estilos adicionais"/);
});

test("todos os estilos antigos continuam no catálogo e com IDs preservados", () => {
  for (const id of ["moderno", "elegante", "ousado", "vidro", "minimal", "pop", "editorial", "natureza", "industrial", "luxo"]) {
    assert.ok(negocios.includes(`id: "${id}"`), `Estilo ${id} removido do catálogo`);
  }
});

test("o seletor adicional tem estados de foco, abertura e adaptação mobile", () => {
  assert.match(css, /\.estilos-extra\[open\] summary/);
  assert.match(css, /\.estilos-extra-lista/);
  assert.match(css, /@media \(max-width: 560px\)[\s\S]*?\.estilos-extra-lista/);
});
