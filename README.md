# SiteFácil

Plataforma self-service para pequenos negócios criarem, personalizarem e publicarem um website profissional, sem terem de gerir alojamento ou infraestrutura.

O projeto está orientado inicialmente para o mercado português e para profissionais independentes, microempresas e negócios locais. O cliente escolhe uma atividade, explora propostas visuais, fornece os dados do negócio e prepara o seu website através da aplicação.

- **Repositório:** [treis335/sitefacil](https://github.com/treis335/sitefacil)
- **Produção:** [sitefacil-gamma.vercel.app](https://sitefacil-gamma.vercel.app/)
- **Galeria de modelos:** [Explorar modelos](https://sitefacil-gamma.vercel.app/modelos)
- **Documentação técnica:** [docs/INDICE.md](docs/INDICE.md)
- **Especificação OpenAPI:** [public/openapi.yaml](public/openapi.yaml)
- **Portal da API:** `/api` na aplicação publicada

> **Importante:** este README descreve o código existente e identifica separadamente as integrações ou operações que ainda dependem de validação. A presença de um ecrã, endpoint, migração ou documento não significa, por si só, que o serviço externo esteja configurado ou que a operação esteja ativa em produção.

## Índice

- [O produto](#o-produto)
- [Funcionalidades no repositório](#funcionalidades-no-repositório)
- [Direção visual da galeria](#direção-visual-da-galeria)
- [Tecnologias e serviços](#tecnologias-e-serviços)
- [Arquitetura e estrutura](#arquitetura-e-estrutura)
- [Rotas principais](#rotas-principais)
- [API para integrações](#api-para-integrações)
- [Configuração local](#configuração-local)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Comandos disponíveis](#comandos-disponíveis)
- [Qualidade e integração contínua](#qualidade-e-integração-contínua)
- [Base de dados e migrações](#base-de-dados-e-migrações)
- [Estado das integrações e limites de produção](#estado-das-integrações-e-limites-de-produção)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Documentação complementar](#documentação-complementar)
- [Como contribuir](#como-contribuir)

## O produto

O SiteFácil procura reduzir a complexidade de ter um website próprio:

1. O visitante explora atividades e modelos disponíveis.
2. Compara propostas visuais e abre a demonstração de uma atividade.
3. Introduz os dados do negócio, serviços, contactos e conteúdos.
4. Personaliza a apresentação e consulta uma pré-visualização.
5. Segue o fluxo de compra/publicação disponibilizado pela aplicação.
6. Gere a conta, os sites e os dados associados através da área reservada.

O produto inclui ainda ferramentas internas de administração, gestão de propostas, parceiros e integrações autorizadas.

## Funcionalidades no repositório

### Experiência pública e modelos

- Página inicial e páginas públicas de apresentação.
- Galeria de modelos organizada por atividade.
- Catálogo de **17 perfis de negócio**, com várias propostas visuais por atividade.
- Comparação de estilos diretamente na galeria: o visitante pode escolher uma direção visual e observar a alteração das miniaturas.
- Pesquisa de atividades com normalização de acentos e termos relacionados.
- Pré-visualizações com carregamento diferido, estados de carregamento e otimizações para mobile.
- Páginas de demonstração por atividade e páginas de apresentação orientadas a setores.
- Metadados e conteúdo SEO por página.

A galeria utiliza os dados e componentes em `src/lib/negocios.ts`, `src/components/EstilosPorAtividade.tsx`, `src/components/Miniatura.tsx` e `src/components/MiniLazy.tsx`. Os identificadores de estilos são mantidos como valores públicos para preservar compatibilidade com sites e ligações existentes.

### Direção visual da galeria

A galeria de modelos deve seguir uma direção **editorial, visual e orientada à demonstração do produto**. O objetivo é que cada proposta pareça um website real que o visitante consegue avaliar imediatamente — não uma miniatura perdida dentro de uma moldura demasiado grande.

#### Desktop

- Apresentar os modelos numa **grelha de dois cartões por linha**, com largura, alinhamento e espaçamento consistentes.
- Dar prioridade absoluta à pré-visualização: o website ocupa toda a zona superior do cartão e deve preencher a área disponível, sem margens ou espaços vazios desnecessários.
- Renderizar a composição desktop do website na miniatura, incluindo navegação, hero, imagem e tipografia com escala suficientemente grande para serem reconhecíveis.
- Colocar o nome do negócio, identificação do estilo e ação principal numa faixa inferior compacta e discreta.
- Manter os cartões visualmente coesos, com hierarquia clara, contraste cuidado, cantos e sombras subtis; a moldura nunca deve competir com o website apresentado.
- Adaptar a escala e a altura da pré-visualização à largura real do cartão, evitando conteúdo minúsculo ou cortado.

#### Mobile e tablet

- Preservar a experiência mobile existente quando se altera o layout desktop.
- Isolar alterações exclusivas de desktop a partir do breakpoint definido para a galeria; não introduzir regressões na composição, navegação ou interação mobile.
- Validar separadamente os tamanhos mobile, tablet e desktop.

#### Critérios para futuras alterações

- A pré-visualização do website é o elemento principal do cartão; não reduzir o website para dar protagonismo à moldura ou a painéis de informação.
- Evitar layouts desktop com cartões panorâmicos de uma coluna ou painéis laterais pesados, salvo decisão explícita de produto.
- Manter a grelha editorial de dois cartões por linha como referência aprovada para desktop.
- Qualquer mudança nesta direção deve ser comparada com a galeria aprovada e acompanhada por testes de regressão que garantam a preservação do mobile.
- Antes de integrar alterações visuais, confirmar CI, preview e comportamento nos principais breakpoints. Não declarar uma validação visual sem inspeção efetiva.


### Criação e gestão de sites

O código inclui:

- Formulários de criação e recolha dos dados do negócio.
- Editor de conteúdo e personalização do site.
- Gestão de textos, serviços, contactos, imagens, cores e redes sociais.
- Pré-visualização e apresentação do site publicado.
- Resolução de sites através de `/s/[slug]`.
- Suporte para encaminhamento de subdomínios quando `NEXT_PUBLIC_ROOT_DOMAIN` está configurado.
- Área de conta para consultar sites, compras, pedidos, dados pessoais e domínios.

A disponibilidade efetiva de cada operação depende da configuração dos serviços externos, das permissões da conta e do estado dos dados.

### Conta, administração e parceiros

- Autenticação e sessão através de Supabase Auth.
- Área reservada do cliente.
- Área administrativa para gestão de clientes, sites, compras, pedidos, propostas, oportunidades, integrações e operações.
- Área e mecanismos de referência de parceiros.
- Propostas privadas com ligação própria e prazo de validade.
- Registo e acompanhamento de oportunidades provenientes de integrações autorizadas.

### Ajuda e experiência de utilização

- Centro de Ajuda com conteúdos organizados por tarefa.
- Pesquisa de artigos de ajuda.
- Navegação adaptada a ecrãs móveis.
- Elementos de acessibilidade, estados de carregamento e suporte a movimento reduzido.
- PWA: manifesto, ícones e service worker.

## Tecnologias e serviços

| Camada | Tecnologia | Utilização |
|---|---|---|
| Framework | Next.js 15.5.29 | App Router, páginas, layouts e Route Handlers |
| Linguagem | TypeScript 5.6 | Tipagem da aplicação e lógica de negócio |
| Interface | React 18.3 | Componentes e interações |
| Estilos | CSS do projeto | Sistema visual responsivo e componentes de interface |
| Autenticação | Supabase Auth + `@supabase/ssr` | Sessões e identidade |
| Base de dados | Supabase PostgreSQL | Dados da aplicação e operações |
| Ficheiros | Supabase Storage | Imagens e ficheiros dos sites |
| Pagamentos | Stripe | Checkout e webhooks |
| Email | Resend | Email transacional |
| Domínios | Openprovider | Adaptador e operações existentes no código |
| Alojamento | Vercel | Aplicação Next.js e cron diário |
| Testes | Node.js test runner | Testes de regressão e contratos |

As dependências e versões efetivas encontram-se em `package.json` e `package-lock.json`. O projeto declara Node.js **22.x** em `package.json`.

## Arquitetura e estrutura

O projeto utiliza o **Next.js App Router**. A lógica de negócio está distribuída por Route Handlers, componentes e módulos em `src/lib`.

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                 # Pipeline de integração contínua
├── docs/                          # Arquitetura, operação, segurança e roadmap
├── public/
│   ├── fotos/                     # Recursos visuais
│   ├── icons/                     # Ícones PWA
│   ├── openapi.yaml               # Contrato da API pública
│   └── sw.js                      # Service worker
├── scripts/
│   ├── audit-templates.mjs        # Auditoria de templates
│   └── teste-local/               # Ferramentas e mocks locais
├── src/
│   ├── app/                       # App Router, páginas e APIs
│   ├── components/                # Componentes de interface
│   ├── lib/                       # Regras de negócio e integrações
│   └── middleware.ts              # Subdomínios e renovação de sessão
├── supabase/
│   └── migrations/                # Migrações SQL versionadas
├── tests/                         # Testes automatizados
├── .env.example                   # Modelo de configuração local
├── next.config.mjs
├── package.json
└── README.md
```

### Módulos relevantes

| Caminho | Responsabilidade |
|---|---|
| `src/lib/negocios.ts` | Catálogo de atividades, estilos e modelos |
| `src/lib/dadosSite.ts` | Dados e composição dos sites |
| `src/lib/auth.ts` | Autenticação, sessão e identidade |
| `src/lib/db.ts` / `dbAdmin.ts` | Acesso à base de dados |
| `src/lib/checkout.ts` / `checkoutPolicy.ts` | Regras de checkout |
| `src/lib/pagamentos.ts` | Cumprimento de compras e efeitos associados |
| `src/lib/stripe.ts` | Cliente Stripe |
| `src/lib/pricingPolicy.ts` | Regras de cálculo de preços |
| `src/lib/dominios/` | Fornecedores, titularidade, operações e DNS |
| `src/lib/integracaoToken.ts` | Validação e hash de chaves de integração |
| `src/lib/rateLimit.ts` | Limitação de pedidos |
| `src/lib/email.ts` | Envio de email transacional |
| `src/components/EditorSite.tsx` | Editor do site |
| `src/components/EstilosPorAtividade.tsx` | Pesquisa e comparação na galeria |
| `src/components/Miniatura.tsx` / `MiniLazy.tsx` | Pré-visualizações da galeria |
| `src/middleware.ts` | Encaminhamento de subdomínios e sessão |

## Rotas principais

As seguintes rotas estão presentes no App Router:

| Rota | Finalidade |
|---|---|
| `/` | Página inicial |
| `/modelos` | Galeria e comparação de modelos |
| `/modelo/[tipo]` | Demonstração de uma atividade |
| `/sites-para/[slug]` | Página pública orientada a um setor |
| `/s/[slug]` | Site publicado |
| `/entrar` | Autenticação |
| `/conta` | Área do cliente |
| `/conta/sites` | Sites do cliente |
| `/conta/sites/[id]` | Gestão de um site |
| `/conta/sites/[id]/editar` | Edição de um site |
| `/conta/compras` | Compras |
| `/conta/pedidos` | Pedidos |
| `/conta/dominios` | Gestão e consulta de domínios |
| `/ajuda` | Centro de Ajuda |
| `/parceiro` / `/parceiros` | Área e informação de parceiros |
| `/proposta/[token]` | Demonstração privada |
| `/api` | Portal de documentação da API |
| `/admin` | Área administrativa |

Existem outras páginas e endpoints auxiliares. A árvore completa e a implementação de cada rota podem ser consultadas em `src/app/`.

## API para integrações

O projeto disponibiliza uma API versionada para integrações autorizadas. A especificação OpenAPI 3.1 está em [public/openapi.yaml](public/openapi.yaml) e o portal de documentação está disponível em `/api`.

### Endpoints documentados

| Método | Endpoint | Finalidade |
|---|---|---|
| `POST` | `/api/v1/propostas` | Criar uma demonstração privada |
| `GET` | `/api/v1/propostas/{id}` | Consultar uma demonstração criada pela integração |
| `POST` | `/api/v1/oportunidades` | Registar uma oportunidade com origem declarada |
| `GET` | `/api/v1/oportunidades/{id}` | Consultar uma oportunidade própria e o estado associado |

### Autenticação e limites

- Autenticação através de `Authorization: Bearer <chave>`.
- As chaves são guardadas como hash; não devem ser incluídas no browser ou em repositórios.
- Cada integração tem permissões (*scopes*) e limites de utilização.
- Os registos são associados à integração que os criou.
- Os endpoints validam o corpo, o tamanho do pedido e os dados de origem.
- A API de oportunidades exige confirmação da ausência de website próprio e origem/licença declaradas.
- O registo de uma oportunidade não inicia contacto comercial nem cria automaticamente uma demonstração.
- Respostas de erro e limitação de pedidos estão descritas no contrato OpenAPI.

As integrações externas têm de respeitar as regras de origem dos dados, licenciamento, privacidade e anti-abuso. Não utilizar scraping proibido, consultas abusivas ou envio de mensagens não solicitadas.

## Configuração local

### Requisitos

- Node.js 22.x
- npm compatível com a versão de Node instalada
- Projeto Supabase para autenticação, base de dados e Storage
- Credenciais de teste Stripe para testar fluxos de pagamento
- Credenciais Resend apenas se for necessário testar envio de email

### Instalação

```bash
git clone https://github.com/treis335/sitefacil.git
cd sitefacil
npm ci
```

Criar o ficheiro local de ambiente a partir do exemplo:

```bash
cp .env.example .env.local
```

Preencher apenas as variáveis necessárias para o fluxo que se pretende testar. Não utilizar credenciais Live em desenvolvimento, CI ou previews.

Iniciar o servidor:

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

### Base de dados local

As migrações versionadas encontram-se em `supabase/migrations/`. Antes de configurar uma base de dados:

1. Ler as migrações pela ordem cronológica.
2. Rever as políticas RLS, funções, grants, índices e dependências.
3. Confirmar qual o projeto Supabase de destino.
4. Utilizar dados sintéticos em ambientes locais/de teste.

**Não executar migrações no projeto Supabase associado à produção sem autorização explícita e plano de validação.** A presença de um ficheiro SQL no repositório não prova que tenha sido aplicado remotamente.

## Variáveis de ambiente

O ficheiro [`.env.example`](.env.example) é a referência para a configuração local. As variáveis identificadas no exemplo são:

| Variável | Finalidade |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL público da aplicação |
| `NEXT_PUBLIC_ROOT_DOMAIN` | Domínio raiz para encaminhamento de subdomínios |
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_KEY` | Chave pública/anon do Supabase usada pelo servidor e cliente conforme o módulo |
| `SUPABASE_SERVICE_KEY` | Chave privilegiada, exclusivamente server-side |
| `STRIPE_SECRET_KEY` | Chave secreta Stripe |
| `STRIPE_WEBHOOK_SECRET` | Segredo de assinatura dos webhooks Stripe |
| `STRIPE_TAX_CODE` | Código fiscal opcional, sujeito a validação |
| `CRON_SECRET` | Proteção do endpoint cron |
| `RESEND_API_KEY` | Chave Resend |
| `EMAIL_FROM` | Remetente de email |
| `EMAIL_RESPONDER_A` | Endereço de resposta |
| `DOMINIOS_DADOS_TITULAR_KEY` | Chave Base64 para cifrar dados temporários de titularidade |
| `VERCEL_TOKEN` | Token Vercel para operações server-side |
| `VERCEL_PROJECT_ID` | Identificador do projeto Vercel |
| `VERCEL_TEAM_ID` | Identificador de equipa, quando aplicável |
| `STRIPE_API_BASE` | Base URL alternativa para testes locais com mocks |
| `RESEND_API_BASE` | Base URL alternativa para testes locais com mocks |
| `PAGAMENTO_SIMULADO` | Controlo de pagamentos simulados em testes locais |

Alguns módulos de integração de domínios têm configuração adicional específica do fornecedor, documentada em [docs/DOMINIOS.md](docs/DOMINIOS.md). O `.env.example` não contém todas as configurações possíveis de serviços externos.

**Nunca** colocar segredos em variáveis com prefixo `NEXT_PUBLIC_`, commits, logs, screenshots, issues ou mensagens. Não partilhar chaves privadas no chat.

## Comandos disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção Next.js |
| `npm run start` | Servidor para executar o build |
| `npm run audit:templates` | Auditoria de recursos e configuração visual dos templates |
| `npm run test:domains` | Executa a suite Node de testes declarada no projeto |

A suite `test:domains` contém testes para além de domínios: autenticação administrativa, operações de dados, DNS, integrações Openprovider, checkout, propostas, API, UX, modelos, editor, Ajuda, privacidade e outros contratos de regressão.

## Qualidade e integração contínua

A workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executa no GitHub Actions:

1. Checkout do repositório.
2. Configuração de Node.js 22 e cache npm.
3. `npm ci`.
4. `npm audit --audit-level=high`.
5. `npm run audit:templates`.
6. `npm run test:domains`.
7. `npm run build`.

A CI é acionada em pull requests dirigidos a `main` e em pushes para as branches configuradas no workflow.

A configuração `vercel.json` permite deployments automáticos da branch `main` e desativa deployments automáticos das restantes branches. Não assumir que uma branch de trabalho tem preview Vercel.

Um teste só deve ser descrito como aprovado quando existe um resultado verificável da execução. A existência de um script ou teste no repositório não significa que tenha sido executado.

## Base de dados e migrações

O esquema da aplicação é gerido através de migrações SQL em `supabase/migrations/`. O código utiliza, entre outras, áreas de dados para:

- perfis e identidade;
- sites e respetivos proprietários;
- compras e estados de pagamento;
- domínios e dados de titularidade;
- operações externas e respetiva idempotência;
- propostas privadas;
- integrações e respetivos scopes/logs;
- oportunidades e rastreio de conversões;
- entregas de email e quotas de imagens.

O esquema remoto, as políticas RLS e o estado de execução das migrações têm de ser verificados no projeto Supabase. Não inferir que uma migração foi executada por estar presente na pasta.

## Estado das integrações e limites de produção

Esta secção é especialmente importante para não confundir código preparado com operações comerciais ativas.

### Supabase

A integração de autenticação, base de dados e Storage está implementada no código. A configuração, as políticas remotas, backups e estado de todas as migrações devem ser confirmados no projeto associado.

### Stripe

Existem módulos de checkout, webhook, estado de pagamento, renovação e cumprimento de compras. O webhook valida a assinatura Stripe e o código trata eventos de conclusão, pagamentos assíncronos, expiração e reembolso.

A documentação atual do projeto mantém o Stripe Live e a ativação comercial sujeitos a revisão. Não assumir que pagamentos reais, renovações automáticas ou todos os cenários de reconciliação estão aprovados apenas porque os endpoints existem.

### Email

Existe integração com Resend para comunicações transacionais. A configuração do domínio remetente, SPF, DKIM, DMARC e credenciais deve ser verificada no fornecedor antes de envio real.

### Domínios e DNS

- O código contém uma integração **Openprovider** e módulos de pesquisa, titularidade, registo em sandbox, operações idempotentes e diagnóstico DNS.
- O registo de domínio implementado no adaptador está limitado a operações de sandbox; não está ligado como autorização geral para registos Live.
- O projeto tem documentação de preparação para a **Domain Name API (DNA REST API)**, mas isso não significa que exista um adaptador DNA ativo ou que a transição do Openprovider esteja concluída.
- Não confundir DNA REST API com Atak Domain API.
- Não comprar, registar, renovar, transferir ou alterar DNS de domínios reais sem validação do fornecedor, conformidade contratual e aprovação explícita.
- O cliente deve ser o titular legal do domínio. Os dados de registo têm de ser verdadeiros e atualizados.
- OTE/testes e produção devem permanecer separados. Nunca utilizar ambiente de teste como produção.

Documentos de referência: [DOMINIOS.md](docs/DOMINIOS.md), [DOMAIN-NAME-API-COMPLIANCE.md](docs/DOMAIN-NAME-API-COMPLIANCE.md) e [DOMAIN-NAME-API-OTE-TEST-PLAN.md](docs/DOMAIN-NAME-API-OTE-TEST-PLAN.md).

### Preços e situação legal

Existem valores de configuração e uma política comercial documentada, mas **os valores ainda precisam de reconciliação antes de serem comunicados como preços finais**:

- `src/lib/config.ts` contém atualmente valores de apresentação de 99 € e 60 €, explicitamente comentados como não aprovados comercialmente.
- `docs/POLITICA-PRECOS-E-DOMINIOS.md` documenta outra política comercial, incluindo preço de tabela, oferta fundador e renovação.
- A política de preços no código, checkout, contratos e documentação deve ser alinhada antes de aceitar pagamentos comerciais.

A identificação da empresa em `src/lib/config.ts` ainda contém campos por preencher e `LEGAL_REVISAO_APROVADA` está definido como `false`. Os documentos legais não devem ser considerados finais nem publicados como aprovados até existir revisão e aprovação efetivas.

## Segurança e privacidade

Princípios obrigatórios para desenvolvimento e operação:

- Segredos exclusivamente no servidor.
- Verificação de assinatura dos webhooks Stripe.
- Validação de utilizador, papel, propriedade do recurso e origem em cada API/Server Action.
- RLS e princípio do menor privilégio no Supabase.
- Chaves de integração guardadas como hash, com scopes e rate limits.
- Validação do tamanho e conteúdo dos pedidos.
- Não expor dados pessoais desnecessários em respostas de API.
- Não guardar dados de cartão.
- Não repetir operações externas potencialmente faturáveis sem reconciliação quando o resultado anterior é ambíguo.
- Registar auditoria operacional sem incluir credenciais.
- Respeitar consentimento, finalidade, retenção, oposição e obrigações legais aplicáveis.
- Não utilizar scraping proibido nem fontes sem autorização/licença.

O middleware renova sessões em áreas reservadas e trata encaminhamento de subdomínios, mas **não substitui a autorização** dentro de cada endpoint ou ação. A revisão integral de permissões e RLS continua a ser uma tarefa de auditoria.

## Documentação complementar

| Documento | Conteúdo |
|---|---|
| [Índice da documentação](docs/INDICE.md) | Entrada para toda a documentação |
| [Arquitetura global](docs/ARQUITETURA-GLOBAL.md) | Componentes, fluxos, limites e destino arquitetural |
| [Mapa da implementação](docs/MAPA-IMPLEMENTACAO.md) | Ficheiros, APIs, pagamentos, domínios e lacunas |
| [Auditoria de segurança e fluxos](docs/AUDITORIA-SEGURANCA-E-FLUXOS.md) | Riscos e prioridades de revisão |
| [Guia de trabalho](docs/GUIA-DE-TRABALHO.md) | Regras para desenvolvimento, revisão e entrega |
| [Roadmap](docs/ROADMAP.md) | Prioridades, bloqueios e decisões |
| [API e integrações](docs/API-INTEGRACOES.md) | Contratos e integrações |
| [Domínios](docs/DOMINIOS.md) | Implementação existente e operações de domínio |
| [Conformidade DNA](docs/DOMAIN-NAME-API-COMPLIANCE.md) | Obrigações do reseller agreement |
| [Plano de testes DNA OTE](docs/DOMAIN-NAME-API-OTE-TEST-PLAN.md) | Validação antes de produção |
| [Política de preços e domínios](docs/POLITICA-PRECOS-E-DOMINIOS.md) | Política comercial documentada |
| [Fiabilidade Stripe](docs/PLANO-FIABILIDADE-STRIPE.md) | Idempotência, webhooks e reconciliação |
| [Plano de lançamento](docs/PLANO-LANCAMENTO-15-DIAS.md) | Preparação e critérios de lançamento |

## Como contribuir

1. Ler este README e [docs/INDICE.md](docs/INDICE.md).
2. Ler a arquitetura e os documentos da área que vai ser alterada.
3. Confirmar o comportamento real no código e nas migrações.
4. Criar uma branch descritiva a partir da `main` atual.
5. Implementar alterações pequenas e coerentes.
6. Atualizar testes e documentação afetada.
7. Rever o diff, procurar segredos e regressões.
8. Abrir uma pull request com objetivo, alterações, riscos, testes executados e limitações.
9. Aguardar CI aprovada e revisão antes do merge.
10. Após o merge, confirmar CI da `main` e deployment quando aplicável.

### Regras que não devem ser ultrapassadas

- Não executar migrações no Supabase do proprietário sem autorização explícita.
- Não alterar autenticação, autorização, pagamentos ou dados sensíveis sem autorização explícita.
- Não ativar compras, renovações ou alterações DNS Live sem aprovação.
- Não criar infraestrutura paga sem análise e aprovação.
- Não remover integrações antigas antes de mapear dependências.
- Não afirmar que um teste, deployment, operação externa ou inspeção visual passou sem evidência.
- Não partilhar nem solicitar segredos.

---

**Estado deste README:** revisto com base na árvore e no código da branch `main` no commit `fae3868496801a9b91767715159988109b2c8d2b`. Para o estado mais recente de cada fluxo, prevalecem o código, os testes e os documentos específicos atualizados.
