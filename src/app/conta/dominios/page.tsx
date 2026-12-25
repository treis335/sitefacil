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
  const [{ nome = "", siteId = "" }, { sites, erroSites, erroDominios }] = await Promise.all([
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
        <p>Pesquise nomes e compare preços de registo e renovação. A compra e a ligação automática ainda estão a ser preparadas.</p>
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
        {erroSites ? (
          <p className="nota" role="alert">Não foi possível carregar os seus sites. Atualize a página dentro de momentos. Não precisa de criar outro site.</p>
        ) : siteSelecionado ? (
          <p className="nota">Está a pesquisar um endereço para <strong>{siteSelecionado.dados.nome}</strong>.</p>
        ) : sites.length > 0 ? (
          <div className="pgrid">
            {sites.map((site) => (
              <Link className="pcard" key={site.id} href={`/conta/dominios?siteId=${encodeURIComponent(site.id)}`}>
                <strong>{site.dados.nome}</strong>
                <span className="nota">{site.dados.cidade} · {erroDominios ? "Não foi possível consultar os domínios associados" : site.dominios.length > 0 ? `${site.dominios.length} domínio(s) associado(s)` : "Ainda sem domínio próprio"}</span>
                <span className="psite-ver">Escolher este site →</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="nota">Ainda não tem sites nesta conta. <Link href="/modelos">Crie primeiro o seu site</Link> e depois poderá associar-lhe um domínio.</p>
        )}
      </section>

      {erroDominios && !erroSites && <p className="nota" role="alert">Não foi possível consultar os domínios já associados. A pesquisa de disponibilidade continua separada desta consulta.</p>}
      {siteSelecionado && !erroSites && <PesquisaDominios nomeInicial={nomeInicial} />}

      <section className="dom-como">
        <h2>Como funciona nesta fase</h2>
        <ol>
          <li><strong>Pesquise o nome</strong><span>Consulte a disponibilidade atual de .pt e .com. A pesquisa não reserva o domínio e a disponibilidade pode mudar.</span></li>
          <li><strong>Compare os custos</strong><span>Veja separadamente o preço de registo e o preço de renovação anual. O valor final terá de ser confirmado novamente antes de qualquer compra.</span></li>
          <li><strong>Registo após ativação</strong><span>A compra, a confirmação do titular e a ligação DNS/SSL ainda não estão ativas. Quando estiverem prontas, o domínio será registado em nome do cliente.</span></li>
        </ol>
      </section>
      <p className="nota" role="status">A pesquisa é apenas informativa. A compra e o registo de domínios ainda não estão ativos: não é criado qualquer pedido, reserva ou cobrança nesta fase.</p>
    </>
  );
}
