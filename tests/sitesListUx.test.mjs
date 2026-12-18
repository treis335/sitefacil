import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lista = readFileSync(new URL("../src/components/SitesLista.tsx", import.meta.url), "utf8");
const pagina = readFileSync(new URL("../src/app/conta/sites/page.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

test("lista de sites permite pesquisar por nome, cidade, tipo, slug e domínio", () => {
  assert.ok(lista.includes("s.dados.nome, s.dados.cidade, s.dados.tipo, s.slug"));
  assert.ok(lista.includes("d.dominio"));
  assert.ok(lista.includes("normalize(") || lista.includes("normalize"));
  assert.ok(lista.includes('type="search"'));
});

test("pesquisa combina todos os termos sem depender da ordem", () => {
  assert.ok(lista.includes("split(/\\s+/).filter(Boolean)"));
  assert.ok(lista.includes("termos.every((termo) => texto.includes(termo))"));
  assert.ok(lista.includes('replace(/[\\u0300-\\u036f]/g, "")'));
});

test("filtros de estado são acessíveis e mostram resultados", () => {
  assert.ok(lista.includes('role="group" aria-label="Filtrar sites"'));
  assert.ok(lista.includes("aria-pressed={filtro === f.id}"));
  assert.ok(lista.includes('role="status" aria-live="polite"'));
  assert.ok(lista.includes('"online"') && lista.includes('"atencao"') && lista.includes('"pendentes"'));
});

test("lista substitui a grelha sem filtros da página de conta", () => {
  assert.ok(pagina.includes('<SitesLista sites={sites} />'));
  assert.ok(!pagina.includes("sites.map((s) => (<SiteCard"));
});

test("pesquisa e filtros têm estilos responsivos", () => {
  assert.ok(css.includes(".sites-ferramentas"));
  assert.ok(css.includes(".sites-filtros button.ativo"));
  assert.ok(css.includes("@media (min-width:700px) { .sites-ferramentas"));
});
