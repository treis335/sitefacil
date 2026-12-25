import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/components/PedidoNovo.tsx", import.meta.url), "utf8");

test("pedido de apoio explica o limite e o número de caracteres restantes", () => {
  assert.match(source, /const LIMITE_PEDIDO = 1000/);
  assert.match(source, /maxLength=\{LIMITE_PEDIDO\}/);
  assert.match(source, /aria-describedby="pedido-novo-ajuda"/);
  assert.match(source, /aria-live="polite"/);
  assert.match(source, /\{texto\.length\} \/ \{LIMITE_PEDIDO\} caracteres/);
});

test("pedido de apoio envia texto limpo e impede submissões vazias ou repetidas", () => {
  assert.match(source, /const pedido = texto\.trim\(\)/);
  assert.match(source, /if \(!siteId \|\| !pedido \|\| aEnviar\) return/);
  assert.match(source, /JSON\.stringify\(\{ siteId, texto: pedido \}\)/);
  assert.match(source, /disabled=\{aEnviar \|\| !siteId \|\| !texto\.trim\(\)\}/);
});

test("pedido de apoio apresenta erro útil mesmo quando a API não devolve JSON", () => {
  assert.match(source, /r\.json\(\)\.catch\(\(\) => null\)/);
  assert.match(source, /Não foi possível enviar o pedido\. Tente novamente\./);
  assert.match(source, /finally \{\s*setAEnviar\(false\)/);
});
