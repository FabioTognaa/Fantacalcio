import { DEFAULT_FORMATION, FORMATIONS } from './formations';
import { today } from './format';
import type {
  AppState,
  Card,
  Match,
  Player,
  Rating,
  Role,
  SavedDay,
  Snapshot,
  Status,
} from './types';

export const DEFAULT_SEASON = 'Stagione 2026/27';
export const ROLES: Role[] = ['POR', 'DIF', 'CEN', 'ATT'];
export const JERSEY_COLORS = ['#10b981', '#2563eb', '#dc2626', '#d97706', '#7c3aed', '#0891b2'];

export function createDefaultState(): AppState {
  return {
    seasonLabel: 'Stagione 2026/27',
    players: [
      { id: 'p1',  name: 'Gabriel Dini',      nickname: 'Toretto',          number: 1,  role: 'POR', color: '#d97706', photo: '' },
      { id: 'p2',  name: 'Jacopo Lunardi',    nickname: '',                 number: 12, role: 'POR', color: '#0891b2', photo: '' },
      { id: 'p3',  name: 'Riccardo Sarti',    nickname: "L'uomo grigliata", number: 2,  role: 'DIF', color: '#2563eb', photo: '' },
      { id: 'p4',  name: 'Tommaso Gaddi',     nickname: '',                 number: 5,  role: 'DIF', color: '#2563eb', photo: '' },
      { id: 'p5',  name: 'Luca Ferrando',     nickname: 'Stone',            number: 4,  role: 'DIF', color: '#2563eb', photo: '' },
      { id: 'p6',  name: 'Andrea Monti',      nickname: 'Capitano',         number: 6,  role: 'CEN', color: '#10b981', photo: '' },
      { id: 'p7',  name: 'Alessio Puppa',     nickname: '',                 number: 8,  role: 'CEN', color: '#10b981', photo: '' },
      { id: 'p8',  name: 'Matteo Bacci',      nickname: '',                 number: 14, role: 'CEN', color: '#10b981', photo: '' },
      { id: 'p9',  name: 'Tarik',             nickname: '',                 number: 7,  role: 'CEN', color: '#10b981', photo: '' },
      { id: 'p10', name: 'Lorenzo Radicchi',  nickname: '',                 number: 10, role: 'CEN', color: '#7c3aed', photo: '' },
      { id: 'p11', name: 'Samuele Puppa',     nickname: '',                 number: 11, role: 'ATT', color: '#dc2626', photo: '' },
      { id: 'p12', name: 'Francesco',         nickname: 'Tamburino',        number: 9,  role: 'ATT', color: '#dc2626', photo: '' },
      { id: 'p13', name: 'Filippo Tortelli',  nickname: '',                 number: 17, role: 'ATT', color: '#dc2626', photo: '' }
    ],
    matches: [
      {
        id: 'm1',
        date: today(),
        opponent: 'Real Bar Sport',
        formation: '4-2-3-1',
        goalsFor: 3,
        goalsAgainst: 1,
        mvpId: 'p12',
        captainId: 'p6', // Andrea Monti ("Capitano") di default
        lineup: {
          GK: 'p1',   // Gabriel Dini
          LB: 'p3',   // Riccardo Sarti
          LCB: 'p5',  // Luca Ferrando ("Stone")
          RCB: 'p4',  // Tommaso Gaddi
          RB: 'p8',   // Matteo Bacci
          LDM: 'p6',  // Andrea Monti (C)
          RDM: 'p7',  // Alessio Puppa
          LAM: 'p9',  // Tarik
          CAM: 'p10', // Lorenzo Radicchi
          RAM: 'p11', // Samuele Puppa
          ST: 'p12'   // Francesco ("Tamburino")
        },
        ratings: {
          p1:  { rating: 6.5, goals: 0, assists: 0, card: 'none',   status: 'Titolare' },
          p2:  { rating: 6.0, goals: 0, assists: 0, card: 'none',   status: 'Panchina' },
          p3:  { rating: 7.1, goals: 0, assists: 0, card: 'none',   status: 'Titolare' },
          p4:  { rating: 6.7, goals: 0, assists: 0, card: 'none',   status: 'Titolare' },
          p5:  { rating: 6.9, goals: 0, assists: 0, card: 'yellow', status: 'Titolare' },
          p6:  { rating: 7.4, goals: 0, assists: 1, card: 'none',   status: 'Titolare' },
          p7:  { rating: 7.0, goals: 0, assists: 0, card: 'none',   status: 'Titolare' },
          p8:  { rating: 6.2, goals: 0, assists: 0, card: 'none',   status: 'Titolare' },
          p9:  { rating: 7.6, goals: 1, assists: 1, card: 'none',   status: 'Titolare' },
          p10: { rating: 7.5, goals: 0, assists: 1, card: 'none',   status: 'Titolare' },
          p11: { rating: 6.8, goals: 0, assists: 0, card: 'none',   status: 'Titolare' },
          p12: { rating: 8.4, goals: 2, assists: 0, card: 'none',   status: 'Titolare' },
          p13: { rating: 6.6, goals: 0, assists: 0, card: 'none',   status: 'Subentrato' }
        }
      }
    ],
    snapshots: [],
    savedDays: [],
    activeMatchId: 'm1'
  };
}

type Raw = Record<string, unknown>;

const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const count = (v: unknown) => Math.max(0, Math.trunc(Number(v)) || 0);
const oneOf = <T extends string>(v: unknown, options: readonly T[], fallback: T): T =>
  options.includes(v as T) ? (v as T) : fallback;

function toPlayer(raw: Raw): Player {
  return {
    id: String(raw.id),
    name: text(raw.name, 'Senza nome'),
    nickname: text(raw.nickname),
    number: count(raw.number),
    role: oneOf<Role>(raw.role, ROLES, 'CEN'),
    color: text(raw.color, JERSEY_COLORS[0]),
    photo: text(raw.photo),
  };
}

function toRating(raw: Raw): Rating {
  return {
    rating: Math.min(10, Math.max(0, Number(raw.rating) || 0)),
    goals: count(raw.goals),
    assists: count(raw.assists),
    card: oneOf<Card>(raw.card, ['none', 'yellow', 'red'], 'none'),
    status: oneOf<Status>(raw.status, ['Titolare', 'Subentrato', 'Panchina'], 'Panchina'),
  };
}

/** `ids`: giocatori in rosa. I voti di chi è stato eliminato falserebbero totali e avvisi. */
function toMatch(raw: Raw, ids: Set<string>): Match {
  const lineup = isObject(raw.lineup) ? raw.lineup : {};
  const ratings = isObject(raw.ratings) ? raw.ratings : {};
  return {
    id: String(raw.id),
    date: text(raw.date),
    opponent: text(raw.opponent),
    formation: oneOf(raw.formation, Object.keys(FORMATIONS), DEFAULT_FORMATION),
    goalsFor: count(raw.goalsFor),
    goalsAgainst: count(raw.goalsAgainst),
    mvpId: ids.has(text(raw.mvpId)) ? text(raw.mvpId) : null,
    captainId: ids.has(text(raw.captainId)) ? text(raw.captainId) : null,
    lineup: Object.fromEntries(
      Object.entries(lineup).filter((e): e is [string, string] => ids.has(text(e[1]))),
    ),
    ratings: Object.fromEntries(
      Object.entries(ratings).flatMap(([id, r]) => (isObject(r) && ids.has(id) ? [[id, toRating(r)]] : [])),
    ),
  };
}

function toRoster(raw: Raw): { players: Player[]; matches: Match[] } {
  const players = records(raw.players).map(toPlayer);
  const ids = new Set(players.map((p) => p.id));
  return { players, matches: records(raw.matches).map((m) => toMatch(m, ids)) };
}

const records = (v: unknown) =>
  Array.isArray(v) ? v.filter(isObject).filter((x) => x.id !== undefined) : [];

/** Valida un backup (anche della versione web) o il file su disco. `null` se non è riconoscibile. */
export function parseState(json: string): AppState | null {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isObject(raw) || !Array.isArray(raw.players) || !Array.isArray(raw.matches)) return null;
  const { players, matches } = toRoster(raw);
  const ids = new Set(players.map((p) => p.id));
  const active = text(raw.activeMatchId);
  return {
    seasonLabel: text(raw.seasonLabel) || DEFAULT_SEASON,
    players,
    matches,
    snapshots: records(raw.snapshots).map(
      (s): Snapshot => ({
        id: String(s.id),
        label: text(s.label, 'Stagione archiviata'),
        savedAt: text(s.savedAt),
        ...toRoster(s),
      }),
    ),
    savedDays: (Array.isArray(raw.savedDays) ? raw.savedDays : []).flatMap((d): SavedDay[] => {
      if (!isObject(d) || !isObject(d.match) || d.match.id === undefined) return [];
      const match = toMatch(d.match, ids);
      return [{ matchId: match.id, savedAt: text(d.savedAt), match }];
    }),
    activeMatchId: matches.some((m) => m.id === active) ? active : (matches[0]?.id ?? null),
  };
}
