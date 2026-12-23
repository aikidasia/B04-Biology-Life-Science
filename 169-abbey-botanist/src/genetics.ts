import type {
  CrossMode,
  PlantGenotype,
  PlantInstance,
  PunnettCell,
  PunnettResult,
} from './types';

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function normalizeAllelePair(a: string, b: string): string {
  // Uppercase (dominant) allele always comes first
  const aUpper = a === a.toUpperCase();
  const bUpper = b === b.toUpperCase();
  if (aUpper && !bUpper) return a + b;
  if (!aUpper && bUpper) return b + a;
  return a + b;
}

export function getPhenotypeLabel(g: PlantGenotype): string {
  if (g.species === 'pea') {
    const color = g.color.includes('A') ? 'Purple' : 'White';
    const height = g.height.includes('T') ? 'Tall' : 'Dwarf';
    return `${height} ${color} Pea`;
  }
  const snapColor =
    g.color === 'RR' ? 'Crimson' : g.color === 'Rr' ? 'Striped' : 'Ivory';
  return `${snapColor} Snapdragon`;
}

export function getShortPhenotype(g: PlantGenotype, mode: CrossMode): string {
  if (g.species === 'pea') {
    if (mode === 'color') return g.color.includes('A') ? 'Purple' : 'White';
    if (mode === 'height') return g.height.includes('T') ? 'Tall' : 'Dwarf';
    const c = g.color.includes('A') ? 'Purple' : 'White';
    const h = g.height.includes('T') ? 'Tall' : 'Dwarf';
    return `${h} ${c}`;
  }
  return g.color === 'RR' ? 'Crimson' : g.color === 'Rr' ? 'Striped' : 'Ivory';
}

export function getSpriteKey(g: PlantGenotype): string {
  if (g.species === 'pea') {
    const isPurple = g.color.includes('A');
    const isTall = g.height.includes('T');
    if (isTall && isPurple) return 'pea_purple';
    if (isTall && !isPurple) return 'pea_white';
    if (!isTall && isPurple) return 'pea_dwarf_purple';
    return 'pea_dwarf_white';
  }
  if (g.color === 'RR') return 'snapdragon_crimson';
  if (g.color === 'Rr') return 'snapdragon_striped';
  return 'snapdragon_ivory';
}

export function getDisplayGenotype(g: PlantGenotype, mode?: CrossMode): string {
  const heightStr = g.mysteryHeight ? 'T?' : g.height;
  if (mode === 'color') return g.color;
  if (mode === 'height') return heightStr;
  if (g.species === 'snapdragon') return g.color;
  return `${g.color}${heightStr}`;
}

export function getSeedDotColor(g: PlantGenotype): string {
  if (g.species === 'pea') {
    return g.color.includes('A') ? '#8c56b8' : '#f4f0e4';
  }
  if (g.color === 'RR') return '#b52a37';
  if (g.color === 'Rr') return '#e59a32';
  return '#f5ebd6';
}

export function getGametes(g: PlantGenotype, mode: CrossMode): string[] {
  if (mode === 'color') {
    return [g.color[0], g.color[1]];
  }
  if (mode === 'height') {
    return [g.height[0], g.height[1]];
  }
  // Dihybrid: 4 gametes (e.g. AT, At, aT, at)
  const c0 = g.color[0];
  const c1 = g.color[1];
  const h0 = g.height[0];
  const h1 = g.height[1];
  return [c0 + h0, c0 + h1, c1 + h0, c1 + h1];
}

export function chooseDefaultCrossMode(
  a: PlantGenotype,
  b: PlantGenotype,
  preferredMode?: CrossMode
): CrossMode {
  if (a.species === 'snapdragon') return 'color';
  // Always prioritize height test-cross when a mystery tall plant is crossed with a dwarf tester
  if (a.mysteryHeight || b.mysteryHeight) return 'height';
  if (preferredMode) return preferredMode;
  if ((a.height === 'tt' && b.height.includes('T')) || (b.height === 'tt' && a.height.includes('T'))) {
    return 'height';
  }
  if (a.color === 'Aa' && a.height === 'Tt' && b.color === 'Aa' && b.height === 'Tt') {
    return 'dihybrid';
  }
  return 'color';
}

export function buildPunnettSquare(
  parentAPlot: number,
  parentBPlot: number,
  parentA: PlantInstance,
  parentB: PlantInstance,
  mode: CrossMode
): PunnettResult {
  const gA = parentA.genotype;
  const gB = parentB.genotype;
  const gametesTop = getGametes(gA, mode);
  const gametesLeft = getGametes(gB, mode);

  const isTestCross =
    gA.species === 'pea' &&
    mode === 'height' &&
    ((Boolean(gA.mysteryHeight) && gB.height === 'tt') ||
      (Boolean(gB.mysteryHeight) && gA.height === 'tt'));

  const revealedGenotype = isTestCross
    ? gA.mysteryHeight
      ? gA.height
      : gB.height
    : undefined;

  const cells: PunnettCell[] = [];
  const phenotypeCounts: Record<string, number> = {};

  for (let r = 0; r < gametesLeft.length; r++) {
    for (let c = 0; c < gametesTop.length; c++) {
      const gRow = gametesLeft[r];
      const gCol = gametesTop[c];

      let childColor = gA.color;
      let childHeight = gA.height;

      if (mode === 'color') {
        childColor = normalizeAllelePair(gRow, gCol);
        // Inherit height randomly/deterministically from parents' first alleles
        childHeight = normalizeAllelePair(gA.height[r % 2], gB.height[c % 2]);
      } else if (mode === 'height') {
        childHeight = normalizeAllelePair(gRow, gCol);
        childColor = normalizeAllelePair(gA.color[r % 2], gB.color[c % 2]);
      } else {
        // dihybrid
        childColor = normalizeAllelePair(gRow[0], gCol[0]);
        childHeight = normalizeAllelePair(gRow[1], gCol[1]);
      }

      const childGenotype: PlantGenotype = {
        species: gA.species,
        color: childColor,
        height: childHeight,
        mysteryHeight: false,
      };

      const pheno = getShortPhenotype(childGenotype, mode);
      phenotypeCounts[pheno] = (phenotypeCounts[pheno] ?? 0) + 1;

      const isRecessiveReveal =
        (mode === 'color' && childColor === 'aa' && gA.color === 'Aa' && gB.color === 'Aa') ||
        (mode === 'color' && childColor === 'rr' && gA.color === 'Rr' && gB.color === 'Rr') ||
        (mode === 'height' && childHeight === 'tt') ||
        (mode === 'dihybrid' && childColor === 'aa' && childHeight === 'tt');

      cells.push({
        row: r,
        col: c,
        gameteRow: gRow,
        gameteCol: gCol,
        genotype: childGenotype,
        displayGenotype: getDisplayGenotype(childGenotype, mode),
        phenotypeLabel: pheno,
        spriteKey: getSpriteKey(childGenotype),
        isRecessiveReveal,
        filled: false,
      });
    }
  }

  // Sort phenotype counts descending for canonical Mendelian ratio (3:1, 1:1, 9:3:3:1)
  // Exception: for Snapdragon incomplete dominance with all 3 phenotypes, use 1:2:1 order (Crimson:Striped:Ivory)
  let orderedCounts: number[];
  if (
    gA.species === 'snapdragon' &&
    phenotypeCounts['Crimson'] &&
    phenotypeCounts['Striped'] &&
    phenotypeCounts['Ivory']
  ) {
    orderedCounts = [
      phenotypeCounts['Crimson'],
      phenotypeCounts['Striped'],
      phenotypeCounts['Ivory'],
    ];
  } else {
    orderedCounts = Object.values(phenotypeCounts).sort((x, y) => y - x);
  }

  let divisor = orderedCounts[0] ?? 1;
  for (let i = 1; i < orderedCounts.length; i++) {
    divisor = gcd(divisor, orderedCounts[i]);
  }
  const simplified = orderedCounts.map((n) => Math.round(n / divisor));
  const ratioString = simplified.length === 1 ? '1:0' : simplified.join(':');

  return {
    species: gA.species,
    mode,
    parentAPlot,
    parentBPlot,
    parentA,
    parentB,
    gametesTop,
    gametesLeft,
    cells,
    ratioString,
    phenotypeCounts,
    isTestCross,
    revealedGenotype,
  };
}

export function getDiscoveredTag(g: PlantGenotype): string {
  if (g.species === 'pea') {
    const cDesc =
      g.color === 'AA'
        ? 'AA (True-Breeding Purple Pea)'
        : g.color === 'Aa'
          ? 'Aa (Purple Pea Carrier)'
          : 'aa (Recessive White Pea)';
    const hDesc = g.height === 'tt' ? 'tt (Dwarf Pea)' : g.height === 'Tt' ? 'Tt (Tall Carrier)' : 'TT (Pure Tall)';
    return `${cDesc} • ${hDesc}`;
  }
  if (g.color === 'RR') return 'RR (Crimson Snapdragon)';
  if (g.color === 'Rr') return 'Rr (Striped Snapdragon)';
  return 'rr (Ivory Snapdragon)';
}
