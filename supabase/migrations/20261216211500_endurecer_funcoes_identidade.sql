-- Endurece as duas funções de identidade que executam com privilégios elevados.
-- A função de trigger não precisa de EXECUTE concedido aos papéis cliente:
-- PostgreSQL valida EXECUTE na criação do trigger; a execução usa o owner SECURITY DEFINER.
-- A função de reclamação continua acessível apenas a utilizadores autenticados.
begin;

create or replace function public.novo_perfil()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.perfis (id)
  values (new.id)
  on conflict do nothing;
  return new;
end;
$$;

revoke all on function public.novo_perfil() from public, anon, authenticated;

create or replace function public.reivindicar_sites()
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_email text;
  v_total integer;
begin
  if auth.uid() is null then
    return 0;
  end if;

  select lower(u.email)
    into v_email
    from auth.users as u
   where u.id = auth.uid()
     and u.email_confirmed_at is not null;

  if v_email is null then
    return 0;
  end if;

  update public.sites_donos
     set dono_id = auth.uid()
   where dono_id is null
     and lower(email_conta) = v_email;

  get diagnostics v_total = row_count;
  return v_total;
end;
$$;

revoke all on function public.reivindicar_sites() from public, anon, authenticated;
grant execute on function public.reivindicar_sites() to authenticated;

commit;
