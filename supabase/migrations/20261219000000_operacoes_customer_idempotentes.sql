-- Estado persistente para impedir duplicação de titulares no Openprovider.
-- Uma operação marcada como submetida nunca volta a executar POST automaticamente.

create table if not exists public.dominios_operacoes_customer (
  dominio_id uuid primary key references public.dominios(id) on delete cascade,
  estado text not null default 'preparacao'
    check (estado in ('preparacao', 'submetido', 'reconciliacao', 'confirmado')),
  token uuid not null,
  post_iniciado_em timestamptz,
  fornecedor_handle text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists dominios_operacoes_customer_estado_idx
  on public.dominios_operacoes_customer (estado, atualizado_em);

alter table public.dominios_operacoes_customer enable row level security;
revoke all on public.dominios_operacoes_customer from anon, authenticated;
grant all on public.dominios_operacoes_customer to service_role;

create or replace function public.dominios_reclamar_operacao_customer(
  p_dominio_id uuid,
  p_token uuid
)
returns table (
  adquirido boolean,
  estado text,
  token uuid,
  fornecedor_handle text
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_operacao public.dominios_operacoes_customer%rowtype;
begin
  insert into public.dominios_operacoes_customer (dominio_id, estado, token)
  values (p_dominio_id, 'preparacao', p_token)
  on conflict (dominio_id) do update
    set estado = 'preparacao',
        token = excluded.token,
        post_iniciado_em = null,
        fornecedor_handle = null,
        atualizado_em = now()
    where dominios_operacoes_customer.estado = 'preparacao'
      and dominios_operacoes_customer.post_iniciado_em is null
      and dominios_operacoes_customer.atualizado_em < now() - interval '2 minutes'
  returning * into v_operacao;

  if found then
    return query select true, v_operacao.estado, v_operacao.token, v_operacao.fornecedor_handle;
    return;
  end if;

  select * into v_operacao
  from public.dominios_operacoes_customer
  where dominio_id = p_dominio_id;

  if not found then
    raise exception 'Não foi possível reservar a operação do titular.';
  end if;

  return query select false, v_operacao.estado, v_operacao.token, v_operacao.fornecedor_handle;
end;
$$;

create or replace function public.dominios_marcar_customer_submetido(
  p_dominio_id uuid,
  p_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.dominios_operacoes_customer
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

create or replace function public.dominios_confirmar_customer(
  p_dominio_id uuid,
  p_token uuid,
  p_handle text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_handle is null or length(trim(p_handle)) < 3 or length(p_handle) > 80 then
    return false;
  end if;

  update public.dominios_operacoes_customer
  set estado = 'confirmado',
      fornecedor_handle = trim(p_handle),
      atualizado_em = now()
  where dominio_id = p_dominio_id
    and token = p_token
    and estado in ('preparacao', 'submetido', 'reconciliacao');

  if not found then
    return false;
  end if;

  update public.dominios
  set fornecedor_contacto_id = trim(p_handle)
  where id = p_dominio_id;

  return found;
end;
$$;

create or replace function public.dominios_marcar_customer_reconciliacao(
  p_dominio_id uuid,
  p_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.dominios_operacoes_customer
  set estado = 'reconciliacao',
      atualizado_em = now()
  where dominio_id = p_dominio_id
    and token = p_token
    and estado = 'submetido';

  return found;
end;
$$;

create or replace function public.dominios_liberar_customer_preparacao(
  p_dominio_id uuid,
  p_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  delete from public.dominios_operacoes_customer
  where dominio_id = p_dominio_id
    and token = p_token
    and estado = 'preparacao'
    and post_iniciado_em is null;

  return found;
end;
$$;

revoke all on function public.dominios_reclamar_operacao_customer(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_marcar_customer_submetido(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_confirmar_customer(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.dominios_marcar_customer_reconciliacao(uuid, uuid) from public, anon, authenticated;
revoke all on function public.dominios_liberar_customer_preparacao(uuid, uuid) from public, anon, authenticated;

grant execute on function public.dominios_reclamar_operacao_customer(uuid, uuid) to service_role;
grant execute on function public.dominios_marcar_customer_submetido(uuid, uuid) to service_role;
grant execute on function public.dominios_confirmar_customer(uuid, uuid, text) to service_role;
grant execute on function public.dominios_marcar_customer_reconciliacao(uuid, uuid) to service_role;
grant execute on function public.dominios_liberar_customer_preparacao(uuid, uuid) to service_role;
