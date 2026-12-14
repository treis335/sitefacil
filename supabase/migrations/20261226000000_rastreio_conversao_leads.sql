-- Acompanhar a conversão de uma oportunidade até ao primeiro pagamento confirmado.
alter table public.prospeccao_leads
  add column if not exists site_id uuid references public.sites(id) on delete set null,
  add column if not exists convertido_em timestamptz;

alter table public.prospeccao_leads
  drop constraint if exists prospeccao_leads_estado_check;

alter table public.prospeccao_leads
  add constraint prospeccao_leads_estado_check
  check (estado in (
    'novo','em_revisao','aprovado','demo_criada','site_criado','cliente',
    'sem_interesse','oposicao','rejeitado'
  ));

create index if not exists prospeccao_leads_site_id_idx
  on public.prospeccao_leads (site_id)
  where site_id is not null;
