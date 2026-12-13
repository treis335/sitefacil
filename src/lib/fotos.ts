// Fotografias reais por tipo de negócio (Unsplash: licença gratuita, uso comercial, sem atribuição obrigatória).
// Carregadas diretamente do CDN da Unsplash. Se uma foto falhar, o site mostra a ilustração e o degradê por trás.
// Para um tipo sem entrada aqui, o site usa só ilustrações. Para acrescentar: juntar uma linha com os IDs.
export interface FotosTipo {
  hero: string;
  heroM: string; // versão mais leve para telemóvel
  sobre: string;
  galeria: string[]; // 4 fotos
  video?: string; // opcional: MP4 curto para o fundo do topo
}

// id só com dígitos = foto da Pexels (licença gratuita); caso contrário = id da Unsplash.
const u = (id: string, w: number) =>
  /^\d+$/.test(id)
    ? `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`
    : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=${w}`;

const IDS: Record<string, { hero: string; sobre: string; galeria: [string, string, string, string]; video?: string }> = {
  mecanico: {
    hero: "1727893119356-1702fe921cf9",
    sobre: "1615906655593-ad0386982a0f",
    galeria: ["1625047509248-ec889cbff17f", "1619642751034-765dfdf7c58e", "1771340012378-3c86cb649193", "1727893304219-063d142ce6f3"],
  },
  lavandaria: {
    hero: "1626806819282-2c1dc01a5e0c",
    sobre: "1604335398980-ededcadcc37d",
    galeria: ["1582735689369-4fe89db7114c", "1635274605638-d44babc08a4f", "1782908199925-15d46fd1d9d4", "1770756248890-32d9cd964023"],
  },
  construcao: {
    hero: "1541888946425-d81bb19240f5",
    sobre: "1504307651254-35680f356dfd",
    galeria: ["1587582423116-ec07293f0395", "1768677903496-becc4be07258", "1774931363306-5a896cd4dd02", "1508450859948-4e04fabaa4ea"],
  },
  pintor: {
    hero: "5583116",
    sobre: "7218029",
    galeria: ["1669754", "5691694", "6764289", "5482138"],
  },
  canalizador: {
    hero: "16509869",
    sobre: "6419128",
    galeria: ["29226620", "16047354", "6419128", "16509869"],
  },
  eletricista: {
    hero: "17842834",
    sobre: "257736",
    galeria: ["5767595", "17842843", "17321814", "29083050"],
  },
  restaurante: {
    hero: "12530522",
    sobre: "36505848",
    galeria: ["13793182", "1843653", "17056963", "1843656"],
  },
  jardinagem: {
    hero: "4162011",
    sobre: "7658811",
    galeria: ["4162016", "27176071", "27177521", "6728926"],
  },
  cabeleireiro: {
    hero: "1634449571010-02389ed0f9b0",
    sobre: "1774660810725-fb04e002003d",
    galeria: ["1605497788044-5a32c7078486", "1734111719430-fe4a3973f8af", "1763048208932-cbe149724374", "1700760934268-8aa0ef52ce0a"],
  },
  limpezas: {
    hero: "1758273238415-01ec03d9ef27",
    sobre: "1686178827149-6d55c72d81df",
    galeria: ["1627905646269-7f034dcc5738", "1781637590564-01c65dbf2039", "1642505172378-a6f5e5b15580", "1580256081112-e49377338b7f"],
  },
  barbearia: {
    hero: "3037244",
    sobre: "9992819",
    galeria: ["32329615", "19664892", "7447152", "4625630"],
  },
  estetica: {
    hero: "7446659",
    sobre: "3865548",
    galeria: ["12115040", "7019463", "5240818", "6187305"],
  },
  personal: {
    hero: "13451904",
    sobre: "40211337",
    galeria: ["7444444", "6455895", "6392833", "6455771"],
  },
  imobiliaria: {
    hero: "3935327",
    sobre: "4469160",
    galeria: ["7601085", "2121121", "10628392", "15062093"],
  },
  fotografia: {
    hero: "17094508",
    sobre: "36697538",
    galeria: ["39190706", "39714849", "20419522", "4142863"],
  },
  pastelaria: {
    hero: "22896524",
    sobre: "35132866",
    galeria: ["28378968", "31332192", "39240989", "29852581"],
  },
  "vendas-diretas": {
    hero: "1596462502278-27bfdc403348",
    sobre: "1547887538-e3a2f32cb1cc",
    galeria: ["1608248543803-ba4f8c70ae0b", "1598440947619-2c35fc9aa908", "1529139574466-a303027c1d8b", "1596462502278-27bfdc403348"],
  },
  // Categorias adicionais: fotografias próprias por contexto para não apresentar modelos sem imagem.
  obras: {
    hero: "1541888946425-d81bb19240f5",
    sobre: "1504307651254-35680f356dfd",
    galeria: ["1587582423116-ec07293f0395", "1508450859948-4e04fabaa4ea", "1768677903496-becc4be07258", "1774931363306-5a896cd4dd02"],
  },
  beleza: {
    hero: "7446659",
    sobre: "3865548",
    galeria: ["12115040", "7019463", "5240818", "6187305"],
  },
  comida: {
    hero: "12530522",
    sobre: "36505848",
    galeria: ["13793182", "1843653", "22896524", "17056963"],
  },
  servicos: {
    hero: "1758273238415-01ec03d9ef27",
    sobre: "1504307651254-35680f356dfd",
    galeria: ["1627905646269-7f034dcc5738", "1781637590564-01c65dbf2039", "16509869", "5583116"],
  },
  vendas: {
    hero: "1596462502278-27bfdc403348",
    sobre: "1547887538-e3a2f32cb1cc",
    galeria: ["1608248543803-ba4f8c70ae0b", "1598440947619-2c35fc9aa908", "1529139574466-a303027c1d8b", "1596462502278-27bfdc403348"],
  },
};

export function fotosDe(tipo: string, mini = false): FotosTipo | null {
  const f = IDS[tipo];
  if (!f) return null;
  return {
    hero: u(f.hero, mini ? 480 : 1600),
    heroM: u(f.hero, mini ? 480 : 800),
    sobre: u(f.sobre, 900),
    galeria: f.galeria.map((g) => u(g, 700)),
    video: f.video,
  };
}
