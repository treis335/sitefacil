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
