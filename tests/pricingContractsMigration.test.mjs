import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const migration = readFileSync(new URL("../supabase/migrations/20261231100000_contratos_comerciais_precos.sql", import.meta.url), "utf8");
const sitesRoute = readFileSync(new URL("../src/app/api/sites/route.ts", import.meta.url), "utf8");
const checkout = readFileSync(new URL("../src/lib/checkout.ts", import.meta.url), "utf8");
const renewRoute = readFileSync(new URL("../src/app/api/stripe/renovar/route.ts", import.meta.url), "utf8");
const db = readFileSync(new URL("../src/lib/db.ts", import.meta.url), "utf8");

test("contrato comercial guarda preços iniciais e anuais como snapshots separados", () => {
  for (const campo of [
    "preco_primeiro_ano_base_cent",
    "suplemento_dominio_primeiro_ano_cent",
    "preco_primeiro_ano_total_cent",
    "preco_renovacao_base_cent",
    "suplemento_dominio_renovacao_cent",
    "preco_renovacao_total_cent",
    "versao_politica",
  ]) assert.ok(migration.includes(campo), "Campo em falta: " + campo);
  assert.ok(migration.includes("check (moeda = 'EUR')"));
});

test("reserva de fundador é serializada, limitada a 50 e não conta tráfego de teste", () => {
  assert.ok(migration.includes("pg_advisory_xact_lock(hashtextextended('sitefacil:oferta-fundador:v1', 0))"));
  assert.match(migration, /v_fundadores < 50/);
  assert.ok(migration.includes("ambiente_teste = false"));
  assert.ok(migration.includes("now() + interval '36 hours'"));
  assert.ok(migration.includes("contratos_comerciais_um_founder_cliente_uk"));
});

test("os contratos de pré-lançamento não consomem lugares e o histórico de compras não é reescrito", () => {
  assert.ok(migration.includes("'pre-lancamento-reclassificado-2026-12'"));
  assert.ok(migration.includes("true,"));
  assert.ok(!/update\s+public\.compras\s+set\s+valor_cent/i.test(migration));
  assert.ok(!/delete\s+from\s+public\.compras/i.test(migration));
});

test("a criação de site usa exclusivamente a reserva calculada pelo servidor", () => {
  assert.ok(sitesRoute.includes("db.reservarContratoComercial(site.id, u.id"));
  assert.ok(sitesRoute.includes("contrato.precoPrimeiroAnoTotalCent"));
  assert.ok(sitesRoute.includes("contratoComercialId: contrato.id"));
  assert.ok(!sitesRoute.includes("b.valor"));
  assert.ok(db.includes('rpc("reservar_contrato_comercial"'));
});

test("o checkout compara o montante da compra com o contrato antes de chamar Stripe", () => {
  assert.ok(checkout.includes("precoBloqueado !== k.valor_cent"));
  assert.ok(checkout.includes("preco_primeiro_ano_cent"));
  assert.ok(checkout.includes("preco_renovacao_anual_cent"));
  assert.ok(checkout.indexOf("precoBloqueado !== k.valor_cent") < checkout.indexOf("stripe().checkout.sessions.create"));
});

test("o webhook valida o preço do contrato antes de publicar ou renovar", () => {
  const cumprimento = migration.slice(migration.indexOf("create or replace function public.cumprir_compra"));
  assert.ok(cumprimento.includes("cc.preco_primeiro_ano_total_cent <> c.valor_cent"));
  assert.ok(cumprimento.includes("cc.preco_renovacao_total_cent <> c.valor_cent"));
  assert.ok(cumprimento.indexOf("cc.preco_primeiro_ano_total_cent <> c.valor_cent") < cumprimento.indexOf("update public.compras"));
  assert.ok(cumprimento.includes("set estado = 'ativo', reservado_ate = null"));
});

test("a renovação obtém o preço anual do contrato sem receber um preço do browser", () => {
  assert.ok(renewRoute.includes('rpc("reservar_compra_renovacao_comercial"'));
  assert.ok(!renewRoute.includes("RENOVACAO * 100"));
  assert.ok(migration.includes("cc.preco_renovacao_total_cent"));
  assert.ok(migration.includes("p_descricao text"));
});

test("as funções comerciais estão limitadas a service_role e a leitura ao dono do site", () => {
  assert.ok(migration.includes("revoke all on function public.reservar_contrato_comercial"));
  assert.ok(migration.includes("to service_role"));
  assert.ok(migration.includes("d.dono_id = auth.uid()"));
});

test("lugares de fundador sobrevivem ao cancelamento ou eliminação do site", () => {
  assert.ok(migration.includes("create table if not exists public.ofertas_fundador_lugares"));
  assert.ok(migration.includes("estado in ('reservado', 'consumido', 'expirado')"));
  assert.ok(migration.includes("on public.ofertas_fundador_lugares (cliente_id)"));
  assert.ok(migration.includes("where estado in ('reservado', 'consumido')"));
  assert.ok(migration.includes("from public.ofertas_fundador_lugares"));
  assert.ok(migration.includes("set estado = 'consumido', reservado_ate = null, consumido_em = now()"));
  assert.ok(migration.includes("on conflict (contrato_comercial_id) do update"));
});

test("expiração de uma reserva liberta a vaga, mas um lugar consumido não expira", () => {
  assert.ok(migration.includes("set estado = 'expirado', reservado_ate = null"));
  assert.ok(migration.includes("where estado = 'reservado'"));
  assert.ok(migration.includes("estado in ('reservado', 'consumido')"));
  assert.ok(!/update public\.ofertas_fundador_lugares[\s\S]{0,400}where estado in \('reservado', 'consumido'\)/.test(migration));
});

test("o trigger alinha a validade da reserva com a sessão Stripe", () => {
  assert.ok(migration.includes("as $$\nbegin\n  if new.contrato_comercial_id"));
  assert.ok(migration.includes("new.expira_em + interval '1 hour'"));
  assert.ok(migration.includes("update public.ofertas_fundador_lugares"));
  assert.ok(migration.includes("$$;\n\ndrop trigger if exists compras_prolongar_reserva_contrato"));
});

test("renovação administrativa usa preço bloqueado, regista compra e é idempotente", () => {
  assert.ok(migration.includes("create or replace function public.registar_renovacao_manual"));
  assert.ok(migration.includes("create table if not exists public.renovacoes_admin_idempotencia"));
  assert.ok(migration.includes("pedido_id uuid primary key"));
  assert.ok(migration.includes("insert into public.renovacoes_admin_idempotencia (pedido_id, site_id, compra_id)"));
  assert.ok(!migration.includes("admin-renovacao:"));
  assert.ok(migration.includes("cc.preco_renovacao_total_cent"));
  assert.ok(migration.includes("p_pedido_id uuid"));
  assert.ok(migration.includes("registar_renovacao_manual(uuid, text, uuid)"));
  assert.ok(migration.includes("grant execute on function public.registar_renovacao_manual"));
});

test("trigger interno de reserva não tem execução pública", () => {
  assert.ok(migration.includes("revoke all on function public.prolongar_reserva_contrato_ao_associar_checkout() from public, anon, authenticated"));
  assert.ok(migration.includes("grant execute on function public.prolongar_reserva_contrato_ao_associar_checkout() to service_role"));
});

test("preços de contratos ativos são imutáveis ao nível da BD", () => {
  assert.ok(migration.includes("create or replace function public.impedir_alteracao_preco_contrato_ativo()"));
  assert.ok(migration.includes("old.estado = 'ativo'"));
  assert.ok(migration.includes("new.preco_primeiro_ano_total_cent is distinct from old.preco_primeiro_ano_total_cent"));
  assert.ok(migration.includes("new.preco_renovacao_total_cent is distinct from old.preco_renovacao_total_cent"));
  assert.ok(migration.includes("O preço de um contrato comercial ativo é imutável."));
  assert.ok(migration.includes("create trigger contratos_comerciais_preco_ativo_immutavel"));
});

test("reserva de fundador existente prolonga também a reserva do lugar", () => {
  assert.equal((migration.match(/reservado_ate = greatest\(coalesce\(public\.ofertas_fundador_lugares\.reservado_ate, now\(\)\), excluded\.reservado_ate\)/g) ?? []).length, 2);
  assert.ok(migration.includes("estado in ('expirado', 'reservado')"));
});

test("webhook bloqueia sessões antigas sem contrato comercial associado", () => {
  const cumprimento = migration.slice(migration.indexOf("create or replace function public.cumprir_compra"));
  assert.ok(cumprimento.includes("c.tipo in ('site', 'renovacao') and c.contrato_comercial_id is null"));
  assert.ok(cumprimento.includes("return 'contrato_invalido'"));
});

test("sessão expirada ou pagamento assíncrono falhado liberta a vaga imediatamente", () => {
  const trigger = migration.slice(
    migration.indexOf("create or replace function public.prolongar_reserva_contrato_ao_associar_checkout"),
    migration.indexOf("drop trigger if exists compras_prolongar_reserva_contrato"),
  );
  assert.ok(trigger.includes("old.estado = 'pendente'"));
  assert.ok(trigger.includes("old.stripe_session_id is not null"));
  assert.ok(trigger.includes("new.stripe_session_id is null"));
  assert.ok(trigger.includes("new.estado = 'pendente'"));
  assert.ok(trigger.includes("set estado = 'expirado', reservado_ate = null"));
});

test("a confirmação de pagamento não liberta a vaga antes de consumir o lugar fundador", () => {
  const trigger = migration.slice(
    migration.indexOf("create or replace function public.prolongar_reserva_contrato_ao_associar_checkout"),
    migration.indexOf("drop trigger if exists compras_prolongar_reserva_contrato"),
  );
  assert.ok(trigger.includes("new.estado = 'pendente'"));
  assert.ok(migration.includes("set estado = 'consumido', reservado_ate = null, consumido_em = now()"));
});

test("o retry de checkout reavalia a reserva, não prolonga cegamente a vaga e sincroniza o preço pendente", () => {
  const reserva = migration.slice(
    migration.indexOf("create or replace function public.reservar_contrato_comercial"),
    migration.indexOf("create or replace function public.reservar_compra_renovacao_comercial"),
  );
  assert.ok(reserva.includes("v_contrato.ambiente_teste is distinct from coalesce(p_ambiente_teste, false)"));
  assert.equal((reserva.match(/update public\.compras[\s\S]{0,180}set contrato_comercial_id = v_contrato\.id/g) ?? []).length, 2);
  assert.ok(reserva.includes("valor_cent = v_contrato.preco_primeiro_ano_total_cent"));
  assert.ok(reserva.includes("moeda = v_contrato.moeda"));
  assert.ok(!reserva.includes("set reservado_ate = greatest(reservado_ate, now() + interval '36 hours')"));
});

test("a reserva comercial rejeita site sem dono ou com titular diferente", () => {
  const reserva = migration.slice(
    migration.indexOf("create or replace function public.reservar_contrato_comercial"),
    migration.indexOf("create or replace function public.reservar_compra_renovacao_comercial"),
  );
  assert.ok(reserva.includes("if not found or v_dono is distinct from p_cliente_id then"));
  assert.ok(!reserva.includes("if not found or v_dono <> p_cliente_id then"));
});
