import { createHash, randomBytes } from "node:crypto";

const PREFIXO = "sf_live_";

export function novaChaveIntegracao() {
  const token = PREFIXO + randomBytes(32).toString("hex");
  return { token, hash: hashChaveIntegracao(token), prefixo: token.slice(0, 16) };
}

export function hashChaveIntegracao(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function formatoChaveIntegracao(token: string) {
  return /^sf_live_[a-f0-9]{64}$/.test(token);
}
