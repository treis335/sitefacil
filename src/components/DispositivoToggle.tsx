"use client";
import { useState } from "react";

export default function DispositivoToggle({ src, children }: { src: string; children: React.ReactNode }) {
  const [modo, setModo] = useState<"pc" | "tel">("pc");
  return (
    <>
      <div className="disp-toggle" role="group" aria-label="Pré-visualização do modelo">
        <span className="disp-toggle-label">VER COMO</span>
        <button type="button" className={modo === "pc" ? "on" : ""} aria-pressed={modo === "pc"} onClick={() => setModo("pc")}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3" width="15" height="10.5" rx="1.8" /><path d="M7 17h6M10 13.5V17" /></svg>
          <span>Computador</span>
        </button>
        <button type="button" className={modo === "tel" ? "on" : ""} aria-pressed={modo === "tel"} onClick={() => setModo("tel")}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5.5" y="1.8" width="9" height="16.4" rx="2" /><path d="M8.5 4h3M9 15.5h2" /></svg>
          <span>Telemóvel</span>
        </button>
      </div>
      {modo === "pc" ? children : (
        <div className="disp-palco">
          <div className="disp-palco-topo"><span>PRÉ-VISUALIZAÇÃO MOBILE</span><span>390 PX</span></div>
          <div className="disp-fone">
            <span className="disp-notch" aria-hidden="true" />
            <iframe src={src} title="Pré-visualização em telemóvel" />
          </div>
        </div>
      )}
    </>
  );
}
