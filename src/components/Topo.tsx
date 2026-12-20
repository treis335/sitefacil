import Link from "next/link";
import { MARCA } from "@/lib/config";
import TopoConta from "./TopoConta";

export default function Topo({ escuro }: { escuro?: boolean }) {
  return (
    <header className={`topo${escuro ? " topo-escuro" : ""}`}>
      <div className="wrap topo-in">
        <Link href="/" className="logo"><span className="logo-marca" aria-hidden />{MARCA}</Link>
        <nav className="topo-nav" aria-label="Navegação principal">
          <Link href="/modelos">Modelos</Link><Link href="/#como">Como funciona</Link><Link href="/parceiros">Parceiros</Link><Link href="/api">API</Link><Link href="/ajuda">Ajuda</Link>
        </nav>
        <div className="topo-dir"><TopoConta /><Link href="/modelos" className="btn btn-sm">Ver modelos</Link></div>
        <details className="topo-mobile-menu">
          <summary aria-label="Abrir menu de navegação"><span></span><span></span><span></span></summary>
          <nav aria-label="Navegação móvel">
            <Link href="/modelos">Modelos</Link><Link href="/#como">Como funciona</Link><Link href="/parceiros">Parceiros</Link><Link href="/api">API</Link><Link href="/ajuda">Ajuda</Link>
            <Link href="/modelos" className="topo-mobile-cta">Ver modelos <span aria-hidden="true">↗</span></Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
