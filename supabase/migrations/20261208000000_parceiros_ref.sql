-- Interessados no programa de parceiros + código do parceiro em cada site. Corre no Supabase: SQL Editor > Run.
create table if not exists public.parceiros_interesse (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  email text not null,
  telefone text not null default '',
  canal text not null default '',
  criado_em timestamptz not null default now()
);
alter table public.parceiros_interesse enable row level security;
create policy "candidatar parceiros" on public.parceiros_interesse for insert with check (true);

alter table public.sites add column if not exists ref text not null default '';

-- Prova de aceitação dos termos (versão e data)
alter table public.sites add column if not exists termos text not null default '';
