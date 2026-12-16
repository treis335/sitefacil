import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const route = readFileSync(new URL("../src/app/api/cron/diario/route.ts", import.meta.url), "utf8");

test("cron diário exige segredo e falha fechado quando não está configurado", () => {
  assert.match(route, /const segredo = process\.env\.CRON_SECRET/);
  assert.match(route, /!segredo \|\| req\.headers\.get\("authorization"\) !== `Bearer \$\{segredo\}`/);
  assert.match(route, /status: 401/);
});

test("cron diário executa todas as tarefas independentemente de falhas isoladas", () => {
  assert.match(route, /Promise\.allSettled/);
  for (const tarefa of [
    "limparRascunhos",
    "cicloDiario",
    "limparDadosTitularExpirados",
    "limparPropostasExpiradas",
    "limparLogsPropostasIntegracoes",
    "sincronizarConversoesLeads",
  ]) assert.ok(route.includes(tarefa));
});

test("cron devolve estado global, duração e estado individual sem expor detalhes de erro", () => {
  assert.match(route, /ok: !falhou/);
  assert.match(route, /executadoEm/);
  assert.match(route, /const duracaoMs = Date\\.now\\(\\) - inicio/);
  assert.match(route, /const tarefas = Object\.fromEntries/);
  assert.match(route, /estado: estadoTarefa\(resultado\)/);
  assert.match(route, /status: falhou \? 500 : 200/);
  assert.doesNotMatch(route, /reason\.message\s*\}/);
});
