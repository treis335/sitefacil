-- Torna a confirmação do registo atómica e idempotente.
-- Se a atualização da operação falhar depois de atualizar o domínio,
-- a exceção força rollback de toda a chamada RPC.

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
declare
  v_operacao public.dominios_operacoes_registo%rowtype;
  v_estado_atual text;
  v_fornecedor_id_atual text;
begin
  if p_fornecedor_dominio_id is null
    or p_fornecedor_dominio_id !~ '^[1-9][0-9]*$'
    or p_fornecedor_status is null
    or p_fornecedor_status not in ('ACT', 'REQ')
    or p_estado_dominio is null
    or p_estado_dominio not in ('registado', 'validacao_pendente')
    or (p_fornecedor_status = 'ACT' and p_estado_dominio <> 'registado')
    or (p_fornecedor_status = 'REQ' and p_estado_dominio <> 'validacao_pendente')
  then
    return false;
  end if;

  select estado, fornecedor_dominio_id
    into v_estado_atual, v_fornecedor_id_atual
  from public.dominios
  where id = p_dominio_id
    and fornecedor_contacto_id is not null
  for update;

  if not found then
    return false;
  end if;

  select *
    into v_operacao
  from public.dominios_operacoes_registo
  where dominio_id = p_dominio_id
    and token = p_token
  for update;

  if not found then
    return false;
  end if;

  -- Repetição da confirmação após uma resposta perdida: sucesso apenas
  -- se ambos os registos já contiverem exatamente os mesmos identificadores.
  if v_operacao.estado = 'confirmado' then
    return v_operacao.fornecedor_dominio_id = p_fornecedor_dominio_id
      and v_operacao.fornecedor_status = p_fornecedor_status
      and v_estado_atual = p_estado_dominio
      and v_fornecedor_id_atual = p_fornecedor_dominio_id;
  end if;

  if v_estado_atual <> 'a_registar'
    or v_operacao.estado not in ('submetido', 'reconciliacao')
  then
    return false;
  end if;

  update public.dominios
  set fornecedor_dominio_id = p_fornecedor_dominio_id,
      estado = p_estado_dominio,
      registado_em = coalesce(
        p_registado_em,
        case when p_fornecedor_status = 'ACT' then now() else null end
      ),
      expira_em = p_expira_em,
      ultimo_erro = null
  where id = p_dominio_id
    and estado = 'a_registar'
    and fornecedor_contacto_id is not null;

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
    and estado in ('submetido', 'reconciliacao');

  if not found then
    raise exception 'Não foi possível confirmar a operação de registo; a transação foi revertida.';
  end if;

  return true;
end;
$$;

revoke all on function public.dominios_confirmar_registo(uuid, uuid, text, text, text, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.dominios_confirmar_registo(uuid, uuid, text, text, text, timestamptz, timestamptz) to service_role;
