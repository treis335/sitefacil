"use client";
// Texto editável dentro do site (só no modo de edição). Escreve-se por cima, sem formatação.
import { createContext, useContext, useState } from "react";
import { MAX_TEXTO } from "@/lib/textos";

interface Ctx { onTexto: (chave: string, valor: string | null) => void; versao: number }
const EditorCtx = createContext<Ctx | null>(null);

export function EditorProvider({ onTexto, versao, children }: Ctx & { children: React.ReactNode }) {
  return (
    <EditorCtx.Provider value={{ onTexto, versao }}>
      {/* Em modo de edição os links não navegam e as perguntas não abrem/fecham ao clicar. */}
      <div onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a, summary")) e.preventDefault(); }}>{children}</div>
    </EditorCtx.Provider>
  );
}

export function Txt({ k, def, valor }: { k: string; def: string; valor?: string }) {
  const c = useContext(EditorCtx);
  const [rev, setRev] = useState(0);
  const atual = valor || def;
  if (!c) return <>{atual}</>;
  const { onTexto, versao } = c;

  function fechar(el: HTMLElement) {
    const v = (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_TEXTO);
    // Vazio ou igual ao original = volta ao texto do modelo.
    onTexto(k, !v || v === def ? null : v);
    setRev((n) => n + 1); // volta a desenhar o texto limpo
  }

  return (
    <span
      key={`${versao}:${rev}`}
      className="ed"
      data-ed={k}
      role="textbox"
      aria-label="Texto editável"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); }
      }}
      onPaste={(e) => {
        e.preventDefault();
        const t = e.clipboardData.getData("text/plain").replace(/\s+/g, " ");
        document.execCommand("insertText", false, t);
      }}
      onBlur={(e) => fechar(e.currentTarget)}
    >{atual}</span>
  );
}
