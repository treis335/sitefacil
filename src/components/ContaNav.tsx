"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Ico from "./Icones";

const ITENS = [["/conta", "Resumo", "casa"], ["/conta/sites", "Sites", "globo"], ["/conta/compras", "Compras", "recibo"], ["/conta/pedidos", "Pedidos", "chat"], ["/conta/dados", "Conta", "utilizador"]] as const;

// Menu lateral no computador; barra fixa em baixo no telemóvel (ao alcance do polegar).
export default function ContaNav() {
  const p = usePathname();
  return (
    <nav className="pnav" aria-label="Área do cliente">
      {ITENS.map(([href, nome, ic]) => {
        const ativo = href === "/conta" ? p === href : p === href || p.startsWith(href + "/");
        return <Link key={href} href={href} className={ativo ? "on" : ""} aria-current={ativo ? "page" : undefined}><Ico n={ic} size={20} /><span>{nome}</span></Link>;
      })}
    </nav>
  );
}
