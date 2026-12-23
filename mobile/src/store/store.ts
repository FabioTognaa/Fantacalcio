import { useSyncExternalStore } from 'react';
import { AppState as NativeAppState } from 'react-native';

import { createDefaultState, parseState } from '@/domain/state';
import type { AppState } from '@/domain/types';
import { quarantineSaved, readSaved, writeSaved } from '@/platform/storage';

import { toast } from './toast';

const SAVE_DELAY = 300;

function load(): AppState {
  const saved = readSaved();
  for (const json of saved) {
    const parsed = parseState(json);
    if (parsed) return parsed;
  }
  if (saved.length) quarantineSaved();
  return createDefaultState();
}

let state = load();
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function flush() {
  if (!timer) return;
  clearTimeout(timer);
  timer = null;
  try {
    writeSaved(JSON.stringify(state));
  } catch {
    toast('Salvataggio non riuscito: controlla lo spazio libero');
  }
}

// Il sistema può chiudere l'app in background: si scrive subito.
NativeAppState.addEventListener('change', (next) => {
  if (next !== 'active') flush();
});

export const getState = () => state;

/** Applica una funzione di `domain/actions` e pianifica il salvataggio. */
export function update(change: (s: AppState) => AppState): void {
  const next = change(state);
  if (next === state) return;
  state = next;
  if (timer) clearTimeout(timer);
  timer = setTimeout(flush, SAVE_DELAY);
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useAppState = () => useSyncExternalStore(subscribe, getState, getState);
