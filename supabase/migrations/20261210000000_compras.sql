-- Histórico de compras, nome editável e resposta aos pedidos. Corre no Supabase: SQL Editor > Run.

-- 1) Compras: cada pagamento fica registado (só o servidor escreve; cada cliente só vê as suas).
create table if not exists public.compras (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity,
  site_id uuid references public.sites(id) on delete set null,
  dono_id uuid references auth.users(id) on delete set null,
  email_conta text not null,
  tipo text not null default 'site' check (tipo in ('site', 'renovacao', 'dominio')),
  descricao text not null,
  valor_cent integer not null check (valor_cent >= 0),
  moeda text not null default 'EUR',
  estado text not null default 'pago' check (estado in ('pendente', 'pago', 'falhado', 'reembolsado')),
  metodo text not null default 'teste' check (metodo in ('teste', 'cartao', 'mbway', 'multibanco')),
  referencia text,
  criado_em timestamptz not null default now()
);
create index if not exists compras_dono_idx on public.compras (dono_id);
create index if not exists compras_email_idx on public.compras (lower(email_conta));
alter table public.compras enable row level security;
drop policy if exists "ver as proprias compras" on public.compras;
create policy "ver as proprias compras" on public.compras for select using (auth.uid() = dono_id);

-- 2) A ligação ao utilizador passa a incluir as compras
create or replace function public.reivindicar_sites() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if auth.uid() is null or coalesce(auth.jwt() ->> 'email', '') = '' then return 0; end if;
  update public.sites_donos set dono_id = auth.uid()
   where dono_id is null and lower(email_conta) = lower(auth.jwt() ->> 'email');
  get diagnostics n = row_count;
  update public.compras set dono_id = auth.uid()
   where dono_id is null and lower(email_conta) = lower(auth.jwt() ->> 'email');
  return n;
end $$;
revoke all on function public.reivindicar_sites() from public, anon;
grant execute on function public.reivindicar_sites() to authenticated;

-- 3) O utilizador pode mudar o próprio nome (e só isso: o papel continua protegido)
revoke update on public.perfis from anon, authenticated;
grant update (nome) on public.perfis to authenticated;
drop policy if exists "editar o proprio nome" on public.perfis;
create policy "editar o proprio nome" on public.perfis for update using (auth.uid() = id) with check (auth.uid() = id);
alter table public.perfis drop constraint if exists perfis_nome_curto;
alter table public.perfis add constraint perfis_nome_curto check (char_length(nome) <= 80);

-- 4) Resposta da equipa a cada pedido de alteração
alter table public.pedidos_alteracao add column if not exists resposta text;

-- 5) Sites de teste que já existem: registar a compra deles (corre uma vez, com o email da tua conta)
--   insert into public.compras (site_id, email_conta, descricao, valor_cent, metodo)
--   select s.id, d.email_conta, 'Site ' || s.nome || ' (1.º ano de alojamento incluído)', 9900, 'teste'
--   from public.sites s join public.sites_donos d on d.site_id = s.id
--   where not exists (select 1 from public.compras c where c.site_id = s.id);
