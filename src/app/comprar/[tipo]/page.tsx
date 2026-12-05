import { notFound } from "next/navigation";
import { getTipo, getEstilo } from "@/lib/negocios";
import Comprar from "@/components/Comprar";

export default function ComprarPage({ params, searchParams }: { params: { tipo: string }; searchParams: { estilo?: string } }) {
  if (!getTipo(params.tipo)) notFound();
  return <Comprar tipoId={params.tipo} estiloInicial={getEstilo(searchParams.estilo)} />;
}
