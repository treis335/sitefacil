import { sbAdmin } from "./db";
import { POLITICA_PRECOS } from "./pricingPolicy";

/**
 * Devolve vagas ainda disponíveis sem expor dados de clientes.
 * Reservas temporárias só contam enquanto não expirarem; lugares consumidos nunca são libertados.
 * Em caso de erro, responde 0: a comunicação pública nunca promete uma oferta que não conseguimos confirmar.
 */
export async function vagasFundadorDisponiveis(agora = Date.now()): Promise<number> {
  try {
    const { data, error } = await sbAdmin()
      .from("ofertas_fundador_lugares")
      .select("estado, reservado_ate");
    if (error) throw new Error(error.message);
    const ocupadas = (data ?? []).filter((item: any) =>
      item.estado === "consumido" ||
      (item.estado === "reservado" && typeof item.reservado_ate === "string" && Date.parse(item.reservado_ate) > agora)
    ).length;
    return Math.max(0, POLITICA_PRECOS.limiteFundadores - ocupadas);
  } catch (error) {
    console.error("[precos] não foi possível confirmar vagas de fundador:", error instanceof Error ? error.message : "erro desconhecido");
    return 0;
  }
}
