import { Pressable, StyleSheet, View } from 'react-native';

import * as actions from '@/domain/actions';
import type { Slot } from '@/domain/formations';
import type { Match, Player } from '@/domain/types';
import { update } from '@/store/store';

import { PlayerFigure } from './PlayerFigure';
import { Sheet } from './Sheet';
import { colors } from './theme';
import { Empty, tick, Txt } from './ui';

export function AssignSheet({
  open,
  onClose,
  match,
  players,
  slot,
}: {
  open: boolean;
  onClose: () => void;
  match: Match;
  players: Player[];
  slot: Slot;
}) {
  const onPitch = actions.onPitchIds(match);
  // Prima chi gioca nel ruolo consigliato.
  const available = players
    .filter((p) => !onPitch.has(p.id))
    .sort((a, b) => Number(b.role === slot.role) - Number(a.role === slot.role));
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Schiera giocatore"
      subtitle={`Ruolo consigliato: ${slot.role}`}>
      {available.length === 0 && (
        <Empty>
          {players.length
            ? 'Tutti i giocatori della rosa sono già in campo.'
            : 'La rosa è vuota: aggiungi i giocatori dalla scheda Rosa.'}
        </Empty>
      )}
      {available.map((p) => (
        <Pressable
          key={p.id}
          accessibilityRole="button"
          accessibilityLabel={`Schiera ${p.name}, ${p.role}`}
          onPress={() => {
            tick();
            update((s) => actions.assignPlayer(s, slot.slot, p.id));
            onClose();
          }}
          style={styles.row}>
          <PlayerFigure player={p} height={40} />
          <View style={styles.flex}>
            <Txt size={14} weight="800">
              {p.name}
            </Txt>
            <Txt size={12} color={colors.muted}>
              {[`#${p.number}`, p.role, p.nickname].filter(Boolean).join(' • ')}
            </Txt>
          </View>
          <Txt size={13} weight="800" color={colors.accent}>
            Schiera
          </Txt>
        </Pressable>
      ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
});
