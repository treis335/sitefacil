import { sbAdmin } from "@/lib/db";

/**
 * Reconcilia oportunidades ligadas a propostas privadas.
 * "site_criado" significa que a proposta já originou um site, ainda sem pagamento
 * confirmado. "cliente" só é atribuído a sites publicados com compra paga e real.
 * Oposição, rejeição e desinteresse nunca são reativados por esta rotina.
 */
export async function sincronizarConversoesLeads() {
  const sb = sbAdmin();
  const { data: leads, error: erroLeads } = await sb.from("prospeccao_leads")
    .select("id,proposta_id,estado,site_id")
    .not("proposta_id", "is", null)
    .in("estado", ["demo_criada", "site_criado", "cliente"])
    .limit(500);
  if (erroLeads) throw new Error(erroLeads.message);
  if (!leads?.length) return { analisadas: 0, atualizadas: 0 };

  const propostaIds = [...new Set(leads.map((l) => l.proposta_id).filter(Boolean))] as string[];
  const { data: propostas, error: erroPropostas } = await sb.from("propostas_sites")
    .select("id,estado,claimed_site_id")
    .in("id", propostaIds);
  if (erroPropostas) throw new Error(erroPropostas.message);

  const siteIds = [...new Set((propostas ?? []).map((p) => p.claimed_site_id).filter(Boolean))] as string[];
  if (!siteIds.length) return { analisadas: leads.length, atualizadas: 0 };

  const [{ data: sites, error: erroSites }, { data: compras, error: erroCompras }] = await Promise.all([
    sb.from("sites").select("id,proposta_id,estado").in("id", siteIds),
    sb.from("compras").select("site_id,estado,tipo,metodo").in("site_id", siteIds)
      .eq("estado", "pago").eq("tipo", "site").neq("metodo", "teste"),
  ]);
  if (erroSites) throw new Error(erroSites.message);
  if (erroCompras) throw new Error(erroCompras.message);

  const propostaPorId = new Map((propostas ?? []).map((p) => [p.id, p]));
  const sitePorId = new Map((sites ?? []).map((s) => [s.id, s]));
  const pagos = new Set((compras ?? []).map((c) => c.site_id));
  let atualizadas = 0;

  for (const lead of leads) {
    if (!lead.proposta_id) continue;
    const proposta = propostaPorId.get(lead.proposta_id);
    const siteId = proposta?.claimed_site_id;
    if (!proposta || proposta.estado !== "reclamada" || !siteId) continue;
    const site = sitePorId.get(siteId);
    if (!site || site.proposta_id !== lead.proposta_id) continue;
    const cliente = site.estado === "publicado" && pagos.has(site.id);
    const estado = cliente ? "cliente" : "site_criado";
    if (lead.estado === estado && lead.site_id === site.id) continue;

    const { error } = await sb.from("prospeccao_leads").update({
      estado,
      site_id: site.id,
      convertido_em: cliente ? new Date().toISOString() : null,
      atualizado_em: new Date().toISOString(),
    }).eq("id", lead.id).in("estado", ["demo_criada", "site_criado", "cliente"]);
    if (error) throw new Error(error.message);
    atualizadas++;
  }

  return { analisadas: leads.length, atualizadas };
}
