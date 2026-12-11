"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sbSessao, authConfigurado } from "@/lib/auth";
import { adminConfigurado, exigirAdmin, passwordCerta, senhaAtiva, tokenAdmin } from "@/lib/admin";
import { definirPapel, renovarSite, responderPedido as gravarResposta } from "@/lib/dbAdmin";
import { db } from "@/lib/db";
import { getEstilo } from "@/lib/negocios";

export async function entrar(fd: FormData) {
  if (!adminConfigurado() || !senhaAtiva()) redirect("/admin");
  if (!passwordCerta(String(fd.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 1000)); // trava tentativas rápidas
    redirect("/admin?erro=1");
  }
  cookies().set("sf_admin", tokenAdmin(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  redirect("/admin");
}

export async function sair() {
  cookies().delete("sf_admin");
  if (authConfigurado()) await sbSessao().auth.signOut().catch(() => {});
  redirect("/admin");
}

const t = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function guardar(fd: FormData) {
  await exigirAdmin();
  const slug = t(fd, "slug");
  if (!t(fd, "nome") || !t(fd, "cidade") || !t(fd, "telefone")) redirect(`/admin/sites/${slug}?erro=1`);
  await db.atualizar(slug, {
    nome: t(fd, "nome"), cidade: t(fd, "cidade"), telefone: t(fd, "telefone"), email: t(fd, "email"),
    morada: t(fd, "morada"), horario: t(fd, "horario"), descricao: t(fd, "descricao"),
    servicos: t(fd, "servicos").split("\n").map((s) => s.trim()).filter(Boolean),
    instagram: t(fd, "instagram"), facebook: t(fd, "facebook"), tiktok: t(fd, "tiktok"),
    estilo: getEstilo(t(fd, "estilo")), estado: t(fd, "estado") === "suspenso" ? "suspenso" : "publicado",
  });
  revalidatePath(`/s/${slug}`);
  redirect(`/admin/sites/${slug}?ok=1`);
}

const msg = (e: unknown) => encodeURIComponent((e as Error).message.slice(0, 160));

export async function responderPedido(fd: FormData) {
  await exigirAdmin();
  const volta = t(fd, "volta") || "/admin/pedidos";
  try { await gravarResposta(t(fd, "id"), t(fd, "resposta"), t(fd, "estado")); }
  catch (e) { redirect(`${volta}${volta.includes("?") ? "&" : "?"}erro=${msg(e)}`); }
  revalidatePath("/admin/pedidos"); revalidatePath("/admin");
  redirect(`${volta}${volta.includes("?") ? "&" : "?"}ok=1`);
}

export async function renovar(fd: FormData) {
  await exigirAdmin();
  const slug = t(fd, "slug");
  try { await renovarSite(t(fd, "siteId"), t(fd, "metodo")); }
  catch (e) { redirect(`/admin/sites/${slug}?erro=${msg(e)}`); }
  revalidatePath("/admin"); revalidatePath("/admin/compras"); revalidatePath(`/admin/sites/${slug}`);
  redirect(`/admin/sites/${slug}?renovado=1`);
}

export async function mudarPapel(fd: FormData) {
  const a = await exigirAdmin();
  const id = t(fd, "id"), papel = t(fd, "papel");
  // Não deixa o próprio administrador tirar o seu acesso por engano.
  if (a.via === "conta" && a.id === id && papel !== "admin") redirect(`/admin/contas?erro=${encodeURIComponent("Não pode retirar o seu próprio acesso de administrador.")}`);
  try { await definirPapel(id, papel, t(fd, "codigo")); }
  catch (e) { redirect(`/admin/contas?erro=${msg(e)}`); }
  revalidatePath("/admin/contas");
  redirect("/admin/contas?ok=1");
}
