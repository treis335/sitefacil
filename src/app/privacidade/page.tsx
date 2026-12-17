import PaginaLegal, { Seccao } from "@/components/PaginaLegal";
import { EMPRESA, MARCA, IDENTIFICACAO_PENDENTE, LEGAL_PENDENTE } from "@/lib/config";

export const metadata = { title: `Política de Privacidade | ${MARCA}`, robots: LEGAL_PENDENTE ? { index: false, follow: false } : { index: true, follow: true } };

const seccoes: Seccao[] = [
  ["Responsável pelo tratamento e contacto", [
    IDENTIFICACAO_PENDENTE
      ? "A identificação da entidade responsável (denominação legal, NIF, morada e contacto de privacidade) ainda não está preenchida. Esta política permanece em rascunho e não deve ser considerada a versão final."
      : `${EMPRESA.nome}, NIF ${EMPRESA.nif}, ${EMPRESA.morada}. Contacto para questões de privacidade: ${EMPRESA.email}.`,
    "O SiteFácil deve ser contactado através dos dados de identificação publicados na versão final. Não utilize este documento de trabalho como confirmação de que os contactos ou os procedimentos de exercício de direitos já estão operacionais."
  ]],
  ["Âmbito e papéis no tratamento", [
    "Quando alguém cria uma conta, pede uma demonstração, contrata ou utiliza a plataforma para gerir a sua própria atividade, o SiteFácil trata os dados necessários à prestação, segurança, faturação e suporte, atuando, consoante a finalidade, como responsável pelo tratamento.",
    "Quando um cliente profissional utiliza o SiteFácil para alojar um site e recolher dados dos visitantes desse site, o cliente determina as finalidades e os meios desse tratamento e poderá atuar como responsável pelo tratamento. O SiteFácil poderá atuar como subcontratante relativamente aos dados tratados apenas por instrução desse cliente. Os papéis concretos dependem da funcionalidade e devem ser definidos no contrato e no acordo de tratamento de dados (DPA).",
    "O cliente é responsável por disponibilizar aos visitantes do seu site a informação de privacidade adequada e por assegurar uma base legal para os dados pessoais que recolhe. O SiteFácil não substitui essas obrigações."
  ]],
  ["Categorias de dados que podemos tratar", [
    "Dados de conta e autenticação: nome, endereço de email, identificadores de conta, dados de perfil, estado e elementos técnicos de autenticação e sessão.",
    "Dados do negócio e do site: nome comercial, localização, telefone, email, morada, horário, serviços, descrições, ligações, imagens, logótipo e outros conteúdos que o cliente introduza para criar e publicar o site.",
    "Dados de propostas, parceiros e relacionamento comercial: dados de contacto e informação que o utilizador introduza para gerir propostas, referências, candidaturas a parceiro, oportunidades e comunicações relacionadas.",
    "Dados de suporte e comunicações: conteúdo de pedidos de ajuda, mensagens, informação necessária para responder e registos associados ao acompanhamento do pedido.",
    "Dados técnicos e de segurança: endereço IP, informação do browser e dispositivo, registos de acesso, eventos técnicos, identificadores de sessão e informação necessária para detetar falhas, prevenir abuso e proteger a plataforma. A extensão e os prazos destes registos devem ser confirmados no inventário de produção.",
    "Dados de faturação e pagamento: informação necessária para documentar encomendas, pagamentos, reembolsos e obrigações fiscais. Quando o checkout Stripe estiver ativo, os dados completos do cartão são tratados pelo prestador de pagamentos e não devem ser armazenados pelo SiteFácil."
  ]],
  ["Dados guardados temporariamente no dispositivo", [
    "Para permitir que a pessoa retome uma operação, a aplicação pode guardar localmente uma cache de perfil com nome, email e dados básicos do perfil; preferências da interface; rascunhos de formulários com dados de contacto e do negócio; e fotografias ou ficheiros escolhidos antes da conclusão do envio.",
    "A implementação auditada utiliza localStorage para determinados valores de preferência e cache, sessionStorage para rascunhos de formulários e IndexedDB para fotografias associadas a rascunhos. Estes mecanismos são diferentes de cookies. A cache de perfil só é considerada recente durante um período curto, mas algumas chaves e rascunhos abandonados não têm uma expiração automática própria.",
    "Os rascunhos e as fotografias são eliminados pela aplicação após a conclusão bem-sucedida da operação em que são utilizados, nos fluxos em que essa limpeza está implementada. Se a operação não for concluída, os dados podem permanecer no browser até serem substituídos ou apagados pela pessoa. Fechar o separador normalmente elimina o sessionStorage, mas não elimina necessariamente localStorage ou IndexedDB.",
    "A pessoa pode apagar estes dados nas definições do browser. Essa ação pode terminar sessões, remover preferências ou eliminar rascunhos ainda não enviados. A lista detalhada de identificadores, finalidades e conservação consta da Política de Cookies e Armazenamento."
  ]],
  ["Finalidades e fundamentos do tratamento", [
    "Criar e gerir a conta, autenticar utilizadores, disponibilizar o editor, criar e alojar sites e prestar as funcionalidades contratadas: execução de contrato ou diligências pré-contratuais.",
    "Responder a pedidos de informação, suporte e propostas solicitadas: diligências pré-contratuais, execução do contrato ou interesse legítimo, consoante o contexto.",
    "Gerir candidaturas e relações com parceiros: diligências pré-contratuais, execução de contrato ou consentimento quando este seja efetivamente solicitado e necessário.",
    "Emitir documentos contabilísticos, cumprir deveres fiscais e responder a obrigações legais: cumprimento de obrigação jurídica.",
    "Proteger contas e infraestrutura, prevenir fraude, investigar incidentes e manter registos de segurança proporcionais: interesse legítimo na segurança e integridade do serviço e, quando aplicável, cumprimento de obrigação legal.",
    "Atribuir uma recomendação de parceiro: apenas de acordo com a escolha de consentimento apresentada no mecanismo de preferências, nos termos descritos na Política de Cookies. A recusa não deve impedir o acesso às funcionalidades essenciais.",
    "Não vendemos dados pessoais. Não utilizamos os dados dos clientes para publicidade de terceiros."
  ]],
  ["Destinatários e prestadores de serviços", [
    "A plataforma utiliza ou prevê utilizar prestadores de infraestrutura e alojamento, incluindo Vercel e Supabase, para disponibilizar a aplicação, base de dados, autenticação e serviços associados. A utilização efetiva de cada fornecedor e a região de tratamento devem ser confirmadas antes do lançamento.",
    "O Stripe está previsto para processar pagamentos quando o checkout comercial for ativado. O SiteFácil não deve receber nem guardar os dados completos do cartão bancário. Até essa ativação, a existência de código de integração não significa que estejam a ser recebidos pagamentos reais.",
    "Podem ser utilizados serviços de envio de email e outros fornecedores técnicos quando configurados. Os fornecedores efetivamente ativos, as respetivas funções, localizações e condições contratuais devem constar do inventário interno e ser confirmados antes da publicação desta política.",
    "Algumas imagens dos modelos podem ser pedidas a servidores da Unsplash e da Pexels. Ao carregar esses recursos, o browser comunica diretamente com os respetivos servidores, que recebem o endereço IP e dados técnicos necessários para responder ao pedido.",
    "Os prestadores só podem tratar dados pessoais na medida necessária às suas funções e de acordo com os contratos e instruções aplicáveis. A lista final de subcontratantes, incluindo eventuais subcontratantes ulteriores, ainda carece de confirmação."
  ]],
  ["Transferências internacionais", [
    "A utilização de fornecedores tecnológicos pode implicar tratamento ou acesso a dados fora do Espaço Económico Europeu. Não se presume que todos os dados permaneçam em Portugal ou na União Europeia.",
    "Antes da versão final, devem ser confirmados os países e regiões efetivamente utilizados, os fluxos de acesso e suporte, as decisões de adequação ou garantias aplicáveis (incluindo cláusulas contratuais-tipo, quando necessárias) e as avaliações exigidas pelo RGPD."
  ]],
  ["Conservação dos dados", [
    "Os dados de conta e do site são conservados enquanto a conta ou o serviço estiverem ativos e pelo período adicional necessário para permitir a exportação, resolver questões pendentes, cumprir obrigações legais e defender direitos. Os prazos exatos por categoria ainda têm de ser definidos e documentados.",
    "Os documentos contabilísticos e fiscais são conservados pelos prazos legalmente exigidos. Os registos de segurança e suporte devem ser conservados apenas durante períodos proporcionais à finalidade, a definir após confirmação da configuração real dos sistemas.",
    "Os dados de candidaturas e contactos comerciais são conservados enquanto a relação ou o processo estiver ativo e, depois, pelo período necessário para cumprir obrigações ou demonstrar a gestão do pedido. Quando o fundamento seja o consentimento, este pode ser retirado.",
    "Os dados guardados localmente no dispositivo podem permanecer até à conclusão da operação ou até serem apagados pela pessoa, pelo browser ou pela própria aplicação, conforme o mecanismo. A conservação local efetiva está descrita na Política de Cookies e Armazenamento.",
    "A tabela final de prazos de conservação é um requisito pendente para aprovação jurídica; não se promete eliminação imediata ou automática de todos os dados após o cancelamento da conta."
  ]],
  ["Direitos das pessoas", [
    "Nos termos do RGPD, pode solicitar acesso, retificação, apagamento, limitação do tratamento, portabilidade e, quando aplicável, opor-se ao tratamento. Quando o tratamento se basear no consentimento, pode retirá-lo a qualquer momento, sem afetar a licitude do tratamento anterior.",
    "Os direitos podem estar sujeitos a limitações legais, por exemplo quando seja necessário conservar informação para cumprir obrigações legais ou exercer/defender direitos. A resposta será dada dentro dos prazos legais.",
    "Para exercer os direitos, utilize o contacto de privacidade da entidade responsável indicado na identificação legal. A pessoa tem também o direito de apresentar reclamação à Comissão Nacional de Proteção de Dados (CNPD)."
  ]],
  ["Segurança", [
    "São adotadas medidas técnicas e organizativas adequadas ao risco, que podem incluir ligações cifradas, controlo de acessos, autenticação, separação de permissões, registos de segurança e medidas de prevenção de abuso. A descrição final deve corresponder aos controlos efetivamente ativos e não constitui uma garantia de segurança absoluta.",
    "Em caso de violação de dados pessoais, serão avaliadas as obrigações de registo, notificação à autoridade de controlo e comunicação às pessoas afetadas, nos termos e prazos previstos no RGPD."
  ]],
  ["Cookies e tecnologias semelhantes", [
    "A utilização de cookies, localStorage, sessionStorage, IndexedDB e Cache Storage é explicada separadamente na Política de Cookies e Armazenamento, incluindo os identificadores observados, as respetivas finalidades e as opções disponíveis para alterar a escolha."
  ]],
  ["Menores", [
    "A plataforma destina-se a empresas, profissionais e pessoas que atuem no contexto da gestão de um negócio. Não é concebida para ser utilizada autonomamente por crianças. Se forem identificados dados de menores tratados sem fundamento adequado, serão avaliadas as medidas necessárias."
  ]],
  ["Alterações a esta política", [
    "Esta política pode ser atualizada para refletir alterações no serviço, nos tratamentos ou na lei. A versão publicada indicará a data de atualização. Quando uma alteração exigir comunicação específica ou nova escolha de consentimento, serão adotadas as medidas legalmente aplicáveis."
  ]]
];

export default function Privacidade() {
  return <PaginaLegal titulo="Política de Privacidade" atualizado="17 de dezembro de 2026" seccoes={seccoes} />;
}
