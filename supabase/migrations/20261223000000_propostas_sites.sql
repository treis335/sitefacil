-- Propostas privadas de demonstração de sites, com conversão idempotente.
create table if not exists public.propostas_sites (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  dados_site jsonb not null,
  parceiro_ref text not null default '',
  criado_por uuid references auth.users(id) on delete set null,
  origem text not null default 'manual' check (origem in ('manual','api','prospeccao')),
  estado text not null default 'ativa' check (estado in ('ativa','a_converter','reclamada','expirada','cancelada')),
  expira_em timestamptz not null default (now() + interval '7 days'),
  claimed_by uuid references auth.users(id) on delete set null,
  claimed_site_id uuid references public.sites(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists propostas_sites_estado_expira_idx on public.propostas_sites (estado, expira_em);
create index if not exists propostas_sites_parceiro_idx on public.propostas_sites (parceiro_ref, created_at desc);
alter table public.propostas_sites enable row level security;
revoke all on public.propostas_sites from public, anon, authenticated;
grant all on public.propostas_sites to service_role;

-- Uma proposta só pode originar um site, mesmo perante pedidos simultâneos.
alter table public.sites add column if not exists proposta_id uuid references public.propostas_sites(id) on delete set null;
create unique index if not exists sites_proposta_id_unique on public.sites (proposta_id) where proposta_id is not null;

-- Reserva com lease de 2 minutos: evita conversões concorrentes e permite recuperar falhas/timeout.
create or replace function public.iniciar_reclamacao_proposta(p_token_hash text, p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p public.propostas_sites%rowtype;
begin
  select * into p from public.propostas_sites where token_hash = p_token_hash for update;
  if not found then return null; end if;
  if p.estado = 'reclamada' then
    return jsonb_build_object('estado', p.estado, 'claimed_site_id', p.claimed_site_id, 'claimed_by', p.claimed_by);
  end if;
  if p.estado = 'ativa' and p.expira_em > now() then
    update public.propostas_sites set estado='a_converter', claimed_by=p_user_id, updated_at=now()
      where id=p.id returning * into p;
  elsif p.estado = 'a_converter' and p.claimed_by = p_user_id and p.expira_em > now() and p.updated_at < now() - interval '2 minutes' then
    update public.propostas_sites set updated_at=now() where id=p.id returning * into p;
  else
    return jsonb_build_object('estado', case when p.expira_em <= now() and p.estado in ('ativa','a_converter') then 'expirada' else p.estado end);
  end if;
  return jsonb_build_object('estado',p.estado,'id',p.id,'dados_site',p.dados_site,'parceiro_ref',p.parceiro_ref,'claimed_site_id',p.claimed_site_id,'claimed_by',p.claimed_by);
end $$;

create or replace function public.associar_site_proposta(p_id uuid, p_user_id uuid, p_site_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.propostas_sites set claimed_site_id=p_site_id, updated_at=now()
   where id=p_id and estado='a_converter' and claimed_by=p_user_id
     and (claimed_site_id is null or claimed_site_id=p_site_id);
  get diagnostics n = row_count;
  return n = 1;
end $$;

create or replace function public.finalizar_reclamacao_proposta(p_id uuid, p_user_id uuid, p_site_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.propostas_sites set estado='reclamada', claimed_site_id=p_site_id, updated_at=now()
   where id=p_id and estado='a_converter' and claimed_by=p_user_id
     and claimed_site_id=p_site_id;
  get diagnostics n = row_count;
  return n = 1;
end $$;

revoke all on function public.iniciar_reclamacao_proposta(text,uuid) from public, anon, authenticated;
revoke all on function public.associar_site_proposta(uuid,uuid,uuid) from public, anon, authenticated;
revoke all on function public.finalizar_reclamacao_proposta(uuid,uuid,uuid) from public, anon, authenticated;
grant execute on function public.iniciar_reclamacao_proposta(text,uuid) to service_role;
grant execute on function public.associar_site_proposta(uuid,uuid,uuid) to service_role;
grant execute on function public.finalizar_reclamacao_proposta(uuid,uuid,uuid) to service_role;
