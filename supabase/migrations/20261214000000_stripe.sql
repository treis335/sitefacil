-- Pagamentos com Stripe (modo de teste primeiro). Corre no Supabase: SQL Editor > Run. Pode correr-se mais do que uma vez.

-- 1) Compras: PayPal, sessão do Stripe e quando expira o pagamento em curso
alter table public.compras drop constraint if exists compras_metodo_check;
alter table public.compras add constraint compras_metodo_check check (metodo in ('teste', 'cartao', 'mbway', 'multibanco', 'paypal'));
alter table public.compras add column if not exists stripe_session_id text;
alter table public.compras add column if not exists expira_em timestamptz;
-- A mesma referência (payment_intent) nunca pode estar em duas compras: é isto que garante que um pagamento só conta uma vez.
create unique index if not exists compras_referencia_uk on public.compras (referencia) where referencia is not null;
create unique index if not exists compras_stripe_session_uk on public.compras (stripe_session_id) where stripe_session_id is not null;
create index if not exists compras_pendentes_idx on public.compras (estado) where estado = 'pendente';

-- 2) Sites: só há três estados. "pendente" = criado mas ainda não pago (invisível ao público).
alter table public.sites drop constraint if exists sites_estado_check;
alter table public.sites add constraint sites_estado_check check (estado in ('pendente', 'publicado', 'suspenso'));

-- 3) Sites: ninguém cria sites com a chave pública. Só o servidor (chave de serviço). O público só vê o que está publicado;
--    o dono vê também os seus (para pagar e editar um site ainda pendente).
drop policy if exists "criar sites (teste)" on public.sites;
drop policy if exists "ler sites" on public.sites;
drop policy if exists "ver sites publicados" on public.sites;
create policy "ver sites publicados" on public.sites for select using (estado = 'publicado');
drop policy if exists "ver os proprios sites" on public.sites;
create policy "ver os proprios sites" on public.sites for select to authenticated
  using (exists (select 1 from public.sites_donos d where d.site_id = sites.id and d.dono_id = auth.uid()));

-- 4) Cumprir um pagamento numa só transação (idempotente: o mesmo pagamento chegar 2x, ou fora de ordem, não repete nada).
--    Só o servidor a pode chamar (chave de serviço).
create or replace function public.cumprir_compra(p_compra uuid, p_referencia text, p_metodo text, p_valor_cent integer, p_moeda text)
returns text language plpgsql security definer set search_path = public as $$
declare c public.compras%rowtype; nova timestamptz;
begin
  select * into c from public.compras where id = p_compra for update;
  if not found then return 'sem_compra'; end if;
  if c.estado = 'pago' then return 'ja_pago'; end if;
  if c.estado = 'reembolsado' then return 'reembolsado'; end if;
  if c.valor_cent <> p_valor_cent or upper(c.moeda) <> upper(p_moeda) then return 'valor_errado'; end if;
  if p_metodo not in ('cartao', 'mbway', 'multibanco', 'paypal') then p_metodo := 'cartao'; end if;
  update public.compras set estado = 'pago', metodo = p_metodo, referencia = coalesce(p_referencia, referencia), expira_em = null where id = c.id;
  if c.site_id is null then return 'pago_sem_site'; end if;
  if c.tipo = 'renovacao' then
    update public.sites_donos set renova_em = greatest(now(), renova_em) + interval '12 months' where site_id = c.site_id;
  else
    nova := now() + interval '12 months';
    update public.sites set estado = 'publicado' where id = c.site_id and estado = 'pendente';
    update public.sites_donos set renova_em = nova where site_id = c.site_id;
  end if;
  return 'ok';
end $$;
revoke all on function public.cumprir_compra(uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.cumprir_compra(uuid, text, text, integer, text) to service_role;
