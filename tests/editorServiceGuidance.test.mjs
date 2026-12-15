import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const editor = readFileSync(new URL("../src/components/EditorSite.tsx", import.meta.url), "utf8");

test("editor mostra a contagem de serviços em tempo real", () => {
  assert.ok(editor.includes("const resumo = resumoServicos(servTxt);"));\n  assert.ok(editor.includes("vistos.add(limpa.slice(0, 60).toLowerCase());"));
  assert.ok(editor.includes('{numeroServicos} de 12 serviços'));
});

test("editor explica o limite aplicado pelo servidor", () => {
  assert.ok(editor.includes("só os primeiros 12 serão guardados."));
  assert.ok(editor.includes("até 60 caracteres por serviço."));\n  assert.ok(editor.includes("linhas repetidas não contam."));\n  assert.ok(editor.includes("excedem 60 caracteres e serão cortadas."));
  assert.ok(editor.includes('className="ed-contagem" aria-live="polite"'));
});
