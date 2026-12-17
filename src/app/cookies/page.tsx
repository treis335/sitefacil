import PaginaLegal, { Seccao } from "@/components/PaginaLegal";
import BotaoCookies from "@/components/BotaoCookies";
import { MARCA, LEGAL_PENDENTE } from "@/lib/config";

export const metadata = { title: `Política de Cookies | ${MARCA}`, robots: LEGAL_PENDENTE ? { index: false, follow: false } : { index: true, follow: true } };

const seccoes: Seccao[] = [
  ["O que são cookies e tecnologias semelhantes", [
    "Cookies são pequenos ficheiros guardados pelo browser. A plataforma também utiliza armazenamento local do browser, armazenamento de sessão, IndexedDB e Cache Storage. Estes mecanismos são diferentes entre si; por isso, são identificados separadamente nas tabelas abaixo.",
    "Este inventário foi preparado a partir do código da aplicação. Antes da versão jurídica final, deve ser comparado com uma inspeção do browser em produção, incluindo cookies criados automaticamente por fornecedores e configurações de infraestrutura."
  ]],
  ["O que usamos", [
    "O código auditado não contém integrações de publicidade, pixels de marketing ou ferramentas de análise de terceiros. Não identificámos Google Analytics, Meta Pixel, PostHog, Plausible ou ferramentas equivalentes no código pesquisado.",
    "Com o consentimento específico para atribuição de parceiro, guardamos um código de referência para associar uma eventual compra à recomendação recebida. Sem essa autorização, a referência é removida do armazenamento local e o servidor elimina o respetivo cookie.",
    "A aplicação usa também armazenamento técnico para autenticação, funcionamento da conta, preferências da interface, rascunhos de formulários e fotografias escolhidas antes de concluir uma operação. Estes dados não são todos cookies; estão discriminados na secção de armazenamento no dispositivo.",
    "As páginas públicas dos sites de clientes não recebem, pelo código auditado, ferramentas de análise ou publicidade instaladas pelo SiteFácil. Nas páginas servidas em /s/ no mesmo domínio da plataforma podem existir cookies próprios do domínio já definidos pela aplicação. O service worker da plataforma não é registado nas páginas /s/, /embed/ ou nos subdomínios dos clientes e, quando já está ativo no domínio principal, limita a cache a recursos estáticos."
  ]]
];

const linhasCookies: [string, string, string, string][] = [
  ["sf_consent", "Preferências", "Regista a escolha entre armazenamento essencial e autorização para atribuição de parceiro. Também existe uma cópia em localStorage.", "Até 1 ano a partir da escolha; não é renovado em visitas posteriores. A escolha local guarda a mesma data de expiração e é eliminada quando expira."],
  ["sf_ref", "Atribuição de parceiro — só após consentimento", "Código de referência usado para atribuir uma eventual compra ao parceiro que recomendou a plataforma. Cookie HttpOnly.", "30 dias"],
  ["sf_admin", "Autenticação de administração", "Sessão administrativa por palavra-passe. Cookie HttpOnly, SameSite=Lax e Secure em produção HTTPS.", "7 dias"],
  ["sf_next", "Fluxo de autenticação", "Destino interno seguro para regressar depois da autenticação Google. Cookie HttpOnly; eliminado no callback.", "Até 10 minutos"],
  ["sb-<project-ref>-auth-token[.N]", "Autenticação da conta", "Sessão gerida pelo Supabase Auth. Pode ser dividida em vários cookies; validade e renovação dependem da configuração de sessão do Supabase.", "Definida pela sessão/configuração Supabase"]
];

const linhasArmazenamento: [string, string, string, string][] = [
  ["sf_consent", "localStorage", "Registo versionado da escolha (essenciais ou todos) e da respetiva data de expiração.", "Até 1 ano a partir da escolha; a aplicação elimina o registo expirado e volta a pedir consentimento."],
  ["sf_ref", "localStorage", "Código do parceiro e data de registo, para atribuição apenas depois do consentimento. Referências com mais de 30 dias são ignoradas na utilização; a chave pode permanecer até ser substituída, recusada ou apagada.", "Sem expiração automática da chave."],
  ["sf_u", "localStorage", "Cache de nome, email e perfil da conta para apresentar rapidamente o menu. É apagada quando a sessão não existe ou quando a pessoa termina sessão; a cache só é considerada recente durante 2 minutos.", "Sem prazo de eliminação automático da chave."],
  ["sf_instalar_dispensado", "localStorage", "Lembra que a pessoa dispensou o convite para instalar a aplicação.", "Sem expiração automática definida."],
  ["sf_rascunho_<tipo>", "sessionStorage", "Rascunho do formulário de criação do site, incluindo dados de contacto e negócio, textos e etapa do formulário. É eliminado após a conclusão bem-sucedida da operação.", "Enquanto durar a sessão do separador; normalmente é apagado quando o separador é fechado."],
  ["sf_rascunho / imagens", "IndexedDB", "Fotografias e ficheiros escolhidos para o site antes da operação ser concluída. A aplicação tenta eliminá-los depois da conclusão bem-sucedida.", "Sem expiração automática para rascunhos abandonados; o utilizador pode limpar os dados do browser."],
  ["sf-v2-estaticos", "Cache Storage", "Cache de recursos estáticos da aplicação (código estático, ícones, fontes e imagens). Não guarda HTML de páginas, respostas de API, dados da conta ou conteúdo dos sites.", "Mantida pelo browser até atualização da versão do service worker ou limpeza dos dados do site."]
];

export default function Cookies() {
  return (
    <PaginaLegal
      titulo="Política de Cookies e Armazenamento"
      atualizado="17 de dezembro de 2026"
      seccoes={seccoes}
      extra={
        <>
          <h2>3. Cookies utilizados pela plataforma</h2>
          <p>Os cookies abaixo são definidos pelo SiteFácil ou pelo mecanismo de autenticação Supabase. Os cookies de autenticação só são utilizados quando a respetiva funcionalidade está configurada.</p>
          <div className="tabela-w">
            <table className="tabela">
              <thead><tr><th>Nome</th><th>Categoria</th><th>Finalidade</th><th>Duração</th></tr></thead>
              <tbody>{linhasCookies.map((l) => <tr key={l[0]}>{l.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <h2>4. Outro armazenamento no dispositivo</h2>
          <p>Os itens seguintes não são cookies. São utilizados para guardar preferências, permitir que a pessoa retome um formulário, apresentar a conta ou disponibilizar recursos estáticos.</p>
          <div className="tabela-w">
            <table className="tabela">
              <thead><tr><th>Identificador</th><th>Tecnologia</th><th>Dados e finalidade</th><th>Conservação</th></tr></thead>
              <tbody>{linhasArmazenamento.map((l) => <tr key={l[0]}>{l.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <h2>5. Conteúdos e serviços de terceiros</h2>
          <p>Algumas imagens dos modelos são carregadas a partir de servidores da Unsplash e da Pexels. Quando o browser pede essas imagens, os respetivos fornecedores recebem o endereço IP e dados técnicos necessários ao pedido. O inventário e as condições desses fornecedores devem ser confirmados antes do lançamento.</p>
          <h2>6. Alterar ou retirar a sua escolha</h2>
          <p>Pode alterar a sua escolha a qualquer momento através do botão abaixo. Também pode apagar cookies e outros dados guardados no dispositivo nas definições do browser. A eliminação manual pode terminar a sessão ou apagar rascunhos que ainda não tenham sido enviados.</p>
          <p><BotaoCookies className="btn btn-sec" /></p>
          <p>Para a versão final, o SiteFácil deve confirmar este inventário numa sessão de browser limpa e nas principais situações de utilização, incluindo autenticação, compra, área de administração e navegação num site de cliente.</p>
        </>
      }
    />
  );
}
