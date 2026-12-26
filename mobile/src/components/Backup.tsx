import { StyleSheet, View } from 'react-native';

import * as actions from '@/domain/actions';
import { backupStatus } from '@/domain/backup';
import { formatDate, formatDateTime, plural } from '@/domain/format';
import { parseState } from '@/domain/state';
import type { AppState, Match } from '@/domain/types';
import { pickBackup, shareBackup } from '@/platform/backup';
import { confirm } from '@/platform/confirm';
import {
  getState,
  markBackedUp,
  previousState,
  restore,
  update,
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

/** Avvisa solo quando il telefono non riesce a salvare: i dati non sono al sicuro. */
export function SaveFailureWarning() {
  const info = useBackupInfo();
  if (!info.failed) return null;
  return (
    <Card style={[styles.reminder, styles.failed]}>
      <Txt size={13} weight="700" style={styles.flex}>
        Il telefono non riesce a salvare: chiudendo l’app perdi le ultime modifiche.
      </Txt>
      <Button title="Salva backup" variant="primary" onPress={exportBackup} />
    </Card>
  );
}

/** Copia locale della giornata aperta: nessun avviso, si fa quando si vuole. */
export function SaveDayCard({ match }: { match: Match }) {
  const saved = useAppState().savedDays.find((d) => d.matchId === match.id);
  return (
    <Card style={styles.dayCard}>
      <View style={styles.flex}>
        <Txt size={13} weight="800">
          Giornata {formatDate(match.date)}
        </Txt>
        <Txt size={12} color={colors.muted}>
          {saved ? `Salvata il ${formatDateTime(saved.savedAt)}` : 'Non ancora salvata sul telefono'}
        </Txt>
      </View>
      <Button
        title="Salva giornata"
        variant="primary"
        onPress={() => {
          update((s) => actions.saveDay(s));
          toast('Giornata salvata');
        }}
      />
    </Card>
  );
}

/** Giornate salvate: si possono riportare allo stato salvato o eliminare. */
export function SavedDaysCard() {
  const { savedDays, matches } = useAppState();
  const days = [...savedDays].sort((a, b) => b.match.date.localeCompare(a.match.date));
  return (
    <Card>
      <Label>Giornate salvate</Label>
      {days.length === 0 && (
        <Txt size={13} color={colors.muted}>
          Nessuna giornata salvata. Apri una giornata in Campo e tocca “Salva giornata”.
        </Txt>
      )}
      {days.map((d) => {
        const current = matches.some((m) => m.id === d.matchId);
        return (
          <View key={d.matchId} style={styles.day}>
            <View style={styles.flex}>
              <Txt size={14} weight="800" numberOfLines={1}>
                {formatDate(d.match.date)} • vs {d.match.opponent}
              </Txt>
              <Txt size={12} color={colors.muted}>
                {d.match.goalsFor}-{d.match.goalsAgainst} • salvata il {formatDateTime(d.savedAt)}
                {current ? '' : ' • eliminata dalla lista'}
              </Txt>
            </View>
            <Button
              title="Ripristina"
              onPress={() =>
                confirm(
                  'Ripristinare la giornata?',
                  `Sostituisce i dati attuali di questa partita con la copia salvata il ${formatDateTime(d.savedAt)}.`,
                  'Ripristina',
                  () => {
                    update((s) => actions.restoreDay(s, d.matchId));
                    toast('Giornata ripristinata');
                  },
                )
              }
            />
            <Button
              title="✕"
              variant="danger"
              accessibilityLabel={`Elimina la copia salvata di ${formatDate(d.match.date)}`}
              onPress={() =>
                confirm('Eliminare la copia salvata?', 'Non si può annullare.', 'Elimina', () => {
                  update((s) => actions.deleteDay(s, d.matchId));
                  toast('Copia eliminata');
                })
              }
            />
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 8 },
  reminder: { flexDirection: 'row', alignItems: 'center', borderColor: colors.amber },
  failed: { borderColor: colors.red },
  dayCard: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  day: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
});
