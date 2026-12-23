import type { PerkDef, PlayerMods, RoundConfig } from './types';

export const COLORS = {
  bgDeep: 0x040b14,
  panelBg: 0x071524,
  panelBorder: 0x00f5d4,
  teal: 0x00f5d4,
  tealBright: 0x64ffea,
  tealDim: 0x0b3b44,
  cyan: 0x00d9ff,
  amber: 0xffb703,
  amberHot: 0xff6b00,
  danger: 0xff3b30,
  textMain: '#e8fdf8',
  textMuted: '#89b7c2',
  textTeal: '#00f5d4',
  textAmber: '#ffb703',
  textDanger: '#ff5c4d',
};

export const PUMP_CONSTANTS = {
  BPM: 118,
  BEAT_INTERVAL_SEC: 60 / 118,
  SYNC_WINDOW_RATIO: 0.24,
  BASE_FLIP_OUT_SEC: 0.34,
  BASE_FLIP_IN_SEC: 0.32,
  BASE_VOLTAGE_RESTORE_MV: 14.5, // Each 3 Na+ out / 2 K+ in cycle pulls voltage -14.5 mV toward resting potential
  SYNC_BONUS_MULT: 1.2,
  MIN_VOLTAGE_MV: -84,
  COLLAPSE_VOLTAGE_MV: -2,
  RESTING_CHARGE_RATE: 0.24, // Fills stability bar in ~4.2s while held at/below target
  RESTING_DECAY_RATE: 0.06,
};

export function createDefaultMods(): PlayerMods {
  return {
    maxAtp: 8,
    atpRegenMult: 1.0,
    flipSpeedMult: 1.0,
    voltagePowerMult: 1.0,
    leakDampingMult: 1.0,
    shieldCharges: 1,
    shieldDurationSec: 5.5,
    startShieldSec: 0,
  };
}

export function getRoundConfig(round: number): RoundConfig {
  const r = Math.max(1, round);
  const durationSec = Math.min(30, 22 + (r - 1) * 1.5);
  const startVoltage = Math.min(-28, -44 + (r - 1) * 2.5);
  const targetVoltage = r === 1 ? -65 : r === 2 ? -68 : r === 3 ? -70 : Math.max(-75, -70 - (r - 3) * 1.2);
  const passiveLeakMvPerSec = 2.6 + (r - 1) * 0.52;
  // Metabolic ATP regeneration slows gently across rounds
  const atpRegenPerSec = Math.max(0.28, 0.56 - (r - 1) * 0.042);
  const surgeIntervalSec = Math.max(6.0, 10.5 - (r - 1) * 0.75);
  const surgeDurationSec = Math.min(5.2, 3.4 + (r - 1) * 0.28);
  const surgeExtraLeakMv = 2.4 + (r - 1) * 0.55;
  const thresholdShiftEnabled = r >= 2;
  const shiftAmountMv = r === 2 ? 3 : Math.min(6, 3 + (r - 2));

  return {
    round: r,
    durationSec,
    startVoltage,
    targetVoltage,
    passiveLeakMvPerSec,
    atpRegenPerSec,
    surgeIntervalSec,
    surgeDurationSec,
    surgeExtraLeakMv,
    thresholdShiftEnabled,
    shiftAmountMv,
  };
}

export const PERK_POOL: PerkDef[] = [
  {
    id: 'mito_overdrive',
    title: 'Mitochondrial Surge',
    category: 'atp',
    tag: 'ATP BOOSTER',
    description: '+2 Max ATP capacity, instant +3 ATP refill, and +15% faster ATP regeneration.',
    accentColor: COLORS.amber,
    accentHex: '#ffb703',
  },
  {
    id: 'atp_synthase',
    title: 'ATP Synthase Overclock',
    category: 'atp',
    tag: 'METABOLIC REGEN',
    description: '+28% permanent metabolic ATP regeneration speed and +1 Max ATP.',
    accentColor: COLORS.amberHot,
    accentHex: '#ff8c00',
  },
  {
    id: 'speed_gears',
    title: 'Allosteric Speed-Gears',
    category: 'speed',
    tag: 'SPEED GEARS',
    description: '+35% faster conformation gate flips and +12% stronger voltage pull per cycle.',
    accentColor: COLORS.teal,
    accentHex: '#00f5d4',
  },
  {
    id: 'gradient_amp',
    title: 'Electro-Gradient Amp',
    category: 'speed',
    tag: 'HIGH OUTPUT',
    description: '+24% membrane voltage restored per 3 Na⁺/2 K⁺ pump cycle and +15% flip speed.',
    accentColor: COLORS.cyan,
    accentHex: '#00d9ff',
  },
  {
    id: 'ion_shield',
    title: 'Selective Ion Shielding',
    category: 'shield',
    tag: 'ION SHIELD',
    description: '+2 Shield Charges (blocks all leak channels for 6s) plus a 4s shield at round start.',
    accentColor: 0x38bdf8,
    accentHex: '#38bdf8',
  },
  {
    id: 'pore_damper',
    title: 'Leak Pore Damper',
    category: 'shield',
    tag: 'LEAK DAMPING',
    description: '-20% passive leak channel drift permanently and +1 Ion Shield charge.',
    accentColor: 0x4ade80,
    accentHex: '#4ade80',
  },
];

export function pickThreePerks(): PerkDef[] {
  const byCat: Record<string, PerkDef[]> = {
    atp: PERK_POOL.filter((p) => p.category === 'atp'),
    speed: PERK_POOL.filter((p) => p.category === 'speed'),
    shield: PERK_POOL.filter((p) => p.category === 'shield'),
  };
  const pick = (arr: PerkDef[]) => arr[Math.floor(Math.random() * arr.length)];
  return [pick(byCat.atp), pick(byCat.speed), pick(byCat.shield)];
}

export function applyPerk(perkId: string, mods: PlayerMods, currentAtp: number): { mods: PlayerMods; atp: number } {
  const next = { ...mods };
  let atp = currentAtp;
  switch (perkId) {
    case 'mito_overdrive':
      next.maxAtp += 2;
      next.atpRegenMult *= 1.15;
      atp = Math.min(next.maxAtp, atp + 3);
      break;
    case 'atp_synthase':
      next.maxAtp += 1;
      next.atpRegenMult *= 1.28;
      atp = Math.min(next.maxAtp, atp + 2);
      break;
    case 'speed_gears':
      next.flipSpeedMult *= 1.35;
      next.voltagePowerMult *= 1.12;
      break;
    case 'gradient_amp':
      next.voltagePowerMult *= 1.24;
      next.flipSpeedMult *= 1.15;
      break;
    case 'ion_shield':
      next.shieldCharges += 2;
      next.shieldDurationSec = Math.max(next.shieldDurationSec, 6.0);
      next.startShieldSec = Math.max(next.startShieldSec, 4.0);
      break;
    case 'pore_damper':
      next.leakDampingMult *= 0.8;
      next.shieldCharges += 1;
      break;
  }
  return { mods: next, atp };
}
