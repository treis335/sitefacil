import type { DisponibilidadeDominio, FornecedorDominios } from "./types";

type OpenproviderEnvelope<T> = {
  code?: number;
  desc?: string;
  data?: T;
};

type TokenData = { token?: string; expires_at?: string };
type ResultadoCheck = {
  domain?: { name?: string; extension?: string };
  name?: string;
  extension?: string;
  status?: string;
  reason?: string;
  price?: { price?: number; currency?: string };
  create_price?: { price?: number; currency?: string };
  price_info?: { price?: number; currency?: string };
};

let tokenCache: { token: string; expiraEm: number; baseUrl: string } | null = null;

function configuracao() {
  const username = process.env.OPENPROVIDER_USERNAME;
  const password = process.env.OPENPROVIDER_PASSWORD;
  if (!username || !password) return null;

  const modo = process.env.OPENPROVIDER_MODE === "sandbox" ? "sandbox" : "production";
  const baseUrl = (process.env.OPENPROVIDER_API_URL
    ?? (modo === "sandbox"
      ? "https://api.sandbox.openprovider.nl/v1beta"
      : "https://api.openprovider.eu/v1")).replace(/\/$/, "");

  return { username, password, baseUrl };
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
    throw new Error(detalhe || `Openprovider respondeu com estado ${response.status}.`);
  }
  return body;
}

async function token(baseUrl: string, username: string, password: string) {
  if (tokenCache && tokenCache.baseUrl === baseUrl && tokenCache.expiraEm > Date.now() + 60_000) {
    return tokenCache.token;
  }

  const resposta = await pedido<TokenData>(`${baseUrl}/auth/login`, {
    method: "POST",
    body: JSON.stringify({ username, password, ip: process.env.OPENPROVIDER_API_IP ?? "0.0.0.0" }),
  });
  const valor = resposta.data?.token;
  if (!valor) throw new Error("O fornecedor não devolveu um token de acesso.");

  // O token documentado tem validade limitada. Renovamos antecipadamente e sem persistir credenciais.
  tokenCache = { token: valor, baseUrl, expiraEm: Date.now() + 40 * 60 * 60 * 1000 };
  return valor;
}

function normalizarResultado(item: ResultadoCheck): DisponibilidadeDominio | null {
  const nome = item.domain?.name ?? item.name;
  const extensao = item.domain?.extension ?? item.extension;
  if (!nome || !extensao) return null;

  const status = (item.status ?? "").toUpperCase();
  const preco = item.price?.price ?? item.create_price?.price ?? item.price_info?.price;
  const moeda = item.price?.currency ?? item.create_price?.currency ?? item.price_info?.currency;

  return {
    dominio: `${nome}.${extensao.replace(/^\./, "")}`,
    disponivel: ["FREE", "AVAILABLE"].includes(status),
    ...(typeof preco === "number" ? { preco } : {}),
    ...(typeof moeda === "string" ? { moeda } : {}),
  };
}

export class OpenproviderDomains implements FornecedorDominios {
  async verificarDisponibilidade(dominios: string[]): Promise<DisponibilidadeDominio[]> {
    const config = configuracao();
    if (!config) throw new Error("A integração de domínios ainda não está configurada.");

    const credencial = await token(config.baseUrl, config.username, config.password);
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

    return resultados.map(normalizarResultado).filter(
      (item): item is DisponibilidadeDominio => item !== null,
    );
  }
}

export function fornecedorDominiosConfigurado() {
  return Boolean(process.env.OPENPROVIDER_USERNAME && process.env.OPENPROVIDER_PASSWORD);
}

export const fornecedorDominios: FornecedorDominios = new OpenproviderDomains();
