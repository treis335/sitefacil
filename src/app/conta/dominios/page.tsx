import Link from "next/link";
import { redirect } from "next/navigation";
import { utilizador } from "@/lib/auth";
import { carregarConta } from "@/lib/conta";
import PesquisaDominios from "@/components/PesquisaDominios";

export const metadata = {
  title: "Os meus domínios | SiteFácil",
  robots: { index: false, follow: false },
};

export default async function Dominios({ searchParams }: { searchParams: Promise<{ nome?: string; siteId?: string }> }) {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const [{ nome = "", siteId = "" }, { sites }] = await Promise.all([
    searchParams,
    carregarConta(u.sb, { compras: false, pedidos: false }),
  ]);
  // O site só é aceite como selecionado se pertencer à conta autenticada.
  const siteSelecionado = sites.find((site) => site.id === siteId);
  const nomeInicial = siteSelecionado?.dados.nome ?? nome;

  return (
    <>
      <header className="dom-cabecalho">
        <p className="dom-etiqueta">O endereço do seu negócio</p>
        <h1>Os meus domínios</h1>
        <p>Encontre o endereço ideal para o seu negócio. Tratamos da parte técnica para o ligar ao seu site.</p>
      </header>

      <section className="pcard dominio-site">
        <div className="dominio-site-cab">
          <div>
            <p className="dom-etiqueta">Primeiro passo</p>
            <h3>{siteSelecionado ? "Domínio para este site" : "A que site pretende ligar o domínio?"}</h3>
            <p className="nota">{siteSelecionado ? siteSelecionado.dados.nome : "Escolha um dos seus sites. Assim, o domínio fica associado ao projeto certo."}</p>
          </div>
          {siteSelecionado && <Link className="btn btn-sm btn-sec" href="/conta/dominios">Alterar site</Link>}
        </div>
        {siteSelecionado ? (
          <p className="nota">Está a pesquisar um endereço para <strong>{siteSelecionado.dados.nome}</strong>.</p>
        ) : sites.length > 0 ? (
          <div className="pgrid">
            {sites.map((site) => (
              <Link className="pcard" key={site.id} href={`/conta/dominios?siteId=${encodeURIComponent(site.id)}`}>
                <strong>{site.dados.nome}</strong>
                <span className="nota">{site.dados.cidade} · {site.dominios.length > 0 ? `${site.dominios.length} domínio(s) associado(s)` : "Ainda sem domínio próprio"}</span>
                <span className="psite-ver">Escolher este site →</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="nota">Ainda não tem sites nesta conta. <Link href="/modelos">Crie primeiro o seu site</Link> e depois poderá associar-lhe um domínio.</p>
        )}
      </section>

      {siteSelecionado && <PesquisaDominios nomeInicial={nomeInicial} />}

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
