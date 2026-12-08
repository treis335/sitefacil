"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NomeForm({ inicial }: { inicial: string }) {
  const router = useRouter();
  const [nome, setNome] = useState(inicial);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setErro(""); setMsg(""); setAGuardar(true);
    try {
      const r = await fetch("/api/conta/nome", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nome }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro);
      setMsg("Guardado."); router.refresh();
    } catch (x) { setErro((x as Error).message); }
    setAGuardar(false);
  }
  return (
    <form className="form" onSubmit={guardar}>
      <label>O seu nome<input maxLength={80} autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Como quer ser tratado" /></label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {msg && <p className="nota ok">{msg}</p>}
      <button className="btn btn-sm" disabled={aGuardar}>{aGuardar ? "A guardar..." : "Guardar nome"}</button>
    </form>
  );
}
