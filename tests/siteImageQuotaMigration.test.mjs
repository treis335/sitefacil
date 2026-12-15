import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync("supabase/migrations/20261230000000_site_image_quota.sql", "utf8");
const route = readFileSync("src/app/api/conta/imagem/route.ts", "utf8");

test("a quota de imagens é reservada atomicamente por site", () => {
  assert.match(migration, /pg_advisory_xact_lock\(hashtextextended\(p_site_id::text, 0\)\)/i);
  assert.match(migration, /from storage\.objects[\s\S]*?bucket_id = 'sites'/i);
  assert.match(migration, /from public\.site_imagens_reservas[\s\S]*?expira_em > now\(\)/i);
  assert.match(migration, /if v_total >= p_limite then[\s\S]*?return null/i);
});

test("as reservas expiram e são libertadas depois do upload", () => {
  assert.match(migration, /expira_em timestamptz not null default \(now\(\) \+ interval '20 minutes'\)/i);
  assert.match(migration, /delete from public\.site_imagens_reservas[\s\S]*?expira_em <= now\(\)/i);
  assert.match(route, /finally[\s\S]*?rpc\("libertar_reserva_imagem_site"/i);
});

test("as RPCs de quota só podem ser chamadas pela chave de serviço", () => {
  assert.match(migration, /alter table public\.site_imagens_reservas enable row level security/i);
  assert.match(migration, /revoke all on public\.site_imagens_reservas from public, anon, authenticated/i);
  assert.match(migration, /grant execute on function public\.reservar_imagem_site\(uuid, integer\) to service_role/i);
  assert.match(migration, /grant execute on function public\.libertar_reserva_imagem_site\(uuid\) to service_role/i);
});

test("o endpoint deixa de depender de uma contagem não atómica no Storage", () => {
  assert.match(route, /rpc\("reservar_imagem_site"/);
  assert.doesNotMatch(route, /bucket\.list\(siteId, \{ limit: MAX_FICHEIROS \+ 1 \}\)/);
});
