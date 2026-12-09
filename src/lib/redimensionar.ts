// Reduz a imagem no telemóvel/computador antes de a enviar (mais rápido, e nunca passa o limite do servidor).
export async function redimensionar(file: File, max: number, logo: boolean): Promise<Blob> {
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file); } catch { throw new Error("Não foi possível ler essa imagem. Use um ficheiro JPG, PNG ou WebP."); }
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  if (!g) throw new Error("Não foi possível preparar a imagem.");
  if (!logo) { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); } // fotos em JPEG: sem fundo transparente preto
  g.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  for (const q of logo ? [0.92, 0.8] : [0.85, 0.7, 0.55]) {
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, logo ? "image/webp" : "image/jpeg", q));
    if (b && b.size <= 1_400_000) return b;
  }
  throw new Error("A imagem é demasiado pesada. Escolha uma mais pequena.");
}
