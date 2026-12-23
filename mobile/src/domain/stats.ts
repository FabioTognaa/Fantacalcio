import type { Match, Player } from './types';

export interface PlayerStats {
  appearances: number;
  goals: number;
  assists: number;
  mvps: number;
  cards: number;
  /** 0 finché il giocatore non ha `MIN_APPEARANCES` presenze (o nessun voto). */
  avgRating: number;
}

/** Presenze minime per avere una media voto. */
export const MIN_APPEARANCES = 2;

export type StatKey = keyof PlayerStats;

export function playerStats(playerId: string, matches: Match[]): PlayerStats {
  const st = { appearances: 0, goals: 0, assists: 0, mvps: 0, cards: 0 };
  let sum = 0;
  let rated = 0;
  for (const m of matches) {
    if (m.mvpId === playerId) st.mvps++;
    const r = m.ratings[playerId];
    if (!r || r.status === 'Panchina') continue;
    st.appearances++;
    st.goals += r.goals;
    st.assists += r.assists;
    if (r.card !== 'none') st.cards++;
    if (r.rating > 0) {
      sum += r.rating;
      rated++;
    }
  }
  const hasAverage = rated > 0 && st.appearances >= MIN_APPEARANCES;
  return { ...st, avgRating: hasAverage ? sum / rated : 0 };
}

export function ranking(players: Player[], matches: Match[], key: StatKey) {
  return players
    .map((player) => ({ player, stats: playerStats(player.id, matches) }))
    .sort(
      (a, b) =>
        // A pari merito: più presenze, poi ordine alfabetico.
        b.stats[key] - a.stats[key] ||
        b.stats.appearances - a.stats.appearances ||
        a.player.name.localeCompare(b.player.name),
    );
}

export function teamTotals(matches: Match[]) {
  let goals = 0;
  let assists = 0;
  let sum = 0;
  let rated = 0;
  for (const m of matches) {
    for (const r of Object.values(m.ratings)) {
      if (r.status === 'Panchina') continue;
      goals += r.goals;
      assists += r.assists;
      if (r.rating > 0) {
        sum += r.rating;
        rated++;
      }
    }
  }
  return { matches: matches.length, goals, assists, average: rated ? sum / rated : 0 };
}
