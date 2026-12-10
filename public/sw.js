/* Service worker do SiteFácil. Regra de ouro: nunca guardar nada privado.
   - Só ficam em cache ficheiros estáticos (código com hash, ícones, fontes, fotos de exemplo).
   - Páginas (HTML), conta, API, administração, compra e sites de clientes vão sempre à rede.
   - Se não houver rede numa navegação, mostra a página "sem ligação" (embutida aqui). */
const VERSAO = "sf-v2";
const ESTATICOS = `${VERSAO}-estaticos`;
// Página de "sem ligação" completa e independente do Next (o endereço da pessoa não muda, por isso não pode ser uma página da app).
const OFFLINE_HTML = `<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0F2A43"><title>Sem ligação | SiteFácil</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#060b16;color:#fff;font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}main{max-width:420px;display:grid;gap:14px;justify-items:center}i{width:56px;height:56px;border-radius:14px;background:linear-gradient(135deg,#ffc21a 50%,#0f2a43 50%);box-shadow:0 0 0 3px rgba(255,255,255,.18)}h1{margin:0;font-size:clamp(26px,7vw,36px);line-height:1.1}p{margin:0 0 8px;color:#b9c6d8}button{font:600 17px system-ui,sans-serif;min-height:48px;padding:12px 28px;border:0;border-radius:10px;background:#ffc21a;color:#0f2a43;cursor:pointer}button:focus-visible{outline:3px solid #fff;outline-offset:3px}</style></head><body><main><i aria-hidden="true"></i><h1>Sem ligação à internet</h1><p>Não conseguimos abrir esta página agora. Os seus sites continuam online para os clientes. Quando a ligação voltar, tente outra vez.</p><button type="button" onclick="location.reload()">Tentar outra vez</button></main></body></html>`;
const paginaOffline = () => new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(ESTATICOS).then((c) => c.add("/icons/icon-192.png")).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !k.startsWith(VERSAO)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const estatico = (u) => u.pathname.startsWith("/_next/static/") || u.pathname.startsWith("/icons/") || u.pathname.startsWith("/fotos/") || /\.(woff2?|png|jpg|jpeg|webp|svg|ico)$/.test(u.pathname);

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // fotos e fontes de outros sítios: o navegador trata
  if (req.headers.has("range")) return;

  if (req.mode === "navigate") {
    // Nunca em cache: sempre a página mais recente. Sem rede, página de "sem ligação".
    e.respondWith(fetch(req).catch(paginaOffline));
    return;
  }
  if (estatico(url)) {
    e.respondWith(caches.open(ESTATICOS).then(async (c) => {
      const guardado = await c.match(req);
      if (guardado) { if (!url.pathname.startsWith("/_next/static/")) fetch(req).then((r) => r.ok && c.put(req, r)).catch(() => {}); return guardado; }
      const r = await fetch(req);
      if (r.ok && r.type === "basic") c.put(req, r.clone());
      return r;
    }));
  }
  // todo o resto (API, dados, RSC) segue direto para a rede
});
