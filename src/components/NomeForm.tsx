"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

function normalizarNome(valor: string) {
  return valor.replace(/\\s+/g, " ").trim();
}

export default function NomeForm({ inicial }: { inicial: string }) {
  const router = useRouter();
  const [nome, setNome] = useState(inicial);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const alterado = normalizarNome(nome) !== normalizarNome(inicial);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const valor = normalizarNome(nome);
    if (!alterado || aGuardar) return;
    setErro("");
    setMsg("");
    setAGuardar(true);
    try {
      const r = await fetch("/api/conta/nome", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: valor }),
      });
      const d = await r.json().catch(() => null);
      if (!r.ok) {
        throw new Error(typeof d?.erro === "string" && d.erro.trim()
          ? d.erro
          : "Não foi possível guardar o nome. Tente novamente.");
      }
      setNome(valor);
      setMsg("Nome guardado com sucesso.");
      router.refresh();
    } catch (x) {
      setErro(x instanceof Error && x.message
        ? x.message
        : "Não foi possível guardar o nome. Tente novamente.");
    } finally {
      setAGuardar(false);
    }
  }

  return (
    <form className="form" onSubmit={guardar}>
      <label htmlFor="conta-nome">O seu nome
        <input
          id="conta-nome"
          maxLength={80}
          autoComplete="name"
          value={nome}
          onChange={(e) => { setNome(e.target.value); setErro(""); setMsg(""); }}
          placeholder="Como quer ser tratado"
        />
      </label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {msg && <p className="nota ok" role="status">{msg}</p>}
      <button className="btn btn-sm" disabled={aGuardar || !alterado}>
        {aGuardar ? "A guardar..." : alterado ? "Guardar alterações" : "Tudo atualizado"}
      </button>
    </form>
  );
}
