import { useState } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Sheet } from './Sheet';
import { colors } from './theme';
import { tick, Txt } from './ui';

export function Select({
  title,
  options,
  value,
  onChange,
  placeholder = 'Scegli',
  display,
  style,
}: {
  title: string;
  options: { value: string; label: string; hint?: string }[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Testo breve nel campo chiuso; l'elenco mostra sempre l'etichetta intera. */
  display?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const [open, setOpen] = useState(false);
  const label = options.find((o) => o.value === value)?.label ?? placeholder;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${label}`}
        onPress={() => setOpen(true)}
        style={[styles.field, style]}>
        <Txt size={14} weight="700" numberOfLines={1} style={styles.label}>
          {display ?? label}
        </Txt>
        <Txt size={11} color={colors.accent}>
          ▼
        </Txt>
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} title={title}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              aria-checked={selected}
              onPress={() => {
                tick();
                setOpen(false);
                onChange(o.value);
              }}
              style={[styles.option, selected && styles.selected]}>
              <Txt size={15} weight="700" color={selected ? colors.accent : colors.text}>
                {o.label}
              </Txt>
              {o.hint ? (
                <Txt size={12} color={colors.muted}>
                  {o.hint}
                </Txt>
              ) : null}
            </Pressable>
          );
        })}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.control,
    backgroundColor: colors.bg,
  },
  label: { flex: 1 },
  option: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  selected: { borderColor: colors.accent },
});
