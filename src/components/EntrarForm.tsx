"use client";
import { useEffect, useState } from "react";

export default function EntrarForm({ erroInicial, google, proximo }: { erroInicial?: string; google?: boolean; proximo?: string }) {
  const [passo, setPasso] = useState<"email" | "codigo">("email");
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState(erroInicial ?? "");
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
      window.location.href = proximo ?? d.destino;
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
      {google && (<>
        <a className="btn btn-grande btn-google" href={proximo ? `/api/auth/google?next=${encodeURIComponent(proximo)}` : "/api/auth/google"}>
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.9c-.5 2.8-2.1 5.1-4.4 6.7v5.5h7.1c4.2-3.8 6.5-9.5 6.5-16.2z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.6-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.5 2.1-5.8 0-10.7-3.9-12.4-9.2H4.3v5.7C8 41.1 15.5 46 24 46z"/><path fill="#FBBC05" d="M11.6 28.1c-.4-1.3-.7-2.7-.7-4.1s.3-2.8.7-4.1v-5.7H4.3C2.8 17.2 2 20.5 2 24s.8 6.8 2.3 9.8l7.3-5.7z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8 6.9 4.3 14.2l7.3 5.7c1.7-5.3 6.6-9.1 12.4-9.1z"/></svg>
          Continuar com Google
        </a>
        <p className="ou"><span>ou entre com o email</span></p>
      </>)}
      <label>O seu email
        <input required type="email" autoComplete="email" inputMode="email" placeholder="o.seu@email.pt" autoFocus={!google} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <p className="nota">Sem palavra-passe. Enviamos-lhe um código para este email. Use o mesmo email que indicou na compra.</p>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="btn btn-grande" disabled={aEnviar}>{aEnviar ? "A enviar..." : "Enviar código"}</button>
    </form>
  );
}
