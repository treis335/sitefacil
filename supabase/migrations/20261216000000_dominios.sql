-- Domínios próprios dos clientes SiteFácil.
-- A titularidade legal fica no cliente; esta tabela guarda apenas a referência técnica ao registrar.

create table if not exists public.dominios (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid references public.sites(id) on delete set null,
  fornecedor text not null default 'openprovider',
  fornecedor_dominio_id text,
  fornecedor_contacto_id text,
  dominio text not null unique,
  estado text not null default 'a_registar'
    check (estado in ('a_registar', 'registado', 'a_configurar', 'ativo', 'renovacao_pendente', 'expirado', 'falhado')),
  registado_em timestamptz,
  expira_em timestamptz,
  renova_automaticamente boolean not null default false,
  ultimo_erro text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists dominios_utilizador_idx
  on public.dominios (utilizador_id, criado_em desc);
create index if not exists dominios_site_idx
  on public.dominios (site_id);
create index if not exists dominios_estado_expiracao_idx
  on public.dominios (estado, expira_em);

alter table public.dominios enable row level security;

drop policy if exists "clientes veem os seus dominios" on public.dominios;
create policy "clientes veem os seus dominios"
  on public.dominios for select to authenticated
  using (utilizador_id = auth.uid());

-- Não permitir registos nem alterações diretas pelo browser.
-- A chave service_role usada exclusivamente no servidor executa as operações.
revoke insert, update, delete on public.dominios from anon, authenticated;
grant select on public.dominios to authenticated;
grant all on public.dominios to service_role;

create or replace function public.dominios_atualizar_data()
returns trigger language plpgsql as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists dominios_atualizar_data on public.dominios;
create trigger dominios_atualizar_data
  before update on public.dominios
  for each row execute function public.dominios_atualizar_data();
