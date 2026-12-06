import PaginaLegal, { Seccao } from "@/components/PaginaLegal";
import { EMPRESA, MARCA, PRECO, RENOVACAO } from "@/lib/config";

export const metadata = { title: `Termos e Condições | ${MARCA}` };

const seccoes: Seccao[] = [
  ["Quem somos", [`O serviço ${MARCA} é prestado por ${EMPRESA.nome}, NIF ${EMPRESA.nif}, com sede em ${EMPRESA.morada}. Contacto: ${EMPRESA.email}.`]],
  ["O serviço", ["Permite criar e publicar um site para um negócio, a partir de modelos pré-definidos, com alojamento e um endereço (subdomínio) incluídos. O cliente escolhe o modelo, o estilo e fornece os dados do negócio.", "O site é criado e publicado pelo próprio cliente através da plataforma. Não garantimos resultados comerciais, como mais visitas, contactos ou vendas."]],
  ["Preço e renovação", [`O preço do site é de ${PRECO} € e inclui o primeiro ano de alojamento. A partir do segundo ano, a renovação custa ${RENOVACAO} € por ano. Os preços incluem IVA à taxa legal em vigor, quando aplicável.`, "Antes de cada renovação avisamos o cliente por email, com antecedência razoável, para que possa decidir renovar ou cancelar."]],
  ["Pagamento", ["Os meios de pagamento disponíveis são apresentados no momento da compra. A publicação do site ocorre depois de o pagamento estar confirmado.", "Enquanto a plataforma estiver em fase de testes, os pagamentos podem ser simulados e nenhum valor é cobrado."]],
  ["Publicação", ["O site é publicado de imediato após a confirmação da compra, num endereço do tipo nome.dominio. Podem ser acrescentados serviços opcionais no futuro, como domínio próprio, com condições e preços indicados antes da contratação."]],
  ["Direito de livre resolução", ["Se for consumidor, tem o direito de resolver o contrato no prazo de 14 dias, sem indicar motivo, nos termos do Decreto-Lei n.º 24/2014. Para o exercer, envie um email para o endereço de contacto.", "Se pedir expressamente que o serviço seja executado dentro desse prazo, e o serviço ficar totalmente executado, perde o direito de livre resolução, desde que tenha dado o seu consentimento prévio e expresso e reconhecido essa perda. Se resolver o contrato antes de o serviço estar totalmente executado, pagará o valor proporcional ao que já foi prestado.", "O direito de livre resolução legal aplica-se a consumidores e não a empresas ou profissionais que contratem para a sua atividade."]],
  ["Renovação e cancelamento", ["O cliente pode cancelar a renovação em qualquer momento antes da data de renovação, através do email de contacto. Se o serviço não for renovado, o site deixa de estar publicado no fim do período contratado.", "Não há reembolso proporcional por períodos já iniciados, sem prejuízo dos direitos do consumidor previstos na lei."]],
  ["Conteúdos do cliente", ["O cliente é responsável pelos textos, imagens, logótipos e restantes conteúdos que fornece, e declara ter o direito de os utilizar. Não é permitido publicar conteúdos ilegais, enganosos, ofensivos ou que violem direitos de terceiros.", "As fotografias de exemplo dos modelos provêm de bancos de imagens gratuitos e destinam-se a ilustrar o modelo. O cliente deve substituí-las por imagens próprias quando existirem."]],
  ["Alterações ao site", ["O cliente pode pedir alterações ao conteúdo do site através do email de contacto. Podemos recusar pedidos que contrariem estes termos."]],
  ["Suspensão e remoção", ["Podemos suspender ou remover um site que viole estes termos ou a lei, ou que esteja em falta de pagamento, sempre que possível com aviso prévio ao cliente."]],
  ["Responsabilidade", ["Prestamos o serviço com o cuidado razoável e procuramos manter o site disponível, mas não garantimos disponibilidade ininterrupta. Não respondemos por danos indiretos nem por lucros cessantes, na medida permitida pela lei. Nada nestes termos limita direitos que a lei reconhece aos consumidores."]],
  ["Propriedade intelectual", ["Os modelos, o código e a marca da plataforma pertencem-nos. O cliente recebe o direito de usar o modelo enquanto o serviço estiver ativo. Os conteúdos do cliente continuam a ser do cliente."]],
  ["Programa de parceiros", ["A participação no programa de parceiros rege-se por condições próprias, apresentadas antes da adesão. As comissões dependem de vendas efetivamente concluídas."]],
  ["Alterações aos termos", ["Podemos atualizar estes termos. As alterações aplicam-se a contratos futuros e, para contratos em curso, são comunicadas com antecedência razoável."]],
  ["Lei aplicável e reclamações", ["Aplica-se a lei portuguesa. O cliente pode apresentar reclamações no Livro de Reclamações eletrónico (livroreclamacoes.pt) e, sendo consumidor, recorrer a uma entidade de resolução alternativa de litígios de consumo (consultar consumidor.gov.pt)."]],
];

export default function Termos() {
  return <PaginaLegal titulo="Termos e Condições" atualizado="6 de dezembro de 2026" seccoes={seccoes} />;
}
