-- Permite distinguir pedidos de registo que aguardam validação do titular.
-- Não altera dados existentes nem ativa qualquer compra ou registo.

alter table public.dominios
  drop constraint if exists dominios_estado_check;

alter table public.dominios
  add constraint dominios_estado_check
  check (
    estado in (
      'a_registar',
      'registado',
      'validacao_pendente',
      'a_configurar',
      'ativo',
      'renovacao_pendente',
      'expirado',
      'falhado'
    )
  );
