-- Registo dos emails enviados: a chave única impede enviar o mesmo aviso duas vezes (ex.: o Stripe repete um evento, ou o cron corre outra vez).
-- Corre no Supabase: SQL Editor > Run. Pode correr-se mais do que uma vez.
create table if not exists public.emails_enviados (
  id uuid primary key default gen_random_uuid(),
  chave text not null unique,
  tipo text not null,
  para text not null,
  criado_em timestamptz not null default now()
);
-- Sem políticas: só o servidor (chave de serviço) lê e escreve aqui.
alter table public.emails_enviados enable row level security;
create index if not exists emails_enviados_criado_idx on public.emails_enviados (criado_em);
