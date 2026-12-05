// Fotografias reais por tipo de negócio (Unsplash: licença gratuita, uso comercial, sem atribuição obrigatória).
// Carregadas diretamente do CDN da Unsplash. Se uma foto falhar, o site mostra a ilustração e o degradê por trás.
// Para um tipo sem entrada aqui, o site usa só ilustrações. Para acrescentar: juntar uma linha com os IDs.
export interface FotosTipo {
  hero: string;
  sobre: string;
  galeria: string[]; // 4 fotos
  video?: string; // opcional: MP4 curto para o fundo do topo
}

const u = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=${w}`;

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
  limpezas: {
    hero: "1758273238415-01ec03d9ef27",
    sobre: "1686178827149-6d55c72d81df",
    galeria: ["1627905646269-7f034dcc5738", "1781637590564-01c65dbf2039", "1642505172378-a6f5e5b15580", "1580256081112-e49377338b7f"],
  },
};

export function fotosDe(tipo: string, mini = false): FotosTipo | null {
  const f = IDS[tipo];
  if (!f) return null;
  return {
    hero: u(f.hero, mini ? 640 : 1600),
    sobre: u(f.sobre, 900),
    galeria: f.galeria.map((g) => u(g, 700)),
    video: f.video,
  };
}
