import PaginaLegal, { Seccao } from "@/components/PaginaLegal";
import BotaoCookies from "@/components/BotaoCookies";
import { MARCA, LEGAL_PENDENTE } from "@/lib/config";

export const metadata = { title: `Política de Cookies | ${MARCA}`, robots: LEGAL_PENDENTE ? { index: false, follow: false } : { index: true, follow: true } };

const seccoes: Seccao[] = [
  ["O que são", ["Cookies e tecnologias semelhantes (como o armazenamento local do browser) são pequenos ficheiros ou dados guardados no seu dispositivo. Esta página explica o que usamos."]],
  ["O que usamos", ["Usamos cookies de sessão e armazenamento local essenciais para autenticação, segurança e recuperação de rascunhos. Guardamos também algumas preferências locais da interface, como a cache temporária do perfil e a opção de ocultar a sugestão de instalação da app. A referência de parceiro só é guardada e enviada ao servidor depois de consentimento explícito. Não usamos cookies de publicidade, ferramentas de análise de terceiros nem seguimento entre sites. Os sites dos clientes não carregam estes itens da plataforma."]],
];

const linhas: [string, string, string, string][] = [
  ["sb-*-auth-token", "Essencial · cookie", "Sessão de autenticação Supabase. Permite entrar e manter a sessão de forma segura.", "Gerida pelo Supabase; renovação e expiração seguem as definições de sessão."],
  ["sf_consent", "Preferências · cookie + localStorage", "Guarda a escolha entre só essenciais e aceitar a referência de parceiro.", "1 ano"],
  ["sf_admin", "Essencial · cookie HttpOnly", "Sessão de administração por palavra-passe (apenas quando esse método está configurado).", "7 dias"],
  ["sf_ref", "Com consentimento · cookie HttpOnly + localStorage", "Código de parceiro usado para atribuir uma eventual venda. Só é enviado ao servidor depois de consentimento explícito.", "Cookie: 30 dias. Cópia local: validada antes de uso e removida quando expirada ou inválida."],
  ["sf_u", "Funcional · localStorage", "Cache curta do nome, email e perfil para apresentar o menu da conta sem esperar pela rede. A sessão continua a ser validada no servidor.", "Revalidada após 2 minutos; removida ao terminar ou perder a sessão."],
  ["sf_instalar_dispensado", "Funcional · localStorage", "Guarda a preferência «Agora não» para não voltar a mostrar a sugestão de instalar a app.", "Até os dados do browser serem limpos."],
  ["sf_rascunho_<tipo>", "Essencial · sessionStorage", "Guarda temporariamente os dados e textos preenchidos na etapa de criação do site, sem guardar a palavra-passe.", "Até fechar o separador; removido também após compra confirmada."],
  ["sf_rascunho (IndexedDB)", "Essencial · IndexedDB", "Guarda localmente as fotografias escolhidas antes da compra para evitar que se percam durante a criação.", "Até a compra ficar concluída e o rascunho ser removido, ou até os dados do browser serem limpos."],
];

export default function Cookies() {
  return (
    <PaginaLegal
      titulo="Política de Cookies"
      atualizado="6 de dezembro de 2026"
      seccoes={seccoes}
      extra={
        <>
          <h2>3. Lista de itens</h2>
          <div className="tabela-w">
            <table className="tabela"><thead><tr><th>Nome</th><th>Tipo</th><th>Finalidade</th><th>Duração</th></tr></thead>
              <tbody>{linhas.map((l) => <tr key={l[0]}>{l.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody></table>
          </div>
          <h2>4. Conteúdos de terceiros</h2>
          <p>Algumas imagens dos modelos são carregadas a partir da Unsplash e da Pexels. Estes serviços podem registar o seu endereço IP quando a imagem é pedida.</p>
          <h2>5. Alterar as suas escolhas</h2>
          <p>Pode mudar a sua decisão a qualquer momento. Também pode apagar os dados do site nas definições do seu browser.</p>
          <p><BotaoCookies className="btn btn-sec" /></p>
        </>
      }
    />
  );
}
