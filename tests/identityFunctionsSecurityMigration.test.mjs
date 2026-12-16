import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sql = readFileSync("supabase/migrations/20261216211500_endurecer_funcoes_identidade.sql", "utf8");

test("novo_perfil mantém o trigger e deixa de estar executável por papéis cliente", () => {
  assert.match(sql, /create or replace function public\.novo_perfil\(\)[\s\S]*?returns trigger/i);
  assert.match(sql, /security definer[\s\S]*?set search_path = pg_catalog, public/i);
  assert.match(sql, /insert into public\.perfis \(id\)[\s\S]*?values \(new\.id\)[\s\S]*?on conflict do nothing/i);
  assert.match(sql, /revoke all on function public\.novo_perfil\(\) from public, anon, authenticated/i);
});

test("reivindicar_sites só usa email canónico de uma conta confirmada", () => {
  assert.match(sql, /from auth\.users as u[\s\S]*?where u\.id = auth\.uid\(\)[\s\S]*?u\.email_confirmed_at is not null/i);
  assert.match(sql, /where dono_id is null[\s\S]*?lower\(email_conta\) = v_email/i);
  assert.doesNotMatch(sql, /auth\.jwt\(\)\s*->>\s*'email'/i);
});

test("reivindicar_sites mantém execução autenticada e search_path fixo", () => {
  assert.match(sql, /create or replace function public\.reivindicar_sites\(\)[\s\S]*?security definer[\s\S]*?set search_path = pg_catalog, public/i);
  assert.match(sql, /revoke all on function public\.reivindicar_sites\(\) from public, anon, authenticated/i);
  assert.match(sql, /grant execute on function public\.reivindicar_sites\(\) to authenticated/i);
});
