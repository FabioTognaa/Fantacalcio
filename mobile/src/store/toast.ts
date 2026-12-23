import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

let message: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: string | null) {
  message = next;
  listeners.forEach((notify) => notify());
}

export function toast(text: string) {
  clearTimeout(timer);
  set(text);
  AccessibilityInfo.announceForAccessibility(text);
  timer = setTimeout(() => set(null), 2200);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const get = () => message;
export const useToast = () => useSyncExternalStore(subscribe, get, get);
