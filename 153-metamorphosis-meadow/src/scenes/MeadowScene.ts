import Phaser from 'phaser';
import { meadowAudio } from '../audio';
import {
  MEADOW_MIN_X,
  POND_MAX_X,
  SHELTER_SPOTS,
  SHORE_MAX_X,
  SHORE_MIN_X,
  SPECIES_CONFIGS,
  SPECIES_ORDER,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../gameData';
import { CreatureRuntime, FoodKind, SeasonName, SpeciesId } from '../types';

const HEADING_OFFSETS: Record<string, number> = {
  monarch_caterpillar: 0,
  monarch_adult: Math.PI / 2,
  monarch_chrysalis: 0,
  frog_tadpole: Math.PI / 2,
  frog_adult: 0,
  curious_frog: 0,
  dragonfly_nymph: Math.PI,
  dragonfly_adult: 0,
  grasshopper_nymph: 0,
  grasshopper_adult: 0,
  pond_insect_prey: Math.PI / 2,
  rare_luna_moth: 0,
  milkweed_leaf: 0,
  aquatic_algae: 0,
  meadow_clover: 0,
};

interface FoodEntity {
  kind: FoodKind;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  x: number;
  y: number;
  hidden: boolean;
  washingAway: boolean;
  vx: number;
  vy: number;
  baseScale: number;
  bobPhase: number;
}

interface CuriousFrogEntity {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  ring: Phaser.GameObjects.Arc;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  state: 'idle' | 'telegraph' | 'leaping';
  timer: number;
  leapStartX: number;
  leapStartY: number;
  leapProgress: number;
}

interface RareMothEntity {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  captured: boolean;
}

export interface MeadowSceneBridge {
  onHudSync: () => void;
  onToast: (msg: string, durationMs?: number) => void;
  onBadgeUnlock: (badgeId: string) => void;
  onRareSighting: (speciesName: string) => void;
  onWinterArrive: (completedEarly: boolean, score: number) => void;
}

export class MeadowScene extends Phaser.Scene {
  public bridge!: MeadowSceneBridge;

  public isPlaying = false;
  public isPaused = false;
  public score = 0;
  public activeSpecies: SpeciesId = 'monarch';
  public magnifyingGlass = false;
  public seasonElapsed = 0;
  public readonly seasonDuration = 105; // seconds from Spring to First Frost

  public rainTimer = 0;
  public rainCooldown = 26;
  public mirrorTimer = 0;
  public mirrorCooldown = 40;

  public creatures: Record<SpeciesId, CreatureRuntime> = {} as Record<SpeciesId, CreatureRuntime>;
  public unlockedBadges = new Set<string>();
  public rareSightings = new Set<string>();

  private creatureSprites = new Map<SpeciesId, Phaser.GameObjects.Image>();
  private creatureShadows = new Map<SpeciesId, Phaser.GameObjects.Ellipse>();
  private creatureLabels = new Map<SpeciesId, Phaser.GameObjects.Text>();
  private selectionRing!: Phaser.GameObjects.Arc;
  private beaconRing!: Phaser.GameObjects.Arc;
  private deckRing!: Phaser.GameObjects.Arc;
  private lensOverlay!: Phaser.GameObjects.Graphics;
  private weatherOverlay!: Phaser.GameObjects.Graphics;
  private rainDrops: { x: number; y: number; len: number; speed: number }[] = [];

  private foods: FoodEntity[] = [];
  private curiousFrogs: CuriousFrogEntity[] = [];
  private rareMoth!: RareMothEntity;
  private deckCooldown = 0;

  private pointerTarget: { x: number; y: number } | null = null;
  private pointerDown = false;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };

  private hudSyncAccum = 0;
  private winterTriggered = false;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'MeadowScene' });
  }

  public preload(): void {
    if (!this.textures.exists('meadow_pond')) {
      this.load.image('meadow_pond', 'assets/backgrounds/meadow_pond.png');
    }
    if (!this.textures.exists('frost_scramble')) {
      this.load.image('frost_scramble', 'assets/backgrounds/frost_scramble.png');
    }

    const sprites = [
      'monarch_caterpillar',
      'monarch_chrysalis',
      'monarch_adult',
      'frog_tadpole',
      'frog_adult',
      'curious_frog',
      'dragonfly_nymph',
      'dragonfly_adult',
      'grasshopper_nymph',
      'grasshopper_adult',
      'milkweed_leaf',
      'aquatic_algae',
      'meadow_clover',
      'pond_insect_prey',
      'chrysalis_branch',
      'reed_clump',
      'observation_deck',
      'rare_luna_moth',
    ];
    for (const key of sprites) {
      if (!this.textures.exists(key)) {
        this.load.image(key, `assets/sprites/${key}.png`);
      }
    }
  }

  public init(): void {
    this.isPaused = false;
    this.winterTriggered = false;
    this.score = 0;
    this.activeSpecies = 'monarch';
    this.magnifyingGlass = false;
    this.seasonElapsed = 0;
    this.rainTimer = 0;
    this.rainCooldown = 26;
    this.mirrorTimer = 0;
    this.mirrorCooldown = 40;
    this.deckCooldown = 0;
    this.pointerTarget = null;
    this.pointerDown = false;
    this.foods = [];
    this.curiousFrogs = [];
    this.creatureSprites.clear();
    this.creatureShadows.clear();
    this.creatureLabels.clear();
  }

  public create(): void {
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Full-bleed watercolor pond & meadow map
    const bg = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'meadow_pond');
    bg.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);
    bg.setDepth(0);

    // Subtle zone watercolor labels directly painted on the map
    const zoneLabelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, serif',
      fontSize: '20px',
      fontStyle: 'italic',
      color: '#2d4a3e',
      stroke: '#faf3e0',
      strokeThickness: 4,
    };
    this.add.text(190, 56, 'Pond Zone', zoneLabelStyle).setAlpha(0.75).setDepth(2);
    this.add.text(685, 56, 'Shoreline & Reeds', zoneLabelStyle).setAlpha(0.75).setDepth(2);
    this.add.text(1190, 56, 'Sunny Meadow', zoneLabelStyle).setAlpha(0.75).setDepth(2);

    // Shelters: Chrysalis Branches
    for (const pos of SHELTER_SPOTS.branches) {
      const br = this.add.image(pos.x, pos.y, 'chrysalis_branch').setScale(0.56).setDepth(18);
      this.tweens.add({
        targets: br,
        angle: { from: -2.2, to: 2.2 },
        duration: 2800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Shelters: Pond Reeds
    for (const pos of SHELTER_SPOTS.reeds) {
      const rd = this.add.image(pos.x, pos.y, 'reed_clump').setScale(0.52).setDepth(16);
      this.tweens.add({
        targets: rd,
        angle: { from: -3, to: 3 },
        duration: 2400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Observation Deck
    const deckPos = SHELTER_SPOTS.observationDeck;
    this.deckRing = this.add.circle(deckPos.x, deckPos.y, 70, 0xf2c94c, 0.16).setDepth(4);
    this.deckRing.setStrokeStyle(3, 0xd99b26, 0.7);
    this.add.image(deckPos.x, deckPos.y, 'observation_deck').setScale(0.46).setDepth(6);
    this.add
      .text(deckPos.x, deckPos.y + 66, 'Observation Deck', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '14px',
        color: '#3b2e1e',
        backgroundColor: 'rgba(250,243,224,0.85)',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(9);

    // Selection & shelter beacon rings
    this.selectionRing = this.add.circle(0, 0, 34, 0xfdf0c2, 0.18).setDepth(11);
    this.selectionRing.setStrokeStyle(3, 0x4a7c59, 0.95);

    this.beaconRing = this.add.circle(-500, -500, 48, 0xf6d55c, 0.14).setDepth(9).setVisible(false);
    this.beaconRing.setStrokeStyle(3, 0xd99b26, 0.9);

    // Initialize all 4 creatures
    for (const id of SPECIES_ORDER) {
      const cfg = SPECIES_CONFIGS[id];
      const stage0 = cfg.stages[0];
      this.creatures[id] = {
        speciesId: id,
        stageIndex: 0,
        foodCollected: 0,
        x: cfg.startPos.x,
        y: cfg.startPos.y,
        vx: 0,
        vy: 0,
        metamorphosingTimer: 0,
        stunTimer: 0,
        completedBeforeFrost: false,
        isAdult: false,
      };

      const shadow = this.add.ellipse(cfg.startPos.x, cfg.startPos.y + 18, 38, 16, 0x203028, 0.24).setDepth(10);
      const sprite = this.add
        .image(cfg.startPos.x, cfg.startPos.y, stage0.spriteKey)
        .setScale(stage0.scale)
        .setDepth(12)
        .setInteractive({ useHandCursor: true });

      sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (!this.isPlaying) return;
        meadowAudio.unlock();
        if (this.activeSpecies !== id) {
          this.selectSpecies(id);
          pointer.event?.stopPropagation?.();
        } else {
          // Tapping active creature hatches egg immediately if in egg stage
          this.tryHatchEgg(id);
        }
      });

      const label = this.add
        .text(cfg.startPos.x, cfg.startPos.y + 34, `${cfg.shortName}: ${stage0.label}`, {
          fontFamily: 'Varela Round, sans-serif',
          fontSize: '13px',
          color: '#2c241b',
          backgroundColor: 'rgba(250,243,224,0.88)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(15);

      this.creatureShadows.set(id, shadow);
      this.creatureSprites.set(id, sprite);
      this.creatureLabels.set(id, label);
    }

    // Spawn initial food items across zones
    this.spawnInitialFoods();

    // Spawn 2 Curious Leaping Bullfrogs (NPC hazards)
    this.spawnCuriousFrog(560, 390);
    this.spawnCuriousFrog(920, 620);

    // Rare wandering Luna Moth (inactive until Observation Deck visited)
    const mothGlow = this.add.circle(-300, -300, 38, 0xd4f7dc, 0.35).setDepth(21).setVisible(false);
    const mothSprite = this.add.image(-300, -300, 'rare_luna_moth').setScale(0.32).setDepth(22).setVisible(false);
    this.rareMoth = {
      sprite: mothSprite,
      glow: mothGlow,
      active: false,
      x: -300,
      y: -300,
      vx: 0,
      vy: 0,
      captured: false,
    };

    // Weather & Magnifying Glass screen overlays (scrollFactor 0)
    this.weatherOverlay = this.add.graphics().setScrollFactor(0).setDepth(40);
    this.lensOverlay = this.add.graphics().setScrollFactor(0).setDepth(42);
    for (let i = 0; i < 65; i++) {
      this.rainDrops.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        len: 14 + Math.random() * 14,
        speed: 440 + Math.random() * 220,
      });
    }

    // Input setup
    this.setupInputs();

    // Responsive framing & camera follow
    this.updateCameraLayout();
    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    const activeSprite = this.creatureSprites.get(this.activeSpecies)!;
    this.cameras.main.startFollow(activeSprite, true, 0.1, 0.1);
    this.bridge?.onHudSync();
  }

  private setupInputs(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.input.keyboard.on('keydown-ONE', () => this.isPlaying && this.selectSpecies('monarch'));
      this.input.keyboard.on('keydown-TWO', () => this.isPlaying && this.selectSpecies('frog'));
      this.input.keyboard.on('keydown-THREE', () => this.isPlaying && this.selectSpecies('dragonfly'));
      this.input.keyboard.on('keydown-FOUR', () => this.isPlaying && this.selectSpecies('grasshopper'));
      this.input.keyboard.on('keydown-M', () => this.isPlaying && this.toggleMagnifyingGlass());
      this.input.keyboard.on('keydown-SPACE', () => {
        if (this.isPlaying) {
          this.tryHatchEgg(this.activeSpecies);
        }
      });
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPlaying || this.isPaused) return;
      meadowAudio.unlock();
      this.pointerDown = true;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerTarget = { x: worldPt.x, y: worldPt.y };
      this.tryHatchEgg(this.activeSpecies);
      this.spawnRipple(worldPt.x, worldPt.y, worldPt.x < POND_MAX_X ? 0x9be2e0 : 0xf4e3a1);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPlaying || this.isPaused || !this.pointerDown) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerTarget = { x: worldPt.x, y: worldPt.y };
    });

    this.input.on('pointerup', () => {
      this.pointerDown = false;
    });
  }

  public updateCameraLayout(): void {
    const cam = this.cameras?.main;
    if (!cam) return;
    const w = this.scale.width;
    const h = this.scale.height;
    const baseZoom = Math.max(0.72, Math.min(1.12, Math.min(w / 1180, h / 680)));
    const targetZoom = this.magnifyingGlass ? baseZoom * 1.35 : baseZoom;
    cam.setZoom(targetZoom);
  }

  public startSeason(): void {
    meadowAudio.unlock();
    this.isPlaying = true;
    this.isPaused = false;
    this.bridge?.onToast('Guide each creature through its life cycle before First Frost!', 3200);
    this.bridge?.onHudSync();
  }

  public selectSpecies(id: SpeciesId): void {
    if (this.activeSpecies === id) return;
    this.activeSpecies = id;
    this.pointerTarget = null;
    meadowAudio.playSfx('ui', 0.45);
    const sp = this.creatureSprites.get(id);
    if (sp) {
      this.cameras.main.startFollow(sp, true, 0.1, 0.1);
    }
    this.bridge?.onHudSync();
  }

  public toggleMagnifyingGlass(): void {
    this.magnifyingGlass = !this.magnifyingGlass;
    meadowAudio.playSfx('ui', 0.5);
    const w = this.scale.width;
    const h = this.scale.height;
    const baseZoom = Math.max(0.72, Math.min(1.12, Math.min(w / 1180, h / 680)));
    const targetZoom = this.magnifyingGlass ? baseZoom * 1.35 : baseZoom;
    this.tweens.add({
      targets: this.cameras.main,
      zoom: targetZoom,
      duration: 280,
      ease: 'Sine.easeOut',
    });
    this.bridge?.onToast(
      this.magnifyingGlass ? 'Magnifying Glass ON — 2x faster foraging & hidden food sight!' : 'Magnifying Glass OFF',
      2000
    );
    this.bridge?.onHudSync();
  }

  public getSeasonName(): SeasonName {
    const p = this.seasonElapsed / this.seasonDuration;
    if (p < 0.34) return 'Spring';
    if (p < 0.68) return 'Summer';
    if (p < 0.96) return 'Autumn';
    return 'First Frost';
  }

  public getSeasonProgress(): number {
    return Math.min(1, this.seasonElapsed / this.seasonDuration);
  }

  public getAdultsCompletedCount(): number {
    let count = 0;
    for (const id of SPECIES_ORDER) {
      if (this.creatures[id]?.isAdult) count++;
    }
    return count;
  }

  private spawnInitialFoods(): void {
    for (let i = 0; i < 6; i++) this.spawnFood('milkweed', i === 5);
    for (let i = 0; i < 6; i++) this.spawnFood('algae', i === 5);
    for (let i = 0; i < 6; i++) this.spawnFood('pond_bug', i === 5);
    for (let i = 0; i < 6; i++) this.spawnFood('clover', i === 5);
  }

  private spawnFood(kind: FoodKind, hidden = false): void {
    let x = 300;
    let y = 500;
    let spriteKey = 'milkweed_leaf';
    let scale = 0.21;

    if (kind === 'milkweed') {
      x = Phaser.Math.Between(MEADOW_MIN_X + 70, WORLD_WIDTH - 120);
      y = Phaser.Math.Between(120, WORLD_HEIGHT - 120);
      spriteKey = 'milkweed_leaf';
      scale = 0.22;
    } else if (kind === 'clover') {
      x = Phaser.Math.Between(MEADOW_MIN_X + 70, WORLD_WIDTH - 120);
      y = Phaser.Math.Between(130, WORLD_HEIGHT - 120);
      spriteKey = 'meadow_clover';
      scale = 0.22;
    } else if (kind === 'algae') {
      x = Phaser.Math.Between(95, POND_MAX_X - 65);
      y = Phaser.Math.Between(120, WORLD_HEIGHT - 120);
      spriteKey = 'aquatic_algae';
      scale = 0.21;
    } else {
      x = Phaser.Math.Between(120, SHORE_MAX_X - 80);
      y = Phaser.Math.Between(120, WORLD_HEIGHT - 120);
      spriteKey = 'pond_insect_prey';
      scale = 0.19;
    }

    const glow = this.add.circle(x, y, 22, hidden ? 0xffe066 : 0xffffff, hidden ? 0.22 : 0.1).setDepth(7);
    const sprite = this.add.image(x, y, spriteKey).setScale(scale).setDepth(8);
    if (hidden) {
      sprite.setAlpha(0.32);
    }

    this.foods.push({
      kind,
      sprite,
      glow,
      x,
      y,
      hidden,
      washingAway: false,
      vx: 0,
      vy: 0,
      baseScale: scale,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  private spawnCuriousFrog(x: number, y: number): void {
    const shadow = this.add.ellipse(x, y + 20, 52, 22, 0x1e2c22, 0.28).setDepth(10);
    const ring = this.add.circle(x, y, 42, 0xb84a39, 0.08).setDepth(9).setVisible(false);
    ring.setStrokeStyle(3, 0xb84a39, 0.75);
    const sprite = this.add.image(x, y, 'curious_frog').setScale(0.32).setDepth(14);
    this.curiousFrogs.push({
      sprite,
      shadow,
      ring,
      x,
      y,
      targetX: x,
      targetY: y,
      state: 'idle',
      timer: 2.2 + Math.random() * 1.5,
      leapStartX: x,
      leapStartY: y,
      leapProgress: 0,
    });
  }

  private tryHatchEgg(id: SpeciesId): void {
    const rt = this.creatures[id];
    const cfg = SPECIES_CONFIGS[id];
    const stage = cfg.stages[rt.stageIndex];
    if (stage.isEgg && rt.metamorphosingTimer <= 0) {
      this.advanceStage(id);
    }
  }

  private advanceStage(id: SpeciesId): void {
    const rt = this.creatures[id];
    const cfg = SPECIES_CONFIGS[id];
    if (rt.stageIndex >= cfg.stages.length - 1) return;

    rt.stageIndex += 1;
    rt.foodCollected = 0;
    const nextStage = cfg.stages[rt.stageIndex];
    const sprite = this.creatureSprites.get(id)!;

    // Charming watercolor metamorphosis burst
    this.playMetamorphosisEffect(rt.x, rt.y, cfg.accentColor);
    meadowAudio.playSfx('metamorphosis', 0.65);

    sprite.setTexture(nextStage.spriteKey);
    sprite.setScale(nextStage.scale * 0.45);
    this.tweens.add({
      targets: sprite,
      scale: nextStage.scale,
      duration: 420,
      ease: 'Back.easeOut',
    });

    this.score += 120;

    if (nextStage.isPupa) {
      rt.metamorphosingTimer = 2.6;
      this.bridge?.onToast(`${cfg.shortName} formed a Chrysalis! Pupating safely...`, 2500);
    } else if (nextStage.isAdult) {
      rt.isAdult = true;
      rt.completedBeforeFrost = this.seasonElapsed < this.seasonDuration;
      this.score += 200;
      this.bridge?.onToast(`${cfg.name} reached Adult stage!`, 2800);

      // Unlock relevant life-cycle badge
      if (cfg.metamorphosis === 'complete') this.unlockBadge('complete_meta');
      if (cfg.metamorphosis === 'incomplete') this.unlockBadge('incomplete_meta');
      if (cfg.metamorphosis === 'amphibian') this.unlockBadge('amphibian_cycle');

      // Check if all 4 completed before First Frost!
      if (this.getAdultsCompletedCount() === SPECIES_ORDER.length && !this.winterTriggered) {
        this.unlockBadge('before_frost');
        this.score += 400;
        this.bridge?.onToast('All 4 life cycles completed before First Frost! Bonus badge earned!', 3200);
        this.winterTriggered = true;
        this.time.delayedCall(2200, () => {
          this.bridge?.onWinterArrive(true, this.score);
        });
      }
    } else {
      this.bridge?.onToast(`${cfg.shortName} grew into a ${nextStage.label}!`, 2200);
    }

    this.bridge?.onHudSync();
  }

  private unlockBadge(badgeId: string): void {
    if (this.unlockedBadges.has(badgeId)) return;
    this.unlockedBadges.add(badgeId);
    meadowAudio.playSfx('badge', 0.65);
    this.bridge?.onBadgeUnlock(badgeId);
  }

  private playMetamorphosisEffect(x: number, y: number, accentHex: string): void {
    const colorNum = Phaser.Display.Color.HexStringToColor(accentHex).color;
    const ring = this.add.circle(x, y, 16, colorNum, 0.25).setDepth(25);
    ring.setStrokeStyle(4, 0xfdf0c2, 0.95);
    this.tweens.add({
      targets: ring,
      scale: 3.1,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10;
      const dot = this.add.circle(x, y, 5, i % 2 === 0 ? 0xfdf0c2 : colorNum, 0.95).setDepth(26);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(ang) * 58,
        y: y + Math.sin(ang) * 58,
        alpha: 0,
        scale: 0.2,
        duration: 560,
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnRipple(x: number, y: number, color: number): void {
    const r = this.add.circle(x, y, 8, color, 0.15).setDepth(5);
    r.setStrokeStyle(2, color, 0.75);
    this.tweens.add({
      targets: r,
      scale: 3.2,
      alpha: 0,
      duration: 420,
      onComplete: () => r.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    // Gentle ambient animation even on title screen
    this.updateFoodVisuals(dt);
    this.updateWeatherOverlay(dt);

    if (!this.isPlaying || this.isPaused) {
      this.updateAmbientTitleLife(dt);
      return;
    }

    // Seasonal clock
    if (!this.winterTriggered) {
      this.seasonElapsed += dt;
      if (this.seasonElapsed >= this.seasonDuration) {
        this.winterTriggered = true;
        this.bridge?.onToast('First Frost has arrived! Guiding adults to Winter Sanctuary...', 2600);
        this.time.delayedCall(1500, () => {
          this.bridge?.onWinterArrive(false, this.score);
        });
      }
    }

    // Dynamic Hazard 1: Rainstorm
    if (this.rainTimer > 0) {
      this.rainTimer -= dt;
      if (this.rainTimer <= 0) {
        this.rainCooldown = 28 + Math.random() * 10;
        // Sprout fresh food after storm
        this.spawnFood('milkweed', false);
        this.spawnFood('algae', false);
        this.spawnFood('pond_bug', false);
        this.spawnFood('clover', false);
      }
    } else {
      this.rainCooldown -= dt;
      if (this.rainCooldown <= 0) {
        this.triggerRainstorm();
      }
    }

    // Dynamic Hazard 2: Mirror Dimension Shimmer
    if (this.mirrorTimer > 0) {
      this.mirrorTimer -= dt;
      if (this.mirrorTimer <= 0) {
        this.mirrorCooldown = 38 + Math.random() * 12;
        this.bridge?.onToast('Pond reflection settled — controls back to normal!', 1800);
      }
    } else {
      this.mirrorCooldown -= dt;
      if (this.mirrorCooldown <= 0) {
        this.triggerMirrorShimmer();
      }
    }

    // Observation deck cooldown
    if (this.deckCooldown > 0) this.deckCooldown -= dt;

    // Update active creature movement & all creatures' timers
    this.updateActiveMovement(dt);
    this.updateCreaturesState(dt);
    this.updateCuriousFrogs(dt);
    this.updateRareMoth(dt);
    this.updateShelterBeacon();

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.2) {
      this.hudSyncAccum = 0;
      this.bridge?.onHudSync();
    }
  }

  private updateAmbientTitleLife(dt: number): void {
    const t = this.time.now * 0.0015;
    for (const id of SPECIES_ORDER) {
      const sp = this.creatureSprites.get(id);
      const rt = this.creatures[id];
      if (!sp || !rt) continue;
      sp.y = rt.y + Math.sin(t + rt.x * 0.01) * 3;
    }
    this.updateCuriousFrogs(dt * 0.5);
  }

  private triggerRainstorm(): void {
    this.rainTimer = 6.5;
    meadowAudio.playSfx('rain', 0.55);
    this.bridge?.onToast('Sudden Rainstorm! Loose food items are washing away!', 2800);
    // Wash away ~35% of unhidden food items
    for (const f of this.foods) {
      if (!f.hidden && Math.random() < 0.38) {
        f.washingAway = true;
        f.vx = -65 - Math.random() * 45;
        f.vy = 28 + Math.random() * 22;
      }
    }
  }

  private triggerMirrorShimmer(): void {
    this.mirrorTimer = 6.5;
    meadowAudio.playSfx('mirror', 0.6);
    this.bridge?.onToast('Mirror Shimmer! Steering controls are temporarily flipped!', 3000);
  }

  private updateActiveMovement(dt: number): void {
    const id = this.activeSpecies;
    const rt = this.creatures[id];
    const cfg = SPECIES_CONFIGS[id];
    const stage = cfg.stages[rt.stageIndex];

    if (rt.stunTimer > 0) {
      rt.stunTimer -= dt;
      return;
    }

    if (stage.isPupa) {
      rt.vx = 0;
      rt.vy = 0;
      return;
    }

    let ix = 0;
    let iy = 0;

    // Keyboard input
    if (this.cursors?.left?.isDown || this.wasd?.A?.isDown) ix -= 1;
    if (this.cursors?.right?.isDown || this.wasd?.D?.isDown) ix += 1;
    if (this.cursors?.up?.isDown || this.wasd?.W?.isDown) iy -= 1;
    if (this.cursors?.down?.isDown || this.wasd?.S?.isDown) iy += 1;

    // Hardware Gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      if (Math.abs(pad.axes[0] ?? 0) > 0.2) ix += pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.2) iy += pad.axes[1];
      break;
    }

    // Pointer / Touch guidance
    if (ix === 0 && iy === 0 && this.pointerTarget) {
      const dx = this.pointerTarget.x - rt.x;
      const dy = this.pointerTarget.y - rt.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        ix = dx / dist;
        iy = dy / dist;
      } else {
        this.pointerTarget = null;
      }
    } else if (ix !== 0 || iy !== 0) {
      this.pointerTarget = null;
    }

    // Hatch egg as soon as player guides it!
    if (stage.isEgg && (Math.abs(ix) > 0.1 || Math.abs(iy) > 0.1)) {
      this.tryHatchEgg(id);
      return;
    }

    // Mirror Dimension flips steering!
    if (this.mirrorTimer > 0) {
      ix = -ix;
      iy = -iy;
    }

    const len = Math.hypot(ix, iy);
    if (len > 0.01) {
      ix /= Math.max(1, len);
      iy /= Math.max(1, len);
    }

    const baseSpeed = stage.isAdult ? 245 : this.magnifyingGlass ? 225 : 190;
    rt.vx = Phaser.Math.Linear(rt.vx, ix * baseSpeed, Math.min(1, dt * 10));
    rt.vy = Phaser.Math.Linear(rt.vy, iy * baseSpeed, Math.min(1, dt * 10));

    let nx = Phaser.Math.Clamp(rt.x + rt.vx * dt, 58, WORLD_WIDTH - 58);
    let ny = Phaser.Math.Clamp(rt.y + rt.vy * dt, 78, WORLD_HEIGHT - 78);

    // Enforce habitat boundaries gently
    if (stage.habitat === 'pond' && nx > POND_MAX_X + 25) {
      nx = POND_MAX_X + 25;
      rt.vx = -30;
    } else if (stage.habitat === 'meadow' && nx < MEADOW_MIN_X - 25) {
      nx = MEADOW_MIN_X - 25;
      rt.vx = 30;
    }

    rt.x = nx;
    rt.y = ny;
  }

  private updateCreaturesState(dt: number): void {
    const t = this.time.now * 0.005;
    const speedMult = this.magnifyingGlass ? 2.0 : 1.0;

    for (const id of SPECIES_ORDER) {
      const rt = this.creatures[id];
      const cfg = SPECIES_CONFIGS[id];
      const stage = cfg.stages[rt.stageIndex];
      const sprite = this.creatureSprites.get(id)!;
      const shadow = this.creatureShadows.get(id)!;
      const label = this.creatureLabels.get(id)!;

      // Pupation timer (Monarch chrysalis)
      if (stage.isPupa && rt.metamorphosingTimer > 0) {
        rt.metamorphosingTimer -= dt * speedMult;
        sprite.setAngle(Math.sin(t * 2.5) * 6);
        if (rt.metamorphosingTimer <= 0) {
          this.advanceStage(id);
        }
      }

      // Passive gentle wandering for completed adults when not selected
      if (id !== this.activeSpecies && rt.isAdult) {
        rt.x = Phaser.Math.Clamp(rt.x + Math.cos(t * 0.35 + cfg.startPos.x) * 28 * dt, 90, WORLD_WIDTH - 90);
        rt.y = Phaser.Math.Clamp(rt.y + Math.sin(t * 0.42 + cfg.startPos.y) * 24 * dt, 100, WORLD_HEIGHT - 100);
      }

      // Sync display objects
      const bob = stage.isAdult ? Math.sin(t * 2.2) * 4 : Math.sin(t * 1.4) * 1.5;
      sprite.setPosition(rt.x, rt.y + bob);
      shadow.setPosition(rt.x, rt.y + (stage.isAdult ? 26 : 16));
      label.setPosition(rt.x, rt.y + 38);

      const speed = Math.hypot(rt.vx, rt.vy);
      if (speed > 18 && !stage.isPupa && !stage.isEgg) {
        const offset = HEADING_OFFSETS[stage.spriteKey] ?? 0;
        const targetRot = Math.atan2(rt.vy, rt.vx) + offset;
        sprite.rotation = Phaser.Math.Angle.RotateTo(sprite.rotation, targetRot, dt * 8);
      }

      if (rt.stunTimer > 0) {
        sprite.setTint(0xffc9a9);
      } else {
        sprite.clearTint();
      }

      // Update floating stage label
      if (stage.foodNeeded && rt.foodCollected < stage.foodCount) {
        label.setText(`${cfg.shortName}: ${rt.foodCollected}/${stage.foodCount}`);
      } else if (stage.shelterNeeded === 'branch') {
        label.setText(`${cfg.shortName}: Find Branch!`);
      } else if (stage.shelterNeeded === 'reeds') {
        label.setText(`${cfg.shortName}: Climb Reeds!`);
      } else if (stage.shelterNeeded === 'shoreline') {
        label.setText(`${cfg.shortName}: Hop to Shore!`);
      } else {
        label.setText(`${cfg.shortName}: ${stage.label}`);
      }

      if (id === this.activeSpecies) {
        this.selectionRing.setPosition(rt.x, rt.y);
        this.selectionRing.setScale(1 + Math.sin(t * 1.6) * 0.07);
      }
    }

    // Check foraging, shelters, and Observation Deck for the active creature
    this.checkActiveInteractions();
  }

  private checkActiveInteractions(): void {
    const id = this.activeSpecies;
    const rt = this.creatures[id];
    const cfg = SPECIES_CONFIGS[id];
    const stage = cfg.stages[rt.stageIndex];
    const forageRadius = this.magnifyingGlass ? 64 : 48;

    // 1. Food foraging
    if (stage.foodNeeded && rt.foodCollected < stage.foodCount) {
      const revealHidden = this.unlockedBadges.size > 0 || this.magnifyingGlass;
      for (let i = this.foods.length - 1; i >= 0; i--) {
        const f = this.foods[i];
        if (f.kind !== stage.foodNeeded) continue;
        if (f.hidden && !revealHidden) continue;
        if (Phaser.Math.Distance.Between(rt.x, rt.y, f.x, f.y) <= forageRadius) {
          rt.foodCollected += 1;
          this.score += f.hidden ? 90 : 50;
          meadowAudio.playSfx(f.kind === 'algae' || f.kind === 'pond_bug' ? 'splash' : 'nibble', 0.55);
          this.spawnRipple(f.x, f.y, 0xffe066);
          f.sprite.destroy();
          f.glow.destroy();
          this.foods.splice(i, 1);
          // Respawn replacement food after a short delay
          const respawnKind = f.kind;
          const wasHidden = f.hidden;
          this.time.delayedCall(3500, () => {
            if (this.scene.isActive()) this.spawnFood(respawnKind, wasHidden);
          });

          // If no shelter required and food complete -> advance immediately!
          if (rt.foodCollected >= stage.foodCount && stage.shelterNeeded === 'none') {
            this.advanceStage(id);
          } else {
            this.bridge?.onHudSync();
          }
          break;
        }
      }
    }

    // 2. Shelter triggers once food count is met
    if (rt.foodCollected >= stage.foodCount) {
      if (stage.shelterNeeded === 'branch') {
        for (const b of SHELTER_SPOTS.branches) {
          if (Phaser.Math.Distance.Between(rt.x, rt.y, b.x, b.y) < 76) {
            rt.x = b.x;
            rt.y = b.y + 16;
            this.advanceStage(id);
            break;
          }
        }
      } else if (stage.shelterNeeded === 'reeds') {
        for (const r of SHELTER_SPOTS.reeds) {
          if (Phaser.Math.Distance.Between(rt.x, rt.y, r.x, r.y) < 76) {
            this.advanceStage(id);
            break;
          }
        }
      } else if (stage.shelterNeeded === 'shoreline') {
        if (rt.x >= SHORE_MIN_X && rt.x <= SHORE_MAX_X) {
          this.advanceStage(id);
        }
      }
    }

    // 3. Observation Deck visit -> attract rare Luna Moth!
    const deck = SHELTER_SPOTS.observationDeck;
    if (
      this.deckCooldown <= 0 &&
      !this.rareMoth.active &&
      Phaser.Math.Distance.Between(rt.x, rt.y, deck.x, deck.y) < 82
    ) {
      this.deckCooldown = 22;
      this.spawnRareMoth();
    }

    // 4. Catch/Sketch Rare Luna Moth
    if (
      this.rareMoth.active &&
      !this.rareMoth.captured &&
      Phaser.Math.Distance.Between(rt.x, rt.y, this.rareMoth.x, this.rareMoth.y) < 68
    ) {
      this.rareMoth.captured = true;
      this.rareMoth.active = false;
      this.rareMoth.sprite.setVisible(false);
      this.rareMoth.glow.setVisible(false);
      this.score += 250;
      this.rareSightings.add('Luna Moth');
      this.unlockBadge('rare_sighting');
      this.bridge?.onRareSighting('Luna Moth');
      this.bridge?.onToast('Rare Luna Moth sketched in Field Journal! (+250 pts)', 3000);
      this.playMetamorphosisEffect(this.rareMoth.x, this.rareMoth.y, '#9be5b4');
    }
  }

  private spawnRareMoth(): void {
    this.rareMoth.active = true;
    this.rareMoth.captured = false;
    this.rareMoth.x = 120;
    this.rareMoth.y = Phaser.Math.Between(220, 760);
    this.rareMoth.vx = 95;
    this.rareMoth.vy = 0;
    this.rareMoth.sprite.setPosition(this.rareMoth.x, this.rareMoth.y).setVisible(true);
    this.rareMoth.glow.setPosition(this.rareMoth.x, this.rareMoth.y).setVisible(true);
    meadowAudio.playSfx('badge', 0.5);
    this.bridge?.onToast('Observation Deck: A rare Luna Moth is gliding across the meadow!', 3000);
  }

  private updateRareMoth(dt: number): void {
    if (!this.rareMoth.active) return;
    this.rareMoth.x += this.rareMoth.vx * dt;
    this.rareMoth.y += Math.sin(this.time.now * 0.004) * 58 * dt;
    this.rareMoth.sprite.setPosition(this.rareMoth.x, this.rareMoth.y);
    this.rareMoth.glow.setPosition(this.rareMoth.x, this.rareMoth.y);
    if (this.rareMoth.x > WORLD_WIDTH + 80) {
      this.rareMoth.active = false;
      this.rareMoth.sprite.setVisible(false);
      this.rareMoth.glow.setVisible(false);
    }
  }

  private updateCuriousFrogs(dt: number): void {
    const activeRt = this.creatures[this.activeSpecies];
    const activeStage = SPECIES_CONFIGS[this.activeSpecies].stages[activeRt.stageIndex];

    for (const frog of this.curiousFrogs) {
      frog.timer -= dt;
      if (frog.state === 'idle') {
        if (frog.timer <= 0) {
          frog.state = 'telegraph';
          frog.timer = 0.75;
          frog.leapStartX = frog.x;
          frog.leapStartY = frog.y;
          frog.targetX = Phaser.Math.Clamp(frog.x + Phaser.Math.Between(-210, 210), 420, 1180);
          frog.targetY = Phaser.Math.Clamp(frog.y + Phaser.Math.Between(-180, 180), 150, WORLD_HEIGHT - 150);
          frog.sprite.rotation = Math.atan2(frog.targetY - frog.y, frog.targetX - frog.x);
          frog.ring.setPosition(frog.targetX, frog.targetY).setVisible(true);
        }
      } else if (frog.state === 'telegraph') {
        frog.ring.setScale(0.75 + Math.sin(this.time.now * 0.02) * 0.15);
        if (frog.timer <= 0) {
          frog.state = 'leaping';
          frog.leapProgress = 0;
          if (this.isPlaying) meadowAudio.playSfx('frog_leap', 0.35);
        }
      } else if (frog.state === 'leaping') {
        frog.leapProgress += dt * 1.65;
        const p = Math.min(1, frog.leapProgress);
        frog.x = Phaser.Math.Linear(frog.leapStartX, frog.targetX, p);
        frog.y = Phaser.Math.Linear(frog.leapStartY, frog.targetY, p);
        const arc = Math.sin(p * Math.PI) * 38;
        frog.sprite.setPosition(frog.x, frog.y - arc);
        frog.sprite.setScale(0.32 + Math.sin(p * Math.PI) * 0.07);
        frog.shadow.setPosition(frog.x, frog.y + 20);
        if (p >= 1) {
          frog.state = 'idle';
          frog.timer = 2.4 + Math.random() * 1.8;
          frog.ring.setVisible(false);
          frog.sprite.setScale(0.32);
          if (this.isPlaying) {
            this.spawnRipple(frog.x, frog.y, 0xd8c39e);
          }
        }
      }

      // Check startle bump on active juvenile creature
      if (
        this.isPlaying &&
        !activeStage.isAdult &&
        !activeStage.isPupa &&
        activeRt.stunTimer <= 0 &&
        Phaser.Math.Distance.Between(activeRt.x, activeRt.y, frog.x, frog.y) < 52
      ) {
        activeRt.stunTimer = 0.85;
        const pushAng = Math.atan2(activeRt.y - frog.y, activeRt.x - frog.x);
        activeRt.x = Phaser.Math.Clamp(activeRt.x + Math.cos(pushAng) * 58, 60, WORLD_WIDTH - 60);
        activeRt.y = Phaser.Math.Clamp(activeRt.y + Math.sin(pushAng) * 58, 80, WORLD_HEIGHT - 80);
        this.pointerTarget = null;
        meadowAudio.playSfx('frog_leap', 0.5);
        this.bridge?.onToast('Startled by a curious bullfrog! Sneak around its leap ring.', 2000);
      }
    }
  }

  private updateFoodVisuals(dt: number): void {
    const revealHidden = this.unlockedBadges.size > 0 || this.magnifyingGlass;
    const t = this.time.now * 0.003;

    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      if (f.washingAway) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.sprite.setPosition(f.x, f.y).setAlpha(Math.max(0, f.sprite.alpha - dt * 0.32));
        f.glow.setPosition(f.x, f.y).setAlpha(0);
        if (f.sprite.alpha <= 0.05 || f.x < -40) {
          f.sprite.destroy();
          f.glow.destroy();
          this.foods.splice(i, 1);
        }
        continue;
      }

      const bob = Math.sin(t + f.bobPhase) * 2.5;
      f.sprite.setPosition(f.x, f.y + bob);
      f.glow.setPosition(f.x, f.y + bob);

      if (f.hidden) {
        if (revealHidden) {
          f.sprite.setAlpha(0.95);
          f.glow.setAlpha(0.38 + Math.sin(t * 2 + f.bobPhase) * 0.16);
          f.glow.setScale(1.15);
        } else {
          f.sprite.setAlpha(0.24);
          f.glow.setAlpha(0.06);
        }
      } else {
        f.glow.setAlpha(0.12 + Math.sin(t + f.bobPhase) * 0.06);
      }
    }
  }

  private updateShelterBeacon(): void {
    const rt = this.creatures[this.activeSpecies];
    const stage = SPECIES_CONFIGS[this.activeSpecies].stages[rt.stageIndex];
    if (rt.foodCollected >= stage.foodCount && stage.shelterNeeded === 'branch') {
      const spot = SHELTER_SPOTS.branches[0];
      this.beaconRing.setPosition(spot.x, spot.y).setVisible(true);
      this.beaconRing.setScale(1 + Math.sin(this.time.now * 0.007) * 0.14);
    } else if (rt.foodCollected >= stage.foodCount && stage.shelterNeeded === 'reeds') {
      const spot = SHELTER_SPOTS.reeds[0];
      this.beaconRing.setPosition(spot.x, spot.y).setVisible(true);
      this.beaconRing.setScale(1 + Math.sin(this.time.now * 0.007) * 0.14);
    } else {
      this.beaconRing.setVisible(false);
    }
  }

  private updateWeatherOverlay(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.weatherOverlay.clear();

    // Subtle seasonal light wash
    const prog = this.getSeasonProgress();
    if (prog > 0.65) {
      const autumnAlpha = Math.min(0.14, (prog - 0.65) * 0.4);
      this.weatherOverlay.fillStyle(prog > 0.9 ? 0xaad4f5 : 0xe39d44, autumnAlpha);
      this.weatherOverlay.fillRect(0, 0, w, h);
    }

    // Rainstorm streaks
    if (this.rainTimer > 0) {
      this.weatherOverlay.fillStyle(0x2b5468, 0.14);
      this.weatherOverlay.fillRect(0, 0, w, h);
      this.weatherOverlay.lineStyle(2, 0xd8f1ff, 0.65);
      for (const drop of this.rainDrops) {
        drop.x -= drop.speed * 0.25 * dt;
        drop.y += drop.speed * dt;
        if (drop.y > h + 20) {
          drop.y = -20;
          drop.x = Math.random() * (w + 160);
        }
        this.weatherOverlay.lineBetween(drop.x, drop.y, drop.x - drop.len * 0.25, drop.y + drop.len);
      }
    }

    // Mirror Dimension shimmer border
    if (this.mirrorTimer > 0) {
      const pulse = 0.22 + Math.sin(this.time.now * 0.01) * 0.08;
      this.weatherOverlay.lineStyle(12, 0xc996f5, pulse);
      this.weatherOverlay.strokeRect(6, 6, w - 12, h - 12);
    }

    // Magnifying Glass warm brass lens ring
    this.lensOverlay.clear();
    if (this.magnifyingGlass) {
      const r = Math.min(w, h) * 0.44;
      this.lensOverlay.lineStyle(6, 0xc9933b, 0.55);
      this.lensOverlay.strokeCircle(w / 2, h / 2, r);
      this.lensOverlay.lineStyle(2, 0xfff3c4, 0.4);
      this.lensOverlay.strokeCircle(w / 2, h / 2, r - 6);
    }
  }
}
