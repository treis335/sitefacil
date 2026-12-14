# Propostas privadas de demonstração

## Fluxo
1. Um parceiro autenticado cria uma demonstração em Área de parceiro > Preparar uma demonstração.
2. A API valida o tipo de negócio e os dados básicos, associa a referência do parceiro e cria um token aleatório de 256 bits.
3. Só o hash SHA-256 do token é guardado na base de dados. O link privado expira ao fim de 7 dias.
4. A página de demonstração usa o mesmo componente visual dos sites, inclui aviso de que não é um site oficial nem foi aprovado pelo negócio, e envia noindex, nofollow, noarchive e Cache-Control: private, no-store.
5. O visitante pode aceitar os termos e reclamar o site. Depois de entrar na conta, a plataforma cria um site pendente e uma compra pendente com a mesma informação; o pagamento continua no fluxo Stripe existente.
6. A proposta fica marcada como reclamada e não pode ser convertida por outra conta.

## Segurança e recuperação
- Apenas parceiros e administradores podem criar propostas.
- O código de parceiro é obtido da sessão autenticada ou validado no servidor.
- Dados do negócio são sanitizados; imagens não são copiadas para a demonstração. O titular pode adicioná-las depois.
- A conversão usa uma reserva com lease de 2 minutos, uma relação única entre proposta e site e operações que podem ser retomadas após falhas.
- O cron diário marca propostas expiradas e remove registos expirados/cancelados após 90 dias. Propostas reclamadas são preservadas.
- Não existe envio automático de mensagens. A criação da demonstração não autoriza contacto de marketing.
- A recolha de dados deve respeitar as fontes permitidas, direitos de autor, RGPD e regras de comunicações comerciais.

## Migration
Executar no Supabase SQL Editor a migration 20261223000000_propostas_sites.sql antes de ativar o fluxo. Sem a migration, a API falha de forma segura e não cria sites.