import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/GaleriaFiltro.tsx", "utf8");
const page = readFileSync("src/app/modelos/page.tsx", "utf8");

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

test("a galeria permite pesquisar também pelo nome do estilo", () => {
  assert.match(source, /Pesquisar atividade, serviço ou estilo/);
  assert.match(source, /setEstiloAtivo\("todos"\)/);
});


test("a galeria apresenta todas as combinações atividade × estilo", () => {
  assert.match(page, /NEGOCIOS\.flatMap/);
  assert.match(page, /ESTILOS\.map/);
  assert.match(page, /totalModelos = NEGOCIOS\.length \* ESTILOS\.length/);
  assert.match(page, /data-estilo=\{estilo\.id\}/);
  assert.ok(page.includes(String.raw`key={`${negocio.id}-${estilo.id}`}`));
});
