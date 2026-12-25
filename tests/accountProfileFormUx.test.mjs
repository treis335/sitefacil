import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/components/NomeForm.tsx", import.meta.url), "utf8");

test("profile name form normalizes whitespace and avoids unchanged submissions", () => {
  assert.match(source, /function normalizarNome\(valor: string\)/);
  assert.match(source, /replace\(\/\\s\+\/g, " "\)\.trim\(\)/);
  assert.match(source, /const alterado = normalizarNome\(nome\) !== normalizarNome\(inicial\)/);
  assert.match(source, /if \(!alterado \|\| aGuardar\) return/);
  assert.match(source, /disabled=\{aGuardar \|\| !alterado\}/);
});

test("profile name form handles API errors and always resets its loading state", () => {
  assert.match(source, /r\.json\(\)\.catch\(\(\) => null\)/);
  assert.match(source, /Não foi possível guardar o nome\. Tente novamente\./);
  assert.match(source, /finally \{\s*setAGuardar\(false\)/);
});

test("profile name form announces success accessibly and labels its input", () => {
  assert.match(source, /htmlFor="conta-nome"/);
  assert.match(source, /id="conta-nome"/);
  assert.match(source, /role="status"/);
  assert.match(source, /Nome guardado com sucesso\./);
});
