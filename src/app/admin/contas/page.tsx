import { exigirAdmin } from "@/lib/admin";
import { listarContas } from "@/lib/dbAdmin";
import { dataCurta } from "@/lib/conta";
import { mudarPapel } from "../acoes";

export default async function Contas({ searchParams }: { searchParams: { ok?: string; erro?: string } }) {
  await exigirAdmin();
  let lista: Awaited<ReturnType<typeof listarContas>> = []; let falha = "";
  try { lista = await listarContas(); } catch (e) { falha = (e as Error).message; }
  return (
    <>
      <div className="pseccao"><h2>Contas ({lista.length})</h2></div>
      <p className="nota">Parceiro: dê-lhe um código (ex.: <b>joao</b>). O link dele fica <b>/?ref=joao</b> e as vendas aparecem na área de parceiro.</p>
      {searchParams.ok && <p className="admin-ok">Guardado.</p>}
      {(searchParams.erro || falha) && <p className="erro">{searchParams.erro ?? falha}</p>}
      <div className="pgrid">
        {lista.map((c) => (
          <form key={c.id} action={mudarPapel} className="pcard form">
            <input type="hidden" name="id" value={c.id} />
            <div className="psite-topo"><div><h3>{c.nome || c.email}</h3><p className="nota">{c.email} · {c.sites} {c.sites === 1 ? "site" : "sites"} · criada {dataCurta(c.criadoEm)}{c.ultimaEntrada ? ` · última entrada ${dataCurta(c.ultimaEntrada)}` : ""}</p></div></div>
            <div className="duplo">
              <label>Papel<select name="papel" defaultValue={c.papel}><option value="cliente">Cliente</option><option value="parceiro">Parceiro</option><option value="admin">Administrador</option></select></label>
              <label>Código de parceiro<input name="codigo" defaultValue={c.codigoRef} placeholder="só para parceiros" maxLength={30} /></label>
            </div>
            <button className="btn btn-sm">Guardar</button>
          </form>
        ))}
      </div>
    </>
  );
}
