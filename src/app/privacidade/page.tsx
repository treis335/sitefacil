import PaginaLegal, { Seccao } from "@/components/PaginaLegal";
import { EMPRESA, MARCA, IDENTIFICACAO_PENDENTE, LEGAL_PENDENTE } from "@/lib/config";

export const metadata = { title: `Política de Privacidade | ${MARCA}`, robots: IDENTIFICACAO_PENDENTE ? { index: false, follow: false } : { index: true, follow: true } };

const seccoes: Seccao[] = [
  ["Responsável pelo tratamento", [LEGAL_PENDENTE ? "A identificação da entidade responsável (denominação legal, NIF, morada e contacto de privacidade) ainda não está preenchida. Esta política permanece em rascunho e não deve ser considerada a versão final." : `${EMPRESA.nome}, NIF ${EMPRESA.nif}, ${EMPRESA.morada}. Contacto para questões de privacidade: ${EMPRESA.email}.`]],
  ["Que dados recolhemos", ["Dados do negócio que o cliente indica ao criar o site: nome, cidade, telefone, email, morada, horário, serviços e redes sociais. Estes dados ficam visíveis no site publicado, porque é essa a finalidade do serviço.", "Dados de contacto de quem se candidata ao programa de parceiros: nome, email, telefone e canais de divulgação. Dados técnicos básicos necessários ao funcionamento e à segurança do serviço."]],
  ["Para que usamos os dados e com que fundamento", ["Para criar, publicar e manter o site e para o suporte ao cliente (execução do contrato). Para faturação e obrigações legais (cumprimento de obrigação legal). Para contactar candidatos a parceiros (consentimento). Para segurança e prevenção de abusos (interesse legítimo).", "Não vendemos dados pessoais nem os usamos para publicidade de terceiros."]],
  ["Quem trata os dados por nossa conta", ["Recorremos a prestadores de serviços (subcontratantes) para alojamento e base de dados, como a Vercel e o Supabase, e, quando existirem, para pagamentos e envio de email. Estes prestadores só tratam os dados de acordo com as nossas instruções.", "Algumas imagens dos modelos são carregadas a partir das redes de distribuição da Unsplash e da Pexels. Ao carregar essas imagens, o seu endereço IP é visível para esses serviços."]],
  ["Transferências internacionais", ["Alguns prestadores podem tratar dados fora do Espaço Económico Europeu. Nesses casos, exigimos garantias adequadas, como cláusulas contratuais-tipo ou decisões de adequação."]],
  ["Durante quanto tempo guardamos os dados", ["Os dados do site são guardados enquanto o serviço estiver ativo e, depois, pelo tempo necessário para cumprir obrigações legais e fiscais. Os contactos de candidatos a parceiros são guardados até pedirem a sua remoção ou até deixarem de ser necessários."]],
  ["Os seus direitos", ["Pode pedir acesso, retificação, apagamento, limitação, oposição e portabilidade dos seus dados, e retirar o consentimento a qualquer momento, sem afetar o que foi feito antes. Para exercer os direitos, contacte-nos pelo email indicado.", "Tem também o direito de apresentar reclamação à Comissão Nacional de Proteção de Dados (cnpd.pt)."]],
  ["Segurança", ["Aplicamos medidas técnicas e organizativas adequadas, incluindo ligações cifradas e acesso restrito à administração. Nenhum sistema é totalmente imune a falhas, e em caso de violação de dados cumpriremos os deveres de comunicação previstos na lei."]],
  ["Cookies e armazenamento local", ["Consulte a nossa Política de Cookies para saber o que guardamos no seu dispositivo e como alterar as suas escolhas."]],
  ["Menores", ["O serviço destina-se a profissionais e empresas e não é dirigido a menores de 16 anos."]],
  ["Alterações", ["Podemos atualizar esta política. A data da última atualização consta no topo da página."]],
];

export default function Privacidade() {
  return <PaginaLegal titulo="Política de Privacidade" atualizado="6 de dezembro de 2026" seccoes={seccoes} />;
}
