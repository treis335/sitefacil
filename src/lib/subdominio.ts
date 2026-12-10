// Nomes que nunca podem ser o endereço de um cliente (nome.dominio.pt): ficam para o próprio SiteFácil.
export const RESERVADOS = new Set([
  "www", "app", "api", "admin", "conta", "entrar", "auth", "login", "mail", "email", "smtp", "imap", "ftp", "ns1", "ns2", "cdn", "static", "assets",
  "blog", "ajuda", "suporte", "support", "help", "status", "docs", "dev", "teste", "test", "staging", "demo", "parceiro", "parceiros", "comprar",
  "modelo", "modelos", "termos", "privacidade", "cookies", "embed", "s", "sitefacil", "painel", "dashboard", "pagamento", "pagamentos", "stripe",
]);
export const subdominioValido = (s: string) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s) && !RESERVADOS.has(s);
