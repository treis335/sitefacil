"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AJUDA_FAQ } from "@/lib/ajuda";

const categorias = ["Todas", ...Array.from(new Set(AJUDA_FAQ.map((item) => item.categoria)))];

export default function AjudaPesquisa() {
  const [termo, setTermo] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const resultados = useMemo(() => {
    const q = termo.trim().toLocaleLowerCase("pt-PT");
    return AJUDA_FAQ.filter((item) => {
      const categoriaOk = categoria === "Todas" || item.categoria === categoria;
      const textoOk = !q || (item.pergunta + " " + item.resposta + " " + item.categoria).toLocaleLowerCase("pt-PT").includes(q);
      return categoriaOk && textoOk;
    });
  }, [termo, categoria]);

  return (
    <div>
      <label htmlFor="ajuda-pesquisa" style={{ display: "block", color: "#17334b", fontSize: 13, fontWeight: 800, marginBottom: 8 }}>O que precisa de resolver?</label>
      <div style={{ display: "flex", alignItems: "center", gap: 10, border: "1px solid #dce5ec", borderRadius: 14, padding: "0 15px", background: "#fff", boxShadow: "0 8px 26px #17334b0b" }}>
        <span aria-hidden style={{ color: "#7890a2", fontSize: 19 }}>⌕</span>
        <input id="ajuda-pesquisa" type="search" value={termo} onChange={(event) => setTermo(event.target.value)} placeholder="Ex.: alterar fotografias, pagamento, API..." style={{ width: "100%", minWidth: 0, border: 0, outline: 0, padding: "16px 0", background: "transparent", color: "#17334b", font: "inherit", fontSize: 15 }} />
        {termo && <button type="button" onClick={() => setTermo("")} aria-label="Limpar pesquisa" style={{ border: 0, background: "transparent", color: "#607487", cursor: "pointer", fontSize: 18 }}>×</button>}
      </div>
      <div aria-label="Filtrar por categoria" style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "16px 0 24px" }}>
        {categorias.map((item) => {
          const ativo = categoria === item;
          return <button key={item} type="button" aria-pressed={ativo} onClick={() => setCategoria(item)} style={{ border: "1px solid " + (ativo ? "#173b59" : "#dce5ec"), borderRadius: 99, padding: "8px 12px", background: ativo ? "#173b59" : "#fff", color: ativo ? "#fff" : "#536a7c", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{item}</button>;
        })}
      </div>
      <p aria-live="polite" style={{ color: "#718395", fontSize: 12, margin: "0 0 12px" }}>{resultados.length} {resultados.length === 1 ? "resposta encontrada" : "respostas encontradas"}</p>
      <div style={{ display: "grid", gap: 10 }}>
        {resultados.map((item) => (
          <details key={item.pergunta} style={{ border: "1px solid #e1e8ee", borderRadius: 14, background: "#fff", padding: "0 18px" }}>
            <summary style={{ cursor: "pointer", listStylePosition: "outside", padding: "18px 0", color: "#17334b", fontWeight: 750, lineHeight: 1.5 }}>
              <span style={{ display: "inline-block", marginRight: 9, color: "#b77926", fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".06em" }}>{item.categoria}</span>
              {item.pergunta}
            </summary>
            <div style={{ padding: "0 0 18px 18px", color: "#5b7082", fontSize: 14, lineHeight: 1.8 }}>
              <p style={{ margin: 0 }}>{item.resposta}</p>
              {item.href && item.linkTexto && <p style={{ margin: "10px 0 0" }}><Link href={item.href} style={{ color: "#24547d", fontWeight: 800, textDecoration: "none" }}>{item.linkTexto} →</Link></p>}
            </div>
          </details>
        ))}
        {resultados.length === 0 && (
          <div style={{ border: "1px dashed #cbd8e2", borderRadius: 14, padding: 28, textAlign: "center", background: "#fff" }}>
            <strong style={{ color: "#17334b" }}>Não encontrámos uma resposta com esses termos.</strong>
            <p style={{ color: "#718395", fontSize: 13, lineHeight: 1.6 }}>Experimente outra palavra ou consulte os pedidos de apoio na sua conta.</p>
            <Link href="/conta/pedidos" style={{ color: "#24547d", fontWeight: 800 }}>Pedir apoio →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
