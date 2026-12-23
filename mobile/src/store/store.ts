import { useSyncExternalStore } from 'react';
import { AppState as NativeAppState } from 'react-native';

import { isRealChange, parseBackupInfo, type BackupInfo } from '@/domain/backup';
import { createDefaultState, parseState } from '@/domain/state';
import type { AppState } from '@/domain/types';
import {
  onExternalSave,
  pending,
  quarantineSaved,
  readCopy,
  readSaved,
  writeCopy,
  writeSaved,
} from '@/platform/storage';

import { toast } from './toast';

const SAVE_DELAY = 300;

type Info = BackupInfo & {
  /** Le modifiche risalgono a prima di quest'apertura dell'app. */
  stale: boolean;
  /** L'ultimo salvataggio non è riuscito: i dati sono solo in memoria. */
  failed: boolean;
};

let state = createDefaultState();
let info: Info = { at: null, changes: 0, stale: false, failed: false };
let loading: true | false | 'errore' = true;
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const notifyAll = () => listeners.forEach((notify) => notify());

const setInfo = (next: BackupInfo) => {
  info = { ...next, stale: next.changes > 0, failed: false };
};

function load() {
  const saved = readSaved();
  loading = false;
  for (const json of saved) {
    const parsed = parseState(json);
    if (!parsed) continue;
    state = parsed;
    setInfo(parseBackupInfo(json));
    return;
  }
  if (saved.length) {
    quarantineSaved();
    toast('Dati illeggibili: importa l’ultimo backup dalla scheda Rosa');
  }
}

if (pending) {
  pending
    .then(load)
    .catch(() => {
      // Mai partire vuoti dopo un errore di lettura: si sovrascriverebbero dati buoni.
      loading = 'errore';
    })
    .then(notifyAll);
} else load();

async function flush() {
  if (!timer) return;
  clearTimeout(timer);
  timer = null;
  let failed = false;
  try {
    const { at, changes } = info;
    await writeSaved(JSON.stringify({ ...state, backup: { at, changes } }));
  } catch {
    if (!info.failed) toast('Salvataggio non riuscito: controlla lo spazio libero');
    failed = true;
  }
  if (failed !== info.failed) {
    info = { ...info, failed };
    notifyAll();
  }
}

function changed() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(flush, SAVE_DELAY);
  notifyAll();
}

// Il sistema può chiudere l'app in background: si scrive subito.
NativeAppState.addEventListener('change', (next) => {
  if (next !== 'active') return void flush();
  if (info.changes && !info.stale) {
    info = { ...info, stale: true };
    notifyAll();
  }
});

onExternalSave(() => {
  if (timer) return;
  load();
  notifyAll();
});

export const getState = () => state;

/** Applica una funzione di `domain/actions` e pianifica il salvataggio. */
export function update(change: (s: AppState) => AppState): void {
  const next = change(state);
  if (next === state) return;
  if (isRealChange(state, next)) info = { ...info, changes: info.changes + 1 };
  state = next;
  changed();
}

export function markBackedUp(): void {
  setInfo({ at: new Date().toISOString(), changes: 0 });
  changed();
}

/** Sostituisce tutti i dati, dopo aver messo da parte quelli attuali. */
export async function restore(next: AppState): Promise<void> {
  await writeCopy(JSON.stringify(state));
  update(() => next);
}

/** Dati di prima dell'ultimo ripristino, se ci sono. */
export function previousState(): AppState | null {
  const copy = readCopy();
  return copy ? parseState(copy) : null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const getInfo = () => info;
const getLoading = () => loading;
export const useAppState = () => useSyncExternalStore(subscribe, getState, getState);
export const useBackupInfo = () => useSyncExternalStore(subscribe, getInfo, getInfo);
export const useLoading = () => useSyncExternalStore(subscribe, getLoading, getLoading);
