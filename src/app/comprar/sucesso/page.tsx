import { redirect } from "next/navigation";
import { utilizador } from "@/lib/auth";
import Topo from "@/components/Topo";
import PageHero from "@/components/PageHero";
import Sucesso from "@/components/Sucesso";

export const dynamic = "force-dynamic";

export default async function SucessoPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const params = await searchParams;
  const s = params.s ?? "";
  return (
    <>
      <Topo escuro />
      <PageHero titulo="O seu pagamento" sub="Estamos a confirmar com o Stripe. Não feche esta página." />
      <main className="wrap estreito form-wrap"><Sucesso key={s} sessao={s} /></main>
    </>
  );
}
