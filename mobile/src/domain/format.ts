import type { Player } from './types';

/** Data locale YYYY-MM-DD (toISOString userebbe UTC, sbagliando giorno dopo mezzanotte). */
export function toDateKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const today = () => toDateKey(new Date());

export function formatDate(key: string): string {
  const parts = key.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : key;
}

export const shortName = (p: Player) => p.nickname || p.name.split(' ')[0];

/** Voto da mostrare: "s.v." se il giocatore non è stato valutato. */
export const formatRating = (value: number) => (value ? value.toFixed(1) : 's.v.');

export function clampRating(value: number): number {
  return Math.round(Math.min(10, Math.max(1, value || 6)) * 10) / 10;
}

export const backupName = () => `pontardeto-backup-${today()}.json`;
