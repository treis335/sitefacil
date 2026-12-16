# Política comercial, preços e domínios

**Estado:** decisão de produto aprovada para preparação do lançamento. Ainda não existem clientes reais; os preços e fluxos atuais podem ser substituídos antes da abertura comercial.

## Regras comerciais

| Item | Regra |
|---|---:|
| Preço regular, primeiro ano | 150 € |
| Oferta fundador, primeiros 50 clientes | 99 € |
| Renovação anual, todos os clientes | 89 € |
| Domínio standard incluído | até 15 €/ano |
| Domínio acima do teto | cliente paga apenas a diferença anual |

O preço fundador é uma oferta limitada a 50 clientes confirmados. O valor anual de renovação fica fixado no momento da compra e não é recalculado quando o preço de tabela mudar. A mesma regra aplica-se ao preço inicial: qualquer alteração futura afeta apenas novas compras.

Não comunicar o serviço como gratuito. Não prometer qualquer domínio sem limite de custo. O domínio deve ser registado em nome legal do cliente, usando os dados e NIF fornecidos/validados pelo próprio; a SiteFácil atua apenas como gestora técnica.

Texto comercial obrigatório:
> Domínio incluído. Standard até 15 €/ano. Se escolheres premium, pagas apenas a diferença.

## Decisão de arquitetura

### 1. Fonte única de preços

- Manter a política comercial num módulo puro e tipado, em cêntimos.
- O servidor calcula o preço; nunca aceitar preço, categoria ou suplemento enviados pelo browser.
- Guardar em cada contrato/site: categoria `founder|regular`, preço inicial cobrado, renovação anual bloqueada, moeda, data e versão da política.
- Guardar em cada compra um snapshot dos valores efetivamente cobrados. O histórico de compras não deve depender do preço atual da aplicação.
- O Stripe Checkout recebe metadata com `pricing_category`, `initial_price_cent`, `renewal_price_cent`, `domain_name` e `domain_surcharge_cent`. A metadata é informativa; a validação do valor continua a comparar o total com o registo interno.

### 2. Reserva dos 50 lugares de fundador

Não usar um contador no frontend nem um simples `COUNT` fora de transação: dois checkouts simultâneos poderiam ultrapassar o limite.

Implementação de produção deve usar 50 lugares persistentes na BD, reservados atomicamente por utilizador/site, com expiração para reservas não pagas e conversão para lugar consumido após webhook confirmado. Eventos repetidos são idempotentes. Uma vaga só fica definitivamente ocupada após pagamento confirmado; uma sessão expirada liberta a reserva. A renovação de um fundador permanece sempre 89 €/ano.

### 3. Stripe

**Escolha recomendada para o lançamento:** Checkout em modo `subscription`, com a primeira fatura a incluir uma linha única de setup/primeiro ano (99 € ou 150 €) e uma linha recorrente anual de 89 €. O suplemento de domínio, se existir, entra na primeira fatura e a componente anual correspondente deve ficar explícita antes da confirmação.

Isto permite renovação automática e um preço anual único depois do primeiro ano. Antes de ativar, validar em Test Mode: primeira fatura, renovação, falha de pagamento, atualização de cartão, cancelamento, reembolso, impostos, webhooks repetidos e eventos fora de ordem. A assinatura do webhook tem de ser verificada sobre o corpo original. Não ativar Live nesta fase.

A implementação atual usa Checkout de pagamento único e renovação iniciada pelo cliente. Deve ser migrada de forma coordenada; não misturar o modelo antigo e subscrições em produção.

### 4. Domínios e titularidade

- Consultar preço de registo e renovação no fornecedor antes de apresentar o suplemento.
- Não avançar se o preço real ou a moeda não puderem ser confirmados.
- Confirmar disponibilidade, extensão, preço de primeiro ano e renovação antes de criar a cobrança.
- Recolher e validar os dados do titular e NIF do cliente; o contacto titular/owner no registador tem de ser o cliente. A SiteFácil pode usar contactos administrativos/técnicos exigidos pelo registry, sem se tornar titular legal.
- Registar fornecedor, ID do domínio, preço real, moeda, datas de expiração/renovação e titularidade.
- Nunca declarar o domínio registado só porque a ordem foi aceite; aguardar confirmação do fornecedor e validar titularidade.
- Renovação anual: job idempotente verifica datas, custo, estado e autorização de cobrança; alertas e reconciliação quando o fornecedor falha. Não ativar renovação automática no fornecedor enquanto a autorização e o fluxo de cobrança não estiverem validados.

### 5. Alterações a meio do período

- Upgrade para domínio mais caro: cobrar apenas a diferença de custo anual, proporcional aos dias restantes do período, arredondada ao cêntimo e apresentada antes da confirmação.
- Downgrade: aplicar na próxima renovação; não emitir crédito automático a meio do período.
- Troca de domínio: verificar disponibilidade e custos antes de alterar DNS; manter o domínio anterior ativo até o novo estar registado, validado e com SSL operacional. A troca nunca deve deixar o site indisponível por defeito.
- O preço de alojamento/serviço mantém-se; apenas o custo diferencial do domínio muda.

### 6. Métricas

Registar e acompanhar: CAC, LTV, churn, conversão, ARPU, renovação do primeiro para o segundo ano, custo médio de domínio, margem bruta por cliente, taxa de falha de renovação, tempo entre início do setup e publicação, e percentagem de operações resolvidas sem intervenção humana.

### 7. Preparação para tiers futuros

Não implementar tiers agora. Modelar internamente o produto com um identificador de plano extensível, mas manter apenas um plano comercial ativo. Essencial/Profissional/Premium só entram após 50+ clientes validados e decisão explícita.

## Plano de implementação

1. Política e cálculos puros centralizados (este PR).
2. Migração de BD para price lock, histórico e reserva transacional dos 50 fundadores.
3. Migrar checkout e webhooks para subscrição Stripe, mantendo Test Mode.
4. Integrar preço real de registo/renovação de domínio e titularidade cliente.
5. Renovação, alertas, reconciliação e upgrades proporcionais.
6. Atualizar homepage, checkout, ajuda, termos e emails numa única alteração coordenada, depois de os cálculos de servidor e a BD estarem prontos.

## Limites atuais

- Nenhum cliente real; nenhum preço foi prometido ou bloqueado a clientes.
- Stripe permanece em Test Mode.
- Nenhum domínio real deve ser comprado ou registado por este trabalho.
- Esta política e os cálculos puros não ativam cobrança, registo de domínio nem DDL remoto.
