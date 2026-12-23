import type { AntibioticId, StrainType } from './types';

export interface StrainInfo {
  id: StrainType;
  name: string;
  code: string;
  targetDrug: AntibioticId;
  accentHex: string;
  growthRate: number;
}

export interface AntibioticInfo {
  id: AntibioticId;
  name: string;
  shortName: string;
  targetStrain: StrainType | 'all';
  targetLabel: string;
  accentHex: string;
  accentInt: number;
  courseDuration: number;
  mutationMultiplier: number;
  broadSpectrum: boolean;
  description: string;
}

export const STRAINS: Record<StrainType, StrainInfo> = {
  alpha: {
    id: 'alpha',
    name: 'Cocci-α',
    code: 'α',
    targetDrug: 'penicillin',
    accentHex: '#38e8ff',
    growthRate: 1.0,
  },
  beta: {
    id: 'beta',
    name: 'Bacilli-β',
    code: 'β',
    targetDrug: 'macrolide',
    accentHex: '#4ade80',
    growthRate: 1.05,
  },
  gamma: {
    id: 'gamma',
    name: 'Spirilla-γ',
    code: 'γ',
    targetDrug: 'fluoroquin',
    accentHex: '#c084fc',
    growthRate: 1.1,
  },
};

export const ANTIBIOTICS: Record<AntibioticId, AntibioticInfo> = {
  penicillin: {
    id: 'penicillin',
    name: 'Penicillin-G',
    shortName: 'PEN-G',
    targetStrain: 'alpha',
    targetLabel: 'Targets α',
    accentHex: '#38e8ff',
    accentInt: 0x38e8ff,
    courseDuration: 7.2,
    mutationMultiplier: 1.0,
    broadSpectrum: false,
    description: 'Narrow-spectrum β-lactam. Cleanly clears Cocci-α when completed.',
  },
  macrolide: {
    id: 'macrolide',
    name: 'Macrolide-X',
    shortName: 'MAC-X',
    targetStrain: 'beta',
    targetLabel: 'Targets β',
    accentHex: '#2dd4bf',
    accentInt: 0x2dd4bf,
    courseDuration: 7.2,
    mutationMultiplier: 1.0,
    broadSpectrum: false,
    description: 'Narrow-spectrum protein blocker. Ideal for Bacilli-β infections.',
  },
  fluoroquin: {
    id: 'fluoroquin',
    name: 'Fluoroquin-Z',
    shortName: 'FLQ-Z',
    targetStrain: 'gamma',
    targetLabel: 'Targets γ',
    accentHex: '#c084fc',
    accentInt: 0xc084fc,
    courseDuration: 7.2,
    mutationMultiplier: 1.0,
    broadSpectrum: false,
    description: 'Narrow-spectrum DNA gyrase inhibitor. Targets Spirilla-γ.',
  },
  broad: {
    id: 'broad',
    name: 'Broad-Spec',
    shortName: 'BROAD',
    targetStrain: 'all',
    targetLabel: 'All (High Risk)',
    accentHex: '#fbbf24',
    accentInt: 0xfbbf24,
    courseDuration: 5.8,
    mutationMultiplier: 3.1,
    broadSpectrum: true,
    description: 'Hits α/β/γ rapidly, but drives heavy mutation & resistance pressure!',
  },
};

export const ANTIBIOTIC_ORDER: AntibioticId[] = [
  'penicillin',
  'macrolide',
  'fluoroquin',
  'broad',
];

export const WARD_SIZE = 3;
export const MAX_COLONIES_PER_PLATE = 42;
export const DISH_INNER_RADIUS = 0.76;
export const UV_COOLDOWN_SECONDS = 15.0;
export const PATIENTS_PER_SHIFT = 4;

export const BIOLOGY_TIPS: string[] = [
  'Finish full courses! Stopping early kills green sensitive cells, freeing crimson mutants from competition.',
  'Match narrow-spectrum drugs (α→PEN-G, β→MAC-X, γ→FLQ-Z) to minimize resistance selection.',
  'Rotate drugs if a dish builds single-drug resistance, or blast mutants with UV Purge.',
  'Broad-Spec works on any strain during shortages, but spikes mutation rate 3×.',
  'Natural selection favors resistant mutants whenever sensitive competitors are wiped out halfway.',
];
