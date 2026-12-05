-- Tabela dos sites vendidos. Corre isto no Supabase: SQL Editor > New query > Run.
create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  tipo text not null,
  nome text not null,
  cidade text not null,
  telefone text not null,
  email text not null default '',
  morada text not null default '',
  horario text not null default '',
  descricao text not null default '',
  servicos text[] not null default '{}',
  estado text not null default 'publicado',
  criado_em timestamptz not null default now()
);

alter table public.sites enable row level security;

-- Os sites são públicos (qualquer pessoa vê o site publicado).
create policy "ler sites" on public.sites for select using (true);
-- TESTE: permite criar com a chave pública. Quando houver Stripe, remover esta
-- política e criar sites só no servidor com a chave secreta.
create policy "criar sites (teste)" on public.sites for insert with check (true);
