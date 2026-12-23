import { HabitatType, RelationType, SpeciesDef, SpeciesId } from '../types';

export interface HabitatMeta {
  id: HabitatType;
  label: string;
  biome: 'reef' | 'land';
  fillColor: number;
  borderColor: number;
  accentHex: string;
  symbol: string;
}

export const HABITAT_INFO: Record<HabitatType, HabitatMeta> = {
  anemone: {
    id: 'anemone',
    label: 'Anemone',
    biome: 'reef',
    fillColor: 0x165e73,
    borderColor: 0x56e0d8,
    accentHex: '#56e0d8',
    symbol: '✿',
  },
  coral: {
    id: 'coral',
    label: 'Reef Coral',
    biome: 'reef',
    fillColor: 0x14536e,
    borderColor: 0x4cc9f0,
    accentHex: '#4cc9f0',
    symbol: '◈',
  },
  lagoon: {
    id: 'lagoon',
    label: 'Lagoon',
    biome: 'reef',
    fillColor: 0x0f4968,
    borderColor: 0x38bdf8,
    accentHex: '#38bdf8',
    symbol: '≈',
  },
  canopy: {
    id: 'canopy',
    label: 'Canopy',
    biome: 'land',
    fillColor: 0x1d5434,
    borderColor: 0x6ee787,
    accentHex: '#6ee787',
    symbol: '♣',
  },
  savanna: {
    id: 'savanna',
    label: 'Savanna',
    biome: 'land',
    fillColor: 0x4d5a24,
    borderColor: 0xd9c65b,
    accentHex: '#d9c65b',
    symbol: '❖',
  },
};

/** 5x5 tropical coastline grid: left columns are Coral Reef, right columns are Rainforest & Savanna */
export const INITIAL_GRID_LAYOUT: HabitatType[][] = [
  ['lagoon',  'coral',   'coral',   'canopy',  'canopy'],
  ['anemone', 'coral',   'lagoon',  'canopy',  'savanna'],
  ['anemone', 'anemone', 'coral',   'savanna', 'savanna'],
  ['coral',   'lagoon',  'canopy',  'canopy',  'savanna'],
  ['lagoon',  'coral',   'savanna', 'savanna', 'canopy'],
];

export const SPECIES_DB: Record<SpeciesId, SpeciesDef> = {
  clownfish: {
    id: 'clownfish',
    name: 'Clownfish',
    biome: 'reef',
    habitats: ['anemone', 'coral'],
    roleLabel: '+/+',
    roleClass: 'mutual',
    hint: 'Pairs +/+ with Sea Anemone',
    baseVitality: 72,
    maxVitality: 100,
    spriteKey: 'clownfish',
  },
  anemone: {
    id: 'anemone',
    name: 'Sea Anemone',
    biome: 'reef',
    habitats: ['anemone', 'coral'],
    roleLabel: '+/+',
    roleClass: 'mutual',
    hint: 'Pairs +/+ with Clownfish',
    baseVitality: 70,
    maxVitality: 100,
    spriteKey: 'anemone',
  },
  cleaner_shrimp: {
    id: 'cleaner_shrimp',
    name: 'Cleaner Shrimp',
    biome: 'reef',
    habitats: ['coral', 'lagoon', 'anemone'],
    roleLabel: 'CLEAN',
    roleClass: 'cleaner',
    hint: 'Cleans Isopods & +/+ Fish',
    baseVitality: 68,
    maxVitality: 100,
    isCleaner: true,
    heatTolerant: true,
    spriteKey: 'cleaner_shrimp',
  },
  reef_fish: {
    id: 'reef_fish',
    name: 'Reef Tang',
    biome: 'reef',
    habitats: ['coral', 'lagoon'],
    roleLabel: '+/+',
    roleClass: 'mutual',
    hint: 'Heat-safe; +/+ w/ Shrimp',
    baseVitality: 76,
    maxVitality: 100,
    heatTolerant: true,
    spriteKey: 'reef_fish',
  },
  remora: {
    id: 'remora',
    name: 'Remora',
    biome: 'reef',
    habitats: ['lagoon', 'coral'],
    roleLabel: '+/0',
    roleClass: 'commensal',
    hint: '+/0 hitchhike on Shark/Tang',
    baseVitality: 66,
    maxVitality: 100,
    heatTolerant: true,
    spriteKey: 'remora',
  },
  sea_isopod: {
    id: 'sea_isopod',
    name: 'Sea Isopod',
    biome: 'reef',
    habitats: ['coral', 'lagoon'],
    roleLabel: '+/-',
    roleClass: 'parasite',
    hint: 'Drains reef hosts if uncleaned',
    baseVitality: 65,
    maxVitality: 100,
    isParasite: true,
    spriteKey: 'sea_isopod',
  },
  reef_shark: {
    id: 'reef_shark',
    name: 'Reef Shark',
    biome: 'reef',
    habitats: ['lagoon', 'coral'],
    roleLabel: 'APEX',
    roleClass: 'apex',
    hint: 'Clears Invasives; +/0 Remora',
    baseVitality: 95,
    maxVitality: 120,
    isApex: true,
    heatTolerant: true,
    floodResistant: true,
    spriteKey: 'reef_shark',
  },
  oxpecker: {
    id: 'oxpecker',
    name: 'Oxpecker',
    biome: 'land',
    habitats: ['savanna', 'canopy'],
    roleLabel: 'CLEAN',
    roleClass: 'cleaner',
    hint: 'Cleans Ticks & +/+ Buffalo',
    baseVitality: 70,
    maxVitality: 100,
    isCleaner: true,
    spriteKey: 'oxpecker',
  },
  buffalo: {
    id: 'buffalo',
    name: 'Cape Buffalo',
    biome: 'land',
    habitats: ['savanna'],
    roleLabel: '+/+',
    roleClass: 'mutual',
    hint: 'Flood-safe; +/+ w/ Oxpecker',
    baseVitality: 84,
    maxVitality: 110,
    floodResistant: true,
    spriteKey: 'buffalo',
  },
  deer: {
    id: 'deer',
    name: 'Forest Deer',
    biome: 'land',
    habitats: ['savanna', 'canopy'],
    roleLabel: '+/+',
    roleClass: 'mutual',
    hint: '+/+ Oxpecker; +/0 Bromeliad',
    baseVitality: 74,
    maxVitality: 100,
    spriteKey: 'deer',
  },
  bromeliad: {
    id: 'bromeliad',
    name: 'Bromeliad',
    biome: 'land',
    habitats: ['canopy'],
    roleLabel: '+/0',
    roleClass: 'commensal',
    hint: '+/0 on Canopy hosts; sturdy',
    baseVitality: 72,
    maxVitality: 100,
    heatTolerant: true,
    floodResistant: true,
    spriteKey: 'bromeliad',
  },
  tick: {
    id: 'tick',
    name: 'Forest Tick',
    biome: 'land',
    habitats: ['savanna', 'canopy'],
    roleLabel: '+/-',
    roleClass: 'parasite',
    hint: 'Drains Buffalo/Deer if uncleaned',
    baseVitality: 65,
    maxVitality: 100,
    isParasite: true,
    spriteKey: 'tick',
  },
  harpy_eagle: {
    id: 'harpy_eagle',
    name: 'Harpy Eagle',
    biome: 'land',
    habitats: ['canopy', 'savanna'],
    roleLabel: 'APEX',
    roleClass: 'apex',
    hint: 'Clears Invasives; +/0 Bromeliad',
    baseVitality: 95,
    maxVitality: 120,
    isApex: true,
    heatTolerant: true,
    floodResistant: true,
    spriteKey: 'harpy_eagle',
  },
  invasive: {
    id: 'invasive',
    name: 'Invasive Crab',
    biome: 'reef',
    habitats: ['anemone', 'coral', 'lagoon', 'canopy', 'savanna'],
    roleLabel: 'HAZARD',
    roleClass: 'parasite',
    hint: 'Blocks node! Place Apex nearby',
    baseVitality: 100,
    maxVitality: 100,
    isInvasive: true,
    spriteKey: 'invasive',
  },
};

export const DRAFTABLE_SPECIES: SpeciesId[] = [
  'clownfish',
  'anemone',
  'cleaner_shrimp',
  'reef_fish',
  'remora',
  'sea_isopod',
  'oxpecker',
  'buffalo',
  'deer',
  'bromeliad',
  'tick',
];

export const APEX_SPECIES: SpeciesId[] = ['reef_shark', 'harpy_eagle'];

export interface PairEvaluation {
  type: RelationType;
  beneficiary: 'both' | 'a' | 'b';
}

const MUTUAL_PAIRS: Array<[SpeciesId, SpeciesId]> = [
  ['clownfish', 'anemone'],
  ['cleaner_shrimp', 'reef_fish'],
  ['cleaner_shrimp', 'reef_shark'],
  ['cleaner_shrimp', 'clownfish'],
  ['oxpecker', 'buffalo'],
  ['oxpecker', 'deer'],
];

/** [beneficiary, host] */
const COMMENSAL_PAIRS: Array<[SpeciesId, SpeciesId]> = [
  ['remora', 'reef_shark'],
  ['remora', 'reef_fish'],
  ['bromeliad', 'harpy_eagle'],
  ['bromeliad', 'deer'],
  ['bromeliad', 'oxpecker'],
];

/** [parasite, host] */
const PARASITE_PAIRS: Array<[SpeciesId, SpeciesId]> = [
  ['sea_isopod', 'reef_fish'],
  ['sea_isopod', 'clownfish'],
  ['sea_isopod', 'reef_shark'],
  ['tick', 'buffalo'],
  ['tick', 'deer'],
  ['tick', 'harpy_eagle'],
];

export function evaluatePair(a: SpeciesId, b: SpeciesId): PairEvaluation | null {
  if (a === 'invasive' || b === 'invasive') return null;

  for (const [x, y] of MUTUAL_PAIRS) {
    if ((a === x && b === y) || (a === y && b === x)) {
      return { type: 'mutualism', beneficiary: 'both' };
    }
  }

  for (const [ben, host] of COMMENSAL_PAIRS) {
    if (a === ben && b === host) return { type: 'commensalism', beneficiary: 'a' };
    if (b === ben && a === host) return { type: 'commensalism', beneficiary: 'b' };
  }

  for (const [par, host] of PARASITE_PAIRS) {
    if (a === par && b === host) return { type: 'parasitism', beneficiary: 'a' };
    if (b === par && a === host) return { type: 'parasitism', beneficiary: 'b' };
  }

  // Same species directly adjacent competes for identical resources (-/-)
  if (a === b) {
    return { type: 'competition', beneficiary: 'both' };
  }

  return null;
}

export function cleanerForParasite(parasite: SpeciesId): SpeciesId | null {
  if (parasite === 'sea_isopod') return 'cleaner_shrimp';
  if (parasite === 'tick') return 'oxpecker';
  return null;
}
