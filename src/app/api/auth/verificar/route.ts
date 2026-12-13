import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { sbSessao, authConfigurado, origemValida, emailValido, destinoPorPapel, type Papel } from "@/lib/auth";

export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  if (!authConfigurado()) return NextResponse.json({ erro: "O acesso à conta ainda não está ativo." }, { status: 503 });
  try {
    if (!(await permitirPedido(req, "auth:verify", 8, 900))) return NextResponse.json({ erro: "Demasiadas tentativas. Aguarde e tente novamente." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  const b = await req.json().catch(() => ({}));
  const email = String(b.email ?? "").trim().toLowerCase();
  const codigo = String(b.codigo ?? "").replace(/\D/g, "");
  if (!emailValido(email) || codigo.length < 6 || codigo.length > 8) return NextResponse.json({ erro: "Código inválido." }, { status: 400 });
  const sb = await sbSessao();
  const { data, error } = await sb.auth.verifyOtp({ email, token: codigo, type: "email" });
  if (error || !data.user) return NextResponse.json({ erro: "O código está errado ou expirou. Peça um novo." }, { status: 401 });
  const [{ data: p }] = await Promise.all([sb.from("perfis").select("papel").eq("id", data.user.id).maybeSingle(), sb.rpc("reivindicar_sites")]);
  return NextResponse.json({ destino: destinoPorPapel((p?.papel ?? "cliente") as Papel) });
}
