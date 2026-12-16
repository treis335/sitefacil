import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const ler = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("centro de operações verifica serviços sem expor credenciais nem executar operações comerciais", async () => {
  const lib = await ler("../src/lib/operacoesAdmin.ts");
  const page = await ler("../src/app/admin/operacoes/page.tsx");

  for (const variavel of ["SUPABASE_URL", "SUPABASE_KEY", "SUPABASE_SERVICE_KEY", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "RESEND_API_KEY", "CRON_SECRET"]) {
    assert.ok(lib.includes(variavel), `deve verificar ${variavel}`);
  }
  assert.match(lib, /select\("id",\s*\{\s*count:\s*"exact",\s*head:\s*true\s*\}\)/);
  assert.match(lib, /startsWith\("sk_test_"\)/);
  assert.match(lib, /Não são pagamentos reais|não são pagamentos reais/);
  assert.match(lib, /não confirma a última execução do cron/);
  assert.doesNotMatch(lib, /stripe\(\)\.(?:checkout|paymentIntents)|enviarEmail\(/);
  assert.doesNotMatch(lib, /console\.(?:log|error).*process\.env/);
  assert.match(page, /await exigirAdmin\(\)/);
  assert.match(page, /Centro de operações/);
  assert.match(page, /Não são apresentados segredos/);
});
