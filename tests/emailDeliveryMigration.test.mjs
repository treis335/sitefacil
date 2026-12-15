import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync("supabase/migrations/20261229000000_email_delivery_retries.sql", "utf8");
const source = readFileSync("src/lib/email.ts", "utf8");

test("a reserva de email é atómica e só recupera falhas ou reservas antigas", () => {
  assert.match(migration, /create or replace function public\.reservar_email/i);
  assert.match(migration, /on conflict \(chave\) do update/i);
  assert.match(migration, /estado = 'falhou'/i);
  assert.match(migration, /estado = 'a_enviar'[\s\S]*?interval '30 minutes'/i);
  assert.match(migration, /security definer[\s\S]*?set search_path = public/i);
});

test("os registos antigos mantêm estado enviado e a reserva não duplica envios concluídos", () => {
  assert.match(migration, /estado text not null default 'enviado'/i);
  assert.match(migration, /where public\.emails_enviados\.estado = 'falhou'/i);
  assert.match(migration, /grant execute on function public\.reservar_email\(text, text, text\) to service_role/i);
});

test("a finalização regista enviado/falhado sem apagar a chave idempotente", () => {
  assert.match(migration, /create or replace function public\.concluir_email/i);
  assert.match(migration, /estado = case when p_sucesso then 'enviado' else 'falhou' end/i);
  assert.match(source, /sb\.rpc\("concluir_email"/);
  assert.doesNotMatch(source, /\.from\("emails_enviados"\)\.delete/);
});

test("o envio usa sempre a mesma chave idempotente no fornecedor", () => {
  assert.match(source, /sb\.rpc\("reservar_email"/);
  assert.match(source, /"Idempotency-Key": o\.chave\.slice\(0, 250\)/);
  assert.match(source, /cache: "no-store"/);
});
