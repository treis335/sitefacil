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
    titulo: (n, c) => `${n}: pintura limpa e rápida em ${c}`,
    servicos: ["Pintura interior", "Pintura exterior", "Barramentos e estuque", "Papel de parede", "Orçamento gratuito"],
    demo: { nome: "Pinturas Costa", cidade: "Coimbra", telefone: "915 678 901", morada: "Rua das Tintas 7", horario: "Seg-Sex 8h-18h", descricao: "Pintura interior e exterior, limpa e rápida. Acabamento perfeito e orçamento sem compromisso." },
  },
];

export const getTipo = (id: string) => NEGOCIOS.find((n) => n.id === id);

export const foto = (tipo: string, nome: string) => `/fotos/${tipo}/${nome}.jpg`;

// Três vantagens genéricas e seguras por tipo de negócio
export const VANTAGENS: Record<string, [string, string][]> = {
  lavandaria: [["Entrega no prazo", "Combinamos o dia e cumprimos."], ["Cuidado com cada peça", "Tratamos a sua roupa como se fosse nossa."], ["Preços simples", "Sem surpresas na hora de pagar."]],
  construcao: [["Orçamento sem compromisso", "Visitamos a obra e explicamos tudo."], ["Prazos combinados", "Acompanhamos a obra do início ao fim."], ["Acabamento cuidado", "Cada detalhe conta."]],
  mecanico: [["Diagnóstico claro", "Explicamos o problema antes de reparar."], ["Preço combinado", "Orçamento antes de começar."], ["Atendimento rápido", "Marque e traga o seu carro."]],
  pintor: [["Orçamento sem compromisso", "Vemos o espaço e damos-lhe um preço."], ["Trabalho limpo", "Protegemos a mobília e deixamos tudo arrumado."], ["Acabamento perfeito", "Cores e detalhes ao seu gosto."]],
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
