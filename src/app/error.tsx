"use client";
import PageHero from "@/components/PageHero";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <PageHero cheio titulo="Algo correu mal" sub="Não foi possível carregar esta página. Tente outra vez daqui a um momento.">
      <p style={{ marginTop: 28 }}><button className="btn btn-grande" onClick={reset}>Tentar de novo</button></p>
    </PageHero>
  );
}
