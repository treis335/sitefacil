# API de integrações — propostas SiteFácil

A API permite a uma integração autorizada criar uma demonstração privada. Não publica o site, não envia mensagens e não confirma que o negócio aprovou a proposta.

## Autenticação

Cada integração recebe uma chave individual em **Administração → Integrações**. Aí também pode associar um parceiro, definir permissões, configurar o limite horário e revogar a chave. Envie-a no cabeçalho:

\`\`\`http
Authorization: Bearer sf_live_<chave>
Content-Type: application/json
\`\`\`

A chave só é apresentada uma vez. A base de dados guarda apenas o hash SHA-256. Se a perder, revogue-a e crie outra.

## Criar demonstração

\`POST /api/v1/propostas\`

Exemplo:

\`\`\`json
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
\`\`\`

Campos obrigatórios: \`tipo\`, \`nome\`, \`cidade\`, \`telefone\` e pelo menos um serviço. O tipo tem de existir no catálogo SiteFácil. O conteúdo é validado e sanitizado pelo mesmo processo usado nas propostas manuais.

Resposta \`201\`:

\`\`\`json
{
  "id": "uuid",
  "url": "https://sitefacil.pt/proposta/<token>",
  "expiraEm": "data ISO-8601",
  "diasValidade": 7
}
\`\`\`

A URL é secreta: partilhe-a apenas com quem tem legitimidade para a receber. Expira ao fim de 7 dias. A demonstração está marcada como proposta, não é um site oficial e não deve ser apresentada como aprovada pelo negócio.

## Permissões e limites

- \`propostas:create\`: criar demonstrações.
- \`prospeccao:create\`: além da permissão anterior, identifica a origem como prospeção.
- Limite por integração configurado no painel (por defeito 30 pedidos por hora).
- Corpo máximo: 30 KB.
- Respostas de autenticação inválida não revelam se uma chave existe.
- Revogar uma chave bloqueia imediatamente novos pedidos.

## Utilização responsável

A integração tem de usar fontes de dados autorizadas e respeitar licenças, termos de utilização, RGPD e regras de comunicações comerciais. Não recolher dados por scraping de serviços que o proíbam. Não enviar emails, SMS ou mensagens automaticamente através desta API. Rever a informação e obter aprovação humana antes de contactar o negócio. Não inventar serviços, horários, contactos, avaliações, imagens ou factos.


## Registar oportunidades de prospeção

Uma chave com a permissão `prospeccao:create` também pode registar oportunidades sem website próprio:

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

A API rejeita negócios com website indicado, fontes não confirmadas e Google Maps. Verifica duplicados por nome/cidade, aplica o limite horário da chave e regista a integração de origem. A resposta `201` devolve apenas o identificador e o estado inicial. Não cria demonstrações, não envia mensagens e não inicia contacto comercial.
