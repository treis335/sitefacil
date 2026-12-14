"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin";
import { sbAdmin } from "@/lib/db";

const valor = (fd: FormData, nome: string) => String(fd.get(nome) ?? "").trim();
const urlValida = (v: string) => {
  try { const u = new URL(v); return u.protocol === "https:" || u.protocol === "http:"; }
  catch { return false; }
};
const urlGoogleMaps = (v: string) => {
  try {
    const u = new URL(v);
    const host = u.hostname.toLowerCase();
    return host === "maps.app.goo.gl" ||
      (host === "goo.gl" && /^\/maps(?:\/|$)/i.test(u.pathname)) ||
      (/(^|\.)google\.[a-z.]+$/.test(host) && /(^|\/)maps(?:\/|$)/i.test(u.pathname));
  } catch { return false; }
};

export async function criarLead(fd: FormData) {
  const admin = await exigirAdmin();
  const nome = valor(fd,"nome").replace(/\s+/g," ").slice(0,120);
  const tipo = valor(fd,"tipo").slice(0,60);
  const cidade = valor(fd,"cidade").slice(0,100);
  const telefone = valor(fd,"telefone").slice(0,40);
  const email = valor(fd,"email").toLowerCase().slice(0,160);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/admin/oportunidades?erro=" + encodeURIComponent("O email indicado não é válido."));
  const website = valor(fd,"website");
  if (website) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Esta área é apenas para negócios sem website próprio."));
  if (fd.get("semWebsiteConfirmado") !== "sim") redirect("/admin/oportunidades?erro=" + encodeURIComponent("Confirme que o negócio não tem website próprio."));
  const fonte = valor(fd,"fonte").slice(0,100);
  const fonteUrl = valor(fd,"fonteUrl");
  const licenca = valor(fd,"licenca").slice(0,300);
  if (/google maps/i.test(fonte) || urlGoogleMaps(fonteUrl)) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Google Maps não é uma fonte autorizada para esta recolha."));
  if (licenca.length < 5) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Indique a licença ou as condições de utilização da fonte."));
  const natureza = valor(fd,"natureza");
  const notas = valor(fd,"notas").slice(0,1000);
  if (fd.get("fonteConfirmada") !== "sim" || nome.length < 2 || tipo.length < 2 || cidade.length < 2 || fonte.length < 2 || !urlValida(fonteUrl)) {
    redirect("/admin/oportunidades?erro=" + encodeURIComponent("Verifique os campos obrigatórios e confirme a legitimidade da fonte."));
  }
  if (!["pessoa_coletiva","pessoa_singular","desconhecida"].includes(natureza)) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Natureza da entidade inválida."));
  const sb = sbAdmin();
  const { data: existente, error: erroDuplicado } = await sb.from("prospeccao_leads").select("id")
    .ilike("nome_negocio",nome).ilike("cidade",cidade).limit(1).maybeSingle();
  if (erroDuplicado) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível verificar duplicados. Tente novamente."));
  if (existente) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Já existe uma oportunidade com este nome e cidade."));
  const { error } = await sb.from("prospeccao_leads").insert({
    nome_negocio:nome,tipo_negocio:tipo,cidade,telefone,email,website_url:website,
    natureza_entidade:natureza,origem_nome:fonte,origem_url:fonteUrl,origem_licenca:licenca,
    origem_verificada_em:new Date().toISOString(),website_ausente_verificado_em:new Date().toISOString(),origem_tipo:"manual",notas,criado_por:admin.id ?? null
  });
  if (error) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível guardar a oportunidade. Verifique a migration e tente novamente."));
  revalidatePath("/admin/oportunidades");
  redirect("/admin/oportunidades?ok=1");
}

export async function atualizarEstadoLead(fd: FormData) {
  await exigirAdmin();
  const id = valor(fd,"id");
  const estado = valor(fd,"estado");
  const permitidos = ["novo","em_revisao","aprovado","demo_criada","sem_interesse","oposicao","rejeitado"];
  if (!/^[0-9a-f-]{36}$/i.test(id) || !permitidos.includes(estado)) redirect("/admin/oportunidades");
  const sb = sbAdmin();
  const { data: atual, error: erroLeitura } = await sb.from("prospeccao_leads")
    .select("estado").eq("id",id).maybeSingle();
  if (erroLeitura || !atual) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível confirmar o estado atual."));
  if (atual.estado === "oposicao" && estado !== "oposicao") {
    redirect("/admin/oportunidades?erro=" + encodeURIComponent("Esta oportunidade tem oposição registada e não pode ser reativada."));
  }
  const atualizacao: Record<string, unknown> = {estado,atualizado_em:new Date().toISOString()};
  if (estado === "oposicao") atualizacao.fundamento_contacto = "Oposição registada — não contactar.";
  const { error } = await sb.from("prospeccao_leads").update(atualizacao).eq("id",id);
  if (error) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível atualizar o estado."));
  revalidatePath("/admin/oportunidades");
  redirect("/admin/oportunidades?ok=1");
}
