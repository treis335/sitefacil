export default function Loading() {
  return (
    <main className="sec"><div className="wrap esq" aria-busy="true" aria-label="A carregar">
      <i style={{ height: 120, marginTop: 70 }} />
      <div className="cartoes">{Array.from({ length: 6 }).map((_, k) => (<i key={k} style={{ height: 300 }} />))}</div>
    </div></main>
  );
}
