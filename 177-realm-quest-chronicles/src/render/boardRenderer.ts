import { SPECIMENS, TRAITS } from '../data/biology';
import type { BoardEvaluation } from '../game/parsimony';
import { getEffectiveSpecimen, getEffectiveTrait } from '../game/parsimony';
import type {
  DragPayload,
  HashMarkSlot,
  LevelDef,
  SelectedItem,
  SpecimenId,
  TipSlot,
  TraitId,
} from '../types';
import { drawFossilDiagram } from './fossilArt';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface RingPulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export interface BoardRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RenderState {
  level: LevelDef;
  placedTraits: Record<string, TraitId>;
  placedSpecimens: Record<string, SpecimenId>;
  evaluation: BoardEvaluation;
  hoveredHashId: string | null;
  hoveredTipId: string | null;
  activeInheritanceHashId: string | null;
  hintSlotId: string | null;
  selected: SelectedItem | null;
  drag: DragPayload | null;
  time: number;
  victoryAnim: number; // 0..1 when level complete
  particles: Particle[];
  rings: RingPulse[];
}

export class BoardRenderer {
  private bgImage: HTMLImageElement | null = null;
  private bgLoaded = false;
  private dust: DustMote[] = [];
  private width = 960;
  private height = 540;
  private dpr = 1;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.initDust();
    this.loadBackground();
  }

  private loadBackground(): void {
    const img = new Image();
    img.onload = () => {
      this.bgImage = img;
      this.bgLoaded = true;
    };
    img.src = 'assets/backgrounds/museum_slate.png';
  }

  private initDust(): void {
    this.dust = [];
    for (let i = 0; i < 28; i++) {
      this.dust.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.007,
        alpha: 0.08 + Math.random() * 0.18,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public resize(cssW: number, cssH: number): void {
    this.width = Math.max(300, Math.floor(cssW));
    this.height = Math.max(220, Math.floor(cssH));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public getSize(): { width: number; height: number } {
    return { width: this.width, height: this.height };
  }

  public getBoardRect(): BoardRect {
    const compact = this.height < 340 || this.width < 680;
    const padX = compact ? Math.max(24, this.width * 0.04) : Math.max(40, this.width * 0.055);
    const padTop = compact ? 18 : 26;
    const padBottom = compact ? 18 : 26;
    return {
      x: padX,
      y: padTop,
      w: Math.max(220, this.width - padX * 2),
      h: Math.max(160, this.height - padTop - padBottom),
    };
  }

  public toScreen(nx: number, ny: number): { x: number; y: number } {
    const r = this.getBoardRect();
    return {
      x: r.x + nx * r.w,
      y: r.y + ny * r.h,
    };
  }

  public getTipCardSize(tipCount: number): { w: number; h: number } {
    const r = this.getBoardRect();
    const maxSlotW = (r.w / Math.max(4, tipCount)) * 0.84;
    const w = Math.max(92, Math.min(148, maxSlotW));
    const h = Math.max(76, Math.min(118, r.h * 0.27));
    return { w, h };
  }

  public hitTestHashSlot(level: LevelDef, px: number, py: number): HashMarkSlot | null {
    const hitRadius = Math.max(28, Math.min(44, this.width * 0.04));
    for (const h of level.hashSlots) {
      const p = this.toScreen(h.x, h.y);
      const dx = px - p.x;
      const dy = py - p.y;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        return h;
      }
      // Also allow hitting the trait label pill beside the hash-mark
      const pill = this.getHashPillRect(h);
      if (
        px >= pill.x - 6 &&
        px <= pill.x + pill.w + 6 &&
        py >= pill.y - 6 &&
        py <= pill.y + pill.h + 6
      ) {
        return h;
      }
    }
    return null;
  }

  public hitTestTipSlot(level: LevelDef, px: number, py: number): TipSlot | null {
    const { w, h } = this.getTipCardSize(level.tipSlots.length);
    for (const t of level.tipSlots) {
      const p = this.toScreen(t.x, t.y);
      if (
        px >= p.x - w / 2 - 4 &&
        px <= p.x + w / 2 + 4 &&
        py >= p.y - h / 2 - 4 &&
        py <= p.y + h / 2 + 4
      ) {
        return t;
      }
    }
    return null;
  }

  public hitTestTipInspectBadge(level: LevelDef, px: number, py: number): TipSlot | null {
    const { w, h } = this.getTipCardSize(level.tipSlots.length);
    for (const t of level.tipSlots) {
      const p = this.toScreen(t.x, t.y);
      const bx = p.x + w / 2 - 13;
      const by = p.y - h / 2 + 13;
      const dx = px - bx;
      const dy = py - by;
      if (dx * dx + dy * dy <= 16 * 16) {
        return t;
      }
    }
    return null;
  }

  private getHashPillRect(h: HashMarkSlot): { x: number; y: number; w: number; h: number } {
    const p = this.toScreen(h.x, h.y);
    const compact = this.width < 760 || this.height < 360;
    const pillW = compact ? 116 : 144;
    const pillH = compact ? 24 : 28;
    const gap = compact ? 12 : 16;
    let x = h.labelSide === 'right' ? p.x + gap : p.x - gap - pillW;
    x = Math.max(18, Math.min(this.width - pillW - 18, x));
    const y = p.y - pillH / 2;
    return { x, y, w: pillW, h: pillH };
  }

  public updateDust(dt: number): void {
    for (const m of this.dust) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -0.02) {
        m.y = 1.02;
        m.x = Math.random();
      }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }
  }

  public render(state: RenderState): void {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx, state.time);
    this.drawMuseumFrame(ctx, state);
    this.drawCladogramEdges(ctx, state);
    this.drawHashMarks(ctx, state);
    this.drawTipNodes(ctx, state);
    this.drawParticlesAndRings(ctx, state);
    if (state.drag && state.drag.isDragging) {
      this.drawDragGhost(ctx, state.drag);
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, time: number): void {
    // Deep forest-green slate base
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.48,
      20,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.75,
    );
    grad.addColorStop(0, '#1B342B');
    grad.addColorStop(1, '#10211B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw generated museum slate texture covering canvas cleanly
    if (this.bgLoaded && this.bgImage) {
      const img = this.bgImage;
      const scale = Math.max(this.width / img.width, this.height / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (this.width - dw) / 2;
      const dy = (this.height - dh) / 2;
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    }

    // Subtle floating museum dust motes
    for (const m of this.dust) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 1.4 + m.phase);
      ctx.fillStyle = `rgba(232, 202, 122, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawMuseumFrame(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const inset = 10;
    ctx.save();
    ctx.strokeStyle = 'rgba(200, 162, 83, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(inset, inset, this.width - inset * 2, this.height - inset * 2);

    ctx.strokeStyle = 'rgba(200, 162, 83, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(inset + 5, inset + 5, this.width - (inset + 5) * 2, this.height - (inset + 5) * 2);

    // Subtle "COMMON ANCESTOR" label near root
    if (state.level.edges.length > 0) {
      const rootPt = this.toScreen(state.level.edges[0].from.x, state.level.edges[0].from.y);
      ctx.fillStyle = 'rgba(200, 162, 83, 0.78)';
      ctx.font = '600 11px "VarelaRound", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('COMMON ANCESTOR', rootPt.x, Math.min(this.height - 20, rootPt.y + 8));

      // Root brass node
      ctx.beginPath();
      ctx.arc(rootPt.x, rootPt.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#C8A253';
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCladogramEdges(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const activeHashId = state.activeInheritanceHashId;
    const victoryGlow = state.victoryAnim > 0;
    const tipSize = this.getTipCardSize(state.level.tipSlots.length);

    // First pass: base ivory-slate branches
    for (const edge of state.level.edges) {
      const a = this.toScreen(edge.from.x, edge.from.y);
      const b = this.toScreen(edge.to.x, edge.to.y);

      // If this edge terminates at a tip card, connect cleanly to the bottom brass pin
      const isTipEdge = state.level.tipSlots.some(
        (t) => Math.abs(t.x - edge.to.x) < 0.005 && Math.abs(t.y - edge.to.y) < 0.005,
      );
      const bx = b.x;
      const by = isTipEdge ? b.y + tipSize.h / 2 : b.y;

      const isInherited = activeHashId !== null && edge.inheritedFromHashIds.includes(activeHashId);

      // Soft drop shadow
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = 'rgba(5, 14, 10, 0.55)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Main branch line
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(bx, by);
      if (victoryGlow) {
        ctx.strokeStyle = '#F3D78B';
        ctx.lineWidth = 4.2;
        ctx.shadowColor = 'rgba(232, 202, 122, 0.75)';
        ctx.shadowBlur = 14;
      } else if (isInherited) {
        ctx.strokeStyle = '#E8CA7A';
        ctx.lineWidth = 4.2;
        ctx.shadowColor = 'rgba(232, 202, 122, 0.65)';
        ctx.shadowBlur = 12;
      } else {
        ctx.strokeStyle = 'rgba(244, 239, 230, 0.62)';
        ctx.lineWidth = 3.2;
      }
      ctx.lineCap = 'round';
      ctx.stroke();

      // Animated upward energy flow dash when live inheritance highlight is active
      if (isInherited || victoryGlow) {
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(bx, by);
        ctx.strokeStyle = victoryGlow ? '#FFF9E8' : 'rgba(138, 240, 190, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 13]);
        ctx.lineDashOffset = -state.time * 42;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // Internal branching nodes (brass rivets)
    const drawnNodes = new Set<string>();
    for (const edge of state.level.edges) {
      const key = `${edge.from.x.toFixed(3)},${edge.from.y.toFixed(3)}`;
      if (drawnNodes.has(key)) continue;
      drawnNodes.add(key);
      const pt = this.toScreen(edge.from.x, edge.from.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#13261F';
      ctx.fill();
      ctx.strokeStyle = '#C8A253';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawHashMarks(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const { level, placedTraits, evaluation, hoveredHashId, hintSlotId, selected, drag, time } =
      state;

    for (const h of level.hashSlots) {
      const p = this.toScreen(h.x, h.y);
      const effectiveTrait = getEffectiveTrait(level, h.id, placedTraits);
      const status = evaluation.hashStatus[h.id] ?? 'empty';
      const isHovered = hoveredHashId === h.id;
      const isHinted = hintSlotId === h.id;
      const isAcceptingTrait =
        !h.fixedTrait &&
        ((selected && selected.kind === 'trait') || (drag && drag.isDragging && drag.kind === 'trait'));

      // Perpendicular hash-mark tick across the cladogram branch
      const perpAngle = h.branchAngle + Math.PI / 2;
      const halfTick = 12;
      const tx1 = p.x + Math.cos(perpAngle) * halfTick;
      const ty1 = p.y + Math.sin(perpAngle) * halfTick;
      const tx2 = p.x - Math.cos(perpAngle) * halfTick;
      const ty2 = p.y - Math.sin(perpAngle) * halfTick;

      ctx.save();

      // Pulsing hint or drop-target halo
      if (isHinted || (isAcceptingTrait && status !== 'valid')) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 5.2);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 17 + pulse * 5, 0, Math.PI * 2);
        ctx.strokeStyle = isHinted
          ? `rgba(255, 224, 130, ${(0.45 + pulse * 0.5).toFixed(2)})`
          : `rgba(200, 162, 83, ${(0.25 + pulse * 0.35).toFixed(2)})`;
        ctx.lineWidth = isHinted ? 2.8 : 1.8;
        ctx.stroke();
      }

      // Hash-mark bar
      ctx.beginPath();
      ctx.moveTo(tx1, ty1);
      ctx.lineTo(tx2, ty2);
      ctx.lineCap = 'round';
      ctx.lineWidth = isHovered ? 5.5 : 4.5;
      if (status === 'valid') {
        ctx.strokeStyle = h.fixedTrait ? '#B7C8BC' : '#E8CA7A';
        ctx.shadowColor = 'rgba(232, 202, 122, 0.65)';
        ctx.shadowBlur = 10;
      } else if (status === 'invalid') {
        ctx.strokeStyle = '#E06C5A';
        ctx.shadowColor = 'rgba(224, 108, 90, 0.6)';
        ctx.shadowBlur = 10;
      } else {
        ctx.strokeStyle = isHovered ? '#F4EFE6' : '#C8A253';
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Center diamond socket on hash-mark
      ctx.beginPath();
      ctx.arc(p.x, p.y, isHovered ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle =
        status === 'valid'
          ? '#E8CA7A'
          : status === 'invalid'
            ? '#E06C5A'
            : '#13261F';
      ctx.fill();
      ctx.strokeStyle = '#F4EFE6';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Trait label pill beside the hash-mark
      const pill = this.getHashPillRect(h);
      const radius = 7;

      // Connecting hairline from hash-mark to pill
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(h.labelSide === 'right' ? pill.x : pill.x + pill.w, p.y);
      ctx.strokeStyle =
        status === 'valid'
          ? 'rgba(232, 202, 122, 0.7)'
          : status === 'invalid'
            ? 'rgba(224, 108, 90, 0.7)'
            : 'rgba(200, 162, 83, 0.35)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Pill body
      this.roundRect(ctx, pill.x, pill.y, pill.w, pill.h, radius);
      if (effectiveTrait) {
        if (h.fixedTrait) {
          ctx.fillStyle = 'rgba(22, 46, 38, 0.92)';
          ctx.strokeStyle = 'rgba(183, 200, 188, 0.65)';
        } else if (status === 'valid') {
          ctx.fillStyle = 'rgba(28, 62, 46, 0.95)';
          ctx.strokeStyle = '#E8CA7A';
        } else {
          ctx.fillStyle = 'rgba(68, 28, 24, 0.94)';
          ctx.strokeStyle = '#E06C5A';
        }
        ctx.fill();
        ctx.lineWidth = isHovered ? 2.2 : 1.5;
        ctx.stroke();

        // Trait name text
        const traitDef = TRAITS[effectiveTrait];
        ctx.fillStyle = '#F4EFE6';
        ctx.font = '600 12px "VarelaRound", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const prefix = status === 'valid' && !h.fixedTrait ? '✓ ' : status === 'invalid' ? '! ' : '';
        ctx.fillText(prefix + traitDef.shortName, pill.x + pill.w / 2, pill.y + pill.h / 2 + 0.5);
      } else {
        // Empty slot dashed museum plaque
        ctx.fillStyle = isHovered
          ? 'rgba(200, 162, 83, 0.22)'
          : isAcceptingTrait
            ? 'rgba(200, 162, 83, 0.13)'
            : 'rgba(16, 34, 28, 0.76)';
        ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = isHovered || isHinted ? '#F3D78B' : 'rgba(200, 162, 83, 0.55)';
        ctx.lineWidth = isHovered || isHinted ? 2 : 1.3;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = isHovered ? '#F4EFE6' : 'rgba(232, 202, 122, 0.78)';
        ctx.font = '500 11px "VarelaRound", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isAcceptingTrait ? 'Place Trait' : 'Trait Node', pill.x + pill.w / 2, pill.y + pill.h / 2 + 0.5);
      }

      ctx.restore();
    }
  }

  private drawTipNodes(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const {
      level,
      placedSpecimens,
      evaluation,
      hoveredTipId,
      activeInheritanceHashId,
      hintSlotId,
      selected,
      drag,
      time,
      victoryAnim,
    } = state;

    const { w, h } = this.getTipCardSize(level.tipSlots.length);
    const activeHash = activeInheritanceHashId
      ? level.hashSlots.find((hs) => hs.id === activeInheritanceHashId) ?? null
      : null;

    for (const tip of level.tipSlots) {
      const p = this.toScreen(tip.x, tip.y);
      const specimenId = getEffectiveSpecimen(level, tip.id, placedSpecimens);
      const status = evaluation.tipStatus[tip.id] ?? 'empty';
      const isHovered = hoveredTipId === tip.id;
      const isHinted = hintSlotId === tip.id;
      const isInheritedTip =
        (activeHash && activeHash.descendantTipIds.includes(tip.id)) || victoryAnim > 0;
      const isAcceptingSpecimen =
        !tip.fixed &&
        ((selected && selected.kind === 'specimen') ||
          (drag && drag.isDragging && drag.kind === 'specimen'));

      const x = p.x - w / 2;
      const y = p.y - h / 2;

      ctx.save();

      // Glowing halo when clade inherits active trait or victory!
      if (isInheritedTip) {
        ctx.shadowColor = victoryAnim > 0 ? 'rgba(243, 215, 139, 0.85)' : 'rgba(138, 240, 190, 0.65)';
        ctx.shadowBlur = 18;
      } else if (isHinted) {
        ctx.shadowColor = 'rgba(255, 224, 130, 0.85)';
        ctx.shadowBlur = 16;
      }

      // Card plate
      this.roundRect(ctx, x, y, w, h, 10);
      if (specimenId) {
        const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
        if (status === 'invalid') {
          bgGrad.addColorStop(0, '#3D201D');
          bgGrad.addColorStop(1, '#281412');
        } else if (isInheritedTip) {
          bgGrad.addColorStop(0, '#224738');
          bgGrad.addColorStop(1, '#142D23');
        } else {
          bgGrad.addColorStop(0, '#1E3C31');
          bgGrad.addColorStop(1, '#132720');
        }
        ctx.fillStyle = bgGrad;
        ctx.fill();

        ctx.lineWidth = isHovered || isInheritedTip ? 2.2 : 1.5;
        ctx.strokeStyle =
          status === 'invalid'
            ? '#E06C5A'
            : isInheritedTip
              ? '#E8CA7A'
              : tip.fixed
                ? 'rgba(200, 162, 83, 0.72)'
                : '#C8A253';
        ctx.stroke();
      } else {
        ctx.fillStyle = isHovered
          ? 'rgba(200, 162, 83, 0.2)'
          : isAcceptingSpecimen
            ? 'rgba(200, 162, 83, 0.12)'
            : 'rgba(14, 30, 24, 0.82)';
        ctx.fill();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle =
          isHovered || isHinted
            ? '#F3D78B'
            : isAcceptingSpecimen
              ? '#E8CA7A'
              : 'rgba(200, 162, 83, 0.55)';
        ctx.lineWidth = isHovered || isHinted ? 2.2 : 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.shadowBlur = 0;

      // Pulsing hint border
      if (isHinted) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 5.2);
        this.roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 13);
        ctx.strokeStyle = `rgba(255, 224, 130, ${(0.35 + pulse * 0.6).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      if (specimenId) {
        const spec = SPECIMENS[specimenId];
        // Draw ivory fossil diagram in upper 70% of card
        const artSize = Math.min(w * 0.72, h * 0.66);
        drawFossilDiagram(ctx, specimenId, p.x, y + h * 0.41, artSize, {
          color: '#F4EFE6',
          accent: isInheritedTip ? '#F3D78B' : '#C8A253',
          glow: Boolean(isInheritedTip),
        });

        // Specimen name plaque at bottom of card
        ctx.fillStyle = 'rgba(11, 24, 19, 0.82)';
        this.roundRect(ctx, x + 5, y + h - 24, w - 10, 19, 5);
        ctx.fill();

        ctx.fillStyle = '#F4EFE6';
        ctx.font = '700 12px "Spectral", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(spec.name, p.x, y + h - 14);

        // Small brass inspect badge ("i") in top-right corner
        const bx = x + w - 13;
        const by = y + 13;
        ctx.beginPath();
        ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(18, 38, 31, 0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(200, 162, 83, 0.75)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#E8CA7A';
        ctx.font = '700 10px "Spectral", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('i', bx, by + 0.5);

        // Fixed brass pin dot in top-left if anchored
        if (tip.fixed) {
          ctx.beginPath();
          ctx.arc(x + 11, y + 11, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(200, 162, 83, 0.65)';
          ctx.fill();
        }
      } else {
        // Empty tip prompt
        ctx.fillStyle = 'rgba(232, 202, 122, 0.72)';
        ctx.font = '600 12px "Spectral", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isAcceptingSpecimen ? 'Drop Specimen' : 'Specimen Slot', p.x, p.y - 4);
        ctx.fillStyle = 'rgba(244, 239, 230, 0.45)';
        ctx.font = '400 10px "VarelaRound", sans-serif';
        ctx.fillText('Select from tray', p.x, p.y + 13);
      }

      // Glowing brass connection node at bottom center of tip card
      ctx.beginPath();
      ctx.arc(p.x, y + h, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isInheritedTip ? '#F3D78B' : '#C8A253';
      ctx.fill();
      ctx.strokeStyle = '#13261F';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    }
  }

  private drawParticlesAndRings(ctx: CanvasRenderingContext2D, state: RenderState): void {
    for (const r of state.rings) {
      const t = 1 - r.life / r.maxLife;
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius + (r.maxRadius - r.radius) * t, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 2.5 * (1 - t * 0.6);
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of state.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawDragGhost(ctx: CanvasRenderingContext2D, drag: DragPayload): void {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 14;
    if (drag.kind === 'trait') {
      const trait = TRAITS[drag.id as TraitId];
      const w = 148;
      const h = 34;
      this.roundRect(ctx, drag.x - w / 2, drag.y - h / 2, w, h, 8);
      ctx.fillStyle = 'rgba(28, 60, 48, 0.96)';
      ctx.fill();
      ctx.strokeStyle = '#F3D78B';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#F4EFE6';
      ctx.font = '600 13px "VarelaRound", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(trait.shortName, drag.x, drag.y + 0.5);
    } else {
      const spec = SPECIMENS[drag.id as SpecimenId];
      const w = 112;
      const h = 88;
      this.roundRect(ctx, drag.x - w / 2, drag.y - h / 2, w, h, 10);
      ctx.fillStyle = 'rgba(24, 52, 42, 0.96)';
      ctx.fill();
      ctx.strokeStyle = '#F3D78B';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.shadowBlur = 0;
      drawFossilDiagram(ctx, spec.id, drag.x, drag.y - 10, 62, {
        color: '#F4EFE6',
        accent: '#F3D78B',
        glow: true,
      });
      ctx.fillStyle = '#F4EFE6';
      ctx.font = '700 12px "Spectral", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.name, drag.x, drag.y + h / 2 - 14);
    }
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
