import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ArchiveSheet, SnapshotSheet } from '@/components/ArchiveSheets';
import { MatchSheet } from '@/components/MatchSheet';
import { CardIcon } from '@/components/Pitch';
import { Select } from '@/components/Select';
import { useSheet } from '@/components/Sheet';
import { Row, StatsTable } from '@/components/StatsTable';
import { colors, ratingColor } from '@/components/theme';
import { Button, Card, Empty, Pills, Screen, Txt } from '@/components/ui';
import { activeMatch, deleteSnapshot, selectMatch } from '@/domain/actions';
import { formatDate, formatRating, plural, shortName } from '@/domain/format';
import { teamTotals } from '@/domain/stats';
import type { AppState, Snapshot } from '@/domain/types';
import { confirm } from '@/platform/confirm';
import { update, useAppState } from '@/store/store';
import { toast } from '@/store/toast';

type Section = 'giornata' | 'stagione' | 'archivio';
const SECTIONS: { value: Section; label: string }[] = [
  { value: 'giornata', label: 'Giornata' },
  { value: 'stagione', label: 'Stagione' },
  { value: 'archivio', label: 'Archivio' },
];

const MATCH_WIDTHS = [44, 34, 44, 38];

export default function StatsScreen() {
  const state = useAppState();
  const [section, setSection] = useState<Section>('giornata');
  const newMatch = useSheet<true>();
  return (
    <>
      <Screen
        title="Statistiche"
        subtitle={state.seasonLabel}
        action={<Button title="+ Partita" variant="primary" onPress={() => newMatch.show(true)} />}>
        <Pills options={SECTIONS} value={section} onChange={setSection} />
        {section === 'giornata' && <MatchDay state={state} />}
        {section === 'stagione' && <Season state={state} />}
        {section === 'archivio' && <Archive state={state} />}
      </Screen>
      <MatchSheet
        key={newMatch.session}
        open={newMatch.open}
        onClose={newMatch.close}
        onCreated={() => router.navigate('/')}
      />
    </>
  );
}

function MatchDay({ state }: { state: AppState }) {
  const match = activeMatch(state);
  if (!match) {
    return (
      <Card>
        <Empty>Nessuna partita salvata. Tocca “+ Partita” per iniziare.</Empty>
      </Card>
    );
  }

  const diff = match.goalsFor - match.goalsAgainst;
  const result =
    diff > 0
      ? { text: 'Vittoria', color: colors.accent }
      : diff < 0
        ? { text: 'Sconfitta', color: '#f87171' }
        : { text: 'Pareggio', color: colors.amber };
  const mvp = state.players.find((p) => p.id === match.mvpId);
  const rows = state.players
    .flatMap((p) => {
      const r = match.ratings[p.id];
      return r && r.status !== 'Panchina' ? [{ p, r }] : [];
    })
    .sort((a, b) => b.r.rating - a.r.rating || a.p.name.localeCompare(b.p.name));

  return (
    <>
      <Select
        title="Giornata"
        value={match.id}
        options={state.matches.map((m) => ({
          value: m.id,
          label: `${formatDate(m.date)} • vs ${m.opponent} (${m.goalsFor}-${m.goalsAgainst})`,
        }))}
        onChange={(id) => update((s) => selectMatch(s, id))}
      />
      <Card>
        <View style={styles.between}>
          <Txt size={13} weight="900" color={result.color}>
            {result.text}
          </Txt>
          <Txt size={12} color={colors.muted}>
            {formatDate(match.date)} • Modulo {match.formation}
          </Txt>
        </View>
        <View style={styles.between}>
          <Txt size={17} weight="800" numberOfLines={2} style={styles.flex}>
            Noi vs {match.opponent}
          </Txt>
          <Txt size={24} weight="900" color={result.color}>
            {match.goalsFor} - {match.goalsAgainst}
          </Txt>
        </View>
        {mvp && (
          <Txt size={13} weight="800" color={colors.gold}>
            ★ MVP: {mvp.name}
          </Txt>
        )}
      </Card>
      <Card>
        {rows.length === 0 ? (
          <Empty>Nessuna presenza registrata.</Empty>
        ) : (
          <View>
            <Row
              head
              widths={MATCH_WIDTHS}
              cells={['Giocatore', 'Voto', 'Gol', 'Assist', 'Cart.']}
            />
            {rows.map(({ p, r }) => (
              <Row
                key={p.id}
                widths={MATCH_WIDTHS}
                label={`${p.name}: voto ${formatRating(r.rating)}, ${r.goals} gol, ${r.assists} assist${r.card === 'none' ? '' : r.card === 'yellow' ? ', ammonito' : ', espulso'}`}
                cells={[
                  <Txt key="n" size={13} weight="800" numberOfLines={1} style={styles.flex}>
                    {shortName(p, state.players)}{' '}
                    <Txt size={11} color={colors.muted}>
                      {r.status === 'Subentrato' ? 'Sub' : p.role}
                    </Txt>
                  </Txt>,
                  <Txt key="v" size={13} weight="900" color={ratingColor(r.rating)}>
                    {formatRating(r.rating)}
                  </Txt>,
                  r.goals,
                  r.assists,
                  r.card === 'none' ? '-' : <CardIcon key="c" card={r.card} />,
                ]}
              />
            ))}
          </View>
        )}
      </Card>
    </>
  );
}

function Season({ state }: { state: AppState }) {
  const totals = teamTotals(state.matches);
  const kpis = [
    { label: 'Partite', value: totals.matches, color: colors.accent },
    { label: 'Gol fatti', value: totals.goals, color: colors.accent },
    { label: 'Assist', value: totals.assists, color: colors.blue },
    {
      label: 'Media squadra',
      value: totals.average ? totals.average.toFixed(2) : '-',
      color: colors.gold,
    },
  ];
  return (
    <>
      <View style={styles.kpis}>
        {kpis.map((k) => (
          <Card key={k.label} style={styles.kpi}>
            <Txt size={24} weight="900" color={k.color}>
              {k.value}
            </Txt>
            <Txt size={12} weight="700" color={colors.muted}>
              {k.label}
            </Txt>
          </Card>
        ))}
      </View>
      <Card>
        <StatsTable players={state.players} matches={state.matches} />
      </Card>
    </>
  );
}

function Archive({ state }: { state: AppState }) {
  const archive = useSheet<true>();
  const viewer = useSheet<Snapshot>();
  return (
    <>
      <Card>
        <Txt size={14} weight="800">
          Fine stagione
        </Txt>
        <Txt size={13} color={colors.muted}>
          Congela la stagione corrente nell’archivio.
        </Txt>
        <Button
          title="Chiudi e salva annata"
          variant="primary"
          onPress={() =>
            state.matches.length ? archive.show(true) : toast('Non ci sono partite da archiviare')
          }
        />
      </Card>
      {state.snapshots.length === 0 && (
        <Card>
          <Empty>Nessuna annata archiviata al momento.</Empty>
        </Card>
      )}
      {state.snapshots.map((s) => (
        <Card key={s.id} style={styles.snapshot}>
          <View style={styles.flex}>
            <Txt size={15} weight="800">
              {s.label}
            </Txt>
            <Txt size={12} color={colors.muted}>
              {formatDate(s.savedAt)} • {plural(s.matches.length, 'partita', 'partite')} •{' '}
              {plural(s.players.length, 'giocatore', 'giocatori')}
            </Txt>
          </View>
          <Button title="Apri" onPress={() => viewer.show(s)} />
          <Button
            title="✕"
            variant="danger"
            accessibilityLabel={`Elimina ${s.label}`}
            onPress={() =>
              confirm(`Eliminare ${s.label}?`, 'Non si può annullare.', 'Elimina', () => {
                update((x) => deleteSnapshot(x, s.id));
                toast('Annata eliminata');
              })
            }
          />
        </Card>
      ))}
      <ArchiveSheet
        key={`a${archive.session}`}
        open={archive.open}
        onClose={archive.close}
        seasonLabel={state.seasonLabel}
      />
      {viewer.target && (
        <SnapshotSheet open={viewer.open} onClose={viewer.close} snapshot={viewer.target} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpi: { flexGrow: 1, flexBasis: '45%', alignItems: 'center', gap: 2 },
  snapshot: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
