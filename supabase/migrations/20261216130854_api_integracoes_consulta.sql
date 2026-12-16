-- Permissões de leitura e associação segura de propostas à integração que as criou.
alter table public.propostas_integracoes
  drop constraint if exists propostas_integracoes_scopes_validos;

alter table public.propostas_integracoes
  add constraint propostas_integracoes_scopes_validos check (
    cardinality(scopes) > 0
    and scopes <@ array[
      'propostas:create',
      'propostas:read',
      'prospeccao:create',
      'prospeccao:read'
    ]::text[]
  );

alter table public.propostas_sites
  add column if not exists integracao_id uuid
  references public.propostas_integracoes(id) on delete set null;

create index if not exists propostas_sites_integracao_estado_idx
  on public.propostas_sites (integracao_id, estado, created_at desc)
  where integracao_id is not null;
