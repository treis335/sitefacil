# SiteFácil

> **Entrada principal da documentação:** antes de alterar código, consultar [docs/INDICE.md](docs/INDICE.md), [arquitetura global](docs/ARQUITETURA-GLOBAL.md), [guia operacional](docs/GUIA-DE-TRABALHO.md) e [roadmap](docs/ROADMAP.md). Estes documentos distinguem arquitetura pretendida de funcionalidades efetivamente implementadas.

## Documentação e método de trabalho

- [Índice de documentação](docs/INDICE.md)
- [Arquitetura global e fluxogramas](docs/ARQUITETURA-GLOBAL.md)
- [Guia operacional para contribuidores e agentes](docs/GUIA-DE-TRABALHO.md)
- [Roadmap mestre, decisões e bloqueios](docs/ROADMAP.md)
- [Domínios e DNS](docs/DOMINIOS.md)
- [Conformidade Domain Name API](docs/DOMAIN-NAME-API-COMPLIANCE.md)
- [Plano de testes DNA OTE](docs/DOMAIN-NAME-API-OTE-TEST-PLAN.md)
- [API e integrações](docs/API-INTEGRACOES.md)
- [Propostas](docs/PROPOSTAS.md)

**Regra de leitura:** este README contém também notas históricas de implementação. Quando uma nota antiga divergir da arquitetura e do roadmap atuais, não a aplicar automaticamente; confirmar primeiro o código, as migrações e a documentação específica. Nunca presumir que um fluxo documentado está ativo em produção.

---

Loja simples: o cliente escolhe o tipo de negócio, vê o template, preenche os dados, "compra" (pagamento de teste) e o site fica online.

## Fluxo
`/` → `/modelo/[tipo]` (template de exemplo) → `/comprar/[tipo]` (formulário + pré-visualização) → pop-up de pagamento de teste → site criado em `/s/[slug]` (ou `slug.dominio.com`).

## Pôr a funcionar (1 vez)
1. **Supabase:** SQL Editor → colar `supabase/migrations/20261205000000_sites.sql` → Run.
2. **Vercel:** Project → Settings → Environment Variables:
   - `SUPABASE_URL` = URL do projeto Supabase
   - `SUPABASE_KEY` = chave pública (publishable/anon)
   - `NEXT_PUBLIC_ROOT_DOMAIN` = (só quando houver domínio com wildcard; senão deixar vazio)
3. Redeploy.

### Subdomínio por cliente (`nome.omeudominio.pt`)
Já está tudo no código; só fica desligado até haver domínio. Quando tiver:
1. Comprar o domínio (por exemplo `omeudominio.pt`).
2. Vercel → Project → Settings → Domains: adicionar `omeudominio.pt` e `*.omeudominio.pt`, e apontar os nameservers do domínio para a Vercel (ou delegar só a validação do certificado, como a Vercel indicar).
3. Vercel → Environment Variables: `NEXT_PUBLIC_ROOT_DOMAIN` = `omeudominio.pt` (sem https nem www) e `NEXT_PUBLIC_SITE_URL` = `https://omeudominio.pt`. Fazer Redeploy.
4. Testar: abrir `https://nome-de-um-site.omeudominio.pt`. Os sites antigos passam a abrir também aí; `/s/nome` continua a funcionar.
Nomes reservados (www, app, admin, api, etc. em `src/lib/subdominio.ts`) nunca são de clientes. Nota: o plano Hobby da Vercel é para uso não comercial; confirmar os termos antes de cobrar clientes.

Local: `npm install && npm run dev` (com `.env.local` igual ao `.env.example`).

## Onde mexer
| Ficheiro | Para quê |
|---|---|
| `src/lib/config.ts` | Nome da marca e preço |
| `src/lib/negocios.ts` | Tipos de negócio (cor, título, serviços, exemplo). Novo negócio = 1 objeto |
| `src/components/SiteView.tsx` | Template do site |
| `src/lib/db.ts` | Única ligação à base de dados |
| `src/app/api/sites/route.ts` | Cria o site (com Stripe passa a correr no webhook) |
| `src/middleware.ts` | `slug.dominio.com` → `/s/slug` |

## Próximos passos
1. Stripe Checkout + webhook (troca o pop-up de teste)
2. Remover a política de insert público em `sites` e criar sites só no servidor (chave secreta)
3. `/admin` com password para ver vendas e corrigir sites
4. Domínio próprio com wildcard `*.dominio.com` na Vercel
5. Fotos/logótipo, mais tipos de negócio, email com o link do site

## Variáveis de ambiente (Vercel)
| Nome | Para quê |
|---|---|
| `SUPABASE_URL`, `SUPABASE_KEY` | Base de dados (chave pública) |
| `SUPABASE_SERVICE_KEY` | Chave secreta, só para o `/admin` (Supabase > Project Settings > API > service_role) |
| `ADMIN_PASSWORD` | Palavra-passe do `/admin` (8+ caracteres) |
| `NEXT_PUBLIC_ROOT_DOMAIN` | Domínio com wildcard para subdomínios (opcional) |

SQL a correr no Supabase, por ordem: tudo em `supabase/migrations/`.


## App instalável (PWA)
O SiteFácil pode ser instalado no telemóvel ou no computador e abre diretamente na conta.
- **Ficheiros:** `src/app/manifest.ts` (nome, cores, ícones, atalhos), `public/icons/` (192, 512, maskable e Apple), `public/sw.js` (service worker), `src/components/RegistarSW.tsx` e `src/components/InstalarApp.tsx` (cartão "Instalar" na conta; no iPhone explica os dois toques).
- **O que o service worker guarda:** só ficheiros estáticos (código com hash, ícones, fotos de exemplo, fontes). **Nunca** guarda páginas, conta, API, administração, compra nem sites de clientes. Sem rede, mostra uma página "Sem ligação" própria.
- **Só no SiteFácil:** não é registado nos sites dos clientes (`/s/…`, subdomínios, `/embed`) e só corre em produção.
- **Atualizar:** ao mudar o `sw.js`, subir a constante `VERSAO` (apaga as caches antigas).
- **Testar:** `npm run build && npm start`, abrir no Chrome, DevTools > Application > Manifest / Service Workers; no Android, menu > Instalar app.

## Velocidade da área da conta
Cada pedido à base de dados custa um "salto" até ao Supabase (e a Vercel tem de estar na mesma região, ver abaixo). Regras para não voltar a ficar lento:
- **Nada em série sem necessidade:** a sessão é lida do cookie (sem rede), e a confirmação da sessão (`getUser`) e o perfil vão **em paralelo** (`src/lib/auth.ts`). O middleware só renova o token (`getSession`), não confirma de novo.
- **Ligar sites comprados antes de haver conta** (`reivindicar_sites`) faz-se **uma vez, ao entrar** (`/auth/callback` e `/api/auth/verificar`), não em cada página.
- **Cada página pede só o que mostra** (`carregarConta(sb, { compras: false, pedidos: false })`).
- **Região:** em Vercel > Settings > Functions, a região das funções deve ser a mais próxima da região do projeto Supabase (Supabase > Project Settings > General). Se estiverem em continentes diferentes, cada chamada ganha ~100 ms.
- **Medir:** ambiente local com latência simulada: `LOG=1 ATRASO_MS=80 node scripts/teste-local/mock-supabase.js` mostra no log todas as chamadas feitas por cada página.

## Conta de teste LOCAL (só para desenvolvimento) — REMOVER antes do lançamento
Serve para ver o painel da conta, o editor e as compras por dentro, **sem tocar no Supabase real**. Não existe nenhuma conta de teste no Supabase de produção nem na Vercel, e nada disto é usado em produção.
- **O que é:** uma base de dados Postgres local (`/tmp/sitefacil-pg`) com as migrações e uma conta `teste@sitefacil.local` (2 sites, 2 compras, 1 pedido), mais um servidor que imita o Supabase em `http://localhost:54321` e devolve sempre essa sessão.
- **Como usar:** `bash scripts/teste-local/arrancar.sh` e depois `SUPABASE_URL=http://localhost:54321 SUPABASE_KEY=teste SUPABASE_SERVICE_KEY=teste npm run dev`. Para entrar no browser, criar o cookie que `node scripts/teste-local/cookie.js` imprime (nos testes automáticos usa-se `cookie.js` diretamente).
- **Como remover tudo:** apagar a pasta `scripts/teste-local/` e esta secção do README. Mais nada depende dela (não há código da app, variáveis na Vercel nem tabelas no Supabase ligadas a isto). Opcional: `rm -rf /tmp/sitefacil-pg`.
- **Aviso:** os ficheiros `00-stubs.sql` e `99-seed.sql` nunca devem ser corridos no Supabase real.

## Pagamentos (Stripe, modo de teste primeiro)

Pagamentos únicos (sem subscrições) através do Stripe Checkout alojado. O site só fica público quando o **webhook** confirma o pagamento; o regresso do browser nunca publica nada.

**Variáveis na Vercel** (depois de as pôr, fazer Redeploy):

| Variável | Para quê |
|---|---|
| `STRIPE_SECRET_KEY` | `sk_test_...` (teste) ou `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` do endpoint de webhook |
| `CRON_SECRET` | texto aleatório longo; protege a limpeza diária de rascunhos |
| `PAGAMENTO_SIMULADO=1` | opcional, **só staging**: sem Stripe, o site fica logo online (pagamento de teste antigo) |

Sem `STRIPE_SECRET_KEY` (e sem `PAGAMENTO_SIMULADO`) a compra mostra "Pagamentos em preparação".

**Stripe Dashboard:** ativar os métodos em *Settings > Payment methods* (cartão, MB WAY, Multibanco, PayPal; o Checkout mostra só o que estiver ativo). Criar um endpoint de webhook em `https://O-SEU-SITE/api/stripe/webhook` com os eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` e `charge.refunded`.

**Base de dados:** correr `supabase/migrations/20261214000000_stripe.sql` no SQL Editor (pode correr-se mais de uma vez). Remove a criação pública de sites, só deixa o público ver sites `publicado` e cria a função `cumprir_compra` (idempotente, só a chave de serviço a pode chamar).

**Como funciona:** `POST /api/sites` cria o site `pendente` + compra `pendente` (valor vem de `config.ts`) → fotos enviadas → `POST /api/stripe/checkout` cria a sessão → webhook → `cumprir_compra` publica o site e fixa `renova_em = agora + 12 meses`. Renovar: `POST /api/stripe/renovar` (`renova_em = max(agora, renova_em) + 12 meses`). Rascunhos pendentes há mais de 48 h, sem pagamento em curso, são apagados (com as fotos) por `/api/cron/diario` (diário, `vercel.json`).

**Testar com o Stripe CLI:** `stripe listen --forward-to localhost:3000/api/stripe/webhook` (copiar o `whsec_` que mostra para `STRIPE_WEBHOOK_SECRET`). Cartão de teste `4242 4242 4242 4242`, qualquer data futura e CVC. Para MB WAY/Multibanco/PayPal usar os dados de teste da documentação do Stripe.

**Testes locais (sem Stripe real):** `scripts/teste-local/mock-stripe.js` imita o mínimo da API (porta 54323; usar `STRIPE_API_BASE=http://localhost:54323` e uma `STRIPE_SECRET_KEY` qualquer `sk_test_...`). `STRIPE_API_BASE` só existe para isto; não definir em produção. Faz parte do ambiente de teste local e sai com ele (ver secção "REMOVER antes do lançamento").

**Código fiscal do produto:** cada pagamento leva `tax_code` (por defeito `txcd_10000000`, "serviços fornecidos eletronicamente", a categoria geral). Se a conta Stripe tiver o tratamento de impostos ativo, o Stripe exige-o. Pode mudar-se com a variável `STRIPE_TAX_CODE` (lista de códigos na documentação do Stripe Tax). Escolher o código certo e o tratamento de IVA é uma decisão a confirmar com o contabilista antes do lançamento.

**Preço final com IVA incluído:** o preço de `config.ts` é o que o cliente paga. Cada pagamento é enviado com `tax_behavior: "inclusive"`, por isso o Stripe tira o IVA de dentro do valor em vez de o somar (testado em modo de teste: sem isto, 99 € passou a 121,77 €). O servidor continua a recusar qualquer pagamento cujo total não seja igual ao esperado.

## Emails (Resend) e fim de alojamento

**Variáveis na Vercel:** `RESEND_API_KEY` (`re_...`), `EMAIL_FROM` (ex.: `SiteFácil <ola@o-teu-dominio.pt>`) e, opcional, `EMAIL_RESPONDER_A` (para onde vão as respostas dos clientes). Sem `RESEND_API_KEY` nada é enviado (fica só no registo `[email]`) e nada rebenta.

**Atenção ao domínio:** sem um domínio verificado no Resend, só se pode enviar de `onboarding@resend.dev` e **apenas para o email da tua própria conta Resend**. Serve para testar. Para enviar aos clientes é preciso comprar o domínio e verificá-lo no Resend (*Domains*, com os registos DNS que ele indica).

**Base de dados:** correr `supabase/migrations/20261215000000_emails.sql` (tabela `emails_enviados`: a chave única impede enviar o mesmo aviso duas vezes).

**Que emails existem:** confirmação de compra e de renovação (enviados pelo webhook, quando o pagamento é cumprido); lembretes 30, 7 e 1 dia antes de o alojamento terminar; "o alojamento terminou" (o site fica online mais `DIAS_TOLERANCIA` = 7 dias, em `config.ts`); "o site saiu do ar". Só recebem estes avisos sites `publicado` com email de conta; pendentes e suspensos não.

**Cron diário** (`/api/cron/diario`, 03:30 UTC, `vercel.json`; precisa de `CRON_SECRET`): apaga rascunhos antigos e envia os avisos. Na Hobby os crons só correm 1x por dia, o que chega.

**Sair do ar:** não se muda o estado do site. A página pública `/s/[slug]` mostra "temporariamente indisponível" quando passou `renova_em` + tolerância (a cache é de 5 minutos). Renovar volta a pô-lo online sem mais nada, porque o webhook já revalida a página.

**Testes locais:** `scripts/teste-local/mock-resend.js` (porta 54324; `RESEND_API_BASE=http://localhost:54324`, qualquer `RESEND_API_KEY` que comece por `re_`). Faz parte do ambiente de teste local e sai com ele.
