# SiteFácil — arquitetura global

> Documento de referência funcional e técnico. Distingue o estado implementado, preparado, planeado e ainda não validado. Não assumir que um fluxo desenhado está ativo em produção.

- Produto: plataforma self-service para criação e publicação de sites de pequenos negócios, começando por Portugal.
- Aplicação: Next.js App Router, TypeScript, alojada na Vercel.
- Dados e autenticação: Supabase.
- Pagamentos: Stripe.
- Domínios (fornecedor alvo): Domain Name API (DNA REST API), ainda dependente de validação de conta e OTE.
- Gateway de saída planeado: Hetzner Cloud com IPv4 fixo. Não contratar até ser necessário para testes reais.
- Repositório: `treis335/sitefacil`.
- Produção atual conhecida: `https://sitefacil-gamma.vercel.app/`.

## 1. Princípios arquiteturais

1. **Self-service:** o cliente fornece os dados e escolhe o modelo; a plataforma trata da complexidade técnica.
2. **Server-side secrets:** nenhuma chave privada de Stripe, Supabase service role ou DNA pode chegar ao browser.
3. **Pagamento confirmado:** o regresso do browser ao URL de sucesso não prova pagamento; a ativação depende da verificação server-side/webhook.
4. **Idempotência:** operações de pagamento, encomenda de domínio, DNS e renovação devem resistir a repetição de pedidos.
5. **Titularidade:** o cliente é o titular legal do domínio; SiteFácil atua como intermediário técnico/comercial.
6. **Fail-safe:** em timeout ou resposta ambígua, reconciliar o estado antes de repetir uma operação potencialmente faturável.
7. **Separação de fornecedores:** a aplicação usa interfaces internas; detalhes DNA/Hetzner/Vercel ficam em adaptadores.
8. **Privacidade e conformidade:** recolher apenas dados necessários, explicar partilhas e cumprir contratos, políticas e legislação aplicável.
9. **Sem produção prematura:** testes OTE/simulados separados de compras, renovações e alterações DNS reais.
10. **Documentação viva:** qualquer alteração de fluxo, tabela, API, variável ou decisão deve atualizar os documentos relacionados.

## 2. Mapa de contexto

```mermaid
flowchart TB
  Customer[Cliente / pequeno negócio]
  Visitor[Visitante do site publicado]
  Partner[Parceiro / referenciador]
  Admin[Administração SiteFácil]
  Acquisition[Scripts / bots / fontes externas]

  subgraph Platform[SiteFácil — Next.js / Vercel]
    Public[Site público e catálogo de modelos]
    Builder[Onboarding, formulário e personalização]
    Preview[Pré-visualização]
    Account[Conta e área do cliente]
    AdminUI[Área administrativa]
    PartnerUI[Área de parceiros]
    InternalAPI[APIs e regras de negócio]
    Publish[Publicação e resolução de sites]
  end

  subgraph Supabase[Supabase]
    Auth[Auth]
    DB[(PostgreSQL)]
    Storage[(Storage)]
  end

  Stripe[Stripe]
  Email[Fornecedor de email]
  Gateway[Hetzner — gateway de saída planeado]
  DNA[Domain Name API — fornecedor alvo]
  DNS[DNS / Vercel Domains]
  SSL[Certificados TLS]

  Customer --> Public --> Builder --> Preview --> Account
  Account --> InternalAPI
  InternalAPI <--> Auth
  InternalAPI <--> DB
  InternalAPI <--> Storage
  InternalAPI <--> Stripe
  Stripe --> InternalAPI
  InternalAPI --> Publish
  Publish --> DNS
  Visitor --> Publish
  Partner --> PartnerUI --> InternalAPI
  Admin --> AdminUI --> InternalAPI
  Acquisition --> InternalAPI
  InternalAPI --> Gateway --> DNA
  DNA --> DNS --> SSL
  InternalAPI --> Email
```

**Nota:** o diagrama mostra o destino arquitetural. As ligações a DNA, gateway, DNS e SSL não devem ser interpretadas como já operacionais.

## 3. Fluxo principal do cliente

```mermaid
flowchart TD
  A[Visita o SiteFácil] --> B[Escolhe categoria de negócio]
  B --> C[Escolhe modelo]
  C --> D[Preenche dados, serviços e contactos]
  D --> E[Carrega logótipo e fotografias]
  E --> F[Gera pré-visualização]
  F --> G{Aprova?}
  G -- Não --> D
  G -- Sim --> H[Escolhe plano e opções]
  H --> I{Tipo de endereço}
  I -- Subdomínio SiteFácil --> M[Resumo e consentimentos]
  I -- Domínio próprio --> J[Pesquisa catálogo e disponibilidade]
  J --> K[Mostra preço de registo e renovação]
  K --> L[Cliente escolhe e confirma titularidade]
  L --> M
  M --> N[Checkout Stripe]
  N --> O{Webhook valida pagamento?}
  O -- Não --> P[Não ativar; aguardar/reconciliar]
  O -- Sim --> Q[Criar/ativar encomenda]
  Q --> R[Publicar site]
  R --> S[Configurar domínio, se aplicável]
  S --> T[Verificar publicação e TLS]
  T --> U[Notificar cliente e abrir área de gestão]
```

### Regras do fluxo

- O formulário deve validar os campos obrigatórios e normalizar os dados.
- Uploads devem usar Storage e políticas de acesso por utilizador.
- A pré-visualização não equivale a publicação nem a pagamento.
- O preço apresentado deve identificar claramente custos iniciais, renovações, impostos e serviços adicionais.
- A escolha de domínio deve ser confirmada pelo cliente antes de qualquer registo.
- O pagamento só é considerado confirmado após validação do evento Stripe no servidor.
- Falhas parciais devem deixar a encomenda num estado explícito e recuperável, nunca publicar com dados inconsistentes.

## 4. Ciclo de vida do site

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Preview: dados mínimos válidos
  Preview --> Draft: editar
  Preview --> AwaitingPayment: aprovar proposta
  AwaitingPayment --> Paid: webhook validado
  AwaitingPayment --> PaymentReview: timeout / estado ambíguo
  PaymentReview --> Paid: reconciliação confirma
  PaymentReview --> AwaitingPayment: pagamento não confirmado
  Paid --> Provisioning: iniciar publicação
  Provisioning --> Active: publicação verificada
  Provisioning --> ProvisioningReview: falha parcial
  ProvisioningReview --> Active: reconciliação concluída
  Active --> Suspended: incumprimento / pedido autorizado
  Suspended --> Active: regularização
  Active --> Archived: encerramento
```

Os nomes acima são estados de referência conceptual. Antes de alterar enums ou dados existentes, verificar os estados reais no código e na base de dados.

## 5. Aquisição de oportunidades e parceiros

```mermaid
flowchart TD
  A[Fontes e ferramentas externas autorizadas] --> B[Pesquisa por scripts/bots externos]
  B --> C[Validação da origem, licença e base legal]
  C --> D[Filtragem e deduplicação]
  D --> E[Revisão humana quando necessária]
  E --> F[API de integração autenticada]
  F --> G[Registo de oportunidade]
  G --> H[Painel administrativo]
  H --> I{Aprovar?}
  I -- Não --> J[Rejeitar / registar motivo]
  I -- Sim --> K[Proposta e demonstração privada]
  K --> L[Contacto comercial permitido]
  L --> M{Interesse?}
  M -- Não --> N[Registar oposição e não contactar]
  M -- Sim --> O[Onboarding do cliente]
  O --> P[Pagamento confirmado]
  P --> Q[Registar conversão e atribuição]
```

- A aquisição externa é desacoplada da aplicação e não depende de scraping proibido.
- Não enviar mensagens em massa não solicitadas.
- Não recolher dados sem origem/base legal documentada.
- Parceiros podem referenciar oportunidades segundo regras aprovadas; não recebem credenciais DNA nem controlo do reseller account.
- Guardar origem, data, finalidade, consentimentos/oposições e histórico necessários à auditoria.

## 6. Arquitetura de domínios — destino

```mermaid
flowchart TD
  Customer[Cliente escolhe domínio] --> App[SiteFácil valida escolha e preço]
  App --> Consent[Confirma titular, preço e condições]
  Consent --> Paid[Pagamento confirmado]
  Paid --> Operation[Operação idempotente na base de dados]
  Operation --> Vercel[Vercel chama gateway autenticado]
  Vercel --> Gateway[Hetzner gateway — IPv4 fixo]
  Gateway --> DNA[DNA REST API — OTE primeiro]
  DNA --> Result[Resultado / referência do fornecedor]
  Result --> Reconcile[Reconciliação e atualização do estado]
  Reconcile --> DNS[Configuração DNS e associação à Vercel]
  DNS --> Verify[Verificação DNS e TLS]
  Verify --> Ready[Domínio ativo no site]
  Reconcile --> Review[Revisão manual em caso de estado ambíguo]
```

### Separação de responsabilidades

- **Vercel:** aplicação, endpoints internos e alojamento dos sites.
- **Hetzner:** gateway privado de saída com IPv4 fixo; não é o alojamento principal da aplicação.
- **Domain Name API:** pesquisa, preço, registo e operações suportadas pelo contrato/API.
- **Supabase:** registo durável das operações, idempotência, estado e auditoria.
- **DNS/Vercel:** configuração e verificação do domínio e TLS, após validação da API e dos fluxos.
- **Cliente:** titular legal e responsável por validar dados do registo.

### Regras de segurança e operação

1. Não misturar DNA REST API com Atak Domain API; endpoints, autenticação e payloads são distintos.
2. A conta atual apresenta DNA REST API com base URL `https://api.domainresellerapi.com/api/v1/`, headers `X-API-KEY` e `__reseller`; OTE deve ser confirmado no painel e documentação antes de execução.
3. Credenciais nunca no browser, Git, logs ou mensagens.
4. Autorizar apenas o IP público fixo efetivo do gateway, depois de o obter e validar.
5. O gateway deve autenticar a Vercel, validar schemas, aplicar rate limits, limitar destinos/endpoints e não funcionar como proxy aberto.
6. OTE e produção devem usar credenciais e configurações separadas.
7. Em timeout após operação potencialmente faturável, consultar o fornecedor e reconciliar antes de repetir.
8. Não ativar registos, renovações ou DNS em produção sem aprovação explícita e checklist de go-live.
9. Catálogo TLD, campos adicionais, períodos e preços devem ser obtidos dinamicamente; não assumir listas ou preços fixos.
10. Validar as políticas DNA/ICANN/registry aplicáveis e os contratos do cliente antes de aceitar encomendas.

## 7. Pagamentos e operações assíncronas

```mermaid
sequenceDiagram
  participant Browser as Browser do cliente
  participant App as Next.js / Vercel
  participant DB as Supabase
  participant Stripe
  participant Worker as Processador de operações
  Browser->>App: Solicita checkout
  App->>DB: Cria encomenda pendente
  App->>Stripe: Cria sessão com referência interna
  Stripe-->>Browser: Redireciona para checkout
  Stripe->>App: Webhook assinado
  App->>App: Verifica assinatura e evento
  App->>DB: Atualiza pagamento de forma idempotente
  App->>Worker: Disponibiliza operação elegível
  Worker->>DB: Reserva operação / lock idempotente
  Worker->>App: Executa provisioning
  App->>DB: Guarda resultado e auditoria
  App-->>Browser: Estado consultável na área do cliente
```

- Nunca confiar apenas em parâmetros enviados pelo browser.
- Verificar assinatura dos webhooks.
- Processar eventos repetidos sem duplicar efeitos.
- Persistir estado antes e depois de chamadas externas.
- Implementar reconciliação para eventos em falta e timeouts.
- Não guardar dados de cartão; Stripe trata os dados de pagamento.

## 8. Dados e limites de confiança

| Área | Dados principais | Regra de acesso |
|---|---|---|
| Conta | utilizador, perfil, permissões | RLS e validação server-side |
| Sites | conteúdo, modelo, estado, owner | só owner e funções autorizadas |
| Ficheiros | imagens e logótipos | buckets/policies por proprietário |
| Pagamentos | encomendas, referências Stripe, estado | escrita crítica no servidor |
| Domínios | nome, titular, datas, estado | owner e operações autorizadas |
| Operações | idempotency key, tentativas, resultado | serviço interno/admin autorizado |
| Leads | origem, estado, finalidade, oposição | equipa autorizada |
| Parceiros | referência, atribuição e comissão | âmbito limitado por parceiro |
| Auditoria | ator, ação, data, resultado | acesso restrito; sem segredos |

A estrutura real das tabelas e políticas deve ser confirmada nas migrações e no código antes de qualquer alteração.

## 9. Ambientes

| Ambiente | Objetivo | Fornecedor de domínios | Dinheiro / efeitos reais |
|---|---|---|---|
| Desenvolvimento local | desenvolvimento e mocks | simulador | proibidos |
| CI | lint, typecheck, testes | mocks | proibidos |
| Preview | validação isolada quando autorizada | mocks/OTE controlado | proibidos |
| Staging | ensaio operacional | OTE | sem registos pagos |
| Produção | clientes reais | DNA Live após aprovação | apenas ações confirmadas |

Não usar OTE como produção. Não usar credenciais Live em CI/Preview. A política atual do projeto restringe deploys Vercel a `main`; confirmar `vercel.json` antes de alterar.

## 10. Observabilidade e recuperação

Cada operação externa deve registar:
- identificador interno e chave idempotente;
- fornecedor e ambiente;
- tipo de operação;
- estado e timestamps;
- número de tentativas;
- código/identificador de resposta do fornecedor, sem credenciais;
- resultado de reconciliação;
- ator e consentimento relacionado.

Estados recomendados: `pending`, `processing`, `succeeded`, `failed`, `needs_review`, `cancelled`. Usar apenas se compatíveis com o modelo real; não introduzir enums sem migração aprovada.

Alertar para: webhook inválido, divergência pagamento/encomenda, operação externa sem confirmação, DNS não verificado, certificado pendente, renovação próxima e falhas repetidas.

## 11. Decisões e questões em aberto

| Tema | Decisão atual | Condição para fechar |
|---|---|---|
| Hosting da app | Vercel | Rever plano antes de uso comercial |
| Dados | Supabase | Rever RLS, backups e retenção |
| Pagamentos | Stripe | Auditar webhooks e reconciliação |
| Domínios | Domain Name API | confirmar API/conta, OTE, whitelist e contrato |
| Gateway | Hetzner | contratar apenas quando os testes reais forem necessários |
| IPv4 | Primary IPv4 Hetzner | adicionar à Secure IP list e confirmar OTE |
| DNS | adaptador separado | validar API e Vercel Domain API |
| SSL | TLS da plataforma | confirmar emissão/renovação automatizada |
| Email | fornecedor a confirmar | confirmar domínio remetente, SPF/DKIM/DMARC |
| Comercial | Portugal primeiro | termos, privacidade, faturação e plano Vercel |

## 12. Critérios de conclusão para um lançamento

- [ ] Onboarding completo e validado em telemóvel e desktop.
- [ ] Isolamento entre contas e RLS auditados.
- [ ] Pagamentos e webhooks idempotentes e reconciliáveis.
- [ ] Publicação e rollback testados.
- [ ] Domínios: titularidade, preços, consentimentos e políticas validados.
- [ ] DNA OTE testada ponta a ponta.
- [ ] Gateway autenticado, firewall, TLS, rate limit e logs sem segredos.
- [ ] DNS, propagação e TLS testados.
- [ ] Renovação, falhas e avisos testados.
- [ ] Termos, privacidade, faturação, suporte e retenção aprovados.
- [ ] Vercel e restantes fornecedores em planos compatíveis com uso comercial.
- [ ] Operações Live ativadas apenas após autorização explícita.

## 13. Como manter este documento

Atualizar este documento sempre que mudar:
- um fluxo de utilizador;
- uma integração ou fornecedor;
- uma tabela/enum/migração;
- uma variável de ambiente;
- um estado de operação;
- uma decisão de segurança ou compliance.

Não marcar uma funcionalidade como concluída apenas porque existe documentação ou um endpoint. Exigir evidência: testes, CI, resposta do fornecedor ou validação de produção.
