"use client";
import { useEffect, useState } from "react";
import SiteView from "./SiteView";
import { EditorProvider } from "./Txt";
import { ESTILOS } from "@/lib/negocios";
import type { DadosEditaveis } from "@/lib/dadosSite";
import type { SiteData } from "@/lib/types";

const chave = (t: Record<string, string>) => JSON.stringify(Object.keys(t).sort().map((k) => [k, t[k]]));
const campos = (d: SiteData): DadosEditaveis => ({ nome: d.nome, cidade: d.cidade, telefone: d.telefone, email: d.email, morada: d.morada, horario: d.horario, instagram: d.instagram, facebook: d.facebook, tiktok: d.tiktok, servicos: d.servicos, estilo: d.estilo ?? "moderno" });
const linhas = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

// Editor de um site já comprado: dados do negócio num painel e textos clicando no próprio site. Tudo se guarda junto.
export default function EditorSite({ siteId, dados, inicial, endereco }: { siteId: string; dados: SiteData; inicial: Record<string, string>; endereco: string }) {
  const [textos, setTextos] = useState(inicial);
  const [guardado, setGuardado] = useState(inicial);
  const [c, setC] = useState<DadosEditaveis>(campos(dados));
  const [servTxt, setServTxt] = useState(dados.servicos.join("\n"));
  const [guardadoC, setGuardadoC] = useState<DadosEditaveis>(campos(dados));
  const [versao, setVersao] = useState(0);
  const [aGuardar, setAGuardar] = useState(false);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");

  const atual: DadosEditaveis = { ...c, servicos: linhas(servTxt) };
  const alterado = chave(textos) !== chave(guardado) || JSON.stringify(atual) !== JSON.stringify(guardadoC);

  useEffect(() => {
    if (!alterado) return;
    const f = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [alterado]);

  const set = (k: keyof DadosEditaveis) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setMsg(""); setErro(""); setC((a) => ({ ...a, [k]: e.target.value })); };

  function mudarServicos(v: string) {
    setMsg(""); setErro("");
    const antes = linhas(servTxt), depois = linhas(v);
    // Um serviço que mudou de sítio ou de nome deixa de ter o texto antigo (que estava ligado à posição).
    setTextos((t) => Object.fromEntries(Object.entries(t).filter(([k]) => { const m = /^serv\.(\d+)\./.exec(k); return !m || antes[Number(m[1])] === depois[Number(m[1])]; })));
    setServTxt(v);
  }

  async function guardar() {
    setErro(""); setMsg(""); setAGuardar(true);
    try {
      const r = await fetch("/api/conta/textos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, textos, dados: atual }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erro || "Não foi possível guardar.");
      setGuardado(d.textos ?? textos);
      setTextos(d.textos ?? textos);
      const g: DadosEditaveis = d.dados ?? atual;
      setGuardadoC(g); setC(g); setServTxt(g.servicos.join("\n"));
      setMsg("Guardado. O seu site já mostra as alterações.");
    } catch (x) { setErro((x as Error).message); }
    setAGuardar(false);
  }

  return (
    <>
      <div className="ed-barra">
        <p className="ed-barra-txt">{erro ? <b className="erro" role="alert">{erro}</b> : msg && !alterado ? <b className="ok">{msg}</b> : alterado ? "Tem alterações por guardar." : "Clique em qualquer texto do site e escreva por cima."}</p>
        <div className="linha">
          {Object.keys(textos).length > 0 && <button type="button" className="btn btn-sec btn-sm" disabled={aGuardar} onClick={() => { setTextos({}); setVersao((v) => v + 1); setMsg(""); }}>Repor textos</button>}
          <a className="btn btn-sec btn-sm" href={endereco}>Ver o site</a>
          <button type="button" className="btn btn-sm" disabled={!alterado || aGuardar} onClick={guardar}>{aGuardar ? "A guardar..." : "Guardar"}</button>
        </div>
      </div>

      <details className="ed-painel">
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
          <label>Os seus serviços <small>(um por linha, até 12)</small><textarea rows={6} value={servTxt} onChange={(e) => mudarServicos(e.target.value)} /></label>
          <label>Estilo do site<select value={c.estilo} onChange={set("estilo")}>{ESTILOS.map((e) => <option key={e.id} value={e.id}>{e.nome}: {e.desc}</option>)}</select></label>
          <p className="nota">Se já alterou o título do topo (ou outro texto), ele não muda sozinho quando muda o nome ou a cidade: edite-o no site, mais abaixo.</p>
        </div>
      </details>

      <div className="moldura moldura-ed"><div className="moldura-in">
        <EditorProvider versao={versao} onTexto={(k, v) => { setMsg(""); setErro(""); setTextos((a) => { const n = { ...a }; if (v === null) delete n[k]; else n[k] = v; return n; }); }}>
          <SiteView data={{ ...dados, ...atual, textos }} preview editavel />
        </EditorProvider>
      </div></div>
    </>
  );
}
