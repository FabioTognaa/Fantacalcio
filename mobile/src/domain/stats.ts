import type { Match, Player } from './types';

export interface PlayerStats {
  appearances: number;
  goals: number;
  assists: number;
  mvps: number;
  cards: number;
  avgRating: number;
}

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
  return { ...st, avgRating: rated ? sum / rated : 0 };
}

export function ranking(players: Player[], matches: Match[], key: StatKey) {
  return players
    .map((player) => ({ player, stats: playerStats(player.id, matches) }))
    .sort((a, b) => b.stats[key] - a.stats[key]);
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
