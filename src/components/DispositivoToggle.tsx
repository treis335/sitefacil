"use client";
import { useState } from "react";

// Em ecrãs grandes, deixa ver o site no computador ou dentro de um telemóvel (página embebida, com o layout móvel real).
export default function DispositivoToggle({ src, children }: { src: string; children: React.ReactNode }) {
  const [modo, setModo] = useState<"pc" | "tel">("pc");
  return (
    <>
      <div className="disp-toggle" role="group" aria-label="Ver o site em">
        <button type="button" className={modo === "pc" ? "on" : ""} onClick={() => setModo("pc")}>Computador</button>
        <button type="button" className={modo === "tel" ? "on" : ""} onClick={() => setModo("tel")}>Telemóvel</button>
      </div>
      {modo === "pc" ? children : (
        <div className="disp-palco"><div className="disp-fone"><iframe src={src} title="Pré-visualização em telemóvel" /></div></div>
      )}
    </>
  );
}
