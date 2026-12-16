"use client";
import SeletorCor from "./SeletorCor";
import { CHAVE_COR } from "@/lib/cor";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getTipo } from "@/lib/negocios";
import { PRECO, PRECO_FUNDADOR, LIMITE_FUNDADORES, DOMINIO_INCLUIDO_ATE, RENOVACAO, ROOT_DOMAIN, SITE_URL, siteUrl } from "@/lib/config";
import { slugify, estadoLocal, MENSAGENS_ENDERECO, type EstadoEndereco } from "@/lib/subdominio";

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
import { MAX_GALERIA, aplicarRemocao, aplicarTroca, ehExemplo, maxPx, tipoDoSlot, vagasGaleria, type Imagens } from "@/lib/imagens";
import { fotosDe } from "@/lib/fotos";
import { redimensionar } from "@/lib/redimensionar";
import { guardarRascunho, lerRascunho } from "@/lib/rascunhoImagens";

export default function Comprar({ tipoId, estiloInicial = "moderno", emailInicial = "", pagamento = "stripe", modoTeste = false, fundadoresDisponiveis = null }: { tipoId: string; estiloInicial?: string; emailInicial?: string; pagamento?: "stripe" | "simulado" | "preparacao"; modoTeste?: boolean; fundadoresDisponiveis?: number | null }) {
  const tipo = getTipo(tipoId)!;
  const ofertaFundadorDisponivel = fundadoresDisponiveis !== null && fundadoresDisponiveis > 0;
  const precoPorConfirmar = fundadoresDisponiveis === null;
  const nEx = fotosDe(tipo.id)?.galeria.length ?? 0; // fotos de série da galeria (ficam até serem trocadas ou removidas)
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
  const [maisAberto, setMaisAberto] = useState(false);
  const [endereco, setEndereco] = useState("");
  const [enderecoEditado, setEnderecoEditado] = useState(false);
  const [estEnd, setEstEnd] = useState<EstadoEndereco | "a ver" | "erro" | null>(null);
  const [imediato, setImediato] = useState(false);
  const [textos, setTextos] = useState<Record<string, string>>({});
  const [versao, setVersao] = useState(0);
  // Fotos escolhidas antes de comprar: ficam neste navegador e só se enviam depois de o site existir.
  const [im, setIm] = useState<Imagens>({});
  const blobs = useRef<Record<string, Blob>>({}); // endereço temporário (blob:) -> ficheiro
  const carregado = useRef(false);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const uploadLock = useRef(false);
  const [erroIm, setErroIm] = useState("");
  const [fase, setFase] = useState("");
  const [fotosFalhou, setFotosFalhou] = useState(false);
  const [cancelado, setCancelado] = useState(false);
  useEffect(() => { try { if (new URLSearchParams(window.location.search).get("pagamento") === "cancelado") setCancelado(true); } catch {} }, []);
  const [prep, setPrep] = useState(pagamento === "preparacao");

  // Guarda o rascunho neste separador, para não perder o que já preencheu.
  const chave = `sf_rascunho_${tipoId}`;
  useEffect(() => {
    try { const r = sessionStorage.getItem(chave); if (r) { const d = JSON.parse(r); if (d.f) setF((a) => { const { emailConta: _x, ...resto } = d.f; void _x; return { ...a, ...resto }; }); if (d.textos) setTextos(limparTextos(d.textos)); if (d.passo === "ver") setPasso("ver"); } } catch {}
  }, [chave]);
  useEffect(() => { try { sessionStorage.setItem(chave, JSON.stringify({ f, passo, textos })); } catch {} }, [chave, f, passo, textos]);
  useEffect(() => {
    let vivo = true;
    (async () => {
      const r = await lerRascunho<{ im: Imagens; blobs: Record<string, Blob> }>(chave);
      if (r && vivo) {
        const mapa: Record<string, string> = {};
        for (const [antigo, blob] of Object.entries(r.blobs ?? {})) { const u = URL.createObjectURL(blob); mapa[antigo] = u; blobs.current[u] = blob; }
        const t = (u?: string) => (u ? mapa[u] : undefined);
        const n: Imagens = {};
        if (t(r.im.logo)) n.logo = t(r.im.logo);
        if (t(r.im.hero)) n.hero = t(r.im.hero);
        if (t(r.im.sobre)) n.sobre = t(r.im.sobre);
        if (Array.isArray(r.im.galeria)) n.galeria = r.im.galeria.map((e) => (ehExemplo(e) ? e : t(e))).filter((x): x is string => !!x);
        if (r.im.semExemplos) n.semExemplos = true;
        setIm(n);
      }
      carregado.current = true;
    })();
    return () => { vivo = false; };
  }, [chave]);
  useEffect(() => {
    if (!carregado.current) return;
    const urls = [im.logo, im.hero, im.sobre, ...(im.galeria ?? [])].filter((u): u is string => !!u);
    guardarRascunho(chave, urls.length || im.semExemplos || im.galeria ? { im, blobs: Object.fromEntries(urls.map((u) => [u, blobs.current[u]]).filter(([, b]) => b)) } : null);
  }, [chave, im]);

  async function trocar(slot: string, ficheiros: File[]) {
    if (aCriar || uploadLock.current) return;
    uploadLock.current = true;
    setErroIm(""); setOcupado(slot);
    try {
      let lista = ficheiros;
      if (slot === "g:novo") {
        const livres = vagasGaleria(im, nEx);
        if (livres <= 0) throw new Error(`A galeria já tem ${MAX_GALERIA} fotos. Remova uma para juntar outra.`);
        if (lista.length > livres) { lista = lista.slice(0, livres); setErroIm(`Só cabem ${MAX_GALERIA} fotos: juntei ${livres}.`); }
      } else lista = lista.slice(0, 1);
      const urls: string[] = [];
      for (const f of lista) {
        const tipo = tipoDoSlot(slot);
        const b = await redimensionar(f, maxPx(tipo), tipo === "logo");
        const u = URL.createObjectURL(b);
        blobs.current[u] = b;
        urls.push(u);
      }
      setIm((a) => aplicarTroca(a, slot, urls, nEx));
    } catch (x) { setErroIm((x as Error).message); }
    finally { setOcupado(null); uploadLock.current = false; }
  }
  const remover = (slot: string) => { setErroIm(""); setIm((a) => aplicarRemocao(a, slot, nEx)); };

  // Depois de o site existir: envia cada foto para o armazenamento do site e liga-as a ele.
  async function enviarFotos(siteId: string) {
    const feitas = new Map<string, string>();
    const subir = async (u: string, tipo: "logo" | "hero" | "sobre" | "galeria") => {
      const j = feitas.get(u); if (j) return j;
      const b = blobs.current[u]; if (!b) throw new Error("foto em falta");
      const fd = new FormData();
      fd.append("siteId", siteId); fd.append("tipo", tipo); fd.append("file", b, "imagem");
      const r = await fetch("/api/conta/imagem", { method: "POST", body: fd });
      const x = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(x.erro || "envio falhou");
      feitas.set(u, x.url); return x.url as string;
    };
    const fin: Imagens = {};
    if (im.logo) fin.logo = await subir(im.logo, "logo");
    if (im.hero) fin.hero = await subir(im.hero, "hero");
    if (im.sobre) fin.sobre = await subir(im.sobre, "sobre");
    if (im.galeria) { fin.galeria = []; for (const g of im.galeria) fin.galeria.push(ehExemplo(g) ? g : await subir(g, "galeria")); }
    if (im.semExemplos) fin.semExemplos = true;
    const r = await fetch("/api/conta/textos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, textos, imagens: fin }) });
    if (!r.ok) throw new Error("gravação falhou");
  }
  const absoluto = (u: string) => (u.startsWith("/") ? window.location.origin + u : u);
  async function copiar(u: string) {
    try { await navigator.clipboard.writeText(absoluto(u)); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch {}
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const base = { tipo: tipo.id, estilo, ...f, descricao: tipo.demo.descricao, textos, servicos: f.servicos.split("\n").map((s) => s.trim()).filter(Boolean) };
  const dados = { ...base, imagens: im }; // para ver; ao comprar só vão os dados (as fotos seguem à parte)

  useEffect(() => { if (!enderecoEditado) setEndereco(slugify(f.nome)); }, [f.nome, enderecoEditado]);
  useEffect(() => {
    const e = slugify(endereco);
    if (!e) { setEstEnd(null); return; }
    const local = estadoLocal(e);
    if (local) { setEstEnd(local); return; }
    setEstEnd("a ver");
    let vivo = true;
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/endereco?e=${encodeURIComponent(e)}`);
        const d = await r.json();
        if (vivo) setEstEnd(r.ok ? d.estado : "erro");
      } catch { if (vivo) setEstEnd("erro"); }
    }, 400);
    return () => { vivo = false; clearTimeout(t); };
  }, [endereco]);
  const temMais = !!(f.email || f.morada || f.horario || f.instagram || f.facebook || f.tiktok);
  const enderecoFinal = slugify(endereco);
  const urlEndereco = ROOT_DOMAIN ? `${enderecoFinal || "o-seu-nome"}.${ROOT_DOMAIN}` : `${SITE_URL.replace(/^https?:\/\//, "")}/s/${enderecoFinal || "o-seu-nome"}`;
  const enderecoOk = estEnd === "livre" || estEnd === "erro"; // se a verificação falhar, o servidor decide no fim

  async function comprar() {
    if (aCriar || uploadLock.current) return;
    setErro(""); setACriar(true);
    try {
      const r = await fetch("/api/sites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...base, endereco: enderecoFinal, ref: lerRef(), aceito: true, pedidoImediato: imediato }) });
      const d = await r.json();
      if (r.status === 401) setSemSessao(true);
      if (r.status === 503 && d.emPreparacao) setPrep(true);
      if (!r.ok) { if (d.campo === "endereco") setPasso("form"); throw new Error(d.erro); }
      setContaOk(d.contaOk !== false);
      const temFotos = !!(im.logo || im.hero || im.sobre || im.galeria || im.semExemplos);
      if (temFotos) {
        // As fotos vão para o rascunho ANTES do pagamento: se não seguirem, não avançamos (senão o site ficava sem elas).
        setFase("A enviar as fotos…");
        try { if (!d.id) throw new Error("sem site"); await enviarFotos(d.id); }
        catch { setFase(""); throw new Error("Não conseguimos enviar as suas fotos, por isso não avançámos para o pagamento (não foi cobrado nada). Tente outra vez."); }
        setFase("");
      }
      if (d.simulado) { // só em staging: sem Stripe, o site fica logo online
        guardarRascunho(chave, null);
        setFeito(siteUrl(d.slug));
        try { sessionStorage.removeItem(chave); } catch {}
      } else {
        setFase("A abrir o pagamento…");
        const p = await fetch("/api/stripe/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId: d.id }) });
        const pd = await p.json().catch(() => ({}));
        if (!p.ok || !pd.url) throw new Error((pd.erro || "Não foi possível abrir o pagamento. Tente outra vez.") + (pd.codigo ? ` (código: ${pd.codigo})` : ""));
        window.location.assign(pd.url); // o rascunho fica guardado: se cancelar, volta aqui com tudo preenchido
        return;
      }
    } catch (e) {
      setErro((e as Error).message || "Não foi possível criar o site. Tente outra vez.");
    }
    setACriar(false);
  }

  // Se a pessoa voltar atrás desde o Stripe, o botão não pode ficar preso.
  useEffect(() => {
    const voltar = (e: PageTransitionEvent) => { if (e.persisted) { setACriar(false); setFase(""); } };
    window.addEventListener("pageshow", voltar);
    return () => window.removeEventListener("pageshow", voltar);
  }, []);

  const progresso = (
    <div className="progresso" role="img" aria-label={`Passo ${passo === "form" ? 1 : 2} de 2`}>
      <span className="on" /><span className={passo === "ver" ? "on" : ""} />
    </div>
  );

  if (passo === "ver")
    return (
      <>
        <Topo escuro />
        <PageHero titulo="Confirme o seu site" sub="Veja como fica com os seus dados. Se estiver tudo certo, finalize a compra.">{progresso}<p className="aviso-preco">{precoPorConfirmar ? <><b>Preço a confirmar:</b> a disponibilidade da oferta será validada pelo servidor antes de abrir o pagamento.</> : ofertaFundadorDisponivel ? <><b>Oferta fundador:</b> {PRECO_FUNDADOR} € · {fundadoresDisponiveis} vagas disponíveis.</> : <><b>Preço regular:</b> {PRECO} € no primeiro ano. A oferta de fundador já terminou.</>} A renovação anual custa {RENOVACAO} €, num pagamento único. O preço aplicável é reservado no servidor antes de abrir o pagamento.</p><p className="nota">Quando o registo de domínios próprios estiver ativo, a oferta comercial incluirá um domínio standard até {DOMINIO_INCLUIDO_ATE} €/ano. O registo automático de domínios próprios ainda está em validação; até ficar ativo, o site usa um endereço SiteFácil e não é cobrado qualquer domínio.</p>{modoTeste && <p className="aviso-preco" role="status"><b>Modo de teste:</b> nenhum pagamento é real. Use o cartão 4242 4242 4242 4242.</p>}</PageHero>
        <div className="wrap estreito ed-dica">
          <p><b>Personalize o seu site antes de comprar.</b> Na vista Computador, toque num título ou texto para o editar e numa foto para a trocar. Em ecrãs grandes, use os botões Computador e Telemóvel para comparar as duas versões. No telemóvel, a pré-visualização adapta-se automaticamente ao ecrã e também pode editar tocando nos textos e nas fotos. As suas alterações e fotografias ficam guardadas neste navegador até finalizar a compra.</p>
          {erroIm && <p className="erro" role="alert" style={{ flexBasis: "100%" }}>{erroIm}</p>}
          <label className="check-linha" style={{ flexBasis: "100%" }}><input type="checkbox" checked={!im.semExemplos} onChange={(e) => setIm((a) => { const n = { ...a }; if (e.target.checked) delete n.semExemplos; else n.semExemplos = true; return n; })} /><span>Mostrar as fotos de exemplo do modelo. Desligue quando tiver as suas, para o site só mostrar imagens do seu negócio.</span></label>
          <div style={{ flexBasis: "100%" }}><b>Cor do site</b><SeletorCor textos={textos} original={tipo.cor} onChange={(h) => setTextos((a) => { const n = { ...a }; if (h) n[CHAVE_COR] = h; else delete n[CHAVE_COR]; return n; })} /></div>
          {Object.keys(textos).some((k) => k !== CHAVE_COR) && <button type="button" className="btn btn-sec btn-sm" onClick={() => { setTextos((t): Record<string, string> => (t[CHAVE_COR] ? { [CHAVE_COR]: t[CHAVE_COR] } : {})); setVersao((v) => v + 1); }}>Repor os textos originais</button>}
        </div>
        <DispositivoToggle src={`/embed/${tipo.id}?estilo=${estilo}&d=${encodeURIComponent(JSON.stringify(dados))}`}>
          <div className="moldura"><div className="moldura-in">
            <EditorProvider versao={versao} busy={aCriar || !!ocupado} imagens={{ trocar, remover, ocupado }} onTexto={(k, v) => setTextos((a) => { const n = { ...a }; if (v === null) delete n[k]; else n[k] = v; return n; })}>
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
            <div className="barra-txt"><strong>{precoPorConfirmar ? "A confirmar" : (ofertaFundadorDisponivel ? PRECO_FUNDADOR : PRECO) + " €"}</strong><span>{erro ? <b className="erro">{erro}</b> : prep ? "Pagamentos em preparação. Volte a tentar em breve." : cancelado && aceito && imediato ? "Pagamento cancelado. Não foi cobrado nada." : !logado || semSessao ? "Entre na sua conta para comprar" : !aceito || !imediato ? "Aceite as condições para continuar" : precoPorConfirmar ? "O servidor confirma a oferta e o preço exato antes de abrir o pagamento." : ofertaFundadorDisponivel ? "Preço fundador; o servidor confirma e reserva esta vaga antes do pagamento." : "Preço regular do primeiro ano. Renovação anual de " + RENOVACAO + " €."}</span></div>
            <div className="linha">
              <button className="btn btn-sec" onClick={() => setPasso("form")}>Corrigir dados</button>
              <button className="btn" onClick={comprar} disabled={aCriar || !!ocupado || prep || !aceito || !imediato || !logado || semSessao}>{aCriar ? (fase || "A guardar o seu site…") : ocupado ? "A enviar fotografias…" : pagamento === "simulado" ? "Comprar (teste)" : "Continuar para pagamento"}</button>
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
                ? <p className="nota">O site já está na sua conta. <a href="/conta">Ver a minha conta</a>, onde vê o estado e a renovação, e pode alterar os textos e as fotos do site quando quiser.</p>
                : <p className="erro" role="alert">O site foi criado, mas não ficou ligado à sua conta. Guarde este endereço e fale connosco para o associarmos.</p>}
              {fotosFalhou && <p className="erro" role="alert">O site foi criado, mas não conseguimos enviar as suas fotos. Pode juntá-las na sua conta, em Editar os textos.</p>}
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
          <p className="nota">Comece pelo essencial. Os dados podem ser ajustados na pré-visualização antes de avançar para a compra.</p>
          <label>Nome do negócio
            <input required autoComplete="organization" maxLength={80} placeholder="Ex.: Oficina do João" value={f.nome} onChange={set("nome")} />
          </label>
          <label>Endereço do seu site <small>Este será o endereço público do negócio. Pode ajustá-lo antes de comprar.</small>
            <input required value={endereco} maxLength={40} autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-describedby="end-info" onBlur={() => setEndereco((v) => slugify(v))} onChange={(e) => { setEnderecoEditado(true); setEndereco(e.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ _]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-{2,}/g, "-").replace(/^-+/, "").slice(0, 40)); }} />
            <small id="end-info" className={estEnd === "livre" ? "ok" : estEnd && estEnd !== "a ver" && estEnd !== "erro" ? "erro" : ""} aria-live="polite">{urlEndereco}{estEnd === "a ver" ? " · a verificar…" : estEnd === "erro" ? " · não foi possível verificar agora" : estEnd ? ` · ${MENSAGENS_ENDERECO[estEnd]}` : ""}</small>
          </label>
          <div className="duplo">
            <label>Cidade
              <input required autoComplete="address-level2" maxLength={80} placeholder="Ex.: Lisboa" value={f.cidade} onChange={set("cidade")} />
            </label>
            <label>Telefone
              <input required type="tel" inputMode="tel" autoComplete="tel" maxLength={32} placeholder="Ex.: 912 345 678" value={f.telefone} onChange={set("telefone")} />
            </label>
          </div>
          <label>Os seus serviços <small>Já sugerimos alguns para esta atividade. Edite ou apague os que não se aplicam.</small>
            <textarea rows={5} maxLength={1200} aria-describedby="servicos-info" placeholder={"Ex.:\nReparações\nManutenção\nOrçamentos gratuitos"} value={f.servicos} onChange={set("servicos")} />
            <small id="servicos-info" aria-live="polite">{f.servicos.length}/1200 caracteres</small>
          </label>
          <details className="mais" open={maisAberto || temMais} onToggle={(e) => setMaisAberto(e.currentTarget.open)}>
            <summary>Mais detalhes <small>email, morada, horário e redes sociais (opcional)</small></summary>
            <div className="mais-in">
            <label>Email do negócio <small>Opcional · aparece no site</small><input type="email" autoComplete="email" maxLength={254} placeholder="geral@oseunegocio.pt" value={f.email} onChange={set("email")} /></label>
            <label>Morada <small>Opcional · se quiser mostrar a localização</small><input autoComplete="street-address" maxLength={160} placeholder="Rua, número e localidade" value={f.morada} onChange={set("morada")} /></label>
            <label>Horário <small>Opcional</small><input maxLength={120} placeholder="Seg-Sex 9h-18h" value={f.horario} onChange={set("horario")} /></label>
            <fieldset className="redes-campos"><legend>Redes sociais <small>(opcional)</small></legend>
              <label>Instagram<input placeholder="@onegocio" value={f.instagram} onChange={set("instagram")} /></label>
              <label>Facebook<input placeholder="facebook.com/onegocio" value={f.facebook} onChange={set("facebook")} /></label>
              <label>TikTok<input placeholder="@onegocio" value={f.tiktok} onChange={set("tiktok")} /></label>
            </fieldset>
            </div>
          </details>
          <div className="linha">
            <Link className="btn btn-sec" href={`/modelo/${tipo.id}?estilo=${estilo}`}>Voltar</Link>
            <button className="btn btn-grande" disabled={!enderecoOk}>Pré-visualizar site</button>
          </div>
          <p className="nota">Ainda não há pagamento nem publicação. Vai poder rever o resultado e corrigir tudo antes de finalizar.</p>
        </form>
      </main>
    </>
  );
}
