import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { plural, shortName } from '@/domain/format';
import { MIN_APPEARANCES, ranking } from '@/domain/stats';
import type { Match, Player } from '@/domain/types';

import { colors } from './theme';
import { Empty, Txt } from './ui';

const WIDTHS = [28, 46, 28, 28, 28, 34];

/** Riga di tabella: prima colonna flessibile, le altre a larghezza fissa. */
export function Row({
  cells,
  head,
  widths,
  label,
}: {
  cells: ReactNode[];
  head?: boolean;
  /** Larghezze delle colonne dopo la prima. */
  widths: number[];
  /** Riga letta per intero dallo screen reader. */
  label?: string;
}) {
  return (
    <View
      style={styles.row}
      accessible={!!label}
      accessibilityLabel={label}
      importantForAccessibility={head ? 'no-hide-descendants' : 'auto'}>
      {cells.map((cell, i) => (
        <View key={i} style={i === 0 ? styles.first : [styles.cell, { width: widths[i - 1] }]}>
          {typeof cell === 'string' || typeof cell === 'number' ? (
            <Txt
              maxFontSizeMultiplier={1.3}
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
  if (!players.length) return <Empty>La rosa è vuota.</Empty>;
  return (
    <View>
      <Row head widths={WIDTHS} cells={['Giocatore', 'P', 'Media', 'G', 'A', 'C', 'MVP']} />
      {ranking(players, matches, 'avgRating').map(({ player, stats }) => (
        <Row
          key={player.id}
          widths={WIDTHS}
          label={`${player.name}: ${plural(stats.appearances, 'presenza', 'presenze')}, media ${stats.avgRating ? stats.avgRating.toFixed(2) : 'non disponibile'}, ${stats.goals} gol, ${stats.assists} assist, ${plural(stats.cards, 'cartellino', 'cartellini')}, ${plural(stats.mvps, 'volta', 'volte')} MVP`}
          cells={[
            shortName(player, players),
            stats.appearances,
            <Txt
              key="avg"
              maxFontSizeMultiplier={1.3}
              size={13}
              weight="800"
              color={colors.accent}
              style={styles.tabular}>
              {stats.avgRating ? stats.avgRating.toFixed(2) : '-'}
            </Txt>,
            stats.goals,
            stats.assists,
            stats.cards,
            stats.mvps ? `★${stats.mvps}` : 0,
          ]}
        />
      ))}
      <Txt size={11} color={colors.muted} style={styles.legend}>
        P presenze • G gol • A assist • C cartellini{'\n'}Media voto da {MIN_APPEARANCES} presenze
        in su
      </Txt>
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
  legend: { paddingTop: 10 },
  tabular: { fontVariant: ['tabular-nums'] },
});
