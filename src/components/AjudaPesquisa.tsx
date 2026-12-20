"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AJUDA_FAQ, AJUDA_GUIAS } from "@/lib/ajuda";
import { pontuarAjudaPesquisa } from "@/lib/ajudaPesquisa";

const categorias = ["Todas", ...Array.from(new Set([
  ...AJUDA_FAQ.map((item) => item.categoria),
  ...AJUDA_GUIAS.map((item) => item.categoria),
]))];

export default function AjudaPesquisa() {
  const [termo, setTermo] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const resultados = useMemo(() => {
    const categoriaOk = (item: { categoria: string }) => categoria === "Todas" || item.categoria === categoria;
    const guias = AJUDA_GUIAS
      .map((item) => ({
        item,
        pontos:
          pontuarAjudaPesquisa(termo, item.titulo) * 4 +
          pontuarAjudaPesquisa(termo, item.palavrasChave.join(" ")) * 3 +
          pontuarAjudaPesquisa(termo, [
            item.resumo, item.categoria,
            ...item.passos.map((p) => p.titulo + " " + p.descricao),
            ...(item.verificacoes ?? []),
          ].join(" ")),
      }))
      .filter(({ item, pontos }) => categoriaOk(item) && pontos > 0)
      .sort((a, b) => b.pontos - a.pontos)
      .map(({ item }) => item);
    const respostas = AJUDA_FAQ
      .map((item) => ({
        item,
        pontos: pontuarAjudaPesquisa(termo, item.pergunta) * 4 +
          pontuarAjudaPesquisa(termo, [item.resposta, item.categoria].join(" ")),
      }))
      .filter(({ item, pontos }) => categoriaOk(item) && pontos > 0)
      .sort((a, b) => b.pontos - a.pontos)
      .map(({ item }) => item);
    return { guias, respostas };
  }, [termo, categoria]);
  const total = resultados.guias.length + resultados.respostas.length;

  return (
    <div>
      <label htmlFor="ajuda-pesquisa" style={{ display: "block", color: "#17334b", fontSize: 13, fontWeight: 800, marginBottom: 8 }}>O que precisa de resolver?</label>
      <div style={{ display: "flex", alignItems: "center", gap: 10, border: "1px solid #dce5ec", borderRadius: 14, padding: "0 15px", background: "#fff", boxShadow: "0 8px 26px #17334b0b" }}>
        <span aria-hidden style={{ color: "#7890a2", fontSize: 19 }}>⌕</span>
        <input id="ajuda-pesquisa" type="search" value={termo} onChange={(event) => setTermo(event.target.value)} placeholder="Ex.: não consigo entrar, foto não carrega, pagar..." style={{ width: "100%", minWidth: 0, border: 0, outline: 0, padding: "16px 0", background: "transparent", color: "#17334b", font: "inherit", fontSize: 15 }} />
        {termo && <button type="button" onClick={() => setTermo("")} aria-label="Limpar pesquisa" style={{ border: 0, background: "transparent", color: "#607487", cursor: "pointer", fontSize: 18 }}>×</button>}
      </div>
      <p style={{ color: "#718395", fontSize: 12, margin: "8px 0 0" }}>Também encontra resultados sem acentos e com termos equivalentes: login ou acesso, foto ou imagem, pagar ou pagamento.</p>
      <div aria-label="Filtrar por categoria" style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "16px 0 24px" }}>
        {categorias.map((item) => {
          const ativo = categoria === item;
          return <button key={item} type="button" aria-pressed={ativo} onClick={() => setCategoria(item)} style={{ border: "1px solid " + (ativo ? "#173b59" : "#dce5ec"), borderRadius: 99, padding: "8px 12px", background: ativo ? "#173b59" : "#fff", color: ativo ? "#fff" : "#536a7c", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{item}</button>;
        })}
      </div>
      <p aria-live="polite" style={{ color: "#718395", fontSize: 12, margin: "0 0 12px" }}>{resultados.guias.length} {resultados.guias.length === 1 ? "guia" : "guias"} e {resultados.respostas.length} {resultados.respostas.length === 1 ? "resposta" : "respostas"} encontradas</p>

      {resultados.guias.length > 0 && (
        <section aria-labelledby="ajuda-guias-titulo" style={{ marginBottom: 34 }}>
          <div style={{ marginBottom: 14 }}>
            <h2 id="ajuda-guias-titulo" style={{ color: "#17334b", fontSize: 21, margin: "0 0 5px" }}>Guias passo a passo</h2>
            <p style={{ color: "#718395", fontSize: 13, margin: 0 }}>Instruções práticas para resolver as tarefas mais comuns sem esperar por apoio.</p>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            {resultados.guias.map((guia) => (
              <details key={guia.titulo} style={{ border: "1px solid #dce5ec", borderRadius: 15, background: "#fff", overflow: "hidden" }}>
                <summary className="ajuda-expansivel-summary" style={{ cursor: "pointer", listStyle: "none", padding: "17px 18px", color: "#17334b", fontWeight: 800, lineHeight: 1.45 }}>
                  <span className="ajuda-expansivel-conteudo">
                    <span style={{ display: "block", marginBottom: 5, color: "#a16b2b", fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".07em" }}>{guia.categoria}</span>
                    <strong style={{ display: "block" }}>{guia.titulo}</strong>
                    <span style={{ display: "block", marginTop: 5, color: "#718395", fontSize: 13, fontWeight: 500 }}>{guia.resumo}</span>
                  </span>
                  <span className="ajuda-expansivel-seta" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" /></svg></span>
                </summary>
                <div style={{ padding: "0 18px 18px", color: "#536a7c", fontSize: 14, lineHeight: 1.75 }}>
                  <ol style={{ margin: "0 0 16px", paddingLeft: 21 }}>
                    {guia.passos.map((passo, index) => (
                      <li key={passo.titulo} style={{ padding: "0 0 10px 4px" }}>
                        <strong style={{ color: "#17334b" }}>{index + 1}. {passo.titulo}</strong>
                        <div>{passo.descricao}</div>
                      </li>
                    ))}
                  </ol>
                  {guia.verificacoes && (
                    <div style={{ borderRadius: 12, background: "#f3f6f8", padding: "13px 15px", marginBottom: 14 }}>
                      <strong style={{ color: "#17334b" }}>Antes de pedir apoio, confirme</strong>
                      <ul style={{ margin: "7px 0 0", paddingLeft: 20 }}>
                        {guia.verificacoes.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>
                  )}
                  {guia.href && guia.linkTexto && <Link href={guia.href} style={{ color: "#24547d", fontWeight: 800, textDecoration: "none" }}>{guia.linkTexto} →</Link>}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      {resultados.respostas.length > 0 && (
        <section aria-labelledby="ajuda-respostas-titulo">
          <h2 id="ajuda-respostas-titulo" style={{ color: "#17334b", fontSize: 21, margin: "0 0 14px" }}>Perguntas frequentes</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {resultados.respostas.map((item) => (
              <details key={item.pergunta} style={{ border: "1px solid #e1e8ee", borderRadius: 14, background: "#fff", padding: "0 18px" }}>
                <summary className="ajuda-expansivel-summary" style={{ cursor: "pointer", listStyle: "none", padding: "18px 0", color: "#17334b", fontWeight: 750, lineHeight: 1.5 }}>
                  <span className="ajuda-expansivel-conteudo">
                    <span style={{ display: "block", marginBottom: 5, color: "#b77926", fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".06em" }}>{item.categoria}</span>
                    <strong style={{ display: "block" }}>{item.pergunta}</strong>
                  </span>
                  <span className="ajuda-expansivel-seta" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" /></svg></span>
                </summary>
                <div style={{ padding: "0 0 18px 18px", color: "#5b7082", fontSize: 14, lineHeight: 1.8 }}>
                  <p style={{ margin: 0 }}>{item.resposta}</p>
                  {item.href && item.linkTexto && <p style={{ margin: "10px 0 0" }}><Link href={item.href} style={{ color: "#24547d", fontWeight: 800, textDecoration: "none" }}>{item.linkTexto} →</Link></p>}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      {total === 0 && (
        <div style={{ border: "1px dashed #cbd8e2", borderRadius: 14, padding: 28, textAlign: "center", background: "#fff" }}>
          <strong style={{ color: "#17334b" }}>Não encontrámos uma resposta com esses termos.</strong>
          <p style={{ color: "#718395", fontSize: 13, lineHeight: 1.6 }}>Experimente outra palavra ou consulte os pedidos de apoio na sua conta.</p>
          <Link href="/conta/pedidos" style={{ color: "#24547d", fontWeight: 800 }}>Pedir apoio →</Link>
        </div>
      )}
    </div>
  );
}
