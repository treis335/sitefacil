"use client";

import { useState } from "react";

type Resultado = {
  dominio: string;
  disponivel: boolean;
  preco?: number;
  moeda?: string;
};

export default function PesquisaDominios() {
  const [nome, setNome] = useState("");
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [erro, setErro] = useState("");
  const [aPesquisar, setAPesquisar] = useState(false);

  async function pesquisar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setResultados([]);
    setAPesquisar(true);

    try {
      const resposta = await fetch("/api/dominios/disponibilidade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Não foi possível pesquisar.");
      setResultados(dados.resultados ?? []);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível pesquisar.");
    } finally {
      setAPesquisar(false);
    }
  }

  return (
    <section className="dom-pesquisa">
      <form className="dom-form" onSubmit={pesquisar}>
        <label htmlFor="dominio-nome">Que nome gostaria de ter?</label>
        <div className="dom-campo">
          <input
            id="dominio-nome"
            value={nome}
            onChange={(event) => setNome(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
            placeholder="aminhaempresa"
            minLength={2}
            maxLength={63}
            required
            autoComplete="off"
            spellCheck={false}
          />
          <button className="btn" type="submit" disabled={aPesquisar || nome.trim().length < 2}>
            {aPesquisar ? "A pesquisar…" : "Pesquisar domínio"}
          </button>
        </div>
        <p className="nota">Pesquisamos automaticamente as extensões .pt e .com.</p>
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
          <p className="nota">A pesquisa não reserva o domínio. A compra e ligação automática ao site serão ativadas após os testes finais.</p>
        </div>
      )}
    </section>
  );
}
