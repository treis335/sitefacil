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
    resposta: "O preço apresentado atualmente é 99 € e inclui o primeiro ano de alojamento. A renovação, a partir do segundo ano, custa 60 € por ano.",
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
