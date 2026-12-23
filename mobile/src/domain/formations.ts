import type { Role } from './types';

export interface Slot {
  slot: string;
  role: Role;
  /** Posizione sul campo in percentuale. */
  x: number;
  y: number;
}

export const DEFAULT_FORMATION = '4-3-3';

export const FORMATIONS: Record<string, Slot[]> = {
  '4-3-3': [
    { slot: 'GK', role: 'POR', x: 50, y: 92 },
    { slot: 'LB', role: 'DIF', x: 13, y: 71 },
    { slot: 'LCB', role: 'DIF', x: 37.5, y: 75 },
    { slot: 'RCB', role: 'DIF', x: 62.5, y: 75 },
    { slot: 'RB', role: 'DIF', x: 87, y: 71 },
    { slot: 'LCM', role: 'CEN', x: 19, y: 45 },
    { slot: 'CM', role: 'CEN', x: 50, y: 51 },
    { slot: 'RCM', role: 'CEN', x: 81, y: 45 },
    { slot: 'LW', role: 'ATT', x: 18, y: 20 },
    { slot: 'ST', role: 'ATT', x: 50, y: 13 },
    { slot: 'RW', role: 'ATT', x: 82, y: 20 }
  ],
  '4-4-2': [
    { slot: 'GK', role: 'POR', x: 50, y: 92 },
    { slot: 'LB', role: 'DIF', x: 13, y: 71 },
    { slot: 'LCB', role: 'DIF', x: 37.5, y: 75 },
    { slot: 'RCB', role: 'DIF', x: 62.5, y: 75 },
    { slot: 'RB', role: 'DIF', x: 87, y: 71 },
    { slot: 'LM', role: 'CEN', x: 13, y: 45 },
    { slot: 'LCM', role: 'CEN', x: 37.5, y: 50 },
    { slot: 'RCM', role: 'CEN', x: 62.5, y: 50 },
    { slot: 'RM', role: 'CEN', x: 87, y: 45 },
    { slot: 'LST', role: 'ATT', x: 32, y: 18 },
    { slot: 'RST', role: 'ATT', x: 68, y: 18 }
  ],
  '4-2-3-1': [
    { slot: 'GK', role: 'POR', x: 50, y: 92 },
    { slot: 'LB', role: 'DIF', x: 13, y: 71 },
    { slot: 'LCB', role: 'DIF', x: 37.5, y: 75 },
    { slot: 'RCB', role: 'DIF', x: 62.5, y: 75 },
    { slot: 'RB', role: 'DIF', x: 87, y: 71 },
    { slot: 'LDM', role: 'CEN', x: 34, y: 54 },
    { slot: 'RDM', role: 'CEN', x: 66, y: 54 },
    { slot: 'LAM', role: 'CEN', x: 16, y: 31 },
    { slot: 'CAM', role: 'CEN', x: 50, y: 34 },
    { slot: 'RAM', role: 'CEN', x: 84, y: 31 },
    { slot: 'ST', role: 'ATT', x: 50, y: 12 }
  ],
  '4-3-1-2': [
    { slot: 'GK', role: 'POR', x: 50, y: 92 },
    { slot: 'LB', role: 'DIF', x: 13, y: 71 },
    { slot: 'LCB', role: 'DIF', x: 37.5, y: 75 },
    { slot: 'RCB', role: 'DIF', x: 62.5, y: 75 },
    { slot: 'RB', role: 'DIF', x: 87, y: 71 },
    { slot: 'LCM', role: 'CEN', x: 19, y: 51 },
    { slot: 'CM', role: 'CEN', x: 50, y: 55 },
    { slot: 'RCM', role: 'CEN', x: 81, y: 51 },
    { slot: 'CAM', role: 'CEN', x: 50, y: 33 },
    { slot: 'LST', role: 'ATT', x: 30, y: 14 },
    { slot: 'RST', role: 'ATT', x: 70, y: 14 }
  ],
  '3-5-2': [
    { slot: 'GK', role: 'POR', x: 50, y: 92 },
    { slot: 'LCB', role: 'DIF', x: 22, y: 72 },
    { slot: 'CB', role: 'DIF', x: 50, y: 76 },
    { slot: 'RCB', role: 'DIF', x: 78, y: 72 },
    { slot: 'LWB', role: 'CEN', x: 12, y: 40 },
    { slot: 'LCM', role: 'CEN', x: 33, y: 54 },
    { slot: 'CM', role: 'CEN', x: 50, y: 37 },
    { slot: 'RCM', role: 'CEN', x: 67, y: 54 },
    { slot: 'RWB', role: 'CEN', x: 88, y: 40 },
    { slot: 'LST', role: 'ATT', x: 32, y: 17 },
    { slot: 'RST', role: 'ATT', x: 68, y: 17 }
  ],
  '5-3-2': [
    { slot: 'GK', role: 'POR', x: 50, y: 92 },
    { slot: 'LWB', role: 'DIF', x: 10, y: 67 },
    { slot: 'LCB', role: 'DIF', x: 30, y: 75 },
    { slot: 'CB', role: 'DIF', x: 50, y: 75 },
    { slot: 'RCB', role: 'DIF', x: 70, y: 75 },
    { slot: 'RWB', role: 'DIF', x: 90, y: 67 },
    { slot: 'LCM', role: 'CEN', x: 21, y: 44 },
    { slot: 'CM', role: 'CEN', x: 50, y: 49 },
    { slot: 'RCM', role: 'CEN', x: 79, y: 44 },
    { slot: 'LST', role: 'ATT', x: 32, y: 17 },
    { slot: 'RST', role: 'ATT', x: 68, y: 17 }
  ],
  '2-3-1': [
    { slot: 'GK', role: 'POR', x: 50, y: 92 },
    { slot: 'LD', role: 'DIF', x: 28, y: 69 },
    { slot: 'RD', role: 'DIF', x: 72, y: 69 },
    { slot: 'LM', role: 'CEN', x: 18, y: 45 },
    { slot: 'CM', role: 'CEN', x: 50, y: 48 },
    { slot: 'RM', role: 'CEN', x: 82, y: 45 },
    { slot: 'ST', role: 'ATT', x: 50, y: 18 }
  ],
  '1-2-1': [
    { slot: 'GK', role: 'POR', x: 50, y: 92 },
    { slot: 'FIX', role: 'DIF', x: 50, y: 66 },
    { slot: 'ALA_L', role: 'CEN', x: 20, y: 44 },
    { slot: 'ALA_R', role: 'CEN', x: 80, y: 44 },
    { slot: 'PIV', role: 'ATT', x: 50, y: 18 }
  ]
};

export const FORMATION_OPTIONS = Object.keys(FORMATIONS).map((value) => ({
  value,
  label:
    value === '2-3-1' ? 'Calcio a 7 (2-3-1)' : value === '1-2-1' ? 'Calcio a 5 (1-2-1)' : value,
}));

export function slotsFor(formation: string): Slot[] {
  return FORMATIONS[formation] ?? FORMATIONS[DEFAULT_FORMATION];
}
