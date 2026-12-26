import * as a from '@/domain/actions';
import { backupStatus, isRealChange, parseBackupInfo } from '@/domain/backup';
import { FORMATIONS } from '@/domain/formations';
import { createDefaultState, parseState } from '@/domain/state';
import { parseRating, shortName } from '@/domain/format';
import { playerStats, ranking, rankOf, teamTotals } from '@/domain/stats';

const base = createDefaultState();
const match = (s = base) => a.activeMatch(s)!;

test('nessun titolare sparisce cambiando tra due moduli a 11', () => {
  const elevens = Object.keys(FORMATIONS).filter((f) => FORMATIONS[f].length === 11);
  for (const from of elevens) {
    const start = a.changeFormation(base, from);
    expect(a.onPitchIds(match(start)).size).toBe(11);
    for (const to of elevens) {
      expect(a.onPitchIds(match(a.changeFormation(start, to))).size).toBe(11);
    }
  }
});

test('passando al calcio a 5 chi avanza va in panchina e non conta come presenza', () => {
  const s = a.changeFormation(base, '1-2-1');
  const m = match(s);
  const pitch = a.onPitchIds(m);
  expect(pitch.size).toBe(5);
  const starters = Object.keys(m.ratings).filter((id) => m.ratings[id].status === 'Titolare');
  expect(new Set(starters)).toEqual(pitch);
});

test('scambio tra due titolari e sostituzione dalla panchina', () => {
  const both = match(a.swapInSlot(base, 'ST', 'p11'));
  expect([both.lineup.ST, both.lineup.RAM]).toEqual(['p11', 'p12']);

  const sub = match(a.swapInSlot(base, 'ST', 'p13'));
  expect(sub.lineup.ST).toBe('p13');
  expect(sub.ratings.p13.status).toBe('Titolare');
  expect(sub.ratings.p12.status).toBe('Panchina');
});

test('MVP e capitano sono unici e si possono togliere', () => {
  const s = a.saveRating(base, 'p9', a.NEW_RATING, { mvp: true, captain: false });
  expect(match(s)).toMatchObject({ mvpId: 'p9', captainId: 'p6' });
  const off = a.saveRating(s, 'p9', a.NEW_RATING, { mvp: false, captain: false });
  expect(match(off).mvpId).toBeNull();
});

test('il risultato non scende sotto zero', () => {
  let s = base;
  for (let i = 0; i < 5; i++) s = a.adjustScore(s, 'goalsAgainst', -1);
  expect(match(s).goalsAgainst).toBe(0);
});

test('eliminare un giocatore lo toglie da formazione, MVP e capitano della partita dopo', () => {
  const s = a.deletePlayer(a.deletePlayer(base, 'p12'), 'p6');
  expect(match(s)).toMatchObject({ mvpId: null, captainId: null });
  expect(Object.values(match(s).lineup)).not.toContain('p12');
  const next = a.createMatch(s, {
    date: '2026-12-23',
    opponent: 'X',
    formation: '4-3-3',
    goalsFor: 0,
    goalsAgainst: 0,
  });
  expect(match(next).captainId).toBeNull();
});

test("l'annata archiviata non cambia quando cambia la rosa", () => {
  const s = a.deletePlayer(a.archiveSeason(base, '2026/27', true), 'p1');
  expect(s.matches).toHaveLength(0);
  expect(s.snapshots[0].players).toHaveLength(13);
  expect(s.snapshots[0].matches).toHaveLength(1);
});

test('partite: ordine per data, correzione ed eliminazione', () => {
  const data = { opponent: 'X', formation: '4-3-3', goalsFor: 0, goalsAgainst: 0 };
  const s = a.createMatch(base, { ...data, date: '2020-01-01' });
  expect(s.matches.map((m) => m.id)[0]).toBe('m1');
  const id = s.activeMatchId!;
  const edited = a.editMatch(s, id, { date: '2099-01-01', opponent: 'Y' });
  expect(edited.matches[0]).toMatchObject({ id, opponent: 'Y' });
  expect(a.deleteMatch(edited, id)).toMatchObject({ activeMatchId: 'm1' });
  expect(a.deleteMatch(base, 'm1')).toMatchObject({ matches: [], activeMatchId: null });
});

test('numero di maglia libero, gol assegnati e stagione successiva', () => {
  expect(a.freeNumber(base.players)).toBe(3);
  expect(a.assignedGoals(match())).toBe(3);
  expect(a.nextSeason('Stagione 2026/27')).toBe('Stagione 2027/28');
  expect(a.nextSeason('Stagione 2098/99')).toBe('Stagione 2099/00');
  expect(a.nextSeason('Estate')).toBe('Estate');
  expect(a.archiveSeason(base, 'Stagione 2026/27', true).seasonLabel).toBe('Stagione 2027/28');
});

test('statistiche: chi resta in panchina non conta', () => {
  expect(playerStats('p2', base.matches).appearances).toBe(0);
  expect(playerStats('p12', base.matches)).toMatchObject({ goals: 2, mvps: 1 });
  expect(teamTotals(base.matches)).toMatchObject({ goals: 3, assists: 3 });
});

test('chi viene schierato è senza voto e non entra nella media di squadra', () => {
  const s = a.assignPlayer(a.removeFromSlot(base, 'GK'), 'GK', 'p2');
  const fresh = { ...s, matches: [{ ...match(s), ratings: {} }] };
  const next = a.assignPlayer(fresh, 'GK', 'p2');
  expect(match(next).ratings.p2).toMatchObject({ rating: 0, status: 'Titolare' });
  expect(teamTotals(next.matches).average).toBe(0);
  expect(parseState(JSON.stringify(next))!.matches[0].ratings.p2.rating).toBe(0);
});

test('la media voto parte da due presenze e ignora i senza voto', () => {
  const m = match();
  const vote = (rating: number) => ({
    ...m,
    ratings: { p12: { ...m.ratings.p12, rating } },
  });
  expect(playerStats('p12', [vote(8)]).avgRating).toBe(0);
  expect(playerStats('p12', [vote(8), vote(6)]).avgRating).toBe(7);
  expect(playerStats('p12', [vote(8), vote(0)])).toMatchObject({ appearances: 2, avgRating: 8 });
});

test('backup: andata e ritorno, file web vecchi e file non validi', () => {
  expect(parseState(JSON.stringify(base))).toEqual(base);
  const old = parseState(
    JSON.stringify({ players: [{ id: 'x', name: 'A' }], matches: [{ id: 'm', lineup: null }] }),
  );
  expect(old).toMatchObject({ snapshots: [], activeMatchId: 'm' });
  expect(old!.matches[0].ratings).toEqual({});
  for (const bad of ['', '{', 'null', '[]', '{"players":[]}']) expect(parseState(bad)).toBeNull();
});

test('promemoria: pagelle complete e conteggio delle modifiche', () => {
  expect(a.isFullyRated(match())).toBe(true);
  const { p1, ...rest } = match().ratings;
  expect(a.isFullyRated({ ...match(), ratings: { ...rest, p1: { ...p1, rating: 0 } } })).toBe(
    false,
  );
  expect(a.isFullyRated({ ...match(), ratings: {} })).toBe(false);
  expect(isRealChange(base, { ...base, activeMatchId: null })).toBe(false);
  expect(isRealChange(base, a.deleteMatch(base, 'm1'))).toBe(true);
});

test('lo stato del backup sta accanto ai dati senza entrarci', () => {
  const backup = { at: '2026-12-23T12:00:00.000Z', changes: 2 };
  const json = JSON.stringify({ ...base, backup });
  expect(parseBackupInfo(json)).toEqual(backup);
  expect(parseState(json)).not.toHaveProperty('backup');
  expect(parseBackupInfo(JSON.stringify(base))).toEqual({ at: null, changes: 0 });
  expect(parseBackupInfo('rotto')).toEqual({ at: null, changes: 0 });
  expect(backupStatus(backup)).toBe('2 modifiche da mettere al sicuro (ultimo backup 23/12/2026).');
});

test('un giocatore eliminato non lascia gol, voti o MVP nei totali', () => {
  const s = a.deletePlayer(base, 'p12');
  expect(match(s)).toMatchObject({ mvpId: null });
  expect(match(s).ratings.p12).toBeUndefined();
  expect(a.assignedGoals(match(s))).toBe(1);
  // I vecchi backup possono contenere ancora quei voti.
  const old = { ...base, players: base.players.filter((p) => p.id !== 'p12') };
  expect(parseState(JSON.stringify(old))!.matches[0]).toMatchObject({ mvpId: null });
  expect(a.assignedGoals(parseState(JSON.stringify(old))!.matches[0])).toBe(1);
});

test('chi esce dal campo non resta MVP', () => {
  expect(match(a.removeFromSlot(base, 'ST')).mvpId).toBeNull();
  expect(match(a.swapInSlot(base, 'ST', 'p2')).mvpId).toBeNull();
  expect(match(a.swapInSlot(base, 'ST', 'p9')).mvpId).toBe('p12');
  const bench = { ...a.NEW_RATING, status: 'Panchina' as const };
  expect(match(a.saveRating(base, 'p2', bench, { mvp: true, captain: false })).mvpId).toBe('p12');
});

test('riprende la formazione della partita precedente senza i voti', () => {
  const data = { opponent: 'X', formation: '4-3-3', goalsFor: 0, goalsAgainst: 0 };
  const s = a.createMatch(base, { ...data, date: '2099-01-01' });
  const source = a.lineupSource(s)!;
  expect(source.id).toBe('m1');
  const next = a.copyLineup(s, source);
  expect(match(next)).toMatchObject({ formation: '4-2-3-1', lineup: match().lineup, mvpId: null });
  expect(match(next).ratings.p12).toMatchObject({ rating: 0, goals: 0, status: 'Titolare' });
  expect(a.lineupSource(next)).toBeNull();
  expect(a.benchedBy(match(next), '1-2-1')).toBe(6);
  expect(a.benchedBy(match(next), '4-4-2')).toBe(0);
});

test('voto scritto a mano', () => {
  expect(['7,5', '75', '6', '0', '100', 'x', '0.4'].map(parseRating)).toEqual([
    7.5,
    7.5,
    6,
    0,
    10,
    null,
    1,
  ]);
});

test('gol di squadra dal risultato e pari merito in classifica', () => {
  expect(teamTotals([{ ...match(), ratings: {} }]).goals).toBe(3);
  const rows = ranking(base.players, base.matches, 'assists');
  expect(rows.slice(0, 4).map((_, i) => rankOf(rows, i, 'assists'))).toEqual([1, 1, 1, 4]);
});

test('due omonimi si distinguono dall’iniziale del cognome', () => {
  const [a1, a2] = base.players;
  const roster = [
    { ...a1, name: 'Luca Ferri', nickname: '' },
    { ...a2, name: 'Luca De Santis', nickname: '' },
  ];
  expect(roster.map((p) => shortName(p, roster))).toEqual(['Luca F.', 'Luca D.']);
  expect(shortName(a1, base.players)).toBe('Toretto');
});

test('salvare una giornata la copia; salvarla di nuovo sostituisce la copia precedente', () => {
  const first = a.saveDay(base, '2026-12-26T09:00:00.000Z');
  expect(first.savedDays).toHaveLength(1);
  expect(first.savedDays[0]).toMatchObject({ matchId: 'm1', savedAt: '2026-12-26T09:00:00.000Z' });
  const edited = a.adjustScore(first, 'goalsFor', 2);
  const second = a.saveDay(edited, '2026-12-26T10:00:00.000Z');
  expect(second.savedDays).toHaveLength(1);
  expect(second.savedDays[0].match.goalsFor).toBe(5);
});

test('ripristinare una giornata riporta la partita alla copia salvata', () => {
  const saved = a.saveDay(base, '2026-12-26T09:00:00.000Z');
  const changed = a.adjustScore(saved, 'goalsAgainst', 4);
  const restored = a.restoreDay(changed, 'm1');
  expect(match(restored).goalsAgainst).toBe(1);
  expect(restored.matches).toHaveLength(1);
});

test('ripristinare una giornata eliminata la rimette in elenco', () => {
  const saved = a.saveDay(base, '2026-12-26T09:00:00.000Z');
  const deleted = a.deleteMatch(saved, 'm1');
  expect(deleted.matches).toHaveLength(0);
  const restored = a.restoreDay(deleted, 'm1');
  expect(restored.matches.map((m) => m.id)).toEqual(['m1']);
  expect(restored.activeMatchId).toBe('m1');
});

test('ripristinare non rimette in formazione chi è stato eliminato dalla rosa', () => {
  const saved = a.saveDay(base, '2026-12-26T09:00:00.000Z');
  const withoutFirst = a.deletePlayer(saved, 'p12');
  const restored = a.restoreDay(withoutFirst, 'm1');
  expect(Object.values(match(restored).lineup)).not.toContain('p12');
  expect(match(restored).mvpId).toBeNull();
  expect(match(restored).ratings.p12).toBeUndefined();
});

test('le giornate salvate restano dopo il backup e non scompaiono con l’eliminazione della partita', () => {
  const saved = a.saveDay(base, '2026-12-26T09:00:00.000Z');
  const parsed = parseState(JSON.stringify(saved))!;
  expect(parsed.savedDays).toEqual(saved.savedDays);
  expect(a.deleteMatch(saved, 'm1').savedDays).toHaveLength(1);
  expect(a.deleteDay(saved, 'm1').savedDays).toHaveLength(0);
});

test('un backup vecchio senza giornate salvate si carica con l’elenco vuoto', () => {
  const { savedDays: _, ...old } = base;
  expect(parseState(JSON.stringify(old))!.savedDays).toEqual([]);
});

test('salvare una giornata conta come modifica da mettere al sicuro', () => {
  expect(isRealChange(base, a.saveDay(base, '2026-12-26T09:00:00.000Z'))).toBe(true);
});
