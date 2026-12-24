import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as actions from '@/domain/actions';
import { clampCount, clampRating, formatRating, parseRating, shortName } from '@/domain/format';
import type { AppState, Card as CardType, Match, Player } from '@/domain/types';
import { update } from '@/store/store';
import { toast } from '@/store/toast';

import { PlayerFigure } from './PlayerFigure';
import { Select } from './Select';
import { Sheet } from './Sheet';
import { colors, ratingColor } from './theme';
import { VoteSlider } from './VoteSlider';
import { Button, Field, Input, Pills, StepButton, Stepper, Toggle, Txt } from './ui';

const CARDS: { value: CardType; label: string }[] = [
  { value: 'none', label: 'Nessuno' },
  { value: 'yellow', label: '🟨 Giallo' },
  { value: 'red', label: '🟥 Rosso' },
];

export function RatingSheet({
  open,
  onClose,
  match,
  players,
  player,
  slot,
}: {
  open: boolean;
  onClose: () => void;
  match: Match;
  players: Player[];
  player: Player;
  /** `null` se il giocatore è in panchina. */
  slot: string | null;
}) {
  const saved = match.ratings[player.id];
  const [draft, setDraft] = useState({ ...actions.NEW_RATING, ...saved });
  const [ratingText, setRatingText] = useState(draft.rating ? formatRating(draft.rating) : '');
  const [entered, setEntered] = useState(saved?.status === 'Subentrato');
  const [mvp, setMvp] = useState(match.mvpId === player.id);
  const [captain, setCaptain] = useState(match.captainId === player.id);

  /** 0 = senza voto. */
  const setRating = (value: number) => {
    const rating = value && clampRating(value);
    setDraft((d) => ({ ...d, rating }));
    setRatingText(rating ? formatRating(rating) : '');
  };
  const typeRating = (value: string) => {
    setRatingText(value);
    const rating = value.trim() ? parseRating(value) : 0;
    if (rating !== null) setDraft((d) => ({ ...d, rating }));
  };
  // Dal "senza voto" il primo tocco su + o − parte dalla sufficienza.
  const stepRating = (delta: number) => setRating(draft.rating ? draft.rating + delta : 6);
  const step = (key: 'goals' | 'assists') => (delta: number) =>
    setDraft((d) => ({ ...d, [key]: clampCount(d[key] + delta) }));

  const withDraft = (s: AppState) => {
    const status = slot ? 'Titolare' : entered ? 'Subentrato' : 'Panchina';
    const rating = { ...draft, status } as const;
    return actions.saveRating(s, player.id, rating, { mvp, captain });
  };
  const save = () => {
    update(withDraft);
    onClose();
    toast('Pagella salvata!');
  };

  const before = { ...actions.NEW_RATING, ...saved };
  const dirty =
    (['rating', 'goals', 'assists', 'card'] as const).some((k) => draft[k] !== before[k]) ||
    entered !== (saved?.status === 'Subentrato') ||
    mvp !== (match.mvpId === player.id) ||
    captain !== (match.captainId === player.id);
  const onPitch = actions.onPitchIds(match);
  const holder = (id: string | null) => {
    const other = id !== player.id && players.find((p) => p.id === id);
    return other ? `Ora: ${other.name}` : undefined;
  };

  const color = ratingColor(draft.rating);
  const played = slot !== null || entered;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      dirty={dirty}
      title={player.name}
      subtitle={[`#${player.number}`, player.role, player.nickname].filter(Boolean).join(' • ')}
      leading={<PlayerFigure player={player} height={50} />}
      footer={
        <>
          {slot && (
            <Button
              title="Togli dal campo"
              variant="danger"
              style={styles.flex}
              onPress={() => {
                update((s) => actions.removeFromSlot(dirty ? withDraft(s) : s, slot));
                onClose();
                toast(`${shortName(player, players)} è in panchina`);
              }}
            />
          )}
          <Button title="Salva pagella" variant="primary" style={styles.flex} onPress={save} />
        </>
      }>
      {!slot && (
        <Toggle
          label="Entrato in campo"
          hint="Attivalo per dare voto, gol e assist"
          value={entered}
          onChange={setEntered}
        />
      )}
      {played && (
        <>
          <Field label="Voto (1.0 - 10.0)">
            <View style={styles.rating}>
              <StepButton sign="−" label="Voto, diminuisci" onPress={() => stepRating(-0.1)} />
              <Input
                accessibilityLabel="Voto"
                value={ratingText}
                placeholder="s.v."
                onChangeText={typeRating}
                onBlur={() => setRating(draft.rating)}
                keyboardType="decimal-pad"
                selectTextOnFocus
                style={[styles.ratingInput, { color }]}
              />
              <StepButton sign="+" label="Voto, aumenta" onPress={() => stepRating(0.1)} />
            </View>
            <VoteSlider value={draft.rating || 6} color={color} onChange={setRating} />
            {draft.rating > 0 && <Button title="Togli voto" onPress={() => setRating(0)} />}
          </Field>

          <View style={styles.row}>
            <View style={styles.counter}>
              <Txt size={13} weight="800" color="#4ade80">
                ⚽ Gol
              </Txt>
              <Stepper label="Gol" value={draft.goals} onStep={step('goals')} color="#4ade80" />
            </View>
            <View style={styles.counter}>
              <Txt size={13} weight="800" color={colors.blue}>
                👟 Assist
              </Txt>
              <Stepper
                label="Assist"
                value={draft.assists}
                onStep={step('assists')}
                color={colors.blue}
              />
            </View>
          </View>

          <Field label="Cartellini">
            <Pills
              wrap
              options={CARDS}
              value={draft.card}
              onChange={(card) => setDraft((d) => ({ ...d, card }))}
            />
          </Field>

          <Toggle
            label="★ MVP (migliore in campo)"
            hint={holder(match.mvpId)}
            value={mvp}
            onChange={setMvp}
          />
        </>
      )}
      <Toggle
        label="Capitano"
        hint={holder(match.captainId)}
        value={captain}
        onChange={setCaptain}
      />

      {slot && players.length > 1 && (
        <Field label="Sostituisci in questa posizione">
          <Select
            title="Sostituisci con"
            placeholder="Scegli un giocatore"
            value={null}
            options={players
              .filter((p) => p.id !== player.id)
              // Prima chi è in panchina, il caso normale; con chi è in campo ci si scambia.
              .sort((a, b) => Number(onPitch.has(a.id)) - Number(onPitch.has(b.id)))
              .map((p) => ({
                value: p.id,
                label: `#${p.number} ${p.name} (${p.role})`,
                hint: onPitch.has(p.id) ? 'In campo: si scambiano di posto' : undefined,
              }))}
            onChange={(id) => {
              update((s) => actions.swapInSlot(dirty ? withDraft(s) : s, slot, id));
              onClose();
              toast('Giocatore sostituito!');
            }}
          />
        </Field>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 10 },
  rating: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  ratingInput: { width: 104, textAlign: 'center', fontSize: 28, fontWeight: '900' },
  counter: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
});
