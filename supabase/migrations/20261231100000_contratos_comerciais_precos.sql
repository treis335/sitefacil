-- Contratos comerciais com preço bloqueado e oferta de fundador limitada por cliente.
-- Preparada para aplicação controlada no Supabase; não executar remotamente sem aprovação.
begin;

create table if not exists public.contratos_comerciais (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null unique references public.sites(id) on delete cascade,
  cliente_id uuid not null references auth.users(id) on delete restrict,
  categoria text not null check (categoria in ('founder', 'regular')),
  preco_primeiro_ano_base_cent integer not null check (preco_primeiro_ano_base_cent >= 0),
  suplemento_dominio_primeiro_ano_cent integer not null default 0 check (suplemento_dominio_primeiro_ano_cent >= 0),
  preco_primeiro_ano_total_cent integer not null check (preco_primeiro_ano_total_cent >= 0),
  preco_renovacao_base_cent integer not null check (preco_renovacao_base_cent >= 0),
  suplemento_dominio_renovacao_cent integer not null default 0 check (suplemento_dominio_renovacao_cent >= 0),
  preco_renovacao_total_cent integer not null check (preco_renovacao_total_cent >= 0),
  moeda text not null default 'EUR' check (moeda = 'EUR'),
  dominio_escolhido text,
  estado text not null default 'reservado' check (estado in ('reservado', 'ativo', 'expirado', 'cancelado')),
  reservado_ate timestamptz,
  ativado_em timestamptz,
  ambiente_teste boolean not null default false,
  versao_politica text not null default 'precos-2026-12-v1',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  check (preco_primeiro_ano_total_cent = preco_primeiro_ano_base_cent + suplemento_dominio_primeiro_ano_cent),
  check (preco_renovacao_total_cent = preco_renovacao_base_cent + suplemento_dominio_renovacao_cent),
  check (
    (estado = 'reservado' and reservado_ate is not null)
    or (estado <> 'reservado' and reservado_ate is null)
  )
);

alter table public.compras
  add column if not exists contrato_comercial_id uuid
  references public.contratos_comerciais(id) on delete set null;

create index if not exists contratos_comerciais_cliente_idx
  on public.contratos_comerciais (cliente_id, criado_em desc);
create index if not exists contratos_comerciais_reservas_idx
  on public.contratos_comerciais (estado, reservado_ate)
  where categoria = 'founder' and ambiente_teste = false;
create index if not exists compras_contrato_idx
  on public.compras (contrato_comercial_id, tipo, criado_em desc)
  where contrato_comercial_id is not null;
create unique index if not exists compras_renovacao_contrato_ativa_uk
  on public.compras (contrato_comercial_id)
  where contrato_comercial_id is not null
    and tipo = 'renovacao'
    and estado in ('pendente', 'falhado');

create unique index if not exists contratos_comerciais_um_founder_cliente_uk
  on public.contratos_comerciais (cliente_id)
  where categoria = 'founder'
    and ambiente_teste = false
    and estado in ('reservado', 'ativo');

-- O lugar de fundador é independente do ciclo de vida do site/contrato.
-- Um cliente que pagou continua a contar entre os primeiros 50 mesmo que cancele ou apague o site.
create table if not exists public.ofertas_fundador_lugares (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null,
  contrato_comercial_id uuid not null,
  estado text not null check (estado in ('reservado', 'consumido', 'expirado')),
  reservado_ate timestamptz,
  consumido_em timestamptz,
  criado_em timestamptz not null default now(),
  check (
    (estado = 'reservado' and reservado_ate is not null and consumido_em is null)
    or (estado = 'consumido' and reservado_ate is null and consumido_em is not null)
    or (estado = 'expirado' and reservado_ate is null and consumido_em is null)
  )
);

create unique index if not exists ofertas_fundador_um_lugar_por_cliente_uk
  on public.ofertas_fundador_lugares (cliente_id)
  where estado in ('reservado', 'consumido');
create unique index if not exists ofertas_fundador_um_lugar_por_contrato_uk
  on public.ofertas_fundador_lugares (contrato_comercial_id);
create index if not exists ofertas_fundador_lugares_estado_idx
  on public.ofertas_fundador_lugares (estado, reservado_ate);

alter table public.ofertas_fundador_lugares enable row level security;
revoke all on public.ofertas_fundador_lugares from public, anon, authenticated;
grant select, insert, update, delete on public.ofertas_fundador_lugares to service_role;

-- Depois de ativado, o preço do contrato é imutável.
-- Alterações de domínio no futuro terão de usar uma RPC própria que aplique a regra de upgrade proporcional.
create or replace function public.impedir_alteracao_preco_contrato_ativo()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $
begin
  if old.estado = 'ativo' and (
    new.categoria is distinct from old.categoria
    or new.preco_primeiro_ano_base_cent is distinct from old.preco_primeiro_ano_base_cent
    or new.suplemento_dominio_primeiro_ano_cent is distinct from old.suplemento_dominio_primeiro_ano_cent
    or new.preco_primeiro_ano_total_cent is distinct from old.preco_primeiro_ano_total_cent
    or new.preco_renovacao_base_cent is distinct from old.preco_renovacao_base_cent
    or new.suplemento_dominio_renovacao_cent is distinct from old.suplemento_dominio_renovacao_cent
    or new.preco_renovacao_total_cent is distinct from old.preco_renovacao_total_cent
    or new.moeda is distinct from old.moeda
    or new.versao_politica is distinct from old.versao_politica
  ) then
    raise exception 'O preço de um contrato comercial ativo é imutável.';
  end if;
  return new;
end;
$;

drop trigger if exists contratos_comerciais_preco_ativo_immutavel on public.contratos_comerciais;
create trigger contratos_comerciais_preco_ativo_immutavel
before update on public.contratos_comerciais
for each row execute function public.impedir_alteracao_preco_contrato_ativo();

revoke all on function public.impedir_alteracao_preco_contrato_ativo() from public, anon, authenticated;
grant execute on function public.impedir_alteracao_preco_contrato_ativo() to service_role;

alter table public.contratos_comerciais enable row level security;
revoke all on public.contratos_comerciais from public, anon, authenticated;
grant select on public.contratos_comerciais to authenticated;
grant select, insert, update, delete on public.contratos_comerciais to service_role;

drop policy if exists "ver o contrato do proprio site" on public.contratos_comerciais;
create policy "ver o contrato do proprio site"
  on public.contratos_comerciais for select to authenticated
  using (
    exists (
      select 1 from public.sites_donos d
       where d.site_id = contratos_comerciais.site_id
         and d.dono_id = auth.uid()
    )
  );

-- Os registos já existentes são dados de pré-lançamento/teste, não consomem lugares de fundador.
-- Preserva o valor histórico das compras pagas; a renovação futura passa a seguir a política nova.
insert into public.contratos_comerciais (
  site_id, cliente_id, categoria,
  preco_primeiro_ano_base_cent, suplemento_dominio_primeiro_ano_cent, preco_primeiro_ano_total_cent,
  preco_renovacao_base_cent, suplemento_dominio_renovacao_cent, preco_renovacao_total_cent,
  moeda, estado, reservado_ate, ativado_em, ambiente_teste, versao_politica
)
select
  d.site_id,
  d.dono_id,
  'regular',
  coalesce(nullif(p.valor_cent, 0), 15000),
  0,
  coalesce(nullif(p.valor_cent, 0), 15000),
  8900,
  0,
  8900,
  'EUR',
  'ativo',
  null,
  coalesce(p.criado_em, now()),
  true,
  'pre-lancamento-reclassificado-2026-12'
from public.sites_donos d
join public.sites s on s.id = d.site_id
left join lateral (
  select c.valor_cent, c.criado_em
    from public.compras c
   where c.site_id = d.site_id
     and c.tipo = 'site'
     and c.estado = 'pago'
   order by c.criado_em asc
   limit 1
) p on true
where d.dono_id is not null
  and s.estado = 'publicado'
on conflict (site_id) do nothing;

-- Liga o histórico já pago ao contrato de pré-lançamento, sem alterar montantes históricos.
update public.compras c
   set contrato_comercial_id = cc.id
  from public.contratos_comerciais cc
 where c.site_id = cc.site_id
   and c.tipo in ('site', 'renovacao')
   and c.estado = 'pago'
   and c.contrato_comercial_id is null;

-- Um checkout aberto mantém a vaga reservada até pouco depois da expiração real da sessão Stripe.
create or replace function public.prolongar_reserva_contrato_ao_associar_checkout()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if new.contrato_comercial_id is not null
     and new.tipo = 'site'
     and new.estado = 'pendente'
     and new.stripe_session_id is not null
     and new.expira_em is not null then
    update public.contratos_comerciais
       set reservado_ate = greatest(coalesce(reservado_ate, now()), new.expira_em + interval '1 hour'),
           atualizado_em = now()
     where id = new.contrato_comercial_id
       and site_id = new.site_id
       and estado = 'reservado';
    update public.ofertas_fundador_lugares
       set reservado_ate = greatest(coalesce(reservado_ate, now()), new.expira_em + interval '1 hour')
     where contrato_comercial_id = new.contrato_comercial_id
       and estado = 'reservado';
  elsif new.contrato_comercial_id is not null
     and new.tipo = 'site'
     and old.estado = 'pendente'
     and old.stripe_session_id is not null
     and new.stripe_session_id is null
     and new.estado = 'pendente' then
    -- Sessão expirada ou pagamento assíncrono falhado: libertar a vaga imediatamente.
    update public.contratos_comerciais
       set estado = 'expirado', reservado_ate = null, atualizado_em = now()
     where id = new.contrato_comercial_id
       and site_id = new.site_id
       and estado = 'reservado';
    update public.ofertas_fundador_lugares
       set estado = 'expirado', reservado_ate = null
     where contrato_comercial_id = new.contrato_comercial_id
       and estado = 'reservado';
  end if;
  return new;
end;
$$;

drop trigger if exists compras_prolongar_reserva_contrato on public.compras;
create trigger compras_prolongar_reserva_contrato
after update of stripe_session_id, expira_em on public.compras
for each row
when (
  new.stripe_session_id is distinct from old.stripe_session_id
  or new.expira_em is distinct from old.expira_em
)
execute function public.prolongar_reserva_contrato_ao_associar_checkout();

revoke all on function public.prolongar_reserva_contrato_ao_associar_checkout() from public, anon, authenticated;
grant execute on function public.prolongar_reserva_contrato_ao_associar_checkout() to service_role;

-- Reserva o preço dos primeiros 50 clientes de forma serializada.
-- Uma vaga só é consumida definitivamente quando o webhook ativa o contrato.
create or replace function public.reservar_contrato_comercial(
  p_site_id uuid,
  p_cliente_id uuid,
  p_ambiente_teste boolean default false,
  p_confirmar_teste boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_site_estado text;
  v_dono uuid;
  v_contrato public.contratos_comerciais%rowtype;
  v_categoria text;
  v_fundadores integer;
  v_preco_inicial integer;
  v_estado text;
  v_reservado_ate timestamptz;
  v_tem_contrato boolean := false;
begin
  if p_site_id is null or p_cliente_id is null then
    raise exception 'site e cliente são obrigatórios';
  end if;
  if p_confirmar_teste and not coalesce(p_ambiente_teste, false) then
    raise exception 'só um fluxo de teste pode confirmar sem webhook';
  end if;

  -- Um único lock global impede que checkouts concorrentes ultrapassem as 50 vagas.
  perform pg_advisory_xact_lock(hashtextextended('sitefacil:oferta-fundador:v1', 0));

  update public.contratos_comerciais
     set estado = 'expirado', reservado_ate = null, atualizado_em = now()
   where estado = 'reservado'
     and reservado_ate <= now();

  update public.ofertas_fundador_lugares
     set estado = 'expirado', reservado_ate = null
   where estado = 'reservado'
     and reservado_ate <= now();

  select s.estado, d.dono_id
    into v_site_estado, v_dono
    from public.sites s
    join public.sites_donos d on d.site_id = s.id
   where s.id = p_site_id
   for update of s, d;

  if not found or v_dono is distinct from p_cliente_id then
    raise exception 'site não pertence ao cliente';
  end if;

  select * into v_contrato
    from public.contratos_comerciais
   where site_id = p_site_id
   for update;

  v_tem_contrato := found;

  if v_tem_contrato and v_contrato.cliente_id <> p_cliente_id then
    raise exception 'o contrato existente pertence a outro cliente';
  end if;

  if v_tem_contrato and v_contrato.ambiente_teste is distinct from coalesce(p_ambiente_teste, false) then
    raise exception 'o ambiente do contrato não corresponde ao ambiente atual';
  end if;

  if v_tem_contrato and v_contrato.estado = 'ativo' then
    return jsonb_build_object(
      'id', v_contrato.id,
      'categoria', v_contrato.categoria,
      'preco_primeiro_ano_base_cent', v_contrato.preco_primeiro_ano_base_cent,
      'suplemento_dominio_primeiro_ano_cent', v_contrato.suplemento_dominio_primeiro_ano_cent,
      'preco_primeiro_ano_total_cent', v_contrato.preco_primeiro_ano_total_cent,
      'preco_renovacao_base_cent', v_contrato.preco_renovacao_base_cent,
      'suplemento_dominio_renovacao_cent', v_contrato.suplemento_dominio_renovacao_cent,
      'preco_renovacao_total_cent', v_contrato.preco_renovacao_total_cent,
      'moeda', v_contrato.moeda,
      'estado', v_contrato.estado,
      'ambiente_teste', v_contrato.ambiente_teste
    );
  end if;

  if v_tem_contrato and v_contrato.estado = 'reservado' and v_contrato.reservado_ate > now() then
    -- A validade é controlada pelo prazo da reserva inicial ou pela expiração da sessão Stripe.
    -- Não prolongar cegamente aqui: uma sessão aberta já tem prazo conhecido no fornecedor.
    if v_contrato.categoria = 'founder' and not v_contrato.ambiente_teste then
      insert into public.ofertas_fundador_lugares (cliente_id, contrato_comercial_id, estado, reservado_ate)
      values (p_cliente_id, v_contrato.id, 'reservado', v_contrato.reservado_ate)
      on conflict (contrato_comercial_id) do update
        set estado = 'reservado',
            reservado_ate = greatest(coalesce(public.ofertas_fundador_lugares.reservado_ate, now()), excluded.reservado_ate),
            consumido_em = null
        where public.ofertas_fundador_lugares.estado in ('expirado', 'reservado');
    end if;
    update public.compras
       set contrato_comercial_id = v_contrato.id,
           valor_cent = v_contrato.preco_primeiro_ano_total_cent,
           moeda = v_contrato.moeda
     where site_id = p_site_id
       and dono_id = p_cliente_id
       and tipo = 'site'
       and estado in ('pendente', 'falhado');
    return jsonb_build_object(
      'id', v_contrato.id,
      'categoria', v_contrato.categoria,
      'preco_primeiro_ano_base_cent', v_contrato.preco_primeiro_ano_base_cent,
      'suplemento_dominio_primeiro_ano_cent', v_contrato.suplemento_dominio_primeiro_ano_cent,
      'preco_primeiro_ano_total_cent', v_contrato.preco_primeiro_ano_total_cent,
      'preco_renovacao_base_cent', v_contrato.preco_renovacao_base_cent,
      'suplemento_dominio_renovacao_cent', v_contrato.suplemento_dominio_renovacao_cent,
      'preco_renovacao_total_cent', v_contrato.preco_renovacao_total_cent,
      'moeda', v_contrato.moeda,
      'estado', v_contrato.estado,
      'ambiente_teste', v_contrato.ambiente_teste
    );
  end if;

  if v_site_estado <> 'pendente'
     and not (p_confirmar_teste and v_site_estado = 'publicado') then
    raise exception 'só é possível reservar um contrato para um site pendente';
  end if;

  select count(*) into v_fundadores
    from public.ofertas_fundador_lugares
   where estado in ('reservado', 'consumido');

  if v_fundadores < 50
     and (
       p_ambiente_teste
       or not exists (
         select 1 from public.ofertas_fundador_lugares c
          where c.cliente_id = p_cliente_id
            and c.estado in ('reservado', 'consumido')
       )
     ) then
    v_categoria := 'founder';
    v_preco_inicial := 9900;
  else
    v_categoria := 'regular';
    v_preco_inicial := 15000;
  end if;

  v_estado := case when p_confirmar_teste then 'ativo' else 'reservado' end;
  v_reservado_ate := case when p_confirmar_teste then null else now() + interval '36 hours' end;

  if v_tem_contrato then
    update public.contratos_comerciais
       set categoria = v_categoria,
           preco_primeiro_ano_base_cent = v_preco_inicial,
           suplemento_dominio_primeiro_ano_cent = 0,
           preco_primeiro_ano_total_cent = v_preco_inicial,
           preco_renovacao_base_cent = 8900,
           suplemento_dominio_renovacao_cent = 0,
           preco_renovacao_total_cent = 8900,
           moeda = 'EUR',
           estado = v_estado,
           reservado_ate = v_reservado_ate,
           ativado_em = case when p_confirmar_teste then now() else null end,
           ambiente_teste = coalesce(p_ambiente_teste, false),
           versao_politica = 'precos-2026-12-v1',
           atualizado_em = now()
     where id = v_contrato.id
     returning * into v_contrato;
  else
    insert into public.contratos_comerciais (
      site_id, cliente_id, categoria,
      preco_primeiro_ano_base_cent, suplemento_dominio_primeiro_ano_cent, preco_primeiro_ano_total_cent,
      preco_renovacao_base_cent, suplemento_dominio_renovacao_cent, preco_renovacao_total_cent,
      moeda, estado, reservado_ate, ativado_em, ambiente_teste, versao_politica
    ) values (
      p_site_id, p_cliente_id, v_categoria,
      v_preco_inicial, 0, v_preco_inicial,
      8900, 0, 8900,
      'EUR', v_estado, v_reservado_ate,
      case when p_confirmar_teste then now() else null end,
      coalesce(p_ambiente_teste, false), 'precos-2026-12-v1'
    ) returning * into v_contrato;
  end if;

  if v_contrato.categoria = 'founder' and not v_contrato.ambiente_teste and v_contrato.estado = 'reservado' then
    insert into public.ofertas_fundador_lugares (cliente_id, contrato_comercial_id, estado, reservado_ate)
    values (p_cliente_id, v_contrato.id, 'reservado', v_contrato.reservado_ate)
    on conflict (contrato_comercial_id) do update
      set estado = 'reservado',
          reservado_ate = greatest(coalesce(public.ofertas_fundador_lugares.reservado_ate, now()), excluded.reservado_ate),
          consumido_em = null
      where public.ofertas_fundador_lugares.estado in ('expirado', 'reservado');
  end if;

  update public.compras
     set contrato_comercial_id = v_contrato.id,
         valor_cent = v_contrato.preco_primeiro_ano_total_cent,
         moeda = v_contrato.moeda
   where site_id = p_site_id
     and dono_id = p_cliente_id
     and tipo = 'site'
     and estado in ('pendente', 'falhado');

  return jsonb_build_object(
    'id', v_contrato.id,
    'categoria', v_contrato.categoria,
    'preco_primeiro_ano_base_cent', v_contrato.preco_primeiro_ano_base_cent,
    'suplemento_dominio_primeiro_ano_cent', v_contrato.suplemento_dominio_primeiro_ano_cent,
    'preco_primeiro_ano_total_cent', v_contrato.preco_primeiro_ano_total_cent,
    'preco_renovacao_base_cent', v_contrato.preco_renovacao_base_cent,
    'suplemento_dominio_renovacao_cent', v_contrato.suplemento_dominio_renovacao_cent,
    'preco_renovacao_total_cent', v_contrato.preco_renovacao_total_cent,
    'moeda', v_contrato.moeda,
    'estado', v_contrato.estado,
    'ambiente_teste', v_contrato.ambiente_teste
  );
end;
$$;

-- A renovação usa exclusivamente o preço guardado no contrato; nunca o valor enviado pelo browser.
create or replace function public.reservar_compra_renovacao_comercial(
  p_site uuid, p_dono uuid, p_email text, p_descricao text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  cc public.contratos_comerciais%rowtype;
  v_id uuid;
begin
  if p_site is null or p_dono is null or nullif(trim(p_email), '') is null then
    raise exception 'dados de renovação inválidos';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_site::text, 0));

  select * into cc
    from public.contratos_comerciais
   where site_id = p_site
     and cliente_id = p_dono
     and estado = 'ativo'
   for update;

  if not found then
    return jsonb_build_object('erro', 'sem_contrato');
  end if;

  if not exists (
    select 1 from public.sites_donos
     where site_id = p_site and dono_id = p_dono
  ) then
    return jsonb_build_object('erro', 'sem_permissao');
  end if;

  select id into v_id
    from public.compras
   where contrato_comercial_id = cc.id
     and tipo = 'renovacao'
     and estado in ('pendente', 'falhado')
   order by criado_em desc
   limit 1;

  if v_id is null then
    insert into public.compras (
      site_id, dono_id, contrato_comercial_id, email_conta, tipo, estado, metodo, descricao, valor_cent, moeda
    ) values (
      p_site, p_dono, cc.id, lower(p_email), 'renovacao', 'pendente', 'cartao',
      p_descricao, cc.preco_renovacao_total_cent, cc.moeda
    ) returning id into v_id;
  end if;

  return jsonb_build_object(
    'compra_id', v_id,
    'valor_cent', cc.preco_renovacao_total_cent,
    'moeda', cc.moeda,
    'contrato_id', cc.id,
    'ambiente_teste', cc.ambiente_teste
  );
end;
$$;

-- O webhook verifica o preço bloqueado antes de publicar ou prolongar um site.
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
  cc public.contratos_comerciais%rowtype;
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

  -- Sessões antigas abertas antes da migração não têm preço contratual bloqueado.
  -- Não podem publicar nem renovar sites após a nova política entrar em vigor.
  if c.tipo in ('site', 'renovacao') and c.contrato_comercial_id is null then
    return 'contrato_invalido';
  end if;

  if c.contrato_comercial_id is not null then
    select * into cc from public.contratos_comerciais
     where id = c.contrato_comercial_id and site_id = c.site_id
       and cliente_id = c.dono_id
     for update;
    if not found then return 'contrato_invalido'; end if;

    if c.tipo = 'site' and (
      cc.estado <> 'reservado'
      or cc.reservado_ate <= now()
      or cc.preco_primeiro_ano_total_cent <> c.valor_cent
      or cc.moeda <> upper(c.moeda)
    ) then
      return 'contrato_invalido';
    end if;

    if c.tipo = 'renovacao' and (
      cc.estado <> 'ativo'
      or cc.preco_renovacao_total_cent <> c.valor_cent
      or cc.moeda <> upper(c.moeda)
    ) then
      return 'contrato_invalido';
    end if;
  end if;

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

    if c.contrato_comercial_id is not null then
      update public.contratos_comerciais
         set estado = 'ativo', reservado_ate = null,
             ativado_em = now(), atualizado_em = now()
       where id = c.contrato_comercial_id and estado = 'reservado';

      update public.ofertas_fundador_lugares
         set estado = 'consumido', reservado_ate = null, consumido_em = now()
       where contrato_comercial_id = c.contrato_comercial_id
         and estado = 'reservado';
    end if;
  end if;
  return 'ok';
end;
$$;

-- Chave de idempotência interna separada da referência de pagamento Stripe.
create table if not exists public.renovacoes_admin_idempotencia (
  pedido_id uuid primary key,
  site_id uuid not null,
  compra_id uuid not null references public.compras(id) on delete cascade,
  criado_em timestamptz not null default now()
);
alter table public.renovacoes_admin_idempotencia enable row level security;
revoke all on public.renovacoes_admin_idempotencia from public, anon, authenticated;
grant select, insert, update, delete on public.renovacoes_admin_idempotencia to service_role;

-- Renovação manual pelo painel: valor bloqueado, extensão e compra na mesma transação.
-- O identificador de pedido torna os retries do formulário idempotentes.
create or replace function public.registar_renovacao_manual(
  p_site_id uuid,
  p_metodo text,
  p_pedido_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  d public.sites_donos%rowtype;
  cc public.contratos_comerciais%rowtype;
  s_nome text;
  v_compra uuid;
  v_valor integer;
  v_moeda text;
begin
  if p_site_id is null or p_pedido_id is null then
    raise exception 'site e pedido de renovação são obrigatórios';
  end if;
  if p_metodo not in ('cartao', 'mbway', 'multibanco') then
    raise exception 'método de pagamento inválido';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_pedido_id::text, 0));

  select compra_id into v_compra
    from public.renovacoes_admin_idempotencia
   where pedido_id = p_pedido_id
     and site_id = p_site_id
   for update;
  if found then
    select valor_cent, moeda into v_valor, v_moeda
      from public.compras
     where id = v_compra
     for update;
    if not found then raise exception 'a compra associada à operação idempotente não existe'; end if;
    return jsonb_build_object('compra_id', v_compra, 'valor_cent', v_valor, 'moeda', v_moeda, 'repetida', true);
  end if;
  if exists (select 1 from public.renovacoes_admin_idempotencia where pedido_id = p_pedido_id) then
    raise exception 'o identificador desta renovação já foi utilizado noutro site';
  end if;

  select * into d
    from public.sites_donos
   where site_id = p_site_id
   for update;
  if not found or d.dono_id is null then
    raise exception 'site sem titular de conta associado';
  end if;

  select * into cc
    from public.contratos_comerciais
   where site_id = p_site_id
     and cliente_id = d.dono_id
     and estado = 'ativo'
   for update;
  if not found or cc.ambiente_teste or cc.moeda <> 'EUR' or cc.preco_renovacao_total_cent <= 0 then
    raise exception 'não existe um contrato comercial real com preço anual válido para este site';
  end if;

  select nome into s_nome from public.sites where id = p_site_id;
  insert into public.compras (
    site_id, dono_id, contrato_comercial_id, email_conta,
    tipo, estado, metodo, descricao, valor_cent, moeda
  ) values (
    p_site_id, d.dono_id, cc.id, lower(d.email_conta),
    'renovacao', 'pago', p_metodo,
    'Renovação ' || coalesce(s_nome, 'do site') || ' (12 meses)',
    cc.preco_renovacao_total_cent, cc.moeda
  ) returning id, valor_cent, moeda into v_compra, v_valor, v_moeda;

  insert into public.renovacoes_admin_idempotencia (pedido_id, site_id, compra_id)
  values (p_pedido_id, p_site_id, v_compra);

  update public.sites_donos
     set renova_em = greatest(now(), d.renova_em) + interval '12 months'
   where site_id = p_site_id;

  return jsonb_build_object('compra_id', v_compra, 'valor_cent', v_valor, 'moeda', v_moeda, 'repetida', false);
end;
$$;

-- As RPCs de contrato só podem ser usadas pelo servidor.
revoke all on function public.reservar_contrato_comercial(uuid, uuid, boolean, boolean) from public, anon, authenticated;
revoke all on function public.registar_renovacao_manual(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.registar_renovacao_manual(uuid, text, uuid) to service_role;
revoke all on function public.reservar_compra_renovacao_comercial(uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function public.reservar_contrato_comercial(uuid, uuid, boolean, boolean) to service_role;
grant execute on function public.reservar_compra_renovacao_comercial(uuid, uuid, text, text) to service_role;

-- Atualiza a assinatura existente de cumprimento e mantém a mesma superfície de permissões.
revoke all on function public.cumprir_compra(uuid, text, text, integer, text, text) from public, anon, authenticated;
grant execute on function public.cumprir_compra(uuid, text, text, integer, text, text) to service_role;

commit;
