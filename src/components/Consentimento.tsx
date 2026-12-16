"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const RAIZ = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";
type ConsentimentoValor = "all" | "essencial";
const consentimentoAtual = (): ConsentimentoValor | null => {
  try {
    const item = document.cookie.split(";").map((x) => x.trim()).find((x) => x.startsWith("sf_consent="));
    const valor = item?.slice("sf_consent=".length);
    return valor === "all" || valor === "essencial" ? valor : null;
  } catch { return null; }
};
const cookieConsentimento = (valor: "all" | "essencial") => {
  const seguro = window.location.protocol === "https:" ? "; Secure" : "";
  try { document.cookie = `sf_consent=${valor}; Path=/; Max-Age=31536000; SameSite=Lax${seguro}`; } catch {}
};
const limparPreferenciasOpcionais = () => {
  try {
    localStorage.removeItem("sf_u");
    localStorage.removeItem("sf_instalar_dispensado");
  } catch {}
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
        if (ref) void sincronizarReferencia(ref);
      } else {
        limparPreferenciasOpcionais();
        if (ref) setPendente(ref);
      }
      if (!c) setVer(true);
    } catch {}
    const abrir = () => setVer(true);
    window.addEventListener("sf:cookies", abrir);
    return () => window.removeEventListener("sf:cookies", abrir);
  }, [path]);

  async function escolher(tudo: boolean) {
    cookieConsentimento(tudo ? "all" : "essencial");
    if (tudo && pendente) {
      await sincronizarReferencia(pendente);
    }
    if (!tudo) {
      limparPreferenciasOpcionais();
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
      <p><strong>A sua privacidade.</strong> Usamos armazenamento essencial para a sessão e para recuperar rascunhos. Com «Aceitar», guardamos também preferências locais da interface (cache do perfil e opção de ocultar a instalação) e, se existir, o código de parceiro que o recomendou. Não usamos publicidade nem ferramentas de análise de terceiros. <Link href="/cookies">Saber mais</Link></p>
      <div className="linha">
        <button className="btn btn-sec btn-sm" onClick={() => escolher(false)}>Só essenciais</button>
        <button className="btn btn-sm" onClick={() => escolher(true)}>Aceitar</button>
      </div>
    </div>
  );
}
