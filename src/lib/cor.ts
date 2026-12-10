// Cor principal do site escolhida pelo cliente. Guarda-se junto dos textos, na chave "tema.cor", sempre como #rrggbb.
export const CHAVE_COR = "tema.cor";
export const corValida = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
export function luminancia(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
// Os botões têm texto branco: se a cor for clara demais, escurece-se até o texto se ler bem.
export function corSegura(hex: string): string {
  let c = hex.toLowerCase();
  for (let k = 0; k < 12 && luminancia(c) > 0.3; k++) {
    const n = parseInt(c.slice(1), 16);
    const f = (x: number) => Math.round(x * 0.88).toString(16).padStart(2, "0");
    c = `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
  }
  return c;
}
export const corClara = (hex: string) => luminancia(hex) > 0.3;
export const PALETA = ["#0e7490", "#1d4ed8", "#4f46e5", "#7c3aed", "#c026d3", "#be185d", "#b91c1c", "#c2410c", "#b45309", "#4d7c0f", "#15803d", "#0d9488", "#334155", "#111827"];
