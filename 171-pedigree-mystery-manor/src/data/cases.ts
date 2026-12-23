import { TraitCase } from '../types';

export const TRAIT_CASES: TraitCase[] = [
  {
    id: 'colorblindness',
    roman: 'I',
    title: 'Red-Green Colorblindness',
    traitName: 'Colorblindness',
    mode: 'x_linked_recessive',
    alleleDominant: 'X^C',
    alleleRecessive: 'X^c',
    isXLinked: true,
    variants: [
      {
        variantId: 'cb_a',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability unaffected daughter IV-2 is a carrier?',
        correctProbability: 50,
        modeNudge:
          'Notice how unaffected parents have affected sons in every branch, while daughters remain unaffected — a hallmark of X-linked recessive inheritance via carrier mothers.',
        probNudge:
          'Trace III-2: she is unaffected but has affected son IV-1 with unaffected father III-3 (X^C Y). So III-2 must be X^C X^c, giving daughter IV-2 a 50% chance to inherit X^c.',
        solvedSummary:
          'X-Linked Recessive! Because affected son IV-1 inherited X^c from unaffected mother III-2 (X^C X^c), her unaffected daughter IV-2 has a 50% chance of being a carrier (X^C X^c).',
        nodes: [
          {
            id: 'I-1', name: 'Lord Arthur', generation: 1, xNorm: 0.36, sex: 'male', affected: false,
            genotype: 'X^C Y', portraitFrame: 4, note: 'Patriarch with normal color vision.'
          },
          {
            id: 'I-2', name: 'Lady Beatrice', generation: 1, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'X^C X^c', portraitFrame: 0, canBeVeiled: true, startsVeiled: true,
            note: 'Matriarch; unaffected, yet her son II-1 shows the trait.'
          },
          {
            id: 'II-1', name: 'Charles', generation: 2, xNorm: 0.16, sex: 'male', affected: true,
            genotype: 'X^c Y', portraitFrame: 5, parents: ['I-1', 'I-2'],
            note: 'Eldest son; affected by red-green colorblindness.'
          },
          {
            id: 'II-2', name: 'Eleanor', generation: 2, xNorm: 0.42, sex: 'female', affected: false,
            genotype: 'X^C X^c', portraitFrame: 1, parents: ['I-1', 'I-2'],
            note: 'Unaffected daughter who passed the trait onward.'
          },
          {
            id: 'II-3', name: 'Edward', generation: 2, xNorm: 0.64, sex: 'male', affected: false,
            genotype: 'X^C Y', portraitFrame: 6,
            note: 'Married into the manor; normal vision.'
          },
          {
            id: 'II-4', name: 'Henry', generation: 2, xNorm: 0.86, sex: 'male', affected: false,
            genotype: 'X^C Y', portraitFrame: 7, parents: ['I-1', 'I-2'], canBeVeiled: true,
            note: 'Youngest son of Gen I; normal color vision.'
          },
          {
            id: 'III-1', name: 'George', generation: 3, xNorm: 0.18, sex: 'male', affected: true,
            genotype: 'X^c Y', portraitFrame: 7, parents: ['II-2', 'II-3'],
            note: 'Affected son of unaffected parents II-2 and II-3.'
          },
          {
            id: 'III-2', name: 'Clara', generation: 3, xNorm: 0.44, sex: 'female', affected: false,
            genotype: 'X^C X^c', portraitFrame: 2, parents: ['II-2', 'II-3'],
            note: 'Unaffected mother of Gen IV children.'
          },
          {
            id: 'III-3', name: 'Oliver', generation: 3, xNorm: 0.66, sex: 'male', affected: false,
            genotype: 'X^C Y', portraitFrame: 5,
            note: 'Unaffected father of Gen IV.'
          },
          {
            id: 'III-4', name: 'Alice', generation: 3, xNorm: 0.86, sex: 'female', affected: false,
            genotype: 'X^C X^C', acceptableGenotypes: ['X^C X^C', 'X^C X^c'], portraitFrame: 3,
            parents: ['II-2', 'II-3'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected sister of Clara.'
          },
          {
            id: 'IV-1', name: 'Thomas', generation: 4, xNorm: 0.42, sex: 'male', affected: true,
            genotype: 'X^c Y', portraitFrame: 7, parents: ['III-2', 'III-3'],
            note: 'Young heir; affected by colorblindness.'
          },
          {
            id: 'IV-2', name: 'Violet', generation: 4, xNorm: 0.68, sex: 'female', affected: false,
            genotype: 'X^C X^c', acceptableGenotypes: ['X^C X^C', 'X^C X^c'], portraitFrame: 3,
            parents: ['III-2', 'III-3'], isTarget: true,
            note: 'Target individual: unaffected daughter of III-2 and III-3.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-2', 'II-4'] },
          { partnerA: 'II-2', partnerB: 'II-3', children: ['III-1', 'III-2', 'III-4'] },
          { partnerA: 'III-2', partnerB: 'III-3', children: ['IV-1', 'IV-2'] },
        ],
      },
      {
        variantId: 'cb_b',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability unaffected daughter IV-2 is a carrier?',
        correctProbability: 100,
        modeNudge:
          'Affected males never pass the trait to their sons, yet their unaffected daughters pass it to grandsons — classic X-linked recessive inheritance!',
        probNudge:
          'Inspect father III-3: he is an affected male (X^c Y). Every daughter receives her father’s single X chromosome, so IV-2 must inherit X^c (100% carrier).',
        solvedSummary:
          'X-Linked Recessive! An affected father (III-3, X^c Y) passes his X^c chromosome to 100% of his daughters, making unaffected daughter IV-2 an obligate carrier (X^C X^c).',
        nodes: [
          {
            id: 'I-1', name: 'Lord Arthur', generation: 1, xNorm: 0.36, sex: 'male', affected: true,
            genotype: 'X^c Y', portraitFrame: 4, note: 'Affected patriarch with colorblindness.'
          },
          {
            id: 'I-2', name: 'Lady Beatrice', generation: 1, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'X^C X^C', portraitFrame: 0, canBeVeiled: true,
            note: 'Unaffected matriarch from outside the manor.'
          },
          {
            id: 'II-1', name: 'Henry', generation: 2, xNorm: 0.18, sex: 'male', affected: false,
            genotype: 'X^C Y', portraitFrame: 6, parents: ['I-1', 'I-2'], canBeVeiled: true, startsVeiled: true,
            note: 'Son of affected father I-1; unaffected because he inherited Y.'
          },
          {
            id: 'II-2', name: 'Eleanor', generation: 2, xNorm: 0.44, sex: 'female', affected: false,
            genotype: 'X^C X^c', portraitFrame: 1, parents: ['I-1', 'I-2'],
            note: 'Unaffected daughter of affected father I-1.'
          },
          {
            id: 'II-3', name: 'Edward', generation: 2, xNorm: 0.68, sex: 'male', affected: false,
            genotype: 'X^C Y', portraitFrame: 5,
            note: 'Unaffected husband of Eleanor.'
          },
          {
            id: 'III-1', name: 'George', generation: 3, xNorm: 0.18, sex: 'male', affected: true,
            genotype: 'X^c Y', portraitFrame: 7, parents: ['II-2', 'II-3'],
            note: 'Affected grandson via his carrier mother II-2.'
          },
          {
            id: 'III-2', name: 'Clara', generation: 3, xNorm: 0.44, sex: 'female', affected: false,
            genotype: 'X^C X^C', acceptableGenotypes: ['X^C X^C', 'X^C X^c'], portraitFrame: 2,
            parents: ['II-2', 'II-3'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected daughter of II-2 and II-3.'
          },
          {
            id: 'III-3', name: 'Frederick', generation: 3, xNorm: 0.68, sex: 'male', affected: true,
            genotype: 'X^c Y', portraitFrame: 5,
            note: 'Affected husband who married Clara.'
          },
          {
            id: 'III-4', name: 'Walter', generation: 3, xNorm: 0.86, sex: 'male', affected: false,
            genotype: 'X^C Y', portraitFrame: 6, parents: ['II-2', 'II-3'], canBeVeiled: true,
            note: 'Unaffected brother of Clara.'
          },
          {
            id: 'IV-1', name: 'Thomas', generation: 4, xNorm: 0.44, sex: 'male', affected: false,
            genotype: 'X^C Y', portraitFrame: 7, parents: ['III-2', 'III-3'],
            note: 'Unaffected son of affected father III-3.'
          },
          {
            id: 'IV-2', name: 'Violet', generation: 4, xNorm: 0.68, sex: 'female', affected: false,
            genotype: 'X^C X^c', portraitFrame: 3, parents: ['III-2', 'III-3'], isTarget: true,
            note: 'Target individual: unaffected daughter of affected father III-3.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-2'] },
          { partnerA: 'II-2', partnerB: 'II-3', children: ['III-1', 'III-2', 'III-4'] },
          { partnerA: 'III-2', partnerB: 'III-3', children: ['IV-1', 'IV-2'] },
        ],
      },
    ],
  },

  {
    id: 'tongue_rolling',
    roman: 'II',
    title: 'Tongue-Rolling',
    traitName: 'Tongue-Rolling',
    mode: 'autosomal_dominant',
    alleleDominant: 'R',
    alleleRecessive: 'r',
    isXLinked: false,
    variants: [
      {
        variantId: 'tr_a',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability veiled child IV-2 inherits Tongue-Rolling?',
        correctProbability: 50,
        modeNudge:
          'Look at Gen II: two affected parents (II-2 and II-3) have an unaffected son (III-1). Two affected parents producing an unaffected child proves a Dominant trait, and equal sex ratios point to Autosomal Dominant.',
        probNudge:
          'Mother III-2 is affected and has an unaffected child IV-1 (rr), so III-2 must be heterozygous (Rr). Crossed with unaffected father III-3 (rr), each child has a 50% chance to inherit R.',
        solvedSummary:
          'Autosomal Dominant! Two affected parents (II-2 × II-3) had unaffected child III-1 (rr), proving dominance. Heterozygous III-2 (Rr) × III-3 (rr) gives IV-2 a 50% chance to roll their tongue.',
        nodes: [
          {
            id: 'I-1', name: 'Duke Reginald', generation: 1, xNorm: 0.36, sex: 'male', affected: true,
            genotype: 'Rr', portraitFrame: 4, note: 'Affected patriarch who can roll his tongue.'
          },
          {
            id: 'I-2', name: 'Duchess Martha', generation: 1, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'rr', portraitFrame: 0, canBeVeiled: true,
            note: 'Unaffected matriarch (non-roller).'
          },
          {
            id: 'II-1', name: 'Margaret', generation: 2, xNorm: 0.16, sex: 'female', affected: false,
            genotype: 'rr', portraitFrame: 2, parents: ['I-1', 'I-2'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected daughter of Gen I.'
          },
          {
            id: 'II-2', name: 'Albert', generation: 2, xNorm: 0.42, sex: 'male', affected: true,
            genotype: 'Rr', portraitFrame: 5, parents: ['I-1', 'I-2'],
            note: 'Affected son who inherited the trait from I-1.'
          },
          {
            id: 'II-3', name: 'Lydia', generation: 2, xNorm: 0.64, sex: 'female', affected: true,
            genotype: 'Rr', portraitFrame: 1,
            note: 'Affected wife of Albert.'
          },
          {
            id: 'II-4', name: 'Helena', generation: 2, xNorm: 0.86, sex: 'female', affected: true,
            genotype: 'Rr', portraitFrame: 3, parents: ['I-1', 'I-2'], canBeVeiled: true,
            note: 'Affected daughter of Gen I.'
          },
          {
            id: 'III-1', name: 'Edmund', generation: 3, xNorm: 0.18, sex: 'male', affected: false,
            genotype: 'rr', portraitFrame: 6, parents: ['II-2', 'II-3'],
            note: 'Key clue: unaffected son born to two affected parents!'
          },
          {
            id: 'III-2', name: 'Beatrix', generation: 3, xNorm: 0.44, sex: 'female', affected: true,
            genotype: 'Rr', portraitFrame: 1, parents: ['II-2', 'II-3'],
            note: 'Affected mother of Gen IV.'
          },
          {
            id: 'III-3', name: 'Julian', generation: 3, xNorm: 0.66, sex: 'male', affected: false,
            genotype: 'rr', portraitFrame: 7,
            note: 'Unaffected husband of Beatrix.'
          },
          {
            id: 'III-4', name: 'Philip', generation: 3, xNorm: 0.86, sex: 'male', affected: true,
            genotype: 'Rr', acceptableGenotypes: ['RR', 'Rr'], portraitFrame: 5,
            parents: ['II-2', 'II-3'], canBeVeiled: true, startsVeiled: true,
            note: 'Affected brother of Beatrix.'
          },
          {
            id: 'IV-1', name: 'Rose', generation: 4, xNorm: 0.42, sex: 'female', affected: false,
            genotype: 'rr', portraitFrame: 3, parents: ['III-2', 'III-3'],
            note: 'Unaffected daughter, proving mother III-2 carries r.'
          },
          {
            id: 'IV-2', name: 'Sebastian', generation: 4, xNorm: 0.68, sex: 'male', affected: false,
            genotype: 'Rr', acceptableGenotypes: ['Rr', 'rr'], portraitFrame: 7,
            parents: ['III-2', 'III-3'], isTarget: true, hideTargetPhenotype: true,
            note: 'Target heir (untested): predict chance of inheriting Tongue-Rolling.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-2', 'II-4'] },
          { partnerA: 'II-2', partnerB: 'II-3', children: ['III-1', 'III-2', 'III-4'] },
          { partnerA: 'III-2', partnerB: 'III-3', children: ['IV-1', 'IV-2'] },
        ],
      },
      {
        variantId: 'tr_b',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability veiled child IV-2 is unaffected (rr)?',
        correctProbability: 25,
        modeNudge:
          'The trait appears in every generation in both sexes, and two affected parents (I-1 × I-2 and III-1 × III-2) have unaffected children — classic Autosomal Dominant!',
        probNudge:
          'Both affected parents III-1 and III-2 had unaffected daughter IV-1 (rr), proving both parents are Rr. A Punnett square of Rr × Rr yields a 25% chance of rr.',
        solvedSummary:
          'Autosomal Dominant! Both III-1 and III-2 must be Rr because they produced unaffected daughter IV-1 (rr), giving IV-2 a 25% probability of being unaffected (rr).',
        nodes: [
          {
            id: 'I-1', name: 'Duchess Martha', generation: 1, xNorm: 0.36, sex: 'female', affected: true,
            genotype: 'Rr', portraitFrame: 0, note: 'Affected matriarch.'
          },
          {
            id: 'I-2', name: 'Duke Reginald', generation: 1, xNorm: 0.64, sex: 'male', affected: true,
            genotype: 'Rr', portraitFrame: 4, note: 'Affected patriarch.'
          },
          {
            id: 'II-1', name: 'Edmund', generation: 2, xNorm: 0.16, sex: 'male', affected: false,
            genotype: 'rr', portraitFrame: 6, parents: ['I-1', 'I-2'],
            note: 'Unaffected son of two affected parents.'
          },
          {
            id: 'II-2', name: 'Lydia', generation: 2, xNorm: 0.42, sex: 'female', affected: true,
            genotype: 'Rr', portraitFrame: 1, parents: ['I-1', 'I-2'],
            note: 'Affected daughter of Gen I.'
          },
          {
            id: 'II-3', name: 'Albert', generation: 2, xNorm: 0.64, sex: 'male', affected: false,
            genotype: 'rr', portraitFrame: 5, canBeVeiled: true,
            note: 'Unaffected husband of Lydia.'
          },
          {
            id: 'II-4', name: 'Philip', generation: 2, xNorm: 0.86, sex: 'male', affected: true,
            genotype: 'Rr', acceptableGenotypes: ['RR', 'Rr'], portraitFrame: 7,
            parents: ['I-1', 'I-2'], canBeVeiled: true, startsVeiled: true,
            note: 'Affected brother of Lydia.'
          },
          {
            id: 'III-1', name: 'Julian', generation: 3, xNorm: 0.36, sex: 'male', affected: true,
            genotype: 'Rr', portraitFrame: 5, parents: ['II-2', 'II-3'],
            note: 'Affected son of Lydia and unaffected Albert.'
          },
          {
            id: 'III-2', name: 'Beatrix', generation: 3, xNorm: 0.62, sex: 'female', affected: true,
            genotype: 'Rr', portraitFrame: 2,
            note: 'Affected wife of Julian.'
          },
          {
            id: 'III-3', name: 'Margaret', generation: 3, xNorm: 0.84, sex: 'female', affected: false,
            genotype: 'rr', portraitFrame: 3, parents: ['II-2', 'II-3'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected sister of Julian.'
          },
          {
            id: 'IV-1', name: 'Rose', generation: 4, xNorm: 0.36, sex: 'female', affected: false,
            genotype: 'rr', portraitFrame: 3, parents: ['III-1', 'III-2'],
            note: 'Unaffected daughter of two affected parents (III-1 × III-2).'
          },
          {
            id: 'IV-2', name: 'Sebastian', generation: 4, xNorm: 0.62, sex: 'male', affected: false,
            genotype: 'rr', acceptableGenotypes: ['RR', 'Rr', 'rr'], portraitFrame: 7,
            parents: ['III-1', 'III-2'], isTarget: true, hideTargetPhenotype: true,
            note: 'Target heir (untested): predict probability of being unaffected (rr).'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-2', 'II-4'] },
          { partnerA: 'II-2', partnerB: 'II-3', children: ['III-1', 'III-3'] },
          { partnerA: 'III-1', partnerB: 'III-2', children: ['IV-1', 'IV-2'] },
        ],
      },
    ],
  },

  {
    id: 'dimples_recessive',
    roman: 'III',
    title: 'Manor Dimples (Recessive Study)',
    traitName: 'Recessive Dimples',
    mode: 'autosomal_recessive',
    alleleDominant: 'D',
    alleleRecessive: 'd',
    isXLinked: false,
    variants: [
      {
        variantId: 'dr_a',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability unaffected daughter IV-2 is a carrier (Dd)?',
        correctProbability: 100,
        modeNudge:
          'Unaffected parents (I-1 × I-2 and II-2 × II-3) have affected daughters (II-1 and III-1)! Unaffected parents having an affected child proves Recessive, and an affected daughter with an unaffected father rules out X-linked recessive.',
        probNudge:
          'Father III-2 is affected (dd) and must pass a recessive d allele to every child. Since IV-2 is unaffected, she must be heterozygous Dd — 100% carrier!',
        solvedSummary:
          'Autosomal Recessive! Unaffected parents having affected daughters proves autosomal recessive inheritance. Affected father III-2 (dd) guarantees unaffected daughter IV-2 is 100% a carrier (Dd).',
        nodes: [
          {
            id: 'I-1', name: 'Baron Alistair', generation: 1, xNorm: 0.36, sex: 'male', affected: false,
            genotype: 'Dd', portraitFrame: 4, note: 'Unaffected patriarch.'
          },
          {
            id: 'I-2', name: 'Baroness Evelyn', generation: 1, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'Dd', portraitFrame: 0, note: 'Unaffected matriarch.'
          },
          {
            id: 'II-1', name: 'Genevieve', generation: 2, xNorm: 0.16, sex: 'female', affected: true,
            genotype: 'dd', portraitFrame: 2, parents: ['I-1', 'I-2'],
            note: 'Key clue: affected daughter born to two unaffected parents!'
          },
          {
            id: 'II-2', name: 'Theodore', generation: 2, xNorm: 0.42, sex: 'male', affected: false,
            genotype: 'Dd', portraitFrame: 5, parents: ['I-1', 'I-2'],
            note: 'Unaffected son of Gen I.'
          },
          {
            id: 'II-3', name: 'Constance', generation: 2, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'Dd', portraitFrame: 1, canBeVeiled: true,
            note: 'Unaffected wife of Theodore.'
          },
          {
            id: 'II-4', name: 'Barnaby', generation: 2, xNorm: 0.86, sex: 'male', affected: false,
            genotype: 'DD', acceptableGenotypes: ['DD', 'Dd'], portraitFrame: 6,
            parents: ['I-1', 'I-2'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected brother of Theodore.'
          },
          {
            id: 'III-1', name: 'Amelia', generation: 3, xNorm: 0.18, sex: 'female', affected: true,
            genotype: 'dd', portraitFrame: 3, parents: ['II-2', 'II-3'],
            note: 'Affected daughter of unaffected parents II-2 and II-3.'
          },
          {
            id: 'III-2', name: 'Percival', generation: 3, xNorm: 0.44, sex: 'male', affected: true,
            genotype: 'dd', portraitFrame: 5, parents: ['II-2', 'II-3'],
            note: 'Affected father of Gen IV.'
          },
          {
            id: 'III-3', name: 'Florence', generation: 3, xNorm: 0.66, sex: 'female', affected: false,
            genotype: 'DD', acceptableGenotypes: ['DD', 'Dd'], portraitFrame: 1,
            note: 'Unaffected mother of Gen IV.'
          },
          {
            id: 'III-4', name: 'Harriet', generation: 3, xNorm: 0.86, sex: 'female', affected: false,
            genotype: 'Dd', acceptableGenotypes: ['DD', 'Dd'], portraitFrame: 2,
            parents: ['II-2', 'II-3'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected sister of Percival.'
          },
          {
            id: 'IV-1', name: 'Lucas', generation: 4, xNorm: 0.42, sex: 'male', affected: false,
            genotype: 'Dd', portraitFrame: 7, parents: ['III-2', 'III-3'],
            note: 'Unaffected son of affected father III-2.'
          },
          {
            id: 'IV-2', name: 'Cordelia', generation: 4, xNorm: 0.68, sex: 'female', affected: false,
            genotype: 'Dd', portraitFrame: 3, parents: ['III-2', 'III-3'], isTarget: true,
            note: 'Target individual: unaffected daughter of affected father III-2.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-2', 'II-4'] },
          { partnerA: 'II-2', partnerB: 'II-3', children: ['III-1', 'III-2', 'III-4'] },
          { partnerA: 'III-2', partnerB: 'III-3', children: ['IV-1', 'IV-2'] },
        ],
      },
      {
        variantId: 'dr_b',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability veiled child IV-2 inherits the trait (dd)?',
        correctProbability: 25,
        modeNudge:
          'Look at III-1 and IV-1: unaffected parents produce affected daughters! That proves Autosomal Recessive inheritance.',
        probNudge:
          'Both unaffected parents III-2 and III-3 produced affected daughter IV-1 (dd), so both must be carriers (Dd). Cross Dd × Dd gives a 25% chance of dd.',
        solvedSummary:
          'Autosomal Recessive! Because unaffected parents III-2 and III-3 had affected child IV-1 (dd), both are carriers (Dd), giving veiled child IV-2 a 25% probability of inheriting dd.',
        nodes: [
          {
            id: 'I-1', name: 'Baron Alistair', generation: 1, xNorm: 0.36, sex: 'male', affected: true,
            genotype: 'dd', portraitFrame: 4, note: 'Affected patriarch.'
          },
          {
            id: 'I-2', name: 'Baroness Evelyn', generation: 1, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'DD', acceptableGenotypes: ['DD', 'Dd'], portraitFrame: 0, canBeVeiled: true,
            note: 'Unaffected matriarch.'
          },
          {
            id: 'II-1', name: 'Constance', generation: 2, xNorm: 0.36, sex: 'female', affected: false,
            genotype: 'Dd', portraitFrame: 1, parents: ['I-1', 'I-2'],
            note: 'Unaffected daughter of affected father I-1.'
          },
          {
            id: 'II-2', name: 'Theodore', generation: 2, xNorm: 0.62, sex: 'male', affected: false,
            genotype: 'Dd', portraitFrame: 5,
            note: 'Unaffected husband of Constance.'
          },
          {
            id: 'II-3', name: 'Barnaby', generation: 2, xNorm: 0.84, sex: 'male', affected: false,
            genotype: 'Dd', portraitFrame: 6, parents: ['I-1', 'I-2'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected son of Gen I.'
          },
          {
            id: 'III-1', name: 'Amelia', generation: 3, xNorm: 0.18, sex: 'female', affected: true,
            genotype: 'dd', portraitFrame: 2, parents: ['II-1', 'II-2'],
            note: 'Affected daughter of unaffected parents II-1 and II-2!'
          },
          {
            id: 'III-2', name: 'Percival', generation: 3, xNorm: 0.44, sex: 'male', affected: false,
            genotype: 'Dd', portraitFrame: 6, parents: ['II-1', 'II-2'],
            note: 'Unaffected father of Gen IV.'
          },
          {
            id: 'III-3', name: 'Florence', generation: 3, xNorm: 0.68, sex: 'female', affected: false,
            genotype: 'Dd', portraitFrame: 3,
            note: 'Unaffected mother of Gen IV.'
          },
          {
            id: 'IV-1', name: 'Cordelia', generation: 4, xNorm: 0.44, sex: 'female', affected: true,
            genotype: 'dd', portraitFrame: 3, parents: ['III-2', 'III-3'],
            note: 'Affected daughter, proving both III-2 and III-3 are Dd.'
          },
          {
            id: 'IV-2', name: 'Lucas', generation: 4, xNorm: 0.68, sex: 'male', affected: false,
            genotype: 'dd', acceptableGenotypes: ['DD', 'Dd', 'dd'], portraitFrame: 7,
            parents: ['III-2', 'III-3'], isTarget: true, hideTargetPhenotype: true,
            note: 'Target heir (untested): predict probability of inheriting dd.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-3'] },
          { partnerA: 'II-1', partnerB: 'II-2', children: ['III-1', 'III-2'] },
          { partnerA: 'III-2', partnerB: 'III-3', children: ['IV-1', 'IV-2'] },
        ],
      },
    ],
  },

  {
    id: 'hemophilia',
    roman: 'IV',
    title: 'Royal Hemophilia',
    traitName: 'Hemophilia',
    mode: 'x_linked_recessive',
    alleleDominant: 'X^H',
    alleleRecessive: 'X^h',
    isXLinked: true,
    variants: [
      {
        variantId: 'hm_a',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability unaffected daughter IV-2 is a carrier?',
        correctProbability: 100,
        modeNudge:
          'Only males are affected across four generations, always inheriting the trait through unaffected carrier mothers — classic X-linked recessive Royal Hemophilia.',
        probNudge:
          'Look at IV-2’s father (III-1): he is an affected male (X^h Y). All daughters of an affected father inherit his X^h allele, so IV-2 has a 100% carrier probability.',
        solvedSummary:
          'X-Linked Recessive! Affected males transmit X^h to 100% of their daughters and 0% of their sons. Therefore IV-2 (daughter of affected III-1) is guaranteed to be a carrier (X^H X^h).',
        nodes: [
          {
            id: 'I-1', name: 'King Leopold', generation: 1, xNorm: 0.36, sex: 'male', affected: false,
            genotype: 'X^H Y', portraitFrame: 4, note: 'Unaffected royal patriarch.'
          },
          {
            id: 'I-2', name: 'Queen Adelaide', generation: 1, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'X^H X^h', portraitFrame: 0, canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected matriarch who carried the hemophilia allele.'
          },
          {
            id: 'II-1', name: 'Prince Rupert', generation: 2, xNorm: 0.16, sex: 'male', affected: true,
            genotype: 'X^h Y', portraitFrame: 5, parents: ['I-1', 'I-2'],
            note: 'Affected prince in Generation II.'
          },
          {
            id: 'II-2', name: 'Princess Helena', generation: 2, xNorm: 0.42, sex: 'female', affected: false,
            genotype: 'X^H X^h', portraitFrame: 1, parents: ['I-1', 'I-2'],
            note: 'Unaffected princess; mother of affected son III-1.'
          },
          {
            id: 'II-3', name: 'Count Viktor', generation: 2, xNorm: 0.64, sex: 'male', affected: false,
            genotype: 'X^H Y', portraitFrame: 6,
            note: 'Unaffected husband of Helena.'
          },
          {
            id: 'II-4', name: 'Lady Sophie', generation: 2, xNorm: 0.86, sex: 'female', affected: false,
            genotype: 'X^H X^H', acceptableGenotypes: ['X^H X^H', 'X^H X^h'], portraitFrame: 2,
            parents: ['I-1', 'I-2'], canBeVeiled: true,
            note: 'Unaffected sister of Helena.'
          },
          {
            id: 'III-1', name: 'Lord Cedric', generation: 3, xNorm: 0.36, sex: 'male', affected: true,
            genotype: 'X^h Y', portraitFrame: 5, parents: ['II-2', 'II-3'],
            note: 'Affected son of Helena and Count Viktor.'
          },
          {
            id: 'III-2', name: 'Lady Margot', generation: 3, xNorm: 0.62, sex: 'female', affected: false,
            genotype: 'X^H X^H', portraitFrame: 2,
            note: 'Unaffected wife of Lord Cedric.'
          },
          {
            id: 'III-3', name: 'Lord Tristan', generation: 3, xNorm: 0.84, sex: 'male', affected: false,
            genotype: 'X^H Y', portraitFrame: 7, parents: ['II-2', 'II-3'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected brother of Cedric.'
          },
          {
            id: 'IV-1', name: 'Master Leo', generation: 4, xNorm: 0.36, sex: 'male', affected: false,
            genotype: 'X^H Y', portraitFrame: 7, parents: ['III-1', 'III-2'],
            note: 'Unaffected son (inherited Y from his affected father).'
          },
          {
            id: 'IV-2', name: 'Lady Camille', generation: 4, xNorm: 0.62, sex: 'female', affected: false,
            genotype: 'X^H X^h', portraitFrame: 3, parents: ['III-1', 'III-2'], isTarget: true,
            note: 'Target individual: unaffected daughter of affected father III-1.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-2', 'II-4'] },
          { partnerA: 'II-2', partnerB: 'II-3', children: ['III-1', 'III-3'] },
          { partnerA: 'III-1', partnerB: 'III-2', children: ['IV-1', 'IV-2'] },
        ],
      },
      {
        variantId: 'hm_b',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability veiled son IV-2 inherits Hemophilia?',
        correctProbability: 50,
        modeNudge:
          'Affected sons appear in Gen II, III, and IV from unaffected parents — classic X-linked recessive transmission through carrier mothers.',
        probNudge:
          'Mother III-2 is a proven carrier (X^H X^h) because she has affected son IV-1 with unaffected father III-3 (X^H Y). Each son receives X^H or X^h from his mother: 50% chance!',
        solvedSummary:
          'X-Linked Recessive! Carrier mother III-2 (X^H X^h) has a 50% chance of passing X^h to her son IV-2, who inherits Y from unaffected father III-3.',
        nodes: [
          {
            id: 'I-1', name: 'King Leopold', generation: 1, xNorm: 0.36, sex: 'male', affected: false,
            genotype: 'X^H Y', portraitFrame: 4, note: 'Unaffected patriarch.'
          },
          {
            id: 'I-2', name: 'Queen Adelaide', generation: 1, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'X^H X^h', portraitFrame: 0, canBeVeiled: true,
            note: 'Unaffected carrier matriarch.'
          },
          {
            id: 'II-1', name: 'Princess Helena', generation: 2, xNorm: 0.22, sex: 'female', affected: false,
            genotype: 'X^H X^h', portraitFrame: 1, parents: ['I-1', 'I-2'],
            note: 'Unaffected daughter who carried the trait.'
          },
          {
            id: 'II-2', name: 'Count Viktor', generation: 2, xNorm: 0.44, sex: 'male', affected: false,
            genotype: 'X^H Y', portraitFrame: 6,
            note: 'Unaffected husband of Helena.'
          },
          {
            id: 'II-3', name: 'Prince Rupert', generation: 2, xNorm: 0.68, sex: 'male', affected: true,
            genotype: 'X^h Y', portraitFrame: 5, parents: ['I-1', 'I-2'],
            note: 'Affected prince in Gen II.'
          },
          {
            id: 'II-4', name: 'Prince Hugh', generation: 2, xNorm: 0.86, sex: 'male', affected: false,
            genotype: 'X^H Y', portraitFrame: 7, parents: ['I-1', 'I-2'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected brother.'
          },
          {
            id: 'III-1', name: 'Lord Cedric', generation: 3, xNorm: 0.18, sex: 'male', affected: true,
            genotype: 'X^h Y', portraitFrame: 5, parents: ['II-1', 'II-2'],
            note: 'Affected son of Helena.'
          },
          {
            id: 'III-2', name: 'Lady Margot', generation: 3, xNorm: 0.44, sex: 'female', affected: false,
            genotype: 'X^H X^h', portraitFrame: 2, parents: ['II-1', 'II-2'],
            note: 'Unaffected mother of Gen IV.'
          },
          {
            id: 'III-3', name: 'Lord Tristan', generation: 3, xNorm: 0.68, sex: 'male', affected: false,
            genotype: 'X^H Y', portraitFrame: 6,
            note: 'Unaffected father of Gen IV.'
          },
          {
            id: 'IV-1', name: 'Master Leo', generation: 4, xNorm: 0.44, sex: 'male', affected: true,
            genotype: 'X^h Y', portraitFrame: 7, parents: ['III-2', 'III-3'],
            note: 'Affected son, proving mother III-2 is a carrier.'
          },
          {
            id: 'IV-2', name: 'Master Hugo', generation: 4, xNorm: 0.68, sex: 'male', affected: false,
            genotype: 'X^h Y', acceptableGenotypes: ['X^H Y', 'X^h Y'], portraitFrame: 7,
            parents: ['III-2', 'III-3'], isTarget: true, hideTargetPhenotype: true,
            note: 'Target son (untested): predict probability of inheriting Hemophilia.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-3', 'II-4'] },
          { partnerA: 'II-1', partnerB: 'II-2', children: ['III-1', 'III-2'] },
          { partnerA: 'III-2', partnerB: 'III-3', children: ['IV-1', 'IV-2'] },
        ],
      },
    ],
  },

  {
    id: 'dimples_dominant',
    roman: 'V',
    title: 'Manor Dimples (Dominant Heirloom)',
    traitName: 'Dominant Dimples',
    mode: 'autosomal_dominant',
    alleleDominant: 'D',
    alleleRecessive: 'd',
    isXLinked: false,
    variants: [
      {
        variantId: 'dd_a',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability veiled daughter IV-2 inherits Dimples?',
        correctProbability: 50,
        modeNudge:
          'Every generation displays dimples, and two affected parents (I-1 × I-2) had an unaffected daughter (II-1). That proves Autosomal Dominant inheritance — always trust the pedigree evidence!',
        probNudge:
          'Affected mother III-1 has an unaffected child IV-1 (dd), so III-1 is Dd. Crossed with unaffected father III-2 (dd), IV-2 has a 50% chance to inherit D.',
        solvedSummary:
          'Autosomal Dominant! Two affected parents (I-1 × I-2) produced unaffected child II-1 (dd), proving dominance. Mother III-1 (Dd) × father III-2 (dd) yields a 50% chance for IV-2.',
        nodes: [
          {
            id: 'I-1', name: 'Earl Sterling', generation: 1, xNorm: 0.36, sex: 'male', affected: true,
            genotype: 'Dd', portraitFrame: 4, note: 'Affected patriarch with cheek dimples.'
          },
          {
            id: 'I-2', name: 'Countess Nora', generation: 1, xNorm: 0.64, sex: 'female', affected: true,
            genotype: 'Dd', portraitFrame: 0, note: 'Affected matriarch with cheek dimples.'
          },
          {
            id: 'II-1', name: 'Sybil', generation: 2, xNorm: 0.16, sex: 'female', affected: false,
            genotype: 'dd', portraitFrame: 2, parents: ['I-1', 'I-2'],
            note: 'Key clue: unaffected daughter of two affected parents!'
          },
          {
            id: 'II-2', name: 'Gideon', generation: 2, xNorm: 0.42, sex: 'male', affected: true,
            genotype: 'Dd', portraitFrame: 5, parents: ['I-1', 'I-2'],
            note: 'Affected son of Gen I.'
          },
          {
            id: 'II-3', name: 'Millicent', generation: 2, xNorm: 0.64, sex: 'female', affected: false,
            genotype: 'dd', portraitFrame: 1, canBeVeiled: true,
            note: 'Unaffected wife of Gideon.'
          },
          {
            id: 'II-4', name: 'Rosalind', generation: 2, xNorm: 0.86, sex: 'female', affected: true,
            genotype: 'Dd', acceptableGenotypes: ['DD', 'Dd'], portraitFrame: 3,
            parents: ['I-1', 'I-2'], canBeVeiled: true, startsVeiled: true,
            note: 'Affected sister of Gideon.'
          },
          {
            id: 'III-1', name: 'Audrey', generation: 3, xNorm: 0.36, sex: 'female', affected: true,
            genotype: 'Dd', portraitFrame: 1, parents: ['II-2', 'II-3'],
            note: 'Affected daughter of Gideon and unaffected Millicent.'
          },
          {
            id: 'III-2', name: 'Quentin', generation: 3, xNorm: 0.62, sex: 'male', affected: false,
            genotype: 'dd', portraitFrame: 6,
            note: 'Unaffected husband of Audrey.'
          },
          {
            id: 'III-3', name: 'Desmond', generation: 3, xNorm: 0.84, sex: 'male', affected: false,
            genotype: 'dd', portraitFrame: 7, parents: ['II-2', 'II-3'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected brother of Audrey.'
          },
          {
            id: 'IV-1', name: 'jasper', generation: 4, xNorm: 0.36, sex: 'male', affected: false,
            genotype: 'dd', portraitFrame: 7, parents: ['III-1', 'III-2'],
            note: 'Unaffected son of Audrey and Quentin.'
          },
          {
            id: 'IV-2', name: 'Iris', generation: 4, xNorm: 0.62, sex: 'female', affected: false,
            genotype: 'Dd', acceptableGenotypes: ['Dd', 'dd'], portraitFrame: 3,
            parents: ['III-1', 'III-2'], isTarget: true, hideTargetPhenotype: true,
            note: 'Target daughter (untested): predict probability of inheriting Dimples.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-2', 'II-4'] },
          { partnerA: 'II-2', partnerB: 'II-3', children: ['III-1', 'III-3'] },
          { partnerA: 'III-1', partnerB: 'III-2', children: ['IV-1', 'IV-2'] },
        ],
      },
      {
        variantId: 'dd_b',
        targetNodeId: 'IV-2',
        targetQuestion: 'Probability unaffected daughter IV-2 carries the dominant allele?',
        correctProbability: 0,
        modeNudge:
          'Affected parents II-1 and II-2 have unaffected son III-1, proving a Dominant trait. Because both sexes transmit it equally, it is Autosomal Dominant.',
        probNudge:
          'In an Autosomal Dominant trait, anyone who carries even one dominant allele (D) expresses the trait. Since IV-2 is unaffected, she must be dd — 0% chance of carrying D!',
        solvedSummary:
          'Autosomal Dominant! Unaffected individuals in a dominant pedigree cannot be silent carriers — IV-2 must be dd, giving a 0% probability of carrying the dominant allele.',
        nodes: [
          {
            id: 'I-1', name: 'Countess Nora', generation: 1, xNorm: 0.36, sex: 'female', affected: true,
            genotype: 'Dd', portraitFrame: 0, note: 'Affected matriarch.'
          },
          {
            id: 'I-2', name: 'Earl Sterling', generation: 1, xNorm: 0.64, sex: 'male', affected: false,
            genotype: 'dd', portraitFrame: 4, canBeVeiled: true, note: 'Unaffected patriarch.'
          },
          {
            id: 'II-1', name: 'Gideon', generation: 2, xNorm: 0.36, sex: 'male', affected: true,
            genotype: 'Dd', portraitFrame: 5, parents: ['I-1', 'I-2'],
            note: 'Affected son of Gen I.'
          },
          {
            id: 'II-2', name: 'Millicent', generation: 2, xNorm: 0.62, sex: 'female', affected: true,
            genotype: 'Dd', portraitFrame: 1, note: 'Affected wife of Gideon.'
          },
          {
            id: 'II-3', name: 'Sybil', generation: 2, xNorm: 0.84, sex: 'female', affected: false,
            genotype: 'dd', portraitFrame: 2, parents: ['I-1', 'I-2'], canBeVeiled: true, startsVeiled: true,
            note: 'Unaffected sister of Gideon.'
          },
          {
            id: 'III-1', name: 'Desmond', generation: 3, xNorm: 0.18, sex: 'male', affected: false,
            genotype: 'dd', portraitFrame: 6, parents: ['II-1', 'II-2'],
            note: 'Key clue: unaffected son of two affected parents!'
          },
          {
            id: 'III-2', name: 'Audrey', generation: 3, xNorm: 0.44, sex: 'female', affected: true,
            genotype: 'Dd', portraitFrame: 2, parents: ['II-1', 'II-2'],
            note: 'Affected mother of Gen IV.'
          },
          {
            id: 'III-3', name: 'Quentin', generation: 3, xNorm: 0.68, sex: 'male', affected: false,
            genotype: 'dd', portraitFrame: 7,
            note: 'Unaffected father of Gen IV.'
          },
          {
            id: 'IV-1', name: 'Jasper', generation: 4, xNorm: 0.44, sex: 'male', affected: true,
            genotype: 'Dd', portraitFrame: 7, parents: ['III-2', 'III-3'],
            note: 'Affected son of Audrey.'
          },
          {
            id: 'IV-2', name: 'Iris', generation: 4, xNorm: 0.68, sex: 'female', affected: false,
            genotype: 'dd', portraitFrame: 3, parents: ['III-2', 'III-3'], isTarget: true,
            note: 'Target individual: unaffected daughter of Audrey and Quentin.'
          },
        ],
        marriages: [
          { partnerA: 'I-1', partnerB: 'I-2', children: ['II-1', 'II-3'] },
          { partnerA: 'II-1', partnerB: 'II-2', children: ['III-1', 'III-2'] },
          { partnerA: 'III-2', partnerB: 'III-3', children: ['IV-1', 'IV-2'] },
        ],
      },
    ],
  },
];

export function getGenotypeOptionsForNode(
  traitCase: TraitCase,
  sex: 'female' | 'male'
): string[] {
  const D = traitCase.alleleDominant;
  const r = traitCase.alleleRecessive;
  if (traitCase.isXLinked) {
    if (sex === 'male') {
      return [`${D} Y`, `${r} Y`];
    }
    return [`${D} ${D}`, `${D} ${r}`, `${r} ${r}`];
  }
  return [`${D}${D}`, `${D}${r}`, `${r}${r}`];
}
