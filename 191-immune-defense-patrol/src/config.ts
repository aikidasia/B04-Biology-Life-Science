import type {
  AbilityType,
  AntigenShape,
  BarrierSlot,
  DefensePad,
  UnitConfig,
  UnitType,
  Vec2,
  WaveDef,
} from './types';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const STARTING_ATP = 220;
export const STARTING_HEALTH = 20;
export const VACCINATE_COST = 80;
export const BARRIER_COST = 45;
export const BARRIER_REPAIR_COST = 25;
export const BARRIER_MAX_HP = 180;
export const IDENTIFY_SECONDS = 3.2;

export const ANTIGEN_ORDER: AntigenShape[] = ['triangle', 'circle', 'hexagon', 'star'];

export const ANTIGEN_META: Record<
  AntigenShape,
  { label: string; colorHex: string; colorNum: number; darkNum: number }
> = {
  triangle: { label: 'Triangle', colorHex: '#38bdf8', colorNum: 0x38bdf8, darkNum: 0x0c4a6e },
  circle: { label: 'Circle', colorHex: '#fbbf24', colorNum: 0xfbbf24, darkNum: 0x78350f },
  hexagon: { label: 'Hexagon', colorHex: '#f472b6', colorNum: 0xf472b6, darkNum: 0x831843 },
  star: { label: 'Star', colorHex: '#a3e635', colorNum: 0xa3e635, darkNum: 0x365314 },
};

export const UNIT_CONFIGS: Record<UnitType, UnitConfig> = {
  macrophage: {
    type: 'macrophage',
    name: 'Macrophage',
    cost: 65,
    range: 138,
    damage: 34,
    fireRate: 0.95,
    upgradeCosts: [65, 110],
    role: 'Engulfs Bacteria (2.2x)',
    spriteKey: 'macrophage',
    color: 0x38bdf8,
  },
  bcell: {
    type: 'bcell',
    name: 'B-Cell',
    cost: 85,
    range: 195,
    damage: 24,
    fireRate: 1.55,
    upgradeCosts: [80, 130],
    role: 'Identifies Antigens & Fires Antibodies',
    spriteKey: 'bcell',
    color: 0x2dd4bf,
  },
  tcell: {
    type: 'tcell',
    name: 'Killer T-Cell',
    cost: 105,
    range: 185,
    damage: 32,
    fireRate: 1.75,
    upgradeCosts: [95, 150],
    role: 'Destroys Mutating Viruses (2.5x)',
    spriteKey: 'tcell',
    color: 0xd946ef,
  },
};

export const ABILITY_CONFIGS: Record<
  AbilityType,
  { name: string; cooldown: number; instant: boolean; radius: number; duration: number }
> = {
  fever: { name: 'Fever Surge', cooldown: 22, instant: true, radius: 0, duration: 7.0 },
  chemical: { name: 'Chemical Flood', cooldown: 25, instant: false, radius: 145, duration: 6.0 },
  lymph: { name: 'Lymph Node Drop', cooldown: 30, instant: false, radius: 135, duration: 12.0 },
};

// Twin Blood Vessel Current paths flowing from Left Entry Vessels into Narrow Capillaries to Healthy Tissue Core (Right)
export const BLOOD_LANES: [Vec2[], Vec2[]] = [
  // Upper Arterial Current
  [
    { x: -24, y: 235 },
    { x: 165, y: 235 },
    { x: 315, y: 175 },
    { x: 525, y: 175 },
    { x: 675, y: 275 },
    { x: 855, y: 275 },
    { x: 985, y: 355 },
    { x: 1135, y: 355 },
  ],
  // Lower Venous Current
  [
    { x: -24, y: 485 },
    { x: 165, y: 485 },
    { x: 315, y: 540 },
    { x: 525, y: 540 },
    { x: 675, y: 440 },
    { x: 855, y: 440 },
    { x: 985, y: 365 },
    { x: 1135, y: 365 },
  ],
];

export const TISSUE_CORE_POS: Vec2 = { x: 1152, y: 360 };

// Fatty Tissue Pockets (slow nearby pathogens slightly, golden amber regions)
export const FATTY_POCKETS: Array<{ x: number; y: number; rx: number; ry: number; label: string }> = [
  { x: 420, y: 86, rx: 145, ry: 42, label: 'Fatty Tissue Pocket' },
  { x: 825, y: 86, rx: 135, ry: 42, label: 'Fatty Tissue Pocket' },
  { x: 625, y: 606, rx: 185, ry: 38, label: 'Fatty Tissue Pocket' },
];

// Narrow Capillary Chokepoints where Skin & Mucus Barriers can be placed
export const BARRIER_SLOTS: BarrierSlot[] = [
  { id: 'cap_upper', lane: 0, x: 425, y: 175, angle: 0, pathProgress: 0.36 },
  { id: 'cap_lower', lane: 1, x: 425, y: 540, angle: 0, pathProgress: 0.36 },
  { id: 'cap_merge', lane: 0, x: 1035, y: 360, angle: 0, pathProgress: 0.86 },
];

// 15 Tissue Defense Pads flanking the Blood Vessel Currents
export const DEFENSE_PADS: DefensePad[] = [
  // Left entry flank
  { id: 'pad_1', x: 175, y: 325, zone: 'normal' },
  { id: 'pad_2', x: 175, y: 398, zone: 'normal' },
  // Upper curve & Fatty Pocket flank
  { id: 'pad_3', x: 295, y: 268, zone: 'normal' },
  { id: 'pad_4', x: 425, y: 268, zone: 'normal' },
  { id: 'pad_5', x: 565, y: 268, zone: 'normal' },
  { id: 'pad_6', x: 565, y: 112, zone: 'fatty' },
  // Lower curve & Fatty Pocket flank
  { id: 'pad_7', x: 295, y: 452, zone: 'normal' },
  { id: 'pad_8', x: 425, y: 452, zone: 'normal' },
  { id: 'pad_9', x: 565, y: 452, zone: 'normal' },
  { id: 'pad_10', x: 625, y: 572, zone: 'fatty' },
  // Central convergence & Capillary approach
  { id: 'pad_11', x: 755, y: 195, zone: 'fatty' },
  { id: 'pad_12', x: 755, y: 360, zone: 'normal' },
  { id: 'pad_13', x: 755, y: 525, zone: 'normal' },
  { id: 'pad_14', x: 935, y: 255, zone: 'normal' },
  { id: 'pad_15', x: 935, y: 465, zone: 'normal' },
];

export const WAVES: WaveDef[] = [
  {
    number: 1,
    title: 'Primary Bacterial Entry',
    subtitle: 'Triangle Bacteria enter! B-Cells identify new antigens; Macrophages engulf bacteria.',
    rewardAtp: 65,
    groups: [
      { kind: 'bacteria', antigen: 'triangle', count: 7, interval: 1.5, lane: 'alternate', hpScale: 0.9 },
    ],
  },
  {
    number: 2,
    title: 'Secondary Exposure!',
    subtitle: 'Triangle strain returns — watch Memory B-Cells launch instant swarms! Circle strain arrives.',
    rewardAtp: 75,
    groups: [
      { kind: 'bacteria', antigen: 'triangle', count: 6, interval: 1.15, lane: 0, hpScale: 1.05 },
      { kind: 'bacteria', antigen: 'circle', count: 6, interval: 1.35, lane: 1, delay: 2.2, hpScale: 1.05 },
    ],
  },
  {
    number: 3,
    title: 'Mutating Virus Alert',
    subtitle: 'Spiky Mutating Viruses detected! Deploy Killer T-Cells to shatter their distortion shields.',
    rewardAtp: 85,
    groups: [
      { kind: 'virus', antigen: 'circle', count: 5, interval: 1.45, lane: 0, hpScale: 1.0 },
      { kind: 'virus', antigen: 'hexagon', count: 5, interval: 1.5, lane: 1, delay: 2.5, hpScale: 1.05 },
    ],
  },
  {
    number: 4,
    title: 'Capillary Surge',
    subtitle: 'Mixed bacteria & viruses flood both currents. Use Mucus Walls & Fever Surge!',
    rewardAtp: 95,
    groups: [
      { kind: 'bacteria', antigen: 'triangle', count: 8, interval: 0.95, lane: 'alternate', hpScale: 1.25 },
      { kind: 'virus', antigen: 'hexagon', count: 7, interval: 1.2, lane: 'alternate', delay: 2.0, hpScale: 1.15 },
    ],
  },
  {
    number: 5,
    title: 'Novel Star Strain',
    subtitle: 'Unknown Star antigen! Vaccinate in the Memory Bank or let B-Cells scan fast.',
    rewardAtp: 105,
    groups: [
      { kind: 'bacteria', antigen: 'star', count: 8, interval: 1.05, lane: 0, hpScale: 1.35 },
      { kind: 'virus', antigen: 'star', count: 6, interval: 1.25, lane: 1, delay: 2.2, hpScale: 1.25 },
    ],
  },
  {
    number: 6,
    title: 'Hyper-Mutagen Wave',
    subtitle: 'Rapidly mutating viruses surge! Chemical Flood & Lymph Node Drop can hold the line.',
    rewardAtp: 115,
    groups: [
      { kind: 'virus', antigen: 'circle', count: 7, interval: 0.95, lane: 0, hpScale: 1.35, speedScale: 1.12 },
      { kind: 'virus', antigen: 'hexagon', count: 7, interval: 0.95, lane: 1, delay: 1.2, hpScale: 1.35, speedScale: 1.12 },
      { kind: 'bacteria', antigen: 'star', count: 8, interval: 0.9, lane: 'alternate', delay: 3.5, hpScale: 1.45 },
    ],
  },
  {
    number: 7,
    title: 'Systemic Assault',
    subtitle: 'All 4 antigen strains strike together — trained Memory B-Cells will light up the bloodstream!',
    rewardAtp: 130,
    groups: [
      { kind: 'bacteria', antigen: 'triangle', count: 7, interval: 0.75, lane: 0, hpScale: 1.5 },
      { kind: 'virus', antigen: 'circle', count: 7, interval: 0.8, lane: 1, delay: 0.8, hpScale: 1.45 },
      { kind: 'virus', antigen: 'hexagon', count: 7, interval: 0.85, lane: 0, delay: 3.2, hpScale: 1.5 },
      { kind: 'bacteria', antigen: 'star', count: 7, interval: 0.8, lane: 1, delay: 4.0, hpScale: 1.55 },
    ],
  },
  {
    number: 8,
    title: 'Apex Super-Virus Boss',
    subtitle: 'Final wave! Focus Killer T-Cells, Antibodies, and Emergency Abilities on the Apex Virus!',
    rewardAtp: 200,
    groups: [
      { kind: 'bacteria', antigen: 'triangle', count: 6, interval: 0.85, lane: 'alternate', hpScale: 1.6 },
      { kind: 'boss_virus', antigen: 'star', count: 1, interval: 1.0, lane: 0, delay: 2.5, hpScale: 1.0 },
      { kind: 'virus', antigen: 'hexagon', count: 8, interval: 0.9, lane: 1, delay: 3.0, hpScale: 1.6 },
      { kind: 'boss_virus', antigen: 'hexagon', count: 1, interval: 1.0, lane: 1, delay: 8.5, hpScale: 0.9 },
    ],
  },
];
