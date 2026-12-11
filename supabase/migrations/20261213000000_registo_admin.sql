-- Registo de tudo o que o administrador faz (quem, quando, o que mudou). Corre no Supabase: SQL Editor > Run.
create table if not exists public.registo_admin (
  id uuid primary key default gen_random_uuid(),
  quando timestamptz not null default now(),
  admin text not null,
  acao text not null,
  alvo text not null default '',
  detalhe jsonb not null default '{}'::jsonb
);
create index if not exists registo_admin_quando_idx on public.registo_admin (quando desc);
-- Sem políticas: ninguém lê nem escreve pelo browser. Só o servidor, com a chave de serviço.
alter table public.registo_admin enable row level security;
