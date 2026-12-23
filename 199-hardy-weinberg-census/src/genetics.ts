import {
  CensusStats,
  ConditionInfo,
  GenerationScenario,
  HWConditionId,
  MorphCounts,
} from './types';

export const TARGET_SAMPLE_SIZE = 18;
export const MIN_STAMP_SAMPLE = 14;

export const HW_CONDITIONS: Record<HWConditionId, ConditionInfo> = {
  natural_selection: {
    id: 'natural_selection',
    name: 'Natural Selection',
    shortName: 'Natural Selection',
    badgeColor: '#c44536',
    hwAssumption: 'No differential survival or reproduction',
    clueTitle: 'Invasive Predator Sighting',
    clueText:
      'Crimson hawker dragonflies have invaded the sunny clearing, selectively hunting bright Amber (aa) butterflies while Indigo (AA) morphs blend into shaded foliage.',
    explanation:
      'Because Amber (aa) butterflies survive at a much lower rate, the recessive allele frequency q dropped sharply.',
  },
  migration: {
    id: 'migration',
    name: 'Gene Flow (Migration)',
    shortName: 'Gene Flow',
    badgeColor: '#2a7f8e',
    hwAssumption: 'No immigration or emigration between populations',
    clueTitle: 'Coastal Trade-Wind Influx',
    clueText:
      'Strong easterly gusts swept a flock of Amber (aa) butterflies across the strait from a neighboring island, visibly streaming in from the eastern shore.',
    explanation:
      'Immigrants carrying the a allele joined the sanctuary gene pool, rapidly boosting q and breaking population isolation.',
  },
  genetic_drift: {
    id: 'genetic_drift',
    name: 'Genetic Drift (Small Population)',
    shortName: 'Genetic Drift',
    badgeColor: '#b86b24',
    hwAssumption: 'Infinitely large population size',
    clueTitle: 'Wildfire Habitat Bottleneck',
    clueText:
      'A sudden brushfire scorched most of the sanctuary meadow, leaving only a tiny surviving cluster huddled in the central green refuge.',
    explanation:
      'In a severely shrunk population, random chance alone caused allele frequencies (p and q) to jump unpredictably—a classic bottleneck effect.',
  },
  non_random_mating: {
    id: 'non_random_mating',
    name: 'Non-Random Mating',
    shortName: 'Non-Random Mating',
    badgeColor: '#6b4c9a',
    hwAssumption: 'Random mating across all genotypes',
    clueTitle: 'Assortative Courtship Rings',
    clueText:
      'Butterflies are clustering by wing color—Indigo (AA) pairing only with Indigo and Amber (aa) with Amber—while Teal-Gold (Aa) hybrids have become unusually scarce.',
    explanation:
      'Assortative mating keeps allele frequencies p and q nearly unchanged, but dramatically lowers heterozygotes (Aa) far below the expected 2pq!',
  },
  mutation: {
    id: 'mutation',
    name: 'Mutation',
    shortName: 'Mutation',
    badgeColor: '#9c2f86',
    hwAssumption: 'No net new mutations altering alleles',
    clueTitle: 'Novel Wing-Spot Variant',
    clueText:
      'Luminous violet pollen drifted over the sanctuary, and Gel Electrophoresis revealed a brand-new mutant DNA band (A*) alongside vivid violet eye-spot butterflies.',
    explanation:
      'Spontaneous genetic mutations introduced novel alleles into the sanctuary gene pool, shifting genotype distributions out of equilibrium.',
  },
};

export const ALL_CONDITION_IDS: HWConditionId[] = [
  'natural_selection',
  'migration',
  'genetic_drift',
  'non_random_mating',
  'mutation',
];

export function computeCensusStats(
  counts: MorphCounts,
  prevP: number | null,
): CensusStats {
  const total = counts.AA + counts.Aa + counts.aa;
  if (total === 0) {
    return {
      total: 0,
      counts: { ...counts },
      obsAA: 0,
      obsAa: 0,
      obsaa: 0,
      p: 0.5,
      q: 0.5,
      expAA: 0.25,
      expAa: 0.5,
      expaa: 0.25,
      maxGenotypeDiff: 0,
      alleleShift: 0,
      chiSquare: 0,
      isDeviating: false,
    };
  }

  const obsAA = counts.AA / total;
  const obsAa = counts.Aa / total;
  const obsaa = counts.aa / total;

  const p = (2 * counts.AA + counts.Aa) / (2 * total);
  const q = 1 - p;

  const expAA = p * p;
  const expAa = 2 * p * q;
  const expaa = q * q;

  const diffAA = Math.abs(obsAA - expAA);
  const diffAa = Math.abs(obsAa - expAa);
  const diffaa = Math.abs(obsaa - expaa);
  const maxGenotypeDiff = Math.max(diffAA, diffAa, diffaa);

  const alleleShift = prevP === null ? 0 : Math.abs(p - prevP);

  // Chi-square against Hardy-Weinberg expected counts (guard tiny denominators)
  const eAA = Math.max(0.5, expAA * total);
  const eAa = Math.max(0.5, expAa * total);
  const eaa = Math.max(0.5, expaa * total);
  const chiSquare =
    Math.pow(counts.AA - eAA, 2) / eAA +
    Math.pow(counts.Aa - eAa, 2) / eAa +
    Math.pow(counts.aa - eaa, 2) / eaa;

  // Population is clearly out of equilibrium if genotype diff >= 0.11,
  // allele shift >= 0.14, or mutant alleles detected
  const isDeviating =
    maxGenotypeDiff >= 0.11 || alleleShift >= 0.14 || counts.mutant > 0;

  return {
    total,
    counts: { ...counts },
    obsAA,
    obsAa,
    obsaa,
    p,
    q,
    expAA,
    expAa,
    expaa,
    maxGenotypeDiff,
    alleleShift,
    chiSquare,
    isDeviating,
  };
}

/**
 * Generates a 5-generation audit sequence.
 * Gen 1 is always a clean Hardy-Weinberg Equilibrium baseline (p=0.60, q=0.40).
 * Gens 2-5 include 1 Equilibrium check + 3 distinct Broken HW conditions (rotating across runs so all 5 conditions appear).
 */
export function buildAuditRun(runIndex: number): GenerationScenario[] {
  // Deterministic rotation so Run 0 showcases classic conditions and Run 1+ showcases the rest
  const conditionOrder: HWConditionId[] =
    runIndex % 2 === 0
      ? [
          'natural_selection',
          'non_random_mating',
          'migration',
          'genetic_drift',
          'mutation',
        ]
      : [
          'genetic_drift',
          'mutation',
          'non_random_mating',
          'migration',
          'natural_selection',
        ];

  // Pick 3 distinct broken conditions for this 5-gen run (+ 2 equilibrium gens: Gen 1 and Gen 4)
  // Wait: let's do Gen 1 = Equilibrium, Gen 2 = Broken #1, Gen 3 = Broken #2, Gen 4 = Equilibrium (or Broken #3 on odd runs), Gen 5 = Broken #3/#4!
  // Let's keep 2 Equilibrium + 3 Broken on every run (with the 2nd equilibrium at Gen 4 on even runs, Gen 3 on odd runs)
  // so players must genuinely read p, q, p², 2pq, q² every single generation!
  const chosenBroken = conditionOrder.slice(0, 3);
  const secondEqGen = runIndex % 2 === 0 ? 4 : 3;

  const scenarios: GenerationScenario[] = [];
  let runningP = 0.6;

  // Gen 1: Equilibrium Baseline (p = 0.60, q = 0.40 -> 36% AA, 48% Aa, 16% aa -> out of 25: 9 AA, 12 Aa, 4 aa)
  scenarios.push({
    generation: 1,
    title: 'Baseline Sanctuary Survey',
    isEquilibrium: true,
    brokenCondition: null,
    targetCounts: { AA: 9, Aa: 12, aa: 4, mutant: 0 }, // p=0.60, q=0.40 exact HW!
    expectedBaselineP: 0.6,
    fieldNote:
      'Calm coastal breeze. Sample butterflies with your Net, Trap, or Gel Scanner and check if Observed matches p² + 2pq + q².',
    cluePrompt: 'Observed frequencies closely match Hardy-Weinberg expectations.',
    meadowEffect: 'calm',
  });

  let brokenIdx = 0;

  for (let gen = 2; gen <= 5; gen++) {
    if (gen === secondEqGen) {
      // Equilibrium at current runningP!
      const pEq = Math.max(0.25, Math.min(0.75, Math.round(runningP * 10) / 10));
      const qEq = 1 - pEq;
      const total = 25;
      const nAA = Math.round(pEq * pEq * total);
      const nAa = Math.round(2 * pEq * qEq * total);
      const naa = Math.max(1, total - nAA - nAa);
      const actualP = (2 * nAA + nAa) / (2 * (nAA + nAa + naa));

      scenarios.push({
        generation: gen,
        title: 'Post-Season Stability Check',
        isEquilibrium: true,
        brokenCondition: null,
        targetCounts: { AA: nAA, Aa: nAa, aa: naa, mutant: 0 },
        expectedBaselineP: runningP,
        fieldNote:
          'Weather is calm and predators have moved on. Verify whether the gene pool has settled into a new equilibrium.',
        cluePrompt: 'No evolutionary disturbance detected in this generation.',
        meadowEffect: 'calm',
      });
      runningP = actualP;
    } else {
      const cond = chosenBroken[brokenIdx++];
      const scenario = makeBrokenScenario(gen, cond, runningP);
      scenarios.push(scenario);
      const tot =
        scenario.targetCounts.AA +
        scenario.targetCounts.Aa +
        scenario.targetCounts.aa;
      runningP =
        (2 * scenario.targetCounts.AA + scenario.targetCounts.Aa) / (2 * tot);
    }
  }

  return scenarios;
}

function makeBrokenScenario(
  generation: number,
  cond: HWConditionId,
  prevP: number,
): GenerationScenario {
  switch (cond) {
    case 'natural_selection':
      // Predator targets aa -> AA & Aa dominate, p surges to ~0.86, q drops to ~0.14
      return {
        generation,
        title: 'Meadow Clearing Anomaly',
        isEquilibrium: false,
        brokenCondition: 'natural_selection',
        targetCounts: { AA: 18, Aa: 6, aa: 1, mutant: 0 }, // p=0.84, q=0.16 (huge shift from ~0.60)
        expectedBaselineP: prevP,
        fieldNote:
          'Field alert: Crimson dragonflies spotted patrolling the sunny clearing. Watch which morphs survive!',
        cluePrompt: HW_CONDITIONS.natural_selection.clueText,
        meadowEffect: 'predator',
      };

    case 'non_random_mating':
      // p stays close to prevP (~0.56), but Aa plummets way below 2pq (homozygote excess!)
      return {
        generation,
        title: 'Courtship Patch Audit',
        isEquilibrium: false,
        brokenCondition: 'non_random_mating',
        targetCounts: { AA: 13, Aa: 2, aa: 10, mutant: 0 }, // p=0.56, exp Aa=49%, obs Aa=8%!
        expectedBaselineP: prevP,
        fieldNote:
          'Butterflies are gathering in color-matched clusters. Compare Observed Aa against Expected 2pq!',
        cluePrompt: HW_CONDITIONS.non_random_mating.clueText,
        meadowEffect: 'mating_clusters',
      };

    case 'migration':
      // Wind brings flock of aa outsiders -> q surges, p drops sharply to ~0.26
      return {
        generation,
        title: 'Eastern Strait Gusts',
        isEquilibrium: false,
        brokenCondition: 'migration',
        targetCounts: { AA: 2, Aa: 7, aa: 16, mutant: 0 }, // p=0.22, q=0.78 (huge shift!)
        expectedBaselineP: prevP,
        fieldNote:
          'Strong easterly winds blowing off the strait. Tally incoming butterflies and compare p & q to last generation!',
        cluePrompt: HW_CONDITIONS.migration.clueText,
        meadowEffect: 'migration_wind',
      };

    case 'genetic_drift':
      // Wildfire shrinks habitat to small bottleneck patch -> random dramatic shift in p
      return {
        generation,
        title: 'Post-Wildfire Refuge Count',
        isEquilibrium: false,
        brokenCondition: 'genetic_drift',
        targetCounts: { AA: 15, Aa: 4, aa: 1, mutant: 0 }, // Small 20-butterfly bottleneck, p=0.85!
        expectedBaselineP: prevP,
        fieldNote:
          'Brushfire scorched the outer meadow! Only a tiny surviving refuge remains—audit the bottlenecked population.',
        cluePrompt: HW_CONDITIONS.genetic_drift.clueText,
        meadowEffect: 'wildfire_bottleneck',
      };

    case 'mutation':
      // Novel mutant wing-spot butterflies appear + gel scan flags A* band
      return {
        generation,
        title: 'Irradiant Pollen Bloom',
        isEquilibrium: false,
        brokenCondition: 'mutation',
        targetCounts: { AA: 6, Aa: 11, aa: 8, mutant: 6 }, // 6 of them carry novel violet eye-spots!
        expectedBaselineP: prevP,
        fieldNote:
          'Luminous violet pollen drifted over the sanctuary. Use your Net or Gel Scanner to inspect unusual wing markings!',
        cluePrompt: HW_CONDITIONS.mutation.clueText,
        meadowEffect: 'mutant_spores',
      };
  }
}
