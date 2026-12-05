import { notFound } from "next/navigation";
import { getTipo } from "@/lib/negocios";
import Comprar from "@/components/Comprar";

export default function ComprarPage({ params }: { params: { tipo: string } }) {
  if (!getTipo(params.tipo)) notFound();
  return <Comprar tipoId={params.tipo} />;
}
