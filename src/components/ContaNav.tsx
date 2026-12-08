"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [["/conta", "Resumo"], ["/conta/sites", "Sites"], ["/conta/compras", "Compras"], ["/conta/pedidos", "Pedidos"], ["/conta/dados", "Conta"]] as const;

export default function ContaNav() {
  const p = usePathname();
  return (
    <nav className="pnav" aria-label="Área do cliente">
      {ITENS.map(([href, nome]) => {
        const ativo = href === "/conta" ? p === href : p === href || p.startsWith(href + "/");
        return <Link key={href} href={href} className={ativo ? "on" : ""} aria-current={ativo ? "page" : undefined}>{nome}</Link>;
      })}
    </nav>
  );
}
