import type {
  DisruptionType,
  EncyclopediaEntry,
  EraConfig,
  MilestoneDef,
  MorphInfo,
  MorphType,
} from './types';

export const START_YEAR = 1850;
export const CENTURY_END_YEAR = 2000;
export const SECONDS_PER_YEAR = 2.0; // At 1x speed: 150 years = 5 minutes; at 4x = 75 seconds

export const ERAS: EraConfig[] = [
  {
    id: 'pre_industrial',
    name: 'Pre-Industrial Birch',
    startYear: 1850,
    endYear: 1874,
    startSoot: 0.06,
    endSoot: 0.16,
    summary: 'Pale silver birch trunks cloaked in foliose lichen favor light-speckled typica moths.',
  },
  {
    id: 'coal_expansion',
    name: 'Coal & Steam Expansion',
    startYear: 1875,
    endYear: 1909,
    startSoot: 0.16,
    endSoot: 0.68,
    summary: 'Factory chimneys coat woodland trunks with coal ash, killing sensitive lichens.',
  },
  {
    id: 'peak_smog',
    name: 'Peak Industrial Smog',
    startYear: 1910,
    endYear: 1949,
    startSoot: 0.68,
    endSoot: 0.94,
    summary: 'Charcoal-blackened bark conceals melanic carbonaria moths while exposing pale wings.',
  },
  {
    id: 'clean_air_act',
    name: 'Clean Air Transition',
    startYear: 1950,
    endYear: 1974,
    startSoot: 0.94,
    endSoot: 0.42,
    summary: 'Smoke-control laws clear the skies; rain washes soot from bark and pale lichens return.',
  },
  {
    id: 'canopy_recovery',
    name: 'Canopy Recovery',
    startYear: 1975,
    endYear: 2100,
    startSoot: 0.42,
    endSoot: 0.10,
    summary: 'Silver birch trunks and lush lichens rebound, reversing directional selection back to typica.',
  },
];

export const MORPHS: Record<MorphType, MorphInfo> = {
  typica: {
    id: 'typica',
    name: 'Typica (Light)',
    scientificName: 'B. betularia f. typica',
    textureKey: 'moth_typica',
    baseTone: 0.10,
    colorHex: '#e8e2d0',
    isMutant: false,
    unlockCost: 0,
    traitSummary: 'Recessive pale-speckled morph (cc). Masters camouflage on lichen-silver birch bark.',
  },
  carbonaria: {
    id: 'carbonaria',
    name: 'Carbonaria (Dark)',
    scientificName: 'B. betularia f. carbonaria',
    textureKey: 'moth_carbonaria',
    baseTone: 0.92,
    colorHex: '#4f5660',
    isMutant: false,
    unlockCost: 0,
    traitSummary: 'Dominant melanic morph (CC / Cc). Blends invisibly into charcoal-soot trunks.',
  },
  mutant_lichen: {
    id: 'mutant_lichen',
    name: 'Lichen Weaver',
    scientificName: 'B. betularia var. viridis',
    textureKey: 'moth_mutant_lichen',
    baseTone: 0.24,
    colorHex: '#7cb584',
    isMutant: true,
    unlockCost: 35,
    traitSummary: 'Exotic moss-vein mutant. Gains 75% stealth bonus on lichen patches and epiphytic ferns.',
  },
  mutant_ember: {
    id: 'mutant_ember',
    name: 'Ember Vein',
    scientificName: 'B. betularia var. ignis',
    textureKey: 'moth_mutant_ember',
    baseTone: 0.78,
    colorHex: '#d48742',
    isMutant: true,
    unlockCost: 55,
    traitSummary: 'Exotic copper-charcoal mutant. Thrives on dark soot and resists Wildfire Smoke stress.',
  },
  mutant_frost: {
    id: 'mutant_frost',
    name: 'Glacial Frost',
    scientificName: 'B. betularia var. nivis',
    textureKey: 'moth_mutant_frost',
    baseTone: 0.16,
    colorHex: '#9ac6df',
    isMutant: true,
    unlockCost: 75,
    traitSummary: 'Exotic pale crystalline mutant. Immune to Unseasonable Frost and blends on pale bark.',
  },
};

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'first_rescue',
    title: 'Steady Hand',
    description: 'Relocate a moth onto better-camouflaged bark or away from a swooping bird.',
    encyclopediaId: 'camouflage',
    rewardResearch: 20,
  },
  {
    id: 'first_cross',
    title: 'Field Geneticist',
    description: 'Perform your first selective trait cross in the Breeding panel.',
    encyclopediaId: 'mendelian',
    rewardResearch: 20,
  },
  {
    id: 'melanic_shift',
    title: 'Industrial Melanism',
    description: 'Observe dark carbonaria moths surpass 60% of the canopy population.',
    encyclopediaId: 'directional_selection',
    rewardResearch: 30,
  },
  {
    id: 'mutant_unlocked',
    title: 'Novel Variant',
    description: 'Unlock and splice an exotic wing pattern in the Genetic Mutation Lab.',
    encyclopediaId: 'mutation',
    rewardResearch: 25,
  },
  {
    id: 'survive_disruption',
    title: 'Weathering the Storm',
    description: 'Guide the population safely through an environmental disruption.',
    encyclopediaId: 'disruptions',
    rewardResearch: 25,
  },
  {
    id: 'clean_air_reversal',
    title: 'Reverse Selection',
    description: 'Witness light typica moths reclaim 55%+ after Clean Air Recovery begins (1955+).',
    encyclopediaId: 'clean_air',
    rewardResearch: 40,
  },
  {
    id: 'century_guardian',
    title: 'Century Naturalist',
    description: 'Sustain a living peppered moth lineage from 1850 all the way to the year 2000.',
    encyclopediaId: 'dominoes',
    rewardResearch: 50,
  },
];

export const ENCYCLOPEDIA: Record<string, EncyclopediaEntry> = {
  camouflage: {
    id: 'camouflage',
    title: 'Cryptic Coloration & Visual Predation',
    tag: 'Ecology',
    body: 'Peppered moths rest motionless on tree trunks by day. Insectivorous birds hunt by sight, spotting wings that contrast sharply against local bark and lichen tones.',
  },
  mendelian: {
    id: 'mendelian',
    title: 'Dominant & Recessive Wing Alleles',
    tag: 'Genetics',
    body: 'The dark carbonaria trait is controlled by a dominant allele (C), while light typica is recessive (cc). Crossing two dark carriers (Cc × Cc) can still yield pale offspring.',
  },
  directional_selection: {
    id: 'directional_selection',
    title: 'Directional Selection & Industrial Melanism',
    tag: 'Evolution',
    body: 'When coal soot blackened 19th-century birch woods, survival odds flipped rapidly. Dark moths survived to reproduce far more often, driving the melanic allele from <2% to >90%.',
  },
  mutation: {
    id: 'mutation',
    title: 'Genetic Mutation & Phenotypic Diversity',
    tag: 'Mutation Lab',
    body: 'Random DNA mutations introduce novel wing pigments and micro-habitat adaptations. While rare at first, beneficial mutations can buffer a population against sudden shocks.',
  },
  disruptions: {
    id: 'disruptions',
    title: 'Abiotic Shocks & Ecological Bottlenecks',
    tag: 'Climate',
    body: 'Acid rain strips delicate lichens, wildfire smoke darkens skies, and unseasonable frosts chill breeding cycles—testing whether genetic diversity can prevent extinction.',
  },
  clean_air: {
    id: 'clean_air',
    title: 'Clean Air Recovery & Selection Reversal',
    tag: 'Conservation',
    body: 'Following mid-20th-century Clean Air legislation, soot washed away and silver lichens recolonized birch bark. Predatory birds shifted back to eating dark moths, restoring typica.',
  },
  dominoes: {
    id: 'dominoes',
    title: 'Trophic Cascades & Ecosystem Dominoes',
    tag: 'Ecosystem',
    body: 'No species evolves in isolation. Expanding epiphytic ferns create new micro-shelters, while secondary predators like tawny owls reshape canopy hunting pressure.',
  },
};

export const DISRUPTION_INFO: Record<
  DisruptionType,
  { name: string; description: string; durationSec: number }
> = {
  acid_rain: {
    name: 'Acid Rain',
    description: 'Corrosive rainfall shrinks pale lichen patches and exposes pale wings.',
    durationSec: 15,
  },
  wildfire_smoke: {
    name: 'Wildfire Smoke',
    description: 'Thick drifting smoke & ash darken the canopy temporarily. Ember Vein thrives.',
    durationSec: 15,
  },
  frost: {
    name: 'Unseasonable Frost',
    description: 'Sudden rime frost chills breeding and pales bark. Glacial Frost is immune.',
    durationSec: 15,
  },
};

export function getEraForYear(year: number): EraConfig {
  for (let i = ERAS.length - 1; i >= 0; i--) {
    if (year >= ERAS[i].startYear) return ERAS[i];
  }
  return ERAS[0];
}

export function getTargetSootForYear(year: number): number {
  const era = getEraForYear(year);
  const span = Math.max(1, era.endYear - era.startYear);
  const t = Math.max(0, Math.min(1, (year - era.startYear) / span));
  // Smoothstep interpolation within era
  const smooth = t * t * (3 - 2 * t);
  return era.startSoot + (era.endSoot - era.startSoot) * smooth;
}

/**
 * Predict Mendelian-inspired offspring probabilities for crossing two morphs.
 */
export function getCrossProbabilities(
  a: MorphType,
  b: MorphType
): Array<{ morph: MorphType; pct: number }> {
  if (a === b) {
    if (a === 'carbonaria') {
      // Assume heterozygous mix in population: 85% carbonaria, 15% typica
      return [
        { morph: 'carbonaria', pct: 85 },
        { morph: 'typica', pct: 15 },
      ];
    }
    if (a === 'typica') {
      return [{ morph: 'typica', pct: 100 }];
    }
    return [
      { morph: a, pct: 80 },
      { morph: 'typica', pct: 10 },
      { morph: 'carbonaria', pct: 10 },
    ];
  }

  // Distinct parents
  const pair = [a, b];
  if (pair.includes('typica') && pair.includes('carbonaria')) {
    return [
      { morph: 'carbonaria', pct: 60 },
      { morph: 'typica', pct: 40 },
    ];
  }
  // One or both are mutants
  return [
    { morph: a, pct: 50 },
    { morph: b, pct: 50 },
  ];
}
