import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { confirm } from '@/platform/confirm';

import { colors } from './theme';
import { Toast } from './Toast';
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
  dirty,
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  /** Ci sono modifiche non salvate: prima di chiudere si chiede conferma. */
  dirty?: boolean;
  /** Pulsanti sempre visibili sotto il contenuto, anche con la tastiera aperta. */
  footer?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const requestClose = () => {
    if (!dirty) return onClose();
    confirm('Scartare le modifiche?', 'Non sono state salvate.', 'Scarta', onClose);
  };
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={requestClose}
      statusBarTranslucent
      navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={styles.root}>
        <Pressable
          style={styles.backdrop}
          onPress={requestClose}
          accessible={false}
          importantForAccessibility="no"
        />
        <View
          accessibilityViewIsModal
          ref={(node) => {
            // Sul web Modal non accetta un nome accessibile: lo si mette sul suo elemento.
            const el = node as unknown as Element | null;
            if (Platform.OS === 'web') {
              el?.closest('[aria-modal]')?.setAttribute('aria-label', title);
            }
          }}
          style={[styles.sheet, { marginTop: insets.top + 24 }]}>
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
            <Button title="✕" accessibilityLabel="Chiudi" onPress={requestClose} />
          </View>
          <ScrollView
            style={styles.scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.content,
              { paddingBottom: footer ? 14 : insets.bottom + 20 },
            ]}>
            {children}
          </ScrollView>
          {footer ? (
            <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
      {open && <Toast inSheet />}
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
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  content: { paddingHorizontal: 16, gap: 14 },
});
