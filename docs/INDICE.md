# SiteFácil — índice da documentação

Este índice é a porta de entrada para qualquer pessoa ou agente que trabalhe no repositório.

## Começar aqui — ordem de leitura

1. [README](../README.md) — visão curta, stack e limites de segurança.
2. [Arquitetura global](ARQUITETURA-GLOBAL.md) — funcionamento, fluxos, serviços e destino arquitetural.
3. [Mapa da implementação](MAPA-IMPLEMENTACAO.md) — ficheiros, APIs, pagamentos, domínios, testes e lacunas confirmadas.
4. [Auditoria de segurança e fluxos](AUDITORIA-SEGURANCA-E-FLUXOS.md) — riscos observados e prioridades antes de produção.
5. [Plano de fiabilidade Stripe](PLANO-FIABILIDADE-STRIPE.md) — desenho de idempotência, tentativas, webhooks e testes.
6. [Guia operacional](GUIA-DE-TRABALHO.md) — como trabalhar, testar, rever e entregar alterações.
7. [Roadmap mestre](ROADMAP.md) — estado atual, bloqueios, decisões e próximos trabalhos.

## Plano de lançamento e preparação

| Documento | Conteúdo |
|---|---|
| [Plano de lançamento — 15 dias](PLANO-LANCAMENTO-15-DIAS.md) | Critérios para demonstração a investidores, lançamento comercial, bloqueios e sequência de validação |

## Documentação por domínio

| Documento | Conteúdo |
|---|---|
| [Domínios](DOMINIOS.md) | Histórico e implementação existente de domínios/DNS; confirmar divergências com a decisão DNA |
| [Conformidade Domain Name API](DOMAIN-NAME-API-COMPLIANCE.md) | Obrigações de revenda e requisitos de conformidade |
| [Plano de testes DNA OTE](DOMAIN-NAME-API-OTE-TEST-PLAN.md) | Plano de validação antes de produção |
| [API e integrações](API-INTEGRACOES.md) | Integrações externas, propostas e oportunidades |
| [Portal público da API](/api) | Guia de integração, exemplos e especificação OpenAPI 3.1 |
| [Propostas](PROPOSTAS.md) | Demonstrações privadas e conversão |
| [Notas históricas do README](NOTAS-HISTORICAS-README.md) | Conteúdo antigo preservado, não operacional |

## Documentos que devem acompanhar alterações

- Arquitetura ou fluxos: atualizar [Arquitetura global](ARQUITETURA-GLOBAL.md).
- Ficheiros, APIs, tabelas ou testes: atualizar [Mapa da implementação](MAPA-IMPLEMENTACAO.md).
- Método de trabalho: atualizar [Guia operacional](GUIA-DE-TRABALHO.md).
- Progresso, bloqueios ou decisões: atualizar [Roadmap mestre](ROADMAP.md).
- Novo documento: adicionar aqui.
- Nova migração: indicar o estado **preparada**, **enviada**, ou **executada e confirmada**; nunca inferir execução.

## Regra de transparência

O código e os testes determinam o que está implementado. A documentação separa a implementação observada do destino arquitetural. Quando houver divergência, abrir uma tarefa para reconciliar; não declarar automaticamente que o desenho corresponde ao runtime.
