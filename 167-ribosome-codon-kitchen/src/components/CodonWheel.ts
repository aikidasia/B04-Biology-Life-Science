import Phaser from 'phaser';
import { BASE_COLORS, getAnticodon, lookupCodon, RNA_BASES } from '../data/biology';
import { RnaBase } from '../types';

export interface CodonWheelCallbacks {
  onSelectTick: (step: number) => void;
  onCodonComplete: (codon: string) => void;
}

export class CodonWheel extends Phaser.GameObjects.Container {
  private radius = 140;
  private gfx: Phaser.GameObjects.Graphics;
  private labelGroup: Phaser.GameObjects.Container;
  private hitZone: Phaser.GameObjects.Zone;

  private b1: RnaBase | null = null;
  private b2: RnaBase | null = null;
  private hintCodon: string | null = null;
  private highlightHint = false;
  private interactiveEnabled = true;

  private centerCodonText: Phaser.GameObjects.Text;
  private centerSubText: Phaser.GameObjects.Text;
  private callbacks: CodonWheelCallbacks;

  constructor(scene: Phaser.Scene, x: number, y: number, radius: number, callbacks: CodonWheelCallbacks) {
    super(scene, x, y);
    this.radius = radius;
    this.callbacks = callbacks;

    this.gfx = scene.add.graphics();
    this.labelGroup = scene.add.container(0, 0);

    this.centerCodonText = scene.add
      .text(0, -8, '---', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        color: '#ffffff',
        stroke: '#042029',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.centerSubText = scene.add
      .text(0, 12, '1st Ring', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        color: '#8ceeff',
      })
      .setOrigin(0.5);

    this.hitZone = scene.add
      .zone(0, 0, radius * 2.15, radius * 2.15)
      .setInteractive({ useHandCursor: true });

    this.hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.interactiveEnabled) return;
      const localX = pointer.x - this.x;
      const localY = pointer.y - this.y;
      this.handleTap(localX, localY);
    });

    this.add([this.gfx, this.labelGroup, this.centerCodonText, this.centerSubText, this.hitZone]);
    this.redraw();
  }

  public setWheelRadius(newRadius: number): void {
    this.radius = Math.max(84, newRadius);
    this.hitZone.setSize(this.radius * 2.15, this.radius * 2.15);
    this.hitZone.input?.hitArea?.setTo?.(
      -this.radius * 1.075,
      -this.radius * 1.075,
      this.radius * 2.15,
      this.radius * 2.15
    );
    this.centerCodonText.setFontSize(`${Math.max(13, Math.round(this.radius * 0.14))}px`);
    this.centerSubText.setFontSize(`${Math.max(10, Math.round(this.radius * 0.085))}px`);
    this.centerCodonText.setY(-Math.round(this.radius * 0.06));
    this.centerSubText.setY(Math.round(this.radius * 0.1));
    this.redraw();
  }

  public setHint(codon: string | null, showHint: boolean): void {
    this.hintCodon = codon;
    this.highlightHint = showHint;
    this.redraw();
  }

  public setEnabled(enabled: boolean): void {
    this.interactiveEnabled = enabled;
    this.setAlpha(enabled ? 1 : 0.65);
  }

  public resetSelection(): void {
    this.b1 = null;
    this.b2 = null;
    this.redraw();
  }

  public getSelectionString(): string {
    return `${this.b1 ?? '_'}${this.b2 ?? '_'}_`;
  }

  public inputBaseFromKeyboard(base: RnaBase): void {
    if (!this.interactiveEnabled) return;
    if (!this.b1) {
      this.b1 = base;
      this.callbacks.onSelectTick(1);
      this.redraw();
    } else if (!this.b2) {
      this.b2 = base;
      this.callbacks.onSelectTick(2);
      this.redraw();
    } else {
      const codon = `${this.b1}${this.b2}${base}`;
      this.callbacks.onSelectTick(3);
      this.b1 = null;
      this.b2 = null;
      this.redraw();
      this.callbacks.onCodonComplete(codon);
    }
  }

  private handleTap(lx: number, ly: number): void {
    const dist = Math.hypot(lx, ly);
    const r = this.radius;
    const hubR = r * 0.28;
    const r1 = r * 0.54;
    const r2 = r * 0.77;
    const r3 = r * 1.02;

    if (dist <= hubR) {
      if (this.b1 || this.b2) {
        this.resetSelection();
        this.callbacks.onSelectTick(0);
      }
      return;
    }
    if (dist > r3) return;

    // Angle in [0, 2*PI) starting from top (-PI/2) clockwise
    let angle = Math.atan2(ly, lx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;

    const qIdx = Math.floor((angle / (Math.PI * 2)) * 4) % 4;
    const qBase = RNA_BASES[qIdx];

    if (dist <= r1) {
      // Inner Ring: select 1st base
      this.b1 = qBase;
      this.b2 = null;
      this.callbacks.onSelectTick(1);
      this.redraw();
      return;
    }

    if (dist <= r2) {
      // Middle Ring: 4 sub-sectors per quadrant (16 total)
      // If b1 is already chosen and user taps inside b1's quadrant, or taps any quadrant directly:
      const subIdx = Math.floor(((angle % (Math.PI / 2)) / (Math.PI / 2)) * 4) % 4;
      this.b1 = qBase;
      this.b2 = RNA_BASES[subIdx];
      this.callbacks.onSelectTick(2);
      this.redraw();
      return;
    }

    // Outer Ring: when b1 & b2 are selected, the entire outer ring shows 4 giant easy-to-tap 3rd-base arcs
    // around the active quadrant (or full circle mapped cleanly) so mobile thumbs never struggle with 64 tiny slivers!
    if (this.b1 && this.b2) {
      const b3Idx = Math.floor((angle / (Math.PI * 2)) * 4) % 4;
      const b3 = RNA_BASES[b3Idx];
      const codon = `${this.b1}${this.b2}${b3}`;
      this.callbacks.onSelectTick(3);
      this.b1 = null;
      this.b2 = null;
      this.redraw();
      this.callbacks.onCodonComplete(codon);
    } else if (this.b1 && !this.b2) {
      // Friendly fallback: tapping outer ring picks 2nd base
      const subIdx = Math.floor(((angle % (Math.PI / 2)) / (Math.PI / 2)) * 4) % 4;
      this.b1 = qBase;
      this.b2 = RNA_BASES[subIdx];
      this.callbacks.onSelectTick(2);
      this.redraw();
    } else {
      // Friendly fallback: tapping outer ring before 1st base selects 1st base
      this.b1 = qBase;
      this.b2 = null;
      this.callbacks.onSelectTick(1);
      this.redraw();
    }
  }

  private drawWedge(
    innerR: number,
    outerR: number,
    startAngle: number,
    endAngle: number,
    fillColor: number,
    fillAlpha: number,
    strokeColor = 0x062530,
    strokeWidth = 2.5
  ): void {
    const g = this.gfx;
    const steps = Math.max(8, Math.ceil(((endAngle - startAngle) / (Math.PI * 2)) * 48));
    g.fillStyle(fillColor, fillAlpha);
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = startAngle + ((endAngle - startAngle) * i) / steps;
      const px = Math.cos(a) * outerR;
      const py = Math.sin(a) * outerR;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const a = startAngle + ((endAngle - startAngle) * i) / steps;
      g.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
    }
    g.closePath();
    g.fillPath();
    if (strokeWidth > 0) {
      g.lineStyle(strokeWidth, strokeColor, 0.95);
      g.strokePath();
    }
  }

  public redraw(): void {
    this.gfx.clear();
    this.labelGroup.removeAll(true);

    const r = this.radius;
    const hubR = r * 0.28;
    const r1 = r * 0.54;
    const r2 = r * 0.77;
    const r3 = r * 1.0;

    // Outer glowing halo plate
    this.gfx.fillStyle(0x051f29, 0.92);
    this.gfx.fillCircle(0, 0, r3 + 6);
    this.gfx.lineStyle(3, 0x22d3ee, 0.55);
    this.gfx.strokeCircle(0, 0, r3 + 5);

    const baseOffset = -Math.PI / 2;

    // 1. INNER RING (1st Base: U, C, A, G)
    for (let i = 0; i < 4; i++) {
      const base = RNA_BASES[i];
      const a0 = baseOffset + (i * Math.PI) / 2;
      const a1 = a0 + Math.PI / 2;
      const isSelected = this.b1 === base;
      const isHinted = this.highlightHint && !this.b1 && this.hintCodon?.[0] === base;
      const alpha = this.b1 ? (isSelected ? 1 : 0.28) : isHinted ? 1 : 0.88;
      this.drawWedge(
        hubR + 2,
        r1 - 2,
        a0 + 0.02,
        a1 - 0.02,
        BASE_COLORS[base],
        alpha,
        isSelected || isHinted ? 0xffffff : 0x05202a,
        isSelected || isHinted ? 3.5 : 2
      );

      const midA = (a0 + a1) / 2;
      const midR = (hubR + r1) / 2;
      const lbl = this.scene.add
        .text(Math.cos(midA) * midR, Math.sin(midA) * midR, base, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: `${Math.max(15, Math.round(r * 0.145))}px`,
          color: '#ffffff',
          stroke: '#05202a',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      if (this.b1 && !isSelected) lbl.setAlpha(0.45);
      this.labelGroup.add(lbl);
    }

    // 2. MIDDLE RING (2nd Base: 16 sectors, 4 per quadrant)
    for (let q = 0; q < 4; q++) {
      const qBase = RNA_BASES[q];
      const qStart = baseOffset + (q * Math.PI) / 2;
      const qActive = !this.b1 || this.b1 === qBase;

      for (let s = 0; s < 4; s++) {
        const sBase = RNA_BASES[s];
        const a0 = qStart + (s * Math.PI) / 8;
        const a1 = a0 + Math.PI / 8;
        const isSelected = this.b1 === qBase && this.b2 === sBase;
        const isHinted =
          this.highlightHint &&
          this.b1 === qBase &&
          !this.b2 &&
          this.hintCodon?.[0] === qBase &&
          this.hintCodon?.[1] === sBase;

        const alpha = isSelected
          ? 1
          : this.b1 && !this.b2 && qActive
          ? isHinted
            ? 1
            : 0.85
          : this.b2
          ? 0.22
          : 0.48;

        this.drawWedge(
          r1 + 2,
          r2 - 2,
          a0 + 0.012,
          a1 - 0.012,
          BASE_COLORS[sBase],
          alpha,
          isSelected || isHinted ? 0xffffff : 0x05202a,
          isSelected || isHinted ? 3 : 1.5
        );

        const midA = (a0 + a1) / 2;
        const midR = (r1 + r2) / 2;
        const lbl = this.scene.add
          .text(Math.cos(midA) * midR, Math.sin(midA) * midR, sBase, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: `${Math.max(10, Math.round(r * 0.09))}px`,
            color: '#ffffff',
            stroke: '#041d26',
            strokeThickness: 3,
          })
          .setOrigin(0.5);
        if (!qActive && !isSelected) lbl.setAlpha(0.32);
        this.labelGroup.add(lbl);
      }
    }

    // 3. OUTER RING (3rd Base + Amino Acid!)
    if (this.b1 && this.b2) {
      // Show 4 big, ultra-readable 3rd-base arcs with their exact Amino Acid name!
      for (let i = 0; i < 4; i++) {
        const b3 = RNA_BASES[i];
        const a0 = baseOffset + (i * Math.PI) / 2;
        const a1 = a0 + Math.PI / 2;
        const codon = `${this.b1}${this.b2}${b3}`;
        const aa = lookupCodon(codon);
        const isHinted = this.highlightHint && this.hintCodon === codon;

        this.drawWedge(
          r2 + 3,
          r3,
          a0 + 0.025,
          a1 - 0.025,
          aa.color,
          0.95,
          isHinted ? 0xffffff : 0x041d26,
          isHinted ? 4 : 2.5
        );

        const midA = (a0 + a1) / 2;
        const midR = (r2 + r3) / 2 + 1;
        const lbl = this.scene.add
          .text(Math.cos(midA) * midR, Math.sin(midA) * midR, `${b3}: ${aa.code}`, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: `${Math.max(11, Math.round(r * 0.095))}px`,
            color: '#ffffff',
            stroke: '#041d26',
            strokeThickness: 4,
          })
          .setOrigin(0.5);
        this.labelGroup.add(lbl);
      }
    } else {
      // Idle decorative outer ring showing amino acid ring markings
      for (let i = 0; i < 16; i++) {
        const a0 = baseOffset + (i * Math.PI) / 8;
        const a1 = a0 + Math.PI / 8;
        const qBase = RNA_BASES[Math.floor(i / 4)];
        const sBase = RNA_BASES[i % 4];
        const sampleAA = lookupCodon(`${qBase}${sBase}U`);
        this.drawWedge(r2 + 2, r3, a0 + 0.01, a1 - 0.01, sampleAA.color, 0.35, 0x05202a, 1.2);
      }
      // Subtle ring labels at cardinal points
      const ringTag = this.scene.add
        .text(0, -(r2 + r3) / 2, '3rd Base Ring', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: `${Math.max(10, Math.round(r * 0.08))}px`,
          color: '#cffafe',
          stroke: '#041d26',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      this.labelGroup.add(ringTag);
    }

    // Center Hub
    this.gfx.fillStyle(0x072d3b, 1);
    this.gfx.fillCircle(0, 0, hubR);
    this.gfx.lineStyle(3, 0x38bdf8, 0.9);
    this.gfx.strokeCircle(0, 0, hubR);

    if (!this.b1) {
      this.centerCodonText.setText('CODON');
      this.centerSubText.setText('Tap 1st');
    } else if (!this.b2) {
      this.centerCodonText.setText(`${this.b1}_ _`);
      this.centerSubText.setText('Tap 2nd');
    } else {
      const anti = getAnticodon(`${this.b1}${this.b2}U`).slice(0, 2);
      this.centerCodonText.setText(`${this.b1}${this.b2}_`);
      this.centerSubText.setText(`tRNA:${anti}_`);
    }
  }
}
