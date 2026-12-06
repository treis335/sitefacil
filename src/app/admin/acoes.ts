"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminConfigurado, ehAdmin, passwordCerta, tokenAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { getEstilo } from "@/lib/negocios";

export async function entrar(fd: FormData) {
  if (!adminConfigurado()) redirect("/admin");
  if (!passwordCerta(String(fd.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 1000)); // trava tentativas rápidas
    redirect("/admin?erro=1");
  }
  cookies().set("sf_admin", tokenAdmin(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  redirect("/admin");
}

export async function sair() {
  cookies().delete("sf_admin");
  redirect("/admin");
}

const t = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function guardar(fd: FormData) {
  if (!ehAdmin()) redirect("/admin");
  const slug = t(fd, "slug");
  if (!t(fd, "nome") || !t(fd, "cidade") || !t(fd, "telefone")) redirect(`/admin/${slug}?erro=1`);
  await db.atualizar(slug, {
    nome: t(fd, "nome"), cidade: t(fd, "cidade"), telefone: t(fd, "telefone"), email: t(fd, "email"),
    morada: t(fd, "morada"), horario: t(fd, "horario"), descricao: t(fd, "descricao"),
    servicos: t(fd, "servicos").split("\n").map((s) => s.trim()).filter(Boolean),
    instagram: t(fd, "instagram"), facebook: t(fd, "facebook"), tiktok: t(fd, "tiktok"),
    estilo: getEstilo(t(fd, "estilo")), estado: t(fd, "estado") === "suspenso" ? "suspenso" : "publicado",
  });
  revalidatePath(`/s/${slug}`);
  redirect(`/admin/${slug}?ok=1`);
}
