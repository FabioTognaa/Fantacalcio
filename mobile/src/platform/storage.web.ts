// Solo per l'anteprima nel browser (`npm run web`): l'app usa storage.ts.
const KEY = 'calcettomanager_state_v1';

export function readSaved(): string[] {
  const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);
  return raw ? [raw] : [];
}

export function writeSaved(json: string): void {
  localStorage.setItem(KEY, json);
}

export function quarantineSaved(): void {}
