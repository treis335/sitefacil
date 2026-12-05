-- Estilo visual do site (moderno, elegante, ousado). Corre no Supabase: SQL Editor > Run.
alter table public.sites add column if not exists estilo text not null default 'moderno';
