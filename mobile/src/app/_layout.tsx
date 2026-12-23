import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/components/theme';
import { Toast } from '@/components/Toast';

const TABS = [
  { name: 'index', label: 'Campo', sf: 'sportscourt.fill', md: 'sports_soccer' },
  { name: 'rosa', label: 'Rosa', sf: 'person.2.fill', md: 'group' },
  { name: 'statistiche', label: 'Statistiche', sf: 'chart.bar.fill', md: 'bar_chart' },
  { name: 'classifiche', label: 'Classifiche', sf: 'trophy.fill', md: 'trophy' },
] as const;

export default function RootLayout() {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <NativeTabs
        backgroundColor={colors.card}
        tintColor={colors.accent}
        iconColor={{ default: colors.muted, selected: colors.accent }}
        labelStyle={{
          default: { color: colors.muted },
          selected: { color: colors.accent },
        }}
        indicatorColor="rgba(16,185,129,0.18)"
        labelVisibilityMode="labeled">
        {TABS.map((t) => (
          <NativeTabs.Trigger key={t.name} name={t.name}>
            <NativeTabs.Trigger.Icon sf={t.sf} md={t.md} />
            <NativeTabs.Trigger.Label>{t.label}</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        ))}
      </NativeTabs>
      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.bg } });
