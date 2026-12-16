"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sbSessao, authConfigurado } from "@/lib/auth";
import { adminConfigurado, exigirAdmin, passwordCerta, senhaAtiva, tokenAdmin } from "@/lib/admin";
import { definirPapel, registar, renovarSite, responderPedido as gravarResposta } from "@/lib/dbAdmin";
import { diferencas, valoresEditaveis, versaoSite } from "@/lib/versaoSite";
import { db, sbAdmin } from "@/lib/db";
import { getEstilo } from "@/lib/negocios";
import { permitirPedido } from "@/lib/rateLimit";
import { verificarLimiteLoginAdmin } from "@/lib/adminLoginPolicy";

export async function entrar(fd: FormData) {
  if (!adminConfigurado() || !senhaAtiva()) redirect("/admin");
  const cabecalhos = await headers();
  const pedido = new Request("https://sitefacil.invalid/admin", { headers: cabecalhos });
  let permitido = false;
  try {
    permitido = await verificarLimiteLoginAdmin(pedido, permitirPedido);
  } catch {
    // Sem o limitador persistente não se aceita uma tentativa de autenticação.
    redirect("/admin?erro=temporario");
  }
  if (!permitido) redirect("/admin?erro=1");
  if (!passwordCerta(String(fd.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 1000));
    redirect("/admin?erro=1");
  }
  const cookieStore = await cookies();
  cookieStore.set("sf_admin", tokenAdmin(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  redirect("/admin");
}

export async function sair() {
  const cookieStore = await cookies();
  cookieStore.delete("sf_admin");
  if (authConfigurado()) await (await sbSessao()).auth.signOut().catch(() => {});
  redirect("/admin");
}

const t = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

const quem = (a: { email?: string }) => a.email ?? "palavra-passe";

export async function guardar(fd: FormData) {
  const adm = await exigirAdmin();
  const slug = t(fd, "slug");
  const volta = (q: string) => `/admin/sites/${slug}?${q}`;
  const erro = (m: string) => redirect(volta(`erro=${encodeURIComponent(m)}`));
  if (t(fd, "confirmo") !== "sim") erro("A alteração não foi confirmada.");
  const atual = await db.siteAdmin(slug);
  if (!atual) redirect("/admin/sites");
  // Recusa gravar sobre dados desatualizados (o cliente ou outra janela alterou o site entretanto).
  if (versaoSite(atual) !== t(fd, "versao")) erro("Este site foi alterado entretanto (pelo cliente ou noutra janela). Reveja os dados atuais e tente de novo.");
  if (!t(fd, "nome") || !t(fd, "cidade") || !t(fd, "telefone")) erro("Preencha nome, cidade e telefone.");
  const novo = {
    nome: t(fd, "nome"), cidade: t(fd, "cidade"), telefone: t(fd, "telefone"), email: t(fd, "email"),
    morada: t(fd, "morada"), horario: t(fd, "horario"), descricao: t(fd, "descricao"),
    servicos: t(fd, "servicos").split("\n").map((x) => x.trim()).filter(Boolean),
    instagram: t(fd, "instagram"), facebook: t(fd, "facebook"), tiktok: t(fd, "tiktok"),
    estilo: getEstilo(t(fd, "estilo")), estado: t(fd, "estado") === "suspenso" ? "suspenso" : t(fd, "estado") === "pendente" ? "pendente" : "publicado",
  };
  const dif = diferencas(valoresEditaveis(atual), { ...novo, servicos: novo.servicos.join("\n") } as Record<string, string>);
  if (!dif.length) erro("Não há alterações para guardar.");
  const suspende = novo.estado === "suspenso" && atual.estado !== "suspenso";
  if (suspende && t(fd, "confirmaSlug") !== slug) erro("Para colocar o site offline, escreva o endereço do site para confirmar.");
  await db.atualizar(slug, novo);
  const registado = await registar(quem(adm), suspende ? "suspender_site" : novo.estado !== atual.estado ? "publicar_site" : "editar_site", slug, { alteracoes: dif });
  revalidatePath(`/s/${slug}`); revalidatePath("/admin/sites"); revalidatePath("/admin/registo");
  redirect(volta(registado ? "ok=1" : "ok=1&semregisto=1"));
}

const msg = (e: unknown) => encodeURIComponent((e as Error).message.slice(0, 160));

export async function responderPedido(fd: FormData) {
  const volta = t(fd, "volta") || "/admin/pedidos";
  const adm = await exigirAdmin();
  try { await gravarResposta(t(fd, "id"), t(fd, "resposta"), t(fd, "estado")); await registar(quem(adm), "responder_pedido", t(fd, "id"), { estado: t(fd, "estado"), resposta: t(fd, "resposta").slice(0, 200) }); }
  catch (e) { redirect(`${volta}${volta.includes("?") ? "&" : "?"}erro=${msg(e)}`); }
  revalidatePath("/admin/pedidos"); revalidatePath("/admin");
  redirect(`${volta}${volta.includes("?") ? "&" : "?"}ok=1`);
}

export async function renovar(fd: FormData) {
  const adm = await exigirAdmin();
  const slug = t(fd, "slug");
  try { await renovarSite(t(fd, "siteId"), t(fd, "metodo"), t(fd, "pedidoId")); await registar(quem(adm), "renovar_site", slug, { metodo: t(fd, "metodo"), meses: 12 }); }
  catch (e) { redirect(`/admin/sites/${slug}?erro=${msg(e)}`); }
  revalidatePath("/admin"); revalidatePath("/admin/compras"); revalidatePath(`/admin/sites/${slug}`);
  redirect(`/admin/sites/${slug}?renovado=1`);
}

export async function mudarPapel(fd: FormData) {
  const adm = await exigirAdmin();
  const id = t(fd, "id"), papel = t(fd, "papel");
  const volta = t(fd, "volta") || "/admin/clientes";
  const com = (q: string) => `${volta}${volta.includes("?") ? "&" : "?"}${q}`;
  // Não deixa o próprio administrador tirar o seu acesso por engano.
  if (adm.via === "conta" && adm.id === id && papel !== "admin") redirect(com(`erro=${encodeURIComponent("Não pode retirar o seu próprio acesso de administrador.")}`));
  // Dar acesso de administrador exige escrever ADMIN (confirmado também aqui, no servidor).
  if (papel === "admin" && t(fd, "frase") !== "ADMIN") redirect(com(`erro=${encodeURIComponent("Para tornar uma conta administradora, escreva ADMIN na confirmação.")}`));
  try {
    const r = await definirPapel(id, papel, t(fd, "codigo"));
    await registar(quem(adm), "mudar_papel", id, r);
  } catch (e) { redirect(com(`erro=${msg(e)}`)); }
  revalidatePath("/admin/clientes"); revalidatePath(`/admin/clientes/${id}`);
  redirect(com("ok=1"));
}


export async function cancelarProposta(fd: FormData) {
  const adm = await exigirAdmin();
  const id = t(fd, "id");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/admin/propostas?erro=id");
  const { data, error } = await sbAdmin()
    .from("propostas_sites")
    .update({ estado: "cancelada", updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("estado", "ativa")
    .select("id")
    .maybeSingle();
  if (error || !data) redirect("/admin/propostas?erro=" + encodeURIComponent("A proposta já não está disponível para cancelamento."));
  try { await registar(quem(adm), "cancelar_proposta", id, {}); } catch {}
  revalidatePath("/admin/propostas");
  redirect("/admin/propostas?ok=1");
}
