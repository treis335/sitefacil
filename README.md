# SiteFácil (nome provisório)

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
