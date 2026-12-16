"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Ico from "./Icones";

type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const CHAVE = "sf_instalar_dispensado";
const preferenciasAceites = () => document.cookie.split(";").some((c) => c.trim() === "sf_consent=all");

// Cartão "Instalar a app" na página inicial da conta. Android e computador: botão que abre a instalação.
// iPhone/iPad: o Safari não permite botão, por isso explica os dois toques. Some se já estiver instalada ou for dispensado.
export default function InstalarApp() {
  const rota = usePathname();
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [ios, setIos] = useState(false);
  const [escondido, setEscondido] = useState(true);
  const [ajuda, setAjuda] = useState(false);

  useEffect(() => {
    if (preferenciasAceites()) {
      try { if (localStorage.getItem(CHAVE)) return; } catch {}
    } else {
      try { localStorage.removeItem(CHAVE); } catch {}
    }
    const instalada = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (instalada) return;
    const ua = navigator.userAgent;
    const eIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Mac") && "ontouchend" in document);
    const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    if (eIos && safari) { setIos(true); setEscondido(false); }
    const aoOferecer = (e: Event) => { e.preventDefault(); setEvento(e as EventoInstalar); setEscondido(false); };
    const aoInstalar = () => { setEscondido(true); setEvento(null); };
    window.addEventListener("beforeinstallprompt", aoOferecer);
    window.addEventListener("appinstalled", aoInstalar);
    return () => { window.removeEventListener("beforeinstallprompt", aoOferecer); window.removeEventListener("appinstalled", aoInstalar); };
  }, []);

  if (rota !== "/conta" || escondido || (!evento && !ios)) return null;
  const dispensar = () => {
    setEscondido(true);
    if (preferenciasAceites()) { try { localStorage.setItem(CHAVE, "1"); } catch {} }
  };
  async function instalar() {
    if (!evento) return;
    await evento.prompt();
    const r = await evento.userChoice.catch(() => null);
    setEvento(null);
    if (r?.outcome === "accepted") setEscondido(true);
  }

  return (
    <section className="pinstalar" aria-label="Instalar a app">
      <span className="pinstalar-ic"><Ico n="globo" size={22} /></span>
      <div className="pinstalar-txt">
        <b>Instale o SiteFácil no telemóvel</b>
        <span>Abre como uma app, com o seu ícone, e vai direto à sua conta.</span>
        {ios && ajuda && <ol className="pinstalar-ios"><li>Toque em <b>Partilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar ao ecrã principal</b>.</li></ol>}
      </div>
      <div className="pinstalar-acoes">
        {evento ? <button type="button" className="btn btn-sm" onClick={instalar}>Instalar</button> : <button type="button" className="btn btn-sm" onClick={() => setAjuda((v) => !v)} aria-expanded={ajuda}>{ajuda ? "Fechar" : "Como instalar"}</button>}
        <button type="button" className="btn btn-sm btn-sec" onClick={dispensar}>Agora não</button>
      </div>
    </section>
  );
}
