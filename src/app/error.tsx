"use client";

export default function Erro({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="wrap estreito vazio">
      <h1>Algo correu mal</h1>
      <p className="sub">Não foi possível carregar esta página. Tente outra vez daqui a um momento.</p>
      <button className="btn btn-grande" onClick={reset}>Tentar de novo</button>
    </main>
  );
}
