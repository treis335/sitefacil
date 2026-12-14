# API de integrações — propostas SiteFácil

A API permite a uma integração autorizada criar uma demonstração privada. Não publica o site, não envia mensagens e não confirma que o negócio aprovou a proposta.

## Autenticação

Cada integração recebe uma chave individual em **Administração → Integrações**. Aí também pode associar um parceiro, definir permissões, configurar o limite horário e revogar a chave. Envie-a no cabeçalho:

```http
Authorization: Bearer sf_live_<chave>
Content-Type: application/json
```

A chave só é apresentada uma vez. A base de dados guarda apenas o hash SHA-256. Se a perder, revogue-a e crie outra.

## Criar demonstração diretamente

`POST /api/v1/propostas`

Exemplo:

```json
{
  "tipo": "lavandaria",
  "nome": "Lavandaria Exemplo",
  "cidade": "Leiria",
  "telefone": "912 345 678",
  "email": "",
  "morada": "",
  "horario": "",
  "servicos": ["Lavagem e secagem", "Engomadoria"],
  "estilo": "moderno",
  "descricao": "Informação fornecida e validada pelo operador."
}
```

Campos obrigatórios: `tipo`, `nome`, `cidade`, `telefone` e pelo menos um serviço. O tipo tem de existir no catálogo SiteFácil. O conteúdo é validado e sanitizado pelo mesmo processo usado nas propostas manuais.

Resposta `201`:

```json
{
  "id": "uuid",
  "url": "https://sitefacil.pt/proposta/<token>",
  "expiraEm": "data ISO-8601",
  "diasValidade": 7
}
```

A URL é secreta: partilhe-a apenas com quem tem legitimidade para a receber. Expira ao fim de 7 dias. A demonstração está marcada como proposta, não é um site oficial e não deve ser apresentada como aprovada pelo negócio.

## Permissões e limites

- `propostas:create`: criar demonstrações.
- `prospeccao:create`: permite registar oportunidades; não concede autorização para contactar negócios.
- Limite por integração configurado no painel (por defeito 30 pedidos por hora).
- Corpo máximo: 30 KB para propostas e 12 KB para oportunidades.
- Respostas de autenticação inválida não revelam se uma chave existe.
- Revogar uma chave bloqueia imediatamente novos pedidos.

## Registar oportunidades de prospeção

Uma chave com a permissão `prospeccao:create` pode registar oportunidades sem website próprio:

`POST /api/v1/oportunidades`

Exemplo:

```json
{
  "nome": "Negócio Exemplo",
  "tipo": "lavandaria",
  "cidade": "Leiria",
  "telefone": "",
  "email": "",
  "natureza_entidade": "pessoa_coletiva",
  "website_ausente_confirmado": true,
  "fonte_confirmada": true,
  "origem_nome": "Diretório empresarial com licença de reutilização",
  "origem_url": "https://exemplo.pt/empresas/negocio",
  "origem_licenca": "Termos da fonte, versão e secção que autorizam reutilização",
  "notas": ""
}
```

A API rejeita negócios com website indicado, fontes não confirmadas e Google Maps, incluindo os seus links curtos conhecidos. Verifica duplicados por nome/cidade, aplica o limite horário da chave e regista a integração de origem. A resposta `201` devolve apenas o identificador e o estado inicial. Não cria demonstrações, não envia mensagens e não inicia contacto comercial.

## Arquitetura recomendada: aquisição externa

O motor de aquisição não faz parte da aplicação SiteFácil. Pode ser desenvolvido e alojado separadamente — por exemplo, um script, bot, serviço cloud, CRM ou sistema de um parceiro. A aplicação não precisa de executar crawlers nem de guardar credenciais de serviços externos.

Fluxo recomendado:

1. O sistema externo identifica uma oportunidade através de fontes cuja utilização esteja autorizada.
2. Verifica a origem, as condições de reutilização e se o negócio tem efetivamente website próprio.
3. Envia os dados mínimos para `POST /api/v1/oportunidades`, usando uma chave individual com o scope `prospeccao:create`.
4. O SiteFácil valida, limita, regista a origem e coloca a oportunidade no painel administrativo.
5. Um administrador revê os dados e pode preparar uma demonstração privada a partir da oportunidade aprovada.
6. O contacto comercial e a partilha do link são processos separados, sujeitos à base legal e às regras de comunicação aplicáveis.

Esta separação permite substituir ou executar vários motores externos sem alterar a aplicação central. Cada integração deve ter a sua própria chave, permissões mínimas, limite de utilização e possibilidade de revogação. Nunca colocar chaves de integração em código público, browsers ou aplicações distribuídas aos clientes.

## Utilização responsável

A integração tem de usar fontes de dados autorizadas e respeitar licenças, termos de utilização, RGPD e regras de comunicações comerciais. Não recolher dados por scraping de serviços que o proíbam. Não enviar emails, SMS ou mensagens automaticamente através desta API. Rever a informação e obter aprovação humana antes de contactar o negócio. Não inventar serviços, horários, contactos, avaliações, imagens ou factos.
