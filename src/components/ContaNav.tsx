"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Ico from "./Icones";

export type ItemNav = readonly [href: string, nome: string, icone: string, n?: number];
const CONTA: readonly ItemNav[] = [["/conta", "Resumo", "casa"], ["/conta/sites", "Sites", "globo"], ["/conta/dominios", "Domínios", "globo"], ["/conta/compras", "Compras", "recibo"], ["/conta/pedidos", "Pedidos", "chat"], ["/conta/dados", "Conta", "utilizador"]];

// No telemóvel mostra quatro destinos prioritários e agrupa os restantes em "Mais".
export default function ContaNav({ itens = CONTA, raiz = "/conta", rotulo = "Área do cliente" }: { itens?: readonly ItemNav[]; raiz?: string; rotulo?: string }) {
  const p = usePathname();
  const [aberto, setAberto] = useState(false);
  const principais = itens.slice(0, 4);
  const restantes = itens.slice(4);
  const extraAtivo = restantes.some(([href]) => href === raiz ? p === href : p === href || p.startsWith(href + "/"));
  const link = ([href, nome, ic, n]: ItemNav) => {
    const ativo = href === raiz ? p === href : p === href || p.startsWith(href + "/");
    return (
      <Link key={href} href={href} className={ativo ? "on" : ""} aria-current={ativo ? "page" : undefined} onClick={() => setAberto(false)}>
        <span className="pnav-ic"><Ico n={ic} size={20} />{!!n && <b className="pbadge" aria-label={`${n} novos`}>{n > 9 ? "9+" : n}</b>}</span>
        <span>{nome}</span>
      </Link>
    );
  };
  return (
    <nav className="pnav" aria-label={rotulo}>
      {principais.map(link)}
      {restantes.length > 0 && <>
        <button type="button" className={`pnav-mais${extraAtivo ? " on" : ""}`} aria-expanded={aberto} aria-controls="pnav-extra" onClick={() => setAberto((v) => !v)}>
          <span className="pnav-ic"><Ico n={aberto ? "visto" : "mais"} size={20} /></span>
          <span>{aberto ? "Fechar" : "Mais"}</span>
        </button>
        <div id="pnav-extra" className={`pnav-extra${aberto ? " aberto" : ""}`} hidden={!aberto}>
          {restantes.map(link)}
        </div>
      </>}
    </nav>
  );
}
