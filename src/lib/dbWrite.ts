export type ResultadoEscrita<T> = {
  data: T;
  error: { message: string } | null;
};

export type Escritor<T> = (payload: Record<string, unknown>) => PromiseLike<ResultadoEscrita<T>>;

/** Executa uma única escrita com o payload completo e nunca remove campos para esconder drift de schema. */
export async function gravarEstrito<T>(fn: Escritor<T>, payload: Record<string, unknown>): Promise<T> {
  const resultado = await fn({ ...payload });
  if (resultado.error) throw new Error(resultado.error.message);
  return resultado.data;
}
