import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const editor = readFileSync(new URL("../src/components/EditorSite.tsx", import.meta.url), "utf8");

test("o editor permite descartar em conjunto textos, dados e imagens ainda não guardados", () => {
  assert.match(editor, /function descartarAlteracoes\(\)/);
  assert.match(editor, /setTextos\(guardado\)/);
  assert.match(editor, /setC\(guardadoC\)/);
  assert.match(editor, /setServTxt\(guardadoC\.servicos\.join\("\\n"\)\)/);
  assert.match(editor, /setIm\(guardadoIm\)/);
  assert.match(editor, /setVersao\(\(v\) => v \+ 1\)/);
});

test("descartar exige confirmação e não interfere com gravações ou uploads", () => {
  assert.match(editor, /window\.confirm\("Descartar todas as alterações ainda não guardadas\?"\)/);
  assert.match(editor, /if \(!alterado \|\| aGuardar \|\| aEnviar \|\| uploadLock\.current \|\| saveLock\.current\) return;/);
  assert.match(editor, /onClick=\{descartarAlteracoes\}/);
  assert.match(editor, /disabled=\{aGuardar \|\| aEnviar\} onClick=\{descartarAlteracoes\}/);
});

test("a ação de descartar só aparece quando existem alterações por guardar", () => {
  assert.match(editor, /\{alterado && <button type="button" className="btn btn-sec btn-sm" disabled=\{aGuardar \|\| aEnviar\} onClick=\{descartarAlteracoes\}>Descartar<\/button>\}/);
  assert.match(editor, /As alterações por guardar foram descartadas\./);
});
