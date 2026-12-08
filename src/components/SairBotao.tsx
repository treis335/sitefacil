"use client";
export default function SairBotao() {
  return (
    <button className="btn btn-sec btn-sm" onClick={async () => { await fetch("/api/auth/sair", { method: "POST" }); window.location.href = "/"; }}>Sair</button>
  );
}
