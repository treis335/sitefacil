# SiteFácil — roadmap mestre

Atualizar em cada lote. Só marcar como concluído quando existir evidência verificável. A documentação separa estado do código, preparação e validação em ambiente real.

## Legenda

- **Implementado:** existe no código.
- **Preparado:** estrutura/documentação existe, mas integração ou operação ainda não foi validada.
- **Em curso:** auditoria ou implementação ativa.
- **Bloqueado:** depende de decisão, acesso, credencial, migração ou fornecedor.
- **Concluído:** critérios de aceitação verificados.

## Estado de alto nível

| ID | Área | Estado | Evidência / condição |
|---|---|---|---|
| SF-001 | Aplicação Next.js / Vercel | Implementado / em auditoria | App Router e CI no repositório; configuração externa e produção não auditadas nesta passagem |
| SF-002 | Supabase e modelo de dados | Implementado / em auditoria | Migrações versionadas; estado remoto deve ser confirmado pelo proprietário |
| SF-003 | Stripe e ciclo de pagamento | Em curso | Checkout e webhook existentes; riscos e plano de fiabilidade documentados |
| SF-004 | Criação de sites e modelos | Implementado / em auditoria | Rotas e componentes existentes; cobertura ponta a ponta incompleta |
| SF-005 | Publicação e resolução de sites | Implementado / em auditoria | Publicação no fluxo de pagamento; falta validar isolamento e ponta a ponta |
| SF-006 | Domínios — arquitetura DNA | Preparado | Transição e conformidade documentadas no PR #76; ainda sem integração DNA confirmada |
| SF-007 | DNA OTE | Bloqueado | Painel indicou IP seguro necessário antes de emitir credenciais |
| SF-008 | Gateway Hetzner | Planeado | Não contratar até OTE e aprovação explícita de custos |
| SF-009 | DNS e SSL automáticos | Preparado / por validar | Planeamento e diagnóstico existentes; escritas reais não ativadas |
| SF-010 | Renovações de domínios | Planeado | Requer fluxo de compra, renovação, reconciliação e OTE |
| SF-011 | Propostas e oportunidades | Implementado / em auditoria | APIs e modelos existentes; auditoria funcional integral pendente |
| SF-012 | Parceiros e atribuição | Implementado / em auditoria | Estruturas existentes; validar permissões e percurso completo |
| SF-013 | Aquisição externa | Preparado | Motor externo separado; origem, licença e contacto exigem validação |
| SF-014 | Segurança e privacidade | Em curso | Auditoria estática inicial com 10 pontos de atenção; falta revisão integral de rotas, RLS e testes |
| SF-015 | Documentação e método | Em curso | Arquitetura, guia, mapa, auditoria, plano Stripe, índice e histórico versionados no PR #78 |

## Próxima sequência de execução

### Fase A — documentação e orientação

- [x] Definir arquitetura alvo e limites de responsabilidade.
- [x] Criar guia operacional.
- [x] Criar roadmap central.
- [x] Atualizar README com navegação.
- [x] Preservar README anterior num arquivo histórico.
- [x] Criar mapa inicial da implementação real.
- [x] Documentar auditoria estática de segurança e fluxos.
- [x] Especificar plano técnico de fiabilidade Stripe.

### Fase B — auditoria do estado real

- [x] Mapear inicialmente auth, middleware, criação de sites, checkout, webhook, cron, integrações e rate limit.
- [x] Mapear fluxo de checkout e falhas assíncronas com ficheiros concretos.
- [ ] Inventariar todas as rotas, Server Actions e componentes.
- [ ] Inventariar tabelas, funções, RLS e dependências das migrações.
- [ ] Mapear geração, pré-visualização, edição e publicação de sites.
- [ ] Produzir matriz completa requisito → ficheiro → teste → estado.

### Fase C — fiabilidade Stripe (bloqueada para alterações de runtime até autorização)

- [x] Identificar risco de sessões duplicadas por concorrência (SF-AUD-001).
- [x] Identificar falha de recuperação após pagamento assíncrono (SF-AUD-002).
- [x] Identificar falta de política de reembolso (SF-AUD-003).
- [x] Identificar falta de fluxo de cumprimento de domínio (SF-AUD-004).
- [x] Identificar reforço necessário no login administrativo (SF-AUD-005).
- [x] Identificar quota de imagens não atómica (SF-AUD-006).
- [x] Identificar fallback de colunas que pode ocultar migrações (SF-AUD-007).
- [x] Identificar cobertura de testes insuficiente (SF-AUD-008).
- [x] Identificar eventos assíncronos antigos sem guarda por ID de sessão (SF-AUD-009).
- [x] Identificar ausência de validação transacional da Checkout Session associada (SF-AUD-010).
- [x] Especificar desenho e matriz de testes em `docs/PLANO-FIABILIDADE-STRIPE.md`.
- [ ] Fechar decisões sobre tentativas, sessões antigas pagas e reembolsos.
- [ ] Obter aprovação explícita para alterar checkout/webhook e SQL.
- [ ] Implementar reserva atómica e chave de idempotência por tentativa.
- [ ] Guardar e validar associação de cada evento à tentativa correta.
- [ ] Implementar recuperação da compra e UX de nova tentativa.
- [ ] Adicionar testes concorrentes e de eventos fora de ordem.
- [ ] Validar tudo no Stripe Test Mode e Supabase de desenvolvimento/staging.

### Fase D — domínios

- [ ] Confirmar API DNA associada à conta.
- [ ] Confirmar IP whitelist e acesso OTE.
- [ ] Implementar adaptador DNA isolado, mantendo Openprovider até concluir migração.
- [ ] Testar catálogo dinâmico, disponibilidade, preços e contactos.
- [ ] Testar titularidade, registo, idempotência e reconciliação.
- [ ] Preparar DNS, associação Vercel e TLS.
- [ ] Testar renovação e notificações.
- [ ] Aprovar checklist antes de qualquer operação Live.

### Fase E — lançamento

- [ ] Auditoria final de segurança e privacidade.
- [ ] Termos, política de privacidade, preços e informação de renovação.
- [ ] Verificar compatibilidade dos planos dos fornecedores com uso comercial.
- [ ] Testes ponta a ponta e plano de rollback.
- [ ] Aprovação explícita para produção.

## Bloqueios e limites conhecidos

1. **DNA API:** o painel observado exige IP seguro antes de emitir credenciais; não inserir credenciais em código/chat.
2. **Hetzner:** nenhum servidor foi contratado. Não criar recursos pagos até OTE e aprovação de custos.
3. **Vercel:** rever plano e termos comerciais antes de lançamento.
4. **Supabase:** não presumir execução de migrações pendentes; o proprietário confirma cada execução.
5. **Pagamentos:** não alterar checkout, webhook, política de reembolso ou esquema sem aprovação explícita.
6. **Produção:** não ativar registos reais de domínios, renovações ou alterações DNS sem autorização explícita.

## Registo de decisões

| Data | Decisão | Consequência |
|---|---|---|
| 2026-12-14 | DNA REST API é o fornecedor alvo | Não misturar com Atak Domain API |
| 2026-12-14 | Gateway Hetzner é apenas saída fixa para DNA | Sem custo até ser necessário |
| 2026-12-14 | Vercel mantém alojamento principal | Gateway não aloja a aplicação |
| 2026-12-14 | OTE antes de Live | Proibidas compras reais durante testes |
| 2026-12-14 | Cliente é titular legal do domínio | SiteFácil não se apresenta como proprietário |
| 2026-12-14 | Alterações financeiras e SQL exigem autorização explícita | Primeiro especificar e testar, depois pedir aprovação |

## Registo de trabalho

| Data | PR/branch | Âmbito | CI | Estado / próximo passo |
|---|---|---|---|---|
| 2026-12-14 | PR #76 — `docs/domainnameapi-compliance-prep` | Transição DNA e conformidade | Sucesso observado no commit `96d5635` | Aberto; aguarda revisão/merge |
| 2026-12-14 | PR #78 — `docs/manual-operacional-independente` | Arquitetura, guia, mapa, auditoria, plano Stripe e README | Sucesso no commit `df08dc4`; repetir CI após novos commits | Aberto; sem merge |\n| 2026-12-14 | PR #79 — `fix/stripe-checkout-reliability` | Idempotência, histórico de tentativas, webhooks e modo Stripe Test | CI completa com sucesso no commit `7bbdccc` | Aberto; migração não executada; aguarda validação Supabase/Stripe de teste |
