import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { db } from "@/lib/db";
import { utilizador } from "@/lib/auth";
import { slugify, estadoLocal, type EstadoEndereco } from "@/lib/subdominio";

// Diz se um endereço (nome.dominio.pt ou /s/nome) está livre, contando também os sites ainda por pagar. Um rascunho da própria pessoa não conta como ocupado.
export async function GET(req: Request) {
  try {
    if (!(await permitirPedido(req, "address:check", 60, 60))) return NextResponse.json({ erro: "Demasiadas consultas. Aguarde um momento." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  const slug = slugify(new URL(req.url).searchParams.get("e") ?? "");
  let estado: EstadoEndereco | null = estadoLocal(slug);
  if (!estado) {
    try {
      const o = await db.slugOcupado(slug);
      const meu = o && o.estado === "pendente" && o.donoId && o.donoId === (await utilizador())?.id;
      estado = o && !meu ? "ocupado" : "livre";
    }
    catch { return NextResponse.json({ erro: "Não foi possível verificar agora." }, { status: 503 }); }
  }
  return NextResponse.json({ slug, estado }, { headers: { "Cache-Control": "no-store" } });
}
