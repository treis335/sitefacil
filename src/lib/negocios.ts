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
