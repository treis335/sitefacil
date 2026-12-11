// Campos que o administrador pode editar, com a "versão" do site (para recusar gravações feitas sobre dados já desatualizados).
import { createHash } from "crypto";
import type { Site } from "./types";

export const ROTULOS: Record<string, string> = {
  nome: "Nome", cidade: "Cidade", telefone: "Telefone", email: "Email do site", morada: "Morada", horario: "Horário",
  descricao: "Descrição", servicos: "Serviços", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", estilo: "Estilo", estado: "Estado",
};

export const valoresEditaveis = (s: Site): Record<string, string> => ({
  nome: s.nome, cidade: s.cidade, telefone: s.telefone, email: s.email ?? "", morada: s.morada ?? "", horario: s.horario ?? "",
  descricao: s.descricao ?? "", servicos: (s.servicos ?? []).join("\n"), instagram: s.instagram ?? "", facebook: s.facebook ?? "", tiktok: s.tiktok ?? "",
  estilo: s.estilo ?? "moderno", estado: s.estado,
});

export const versaoSite = (s: Site) => createHash("sha1").update(JSON.stringify(valoresEditaveis(s))).digest("hex").slice(0, 16);

export function diferencas(antes: Record<string, string>, depois: Record<string, string>) {
  return Object.keys(ROTULOS).filter((k) => (antes[k] ?? "") !== (depois[k] ?? "")).map((k) => ({ campo: k, rotulo: ROTULOS[k], antes: antes[k] ?? "", depois: depois[k] ?? "" }));
}
