# Política comercial, preços e domínios

**Estado:** decisão de produto aprovada para preparação do lançamento. Ainda não existem clientes reais; os preços e fluxos atuais podem ser substituídos antes da abertura comercial.

## Regras comerciais

| Item | Regra |
|---|---:|
| Preço de tabela, primeiro ano | 150 € |
| Oferta fundador, primeiros 50 clientes pagos | 99 € |
| Renovação anual, todos os clientes | 89 € |
| Domínio standard, após ativação do registo próprio | até 15 €/ano |
| Domínio acima do teto | paga apenas a diferença |

Os lugares de fundador devem ser reservados de forma atómica e temporária; só passam a definitivos após confirmação do pagamento pelo webhook. Reservas expiradas são libertadas. O preço inicial e o preço de renovação ficam registados como snapshot no contrato e nas compras, não são recalculados a partir da tabela atual.

Não comunicar o serviço como gratuito. Não prometer qualquer domínio sem limite de custo. O domínio deve ser registado em nome legal do cliente, usando os dados e NIF fornecidos/validados pelo próprio; a SiteFácil atua apenas como gestora técnica.

> Domínio incluído. Standard até 15 €/ano. Se escolheres premium, pagas apenas a diferença.

## Decisões de arquitetura

### Fonte única de preços
- A política comercial é centralizada num módulo puro e tipado, em cêntimos.
- O servidor calcula sempre o preço; nunca aceita preço, categoria ou suplemento enviados pelo browser.
- Guardar em cada contrato/site: categoria founder ou regular, preço inicial cobrado, renovação anual bloqueada, moeda, data e versão da política.
- Guardar em cada compra um snapshot dos valores efetivamente cobrados.
- Metadata Stripe é informativa; a validação do total continua a comparar com os valores persistidos na BD.
- Não existe qualquer tabela de contratos de clientes reais a migrar. Os valores antigos do ambiente de desenvolvimento não são contratos comerciais.

### Reserva dos 50 lugares de fundador
Não usar um contador no frontend nem um COUNT fora de transação: checkouts concorrentes poderiam ultrapassar o limite. A implementação de produção deve usar 50 lugares persistentes na BD, reservados atomicamente por utilizador. A reserva tem prazo de expiração e é libertada quando o checkout expira ou é abandonado. O webhook ativa o contrato e torna a vaga definitiva. A mesma conta nunca consome duas vagas nem muda de founder para regular.

### Stripe e renovação anual
**Escolha para o primeiro lançamento:** manter pagamentos anuais únicos no Stripe Checkout, com renovação preparada automaticamente pela plataforma, em vez de cobrança recorrente automática de cartão.

O SiteFácil automatiza avisos de renovação com antecedência, criação/reserva da compra ao preço bloqueado no contrato, ligação direta para checkout seguro e idempotente, atualização do alojamento após confirmação pelo webhook, reconciliação e alertas de falha. Esta escolha preserva os métodos de pagamento de utilização única já preparados no produto e evita uma autorização recorrente inesperada. A cobrança por subscrição pode ser reavaliada depois da beta, com consentimento explícito, gestão do método de pagamento e cancelamento simples.

A verificação de assinatura do webhook é obrigatória e já existe no código: usa o corpo original, stripe-signature e STRIPE_WEBHOOK_SECRET. O modo Live continua bloqueado até à revisão e aprovação próprias.

### Domínio antes do checkout
A escolha do domínio deve ser um passo explícito depois da pré-visualização e antes do pagamento. A interface mostra disponibilidade real, preço de registo e preço de renovação anual, e calcula separadamente o suplemento do primeiro ano e o suplemento anual futuro, sempre acima dos 15 € incluídos. Se a renovação não tiver preço confirmado em EUR, o domínio não pode ser selecionado. Antes do checkout, o servidor repete a consulta e guarda a cotação com validade limitada.

O cliente confirma o nome legal do titular e o NIF antes de qualquer pedido de registo. O webhook confirmado inicia o pedido idempotente em nome do cliente; o site só apresenta o domínio como ativo depois de confirmar registo, DNS e SSL.

**Limite atual do fornecedor:** o adaptador integrado apenas pesquisa .pt e .com. Não apresentar .com.pt nem .eu como opções disponíveis para compra até existir suporte completo, preços confirmados e testes de registo/titularidade para essas extensões.

Não se deve vender nem cobrar um domínio até o fluxo Live de registo, titularidade e reconciliação estar validado. Enquanto estiver em preparação, a UI tem de dizer claramente que a compra de domínio ainda não está ativa; nunca simular uma confirmação real.

### Titularidade, renovação e alterações
- O cliente é sempre o titular/owner no registador; NIF e dados devem ser os do cliente.
- A SiteFácil pode ser contacto administrativo/técnico quando o registry o exigir, mas não titular legal.
- Registar fornecedor, ID do domínio, preço real, moeda, datas de expiração/renovação e referência do titular.
- Automatizar avisos, preparação de pagamento, reconciliação e atualização após confirmação no fornecedor.
- Upgrade: cobrar apenas o aumento de custo anual face ao domínio atual, proporcional aos dias restantes e arredondado ao cêntimo.
- Downgrade: agendar para a próxima renovação; não emitir crédito automático a meio do período.
- Troca: manter o domínio anterior ativo até o novo estar registado, validado e com SSL operacional.

### Centro de Ajuda
O Centro de Ajuda deve evoluir de FAQ para guias orientados a tarefas: criar/publicar, escolher domínio, custos e titularidade, renovar, editar, resolver erros de publicação, pagamentos, conta e integrações. Cada guia liga ao ecrã/ação correspondente e apresenta passos, pré-requisitos, o que acontece a seguir e resolução de problemas. Mostrar contexto relevante dentro do próprio fluxo antes de abrir um pedido de apoio.

### Tiers futuros e métricas
Não implementar tiers agora. Manter apenas um plano comercial ativo e deixar o identificador do plano preparado para expansão. Essencial/Profissional/Premium só entram após 50+ clientes validados e decisão explícita.

Acompanhar CAC, LTV, churn, conversão, ARPU, renovação ano 1 → ano 2, custo médio de domínio, margem bruta por cliente, falhas de renovação, tempo setup → publicação e percentagem de operações resolvidas sem intervenção humana.

## Fases de implementação
1. Política e cálculos puros centralizados.
2. Passo de escolha do domínio e cotação real, em modo de preparação sem comprar/registar.
3. Migração da BD para price lock, reservas dos fundadores e histórico de preços.
4. Integrar preços de servidor no checkout e renovação.
5. Validar registo Live e titularidade antes de cobrar por este serviço.
6. Automatizar avisos, pagamentos de renovação, DNS, SSL, reconciliação e atualização da Ajuda.
7. Rever ativação comercial e Stripe Live por checklist; nenhuma ativação decorre automaticamente deste trabalho.

## Limites atuais
- Nenhum cliente real; nenhum preço foi prometido ou bloqueado a clientes.
- Stripe permanece em Test Mode.
- Nenhum domínio real deve ser comprado ou registado por este trabalho.
- Não aplicar DDL remoto sem aprovação explícita e plano de verificação.
- Não implementar tiers nesta fase.