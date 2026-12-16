"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin";
import { sbAdmin } from "@/lib/db";
import { getTipo } from "@/lib/negocios";
import { criarPropostaPrivada } from "@/lib/propostas";

const valor = (fd: FormData, nome: string) => String(fd.get(nome) ?? "").trim();
const urlValida = (v: string) => {
  try { const u = new URL(v); return u.protocol === "https:" || u.protocol === "http:"; }
  catch { return false; }
};
const urlGoogleMaps = (v: string) => {
  try {
    const u = new URL(v);
    const host = u.hostname.toLowerCase();
    const pathname = u.pathname.toLowerCase();
    const googleHost = host.startsWith("google.") || host.includes(".google.");
    const mapsPath = pathname === "/maps" || pathname.startsWith("/maps/");
    return host === "maps.app.goo.gl" ||
      (host === "goo.gl" && mapsPath) ||
      (googleHost && mapsPath);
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
    .select("estado,proposta_id").eq("id",id).maybeSingle();
  if (erroLeitura || !atual) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível confirmar o estado atual."));
  if (atual.estado === "oposicao" && estado !== "oposicao") {
    redirect("/admin/oportunidades?erro=" + encodeURIComponent("Esta oportunidade tem oposição registada e não pode ser reativada."));
  }
  if (atual.proposta_id && estado !== "oposicao" && estado !== "demo_criada") redirect("/admin/oportunidades?erro=" + encodeURIComponent("Esta oportunidade já tem uma demonstração associada."));

  if (estado === "oposicao" && atual.proposta_id) {
    const { error: cancelamentoErro } = await sb.from("propostas_sites")
      .update({ estado: "cancelada", updated_at: new Date().toISOString() })
      .eq("id", atual.proposta_id).eq("estado", "ativa");
    if (cancelamentoErro) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível cancelar a demonstração ativa. A oposição não foi alterada; tente novamente."));
  }

  const atualizacao: Record<string, unknown> = {estado,atualizado_em:new Date().toISOString()};
  if (estado === "oposicao") atualizacao.fundamento_contacto = "Oposição registada — não contactar.";
  const { error } = await sb.from("prospeccao_leads").update(atualizacao).eq("id",id);
  if (error) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível atualizar o estado."));
  revalidatePath("/admin/oportunidades");
  revalidatePath("/admin/propostas");
  redirect("/admin/oportunidades?ok=1");
}

export async function criarDemoDeLead(fd: FormData) {
  const admin = await exigirAdmin();
  const id = valor(fd, "id");
  const tipo = valor(fd, "tipoSite");
  const telefone = valor(fd, "telefone").slice(0, 40);
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Oportunidade inválida."));
  const modelo = getTipo(tipo);
  if (!modelo) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Escolha um modelo válido para a demonstração."));
  const digitos = telefone.replace(/\D/g, "").length;
  if (digitos < 9 || digitos > 15 || /[^\d\s+().-]/.test(telefone)) {
    redirect("/admin/oportunidades?erro=" + encodeURIComponent("Para preparar a demonstração, indique um telefone válido. Não inventamos contactos."));
  }

  const sb = sbAdmin();
  const { data: lead, error: leituraErro } = await sb.from("prospeccao_leads")
    .select("id,nome_negocio,cidade,email,estado,proposta_id,origem_integracao_id")
    .eq("id", id).maybeSingle();
  if (leituraErro || !lead) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível carregar a oportunidade."));
  if (lead.estado === "oposicao") redirect("/admin/oportunidades?erro=" + encodeURIComponent("Esta oportunidade tem oposição registada e não pode gerar demonstrações."));
  if (lead.estado !== "aprovado" || lead.proposta_id) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Só é possível criar uma demonstração para oportunidades aprovadas e ainda sem demonstração."));

  const { data: reserva, error: reservaErro } = await sb.from("prospeccao_leads")
    .update({ estado: "em_revisao", atualizado_em: new Date().toISOString() })
    .eq("id", id).eq("estado", "aprovado").is("proposta_id", null)
    .select("id").maybeSingle();
  if (reservaErro || !reserva) redirect("/admin/oportunidades?erro=" + encodeURIComponent("Esta oportunidade já está a ser processada. Atualize a página."));

  let proposta: Awaited<ReturnType<typeof criarPropostaPrivada>>;
  try {
    proposta = await criarPropostaPrivada({
      tipo,
      nome: lead.nome_negocio,
      cidade: lead.cidade,
      telefone,
      email: lead.email || "",
      morada: "",
      horario: "",
      instagram: "",
      facebook: "",
      tiktok: "",
      servicos: modelo.servicos,
      estilo: "moderno",
      descricao: "",
      textos: {},
      imagens: {},
    }, { criadoPor: admin.id, origem: "prospeccao", integracaoId: lead.origem_integracao_id });
  } catch {
    await sb.from("prospeccao_leads").update({ estado: "aprovado", atualizado_em: new Date().toISOString() })
      .eq("id", id).eq("estado", "em_revisao").is("proposta_id", null);
    redirect("/admin/oportunidades?erro=" + encodeURIComponent("Não foi possível criar a demonstração. A oportunidade voltou a ficar aprovada para nova tentativa."));
  }

  const { data: associada, error: associacaoErro } = await sb.from("prospeccao_leads")
    .update({ estado: "demo_criada", proposta_id: proposta.id, atualizado_em: new Date().toISOString() })
    .eq("id", id).eq("estado", "em_revisao").is("proposta_id", null)
    .select("id").maybeSingle();
  if (associacaoErro || !associada) {
    // Se a oportunidade recebeu oposição durante a criação, não deixar a demo órfã ativa.
    const { error: cancelamentoErro } = await sb.from("propostas_sites")
      .update({ estado: "cancelada", updated_at: new Date().toISOString() })
      .eq("id", proposta.id).eq("estado", "ativa");
    if (cancelamentoErro) {
      console.error("[prospeccao] falha ao cancelar proposta sem associação:", id, proposta.id);
    }
    console.error("[prospeccao] proposta criada mas associação pendente:", id, proposta.id);
    redirect("/admin/oportunidades?erro=" + encodeURIComponent("A demonstração não ficou associada à oportunidade e foi cancelada para evitar uma proposta ativa sem controlo. Consulte Propostas no painel."));
  }
  revalidatePath("/admin/oportunidades");
  revalidatePath("/admin/propostas");
  redirect(new URL(proposta.url).pathname);
}
