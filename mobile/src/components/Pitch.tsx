import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { slotsFor, type Slot } from '@/domain/formations';
import { formatRating, shortName } from '@/domain/format';
import type { Match, Player } from '@/domain/types';

import { PlayerFigure } from './PlayerFigure';
import { colors, ratingColor } from './theme';
import { tick, Txt } from './ui';

const LINE = 'rgba(255,255,255,0.82)';

export function Pitch({
  match,
  players,
  onSlot,
}: {
  match: Match;
  players: Player[];
  onSlot: (slot: Slot, player: Player | null) => void;
}) {
  const { width } = useWindowDimensions();
  const height = Math.min(820, Math.max(700, width * 1.7));
  // Cinque giocatori in linea devono starci sempre, anche sui telefoni stretti.
  const spot = Math.min(84, Math.floor((Math.min(width, 780) - 24) * 0.195));
  return (
    <View style={[styles.pitch, { height }]}>
      {Array.from({ length: 10 }, (_, i) => (
        <View key={i} style={[styles.stripe, i % 2 === 1 && styles.stripeDark]} />
      ))}
      <View style={styles.lines}>
        <View style={styles.midline} />
        <View style={styles.circle} />
        <View style={styles.dot} />
        <View style={[styles.box, styles.boxTop]} />
        <View style={[styles.box, styles.boxBottom]} />
      </View>
      {slotsFor(match.formation).map((slot) => {
        const player = players.find((p) => p.id === match.lineup[slot.slot]) ?? null;
        return (
          <Spot
            key={slot.slot}
            slot={slot}
            player={player}
            match={match}
            size={spot}
            name={player && shortName(player, players)}
            onPress={() => {
              tick();
              onSlot(slot, player);
            }}
          />
        );
      })}
    </View>
  );
}

function Spot({
  slot,
  player,
  match,
  size,
  name,
  onPress,
}: {
  slot: Slot;
  player: Player | null;
  match: Match;
  size: number;
  name: string | null;
  onPress: () => void;
}) {
  const position = {
    left: `${slot.x}%`,
    top: `${slot.y}%`,
    width: size,
    marginLeft: -size / 2,
  } as const;
  const figure = Math.round(size * 0.8);
  if (!player) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Schiera un giocatore, ruolo ${slot.role}`}
        onPress={onPress}
        style={[styles.spot, position]}>
        <View style={[styles.figure, styles.empty, { height: figure }]}>
          <Txt maxFontSizeMultiplier={1.2} size={30} weight="900" style={styles.shadow}>
            +
          </Txt>
        </View>
        <Txt maxFontSizeMultiplier={1.2} size={12} weight="800" style={styles.shadow}>
          {slot.role}
        </Txt>
      </Pressable>
    );
  }

  const r = match.ratings[player.id];
  const rating = r?.rating ?? 0;
  const isMvp = match.mvpId === player.id;
  const isCaptain = match.captainId === player.id;
  const events = [
    r?.goals ? `${r.goals} gol` : '',
    r?.assists ? `${r.assists} assist` : '',
    r?.card === 'yellow' ? 'ammonito' : r?.card === 'red' ? 'espulso' : '',
    isCaptain ? 'capitano' : '',
    isMvp ? 'MVP' : '',
  ].filter(Boolean);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[
        player.name,
        rating ? `voto ${formatRating(rating)}` : 'senza voto',
        ...events,
      ].join(', ')}
      onPress={onPress}
      style={({ pressed }) => [styles.spot, position, pressed && styles.pressed]}>
      <View style={styles.figure}>
        <PlayerFigure player={player} height={figure} />
        <View
          style={[styles.rating, { backgroundColor: isMvp ? colors.gold : ratingColor(rating) }]}>
          <Txt maxFontSizeMultiplier={1.2} size={11} weight="900" color="#0b0e14">
            {formatRating(rating)}
          </Txt>
        </View>
        <View style={styles.badges}>
          {isCaptain && <Badge text="C" />}
          {isMvp && <Badge text="★" />}
        </View>
      </View>
      <Txt
        maxFontSizeMultiplier={1.2}
        size={11}
        weight="800"
        numberOfLines={1}
        style={styles.shadow}>
        {name}
      </Txt>
      <View style={styles.events}>
        {r?.goals ? <EventPill text={`⚽${r.goals}`} /> : null}
        {r?.assists ? <EventPill text={`👟${r.assists}`} /> : null}
        {r && r.card !== 'none' ? <CardIcon card={r.card} /> : null}
      </View>
    </Pressable>
  );
}

const Badge = ({ text }: { text: string }) => (
  <View style={styles.badge}>
    <Txt maxFontSizeMultiplier={1} size={11} weight="900" color="#0f172a">
      {text}
    </Txt>
  </View>
);

const EventPill = ({ text }: { text: string }) => (
  <View style={styles.event}>
    <Txt maxFontSizeMultiplier={1} size={11} weight="900" color="#fff">
      {text}
    </Txt>
  </View>
);

export const CardIcon = ({ card }: { card: 'yellow' | 'red' }) => (
  <View
    accessibilityRole="image"
    accessibilityLabel={card === 'yellow' ? 'Ammonito' : 'Espulso'}
    style={[styles.card, { backgroundColor: card === 'yellow' ? colors.gold : colors.red }]}
  />
);

const styles = StyleSheet.create({
  pitch: {
    borderRadius: 22,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#22c55e',
  },
  stripe: { flex: 1, backgroundColor: '#1f7a3d' },
  stripeDark: { backgroundColor: '#1b6d36' },
  lines: {
    ...StyleSheet.absoluteFill,
    margin: 12,
    borderWidth: 2,
    borderColor: LINE,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  midline: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: LINE },
  circle: {
    position: 'absolute',
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 2,
    borderColor: LINE,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: LINE },
  box: { position: 'absolute', width: '58%', height: '15%', borderWidth: 2, borderColor: LINE },
  boxTop: { top: 0, borderTopWidth: 0 },
  boxBottom: { bottom: 0, borderBottomWidth: 0 },
  spot: {
    position: 'absolute',
    marginTop: -48,
    alignItems: 'center',
  },
  pressed: { transform: [{ scale: 0.94 }] },
  figure: { width: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  empty: { justifyContent: 'center' },
  shadow: { textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 4, maxWidth: '100%' },
  rating: {
    position: 'absolute',
    top: -12,
    right: 0,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: 'rgba(11,14,20,0.85)',
  },
  badges: { position: 'absolute', top: -12, left: 0, gap: 2 },
  badge: {
    width: 18,
    height: 18,
    borderRadius: 5,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(11,14,20,0.85)',
  },
  events: { flexDirection: 'row', alignItems: 'center', gap: 1, minHeight: 17, marginTop: 2 },
  event: {
    borderRadius: 999,
    paddingHorizontal: 2,
    paddingVertical: 1,
    backgroundColor: 'rgba(11,14,20,0.8)',
  },
  card: { width: 10, height: 14, borderRadius: 2, borderWidth: 1, borderColor: 'rgba(0,0,0,0.75)' },
});
