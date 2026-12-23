import type { CSSProperties } from 'react';

import { colors } from './theme';
import type { VoteSliderProps } from './VoteSlider';

/**
 * Cursore del browser: quello della libreria cambiava il voto appena si scorreva
 * il foglio partendo da lì. Lo stile di pista e pomello sta in public/index.html.
 */
export function VoteSlider({ value, color, onChange }: VoteSliderProps) {
  const filled = ((value - 1) / 9) * 100;
  return (
    <input
      type="range"
      className="voto"
      aria-label="Voto"
      min={1}
      max={10}
      step={0.1}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={
        {
          '--colore': color,
          '--pista': `linear-gradient(90deg, ${color} ${filled}%, ${colors.control} ${filled}%)`,
        } as CSSProperties
      }
    />
  );
}
