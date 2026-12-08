import { redirect } from "next/navigation";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import PageHero from "@/components/PageHero";
import EntrarForm from "@/components/EntrarForm";
import { utilizador, destinoPorPapel } from "@/lib/auth";
import { MARCA } from "@/lib/config";

export const metadata = { title: `Entrar | ${MARCA}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const ERROS: Record<string, string> = {
  link: "O link expirou ou já foi usado. Peça um novo código.",
  google: "Não foi possível entrar com o Google. Tente outra vez ou use o email.",
  indisponivel: "O acesso à conta ainda não está ativo.",
};

export default async function Entrar({ searchParams }: { searchParams: { erro?: string } }) {
  const u = await utilizador();
  if (u) redirect(destinoPorPapel(u.papel));
  return (
    <>
      <Topo escuro />
      <main>
        <PageHero titulo="Entrar na sua conta" sub="Veja os seus sites, a data de renovação e peça alterações." />
        <section className="sec"><div className="wrap estreito form-wrap"><EntrarForm erroInicial={ERROS[searchParams.erro ?? ""]} /></div></section>
      </main>
      <Rodape />
    </>
  );
}
