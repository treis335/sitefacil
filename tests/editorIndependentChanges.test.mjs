import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const editor = readFileSync(new URL("../src/components/EditorSite.tsx", import.meta.url), "utf8");
const api = readFileSync(new URL("../src/app/api/conta/textos/route.ts", import.meta.url), "utf8");

test("alterações de texto e cor não dependem da validade dos dados comerciais existentes", () => {
  assert.match(editor, /dadosAlterados && !dadosValidos/);
  assert.match(editor, /dadosAlterados && \(!servicosValidos \|\| !dadosValidos\)/);
  assert.match(editor, /dadosAlterados && !servicosValidos/);
});

test("o editor só envia dados comerciais quando o utilizador os alterou", () => {
  assert.match(editor, /\.\.\.(dadosAlterados \? \{ dados: atual \} : \{\})/);
  assert.match(api, /if \(b\.dados !== undefined\)/);
  assert.match(api, /let dados = null/);
});

test("o editor só envia imagens quando houve alterações de fotografias", () => {
  assert.match(editor, /imagensAtivas && imagensAlteradas \? \{ imagens: im \} : \{\}/);
  assert.match(editor, /const imagensAlteradas = JSON\.stringify\(im\) !== JSON\.stringify\(guardadoIm\)/);
});

test("a validação continua obrigatória quando se alteram os dados do negócio", () => {
  assert.match(editor, /if \(b\.dados !== undefined\)/);
  assert.match(api, /const v = limparDados\(b\.dados\)/);
  assert.match(api, /if \("erro" in v\) return NextResponse\.json\(\{ erro: v\.erro \}, \{ status: 400 \}\)/);
});
