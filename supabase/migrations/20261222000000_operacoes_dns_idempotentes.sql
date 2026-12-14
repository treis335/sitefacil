-- Operações DNS persistentes e idempotentes.
-- Depois de submetida uma alteração externa, nunca repetir automaticamente a escrita.

create table if not exists public.dominios_operacoes_dns (
  dominio_id uuid primary key references public.dominios(id) on delete cascade,
  estado text not null default 'preparacao'
    check (estado in ('preparacao', 'submetido', 'reconciliacao', 'confirmado')),
  token uuid not null,
  fingerprint text not null check (fingerprint ~ '^[a-f0-9]{64}$'),
  registos jsonb not null check (jsonb_typeof(registos) = 'array'),
  submetido_em timestamptz,
  confirmado_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists dominios_operacoes_dns_estado_idx
  on public.dominios_operacoes_dns (estado, atualizado_em);

alter table public.dominios_operacoes_dns enable row level security;
revoke all on public.dominios_operacoes_dns from anon, authenticated;
grant all on public.dominios_operacoes_dns to service_role;

create or replace function public.dominios_reclamar_operacao_dns(
  p_dominio_id uuid,
  p_token uuid,
  p_fingerprint text,
  p_registos jsonb
)
returns table (
  adquirido boolean,
  estado text,
  token uuid,
  fingerprint text,
  registos jsonb
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_operacao public.dominios_operacoes_dns%rowtype;
begin
  if p_fingerprint is null or p_fingerprint !~ '^[a-f0-9]{64}$'
    or p_registos is null or jsonb_typeof(p_registos) <> 'array'
    or jsonb_array_length(p_registos) < 1
    or jsonb_array_length(p_registos) > 10
  then
    raise exception 'Plano DNS inválido.';
  end if;

  if not exists (
    select 1 from public.dominios d
    where d.id = p_dominio_id
      and d.estado = 'registado'
      and d.fornecedor_contacto_id is not null
      and d.fornecedor_dominio_id is not null
  ) then
    raise exception 'O domínio não está registado ou não tem titular confirmado.';
  end if;

  insert into public.dominios_operacoes_dns (dominio_id, estado, token, fingerprint, registos)
  values (p_dominio_id, 'preparacao', p_token, p_fingerprint, p_registos)
  on conflict (dominio_id) do update
    set estado = 'preparacao',
        token = excluded.token,
        fingerprint = excluded.fingerprint,
        registos = excluded.registos,
        submetido_em = null,
        confirmado_em = null,
        atualizado_em = now()
    where dominios_operacoes_dns.estado = 'preparacao'
      and dominios_operacoes_dns.submetido_em is null
      and dominios_operacoes_dns.atualizado_em < now() - interval '2 minutes'
      and dominios_operacoes_dns.fingerprint = excluded.fingerprint
  returning * into v_operacao;

  if found then
    return query select true, v_operacao.estado, v_operacao.token,
      v_operacao.fingerprint, v_operacao.registos;
    return;
  end if;

  select * into v_operacao
  from public.dominios_operacoes_dns
  where dominio_id = p_dominio_id;

  if not found then
    raise exception 'Não foi possível reservar a operação DNS.';
  end if;

  return query select false, v_operacao.estado, v_operacao.token,
    v_operacao.fingerprint, v_operacao.registos;
end;
$$;

create or replace function public.dominios_marcar_dns_submetido(
  p_dominio_id uuid, p_token uuid, p_fingerprint text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.dominios_operacoes_dns
  set estado = 'submetido', submetido_em = now(), atualizado_em = now()
  where dominio_id = p_dominio_id and token = p_token
    and fingerprint = p_fingerprint
    and estado = 'preparacao' and submetido_em is null;
  return found;
end;
$$;

create or replace function public.dominios_marcar_dns_reconciliacao(
  p_dominio_id uuid, p_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.dominios_operacoes_dns
  set estado = 'reconciliacao', atualizado_em = now()
  where dominio_id = p_dominio_id and token = p_token
    and estado = 'submetido';
  return found;
end;
$$;

create or replace function public.dominios_liberar_dns_preparacao(
  p_dominio_id uuid, p_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  delete from public.dominios_operacoes_dns
  where dominio_id = p_dominio_id and token = p_token
    and estado = 'preparacao' and submetido_em is null;
  return found;
end;
$$;

create or replace function public.dominios_confirmar_dns(
  p_dominio_id uuid, p_token uuid, p_fingerprint text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_operacao public.dominios_operacoes_dns%rowtype;
begin
  select * into v_operacao
  from public.dominios_operacoes_dns
  where dominio_id = p_dominio_id and token = p_token
  for update;

  if not found or v_operacao.fingerprint <> p_fingerprint then
    return false;
  end if;

  if v_operacao.estado = 'confirmado' then
    return true;
  end if;

  if v_operacao.estado not in ('submetido', 'reconciliacao') then
    return false;
  end if;

  update public.dominios_operacoes_dns
  set estado = 'confirmado', confirmado_em = now(), atualizado_em = now()
  where dominio_id = p_dominio_id and token = p_token
    and fingerprint = p_fingerprint
    and estado in ('submetido', 'reconciliacao');

  if not found then
    raise exception 'Não foi possível confirmar a operação DNS; a transação foi revertida.';
  end if;
  return true;
end;
$$;

revoke all on function public.dominios_reclamar_operacao_dns(uuid, uuid, text, jsonb) from public, anon, authenticated;
revoke all on function public.dominios_marcar_dns_submetido(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.dominios_marcar_dns_reconciliacao(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_liberar_dns_preparacao(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_confirmar_dns(uuid, uuid, text) from public, anon, authenticated;

grant execute on function public.dominios_reclamar_operacao_dns(uuid, uuid, text, jsonb) to service_role;
grant execute on function public.dominios_marcar_dns_submetido(uuid, uuid, text) to service_role;
grant execute on function public.dominios_marcar_dns_reconciliacao(uuid, uuid) to service_role;
grant execute on function public.dominios_liberar_dns_preparacao(uuid, uuid) to service_role;
grant execute on function public.dominios_confirmar_dns(uuid, uuid, text) to service_role;
