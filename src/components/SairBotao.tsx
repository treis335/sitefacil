"use client";
import { esquecerSessaoLocal } from "./TopoConta";

export default function SairBotao({ completo = false }: { completo?: boolean }) {
  return (
    <button className={`btn btn-sec btn-sm${completo ? " btn-bloco" : ""}`} onClick={async () => { await fetch("/api/auth/sair", { method: "POST" }); esquecerSessaoLocal(); window.location.href = "/"; }}>Terminar sessão</button>
  );
}
