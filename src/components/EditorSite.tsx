"use client";
import { useEffect, useRef, useState } from "react";
import SiteView from "./SiteView";
import SeletorCor from "./SeletorCor";
import { CHAVE_COR } from "@/lib/cor";
import { EditorProvider } from "./Txt";
import { ESTILOS, NEGOCIOS } from "@/lib/negocios";
import { limparDados, type DadosEditaveis } from "@/lib/dadosSite";
import { MAX_GALERIA, aplicarMovimento, aplicarRemocao, aplicarTroca, itensGaleria, listaGaleria, maxPx, tipoDoSlot, vagasGaleria, type Imagens } from "@/lib/imagens";
import { fotosDe } from "@/lib/fotos";
import { redimensionar } from "@/lib/redimensionar";
import type { SiteData } from "@/lib/types";

const chave = (t: Record<string, string>) => JSON.stringify(Object.keys(t).sort().map((k) => [k, t[k]]));
const campos = (d: SiteData): DadosEditaveis => ({ nome: d.nome, cidade: d.cidade, telefone: d.telefone, email: d.email, morada: d.morada, horario: d.horario, instagram: d.instagram, facebook: d.facebook, tiktok: d.tiktok, servicos: d.servicos, estilo: d.estilo ?? "moderno" });
const linhas = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const TIPOS_IMAGEM = "image/jpeg,image/png,image/webp";
const resumoServicos = (s: string) => {
  const vistos = new Set<string>();
  let longos = 0;
  for (const linha of s.split("\n")) {
    const limpa = linha.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
    if (!limpa) continue;
    if (limpa.length > 60) longos++;
    vistos.add(limpa.slice(0, 60).toLowerCase());
  }
  return { total: vistos.size, longos };
};

// Editor de um site já comprado: dados do negócio num painel e textos clicando no próprio site. Tudo se guarda junto.
const COR_BASE: Record<string, string> = Object.fromEntries(NEGOCIOS.map((n) => [n.id, n.cor]));

export default function EditorSite({ siteId, dados, inicial, imagens, imagensAtivas, endereco }: { siteId: string; dados: SiteData; inicial: Record<string, string>; imagens: Imagens; imagensAtivas: boolean; endereco: string }) {
  const [textos, setTextos] = useState(inicial);
  const [guardado, setGuardado] = useState(inicial);
  const [c, setC] = useState<DadosEditaveis>(campos(dados));
  const [servTxt, setServTxt] = useState(dados.servicos.join("\n"));
  const [guardadoC, setGuardadoC] = useState<DadosEditaveis>(campos(dados));
  const [im, setIm] = useState<Imagens>(imagens);
  const [guardadoIm, setGuardadoIm] = useState<Imagens>(imagens);
  const [ocupado, setOcupado] = useState<string | null>(null); // lugar da foto que está a ser enviada
  const uploadLock = useRef(false);
  const saveLock = useRef(false);
  const aEnviar = ocupado !== null;
  const exemplos = fotosDe(dados.tipo)?.galeria; // fotos de série da galeria: ficam, a não ser que a pessoa as troque ou remova
  const nEx = exemplos?.length ?? 0;
  const cheia = listaGaleria(im, nEx).length >= MAX_GALERIA;
  const [erroIm, setErroIm] = useState("");
  const [versao, setVersao] = useState(0);
  const [aGuardar, setAGuardar] = useState(false);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");

  const atual: DadosEditaveis = { ...c, servicos: linhas(servTxt) };
  const resumo = resumoServicos(servTxt);
  const numeroServicos = resumo.total;
  const servicosValidos = numeroServicos >= 1 && numeroServicos <= 12 && resumo.longos === 0;
  const validacaoDados = limparDados(atual);
  const erroDados = "erro" in validacaoDados ? validacaoDados.erro : "";
  const dadosValidos = !erroDados;
  const textosAlterados = chave(textos) !== chave(guardado);
  const dadosAlterados = JSON.stringify(atual) !== JSON.stringify(guardadoC);
  const imagensAlteradas = JSON.stringify(im) !== JSON.stringify(guardadoIm);
  const areasAlteradas = [
    textosAlterados && "textos e cores",
    dadosAlterados && "dados do negócio",
    imagensAlteradas && "fotografias",
  ].filter((x): x is string => Boolean(x));
  const descricaoAlteracoes = areasAlteradas.join(", ");
  const alterado = areasAlteradas.length > 0;

  useEffect(() => {
    if (!alterado) return;
    const f = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [alterado]);

  const set = (k: keyof DadosEditaveis) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { if (aGuardar || saveLock.current) return; setMsg(""); setErro(""); setC((a) => ({ ...a, [k]: e.target.value })); };

  function mudarServicos(v: string) {
    if (aGuardar || saveLock.current) return;
    setMsg(""); setErro("");
    const antes = linhas(servTxt), depois = linhas(v);
    // Um serviço que mudou de sítio ou de nome deixa de ter o texto antigo (que estava ligado à posição).
    setTextos((t) => Object.fromEntries(Object.entries(t).filter(([k]) => { const m = /^serv\.(\d+)\./.exec(k); return !m || antes[Number(m[1])] === depois[Number(m[1])]; })));
    setServTxt(v);
  }

  async function enviar(f: File, tipo: "logo" | "hero" | "sobre" | "galeria"): Promise<string> {
    const blob = await redimensionar(f, maxPx(tipo), tipo === "logo");
    const fd = new FormData();
    fd.append("siteId", siteId); fd.append("tipo", tipo); fd.append("file", blob, "imagem");
    const r = await fetch("/api/conta/imagem", { method: "POST", body: fd });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.erro || "Não foi possível enviar a imagem.");
    return d.url as string;
  }

  // Chamado pelo próprio site (clicar numa foto) e pelo painel de fotos.
  async function trocar(slot: string, ficheiros: File[]) {
    if (aGuardar || uploadLock.current || saveLock.current) return;
    uploadLock.current = true;
    setErroIm(""); setMsg(""); setOcupado(slot);
    try {
      let lista = ficheiros;
      if (slot === "g:novo") {
        const livres = vagasGaleria(im, nEx);
        if (livres <= 0) throw new Error(`A galeria já tem ${MAX_GALERIA} fotos. Remova uma para juntar outra.`);
        if (lista.length > livres) { lista = lista.slice(0, livres); setErroIm(`Só cabem ${MAX_GALERIA} fotos: juntei ${livres}.`); }
      } else lista = lista.slice(0, 1);
      const urls: string[] = [];
      for (const f of lista) urls.push(await enviar(f, tipoDoSlot(slot)));
      setIm((a) => aplicarTroca(a, slot, urls, nEx));
    } catch (x) { setErroIm((x as Error).message); }
    setOcupado(null);
    uploadLock.current = false;
  }
  const remover = (slot: string) => { if (aGuardar || aEnviar || uploadLock.current || saveLock.current) return; setMsg(""); setErroIm(""); setIm((a) => aplicarRemocao(a, slot, nEx)); };

  function escolher(e: React.ChangeEvent<HTMLInputElement>, tipo: "logo" | "hero" | "galeria") {
    const fs = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (fs.length) trocar(tipo === "galeria" ? "g:novo" : tipo, fs);
  }

  function escolherSlot(e: React.ChangeEvent<HTMLInputElement>, slot: string) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) trocar(slot, [f]);
  }

  function irPara(id: string) {
    const painel = document.getElementById(id) as HTMLDetailsElement | null;
    if (!painel) return;
    painel.open = true;
    painel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function guardar() {
    if (aEnviar || uploadLock.current || saveLock.current) return;
    saveLock.current = true;
    setErro(""); setMsg(""); setAGuardar(true);
    try {
      const r = await fetch("/api/conta/textos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, textos, ...(dadosAlterados ? { dados: atual } : {}), ...(imagensAtivas && imagensAlteradas ? { imagens: im } : {}) }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erro || "Não foi possível guardar.");
      setGuardado(d.textos ?? textos);
      setTextos(d.textos ?? textos);
      const g: DadosEditaveis = d.dados ?? atual;
      setGuardadoC(g); setC(g); setServTxt(g.servicos.join("\n"));
      if (imagensAtivas) { const gi: Imagens = d.imagens ?? im; setIm(gi); setGuardadoIm(gi); }
      setMsg("Guardado. O seu site já mostra as alterações.");
    } catch (x) { setErro((x as Error).message); }
    finally { setAGuardar(false); saveLock.current = false; }
  }

  return (
    <>
      <div className="ed-barra">
        <p className="ed-barra-txt" aria-live="polite" aria-atomic="true" aria-busy={aGuardar || aEnviar}>{erro || erroIm ? <b className="erro" role="alert">{erro || erroIm}</b> : aGuardar ? <b className="ok">A guardar as alterações...</b> : aEnviar ? "A enviar fotografia..." : dadosAlterados && !dadosValidos ? <b className="erro" role="alert">{erroDados}</b> : msg && !alterado ? <b className="ok">{msg}</b> : alterado ? <>Tem alterações por guardar: <strong>{descricaoAlteracoes}</strong>.</> : "Clique num texto para o escrever, ou numa foto para a trocar."}</p>
        <div className="linha">
          {Object.keys(textos).some((k) => k !== CHAVE_COR) && <button type="button" className="btn btn-sec btn-sm" disabled={aGuardar || aEnviar} onClick={() => { setTextos((t): Record<string, string> => (t[CHAVE_COR] ? { [CHAVE_COR]: t[CHAVE_COR] } : {})); setVersao((v) => v + 1); setMsg(""); }}>Repor textos</button>}
          <a className="btn btn-sec btn-sm" href={endereco}>Ver o site</a>
          <button type="button" className="btn btn-sm" disabled={!alterado || aGuardar || aEnviar || (dadosAlterados && (!servicosValidos || !dadosValidos))} title={dadosAlterados && !dadosValidos ? erroDados : dadosAlterados && !servicosValidos ? "Corrija a lista de serviços antes de guardar." : undefined} onClick={guardar}>{aGuardar ? "A guardar..." : "Guardar"}</button>
        </div>
      </div>

      <nav className="linha ed-navegacao" aria-label="Secções de personalização">
        <button type="button" className="btn btn-sec btn-sm" onClick={() => irPara("ed-dados")}>Dados do negócio</button>
        <button type="button" className="btn btn-sec btn-sm" onClick={() => irPara("ed-cores")}>Cores</button>
        <button type="button" className="btn btn-sec btn-sm" onClick={() => irPara("ed-fotos")}>Fotografias</button>
        <button type="button" className="btn btn-sec btn-sm" onClick={() => document.getElementById("ed-previa")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Pré-visualização</button>
      </nav>

      <details id="ed-dados" className="ed-painel">
        <summary>Dados do negócio <small>nome, contactos, horário, redes, serviços e estilo</small></summary>
        <div className="form">
          <label>Nome do negócio<input required value={c.nome} maxLength={80} onChange={set("nome")} /></label>
          <div className="duplo">
            <label>Cidade<input required value={c.cidade} maxLength={60} onChange={set("cidade")} /></label>
            <label>Telefone<input required type="tel" value={c.telefone} maxLength={30} onChange={set("telefone")} /></label>
          </div>
          <label>Email do negócio <small>(opcional, aparece no site)</small><input type="email" value={c.email} maxLength={120} onChange={set("email")} /></label>
          <label>Morada <small>(opcional)</small><input value={c.morada} maxLength={160} onChange={set("morada")} /></label>
          <label>Horário <small>(opcional)</small><input placeholder="Seg-Sex 9h-18h" value={c.horario} maxLength={120} onChange={set("horario")} /></label>
          <fieldset className="redes-campos"><legend>Redes sociais <small>(opcional)</small></legend>
            <label>Instagram<input placeholder="@onegocio" value={c.instagram} maxLength={120} onChange={set("instagram")} /></label>
            <label>Facebook<input placeholder="facebook.com/onegocio" value={c.facebook} maxLength={160} onChange={set("facebook")} /></label>
            <label>TikTok<input placeholder="@onegocio" value={c.tiktok} maxLength={120} onChange={set("tiktok")} /></label>
          </fieldset>
          <label>Os seus serviços <small>(um por linha, até 12)</small><textarea rows={6} value={servTxt} aria-invalid={!servicosValidos} aria-describedby="ed-servicos-ajuda" onChange={(e) => mudarServicos(e.target.value)} /><small id="ed-servicos-ajuda" className="ed-contagem" aria-live="polite">{numeroServicos} de 12 serviços únicos{numeroServicos > 12 ? " — reduza a lista para poder guardar." : " · linhas repetidas não contam."}{numeroServicos === 0 ? " · indique pelo menos um serviço." : ""}{resumo.longos > 0 ? ` · ${resumo.longos} linha(s) excedem 60 caracteres; encurte-as para guardar.` : " · até 60 caracteres por serviço."}</small></label>
          <label>Estilo do site<select value={c.estilo} onChange={set("estilo")}>{ESTILOS.map((e) => <option key={e.id} value={e.id}>{e.nome}: {e.desc}</option>)}</select></label>
          <p className="nota">Se já alterou o título do topo (ou outro texto), ele não muda sozinho quando muda o nome ou a cidade: edite-o no site, mais abaixo.</p>
        </div>
      </details>

      <details id="ed-cores" className="ed-painel">
        <summary>Cor do site <small>a cor dos botões, destaques e ícones</small></summary>
        <SeletorCor textos={textos} original={COR_BASE[dados.tipo] ?? "#0e7490"} onChange={(h) => { if (aGuardar || saveLock.current) return; setMsg(""); setErro(""); setTextos((a) => { const n = { ...a }; if (h) n[CHAVE_COR] = h; else delete n[CHAVE_COR]; return n; }); }} />
      </details>

      <details id="ed-fotos" className="ed-painel">
        <summary>Fotos e logótipo <small>o seu logótipo, a foto do topo e a galeria</small></summary>
        {!imagensAtivas ? <p className="nota" style={{ padding: "0 18px 18px" }}>O envio de fotos ainda não está ativo. Volte a tentar daqui a pouco.</p> : (
          <div className="ed-fotos">
            <div>
              <h4>Logótipo <small>(opcional; fundo transparente fica melhor)</small></h4>
              <div className="foto-linha">
                <div className="foto-mini logo">{im.logo ? <><img src={im.logo} alt="O seu logótipo" /><button type="button" aria-label="Remover o logótipo" disabled={aGuardar || aEnviar} onClick={() => setIm((a) => { const n = { ...a }; delete n.logo; return n; })}>×</button></> : "Sem logótipo"}</div>
                <label className="btn btn-sec btn-sm btn-ficheiro" aria-disabled={aEnviar}>{im.logo ? "Trocar" : "Escolher ficheiro"}<input type="file" accept={TIPOS_IMAGEM} disabled={aEnviar || aGuardar} onChange={(e) => escolher(e, "logo")} /></label>
              </div>
            </div>
            <div>
              <h4>Foto do topo <small>(fica por trás do título; use uma foto larga)</small></h4>
              <div className="foto-linha">
                <div className="foto-mini">{im.hero ? <><img src={im.hero} alt="Foto do topo" /><button type="button" aria-label="Remover a foto do topo" disabled={aGuardar || aEnviar} onClick={() => setIm((a) => { const n = { ...a }; delete n.hero; return n; })}>×</button></> : "Sem foto"}</div>
                <label className="btn btn-sec btn-sm btn-ficheiro" aria-disabled={aEnviar}>{im.hero ? "Trocar" : "Escolher foto"}<input type="file" accept={TIPOS_IMAGEM} disabled={aEnviar || aGuardar} onChange={(e) => escolher(e, "hero")} /></label>
              </div>
            </div>
            <div>
              <h4>Galeria <small>({itensGaleria(im, exemplos).length} de {MAX_GALERIA} fotos. As de exemplo ficam até as trocar ou remover)</small></h4>
              <div className="foto-grelha">
                {itensGaleria(im, exemplos).map((it, k, lista) => (<div className="foto-item" key={`${it.url}-${it.i}`}>
                  <div className="foto-mini"><img src={it.url} alt={`Foto ${k + 1}`} /><button type="button" aria-label={`Remover a foto ${k + 1}`} disabled={aGuardar || aEnviar} onClick={() => remover(`g:${it.i}`)}>×</button></div>
                  <label className="btn btn-sec btn-sm btn-ficheiro foto-trocar" aria-disabled={aGuardar || aEnviar}>Trocar<input type="file" accept={TIPOS_IMAGEM} disabled={aGuardar || aEnviar} aria-label={`Escolher substituição para a foto ${k + 1}`} onChange={(e) => escolherSlot(e, `g:${it.i}`)} /></label>
                  <div className="foto-ordem" aria-label={`Posição da foto ${k + 1}`}>
                    <button type="button" className="btn btn-sec btn-sm" aria-label={`Mover foto ${k + 1} para a esquerda`} title="Mover para a esquerda" disabled={aGuardar || aEnviar || k === 0} onClick={() => { setMsg(""); setIm((a) => aplicarMovimento(a, it.i, -1, nEx)); }}>←</button>
                    <button type="button" className="btn btn-sec btn-sm" aria-label={`Mover foto ${k + 1} para a direita`} title="Mover para a direita" disabled={aGuardar || aEnviar || k === lista.length - 1} onClick={() => { setMsg(""); setIm((a) => aplicarMovimento(a, it.i, 1, nEx)); }}>→</button>
                  </div>
                </div>))}
                <label className="btn btn-sec btn-sm btn-ficheiro" aria-disabled={aEnviar || cheia}>Adicionar fotos<input type="file" accept={TIPOS_IMAGEM} multiple disabled={aEnviar || aGuardar || cheia} onChange={(e) => escolher(e, "galeria")} /></label>
              </div>
              {im.galeria && nEx > 0 && !im.semExemplos && <button type="button" className="btn btn-sec btn-sm" disabled={aEnviar || aGuardar} onClick={() => { setMsg(""); setErroIm(""); setIm((a) => { const n = { ...a }; delete n.galeria; return n; }); }}>Repor a galeria de exemplo</button>}
            </div>
            <label className="check-linha"><input type="checkbox" checked={!im.semExemplos} disabled={aGuardar || aEnviar} onChange={(e) => setIm((a) => { const n = { ...a }; if (e.target.checked) delete n.semExemplos; else n.semExemplos = true; return n; })} /><span>Mostrar também as fotos de exemplo do modelo. <b>Desligue</b> quando tiver as suas fotos, para o site só mostrar imagens do seu negócio.</span></label>
            {aEnviar && <p className="nota">A enviar...</p>}
            {erroIm && <p className="erro" role="alert">{erroIm}</p>}
            <p className="nota">As fotos só aparecem no site depois de carregar em Guardar. Aceitamos JPG, PNG e WebP; reduzimo-las para carregarem depressa.</p>
          </div>
        )}
      </details>

      <section id="ed-previa" aria-label="Pré-visualização do site">
      <div className="moldura moldura-ed"><div className="moldura-in">
        <EditorProvider versao={versao} busy={aGuardar || aEnviar} imagens={imagensAtivas ? { trocar, remover, ocupado } : undefined} onTexto={(k, v) => { if (aGuardar || saveLock.current) return; setMsg(""); setErro(""); setTextos((a) => { const n = { ...a }; if (v === null) delete n[k]; else n[k] = v; return n; }); }}>
          <SiteView data={{ ...dados, ...atual, textos, imagens: im }} preview editavel />
        </EditorProvider>
      </div></div>
      </section>
    </>
  );
}
