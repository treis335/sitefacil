# SiteFácil — mapa da implementação

> Auditoria estática inicial do repositório. Este documento regista apenas caminhos e comportamentos confirmados por leitura de ficheiros. Não substitui testes funcionais, inspeção de produção, verificação do Supabase ou auditoria de todas as rotas. Atualizar este mapa sempre que os módulos mudarem.

## 1. Resumo técnico confirmado

| Camada | Implementação observada | Estado |
|---|---|---|
| Aplicação | Next.js 15 App Router, TypeScript, React 18 | Implementado no repositório |
| Hosting | Vercel | Configuração/deploy externos não auditados nesta passagem |
| Auth | Supabase Auth com `@supabase/ssr` | Código existente; permissões por rota ainda exigem auditoria |
| Dados | Supabase PostgreSQL e Storage | Migrações versionadas; estado remoto não inferido |
| Pagamentos | Stripe Checkout + webhook Node.js | Código existente; testes ponta a ponta não executados nesta auditoria |
| Email | Integração Resend documentada e chamada no fluxo de pagamento | Configuração externa não verificada |
| Domínios | Adaptadores e módulos Openprovider existentes | Implementação existente; não equivale à transição DNA |
| DNA | Documentação de conformidade e plano OTE no PR #76 | Preparação documental; adaptador DNA não confirmado |
| Aquisição | API de integrações para propostas e oportunidades | Documentada; origem dos dados e contacto comercial têm limites próprios |

## 2. Pontos de entrada e segurança

| Ficheiro | Responsabilidade confirmada |
|---|---|
| `src/middleware.ts` | Reescrita de subdomínios para `/s/[slug]`, renovação de sessão em zonas de conta e cabeçalhos privados para propostas |
| `src/lib/auth.ts` | Cliente Supabase de sessão, leitura do utilizador autenticado, papel e validação de origem |
| `src/lib/pagamentos.ts` | Cumprimento idempotente de compras via RPC, estados de pagamento e emails |
| `src/app/api/stripe/webhook/route.ts` | Verificação da assinatura Stripe e encaminhamento de eventos de checkout, pagamentos assíncronos, expiração e reembolso |
| `.github/workflows/ci.yml` | CI em PR para main e push em main/production/final-readiness |

**Nota de autorização:** o middleware renova a sessão, mas não substitui a autorização. Cada API/Server Action deve validar utilizador, papel, propriedade do recurso e origem conforme o caso. A revisão endpoint a endpoint ainda está pendente.

## 3. APIs identificadas na documentação/código

| Endpoint | Função | Evidência / estado |
|---|---|---|
| `POST /api/stripe/webhook` | Confirma eventos Stripe assinados e chama as rotinas de pagamento | Código lido em `src/app/api/stripe/webhook/route.ts` |
| `POST /api/v1/propostas` | Cria demonstração privada através de integração autorizada | Implementação em `src/app/api/v1/propostas/route.ts`; autenticação por hash, scope, limite agregado e logs; contrato estático coberto por `tests/apiIntegracoesContract.test.mjs` |
| `POST /api/v1/oportunidades` | Regista oportunidade com origem declarada e permissões de integração | Implementação em `src/app/api/v1/oportunidades/route.ts`; autenticação por hash, scope, limite agregado, validação de origem e duplicados; contrato estático coberto por `tests/apiIntegracoesContract.test.mjs` |
| `GET /api/v1/propostas/[id]` | Consulta o estado de uma demonstração criada pela própria integração | Scope `propostas:read`, propriedade por `integracao_id`, rate limit, logs e resposta sem dados pessoais; teste em `tests/apiIntegracoesRead.test.mjs` |
| `GET /api/v1/oportunidades/[id]` | Consulta o estado de uma oportunidade criada pela própria integração e da demonstração associada | Scope `prospeccao:read`, propriedade por `origem_integracao_id` e `integracao_id`, resposta mínima sem contactos; teste em `tests/apiIntegracoesRead.test.mjs` |
| `POST /api/dominios/disponibilidade` | Consulta disponibilidade de domínios com sessão e rate limit | Documentado em `docs/DOMINIOS.md`; fornecedor atual a reconciliar |
| `GET /api/dominios/[id]/diagnostico` | Diagnóstico DNS/Vercel exclusivamente de leitura | Documentado em `docs/DOMINIOS.md` |

A lista não é exaustiva. Não acrescentar endpoints ao mapa sem confirmar o respetivo ficheiro `route.ts` ou Server Action.

## 4. Pagamentos — fluxo confirmado

1. O webhook exige `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` e cabeçalho `stripe-signature`.
2. Usa o corpo HTTP original para validar a assinatura Stripe.
3. Trata `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` e `charge.refunded`.
4. A função `cumprirSessao` exige `payment_status === "paid"` e `metadata.compra_id`.
5. O cumprimento é delegado para a RPC Supabase `cumprir_compra`, que é descrita no código como transacional/idempotente.
6. Emails de confirmação são tentados depois do cumprimento e não devem reverter o pagamento se falharem.

**Ainda por verificar:** todos os caminhos de criação de checkout/renovação, correspondência de valores e moeda, reembolsos parciais, replay de eventos, RLS da função SQL, testes reais Stripe e reconciliação de eventos em falta.

## 5. Domínios — divergência que exige atenção

- O código existente inclui adaptadores Openprovider e módulos de planeamento/diagnóstico DNS.
- A documentação antiga `docs/DOMINIOS.md` ainda contém instruções Openprovider e descrições que podem não corresponder à decisão atual.
- A decisão mais recente é preparar DNA REST API, separada da Atak Domain API; ver PR #76 e os documentos de conformidade/OTE.
- A alteração documental não prova que o código Openprovider foi substituído, nem que DNA está ligada.
- Não remover Openprovider até mapear dependências, tabelas, rotas, testes e eventual migração.
- Não contratar gateway, inserir credenciais ou executar operações Live nesta fase.

## 6. Testes e CI

O `package.json` declara:
- `npm run build`
- `npm run audit:templates`
- `npm run test:domains`

O script `test:domains` executa testes Node para planeamento DNS, alterações DNS, módulos Openprovider, dados do titular, subdomínios, referências de parceiros, propostas e tokens de integração.

A CI em `.github/workflows/ci.yml` usa Node 22 e executa:
1. `npm ci`
2. `npm audit --audit-level=high`
3. `npm run audit:templates`
4. `npm run test:domains`
5. `npm run build`

**Resultado desta auditoria:** a configuração foi lida; não foram executados localmente os comandos. O estado de cada execução CI deve ser consultado no commit/PR respetivo.

## 7. Base de dados e migrações

- As migrações vivem em `supabase/migrations/`.
- O código depende de tabelas e funções Supabase, incluindo `sites`, `compras`, `sites_donos`, `perfis` e RPC `cumprir_compra`.
- Há migrações para domínios, operações idempotentes, propostas, integrações e prospeção.
- A migração `20261216130854_api_integracoes_consulta` foi aplicada ao projeto Supabase associado e a coluna `propostas_sites.integracao_id`, o índice e a constraint de scopes foram verificados.
- A aplicação desta migração não altera dados existentes; a nova coluna é nullable e as propostas antigas mantêm-se sem integração associada.
- Antes de propor SQL, verificar migrações anteriores, constraints, funções, grants e RLS.

**Auditoria pendente:** inventário integral de tabelas, colunas, políticas RLS, triggers, funções, buckets e dependências entre migrações.

## 8. Lacunas e próximos passos da auditoria

| Prioridade | Trabalho | Critério de conclusão |
|---|---|---|
| P0 | Inventariar todas as rotas e Server Actions | Lista ligada a ficheiros, autenticação, autorização, dados e testes |
| P0 | Rever autorização e RLS | Matriz de papéis/proprietários por operação, sem acesso cruzado |
| P1 | Mapear checkout, renovação, reembolso e cron | Fluxogramas ligados a ficheiros e testes |
| P1 | Inventariar schema e migrações | Tabelas, funções, políticas e estado de execução conhecido |
| P1 | Reconciliar Openprovider vs DNA | Plano de migração sem remover código reutilizável prematuramente |
| P2 | Mapear templates, editor, preview e publicação | Percurso do cliente ligado a componentes e APIs |
| P2 | Testes de ponta a ponta e observabilidade | Evidência reproduzível por fluxo crítico |

## 9. Regra de atualização

Em cada PR que altere comportamento:
- atualizar a tabela de ficheiros/rotas afetados;
- indicar os testes executados e respetivo resultado;
- registar migrações necessárias e aguardar confirmação do proprietário;
- atualizar arquitetura e roadmap quando o fluxo ou estado mudar;
- manter separados os estados **implementado**, **preparado**, **planeado**, **bloqueado** e **verificado**.


## 10. Centro de operações do administrador

- `src/app/admin/operacoes/page.tsx` apresenta verificações de configuração e disponibilidade dos serviços essenciais.
- `src/lib/operacoesAdmin.ts` verifica a ligação Supabase com uma consulta de leitura e a presença/configuração de Stripe, webhook, Resend e CRON_SECRET.
- A página é protegida por `exigirAdmin()` e não expõe valores de variáveis, tokens ou chaves.
- A verificação Stripe identifica explicitamente o modo de testes e não inicia pagamentos.
- A presença de `CRON_SECRET` é apenas uma verificação de configuração: não prova o sucesso da última execução. O histórico persistente de execuções exige uma solução própria e uma decisão sobre armazenamento.
- Teste de contrato: `tests/adminOperationsHealth.test.mjs`.
