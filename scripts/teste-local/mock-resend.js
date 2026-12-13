// SÓ PARA TESTE LOCAL. Imita o envio de emails do Resend e guarda-os em memória (porta 54324).
//   GET  /_emails        → lista o que foi "enviado"
//   POST /_falhar?n=2    → os próximos 2 envios respondem 500
//   POST /_limpar        → esquece os emails
// A app usa RESEND_API_BASE=http://localhost:54324 e uma RESEND_API_KEY qualquer.
const http = require("http");
let emails = [], falhar = 0;
http.createServer((req, res) => {
  let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => {
    const u = new URL(req.url, "http://x"), out = (c, o) => { res.writeHead(c, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
    if (req.method === "GET" && u.pathname === "/_emails") return out(200, emails);
    if (req.method === "POST" && u.pathname === "/_falhar") { falhar = Number(u.searchParams.get("n") || 1); return out(200, { falhar }); }
    if (req.method === "POST" && u.pathname === "/_limpar") { emails = []; falhar = 0; return out(200, {}); }
    if (req.method === "POST" && u.pathname === "/emails") {
      if (!/^Bearer re_/.test(req.headers.authorization || "")) return out(401, { message: "API key inválida" });
      if (falhar > 0) { falhar--; return out(500, { message: "erro simulado" }); }
      const m = JSON.parse(b); emails.push({ ...m, _chave: req.headers["idempotency-key"] }); return out(200, { id: "email_" + emails.length });
    }
    out(404, { message: "rota desconhecida" });
  });
}).listen(54324, () => console.log("mock-resend em 54324"));
