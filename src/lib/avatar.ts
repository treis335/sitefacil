// Avatar sem imagem: a inicial do nome sobre um degradê escolhido a partir do email (sempre o mesmo para a mesma pessoa).
const CORES = [
  ["#2563eb", "#0b1f4d"], ["#7c3aed", "#3b0f8c"], ["#0d9488", "#0b4f4a"],
  ["#ea580c", "#7c2d12"], ["#db2777", "#6b1140"], ["#16a34a", "#0f4d2a"],
] as const;

export function inicialDe(nome: string, email: string) {
  const base = (nome || email || "?").trim();
  return base.charAt(0).toUpperCase();
}
export function fundoDe(chave: string) {
  let h = 0;
  for (let i = 0; i < chave.length; i++) h = (h * 31 + chave.charCodeAt(i)) >>> 0;
  const [a, b] = CORES[h % CORES.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}
export const primeiroNome = (nome: string, email: string) => (nome || email.split("@")[0]).split(/[\s._-]+/)[0];
