import Phaser from 'phaser';
import { ENZYME_SPECS, PH_MAX, PH_MIN, TEMP_MAX, TEMP_MIN, computeEnzymeKinetics } from './config';
import { EnzymeShape, MoleculeData, SlotData } from './types';

/**
 * Draw a clean geometric shape centered at (cx, cy) with radius r.
 */
export function drawShapePath(
  g: Phaser.GameObjects.Graphics,
  shape: EnzymeShape,
  cx: number,
  cy: number,
  r: number,
  rotation = 0,
): void {
  if (shape === 'circle') {
    g.fillCircle(cx, cy, r);
    return;
  }

  const pts: { x: number; y: number }[] = [];
  if (shape === 'triangle') {
    // Pointing right so it plugs cleanly into left-facing enzyme pocket
    for (let i = 0; i < 3; i++) {
      const a = rotation + (i * Math.PI * 2) / 3;
      pts.push({ x: cx + Math.cos(a) * r * 1.12, y: cy + Math.sin(a) * r * 1.12 });
    }
  } else if (shape === 'square') {
    const half = r * 0.88;
    const corners = [
      { x: -half, y: -half },
      { x: half, y: -half },
      { x: half, y: half },
      { x: -half, y: half },
    ];
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    for (const c of corners) {
      pts.push({ x: cx + c.x * cos - c.y * sin, y: cy + c.x * sin + c.y * cos });
    }
  } else {
    // 5-point star
    const spikes = 5;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? r * 1.15 : r * 0.52;
      const a = rotation + (i * Math.PI) / spikes;
      pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
    }
  }

  g.beginPath();
  g.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    g.lineTo(pts[i].x, pts[i].y);
  }
  g.closePath();
  g.fillPath();
}

export function strokeShapePath(
  g: Phaser.GameObjects.Graphics,
  shape: EnzymeShape,
  cx: number,
  cy: number,
  r: number,
  rotation = 0,
): void {
  if (shape === 'circle') {
    g.strokeCircle(cx, cy, r);
    return;
  }

  const pts: { x: number; y: number }[] = [];
  if (shape === 'triangle') {
    for (let i = 0; i < 3; i++) {
      const a = rotation + (i * Math.PI * 2) / 3;
      pts.push({ x: cx + Math.cos(a) * r * 1.12, y: cy + Math.sin(a) * r * 1.12 });
    }
  } else if (shape === 'square') {
    const half = r * 0.88;
    const corners = [
      { x: -half, y: -half },
      { x: half, y: -half },
      { x: half, y: half },
      { x: -half, y: half },
    ];
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    for (const c of corners) {
      pts.push({ x: cx + c.x * cos - c.y * sin, y: cy + c.x * sin + c.y * cos });
    }
  } else {
    const spikes = 5;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? r * 1.15 : r * 0.52;
      const a = rotation + (i * Math.PI) / spikes;
      pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
    }
  }

  g.beginPath();
  g.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    g.lineTo(pts[i].x, pts[i].y);
  }
  g.closePath();
  g.strokePath();
}

/**
 * Draw a puzzle-piece protein enzyme with active-site pocket on the left side,
 * heat-stress wobble, pulsing danger ring, sweating drops, and expressive face.
 */
export function drawEnzymePocket(
  g: Phaser.GameObjects.Graphics,
  slot: SlotData,
  radius: number,
  time: number,
): void {
  if (!slot.shape || slot.status !== 'active') return;
  const spec = ENZYME_SPECS[slot.shape];

  // Wobble under thermal/pH stress
  const stress = slot.stress;
  const wobbleAmp = stress > 0.12 ? stress * 3.8 : 0;
  const wx = Math.sin(time * 24 + slot.wobblePhase) * wobbleAmp;
  const wy = Math.cos(time * 19 + slot.wobblePhase * 1.3) * wobbleAmp * 0.7;
  const pulse = 1 + slot.catalyzeFlash * 0.16 + (stress > 0.25 ? Math.sin(time * 18 + slot.id) * stress * 0.06 : 0);

  const cx = slot.x + wx;
  const cy = slot.y + wy;
  const r = radius * pulse;

  // Soft drop shadow
  g.fillStyle(0x041821, 0.45);
  g.fillCircle(cx + 2, cy + 4, r * 1.02);

  // Catalysis glow halo
  if (slot.catalyzeFlash > 0.05) {
    g.fillStyle(0xfef08a, slot.catalyzeFlash * 0.42);
    g.fillCircle(cx, cy, r * (1.22 + (1 - slot.catalyzeFlash) * 0.25));
  }

  // Pulsing red danger ring when stressed
  if (stress > 0.2) {
    const dangerPulse = 0.55 + 0.45 * Math.sin(time * (8 + stress * 14));
    g.lineStyle(3.5 + stress * 2.5, 0xef4444, Math.min(1, stress * 1.15) * dangerPulse);
    g.strokeCircle(cx, cy, r * 1.18);
  }

  // Main glossy protein body (blends toward hot red if heavily stressed)
  const bodyColor = stress > 0.55 && Math.sin(time * 16) > 0 ? 0xf97316 : spec.color;
  g.fillStyle(bodyColor, 1);
  g.fillCircle(cx, cy, r);

  // Top-right glossy cel-shaded highlight
  g.fillStyle(spec.lightColor, 0.42);
  g.fillEllipse(cx + r * 0.18, cy - r * 0.34, r * 0.85, r * 0.42);

  // Crisp dark outer border
  g.lineStyle(3, 0x072430, 0.95);
  g.strokeCircle(cx, cy, r);

  // Active-site puzzle pocket notch carved into the LEFT side
  const pocketX = cx - r * 0.56;
  const pocketY = cy;
  const pocketR = r * 0.44;

  // Dark recessed pocket interior
  g.fillStyle(0x072633, 0.96);
  drawShapePath(g, slot.shape, pocketX, pocketY, pocketR, 0);

  // Bright inner pocket rim so the lock-and-key shape reads instantly
  g.lineStyle(2.4, spec.lightColor, 0.95);
  strokeShapePath(g, slot.shape, pocketX, pocketY, pocketR, 0);

  // Expressive face on the right lobe of the enzyme
  const faceX = cx + r * 0.28;
  const faceY = cy - r * 0.02;
  const eyeSpread = r * 0.2;
  const eyeR = Math.max(2.3, r * 0.085);

  if (slot.catalyzeFlash > 0.15) {
    // Happy curved ^ ^ eyes
    g.lineStyle(2.4, 0x072430, 1);
    for (const dir of [-1, 1]) {
      const ex = faceX + dir * eyeSpread;
      g.beginPath();
      g.arc(ex, faceY - r * 0.05, eyeR * 1.2, Math.PI * 1.15, Math.PI * 1.85, false);
      g.strokePath();
    }
    // Big cheerful smile
    g.beginPath();
    g.arc(faceX, faceY + r * 0.1, r * 0.16, 0.15, Math.PI - 0.15, false);
    g.strokePath();
  } else if (slot.clogged) {
    // Annoyed/dizzy eyes when inhibitor clogs active site
    g.lineStyle(2.3, 0x072430, 1);
    for (const dir of [-1, 1]) {
      const ex = faceX + dir * eyeSpread;
      g.moveTo(ex - eyeR, faceY - r * 0.1 - eyeR * 0.5);
      g.lineTo(ex + eyeR, faceY - r * 0.1 + eyeR * 0.5);
      g.moveTo(ex + eyeR, faceY - r * 0.1 - eyeR * 0.5);
      g.lineTo(ex - eyeR, faceY - r * 0.1 + eyeR * 0.5);
    }
    g.strokePath();
    // Frown
    g.beginPath();
    g.arc(faceX, faceY + r * 0.28, r * 0.13, Math.PI * 1.2, Math.PI * 1.8, false);
    g.strokePath();
  } else if (stress > 0.25) {
    // Anxious wide eyes + worried brows + wavy mouth
    for (const dir of [-1, 1]) {
      const ex = faceX + dir * eyeSpread;
      g.fillStyle(0xffffff, 1);
      g.fillCircle(ex, faceY - r * 0.08, eyeR * 1.45);
      g.fillStyle(0x072430, 1);
      g.fillCircle(ex + Math.sin(time * 22) * 1.2, faceY - r * 0.08, eyeR * 0.72);
      // Worried angled brow
      g.lineStyle(2, 0x072430, 1);
      g.beginPath();
      g.moveTo(ex - eyeR * 1.1, faceY - r * 0.24 - dir * 2.5);
      g.lineTo(ex + eyeR * 1.1, faceY - r * 0.24 + dir * 2.5);
      g.strokePath();
    }
    // Wavy anxious mouth
    g.lineStyle(2.2, 0x072430, 1);
    g.beginPath();
    const my = faceY + r * 0.18;
    g.moveTo(faceX - r * 0.16, my);
    g.lineTo(faceX - r * 0.05, my - 3);
    g.lineTo(faceX + r * 0.05, my + 3);
    g.lineTo(faceX + r * 0.16, my - 1);
    g.strokePath();

    // Sweating drop icon near top-right forehead
    const dropBob = (time * 3.5 + slot.id) % 1;
    const sx = cx + r * 0.64;
    const sy = cy - r * 0.56 + dropBob * 10;
    const sAlpha = 1 - dropBob * 0.7;
    g.fillStyle(0x38bdf8, sAlpha);
    g.fillCircle(sx, sy + 3, 4.2);
    g.fillTriangle(sx - 4, sy + 2, sx + 4, sy + 2, sx, sy - 6);
    g.fillStyle(0xe0f2fe, sAlpha);
    g.fillCircle(sx - 1.2, sy + 2, 1.3);
  } else {
    // Cheerful focused eyes
    for (const dir of [-1, 1]) {
      const ex = faceX + dir * eyeSpread;
      g.fillStyle(0x072430, 1);
      g.fillCircle(ex, faceY - r * 0.08, eyeR);
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(ex - eyeR * 0.3, faceY - r * 0.08 - eyeR * 0.3, eyeR * 0.36);
    }
    // Gentle smile
    g.lineStyle(2.2, 0x072430, 1);
    g.beginPath();
    g.arc(faceX, faceY + r * 0.06, r * 0.13, 0.25, Math.PI - 0.25, false);
    g.strokePath();
  }

  // Stress meter arc around bottom of enzyme if stressed
  if (stress > 0.06) {
    const startA = Math.PI * 0.18;
    const endA = Math.PI * 0.82;
    g.lineStyle(4, 0x071d26, 0.75);
    g.beginPath();
    g.arc(cx, cy, r + 6, startA, endA, false);
    g.strokePath();

    const fillColor = stress > 0.65 ? 0xef4444 : 0xf59e0b;
    g.lineStyle(4, fillColor, 1);
    g.beginPath();
    g.arc(cx, cy, r + 6, startA, startA + (endA - startA) * Math.min(1, stress), false);
    g.strokePath();
  }
}

/**
 * Draw a substrate, mutating substrate, or catalyzed product molecule.
 */
export function drawMolecule(
  g: Phaser.GameObjects.Graphics,
  mol: MoleculeData,
  baseRadius: number,
  time: number,
): void {
  const r = baseRadius * mol.scale;
  const x = mol.x;
  const y = mol.y;

  if (mol.kind === 'product') {
    // Twin cleaved golden-emerald product spheres with sparkle bond
    const angle = time * 2.5 + mol.phase;
    const dx = Math.cos(angle) * r * 0.42;
    const dy = Math.sin(angle) * r * 0.42;

    g.fillStyle(0x6ee7b7, 0.28 * mol.alpha);
    g.fillCircle(x, y, r * 1.25);

    g.lineStyle(3.5, 0xfef08a, mol.alpha);
    g.beginPath();
    g.moveTo(x - dx, y - dy);
    g.lineTo(x + dx, y + dy);
    g.strokePath();

    g.fillStyle(0x10b981, mol.alpha);
    g.fillCircle(x - dx, y - dy, r * 0.52);
    g.fillStyle(0xfbbf24, mol.alpha);
    g.fillCircle(x + dx, y + dy, r * 0.52);

    g.lineStyle(2, 0x064e3b, mol.alpha);
    g.strokeCircle(x - dx, y - dy, r * 0.52);
    g.strokeCircle(x + dx, y + dy, r * 0.52);

    g.fillStyle(0xffffff, 0.8 * mol.alpha);
    g.fillCircle(x - dx - 2.5, y - dy - 2.5, r * 0.16);
    g.fillCircle(x + dx - 2.5, y + dy - 2.5, r * 0.16);
    return;
  }

  const spec = ENZYME_SPECS[mol.shape];

  // Mutating substrate pulsing aura & countdown arc
  if (mol.kind === 'mutating') {
    const prog = Math.max(0, Math.min(1, mol.mutateTimer / Math.max(0.1, mol.mutateDuration)));
    const pulse = 1.26 + Math.sin(time * 12 + mol.phase) * 0.1;
    const nextSpec = ENZYME_SPECS[mol.nextShape];

    g.fillStyle(nextSpec.color, 0.26 * mol.alpha);
    g.fillCircle(x, y, r * pulse);

    // Countdown arc showing imminent mutation
    g.lineStyle(3, 0xfef08a, 0.95 * mol.alpha);
    g.beginPath();
    g.arc(x, y, r * 1.25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog, false);
    g.strokePath();

    // Mini next-shape indicator badge above molecule
    g.fillStyle(0x062430, 0.92 * mol.alpha);
    g.fillCircle(x + r * 0.9, y - r * 0.9, r * 0.45);
    g.fillStyle(nextSpec.color, mol.alpha);
    drawShapePath(g, mol.nextShape, x + r * 0.9, y - r * 0.9, r * 0.28, 0);
  }

  // Soft outer glow
  g.fillStyle(spec.lightColor, 0.22 * mol.alpha);
  g.fillCircle(x, y, r * 1.15);

  // Main substrate shape
  g.fillStyle(spec.color, mol.alpha);
  drawShapePath(g, mol.shape, x, y, r, 0);

  // Inner gloss highlight
  g.fillStyle(0xffffff, 0.38 * mol.alpha);
  drawShapePath(g, mol.shape, x - r * 0.12, y - r * 0.14, r * 0.48, 0);

  // Crisp outline
  g.lineStyle(2.5, 0x06202b, 0.95 * mol.alpha);
  strokeShapePath(g, mol.shape, x, y, r, 0);
}

/**
 * Draw a mini enzyme icon for palette buttons.
 */
export function drawEnzymeIcon(
  g: Phaser.GameObjects.Graphics,
  shape: EnzymeShape,
  cx: number,
  cy: number,
  r: number,
  unlocked: boolean,
): void {
  const spec = ENZYME_SPECS[shape];
  const alpha = unlocked ? 1 : 0.35;

  g.fillStyle(spec.color, alpha);
  g.fillCircle(cx, cy, r);
  g.lineStyle(2.2, 0x072430, alpha);
  g.strokeCircle(cx, cy, r);

  // Carved active-site pocket on left
  g.fillStyle(0x072633, alpha);
  drawShapePath(g, shape, cx - r * 0.52, cy, r * 0.44, 0);
  g.lineStyle(1.6, spec.lightColor, alpha);
  strokeShapePath(g, shape, cx - r * 0.52, cy, r * 0.44, 0);

  // Cute tiny eye
  g.fillStyle(0x072430, alpha);
  g.fillCircle(cx + r * 0.28, cy - r * 0.12, Math.max(1.8, r * 0.1));
}

/**
 * Draw the real-time Reaction Rate & Activation Energy (Ea) oscilloscope curves.
 */
export function drawLiveRateCurves(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  temp: number,
  ph: number,
  activeShape: EnzymeShape,
  avgRate: number,
  cloggedCount: number,
): void {
  // Split into two crisp sub-graphs side by side:
  // Left: Reaction Rate vs Temp/pH curve; Right: Activation Energy (Ea) barrier curve
  const pad = 8;
  const gap = 8;
  const gw = (w - pad * 2 - gap) / 2;
  const gh = h - 28;
  const gy = y + 22;

  // --- LEFT GRAPH: Rate vs Temperature & pH ---
  const gx1 = x + pad;
  g.fillStyle(0x051a24, 0.85);
  g.fillRoundedRect(gx1, gy, gw, gh, 6);
  g.lineStyle(1, 0x1e5c72, 0.65);
  g.strokeRoundedRect(gx1, gy, gw, gh, 6);

  // Subtle horizontal grid lines
  g.lineStyle(1, 0x134254, 0.45);
  g.lineBetween(gx1 + 4, gy + gh * 0.33, gx1 + gw - 4, gy + gh * 0.33);
  g.lineBetween(gx1 + 4, gy + gh * 0.66, gx1 + gw - 4, gy + gh * 0.66);

  // Draw Temp bell curve (coral-amber) and pH bell curve (cyan)
  const steps = 22;
  g.lineStyle(2, 0xfb923c, 0.9);
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const tNorm = i / steps;
    const tVal = TEMP_MIN + tNorm * (TEMP_MAX - TEMP_MIN);
    const kin = computeEnzymeKinetics(activeShape, tVal, ENZYME_SPECS[activeShape].optPh, false);
    const px = gx1 + 4 + tNorm * (gw - 8);
    const py = gy + gh - 4 - kin.tempFactor * (gh - 10);
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.strokePath();

  g.lineStyle(2, 0x38bdf8, 0.9);
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const pNorm = i / steps;
    const pVal = PH_MIN + pNorm * (PH_MAX - PH_MIN);
    const kin = computeEnzymeKinetics(activeShape, ENZYME_SPECS[activeShape].optTemp, pVal, false);
    const px = gx1 + 4 + pNorm * (gw - 8);
    const py = gy + gh - 4 - kin.phFactor * (gh - 10);
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.strokePath();

  // Live Temp & pH dots on their curves
  const curKin = computeEnzymeKinetics(activeShape, temp, ph, false);
  const tDotX = gx1 + 4 + ((temp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)) * (gw - 8);
  const tDotY = gy + gh - 4 - curKin.tempFactor * (gh - 10);
  g.fillStyle(0xfb923c, 1);
  g.fillCircle(tDotX, tDotY, 4);
  g.lineStyle(1.5, 0xffffff, 1);
  g.strokeCircle(tDotX, tDotY, 4);

  const pDotX = gx1 + 4 + ((ph - PH_MIN) / (PH_MAX - PH_MIN)) * (gw - 8);
  const pDotY = gy + gh - 4 - curKin.phFactor * (gh - 10);
  g.fillStyle(0x38bdf8, 1);
  g.fillCircle(pDotX, pDotY, 4);
  g.lineStyle(1.5, 0xffffff, 1);
  g.strokeCircle(pDotX, pDotY, 4);

  // --- RIGHT GRAPH: Activation Energy (Ea) Reaction Coordinate ---
  const gx2 = gx1 + gw + gap;
  g.fillStyle(0x051a24, 0.85);
  g.fillRoundedRect(gx2, gy, gw, gh, 6);
  g.lineStyle(1, 0x1e5c72, 0.65);
  g.strokeRoundedRect(gx2, gy, gw, gh, 6);

  const baseY = gy + gh - 8;
  const prodY = gy + gh - 4;

  // Uncatalyzed high Ea curve (dashed segments)
  g.lineStyle(1.8, 0x94a3b8, 0.55);
  for (let i = 0; i < 16; i += 2) {
    const u0 = i / 16;
    const u1 = (i + 1.2) / 16;
    const evalUncat = (u: number) => {
      const hill = Math.exp(-Math.pow((u - 0.45) / 0.19, 2)) * (gh - 16);
      const slope = u * 4;
      return baseY - hill + slope;
    };
    g.lineBetween(
      gx2 + 5 + u0 * (gw - 10),
      evalUncat(u0),
      gx2 + 5 + u1 * (gw - 10),
      evalUncat(u1),
    );
  }

  // Catalyzed lowered Ea curve (bright emerald when fast, amber/red when inhibited/slow)
  const effectiveEff = Math.max(0.12, Math.min(1, avgRate * (cloggedCount > 0 ? 0.65 : 1)));
  const eaHeight = (gh - 16) * (0.92 - effectiveEff * 0.58);
  const curveColor = effectiveEff > 0.65 ? 0x34d399 : effectiveEff > 0.35 ? 0xfbbf24 : 0xf87171;

  g.lineStyle(2.6, curveColor, 1);
  g.beginPath();
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const hill = Math.exp(-Math.pow((u - 0.45) / 0.2, 2)) * eaHeight;
    const slope = u * (prodY - baseY + 4);
    const px = gx2 + 5 + u * (gw - 10);
    const py = baseY - hill + slope;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.strokePath();
}
