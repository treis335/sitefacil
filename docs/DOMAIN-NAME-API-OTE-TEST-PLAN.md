# Plano de validação OTE — Domain Name API

## Objetivo

Validar a integração do SiteFácil com o ambiente de teste da conta reseller antes de qualquer operação comercial. OTE é um ambiente de simulação. Nunca utilizar chaves OTE no endpoint live nem chaves live no endpoint OTE.

## Identificação da API — bloqueio inicial

A conta indicada pelo utilizador é o painel dm.domainnameapi.com e o acordo aceite identifica Domain Name API / Atakonline Domain Hosting Internet and Information Technologies LTD.

A documentação pública atual apresenta duas superfícies técnicas diferentes:
- DNA REST API: api.domainresellerapi.com, autenticação por X-API-KEY e __reseller, ambiente OTE em ote.domainresellerapi.com.
- Atak Domain API: api.atakdomain.com, autenticação HTTP Basic com número de cliente e API key.

Antes de implementar, confirmar no painel da conta qual destas APIs está contratualmente associada à conta, qual é a chave de teste e qual é o endpoint OTE correto. Não assumir que os dois serviços são intercambiáveis apenas por partilharem o grupo empresarial/marca.

## Pré-requisitos

- Conta reseller aprovada e dados de perfil/faturação corretos.
- Acesso à secção de API do painel.
- Identificador de revendedor e chave OTE separados da chave live, caso a conta use a DNA REST API.
- Confirmação escrita do fornecedor de que o uso via plataforma SiteFácil para clientes finais é permitido ao abrigo do acordo aceite.
- Segredos guardados apenas na Vercel, nunca no browser, GitHub, tickets ou chat.

## Testes planeados

### A. Autenticação e isolamento

- Confirmar autenticação OTE.
- Confirmar que chave OTE no host live é recusada.
- Confirmar que chave live no host OTE é recusada.
- Confirmar que nenhum segredo aparece em respostas, logs ou mensagens de erro.
- Confirmar que as chamadas só ocorrem no servidor.

### B. Catálogo e extensões

- Consultar GET /api/v1/products/tlds.
- Guardar/cachear o catálogo com timestamp e origem.
- Ler períodos, preços, moeda, campos adicionais, documentos, trustee, DNSSEC e availableInTestEnvironment.
- Confirmar .pt e .com, além de uma extensão genérica adequada.
- Não apresentar uma extensão que não esteja ativa no catálogo ou não seja elegível para OTE.
- Não assumir que o conjunto de TLDs de teste é igual ao conjunto de produção.

### C. Disponibilidade e preço

- Testar domínio disponível, ocupado, não suportado e premium.
- Testar preço de registo, renovação, moeda, impostos e componentes adicionais.
- Testar falha/indisponibilidade de preço: a UI deve mostrar preço a confirmar e bloquear compra sem cotação final.
- Aplicar limites e respeitar Retry-After em HTTP 429.

### D. Contactos e titularidade

- Testar criação de contacto de teste com dados fictícios explicitamente permitidos pelo OTE.
- Testar pessoa singular sem companyName.
- Testar campos obrigatórios e adicionais específicos de .pt.
- Confirmar que o contacto Registrant é o cliente e que os restantes papéis não transferem titularidade para o SiteFácil.
- Testar validação do email do titular e estado de verificação.
- Não usar dados pessoais reais em OTE.

### E. Registo assíncrono e idempotência

- Submeter apenas ordens OTE simuladas.
- Guardar a chave Idempotency-Key antes da chamada.
- Interpretar 202 como ordem aceite/em fila, não como domínio ativo.
- Consultar o estado da ordem até estado terminal.
- Simular timeout após submissão e reconciliar pela referência/ordem existente.
- Confirmar que repetição do mesmo pedido não cria uma segunda ordem.
- Tratar erros definitivos como não repetíveis; tratar estado incerto por reconciliação, nunca por POST cego.

### F. Renovação

- Obter preço de renovação para cada TLD/período suportado.
- Manter autorrenovação desligada por defeito.
- Testar renovação simulada apenas depois de consentimento de teste explícito.
- Não implementar renovação automática de produção até existir autorização expressa e informação clara ao cliente.

### G. DNS e Vercel

A documentação consultada indica que OTE não suporta gestão de registos DNS. Portanto:
- Não testar escrita DNS no OTE.
- Validar o planeador DNS local com fixtures e testes.
- Validar as recomendações Vercel em modo de leitura, se disponível.
- Não usar DNS de produção para contornar a ausência de DNS OTE.
- Qualquer teste real de DNS exige autorização explícita, domínio de teste controlado pelo utilizador e confirmação escrita do fornecedor sobre o procedimento seguro.

## Critérios de aprovação

A implementação não passa à fase de produção enquanto:
- todos os testes de autenticação, catálogo, disponibilidade, preços, contactos e ordens estiverem aprovados;
- a reconciliação idempotente estiver demonstrada;
- o titular cliente estiver confirmado em todos os cenários;
- os termos e contratos do cliente estiverem publicados e revistos;
- preços, impostos, faturação, margem, reembolsos e renovação estiverem definidos;
- a conta e a API exatas estiverem confirmadas por escrito.

## Fora do âmbito desta fase

- Cobrança real ao cliente.
- Compra, transferência ou renovação real.
- Escrita DNS real.
- Ativação de produção.
- Distribuição de chaves do fornecedor a parceiros ou motores externos.
