import type { Metadata } from "next";
import Link from "next/link";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import APIUseCases from "./APIUseCases";
import { MARCA, SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  title: "API para integrações | " + MARCA,
  description: "Integre o SiteFácil com bots, CRMs, automações e aplicações externas. Autenticação, endpoints, permissões e exemplos.",
  alternates: { canonical: "/api" },
};

const curl = `curl -X POST "$SITEFACIL_URL/api/v1/propostas" -H "Authorization: Bearer $SITEFACIL_API_KEY" -H "Content-Type: application/json" -d '{"tipo":"lavandaria","nome":"Lavandaria Exemplo","cidade":"Leiria","telefone":"912 345 678","servicos":["Lavagem e secagem"]}'`

const node = `const baseUrl = process.env.SITEFACIL_URL.replace(/\\/+$/, "");
const response = await fetch(
  \`\${baseUrl}/api/v1/propostas\`,
  {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.SITEFACIL_API_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tipo: "lavandaria",
      nome: "Lavandaria Exemplo",
      cidade: "Leiria",
      telefone: "912 345 678",
      servicos: ["Lavagem e secagem"],
    }),
  }
);

const data = await response.json();
if (!response.ok) throw new Error(data.erro ?? \`HTTP \${response.status}\`);
console.log(data.id, data.url);`;

const python = `import os
import requests

base_url = os.environ["SITEFACIL_URL"].rstrip("/")
response = requests.post(
    f"{base_url}/api/v1/propostas",
    headers={
        "Authorization": f"Bearer {os.environ['SITEFACIL_API_KEY']}",
        "Content-Type": "application/json",
    },
    json={
        "tipo": "lavandaria",
        "nome": "Lavandaria Exemplo",
        "cidade": "Leiria",
        "telefone": "912 345 678",
        "servicos": ["Lavagem e secagem"],
    },
    timeout=20,
)

response.raise_for_status()
proposta = response.json()
print(proposta["id"], proposta["url"])`;

const consulta = `curl "$SITEFACIL_URL/api/v1/propostas/$PROPOSTA_ID" -H "Authorization: Bearer $SITEFACIL_API_KEY"`;

const consultaOportunidade = `curl "$SITEFACIL_URL/api/v1/oportunidades/$OPORTUNIDADE_ID" -H "Authorization: Bearer $SITEFACIL_API_KEY"`;

const oportunidade = `curl -X POST "$SITEFACIL_URL/api/v1/oportunidades" \\
  -H "Authorization: Bearer $SITEFACIL_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "nome": "Negócio Exemplo",
    "tipo": "lavandaria",
    "cidade": "Leiria",
    "natureza_entidade": "pessoa_coletiva",
    "website_ausente_confirmado": true,
    "fonte_confirmada": true,
    "origem_nome": "Diretório empresarial autorizado",
    "origem_url": "https://exemplo.pt/empresas/negocio",
    "origem_licenca": "Termos da fonte, versão e secção aplicável"
  }'`;

const endpoints = [
  { method: "POST", path: "/api/v1/propostas", scope: "propostas:create", desc: "Cria uma demonstração privada a partir dos dados de um negócio. Resposta 201 com id, url, expiraEm e diasValidade." },
  { method: "GET", path: "/api/v1/propostas/{id}", scope: "propostas:read", desc: "Consulta o estado de uma demonstração criada pela própria integração. Não devolve dados pessoais nem conteúdo do site." },
  { method: "POST", path: "/api/v1/oportunidades", scope: "prospeccao:create", desc: "Regista uma oportunidade validada e com origem documentada. Não inicia contacto nem cria automaticamente uma proposta." },
  { method: "GET", path: "/api/v1/oportunidades/{id}", scope: "prospeccao:read", desc: "Consulta o estado de uma oportunidade pertencente à integração e, quando existe, o estado da demonstração associada." },
];

const scopes = [
  ["propostas:create", "Criar demonstrações privadas."],
  ["propostas:read", "Consultar o estado das demonstrações próprias."],
  ["prospeccao:create", "Registar oportunidades com fonte e condições de reutilização documentadas."],
  ["prospeccao:read", "Consultar o estado das oportunidades próprias."],
];

const errors = [
  ["400", "Pedido inválido", "Corrigir JSON, campos ou fonte."],
  ["401", "Não autenticado", "Confirmar a chave; emitir outra se necessário."],
  ["403", "Sem permissão", "Ativar o scope necessário na integração."],
  ["404", "Não encontrado", "Confirmar o ID e a integração proprietária."],
  ["409", "Duplicado", "Rever o registo existente; não repetir automaticamente."],
  ["413", "Pedido demasiado grande", "Reduzir o corpo enviado."],
  ["422", "Condição não cumprida", "Confirmar ausência de website próprio."],
  ["429", "Limite atingido", "Aplicar espera progressiva antes de repetir."],
  ["503", "Indisponibilidade temporária", "Repetir com espera progressiva e limite de tentativas."],
];

const API_BASE_URL = SITE_URL.replace(/\/+$/, "");

const codeStyle: React.CSSProperties = {
  margin: 0, padding: "20px", overflowX: "auto", borderRadius: 16,
  background: "#0b1724", color: "#e5edf5", fontSize: 13, lineHeight: 1.7,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

export default function ApiPage() {
  return (
    <>
      <Topo />
      <main style={{ background: "#f6f8fa", color: "#132b40", minHeight: "70vh" }}>
        <section style={{ background: "#0f2a43", color: "white", padding: "76px 20px 68px" }}>
          <div className="wrap" style={{ maxWidth: 1120 }}>
            <span style={{ display: "inline-flex", padding: "7px 12px", borderRadius: 99, background: "#ffffff18", color: "#c5e3f5", fontSize: 12, fontWeight: 700, letterSpacing: ".08em" }}>DEVELOPER PLATFORM · API V1</span>
            <h1 style={{ fontFamily: "var(--font-heading, inherit)", fontSize: "clamp(38px, 6vw, 64px)", lineHeight: 1.04, letterSpacing: "-.045em", maxWidth: 780, margin: "22px 0 18px" }}>Ligue o SiteFácil às ferramentas que já utiliza.</h1>
            <p style={{ maxWidth: 700, color: "#d0dce6", fontSize: 18, lineHeight: 1.7, margin: 0 }}>Crie demonstrações, registe oportunidades e acompanhe estados através de uma API simples. Ideal para CRMs, bots, parceiros e automações de servidor.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
              <a href="#quickstart" className="btn btn-grande" style={{ background: "#e8a84a", color: "#142b40", border: 0 }}>Começar a integrar</a>
              <a href="/openapi.yaml" className="btn btn-sec btn-grande" style={{ color: "white", borderColor: "#ffffff66" }} download>OpenAPI 3.1 ↓</a>
            </div>
            <p style={{ color: "#a9bdcc", fontSize: 13, marginTop: 22 }}>Base URL: <code style={{ color: "white" }}>{API_BASE_URL}</code> · HTTPS obrigatório · JSON</p>
          </div>
        </section>

        <section className="wrap" style={{ maxWidth: 1120, paddingTop: 52, paddingBottom: 24 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 14 }}>
            {[
              ["4", "operações disponíveis", "Criar e consultar propostas e oportunidades."],
              ["4", "permissões independentes", "Acesso mínimo por integração."],
              ["30 KB", "corpo máximo de proposta", "12 KB para registo de oportunidades."],
              ["30/h", "limite predefinido", "Configurável por integração no painel."],
            ].map(([n, t, d]) => <article key={t} style={{ background: "white", border: "1px solid #e2e8ee", borderRadius: 18, padding: 22 }}>
              <strong style={{ display: "block", fontSize: 30, letterSpacing: "-.04em", color: "#0f2a43" }}>{n}</strong>
              <strong style={{ display: "block", marginTop: 6 }}>{t}</strong>
              <p style={{ color: "#607487", fontSize: 13, lineHeight: 1.6, margin: "7px 0 0" }}>{d}</p>
            </article>)}
          </div>
        </section>

        <section id="quickstart" className="wrap" style={{ maxWidth: 1120, padding: "46px 20px" }}>
          <div style={{ maxWidth: 720 }}>
            <p style={{ color: "#b77926", fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>01 · QUICKSTART</p>
            <h2 style={{ fontSize: 34, letterSpacing: "-.035em", margin: "8px 0 12px" }}>A primeira integração em 3 passos</h2>
            <ol style={{ paddingLeft: 22, color: "#536a7c", lineHeight: 1.9 }}>
              <li>Na Administração, abra <strong>Integrações</strong> e crie uma chave com os scopes estritamente necessários.</li>
              <li>Guarde a chave num segredo do servidor como <code>SITEFACIL_API_KEY</code>. Defina <code>SITEFACIL_URL</code> como a origem HTTPS sem barra final. Nunca exponha a chave no browser ou num repositório.</li>
              <li>Envie um pedido HTTPS para um dos endpoints abaixo e guarde o identificador devolvido.</li>
            </ol>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: 16, marginTop: 26 }}>
            <div><h3 style={{ fontSize: 17 }}>cURL</h3><pre style={codeStyle}><code>{curl}</code></pre></div>
            <div><h3 style={{ fontSize: 17 }}>Node.js</h3><pre style={codeStyle}><code>{node}</code></pre></div>
            <div><h3 style={{ fontSize: 17 }}>Python</h3><pre style={codeStyle}><code>{python}</code></pre></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: 16, marginTop: 22 }}>
            <div><h3 style={{ fontSize: 17 }}>Consultar uma proposta</h3><pre style={codeStyle}><code>{consulta}</code></pre></div>
            <div><h3 style={{ fontSize: 17 }}>Registar uma oportunidade</h3><pre style={codeStyle}><code>{oportunidade}</code></pre></div>
            <div><h3 style={{ fontSize: 17 }}>Consultar uma oportunidade</h3><pre style={codeStyle}><code>{consultaOportunidade}</code></pre></div>
          </div>
        </section>

        <APIUseCases />
        <section id="endpoints" className="wrap" style={{ maxWidth: 1120, padding: "34px 20px 48px" }}>
          <p style={{ color: "#b77926", fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>04 · REFERÊNCIA</p>
          <h2 style={{ fontSize: 34, letterSpacing: "-.035em", margin: "8px 0 22px" }}>Endpoints</h2>
          <div style={{ display: "grid", gap: 12 }}>
            {endpoints.map((e) => <article key={e.path} style={{ background: "white", border: "1px solid #e2e8ee", borderRadius: 16, padding: 20 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11, fontWeight: 800, padding: "5px 8px", borderRadius: 6, background: e.method === "GET" ? "#e4f2e9" : "#e6eef8", color: e.method === "GET" ? "#24633c" : "#24547d" }}>{e.method}</span>
                <code style={{ fontSize: 15, fontWeight: 700 }}>{e.path}</code>
                <span style={{ marginLeft: "auto", color: "#718395", fontSize: 12 }}>Scope: <code>{e.scope}</code></span>
              </div>
              <p style={{ color: "#5b7082", lineHeight: 1.65, margin: "12px 0 0" }}>{e.desc}</p>
            </article>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16, marginTop: 22 }}>
            <article style={{ background: "white", border: "1px solid #e2e8ee", borderRadius: 16, padding: 22 }}>
              <h3 style={{ marginTop: 0 }}>Criar proposta</h3>
              <p style={{ color: "#5b7082", lineHeight: 1.7 }}>Campos mínimos: <code>tipo</code>, <code>nome</code>, <code>cidade</code>, <code>telefone</code> e pelo menos um item em <code>servicos</code>. O tipo tem de existir no catálogo.</p>
              <p style={{ color: "#5b7082", lineHeight: 1.7 }}>A resposta inclui um link privado com validade de 7 dias. A demonstração não é um site publicado nem uma aprovação do negócio.</p>
            </article>
            <article style={{ background: "white", border: "1px solid #e2e8ee", borderRadius: 16, padding: 22 }}>
              <h3 style={{ marginTop: 0 }}>Registar oportunidade</h3>
              <p style={{ color: "#5b7082", lineHeight: 1.7 }}>Requer <code>nome</code>, <code>tipo</code>, <code>cidade</code>, fonte, URL e descrição da licença/termos. Exige <code>website_ausente_confirmado: true</code> e <code>fonte_confirmada: true</code>.</p>
              <p style={{ color: "#5b7082", lineHeight: 1.7 }}>Não envia mensagens, não cria propostas e não autoriza contacto comercial automático. Google Maps não é aceite como fonte.</p>
            </article>
          </div>
        </section>

        <section style={{ background: "white", borderTop: "1px solid #e2e8ee", borderBottom: "1px solid #e2e8ee" }}>
          <div className="wrap" style={{ maxWidth: 1120, padding: "48px 20px" }}>
            <p style={{ color: "#b77926", fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>05 · SEGURANÇA</p>
            <h2 style={{ fontSize: 32, letterSpacing: "-.035em", margin: "8px 0 20px" }}>Autenticação e permissões</h2>
            <p style={{ color: "#5b7082", lineHeight: 1.75, maxWidth: 800 }}>Todas as operações usam <code>Authorization: Bearer sf_live_…</code>. A chave é apresentada uma única vez; a plataforma guarda o hash. Crie uma chave por serviço e ambiente, use apenas permissões necessárias e revogue imediatamente qualquer chave exposta.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 12 }}>
              {scopes.map(([scope, desc]) => <div key={scope} style={{ border: "1px solid #e2e8ee", borderRadius: 12, padding: 16 }}><code style={{ color: "#24547d", fontWeight: 700 }}>{scope}</code><p style={{ color: "#65798a", fontSize: 13, lineHeight: 1.6, margin: "7px 0 0" }}>{desc}</p></div>)}
            </div>
            <p style={{ color: "#5b7082", lineHeight: 1.7, marginTop: 18 }}>As respostas são JSON e incluem <code>Cache-Control: no-store</code>. Um ID de outra integração responde como inexistente. O limite horário é partilhado entre instâncias e configurável no painel.</p>
          </div>
        </section>

        <section className="wrap" style={{ maxWidth: 1120, padding: "48px 20px" }}>
          <p style={{ color: "#b77926", fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>06 · ERROS</p>
          <h2 style={{ fontSize: 32, letterSpacing: "-.035em", margin: "8px 0 20px" }}>Códigos de resposta</h2>
          <div style={{ overflowX: "auto", background: "white", border: "1px solid #e2e8ee", borderRadius: 14 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560, textAlign: "left" }}>
              <thead><tr style={{ background: "#edf2f6" }}>{["HTTP", "Significado", "O que fazer"].map(x => <th key={x} style={{ padding: 13, fontSize: 12 }}>{x}</th>)}</tr></thead>
              <tbody>{errors.map(([code, title, action]) => <tr key={code} style={{ borderTop: "1px solid #e8edf1" }}><td style={{ padding: 13 }}><code>{code}</code></td><td style={{ padding: 13 }}>{title}</td><td style={{ padding: 13, color: "#5b7082" }}>{action}</td></tr>)}</tbody>
            </table>
          </div>
          <p style={{ color: "#5b7082", lineHeight: 1.7, marginTop: 18 }}>Para <code>429</code> e <code>503</code>, use espera progressiva com jitter e um número máximo de tentativas. Não repita automaticamente erros de validação, autenticação ou duplicados. A API ainda não disponibiliza idempotency keys: perante timeout, confirme o estado antes de reenviar.</p>
        </section>

        <section style={{ background: "#0f2a43", color: "white" }}>
          <div className="wrap" style={{ maxWidth: 1120, padding: "42px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 24 }}>
            <div><h2 style={{ fontSize: 27, margin: "0 0 8px" }}>Precisa de mais detalhe técnico?</h2><p style={{ color: "#c4d2de", margin: 0 }}>Consulte a referência completa e a especificação OpenAPI.</p></div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a href="#endpoints" className="btn btn-sec" style={{ color: "white", borderColor: "#ffffff66" }}>Ver referência nesta página ↑</a>
              <a href="/openapi.yaml" download className="btn" style={{ background: "#e8a84a", color: "#142b40" }}>Descarregar especificação OpenAPI</a>
            </div>
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
