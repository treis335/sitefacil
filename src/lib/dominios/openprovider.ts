import { createHash } from "node:crypto";
import type { DisponibilidadeDominio, FornecedorDominios } from "./types";

type OpenproviderEnvelope<T> = {
  code?: number;
  desc?: string;
  data?: T;
};

type TokenData = { token?: string; expires_at?: string };
type ResultadoCheck = {
  domain?: string;
  status?: string;
  reason?: string;
  price?: {
    reseller?: { price?: number; currency?: string };
    product?: { price?: number; currency?: string };
  };
};

let tokenCache: { token: string; expiraEm: number; cacheKey: string } | null = null;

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
    : "https://api.openprovider.eu/v1";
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
    throw new Error(detalhe || `Openprovider respondeu com estado ${response.status}.`);
  }
  return body;
}

async function token(baseUrl: string, username: string, password: string, ip: string, cacheKey: string) {
  if (tokenCache && tokenCache.cacheKey === cacheKey && tokenCache.expiraEm > Date.now() + 60_000) {
    return tokenCache.token;
  }

  const resposta = await pedido<TokenData>(`${baseUrl}/auth/login`, {
    method: "POST",
    body: JSON.stringify({ username, password, ip }),
  });
  const valor = resposta.data?.token;
  if (!valor) throw new Error("O fornecedor não devolveu um token de acesso.");

  // O token documentado tem validade limitada. Renovamos antecipadamente e sem persistir credenciais.
  tokenCache = { token: valor, cacheKey, expiraEm: Date.now() + 40 * 60 * 60 * 1000 };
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
    ...(typeof preco === "number" ? { preco } : {}),
    ...(typeof moeda === "string" ? { moeda } : {}),
  };
}

export class OpenproviderDomains implements FornecedorDominios {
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

    return resultados.map(normalizarResultado).filter(
      (item): item is DisponibilidadeDominio => item !== null,
    );
  }
}

export function fornecedorDominiosConfigurado() {
  return Boolean(process.env.OPENPROVIDER_USERNAME && process.env.OPENPROVIDER_PASSWORD);
}

export const fornecedorDominios: FornecedorDominios = new OpenproviderDomains();
