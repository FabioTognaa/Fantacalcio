import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AssignSheet } from '@/components/AssignSheet';
import { SaveDayCard, SaveFailureWarning } from '@/components/Backup';
import { InstallHint } from '@/components/InstallHint';
import { MatchSheet } from '@/components/MatchSheet';
import { Pitch } from '@/components/Pitch';
import { PlayerFigure } from '@/components/PlayerFigure';
import { RatingSheet } from '@/components/RatingSheet';
import { Select } from '@/components/Select';
import { useSheet } from '@/components/Sheet';
import { colors } from '@/components/theme';
import { Button, Card, Empty, Label, Screen, Stepper, tick, Txt } from '@/components/ui';
import * as actions from '@/domain/actions';
import { FORMATION_OPTIONS, type Slot } from '@/domain/formations';
import { formatDate, formatRating, shortName } from '@/domain/format';
import type { Match, Player } from '@/domain/types';
import { confirm } from '@/platform/confirm';
import { update, useAppState } from '@/store/store';
import { toast } from '@/store/toast';

function askFormation(match: Match, formation: string) {
  const change = () => update((s) => actions.changeFormation(s, formation));
  const benched = actions.benchedBy(match, formation);
  if (!benched) return change();
  confirm(
    `Passare al ${formation}?`,
    benched === 1
      ? 'Un titolare va in panchina.'
      : `${benched} titolari vanno in panchina e tornando indietro andranno rimessi in campo a mano.`,
    'Cambia modulo',
    change,
  );
}

export default function PitchScreen() {
  const state = useAppState();
  const { fontScale } = useWindowDimensions();
  const match = actions.activeMatch(state);
  const matchSheet = useSheet<Match | null>();
  const assigned = match ? actions.assignedGoals(match) : 0;
  const source = actions.lineupSource(state);
  const rating = useSheet<{ player: Player; slot: string | null }>();
  const assign = useSheet<Slot>();

  const onPitch = match ? actions.onPitchIds(match) : new Set<string>();
  const bench = state.players.filter((p) => !onPitch.has(p.id));

  return (
    <>
      <Screen
        title="Pontardeto"
        subtitle={state.seasonLabel}
        action={
          <Button title="+ Partita" variant="primary" onPress={() => matchSheet.show(null)} />
        }>
        <InstallHint />
        <SaveFailureWarning />
        {!match ? (
          <Card>
            <Empty>Nessuna partita. Tocca “+ Partita” per iniziare.</Empty>
          </Card>
        ) : (
          <>
            <Card>
              <View style={styles.row}>
                <Select
                  title="Giornata"
                  style={styles.flex}
                  value={match.id}
                  display={formatDate(match.date).replace(/\/\d\d(\d\d)$/, '/$1')}
                  options={state.matches.map((m) => ({
                    value: m.id,
                    label: `${formatDate(m.date)} • vs ${m.opponent}`,
                  }))}
                  onChange={(id) => update((s) => actions.selectMatch(s, id))}
                />
                <Select
                  title="Modulo"
                  style={{ width: 98 * Math.min(fontScale, 1.5) }}
                  value={match.formation}
                  options={FORMATION_OPTIONS}
                  onChange={(f) => askFormation(match, f)}
                />
                <Button
                  title="✎"
                  accessibilityLabel="Modifica o elimina la partita"
                  style={styles.edit}
                  onPress={() => matchSheet.show(match)}
                />
              </View>
              <View style={styles.score}>
                <View style={styles.team}>
                  <Txt size={13} weight="800">
                    Noi
                  </Txt>
                  <Stepper
                    label="Gol nostri"
                    value={match.goalsFor}
                    onStep={(d) => update((s) => actions.adjustScore(s, 'goalsFor', d))}
                  />
                </View>
                <View style={styles.team}>
                  <Txt size={13} weight="800" numberOfLines={1}>
                    {match.opponent}
                  </Txt>
                  <Stepper
                    label="Gol avversari"
                    value={match.goalsAgainst}
                    color={colors.text}
                    onStep={(d) => update((s) => actions.adjustScore(s, 'goalsAgainst', d))}
                  />
                </View>
              </View>
              {assigned > match.goalsFor && (
                <Txt size={12} color={colors.amber} style={styles.center}>
                  Nelle pagelle ci sono {assigned} gol, nel risultato {match.goalsFor}
                </Txt>
              )}
            </Card>

            <SaveDayCard match={match} />

            {source && (
              <Button
                title={`Riprendi la formazione vs ${source.opponent}`}
                onPress={() => {
                  update((s) => actions.copyLineup(s, source));
                  toast('Formazione ripresa: controlla i titolari');
                }}
              />
            )}

            <Pitch
              match={match}
              players={state.players}
              onSlot={(slot, player) =>
                player ? rating.show({ player, slot: slot.slot }) : assign.show(slot)
              }
            />

            <Card>
              <Label>Panchina e subentrati</Label>
              {bench.length === 0 ? (
                <Empty>Tutti i giocatori sono titolari.</Empty>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.bench}>
                  {bench.map((p) => {
                    const r = match.ratings[p.id];
                    const entered = r?.status === 'Subentrato';
                    const info = entered ? formatRating(r.rating) : p.role;
                    return (
                      <Pressable
                        key={p.id}
                        accessibilityRole="button"
                        accessibilityLabel={`${p.name}, ${entered ? `entrato, voto ${info}` : 'in panchina'}`}
                        onPress={() => {
                          tick();
                          rating.show({ player: p, slot: null });
                        }}
                        style={[styles.benchCard, entered && styles.entered]}>
                        <PlayerFigure player={p} height={46} />
                        <Txt size={11} weight="800" numberOfLines={1}>
                          {shortName(p, state.players)}
                        </Txt>
                        <Txt size={11} weight="800" color={entered ? colors.accent : colors.muted}>
                          {info}
                        </Txt>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}
            </Card>
          </>
        )}
      </Screen>

      <MatchSheet
        key={`m${matchSheet.session}`}
        open={matchSheet.open}
        onClose={matchSheet.close}
        match={matchSheet.target}
      />
      {match && rating.target && (
        <RatingSheet
          key={`r${rating.session}`}
          open={rating.open}
          onClose={rating.close}
          match={match}
          players={state.players}
          player={rating.target.player}
          slot={rating.target.slot}
        />
      )}
      {match && assign.target && (
        <AssignSheet
          key={`a${assign.session}`}
          open={assign.open}
          onClose={assign.close}
          match={match}
          players={state.players}
          slot={assign.target}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 8 },
  edit: { paddingHorizontal: 0 },
  center: { textAlign: 'center' },
  score: { flexDirection: 'row', justifyContent: 'space-around', gap: 10 },
  team: { flex: 1, alignItems: 'center', gap: 6 },
  bench: { gap: 8 },
  benchCard: {
    width: 84,
    alignItems: 'center',
    gap: 2,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  entered: { borderColor: colors.accent },
});
