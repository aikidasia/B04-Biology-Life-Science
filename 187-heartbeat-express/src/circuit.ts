import type { CircuitSample, SegmentId, ValveDef, ValveId, Vec2, WaveConfig } from './types';

export const WORLD_W = 1280;
export const WORLD_H = 720;

export const LUNGS_POS: Vec2 = { x: 640, y: 146 };
export const MUSCLES_POS: Vec2 = { x: 640, y: 558 };
export const HEART_CENTER: Vec2 = { x: 640, y: 356 };

export const CHAMBER_POS = {
  ra: { x: 488, y: 292 },
  rv: { x: 488, y: 422 },
  la: { x: 792, y: 292 },
  lv: { x: 792, y: 422 },
} as const;

export const WAVES: WaveConfig[] = [
  {
    wave: 1,
    name: 'RESTING PULSE',
    targetO2: 10,
    bpm: 64,
    muscleDrainPerSec: 1.9,
    spawnInterval: 2.3,
    plaqueInterval: 11.5,
    plateletInterval: 14.0,
    spasmInterval: 18.0,
    glucoseInterval: 10.5,
    maxCells: 9,
  },
  {
    wave: 2,
    name: 'BRISK WALK',
    targetO2: 22,
    bpm: 72,
    muscleDrainPerSec: 2.5,
    spawnInterval: 1.95,
    plaqueInterval: 9.0,
    plateletInterval: 11.0,
    spasmInterval: 14.5,
    glucoseInterval: 9.5,
    maxCells: 11,
  },
  {
    wave: 3,
    name: 'CARDIO JOG',
    targetO2: 36,
    bpm: 80,
    muscleDrainPerSec: 3.1,
    spawnInterval: 1.65,
    plaqueInterval: 7.5,
    plateletInterval: 9.2,
    spasmInterval: 12.0,
    glucoseInterval: 8.8,
    maxCells: 13,
  },
  {
    wave: 4,
    name: 'TEMPO SPRINT',
    targetO2: 52,
    bpm: 88,
    muscleDrainPerSec: 3.7,
    spawnInterval: 1.4,
    plaqueInterval: 6.4,
    plateletInterval: 7.8,
    spasmInterval: 10.2,
    glucoseInterval: 8.0,
    maxCells: 15,
  },
  {
    wave: 5,
    name: 'PEAK MARATHON',
    targetO2: 68,
    bpm: 96,
    muscleDrainPerSec: 4.2,
    spawnInterval: 1.25,
    plaqueInterval: 5.6,
    plateletInterval: 6.8,
    spasmInterval: 9.0,
    glucoseInterval: 7.5,
    maxCells: 16,
  },
];

interface ControlPoint {
  x: number;
  y: number;
  segment: SegmentId;
  oxygenated: boolean;
}

/**
 * Closed planar dual-loop anatomical circuit (zero vessel crossings):
 * 0. Vena Cava (Muscles left -> far left -> Right Atrium) [Blue]
 * 1. Right Atrium -> Tricuspid Valve -> Right Ventricle [Blue]
 * 2. Right Ventricle -> Pulmonary Valve -> Pulmonary Artery -> Lungs left [Blue]
 * 3. Lungs Capillary Bed (O2 Loading!) [Blue -> Scarlet]
 * 4. Pulmonary Vein (Lungs right -> Left Atrium) [Scarlet]
 * 5. Left Atrium -> Mitral Valve -> Left Ventricle (thick muscular wall) [Scarlet]
 * 6. Left Ventricle -> Aortic Valve -> Aorta -> Muscles right [Scarlet]
 * 7. Exercising Muscles Capillary Bed (O2 Delivery!) [Scarlet -> Blue]
 */
const CONTROL_POINTS: ControlPoint[] = [
  // Vena Cava (Muscles left -> outer left rail -> Right Atrium)
  { x: 520, y: 558, segment: 'vena_cava', oxygenated: false },
  { x: 350, y: 552, segment: 'vena_cava', oxygenated: false },
  { x: 222, y: 495, segment: 'vena_cava', oxygenated: false },
  { x: 196, y: 372, segment: 'vena_cava', oxygenated: false },
  { x: 242, y: 268, segment: 'vena_cava', oxygenated: false },
  { x: 376, y: 266, segment: 'vena_cava', oxygenated: false },

  // Right Atrium -> Tricuspid -> Right Ventricle
  { x: 488, y: 292, segment: 'right_atrium', oxygenated: false },
  { x: 488, y: 356, segment: 'right_atrium', oxygenated: false }, // Tricuspid Valve
  { x: 488, y: 422, segment: 'right_ventricle', oxygenated: false },
  { x: 548, y: 428, segment: 'right_ventricle', oxygenated: false },

  // Pulmonary Artery (RV -> Pulmonary Valve -> Lungs left)
  { x: 586, y: 368, segment: 'pulmonary_artery', oxygenated: false },
  { x: 586, y: 264, segment: 'pulmonary_artery', oxygenated: false }, // Pulmonary Valve near here
  { x: 576, y: 190, segment: 'pulmonary_artery', oxygenated: false },

  // Lungs Capillary Bed (Oxygenation!)
  { x: 582, y: 148, segment: 'lungs', oxygenated: false },
  { x: 640, y: 138, segment: 'lungs', oxygenated: true },
  { x: 698, y: 148, segment: 'lungs', oxygenated: true },

  // Pulmonary Vein (Lungs right -> Left Atrium)
  { x: 785, y: 162, segment: 'pulmonary_vein', oxygenated: true },
  { x: 878, y: 204, segment: 'pulmonary_vein', oxygenated: true },
  { x: 874, y: 268, segment: 'pulmonary_vein', oxygenated: true },

  // Left Atrium -> Mitral -> Left Ventricle
  { x: 792, y: 292, segment: 'left_atrium', oxygenated: true },
  { x: 792, y: 356, segment: 'left_atrium', oxygenated: true }, // Mitral Valve
  { x: 792, y: 422, segment: 'left_ventricle', oxygenated: true },
  { x: 856, y: 438, segment: 'left_ventricle', oxygenated: true },

  // Aorta (LV -> Aortic Valve -> outer right rail -> Muscles right)
  { x: 938, y: 424, segment: 'aorta', oxygenated: true }, // Aortic Valve near here
  { x: 1052, y: 408, segment: 'aorta', oxygenated: true },
  { x: 1076, y: 486, segment: 'aorta', oxygenated: true },
  { x: 960, y: 548, segment: 'aorta', oxygenated: true },
  { x: 760, y: 558, segment: 'aorta', oxygenated: true },

  // Exercising Muscles Capillary Bed (O2 Delivery!)
  { x: 692, y: 558, segment: 'muscles', oxygenated: true },
  { x: 640, y: 558, segment: 'muscles', oxygenated: false },
  { x: 582, y: 558, segment: 'muscles', oxygenated: false },
];

export interface CirculatoryPath {
  samples: CircuitSample[];
  totalLength: number;
  valves: ValveDef[];
  sLungsCenter: number;
  sMusclesCenter: number;
  sampleAt(s: number): CircuitSample;
  findClosestS(x: number, y: number): number;
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

export function buildCirculatoryPath(): CirculatoryPath {
  const n = CONTROL_POINTS.length;
  const raw: Array<{ x: number; y: number; segment: SegmentId; oxygenated: boolean }> = [];
  const stepsPerSpan = 16;

  for (let i = 0; i < n; i++) {
    const p0 = CONTROL_POINTS[(i - 1 + n) % n];
    const p1 = CONTROL_POINTS[i];
    const p2 = CONTROL_POINTS[(i + 1) % n];
    const p3 = CONTROL_POINTS[(i + 2) % n];
    for (let k = 0; k < stepsPerSpan; k++) {
      const t = k / stepsPerSpan;
      const x = catmullRom(p0.x, p1.x, p2.x, p3.x, t);
      const y = catmullRom(p0.y, p1.y, p2.y, p3.y, t);
      const ref = t < 0.5 ? p1 : p2;
      raw.push({ x, y, segment: ref.segment, oxygenated: ref.oxygenated });
    }
  }

  // Arc-length parameterization for uniform cell motion
  const cumLen: number[] = [0];
  let totalLength = 0;
  for (let i = 1; i <= raw.length; i++) {
    const a = raw[i - 1];
    const b = raw[i % raw.length];
    totalLength += Math.hypot(b.x - a.x, b.y - a.y);
    cumLen.push(totalLength);
  }

  const numSamples = 640;
  const samples: CircuitSample[] = [];
  let rawIdx = 0;

  for (let i = 0; i < numSamples; i++) {
    const targetDist = (i / numSamples) * totalLength;
    while (rawIdx < raw.length - 1 && cumLen[rawIdx + 1] < targetDist) {
      rawIdx++;
    }
    const segStart = cumLen[rawIdx];
    const segEnd = cumLen[rawIdx + 1];
    const frac = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0;
    const a = raw[rawIdx];
    const b = raw[(rawIdx + 1) % raw.length];
    const x = a.x + (b.x - a.x) * frac;
    const y = a.y + (b.y - a.y) * frac;
    samples.push({
      x,
      y,
      tx: 1,
      ty: 0,
      segment: frac < 0.5 ? a.segment : b.segment,
      oxygenated: frac < 0.5 ? a.oxygenated : b.oxygenated,
    });
  }

  // Compute unit tangents
  for (let i = 0; i < numSamples; i++) {
    const prev = samples[(i - 1 + numSamples) % numSamples];
    const next = samples[(i + 1) % numSamples];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    samples[i].tx = dx / len;
    samples[i].ty = dy / len;
  }

  const sampleAt = (s: number): CircuitSample => {
    const wrapped = ((s % 1) + 1) % 1;
    const fIdx = wrapped * numSamples;
    const i0 = Math.floor(fIdx) % numSamples;
    const i1 = (i0 + 1) % numSamples;
    const frac = fIdx - Math.floor(fIdx);
    const a = samples[i0];
    const b = samples[i1];
    return {
      x: a.x + (b.x - a.x) * frac,
      y: a.y + (b.y - a.y) * frac,
      tx: a.tx + (b.tx - a.tx) * frac,
      ty: a.ty + (b.ty - a.ty) * frac,
      segment: frac < 0.5 ? a.segment : b.segment,
      oxygenated: frac < 0.5 ? a.oxygenated : b.oxygenated,
    };
  };

  const findClosestS = (x: number, y: number): number => {
    let bestI = 0;
    let bestD2 = Infinity;
    for (let i = 0; i < numSamples; i++) {
      const dx = samples[i].x - x;
      const dy = samples[i].y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestI = i;
      }
    }
    return bestI / numSamples;
  };

  const makeValve = (
    id: ValveId,
    name: string,
    shortName: string,
    keyLabel: string,
    altKeyLabel: string,
    group: 'av' | 'semilunar',
    targetX: number,
    targetY: number,
    side: 'blue' | 'red',
    labelOffsetX: number,
    labelOffsetY: number,
  ): ValveDef => {
    const s = findClosestS(targetX, targetY);
    const pt = sampleAt(s);
    const angle = Math.atan2(pt.ty, pt.tx);
    return {
      id,
      name,
      shortName,
      keyLabel,
      altKeyLabel,
      group,
      s,
      x: pt.x,
      y: pt.y,
      angle,
      side,
      labelOffsetX,
      labelOffsetY,
    };
  };

  const valves: ValveDef[] = [
    makeValve(
      'tricuspid',
      'TRICUSPID',
      'TRICUSPID',
      '1',
      'Q',
      'av',
      488,
      356,
      'blue',
      -96,
      0,
    ),
    makeValve(
      'pulmonary',
      'PULMONARY',
      'PULMONARY',
      '2',
      'W',
      'semilunar',
      586,
      250,
      'blue',
      -96,
      -42,
    ),
    makeValve(
      'mitral',
      'MITRAL',
      'MITRAL',
      '3',
      'E',
      'av',
      792,
      356,
      'red',
      -88,
      0,
    ),
    makeValve(
      'aortic',
      'AORTIC',
      'AORTIC',
      '4',
      'R',
      'semilunar',
      934,
      425,
      'red',
      16,
      -52,
    ),
  ];

  const sLungsCenter = findClosestS(640, 138);
  const sMusclesCenter = findClosestS(640, 558);

  return {
    samples,
    totalLength,
    valves,
    sLungsCenter,
    sMusclesCenter,
    sampleAt,
    findClosestS,
  };
}

/** Shortest signed modular difference (target - current) in [-0.5, 0.5] */
export function wrappedDelta(current: number, target: number): number {
  let d = target - current;
  while (d > 0.5) d -= 1;
  while (d < -0.5) d += 1;
  return d;
}
