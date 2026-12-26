import { slotsFor } from './formations';
import { clampCount, today } from './format';
import type { AppState, Match, Player, Rating, SavedDay, Status } from './types';

export const NEW_RATING: Rating = {
  rating: 0,
  goals: 0,
  assists: 0,
  card: 'none',
  status: 'Titolare',
};

const newId = (prefix: string) =>
  `${prefix}_${Date.now()}${Math.random().toString(36).slice(2, 6)}`;

export const activeMatch = (s: AppState): Match | null =>
  s.matches.find((m) => m.id === s.activeMatchId) ?? s.matches[0] ?? null;

function updateActive(s: AppState, change: (m: Match) => Match): AppState {
  const current = activeMatch(s);
  if (!current) return s;
  return { ...s, matches: s.matches.map((m) => (m === current ? change(m) : m)) };
}

/** Chi non ha giocato non può essere il migliore in campo. */
const withoutMvp = (m: Match, playerId: string) => ({
  mvpId: m.mvpId === playerId ? null : m.mvpId,
});

function withStatus(m: Match, playerId: string, status: Status): Match['ratings'] {
  const existing = m.ratings[playerId];
  if (!existing && status === 'Panchina') return m.ratings;
  return { ...m.ratings, [playerId]: { ...(existing ?? NEW_RATING), status } };
}

/** Id dei giocatori davvero visibili in campo con il modulo corrente. */
export function onPitchIds(m: Match): Set<string> {
  return new Set(slotsFor(m.formation).flatMap(({ slot }) => m.lineup[slot] ?? []));
}

export const selectMatch = (s: AppState, id: string): AppState => ({ ...s, activeMatchId: id });

export const adjustScore = (
  s: AppState,
  field: 'goalsFor' | 'goalsAgainst',
  delta: number,
): AppState => updateActive(s, (m) => ({ ...m, [field]: clampCount(m[field] + delta) }));

/**
 * Cambia modulo senza perdere titolari: chi ha uno slot che esiste anche nel nuovo
 * modulo resta lì, gli altri passano a uno slot libero (prima dello stesso ruolo),
 * chi avanza va in panchina.
 */
export function changeFormation(s: AppState, formation: string): AppState {
  return updateActive(s, (m) => {
    const slots = slotsFor(formation);
    const lineup: Match['lineup'] = {};
    for (const { slot } of slots) if (m.lineup[slot]) lineup[slot] = m.lineup[slot];

    let waiting = slotsFor(m.formation).filter(({ slot }) => m.lineup[slot] && !lineup[slot]);
    for (const sameRole of [true, false]) {
      waiting = waiting.filter((from) => {
        const free = slots.find((t) => !lineup[t.slot] && (!sameRole || t.role === from.role));
        if (free) lineup[free.slot] = m.lineup[from.slot];
        return !free;
      });
    }

    const next = { ...m, formation, lineup };
    for (const { slot } of waiting) {
      next.ratings = withStatus(next, m.lineup[slot], 'Panchina');
      Object.assign(next, withoutMvp(next, m.lineup[slot]));
    }
    return next;
  });
}

/** Quanti titolari finirebbero in panchina passando a `formation`. */
export function benchedBy(m: Match, formation: string): number {
  return Math.max(0, onPitchIds(m).size - slotsFor(formation).length);
}

/** Partita più recente, diversa da quella aperta, da cui si può riprendere la formazione. */
export const lineupSource = (s: AppState): Match | null => {
  const current = activeMatch(s);
  if (!current || onPitchIds(current).size) return null;
  const others = s.matches.filter((m) => m !== current && onPitchIds(m).size > 0);
  return others.find((m) => m.date <= current.date) ?? others[0] ?? null;
};

/** Riprende modulo e titolari di un'altra partita; voti ed eventi restano vuoti. */
export const copyLineup = (s: AppState, from: Match): AppState =>
  updateActive(s, (m) => {
    const lineup = Object.fromEntries(
      slotsFor(from.formation).flatMap(({ slot }) =>
        from.lineup[slot] ? [[slot, from.lineup[slot]]] : [],
      ),
    );
    const next = { ...m, formation: from.formation, lineup };
    for (const id of Object.values(lineup)) next.ratings = withStatus(next, id, 'Titolare');
    return next;
  });

export const assignPlayer = (s: AppState, slot: string, playerId: string): AppState =>
  updateActive(s, (m) => ({
    ...m,
    lineup: { ...m.lineup, [slot]: playerId },
    ratings: withStatus(m, playerId, 'Titolare'),
  }));

export const removeFromSlot = (s: AppState, slot: string): AppState =>
  updateActive(s, (m) => {
    const { [slot]: playerId, ...lineup } = m.lineup;
    return playerId
      ? { ...m, lineup, ...withoutMvp(m, playerId), ratings: withStatus(m, playerId, 'Panchina') }
      : m;
  });

/** Mette `playerId` nello slot; se era già in campo i due si scambiano di posto. */
export const swapInSlot = (s: AppState, slot: string, playerId: string): AppState =>
  updateActive(s, (m) => {
    const previous = m.lineup[slot];
    const otherSlot = slotsFor(m.formation).find((x) => m.lineup[x.slot] === playerId)?.slot;
    const lineup = { ...m.lineup, [slot]: playerId };
    const next = { ...m, lineup, ratings: withStatus(m, playerId, 'Titolare') };
    if (!previous || previous === playerId) return next;
    if (otherSlot) lineup[otherSlot] = previous;
    else {
      next.ratings = withStatus(next, previous, 'Panchina');
      Object.assign(next, withoutMvp(next, previous));
    }
    return next;
  });

export const saveRating = (
  s: AppState,
  playerId: string,
  rating: Rating,
  flags: { mvp: boolean; captain: boolean },
): AppState =>
  updateActive(s, (m) => {
    const holder = (current: string | null, on: boolean) =>
      on ? playerId : current === playerId ? null : current;
    return {
      ...m,
      ratings: { ...m.ratings, [playerId]: rating },
      mvpId: holder(m.mvpId, flags.mvp && rating.status !== 'Panchina'),
      captainId: holder(m.captainId, flags.captain),
    };
  });

export type MatchData = Pick<
  Match,
  'date' | 'opponent' | 'formation' | 'goalsFor' | 'goalsAgainst'
>;

const byDate = (matches: Match[]) => [...matches].sort((a, b) => b.date.localeCompare(a.date));

export function createMatch(s: AppState, data: MatchData): AppState {
  // Il capitano resta quello dell'ultima partita, se è ancora in rosa.
  const last = s.matches[0] ?? s.snapshots[0]?.matches[0];
  const captain = last ? last.captainId : 'p6';
  const match: Match = {
    ...data,
    id: newId('m'),
    lineup: {},
    ratings: {},
    mvpId: null,
    captainId: s.players.some((p) => p.id === captain) ? captain : null,
  };
  return { ...s, matches: byDate([match, ...s.matches]), activeMatchId: match.id };
}

export const editMatch = (
  s: AppState,
  id: string,
  data: Pick<Match, 'date' | 'opponent'>,
): AppState => ({
  ...s,
  matches: byDate(s.matches.map((m) => (m.id === id ? { ...m, ...data } : m))),
});

export function deleteMatch(s: AppState, id: string): AppState {
  const matches = s.matches.filter((m) => m.id !== id);
  const activeMatchId = s.activeMatchId === id ? (matches[0]?.id ?? null) : s.activeMatchId;
  return { ...s, matches, activeMatchId };
}

/** Gol segnati dai singoli: possono essere meno del risultato (autogol), mai di più. */
export const assignedGoals = (m: Match): number =>
  Object.values(m.ratings).reduce((n, r) => (r.status === 'Panchina' ? n : n + r.goals), 0);

/** Primo numero di maglia libero. */
export function freeNumber(players: Player[]): number {
  const used = new Set(players.map((p) => p.number));
  let n = 1;
  while (used.has(n) && n < 99) n++;
  return n;
}

export function savePlayer(s: AppState, data: Omit<Player, 'id'>, id?: string): AppState {
  if (!id) return { ...s, players: [...s.players, { ...data, id: newId('p') }] };
  return { ...s, players: s.players.map((p) => (p.id === id ? { ...p, ...data } : p)) };
}

export const deletePlayer = (s: AppState, id: string): AppState => ({
  ...s,
  players: s.players.filter((p) => p.id !== id),
  matches: s.matches.map((m) => ({
    ...m,
    lineup: Object.fromEntries(Object.entries(m.lineup).filter(([, pid]) => pid !== id)),
    ratings: Object.fromEntries(Object.entries(m.ratings).filter(([pid]) => pid !== id)),
    mvpId: m.mvpId === id ? null : m.mvpId,
    captainId: m.captainId === id ? null : m.captainId,
  })),
});

/** "Stagione 2026/27" -> "Stagione 2027/28"; altri nomi restano invariati. */
export const nextSeason = (label: string): string =>
  label.replace(/(\d{4})\/(\d{2})\b/, (_, from) => {
    const year = Number(from) + 1;
    return `${year}/${String((year + 1) % 100).padStart(2, '0')}`;
  });

export function archiveSeason(s: AppState, label: string, reset: boolean): AppState {
  const { players, matches } = s;
  const snapshot = { id: newId('snap'), label, savedAt: today(), players, matches };
  return {
    ...s,
    snapshots: [snapshot, ...s.snapshots],
    ...(reset
      ? { matches: [], activeMatchId: null, savedDays: [], seasonLabel: nextSeason(label) }
      : {}),
  };
}

/** Salva una copia della giornata aperta; sostituisce quella salvata in precedenza. */
export function saveDay(s: AppState, now: string = new Date().toISOString()): AppState {
  const current = activeMatch(s);
  if (!current) return s;
  const day: SavedDay = { matchId: current.id, savedAt: now, match: current };
  return {
    ...s,
    savedDays: [day, ...s.savedDays.filter((d) => d.matchId !== current.id)],
  };
}

/** Riporta la giornata alla copia salvata, anche se nel frattempo è stata eliminata. */
export function restoreDay(s: AppState, matchId: string): AppState {
  const day = s.savedDays.find((d) => d.matchId === matchId);
  if (!day) return s;
  // Un giocatore eliminato dalla rosa dopo il salvataggio non deve restare in formazione.
  const ids = new Set(s.players.map((p) => p.id));
  const { match } = day;
  const restored: Match = {
    ...match,
    lineup: Object.fromEntries(Object.entries(match.lineup).filter(([, id]) => ids.has(id))),
    ratings: Object.fromEntries(Object.entries(match.ratings).filter(([id]) => ids.has(id))),
    mvpId: ids.has(match.mvpId ?? '') ? match.mvpId : null,
    captainId: ids.has(match.captainId ?? '') ? match.captainId : null,
  };
  const exists = s.matches.some((m) => m.id === matchId);
  const matches = exists
    ? s.matches.map((m) => (m.id === matchId ? restored : m))
    : byDate([restored, ...s.matches]);
  return { ...s, matches, activeMatchId: matchId };
}

export const deleteDay = (s: AppState, matchId: string): AppState => ({
  ...s,
  savedDays: s.savedDays.filter((d) => d.matchId !== matchId),
});

export const deleteSnapshot = (s: AppState, id: string): AppState => ({
  ...s,
  snapshots: s.snapshots.filter((x) => x.id !== id),
});

/** Vero quando tutti quelli che hanno giocato hanno un voto. */
export function isFullyRated(m: Match): boolean {
  const played = Object.values(m.ratings).filter((r) => r.status !== 'Panchina');
  return played.length > 0 && played.every((r) => r.rating > 0);
}
