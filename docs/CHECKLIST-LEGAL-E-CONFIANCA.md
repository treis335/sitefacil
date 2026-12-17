# Checklist legal e de confiança — SiteFácil

**Atualizado:** 17 de dezembro de 2026  
**Estado:** preparação sem custos adicionais. Documento interno de trabalho; não é parecer jurídico nem confirmação de conformidade.

## Regra de publicação

Os documentos legais permanecem em rascunho e com `noindex,nofollow` até ocorrerem **as duas condições** seguintes:

1. A identificação legal real do prestador e os contactos obrigatórios estarem preenchidos.
2. Um advogado rever os documentos, confirmar que correspondem aos fluxos e fornecedores reais e autorizar formalmente a versão final.

O código mantém `LEGAL_REVISAO_APROVADA = false`. O preenchimento dos dados de identificação, por si só, não desbloqueia a publicação. O rodapé pode mostrar a identificação real quando for inserida, mas as páginas legais continuam marcadas como rascunho.

## Trabalho já refletido no código nesta etapa

- Termos reforçados com separação entre consumidor e profissional, informação pré-contratual, preço, renovação, cancelamento, domínios, conteúdo do cliente, suspensão, serviços de terceiros, força maior e direitos imperativos.
- Incluída uma secção de denúncia de conteúdo ilegal e direitos de terceiros, mas o mecanismo eletrónico ainda tem de ser construído, testado e ligado a uma caixa de contacto operacional.
- A cláusula de responsabilidade não tenta excluir direitos obrigatórios nem fixar um teto geral que também cubra responsabilidade por produtos defeituosos.
- A identificação do prestador foi separada do estado de aprovação jurídica.
- A Política de Cookies separa cookies de localStorage, sessionStorage, IndexedDB e Cache Storage.
- A Política de Privacidade passou a descrever cache de perfil, rascunhos locais, fotografias em IndexedDB, papéis de responsável/subcontratante, categorias de dados, prestadores, transferências e conservação pendente.
- Testes de regressão impedem que o preenchimento dos dados, isoladamente, torne os documentos indexáveis ou finais e verificam a correspondência dos inventários locais.

## Elementos atualmente existentes

| Elemento | Estado observado | Bloqueio / ação necessária |
|---|---|---|
| Termos e Condições | Página `/termos`, versão de trabalho | Revisão jurídica e alinhamento com checkout, renovação, suporte, domínio e alojamento reais |
| Política de Privacidade | Página `/privacidade`, agora inclui dados locais e papéis de tratamento | Confirmar inventário completo, prazos, bases legais, fornecedores, transferências e DPA |
| Política de Cookies | Página `/cookies` e gestor de preferências; inventário separa tecnologias | Inspeção final em browser limpo e confirmação de cookies de infraestrutura e sessão Supabase |
| Banner de consentimento | Opções “Só essenciais” e “Aceitar” | Testar equivalência visual, bloqueio prévio e registo/revogação; confirmar armazenamento real |
| Livro de Reclamações | Ligação `https://www.livroreclamacoes.pt` no rodapé | Confirmar âmbito, inscrição do prestador, categoria, endereço de email de resposta e ligação oficial |
| RAL | Termos ainda não identificam entidade concreta | Identificar a entidade competente e publicar nome, endereço postal, email e site |
| Identificação do prestador | `EMPRESA` continua com placeholders | Introduzir denominação legal, NIF/NIPC, morada, email e contactos reais |
| Mecanismo DSA de denúncia | Ainda não existe canal operacional confirmado | Construir formulário eletrónico acessível para notificações de conteúdo ilegal, fila/processo de análise, recibo, decisão e fundamentação |
| Contrato B2B | Ainda não existe uma versão final autónoma | Redigir contrato e acordo de tratamento de dados (DPA) para clientes profissionais |
| Testemunhos | Não usar testemunhos fictícios | Recolher apenas testemunhos reais, autorizados e verificáveis após piloto |

## Enquadramento legal a validar com o advogado

### Comércio eletrónico — Decreto-Lei n.º 7/2004

- Confirmar identificação completa do prestador, informação pré-contratual, processo de encomenda, correção de erros, confirmação do contrato, preço total e meios de pagamento.
- Referência oficial: https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2004-73199154

### Contratos à distância e direito de livre resolução — Decreto-Lei n.º 24/2014

- Regra geral de 14 dias para consumidores em contratos à distância, sujeita às exceções e requisitos legais.
- O início do serviço durante o prazo exige pedido expresso do consumidor em suporte duradouro; em caso de resolução pode ser devido o valor proporcional já prestado.
- A perda do direito após execução integral depende do consentimento prévio expresso e do reconhecimento exigido por lei. Conteúdos digitais não fornecidos em suporte material têm requisitos específicos.
- O checkout deve guardar prova dos consentimentos e disponibilizar a informação e o formulário legal aplicáveis.
- Referência oficial: https://diariodarepublica.pt/dr/detalhe/decreto-lei/24-2014-572450

### Conteúdos e serviços digitais — Decreto-Lei n.º 84/2021

- Avaliar e documentar se o serviço oferecido ao consumidor é um serviço digital, conteúdo digital ou combinação de ambos.
- Não excluir os direitos de fornecimento e conformidade. Rever atualizações, duração do fornecimento, funcionalidades prometidas, compatibilidade e possibilidade de exportação dos conteúdos fornecidos/criados pelo consumidor.
- Referência oficial: https://diariodarepublica.pt/dr/detalhe/decreto-lei/84-2021-172938301

### Livro de Reclamações — Decreto-Lei n.º 156/2005

- Confirmar se a atividade concreta e a entidade estão abrangidas e se a inscrição está concluída.
- Confirmar os deveres efetivos de registo, receção, encaminhamento e resposta antes de aceitar clientes.
- Referência oficial: https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2005-34431675

### Resolução Alternativa de Litígios — Lei n.º 144/2015

- Identificar a entidade de RAL competente para a atividade, área geográfica e enquadramento do prestador.
- Não inventar a entidade nem publicar apenas uma referência genérica.
- Referência oficial: https://diariodarepublica.pt/dr/detalhe/lei/144-2015-70215248

### RGPD e Lei n.º 58/2019

- Determinar quando o SiteFácil é responsável autónomo e quando atua como subcontratante dos clientes que publicam sites.
- Para o papel de subcontratante, celebrar DPA nos termos do artigo 28.º do RGPD: objeto, duração, finalidade, tipos de dados, categorias de titulares, instruções, segurança, subcontratantes ulteriores, assistência, auditorias e devolução/eliminação.
- Mapear dados de conta, autenticação, sites, imagens, propostas, parceiros, API, logs, suporte, faturação e segurança; definir base legal e prazo por categoria.
- Identificar fornecedores e localizações reais, acordos, transferências internacionais e mecanismo aplicável.
- Referência: https://eur-lex.europa.eu/eli/reg/2016/679/oj

### Cookies e armazenamento terminal — Lei n.º 41/2004 e RGPD

- Não essenciais só podem ser ativados após consentimento válido; “recusar” deve ser tão simples e visível como “aceitar”.
- A escolha deve poder ser alterada e retirada, sem consentimento pré-selecionado nem dark patterns.
- Cookies identificados no código: `sf_consent`, `sf_ref`, `sf_admin`, `sf_next` e cookies de sessão Supabase `sb-<project-ref>-auth-token` (possivelmente em blocos).
- Armazenamento local identificado: `sf_consent`, `sf_ref`, `sf_u` e `sf_instalar_dispensado` em localStorage; `sf_rascunho_<tipo>` em sessionStorage; fotografias de rascunhos na IndexedDB `sf_rascunho`; recursos estáticos em Cache Storage (`sf-v2-estaticos`).
- A cache `sf_u` contém nome, email e perfil; o rascunho pode conter contactos e dados do negócio; IndexedDB pode conter fotografias. Alguns destes itens não têm expiração automática configurada.
- O service worker guarda apenas recursos estáticos, não HTML, APIs nem dados de conta; não é registado diretamente nas páginas `/s/`, `/embed/` ou subdomínios de clientes.
- **Correção funcional pendente:** confirmar que a preferência de consentimento expira efetivamente e que é pedido novo consentimento após o prazo. O cookie tem validade de um ano; uma cópia local sem expiração pode prolongar a preferência.
- A inspeção em browser de produção continua pendente para confirmar cookies efetivamente emitidos, eventuais cookies de infraestrutura e validade efetiva dos cookies Supabase.
- Referência nacional: https://diariodarepublica.pt/dr/detalhe/lei/41-2004-478857

### Regulamento dos Serviços Digitais — Regulamento (UE) 2022/2065 (DSA)

- Confirmar o enquadramento do SiteFácil como serviço de alojamento/intermediário e as obrigações concretas.
- Rever os artigos 11.º/12.º (pontos de contacto), 16.º (mecanismo de notificação e ação para conteúdo ilegal) e 17.º (fundamentação de decisões, quando aplicável).
- O mecanismo deve ser eletrónico, simples e acessível; permitir identificar o conteúdo por URL, explicar por que é alegadamente ilegal e fornecer os elementos exigidos.
- Referência oficial: https://eur-lex.europa.eu/eli/reg/2022/2065/oj

### Responsabilidade por produtos defeituosos — Diretiva (UE) 2024/2853

- Qualificar a plataforma, o software, os serviços de alojamento e os componentes, e confirmar a transposição portuguesa e o regime transitório na data da revisão.
- Não aplicar um teto contratual à responsabilidade que a diretiva não permita limitar ou excluir.
- Referência oficial: https://eur-lex.europa.eu/eli/dir/2024/2853/oj

### Cláusulas contratuais gerais — Decreto-Lei n.º 446/85

- Rever transparência, proporcionalidade e proibições legais, incluindo cláusulas de responsabilidade, indemnização, foro e não reembolso.
- Referência oficial: https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1985-34436475

## Decisões de produto e comerciais ainda por fechar

- **Preços:** a configuração principal ainda apresenta 99 € no primeiro ano e 60 €/ano de renovação, enquanto a proposta comercial mais recente de trabalho indica 150 € no primeiro ano (ou 99 € para os primeiros 50 clientes fundadores) e 89 €/ano de renovação. Não alterar checkout nem publicar estes valores nos Termos até existir decisão comercial final e igualdade entre site, backend, Stripe e contrato.
- **Domínios:** o código ainda indica pesquisa informativa, sem compra/reserva/registo ativo. O teto de 15 €/ano e cobrança da diferença só podem ser prometidos quando existirem contrato, fornecedor, custo, processo de titularidade e operação reais.
- **Renovação:** decidir se é automática, como se obtém consentimento explícito, prazos de aviso, cancelamento e tratamento de falha de pagamento.
- **B2B/B2C:** decidir se haverá termos diferentes, contrato B2B autónomo e DPA para clientes que recolham dados nos sites.
- **Responsabilidade:** advogado deve avaliar limites específicos entre profissionais sem abranger responsabilidades imperativas ou proibidas.

## Dados a fornecer pelo responsável

- Denominação legal completa, NIF/NIPC, morada/sede e email de contacto.
- Número de registo comercial e outros registos obrigatórios, quando aplicável.
- Identificação da entidade RAL competente, com endereços e contactos.
- Confirmação de inscrição e dados de resposta do Livro de Reclamações Eletrónico.
- Confirmação da política de preço, founder offer, renovação, domínio e suporte.
- Identificação de todos os fornecedores efetivamente contratados e países/regiões de tratamento.

## Gates para produção — não contornar

1. Identidade e contactos reais preenchidos.
2. RAL e Livro de Reclamações confirmados para a atividade concreta.
3. Política de Privacidade e Cookies comparadas com o comportamento real da aplicação.
4. Canal DSA implementado, testado e operacional.
5. Termos B2B/B2C e DPA revistos por advogado.
6. Checkout com preços, impostos, renovação, cancelamento e direito de resolução coerentes.
7. Termos, Privacidade e Cookies aprovados por advogado; só então alterar `LEGAL_REVISAO_APROVADA`.
8. Hosting e fornecedores compatíveis com utilização comercial e contratos efetivamente ativos.

## Bloqueios com custos — em espera

- Upgrade do plano de hosting para um plano compatível com a atividade comercial. A Vercel limita Hobby a uso pessoal/não comercial; não assumir que uma demonstração comercial a investidores é permitida nesse plano.
- Compra/renovação do domínio próprio da plataforma.
- Contratos, taxas ou créditos de fornecedores necessários à operação de domínios em produção.
- Eventual contratação de revisão jurídica externa.

Nenhuma destas ações está autorizada por este checklist. A preparação do código, dos testes e da documentação continua sem ativar planos pagos, sem pagamentos reais e sem ações remotas na base de dados.

## Política de demonstração e pagamentos

- O Stripe permanece limitado ao Test Mode.
- Não receber pagamentos reais nem abrir comercialmente enquanto os bloqueios de hosting, identidade legal, RAL, mecanismo de denúncia, documentos e testes integrados não forem resolvidos.
- A demonstração deve usar contas/dados fictícios ou autorizados e identificar os fluxos que continuam em preparação.
