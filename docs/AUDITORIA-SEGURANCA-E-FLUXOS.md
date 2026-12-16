# Auditoria técnica — segurança e fluxos críticos

> Revisão estática inicial do código na `main`, efetuada em 2026-12-14, com atualização após o PR #79 e inspeção da Vercel. Os pontos SF-AUD-001/002/009/010 descrevem a linha de base anterior ao PR #79 e foram tratados na implementação integrada; continuam a exigir validação funcional. A inspeção Vercel confirmou um deployment READY e não encontrou erros/warnings nos logs consultáveis dos últimos 30 minutos. Esta revisão não é um teste de penetração nem prova de ausência de falhas.

## 1. Âmbito e evidência consultada

Ficheiros revistos:

- `src/lib/auth.ts`, `src/middleware.ts`, `src/lib/admin.ts`, `src/app/admin/acoes.ts`
- `src/lib/db.ts`, `src/lib/rateLimit.ts`, `src/lib/checkout.ts`, `src/lib/pagamentos.ts`
- `src/app/api/sites/route.ts`, `src/app/api/stripe/checkout/route.ts`, `src/app/api/stripe/renovar/route.ts`, `src/app/api/stripe/webhook/route.ts`
- `src/app/api/conta/imagem/route.ts`, `src/app/api/propostas/route.ts`, `src/app/api/v1/propostas/route.ts`, `src/app/api/v1/oportunidades/route.ts`
- `src/app/api/cron/diario/route.ts`, `src/lib/rascunhos.ts`
- `supabase/migrations/20261209000000_contas.sql`, `20261210000000_compras.sql`, `20261214000000_stripe.sql`, `20261216000000_producao_seguranca.sql`
- `package.json`, `.github/workflows/ci.yml`

## 2. Fluxos confirmados

### 2.1 Sessão e autorização

1. `utilizador()` lê a sessão Supabase e extrai o identificador do token apenas para localizar o perfil.
2. Confirma a sessão no servidor com `auth.getUser()` e exige que o identificador confirmado corresponda ao identificador extraído.
3. Lê o perfil `perfis`; o papel não é editável pelo próprio utilizador nas políticas/migrações observadas.
4. As páginas de conta renovam cookies no middleware, mas a autorização efetiva tem de continuar a ser aplicada por cada página, API ou Server Action.
5. `origemValida()` exige cabeçalho Origin e correspondência com o host do pedido nas rotas que o chamam.

**Conclusão:** a leitura do JWT não é usada isoladamente para autenticar; a confirmação final é feita pelo Supabase. O middleware não deve ser tratado como substituto da autorização por recurso.

### 2.2 Criação de site

`POST /api/sites`:
- exige origem válida, rate limit e utilizador autenticado;
- exige pagamentos configurados ou o modo simulado explicitamente configurado;
- valida os dados do negócio, termos aceites e pedido de início imediato;
- calcula a referência de parceiro no servidor e só a considera após consentimento;
- cria site pendente, associa dono e cria compra pendente;
- tenta desfazer o rascunho se a criação das relações falhar.

O site pendente não é público. A publicação normal ocorre após confirmação do pagamento no webhook. A administração também dispõe de uma ação explícita para alterar o estado de um site; por isso, a publicação não é tecnicamente exclusiva do webhook.

### 2.3 Pagamento e renovação

- O checkout recebe o identificador do site; procura a compra pendente associada ao utilizador autenticado.
- `sessaoParaCompra()` volta a confirmar que a compra pertence ao utilizador, lê o preço da base de dados e não aceita o montante enviado pelo browser.
- O webhook valida a assinatura Stripe sobre o corpo original.
- A função SQL `cumprir_compra` bloqueia a compra com `FOR UPDATE`, valida montante/moeda e trata a confirmação numa transação.
- O índice único sobre `compras.referencia` impede reutilização da mesma referência de pagamento.
- A renovação soma 12 meses à data mais tardia entre agora e a data de renovação existente.

**Limite importante:** a confirmação de pagamento está melhor protegida do que o início de checkout; ver pontos de atenção na secção 4.

### 2.4 Imagens

A rota exige origem válida, sessão, rate limit, associação do site ao utilizador, limite de 1,5 MB e validação da assinatura binária do formato. O upload usa a chave de serviço depois de confirmar a propriedade com a sessão do utilizador.

### 2.5 Propostas e oportunidades

- Propostas manuais: apenas parceiro/admin autenticado.
- Propostas por API: token individual, hash SHA-256, integração ativa, scope explícito e limite agregado por integração.
- Oportunidades: scope `prospeccao:create`, fonte e licença declaradas, confirmação de ausência de website, verificação de duplicados e bloqueio de origens Google Maps conhecidas.
- A API não envia mensagens nem autoriza contacto comercial.
- Cron diário: exige `Authorization: Bearer CRON_SECRET` e executa as tarefas isoladas com `Promise.allSettled`.

### 2.6 Rate limit

O limitador é partilhado entre instâncias serverless através da função SQL `rate_limit_allow`. A tabela fica no schema privado, sem acesso direto dos papéis públicos, e a função só é executável por `service_role`. Se o serviço falhar, as rotas que usam o limitador recusam a operação.

## 3. Proteções observadas

| Área | Proteção observada |
|---|---|
| Autenticação | Supabase `getUser()` confirmado no servidor |
| Perfil/papel | RLS de leitura do próprio perfil; escrita de papel reservada ao servidor |
| Sites | Estados pendente/publicado/suspenso e políticas RLS de leitura |
| Compras | RLS para o próprio dono; escrita administrativa no servidor |
| Checkout | Preço e titularidade obtidos na base de dados |
| Webhook | Assinatura Stripe validada sobre corpo original |
| Cumprimento | Transação SQL, bloqueio da compra, validação de valor/moeda e referência única |
| API de integração | Hash de token, scopes, revogação e quota por integração |
| Cron | Segredo bearer obrigatório |
| Imagens | Verificação de dono, tamanho e assinatura do ficheiro |
| CI | Instalação, auditoria npm, auditoria de templates, testes de domínio e build |

## 4. Pontos de atenção a resolver antes de produção

Os pontos abaixo são resultados de revisão estática. Não alterar pagamentos, autenticação ou SQL sem aprovação explícita do proprietário.

### SF-AUD-001 — Checkout concorrente pode criar sessões Stripe duplicadas

**Evidência:** `src/lib/checkout.ts` reutiliza uma sessão aberta se a encontrar, mas a criação de uma sessão nova não apresenta uma chave de idempotência Stripe. Duas chamadas simultâneas podem passar a verificação antes de qualquer uma guardar `stripe_session_id`. O erro ao guardar o ID é apenas registado e a URL é devolvida.

**Risco:** mais do que uma sessão válida para a mesma compra e dificuldade de reconciliação.

**Ação proposta:** desenhar idempotência de criação de sessão por compra/tentativa, serialização no servidor e recuperação quando o Stripe cria a sessão mas a persistência falha. Não aplicar uma chave fixa sem estratégia para sessões expiradas.

**Prioridade:** P1 — antes de produção comercial.

### SF-AUD-002 — Pagamento assíncrono falhado não parece permitir nova tentativa na compra atual

**Evidência:** `falharSessao()` muda a compra de `pendente` para `falhado`. A rota `/api/stripe/checkout` só procura compras com `estado = pendente`. A página `src/app/conta/sites/[id]/page.tsx` apresenta o botão quando o site está pendente, independentemente do estado da compra. O componente `BotaoPagar` chama a API, que só procura compras `pendente`.

**Risco:** após falha assíncrona (por exemplo, Multibanco), o cliente pode ver o botão mas a API não encontra a compra pendente.

**Ação proposta:** decidir e implementar um fluxo explícito de nova tentativa: reabrir a compra falhada de forma segura ou criar nova compra, preservando histórico e impedindo duas sessões cobradas. Acrescentar teste de regressão.

**Prioridade:** P1 — corrigir antes de ativar métodos assíncronos.

### SF-AUD-003 — Reembolso total altera o estado da compra, mas não o estado do site

**Evidência:** `reembolsar()` marca a compra como `reembolsado`; não suspende o site nem altera o período de alojamento. Reembolsos parciais não alteram o estado.

**Risco/decisão:** o serviço pode continuar ativo após reembolso total. Pode ser a política comercial pretendida, mas não está expressa no fluxo técnico auditado.

**Ação proposta:** decisão de produto/contabilidade sobre efeitos de reembolso total e parcial; depois implementar uma política consistente e auditável, com exceções para suporte/disputas.

**Prioridade:** P1 — decisão necessária antes de produção.

### SF-AUD-004 — Compras sem site não têm fluxo de cumprimento de domínio

**Evidência:** a função SQL atual marca a compra como paga e depois devolve `pago_sem_site` quando `site_id` é nulo. O fluxo Stripe atual é orientado a sites/renovações.

**Risco:** não se pode ligar compras de domínios a este webhook sem um ramo de cumprimento específico; caso contrário, pode haver pagamento registado sem registo do domínio.

**Ação proposta:** antes de ativar checkout de domínio, criar um fluxo próprio de cumprimento e reconciliação, com idempotência e estado de operação. Não ativar compras reais.

**Prioridade:** P0 para a futura integração de domínios; não bloqueia o checkout atual de sites.

### SF-AUD-005 — Login administrativo por palavra-passe

**Estado: mitigado em código; validação operacional e MFA ainda pendentes.**

**Evidência:** `entrar()` cria um pedido a partir dos cabeçalhos do servidor e chama `verificarLimiteLoginAdmin()` antes de validar a palavra-passe. A política aplica 8 tentativas por IP em 15 minutos através do rate limit partilhado em Postgres. Se o limitador estiver indisponível, a autenticação falha em modo fechado. Mantém também um atraso de um segundo após palavra-passe incorreta. A política está coberta por `tests/adminLoginPolicy.test.mjs` e incluída na suite CI.

**Risco residual:** confirmar em ambiente real a origem dos cabeçalhos IP confiáveis, alertas de abuso e MFA/segurança da conta administrativa. O teste unitário não prova a quota no Supabase remoto.

**Ação proposta:** validar a quota partilhada e a configuração de MFA antes do lançamento comercial.

**Prioridade residual:** P2.

### SF-AUD-006 — Limite de imagens é verificado antes do upload, não de forma atómica

**Evidência:** a rota lista os ficheiros existentes, compara com o limite de 30 e só depois faz upload. Pedidos concorrentes podem observar a mesma contagem.

**Risco:** em concorrência, o limite pode ser ultrapassado.

**Implementação preparada no PR de quota atómica:** reserva temporária por site via RPC, advisory lock transacional, contagem de objetos existentes no bucket e reservas em curso. A rota liberta a reserva após o upload/falha; reservas abandonadas expiram em 20 minutos. Mantém validação de conteúdo binário, tamanho, origem e titularidade.

**Estado:** código e migration versionados no PR; migration ainda não aplicada no Supabase. Testes estáticos não substituem teste integrado com uploads concorrentes e remoção de imagens.

**Prioridade:** P2 — mitigação preparada; ativação remota e teste integrado pendentes.

### SF-AUD-007 — Fallback de colunas ausentes pode ocultar migrações incompletas

**Estado: corrigido e integrado no PR #82; CI do PR e da main aprovadas.**

**Evidência anterior:** `db.gravar()` tentava novamente removendo do payload colunas referidas na mensagem de erro, exceto `slug`.

**Alteração:** a escrita agora faz uma única tentativa com o payload integral e propaga o erro original do Supabase. Nenhum campo é descartado silenciosamente. Foram adicionados testes para confirmar que não há retry nem mutação do payload.

**Validação:** PR #82 integrado; CI do PR e CI da `main` concluíram com sucesso; deployment Vercel do commit `2375479` está READY. Não foi feita alteração ao schema ou a dados existentes e não foi executada uma operação de escrita real no Supabase para simular schema drift.

**Prioridade:** P2 — corrigido no código; validação operacional real pendente.

### SF-AUD-008 — Cobertura automatizada não acompanha ainda todos os fluxos críticos

**Evidência:** `package.json` e CI mostram auditoria npm, auditoria de templates, testes de módulos de domínio e build. Não foi identificado um conjunto equivalente de testes automatizados para concorrência Stripe, reembolsos, autenticação/RLS, Server Actions admin ou ciclo completo de criação/publicação.

**Ação proposta:** acrescentar testes unitários e de integração com serviços simulados; depois testes ponta a ponta num ambiente de staging. Nunca usar compras reais para testes.

**Prioridade:** P1.

### SF-AUD-009 — Eventos assíncronos antigos podem alterar uma tentativa mais recente

**Evidência:** `falharSessao()` e `sessaoAguardaPagamento()` filtram pela compra e pelo estado, mas não pelo `stripe_session_id`. Se uma nova sessão for criada, um evento atrasado da sessão anterior ainda pode marcar a compra como falhada ou alterar o prazo.

**Risco:** estado da compra pode divergir da sessão atual e bloquear ou confundir uma nova tentativa.

**Ação proposta:** condicionar transições técnicas ao ID da sessão que originou o evento. Eventos de pagamento confirmado de sessões antigas exigem reconciliação segura: nunca descartar um pagamento efetivamente recebido nem cumprir duas vezes.

**Prioridade:** P1.

### SF-AUD-010 — Cumprimento não valida a Checkout Session associada à compra

**Evidência:** `cumprirSessao()` passa à RPC o ID da compra, PaymentIntent, método, valor e moeda, mas não passa o ID da Checkout Session. A RPC `cumprir_compra` não compara a sessão recebida com uma tentativa persistida.

**Risco:** a ligação explícita entre a Checkout Session do evento e a tentativa da compra não é validada na transação. O estado pago continua protegido por valor/moeda e bloqueio da compra, mas falta prova transacional da tentativa que originou o evento.

**Ação proposta:** desenhar uma tabela/versão de tentativas e validar a associação na transação, incluindo estratégia para eventos fora de ordem e sessões antigas que tenham sido efetivamente pagas.

**Prioridade:** P1.

## 5. Atualização após PR #79 — 2026-12-14

| Finding | Estado atual | Evidência / limite |
|---|---|---|
| SF-AUD-001 — sessões duplicadas | Tratado no código | Reserva SQL serializada, chave Stripe idempotente por tentativa e snapshot imutável de parâmetros. Falta teste integrado de concorrência. |
| SF-AUD-002 — nova tentativa após falha | Tratado no código | Compra falhada pode ser recuperada preservando o histórico de tentativas. Falta validar UX e percurso ponta a ponta. |
| SF-AUD-009 — eventos antigos | Tratado no código | RPC de transição valida `stripe_session_id` e impede regressões de estado. Falta teste de eventos reais fora de ordem. |
| SF-AUD-010 — sessão não validada no cumprimento | Tratado no código e SQL | RPC de seis argumentos valida a sessão persistida na compra; a função antiga de cinco argumentos tem execução revogada. Migration aplicada segundo confirmação do proprietário. |

**Estado operacional observado:** PR #79 está integrado; migration `20261227000000_checkout_tentativas.sql` confirmada como aplicada pelo proprietário; CI do commit final `7bec0cf` passou; deployment Vercel do mesmo commit está READY. Não foram efetuados pagamentos nem chamadas de teste integradas a Stripe/Supabase nesta inspeção.

**Erros históricos Vercel:** a agregação de 7 dias inclui erros em deployments anteriores (RLS, schema cache, Managed Payments/tax code, divergência de valor e falhas de rede). Não devem ser tratados como erros atuais sem correlação com o deployment e uma reprodução. O código atual contém tax code, mas a correção precisa de teste em Stripe Test Mode.

## 6. Sequência recomendada

1. Resolver SF-AUD-001, SF-AUD-002, SF-AUD-009 e SF-AUD-010 em conjunto, com reserva atómica, idempotência e testes de eventos fora de ordem.
2. Decidir a política SF-AUD-003 para reembolsos.
3. Validar operacionalmente o rate limit administrativo e confirmar MFA (SF-AUD-005 mitigado em código).
4. Criar testes automatizados para autorização/RLS, checkout, webhook, cron e publicação.
5. Só depois abrir a fase de implementação de compras de domínios (SF-AUD-004).
6. Resolver as melhorias de quota de imagens e deteção de migrações incompletas.

## 7. Limites desta auditoria

- Não foi feita leitura exaustiva de todas as rotas, Server Actions, componentes, políticas RLS ou migrações.
- Não se consultou o estado real do projeto Supabase; nenhuma migração é considerada executada por existir no Git.
- Não se verificaram variáveis Vercel, configurações Stripe, eventos configurados, crons ativos, emails entregues ou DNS.
- Não foram executados testes locais, testes visuais, testes de penetração ou pagamentos de teste.
- Nenhuma alteração de runtime, pagamento, autenticação ou base de dados foi feita nesta auditoria.

## 8. Auditoria operacional read-only — Supabase e Stripe — 2026-12-15

Esta secção regista apenas o que foi observado diretamente através das ligações autorizadas. Não foram executadas operações de escrita, RPCs mutáveis, migrações, pagamentos, reembolsos ou alterações de configuração.

### 8.1 Supabase — estrutura e permissões

- Projeto ligado acessível; PostgreSQL 17 e estado de saúde reportado como saudável.
- A tabela `public.checkout_tentativas` existe com as colunas previstas na migration `20261227000000_checkout_tentativas.sql`, incluindo `chave_idempotencia`, `stripe_session_id` e `parametros`.
- As RPCs de checkout observadas incluem `reservar_checkout`, `obter_ou_criar_compra_renovacao`, `parametros_checkout`, `associar_checkout_sessao`, `atualizar_checkout_estado` e `cumprir_compra` com assinatura de seis argumentos.
- `checkout_tentativas` tem RLS ativo; `anon` e `authenticated` não têm privilégios diretos de leitura/escrita, enquanto `service_role` tem leitura.
- A tabela `private.rate_limits` foi encontrada. A inspeção de grants indica ausência de acesso direto por `anon` e `authenticated`.
- A consulta de inventário não encontrou tabela de histórico `supabase_migrations.schema_migrations` acessível e o conector não apresentou histórico de migrations. Isto não prova que todas as migrations estão ausentes nem que o schema está errado; significa que não há neste momento um registo remoto verificável para reconciliar automaticamente.
- O analisador Supabase assinalou funções `SECURITY DEFINER` com execução por papéis autenticados, uma função sem `search_path` fixo e avisos de desempenho em políticas RLS. Os detalhes e o contexto de invocação têm de ser revistos antes de alterar grants ou políticas.
- Algumas tabelas públicas apresentam grants SQL amplos a `anon` e `authenticated`; a segurança efetiva depende também de RLS e de cada política. Não assumir que os grants isolados representam exposição de linhas. Exige revisão por tabela/política, sobretudo para perfis, compras, emails e registo administrativo.
- Não foram consultados nem exportados dados pessoais de clientes.

### 8.2 Stripe — configuração de testes

- Conta Stripe acessível em contexto de teste (`livemode=false`).
- Foi encontrado um endpoint webhook de teste associado ao caminho `/api/stripe/webhook`.
- Os eventos configurados incluem `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` e `charge.refunded`, tratados pelo webhook atual.
- Não foram encontrados produtos nem preços pré-criados. Isto é compatível com o código atual, que constrói `price_data` dinamicamente na Checkout Session.
- O código das rotas checkout/renovação e webhook rejeita a configuração Live e aceita apenas eventos de teste.
- Não foi criado qualquer checkout, PaymentIntent, pagamento, reembolso ou evento de teste. A configuração encontrada não substitui um teste ponta a ponta.

### 8.3 Ações de seguimento

1. Obter uma forma fiável de listar/exportar migrations aplicadas e comparar com os ficheiros versionados, sem executar migrations automaticamente.
2. Inspecionar a definição completa e os grants das funções `SECURITY DEFINER` sinalizadas; confirmar se a invocação por `authenticated` é intencional e se o `search_path` é fixo.
3. Rever cada política RLS assinalada pelo analisador, verificando `auth.uid()`, subqueries, índices e plano de execução. Só propor alterações após confirmar os caminhos reais usados pela app.
4. Preparar um conjunto isolado de testes Stripe Test Mode para criação, repetição, expiração, falha assíncrona, sucesso assíncrono e reembolso; não executar sem verificar primeiro que os dados são descartáveis.
5. Manter Live, alterações de schema, DML e mudanças de permissões bloqueados até existir plano de execução e validação.

### 8.4 Limites

- A inspeção foi read-only e parcial; não constitui auditoria de penetração.
- Não foi possível confirmar a lista completa de migrations aplicadas no remoto.
- Não foi testada a integração entre Vercel, Supabase e Stripe através de uma compra real de teste.
- Não foram alterados dados, schema, RLS, funções, grants, webhooks ou produtos.

### 8.5 Esclarecimento sobre funções e grants

A inspeção direta de `pg_proc` e `has_function_privilege` refinou os avisos do analisador:

- As funções `SECURITY DEFINER` de checkout, domínio e rate limit consultadas têm `search_path` fixo e execução apenas por `service_role`.
- `novo_perfil()` aparece com execução concedida a `anon` e `authenticated`, mas é uma função trigger (`RETURNS trigger`); não é uma RPC invocável diretamente como função normal. O trigger apenas cria o perfil associado ao novo utilizador.
- `reivindicar_sites()` é uma RPC `SECURITY DEFINER` executável por `authenticated`. A implementação usa `auth.uid()` e o email do JWT para associar registos ainda sem dono cujo email coincide. É um fluxo sensível de recuperação/associação de conta e deve ser testado com email confirmado, colisões, alteração de email e utilizadores sem email verificado antes do lançamento.
- A assinatura antiga de cinco argumentos de `cumprir_compra` não tem execução concedida a `anon`, `authenticated` ou `service_role`; a assinatura atual de seis argumentos é executável apenas por `service_role`.
- A única função encontrada sem configuração explícita de `search_path` foi `dominios_atualizar_data()`, uma trigger `SECURITY INVOKER` que apenas atribui `now()` a `NEW.atualizado_em`. Não é `SECURITY DEFINER` e não faz referências a objetos por nome; o aviso é de hardening, não evidência de escalada de privilégios.
- Na tabela `perfis`, o papel `authenticated` tem privilégio UPDATE apenas na coluna `nome`; não tem UPDATE na coluna `papel`. Embora existam grants INSERT de coluna, as políticas RLS atuais não concedem INSERT a `anon`/`authenticated`.
- As políticas RLS observadas para `perfis`, `compras`, `sites`, `sites_donos` e `pedidos_alteracao` condicionam acesso por `auth.uid()` ou por estado publicado. As políticas com role `public` não revelam, por si só, linhas a sessões anónimas porque `auth.uid()` é null; a política de sites publicados é intencionalmente pública.

Conclusão: não foi encontrada nesta verificação uma prova de que um utilizador autenticado possa promover o próprio papel para admin. O fluxo `reivindicar_sites()` permanece uma superfície que merece teste específico; não alterar grants ou políticas sem reproduzir primeiro o percurso e verificar as regras de confirmação de email.


### 8.6 Mitigação preparada — reclamação de sites por email

A função atual `public.reivindicar_sites()` compara o email do JWT com `sites_donos.email_conta`. Foi preparada uma migration que passa a exigir que o utilizador autenticado tenha `auth.users.email_confirmed_at IS NOT NULL` e usa `lower(auth.users.email)` como fonte canónica. A função continua limitada a sites ainda sem `dono_id`, preserva `SECURITY DEFINER` com `search_path` fixo e restringe `EXECUTE` a `authenticated`.

A migration e o teste estático estão preparados no PR #117. Não foram aplicados no Supabase. O teste estático verifica a presença das condições no SQL; não substitui testes integrados com utilizadores confirmados/não confirmados, emails alterados, duplicados ou sites já reclamados.


### 8.7 Entrega de emails — reserva abandonada e recuperação

A implementação anterior de `src/lib/email.ts` inseria uma chave em `emails_enviados` antes de chamar a Resend. Em falhas capturadas tentava apagar a chave, mas uma interrupção abrupta do processo podia deixar a reserva permanente; chamadas futuras eram classificadas como duplicadas e o email não voltava a ser tentado.

A alteração foi integrada no PR #85 (`1904f6d`), com estados persistentes (`a_enviar`, `enviado`, `falhou`), reserva transacional via RPC e recuperação de reservas `a_enviar` com mais de 30 minutos. O envio reutiliza a mesma `Idempotency-Key` na Resend, e o registo histórico é preservado em vez de apagado. A migration restringe as RPCs a `service_role` e mantém `SECURITY DEFINER` com `search_path` fixo.

**Limitações:** o código está integrado, mas esta proteção ainda não está ativa no Supabase; depende da aplicação manual da migration. O tempo de recuperação e a idempotência do fornecedor reduzem duplicações, mas não substituem uma fila durável com reconciliação do estado do fornecedor. Não foi enviado qualquer email de teste. A inspeção das variáveis Vercel foi feita sem desencriptar valores e não encontrou `RESEND_API_KEY` nem `EMAIL_FROM`; por isso o envio real continua desativado/não configurado.


### 8.8 Quota atómica de imagens — implementação preparada

A rota de upload passa a reservar um slot através de `public.reservar_imagem_site`. A função serializa reservas do mesmo site com advisory lock transacional, conta os objetos já existentes no bucket `sites` e as reservas ainda ativas, e só concede a reserva quando o total fica abaixo do limite. A reserva é libertada no `finally` após upload ou falha; reservas abandonadas expiram após 20 minutos.

A tabela de reservas tem RLS ativo e sem grants diretos para `anon` ou `authenticated`; as RPCs são executáveis apenas por `service_role`. A migration `20261230000000_site_image_quota.sql` ainda não foi aplicada no Supabase. Até essa aplicação, a nova rota devolverá indisponibilidade ao tentar reservar, em vez de fazer upload sem quota atómica.

Os testes adicionados são estáticos. Continua pendente testar concorrência real, falhas de rede, reservas expiradas e remoção de ficheiros num ambiente Supabase isolado.


### 8.7 Hardening preparado — funções de identidade

A migration `20261216211500_endurecer_funcoes_identidade.sql`, preparada no PR #117, consolida duas medidas:

- `public.novo_perfil()`: mantém o trigger de criação de perfil, fixa `search_path = pg_catalog, public` e revoga EXECUTE a `PUBLIC`, `anon` e `authenticated`. Não altera a tabela, o trigger nem o conteúdo dos perfis.
- `public.reivindicar_sites()`: deixa de confiar no claim de email do JWT; lê o email canónico em `auth.users`, exige `email_confirmed_at IS NOT NULL`, mantém a associação limitada a linhas sem dono e concede EXECUTE apenas a `authenticated`.

**Estado:** migration e testes estáticos versionados no PR #117; ainda não executados no Supabase remoto. A migração é transacional. Antes de a aplicar, confirmar o owner, a definição e o trigger atuais; depois verificar grants, criação automática de perfil e reclamação com contas confirmadas e não confirmadas. A aplicação remota continua dependente de autorização explícita do proprietário.
