import type { Metadata } from "next";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import AjudaPesquisa from "@/components/AjudaPesquisa";
import { AJUDA_FAQ } from "@/lib/ajuda";
import { MARCA, SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Centro de ajuda | " + MARCA,
  description: "Encontre respostas sobre criação de sites, pagamentos, personalização, domínios, conta e integrações API do SiteFácil.",
  alternates: { canonical: "/ajuda" },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: AJUDA_FAQ.map((item) => ({
    "@type": "Question",
    name: item.pergunta,
    acceptedAnswer: { "@type": "Answer", text: item.resposta },
  })),
};

export default function AjudaPage() {
  return (
    <>
      <Topo />
      <main style={{ background: "#f6f8fa", color: "#17334b", minHeight: "70vh" }}>
        <section style={{ background: "#0f2a43", color: "#fff", padding: "64px 20px 58px" }}>
          <div className="wrap" style={{ maxWidth: 980 }}>
            <span style={{ display: "inline-flex", padding: "7px 12px", borderRadius: 99, background: "#ffffff18", color: "#c5e3f5", fontSize: 12, fontWeight: 800, letterSpacing: ".08em" }}>CENTRO DE AJUDA</span>
            <h1 style={{ fontSize: "clamp(36px, 5vw, 54px)", lineHeight: 1.08, letterSpacing: "-.045em", margin: "20px 0 14px", maxWidth: 720 }}>Respostas claras. Menos esperas.</h1>
            <p style={{ color: "#d0dce6", fontSize: 17, lineHeight: 1.7, maxWidth: 700, margin: 0 }}>Encontre rapidamente como criar, gerir e personalizar o seu site, consultar pagamentos ou ligar o SiteFácil às ferramentas que já utiliza.</p>
          </div>
        </section>

        <section className="wrap" style={{ maxWidth: 900, padding: "36px 20px 60px" }}>
          <AjudaPesquisa />
          <div style={{ marginTop: 34, borderRadius: 18, background: "#eaf1f7", padding: "22px clamp(18px, 3vw, 28px)", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
            <div style={{ maxWidth: 560 }}>
              <strong style={{ display: "block", fontSize: 17 }}>Ainda precisa de ajuda?</strong>
              <p style={{ color: "#5b7082", fontSize: 13, lineHeight: 1.7, margin: "6px 0 0" }}>Se já tem conta, envie um pedido de apoio e indique o site e o que pretende resolver. Assim conseguimos perceber melhor o contexto.</p>
            </div>
            <a href="/conta/pedidos" className="btn" style={{ background: "#173b59", color: "#fff", whiteSpace: "nowrap" }}>Pedir apoio</a>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 22, justifyContent: "center" }}>
            <a href="/modelos" style={{ color: "#24547d", fontWeight: 750, fontSize: 13, textDecoration: "none" }}>Explorar modelos</a>
            <span aria-hidden style={{ color: "#a7b5c0" }}>·</span>
            <a href="/api" style={{ color: "#24547d", fontWeight: 750, fontSize: 13, textDecoration: "none" }}>API e integrações</a>
            <span aria-hidden style={{ color: "#a7b5c0" }}>·</span>
            <a href="/conta" style={{ color: "#24547d", fontWeight: 750, fontSize: 13, textDecoration: "none" }}>A minha conta</a>
          </div>
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Rodape />
    </>
  );
}
