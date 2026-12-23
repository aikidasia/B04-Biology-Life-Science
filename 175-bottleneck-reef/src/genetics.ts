import { ALLELES, AlleleId, FishData, HabitatId, HabitatMetrics } from './types';

let nextFishId = 1;

export function resetFishIds(): void {
  nextFishId = 1;
}

export function createHabitatFish(
  allele: AlleleId,
  habitat: HabitatId,
  immune = false
): FishData {
  const isLagoon = habitat === 'lagoon';
  const nx = isLagoon
    ? 0.08 + Math.random() * 0.34
    : 0.64 + Math.random() * 0.28;
  const ny = 0.43 + Math.random() * 0.31;
  const dir = Math.random() < 0.5 ? 1 : -1;
  return {
    id: nextFishId++,
    allele,
    habitat,
    immune,
    nx,
    ny,
    vx: dir * (0.018 + Math.random() * 0.022),
    vy: (Math.random() - 0.5) * 0.008,
    facingRight: dir > 0,
    migrating: false,
    migrateTargetX: nx,
    migrateTargetY: ny,
    migrateDest: habitat,
    bobPhase: Math.random() * Math.PI * 2,
    sizeScale: 0.88 + Math.random() * 0.24,
  };
}

export function createInitialPopulation(): FishData[] {
  resetFishIds();
  const fish: FishData[] = [];
  // Main Lagoon starts thriving: 40 fish (8 per allele = 100% diversity)
  for (const spec of ALLELES) {
    for (let i = 0; i < 8; i++) {
      fish.push(createHabitatFish(spec.id, 'lagoon', false));
    }
  }
  return fish;
}

export function computeHabitatMetrics(
  allFish: FishData[],
  habitat: HabitatId
): HabitatMetrics {
  const countsByAllele: Record<AlleleId, number> = {
    ruby: 0,
    sapphire: 0,
    emerald: 0,
    amber: 0,
    violet: 0,
  };
  let count = 0;
  for (const f of allFish) {
    const effectiveHab = f.migrating ? f.migrateDest : f.habitat;
    if (effectiveHab === habitat) {
      countsByAllele[f.allele]++;
      count++;
    }
  }
  if (count === 0) {
    return {
      count: 0,
      countsByAllele,
      diversity: 0,
      alleleRichness: 0,
      vulnerable: true,
      wipedOut: true,
    };
  }
  let sumSq = 0;
  let richness = 0;
  for (const spec of ALLELES) {
    const c = countsByAllele[spec.id];
    if (c > 0) {
      richness++;
      const p = c / count;
      sumSq += p * p;
    }
  }
  // Max Simpson heterozygosity for 5 equally frequent alleles is 1 - 5*(0.2^2) = 0.8
  const he = 1 - sumSq;
  const diversity = Math.max(0, Math.min(1, he / 0.8));
  return {
    count,
    countsByAllele,
    diversity,
    alleleRichness: richness,
    vulnerable: diversity < 0.55 || count <= 5,
    wipedOut: false,
  };
}

export interface BottleneckResult {
  survivors: FishData[];
  casualties: FishData[];
  founders: FishData[];
  erasedAlleles: AlleleId[];
}

/**
 * Simulates a purely random Hurricane Bottleneck (~85% mortality in the lagoon,
 * demonstrating Genetic Drift rather than natural selection) and tosses 4-5
 * survivors across the deep-water channel to found the New Island Colony.
 */
export function applyHurricaneBottleneck(
  allFish: FishData[],
  isFirstHurricane: boolean
): BottleneckResult {
  const lagoonFish = allFish.filter((f) => f.habitat === 'lagoon');
  const islandFish = allFish.filter((f) => f.habitat === 'island');

  // Shuffle lagoon fish uniformly at random (pure genetic drift!)
  const shuffled = [...lagoonFish];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Keep ~15% of lagoon fish (6 fish on S1 so ~85% mortality visibly drops rare alleles)
  const keepRatio = isFirstHurricane ? 0.15 : 0.35;
  const keepCount = Math.max(
    isFirstHurricane ? 6 : 4,
    Math.min(shuffled.length, Math.round(shuffled.length * keepRatio))
  );

  const lagoonBeforeAlleles = new Set(lagoonFish.map((f) => f.allele));
  const keptLagoon = shuffled.slice(0, keepCount);
  const casualties = shuffled.slice(keepCount);

  // Also wipe ~40% of existing island fish on later storms if island already exists
  const keptIsland: FishData[] = [];
  if (islandFish.length > 0) {
    const islShuffled = [...islandFish];
    for (let i = islShuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [islShuffled[i], islShuffled[j]] = [islShuffled[j], islShuffled[i]];
    }
    const islKeep = Math.max(2, Math.round(islShuffled.length * 0.55));
    keptIsland.push(...islShuffled.slice(0, islKeep));
    casualties.push(...islShuffled.slice(islKeep));
  }

  // Founder Effect: toss 4-5 storm survivors onto the New Island Colony on S1 (or if island is empty)
  const founders: FishData[] = [];
  if (isFirstHurricane || keptIsland.length === 0) {
    const founderCount = 4 + (Math.random() < 0.5 ? 1 : 0);
    // Skew founder alleles strongly (e.g., 3-4 of one allele + 1 of a second) for vivid Founder Effect
    const poolAlleles = Array.from(new Set(keptLagoon.map((f) => f.allele)));
    const primaryAllele = poolAlleles.length > 0
      ? poolAlleles[Math.floor(Math.random() * poolAlleles.length)]
      : 'ruby';
    const secondaryAllele = poolAlleles.find((a) => a !== primaryAllele) ?? primaryAllele;

    for (let i = 0; i < founderCount; i++) {
      const allele = i === founderCount - 1 && Math.random() < 0.65 ? secondaryAllele : primaryAllele;
      const founder = createHabitatFish(allele, 'island', false);
      founder.nx = 0.36 + Math.random() * 0.12;
      founder.ny = 0.38 + Math.random() * 0.14;
      founder.migrating = true;
      founder.migrateDest = 'island';
      founder.migrateTargetX = 0.66 + Math.random() * 0.24;
      founder.migrateTargetY = 0.45 + Math.random() * 0.26;
      founders.push(founder);
    }
  }

  const survivors = [...keptLagoon, ...keptIsland, ...founders];
  const lagoonAfterAlleles = new Set(keptLagoon.map((f) => f.allele));
  const erasedAlleles: AlleleId[] = [];
  for (const a of lagoonBeforeAlleles) {
    if (!lagoonAfterAlleles.has(a)) {
      erasedAlleles.push(a);
    }
  }

  return { survivors, casualties, founders, erasedAlleles };
}

export const PATHOGEN_NAMES = [
  'Coral Blight',
  'Reef Virus',
  'Pale-Scale Plague',
  'Gill-Rot Outbreak',
  'White-Band Pathogen',
];

export function pickOutbreakTarget(
  allFish: FishData[],
  season: number
): { target: HabitatId; resistantAllele: AlleleId; pathogenName: string } | null {
  const lagoon = computeHabitatMetrics(allFish, 'lagoon');
  const island = computeHabitatMetrics(allFish, 'island');

  let target: HabitatId;
  if (island.count > 0 && lagoon.count > 0) {
    // Prefer hitting the more vulnerable habitat (usually the founder island!)
    if (island.diversity <= lagoon.diversity) {
      target = 'island';
    } else {
      target = 'lagoon';
    }
  } else if (island.count > 0) {
    target = 'island';
  } else if (lagoon.count > 0) {
    target = 'lagoon';
  } else {
    return null;
  }

  const metrics = target === 'lagoon' ? lagoon : island;
  // Choose a resistant allele: when diversity is low, pick an allele NOT in the colony
  // ~65% of the time (creating real wipeout danger unless corridor rescues or mutation emerges!)
  const missingAlleles = ALLELES.map((a) => a.id).filter(
    (id) => metrics.countsByAllele[id] === 0
  );
  const presentAlleles = ALLELES.map((a) => a.id).filter(
    (id) => metrics.countsByAllele[id] > 0
  );

  let resistantAllele: AlleleId;
  if (missingAlleles.length > 0 && (metrics.diversity < 0.55 || Math.random() < 0.6)) {
    resistantAllele = missingAlleles[Math.floor(Math.random() * missingAlleles.length)];
  } else if (presentAlleles.length > 0) {
    resistantAllele = presentAlleles[Math.floor(Math.random() * presentAlleles.length)];
  } else {
    resistantAllele = 'emerald';
  }

  const pathogenName = PATHOGEN_NAMES[(season - 1) % PATHOGEN_NAMES.length];
  return { target, resistantAllele, pathogenName };
}

export interface OutbreakOutcome {
  type: 'rescued' | 'immune_survivors' | 'wipeout' | 'buffered';
  survivors: FishData[];
  casualties: FishData[];
  immuneEmergences: FishData[];
  summaryText: string;
}

/**
 * Resolves a Disease Outbreak when its countdown finishes.
 * Balances all three required outcomes:
 * 1) Buffered / Rescued if diversity is high or corridor restored gene flow.
 * 2) Immune Survivor Morphs if resistant allele is present or rare mutation emerges.
 * 3) Instant Colony Wipeout if diversity is critically low and no immune allele exists.
 */
export function resolveOutbreak(
  allFish: FishData[],
  targetHabitat: HabitatId,
  resistantAllele: AlleleId,
  corridorActive: boolean
): OutbreakOutcome {
  const targetFish = allFish.filter((f) => f.habitat === targetHabitat);
  const otherFish = allFish.filter((f) => f.habitat !== targetHabitat);
  const metrics = computeHabitatMetrics(allFish, targetHabitat);

  // Check if resistant allele is present
  const resistantFish = targetFish.filter(
    (f) => f.allele === resistantAllele || f.immune
  );

  // Case 1: High diversity buffers the population naturally
  if (metrics.diversity >= 0.65 && targetFish.length >= 6) {
    const casualties: FishData[] = [];
    const survivors: FishData[] = [];
    for (const f of targetFish) {
      if (f.allele === resistantAllele || f.immune) {
        f.immune = true;
        survivors.push(f);
      } else if (Math.random() < 0.25) {
        casualties.push(f);
      } else {
        survivors.push(f);
      }
    }
    return {
      type: 'buffered',
      survivors: [...otherFish, ...survivors],
      casualties,
      immuneEmergences: survivors.filter((f) => f.immune),
      summaryText: `High genetic diversity buffered ${targetHabitat === 'lagoon' ? 'Main Lagoon' : 'Island Colony'} against the outbreak!`,
    };
  }

  // Case 2: Corridor was placed in time -> rescued!
  if (corridorActive && targetFish.length > 0) {
    const casualties: FishData[] = [];
    const survivors: FishData[] = [];
    for (const f of targetFish) {
      if (f.allele === resistantAllele || f.immune || Math.random() < 0.78) {
        if (f.allele === resistantAllele) f.immune = true;
        survivors.push(f);
      } else {
        casualties.push(f);
      }
    }
    return {
      type: 'rescued',
      survivors: [...otherFish, ...survivors],
      casualties,
      immuneEmergences: survivors.filter((f) => f.immune),
      summaryText: `Wildlife Corridor gene flow rescued ${targetHabitat === 'lagoon' ? 'Main Lagoon' : 'Island Colony'}!`,
    };
  }

  // Case 3: Immune Survivor Morphs (either already present, or rare adaptive emergence when moderate diversity)
  if (resistantFish.length > 0) {
    const casualties = targetFish.filter((f) => !resistantFish.includes(f));
    for (const f of resistantFish) {
      f.immune = true;
    }
    return {
      type: 'immune_survivors',
      survivors: [...otherFish, ...resistantFish],
      casualties,
      immuneEmergences: resistantFish,
      summaryText: `Immune ${resistantAllele.toUpperCase()} morphs survived the pathogen and held the reef!`,
    };
  }

  // Small chance (28%) of a spontaneous immune survivor morph emerging if diversity >= 0.35
  if (targetFish.length >= 3 && metrics.diversity >= 0.35 && Math.random() < 0.28) {
    const luckyCount = Math.min(2, targetFish.length);
    const immuneOnes = targetFish.slice(0, luckyCount);
    const casualties = targetFish.slice(luckyCount);
    for (const f of immuneOnes) {
      f.allele = resistantAllele;
      f.immune = true;
    }
    return {
      type: 'immune_survivors',
      survivors: [...otherFish, ...immuneOnes],
      casualties,
      immuneEmergences: immuneOnes,
      summaryText: `Rare Immune ${resistantAllele.toUpperCase()} Survivor Morphs emerged just in time!`,
    };
  }

  // Case 4: Instant Colony Wipeout (low diversity + no resistant allele + no corridor)
  return {
    type: 'wipeout',
    survivors: [...otherFish],
    casualties: [...targetFish],
    immuneEmergences: [],
    summaryText: `INSTANT COLONY WIPEOUT! Low diversity left ${targetHabitat === 'lagoon' ? 'Main Lagoon' : 'Island Colony'} defenseless!`,
  };
}

/**
 * Triggers bidirectional gene flow across an active Wildlife Corridor,
 * migrating 4-6 fish (prioritizing alleles missing from the destination reef)
 * and optionally re-seeding a rare allele from deep-reef stock if both reefs lost it.
 */
export function triggerCorridorGeneFlow(
  allFish: FishData[],
  priorityDest?: HabitatId
): { updatedFish: FishData[]; migrants: FishData[]; reintroducedAlleles: AlleleId[] } {
  const lagoonM = computeHabitatMetrics(allFish, 'lagoon');
  const islandM = computeHabitatMetrics(allFish, 'island');
  const migrants: FishData[] = [];
  const reintroducedAlleles: AlleleId[] = [];
  const updated = [...allFish];

  const sendBetween = (from: HabitatId, to: HabitatId, maxSend: number) => {
    const fromFish = updated.filter((f) => f.habitat === from && !f.migrating);
    if (fromFish.length <= 2) return;
    const toMetrics = to === 'lagoon' ? lagoonM : islandM;
    // Prioritize alleles that are missing or rare in the destination
    const sorted = [...fromFish].sort(
      (a, b) => toMetrics.countsByAllele[a.allele] - toMetrics.countsByAllele[b.allele]
    );
    const count = Math.min(maxSend, Math.max(1, Math.floor(fromFish.length / 2)));
    for (let i = 0; i < count; i++) {
      const f = sorted[i];
      if (!f) break;
      if (toMetrics.countsByAllele[f.allele] === 0 && !reintroducedAlleles.includes(f.allele)) {
        reintroducedAlleles.push(f.allele);
      }
      f.migrating = true;
      f.migrateDest = to;
      f.migrateTargetX = to === 'island' ? 0.65 + Math.random() * 0.25 : 0.1 + Math.random() * 0.3;
      f.migrateTargetY = 0.45 + Math.random() * 0.26;
      migrants.push(f);
    }
  };

  if (priorityDest === 'island' || islandM.diversity <= lagoonM.diversity) {
    sendBetween('lagoon', 'island', 4);
    sendBetween('island', 'lagoon', 2);
  } else {
    sendBetween('island', 'lagoon', 4);
    sendBetween('lagoon', 'island', 2);
  }

  // Wildlife corridor also connects to outer reef gene pool: introduce 2 diverse reef migrants
  // carrying alleles currently scarce or missing so corridors reliably boost diversity!
  const targetForOuter: HabitatId = priorityDest ?? (islandM.diversity <= lagoonM.diversity ? 'island' : 'lagoon');
  const targetMetrics = targetForOuter === 'lagoon' ? lagoonM : islandM;
  const missing = ALLELES.map((a) => a.id).filter((id) => targetMetrics.countsByAllele[id] === 0);
  const pickList = missing.length > 0 ? missing : ALLELES.map((a) => a.id);

  for (let i = 0; i < 2; i++) {
    const allele = pickList[i % pickList.length];
    if (!reintroducedAlleles.includes(allele) && targetMetrics.countsByAllele[allele] === 0) {
      reintroducedAlleles.push(allele);
    }
    const newcomer = createHabitatFish(allele, targetForOuter, false);
    // Start in the center corridor archway!
    newcomer.nx = 0.51;
    newcomer.ny = 0.54 + (Math.random() - 0.5) * 0.08;
    newcomer.migrating = true;
    newcomer.migrateDest = targetForOuter;
    newcomer.migrateTargetX = targetForOuter === 'island' ? 0.68 + Math.random() * 0.22 : 0.14 + Math.random() * 0.26;
    newcomer.migrateTargetY = 0.45 + Math.random() * 0.25;
    updated.push(newcomer);
    migrants.push(newcomer);
  }

  return { updatedFish: updated, migrants, reintroducedAlleles };
}

/**
 * Seasonal reproduction: surviving fish breed proportionally to current allele frequencies
 * (up to carrying capacity per reef), preserving genetic drift ratios.
 */
export function applySeasonalReproduction(allFish: FishData[]): FishData[] {
  const result = [...allFish];
  const capPerReef = 26;

  for (const hab of ['lagoon', 'island'] as HabitatId[]) {
    const residents = result.filter((f) => f.habitat === hab);
    if (residents.length === 0) continue;
    const room = Math.max(0, capPerReef - residents.length);
    const births = Math.min(room, Math.max(2, Math.round(residents.length * 0.45)));
    for (let i = 0; i < births; i++) {
      const parent = residents[Math.floor(Math.random() * residents.length)];
      const baby = createHabitatFish(parent.allele, hab, parent.immune && Math.random() < 0.7);
      baby.sizeScale = 0.8 + Math.random() * 0.18;
      result.push(baby);
    }
  }

  return result;
}
