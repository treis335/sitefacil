import Miniatura from "./Miniatura";

const SLIDES = [["mecanico", "moderno"], ["cabeleireiro", "elegante"], ["restaurante", "ousado"], ["pintor", "moderno"]] as const;

// Janela de browser que alterna entre exemplos de sites (só CSS, sem JavaScript).
export default function HeroDemo() {
  return (
    <div className="f-demo" aria-hidden>
      <div className="f-janela">
        <div className="f-barra"><i /><i /><i /><span>o-seu-negocio.pt</span></div>
        <div className="f-slides">
          {SLIDES.map(([t, e], i) => (
            <div key={t} className="f-slide" style={{ animationDelay: `${i * 5}s` }}><Miniatura tipoId={t} estilo={e} /></div>
          ))}
        </div>
      </div>
    </div>
  );
}
