import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, StyleSheet, View } from 'react-native';

import { formatDate, toDateKey } from '@/domain/format';

import { Button } from './ui';

/** Selettore di data di sistema: compatto su iOS, finestra di dialogo su Android. */
export function DateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const date = new Date(`${value}T12:00:00`);
  if (Platform.OS === 'ios') {
    return (
      <View style={styles.ios}>
        <DateTimePicker
          value={date}
          mode="date"
          display="compact"
          locale="it-IT"
          themeVariant="dark"
          onChange={(_, d) => d && onChange(toDateKey(d))}
        />
      </View>
    );
  }
  return (
    <Button
      title={formatDate(value)}
      accessibilityLabel={`Data: ${formatDate(value)}`}
      onPress={() =>
        DateTimePickerAndroid.open({
          value: date,
          mode: 'date',
          onChange: (event, d) => event.type === 'set' && d && onChange(toDateKey(d)),
        })
      }
    />
  );
}

const styles = StyleSheet.create({ ios: { alignItems: 'flex-start' } });
