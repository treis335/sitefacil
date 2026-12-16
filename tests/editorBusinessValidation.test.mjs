import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const editor = readFileSync(new URL("../src/components/EditorSite.tsx", import.meta.url), "utf8");

test("editor reutiliza a validação do servidor antes de permitir guardar", () => {
  assert.ok(editor.includes('import { limparDados, type DadosEditaveis } from "@/lib/dadosSite";'));
  assert.ok(editor.includes("const validacaoDados = limparDados(atual);"));
  assert.ok(editor.includes('const erroDados = "erro" in validacaoDados ? validacaoDados.erro : "";'));
  assert.ok(editor.includes("!servicosValidos || !dadosValidos"));
});

test("editor apresenta o erro dos dados junto ao controlo de gravação", () => {
  assert.ok(editor.includes('alterado && !dadosValidos ? <b className="erro" role="alert">{erroDados}</b>'));
  assert.ok(editor.includes('title={!dadosValidos ? erroDados : !servicosValidos ? "Corrija a lista de serviços antes de guardar." : undefined}'));
});
