"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const RAIZ = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";
const guardarRef = (c: string) => { try { localStorage.setItem("sf_ref", JSON.stringify({ c, t: Date.now() })); } catch {} };
type ConsentimentoValor = "all" | "essencial";
const consentimentoAtual = (): ConsentimentoValor | null => {
  // O cookie prevalece sobre a cache local para respeitar alterações feitas noutra aba/dispositivo.
  try {
    const item = document.cookie.split(";").map((x) => x.trim()).find((x) => x.startsWith("sf_consent="));
    const valor = item?.slice("sf_consent=".length);
    if (valor === "all" || valor === "essencial") return valor;
  } catch {}
  try {
    const valor = localStorage.getItem("sf_consent");
    return valor === "all" || valor === "essencial" ? valor : null;
  } catch { return null; }
};
const limparRefLocal = () => { try { localStorage.removeItem("sf_ref"); } catch {} };
const limparRefExpirada = () => {
  try {
    const r = JSON.parse(localStorage.getItem("sf_ref") ?? "null") as { c?: unknown; t?: unknown } | null;
    if (!r) return;
    const idade = typeof r.t === "number" ? Date.now() - r.t : Infinity;
    const codigo = typeof r.c === "string" ? r.c.trim().toLowerCase() : "";
    if (!Number.isSafeInteger(r.t) || idade < 0 || idade >= 30 * 864e5 || !/^[a-z0-9_-]{2,30}$/.test(codigo)) limparRefLocal();
  } catch { limparRefLocal(); }
};
const cookieConsentimento = (valor: "all" | "essencial") => {
  const seguro = window.location.protocol === "https:" ? "; Secure" : "";
  try { document.cookie = `sf_consent=${valor}; Path=/; Max-Age=31536000; SameSite=Lax${seguro}`; } catch {}
};
async function sincronizarReferencia(ref: string) {
  try {
    await fetch("/api/parceiro/referencia", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref, consentimento: true }),
    });
  } catch {}
}

// A referência só é enviada ao servidor depois de consentimento explícito.
export default function Consentimento() {
  const path = usePathname();
  const [ver, setVer] = useState(false);
  const [pendente, setPendente] = useState("");

  useEffect(() => {
    const h = window.location.hostname;
    const siteDeCliente = path.startsWith("/s/") || (!!RAIZ && h !== RAIZ && h !== "www." + RAIZ && h.endsWith("." + RAIZ));
    if (siteDeCliente) return;
    try {
      const r = new URLSearchParams(window.location.search).get("ref");
      const ref = r && /^[a-z0-9_-]{2,30}$/i.test(r) ? r.toLowerCase() : "";
      const c = consentimentoAtual();
      if (c === "all") {
        cookieConsentimento("all");
        limparRefExpirada();
        if (ref) { guardarRef(ref); void sincronizarReferencia(ref); }
      } else {
        limparRefLocal();
        if (ref) setPendente(ref);
      }
      if (!c) setVer(true);
    } catch {}
    const abrir = () => setVer(true);
    window.addEventListener("sf:cookies", abrir);
    return () => window.removeEventListener("sf:cookies", abrir);
  }, [path]);

  async function escolher(tudo: boolean) {
    try { localStorage.setItem("sf_consent", tudo ? "all" : "essencial"); } catch {}
    cookieConsentimento(tudo ? "all" : "essencial");
    if (tudo && pendente) {
      guardarRef(pendente);
      await sincronizarReferencia(pendente);
    }
    if (!tudo) {
      limparRefLocal();
      await fetch("/api/parceiro/referencia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consentimento: false }),
      }).catch(() => {});
    }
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
