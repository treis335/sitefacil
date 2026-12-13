import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { listarClientes } from "@/lib/dbAdmin";
import { dataCurta, eur } from "@/lib/conta";
import { fundoDe, inicialDe } from "@/lib/avatar";

const PAPEL: Record<string, string> = { cliente: "Cliente", parceiro: "Parceiro", admin: "Administrador" };

export default async function Clientes({ searchParams }: { searchParams: Promise<{ q?: string; papel?: string }> }) {
  await exigirAdmin();
  const params = await searchParams;
  let lista: Awaited<ReturnType<typeof listarClientes>> = []; let falha = "";
  try { lista = await listarClientes(); } catch (e) { falha = (e as Error).message; }
  const q = (params.q ?? "").trim().toLowerCase();
  const filtro = ["cliente", "parceiro", "admin"].includes(params.papel ?? "") ? searchParams.papel! : "";
  const vistos = lista.filter((c) => (!q || `${c.nome} ${c.email}`.toLowerCase().includes(q)) && (!filtro || c.papel === filtro));
  return (
    <>
      <div className="pseccao"><h2>Clientes ({vistos.length})</h2></div>
      <form className="linha" style={{ marginBottom: 14 }}>
        <input name="q" placeholder="Pesquisar por nome ou email…" defaultValue={searchParams.q} />
        <select name="papel" defaultValue={filtro}><option value="">Todos os papéis</option><option value="cliente">Clientes</option><option value="parceiro">Parceiros</option><option value="admin">Administradores</option></select>
        <button className="btn">Filtrar</button>
      </form>
      {falha && <p className="erro">{falha}</p>}
      <div className="pgrid pgrid2">
        {vistos.map((c) => (
          <Link key={c.id} href={`/admin/clientes/${c.id}`} className="pcard cli-card">
            <div className="cli-topo">
              <span className="av" style={{ background: fundoDe(c.email) }}>{inicialDe(c.nome, c.email)}</span>
              <div><strong>{c.nome || c.email}</strong>{c.nome && <span>{c.email}</span>}</div>
              {c.papel !== "cliente" && <em className="cli-papel">{PAPEL[c.papel]}</em>}
            </div>
            <dl className="cli-nums">
              <div><dt>Sites</dt><dd>{c.sites}</dd></div>
              <div><dt>Pago</dt><dd>{eur(c.pagoCent)}</dd></div>
              <div><dt>Pedidos abertos</dt><dd className={c.pedidosAbertos ? "alerta" : ""}>{c.pedidosAbertos}</dd></div>
            </dl>
            <span className="nota">Conta criada {dataCurta(c.criadoEm)}{c.ultimaEntrada ? ` · última entrada ${dataCurta(c.ultimaEntrada)}` : ""}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
