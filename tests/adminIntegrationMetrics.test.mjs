import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/app/admin/integracoes/page.tsx", import.meta.url), "utf8");
const ui = readFileSync(new URL("../src/app/admin/integracoes/IntegracoesAdmin.tsx", import.meta.url), "utf8");

test("métricas da API são lidas apenas no painel protegido e com janela limitada", () => {
  assert.match(page, /await exigirAdmin\(\)/);
  assert.match(page, /from\("propostas_integracoes_logs"\)/);
  assert.match(page, /select\("integracao_id,http_status,criado_em"\)/);
  assert.match(page, /\.gte\("criado_em"/);
  assert.match(page, /7 \* 24 \* 60 \* 60 \* 1000/);
  assert.match(page, /\.limit\(5000\)/);
  assert.doesNotMatch(page, /authorization|key_hash|token/i);
});

test("painel apresenta volume e erros sem expor segredos das integrações", () => {
  assert.match(ui, /Pedidos · 24 h/);
  assert.match(ui, /Respostas de erro · 24 h/);
  assert.match(ui, /pedidos7d/);
  assert.match(ui, /erros7d/);
  assert.match(ui, /key_prefixo/);
  assert.doesNotMatch(ui, /key_hash|token\b/i);
  assert.match(ui, /logsIndisponiveis/);
});
