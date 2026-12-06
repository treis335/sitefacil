// Converte "@nome", "facebook.com/nome" ou um link completo no endereço da rede social.
export const redeUrl = (r: "instagram" | "facebook" | "tiktok", v?: string) => {
  const t = (v ?? "").trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t)) return t;
  const h = t.replace(/^@/, "").replace(/^(www\.)?(instagram|facebook|tiktok)\.com\/@?/i, "");
  return r === "tiktok" ? `https://www.tiktok.com/@${h}` : `https://www.${r}.com/${h}`;
};
