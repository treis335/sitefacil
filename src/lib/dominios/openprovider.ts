import { createHash } from "node:crypto";
import { sbAdmin } from "@/lib/db";
import type { DisponibilidadeDominio, EstadoDominio, FornecedorDominios } from "./types";
import { criarOuRecuperarCustomerOpenprovider } from "./openproviderCustomer";
import type { DadosTitularDominio } from "./dadosTitular";
import {
  reclamarOperacaoCustomer,
  marcarCustomerSubmetido,
  confirmarCustomer,
  marcarCustomerEmReconciliacao,
  libertarCustomerNaoSubmetido,
} from "./customerOperationStorage";

type OpenproviderEnvelope<T> = {
  code?: number;
  desc?: string;
  data?: T;
};

type TokenData = { token?: string; expires_at?: string | number };
type ResultadoCheck = {
  domain?: string;
  status?: string;
  reason?: string;
  is_premium?: boolean;
  price?: {
    reseller?: { price?: number; currency?: string };
    product?: { price?: number; currency?: string };
  };
};

export type RegistoDnsOpenprovider = {
  name?: string;
  prio?: number;
  ttl?: number;
  type?: string;
  value?: string;
};

export type ZonaDnsOpenprovider = {
  id: number;
  name: string;
  type?: "master" | "slave" | string;
  active?: boolean | number;
  is_deleted?: boolean;
  records: RegistoDnsOpenprovider[];
};

export function mapearEstadoDominioOpenprovider(status: string): EstadoDominio | null {
  switch (status.trim().toUpperCase()) {
    case "REQ":
      return "validacao_pendente";
    case "ACT":
      // O domínio está registado no fornecedor, mas ainda pode faltar DNS, Vercel e HTTPS.
      return "registado";
    case "FAI":
      return "falhado";
    default:
      return null;
  }
}

export type DetalhesDominioOpenprovider = {
  id: number;
  name: string;
  extension: "pt" | "com";
  status: string;
  estadoSiteFacil: EstadoDominio | null;
  nameServers: Array<{ name: string; ip?: string; ip6?: string }>;
  ownerHandle?: string;
  renewalDate?: string;
  expirationDate?: string;
  autorenew?: "on" | "off" | "default" | string;
  verificationEmailStatus?: string;
};

export class ErroOpenprovider extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ErroOpenprovider";
  }
}

let tokenCache: { token: string; expiraEm: number; cacheKey: string } | null = null;

const MARGEM_EXPIRACAO_TOKEN_MS = 2 * 60 * 1000;
const CACHE_TOKEN_SEM_EXPIRACAO_MS = 15 * 60 * 1000;

function dataExpiracaoToken(valor: string | number | undefined, agora = Date.now()) {
  if (typeof valor === "number" && Number.isFinite(valor)) {
    const timestamp = valor < 10_000_000_000 ? valor * 1000 : valor;
    return timestamp;
  }

  if (typeof valor === "string" && valor.trim()) {
    const timestamp = Date.parse(valor);
    if (Number.isFinite(timestamp)) return timestamp;
  }

  // Algumas respostas não incluem expires_at. Sem um prazo documentado,
  // usamos uma cache curta em vez de assumir uma validade longa.
  return agora + CACHE_TOKEN_SEM_EXPIRACAO_MS;
}

function configuracao() {
  const username = process.env.OPENPROVIDER_USERNAME;
  const password = process.env.OPENPROVIDER_PASSWORD;
  if (!username || !password) return null;

  const modoConfigurado = process.env.OPENPROVIDER_MODE;
  if (modoConfigurado && modoConfigurado !== "sandbox" && modoConfigurado !== "production") {
    throw new Error("OPENPROVIDER_MODE deve ser sandbox ou production.");
  }

  // Nunca usar produção por omissão: só é ativada com configuração explícita.
  const modo = modoConfigurado === "production" ? "production" : "sandbox";
  const baseUrlEsperada = modo === "sandbox"
    ? "https://api.sandbox.openprovider.nl/v1beta"
    : "https://api.openprovider.eu/v1beta";
  const baseUrl = (process.env.OPENPROVIDER_API_URL ?? baseUrlEsperada).replace(/\/$/, "");

  let urlConfigurada: URL;
  try {
    urlConfigurada = new URL(baseUrl);
  } catch {
    throw new Error("O endereço da API Openprovider é inválido.");
  }

  // Impede que uma configuração de sandbox seja desviada para produção
  // ou para outro servidor através de OPENPROVIDER_API_URL.
  const urlEsperada = new URL(baseUrlEsperada);
  if (
    urlConfigurada.protocol !== "https:" ||
    urlConfigurada.origin !== urlEsperada.origin ||
    urlConfigurada.pathname !== urlEsperada.pathname ||
    urlConfigurada.search ||
    urlConfigurada.hash ||
    urlConfigurada.username ||
    urlConfigurada.password
  ) {
    throw new Error("O endereço da API não corresponde ao modo Openprovider selecionado.");
  }

  const ip = process.env.OPENPROVIDER_API_IP ?? "0.0.0.0";
  const cacheKey = createHash("sha256")
    .update([baseUrl, username, password, ip].join("\0"))
    .digest("hex");

  return { username, password, baseUrl, ip, cacheKey };
}

async function pedido<T>(url: string, init: RequestInit): Promise<OpenproviderEnvelope<T>> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
    headers: { "Content-Type": "application/json", ...init.headers },
  });

  const body = await response.json().catch(() => null) as OpenproviderEnvelope<T> | null;
  if (!response.ok || !body || (typeof body.code === "number" && body.code !== 0)) {
    const detalhe = typeof body?.desc === "string" ? body.desc : "";
    throw new ErroOpenprovider(detalhe || `Openprovider respondeu com estado ${response.status}.`, response.status);
  }
  return body;
}

async function token(baseUrl: string, username: string, password: string, ip: string, cacheKey: string) {
  if (tokenCache && tokenCache.cacheKey === cacheKey && tokenCache.expiraEm > Date.now() + MARGEM_EXPIRACAO_TOKEN_MS) {
    return tokenCache.token;
  }

  const resposta = await pedido<TokenData>(`${baseUrl}/auth/login`, {
    method: "POST",
    body: JSON.stringify({ username, password, ip }),
  });
  const valor = resposta.data?.token;
  if (!valor) throw new Error("O fornecedor não devolveu um token de acesso.");

  const expiraEm = dataExpiracaoToken(resposta.data?.expires_at);
  tokenCache = {
    token: valor,
    cacheKey,
    expiraEm: Math.max(Date.now(), expiraEm - MARGEM_EXPIRACAO_TOKEN_MS),
  };
  return valor;
}

function normalizarResultado(item: ResultadoCheck): DisponibilidadeDominio | null {
  const dominio = item.domain?.toLowerCase();
  if (!dominio || !dominio.includes(".")) return null;

  const status = (item.status ?? "").toLowerCase();
  const preco = item.price?.reseller?.price;
  const moeda = item.price?.reseller?.currency;

  return {
    dominio,
    disponivel: status === "free",
    ...(item.is_premium === true ? { premium: true } : {}),
    ...(typeof preco === "number" ? { preco } : {}),
    ...(typeof moeda === "string" ? { moeda } : {}),
  };
}

type ResultadoPreco = {
  price?: {
    reseller?: { price?: number; currency?: string };
  };
};

async function consultarPrecoRenovacao(
  config: NonNullable<ReturnType<typeof configuracao>>,
  credencial: string,
  dominioCompleto: string,
): Promise<{ preco?: number; moeda?: string }> {
  const partes = dominioCompleto.split(".");
  if (partes.length !== 2 || !["pt", "com"].includes(partes[1])) return {};

  const url = new URL(`${config.baseUrl}/domains/prices`);
  url.searchParams.set("domain.name", partes[0]);
  url.searchParams.set("domain.extension", partes[1]);
  url.searchParams.set("operation", "renew");
  url.searchParams.set("period", "1");

  const resposta = await pedido<ResultadoPreco>(url.toString(), {
    method: "GET",
    headers: { Authorization: `Bearer ${credencial}` },
  });

  const preco = resposta.data?.price?.reseller?.price;
  const moeda = resposta.data?.price?.reseller?.currency;

  return {
    ...(typeof preco === "number" && Number.isFinite(preco) && preco >= 0 ? { preco } : {}),
    ...(typeof moeda === "string" && /^[A-Z]{3}$/.test(moeda) ? { moeda } : {}),
  };
}

type ResultadoSugestao = {
  domain?: string;
  name?: string;
  tld?: string;
};

function normalizarSugestao(item: ResultadoSugestao): string | null {
  const candidatos = [
    item.name,
    item.domain && item.tld ? `${item.domain}.${item.tld}` : undefined,
    item.domain,
  ];

  for (const candidato of candidatos) {
    if (typeof candidato !== "string") continue;
    const dominio = candidato.trim().toLowerCase().replace(/\.$/, "");
    const partes = dominio.split(".");
    if (
      partes.length === 2 &&
      ["pt", "com"].includes(partes[1]) &&
      partes[0].length >= 2 &&
      partes[0].length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(partes[0])
    ) return dominio;
  }

  return null;
}

export class OpenproviderDomains implements FornecedorDominios {
  async sugerirDominios(nome: string): Promise<string[]> {
    const config = configuracao();
    if (!config) throw new Error("A integração de domínios ainda não está configurada.");

    const nomeLimpo = nome.trim().toLowerCase();
    if (
      nomeLimpo.length < 2 ||
      nomeLimpo.length > 63 ||
      !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(nomeLimpo)
    ) {
      throw new Error("Nome inválido para sugerir domínios.");
    }

    const credencial = await token(config.baseUrl, config.username, config.password, config.ip, config.cacheKey);
    const resposta = await pedido<{ results?: ResultadoSugestao[] }>(
      `${config.baseUrl}/domains/suggest-name`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${credencial}` },
        body: JSON.stringify({
          language: "por",
          limit: 4,
          name: nomeLimpo,
          provider: "namestudio",
          sensitive: true,
          tlds: ["pt", "com"],
        }),
      },
    );

    const unicos = new Set<string>();
    for (const item of resposta.data?.results ?? []) {
      const dominio = normalizarSugestao(item);
      if (dominio) unicos.add(dominio);
      if (unicos.size >= 4) break;
    }

    return [...unicos];
  }

  async verificarDisponibilidade(dominios: string[]): Promise<DisponibilidadeDominio[]> {
    const config = configuracao();
    if (!config) throw new Error("A integração de domínios ainda não está configurada.");

    const credencial = await token(config.baseUrl, config.username, config.password, config.ip, config.cacheKey);
    const resposta = await pedido<ResultadoCheck[] | { results?: ResultadoCheck[] }>(
      `${config.baseUrl}/domains/check`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${credencial}` },
        body: JSON.stringify({
          domains: dominios.map((dominio) => {
            const [name, ...resto] = dominio.split(".");
            return { name, extension: resto.join(".") };
          }),
          with_price: true,
        }),
      },
    );

    const resultados = Array.isArray(resposta.data)
      ? resposta.data
      : resposta.data?.results ?? [];

    const normalizados = resultados.map(normalizarResultado).filter(
      (item): item is DisponibilidadeDominio => item !== null,
    );

    return Promise.all(normalizados.map(async (resultado) => {
      if (!resultado.disponivel) return resultado;

      try {
        const renovacao = await consultarPrecoRenovacao(config, credencial, resultado.dominio);
        return {
          ...resultado,
          ...(typeof renovacao.preco === "number" ? { precoRenovacao: renovacao.preco } : {}),
          ...(renovacao.moeda ? { moedaRenovacao: renovacao.moeda } : {}),
        };
      } catch (erro) {
        // A pesquisa de disponibilidade e o preço inicial continuam úteis.
        // Nunca inventamos um preço de renovação se o fornecedor não o confirmar.
        console.warn(
          "[dominios] preço de renovação indisponível:",
          resultado.dominio,
          erro instanceof Error ? erro.message : "erro desconhecido",
        );
        return resultado;
      }
    }));
  }
}

/**
 * Lê o estado do domínio no registo, incluindo nameservers e data renewal_date.
 * Nunca altera o domínio nem ativa/desativa a renovação automática.
 */
export async function consultarDetalhesDominioOpenprovider(
  idFornecedor: string | number,
): Promise<DetalhesDominioOpenprovider | null> {
  const config = configuracao();
  if (!config) throw new Error("A integração Openprovider ainda não está configurada.");

  const id = String(idFornecedor).trim();
  if (!/^[1-9]\d*$/.test(id)) {
    throw new Error("O identificador do domínio no fornecedor é inválido.");
  }

  const credencial = await token(config.baseUrl, config.username, config.password, config.ip, config.cacheKey);
  const url = new URL(`${config.baseUrl}/domains/${encodeURIComponent(id)}`);
  url.searchParams.set("with_verification_email", "true");

  try {
    const resposta = await pedido<{
      id?: number;
      domain?: { name?: string; extension?: string };
      status?: string;
      name_servers?: Array<{ name?: string; ip?: string; ip6?: string }>;
      owner_handle?: string;
      renewal_date?: string;
      expiration_date?: string;
      autorenew?: string;
      verification_email_status?: string;
    }>(url.toString(), {
      method: "GET",
      headers: { Authorization: `Bearer ${credencial}` },
    });

    const dominio = resposta.data;
    const extensao = dominio?.domain?.extension?.toLowerCase();
    if (
      !dominio ||
      dominio.id !== Number(id) ||
      !dominio.domain?.name ||
      (extensao !== "pt" && extensao !== "com") ||
      typeof dominio.status !== "string"
    ) {
      throw new Error("O Openprovider devolveu dados incompletos para este domínio.");
    }

    return {
      id: dominio.id,
      name: `${dominio.domain.name.toLowerCase()}.${extensao}`,
      extension: extensao,
      status: dominio.status.toUpperCase(),
      estadoSiteFacil: mapearEstadoDominioOpenprovider(dominio.status),
      nameServers: Array.isArray(dominio.name_servers)
        ? dominio.name_servers
            .filter((ns): ns is { name: string; ip?: string; ip6?: string } => typeof ns.name === "string" && ns.name.length > 0)
            .map((ns) => ({
              name: ns.name.toLowerCase(),
              ...(ns.ip ? { ip: ns.ip } : {}),
              ...(ns.ip6 ? { ip6: ns.ip6 } : {}),
            }))
        : [],
      ...(dominio.owner_handle ? { ownerHandle: dominio.owner_handle } : {}),
      ...(dominio.renewal_date ? { renewalDate: dominio.renewal_date } : {}),
      ...(dominio.expiration_date ? { expirationDate: dominio.expiration_date } : {}),
      ...(dominio.autorenew ? { autorenew: dominio.autorenew } : {}),
      ...(dominio.verification_email_status
        ? { verificationEmailStatus: dominio.verification_email_status }
        : {}),
    };
  } catch (erro) {
    if (erro instanceof ErroOpenprovider && erro.status === 404) return null;
    throw erro;
  }
}

/**
 * Consulta uma zona DNS alojada no Openprovider, incluindo os registos atuais.
 * É uma operação exclusivamente de leitura: nunca cria, altera ou elimina registos.
 * O resultado não prova, por si só, que os nameservers da zona estão delegados no registry.
 */
export async function consultarZonaDnsOpenprovider(valor: string): Promise<ZonaDnsOpenprovider | null> {
  const config = configuracao();
  if (!config) throw new Error("A integração Openprovider ainda não está configurada.");

  const dominio = valor.trim().toLowerCase().replace(/\.$/, "");
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:pt|com)$/.test(dominio)) {
    throw new Error("Domínio inválido. Só são suportados domínios principais .pt e .com.");
  }

  const credencial = await token(config.baseUrl, config.username, config.password, config.ip, config.cacheKey);
  const url = new URL(
    `${config.baseUrl}/dns/zones/${encodeURIComponent(dominio)}`,
  );
  url.searchParams.set("with_records", "true");

  try {
    const resposta = await pedido<ZonaDnsOpenprovider>(url.toString(), {
      method: "GET",
      headers: { Authorization: `Bearer ${credencial}` },
    });

    const zona = resposta.data;
    if (!zona || zona.name?.toLowerCase() !== dominio || !Number.isInteger(zona.id)) {
      throw new Error("O Openprovider devolveu uma zona DNS sem identificação válida.");
    }

    return {
      id: zona.id,
      name: zona.name,
      ...(zona.type ? { type: zona.type } : {}),
      ...(typeof zona.active !== "undefined" ? { active: zona.active } : {}),
      ...(typeof zona.is_deleted !== "undefined" ? { is_deleted: zona.is_deleted } : {}),
      records: Array.isArray(zona.records) ? zona.records : [],
    };
  } catch (erro) {
    if (erro instanceof ErroOpenprovider && erro.status === 404) return null;
    throw erro;
  }
}

export function fornecedorDominiosConfigurado() {
  return Boolean(process.env.OPENPROVIDER_USERNAME && process.env.OPENPROVIDER_PASSWORD);
}

export function fornecedorDominiosSandboxConfigurado() {
  try {
    return configuracao()?.baseUrl === "https://api.sandbox.openprovider.nl/v1beta";
  } catch {
    return false;
  }
}

export const fornecedorDominios: FornecedorDominios = new OpenproviderDomains();

/**
 * Cria ou recupera um customer handle exclusivamente na sandbox.
 * A reserva persistente impede POSTs concorrentes e qualquer repetição após submissão incerta.
 */
export async function criarCustomerTitularSandbox(
  dados: DadosTitularDominio,
  referenciaDominio: string,
  extensao: "pt" | "com",
  utilizadorId: string,
) {
  const reserva = await reclamarOperacaoCustomer(referenciaDominio, utilizadorId);

  if (reserva.estado === "confirmado") {
    if (reserva.fornecedor_handle) {
      return { handle: reserva.fornecedor_handle, recuperado: true };
    }
    throw new Error("A operação está marcada como confirmada, mas não tem um handle válido. É necessária reconciliação manual.");
  }

  if (!reserva.adquirido && (reserva.estado === "submetido" || reserva.estado === "reconciliacao")) {
    try {
      const resultado = await criarOuRecuperarCustomerOpenprovider(dados, referenciaDominio, extensao, {
        configuracao,
        token: (config) => token(config.baseUrl, config.username, config.password, config.ip, config.cacheKey),
        pedido,
        permitirCriacao: false,
      });
      const confirmado = await confirmarCustomer(referenciaDominio, reserva.token, resultado.handle);
      if (!confirmado) throw new Error("O titular foi localizado, mas não foi possível confirmar o estado local.");
      return { ...resultado, recuperado: true };
    } catch {
      await marcarCustomerEmReconciliacao(referenciaDominio, reserva.token).catch(() => false);
      throw new Error("A criação anterior ainda não pode ser confirmada. O SiteFácil continuará a reconciliar sem repetir o pedido ao fornecedor.");
    }
  }

  if (!reserva.adquirido) {
    throw new Error("Já existe uma operação de titular em preparação. Tente novamente dentro de instantes.");
  }

  let postSubmetido = false;
  try {
    const resultado = await criarOuRecuperarCustomerOpenprovider(dados, referenciaDominio, extensao, {
      configuracao,
      token: (config) => token(config.baseUrl, config.username, config.password, config.ip, config.cacheKey),
      pedido,
      permitirCriacao: true,
      antesDeCriar: async () => {
        const marcado = await marcarCustomerSubmetido(referenciaDominio, reserva.token);
        postSubmetido = marcado;
        return marcado;
      },
    });

    const confirmado = await confirmarCustomer(referenciaDominio, reserva.token, resultado.handle);
    if (!confirmado) {
      throw new Error("O titular foi criado, mas a confirmação local ficou pendente de reconciliação.");
    }
    return resultado;
  } catch (erro) {
    if (postSubmetido) {
      await marcarCustomerEmReconciliacao(referenciaDominio, reserva.token).catch(() => false);
    } else {
      await libertarCustomerNaoSubmetido(referenciaDominio, reserva.token).catch(() => false);
    }
    throw erro;
  }
}


// Registo de domínio estritamente em sandbox. Não está ligado a rotas, checkout ou cron.
export async function criarRegistoDominioSandbox(args: {
  dominioId: string;
  utilizadorId: string;
  dominio: string;
}) {
  const {
    reclamarOperacaoRegisto,
    marcarRegistoSubmetido,
    marcarRegistoEmReconciliacao,
    libertarRegistoNaoSubmetido,
    confirmarRegisto,
  } = await import("./domainRegistrationStorage");
  const {
    construirPayloadRegistoOpenprovider,
  } = await import("./openproviderRegistration");
  const { criarOuRecuperarRegistoOpenprovider } = await import("./openproviderDomainOrder");

  if (!fornecedorDominiosSandboxConfigurado()) {
    throw new Error("O registo de domínios só está disponível na sandbox Openprovider.");
  }

  const dominio = args.dominio.trim().toLowerCase();
  const partes = dominio.split(".");
  if (partes.length !== 2 || !["pt", "com"].includes(partes[1])) {
    throw new Error("Só são suportados domínios principais .pt e .com.");
  }

  const { data: registoLocal, error } = await sbAdmin()
    .from("dominios")
    .select("id, dominio, estado, fornecedor_contacto_id, fornecedor_dominio_id")
    .eq("id", args.dominioId)
    .eq("utilizador_id", args.utilizadorId)
    .maybeSingle();
  if (error || !registoLocal || registoLocal.dominio !== dominio) {
    throw new Error("O domínio não pertence à conta ou não corresponde ao pedido.");
  }

  // Repetição depois de uma confirmação já persistida devolve o mesmo resultado,
  // sem tentar reservar novamente nem contactar o fornecedor.
  if (registoLocal.fornecedor_dominio_id) {
    const { data: operacaoConfirmada, error: erroOperacao } = await sbAdmin()
      .from("dominios_operacoes_registo")
      .select("estado, fornecedor_dominio_id, fornecedor_status")
      .eq("dominio_id", args.dominioId)
      .maybeSingle();

    if (
      erroOperacao ||
      operacaoConfirmada?.estado !== "confirmado" ||
      operacaoConfirmada.fornecedor_dominio_id !== registoLocal.fornecedor_dominio_id ||
      !["ACT", "REQ"].includes(operacaoConfirmada.fornecedor_status ?? "")
    ) {
      throw new Error("O domínio já tem identificador no fornecedor, mas a operação não está confirmada de forma consistente. É necessária reconciliação.");
    }

    return {
      id: registoLocal.fornecedor_dominio_id,
      status: operacaoConfirmada.fornecedor_status,
      recuperado: true,
    };
  }

  if (registoLocal.estado !== "a_registar" || !registoLocal.fornecedor_contacto_id) {
    throw new Error("O domínio ainda não tem titular confirmado ou não está disponível para registo.");
  }

  const reserva = await reclamarOperacaoRegisto(args.dominioId, args.utilizadorId);
  if (reserva.estado === "confirmado") {
    if (!reserva.fornecedor_dominio_id || !reserva.fornecedor_status) {
      throw new Error("O registo está confirmado sem identificador/status. É necessária verificação manual.");
    }
    return {
      id: reserva.fornecedor_dominio_id,
      status: reserva.fornecedor_status,
      recuperado: true,
    };
  }

  const configAtual = configuracao();
  if (!configAtual || configAtual.baseUrl !== "https://api.sandbox.openprovider.nl/v1beta") {
    if (reserva.adquirido) await libertarRegistoNaoSubmetido(args.dominioId, reserva.token).catch(() => false);
    throw new Error("A sandbox Openprovider não está configurada.");
  }

  let postSubmetido = reserva.estado === "submetido" || reserva.estado === "reconciliacao";
  try {
    const payload = construirPayloadRegistoOpenprovider({
      dominio,
      titularHandle: registoLocal.fornecedor_contacto_id,
      referencia: args.dominioId,
      handleAdministrativo: process.env.OPENPROVIDER_PT_ADMIN_HANDLE,
      handleTecnico: process.env.OPENPROVIDER_PT_TECH_HANDLE,
    });
    const resultado = await criarOuRecuperarRegistoOpenprovider(payload, args.dominioId, {
      configuracao: () => ({ baseUrl: configAtual.baseUrl }),
      token: async () => token(configAtual.baseUrl, configAtual.username, configAtual.password, configAtual.ip, configAtual.cacheKey),
      pedido,
      permitirCriacao: reserva.adquirido,
      antesDeCriar: async () => {
        const marcado = await marcarRegistoSubmetido(args.dominioId, reserva.token);
        postSubmetido = marcado;
        return marcado;
      },
    });

    const confirmado = await confirmarRegisto(
      args.dominioId,
      reserva.token,
      String(resultado.registo.id),
      resultado.registo.status,
      resultado.registo.activation_date ?? null,
      resultado.registo.expiration_date ?? null,
    );
    if (!confirmado) throw new Error("O fornecedor confirmou o registo, mas a atualização local ficou pendente.");
    return {
      id: String(resultado.registo.id),
      status: resultado.registo.status,
      recuperado: resultado.recuperado,
    };
  } catch (erro) {
    if (postSubmetido) {
      await marcarRegistoEmReconciliacao(args.dominioId, reserva.token).catch(() => false);
    } else if (reserva.adquirido) {
      await libertarRegistoNaoSubmetido(args.dominioId, reserva.token).catch(() => false);
    }
    throw erro;
  }
}
