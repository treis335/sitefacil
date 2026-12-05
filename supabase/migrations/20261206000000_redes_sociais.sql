-- Redes sociais dos negócios. Corre no Supabase: SQL Editor > Run.
alter table public.sites
  add column if not exists instagram text not null default '',
  add column if not exists facebook text not null default '',
  add column if not exists tiktok text not null default '';
