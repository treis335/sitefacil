export type AjudaFaq = {
  categoria: string;
  pergunta: string;
  resposta: string;
  href?: string;
  linkTexto?: string;
};

export const AJUDA_FAQ: AjudaFaq[] = [
  {
    categoria: "Criar o meu site",
    pergunta: "Como posso criar um site para o meu negócio?",
    resposta: "Abra a galeria de modelos, escolha a atividade que melhor corresponde ao seu negócio e explore a demonstração. Depois preencha os dados, personalize o resultado e avance para a compra quando estiver satisfeito.",
    href: "/modelos",
    linkTexto: "Ver modelos disponíveis",
  },
  {
    categoria: "Criar o meu site",
    pergunta: "Posso ver o site antes de pagar?",
    resposta: "Sim. Pode explorar os modelos e ver a demonstração com os dados do seu negócio antes de concluir a compra. Só avance quando confirmar que o resultado corresponde ao que pretende.",
    href: "/modelos",
    linkTexto: "Explorar demonstrações",
  },
  {
    categoria: "Criar o meu site",
    pergunta: "Preciso de saber programar?",
    resposta: "Não. O processo é feito através de formulários e opções de personalização. Não precisa de instalar software nem escrever código.",
  },
  {
    categoria: "Preços e pagamentos",
    pergunta: "Quanto custa criar um site?",
    resposta: "A oferta fundador é 99 € no primeiro ano para os primeiros 50 clientes pagos. Depois, o preço regular do primeiro ano é 150 €. A renovação custa 89 € por ano, num pagamento único. O preço fica guardado no contrato do site e não aumenta por futuras alterações da tabela.",
  },
  {
    categoria: "Domínios",
    pergunta: "O domínio fica em meu nome?",
    resposta: "Sim. Quando a compra de domínios próprios estiver ativa, o domínio será registado em nome legal do cliente, com os dados e NIF fornecidos pelo próprio. A SiteFácil faz apenas a gestão técnica. Nesta fase, a compra e o registo automático ainda não estão ativos; o site utiliza o endereço SiteFácil e não é cobrada qualquer taxa de domínio.",
    href: "/conta/dominios",
    linkTexto: "Consultar o estado dos domínios",
  },
  {
    categoria: "Domínios",
    pergunta: "Quanto custa um domínio próprio?",
    resposta: "O pacote comercial inclui um domínio standard até 15 € por ano. Se o custo do domínio escolhido ultrapassar esse valor, paga apenas a diferença. O preço de registo inicial e o preço de renovação são verificados separadamente e apresentados antes da confirmação. A compra automática ainda está em validação e não é cobrado qualquer domínio nesta fase.",
    href: "/conta/dominios",
    linkTexto: "Consultar os domínios",
  },
  {
    categoria: "Preços e pagamentos",
    pergunta: "Quando fica o site online?",
    resposta: "Depois de concluir a compra, o pagamento tem de ser confirmado. Enquanto estiver pendente, o site ainda não é apresentado como publicado na sua conta.",
    href: "/conta/compras",
    linkTexto: "Consultar compras na minha conta",
  },
  {
    categoria: "Gerir o meu site",
    pergunta: "Como posso alterar textos, contactos ou fotografias?",
    resposta: "Entre na sua conta, abra o site que pretende alterar e escolha a opção de personalização. Aí pode editar os conteúdos e os elementos disponíveis no editor, guardar e voltar a consultar o site.",
    href: "/conta/sites",
    linkTexto: "Abrir os meus sites",
  },
  {
    categoria: "Gerir o meu site",
    pergunta: "Como posso acompanhar o estado do meu site?",
    resposta: "O resumo da sua conta apresenta os sites associados, o respetivo estado e alertas importantes. Abra cada site para consultar os detalhes e as opções disponíveis.",
    href: "/conta",
    linkTexto: "Ir para a minha conta",
  },
  {
    categoria: "Domínios",
    pergunta: "Onde posso consultar os meus domínios?",
    resposta: "A área de cliente inclui uma secção de domínios para consultar os domínios associados à sua conta e o respetivo estado.",
    href: "/conta/dominios",
    linkTexto: "Consultar domínios",
  },
  {
    categoria: "Conta e privacidade",
    pergunta: "Como posso descarregar os dados da minha conta?",
    resposta: "Na área de cliente, abra Conta e escolha «Descarregar os meus dados». O ficheiro inclui os dados da conta e os registos associados disponibilizados pela plataforma.",
    href: "/conta/dados",
    linkTexto: "Abrir os dados da minha conta",
  },
  {
    categoria: "API e integrações",
    pergunta: "Posso ligar o SiteFácil ao meu CRM, bot ou automação?",
    resposta: "Sim. A API permite criar demonstrações, registar oportunidades validadas e consultar o estado dos registos. Na página API encontra exemplos em cURL, Node.js e Python, cenários de integração e um planeador que recomenda endpoints e permissões.",
    href: "/api",
    linkTexto: "Explorar a API e o planeador de integrações",
  },
  {
    categoria: "API e integrações",
    pergunta: "Onde devo guardar a chave da API?",
    resposta: "Guarde a chave como segredo ou variável de ambiente no servidor. Nunca a coloque no browser, em aplicações públicas, em código enviado ao cliente ou num repositório. Crie apenas as permissões necessárias para cada integração.",
    href: "/api#quickstart",
    linkTexto: "Ver o guia de integração",
  },
  {
    categoria: "Ajuda e apoio",
    pergunta: "E se não encontrar a resposta aqui?",
    resposta: "Entre na sua conta e abra «Pedidos de apoio». Escolha o site relacionado e descreva o que está a acontecer. Use esta área sobretudo para situações que não consegue resolver com as opções de personalização ou gestão disponíveis.",
    href: "/conta/pedidos",
    linkTexto: "Abrir pedidos de apoio",
  },
];

export type AjudaGuia = {
  categoria: string;
  titulo: string;
  resumo: string;
  passos: Array<{ titulo: string; descricao: string }>;
  verificacoes?: string[];
  href?: string;
  linkTexto?: string;
  palavrasChave: string[];
};

export const AJUDA_GUIAS: AjudaGuia[] = [
  {
    categoria: "Criar o meu site",
    titulo: "Criar, rever e publicar o primeiro site",
    resumo: "Do modelo à publicação, sem perder as alterações feitas na pré-visualização.",
    passos: [
      { titulo: "Escolha a atividade", descricao: "Abra os modelos e selecione o tipo de negócio mais próximo do seu. Pode consultar exemplos antes de começar." },
      { titulo: "Preencha os dados essenciais", descricao: "Indique o nome, a cidade, o telefone e os serviços. Os campos adicionais são opcionais e podem ser completados mais tarde." },
      { titulo: "Reveja a pré-visualização", descricao: "Confirme textos, cores e fotografias. Alterne entre computador e telemóvel e corrija tudo antes de avançar." },
      { titulo: "Confirme as condições e o pagamento", descricao: "Leia os Termos e a Política de Privacidade, confirme o pedido de publicação imediata e avance apenas depois de verificar o resumo do preço." },
      { titulo: "Confirme a publicação", descricao: "Aguarde a confirmação do pagamento. Depois, abra a sua conta e o endereço público para verificar o resultado." },
    ],
    verificacoes: [
      "Um pagamento pendente não significa que o site já esteja publicado.",
      "Não repita o pagamento enquanto existir uma sessão anterior em processamento.",
      "Guarde o endereço público do site depois da publicação.",
    ],
    href: "/modelos",
    linkTexto: "Explorar modelos",
    palavrasChave: ["primeiro site", "criar", "publicar", "modelo", "checkout", "pagamento", "pré-visualização"],
  },
  {
    categoria: "Gerir o meu site",
    titulo: "Editar textos, cores e fotografias depois da publicação",
    resumo: "Faça alterações na sua conta e confirme-as em computador e telemóvel.",
    passos: [
      { titulo: "Abra a sua conta", descricao: "Entre com a mesma conta usada na compra e abra a lista dos seus sites." },
      { titulo: "Escolha o site certo", descricao: "Confirme o nome e o endereço antes de abrir o editor." },
      { titulo: "Edite o conteúdo", descricao: "Altere os textos diretamente na pré-visualização, ajuste a cor e substitua as fotografias que pretende atualizar." },
      { titulo: "Guarde e confirme", descricao: "Aguarde a mensagem de confirmação. Abra o endereço público numa nova janela e verifique também a versão móvel." },
    ],
    verificacoes: [
      "Se uma fotografia não carregar, confirme o formato e o tamanho e tente novamente.",
      "Se o editor indicar um erro, não feche a página antes de copiar a mensagem.",
      "Uma falha ao carregar a lista não significa que o site tenha sido apagado.",
    ],
    href: "/conta/sites",
    linkTexto: "Abrir os meus sites",
    palavrasChave: ["editar", "texto", "cor", "fotografia", "imagem", "guardar", "telemóvel", "editor"],
  },
  {
    categoria: "Domínios",
    titulo: "Escolher um domínio e perceber o preço",
    resumo: "Saiba o que está incluído, como é calculada a diferença e quem fica como titular legal.",
    passos: [
      { titulo: "Escolha o nome", descricao: "Use um nome simples e fácil de associar ao negócio. A pesquisa de disponibilidade não reserva o domínio." },
      { titulo: "Compare os dois preços", descricao: "Antes da compra devem ser apresentados separadamente o custo de registo inicial e o custo de renovação anual confirmados pelo fornecedor." },
      { titulo: "Veja o suplemento", descricao: "O pacote inclui um domínio standard até 15 €/ano. Quando o custo aplicável for superior, paga apenas a diferença; o suplemento inicial e o de renovação podem não ser iguais." },
      { titulo: "Confirme o titular", descricao: "O domínio deve ficar em nome da pessoa ou empresa cliente, com os dados e NIF corretos. A SiteFácil trata apenas da gestão técnica." },
      { titulo: "Confirme antes de pagar", descricao: "Só avance quando disponibilidade, titularidade, preço inicial e renovação estiverem confirmados no resumo final." },
    ],
    verificacoes: [
      "A pesquisa atualmente integrada suporta .pt e .com; não escolha .com.pt ou .eu enquanto não aparecerem como suportados no fluxo de compra.",
      "A compra e o registo de domínios ainda não estão ativos. A pesquisa não cria uma reserva, não regista o domínio e não cobra qualquer valor.",
      "Nunca envie palavras-passe, códigos de acesso ou documentos de identificação por um pedido de apoio comum.",
    ],
    href: "/conta/dominios",
    linkTexto: "Consultar a área de domínios",
    palavrasChave: ["domínio", "dominio", "premium", "15 euros", "15 €", "nif", "titular", "pt", "com", "com.pt", "eu", "registo", "renovação"],
  },
  {
    categoria: "Preços e pagamentos",
    titulo: "Consultar uma compra ou resolver um pagamento pendente",
    resumo: "Veja o estado do pagamento e evite criar cobranças duplicadas.",
    passos: [
      { titulo: "Abra as compras", descricao: "Na sua conta, consulte o estado da compra associada ao site." },
      { titulo: "Leia o estado atual", descricao: "Se o pagamento estiver em processamento, aguarde a atualização. O sistema sincroniza o estado com o fornecedor de pagamento." },
      { titulo: "Retome apenas quando estiver disponível", descricao: "Se a compra estiver pendente ou falhada e já não existir uma sessão válida, use a opção de pagamento apresentada na conta." },
      { titulo: "Peça apoio em caso de divergência", descricao: "Se o banco indicar uma cobrança concluída mas a compra continuar por confirmar, envie o identificador da compra e a referência não sensível do pagamento." },
    ],
    verificacoes: [
      "Nunca partilhe o número completo do cartão, CVC, palavra-passe bancária ou códigos de autenticação.",
      "Não tente pagar repetidamente quando a página indicar que o Stripe está a confirmar o pagamento.",
    ],
    href: "/conta/compras",
    linkTexto: "Consultar as minhas compras",
    palavrasChave: ["pagamento", "pendente", "stripe", "cartão", "multibanco", "mbway", "compra", "duplicado", "renovar"],
  },
  {
    categoria: "Preços e pagamentos",
    titulo: "Renovar o site e manter o serviço ativo",
    resumo: "Consulte a data e o valor da renovação antes de criar um novo pagamento.",
    passos: [
      { titulo: "Abra a sua conta", descricao: "Selecione o site cuja renovação pretende consultar." },
      { titulo: "Confirme a data", descricao: "Veja a data de renovação e o estado atual do alojamento." },
      { titulo: "Confira o valor", descricao: "O valor de renovação deve corresponder ao preço anual bloqueado no contrato, acrescido apenas do suplemento anual do domínio, quando aplicável." },
      { titulo: "Pague uma única vez", descricao: "Use a ação de renovação disponível e aguarde a confirmação antes de tentar novamente." },
    ],
    verificacoes: [
      "O preço de renovação não deve mudar por uma alteração posterior do preço de tabela.",
      "Se existir um domínio premium, o seu suplemento de renovação deve estar visível antes de confirmar.",
    ],
    href: "/conta",
    linkTexto: "Abrir o resumo da conta",
    palavrasChave: ["renovação", "renovar", "89", "ano", "anual", "alojamento", "domínio premium"],
  },
  {
    categoria: "API e integrações",
    titulo: "Ligar a API a um CRM, bot ou automação",
    resumo: "Crie uma integração com permissões mínimas e teste-a sem expor credenciais.",
    passos: [
      { titulo: "Escolha o cenário", descricao: "Na página da API, escolha o caso de uso mais próximo: CRM, bot, automação ou portal de parceiros." },
      { titulo: "Crie uma chave com permissões mínimas", descricao: "Use apenas os scopes necessários para a integração." },
      { titulo: "Guarde a chave no servidor", descricao: "Coloque a chave numa variável de ambiente ou gestor de segredos. Nunca a envie para o browser." },
      { titulo: "Teste e acompanhe", descricao: "Comece pelos exemplos cURL, Node.js ou Python e acompanhe os resultados e limites da integração." },
    ],
    verificacoes: [
      "Nunca coloque uma chave API em código público, repositórios ou aplicações front-end.",
      "Revogue uma chave que tenha sido exposta e crie uma nova.",
    ],
    href: "/api",
    linkTexto: "Abrir a documentação e o planeador da API",
    palavrasChave: ["api", "crm", "bot", "n8n", "make", "integração", "chave", "token", "scope"],
  },
];
