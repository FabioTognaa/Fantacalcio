import { formatDate, toDateKey } from './format';
import type { AppState } from './types';

/** Stato del backup, salvato accanto ai dati ma escluso dal file esportato. */
export type BackupInfo = {
  /** Data ISO dell'ultimo backup. */
  at: string | null;
  /** Modifiche fatte da allora. */
  changes: number;
};

export function parseBackupInfo(json: string): BackupInfo {
  try {
    const { at, changes } = JSON.parse(json).backup ?? {};
    return {
      at: typeof at === 'string' && !Number.isNaN(Date.parse(at)) ? at : null,
      changes: Math.max(0, Math.trunc(Number(changes)) || 0),
    };
  } catch {
    return { at: null, changes: 0 };
  }
}

/** Cambiare solo la partita mostrata non è una modifica da mettere al sicuro. */
export const isRealChange = (a: AppState, b: AppState): boolean =>
  a.players !== b.players ||
  a.matches !== b.matches ||
  a.snapshots !== b.snapshots ||
  a.savedDays !== b.savedDays ||
  a.seasonLabel !== b.seasonLabel;

export function backupStatus({ at, changes }: BackupInfo): string {
  const last = at ? `ultimo backup ${formatDate(toDateKey(new Date(at)))}` : 'nessun backup ancora';
  if (!changes) return at ? `Tutto al sicuro: ${last}.` : 'Nessun backup ancora.';
  const count = changes === 1 ? '1 modifica' : `${changes} modifiche`;
  return `${count} da mettere al sicuro (${last}).`;
}
