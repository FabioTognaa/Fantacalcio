import { selectionAsync } from 'expo-haptics';
import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import logo from '../../assets/logo.png';
import { colors } from './theme';

export function tick() {
  if (Platform.OS !== 'web') selectionAsync().catch(() => {});
}

export function Txt({
  size = 14,
  weight = '600',
  color = colors.text,
  style,
  ...rest
}: TextProps & { size?: number; weight?: '600' | '700' | '800' | '900'; color?: string }) {
  return <Text {...rest} style={[{ fontSize: size, fontWeight: weight, color }, style]} />;
}

export const Label = ({ children }: { children: ReactNode }) => (
  <Txt size={11} weight="700" color={colors.muted} style={styles.label}>
    {children}
  </Txt>
);

type Variant = 'primary' | 'secondary' | 'danger';

export function Button({
  title,
  variant = 'secondary',
  style,
  onPress,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  title: string;
  variant?: Variant;
  style?: StyleProp<ViewStyle>;
}) {
  const color = { primary: colors.onAccent, secondary: colors.text, danger: colors.redSoft }[
    variant
  ];
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      onPress={(e) => {
        tick();
        onPress?.(e);
      }}
      style={({ pressed }) => [styles.button, styles[variant], pressed && styles.pressed, style]}>
      <Txt size={13} weight="800" color={color} numberOfLines={1}>
        {title}
      </Txt>
    </Pressable>
  );
}

export const Card = ({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) => <View style={[styles.card, style]}>{children}</View>;

export const Empty = ({ children }: { children: string }) => (
  <Txt size={13} color={colors.muted} style={styles.empty}>
    {children}
  </Txt>
);

export const Input = (props: TextInputProps) => (
  <TextInput
    placeholderTextColor={colors.muted}
    selectionColor={colors.accent}
    {...props}
    style={[styles.input, props.style]}
  />
);

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string | false;
  hint?: string | false;
  children: ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      {children}
      {error || hint ? (
        <Txt
          size={12}
          color={error ? colors.redSoft : colors.muted}
          accessibilityLiveRegion="polite">
          {error || hint}
        </Txt>
      ) : null}
    </View>
  );
}

export function Stepper({
  label,
  value,
  onStep,
  color = colors.accent,
}: {
  label: string;
  value: number;
  onStep: (delta: number) => void;
  color?: string;
}) {
  return (
    <View style={styles.stepper}>
      <StepButton sign="−" label={`${label}, diminuisci`} onPress={() => onStep(-1)} />
      <Txt size={20} weight="900" color={color} style={styles.stepValue}>
        {value}
      </Txt>
      <StepButton sign="+" label={`${label}, aumenta`} onPress={() => onStep(1)} />
    </View>
  );
}

export function StepButton({
  sign,
  label,
  onPress,
}: {
  sign: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={() => {
        tick();
        onPress();
      }}
      style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
      <Txt size={18} weight="900">
        {sign}
      </Txt>
    </Pressable>
  );
}

/** Interruttore: si tocca tutta la riga. */
export function Toggle({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      aria-checked={value}
      onPress={() => {
        tick();
        onChange(!value);
      }}
      style={styles.toggle}>
      <View style={styles.flex}>
        <Txt weight="700">{label}</Txt>
        {hint && !value ? (
          <Txt size={12} color={colors.muted}>
            {hint}
          </Txt>
        ) : null}
      </View>
      <View style={[styles.track, value && styles.trackOn]}>
        <View style={styles.thumb} />
      </View>
    </Pressable>
  );
}

/** Scelta singola a pillole: scorrevole, oppure a capo dentro i form. */
export function Pills<T extends string>({
  options,
  value,
  onChange,
  wrap,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  wrap?: boolean;
}) {
  const pills = options.map((o) => {
    const selected = o.value === value;
    return (
      <Pressable
        key={o.value}
        accessibilityRole="radio"
        aria-checked={selected}
        onPress={() => {
          tick();
          onChange(o.value);
        }}
        style={[styles.pill, selected && styles.pillOn]}>
        <Txt size={13} weight="700" color={selected ? colors.onAccent : colors.muted}>
          {o.label}
        </Txt>
      </Pressable>
    );
  });
  if (wrap)
    return (
      <View accessibilityRole="radiogroup" style={styles.pillsWrap}>
        {pills}
      </View>
    );
  return (
    <ScrollView
      horizontal
      accessibilityRole="radiogroup"
      showsHorizontalScrollIndicator={false}
      style={styles.pillsScroll}
      contentContainerStyle={styles.pills}>
      {pills}
    </ScrollView>
  );
}

/** Intestazione fissa + contenuto scorrevole, comune a tutte le schede. */
export function Screen({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right },
      ]}>
      <View style={styles.header}>
        <View aria-hidden>
          <Image source={logo} style={styles.logo} contentFit="contain" />
        </View>
        <View style={styles.flex}>
          <Txt
            size={21}
            weight="900"
            accessibilityRole="header"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}>
            {title}
          </Txt>
          <Txt size={12} color={colors.muted} numberOfLines={1}>
            {subtitle}
          </Txt>
        </View>
        {action}
      </View>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 65,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logo: { width: 34, height: 40 },
  content: { padding: 12, gap: 12, width: '100%', maxWidth: 780, alignSelf: 'center' },
  label: { textTransform: 'uppercase', letterSpacing: 0.5 },
  field: { gap: 6 },
  button: {
    minHeight: 44,
    minWidth: 44,
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  primary: { backgroundColor: colors.accent, borderColor: colors.accent },
  secondary: { backgroundColor: colors.cardElev, borderColor: colors.border },
  danger: { backgroundColor: 'rgba(239,68,68,0.14)', borderColor: 'rgba(239,68,68,0.35)' },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    borderCurve: 'continuous',
    padding: 12,
    gap: 10,
  },
  empty: { textAlign: 'center', paddingVertical: 14 },
  input: {
    minHeight: 46,
    backgroundColor: colors.bg,
    color: colors.text,
    borderColor: colors.control,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepValue: { minWidth: 26, textAlign: 'center', fontVariant: ['tabular-nums'] },
  stepButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardElev,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  track: {
    width: 50,
    height: 30,
    padding: 3,
    borderRadius: 15,
    backgroundColor: colors.control,
  },
  trackOn: { backgroundColor: colors.accent, alignItems: 'flex-end' },
  thumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  pillsScroll: { flexGrow: 0 },
  pills: { gap: 6 },
  pillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  pillOn: { backgroundColor: colors.accent, borderColor: colors.accent },
});
