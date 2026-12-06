import Link from "next/link";
import { MARCA } from "@/lib/config";

export default function Topo({ escuro }: { escuro?: boolean }) {
  return (
    <header className={`topo${escuro ? " topo-escuro" : ""}`}>
      <div className="wrap topo-in">
        <Link href="/" className="logo"><span className="logo-marca" aria-hidden />{MARCA}</Link>
        <nav className="topo-nav"><Link href="/#modelos">Modelos</Link><Link href="/#estilos">Estilos</Link><Link href="/#como">Como funciona</Link><Link href="/parceiros">Parceiros</Link></nav>
        <Link href="/#modelos" className="btn btn-sm">Ver modelos</Link>
      </div>
    </header>
  );
}
