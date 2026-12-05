// Template ÚNICO usado por todos os sites. A cor e os textos vêm do tipo de negócio.
import type { SiteData } from "@/lib/types";
import { getTipo, NEGOCIOS } from "@/lib/negocios";

export default function SiteView({ data, preview }: { data: SiteData; preview?: boolean }) {
  const tipo = getTipo(data.tipo) ?? NEGOCIOS[0];
  const tel = data.telefone.replace(/\D/g, "");
  return (
    <div className="site" style={{ ["--cor" as string]: tipo.cor }}>
      {preview && <div className="site-aviso">Pré-visualização do seu site</div>}
      <header className="site-topo">
        <strong>{data.nome}</strong>
        <a href={`tel:${tel}`}>{data.telefone}</a>
      </header>
      <section className="site-hero">
        <h1>{tipo.titulo(data.nome, data.cidade)}</h1>
        <p>{data.descricao}</p>
        <div className="site-botoes">
          <a className="site-btn" href={`tel:${tel}`}>Ligar agora</a>
          <a className="site-btn site-btn-sec" href={`https://wa.me/${tel}`}>WhatsApp</a>
        </div>
      </section>
      <section className="site-bloco">
        <h2>Serviços</h2>
        <ul>{data.servicos.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
      <section className="site-bloco">
        <h2>Contacto</h2>
        {data.morada && <p>{data.morada}, {data.cidade}</p>}
        {data.horario && <p>Horário: {data.horario}</p>}
        <p>{data.telefone}{data.email ? ` · ${data.email}` : ""}</p>
      </section>
      <footer className="site-rodape">© {new Date().getFullYear()} {data.nome}</footer>
    </div>
  );
}
