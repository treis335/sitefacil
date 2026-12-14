-- Estado persistente do registo de domínios Openprovider.
-- Uma operação submetida nunca volta a executar POST automaticamente.

create table if not exists public.dominios_operacoes_registo (
  dominio_id uuid primary key references public.dominios(id) on delete cascade,
  estado text not null default 'preparacao'
    check (estado in ('preparacao', 'submetido', 'reconciliacao', 'confirmado')),
  token uuid not null,
  post_iniciado_em timestamptz,
  fornecedor_dominio_id text,
  fornecedor_status text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create unique index if not exists dominios_operacoes_registo_fornecedor_uidx
  on public.dominios_operacoes_registo (fornecedor_dominio_id)
  where fornecedor_dominio_id is not null;

create index if not exists dominios_operacoes_registo_estado_idx
  on public.dominios_operacoes_registo (estado, atualizado_em);

alter table public.dominios_operacoes_registo enable row level security;
revoke all on public.dominios_operacoes_registo from anon, authenticated;
grant all on public.dominios_operacoes_registo to service_role;

create or replace function public.dominios_reclamar_operacao_registo(
  p_dominio_id uuid,
  p_token uuid
)
returns table (
  adquirido boolean,
  estado text,
  token uuid,
  fornecedor_dominio_id text,
  fornecedor_status text
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_operacao public.dominios_operacoes_registo%rowtype;
begin
  if not exists (
    select 1
    from public.dominios d
    where d.id = p_dominio_id
      and d.estado = 'a_registar'
      and d.fornecedor_contacto_id is not null
  ) then
    raise exception 'O domínio ainda não tem titular confirmado ou não está disponível para registo.';
  end if;

  insert into public.dominios_operacoes_registo (dominio_id, estado, token)
  values (p_dominio_id, 'preparacao', p_token)
  on conflict (dominio_id) do update
    set estado = 'preparacao',
        token = excluded.token,
        post_iniciado_em = null,
        fornecedor_dominio_id = null,
        fornecedor_status = null,
        atualizado_em = now()
    where dominios_operacoes_registo.estado = 'preparacao'
      and dominios_operacoes_registo.post_iniciado_em is null
      and dominios_operacoes_registo.atualizado_em < now() - interval '2 minutes'
  returning * into v_operacao;

  if found then
    return query select true, v_operacao.estado, v_operacao.token,
      v_operacao.fornecedor_dominio_id, v_operacao.fornecedor_status;
    return;
  end if;

  select * into v_operacao
  from public.dominios_operacoes_registo
  where dominio_id = p_dominio_id;

  if not found then
    raise exception 'Não foi possível reservar a operação de registo.';
  end if;

  return query select false, v_operacao.estado, v_operacao.token,
    v_operacao.fornecedor_dominio_id, v_operacao.fornecedor_status;
end;
$$;

create or replace function public.dominios_marcar_registo_submetido(
  p_dominio_id uuid,
  p_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.dominios_operacoes_registo
  set estado = 'submetido',
      post_iniciado_em = now(),
      atualizado_em = now()
  where dominio_id = p_dominio_id
    and token = p_token
    and estado = 'preparacao'
    and post_iniciado_em is null;

  return found;
end;
$$;

create or replace function public.dominios_marcar_registo_reconciliacao(
  p_dominio_id uuid,
  p_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.dominios_operacoes_registo
  set estado = 'reconciliacao',
      atualizado_em = now()
  where dominio_id = p_dominio_id
    and token = p_token
    and estado = 'submetido';

  return found;
end;
$$;

create or replace function public.dominios_liberar_registo_preparacao(
  p_dominio_id uuid,
  p_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  delete from public.dominios_operacoes_registo
  where dominio_id = p_dominio_id
    and token = p_token
    and estado = 'preparacao'
    and post_iniciado_em is null;

  return found;
end;
$$;

create or replace function public.dominios_confirmar_registo(
  p_dominio_id uuid,
  p_token uuid,
  p_fornecedor_dominio_id text,
  p_fornecedor_status text,
  p_estado_dominio text,
  p_registado_em timestamptz,
  p_expira_em timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_fornecedor_dominio_id is null
    or p_fornecedor_dominio_id !~ '^[1-9][0-9]*$'
    or p_fornecedor_status not in ('ACT', 'REQ')
    or p_estado_dominio not in ('registado', 'validacao_pendente')
    or (p_fornecedor_status = 'ACT' and p_estado_dominio <> 'registado')
    or (p_fornecedor_status = 'REQ' and p_estado_dominio <> 'validacao_pendente')
  then
    return false;
  end if;

  perform 1
  from public.dominios
  where id = p_dominio_id
    and estado = 'a_registar'
    and fornecedor_contacto_id is not null
  for update;

  if not found then
    return false;
  end if;

  update public.dominios_operacoes_registo
  set estado = 'confirmado',
      fornecedor_dominio_id = p_fornecedor_dominio_id,
      fornecedor_status = p_fornecedor_status,
      atualizado_em = now()
  where dominio_id = p_dominio_id
    and token = p_token
    and estado in ('preparacao', 'submetido', 'reconciliacao');

  if not found then
    return false;
  end if;

  update public.dominios
  set fornecedor_dominio_id = p_fornecedor_dominio_id,
      estado = p_estado_dominio,
      registado_em = coalesce(p_registado_em, case when p_fornecedor_status = 'ACT' then now() else null end),
      expira_em = p_expira_em,
      ultimo_erro = null
  where id = p_dominio_id
    and estado = 'a_registar'
    and fornecedor_contacto_id is not null;

  return found;
end;
$$;

revoke all on function public.dominios_reclamar_operacao_registo(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_marcar_registo_submetido(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_marcar_registo_reconciliacao(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_liberar_registo_preparacao(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_confirmar_registo(uuid, uuid, text, text, text, timestamptz, timestamptz) from public, anon, authenticated;

grant execute on function public.dominios_reclamar_operacao_registo(uuid, uuid) to service_role;
grant execute on function public.dominios_marcar_registo_submetido(uuid, uuid) to service_role;
grant execute on function public.dominios_marcar_registo_reconciliacao(uuid, uuid) to service_role;
grant execute on function public.dominios_liberar_registo_preparacao(uuid, uuid) to service_role;
grant execute on function public.dominios_confirmar_registo(uuid, uuid, text, text, text, timestamptz, timestamptz) to service_role;
