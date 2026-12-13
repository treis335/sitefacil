-- Guarda apenas dados do titular cifrados e temporários durante o checkout do domínio.
-- A tabela não é acessível diretamente por clientes autenticados; só service_role a pode ler/escrever.

create table if not exists public.dominios_dados_titular_temporarios (
  dominio_id uuid primary key references public.dominios(id) on delete cascade,
  dados_cifrados text not null,
  expira_em timestamptz not null default (now() + interval '24 hours'),
  criado_em timestamptz not null default now()
);

create index if not exists dominios_dados_titular_expira_idx
  on public.dominios_dados_titular_temporarios (expira_em);

alter table public.dominios_dados_titular_temporarios enable row level security;

revoke all on public.dominios_dados_titular_temporarios from anon, authenticated;
grant all on public.dominios_dados_titular_temporarios to service_role;
