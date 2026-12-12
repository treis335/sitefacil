import { notFound } from "next/navigation";
import { getTipo, getEstilo } from "@/lib/negocios";
import Comprar from "@/components/Comprar";
import { utilizador } from "@/lib/auth";
import { stripeAtivo, modoTeste, pagamentoSimulado } from "@/lib/stripe";

export default async function ComprarPage({ params, searchParams }: { params: { tipo: string }; searchParams: { estilo?: string } }) {
  if (!getTipo(params.tipo)) notFound();
  const u = await utilizador(); // com sessão iniciada, o email da conta vem preenchido
  return <Comprar tipoId={params.tipo} estiloInicial={getEstilo(searchParams.estilo)} emailInicial={u?.email ?? ""} pagamento={stripeAtivo() ? "stripe" : pagamentoSimulado() ? "simulado" : "preparacao"} modoTeste={modoTeste()} />;
}
