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

/** Data e ora locali di un momento ISO: "26/12/2026 09:05". */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${formatDate(toDateKey(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Soprannome o nome; se in rosa c'è un omonimo aggiunge l'iniziale del cognome: "Luca F.". */
export function shortName(p: Player, roster: Player[]): string {
  const base = (x: Player) => x.nickname || x.name.split(' ')[0];
  const surname = p.name.split(' ').slice(1).join(' ');
  const twin = roster.some((x) => x.id !== p.id && base(x) === base(p));
  return twin && surname ? `${base(p)} ${surname[0]}.` : base(p);
}

/** Voto da mostrare: "s.v." se il giocatore non è stato valutato. */
export const formatRating = (value: number) => (value ? value.toFixed(1) : 's.v.');

/** Gol e assist: da 0 a 99. */
export const clampCount = (value: number) => Math.min(99, Math.max(0, value));

/** Voto scritto a mano: "7,5" e "75" valgono 7.5. `null` se non è un numero. */
export function parseRating(text: string): number | null {
  const n = parseFloat(text.replace(',', '.'));
  if (Number.isNaN(n)) return null;
  return n ? clampRating(n > 10 && n < 100 ? n / 10 : n) : 0;
}

export function clampRating(value: number): number {
  return Math.round(Math.min(10, Math.max(1, value)) * 10) / 10;
}

export const backupName = () => `pontardeto-backup-${today()}.json`;

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
