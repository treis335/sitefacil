import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export type DadosTitularDominio = {
  tipoTitular: "pessoa_singular" | "empresa";
  nomeProprio: string;
  apelido: string;
  nomeEmpresa?: string;
  identificadorFiscal?: string;
  email: string;
  telefone: {
    indicativoPais: string;
    indicativoArea: string;
    numero: string;
  };
  morada: {
    rua: string;
    numero: string;
    codigoPostal: string;
    localidade: string;
    regiao?: string;
    pais: string;
  };
};

const VERSAO_CIFRAGEM = "v1";
const TAMANHO_IV = 12;
const TAMANHO_CHAVE = 32;

function obterChave(): Buffer {
  const configurada = process.env.DOMINIOS_DADOS_TITULAR_KEY?.trim();
  if (!configurada) throw new Error("Falta configurar DOMINIOS_DADOS_TITULAR_KEY no servidor.");

  const chave = Buffer.from(configurada, "base64");
  if (
    chave.length !== TAMANHO_CHAVE ||
    chave.toString("base64").replace(/=+$/, "") !== configurada.replace(/=+$/, "")
  ) {
    throw new Error("DOMINIOS_DADOS_TITULAR_KEY deve conter uma chave Base64 de 32 bytes.");
  }

  return chave;
}

function validarDados(value: unknown): DadosTitularDominio {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Dados do titular inválidos.");
  }

  const d = value as Record<string, unknown>;
  const t = d.telefone as Record<string, unknown> | undefined;
  const m = d.morada as Record<string, unknown> | undefined;

  const texto = (v: unknown, nome: string, max = 180, obrigatorio = true) => {
    if (typeof v !== "string") {
      if (!obrigatorio && (v === undefined || v === null)) return undefined;
      throw new Error(`Campo inválido: ${nome}.`);
    }
    const s = v.trim();
    if ((obrigatorio && !s) || s.length > max) throw new Error(`Campo inválido: ${nome}.`);
    return s || undefined;
  };

  if (d.tipoTitular !== "pessoa_singular" && d.tipoTitular !== "empresa") {
    throw new Error("Tipo de titular inválido.");
  }
  if (!t || !m) throw new Error("Dados de contacto incompletos.");

  const nomeProprio = texto(d.nomeProprio, "nome próprio", 100)!;
  const apelido = texto(d.apelido, "apelido", 100)!;
  const nomeEmpresa = texto(d.nomeEmpresa, "empresa", 180, d.tipoTitular === "empresa");
  const identificadorFiscal = texto(d.identificadorFiscal, "NIF/VAT", 40, false);
  const email = texto(d.email, "email", 254)!;
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) {
    throw new Error("Endereço de email inválido.");
  }

  const indicativoPais = texto(t.indicativoPais, "indicativo do país", 6)!;
  const indicativoArea = texto(t.indicativoArea, "indicativo de área", 8)!;
  const numero = texto(t.numero, "telefone", 24)!;
  const rua = texto(m.rua, "rua", 160)!;
  const numeroPorta = texto(m.numero, "número de porta", 30)!;
  const codigoPostal = texto(m.codigoPostal, "código postal", 24)!;
  const localidade = texto(m.localidade, "localidade", 100)!;
  const regiao = texto(m.regiao, "região", 100, false);
  const pais = texto(m.pais, "país", 2)!.toUpperCase();

  if (!/^\+[1-9]\d{0,3}$/.test(indicativoPais) || !/^[A-Z]{2}$/.test(pais)) {
    throw new Error("Indicativo telefónico ou país inválido.");
  }

  return {
    tipoTitular: d.tipoTitular,
    nomeProprio,
    apelido,
    ...(nomeEmpresa ? { nomeEmpresa } : {}),
    ...(identificadorFiscal ? { identificadorFiscal } : {}),
    email,
    telefone: { indicativoPais, indicativoArea, numero },
    morada: { rua, numero: numeroPorta, codigoPostal, localidade, ...(regiao ? { regiao } : {}), pais },
  };
}

/**
 * Cifra os dados estritamente necessários para criar o contacto do titular no fornecedor.
 * AES-256-GCM garante confidencialidade e deteção de alterações. Nunca registar o conteúdo em logs.
 */
export function cifrarDadosTitular(dados: DadosTitularDominio): string {
  const chave = obterChave();
  const iv = randomBytes(TAMANHO_IV);
  const cifra = createCipheriv("aes-256-gcm", chave, iv);
  const payload = Buffer.from(JSON.stringify(validarDados(dados)), "utf8");
  const cifrado = Buffer.concat([cifra.update(payload), cifra.final()]);
  const tag = cifra.getAuthTag();

  return [
    VERSAO_CIFRAGEM,
    iv.toString("base64url"),
    tag.toString("base64url"),
    cifrado.toString("base64url"),
  ].join(".");
}

/** Decifra apenas no servidor, quando o webhook confirmado precisa de criar o contacto do titular. */
export function decifrarDadosTitular(valor: string): DadosTitularDominio {
  const chave = obterChave();
  const partes = valor.split(".");
  if (partes.length !== 4 || partes[0] !== VERSAO_CIFRAGEM) {
    throw new Error("Dados temporários do titular inválidos ou numa versão não suportada.");
  }

  try {
    const iv = Buffer.from(partes[1], "base64url");
    const tag = Buffer.from(partes[2], "base64url");
    const cifrado = Buffer.from(partes[3], "base64url");
    if (iv.length !== TAMANHO_IV || tag.length !== 16 || cifrado.length === 0) {
      throw new Error("Formato de dados cifrados inválido.");
    }

    const decifra = createDecipheriv("aes-256-gcm", chave, iv);
    decifra.setAuthTag(tag);
    const payload = Buffer.concat([decifra.update(cifrado), decifra.final()]);
    return validarDados(JSON.parse(payload.toString("utf8")));
  } catch {
    throw new Error("Não foi possível validar os dados cifrados do titular.");
  }
}


export function dadosTitularCifragemConfigurada(): boolean {
  try {
    obterChave();
    return true;
  } catch {
    return false;
  }
}
