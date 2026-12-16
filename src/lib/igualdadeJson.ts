// Comparação estrutural de valores JSON. Objetos JSONB podem regressar com as chaves reordenadas;
 // arrays mantêm a ordem porque ela é semanticamente relevante.
export function jsonCanonico(valor: unknown): unknown {
  if (Array.isArray(valor)) return valor.map(jsonCanonico);
  if (valor !== null && typeof valor === "object") {
    const objeto = valor as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(objeto).sort().map((chave) => [chave, jsonCanonico(objeto[chave])]),
    );
  }
  return valor;
}

export function jsonIgual(a: unknown, b: unknown): boolean {
  return JSON.stringify(jsonCanonico(a)) === JSON.stringify(jsonCanonico(b));
}
