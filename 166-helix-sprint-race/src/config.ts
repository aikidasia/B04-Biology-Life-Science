import { BaseLetter, LabUpgrades, SaveData, TrackConfig, UpgradeId } from './types';

export const BASE_LETTERS: BaseLetter[] = ['A', 'T', 'C', 'G'];

export const COMPLEMENT_MAP: Record<BaseLetter, BaseLetter> = {
  A: 'T',
  T: 'A',
  C: 'G',
  G: 'C',
};

export const BASE_COLORS: Record<
  BaseLetter,
  { hex: number; css: string; dark: number; keyHint: string; fullName: string }
> = {
  A: {
    hex: 0x22f58a,
    css: '#22f58a',
    dark: 0x0b4f32,
    keyHint: 'A / 1',
    fullName: 'Adenine',
  },
  T: {
    hex: 0xffb82e,
    css: '#ffb82e',
    dark: 0x5c3d08,
    keyHint: 'S / 2',
    fullName: 'Thymine',
  },
  C: {
    hex: 0x1ce8ff,
    css: '#1ce8ff',
    dark: 0x09485c,
    keyHint: 'D / 3',
    fullName: 'Cytosine',
  },
  G: {
    hex: 0xff3ca6,
    css: '#ff3ca6',
    dark: 0x590d3a,
    keyHint: 'F / 4',
    fullName: 'Guanine',
  },
};

export const TRACKS: TrackConfig[] = [
  {
    id: 1,
    name: 'CHROMOSOME 01',
    subtitle: 'S-Phase Warmup',
    nodeCount: 28,
    baseSpeed: 215,
    mitosisLimitSec: 65,
    okazakiInterval: 7,
    uvChance: 0.0,
    powerupInterval: 10,
    forkCollapseEnabled: false,
    showPairHint: true,
    accentColor: 0x1ce8ff,
  },
  {
    id: 2,
    name: 'CHROMOSOME 02',
    subtitle: 'Replication Fork',
    nodeCount: 38,
    baseSpeed: 255,
    mitosisLimitSec: 72,
    okazakiInterval: 6,
    uvChance: 0.14,
    powerupInterval: 9,
    forkCollapseEnabled: false,
    showPairHint: false,
    accentColor: 0x22f58a,
  },
  {
    id: 3,
    name: 'CHROMOSOME 03',
    subtitle: 'Telomere Overdrive',
    nodeCount: 48,
    baseSpeed: 295,
    mitosisLimitSec: 78,
    okazakiInterval: 6,
    uvChance: 0.18,
    powerupInterval: 9,
    forkCollapseEnabled: true,
    showPairHint: false,
    accentColor: 0xffb82e,
  },
  {
    id: 4,
    name: 'CHROMOSOME 04',
    subtitle: 'Mitosis Grand Prix',
    nodeCount: 60,
    baseSpeed: 335,
    mitosisLimitSec: 86,
    okazakiInterval: 5,
    uvChance: 0.22,
    powerupInterval: 8,
    forkCollapseEnabled: true,
    showPairHint: false,
    accentColor: 0xff3ca6,
  },
];

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  shortDesc: string;
  maxLevel: number;
  costs: number[];
  color: number;
}

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    id: 'speedBoost',
    name: 'HELICASE TURBO',
    shortDesc: '+12% rail speed & time bonus',
    maxLevel: 3,
    costs: [120, 260, 460],
    color: 0x1ce8ff,
  },
  {
    id: 'backtrackResist',
    name: 'PROOFREADER SHIELD',
    shortDesc: '-25% mismatch knockback & stun',
    maxLevel: 3,
    costs: [100, 230, 420],
    color: 0xffb82e,
  },
  {
    id: 'pulseCharge',
    name: 'ATP CAPACITOR',
    shortDesc: '+25% pulse charge & surge duration',
    maxLevel: 3,
    costs: [130, 280, 480],
    color: 0xff3ca6,
  },
  {
    id: 'ligaseWindow',
    name: 'LIGASE AUTO-ASSIST',
    shortDesc: '+25% Okazaki window & bonus ATP',
    maxLevel: 3,
    costs: [110, 240, 430],
    color: 0x22f58a,
  },
];

export const DEFAULT_UPGRADES: LabUpgrades = {
  speedBoost: 0,
  backtrackResist: 0,
  pulseCharge: 0,
  ligaseWindow: 0,
};

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  atpCredits: 0,
  unlockedTrack: 1,
  bestTimesMs: {},
  upgrades: { ...DEFAULT_UPGRADES },
};

export const NODE_SPACING_X = 205;
export const START_TRACK_X = 360;
export const FONT_DISPLAY = "'ChakraPetch', sans-serif";
export const FONT_MONO = "'SpaceMono', monospace";

export function formatTimeMs(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSec = Math.floor(clamped / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const centis = Math.floor((clamped % 1000) / 10);
  const mStr = String(mins).padStart(2, '0');
  const sStr = String(secs).padStart(2, '0');
  const cStr = String(centis).padStart(2, '0');
  return `${mStr}:${sStr}.${cStr}`;
}
