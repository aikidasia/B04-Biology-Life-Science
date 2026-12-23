import Phaser from 'phaser';
import { soundManager } from '../audio';
import { STAGES } from '../levels';
import { EcosystemSimulation, StageResult } from '../simulation';
import { EnergyLink, SaveData, SpeciesRuntime, TrophicRole } from '../types';

const ROLE_COLORS: Record<TrophicRole, number> = {
  sun: 0xd9961f,
  producer: 0x35824b,
  herbivore: 0x327599,
  carnivore: 0xb33d2e,
  decomposer: 0x7d4c8c,
};

const ROLE_LABELS: Record<TrophicRole, string> = {
  sun: 'SUN',
  producer: 'PRODUCER',
  herbivore: 'HERBIVORE',
  carnivore: 'CARNIVORE',
  decomposer: 'DECOMPOSER',
};

interface CardVisual {
  id: string;
  container: Phaser.GameObjects.Container;
  bgGfx: Phaser.GameObjects.Graphics;
  barGfx: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  nameText: Phaser.GameObjects.Text;
  roleText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GameSceneCallbacks {
  getSave: () => SaveData;
  onHudUpdate: (sim: EcosystemSimulation) => void;
  onToast: (text: string, style?: 'normal' | 'warn' | 'good') => void;
  onStageComplete: (result: StageResult, sim: EcosystemSimulation) => void;
}

export class GameScene extends Phaser.Scene {
  public sim!: EcosystemSimulation;
  public currentStageIndex = 0;

  private callbacks!: GameSceneCallbacks;
  private bg!: Phaser.GameObjects.Image;
  private linksGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private droneSprite: Phaser.GameObjects.Image | null = null;
  private cards = new Map<string, CardVisual>();

  private selectedFromId: string | null = null;
  private draggingFromId: string | null = null;
  private dragPointerPos = new Phaser.Math.Vector2();
  private hoveredCardId: string | null = null;

  private animTime = 0;
  private weatherParticles: Array<{ x: number; y: number; vx: number; vy: number; r: number }> = [];
  private popups: Array<{ text: Phaser.GameObjects.Text; vy: number; life: number }> = [];

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data: { stageIndex?: number; callbacks: GameSceneCallbacks }): void {
    this.currentStageIndex = data?.stageIndex ?? 0;
    this.callbacks = data.callbacks;
  }

  public create(): void {
    this.cards.clear();
    this.selectedFromId = null;
    this.draggingFromId = null;
    this.hoveredCardId = null;
    this.popups = [];
    this.animTime = 0;

    // Background parchment desk
    this.bg = this.add.image(0, 0, 'desk_parchment').setOrigin(0.5, 0.5).setDepth(0);

    // Energy links & preview graphics layer
    this.linksGfx = this.add.graphics().setDepth(5);
    // Disruption weather & floating effects layer
    this.fxGfx = this.add.graphics().setDepth(30);

    // Weather particles pool
    this.weatherParticles = [];
    for (let i = 0; i < 48; i++) {
      this.weatherParticles.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.15,
        vy: 0.1 + Math.random() * 0.25,
        r: 2 + Math.random() * 3,
      });
    }

    // Eco-drone sprite (visible when upgraded)
    this.droneSprite = this.add
      .image(0, 0, 'eco_drone')
      .setDepth(26)
      .setVisible(false);

    // Initialize simulation for selected stage
    const stage = STAGES[this.currentStageIndex] ?? STAGES[0];
    this.sim = new EcosystemSimulation(stage, this.callbacks.getSave().upgrades);
    this.rebuildCards();

    // Pointer listeners for drag-to-connect and click-to-sever links
    this.input.mouse?.disableContextMenu();

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.dragPointerPos.set(pointer.x, pointer.y);
      this.hoveredCardId = this.findCardAt(pointer.x, pointer.y);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      soundManager.unlockAndStartBgm();
      this.dragPointerPos.set(pointer.x, pointer.y);

      const hitCard = this.findCardAt(pointer.x, pointer.y);
      if (hitCard) {
        if (pointer.rightButtonDown()) {
          // Right-click on card cancels selection
          this.selectedFromId = null;
          this.draggingFromId = null;
          return;
        }
        if (this.selectedFromId && this.selectedFromId !== hitCard) {
          // Click-to-connect completion!
          this.attemptConnect(this.selectedFromId, hitCard);
          this.selectedFromId = null;
          this.draggingFromId = null;
        } else {
          this.draggingFromId = hitCard;
          this.selectedFromId = hitCard;
          soundManager.play('click');
        }
        return;
      }

      // Otherwise check if user clicked an existing energy link to sever it!
      const hitLink = this.findLinkAt(pointer.x, pointer.y);
      if (hitLink) {
        const wasInvasive = hitLink.isInvasiveSiphon;
        this.sim.removeLink(hitLink.id);
        soundManager.play('disconnect');
        this.spawnPopup(pointer.x, pointer.y, wasInvasive ? 'Siphon Severed!' : 'Link Severed', wasInvasive ? '#2d7a4d' : '#8b4513');
        if (wasInvasive) {
          this.syncCardsWithSim();
          this.callbacks.onToast('Invasive Viper driven off!', 'good');
        }
        this.selectedFromId = null;
        this.draggingFromId = null;
        return;
      }

      // Clicked empty parchment — clear selection
      this.selectedFromId = null;
      this.draggingFromId = null;
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingFromId) return;
      const targetCard = this.findCardAt(pointer.x, pointer.y);
      if (targetCard && targetCard !== this.draggingFromId) {
        this.attemptConnect(this.draggingFromId, targetCard);
        this.selectedFromId = null;
      }
      this.draggingFromId = null;
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.toggleSimulation();
    });
    this.input.keyboard?.on('keydown-ESC', () => {
      this.selectedFromId = null;
      this.draggingFromId = null;
    });

    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.callbacks.onHudUpdate(this.sim);
  }

  public loadStage(stageIndex: number): void {
    this.currentStageIndex = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
    const stage = STAGES[this.currentStageIndex];
    this.sim.reset(stage, this.callbacks.getSave().upgrades);
    this.selectedFromId = null;
    this.draggingFromId = null;
    this.rebuildCards();
    this.layout(this.scale.width, this.scale.height);
    this.callbacks.onHudUpdate(this.sim);
  }

  public toggleSimulation(): void {
    if (this.sim.finished) return;
    this.sim.running = !this.sim.running;
    soundManager.play('click');
    if (this.sim.running) {
      this.callbacks.onToast('Simulation running! Watch energy pulses & respond to disruptions.', 'good');
    } else {
      this.callbacks.onToast('Simulation paused. Wire or adjust your food web.', 'normal');
    }
    this.callbacks.onHudUpdate(this.sim);
  }

  public toggleSpeed(): void {
    this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 2 : 1;
    soundManager.play('click');
    this.callbacks.onHudUpdate(this.sim);
  }

  public clearLinks(): void {
    this.sim.clearPlayerLinks();
    soundManager.play('disconnect');
    this.callbacks.onHudUpdate(this.sim);
  }

  public plantSeedBankProducer(): void {
    const added = this.sim.plantResilientSeed();
    if (!added) return;
    soundManager.play('upgrade');
    this.syncCardsWithSim();
    this.layout(this.scale.width, this.scale.height);
    this.callbacks.onToast(`Planted ${added.def.name} (drought & fire resilient)!`, 'good');
    this.callbacks.onHudUpdate(this.sim);
  }

  public refreshUpgrades(): void {
    this.sim.upgrades = { ...this.callbacks.getSave().upgrades };
    this.callbacks.onHudUpdate(this.sim);
  }

  public stepDeterministic(seconds: number): void {
    const dt = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const step = Math.min(dt, remaining);
      this.stepSim(step);
      remaining -= step;
    }
  }

  private attemptConnect(fromId: string, toId: string): void {
    const res = this.sim.addLink(fromId, toId);
    if (res.valid) {
      soundManager.play('connect');
      const toCard = this.cards.get(toId);
      if (toCard) {
        this.spawnPopup(toCard.x, toCard.y - toCard.h * 0.55, res.reason, '#266b41');
      }
      this.callbacks.onToast(res.reason, 'good');
    } else {
      soundManager.play('invalid');
      this.callbacks.onToast(res.reason, 'warn');
    }
    this.callbacks.onHudUpdate(this.sim);
  }

  private rebuildCards(): void {
    for (const cv of this.cards.values()) {
      cv.container.destroy(true);
    }
    this.cards.clear();
    this.syncCardsWithSim();
  }

  private syncCardsWithSim(): void {
    // Remove cards that left the simulation (e.g. banished invasive)
    for (const [id, cv] of this.cards.entries()) {
      if (!this.sim.species.has(id)) {
        cv.container.destroy(true);
        this.cards.delete(id);
      }
    }

    // Add any newly spawned cards (invasive viper, seed bank producer)
    for (const [id, rt] of this.sim.species.entries()) {
      if (!this.cards.has(id)) {
        this.createCardVisual(rt);
      }
    }
  }

  private createCardVisual(rt: SpeciesRuntime): void {
    const container = this.add.container(0, 0).setDepth(12);
    const bgGfx = this.add.graphics();
    const barGfx = this.add.graphics();
    const sprite = this.add.image(0, -6, rt.def.spriteKey);

    const roleText = this.add
      .text(0, 0, rt.def.isInvasive ? 'INVASIVE' : ROLE_LABELS[rt.def.role], {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#fdf9ef',
      })
      .setOrigin(0.5, 0.5);

    const nameText = this.add
      .text(0, 0, rt.def.name, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2c2116',
      })
      .setOrigin(0.5, 0.5);

    const statusText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#4a3a28',
      })
      .setOrigin(0.5, 0.5);

    container.add([bgGfx, sprite, roleText, nameText, barGfx, statusText]);

    this.cards.set(rt.def.id, {
      id: rt.def.id,
      container,
      bgGfx,
      barGfx,
      sprite,
      nameText,
      roleText,
      statusText,
      x: 0,
      y: 0,
      w: 112,
      h: 132,
    });
  }

  private layout(w: number, h: number): void {
    if (!this.bg || !this.bg.scene) return;
    const scale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg
      .setPosition(w * 0.5, h * 0.5)
      .setScale(scale)
      .setTint(this.sim?.stage?.tintHex ?? 0xf4e8c8);

    // Playable safe area between top HUD and bottom dock
    const compact = w < 900 || h < 500;
    const padTop = compact ? 64 : 84;
    const padBottom = compact ? 58 : 76;
    const padX = compact ? 44 : 74;

    const areaW = Math.max(240, w - padX * 2);
    const areaH = Math.max(180, h - padTop - padBottom);

    // Scale card dimensions smoothly to viewport
    const cardW = Phaser.Math.Clamp(Math.round(Math.min(areaW * 0.125, areaH * 0.25)), 84, 128);
    const cardH = Math.round(cardW * 1.18);

    for (const [id, cv] of this.cards.entries()) {
      const rt = this.sim.species.get(id);
      if (!rt) continue;
      cv.w = cardW;
      cv.h = cardH;
      cv.x = padX + rt.def.xNorm * areaW;
      cv.y = padTop + rt.def.yNorm * areaH;
      cv.container.setPosition(cv.x, cv.y);

      const spriteSize = cardW * 0.64;
      cv.sprite.setDisplaySize(spriteSize, spriteSize);
      cv.sprite.setPosition(0, -cardH * 0.08);

      cv.roleText.setPosition(0, -cardH * 0.42);
      cv.roleText.setFontSize(compact ? '9px' : '10px');

      cv.nameText.setPosition(0, cardH * 0.24);
      cv.nameText.setFontSize(compact ? '11px' : '13px');

      cv.statusText.setPosition(0, cardH * 0.45);
      cv.statusText.setFontSize(compact ? '9px' : '10px');
    }

    if (this.droneSprite) {
      const droneSize = compact ? 44 : 58;
      this.droneSprite.setDisplaySize(droneSize, droneSize);
    }
  }

  private findCardAt(px: number, py: number): string | null {
    for (const [id, cv] of this.cards.entries()) {
      if (
        px >= cv.x - cv.w * 0.54 &&
        px <= cv.x + cv.w * 0.54 &&
        py >= cv.y - cv.h * 0.54 &&
        py <= cv.y + cv.h * 0.54
      ) {
        return id;
      }
    }
    return null;
  }

  private getLinkCurve(link: EnergyLink): Phaser.Curves.QuadraticBezier | null {
    const a = this.cards.get(link.fromId);
    const b = this.cards.get(link.toId);
    if (!a || !b) return null;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;

    // Gentle botanical arc curvature; invert if returning from decomposer so loops never overlap
    const fromRole = this.sim.species.get(link.fromId)?.def.role;
    const bend = (fromRole === 'decomposer' ? -1 : 1) * Math.min(46, dist * 0.16);

    const mx = (a.x + b.x) * 0.5 + nx * bend;
    const my = (a.y + b.y) * 0.5 + ny * bend;

    return new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(a.x, a.y),
      new Phaser.Math.Vector2(mx, my),
      new Phaser.Math.Vector2(b.x, b.y)
    );
  }

  private findLinkAt(px: number, py: number): EnergyLink | null {
    const threshold = 18;
    for (const link of this.sim.links) {
      const curve = this.getLinkCurve(link);
      if (!curve) continue;
      for (let i = 2; i <= 14; i++) {
        const pt = curve.getPoint(i / 16);
        if (Math.hypot(pt.x - px, pt.y - py) <= threshold) {
          return link;
        }
      }
    }
    return null;
  }

  private spawnPopup(x: number, y: number, label: string, colorHex: string): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: colorHex,
        backgroundColor: 'rgba(250,244,230,0.88)',
        padding: { left: 6, right: 6, top: 2, bottom: 2 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(40);
    this.popups.push({ text: txt, vy: -34, life: 1.35 });
  }

  private stepSim(dt: number): void {
    const { events, result } = this.sim.step(dt);

    if (events.length > 0) {
      this.syncCardsWithSim();
      this.layout(this.scale.width, this.scale.height);

      for (const ev of events) {
        if (ev.type === 'disruption_start') {
          soundManager.play('warning');
          this.callbacks.onToast(`${ev.title}: ${ev.detail}`, 'warn');
        } else if (ev.type === 'disruption_end') {
          this.callbacks.onToast(`${ev.title} — ${ev.detail}`, 'good');
        } else if (ev.type === 'mutation') {
          soundManager.play('mutation');
          this.callbacks.onToast(`${ev.title} ${ev.detail}`, 'good');
          if (ev.speciesId) {
            const cv = this.cards.get(ev.speciesId);
            if (cv) this.spawnPopup(cv.x, cv.y - cv.h * 0.55, `★ ${ev.title}`, '#b87a14');
          }
        } else if (ev.type === 'warning') {
          soundManager.play('warning');
          this.callbacks.onToast(ev.detail, 'warn');
        }
      }
    }

    if (result) {
      soundManager.play(result.won ? 'victory' : 'warning');
      this.callbacks.onStageComplete(result, this.sim);
    }

    this.callbacks.onHudUpdate(this.sim);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.animTime += dt;

    if (this.sim.running && !this.sim.finished) {
      this.stepSim(dt);
    }

    this.drawLinks();
    this.drawCards();
    this.drawEcoDrone(dt);
    this.drawWeatherVfx(dt);
    this.updatePopups(dt);
  }

  private drawLinks(): void {
    this.linksGfx.clear();

    for (const link of this.sim.links) {
      const curve = this.getLinkCurve(link);
      if (!curve) continue;

      const fromRole = this.sim.species.get(link.fromId)?.def.role;
      let color = 0x3b995d; // lush emerald flow
      if (link.health === 'invasive') color = 0xd93829;
      else if (link.health === 'starved') color = 0xb83b2e;
      else if (link.health === 'weak') color = 0xd98a1e;
      else if (fromRole === 'sun') color = 0xe8a825;
      else if (fromRole === 'decomposer') color = 0x8c56a3;

      // Soft outer glow
      this.linksGfx.lineStyle(9, color, 0.22);
      curve.draw(this.linksGfx, 28);

      // Crisp inner energy thread
      const pulseW = 3.2 + Math.sin(this.animTime * 5 + link.flowRate) * 0.7;
      this.linksGfx.lineStyle(pulseW, color, 0.92);
      curve.draw(this.linksGfx, 28);

      // Directional chevron arrowheads at t=0.45 and t=0.68 pointing strictly from -> to
      for (const tArrow of [0.46, 0.68]) {
        const pt = curve.getPoint(tArrow);
        const tan = curve.getTangent(tArrow);
        const angle = Math.atan2(tan.y, tan.x);
        const size = 9;
        this.linksGfx.fillStyle(color, 1);
        this.linksGfx.beginPath();
        this.linksGfx.moveTo(pt.x + Math.cos(angle) * size, pt.y + Math.sin(angle) * size);
        this.linksGfx.lineTo(pt.x + Math.cos(angle + 2.45) * size, pt.y + Math.sin(angle + 2.45) * size);
        this.linksGfx.lineTo(pt.x + Math.cos(angle - 2.45) * size, pt.y + Math.sin(angle - 2.45) * size);
        this.linksGfx.closePath();
        this.linksGfx.fillPath();
      }

      // Animated pulsing energy orbs traveling strictly from -> to
      const speed = this.sim.running ? 0.35 + link.flowRate * 0.42 : 0.22;
      const orbCount = link.health === 'starved' ? 1 : 3;
      for (let i = 0; i < orbCount; i++) {
        const t = (this.animTime * speed + i / orbCount) % 1;
        const pt = curve.getPoint(t);
        this.linksGfx.fillStyle(0xfff9db, 0.95);
        this.linksGfx.fillCircle(pt.x, pt.y, 4.2);
        this.linksGfx.fillStyle(color, 0.45);
        this.linksGfx.fillCircle(pt.x, pt.y, 7.5);
      }
    }

    // Active drag / click-connect preview wire
    const srcId = this.draggingFromId ?? this.selectedFromId;
    if (srcId) {
      const src = this.cards.get(srcId);
      if (src) {
        const tx = this.dragPointerPos.x || src.x + 60;
        const ty = this.dragPointerPos.y || src.y;
        const hovered = this.hoveredCardId ? this.cards.get(this.hoveredCardId) : null;
        const ex = hovered && hovered.id !== srcId ? hovered.x : tx;
        const ey = hovered && hovered.id !== srcId ? hovered.y : ty;

        this.linksGfx.lineStyle(4, 0xf2be4b, 0.85);
        this.linksGfx.beginPath();
        this.linksGfx.moveTo(src.x, src.y);
        this.linksGfx.lineTo(ex, ey);
        this.linksGfx.strokePath();

        // Preview arrowhead
        const angle = Math.atan2(ey - src.y, ex - src.x);
        this.linksGfx.fillStyle(0xf2be4b, 1);
        this.linksGfx.beginPath();
        this.linksGfx.moveTo(ex, ey);
        this.linksGfx.lineTo(ex - Math.cos(angle - 0.4) * 14, ey - Math.sin(angle - 0.4) * 14);
        this.linksGfx.lineTo(ex - Math.cos(angle + 0.4) * 14, ey - Math.sin(angle + 0.4) * 14);
        this.linksGfx.closePath();
        this.linksGfx.fillPath();
      }
    }
  }

  private drawCards(): void {
    for (const [id, cv] of this.cards.entries()) {
      const rt = this.sim.species.get(id);
      if (!rt) continue;

      const hw = cv.w * 0.5;
      const hh = cv.h * 0.5;
      const isSelected = this.selectedFromId === id || this.draggingFromId === id;
      const isHovered = this.hoveredCardId === id;

      cv.bgGfx.clear();

      // Status aura pulse
      if (rt.status === 'starving' || rt.status === 'collapsed' || rt.status === 'invasive') {
        const pulse = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(this.animTime * 8));
        cv.bgGfx.fillStyle(0xd93829, pulse);
        cv.bgGfx.fillRoundedRect(-hw - 6, -hh - 6, cv.w + 12, cv.h + 12, 12);
      } else if (rt.status === 'overrun') {
        const pulse = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(this.animTime * 7));
        cv.bgGfx.fillStyle(0xe88b1e, pulse);
        cv.bgGfx.fillRoundedRect(-hw - 6, -hh - 6, cv.w + 12, cv.h + 12, 12);
      } else if (rt.mutated) {
        const pulse = 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(this.animTime * 4));
        cv.bgGfx.fillStyle(0xf5c842, pulse);
        cv.bgGfx.fillRoundedRect(-hw - 5, -hh - 5, cv.w + 10, cv.h + 10, 12);
      } else if (isSelected || isHovered) {
        cv.bgGfx.fillStyle(0xe8b53e, 0.38);
        cv.bgGfx.fillRoundedRect(-hw - 5, -hh - 5, cv.w + 10, cv.h + 10, 12);
      }

      // Drop shadow
      cv.bgGfx.fillStyle(0x2c2116, 0.22);
      cv.bgGfx.fillRoundedRect(-hw + 3, -hh + 4, cv.w, cv.h, 9);

      // Card parchment body
      cv.bgGfx.fillStyle(rt.def.isInvasive ? 0xfce7e5 : 0xfbf5e6, 0.98);
      cv.bgGfx.fillRoundedRect(-hw, -hh, cv.w, cv.h, 9);

      // Card border
      const borderColor = isSelected
        ? 0xd49622
        : rt.def.isInvasive
          ? 0xb83227
          : rt.def.isRare || rt.def.isResilient
            ? 0xc9922b
            : 0x8b6f47;
      cv.bgGfx.lineStyle(isSelected ? 3 : 2, borderColor, 1);
      cv.bgGfx.strokeRoundedRect(-hw, -hh, cv.w, cv.h, 9);

      // Top trophic badge header bar
      const headerH = Math.round(cv.h * 0.16);
      const headerCol = rt.def.isInvasive ? 0xb83227 : ROLE_COLORS[rt.def.role];
      cv.bgGfx.fillStyle(headerCol, 1);
      cv.bgGfx.fillRoundedRect(-hw + 2, -hh + 2, cv.w - 4, headerH, { tl: 7, tr: 7, bl: 0, br: 0 });

      // Subtle botanical plate circle behind artwork
      cv.bgGfx.fillStyle(0xefe4cb, 0.72);
      cv.bgGfx.fillCircle(0, -cv.h * 0.08, cv.w * 0.33);

      // Energy / population bar
      cv.barGfx.clear();
      if (rt.def.role !== 'sun') {
        const barW = cv.w - 18;
        const barH = 7;
        const barX = -barW * 0.5;
        const barY = cv.h * 0.33;

        cv.barGfx.fillStyle(0x2c2116, 0.2);
        cv.barGfx.fillRoundedRect(barX, barY, barW, barH, 3);

        const pct = Phaser.Math.Clamp(rt.energy / 100, 0, 1);
        const fillCol =
          rt.status === 'starving' || rt.status === 'collapsed' || rt.status === 'invasive'
            ? 0xc93b2b
            : rt.status === 'overrun'
              ? 0xd9821e
              : 0x3b9658;
        cv.barGfx.fillStyle(fillCol, 1);
        cv.barGfx.fillRoundedRect(barX, barY, Math.max(2, barW * pct), barH, 3);

        // Soil nutrients mini-bar for Producers!
        if (rt.def.role === 'producer') {
          const nPct = Phaser.Math.Clamp(rt.soilNutrients / 100, 0, 1);
          cv.barGfx.fillStyle(0x7d4c8c, 0.85);
          cv.barGfx.fillRoundedRect(barX, barY + barH + 2, Math.max(2, barW * nPct), 3, 1.5);
        }
      }

      // Status caption
      cv.statusText.setText(rt.statusReason);
      cv.statusText.setColor(
        rt.status === 'starving' || rt.status === 'collapsed' || rt.status === 'invasive'
          ? '#a6261b'
          : rt.status === 'overrun'
            ? '#b05b09'
            : rt.mutated
              ? '#9e6c11'
              : '#4a6b4e'
      );
    }
  }

  private drawEcoDrone(_dt: number): void {
    if (!this.droneSprite) return;
    if (this.sim.upgrades.ecoDrone <= 0) {
      this.droneSprite.setVisible(false);
      return;
    }

    this.droneSprite.setVisible(true);
    const w = this.scale.width;
    const h = this.scale.height;

    const fragile = this.sim.getMostFragileLink();
    let tx = w * 0.5 + Math.cos(this.animTime * 0.8) * (w * 0.22);
    let ty = h * 0.35 + Math.sin(this.animTime * 1.1) * (h * 0.12);

    if (fragile) {
      const curve = this.getLinkCurve(fragile);
      if (curve) {
        const mid = curve.getPoint(0.5);
        tx = mid.x;
        ty = mid.y - 44;
      }
    }

    // Smoothly glide eco-drone toward target
    const nx = Phaser.Math.Linear(this.droneSprite.x || tx, tx, 0.08);
    const ny = Phaser.Math.Linear(this.droneSprite.y || ty, ty, 0.08);
    this.droneSprite.setPosition(nx, ny + Math.sin(this.animTime * 4) * 3);

    // Draw emerald scanner beam onto fragile link
    if (fragile) {
      const curve = this.getLinkCurve(fragile);
      if (curve) {
        const mid = curve.getPoint(0.5);
        this.fxGfx.clear();
        this.fxGfx.fillStyle(0x46c97b, 0.2);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(this.droneSprite.x, this.droneSprite.y + 12);
        this.fxGfx.lineTo(mid.x - 24, mid.y);
        this.fxGfx.lineTo(mid.x + 24, mid.y);
        this.fxGfx.closePath();
        this.fxGfx.fillPath();
      }
    }
  }

  private drawWeatherVfx(dt: number): void {
    if (this.sim.upgrades.ecoDrone <= 0 || !this.sim.getMostFragileLink()) {
      this.fxGfx.clear();
    }

    const dtype = this.sim.activeDisruption?.type;
    if (!dtype) return;

    const w = this.scale.width;
    const h = this.scale.height;

    if (dtype === 'drought') {
      this.fxGfx.fillStyle(0xd49622, 0.12);
      this.fxGfx.fillRect(0, 0, w, h);
    } else if (dtype === 'wildfire') {
      this.fxGfx.fillStyle(0xc4451d, 0.1);
      this.fxGfx.fillRect(0, 0, w, h);
      for (const p of this.weatherParticles) {
        p.y = (p.y - Math.abs(p.vy) * dt * 0.9 + 1) % 1;
        p.x = (p.x + Math.sin(this.animTime * 3 + p.r) * 0.03 * dt + 1) % 1;
        this.fxGfx.fillStyle(0xff7b29, 0.72);
        this.fxGfx.fillCircle(p.x * w, p.y * h, p.r);
      }
    } else if (dtype === 'monsoon') {
      this.fxGfx.lineStyle(2, 0x3b7ea1, 0.42);
      for (const p of this.weatherParticles) {
        p.y = (p.y + (0.55 + p.vy) * dt) % 1;
        p.x = (p.x - 0.14 * dt + 1) % 1;
        const x = p.x * w;
        const y = p.y * h;
        this.fxGfx.lineBetween(x, y, x - 6, y + 18);
      }
    } else if (dtype === 'blight') {
      this.fxGfx.fillStyle(0x733b87, 0.09);
      this.fxGfx.fillRect(0, 0, w, h);
      for (const p of this.weatherParticles) {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + Math.sin(this.animTime * 2 + p.x * 6) * 0.04 * dt + 1) % 1;
        this.fxGfx.fillStyle(0x9b59b6, 0.55);
        this.fxGfx.fillCircle(p.x * w, p.y * h, p.r + 1);
      }
    } else if (dtype === 'migration') {
      for (const p of this.weatherParticles) {
        p.x = (p.x + 0.18 * dt) % 1;
        this.fxGfx.fillStyle(0xe8b53e, 0.55);
        this.fxGfx.fillCircle(p.x * w, p.y * h, p.r);
      }
    }
  }

  private updatePopups(dt: number): void {
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.text.y += p.vy * dt;
      p.text.setAlpha(Math.max(0, Math.min(1, p.life)));
      if (p.life <= 0) {
        p.text.destroy();
        this.popups.splice(i, 1);
      }
    }
  }
}
