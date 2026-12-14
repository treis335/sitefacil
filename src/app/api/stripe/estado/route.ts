import { NextResponse } from "next/server";
import { utilizador } from "@/lib/auth";
import { sbAdmin } from "@/lib/db";
import { siteUrl } from "@/lib/config";

export const dynamic = "force-dynamic";

// Consulta a tentativa histórica, não apenas a sessão atualmente guardada na compra.
export async function GET(req: Request) {
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Inicie sessão." }, { status: 401 });
  const s = new URL(req.url).searchParams.get("s") ?? "";
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(s)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 400 });

  const { data: tentativa, error } = await sbAdmin().from("checkout_tentativas")
    .select("estado, compras(estado, metodo, tipo, expira_em, site_id, dono_id, sites(slug, nome, tipo))")
    .eq("stripe_session_id", s).maybeSingle();
  if (error) {
    console.error("[stripe] não foi possível consultar a tentativa", error.message);
    return NextResponse.json({ erro: "Não foi possível consultar o pagamento." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const compra: any = tentativa?.compras;
  const k = Array.isArray(compra) ? compra[0] : compra;
  if (!tentativa || !k || k.dono_id !== u.id) return NextResponse.json({ estado: "desconhecido" }, { headers: { "Cache-Control": "no-store" } });
  const site = Array.isArray(k.sites) ? k.sites[0] : k.sites;

  return NextResponse.json({
    estado: k.estado,
    tentativa: tentativa.estado,
    tipo: k.tipo,
    siteId: k.site_id,
    nome: site?.nome ?? "",
    negocio: site?.tipo ?? "",
    endereco: site ? siteUrl(site.slug) : "",
    aguardaReferencia: tentativa.estado === "aguarda_pagamento"
      && !!k.expira_em
      && new Date(k.expira_em).getTime() > Date.now(),
  }, { headers: { "Cache-Control": "no-store" } });
}
