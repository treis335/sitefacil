"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Ico from "./Icones";
import { fundoDe, inicialDe, primeiroNome } from "@/lib/avatar";

type Eu = { nome: string; email: string; papel: string };
const CHAVE = "sf_u";
const temSessao = () => document.cookie.split("; ").some((c) => /^sb-[^=]*-auth-token/.test(c));
const marcar = (on: boolean) => document.documentElement.classList.toggle("sf-in", on);
const preferenciasAceites = () => document.cookie.split(";").some((c) => c.trim() === "sf_consent=all");
function lerCachePerfil(): (Eu & { t: number }) | null {
  if (!preferenciasAceites()) {
    try { localStorage.removeItem(CHAVE); } catch {}
    return null;
  }
  try {
    const raw = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as Partial<Eu & { t: number }> | null;
    const idade = typeof raw?.t === "number" ? Date.now() - raw.t : Infinity;
    if (
      !raw ||
      typeof raw.nome !== "string" ||
      typeof raw.email !== "string" ||
      !["cliente", "parceiro", "admin"].includes(String(raw.papel)) ||
      !Number.isSafeInteger(raw.t) ||
      idade < 0 ||
      idade >= 120_000
    ) {
      localStorage.removeItem(CHAVE);
      return null;
    }
    return raw as Eu & { t: number };
  } catch {
    try { localStorage.removeItem(CHAVE); } catch {}
    return null;
  }
}
export const esquecerSessaoLocal = () => { try { localStorage.removeItem(CHAVE); } catch {} marcar(false); };

// Substitui o botão "Entrar" por um avatar com menu quando a pessoa tem sessão iniciada.
export default function TopoConta() {
  const [eu, setEu] = useState<Eu | null>(null);
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const cacheMemoria = useRef<{ eu: Eu; t: number } | null>(null);
  const rota = usePathname();

  useEffect(() => {
    if (!temSessao()) { esquecerSessaoLocal(); cacheMemoria.current = null; setEu(null); return; }
    marcar(true);
    const consentido = preferenciasAceites();
    const cache = lerCachePerfil();
    if (cache) {
      cacheMemoria.current = { eu: { nome: cache.nome, email: cache.email, papel: cache.papel }, t: cache.t };
      setEu(cache);
      return;
    }
    const memoria = cacheMemoria.current;
    if (memoria && Date.now() - memoria.t < 120_000) {
      setEu(memoria.eu);
      if (consentido && preferenciasAceites()) {
        try { localStorage.setItem(CHAVE, JSON.stringify({ ...memoria.eu, t: memoria.t })); } catch {}
      }
      return;
    }
    fetch("/api/auth/eu", { cache: "no-store" }).then((r) => r.json()).then((d) => {
      if (d.logado) {
        const v = { nome: d.nome ?? "", email: d.email, papel: d.papel };
        const t = Date.now();
        cacheMemoria.current = { eu: v, t };
        setEu(v);
        if (consentido && preferenciasAceites()) { try { localStorage.setItem(CHAVE, JSON.stringify({ ...v, t })); } catch {} }
      } else {
        esquecerSessaoLocal(); cacheMemoria.current = null; setEu(null);
      }
    }).catch(() => {});
  }, [rota]);

  useEffect(() => { setAberto(false); }, [rota]);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { setAberto(false); botao.current?.focus(); } };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", tecla); };
  }, [aberto]);

  const sair = useCallback(async () => {
    await fetch("/api/auth/sair", { method: "POST" }).catch(() => {});
    esquecerSessaoLocal();
    window.location.href = "/";
  }, []);

  if (!eu) return (<><Link href="/entrar" className="topo-entrar">Entrar</Link><span className="topo-av-ph" aria-hidden /></>);

  const inicial = inicialDe(eu.nome, eu.email);
  const fundo = fundoDe(eu.email);
  const nome = eu.nome || primeiroNome("", eu.email);
  return (
    <div className="av-caixa" ref={caixa}>
      <button ref={botao} type="button" className="av-btn" aria-haspopup="menu" aria-expanded={aberto} aria-label={`Menu da conta de ${nome}`} onClick={() => setAberto((a) => !a)}>
        <span className="av" style={{ background: fundo }}>{inicial}</span>
        <svg className="av-seta" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {aberto && (
        <div className="av-menu" role="menu" aria-label="Conta">
          <div className="av-cab">
            <span className="av av-g" style={{ background: fundo }}>{inicial}</span>
            <div><strong>{nome}</strong><span>{eu.email}</span>{eu.papel !== "cliente" && <em>{eu.papel === "admin" ? "Administração" : "Parceiro"}</em>}</div>
          </div>
          <p className="av-grupo">A minha conta</p>
          <div className="av-lista">
            <Link role="menuitem" href="/conta"><Ico n="casa" size={19} />Resumo</Link>
            <Link role="menuitem" href="/conta/sites"><Ico n="globo" size={19} />Os meus sites</Link>
            <Link role="menuitem" href="/conta/compras"><Ico n="recibo" size={19} />Compras</Link>
            <Link role="menuitem" href="/conta/pedidos"><Ico n="chat" size={19} />Pedidos de alteração</Link>
            <Link role="menuitem" href="/conta/dados"><Ico n="utilizador" size={19} />Dados da conta</Link>
          </div>
          {eu.papel === "parceiro" && (
            <div className="av-lista av-sep"><Link role="menuitem" href="/parceiro"><Ico n="estrela" size={19} />Área de parceiro</Link></div>
          )}
          {eu.papel === "admin" && (
            <div className="av-adm">
              <p className="av-grupo">Administração <em>ADMIN</em></p>
              <div className="av-lista">
                <Link role="menuitem" href="/admin"><Ico n="escudo" size={19} />Painel de administração</Link>
                <Link role="menuitem" href="/admin/pedidos"><Ico n="chat" size={19} />Pedidos de clientes</Link>
              </div>
            </div>
          )}
          <div className="av-lista av-sep"><button role="menuitem" type="button" onClick={sair}><Ico n="sair" size={19} />Terminar sessão</button></div>
        </div>
      )}
    </div>
  );
}
