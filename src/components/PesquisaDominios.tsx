"use client";

import { useRef, useState } from "react";

type Resultado = {
  dominio: string;
  disponivel: boolean;
  preco?: number;
  moeda?: string;
  premium?: boolean;
  sugerido?: boolean;
  precoRenovacao?: number;
  moedaRenovacao?: string;
};

function prepararNome(valor: string): { nome: string; erro?: string } {
  const entrada = valor
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split(/[/?#]/, 1)[0]
    .replace(/\.$/, "");

  const partes = entrada.split(".");
  if (partes.length > 1) {
    const extensao = partes.pop();
    if (extensao !== "pt" && extensao !== "com") {
      return { nome: "", erro: "De momento, só pode pesquisar domínios .pt e .com." };
    }
    if (partes.length !== 1) {
      return { nome: "", erro: "Introduza apenas o nome principal do domínio, sem subdomínios." };
    }
  }

  const nome = partes.join(".")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (nome.length < 2) return { nome: "", erro: "Introduza pelo menos 2 caracteres." };
  if (nome.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(nome)) {
    return { nome: "", erro: "Use apenas letras, números e hífen. O nome não pode começar ou terminar com hífen." };
  }

  return { nome };
}

function apresentarPreco(preco?: number, moeda?: string) {
  if (typeof preco !== "number" || !Number.isFinite(preco) || preco < 0) {
    return "Preço a confirmar";
  }

  try {
    return new Intl.NumberFormat("pt-PT", {
      style: "currency",
      currency: moeda || "EUR",
    }).format(preco);
  } catch {
    return "Preço a confirmar";
  }
}

export default function PesquisaDominios({ nomeInicial = "" }: { nomeInicial?: string }) {
  const [nome, setNome] = useState(() => prepararNome(nomeInicial).nome);
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [erro, setErro] = useState("");
  const [aPesquisar, setAPesquisar] = useState(false);\n  const pesquisaAtual = useRef(0);

  async function pesquisar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const preparado = prepararNome(nome);
    if (!preparado.nome || preparado.erro) {
      setErro(preparado.erro ?? "Introduza um nome de domínio válido.");
      setResultados([]);
      return;
    }

    const idPesquisa = ++pesquisaAtual.current;
    setNome(preparado.nome);
    setErro("");
    setResultados([]);
    setAPesquisar(true);

    try {
      const resposta = await fetch("/api/dominios/disponibilidade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: preparado.nome }),
      });
      const dados = await resposta.json();
      if (idPesquisa !== pesquisaAtual.current) return;
      if (!resposta.ok) throw new Error(dados.erro ?? "Não foi possível pesquisar.");
      const lista = Array.isArray(dados.resultados) ? dados.resultados as Resultado[] : [];
      setResultados(lista);
      if (lista.length === 0) setErro("Não recebemos resultados do fornecedor. Tente novamente dentro de momentos.");
    } catch (e) {
      if (idPesquisa !== pesquisaAtual.current) return;
      setErro(e instanceof Error ? e.message : "Não foi possível pesquisar.");
    } finally {
      if (idPesquisa === pesquisaAtual.current) setAPesquisar(false);
    }
  }

  return (
    <section className="dom-pesquisa">
      <form className="dom-form" onSubmit={pesquisar}>
        <label htmlFor="dominio-nome">Que domínio pretende para o seu negócio?</label>
        <div className="dom-campo">
          <input
            id="dominio-nome"
            value={nome}
            onChange={(event) => {
              pesquisaAtual.current += 1;
              setAPesquisar(false);
              setNome(event.target.value.slice(0, 100));
              setResultados([]);
              setErro("");
            }}
            placeholder="nomedaempresa.pt"
            maxLength={100}
            required
            autoComplete="off"
            spellCheck={false}
            aria-describedby="dominio-ajuda"
          />
          <button className="btn" type="submit" disabled={aPesquisar || nome.trim().length < 2}>
            {aPesquisar ? "A pesquisar…" : "Ver disponibilidade"}
          </button>
        </div>
        <p className="nota" id="dominio-ajuda">Escreva um nome ou cole um domínio completo. Consultamos .pt e .com e mostramos alternativas relevantes quando existirem.</p>
      </form>

      {erro && <p className="dom-erro" role="alert">{erro}</p>}
      {resultados.length > 0 && (
        <div className="dom-resultados" aria-live="polite">
          {resultados.map((resultado) => (
            <div className="dom-resultado" key={resultado.dominio}>
              <div>
                <strong>{resultado.dominio}</strong>
                <span className={resultado.disponivel ? "dom-livre" : "dom-ocupado"}>
                  {resultado.disponivel ? "Disponível" : "Indisponível"}
                </span>
                {resultado.premium && <span className="dom-premium">Preço premium</span>}
                {resultado.sugerido && <span className="dom-sugestao">Sugestão</span>}
              </div>
              <div className="dom-preco">
                <span>Registo: {apresentarPreco(resultado.preco, resultado.moeda)}</span>
                {resultado.disponivel && (
                  <span>
                    Renovação anual: {apresentarPreco(resultado.precoRenovacao, resultado.moedaRenovacao || resultado.moeda)}
                  </span>
                )}
              </div>
            </div>
          ))}
          <p className="nota">Os valores de registo e renovação são consultados ao fornecedor. A pesquisa não reserva o domínio; o preço final será confirmado antes da compra.</p>
        </div>
      )}
    </section>
  );
}
