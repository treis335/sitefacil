# Conformidade de revenda de domínios — SiteFácil

Este documento transforma as obrigações do Reseller Agreement aceite na conta Domain Name API em requisitos de produto, operação e suporte. Não substitui aconselhamento jurídico nem os contratos integrais do fornecedor. A versão aplicável é sempre a versão atual publicada pelo fornecedor e os acordos incorporados por referência.

## 1. Princípios obrigatórios

- O titular legal (Registrant / Registered Name Holder) é sempre o cliente identificado no registo do domínio. O SiteFácil não pode assumir a titularidade nem restringir indevidamente o controlo legítimo do cliente.
- Dados de identidade, contacto, faturação e registo têm de ser verdadeiros, completos e atualizados. Nunca preencher campos obrigatórios com dados fictícios ou placeholders.
- Antes de transmitir dados pessoais ao fornecedor, registry, ICANN ou entidades autorizadas, informar o cliente sobre destinatários, finalidades e consequências e obter a autorização/consentimento exigido.
- Qualquer alteração material aos dados do titular exige consentimento explícito, verificável e conservado. Não presumir poderes de agente designado.
- Não alegar que o SiteFácil é um registrar acreditado pela ICANN, nem que é um revendedor oficial/autorizado quando essa qualificação não tiver sido expressamente concedida.
- A pedido do cliente, identificar o registrar patrocinador aplicável.
- Não permitir sub-revenda, transferência de direitos de revendedor, utilização da conta por terceiros ou controlo efetivo por parceiros/integrações externas sem autorização escrita do fornecedor.
- Proibir spam, consultas abusivas, scraping, brute force, recolha não autorizada de dados e qualquer uso que prejudique a infraestrutura do fornecedor.
- Nunca usar OTE/teste como sistema live. Nunca misturar chaves OTE e live.

## 2. Obrigações do Reseller Agreement fornecido pelo titular da conta

| Referência | Obrigação | Requisito SiteFácil |
|---|---|---|
| 2.1 / 11.4 | Capacidade, idade e informação verdadeira | Dados da conta e declarações comerciais verdadeiros; sem identidade fictícia. |
| 2.2–2.3 | Termos e políticas atualizados | Rever alterações contratuais antes de continuar a utilizar os serviços. |
| 3.2–3.3 | Privacidade e comunicação de alterações de estatuto | Processo para atualizar dados e informar o fornecedor de alterações relevantes. |
| 3.4–3.6 | Atividades restritas e indemnização | Controlos antiabuso, revisão humana e bloqueio de atividades proibidas. |
| 3.7 / 4.14 | Titularidade | Registo em nome do cliente; não reclamar propriedade do domínio. |
| 3.8 / 4.11–4.13 | Regras ICANN e registry | Incorporar as regras aplicáveis nos termos do cliente e validar requisitos por TLD. |
| 3.9 | Contrato com o cliente e política de privacidade | Publicar contrato de registo/revenda, preços, renovações, dados, partilhas e obrigações. |
| 3.10 / 4.1 | Marcas e acreditação | Não usar marcas do fornecedor nem logótipo/expressão de acreditação ICANN sem autorização. |
| 3.11–3.12 | Declaração anual e auditoria | Calendário de conformidade, responsável e arquivo documental para responder a pedidos. |
| 4.2 | Registrar patrocinador | Informação disponível ao cliente quando solicitada. |
| 4.4–4.5 | Informação educativa e direitos do titular | Disponibilizar links ICANN aplicáveis no fluxo de compra e área de domínio. |
| 4.6 | Avisos e verificação | Explicar que fornecedor/registrar pode enviar avisos de renovação e verificação; monitorizar validação de email. |
| 4.7 | Preços | Mostrar preço de registo e renovação de forma clara antes da compra. |
| 4.8 | Retenção | Para gTLDs abrangidos, conservar contratos, comunicações e transações pelo período mínimo exigido, pelo menos 3 anos conforme o acordo fornecido; acesso rápido para auditoria. |
| 4.9 | Alteração material do titular | Consentimento explícito e prova documental antes de alterar dados. |
| 5–8 | Serviços adicionais | Contratos e consentimentos próprios para proxy, DNS e SSL, apenas se revendidos. |
| 10 | Dados e WHOIS | Informar partilhas, escrow e divulgação pública quando aplicável; recolher dados corretos e consentimentos necessários. |
| 11.6 | Uso da API e OTE | Limites, backoff, idempotência; nunca scraping ou OTE como live. |
| 11.7 | Proibição de sub-revenda | Parceiros não recebem chaves do fornecedor nem controlo da conta; qualquer modelo diferente exige autorização escrita. |
| 11.8 | Marketing | Sem preços enganosos, taxas escondidas ou alegações de estatuto não comprovadas. |
| 11.9–11.10 | Decisões legais e incumprimento | Processo de resposta a ordens e correção de incumprimentos dentro dos prazos. |

## 3. Requisitos do fluxo de compra

1. Obter o catálogo de TLDs e as regras atuais diretamente da API; não assumir que todas as extensões têm os mesmos campos, períodos, preços ou elegibilidade.
2. Verificar disponibilidade e preço atualizado imediatamente antes da compra.
3. Mostrar extensão, período, preço inicial, renovação, moeda, impostos e serviços adicionais confirmados; não estimar valores ausentes.
4. Informar se o TLD exige documentação, campos adicionais, trustee ou validação especial.
5. Mostrar a identidade do titular e os contactos antes da confirmação.
6. Recolher confirmação explícita do nome, extensão, período, preço total e titular.
7. Registar versão do contrato, timestamp, utilizador, evidência de consentimento, preço cotado e referência da ordem.
8. Enviar a ordem com chave de idempotência única; uma resposta ambígua exige reconciliação, nunca um segundo pedido cego.
9. Comunicar que emails de verificação podem ser enviados pelo registrar/registry e que a falta de validação pode suspender o domínio.
10. Renovação automática desligada por defeito; ativação separada e explícita, com preço e periodicidade comunicados.

## 4. Dados, privacidade e retenção

- Minimizar os dados recolhidos e limitar o acesso por função.
- Guardar prova de consentimento e histórico de transações em armazenamento protegido.
- Não registar chaves API, dados completos de pagamento, documentos de identificação ou payloads sensíveis em logs.
- Separar dados do titular, dados de faturação e contactos técnicos.
- Definir prazos de conservação e eliminação que conciliem RGPD, obrigações contratuais e regras ICANN/registry. Não eliminar prematuramente registos sujeitos a retenção obrigatória.
- Disponibilizar mecanismos para acesso, correção, oposição e outros direitos aplicáveis, sem comprometer obrigações legais de registo.

## 5. Parceiros e motores externos

- Parceiros SiteFácil podem referenciar clientes ou preparar propostas comerciais, mas não operam a conta Domain Name API nem executam ordens de registo.
- Não fornecer API keys do fornecedor a bots, parceiros, agências ou clientes.
- Motores externos de aquisição apenas podem enviar oportunidades através das APIs próprias SiteFácil, com origem/licença registada, limites e revisão humana.
- Não recolher dados por scraping proibido nem enviar marketing não solicitado em violação da lei ou do acordo.
- Qualquer autorização para terceiros controlarem ou utilizarem a conta de revendedor tem de ser obtida por escrito antes da implementação.

## 6. Condições de lançamento — bloqueios

Não ativar produção até todos os itens seguintes estarem concluídos:

- [ ] Confirmar por escrito que a conta individual/atividade independente está aprovada para revenda e que os dados fiscais/faturação estão corretos.
- [ ] Confirmar que o painel dm.domainnameapi.com emite as credenciais da DNA REST API documentada, e não credenciais de uma API Atak diferente.
- [ ] Testar OTE com chave própria de teste e reseller ID, incluindo .pt e pelo menos um gTLD.
- [ ] Ler o catálogo dinâmico e os campos de registo por TLD.
- [ ] Validar criação/reutilização de contactos, titularidade e verificação de email.
- [ ] Testar ordens assíncronas, idempotência, timeout e reconciliação.
- [ ] Definir como será testada a DNS, uma vez que a documentação consultada indica que gestão de registos DNS não está disponível em OTE.
- [ ] Rever os contratos atuais do fornecedor: reseller, utilizador/serviço, registo, transferências, gTLD/ccTLD, DNS, SSL e privacidade, conforme serviços ativados.
- [ ] Publicar contrato SiteFácil–cliente e política de privacidade atualizados, revistos para Portugal/UE.
- [ ] Validar faturação, IVA, preços, margem, reembolsos, renovações e cancelamentos.
- [ ] Confirmar por escrito qualquer dúvida sobre sub-revenda, uso por parceiros, tratamento de dados e responsabilidade.
- [ ] Obter aprovação expressa antes de mudar de OTE para produção.

## 7. Documentação técnica oficial consultada

- DNA REST API: https://cdn.domainnameapi.com/docs/
- Introdução e OTE: https://cdn.domainnameapi.com/docs/getting-started/
- Autenticação: https://cdn.domainnameapi.com/docs/getting-started/authentication/
- Contactos: https://cdn.domainnameapi.com/docs/contacts/
- Catálogo TLD: https://cdn.domainnameapi.com/docs/tlds/
- Informação legal: https://cdn.domainnameapi.com/pt/juridico

**Nota de rigor:** este documento reflete o acordo de revenda fornecido pelo utilizador e documentação técnica pública consultada. Não confirma, por si só, a aprovação da conta, a interpretação jurídica definitiva, a elegibilidade de todos os TLDs nem a compatibilidade contratual de cada funcionalidade.
