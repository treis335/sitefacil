// SÓ PARA TESTE LOCAL. Imita o mínimo da API do Stripe (criar/ler sessões de pagamento e ler o método de um PaymentIntent).
// Uso: node scripts/teste-local/mock-stripe.js   (porta 54323; a app usa STRIPE_API_BASE=http://localhost:54323)
const http = require("http");
const sessoes = new Map();
let n = 0;
http.createServer((req, res) => {
  let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => {
    const p = new URL(req.url, "http://x").pathname; const out = (c, o) => { res.writeHead(c, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
    if (req.method === "GET" && p === "/_sessoes") return out(200, [...sessoes.values()]);
    if (req.method === "POST" && p === "/v1/checkout/sessions") {
      const f = Object.fromEntries(new URLSearchParams(b));
      const id = "cs_test_mock" + String(++n).padStart(4, "0");
      const s = { id, object: "checkout.session", status: "open", payment_status: "unpaid", url: `https://checkout.stripe.test/c/pay/${id}`, _form: f };
      sessoes.set(id, s); return out(200, s);
    }
    let m = /^\/v1\/checkout\/sessions\/([\w]+)$/.exec(p);
    if (req.method === "GET" && m) { const s = sessoes.get(m[1]); return s ? out(200, s) : out(404, { error: { message: "No such checkout.session", type: "invalid_request_error" } }); }
    m = /^\/v1\/payment_intents\/([\w]+)$/.exec(p);
    if (req.method === "GET" && m) { const t = /mbway/.test(m[1]) ? "mb_way" : /multib/.test(m[1]) ? "multibanco" : /paypal/.test(m[1]) ? "paypal" : "card"; return out(200, { id: m[1], object: "payment_intent", payment_method: { id: "pm_x", object: "payment_method", type: t }, payment_method_types: [t] }); }
    out(404, { error: { message: "rota desconhecida " + p } });
  });
}).listen(54323, () => console.log("mock-stripe em 54323"));
