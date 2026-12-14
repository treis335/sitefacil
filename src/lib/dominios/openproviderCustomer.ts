import type { DadosTitularDominio } from "./dadosTitular";

type Envelope<T> = { code?: number; desc?: string; data?: T };
type Config = { baseUrl: string; username: string; password: string; ip: string; cacheKey: string };
type TokenProvider = (config: Config) => Promise<string>;
type Pedido = <T>(url: string, init: RequestInit) => Promise<Envelope<T>>;
type CampoAdicional = { name?: string; required?: boolean };
type ResultadoCliente = { handle?: string; comments?: string };

type PayloadCliente = {
  address: { street: string; number: string; zipcode: string; city: string; country: string; state?: string };
  name: { first_name: string; last_name: string; full_name: string; initials: string };
  phone: { country_code: string; area_code: string; subscriber_number: string };
  email: string;
  comments: string;
  company_name?: string;
  vat?: string;
  additional_data?: Record<string, string>;
};

function validarReferencia(referencia: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(referencia)) {
    throw new Error("A referência de idempotência do domínio é inválida.");
  }
}

function iniciais(nome: string, apelido: string) {
  return [nome, apelido]
    .map((parte) => parte.trim().split(/\s+/).filter(Boolean)[0]?.[0] ?? "")
    .join(" ")
    .toUpperCase();
}

export function construirPayloadClienteOpenprovider(
  dados: DadosTitularDominio,
  referencia: string,
  extensao: "pt" | "com",
): PayloadCliente {
  validarReferencia(referencia);
  const nomeCompleto = [dados.nomeProprio, dados.apelido].filter(Boolean).join(" ").trim();

  return {
    address: {
      street: dados.morada.rua,
      number: dados.morada.numero,
      zipcode: dados.morada.codigoPostal,
      city: dados.morada.localidade,
      country: dados.morada.pais,
      ...(dados.morada.regiao ? { state: dados.morada.regiao } : {}),
    },
    name: {
      first_name: dados.nomeProprio,
      last_name: dados.apelido,
      full_name: nomeCompleto,
      initials: iniciais(dados.nomeProprio, dados.apelido),
    },
    phone: {
      country_code: dados.telefone.indicativoPais,
      area_code: dados.telefone.indicativoArea,
      subscriber_number: dados.telefone.numero,
    },
    email: dados.email,
    comments: "sitefacil-domain:" + referencia,
    ...(dados.tipoTitular === "empresa" && dados.nomeEmpresa ? { company_name: dados.nomeEmpresa } : {}),
    ...(dados.tipoTitular === "empresa" && dados.identificadorFiscal ? { vat: dados.identificadorFiscal } : {}),
    ...(extensao === "pt" && dados.identificadorFiscal
      ? { additional_data: { cif_nif_number: dados.identificadorFiscal } }
      : {}),
  };
}

function extrairHandle(resultado: ResultadoCliente | undefined): string | null {
  const handle = resultado?.handle?.trim();
  return handle && /^[A-Z0-9]+(?:-[A-Z0-9]+)+$/i.test(handle) ? handle : null;
}

/**
 * Cria/reutiliza o customer handle Openprovider associado a um domínio.
 * Exclusivo de sandbox. A referência técnica é guardada em comments e pesquisável,
 * permitindo recuperar uma criação cujo pedido tenha terminado em timeout.
 */
export async function criarOuRecuperarCustomerOpenprovider(
  dados: DadosTitularDominio,
  referenciaDominio: string,
  extensao: "pt" | "com",
  dependencias: {
    configuracao: () => Config | null;
    token: TokenProvider;
    pedido: Pedido;
    permitirCriacao?: boolean;
    antesDeCriar?: () => Promise<boolean>;
  },
): Promise<{ handle: string; recuperado: boolean }> {
  validarReferencia(referenciaDominio);
  const config = dependencias.configuracao();
  if (!config) throw new Error("A integração Openprovider ainda não está configurada.");
  if (config.baseUrl !== "https://api.sandbox.openprovider.nl/v1beta") {
    throw new Error("A criação de titulares só está disponível na sandbox Openprovider.");
  }

  const credencial = await dependencias.token(config);
  const marcador = "sitefacil-domain:" + referenciaDominio;

  const procurar = async () => {
    const url = new URL(config.baseUrl + "/customers");
    url.searchParams.set("comment_pattern", marcador);
    url.searchParams.set("limit", "10");
    const resposta = await dependencias.pedido<{ results?: ResultadoCliente[] }>(url.toString(), {
      method: "GET",
      headers: { Authorization: "Bearer " + credencial },
    });
    const encontrados = (resposta.data?.results ?? []).filter((item) => item.comments === marcador);
    if (encontrados.length > 1) {
      throw new Error("Foram encontrados vários titulares para a mesma referência. É necessária verificação manual.");
    }
    if (!encontrados[0]) return null;

    const handle = extrairHandle(encontrados[0]);
    if (!handle) {
      throw new Error("Foi encontrado um titular com a referência correta, mas sem handle válido. É necessária reconciliação manual.");
    }
    return handle;
  };

  const existente = await procurar();
  if (existente) return { handle: existente, recuperado: true };

  if (dependencias.permitirCriacao === false) {
    throw new Error("O titular ainda não foi localizado no fornecedor. A operação permanece em reconciliação e não será repetido qualquer registo.");
  }

  if (extensao === "pt") {
    const url = new URL(config.baseUrl + "/domains/additional-data/customers");
    url.searchParams.set("domain.extension", "pt");
    const resposta = await dependencias.pedido<CampoAdicional[]>(url.toString(), {
      method: "GET",
      headers: { Authorization: "Bearer " + credencial },
    });
    const suportados = new Set(["cif_nif_number", "vat"]);
    const desconhecidos = (resposta.data ?? []).filter(
      (campo) => campo.required === true && (!campo.name || !suportados.has(campo.name)),
    );
    if (desconhecidos.length) {
      throw new Error("A Openprovider exige dados adicionais .pt ainda não suportados. O titular não foi enviado.");
    }
    if (!dados.identificadorFiscal) {
      throw new Error("O NIF/VAT é obrigatório para registar domínios .pt.");
    }
  }

  const payload = construirPayloadClienteOpenprovider(dados, referenciaDominio, extensao);
  if (dependencias.antesDeCriar && !(await dependencias.antesDeCriar())) {
    throw new Error("A reserva da operação expirou. O pedido ao fornecedor não foi enviado.");
  }

  try {
    const resposta = await dependencias.pedido<{ handle?: string }>(config.baseUrl + "/customers", {
      method: "POST",
      headers: { Authorization: "Bearer " + credencial },
      body: JSON.stringify(payload),
    });
    const handle = resposta.data?.handle;
    if (typeof handle === "string" && /^[A-Z0-9]+(?:-[A-Z0-9]+)+$/i.test(handle)) {
      return { handle, recuperado: false };
    }
  } catch {
    // O pedido pode ter sido aceite remotamente apesar de um timeout/erro de transporte.
    // A recuperação abaixo evita repetir cegamente o POST.
  }

  const recuperado = await procurar();
  if (recuperado) return { handle: recuperado, recuperado: true };

  throw new Error("Não foi possível confirmar a criação do titular. O pedido ficou pendente de reconciliação; não repetir manualmente.");
}
