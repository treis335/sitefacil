"use client";

import { useState } from "react";

type Resultado = {
  dominio: string;
  disponivel: boolean;
  preco?: number;
  moeda?: string;
};

function normalizarNome(valor: string) {
  return valor
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\.(pt|com)$/i, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
}

export default function PesquisaDominios({ nomeInicial = "" }: { nomeInicial?: string }) {
  const [nome, setNome] = useState(() => normalizarNome(nomeInicial));
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [erro, setErro] = useState("");
  const [aPesquisar, setAPesquisar] = useState(false);

  async function pesquisar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nomeLimpo = normalizarNome(nome);
    if (nomeLimpo.length < 2) {
      setErro("Introduza pelo menos 2 caracteres.");
      return;
    }

    setNome(nomeLimpo);
    setErro("");
    setResultados([]);
    setAPesquisar(true);

    try {
      const resposta = await fetch("/api/dominios/disponibilidade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: nomeLimpo }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Não foi possível pesquisar.");
      setResultados(dados.resultados ?? []);
      if (!dados.resultados?.length) setErro("Não recebemos resultados do fornecedor. Tente novamente dentro de momentos.");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível pesquisar.");
    } finally {
      setAPesquisar(false);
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
              setNome(normalizarNome(event.target.value));
              setResultados([]);
              setErro("");
            }}
            placeholder="nomedaempresa.pt"
            minLength={2}
            maxLength={63}
            required
            autoComplete="off"
            spellCheck={false}
            aria-describedby="dominio-ajuda"
          />
          <button className="btn" type="submit" disabled={aPesquisar || nome.length < 2}>
            {aPesquisar ? "A pesquisar…" : "Ver disponibilidade"}
          </button>
        </div>
        <p className="nota" id="dominio-ajuda">Pode escrever o nome ou colar um domínio completo. Verificamos .pt e .com automaticamente.</p>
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
              </div>
              <div className="dom-preco">
                {typeof resultado.preco === "number"
                  ? new Intl.NumberFormat("pt-PT", { style: "currency", currency: resultado.moeda || "EUR" }).format(resultado.preco)
                  : "Preço a confirmar"}
              </div>
            </div>
          ))}
          <p className="nota">A pesquisa não reserva o domínio. Quando a compra estiver disponível, poderá concluir tudo nesta conta e ligaremos o domínio ao seu site.</p>
        </div>
      )}
    </section>
  );
}
