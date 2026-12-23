export type HabitatId = 'meadow' | 'bloodstream' | 'vent';
export type CellType = 'plant' | 'animal' | 'prokaryote';
export type GamePhase = 'title' | 'build' | 'playing' | 'lab' | 'gameover';

export type OrganelleId =
  | 'cell_wall'
  | 'central_vacuole'
  | 'chloroplast'
  | 'nucleus'
  | 'mitochondrion'
  | 'flexible_membrane'
  | 'lysosome'
  | 'contractile_vesicle'
  | 'peptidoglycan'
  | 'nucleoid'
  | 'ribosome'
  | 'flagellum'
  | 'chemo_vent';

export interface OrganelleDef {
  id: OrganelleId;
  name: string;
  shortTag: string;
  spriteKey: string | null; // null for envelope/structural organelles drawn procedurally
  swatchIcon: string;
  color: string;
  allowedCellTypes: CellType[];
  isEnvelope?: boolean;
  maxCount: number;
  description: string;
  lockReasons: Partial<Record<CellType, string>>;
  stats: {
    energy: number;
    turgor: number;
    defense: number;
    mobility: number;
  };
}

export interface HabitatDef {
  id: HabitatId;
  name: string;
  cellType: CellType;
  cellLabel: string;
  bgKey: string;
  primaryColor: number;
  accentHex: string;
  abilityName: string;
  abilityDesc: string;
  mobileHint: string;
  desktopHint: string;
  shiftName: string;
  shiftDesc: string;
  resourceName: string;
  defaultOrganelles: OrganelleId[];
}

export interface PlacedOrganelle {
  uid: string;
  id: OrganelleId;
  offsetX: number; // local offset from cell center
  offsetY: number;
}

export interface CellStats {
  maxEnergy: number;
  maxWater: number;
  maxHp: number;
  defense: number;
  mobility: number;
  solarRate: number;
  chemoRate: number;
  waterRegen: number;
  atpEfficiency: number;
  lysosomePower: number;
  repairRate: number;
}

export interface MutationDef {
  id: string;
  name: string;
  tag: string;
  desc: string;
  apply: (mods: RunModifiers) => void;
}

export interface SpecimenSkin {
  id: string;
  name: string;
  desc: string;
  membraneTint: number;
  glowTint: number;
  cytoplasmTint: number;
  accentHex: string;
}

export interface RunModifiers {
  solarMult: number;
  defenseMult: number;
  waterDrainMult: number;
  mobilityMult: number;
  abilityPowerMult: number;
  energyGainMult: number;
  cloneMultiplier: number;
  extraSlots: number;
  skinId: string;
  mutations: string[];
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  highestRound: number;
  unlockedSkins: string[];
  selectedSkin: string;
}

export interface GameHandle {
  state: {
    screen: GamePhase;
    score: number;
    lives: number;
    round: number;
    habitat: HabitatId;
    energy: number;
    water: number;
    health: number;
    timer: number;
    cloneMultiplier: number;
    player: { x: number; y: number };
    placedOrganelles: OrganelleId[];
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startHabitat(habitatId?: HabitatId): void;
  launchSurvival(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
