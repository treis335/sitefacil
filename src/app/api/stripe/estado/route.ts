import { NextResponse } from "next/server";
import { utilizador } from "@/lib/auth";
import { sbAdmin } from "@/lib/db";
import { siteUrl } from "@/lib/config";

export const dynamic = "force-dynamic";

// Estado de um pagamento, para a página de sucesso. Só do próprio utilizador; o estado vem da nossa base (preenchida pelo webhook).
export async function GET(req: Request) {
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Inicie sessão." }, { status: 401 });
  const s = new URL(req.url).searchParams.get("s") ?? "";
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(s)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 400 });
  const { data: c } = await sbAdmin().from("compras").select("estado, metodo, tipo, expira_em, site_id, dono_id, sites(slug, nome, tipo)").eq("stripe_session_id", s).maybeSingle();
  const k: any = c;
  if (!k || k.dono_id !== u.id) return NextResponse.json({ estado: "desconhecido" }, { headers: { "Cache-Control": "no-store" } });
  const site = Array.isArray(k.sites) ? k.sites[0] : k.sites;
  return NextResponse.json({
    estado: k.estado, tipo: k.tipo, siteId: k.site_id, nome: site?.nome ?? "", negocio: site?.tipo ?? "", endereco: site ? siteUrl(site.slug) : "",
    // Multibanco: a sessão acabou mas o pagamento ainda não chegou (a referência está válida).
    aguardaReferencia: k.estado === "pendente" && !!k.expira_em && new Date(k.expira_em).getTime() > Date.now() + 3600000,
  }, { headers: { "Cache-Control": "no-store" } });
}
