const cases = [
  {
    title: "CRM e gestão comercial",
    description: "Quando um comercial regista um negócio no CRM, o seu servidor pode criar uma demonstração no SiteFácil e guardar o ID e o link para acompanhamento.",
    flow: "CRM → SiteFácil → estado da proposta",
    scopes: "propostas:create · propostas:read",
  },
  {
    title: "Assistente ou bot",
    description: "Um bot pode recolher os dados fornecidos pelo utilizador e pedir ao seu backend para preparar uma demonstração. A chave nunca fica no bot ou no browser.",
    flow: "Formulário / bot → backend → SiteFácil",
    scopes: "propostas:create",
  },
  {
    title: "Agência com vários clientes",
    description: "Uma agência pode ligar o seu sistema interno ao SiteFácil, criar demonstrações para negócios autorizados e acompanhar cada uma sem partilhar credenciais entre equipas.",
    flow: "Painel da agência → API → propostas",
    scopes: "propostas:create · propostas:read",
  },
  {
    title: "n8n, Make ou automações",
    description: "Um fluxo no-code pode receber um registo de um formulário, verificar os dados e chamar a API através de um passo HTTP com a chave guardada como segredo.",
    flow: "Formulário → automação → SiteFácil",
    scopes: "Scopes mínimos para cada fluxo",
  },
  {
    title: "Prospeção com validação",
    description: "Um sistema externo pode registar oportunidades cuja fonte e condições de reutilização foram verificadas. A equipa revê a oportunidade antes de qualquer contacto.",
    flow: "Fonte autorizada → validação → oportunidade",
    scopes: "prospeccao:create · prospeccao:read",
  },
  {
    title: "Portal próprio para parceiros",
    description: "Pode criar uma área para parceiros onde estes submetem pedidos e consultam apenas os estados dos registos criados pela sua própria integração.",
    flow: "Portal parceiro → API → estados próprios",
    scopes: "propostas:create · propostas:read",
  },
];

const steps = [
  ["1", "Receber", "O formulário, CRM, bot ou automação recolhe os dados."],
  ["2", "Validar", "O backend verifica os campos, a origem e as permissões aplicáveis."],
  ["3", "Enviar", "O backend chama o endpoint com a chave e o scope corretos."],
  ["4", "Guardar", "Guarda o ID devolvido e associa-o ao registo no seu sistema."],
  ["5", "Acompanhar", "Consulta o estado sem aceder a dados de outras integrações."],
];

export default function APIUseCases() {
  return (
    <>
      <section style={{ background: "white", borderTop: "1px solid #e2e8ee", borderBottom: "1px solid #e2e8ee" }}>
        <div className="wrap" style={{ maxWidth: 1120, padding: "52px 20px" }}>
          <p style={{ color: "#b77926", fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>02 · POSSIBILIDADES</p>
          <h2 style={{ fontSize: 34, letterSpacing: "-.035em", margin: "8px 0 12px" }}>O que pode construir com a API?</h2>
          <p style={{ color: "#5b7082", lineHeight: 1.75, maxWidth: 780, margin: "0 0 26px" }}>A API é a ponte entre o SiteFácil e os sistemas que já utiliza. Em vez de copiar informação entre ferramentas, pode criar um fluxo onde os dados entram uma vez e seguem para o processo certo.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 14 }}>
            {cases.map((item) => (
              <article key={item.title} style={{ background: "#f7f9fb", border: "1px solid #e2e8ee", borderRadius: 16, padding: 20 }}>
                <h3 style={{ margin: "0 0 9px", fontSize: 17, color: "#17334b" }}>{item.title}</h3>
                <p style={{ color: "#5b7082", fontSize: 14, lineHeight: 1.7, margin: "0 0 15px" }}>{item.description}</p>
                <p style={{ color: "#24547d", fontSize: 12, fontWeight: 700, margin: "0 0 8px" }}>{item.flow}</p>
                <code style={{ color: "#718395", fontSize: 11 }}>{item.scopes}</code>
              </article>
            ))}
          </div>
          <div style={{ background: "#fff8ec", border: "1px solid #f0dfc3", borderRadius: 14, padding: 18, marginTop: 18 }}>
            <strong style={{ color: "#6d4a19" }}>Importante: automatizar não significa contactar automaticamente.</strong>
            <p style={{ color: "#725f48", fontSize: 13, lineHeight: 1.7, margin: "6px 0 0" }}>A API cria e consulta registos. Não envia emails, SMS ou mensagens, não publica sites e não substitui a validação da origem dos dados, da base legal ou das permissões de contacto. Mantenha a revisão humana antes de qualquer ação comercial.</p>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ maxWidth: 1120, padding: "50px 20px" }}>
        <p style={{ color: "#b77926", fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>03 · DESENHAR A INTEGRAÇÃO</p>
        <h2 style={{ fontSize: 32, letterSpacing: "-.035em", margin: "8px 0 12px" }}>Como deve funcionar na prática?</h2>
        <p style={{ color: "#5b7082", lineHeight: 1.75, maxWidth: 760 }}>A regra é simples: o seu sistema fala com o seu backend; o backend fala com o SiteFácil. Assim, a chave fica protegida e pode controlar validações, permissões e registos.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10, marginTop: 22 }}>
          {steps.map(([number, title, description]) => (
            <article key={number} style={{ background: "white", border: "1px solid #e2e8ee", borderRadius: 14, padding: 18 }}>
              <span style={{ display: "inline-grid", placeItems: "center", width: 30, height: 30, borderRadius: 99, background: "#eaf1f7", color: "#24547d", fontWeight: 800 }}>{number}</span>
              <h3 style={{ margin: "12px 0 6px", fontSize: 16 }}>{title}</h3>
              <p style={{ color: "#607487", fontSize: 13, lineHeight: 1.65, margin: 0 }}>{description}</p>
            </article>
          ))}
        </div>
        <div style={{ marginTop: 20, padding: 20, borderRadius: 14, background: "#0b1724", color: "#e5edf5" }}>
          <strong>Arquitetura recomendada</strong>
          <p style={{ color: "#c4d2de", fontSize: 13, lineHeight: 1.7, margin: "8px 0 0" }}>Utilizador / CRM / bot <span style={{ color: "#e8a84a" }}>→</span> Backend privado <span style={{ color: "#e8a84a" }}>→</span> API SiteFácil <span style={{ color: "#e8a84a" }}>→</span> ID e estado devolvidos ao seu sistema.</p>
        </div>
      </section>
    </>
  );
}
