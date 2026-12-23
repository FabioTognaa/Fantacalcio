import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { shortName } from '@/domain/format';
import { ranking } from '@/domain/stats';
import type { Match, Player } from '@/domain/types';

import { colors } from './theme';
import { Txt } from './ui';

/** Riga di tabella: prima colonna flessibile, le altre a larghezza fissa. */
export function Row({
  cells,
  head,
  width = 40,
}: {
  cells: ReactNode[];
  head?: boolean;
  width?: number;
}) {
  return (
    <View style={styles.row}>
      {cells.map((cell, i) => (
        <View key={i} style={i === 0 ? styles.first : [styles.cell, { width }]}>
          {typeof cell === 'string' || typeof cell === 'number' ? (
            <Txt
              size={head ? 11 : 13}
              weight={head || i === 0 ? '800' : '600'}
              color={head ? colors.muted : colors.text}
              numberOfLines={1}
              style={styles.tabular}>
              {cell}
            </Txt>
          ) : (
            cell
          )}
        </View>
      ))}
    </View>
  );
}

export function StatsTable({ players, matches }: { players: Player[]; matches: Match[] }) {
  return (
    <View>
      <Row head cells={['Giocatore', 'P', 'Media', 'G', 'A', 'C', 'MVP']} />
      {ranking(players, matches, 'avgRating').map(({ player, stats }) => (
        <Row
          key={player.id}
          cells={[
            shortName(player),
            stats.appearances,
            <Txt key="avg" size={13} weight="800" color={colors.accent} style={styles.tabular}>
              {stats.avgRating ? stats.avgRating.toFixed(2) : '-'}
            </Txt>,
            stats.goals,
            stats.assists,
            stats.cards,
            stats.mvps ? `★${stats.mvps}` : 0,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  first: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
  cell: { alignItems: 'center' },
  tabular: { fontVariant: ['tabular-nums'] },
});
