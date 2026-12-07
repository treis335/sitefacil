// Cabeçalho escuro das páginas interiores, com o mesmo estilo da capa.
export default function PageHero({ titulo, sub, children, cheio }: { titulo: string; sub?: React.ReactNode; children?: React.ReactNode; cheio?: boolean }) {
  return (
    <section className={`ph${cheio ? " ph-cheio" : ""}`}>
      <span className="f-glow f-g1" /><span className="f-glow f-g2" />
      <div className="wrap ph-in">
        <h1>{titulo}</h1>
        {sub && <p>{sub}</p>}
        {children}
      </div>
    </section>
  );
}
