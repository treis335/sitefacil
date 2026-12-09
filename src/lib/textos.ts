// Textos personalizados de um site: { "hero.titulo": "O meu título", ... }. Só guarda o que o cliente alterou.
export const MAX_TEXTO = 400;
export const MAX_CHAVES = 80;
export const MAX_TOTAL = 5000;

// Aceita só chaves como "hero.titulo" ou "serv.2.n" e texto simples e curto. Tudo o resto é ignorado.
export function limparTextos(raw: unknown): Record<string, string> {
  const r: Record<string, string> = {};
  let raiz: unknown = raw;
  if (typeof raiz === "string") { try { raiz = JSON.parse(raiz); } catch { return r; } }
  if (!raiz || typeof raiz !== "object" || Array.isArray(raiz)) return r;
  let total = 0;
  for (const [k, v] of Object.entries(raiz as Record<string, unknown>)) {
    if (Object.keys(r).length >= MAX_CHAVES) break;
    if (k.length > 40 || !/^[a-z0-9]+(\.[a-z0-9]+){1,3}$/i.test(k) || typeof v !== "string") continue;
    // eslint-disable-next-line no-control-regex
    const t = v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_TEXTO);
    if (!t || total + t.length > MAX_TOTAL) continue;
    total += t.length;
    r[k] = t;
  }
  return r;
}
