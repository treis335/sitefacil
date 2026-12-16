export type TarefaCron = {
  nome: string;
  executar: () => Promise<unknown>;
};

export type ResultadoTarefaCron =
  | { nome: string; estado: "ok"; valor: unknown }
  | { nome: string; estado: "erro"; erro: string };

export async function executarTarefasCron(tarefas: readonly TarefaCron[]) {
  const resultados: ResultadoTarefaCron[] = await Promise.all(
    tarefas.map(async ({ nome, executar }): Promise<ResultadoTarefaCron> => {
      try {
        return { nome, estado: "ok", valor: await executar() };
      } catch (erro) {
        const mensagem = erro instanceof Error ? erro.message : String(erro);
        return { nome, estado: "erro", erro: mensagem.slice(0, 500) };
      }
    }),
  );

  return {
    falhou: resultados.some((resultado) => resultado.estado === "erro"),
    resultados,
  };
}
