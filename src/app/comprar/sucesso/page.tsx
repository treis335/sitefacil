import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { utilizador } from "@/lib/auth";
import Topo from "@/components/Topo";
import PageHero from "@/components/PageHero";
import Sucesso from "@/components/Sucesso";
import { MARCA } from "@/lib/config";

export const metadata: Metadata = {
  title: `Confirmação de pagamento | ${MARCA}`,
  description: "Consulte o estado da confirmação do seu pagamento.",
  robots: { index: false, follow: false },
};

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
      <main className="wrap estreito form-wrap"><Sucesso sessao={s} /></main>
    </>
  );
}
