import { NextResponse } from "next/server";
import { utilizador, origemValida } from "@/lib/auth";
import { permitirPedido } from "@/lib/rateLimit";
import {
  fornecedorDominios,
  fornecedorDominiosConfigurado,
} from "@/lib/dominios/openprovider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TLD_PERMITIDOS = new Set(["pt", "com"]);

export async function POST(req: Request) {
  if (!origemValida(req)) {
    return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  }

  const utilizadorAtual = await utilizador();
  if (!utilizadorAtual) {
    return NextResponse.json({ erro: "Entre na sua conta para pesquisar domínios." }, { status: 401 });
  }

  try {
    if (!(await permitirPedido(req, "domains:availability", 12, 60))) {
      return NextResponse.json({ erro: "Demasiadas pesquisas. Aguarde um minuto." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 });
  }

  if (!fornecedorDominiosConfigurado()) {
    return NextResponse.json({
      erro: "A pesquisa de domínios está a ser preparada.",
      emPreparacao: true,
    }, { status: 503 });
  }

  const body = await req.json().catch(() => null) as { nome?: unknown } | null;
  const nome = typeof body?.nome === "string"
    ? body.nome.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\.$/, "")
    : "";

  if (!nome || nome.length > 63 || !/^[a-z0-9-]+$/.test(nome) || nome.startsWith("-") || nome.endsWith("-")) {
    return NextResponse.json({ erro: "Introduza um nome válido, sem espaços ou símbolos." }, { status: 400 });
  }

  try {
    const dominiosDiretos = [...TLD_PERMITIDOS].map((tld) => `${nome}.${tld}`);
    const diretos = new Set(dominiosDiretos);
    let sugeridos: string[] = [];

    try {
      sugeridos = await fornecedorDominios.sugerirDominios(nome);
    } catch (erroSugestoes) {
      // As sugestões são complementares. Se o serviço falhar, a pesquisa exata continua.
      console.warn(
        "[dominios] sugestões indisponíveis:",
        erroSugestoes instanceof Error ? erroSugestoes.message : "erro desconhecido",
      );
    }

    const candidatos = [...new Set([...dominiosDiretos, ...sugeridos])]
      .filter((dominio) => {
        const partes = dominio.split(".");
        return (
          partes.length === 2 &&
          TLD_PERMITIDOS.has(partes[1]) &&
          partes[0].length >= 2 &&
          partes[0].length <= 63 &&
          /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(partes[0])
        );
      })
      .slice(0, 6);

    const resultados = await fornecedorDominios.verificarDisponibilidade(candidatos);
    const apresentados = resultados.map((resultado) =>
      diretos.has(resultado.dominio)
        ? resultado
        : { ...resultado, sugerido: true },
    );
    apresentados.sort((a, b) => Number(diretos.has(b.dominio)) - Number(diretos.has(a.dominio)));

    return NextResponse.json({ resultados: apresentados });
  } catch (erro) {
    console.error("[dominios] erro na pesquisa:", erro instanceof Error ? erro.message : "erro desconhecido");
    return NextResponse.json({ erro: "Não foi possível pesquisar agora. Tente novamente." }, { status: 502 });
  }
}
