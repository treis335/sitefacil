import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const route = readFileSync(new URL("../src/app/api/cron/diario/route.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../src/app/admin/operacoes/page.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../src/app/admin/layout.tsx", import.meta.url), "utf8");

test("cron diário guarda histórico sem impedir as tarefas quando o registo falha", () => {
  assert.match(route, /from\("@\/lib\/db"\)/);
  assert.match(route, /from\("registo_admin"\)\.insert/);
  assert.match(route, /acao: "cron_diario"/);
  assert.match(route, /catch \(erro\)/);
  assert.match(route, /evento: "cron_registo_falhou"/);
});

test("histórico guarda apenas estado e métricas, nunca dados pessoais ou mensagens de erro", () => {
  assert.match(route, /detalhe: \{ ok: !falhou, executadoEm, duracaoMs, tarefas \}/);
  assert.doesNotMatch(route, /detalhe:.*reason|detalhe:.*email|detalhe:.*token/i);
});

test("centro de operações exige autenticação administrativa e apresenta execuções e tarefas", () => {
  assert.match(page, /await exigirAdmin\(\)/);
  assert.match(page, /listarRegisto\(300\)/);
  assert.match(page, /cron_diario/);
  for (const tarefa of ["limparRascunhos", "cicloDiario", "limparDadosTitularExpirados", "limparPropostasExpiradas", "limparLogsPropostasIntegracoes", "sincronizarConversoesLeads"]) {
    assert.ok(page.includes(tarefa));
  }
  assert.match(page, /Histórico de execuções/);
  assert.match(page, /Configuração do ambiente/);
  assert.match(page, /process\.env\.STRIPE_SECRET_KEY/);
  assert.match(page, /Não representam um teste de disponibilidade/);
  assert.match(layout, /"\/admin\/operacoes", "Operações"/);
});
