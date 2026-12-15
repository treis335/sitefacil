import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sql = readFileSync("supabase/migrations/20261228000000_reivindicar_sites_email_confirmado.sql", "utf8");

test("reivindicar_sites exige sessão autenticada e email confirmado", () => {
  assert.match(sql, /if auth\.uid\(\) is null then[\s\S]*?return 0;/i);
  assert.match(sql, /u\.email_confirmed_at is not null/i);
  assert.match(sql, /where u\.id = auth\.uid\(\)/i);
});

test("reivindicar_sites usa o email canónico do Auth e só associa sites sem dono", () => {
  assert.match(sql, /select lower\(u\.email\)[\s\S]*?from auth\.users u/i);
  assert.match(sql, /where dono_id is null[\s\S]*?lower\(email_conta\) = v_email/i);
  assert.doesNotMatch(sql, /auth\.jwt\(\)\s*->>\s*'email'/i);
});

test("reivindicar_sites mantém execução restrita a authenticated", () => {
  assert.match(sql, /security definer[\s\S]*?set search_path = public/i);
  assert.match(sql, /revoke all on function public\.reivindicar_sites\(\) from public, anon/i);
  assert.match(sql, /grant execute on function public\.reivindicar_sites\(\) to authenticated/i);
});
