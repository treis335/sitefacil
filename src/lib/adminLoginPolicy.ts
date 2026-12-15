export type RateLimitFn = (req: Request, identificador: string, limite: number, janelaSegundos: number) => Promise<boolean>;

export const ADMIN_LOGIN_RATE_LIMIT = 8;
export const ADMIN_LOGIN_WINDOW_SECONDS = 15 * 60;

/** Aplica uma quota persistente e partilhada por IP antes de validar a palavra-passe administrativa. */
export function verificarLimiteLoginAdmin(req: Request, rateLimit: RateLimitFn): Promise<boolean> {
  return rateLimit(req, "admin:login", ADMIN_LOGIN_RATE_LIMIT, ADMIN_LOGIN_WINDOW_SECONDS);
}
