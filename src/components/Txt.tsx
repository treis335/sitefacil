"use client";
// Texto editável dentro do site (só no modo de edição). Escreve-se por cima, sem formatação.
import { createContext, useContext, useState } from "react";
import { MAX_TEXTO } from "@/lib/textos";

// Fotos: o editor (conta ou compra) diz como se troca e remove uma foto; o site só mostra os botões.
export interface ImgApi { trocar: (slot: string, ficheiros: File[]) => void; remover: (slot: string) => void; ocupado: string | null }
interface Ctx { onTexto: (chave: string, valor: string | null) => void; versao: number; imagens?: ImgApi; busy?: boolean }
const EditorCtx = createContext<Ctx | null>(null);
export const useEditor = () => useContext(EditorCtx);

export function EditorProvider({ onTexto, versao, imagens, busy = false, children }: Ctx & { children: React.ReactNode }) {
  return (
    <EditorCtx.Provider value={{ onTexto, versao, imagens, busy }}>
      {/* Em modo de edição os links não navegam e as perguntas não abrem/fecham ao clicar. */}
      <div onClickCapture={(e) => { const t = e.target as HTMLElement; if (busy && t.closest(".ed")) { e.preventDefault(); e.stopPropagation(); return; } if (t.closest(".ed-foto")) return; if (t.closest("a, summary")) e.preventDefault(); }}>{children}</div>
    </EditorCtx.Provider>
  );
}

export function Txt({ k, def, valor }: { k: string; def: string; valor?: string }) {
  const c = useContext(EditorCtx);
  const [rev, setRev] = useState(0);
  const atual = valor || def;
  if (!c) return <>{atual}</>;
  const { onTexto, versao, busy = false } = c;

  function fechar(el: HTMLElement) {
    const v = (el.textContent ?? "").replace(/\\s+/g, " ").trim().slice(0, MAX_TEXTO);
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
      aria-label={`Editar: ${def.slice(0, 80)}`}
      aria-multiline="false"
      aria-keyshortcuts="Enter Escape"
      contentEditable={busy ? false : "plaintext-only"}
      suppressContentEditableWarning
      spellCheck
      onKeyDown={(e) => {
        e.stopPropagation();
        const el = e.currentTarget as HTMLElement;
        if (e.key === "Escape") {
          e.preventDefault();
          el.textContent = atual;
          el.blur();
          return;
        }
        if (e.key === "Enter") { e.preventDefault(); el.blur(); }
      }}
      onPaste={(e) => {
        e.preventDefault();
        const t = e.clipboardData.getData("text/plain").replace(/\\s+/g, " ");
        document.execCommand("insertText", false, t);
      }}
      onBlur={(e) => { if (!busy) fechar(e.currentTarget); }}
    >{atual}</span>
  );
}
