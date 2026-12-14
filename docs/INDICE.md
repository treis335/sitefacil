# SiteFácil — índice da documentação

Este índice é a porta de entrada para qualquer pessoa ou agente que trabalhe no projeto.

## Começar aqui — ordem de leitura

1. [README](../README.md) — visão curta, comandos e ligações principais.
2. [Arquitetura global](ARQUITETURA-GLOBAL.md) — funcionamento, fluxos, serviços, limites e estado pretendido.
3. [Guia operacional](GUIA-DE-TRABALHO.md) — como trabalhar, testar, rever e entregar alterações.
4. [Roadmap mestre](ROADMAP.md) — estado atual, bloqueios, decisões e próximos trabalhos.

## Documentação por domínio

| Documento | Conteúdo |
|---|---|
| [DOMINIOS](DOMINIOS.md) | Arquitetura e implementação de domínios, DNS e fornecedor |
| [Conformidade Domain Name API](DOMAIN-NAME-API-COMPLIANCE.md) | Obrigações de revenda e requisitos de conformidade |
| [Plano de testes DNA OTE](DOMAIN-NAME-API-OTE-TEST-PLAN.md) | Plano de validação antes de produção |
| [API e integrações](API-INTEGRACOES.md) | Integrações externas e endpoints |
| [Propostas](PROPOSTAS.md) | Propostas comerciais e demonstrações |

## Documentos que devem acompanhar alterações

- Alterações arquiteturais: atualizar [Arquitetura global](ARQUITETURA-GLOBAL.md).
- Mudança de método/processo: atualizar [Guia operacional](GUIA-DE-TRABALHO.md).
- Progresso, bloqueios ou decisões: atualizar [Roadmap mestre](ROADMAP.md).
- Novo documento: adicionar aqui.
- Nova migração: indicar no documento funcional correspondente e no roadmap o estado de execução confirmado.

## Regra de transparência

A documentação descreve o que está decidido e o que se pretende construir. O código e os testes determinam o que está efetivamente implementado. Quando houver divergência, abrir uma tarefa para reconciliar; não declarar automaticamente que a implementação corresponde ao desenho.
