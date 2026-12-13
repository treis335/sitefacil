export type EstadoDominio =
  | "a_registar"
  | "registado"
  | "validacao_pendente"
  | "a_configurar"
  | "ativo"
  | "renovacao_pendente"
  | "expirado"
  | "falhado";

export type DisponibilidadeDominio = {
  dominio: string;
  disponivel: boolean;
  preco?: number;
  moeda?: string;
  premium?: boolean;
  precoRenovacao?: number;
  moedaRenovacao?: string;
};

export interface FornecedorDominios {
  verificarDisponibilidade(dominios: string[]): Promise<DisponibilidadeDominio[]>;
}

export const EXTENSOES_INICIAIS = [".pt", ".com"] as const;
