import PaginaLegal, { Seccao } from "@/components/PaginaLegal";
import BotaoCookies from "@/components/BotaoCookies";
import { MARCA, LEGAL_PENDENTE } from "@/lib/config";

export const metadata = { title: `Política de Cookies | ${MARCA}`, robots: LEGAL_PENDENTE ? { index: false, follow: false } : { index: true, follow: true } };

const seccoes: Seccao[] = [
  ["O que são", ["Cookies e tecnologias semelhantes (como o armazenamento local do browser) são pequenos ficheiros ou dados guardados no seu dispositivo. Esta página explica o que usamos."]],
  ["O que usamos", ["Não usamos cookies de publicidade, de análise de terceiros nem de seguimento entre sites. A referência de parceiro só é guardada durante 30 dias depois de aceitar essa preferência. Se recusar, não atribuímos a visita a um parceiro. Os sites criados pelos nossos clientes não guardam nada no seu dispositivo."]],
];

const linhas: [string, string, string, string][] = [
  ["sf_consent", "Preferências", "Guarda a sua escolha sobre estas preferências", "1 ano"],
  ["sf_rascunho_*", "Essencial", "Guarda os dados que está a preencher, para não os perder", "Até fechar o separador"],
  ["sf_admin", "Essencial", "Sessão de administração (só utilizadores autorizados)", "7 dias"],
  ["sf_ref", "Com consentimento", "Lembra o parceiro que o recomendou, para lhe atribuir a venda", "30 dias"],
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
