-- Base de oportunidades comerciais com rastreabilidade da origem e controlo de oposição.
create table if not exists public.prospeccao_leads (
  id uuid primary key default gen_random_uuid(),
  nome_negocio text not null check (char_length(nome_negocio) between 2 and 120),
  tipo_negocio text not null check (char_length(tipo_negocio) between 2 and 60),
  cidade text not null check (char_length(cidade) between 2 and 100),
  telefone text not null default '',
  email text not null default '',
  website_url text not null default '',
  website_ausente_verificado_em timestamptz not null,
  natureza_entidade text not null default 'desconhecida'
    check (natureza_entidade in ('pessoa_coletiva','pessoa_singular','desconhecida')),
  origem_nome text not null check (char_length(origem_nome) between 2 and 100),
  origem_url text not null check (char_length(origem_url) between 8 and 500),
  origem_licenca text not null check (char_length(origem_licenca) >= 5),
  origem_integracao_id uuid references public.propostas_integracoes(id) on delete set null,
  origem_tipo text not null default 'manual' check (origem_tipo in ('manual','api')),
  origem_verificada_em timestamptz not null,
  estado text not null default 'novo'
    check (estado in ('novo','em_revisao','aprovado','demo_criada','sem_interesse','oposicao','rejeitado')),
  fundamento_contacto text not null default '',
  contacto_revistado_em timestamptz,
  contacto_aprovado_por uuid references auth.users(id) on delete set null,
  proposta_id uuid references public.propostas_sites(id) on delete set null,
  notas text not null default '',
  criado_por uuid references auth.users(id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint prospeccao_leads_origem_url_http check (origem_url ~ '^https?://'),
  constraint prospeccao_leads_website_url_http check (website_url = '' or website_url ~ '^https?://')
);
create index if not exists prospeccao_leads_estado_criado_idx
  on public.prospeccao_leads (estado, criado_em desc);
create index if not exists prospeccao_leads_cidade_tipo_idx
  on public.prospeccao_leads (cidade, tipo_negocio);
create unique index if not exists prospeccao_leads_nome_cidade_unique
  on public.prospeccao_leads (lower(nome_negocio), lower(cidade));
alter table public.prospeccao_leads enable row level security;
revoke all on public.prospeccao_leads from public, anon, authenticated;
grant all on public.prospeccao_leads to service_role;
