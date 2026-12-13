-- SEGURANÇA: fecha as inserções públicas. Hoje qualquer pessoa com a chave pública do Supabase consegue
-- criar linhas em sites (e aparecem publicamente em /s/...) e candidaturas de parceiros, sem passar pela app.
-- A app grava estas tabelas só pelo servidor, com a chave de serviço (SUPABASE_SERVICE_KEY).
-- Correr DEPOIS de confirmar que SUPABASE_SERVICE_KEY está definida na Vercel e que uma compra de teste funciona.
drop policy if exists "criar sites (teste)" on public.sites;
drop policy if exists "candidatar parceiros" on public.parceiros_interesse;
