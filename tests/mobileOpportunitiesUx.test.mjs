import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/app/admin/oportunidades/page.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

test("gestão de oportunidades identifica filtros, lista e cartões responsivos", () => {
  assert.match(page, /admin-oportunidades/);
  assert.match(page, /admin-oportunidades-lista/);
  assert.match(page, /admin-oportunidade-item/);
  assert.match(page, /admin-oportunidades-filtros/);
});

test("formulários de demonstração e estado têm áreas de toque confortáveis", () => {
  assert.match(page, /admin-oportunidade-demo/);
  assert.match(page, /admin-oportunidade-estado/);
  assert.match(css, /\.admin-oportunidade-item form select,[\s\S]*?min-height: 44px/);
  assert.match(css, /\.admin-oportunidade-item form \.btn,[\s\S]*?min-height: 44px/);
});

test("filtros e registos não provocam overflow em mobile", () => {
  assert.match(css, /\.admin-oportunidades \.admin-oportunidades-filtros \{ grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /\.admin-oportunidade-item \{ grid-template-columns: minmax\(0, 1fr\) !important/);
  assert.match(css, /overflow-wrap: anywhere/);
});
