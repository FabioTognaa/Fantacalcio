import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PlayerFigure } from '@/components/PlayerFigure';
import { PlayerSheet } from '@/components/PlayerSheet';
import { useSheet } from '@/components/Sheet';
import { colors } from '@/components/theme';
import { Button, Card, Empty, Label, Pills, Screen, Txt } from '@/components/ui';
import { deletePlayer, setPhoto } from '@/domain/actions';
import { parseState, ROLES } from '@/domain/state';
import { playerStats } from '@/domain/stats';
import type { Player, Role } from '@/domain/types';
import { pickBackup, shareBackup } from '@/platform/backup';
import { confirm } from '@/platform/confirm';
import { pickPhoto } from '@/platform/photo';
import { getState, update, useAppState } from '@/store/store';
import { toast } from '@/store/toast';

type Filter = Role | 'Tutti';
const FILTERS = (['Tutti', ...ROLES] as Filter[]).map((value) => ({ value, label: value }));

async function changePhoto(id: string) {
  try {
    const photo = await pickPhoto();
    if (!photo) return;
    update((s) => setPhoto(s, id, photo));
    toast('Foto salvata!');
  } catch {
    toast('Impossibile usare questa foto');
  }
}

async function exportBackup() {
  try {
    await shareBackup(JSON.stringify(getState()));
  } catch {
    toast('Errore durante il backup');
  }
}

async function importBackup() {
  try {
    const json = await pickBackup();
    if (json === null) return;
    const next = parseState(json);
    if (!next) return toast('File di backup non valido');
    confirm(
      'Ripristinare il backup?',
      `Contiene ${next.players.length} giocatori e ${next.matches.length} partite. Sostituisce tutti i dati attuali.`,
      'Ripristina',
      () => {
        update(() => next);
        toast('Backup ripristinato!');
      },
    );
  } catch {
    toast('Impossibile leggere il file');
  }
}

function askDelete(player: Player) {
  confirm(
    `Eliminare ${player.name}?`,
    'Sparisce dalla rosa e dalle formazioni. Non si può annullare.',
    'Elimina',
    () => {
      update((s) => deletePlayer(s, player.id));
      toast('Giocatore rimosso');
    },
  );
}

export default function RosterScreen() {
  const { players, matches } = useAppState();
  const [filter, setFilter] = useState<Filter>('Tutti');
  const editor = useSheet<Player | null>();
  const visible = players.filter((p) => filter === 'Tutti' || p.role === filter);
  const nextNumber = Math.min(99, Math.max(0, ...players.map((p) => p.number)) + 1);

  return (
    <>
      <Screen
        title="La rosa"
        subtitle="Tocca una figura per la foto"
        action={<Button title="+ Aggiungi" variant="primary" onPress={() => editor.show(null)} />}>
        <Pills options={FILTERS} value={filter} onChange={setFilter} />
        {visible.length === 0 && (
          <Card>
            <Empty>Nessun giocatore in questo ruolo.</Empty>
          </Card>
        )}
        {visible.map((p) => {
          const st = playerStats(p.id, matches);
          return (
            <Card key={p.id} style={styles.item}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Cambia foto di ${p.name}`}
                onPress={() => changePhoto(p.id)}>
                <PlayerFigure player={p} height={54} />
              </Pressable>
              <View style={styles.flex}>
                <Txt size={14} weight="800" numberOfLines={1}>
                  #{p.number} {p.name}
                </Txt>
                <Txt size={12} numberOfLines={1} color={colors.muted}>
                  <Txt size={12} weight="800" color={colors.accent}>
                    {p.role}
                  </Txt>
                  {p.nickname ? `  “${p.nickname}”` : ''}
                </Txt>
                <Txt size={12} color={colors.muted}>
                  {st.appearances}P • {st.goals}G • {st.assists}A{st.mvps ? ` • ${st.mvps}★` : ''}
                </Txt>
              </View>
              <Button
                title="✎"
                accessibilityLabel={`Modifica ${p.name}`}
                style={styles.icon}
                onPress={() => editor.show(p)}
              />
              <Button
                title="✕"
                variant="danger"
                accessibilityLabel={`Elimina ${p.name}`}
                style={styles.icon}
                onPress={() => askDelete(p)}
              />
            </Card>
          );
        })}

        <Card>
          <Label>Backup</Label>
          <Txt size={13} color={colors.muted}>
            Foto, rosa, giornate e archivio in un file .json, compatibile con la versione web.
          </Txt>
          <View style={styles.row}>
            <Button title="Esporta" style={styles.flex} onPress={exportBackup} />
            <Button title="Importa" style={styles.flex} onPress={importBackup} />
          </View>
        </Card>
      </Screen>
      <PlayerSheet
        key={editor.session}
        open={editor.open}
        onClose={editor.close}
        player={editor.target}
        nextNumber={nextNumber}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { width: 44, paddingHorizontal: 0 },
});
