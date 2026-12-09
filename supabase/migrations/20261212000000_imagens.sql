-- Fotos e logótipo de cada site. Corre no Supabase: SQL Editor > Run. Pode ser corrido mais do que uma vez.
-- As imagens ficam num armazenamento público (só leitura para visitantes). Só o servidor escreve lá.
alter table public.sites add column if not exists imagens jsonb not null default '{}'::jsonb;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sites', 'sites', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = excluded.allowed_mime_types;
