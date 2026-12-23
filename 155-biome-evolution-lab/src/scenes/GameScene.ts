import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  BIOMES,
  BIOME_ORDER,
  METABOLIC_BUDGET_MAX,
  SHED_ENERGY_RECOVERY,
  TRAITS,
  TRAIT_MAP,
} from '../data';
import type {
  BiomeId,
  ExpeditionVitals,
  GamePhase,
  GameStateSnapshot,
  ResultPayload,
  TraitId,
} from '../types';
import type { AudioManager } from '../audio';

interface PickupItem {
  sprite: Phaser.GameObjects.Image;
  kind: 'energy' | 'water';
  baseY: number;
  phase: number;
  collected: boolean;
}

interface ConfettiPiece {
  gfx: Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: number;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

export class GameScene extends Phaser.Scene {
  public readonly bus: EventEmitter;
  private readonly audio: AudioManager;

  // Game state
  private phase: GamePhase = 'title';
  private biomeId: BiomeId = 'desert';
  private equippedTraits: Set<TraitId> = new Set(['ears', 'burrow']);
  private score = 0;
  private highScore = 0;
  private biomesCleared: Set<BiomeId> = new Set();
  private paused = false;

  // Expedition state
  private distance = 0;
  private disruptionTriggered = false;
  private adaptPulseCooldown = 0;
  private spawnTimer = 0;
  private runTime = 0;
  private shedCountThisRun = 0;
  private adaptSuccessCount = 0;
  private lastHudEmit = 0;
  private vitals: ExpeditionVitals = {
    temperature: 0,
    hydration: 100,
    energy: 100,
    progress: 0,
    isSlowed: false,
    disruptionActive: false,
    disruptionRemaining: 0,
    burrowing: false,
  };

  // Display objects
  private biodomeBg!: Phaser.GameObjects.Image;
  private biomeTile!: Phaser.GameObjects.TileSprite;
  private nextBiomeTile!: Phaser.GameObjects.TileSprite;
  private darknessOverlay!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private rippleGfx!: Phaser.GameObjects.Graphics;
  private glowRing!: Phaser.GameObjects.Arc;
  private lureHalo!: Phaser.GameObjects.Arc;
  private burrowMound!: Phaser.GameObjects.Graphics;

  private creatureContainer!: Phaser.GameObjects.Container;
  private creatureBase!: Phaser.GameObjects.Image;
  private traitSprites: Partial<Record<TraitId, Phaser.GameObjects.Image>> = {};
  private pickups: PickupItem[] = [];
  private confetti: ConfettiPiece[] = [];
  private weatherParticles: WeatherParticle[] = [];
  private ripples: RippleWave[] = [];

  // Movement / steering
  private laneY = 0;
  private targetLaneY = 0;
  private minLaneY = 200;
  private maxLaneY = 500;
  private creatureX = 240;
  private baseCreatureScale = 0.42;
  private gaitPhase = 0;
  private manualBurrowTimer = 0;
  private isPointerDown = false;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor(bus: EventEmitter, audio: AudioManager) {
    super({ key: 'GameScene' });
    this.bus = bus;
    this.audio = audio;
  }

  public setPersistedState(highScore: number, cleared: BiomeId[]): void {
    this.highScore = Math.max(this.highScore, highScore);
    for (const b of cleared) this.biomesCleared.add(b);
    this.emitState();
  }

  public preload(): void {
    this.load.image('bg_biodome', 'assets/backgrounds/bg_biodome.png');
    for (const biome of Object.values(BIOMES)) {
      this.load.image(biome.bgKey, biome.bgPath);
    }
    this.load.image('creature_base', 'assets/sprites/creature_base.png');
    for (const trait of TRAITS) {
      this.load.image(trait.spriteKey, trait.spritePath);
    }
    this.load.image('pickup_energy', 'assets/sprites/pickup_energy.png');
    this.load.image('pickup_water', 'assets/sprites/pickup_water.png');
  }

  public create(): void {
    this.paused = false;
    this.pickups = [];
    this.confetti = [];
    this.weatherParticles = [];
    this.ripples = [];

    const w = this.scale.width;
    const h = this.scale.height;

    // Bio-dome background (title & lab)
    this.biodomeBg = this.add.image(w / 2, h / 2, 'bg_biodome').setDepth(0);

    // Biome scrolling TileSprite (shown in lab preview window & full screen in expedition)
    this.biomeTile = this.add
      .tileSprite(w / 2, h / 2, w, h, BIOMES[this.biomeId].bgKey)
      .setDepth(1)
      .setAlpha(0);

    this.nextBiomeTile = this.add
      .tileSprite(w / 2, h / 2, w, h, BIOMES[this.biomeId].bgKey)
      .setDepth(2)
      .setAlpha(0);

    // Glow ring behind creature for adaptation pulses
    this.glowRing = this.add
      .circle(0, 0, 120, 0xfef08a, 0)
      .setDepth(8)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Creature rig container
    this.creatureContainer = this.add.container(w * 0.5, h * 0.62).setDepth(10);

    // Bioluminescent lure dynamic halo
    this.lureHalo = this.add
      .circle(196, -24, 115, 0x22d3ee, 0.28)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this.creatureContainer.add(this.lureHalo);

    this.creatureBase = this.add.image(0, 0, 'creature_base').setOrigin(0.5, 0.5);
    this.creatureContainer.add(this.creatureBase);

    // Create all 6 visual trait attachment sprites on the creature
    this.traitSprites = {};
    const sortedTraits = [...TRAITS].sort((a, b) => a.attachDepth - b.attachDepth);
    for (const trait of sortedTraits) {
      const img = this.add
        .image(trait.attachX, trait.attachY, trait.spriteKey)
        .setOrigin(0.5, 0.5)
        .setScale(trait.attachScale)
        .setVisible(false);
      this.traitSprites[trait.id] = img;
      this.creatureContainer.add(img);
    }

    // Ensure proper layering: fins & fur behind/around, base creature, then blubber/ears/lure/burrow
    this.reorderCreatureLayers();

    // Sand burrow mound overlay for Desert Nocturnal Burrowing
    this.burrowMound = this.add.graphics().setDepth(12).setVisible(false);

    // Deep-ocean darkness & disruption vignette overlay
    this.darknessOverlay = this.add.graphics().setDepth(15);

    // Weather particles layer
    this.weatherGfx = this.add.graphics().setDepth(16);

    // Biome ripple transition graphics layer
    this.rippleGfx = this.add.graphics().setDepth(18);

    // Input setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.phase === 'expedition') {
        this.isPointerDown = true;
        this.targetLaneY = Phaser.Math.Clamp(pointer.y, this.minLaneY, this.maxLaneY);
        // Double-check tap near creature triggers manual burrow if equipped
        const dist = Phaser.Math.Distance.Between(
          pointer.x,
          pointer.y,
          this.creatureContainer.x,
          this.creatureContainer.y
        );
        if (dist < 75 && this.equippedTraits.has('burrow') && this.biomeId === 'desert') {
          this.triggerManualBurrow();
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.phase === 'expedition' && (this.isPointerDown || pointer.isDown)) {
        this.targetLaneY = Phaser.Math.Clamp(pointer.y, this.minLaneY, this.maxLaneY);
      }
    });

    this.input.on('pointerup', () => {
      this.isPointerDown = false;
    });

    // Resize listener with clean teardown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.syncTraitVisuals();
    this.layout(w, h);
    this.emitState();
    this.bus.emit('scene:ready');
  }

  private reorderCreatureLayers(): void {
    const order: Phaser.GameObjects.GameObject[] = [];
    if (this.traitSprites.fins) order.push(this.traitSprites.fins);
    order.push(this.creatureBase);
    if (this.traitSprites.fur) order.push(this.traitSprites.fur);
    if (this.traitSprites.blubber) order.push(this.traitSprites.blubber);
    if (this.traitSprites.ears) order.push(this.traitSprites.ears);
    if (this.lureHalo) order.push(this.lureHalo);
    if (this.traitSprites.lure) order.push(this.traitSprites.lure);
    if (this.traitSprites.burrow) order.push(this.traitSprites.burrow);

    this.creatureContainer.removeAll(false);
    for (const obj of order) {
      this.creatureContainer.add(obj);
    }
  }

  private layout(w: number, h: number): void {
    const safeW = Math.max(320, w);
    const safeH = Math.max(240, h);

    // Cover-scale bio-dome background
    if (this.biodomeBg) {
      const tex = this.textures.get('bg_biodome').getSourceImage();
      const coverScale = Math.max(safeW / tex.width, safeH / tex.height);
      this.biodomeBg.setPosition(safeW / 2, safeH / 2).setScale(coverScale);
    }

    // Cover-scale scrolling biome TileSprites
    const scaleTile = (tile: Phaser.GameObjects.TileSprite, key: string) => {
      const tex = this.textures.get(key).getSourceImage();
      const s = safeH / tex.height;
      tile
        .setPosition(safeW / 2, safeH / 2)
        .setSize(safeW, safeH)
        .setTileScale(s, s);
    };

    if (this.biomeTile) {
      scaleTile(this.biomeTile, BIOMES[this.biomeId].bgKey);
    }
    if (this.nextBiomeTile) {
      scaleTile(this.nextBiomeTile, this.nextBiomeTile.texture.key);
    }

    // Responsive creature sizing and lane bounds
    const compact = safeH < 480;
    this.baseCreatureScale = Phaser.Math.Clamp(safeH / 1650, 0.24, 0.46);
    this.minLaneY = safeH * (compact ? 0.26 : 0.28);
    this.maxLaneY = safeH * (compact ? 0.72 : 0.76);

    if (this.phase === 'title') {
      this.creatureX = safeW * 0.5;
      this.laneY = safeH * 0.63;
    } else if (this.phase === 'lab') {
      this.creatureX = safeW * 0.5;
      this.laneY = safeH * (compact ? 0.36 : 0.41);
    } else {
      this.creatureX = safeW * 0.24;
      if (this.laneY < this.minLaneY || this.laneY > this.maxLaneY) {
        this.laneY = (this.minLaneY + this.maxLaneY) * 0.55;
      }
      this.targetLaneY = Phaser.Math.Clamp(
        this.targetLaneY || this.laneY,
        this.minLaneY,
        this.maxLaneY
      );
    }

    if (this.creatureContainer) {
      this.creatureContainer.setPosition(this.creatureX, this.laneY);
      this.creatureContainer.setScale(this.baseCreatureScale);
    }
  }

  // ---------- Public Controls (called by UI & window.game) ----------

  public startLab(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.phase = 'lab';
    this.clearPickups();
    this.weatherParticles = [];
    this.vitals.disruptionActive = false;
    this.vitals.burrowing = false;
    this.burrowMound.setVisible(false);
    this.creatureContainer.setAngle(0);
    this.creatureBase.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);

    // Show subtle preview of target biome behind bio-dome or transition cleanly
    this.biomeTile.setTexture(BIOMES[this.biomeId].bgKey);
    this.tweens.killTweensOf([this.biomeTile, this.biodomeBg]);
    this.biodomeBg.setAlpha(1);
    this.biomeTile.setAlpha(0.24);

    this.triggerBiomeRipple(BIOMES[this.biomeId].rippleColor);
    this.layout(this.scale.width, this.scale.height);
    this.emitState();
  }

  public selectBiome(id: BiomeId): void {
    if (!BIOMES[id]) return;
    this.audio.unlockAndStartBgm();
    if (this.biomeId === id && this.phase === 'lab') return;

    this.biomeId = id;
    this.audio.play('ripple');
    this.biomeTile.setTexture(BIOMES[id].bgKey);
    this.layout(this.scale.width, this.scale.height);
    this.triggerBiomeRipple(BIOMES[id].rippleColor);
    this.emitState();
  }

  public getBudgetUsed(): number {
    let total = 0;
    for (const id of this.equippedTraits) {
      total += TRAIT_MAP[id].cost;
    }
    return total;
  }

  public toggleTrait(id: TraitId): boolean {
    this.audio.unlockAndStartBgm();
    if (this.phase !== 'lab') return false;

    if (this.equippedTraits.has(id)) {
      this.equippedTraits.delete(id);
      this.audio.play('shed');
      this.syncTraitVisuals();
      this.popCreature(0.94);
      this.emitState();
      return true;
    }

    const trait = TRAIT_MAP[id];
    if (this.getBudgetUsed() + trait.cost > METABOLIC_BUDGET_MAX) {
      this.audio.play('alert');
      this.bus.emit('ui:budget_warning', `Need ${trait.cost}⚡! Shed another trait first.`);
      return false;
    }

    this.equippedTraits.add(id);
    this.audio.play('equip');
    this.syncTraitVisuals();
    this.popCreature(1.1);

    // Mini sparkle if it's a strong match for the selected biome!
    if (trait.bestBiome === this.biomeId) {
      this.triggerAdaptationPulse(`${trait.shortName.toUpperCase()} READY!`, 0x34d399, false);
    }

    this.emitState();
    return true;
  }

  public launchExpedition(): void {
    this.audio.unlockAndStartBgm();
    const biome = BIOMES[this.biomeId];
    this.phase = 'expedition';
    this.distance = 0;
    this.runTime = 0;
    this.disruptionTriggered = false;
    this.adaptPulseCooldown = 1.6;
    this.spawnTimer = 1.2;
    this.shedCountThisRun = 0;
    this.adaptSuccessCount = 0;
    this.manualBurrowTimer = 0;

    this.vitals = {
      temperature: 0,
      hydration: 100,
      energy: 100,
      progress: 0,
      isSlowed: false,
      disruptionActive: false,
      disruptionRemaining: 0,
      burrowing: false,
    };

    this.clearPickups();
    this.weatherParticles = [];
    this.creatureContainer.setAngle(0);
    this.creatureBase.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);

    // Crossfade into biome with dramatic Biome Ripple!
    this.biomeTile.setTexture(biome.bgKey);
    this.biomeTile.setAlpha(1);
    this.biodomeBg.setAlpha(0);
    this.audio.play('ripple');
    this.triggerBiomeRipple(biome.rippleColor);

    this.layout(this.scale.width, this.scale.height);
    this.laneY = (this.minLaneY + this.maxLaneY) * 0.58;
    this.targetLaneY = this.laneY;
    this.creatureContainer.setPosition(this.creatureX, this.laneY);

    this.syncTraitVisuals();
    this.emitState();
  }

  public shedTrait(id: TraitId): boolean {
    if (this.phase !== 'expedition') return false;
    if (!this.equippedTraits.has(id)) return false;

    const trait = TRAIT_MAP[id];
    this.equippedTraits.delete(id);
    this.shedCountThisRun += 1;
    this.vitals.energy = Math.min(100, this.vitals.energy + SHED_ENERGY_RECOVERY);
    this.audio.play('shed');

    // Visual flying-off burst!
    const sprite = this.traitSprites[id];
    if (sprite) {
      const worldX = this.creatureContainer.x + trait.attachX * this.baseCreatureScale;
      const worldY = this.creatureContainer.y + trait.attachY * this.baseCreatureScale;
      const ghost = this.add
        .image(worldX, worldY, trait.spriteKey)
        .setScale(trait.attachScale * this.baseCreatureScale)
        .setDepth(14);
      this.tweens.add({
        targets: ghost,
        x: worldX - 90,
        y: worldY - 70,
        angle: -35,
        alpha: 0,
        scale: ghost.scale * 0.5,
        duration: 420,
        ease: 'Cubic.easeOut',
        onComplete: () => ghost.destroy(),
      });
    }

    this.spawnFloatingText(
      this.creatureContainer.x,
      this.creatureContainer.y - 68,
      `SHED ${trait.shortName.toUpperCase()}! +${SHED_ENERGY_RECOVERY}⚡`,
      '#fde68a'
    );

    this.syncTraitVisuals();
    this.popCreature(1.08);
    this.emitState();
    return true;
  }

  public advanceNextBiome(): void {
    const idx = BIOME_ORDER.indexOf(this.biomeId);
    const nextBiome = BIOME_ORDER[(idx + 1) % BIOME_ORDER.length];
    this.biomeId = nextBiome;
    this.startLab();
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  public triggerManualBurrow(): void {
    if (
      this.phase === 'expedition' &&
      this.biomeId === 'desert' &&
      this.equippedTraits.has('burrow') &&
      this.manualBurrowTimer <= 0
    ) {
      this.manualBurrowTimer = 2.6;
      this.audio.play('click');
      this.spawnFloatingText(
        this.creatureContainer.x,
        this.creatureContainer.y - 60,
        'BURROWING! COOLING DOWN',
        '#6ee7b7'
      );
    }
  }

  // ---------- Visual Rig & Juice ----------

  private syncTraitVisuals(): void {
    for (const trait of TRAITS) {
      const img = this.traitSprites[trait.id];
      if (!img) continue;
      img.setVisible(this.equippedTraits.has(trait.id));
    }

    if (this.lureHalo) {
      this.lureHalo.setVisible(this.equippedTraits.has('lure'));
    }

    // White camouflage fur gives a cool frosty coat tint on the creature body
    if (this.creatureBase) {
      if (this.equippedTraits.has('fur')) {
        this.creatureBase.setTint(0xe8fbff).setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        this.creatureBase.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }
  }

  private popCreature(peakScaleMult: number): void {
    if (!this.creatureContainer) return;
    this.tweens.killTweensOf(this.creatureContainer);
    this.creatureContainer.setScale(this.baseCreatureScale);
    this.tweens.add({
      targets: this.creatureContainer,
      scaleX: this.baseCreatureScale * peakScaleMult,
      scaleY: this.baseCreatureScale * (2 - peakScaleMult),
      duration: 130,
      yoyo: true,
      ease: 'Back.easeOut',
    });
  }

  public triggerBiomeRipple(color: number): void {
    const cx = this.creatureContainer ? this.creatureContainer.x : this.scale.width * 0.5;
    const cy = this.creatureContainer ? this.creatureContainer.y : this.scale.height * 0.5;
    const maxR = Math.hypot(this.scale.width, this.scale.height);
    this.ripples.push(
      { x: cx, y: cy, radius: 18, maxRadius: maxR, color, alpha: 0.85 },
      { x: cx, y: cy, radius: 2, maxRadius: maxR * 0.88, color: 0xffffff, alpha: 0.65 }
    );
  }

  private triggerAdaptationPulse(
    label: string,
    glowColor = 0xfef08a,
    withConfetti = true
  ): void {
    this.audio.play('adapt');

    // Expanding bright glow ring
    this.glowRing
      .setPosition(this.creatureContainer.x, this.creatureContainer.y)
      .setFillStyle(glowColor, 0.72)
      .setScale(0.35)
      .setAlpha(0.95);
    this.tweens.killTweensOf(this.glowRing);
    this.tweens.add({
      targets: this.glowRing,
      scale: 2.3,
      alpha: 0,
      duration: 560,
      ease: 'Cubic.easeOut',
    });

    this.popCreature(1.14);

    if (withConfetti) {
      this.spawnConfettiBurst(this.creatureContainer.x, this.creatureContainer.y, 26);
    }

    this.spawnFloatingText(
      this.creatureContainer.x,
      this.creatureContainer.y - 76,
      label,
      '#fef08a'
    );
  }

  private spawnConfettiBurst(x: number, y: number, count: number): void {
    const colors = [0xfacc15, 0x34d399, 0x38bdf8, 0xf472b6, 0xfb923c, 0xffffff];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.25, 0.25);
      const speed = Phaser.Math.FloatBetween(110, 310);
      const rect = this.add
        .rectangle(
          x,
          y,
          Phaser.Math.Between(7, 13),
          Phaser.Math.Between(5, 10),
          colors[i % colors.length]
        )
        .setDepth(17)
        .setAngle(Phaser.Math.Between(0, 360));
      this.confetti.push({
        gfx: rect,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        rotSpeed: Phaser.Math.FloatBetween(-380, 380),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.75, 1.25),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color,
        stroke: '#13313a',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(19);
    this.tweens.add({
      targets: label,
      y: y - 54,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  // ---------- Main Update & Deterministic Simulation ----------

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.emitState();
  }

  private stepSimulation(dt: number): void {
    this.gaitPhase += dt;

    // Animate ripples & confetti in every phase
    this.updateRipples(dt);
    this.updateConfetti(dt);

    // Idle breathing & trait secondary motion
    const lure = this.traitSprites.lure;
    if (lure && lure.visible) {
      lure.y = TRAIT_MAP.lure.attachY + Math.sin(this.gaitPhase * 5) * 6;
      this.lureHalo.setAlpha(0.22 + Math.sin(this.gaitPhase * 6) * 0.1);
    }
    const ears = this.traitSprites.ears;
    if (ears && ears.visible) {
      ears.setAngle(Math.sin(this.gaitPhase * 3.5) * 4);
    }
    const fins = this.traitSprites.fins;
    if (fins && fins.visible) {
      fins.setAngle(Math.sin(this.gaitPhase * 6) * 5);
    }

    if (this.phase === 'title' || this.phase === 'lab') {
      const bob = Math.sin(this.gaitPhase * 2.6) * 6;
      this.creatureContainer.setPosition(this.creatureX, this.laneY + bob);
      if (this.phase === 'lab') {
        this.biomeTile.tilePositionX += dt * 26;
      }
      this.darknessOverlay.clear();
      this.weatherGfx.clear();
      return;
    }

    if (this.phase !== 'expedition') {
      this.darknessOverlay.clear();
      this.weatherGfx.clear();
      return;
    }

    // ---- EXPEDITION PHASE ----
    this.runTime += dt;
    const biome = BIOMES[this.biomeId];
    const has = (t: TraitId) => this.equippedTraits.has(t);

    // Steering controls (Keyboard + Gamepad + Pointer)
    let moveDir = 0;
    if (this.cursors?.up.isDown || this.keyW?.isDown) moveDir -= 1;
    if (this.cursors?.down.isDown || this.keyS?.isDown) moveDir += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      const ay = pad.axes[1] || 0;
      if (Math.abs(ay) > 0.25) moveDir = ay;
      if (pad.buttons[0]?.pressed) this.triggerManualBurrow();
    }

    if (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) {
      this.triggerManualBurrow();
    }

    if (moveDir !== 0) {
      this.targetLaneY = Phaser.Math.Clamp(
        this.targetLaneY + moveDir * 290 * dt,
        this.minLaneY,
        this.maxLaneY
      );
    }

    // Check Disruption trigger
    if (!this.disruptionTriggered && this.vitals.progress >= biome.disruptionAt) {
      this.disruptionTriggered = true;
      this.vitals.disruptionActive = true;
      this.vitals.disruptionRemaining = biome.disruptionDuration;
      this.audio.play('alert');
      this.bus.emit('expedition:disruption', {
        name: biome.disruptionName,
        desc: biome.disruptionDesc,
      });
    }

    if (this.vitals.disruptionActive) {
      this.vitals.disruptionRemaining -= dt;
      if (this.vitals.disruptionRemaining <= 0) {
        this.vitals.disruptionActive = false;
        this.vitals.disruptionRemaining = 0;
        this.bus.emit('expedition:disruption_end');
        this.score += 180;
        this.triggerAdaptationPulse('DISRUPTION SURVIVED! +180', 0x34d399, true);
      }
    }

    // Nocturnal Burrowing logic (Desert)
    if (this.manualBurrowTimer > 0) this.manualBurrowTimer -= dt;
    const autoBurrow =
      this.biomeId === 'desert' &&
      has('burrow') &&
      (this.vitals.disruptionActive || this.vitals.temperature > 55);
    this.vitals.burrowing =
      this.biomeId === 'desert' && has('burrow') && (autoBurrow || this.manualBurrowTimer > 0);

    // ---- BIOLOGICAL TRAIT & BIOME INTERACTION MATH ----
    let tempDelta = biome.ambientHeatDelta;
    let hydroDrain = biome.baseHydrationDrain;
    let energyDrain = biome.baseEnergyDrain + this.getBudgetUsed() * 0.42;
    let speedMult = 1.0;

    // Disruption multipliers
    if (this.vitals.disruptionActive) {
      if (this.biomeId === 'desert') {
        tempDelta += 4.2;
        hydroDrain += 5.4;
      } else if (this.biomeId === 'tundra') {
        tempDelta -= 6.5;
      } else if (this.biomeId === 'ocean') {
        speedMult *= 0.68;
        energyDrain += 2.6;
      }
    }

    // Apply trait effects per biome
    if (this.biomeId === 'desert') {
      if (has('ears')) {
        tempDelta -= 4.8;
        hydroDrain -= 2.1;
      }
      if (has('burrow')) {
        if (this.vitals.burrowing) {
          tempDelta -= 5.0;
          hydroDrain -= 3.6;
          speedMult *= 0.88;
        } else {
          hydroDrain -= 0.8;
        }
      }
      if (has('blubber')) {
        // Major tradeoff: Thick Blubber overheats in Desert!
        tempDelta += 6.2;
      }
      if (has('fur')) {
        tempDelta += 2.4;
      }
      if (has('fins')) {
        // Gills dry out in Desert
        hydroDrain += 2.6;
      }
      if (has('lure')) {
        // Wastes metabolic energy in bright sunlight
        energyDrain += 3.2;
      }
    } else if (this.biomeId === 'tundra') {
      if (has('blubber')) {
        tempDelta += 5.8;
      }
      if (has('fur')) {
        tempDelta += 3.0;
        energyDrain -= 0.6;
      }
      if (has('ears')) {
        // Large heat-radiating ears lose heat fast in Tundra!
        tempDelta -= 4.4;
      }
      if (has('lure')) {
        energyDrain += 3.2;
      }
      if (has('burrow')) {
        energyDrain += 1.4;
      }
    } else if (this.biomeId === 'ocean') {
      if (has('lure')) {
        energyDrain -= 0.9;
        speedMult *= 1.1;
      } else {
        // Without light in lightless trench, creature moves cautiously and burns more energy
        speedMult *= 0.78;
        energyDrain += 2.2;
      }
      if (has('fins')) {
        speedMult *= 1.32;
        energyDrain -= 1.0;
      }
      if (has('blubber')) {
        // Mild insulation helps in cold ocean water
        tempDelta += 2.4;
      }
      if (has('burrow')) {
        energyDrain += 2.6;
      }
    }

    // Clamp & gently pull temperature toward 0 when balanced
    this.vitals.temperature = Phaser.Math.Clamp(
      this.vitals.temperature + tempDelta * dt,
      -100,
      100
    );
    if (Math.abs(tempDelta) < 1.2) {
      this.vitals.temperature *= 1 - dt * 0.35;
    }

    // Overheating or Freezing accelerates metabolic drain
    if (Math.abs(this.vitals.temperature) > 55) {
      energyDrain += 2.2;
    }

    this.vitals.hydration = Phaser.Math.Clamp(
      this.vitals.hydration - Math.max(0.2, hydroDrain) * dt,
      0,
      100
    );
    this.vitals.energy = Phaser.Math.Clamp(
      this.vitals.energy - Math.max(0.4, energyDrain) * dt,
      0,
      100
    );

    // Low metabolic energy speed penalty!
    this.vitals.isSlowed = this.vitals.energy < 30;
    if (this.vitals.isSlowed) {
      speedMult *= 0.54;
    }

    // Advance expedition distance & scrolling backdrop
    const baseSpeed = 165;
    const actualSpeed = baseSpeed * speedMult;
    this.distance += actualSpeed * dt;
    this.vitals.progress = Phaser.Math.Clamp(this.distance / biome.distanceGoal, 0, 1);
    this.biomeTile.tilePositionX += actualSpeed * dt * 1.1;

    // Smooth creature lane movement & gait bobbing
    const steerLerp = 1 - Math.exp(-9 * dt);
    this.laneY = Phaser.Math.Linear(this.laneY, this.targetLaneY, steerLerp);
    const gaitSpeed = this.vitals.isSlowed ? 5.5 : 10.5;
    const bob = Math.sin(this.gaitPhase * gaitSpeed) * (this.vitals.burrowing ? 2 : 7);
    this.creatureContainer.setPosition(this.creatureX, this.laneY + bob);
    this.creatureContainer.setAngle(
      Math.sin(this.gaitPhase * gaitSpeed * 0.5) * (this.vitals.isSlowed ? 2 : 4.5)
    );

    // Burrow mound rendering (tucks creature's legs into a cozy sand mound)
    if (this.vitals.burrowing) {
      const moundY = this.creatureContainer.y + 185 * this.baseCreatureScale;
      const moundW = 290 * this.baseCreatureScale;
      const moundH = 115 * this.baseCreatureScale;
      this.burrowMound.setVisible(true).clear();
      this.burrowMound.fillStyle(0xd97706, 0.94);
      this.burrowMound.lineStyle(3, 0x13313a, 1);
      this.burrowMound.fillEllipse(this.creatureContainer.x, moundY, moundW, moundH);
      this.burrowMound.strokeEllipse(this.creatureContainer.x, moundY, moundW, moundH);
    } else {
      this.burrowMound.setVisible(false);
    }

    // Periodic successful adaptation pulse & glow!
    this.adaptPulseCooldown -= dt;
    if (this.adaptPulseCooldown <= 0) {
      const matched = [...this.equippedTraits].filter(
        (id) => TRAIT_MAP[id].bestBiome === this.biomeId
      );
      if (
        matched.length > 0 &&
        Math.abs(this.vitals.temperature) < 55 &&
        this.vitals.energy > 25
      ) {
        this.adaptPulseCooldown = 4.6;
        this.adaptSuccessCount += 1;
        this.score += 120 * matched.length;
        const chosen = TRAIT_MAP[matched[this.adaptSuccessCount % matched.length]];
        const msg =
          chosen.id === 'ears'
            ? 'HEAT RADIATED! +120'
            : chosen.id === 'burrow'
              ? 'WATER CONSERVED! +120'
              : chosen.id === 'blubber'
                ? 'BLUBBER INSULATED! +120'
                : chosen.id === 'fur'
                  ? 'CAMO ADAPTED! +120'
                  : chosen.id === 'lure'
                    ? 'ABYSS ILLUMINATED! +120'
                    : 'CURRENT MASTERED! +120';
        this.triggerAdaptationPulse(msg, biome.rippleColor, true);
      } else {
        this.adaptPulseCooldown = 2.5;
      }
    }

    // Spawn & update Energy / Hydration pickups
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Phaser.Math.FloatBetween(1.45, 2.25);
      this.spawnPickup();
    }
    this.updatePickups(dt, actualSpeed);

    // Render Biome Weather & Deep Ocean Darkness
    this.updateWeatherAndOverlays(dt);

    // Check Failure States (Metabolic Crash / Thermal Crash / Dehydration)
    if (this.vitals.energy <= 0) {
      this.finishExpedition('metabolic_crash', 'METABOLIC CRASH!', 'Your creature ran out of metabolic energy!');
      return;
    }
    if (this.vitals.temperature >= 100) {
      this.finishExpedition('metabolic_crash', 'OVERHEATED!', 'Body temperature spiked to critical levels in the heat!');
      return;
    }
    if (this.vitals.temperature <= -100) {
      this.finishExpedition('metabolic_crash', 'FROZEN SOLID!', 'Body temperature dropped too low in the polar cold!');
      return;
    }
    if (this.vitals.hydration <= 0) {
      this.finishExpedition('metabolic_crash', 'DEHYDRATION CRASH!', 'Hydration depleted before reaching the oasis exit!');
      return;
    }

    // Check Biome Completion!
    if (this.vitals.progress >= 1) {
      this.finishExpedition('biome_cleared', `${biome.name.toUpperCase()} CLEARED!`, biome.scienceFact);
      return;
    }

    // Emit throttled HUD updates (~20 Hz)
    this.lastHudEmit += dt;
    if (this.lastHudEmit >= 0.05) {
      this.lastHudEmit = 0;
      this.emitState();
    }
  }

  private spawnPickup(): void {
    const w = this.scale.width;
    const isWater =
      this.biomeId === 'desert' ? Math.random() < 0.58 : Math.random() < 0.35;
    const kind: 'energy' | 'water' = isWater ? 'water' : 'energy';
    const y = Phaser.Math.FloatBetween(this.minLaneY + 14, this.maxLaneY - 14);
    const sprite = this.add
      .image(w + 50, y, kind === 'water' ? 'pickup_water' : 'pickup_energy')
      .setScale(this.baseCreatureScale * 0.56)
      .setDepth(9);

    this.pickups.push({
      sprite,
      kind,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      collected: false,
    });
  }

  private updatePickups(dt: number, scrollSpeed: number): void {
    const cx = this.creatureContainer.x;
    const cy = this.creatureContainer.y;
    const pickupRadius = 68;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.phase += dt * 4;
      p.sprite.x -= scrollSpeed * 1.18 * dt;
      p.sprite.y = p.baseY + Math.sin(p.phase) * 9;

      // In Deep Ocean without Bioluminescent Lure, pickups are dim until close
      if (this.biomeId === 'ocean' && !this.equippedTraits.has('lure')) {
        const d = Phaser.Math.Distance.Between(cx, cy, p.sprite.x, p.sprite.y);
        p.sprite.setAlpha(Phaser.Math.Clamp(1.1 - d / 260, 0.14, 0.9));
      } else {
        p.sprite.setAlpha(1);
      }

      if (!p.collected && Phaser.Math.Distance.Between(cx, cy, p.sprite.x, p.sprite.y) < pickupRadius) {
        p.collected = true;
        this.audio.play('pickup');
        this.score += 65;
        if (p.kind === 'energy') {
          this.vitals.energy = Math.min(100, this.vitals.energy + 18);
          this.spawnFloatingText(p.sprite.x, p.sprite.y - 20, '+18⚡ ENERGY', '#bef264');
        } else {
          this.vitals.hydration = Math.min(100, this.vitals.hydration + 22);
          this.spawnFloatingText(p.sprite.x, p.sprite.y - 20, '+22💧 WATER', '#7dd3fc');
        }
        p.sprite.destroy();
        this.pickups.splice(i, 1);
        continue;
      }

      if (p.sprite.x < -80) {
        p.sprite.destroy();
        this.pickups.splice(i, 1);
      }
    }
  }

  private clearPickups(): void {
    for (const p of this.pickups) {
      p.sprite.destroy();
    }
    this.pickups = [];
  }

  private updateWeatherAndOverlays(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.darknessOverlay.clear();
    this.weatherGfx.clear();

    // Deep Ocean lightless abyss overlay (pierced by Bioluminescent Lure!)
    if (this.biomeId === 'ocean') {
      const hasLure = this.equippedTraits.has('lure');
      const baseDark = this.vitals.disruptionActive ? 0.62 : 0.48;
      this.darknessOverlay.fillStyle(0x041226, hasLure ? baseDark * 0.42 : baseDark);
      this.darknessOverlay.fillRect(0, 0, w, h);

      if (hasLure) {
        this.darknessOverlay.fillStyle(0x22d3ee, 0.14);
        this.darknessOverlay.fillCircle(
          this.creatureContainer.x + 56,
          this.creatureContainer.y - 22,
          170
        );
      }
    }

    // Disruption screen tints
    if (this.vitals.disruptionActive) {
      if (this.biomeId === 'desert') {
        this.darknessOverlay.fillStyle(0xd97706, 0.24);
        this.darknessOverlay.fillRect(0, 0, w, h);
      } else if (this.biomeId === 'tundra') {
        this.darknessOverlay.fillStyle(0x7dd3fc, 0.22);
        this.darknessOverlay.fillRect(0, 0, w, h);
      }
    }

    // Spawn ambient / disruption weather particles
    const desiredCount = this.vitals.disruptionActive ? 64 : 18;
    while (this.weatherParticles.length < desiredCount) {
      if (this.biomeId === 'desert') {
        this.weatherParticles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: this.vitals.disruptionActive ? -Phaser.Math.FloatBetween(380, 620) : -90,
          vy: Phaser.Math.FloatBetween(-20, 35),
          size: this.vitals.disruptionActive ? Phaser.Math.FloatBetween(4, 10) : 3,
          alpha: this.vitals.disruptionActive ? 0.65 : 0.35,
          color: 0xfde68a,
        });
      } else if (this.biomeId === 'tundra') {
        this.weatherParticles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: this.vitals.disruptionActive ? -Phaser.Math.FloatBetween(260, 440) : -65,
          vy: this.vitals.disruptionActive ? Phaser.Math.FloatBetween(130, 240) : 55,
          size: Phaser.Math.FloatBetween(3, 6),
          alpha: 0.85,
          color: 0xffffff,
        });
      } else {
        this.weatherParticles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: this.vitals.disruptionActive ? -Phaser.Math.FloatBetween(340, 560) : -70,
          vy: Phaser.Math.FloatBetween(-25, 25),
          size: this.vitals.disruptionActive ? 5 : 3,
          alpha: 0.6,
          color: this.vitals.disruptionActive ? 0x38bdf8 : 0x67e8f9,
        });
      }
    }

    for (const pt of this.weatherParticles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.x < -20) {
        pt.x = w + 15;
        pt.y = Math.random() * h;
      }
      if (pt.y > h + 20) pt.y = -10;
      if (pt.y < -20) pt.y = h + 10;

      this.weatherGfx.fillStyle(pt.color, pt.alpha);
      if (this.vitals.disruptionActive && (this.biomeId === 'desert' || this.biomeId === 'ocean')) {
        this.weatherGfx.fillRoundedRect(pt.x, pt.y, pt.size * 3.4, Math.max(2, pt.size * 0.45), 2);
      } else {
        this.weatherGfx.fillCircle(pt.x, pt.y, pt.size);
      }
    }
  }

  private updateRipples(dt: number): void {
    this.rippleGfx.clear();
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += dt * 1150;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius) * 0.82;
      if (r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
        continue;
      }
      this.rippleGfx.lineStyle(12 * r.alpha + 3, r.color, r.alpha);
      this.rippleGfx.strokeCircle(r.x, r.y, r.radius);
      this.rippleGfx.lineStyle(4, 0xffffff, r.alpha * 0.6);
      this.rippleGfx.strokeCircle(r.x, r.y, Math.max(4, r.radius - 14));
    }
  }

  private updateConfetti(dt: number): void {
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += dt;
      if (c.life >= c.maxLife) {
        c.gfx.destroy();
        this.confetti.splice(i, 1);
        continue;
      }
      c.vy += 420 * dt;
      c.gfx.x += c.vx * dt;
      c.gfx.y += c.vy * dt;
      c.gfx.angle += c.rotSpeed * dt;
      c.gfx.setAlpha(1 - c.life / c.maxLife);
    }
  }

  private finishExpedition(
    kind: 'biome_cleared' | 'metabolic_crash',
    title: string,
    subtitle: string
  ): void {
    this.phase = 'result';
    this.clearPickups();
    this.vitals.disruptionActive = false;
    this.vitals.burrowing = false;
    this.burrowMound.setVisible(false);

    const biome = BIOMES[this.biomeId];
    const notes: string[] = [];
    let scoreEarned = 0;

    if (kind === 'biome_cleared') {
      scoreEarned =
        300 +
        Math.round(this.vitals.energy * 3) +
        Math.round(this.vitals.hydration * 2) +
        this.adaptSuccessCount * 50;
      this.score += scoreEarned;
      this.biomesCleared.add(this.biomeId);
      if (this.score > this.highScore) this.highScore = this.score;

      this.audio.play('victory');
      this.triggerBiomeRipple(biome.rippleColor);
      this.spawnConfettiBurst(this.creatureContainer.x, this.creatureContainer.y, 44);
      this.triggerAdaptationPulse('EVOLUTION SUCCESS!', 0xfacc15, true);

      const matched = [...this.equippedTraits].filter(
        (id) => TRAIT_MAP[id].bestBiome === this.biomeId
      );
      if (matched.length > 0) {
        notes.push(
          `Key adaptations: ${matched.map((id) => TRAIT_MAP[id].name).join(' & ')}.`
        );
      }
      if (this.shedCountThisRun > 0) {
        notes.push(
          `Clutch emergency shedding (${this.shedCountThisRun}×) saved metabolic energy!`
        );
      }
      notes.push(`Remaining Energy: ${Math.round(this.vitals.energy)}% • Hydration: ${Math.round(this.vitals.hydration)}%`);
    } else {
      this.audio.play('crash');
      this.creatureContainer.setAngle(-22);
      this.creatureBase.setTint(0xfca5a5).setTintMode(Phaser.TintModes.MULTIPLY);

      const badEquipped = [...this.equippedTraits].filter((id) =>
        TRAIT_MAP[id].badBiomes.includes(this.biomeId)
      );
      if (badEquipped.length > 0) {
        notes.push(
          `Mismatched trait penalty: ${badEquipped.map((id) => TRAIT_MAP[id].name).join(', ')} hurt survival in ${biome.name}.`
        );
      }
      notes.push(`Tip: ${biome.forecastHint}`);
      notes.push('Remember: You can SHED traits mid-run to recover +22⚡ energy & stop penalties!');
    }

    const allCleared = BIOME_ORDER.every((b) => this.biomesCleared.has(b));
    const finalKind =
      kind === 'biome_cleared' && allCleared ? 'grand_victory' : kind;

    const payload: ResultPayload = {
      kind: finalKind,
      biomeId: this.biomeId,
      title: finalKind === 'grand_victory' ? 'ALL 3 BIOMES MASTERED!' : title,
      subtitle:
        finalKind === 'grand_victory'
          ? 'Your evolutionary designs conquered Desert, Tundra, and Deep Ocean!'
          : subtitle,
      scoreEarned,
      totalScore: this.score,
      notes,
      canAdvance: kind === 'biome_cleared',
    };

    this.bus.emit('expedition:result', payload);
    this.bus.emit('save:needed');
    this.emitState();
  }

  public getSnapshot(): GameStateSnapshot {
    const screen: 'title' | 'playing' | 'gameover' =
      this.phase === 'title'
        ? 'title'
        : this.phase === 'result'
          ? 'gameover'
          : 'playing';

    return {
      screen,
      phase: this.phase,
      score: this.score,
      highScore: this.highScore,
      lives: this.vitals.energy > 0 ? 1 : 0,
      biomeId: this.biomeId,
      equippedTraits: [...this.equippedTraits],
      budgetUsed: this.getBudgetUsed(),
      budgetMax: METABOLIC_BUDGET_MAX,
      vitals: { ...this.vitals },
      biomesCleared: [...this.biomesCleared],
      player: {
        x: Math.round(this.creatureContainer?.x ?? 0),
        y: Math.round(this.creatureContainer?.y ?? 0),
      },
    };
  }

  private emitState(): void {
    this.bus.emit('state:change', this.getSnapshot());
  }
}
