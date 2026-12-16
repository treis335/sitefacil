import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const nav = readFileSync(new URL("../src/components/ContaNav.tsx", import.meta.url), "utf8");
const admin = readFileSync(new URL("../src/app/admin/propostas/page.tsx", import.meta.url), "utf8");
const partner = readFileSync(new URL("../src/app/parceiro/page.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

test("navegação móvel mantém quatro destinos visíveis e agrupa os restantes em Mais", () => {
  assert.match(nav, /itens\.slice\(0, 4\)/);
  assert.match(nav, /itens\.slice\(4\)/);
  assert.match(nav, /aria-expanded=\{aberto\}/);
  assert.match(nav, /aria-controls="pnav-extra"/);
  assert.match(nav, /restantes\.map\(link\)/);
});

test("navegação móvel respeita o safe area e não cria uma grelha de duas linhas", () => {
  assert.match(css, /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\) minmax\(54px, \.82fr\)/);
  assert.match(css, /bottom: calc\(10px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(css, /\.pnav-extra\[hidden\] \{ display: none; \}/);
  assert.match(css, /\.painel \{ padding-bottom: calc\(104px \+ env\(safe-area-inset-bottom\)\)/);
});

test("filtros e registos de propostas têm layouts próprios para ecrãs pequenos", () => {
  assert.match(admin, /admin-propostas-filtros/);
  assert.match(admin, /admin-propostas-lista/);
  assert.match(admin, /admin-proposta-item/);
  assert.match(css, /\.admin-propostas-filtros \{ display: grid/);
  assert.match(css, /\.admin-propostas-lista \.admin-proposta-item/);
});

test("lista de demonstrações do parceiro usa o mesmo tratamento móvel", () => {
  assert.match(partner, /parceiro-demos-lista/);
  assert.match(css, /\.parceiro-demos-lista \.conta-pedidos li/);
});
