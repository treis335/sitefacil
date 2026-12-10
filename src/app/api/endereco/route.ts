import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { slugify, estadoLocal, type EstadoEndereco } from "@/lib/subdominio";

// Diz se um endereço (nome.dominio.pt ou /s/nome) está livre. Os sites são públicos, por isso isto não revela nada de novo.
export async function GET(req: Request) {
  const slug = slugify(new URL(req.url).searchParams.get("e") ?? "");
  let estado: EstadoEndereco | null = estadoLocal(slug);
  if (!estado) {
    try { estado = (await db.siteBySlug(slug)) ? "ocupado" : "livre"; }
    catch { return NextResponse.json({ erro: "Não foi possível verificar agora." }, { status: 503 }); }
  }
  return NextResponse.json({ slug, estado }, { headers: { "Cache-Control": "no-store" } });
}
