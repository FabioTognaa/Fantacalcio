import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PlayerFigure } from '@/components/PlayerFigure';
import { colors } from '@/components/theme';
import { Card, Empty, Pills, Screen, Txt } from '@/components/ui';
import { shortName } from '@/domain/format';
import { MIN_APPEARANCES, ranking, rankOf, type StatKey } from '@/domain/stats';
import { useAppState } from '@/store/store';

const STATS: { value: StatKey; label: string }[] = [
  { value: 'avgRating', label: 'Media voto' },
  { value: 'goals', label: 'Gol' },
  { value: 'assists', label: 'Assist' },
  { value: 'cards', label: 'Cartellini' },
  { value: 'appearances', label: 'Presenze' },
  { value: 'mvps', label: 'MVP' },
];

/** Ordine sul podio: secondo, primo, terzo. */
const PODIUM = [1, 0, 2];
const STEPS = [
  { height: 104, color: '250,204,21' },
  { height: 80, color: '148,163,184' },
  { height: 66, color: '217,119,6' },
];

export default function LeaderboardScreen() {
  const { players, matches, seasonLabel } = useAppState();
  const [stat, setStat] = useState<StatKey>('avgRating');
  const rows = ranking(players, matches, stat);
  const best = rows[0]?.stats[stat] ?? 0;
  const max = best || 1;
  const format = (v: number) => (stat === 'avgRating' ? (v ? v.toFixed(2) : '-') : String(v));

  return (
    <Screen title="Classifiche" subtitle={seasonLabel}>
      <Pills options={STATS} value={stat} onChange={setStat} />
      {rows.length === 0 && (
        <Card>
          <Empty>Aggiungi giocatori alla rosa per vedere le classifiche.</Empty>
        </Card>
      )}
      {rows.length > 0 && best === 0 && (
        <Card>
          <Empty>
            {stat === 'avgRating'
              ? `La media voto compare dopo ${MIN_APPEARANCES} presenze con almeno un voto.`
              : 'Ancora nessun dato per questa classifica.'}
          </Empty>
        </Card>
      )}
      {best > 0 && (
        <View style={styles.podium}>
          {PODIUM.map((index) => {
            const row = rows[index];
            if (!row?.stats[stat]) return <View key={index} style={styles.column} />;
            const rank = rankOf(rows, index, stat);
            const { height, color } = STEPS[rank - 1];
            return (
              <View key={index} style={styles.column}>
                <PlayerFigure player={row.player} height={54} />
                <Txt size={12} weight="800" numberOfLines={1}>
                  {shortName(row.player, players)}
                </Txt>
                <View
                  style={[
                    styles.step,
                    {
                      height,
                      borderColor: `rgba(${color},0.55)`,
                      backgroundColor: `rgba(${color},0.1)`,
                    },
                  ]}>
                  <Txt size={12} weight="900" color={colors.muted}>
                    {rank}°
                  </Txt>
                  <Txt size={20} weight="900">
                    {format(row.stats[stat])}
                  </Txt>
                </View>
              </View>
            );
          })}
        </View>
      )}
      {best > 0 && (
        <Card>
          {rows.map(({ player, stats }, i) => (
            <View key={player.id} style={styles.row}>
              <Txt
                size={13}
                weight="900"
                color={rankOf(rows, i, stat) === 1 ? colors.gold : colors.muted}
                style={styles.rank}>
                {stats[stat] ? rankOf(rows, i, stat) : '–'}
              </Txt>
              <PlayerFigure player={player} height={40} />
              <View style={styles.flex}>
                <View style={styles.between}>
                  <Txt size={13} weight="800" numberOfLines={2} style={styles.flex}>
                    #{player.number} {player.name}
                  </Txt>
                  <Txt size={14} weight="900" color={colors.accent}>
                    {format(stats[stat])}
                  </Txt>
                </View>
                <Txt size={11} color={colors.muted}>
                  {player.role} • {stats.appearances} pres. • {stats.goals} gol • {stats.assists}{' '}
                  assist
                </Txt>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${(stats[stat] / max) * 100}%` }]} />
                </View>
              </View>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  column: { flex: 1, alignItems: 'center', gap: 4 },
  step: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 14,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rank: { width: 20, textAlign: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.bg,
    overflow: 'hidden',
    marginTop: 4,
  },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.accent },
});
