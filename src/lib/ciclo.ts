/* eslint-disable @typescript-eslint/no-explicit-any */
// Ciclo de vida diário dos sites: lembretes de renovação, aviso de fim de alojamento e aviso de site despublicado.
// (Tirar o site do ar em si é feito na página pública: depois de renova_em + tolerância já não se mostra. Não se mexe no estado do site,
//  por isso renovar volta a pô-lo online sem mais nada.)
import { sbAdmin } from "./db";
import { DIAS_TOLERANCIA } from "./config";
import { enviarEmail, type ResultadoEmail } from "./email";
import { lembrete, expirou, despublicado } from "./emailTemplates";

const DIA = 86400000;

export async function cicloDiario(agora = Date.now()): Promise<{ analisados: number; enviados: number; falhas: number; resumo: Record<string, number> }> {
  const sb = sbAdmin();
  const ate = new Date(agora + 31 * DIA).toISOString();
  const { data, error } = await sb.from("sites_donos").select("site_id, email_conta, renova_em, sites(id, nome, slug, estado)").lt("renova_em", ate).order("renova_em").limit(500);
  if (error) throw new Error(error.message);
  const ids = [...new Set((data ?? []).flatMap((d: any) => {
    const site = Array.isArray(d.sites) ? d.sites[0] : d.sites;
    return site?.estado === "publicado" ? [d.site_id] : [];
  }))];
  const { data: contratos, error: erroContratos } = ids.length
    ? await sb.from("contratos_comerciais")
        .select("site_id, preco_renovacao_total_cent, moeda, estado")
        .in("site_id", ids)
        .eq("estado", "ativo")
    : { data: [], error: null };
  if (erroContratos) throw new Error("Não foi possível carregar os preços bloqueados dos contratos: " + erroContratos.message);
  const renovacoes = new Map<string, number>();
  for (const contrato of (contratos ?? []) as any[]) {
    if (
      typeof contrato.site_id === "string" &&
      Number.isSafeInteger(contrato.preco_renovacao_total_cent) &&
      contrato.preco_renovacao_total_cent > 0 &&
      contrato.moeda === "EUR"
    ) renovacoes.set(contrato.site_id, contrato.preco_renovacao_total_cent);
  }
  let enviados = 0, falhas = 0, analisados = 0;
  const resumo: Record<string, number> = {};
  for (const d of (data ?? []) as any[]) {
    const s = Array.isArray(d.sites) ? d.sites[0] : d.sites;
    if (!s || s.estado !== "publicado" || !d.email_conta) continue; // pendentes e suspensos não recebem estes avisos
    analisados++;
    const renovacaoCent = renovacoes.get(s.id);
    if (!renovacaoCent) {
      resumo["sem_contrato"] = (resumo["sem_contrato"] ?? 0) + 1;
      continue; // Nunca enviar uma quantia estimada ou o preço global atual como se fosse o preço contratado.
    }
    const renova = new Date(d.renova_em).getTime();
    const dia = String(d.renova_em).slice(0, 10); // a chave muda quando o site é renovado (nova data), por isso volta a haver avisos no ano seguinte
    const limite = renova + DIAS_TOLERANCIA * DIA;
    let r: ResultadoEmail, tipo: string;
    if (renova >= agora) {
      const dias = Math.ceil((renova - agora) / DIA);
      const t = dias <= 1 ? 1 : dias <= 7 ? 7 : 30; // o aviso mais próximo da data (se o cron falhar um dia, apanha o seguinte)
      tipo = `lembrete${t}`;
      const e = lembrete({ nome: s.nome, siteId: s.id, dias, renovaEm: d.renova_em, renovacaoCent });
      r = await enviarEmail({ chave: `lembrete:${s.id}:${dia}:${t}`, tipo, para: d.email_conta, assunto: e.assunto, html: e.html, texto: e.texto });
    } else if (agora <= limite) {
      tipo = "expirou";
      const e = expirou({ nome: s.nome, siteId: s.id, limite: new Date(limite).toISOString(), renovacaoCent });
      r = await enviarEmail({ chave: `expirou:${s.id}:${dia}`, tipo, para: d.email_conta, assunto: e.assunto, html: e.html, texto: e.texto });
    } else {
      tipo = "despublicado";
      const e = despublicado({ nome: s.nome, siteId: s.id, renovacaoCent });
      r = await enviarEmail({ chave: `despublicado:${s.id}:${dia}`, tipo, para: d.email_conta, assunto: e.assunto, html: e.html, texto: e.texto });
    }
    resumo[`${tipo}:${r}`] = (resumo[`${tipo}:${r}`] ?? 0) + 1;
    if (r === "enviado") enviados++; else if (r === "falhou") falhas++;
  }
  return { analisados, enviados, falhas, resumo };
}
