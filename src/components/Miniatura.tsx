import { getTipo } from "@/lib/negocios";
import SiteView from "./SiteView";
import MiniLazy from "./MiniLazy";

// Mostra o site de exemplo em ponto pequeno (é o próprio template, não uma imagem).
export default function Miniatura({ tipoId, estilo, priority = false }: { tipoId: string; estilo?: string; priority?: boolean }) {
  const t = getTipo(tipoId)!;
  return (
    <MiniLazy className="mini-thumb" priority={priority}>
      <div className="mini-in"><SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "", facebook: "", tiktok: "", estilo, ...t.demo }} demo mini thumb mobileThumb desktopThumb /></div>
    </MiniLazy>
  );
}
