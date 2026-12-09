// Guarda no navegador (IndexedDB) as fotos escolhidas antes de comprar, para não se perderem ao entrar na conta.
// Tudo em melhor esforço: se o navegador não deixar (ex.: separador privado), a compra continua sem fotos guardadas.
const BD = "sf_rascunho", LOJA = "imagens";

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, falha) => {
    const p = indexedDB.open(BD, 1);
    p.onupgradeneeded = () => { p.result.createObjectStore(LOJA); };
    p.onsuccess = () => ok(p.result);
    p.onerror = () => falha(p.error);
  });
}

export async function guardarRascunho(chave: string, valor: unknown | null): Promise<void> {
  try {
    const bd = await abrir();
    await new Promise<void>((ok, falha) => {
      const t = bd.transaction(LOJA, "readwrite");
      if (valor === null) t.objectStore(LOJA).delete(chave); else t.objectStore(LOJA).put(valor, chave);
      t.oncomplete = () => ok();
      t.onerror = () => falha(t.error);
    });
    bd.close();
  } catch {}
}

export async function lerRascunho<T>(chave: string): Promise<T | null> {
  try {
    const bd = await abrir();
    const r = await new Promise<T | null>((ok, falha) => {
      const q = bd.transaction(LOJA, "readonly").objectStore(LOJA).get(chave);
      q.onsuccess = () => ok((q.result as T) ?? null);
      q.onerror = () => falha(q.error);
    });
    bd.close();
    return r;
  } catch { return null; }
}
