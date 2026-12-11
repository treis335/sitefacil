"use client";
import { useRef, useState } from "react";

// Formulário que pede confirmação num diálogo antes de executar a ação. Para ações que não se devem fazer sem querer.
// "exigir": só pede para escrever uma frase quando um campo do formulário tem um certo valor (ex.: papel = admin).
export default function FormConfirmado({ action, titulo, texto, rotulo = "Confirmar", perigo = false, exigir, className, children }: {
  action: (fd: FormData) => void | Promise<void>; titulo: string; texto: string; rotulo?: string; perigo?: boolean;
  exigir?: { campo: string; valor: string; frase: string }; className?: string; children: React.ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const livre = useRef(false);
  const [frase, setFrase] = useState("");
  const [precisa, setPrecisa] = useState(false);

  function abrir(e: React.FormEvent) {
    if (livre.current) return;
    e.preventDefault();
    const fd = new FormData(form.current!);
    setPrecisa(!!exigir && String(fd.get(exigir.campo)) === exigir.valor);
    setFrase("");
    dlg.current?.showModal();
  }
  function confirmar() {
    dlg.current?.close();
    livre.current = true;
    form.current?.requestSubmit();
    setTimeout(() => { livre.current = false; }, 300);
  }
  const ok = !precisa || frase.trim() === exigir?.frase;
  return (
    <form ref={form} action={action} onSubmit={abrir} className={className}>
      {children}
      <dialog ref={dlg} className="dlg" onClose={() => setFrase("")}>
        <div className="dlg-corpo">
          <h3>{titulo}</h3>
          <p>{texto}</p>
          {precisa && exigir && (<label>Para continuar, escreva <b>{exigir.frase}</b><input value={frase} onChange={(e) => setFrase(e.target.value)} autoComplete="off" autoCapitalize="characters" /></label>)}
          <div className="linha">
            <button type="button" className={`btn btn-sm${perigo ? " btn-perigo" : ""}`} disabled={!ok} onClick={confirmar}>{rotulo}</button>
            <button type="button" className="btn btn-sec btn-sm" onClick={() => dlg.current?.close()}>Cancelar</button>
          </div>
        </div>
      </dialog>
    </form>
  );
}
