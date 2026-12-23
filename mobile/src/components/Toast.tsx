import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/store/toast';

import { Txt } from './ui';

/** Sopra la barra delle schede; nei fogli in alto, per non coprire i pulsanti di salvataggio. */
export function Toast({ inSheet }: { inSheet?: boolean }) {
  const message = useToast();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View
      pointerEvents="none"
      style={[styles.box, inSheet ? { top: insets.top + 8 } : { bottom: insets.bottom + 92 }]}>
      <Txt size={13} weight="700" color="#d1fae5">
        {message}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '90%',
    backgroundColor: '#0c261c',
    borderColor: 'rgba(16,185,129,0.55)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
