// Única ligação à base de dados (Supabase). O resto da app só usa `db`.
import { createClient } from "@supabase/supabase-js";
import type { Site, SiteData } from "./types";
import { limparTextos } from "./textos";
import { limparImagens, type Imagens } from "./imagens";
import type { DadosEditaveis } from "./dadosSite";
import { gravarEstrito } from "./dbWrite";
import { jsonIgual } from "./igualdadeJson";

const sb = () => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!, { auth: { persistSession: false } });
// Chave secreta (só no servidor): usada pelo painel de administração.
export const sbAdmin = () => {
  const k = process.env.SUPABASE_SERVICE_KEY;
  if (!k) throw new Error("Falta a variável SUPABASE_SERVICE_KEY.");
  return createClient(process.env.SUPABASE_URL!, k, { auth: { persistSession: false } });
};

/* eslint-disable @typescript-eslint/no-explicit-any */
const paraSite = (r: any): Site => ({
  id: r.id, slug: r.slug, tipo: r.tipo, nome: r.nome, cidade: r.cidade, telefone: r.telefone,
  email: r.email, morada: r.morada, horario: r.horario, descricao: r.descricao,
  servicos: r.servicos ?? [], instagram: r.instagram ?? "", facebook: r.facebook ?? "", tiktok: r.tiktok ?? "",
  estilo: r.estilo ?? "moderno", textos: limparTextos(r.textos), imagens: limparImagens(r.imagens), ref: r.ref ?? "", estado: r.estado, criadoEm: r.criado_em,
});

// Falha explicitamente perante drift de schema; nunca descarta campos silenciosamente.
function gravar(fn: (p: Record<string, unknown>) => PromiseLike<{ data: any; error: { message: string } | null }>, payload: Record<string, unknown>) {
  return gravarEstrito(fn, payload);
}

export type ContratoComercialReserva = {
  id: string;
  categoria: "founder" | "regular";
  precoPrimeiroAnoBaseCent: number;
  suplementoDominioPrimeiroAnoCent: number;
  precoPrimeiroAnoTotalCent: number;
  precoRenovacaoBaseCent: number;
  suplementoDominioRenovacaoCent: number;
  precoRenovacaoTotalCent: number;
  moeda: "EUR";
  estado: "reservado" | "ativo";
  ambienteTeste: boolean;
};

async function reservarContratoComercial(
  siteId: string,
  clienteId: string,
  opcoes: { ambienteTeste?: boolean; confirmarTeste?: boolean } = {},
): Promise<ContratoComercialReserva> {
  const { data, error } = await sbAdmin().rpc("reservar_contrato_comercial", {
    p_site_id: siteId,
    p_cliente_id: clienteId,
    p_ambiente_teste: opcoes.ambienteTeste ?? false,
    p_confirmar_teste: opcoes.confirmarTeste ?? false,
  });
  if (error) throw new Error("contrato_comercial: " + error.message);
  const raw = (Array.isArray(data) ? data[0] : data) as any;
  const inteiro = (valor: unknown) => Number.isSafeInteger(valor) && Number(valor) >= 0;
  if (
    !raw ||
    typeof raw.id !== "string" ||
    !["founder", "regular"].includes(raw.categoria) ||
    !inteiro(raw.preco_primeiro_ano_base_cent) ||
    !inteiro(raw.suplemento_dominio_primeiro_ano_cent) ||
    !inteiro(raw.preco_primeiro_ano_total_cent) ||
    !inteiro(raw.preco_renovacao_base_cent) ||
    !inteiro(raw.suplemento_dominio_renovacao_cent) ||
    !inteiro(raw.preco_renovacao_total_cent) ||
    raw.moeda !== "EUR" ||
    !["reservado", "ativo"].includes(raw.estado)
  ) {
    throw new Error("A reserva de preço devolveu dados inválidos.");
  }
  if (
    Number(raw.preco_primeiro_ano_total_cent) !== Number(raw.preco_primeiro_ano_base_cent) + Number(raw.suplemento_dominio_primeiro_ano_cent) ||
    Number(raw.preco_renovacao_total_cent) !== Number(raw.preco_renovacao_base_cent) + Number(raw.suplemento_dominio_renovacao_cent)
  ) {
    throw new Error("O resumo do contrato não corresponde à soma dos seus componentes.");
  }
  return {
    id: raw.id,
    categoria: raw.categoria,
    precoPrimeiroAnoBaseCent: Number(raw.preco_primeiro_ano_base_cent),
    suplementoDominioPrimeiroAnoCent: Number(raw.suplemento_dominio_primeiro_ano_cent),
    precoPrimeiroAnoTotalCent: Number(raw.preco_primeiro_ano_total_cent),
    precoRenovacaoBaseCent: Number(raw.preco_renovacao_base_cent),
    suplementoDominioRenovacaoCent: Number(raw.suplemento_dominio_renovacao_cent),
    precoRenovacaoTotalCent: Number(raw.preco_renovacao_total_cent),
    moeda: "EUR",
    estado: raw.estado,
    ambienteTeste: raw.ambiente_teste === true,
  };
}

export const db = {
  reservarContratoComercial,
  async siteBySlug(slug: string): Promise<Site | null> {
    const { data } = await sb().from("sites").select("*").eq("slug", slug).maybeSingle();
    return data ? paraSite(data) : null;
  },
  // Resolve um domínio próprio apenas quando o registo foi ativado após a configuração DNS/SSL.
  // A consulta usa service_role porque é uma resolução pública por hostname, não uma leitura do browser.
  async siteByDomain(domain: string): Promise<Site | null> {
    const { data, error } = await sbAdmin()
      .from("dominios")
      .select("sites(*)")
      .eq("dominio", domain)
      .eq("estado", "ativo")
      .maybeSingle();
    if (error) throw new Error("dominios: " + error.message);
    const relacionado = (data as any)?.sites;
    const site = Array.isArray(relacionado) ? relacionado[0] : relacionado;
    if (!site || site.estado !== "publicado") return null;
    return paraSite(site);
  },
  // Criar sites é coisa do servidor (chave de serviço). Um site novo nasce "pendente" (invisível) até o pagamento ser confirmado.
  async createSite(slug: string, d: SiteData, estado: "pendente" | "publicado" = "pendente"): Promise<Site> {
    const data = await gravar((p) => sbAdmin().from("sites").insert(p).select().single(), { slug, estado, ...d });
    return paraSite(data);
  },
  // Um site reclamado de uma proposta mantém a ligação única para permitir retomar conversões interrompidas.
  async createSiteFromProposal(slug: string, d: SiteData, propostaId: string): Promise<Site> {
    const { data, error } = await sbAdmin().from("sites")
      .insert({ slug, estado: "pendente", ...d, proposta_id: propostaId })
      .select().single();
    if (error || !data) throw new Error("site proposta: " + (error?.message ?? "sem resposta"));
    return paraSite(data);
  },
  async sitePorProposta(propostaId: string): Promise<Site | null> {
    const { data, error } = await sbAdmin().from("sites").select("*").eq("proposta_id", propostaId).maybeSingle();
    if (error) throw new Error("site proposta: " + error.message);
    return data ? paraSite(data) : null;
  },
  async donoRegistado(siteId: string): Promise<boolean> {
    const { data, error } = await sbAdmin().from("sites_donos").select("site_id").eq("site_id", siteId).maybeSingle();
    if (error) throw new Error("sites_donos: " + error.message);
    return !!data;
  },
  async compraSiteRegistada(siteId: string): Promise<boolean> {
    const { data, error } = await sbAdmin().from("compras").select("id").eq("site_id", siteId).eq("tipo", "site").limit(1);
    if (error) throw new Error("compras: " + error.message);
    return !!data?.length;
  },
  // Quando termina o alojamento (só servidor). Serve para tirar do ar sites que não foram renovados.
  async renovaEmDe(siteId: string): Promise<string | null> {
    const { data, error } = await sbAdmin().from("sites_donos").select("renova_em").eq("site_id", siteId).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as any)?.renova_em ?? null;
  },
  // Endereço ocupado por QUALQUER site (também os pendentes, que o público não vê). Só servidor.
  async slugOcupado(slug: string): Promise<{ id: string; estado: string; donoId: string | null } | null> {
    const { data, error } = await sbAdmin().from("sites").select("id, estado, sites_donos(dono_id)").eq("slug", slug).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    const d: any = (data as any).sites_donos;
    return { id: (data as any).id, estado: (data as any).estado, donoId: (Array.isArray(d) ? d[0] : d)?.dono_id ?? null };
  },
  async addParceiro(p: { nome: string; email: string; telefone: string; canal: string }) {
    // Com a chave de serviço, a base de dados pode recusar candidaturas feitas diretamente por terceiros.
    const { error } = await (process.env.SUPABASE_SERVICE_KEY ? sbAdmin() : sb()).from("parceiros_interesse").insert(p);
    if (error) throw new Error(error.message);
  },
  // Contas: liga o site ao email da conta (só servidor). Lança erro se falhar (a rota de compra regista-o e avisa o cliente).
  async registarDono(siteId: string, emailConta: string, donoId?: string, renovaEm?: string) {
    const { error } = await sbAdmin().from("sites_donos").insert({ site_id: siteId, email_conta: emailConta.toLowerCase(), ...(donoId ? { dono_id: donoId } : {}), ...(renovaEm ? { renova_em: renovaEm } : {}) });
    if (error) throw new Error("sites_donos: " + error.message);
  },
  // Histórico: regista o pagamento (só servidor). Por agora é o pagamento de teste.
  // Devolve o id da compra. estado "pendente" = à espera do Stripe; "pago" só no pagamento de teste (PAGAMENTO_SIMULADO).
  async registarCompra(siteId: string, emailConta: string, descricao: string, valorCent: number, metodo = "teste", donoId?: string, extra: { estado?: "pendente" | "pago"; tipo?: "site" | "renovacao"; contratoComercialId?: string } = {}): Promise<string> {
    const { data, error } = await sbAdmin().from("compras").insert({ site_id: siteId, email_conta: emailConta.toLowerCase(), descricao, valor_cent: valorCent, metodo, estado: extra.estado ?? "pago", tipo: extra.tipo ?? "site", ...(donoId ? { dono_id: donoId } : {}), ...(extra.contratoComercialId ? { contrato_comercial_id: extra.contratoComercialId } : {}) }).select("id").single();
    if (error || !data) throw new Error("compras: " + (error?.message ?? "sem resposta"));
    return (data as any).id as string;
  },
  // Só parceiros ativos podem atribuir referências. O código é resolvido no servidor.
  async parceiroPorCodigo(ref: string): Promise<{ id: string } | null> {
    const { data, error } = await sbAdmin().from("perfis").select("id, papel, codigo_ref").eq("codigo_ref", ref).maybeSingle();
    if (error) throw new Error("parceiro: " + error.message);
    if (!data || (data as any).papel !== "parceiro" || (data as any).codigo_ref !== ref) return null;
    return { id: (data as any).id as string };
  },
  // Só conta vendas reais: site publicado + compra de site paga e não simulada.
  // Nunca devolve contactos do cliente nem inclui rascunhos/renovações.
  async vendasPorRef(ref: string): Promise<{ nome: string; cidade: string; criadoEm: string }[]> {
    const admin = sbAdmin();
    const { data: sites, error: erroSites } = await admin.from("sites")
      .select("id, nome, cidade, criado_em")
      .eq("ref", ref).eq("estado", "publicado")
      .order("criado_em", { ascending: false }).limit(200);
    if (erroSites) throw new Error(erroSites.message);
    if (!sites?.length) return [];
    const ids = sites.map((s: any) => s.id);
    const { data: compras, error: erroCompras } = await admin.from("compras")
      .select("site_id")
      .in("site_id", ids)
      .eq("estado", "pago")
      .eq("tipo", "site")
      .neq("metodo", "teste");
    if (erroCompras) throw new Error(erroCompras.message);
    const pagos = new Set((compras ?? []).map((c: any) => c.site_id));
    return (sites as any[]).filter((s) => pagos.has(s.id))
      .map((s) => ({ nome: s.nome, cidade: s.cidade, criadoEm: s.criado_em }));
  },
  // Administração
  async listar(q = ""): Promise<Site[]> {
    const { data, error } = await sbAdmin().from("sites").select("*").order("criado_em", { ascending: false }).limit(500);
    if (error) throw new Error(error.message);
    const t = q.trim().toLowerCase();
    return (data ?? []).map(paraSite).filter((s) => !t || `${s.nome} ${s.slug} ${s.cidade} ${s.email}`.toLowerCase().includes(t));
  },
  async siteAdmin(slug: string): Promise<Site | null> {
    const { data } = await sbAdmin().from("sites").select("*").eq("slug", slug).maybeSingle();
    return data ? paraSite(data) : null;
  },
  // Textos personalizados (só servidor; a rota confirma antes que o site é da pessoa com sessão).
  async atualizarSiteCliente(siteId: string, patch: { textos: Record<string, string>; imagens?: Imagens } & Partial<DadosEditaveis>) {
    const { data, error } = await sbAdmin().from("sites").update(patch).eq("id", siteId).select(); // todas as colunas: assim funciona mesmo antes de correr o SQL das imagens
    if (error) throw new Error(/textos|imagens/i.test(error.message) ? "COLUNA_EM_FALTA" : error.message);
    // Sem erro mas sem linha alterada = não gravou (ex.: chave sem permissão). Não pode dizer "guardado".
    if (!data || data.length !== 1) throw new Error("NENHUMA_LINHA_ALTERADA");
    const r = data[0];
    const igual = jsonIgual(limparTextos(r.textos), patch.textos)
      && (patch.nome === undefined || r.nome === patch.nome)
      && (patch.servicos === undefined || JSON.stringify(r.servicos) === JSON.stringify(patch.servicos))
      && (patch.estilo === undefined || r.estilo === patch.estilo)
      && (patch.imagens === undefined || jsonIgual(limparImagens(r.imagens), patch.imagens));
    if (!igual) throw new Error("NAO_CONFERE");
  },
  async atualizar(slug: string, patch: Record<string, unknown>) {
    await gravar((p) => sbAdmin().from("sites").update(p).eq("slug", slug).select().single(), patch);
  },
};
