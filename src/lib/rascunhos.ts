// Rascunhos = sites criados mas nunca pagos. Apagar um inclui as fotos, a ligação ao dono e as compras pendentes dele.
import { sbAdmin } from "./db";

export async function apagarRascunho(siteId: string): Promise<void> {
  const sb = sbAdmin();
  // Só apaga se continuar pendente: nunca um site que entretanto foi pago.
  const { data: s } = await sb.from("sites").select("id, estado").eq("id", siteId).maybeSingle();
  if (!s || (s as any).estado !== "pendente") return;
  const { data: pagas } = await sb.from("compras").select("id").eq("site_id", siteId).eq("estado", "pago").limit(1);
  if (pagas?.length) return;
  // Uma sessão Stripe ou referência de pagamento ainda válida impede a remoção do rascunho.
  const agora = new Date().toISOString();
  const { data: pagamentosAtivos, error: erroPagamentos } = await sb.from("compras")
    .select("id")
    .eq("site_id", siteId)
    .in("estado", ["pendente"])
    .gt("expira_em", agora)
    .limit(1);
  if (erroPagamentos) throw new Error("compras: " + erroPagamentos.message);
  if (pagamentosAtivos?.length) return;

  // Se o rascunho falhou antes de abrir checkout, liberta a reserva temporária de fundador.
  // Um lugar já consumido nunca é alterado por esta rotina.
  const { data: contrato, error: erroContrato } = await sb.from("contratos_comerciais")
    .select("id, estado, ambiente_teste")
    .eq("site_id", siteId)
    .maybeSingle();
  if (erroContrato) throw new Error("contratos_comerciais: " + erroContrato.message);
  if (contrato?.estado === "reservado" && contrato.ambiente_teste !== true) {
    const { error: erroLugar } = await sb.from("ofertas_fundador_lugares")
      .update({ estado: "expirado", reservado_ate: null })
      .eq("contrato_comercial_id", contrato.id)
      .eq("estado", "reservado");
    if (erroLugar) throw new Error("ofertas_fundador_lugares: " + erroLugar.message);
  }
  try {
    const bucket = sb.storage.from("sites");
    const { data: lista } = await bucket.list(siteId, { limit: 100 });
    const nomes = (lista ?? []).map((x) => `${siteId}/${x.name}`);
    if (nomes.length) await bucket.remove(nomes);
  } catch (e) { console.error(`[rascunho] fotos do site ${siteId} por apagar:`, (e as Error).message); }
  const c = await sb.from("compras").delete().eq("site_id", siteId).in("estado", ["pendente", "falhado"]);
  if (c.error) throw new Error("compras: " + c.error.message);
  const d = await sb.from("sites").delete().eq("id", siteId).eq("estado", "pendente");
  if (d.error) throw new Error("sites: " + d.error.message);
}

// Rotina de limpeza: rascunhos com mais de 48 h, sem pagamento em curso (sessão ativa ou referência Multibanco à espera).
export async function limparRascunhos(): Promise<{ apagados: number; falhas: number }> {
  const sb = sbAdmin();
  const corte = new Date(Date.now() - 48 * 3600000).toISOString();
  const { data, error } = await sb.from("sites").select("id").eq("estado", "pendente").lt("criado_em", corte).limit(100);
  if (error) throw new Error(error.message);
  let apagados = 0, falhas = 0;
  for (const r of (data ?? []) as { id: string }[]) {
    const { data: ativa } = await sb.from("compras").select("id").eq("site_id", r.id).eq("estado", "pendente").gt("expira_em", new Date().toISOString()).limit(1);
    if (ativa?.length) continue;
    try { await apagarRascunho(r.id); apagados++; } catch (e) { falhas++; console.error(`[rascunho] não foi possível apagar ${r.id}:`, (e as Error).message); }
  }
  return { apagados, falhas };
}
