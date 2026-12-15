import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { utilizador, origemValida } from "@/lib/auth";
import { sbAdmin } from "@/lib/db";
import { tipoImagem } from "@/lib/imagens";

const MAX_BYTES = 1_500_000; // o navegador já reduz a imagem; isto é só a barreira do servidor
const MAX_FICHEIROS = 30; // por site, para ninguém encher o armazenamento

// Envia uma imagem para o site da pessoa com sessão. Só grava depois de confirmar que o site é dela e que o ficheiro é mesmo uma imagem.
export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "account:image", 40, 3600))) return NextResponse.json({ erro: "Limite de envios atingido. Tente mais tarde." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Inicie sessão." }, { status: 401 });
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ erro: "Pedido inválido." }, { status: 400 });
  const siteId = String(fd.get("siteId") ?? "");
  const tipo = String(fd.get("tipo") ?? "");
  const ficheiro = fd.get("file");
  if (!/^[0-9a-f-]{36}$/i.test(siteId) || !["logo", "hero", "sobre", "galeria"].includes(tipo) || !(ficheiro instanceof Blob)) {
    return NextResponse.json({ erro: "Pedido inválido." }, { status: 400 });
  }
  if (ficheiro.size > MAX_BYTES) return NextResponse.json({ erro: "A imagem é demasiado pesada. Escolha uma mais pequena." }, { status: 413 });

  const { data: dono } = await u.sb.from("sites_donos").select("site_id").eq("site_id", siteId).maybeSingle();
  if (!dono) return NextResponse.json({ erro: "Site não encontrado nesta conta." }, { status: 404 });

  const buf = new Uint8Array(await ficheiro.arrayBuffer());
  const t = tipoImagem(buf);
  if (!t) return NextResponse.json({ erro: "Só se aceitam imagens JPG, PNG ou WebP." }, { status: 400 });

  let reserva: string | null = null;
  try {
    const admin = sbAdmin();
    const { data: idReserva, error: erroReserva } = await admin.rpc("reservar_imagem_site", { p_site_id: siteId, p_limite: MAX_FICHEIROS });
    if (erroReserva) throw new Error(erroReserva.message);
    if (!idReserva) return NextResponse.json({ erro: "Chegou ao limite de imagens deste site. Remova algumas e guarde." }, { status: 400 });
    reserva = idReserva as string;
    const bucket = admin.storage.from("sites");
    const nome = `${tipo}-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${t.ext}`;
    const caminho = `${siteId}/${nome}`;
    const { error } = await bucket.upload(caminho, buf, { contentType: t.mime, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(error.message);
    return NextResponse.json({ url: bucket.getPublicUrl(caminho).data.publicUrl });
  } catch (e) {
    const m = (e as Error).message;
    console.error(`[imagem] site ${siteId}:`, m);
    return NextResponse.json({ erro: /bucket/i.test(m) ? "O armazenamento de imagens ainda não está ativo (falta correr o SQL das imagens)." : /SUPABASE_SERVICE_KEY/.test(m) ? "Não foi possível enviar. [falta a variável SUPABASE_SERVICE_KEY na Vercel]" : "Não foi possível enviar a imagem. Tente outra vez." }, { status: /reservar_imagem_site|SUPABASE_SERVICE_KEY/.test(m) ? 503 : 500 });
  } finally {
    if (reserva) {
      try {
        const { error } = await sbAdmin().rpc("libertar_reserva_imagem_site", { p_reserva_id: reserva });
        if (error) console.error(`[imagem] reserva não libertada ${siteId}:`, error.message);
      } catch (e) {
        console.error(`[imagem] falha ao libertar reserva ${siteId}:`, (e as Error).message);
      }
    }
  }
}
