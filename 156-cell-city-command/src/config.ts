import { OrganelleType, ShiftGoal, UpgradeOption } from './types';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const ORGANELLE_COLORS: Record<OrganelleType, number> = {
  nucleus: 0xd94dff,
  rough_er: 0x2be6ff,
  golgi: 0xffaa3b,
  mitochondrion: 0xff6b42,
  lysosome: 0x6cff52,
  export_port: 0x45f5d8,
};

export const ORGANELLE_SPRITE_KEY: Record<OrganelleType, string> = {
  nucleus: 'org_nucleus',
  rough_er: 'org_rough_er',
  golgi: 'org_golgi',
  mitochondrion: 'org_mitochondrion',
  lysosome: 'org_lysosome',
  export_port: 'org_export_port',
};

// Base scale calibrated from generated sprite body bounding boxes so every organelle
// looks balanced inside the 1280x720 cell interior.
export const ORGANELLE_BASE_SCALE: Record<OrganelleType, number> = {
  nucleus: 0.44,
  rough_er: 0.44,
  golgi: 0.43,
  mitochondrion: 0.40,
  lysosome: 0.36,
  export_port: 0.42,
};

export interface InitialOrganellePlacement {
  id: string;
  type: OrganelleType;
  label: string;
  x: number;
  y: number;
  processDuration: number;
  maxInput: number;
  maxOutput: number;
}

export const INITIAL_ORGANELLES: InitialOrganellePlacement[] = [
  {
    id: 'nucleus_1',
    type: 'nucleus',
    label: 'NUCLEUS',
    x: 245,
    y: 345,
    processDuration: 4.0,
    maxInput: 0,
    maxOutput: 4,
  },
  {
    id: 'rough_er_1',
    type: 'rough_er',
    label: 'ROUGH ER',
    x: 545,
    y: 235,
    processDuration: 3.4,
    maxInput: 4,
    maxOutput: 4,
  },
  {
    id: 'golgi_1',
    type: 'golgi',
    label: 'GOLGI',
    x: 845,
    y: 335,
    processDuration: 3.2,
    maxInput: 4,
    maxOutput: 4,
  },
  {
    id: 'export_1',
    type: 'export_port',
    label: 'MEMBRANE PORT',
    x: 1110,
    y: 355,
    processDuration: 0,
    maxInput: 99,
    maxOutput: 0,
  },
  {
    id: 'mito_1',
    type: 'mitochondrion',
    label: 'MITOCHONDRION',
    x: 390,
    y: 535,
    processDuration: 2.8,
    maxInput: 0,
    maxOutput: 0,
  },
  {
    id: 'lyso_1',
    type: 'lysosome',
    label: 'LYSOSOME',
    x: 780,
    y: 540,
    processDuration: 2.2,
    maxInput: 0,
    maxOutput: 3,
  },
];

export const EXTRA_EVOLUTION_SLOTS = {
  mito_2: {
    id: 'mito_2',
    type: 'mitochondrion' as OrganelleType,
    label: 'MITOCHONDRION II',
    x: 560,
    y: 565,
    processDuration: 2.6,
    maxInput: 0,
    maxOutput: 0,
  },
  rough_er_2: {
    id: 'rough_er_2',
    type: 'rough_er' as OrganelleType,
    label: 'ROUGH ER II',
    x: 555,
    y: 410,
    processDuration: 3.2,
    maxInput: 4,
    maxOutput: 4,
  },
  lyso_2: {
    id: 'lyso_2',
    type: 'lysosome' as OrganelleType,
    label: 'LYSOSOME II',
    x: 945,
    y: 525,
    processDuration: 2.0,
    maxInput: 0,
    maxOutput: 3,
  },
};

export function getShiftGoal(shift: number): ShiftGoal {
  const quotas = [4, 6, 8, 11, 14, 18];
  const quota = shift <= quotas.length ? quotas[shift - 1] : 18 + (shift - quotas.length) * 4;
  return {
    shift,
    proteinQuota: quota,
    title: `Shift ${shift}`,
    wasteRateMultiplier: 1 + (shift - 1) * 0.24,
    moteInterval: Math.max(2.1, 3.6 - (shift - 1) * 0.2),
  };
}

export interface UpgradeFlags {
  autoMrnaToEr: boolean;
  autoErToGolgi: boolean;
  autoLysosome: boolean;
  hasMito2: boolean;
  hasEr2: boolean;
  hasLyso2: boolean;
  overclockCount: number;
  golgiCapacityLevel: number;
}

export function buildUpgradeChoices(flags: UpgradeFlags): UpgradeOption[] {
  const choices: UpgradeOption[] = [];

  // 1. Organelle Overclock (speed at the cost of waste/heat)
  if (flags.overclockCount % 2 === 0) {
    choices.push({
      id: 'overclock_ribosomes',
      category: 'overclock',
      title: 'Hyper-Ribosome Overclock',
      description: 'Rough ER & Golgi work +35% faster, but generate +25% more cellular heat & waste.',
      atpCost: 0,
    });
  } else {
    choices.push({
      id: 'overclock_cristae',
      category: 'overclock',
      title: 'Turbo Cristae Surge',
      description: 'Mitochondria generate +40% more ATP per cycle, but run hotter under load.',
      atpCost: 0,
    });
  }

  // 2. Specialized Pathway (automated transport)
  if (!flags.autoMrnaToEr) {
    choices.push({
      id: 'pathway_mrna_er',
      category: 'pathway',
      title: 'mRNA Cytoskeleton Rail',
      description: 'Automatically routes finished mRNA blueprints from the Nucleus straight to Rough ER.',
      atpCost: 0,
    });
  } else if (!flags.autoErToGolgi) {
    choices.push({
      id: 'pathway_er_golgi',
      category: 'pathway',
      title: 'COPII Vesicle Express',
      description: 'Automatically shuttles newly folded proteins from Rough ER directly into the Golgi.',
      atpCost: 0,
    });
  } else if (!flags.autoLysosome) {
    choices.push({
      id: 'pathway_auto_lyso',
      category: 'pathway',
      title: 'Autophagy Patrol Lane',
      description: 'Lysosomes automatically dispatch digestive enzymes toward nearby waste sludge.',
      atpCost: 0,
    });
  } else {
    choices.push({
      id: 'pathway_rapid_flow',
      category: 'pathway',
      title: 'Kinesin Super-Highway',
      description: 'All vesicles, mRNA strands, and enzyme orbs travel +40% faster across the cytoplasm.',
      atpCost: 0,
    });
  }

  // 3. Cellular Evolution (spend ATP for new organelles / capacity)
  if (!flags.hasMito2) {
    choices.push({
      id: 'evolve_mito2',
      category: 'evolution',
      title: 'Mitochondrial Fission',
      description: 'Grow a 2nd Mitochondrion inside the cell to double your steady ATP power supply.',
      atpCost: 30,
    });
  } else if (!flags.hasEr2) {
    choices.push({
      id: 'evolve_er2',
      category: 'evolution',
      title: 'Expanded Rough ER Cluster',
      description: 'Grow a 2nd Rough ER & Ribosome station to synthesize two protein batches at once.',
      atpCost: 35,
    });
  } else if (!flags.hasLyso2) {
    choices.push({
      id: 'evolve_lyso2',
      category: 'evolution',
      title: 'Secondary Lysosome Pod',
      description: 'Add a 2nd Lysosome station to double cellular waste digestion speed.',
      atpCost: 30,
    });
  } else {
    choices.push({
      id: 'evolve_membrane_boost',
      category: 'evolution',
      title: 'Membrane Super-Efficiency',
      description: 'Restore +35% Cell Health, clear all current waste, and boost Golgi vesicle output.',
      atpCost: 25,
    });
  }

  return choices;
}
