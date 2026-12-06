// Template ÚNICO de todos os sites. Cor, textos, ícone e fotos vêm do tipo de negócio.
import type { SiteData } from "@/lib/types";
import { getTipo, NEGOCIOS, VANTAGENS, foto } from "@/lib/negocios";
import { COM_FOTOS, MARCA } from "@/lib/config";
import Ico from "./Icones";

const rede = (r: "instagram" | "facebook" | "tiktok", v?: string) => {
  const t = (v ?? "").trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t)) return t;
  const h = t.replace(/^@/, "").replace(/^(www\.)?(instagram|facebook|tiktok)\.com\/@?/i, "");
  return r === "tiktok" ? `https://www.tiktok.com/@${h}` : `https://www.${r}.com/${h}`;
};

const COMO: [string, string][] = [
  ["Fale connosco", "Ligue ou envie uma mensagem no WhatsApp."],
  ["Combinamos os detalhes", "Explicamos o que é preciso e quanto custa."],
  ["Tratamos de tudo", "Serviço feito com cuidado e sem complicações."],
];

export default function SiteView({ data, preview, demo }: { data: SiteData; preview?: boolean; demo?: boolean }) {
  const tipo = getTipo(data.tipo) ?? NEGOCIOS[0];
  const tel = data.telefone.replace(/\D/g, "");
  const redes = (["instagram", "facebook", "tiktok"] as const).map((r) => [r, rede(r, data[r])] as const).filter(([, u]) => u);
  const mapa = data.morada ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${data.morada}, ${data.cidade}`)}` : "";
  const img = (n: string) => ({ backgroundImage: `url(${foto(tipo.id, n)})` });
  const real = !preview && !demo;

  return (
    <div className={`site${real ? " site-real" : ""}`} style={{ ["--cor" as string]: tipo.cor }}>
      {preview && <div className="st-aviso">Pré-visualização do seu site</div>}

      <header className="st-topo">
        <div className="st-w st-topo-in">
          <strong className="st-nome">{data.nome}</strong>
          <nav className="st-nav"><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a>{COM_FOTOS && <a href="#galeria">Galeria</a>}<a href="#contacto">Contacto</a></nav>
          <a className="st-btn st-btn-peq" href={`tel:${tel}`}><Ico n="telefone" size={18} />Ligar</a>
        </div>
      </header>

      <section className="st-hero">
        {COM_FOTOS && <div className="st-foto" style={img("hero")} />}
        <div className="st-w st-hero-in">
          <span className="st-chip"><Ico n="pin" size={16} />{data.cidade}</span>
          <h1>{tipo.titulo(data.nome, data.cidade)}</h1>
          <p>{data.descricao}</p>
          <div className="st-botoes">
            <a className="st-btn st-btn-grande" href={`tel:${tel}`}><Ico n="telefone" size={20} />Ligar agora</a>
            <a className="st-btn st-btn-grande st-btn-vazio" href={`https://wa.me/${tel}`}><Ico n="whatsapp" size={20} />WhatsApp</a>
          </div>
        </div>
      </section>

      <div className="st-w">
        <div className="st-info">
          <a href={`tel:${tel}`}><span className="st-ic"><Ico n="telefone" /></span><div><small>Telefone</small><strong>{data.telefone}</strong></div></a>
          {data.horario && <div><span className="st-ic"><Ico n="relogio" /></span><div><small>Horário</small><strong>{data.horario}</strong></div></div>}
          <div><span className="st-ic"><Ico n="pin" /></span><div><small>Onde estamos</small><strong>{data.morada || data.cidade}</strong></div></div>
        </div>
      </div>

      <section id="servicos" className="st-sec">
        <div className="st-w">
          <h2>Os nossos serviços</h2>
          <p className="st-sub">Tudo o que precisa, num só sítio e com atendimento direto.</p>
          <div className="st-serv">
            {data.servicos.map((s) => (<div key={s} className="st-servico"><span className="st-ic"><Ico n={tipo.id} /></span><strong>{s}</strong></div>))}
          </div>
        </div>
      </section>

      <section id="sobre" className="st-sec st-alt">
        <div className="st-w st-sobre">
          <div className="st-ilus st-ilus-grande"><span><Ico n={tipo.id} size={72} /></span>{COM_FOTOS && <div className="st-foto" style={img("sobre")} />}<div className="st-selo"><strong>{data.cidade}</strong><small>Atendimento local</small></div></div>
          <div>
            <h2>Sobre {data.nome}</h2>
            <p className="st-texto">{data.descricao}</p>
            <ul className="st-vants">
              {(VANTAGENS[tipo.id] ?? []).map(([t, d]) => (<li key={t}><span className="st-ic st-ic-peq"><Ico n="visto" size={18} /></span><div><strong>{t}</strong><small>{d}</small></div></li>))}
            </ul>
          </div>
        </div>
      </section>

      <section className="st-sec">
        <div className="st-w">
          <h2>Como trabalhamos</h2>
          <ol className="st-passos">
            {COMO.map(([t, d], i) => (<li key={t}><span className="st-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>))}
          </ol>
        </div>
      </section>

      {COM_FOTOS && (
        <section id="galeria" className="st-sec st-alt">
          <div className="st-w">
            <h2>O nosso trabalho</h2>
            <div className="st-gal">{["1", "2", "3", "4"].map((n) => (<div key={n} className="st-ilus"><span><Ico n={tipo.id} size={40} /></span><div className="st-foto" style={img(n)} role="img" aria-label={`Foto ${n}`} /></div>))}</div>
          </div>
        </section>
      )}

      <section className="st-cta">
        <div className="st-w st-cta-in">
          <div><h2>Precisa de ajuda? Fale com {data.nome}.</h2><p>Respondemos depressa e sem compromisso.</p></div>
          <div className="st-botoes">
            <a className="st-btn st-btn-branco" href={`tel:${tel}`}><Ico n="telefone" size={20} />Ligar agora</a>
            <a className="st-btn st-btn-vazio" href={`https://wa.me/${tel}`}><Ico n="whatsapp" size={20} />WhatsApp</a>
          </div>
        </div>
      </section>

      <section id="contacto" className="st-sec">
        <div className="st-w">
          <h2>Contacte-nos</h2>
          <div className="st-contacto">
            <div className="st-lista">
              <a className="st-linha" href={`tel:${tel}`}><Ico n="telefone" size={20} />{data.telefone}</a>
              {data.email && <a className="st-linha" href={`mailto:${data.email}`}><Ico n="email" size={20} />{data.email}</a>}
              {data.morada && <p className="st-linha"><Ico n="pin" size={20} />{data.morada}, {data.cidade}</p>}
              {data.horario && <p className="st-linha"><Ico n="relogio" size={20} />{data.horario}</p>}
            </div>
            <div className="st-lista">
              <div className="st-botoes">
                <a className="st-btn" href={`https://wa.me/${tel}`}><Ico n="whatsapp" size={20} />Falar no WhatsApp</a>
                {mapa && <a className="st-btn st-btn-escuro" href={mapa} target="_blank" rel="noreferrer"><Ico n="pin" size={20} />Ver no mapa</a>}
              </div>
              {redes.length > 0 && (<div className="st-redes"><span>Siga-nos</span>{redes.map(([r, u]) => (<a key={r} href={u} target="_blank" rel="noreferrer" aria-label={r}><Ico n={r} size={22} /></a>))}</div>)}
            </div>
          </div>
        </div>
      </section>

      <footer className="st-rodape">
        <div className="st-w">
          <strong>{data.nome}</strong>
          <span>© {new Date().getFullYear()} {data.nome}. Site criado com {MARCA}.</span>
        </div>
      </footer>

      {real && (<div className="st-acoes"><a href={`tel:${tel}`}><Ico n="telefone" size={20} />Ligar</a><a href={`https://wa.me/${tel}`}><Ico n="whatsapp" size={20} />WhatsApp</a></div>)}
    </div>
  );
}
