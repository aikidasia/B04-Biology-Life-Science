import { WaveConfig } from './types';

export const ISOTONIC_SOLUTE = 0.9; // 0.9% NaCl physiological baseline
export const SAFE_VOL_MIN = 32;
export const SAFE_VOL_MAX = 68;
export const WARN_VOL_MIN = 20;
export const WARN_VOL_MAX = 80;

export const WAVES: WaveConfig[] = [
  {
    waveNumber: 1,
    title: 'Osmotic Equilibrium',
    cellType: 'rbc',
    durationSec: 34,
    baseExtSolute: 0.9,
    shiftAmplitude: 0.55,
    shiftPeriodSec: 17,
    waveIntervalSec: 11,
    waveStrength: 0.35,
    tearIntervalSec: 0, // no tears in Wave 1
    jamIntervalSec: 0, // no jams in Wave 1
    blowoutEnabled: false,
    hint: 'Water flows toward higher solute. Open Aquaporins to move H2O; close them to block extreme shifts.',
  },
  {
    waveNumber: 2,
    title: 'Freshwater Paramecium',
    cellType: 'paramecium',
    durationSec: 38,
    baseExtSolute: 0.38,
    shiftAmplitude: 0.25,
    shiftPeriodSec: 15,
    waveIntervalSec: 10,
    waveStrength: 0.32,
    tearIntervalSec: 16,
    jamIntervalSec: 0,
    blowoutEnabled: false,
    hint: 'Hypotonic pond water rushes in! Pump the Contractile Vacuole [V] to expel excess water and prevent lysis.',
  },
  {
    waveNumber: 3,
    title: 'Saline Surge & Tears',
    cellType: 'rbc',
    durationSec: 40,
    baseExtSolute: 1.25,
    shiftAmplitude: 0.52,
    shiftPeriodSec: 16,
    waveIntervalSec: 9.5,
    waveStrength: 0.45,
    tearIntervalSec: 12.5,
    jamIntervalSec: 0,
    blowoutEnabled: false,
    hint: 'Hypertonic saltwater causes crenation! Use Solute Gates [3/4] to equalize salt and click tears to patch.',
  },
  {
    waveNumber: 4,
    title: 'Brackish Estuary',
    cellType: 'paramecium',
    durationSec: 42,
    baseExtSolute: 0.72,
    shiftAmplitude: 0.65,
    shiftPeriodSec: 14,
    waveIntervalSec: 8.5,
    waveStrength: 0.52,
    tearIntervalSec: 11.5,
    jamIntervalSec: 14,
    blowoutEnabled: false,
    hint: 'Channel jams lock gates! Click jammed gates to clear them or rely on backup channels.',
  },
  {
    waveNumber: 5,
    title: 'Osmotic Pressure Storm',
    cellType: 'rbc',
    durationSec: 44,
    baseExtSolute: 0.95,
    shiftAmplitude: 0.78,
    shiftPeriodSec: 13,
    waveIntervalSec: 7.5,
    waveStrength: 0.62,
    tearIntervalSec: 10.5,
    jamIntervalSec: 13,
    blowoutEnabled: true,
    hint: 'Watch gate heat! Overused gates lock out, and extreme pressure triggers blowouts. Use Buffer [SPACE].',
  },
  {
    waveNumber: 6,
    title: 'Homeostasis Mastery',
    cellType: 'paramecium',
    durationSec: 48,
    baseExtSolute: 0.65,
    shiftAmplitude: 0.82,
    shiftPeriodSec: 12,
    waveIntervalSec: 7.0,
    waveStrength: 0.68,
    tearIntervalSec: 9.5,
    jamIntervalSec: 12,
    blowoutEnabled: true,
    hint: 'Master Aquaporins, Solute Gates, Vacuole pumps, and Isotonic Buffers across violent tonicity swings!',
  },
];

export function getWaveConfig(waveNum: number): WaveConfig {
  if (waveNum <= WAVES.length) {
    return WAVES[Math.max(0, waveNum - 1)];
  }
  // Endless waves scale smoothly beyond Wave 6
  const extra = waveNum - WAVES.length;
  const isParamecium = waveNum % 2 === 0;
  return {
    waveNumber: waveNum,
    title: isParamecium ? `Endless Paramecium ${extra}` : `Endless Blood Cell ${extra}`,
    cellType: isParamecium ? 'paramecium' : 'rbc',
    durationSec: 46,
    baseExtSolute: isParamecium ? 0.6 : 1.0,
    shiftAmplitude: Math.min(0.88, 0.78 + extra * 0.03),
    shiftPeriodSec: Math.max(9.5, 12 - extra * 0.4),
    waveIntervalSec: Math.max(5.5, 7.0 - extra * 0.25),
    waveStrength: Math.min(0.8, 0.68 + extra * 0.03),
    tearIntervalSec: Math.max(7.5, 9.5 - extra * 0.3),
    jamIntervalSec: Math.max(9.5, 12 - extra * 0.3),
    blowoutEnabled: true,
    hint: 'Maintain dynamic homeostasis across escalating osmotic storms!',
  };
}
