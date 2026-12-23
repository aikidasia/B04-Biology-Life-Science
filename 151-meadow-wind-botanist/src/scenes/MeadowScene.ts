import Phaser from 'phaser';
import { MeadowAudio } from '../audio';
import { STAGES, TRAIT_CATALOG } from '../levels';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from '../platform';
import {
  BriarConfig,
  CanopyBranchConfig,
  ClearingConfig,
  SaveData,
  StageConfig,
  TraitId,
} from '../types';
import { MeadowUI } from '../ui';

interface AnimManifest {
  origin?: [number, number];
  cycleSeconds?: number;
  strideHeights?: number;
}

interface CritterActor {
  kind: 'rabbit' | 'fox' | 'deer';
  sprite: Phaser.GameObjects.Sprite;
  minX: number;
  maxX: number;
  y: number;
  speed: number;
  dir: number;
  animKey: string;
  onScreenHeight: number;
}

interface BirdActor {
  sprite: Phaser.GameObjects.Sprite;
  homeX: number;
  homeY: number;
  patrolRadius: number;
  speed: number;
  phase: number;
  swooping: boolean;
  stunTimer: number;
}

interface RainActor {
  sprite: Phaser.GameObjects.Image;
  minX: number;
  maxX: number;
  y: number;
  speed: number;
  dir: number;
  width: number;
}

interface BranchActor {
  sprite: Phaser.GameObjects.Image;
  cfg: CanopyBranchConfig;
  currentX: number;
}

interface SeedState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  traits: TraitId[];
  inWater: boolean;
  hitchCritter: CritterActor | null;
  soakedTimer: number;
  age: number;
  container: Phaser.GameObjects.Container | null;
  spinAngle: number;
}

interface AmbientPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

const ANIM_KEYS = [
  'botanist_idle',
  'botanist_toss',
  'botanist_cheer',
  'fox_trot',
  'rabbit_hop',
  'deer_walk',
  'bird_fly',
] as const;

export class MeadowScene extends Phaser.Scene {
  private ui!: MeadowUI;
  private audio = new MeadowAudio();
  private save: SaveData = { ...DEFAULT_SAVE, completedStages: [], companions: [] };
  private unsubscribeAutoSave: (() => void) | null = null;

  private stageIndex = 0;
  private stage: StageConfig = STAGES[0];
  private colonizedIds = new Set<string>();
  private attachedTraits: TraitId[] = ['parachute'];

  // World layers & visuals
  private bgSky!: Phaser.GameObjects.TileSprite;
  private bgHillsFar!: Phaser.GameObjects.TileSprite;
  private bgHillsMid!: Phaser.GameObjects.TileSprite;
  private groundTile!: Phaser.GameObjects.TileSprite;
  private worldContainer!: Phaser.GameObjects.Container;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private aimGraphics!: Phaser.GameObjects.Graphics;
  private fogGraphics!: Phaser.GameObjects.Graphics;

  private botanist!: Phaser.GameObjects.Sprite;
  private crownSprite: Phaser.GameObjects.Image | null = null;
  private botanistBusy = false;

  private critters: CritterActor[] = [];
  private birds: BirdActor[] = [];
  private rainClouds: RainActor[] = [];
  private branches: BranchActor[] = [];
  private clearingBlooms = new Map<string, Phaser.GameObjects.Image>();
  private companionsContainer!: Phaser.GameObjects.Container;
  private feastContainer!: Phaser.GameObjects.Container;

  private seed: SeedState = {
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    traits: [],
    inWater: false,
    hitchCritter: null,
    soakedTimer: 0,
    age: 0,
    container: null,
    spinAngle: 0,
  };

  // Aim & camera state
  private aimAngleDeg = 38;
  private aimPower = 0.72;
  private isDraggingAim = false;
  private isPanningCamera = false;
  private panStartX = 0;
  private panCamStartX = 0;
  private scouting = false;
  private scoutTimer = 0;

  // Weather & time state
  private elapsedSec = 0;
  private currentWind = 40;
  private isGaleActive = false;
  private puffs: AmbientPuff[] = [];
  private lastEvent = 'ready';
  private screenState: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private gamepadLaunchLatch = false;

  private animMeta = new Map<string, AnimManifest>();
  private resizeHandler: (() => void) | null = null;

  constructor() {
    super({ key: 'MeadowScene' });
  }

  preload(): void {
    // Backgrounds
    this.load.image('meadow_sky', 'assets/backgrounds/meadow_sky.png');
    this.load.image('meadow_hills_far', 'assets/backgrounds/meadow_hills_far.png');
    this.load.image('meadow_hills_mid', 'assets/backgrounds/meadow_hills_mid.png');
    this.load.image('ground_soil', 'assets/backgrounds/ground_soil.png');

    // Static sprites & traits
    this.load.image('parent_tree', 'assets/sprites/parent_tree.png');
    this.load.image('seed_core', 'assets/sprites/seed_core.png');
    this.load.image('trait_parachute', 'assets/sprites/trait_parachute.png');
    this.load.image('trait_samara', 'assets/sprites/trait_samara.png');
    this.load.image('trait_coconut', 'assets/sprites/trait_coconut.png');
    this.load.image('trait_burr', 'assets/sprites/trait_burr.png');
    this.load.image('trait_shell', 'assets/sprites/trait_shell.png');
    this.load.image('golden_bloom', 'assets/sprites/golden_bloom.png');
    this.load.image('briar_thicket', 'assets/sprites/briar_thicket.png');
    this.load.image('rain_cloud', 'assets/sprites/rain_cloud.png');
    this.load.image('canopy_branch', 'assets/sprites/canopy_branch.png');
    this.load.image('flower_crown', 'assets/sprites/flower_crown.png');

    // In-game idle fallbacks
    this.load.image('botanist_idle_fallback', 'assets/botanist_idle.png');
    this.load.image('fox_idle_fallback', 'assets/fox_idle.png');
    this.load.image('rabbit_idle_fallback', 'assets/rabbit_idle.png');
    this.load.image('deer_idle_fallback', 'assets/deer_idle.png');
    this.load.image('bird_idle_fallback', 'assets/bird_idle.png');

    // Animated sprite packs
    for (const key of ANIM_KEYS) {
      this.load.pack(`${key}_pack`, `assets/${key}/pack.json`);
    }
  }

  create(): void {
    this.screenState = 'title';
    this.paused = false;
    this.botanistBusy = false;
    this.scouting = false;
    this.isDraggingAim = false;
    this.isPanningCamera = false;
    this.panStartX = 0;
    this.panCamStartX = 0;
    this.elapsedSec = 0;

    // Cache animation metadata
    this.animMeta.clear();
    for (const key of ANIM_KEYS) {
      const json = this.cache.json.get(`${key}__anims`) as AnimManifest | undefined;
      if (json) {
        this.animMeta.set(key, json);
      }
    }

    // Parallax backgrounds: full-bleed sky + bottom-anchored hills pinned to groundY
    this.bgSky = this.add.tileSprite(0, 0, 2600, 1024, 'meadow_sky').setOrigin(0.5, 0.5).setScrollFactor(0, 0);
    this.bgHillsFar = this.add.tileSprite(0, 598, 2600, 720, 'meadow_hills_far').setOrigin(0.5, 1).setScrollFactor(0, 1);
    this.bgHillsMid = this.add.tileSprite(0, 608, 2600, 680, 'meadow_hills_mid').setOrigin(0.5, 1).setScrollFactor(0, 1);

    this.worldContainer = this.add.container(0, 0);
    this.groundTile = this.add.tileSprite(0, 590, 2600, 280, 'ground_soil').setOrigin(0, 0);
    this.fxGraphics = this.add.graphics();
    this.aimGraphics = this.add.graphics();
    this.fogGraphics = this.add.graphics();

    this.companionsContainer = this.add.container(0, 0);
    this.feastContainer = this.add.container(0, 0);

    // Ensure proper depth layering
    this.bgSky.setDepth(0);
    this.bgHillsFar.setDepth(1);
    this.bgHillsMid.setDepth(2);
    this.groundTile.setDepth(3);
    this.worldContainer.setDepth(5);
    this.companionsContainer.setDepth(7);
    this.feastContainer.setDepth(8);
    this.fxGraphics.setDepth(12);
    this.aimGraphics.setDepth(14);
    this.fogGraphics.setDepth(16);

    // Initialize ambient dandelion puffs
    this.puffs = [];
    for (let i = 0; i < 28; i++) {
      this.puffs.push({
        x: Math.random() * 2400,
        y: 80 + Math.random() * 480,
        vx: 14 + Math.random() * 22,
        vy: -5 + Math.random() * 10,
        size: 2.5 + Math.random() * 3.5,
        alpha: 0.45 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Bind UI
    this.ui = new MeadowUI({
      onStartGame: () => {
        this.audio.unlock();
        this.screenState = 'playing';
        this.ui.showToast(this.stage.tip, false, 3600);
        this.syncWindowHandle();
      },
      onAttachTrait: (trait) => {
        this.audio.unlock();
        this.attachTrait(trait);
      },
      onRemoveSlot: (slotIdx) => {
        this.audio.unlock();
        this.removeSlot(slotIdx);
      },
      onLaunchSeed: () => {
        this.audio.unlock();
        this.launchSeed();
      },
      onResetSeed: () => {
        this.audio.unlock();
        this.resetActiveSeed('Fresh seed pod ready!');
      },
      onScoutMeadow: () => {
        this.audio.unlock();
        this.startScoutPan();
      },
      onSelectStage: (idx) => {
        this.audio.unlock();
        this.loadStage(idx);
      },
      onToggleAudio: () => {
        this.audio.unlock();
        const nextMuted = !this.audio.isMuted();
        this.audio.setMuted(nextMuted);
        this.save.muted = nextMuted;
        this.ui.setMutedLabel(nextMuted);
        persistSaveData(this.save);
      },
    });

    this.setupInputs();
    this.loadStage(0);
    this.updateCameraLayout();

    // Responsive resize handling
    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // Hydrate saved progress asynchronously without blocking boot
    loadSaveData().then((loaded) => {
      this.save = loaded;
      this.audio.setMuted(this.save.muted);
      this.ui.setMutedLabel(this.save.muted);
      this.refreshCompanionsAndCrown();
      this.refreshHud();
      this.unsubscribeAutoSave = registerAutoSave(() => this.save);
    });

    this.registerWindowHandle();
  }

  private getAvailableSlots(): number {
    return Math.min(3, 1 + this.save.ancientSprouts);
  }

  private playSpriteAnim(sprite: Phaser.GameObjects.Sprite, key: string, ignoreIfPlaying = true): void {
    const meta = this.animMeta.get(key);
    const ox = meta?.origin?.[0] ?? 0.5;
    const oy = meta?.origin?.[1] ?? 0.96;
    sprite.setOrigin(ox, oy);
    sprite.setScale(1);
    if (this.anims.exists(key)) {
      sprite.play(key, ignoreIfPlaying);
    }
  }

  private loadStage(index: number): void {
    this.stageIndex = Phaser.Math.Clamp(index, 0, STAGES.length - 1);
    this.stage = STAGES[this.stageIndex];
    this.colonizedIds.clear();
    this.clearActiveSeed();
    this.scouting = false;

    // Clear previous world objects
    this.worldContainer.removeAll(true);
    this.critters = [];
    this.birds = [];
    this.rainClouds = [];
    this.branches = [];
    this.clearingBlooms.clear();

    const s = this.stage;
    this.groundTile.setPosition(0, s.groundY).setSize(s.worldWidth + 200, 320);

    // Parent tree on the hillside left
    const tree = this.add.image(s.botanistX - 60, s.groundY + 18, 'parent_tree')
      .setOrigin(0.5, 1)
      .setScale(0.76);
    this.worldContainer.add(tree);

    // Botanist on the lookout platform
    const botTex = this.textures.exists('botanist_idle__f000')
      ? 'botanist_idle__f000'
      : 'botanist_idle_fallback';
    this.botanist = this.add.sprite(s.botanistX, s.botanistY, botTex);
    this.playSpriteAnim(this.botanist, 'botanist_idle', false);
    this.worldContainer.add(this.botanist);

    // Crown sprite (visible if unlocked)
    this.crownSprite = this.add.image(s.botanistX, s.botanistY - 94, 'flower_crown')
      .setScale(0.18)
      .setVisible(this.save.crownUnlocked);
    this.worldContainer.add(this.crownSprite);

    // Clearings labels & sunlit soil markers
    for (const c of s.clearings) {
      const label = this.add.text(c.x, c.y + 24, c.label, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#fff9e6',
        stroke: '#3a2b1c',
        strokeThickness: 4,
      }).setOrigin(0.5, 0);
      this.worldContainer.add(label);
    }

    // Shade zone label under parent oak
    const shadeLabel = this.add.text(s.shadeEndX - 115, s.groundY + 24, 'Parent Tree Shade', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '13px',
      color: '#dce8d5',
      stroke: '#253322',
      strokeThickness: 3,
    }).setOrigin(0.5, 0);
    this.worldContainer.add(shadeLabel);

    // Overgrown Briars
    for (const b of s.briars) {
      const briar = this.add.image(b.x, b.y + 8, 'briar_thicket')
        .setOrigin(0.5, 1)
        .setDisplaySize(b.width + 20, b.height + 16);
      this.worldContainer.add(briar);
    }

    // Woodland Critters
    for (const cCfg of s.critters) {
      const animKey =
        cCfg.kind === 'rabbit' ? 'rabbit_hop' : cCfg.kind === 'fox' ? 'fox_trot' : 'deer_walk';
      const fallback = `${cCfg.kind}_idle_fallback`;
      const texKey = this.textures.exists(`${animKey}__f000`) ? `${animKey}__f000` : fallback;
      const sp = this.add.sprite(cCfg.startX, cCfg.y + 4, texKey);
      this.playSpriteAnim(sp, animKey, false);
      const onScreenH = cCfg.kind === 'rabbit' ? 54 : cCfg.kind === 'fox' ? 68 : 96;
      const meta = this.animMeta.get(animKey);
      const cycleSec = meta?.cycleSeconds ?? 0.6;
      const stride = meta?.strideHeights ?? 1.0;
      const rate = Phaser.Math.Clamp((cCfg.speed * cycleSec) / (stride * onScreenH), 0.6, 2.0);
      sp.anims.timeScale = rate;

      this.worldContainer.add(sp);
      this.critters.push({
        kind: cCfg.kind,
        sprite: sp,
        minX: cCfg.minX,
        maxX: cCfg.maxX,
        y: cCfg.y,
        speed: cCfg.speed,
        dir: 1,
        animKey,
        onScreenHeight: onScreenH,
      });
    }

    // Passing Rain Clouds
    for (const rc of s.rainClouds) {
      const cloud = this.add.image((rc.minX + rc.maxX) * 0.5, rc.y, 'rain_cloud')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(rc.width + 45, 125);
      this.worldContainer.add(cloud);
      this.rainClouds.push({
        sprite: cloud,
        minX: rc.minX,
        maxX: rc.maxX,
        y: rc.y,
        speed: rc.speed,
        dir: 1,
        width: rc.width,
      });
    }

    // Hungry Birds
    for (let i = 0; i < s.birds.length; i++) {
      const bCfg = s.birds[i];
      const texKey = this.textures.exists('bird_fly__f000') ? 'bird_fly__f000' : 'bird_idle_fallback';
      const sp = this.add.sprite(bCfg.homeX, bCfg.homeY, texKey);
      this.playSpriteAnim(sp, 'bird_fly', false);
      this.worldContainer.add(sp);
      this.birds.push({
        sprite: sp,
        homeX: bCfg.homeX,
        homeY: bCfg.homeY,
        patrolRadius: bCfg.patrolRadius,
        speed: bCfg.speed,
        phase: i * 1.9,
        swooping: false,
        stunTimer: 0,
      });
    }

    // Closing Canopy Branches
    for (const cb of s.canopyBranches) {
      const sp = this.add.image(cb.openX, cb.y, 'canopy_branch')
        .setOrigin(0.15, 0.5)
        .setFlipX(true)
        .setScale(0.68);
      this.worldContainer.add(sp);
      this.branches.push({
        sprite: sp,
        cfg: cb,
        currentX: cb.openX,
      });
    }

    // Default helpful trait for the stage if slots empty or locked
    const maxStageReached = Math.max(this.stageIndex, this.save.unlockedStage);
    this.attachedTraits = this.attachedTraits.filter((t) => {
      const meta = TRAIT_CATALOG.find((m) => m.id === t);
      return meta && meta.unlockStage <= maxStageReached;
    });
    const slots = this.getAvailableSlots();
    if (this.attachedTraits.length > slots) {
      this.attachedTraits = this.attachedTraits.slice(0, slots);
    }
    if (this.attachedTraits.length === 0) {
      const suggested: TraitId =
        this.stageIndex === 1 ? 'coconut' : this.stageIndex === 2 ? 'burr' : 'parachute';
      this.attachedTraits = [suggested];
    }

    // Reset camera to botanist
    this.cameras.main.setBounds(0, 0, s.worldWidth, 720);
    this.cameras.main.scrollX = 0;

    this.refreshCompanionsAndCrown();
    this.refreshHud();
    if (this.screenState === 'playing') {
      this.ui.showToast(s.tip, false, 3600);
    }
    this.syncWindowHandle();
  }

  private refreshCompanionsAndCrown(): void {
    if (this.crownSprite) {
      this.crownSprite.setVisible(this.save.crownUnlocked);
    }
    this.companionsContainer.removeAll(true);
    const baseX = this.stage.botanistX - 155;
    const baseY = this.stage.groundY + 4;
    this.save.companions.forEach((comp, idx) => {
      const animKey = comp === 'rabbit' ? 'rabbit_hop' : comp === 'fox' ? 'fox_trot' : 'deer_walk';
      const fallback = `${comp}_idle_fallback`;
      const texKey = this.textures.exists(`${animKey}__f000`) ? `${animKey}__f000` : fallback;
      const sp = this.add.sprite(baseX + idx * 54, baseY, texKey);
      this.playSpriteAnim(sp, animKey, false);
      sp.anims.timeScale = 0.65;
      this.companionsContainer.add(sp);
    });

    // If all 5 stages completed, show Grand Canopy Blooms & Feast decorations!
    this.feastContainer.removeAll(true);
    if (this.save.crownUnlocked) {
      const positions = [150, 230, 320, 400];
      positions.forEach((px, i) => {
        const bloom = this.add.image(px, this.stage.groundY - 4 - (i % 2) * 10, 'golden_bloom')
          .setOrigin(0.5, 1)
          .setScale(0.24 + (i % 2) * 0.05);
        this.feastContainer.add(bloom);
      });
    }
  }

  private updateCameraLayout(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const w = this.scale.width;
    const h = this.scale.height;
    // Scale vertically so the 720px world height fills viewport nicely without cropping
    const zoom = Phaser.Math.Clamp(h / 720, 0.54, 1.35);
    cam.setZoom(zoom);
    cam.setBounds(0, 0, this.stage.worldWidth, 720);
    // Keep ground nicely above bottom workshop tray
    const visibleH = h / zoom;
    const targetScrollY = 720 - visibleH;
    cam.scrollY = Math.max(0, targetScrollY * 0.5);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const coverW = w / zoom + 240;
    const coverH = h / zoom + 240;
    const skyScale = coverH / 1024;
    this.bgSky.setPosition(cx, cy).setSize(coverW, coverH).setTileScale(skyScale, skyScale);

    const farH = 620;
    const farScale = farH / 1024;
    this.bgHillsFar.setPosition(cx, this.stage.groundY + 6).setSize(coverW, farH).setTileScale(farScale, farScale);

    const midH = 540;
    const midScale = midH / 1024;
    this.bgHillsMid.setPosition(cx, this.stage.groundY + 12).setSize(coverW, midH).setTileScale(midScale, midScale);
  }

  private setupInputs(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.ui.isModalVisible()) return;
      this.audio.unlock();

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const distToBotanist = Phaser.Math.Distance.Between(
        worldPt.x,
        worldPt.y,
        this.stage.botanistX + 20,
        this.stage.botanistY - 45
      );

      if (!this.seed.active && (distToBotanist < 260 || worldPt.x < this.stage.botanistX + 280)) {
        this.isDraggingAim = true;
        this.scouting = false;
        this.updateAimFromWorldPoint(worldPt.x, worldPt.y);
      } else {
        this.isPanningCamera = true;
        this.scouting = false;
        this.panStartX = pointer.x;
        this.panCamStartX = this.cameras.main.scrollX;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isDraggingAim) {
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.updateAimFromWorldPoint(worldPt.x, worldPt.y);
      } else if (this.isPanningCamera && pointer.isDown) {
        const dx = (this.panStartX - pointer.x) / this.cameras.main.zoom;
        this.cameras.main.scrollX = Phaser.Math.Clamp(
          this.panCamStartX + dx,
          0,
          Math.max(0, this.stage.worldWidth - this.scale.width / this.cameras.main.zoom)
        );
      }
    });

    this.input.on('pointerup', () => {
      if (this.isDraggingAim) {
        this.isDraggingAim = false;
        if (!this.seed.active && this.screenState === 'playing') {
          this.launchSeed();
        }
      }
      this.isPanningCamera = false;
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.ui.isTitleVisible()) {
        this.ui.hideTitle();
        this.audio.unlock();
        this.screenState = 'playing';
        this.syncWindowHandle();
        return;
      }
      if (this.screenState === 'playing' && !this.ui.isModalVisible()) {
        this.audio.unlock();
        if (!this.seed.active) this.launchSeed();
        else this.resetActiveSeed('Fresh seed pod ready!');
      }
    });

    this.input.keyboard?.on('keydown-R', () => {
      if (this.screenState === 'playing') {
        this.resetActiveSeed('Fresh seed pod ready!');
      }
    });
  }

  private updateAimFromWorldPoint(wx: number, wy: number): void {
    const originX = this.stage.botanistX + 26;
    const originY = this.stage.botanistY - 58;
    // Allow either forward-aiming (pointing toward target) or slingshot pullback
    let dx = wx - originX;
    let dy = originY - wy;
    if (dx < -20) {
      // Slingshot pullback mode
      dx = -dx;
      dy = -dy;
    }
    const dist = Math.hypot(dx, dy);
    const angle = Phaser.Math.RadToDeg(Math.atan2(dy, Math.max(18, dx)));
    this.aimAngleDeg = Phaser.Math.Clamp(angle, -12, 74);
    this.aimPower = Phaser.Math.Clamp(dist / 220, 0.35, 1.0);
  }

  public attachTrait(trait: TraitId): void {
    const meta = TRAIT_CATALOG.find((t) => t.id === trait);
    const maxStageReached = Math.max(this.stageIndex, this.save.unlockedStage);
    if (!meta || meta.unlockStage > maxStageReached) return;

    const existingIdx = this.attachedTraits.indexOf(trait);
    if (existingIdx >= 0) {
      // Clicking an already-attached trait removes it if > 0
      this.attachedTraits.splice(existingIdx, 1);
      this.audio.play('attach', 0.45);
      this.refreshHud();
      this.syncWindowHandle();
      return;
    }

    const slots = this.getAvailableSlots();
    if (this.attachedTraits.length >= slots) {
      // Replace the oldest trait for effortless K-G4 swapping
      this.attachedTraits.shift();
    }
    this.attachedTraits.push(trait);
    this.audio.play('attach', 0.55);
    this.refreshHud();
    this.syncWindowHandle();
  }

  private removeSlot(slotIdx: number): void {
    if (slotIdx >= 0 && slotIdx < this.attachedTraits.length) {
      this.attachedTraits.splice(slotIdx, 1);
      this.audio.play('attach', 0.4);
      this.refreshHud();
      this.syncWindowHandle();
    }
  }

  private startScoutPan(): void {
    if (this.seed.active) return;
    this.scouting = true;
    this.scoutTimer = 0;
  }

  public launchSeed(angleDeg?: number, power?: number): void {
    if (this.seed.active) return;
    if (typeof angleDeg === 'number') this.aimAngleDeg = Phaser.Math.Clamp(angleDeg, -12, 74);
    if (typeof power === 'number') this.aimPower = Phaser.Math.Clamp(power, 0.3, 1.0);

    this.scouting = false;
    const originX = this.stage.botanistX + 28;
    const originY = this.stage.botanistY - 58;
    const traits = [...this.attachedTraits];

    // Play botanist toss animation
    this.botanistBusy = true;
    this.playSpriteAnim(this.botanist, 'botanist_toss', false);
    this.botanist.once('animationcomplete', () => {
      this.botanistBusy = false;
      this.playSpriteAnim(this.botanist, 'botanist_idle', false);
    });

    // Build seed pod container
    const container = this.add.container(originX, originY).setDepth(11);
    const core = this.add.image(0, 0, 'seed_core').setScale(0.14);
    container.add(core);

    if (traits.includes('coconut')) {
      container.add(this.add.image(0, 6, 'trait_coconut').setScale(0.2));
    }
    if (traits.includes('burr')) {
      container.add(this.add.image(0, 0, 'trait_burr').setScale(0.18));
    }
    if (traits.includes('shell')) {
      container.add(this.add.image(0, -4, 'trait_shell').setScale(0.17));
    }
    if (traits.includes('samara')) {
      container.add(this.add.image(0, -14, 'trait_samara').setScale(0.22));
    }
    if (traits.includes('parachute')) {
      container.add(this.add.image(0, -24, 'trait_parachute').setScale(0.24));
    }

    // Calculate initial velocity
    const hasParachute = traits.includes('parachute');
    const hasSamara = traits.includes('samara');
    const hasCoconut = traits.includes('coconut');
    const baseSpeed = 420 + this.aimPower * 270;
    const speedFactor = hasCoconut ? 0.92 : hasParachute ? 0.84 : hasSamara ? 1.04 : 0.96;
    const rad = Phaser.Math.DegToRad(this.aimAngleDeg);

    this.seed = {
      active: true,
      x: originX,
      y: originY,
      vx: Math.cos(rad) * baseSpeed * speedFactor,
      vy: -Math.sin(rad) * baseSpeed * speedFactor,
      traits,
      inWater: false,
      hitchCritter: null,
      soakedTimer: 0,
      age: 0,
      container,
      spinAngle: 0,
    };

    this.audio.play('launch', 0.65);
    this.ui.setLaunchEnabled(false);
    this.lastEvent = 'launched';
    this.syncWindowHandle();
  }

  private clearActiveSeed(): void {
    if (this.seed.container) {
      this.seed.container.destroy(true);
      this.seed.container = null;
    }
    this.seed.active = false;
    this.seed.hitchCritter = null;
    this.seed.inWater = false;
    this.ui?.setLaunchEnabled(true);
  }

  private resetActiveSeed(reason?: string, warn = false): void {
    this.clearActiveSeed();
    if (reason) {
      this.ui.showToast(reason, warn, 2400);
    }
    this.syncWindowHandle();
  }

  private refreshHud(): void {
    this.ui.updateHud(
      this.stage,
      this.colonizedIds.size,
      this.getAvailableSlots(),
      this.attachedTraits,
      this.save
    );
  }

  update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsedSec += dt;
    this.pollHardwareGamepad(dt);
    this.updateWeather(dt);
    this.updateCritters(dt);
    this.updateRainClouds(dt);
    this.updateBranches();
    this.updateBirds(dt);
    this.updateAmbientPuffs(dt);

    if (this.seed.active) {
      this.updateSeedPhysics(dt);
    }

    this.updateCamera(dt);
    this.renderEffects();
    this.syncWindowHandle();
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.screenState !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;
    const axisY = pad.axes[1] ?? 0;
    if (Math.abs(axisY) > 0.25 && !this.seed.active) {
      this.aimAngleDeg = Phaser.Math.Clamp(this.aimAngleDeg - axisY * 55 * dt, -12, 74);
    }
    const pressedA = Boolean(pad.buttons[0]?.pressed);
    if (pressedA && !this.gamepadLaunchLatch) {
      this.gamepadLaunchLatch = true;
      if (!this.seed.active) this.launchSeed();
    } else if (!pressedA) {
      this.gamepadLaunchLatch = false;
    }
  }

  private updateWeather(dt: number): void {
    const s = this.stage;
    let wind = s.baseWind + Math.sin(this.elapsedSec * 0.8) * 14;
    let galeNow = false;

    if (s.hasGales) {
      // Periodic 9-second cycle: 2.8s sudden autumn gale blowing backward!
      const cycle = this.elapsedSec % 9.5;
      if (cycle > 5.8 && cycle < 8.6) {
        galeNow = true;
        wind = -175;
      } else if (cycle > 4.6 && cycle <= 5.8) {
        // Telegraphing gust warning
        wind = -25;
      }
    }

    if (galeNow && !this.isGaleActive && this.screenState === 'playing') {
      this.audio.play('wind', 0.5);
    }
    this.isGaleActive = galeNow;
    this.currentWind = Phaser.Math.Linear(this.currentWind, wind, Math.min(1, dt * 4));

    // Update weather HUD pill
    if (galeNow) {
      this.ui.updateWeather('Autumn Gale ←!', true);
    } else if (s.hasGales && this.elapsedSec % 9.5 > 4.6 && this.elapsedSec % 9.5 <= 5.8) {
      this.ui.updateWeather('Gale Brewing...', true);
    } else if (s.hasFog) {
      this.ui.updateWeather('Misty Breeze →', false);
    } else if (s.rainClouds.length > 0) {
      this.ui.updateWeather('Breeze & Showers →', false);
    } else {
      this.ui.updateWeather('Sunlit Breeze →', false);
    }
  }

  private updateCritters(dt: number): void {
    for (const c of this.critters) {
      c.sprite.x += c.dir * c.speed * dt;
      if (c.sprite.x >= c.maxX) {
        c.sprite.x = c.maxX;
        c.dir = -1;
        c.sprite.setFlipX(true);
      } else if (c.sprite.x <= c.minX) {
        c.sprite.x = c.minX;
        c.dir = 1;
        c.sprite.setFlipX(false);
      }
    }
  }

  private updateRainClouds(dt: number): void {
    for (const rc of this.rainClouds) {
      rc.sprite.x += rc.dir * rc.speed * dt;
      if (rc.sprite.x >= rc.maxX) {
        rc.sprite.x = rc.maxX;
        rc.dir = -1;
      } else if (rc.sprite.x <= rc.minX) {
        rc.sprite.x = rc.minX;
        rc.dir = 1;
      }
    }
  }

  private updateBranches(): void {
    for (const b of this.branches) {
      const wave = 0.5 + 0.5 * Math.sin((this.elapsedSec * Math.PI * 2) / b.cfg.periodSec + b.cfg.phase);
      b.currentX = Phaser.Math.Linear(b.cfg.closedX, b.cfg.openX, wave);
      b.sprite.x = b.currentX;
    }
  }

  private updateBirds(dt: number): void {
    for (const b of this.birds) {
      if (b.stunTimer > 0) {
        b.stunTimer -= dt;
        b.sprite.y -= 40 * dt;
        continue;
      }
      b.phase += dt * 1.4;
      let targetX = b.homeX + Math.cos(b.phase) * b.patrolRadius;
      let targetY = b.homeY + Math.sin(b.phase * 1.7) * 32;
      b.swooping = false;

      // Swoop toward airborne exposed seed if within range
      if (this.seed.active && !this.seed.inWater && !this.seed.hitchCritter) {
        const dist = Phaser.Math.Distance.Between(b.sprite.x, b.sprite.y, this.seed.x, this.seed.y);
        if (dist < 270 && this.seed.y < this.stage.groundY - 40) {
          targetX = this.seed.x;
          targetY = this.seed.y;
          b.swooping = true;
        }
      }

      const dx = targetX - b.sprite.x;
      const dy = targetY - b.sprite.y;
      const d = Math.hypot(dx, dy) || 1;
      const spd = b.swooping ? b.speed * 1.45 : b.speed;
      b.sprite.x += (dx / d) * Math.min(d, spd * dt);
      b.sprite.y += (dy / d) * Math.min(d, spd * dt);
      b.sprite.setFlipX(dx < 0);

      // Check collision with seed
      if (this.seed.active && !this.seed.inWater && !this.seed.hitchCritter) {
        const hitDist = Phaser.Math.Distance.Between(b.sprite.x, b.sprite.y, this.seed.x, this.seed.y);
        if (hitDist < 34) {
          if (this.seed.traits.includes('shell')) {
            b.stunTimer = 1.4;
            this.audio.play('critter', 0.55);
            this.ui.showToast('Nut Shell deflected the hungry jay!', false, 1800);
          } else {
            this.audio.play('fail', 0.65);
            this.lastEvent = 'bird_snatched';
            this.resetActiveSeed('A hungry jay snatched the exposed pod! Try a Nut Shell.', true);
            return;
          }
        }
      }
    }
  }

  private updateAmbientPuffs(dt: number): void {
    for (const p of this.puffs) {
      p.phase += dt * 2;
      p.x += (p.vx + this.currentWind * 0.45) * dt;
      p.y += (p.vy + Math.sin(p.phase) * 10) * dt;
      if (p.x > this.stage.worldWidth + 60) p.x = -40;
      if (p.x < -60) p.x = this.stage.worldWidth + 40;
      if (p.y < 50) p.y = 520;
      if (p.y > 570) p.y = 80;
    }
  }

  private updateSeedPhysics(dt: number): void {
    const seed = this.seed;
    seed.age += dt;
    const hasParachute = seed.traits.includes('parachute');
    const hasSamara = seed.traits.includes('samara');
    const hasCoconut = seed.traits.includes('coconut');
    const hasBurr = seed.traits.includes('burr');
    const hasShell = seed.traits.includes('shell');

    // Mode A: Hitchhiking on a woodland critter!
    if (seed.hitchCritter) {
      const c = seed.hitchCritter;
      seed.x = c.sprite.x;
      seed.y = c.y - c.onScreenHeight * 0.72;
      if (seed.container) {
        seed.container.setPosition(seed.x, seed.y);
        seed.container.setRotation(Math.sin(this.elapsedSec * 12) * 0.12);
      }
      // Drop off automatically when passing an uncolonized sunlit clearing!
      const clearing = this.findUncolonizedClearingAt(seed.x);
      if (clearing && !this.isClearingShadedByBranch(clearing)) {
        this.colonizeClearing(clearing);
        return;
      }
      if (seed.age > 18) {
        this.resetActiveSeed('The critter wandered off—try launching again!', false);
      }
      return;
    }

    // Mode B: Floating in a bubbling river
    if (seed.inWater) {
      const river = this.stage.rivers.find((r) => seed.x >= r.x && seed.x <= r.x + r.width);
      if (river) {
        // Swollen rapids require coconut husk (and gently reward shell stability)
        seed.x += river.flowSpeed * dt;
        seed.y = river.surfaceY - 8 + Math.sin(this.elapsedSec * 9) * 3.5;
        if (seed.container) {
          seed.container.setPosition(seed.x, seed.y);
          seed.container.setRotation(Math.sin(this.elapsedSec * 6) * 0.14);
        }
        return;
      } else {
        // Exited right bank of river -> hop smoothly onto riverbank!
        seed.inWater = false;
        seed.vx = 145;
        seed.vy = -120;
      }
    }

    // Mode C: Airborne flight physics
    let gravity = 330;
    let windInfluence = 1.0;
    let drag = 0.25;

    if (hasParachute) {
      gravity = seed.soakedTimer > 0 ? 410 : 95;
      windInfluence = hasShell ? 0.55 : 1.55;
      drag = 0.85;
    } else if (hasSamara) {
      gravity = 165;
      windInfluence = hasShell ? 0.35 : 0.75;
      drag = 0.45;
    } else if (hasCoconut) {
      gravity = 420;
      windInfluence = 0.2;
      drag = 0.12;
    }

    if (hasShell) {
      gravity += 45;
      windInfluence *= 0.4;
    }

    // Check thermal updrafts
    for (const th of this.stage.thermals) {
      if (
        seed.x >= th.x - th.width * 0.5 &&
        seed.x <= th.x + th.width * 0.5 &&
        seed.y <= th.bottomY &&
        seed.y >= th.topY
      ) {
        if (hasParachute && seed.soakedTimer <= 0) {
          seed.vy -= th.lift * dt;
        } else if (hasSamara) {
          seed.vy -= th.lift * 0.42 * dt;
        }
      }
    }

    // Check passing rainstorms
    if (seed.soakedTimer > 0) seed.soakedTimer -= dt;
    for (const rc of this.rainClouds) {
      if (
        Math.abs(seed.x - rc.sprite.x) < rc.width * 0.5 &&
        seed.y > rc.y + 10 &&
        seed.y < this.stage.groundY
      ) {
        if (hasParachute && !hasCoconut) {
          if (seed.soakedTimer <= 0) {
            this.audio.play('rain', 0.55);
            this.ui.showToast('Rain soaked the fragile parachute!', true, 1600);
          }
          seed.soakedTimer = 0.6;
          seed.vy += 260 * dt;
        }
      }
    }

    // Wind & gravity integration
    seed.vx += (this.currentWind * windInfluence - seed.vx * drag) * dt;
    seed.vy += gravity * dt;
    if (hasParachute && seed.soakedTimer <= 0) {
      seed.vy = Math.min(seed.vy, 95);
    } else if (hasSamara) {
      seed.vy = Math.min(seed.vy, 165);
    }

    seed.x += seed.vx * dt;
    seed.y += seed.vy * dt;

    // Spin visual
    if (seed.container) {
      seed.container.setPosition(seed.x, seed.y);
      if (hasSamara) {
        seed.spinAngle += dt * 11;
        seed.container.setRotation(Math.sin(seed.spinAngle) * 0.35);
      } else if (hasParachute) {
        seed.container.setRotation(Phaser.Math.Clamp(seed.vx * 0.0014, -0.35, 0.35));
      } else {
        seed.container.setRotation(seed.container.rotation + dt * 3.5);
      }
    }

    // Check hitchhiking onto critters (for Hooked Burr)
    if (hasBurr) {
      for (const c of this.critters) {
        const dx = Math.abs(seed.x - c.sprite.x);
        const dy = Math.abs(seed.y - (c.y - c.onScreenHeight * 0.5));
        if (dx < 52 && dy < c.onScreenHeight * 0.65) {
          seed.hitchCritter = c;
          this.audio.play('critter', 0.7);
          this.lastEvent = 'hitchhiking';
          this.ui.showToast(`Hooked Burr latched onto the ${c.kind}!`, false, 2200);
          return;
        }
      }
    }

    // Check overgrown briar collision
    for (const b of this.stage.briars) {
      if (
        Math.abs(seed.x - b.x) < b.width * 0.45 &&
        seed.y > b.y - b.height * 0.85 &&
        seed.y <= b.y + 10
      ) {
        this.audio.play('fail', 0.6);
        this.lastEvent = 'briar_snagged';
        this.resetActiveSeed('Snagged in overgrown briars! Float higher or hitchhike with a Burr.', true);
        return;
      }
    }

    // Check closing canopy branch blocking
    for (const br of this.branches) {
      const branchLeft = br.currentX - 185;
      const branchRight = br.currentX + 35;
      if (
        seed.x >= branchLeft &&
        seed.x <= branchRight &&
        Math.abs(seed.y - br.cfg.y) < 34
      ) {
        this.audio.play('fail', 0.55);
        this.lastEvent = 'canopy_blocked';
        this.resetActiveSeed('Blocked by closing canopy branches! Time your launch when they sway open.', true);
        return;
      }
    }

    // Out of bounds
    if (seed.x < 10 || seed.x > this.stage.worldWidth + 40 || seed.y < -220 || seed.age > 20) {
      this.audio.play('fail', 0.5);
      this.lastEvent = 'out_of_bounds';
      this.resetActiveSeed('Carried out of the meadow! Adjust your angle or seed traits.', true);
      return;
    }

    // Ground & River landing check
    if (seed.y >= this.stage.groundY - 8) {
      // Did it hit a river?
      const river = this.stage.rivers.find((r) => seed.x >= r.x && seed.x <= r.x + r.width);
      if (river) {
        this.audio.play('splash', 0.7);
        if (hasCoconut && (!river.rapid || hasShell || hasCoconut)) {
          seed.inWater = true;
          seed.y = river.surfaceY - 8;
          this.lastEvent = 'river_float';
          this.ui.showToast('Waterproof Coconut Husk rides the river current!', false, 2000);
          return;
        } else {
          this.lastEvent = 'river_swept';
          this.resetActiveSeed('Swept away by the river! Attach a Waterproof Coconut Husk.', true);
          return;
        }
      }

      // Check Parent Tree Shade rule!
      if (seed.x < this.stage.shadeEndX) {
        this.audio.play('fail', 0.65);
        this.lastEvent = 'shaded_out';
        this.resetActiveSeed('Shaded out! Too close to the parent tree—disperse further into sunlight.', true);
        return;
      }

      // Check Sunlit Clearings!
      const clearing = this.findUncolonizedClearingAt(seed.x);
      if (clearing) {
        if (this.isClearingShadedByBranch(clearing)) {
          this.audio.play('fail', 0.6);
          this.lastEvent = 'shaded_by_branch';
          this.resetActiveSeed('Canopy branches shaded this clearing! Wait for sunlight to open.', true);
          return;
        }
        this.colonizeClearing(clearing);
        return;
      }

      // Check if it landed on an already colonized clearing
      const anyClearing = this.stage.clearings.find((c) => Math.abs(seed.x - c.x) <= c.width * 0.55);
      if (anyClearing) {
        this.resetActiveSeed('Already blooming here! Aim for another sunlit clearing.', false);
      } else {
        this.audio.play('fail', 0.5);
        this.lastEvent = 'missed_clearing';
        this.resetActiveSeed('Landed in rocky grass—aim for a glowing sunlit soil clearing!', true);
      }
    }
  }

  private findUncolonizedClearingAt(x: number): ClearingConfig | undefined {
    return this.stage.clearings.find(
      (c) => !this.colonizedIds.has(c.id) && Math.abs(x - c.x) <= c.width * 0.55
    );
  }

  private isClearingShadedByBranch(clearing: ClearingConfig): boolean {
    return this.branches.some((br) => Math.abs(br.currentX - 85 - clearing.x) < clearing.width * 0.45);
  }

  private colonizeClearing(clearing: ClearingConfig): void {
    this.colonizedIds.add(clearing.id);
    this.clearActiveSeed();
    this.audio.play('bloom', 0.75);
    this.lastEvent = 'golden_bloom';

    // Sprout a glowing golden bloom!
    const bloom = this.add.image(clearing.x, clearing.y + 4, 'golden_bloom')
      .setOrigin(0.5, 1)
      .setScale(0.05);
    this.worldContainer.add(bloom);
    this.clearingBlooms.set(clearing.id, bloom);

    this.tweens.add({
      targets: bloom,
      scale: 0.36,
      duration: 620,
      ease: 'Back.easeOut',
    });

    // Botanist cheers!
    this.botanistBusy = true;
    this.playSpriteAnim(this.botanist, 'botanist_cheer', false);
    this.botanist.once('animationcomplete', () => {
      this.botanistBusy = false;
      this.playSpriteAnim(this.botanist, 'botanist_idle', false);
    });

    // Save progress
    this.save.totalBlooms += 1;
    this.ui.showToast(`Golden Bloom sprouted at ${clearing.label}!`, false, 2400);

    // Check stage completion!
    if (this.colonizedIds.size >= this.stage.clearings.length) {
      if (!this.save.completedStages.includes(this.stageIndex)) {
        this.save.completedStages.push(this.stageIndex);
      }
      if (this.stageIndex + 1 > this.save.unlockedStage && this.stageIndex + 1 < STAGES.length) {
        this.save.unlockedStage = this.stageIndex + 1;
      }
      if (this.stage.rewardSprout && this.save.ancientSprouts < 2) {
        const expectedSprouts = this.stageIndex === 0 ? 1 : 2;
        this.save.ancientSprouts = Math.max(this.save.ancientSprouts, expectedSprouts);
      }
      if (this.stage.rewardCompanion && !this.save.companions.includes(this.stage.rewardCompanion)) {
        this.save.companions.push(this.stage.rewardCompanion);
      }
      const isFinalVictory = this.stageIndex === STAGES.length - 1;
      if (isFinalVictory) {
        this.save.crownUnlocked = true;
      }
      persistSaveData(this.save);
      this.refreshCompanionsAndCrown();
      this.refreshHud();

      this.time.delayedCall(900, () => {
        this.ui.showStageComplete(this.stage, isFinalVictory, this.getAvailableSlots());
      });
    } else {
      persistSaveData(this.save);
      this.refreshHud();
    }

    this.syncWindowHandle();
  }

  private updateCamera(dt: number): void {
    const cam = this.cameras.main;
    const viewW = this.scale.width / cam.zoom;
    const maxScroll = Math.max(0, this.stage.worldWidth - viewW);

    if (this.seed.active) {
      const target = Phaser.Math.Clamp(this.seed.x - viewW * 0.42, 0, maxScroll);
      cam.scrollX = Phaser.Math.Linear(cam.scrollX, target, Math.min(1, dt * 6));
    } else if (this.scouting) {
      this.scoutTimer += dt;
      const half = 2.6;
      const t = this.scoutTimer < half ? this.scoutTimer / half : Math.max(0, 1 - (this.scoutTimer - half) / half);
      cam.scrollX = Phaser.Math.SmoothStep(t, 0, 1) * maxScroll;
      if (this.scoutTimer >= half * 2) {
        this.scouting = false;
      }
    } else if (!this.isPanningCamera && !this.isDraggingAim) {
      // Gently drift back toward botanist when idle
      cam.scrollX = Phaser.Math.Linear(cam.scrollX, 0, Math.min(1, dt * 2.5));
    }

    this.bgSky.tilePositionX = cam.scrollX * 0.08 + this.elapsedSec * 4;
    this.bgHillsFar.tilePositionX = cam.scrollX * 0.25;
    this.bgHillsMid.tilePositionX = cam.scrollX * 0.5;
  }

  private renderEffects(): void {
    const g = this.fxGraphics;
    g.clear();

    const s = this.stage;

    // 0. Lush painterly grass rim along the top of the soil cross-section
    g.fillStyle(0x6d9e45, 0.96);
    g.fillRect(0, s.groundY - 5, s.worldWidth + 120, 10);
    g.fillStyle(0x8ec25b, 0.85);
    g.fillRect(0, s.groundY - 7, s.worldWidth + 120, 4);

    // 1. Parent Tree Shade Zone (cool translucent forest shadow)
    g.fillStyle(0x1f3322, 0.24);
    g.fillRect(0, s.groundY - 12, s.shadeEndX, 34);
    g.lineStyle(2, 0x3b593c, 0.45);
    g.lineBetween(s.shadeEndX, s.groundY - 18, s.shadeEndX, s.groundY + 18);

    // 2. Sunlit Clearings (warm golden sunbeams + fertile soil patch)
    for (const c of s.clearings) {
      const done = this.colonizedIds.has(c.id);
      const shaded = this.isClearingShadedByBranch(c);
      if (!shaded) {
        // Warm diagonal sunbeam
        g.fillStyle(done ? 0xffe47a : 0xfff3b0, done ? 0.18 : 0.14);
        g.beginPath();
        g.moveTo(c.x - c.width * 0.42, s.groundY);
        g.lineTo(c.x + c.width * 0.42, s.groundY);
        g.lineTo(c.x + c.width * 0.15, 0);
        g.lineTo(c.x - c.width * 0.65, 0);
        g.closePath();
        g.fillPath();
      }
      // Fertile sunlit soil oval
      g.fillStyle(done ? 0xd9a734 : shaded ? 0x5c5342 : 0x8d5f34, 0.92);
      g.fillRoundedRect(c.x - c.width * 0.48, s.groundY - 7, c.width * 0.96, 18, 9);
      g.lineStyle(2.5, done ? 0xffe26a : shaded ? 0x454035 : 0xf7cf65, 0.95);
      g.strokeRoundedRect(c.x - c.width * 0.48, s.groundY - 7, c.width * 0.96, 18, 9);
    }

    // 3. Bubbling Rivers & Current Arrows
    for (const r of s.rivers) {
      g.fillStyle(r.rapid ? 0x2c7ea8 : 0x4aa3c8, 0.88);
      g.fillRect(r.x, r.surfaceY - 8, r.width, 130);
      g.fillStyle(0x9be0f7, 0.55);
      g.fillRect(r.x, r.surfaceY - 8, r.width, 6);

      // Animated current arrows
      g.lineStyle(2.5, 0xe8fbff, 0.82);
      const spacing = 75;
      const offset = (this.elapsedSec * r.flowSpeed * 0.55) % spacing;
      for (let ax = r.x + 20 + offset; ax < r.x + r.width - 25; ax += spacing) {
        const ay = r.surfaceY + 12 + Math.sin(ax * 0.05 + this.elapsedSec * 4) * 3;
        g.lineBetween(ax - 12, ay, ax + 10, ay);
        g.lineBetween(ax + 3, ay - 5, ax + 10, ay);
        g.lineBetween(ax + 3, ay + 5, ax + 10, ay);
      }
    }

    // 4. Thermal Updraft Columns (shimmering rising ribbons)
    for (const th of s.thermals) {
      g.fillStyle(0xfff5c0, 0.11);
      g.fillRect(th.x - th.width * 0.5, th.topY, th.width, th.bottomY - th.topY);
      g.lineStyle(2, 0xffe885, 0.55);
      for (let i = 0; i < 3; i++) {
        const rx = th.x - th.width * 0.3 + i * (th.width * 0.3);
        const progress = (this.elapsedSec * 0.55 + i * 0.33) % 1;
        const ry = Phaser.Math.Linear(th.bottomY - 12, th.topY + 20, progress);
        g.beginPath();
        g.moveTo(rx + Math.sin(progress * 8) * 6, ry + 26);
        g.lineTo(rx - Math.sin(progress * 8) * 6, ry);
        g.strokePath();
      }
    }

    // 5. Raindrops under passing rain clouds
    for (const rc of this.rainClouds) {
      g.lineStyle(1.8, 0x7da4c4, 0.65);
      for (let i = 0; i < 14; i++) {
        const rx = rc.sprite.x - rc.width * 0.45 + ((i * 29 + this.elapsedSec * 40) % (rc.width * 0.9));
        const ry = rc.y + 38 + ((i * 57 + this.elapsedSec * 290) % (s.groundY - rc.y - 45));
        g.lineBetween(rx, ry, rx - 4, ry + 14);
      }
    }

    // 6. Ambient drifting dandelion puffs & autumn gale leaves
    for (const p of this.puffs) {
      if (this.isGaleActive) {
        g.fillStyle(0xd97b29, 0.78);
        g.fillEllipse(p.x, p.y, p.size * 2.4, p.size * 1.1);
      } else {
        g.fillStyle(0xfffdf2, p.alpha);
        g.fillCircle(p.x, p.y, p.size);
      }
    }

    // 7. Subtle Aim & Wind-Preview Arc when ready to launch
    const ag = this.aimGraphics;
    ag.clear();
    if (!this.seed.active && this.screenState === 'playing' && !this.ui.isModalVisible()) {
      const ox = s.botanistX + 28;
      const oy = s.botanistY - 58;
      const rad = Phaser.Math.DegToRad(this.aimAngleDeg);
      const hasParachute = this.attachedTraits.includes('parachute');
      const hasSamara = this.attachedTraits.includes('samara');
      const hasCoconut = this.attachedTraits.includes('coconut');
      const speedFactor = hasCoconut ? 0.92 : hasParachute ? 0.84 : hasSamara ? 1.04 : 0.96;
      const spd = (420 + this.aimPower * 270) * speedFactor;

      let px = ox;
      let py = oy;
      let vx = Math.cos(rad) * spd;
      let vy = -Math.sin(rad) * spd;
      const grav = hasParachute ? 95 : hasSamara ? 165 : hasCoconut ? 420 : 330;
      const windInf = hasParachute ? 1.55 : hasSamara ? 0.75 : hasCoconut ? 0.2 : 1.0;

      for (let step = 1; step <= 14; step++) {
        const dtStep = 0.075;
        vx += this.currentWind * windInf * dtStep;
        vy += grav * dtStep;
        px += vx * dtStep;
        py += vy * dtStep;
        if (py > s.groundY) break;
        const alpha = (1 - step / 16) * (this.isDraggingAim ? 0.92 : 0.55);
        ag.fillStyle(0xfffdf2, alpha);
        ag.fillCircle(px, py, this.isDraggingAim ? 5 : 3.5);
        ag.lineStyle(1.5, 0x4b7034, alpha);
        ag.strokeCircle(px, py, this.isDraggingAim ? 5 : 3.5);
      }
    }

    // 8. Dense Fog (Stage 5) that clears softly as seed approaches
    const fg = this.fogGraphics;
    fg.clear();
    if (s.hasFog && s.fogStartX) {
      const clearDist = this.seed.active ? Math.max(0, this.seed.x - s.fogStartX + 180) : 0;
      const fogAlpha = Phaser.Math.Clamp(0.55 - clearDist * 0.00055, 0.1, 0.55);
      fg.fillStyle(0xeaf2ee, fogAlpha);
      fg.fillRect(s.fogStartX, 0, s.worldWidth - s.fogStartX + 100, s.groundY + 120);
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screenState,
        score: this.save.totalBlooms,
        lives: 3,
        stageIndex: this.stageIndex,
        stageName: this.stage.name,
        bloomsFound: this.colonizedIds.size,
        bloomsTarget: this.stage.clearings.length,
        slots: this.getAvailableSlots(),
        attachedTraits: [...this.attachedTraits],
        seedActive: this.seed.active,
        player: { x: this.stage.botanistX, y: this.stage.botanistY },
        lastEvent: this.lastEvent,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startStage: (idx: number) => {
        this.ui.hideTitle();
        this.ui.hideModal();
        this.screenState = 'playing';
        this.loadStage(idx);
      },
      attachTrait: (trait: TraitId) => {
        this.attachTrait(trait);
      },
      launchSeed: (angleDeg?: number, power?: number) => {
        this.ui.hideTitle();
        this.screenState = 'playing';
        this.launchSeed(angleDeg, power);
      },
    };
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state.screen = this.screenState;
    window.game.state.score = this.save.totalBlooms;
    window.game.state.stageIndex = this.stageIndex;
    window.game.state.stageName = this.stage.name;
    window.game.state.bloomsFound = this.colonizedIds.size;
    window.game.state.bloomsTarget = this.stage.clearings.length;
    window.game.state.slots = this.getAvailableSlots();
    window.game.state.attachedTraits = [...this.attachedTraits];
    window.game.state.seedActive = this.seed.active;
    window.game.state.player = { x: this.stage.botanistX, y: this.stage.botanistY };
    window.game.state.lastEvent = this.lastEvent;
  }
}
