import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { sbAdmin } from "@/lib/db";

export const dynamic = "force-dynamic";

const data = (d: string) => new Date(d).toLocaleString("pt-PT", { dateStyle: "medium", timeStyle: "short" });
const estados: Record<string, string> = { ativa: "Disponível", a_converter: "A ser reclamada", reclamada: "Convertida", expirada: "Expirada", cancelada: "Cancelada" };

export default async function PropostasAdmin() {
  await exigirAdmin();
  const { data: propostas, error } = await sbAdmin().from("propostas_sites")
    .select("id,dados_site,parceiro_ref,criado_por,origem,estado,expira_em,created_at,claimed_site_id")
    .order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <div className="pseccao"><h2>Propostas e demonstrações</h2><span>{propostas?.length ?? 0} registos recentes</span></div>
      {error && <p className="erro">Não foi possível carregar as propostas: {error.message}</p>}
      {!error && (!propostas || propostas.length === 0) && <div className="pcard"><p className="nota">Ainda não existem propostas.</p></div>}
      {propostas && propostas.length > 0 && <div className="pcard"><ul className="conta-pedidos">{propostas.map((p) => {
        const d = (p.dados_site ?? {}) as { nome?: string; cidade?: string; tipo?: string };
        const expirou = p.estado === "ativa" && new Date(p.expira_em).getTime() <= Date.now();
        const estado = expirou ? "Expirada" : estados[p.estado] ?? p.estado;
        return <li key={p.id}>
          <span><b>{d.nome || "Negócio sem nome"}</b><br /><small>{d.cidade || "Sem cidade"} · {d.tipo || "Tipo não indicado"} · {estado}</small><br /><small>Origem: {p.origem} · Parceiro: {p.parceiro_ref || "Direto"} · Criador: {p.criado_por || "Sistema"}</small></span>
          <em>Criada {data(p.created_at)}<br />{p.claimed_site_id ? <Link href={`/admin/sites`}>Ver site convertido</Link> : `Expira ${data(p.expira_em)}`}</em>
        </li>;
      })}</ul></div>}
      <p className="nota">Por segurança, os links privados não são guardados em texto e não podem ser reconstruídos a partir desta lista. As demonstrações expiradas são limpas automaticamente.</p>
    </>
  );
}
