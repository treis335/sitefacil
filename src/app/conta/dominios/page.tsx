import { redirect } from "next/navigation";
import { utilizador } from "@/lib/auth";
import PesquisaDominios from "@/components/PesquisaDominios";

export const metadata = {
  title: "Os meus domínios | SiteFácil",
  robots: { index: false, follow: false },
};

export default async function Dominios({ searchParams }: { searchParams: Promise<{ nome?: string }> }) {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const { nome = "" } = await searchParams;

  return (
    <>
      <header className="dom-cabecalho">
        <p className="dom-etiqueta">O endereço do seu negócio</p>
        <h1>Os meus domínios</h1>
        <p>Encontre o endereço ideal para o seu negócio. Tratamos da parte técnica para o ligar ao seu site.</p>
      </header>
      <PesquisaDominios nomeInicial={nome} />
      <section className="dom-como">
        <h2>Tratamos de tudo por si</h2>
        <ol>
          <li><strong>Escolhe o domínio</strong><span>Pesquise o nome que pretende para o seu negócio.</span></li>
          <li><strong>Compra na sua conta</strong><span>Sem criar outra conta ou sair do SiteFácil.</span></li>
          <li><strong>Fica ligado ao site</strong><span>Configuramos o domínio e o certificado de segurança.</span></li>
        </ol>
      </section>
      <p className="nota">A compra de domínios ainda não está ativa. Não será cobrado qualquer valor nesta fase.</p>
    </>
  );
}
