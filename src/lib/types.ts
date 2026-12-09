import type { Imagens } from "./imagens";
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
  termos?: string; // versão e data em que o cliente aceitou os termos
  ref?: string; // código do parceiro que recomendou (opcional)
  estilo?: string; // moderno | elegante | ousado
  textos?: Record<string, string>; // textos alterados pelo cliente (chave -> texto)
  imagens?: Imagens; // logótipo, foto do topo e galeria do cliente
}

export interface Site extends SiteData {
  id: string;
  slug: string;
  estado: "publicado" | "suspenso";
  criadoEm: string;
}
