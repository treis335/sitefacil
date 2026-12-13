// SÓ PARA TESTE LOCAL. Imita o suficiente do Supabase (login, tabelas, armazenamento) em cima do Postgres local.
// Há sempre uma sessão válida: a conta de teste. Nunca ligar isto a dados reais.
const http = require("http");
const { execFileSync } = require("child_process");
const PG = process.env.PG_URL || "postgresql://postgres@127.0.0.1:54322/sf_teste";
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "teste@sitefacil.local", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const { TOKEN } = require("./cookie.js");
const SESSION = () => ({ access_token: TOKEN, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "teste", user: USER });
const ficheiros = new Map();

const lit = (v) => (v === null || v === undefined ? "null" : "'" + String(v).replace(/'/g, "''") + "'");
const id = (n) => { if (!/^[a-z_][a-z0-9_]*$/i.test(n)) throw new Error("nome inválido: " + n); return `"${n}"`; };
function sql(q) { return execFileSync("psql", [PG, "-At", "-q", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim(); }
// Instruções que escrevem (insert/update/delete ... returning) têm de ir num WITH; as de leitura vão numa subconsulta.
const json = (q) => JSON.parse(sql(/^\s*(insert|update|delete)/i.test(q) ? `with t as (${q}) select coalesce(json_agg(t), '[]'::json) from t` : `select coalesce(json_agg(t), '[]'::json) from (${q}) t`) || "[]");

const RELACOES = { sites: { sites_donos: ["id", "site_id"] }, sites_donos: { sites: ["site_id", "id"] }, compras: { sites: ["site_id", "id"] } };
function partirSelect(s) { const r = []; let d = 0, a = ""; for (const c of s) { if (c === "(") d++; if (c === ")") d--; if (c === "," && d === 0) { r.push(a.trim()); a = ""; } else a += c; } if (a.trim()) r.push(a.trim()); return r; }
function colunas(tabela, s) {
  return partirSelect(s || "*").map((c) => {
    const m = /^([a-z_]+)\((.*)\)$/i.exec(c);
    if (!m) return c === "*" ? `t.*` : `t.${id(c)}`;
    const [fk, pk] = RELACOES[tabela][m[1]];
    return `(select to_json(x) from (select ${colunas(m[1], m[2]).replace(/\bt\./g, "e.")} from public.${id(m[1])} e where e.${id(pk)} = t.${id(fk)}) x) as ${id(m[1])}`;
  }).join(", ");
}
function filtros(params) {
  const w = [];
  for (const [k, v] of params) {
    if (["select", "order", "limit", "offset", "columns", "on_conflict"].includes(k)) continue;
    const m = /^(not\.)?(eq|neq|gt|gte|lt|lte|like|ilike|is|in)\.(.*)$/.exec(v); if (!m) continue;
    const [, neg, op, val] = m; const col = `t.${id(k)}`; let c;
    if (op === "is") c = `${col} is ${val === "null" ? "null" : val}`;
    else if (op === "in") c = `${col}::text in (${val.replace(/^\(|\)$/g, "").split(",").map((x) => lit(x.replace(/^"|"$/g, ""))).join(",")})`;
    else c = `${col}::text ${{ eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=", like: "like", ilike: "ilike" }[op]} ${lit(val.replace(/\*/g, op.includes("like") ? "%" : "*"))}`;
    w.push(neg ? `not (${c})` : c);
  }
  return w.length ? "where " + w.join(" and ") : "";
}
function ordem(o) { return o ? "order by " + o.split(",").map((p) => { const [c, ...r] = p.split("."); return `t.${id(c)} ${r.includes("desc") ? "desc" : "asc"}${r.includes("nullsfirst") ? " nulls first" : r.includes("nullslast") ? " nulls last" : ""}`; }).join(", ") : ""; }

async function corpo(req) { const b = []; for await (const c of req) b.push(c); return Buffer.concat(b); }
function responder(res, status, body, extra = {}) { res.writeHead(status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", ...extra }); res.end(body === undefined ? "" : JSON.stringify(body)); }

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x"); const p = url.pathname; const buf = await corpo(req);
  if (process.env.LOG) console.log(`${Date.now()} ${req.method} ${p}${url.search.slice(0, 90)}`);
  if (process.env.ATRASO_MS) await new Promise((r) => setTimeout(r, Number(process.env.ATRASO_MS))); // imita a distância até ao Supabase
  try {
    if (req.method === "OPTIONS") return responder(res, 204);
    if (p === "/auth/v1/settings") return responder(res, 200, { external: { google: false, email: true } });
    if (p === "/auth/v1/user") return responder(res, 200, USER);
    if (p === "/auth/v1/token") return responder(res, 200, SESSION());
    if (p === "/auth/v1/logout") return responder(res, 204);
    if (p.startsWith("/auth/v1/")) return responder(res, 200, {});
    if (p.startsWith("/storage/v1/object/list/")) return responder(res, 200, []);
    if (p.startsWith("/storage/v1/object/public/")) { const f = ficheiros.get(p); if (!f) return responder(res, 404, { error: "nao existe" }); res.writeHead(200, { "Content-Type": f.tipo }); return res.end(f.dados); }
    if (p.startsWith("/storage/v1/object/") && (req.method === "POST" || req.method === "PUT")) { ficheiros.set(p.replace("/object/", "/object/public/"), { tipo: req.headers["content-type"]?.startsWith("multipart") ? "image/jpeg" : req.headers["content-type"] || "image/jpeg", dados: buf }); return responder(res, 200, { Key: p.replace("/storage/v1/object/", "") }); }
    if (p.startsWith("/storage/v1/object") && req.method === "DELETE") return responder(res, 200, []);
    const rpc = /^\/rest\/v1\/rpc\/([a-z_]+)$/.exec(p); if (rpc) {
      const args = JSON.parse(buf.toString() || "{}"); const ks = Object.keys(args);
      if (!ks.length) return responder(res, 200, Number(sql(`select public.${id(rpc[1])}()`) || 0));
      try { const r = sql(`select to_json(public.${id(rpc[1])}(${ks.map((k) => `${id(k)} => ${typeof args[k] === "number" ? args[k] : lit(args[k])}`).join(", ")}))`); return responder(res, 200, JSON.parse(r)); }
      catch (e) { return responder(res, 400, { message: String(e.stderr || e.message) }); }
    }
    const m = /^\/rest\/v1\/([a-z_]+)$/.exec(p); if (!m) return responder(res, 404, { message: "rota desconhecida: " + p });
    const t = m[1]; const prefer = req.headers.prefer || ""; const objeto = /object\+json/.test(req.headers.accept || "");
    let linhas;
    if (req.method === "GET" || req.method === "HEAD") {
      const lim = url.searchParams.get("limit");
      linhas = json(`select ${colunas(t, url.searchParams.get("select"))} from public.${id(t)} t ${filtros(url.searchParams)} ${ordem(url.searchParams.get("order"))} ${lim ? "limit " + Number(lim) : ""}`);
    } else if (req.method === "POST") {
      const arr = [].concat(JSON.parse(buf.toString() || "{}"));
      linhas = arr.flatMap((o) => { const ks = Object.keys(o); return json(`insert into public.${id(t)} (${ks.map(id).join(", ")}) select ${ks.map((k) => "r." + id(k)).join(", ")} from json_populate_record(null::public.${id(t)}, ${lit(JSON.stringify(o))}) r returning *`); });
    } else if (req.method === "PATCH") {
      const o = JSON.parse(buf.toString() || "{}"); const ks = Object.keys(o);
      linhas = json(`update public.${id(t)} t set ${ks.map((k) => `${id(k)} = r.${id(k)}`).join(", ")} from json_populate_record(null::public.${id(t)}, ${lit(JSON.stringify(o))}) r ${filtros(url.searchParams)} returning t.*`);
    } else if (req.method === "DELETE") {
      linhas = json(`delete from public.${id(t)} t ${filtros(url.searchParams)} returning t.*`);
    } else return responder(res, 405, {});
    const querDevolver = req.method === "GET" || /return=representation/.test(prefer);
    if (objeto && querDevolver) { if (linhas.length !== 1) return responder(res, 406, { code: "PGRST116", message: "esperava 1 linha, vieram " + linhas.length, details: null, hint: null }); return responder(res, 200, linhas[0]); }
    return responder(res, querDevolver ? 200 : 201, querDevolver ? linhas : undefined, { "Content-Range": `0-${Math.max(linhas.length - 1, 0)}/*` });
  } catch (e) {
    // Imita o formato de erro do PostgREST: "duplicate key" → código 23505 (é o que a app usa para detetar duplicados).
    const txt = String(e.stderr || e.message); const m = /ERROR:\s+(.*)/.exec(txt);
    return responder(res, /duplicate key/.test(txt) ? 409 : 400, { code: /duplicate key/.test(txt) ? "23505" : "MOCK", message: (m ? m[1] : txt).slice(0, 400), details: null, hint: null });
  }
}).listen(Number(process.env.PORT || 54321), () => console.log("Supabase de teste em http://localhost:" + (process.env.PORT || 54321)));

module.exports = { SESSION };
