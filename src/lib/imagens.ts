// Fotos e logótipo de um site. Só aceita endereços do nosso armazenamento (nunca de sites de terceiros).
export interface Imagens { logo?: string; hero?: string; sobre?: string; galeria?: string[]; semExemplos?: boolean }

export const MAX_GALERIA = 8;
// Na galeria, "ex:0".."ex:3" é uma foto de EXEMPLO do modelo (as 4 de série). Assim, trocar uma foto não apaga as outras.
const EX_OK = /^ex:([0-3])$/;
export const ehExemplo = (e: string) => EX_OK.test(e);
const BLOB_OK = /^blob:https?:\/\/[^/\s]+\/[0-9a-f-]{36}$/i;
const URL_OK = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/sites\/([0-9a-f-]{36})\/[A-Za-z0-9._-]{1,80}$/i;

// permitirBlob: só para a pré-visualização antes da compra (fotos ainda no navegador da pessoa). Nunca se grava.
export function limparImagens(raw: unknown, siteId?: string, permitirBlob = false): Imagens {
  const r: Imagens = {};
  let o: unknown = raw;
  if (typeof o === "string") { try { o = JSON.parse(o); } catch { return r; } }
  if (!o || typeof o !== "object" || Array.isArray(o)) return r;
  const x = o as Record<string, unknown>;
  const ok = (u: unknown): u is string => {
    if (typeof u !== "string") return false;
    if (permitirBlob && BLOB_OK.test(u)) return true;
    const m = URL_OK.exec(u);
    return !!m && (!siteId || m[1].toLowerCase() === siteId.toLowerCase());
  };
  if (ok(x.logo)) r.logo = x.logo;
  if (ok(x.hero)) r.hero = x.hero;
  if (ok(x.sobre)) r.sobre = x.sobre;
  if (Array.isArray(x.galeria)) {
    // Mantém a lista mesmo vazia: "[]" quer dizer que a pessoa removeu todas (e as de exemplo não voltam).
    r.galeria = [...new Set(x.galeria.filter((e): e is string => typeof e === "string" && (EX_OK.test(e) || ok(e))))].slice(0, MAX_GALERIA);
  }
  if (x.semExemplos === true) r.semExemplos = true;
  return r;
}

// Confirma pelo conteúdo (e não pelo nome ou pelo tipo declarado) que o ficheiro é mesmo uma imagem aceite.
export function tipoImagem(b: Uint8Array): { mime: string; ext: string } | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (b.length > 12 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return { mime: "image/png", ext: "png" };
  if (b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}

// Cada lugar clicável do site é um "slot": logo, hero (topo), sobre, g:0..g:7 (foto da galeria) ou g:novo (juntar à galeria).
export type TipoImagem = "logo" | "hero" | "sobre" | "galeria";
export const tipoDoSlot = (slot: string): TipoImagem => (slot === "logo" || slot === "hero" || slot === "sobre" ? slot : "galeria");
export const maxPx = (t: TipoImagem) => (t === "logo" ? 512 : t === "hero" ? 1800 : 1400);
// Lista completa da galeria. Enquanto a pessoa não mexer, é a das fotos de exemplo; ao mexer, essa lista passa a ser dela (com as de exemplo que ficam).
export const listaGaleria = (im: Imagens, nEx = 0): string[] => im.galeria ?? (im.semExemplos ? [] : Array.from({ length: nEx }, (_, k) => `ex:${k}`));
export const vagasGaleria = (im: Imagens, nEx = 0) => MAX_GALERIA - listaGaleria(im, nEx).length;

// O que se vê: cada foto com o seu lugar (i) na lista, para o editor saber qual trocar. As de exemplo só aparecem se não estiverem escondidas.
export function itensGaleria(im: Imagens, exemplos?: string[]): { url: string; i: number }[] {
  const out: { url: string; i: number }[] = [];
  listaGaleria(im, exemplos?.length ?? 0).forEach((e, i) => {
    const m = EX_OK.exec(e);
    if (!m) { out.push({ url: e, i }); return; }
    const u = im.semExemplos ? undefined : exemplos?.[Number(m[1])];
    if (u) out.push({ url: u, i });
  });
  return out;
}

export function aplicarTroca(im: Imagens, slot: string, urls: string[], nEx = 0): Imagens {
  const n: Imagens = { ...im };
  if (slot === "logo" || slot === "hero" || slot === "sobre") { if (urls[0]) n[slot] = urls[0]; return n; }
  const gal = [...listaGaleria(im, nEx)];
  if (slot === "g:novo") gal.push(...urls);
  else { const i = Number(slot.slice(2)); if (Number.isInteger(i) && i >= 0 && i < gal.length && urls[0]) gal[i] = urls[0]; }
  n.galeria = gal.slice(0, MAX_GALERIA);
  return n;
}

export function aplicarMovimento(im: Imagens, indice: number, direcao: -1 | 1, nEx = 0): Imagens {
  const gal = [...listaGaleria(im, nEx)];
  const destino = indice + direcao;
  if (!Number.isInteger(indice) || indice < 0 || indice >= gal.length || destino < 0 || destino >= gal.length) return im;
  [gal[indice], gal[destino]] = [gal[destino], gal[indice]];
  return { ...im, galeria: gal };
}

export function aplicarRemocao(im: Imagens, slot: string, nEx = 0): Imagens {
  const n: Imagens = { ...im };
  if (slot === "logo" || slot === "hero" || slot === "sobre") { delete n[slot]; return n; }
  const i = Number(slot.slice(2));
  n.galeria = listaGaleria(im, nEx).filter((_, j) => j !== i);
  return n;
}
