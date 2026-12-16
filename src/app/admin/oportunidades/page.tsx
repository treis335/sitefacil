import { exigirAdmin } from "@/lib/admin";
import { sbAdmin } from "@/lib/db";
import { criarLead, atualizarEstadoLead, criarDemoDeLead } from "./acoes";
import { NEGOCIOS } from "@/lib/negocios";

export const dynamic = "force-dynamic";

const estados: Record<string, string> = {
  novo: "Novo", em_revisao: "Em revisão", aprovado: "Aprovado para demonstração",
  demo_criada: "Demonstração criada", site_criado: "Site criado · aguarda pagamento", cliente: "Cliente", sem_interesse: "Sem interesse",
  oposicao: "Oposição / não contactar", rejeitado: "Rejeitado",
};

export default async function OportunidadesAdmin({ searchParams }: {
  searchParams: Promise<{ ok?: string; erro?: string; q?: string; estado?: string }>
}) {
  await exigirAdmin();
  const params = await searchParams;
  const { data, error } = await sbAdmin().from("prospeccao_leads")
    .select("id,nome_negocio,tipo_negocio,cidade,telefone,email,website_url,natureza_entidade,origem_nome,origem_url,origem_licenca,origem_tipo,origem_integracao_id,estado,proposta_id,site_id,convertido_em,notas,criado_em")
    .order("criado_em", { ascending: false }).limit(300);
  const q = (params.q ?? "").trim().toLocaleLowerCase("pt-PT");
  const idsSites = [...new Set((data ?? []).map((l) => l.site_id).filter(Boolean))] as string[];
  const { data: sites } = idsSites.length
    ? await sbAdmin().from("sites").select("id,slug,nome").in("id", idsSites)
    : { data: [] as { id: string; slug: string; nome: string }[] };
  const sitesPorId = new Map((sites ?? []).map((s) => [s.id, s]));
  const lista = (data ?? []).filter((l) => {
    const texto = [l.nome_negocio,l.tipo_negocio,l.cidade,l.origem_nome].join(" ").toLocaleLowerCase("pt-PT");
    return (!q || texto.includes(q)) && (!params.estado || l.estado === params.estado);
  });
  const registos = data ?? [];
  const metricas = [
    { rotulo: "Novas oportunidades", valor: registos.filter((l) => l.estado === "novo").length },
    { rotulo: "Em revisão", valor: registos.filter((l) => l.estado === "em_revisao").length },
    { rotulo: "Demonstrações criadas", valor: registos.filter((l) => l.estado === "demo_criada" || l.estado === "site_criado" || l.estado === "cliente").length },
    { rotulo: "Clientes confirmados", valor: registos.filter((l) => l.estado === "cliente").length },
  ];
  return (
    <div className="admin-oportunidades">
      <div className="pseccao"><h2>Oportunidades comerciais</h2><span>{lista.length} registos</span></div>
      <div className="pstats" aria-label="Resumo do funil comercial">
        {metricas.map((m) => <div className="pstat" key={m.rotulo}><b>{m.valor}</b><span>{m.rotulo}</span></div>)}
      </div>
      <p className="nota">Indicadores calculados sobre os 300 registos mais recentes carregados nesta página. Registe apenas dados obtidos de fontes cuja utilização esteja autorizada. Esta área não envia mensagens nem aprova contactos automaticamente.</p>
      <p className="palerta">«Aprovado» significa apenas que os dados foram revistos para preparar uma demonstração. Não significa autorização para contactar o negócio. As demonstrações usam textos e serviços genéricos do modelo escolhido, que não devem ser apresentados como factos confirmados.</p>
      {params.ok && <p className="admin-ok">Oportunidade guardada.</p>}
      {params.erro && <p className="erro">{params.erro}</p>}
      <section className="pcard">
        <h3>Registar oportunidade</h3>
        <form action={criarLead} className="form">
          <div className="prop-form-grid">
            <label>Nome do negócio<input name="nome" required minLength={2} maxLength={120}/></label>
            <label>Tipo de negócio<input name="tipo" required maxLength={60} placeholder="Ex.: Lavandaria"/></label>
            <label>Cidade<input name="cidade" required maxLength={100}/></label>
            <label>Telefone (opcional)<input name="telefone" maxLength={40}/></label>
            <label>Email profissional (opcional)<input name="email" type="email" maxLength={160}/></label>
            <label>Website atual (deixe vazio)<input name="website" type="url" placeholder="Só negócios sem website próprio"/></label>
            <label>Natureza da entidade<select name="natureza" defaultValue="desconhecida"><option value="desconhecida">Por confirmar</option><option value="pessoa_coletiva">Pessoa coletiva</option><option value="pessoa_singular">Pessoa singular / empresário individual</option></select></label>
            <label>Fonte dos dados<input name="fonte" required minLength={2} maxLength={100} placeholder="Ex.: Diretório empresarial autorizado"/></label>
            <label style={{gridColumn:"1 / -1"}}>URL exata da fonte<input name="fonteUrl" type="url" required placeholder="https://" maxLength={500}/></label>
            <label style={{gridColumn:"1 / -1"}}>Licença / condições de utilização<input name="licenca" required minLength={5} maxLength={300} placeholder="Indique as condições que permitem reutilizar os dados"/></label>
            <label style={{gridColumn:"1 / -1"}}>Notas internas<textarea name="notas" rows={3} maxLength={1000}/></label>
          </div>
          <label className="check-linha"><input type="checkbox" name="semWebsiteConfirmado" value="sim" required/> Confirmei que o negócio não tem website próprio.</label>
          <label className="check-linha"><input type="checkbox" name="fonteConfirmada" value="sim" required/> Confirmo que consultei a fonte e que a recolha e utilização destes dados é permitida.</label>
          <button className="btn">Guardar oportunidade</button>
        </form>
      </section>
      <form className="linha admin-oportunidades-filtros">
        <input name="q" defaultValue={params.q} placeholder="Pesquisar negócio, setor ou cidade…"/>
        <select name="estado" defaultValue={params.estado ?? ""}>
          <option value="">Todos os estados</option>
          {Object.entries(estados).map(([v,n])=><option key={v} value={v} disabled={v === "site_criado" || v === "cliente"}>{n}</option>)}
        </select>
        <button className="btn">Filtrar</button>
      </form>
      {error && <p className="erro">Não foi possível carregar oportunidades. Execute a migration correspondente no Supabase.</p>}
      {!error && lista.length === 0 && <div className="pcard"><p className="nota">Ainda não existem oportunidades com estes filtros.</p></div>}
      {lista.length > 0 && <div className="pcard admin-oportunidades-lista"><ul className="conta-pedidos">{lista.map((l) => (
        <li key={l.id} className="admin-oportunidade-item">
          <span>
            <b>{l.nome_negocio}</b><br/>
            <small>{l.tipo_negocio} · {l.cidade} · {estados[l.estado] ?? l.estado}</small><br/>
            <small>Fonte: <a href={l.origem_url} target="_blank" rel="noreferrer">{l.origem_nome}</a> · Entrada: {l.origem_tipo === "api" ? "Integração" : "Manual"} · Entidade: {l.natureza_entidade === "pessoa_coletiva" ? "Pessoa coletiva" : l.natureza_entidade === "pessoa_singular" ? "Pessoa singular" : "Por confirmar"}</small><br/>
            <small>{l.telefone || "Sem telefone"} · {l.email || "Sem email"} · {l.website_url ? "Website indicado" : "Sem website indicado"}</small>
            {l.site_id && sitesPorId.get(l.site_id) && <><br/><small>Site associado: <a href={`/s/${sitesPorId.get(l.site_id)!.slug}`} target="_blank" rel="noreferrer">{sitesPorId.get(l.site_id)!.nome}</a>{l.convertido_em ? ` · Cliente desde ${new Date(l.convertido_em).toLocaleDateString("pt-PT")}` : " · A aguardar pagamento"}</small></>}
            {l.estado === "aprovado" && !l.proposta_id && <form action={criarDemoDeLead} className="form admin-oportunidade-demo" style={{marginTop:10}}>
              <input type="hidden" name="id" value={l.id}/>
              <label>Modelo para a demonstração<select name="tipoSite" required defaultValue={NEGOCIOS.find((n) => n.id === l.tipo_negocio || n.nome.toLocaleLowerCase("pt-PT") === l.tipo_negocio.toLocaleLowerCase("pt-PT"))?.id ?? ""}><option value="" disabled>Escolher modelo</option>{NEGOCIOS.map((n) => <option key={n.id} value={n.id}>{n.nome}</option>)}</select></label>
              <label>Telefone a apresentar<input name="telefone" required maxLength={40} defaultValue={l.telefone || ""} placeholder="Indique um telefone confirmado"/></label>
              <button className="btn btn-sec btn-sm">Criar demonstração privada</button>
            </form>}
          </span>
          <em>{new Date(l.criado_em).toLocaleDateString("pt-PT")}
            <form action={atualizarEstadoLead} className="form admin-oportunidade-estado" style={{marginTop:8}}>
              <input type="hidden" name="id" value={l.id}/>
              <select name="estado" defaultValue={l.estado} aria-label="Estado da oportunidade">
                {Object.entries(estados).map(([v,n])=><option key={v} value={v}>{n}</option>)}
              </select>
              <button className="btn btn-sec btn-sm">Atualizar</button>
            </form>
          </em>
        </li>
      ))}</ul></div>}
    </div>
  );
}
