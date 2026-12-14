import { createHash } from "node:crypto";
import { sbAdmin } from "./db";

/**
 * Rate limiting partilhado entre instâncias/serverless, guardado no Postgres.
 * Falha fechada: se o limitador não estiver disponível, a operação não avança.
 */
export async function permitirPedido(req: Request, identificador: string, limite: number, janelaSegundos: number): Promise<boolean> {
  const ip = req.headers.get("x-real-ip")
    ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "desconhecido";
  const chave = createHash("sha256").update(`${identificador}:${ip}`).digest("hex");
  const { data, error } = await sbAdmin().rpc("rate_limit_allow", {
    p_key: chave,
    p_limit: limite,
    p_window_seconds: janelaSegundos,
  });
  if (error) {
    console.error("[rate-limit] indisponível:", error.message);
    throw new Error("RATE_LIMIT_UNAVAILABLE");
  }
  return data === true;
}


// Limite agregado por integração (não por IP), para impedir que a rotação de IP contorne a quota.
export async function permitirPedidoPorIdentificador(identificador: string, limite: number, janelaSegundos: number): Promise<boolean> {
  const chave = createHash("sha256").update(identificador).digest("hex");
  const { data, error } = await sbAdmin().rpc("rate_limit_allow", {
    p_key: chave,
    p_limit: limite,
    p_window_seconds: janelaSegundos,
  });
  if (error) {
    console.error("[rate-limit] indisponível:", error.message);
    throw new Error("RATE_LIMIT_UNAVAILABLE");
  }
  return data === true;
}
