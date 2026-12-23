import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PlayerFigure } from '@/components/PlayerFigure';
import { colors } from '@/components/theme';
import { Card, Empty, Pills, Screen, Txt } from '@/components/ui';
import { shortName } from '@/domain/format';
import { ranking, type StatKey } from '@/domain/stats';
import { useAppState } from '@/store/store';

const STATS: { value: StatKey; label: string }[] = [
  { value: 'avgRating', label: 'Media voto' },
  { value: 'goals', label: 'Gol' },
  { value: 'assists', label: 'Assist' },
  { value: 'cards', label: 'Cartellini' },
  { value: 'appearances', label: 'Presenze' },
  { value: 'mvps', label: 'MVP' },
];

const PODIUM = [
  { rank: 2, height: 80, color: '148,163,184' },
  { rank: 1, height: 104, color: '250,204,21' },
  { rank: 3, height: 66, color: '217,119,6' },
];

export default function LeaderboardScreen() {
  const { players, matches, seasonLabel } = useAppState();
  const [stat, setStat] = useState<StatKey>('avgRating');
  const rows = ranking(players, matches, stat);
  const max = Math.max(1, rows[0]?.stats[stat] ?? 1);
  const format = (v: number) => (stat === 'avgRating' ? (v ? v.toFixed(2) : '-') : String(v));

  return (
    <Screen title="Classifiche" subtitle={seasonLabel}>
      <Pills options={STATS} value={stat} onChange={setStat} />
      {rows.length === 0 && (
        <Card>
          <Empty>Aggiungi giocatori alla rosa per vedere le classifiche.</Empty>
        </Card>
      )}
      <View style={styles.podium}>
        {PODIUM.map(({ rank, height, color }) => {
          const row = rows[rank - 1];
          if (!row) return <View key={rank} style={styles.column} />;
          return (
            <View key={rank} style={styles.column}>
              <PlayerFigure player={row.player} height={54} />
              <Txt size={12} weight="800" numberOfLines={1}>
                {shortName(row.player)}
              </Txt>
              <View
                style={[
                  styles.step,
                  { height, borderColor: `rgba(${color},0.55)`, backgroundColor: `rgba(${color},0.1)` },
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
      {rows.length > 0 && (
        <Card>
          {rows.map(({ player, stats }, i) => (
            <View key={player.id} style={styles.row}>
              <Txt
                size={13}
                weight="900"
                color={i === 0 ? colors.gold : colors.muted}
                style={styles.rank}>
                {i + 1}
              </Txt>
              <PlayerFigure player={player} height={40} />
              <View style={styles.flex}>
                <View style={styles.between}>
                  <Txt size={13} weight="800" numberOfLines={1} style={styles.flex}>
                    #{player.number} {player.name}
                  </Txt>
                  <Txt size={14} weight="900" color={colors.accent}>
                    {format(stats[stat])}
                  </Txt>
                </View>
                <Txt size={11} color={colors.muted}>
                  {player.role} • {stats.appearances}P • {stats.goals}G • {stats.assists}A •{' '}
                  {stats.cards}C • {stats.mvps}★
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
  track: { height: 6, borderRadius: 3, backgroundColor: colors.bg, overflow: 'hidden', marginTop: 4 },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.accent },
});
