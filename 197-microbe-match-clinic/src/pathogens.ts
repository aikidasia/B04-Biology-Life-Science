import { PathogenId, PathogenSpec, PatientRecord, TreatmentType, UpgradeDef } from './types';

export const PATHOGENS: Record<PathogenId, PathogenSpec> = {
  bacteria_rod: {
    id: 'bacteria_rod',
    name: 'Bacillus Rod',
    kind: 'bacteria',
    spriteKey: 'bacteria_rod',
    cycle: 'none',
    spikeType: 'none',
    markerSummary: 'CELLULAR • Cell Wall + Ribosomes + Flagella → BACTERIA',
    accentColor: 0x22e58b,
    accentHex: '#22e58b',
    minShift: 1,
  },
  bacteria_coccus: {
    id: 'bacteria_coccus',
    name: 'Coccus Cluster',
    kind: 'bacteria',
    spriteKey: 'bacteria_coccus',
    cycle: 'none',
    spikeType: 'none',
    markerSummary: 'CELLULAR • Thick Cell Wall + Ribosomes + Pili → BACTERIA',
    accentColor: 0x34d399,
    accentHex: '#34d399',
    minShift: 1,
  },
  virus_phage: {
    id: 'virus_phage',
    name: 'Geometric Phage',
    kind: 'virus',
    spriteKey: 'virus_phage',
    cycle: 'lytic',
    spikeType: 'alpha',
    markerSummary: 'NON-LIVING • Capsid + Tail Fibers (LYTIC) → VIRUS △ Alpha',
    accentColor: 0xf048b8,
    accentHex: '#f048b8',
    minShift: 1,
  },
  virus_spiked: {
    id: 'virus_spiked',
    name: 'Alpha-Spike Virus',
    kind: 'virus',
    spriteKey: 'virus_spiked',
    cycle: 'lysogenic',
    spikeType: 'alpha',
    markerSummary: 'NON-LIVING • △ Surface Spikes (LYSOGENIC) → VIRUS △ Alpha',
    accentColor: 0xf43f5e,
    accentHex: '#f43f5e',
    minShift: 1,
  },
  virus_diamond: {
    id: 'virus_diamond',
    name: 'Beta-Crystal Virus',
    kind: 'virus',
    spriteKey: 'virus_diamond',
    cycle: 'lytic',
    spikeType: 'beta',
    markerSummary: 'NON-LIVING • ◇ Diamond Spikes (LYTIC) → VIRUS ◇ Beta',
    accentColor: 0x38e8f5,
    accentHex: '#38e8f5',
    minShift: 2,
  },
};

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    id: 'scanner',
    title: 'AI Sample Scanner',
    costs: [75, 145],
    descriptions: [
      'Scans loaded slides and labels Cell Wall / Capsid markers.',
      'Lv1 Active: Labels Bacteria vs. Virus after 1.2s scan. Lv2: Instant scan + spike match.',
      'MAXED: Instant AI marker & spike geometry callout on load.',
    ],
  },
  {
    id: 'centrifuge',
    title: 'Double Centrifuge',
    costs: [85, 160],
    descriptions: [
      'Doubles vaccine synthesis yield (+4 each) and cuts spin time.',
      'Lv1 Active: +3 △ / +3 ◇ in 2.4s. Lv2: +5 △ / +5 ◇ in 1.5s!',
      'MAXED: Rapid twin-rotor synthesis (+5 △ / +5 ◇ in 1.5s).',
    ],
  },
  {
    id: 'vip',
    title: 'VIP Lounge',
    costs: [70, 140],
    descriptions: [
      'Comfortable waiting room extends patient patience by +35%.',
      'Lv1 Active: +35% patient patience. Lv2: +70% patience + calmer queue.',
      'MAXED: +70% patience buffer for urgent triage waves.',
    ],
  },
];

const FIRST_NAMES = [
  'Maya', 'Devon', 'Priya', 'Lucas', 'Sora', 'Elena', 'Mateo', 'Nadia',
  'Owen', 'Hana', 'Tariq', 'Chloe', 'Aiden', 'Zara', 'Leo', 'Mina',
  'Julian', 'Camila', 'Noah', 'Amara',
];

const LAST_INITIALS = ['K.', 'R.', 'T.', 'M.', 'S.', 'P.', 'L.', 'W.', 'D.', 'N.'];

// Intentionally overlapping clinic symptoms so players must inspect the microscope slide!
const SYMPTOM_POOL = [
  'High Fever',
  'Sore Throat',
  'Dry Cough',
  'Body Aches',
  'Fatigue',
  'Swollen Lymphs',
  'Chills',
  'Congestion',
  'Headache',
];

let nextPatientId = 1;

export function resetPatientIdCounter(): void {
  nextPatientId = 1;
}

export function createPatient(shift: number, vipLevel: number, resistance: number): PatientRecord {
  const pool: PathogenId[] =
    shift <= 1
      ? ['bacteria_rod', 'bacteria_coccus', 'virus_phage', 'virus_spiked']
      : ['bacteria_rod', 'bacteria_coccus', 'virus_phage', 'virus_spiked', 'virus_diamond'];

  const chosenId = pool[Math.floor(Math.random() * pool.length)];
  const baseSpec = PATHOGENS[chosenId];

  // For viruses on shift 2+, allow either lytic or lysogenic presentation for variety
  let cycle = baseSpec.cycle;
  if (baseSpec.kind === 'virus' && shift >= 2) {
    cycle = Math.random() < 0.52 ? 'lytic' : 'lysogenic';
  }

  const markerSummary =
    baseSpec.kind === 'bacteria'
      ? baseSpec.markerSummary
      : `NON-LIVING • ${baseSpec.spikeType === 'beta' ? '◇ Diamond Spikes' : '△ Alpha Spikes'} (${cycle.toUpperCase()}) → VIRUS`;

  const pathogen: PathogenSpec = {
    ...baseSpec,
    cycle,
    markerSummary,
  };

  const name = `${FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]} ${
    LAST_INITIALS[Math.floor(Math.random() * LAST_INITIALS.length)]
  }`;

  const s1Idx = Math.floor(Math.random() * SYMPTOM_POOL.length);
  const s2Idx = (s1Idx + 1 + Math.floor(Math.random() * (SYMPTOM_POOL.length - 1))) % SYMPTOM_POOL.length;

  const basePatience = Math.max(20, 34 - (shift - 1) * 2.5);
  const vipMult = vipLevel === 0 ? 1 : vipLevel === 1 ? 1.35 : 1.7;
  const resistancePenalty = resistance >= 50 ? 0.88 : 1;
  const maxPatience = Math.round(basePatience * vipMult * resistancePenalty);

  return {
    id: nextPatientId++,
    name,
    symptoms: [SYMPTOM_POOL[s1Idx], SYMPTOM_POOL[s2Idx]],
    pathogen,
    maxPatience,
    patience: maxPatience,
    wrongAttempts: 0,
    inspected: false,
  };
}

export interface DiagnosisResult {
  cured: boolean;
  fundsDelta: number;
  scoreDelta: number;
  repDelta: number;
  resistanceDelta: number;
  vfxType: 'cure_antibiotic' | 'cure_vaccine' | 'cure_antiviral' | 'fail_resistance' | 'fail_mismatch';
  feedback: string;
  tone: 'good' | 'bad' | 'warn';
}

export function evaluateTreatment(patient: PatientRecord, tx: TreatmentType, combo: number): DiagnosisResult {
  const p = patient.pathogen;
  const comboMult = 1 + Math.min(combo, 6) * 0.12;

  if (tx === 'antibiotic') {
    if (p.kind === 'bacteria') {
      return {
        cured: true,
        fundsDelta: 30,
        scoreDelta: Math.round(110 * comboMult),
        repDelta: 6,
        resistanceDelta: -3,
        vfxType: 'cure_antibiotic',
        feedback: `Bacterial cell wall & ribosomes disrupted! ${patient.name} cured (+$30).`,
        tone: 'good',
      };
    }
    return {
      cured: false,
      fundsDelta: -5,
      scoreDelta: 0,
      repDelta: -14,
      resistanceDelta: 22,
      vfxType: 'fail_resistance',
      feedback: 'ZERO EFFECT! Antibiotics cannot harm non-living viruses — Resistance +22%!',
      tone: 'bad',
    };
  }

  if (tx === 'vaccine_a' || tx === 'vaccine_b') {
    if (p.kind === 'bacteria') {
      return {
        cured: false,
        fundsDelta: 0,
        scoreDelta: 0,
        repDelta: -8,
        resistanceDelta: 0,
        vfxType: 'fail_mismatch',
        feedback: 'Viral vaccine missed! Bacteria have cellular walls — prescribe Antibiotics.',
        tone: 'warn',
      };
    }

    const expected: TreatmentType = p.spikeType === 'beta' ? 'vaccine_b' : 'vaccine_a';
    if (tx === expected) {
      const cycleNote =
        p.cycle === 'lysogenic'
          ? 'Dormant lysogenic strain blocked!'
          : 'Antibodies locked onto viral surface spikes!';
      return {
        cured: true,
        fundsDelta: 45,
        scoreDelta: Math.round(150 * comboMult),
        repDelta: 9,
        resistanceDelta: -4,
        vfxType: 'cure_vaccine',
        feedback: `${cycleNote} ${patient.name} cleared (+$45).`,
        tone: 'good',
      };
    }

    return {
      cured: false,
      fundsDelta: 0,
      scoreDelta: 0,
      repDelta: -9,
      resistanceDelta: 0,
      vfxType: 'fail_mismatch',
      feedback: `Spike shape mismatch! Look closely at △ Alpha vs ◇ Beta surface spikes.`,
      tone: 'warn',
    };
  }

  // tx === 'antiviral'
  if (p.kind === 'virus') {
    const isLytic = p.cycle === 'lytic';
    const funds = isLytic ? 35 : 22;
    const pts = isLytic ? 125 : 85;
    return {
      cured: true,
      fundsDelta: funds,
      scoreDelta: Math.round(pts * comboMult),
      repDelta: 6,
      resistanceDelta: -2,
      vfxType: 'cure_antiviral',
      feedback: isLytic
        ? `Antivirals halted active Lytic viral burst! ${patient.name} recovering (+$${funds}).`
        : `Antivirals & rest stabilized viral case safely (+$${funds}).`,
      tone: 'good',
    };
  }

  return {
    cured: false,
    fundsDelta: 0,
    scoreDelta: 0,
    repDelta: -8,
    resistanceDelta: 0,
    vfxType: 'fail_mismatch',
    feedback: 'Antivirals do not dissolve bacterial cell walls! Use Antibiotics for bacteria.',
    tone: 'warn',
  };
}
