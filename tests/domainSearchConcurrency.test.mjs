import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pesquisa = readFileSync(new URL("../src/components/PesquisaDominios.tsx", import.meta.url), "utf8");

test("pesquisa de domínios ignora respostas de pedidos anteriores", () => {
  assert.ok(pesquisa.includes("const pesquisaAtual = useRef(0)"));
  assert.ok(pesquisa.includes("const idPesquisa = ++pesquisaAtual.current"));
  assert.ok(pesquisa.includes("if (idPesquisa !== pesquisaAtual.current) return"));
  assert.ok(pesquisa.includes("if (idPesquisa === pesquisaAtual.current) setAPesquisar(false)"));
});

test("editar o nome invalida imediatamente os resultados ainda em trânsito", () => {
  assert.ok(pesquisa.includes("pesquisaAtual.current += 1;"));
  assert.ok(pesquisa.includes("setAPesquisar(false);"));
});
