import { getTipo } from "@/lib/negocios";
import SiteView from "./SiteView";

// Mostra o site de exemplo em ponto pequeno (é o próprio template, não uma imagem).
export default function Miniatura({ tipoId, tela = "desktop" }: { tipoId: string; tela?: "desktop" | "telemovel" }) {
  const t = getTipo(tipoId)!;
  return (
    <div className={`mini${tela === "telemovel" ? " mini-tel" : ""}`} aria-hidden>
      <div className="mini-in"><SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "", facebook: "", tiktok: "", ...t.demo }} demo /></div>
    </div>
  );
}
