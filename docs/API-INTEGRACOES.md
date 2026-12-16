# API de integrações — propostas SiteFácil

A API permite a uma integração autorizada criar uma demonstração privada. Não publica o site, não envia mensagens e não confirma que o negócio aprovou a proposta.

## Autenticação

Cada integração recebe uma chave individual em **Administração → Integrações**. Aí também pode associar um parceiro, definir permissões, configurar o limite horário e revogar a chave. Envie-a no cabeçalho:

```http
Authorization: Bearer sf_live_<chave>
Content-Type: application/json
```

A chave só é apresentada uma vez. A base de dados guarda apenas o hash SHA-256 e um prefixo não secreto para identificação no painel. Se a perder, revogue-a e crie outra. Use uma chave diferente por bot/ambiente (desenvolvimento e produção) e nunca a inclua no frontend, em repositórios, logs ou pedidos de suporte.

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

## Exemplo de chamada (Node.js)

Guarde a chave num segredo do servidor, por exemplo na variável `SITEFACIL_API_KEY`. Não a exponha com prefixos `NEXT_PUBLIC_` nem a envie a partir do browser.

```js
const response = await fetch(`${process.env.SITEFACIL_URL}/api/v1/propostas`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.SITEFACIL_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    tipo: "lavandaria",
    nome: "Lavandaria Exemplo",
    cidade: "Leiria",
    telefone: "912 345 678",
    servicos: ["Lavagem e secagem"],
  }),
});

const resultado = await response.json();
if (!response.ok) throw new Error(resultado.erro ?? `HTTP ${response.status}`);
console.log(resultado.id, resultado.url);
```

`SITEFACIL_URL` deve ser a origem HTTPS oficial do projeto, sem barra final. O exemplo é executado num servidor ou função backend, nunca num componente cliente.

## Permissões e limites

- `propostas:create`: criar demonstrações.
- `propostas:read`: consultar o estado das demonstrações pertencentes à integração.
- `prospeccao:create`: registar oportunidades; não concede autorização para contactar negócios.
- `prospeccao:read`: consultar o estado das oportunidades registadas pela integração.
- Limite por integração configurado no painel (por defeito 30 pedidos por hora).
- Corpo máximo: 30 KB para propostas e 12 KB para oportunidades.
- Respostas de autenticação inválida não revelam se uma chave existe.
- Revogar uma chave bloqueia imediatamente novos pedidos.

## Consultar o estado de registos

As permissões de leitura são independentes das permissões de criação. Uma chave só pode consultar registos que a própria integração criou ou que foram gerados a partir de uma oportunidade dessa integração.

- `GET /api/v1/propostas/{id}` — requer `propostas:read`. Devolve o identificador, estado, datas de criação/expiração e se a demonstração já foi convertida. Não devolve os dados pessoais nem o conteúdo do site.
- `GET /api/v1/oportunidades/{id}` — requer `prospeccao:read`. Devolve o estado da oportunidade e, quando existe, o estado/datas da demonstração associada. Não devolve contactos, notas internas ou dados da fonte.

Ambos os pedidos usam o mesmo cabeçalho `Authorization: Bearer`, respeitam o limite horário da integração, são registados nas métricas e respondem com `Cache-Control: no-store`. Um identificador pertencente a outra integração é tratado como inexistente (`404`), para não revelar registos de terceiros. As demonstrações criadas antes da ativação desta associação não ficam retroativamente ligadas a uma chave e, por isso, não são consultáveis por estes endpoints.

## Respostas HTTP e repetição

| Código | Significado | Ação recomendada |
|---|---|---|
| `201` | Registo criado | Guardar o identificador e não reenviar sem necessidade. |
| `400` | JSON ou campos inválidos, ou fonte não aceite | Corrigir os dados antes de repetir. |
| `401` | Chave ausente, inválida, inativa ou revogada | Confirmar o segredo no servidor; se necessário criar uma nova chave. |
| `403` | A chave não tem o scope necessário ou o parceiro associado não está ativo | Rever permissões no painel. |
| `409` | Oportunidade duplicada | Não repetir automaticamente; rever o registo existente. |
| `413` | Corpo acima do limite | Reduzir os dados enviados. |
| `422` | A oportunidade não cumpre a condição de ausência de website próprio | Rever a confirmação e o URL do negócio. |
| `429` | Limite horário atingido | Aplicar espera progressiva e voltar a tentar mais tarde, sem ciclos agressivos. |
| `503` | Serviço ou dependência temporariamente indisponível | Repetir com espera progressiva e limite de tentativas. |

As respostas de erro usam JSON com a propriedade `erro`. Não assumir que um pedido sem resposta falhou antes de verificar se foi criado: a API não disponibiliza atualmente uma chave de idempotência para o cliente.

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

Campos obrigatórios: `nome`, `tipo`, `cidade`, `origem_nome`, `origem_url` HTTP/HTTPS, `origem_licenca` (descrição da licença/termos) e as confirmações booleanas `website_ausente_confirmado` e `fonte_confirmada`. `natureza_entidade` aceita `pessoa_coletiva`, `pessoa_singular` ou `desconhecida`. `email` é opcional, mas quando preenchido tem de ser válido.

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


## Rotação e operação segura

- Para rodar uma chave: criar uma nova integração, atualizar o segredo no serviço externo, confirmar pedidos com a nova chave e só depois revogar a antiga.
- Se uma chave for exposta, revogá-la imediatamente e emitir outra; não tentar reutilizar o segredo comprometido.
- Não registar o cabeçalho `Authorization`, a chave completa, URLs privadas de propostas ou dados pessoais nos logs do bot.
- Definir timeout no cliente e limitar concorrência. Para `429` e `503`, usar espera progressiva com jitter e máximo de tentativas; não repetir cegamente erros `400`, `401`, `403`, `409`, `413` ou `422`.
- Os limites são agregados por integração e partilhados entre instâncias através do Postgres. A API falha fechada se o limitador não estiver disponível.
- Os registos de utilização e o último uso são dados operacionais; não constituem prova de consentimento, legitimidade da fonte ou autorização para contacto.
