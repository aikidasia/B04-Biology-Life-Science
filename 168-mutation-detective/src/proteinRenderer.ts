import { DiffAnalysis, ResidueStatus } from './types';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface NodeRender {
  index: number;
  aa: string;
  status: ResidueStatus;
  translated: boolean;
  pos: Vec3;
  screenX: number;
  screenY: number;
  scale: number;
  depth: number;
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

export class ProteinViewportRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 360;
  private dpr = 1;
  private time = 0;
  private rotY = 0.35;
  private rotX = 0.22;
  private targetRotY = 0.35;
  private targetRotX = 0.22;
  private dragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  private analysis: DiffAnalysis | null = null;
  private selectedCodon = -1;
  private displayFluorescence = 100;
  private zapFlash = 0;
  private motes: Mote[] = [];

  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;

    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.015,
        vy: -0.008 - Math.random() * 0.016,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.onPointerDownBound = (e: PointerEvent) => {
      this.dragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    };
    this.onPointerMoveBound = (e: PointerEvent) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.targetRotY += dx * 0.012;
      this.targetRotX = Math.max(-0.9, Math.min(0.9, this.targetRotX + dy * 0.01));
    };
    this.onPointerUpBound = () => {
      this.dragging = false;
    };

    this.canvas.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
  }

  public destroy(): void {
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
  }

  public resize(cssW: number, cssH: number): void {
    if (cssW <= 0 || cssH <= 0) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.floor(cssW);
    this.height = Math.floor(cssH);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  }

  public setAnalysis(analysis: DiffAnalysis, selectedCodon: number): void {
    this.analysis = analysis;
    this.selectedCodon = selectedCodon;
  }

  public setSelectedCodon(codonIndex: number): void {
    this.selectedCodon = codonIndex;
  }

  public triggerZap(): void {
    this.zapFlash = 1.0;
  }

  public step(dt: number): void {
    const safeDt = Math.min(0.05, Math.max(0, dt));
    this.time += safeDt;
    if (!this.dragging) {
      this.targetRotY += safeDt * 0.42;
    }
    this.rotY += (this.targetRotY - this.rotY) * Math.min(1, safeDt * 8);
    this.rotX += (this.targetRotX - this.rotX) * Math.min(1, safeDt * 8);

    const targetFluo = this.analysis ? this.analysis.fluorescence : 100;
    this.displayFluorescence += (targetFluo - this.displayFluorescence) * Math.min(1, safeDt * 5);

    if (this.zapFlash > 0) {
      this.zapFlash = Math.max(0, this.zapFlash - safeDt * 2.8);
    }

    for (const m of this.motes) {
      m.x += m.vx * safeDt;
      m.y += m.vy * safeDt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      if (m.x < -0.05) m.x = 1.05;
      if (m.x > 1.05) m.x = -0.05;
    }
  }

  public render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (w <= 0 || h <= 0) return;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep clinical cryo-chamber backdrop
    const bgGrad = ctx.createRadialGradient(w * 0.55, h * 0.45, 16, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bgGrad.addColorStop(0, '#12223d');
    bgGrad.addColorStop(0.55, '#0b1528');
    bgGrad.addColorStop(1, '#070d19');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle clinical coordinate grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.065)';
    ctx.lineWidth = 1;
    const step = 28;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    const impact = this.analysis?.impact ?? 'wildtype';
    const fluo = this.displayFluorescence / 100;

    // 2. Ambient bioluminescent motes
    const moteColor = this.getGlowColor(impact, 0.55 * Math.max(0.2, fluo));
    for (const m of this.motes) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.4 + m.phase);
      ctx.fillStyle = moteColor;
      ctx.globalAlpha = (0.18 + 0.45 * pulse) * Math.max(0.25, fluo);
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Layout split: Jellyfish specimen on left (~34%), 3D protein chain on right (~66%)
    const jellyX = w * 0.24;
    const jellyY = h * 0.45;
    const jellyScale = Math.min(w * 0.22, h * 0.34);

    const proteinX = w * 0.66;
    const proteinY = h * 0.47;
    const proteinScale = Math.min(w * 0.28, h * 0.36);

    // Divider telemetry line
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(w * 0.44, 24);
    ctx.lineTo(w * 0.44, h - 36);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Draw Bioluminescent Jellyfish Specimen
    this.drawJellyfish(ctx, jellyX, jellyY, jellyScale, impact, fluo);

    // 4. Draw 3D-Projected Rotating Protein Folding Chain
    this.drawProtein3D(ctx, proteinX, proteinY, proteinScale, impact);

    // 5. Bottom Fluorescence Oscilloscope & Labels
    this.drawTelemetryStrip(ctx, w, h, impact, fluo);

    // 6. UV Zap Flash
    if (this.zapFlash > 0) {
      ctx.fillStyle = `rgba(192, 132, 252, ${this.zapFlash * 0.32})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  private getGlowColor(impact: DiffAnalysis['impact'], alpha: number): string {
    switch (impact) {
      case 'wildtype':
      case 'silent':
        return `rgba(45, 212, 191, ${alpha})`; // Bright cyan/emerald GFP
      case 'missense':
        return `rgba(251, 191, 36, ${alpha})`; // Shifted amber/gold
      case 'nonsense':
        return `rgba(148, 163, 184, ${alpha})`; // Dimmed slate-blue
      case 'frameshift':
        return `rgba(251, 113, 133, ${alpha})`; // Corrupted coral/red
    }
  }

  private drawJellyfish(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    impact: DiffAnalysis['impact'],
    fluo: number
  ): void {
    const t = this.time;
    const bob = Math.sin(t * 2.1) * (radius * 0.08);
    const contract = Math.sin(t * 2.1 - 0.6) * 0.08;
    const rx = radius * (0.76 + contract);
    const ry = radius * (0.58 - contract * 0.6);
    const y = cy + bob - radius * 0.12;

    // Flicker for nonsense/frameshift
    let flicker = 1;
    if (impact === 'nonsense') {
      flicker = 0.55 + 0.45 * Math.sin(t * 14) * Math.cos(t * 5.3);
    } else if (impact === 'frameshift') {
      flicker = Math.sin(t * 22) > 0.65 ? 0.85 : 0.16;
    }

    const glowStrength = Math.max(0.08, fluo * flicker);

    // Outer bioluminescent aura
    const aura = ctx.createRadialGradient(cx, y, rx * 0.1, cx, y, radius * 1.45);
    if (impact === 'wildtype' || impact === 'silent') {
      aura.addColorStop(0, `rgba(52, 211, 153, ${0.42 * glowStrength})`);
      aura.addColorStop(0.5, `rgba(34, 211, 238, ${0.18 * glowStrength})`);
      aura.addColorStop(1, 'rgba(11, 18, 32, 0)');
    } else if (impact === 'missense') {
      aura.addColorStop(0, `rgba(251, 191, 36, ${0.36 * glowStrength})`);
      aura.addColorStop(0.5, `rgba(244, 114, 182, ${0.16 * glowStrength})`);
      aura.addColorStop(1, 'rgba(11, 18, 32, 0)');
    } else if (impact === 'nonsense') {
      aura.addColorStop(0, `rgba(125, 211, 252, ${0.22 * glowStrength})`);
      aura.addColorStop(1, 'rgba(11, 18, 32, 0)');
    } else {
      aura.addColorStop(0, `rgba(251, 113, 133, ${0.25 * glowStrength})`);
      aura.addColorStop(1, 'rgba(11, 18, 32, 0)');
    }
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, y, radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Trailing tentacles
    const tentacleCount = 7;
    for (let i = 0; i < tentacleCount; i++) {
      const norm = (i / (tentacleCount - 1)) * 2 - 1;
      const startX = cx + norm * rx * 0.72;
      const startY = y + ry * 0.35;
      const len = radius * (0.95 + (1 - Math.abs(norm)) * 0.42);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      for (let s = 1; s <= 6; s++) {
        const p = s / 6;
        const sway =
          Math.sin(t * 2.8 - p * 3.4 + i * 0.9) * (radius * 0.13 * p) +
          (impact === 'frameshift' ? Math.sin(t * 17 + i * 3) * 3 : 0);
        ctx.lineTo(startX + sway, startY + len * p);
      }
      ctx.strokeStyle = this.getGlowColor(impact, (0.28 + 0.45 * glowStrength) * (1 - Math.abs(norm) * 0.3));
      ctx.lineWidth = i === 3 ? 2.4 : 1.5;
      ctx.stroke();
    }

    // Translucent umbrella bell
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - rx, y + ry * 0.36);
    ctx.bezierCurveTo(
      cx - rx * 1.05,
      y - ry * 1.08,
      cx + rx * 1.05,
      y - ry * 1.08,
      cx + rx,
      y + ry * 0.36
    );
    ctx.quadraticCurveTo(cx, y + ry * 0.62, cx - rx, y + ry * 0.36);
    ctx.closePath();

    const bellGrad = ctx.createLinearGradient(cx, y - ry, cx, y + ry * 0.5);
    if (impact === 'wildtype' || impact === 'silent') {
      bellGrad.addColorStop(0, `rgba(110, 231, 183, ${0.72 * glowStrength + 0.15})`);
      bellGrad.addColorStop(0.55, `rgba(34, 211, 238, ${0.42 * glowStrength + 0.12})`);
      bellGrad.addColorStop(1, `rgba(14, 116, 144, ${0.22 * glowStrength + 0.08})`);
    } else if (impact === 'missense') {
      bellGrad.addColorStop(0, `rgba(253, 224, 71, ${0.65 * glowStrength + 0.15})`);
      bellGrad.addColorStop(0.55, `rgba(244, 114, 182, ${0.38 * glowStrength + 0.12})`);
      bellGrad.addColorStop(1, `rgba(131, 24, 67, ${0.2 * glowStrength + 0.08})`);
    } else if (impact === 'nonsense') {
      bellGrad.addColorStop(0, `rgba(148, 163, 184, ${0.45 * glowStrength + 0.15})`);
      bellGrad.addColorStop(1, `rgba(30, 41, 59, 0.25)`);
    } else {
      bellGrad.addColorStop(0, `rgba(251, 113, 133, ${0.45 * glowStrength + 0.14})`);
      bellGrad.addColorStop(1, `rgba(51, 20, 32, 0.28)`);
    }
    ctx.fillStyle = bellGrad;
    ctx.fill();

    ctx.strokeStyle = this.getGlowColor(impact, 0.5 + 0.5 * glowStrength);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Inner glowing GFP radial ribs
    for (let r = -2; r <= 2; r++) {
      ctx.beginPath();
      ctx.moveTo(cx, y - ry * 0.65);
      ctx.quadraticCurveTo(cx + r * rx * 0.32, y - ry * 0.1, cx + r * rx * 0.38, y + ry * 0.42);
      ctx.strokeStyle = this.getGlowColor(impact, 0.2 + 0.45 * glowStrength);
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Glowing GFP core nucleus inside bell
    ctx.beginPath();
    ctx.arc(cx, y - ry * 0.14, rx * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = this.getGlowColor(impact, 0.22 + 0.62 * glowStrength);
    ctx.fill();
    ctx.restore();

    // Label above specimen
    ctx.fillStyle = '#94a3b8';
    ctx.font = this.width < 410 ? '700 9px "SpaceMono", monospace' : '700 10px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.width < 410 ? 'A. VICTORIA' : 'SPECIMEN: A. VICTORIA', cx, 18);
  }

  private drawProtein3D(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    impact: DiffAnalysis['impact']
  ): void {
    const codons = this.analysis?.mutCodons ?? [];
    const count = Math.max(1, codons.length);

    // Generate 3D folded coordinates for each amino acid residue
    const rawPoints: Vec3[] = [];
    for (let i = 0; i < count; i++) {
      const c = codons[i];
      const u = count > 1 ? i / (count - 1) - 0.5 : 0;
      const angle = i * 1.18;

      let x = Math.cos(angle) * 0.62;
      let y = u * 1.45;
      let z = Math.sin(angle) * 0.62;

      if (c?.status === 'missense') {
        // Structural kink/bulge on altered residue
        x += Math.cos(angle) * 0.28;
        z += Math.sin(angle) * 0.28;
      } else if (c?.status === 'frameshift') {
        // Erratic jagged misfolding for shifted residues
        const chaos = Math.sin(i * 4.7 + 1.1) * 0.58;
        const jitter = Math.sin(this.time * 6 + i * 2.3) * 0.06;
        x = Math.cos(i * 2.3) * 0.85 + chaos * 0.45 + jitter;
        y = u * 0.72 + Math.cos(i * 3.1) * 0.48;
        z = Math.sin(i * 2.7) * 0.85 - chaos * 0.35;
      } else if (c?.status === 'truncated') {
        // Detached drifting tail for untranslated residues
        x += Math.cos(angle) * 0.38;
        y += 0.22 + Math.sin(this.time * 2 + i) * 0.05;
      }

      rawPoints.push({ x, y, z });
    }

    // Rotate and perspective-project
    const cosY = Math.cos(this.rotY);
    const sinY = Math.sin(this.rotY);
    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);

    const nodes: NodeRender[] = rawPoints.map((pt, i) => {
      // Rotate Y then X
      const rx = pt.x * cosY - pt.z * sinY;
      const rz1 = pt.x * sinY + pt.z * cosY;
      const ry = pt.y * cosX - rz1 * sinX;
      const rz = pt.y * sinX + rz1 * cosX;

      const camDist = 3.2;
      const persp = camDist / (camDist - rz);
      const c = codons[i];

      return {
        index: i,
        aa: c?.aa ?? 'Met',
        status: c?.status ?? 'normal',
        translated: c?.translated ?? true,
        pos: { x: rx, y: ry, z: rz },
        screenX: cx + rx * scale * persp,
        screenY: cy + ry * scale * persp,
        scale: persp,
        depth: rz,
      };
    });

    // Draw peptide backbone bonds first
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      if (!a.translated || !b.translated || a.status === 'stop') {
        // Faint dashed detached bond for truncated chain
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(a.screenX, a.screenY);
        ctx.lineTo(b.screenX, b.screenY);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      const avgScale = (a.scale + b.scale) * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.screenX, a.screenY);
      ctx.lineTo(b.screenX, b.screenY);
      ctx.lineWidth = Math.max(2.5, 5.5 * avgScale);
      ctx.lineCap = 'round';
      if (b.status === 'frameshift' || a.status === 'frameshift') {
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.72)';
      } else if (b.status === 'missense' || a.status === 'missense') {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
      } else {
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.62)';
      }
      ctx.stroke();
      ctx.restore();
    }

    // Hydrogen bond faint arcs for healthy folds
    if (impact === 'wildtype' || impact === 'silent' || impact === 'missense') {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      for (let i = 0; i < nodes.length - 3; i++) {
        const a = nodes[i];
        const b = nodes[i + 3];
        if (!a.translated || !b.translated) continue;
        ctx.beginPath();
        ctx.moveTo(a.screenX, a.screenY);
        ctx.lineTo(b.screenX, b.screenY);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Depth-sort residue nodes back-to-front
    const sorted = [...nodes].sort((a, b) => a.depth - b.depth);

    for (const n of sorted) {
      const r = Math.max(9, 14.5 * n.scale);
      const isSelected = n.index === this.selectedCodon;

      ctx.save();
      if (!n.translated) {
        ctx.globalAlpha = 0.28;
      }

      const palette = this.getNodePalette(n.status);

      // Selected pulsing reticle
      if (isSelected) {
        const pulseR = r + 5 + Math.sin(this.time * 7) * 2;
        ctx.beginPath();
        ctx.arc(n.screenX, n.screenY, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 3D sphere shading
      const grad = ctx.createRadialGradient(
        n.screenX - r * 0.32,
        n.screenY - r * 0.32,
        r * 0.12,
        n.screenX,
        n.screenY,
        r
      );
      grad.addColorStop(0, palette.hi);
      grad.addColorStop(0.65, palette.mid);
      grad.addColorStop(1, palette.lo);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.screenX, n.screenY, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = isSelected ? 2 : 1.2;
      ctx.stroke();

      // Amino acid label inside sphere
      ctx.fillStyle = '#07101f';
      ctx.font = `700 ${Math.max(8, Math.round(9.5 * n.scale))}px "SpaceMono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.status === 'stop' ? 'STOP' : n.aa, n.screenX, n.screenY + 0.5);
      ctx.restore();
    }

    // Label above protein
    ctx.fillStyle = '#94a3b8';
    ctx.font = this.width < 410 ? '700 9px "SpaceMono", monospace' : '700 10px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.width < 410 ? '3D PROTEIN FOLD' : 'LIVE 3D PROTEIN FOLD (DRAG TO ORBIT)',
      cx,
      18
    );
  }

  private getNodePalette(status: ResidueStatus): {
    hi: string;
    mid: string;
    lo: string;
    stroke: string;
  } {
    switch (status) {
      case 'normal':
        return { hi: '#a7f3d0', mid: '#2dd4bf', lo: '#0f766e', stroke: '#5eead4' };
      case 'silent':
        return { hi: '#bae6fd', mid: '#38bdf8', lo: '#0369a1', stroke: '#7dd3fc' };
      case 'missense':
        return { hi: '#fef08a', mid: '#f59e0b', lo: '#b45309', stroke: '#fde047' };
      case 'stop':
        return { hi: '#fecdd3', mid: '#f43f5e', lo: '#9f1239', stroke: '#fda4af' };
      case 'frameshift':
        return { hi: '#fed7aa', mid: '#fb7185', lo: '#9f1239', stroke: '#fda4af' };
      case 'truncated':
        return { hi: '#cbd5e1', mid: '#64748b', lo: '#334155', stroke: '#94a3b8' };
    }
  }

  private drawTelemetryStrip(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    impact: DiffAnalysis['impact'],
    fluo: number
  ): void {
    const stripY = h - 24;
    ctx.fillStyle = 'rgba(7, 13, 25, 0.72)';
    ctx.fillRect(0, stripY - 6, w, 30);

    // Mini fluorescence waveform on right
    const waveX = w * 0.48;
    const waveW = w * 0.48;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      const x = waveX + p * waveW;
      let amp = 7 * fluo;
      let freq = 8;
      if (impact === 'frameshift') {
        amp = 6;
        freq = 24;
      } else if (impact === 'nonsense') {
        amp = 3.5;
        freq = 14;
      }
      const y =
        stripY +
        8 +
        Math.sin(p * freq + this.time * 4.5) *
          amp *
          (impact === 'frameshift' ? Math.cos(p * 19 - this.time * 9) : 1);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = this.getGlowColor(impact, 0.85);
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Fluorescence readout on left
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 11px "SpaceMono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const pct = Math.round(this.displayFluorescence);
    ctx.fillText(`BIOLUMINESCENCE: ${pct}%`, 12, stripY + 8);
  }
}
