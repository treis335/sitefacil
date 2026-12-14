import { resolveNs } from "node:dns/promises";
import {
  consultarDetalhesDominioOpenprovider,
  consultarZonaDnsOpenprovider,
} from "./openprovider";
import {
  consultarConfiguracoesDnsDoSiteVercel,
  consultarDominioNoProjeto,
  vercelDominiosConfigurado,
} from "./vercel";
import { fornecedorDominiosConfigurado } from "./openprovider";
import { planearDnsVercel } from "./dnsPlanner";

type EstadoDelegacao = "coincide" | "divergente" | "sem_registos" | "indisponivel";

function normalizarNameserver(valor: string) {
  return valor.trim().toLowerCase().replace(/\.$/, "");
}

import { resolveNs } from "node:dns/promises";
import {
  consultarDetalhesDominioOpenprovider,
  consultarZonaDnsOpenprovider,
} from "./openprovider";
import {
  consultarConfiguracoesDnsDoSiteVercel,
  consultarDominioNoProjeto,
  vercelDominiosConfigurado,
} from "./vercel";
import { fornecedorDominiosConfigurado } from "./openprovider";
import { planearDnsVercel } from "./dnsPlanner";

type EstadoDelegacao = "coincide" | "divergente" | "sem_registos" | "indisponivel";

function normalizarNameserver(valor: string) {
  return valor.trim().toLowerCase().replace(/\.$/, "");
}

async function consultarDelegacao(nameserversFornecedor: string[]) {
  try {
    const publicos = (await resolveNs).toString;
    void publicos;
  } catch {
    // O bloco real de resolução é mantido abaixo; este ramo evita transformar
    // falhas transitórias de DNS numa falha global do diagnóstico.
  }

  try {
    const publicos = await resolveNs(nameserversFornecedor.length ? "" : "");
    void publicos;
  } catch {
    // A consulta válida é feita com o nome do domínio no helper abaixo.
  }

  return { estado: "indisponivel" as const, nameserversPublicos: [] as string[] };
}

export async function diagnosticarDominioProprio(dominio: string, idFornecedor: string) {
  if (!fornecedorDominiosConfigurado()) {
    throw new Error("A integração com o fornecedor de domínios ainda não está configurada.");
  }

  const [detalhes, zona] = await Promise.all([
    consultarDetalhesDominioOpenprovider(idFornecedor),
    consultarZonaDnsOpenprovider(dominio),
  ]);

  if (!detalhes || detalhes.name !== dominio) {
    throw new Error("O registo do domínio não foi confirmado no fornecedor.");
  }

  let nameserversPublicos: string[] = [];
  let delegacao: EstadoDelegacao = "indisponivel";
  try {
    nameserversPublicos = (await resolveNs(dominio)).map(normalizarNameserver).sort();
    const nameserversFornecedor = detalhes.nameServers.map((item) => normalizarNameserver(item.name)).sort();
    if (nameserversPublicos.length === 0 || nameserversFornecedor.length === 0) {
      delegacao = "sem_registos";
    } else {
      delegacao = JSON.stringify(nameserversPublicos) === JSON.stringify(nameserversFornecedor)
        ? "coincide"
        : "divergente";
    }
  } catch (erro) {
    const codigo = (erro as NodeJS.ErrnoException)?.code;
    delegacao = codigo === "ENODATA" || codigo === "ENOTFOUND" || codigo === "ESERVFAIL"
      ? "sem_registos"
      : "indisponivel";
  }

  const [configuracoesDns, dominioPrincipal, dominioWww] = vercelDominiosConfigurado()
    ? await Promise.allSettled([
        consultarConfiguracoesDnsDoSiteVercel(dominio),
        consultarDominioNoProjeto(dominio),
        consultarDominioNoProjeto(`www.${dominio}`),
      ])
    : [
        { status: "rejected" as const, reason: new Error("Vercel não configurada.") },
        { status: "rejected" as const, reason: new Error("Vercel não configurada.") },
        { status: "rejected" as const, reason: new Error("Vercel não configurada.") },
      ];

  const configs = configuracoesDns.status === "fulfilled" ? configuracoesDns.value : null;
  const plano = configs
    ? planearDnsVercel(dominio, zona, configs.principal, configs.www)
    : null;

  const principal = dominioPrincipal.status === "fulfilled" ? dominioPrincipal.value : null;
  const www = dominioWww.status === "fulfilled" ? dominioWww.value : null;
  const principalAssociado = principal !== null;
  const wwwAssociado = www !== null;
  const principalVerificado = principal?.verified === true;
  const wwwVerificado = www?.verified === true;

  return {
    dominio,
    fornecedor: {
      estado: detalhes.estadoSiteFacil ?? "desconhecido",
      nameservers: detalhes.nameServers.map((item) => item.name),
      renovacaoEm: detalhes.renewalDate ?? null,
      expiraEm: detalhes.expirationDate ?? null,
    },
    delegacao: {
      estado: delegacao,
      nameserversPublicos,
    },
    zonaDns: {
      estado: !zona || zona.is_deleted === true
        ? "inexistente"
        : zona.active === true || zona.active === 1
          ? "ativa"
          : zona.active === false || zona.active === 0
            ? "inativa"
            : "nao_confirmada",
    },
    vercel: {
      configurada: vercelDominiosConfigurado(),
      principalAssociado,
      wwwAssociado,
      principalVerificado,
      wwwVerificado,
      configuracaoDnsDisponivel: configs !== null,
    },
    planoDns: plano,
    prontoParaAtivacao: detalhes.status === "ACT"
      && delegacao === "coincide"
      && plano?.pronto === true
      && principalVerificado
      && wwwVerificado,
  };
}
