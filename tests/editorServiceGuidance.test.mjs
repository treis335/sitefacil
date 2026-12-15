import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const editor = readFileSync(new URL("../src/components/EditorSite.tsx", import.meta.url), "utf8");

test("editor mostra a contagem de serviços em tempo real", () => {
  assert.ok(editor.includes("const resumo = resumoServicos(servTxt);"));
  assert.ok(editor.includes("vistos.add(limpa.slice(0, 60).toLowerCase());"));
  assert.ok(editor.includes('{numeroServicos} de 12 serviços'));
});

test("editor explica o limite aplicado pelo servidor", () => {
  assert.ok(editor.includes("só os primeiros 12 serão guardados."));
  assert.ok(editor.includes("até 60 caracteres por serviço."));
  assert.ok(editor.includes("linhas repetidas não contam."));
  assert.ok(editor.includes("excedem 60 caracteres e serão cortadas."));
  assert.ok(editor.includes('className="ed-contagem" aria-live="polite"'));
});

test("editor limita os ficheiros aos formatos aceites e evita uploads concorrentes", () => {
  assert.ok(editor.includes('const TIPOS_IMAGEM = "image/jpeg,image/png,image/webp";'));
  assert.equal((editor.match(/accept=\{TIPOS_IMAGEM\}/g) ?? []).length, 3);
  assert.ok(editor.includes("if (aGuardar || uploadLock.current) return;"));
  assert.ok(editor.includes("const uploadLock = useRef(false);"));
  assert.ok(editor.includes("uploadLock.current = true;"));
  assert.ok(editor.includes("uploadLock.current = false;"));
  assert.ok(editor.includes("busy={aGuardar || aEnviar}"));
});

test("editor identifica as áreas alteradas e comunica operações em curso", () => {
  assert.ok(editor.includes('textosAlterados && "textos e cores"'));
  assert.ok(editor.includes('dadosAlterados && "dados do negócio"'));
  assert.ok(editor.includes('imagensAlteradas && "fotografias"'));
  assert.ok(editor.includes("Tem alterações por guardar:"));
  assert.ok(editor.includes("A guardar as alterações..."));
  assert.ok(editor.includes("A enviar fotografia..."));
});
