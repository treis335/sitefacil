import Link from "next/link";
import Miniatura from "./Miniatura";
import { getTipo } from "@/lib/negocios";

const ITENS = [["mecanico", "moderno"], ["cabeleireiro", "elegante"], ["restaurante", "ousado"], ["lavandaria", "moderno"], ["construcao", "elegante"], ["jardinagem", "moderno"]] as const;

// Faixa de modelos em movimento (duplicada para o ciclo ser contínuo).
export default function Showcase() {
  const cartao = ([t, e]: readonly [string, string], k: string) => (
    <Link key={k} href={`/modelo/${t}?estilo=${e}`} className="f-sc" tabIndex={k.startsWith("b") ? -1 : 0} aria-hidden={k.startsWith("b")}>
      <Miniatura tipoId={t} estilo={e} />
      <div className="f-sc-info"><strong>{getTipo(t)?.nome}</strong><span>Ver exemplo</span></div>
    </Link>
  );
  return (
    <div className="f-show">
      <div className="f-track">{ITENS.map((x) => cartao(x, "a" + x[0]))}{ITENS.map((x) => cartao(x, "b" + x[0]))}</div>
    </div>
  );
}
