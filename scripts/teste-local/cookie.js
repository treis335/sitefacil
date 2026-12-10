// Gera o cookie de sessão da conta de teste (usado pelos testes automáticos e por quem quiser entrar à mão).
const sessao = { access_token: "teste", token_type: "bearer", expires_in: 3600, expires_at: 4102444800, refresh_token: "teste",
  user: { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "teste@sitefacil.local", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" } };
const valor = "base64-" + Buffer.from(JSON.stringify(sessao)).toString("base64url");
module.exports = { nome: "sb-localhost-auth-token", valor, paraPlaywright: (url = "http://localhost:3000") => [{ name: "sb-localhost-auth-token", value: valor, url }] };
if (require.main === module) console.log(`Nome: sb-localhost-auth-token\nValor: ${valor}`);
