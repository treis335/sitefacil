import Link from "next/link";
import Topo from "@/components/Topo";
import PageHero from "@/components/PageHero";

export default function NaoEncontrado() {
  return (
    <>
      <Topo escuro />
      <PageHero cheio titulo="Página não encontrada" sub="O endereço que abriu não existe ou o site já não está publicado.">
        <p style={{ marginTop: 28 }}><Link href="/" className="btn btn-grande">Ir para o início</Link></p>
      </PageHero>
    </>
  );
}
