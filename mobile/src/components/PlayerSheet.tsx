import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { deletePlayer, freeNumber, savePlayer } from '@/domain/actions';
import { JERSEY_COLORS, ROLES } from '@/domain/state';
import type { Player } from '@/domain/types';
import { confirm } from '@/platform/confirm';
import { pickPhoto } from '@/platform/photo';
import { update } from '@/store/store';
import { toast } from '@/store/toast';

import { PlayerFigure } from './PlayerFigure';
import { Sheet } from './Sheet';
import { colors } from './theme';
import { Button, Field, Input, Pills, tick, Txt } from './ui';

const COLOR_NAMES = ['verde', 'blu', 'rossa', 'arancione', 'viola', 'azzurra'];
const ROLE_OPTIONS = ROLES.map((value) => ({ value, label: value }));

export function PlayerSheet({
  open,
  onClose,
  player,
  players,
}: {
  open: boolean;
  onClose: () => void;
  player: Player | null;
  players: Player[];
}) {
  const [initial] = useState<Omit<Player, 'id'>>(
    player ?? {
      name: '',
      nickname: '',
      number: freeNumber(players),
      role: 'CEN',
      color: JERSEY_COLORS[0],
      photo: '',
    },
  );
  const [draft, setDraft] = useState(initial);
  const [tried, setTried] = useState(false);
  const set = (change: Partial<Player>) => setDraft((d) => ({ ...d, ...change }));
  const noName = draft.name.trim() === '';
  const dirty = (Object.keys(initial) as (keyof typeof initial)[]).some(
    (k) => draft[k] !== initial[k],
  );
  const sameNumber = players.find((p) => p.number === draft.number && p.id !== player?.id);

  const choosePhoto = async () => {
    try {
      const photo = await pickPhoto();
      if (photo) set({ photo });
    } catch {
      toast('Impossibile usare questa foto');
    }
  };

  const save = () => {
    if (noName || !draft.number) {
      setTried(true);
      return toast(noName ? 'Manca il nome del giocatore' : 'Manca il numero di maglia');
    }
    const data = { ...draft, name: draft.name.trim(), nickname: draft.nickname.trim() };
    update((s) => savePlayer(s, data, player?.id));
    onClose();
    toast(player ? 'Giocatore aggiornato!' : 'Giocatore aggiunto!');
  };

  const askDelete = () =>
    player &&
    confirm(
      `Eliminare ${player.name}?`,
      'Sparisce dalla rosa, dalle formazioni e dalle statistiche. Non si può annullare.',
      'Elimina',
      () => {
        onClose();
        update((s) => deletePlayer(s, player.id));
        toast('Giocatore rimosso');
      },
    );

  return (
    <Sheet
      open={open}
      onClose={onClose}
      dirty={dirty}
      title={player ? 'Modifica giocatore' : 'Nuovo giocatore'}
      footer={
        <Button title="Salva giocatore" variant="primary" style={styles.flex} onPress={save} />
      }>
      <View style={styles.photo}>
        <PlayerFigure player={draft} height={72} />
        <Button title="Scegli foto" onPress={choosePhoto} />
        {draft.photo ? (
          <Button title="Rimuovi" variant="danger" onPress={() => set({ photo: '' })} />
        ) : null}
      </View>
      <Field label="Nome e cognome" error={tried && noName && 'Scrivi il nome del giocatore'}>
        <Input
          accessibilityLabel="Nome e cognome"
          value={draft.name}
          onChangeText={(name) => set({ name })}
          placeholder="Es. Marco Rossi"
          autoCapitalize="words"
          maxLength={50}
        />
      </Field>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Field label="Soprannome">
            <Input
              accessibilityLabel="Soprannome"
              value={draft.nickname}
              onChangeText={(nickname) => set({ nickname })}
              placeholder="Es. Bomber"
              maxLength={24}
            />
          </Field>
        </View>
        <View style={styles.number}>
          <Field label="Maglia">
            <Input
              accessibilityLabel="Numero di maglia"
              value={draft.number ? String(draft.number) : ''}
              onChangeText={(v) => set({ number: Number(v.replace(/\D/g, '')) })}
              keyboardType="number-pad"
              maxLength={2}
            />
          </Field>
        </View>
      </View>
      {tried && !draft.number ? (
        <Txt size={12} color={colors.redSoft}>
          Scegli un numero di maglia da 1 a 99
        </Txt>
      ) : sameNumber ? (
        <Txt size={12} color={colors.amber}>
          Il {draft.number} è già di {sameNumber.name}
        </Txt>
      ) : null}
      <Field label="Ruolo">
        <Pills wrap options={ROLE_OPTIONS} value={draft.role} onChange={(role) => set({ role })} />
      </Field>
      <Field label="Colore maglia">
        <View accessibilityRole="radiogroup" style={styles.colors}>
          {JERSEY_COLORS.map((color, i) => (
            <Pressable
              key={color}
              accessibilityRole="radio"
              accessibilityLabel={`Maglia ${COLOR_NAMES[i]}`}
              aria-checked={color === draft.color}
              onPress={() => {
                tick();
                set({ color });
              }}
              style={[
                styles.color,
                { backgroundColor: color },
                color === draft.color && styles.colorOn,
              ]}
            />
          ))}
        </View>
      </Field>
      {player && <Button title="Elimina giocatore" variant="danger" onPress={askDelete} />}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 10 },
  number: { width: 92 },
  photo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  color: { width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: 'transparent' },
  colorOn: { borderColor: colors.text },
});
