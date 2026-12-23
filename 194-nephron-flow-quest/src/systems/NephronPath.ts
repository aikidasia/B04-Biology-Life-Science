import Phaser from 'phaser';

export const WORLD_W = 1280;
export const WORLD_H = 720;

export interface PathSample {
  x: number;
  y: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
}

/**
 * Defines the looping 2D microscopic nephron piping layout in 1280x720 world coordinates:
 * - Glomerulus entry on the left (x ≈ 140, y ≈ 290)
 * - Proximal Convoluted Tubule (upper-left loop)
 * - Loop of Henle (descending into lower medulla, U-turn at bottom, ascending)
 * - Distal Convoluted Tubule (upper-right wave)
 * - Collecting Duct (descending right vertical/curved trunk to excretion port)
 * Plus a companion Peritubular Bloodstream Capillary running alongside the tubules.
 */
export class NephronPath {
  public readonly tubuleCurve: Phaser.Curves.Spline;
  public readonly capillaryCurve: Phaser.Curves.Spline;
  public readonly tubulePoints: Phaser.Math.Vector2[];
  public readonly capillaryPoints: Phaser.Math.Vector2[];

  // Normalized t ranges for biological zones
  public readonly collectingDuctStartT = 0.76;
  public readonly narrowZoneStartT = 0.36;
  public readonly narrowZoneEndT = 0.54;

  // Pump anchor positions along the tubule (t in [0,1]) and which side faces bloodstream (+1 or -1)
  public readonly pumpSpecs = [
    { id: 0, label: 'PROXIMAL', baseT: 0.20, minT: 0.14, maxT: 0.27, side: -1 },
    { id: 1, label: 'HENLE LOOP', baseT: 0.46, minT: 0.39, maxT: 0.53, side: 1 },
    { id: 2, label: 'DISTAL', baseT: 0.66, minT: 0.60, maxT: 0.72, side: -1 },
  ];

  // Aquaporin water channel positions along the Collecting Duct
  public readonly aquaporinTs = [0.80, 0.87, 0.94];

  // Leaky valve candidate positions along the tubule
  public readonly valveTs = [0.32, 0.58];

  constructor() {
    // Carefully sculpted biological nephron loop leaving generous top (y<105) and bottom (y>600) HUD zones
    this.tubuleCurve = new Phaser.Curves.Spline([
      new Phaser.Math.Vector2(175, 275), // 0.00 - Bowman's capsule exit
      new Phaser.Math.Vector2(255, 225), // Proximal rise
      new Phaser.Math.Vector2(355, 265), // Proximal bend
      new Phaser.Math.Vector2(420, 365), // Descending limb of Loop of Henle
      new Phaser.Math.Vector2(465, 515), // Deep medulla descent
      new Phaser.Math.Vector2(560, 560), // Loop of Henle U-turn bottom
      new Phaser.Math.Vector2(648, 495), // Ascending limb
      new Phaser.Math.Vector2(692, 335), // Ascending toward distal
      new Phaser.Math.Vector2(765, 228), // Distal crest
      new Phaser.Math.Vector2(885, 258), // Distal wave
      new Phaser.Math.Vector2(985, 240), // Entry to Collecting Duct
      new Phaser.Math.Vector2(1062, 300), // Collecting Duct upper
      new Phaser.Math.Vector2(1078, 435), // Collecting Duct mid
      new Phaser.Math.Vector2(1092, 565), // Collecting Duct lower -> Excretion
    ]);

    // Companion coral bloodstream capillary weaving near all pumps & collecting duct
    this.capillaryCurve = new Phaser.Curves.Spline([
      new Phaser.Math.Vector2(125, 165),
      new Phaser.Math.Vector2(275, 140),
      new Phaser.Math.Vector2(465, 160),
      new Phaser.Math.Vector2(558, 448), // Vasa recta dipping inside Loop of Henle
      new Phaser.Math.Vector2(755, 145),
      new Phaser.Math.Vector2(990, 152),
      new Phaser.Math.Vector2(1178, 255),
      new Phaser.Math.Vector2(1188, 425),
      new Phaser.Math.Vector2(1196, 558),
    ]);

    this.tubulePoints = this.tubuleCurve.getSpacedPoints(160);
    this.capillaryPoints = this.capillaryCurve.getSpacedPoints(120);
  }

  public sampleTubule(t: number): PathSample {
    const clamped = Phaser.Math.Clamp(t, 0, 1);
    const p = this.tubuleCurve.getPointAt(clamped);
    const tan = this.tubuleCurve.getTangentAt(clamped).normalize();
    return {
      x: p.x,
      y: p.y,
      tx: tan.x,
      ty: tan.y,
      nx: -tan.y,
      ny: tan.x,
    };
  }

  public nearestCapillaryPoint(x: number, y: number): Phaser.Math.Vector2 {
    let best = this.capillaryPoints[0];
    let bestD2 = Number.POSITIVE_INFINITY;
    for (const pt of this.capillaryPoints) {
      const dx = pt.x - x;
      const dy = pt.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = pt;
      }
    }
    return best.clone();
  }

  public projectToTubuleT(x: number, y: number, minT = 0, maxT = 1): number {
    let bestT = minT;
    let bestD2 = Number.POSITIVE_INFINITY;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = minT + ((maxT - minT) * i) / steps;
      const p = this.tubuleCurve.getPointAt(t);
      const dx = p.x - x;
      const dy = p.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestT = t;
      }
    }
    return bestT;
  }

  /**
   * Draws the static base layers of the biological piping diagram (capillary + nephron tubule)
   * onto a Graphics object.
   */
  public drawStaticPiping(g: Phaser.GameObjects.Graphics): void {
    g.clear();

    // 1. Coral Bloodstream Capillary (background vessel)
    g.lineStyle(32, 0x3b1219, 0.92);
    this.strokePoints(g, this.capillaryPoints);
    g.lineStyle(24, 0xd64545, 0.95);
    this.strokePoints(g, this.capillaryPoints);
    g.lineStyle(12, 0xff7b66, 0.75);
    this.strokePoints(g, this.capillaryPoints);

    // 2. Main Nephron Tubule (multi-layered translucent biological pipe)
    // Outer dark ink outline
    g.lineStyle(64, 0x241621, 0.95);
    this.strokePoints(g, this.tubulePoints);
    // Warm coral outer wall
    g.lineStyle(54, 0xf27a61, 1.0);
    this.strokePoints(g, this.tubulePoints);
    // Soft peach-coral inner highlight rim
    g.lineStyle(46, 0xffb199, 0.92);
    this.strokePoints(g, this.tubulePoints);
    // Deep translucent teal-cream plasma lumen interior
    g.lineStyle(36, 0x1b3a4b, 0.96);
    this.strokePoints(g, this.tubulePoints);
    // Center glossy lumen channel
    g.lineStyle(18, 0x265266, 0.72);
    this.strokePoints(g, this.tubulePoints);

    // 3. Collecting Duct turquoise accent rim (t >= 0.76)
    const ductPts = this.tubulePoints.slice(Math.floor(this.tubulePoints.length * this.collectingDuctStartT));
    g.lineStyle(56, 0x165f6b, 0.55);
    this.strokePoints(g, ductPts);
    g.lineStyle(44, 0x2ec4b6, 0.35);
    this.strokePoints(g, ductPts);
    g.lineStyle(34, 0x163948, 0.92);
    this.strokePoints(g, ductPts);
  }

  /**
   * Draws animated plasma flow pulses, bloodstream corpuscles, narrowing duct constriction,
   * and collecting duct ADH glow.
   */
  public drawDynamicFlow(
    g: Phaser.GameObjects.Graphics,
    timeSec: number,
    flowMultiplier: number,
    narrowAmount: number,
    adhOpen: boolean
  ): void {
    g.clear();

    // Animated bloodstream corpuscles along capillary
    const bloodCount = 14;
    for (let i = 0; i < bloodCount; i++) {
      const t = (i / bloodCount + timeSec * 0.08) % 1;
      const p = this.capillaryCurve.getPointAt(t);
      g.fillStyle(0xffb5a7, 0.7);
      g.fillCircle(p.x, p.y, 4.5);
    }

    // Animated plasma flow dashes along tubule
    const dashCount = 20;
    const dashSpeed = 0.09 * flowMultiplier;
    for (let i = 0; i < dashCount; i++) {
      const t = (i / dashCount + timeSec * dashSpeed) % 1;
      const s = this.sampleTubule(t);
      const isDuct = t >= this.collectingDuctStartT;
      g.fillStyle(isDuct && adhOpen ? 0x7bf1e6 : 0x6cd4d4, isDuct && adhOpen ? 0.65 : 0.34);
      g.fillCircle(s.x, s.y, isDuct && adhOpen ? 4.2 : 3.2);
    }

    // Narrowing Duct constriction effect during Toxic Surges
    if (narrowAmount > 0.02) {
      const startIdx = Math.floor(this.tubulePoints.length * this.narrowZoneStartT);
      const endIdx = Math.floor(this.tubulePoints.length * this.narrowZoneEndT);
      const seg = this.tubulePoints.slice(startIdx, endIdx);
      const pinchWidth = 22 * narrowAmount;
      g.lineStyle(48, 0xc93b5b, 0.45 * narrowAmount);
      this.strokePoints(g, seg);
      g.lineStyle(36 - pinchWidth, 0x192338, 0.85 * narrowAmount);
      this.strokePoints(g, seg);
    }

    // Collecting Duct ADH glow shimmer when aquaporins are open
    if (adhOpen) {
      const ductPts = this.tubulePoints.slice(Math.floor(this.tubulePoints.length * this.collectingDuctStartT));
      const pulse = 0.25 + 0.15 * Math.sin(timeSec * 8);
      g.lineStyle(50, 0x52f2e8, pulse);
      this.strokePoints(g, ductPts);
    }
  }

  private strokePoints(g: Phaser.GameObjects.Graphics, pts: Phaser.Math.Vector2[]): void {
    if (pts.length < 2) return;
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.strokePath();
  }
}
