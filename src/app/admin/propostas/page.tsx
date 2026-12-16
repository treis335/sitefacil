import { exigirAdmin } from "@/lib/admin";
import { sbAdmin } from "@/lib/db";
import { NEGOCIOS } from "@/lib/negocios";
import CriarPropostaForm from "@/components/CriarPropostaForm";
import { cancelarProposta } from "../acoes";

export const dynamic = "force-dynamic";

const data = (d: string) => new Date(d).toLocaleString("pt-PT", { dateStyle: "medium", timeStyle: "short" });
const estados: Record<string, string> = { ativa: "Disponível", a_converter: "A ser reclamada", reclamada: "Convertida", expirada: "Expirada", cancelada: "Cancelada" };

export default async function PropostasAdmin({ searchParams }: { searchParams: Promise<{ q?: string; estado?: string; origem?: string; ok?: string; erro?: string }> }) {
  await exigirAdmin();
  const params = await searchParams;
  const filtroEstado = ["ativa", "a_converter", "reclamada", "expirada", "cancelada"].includes(params.estado ?? "") ? params.estado! : "";
  const filtroOrigem = ["manual", "api", "prospeccao"].includes(params.origem ?? "") ? params.origem! : "";
  const sb = sbAdmin();
  const [{ data: propostas, error }, { data: perfis, error: erroParceiros }] = await Promise.all([
    sb.from("propostas_sites").select("id,dados_site,parceiro_ref,criado_por,origem,estado,expira_em,created_at,claimed_site_id").order("created_at", { ascending: false }).limit(500),
    sb.from("perfis").select("nome,codigo_ref").eq("papel", "parceiro").not("codigo_ref", "is", null).order("nome", { ascending: true }).limit(500),
  ]);
  const parceiros = (perfis ?? []).filter((p) => typeof p.codigo_ref === "string" && p.codigo_ref.length > 0)
    .map((p) => ({ codigoRef: p.codigo_ref as string, nome: (p.nome as string) || p.codigo_ref as string }));
  const q = (params.q ?? "").trim().toLocaleLowerCase("pt-PT");
  const lista = (propostas ?? []).filter((p) => {
    const d = (p.dados_site ?? {}) as { nome?: string; cidade?: string; tipo?: string };
    const texto = [d.nome, d.cidade, d.tipo, p.parceiro_ref, p.criado_por].join(" ").toLocaleLowerCase("pt-PT");
    const estadoAtual = p.estado === "ativa" && new Date(p.expira_em).getTime() <= Date.now() ? "expirada" : p.estado;
    return (!q || texto.includes(q)) && (!filtroEstado || estadoAtual === filtroEstado) && (!filtroOrigem || p.origem === filtroOrigem);
  });
  return (
    <>
      <div className="pseccao"><h2>Propostas e demonstrações</h2><span>{lista.length} de {propostas?.length ?? 0} registos recentes</span></div>
      {params.ok && <p className="admin-ok">Proposta cancelada com sucesso.</p>}
      {params.erro && <p className="erro">Não foi possível concluir a operação: {params.erro}</p>}
      {erroParceiros && <p className="nota">A lista de parceiros não está disponível neste momento. Pode criar propostas diretas normalmente.</p>}
      <CriarPropostaForm tipos={NEGOCIOS.map(({ id, nome, servicos }) => ({ id, nome, servicos }))} parceiros={parceiros} />
      <h3>Propostas existentes</h3>
      <form className="linha admin-propostas-filtros" style={{ marginBottom: 14 }}>
        <input name="q" placeholder="Pesquisar negócio, cidade ou parceiro…" defaultValue={params.q} />
        <select name="estado" defaultValue={filtroEstado}><option value="">Todos os estados</option><option value="ativa">Disponíveis</option><option value="a_converter">A ser reclamadas</option><option value="reclamada">Convertidas</option><option value="expirada">Expiradas</option><option value="cancelada">Canceladas</option></select>
        <select name="origem" defaultValue={filtroOrigem}><option value="">Todas as origens</option><option value="manual">Manual</option><option value="api">API</option><option value="prospeccao">Prospecção</option></select>
        <button className="btn">Filtrar</button>
      </form>
      {error && <p className="erro">Não foi possível carregar as propostas: {error.message}</p>}
      {!error && lista.length === 0 && <div className="pcard"><p className="nota">Não existem propostas para estes filtros.</p></div>}
      {lista.length > 0 && <div className="pcard admin-propostas-lista"><ul className="conta-pedidos">{lista.map((p) => {
        const d = (p.dados_site ?? {}) as { nome?: string; cidade?: string; tipo?: string };
        const expirou = p.estado === "ativa" && new Date(p.expira_em).getTime() <= Date.now();
        const estado = expirou ? "Expirada" : estados[p.estado] ?? p.estado;
        return <li key={p.id} className="admin-proposta-item">
          <span><b>{d.nome || "Negócio sem nome"}</b><br /><small>{d.cidade || "Sem cidade"} · {d.tipo || "Tipo não indicado"} · {estado}</small><br /><small>Origem: {p.origem} · Parceiro: {p.parceiro_ref || "Direto"} · Criador: {p.criado_por || "Sistema"}</small></span>
          <em>Criada {data(p.created_at)}<br />{p.claimed_site_id ? "Convertida" : `Expira ${data(p.expira_em)}`}
            {p.estado === "ativa" && !expirou && <form action={cancelarProposta} style={{ marginTop: 8 }}><input type="hidden" name="id" value={p.id} /><button className="btn btn-sec btn-sm">Cancelar demonstração</button></form>}
          </em>
        </li>;
      })}</ul></div>}
      <p className="nota">Os links privados não são guardados em texto e não podem ser reconstruídos. As demonstrações expiradas são limpas automaticamente.</p>
    </>
  );
}
