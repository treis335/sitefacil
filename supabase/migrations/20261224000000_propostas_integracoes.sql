-- Chaves individuais para integrações externas que criam propostas privadas.
-- O segredo original nunca é guardado; apenas SHA-256 e um prefixo não secreto.
create table if not exists public.propostas_integracoes (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 2 and 80),
  key_hash text not null unique check (key_hash ~ '^[a-f0-9]{64}$'),
  key_prefixo text not null check (key_prefixo ~ '^sf_live_[a-f0-9]{8}$'),
  scopes text[] not null default array['propostas:create']::text[],
  parceiro_ref text not null default '',
  limite_hora integer not null default 30 check (limite_hora between 1 and 500),
  ativo boolean not null default true,
  criado_por uuid references auth.users(id) on delete set null,
  ultimo_uso_em timestamptz,
  revogado_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint propostas_integracoes_scopes_validos check (
    scopes <@ array['propostas:create','prospeccao:create']::text[]
    and 'propostas:create' = any(scopes)
  )
);
create index if not exists propostas_integracoes_ativas_idx
  on public.propostas_integracoes (ativo, criado_em desc);

create table if not exists public.propostas_integracoes_logs (
  id bigint generated always as identity primary key,
  integracao_id uuid not null references public.propostas_integracoes(id) on delete cascade,
  http_status integer not null check (http_status between 100 and 599),
  criado_em timestamptz not null default now()
);
create index if not exists propostas_integracoes_logs_data_idx
  on public.propostas_integracoes_logs (criado_em desc);
create index if not exists propostas_integracoes_logs_integracao_idx
  on public.propostas_integracoes_logs (integracao_id, criado_em desc);

alter table public.propostas_integracoes enable row level security;
alter table public.propostas_integracoes_logs enable row level security;
revoke all on public.propostas_integracoes from public, anon, authenticated;
revoke all on public.propostas_integracoes_logs from public, anon, authenticated;
grant all on public.propostas_integracoes to service_role;
grant all on public.propostas_integracoes_logs to service_role;

-- Limpeza automática de eventos antigos: o histórico operacional guarda apenas 90 dias.
create or replace function public.limpar_logs_propostas_integracoes()
returns integer language plpgsql security definer set search_path = public as $$
declare apagados integer;
begin
  delete from public.propostas_integracoes_logs where criado_em < now() - interval '90 days';
  get diagnostics apagados = row_count;
  return apagados;
end $$;
revoke all on function public.limpar_logs_propostas_integracoes() from public, anon, authenticated;
grant execute on function public.limpar_logs_propostas_integracoes() to service_role;
