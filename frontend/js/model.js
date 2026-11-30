// MODEL: acesso à API REST (mesma origem) e cache das listas de apoio.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(method, path, body) {
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Não foi possível conectar à API. Verifique se o servidor está em execução.', 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error ?? `Erro ${res.status}`, res.status);
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  del: (path) => request('DELETE', path),
};

// listas usadas em selects e para traduzir UUID em nome
const cache = new Map();
export function listCached(path) {
  if (!cache.has(path)) {
    cache.set(path, api.get(path).catch((error) => { cache.delete(path); throw error; }));
  }
  return cache.get(path);
}
export const clearCache = () => cache.clear();

/** Resolve UUID -> registro/nome a partir das listas já carregadas. */
export function makeLookup(lists) {
  const find = (ref, id) => (lists[ref] ?? []).find((row) => row.id === id);
  return { find, name: (ref, id) => find(ref, id)?.nome ?? '—', list: (ref) => lists[ref] ?? [] };
}
export async function loadLookup(refs) {
  const entries = await Promise.all(refs.map(async (ref) => [ref, await listCached(`/${ref}`)]));
  return makeLookup(Object.fromEntries(entries));
}
