/* eslint-disable @typescript-eslint/no-explicit-any */
// Dados e formatação da área do cliente. Tudo é lido com a sessão da pessoa (a base de dados só devolve o que é dela).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SiteData } from "./types";

export const eur = (c: number) => new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(c / 100);
export const dataLonga = (d: string) => new Date(d).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" });
export const dataCurta = (d: string) => new Date(d).toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: "numeric" });

export const METODO: Record<string, string> = { teste: "Pagamento de teste", cartao: "Cartão", mbway: "MB WAY", multibanco: "Multibanco", paypal: "PayPal" };
export const TIPO_COMPRA: Record<string, string> = { site: "Site novo", renovacao: "Renovação", dominio: "Domínio" };
export const ESTADO_COMPRA: Record<string, string> = { pago: "Pago", pendente: "Pendente", falhado: "Falhado", reembolsado: "Reembolsado" };
export const ESTADO_PEDIDO: Record<string, string> = { novo: "Recebido", em_curso: "Em curso", feito: "Feito" };

export function estadoSite(renovaEm: string, estado: string) {
  const dias = Math.ceil((new Date(renovaEm).getTime() - Date.now()) / 86400000);
  const expirado = dias < 0;
  const brevemente = !expirado && dias <= 30;
  const pendente = estado === "pendente"; // criado mas ainda não pago
  const suspenso = estado !== "publicado" && !pendente;
  const tom: "bom" | "aviso" | "mau" = pendente ? "aviso" : suspenso || expirado ? "mau" : brevemente ? "aviso" : "bom";
  const rotulo = pendente ? "À espera de pagamento" : suspenso ? "Suspenso" : expirado ? "Expirado" : brevemente ? `Renova em ${dias} ${dias === 1 ? "dia" : "dias"}` : "Online";
  return { dias: pendente ? 0 : dias, expirado: pendente ? false : expirado, brevemente: pendente ? false : brevemente, suspenso, pendente, tom, rotulo, atencao: pendente || suspenso || expirado || brevemente };
}

export function estadoDominio(estado: string) {
  const estados: Record<string, { rotulo: string; tom: "bom" | "aviso" | "mau" }> = {
    ativo: { rotulo: "Ativo", tom: "bom" },
    validacao_pendente: { rotulo: "Validação do titular pendente", tom: "aviso" },
    registado: { rotulo: "Registado", tom: "aviso" },
    a_configurar: { rotulo: "A configurar", tom: "aviso" },
    renovacao_pendente: { rotulo: "Renovação pendente", tom: "aviso" },
    expirado: { rotulo: "Expirado", tom: "mau" },
    falhado: { rotulo: "Requer atenção", tom: "mau" },
    a_registar: { rotulo: "A registar", tom: "aviso" },
  };
  return estados[estado] ?? { rotulo: "Em processamento", tom: "aviso" as const };
}

export interface DominioConta {
  id: string;
  dominio: string;
  estado: string;
  registadoEm: string | null;
  expiraEm: string | null;
  renovaAutomaticamente: boolean;
  titularConfirmado: boolean;
}

export interface ContratoConta {
  categoria: "founder" | "regular";
  precoPrimeiroAnoTotalCent: number;
  precoRenovacaoTotalCent: number;
  moeda: "EUR";
  estado: "reservado" | "ativo";
}

export interface SiteConta {
  id: string;
  slug: string;
  estado: string;
  renovaEm: string;
  comprado: string;
  dados: SiteData;
  dominios: DominioConta[];
  contrato: ContratoConta | null;
}

// Cada página pede só o que mostra (sites, compras, pedidos). As consultas vão em paralelo.
export async function carregarConta(sb: SupabaseClient, o: { compras?: boolean; pedidos?: boolean } = {}) {
  const vazio = Promise.resolve({ data: [] as any[], error: null });
  const [d, c, p, dm, contratos] = await Promise.all([
    sb.from("sites_donos").select("site_id, renova_em, criado_em, sites(id, slug, nome, cidade, tipo, estado, estilo, telefone, email, morada, horario, descricao, servicos, instagram, facebook, tiktok)").order("criado_em", { ascending: false }),
    o.compras === false ? vazio : sb.from("compras").select("id, numero, site_id, tipo, descricao, valor_cent, estado, metodo, criado_em").order("criado_em", { ascending: false }),
    o.pedidos === false ? vazio : sb.from("pedidos_alteracao").select("id, site_id, texto, estado, resposta, criado_em").order("criado_em", { ascending: false }).limit(100),
    sb.from("dominios").select("id, site_id, dominio, estado, registado_em, expira_em, renova_automaticamente, fornecedor_contacto_id").order("criado_em", { ascending: false }),
    sb.from("contratos_comerciais").select("site_id, categoria, preco_primeiro_ano_total_cent, preco_renovacao_total_cent, moeda, estado").in("estado", ["reservado", "ativo"]),
  ]);
  const contratosPorSite = new Map<string, ContratoConta>();
  for (const contrato of (contratos.data ?? []) as any[]) {
    if (
      typeof contrato.site_id !== "string" ||
      !["founder", "regular"].includes(contrato.categoria) ||
      !Number.isSafeInteger(contrato.preco_primeiro_ano_total_cent) ||
      !Number.isSafeInteger(contrato.preco_renovacao_total_cent) ||
      contrato.moeda !== "EUR" ||
      !["reservado", "ativo"].includes(contrato.estado)
    ) continue;
    contratosPorSite.set(contrato.site_id, {
      categoria: contrato.categoria,
      precoPrimeiroAnoTotalCent: contrato.preco_primeiro_ano_total_cent,
      precoRenovacaoTotalCent: contrato.preco_renovacao_total_cent,
      moeda: "EUR",
      estado: contrato.estado,
    });
  }
  const dominiosPorSite = new Map<string, DominioConta[]>();
  for (const x of (dm.data ?? []) as any[]) {
    if (!x.site_id) continue;
    const lista = dominiosPorSite.get(x.site_id) ?? [];
    lista.push({ id: x.id, dominio: x.dominio, estado: x.estado, registadoEm: x.registado_em, expiraEm: x.expira_em, renovaAutomaticamente: Boolean(x.renova_automaticamente), titularConfirmado: Boolean(x.fornecedor_contacto_id) });
    dominiosPorSite.set(x.site_id, lista);
  }
  const sites: SiteConta[] = ((d.data ?? []) as any[])
    .map((x) => ({ ...x, s: Array.isArray(x.sites) ? x.sites[0] : x.sites }))
    .filter((x) => x.s)
    .map((x) => ({
      id: x.s.id, slug: x.s.slug, estado: x.s.estado, renovaEm: x.renova_em, comprado: x.criado_em, dominios: dominiosPorSite.get(x.s.id) ?? [], contrato: contratosPorSite.get(x.s.id) ?? null,
      dados: { tipo: x.s.tipo, nome: x.s.nome, cidade: x.s.cidade, telefone: x.s.telefone ?? "", email: x.s.email ?? "", morada: x.s.morada ?? "", horario: x.s.horario ?? "", descricao: x.s.descricao ?? "", servicos: x.s.servicos ?? [], instagram: x.s.instagram ?? "", facebook: x.s.facebook ?? "", tiktok: x.s.tiktok ?? "", estilo: x.s.estilo ?? "moderno" },
    }));
  return {
    sites,
    compras: (c.data ?? []) as any[],
    pedidos: (p.data ?? []) as any[],
    erroSites: !!d.error,
    erroCompras: o.compras !== false && !!c.error,
    erroPedidos: o.pedidos !== false && !!p.error,
    erroDominios: !!dm.error,
    erroContratos: !!contratos.error,
  };
}

// Compras por pagar ainda não têm método: mostra o estado em vez de um método que ninguém usou.
export const metodoDe = (c: { metodo: string; estado: string }) => (c.estado === "pendente" ? "À espera de pagamento" : c.estado === "falhado" ? "Pagamento falhado" : METODO[c.metodo] ?? c.metodo);
