import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { origemValida } from "@/lib/auth";
import { permitirPedido } from "@/lib/rateLimit";
import { db } from "@/lib/db";
import { codigoParceiroValido } from "@/lib/referenciaParceiro";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "parceiro:referencia", 30, 3600))) {
      return NextResponse.json({ erro: "Demasiados pedidos. Tente mais tarde." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 });
  }

  const raw = await req.text();
  if (raw.length > 2000) return NextResponse.json({ erro: "Pedido demasiado grande." }, { status: 413 });
  const body = (() => { try { return JSON.parse(raw); } catch { return null; } })();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
  }

  const seguro = (req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "")) === "https:";
  const resposta = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  if (body.consentimento !== true) {
    resposta.cookies.set("sf_ref", "", { httpOnly: true, secure: seguro, sameSite: "lax", path: "/", maxAge: 0 });
    resposta.cookies.set("sf_consent", "essencial", { secure: seguro, sameSite: "lax", path: "/", maxAge: 365 * 86400 });
    return resposta;
  }

  const cookieStore = await cookies();
  if (cookieStore.get("sf_consent")?.value !== "all") {
    return NextResponse.json({ erro: "É necessário autorizar esta preferência." }, { status: 403 });
  }
  const ref = typeof body.ref === "string" ? body.ref.trim().toLowerCase() : "";
  if (!codigoParceiroValido(ref)) return NextResponse.json({ erro: "Referência inválida." }, { status: 400 });
  try {
    const parceiro = await db.parceiroPorCodigo(ref);
    if (!parceiro) return NextResponse.json({ erro: "Referência indisponível." }, { status: 404 });
  } catch {
    return NextResponse.json({ erro: "Não foi possível validar a referência." }, { status: 503 });
  }
  resposta.cookies.set("sf_ref", ref, {
    httpOnly: true,
    secure: seguro,
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return resposta;
}
