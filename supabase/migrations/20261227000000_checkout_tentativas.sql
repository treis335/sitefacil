-- Fiabilidade do checkout Stripe: histórico de tentativas, idempotência e eventos associados à sessão.
-- Preparada para aplicar primeiro em Supabase de desenvolvimento/teste. NÃO executar em produção sem validação.
begin;

create table if not exists public.checkout_tentativas (
  id uuid primary key default gen_random_uuid(),
  compra_id uuid not null references public.compras(id) on delete cascade,
  numero integer not null check (numero > 0),
  chave_idempotencia text not null unique,
  stripe_session_id text unique,
  parametros jsonb,
  estado text not null default 'criando'
    check (estado in ('criando', 'aberta', 'aguarda_pagamento', 'falhada', 'expirada', 'paga')),
  expira_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (compra_id, numero)
);

-- Migra sessões que já existiam antes desta alteração para que os respetivos webhooks continuem válidos.
insert into public.checkout_tentativas (
  compra_id, numero, chave_idempotencia, stripe_session_id, estado, expira_em, criado_em, atualizado_em
)
select
  c.id,
  1,
  'sitefacil-legacy-' || md5(c.id::text || ':' || c.stripe_session_id),
  c.stripe_session_id,
  case
    when c.estado in ('pago', 'reembolsado') then 'paga'
    when c.estado = 'falhado' then 'falhada'
    else 'aberta'
  end,
  c.expira_em,
  c.criado_em,
  now()
from public.compras c
where c.stripe_session_id is not null
on conflict do nothing;

create index if not exists checkout_tentativas_compra_idx
  on public.checkout_tentativas (compra_id, numero desc);
create unique index if not exists checkout_tentativa_ativa_compra_uk
  on public.checkout_tentativas (compra_id)
  where estado in ('criando', 'aberta', 'aguarda_pagamento');

alter table public.checkout_tentativas enable row level security;
revoke all on public.checkout_tentativas from public, anon, authenticated;
revoke all on public.checkout_tentativas from service_role;
grant select on public.checkout_tentativas to service_role;

-- Reserva serializada por compra. Repetições devolvem a mesma tentativa e a mesma chave Stripe.
create or replace function public.reservar_checkout(p_compra uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  c public.compras%rowtype;
  t public.checkout_tentativas%rowtype;
  n integer;
begin
  select * into c from public.compras where id = p_compra for update;
  if not found then return jsonb_build_object('erro', 'sem_compra'); end if;
  if c.estado = 'pago' then return jsonb_build_object('erro', 'ja_pago'); end if;
  if c.estado = 'reembolsado' then return jsonb_build_object('erro', 'reembolsado'); end if;

  -- Recupera estado "falhado" gravado por versões antigas que não distinguiam tentativas.
  if c.estado = 'falhado' then
    update public.checkout_tentativas
       set estado = 'falhada', atualizado_em = now()
     where compra_id = p_compra and estado in ('criando', 'aberta', 'aguarda_pagamento');
    update public.compras
       set estado = 'pendente', stripe_session_id = null, expira_em = null
     where id = p_compra;
  end if;

  select * into t
    from public.checkout_tentativas
   where compra_id = p_compra
     and estado in ('criando', 'aberta', 'aguarda_pagamento')
   order by numero desc
   limit 1
   for update;

  if found then
    return jsonb_build_object(
      'id', t.id, 'numero', t.numero, 'chave_idempotencia', t.chave_idempotencia,
      'stripe_session_id', t.stripe_session_id, 'estado', t.estado, 'criado_em', t.criado_em
    );
  end if;

  select coalesce(max(numero), 0) + 1 into n
    from public.checkout_tentativas where compra_id = p_compra;

  insert into public.checkout_tentativas (compra_id, numero, chave_idempotencia)
  values (p_compra, n, 'sitefacil-checkout-' || p_compra::text || '-' || n::text)
  returning * into t;

  -- Recupera compras marcadas como falhadas por versões anteriores do webhook.
  update public.compras
     set estado = 'pendente', stripe_session_id = null, expira_em = null
   where id = p_compra and estado = 'falhado';

  return jsonb_build_object(
    'id', t.id, 'numero', t.numero, 'chave_idempotencia', t.chave_idempotencia,
    'stripe_session_id', t.stripe_session_id, 'estado', t.estado, 'criado_em', t.criado_em
  );
end;
$$;

-- Evita compras de renovação duplicadas quando duas requests chegam em simultâneo.
create or replace function public.obter_ou_criar_compra_renovacao(
  p_site uuid, p_dono uuid, p_email text, p_descricao text, p_valor_cent integer
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_id uuid;
begin
  if p_site is null or p_dono is null or p_valor_cent is null or p_valor_cent <= 0
     or nullif(trim(p_email), '') is null then
    raise exception 'dados de renovação inválidos';
  end if;

  if not exists (
    select 1 from public.sites_donos
     where site_id = p_site and dono_id = p_dono
  ) then
    return null;
  end if;

  -- Advisory lock por site, sem inverter a ordem de locks usada no cumprimento de pagamentos.
  perform pg_advisory_xact_lock(hashtextextended(p_site::text, 0));

  select id into v_id
    from public.compras
   where site_id = p_site and dono_id = p_dono
     and tipo = 'renovacao' and estado in ('pendente', 'falhado')
   order by criado_em desc
   limit 1;

  if v_id is not null then return v_id; end if;

  insert into public.compras (
    site_id, dono_id, email_conta, tipo, estado, metodo, descricao, valor_cent
  ) values (
    p_site, p_dono, lower(p_email), 'renovacao', 'pendente', 'cartao', p_descricao, p_valor_cent
  ) returning id into v_id;

  return v_id;
end;
$$;

-- Guarda o snapshot exato dos parâmetros Stripe. Retries e chamadas concorrentes usam sempre o mesmo payload.
create or replace function public.parametros_checkout(
  p_tentativa uuid, p_compra uuid, p_parametros jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  c public.compras%rowtype;
  t public.checkout_tentativas%rowtype;
  v_parametros jsonb;
begin
  select * into c from public.compras where id = p_compra for update;
  if not found or c.estado <> 'pendente' then return null; end if;

  select * into t from public.checkout_tentativas
   where id = p_tentativa and compra_id = p_compra
   for update;
  if not found or t.estado <> 'criando' then return null; end if;
  if p_parametros is null or jsonb_typeof(p_parametros) <> 'object' then
    raise exception 'parâmetros Stripe inválidos';
  end if;

  if t.parametros is null then
    update public.checkout_tentativas
       set parametros = p_parametros, atualizado_em = now()
     where id = p_tentativa
     returning parametros into v_parametros;
    return v_parametros;
  end if;
  return t.parametros;
end;
$$;

-- Associa a sessão à tentativa. Se a gravação falhar, o retry usa a mesma chave idempotente.
create or replace function public.associar_checkout_sessao(
  p_tentativa uuid, p_compra uuid, p_sessao text, p_expira timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  c public.compras%rowtype;
  t public.checkout_tentativas%rowtype;
begin
  -- Todas as RPCs bloqueiam primeiro a compra e depois a tentativa (ordem única, sem deadlocks).
  select * into c from public.compras where id = p_compra for update;
  if not found then return false; end if;

  select * into t from public.checkout_tentativas
   where id = p_tentativa and compra_id = p_compra
   for update;
  if not found then return false; end if;

  -- Retry concorrente da mesma sessão é sucesso, mas nunca faz regredir "aguarda_pagamento".
  if t.stripe_session_id is not null then return t.stripe_session_id = p_sessao; end if;
  if t.estado <> 'criando' then return false; end if;

  if c.estado <> 'pendente' then
    -- A compra pode ter sido paga por outra sessão enquanto esta chamada estava no Stripe.
    -- Regista a sessão no histórico, mas não a apresenta ao cliente como pagamento válido.
    update public.checkout_tentativas
       set stripe_session_id = p_sessao, estado = 'expirada',
           expira_em = p_expira, atualizado_em = now()
     where id = p_tentativa;
    return false;
  end if;

  update public.checkout_tentativas
     set stripe_session_id = p_sessao, estado = 'aberta',
         expira_em = p_expira, atualizado_em = now()
   where id = p_tentativa;

  update public.compras
     set stripe_session_id = p_sessao, expira_em = p_expira
   where id = p_compra and estado = 'pendente';
  return true;
end;
$$;

-- Transições de estado só afetam a sessão identificada. Webhooks antigos não limpam sessões recentes.
create or replace function public.atualizar_checkout_estado(
  p_compra uuid, p_sessao text, p_estado text, p_expira timestamptz default null
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  t public.checkout_tentativas%rowtype;
begin
  if p_estado not in ('aguarda_pagamento', 'falhada', 'expirada') then
    raise exception 'estado de checkout inválido';
  end if;

  -- Mesma ordem de bloqueio que reservar_checkout e cumprir_compra.
  perform 1 from public.compras where id = p_compra for update;
  if not found then return false; end if;

  select * into t
    from public.checkout_tentativas
   where compra_id = p_compra and stripe_session_id = p_sessao
   for update;
  if not found then return false; end if;

  -- Eventos repetidos ou atrasados nunca fazem uma tentativa regredir.
  if t.estado in ('paga', 'falhada', 'expirada') then return true; end if;
  if t.estado = p_estado then return true; end if;
  if p_estado = 'expirada' and t.estado <> 'aberta' then return true; end if;

  update public.checkout_tentativas
     set estado = p_estado, expira_em = p_expira, atualizado_em = now()
   where id = t.id;

  if p_estado = 'aguarda_pagamento' then
    update public.compras set expira_em = p_expira
     where id = p_compra and stripe_session_id = p_sessao and estado = 'pendente';
  else
    update public.compras
       set stripe_session_id = null, expira_em = null, estado = 'pendente'
     where id = p_compra and stripe_session_id = p_sessao and estado in ('pendente', 'falhado');
  end if;
  return true;
end;
$$;

-- Nova assinatura exige que a Checkout Session exista no histórico da compra.
create or replace function public.cumprir_compra(
  p_compra uuid, p_referencia text, p_metodo text, p_valor_cent integer, p_moeda text, p_sessao text
)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  c public.compras%rowtype;
  tentativa public.checkout_tentativas%rowtype;
  nova timestamptz;
begin
  select * into c from public.compras where id = p_compra for update;
  if not found then return 'sem_compra'; end if;

  select * into tentativa
    from public.checkout_tentativas
   where compra_id = p_compra and stripe_session_id = p_sessao
   for update;
  if not found then return 'sessao_invalida'; end if;

  if c.estado = 'pago' then
    update public.checkout_tentativas
       set estado = 'paga', atualizado_em = now()
     where id = tentativa.id;
    if p_referencia is not null and c.referencia is distinct from p_referencia then return 'pagamento_duplicado'; end if;
    return 'ja_pago';
  end if;
  if c.estado = 'reembolsado' then return 'reembolsado'; end if;
  if c.valor_cent <> p_valor_cent or upper(c.moeda) <> upper(p_moeda) then return 'valor_errado'; end if;

  if p_metodo not in ('cartao', 'mbway', 'multibanco', 'paypal') then p_metodo := 'cartao'; end if;

  update public.compras
     set estado = 'pago', metodo = p_metodo, stripe_session_id = p_sessao,
         referencia = coalesce(p_referencia, referencia), expira_em = null
   where id = c.id;

  update public.checkout_tentativas
     set estado = 'paga', atualizado_em = now()
   where id = tentativa.id;

  if c.site_id is null then return 'pago_sem_site'; end if;
  if c.tipo = 'renovacao' then
    update public.sites_donos
       set renova_em = greatest(now(), renova_em) + interval '12 months'
     where site_id = c.site_id;
  else
    nova := now() + interval '12 months';
    update public.sites set estado = 'publicado'
     where id = c.site_id and estado = 'pendente';
    update public.sites_donos set renova_em = nova where site_id = c.site_id;
  end if;
  return 'ok';
end;
$$;

-- Impede que versões antigas do servidor cumpram pagamentos sem provar a sessão.
revoke all on function public.cumprir_compra(uuid, text, text, integer, text) from public, anon, authenticated, service_role;
revoke all on function public.reservar_checkout(uuid) from public, anon, authenticated;
revoke all on function public.obter_ou_criar_compra_renovacao(uuid, uuid, text, text, integer) from public, anon, authenticated;
revoke all on function public.parametros_checkout(uuid, uuid, jsonb) from public, anon, authenticated;
revoke all on function public.associar_checkout_sessao(uuid, uuid, text, timestamptz) from public, anon, authenticated;
revoke all on function public.atualizar_checkout_estado(uuid, text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.cumprir_compra(uuid, text, text, integer, text, text) from public, anon, authenticated;
grant execute on function public.reservar_checkout(uuid) to service_role;
grant execute on function public.obter_ou_criar_compra_renovacao(uuid, uuid, text, text, integer) to service_role;
grant execute on function public.parametros_checkout(uuid, uuid, jsonb) to service_role;
grant execute on function public.associar_checkout_sessao(uuid, uuid, text, timestamptz) to service_role;
grant execute on function public.atualizar_checkout_estado(uuid, text, text, timestamptz) to service_role;
grant execute on function public.cumprir_compra(uuid, text, text, integer, text, text) to service_role;

commit;
