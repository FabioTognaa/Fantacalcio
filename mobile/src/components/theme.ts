export const colors = {
  bg: '#0b0e14',
  card: '#141923',
  cardElev: '#1b2230',
  border: '#252f42',
  /** Bordo dei controlli modificabili: 3:1 sullo sfondo. */
  control: '#64748b',
  text: '#f8fafc',
  muted: '#94a3b8',
  accent: '#10b981',
  onAccent: '#03150e',
  gold: '#facc15',
  amber: '#f59e0b',
  red: '#ef4444',
  redSoft: '#fca5a5',
  blue: '#38bdf8',
};

/** Colore del voto: stesse soglie ovunque. */
export function ratingColor(value: number): string {
  if (!value) return colors.muted;
  if (value >= 7) return colors.accent;
  if (value >= 6.3) return colors.blue;
  if (value >= 5.5) return colors.amber;
  return colors.red;
}
