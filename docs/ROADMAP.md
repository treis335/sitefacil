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
| SF-001 | Aplicação Next.js / Vercel | Implementado; deployment verificado | Projeto ligado ao GitHub; deployment de produção do commit `a8253c0` (PR #120) em READY; `/api` e `/openapi.yaml` HTTP 200; runtime Node 22.x alinhado entre CI, package.json e Vercel. Conta atualmente Hobby e sem domínio customizado associado: upgrade/ligação de domínio antes de uso comercial |
| SF-002 | Supabase e modelo de dados | Implementado / em auditoria | Projeto remoto acessível; tabelas e RPCs de checkout verificadas; a ligação não devolveu histórico de migrations. Não executar SQL para reconstruir o histórico sem plano seguro |
| SF-003 | Stripe e ciclo de pagamento | Implementado em código; validação integrada pendente | Webhook Test Mode configurado com eventos tratados pelo código; sem produtos/preços pré-criados (preços dinâmicos); sem pagamento de teste executado |
| SF-004 | Criação de sites e modelos | Implementado / em auditoria | Rotas e componentes existentes; cobertura ponta a ponta incompleta |
| SF-005 | Publicação e resolução de sites | Implementado / em auditoria | Publicação no fluxo de pagamento; falta validar isolamento e ponta a ponta |
| SF-006 | Domínios — arquitetura DNA | Preparado | Documentação DNA/compliance integrada nesta atualização; adaptador DNA e credenciais OTE ainda não implementados/configurados |
| SF-007 | DNA OTE | Bloqueado | Falta disponibilizar IP de saída estável e receber/validar credenciais OTE; não contratar gateway até o plano técnico/custo ser confirmado |
| SF-008 | Gateway Hetzner | Planeado | Não contratar até OTE e aprovação explícita de custos |
| SF-009 | DNS e SSL automáticos | Preparado / por validar | Planeamento e diagnóstico existentes; escritas reais não ativadas |
| SF-010 | Renovações de domínios | Planeado | Requer fluxo de compra, renovação, reconciliação e OTE |
| SF-011 | Propostas e oportunidades | Implementado / em auditoria | APIs e modelos existentes; auditoria funcional integral pendente |
| SF-012 | Parceiros e atribuição | Implementado / em auditoria | Estruturas existentes; validar permissões e percurso completo |
| SF-013 | Aquisição externa | Preparado | Motor externo separado; origem, licença e contacto exigem validação |
| SF-014 | Segurança e privacidade | Em curso | PR #81 integrado; SF-AUD-001/002/009/010 tratados no PR #79; SF-AUD-007 corrigido no PR #82; hardening de `novo_perfil()` e `reivindicar_sites()` preparado no PR #117 (migration ainda por aplicar); PRs #122–123 reforçam isolamento e cache da exportação RGPD; PR #124 evita apresentar falhas de leitura como dados vazios; fiabilidade Resend e quotas de imagens ainda dependem de migrations; testes E2E, isolamento entre contas e validação integrada continuam pendentes |
| SF-015 | Documentação e método | Implementado / manutenção contínua | Arquitetura, guia, mapa, auditoria, plano Stripe, índice, compliance DNA e roadmap versionados |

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

- [x] Remover fallback de escrita que descartava colunas ausentes; falhar com erro original e testar ausência de retries (PR #82 integrado; CI do PR e da main passaram).

- [x] Adicionar rate limit persistente por IP ao login administrativo; falhar fechado quando o serviço de quotas não responde (PR #81 integrado).

- [x] Mapear inicialmente auth, middleware, criação de sites, checkout, webhook, cron, integrações e rate limit.
- [x] Mapear fluxo de checkout e falhas assíncronas com ficheiros concretos.
- [ ] Inventariar todas as rotas, Server Actions e componentes.
- [x] Inspecionar tabelas, RLS, grants e RPCs principais no Supabase remoto (15-12-2026).
- [ ] Reconciliar o histórico de migrations ausente sem reaplicar DDL/DML.
- [ ] Rever avisos SECURITY DEFINER, search_path e desempenho de políticas RLS.
- [ ] Mapear geração, pré-visualização, edição e publicação de sites.
- [ ] Produzir matriz completa requisito → ficheiro → teste → estado.

### Fase C — fiabilidade Stripe (implementação integrada; falta validação funcional)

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
- [x] Implementar reserva atómica e chave de idempotência por tentativa (PR #79).
- [x] Guardar snapshot imutável dos parâmetros Stripe por tentativa.
- [x] Associar webhooks à sessão persistida e impedir regressões por eventos antigos.
- [x] Preservar histórico e permitir recuperação de compras falhadas.
- [x] Aplicar migration `20261227000000_checkout_tentativas.sql` (confirmado pelo proprietário).
- [ ] Executar testes integrados de concorrência, timeouts e webhooks repetidos/fora de ordem no Stripe Test Mode.
- [x] Confirmar configuração Stripe Test Mode e endpoint webhook/eventos (sem executar pagamentos).
- [ ] Validar a configuração Stripe e Supabase no ambiente Vercel sem expor segredos.
- [ ] Definir política SF-AUD-003 para reembolsos.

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
3. **Vercel:** a conta ligada está no plano Hobby; é permitido continuar prototipagem não comercial, mas é obrigatório passar a Pro antes de comercializar o SiteFácil ou alojar sites de clientes.
4. **Supabase:** não presumir execução de migrações pendentes; o proprietário confirma cada execução.
5. **Pagamentos:** checkout/webhook foram alterados no PR #79; Live continua bloqueado e reembolsos continuam sem política aprovada.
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

| Data | PR/branch | Âmbito | CI / deploy | Estado / próximo passo |
|---|---|---|---|---|
| 2026-12-14 | PR #78 — `docs/manual-operacional-independente` | Arquitetura, guia, mapa, auditoria, plano Stripe e README | Integrado em `main` (`7bec0cf`); deployment Vercel READY | Integrado |
| 2026-12-14 | PR #79 — `fix/stripe-checkout-reliability` | Idempotência, histórico de tentativas, webhooks e modo Stripe Test | Integrado em `main` (`777c6dd`); CI do PR e CI final da main com sucesso | Migration aplicada segundo confirmação do proprietário; testes reais ainda pendentes |
| 2026-12-14 | Atualização Vercel | Inspeção de projeto, deployment, variáveis (nomes apenas) e erros agregados | Deployment `dpl_29BspivWFDsnLtU34eZhzDb9eK4P` READY; sem erros/warnings nos logs consultáveis dos últimos 30 minutos | Plano Hobby; Pro necessário antes do lançamento comercial |
| 2026-12-14 | PR #80 — `docs/estado-real-verificado-2026-12-14` | Estado operacional, conformidade DNA, plano OTE e auditoria Stripe | Integrado em `main` (`f94ce7a`); CI do PR passou; deployment Vercel READY | Integrado |
| 2026-12-15 | PR #81 — `security/admin-login-rate-limit` | Rate limit persistente no login administrativo e testes | Integrado em `main` (`1c6adf6`); CI do PR e CI da main passaram; deployment Vercel READY | Integrado |
| 2026-12-15 | PR #82 — `fix/db-schema-drift-fail-closed` | Escrita Supabase estrita, sem descartar colunas, com testes | Integrado em `main` (`2375479`); CI do PR e CI da main passaram; deployment Vercel READY | Integrado; não alterou schema nem dados |
| 2026-12-15 | Auditoria read-only Supabase/Stripe | Verificação de schema/RLS/grants/RPCs, configuração Stripe Test e webhook | Projeto Supabase acessível; checkout_tentativas e RPCs esperadas presentes; Stripe Test com endpoint e eventos | Sem writes, pagamentos ou alterações remotas; histórico de migrations não apresentado pelo conector; avisos de funções/policies em revisão |
| 2026-12-15 | PR #84 — `security/reclaim-sites-confirmed-email` | Exigir email confirmado e usar o email canónico do Auth ao reclamar sites | CI passou; integrado em `main` (`1684590`) | Migration ainda não aplicada no Supabase; aguarda `Success` do proprietário |
| 2026-12-15 | PR #86 — `docs/atualizar-estado-email-retries` | Sincronização documental | CI passou; integrado em `main` (`077851f`) | Integrado |
| 2026-12-15 | PR #85 — `fix/email-delivery-retry-safety` | Reserva atómica, estados de entrega e recuperação de envios interrompidos | CI do PR passou; integrado em `main` (`1904f6d`) | Migration ainda não aplicada no Supabase; Resend continua por configurar |
| 2026-12-15 | PR #88 — `ux/modelos-gallery-discovery` | Pesquisa e filtros acessíveis na galeria de modelos | CI passou; integrado em `main` (`5be7498`) | Integrado |
| 2026-12-15 | PR #89 — `ux/creation-form-guidance` | Orientação do formulário de criação, campos opcionais e passo de pré-visualização | CI passou, incluindo build; integrado em `main` (`91c57ca`) | Integrado; os testes específicos do formulário foram adicionados ao comando CI no lote seguinte |
| 2026-12-15 | PR #90 — `ux/preview-mobile-editing` | Clarificar edição em computador/telemóvel e reforçar testes de criação/pré-visualização | CI passou; integrado em `main` | Integrado |
| 2026-12-15 | PR #91–#92 — UX do editor | Contagem/validação dos serviços e orientação de edição | CI passou; integrados em `main` | Integrados |
| 2026-12-15 | PR #93 — `ux/account-sites-discovery` | Pesquisa e filtros na área de sites | CI do PR e da main passaram; integrado em `main` (`cee8afa`) | Integrado |
| 2026-12-15 | PR #94 — `ux/editor-image-upload-safety` | Bloqueio de uploads concorrentes e formatos consistentes no editor | CI completo passou; integrado em `main` (`a2cecbd`) | Integrado |
| 2026-12-15 | PR #95 — `ux/domain-status-consistency` | Estados de domínio uniformes nos cartões e detalhe da conta | CI completo passou; integrado em `main` (`4b8d4fd`) | Integrado |
| 2026-12-15 | PR #96 — `ux/editor-save-feedback` | Feedback de alterações por guardar e proteção de uploads/pré-compra | CI completo passou; integrado em `main` (`83c3b34`); deployment READY | Integrado |

### Segurança de recuperação de sites e funções de identidade — preparada, migrations pendentes

- Migration `20261228000000_reivindicar_sites_email_confirmado.sql` criada para exigir `auth.users.email_confirmed_at` e usar o email canónico de `auth.users` ao associar sites sem dono.
- Testes estáticos da migration adicionados a `tests/reivindicarSitesMigration.test.mjs` e ao comando `test:domains`.
- **Estado:** migration integrada no PR #84; ainda não aplicada no Supabase. Requer execução manual pelo proprietário e confirmação `Success` antes de considerar ativa no projeto remoto.
- PR #117 prepara uma migration adicional para endurecer `novo_perfil()` e `reivindicar_sites()`: fixa `search_path`, revoga EXECUTE da trigger para papéis cliente e exige email confirmado no Auth para reclamar sites.
- **Estado do PR #117:** migration e testes estáticos preparados; sem execução remota. Aplicação no Supabase depende de autorização explícita separada e verificação posterior de ACL, definição e trigger.


### Quota de imagens — implementação em PR

- A rota passa a reservar atomicamente um slot por site através de RPC, serializada por advisory lock e contando ficheiros existentes no bucket `sites` mais reservas ativas.
- Reservas expiram após 20 minutos e são libertadas no `finally`; o limite continua em 30 imagens.
- Migration `20261230000000_site_image_quota.sql` ainda não aplicada. A proteção só fica ativa no Supabase depois de execução manual e confirmação `Success`.
- Testes estáticos verificam serialização, expiração, permissões e integração da rota; falta teste integrado de concorrência no Supabase.

### Entrega de emails — código integrado (PR #85)

- PR #85 integrado em `main` (`1904f6d`): reservas atómicas, estados de envio e recuperação de reservas abandonadas.
- Migration `20261229000000_email_delivery_retries.sql` ainda não aplicada; Resend continua por configurar.

### Entrega de emails — melhoria preparada

- A tabela remota `public.emails_enviados` foi inspecionada em modo read-only em 15-12-2026; contém a chave única, tipo, destinatário e data de criação.
- Foi identificado que o código anterior reservava a chave antes de chamar a Resend e apagava a reserva em falhas conhecidas. Uma interrupção abrupta entre reserva e envio podia deixar a chave bloqueada sem forma de recuperação.
- PR #85 integrado em `main` (`1904f6d`): reserva atómica com estados `a_enviar`, `enviado` e `falhou`; reservas abandonadas podem ser retomadas após 30 minutos; a chave de idempotência é reutilizada na Resend.
- Migration `20261229000000_email_delivery_retries.sql` ainda não aplicada.
- Inspeção dos nomes das variáveis Vercel (sem ler valores) não encontrou `RESEND_API_KEY` nem `EMAIL_FROM`; envio real está por configurar.


### Atualização UX — editor de sites (15-12-2026)

- PR #91 integrado: contagem em tempo real de serviços e orientação dos limites no editor.

### Atualização UX — validação preventiva dos serviços (15-12-2026)

- PR #92 integrado: contagem alinhada com a normalização do servidor, aviso de linhas longas e correção da edição dos serviços.

### Atualização UX — pesquisa e filtros da área de sites (15-12-2026)

- PR #93 integrado: pesquisa por nome, cidade, tipo e domínios; filtros de estado, contagem acessível e estados vazios.

### Atualização UX — estados de domínios na área de cliente (15-12-2026)

- PR #95 integrado em `main` (`4b8d4fd`): centraliza rótulos e tons visuais nos cartões e na página de detalhe. Estados desconhecidos são apresentados prudentemente como “Em processamento”. CI completo passou e deployment Vercel READY foi verificado antes do PR #96.


## Atualização UX — feedback de gravação do editor (15-12-2026)

- PR #96 integrado em `main` (`83c3b34`): identifica as áreas alteradas e comunica o envio de fotografias e a gravação. Protege a pré-compra contra uploads concorrentes e bloqueia os controlos de fotografia durante operações em curso.
- CI completo passou; deployment de produção confirmado READY.
- PR #97 em validação: lock síncrono para serializar gravações e uploads no editor da conta, com testes de regressão. A primeira execução detetou uma asserção de teste desatualizada; corrigida para refletir o novo lock. Sem alterações a persistência, APIs, pagamentos ou serviços externos.


### Direção visual da página inicial — referência Explorador (16-12-2026)

- Em preparação no branch `ux/homepage-clean-editorial-design`: simplificar a primeira impressão com cabeçalho claro, hero em tons suaves, hierarquia tipográfica mais editorial e demonstração do produto com sombras discretas. Foi acrescentado um teste de regressão para garantir cabeçalho claro, conteúdo e CTAs preservados, breakpoints e respeito por movimento reduzido.
- A referência serve apenas como orientação de composição, espaço e clareza; não são copiados marca, textos, imagens ou componentes proprietários.
- Preservam-se os modelos reais, os percursos de criação, preços, conteúdo e chamadas à ação existentes.
- Alteração limitada à apresentação da página inicial; sem mudanças a autenticação, dados, pagamentos, APIs, domínios ou fornecedores.


### Clarificação da edição autónoma na página inicial — 16-12-2026

- Em preparação no branch `ux/account-self-service-faq`: a FAQ passa a explicar que o cliente pode editar textos, dados do negócio, serviços e fotografias na própria conta, em vez de sugerir que todas as alterações dependem de contacto com a equipa.
- Teste de regressão confirma que a promessa comercial corresponde às capacidades existentes no editor.
- Sem alterações a preços, pagamentos, autenticação ou persistência.


### Equilíbrio de contraste na página inicial — 16-12-2026

- Em preparação no branch `ux/homepage-contrast-balance`: a secção de benefícios passa a usar fundo azul profundo, cartões escuros com contraste legível e detalhes dourados discretos.
- Mantém-se o hero claro, a galeria de modelos e a secção de preço; a alternância cria hierarquia sem transformar a página inteira num tema escuro.
- Inclui teste de regressão para estrutura, contraste textual e breakpoint mobile.
- Sem alterações a preços, conteúdo comercial, autenticação, dados, pagamentos ou integrações.


### Validação preventiva dos dados do negócio no editor — 16-12-2026

- Em preparação no branch `ux/editor-business-data-validation`: o editor reutiliza a mesma validação de dados do servidor antes de ativar a gravação.
- Se o nome, cidade, telefone, email ou serviços não forem válidos, apresenta a mensagem devolvida pela validação partilhada e impede o envio.
- Evita que o cliente só descubra um erro depois de carregar em Guardar; sem alterações a APIs, persistência, pagamentos ou domínios.
- Inclui testes de regressão para a validação e para a mensagem acessível.


### Criação e partilha de propostas no painel — 16-12-2026

- Em preparação no branch `feature/admin-partner-proposal-creation`: o painel Administração > Propostas passa a incluir o formulário de criação direta, além da lista e cancelamento existentes.
- O administrador pode atribuir opcionalmente a proposta a um parceiro ativo; o servidor valida o código e regista a referência para atribuição. Propostas diretas continuam possíveis.
- Parceiros continuam a criar propostas na sua área, com atribuição automática à própria referência, sem poder escolher outra.
- O formulário comum apresenta o link, permite copiar e partilhar por WhatsApp; não envia mensagens automaticamente.
- Testes de regressão cobrem permissões, atribuição e partilha. Sem alterações à base de dados, pagamentos, autenticação ou fornecedores externos.


### Autonomia da área do cliente e privacidade — 16-12-2026

- PR #122 integrado: exportação RGPD filtra explicitamente perfil, sites, compras e pedidos pelo utilizador autenticado; qualquer consulta falhada resulta em 503/no-store, sem ficheiro parcial.
- PR #123 integrado: resposta 401 de exportação também usa `Cache-Control: private, no-store`; smoke test de produção confirmou 401 e no-store.
- PR #124 integrado: a área de cliente distingue falhas de leitura de listas vazias e de sites inexistentes; compras, pedidos, resumo e edição mostram estados de indisponibilidade claros.
- CI da main #543 passou e deployment Vercel do commit `c27a1ade` ficou READY. Sem alterações de esquema ou escritas remotas.
- Próxima validação: testar com duas contas distintas e simular falhas de consulta no Supabase.


## Atualização comercial — preços e domínios (16-12-2026)

- [x] Registar as regras aprovadas em `docs/DECISOES-PRECO-DOMINIOS.md`.
- [x] Separar os contratos legados (99 € inicial / 60 € renovação) dos novos contratos (99 € founder / 150 € regular; ambos 89 € renovação).
- [x] Definir arquitetura de atribuição transacional das 50 vagas founder e preço bloqueado por cliente.
- [x] Definir política de diferença de domínio até ao teto de 15 € e upgrade proporcional.
- [x] Criar funções puras de cálculo e testes; manter o checkout atual inalterado até a migração de contratos e reconciliação estarem aprovadas.
- [ ] Criar tabela/RPC de contratos comerciais e reconciliar clientes atuais.
- [ ] Integrar preço bloqueado no checkout e renovação.
- [ ] Validar extensões .com.pt/.eu e registo titular em nome do cliente antes de anunciar domínio incluído.
- [ ] Aplicar a migração no Supabase apenas após aprovação específica; ativar preços depois de testes e reconciliação.
