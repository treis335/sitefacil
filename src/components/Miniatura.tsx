import { getTipo } from "@/lib/negocios";
import SiteView from "./SiteView";

// Mostra o site de exemplo em ponto pequeno (é o próprio template, não uma imagem).
export default function Miniatura({ tipoId }: { tipoId: string }) {
  const t = getTipo(tipoId)!;
  return (
    <div className="mini" aria-hidden>
      <div className="mini-in"><SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "", facebook: "", tiktok: "", ...t.demo }} demo /></div>
    </div>
  );
}
