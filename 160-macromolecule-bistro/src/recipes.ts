import type {
  CustomerArchetype,
  MacroType,
  MonomerType,
  RecipeSpec,
} from './types';

export interface MonomerMeta {
  type: MonomerType;
  label: string;
  shortLabel: string;
  subLabel: string;
  textureKey: string;
  color: number;
  hex: string;
  macroType: MacroType;
}

export const MONOMER_LIST: MonomerMeta[] = [
  {
    type: 'glucose',
    label: 'Glucose',
    shortLabel: 'Glucose',
    subLabel: 'Monosaccharide',
    textureKey: 'monomer_glucose',
    color: 0xf5b324,
    hex: '#f5b324',
    macroType: 'carbohydrate',
  },
  {
    type: 'glycerol',
    label: 'Glycerol',
    shortLabel: 'Glycerol',
    subLabel: 'Lipid Backbone',
    textureKey: 'monomer_glycerol',
    color: 0x2ec4b6,
    hex: '#2ec4b6',
    macroType: 'lipid',
  },
  {
    type: 'fatty_acid',
    label: 'Fatty Acid',
    shortLabel: 'Fatty Acid',
    subLabel: 'Hydrocarbon Tail',
    textureKey: 'monomer_fatty_acid',
    color: 0xff7b3d,
    hex: '#ff7b3d',
    macroType: 'lipid',
  },
  {
    type: 'amino',
    label: 'Amino Acid',
    shortLabel: 'Amino Acid',
    subLabel: 'Protein Block',
    textureKey: 'monomer_amino',
    color: 0x22c55e,
    hex: '#22c55e',
    macroType: 'protein',
  },
  {
    type: 'nucleotide',
    label: 'Nucleotide',
    shortLabel: 'Nucleotide',
    subLabel: 'DNA / RNA Unit',
    textureKey: 'monomer_nucleotide',
    color: 0x9b5de5,
    hex: '#9b5de5',
    macroType: 'nucleic_acid',
  },
];

export const MONOMER_META: Record<MonomerType, MonomerMeta> = {
  glucose: MONOMER_LIST[0],
  glycerol: MONOMER_LIST[1],
  fatty_acid: MONOMER_LIST[2],
  amino: MONOMER_LIST[3],
  nucleotide: MONOMER_LIST[4],
};

export const CUSTOMER_TEXTURE: Record<CustomerArchetype, string> = {
  runner: 'customer_runner',
  bear: 'customer_bear',
  muscle: 'customer_muscle',
  cell: 'customer_cell',
};

export const RECIPES: RecipeSpec[] = [
  // Carbohydrates (Dehydration Synthesis)
  {
    id: 'starch_3',
    title: 'Starch Trio',
    shortLabel: '3× Glucose',
    bioTag: 'Fast Energy Carb',
    macroType: 'carbohydrate',
    reaction: 'dehydration',
    customer: 'runner',
    customerName: 'Marathon Runner',
    requiredMonomers: ['glucose', 'glucose', 'glucose'],
    basePoints: 140,
    patienceSec: 36,
    minWave: 1,
    accentColor: 0xf59e0b,
    accentHex: '#f59e0b',
  },
  {
    id: 'glycogen_4',
    title: 'Glycogen Boost',
    shortLabel: '4× Glucose',
    bioTag: 'Sprint Carb Reserve',
    macroType: 'carbohydrate',
    reaction: 'dehydration',
    customer: 'runner',
    customerName: 'Marathon Runner',
    requiredMonomers: ['glucose', 'glucose', 'glucose', 'glucose'],
    basePoints: 185,
    patienceSec: 40,
    minWave: 2,
    accentColor: 0xf59e0b,
    accentHex: '#f59e0b',
  },
  // Lipids (Dehydration Synthesis)
  {
    id: 'diglyceride',
    title: 'Light Lipid',
    shortLabel: '1 Glyc + 2 FA',
    bioTag: 'Lipid Storage',
    macroType: 'lipid',
    reaction: 'dehydration',
    customer: 'bear',
    customerName: 'Hibernating Bear',
    requiredMonomers: ['glycerol', 'fatty_acid', 'fatty_acid'],
    basePoints: 155,
    patienceSec: 38,
    minWave: 1,
    accentColor: 0x0ea5a4,
    accentHex: '#0ea5a4',
  },
  {
    id: 'triglyceride',
    title: 'Triglyceride',
    shortLabel: '1 Glyc + 3 FA',
    bioTag: 'Long-Term Lipid',
    macroType: 'lipid',
    reaction: 'dehydration',
    customer: 'bear',
    customerName: 'Hibernating Bear',
    requiredMonomers: ['glycerol', 'fatty_acid', 'fatty_acid', 'fatty_acid'],
    basePoints: 210,
    patienceSec: 42,
    minWave: 1,
    accentColor: 0x0ea5a4,
    accentHex: '#0ea5a4',
  },
  // Proteins (Dehydration Synthesis)
  {
    id: 'tripeptide',
    title: 'Muscle Peptide',
    shortLabel: '3× Amino Acid',
    bioTag: 'Structural Protein',
    macroType: 'protein',
    reaction: 'dehydration',
    customer: 'muscle',
    customerName: 'Growing Muscle',
    requiredMonomers: ['amino', 'amino', 'amino'],
    basePoints: 150,
    patienceSec: 36,
    minWave: 1,
    accentColor: 0x16a34a,
    accentHex: '#16a34a',
  },
  {
    id: 'polypeptide_4',
    title: 'Enzyme Ribbon',
    shortLabel: '4× Amino Acid',
    bioTag: 'Enzymatic Protein',
    macroType: 'protein',
    reaction: 'dehydration',
    customer: 'muscle',
    customerName: 'Growing Muscle',
    requiredMonomers: ['amino', 'amino', 'amino', 'amino'],
    basePoints: 195,
    patienceSec: 40,
    minWave: 2,
    accentColor: 0x16a34a,
    accentHex: '#16a34a',
  },
  // Nucleic Acids (Dehydration Synthesis)
  {
    id: 'rna_strand_3',
    title: 'RNA Strand',
    shortLabel: '3× Nucleotide',
    bioTag: 'Nucleic Blueprint',
    macroType: 'nucleic_acid',
    reaction: 'dehydration',
    customer: 'cell',
    customerName: 'Dividing Cell',
    requiredMonomers: ['nucleotide', 'nucleotide', 'nucleotide'],
    basePoints: 165,
    patienceSec: 36,
    minWave: 1,
    accentColor: 0x8b5cf6,
    accentHex: '#8b5cf6',
  },
  {
    id: 'dna_strand_4',
    title: 'DNA Primer',
    shortLabel: '4× Nucleotide',
    bioTag: 'Genetic Polymer',
    macroType: 'nucleic_acid',
    reaction: 'dehydration',
    customer: 'cell',
    customerName: 'Dividing Cell',
    requiredMonomers: ['nucleotide', 'nucleotide', 'nucleotide', 'nucleotide'],
    basePoints: 220,
    patienceSec: 42,
    minWave: 2,
    accentColor: 0x8b5cf6,
    accentHex: '#8b5cf6',
  },
  // Hydrolysis Orders (Break polymer +H2O for immediate monomers!)
  {
    id: 'hydro_glucose',
    title: 'Instant Glucose',
    shortLabel: 'Split Starch (+H₂O)',
    bioTag: 'Hydrolysis Fuel',
    macroType: 'carbohydrate',
    reaction: 'hydrolysis',
    customer: 'runner',
    customerName: 'Sprint Runner',
    requiredMonomers: ['glucose', 'glucose', 'glucose'],
    basePoints: 160,
    patienceSec: 34,
    minWave: 1,
    accentColor: 0x0284c7,
    accentHex: '#0284c7',
  },
  {
    id: 'hydro_amino',
    title: 'Free Aminos',
    shortLabel: 'Split Peptide (+H₂O)',
    bioTag: 'Hydrolysis Repair',
    macroType: 'protein',
    reaction: 'hydrolysis',
    customer: 'muscle',
    customerName: 'Recovering Muscle',
    requiredMonomers: ['amino', 'amino', 'amino'],
    basePoints: 170,
    patienceSec: 34,
    minWave: 2,
    accentColor: 0x0284c7,
    accentHex: '#0284c7',
  },
];

export const FUNNY_MISTAKE_QUIPS: Record<CustomerArchetype, string[]> = {
  runner: [
    'Too greasy for a marathon!',
    'I need quick carbs, chef!',
    'My legs need glucose now!',
  ],
  bear: [
    'Not enough fat for winter!',
    'Brrr... where are my lipids?',
    'That won’t last till spring!',
  ],
  muscle: [
    'My ribosomes are confused!',
    'No peptide bonds, no gains!',
    'Where are my amino acids?!',
  ],
  cell: [
    'Mitosis delayed! Wrong strand!',
    'Need nucleotides to divide!',
    'My nucleus rejects this!',
  ],
};

export const HAPPY_QUIPS: Record<CustomerArchetype, string[]> = {
  runner: ['Pure ATP energy!', 'Ready to sprint!', 'Carb-loaded!'],
  bear: ['Cozy winter fuel!', 'Peak triglyceride!', 'Time to snooze!'],
  muscle: ['Peptide power!', 'Optimal folding!', 'Enzyme-tastic!'],
  cell: ['Ready for mitosis!', 'Crisp base pairs!', 'Replication go!'],
};

/** Checks whether a list of monomers on the mat matches a recipe's exact monomer counts */
export function matchesMonomerCounts(
  actual: MonomerType[],
  required: MonomerType[],
): boolean {
  if (actual.length !== required.length) return false;
  const counts = new Map<MonomerType, number>();
  for (const m of required) counts.set(m, (counts.get(m) ?? 0) + 1);
  for (const m of actual) {
    const c = counts.get(m) ?? 0;
    if (c <= 0) return false;
    counts.set(m, c - 1);
  }
  return true;
}

/** Checks if adding a candidate monomer to an existing mat cluster is chemically valid */
export function isCompatibleMonomer(
  existing: MonomerType[],
  candidate: MonomerType,
): { ok: boolean; reason?: string } {
  if (existing.length === 0) return { ok: true };
  const firstMacro = MONOMER_META[existing[0]].macroType;
  const candMacro = MONOMER_META[candidate].macroType;
  if (firstMacro !== candMacro) {
    return {
      ok: false,
      reason: `Can't bond ${MONOMER_META[candidate].label} to ${firstMacro.replace('_', ' ')}!`,
    };
  }
  if (firstMacro === 'lipid') {
    const glycerolCount = existing.filter((m) => m === 'glycerol').length;
    const faCount = existing.filter((m) => m === 'fatty_acid').length;
    if (candidate === 'glycerol' && glycerolCount >= 1) {
      return { ok: false, reason: 'Only 1 Glycerol backbone per lipid!' };
    }
    if (candidate === 'fatty_acid' && faCount >= 3) {
      return { ok: false, reason: 'Max 3 Fatty Acid tails per triglyceride!' };
    }
    return { ok: true };
  }
  if (existing.length >= 4) {
    return { ok: false, reason: 'Polymer chain is already full (4 monomers)!' };
  }
  return { ok: true };
}

export function pickNextRecipe(
  wave: number,
  nucleotideRush: boolean,
  hasActiveHydrolysis: boolean,
): RecipeSpec {
  if (nucleotideRush) {
    const nucRecipes = RECIPES.filter((r) => r.macroType === 'nucleic_acid');
    return nucRecipes[Math.floor(Math.random() * nucRecipes.length)];
  }
  let pool = RECIPES.filter((r) => r.minWave <= wave);
  // Keep at most one hydrolysis order active at a time so the hydrolysis station stays clean
  if (hasActiveHydrolysis) {
    pool = pool.filter((r) => r.reaction !== 'hydrolysis');
  }
  return pool[Math.floor(Math.random() * pool.length)];
}
