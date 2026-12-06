"use client";
import { useEffect } from "react";

// Guarda o código do parceiro (?ref=codigo) neste browser, para associar a venda mais tarde.
export default function RefCapture() {
  useEffect(() => {
    try {
      const r = new URLSearchParams(window.location.search).get("ref");
      if (r && /^[a-z0-9_-]{2,30}$/i.test(r)) localStorage.setItem("sf_ref", r.toLowerCase());
    } catch {}
  }, []);
  return null;
}
