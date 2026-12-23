import { LevelEntitySpec, StageConfig } from './types';

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildStageEntities(
  stageIndex: number,
  length: number,
  options: {
    hasIon: boolean;
    hasTempest: boolean;
    hasNeurotoxin: boolean;
    hasShield: boolean;
    hasAdrenaline: boolean;
    cleftCount: number;
    density: number;
  }
): LevelEntitySpec[] {
  const rng = makeRng(19001 + stageIndex * 7919);
  const entities: LevelEntitySpec[] = [];
  let nextId = 1;

  const push = (
    kind: LevelEntitySpec['kind'],
    x: number,
    lane: 0 | 1 | 2,
    extra?: Partial<LevelEntitySpec>
  ) => {
    entities.push({ id: nextId++, kind, x, lane, ...extra });
  };

  // Opening welcoming myelin chain on lane 1 -> lane 0/2
  push('myelin', 420, 1);
  push('myelin', 700, 1);
  push('myelin', 980, stageIndex % 2 === 0 ? 0 : 2);

  // Place synaptic cleft routing junctions evenly through the stage
  const cleftPositions: number[] = [];
  const cleftStart = 1280;
  const cleftEnd = length - 520;
  const cleftSpan = cleftEnd - cleftStart;
  for (let c = 0; c < options.cleftCount; c++) {
    const t = options.cleftCount === 1 ? 0.5 : c / (options.cleftCount - 1);
    cleftPositions.push(Math.round(cleftStart + t * cleftSpan));
  }

  let cleftId = 1;
  for (const cx of cleftPositions) {
    const goldLane = Math.floor(rng() * 3) as 0 | 1 | 2;
    for (let lane = 0 as 0 | 1 | 2; lane <= 2; lane = (lane + 1) as 0 | 1 | 2) {
      if (lane === goldLane) {
        push('synapse_gold', cx, lane, { cleftId });
      } else {
        push('synapse_inhibitory', cx, lane, { cleftId });
      }
    }
    // Helpful myelin node right after the gold synapse to reward saltatory chaining
    push('myelin', cx + 240, goldLane);
    cleftId++;
  }

  const nearCleft = (x: number) =>
    cleftPositions.some((cx) => Math.abs(x - cx) < 270);

  // Fill segments between clefts with myelin nodes, hazards, and power-ups
  let x = 1120;
  let currentGuideLane: 0 | 1 | 2 = 1;
  let powerupCooldown = 0;

  while (x < length - 340) {
    if (nearCleft(x)) {
      x += 180;
      continue;
    }

    // Occasionally shift the ideal myelin lane
    if (rng() < 0.55) {
      const choices: (0 | 1 | 2)[] = [0, 1, 2].filter((l) => l !== currentGuideLane) as (0 | 1 | 2)[];
      currentGuideLane = choices[Math.floor(rng() * choices.length)];
    }

    // Place a myelin node on the guide lane
    push('myelin', x, currentGuideLane);

    // Place hazards on other lanes (or occasionally on the guide lane if it's an Ion Blockade / Neurotoxin to dash through)
    const otherLanes = ([0, 1, 2] as (0 | 1 | 2)[]).filter((l) => l !== currentGuideLane);
    const hazardRoll = rng();

    if (hazardRoll < options.density) {
      const availHazards: LevelEntitySpec['kind'][] = [];
      if (options.hasIon) availHazards.push('ion_blockade');
      if (options.hasTempest) availHazards.push('tempest');
      if (options.hasNeurotoxin) availHazards.push('neurotoxin');

      if (availHazards.length > 0) {
        const hKind = availHazards[Math.floor(rng() * availHazards.length)];
        const hLane = otherLanes[Math.floor(rng() * otherLanes.length)];
        push(hKind, x + 70, hLane, {
          oscillate: hKind === 'tempest' && stageIndex >= 2 && rng() < 0.45,
        });

        // In later stages, add a second hazard on another lane (leaving at least 1 safe lane or dashable gate)
        if (stageIndex >= 2 && rng() < 0.42) {
          const secondLane = otherLanes.find((l) => l !== hLane) ?? currentGuideLane;
          const secondKind = options.hasIon ? 'ion_blockade' : hKind;
          if (secondLane !== currentGuideLane) {
            push(secondKind, x + 130, secondLane);
          }
        }
      }
    }

    // Power-up placement every ~900px
    powerupCooldown--;
    if (powerupCooldown <= 0 && rng() < 0.45) {
      const pPool: LevelEntitySpec['kind'][] = ['powerup_atp'];
      if (options.hasShield) pPool.push('powerup_shield');
      if (options.hasAdrenaline) pPool.push('powerup_adrenaline');
      const pKind = pPool[Math.floor(rng() * pPool.length)];
      const pLane = rng() < 0.65 ? currentGuideLane : otherLanes[0];
      push(pKind, x + 150, pLane);
      powerupCooldown = 3;
    }

    x += Math.round(255 + rng() * 65);
  }

  // Final sprint myelin pair before the Motor Neuron / Stage Terminal
  push('myelin', length - 280, 1);

  entities.sort((a, b) => a.x - b.x);
  return entities;
}

export const STAGES: StageConfig[] = [
  {
    index: 0,
    code: 'STAGE 1',
    name: 'SENSORY NEURON',
    subtitle: 'Thermoreceptor -> Dorsal Root',
    bioTip: 'Chain cyan Myelin Nodes for Saltatory Conduction & Pulse at Gold Synapses!',
    length: 3400,
    baseSpeed: 390,
    maxSpeed: 690,
    burnRatePerSec: 4.1,
    energyDrainPerSec: 3.0,
    entities: buildStageEntities(0, 3400, {
      hasIon: false,
      hasTempest: false,
      hasNeurotoxin: false,
      hasShield: false,
      hasAdrenaline: false,
      cleftCount: 3,
      density: 0.35,
    }),
  },
  {
    index: 1,
    code: 'STAGE 2',
    name: 'INTERNEURON',
    subtitle: 'Spinal Dorsal Horn Relay',
    bioTip: 'Dodge Ion Blockades or press PULSE right before impact to surge through!',
    length: 4200,
    baseSpeed: 435,
    maxSpeed: 740,
    burnRatePerSec: 4.6,
    energyDrainPerSec: 3.4,
    entities: buildStageEntities(1, 4200, {
      hasIon: true,
      hasTempest: false,
      hasNeurotoxin: false,
      hasShield: true,
      hasAdrenaline: false,
      cleftCount: 4,
      density: 0.58,
    }),
  },
  {
    index: 2,
    code: 'STAGE 3',
    name: 'SPINAL REFLEX JUNCTION',
    subtitle: 'Bypassing the Slow Brain Detour',
    bioTip: 'Tempest Spikes jolt lanes! Pulse through Neurotoxin Pockets to keep speed!',
    length: 4900,
    baseSpeed: 475,
    maxSpeed: 790,
    burnRatePerSec: 5.1,
    energyDrainPerSec: 3.8,
    entities: buildStageEntities(2, 4900, {
      hasIon: true,
      hasTempest: true,
      hasNeurotoxin: true,
      hasShield: true,
      hasAdrenaline: true,
      cleftCount: 4,
      density: 0.72,
    }),
  },
  {
    index: 3,
    code: 'STAGE 4',
    name: 'MOTOR NEURON',
    subtitle: 'Ventral Root -> Hand Muscle Pull',
    bioTip: 'Final sprint! Fire the Neuromuscular Junction before burn damage hits 100%!',
    length: 5600,
    baseSpeed: 515,
    maxSpeed: 840,
    burnRatePerSec: 5.5,
    energyDrainPerSec: 4.1,
    entities: buildStageEntities(3, 5600, {
      hasIon: true,
      hasTempest: true,
      hasNeurotoxin: true,
      hasShield: true,
      hasAdrenaline: true,
      cleftCount: 5,
      density: 0.82,
    }),
  },
];
