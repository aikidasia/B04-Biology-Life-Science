import type {
  Allele,
  Chromatid,
  DaughterCell,
  DuplicatedChromosome,
  EvaluationSummary,
  GameteCell,
  HomologousPair,
  SpeciesMilestone,
} from './types';

export const SPECIES_MILESTONES: SpeciesMilestone[] = [
  {
    id: 'snow_leopard',
    name: 'Snow Leopard',
    trait: 'Alpine Coat Camouflage',
    threshold: 400,
    badgeFrame: 0,
    accentColor: 0x38f2ff,
    description: 'High-altitude thermal coat & hypoxia adaptation unlocked.',
  },
  {
    id: 'sea_turtle',
    name: 'Hawksbill Sea Turtle',
    trait: 'Geomagnetic Navigation',
    threshold: 1000,
    badgeFrame: 1,
    accentColor: 0x26e8b5,
    description: 'Oceanic migration compass & reef foraging genetics unlocked.',
  },
  {
    id: 'staghorn_coral',
    name: 'Staghorn Coral',
    trait: 'Thermal Bleaching Resilience',
    threshold: 1800,
    badgeFrame: 2,
    accentColor: 0xff5a87,
    description: 'Heat-tolerant zooxanthellae symbiosis trait unlocked.',
  },
  {
    id: 'monarch_butterfly',
    name: 'Monarch Butterfly',
    trait: 'Multi-Gen Migration Endurance',
    threshold: 2800,
    badgeFrame: 3,
    accentColor: 0xffc845,
    description: 'Long-range wing musculature & circadian navigation unlocked.',
  },
];

interface PairTemplate {
  name: string;
  loci: [string, string, string, string];
  traits: [string, string, string, string];
}

const PAIR_TEMPLATES: PairTemplate[] = [
  {
    name: 'Pair 1 (Morphology)',
    loci: ['A', 'B', 'C', 'D'],
    traits: ['Coat', 'Vision', 'Agility', 'Immunity'],
  },
  {
    name: 'Pair 2 (Adaptation)',
    loci: ['E', 'F', 'G', 'H'],
    traits: ['Thermal', 'Compass', 'Metabolic', 'Repair'],
  },
  {
    name: 'Pair 3 (Resilience)',
    loci: ['J', 'K', 'L', 'M'],
    traits: ['Oxygen', 'Enzyme', 'Membrane', 'Fertility'],
  },
];

export function computeChromatidSignature(alleles: Allele[]): string {
  return alleles.map((a) => `${a.label}:${a.origin}`).join('|');
}

function makeAlleles(loci: [string, string, string, string], origin: 'maternal' | 'paternal'): Allele[] {
  return loci.map((letter) => ({
    locusId: letter,
    label: origin === 'maternal' ? letter.toUpperCase() : letter.toLowerCase(),
    origin,
    mutated: false,
  }));
}

function makeChromatid(id: string, pairId: number, alleles: Allele[]): Chromatid {
  const cloned = alleles.map((a) => ({ ...a }));
  return {
    id,
    pairId,
    alleles: cloned,
    signature: computeChromatidSignature(cloned),
  };
}

export function createHomologousPairs(pairCount: number, round: number): HomologousPair[] {
  const count = Math.max(2, Math.min(3, pairCount));
  const pairs: HomologousPair[] = [];

  for (let i = 0; i < count; i++) {
    const tpl = PAIR_TEMPLATES[i % PAIR_TEMPLATES.length];
    const matAlleles = makeAlleles(tpl.loci, 'maternal');
    const patAlleles = makeAlleles(tpl.loci, 'paternal');

    const maternal: DuplicatedChromosome = {
      id: `p${i}_mat`,
      pairId: i,
      baseOrigin: 'maternal',
      chromatids: [
        makeChromatid(`p${i}_m0`, i, matAlleles),
        makeChromatid(`p${i}_m1`, i, matAlleles),
      ],
      splitInM2: false,
      m2Error: false,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      oscPhase: i * 1.4,
    };

    const paternal: DuplicatedChromosome = {
      id: `p${i}_pat`,
      pairId: i,
      baseOrigin: 'paternal',
      chromatids: [
        makeChromatid(`p${i}_p0`, i, patAlleles),
        makeChromatid(`p${i}_p1`, i, patAlleles),
      ],
      splitInM2: false,
      m2Error: false,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      oscPhase: i * 1.4 + 0.9,
    };

    pairs.push({
      pairId: i,
      name: tpl.name,
      traitNames: [...tpl.traits] as [string, string, string, string],
      maternal,
      paternal,
      flipped: false,
      crossovers: 0,
      crossedLoci: [false, false, false, false],
      separated: false,
      m1Error: false,
      m1ErrorSide: null,
      oscPhase: i * 1.7,
      oscSpeed: 1.55 + round * 0.14 + i * 0.18,
    });
  }

  return pairs;
}

export interface CrossoverOutcome {
  swapped: boolean;
  mutated: boolean;
  diversityGain: number;
  locusLabel: string;
}

/**
 * Performs crossing over (chiasma) between the two inner non-sister chromatids
 * of a homologous pair. Swaps the allele at `locusIndex` (and distal arm band
 * if near a telomere) so both inner chromatids become genetically recombinant.
 */
export function performCrossingOver(
  pair: HomologousPair,
  locusIndex: number,
  mutationChance = 0.14
): CrossoverOutcome {
  if (locusIndex < 0 || locusIndex >= 4) {
    return { swapped: false, mutated: false, diversityGain: 0, locusLabel: '' };
  }

  // Inner non-sister chromatids: maternal.chromatids[1] and paternal.chromatids[0]
  const matInner = pair.maternal.chromatids[1];
  const patInner = pair.paternal.chromatids[0];

  // Swap the selected locus band between inner chromatids
  const temp = { ...matInner.alleles[locusIndex] };
  matInner.alleles[locusIndex] = { ...patInner.alleles[locusIndex] };
  patInner.alleles[locusIndex] = temp;

  // Rare spontaneous beneficial mutation on high-combo or lucky chiasma
  let mutated = false;
  if (Math.random() < mutationChance && !matInner.alleles[locusIndex].mutated) {
    mutated = true;
    const targetChrom = Math.random() < 0.5 ? matInner : patInner;
    const baseLetter = targetChrom.alleles[locusIndex].locusId;
    targetChrom.alleles[locusIndex] = {
      locusId: baseLetter,
      label: `${baseLetter}*`,
      origin: 'mutation',
      mutated: true,
    };
  }

  matInner.signature = computeChromatidSignature(matInner.alleles);
  patInner.signature = computeChromatidSignature(patInner.alleles);

  const wasAlreadyCrossed = pair.crossedLoci[locusIndex];
  pair.crossedLoci[locusIndex] = !wasAlreadyCrossed;
  pair.crossovers += 1;

  // Check if inner chromatids are genuinely recombinant (contain mixed origins)
  const matOrigins = new Set(matInner.alleles.map((a) => a.origin));
  const patOrigins = new Set(patInner.alleles.map((a) => a.origin));
  const isRecombinant = matOrigins.size > 1 || patOrigins.size > 1;
  const diversityGain = isRecombinant ? (mutated ? 40 : 25) : 10;

  return {
    swapped: true,
    mutated,
    diversityGain,
    locusLabel: pair.traitNames[locusIndex],
  };
}

/**
 * Radiation drift scrambles an unpaired/unprotected locus on a random chromatid,
 * potentially reverting a recombinant swap or introducing noise.
 */
export function scrambleLocusByRadiation(pair: HomologousPair): { locusIndex: number; trait: string } {
  const locusIndex = Math.floor(Math.random() * 4);
  const targetChrom = Math.random() < 0.5 ? pair.maternal.chromatids[0] : pair.paternal.chromatids[1];
  const current = targetChrom.alleles[locusIndex];
  // Flip origin back to opposite without mutation
  const nextOrigin: 'maternal' | 'paternal' = current.origin === 'maternal' ? 'paternal' : 'maternal';
  targetChrom.alleles[locusIndex] = {
    locusId: current.locusId,
    label: nextOrigin === 'maternal' ? current.locusId.toUpperCase() : current.locusId.toLowerCase(),
    origin: nextOrigin,
    mutated: false,
  };
  targetChrom.signature = computeChromatidSignature(targetChrom.alleles);
  return { locusIndex, trait: pair.traitNames[locusIndex] };
}

export function createEmptyDaughterCells(): [DaughterCell, DaughterCell] {
  const makeGamete = (index: number, label: string): GameteCell => ({
    index,
    label,
    chromatids: [],
    ploidyStatus: 'haploid',
    isUnique: false,
    hasRecombinant: false,
    hasMutation: false,
    signature: '',
  });

  return [
    {
      side: 'left',
      chromosomes: [],
      gametes: [makeGamete(0, 'Gamete 1'), makeGamete(1, 'Gamete 2')],
    },
    {
      side: 'right',
      chromosomes: [],
      gametes: [makeGamete(2, 'Gamete 3'), makeGamete(3, 'Gamete 4')],
    },
  ];
}

export function separatePairMeiosisI(
  pair: HomologousPair,
  cells: [DaughterCell, DaughterCell],
  clean: boolean
): { errorSide: 'left' | 'right' | null } {
  const leftChrom = pair.flipped ? pair.paternal : pair.maternal;
  const rightChrom = pair.flipped ? pair.maternal : pair.paternal;

  pair.separated = true;
  if (clean) {
    pair.m1Error = false;
    pair.m1ErrorSide = null;
    cells[0].chromosomes.push(leftChrom);
    cells[1].chromosomes.push(rightChrom);
    return { errorSide: null };
  } else {
    // Nondisjunction in Meiosis I: both homologs migrate to one daughter cell
    const errorSide: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
    pair.m1Error = true;
    pair.m1ErrorSide = errorSide;
    if (errorSide === 'left') {
      cells[0].chromosomes.push(leftChrom, rightChrom);
    } else {
      cells[1].chromosomes.push(leftChrom, rightChrom);
    }
    return { errorSide };
  }
}

export function repairMeiosisIError(
  pairs: HomologousPair[],
  cells: [DaughterCell, DaughterCell]
): HomologousPair | null {
  const broken = pairs.find((p) => p.separated && p.m1Error);
  if (!broken) return null;

  const fromCell = broken.m1ErrorSide === 'left' ? cells[0] : cells[1];
  const toCell = broken.m1ErrorSide === 'left' ? cells[1] : cells[0];

  // Find one of the two homologs belonging to `broken.pairId` in `fromCell` and move it to `toCell`
  const idx = fromCell.chromosomes.findIndex((c) => c.pairId === broken.pairId);
  if (idx >= 0) {
    const [moved] = fromCell.chromosomes.splice(idx, 1);
    toCell.chromosomes.push(moved);
  }
  broken.m1Error = false;
  broken.m1ErrorSide = null;
  return broken;
}

export function splitChromatidMeiosisII(
  cell: DaughterCell,
  chromIndex: number,
  clean: boolean
): { error: boolean } {
  const chrom = cell.chromosomes[chromIndex];
  if (!chrom || chrom.splitInM2) return { error: false };

  chrom.splitInM2 = true;
  if (clean) {
    chrom.m2Error = false;
    cell.gametes[0].chromatids.push(chrom.chromatids[0]);
    cell.gametes[1].chromatids.push(chrom.chromatids[1]);
    return { error: false };
  } else {
    // Nondisjunction in Meiosis II: both sister chromatids go to one gamete
    chrom.m2Error = true;
    const target = Math.random() < 0.5 ? 0 : 1;
    cell.gametes[target].chromatids.push(chrom.chromatids[0], chrom.chromatids[1]);
    return { error: true };
  }
}

export function repairMeiosisIIError(cells: [DaughterCell, DaughterCell]): boolean {
  for (const cell of cells) {
    const broken = cell.chromosomes.find((c) => c.splitInM2 && c.m2Error);
    if (!broken) continue;

    // Move one of its sister chromatids from the overloaded gamete to the underloaded gamete
    const g0HasBoth =
      cell.gametes[0].chromatids.filter((ch) => ch.pairId === broken.pairId).length >
      cell.gametes[1].chromatids.filter((ch) => ch.pairId === broken.pairId).length;
    const fromG = g0HasBoth ? cell.gametes[0] : cell.gametes[1];
    const toG = g0HasBoth ? cell.gametes[1] : cell.gametes[0];
    const idx = fromG.chromatids.findIndex((ch) => ch.pairId === broken.pairId);
    if (idx >= 0) {
      const [moved] = fromG.chromatids.splice(idx, 1);
      toG.chromatids.push(moved);
    }
    broken.m2Error = false;
    return true;
  }
  return false;
}

export function evaluateGametes(
  cells: [DaughterCell, DaughterCell],
  expectedN: number,
  currentConservationPoints: number,
  unlockedIds: string[],
  viability: number,
  combo: number
): EvaluationSummary {
  const allGametes: GameteCell[] = [
    cells[0].gametes[0],
    cells[0].gametes[1],
    cells[1].gametes[0],
    cells[1].gametes[1],
  ];

  // Build sorted genetic signatures for each gamete
  const sigCounts = new Map<string, number>();

  for (const g of allGametes) {
    // Ploidy check: must have exactly `expectedN` chromatids AND one per pairId
    const pairIds = new Set(g.chromatids.map((c) => c.pairId));
    if (g.chromatids.length > expectedN) {
      g.ploidyStatus = 'trisomy';
    } else if (g.chromatids.length < expectedN || pairIds.size < expectedN) {
      g.ploidyStatus = 'monosomy';
    } else {
      g.ploidyStatus = 'haploid';
    }

    g.hasRecombinant = g.chromatids.some((ch) => {
      const origins = new Set(ch.alleles.map((a) => a.origin));
      return origins.size > 1;
    });
    g.hasMutation = g.chromatids.some((ch) => ch.alleles.some((a) => a.mutated));

    const sortedSigs = [...g.chromatids]
      .sort((a, b) => a.pairId - b.pairId)
      .map((c) => c.signature)
      .join('||');
    g.signature = `${g.ploidyStatus}::${sortedSigs}`;
    sigCounts.set(g.signature, (sigCounts.get(g.signature) ?? 0) + 1);
  }

  let haploidCount = 0;
  let recombinantCount = 0;
  let mutationCount = 0;
  const seenUnique = new Set<string>();

  for (const g of allGametes) {
    if (g.ploidyStatus === 'haploid') haploidCount++;
    if (g.hasRecombinant) recombinantCount++;
    if (g.hasMutation) mutationCount++;
    g.isUnique = (sigCounts.get(g.signature) ?? 0) === 1;
    seenUnique.add(g.signature);
  }

  const uniqueCount = seenUnique.size;
  const perfectPloidy = haploidCount === 4;
  const allUnique = uniqueCount === 4;

  const baseScore =
    haploidCount * 90 +
    uniqueCount * 75 +
    recombinantCount * 45 +
    mutationCount * 80 +
    (perfectPloidy ? 150 : 0) +
    (allUnique ? 150 : 0);

  const viabilityMult = 0.5 + (Math.max(0, viability) / 100) * 0.5;
  const comboBonus = 1 + Math.min(combo, 4) * 0.1;
  const roundScore = Math.round(baseScore * viabilityMult * comboBonus);
  const conservationEarned = Math.round(roundScore * 0.65);

  const nextTotal = currentConservationPoints + conservationEarned;
  const newlyUnlockedSpecies =
    SPECIES_MILESTONES.find(
      (m) => nextTotal >= m.threshold && !unlockedIds.includes(m.id)
    ) ?? null;

  return {
    gametes: allGametes,
    expectedN,
    haploidCount,
    uniqueCount,
    recombinantCount,
    mutationCount,
    roundScore,
    conservationEarned,
    newlyUnlockedSpecies,
    perfectPloidy,
    allUnique,
  };
}
