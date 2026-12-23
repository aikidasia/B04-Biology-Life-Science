import Phaser from 'phaser';
import { ClinicEngine } from './ClinicEngine';
import { PatientRecord } from './types';

interface SpecimenEntity {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  rotSpeed: number;
  phase: number;
  baseScale: number;
}

interface BurstParticle {
  gfx: Phaser.GameObjects.Arc | Phaser.GameObjects.Text;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export class MicroscopeScene extends Phaser.Scene {
  private engine!: ClinicEngine;
  private benchBg!: Phaser.GameObjects.Image;
  private scopeRing!: Phaser.GameObjects.Image;
  private lensWellGfx!: Phaser.GameObjects.Graphics;
  private reticleGfx!: Phaser.GameObjects.Graphics;
  private cycleGfx!: Phaser.GameObjects.Graphics;
  private dropHighlightGfx!: Phaser.GameObjects.Graphics;
  private scanLineGfx!: Phaser.GameObjects.Graphics;
  private specimenContainer!: Phaser.GameObjects.Container;
  private maskGfx!: Phaser.GameObjects.Graphics;
  private lensMask!: Phaser.Display.Masks.GeometryMask;

  private specimens: SpecimenEntity[] = [];
  private particles: BurstParticle[] = [];

  private scopeX = 640;
  private scopeY = 360;
  private scopeRadius = 155;
  private dropHover = false;
  private focusProgress = 1;
  private scanAnim = 0;
  private elapsed = 0;
  private currentPatient: PatientRecord | null = null;
  private flashAlpha = 0;
  private flashColor = 0x22e58b;

  private boundResize?: (gameSize: Phaser.Structs.Size) => void;
  private boundPatientLoaded?: (patient: PatientRecord | null) => void;
  private boundTreatmentVfx?: (vfxType: string, patient: PatientRecord) => void;

  constructor() {
    super({ key: 'MicroscopeScene' });
  }

  public bindEngine(engine: ClinicEngine): void {
    this.engine = engine;
  }

  public setDropHover(active: boolean): void {
    this.dropHover = active;
  }

  public isPointOverStage(clientX: number, clientY: number): boolean {
    const dx = clientX - this.scopeX;
    const dy = clientY - this.scopeY;
    return Math.hypot(dx, dy) <= this.scopeRadius * 1.45;
  }

  public preload(): void {
    this.load.image('lab_bench', 'assets/backgrounds/lab_bench.png');
    this.load.image('microscope_ring', 'assets/sprites/microscope_ring.png');
    this.load.image('bacteria_rod', 'assets/sprites/bacteria_rod.png');
    this.load.image('bacteria_coccus', 'assets/sprites/bacteria_coccus.png');
    this.load.image('virus_phage', 'assets/sprites/virus_phage.png');
    this.load.image('virus_spiked', 'assets/sprites/virus_spiked.png');
    this.load.image('virus_diamond', 'assets/sprites/virus_diamond.png');
  }

  public create(): void {
    this.specimens = [];
    this.particles = [];
    this.elapsed = 0;
    this.focusProgress = 1;

    // Lab bench background
    this.benchBg = this.add.image(0, 0, 'lab_bench').setOrigin(0.5, 0.5).setDepth(0);

    // Microscope bezel ring
    this.scopeRing = this.add.image(0, 0, 'microscope_ring').setOrigin(0.5, 0.5).setDepth(2);

    // Illuminated circular optical well
    this.lensWellGfx = this.add.graphics().setDepth(3);

    // Mask for circular specimen lens
    this.maskGfx = this.make.graphics();
    this.lensMask = this.maskGfx.createGeometryMask();

    // Host cell & cycle visual cues layer (masked inside lens)
    this.cycleGfx = this.add.graphics().setDepth(4);
    this.cycleGfx.setMask(this.lensMask);

    // Live specimen sprites container (masked inside lens)
    this.specimenContainer = this.add.container(0, 0).setDepth(5);
    this.specimenContainer.setMask(this.lensMask);

    // AI scan sweep line (masked inside lens)
    this.scanLineGfx = this.add.graphics().setDepth(6);
    this.scanLineGfx.setMask(this.lensMask);

    // Crisp optical reticle + magnification rings
    this.reticleGfx = this.add.graphics().setDepth(7);

    // Drag-and-drop glowing halo
    this.dropHighlightGfx = this.add.graphics().setDepth(8);

    // Layout once now and on every resize
    this.layout(this.scale.width, this.scale.height);
    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    // Wire ClinicEngine events
    this.boundPatientLoaded = (patient: PatientRecord | null) => {
      this.loadSpecimen(patient);
    };
    this.boundTreatmentVfx = (vfxType: string, patient: PatientRecord) => {
      this.playTreatmentVfx(vfxType, patient);
    };

    if (this.engine) {
      this.engine.on('patientLoaded', this.boundPatientLoaded);
      this.engine.on('treatmentVfx', this.boundTreatmentVfx);
      if (this.engine.screen === 'title') {
        this.populateTitleDemo();
      } else {
        this.loadSpecimen(this.engine.getActivePatient());
      }
    } else {
      this.populateTitleDemo();
    }

    this.events.once('shutdown', () => {
      if (this.boundResize) this.scale.off('resize', this.boundResize);
      if (this.engine) {
        if (this.boundPatientLoaded) this.engine.off('patientLoaded', this.boundPatientLoaded);
        if (this.boundTreatmentVfx) this.engine.off('treatmentVfx', this.boundTreatmentVfx);
      }
    });
  }

  private layout(w: number, h: number): void {
    const cx = w * 0.5;
    // Slight downward offset to clear top telemetry bar
    const cy = h * 0.52;
    this.scopeX = cx;
    this.scopeY = cy;

    // Cover background proportionally
    const bgTex = this.textures.get('lab_bench').getSourceImage();
    const bgScale = Math.max(w / (bgTex.width || 2048), h / (bgTex.height || 1024));
    this.benchBg.setPosition(cx, h * 0.5).setScale(bgScale);

    // Fit microscope ring cleanly between left/right panels
    const sideAllowance = w < 960 ? 450 : 610;
    const availW = Math.max(200, w - sideAllowance);
    const availH = Math.max(190, h - 140);
    const ringDiameter = Math.min(availW, availH, 440);
    const ringScale = ringDiameter / 512;

    this.scopeRing.setPosition(cx, cy).setScale(ringScale);
    // Inner dark well of microscope_ring.png is ~315/512 of diameter
    this.scopeRadius = (ringDiameter * 0.61) * 0.5;

    this.specimenContainer.setPosition(cx, cy);

    // Update circular geometry mask
    this.maskGfx.clear();
    this.maskGfx.fillStyle(0xffffff, 1);
    this.maskGfx.fillCircle(cx, cy, this.scopeRadius - 2);

    this.drawLensAndReticle();
  }

  private drawLensAndReticle(): void {
    const cx = this.scopeX;
    const cy = this.scopeY;
    const r = this.scopeRadius;

    // Optical well gradient look
    const accent = this.currentPatient ? this.currentPatient.pathogen.accentColor : 0x38e8f5;
    this.lensWellGfx.clear();
    this.lensWellGfx.fillStyle(0x04131c, 1);
    this.lensWellGfx.fillCircle(cx, cy, r);
    this.lensWellGfx.fillStyle(accent, 0.08);
    this.lensWellGfx.fillCircle(cx, cy, r * 0.88);
    this.lensWellGfx.fillStyle(accent, 0.06);
    this.lensWellGfx.fillCircle(cx, cy, r * 0.55);

    // Reticle crosshairs & calibration rings
    this.reticleGfx.clear();
    this.reticleGfx.lineStyle(1.5, 0x38e8f5, 0.28);
    this.reticleGfx.strokeCircle(cx, cy, r - 2);
    this.reticleGfx.lineStyle(1, 0x38e8f5, 0.16);
    this.reticleGfx.strokeCircle(cx, cy, r * 0.62);
    this.reticleGfx.strokeCircle(cx, cy, r * 0.28);

    // Crosshair lines with open center
    this.reticleGfx.beginPath();
    this.reticleGfx.moveTo(cx - r + 8, cy);
    this.reticleGfx.lineTo(cx - 14, cy);
    this.reticleGfx.moveTo(cx + 14, cy);
    this.reticleGfx.lineTo(cx + r - 8, cy);
    this.reticleGfx.moveTo(cx, cy - r + 8);
    this.reticleGfx.lineTo(cx, cy - 14);
    this.reticleGfx.moveTo(cx, cy + 14);
    this.reticleGfx.lineTo(cx, cy + r - 8);
    this.reticleGfx.strokePath();
  }

  private clearSpecimens(): void {
    for (const s of this.specimens) {
      s.sprite.destroy();
    }
    this.specimens = [];
    this.cycleGfx.clear();
  }

  private populateTitleDemo(): void {
    this.clearSpecimens();
    this.currentPatient = null;
    const keys = ['bacteria_rod', 'virus_phage', 'bacteria_coccus', 'virus_spiked', 'virus_diamond'];
    const r = this.scopeRadius * 0.55;
    keys.forEach((key, idx) => {
      const ang = (idx / keys.length) * Math.PI * 2;
      const bx = Math.cos(ang) * r * 0.72;
      const by = Math.sin(ang) * r * 0.72;
      const sprite = this.add.image(bx, by, key).setOrigin(0.5);
      const scale = (this.scopeRadius / 155) * 0.34;
      sprite.setScale(scale);
      this.specimenContainer.add(sprite);
      this.specimens.push({
        sprite,
        baseX: bx,
        baseY: by,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.5) * 16,
        rotSpeed: (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2,
        baseScale: scale,
      });
    });
    this.drawLensAndReticle();
  }

  public loadSpecimen(patient: PatientRecord | null): void {
    this.clearSpecimens();
    this.currentPatient = patient;
    this.focusProgress = 0;
    this.scanAnim = 0;

    if (!patient) {
      this.drawLensAndReticle();
      return;
    }

    const p = patient.pathogen;
    const count = p.kind === 'bacteria' ? 4 : p.cycle === 'lytic' ? 6 : 4;
    const scaleFactor = this.scopeRadius / 155;

    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const dist = i === 0 ? this.scopeRadius * 0.14 : this.scopeRadius * (0.38 + Math.random() * 0.25);
      const bx = Math.cos(ang) * dist;
      const by = Math.sin(ang) * dist;
      const sprite = this.add.image(bx, by, p.spriteKey).setOrigin(0.5);
      const baseScale =
        scaleFactor *
        (i === 0 ? 0.46 : 0.3 + Math.random() * 0.1) *
        (p.kind === 'bacteria' ? 1.05 : 0.98);
      sprite.setScale(baseScale * 0.5);
      sprite.setAlpha(0.2);
      this.specimenContainer.add(sprite);

      this.specimens.push({
        sprite,
        baseX: bx,
        baseY: by,
        vx: (Math.random() - 0.5) * (p.cycle === 'lytic' ? 28 : 16),
        vy: (Math.random() - 0.5) * (p.cycle === 'lytic' ? 28 : 16),
        rotSpeed: (Math.random() - 0.5) * (p.kind === 'bacteria' ? 0.35 : 0.65),
        phase: Math.random() * Math.PI * 2,
        baseScale,
      });
    }

    this.drawLensAndReticle();
  }

  private playTreatmentVfx(vfxType: string, _patient: PatientRecord): void {
    const cx = this.scopeX;
    const cy = this.scopeY;
    const r = this.scopeRadius * 0.72;

    if (vfxType === 'cure_antibiotic') {
      this.flashColor = 0x22e58b;
      this.flashAlpha = 0.42;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        const spd = 45 + Math.random() * 75;
        const dot = this.add.circle(cx, cy, 4 + Math.random() * 4, 0x22e58b, 0.95).setDepth(9);
        this.particles.push({ gfx: dot, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0, maxLife: 0.65 });
      }
    } else if (vfxType === 'cure_vaccine') {
      this.flashColor = 0x38e8f5;
      this.flashAlpha = 0.42;
      // Y-shaped antibody swarm neutralizing viral spikes!
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const sx = cx + Math.cos(ang) * r;
        const sy = cy + Math.sin(ang) * r;
        const ab = this.add
          .text(sx, sy, 'Y', {
            fontFamily: 'Space Mono, monospace',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#38e8f5',
          })
          .setOrigin(0.5)
          .setDepth(9);
        this.particles.push({
          gfx: ab,
          vx: -Math.cos(ang) * 95,
          vy: -Math.sin(ang) * 95,
          life: 0,
          maxLife: 0.68,
        });
      }
    } else if (vfxType === 'cure_antiviral') {
      this.flashColor = 0xfbbf24;
      this.flashAlpha = 0.36;
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const spd = 40 + Math.random() * 55;
        const dot = this.add.circle(cx, cy, 5, 0xfbbf24, 0.9).setDepth(9);
        this.particles.push({ gfx: dot, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0, maxLife: 0.6 });
      }
    } else {
      // Failure / Resistance spike crimson flash + camera shake
      this.flashColor = 0xff4d6d;
      this.flashAlpha = 0.52;
      this.cameras.main.shake(180, 0.006);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const dot = this.add.circle(cx, cy, 4, 0xff4d6d, 0.9).setDepth(9);
        this.particles.push({
          gfx: dot,
          vx: Math.cos(ang) * 80,
          vy: Math.sin(ang) * 80,
          life: 0,
          maxLife: 0.45,
        });
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    // Drive deterministic clinic simulation
    if (this.engine) {
      this.engine.step(dt);
    }

    // Focus zoom-in animation on new slide
    if (this.focusProgress < 1) {
      this.focusProgress = Math.min(1, this.focusProgress + dt * 3.2);
    }

    // Animate specimens organically inside circular lens
    const maxDrift = this.scopeRadius * 0.72;
    const isLytic = this.currentPatient?.pathogen.cycle === 'lytic';
    for (const s of this.specimens) {
      s.baseX += s.vx * dt;
      s.baseY += s.vy * dt;
      const dist = Math.hypot(s.baseX, s.baseY);
      if (dist > maxDrift) {
        const nx = s.baseX / dist;
        const ny = s.baseY / dist;
        s.baseX = nx * maxDrift;
        s.baseY = ny * maxDrift;
        s.vx = -s.vx * 0.9;
        s.vy = -s.vy * 0.9;
      }

      const wobbleX = Math.sin(this.elapsed * 2.3 + s.phase) * 4;
      const wobbleY = Math.cos(this.elapsed * 1.9 + s.phase) * 4;
      s.sprite.setPosition(s.baseX + wobbleX, s.baseY + wobbleY);
      s.sprite.rotation += s.rotSpeed * dt;

      const pulse = 1 + Math.sin(this.elapsed * (isLytic ? 6.5 : 3.0) + s.phase) * 0.055;
      const easedFocus = 0.65 + 0.35 * this.focusProgress;
      s.sprite.setScale(s.baseScale * pulse * easedFocus);
      s.sprite.setAlpha(0.25 + 0.75 * this.focusProgress);
    }

    // Draw live viral cycle cues (Lytic host cell burst vs Lysogenic dormant ring) or bacterial wall aura
    this.cycleGfx.clear();
    if (this.currentPatient) {
      const p = this.currentPatient.pathogen;
      const cx = this.scopeX;
      const cy = this.scopeY;
      if (p.kind === 'virus' && p.cycle === 'lytic') {
        // Pulsing host membrane bursting with active viral replication!
        const burst = (this.elapsed * 0.75) % 1;
        const hr = this.scopeRadius * (0.28 + burst * 0.45);
        this.cycleGfx.lineStyle(2.5, 0xff4d6d, (1 - burst) * 0.75);
        this.cycleGfx.strokeCircle(cx, cy, hr);
        this.cycleGfx.lineStyle(1.5, 0xfbbf24, (1 - burst) * 0.5);
        this.cycleGfx.strokeCircle(cx, cy, hr * 0.72);
      } else if (p.kind === 'virus' && p.cycle === 'lysogenic') {
        // Calm host cell with integrated dormant viral DNA ring
        const hr = this.scopeRadius * 0.56;
        const pulse = 0.55 + Math.sin(this.elapsed * 2.2) * 0.15;
        this.cycleGfx.lineStyle(2, 0xa855f7, 0.35);
        this.cycleGfx.strokeCircle(cx, cy, hr);
        this.cycleGfx.lineStyle(3, 0xf048b8, pulse);
        this.cycleGfx.strokeCircle(cx, cy, hr * 0.36);
      } else if (p.kind === 'bacteria') {
        // Soft emerald bio-luminescence halo
        const pulse = 0.12 + Math.sin(this.elapsed * 2.5) * 0.05;
        this.cycleGfx.fillStyle(0x22e58b, pulse);
        this.cycleGfx.fillCircle(cx, cy, this.scopeRadius * 0.68);
      }
    }

    // AI Sample Scanner sweep line
    this.scanLineGfx.clear();
    if (this.currentPatient && this.engine && this.engine.upgrades.scanner > 0) {
      this.scanAnim = (this.scanAnim + dt * 0.75) % 1;
      const y = this.scopeY - this.scopeRadius + this.scanAnim * this.scopeRadius * 2;
      this.scanLineGfx.lineStyle(2, 0x38e8f5, 0.55);
      this.scanLineGfx.beginPath();
      this.scanLineGfx.moveTo(this.scopeX - this.scopeRadius, y);
      this.scanLineGfx.lineTo(this.scopeX + this.scopeRadius, y);
      this.scanLineGfx.strokePath();
    }

    // Drop highlight + treatment flash
    this.dropHighlightGfx.clear();
    if (this.dropHover) {
      const pulse = 0.65 + Math.sin(this.elapsed * 10) * 0.25;
      this.dropHighlightGfx.lineStyle(5, 0x38e8f5, pulse);
      this.dropHighlightGfx.strokeCircle(this.scopeX, this.scopeY, this.scopeRadius + 10);
    }
    if (this.flashAlpha > 0.01) {
      this.dropHighlightGfx.fillStyle(this.flashColor, this.flashAlpha);
      this.dropHighlightGfx.fillCircle(this.scopeX, this.scopeY, this.scopeRadius);
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.45);
    }

    // Update treatment particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        pt.gfx.destroy();
        this.particles.splice(i, 1);
      } else {
        pt.gfx.x += pt.vx * dt;
        pt.gfx.y += pt.vy * dt;
        pt.gfx.setAlpha(1 - pt.life / pt.maxLife);
      }
    }
  }
}
