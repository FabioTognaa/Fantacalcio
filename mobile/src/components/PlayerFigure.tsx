import { Image } from 'expo-image';
import { View } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import type { Player } from '@/domain/types';

type Figure = Pick<Player, 'photo' | 'color' | 'number' | 'role'>;

/** Foto del giocatore o, se manca, la maglia disegnata con numero e ruolo. */
export function PlayerFigure({ player, height }: { player: Figure; height: number }) {
  const width = Math.round(height * 0.9);
  if (player.photo) {
    return (
      <View aria-hidden>
        <Image
          source={player.photo}
          style={{ width, height }}
          contentFit="contain"
          contentPosition="bottom"
        />
      </View>
    );
  }
  return (
    <Svg width={width} height={height} viewBox="0 0 64 72">
      <Path d="M22 24 C22 10, 42 10, 42 24 Z" fill="#1e293b" />
      <Circle cx={32} cy={20} r={10.5} fill="#f1d2b6" />
      <Path d="M22 18 C22 11, 42 11, 42 18 C38 15, 26 15, 22 18 Z" fill="#1e293b" />
      <Path
        d="M12 70 C12 46, 18 35, 26 33 L32 39 L38 33 C46 35, 52 46, 52 70 Z"
        fill={player.color}
      />
      <Path
        d="M26 33 L32 39 L38 33"
        fill="none"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <SvgText x={32} y={56} textAnchor="middle" fill="#fff" fontSize={15} fontWeight="900">
        {String(player.number || '')}
      </SvgText>
      <SvgText
        x={32}
        y={66}
        textAnchor="middle"
        fill="rgba(255,255,255,0.85)"
        fontSize={7}
        fontWeight="800">
        {player.role}
      </SvgText>
    </Svg>
  );
}
