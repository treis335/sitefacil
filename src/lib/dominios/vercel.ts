type ConfiguracaoVercel = {
  token: string;
  projeto: string;
  equipa: string | null;
};

export type DesafioVerificacaoVercel = {
  type: string;
  domain?: string;
  value: string;
  reason?: string;
};

export type DominioProjetoVercel = {
  name: string;
  verified: boolean;
  projectId?: string;
  verification?: DesafioVerificacaoVercel[];
};

export type RecomendacaoDnsVercel = {
  rank: string;
  value: string | string[];
};

export type ConfiguracaoDnsVercel = {
  acceptedChallenges: string[];
  configuredBy: "A" | "CNAME" | "http" | "dns-01" | null;
  recommendedCNAME: RecomendacaoDnsVercel[];
  recommendedIPv4: RecomendacaoDnsVercel[];
  misconfigured: boolean | "true" | "false";
};

type RespostaErroVercel = {
  error?: {
    code?: string;
    message?: string;
  };
};

export class ErroVercelDominios extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = "ErroVercelDominios";
  }
}

function configuracao(): ConfiguracaoVercel | null {
  const token = process.env.VERCEL_TOKEN?.trim();
  const projeto = process.env.VERCEL_PROJECT_ID?.trim();
  const equipa = process.env.VERCEL_TEAM_ID?.trim();

  if (!token || !projeto) return null;
  return { token, projeto, equipa: equipa || null };
}

export function vercelDominiosConfigurado() {
  return configuracao() !== null;
}

function validarDominio(valor: string) {
  const dominio = valor.trim().toLowerCase().replace(/\.$/, "");
  const partes = dominio.split(".");
  if (
    dominio.length > 253 ||
    partes.length !== 2 ||
    !["pt", "com"].includes(partes[1]) ||
    !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(partes[0])
  ) {
    throw new Error("Domínio inválido. Só são suportados domínios principais .pt e .com.");
  }
  return dominio;
}

function urlProjeto(config: ConfiguracaoVercel, caminho: string) {
  const url = new URL(caminho, "https://api.vercel.com");
  if (config.equipa) url.searchParams.set("teamId", config.equipa);
  return url.toString();
}

async function pedidoVercel<T>(
  config: ConfiguracaoVercel,
  caminho: string,
  metodo: "GET" | "POST",
  corpo?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(urlProjeto(config, caminho), {
    method: metodo,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    ...(corpo ? { body: JSON.stringify(corpo) } : {}),
  });

  const dados = await response.json().catch(() => null) as (T & RespostaErroVercel) | null;
  if (!response.ok || !dados) {
    const mensagem = dados && "error" in dados && dados.error?.message
      ? dados.error.message
      : `A Vercel respondeu com o estado ${response.status}.`;
    const codigo = dados && "error" in dados ? dados.error?.code : undefined;
    throw new ErroVercelDominios(mensagem, response.status, codigo);
  }

  return dados;
}

function caminhoDominio(config: ConfiguracaoVercel, dominio: string) {
  const projeto = encodeURIComponent(config.projeto);
  const nome = encodeURIComponent(dominio);
  return `/v9/projects/${projeto}/domains/${nome}`;
}

export async function consultarDominioNoProjeto(valor: string): Promise<DominioProjetoVercel | null> {
  const config = configuracao();
  if (!config) throw new Error("A integração Vercel ainda não está configurada.");

  const dominio = validarDominio(valor);
  try {
    return await pedidoVercel<DominioProjetoVercel>(config, caminhoDominio(config, dominio), "GET");
  } catch (erro) {
    if (erro instanceof ErroVercelDominios && erro.status === 404) return null;
    throw erro;
  }
}

/**
 * Associa o domínio ao projeto de forma idempotente.
 * Um conflito nunca é tratado como sucesso sem confirmar primeiro a associação no projeto.
 */
export async function garantirDominioNoProjeto(valor: string): Promise<DominioProjetoVercel> {
  const config = configuracao();
  if (!config) throw new Error("A integração Vercel ainda não está configurada.");

  const dominio = validarDominio(valor);
  const existente = await consultarDominioNoProjeto(dominio);
  if (existente) return existente;

  try {
    await pedidoVercel<DominioProjetoVercel>(
      config,
      `/v10/projects/${encodeURIComponent(config.projeto)}/domains`,
      "POST",
      { name: dominio },
    );
  } catch (erro) {
    // A API pode responder 409 se o domínio já estiver associado.
    // Só continuamos se a leitura confirmar que pertence a este projeto.
    if (!(erro instanceof ErroVercelDominios) || erro.status !== 409) throw erro;
    const confirmado = await consultarDominioNoProjeto(dominio);
    if (!confirmado) throw erro;
    return confirmado;
  }

  const associado = await consultarDominioNoProjeto(dominio);
  if (!associado) throw new Error("A Vercel não confirmou a associação do domínio ao projeto.");
  return associado;
}

/**
 * Lê os registos DNS recomendados pela Vercel para este domínio e confirma
 * se a configuração atual permite emitir o certificado TLS.
 * Não altera DNS nem assume valores fixos de A/CNAME.
 */
export async function consultarConfiguracaoDns(valor: string): Promise<ConfiguracaoDnsVercel> {
  const config = configuracao();
  if (!config) throw new Error("A integração Vercel ainda não está configurada.");

  const dominio = validarDominio(valor);
  const caminho = new URL(
    `/v6/domains/${encodeURIComponent(dominio)}/config`,
    "https://api.vercel.com",
  );
  caminho.searchParams.set("projectIdOrName", config.projeto);
  caminho.searchParams.set("strict", "true");

  return pedidoVercel<ConfiguracaoDnsVercel>(
    config,
    caminho.pathname + caminho.search,
    "GET",
  );
}

export async function verificarDominioNoProjeto(valor: string): Promise<DominioProjetoVercel> {
  const config = configuracao();
  if (!config) throw new Error("A integração Vercel ainda não está configurada.");

  const dominio = validarDominio(valor);
  const existente = await consultarDominioNoProjeto(dominio);
  if (!existente) throw new Error("O domínio ainda não está associado ao projeto Vercel.");

  await pedidoVercel<DominioProjetoVercel>(
    config,
    `${caminhoDominio(config, dominio)}/verify`,
    "POST",
  );

  const atualizado = await consultarDominioNoProjeto(dominio);
  if (!atualizado) throw new Error("A Vercel deixou de devolver o domínio após a verificação.");
  return atualizado;
}
