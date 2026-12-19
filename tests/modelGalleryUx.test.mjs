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
  assert.match(comparador, /Pré-visualização/);
  assert.ok(comparador.includes("aria-label={`Ver "));
  assert.match(css, /\.modelos-estilo-preview \.cart-browser-bar/);
  assert.match(css, /\.modelos-estilo-card-compacto \.mini-thumb/);
});

test("a vitrine mantém quatro estilos lado a lado e adapta a apresentação a mobile", () => {
  const start = css.lastIndexOf("/* Vitrine: negócios e respetivos estilos sempre visíveis");
  const visual = css.slice(start);
  assert.ok(visual.length > 2500);
  assert.match(visual, /\.modelos-negocios-grelha/);
  assert.match(visual, /\.modelos-negocio-estilos\s*\{[^}]*grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(visual, /@media\(max-width:900px\)/);
  assert.match(visual, /@media\(max-width:480px\)/);
  assert.match(visual, /overflow-x:auto/);
  assert.match(visual, /scroll-snap-type:x mandatory/);
  assert.ok(visual.includes("flex:0 0 min(43vw,180px)"));
  assert.match(visual, /prefers-reduced-motion:reduce/);
  assert.match(visual, /zoom:1!important/);
});


test("os modelos de destaque usam estilos presentes na curadoria do respetivo negócio", () => {
  const start = negocios.indexOf("export const MODELOS_RECOMENDADOS");
  const end = negocios.indexOf("\n};", start);
  const mapping = negocios.slice(start, end);
  const highlightsStart = negocios.indexOf("export const MODELOS_DESTAQUE");
  const highlightsEnd = negocios.indexOf("\n} as const;", highlightsStart);
  const highlights = negocios.slice(highlightsStart, highlightsEnd);
  for (const match of highlights.matchAll(/^\\s+(?:"([^"]+)"|([a-z-]+)): \\{\\s*estilo: "([^"]+)"/gm)) {
    const tipo = match[1] ?? match[2];
    const estilo = match[3];
    const entry = mapping.match(new RegExp(`^\\\\s+${tipo}: \\\\[(.*)\\\\],?$`, "m"));
    assert.ok(entry?.[1].includes(`"${estilo}"`), `O destaque de ${tipo} usa ${estilo}, que não está recomendado`);
  }
});
