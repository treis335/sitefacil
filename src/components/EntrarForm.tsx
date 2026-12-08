"use client";
import { useEffect, useState } from "react";

export default function EntrarForm({ erroLink }: { erroLink?: boolean }) {
  const [passo, setPasso] = useState<"email" | "codigo">("email");
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState(erroLink ? "O link expirou ou já foi usado. Peça um novo código." : "");
  const [aEnviar, setAEnviar] = useState(false);
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera(espera - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  async function pedir(e?: React.FormEvent) {
    e?.preventDefault();
    setErro(""); setAEnviar(true);
    try {
      const r = await fetch("/api/auth/codigo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro);
      setPasso("codigo"); setEspera(45);
    } catch (x) { setErro((x as Error).message || "Não foi possível enviar o código."); }
    setAEnviar(false);
  }

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(""); setAEnviar(true);
    try {
      const r = await fetch("/api/auth/verificar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, codigo }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro);
      window.location.href = d.destino;
      return;
    } catch (x) { setErro((x as Error).message || "Não foi possível entrar."); }
    setAEnviar(false);
  }

  if (passo === "codigo") {
    return (
      <form className="form form-card" onSubmit={entrar}>
        <p className="nota">Enviámos um código de 6 dígitos para <strong>{email}</strong>. Pode demorar um minuto. Veja também a pasta de spam.</p>
        <label>Código
          <input className="codigo" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={8} autoFocus value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))} />
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="btn btn-grande" disabled={aEnviar || codigo.length < 6}>{aEnviar ? "A entrar..." : "Entrar"}</button>
        <div className="linha">
          <button type="button" className="btn btn-sec btn-sm" disabled={espera > 0 || aEnviar} onClick={() => pedir()}>{espera > 0 ? `Pedir novo código (${espera}s)` : "Pedir novo código"}</button>
          <button type="button" className="btn btn-sec btn-sm" onClick={() => { setPasso("email"); setCodigo(""); setErro(""); }}>Mudar o email</button>
        </div>
      </form>
    );
  }

  return (
    <form className="form form-card" onSubmit={pedir}>
      <label>O seu email
        <input required type="email" autoComplete="email" inputMode="email" placeholder="o.seu@email.pt" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <p className="nota">Sem palavra-passe. Enviamos-lhe um código para este email. Use o mesmo email que indicou na compra.</p>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="btn btn-grande" disabled={aEnviar}>{aEnviar ? "A enviar..." : "Enviar código"}</button>
    </form>
  );
}
