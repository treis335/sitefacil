export type EscolhaConsentimento = "all" | "essencial";

export type RegistoConsentimento = {
  versao: 1;
  escolha: EscolhaConsentimento;
  expiraEm: number;
};

/** Lê uma preferência local apenas se estiver versionada, válida e dentro do prazo. */
export function lerConsentimentoLocal(raw: string | null, agora = Date.now()): RegistoConsentimento | null {
  if (!raw) return null;
  try {
    const registo = JSON.parse(raw) as Partial<RegistoConsentimento>;
    if (
      registo.versao !== 1 ||
      (registo.escolha !== "all" && registo.escolha !== "essencial") ||
      typeof registo.expiraEm !== "number" ||
      !Number.isFinite(registo.expiraEm) ||
      registo.expiraEm <= agora
    ) return null;
    return registo as RegistoConsentimento;
  } catch {
    return null;
  }
}
