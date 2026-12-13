# Domínios próprios no SiteFácil

## Decisões técnicas

- Um único fornecedor inicial: Openprovider.
- Adaptador isolado em `src/lib/dominios/openprovider.ts`; a aplicação depende da interface em `types.ts`, não dos detalhes do fornecedor.
- Primeiro lançamento limitado a `.pt` e `.com`.
- A conta SiteFácil existente identifica o cliente. Não há novo registo.
- O cliente é o titular do domínio; o SiteFácil guarda apenas o identificador técnico do contacto no registrar.
- O estado e a titularidade do domínio são separados do estado de publicação/alojamento do site.
- Compras, pagamentos e renovações não são ativados nesta fase.

## Configuração

Variáveis exclusivamente do servidor:

| Variável | Descrição |
| --- | --- |
| `OPENPROVIDER_MODE` | `sandbox` ou `production`; por omissão usa `sandbox` |
| `OPENPROVIDER_USERNAME` | Utilizador API |
| `OPENPROVIDER_PASSWORD` | Palavra-passe API |
| `OPENPROVIDER_API_URL` | Opcional; se definida, tem de corresponder exatamente ao endpoint HTTPS do modo selecionado |

Sandbox (modo predefinido e recomendado durante o desenvolvimento):
- Base URL: `https://api.sandbox.openprovider.nl/v1beta`
- Criar uma conta de sandbox separada.
- Ativar acesso API no contacto da conta.

Produção (só ativar explicitamente com `OPENPROVIDER_MODE=production`):
- Base URL: `https://api.openprovider.eu/v1`
- Exige conta reseller ativa, acesso API habilitado e eventuais contratos de registry assinados.
- A produção só deve ser ativada depois de validar custos, faturação, dados do titular e processo de renovação.

## Segurança da autenticação

- O token bearer é reutilizado apenas até perto da validade indicada por `expires_at`, quando o fornecedor a devolve.
- Se a resposta não incluir uma validade interpretável, a cache é limitada a 15 minutos; não assumimos uma validade fixa longa.
- A cache é isolada por endpoint, utilizador, palavra-passe e IP configurado.
- As credenciais e tokens permanecem exclusivamente no servidor.

## Migração

Executar `supabase/migrations/20261216000000_dominios.sql` no SQL Editor do Supabase.

## API implementada

`POST /api/dominios/disponibilidade`

Requer sessão autenticada e origem válida. Recebe `{ "nome": "minhaempresa" }` e consulta a disponibilidade de `.pt` e `.com`. Tem rate limit partilhado no Postgres. Se as credenciais ainda não existirem, devolve estado de preparação sem inventar disponibilidade.

## Ainda não ativado

- Registo, transferência e renovação de domínios.
- Criação/validação de contactos titulares.
- Pagamento e comissões.
- Associação automática à Vercel e configuração DNS.
- Renovação automática e notificações.

Estas operações dependem da conta de revenda, validação do fluxo de titularidade e integração com o projeto Vercel. Nenhuma compra real é possível nesta fase.
