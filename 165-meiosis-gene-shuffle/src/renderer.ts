import Phaser from 'phaser';
import type { AlleleOrigin, Chromatid, DuplicatedChromosome } from './types';

export const PALETTE = {
  bg: 0x070b1e,
  panelBg: 0x0b1332,
  panelBorder: 0x24568a,
  maternal: 0x22f0ff,
  maternalDark: 0x0b6b88,
  paternal: 0xff3b9a,
  paternalDark: 0x87154d,
  mutation: 0xe4ff3d,
  mutationDark: 0x7e8a10,
  spindle: 0xffd166,
  emerald: 0x28f5a8,
  danger: 0xff465a,
  amber: 0xffb830,
  textLight: '#E8F7FF',
  textMuted: '#88B4D6',
  textCyan: '#3CF4FF',
  textMagenta: '#FF6BB8',
  textGold: '#FFE066',
};

export function alleleColor(origin: AlleleOrigin): number {
  if (origin === 'maternal') return PALETTE.maternal;
  if (origin === 'paternal') return PALETTE.paternal;
  return PALETTE.mutation;
}

export function alleleDarkColor(origin: AlleleOrigin): number {
  if (origin === 'maternal') return PALETTE.maternalDark;
  if (origin === 'paternal') return PALETTE.paternalDark;
  return PALETTE.mutationDark;
}

/**
 * Draws a luminous fluorescence cell membrane (double-ring with subtle inner glow).
 */
export function drawCellMembrane(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  borderColor = 0x2a7fff,
  alpha = 0.9,
  fillColor = 0x0c163a
): void {
  // Outer soft halo
  g.lineStyle(10, borderColor, 0.08 * alpha);
  g.strokeEllipse(cx, cy, rx * 2 + 12, ry * 2 + 12);

  // Inner cytoplasmic tint
  g.fillStyle(fillColor, 0.42 * alpha);
  g.fillEllipse(cx, cy, rx * 2, ry * 2);

  // Outer lipid bilayer ring
  g.lineStyle(2.5, borderColor, 0.72 * alpha);
  g.strokeEllipse(cx, cy, rx * 2, ry * 2);

  // Inner membrane highlight
  g.lineStyle(1, 0x7ce8ff, 0.25 * alpha);
  g.strokeEllipse(cx, cy, rx * 2 - 8, ry * 2 - 8);
}

/**
 * Draws a single chromatid vertically centered at (cx, cy) with 4 glowing allele bands.
 */
export function drawSingleChromatid(
  g: Phaser.GameObjects.Graphics,
  chromatid: Chromatid,
  cx: number,
  cy: number,
  width: number,
  height: number,
  angleRad = 0,
  highlightLocus = -1
): { locusPoints: Array<{ x: number; y: number }> } {
  const halfH = height / 2;
  const bandGap = Math.max(2, height * 0.04);
  const centromereGap = Math.max(4, height * 0.08);
  const usableH = height - bandGap * 2 - centromereGap;
  const bandH = usableH / 4;
  const radius = Math.max(3, width * 0.44);

  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const rot = (lx: number, ly: number) => ({
    x: cx + lx * cos - ly * sin,
    y: cy + lx * sin + ly * cos,
  });

  // Compute vertical center of each of the 4 bands
  const bandYCenters = [
    -halfH + bandH * 0.5,
    -centromereGap * 0.5 - bandH * 0.5,
    centromereGap * 0.5 + bandH * 0.5,
    halfH - bandH * 0.5,
  ];

  const locusPoints: Array<{ x: number; y: number }> = [];

  // Spine connector through centromere
  const pTop = rot(0, -halfH + bandH * 0.5);
  const pBot = rot(0, halfH - bandH * 0.5);
  g.lineStyle(Math.max(2, width * 0.35), 0x1b2b59, 0.9);
  g.beginPath();
  g.moveTo(pTop.x, pTop.y);
  g.lineTo(pBot.x, pBot.y);
  g.strokePath();

  // Draw each allele band as a glowing capsule (oriented along angleRad)
  for (let i = 0; i < 4; i++) {
    const allele = chromatid.alleles[i];
    const col = alleleColor(allele.origin);
    const dark = alleleDarkColor(allele.origin);
    const localY = bandYCenters[i];
    const pt = rot(0, localY);
    locusPoints.push(pt);

    const isHot = i === highlightLocus;
    const w = width * (isHot ? 1.18 : 1.0);
    const h = bandH;

    if (Math.abs(angleRad) < 0.02) {
      // Fast axis-aligned rounded rect with fluorescent halo
      g.fillStyle(col, isHot ? 0.36 : 0.18);
      g.fillRoundedRect(pt.x - w * 0.8, pt.y - h * 0.58, w * 1.6, h * 1.16, radius + 3);

      g.fillStyle(dark, 0.95);
      g.fillRoundedRect(pt.x - w / 2, pt.y - h / 2, w, h, radius);

      g.fillStyle(col, 0.96);
      g.fillRoundedRect(pt.x - w * 0.38, pt.y - h * 0.42, w * 0.76, h * 0.84, Math.max(2, radius * 0.7));

      // Bright fluorescence core highlight
      g.fillStyle(0xffffff, isHot ? 0.85 : 0.45);
      g.fillRoundedRect(pt.x - w * 0.14, pt.y - h * 0.34, w * 0.28, h * 0.68, Math.max(1, radius * 0.35));

      if (allele.mutated) {
        g.lineStyle(1.8, 0xffffff, 0.9);
        g.strokeRoundedRect(pt.x - w * 0.56, pt.y - h * 0.52, w * 1.12, h * 1.04, radius + 1);
      }
    } else {
      // Angled capsule approximated as thick round-capped stroke
      const segA = rot(0, localY - h * 0.35);
      const segB = rot(0, localY + h * 0.35);
      g.lineStyle(w * 1.5, col, isHot ? 0.34 : 0.16);
      g.beginPath();
      g.moveTo(segA.x, segA.y);
      g.lineTo(segB.x, segB.y);
      g.strokePath();

      g.lineStyle(w, col, 0.95);
      g.beginPath();
      g.moveTo(segA.x, segA.y);
      g.lineTo(segB.x, segB.y);
      g.strokePath();

      g.lineStyle(w * 0.35, 0xffffff, 0.5);
      g.beginPath();
      g.moveTo(segA.x, segA.y);
      g.lineTo(segB.x, segB.y);
      g.strokePath();
    }
  }

  // Centromere pinch bead
  g.fillStyle(0xffffff, 0.92);
  g.fillCircle(cx, cy, Math.max(2.5, width * 0.32));
  g.lineStyle(1.5, 0xffe066, 0.85);
  g.strokeCircle(cx, cy, Math.max(3.5, width * 0.44));

  return { locusPoints };
}

/**
 * Draws a duplicated chromosome (2 sister chromatids joined at a glowing centromere).
 * When `synapsisSpread` is small, chromatids stay tight; when larger, they flare slightly like an X.
 */
export function drawDuplicatedChromosome(
  g: Phaser.GameObjects.Graphics,
  chrom: DuplicatedChromosome,
  cx: number,
  cy: number,
  chromatidW: number,
  chromatidH: number,
  sisterGap: number,
  highlightLocus = -1,
  horizontal = false
): {
  leftLoci: Array<{ x: number; y: number }>;
  rightLoci: Array<{ x: number; y: number }>;
} {
  if (!horizontal) {
    const leftRes = drawSingleChromatid(
      g,
      chrom.chromatids[0],
      cx - sisterGap * 0.5,
      cy,
      chromatidW,
      chromatidH,
      0,
      highlightLocus
    );
    const rightRes = drawSingleChromatid(
      g,
      chrom.chromatids[1],
      cx + sisterGap * 0.5,
      cy,
      chromatidW,
      chromatidH,
      0,
      highlightLocus
    );

    // Centromere bridge joining the two sister chromatids
    g.lineStyle(Math.max(3, chromatidW * 0.42), 0xffe066, 0.85);
    g.beginPath();
    g.moveTo(cx - sisterGap * 0.5, cy);
    g.lineTo(cx + sisterGap * 0.5, cy);
    g.strokePath();

    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(cx, cy, Math.max(3.5, chromatidW * 0.38));

    return {
      leftLoci: leftRes.locusPoints,
      rightLoci: rightRes.locusPoints,
    };
  } else {
    // Horizontal orientation for Meiosis II (sister chromatids stacked top & bottom so they split vertically)
    const topRes = drawSingleChromatid(
      g,
      chrom.chromatids[0],
      cx,
      cy - sisterGap * 0.5,
      chromatidW,
      chromatidH,
      Math.PI / 2,
      highlightLocus
    );
    const botRes = drawSingleChromatid(
      g,
      chrom.chromatids[1],
      cx,
      cy + sisterGap * 0.5,
      chromatidW,
      chromatidH,
      Math.PI / 2,
      highlightLocus
    );

    g.lineStyle(Math.max(3, chromatidW * 0.42), 0xffe066, 0.85);
    g.beginPath();
    g.moveTo(cx, cy - sisterGap * 0.5);
    g.lineTo(cx, cy + sisterGap * 0.5);
    g.strokePath();

    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(cx, cy, Math.max(3.5, chromatidW * 0.38));

    return {
      leftLoci: topRes.locusPoints,
      rightLoci: botRes.locusPoints,
    };
  }
}

/**
 * Draws a glowing curved spindle fiber from a centrosome pole to a kinetochore point.
 */
export function drawSpindleFiber(
  g: Phaser.GameObjects.Graphics,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = PALETTE.spindle,
  alpha = 0.55
): void {
  g.lineStyle(4, color, alpha * 0.2);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.strokePath();

  g.lineStyle(1.4, color, alpha);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.strokePath();
}

/**
 * Draws a dashed glowing metaphase plate line.
 */
export function drawDashedLine(
  g: Phaser.GameObjects.Graphics,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: number,
  alpha: number,
  dashLen = 10,
  gapLen = 8
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return;
  const ux = dx / dist;
  const uy = dy / dist;

  g.lineStyle(2, color, alpha);
  let d = 0;
  while (d < dist) {
    const end = Math.min(dist, d + dashLen);
    g.beginPath();
    g.moveTo(x1 + ux * d, y1 + uy * d);
    g.lineTo(x1 + ux * end, y1 + uy * end);
    g.strokePath();
    d += dashLen + gapLen;
  }
}
