/* eslint-disable @typescript-eslint/no-explicit-any */
// Dados do painel de administração. Só servidor, com a chave de serviço.
import { sbAdmin } from "./db";
import { RENOVACAO } from "./config";

const em30 = () => new Date(Date.now() + 30 * 86400000).toISOString();

export async function resumoAdmin() {
  const sb = sbAdmin();
  const [s, sp, pn, ex, co] = await Promise.all([
    sb.from("sites").select("id", { count: "exact", head: true }),
    sb.from("sites").select("id", { count: "exact", head: true }).eq("estado", "publicado"),
    sb.from("pedidos_alteracao").select("id", { count: "exact", head: true }).eq("estado", "novo"),
    sb.from("sites_donos").select("site_id, renova_em, sites(nome, slug, estado)").lte("renova_em", em30()).order("renova_em").limit(8),
    sb.from("compras").select("numero, descricao, valor_cent, estado, metodo, criado_em, email_conta").order("criado_em", { ascending: false }).limit(500),
  ]);
  const compras = (co.data ?? []) as any[];
  const reais = compras.filter((c) => c.estado === "pago" && c.metodo !== "teste");
  return {
    sites: s.count ?? 0, publicados: sp.count ?? 0, pedidosNovos: pn.count ?? 0,
    receitaCent: reais.reduce((t, c) => t + c.valor_cent, 0), vendasReais: reais.length, vendasTeste: compras.filter((c) => c.metodo === "teste").length,
    aExpirar: ((ex.data ?? []) as any[]).map((x) => ({ ...x, site: Array.isArray(x.sites) ? x.sites[0] : x.sites })).filter((x) => x.site),
    ultimasCompras: compras.slice(0, 6),
    avisos: [s.error, pn.error, ex.error, co.error].filter(Boolean).map((e: any) => e.message as string),
  };
}

export async function donosPorSite(): Promise<Map<string, { email: string; renovaEm: string; donoId: string | null }>> {
  const { data } = await sbAdmin().from("sites_donos").select("site_id, email_conta, renova_em, dono_id");
  return new Map(((data ?? []) as any[]).map((d) => [d.site_id, { email: d.email_conta, renovaEm: d.renova_em, donoId: d.dono_id ?? null }]));
}

// Registo do que o administrador faz. Nunca impede a ação, mas devolve false se não conseguiu gravar (ex.: falta o SQL).
export async function registar(admin: string, acao: string, alvo: string, detalhe: Record<string, unknown> = {}): Promise<boolean> {
  const { error } = await sbAdmin().from("registo_admin").insert({ admin, acao, alvo, detalhe });
  if (error) console.error("[registo_admin]", error.message);
  return !error;
}
export async function listarRegisto(limite = 300) {
  const { data, error } = await sbAdmin().from("registo_admin").select("id, quando, admin, acao, alvo, detalhe").order("quando", { ascending: false }).limit(limite);
  if (error) throw new Error(error.message);
  return (data ?? []) as any[];
}

export async function listarPedidos(estado: string) {
  const sb = sbAdmin();
  let q = sb.from("pedidos_alteracao").select("id, site_id, texto, estado, resposta, criado_em, sites(nome, slug)").order("criado_em", { ascending: false }).limit(300);
  if (["novo", "em_curso", "feito"].includes(estado)) q = q.eq("estado", estado);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const donos = await donosPorSite();
  return ((data ?? []) as any[]).map((p) => ({ ...p, site: Array.isArray(p.sites) ? p.sites[0] : p.sites, email: donos.get(p.site_id)?.email ?? "", donoId: donos.get(p.site_id)?.donoId ?? null }));
}

export async function contarPedidos() {
  const { data } = await sbAdmin().from("pedidos_alteracao").select("estado");
  const c: Record<string, number> = { novo: 0, em_curso: 0, feito: 0 };
  for (const p of (data ?? []) as any[]) c[p.estado] = (c[p.estado] ?? 0) + 1;
  return c;
}

export async function responderPedido(id: string, resposta: string, estado: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Pedido inválido.");
  if (!["novo", "em_curso", "feito"].includes(estado)) throw new Error("Estado inválido.");
  const texto = resposta.trim().slice(0, 1000);
  const { error } = await sbAdmin().from("pedidos_alteracao").update({ estado, resposta: texto || null }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listarCompras() {
  const { data, error } = await sbAdmin().from("compras").select("id, numero, dono_id, descricao, tipo, valor_cent, estado, metodo, email_conta, referencia, criado_em, sites(nome, slug)").order("criado_em", { ascending: false }).limit(500);
  if (error) throw new Error(error.message);
  return ((data ?? []) as any[]).map((c) => ({ ...c, site: Array.isArray(c.sites) ? c.sites[0] : c.sites }));
}

export async function listarContas() {
  const sb = sbAdmin();
  const [u, p, d] = await Promise.all([
    sb.auth.admin.listUsers({ page: 1, perPage: 200 }),
    sb.from("perfis").select("id, papel, nome, codigo_ref"),
    sb.from("sites_donos").select("dono_id"),
  ]);
  if (u.error) throw new Error(u.error.message);
  const perfis = new Map(((p.data ?? []) as any[]).map((x) => [x.id, x]));
  const n = new Map<string, number>();
  for (const x of (d.data ?? []) as any[]) if (x.dono_id) n.set(x.dono_id, (n.get(x.dono_id) ?? 0) + 1);
  return u.data.users.map((x) => ({
    id: x.id, email: x.email ?? "", criadoEm: x.created_at, ultimaEntrada: x.last_sign_in_at ?? "",
    papel: (perfis.get(x.id)?.papel ?? "cliente") as string, nome: (perfis.get(x.id)?.nome ?? "") as string,
    codigoRef: (perfis.get(x.id)?.codigo_ref ?? "") as string, sites: n.get(x.id) ?? 0,
  })).sort((a, b) => +new Date(b.criadoEm) - +new Date(a.criadoEm));
}

export async function definirPapel(id: string, papel: string, codigo: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Conta inválida.");
  if (!["cliente", "parceiro", "admin"].includes(papel)) throw new Error("Papel inválido.");
  const cod = codigo.trim().toLowerCase();
  if (cod && !/^[a-z0-9-]{2,30}$/.test(cod)) throw new Error("O código só pode ter letras, números e hífens (2 a 30).");
  const { data: antes } = await sbAdmin().from("perfis").select("papel, codigo_ref").eq("id", id).maybeSingle();
  const { error } = await sbAdmin().from("perfis").update({ papel, codigo_ref: cod || null }).eq("id", id);
  if (error) throw new Error(/duplicate|unique/i.test(error.message) ? "Esse código já está a ser usado por outra conta." : error.message);
  return { antes: { papel: (antes as any)?.papel ?? "cliente", codigo: (antes as any)?.codigo_ref ?? "" }, depois: { papel, codigo: cod } };
}

// Renovação registada à mão (ex.: pagamento recebido fora da app): estende 12 meses a partir da data mais tardia entre hoje e a renovação atual.
export async function renovarSite(siteId: string, metodo: string) {
  if (!["cartao", "mbway", "multibanco"].includes(metodo)) throw new Error("Método inválido.");
  const sb = sbAdmin();
  const { data: d, error } = await sb.from("sites_donos").select("site_id, renova_em, email_conta, dono_id, sites(nome)").eq("site_id", siteId).maybeSingle();
  if (error || !d) throw new Error("Este site ainda não tem dono associado.");
  const base = Math.max(Date.now(), new Date((d as any).renova_em).getTime());
  const nova = new Date(base); nova.setFullYear(nova.getFullYear() + 1);
  const up = await sb.from("sites_donos").update({ renova_em: nova.toISOString() }).eq("site_id", siteId);
  if (up.error) throw new Error(up.error.message);
  const nome = (Array.isArray((d as any).sites) ? (d as any).sites[0] : (d as any).sites)?.nome ?? "";
  const c = await sb.from("compras").insert({ site_id: siteId, dono_id: (d as any).dono_id, email_conta: (d as any).email_conta, tipo: "renovacao", descricao: `Renovação ${nome} (12 meses)`, valor_cent: RENOVACAO * 100, metodo });
  if (c.error) throw new Error("Renovado, mas a compra não ficou registada: " + c.error.message);
}

// ---- Clientes: tudo o que pertence a cada conta, junto ----
export async function listarClientes() {
  const sb = sbAdmin();
  const [u, p, d, c, pe] = await Promise.all([
    sb.auth.admin.listUsers({ page: 1, perPage: 200 }),
    sb.from("perfis").select("id, papel, nome, codigo_ref"),
    sb.from("sites_donos").select("dono_id"),
    sb.from("compras").select("dono_id, valor_cent, estado, metodo"),
    sb.from("pedidos_alteracao").select("autor_id, estado"),
  ]);
  if (u.error) throw new Error(u.error.message);
  const perfis = new Map(((p.data ?? []) as any[]).map((x) => [x.id, x]));
  const soma = (m: Map<string, number>, k: string | null, v = 1) => { if (k) m.set(k, (m.get(k) ?? 0) + v); };
  const sites = new Map<string, number>(), pago = new Map<string, number>(), abertos = new Map<string, number>();
  for (const x of (d.data ?? []) as any[]) soma(sites, x.dono_id);
  for (const x of (c.data ?? []) as any[]) if (x.estado === "pago" && x.metodo !== "teste") soma(pago, x.dono_id, x.valor_cent);
  for (const x of (pe.data ?? []) as any[]) if (x.estado !== "feito") soma(abertos, x.autor_id);
  return u.data.users.map((x) => ({
    id: x.id, email: x.email ?? "", criadoEm: x.created_at, ultimaEntrada: x.last_sign_in_at ?? "",
    papel: (perfis.get(x.id)?.papel ?? "cliente") as string, nome: (perfis.get(x.id)?.nome ?? "") as string, codigoRef: (perfis.get(x.id)?.codigo_ref ?? "") as string,
    sites: sites.get(x.id) ?? 0, pagoCent: pago.get(x.id) ?? 0, pedidosAbertos: abertos.get(x.id) ?? 0,
  })).sort((a, b) => +new Date(b.criadoEm) - +new Date(a.criadoEm));
}

export async function clienteDetalhe(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sb = sbAdmin();
  const ug = await sb.auth.admin.getUserById(id);
  if (ug.error || !ug.data.user) return null;
  const [p, d, c, pe] = await Promise.all([
    sb.from("perfis").select("papel, nome, codigo_ref").eq("id", id).maybeSingle(),
    sb.from("sites_donos").select("site_id, renova_em, criado_em, sites(id, slug, nome, cidade, tipo, estado, estilo)").eq("dono_id", id).order("criado_em", { ascending: false }),
    sb.from("compras").select("id, numero, descricao, tipo, valor_cent, estado, metodo, criado_em, sites(nome, slug)").eq("dono_id", id).order("criado_em", { ascending: false }),
    sb.from("pedidos_alteracao").select("id, texto, estado, resposta, criado_em, sites(nome, slug)").eq("autor_id", id).order("criado_em", { ascending: false }).limit(50),
  ]);
  const um = (x: any) => (Array.isArray(x) ? x[0] : x);
  const u = ug.data.user;
  return {
    id, email: u.email ?? "", criadoEm: u.created_at, ultimaEntrada: u.last_sign_in_at ?? "",
    papel: ((p.data as any)?.papel ?? "cliente") as string, nome: ((p.data as any)?.nome ?? "") as string, codigoRef: ((p.data as any)?.codigo_ref ?? "") as string,
    sites: ((d.data ?? []) as any[]).map((x) => ({ renovaEm: x.renova_em, comprado: x.criado_em, site: um(x.sites) })).filter((x) => x.site),
    compras: ((c.data ?? []) as any[]).map((x) => ({ ...x, site: um(x.sites) })),
    pedidos: ((pe.data ?? []) as any[]).map((x) => ({ ...x, site: um(x.sites) })),
  };
}
