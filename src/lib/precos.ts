import { sbAdmin } from "./db";
import { POLITICA_PRECOS } from "./pricingPolicy";

/**
 * Devolve vagas ainda disponíveis sem expor dados de clientes.
 * Reservas temporárias só contam enquanto não expirarem; lugares consumidos nunca são libertados.
 * Usa COUNT no servidor para não descarregar o histórico de reservas expiradas.
 */
export async function vagasFundadorDisponiveis(agora = Date.now()): Promise<number | null> {
  try {
    const sb = sbAdmin();
    const [consumidos, reservados] = await Promise.all([
      sb.from("ofertas_fundador_lugares")
        .select("id", { count: "exact", head: true })
        .eq("estado", "consumido"),
      sb.from("ofertas_fundador_lugares")
        .select("id", { count: "exact", head: true })
        .eq("estado", "reservado")
        .gt("reservado_ate", new Date(agora).toISOString()),
    ]);
    if (consumidos.error) throw new Error(consumidos.error.message);
    if (reservados.error) throw new Error(reservados.error.message);
    const ocupadas = (consumidos.count ?? 0) + (reservados.count ?? 0);
    return Math.max(0, POLITICA_PRECOS.limiteFundadores - ocupadas);
  } catch (error) {
    console.error("[precos] não foi possível confirmar vagas de fundador:", error instanceof Error ? error.message : "erro desconhecido");
    return null;
  }
}
