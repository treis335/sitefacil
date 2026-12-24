import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTipo, getEstilo } from "@/lib/negocios";
import Comprar from "@/components/Comprar";
import { utilizador } from "@/lib/auth";
import { stripeAtivo, modoTeste, pagamentoSimulado } from "@/lib/stripe";
import { MARCA } from "@/lib/config";

export async function generateMetadata({ params }: { params: Promise<{ tipo: string }> }): Promise<Metadata> {
  const { tipo } = await params;
  const negocio = getTipo(tipo);
  if (!negocio) return {};
  return {
    title: `Criar site para ${negocio.nome} | ${MARCA}`,
    description: `Personalize o seu site para ${negocio.nome.toLowerCase()}: preencha os dados, escolha as fotografias e reveja a pré-visualização antes de comprar.`,
    robots: { index: false, follow: false },
  };
}
export default async function ComprarPage({ params, searchParams }: { params: Promise<{ tipo: string }>; searchParams: Promise<{ estilo?: string }> }) {
  const [{ tipo }, query] = await Promise.all([params, searchParams]);
  if (!getTipo(tipo)) notFound();
  const u = await utilizador(); // com sessão iniciada, o email da conta vem preenchido
  return <Comprar tipoId={tipo} estiloInicial={getEstilo(query.estilo)} emailInicial={u?.email ?? ""} pagamento={stripeAtivo() ? "stripe" : pagamentoSimulado() ? "simulado" : "preparacao"} modoTeste={modoTeste()} />;
}
