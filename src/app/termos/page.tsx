import PaginaLegal, { Seccao } from "@/components/PaginaLegal";
import { EMPRESA, MARCA, IDENTIFICACAO_PENDENTE, LEGAL_PENDENTE } from "@/lib/config";

export const metadata = {
  title: "Termos e Condições | SiteFácil",
  robots: LEGAL_PENDENTE ? { index: false, follow: false } : { index: true, follow: true },
};

const seccoes: Seccao[] = [
  ["Identificação do prestador", [
    IDENTIFICACAO_PENDENTE
      ? "A denominação legal, o número de identificação fiscal, a morada e o contacto direto do prestador ainda não estão preenchidos. Esta omissão impede que o documento seja considerado final ou que a plataforma abra a contratação comercial."
      : "O serviço " + MARCA + " é prestado por " + EMPRESA.nome + ", NIF " + EMPRESA.nif + ", com sede em " + EMPRESA.morada + ". Contacto: " + EMPRESA.email + ".",
    "A marca SiteFácil é uma designação comercial e não substitui a identificação da pessoa singular ou coletiva que celebra o contrato com o cliente."
  ]],
  ["Objeto e âmbito do serviço", [
    "A plataforma permite criar, configurar e disponibilizar sites para negócios, a partir de modelos e funcionalidades disponibilizados no momento da contratação. O serviço pode incluir ferramentas de edição, alojamento, subdomínios, suporte e outras funcionalidades apenas quando estas estejam expressamente identificadas na oferta contratada.",
    "As funcionalidades, limites técnicos, compatibilidade, armazenamento, suporte, prazo de ativação e eventuais serviços de terceiros devem ser apresentados antes da contratação. Uma funcionalidade meramente demonstrativa ou em preparação não constitui uma promessa de fornecimento.",
    "A plataforma não garante resultados comerciais, número de visitas, contactos, vendas, posicionamento nos motores de pesquisa ou obtenção de clientes."
  ]],
  ["Estado atual da plataforma", [
    "Na versão atualmente disponibilizada, o SiteFácil permanece em preparação e demonstração. O checkout não está autorizado a cobrar pagamentos reais e os fluxos de compra/registo de domínios próprios não devem ser considerados ativos. As páginas, preços ou exemplos de demonstração não constituem, por si só, uma proposta comercial vinculativa.",
    "Nenhum pagamento real, registo de domínio ou início de prestação comercial deve ocorrer enquanto os documentos legais, a identificação do prestador, os fornecedores e os fluxos de contratação não estiverem validados e expressamente ativados."
  ]],
  ["Quem pode contratar e qualidade de consumidor", [
    "O serviço destina-se principalmente a empresas, empresários e profissionais. Uma pessoa singular que contrate para fins alheios à sua atividade comercial, industrial, artesanal ou profissional poderá, contudo, ser considerada consumidor e beneficia dos direitos imperativos que a lei lhe reconheça.",
    "A qualidade de consumidor é determinada pela finalidade concreta do contrato e não apenas pela designação da conta, pela existência de número de contribuinte ou pelo setor de atividade do cliente. Nenhuma disposição destes Termos afasta direitos legalmente imperativos."
  ]],
  ["Conta, acesso e segurança", [
    "O cliente deve fornecer informações verdadeiras e atualizadas, proteger as credenciais de acesso, limitar o acesso aos utilizadores autorizados e comunicar prontamente qualquer suspeita de utilização indevida da conta.",
    "O cliente é responsável pelas ações efetuadas através das suas credenciais, exceto quando a utilização indevida resulte de facto imputável ao SiteFácil ou quando a lei determine solução diferente. Não deve partilhar palavras-passe nem contornar mecanismos de segurança."
  ]],
  ["Processo de contratação e informação prévia", [
    "Quando a contratação comercial estiver ativa, antes da confirmação serão apresentados a identidade do prestador, as características e limitações essenciais do serviço, o preço total e impostos aplicáveis, a periodicidade, os meios de pagamento, a duração, as condições de renovação e cancelamento, o prazo de disponibilização, o apoio incluído e os custos adicionais conhecidos.",
    "O contrato só se considera celebrado após apresentação da informação pré-contratual aplicável e uma ação de confirmação inequívoca do cliente. A confirmação e as condições aceites devem ser disponibilizadas ao cliente em suporte duradouro.",
    "Na versão atual de demonstração não existe um checkout autorizado para receber pagamentos reais."
  ]],
  ["Preço, pagamento e alterações comerciais", [
    "O preço vinculativo será o preço total apresentado imediatamente antes da confirmação da encomenda, incluindo impostos e encargos obrigatórios aplicáveis. Qualquer custo adicional, incluindo eventual diferença de preço de domínio, deve ser identificado antes da contratação e depender de aceitação expressa do cliente.",
    "Os pagamentos, quando ativados, serão processados através do prestador de pagamentos indicado no checkout, atualmente previsto como Stripe. O SiteFácil não recebe nem armazena os dados completos do cartão bancário. A utilização de um processador externo não elimina as obrigações próprias do SiteFácil perante o cliente.",
    "Os preços públicos poderão ser alterados para novas contratações. Uma alteração não modifica automaticamente o preço de um período já pago nem as condições de clientes existentes, salvo acordo válido ou fundamento legal aplicável. Campanhas de fundador, descontos e respetivos limites só serão válidos quando os critérios e a duração constarem claramente da oferta aceite.",
    "Durante a fase de demonstração, os valores apresentados não autorizam qualquer cobrança. Não existe neste documento uma tabela de preços comerciais final."
  ]],
  ["Duração, renovação e cancelamento", [
    "A duração inicial e a eventual renovação serão indicadas de forma clara antes da contratação. A renovação automática só poderá ser aplicada quando esteja expressamente descrita e aceite pelo cliente, incluindo o preço, a periodicidade, a forma de cancelamento e a data de renovação.",
    "Quando exista renovação anual, o SiteFácil enviará, em regra, um aviso com pelo menos 30 dias de antecedência. O cliente poderá impedir a renovação através do mecanismo indicado na conta ou por contacto escrito, até à data de renovação. O advogado deverá validar a compatibilidade deste prazo com o tipo de cliente e contrato.",
    "A falta de pagamento poderá originar aviso, suspensão ou cessação do serviço, de forma proporcional e após o prazo indicado na oferta, sem prejuízo de medidas urgentes necessárias para proteger a segurança, cumprir a lei ou evitar fraude. As consequências para sites, conteúdos e domínios devem ser comunicadas antes da contratação."
  ]],
  ["Direito de livre resolução e conformidade do serviço digital", [
    "Quando o cliente seja consumidor e o contrato esteja sujeito ao regime dos contratos à distância, poderá beneficiar do prazo legal de 14 dias para exercer o direito de livre resolução, salvo exceção legal aplicável. O procedimento e o formulário legal devem ser disponibilizados antes da contratação.",
    "Se o consumidor pedir expressamente, em suporte duradouro, que a prestação de serviços comece durante o prazo de livre resolução, poderá ser devido o montante proporcional ao serviço efetivamente prestado caso exerça esse direito. A perda do direito após a execução integral exige o consentimento prévio e expresso e o reconhecimento legalmente exigido. Para conteúdos digitais não fornecidos em suporte material, aplicam-se os requisitos próprios previstos na lei.",
    "Quando aplicável o Decreto-Lei n.º 84/2021, o consumidor mantém os direitos relativos ao fornecimento e à conformidade dos conteúdos ou serviços digitais, incluindo reposição da conformidade, redução proporcional do preço ou resolução nos termos legais. Não existe uma exclusão geral de reembolsos nem uma renúncia antecipada a esses direitos."
  ]],
  ["Domínios e endereços", [
    "Na versão atualmente em demonstração, a pesquisa de domínios é meramente informativa: não constitui reserva, compra, registo, transferência, configuração de DNS ou ativação de SSL. O cliente poderá utilizar apenas os endereços efetivamente disponibilizados pela plataforma.",
    "Quando o registo de domínios próprios for ativado, as condições comerciais identificarão o titular registado, o prestador de registo, a entidade que gere tecnicamente o domínio, os encargos, os prazos e as regras de renovação e transferência. Sempre que o registo seja contratado em nome do cliente, este deverá constar como titular legal, cabendo ao SiteFácil apenas a gestão técnica autorizada.",
    "A eventual inclusão de um domínio standard até determinado limite anual, bem como o pagamento de diferenças para domínios de custo superior ou premium, só será aplicável se constar da proposta comercial aceite. A expiração ou não renovação pode conduzir à perda do domínio, de acordo com as regras do respetivo registo; o cliente deve receber avisos e instruções de transferência ou renovação com antecedência razoável.",
    "Atrasos de propagação DNS, indisponibilidade do registo ou falhas do registrador podem afetar a resolução do domínio. Esta referência a terceiros não exclui a responsabilidade do SiteFácil pelas obrigações que legalmente lhe caibam."
  ]],
  ["Conteúdos fornecidos pelo cliente", [
    "O cliente conserva os direitos sobre os textos, fotografias, logótipos, marcas, vídeos, dados e outros materiais que fornece. Concede ao SiteFácil uma licença não exclusiva, limitada ao tempo e ao necessário para alojar, processar, adaptar tecnicamente, apresentar e manter esses materiais no âmbito do serviço contratado.",
    "O cliente declara que dispõe dos direitos, autorizações e bases legais necessários para utilizar e publicar os conteúdos, incluindo direitos de autor, direitos de imagem, marcas, dados pessoais e autorizações de pessoas identificáveis. Deve garantir que os conteúdos são verdadeiros, atualizados e não violam a lei nem direitos de terceiros.",
    "É proibido utilizar a plataforma para publicar ou distribuir conteúdos ilícitos, fraudulentos, discriminatórios, ameaçadores, difamatórios, que incitem à violência ou ao ódio, que violem direitos de propriedade intelectual, ou que comprometam a segurança de pessoas, sistemas ou serviços.",
    "O cliente é responsável pelo conteúdo que escolhe e publica. Esta regra não elimina os deveres legais próprios do SiteFácil enquanto prestador de alojamento ou intermediário, nem afasta a obrigação de agir perante notificações ou ordens válidas.",
    "Na medida permitida pela lei aplicável, o cliente compromete-se a indemnizar o SiteFácil pelos custos e prejuízos razoáveis diretamente resultantes de reclamações de terceiros causadas por conteúdos fornecidos pelo cliente ou por uma utilização ilícita da plataforma que lhe seja imputável. O SiteFácil deverá notificar o cliente em prazo razoável e cooperar na gestão da reclamação. Esta obrigação não se aplica na medida em que a reclamação resulte de atos ou omissões do SiteFácil, nem transfere deveres legais que não possam ser afastados ou direitos imperativos de consumidores."
  ]],
  ["Reclamações sobre conteúdo e direitos de terceiros", [
    "Antes da abertura comercial será disponibilizado um mecanismo eletrónico, acessível e simples para comunicar conteúdos alegadamente ilegais ou violações de direitos, com indicação do endereço exato do conteúdo, dos motivos da denúncia e dos dados de contacto necessários, nos termos legalmente aplicáveis.",
    "As notificações serão analisadas de forma diligente, atempada, objetiva e não arbitrária. Quando sejam tomadas medidas que o exijam, o destinatário afetado será informado dos motivos e das possibilidades de contestação ou recurso. Não se promete a remoção automática de qualquer conteúdo apenas com base numa alegação não fundamentada.",
    "O canal, endereço eletrónico e procedimento de denúncia ainda têm de ser configurados e testados. Esta secção não deve ser tratada como prova de que o mecanismo legal já está operacional."
  ]],
  ["Alojamento, fornecedores externos e disponibilidade", [
    "A prestação pode depender de fornecedores externos de alojamento, infraestrutura, bases de dados, autenticação, pagamentos, email, registo de domínios e distribuição de imagens, incluindo Vercel, Supabase, Stripe e outros fornecedores que sejam identificados na documentação aplicável.",
    "O SiteFácil adotará esforços razoáveis para manter o serviço seguro e disponível, podendo existir manutenção, atualizações, interrupções, limitações de rede ou falhas de infraestrutura externa. Não é prometido um nível de disponibilidade ou uptime específico, salvo compromisso expresso em contrato.",
    "Uma falha de terceiro, evento de força maior ou interrupção de internet pode afetar o serviço, mas não constitui uma exclusão automática da responsabilidade do SiteFácil. Serão avaliadas a causa, a previsibilidade, as medidas razoáveis de prevenção e mitigação e as obrigações legais ou contratuais aplicáveis.",
    "O cliente deve conservar cópias atualizadas dos materiais originais e dos dados que considere essenciais. Esta recomendação não substitui eventuais deveres de cópia de segurança, conservação, exportação ou recuperação que o SiteFácil tenha assumido ou que resultem da lei."
  ]],
  ["Suspensão, restrição e cessação", [
    "O SiteFácil poderá restringir, suspender ou terminar o acesso quando exista incumprimento relevante dos Termos, risco sério para a segurança, fraude, utilização abusiva, incumprimento de pagamento após aviso ou necessidade de cumprir uma ordem legal ou proteger terceiros.",
    "Sempre que possível, a medida será limitada ao conteúdo, conta ou funcionalidade afetada e será precedida de aviso. Em situações urgentes ou quando a lei o exija, a medida poderá ser imediata, devendo ser prestada informação sobre os motivos e os meios de contestação quando legalmente aplicável.",
    "A cessação do serviço não autoriza a eliminação imediata de dados pessoais ou conteúdos que devam ser conservados, exportados ou disponibilizados ao cliente nos termos legais. Os prazos e formatos de exportação, eliminação e conservação devem constar da política de privacidade e da oferta contratada."
  ]],
  ["Propriedade intelectual da plataforma", [
    "A marca, o código, a estrutura, os modelos, os componentes, os elementos visuais e a documentação da plataforma pertencem ao SiteFácil ou aos respetivos titulares e encontram-se protegidos por direitos de propriedade intelectual.",
    "Durante a vigência do serviço, o cliente recebe uma autorização limitada, não exclusiva, não transferível e revogável em caso de cessação legítima do contrato para utilizar os modelos e ferramentas nos termos contratados. Esta autorização não transfere a propriedade do código nem dos modelos.",
    "Os conteúdos fornecidos pelo cliente permanecem do cliente, sem prejuízo da licença técnica limitada acima descrita e dos direitos de terceiros."
  ]],
  ["Proteção de dados pessoais", [
    "O tratamento de dados pessoais é descrito na Política de Privacidade. O SiteFácil utiliza fornecedores tecnológicos para alojamento, base de dados, autenticação, pagamentos e comunicações, de acordo com os papéis e garantias que forem aplicáveis.",
    "Consoante a operação concreta, o cliente poderá ser responsável pelo tratamento dos dados pessoais recolhidos através do seu próprio site, cabendo ao SiteFácil atuar como subcontratante segundo instruções documentadas. Para esses casos deverá existir um acordo de tratamento de dados nos termos do artigo 28.º do RGPD. O SiteFácil será responsável autónomo pelos tratamentos em que determine as respetivas finalidades e meios.",
    "Nenhuma cláusula destes Termos elimina os deveres de segurança, transparência, cooperação, notificação de violações ou exercício de direitos previstos no RGPD e na legislação nacional."
  ]],
  ["Limitação de responsabilidade", [
    "O SiteFácil não garante resultados comerciais, disponibilidade ininterrupta, ausência absoluta de erros ou compatibilidade com qualquer sistema que não tenha sido identificado como compatível. Estas limitações descrevem as características do serviço e não afastam os padrões de conformidade e segurança que sejam legalmente exigíveis.",
    "Qualquer limitação de responsabilidade será interpretada restritivamente e apenas na medida permitida pela lei aplicável. Não se exclui nem limita a responsabilidade por dolo, culpa grave quando a exclusão seja proibida, morte ou danos pessoais, violação de direitos imperativos dos consumidores, deveres de proteção de dados, nem qualquer responsabilidade que não possa ser contratualmente afastada.",
    "A responsabilidade por produtos defeituosos, quando aplicável, não pode ser limitada ou excluída por disposição contratual. A qualificação do software da plataforma, dos componentes e dos serviços de alojamento à luz da Diretiva (UE) 2024/2853 carece de validação jurídica específica.",
    "Não é fixado neste rascunho um teto financeiro geral de responsabilidade. Qualquer eventual teto para contratos entre profissionais deverá constar de instrumento separado, ser negociado e ser validado por advogado quanto à sua admissibilidade, incluindo as proibições do regime das cláusulas contratuais gerais."
  ]],
  ["Força maior", [
    "Nenhuma parte será considerada em incumprimento na medida em que a execução seja impedida por um evento externo, excecional e fora do seu controlo razoável, desde que a parte afetada informe a outra com a maior brevidade possível, procure limitar os efeitos e retome a execução logo que seja razoavelmente possível.",
    "A força maior não elimina deveres de cooperação, segurança, informação, mitigação ou quaisquer direitos imperativos do consumidor."
  ]],
  ["Resolução alternativa de litígios e Livro de Reclamações", [
    "O cliente poderá contactar primeiro o prestador através dos contactos que serão identificados nesta página, para procurar uma solução célere e amigável. Esta tentativa não impede o recurso aos meios judiciais ou extrajudiciais legalmente disponíveis.",
    "A identificação da entidade de resolução alternativa de litígios de consumo competente, incluindo denominação, endereço postal, endereço eletrónico e endereço do respetivo sítio eletrónico, tem de ser preenchida antes da contratação com consumidores. A referência genérica a um portal informativo não substitui esta identificação.",
    "O acesso ao Livro de Reclamações Eletrónico encontra-se disponível em www.livroreclamacoes.pt. A inscrição do prestador, a categoria de atividade, o endereço de email de resposta e a ligação oficial aplicável têm de ser confirmados antes da abertura comercial."
  ]],
  ["Alterações aos Termos", [
    "As alterações serão datadas e publicadas nesta página. Para contratos em curso, alterações materiais serão comunicadas em suporte duradouro com antecedência razoável, em regra de 30 dias, quando tal seja legalmente exigível ou adequado.",
    "Uma alteração não poderá reduzir retroativamente direitos já adquiridos nem alterar unilateralmente o preço de um período já pago. Quando uma alteração material prejudique o cliente, será indicada a possibilidade de cessar o contrato nos termos legais e contratuais aplicáveis."
  ]],
  ["Lei aplicável e foro", [
    "Os Termos regem-se pela lei portuguesa, sem prejuízo das normas imperativas de proteção do consumidor que sejam aplicáveis. A competência territorial dos tribunais será determinada pelas regras legais, não sendo imposta ao consumidor uma convenção de foro que lhe retire a proteção imperativa."
  ]],
  ["Contacto e versão", [
    IDENTIFICACAO_PENDENTE
      ? "Os contactos legais e de suporte ainda não estão identificados. Esta informação é um bloqueio de lançamento e deve ser preenchida antes de aceitar contratos."
      : "Para questões contratuais, reclamações e pedidos de informação, utilize: " + EMPRESA.email + ".",
    "Versão de trabalho atualizada em 17 de dezembro de 2026. Este documento é um rascunho de preparação e exige validação jurídica, correspondência com os fluxos reais e aprovação formal antes de ser publicado como versão contratual."
  ]]
];

export default function Termos() {
  return <PaginaLegal titulo="Termos e Condições" atualizado="17 de dezembro de 2026" seccoes={seccoes} />;
}
