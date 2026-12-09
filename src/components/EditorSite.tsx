"use client";
import { useEffect, useState } from "react";
import SiteView from "./SiteView";
import { EditorProvider } from "./Txt";
import type { SiteData } from "@/lib/types";

const chave = (t: Record<string, string>) => JSON.stringify(Object.keys(t).sort().map((k) => [k, t[k]]));

// Editor dos textos de um site já comprado: clica-se no texto, escreve-se por cima e guarda-se.
export default function EditorSite({ siteId, dados, inicial, endereco }: { siteId: string; dados: SiteData; inicial: Record<string, string>; endereco: string }) {
  const [textos, setTextos] = useState(inicial);
  const [guardado, setGuardado] = useState(inicial);
  const [versao, setVersao] = useState(0);
  const [aGuardar, setAGuardar] = useState(false);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const alterado = chave(textos) !== chave(guardado);

  useEffect(() => {
    if (!alterado) return;
    const f = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [alterado]);

  async function guardar() {
    setErro(""); setMsg(""); setAGuardar(true);
    try {
      const r = await fetch("/api/conta/textos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, textos }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erro || "Não foi possível guardar.");
      setGuardado(d.textos ?? textos);
      setMsg("Guardado. O seu site já mostra as alterações.");
    } catch (x) { setErro((x as Error).message); }
    setAGuardar(false);
  }

  return (
    <>
      <div className="ed-barra">
        <p className="ed-barra-txt">{erro ? <b className="erro" role="alert">{erro}</b> : msg && !alterado ? <b className="ok">{msg}</b> : alterado ? "Tem alterações por guardar." : "Clique em qualquer texto do site e escreva por cima."}</p>
        <div className="linha">
          {Object.keys(textos).length > 0 && <button type="button" className="btn btn-sec btn-sm" disabled={aGuardar} onClick={() => { setTextos({}); setVersao((v) => v + 1); setMsg(""); }}>Repor originais</button>}
          <a className="btn btn-sec btn-sm" href={endereco}>Ver o site</a>
          <button type="button" className="btn btn-sm" disabled={!alterado || aGuardar} onClick={guardar}>{aGuardar ? "A guardar..." : "Guardar"}</button>
        </div>
      </div>
      <div className="moldura moldura-ed"><div className="moldura-in">
        <EditorProvider versao={versao} onTexto={(k, v) => { setMsg(""); setTextos((a) => { const n = { ...a }; if (v === null) delete n[k]; else n[k] = v; return n; }); }}>
          <SiteView data={{ ...dados, textos }} preview editavel />
        </EditorProvider>
      </div></div>
    </>
  );
}
