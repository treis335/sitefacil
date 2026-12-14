# Plano técnico — fiabilidade do checkout Stripe

> Plano de referência e registo da implementação integrada no PR #79. A aplicação continua limitada ao Stripe Test Mode; não foram efetuadas cobranças reais nem testes integrados com uma sessão Stripe nesta revisão.

## 1. Objetivo

Garantir que cada compra tem uma única tentativa de checkout ativa de cada vez, que eventos antigos do Stripe não alteram o estado de tentativas mais recentes e que o cliente consegue recuperar de uma falha de pagamento sem perder o histórico.

O preço, moeda, dono e tipo de compra continuam a ser determinados no servidor. O browser nunca escolhe o valor a cobrar.

## 2. Estado atual observado

Ficheiros revistos:

- `src/lib/checkout.ts`
- `src/app/api/stripe/checkout/route.ts`
- `src/app/api/stripe/renovar/route.ts`
- `src/app/api/stripe/webhook/route.ts`
- `src/lib/pagamentos.ts`
- `src/components/BotaoPagar.tsx`
- `src/app/conta/sites/[id]/page.tsx`
- `supabase/migrations/20261214000000_stripe.sql`

### Comportamentos existentes

- O checkout valida a compra e o dono, lê o preço da base de dados e tenta reutilizar uma sessão Stripe aberta.
- Quando não encontra sessão reutilizável, cria uma sessão Stripe e depois tenta guardar o ID na compra.
- A compra tem índice único para `stripe_session_id` e para a referência de pagamento, mas não existe serialização por compra antes de criar a sessão.
- A RPC `cumprir_compra` bloqueia a linha da compra, valida valor/moeda e evita cumprir duas vezes a mesma compra.
- O evento `checkout.session.expired` só limpa a sessão se o ID recebido ainda corresponder ao ID guardado.
- Os eventos `checkout.session.completed` sem pagamento confirmado ficam em estado pendente para métodos assíncronos.
- A falha assíncrona marca a compra como `falhado`, mas não compara o ID da sessão recebida com o ID guardado na compra.
- A conta mostra o botão de pagamento enquanto o site está pendente. A API de checkout, porém, só procura compras em estado `pendente`. Se a única compra estiver `falhado`, o botão pode aparecer mas a API devolve 404.
- A renovação procura uma compra pendente; se não existir, cria uma nova. Não há ainda uma política explícita para recuperar renovações falhadas.

## 3. Riscos técnicos concretos

### SF-AUD-001 — sessões duplicadas por concorrência

Duas chamadas podem ler a mesma compra sem sessão reutilizável, criar duas sessões Stripe e gravar IDs em sequência. O índice único na coluna de ID da sessão não impede que duas sessões diferentes sejam criadas para a mesma compra; a última gravação pode substituir a primeira.

**Requisito:** uma operação atómica por compra deve reservar uma tentativa antes da chamada Stripe.

### SF-AUD-002 — falha assíncrona sem recuperação de compra

A compra passa a `falhado`, mas a página do site continua pendente e mostra o botão. O endpoint procura apenas compras `pendente`, pelo que não encontra a compra falhada.

**Requisito:** oferecer nova tentativa explícita, mantendo a compra anterior no histórico e sem reutilizar referências ou sessões expiradas.

### SF-AUD-009 — eventos assíncronos antigos podem alterar uma tentativa mais recente

`falharSessao()` e `sessaoAguardaPagamento()` filtram pela compra e pelo estado, mas não pelo `stripe_session_id`. Se uma nova sessão for criada, um evento atrasado da sessão anterior ainda pode marcar a compra como falhada ou alterar o prazo.

**Requisito:** todas as transições dependentes de uma sessão têm de ser condicionadas ao ID da sessão que originou o evento. Se a sessão já não for a tentativa atual, o evento deve ser registado como obsoleto e não alterar o estado atual. Um evento que confirme dinheiro efetivamente recebido deve seguir uma via de reconciliação segura, sem perder o pagamento.

### SF-AUD-010 — cumprimento não valida a sessão Stripe associada à compra

A RPC recebe o ID da compra, referência PaymentIntent, método, valor e moeda, mas não recebe nem compara o ID da Checkout Session com a tentativa atualmente associada.

**Requisito:** a reconciliação deve provar que a sessão pertence à compra. A solução tem de tratar cuidadosamente eventos fora de ordem e sessões antigas pagas, sem rejeitar dinheiro efetivamente recebido nem permitir cumprimento de outra compra.

## 4. Modelo de dados proposto — sujeito a desenho SQL e aprovação

Não aplicar diretamente. Avaliar uma destas opções:

### Opção A — estado da tentativa na linha da compra

Adicionar campos versionados para:
- número da tentativa;
- estado da tentativa (`a_criar`, `aberta`, `aguarda_pagamento`, `falhada`, `expirada`);
- sessão Stripe atual;
- instante de reserva/lease;
- último erro técnico categorizado.

Uma RPC transacional reserva uma tentativa e incrementa a versão. A aplicação usa uma chave de idempotência Stripe derivada do ID da compra e da versão. A mesma versão repete a mesma criação; uma nova versão só é permitida depois de a anterior estar terminal.

### Opção B — tabela própria de tentativas

Criar `checkout_tentativas` com FK para compra, número sequencial, chave de idempotência, ID de sessão, estado, expiração e timestamps. Restrições únicas impedem duas tentativas ativas por compra. A tabela permite histórico auditável e reconciliação.

**Recomendação de desenho:** preferir a tabela própria se for necessário preservar várias sessões e analisar incidentes; a Opção A é mais simples, mas perde detalhe histórico se for sobrescrita. A decisão final deve considerar as migrações existentes e as consultas administrativas.

## 5. Sequência de checkout pretendida

1. Validar origem, rate limit, sessão, dono e estado da compra.
2. Ler o preço e a moeda da base de dados.
3. Reservar atomicamente uma tentativa ou devolver a tentativa atual.
4. Se já existir sessão aberta e válida, devolver a URL da mesma sessão.
5. Se a tentativa estiver reservada, criar sessão Stripe com chave de idempotência estável para essa tentativa.
6. Persistir sessão e expiração com condição sobre o número/versão da tentativa.
7. Se a persistência falhar, repetir a criação com a mesma chave de idempotência para recuperar a mesma sessão, ou deixar a reserva expirar e reconciliar. Nunca criar uma nova tentativa silenciosamente.
8. Devolver URL apenas depois de a sessão ficar associada à tentativa de forma recuperável.

## 6. Máquina de estados proposta

```mermaid
stateDiagram-v2
  [*] --> pendente
  pendente --> a_criar: reserva atómica
  a_criar --> aberta: sessão Stripe persistida
  a_criar --> falhada: erro definitivo / lease expirado e reconciliado
  aberta --> aguarda_pagamento: checkout concluído sem pagamento final
  aberta --> expirada: sessão expirada
  aberta --> paga: pagamento confirmado
  aguarda_pagamento --> paga: pagamento assíncrono confirmado
  aguarda_pagamento --> falhada: falha assíncrona confirmada
  expirada --> a_criar: nova tentativa autorizada
  falhada --> a_criar: nova tentativa autorizada
  paga --> [*]
```

A compra principal continua a distinguir `pendente`, `pago`, `falhado` e `reembolsado`; o estado detalhado das tentativas deve viver em separado para não confundir o estado contabilístico com o estado técnico do checkout.

## 7. Regras obrigatórias do webhook

- Validar sempre a assinatura com o corpo original.
- Tratar eventos repetidos sem efeitos duplicados.
- Associar evento a compra e tentativa pelo identificador persistido, não apenas por metadata recebida.
- Eventos de expiração/falha/aguarda só atualizam a tentativa se o ID corresponder à sessão dessa tentativa.
- Um evento de pagamento confirmado tem de ser reconciliado mesmo que chegue fora de ordem; se a sessão já não for a atual, não descartar o facto de o Stripe ter recebido dinheiro. Registar incidente e resolver por política transacional segura.
- Validar compra, valor, moeda, tipo, dono/site e PaymentIntent.
- Persistir resultado antes de responder 2xx. Erro transitório deve devolver 5xx para o Stripe repetir.
- Email é secundário: a falha de email nunca reverte um pagamento confirmado.

## 8. Recuperação do cliente

- Se a compra estiver `falhado` ou `expirado`, mostrar estado claro e botão "Tentar novamente".
- O servidor decide se reabre a mesma compra ou cria uma nova tentativa; não confiar no estado enviado pelo browser.
- Preservar tentativas antigas para histórico e suporte.
- Se existir pagamento pendente assíncrono, não oferecer uma nova cobrança sem explicar que a referência anterior ainda pode ser paga.
- Se houver uma sessão ativa, continuar a mesma sessão.
- Se o pagamento estiver confirmado, nunca apresentar novo botão de cobrança.

## 9. Plano de testes antes de alterar produção

| Caso | Preparação | Resultado esperado |
|---|---|---|
| Duas chamadas simultâneas | Duas requests para a mesma compra | Uma única tentativa/sessão ativa |
| Timeout após criação Stripe | Simular timeout antes de persistir ID | Retry com mesma idempotency key recupera a sessão original |
| Sessão aberta reutilizada | Compra com sessão aberta | Mesma URL devolvida, sem nova sessão |
| Sessão expirada | Webhook de expiração | Tentativa expirada; compra recuperável |
| Evento antigo de falha | Nova sessão já ativa; chega falha da anterior | Estado da nova tentativa não muda |
| Evento antigo de aguarda | Nova sessão já ativa; chega completed unpaid anterior | Estado da nova tentativa não muda |
| Pagamento assíncrono falhado | Stripe envia async_payment_failed | Cliente pode iniciar nova tentativa com histórico preservado |
| Pagamento assíncrono confirmado | Stripe envia async_payment_succeeded | Compra cumprida uma vez |
| Webhook duplicado | Mesmo evento duas vezes | Sem duplicar renovação/publicação/email |
| Eventos fora de ordem | Expired/failed após paid | Compra permanece paga |
| Valor/moeda incorretos | Sessão com total divergente | Não cumprir; alerta e reconciliação |
| Pagamento de sessão antiga | Sessão antiga efetivamente paga | Não perder o pagamento; reconciliação explícita e sem dupla cobrança |
| Reembolso total | Charge totalmente reembolsada | Estado e acesso seguem política aprovada |
| Reembolso parcial | Charge parcialmente reembolsada | Não confundir com reembolso total |

## 10. Ordem de implementação proposta

1. Fechar o desenho da tabela/RPC de tentativas e a política de eventos antigos.
2. Criar migração SQL e testes SQL isolados; enviar SQL ao proprietário e aguardar confirmação de execução.
3. Implementar reserva atómica e idempotência Stripe.
4. Proteger todas as transições do webhook por sessão/tentativa e criar reconciliação para pagamento de sessões antigas.
5. Corrigir UI/API para nova tentativa e histórico.
6. Adicionar testes de concorrência, falhas e eventos fora de ordem.
7. Validar no Stripe Test Mode e Supabase de desenvolvimento/staging.
8. Só ativar Live após checklist e autorização explícita.

## 11. Bloqueios e decisões necessárias

- Política de nova tentativa: reabrir a mesma compra ou criar compra nova mantendo a anterior?
- Política quando uma sessão antiga é paga depois de uma nova tentativa ter sido criada.
- Política de reembolso total/parcial e efeito sobre publicação/alojamento.
- Aprovação explícita para alterar checkout/webhook e esquema Supabase.
- Confirmação do ambiente de desenvolvimento/staging para executar testes integrados.

Até estas decisões estarem fechadas, este documento é uma especificação e não autorização para alterar o fluxo financeiro.


## Estado da implementação — 2026-12-14

**PR de implementação:** [#79 — Corrigir idempotência e recuperação do checkout Stripe](https://github.com/treis335/sitefacil/pull/79).

- PR #79 integrado com squash em `main`; commit de merge `777c6dde1001d873322e8b3af60488915c8f4f02`.
- CI do PR #79 concluiu com sucesso (instalação, auditoria de dependências, auditoria de templates, testes de domínio e build).
- A CI do commit final da `main` (`7bec0cf6b4e4e4836400098eb384200242c0a6b0`) também concluiu com sucesso.
- A migration `20261227000000_checkout_tentativas.sql` foi aplicada no Supabase ligado à aplicação, segundo confirmação explícita do proprietário ("Success").
- A implementação inclui reserva serializada por compra, chave idempotente por tentativa, snapshot imutável dos parâmetros Stripe, histórico de sessões, recuperação de compras falhadas e webhooks associados à sessão correta.
- A RPC de cumprimento exige que a Checkout Session exista no histórico da compra.
- Checkout e webhook continuam bloqueados para Stripe Live; a aplicação só aceita configuração/eventos de teste.
- A inspeção Vercel encontrou variáveis de ambiente de Stripe/Supabase configuradas por nome (sem leitura dos valores secretos). Não foi validado se as credenciais correspondem entre si nem se o endpoint Stripe está a entregar eventos.
- O código atual inclui `tax_code` no produto Stripe (`STRIPE_TAX_CODE` ou fallback `txcd_10000000`). Os erros históricos de Managed Payments observados na Vercel pertencem a deployments anteriores; a correção ainda necessita de teste real em Stripe Test Mode.
- Os erros históricos de RLS/schema cache e divergência de valor observados na Vercel pertencem a deployments anteriores à versão atual; não foram reproduzidos no deployment atual.
- Os logs consultáveis do deployment atual não apresentaram erros/warnings nos últimos 30 minutos. No plano Hobby, a retenção de runtime logs é curta, pelo que isto não prova ausência de falhas fora dessa janela.
- Sessões antigas substituídas e nunca persistidas não podem ser reconstruídas automaticamente; podem exigir reconciliação manual.
- Pagamentos duplicados de sessões diferentes são assinalados para reconciliação; não existe reembolso automático.
- A política de reembolso e o efeito do reembolso sobre a publicação do site permanecem fora deste lote (SF-AUD-003).

### Critérios ainda por cumprir

1. Executar cenários reais de teste: duas chamadas concorrentes, timeout após criação de sessão, retry com payload imutável, sessão expirada, pagamento assíncrono e webhooks repetidos/fora de ordem.
2. Confirmar a entrega de eventos no endpoint Stripe e reconciliar qualquer sessão antiga ainda relevante.
3. Definir a política de reembolso total/parcial e o efeito sobre o acesso ao site.
4. Adicionar testes de integração automatizados para as RPCs e para o webhook.
5. Manter Stripe Live bloqueado até aprovação explícita e checklist de lançamento.
