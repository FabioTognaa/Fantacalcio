import { formatDate } from '@/domain/format';

import { colors } from './theme';

/** Selettore di data del browser (su iPhone è quello di sistema). */
export function DateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="date"
      aria-label={`Data: ${formatDate(value)}`}
      value={value}
      required
      onChange={(e) => e.target.value && onChange(e.target.value)}
      style={{
        appearance: 'none',
        boxSizing: 'border-box',
        width: '100%',
        minHeight: 46,
        padding: '0 12px',
        borderRadius: 12,
        border: `1px solid ${colors.control}`,
        background: colors.bg,
        color: colors.text,
        colorScheme: 'dark',
        font: '600 16px system-ui',
      }}
    />
  );
}
