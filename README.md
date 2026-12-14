# SiteFácil

Plataforma self-service para pequenos negócios criarem, personalizarem e publicarem um site sem terem de tratar da infraestrutura.

## Começar aqui

1. [Índice da documentação](docs/INDICE.md)
2. [Arquitetura global e fluxogramas](docs/ARQUITETURA-GLOBAL.md)
3. [Mapa da implementação real](docs/MAPA-IMPLEMENTACAO.md)
4. [Auditoria de segurança e fluxos](docs/AUDITORIA-SEGURANCA-E-FLUXOS.md)
5. [Plano de fiabilidade Stripe](docs/PLANO-FIABILIDADE-STRIPE.md)
6. [Guia de trabalho](docs/GUIA-DE-TRABALHO.md)
7. [Roadmap e bloqueios](docs/ROADMAP.md)

## Stack

- Next.js App Router + TypeScript
- Vercel — aplicação e alojamento
- Supabase — autenticação, PostgreSQL e Storage
- Stripe — checkout e confirmação por webhook
- Integrações de domínios — implementação existente Openprovider; transição alvo para DNA ainda por validar

## Estado e segurança

- A arquitetura documentada não significa que todos os fluxos estejam ativos em produção.
- O mapa de implementação identifica os caminhos de código e o que ainda precisa de auditoria.
- Não executar migrações sem confirmação do proprietário; a existência de um ficheiro SQL não prova que foi aplicado.
- Não ativar compras reais de domínios, renovações ou alterações DNS sem aprovação explícita.
- Não colocar segredos em código, issues, logs ou mensagens.
- Não assumir que um fornecedor, plano ou integração está pronto para utilização comercial sem validar os respetivos termos.

## Desenvolvimento

Requisitos e comandos para contribuidores encontram-se em [docs/GUIA-DE-TRABALHO.md](docs/GUIA-DE-TRABALHO.md). A CI oficial está em `.github/workflows/ci.yml` e executa instalação, auditoria de dependências, auditoria de templates, testes de domínio e build.

## Documentação histórica

O conteúdo extenso do README anterior foi preservado em [docs/NOTAS-HISTORICAS-README.md](docs/NOTAS-HISTORICAS-README.md). É apenas histórico: instruções antigas não prevalecem sobre o código e a documentação atual.
