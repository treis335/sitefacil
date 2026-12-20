import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/modelos/page.tsx", "utf8");
const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const comparador = readFileSync("src/components/EstilosPorAtividade.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("a página apresenta diretamente as atividades e a curadoria de modelos", () => {
  assert.match(page, /NEGOCIOS\.map/);
  assert.match(page, /EstilosPorAtividade/);
  assert.match(page, /MODELOS_RECOMENDADOS/);
  assert.doesNotMatch(page, /searchParams/);
  assert.doesNotMatch(page, /tipoInicial/);
});

test("cada negócio mostra todos os seus estilos sem interação de expansão", () => {
  assert.match(comparador, /modelos-negocios-grelha/);
  assert.match(comparador, /modelos-negocio-bloco/);
  assert.match(comparador, /modelos-negocio-estilos/);
  assert.match(comparador, /estilosDoTipo\.map/);
  assert.match(comparador, /Miniatura tipoId=\{tipo\.id\} estilo=\{estilo\.id\}/);
  assert.match(comparador, /getModeloDestaque\(tipo\.id, estilo\.id\)/);
  assert.doesNotMatch(comparador, /aria-pressed/);
  assert.doesNotMatch(comparador, /setTipoAtivo|expandir|ver mais estilos/i);
});

test("a pesquisa filtra negócios por nome, sinónimos e serviços", () => {
  assert.match(comparador, /const ALIASES_PESQUISA: Record<string, string\[\]> =/);
  assert.match(comparador, /mecanico: \["oficina", "automóvel"/);
  assert.match(comparador, /canalizador: \["canalização", "canos"/);
  assert.match(comparador, /tipo\.termos \?\? \[\]/);
  assert.match(comparador, /correspondePesquisa\(tipo, pesquisa\)/);
  assert.match(comparador, /type="search"/);
  assert.match(comparador, /aria-label="Pesquisar negócio ou serviço"/);
  assert.match(comparador, /aria-live="polite"/);
  assert.match(comparador, /Limpar pesquisa/);
  assert.match(comparador, /Ver todos os negócios/);
  assert.match(page, /termos: servicos/);
});

test("a curadoria cobre os 17 negócios com quatro estilos por negócio", () => {
  const start = negocios.indexOf("export const MODELOS_RECOMENDADOS");
  const end = negocios.indexOf("\n};", start);
  const mapping = negocios.slice(start, end);
  const entries = [...mapping.matchAll(/^\s+("[^"]+"|[a-z-]+): \[([^\]]+)\],?$/gm)];
  assert.equal(entries.length, 17);
  let total = 0;
  for (const [, , styles] of entries) {
    const selected = [...styles.matchAll(/"[^"]+"/g)];
    assert.equal(selected.length, 4);
    total += selected.length;
  }
  assert.equal(total, 68);
  assert.match(negocios, /barbearia: \["luxo", "industrial", "moderno", "ousado"\]/);
});

test("os cartões mantêm hierarquia, identificação do estilo e pré-visualização", () => {
  assert.match(comparador, /modelos-estilo-card-copy/);
  assert.match(comparador, /modelos-estilo-meta/);
  assert.doesNotMatch(comparador, /cart-browser-bar/);
  assert.ok(comparador.includes("aria-label={`Ver "));
  assert.match(css, /\.modelos-estilo-preview \.cart-browser-bar/);
  assert.match(css, /\.modelos-estilo-card-compacto \.mini-thumb/);
});

test("a vitrine expõe quatro estilos em grelha 2×2 no mobile sem carrossel", () => {
  const start = css.lastIndexOf("/* Galeria mobile: os quatro estilos ficam visíveis");
  const visual = css.slice(start);
  assert.ok(visual.length > 1800);
  assert.match(visual, /\.modelos-negocio-estilos/);
  assert.match(visual, /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);
  assert.match(visual, /@media \(max-width: 900px\)/);
  assert.match(visual, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(visual, /overflow: visible/);
  assert.doesNotMatch(visual, /overflow-x: auto/);
  assert.match(visual, /scroll-snap-type: none/);
  assert.match(visual, /prefers-reduced-motion: reduce/);
  const previews = css.slice(css.lastIndexOf("/* Galeria — renderizar o template à escala natural"));
  assert.match(previews, /width: 100% !important/);
  assert.match(previews, /zoom: 1 !important/);
  assert.doesNotMatch(previews, /zoom: \.14/);
  assert.match(previews, /st-sec-servicos/);
  assert.match(previews, /st-hero-arte/);
});


test("o modelo de destaque de pintor mantém o estilo presente na curadoria", () => {
  assert.match(negocios, /pintor: \["editorial", "elegante", "moderno", "minimal"\]/);
  assert.match(negocios, /pintor: \{\s*estilo: "minimal"/);
});


test("as miniaturas mostram secções reais do modelo e não apenas o hero vazio", () => {
  const siteView = readFileSync("src/components/SiteView.tsx", "utf8");
  assert.ok(siteView.includes("{thumb ? <>{secoes.servicos}{secoes.vantagens}</> : ordemAtiva.map((secao) => secoes[secao])}"));
  assert.match(css, /mini-thumb \.site\[data-thumb="true"\] \.st-sec-servicos/);
  assert.match(css, /mini-thumb \.site\[data-thumb="true"\] \.st-serv/);
});

test("os cabeçalhos globais e dos modelos têm regras explícitas para mobile estreito", () => {
  assert.match(css, /@media \(max-width: 520px\)[\s\S]*?\.topo-in/);
  assert.match(css, /@media \(max-width: 719px\)[\s\S]*?\.site \.st-topo-in/);
  assert.match(css, /\.site \.st-nav-mobile a \{ font-size: 12px; \}/);
});
