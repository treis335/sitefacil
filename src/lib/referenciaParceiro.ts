export function codigoParceiroValido(valor: unknown): valor is string {
  return typeof valor === "string" && /^[a-z0-9-]{2,30}$/.test(valor);
}
