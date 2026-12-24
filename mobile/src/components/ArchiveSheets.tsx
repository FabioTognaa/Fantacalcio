import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { archiveSeason } from '@/domain/actions';
import { formatDate, plural } from '@/domain/format';
import type { Snapshot } from '@/domain/types';
import { confirm } from '@/platform/confirm';
import { update } from '@/store/store';
import { toast } from '@/store/toast';

import { Sheet } from './Sheet';
import { StatsTable } from './StatsTable';
import { colors } from './theme';
import { Button, Field, Input, Label, Toggle, Txt } from './ui';

export function ArchiveSheet({
  open,
  onClose,
  seasonLabel,
}: {
  open: boolean;
  onClose: () => void;
  seasonLabel: string;
}) {
  const [label, setLabel] = useState(seasonLabel);
  const [reset, setReset] = useState(false);
  const name = label.trim() || 'Stagione archiviata';
  const archive = () => {
    update((s) => archiveSeason(s, name, reset));
    onClose();
    toast(`"${name}" salvata in archivio!`);
  };
  const save = () => {
    if (!reset) return archive();
    confirm(
      'Iniziare una nuova stagione?',
      `Le partite passano nell’archivio in sola lettura e si riparte da zero. Rosa e foto restano.`,
      'Inizia',
      archive,
    );
  };
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Chiudi e salva annata"
      footer={<Button title="Salva annata" variant="primary" style={styles.flex} onPress={save} />}>
      <Txt size={13} color={colors.muted}>
        Salva una copia in sola lettura della stagione: rosa, foto, partite e statistiche.
      </Txt>
      <Field label="Nome stagione">
        <Input
          accessibilityLabel="Nome stagione"
          value={label}
          onChangeText={setLabel}
          maxLength={40}
        />
      </Field>
      <Toggle
        label="Inizia una nuova stagione"
        hint="Azzera le partite; rosa e foto restano"
        value={reset}
        onChange={setReset}
      />
    </Sheet>
  );
}

export function SnapshotSheet({
  open,
  onClose,
  snapshot,
}: {
  open: boolean;
  onClose: () => void;
  snapshot: Snapshot;
}) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={snapshot.label}
      subtitle={`Sola lettura • ${formatDate(snapshot.savedAt)} • ${plural(snapshot.matches.length, 'partita', 'partite')}`}>
      <StatsTable players={snapshot.players} matches={snapshot.matches} />
      {snapshot.matches.length > 0 && (
        <View style={styles.results}>
          <Label>Risultati</Label>
          {snapshot.matches.map((m) => (
            <View key={m.id} style={styles.result}>
              <Txt size={12} color={colors.muted} style={styles.date}>
                {formatDate(m.date)}
              </Txt>
              <Txt size={13} weight="700" style={styles.flex}>
                {m.opponent}
              </Txt>
              <Txt size={14} weight="900" color={colors.accent}>
                {m.goalsFor} - {m.goalsAgainst}
              </Txt>
            </View>
          ))}
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  results: { gap: 8 },
  date: { width: 72, fontVariant: ['tabular-nums'] },
  result: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
