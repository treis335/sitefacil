"use client";
import { CHAVE_COR, PALETA, corClara, corValida } from "@/lib/cor";

export default function SeletorCor({ textos, original, onChange }: { textos: Record<string, string>; original: string; onChange: (hex: string | null) => void }) {
  const atual = corValida(textos[CHAVE_COR]) ? textos[CHAVE_COR].toLowerCase() : null;
  const mostra = atual ?? original;
  return (
    <div className="cor-sel">
      <div className="cor-linha" role="group" aria-label="Cor do site">
        {PALETA.map((c) => (
          <button key={c} type="button" className={`cor-bola${mostra.toLowerCase() === c ? " ativa" : ""}`} style={{ background: c }} aria-label={`Usar a cor ${c}`} aria-pressed={mostra.toLowerCase() === c} onClick={() => onChange(c)} />
        ))}
        <label className="cor-outra">Outra cor<input type="color" value={mostra} onChange={(e) => onChange(e.target.value)} /></label>
        {atual && <button type="button" className="btn btn-sec btn-sm" onClick={() => onChange(null)}>Cor original</button>}
      </div>
      {atual && corClara(atual) && <p className="nota">Esta cor é muito clara: escurecemo-la um pouco no site para o texto branco dos botões se ler bem.</p>}
    </div>
  );
}
