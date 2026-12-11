// Nomes que nunca podem ser o endereço de um cliente (nome.dominio.pt): ficam para o próprio SiteFácil.
export const RESERVADOS = new Set([
  "www", "app", "api", "admin", "conta", "entrar", "auth", "login", "mail", "email", "smtp", "imap", "ftp", "ns1", "ns2", "cdn", "static", "assets",
  "blog", "ajuda", "suporte", "support", "help", "status", "docs", "dev", "teste", "test", "staging", "demo", "parceiro", "parceiros", "comprar",
  "modelo", "modelos", "termos", "privacidade", "cookies", "embed", "s", "sitefacil", "painel", "dashboard", "pagamento", "pagamentos", "stripe", "pedidos", "compras", "contas", "sites",
]);
export const subdominioValido = (s: string) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s) && !RESERVADOS.has(s);

export const slugify = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/g, "");

export type EstadoEndereco = "livre" | "ocupado" | "reservado" | "curto" | "invalido";
export const MIN_ENDERECO = 3;
// Antes de ir à base de dados: o que se pode dizer só pelo texto.
export function estadoLocal(slug: string): EstadoEndereco | null {
  if (RESERVADOS.has(slug)) return "reservado";
  if (slug.length < MIN_ENDERECO) return "curto";
  if (!subdominioValido(slug)) return "invalido";
  return null;
}
export const MENSAGENS_ENDERECO: Record<EstadoEndereco, string> = {
  livre: "Está livre.",
  ocupado: "Este endereço já está a ser usado. Escolha outro.",
  reservado: "Este nome está reservado. Escolha outro.",
  curto: `Use pelo menos ${MIN_ENDERECO} letras ou números.`,
  invalido: "Use só letras, números e hífens.",
};
