"use client";

import { useState } from "react";
import type { CSSProperties } from "react";

const examples = {
  cURL: `curl -X POST "$SITEFACIL_URL/api/v1/propostas" \\\
  -H "Authorization: Bearer $SITEFACIL_API_KEY" \\\
  -H "Content-Type: application/json" \\\
  -d '{"tipo":"lavandaria","nome":"Lavandaria Exemplo","cidade":"Leiria","telefone":"912 345 678","servicos":["Lavagem e secagem"]}'`,
  "Node.js": `const baseUrl = process.env.SITEFACIL_URL?.replace(/\\/+$/, "");
if (!baseUrl || !process.env.SITEFACIL_API_KEY) {
  throw new Error("Configure SITEFACIL_URL e SITEFACIL_API_KEY.");
}

const response = await fetch(baseUrl + "/api/v1/propostas", {
  method: "POST",
  headers: {
    Authorization: "Bearer " + process.env.SITEFACIL_API_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    tipo: "lavandaria",
    nome: "Lavandaria Exemplo",
    cidade: "Leiria",
    telefone: "912 345 678",
    servicos: ["Lavagem e secagem"],
  }),
});

const data = await response.json();
if (!response.ok) {
  throw new Error(data.erro ?? ("HTTP " + response.status));
}
console.log(data.id, data.url);`,
  Python: `import os
import requests

base_url = os.environ["SITEFACIL_URL"].rstrip("/")
api_key = os.environ["SITEFACIL_API_KEY"]

response = requests.post(
    f"{base_url}/api/v1/propostas",
    headers={
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    },
    json={
        "tipo": "lavandaria",
        "nome": "Lavandaria Exemplo",
        "cidade": "Leiria",
        "telefone": "912 345 678",
        "servicos": ["Lavagem e secagem"],
    },
    timeout=20,
)

response.raise_for_status()
proposta = response.json()
print(proposta["id"], proposta["url"])`,
};

const styles: { shell: CSSProperties; tab: CSSProperties; code: CSSProperties } = {
  shell: { borderRadius: 16, overflow: "hidden", background: "#0b1724", border: "1px solid #26394b" },
  tab: { border: 0, borderRadius: 8, padding: "8px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" },
  code: { margin: 0, padding: 20, overflowX: "auto" as const, color: "#e5edf5", fontSize: 12, lineHeight: 1.75, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", minHeight: 290 },
};

export default function APICodeSamples() {
  const [language, setLanguage] = useState<keyof typeof examples>("Node.js");
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(examples[language]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div style={styles.shell} aria-label="Exemplo de código para criar uma proposta">
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, padding: 12, borderBottom: "1px solid #26394b" }}>
        <div role="tablist" aria-label="Linguagem de programação" style={{ display: "flex", gap: 6 }}>
          {(Object.keys(examples) as Array<keyof typeof examples>).map((name) => (
            <button key={name} type="button" role="tab" aria-selected={language === name} onClick={() => { setLanguage(name); setCopied(false); }} style={{ ...styles.tab, background: language === name ? "#e8a84a" : "transparent", color: language === name ? "#142b40" : "#c4d2de" }}>{name}</button>
          ))}
        </div>
        <button type="button" onClick={copyCode} style={{ ...styles.tab, background: "#20374c", color: "#f2f6fa", border: "1px solid #3b5368" }} aria-live="polite">
          {copied ? "Copiado ✓" : "Copiar código"}
        </button>
      </div>
      <pre style={styles.code}><code>{examples[language]}</code></pre>
      <p style={{ margin: 0, padding: "0 20px 16px", color: "#a9bdcc", fontSize: 11 }}>Exemplo ilustrativo. Substitua os dados e mantenha a chave apenas no servidor.</p>
    </div>
  );
}
