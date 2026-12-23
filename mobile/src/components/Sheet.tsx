import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from './theme';
import { Button, Txt } from './ui';

/**
 * Stato di un foglio. Il bersaglio resta montato durante l'animazione di chiusura;
 * `session` va usato come `key` così ogni apertura riparte da una bozza pulita.
 */
export function useSheet<T>() {
  const [sheet, setSheet] = useState<{ target: T | null; open: boolean; session: number }>({
    target: null,
    open: false,
    session: 0,
  });
  return {
    ...sheet,
    show: (target: T) => setSheet((s) => ({ target, open: true, session: s.session + 1 })),
    close: () => setSheet((s) => ({ ...s, open: false })),
  };
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  leading,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Chiudi" />
        <View style={[styles.sheet, { marginTop: insets.top + 24 }]}>
          <View style={styles.header}>
            {leading}
            <View style={styles.flex}>
              <Txt size={18} weight="900" accessibilityRole="header">
                {title}
              </Txt>
              {subtitle ? (
                <Txt size={12} color={colors.muted}>
                  {subtitle}
                </Txt>
              ) : null}
            </View>
            <Button title="✕" accessibilityLabel="Chiudi" onPress={onClose} />
          </View>
          <ScrollView
            style={styles.scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    flexShrink: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderCurve: 'continuous',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, paddingBottom: 12 },
  flex: { flex: 1 },
  scroll: { flexGrow: 0 },
  content: { paddingHorizontal: 16, gap: 14 },
});
