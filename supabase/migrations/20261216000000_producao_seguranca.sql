-- Endurecimento pré-produção.
-- 1) Os clientes anónimos só podem ler sites publicados; rascunhos pendentes nunca são públicos.
alter table public.sites enable row level security;
drop policy if exists "ler sites" on public.sites;
drop policy if exists "ler sites publicados" on public.sites;
drop policy if exists "ver sites publicados" on public.sites;
create policy "ver sites publicados" on public.sites
  for select
  using (estado = 'publicado');

drop policy if exists "criar sites (teste)" on public.sites;
drop policy if exists "candidatar parceiros" on public.parceiros_interesse;
alter table public.parceiros_interesse enable row level security;

-- 2) Limitação de pedidos partilhada entre instâncias serverless.
create schema if not exists private;

create table if not exists private.rate_limits (
  chave text primary key,
  inicio_janela timestamptz not null,
  pedidos integer not null check (pedidos >= 0),
  atualizado_em timestamptz not null default now()
);

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;
revoke all on private.rate_limits from public, anon, authenticated, service_role;

create or replace function public.rate_limit_allow(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  v_count integer;
  v_now timestamptz := now();
begin
  if p_key is null or length(p_key) <> 64
     or p_limit < 1 or p_limit > 10000
     or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'invalid rate limit parameters';
  end if;

  insert into private.rate_limits (chave, inicio_janela, pedidos, atualizado_em)
  values (p_key, v_now, 1, v_now)
  on conflict (chave) do update
    set pedidos = case
          when private.rate_limits.inicio_janela <= v_now - make_interval(secs => p_window_seconds) then 1
          else private.rate_limits.pedidos + 1
        end,
        inicio_janela = case
          when private.rate_limits.inicio_janela <= v_now - make_interval(secs => p_window_seconds) then v_now
          else private.rate_limits.inicio_janela
        end,
        atualizado_em = v_now
  returning pedidos into v_count;

  -- Limpeza oportunista para a tabela não crescer indefinidamente.
  if random() < 0.01 then
    delete from private.rate_limits
    where atualizado_em < v_now - interval '2 days';
  end if;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.rate_limit_allow(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_allow(text, integer, integer) to service_role;
