# SiteFácil — guia operacional de desenvolvimento

Este documento é o guião obrigatório para qualquer pessoa ou agente que trabalhe no repositório. O objetivo é tornar o trabalho previsível, auditável e continuável sem depender de conversas anteriores.

## 1. Antes de começar

1. Ler `README.md`.
2. Ler `docs/INDICE.md`.
3. Ler `docs/ARQUITETURA-GLOBAL.md`.
4. Ler os documentos do domínio de trabalho (por exemplo `docs/DOMINIOS.md`, `docs/PROPOSTAS.md`, `docs/API-INTEGRACOES.md`).
5. Consultar o código e as migrações atuais; documentação não substitui implementação.
6. Consultar PRs abertos, estado de CI e alterações recentes.
7. Identificar decisões pendentes e restrições do utilizador antes de alterar qualquer área sensível.

## 2. Regras inegociáveis

- Não alterar Stripe, pagamentos, autenticação, autorização ou base de dados sem autorização explícita do proprietário.
- Não executar SQL no projeto do utilizador. Preparar a migração completa, explicar quando necessária e aguardar confirmação explícita de execução bem-sucedida.
- Não ativar compras, renovações, transferências ou alterações DNS em produção sem aprovação explícita.
- Nunca colocar segredos em código, commits, issues, logs, screenshots ou mensagens.
- Nunca solicitar que o utilizador partilhe API keys, passwords, tokens ou códigos 2FA.
- Não afirmar que CI, deploy, testes visuais ou operações externas passaram sem evidência verificável.
- Não criar Vercel Preview deployments se a configuração do projeto os restringir.
- Não pedir ao utilizador para usar terminal/PowerShell; preferir operações no GitHub e instruções compatíveis com telemóvel.
- Não criar infraestrutura paga sem comparar custo, necessidade e aprovação.
- Não apagar uma integração antiga antes de identificar dependências e código reutilizável.
- Não confundir mock, OTE, staging e produção.
- Não introduzir dependências ou migrações desnecessárias.
- Não fazer merge automático de PRs só porque foram criados.

## 3. Ciclo de trabalho padrão

```mermaid
flowchart TD
  A[Selecionar próximo item do roadmap] --> B[Ler docs e código relacionado]
  B --> C[Definir objetivo, âmbito e critérios de aceitação]
  C --> D[Verificar riscos: DB, auth, pagamentos, dados, custos]
  D --> E{Requer autorização ou ação do utilizador?}
  E -- Sim --> F[Preparar proposta completa e aguardar]
  E -- Não --> G[Criar branch a partir da base atual]
  G --> H[Implementar lote pequeno e coerente]
  H --> I[Atualizar documentação e testes]
  I --> J[Rever diff e procurar regressões/segredos]
  J --> K[Executar CI disponível]
  K --> L{CI verde e critérios cumpridos?}
  L -- Não --> M[Corrigir ou documentar bloqueio]
  M --> J
  L -- Sim --> N[Criar/atualizar PR]
  N --> O[Revisão e aprovação]
  O --> P[Merge conforme política]
  P --> Q[Confirmar CI da main]
  Q --> R[Atualizar roadmap e estado]
```

## 4. Estratégia de branches e PRs

- Usar branches descritivas, por exemplo `docs/...`, `feat/...`, `fix/...`, `security/...`.
- Criar branches a partir da `main` atual ou da branch de trabalho explicitamente indicada.
- Agrupar 3–5 melhorias relacionadas por PR, evitando PRs de uma linha sem valor independente.
- Um PR deve ter um objetivo claro, âmbito limitado, resumo, riscos, testes e passos manuais.
- Preferir squash merge quando apropriado.
- Não misturar documentação, refatoração extensa e mudança de comportamento sensível no mesmo PR sem motivo.
- Não fazer merge se CI estiver pendente/falhado, houver conflitos ou faltarem aprovações necessárias.
- Depois do merge, verificar estado da `main`, CI e deploy (se aplicável).

## 5. Testes e evidências

Antes de fechar um PR, registar o que foi realmente executado:
- lint;
- typecheck;
- testes unitários/integrados;
- build;
- testes de migração;
- CI GitHub;
- verificações manuais/visuais (apenas se realizadas).

Usar a classificação:
- **Passou:** existe resultado verificável.
- **Falhou:** resultado e causa conhecidos.
- **Não executado:** não houve execução.
- **Bloqueado:** falta acesso, credencial, aprovação ou infraestrutura.

Nunca transformar "não executado" em "passou".

## 6. Política de base de dados

1. Inspecionar schema e migrações existentes antes de propor SQL.
2. Cada alteração de schema deve ter migração versionada e idempotente quando possível.
3. Incluir RLS, índices, constraints, grants e rollback/considerações de reversão quando aplicável.
4. Não executar a migração no Supabase do utilizador.
5. Entregar o SQL completo, numa única peça coerente, e aguardar a resposta explícita `Success`.
6. Registar no roadmap o estado: preparada, enviada ao utilizador, executada/confirmada ou bloqueada.
7. Nunca presumir que uma migração foi executada por existir no repositório.

## 7. Política de integrações externas

Para cada fornecedor:
- confirmar produto/API exatos, conta, ambiente, autenticação e termos;
- manter adaptador isolado e interface interna estável;
- documentar endpoints, headers, payloads, limites e erros com links oficiais;
- usar catálogo e preços dinâmicos quando o fornecedor assim o exige;
- separar credenciais e configuração OTE/Live;
- definir timeouts, retries seguros, idempotência e reconciliação;
- registar dados de auditoria sem segredos;
- validar rate limits e políticas anti-abuso;
- manter um modo mock para CI;
- não ativar Live sem aprovação.

### Domain Name API

- Fornecedor alvo: Domain Name API.
- API pretendida: DNA REST API, não Atak Domain API, salvo decisão posterior documentada.
- Não misturar base URLs, autenticação ou payloads das duas APIs.
- Conta exige 2FA e IP seguro para emitir credenciais, conforme o painel observado.
- OTE é o primeiro ambiente real de integração; mocks não contam como teste OTE.
- Gateway Hetzner com IPv4 fixo é a arquitetura planeada, mas não contratar até ser necessário e aprovado.
- Confirmar whitelist/OTE antes de depender dela.
- Consultar `docs/DOMINIOS.md`, `docs/DOMAIN-NAME-API-COMPLIANCE.md` e `docs/DOMAIN-NAME-API-OTE-TEST-PLAN.md`.

## 8. Segurança e privacidade

- Validar autorização em cada endpoint e Server Action.
- Aplicar princípio do menor privilégio.
- O login por palavra-passe do painel administrativo usa rate limit persistente partilhado por IP (8 tentativas/15 minutos); se o limitador falhar, o login recusa a tentativa.
- Rever RLS e evitar confiar em IDs enviados pelo cliente.
- Validar inputs e limitar uploads.
- Não expor erros internos ou segredos.
- Não guardar dados de pagamento sensíveis.
- Proteger endpoints de integração contra abuso, replay e pedidos duplicados.
- Documentar finalidade, origem, retenção e partilha de dados pessoais.
- Respeitar pedidos de oposição e supressão aplicáveis.
- Usar dados sintéticos nos testes sempre que possível.

## 9. Roadmap e priorização

Priorizar pela seguinte ordem:
1. Segurança, integridade de dados e pagamentos.
2. Fluxo principal do cliente e publicação.
3. Confiabilidade e observabilidade.
4. Domínios, DNS, SSL e renovações.
5. Administração, parceiros e aquisição.
6. UX, desempenho, SEO, acessibilidade e internacionalização.
7. Automação operacional e redução de suporte.

Cada item do roadmap deve conter:
- ID;
- objetivo e valor para o utilizador;
- dependências;
- ficheiros/áreas afetadas;
- riscos;
- critérios de aceitação;
- testes exigidos;
- estado e evidência.

## 10. Modelo de relatório por PR

Cada PR deve incluir:
1. **Objetivo**
2. **O que mudou**
3. **O que não mudou**
4. **Documentação atualizada**
5. **Testes executados e resultados**
6. **Riscos e limitações**
7. **Ações pendentes do proprietário**
8. **Critérios de merge**

## 11. Checklist de fecho de tarefa

- [ ] Código/documentação coerentes com a arquitetura.
- [ ] Sem segredos ou dados pessoais desnecessários.
- [ ] Sem alteração não autorizada a pagamentos, auth ou DB.
- [ ] Testes executados ou explicitamente marcados como não executados.
- [ ] Documentação e índice atualizados.
- [ ] Roadmap atualizado.
- [ ] PR com resumo e critérios de aceitação.
- [ ] CI verificado.
- [ ] Sem merge/deploy alegado sem evidência.
- [ ] Próximo passo registado para continuidade.
