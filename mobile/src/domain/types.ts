export type Role = 'POR' | 'DIF' | 'CEN' | 'ATT';
export type Card = 'none' | 'yellow' | 'red';
export type Status = 'Titolare' | 'Subentrato' | 'Panchina';

export interface Player {
  id: string;
  name: string;
  nickname: string;
  number: number;
  role: Role;
  color: string;
  /** Data URI (WebP/PNG trasparente) oppure stringa vuota. */
  photo: string;
}

export interface Rating {
  /** Da 1 a 10; 0 = senza voto, non entra nelle medie. */
  rating: number;
  goals: number;
  assists: number;
  card: Card;
  status: Status;
}

export interface Match {
  id: string;
  /** YYYY-MM-DD, data locale. */
  date: string;
  opponent: string;
  formation: string;
  goalsFor: number;
  goalsAgainst: number;
  mvpId: string | null;
  captainId: string | null;
  /** slot del modulo -> id giocatore */
  lineup: Record<string, string>;
  ratings: Record<string, Rating>;
}

export interface Snapshot {
  id: string;
  label: string;
  savedAt: string;
  players: Player[];
  matches: Match[];
}

/** Copia locale di una giornata, salvata a mano quando le modifiche sono concluse. */
export interface SavedDay {
  /** Stessa partita di `matches`: per ogni giornata c'è solo l'ultima copia salvata. */
  matchId: string;
  /** Data e ora ISO del salvataggio. */
  savedAt: string;
  match: Match;
}

/** Stesso formato del backup .json della versione web: i file sono intercambiabili. */
export interface AppState {
  seasonLabel: string;
  players: Player[];
  matches: Match[];
  snapshots: Snapshot[];
  savedDays: SavedDay[];
  activeMatchId: string | null;
}
