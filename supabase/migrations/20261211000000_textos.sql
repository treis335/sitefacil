-- Textos personalizados de cada site (títulos, subtítulos, etc.). Corre no Supabase: SQL Editor > Run.
-- Pode ser corrido mais do que uma vez. Guarda só o que o cliente alterou; o resto vem do modelo.
alter table public.sites add column if not exists textos jsonb not null default '{}'::jsonb;
