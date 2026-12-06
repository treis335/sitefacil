"use client";

export default function BotaoCookies({ className }: { className?: string }) {
  return <button type="button" className={className ?? "link-botao"} onClick={() => window.dispatchEvent(new Event("sf:cookies"))}>Preferências de cookies</button>;
}
