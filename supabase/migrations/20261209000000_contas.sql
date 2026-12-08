-- Contas de utilizador (cliente, parceiro, admin). Corre no Supabase: SQL Editor > Run.
-- Entrada por código enviado por email (sem palavra-passe). Cada pessoa só vê o que é seu (RLS).

-- 1) Perfil: um por utilizador, criado automaticamente. O papel NÃO pode ser alterado pelo próprio utilizador.
create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  papel text not null default 'cliente' check (papel in ('cliente', 'parceiro', 'admin')),
  nome text not null default '',
  codigo_ref text unique,
  criado_em timestamptz not null default now()
);
alter table public.perfis enable row level security;
drop policy if exists "ver o proprio perfil" on public.perfis;
create policy "ver o proprio perfil" on public.perfis for select using (auth.uid() = id);
-- (sem políticas de insert/update/delete: só o trigger abaixo e a chave de serviço escrevem aqui)

create or replace function public.novo_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfis (id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists ao_criar_utilizador on auth.users;
create trigger ao_criar_utilizador after insert on auth.users for each row execute function public.novo_perfil();
insert into public.perfis (id) select id from auth.users on conflict do nothing;

-- 2) Dono de cada site (dados privados: o site em si continua público). Só o servidor escreve.
create table if not exists public.sites_donos (
  site_id uuid primary key references public.sites(id) on delete cascade,
  email_conta text not null,
  dono_id uuid references auth.users(id) on delete set null,
  renova_em timestamptz not null default (now() + interval '1 year'),
  criado_em timestamptz not null default now()
);
create index if not exists sites_donos_email_idx on public.sites_donos (lower(email_conta));
create index if not exists sites_donos_dono_idx on public.sites_donos (dono_id);
alter table public.sites_donos enable row level security;
drop policy if exists "ver os proprios sites" on public.sites_donos;
create policy "ver os proprios sites" on public.sites_donos for select using (auth.uid() = dono_id);

-- Liga ao utilizador os sites comprados com o email da sua conta (o email foi confirmado pelo código).
create or replace function public.reivindicar_sites() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if auth.uid() is null or coalesce(auth.jwt() ->> 'email', '') = '' then return 0; end if;
  update public.sites_donos set dono_id = auth.uid()
   where dono_id is null and lower(email_conta) = lower(auth.jwt() ->> 'email');
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.reivindicar_sites() from public, anon;
grant execute on function public.reivindicar_sites() to authenticated;

-- 3) Pedidos de alteração feitos pelo cliente (o admin trata deles)
create table if not exists public.pedidos_alteracao (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  autor_id uuid not null references auth.users(id) on delete cascade,
  texto text not null check (char_length(texto) between 3 and 1000),
  estado text not null default 'novo' check (estado in ('novo', 'em_curso', 'feito')),
  criado_em timestamptz not null default now()
);
alter table public.pedidos_alteracao enable row level security;
drop policy if exists "ver os proprios pedidos" on public.pedidos_alteracao;
create policy "ver os proprios pedidos" on public.pedidos_alteracao for select using (auth.uid() = autor_id);
drop policy if exists "pedir alteracao ao proprio site" on public.pedidos_alteracao;
create policy "pedir alteracao ao proprio site" on public.pedidos_alteracao for insert
  with check (auth.uid() = autor_id and exists (select 1 from public.sites_donos d where d.site_id = pedidos_alteracao.site_id and d.dono_id = auth.uid()));

-- 4) Atribuir papéis (só tu, aqui no SQL Editor):
--   update public.perfis set papel = 'admin' where id = (select id from auth.users where email = 'o-teu-email@exemplo.pt');
--   update public.perfis set papel = 'parceiro', codigo_ref = 'joao' where id = (select id from auth.users where email = 'parceiro@exemplo.pt');
