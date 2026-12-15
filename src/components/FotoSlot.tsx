"use client";
// Foto clicável dentro do site (só no modo de edição): clicar abre a escolha de ficheiro e a foto troca-se logo.
import { useEditor } from "./Txt";

const TIPOS_IMAGEM = "image/jpeg,image/png,image/webp";

export default function FotoSlot({ slot, rotulo, modo, tem, remover, visivel }: { slot: string; rotulo: string; modo: "cobrir" | "pilula"; tem?: boolean; remover?: boolean; visivel?: boolean }) {
  const c = useEditor();
  if (!c?.imagens) return null;
  const { trocar, remover: rem, ocupado } = c.imagens;
  const bloqueado = !!ocupado || !!c.busy;
  const botao = (
    <label className={`ed-foto ed-foto-${modo}${visivel ? " visivel" : ""}`} aria-disabled={bloqueado} title={rotulo}>
      <span>{ocupado === slot ? "A enviar..." : rotulo}</span>
      <input type="file" accept={TIPOS_IMAGEM} multiple={slot === "g:novo"} disabled={bloqueado} aria-label={rotulo}
        onChange={(e) => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; if (fs.length) trocar(slot, fs); }} />
    </label>
  );
  const x = remover && tem
    ? <button type="button" className={modo === "pilula" ? "ed-foto-rm" : "ed-foto-x"} disabled={bloqueado} aria-label="Remover esta foto" onClick={() => rem(slot)}>{modo === "pilula" ? "Remover foto" : "×"}</button>
    : null;
  return modo === "pilula" ? <div className="ed-foto-grupo">{botao}{x}</div> : <>{botao}{x}</>;
}
