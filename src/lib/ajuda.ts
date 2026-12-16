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
    resposta: "Quando a compra de domínios próprios estiver ativa, o domínio será registado em nome legal do cliente, com os dados e NIF fornecidos pelo próprio. A SiteFácil fará apenas a gestão técnica. Nesta fase, a compra e o registo automático ainda não estão ativos; o site utiliza o endereço SiteFácil e não é cobrada qualquer taxa de domínio.",
    href: "/conta/dominios",
    linkTexto: "Consultar o estado dos domínios",
  },
  {
    categoria: "Domínios",
    pergunta: "Quanto custa um domínio próprio?",
    resposta: "Quando a compra de domínios próprios estiver ativa, o pacote comercial incluirá um domínio standard até 15 € por ano. Se o custo do domínio escolhido ultrapassar esse valor, pagará apenas a diferença. O preço de registo inicial e o preço de renovação serão verificados separadamente e apresentados antes da confirmação. A compra automática ainda está em validação e não é cobrado qualquer domínio nesta fase.",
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
    categoria: "Conta e privacidade",
    pergunta: "Como entro na minha conta se não tenho palavra-passe?",
    resposta: "O acesso pode ser feito com um código de seis dígitos enviado para o seu email. Use o mesmo endereço que indicou na compra, consulte também a pasta de spam e peça um novo código se o anterior tiver expirado. Quando a opção estiver disponível, também pode entrar com Google.",
    href: "/entrar",
    linkTexto: "Entrar na minha conta",
  },
  {
    categoria: "Conta e privacidade",
    pergunta: "Não recebi o código de acesso. O que faço?",
    resposta: "Confirme se escreveu o email corretamente e aguarde até um minuto. Veja as pastas Spam, Lixo ou Promoções. Depois do intervalo apresentado no ecrã, pode pedir um novo código ou voltar atrás para corrigir o email.",
    href: "/entrar",
    linkTexto: "Pedir código de acesso",
  },
  {
    categoria: "Gerir o meu site",
    pergunta: "Que formatos e tamanhos de fotografia são aceites?",
    resposta: "São aceites imagens JPG/JPEG, PNG e WebP. Cada ficheiro enviado tem um limite de 1,5 MB; escolha imagens nítidas e comprimidas. A galeria permite até oito fotografias. Se atingir o limite, remova imagens antigas no editor e guarde as alterações.",
    href: "/conta/sites",
    linkTexto: "Abrir os meus sites",
  },
  {
    categoria: "Ajuda e apoio",
    pergunta: "Como envio um pedido de apoio e acompanho a resposta?",
    resposta: "Na sua conta, abra Pedidos de apoio, escolha o site e descreva o que está a acontecer ou o resultado que pretende. Pode escrever até 1000 caracteres. O histórico mostra o estado do pedido e a resposta da equipa.",
    href: "/conta/pedidos",
    linkTexto: "Abrir pedidos de apoio",
  },
  {
    categoria: "Preços e pagamentos",
    pergunta: "Onde encontro as minhas faturas?",
    resposta: "Em Histórico de compras pode consultar as compras registadas, os valores, os métodos e os estados. As faturas certificadas ainda não estão disponíveis na plataforma; a página informa quando a funcionalidade de faturação estiver ativa.",
    href: "/conta/compras",
    linkTexto: "Consultar o histórico de compras",
  },
  {
    categoria: "Preços e pagamentos",
    pergunta: "O banco confirmou o pagamento, mas o site continua pendente. Devo pagar outra vez?",
    resposta: "Não repita o pagamento enquanto a compra estiver a ser confirmada. Abra o Histórico de compras e aguarde pela atualização. Se continuar pendente apesar de o banco indicar que o pagamento foi concluído, envie um pedido de apoio com o número da compra e a referência não sensível. Nunca envie dados completos do cartão ou códigos bancários.",
    href: "/conta/compras",
    linkTexto: "Consultar as minhas compras",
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
      { titulo: "Veja o suplemento", descricao: "Quando a compra de domínios estiver ativa, o pacote incluirá um domínio standard até 15 €/ano. Quando o custo aplicável for superior, pagará apenas a diferença; o suplemento inicial e o de renovação podem não ser iguais." },
      { titulo: "Confirme o titular", descricao: "Quando o registo estiver ativo, o domínio ficará em nome da pessoa ou empresa cliente, com os dados e NIF corretos. A SiteFácil tratará apenas da gestão técnica." },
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
    palavrasChave: ["pagar", "pagamento", "pendente", "stripe", "cartão", "multibanco", "mbway", "compra", "duplicado", "renovar"],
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
  {
    categoria: "Conta e privacidade",
    titulo: "Entrar na conta ou recuperar o acesso",
    resumo: "Entre sem palavra-passe e recupere o acesso com o email associado à compra.",
    passos: [
      { titulo: "Abra a página de entrada", descricao: "Use a opção Entrar e introduza o mesmo email que utilizou quando criou ou comprou o site." },
      { titulo: "Peça o código", descricao: "Escolha Enviar código. O SiteFácil envia um código de seis dígitos para o email indicado." },
      { titulo: "Confirme a caixa de correio", descricao: "Aguarde até um minuto e consulte a caixa de entrada, Spam, Lixo e Promoções." },
      { titulo: "Introduza o código", descricao: "Regresse à página, escreva o código e confirme. Se não chegar, aguarde pelo fim do intervalo indicado e peça outro." },
      { titulo: "Corrija o email quando necessário", descricao: "Use Mudar o email para corrigir um endereço escrito incorretamente. A conta tem de usar o email associado ao site." },
    ],
    verificacoes: [
      "O código de acesso é pessoal. Nunca o envie à equipa de apoio ou a outra pessoa.",
      "Se a opção Google estiver visível, pode utilizá-la com a conta associada ao SiteFácil.",
      "Não crie uma segunda conta com outro email antes de confirmar onde está associado o site.",
    ],
    href: "/entrar",
    linkTexto: "Entrar na minha conta",
    palavrasChave: ["entrar", "login", "acesso", "código", "codigo", "email", "google", "spam", "palavra-passe", "recuperar", "conta bloqueada"],
  },
  {
    categoria: "Gerir o meu site",
    titulo: "Enviar fotografias e resolver falhas de carregamento",
    resumo: "Prepare imagens compatíveis e saiba como recuperar quando um envio falha.",
    passos: [
      { titulo: "Prepare os ficheiros", descricao: "Use JPG/JPEG, PNG ou WebP. Cada imagem enviada tem um limite de 1,5 MB; imagens mais leves tendem a carregar mais depressa." },
      { titulo: "Abra o editor", descricao: "Na sua conta, escolha o site e abra Personalizar o site. Toque no logótipo, imagem de topo, secção Sobre ou numa fotografia da galeria." },
      { titulo: "Escolha a imagem", descricao: "Selecione o ficheiro no dispositivo e aguarde até o envio terminar. Não feche o editor enquanto o envio estiver em curso." },
      { titulo: "Respeite os limites", descricao: "A galeria permite até oito fotografias. O armazenamento limita o número total de ficheiros enviados por site; remova imagens que já não utiliza." },
      { titulo: "Guarde as alterações", descricao: "Depois de substituir ou remover imagens, carregue em Guardar. Abra o site público e confirme o resultado." },
    ],
    verificacoes: [
      "Se o formato não for aceite, converta a imagem para JPG, PNG ou WebP.",
      "Se o ficheiro for demasiado pesado, reduza a dimensão ou a qualidade antes de o enviar.",
      "Se o envio falhar, tente novamente com uma imagem mais pequena e confirme a ligação à internet.",
      "Não carregue o mesmo ficheiro repetidamente enquanto o editor indicar que está a enviar.",
    ],
    href: "/conta/sites",
    linkTexto: "Abrir os meus sites",
    palavrasChave: ["foto", "fotografia", "imagem", "imagens", "upload", "carregar", "enviar", "jpg", "jpeg", "png", "webp", "logotipo", "logótipo", "galeria", "ficheiro", "erro"],
  },
  {
    categoria: "Ajuda e apoio",
    titulo: "Enviar um pedido de apoio e acompanhar a resposta",
    resumo: "Explique o problema com contexto para evitar trocas de mensagens desnecessárias.",
    passos: [
      { titulo: "Abra Pedidos de apoio", descricao: "Entre na sua conta e escolha Pedidos de apoio no menu lateral ou no menu da conta." },
      { titulo: "Escolha o site", descricao: "Se tiver mais do que um site, selecione aquele a que o pedido diz respeito." },
      { titulo: "Descreva o que pretende", descricao: "Indique o que estava a tentar fazer, o que aconteceu e qual seria o resultado esperado. Pode escrever até 1000 caracteres." },
      { titulo: "Envie o pedido", descricao: "Confirme o envio e consulte a lista Os meus pedidos para acompanhar o estado e ler a resposta." },
      { titulo: "Responda com informação adicional", descricao: "Quando necessário, envie um novo pedido com o detalhe em falta e indique o contexto do pedido anterior." },
    ],
    verificacoes: [
      "Inclua o nome do site e os passos que reproduzem o problema.",
      "Para pagamentos, indique o número da compra e uma referência não sensível.",
      "Nunca inclua palavras-passe, códigos de acesso, número completo de cartão ou CVC.",
      "Para alterações simples de textos, cores, contactos ou imagens, utilize primeiro o editor.",
    ],
    href: "/conta/pedidos",
    linkTexto: "Abrir pedidos de apoio",
    palavrasChave: ["ajuda", "apoio", "suporte", "pedido", "ticket", "contactar", "resposta", "problema", "falar com equipa", "atendimento"],
  },
  {
    categoria: "Preços e pagamentos",
    titulo: "Consultar compras e perceber a faturação",
    resumo: "Distinga o estado do pagamento, o histórico da compra e a disponibilidade das faturas.",
    passos: [
      { titulo: "Abra o histórico", descricao: "Na sua conta, escolha Compras para consultar a data, descrição, método, valor e estado de cada registo." },
      { titulo: "Confirme o estado", descricao: "Um registo pendente ainda não é uma confirmação de pagamento. Aguarde a atualização antes de repetir qualquer tentativa." },
      { titulo: "Guarde o número da compra", descricao: "O número apresentado no histórico ajuda a identificar o registo se precisar de apoio." },
      { titulo: "Consulte a faturação", descricao: "As faturas certificadas ainda não estão disponíveis na plataforma. O histórico de compras não substitui uma fatura." },
    ],
    verificacoes: [
      "Não partilhe o número completo do cartão, CVC, palavra-passe bancária ou códigos de autenticação.",
      "Se o banco indicar pagamento concluído e a compra permanecer pendente, envie um pedido de apoio com o número da compra.",
    ],
    href: "/conta/compras",
    linkTexto: "Abrir o histórico de compras",
    palavrasChave: ["compra", "compras", "fatura", "faturas", "faturação", "recibo", "histórico", "pagamento", "pendente", "cobrança"],
  },
];
