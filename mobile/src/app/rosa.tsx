import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PlayerFigure } from '@/components/PlayerFigure';
import { PlayerSheet } from '@/components/PlayerSheet';
import { useSheet } from '@/components/Sheet';
import { colors } from '@/components/theme';
import { Button, Card, Empty, Label, Pills, Screen, tick, Txt } from '@/components/ui';
import { parseState, ROLES } from '@/domain/state';
import { playerStats } from '@/domain/stats';
import type { Player, Role } from '@/domain/types';
import { pickBackup, shareBackup } from '@/platform/backup';
import { confirm } from '@/platform/confirm';
import { getState, update, useAppState } from '@/store/store';
import { toast } from '@/store/toast';

type Filter = Role | 'Tutti';
const FILTERS = (['Tutti', ...ROLES] as Filter[]).map((value) => ({ value, label: value }));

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

export default function RosterScreen() {
  const { players, matches } = useAppState();
  const [filter, setFilter] = useState<Filter>('Tutti');
  const editor = useSheet<Player | null>();
  const visible = players.filter((p) => filter === 'Tutti' || p.role === filter);

  return (
    <>
      <Screen
        title="La rosa"
        subtitle={players.length === 1 ? '1 giocatore' : `${players.length} giocatori`}
        action={<Button title="+ Aggiungi" variant="primary" onPress={() => editor.show(null)} />}>
        <Pills options={FILTERS} value={filter} onChange={setFilter} />
        {visible.length === 0 && (
          <Card>
            <Empty>
              {players.length
                ? 'Nessun giocatore in questo ruolo.'
                : 'La rosa è vuota. Tocca “+ Aggiungi” per iniziare.'}
            </Empty>
          </Card>
        )}
        {visible.map((p) => {
          const st = playerStats(p.id, matches);
          return (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityLabel={`Modifica ${p.name}, ${p.role}, ${st.appearances} presenze, ${st.goals} gol, ${st.assists} assist`}
              onPress={() => {
                tick();
                editor.show(p);
              }}
              style={({ pressed }) => pressed && styles.pressed}>
              <Card style={styles.item}>
                <PlayerFigure player={p} height={54} />
                <View style={styles.flex}>
                  <Txt size={15} weight="800" numberOfLines={1}>
                    #{p.number} {p.name}
                  </Txt>
                  <Txt size={12} numberOfLines={1} color={colors.muted}>
                    <Txt size={12} weight="800" color={colors.accent}>
                      {p.role}
                    </Txt>
                    {p.nickname ? `  “${p.nickname}”` : ''}
                  </Txt>
                  <Txt size={12} color={colors.muted}>
                    {st.appearances} pres. • {st.goals} gol • {st.assists} assist
                    {st.mvps ? ` • ${st.mvps}★` : ''}
                  </Txt>
                </View>
                <Txt size={22} color={colors.muted}>
                  ›
                </Txt>
              </Card>
            </Pressable>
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
        players={players}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pressed: { opacity: 0.7 },
});
