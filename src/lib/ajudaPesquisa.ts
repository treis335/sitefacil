const STOP_WORDS = new Set([
  "a", "as", "o", "os", "um", "uma", "uns", "umas", "de", "da", "do", "das", "dos",
  "em", "no", "na", "nos", "nas", "para", "por", "com", "sem", "e", "ou", "que",
  "como", "qual", "quais", "onde", "quando", "porque", "meu", "minha", "meus", "minhas",
  "seu", "sua", "seus", "suas", "este", "esta", "isto", "isso", "ao", "aos", "pelo",
  "pela", "pelos", "pelas", "ser", "ter", "estou", "esta", "está", "quero", "preciso",
  "consigo", "pode", "posso", "nao", "não",
]);

const SINONIMOS: Record<string, string[]> = {
  entrar: ["aceder", "acesso", "login", "sessao", "conta", "codigo", "email"],
  acesso: ["entrar", "aceder", "login", "sessao", "codigo", "google"],
  login: ["entrar", "aceder", "acesso", "sessao", "codigo", "google", "email"],
  codigo: ["login", "entrar", "acesso", "email", "spam", "autenticacao"],
  email: ["correio", "mensagem", "codigo", "spam", "login", "conta"],
  spam: ["lixo", "correio", "codigo", "email"],
  foto: ["fotografia", "fotografias", "imagem", "imagens", "upload", "jpg", "jpeg", "png", "webp"],
  fotos: ["foto", "fotografia", "fotografias", "imagem", "imagens", "upload"],
  fotografia: ["foto", "fotografias", "imagem", "imagens", "upload", "jpg", "jpeg", "png", "webp"],
  imagem: ["foto", "fotografia", "fotografias", "imagens", "upload", "jpg", "jpeg", "png", "webp"],
  imagens: ["foto", "fotografia", "imagem", "upload", "galeria"],
  carregar: ["upload", "enviar", "envio", "falha", "erro", "fotografia", "imagem"],
  carrega: ["carregar", "carregamento", "upload", "enviar", "imagem", "fotografia"],
  falhou: ["falha", "erro", "problema", "carregar", "upload"],
  upload: ["enviar", "envio", "imagem", "fotografia", "foto", "ficheiro"],
  jpg: ["jpeg", "imagem", "fotografia"],
  jpeg: ["jpg", "imagem", "fotografia"],
  png: ["imagem", "fotografia"],
  webp: ["imagem", "fotografia"],
  pagar: ["pagamento", "checkout", "stripe", "cartao", "mbway", "multibanco", "compra", "cobrar"],
  pagamento: ["pagar", "checkout", "stripe", "cartao", "mbway", "multibanco", "compra", "fatura"],
  cartao: ["stripe", "pagamento", "pagar", "checkout"],
  multibanco: ["referencia", "pagamento", "pagar", "mbway"],
  mbway: ["multibanco", "pagamento", "pagar", "cartao"],
  fatura: ["faturas", "faturacao", "recibo", "compra", "historico"],
  recibo: ["fatura", "faturacao", "compra", "historico"],
  dominio: ["domain", "endereco", "site", "dns", "ssl", "pt", "com"],
  dominios: ["domain", "endereco", "site", "dns", "ssl", "pt", "com"],
  dns: ["dominio", "nameserver", "servidor", "endereco", "ssl"],
  renovar: ["renovacao", "anual", "expira", "expirado", "alojamento", "pagamento"],
  renovacao: ["renovar", "anual", "expira", "expirado", "alojamento"],
  expira: ["renovar", "renovacao", "expirado", "prazo", "anual"],
  editar: ["alterar", "mudar", "personalizar", "guardar", "texto", "cor", "fotografia"],
  guardar: ["gravar", "salvar", "editar", "alteracao", "mudanca"],
  erro: ["problema", "falha", "nao funciona", "indisponivel", "bloqueado"],
  falha: ["erro", "problema", "nao funciona", "indisponivel", "carregar", "upload"],
  problema: ["erro", "falha", "ajuda", "apoio", "suporte"],
  suporte: ["ajuda", "apoio", "pedido", "ticket", "atendimento"],
  apoio: ["ajuda", "suporte", "pedido", "ticket", "atendimento"],
  pedido: ["apoio", "suporte", "ticket", "resposta", "estado"],
  ticket: ["pedido", "apoio", "suporte", "atendimento"],
  api: ["integracao", "crm", "bot", "n8n", "make", "token", "chave"],
  integracao: ["api", "crm", "bot", "n8n", "make", "automatizacao"],
};

export function normalizarTextoAjuda(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-PT")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Pontua pesquisa por frase, palavras e sinónimos usados normalmente pelos clientes. */
export function pontuarAjudaPesquisa(consulta: string, conteudo: string): number {
  const q = normalizarTextoAjuda(consulta);
  if (!q) return 1;
  const texto = normalizarTextoAjuda(conteudo);
  if (texto.includes(q)) return 1000 + q.length;

  const palavras = [...new Set(q.split(" ").filter((palavra) => palavra.length > 1 && !STOP_WORDS.has(palavra)))];
  if (!palavras.length) return 0;

  let correspondencias = 0;
  let diretas = 0;
  for (const palavra of palavras) {
    if (texto.includes(palavra)) {
      correspondencias++;
      diretas++;
      continue;
    }
    const alternativas = SINONIMOS[palavra] ?? [];
    if (alternativas.some((alternativa) => texto.includes(normalizarTextoAjuda(alternativa)))) {
      correspondencias++;
    }
  }

  const minimo = palavras.length <= 2 ? 1 : Math.ceil(palavras.length * 0.6);
  if (correspondencias < minimo) return 0;
  return correspondencias * 10 + diretas * 3 - (palavras.length - correspondencias);
}
