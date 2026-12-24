import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { createMatch, deleteMatch, editMatch } from '@/domain/actions';
import { DEFAULT_FORMATION, FORMATION_OPTIONS } from '@/domain/formations';
import { clampCount, today } from '@/domain/format';
import type { Match } from '@/domain/types';
import { confirm } from '@/platform/confirm';
import { update } from '@/store/store';
import { toast } from '@/store/toast';

import { DateField } from './DateField';
import { Sheet } from './Sheet';
import { Button, Field, Input, Pills, Stepper } from './ui';

export function MatchSheet({
  open,
  onClose,
  onCreated,
  match,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
  /** Presente quando si corregge una partita esistente. */
  match?: Match | null;
}) {
  const [date, setDate] = useState(match?.date ?? today);
  const [opponent, setOpponent] = useState(match?.opponent ?? '');
  const [missing, setMissing] = useState(false);
  const [formation, setFormation] = useState(DEFAULT_FORMATION);
  const [goalsFor, setGoalsFor] = useState(0);
  const [goalsAgainst, setGoalsAgainst] = useState(0);
  const stepper = (set: typeof setGoalsFor) => (delta: number) => set((v) => clampCount(v + delta));

  const save = () => {
    const name = opponent.trim();
    if (!name) {
      setMissing(true);
      return toast('Manca il nome dell’avversario');
    }
    if (match) {
      update((s) => editMatch(s, match.id, { date, opponent: name }));
      onClose();
      toast('Partita aggiornata!');
      return;
    }
    update((s) => createMatch(s, { date, opponent: name, formation, goalsFor, goalsAgainst }));
    onClose();
    onCreated?.();
    toast('Nuova partita creata!');
  };

  const askDelete = () =>
    match &&
    confirm(
      'Eliminare la partita?',
      `Spariscono formazione, voti e gol contro ${match.opponent}. Non si può annullare.`,
      'Elimina',
      () => {
        onClose();
        update((s) => deleteMatch(s, match.id));
        toast('Partita eliminata');
      },
    );

  const dirty = match
    ? opponent !== match.opponent || date !== match.date
    : opponent.trim() !== '' || goalsFor + goalsAgainst > 0;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      dirty={dirty}
      title={match ? 'Modifica partita' : 'Nuova partita'}
      footer={
        <Button
          title={match ? 'Salva modifiche' : 'Crea partita'}
          variant="primary"
          style={styles.flex}
          onPress={save}
        />
      }>
      <Field
        label="Avversario"
        error={missing && !opponent.trim() && 'Scrivi il nome dell’avversario'}>
        <Input
          accessibilityLabel="Avversario"
          value={opponent}
          onChangeText={setOpponent}
          placeholder="Es. Atletico Bar Sport"
          returnKeyType="done"
          maxLength={50}
        />
      </Field>
      <Field label="Data">
        <DateField value={date} onChange={setDate} />
      </Field>
      {!match && (
        <>
          <Field label="Modulo">
            <Pills wrap options={FORMATION_OPTIONS} value={formation} onChange={setFormation} />
          </Field>
          <View style={styles.row}>
            <Field label="Gol nostri">
              <Stepper label="Gol nostri" value={goalsFor} onStep={stepper(setGoalsFor)} />
            </Field>
            <Field label="Gol avversari">
              <Stepper
                label="Gol avversari"
                value={goalsAgainst}
                onStep={stepper(setGoalsAgainst)}
              />
            </Field>
          </View>
        </>
      )}
      {match && <Button title="Elimina partita" variant="danger" onPress={askDelete} />}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-around' },
});
