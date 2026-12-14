import { createHash } from "node:crypto";
import { isIP } from "node:net";

export type RegistoDnsOperacao = {
  hostname: "@" | "www";
  type: "A" | "CNAME";
  value: string;
};

export function validarRegistosDnsOperacao(registos: RegistoDnsOperacao[]) {
  if (!Array.isArray(registos) || registos.length < 1 || registos.length > 10) {
    throw new Error("O plano DNS tem uma dimensão inválida.");
  }

  for (const registo of registos) {
    if (
      !registo ||
      !["@", "www"].includes(registo.hostname) ||
      !["A", "CNAME"].includes(registo.type) ||
      typeof registo.value !== "string" ||
      !registo.value.trim() ||
      registo.value.length > 253 ||
      (registo.type === "A" && isIP(registo.value.trim()) !== 4) ||
      (registo.type === "CNAME" && !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(registo.value.trim().replace(/\.$/, "")))
    ) {
      throw new Error("O plano DNS contém um registo inválido.");
    }
  }

  const unicos = new Set(registos.map((item) =>
    [item.hostname, item.type, item.value.trim().toLowerCase()].join("|")
  ));
  if (unicos.size !== registos.length) {
    throw new Error("O plano DNS contém registos duplicados.");
  }

  return registos.map((item) => ({
    hostname: item.hostname,
    type: item.type,
    value: item.value.trim().replace(/\.$/, "").toLowerCase(),
  }));
}

export function fingerprintDnsOperacao(registos: RegistoDnsOperacao[]) {
  const canonicos = validarRegistosDnsOperacao(registos)
    .sort((a, b) => [a.hostname, a.type, a.value].join("|").localeCompare([b.hostname, b.type, b.value].join("|")));

  return createHash("sha256").update(JSON.stringify(canonicos)).digest("hex");
}
