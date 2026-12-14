export type ExtensaoRegisto = "pt" | "com";

export type PayloadRegistoOpenprovider = {
  domain: { name: string; extension: ExtensaoRegisto };
  period: number;
  owner_handle: string;
  admin_handle: string;
  tech_handle: string;
  billing_handle: string;
  ns_group: "dns-openprovider";
  autorenew: "off";
  comments: string;
};

export type DadosRegistoOpenprovider = {
  id: number;
  status: "ACT" | "REQ";
  activation_date?: string;
  expiration_date?: string;
  renewal_date?: string;
};

function validarHandle(valor: string, campo: string) {
  const handle = valor.trim();
  if (!/^[A-Z0-9]+(?:-[A-Z0-9]+)+$/i.test(handle)) {
    throw new Error(`O handle Openprovider de ${campo} é inválido.`);
  }
  return handle;
}

export function construirPayloadRegistoOpenprovider(args: {
  dominio: string;
  titularHandle: string;
  referencia: string;
  handleAdministrativo?: string;
  handleTecnico?: string;
}): PayloadRegistoOpenprovider {
  const dominio = args.dominio.trim().toLowerCase();
  const partes = dominio.split(".");
  if (
    partes.length !== 2 ||
    !["pt", "com"].includes(partes[1]) ||
    partes[0].length < 2 ||
    partes[0].length > 63 ||
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(partes[0])
  ) {
    throw new Error("Só são suportados domínios principais válidos .pt e .com.");
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(args.referencia)) {
    throw new Error("A referência de idempotência do domínio é inválida.");
  }

  const titular = validarHandle(args.titularHandle, "titular");
  // O registry .PT exige Openprovider como contacto administrativo e técnico.
  // Nunca reutilizar automaticamente o handle do cliente nestes campos.
  const administrativo = partes[1] === "pt"
    ? validarHandle(args.handleAdministrativo ?? "", "administrativo .pt")
    : titular;
  const tecnico = partes[1] === "pt"
    ? validarHandle(args.handleTecnico ?? "", "técnico .pt")
    : titular;

  return {
    domain: { name: partes[0], extension: partes[1] as ExtensaoRegisto },
    period: 1,
    owner_handle: titular,
    admin_handle: administrativo,
    tech_handle: tecnico,
    billing_handle: titular,
    ns_group: "dns-openprovider",
    autorenew: "off",
    comments: "sitefacil-domain-registration:" + args.referencia,
  };
}

export function normalizarRespostaRegistoOpenprovider(
  data: Record<string, unknown> | undefined,
): DadosRegistoOpenprovider {
  const id = data?.id;
  const status = typeof data?.status === "string" ? data.status.toUpperCase() : "";
  if (
    typeof id !== "number" ||
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    (status !== "ACT" && status !== "REQ")
  ) {
    throw new Error("A resposta do fornecedor não confirma um registo válido.");
  }

  const dataOpcional = (valor: unknown) =>
    typeof valor === "string" && !Number.isNaN(Date.parse(valor)) ? valor : undefined;

  return {
    id,
    status,
    ...(dataOpcional(data?.activation_date) ? { activation_date: dataOpcional(data?.activation_date) } : {}),
    ...(dataOpcional(data?.expiration_date) ? { expiration_date: dataOpcional(data?.expiration_date) } : {}),
    ...(dataOpcional(data?.renewal_date) ? { renewal_date: dataOpcional(data?.renewal_date) } : {}),
  };
}
