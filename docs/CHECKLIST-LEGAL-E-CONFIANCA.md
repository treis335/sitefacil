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
- Teste de regressão reforçado para impedir que o preenchimento dos dados, isoladamente, torne os documentos indexáveis ou finais.

## Elementos atualmente existentes

| Elemento | Estado observado | Bloqueio / ação necessária |
|---|---|---|
| Termos e Condições | Página `/termos`, versão de trabalho | Revisão jurídica e alinhamento com checkout, renovação, suporte, domínio e alojamento reais |
| Política de Privacidade | Página `/privacidade` | Inventário técnico completo, prazos, bases legais, fornecedores, transferências e acordo de subcontratação |
| Política de Cookies | Página `/cookies` e gestor de preferências; inventário agora separa cookies de localStorage, sessionStorage, IndexedDB e Cache Storage | Fazer inspeção final em browser limpo e confirmar cookies de infraestrutura/fornecedores e parâmetros de sessão Supabase |
| Banner de consentimento | Opções “Só essenciais” e “Aceitar” | Testar equivalência visual, bloqueio prévio e registo/revogação; confirmar o armazenamento real |
| Livro de Reclamações | Ligação `https://www.livroreclamacoes.pt` no rodapé | Confirmar âmbito, inscrição do prestador, categoria, endereço de email de resposta e ligação oficial |
| RAL | Termos ainda não identificam entidade concreta | Identificar a entidade competente e publicar nome, endereço postal, email e site; não basta indicar um portal genérico |
| Identificação do prestador | `EMPRESA` continua com placeholders | Introduzir denominação legal, NIF/NIPC, morada, email e contactos reais |
| Mecanismo DSA de denúncia | Ainda não existe canal operacional confirmado | Construir formulário eletrónico acessível para notificações de conteúdo ilegal, fila/processo de análise, recibo, decisão e fundamentação |
| Contrato B2B / DPA | Existe agora um rascunho interno em `docs/ACORDO-TRATAMENTO-DADOS-DPA-RASCUNHO.md` | Confirmar os fluxos reais, preencher anexos, medidas de segurança e subcontratantes; revisão jurídica obrigatória antes de assinatura |
| Testemunhos | Não usar testemunhos fictícios | Recolher apenas testemunhos reais, autorizados e verificáveis após piloto |

## Enquadramento legal a validar com o advogado

### Comércio eletrónico — Decreto-Lei n.º 7/2004

- O artigo 10.º exige disponibilização permanente, fácil e direta de elementos completos de identificação do prestador: nome/denominação, endereço geográfico, endereço eletrónico, registos e número fiscal.
- Confirmar a informação pré-contratual, processo de encomenda, correção de erros, confirmação do contrato, preço total e meios de pagamento.
- Referência oficial: https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2004-73199154

### Contratos à distância e direito de livre resolução — Decreto-Lei n.º 24/2014

- Regra geral de 14 dias para consumidores em contratos à distância, sujeita às exceções e requisitos legais.
- O início do serviço durante o prazo exige pedido expresso do consumidor em suporte duradouro; em caso de resolução pode ser devido o valor proporcional já prestado.
- A perda do direito após execução integral depende do consentimento prévio expresso e do reconhecimento exigido por lei. Conteúdos digitais não fornecidos em suporte material têm requisitos específicos.
- O checkout deve guardar prova dos consentimentos e disponibilizar a informação e o formulário legal aplicáveis.
- Referência oficial: https://diariodarepublica.pt/dr/detalhe/decreto-lei/24-2014-572450

### Conteúdos e serviços digitais — Decreto-Lei n.º 84/2021

- Avaliar e documentar se o serviço oferecido ao consumidor é um serviço digital, conteúdo digital ou combinação de ambos.
- Não excluir os direitos de fornecimento e conformidade. O regime prevê, conforme o caso, reposição da conformidade, redução proporcional do preço ou resolução.
- Rever atualizações, duração do fornecimento, funcionalidades prometidas, compatibilidade e possibilidade de exportação dos conteúdos fornecidos/criados pelo consumidor.
- Referência oficial: https://diariodarepublica.pt/dr/detalhe/decreto-lei/84-2021-172938301

### Livro de Reclamações — Decreto-Lei n.º 156/2005

- A ligação no rodapé já existe; confirmar se a atividade concreta e a entidade estão abrangidas e se a inscrição está concluída.
- O regime do formato eletrónico prevê resposta ao consumidor/utente no prazo máximo de 15 dias úteis, salvo prazo especial diferente.
- Confirmar os deveres efetivos de registo, receção, encaminhamento e resposta antes de aceitar clientes.
- Referência oficial: https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/2005-34431675

### Resolução Alternativa de Litígios — Lei n.º 144/2015

- O artigo 18.º determina deveres de informação sobre as entidades de RAL disponíveis ou a que o prestador esteja vinculado, incluindo o respetivo site.
- Não inventar a entidade nem publicar apenas uma referência genérica a consumidor.gov.pt. A competência depende do setor, área geográfica e enquadramento do prestador.
- Referência oficial: https://diariodarepublica.pt/dr/detalhe/lei/144-2015-70215248

### RGPD e Lei n.º 58/2019

- Determinar quando o SiteFácil é responsável autónomo e quando atua como subcontratante dos clientes que publicam sites.
- Para o papel de subcontratante, celebrar DPA nos termos do artigo 28.º do RGPD: objeto, duração, finalidade, tipos de dados, categorias de titulares, instruções, segurança, subcontratantes ulteriores, assistência, auditorias e devolução/eliminação.
- Mapear dados de conta, autenticação, sites, imagens, propostas, parceiros, API, logs, suporte, faturação e segurança; definir base legal e prazo por categoria.
- Identificar fornecedores e localizações reais, acordos, transferências internacionais e mecanismo aplicável (decisão de adequação ou garantias).
- Nunca prometer que os dados são anonimizados, eliminados ou não partilhados sem confirmação técnica.
- Referência: https://eur-lex.europa.eu/eli/reg/2016/679/oj

### Cookies e armazenamento terminal — Lei n.º 41/2004 e RGPD

- Não essenciais só podem ser ativados após consentimento válido; “recusar” deve ser tão simples e visível como “aceitar”.
- A escolha deve poder ser alterada e retirada, sem consentimento pré-selecionado nem dark patterns.
- Auditoria do código concluída nesta etapa: cookies identificados incluem `sf_consent`, `sf_ref`, `sf_admin`, `sf_next` e os cookies de sessão Supabase `sb-<project-ref>-auth-token` (possivelmente em blocos). A página `/cookies` separa estes cookies de outros mecanismos de armazenamento.
- Armazenamento local identificado: `sf_consent`, `sf_ref`, `sf_u` e `sf_instalar_dispensado` em localStorage; `sf_rascunho_<tipo>` em sessionStorage; fotografias de rascunhos na IndexedDB `sf_rascunho`; e recursos estáticos em Cache Storage (`sf-v2-estaticos`).
- A cache `sf_u` contém nome, email e perfil; o rascunho pode conter contactos e dados do negócio; IndexedDB pode conter fotografias. Alguns destes itens não têm expiração automática configurada. A Política de Privacidade deverá refletir estas categorias e a retenção real.
- O service worker guarda apenas recursos estáticos, não HTML, APIs nem dados de conta; não é registado diretamente nas páginas `/s/`, `/embed/` ou subdomínios de clientes.
- **Correção funcional pendente:** `sf_consent` tem `Max-Age` de um ano no cookie, mas a cópia `localStorage` não tem timestamp nem expiração; quando a pessoa regressa, a aplicação pode recriar o cookie enquanto a preferência local continuar guardada. A duração efetiva não é limitada a um ano. Implementar expiração verificável da preferência e novo pedido de consentimento após o prazo, antes da revisão final.
- A inspeção em browser de produção continua pendente para confirmar cookies efetivamente emitidos, eventuais cookies de infraestrutura e validade efetiva dos cookies Supabase.
- Referência nacional: https://diariodarepublica.pt/dr/detalhe/lei/41-2004-478857

### Regulamento dos Serviços Digitais — Regulamento (UE) 2022/2065 (DSA)

- O SiteFácil armazena e disponibiliza informação fornecida por clientes. O advogado deve confirmar o enquadramento como serviço de alojamento/intermediário e as obrigações concretas.
- Rever, no mínimo, os artigos 11.º/12.º (pontos de contacto), 16.º (mecanismo de notificação e ação para conteúdo ilegal) e 17.º (fundamentação de decisões de restrição/remoção/suspensão, quando aplicável).
- O mecanismo do artigo 16.º deve ser eletrónico, simples e acessível, e permitir identificar o conteúdo por URL, explicar por que é alegadamente ilegal e fornecer os elementos exigidos pelo regulamento.
- Não assumir que a dimensão de micro ou pequena empresa afasta todas as obrigações de alojamento. As isenções aplicáveis a certas categorias de plataformas não equivalem a uma isenção geral de todos os deveres de alojamento.
- Referência oficial: https://eur-lex.europa.eu/eli/reg/2022/2065/oj

### Responsabilidade por produtos defeituosos — Diretiva (UE) 2024/2853

- Inclui expressamente o software na definição de produto. Contudo, a diretiva esclarece que os serviços digitais não são abrangidos enquanto serviços em si mesmos; certos serviços digitais conexos podem ser componentes de um produto se preencherem os requisitos legais.
- A diretiva aplica-se aos produtos colocados no mercado ou que entrem em serviço após 9 de dezembro de 2026.
- O artigo 15.º proíbe limitar ou excluir, por contrato ou direito nacional, a responsabilidade do operador económico perante a pessoa lesada no âmbito da diretiva. Não é admissível aplicar um teto de fees dos últimos 12 meses a essa responsabilidade.
- O advogado deve qualificar a plataforma, o software, os serviços de alojamento e os componentes, e confirmar a transposição portuguesa e o regime transitório na data da revisão.
- Referência oficial: https://eur-lex.europa.eu/eli/dir/2024/2853/oj

### Cláusulas contratuais gerais — Decreto-Lei n.º 446/85

- Rever os artigos 12.º, 15.º, 17.º e 18.º e a aplicação a consumidores e contratos entre profissionais.
- O artigo 18.º proíbe, entre outras, certas exclusões de responsabilidade por danos pessoais e por incumprimento em caso de dolo ou culpa grave, e outras exclusões ali enumeradas.
- Não incluir cláusula geral de indemnização, foro ou não reembolso sem verificar transparência, proporcionalidade e proibições legais.
- Referência oficial: https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1985-34436475

### Código Civil — artigo 809.º

- Não usar o artigo 809.º como justificação genérica para qualquer regra sobre dolo ou culpa grave: o artigo trata da renúncia antecipada do credor aos direitos em caso de não cumprimento ou mora.
- A análise de cláusulas limitativas deve ser conjugada com o regime das cláusulas contratuais gerais, as normas de responsabilidade aplicáveis e a Diretiva 2024/2853.
- Referência oficial: https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1966-34509075

## Decisões de produto e comerciais ainda por fechar

- **Preços:** a configuração principal ainda apresenta 99 € no primeiro ano e 60 €/ano de renovação, enquanto a proposta comercial mais recente de trabalho indica 150 € no primeiro ano (ou 99 € para os primeiros 50 clientes fundadores) e 89 €/ano de renovação. Não alterar checkout nem publicar estes valores nos Termos até existir decisão comercial final e igualdade entre site, backend, Stripe e contrato.
- **Domínios:** o código ainda indica pesquisa informativa, sem compra/reserva/registro ativo. O teto de 15 €/ano e cobrança da diferença só podem ser prometidos quando existirem contrato, fornecedor, custo, processo de titularidade e operação reais.
- **Renovação:** decidir se é automática, como se obtém consentimento explícito, prazos de aviso, cancelamento e tratamento de falha de pagamento.
- **B2B/B2C:** decidir se haverá termos diferentes, contrato B2B autónomo e DPA para clientes que recolham dados nos sites.
- **Responsabilidade:** advogado deve avaliar se é possível prever um limite específico entre profissionais, sem estender a cláusula a responsabilidades imperativas ou proibidas.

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
