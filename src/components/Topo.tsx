import Link from "next/link";
import { MARCA } from "@/lib/config";

export default function Topo({ escuro }: { escuro?: boolean }) {
  return (
    <header className={`topo${escuro ? " topo-escuro" : ""}`}>
      <div className="wrap topo-in">
        <Link href="/" className="logo"><span className="logo-marca" aria-hidden />{MARCA}</Link>
        <nav className="topo-nav"><Link href="/modelos">Modelos</Link><Link href="/#como">Como funciona</Link><Link href="/parceiros">Parceiros</Link></nav>
        <div className="topo-dir"><Link href="/entrar" className="topo-entrar">Entrar</Link><Link href="/modelos" className="btn btn-sm">Ver modelos</Link></div>
      </div>
    </header>
  );
}
