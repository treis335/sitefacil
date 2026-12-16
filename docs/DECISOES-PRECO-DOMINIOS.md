# Decisões comerciais — preços, domínios e renovação

**Estado:** regras de negócio aprovadas; implementação técnica em preparação.  
**Não confundir:** este documento não significa que os novos preços ou o registo de domínios já estejam ativos em produção.

## 1. Regras comerciais imutáveis

| Tipo de cliente | Primeiro ano | Renovação anual |
|---|---:|---:|
| Fundador — primeiros 50 clientes pagos | 99 € | 89 € |
| Regular — após as 50 vagas | 150 € | 89 € |
| Legado — cliente que já comprou sob a oferta anterior | preço já pago | 60 € |

- Os 50 lugares de fundador contam clientes pagantes únicos, não rascunhos nem sessões de checkout abandonadas.
- O preço de renovação é um atributo imutável do contrato do cliente. Alterar a tabela comercial só afeta contratos novos.
- Os clientes existentes que receberam a promessa de 60 €/ano mantêm os 60 €/ano.
- Não existe plano gratuito nem tiers Essencial/Profissional/Premium nesta fase.
- O preço público deve indicar claramente o primeiro ano e a renovação.

## 2. Arquitetura de faturação escolhida

**Manter, nesta fase, o Checkout Stripe anual de pagamento único** (mode=payment) para primeiro ano e renovações.

Motivos:
- O produto já tem histórico de compras, recuperação idempotente e checkout anual.
- O fluxo atual não força a recolha de um cartão para uma cobrança futura.
- Preserva flexibilidade para métodos de pagamento locais e reduz o risco de ativar cobranças recorrentes automáticas antes de testar consentimento, falhas, cancelamentos, impostos e suporte.

Automatização nesta fase:
- Avisos de renovação com antecedência.
- Preparação de uma compra de renovação com o preço bloqueado.
- Checkout seguro e idempotente.
- Atualização automática do alojamento após confirmação pelo webhook.
- Reconciliação e alertas de falhas.

**Não implementar já subscrições Stripe nem cobranças automáticas de cartão.** Reavaliar depois de a beta validar a taxa de renovação e de existir consentimento explícito e um fluxo completo de gestão/cancelamento de mandato.

## 3. Persistência do preço bloqueado

Criar uma tabela própria contratos_comerciais, uma linha por cliente, com pelo menos:
- cliente_id único, ligado a auth.users;
- tipo_cliente: legado, fundador ou regular;
- preco_primeiro_ano_cent;
- preco_renovacao_cent;
- teto_dominio_cent (1500);
- moeda (EUR);
- estado da reserva/contrato e timestamps;
- referências Stripe, quando existirem, sem guardar dados de cartão.

A tabela deve ter RLS ativa, sem escrita direta por clientes. Operações privilegiadas exclusivamente por RPCs server-side com validação do utilizador e transações.

### Atribuição founder sem corridas

- Uma RPC transacional reserva uma vaga sob lock global.
- Só conta contratos founder ativos e reservas ainda válidas.
- Reserva expira automaticamente se o checkout não for concluído no prazo definido.
- O webhook, depois de validar o pagamento, ativa o contrato e torna a vaga definitiva.
- A mesma conta nunca recebe um segundo contrato nem muda de founder para regular.
- A criação concorrente de vários sites pela mesma conta reutiliza o mesmo contrato.

### Migração dos clientes existentes

- Criar contratos legado para clientes com compra de site já paga antes da ativação.
- Preservar 60 €/ano nos contratos antigos que receberam essa condição.
- Compras pendentes já apresentadas ao cliente não devem ser reprecificadas silenciosamente.
- Antes de ativar, reconciliar compras pagas, compras pendentes e renovações existentes.
- Nunca inferir um contrato founder apenas pelo valor de 99 €: esse valor também foi o preço público antigo.

O valor final de cada compra continua a ser guardado em compras.valor_cent como snapshot contabilístico. O checkout nunca aceita montantes enviados pelo browser.

## 4. Domínio incluído e diferença premium

- Inclui um domínio standard com custo anual confirmado até 15 €.
- Se o preço de registo do primeiro ano exceder 15 €, cobrar apenas a diferença.
- Nas renovações, comparar o custo anual de renovação confirmado com o teto de 15 € e cobrar apenas a diferença.
- Não converter moedas com uma taxa inventada. Se o fornecedor não devolver cotação EUR confirmada, bloquear a compra e pedir confirmação.
- Apresentar antes do pagamento o domínio escolhido, preço do fornecedor, parcela incluída (15 €), diferença e preço de renovação confirmado.
- Abaixo de 15 €, não existe crédito nem desconto adicional.
- Para upgrade a meio do período, cobrar a diferença anual proporcional aos dias restantes, com cálculo em cêntimos e regras de arredondamento testadas.

## 5. Titularidade e registo

O titular legal deve ser o cliente, usando os dados fiscais e de contacto que o registry exigir. SiteFácil é apenas gestor técnico.

**Não ativar registo Live ainda.** A implementação atual só pesquisa .pt e .com; .com.pt e .eu não estão confirmados no adaptador atual. A criação de customer e os componentes de registo continuam limitados à sandbox/preparação. Antes de prometer domínios incluídos é obrigatório:
1. Confirmar extensões, preço de registo e renovação através da API do fornecedor.
2. Confirmar requisitos do registry por extensão, incluindo NIF e dados do titular.
3. Confirmar que o handle owner pertence ao cliente e que SiteFácil não fica como titular.
4. Implementar pagamento, registo idempotente, reconciliação, renovação, transferência e cancelamento.
5. Validar DNS, Vercel, SSL e monitorização em sandbox.
6. Só depois de aprovação explícita ativar operações Live.

A renovação automática no registrador não deve ser ligada sem consentimento claro e método de pagamento/mandato válido. Enquanto isso, automatizar avisos, tarefas e reconciliação, não cobranças ocultas.

## 6. Preparação para futuros tiers

Não criar agora planos comerciais nem limites de funcionalidades. Reservar apenas um campo opcional produto_codigo/versão no contrato para evolução futura. Não introduzir gating de funcionalidades até decisão posterior.

## 7. Métricas

Registar, sem dados pessoais desnecessários:
- CAC, LTV, churn mensal, conversão e ARPU;
- renovação do primeiro para o segundo ano;
- custo médio de registo e renovação de domínio;
- suplemento premium médio;
- tempo entre início do setup e publicação;
- vagas founder reservadas, convertidas e expiradas.

## 8. Sequência de implementação

1. Rever e aprovar a migração de contratos e a reconciliação dos clientes legados.
2. Implementar RPC atómica de atribuição founder e preço bloqueado.
3. Integrar preço do contrato no endpoint de criação de site e no checkout.
4. Integrar preço de renovação bloqueado no endpoint de renovação.
5. Atualizar homepage, checkout, conta, ajuda, termos e emails com o texto comercial final.
6. Integrar cotações do domínio e cálculo da diferença antes de ativar registo.
7. Testar concorrência, reservas expiradas, eventos repetidos e clientes legados.
8. Só depois de aprovação, aplicar migration no Supabase e ativar os novos preços.

## 9. Estado atual observado em 16-12-2026

- src/lib/config.ts ainda define 99 € no primeiro ano e 60 €/ano na renovação.
- O endpoint de criação de sites guarda esse preço na compra.
- O endpoint de renovação usa uma constante global de 60 €.
- O webhook já valida a assinatura com o corpo original e rejeita eventos Live enquanto a aplicação está em Test Mode.
- A pesquisa de domínios limita-se a .pt e .com e devolve preço de registo/renovação do fornecedor quando disponível.
- O registo de domínio não está pronto para operação Live.

Por isso, o novo modelo ainda não deve ser apresentado como ativo. O código de política pura e os seus testes servem de base; a ativação depende da persistência e integração descritas acima.


### Reconciliação read-only do Supabase — 16-12-2026

A leitura agregada da base ligada à aplicação encontrou:
- 9 compras de site pagas a 99 €, associadas a 1 cliente;
- 1 compra de site pendente a 99 €, associada a 1 cliente;
- 1 renovação paga a 60 €, associada a 1 cliente.

Isto confirma que o cliente já existente deve ficar no grupo legado, com renovação a 60 €. A compra pendente também deve manter o valor de 99 € que já estava registado. A migração deve criar um único contrato legado para esse cliente, sem o contar entre os 50 founders. A consulta foi exclusivamente de leitura; não foram alterados dados nem schema.
