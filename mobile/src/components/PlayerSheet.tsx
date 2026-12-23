import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { savePlayer } from '@/domain/actions';
import { JERSEY_COLORS, ROLES } from '@/domain/state';
import type { Player } from '@/domain/types';
import { pickPhoto } from '@/platform/photo';
import { update } from '@/store/store';
import { toast } from '@/store/toast';

import { PlayerFigure } from './PlayerFigure';
import { Sheet } from './Sheet';
import { colors } from './theme';
import { Button, Field, Input, Pills, tick } from './ui';

const ROLE_OPTIONS = ROLES.map((value) => ({ value, label: value }));

export function PlayerSheet({
  open,
  onClose,
  player,
  nextNumber,
}: {
  open: boolean;
  onClose: () => void;
  player: Player | null;
  nextNumber: number;
}) {
  const [draft, setDraft] = useState<Omit<Player, 'id'>>(
    player ?? {
      name: '',
      nickname: '',
      number: nextNumber,
      role: 'CEN',
      color: JERSEY_COLORS[0],
      photo: '',
    },
  );
  const set = (change: Partial<Player>) => setDraft((d) => ({ ...d, ...change }));
  const valid = draft.name.trim() !== '' && draft.number > 0;

  const choosePhoto = async () => {
    try {
      const photo = await pickPhoto();
      if (photo) set({ photo });
    } catch {
      toast('Impossibile usare questa foto');
    }
  };

  const save = () => {
    if (!valid) return;
    const data = { ...draft, name: draft.name.trim(), nickname: draft.nickname.trim() };
    update((s) => savePlayer(s, data, player?.id));
    onClose();
    toast(player ? 'Giocatore aggiornato!' : 'Giocatore aggiunto!');
  };

  return (
    <Sheet open={open} onClose={onClose} title={player ? 'Modifica giocatore' : 'Nuovo giocatore'}>
      <View style={styles.photo}>
        <PlayerFigure player={draft} height={72} />
        <Button title="Scegli foto" onPress={choosePhoto} />
        {draft.photo ? (
          <Button title="Rimuovi" variant="danger" onPress={() => set({ photo: '' })} />
        ) : null}
      </View>
      <Field label="Nome e cognome">
        <Input
          accessibilityLabel="Nome e cognome"
          value={draft.name}
          onChangeText={(name) => set({ name })}
          placeholder="Es. Marco Rossi"
          autoCapitalize="words"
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
      <Field label="Ruolo">
        <Pills wrap options={ROLE_OPTIONS} value={draft.role} onChange={(role) => set({ role })} />
      </Field>
      <Field label="Colore maglia">
        <View style={styles.colors}>
          {JERSEY_COLORS.map((color, i) => (
            <Pressable
              key={color}
              accessibilityRole="button"
              accessibilityLabel={`Colore ${i + 1}`}
              accessibilityState={{ selected: color === draft.color }}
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
      <Button
        title="Salva giocatore"
        variant="primary"
        disabled={!valid}
        style={!valid && styles.disabled}
        onPress={save}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 10 },
  number: { width: 92 },
  photo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  colors: { flexDirection: 'row', gap: 10 },
  color: { width: 38, height: 38, borderRadius: 19, borderWidth: 3, borderColor: 'transparent' },
  colorOn: { borderColor: colors.text },
  disabled: { opacity: 0.4 },
});
