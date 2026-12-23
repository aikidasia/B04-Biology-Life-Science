import { EnzymeShape, EnzymeSpec, LevelConfig } from './types';

export const ENZYME_ORDER: EnzymeShape[] = ['triangle', 'circle', 'square', 'star'];

export const ENZYME_SPECS: Record<EnzymeShape, EnzymeSpec> = {
  triangle: {
    shape: 'triangle',
    label: 'Neutralase',
    shortName: 'TRI',
    color: 0xff7849,
    hex: '#ff7849',
    darkColor: 0xb93c14,
    lightColor: 0xffb396,
    optTemp: 37,
    tempTol: 13,
    optPh: 7.0,
    phTol: 1.9,
    baseEa: 0.32,
  },
  circle: {
    shape: 'circle',
    label: 'Acidolase',
    shortName: 'CIR',
    color: 0x38bdf8,
    hex: '#38bdf8',
    darkColor: 0x0369a1,
    lightColor: 0xbae6fd,
    optTemp: 34,
    tempTol: 13,
    optPh: 5.4,
    phTol: 1.9,
    baseEa: 0.30,
  },
  square: {
    shape: 'square',
    label: 'Alkalase',
    shortName: 'SQR',
    color: 0x34d399,
    hex: '#34d399',
    darkColor: 0x047857,
    lightColor: 0xa7f3d0,
    optTemp: 40,
    tempTol: 13,
    optPh: 8.3,
    phTol: 1.9,
    baseEa: 0.28,
  },
  star: {
    shape: 'star',
    label: 'Thermolase',
    shortName: 'STR',
    color: 0xfbbf24,
    hex: '#fbbf24',
    darkColor: 0xb45309,
    lightColor: 0xfef08a,
    optTemp: 46,
    tempTol: 14,
    optPh: 7.2,
    phTol: 2.0,
    baseEa: 0.25,
  },
};

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Lock & Key Lab',
    subtitle: 'Match active-site pockets & tune Temp / pH',
    quota: 14,
    timeLimit: 80,
    lanes: 2,
    cols: 3,
    shapes: ['triangle', 'circle'],
    startTemp: 36,
    startPh: 6.4,
    spawnInterval: 2.35,
    inhibitorChance: 0,
    mutatorChance: 0,
    surgeInterval: 999,
    tip: 'Place matching enzyme shapes on slots! Keep Temp & pH in the green zone.',
  },
  {
    id: 2,
    name: 'Thermal Surge',
    subtitle: 'Defend active sites from heat spikes',
    quota: 22,
    timeLimit: 90,
    lanes: 2,
    cols: 3,
    shapes: ['triangle', 'circle', 'square'],
    startTemp: 37,
    startPh: 7.0,
    spawnInterval: 2.05,
    inhibitorChance: 0.08,
    mutatorChance: 0,
    surgeInterval: 22,
    tip: 'Heat spikes denature enzymes! Use COOL FLUSH or install a SHIELD.',
  },
  {
    id: 3,
    name: 'Inhibitor Ambush',
    subtitle: 'Outcompete sneaky active-site blockers',
    quota: 28,
    timeLimit: 95,
    lanes: 2,
    cols: 4,
    shapes: ['triangle', 'circle', 'square'],
    startTemp: 37,
    startPh: 6.9,
    spawnInterval: 1.85,
    inhibitorChance: 0.22,
    mutatorChance: 0.08,
    surgeInterval: 24,
    tip: 'Purple inhibitors clog pockets! Hit BOOST SUBSTRATE to outcompete them.',
  },
  {
    id: 4,
    name: 'Mutating Substrates',
    subtitle: 'Reconfigure pockets for shape-shifters',
    quota: 35,
    timeLimit: 100,
    lanes: 3,
    cols: 3,
    shapes: ['triangle', 'circle', 'square', 'star'],
    startTemp: 39,
    startPh: 7.0,
    spawnInterval: 1.7,
    inhibitorChance: 0.2,
    mutatorChance: 0.24,
    surgeInterval: 20,
    tip: 'Flashing substrates mutate mid-lane! Swap enzyme shapes & chain combos.',
  },
  {
    id: 5,
    name: 'Catalytic Mastery',
    subtitle: 'Full-speed biochemical assembly line',
    quota: 46,
    timeLimit: 110,
    lanes: 3,
    cols: 4,
    shapes: ['triangle', 'circle', 'square', 'star'],
    startTemp: 39,
    startPh: 7.1,
    spawnInterval: 1.5,
    inhibitorChance: 0.24,
    mutatorChance: 0.28,
    surgeInterval: 17,
    tip: 'Master Temp, pH, Shields, Cooling Flushes & Substrate Boosts to win!',
  },
];

export const TEMP_MIN = 10;
export const TEMP_MAX = 70;
export const PH_MIN = 2.0;
export const PH_MAX = 12.0;

export const ENERGY_COSTS = {
  coolFlush: 30,
  shield: 25,
  substrateBoost: 35,
};

export interface KineticsResult {
  rate: number;        // 0..1.2
  tempFactor: number;  // 0..1
  phFactor: number;    // 0..1
  stressRate: number;  // >0 accumulating denaturation stress, <0 recovering
  inDanger: boolean;
  dangerReason: 'none' | 'heat' | 'ph' | 'both';
}

export function computeEnzymeKinetics(
  shape: EnzymeShape,
  temp: number,
  ph: number,
  shielded: boolean,
): KineticsResult {
  const spec = ENZYME_SPECS[shape];

  // Asymmetric temperature curve: cold slows gradually; heat above optTemp drops steeply
  const dTemp = temp - spec.optTemp;
  let tempFactor: number;
  if (dTemp <= 0) {
    tempFactor = Math.exp(-0.5 * Math.pow(dTemp / (spec.tempTol * 1.15), 2));
  } else {
    tempFactor = Math.exp(-0.5 * Math.pow(dTemp / (spec.tempTol * 0.72), 2));
  }

  // Symmetric pH bell curve
  const dPh = ph - spec.optPh;
  const phFactor = Math.exp(-0.5 * Math.pow(dPh / (spec.phTol * 0.85), 2));

  const rate = Math.max(0.06, tempFactor * phFactor);

  // Denaturation danger zones
  const heatOver = Math.max(0, dTemp - spec.tempTol * 0.78);
  const phOver = Math.max(0, Math.abs(dPh) - spec.phTol * 0.92);

  let stressRate = -0.18; // cools down safely when in zone
  let dangerReason: 'none' | 'heat' | 'ph' | 'both' = 'none';

  if (heatOver > 0 || phOver > 0) {
    const heatStress = heatOver > 0 ? 0.08 + heatOver * 0.022 : 0;
    const phStress = phOver > 0 ? 0.08 + phOver * 0.095 : 0;
    const rawStress = heatStress + phStress;
    stressRate = shielded ? rawStress * 0.22 : rawStress;
    if (heatOver > 0 && phOver > 0) dangerReason = 'both';
    else if (heatOver > 0) dangerReason = 'heat';
    else dangerReason = 'ph';
  }

  return {
    rate,
    tempFactor,
    phFactor,
    stressRate,
    inDanger: dangerReason !== 'none',
    dangerReason,
  };
}
