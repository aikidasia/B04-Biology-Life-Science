import { BloodProfile, BloodType, FlowerOrder, FlowerVariety, TransfusionResult } from './types';

export const BLOOD_PROFILES: Record<BloodType, BloodProfile> = {
  A: {
    type: 'A',
    genotypes: ['Iᴬ Iᴬ', 'Iᴬ i'],
    antigens: ['A'],
    antibodies: ['Anti-B'],
    antigenLabel: 'Antigen A',
    antibodyLabel: 'Anti-B',
    roleTag: 'Accepts A, O',
  },
  B: {
    type: 'B',
    genotypes: ['Iᴮ Iᴮ', 'Iᴮ i'],
    antigens: ['B'],
    antibodies: ['Anti-A'],
    antigenLabel: 'Antigen B',
    antibodyLabel: 'Anti-A',
    roleTag: 'Accepts B, O',
  },
  AB: {
    type: 'AB',
    genotypes: ['Iᴬ Iᴮ'],
    antigens: ['A', 'B'],
    antibodies: [],
    antigenLabel: 'A & B (Codom.)',
    antibodyLabel: 'None',
    roleTag: 'Universal Recipient',
  },
  O: {
    type: 'O',
    genotypes: ['i i'],
    antigens: [],
    antibodies: ['Anti-A', 'Anti-B'],
    antigenLabel: 'None',
    antibodyLabel: 'Anti-A & Anti-B',
    roleTag: 'Universal Donor',
  },
};

export const BLOOD_TYPES: BloodType[] = ['A', 'B', 'AB', 'O'];

export function pickRandomGenotype(type: BloodType): string {
  const list = BLOOD_PROFILES[type].genotypes;
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Enforces authentic HS Biology ABO red-blood-cell compatibility:
 * Recipient plasma antibodies attack matching donor RBC antigens -> agglutination!
 */
export function checkTransfusion(donor: BloodType, recipient: BloodType): TransfusionResult {
  const donorProfile = BLOOD_PROFILES[donor];
  const recProfile = BLOOD_PROFILES[recipient];

  const attacked: string[] = [];
  const antibodies: string[] = [];

  for (const ag of donorProfile.antigens) {
    const matchingAb = `Anti-${ag}`;
    if (recProfile.antibodies.includes(matchingAb)) {
      attacked.push(ag);
      antibodies.push(matchingAb);
    }
  }

  if (attacked.length === 0) {
    if (donor === 'O' && recipient !== 'O') {
      return {
        safe: true,
        reason: `Safe! Type O (ii) has no A/B antigens — universal red-cell donor.`,
      };
    }
    if (recipient === 'AB' && donor !== 'AB') {
      return {
        safe: true,
        reason: `Safe! Type AB (IᴬIᴮ) has no plasma antibodies — universal recipient.`,
      };
    }
    return {
      safe: true,
      reason: `Safe exact match! Donor ${donor} matches Recipient ${recipient}.`,
    };
  }

  const abStr = antibodies.join(' & ');
  const agStr = attacked.join(' & ');
  return {
    safe: false,
    clumpingAntibody: abStr,
    attackedAntigen: agStr,
    reason: `Recipient Type ${recipient} has ${abStr} antibodies that clumped Donor ${donor}'s ${agStr} antigen(s)!`,
  };
}

export interface FlowerMeta {
  variety: FlowerVariety;
  name: string;
  genotype: string;
  alleles: [string, string];
  frame: number;
  accentColor: number;
  hexColor: string;
}

export const FLOWER_META: Record<FlowerVariety, FlowerMeta> = {
  red: {
    variety: 'red',
    name: 'Crimson Red',
    genotype: 'RR',
    alleles: ['R', 'R'],
    frame: 0,
    accentColor: 0xd7263d,
    hexColor: '#d7263d',
  },
  white: {
    variety: 'white',
    name: 'Snow White',
    genotype: 'WW',
    alleles: ['W', 'W'],
    frame: 1,
    accentColor: 0x7c97a6,
    hexColor: '#6d8a99',
  },
  pink: {
    variety: 'pink',
    name: 'Blended Pink',
    genotype: 'RW',
    alleles: ['R', 'W'],
    frame: 2,
    accentColor: 0xec6b96,
    hexColor: '#d95380',
  },
  mutant: {
    variety: 'mutant',
    name: 'Codominant Spotted',
    genotype: 'CᴿCᵂ',
    alleles: ['R', 'W'],
    frame: 3,
    accentColor: 0x9b2242,
    hexColor: '#9b2242',
  },
};

export interface CrossOutcome {
  punnett: { genotype: string; variety: FlowerVariety }[];
  chosen: { genotype: string; variety: FlowerVariety };
  summary: string;
}

/**
 * Computes a 2x2 Punnett square for snapdragon parents.
 * Standard mode: Incomplete Dominance (R + W -> RW Blended Pink).
 * Gene-Spliced mode: Codominance (R + W -> C^R C^W Spotted Red & White).
 */
export function crossSnapdragons(
  p1: FlowerVariety,
  p2: FlowerVariety,
  geneSpliced: boolean
): CrossOutcome {
  const a1 = FLOWER_META[p1].alleles;
  const a2 = FLOWER_META[p2].alleles;

  const punnett: { genotype: string; variety: FlowerVariety }[] = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const pair = [a1[r], a2[c]].sort(); // 'R' comes before 'W'
      if (pair[0] === 'R' && pair[1] === 'R') {
        punnett.push({ genotype: 'RR', variety: 'red' });
      } else if (pair[0] === 'W' && pair[1] === 'W') {
        punnett.push({ genotype: 'WW', variety: 'white' });
      } else if (geneSpliced) {
        punnett.push({ genotype: 'CᴿCᵂ', variety: 'mutant' });
      } else {
        punnett.push({ genotype: 'RW', variety: 'pink' });
      }
    }
  }

  // Pick a random cell from the 4 Punnett outcomes (weighted naturally by Mendelian/non-Mendelian ratio)
  const chosen = punnett[Math.floor(Math.random() * punnett.length)];

  const counts: Record<FlowerVariety, number> = { red: 0, white: 0, pink: 0, mutant: 0 };
  for (const cell of punnett) counts[cell.variety]++;
  const parts: string[] = [];
  if (counts.red) parts.push(`${counts.red * 25}% Red`);
  if (counts.pink) parts.push(`${counts.pink * 25}% Pink`);
  if (counts.mutant) parts.push(`${counts.mutant * 25}% Codom. Spotted`);
  if (counts.white) parts.push(`${counts.white * 25}% White`);

  return {
    punnett,
    chosen,
    summary: parts.join(' · '),
  };
}

export const FLOWER_ORDERS: FlowerOrder[] = [
  {
    target: 'pink',
    label: 'Breed Blended Pink (RW)',
    genotypeHint: 'Cross RR × WW (Incomplete Dominance)',
    rewardScore: 180,
    rewardTrust: 20,
  },
  {
    target: 'mutant',
    label: 'Splice Codominant Spotted (CᴿCᵂ)',
    genotypeHint: 'Enable Gene Splicer + Cross R & W alleles',
    rewardScore: 320,
    rewardTrust: 35,
  },
  {
    target: 'red',
    label: 'Cultivate Pure Crimson (RR)',
    genotypeHint: 'Cross RR × RR or RW × RW',
    rewardScore: 140,
    rewardTrust: 15,
  },
  {
    target: 'white',
    label: 'Cultivate Pure White (WW)',
    genotypeHint: 'Cross WW × WW or RW × RW',
    rewardScore: 140,
    rewardTrust: 15,
  },
];

export const PATIENT_NAMES = [
  'Maya Lin',
  'Arthur Reyes',
  'Devon Patel',
  'Elena Vance',
  'Samira Okafor',
  'Lucas Meyer',
  'Nadia Chen',
  'Owen Brooks',
];
