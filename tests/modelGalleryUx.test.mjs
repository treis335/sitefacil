import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/GaleriaFiltro.tsx", "utf8");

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
  assert.match(source, /Não encontrámos essa atividade/);
  assert.match(source, /function limparFiltros\(\)/);
  assert.match(source, /Limpar filtros/);
});
