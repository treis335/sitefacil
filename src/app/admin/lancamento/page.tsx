import Link from "next/link";
import Ico from "@/components/Icones";
import { exigirAdmin } from "@/lib/admin";
import { LEGAL_PENDENTE, ROOT_DOMAIN } from "@/lib/config";
import { modoTeste, stripeAtivo } from "@/lib/stripe";

type Estado = "protegido" | "preparado" | "pendente" | "espera";

function estadoTexto(estado: Estado) {
  return estado === "protegido" ? "Protegido" :
    estado === "preparado" ? "Preparado" :
    estado === "espera" ? "Em espera por custos" : "Pendente";
}

function Cartao({ titulo, estado, detalhe, href, link }: {
  titulo: string;
  estado: Estado;
  detalhe: string;
  href?: string;
  link?: string;
}) {
  const tom = estado === "protegido" || estado === "preparado" ? "bom" : estado === "espera" ? "aviso" : "mau";
  return (
    <article className="pcard reg">
      <div className="psite-topo">
        <h3>{titulo}</h3>
        <span className={`conta-badge ${tom}`}>{estadoTexto(estado)}</span>
      </div>
      <p className="nota">{detalhe}</p>
      {href && link && <Link href={href} className="plink">{link} →</Link>}
    </article>
  );
}

export default async function Lancamento() {
  await exigirAdmin();

  const chaveStripe = process.env.STRIPE_SECRET_KEY ?? "";
  const stripeConfigurado = stripeAtivo();
  const stripeTeste = stripeConfigurado && modoTeste();

  const pagamentos = !stripeConfigurado
    ? { estado: "pendente" as Estado, titulo: "Stripe não configurado", detalhe: "Não existe uma chave Stripe utilizável neste ambiente. O checkout permanece indisponível." }
    : stripeTeste
      ? { estado: "protegido" as Estado, titulo: "Stripe em Test Mode", detalhe: "A aplicação aceita apenas chaves de teste. A rota de checkout recusa qualquer chave que não seja Test Mode; nenhum pagamento real deve ser iniciado." }
      : { estado: "protegido" as Estado, titulo: "Chave fora de Test Mode bloqueada", detalhe: "Foi detetada uma chave que não começa por sk_test_. O checkout e o webhook têm uma proteção que recusa este modo. Não remover essa proteção." };

  const itensComCusto = [
    {
      titulo: "Plano de alojamento compatível com atividade comercial",
      estado: "espera" as Estado,
      detalhe: "O projeto está num plano Hobby, limitado pela Vercel a uso pessoal/não comercial. A Fair Use Policy considera comercial uma deployment usada para benefício financeiro de qualquer pessoa envolvida, incluindo trabalho pago de desenvolvimento. Não tratar este alojamento como autorizado para operação, aquisição de clientes ou demonstração comercial. Pro/Enterprise fica em espera por custos; este painel não altera subscrições.",
    },
    {
      titulo: "Domínio próprio da plataforma",
      estado: "espera" as Estado,
      detalhe: ROOT_DOMAIN
        ? "Existe uma variável de domínio base. Ainda é necessário confirmar o registo, a associação na Vercel, DNS, TLS e URL canónico antes de considerar este ponto concluído."
        : "Não existe domínio base configurado no ambiente. Compra e configuração ficam em espera por custos; a produção continua no endereço Vercel.",
    },
    {
      titulo: "Registo de domínios próprios para clientes",
      estado: "espera" as Estado,
      detalhe: "A pesquisa .pt/.com é informativa. Não existe reserva, registo, compra ou cobrança automática. Contratos, taxas e créditos do fornecedor em produção ficam em espera.",
      href: "/conta/dominios",
      link: "Ver o estado comunicado na área de domínios",
    },
  ];

  const itensSemCusto = [
    {
      titulo: "Stripe — validação funcional em Test Mode",
      estado: "pendente" as Estado,
      detalhe: "A proteção de código e os testes automáticos não provam um checkout completo. Continua por documentar um percurso de teste integrado: checkout, retorno, webhook, publicação e repetição segura.",
    },
    {
      titulo: "Publicação ponta a ponta",
      estado: "pendente" as Estado,
      detalhe: "O build e os testes de regressão passam, mas ainda é necessária evidência de um percurso controlado com conta de teste: criar, pagar em Test Mode, publicar, abrir o URL e editar depois.",
      href: "/modelos",
      link: "Abrir a galeria de modelos",
    },
    {
      titulo: "DNS e SSL",
      estado: "pendente" as Estado,
      detalhe: "O planeador DNS e os diagnósticos são preparados/testados em código; a criação real do domínio, delegação DNS e certificado ainda não foi validada de ponta a ponta. Não executar compras.",
    },
    {
      titulo: "Identificação legal da entidade",
      estado: LEGAL_PENDENTE ? "pendente" as Estado : "preparado" as Estado,
      detalhe: LEGAL_PENDENTE
        ? "Faltam denominação legal, NIF, morada e email reais. Os placeholders foram retirados do rodapé e as páginas legais estão em rascunho/noindex. Não inventar estes dados."
        : "Os campos já não estão vazios. Ainda é necessária confirmação pelo responsável e revisão jurídica antes de retirar o estado de rascunho.",
      href: "/termos",
      link: "Consultar os Termos em rascunho",
    },
    {
      titulo: "Livro de Reclamações Eletrónico",
      estado: "pendente" as Estado,
      detalhe: "A ligação oficial está no rodapé. A inscrição da entidade, o acesso da empresa e os dados que devem acompanhar a ligação ainda não foram verificados.",
    },
    {
      titulo: "Resolução alternativa de litígios (RAL)",
      estado: "pendente" as Estado,
      detalhe: "Os Termos referem informação genérica, mas não identificam uma entidade RAL concreta. É necessária confirmação da entidade competente para a atividade e situação da empresa; não inventar o nome.",
      href: "/termos",
      link: "Consultar a secção legal",
    },
    {
      titulo: "Privacidade, Cookies e consentimento",
      estado: "pendente" as Estado,
      detalhe: "As páginas e preferências existem. Falta revisão da entidade responsável, dados efetivamente recolhidos, prazos, subcontratantes e comparação da política de cookies com o armazenamento real. Estão noindex enquanto a identidade estiver incompleta.",
      href: "/privacidade",
      link: "Consultar a Política de Privacidade",
    },
    {
      titulo: "Testemunhos reais",
      estado: "pendente" as Estado,
      detalhe: "Não publicar testemunhos inventados. Recolher 2–3 testemunhos verificáveis e autorização de utilização depois de um piloto real.",
    },
    {
      titulo: "Pré-visualizações dos modelos",
      estado: "preparado" as Estado,
      detalhe: "As miniaturas da galeria e do comparador foram adaptadas ao tamanho real do cartão, com texto e composição responsivos. A alteração tem auditoria de templates e testes de regressão.",
      href: "/modelos",
      link: "Ver os modelos",
    },
  ];

  return (
    <>
      <section className="pboas">
        <span className="pboas-brilho" aria-hidden />
        <div>
          <p className="pboas-eyebrow">Administração · Preparação</p>
          <h1>Prontidão de lançamento</h1>
          <p>Matriz de bloqueios e validações. Só leitura: não inicia compras, pagamentos, migrações nem alterações de plano.</p>
        </div>
        <Link href="/admin" className="btn btn-vidro"><Ico n="casa" size={18} />Voltar ao resumo</Link>
      </section>

      <div className="palerta mau" role="note">
        <b>Sem operação ou demonstração comercial no plano Hobby.</b>
        <span>A Vercel limita Hobby a uso pessoal/não comercial. Upgrade Pro/Enterprise, domínio próprio, serviços de registo e outros custos ficam em espera. Stripe Live não está autorizado.</span>
      </div>

      <div className="pseccao"><h2>Proteções técnicas ativas</h2></div>
      <div className="pgrid">
        <Cartao titulo={pagamentos.titulo} estado={pagamentos.estado} detalhe={pagamentos.detalhe} />
        <Cartao
          titulo="Placeholder legal"
          estado={LEGAL_PENDENTE ? "protegido" : "preparado"}
          detalhe={LEGAL_PENDENTE
            ? "O rodapé não publica valores fictícios e Termos, Privacidade e Cookies usam noindex enquanto faltarem dados legais."
            : "Os dados de entidade parecem preenchidos. Confirmar com o responsável e aprovar a revisão jurídica antes de publicar os documentos."}
        />
        <Cartao
          titulo="Compras de domínios"
          estado="protegido"
          detalhe="A pesquisa é informativa e não cria reservas, ordens, registos ou cobranças. Não há fluxo automático de compra ativo."
          href="/conta/dominios"
          link="Ver a área de domínios"
        />
      </div>

      <div className="pseccao"><h2>Dependências com custos — em espera</h2><span className="nota">Sem ações ou cobranças a partir desta página</span></div>
      <div className="pgrid">
        {itensComCusto.map((item) => <Cartao key={item.titulo} {...item} />)}
      </div>

      <div className="pseccao"><h2>Trabalho sem custos adicionais</h2><span className="nota">Validações e dados ainda necessários</span></div>
      <div className="pgrid">
        {itensSemCusto.map((item) => <Cartao key={item.titulo} {...item} />)}
      </div>

      <section className="pcard" style={{ marginTop: 18 }}>
        <h3>Regra de operação</h3>
        <p>CI verde e deployment READY confirmam que o código compila e que os testes existentes passam. Não substituem um teste integrado de pagamento, publicação, DNS/SSL, revisão jurídica ou verificação de inscrição no Livro de Reclamações.</p>
        <p className="nota">A matriz não consulta nem altera serviços externos. Para mudar qualquer estado que dependa de informação empresarial, evidência real ou custos, é necessária confirmação explícita e verificável.</p>
        <Link href="/admin/operacoes">Abrir o Centro de Operações →</Link>
      </section>
    </>
  );
}
