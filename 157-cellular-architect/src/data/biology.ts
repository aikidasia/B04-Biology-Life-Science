import type {
  CellStats,
  HabitatDef,
  HabitatId,
  MutationDef,
  OrganelleDef,
  OrganelleId,
  PlacedOrganelle,
  RunModifiers,
  SpecimenSkin,
} from '../types';

export const HABITAT_ORDER: HabitatId[] = ['meadow', 'bloodstream', 'vent'];

export const HABITATS: Record<HabitatId, HabitatDef> = {
  meadow: {
    id: 'meadow',
    name: 'Sunlit Dry Meadow',
    cellType: 'plant',
    cellLabel: 'Plant Cell',
    bgKey: 'bg_meadow',
    primaryColor: 0x34f5a8,
    accentHex: '#34f5a8',
    abilityName: 'Turgor Pulse',
    abilityDesc: 'Release osmotic pressure wave to repel pathogens & draw nearby sunlight.',
    mobileHint: 'Tap sunlight & dew drops · Tap Turgor Pulse to repel pathogens',
    desktopHint: 'Click/hover sunlight & dew · SPACE for Turgor Pulse',
    shiftName: 'DROUGHT & OSMOTIC SPIKE',
    shiftDesc: 'Evaporation surges! Central Vacuole & Cellulose Wall protect turgor.',
    resourceName: 'Sunlight Mote',
    defaultOrganelles: ['cell_wall', 'central_vacuole', 'chloroplast'],
  },
  bloodstream: {
    id: 'bloodstream',
    name: 'Mobile Bloodstream',
    cellType: 'animal',
    cellLabel: 'Animal Cell',
    bgKey: 'bg_bloodstream',
    primaryColor: 0xc07bff,
    accentHex: '#c07bff',
    abilityName: 'Lysosome Burst',
    abilityDesc: 'Unleash digestive enzymes to neutralize nearby rogue pathogens.',
    mobileHint: 'Drag anywhere to swim & engulf prey · Tap Lysosome Burst',
    desktopHint: 'WASD / Arrows or Drag to swim & engulf · SPACE for Lysosome Burst',
    shiftName: 'IMMUNE PATHOGEN SURGE',
    shiftDesc: 'Hostile phages & bacteria flood the plasma! Digest or evade!',
    resourceName: 'Nutrient Prey',
    defaultOrganelles: ['flexible_membrane', 'nucleus', 'lysosome'],
  },
  vent: {
    id: 'vent',
    name: 'Hot Volcanic Vent',
    cellType: 'prokaryote',
    cellLabel: 'Prokaryote',
    bgKey: 'bg_vent',
    primaryColor: 0xffbe4f,
    accentHex: '#ffbe4f',
    abilityName: 'Flagellum Dash',
    abilityDesc: 'Whip flagellum for a high-speed thermal-shielded dodge burst.',
    mobileHint: 'Drag to dart & harvest minerals · Tap Flagellum Dash to dodge flares',
    desktopHint: 'WASD / Arrows or Drag to dart · SPACE for Flagellum Dash',
    shiftName: 'THERMAL VENT FLARE',
    shiftDesc: 'Superheated plumes erupt! Dash clear or brace with Peptidoglycan.',
    resourceName: 'Thermal Mineral',
    defaultOrganelles: ['peptidoglycan', 'nucleoid', 'flagellum'],
  },
};

export const ORGANELLES: OrganelleDef[] = [
  {
    id: 'cell_wall',
    name: 'Cellulose Wall',
    shortTag: '+DEF +TURG',
    spriteKey: null,
    swatchIcon: '⬡',
    color: '#34f5a8',
    allowedCellTypes: ['plant'],
    isEnvelope: true,
    maxCount: 2,
    description: 'Rigid cellulose barrier that prevents osmotic bursting and shields against pathogen attacks.',
    lockReasons: {
      animal: 'Animal cells lack rigid cell walls so they can move and engulf prey.',
      prokaryote: 'Prokaryotes use peptidoglycan walls, not plant cellulose walls.',
    },
    stats: { energy: 0, turgor: 20, defense: 22, mobility: 0 },
  },
  {
    id: 'central_vacuole',
    name: 'Central Vacuole',
    shortTag: '+WATER',
    spriteKey: 'org_vacuole',
    swatchIcon: '◉',
    color: '#38e8ff',
    allowedCellTypes: ['plant'],
    maxCount: 2,
    description: 'Large water reservoir that maintains turgor pressure during dry meadow droughts.',
    lockReasons: {
      animal: 'Large central vacuoles are specialized plant cell structures.',
      prokaryote: 'Prokaryotes lack large membrane-bound central vacuoles.',
    },
    stats: { energy: 5, turgor: 35, defense: 8, mobility: 0 },
  },
  {
    id: 'chloroplast',
    name: 'Chloroplast',
    shortTag: '+SOLAR',
    spriteKey: 'org_chloroplast',
    swatchIcon: '◈',
    color: '#2df578',
    allowedCellTypes: ['plant'],
    maxCount: 4,
    description: 'Emerald photosynthetic organelle that harvests sunlight motes into cellular energy.',
    lockReasons: {
      animal: 'Plant cells only — animal cells cannot photosynthesize.',
      prokaryote: 'Prokaryotes lack membrane-bound chloroplasts.',
    },
    stats: { energy: 28, turgor: 0, defense: 0, mobility: 0 },
  },
  {
    id: 'nucleus',
    name: 'Violet Nucleus',
    shortTag: '+CONTROL',
    spriteKey: 'org_nucleus',
    swatchIcon: '◎',
    color: '#c07bff',
    allowedCellTypes: ['plant', 'animal'],
    maxCount: 1,
    description: 'Eukaryotic genetic command center. Boosts organelle efficiency and passive hull repair.',
    lockReasons: {
      prokaryote: 'Prokaryotes lack membrane-bound nuclei; DNA floats in a nucleoid.',
    },
    stats: { energy: 15, turgor: 10, defense: 10, mobility: 8 },
  },
  {
    id: 'mitochondrion',
    name: 'Mitochondrion',
    shortTag: '+ATP',
    spriteKey: 'org_mitochondrion',
    swatchIcon: '❖',
    color: '#ff9d3b',
    allowedCellTypes: ['plant', 'animal'],
    maxCount: 3,
    description: 'Eukaryotic ATP powerhouse that converts nutrients into sustained energy reserves.',
    lockReasons: {
      prokaryote: 'Prokaryotes lack membrane-bound mitochondria.',
    },
    stats: { energy: 26, turgor: 0, defense: 0, mobility: 12 },
  },
  {
    id: 'flexible_membrane',
    name: 'Flex Membrane',
    shortTag: '+ENGULF',
    spriteKey: null,
    swatchIcon: '◯',
    color: '#b48eff',
    allowedCellTypes: ['animal'],
    isEnvelope: true,
    maxCount: 2,
    description: 'Pliable phospholipid plasma membrane enabling swift steering and engulfing prey.',
    lockReasons: {
      plant: 'Plant cells are enclosed by a rigid cellulose wall instead of a bare flexible membrane.',
      prokaryote: 'Volcanic prokaryotes require a tough peptidoglycan capsule.',
    },
    stats: { energy: 5, turgor: 10, defense: 8, mobility: 28 },
  },
  {
    id: 'lysosome',
    name: 'Lysosome',
    shortTag: '+DIGEST',
    spriteKey: 'org_lysosome',
    swatchIcon: '✦',
    color: '#ff5eb8',
    allowedCellTypes: ['animal'],
    maxCount: 3,
    description: 'Enzyme-packed vesicle that digests engulfed prey and obliterates attacking pathogens.',
    lockReasons: {
      plant: 'Animal cells specialize in lysosomes for phagocytic digestion.',
      prokaryote: 'Prokaryotes lack membrane-bound lysosomes.',
    },
    stats: { energy: 10, turgor: 0, defense: 18, mobility: 4 },
  },
  {
    id: 'contractile_vesicle',
    name: 'Water Vesicle',
    shortTag: '+OSMO',
    spriteKey: 'org_vacuole',
    swatchIcon: '◌',
    color: '#52d1ff',
    allowedCellTypes: ['animal'],
    maxCount: 2,
    description: 'Compact animal osmoregulatory vesicle that stabilizes water balance in the bloodstream.',
    lockReasons: {
      plant: 'Plant cells rely on their Central Vacuole for turgor regulation.',
      prokaryote: 'Prokaryotes lack membrane-bound contractile vesicles.',
    },
    stats: { energy: 0, turgor: 25, defense: 6, mobility: 6 },
  },
  {
    id: 'peptidoglycan',
    name: 'Peptido Capsule',
    shortTag: '+HEAT DEF',
    spriteKey: null,
    swatchIcon: '⬭',
    color: '#ffbe4f',
    allowedCellTypes: ['prokaryote'],
    isEnvelope: true,
    maxCount: 2,
    description: 'Heat-resistant prokaryotic peptidoglycan envelope shielding against volcanic vent flares.',
    lockReasons: {
      plant: 'Plant cells build cellulose walls rather than bacterial peptidoglycan.',
      animal: 'Animal cells have no cell wall or bacterial capsule.',
    },
    stats: { energy: 0, turgor: 20, defense: 24, mobility: 4 },
  },
  {
    id: 'nucleoid',
    name: 'Circular Nucleoid',
    shortTag: '+ADAPT',
    spriteKey: 'org_nucleoid',
    swatchIcon: '∞',
    color: '#38e8ff',
    allowedCellTypes: ['prokaryote'],
    maxCount: 1,
    description: 'Free-floating circular bacterial DNA ring enabling rapid protein synthesis & cloning.',
    lockReasons: {
      plant: 'Eukaryotic plant cells house DNA inside a membrane-bound Violet Nucleus.',
      animal: 'Eukaryotic animal cells house DNA inside a membrane-bound Violet Nucleus.',
    },
    stats: { energy: 16, turgor: 12, defense: 10, mobility: 10 },
  },
  {
    id: 'ribosome',
    name: 'Ribosome Chain',
    shortTag: '+REPAIR',
    spriteKey: 'org_ribosome',
    swatchIcon: '⋯',
    color: '#7cffcb',
    allowedCellTypes: ['plant', 'animal', 'prokaryote'],
    maxCount: 3,
    description: 'Universal protein factory present in ALL cell types! Accelerates repair & nutrient yield.',
    lockReasons: {},
    stats: { energy: 14, turgor: 8, defense: 8, mobility: 6 },
  },
  {
    id: 'flagellum',
    name: 'Flagellum Whip',
    shortTag: '+DASH',
    spriteKey: null,
    swatchIcon: '〰',
    color: '#4ef7ff',
    allowedCellTypes: ['prokaryote'],
    isEnvelope: true,
    maxCount: 2,
    description: 'Rotary prokaryotic tail whip granting blistering speed and dash-dodging.',
    lockReasons: {
      plant: 'Anchored plant cells do not grow propulsion flagella.',
      animal: 'This mobile macrophage steers via its Flexible Membrane instead.',
    },
    stats: { energy: 0, turgor: 0, defense: 4, mobility: 34 },
  },
  {
    id: 'chemo_vent',
    name: 'Chemo-Vent Synth',
    shortTag: '+CHEMO',
    spriteKey: 'org_chemo_vent',
    swatchIcon: '✴',
    color: '#ff9d3b',
    allowedCellTypes: ['prokaryote'],
    maxCount: 3,
    description: 'Extremophile enzyme complex converting volcanic sulfur minerals directly into energy.',
    lockReasons: {
      plant: 'Exclusive to extremophile prokaryotes; plant cells use Chloroplasts.',
      animal: 'Exclusive to extremophile prokaryotes.',
    },
    stats: { energy: 30, turgor: 10, defense: 6, mobility: 0 },
  },
];

export const ORGANELLE_MAP: Record<OrganelleId, OrganelleDef> = ORGANELLES.reduce(
  (acc, o) => {
    acc[o.id] = o;
    return acc;
  },
  {} as Record<OrganelleId, OrganelleDef>
);

export const MUTATIONS: MutationDef[] = [
  {
    id: 'hyper_photosynth',
    name: 'Hyper-Metabolism',
    tag: '+35% ENERGY GAIN',
    desc: 'Chloroplasts, Mitochondria, and Chemo-Vents yield 35% more energy from every resource.',
    apply: (m) => {
      m.energyGainMult *= 1.35;
      m.solarMult *= 1.3;
    },
  },
  {
    id: 'osmotic_buffer',
    name: 'Osmotic Aquaporins',
    tag: '-30% WATER DRAIN',
    desc: 'Selective water channels cut drought & salinity evaporation by 30%.',
    apply: (m) => {
      m.waterDrainMult *= 0.7;
    },
  },
  {
    id: 'reinforced_envelope',
    name: 'Cross-Linked Armor',
    tag: '+35% DEFENSE',
    desc: 'Fortifies cell walls, membranes, and capsules against pathogen bites & thermal flares.',
    apply: (m) => {
      m.defenseMult *= 1.35;
    },
  },
  {
    id: 'enzyme_overdrive',
    name: 'Catalytic Surge',
    tag: '+45% PULSE POWER',
    desc: 'Amplifies Turgor Pulse, Lysosome Burst, and Flagellum Dash radius & knockback.',
    apply: (m) => {
      m.abilityPowerMult *= 1.45;
    },
  },
  {
    id: 'cytoskeleton_boost',
    name: 'Dynamic Cytoskeleton',
    tag: '+1 ORGANELLE SLOT',
    desc: 'Expands internal cellular scaffolding to fit +1 additional organelle in Build Phase.',
    apply: (m) => {
      m.extraSlots += 1;
    },
  },
  {
    id: 'kinetic_cilia',
    name: 'Hydrodynamic Glide',
    tag: '+30% MOBILITY',
    desc: 'Boosts swimming thrust, engulf speed, and flagellum propulsion velocity.',
    apply: (m) => {
      m.mobilityMult *= 1.3;
    },
  },
];

export const SPECIMEN_SKINS: SpecimenSkin[] = [
  {
    id: 'emerald_fluor',
    name: 'Emerald Fluorescence',
    desc: 'Classic luminous green-cyan lab stain.',
    membraneTint: 0x34f5a8,
    glowTint: 0x38e8ff,
    cytoplasmTint: 0x0b3a36,
    accentHex: '#34f5a8',
  },
  {
    id: 'ultraviolet_stain',
    name: 'Ultraviolet Stain',
    desc: 'Vivid royal violet & magenta DAPI fluorescence.',
    membraneTint: 0xc07bff,
    glowTint: 0xff6be6,
    cytoplasmTint: 0x261242,
    accentHex: '#c07bff',
  },
  {
    id: 'amber_darkfield',
    name: 'Amber Darkfield',
    desc: 'Golden-ochre hydrothermal contrast stain.',
    membraneTint: 0xffbe4f,
    glowTint: 0xff7b38,
    cytoplasmTint: 0x3a240e,
    accentHex: '#ffbe4f',
  },
  {
    id: 'abyssal_cyan',
    name: 'Bioluminescent Abyss',
    desc: 'Electric glacier-blue deep-sea fluorescence.',
    membraneTint: 0x38e8ff,
    glowTint: 0x52ffcb,
    cytoplasmTint: 0x0a2b42,
    accentHex: '#38e8ff',
  },
];

export function createDefaultModifiers(skinId = 'emerald_fluor'): RunModifiers {
  return {
    solarMult: 1,
    defenseMult: 1,
    waterDrainMult: 1,
    mobilityMult: 1,
    abilityPowerMult: 1,
    energyGainMult: 1,
    cloneMultiplier: 1.0,
    extraSlots: 0,
    skinId,
    mutations: [],
  };
}

export function computeCellStats(
  habitatId: HabitatId,
  placed: PlacedOrganelle[],
  mods: RunModifiers
): CellStats {
  const hab = HABITATS[habitatId];
  let maxEnergy = 100;
  let maxWater = 100;
  let maxHp = 100;
  let defense = hab.cellType === 'plant' ? 14 : hab.cellType === 'prokaryote' ? 12 : 8;
  let mobility = hab.cellType === 'plant' ? 0 : hab.cellType === 'animal' ? 150 : 185;
  let solarRate = 0;
  let chemoRate = 0;
  let waterRegen = 0.5;
  let atpEfficiency = 1;
  let lysosomePower = 1;
  let repairRate = 0.4;

  for (const item of placed) {
    const def = ORGANELLE_MAP[item.id];
    if (!def) continue;
    maxEnergy += def.stats.energy * 0.6;
    maxWater += def.stats.turgor * 0.7;
    defense += def.stats.defense;
    maxHp += def.stats.defense * 1.1;
    if (hab.cellType !== 'plant') {
      mobility += def.stats.mobility * 2.4;
    }

    if (item.id === 'chloroplast') solarRate += 3.6;
    if (item.id === 'chemo_vent') chemoRate += 3.4;
    if (item.id === 'central_vacuole') waterRegen += 2.6;
    if (item.id === 'contractile_vesicle') waterRegen += 2.0;
    if (item.id === 'mitochondrion') atpEfficiency += 0.25;
    if (item.id === 'lysosome') lysosomePower += 0.45;
    if (item.id === 'nucleus' || item.id === 'nucleoid') {
      repairRate += 1.4;
      atpEfficiency += 0.15;
    }
    if (item.id === 'ribosome') {
      repairRate += 1.2;
      atpEfficiency += 0.12;
    }
  }

  return {
    maxEnergy: Math.round(maxEnergy),
    maxWater: Math.round(maxWater),
    maxHp: Math.round(maxHp),
    defense: Math.round(defense * mods.defenseMult),
    mobility: hab.cellType === 'plant' ? 0 : Math.round(mobility * mods.mobilityMult),
    solarRate: solarRate * mods.solarMult,
    chemoRate: chemoRate * mods.energyGainMult,
    waterRegen,
    atpEfficiency: atpEfficiency * mods.energyGainMult,
    lysosomePower: lysosomePower * mods.abilityPowerMult,
    repairRate,
  };
}

export function getSkinById(id: string): SpecimenSkin {
  return SPECIMEN_SKINS.find((s) => s.id === id) ?? SPECIMEN_SKINS[0];
}
