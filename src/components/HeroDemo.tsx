import Miniatura from "./Miniatura";

const JANELA = [["mecanico", "moderno"], ["cabeleireiro", "elegante"], ["restaurante", "ousado"], ["pintor", "moderno"]] as const;
const FONE = [["lavandaria", "moderno"], ["restaurante", "elegante"]] as const;

// Janela de browser e telemóvel que alternam entre exemplos de sites (só CSS).
// O telemóvel usa uma página embebida para mostrar mesmo a versão de telemóvel do site.
export default function HeroDemo() {
  return (
    <div className="f-demo" aria-hidden>
      <div className="f-janela">
        <div className="f-barra"><i /><i /><i /><span>o-seu-negocio.pt</span></div>
        <div className="f-slides">
          {JANELA.map(([t, e], i) => (<div key={t} className="f-slide" style={{ animationDelay: `${i * 5}s` }}><Miniatura tipoId={t} estilo={e} /></div>))}
        </div>
      </div>
      <div className="f-fone">
        <div className="f-fone-tela">
          {FONE.map(([t, e], i) => (
            <div key={t} className="f-slide f-slide-2" style={{ animationDelay: `${i * 5}s` }}>
              <iframe src={`/embed/${t}?estilo=${e}`} title="" tabIndex={-1} loading={i === 0 ? "eager" : "lazy"} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
