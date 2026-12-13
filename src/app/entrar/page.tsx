import { redirect } from "next/navigation";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import PageHero from "@/components/PageHero";
import EntrarForm from "@/components/EntrarForm";
import { utilizador, destinoPorPapel, googleAtivo, proximoSeguro } from "@/lib/auth";
import { MARCA } from "@/lib/config";

export const metadata = { title: `Entrar | ${MARCA}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const ERROS: Record<string, string> = {
  link: "Não foi possível entrar com esse link. Peça um novo código.",
  google: "Não foi possível entrar com o Google. Tente outra vez ou use o email.",
  indisponivel: "O acesso à conta ainda não está ativo.",
};

export default async function Entrar({ searchParams }: { searchParams: Promise<{ erro?: string; next?: string }> }) {
  const params = await searchParams;
  const proximo = proximoSeguro(params.next);
  const u = await utilizador();
  if (u) redirect(proximo ?? destinoPorPapel(u.papel));
  const google = await googleAtivo();
  return (
    <>
      <Topo escuro />
      <main>
        <PageHero titulo="Entrar na sua conta" sub={proximo?.startsWith("/comprar") ? "Entre para finalizar a compra. Os dados que preencheu ficam guardados." : "Veja os seus sites, a data de renovação e peça alterações."} />
        <section className="sec"><div className="wrap estreito form-wrap"><EntrarForm proximo={proximo ?? undefined} google={google} erroInicial={ERROS[params.erro ?? ""]} /></div></section>
      </main>
      <Rodape />
    </>
  );
}
