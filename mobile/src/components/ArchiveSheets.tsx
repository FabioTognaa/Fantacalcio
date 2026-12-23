import { useState } from 'react';

import { archiveSeason } from '@/domain/actions';
import { formatDate } from '@/domain/format';
import type { Snapshot } from '@/domain/types';
import { update } from '@/store/store';
import { toast } from '@/store/toast';

import { Toggle } from './RatingSheet';
import { Sheet } from './Sheet';
import { StatsTable } from './StatsTable';
import { colors } from './theme';
import { Button, Field, Input, Txt } from './ui';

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
  return (
    <Sheet open={open} onClose={onClose} title="Chiudi e salva annata">
      <Txt size={13} color={colors.muted}>
        Salva una copia in sola lettura della stagione: rosa, foto, partite e statistiche.
      </Txt>
      <Field label="Nome stagione">
        <Input accessibilityLabel="Nome stagione" value={label} onChangeText={setLabel} />
      </Field>
      <Toggle
        label="Azzera le partite per la nuova annata (rosa e foto restano)"
        value={reset}
        onChange={setReset}
      />
      <Button
        title="Salva annata"
        variant="primary"
        onPress={() => {
          const name = label.trim() || 'Stagione archiviata';
          update((s) => archiveSeason(s, name, reset));
          onClose();
          toast(`"${name}" salvata in archivio!`);
        }}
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
      subtitle={`Sola lettura • ${formatDate(snapshot.savedAt)} • ${snapshot.matches.length} partite`}>
      <StatsTable players={snapshot.players} matches={snapshot.matches} />
    </Sheet>
  );
}
