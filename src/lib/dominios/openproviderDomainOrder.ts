import type {
  PayloadRegistoOpenprovider,
  DadosRegistoOpenprovider,
} from "./openproviderRegistration";

type Envelope<T> = { code?: number; desc?: string; data?: T };
type Config = { baseUrl: string };
type Pedido = <T>(url: string, init: RequestInit) => Promise<Envelope<T>>;

type ResultadoLista = {
  id?: number;
  status?: string;
  comments?: string;
  activation_date?: string;
  active_date?: string;
  expiration_date?: string;
  expired_at?: string;
  renewal_date?: string;
};

function validarReferencia(referencia: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(referencia)) {
    throw new Error("A referência de idempotência do registo é inválida.");
  }
}

function normalizar(item: ResultadoLista | undefined): DadosRegistoOpenprovider | null {
  if (!item || typeof item.id !== "number" || !Number.isSafeInteger(item.id) || item.id <= 0) return null;
  const status = typeof item.status === "string" ? item.status.toUpperCase() : "";
  if (status !== "ACT" && status !== "REQ") return null;
  const data = (v: unknown) =>
    typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : undefined;
  return {
    id: item.id,
    status,
    ...(data(item.activation_date ?? item.active_date) ? { activation_date: data(item.activation_date ?? item.active_date) } : {}),
    ...(data(item.expiration_date ?? item.expired_at) ? { expiration_date: data(item.expiration_date ?? item.expired_at) } : {}),
    ...(data(item.renewal_date) ? { renewal_date: data(item.renewal_date) } : {}),
  };
}

/**
 * Regista ou recupera um domínio na sandbox. Uma operação já submetida nunca
 * volta a executar POST: apenas procura a referência técnica no portefólio.
 */
export async function criarOuRecuperarRegistoOpenprovider(
  payload: PayloadRegistoOpenprovider,
  referencia: string,
  dependencias: {
    configuracao: () => Config | null;
    token: (config: Config) => Promise<string>;
    pedido: Pedido;
    permitirCriacao?: boolean;
    antesDeCriar?: () => Promise<boolean>;
  },
): Promise<{ registo: DadosRegistoOpenprovider; recuperado: boolean }> {
  validarReferencia(referencia);
  const config = dependencias.configuracao();
  if (!config || config.baseUrl !== "https://api.sandbox.openprovider.nl/v1beta") {
    throw new Error("O registo de domínios só está disponível na sandbox Openprovider.");
  }

  const marcador = "sitefacil-domain-registration:" + referencia;
  if (payload.comments !== marcador) {
    throw new Error("A referência do payload não corresponde à operação reservada.");
  }

  const credencial = await dependencias.token(config);

  const procurar = async () => {
    const url = new URL(config.baseUrl + "/domains");
    url.searchParams.set("comment_pattern", marcador);
    url.searchParams.set("limit", "10");
    const resposta = await dependencias.pedido<{ results?: ResultadoLista[] }>(url.toString(), {
      method: "GET",
      headers: { Authorization: "Bearer " + credencial },
    });
    const encontrados = (resposta.data?.results ?? []).filter((item) => item.comments === marcador);
    if (encontrados.length > 1) {
      throw new Error("Foram encontrados vários registos para a mesma referência. É necessária verificação manual.");
    }
    if (!encontrados[0]) return null;
    const registo = normalizar(encontrados[0]);
    if (!registo) {
      throw new Error("Foi encontrado um registo com estado não confirmado. É necessária reconciliação manual.");
    }
    return registo;
  };

  const existente = await procurar();
  if (existente) return { registo: existente, recuperado: true };

  if (dependencias.permitirCriacao === false) {
    throw new Error("O registo anterior ainda não foi localizado. A operação permanece em reconciliação e não será repetido o POST.");
  }

  if (dependencias.antesDeCriar && !(await dependencias.antesDeCriar())) {
    throw new Error("A reserva da operação expirou. O pedido ao fornecedor não foi enviado.");
  }

  try {
    const resposta = await dependencias.pedido<ResultadoLista>(config.baseUrl + "/domains", {
      method: "POST",
      headers: { Authorization: "Bearer " + credencial },
      body: JSON.stringify(payload),
    });
    const registo = normalizar(resposta.data);
    if (registo) return { registo, recuperado: false };
  } catch {
    // O pedido pode ter sido aceite apesar de timeout ou erro de transporte.
  }

  const recuperado = await procurar();
  if (recuperado) return { registo: recuperado, recuperado: true };

  throw new Error("Não foi possível confirmar o registo. A operação ficou pendente de reconciliação; não repetir o pedido.");
}
