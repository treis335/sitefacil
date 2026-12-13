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
- Base URL: `https://api.openprovider.eu/v1beta`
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

## Integração Vercel (preparada, ainda não ativada)

O adaptador `src/lib/dominios/vercel.ts` prepara a associação de domínios ao projeto de alojamento sem expor credenciais ao browser.

Variáveis exclusivamente do servidor:

| Variável | Descrição |
| --- | --- |
| `VERCEL_TOKEN` | Access Token com permissões para gerir os domínios do projeto |
| `VERCEL_PROJECT_ID` | ID ou nome do projeto Vercel que serve os sites |
| `VERCEL_TEAM_ID` | Opcional; obrigatório na prática quando o projeto pertence a uma equipa |

O adaptador:
- Consulta primeiro se o domínio já está associado ao projeto.
- Adiciona o domínio apenas quando ainda não existe.
- Em caso de conflito, confirma novamente a associação antes de considerar a operação concluída.
- Permite pedir nova verificação e voltar a consultar o estado.
- Limita a operação aos domínios principais `.pt` e `.com`.

A associação usa a API de domínios do projeto Vercel. A verificação DNS continua a depender dos registos recomendados pela Vercel e do fornecedor DNS. Depois da configuração DNS estar correta e verificada, a Vercel trata do certificado SSL automaticamente. O adaptador ainda não altera DNS nem publica alterações no fluxo do cliente.

**Importante:** este módulo ainda não é chamado por compras, cron ou páginas da conta. Mesmo com as variáveis definidas, não inicia qualquer registo, compra, cobrança ou alteração automática por si só.

O adaptador também consulta `GET /v6/domains/{domain}/config` através de `consultarConfiguracaoDns()`. A resposta disponibiliza os valores IPv4/CNAME recomendados para aquele domínio e o indicador `misconfigured`. O SiteFácil deve usar esses valores devolvidos pela Vercel, nunca assumir um IP ou CNAME fixo.

Esta consulta é apenas de diagnóstico: não cria, substitui ou elimina registos DNS. Antes de ativar alterações DNS automáticas, o fluxo terá de:
- Confirmar que a zona DNS é gerida pelo SiteFácil/Openprovider.
- Ler e preservar registos existentes, incluindo MX, SPF, DKIM, DMARC e verificações de terceiros.
- Acrescentar ou atualizar apenas os registos estritamente necessários para o site.
- Voltar a consultar a Vercel e só avançar quando a configuração estiver válida.


## Próxima integração necessária

Antes de ligar o fluxo completo, falta implementar e testar:
1. Registo do domínio e contacto do titular no Openprovider, em sandbox.
2. Configuração DNS idempotente no fornecedor e validação dos registos requeridos pela Vercel.
3. Resolução segura do domínio recebido para o site correto na rota pública, sem afetar os subdomínios SiteFácil.
4. Máquina de estados e tentativas automáticas com registo de erros recuperáveis.
5. Teste ponta a ponta em sandbox, incluindo HTTPS, antes de qualquer ativação comercial.

## Resolução de domínios próprios no SiteFácil

O endereço principal da aplicação resolve o site do cliente quando:
- O pedido chega num domínio principal `.pt` ou `.com` válido.
- O domínio existe na tabela `dominios` com estado `ativo`.
- O site associado está publicado.

A resolução é feita no servidor, através da relação entre `dominios.site_id` e `sites.id`, usando a chave de serviço apenas no servidor. Domínios ainda em registo/configuração, não associados ou não publicados não são servidos como sites ativos. O SiteFácil mantém a página principal nos seus próprios hosts e subdomínios.

O alojamento do site continua sujeito à mesma data de renovação e período de tolerância usados no endereço SiteFácil. O conteúdo é renderizado pelo mesmo componente `SiteView`, incluindo metadata SEO e dados estruturados do negócio.

Esta parte não configura DNS, não associa por si só um domínio à Vercel e não altera registos do fornecedor. O estado `ativo` só deve ser atribuído depois de o processo de registo, DNS, verificação e HTTPS estar concluído.

## Ainda não ativado

- Registo, transferência e renovação de domínios.
- Criação/validação de contactos titulares.
- Pagamento e comissões.
- Associação automática à Vercel e configuração DNS.
- Renovação automática e notificações.

Estas operações dependem da conta de revenda, validação do fluxo de titularidade e integração com o projeto Vercel. Nenhuma compra real é possível nesta fase.
