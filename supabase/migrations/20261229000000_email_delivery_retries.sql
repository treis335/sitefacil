-- Recuperação segura de envios de email interrompidos.
-- Os registos existentes são tratados como enviados para preservar a idempotência histórica.
alter table public.emails_enviados
  add column if not exists estado text not null default 'enviado'
    check (estado in ('a_enviar', 'enviado', 'falhou')),
  add column if not exists atualizado_em timestamptz not null default now(),
  add column if not exists enviado_em timestamptz,
  add column if not exists erro text;

update public.emails_enviados
   set enviado_em = coalesce(enviado_em, criado_em)
 where estado = 'enviado' and enviado_em is null;

create or replace function public.reservar_email(
  p_chave text,
  p_tipo text,
  p_para text
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reservado boolean;
begin
  if coalesce(trim(p_chave), '') = '' or length(p_chave) > 250
     or coalesce(trim(p_tipo), '') = '' or coalesce(trim(p_para), '') = '' then
    return false;
  end if;

  insert into public.emails_enviados (chave, tipo, para, estado, atualizado_em, erro)
  values (p_chave, p_tipo, lower(p_para), 'a_enviar', now(), null)
  on conflict (chave) do update
     set tipo = excluded.tipo,
         para = excluded.para,
         estado = 'a_enviar',
         atualizado_em = now(),
         erro = null
   where public.emails_enviados.estado = 'falhou'
      or (public.emails_enviados.estado = 'a_enviar'
          and public.emails_enviados.atualizado_em < now() - interval '30 minutes')
  returning true into v_reservado;

  return coalesce(v_reservado, false);
end;
$$;

create or replace function public.concluir_email(
  p_chave text,
  p_sucesso boolean,
  p_erro text default null
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.emails_enviados
     set estado = case when p_sucesso then 'enviado' else 'falhou' end,
         atualizado_em = now(),
         enviado_em = case when p_sucesso then now() else enviado_em end,
         erro = case when p_sucesso then null else left(coalesce(p_erro, 'falha desconhecida'), 160) end
   where chave = p_chave and estado = 'a_enviar';

  return found;
end;
$$;

revoke all on function public.reservar_email(text, text, text) from public, anon, authenticated;
revoke all on function public.concluir_email(text, boolean, text) from public, anon, authenticated;
grant execute on function public.reservar_email(text, text, text) to service_role;
grant execute on function public.concluir_email(text, boolean, text) to service_role;
