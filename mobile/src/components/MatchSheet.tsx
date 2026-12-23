import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { createMatch } from '@/domain/actions';
import { DEFAULT_FORMATION, FORMATION_OPTIONS } from '@/domain/formations';
import { today } from '@/domain/format';
import { update } from '@/store/store';
import { toast } from '@/store/toast';

import { DateField } from './DateField';
import { Sheet } from './Sheet';
import { Button, Field, Input, Pills, Stepper } from './ui';

export function MatchSheet({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}) {
  const [date, setDate] = useState(today);
  const [opponent, setOpponent] = useState('');
  const [formation, setFormation] = useState(DEFAULT_FORMATION);
  const [goalsFor, setGoalsFor] = useState(0);
  const [goalsAgainst, setGoalsAgainst] = useState(0);
  const stepper = (set: typeof setGoalsFor) => (delta: number) =>
    set((v) => Math.max(0, v + delta));

  const save = () => {
    const name = opponent.trim();
    if (!name) return;
    update((s) => createMatch(s, { date, opponent: name, formation, goalsFor, goalsAgainst }));
    onClose();
    onCreated?.();
    toast('Nuova partita creata!');
  };

  return (
    <Sheet open={open} onClose={onClose} title="Nuova partita">
      <Field label="Avversario">
        <Input
          accessibilityLabel="Avversario"
          value={opponent}
          onChangeText={setOpponent}
          placeholder="Es. Atletico Bar Sport"
          returnKeyType="done"
        />
      </Field>
      <Field label="Data">
        <DateField value={date} onChange={setDate} />
      </Field>
      <Field label="Modulo">
        <Pills wrap options={FORMATION_OPTIONS} value={formation} onChange={setFormation} />
      </Field>
      <View style={styles.row}>
        <Field label="Gol nostri">
          <Stepper label="Gol nostri" value={goalsFor} onStep={stepper(setGoalsFor)} />
        </Field>
        <Field label="Gol avversari">
          <Stepper label="Gol avversari" value={goalsAgainst} onStep={stepper(setGoalsAgainst)} />
        </Field>
      </View>
      <Button
        title="Crea partita"
        variant="primary"
        disabled={!opponent.trim()}
        style={!opponent.trim() && styles.disabled}
        onPress={save}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-around' },
  disabled: { opacity: 0.4 },
});
