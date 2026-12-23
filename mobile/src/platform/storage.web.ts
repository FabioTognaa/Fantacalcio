// IndexedDB: nessun limite di 5 MB come localStorage, e ogni scrittura riesce per intero o per nulla.
const DB = 'pontardeto';
const STORE = 'dati';
const MAIN = 'attuale';
const COPY = 'prima-del-ripristino';

const cache = new Map<string, string>();
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(DB);

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function attempt<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode, { durability: 'strict' });
      const request = run(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = tx.onerror = () => reject(tx.error ?? request.error);
    });
  } finally {
    db.close();
  }
}

/** iOS a volte chiude il database mentre l'app è in background: si riapre e si riprova una volta. */
const transact = <T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) =>
  attempt(mode, run).catch(() => attempt(mode, run));

async function fetchKey(key: string) {
  const value: unknown = await transact('readonly', (s) => s.get(key));
  if (typeof value === 'string') cache.set(key, value);
}

// Le scritture vanno in fila: l'ultima chiesta è sempre l'ultima su disco.
let queue: Promise<unknown> = Promise.resolve();
function put(key: string, value: string): Promise<void> {
  const write = queue
    .catch(() => {})
    .then(() => transact('readwrite', (s) => s.put(value, key)))
    .then(() => void cache.set(key, value));
  queue = write;
  return write;
}

/** Il browser legge in modo asincrono: l'app parte quando questa promessa è risolta. */
export const pending: Promise<void> | null = (async () => {
  await fetchKey(MAIN);
  await fetchKey(COPY);
  // Chiede al browser di non cancellare i dati quando lo spazio scarseggia.
  navigator.storage?.persist?.().catch(() => {});
})();

export const readSaved = (): string[] => [cache.get(MAIN)].filter((v) => v !== undefined);

export async function writeSaved(json: string): Promise<void> {
  await put(MAIN, json);
  channel?.postMessage(null);
}

/** Mette da parte dati illeggibili invece di sovrascriverli. */
export function quarantineSaved(): void {
  const broken = cache.get(MAIN);
  if (broken) put(`rotto-${Date.now()}`, broken).catch(() => {});
}

export const readCopy = (): string | null => cache.get(COPY) ?? null;
export const writeCopy = (json: string): void | Promise<void> => put(COPY, json);

/** Avvisa quando un'altra scheda del browser ha salvato, per non sovrascriverla con dati vecchi. */
export function onExternalSave(listener: () => void): void {
  channel?.addEventListener('message', () => {
    fetchKey(MAIN)
      .then(listener)
      .catch(() => {});
  });
}
