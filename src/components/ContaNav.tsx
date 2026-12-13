"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Ico from "./Icones";

export type ItemNav = readonly [href: string, nome: string, icone: string, n?: number];
const CONTA: readonly ItemNav[] = [["/conta", "Resumo", "casa"], ["/conta/sites", "Sites", "globo"], ["/conta/dominios", "Domínios", "globo"], ["/conta/compras", "Compras", "recibo"], ["/conta/pedidos", "Pedidos", "chat"], ["/conta/dados", "Conta", "utilizador"]];

// Menu lateral no computador; barra fixa em baixo no telemóvel (ao alcance do polegar).
export default function ContaNav({ itens = CONTA, raiz = "/conta", rotulo = "Área do cliente" }: { itens?: readonly ItemNav[]; raiz?: string; rotulo?: string }) {
  const p = usePathname();
  return (
    <nav className="pnav" aria-label={rotulo} style={{ ["--n" as string]: itens.length }}>
      {itens.map(([href, nome, ic, n]) => {
        const ativo = href === raiz ? p === href : p === href || p.startsWith(href + "/");
        return (
          <Link key={href} href={href} className={ativo ? "on" : ""} aria-current={ativo ? "page" : undefined}>
            <span className="pnav-ic"><Ico n={ic} size={20} />{!!n && <b className="pbadge" aria-label={`${n} novos`}>{n > 9 ? "9+" : n}</b>}</span>
            <span>{nome}</span>
          </Link>
        );
      })}
    </nav>
  );
}
