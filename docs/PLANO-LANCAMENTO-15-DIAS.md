# Plano de lançamento — 15 dias

**Data de referência:** 16-12-2026  
**Meta:** preparar uma release candidate demonstrável a investidores e, separadamente, fechar os critérios necessários para lançamento comercial.  
**Janela de trabalho:** 16 a 31 de dezembro de 2026.

> Este plano é um instrumento de execução, não uma certificação de segurança nem uma promessa de disponibilidade sem falhas. Um item só passa a concluído quando existe evidência verificável no CI, na Vercel, no Supabase ou num teste funcional documentado.

## 1. Estado verificado em 16-12-2026

| Área | Estado observado | Próximo critério |
|---|---|---|
| Next.js / CI / produção | CI #616 passou no commit `462245baa02503c8283cf91809d13299fc04fa2a`; deployment Vercel `dpl_5ErSYHwoUaT9XdyjAsnUo1yAkd6c` READY, alias `sitefacil-gamma.vercel.app` | Manter CI e smoke tests em cada merge |
| Pré-visualizações de modelos | PR #139 integrado; miniaturas reflowam à largura do cartão, com título, proposta e imagem legíveis. Audit de templates, testes de regressão e build passaram na CI #615 | Fazer inspeção visual de confirmação em vários ecrãs; a página completa continua disponível ao abrir a demonstração |
| Centro de Ajuda | PR #136 integrado; pesquisa sem acentos/sinónimos e guias de acesso, imagens, faturação, pagamentos e apoio; `/ajuda` respondeu HTTP 200 em produção | Rever perguntas reais recolhidas no piloto e manter conteúdo alinhado com capacidades ativas |
| Domínios de clientes | A pesquisa .pt/.com é informativa; a área explica que não reserva, regista nem cobra. Compra e ligação DNS/SSL ainda não estão ativas | Manter compras e registos desativados até integração completa, testes e aprovação de custos |
| API pública / integrações | Portal /api, casos de uso, exemplos cURL/Node/Python, OpenAPI, scopes e isolamento por integração implementados | Teste autenticado de ponta a ponta com uma chave de teste dedicada, sem expor segredos |
| Área do cliente / privacidade | Exportação limitada explicitamente ao utilizador, respostas privadas/no-store e estados de erro independentes; editor permite alterações independentes | Teste com duas contas e falhas simuladas do Supabase |
| Operações | Centro de operações e resumo estruturado das seis tarefas do cron implementados | Validar execução real, alertas e recuperação sem ações destrutivas |
| Stripe | Checkout e webhook recusam chaves fora de Test Mode; idempotência e tentativas versionadas implementadas. Não há evidência de uma transação Test Mode ponta a ponta executada nesta ronda | Preencher a matriz funcional de Test Mode; nunca ativar Live sem autorização explícita |
| Supabase | Migrações comerciais do PR #135 permanecem em rascunho e não foram aplicadas remotamente. A auditoria de funções/permissões continua a exigir revisão específica | Não executar DDL remoto sem aprovação explícita, plano de rollback e verificação posterior |
| Identidade legal | PR #138 integrado: placeholders escondidos no rodapé; Termos, Privacidade e Cookies usam aviso de rascunho e noindex enquanto os dados reais faltarem | Receber denominação legal, NIF, morada e email verdadeiros; validar textos antes de os publicar |
| Livro de Reclamações / RAL | Ligação do Livro de Reclamações presente no rodapé; inscrição/conta da entidade não confirmada. Termos ainda não identificam uma entidade RAL concreta | Confirmar dados oficiais e entidade competente; não inventar |
| Hosting | Plano da equipa verificado como Hobby. A Vercel limita Hobby a uso pessoal/não comercial; a Fair Use Policy considera comercial uma deployment usada para benefício financeiro de qualquer pessoa envolvida, incluindo trabalho pago de desenvolvimento. | Não usar esta deployment para operação, aquisição de clientes ou demonstração comercial até um plano compatível estar ativo. Upgrade Pro/Enterprise fica em espera por custos |
| Domínio da plataforma | Produção continua no alias Vercel; não há domínio próprio da plataforma associado | Registo/compra e DNS/TLS ficam em espera por custos |
| Testemunhos | Não usar testemunhos fictícios ou sem autorização | Recolher 2–3 testemunhos reais e autorizados depois de um piloto |

## 2. Critérios de sucesso para a apresentação a investidores

A demonstração deve conseguir mostrar, sem intervenção manual na base de dados:

1. Criar uma conta e iniciar sessão.
2. Escolher uma atividade e um modelo.
3. Preencher os dados de um negócio e gerar uma pré-visualização.
4. Editar textos, cores e fotografias e guardar sem perder alterações.
5. Consultar a versão mobile e desktop.
6. Demonstrar o percurso de compra em Test Mode, incluindo retorno do checkout e confirmação por webhook. Este percurso continua por validar de ponta a ponta; CI verde não conta como pagamento de teste executado.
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

O ficheiro `src/lib/config.ts` continua com placeholders para nome, NIF, morada e email. PR #138 impede que sejam mostrados como dados verdadeiros: o rodapé apresenta um aviso, e Termos, Privacidade e Cookies ficam noindex enquanto a identidade estiver incompleta. Isto evita exposição fictícia, mas não conclui as obrigações legais. Não lançar comercialmente antes de introduzir dados reais e rever os documentos.

### P0 — plano Vercel e domínio da plataforma

A equipa associada ao projeto foi verificada como plano **Hobby**; a produção continua no alias Vercel. Os Termos da Vercel limitam Hobby a uso pessoal/não comercial; a Fair Use Policy define uso comercial como qualquer deployment usada para benefício financeiro de alguém envolvido na sua produção, incluindo trabalho pago de empregados ou consultores. Portanto, o limite não é apenas “antes do primeiro pagamento”: não tratar esta deployment como apta para operação, aquisição de clientes ou demonstração comercial enquanto estiver em Hobby. O plano Pro/Enterprise adequado fica em espera por custos e não será ativado automaticamente. A compra/configuração de domínio próprio também fica em espera.

### P0 — Stripe Live não está autorizado nem pronto

O checkout recusa chaves que não sejam Test Mode e o webhook só aceita eventos de teste. Não remover esta proteção. A matriz funcional Test Mode e um percurso integrado checkout → retorno → webhook → publicação continuam por documentar. CI verde não prova uma transação executada. Qualquer ativação Live exige autorização explícita.

### P1 — segurança Supabase por concluir

A auditoria identificou permissões excessivas em `public.novo_perfil()` e uma versão remota antiga de `public.reivindicar_sites()`. O PR #135 também contém uma migração comercial ainda em rascunho. Não executar DDL remoto sem aprovação específica, plano de rollback e verificação posterior.

### P1 — testes ponta a ponta ainda insuficientes

CI verde e deployment READY provam que o código compila e que os testes existentes passam. Não provam, por si só, que autenticação, checkout, webhook, publicação, edição, emails, DNS ou recuperação funcionam integrados no ambiente real. A validação funcional em ambiente controlado continua obrigatória.

### P1 — Livro de Reclamações, RAL e testemunhos

A ligação do Livro de Reclamações já está no rodapé, mas a inscrição/conta da entidade ainda não foi confirmada. Os Termos não identificam uma entidade RAL concreta. Não inventar qualquer entidade ou testemunho; confirmar os dados oficiais e recolher apenas testemunhos reais e autorizados.

### P2 — registo de domínios

A área de domínios limita-se à pesquisa informativa .pt/.com. Não cria reservas, ordens, registos ou cobranças. Não prometer registo automático nem ativar compras antes de validar titularidade, fornecedor, reconciliação, DNS, TLS, custos e autorização.

## Referências oficiais da Vercel

- [Termos de Serviço — Hobby Plan](https://vercel.com/legal/terms): Hobby só pode ser usado para fins pessoais ou não comerciais.
- [Fair Use Guidelines — Commercial usage](https://vercel.com/docs/limits/fair-use-guidelines): descreve o uso comercial como uma deployment usada para benefício financeiro de alguém envolvido na produção, incluindo trabalho pago.
- [Planos e preços](https://vercel.com/pricing): Pro e Enterprise são os planos destinados a usos profissionais/comerciais.

## 5. Política de release

- **Demonstração a investidores:** não assumir que uma demonstração de angariação de investimento é uso não comercial. A definição da Vercel pode abranger deployments usadas para benefício financeiro de pessoas envolvidas; não usar a deployment Hobby para uma demonstração comercial. Até existir um plano compatível, limitar o uso desta deployment a fins pessoais/não comerciais, conforme os Termos da Vercel.
- **Beta privada:** exige autenticação, isolamento, publicação/edição estáveis, suporte e monitorização. Stripe permanece em Test Mode; o pagamento não deve envolver dinheiro real.
- **Lançamento comercial:** exige dados legais completos, revisão RAL/Livro de Reclamações, plano de hosting adequado, domínio e emails verificados, pagamentos e reembolsos validados, segurança Supabase revista e procedimentos de suporte/rollback.
- **Custos em espera:** upgrade de hosting, domínio próprio da plataforma, contratos/taxas/créditos de registo de domínios e eventual revisão jurídica externa. Não contratar, registar, pagar ou alterar planos sem autorização explícita.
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
- [Checklist legal e de confiança](CHECKLIST-LEGAL-E-CONFIANCA.md)
