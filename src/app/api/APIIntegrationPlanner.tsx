"use client";

import { useState } from "react";
import type { CSSProperties } from "react";

const recipes = [
  {
    id: "crm",
    title: "Ligar um CRM",
    subtitle: "Criar demonstrações quando a equipa regista um potencial cliente.",
    icon: "↗",
    purpose: "Evitar copiar os dados de um negócio do CRM para o SiteFácil. O teu servidor cria a demonstração e guarda o identificador no registo do cliente.",
    scopes: ["propostas:create", "propostas:read"],
    endpoints: ["POST /api/v1/propostas", "GET /api/v1/propostas/{id}"],
    steps: ["Adicionar uma ação no CRM ou num webhook.", "Enviar os dados para o teu backend.", "O backend valida os campos e cria a proposta.", "Guardar o ID e o link devolvidos no CRM.", "Consultar o estado quando necessário."],
    prompt: "Implementar uma integração entre o meu CRM e o SiteFácil. Usar um endpoint privado no backend, guardar SITEFACIL_API_KEY em variável de ambiente, criar propostas através de POST /api/v1/propostas, guardar o id e url devolvidos no registo do CRM e consultar o estado através de GET /api/v1/propostas/{id}. Usar apenas os scopes propostas:create e propostas:read. Nunca expor a chave no browser."
  },
  {
    id: "bot",
    title: "Criar um bot ou assistente",
    subtitle: "O bot recolhe dados; o backend pede a demonstração em segurança.",
    icon: "✳",
    purpose: "Permitir que um assistente recolha nome, atividade, cidade, telefone e serviços. A chave fica no servidor, nunca nas instruções do modelo, no widget ou no browser.",
    scopes: ["propostas:create"],
    endpoints: ["POST /api/v1/propostas"],
    steps: ["O bot recolhe os dados e pede confirmação ao utilizador.", "Envia os dados para uma rota privada do teu backend.", "O backend valida e chama a API SiteFácil.", "Devolve ao utilizador o link privado da demonstração.", "Não publiques nem contactes o negócio automaticamente."],
    prompt: "Criar um backend seguro para um bot que recolhe dados de negócios e pede uma demonstração ao SiteFácil. A chave SITEFACIL_API_KEY fica exclusivamente no servidor. O bot chama uma rota privada do backend; esta valida os dados e usa POST /api/v1/propostas. Não disponibilizar a chave ao modelo, ao browser ou ao cliente. Usar apenas propostas:create."
  },
  {
    id: "automation",
    title: "Automatizar com n8n ou Make",
    subtitle: "Transformar um formulário ou evento num fluxo controlado.",
    icon: "⌘",
    purpose: "Ligar formulários, folhas de cálculo ou ferramentas no-code ao SiteFácil. O passo HTTP deve correr num ambiente privado e guardar a chave como segredo.",
    scopes: ["propostas:create", "propostas:read"],
    endpoints: ["POST /api/v1/propostas", "GET /api/v1/propostas/{id}"],
    steps: ["Criar um trigger para o formulário ou evento.", "Validar os campos obrigatórios antes do pedido.", "Usar um passo HTTP no servidor com Bearer token guardado como segredo.", "Guardar o ID devolvido na ferramenta de origem.", "Tratar 400, 401, 403, 409, 429 e 503 sem ciclos infinitos."],
    prompt: "Desenhar um fluxo n8n/Make para criar propostas no SiteFácil. O token deve ser guardado em credencial/secret do servidor, nunca em campos públicos. Validar dados antes do POST /api/v1/propostas, guardar id e url, e opcionalmente consultar GET /api/v1/propostas/{id}. Implementar tratamento explícito de erros e backoff com limite para 429/503. Scopes: propostas:create e propostas:read."
  },
  {
    id: "partner",
    title: "Criar um portal de parceiros",
    subtitle: "Dar aos parceiros uma área própria para submeter e acompanhar pedidos.",
    icon: "◫",
    purpose: "Criar um portal com autenticação própria. Cada parceiro usa o teu sistema; o backend associa o pedido à integração correspondente e consulta apenas os seus registos.",
    scopes: ["propostas:create", "propostas:read"],
    endpoints: ["POST /api/v1/propostas", "GET /api/v1/propostas/{id}"],
    steps: ["Autenticar o parceiro no teu portal.", "Associar a sessão ao parceiro no backend.", "Validar os dados e criar a proposta pela API.", "Guardar o ID devolvido na conta do parceiro.", "Consultar apenas os IDs criados pela integração associada."],
    prompt: "Construir um portal de parceiros ligado à API SiteFácil. Criar autenticação própria para os parceiros e nunca entregar a chave API ao cliente. O backend valida a sessão, cria propostas com POST /api/v1/propostas e guarda o ID associado ao parceiro. Consultas com GET /api/v1/propostas/{id}. Aplicar isolamento por parceiro na própria base de dados e usar scopes propostas:create e propostas:read."
  },
  {
    id: "leads",
    title: "Registar oportunidades validadas",
    subtitle: "Receber oportunidades com origem e condições de utilização documentadas.",
    icon: "✓",
    purpose: "Integrar um sistema interno de pesquisa ou validação de oportunidades. O registo não inicia contacto comercial nem autoriza a reutilização dos dados.",
    scopes: ["prospeccao:create", "prospeccao:read"],
    endpoints: ["POST /api/v1/oportunidades", "GET /api/v1/oportunidades/{id}"],
    steps: ["Recolher dados de uma fonte cuja utilização é permitida.", "Confirmar manualmente a ausência de website próprio.", "Registar a origem, URL e termos/licença aplicáveis.", "Enviar a oportunidade com as confirmações exigidas.", "Submeter a revisão humana antes de qualquer contacto."],
    prompt: "Integrar o meu sistema de validação de oportunidades com o SiteFácil. Só enviar registos cuja fonte e condições de reutilização tenham sido verificadas e cuja ausência de website próprio esteja confirmada. Usar POST /api/v1/oportunidades com origem_nome, origem_url, origem_licenca, fonte_confirmada=true e website_ausente_confirmado=true. Consultar GET /api/v1/oportunidades/{id}. Não automatizar contacto comercial. Scopes: prospeccao:create e prospeccao:read."
  },
] as const;

const styles: Record<string, CSSProperties> = {
  shell: { border: "1px solid #dfe7ed", borderRadius: 20, background: "#fff", overflow: "hidden", boxShadow: "0 14px 40px #17334b0b" },
  choice: { width: "100%", textAlign: "left", border: "1px solid #e1e8ee", borderRadius: 13, padding: 14, cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start", background: "#fff", color: "#17334b" },
  tag: { display: "inline-flex", alignItems: "center", borderRadius: 7, padding: "6px 9px", background: "#edf3f7", color: "#24547d", fontSize: 12, fontWeight: 700 },
  action: { border: 0, borderRadius: 10, padding: "11px 15px", background: "#e8a84a", color: "#142b40", fontWeight: 800, cursor: "pointer" },
};

export default function APIIntegrationPlanner() {
  const [selected, setSelected] = useState<(typeof recipes)[number]["id"]>("crm");
  const [copied, setCopied] = useState(false);
  const recipe = recipes.find((item) => item.id === selected) ?? recipes[0];

  async function copyPlan() {
    try {
      await navigator.clipboard.writeText(recipe.prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="planeador-integracao" className="wrap" style={{ maxWidth: 1120, padding: "48px 20px 58px" }}>
      <p style={{ color: "#b77926", fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>03 · PLANEADOR INTERATIVO</p>
      <h2 style={{ fontSize: 34, letterSpacing: "-.035em", margin: "8px 0 12px", color: "#17334b" }}>O que pretende ligar ao SiteFácil?</h2>
      <p style={{ color: "#5b7082", lineHeight: 1.75, maxWidth: 780, margin: "0 0 24px" }}>Escolha o cenário mais próximo da sua ideia. Veja o que a integração faz, quais as permissões mínimas e como a implementar. Pode copiar um briefing técnico para entregar à sua equipa ou a um assistente de programação.</p>
      <div style={styles.shell}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
          <div style={{ padding: 14, background: "#f7f9fb", borderBottom: "1px solid #e3eaf0" }}>
            <p style={{ margin: "4px 8px 12px", fontSize: 11, fontWeight: 800, letterSpacing: ".1em", color: "#7a8d9d" }}>ESCOLHA UM CENÁRIO</p>
            <div style={{ display: "grid", gap: 8 }}>
              {recipes.map((item) => {
                const active = selected === item.id;
                return (
                  <button key={item.id} type="button" aria-pressed={active} onClick={() => { setSelected(item.id); setCopied(false); }} style={{ ...styles.choice, borderColor: active ? "#b77926" : "#e1e8ee", background: active ? "#fff8ec" : "#fff", boxShadow: active ? "inset 3px 0 #e8a84a" : "none" }}>
                    <span aria-hidden style={{ width: 30, height: 30, flex: "0 0 30px", display: "grid", placeItems: "center", borderRadius: 9, background: active ? "#f5e4c8" : "#edf3f7", color: "#24547d", fontWeight: 800 }}>{item.icon}</span>
                    <span><strong style={{ display: "block", fontSize: 13 }}>{item.title}</strong><span style={{ display: "block", marginTop: 4, color: "#718395", fontSize: 11, lineHeight: 1.45 }}>{item.subtitle}</span></span>
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ padding: "24px clamp(18px, 3vw, 34px)", minWidth: 0 }}>
            <span style={{ color: "#b77926", fontSize: 11, fontWeight: 800, letterSpacing: ".1em" }}>PLANO RECOMENDADO</span>
            <h3 style={{ margin: "8px 0", color: "#17334b", fontSize: 24 }}>{recipe.title}</h3>
            <p style={{ margin: "0 0 20px", color: "#5b7082", fontSize: 14, lineHeight: 1.7 }}>{recipe.purpose}</p>
            <h4 style={{ color: "#17334b", fontSize: 13, margin: "0 0 9px" }}>Permissões mínimas</h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 20 }}>
              {recipe.scopes.map((scope) => <code key={scope} style={styles.tag}>{scope}</code>)}
            </div>
            <h4 style={{ color: "#17334b", fontSize: 13, margin: "0 0 9px" }}>Endpoints utilizados</h4>
            <div style={{ display: "grid", gap: 7, marginBottom: 20 }}>
              {recipe.endpoints.map((endpoint) => <code key={endpoint} style={{ color: "#24547d", fontSize: 12 }}>{endpoint}</code>)}
            </div>
            <h4 style={{ color: "#17334b", fontSize: 13, margin: "0 0 9px" }}>Implementação passo a passo</h4>
            <ol style={{ margin: "0 0 22px", paddingLeft: 21, color: "#5b7082", fontSize: 13, lineHeight: 1.8 }}>
              {recipe.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <div style={{ borderRadius: 13, padding: 16, background: "#0b1724", color: "#e5edf5" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <strong style={{ fontSize: 13 }}>Briefing técnico pronto a copiar</strong>
                <button type="button" onClick={copyPlan} style={styles.action}>{copied ? "Copiado ✓" : "Copiar briefing"}</button>
              </div>
              <p style={{ color: "#b9c9d6", fontSize: 12, lineHeight: 1.65, margin: "9px 0 0" }}>Inclui o objetivo, endpoints, scopes e regras de segurança deste cenário.</p>
            </div>
          </div>
        </div>
      </div>
      <p style={{ color: "#718395", fontSize: 12, lineHeight: 1.65, marginTop: 14 }}>Nota: o planeador não cria chaves nem executa pedidos. As chaves são geridas na área de Administração e devem permanecer no servidor.</p>
    </section>
  );
}
