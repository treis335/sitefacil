# Plano de lançamento — 15 dias

**Data de referência:** 16-12-2026  
**Meta:** preparar uma release candidate demonstrável a investidores e, separadamente, fechar os critérios necessários para lançamento comercial.  
**Janela de trabalho:** 16 a 31 de dezembro de 2026.

> Este plano é um instrumento de execução, não uma certificação de segurança nem uma promessa de disponibilidade sem falhas. Um item só passa a concluído quando existe evidência verificável no CI, na Vercel, no Supabase ou num teste funcional documentado.

## 1. Estado verificado em 16-12-2026

| Área | Estado observado | Próximo critério |
|---|---|---|
| Next.js / CI | CI da main #543 concluída com sucesso; deployment READY no commit c27a1ade; runtime Node 22.x alinhado entre CI e Vercel | Manter CI verde em cada merge |
| Editor de sites | Regressões de validação independente e comparação JSON corrigidas no PR #113; build atual continua verde | Teste funcional real de texto, cor, imagem, preview e publicação |
| API pública | Portal /api, quatro operações documentadas, exemplos cURL/Node/Python e OpenAPI 3.1 integrados no PR #114; normalização da URL nos exemplos corrigida no PR #115; /api e /openapi.yaml responderam HTTP 200 na produção | Smoke test HTTP na deployment de produção |
| API de integrações | Hash de chave, scopes, revogação, quota e isolamento por integração implementados; GET sem credenciais devolve 401/no-store nas duas rotas; os quatro endpoints têm exemplos cURL | Teste autenticado de ponta a ponta com chave de teste dedicada |
| Área do cliente / privacidade | PRs #122–124: exportação RGPD limitada explicitamente ao utilizador, respostas privadas/no-store e estados de erro distintos para sites, compras e pedidos; CI #543 e deployment READY | Teste funcional com duas contas e falhas simuladas do Supabase |
| Operações | Centro de operações e resumo estruturado das seis tarefas do cron implementados | Validar execução real, alertas e recuperação sem ações destrutivas |
| Stripe | Código limitado explicitamente a Test Mode; idempotência e tentativas versionadas implementadas | Executar matriz funcional em Test Mode; não ativar Live sem aprovação |
| Supabase | PR #117 integrou migration de hardening para novo_perfil() e reivindicar_sites(); ainda não aplicada no Supabase remoto | Aprovação específica para DDL remoto e verificação posterior |
| Identidade legal | src/lib/config.ts ainda contém placeholders para nome, NIF, morada e email da empresa | Substituir por dados legais verdadeiros antes de clientes ou lançamento público |
| Hosting | Projeto Vercel ligado ao GitHub; plano da equipa verificado como Hobby; runtime Node 22.x alinhado entre CI, package.json e Vercel | Upgrade para plano compatível com utilização comercial antes de vender |
| Domínios | A implementação DNA/OTE está preparada documentalmente, mas o adaptador e credenciais OTE não estão confirmados | Manter registo de domínios fora do MVP até integração, testes e autorização |
| Domínio da plataforma | O projeto Vercel não tem domínios customizados associados; produção usa o alias sitefacil-gamma.vercel.app | Escolher/registar domínio próprio e confirmar DNS, TLS, redirects e URL canónico |

## 2. Critérios de sucesso para a apresentação a investidores

A demonstração deve conseguir mostrar, sem intervenção manual na base de dados:

1. Criar uma conta e iniciar sessão.
2. Escolher uma atividade e um modelo.
3. Preencher os dados de um negócio e gerar uma pré-visualização.
4. Editar textos, cores e fotografias e guardar sem perder alterações.
5. Consultar a versão mobile e desktop.
6. Concluir o percurso de compra em ambiente de teste, incluindo o retorno do checkout e a confirmação por webhook.
7. Publicar o site de demonstração e abrir o endereço público.
8. Entrar na área do cliente e editar o site já publicado.
9. Mostrar a área administrativa, propostas, oportunidades, integrações e centro de operações.
10. Mostrar a página pública da API e descarregar a especificação OpenAPI.

A apresentação deve usar dados fictícios ou autorizados e nunca expor chaves, dados pessoais reais ou credenciais de administração.

## 3. Plano de execução

### Dias 1–2 · 16–17 dezembro — estabilização da experiência principal

- [x] Corrigir regressões recentes do editor (PR #113).
- [x] Criar portal público da API e especificação OpenAPI (PR #114).
- [x] Confirmar deployment de produção READY no commit cc653a216d5a5886cd87851068bbe04d2d6003e9 e testar /api e /openapi.yaml (HTTP 200); exemplos Node/Python e origem exibida normalizados.
- [x] CI da main #535 concluída com sucesso; deployment READY no commit a8253c02af548a7f92dfcdcbc222ce2a450380ab; endpoints GET da API sem credenciais devolvem 401 e Cache-Control: no-store; sem runtime error logs na deployment nos últimos 30 minutos.
- [x] Reforçar exportação RGPD e estados de erro da área de cliente (PRs #122–124; CI #543; deployment READY em c27a1ade).
- [ ] Fazer revisão funcional do percurso criar → pré-visualizar → editar → guardar.
- [ ] Testar mobile, desktop, acessibilidade básica e mensagens de erro.
- [ ] Corrigir bloqueios P0/P1 encontrados na utilização real.

**Saída:** percurso principal estável e documentação de integrações acessível.

### Dias 3–5 · 18–20 dezembro — pagamentos e ciclo de vida

- [ ] Testar Stripe Test Mode com cartão de teste, sem cobrança real.
- [ ] Testar webhook repetido, eventos fora de ordem e falhas temporárias.
- [ ] Testar expiração, nova tentativa e pagamento assíncrono.
- [ ] Confirmar que um pagamento nunca publica o site errado nem duplica renovação.
- [ ] Definir política de reembolso total e parcial antes de implementar qualquer automatismo.
- [ ] Validar emails e comportamento quando o fornecedor de email falha.

**Saída:** matriz de testes Stripe preenchida, com logs e evidência reproduzível.

### Dias 6–8 · 21–23 dezembro — segurança e dados

- [ ] Rever autorização por recurso em páginas, APIs e Server Actions.
- [ ] Verificar RLS, triggers, SECURITY DEFINER, search_path e grants.
- [x] Preparar, rever e integrar a migration de novo_perfil() e reivindicar_sites() (PR #117).
- [ ] Aplicar a migration no Supabase apenas após autorização explícita e plano de rollback.
- [ ] Aplicar alterações remotas apenas após autorização explícita e plano de rollback.
- [x] Reforçar limites explícitos por utilizador na exportação de dados e respostas no-store (PRs #122–123).
- [ ] Testar isolamento entre utilizadores, parceiros e integrações.
- [ ] Testar upload, limites de imagem, remoção e recuperação de erros.

**Saída:** matriz de permissões e resultados de testes de isolamento.

### Dias 9–10 · 24–25 dezembro — autonomia operacional

- [ ] Validar cron diário e as seis tarefas isoladamente.
- [ ] Confirmar logs sem tokens, segredos ou dados pessoais desnecessários.
- [ ] Definir alertas para falhas de checkout, webhook, cron, email e quotas.
- [ ] Documentar recuperação segura e escalamento manual.
- [ ] Confirmar backups, retenção e procedimento de restauro.

**Saída:** operação observável, com procedimentos de resposta a incidentes.

### Dias 11–12 · 26–27 dezembro — preparação comercial

- [ ] Preencher nome legal, NIF, morada e contacto de suporte verdadeiros.
- [ ] Rever Termos, Privacidade, Cookies, RGPD, consentimentos e textos comerciais.
- [ ] Confirmar domínio da plataforma, DNS, TLS, redirects, canonical e sitemap.
- [ ] Confirmar plano Vercel adequado à atividade comercial e custos associados.
- [ ] Rever preços, renovações, cancelamentos e reembolsos.
- [ ] Confirmar que nenhuma compra de domínio está ativa sem fluxo completo de cumprimento.

**Saída:** checklist legal, comercial e de infraestrutura assinada pelo responsável.

### Dias 13–14 · 28–29 dezembro — ensaio de lançamento

- [ ] Repetir todos os percursos com uma conta cliente limpa.
- [ ] Executar smoke tests em desktop e mobile.
- [ ] Simular falhas de rede e serviços externos.
- [ ] Confirmar páginas públicas, API, autenticação, conta e administração.
- [ ] Rever performance, logs e erros de runtime.
- [ ] Preparar dados e guião da demonstração a investidores.

**Saída:** relatório de ensaio, lista de defeitos e decisão sobre release candidate.

### Dia 15 · 30–31 dezembro — decisão de release

- [ ] CI da main verde.
- [ ] Deployment Vercel READY no commit aprovado.
- [ ] Smoke tests HTTP e funcionais aprovados.
- [ ] Nenhum P0/P1 aberto sem aceitação explícita do risco.
- [ ] Dados legais e domínio confirmados.
- [ ] Plano de rollback e contacto de suporte disponíveis.
- [ ] Decisão formal: demonstração controlada, lançamento comercial ou adiamento.

**Saída:** release candidate identificada por commit e deployment, com evidência anexada.

## 4. Bloqueios que não devem ser mascarados

### P0 — identidade legal incompleta

O ficheiro src/lib/config.ts contém atualmente [NOME DA EMPRESA], [NIF], [MORADA] e [EMAIL DE CONTACTO]. Estes dados aparecem nos documentos e no rodapé. Não lançar comercialmente enquanto não forem substituídos por dados verdadeiros e revistos.

### P0 — plano Vercel

A equipa associada ao projeto foi verificada como plano **Hobby**. O roadmap atual assinala a necessidade de um plano compatível com uso comercial. Confirmar upgrade, limites, custos e titularidade antes de começar a vender.

### P0 — Stripe Live não está autorizado nem pronto

O código atual bloqueia explicitamente o modo Live e o webhook só aceita eventos de teste. Não remover essa proteção por conveniência. Primeiro concluir a matriz Test Mode, rever a conta Stripe, preços, impostos, webhooks, reconciliação, reembolsos e suporte; qualquer ativação Live exige autorização explícita.

### P1 — segurança Supabase por concluir

A auditoria identificou permissões excessivas em public.novo_perfil() e uma versão remota antiga de public.reivindicar_sites(). A correção deve ser aplicada com uma migração pequena, verificada e reversível. Não executar DDL remoto sem aprovação específica.

### P1 — testes ponta a ponta ainda insuficientes

CI verde prova que os testes existentes e o build passam; não prova, por si só, que autenticação, checkout, webhook, publicação, edição, emails e recuperação funcionam integrados no ambiente real. A validação funcional é obrigatória.

### P2 — registo de domínios

A integração DNA/OTE ainda não está pronta para operação real. Não prometer registo automático de domínios nem ativar compras de domínio antes de completar adaptador, titularidade, pagamento, reconciliação, DNS e TLS.

## 5. Política de release

- **Demonstração a investidores:** pode decorrer em ambiente controlado e com dados fictícios, desde que os fluxos apresentados tenham sido testados e os limites sejam comunicados.
- **Beta privada:** exige autenticação, isolamento, publicação/edição estáveis, suporte e monitorização. Stripe permanece em Test Mode se não houver aprovação Live.
- **Lançamento comercial:** exige dados legais completos, plano de hosting adequado, domínio e emails verificados, pagamentos e reembolsos validados, segurança Supabase revista e procedimentos de suporte/rollback.
- Nunca marcar uma área como 100% apenas porque compila ou porque a CI está verde.

## 6. Evidência e atualização

Atualizar este documento em cada lote com:
- PR/commit integrado;
- execução CI e resultado;
- deployment Vercel e estado;
- smoke tests realizados;
- migrações preparadas, aplicadas ou verificadas;
- bloqueios ainda dependentes do proprietário ou de fornecedores.

Documentos relacionados:
- [Roadmap mestre](ROADMAP.md)
- [Auditoria de segurança e fluxos](AUDITORIA-SEGURANCA-E-FLUXOS.md)
- [Plano de fiabilidade Stripe](PLANO-FIABILIDADE-STRIPE.md)
- [API e integrações](API-INTEGRACOES.md)


## Adenda — decisões comerciais e domínios (16-12-2026)

As regras de preço aprovadas estão registadas em `docs/DECISOES-PRECO-DOMINIOS.md`. A execução comercial não deve antecipar a migração técnica:

- Preservar os contratos legados de 60 €/ano; não alterar preços de clientes existentes.
- Preparar 99 € para os primeiros 50 clientes pagos e 150 € para novos clientes seguintes, ambos com renovação a 89 €/ano.
- Reservar vagas founder de forma atómica e temporária; só confirmar a vaga no webhook de pagamento concluído.
- Incluir domínio standard até 15 €/ano e cobrar apenas a diferença para domínios premium, com cotações confirmadas em EUR.
- Não anunciar ainda o domínio como incluído: o adaptador só suporta pesquisa .pt/.com e o registo Live ainda não está validado.
- Manter o Stripe em pagamentos anuais únicos nesta fase; automatizar avisos, criação de renovação e reconciliação, sem cobranças recorrentes automáticas não consentidas.
- Não implementar tiers de produto nesta fase.

O módulo `src/lib/precos.ts` contém apenas regras puras testadas; não está ligado ao checkout. A ativação depende da tabela/RPC de contratos, da migração de clientes legados, da integração do domínio e de aprovação específica para alterações remotas no Supabase.
