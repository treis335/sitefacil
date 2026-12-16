import { NextResponse } from "next/server";
import { utilizador } from "@/lib/auth";

// Direito de acesso (RGPD): descarrega tudo o que a conta tem guardado, em JSON.
export const dynamic = "force-dynamic";

export async function GET() {
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Inicie sessão." }, { status: 401 });
  const [perfil, sites, compras, pedidos] = await Promise.all([
    u.sb.from("perfis").select("papel, nome, criado_em").eq("id", u.id).maybeSingle(),
    u.sb.from("sites_donos").select("renova_em, criado_em, sites(*)"),
    u.sb.from("compras").select("numero, tipo, descricao, valor_cent, moeda, estado, metodo, criado_em"),
    u.sb.from("pedidos_alteracao").select("texto, estado, resposta, criado_em"),
  ]);
  // Defesa em profundidade: além de RLS, cada conjunto fica explicitamente limitado ao utilizador autenticado.
  const [perfil, sites, compras, pedidos] = await Promise.all([
    u.sb.from("perfis").select("papel, nome, criado_em").eq("id", u.id).maybeSingle(),
    u.sb.from("sites_donos").select("renova_em, criado_em, sites(*)").eq("dono_id", u.id),
    u.sb.from("compras").select("numero, tipo, descricao, valor_cent, moeda, estado, metodo, criado_em").eq("dono_id", u.id),
    u.sb.from("pedidos_alteracao").select("texto, estado, resposta, criado_em").eq("autor_id", u.id),
  ]);
  if (perfil.error || sites.error || compras.error || pedidos.error) {
    return NextResponse.json({ erro: "Não foi possível preparar a exportação completa. Tente novamente mais tarde." }, {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  const corpo = JSON.stringify({ exportadoEm: new Date().toISOString(), email: u.email, perfil: perfil.data, sites: sites.data, compras: compras.data, pedidos: pedidos.data }, null, 2);
  return new NextResponse(corpo, { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="os-meus-dados.json"', "Cache-Control": "private, no-store" } });
}
