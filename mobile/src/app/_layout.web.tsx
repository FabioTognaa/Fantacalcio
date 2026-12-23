import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/components/theme';
import { Toast } from '@/components/Toast';
import { Button, Txt } from '@/components/ui';
import { useLoading } from '@/store/store';

const TABS = [
  { name: 'index', title: 'Campo', icon: 'sports-soccer' },
  { name: 'rosa', title: 'Rosa', icon: 'group' },
  { name: 'statistiche', title: 'Statistiche', icon: 'bar-chart' },
  { name: 'classifiche', title: 'Classifiche', icon: 'emoji-events' },
] as const;

export default function RootLayout() {
  const loading = useLoading();
  const insets = useSafeAreaInsets();
  if (loading === 'errore') {
    return (
      <View style={[styles.root, styles.error]}>
        <Txt size={18} weight="900">
          Non riesco a leggere i dati
        </Txt>
        <Txt color={colors.muted} style={styles.center}>
          Non è stato modificato nulla. Chiudi l’app e riaprila. Se il browser è in navigazione
          privata, usa una scheda normale.
        </Txt>
        <Button title="Riprova" variant="primary" onPress={() => window.location.reload()} />
      </View>
    );
  }
  if (loading) return <View style={styles.root} />;
  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelPosition: 'below-icon',
          tabBarStyle: {
            height: 60 + insets.bottom,
            backgroundColor: colors.card,
            borderTopColor: colors.border,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        }}>
        {TABS.map((t) => (
          <Tabs.Screen
            key={t.name}
            name={t.name}
            options={{
              title: t.title,
              tabBarIcon: ({ color }) => (
                <MaterialIcons name={t.icon} size={24} color={color as string} />
              ),
            }}
          />
        ))}
      </Tabs>
      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  error: { alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  center: { textAlign: 'center' },
});
