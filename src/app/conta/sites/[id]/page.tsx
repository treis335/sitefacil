/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import SiteView from "@/components/SiteView";
import PedidoForm from "@/components/PedidoForm";
import CopiarLink from "@/components/CopiarLink";
import { utilizador } from "@/lib/auth";
import { carregarConta, estadoSite, estadoDominio, dataLonga, dataCurta, eur, metodoDe, ESTADO_PEDIDO } from "@/lib/conta";
import { getTipo, ESTILOS } from "@/lib/negocios";
import { limparTextos } from "@/lib/textos";
import { limparImagens } from "@/lib/imagens";
import BotaoPagar from "@/components/BotaoPagar";
import DadosTitularDominioForm from "@/components/DadosTitularDominioForm";
import { fornecedorDominiosSandboxConfigurado } from "@/lib/dominios/openprovider";
import { dadosTitularCifragemConfigurada } from "@/lib/dominios/dadosTitular";
import { operacoesCustomerConfiguradas } from "@/lib/dominios/customerOperationStorage";
import { PRECO, DIAS_TOLERANCIA, siteUrl } from "@/lib/config";

export default async function SiteDetalhe({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pagamento?: string }> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const u = await utilizador();
  if (!u) redirect("/entrar");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { sites, compras, pedidos, erroSites, erroCompras, erroPedidos, erroContratos } = await carregarConta(u.sb);
  if (erroSites) return <div className="pcard"><p role="alert">Não foi possível carregar este site. Atualize a página dentro de momentos.</p><Link className="btn btn-sm" href="/conta/sites">Voltar aos meus sites</Link></div>;
  const s = sites.find((x) => x.id === id);
  if (!s) notFound();
  const e = estadoSite(s.renovaEm, s.estado);
  const { data: tx } = await u.sb.from("sites").select("textos").eq("id", s.id).maybeSingle();
  const { data: im } = await u.sb.from("sites").select("imagens").eq("id", s.id).maybeSingle();
  const d = { ...s.dados, textos: limparTextos(tx?.textos), imagens: limparImagens(im?.imagens, s.id) };
  const minhasCompras = compras.filter((c: any) => c.site_id === s.id);
  const meusPedidos = pedidos.filter((p: any) => p.site_id === s.id);
  const compraInicialPendente = minhasCompras.find((compra: any) => compra.tipo === "site" && ["pendente", "falhado"].includes(compra.estado));
  const precoInicialCent = Number.isSafeInteger(compraInicialPendente?.valor_cent)
    ? compraInicialPendente.valor_cent
    : s.contrato?.precoPrimeiroAnoTotalCent ?? null;
  const precoRenovacaoCent = s.contrato?.precoRenovacaoTotalCent ?? null;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const rel = siteUrl(s.slug);
  const endereco = rel.startsWith("http") || !host ? rel : `${h.get("x-forwarded-proto") ?? "https"}://${host}${rel}`;
  const redes = [["Instagram", d.instagram], ["Facebook", d.facebook], ["TikTok", d.tiktok]].filter(([, v]) => v);
  const titularSandboxDisponivel = fornecedorDominiosSandboxConfigurado()
    && dadosTitularCifragemConfigurada()
    && await operacoesCustomerConfiguradas();

  return (
    <>
      <p className="pvoltar"><Link href="/conta/sites">← Os meus sites</Link></p>
      <div className="pdet">
        <div className="pdet-prev">
          <div className="mini mini-grande" aria-hidden><div className="mini-in"><SiteView data={d} demo mini /></div></div>
          {e.pendente
            ? <div className="linha">{precoInicialCent !== null && !erroContratos ? <BotaoPagar siteId={s.id} modo="pagar" rotulo={`Pagar ${eur(precoInicialCent)}`} pequeno={false} /> : <p className="nota" role="status">Estamos a confirmar o preço desta compra. O pagamento só ficará disponível quando o valor estiver confirmado.</p>}<Link className="btn btn-sm btn-sec" href={`/conta/sites/${s.id}/editar`}>Personalizar site</Link></div>
            : <div className="linha"><a className="btn btn-sm" href={endereco}>Abrir o site</a><Link className="btn btn-sm btn-sec" href={`/conta/sites/${s.id}/editar`}>Personalizar site</Link><CopiarLink caminho={endereco} /></div>}
        </div>
        <div className="pdet-info">
          <div className="psite-topo"><h2>{d.nome}</h2><span className={`conta-badge ${e.tom}`}>{e.rotulo}</span></div>
          <p className="nota">{getTipo(d.tipo)?.nome ?? d.tipo} · {d.cidade} · estilo {ESTILOS.find((x) => x.id === d.estilo)?.nome ?? "Moderno"}</p>
          <dl className="conta-dados">
            <div><dt>Endereço</dt><dd>{e.pendente ? <>{endereco} <small>(fica online depois do pagamento)</small></> : <a href={endereco}>{endereco}</a>}</dd></div>
            {!e.pendente && <div><dt>{e.expirado ? "Expirou em" : "Alojamento pago até"}</dt><dd>{dataLonga(s.renovaEm)}</dd></div>}
            <div><dt>Comprado em</dt><dd>{dataLonga(s.comprado)}</dd></div>
          </dl>
          {query.pagamento === "cancelado" && <p className="nota" role="status">O pagamento foi cancelado. Não foi cobrado nada.</p>}
          {erroContratos && <p className="nota" role="alert">Não foi possível confirmar os preços guardados para este site. As opções de pagamento ficam temporariamente indisponíveis para evitar valores incorretos.</p>}
          {e.pendente
            ? <p className="nota">Este site ainda não está pago, por isso ainda não está online. O preço apresentado corresponde à compra guardada no servidor; os seus dados ficam guardados durante 48 horas.</p>
            : <>
                {precoRenovacaoCent !== null && !erroContratos
                  ? <p className="nota">Renovação: {eur(precoRenovacaoCent)} por 12 meses, num pagamento único (não é uma subscrição). Este valor fica associado ao contrato deste site. Se não renovar, o site deixa de estar online.</p>
                  : <p className="nota" role="alert">O preço de renovação deste contrato ainda não está disponível. O pagamento ficará bloqueado até conseguirmos confirmar o valor guardado.</p>}
                {e.expirado && <p className="nota" role="status">{Date.now() > new Date(s.renovaEm).getTime() + DIAS_TOLERANCIA * 86400000 ? "O site já não está visível ao público. Renove para o voltar a pôr online." : `O alojamento terminou. O site continua online até ${dataLonga(new Date(new Date(s.renovaEm).getTime() + DIAS_TOLERANCIA * 86400000).toISOString())}.`}</p>}
                <div className="linha">{precoRenovacaoCent !== null && !erroContratos && <BotaoPagar siteId={s.id} modo="renovar" rotulo={`Renovar (${eur(precoRenovacaoCent)})`} secundario={!e.brevemente && !e.expirado} />}</div>
              </>}
        </div>
      </div>
      <section className="pcard dominio-site">
        <div className="dominio-site-cab">
          <div>
            <p className="dom-etiqueta">Endereço do seu negócio</p>
            <h3>Domínio próprio</h3>
            <p className="nota">Consulte aqui os domínios associados a este site.</p>
          </div>
          <Link className="btn btn-sm btn-sec" href={`/conta/dominios?siteId=${encodeURIComponent(s.id)}`}>Pesquisar domínio</Link>
        </div>
        {s.dominios.length === 0 ? (
          <div className="dominio-site-vazio">
            <div className="dominio-site-icone" aria-hidden>www</div>
            <div>
              <strong>Este site ainda não tem um domínio próprio.</strong>
              <p className="nota">Pode continuar a utilizar o endereço SiteFácil. A compra e ligação automática de domínios serão disponibilizadas depois de concluirmos os testes com o fornecedor.</p>
            </div>
          </div>
        ) : (
          <div className="dominio-site-lista">
            {s.dominios.map((dominio) => {
              const estado = dominio.estado;
              const { rotulo, tom } = estadoDominio(estado);
              return (
                <div className="dominio-site-item" key={dominio.id}>
                  <div className="dominio-site-nome">
                    <strong>{dominio.dominio}</strong>
                    <span className={`conta-badge ${tom}`}><i className="pdot" />{rotulo}</span>
                  </div>
                  {estado === "validacao_pendente" && (
                    <p className="nota" role="status">
                      Estamos a confirmar que o domínio fica registado em seu nome. Se receber um pedido de confirmação no email indicado, basta seguir as instruções. Assim que estiver confirmado, tratamos automaticamente da ligação ao site e da ligação segura.
                    </p>
                  )}
                  <dl className="dominio-site-dados">
                    {dominio.expiraEm && <div><dt>Válido até</dt><dd>{dataLonga(dominio.expiraEm)}</dd></div>}
                    <div><dt>Renovação automática</dt><dd>{dominio.renovaAutomaticamente ? "Ativada" : "Desativada"}</dd></div>
                  </dl>
                  {estado === "a_registar" && !dominio.titularConfirmado && titularSandboxDisponivel && (
                    <DadosTitularDominioForm dominioId={dominio.id} dominio={dominio.dominio} />
                  )}
                  {estado === "a_registar" && !dominio.titularConfirmado && !titularSandboxDisponivel && (
                    <p className="nota">A preparação automática do titular ficará disponível assim que a ligação segura ao fornecedor estiver configurada.</p>
                  )}
                  {estado === "a_registar" && dominio.titularConfirmado && (
                    <p className="nota" role="status">Titular confirmado no fornecedor de testes. O domínio ainda não foi registado nem comprado.</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
      <div className="pgrid pgrid2">
        <section className="pcard">
          <h3>O que está no site</h3>
          <dl className="conta-dados">
            <div><dt>Telefone</dt><dd>{d.telefone}</dd></div>
            {d.email && <div><dt>Email do site</dt><dd>{d.email}</dd></div>}
            {d.morada && <div><dt>Morada</dt><dd>{d.morada}</dd></div>}
            {d.horario && <div><dt>Horário</dt><dd>{d.horario}</dd></div>}
            {redes.length > 0 && <div><dt>Redes sociais</dt><dd>{redes.map(([n, v]) => `${n}: ${v}`).join(" · ")}</dd></div>}
          </dl>
          {d.servicos.length > 0 && <><p className="pmini">Serviços</p><ul className="pchips">{d.servicos.map((x) => (<li key={x}>{x}</li>))}</ul></>}
          <p className="nota">Pode personalizar o site diretamente: contactos, serviços, fotografias, cores e textos. As alterações ficam guardadas quando carregar em Guardar.</p>
          <PedidoForm siteId={s.id} />
        </section>
        <section className="pcard">
          <h3>Pedidos de alteração</h3>
          {erroPedidos ? <p className="nota" role="alert">Não foi possível carregar os pedidos deste site. Atualize a página dentro de momentos.</p> : meusPedidos.length === 0 ? <p className="nota">Ainda não pediu nenhuma alteração a este site.</p> : (
            <ul className="conta-pedidos">
              {meusPedidos.map((p: any) => (<li key={p.id}><span>{p.texto}</span><em>{ESTADO_PEDIDO[p.estado] ?? p.estado} · {dataCurta(p.criado_em)}</em>{p.resposta && <span className="presposta">Resposta: {p.resposta}</span>}</li>))}
            </ul>
          )}
          <h3 style={{ marginTop: 22 }}>Compras deste site</h3>
          {erroCompras ? <p className="nota" role="alert">Não foi possível carregar as compras deste site. Atualize a página dentro de momentos.</p> : minhasCompras.length === 0 ? <p className="nota">Sem compras registadas.</p> : (
            <ul className="conta-pedidos">
              {minhasCompras.map((c: any) => (<li key={c.id}><span>{c.descricao}</span><em>{eur(c.valor_cent)} · {metodoDe(c)} · {dataCurta(c.criado_em)}</em></li>))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
