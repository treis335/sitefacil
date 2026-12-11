# Contas: como ativar (uma vez)

1. **SQL**: no Supabase, SQL Editor, correr `migrations/20261209000000_contas.sql`.
2. **Email do código**: Authentication > Email Templates > *Magic Link*. No corpo, mostrar o código com `{{ .Token }}`
   (ex.: "O seu código de acesso: {{ .Token }}"). Pode manter também o link `{{ .ConfirmationURL }}`.
3. **URLs**: Authentication > URL Configuration. *Site URL* = o endereço da app. Em *Redirect URLs* juntar `<endereço da app>/auth/callback`.
4. **Variáveis na Vercel**: `SUPABASE_URL`, `SUPABASE_KEY` (pública) e `SUPABASE_SERVICE_KEY` (secreta). `NEXT_PUBLIC_SITE_URL` com o endereço final.
5. **Entrar com Google** (opcional, recomendado):
   - Google Cloud Console > APIs e serviços > Ecrã de consentimento OAuth: tipo *Externo*, nome da app, email de apoio.
   - Credenciais > Criar credenciais > ID de cliente OAuth > *Aplicação Web*.
     Em *URIs de redirecionamento autorizados* pôr: `https://ehvydrfccjvqaxvhhywl.supabase.co/auth/v1/callback`
   - Supabase > Authentication > Providers > Google: ativar e colar o *Client ID* e o *Client Secret*.
   - O botão "Continuar com Google" só aparece na app depois de o fornecedor estar ativado (pode demorar 1 minuto).
   - Em Providers > Email, manter *Confirm email* ligado: é o que impede alguém de ficar com o site de outra pessoa.
   - O Supabase liga automaticamente a conta Google à conta por email se o email for o mesmo.
6. **Email a sério**: o email padrão do Supabase tem limite baixo. Antes de lançar, ligar SMTP próprio (Authentication > SMTP Settings).
7. **Papéis** (admin/parceiro): ver os exemplos no fim da migração. Ninguém consegue mudar o próprio papel.

Compras feitas antes das contas não têm dono: ligar com
`insert into public.sites_donos (site_id, email_conta) select id, 'email@cliente.pt' from public.sites where slug = 'o-slug';`

Textos editáveis: correr também `migrations/20261211000000_textos.sql` (acrescenta a coluna `textos` aos sites). Sem ela, a edição de textos fica desativada mas o resto funciona.

Fotos e logótipo: correr também `migrations/20261212000000_imagens.sql` (coluna `imagens` e armazenamento público `sites`). Sem ela, o painel de fotos fica desativado mas o resto funciona.

## Administração (/admin)
- Entra-se com uma conta de administrador (menu da conta > Administração) ou, como alternativa, com a palavra-passe ADMIN_PASSWORD.
- Tornar uma conta administradora (SQL Editor): `update public.perfis set papel = 'admin' where id = (select id from auth.users where email = 'o-teu-email@exemplo.pt');`
- Sem a variável SUPABASE_SERVICE_KEY o admin não abre.
