import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { utilizador, origemValida } from "@/lib/auth";

// O cliente pede uma alteração ao seu site. A base de dados só aceita se o site for dele (RLS).
export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "account:request", 5, 3600))) return NextResponse.json({ erro: "Demasiados pedidos. Tente mais tarde." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Inicie sessão." }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const texto = String(b.texto ?? "").trim();
  const siteId = String(b.siteId ?? "");
  if (texto.length < 3 || texto.length > 1000) return NextResponse.json({ erro: "Descreva o que quer alterar (até 1000 caracteres)." }, { status: 400 });
  if (!/^[0-9a-f-]{36}$/i.test(siteId)) return NextResponse.json({ erro: "Site inválido." }, { status: 400 });
  const { error } = await u.sb.from("pedidos_alteracao").insert({ site_id: siteId, autor_id: u.id, texto });
  if (error) return NextResponse.json({ erro: "Não foi possível enviar o pedido." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
