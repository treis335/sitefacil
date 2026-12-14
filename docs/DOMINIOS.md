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
- Base URL: `https://api.sandbox.openprovider.nl/v1`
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

Executar pela ordem indicada no SQL Editor do Supabase:

1. `supabase/migrations/20261216000000_dominios.sql` — tabela principal de domínios.
2. `supabase/migrations/20261217000000_dominios_validacao_pendente.sql` — estado de validação do titular.
3. `supabase/migrations/20261218000000_dados_titular_dominio_temporarios.sql` — armazenamento temporário cifrado.
4. `supabase/migrations/20261219000000_operacoes_customer_idempotentes.sql` — bloqueio persistente e reconciliação de criação de titulares.
5. `supabase/migrations/20261220000000_operacoes_registo_idempotentes.sql` — bloqueio persistente e reconciliação do registo de domínios.
6. `supabase/migrations/20261221000000_confirmacao_registo_atomica.sql` — confirmação atómica e idempotente do registo.

## Sugestões automáticas de nomes

A pesquisa usa o serviço `POST /domains/suggest-name` do Openprovider com:
- Idioma português (`por`).
- Extensões limitadas a `.pt` e `.com`.
- Até quatro sugestões adicionais.
- Pesquisa sensível ao nome do negócio (`sensitive: true`).

As sugestões não são consideradas disponíveis só por terem sido devolvidas pelo serviço de nomes. O SiteFácil junta-as às duas opções diretas (`nome.pt` e `nome.com`) e consulta novamente a disponibilidade e os preços de todas, incluindo renovação anual quando disponível. A interface identifica as alternativas com a etiqueta `Sugestão`.

Se o serviço de sugestões estiver temporariamente indisponível, a pesquisa continua com as duas opções diretas. Nenhum nome é reservado e nenhuma compra é iniciada.

## Preço de registo e renovação

A pesquisa `POST /domains/check` devolve o preço de registo quando recebe `with_price: true`. Para o preço de renovação anual, o adaptador consulta `GET /domains/prices` com `operation=renew` e `period=1`, usando sempre o preço `reseller` e a respetiva moeda devolvidos pelo fornecedor.

A interface mostra separadamente:
- Preço de registo inicial.
- Preço de renovação anual, quando confirmado pela API.

Quando a resposta de disponibilidade assinala `is_premium: true`, a interface identifica o domínio com o aviso `Preço premium`. O preço de registo apresentado continua a ser o valor `reseller` devolvido pelo fornecedor, incluindo o preço premium aplicável; não se aplica qualquer preço padrão por cima desse valor.


Se a consulta de renovação falhar, o SiteFácil não inventa nem estima esse valor: mostra `Preço a confirmar`. A falha da consulta de renovação não impede a apresentação do resultado de disponibilidade e do preço de registo.

O preço pode mudar por câmbio, promoções, categoria premium e tabela do revendedor. Antes de qualquer ordem de registo, o SiteFácil terá de consultar novamente o preço atual e apresentar o total final, impostos e serviços adicionais ao cliente para confirmação explícita.

## API implementada

`POST /api/dominios/disponibilidade`

Requer sessão autenticada e origem válida. Recebe `{ "nome": "minhaempresa" }` e consulta a disponibilidade de `.pt` e `.com`. Tem rate limit partilhado no Postgres. Se as credenciais ainda não existirem, devolve estado de preparação sem inventar disponibilidade.

`GET /api/dominios/[id]/diagnostico`

Diagnóstico exclusivamente de leitura, acessível apenas ao proprietário do domínio. Compara os nameservers do registo com a delegação DNS pública, consulta a zona Openprovider, os requisitos DNS da Vercel e o estado de associação/verificação do domínio principal e de `www`. Reutiliza o planeador DNS para identificar registos em falta ou conflitos. Tem rate limit e não altera DNS, Vercel, SSL ou estados na base de dados. Só fica operacional quando existir um domínio associado à conta com identificador de registo confirmado no fornecedor.

## Dados do titular: armazenamento temporário e cifrado

Para criar o contacto do titular no Openprovider, o SiteFácil terá de recolher dados de identificação e contacto. Esses dados não devem ficar na tabela `dominios`, não devem ser incluídos em metadata do Stripe e nunca devem ser enviados para o browser depois de submetidos.

A migração `supabase/migrations/20261218000000_dados_titular_dominio_temporarios.sql` cria uma tabela isolada:
- Guarda apenas o payload cifrado e a referência ao domínio.
- Tem validade inicial de 24 horas.
- RLS ativo, sem policy de acesso para utilizadores, e permissões revogadas a `anon` e `authenticated`.
- Só o servidor com `service_role` pode ler ou escrever.

O módulo `src/lib/dominios/dadosTitular.ts` implementa cifragem autenticada AES-256-GCM, com IV aleatório por registo. A chave é exclusiva do servidor e deve ser configurada como `DOMINIOS_DADOS_TITULAR_KEY`; tem de representar 32 bytes aleatórios codificados em Base64. Gerar e guardar a chave através de um gestor de segredos ou ambiente seguro, sem a colocar em código, mensagens, tickets ou logs. Nunca usar o prefixo `NEXT_PUBLIC_`. A mesma chave tem de ser preservada para conseguir decifrar dados temporários que ainda estejam dentro do prazo.

**Estado atual:** existe um formulário de titularidade na página de detalhe do site e o endpoint autenticado `POST /api/dominios/{id}/titular`. O fluxo valida a sessão, a propriedade do domínio e o consentimento explícito; cifra os dados temporariamente, usa uma operação persistente idempotente para criar/recuperar o customer Openprovider e elimina os dados cifrados após confirmação. Se o resultado do fornecedor for incerto, os dados permanecem cifrados para reconciliação, com expiração máxima de 24 horas. A limpeza diária dos registos expirados está ligada ao cron. O fluxo de criação de customers está limitado à sandbox e não regista nem compra domínios. Não utilizar dados pessoais reais em testes de integração sem consentimento e necessidade legítima.

A informação mínima prevista inclui nome do titular/representante, eventual nome da empresa, identificador fiscal quando exigido, email, telefone e morada. O SiteFácil não pretende recolher nem guardar cópias de documentos de identificação; pedidos documentais do registry devem ser tratados pelo canal seguro do fornecedor.

A migração depende da tabela `dominios` criada na migração inicial e deve ser executada manualmente no Supabase, depois das migrações anteriores. Não é executada pela aplicação.

## Customer handles Openprovider (preparação sandbox)

A criação de titulares usa **customers**, não o endpoint de contactos internos `/contacts`. O identificador `handle` devolvido por `POST /customers` é o que será associado ao titular do domínio e reutilizado nos campos owner/admin/tech/billing quando o registo for implementado.

O adaptador `src/lib/dominios/openproviderCustomer.ts`:
- Só permite chamadas para o endpoint sandbox exato `https://api.sandbox.openprovider.nl/v1`.
- Envia os dados básicos de nome, morada, telefone e email no formato documentado pelo fornecedor.
- Para `.pt`, consulta primeiro `GET /domains/additional-data/customers?domain.extension=pt`, exige NIF/VAT e recusa avançar se a API passar a exigir campos obrigatórios desconhecidos.
- Usa uma referência UUID técnica no campo interno `comments` do customer para localizar uma criação anterior depois de um timeout. Antes de qualquer novo POST, pesquisa essa referência através de `GET /customers?comment_pattern=...`.
- Não regista dados pessoais nem o payload em logs.

A referência técnica permite recuperar uma criação cuja resposta se perdeu, sem repetir cegamente o POST. A migração `20261219000000_operacoes_customer_idempotentes.sql` acrescenta uma operação persistente por domínio e funções SQL atómicas para reservar a criação, marcar o momento anterior ao POST, confirmar o handle e libertar apenas operações que ainda não foram submetidas.

O estado passa por:
- `preparacao`: reserva exclusiva antes de qualquer pedido de criação; uma reserva abandonada pode ser recuperada após dois minutos, desde que nenhum POST tenha sido marcado.
- `submetido`: gravado na base de dados imediatamente antes do POST. A partir daqui, nenhum pedido automático pode voltar a criar o customer.
- `reconciliacao`: a resposta ficou incerta; o sistema apenas pesquisa a referência no fornecedor e nunca repete o POST.
- `confirmado`: o handle é guardado na operação e em `dominios.fornecedor_contacto_id`.

Se o processo terminar depois de marcar `submetido`, mas antes de o fornecedor receber o pedido, a operação pode exigir reconciliação manual. Esta escolha é intencional: é preferível parar e pedir verificação a criar titulares duplicados. A pesquisa remota pode não ser imediatamente consistente; a ausência de resultado nunca autoriza um segundo POST.

**Estado da submissão:** existe o endpoint autenticado `POST /api/dominios/{id}/titular` e um formulário na página de detalhe do site, visível apenas para domínios em `a_registar` sem titular confirmado. O formulário exige consentimento explícito, confirma a propriedade do domínio através da sessão, limita pedidos, cifra os dados temporariamente, usa a reserva persistente e elimina a cópia cifrada após confirmação. Se a operação ficar incerta, mantém os dados cifrados para reconciliação, com expiração máxima de 24 horas. A integração só aceita a sandbox; o formulário não regista nem compra o domínio. A migração `20261219000000_operacoes_customer_idempotentes.sql` tem de ser executada manualmente no Supabase antes de utilizar o fluxo. Não recolher dados reais enquanto a sandbox e a chave de cifragem não estiverem configuradas e testadas.

## Planeamento DNS sem alterações

O módulo `src/lib/dominios/dnsPlanner.ts` compara os registos da zona Openprovider com os valores recomendados pela Vercel para o domínio principal e para `www`. Produz um plano de leitura com:
- `ja_configurado`: o registo já corresponde ao valor recomendado.
- `adicionar`: o valor recomendado ainda não existe e não foi detetado um conflito.
- `conflito`: existe um registo diferente no mesmo host; não deve ser substituído automaticamente.
- `sem_recomendacao`: a Vercel não devolveu um destino DNS utilizável.
- `zona_indisponivel`: a zona não existe, está eliminada ou não está explicitamente ativa.

No domínio principal, o planeador preserva registos MX, TXT e CAA porque podem servir email, autenticação e certificados. Em `www`, qualquer registo já existente bloqueia a adição de CNAME, incluindo delegações NS/SOA, porque um CNAME não pode coexistir com outros tipos de dados nesse nome. Uma zona cuja propriedade `active` não esteja explicitamente confirmada também não é considerada pronta.

Este módulo é apenas um planeador: não chama APIs externas, não cria zonas e não escreve, atualiza ou elimina registos. A futura etapa de escrita terá de consumir o plano, acrescentar apenas os itens marcados `adicionar` e voltar a verificar tudo na Vercel. Os testes automáticos em `tests/dnsPlanner.test.mjs` cobrem registos em falta, configurações corretas, conflitos e zonas inativas/não confirmadas; são executados no CI através de `npm run test:domains`.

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

A Vercel trata o domínio principal e o host `www` como associações distintas. Por isso, `garantirDominiosDoSite()` associa ambos ao projeto, enquanto `consultarConfiguracoesDnsDoSite()` obtém separadamente os registos recomendados para cada host. `verificarDominiosDoSite()` volta a validar ambos depois da configuração DNS. O domínio guardado na conta continua a ser o domínio principal; `www` é uma variante técnica gerida pelo SiteFácil.


Esta consulta é apenas de diagnóstico: não cria, substitui ou elimina registos DNS. Antes de ativar alterações DNS automáticas, o fluxo terá de:
- Confirmar que a zona DNS é gerida pelo SiteFácil/Openprovider.
- Ler e preservar registos existentes, incluindo MX, SPF, DKIM, DMARC e verificações de terceiros.
- Acrescentar ou atualizar apenas os registos estritamente necessários para o site.
- Voltar a consultar a Vercel e só avançar quando a configuração estiver válida.


## Consulta do domínio registado no Openprovider (leitura)

A função `consultarDetalhesDominioOpenprovider(idFornecedor)` consulta `GET /domains/{id}?with_verification_email=true` e devolve apenas campos necessários ao acompanhamento:
- Estado do registo (`ACT`, `REQ`, `FAI`, etc.).
- Nameservers atualmente associados no fornecedor.
- Handle do titular, sem devolver os restantes dados pessoais do contacto.
- `renewal_date`, data de expiração, opção atual de renovação e estado de verificação do email, quando fornecidos.

A consulta não modifica o domínio nem ativa/desativa renovações. Para efeitos de renovação, usar sempre `renewal_date` do Openprovider. O estado e os nameservers devolvidos pelo fornecedor ainda devem ser comparados com a delegação DNS pública e com a configuração verificada na Vercel.

## Inspeção da zona DNS Openprovider (leitura)

O adaptador `src/lib/dominios/openprovider.ts` disponibiliza `consultarZonaDnsOpenprovider()`, que consulta:

`GET /dns/zones/{domain}?with_records=true`

A função:
- Valida o domínio e limita a consulta aos domínios principais `.pt` e `.com`.
- Devolve o identificador, estado e registos atuais da zona, quando existe.
- Devolve `null` quando a API indica que a zona não existe.
- Não cria, substitui, atualiza nem elimina registos.

**Limite importante:** a existência de uma zona ativa no Openprovider não prova que os nameservers públicos do domínio estejam delegados para essa zona. Antes de qualquer alteração automática, ainda será necessário consultar os nameservers associados ao domínio no registo e confirmar a delegação pública. Esta consulta também não altera a zona nem o domínio.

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

## Requisitos do titular e validações do registo

A automatização não elimina as validações legais do registo. O SiteFácil deve recolher apenas os dados necessários do titular legal, transmiti-los ao Openprovider e guardar na tabela `dominios` apenas os identificadores de contacto do fornecedor. Não guardar NIF, documentos de identificação ou cópias de comprovativos na tabela de domínios.

### Domínios .pt

- O titular tem de ser uma pessoa ou empresa identificada corretamente. O fornecedor exige nome completo conforme documento de identificação; para pessoa singular, número fiscal, e para empresa, número de IVA/NIF empresarial.
- O país do identificador fiscal tem de corresponder ao país da morada do titular. O registo pode reutilizar um contacto existente quando o identificador fiscal já estiver associado; não criar contactos duplicados nem clonar handles com o mesmo NIF/VAT.
- São necessários pelo menos dois nameservers ou um grupo de nameservers previamente configurado.
- Por regras específicas do registry .PT, o Openprovider tem de ser o contacto administrativo e técnico.
- Os contactos .PT existentes não podem ser alterados via este fluxo. Por isso, os dados do titular têm de ser recolhidos e validados antes de criar o contacto.
- Num novo contacto, o pedido pode entrar em `REQ`: é iniciado um pedido de validação de identidade e o titular recebe também uma mensagem para verificar o email. A documentação solicitada e a verificação de email têm de ficar concluídas no prazo indicado pelo fornecedor (atualmente 14 dias neste fluxo); só depois da validação pelo Openprovider e pelo registry passa a `ACT`.
- Não é obrigatório enviar comprovativos logo no início em todos os casos. O registry pode pedi-los posteriormente, com prazos curtos; o cliente deve receber uma notificação clara e concluir a validação pelo canal seguro indicado pelo fornecedor.
- O prazo normal de registo inicial é de um ano. A referência de renovação do Openprovider para .pt tem um offset de dois dias: o sistema deve usar a data `renewal_date` devolvida pelo fornecedor, não calcular a renovação apenas com base na data de expiração apresentada.

### Domínios .com

- São necessários pelo menos dois nameservers ou um grupo de nameservers.
- A validação do email do titular aplica-se quando o endereço ainda não está verificado no Openprovider.
- O fornecedor envia um email inicial. Se não houver confirmação após sete dias, envia um lembrete; após mais sete dias sem confirmação, a validação falha e os domínios associados a esse email podem ser suspensos.
- A verificação é normalmente feita uma vez por endereço de email no Openprovider, mas pode voltar a ser necessária se o endereço deixar de ser considerado válido.

### Mapeamento de estados Openprovider

O adaptador expõe `mapearEstadoDominioOpenprovider()` para centralizar o mapeamento e impedir que um estado desconhecido seja tratado como sucesso:
- `REQ` → `validacao_pendente`.
- `ACT` → `registado` (não significa que o site esteja online).
- `FAI` → `falhado`.
- Qualquer estado desconhecido → `null`; não deve ser gravado como sucesso nem como falha sem análise.

### Estados e experiência do cliente

- `REQ` significa pedido em processamento/validação, não uma falha. Deve manter o domínio em estado de acompanhamento e mostrar ao cliente a ação concreta que falta (por exemplo, confirmar o email ou concluir a validação segura).
- `ACT` significa que o domínio está ativo no fornecedor. Isso, por si só, não significa que DNS, encaminhamento Vercel e HTTPS estejam prontos; o SiteFácil só muda o estado interno para `ativo` depois de confirmar todas essas etapas.
- `FAI` é uma falha do pedido, por exemplo por dados obrigatórios em falta ou validação fora de prazo. O sistema deve guardar a causa devolvida pelo fornecedor e explicar o passo de recuperação possível, sem repetir uma compra/registo automaticamente.
- A migração aditiva `supabase/migrations/20261217000000_dominios_validacao_pendente.sql` acrescenta o estado `validacao_pendente` ao conjunto permitido. Tem de ser executada manualmente no SQL Editor do Supabase antes de qualquer código futuro gravar esse estado. Até lá, o SiteFácil não deve escrever `validacao_pendente` na tabela. Nunca mapear `REQ` para `falhado` nem para `ativo`.

### Confirmação final antes de comprar

O nome do domínio não pode ser alterado depois do registo e a eliminação de um domínio registado com sucesso não dá direito a reembolso pelo Openprovider. Antes de enviar o pedido de registo, o cliente deve confirmar explicitamente:
1. O nome exato e a extensão (.pt ou .com).
2. A identidade do titular legal e o email onde receberá pedidos de validação.
3. O período de registo e o preço final, incluindo impostos e eventuais serviços adicionais.

A verificação da disponibilidade e a apresentação de preço não reservam o domínio. A confirmação final deve acontecer imediatamente antes de submeter a ordem ao fornecedor. Renovação automática no SiteFácil continua desligada por defeito e só pode ser ativada com consentimento expresso do cliente.

## Ainda não ativado

- Registo, transferência e renovação de domínios.
- Integração com checkout e compra de domínios (o formulário de titular apenas prepara o customer handle na sandbox; não regista nem cobra o domínio).
- Pagamento e comissões.
- Associação automática à Vercel e configuração DNS.
- Renovação automática e notificações.

Estas operações dependem da conta de revenda, validação do fluxo de titularidade e integração com o projeto Vercel. Nenhuma compra real é possível nesta fase.

## Preparação do registo de domínios (sandbox, ainda sem execução)

A migração `20261220000000_operacoes_registo_idempotentes.sql` cria o estado persistente da futura operação de registo. A reserva é exclusiva por domínio, o momento anterior ao pedido externo fica registado e qualquer operação submetida/incerta passa apenas para reconciliação. Nunca se repete automaticamente um pedido de registo depois de um timeout ou de uma resposta ambígua.

O módulo `src/lib/dominios/domainRegistrationStorage.ts` disponibiliza as operações server-side para reservar, marcar como submetido, reconciliar e confirmar o registo. A tabela não é acessível a `anon` ou `authenticated`; apenas `service_role` pode executar as funções.

A migração `20261221000000_confirmacao_registo_atomica.sql` reforça a confirmação final: só aceita operações já submetidas ou em reconciliação, permite repetir a confirmação apenas quando os identificadores já coincidem e força rollback se a atualização da operação não puder ser concluída. Assim, o domínio e a operação não ficam com estados contraditórios.

O módulo `src/lib/dominios/openproviderRegistration.ts` prepara e valida o payload REST `POST /domains` e valida as respostas do fornecedor:
- Apenas aceita domínios principais `.pt` e `.com`.
- Regista inicialmente por um ano.
- Define `autorenew=off`; não ativa renovações sem consentimento separado.
- Usa o grupo DNS Openprovider.
- Para `.com`, usa o handle do titular nos contactos de domínio.
- Para `.pt`, exige handles administrativos e técnicos próprios do Openprovider; nunca assume que o handle do cliente pode ser usado nesses campos.
- Só aceita os estados `ACT` e `REQ`; estados desconhecidos ou respostas incompletas falham em modo fechado.

**Limite de segurança:** esta etapa é apenas preparação técnica e testes do payload. Ainda não existe chamada de registo ligada ao cliente, checkout ou cron. Não é feita qualquer compra, não é debitado saldo e não se deve introduzir um pedido real. A integração de registo só será ligada depois de existir confirmação de pagamento e autorização final inequívoca, reconciliação remota testada e os handles .pt necessários configurados. A migração tem de ser executada manualmente no SQL Editor do Supabase antes de ativar o respetivo armazenamento.


## Adaptador de registo idempotente (sandbox, não ativado no cliente)

O módulo `src/lib/dominios/openproviderDomainOrder.ts` implementa a submissão e reconciliação técnica de um pedido de registo:
- Só aceita a base URL exata da sandbox.
- Pesquisa primeiro o portefólio do fornecedor por `comment_pattern` e confirma a correspondência exata do comentário técnico.
- Se já existir um registo, recupera o identificador e estado sem criar outro.
- Antes de um novo POST, exige que a operação persistente seja marcada como submetida.
- Depois de um timeout ou resposta ambígua, volta a pesquisar a referência; se não encontrar confirmação, mantém a operação em reconciliação e nunca repete o POST.
- Rejeita resultados múltiplos, identificadores inválidos e estados diferentes de `ACT` ou `REQ`.

A função server-side `criarRegistoDominioSandbox()` liga este adaptador à reserva e confirmação atómicas no Supabase. Exige domínio pertencente ao utilizador, titular já confirmado, extensão suportada e configuração sandbox. Para `.pt`, exige ainda os handles administrativo e técnico Openprovider através das variáveis de servidor `OPENPROVIDER_PT_ADMIN_HANDLE` e `OPENPROVIDER_PT_TECH_HANDLE`.

**Este código não está ligado a nenhuma rota pública, checkout, Stripe ou cron.** Não existe ainda autorização de compra, confirmação final de preço/pagamento, nem ativação comercial. O objetivo desta etapa é validar a camada técnica isoladamente antes de qualquer ligação ao fluxo do cliente. Os testes usam respostas simuladas e não contactam o fornecedor.


## Operações DNS persistentes e idempotentes (preparação)

A migration `20261222000000_operacoes_dns_idempotentes.sql` cria a tabela privada `dominios_operacoes_dns` e as RPCs de reserva, submissão, reconciliação, libertação pré-submissão e confirmação.

O adaptador server-side `src/lib/dominios/dnsOperationStorage.ts`:
- valida que o plano contém apenas hosts `@`/ `www` e registos A/CNAME;
- calcula uma impressão digital SHA-256 determinística do plano;
- reserva uma operação exclusiva por domínio;
- não permite substituir uma operação já submetida ou em reconciliação;
- só permite libertar uma reserva antes da submissão externa;
- confirma de forma idempotente apenas a mesma operação e impressão digital.

A reserva exige que o domínio esteja em estado `registado`, com titular e identificador do registo confirmados. Os registos de operação não são acessíveis a `anon` nem a `authenticated`; apenas `service_role` pode executar as RPCs.

**Limite desta etapa:** o adaptador só prepara o estado persistente. Não chama Openprovider ou Vercel, não escreve DNS e não está ligado a rotas, checkout ou cron. A migration deve ser executada manualmente no SQL Editor do Supabase depois de esta alteração ser integrada na `main`. Não executar antes da integração.

## Transição de fornecedor: Domain Name API

**Fornecedor escolhido para a próxima integração:** Domain Name API (DNA REST API), sujeito à validação da conta de revendedor, dos termos aplicáveis e da API de teste.

A implementação Openprovider existente fica como referência histórica e não deve receber novas credenciais nem ser ativada para produção. A próxima integração será feita por um adaptador independente, mantendo a interface de fornecedor e os serviços internos do SiteFácil sempre que forem compatíveis.

A documentação pública consultada da DNA REST API indica:
- API base de produção: https://api.domainresellerapi.com/api/v1/.
- Ambiente OTE: https://ote.domainresellerapi.com, com chave de teste separada; operações de registo são simuladas e não debitam saldo.
- Autenticação por cabeçalhos X-API-KEY e __reseller.
- Catálogo de TLDs obtido dinamicamente por GET /api/v1/products/tlds; não fixar uma lista de extensões no produto.
- O catálogo consultado lista 731 extensões em 2026-11-02 e assinala, por extensão, períodos, campos adicionais, documentos e disponibilidade no ambiente de teste.
- A documentação indica suporte de teste para .pt, com períodos de 1, 3 ou 5 anos e dois campos adicionais; os requisitos concretos devem ser lidos do catálogo e confirmados na conta.

**Bloqueio antes de escrever o adaptador:** confirmar no painel de revendedor que a conta criada em dm.domainnameapi.com disponibiliza exatamente esta DNA REST API, o ID de revendedor, uma chave OTE separada e acesso ao endpoint OTE. A Domain Name API publica também documentação de outra API Atak Domain com autenticação HTTP Basic e outro endpoint. Não misturar as duas APIs, credenciais, contratos ou formatos.

Não colocar credenciais no GitHub, no código, em tickets ou no chat. Configurar segredos apenas na Vercel depois de a integração e os testes estarem preparados. O ambiente OTE não suporta operações de gestão de registos DNS; esta limitação deve ser respeitada e a etapa DNS terá de ser validada por um plano de teste separado, sem operações reais não autorizadas.

Documentação oficial consultada:
- https://cdn.domainnameapi.com/docs/
- https://cdn.domainnameapi.com/docs/getting-started/
- https://cdn.domainnameapi.com/docs/tlds/
- https://cdn.domainnameapi.com/docs/contacts/
- https://cdn.domainnameapi.com/pt/juridico## Transição de fornecedor: Domain Name API

**Fornecedor escolhido para a próxima integração:** Domain Name API (DNA REST API), sujeito à validação da conta de revendedor, dos termos aplicáveis e da API de teste.

A implementação Openprovider existente fica como referência histórica e não deve receber novas credenciais nem ser ativada para produção. A próxima integração será feita por um adaptador independente, mantendo a interface de fornecedor e os serviços internos do SiteFácil sempre que forem compatíveis.

A documentação pública consultada da DNA REST API indica:
- API base de produção: https://api.domainresellerapi.com/api/v1/.
- Ambiente OTE: https://ote.domainresellerapi.com, com chave de teste separada; operações de registo são simuladas e não debitam saldo.
- Autenticação por cabeçalhos X-API-KEY e __reseller.
- Catálogo de TLDs obtido dinamicamente por GET /api/v1/products/tlds; não fixar uma lista de extensões no produto.
- O catálogo consultado lista 731 extensões em 2026-11-02 e assinala, por extensão, períodos, campos adicionais, documentos e disponibilidade no ambiente de teste.
- A documentação indica suporte de teste para .pt, com períodos de 1, 3 ou 5 anos e dois campos adicionais; os requisitos concretos devem ser lidos do catálogo e confirmados na conta.

**Bloqueio antes de escrever o adaptador:** confirmar no painel de revendedor que a conta criada em dm.domainnameapi.com disponibiliza exatamente esta DNA REST API, o ID de revendedor, uma chave OTE separada e acesso ao endpoint OTE. A Domain Name API publica também documentação de outra API Atak Domain com autenticação HTTP Basic e outro endpoint. Não misturar as duas APIs, credenciais, contratos ou formatos.

Não colocar credenciais no GitHub, no código, em tickets ou no chat. Configurar segredos apenas na Vercel depois de a integração e os testes estarem preparados. O ambiente OTE não suporta operações de gestão de registos DNS; esta limitação deve ser respeitada e a etapa DNS terá de ser validada por um plano de teste separado, sem operações reais não autorizadas.

Documentação oficial consultada:
- https://cdn.domainnameapi.com/docs/
- https://cdn.domainnameapi.com/docs/getting-started/
- https://cdn.domainnameapi.com/docs/tlds/
- https://cdn.domainnameapi.com/docs/contacts/
- https://cdn.domainnameapi.com/pt/juridico
