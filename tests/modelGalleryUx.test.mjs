import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/modelos/page.tsx", "utf8");
const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const comparador = readFileSync("src/components/EstilosPorAtividade.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("a galeria apresenta primeiro atividades únicas, sem cartões repetidos por estilo", () => {
  assert.match(page, /NEGOCIOS\.map/);
  assert.match(page, /EstilosPorAtividade/);
  assert.doesNotMatch(page, /NEGOCIOS\.flatMap/);
  assert.doesNotMatch(page, /<GaleriaFiltro/);
});

test("cada atividade apresenta as suas direções visuais dentro do mesmo grupo", () => {
  assert.match(comparador, /modelosPorAtividade\[tipo\.id\]/);
  assert.match(comparador, /estilosDoTipo\.map/);
  assert.match(comparador, /Primeiro o negócio\. Depois o estilo\./);
  assert.match(comparador, /tipoInicial/);
  assert.match(comparador, /Miniatura tipoId=\{tipo\.id\} estilo=\{estilo\.id\}/);
});

test("a galeria permite abrir diretamente uma atividade através do URL", () => {
  assert.match(page, /searchParams: Promise<\{ tipo\?: string \}>/);
  assert.match(page, /tipoInicial=\{tipoInicial\}/);
});

test("a curadoria cobre todos os 17 setores com três modelos cada", () => {
  const start = negocios.indexOf("export const MODELOS_RECOMENDADOS");
  const end = negocios.indexOf("\n};", start);
  const mapping = negocios.slice(start, end);
  const entries = [...mapping.matchAll(/^\s+("[^"]+"|[a-z-]+): \[([^\]]+)\],?$/gm)];
  assert.equal(entries.length, 17);
  let total = 0;
  for (const [, , styles] of entries) {
    const selected = [...styles.matchAll(/"[^"]+"/g)];
    assert.equal(selected.length, 3);
    total += selected.length;
  }
  assert.equal(total, 51);
  for (const style of ["moderno", "elegante", "minimal", "luxo"]) {
    assert.match(negocios, new RegExp(`"${style}"`));
  }
});

test("a pesquisa encontra atividades por nome, sinónimos e serviços reais do catálogo", () => {
  assert.match(comparador, /const ALIASES_PESQUISA: Record<string, string\[\]> =/);
  assert.match(comparador, /mecanico: \["oficina", "automóvel"/);
  assert.match(comparador, /canalizador: \["canalização", "canos"/);
  assert.match(comparador, /\...\(tipo\.termos \?\? \[\]\)/);
  assert.match(comparador, /correspondePesquisa\(item, pesquisa\)/);
  assert.match(comparador, /type="search"/);
  assert.match(comparador, /aria-label="Pesquisar atividade ou serviço"/);
  assert.match(comparador, /Não encontrámos essa atividade ou serviço/);
  assert.match(page, /termos: servicos/);
  assert.match(comparador, /tiposFiltrados\.map/);
});

test("a atividade inicial acompanha alterações do parâmetro sem recarregar a página", () => {
  assert.match(comparador, /useEffect\(\(\) => \{[\s\S]*?setTipoAtivo\(tipoInicial\)[\s\S]*?\}, \[tipoInicial, tipos\]\)/);
});

test("a pesquisa apresenta contagem e permite limpar ou recuperar resultados", () => {
  assert.match(comparador, /aria-live="polite"/);
  assert.match(comparador, /Limpar pesquisa/);
  assert.match(comparador, /Ver todas as atividades/);
  assert.match(comparador, /atividades encontradas/);
});

test("a galeria mantém os filtros utilizáveis em mobile e respeita navegação acessível", () => {
  assert.match(css, /\.modelos-tipos \{ display:flex; flex-wrap:nowrap; overflow-x:auto/);
  assert.match(css, /scroll-snap-type:x proximity/);
  assert.match(css, /\.modelos-estilos-grelha \{ grid-template-columns:minmax\(0,1fr\); \}/);
  assert.match(comparador, /aria-live="polite"/);
  assert.match(comparador, /aria-pressed=\{item\.id === tipo\.id\}/);
});

test("a pesquisa aceita vários termos em qualquer ordem e associa o campo aos filtros", () => {
  assert.match(comparador, /split\(\x2f\\s\+\x2f\)/);
  assert.match(comparador, /termos\.every\(\(termo\) => indice\.includes\(termo\)\)/);
  assert.match(comparador, /aria-controls="modelos-atividades"/);
  assert.match(comparador, /id="modelos-atividades"/);
});


test("os cartões da galeria apresentam miniaturas e hierarquia editorial consistentes", () => {
  assert.match(comparador, /modelos-estilo-card-copy/);
  assert.match(comparador, /modelos-estilo-meta/);
  assert.match(comparador, /Proposta visual 0\{index \+ 1\}/);
  assert.match(comparador, /Pré-visualização do site/);
  assert.match(comparador, /aria-label=\{\`Ver demonstração/);
  assert.match(css, /\.modelos-estilo-preview \.cart-browser-bar/);
  assert.match(css, /\.modelos-estilo-card-copy \{/);
});

test("a apresentação da galeria tem composição responsiva premium sem cortar miniaturas", () => {
  const visual = css.slice(css.lastIndexOf("/* Gallery art direction — premium presentation for the model catalogue. */"));
  assert.ok(visual.length > 5000);
  assert.match(visual, /grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(visual, /@media \(max-width: 1020px\)[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(visual, /@media \(max-width: 719px\)[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(visual, /height: clamp\(185px, 58vw, 245px\)/);
  assert.match(visual, /prefers-reduced-motion: reduce/);
});
