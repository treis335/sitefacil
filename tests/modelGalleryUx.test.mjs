import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/GaleriaFiltro.tsx", "utf8");
const page = readFileSync("src/app/modelos/page.tsx", "utf8");
const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const comparador = readFileSync("src/components/EstilosPorAtividade.tsx", "utf8");

test("a galeria normaliza acentos e maiúsculas na pesquisa", () => {
  assert.match(source, /toLocaleLowerCase\("pt-PT"\)/);
  assert.match(source, /normalize\("NFD"\)/);
  assert.match(source, /replace\(\/\[\\u0300-\\u036f\]\/g, ""\)/);
});

test("a pesquisa pode ser limpa pelo teclado e tem rótulos acessíveis", () => {
  assert.match(source, /e\.key === "Escape"/);
  assert.match(source, /aria-describedby="modelos-ajuda"/);
  assert.match(source, /role="status" aria-live="polite"/);
});

test("a galeria informa resultados vazios e permite repor filtros", () => {
  assert.match(source, /Não encontrámos modelos com estes critérios/);
  assert.match(source, /function limparFiltros\(\)/);
  assert.match(source, /Limpar filtros/);
});

test("a galeria filtra atividade e direção visual de forma independente", () => {
  assert.match(source, /estiloAtivo/);
  assert.match(source, /data-estilo/);
  assert.match(source, /correspondeGrupo && correspondeEstilo && correspondeTexto/);
  assert.match(source, /Filtrar modelos por estilo visual/);
});

test("a pesquisa permite filtrar pelos quatro estilos recomendados", () => {
  assert.match(page, /ESTILOS_RECOMENDADOS/);
  assert.match(page, /data-estilo=\{estilo\.id\}/);
});

test("a galeria apresenta apenas os modelos definidos na curadoria", () => {
  assert.match(page, /MODELOS_RECOMENDADOS\[negocio\.id\]/);
  assert.match(page, /totalModelos = NEGOCIOS\.reduce/);
  assert.match(negocios, /export const MODELOS_RECOMENDADOS/);
  assert.match(negocios, /export const ESTILOS_RECOMENDADOS/);
  assert.match(comparador, /modelosPorAtividade\[tipo\.id\]/);
  assert.match(comparador, /Três propostas\. O seu negócio\./);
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
