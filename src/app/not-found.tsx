import Link from "next/link";
import Topo from "@/components/Topo";

export default function NaoEncontrado() {
  return (
    <>
      <Topo />
      <main className="wrap estreito vazio">
        <h1>Página não encontrada</h1>
        <p className="sub">O endereço que abriu não existe ou o site já não está publicado.</p>
        <Link href="/" className="btn btn-grande">Ir para o início</Link>
      </main>
    </>
  );
}
