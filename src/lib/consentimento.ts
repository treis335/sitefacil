export const DURACAO_CONSENTIMENTO_MS = 365 * 24 * 60 * 60 * 1000;

export type EscolhaConsentimento = "all" | "essencial";

export type RegistoConsentimento = {
  versao: 1;
  escolha: EscolhaConsentimento;
  criadoEm: number;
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
      typeof registo.criadoEm !== "number" ||
      !Number.isFinite(registo.criadoEm) ||
      registo.criadoEm > agora ||
      typeof registo.expiraEm !== "number" ||
      !Number.isFinite(registo.expiraEm) ||
      registo.expiraEm !== registo.criadoEm + DURACAO_CONSENTIMENTO_MS ||
      registo.expiraEm <= agora
    ) return null;
    return registo as RegistoConsentimento;
  } catch {
    return null;
  }
}
