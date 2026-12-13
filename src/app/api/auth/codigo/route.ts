import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { sbSessao, authConfigurado, origemValida, emailValido } from "@/lib/auth";
import { SITE_URL } from "@/lib/config";

// Envia um código de 6 dígitos para o email. A resposta é sempre igual (não revela se o email já tem conta).
export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  if (!authConfigurado()) return NextResponse.json({ erro: "O acesso à conta ainda não está ativo." }, { status: 503 });
  try {
    if (!(await permitirPedido(req, "auth:otp", 3, 900))) return NextResponse.json({ erro: "Demasiadas tentativas. Aguarde antes de pedir outro código." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  const b = await req.json().catch(() => ({}));
  const email = String(b.email ?? "").trim().toLowerCase();
  if (!emailValido(email)) return NextResponse.json({ erro: "Escreva um email válido." }, { status: 400 });
  const sb = await sbSessao();
  const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: `${SITE_URL}/auth/callback` } });
  if (error && /rate|seconds|too many/i.test(error.message)) {
    return NextResponse.json({ erro: "Já enviámos um código há instantes. Aguarde um minuto e tente de novo." }, { status: 429 });
  }
  if (error) console.error("auth/codigo:", error.message);
  return NextResponse.json({ ok: true });
}
