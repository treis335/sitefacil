"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const RAIZ = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";
const CONSENTIMENTO_MS = 365 * 24 * 60 * 60 * 1000;
type EscolhaConsentimento = "all" | "essencial";
type RegistoConsentimento = { versao: 1; escolha: EscolhaConsentimento; expiraEm: number };

const lerConsentimento = (): RegistoConsentimento | null => {
  try {
    const raw = localStorage.getItem("sf_consent");
    if (!raw) return null;
    const registo = JSON.parse(raw) as Partial<RegistoConsentimento>;
    if (
      registo.versao !== 1 ||
      (registo.escolha !== "all" && registo.escolha !== "essencial") ||
      typeof registo.expiraEm !== "number" ||
      !Number.isFinite(registo.expiraEm) ||
      registo.expiraEm <= Date.now()
    ) {
      localStorage.removeItem("sf_consent");
      return null;
    }
    return registo as RegistoConsentimento;
  } catch {
    try { localStorage.removeItem("sf_consent"); } catch {}
    return null;
  }
};

const cookieConsentimento = (valor: EscolhaConsentimento, expiraEm: number) => {
  const maxAge = Math.max(0, Math.floor((expiraEm - Date.now()) / 1000));
  const seguro = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `sf_consent=${valor}; Path=/; Max-Age=${maxAge}; SameSite=Lax${seguro}`;
};

const apagarCookieConsentimento = () => {
  const seguro = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `sf_consent=; Path=/; Max-Age=0; SameSite=Lax${seguro}`;
};

const guardarRef = (c: string) => { try { localStorage.setItem("sf_ref", JSON.stringify({ c, t: Date.now() })); } catch {} };

async function sincronizarReferencia(ref: string) {
  try {
    await fetch("/api/parceiro/referencia", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref, consentimento: true }),
    });
  } catch {}
}

// A referência só é enviada ao servidor depois de consentimento explícito e válido.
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
      const registo = lerConsentimento();

      if (registo) {
        // Não prolongar a validade: o cookie recebe apenas o tempo restante na escolha original.
        if (registo.escolha === "all" && ref) {
          guardarRef(ref);
          void sincronizarReferencia(ref);
        }
      } else {
        apagarCookieConsentimento();
        if (ref) setPendente(ref);
        setVer(true);
      }
    } catch {
      // Se o browser impedir o armazenamento, pedir novamente a escolha em vez de assumir consentimento.
      setVer(true);
    }

    const abrir = () => setVer(true);
    window.addEventListener("sf:cookies", abrir);
    return () => window.removeEventListener("sf:cookies", abrir);
  }, [path]);

  async function escolher(tudo: boolean) {
    try {
      const escolha: EscolhaConsentimento = tudo ? "all" : "essencial";
      const expiraEm = Date.now() + CONSENTIMENTO_MS;
      const registo: RegistoConsentimento = { versao: 1, escolha, expiraEm };
      localStorage.setItem("sf_consent", JSON.stringify(registo));
      cookieConsentimento(escolha, expiraEm);

      if (tudo && pendente) {
        guardarRef(pendente);
        await sincronizarReferencia(pendente);
      }
      if (!tudo) {
        localStorage.removeItem("sf_ref");
        await fetch("/api/parceiro/referencia", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ consentimento: false }),
        }).catch(() => {});
      }
    } catch {
      // Não guardar uma escolha parcialmente: o banner volta a aparecer na próxima visita.
    }
    setVer(false);
  }

  if (!ver) return null;
  return (
    <div className="cookies" role="dialog" aria-label="Preferências de cookies">
      <p><strong>A sua privacidade.</strong> Usamos armazenamento técnico para manter a sessão, guardar preferências e permitir retomar formulários e fotografias escolhidas. Com a sua autorização, guardamos também o código de parceiro de quem o recomendou. Não usamos publicidade nem análises de terceiros. <Link href="/cookies">Saber mais</Link></p>
      <div className="linha">
        <button className="btn btn-sec btn-sm" onClick={() => escolher(false)}>Só essenciais</button>
        <button className="btn btn-sm" onClick={() => escolher(true)}>Aceitar</button>
      </div>
    </div>
  );
}
