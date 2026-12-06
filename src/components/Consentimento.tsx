"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const RAIZ = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";
const guardarRef = (c: string) => { try { localStorage.setItem("sf_ref", JSON.stringify({ c, t: Date.now() })); } catch {} };

// Banner de cookies e armazenamento local. Só o código de parceiro (?ref=) depende de consentimento.
export default function Consentimento() {
  const path = usePathname();
  const [ver, setVer] = useState(false);
  const [pendente, setPendente] = useState("");

  useEffect(() => {
    const h = window.location.hostname;
    const siteDeCliente = path.startsWith("/s/") || (!!RAIZ && h !== RAIZ && h !== "www." + RAIZ && h.endsWith("." + RAIZ));
    if (siteDeCliente) return; // os sites dos clientes não guardam nada
    try {
      const r = new URLSearchParams(window.location.search).get("ref");
      const ref = r && /^[a-z0-9_-]{2,30}$/i.test(r) ? r.toLowerCase() : "";
      const c = localStorage.getItem("sf_consent");
      if (ref) { if (c === "all") guardarRef(ref); else setPendente(ref); }
      if (!c) setVer(true);
    } catch {}
    const abrir = () => setVer(true);
    window.addEventListener("sf:cookies", abrir);
    return () => window.removeEventListener("sf:cookies", abrir);
  }, [path]);

  function escolher(tudo: boolean) {
    try {
      localStorage.setItem("sf_consent", tudo ? "all" : "essencial");
      if (tudo && pendente) guardarRef(pendente);
      if (!tudo) localStorage.removeItem("sf_ref");
    } catch {}
    setVer(false);
  }

  if (!ver) return null;
  return (
    <div className="cookies" role="dialog" aria-label="Preferências de cookies">
      <p><strong>A sua privacidade.</strong> Usamos apenas armazenamento essencial para o site funcionar. Com a sua autorização, guardamos também o código de parceiro de quem o recomendou. Não usamos publicidade nem análises de terceiros. <Link href="/cookies">Saber mais</Link></p>
      <div className="linha">
        <button className="btn btn-sec btn-sm" onClick={() => escolher(false)}>Só essenciais</button>
        <button className="btn btn-sm" onClick={() => escolher(true)}>Aceitar</button>
      </div>
    </div>
  );
}
