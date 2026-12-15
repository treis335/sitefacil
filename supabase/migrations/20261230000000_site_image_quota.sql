-- Quota atómica de imagens por site. A reserva temporária fecha a janela de concorrência
-- entre a verificação do limite e o upload para Supabase Storage.
create table if not exists public.site_imagens_reservas (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  expira_em timestamptz not null default (now() + interval '20 minutes'),
  criado_em timestamptz not null default now()
);

create index if not exists site_imagens_reservas_site_expira_idx
  on public.site_imagens_reservas (site_id, expira_em);

alter table public.site_imagens_reservas enable row level security;
revoke all on public.site_imagens_reservas from public, anon, authenticated;
grant select on public.site_imagens_reservas to service_role;

create or replace function public.reservar_imagem_site(
  p_site_id uuid,
  p_limite integer default 30
) returns uuid
language plpgsql
security definer
set search_path = public, storage
as $$
declare
  v_total integer;
  v_reserva uuid;
begin
  if p_site_id is null or p_limite < 1 or p_limite > 100 then
    raise exception 'Parâmetros inválidos para reserva de imagem';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_site_id::text, 0));

  delete from public.site_imagens_reservas
   where site_id = p_site_id and expira_em <= now();

  select
    (select count(*) from storage.objects
      where bucket_id = 'sites'
        and name like p_site_id::text || '/%')
    +
    (select count(*) from public.site_imagens_reservas
      where site_id = p_site_id and expira_em > now())
    into v_total;

  if v_total >= p_limite then
    return null;
  end if;

  insert into public.site_imagens_reservas (site_id)
  values (p_site_id)
  returning id into v_reserva;

  return v_reserva;
end;
$$;

create or replace function public.libertar_reserva_imagem_site(
  p_reserva_id uuid
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.site_imagens_reservas where id = p_reserva_id;
  return found;
end;
$$;

revoke all on function public.reservar_imagem_site(uuid, integer) from public, anon, authenticated;
revoke all on function public.libertar_reserva_imagem_site(uuid) from public, anon, authenticated;
grant execute on function public.reservar_imagem_site(uuid, integer) to service_role;
grant execute on function public.libertar_reserva_imagem_site(uuid) to service_role;
