# Checklist legal e de confiança — SiteFácil

**Estado:** preparação sem custos adicionais. Este documento não substitui aconselhamento jurídico nem confirma conformidade legal.

## Elementos que já existem no código

| Elemento | Estado observado | Trabalho gratuito que fica feito |
|---|---|---|
| Termos e Condições | Página `/termos` no código | Manter aviso de rascunho e impedir indexação enquanto faltarem dados legais |
| Política de Privacidade | Página `/privacidade` no código | Não mostrar identidade fictícia; manter aviso de rascunho |
| Política de Cookies | Página `/cookies` e inventário de armazenamento existentes | Impedir indexação enquanto a identidade estiver incompleta; manter botão de preferências |
| Consentimento | Banner com opções “Só essenciais” e “Aceitar”; preferência do parceiro enviada após consentimento | Manter testes e rever a lista contra o armazenamento efetivamente usado |
| Livro de Reclamações | Ligação `https://www.livroreclamacoes.pt` já presente no rodapé | Confirmar a inscrição e a ligação oficial da entidade antes do lançamento |
| Identificação da entidade | `EMPRESA` ainda tem valores de exemplo | Aguardar denominação legal, NIF, morada e email reais; nunca inventar |
| Resolução alternativa de litígios (RAL) | Os Termos referem informação genérica, sem identificar uma entidade concreta | Identificar a entidade competente e os dados/contactos que devem ser publicados, com validação jurídica |
| Testemunhos | Não usar testemunhos fictícios | Recolher apenas testemunhos reais, autorizados e verificáveis após um piloto |

## Dados que têm de vir do responsável pela empresa

- Denominação legal completa.
- NIF da entidade responsável.
- Morada/sede legal.
- Email de contacto e suporte.
- Entidade RAL competente para a atividade e área geográfica, bem como contactos e forma de acesso.
- Confirmação de inscrição e acesso ao Livro de Reclamações Eletrónico.

Nenhum destes dados deve ser inventado ou inferido a partir do nome comercial.

## Revisões antes de uma versão comercial

1. Rever Termos, Privacidade e Cookies com base na entidade real e na operação efetiva.
2. Confirmar a lista completa de dados recolhidos (conta, sites, compras, imagens, propostas, parceiros, API, logs e suporte).
3. Confirmar finalidades, fundamentos, prazos de conservação, destinatários/subcontratantes, transferências e canais para exercício de direitos.
4. Comparar a Política de Cookies com todos os cookies, localStorage e pedidos de rede realmente usados.
5. Confirmar que os textos sobre renovação, cancelamento, reembolsos, direito de livre resolução e publicação correspondem ao serviço e ao fluxo real.
6. Verificar os links oficiais e a informação de RAL/Livro de Reclamações antes de aceitar clientes.
7. Guardar a aprovação da revisão jurídica e a versão final publicada.

## Bloqueios com custos — em espera

- Upgrade do plano de hosting para um plano compatível com a atividade comercial. A Vercel limita Hobby a uso pessoal/não comercial; a Fair Use Policy considera comercial uma deployment usada para benefício financeiro de alguém envolvido, incluindo trabalho pago. Não assumir que uma demonstração a investidores é permitida em Hobby.
- Compra/renovação do domínio próprio da plataforma.
- Contratos, taxas ou créditos de fornecedores necessários à operação de domínios em produção.
- Eventual contratação de revisão jurídica externa.

Nenhuma destas ações está autorizada por este checklist. Até o plano compatível estar ativo, não tratar a deployment Hobby como apta para operação ou demonstração comercial. A preparação do código, dos testes e da documentação continua sem executar estas ações.

## Política de demonstração e pagamentos

- O Stripe permanece limitado ao Test Mode.
- Não se devem receber pagamentos reais nem lançar comercialmente enquanto os bloqueios de hosting, identidade legal, RAL, termos e testes integrados não forem resolvidos.
- A demonstração a investidores deve usar contas/dados fictícios ou autorizados e identificar os fluxos que continuam em preparação.


Referências oficiais de utilização Vercel:
- https://vercel.com/legal/terms
- https://vercel.com/docs/limits/fair-use-guidelines
