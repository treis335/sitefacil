"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getTipo } from "@/lib/negocios";
import { PRECO, RENOVACAO, siteUrl } from "@/lib/config";

const lerRef = () => {
  try {
    if (localStorage.getItem("sf_consent") !== "all") return "";
    const r = JSON.parse(localStorage.getItem("sf_ref") ?? "null");
    return r && Date.now() - r.t < 30 * 864e5 ? String(r.c) : "";
  } catch { return ""; }
};
import SiteView from "./SiteView";
import Topo from "./Topo";
import PageHero from "./PageHero";
import DispositivoToggle from "./DispositivoToggle";
import { EditorProvider } from "./Txt";
import { limparTextos } from "@/lib/textos";

export default function Comprar({ tipoId, estiloInicial = "moderno", emailInicial = "" }: { tipoId: string; estiloInicial?: string; emailInicial?: string }) {
  const tipo = getTipo(tipoId)!;
  const [passo, setPasso] = useState<"form" | "ver">("form");
  const logado = !!emailInicial;
  const [semSessao, setSemSessao] = useState(false);
  const [f, setF] = useState({ nome: "", cidade: "", telefone: "", email: "", morada: "", horario: "", instagram: "", facebook: "", tiktok: "", servicos: tipo.servicos.join("\n") });
  const estilo = estiloInicial; // o estilo já foi escolhido na página do modelo; não se muda aqui
  const [erro, setErro] = useState("");
  const [aCriar, setACriar] = useState(false);
  const [feito, setFeito] = useState<string | null>(null);
  const [contaOk, setContaOk] = useState(true);
  const [copiado, setCopiado] = useState(false);
  const [aceito, setAceito] = useState(false);
  const [imediato, setImediato] = useState(false);
  const [textos, setTextos] = useState<Record<string, string>>({});
  const [versao, setVersao] = useState(0);

  // Guarda o rascunho neste separador, para não perder o que já preencheu.
  const chave = `sf_rascunho_${tipoId}`;
  useEffect(() => {
    try { const r = sessionStorage.getItem(chave); if (r) { const d = JSON.parse(r); if (d.f) setF((a) => { const { emailConta: _x, ...resto } = d.f; void _x; return { ...a, ...resto }; }); if (d.textos) setTextos(limparTextos(d.textos)); if (d.passo === "ver") setPasso("ver"); } } catch {}
  }, [chave]);
  useEffect(() => { try { sessionStorage.setItem(chave, JSON.stringify({ f, passo, textos })); } catch {} }, [chave, f, passo, textos]);
  const absoluto = (u: string) => (u.startsWith("/") ? window.location.origin + u : u);
  async function copiar(u: string) {
    try { await navigator.clipboard.writeText(absoluto(u)); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch {}
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const dados = { tipo: tipo.id, estilo, ...f, descricao: tipo.demo.descricao, textos, servicos: f.servicos.split("\n").map((s) => s.trim()).filter(Boolean) };

  async function comprar() {
    setErro(""); setACriar(true);
    try {
      const r = await fetch("/api/sites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...dados, ref: lerRef(), aceito: true }) });
      const d = await r.json();
      if (r.status === 401) setSemSessao(true);
      if (!r.ok) throw new Error(d.erro);
      setContaOk(d.contaOk !== false);
      setFeito(siteUrl(d.slug));
      try { sessionStorage.removeItem(chave); } catch {}
    } catch (e) {
      setErro((e as Error).message || "Não foi possível criar o site. Tente outra vez.");
    }
    setACriar(false);
  }

  const progresso = (
    <div className="progresso" aria-label={`Passo ${passo === "form" ? 1 : 2} de 2`}>
      <span className="on" /><span className={passo === "ver" ? "on" : ""} />
    </div>
  );

  if (passo === "ver")
    return (
      <>
        <Topo escuro />
        <PageHero titulo="Confirme o seu site" sub="Veja como fica com os seus dados. Se estiver tudo certo, finalize a compra.">{progresso}<p className="aviso-preco">Preço: {PRECO} € com o 1.º ano de alojamento incluído. A partir do 2.º ano, {RENOVACAO} € por ano.</p></PageHero>
        <div className="wrap estreito ed-dica">
          <p><b>Pode alterar os textos.</b> Clique em qualquer título ou texto do site e escreva por cima. Na vista Telemóvel vê o resultado; para editar, use a vista Computador.</p>
          {Object.keys(textos).length > 0 && <button type="button" className="btn btn-sec btn-sm" onClick={() => { setTextos({}); setVersao((v) => v + 1); }}>Repor os textos originais</button>}
        </div>
        <DispositivoToggle src={`/embed/${tipo.id}?estilo=${estilo}&d=${encodeURIComponent(JSON.stringify(dados))}`}>
          <div className="moldura"><div className="moldura-in">
            <EditorProvider versao={versao} onTexto={(k, v) => setTextos((a) => { const n = { ...a }; if (v === null) delete n[k]; else n[k] = v; return n; })}>
              <SiteView data={dados} preview editavel />
            </EditorProvider>
          </div></div>
        </DispositivoToggle>
        <div className="wrap estreito consent-box">
          <label className="check-linha"><input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} /><span>Li e aceito os <Link href="/termos" target="_blank">Termos e Condições</Link> e a <Link href="/privacidade" target="_blank">Política de Privacidade</Link>.</span></label>
          <label className="check-linha"><input type="checkbox" checked={imediato} onChange={(e) => setImediato(e.target.checked)} /><span>Peço que o site seja publicado de imediato e reconheço que, depois de o serviço estar totalmente executado, perco o direito de livre resolução (nos termos da lei).</span></label>
        </div>
        <div className="wrap estreito consent-box">
          {logado && !semSessao
            ? <p className="nota">Está a comprar com a conta <b>{emailInicial}</b>. O site fica nessa conta.</p>
            : (<div className="entrar-compra"><p><b>Para finalizar, entre na sua conta.</b> É rápido (Google ou código por email) e os dados que preencheu ficam guardados.</p><Link className="btn" href={`/entrar?next=${encodeURIComponent(`/comprar/${tipo.id}?estilo=${estilo}`)}`}>Entrar para comprar</Link></div>)}
        </div>
        <div className="barra-compra">
          <div className="wrap barra-in">
            <div className="barra-txt"><strong>{PRECO} €</strong><span>{erro ? <b className="erro">{erro}</b> : !logado || semSessao ? "Entre na sua conta para comprar" : !aceito || !imediato ? "Aceite as condições para continuar" : `1.º ano incluído, depois ${RENOVACAO} €/ano`}</span></div>
            <div className="linha">
              <button className="btn btn-sec" onClick={() => setPasso("form")}>Corrigir dados</button>
              <button className="btn" onClick={comprar} disabled={aCriar || !aceito || !imediato || !logado || semSessao}>{aCriar ? "A criar o site…" : "Comprar"}</button>
            </div>
          </div>
        </div>
        {feito && (
          <div className="modal-fundo">
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="m-t">
              <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden><circle cx="28" cy="28" r="28" fill="#1F9D6B" /><path d="M17 29l8 8 14-16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <h2 id="m-t">Pagamento de teste concluído</h2>
              <p>Nenhum valor foi cobrado. O seu site já está online.</p>
              <a className="btn btn-grande" href={feito}>Ver o meu site</a>
              <div className="linha modal-acoes">
                <button type="button" className="btn btn-sec btn-sm" onClick={() => copiar(feito)}>{copiado ? "Copiado" : "Copiar link"}</button>
                <a className="btn btn-sec btn-sm" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent("O meu novo site: " + absoluto(feito))}`}>Enviar por WhatsApp</a>
              </div>
              <p className="nota">{feito}</p>
              {contaOk
                ? <p className="nota">O site já está na sua conta. <a href="/conta">Ver a minha conta</a>, onde vê o estado e a renovação, e pode alterar os textos do site quando quiser.</p>
                : <p className="erro" role="alert">O site foi criado, mas não ficou ligado à sua conta. Guarde este endereço e fale connosco para o associarmos.</p>}
            </div>
          </div>
        )}
      </>
    );

  return (
    <>
      <Topo escuro />
      <PageHero titulo="Os dados do seu negócio" sub="Preencha o essencial. Só demora um minuto.">{progresso}</PageHero>
      <main className="wrap estreito form-wrap">
        <form className="form form-card" onSubmit={(e) => { e.preventDefault(); setPasso("ver"); }}>
          <label>Nome do negócio<input required autoComplete="organization" value={f.nome} onChange={set("nome")} /></label>
          <div className="duplo">
            <label>Cidade<input required value={f.cidade} onChange={set("cidade")} /></label>
            <label>Telefone<input required type="tel" autoComplete="tel" value={f.telefone} onChange={set("telefone")} /></label>
          </div>
          <label>Email do negócio <small>(opcional, aparece no site)</small><input type="email" value={f.email} onChange={set("email")} /></label>
          <label>Morada <small>(opcional)</small><input value={f.morada} onChange={set("morada")} /></label>
          <label>Horário <small>(opcional)</small><input placeholder="Seg-Sex 9h-18h" value={f.horario} onChange={set("horario")} /></label>
          <fieldset className="redes-campos"><legend>Redes sociais <small>(opcional)</small></legend>
            <label>Instagram<input placeholder="@onegocio" value={f.instagram} onChange={set("instagram")} /></label>
            <label>Facebook<input placeholder="facebook.com/onegocio" value={f.facebook} onChange={set("facebook")} /></label>
            <label>TikTok<input placeholder="@onegocio" value={f.tiktok} onChange={set("tiktok")} /></label>
          </fieldset>
          <label>Os seus serviços <small>(um por linha)</small><textarea rows={6} value={f.servicos} onChange={set("servicos")} /></label>
          <div className="linha">
            <Link className="btn btn-sec" href={`/modelo/${tipo.id}?estilo=${estilo}`}>Voltar</Link>
            <button className="btn btn-grande">Ver o meu site</button>
          </div>
        </form>
      </main>
    </>
  );
}
