-- Só permite reclamar sites quando o email da conta está confirmado no Supabase Auth.
-- A comparação usa auth.users.email (fonte de verdade), não um claim de email fornecido pelo cliente.
create or replace function public.reivindicar_sites() returns integer
language plpgsql
security definer
set search_path = public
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
    from auth.users u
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

revoke all on function public.reivindicar_sites() from public, anon;
grant execute on function public.reivindicar_sites() to authenticated;
