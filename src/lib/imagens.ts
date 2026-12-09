// Fotos e logótipo de um site. Só aceita endereços do nosso armazenamento (nunca de sites de terceiros).
export interface Imagens { logo?: string; hero?: string; galeria?: string[]; semExemplos?: boolean }

export const MAX_GALERIA = 8;
const URL_OK = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/sites\/([0-9a-f-]{36})\/[A-Za-z0-9._-]{1,80}$/i;

export function limparImagens(raw: unknown, siteId?: string): Imagens {
  const r: Imagens = {};
  let o: unknown = raw;
  if (typeof o === "string") { try { o = JSON.parse(o); } catch { return r; } }
  if (!o || typeof o !== "object" || Array.isArray(o)) return r;
  const x = o as Record<string, unknown>;
  const ok = (u: unknown): u is string => {
    if (typeof u !== "string") return false;
    const m = URL_OK.exec(u);
    return !!m && (!siteId || m[1].toLowerCase() === siteId.toLowerCase());
  };
  if (ok(x.logo)) r.logo = x.logo;
  if (ok(x.hero)) r.hero = x.hero;
  if (Array.isArray(x.galeria)) {
    const g = [...new Set(x.galeria.filter(ok))].slice(0, MAX_GALERIA);
    if (g.length) r.galeria = g;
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
