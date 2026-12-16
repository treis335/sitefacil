import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const home = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
const editor = readFileSync(new URL("../src/components/EditorSite.tsx", import.meta.url), "utf8");

test("a FAQ explica corretamente a edição autónoma após publicação", () => {
  assert.match(home, /Depois de publicado, pode entrar na sua conta e editar os textos, dados do negócio, serviços e fotografias diretamente no seu site\./);
  assert.doesNotMatch(home, /Diga-nos o que pretende alterar e tratamos disso por si/);
});

test("o editor disponibiliza os campos anunciados na FAQ", () => {
  assert.match(editor, /textos e cores/);
  assert.match(editor, /dados do negócio/);
  assert.match(editor, /fotografias/);
  assert.match(editor, /mudarServicos/);
});


test("o editor impede guardar serviços vazios, em excesso ou demasiado longos", () => {
  assert.match(editor, /const servicosValidos = numeroServicos >= 1 && numeroServicos <= 12 && resumo\.longos === 0/);
  assert.match(editor, /disabled={!alterado \|\| aGuardar \|\| aEnviar \|\| \(dadosAlterados && \(!servicosValidos \|\| !dadosValidos\)\)}/);
  assert.match(editor, /aria-invalid={!servicosValidos}/);
  assert.match(editor, /encurte-as para guardar/);
});
