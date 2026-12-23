import Slider from '@react-native-community/slider';

import { colors } from './theme';

export type VoteSliderProps = { value: number; color: string; onChange: (value: number) => void };

export const VoteSlider = ({ value, color, onChange }: VoteSliderProps) => (
  <Slider
    accessibilityLabel="Voto"
    minimumValue={1}
    maximumValue={10}
    step={0.1}
    value={value}
    onValueChange={onChange}
    minimumTrackTintColor={color}
    maximumTrackTintColor={colors.control}
    thumbTintColor={color}
    style={{ width: '100%', height: 44 }}
  />
);
