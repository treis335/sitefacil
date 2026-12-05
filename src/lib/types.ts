export interface SiteData {
  tipo: string; // id em NEGOCIOS
  nome: string;
  cidade: string;
  telefone: string;
  email: string;
  morada: string;
  horario: string;
  descricao: string;
  servicos: string[];
  instagram: string;
  facebook: string;
  tiktok: string;
  estilo?: string; // moderno | elegante | ousado
}

export interface Site extends SiteData {
  id: string;
  slug: string;
  estado: "publicado" | "suspenso";
  criadoEm: string;
}
