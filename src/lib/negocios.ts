// Para adicionar um novo tipo de negócio basta acrescentar UM objeto aqui.
export interface TipoNegocio {
  id: string;
  nome: string;
  cor: string; // cor principal do site
  titulo: (nome: string, cidade: string) => string;
  servicos: string[]; // sugestão inicial
  demo: { nome: string; cidade: string; telefone: string; morada: string; horario: string; descricao: string };
}

export const NEGOCIOS: TipoNegocio[] = [
  {
    id: "lavandaria",
    nome: "Lavandaria",
    cor: "#0e7490",
    titulo: (n, c) => `${n}: roupa limpa e pronta em ${c}`,
    servicos: ["Lavagem e secagem", "Engomadoria", "Limpeza a seco", "Edredões e cobertores", "Recolha ao domicílio"],
    demo: { nome: "Lavandaria Sol", cidade: "Porto", telefone: "912 345 678", morada: "Rua das Flores 25", horario: "Seg-Sáb 8h-19h", descricao: "Roupa limpa, cheirosa e pronta no prazo combinado. Recolhemos e entregamos ao domicílio." },
  },
  {
    id: "construcao",
    nome: "Construção",
    cor: "#b45309",
    titulo: (n, c) => `${n}: obras bem feitas em ${c}`,
    servicos: ["Remodelações", "Pladur e tetos falsos", "Pavimentos e azulejos", "Telhados", "Orçamento gratuito"],
    demo: { nome: "Obras Marques", cidade: "Braga", telefone: "913 456 789", morada: "Rua da Obra 10", horario: "Seg-Sex 8h-18h", descricao: "Remodelações e construção com acabamento cuidado. Orçamento gratuito e prazos cumpridos." },
  },
  {
    id: "mecanico",
    nome: "Mecânico",
    cor: "#b91c1c",
    titulo: (n, c) => `${n}: oficina de confiança em ${c}`,
    servicos: ["Revisão e mudança de óleo", "Travões", "Diagnóstico eletrónico", "Pneus e alinhamento", "Ar condicionado"],
    demo: { nome: "Oficina Luís", cidade: "Lisboa", telefone: "914 567 890", morada: "Avenida da Oficina 42", horario: "Seg-Sex 9h-18h", descricao: "Reparação e manutenção automóvel com profissionalismo e confiança. O seu carro em boas mãos." },
  },
  {
    id: "pintor",
    nome: "Pintor",
    cor: "#4d7c0f",
    titulo: (n, c) => `${n}: pintura de interiores e exteriores em ${c}`,
    servicos: ["Pintura interior", "Pintura exterior", "Barramentos e estuque", "Papel de parede", "Orçamento gratuito"],
    demo: { nome: "Pinturas Costa", cidade: "Coimbra", telefone: "915 678 901", morada: "Rua das Tintas 7", horario: "Seg-Sex 8h-18h", descricao: "Pintura interior e exterior para casas e espaços comerciais. Orçamento sem compromisso." },
  },
  {
    id: "cabeleireiro", nome: "Cabeleireiro", cor: "#c026d3",
    titulo: (n, c) => `${n}: o seu estilo, bem cuidado em ${c}`,
    servicos: ["Corte feminino e masculino", "Coloração e madeixas", "Brushing e penteados", "Tratamentos capilares", "Noivas e eventos"],
    demo: { nome: "Salão Aurora", cidade: "Setúbal", telefone: "916 789 012", morada: "Rua da Beleza 14", horario: "Ter-Sáb 9h-19h", descricao: "Cortes, cor e tratamentos feitos com atenção ao detalhe. Marque a sua hora e saia a sentir-se bem." },
  },
  {
    id: "canalizador", nome: "Canalizador", cor: "#1d4ed8",
    titulo: (n, c) => `${n}: serviços de canalização em ${c}`,
    servicos: ["Reparação de fugas", "Desentupimentos", "Instalação de loiças e torneiras", "Esquentadores e termoacumuladores", "Assistência urgente"],
    demo: { nome: "Canalizações Reis", cidade: "Almada", telefone: "917 890 123", morada: "Rua dos Canos 3", horario: "Seg-Sáb 8h-20h", descricao: "Resolvemos fugas, entupimentos e instalações com rapidez e preço combinado. Atendimento urgente disponível." },
  },
  {
    id: "eletricista", nome: "Eletricista", cor: "#a16207",
    titulo: (n, c) => `${n}: eletricidade segura em ${c}`,
    servicos: ["Instalações elétricas", "Quadros e avarias", "Iluminação", "Certificação elétrica", "Assistência urgente"],
    demo: { nome: "Eletro Silva", cidade: "Leiria", telefone: "918 901 234", morada: "Rua da Corrente 9", horario: "Seg-Sex 8h-18h", descricao: "Instalações e reparações elétricas feitas com segurança e dentro das normas. Orçamento sem compromisso." },
  },
  {
    id: "restaurante", nome: "Restaurante", cor: "#c2410c",
    titulo: (n, c) => `${n}: sabores que valem a visita em ${c}`,
    servicos: ["Almoços e jantares", "Pratos do dia", "Take-away", "Eventos e grupos", "Reservas por telefone"],
    demo: { nome: "Tasca do Zé", cidade: "Aveiro", telefone: "919 012 345", morada: "Largo da Fonte 2", horario: "Ter-Dom 12h-23h", descricao: "Cozinha caseira, ingredientes frescos e um ambiente acolhedor. Reserve a sua mesa ou peça para levar." },
  },
  {
    id: "jardinagem", nome: "Jardinagem", cor: "#15803d",
    titulo: (n, c) => `${n}: jardins cuidados em ${c}`,
    servicos: ["Manutenção de jardins", "Corte de relva e sebes", "Poda e limpeza de terrenos", "Plantação e rega", "Orçamento gratuito"],
    demo: { nome: "Verde Vivo", cidade: "Viseu", telefone: "910 123 456", morada: "Estrada do Parque 21", horario: "Seg-Sáb 8h-18h", descricao: "Cuidamos do seu jardim ao longo do ano, com manutenção regular ou trabalhos pontuais." },
  },
  {
    id: "limpezas", nome: "Limpezas", cor: "#0d9488",
    titulo: (n, c) => `${n}: limpeza completa em ${c}`,
    servicos: ["Limpeza de casas", "Limpeza de escritórios", "Limpeza pós-obra", "Vidros e estores", "Limpeza de condomínios"],
    demo: { nome: "Brilho Total", cidade: "Faro", telefone: "911 234 567", morada: "Rua Limpa 5", horario: "Seg-Sáb 8h-19h", descricao: "Limpeza de casas e empresas, com atenção a cada espaço." },
  },
];

export const getTipo = (id: string) => NEGOCIOS.find((n) => n.id === id);

export const foto = (tipo: string, nome: string) => `/fotos/${tipo}/${nome}.jpg`;

// Três vantagens genéricas e seguras por tipo de negócio
export const VANTAGENS: Record<string, [string, string][]> = {
  lavandaria: [["Prazos combinados", "Combinamos o dia da entrega consigo."], ["Cuidado com cada peça", "Tratamos a sua roupa como se fosse nossa."], ["Preços claros", "Explicamos o valor antes de começar."]],
  construcao: [["Orçamento sem compromisso", "Visitamos a obra e explicamos tudo."], ["Prazos combinados", "Acompanhamos a obra do início ao fim."], ["Acabamento cuidado", "Cada detalhe conta."]],
  mecanico: [["Diagnóstico claro", "Explicamos o problema antes de reparar."], ["Preço combinado", "Orçamento antes de começar."], ["Atendimento por marcação", "Ligue e combine o melhor dia."]],
  pintor: [["Orçamento sem compromisso", "Vemos o espaço e damos-lhe um preço."], ["Trabalho limpo", "Protegemos a mobília e deixamos tudo arrumado."], ["Acabamento cuidado", "Atenção a cada detalhe."]],
};

// Passos de trabalho por tipo (textos genéricos e seguros, sem números inventados)
export const PASSOS: Record<string, [string, string][]> = {
  lavandaria: [["Entregue a roupa", "Na loja ou com recolha ao domicílio."], ["Tratamos de tudo", "Lavagem, secagem e engomadoria com cuidado."], ["Receba pronta", "No dia combinado, limpa e dobrada."]],
  construcao: [["Visita e orçamento", "Vemos a obra e damos-lhe um preço claro."], ["Planeamento", "Combinamos prazos, materiais e etapas."], ["Obra concluída", "Acabamento cuidado e espaço limpo."]],
  mecanico: [["Marque ou passe cá", "Por telefone, WhatsApp ou diretamente na oficina."], ["Diagnóstico e orçamento", "Explicamos o que se passa antes de reparar."], ["Carro pronto", "Reparado e testado, com o preço combinado."]],
  pintor: [["Visita e orçamento", "Medimos o espaço e damos-lhe um preço."], ["Preparação", "Protegemos tudo e tratamos as superfícies."], ["Pintura e acabamento", "Trabalho limpo e cores ao seu gosto."]],
};

export const CHAMADA: Record<string, string> = {
  lavandaria: "Precisa de roupa limpa sem perder tempo?",
  construcao: "Tem uma obra em mente? Peça um orçamento.",
  mecanico: "O seu carro precisa de atenção?",
  pintor: "Quer renovar o seu espaço?",
};

export const ESTILOS = [
  { id: "moderno", nome: "Moderno", desc: "Cores vivas e degradês" },
  { id: "elegante", nome: "Elegante", desc: "Claro, calmo e sofisticado" },
  { id: "ousado", nome: "Ousado", desc: "Escuro e de grande impacto" },
  { id: "vidro", nome: "Vidro", desc: "Vidro fosco e brilhos suaves" },
  { id: "minimal", nome: "Minimal", desc: "Limpo, branco e direto" },
  { id: "pop", nome: "Pop", desc: "Cores fortes e muito caráter" },
  { id: "editorial", nome: "Editorial", desc: "Revista contemporânea e fotografia" },
  { id: "natureza", nome: "Natural", desc: "Tons orgânicos e ambiente acolhedor" },
  { id: "industrial", nome: "Industrial", desc: "Contraste forte e linguagem robusta" },
  { id: "luxo", nome: "Luxo", desc: "Minimalismo premium e detalhes dourados" },
  { id: "organico", nome: "Orgânico", desc: "Editorial, fotográfico e intemporal" },
] as const;
const NUMEROS = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
export const N_ESTILOS = ESTILOS.length;
export const nEstilosTxt = NUMEROS[ESTILOS.length] ?? String(ESTILOS.length);
export const getEstilo = (id?: string) => ESTILOS.find((e) => e.id === id)?.id ?? "moderno";

Object.assign(VANTAGENS, {
  cabeleireiro: [["Marcação fácil", "Ligue ou envie mensagem e reservamos a sua hora."], ["Produtos de qualidade", "Cuidamos do seu cabelo com o que ele merece."], ["Atenção ao detalhe", "Ouvimos o que quer e aconselhamos."]],
  canalizador: [["Contacto direto", "Fale connosco por telefone ou WhatsApp."], ["Preço combinado", "Sabe o valor antes de começarmos."], ["Trabalho cuidado", "Cada reparação feita com atenção ao detalhe."]],
  eletricista: [["Segurança primeiro", "Trabalho feito dentro das normas."], ["Orçamento sem compromisso", "Avaliamos e explicamos tudo."], ["Atendimento urgente", "Avarias resolvidas com rapidez."]],
  restaurante: [["Ingredientes frescos", "Cozinha feita com produtos de qualidade."], ["Ambiente acolhedor", "Venha sozinho, em família ou com amigos."], ["Reservas e take-away", "Ligue e deixamos tudo pronto."]],
  jardinagem: [["Orçamento gratuito", "Visitamos o espaço e damos-lhe um preço."], ["Manutenção regular", "Visitas combinadas para cuidar do espaço."], ["Espaço limpo", "Levamos os resíduos no fim do trabalho."]],
  limpezas: [["Equipa dedicada", "Profissionais cuidadosos."], ["Produtos adequados", "Escolhidos para cada superfície."], ["Horários flexíveis", "Combinamos o horário consigo."]],
});
Object.assign(PASSOS, {
  cabeleireiro: [["Marque a sua hora", "Por telefone ou WhatsApp, quando lhe der jeito."], ["Fale connosco", "Diga-nos o que imagina e aconselhamos."], ["Saia a brilhar", "Um resultado de que vai gostar."]],
  canalizador: [["Ligue-nos", "Explique o problema e combinamos a visita."], ["Diagnóstico e preço", "Dizemos o que é preciso e quanto custa."], ["Problema resolvido", "Reparação feita e tudo limpo."]],
  eletricista: [["Contacte-nos", "Descreva o que precisa."], ["Avaliação e orçamento", "Vemos o local e damos um preço claro."], ["Trabalho concluído", "Instalação segura e testada."]],
  restaurante: [["Escolha o prato", "Pratos do dia e ementa variada."], ["Reserve ou peça", "Por telefone ou WhatsApp."], ["Desfrute", "Boa comida, bom ambiente."]],
  jardinagem: [["Visita e orçamento", "Vemos o jardim e propomos um plano."], ["Trabalho no jardim", "Corte, poda, limpeza e plantação."], ["Jardim a brilhar", "Tudo arrumado e a crescer bem."]],
  limpezas: [["Peça orçamento", "Diga-nos o espaço e a frequência."], ["Combinamos o horário", "Quando e como for mais prático."], ["Tudo a brilhar", "Limpeza completa e verificada."]],
});
Object.assign(CHAMADA, {
  cabeleireiro: "Pronta para um novo visual?",
  canalizador: "Tem uma fuga ou um entupimento?",
  eletricista: "Precisa de um eletricista de confiança?",
  restaurante: "Venha comer connosco. Reserve a sua mesa.",
  jardinagem: "Quer cuidar do seu jardim?",
  limpezas: "Precisa de ajuda com a limpeza?",
});

// Modelos novos (setores inspirados nas categorias dos sites de modelos mais usados, com textos e desenhos originais).
NEGOCIOS.push(
  { id: "barbearia", nome: "Barbearia", cor: "#4338ca", titulo: (n, c) => `${n}: cortes e barba em ${c}`,
    servicos: ["Corte de cabelo", "Barba e toalha quente", "Corte e barba", "Corte infantil", "Marcação por WhatsApp"],
    demo: { nome: "Barbearia Rocha", cidade: "Coimbra", telefone: "917 890 123", morada: "Rua do Comércio 18", horario: "Ter-Sáb 10h-20h", descricao: "Cortes clássicos e atuais, barba e cuidado do rosto. Marque a sua hora e saia a sentir-se bem." } },
  { id: "estetica", nome: "Estética e bem-estar", cor: "#be185d", titulo: (n, c) => `${n}: cuidado e bem-estar em ${c}`,
    servicos: ["Limpeza de pele", "Manicure e pedicure", "Massagem de relaxamento", "Depilação", "Marcação de tratamentos"],
    demo: { nome: "Espaço Pétala", cidade: "Viseu", telefone: "918 901 234", morada: "Avenida das Artes 9", horario: "Seg-Sáb 10h-19h", descricao: "Tratamentos de rosto e corpo, unhas e relaxamento, num espaço calmo e acolhedor." } },
  { id: "personal", nome: "Personal trainer", cor: "#6d28d9", titulo: (n, c) => `${n}: treino à sua medida em ${c}`,
    servicos: ["Treino personalizado", "Treino em pequenos grupos", "Avaliação inicial", "Plano de treino", "Treino ao ar livre"],
    demo: { nome: "Treino com Rita", cidade: "Leiria", telefone: "919 012 345", morada: "Rua do Desporto 5", horario: "Seg-Sex 7h-21h", descricao: "Treino personalizado, presencial ou ao ar livre, adaptado aos seus objetivos e ao seu ritmo." } },
  { id: "imobiliaria", nome: "Imobiliária", cor: "#0f766e", titulo: (n, c) => `${n}: imóveis e aconselhamento em ${c}`,
    servicos: ["Compra e venda", "Arrendamento", "Avaliação de imóveis", "Acompanhamento do processo", "Visitas marcadas"],
    demo: { nome: "Casa e Mar Imóveis", cidade: "Faro", telefone: "910 123 456", morada: "Rua do Porto 31", horario: "Seg-Sex 9h-18h", descricao: "Ajudamos a comprar, vender e arrendar casas, com acompanhamento em cada passo." } },
  { id: "fotografia", nome: "Fotografia", cor: "#1e293b", titulo: (n, c) => `${n}: fotografia que guarda momentos em ${c}`,
    servicos: ["Retratos e família", "Casamentos e eventos", "Fotografia de produto", "Sessões em estúdio", "Entrega digital"],
    demo: { nome: "Estúdio Lente", cidade: "Aveiro", telefone: "911 234 567", morada: "Rua da Luz 12", horario: "Seg-Sáb 10h-19h", descricao: "Fotografia de retratos, famílias, eventos e produtos, com olhar atento e luz natural." } },
  { id: "pastelaria", nome: "Pastelaria e café", cor: "#a16207", titulo: (n, c) => `${n}: pastelaria e café em ${c}`,
    servicos: ["Bolos e tartes", "Pão e folhados", "Café e pequeno-almoço", "Encomendas de festas", "Take-away"],
    demo: { nome: "Pastelaria Doce Canto", cidade: "Braga", telefone: "912 345 000", morada: "Praça Velha 3", horario: "Todos os dias 7h-20h", descricao: "Pão, bolos e café servidos todos os dias, com receitas caseiras e o sabor de sempre." } },
);
Object.assign(VANTAGENS, {
  barbearia: [["Marcação por mensagem", "Escolha o dia e a hora por telefone ou WhatsApp."], ["Atenção ao detalhe", "Ouvimos o que quer e acertamos no corte."], ["Ambiente descontraído", "Um espaço para estar à vontade."]],
  estetica: [["Espaço calmo", "Um ambiente pensado para relaxar."], ["Tratamentos explicados", "Dizemos em que consiste cada tratamento."], ["Marcação fácil", "Telefone ou WhatsApp, quando lhe der jeito."]],
  personal: [["Treino à sua medida", "Sessões adaptadas ao seu ponto de partida."], ["Acompanhamento próximo", "Atenção à sua técnica e ao seu ritmo."], ["Horários combinados", "Escolhemos o que melhor encaixa na sua semana."]],
  imobiliaria: [["Conversa franca", "Explicamos cada passo do processo."], ["Visitas combinadas", "Marcamos à sua disponibilidade."], ["Acompanhamento", "Apoio da primeira conversa à escritura."]],
  fotografia: [["Sessões à sua medida", "Combinamos o estilo e o local consigo."], ["Olhar atento", "Atenção à luz e aos pequenos momentos."], ["Entrega digital", "Fotografias entregues em formato digital."]],
  pastelaria: [["Receitas caseiras", "Doces e salgados feitos com cuidado."], ["Encomendas para festas", "Ligue e combinamos o que precisa."], ["Um café, sem pressas", "Venha sozinho, em família ou com amigos."]],
});
Object.assign(PASSOS, {
  barbearia: [["Marque a sua hora", "Por telefone ou WhatsApp."], ["Diga-nos o que imagina", "Aconselhamos o corte que mais lhe fica bem."], ["Saia a gostar do que vê", "Corte e barba com acabamento cuidado."]],
  estetica: [["Escolha o tratamento", "Veja o que oferecemos e tire dúvidas."], ["Marque o horário", "Por telefone ou WhatsApp."], ["Relaxe", "Tratamento num ambiente calmo."]],
  personal: [["Conversa inicial", "Percebemos os seus objetivos e a sua rotina."], ["Plano de treino", "Montamos um plano claro e realista."], ["Treinamos juntos", "Sessões marcadas ao seu ritmo."]],
  imobiliaria: [["Fale connosco", "Conte-nos o que procura ou quer vender."], ["Visitas e avaliação", "Mostramos opções ou avaliamos o seu imóvel."], ["Acompanhamento até ao fim", "Apoio em cada passo do processo."]],
  fotografia: [["Conte-nos a ideia", "Estilo, local e data."], ["Sessão fotográfica", "Um momento descontraído e sem pressas."], ["Receba as fotografias", "Seleção final entregue em formato digital."]],
  pastelaria: [["Escolha o que quer", "Bolos, pão, folhados e café."], ["Passe cá ou encomende", "Por telefone ou WhatsApp."], ["Saboreie", "Feito com cuidado, todos os dias."]],
});
Object.assign(CHAMADA, {
  barbearia: "Está na hora de um novo corte?",
  estetica: "Quer tirar um momento para si?",
  personal: "Pronto para começar a treinar?",
  imobiliaria: "Procura casa ou quer vender a sua?",
  fotografia: "Vamos guardar o seu momento?",
  pastelaria: "Venha provar. Encomende para a sua festa.",
});

// Organização dos modelos (como nas galerias de sites de modelos): por setor, novos e mais usados.
export const GRUPOS: { id: string; nome: string; tipos: string[] }[] = [
  { id: "obras", nome: "Obras e reparações", tipos: ["construcao", "pintor", "canalizador", "eletricista", "jardinagem"] },
  { id: "beleza", nome: "Beleza e bem-estar", tipos: ["cabeleireiro", "barbearia", "estetica", "personal"] },
  { id: "comida", nome: "Comida e café", tipos: ["restaurante", "pastelaria"] },
  { id: "servicos", nome: "Serviços e profissionais", tipos: ["mecanico", "lavandaria", "limpezas", "imobiliaria", "fotografia"] },
  { id: "vendas", nome: "Vendas e consultoria", tipos: ["vendas-diretas"] },
];
export const NOVOS = ["barbearia", "estetica", "personal", "imobiliaria", "fotografia", "pastelaria", "vendas-diretas"];
export const MAIS_USADOS = ["mecanico", "cabeleireiro", "restaurante", "construcao", "limpezas"];
export const BOM_PARA: Record<string, string> = {
  lavandaria: "Lavandarias, engomadorias, limpeza a seco",
  construcao: "Empreiteiros, remodelações, obras",
  mecanico: "Oficinas, mecânicos, pneus",
  pintor: "Pintores, acabamentos, pinturas",
  cabeleireiro: "Cabeleireiros, salões, coloração",
  canalizador: "Canalizadores, desentupimentos",
  eletricista: "Eletricistas, instalações, iluminação",
  restaurante: "Restaurantes, tascas, take-away",
  jardinagem: "Jardineiros, manutenção de espaços verdes",
  limpezas: "Empresas de limpeza, casas e escritórios",
  barbearia: "Barbearias, barbeiros, cuidado masculino",
  estetica: "Centros de estética, unhas, massagens",
  personal: "Personal trainers, treino em grupo",
  imobiliaria: "Agentes e imobiliárias, arrendamento",
  fotografia: "Fotógrafos, estúdios, eventos",
  pastelaria: "Pastelarias, cafés, padarias",
  "vendas-diretas": "Consultores independentes, revendedores, venda direta e catálogos de produtos",
};


// Vendas diretas: consultores e revendedores independentes de várias marcas.
NEGOCIOS.push({
  id: "vendas-diretas",
  nome: "Vendas diretas",
  cor: "#7c3aed",
  titulo: (n, c) => `${n}: descubra os produtos ideais para si`,
  servicos: ["Beleza e cuidados pessoais", "Nutrição e bem-estar", "Perfumes e fragrâncias", "Casa e lifestyle", "Novidades e campanhas"],
  demo: {
    nome: "As Escolhas da Ana",
    cidade: "Lisboa",
    telefone: "912 345 678",
    morada: "",
    horario: "Atendimento por mensagem",
    descricao: "Olá! Sou consultora independente e ajudo a descobrir produtos para o seu dia a dia. Explore as sugestões e fale comigo para conhecer novidades, disponibilidade e fazer a sua encomenda."
  }
});
Object.assign(VANTAGENS, {
  "vendas-diretas": [
    ["Aconselhamento personalizado", "Ajudo a encontrar os produtos mais adequados às suas preferências."],
    ["Contacto direto", "Tire dúvidas e faça o seu pedido diretamente comigo."],
    ["Novidades e campanhas", "Fique a par das novidades, lançamentos e campanhas em vigor."]
  ]
});
Object.assign(PASSOS, {
  "vendas-diretas": [
    ["Explore as sugestões", "Conheça algumas categorias e produtos que recomendo."],
    ["Peça informações", "Envie uma mensagem para confirmar detalhes e disponibilidade."],
    ["Faça a sua encomenda", "Combinamos consigo os próximos passos e a entrega."]
  ]
});
Object.assign(CHAMADA, {
  "vendas-diretas": "À procura de algo especial? Vamos encontrar juntos."
});


// Direção estrutural por setor: a identidade não depende apenas da paleta de cores.
export const FAMILIA_TEMPLATE: Record<string, "tecnico" | "servicos" | "beleza" | "hospitalidade" | "portfolio" | "imobiliario" | "consultoria"> = {
  construcao: "tecnico",
  mecanico: "tecnico",
  pintor: "tecnico",
  canalizador: "tecnico",
  eletricista: "tecnico",
  jardinagem: "tecnico",
  lavandaria: "servicos",
  limpezas: "servicos",
  cabeleireiro: "beleza",
  barbearia: "beleza",
  estetica: "beleza",
  restaurante: "hospitalidade",
  pastelaria: "hospitalidade",
  fotografia: "portfolio",
  imobiliaria: "imobiliario",
  personal: "consultoria",
  "vendas-diretas": "consultoria",
};


// Curadoria visual: quatro direções distintas por atividade, escolhidas entre os dez estilos.
// A seleção privilegia variedade real de ambiente e mantém todos os estilos públicos disponíveis.
export const MODELOS_RECOMENDADOS: Record<string, readonly string[]> = {
  lavandaria: ["minimal", "moderno", "vidro", "editorial"],
  construcao: ["industrial", "minimal", "elegante", "moderno"],
  mecanico: ["industrial", "moderno", "minimal", "luxo"],
  pintor: ["editorial", "elegante", "moderno", "minimal"],
  cabeleireiro: ["luxo", "elegante", "vidro", "pop"],
  canalizador: ["moderno", "industrial", "minimal", "elegante"],
  eletricista: ["industrial", "minimal", "moderno", "elegante"],
  restaurante: ["luxo", "editorial", "moderno", "elegante"],
  jardinagem: ["natureza", "editorial", "elegante", "moderno"],
  limpezas: ["minimal", "vidro", "moderno", "elegante"],
  barbearia: ["luxo", "industrial", "moderno", "ousado"],
  estetica: ["elegante", "luxo", "vidro", "minimal"],
  personal: ["moderno", "industrial", "minimal", "pop"],
  imobiliaria: ["elegante", "luxo", "editorial", "minimal"],
  fotografia: ["editorial", "luxo", "elegante", "minimal"],
  pastelaria: ["editorial", "elegante", "moderno", "pop"],
  "vendas-diretas": ["moderno", "editorial", "elegante", "minimal"],
};

export const ESTILOS_RECOMENDADOS = ESTILOS;

// Três modelos-piloto com composição própria. O estilo continua a ser o ID público
// já existente, pelo que sites guardados, URLs e integrações mantêm compatibilidade.
export const MODELOS_DESTAQUE = {
  canalizador: {
    estilo: "moderno",
    layout: "conversion",
    nome: "Assistência imediata",
    descricao: "Contacto direto, serviços essenciais e pedido de ajuda em destaque.",
  },
  fotografia: {
    estilo: "luxo",
    layout: "editorial",
    nome: "Portefólio editorial",
    descricao: "Fotografia em primeiro plano, narrativa visual e galeria com protagonismo.",
  },
  construcao: {
    estilo: "elegante",
    layout: "classic",
    nome: "Obra de confiança",
    descricao: "Apresentação clássica, serviços claros e percurso de confiança.",
  },
  mecanico: {
    estilo: "moderno",
    layout: "workshop",
    nome: "Oficina de confiança",
    descricao: "Visual de oficina contemporânea, especialidades bem organizadas e marcação simples.",
  },
  eletricista: {
    estilo: "minimal",
    layout: "technical",
    nome: "Instalação inteligente",
    descricao: "Apresentação técnica, serviços identificáveis e contacto rápido para intervenções.",
  },
  limpezas: {
    estilo: "minimal",
    layout: "care",
    nome: "Limpeza com cuidado",
    descricao: "Visual luminoso, ambiente cuidado e serviços apresentados com clareza.",
  },
  cabeleireiro: {
    estilo: "elegante",
    layout: "salon",
    nome: "Atelier de cabelo",
    descricao: "Imagem sofisticada, serviços de salão e convite natural à marcação.",
  },
  barbearia: {
    estilo: "luxo",
    layout: "barber",
    nome: "Barbearia urbana",
    descricao: "Identidade escura e editorial, serviços em destaque e ambiente de barbearia contemporânea.",
  },
  estetica: {
    estilo: "elegante",
    layout: "studio",
    nome: "Estúdio de beleza",
    descricao: "Experiência serena, apresentação cuidada e serviços organizados com leveza.",
  },
  restaurante: {
    estilo: "luxo",
    layout: "dining",
    nome: "Mesa com identidade",
    descricao: "Apresentação gastronómica editorial, ambiente acolhedor e convite à reserva.",
  },
  imobiliaria: {
    estilo: "elegante",
    layout: "property",
    nome: "Imóveis em destaque",
    descricao: "Portefólio imobiliário claro, informação organizada e contacto para visitas.",
  },
  pintor: {
    estilo: "minimal",
    layout: "craft",
    nome: "Pintura e acabamentos",
    descricao: "Portefólio de trabalhos, serviços objetivos e apresentação cuidada de cada projeto.",
  },
  jardinagem: {
    estilo: "elegante",
    layout: "landscape",
    nome: "Jardins com vida",
    descricao: "Composição orgânica, fotografia de espaços verdes e serviços apresentados como um percurso de cuidado.",
  },
  lavandaria: {
    estilo: "minimal",
    layout: "laundry",
    nome: "Lavandaria simples",
    descricao: "Experiência funcional, recolha e entrega em destaque e serviços organizados de forma rápida.",
  },
  personal: {
    estilo: "moderno",
    layout: "fitness",
    nome: "Treino à medida",
    descricao: "Apresentação energética, acompanhamento pessoal e chamada à marcação desde o primeiro ecrã.",
  },
  pastelaria: {
    estilo: "elegante",
    layout: "bakery",
    nome: "Pastelaria artesanal",
    descricao: "Vitrine visual de produtos, ambiente acolhedor e informação prática para visitar ou encomendar.",
  },
  "vendas-diretas": {
    estilo: "moderno",
    layout: "catalog",
    nome: "Catálogo pessoal",
    descricao: "Categorias e sugestões em primeiro plano, com aconselhamento e encomenda por contacto direto.",
  },
} as const;

// Segundas direções de arte: estilos alternativos com composição própria, não apenas outra paleta.
export const MODELOS_ALTERNATIVOS: Record<string, readonly {
  estilo: string;
  layout: string;
  nome: string;
  descricao: string;
}[]> = {
  lavandaria: [{
    estilo: "moderno",
    layout: "laundry-editorial",
    nome: "Lavandaria urbana",
    descricao: "Uma apresentação contemporânea, com serviços rápidos e recolha em destaque.",
  }],
  mecanico: [{
    estilo: "minimal",
    layout: "workshop-clean",
    nome: "Oficina essencial",
    descricao: "Uma composição clara e técnica, centrada nos serviços e na confiança.",
  }],
  restaurante: [{
    estilo: "moderno",
    layout: "dining-bistro",
    nome: "Bistrô contemporâneo",
    descricao: "Uma experiência luminosa e descontraída, com a ementa e a visita em primeiro plano.",
  }],
  construcao: [{
    estilo: "moderno",
    layout: "build-showcase",
    nome: "Obras em destaque",
    descricao: "Uma apresentação visual de projetos, especialidades e pedido de orçamento.",
  }],
  eletricista: [{
    estilo: "elegante",
    layout: "electric-grid",
    nome: "Instalações em detalhe",
    descricao: "Uma composição técnica e organizada para instalações, manutenção e assistência.",
  }],
  limpezas: [{
    estilo: "elegante",
    layout: "clean-air",
    nome: "Espaços cuidados",
    descricao: "Uma apresentação leve e luminosa para serviços domésticos e empresariais.",
  }],
  barbearia: [{
    estilo: "moderno",
    layout: "barber-club",
    nome: "Clube do barbeiro",
    descricao: "Uma identidade urbana com cortes em destaque, serviços claros e marcação direta.",
  }],
  imobiliaria: [{
    estilo: "minimal",
    layout: "property-listing",
    nome: "Imóveis com destaque",
    descricao: "Uma montra organizada para apresentar imóveis, características e visitas.",
  }],
  jardinagem: [{
    estilo: "natureza",
    layout: "garden-studio",
    nome: "Atelier verde",
    descricao: "Uma composição orgânica para projetos, manutenção e transformação de jardins.",
  }],
  canalizador: [{
    estilo: "elegante",
    layout: "plumbing-calm",
    nome: "Canalização cuidada",
    descricao: "Uma apresentação serena e clara para reparações, instalações e assistência.",
  }],
  fotografia: [{
    estilo: "minimal",
    layout: "photo-contact-sheet",
    nome: "Arquivo fotográfico",
    descricao: "Uma grelha editorial e minimalista que dá prioridade ao trabalho fotográfico.",
  }],
  cabeleireiro: [{
    estilo: "luxo",
    layout: "salon-noir",
    nome: "Atelier noturno",
    descricao: "Uma identidade escura e sofisticada para destacar cortes, cor e ambiente.",
  }],
  estetica: [{
    estilo: "luxo",
    layout: "beauty-gallery",
    nome: "Galeria de beleza",
    descricao: "Uma experiência visual refinada para tratamentos, resultados e marcação.",
  }],
  personal: [{
    estilo: "minimal",
    layout: "fitness-coach",
    nome: "Treino com método",
    descricao: "Uma apresentação focada no acompanhamento, metodologia e evolução pessoal.",
  }],
  pastelaria: [{
    estilo: "moderno",
    layout: "bakery-counter",
    nome: "Balcão contemporâneo",
    descricao: "Uma montra dinâmica para especialidades, produtos e encomendas por contacto.",
  }],
  pintor: [{
    estilo: "elegante",
    layout: "painter-studio",
    nome: "Atelier de pintura",
    descricao: "Uma apresentação de portefólio e acabamentos, com foco na transformação dos espaços.",
  }],
  "vendas-diretas": [{
    estilo: "elegante",
    layout: "direct-edit",
    nome: "Seleção pessoal",
    descricao: "Uma montra editorial para apresentar coleções, recomendações e pedidos por contacto.",
  }],
};

export const getModeloDestaque = (tipoId: string, estiloId: string) => {
  const principal = MODELOS_DESTAQUE[tipoId as keyof typeof MODELOS_DESTAQUE];
  if (principal?.estilo === estiloId) return principal;
  const alternativo = MODELOS_ALTERNATIVOS[tipoId]?.find((modelo) => modelo.estilo === estiloId);
  if (alternativo) return alternativo;
  if (estiloId === "organico") return {
    estilo: "organico",
    layout: "organic-editorial",
    nome: "Editorial orgânico",
    descricao: "Uma composição fotográfica, expressiva e intemporal, adaptável a qualquer negócio.",
  };
  return null;
};
