import { notFound } from "next/navigation";
import { getTipo, getEstilo } from "@/lib/negocios";
import Comprar from "@/components/Comprar";
import { utilizador } from "@/lib/auth";
import { stripeAtivo, modoTeste, pagamentoSimulado } from "@/lib/stripe";
import { vagasFundadorDisponiveis } from "@/lib/precos";

export default async function ComprarPage({ params, searchParams }: { params: Promise<{ tipo: string }>; searchParams: Promise<{ estilo?: string }> }) {
  const [{ tipo }, query] = await Promise.all([params, searchParams]);
  if (!getTipo(tipo)) notFound();
  const [u, fundadoresDisponiveis] = await Promise.all([utilizador(), vagasFundadorDisponiveis()]);
  return <Comprar tipoId={tipo} estiloInicial={getEstilo(query.estilo)} emailInicial={u?.email ?? ""} pagamento={stripeAtivo() ? "stripe" : pagamentoSimulado() ? "simulado" : "preparacao"} modoTeste={modoTeste()} fundadoresDisponiveis={fundadoresDisponiveis} />;
}
