import { StyleSheet, View } from 'react-native';

import * as actions from '@/domain/actions';
import { backupStatus } from '@/domain/backup';
import { plural } from '@/domain/format';
import { parseState } from '@/domain/state';
import type { AppState } from '@/domain/types';
import { pickBackup, shareBackup } from '@/platform/backup';
import { confirm } from '@/platform/confirm';
import {
  getState,
  markBackedUp,
  previousState,
  restore,
  useAppState,
  useBackupInfo,
} from '@/store/store';
import { toast } from '@/store/toast';

import { colors } from './theme';
import { Button, Card, Label, Txt } from './ui';

async function exportBackup() {
  try {
    const result = await shareBackup(JSON.stringify(getState()));
    const done = () => {
      markBackedUp();
      toast('Backup salvato!');
    };
    if (result === 'salvato') done();
    // Il sistema non dice se il file è stato davvero salvato: lo sa solo chi usa l'app.
    if (result === 'sconosciuto') {
      confirm('Backup salvato?', 'Conferma solo se hai salvato il file.', 'Sì, salvato', done);
    }
  } catch {
    toast('Errore durante il backup');
  }
}

function askRestore(next: AppState, title: string) {
  confirm(
    title,
    `Contiene ${plural(next.players.length, 'giocatore', 'giocatori')} e ${plural(next.matches.length, 'partita', 'partite')}. Sostituisce i dati attuali, che restano recuperabili con “Annulla ripristino”.`,
    'Ripristina',
    async () => {
      try {
        await restore(next);
        toast('Dati ripristinati!');
      } catch {
        toast('Ripristino non riuscito: i dati non sono cambiati');
      }
    },
  );
}

async function importBackup() {
  try {
    const json = await pickBackup();
    if (json === null) return;
    const next = parseState(json);
    if (!next) return toast('File di backup non valido');
    askRestore(next, 'Ripristinare il backup?');
  } catch {
    toast('Impossibile leggere il file');
  }
}

export function BackupCard() {
  const info = useBackupInfo();
  const previous = previousState();
  return (
    <Card>
      <Label>Backup</Label>
      <Txt size={13} color={info.changes ? colors.amber : colors.muted}>
        {backupStatus(info)}
      </Txt>
      <View style={styles.row}>
        <Button title="Salva backup" variant="primary" style={styles.flex} onPress={exportBackup} />
        <Button title="Importa" style={styles.flex} onPress={importBackup} />
      </View>
      {previous && (
        <Button
          title="Annulla ripristino"
          onPress={() => askRestore(previous, 'Tornare ai dati precedenti?')}
        />
      )}
    </Card>
  );
}

/** In Campo: compare a pagelle complete, o se dall'ultima volta sono rimaste modifiche da salvare. */
export function BackupReminder() {
  const match = actions.activeMatch(useAppState());
  const info = useBackupInfo();
  if (info.failed) {
    return (
      <Card style={[styles.reminder, styles.failed]}>
        <Txt size={13} weight="700" style={styles.flex}>
          Il telefono non riesce a salvare: chiudendo l’app perdi le ultime modifiche.
        </Txt>
        <Button title="Salva backup" variant="primary" onPress={exportBackup} />
      </Card>
    );
  }
  if (!info.changes || !(info.stale || (match && actions.isFullyRated(match)))) return null;
  return (
    <Card style={styles.reminder}>
      <Txt size={13} weight="700" style={styles.flex}>
        {backupStatus(info)}
      </Txt>
      <Button title="Salva backup" variant="primary" onPress={exportBackup} />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 8 },
  reminder: { flexDirection: 'row', alignItems: 'center', borderColor: colors.amber },
  failed: { borderColor: colors.red },
});
