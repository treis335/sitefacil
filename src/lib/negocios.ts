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

const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=1600`;
const PX = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

// Fotografias gratuitas (Unsplash e Pexels), só para testes. Trocar por fotos próprias antes de lançar.
const FOTOS: Record<string, { hero: string; sobre: string; galeria: string[] }> = {
  mecanico: { hero: U("1727893119356-1702fe921cf9"), sobre: U("1771340012319-0b4fca008b54"), galeria: [U("1486262715619-67b85e0b08d3"), U("1615906655593-ad0386982a0f"), U("1487754180451-c456f719a1fc"), U("1771340742493-52fbd5476ccb")] },
  lavandaria: { hero: U("1604335398980-ededcadcc37d"), sobre: U("1626806819282-2c1dc01a5e0c"), galeria: [U("1635274605638-d44babc08a4f"), U("1582735689369-4fe89db7114c"), U("1782908199925-15d46fd1d9d4"), U("1610305401607-8745a10c75dd")] },
  construcao: { hero: U("1541888946425-d81bb19240f5"), sobre: U("1504307651254-35680f356dfd"), galeria: [U("1587582423116-ec07293f0395"), U("1768677903496-becc4be07258"), U("1774931363306-5a896cd4dd02"), U("1508450859948-4e04fabaa4ea")] },
  pintor: { hero: PX(5583116), sobre: PX(7218029), galeria: [PX(1669754), PX(5691694), PX(6764289), PX(5482138)] },
};

export const foto = (tipo: string, nome: string) => {
  const f = FOTOS[tipo];
  if (!f) return "";
  return nome === "hero" ? f.hero : nome === "sobre" ? f.sobre : f.galeria[Number(nome) - 1] ?? "";
};

// Três vantagens genéricas e seguras por tipo de negócio
export const VANTAGENS: Record<string, [string, string][]> = {
  lavandaria: [["Entrega no prazo", "Combinamos o dia e cumprimos."], ["Cuidado com cada peça", "Tratamos a sua roupa como se fosse nossa."], ["Preços simples", "Sem surpresas na hora de pagar."]],
  construcao: [["Orçamento sem compromisso", "Visitamos a obra e explicamos tudo."], ["Prazos combinados", "Acompanhamos a obra do início ao fim."], ["Acabamento cuidado", "Cada detalhe conta."]],
  mecanico: [["Diagnóstico claro", "Explicamos o problema antes de reparar."], ["Preço combinado", "Orçamento antes de começar."], ["Atendimento rápido", "Marque e traga o seu carro."]],
  pintor: [["Orçamento sem compromisso", "Vemos o espaço e damos-lhe um preço."], ["Trabalho limpo", "Protegemos a mobília e deixamos tudo arrumado."], ["Acabamento perfeito", "Cores e detalhes ao seu gosto."]],
};
