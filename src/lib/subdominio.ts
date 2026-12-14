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


// Gera um endereço alternativo curto e válido para um novo site.
// O sufixo é fornecido pelo servidor com aleatoriedade criptográfica.
export function slugAlternativo(base: string, sufixo: string): string {
  const nome = slugify(base);
  const raiz = nome.length >= MIN_ENDERECO ? nome : "site";
  const token = sufixo.toLowerCase().replace(/[^a-f0-9]/g, "").slice(0, 8);
  if (token.length !== 8) throw new Error("Sufixo de endereço inválido.");
  return `${raiz.slice(0, 31)}-${token}`;
}

export function erroSlugDuplicado(erro: unknown): boolean {
  const mensagem = erro instanceof Error ? erro.message : String(erro ?? "");
  return /23505|duplicate key|unique constraint/i.test(mensagem);
}
