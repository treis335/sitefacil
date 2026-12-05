import Link from "next/link";
import { NEGOCIOS } from "@/lib/negocios";
import { MARCA, PRECO } from "@/lib/config";

export default function Home() {
  return (
    <main className="app">
      <h1>{MARCA}</h1>
      <p className="lead">O site do seu negócio online em minutos. Escolha o seu tipo de negócio, veja o resultado e compre por {PRECO} €.</p>
      <div className="grelha">
        {NEGOCIOS.map((n) => (
          <Link key={n.id} href={`/modelo/${n.id}`} className="cartao" style={{ borderColor: n.cor }}>
            {n.nome}
          </Link>
        ))}
      </div>
    </main>
  );
}
