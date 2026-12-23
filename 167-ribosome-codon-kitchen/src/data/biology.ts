import { AminoAcidInfo, DnaBase, ProteinRecipe, RnaBase } from '../types';

export const RNA_BASES: RnaBase[] = ['U', 'C', 'A', 'G'];

export const BASE_COLORS: Record<DnaBase | RnaBase, number> = {
  A: 0xffb703, // Warm Amber
  U: 0xff5964, // Vibrant Coral
  T: 0xf472b6, // Rosy Pink (DNA Thymine)
  C: 0x00d2ff, // Electric Cyan
  G: 0x52e067, // Bio Lime
};

export const BASE_TEXT_COLORS: Record<DnaBase | RnaBase, string> = {
  A: '#3a2200',
  U: '#ffffff',
  T: '#3b0822',
  C: '#042a38',
  G: '#062c11',
};

export function transcribeBase(dna: DnaBase): RnaBase {
  switch (dna) {
    case 'A': return 'U';
    case 'T': return 'A';
    case 'C': return 'G';
    case 'G': return 'C';
  }
}

export function transcribeCodon(dnaTriplet: string): string {
  return dnaTriplet
    .split('')
    .map((b) => transcribeBase(b as DnaBase))
    .join('');
}

export function getAnticodon(rnaCodon: string): string {
  const map: Record<string, string> = { A: 'U', U: 'A', C: 'G', G: 'C' };
  return rnaCodon
    .split('')
    .map((b) => map[b] ?? '?')
    .join('');
}

const AA_DEF: Record<string, AminoAcidInfo> = {
  Met: { code: 'Met', name: 'Methionine (Start)', color: 0xffc43d, isStart: true },
  Phe: { code: 'Phe', name: 'Phenylalanine', color: 0xff758f },
  Leu: { code: 'Leu', name: 'Leucine', color: 0xfb8500 },
  Ile: { code: 'Ile', name: 'Isoleucine', color: 0xf77f00 },
  Val: { code: 'Val', name: 'Valine', color: 0x90be6d },
  Ser: { code: 'Ser', name: 'Serine', color: 0x4cc9f0 },
  Pro: { code: 'Pro', name: 'Proline', color: 0xb5179e },
  Thr: { code: 'Thr', name: 'Threonine', color: 0x43aa8b },
  Ala: { code: 'Ala', name: 'Alanine', color: 0x38bdf8 },
  Tyr: { code: 'Tyr', name: 'Tyrosine', color: 0xe07a5f },
  His: { code: 'His', name: 'Histidine', color: 0x8338ec },
  Gln: { code: 'Gln', name: 'Glutamine', color: 0x3a86ff },
  Asn: { code: 'Asn', name: 'Asparagine', color: 0x06d6a0 },
  Lys: { code: 'Lys', name: 'Lysine', color: 0x7209b7 },
  Asp: { code: 'Asp', name: 'Aspartic Acid', color: 0xef476f },
  Glu: { code: 'Glu', name: 'Glutamic Acid', color: 0xf15bb5 },
  Cys: { code: 'Cys', name: 'Cysteine', color: 0xffe66d },
  Trp: { code: 'Trp', name: 'Tryptophan', color: 0xff9f1c },
  Arg: { code: 'Arg', name: 'Arginine', color: 0x5e60ce },
  Gly: { code: 'Gly', name: 'Glycine', color: 0x80ed99 },
  STOP: { code: 'STOP', name: 'Stop Codon', color: 0xff3b5c, isStop: true },
};

// Complete standard 64-codon genetic code table (5' -> 3' mRNA)
export const CODON_TABLE: Record<string, AminoAcidInfo> = {
  // U--
  UUU: AA_DEF.Phe, UUC: AA_DEF.Phe, UUA: AA_DEF.Leu, UUG: AA_DEF.Leu,
  UCU: AA_DEF.Ser, UCC: AA_DEF.Ser, UCA: AA_DEF.Ser, UCG: AA_DEF.Ser,
  UAU: AA_DEF.Tyr, UAC: AA_DEF.Tyr, UAA: AA_DEF.STOP, UAG: AA_DEF.STOP,
  UGU: AA_DEF.Cys, UGC: AA_DEF.Cys, UGA: AA_DEF.STOP, UGG: AA_DEF.Trp,
  // C--
  CUU: AA_DEF.Leu, CUC: AA_DEF.Leu, CUA: AA_DEF.Leu, CUG: AA_DEF.Leu,
  CCU: AA_DEF.Pro, CCC: AA_DEF.Pro, CCA: AA_DEF.Pro, CCG: AA_DEF.Pro,
  CAU: AA_DEF.His, CAC: AA_DEF.His, CAA: AA_DEF.Gln, CAG: AA_DEF.Gln,
  CGU: AA_DEF.Arg, CGC: AA_DEF.Arg, CGA: AA_DEF.Arg, CGG: AA_DEF.Arg,
  // A--
  AUU: AA_DEF.Ile, AUC: AA_DEF.Ile, AUA: AA_DEF.Ile, AUG: AA_DEF.Met,
  ACU: AA_DEF.Thr, ACC: AA_DEF.Thr, ACA: AA_DEF.Thr, ACG: AA_DEF.Thr,
  AAU: AA_DEF.Asn, AAC: AA_DEF.Asn, AAA: AA_DEF.Lys, AAG: AA_DEF.Lys,
  AGU: AA_DEF.Ser, AGC: AA_DEF.Ser, AGA: AA_DEF.Arg, AGG: AA_DEF.Arg,
  // G--
  GUU: AA_DEF.Val, GUC: AA_DEF.Val, GUA: AA_DEF.Val, GUG: AA_DEF.Val,
  GCU: AA_DEF.Ala, GCC: AA_DEF.Ala, GCA: AA_DEF.Ala, GCG: AA_DEF.Ala,
  GAU: AA_DEF.Asp, GAC: AA_DEF.Asp, GAA: AA_DEF.Glu, GAG: AA_DEF.Glu,
  GGU: AA_DEF.Gly, GGC: AA_DEF.Gly, GGA: AA_DEF.Gly, GGG: AA_DEF.Gly,
};

export function lookupCodon(codon: string): AminoAcidInfo {
  return CODON_TABLE[codon] ?? AA_DEF.STOP;
}

// Curated shift orders progressing from clean intro hormones to rush-hour mutants & collagen chains
export const SHIFT_RECIPES: ProteinRecipe[][] = [
  // Shift 1: Intro Bio-Kitchen (3 codons -> 4 codons: Start + 1-2 AA + Stop)
  [
    {
      id: 'insulin-mini',
      name: 'Insulin-A',
      subtitle: 'Blood Sugar Hormone',
      dnaCodons: ['TAC', 'CGA', 'ATT'], // AUG (Met) - GCU (Ala) - UAA (STOP)
      rewardAtp: 45,
      rewardScore: 200,
      timeLimit: 75,
    },
    {
      id: 'keratin-curl',
      name: 'Keratin Strand',
      subtitle: 'Hair & Nail Fiber',
      dnaCodons: ['TAC', 'ACA', 'CCG', 'ATC'], // AUG (Met) - UGU (Cys) - GGC (Gly) - UAG (STOP)
      rewardAtp: 55,
      rewardScore: 260,
      timeLimit: 80,
    },
    {
      id: 'oxytocin-rush',
      name: 'Oxytocin',
      subtitle: 'Bonding Peptide',
      dnaCodons: ['TAC', 'ATA', 'GGA', 'ACT'], // AUG (Met) - UAU (Tyr) - CCU (Pro) - UGA (STOP)
      rewardAtp: 65,
      rewardScore: 300,
      timeLimit: 80,
    },
  ],
  // Shift 2: Busy Cellular Lunch (4-5 codons, introduces Thermal Spikes & mRNA Jams)
  [
    {
      id: 'hemoglobin-beta',
      name: 'Hemoglobin-β',
      subtitle: 'Oxygen Carrier',
      dnaCodons: ['TAC', 'CAC', 'GTA', 'TGA', 'ATT'], // AUG - GUG (Val) - CAU (His) - ACU (Thr) - UAA
      rewardAtp: 75,
      rewardScore: 360,
      timeLimit: 85,
    },
    {
      id: 'amylase-chef',
      name: 'Amylase',
      subtitle: 'Starch Enzyme',
      dnaCodons: ['TAC', 'TTT', 'CGG', 'AGC', 'ATC'], // AUG - AAA (Lys) - GCC (Ala) - UCG (Ser) - UAG
      rewardAtp: 80,
      rewardScore: 390,
      timeLimit: 85,
    },
    {
      id: 'vip-adrenaline',
      name: 'VIP Dopamine-E',
      subtitle: '★ VIP RUSH ORDER',
      dnaCodons: ['TAC', 'GCT', 'TTA', 'CCG', 'ACT'], // AUG - CGA (Arg) - AAU (Asn) - GGC (Gly) - UGA
      rewardAtp: 110,
      rewardScore: 520,
      timeLimit: 75,
      isVip: true,
    },
  ],
  // Shift 3: End-of-Shift Rush (Mutant mRNA, Giant Collagen, High-Stakes VIP)
  [
    {
      id: 'mutant-lactase',
      name: 'Lactase (Mutant)',
      subtitle: '⚠ Corrupted mRNA!',
      dnaCodons: ['TAC', 'CTC', 'GGC', 'TTT', 'ATT'], // AUG - GAG (Glu) - CCG (Pro) - AAA (Lys) - UAA
      rewardAtp: 95,
      rewardScore: 460,
      timeLimit: 85,
      mutantIndex: 2,
    },
    {
      id: 'giant-collagen',
      name: 'Collagen Triple-X',
      subtitle: 'Giant Structural Chain',
      dnaCodons: ['TAC', 'CCA', 'GGA', 'CCG', 'GGA', 'ACT'], // AUG - GGU (Gly) - CCU (Pro) - GGC (Gly) - CCU (Pro) - UGA
      rewardAtp: 120,
      rewardScore: 600,
      timeLimit: 95,
      isCollagen: true,
    },
    {
      id: 'vip-antibody',
      name: 'VIP Antibody-IgG',
      subtitle: '★ VIP + MUTANT SURGE',
      dnaCodons: ['TAC', 'ACA', 'GCA', 'CTG', 'ATT'], // AUG - UGU (Cys) - CGU (Arg) - GAC (Asp) - UAA
      rewardAtp: 140,
      rewardScore: 700,
      timeLimit: 80,
      isVip: true,
      mutantIndex: 1,
    },
  ],
];

const PROCEDURAL_DNA_POOL = [
  'CGA', 'ACA', 'CCG', 'GGA', 'CAC', 'GTA', 'TGA', 'TTT', 'AGC', 'GCT', 'TTA', 'CTC', 'CTG', 'ATA', 'ACC',
];
const STOP_DNA_POOL = ['ATT', 'ATC', 'ACT'];
const ENDLESS_NAMES = [
  ['Insulin-Pro', 'VIP Hormone Batch'],
  ['Hemoglobin-α', 'High-Flow O2 Carrier'],
  ['Collagen-Max', 'Giant Helix Chain'],
  ['Catalase-Z', 'Peroxide Buster'],
  ['Myosin-Motor', 'Muscle Fiber Engine'],
];

export function getRecipesForShift(shift: number): ProteinRecipe[] {
  if (shift <= SHIFT_RECIPES.length) {
    return SHIFT_RECIPES[shift - 1].map((r) => ({ ...r, dnaCodons: [...r.dnaCodons] }));
  }
  // Procedural Shift 4+
  const count = 3 + Math.min(2, Math.floor((shift - 3) / 2));
  const list: ProteinRecipe[] = [];
  for (let i = 0; i < count; i++) {
    const [name, subtitle] = ENDLESS_NAMES[(shift + i) % ENDLESS_NAMES.length];
    const bodyLen = i === 1 ? 4 : 3;
    const codons = ['TAC'];
    for (let k = 0; k < bodyLen; k++) {
      codons.push(PROCEDURAL_DNA_POOL[(shift * 7 + i * 3 + k * 5) % PROCEDURAL_DNA_POOL.length]);
    }
    codons.push(STOP_DNA_POOL[(shift + i) % STOP_DNA_POOL.length]);
    const isVip = i === count - 1;
    const isMutant = i === 0 || isVip;
    list.push({
      id: `shift-${shift}-${i}`,
      name: isVip ? `VIP ${name}` : name,
      subtitle: isVip ? '★ VIP RUSH ORDER' : subtitle,
      dnaCodons: codons,
      rewardAtp: 90 + shift * 15 + (isVip ? 35 : 0),
      rewardScore: 450 + shift * 80 + (isVip ? 200 : 0),
      timeLimit: Math.max(60, 88 - shift * 3),
      isVip,
      isCollagen: bodyLen >= 4,
      mutantIndex: isMutant ? 1 + (i % Math.max(1, bodyLen - 1)) : undefined,
    });
  }
  return list;
}
