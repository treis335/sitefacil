import type { ConfiguracaoDnsVercel } from "./vercel";
import type { ZonaDnsOpenprovider } from "./openprovider";

export type EstadoPlaneamentoDns =
  | "ja_configurado"
  | "adicionar"
  | "conflito"
  | "sem_recomendacao"
  | "zona_indisponivel";

export type RegistoPlaneadoDns = {
  hostname: "@" | "www";
  tipo: "A" | "CNAME";
  valor: string;
  estado: EstadoPlaneamentoDns;
  motivo?: string;
};

export type HostPlaneadoDns = {
  hostname: "@" | "www";
  verificacaoVercel: "verificado" | "pendente" | "desconhecido";
  registos: RegistoPlaneadoDns[];
  pronto: boolean;
};

export type PlanoDnsVercel = {
  dominio: string;
  zona: "ativa" | "inativa" | "inexistente";
  pronto: boolean;
  hosts: [HostPlaneadoDns, HostPlaneadoDns];
};

const TIPOS_WEB = new Set(["A", "AAAA", "ALIAS", "ANAME", "CNAME"]);

function estadoVerificacao(valor: boolean | "true" | "false" | undefined): HostPlaneadoDns["verificacaoVercel"] {
  if (valor === false || valor === "false") return "verificado";
  if (valor === true || valor === "true") return "pendente";
  return "desconhecido";
}

function valoresRecomendados(items: ConfiguracaoDnsVercel["recommendedIPv4"]): string[] {
  return [...new Set((items ?? []).flatMap((item) => {
    const raw = Array.isArray(item.value) ? item.value : [item.value];
    return raw
      .filter((value): value is string => typeof value === "string")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
  }))];
}

function hostnameDoRegisto(nome: string | undefined, dominio: string): "@" | "www" | null {
  const valor = (nome ?? "").trim().toLowerCase().replace(/\.$/, "");
  if (!valor || valor === "@" || valor === dominio) return "@";
  if (valor === "www" || valor === `www.${dominio}`) return "www";
  return null;
}

function avaliarHost(
  hostname: "@" | "www",
  dominio: string,
  zona: ZonaDnsOpenprovider,
  configuracao: ConfiguracaoDnsVercel,
): HostPlaneadoDns {
  const tipoEsperado = hostname === "@" ? "A" : "CNAME";
  const valores = hostname === "@"
    ? valoresRecomendados(configuracao.recommendedIPv4)
    : valoresRecomendados(configuracao.recommendedCNAME);

  const verificacao = estadoVerificacao(configuracao.misconfigured);
  if (valores.length === 0) {
    return {
      hostname,
      verificacaoVercel: verificacao,
      registos: [{
        hostname,
        tipo: tipoEsperado,
        valor: "",
        estado: "sem_recomendacao",
        motivo: "A Vercel não devolveu um destino DNS recomendado para este host.",
      }],
      pronto: false,
    };
  }

  const atuais = (zona.records ?? []).filter((registo) => {
    if (hostnameDoRegisto(registo.name, dominio) !== hostname) return false;
    const tipo = (registo.type ?? "").toUpperCase();
    // Um CNAME em www não pode coexistir com TXT, MX, CAA ou qualquer outro tipo.
    // No domínio raiz, A pode coexistir com MX/TXT/CAA, por isso só avaliamos tipos web.
    return hostname === "@" ? TIPOS_WEB.has(tipo) : tipo !== "NS" && tipo !== "SOA";
  });

  const conflitantes = atuais.filter((registo) => {
    const tipo = (registo.type ?? "").toUpperCase();
    const valor = (registo.value ?? "").trim().toLowerCase();
    return tipo !== tipoEsperado || !valores.includes(valor);
  });

  if (conflitantes.length > 0) {
    return {
      hostname,
      verificacaoVercel: verificacao,
      registos: valores.map((valor) => ({
        hostname,
        tipo: tipoEsperado,
        valor,
        estado: "conflito",
        motivo: "Já existem registos web diferentes neste host. Não serão substituídos automaticamente.",
      })),
      pronto: false,
    };
  }

  const atuaisValores = new Set(
    atuais
      .filter((registo) => (registo.type ?? "").toUpperCase() === tipoEsperado)
      .map((registo) => (registo.value ?? "").trim().toLowerCase()),
  );

  const registos = valores.map((valor) => ({
    hostname,
    tipo: tipoEsperado,
    valor,
    estado: atuaisValores.has(valor) ? "ja_configurado" as const : "adicionar" as const,
  }));

  const completo = registos.every((registo) => registo.estado === "ja_configurado");
  return {
    hostname,
    verificacaoVercel: verificacao,
    registos,
    pronto: completo && verificacao === "verificado",
  };
}

/**
 * Produz um plano exclusivamente de leitura. Nunca escreve ou elimina registos DNS.
 * MX/TXT e outros registos não web são ignorados e preservados.
 */
export function planearDnsVercel(
  dominio: string,
  zona: ZonaDnsOpenprovider | null,
  dnsPrincipal: ConfiguracaoDnsVercel,
  dnsWww: ConfiguracaoDnsVercel,
): PlanoDnsVercel {
  const nome = dominio.trim().toLowerCase().replace(/\.$/, "");
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:pt|com)$/.test(nome)) {
    throw new Error("Domínio inválido para planeamento DNS.");
  }

  if (!zona || zona.name.toLowerCase() !== nome || zona.is_deleted === true || !(zona.active === true || zona.active === 1)) {
    const estado = !zona || zona.is_deleted === true ? "inexistente" : "inativa";
    const hostIndisponivel = (hostname: "@" | "www"): HostPlaneadoDns => ({
      hostname,
      verificacaoVercel: "desconhecido",
      registos: [{
        hostname,
        tipo: hostname === "@" ? "A" : "CNAME",
        valor: "",
        estado: "zona_indisponivel",
        motivo: "A zona DNS não existe ou não está ativa no Openprovider.",
      }],
      pronto: false,
    });

    return {
      dominio: nome,
      zona: estado,
      pronto: false,
      hosts: [hostIndisponivel("@"), hostIndisponivel("www")],
    };
  }

  const principal = avaliarHost("@", nome, zona, dnsPrincipal);
  const www = avaliarHost("www", nome, zona, dnsWww);
  return {
    dominio: nome,
    zona: "ativa",
    pronto: principal.pronto && www.pronto,
    hosts: [principal, www],
  };
}
