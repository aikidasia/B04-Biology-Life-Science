import {
  BadgeDef,
  Base,
  BaseDiffCell,
  CaseSample,
  CodonInfo,
  DiffAnalysis,
  MutationType,
  ResidueStatus,
  TranslatedCodon,
} from './types';

export const BASES: Base[] = ['A', 'T', 'C', 'G'];

type Polarity = CodonInfo['polarity'];

interface RawAA {
  aa: string;
  full: string;
  kind: 'start' | 'stop' | 'normal';
  polarity: Polarity;
}

const AA_DEFS: Record<string, RawAA> = {
  Met: { aa: 'Met', full: 'Methionine (START)', kind: 'start', polarity: 'hydrophobic' },
  STOP: { aa: 'STOP', full: 'Stop Codon', kind: 'stop', polarity: 'special' },
  Phe: { aa: 'Phe', full: 'Phenylalanine', kind: 'normal', polarity: 'hydrophobic' },
  Leu: { aa: 'Leu', full: 'Leucine', kind: 'normal', polarity: 'hydrophobic' },
  Ile: { aa: 'Ile', full: 'Isoleucine', kind: 'normal', polarity: 'hydrophobic' },
  Val: { aa: 'Val', full: 'Valine', kind: 'normal', polarity: 'hydrophobic' },
  Ser: { aa: 'Ser', full: 'Serine', kind: 'normal', polarity: 'polar' },
  Pro: { aa: 'Pro', full: 'Proline', kind: 'normal', polarity: 'special' },
  Thr: { aa: 'Thr', full: 'Threonine', kind: 'normal', polarity: 'polar' },
  Ala: { aa: 'Ala', full: 'Alanine', kind: 'normal', polarity: 'hydrophobic' },
  Tyr: { aa: 'Tyr', full: 'Tyrosine', kind: 'normal', polarity: 'polar' },
  His: { aa: 'His', full: 'Histidine', kind: 'normal', polarity: 'charged' },
  Gln: { aa: 'Gln', full: 'Glutamine', kind: 'normal', polarity: 'polar' },
  Asn: { aa: 'Asn', full: 'Asparagine', kind: 'normal', polarity: 'polar' },
  Lys: { aa: 'Lys', full: 'Lysine', kind: 'normal', polarity: 'charged' },
  Asp: { aa: 'Asp', full: 'Aspartic Acid', kind: 'normal', polarity: 'charged' },
  Glu: { aa: 'Glu', full: 'Glutamic Acid', kind: 'normal', polarity: 'charged' },
  Cys: { aa: 'Cys', full: 'Cysteine', kind: 'normal', polarity: 'special' },
  Trp: { aa: 'Trp', full: 'Tryptophan', kind: 'normal', polarity: 'hydrophobic' },
  Arg: { aa: 'Arg', full: 'Arginine', kind: 'normal', polarity: 'charged' },
  Gly: { aa: 'Gly', full: 'Glycine', kind: 'normal', polarity: 'special' },
};

const CODON_TO_AA: Record<string, string> = {
  TTT: 'Phe', TTC: 'Phe', TTA: 'Leu', TTG: 'Leu',
  CTT: 'Leu', CTC: 'Leu', CTA: 'Leu', CTG: 'Leu',
  ATT: 'Ile', ATC: 'Ile', ATA: 'Ile', ATG: 'Met',
  GTT: 'Val', GTC: 'Val', GTA: 'Val', GTG: 'Val',
  TCT: 'Ser', TCC: 'Ser', TCA: 'Ser', TCG: 'Ser',
  CCT: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
  ACT: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
  GCT: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
  TAT: 'Tyr', TAC: 'Tyr', TAA: 'STOP', TAG: 'STOP',
  CAT: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln',
  AAT: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
  GAT: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
  TGT: 'Cys', TGC: 'Cys', TGA: 'STOP', TGG: 'Trp',
  CGT: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg',
  AGT: 'Ser', AGC: 'Ser', AGA: 'Arg', AGG: 'Arg',
  GGT: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly',
};

export function dnaToMrna(dna: string): string {
  return dna.toUpperCase().replace(/T/g, 'U');
}

export function lookupCodon(triplet: string): CodonInfo | null {
  const dna = triplet.toUpperCase();
  const aaKey = CODON_TO_AA[dna];
  if (!aaKey) return null;
  const def = AA_DEFS[aaKey];
  return {
    dna,
    mrna: dnaToMrna(dna),
    aa: def.aa,
    full: def.full,
    kind: def.kind,
    polarity: def.polarity,
  };
}

export function getAllCodons(): CodonInfo[] {
  return Object.keys(CODON_TO_AA).map((dna) => lookupCodon(dna)!);
}

export function translateSequence(dnaRaw: string): TranslatedCodon[] {
  const dna = dnaRaw.toUpperCase().replace(/[^ATCG]/g, '');
  const codons: TranslatedCodon[] = [];
  let hitStop = false;

  for (let i = 0; i < dna.length; i += 3) {
    const chunk = dna.slice(i, i + 3);
    const idx = Math.floor(i / 3);
    if (chunk.length < 3) {
      codons.push({
        index: idx,
        dna: chunk,
        mrna: dnaToMrna(chunk),
        aa: '---',
        full: 'Incomplete triplet',
        kind: 'incomplete',
        status: hitStop ? 'truncated' : 'frameshift',
        translated: false,
      });
      continue;
    }
    const info = lookupCodon(chunk)!;
    const isStop = info.kind === 'stop';
    const translated = !hitStop;
    codons.push({
      index: idx,
      dna: info.dna,
      mrna: info.mrna,
      aa: info.aa,
      full: info.full,
      kind: info.kind,
      status: hitStop ? 'truncated' : isStop ? 'stop' : 'normal',
      translated,
    });
    if (isStop) hitStop = true;
  }
  return codons;
}

export function analyzeMutation(
  wildRaw: string,
  mutRaw: string,
  hintIndel?: { kind?: 'none' | 'insertion' | 'deletion'; position?: number }
): DiffAnalysis {
  const wildDna = wildRaw.toUpperCase().replace(/[^ATCG]/g, '');
  const mutDna = mutRaw.toUpperCase().replace(/[^ATCG]/g, '');

  const wildCodons = translateSequence(wildDna);
  const mutCodons = translateSequence(mutDna);

  const lengthDelta = mutDna.length - wildDna.length;
  let indelKind: 'none' | 'insertion' | 'deletion' =
    hintIndel?.kind ?? (lengthDelta > 0 ? 'insertion' : lengthDelta < 0 ? 'deletion' : 'none');

  // Locate first divergence
  let firstMutatedBase = -1;
  const minLen = Math.min(wildDna.length, mutDna.length);
  for (let i = 0; i < minLen; i++) {
    if (wildDna[i] !== mutDna[i]) {
      firstMutatedBase = i;
      break;
    }
  }
  if (firstMutatedBase === -1 && wildDna.length !== mutDna.length) {
    firstMutatedBase = minLen;
  }

  const indelPosition =
    indelKind !== 'none'
      ? hintIndel?.position !== undefined && hintIndel.position >= 0
        ? hintIndel.position
        : Math.max(0, firstMutatedBase)
      : -1;

  // Build base-level diff cells for the mutated strip
  const mutBaseDiffs: BaseDiffCell[] = [];
  let subCount = 0;
  if (indelKind === 'none') {
    for (let i = 0; i < mutDna.length; i++) {
      const same = i < wildDna.length && mutDna[i] === wildDna[i];
      if (!same) subCount++;
      mutBaseDiffs.push({
        index: i,
        base: mutDna[i],
        kind: same ? 'match' : 'sub',
      });
    }
  } else if (indelKind === 'insertion') {
    const insPos = Math.min(mutDna.length - 1, Math.max(0, indelPosition));
    for (let i = 0; i < mutDna.length; i++) {
      if (i < insPos) {
        const same = i < wildDna.length && mutDna[i] === wildDna[i];
        if (!same) subCount++;
        mutBaseDiffs.push({ index: i, base: mutDna[i], kind: same ? 'match' : 'sub' });
      } else if (i === insPos) {
        mutBaseDiffs.push({ index: i, base: mutDna[i], kind: 'ins' });
      } else {
        mutBaseDiffs.push({ index: i, base: mutDna[i], kind: 'shift' });
      }
    }
  } else {
    // deletion
    const delPos = Math.min(mutDna.length, Math.max(0, indelPosition));
    for (let i = 0; i < mutDna.length; i++) {
      if (i < delPos) {
        const same = i < wildDna.length && mutDna[i] === wildDna[i];
        if (!same) subCount++;
        mutBaseDiffs.push({ index: i, base: mutDna[i], kind: same ? 'match' : 'sub' });
      } else {
        mutBaseDiffs.push({ index: i, base: mutDna[i], kind: 'shift' });
      }
    }
  }

  const isExactWildtype = wildDna === mutDna;
  const isFrameshift = lengthDelta !== 0 && Math.abs(lengthDelta) % 3 !== 0;
  const shiftStartCodon = indelKind !== 'none' ? Math.floor(Math.max(0, indelPosition) / 3) : -1;

  // Annotate mutCodons statuses
  let hasNonsense = false;
  let hasMissense = false;
  let hasSilent = false;
  let stopCodonIdx = -1;
  let firstMissenseIdx = -1;
  let firstSilentIdx = -1;

  for (let i = 0; i < mutCodons.length; i++) {
    const mc = mutCodons[i];
    const wc = wildCodons[i];

    if (stopCodonIdx !== -1) {
      mc.status = 'truncated';
      mc.translated = false;
      continue;
    }

    if (isFrameshift && i >= shiftStartCodon) {
      if (mc.kind === 'stop') {
        mc.status = 'stop';
        stopCodonIdx = i;
      } else {
        mc.status = 'frameshift';
      }
      continue;
    }

    if (mc.kind === 'incomplete') {
      mc.status = 'frameshift';
      continue;
    }

    if (!wc) {
      mc.status = mc.kind === 'stop' ? 'stop' : 'frameshift';
      if (mc.kind === 'stop') stopCodonIdx = i;
      continue;
    }

    if (mc.dna === wc.dna) {
      mc.status = 'normal';
    } else if (mc.kind === 'stop' && wc.kind !== 'stop') {
      mc.status = 'stop';
      hasNonsense = true;
      stopCodonIdx = i;
    } else if (mc.aa !== wc.aa) {
      mc.status = 'missense';
      hasMissense = true;
      if (firstMissenseIdx === -1) firstMissenseIdx = i;
    } else {
      mc.status = 'silent';
      hasSilent = true;
      if (firstSilentIdx === -1) firstSilentIdx = i;
    }
  }

  // Count distinct mutated codons
  let mutatedCodonCount = 0;
  for (let i = 0; i < Math.max(wildCodons.length, mutCodons.length); i++) {
    if (wildCodons[i]?.dna !== mutCodons[i]?.dna) {
      mutatedCodonCount++;
    }
  }

  let impact: MutationType | 'wildtype' = 'wildtype';
  let fluorescence = 100;
  let summaryTitle = 'Wild-Type GFP Sequence';
  let summaryDetail = 'Bioluminescent protein folds normally at 100% fluorescence.';

  if (!isExactWildtype) {
    if (isFrameshift) {
      impact = 'frameshift';
      fluorescence = stopCodonIdx !== -1 && stopCodonIdx <= 3 ? 6 : 12;
      const indelWord = indelKind === 'insertion' ? 'Insertion (+1 base)' : 'Deletion (-1 base)';
      summaryTitle = `Frameshift Mutation (${indelWord})`;
      summaryDetail = `Base ${indelPosition + 1} shifts every downstream reading frame from Codon #${shiftStartCodon + 1} onward${
        stopCodonIdx !== -1 ? ` (triggering a premature STOP at #${stopCodonIdx + 1})` : ''
      }, causing catastrophic protein misfolding.`;
    } else if (hasNonsense) {
      impact = 'nonsense';
      const frac = stopCodonIdx / Math.max(1, wildCodons.length);
      fluorescence = Math.round(14 + frac * 28);
      const wc = wildCodons[stopCodonIdx];
      const mc = mutCodons[stopCodonIdx];
      summaryTitle = `Nonsense Mutation (Early STOP at Codon #${stopCodonIdx + 1})`;
      summaryDetail = `${wc?.dna ?? '---'} (${wc?.aa ?? '?'}) mutated to ${mc?.dna ?? '---'} (STOP), terminating translation early and truncating the GFP chain.`;
    } else if (hasMissense) {
      impact = 'missense';
      fluorescence = Math.max(52, 78 - mutatedCodonCount * 6);
      const wc = wildCodons[firstMissenseIdx];
      const mc = mutCodons[firstMissenseIdx];
      summaryTitle = `Missense Mutation (Residue Swap at Codon #${firstMissenseIdx + 1})`;
      summaryDetail = `${wc?.dna} (${wc?.aa}) changed to ${mc?.dna} (${mc?.aa}), altering the protein's local structure and shifting jellyfish glow.`;
    } else {
      impact = 'silent';
      fluorescence = 100;
      const idx = firstSilentIdx >= 0 ? firstSilentIdx : 0;
      const wc = wildCodons[idx];
      const mc = mutCodons[idx];
      summaryTitle = `Silent Mutation (Synonymous Codon #${idx + 1})`;
      summaryDetail = `${wc?.dna} changed to ${mc?.dna}, but both still code for ${mc?.aa}. The folded GFP protein and glow remain untouched!`;
    }
  }

  const mutationCount = subCount + (indelKind !== 'none' ? Math.abs(lengthDelta) : 0);
  const isMultiMutation = mutationCount >= 2;
  const firstMutatedCodon =
    firstMutatedBase >= 0 ? Math.floor(firstMutatedBase / 3) : 0;

  return {
    wildDna,
    mutDna,
    wildCodons,
    mutCodons,
    mutBaseDiffs,
    impact,
    isExactWildtype,
    isMultiMutation,
    mutationCount,
    firstMutatedCodon,
    firstMutatedBase,
    indelKind,
    indelPosition,
    fluorescence,
    summaryTitle,
    summaryDetail,
  };
}

export const CAMPAIGN_CASES: CaseSample[] = [
  {
    id: 'case-01',
    code: 'GFP-01',
    title: 'UV Wobble Glitch',
    cause: 'Mild UV-B exposure during cell division',
    hint: 'Compare Codon #3 (TAT vs TAC) — did the amino acid actually change?',
    wildDna: 'ATGAGTTATGGTGTTCAGTGCTTT',
    mutDna:  'ATGAGTTACGGTGTTCAGTGCTTT',
  },
  {
    id: 'case-02',
    code: 'GFP-02',
    title: 'Chromophore Shift',
    cause: 'Point substitution inside the Ser-Tyr-Gly glowing core',
    hint: 'Look closely at Codon #3 — Tyrosine (Tyr) is replaced by another residue.',
    wildDna: 'ATGAGTTATGGTGTTCAGTGCTTT',
    mutDna:  'ATGAGTCATGGTGTTCAGTGCTTT',
  },
  {
    id: 'case-03',
    code: 'GFP-03',
    title: 'Abrupt Signal Drop',
    cause: 'High-energy UV ray struck Codon #3',
    hint: 'Check what TAA translates to in the codon table!',
    wildDna: 'ATGAGTTATGGTGTTCAGTGCTTT',
    mutDna:  'ATGAGTTAAGGTGTTCAGTGCTTT',
  },
  {
    id: 'case-04',
    code: 'GFP-04',
    title: 'Polymerase Stutter (+1)',
    cause: 'DNA polymerase inserted an extra Guanine (G)',
    hint: 'Notice the +G insertion at base 6 — every triplet downstream shifts!',
    wildDna: 'ATGAGTTATGGTGTTCAGTGCTTT',
    mutDna:  'ATGAGGTTATGGTGTTCAGTGCTTT',
    indelKind: 'insertion',
    indelPosition: 5,
  },
  {
    id: 'case-05',
    code: 'GFP-05',
    title: 'Missing Base Slip (-1)',
    cause: 'Replication slippage deleted a Thymine (T)',
    hint: 'A single deleted base shifts all downstream codons into new amino acids.',
    wildDna: 'ATGACTGGATACGTTCCGAAATGC',
    mutDna:  'ATGACGGATACGTTCCGAAATGC',
    indelKind: 'deletion',
    indelPosition: 5,
  },
  {
    id: 'case-06',
    code: 'GFP-06',
    title: 'Redundant Code Shield',
    cause: 'Third-base wobble substitution in Leucine',
    hint: 'Leucine has 6 different codons. Compare the amino acid strip!',
    wildDna: 'ATGCTTGGCAGTTATGGTCCAGAA',
    mutDna:  'ATGCTGGGCAGTTATGGTCCAGAA',
  },
  {
    id: 'case-07',
    code: 'GFP-07',
    title: 'Helix Kink Anomaly',
    cause: 'Copying error in the alpha-helix support scaffold',
    hint: 'Proline (Pro) introduces a rigid kink in protein helices.',
    wildDna: 'ATGGGTGAACTTTTCACTGGCGTT',
    mutDna:  'ATGGGTGAACCTTTCACTGGCGTT',
  },
  {
    id: 'case-08',
    code: 'GFP-08',
    title: 'Late-Stage Cutoff',
    cause: 'Deamination glitch near the C-terminal tail',
    hint: 'Even late in the sequence, turning Gln into STOP truncates the fold.',
    wildDna: 'ATGTCTTACGGTGTGCAATGCTTC',
    mutDna:  'ATGTCTTACGGTGTGTAATGCTTC',
  },
  {
    id: 'case-09',
    code: 'GFP-09',
    title: 'Dual UV Strike [MULTI]',
    cause: 'Two simultaneous UV hits — classify the dominant impact!',
    hint: 'Codon #2 is silent, but check Codon #6 for a far more severe effect.',
    wildDna: 'ATGAGTTATGGTGTTCAGTGCTTT',
    mutDna:  'ATGAGCTATGGTGTTTAGTGCTTT',
    multiNote: 'MULTI-MUTATION: Classify the most severe impact!',
  },
  {
    id: 'case-10',
    code: 'GFP-10',
    title: 'Corrupted Sample [MULTI]',
    cause: 'Point error + deletion — classify the dominant impact!',
    hint: 'A substitution AND a base deletion occurred. Which breaks the whole reading frame?',
    wildDna: 'ATGGGAAGTTATGGTGTGAAGTTC',
    mutDna:  'ATGCGAAGTTTGGTGTGAAGTTC',
    indelKind: 'deletion',
    indelPosition: 10,
    multiNote: 'MULTI-MUTATION: Classify the most severe impact!',
  },
];

const MOTIF_POOL = [
  'ATGAGTTATGGTGTTCAGTGCTTT',
  'ATGACTGGATACGTTCCGAAATGC',
  'ATGCTTGGCAGTTATGGTCCAGAA',
  'ATGGGTGAACTTTTCACTGGCGTT',
  'ATGTCTTACGGTGTGCAATGCTTC',
  'ATGGGAAGTTATGGTGTGAAGTTC',
  'ATGAGCTACGGAGTTCAGTGTTTC',
];

const STOP_CODONS = ['TAA', 'TAG', 'TGA'];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateEndlessCase(roundNum: number): CaseSample {
  const wildDna = pickRandom(MOTIF_POOL);
  const targets: MutationType[] = ['silent', 'missense', 'nonsense', 'frameshift'];
  const chosenType = targets[(roundNum + Math.floor(Math.random() * 4)) % 4];
  const code = `RUN-${String(roundNum).padStart(2, '0')}`;

  // Pick a codon index from 1..6 (never break Met START at 0)
  const codonIndices = [1, 2, 3, 4, 5, 6];

  if (chosenType === 'silent') {
    for (const cIdx of codonIndices.sort(() => Math.random() - 0.5)) {
      const orig = wildDna.slice(cIdx * 3, cIdx * 3 + 3);
      const origAA = CODON_TO_AA[orig];
      const alts = Object.keys(CODON_TO_AA).filter(
        (k) => CODON_TO_AA[k] === origAA && k !== orig
      );
      if (alts.length > 0) {
        const rep = pickRandom(alts);
        const mutDna = wildDna.slice(0, cIdx * 3) + rep + wildDna.slice(cIdx * 3 + 3);
        return {
          id: `run-${roundNum}`,
          code,
          title: 'Live Sequencing Sample',
          cause: 'Automated UV stress scan',
          hint: 'Compare the amino acids carefully!',
          wildDna,
          mutDna,
        };
      }
    }
  }

  if (chosenType === 'nonsense') {
    // Find a codon 1 base away from a STOP codon, or replace a middle codon with STOP
    for (const cIdx of [2, 3, 4, 5, 6].sort(() => Math.random() - 0.5)) {
      const orig = wildDna.slice(cIdx * 3, cIdx * 3 + 3);
      for (const stop of STOP_CODONS) {
        let diffs = 0;
        for (let b = 0; b < 3; b++) if (orig[b] !== stop[b]) diffs++;
        if (diffs === 1) {
          const mutDna = wildDna.slice(0, cIdx * 3) + stop + wildDna.slice(cIdx * 3 + 3);
          return {
            id: `run-${roundNum}`,
            code,
            title: 'Live Sequencing Sample',
            cause: 'Acute UV nucleotide damage',
            hint: 'Check for premature termination!',
            wildDna,
            mutDna,
          };
        }
      }
    }
    const cIdx = 3;
    const mutDna = wildDna.slice(0, cIdx * 3) + 'TAA' + wildDna.slice(cIdx * 3 + 3);
    return {
      id: `run-${roundNum}`,
      code,
      title: 'Live Sequencing Sample',
      cause: 'Acute UV nucleotide damage',
      hint: 'Check for premature termination!',
      wildDna,
      mutDna,
    };
  }

  if (chosenType === 'frameshift') {
    const isIns = Math.random() < 0.5;
    const pos = 4 + Math.floor(Math.random() * 9); // bases 4..12
    if (isIns) {
      const base = pickRandom(BASES);
      const mutDna = wildDna.slice(0, pos) + base + wildDna.slice(pos);
      return {
        id: `run-${roundNum}`,
        code,
        title: 'Live Sequencing Sample',
        cause: 'Replication polymerase insertion (+1)',
        hint: 'Check sequence length and downstream codons!',
        wildDna,
        mutDna,
        indelKind: 'insertion',
        indelPosition: pos,
      };
    } else {
      const mutDna = wildDna.slice(0, pos) + wildDna.slice(pos + 1);
      return {
        id: `run-${roundNum}`,
        code,
        title: 'Live Sequencing Sample',
        cause: 'Replication strand slippage (-1)',
        hint: 'Check sequence length and downstream codons!',
        wildDna,
        mutDna,
        indelKind: 'deletion',
        indelPosition: pos,
      };
    }
  }

  // Missense fallback
  const cIdx = pickRandom(codonIndices);
  const orig = wildDna.slice(cIdx * 3, cIdx * 3 + 3);
  const origAA = CODON_TO_AA[orig];
  const candidates: string[] = [];
  for (let b = 0; b < 3; b++) {
    for (const base of BASES) {
      if (base === orig[b]) continue;
      const cand = orig.slice(0, b) + base + orig.slice(b + 1);
      const candAA = CODON_TO_AA[cand];
      if (candAA && candAA !== origAA && candAA !== 'STOP') {
        candidates.push(cand);
      }
    }
  }
  const rep = candidates.length > 0 ? pickRandom(candidates) : 'CAT';
  const mutDna = wildDna.slice(0, cIdx * 3) + rep + wildDna.slice(cIdx * 3 + 3);
  return {
    id: `run-${roundNum}`,
    code,
    title: 'Live Sequencing Sample',
    cause: 'Point substitution detected',
    hint: 'Look for a single altered amino acid residue.',
    wildDna,
    mutDna,
  };
}

export const LAB_BADGES: BadgeDef[] = [
  { id: 'first_scan', title: 'Codon Scout', desc: 'Complete your first accurate diagnosis', tier: 'bronze' },
  { id: 'streak_5', title: 'Streak Analyst', desc: 'Reach a 5x diagnostic accuracy streak', tier: 'silver' },
  { id: 'frame_hunter', title: 'Frame Tracker', desc: 'Correctly diagnose a Frameshift indel', tier: 'silver' },
  { id: 'chromophore_saver', title: 'GFP Restorer', desc: 'Repair a broken sequence back to 100% glow', tier: 'gold' },
  { id: 'multi_master', title: 'Multi-Mutant Pro', desc: 'Solve a multi-mutation corrupted sample', tier: 'gold' },
  { id: 'speed_seq', title: 'Chief Geneticist', desc: 'Earn an S-Rank on Campaign or Time Trial', tier: 'platinum' },
];

export function computeRank(accuracy: number, score: number): 'S' | 'A' | 'B' | 'C' {
  if (accuracy >= 0.92 && score >= 1400) return 'S';
  if (accuracy >= 0.8 && score >= 900) return 'A';
  if (accuracy >= 0.65 && score >= 450) return 'B';
  return 'C';
}
