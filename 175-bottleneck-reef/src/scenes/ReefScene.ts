import Phaser from 'phaser';
import {
  ALLELES,
  ALLELE_MAP,
  AlleleId,
  CorridorState,
  FishData,
  GameScreen,
  HabitatId,
  HabitatMetrics,
  OutbreakState,
  SeasonPhase,
  SimulationSummary,
} from '../types';
import {
  applyHurricaneBottleneck,
  applySeasonalReproduction,
  computeHabitatMetrics,
  createInitialPopulation,
  pickOutbreakTarget,
  resolveOutbreak,
  triggerCorridorGeneFlow,
} from '../genetics';
import { reefAudio } from '../audio';

interface FishVisual {
  data: FishData;
  sprite: Phaser.GameObjects.Sprite;
  halo: Phaser.GameObjects.Graphics;
}

interface FloatingBanner {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface AmbientBubble {
  nx: number;
  ny: number;
  speed: number;
  radius: number;
  alpha: number;
}

export class ReefScene extends Phaser.Scene {
  // Core simulation state
  private screen: GameScreen = 'title';
  private phase: SeasonPhase = 'calm';
  private season = 1;
  private readonly maxSeasons = 6;
  private score = 0;
  private totalRescues = 0;
  private totalImmuneEmergences = 0;
  private totalWipeouts = 0;

  private fishList: FishData[] = [];
  private fishVisuals = new Map<number, FishVisual>();
  private corridor: CorridorState = {
    active: false,
    seasonsRemaining: 0,
    charges: 2,
    maxCharges: 3,
  };
  private outbreak: OutbreakState = {
    active: false,
    targetHabitat: 'island',
    pathogenName: '',
    resistantAllele: 'emerald',
    timeRemaining: 0,
    duration: 7.5,
    rescued: false,
  };

  private fieldNote = 'Main Lagoon thrives with 5 colorful alleles (100% diversity).';
  private hurricaneTimer = 0;
  private hurricaneApplied = false;
  private islandEverColonized = false;
  private warningPulseAccum = 0;
  private elapsedTime = 0;
  private isPaused = false;
  private isCoarsePointer = false;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private causticGfx!: Phaser.GameObjects.Graphics;
  private bubbleGfx!: Phaser.GameObjects.Graphics;
  private corridorSlotGfx!: Phaser.GameObjects.Graphics;
  private corridorSlotZone!: Phaser.GameObjects.Zone;
  private corridorSlotLabel!: Phaser.GameObjects.Text;
  private corridorArchSprite!: Phaser.GameObjects.Image;
  private fishLayer!: Phaser.GameObjects.Container;
  private stormVortex!: Phaser.GameObjects.Image;
  private stormRainGfx!: Phaser.GameObjects.Graphics;
  private pieGfx!: Phaser.GameObjects.Graphics;
  private lagoonPieLabel!: Phaser.GameObjects.Text;
  private lagoonPieSub!: Phaser.GameObjects.Text;
  private islandPieLabel!: Phaser.GameObjects.Text;
  private islandPieSub!: Phaser.GameObjects.Text;
  private lagoonSkull!: Phaser.GameObjects.Image;
  private islandSkull!: Phaser.GameObjects.Image;
  private outbreakBannerBg!: Phaser.GameObjects.Graphics;
  private outbreakBannerText!: Phaser.GameObjects.Text;

  // Allele-Marble Jars
  private lagoonJarImg!: Phaser.GameObjects.Image;
  private islandJarImg!: Phaser.GameObjects.Image;
  private jarMarbleGfx!: Phaser.GameObjects.Graphics;
  private lagoonJarLabel!: Phaser.GameObjects.Text;
  private islandJarLabel!: Phaser.GameObjects.Text;

  // Top & Bottom HUD
  private topHudGfx!: Phaser.GameObjects.Graphics;
  private seasonText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private corridorHudText!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;

  private bottomDockGfx!: Phaser.GameObjects.Graphics;
  private fieldNoteText!: Phaser.GameObjects.Text;
  private actionBtnBg!: Phaser.GameObjects.Graphics;
  private actionBtnText!: Phaser.GameObjects.Text;
  private actionBtnZone!: Phaser.GameObjects.Zone;
  private corridorBtnBg!: Phaser.GameObjects.Graphics;
  private corridorBtnText!: Phaser.GameObjects.Text;
  private corridorBtnZone!: Phaser.GameObjects.Zone;

  // Overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private titleStartZone!: Phaser.GameObjects.Zone;
  private gameOverContainer!: Phaser.GameObjects.Container;
  private playAgainZone!: Phaser.GameObjects.Zone;

  private floatingBanners: FloatingBanner[] = [];
  private ambientBubbles: AmbientBubble[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ReefScene' });
  }

  init(): void {
    this.screen = 'title';
    this.phase = 'calm';
    this.season = 1;
    this.score = 0;
    this.totalRescues = 0;
    this.totalImmuneEmergences = 0;
    this.totalWipeouts = 0;
    this.hurricaneTimer = 0;
    this.hurricaneApplied = false;
    this.islandEverColonized = false;
    this.warningPulseAccum = 0;
    this.elapsedTime = 0;
    this.isPaused = false;
    this.corridor = { active: false, seasonsRemaining: 0, charges: 2, maxCharges: 3 };
    this.outbreak = {
      active: false,
      targetHabitat: 'island',
      pathogenName: '',
      resistantAllele: 'emerald',
      timeRemaining: 0,
      duration: 7.5,
      rescued: false,
    };
    this.fieldNote = 'Main Lagoon thrives with 5 colorful alleles (100% diversity).';
    this.fishVisuals.clear();
    this.floatingBanners = [];
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches === true;
  }

  preload(): void {
    this.load.image('reef_bg', 'assets/backgrounds/reef_diorama_bg.png');
    this.load.image('coral_skull', 'assets/sprites/coral_skull.png');
    this.load.image('corridor_arch', 'assets/sprites/corridor_arch.png');
    this.load.image('storm_vortex', 'assets/sprites/storm_vortex.png');
    this.load.image('marble_jar', 'assets/sprites/marble_jar.png');
    this.load.spritesheet('fish_swim', 'assets/sprites/fish_swim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  create(): void {
    reefAudio.init().catch(() => {});

    if (!this.anims.exists('fish_swim_loop')) {
      this.anims.create({
        key: 'fish_swim_loop',
        frames: this.anims.generateFrameNumbers('fish_swim', { start: 2, end: 17 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    // 1. Background diorama
    this.bgImage = this.add.image(0, 0, 'reef_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Ambient water caustics & bubbles
    this.causticGfx = this.add.graphics().setDepth(2);
    this.bubbleGfx = this.add.graphics().setDepth(3);
    this.ambientBubbles = [];
    for (let i = 0; i < 24; i++) {
      this.ambientBubbles.push({
        nx: Math.random(),
        ny: 0.25 + Math.random() * 0.72,
        speed: 0.025 + Math.random() * 0.04,
        radius: 2 + Math.random() * 4.5,
        alpha: 0.22 + Math.random() * 0.35,
      });
    }

    // 3. Wildlife Corridor slot & arch in the center deep-water trench
    this.corridorSlotGfx = this.add.graphics().setDepth(6);
    this.corridorArchSprite = this.add
      .image(0, 0, 'corridor_arch')
      .setOrigin(0.5, 0.5)
      .setDepth(7)
      .setVisible(false);
    this.corridorSlotLabel = this.add
      .text(0, 0, this.isCoarsePointer ? 'TAP CHANNEL\nBUILD CORRIDOR' : 'CLICK CHANNEL\nBUILD CORRIDOR', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#e6fffb',
        align: 'center',
        stroke: '#072a40',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(8);
    this.corridorSlotZone = this.add
      .zone(0, 0, 180, 120)
      .setOrigin(0.5)
      .setDepth(9)
      .setInteractive({ useHandCursor: true });
    this.corridorSlotZone.on('pointerdown', () => {
      if (this.screen === 'playing') {
        this.tryPlaceCorridor();
      }
    });

    // 4. Fish container
    this.fishLayer = this.add.container(0, 0).setDepth(10);

    // 5. Storm vortex & rain overlay
    this.stormRainGfx = this.add.graphics().setDepth(15);
    this.stormVortex = this.add
      .image(-300, 180, 'storm_vortex')
      .setOrigin(0.5)
      .setDepth(16)
      .setVisible(false);

    // 6. Live Allele-Diversity Pie Rings & Coral Skulls
    this.pieGfx = this.add.graphics().setDepth(20);
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      stroke: '#06263b',
      strokeThickness: 4,
    };
    const subStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '13px',
      color: '#d9f7ff',
      stroke: '#06263b',
      strokeThickness: 3,
    };
    this.lagoonPieLabel = this.add.text(0, 0, 'MAIN LAGOON', labelStyle).setOrigin(0.5).setDepth(21);
    this.lagoonPieSub = this.add.text(0, 0, '', subStyle).setOrigin(0.5).setDepth(21);
    this.islandPieLabel = this.add.text(0, 0, 'ISLAND COLONY', labelStyle).setOrigin(0.5).setDepth(21);
    this.islandPieSub = this.add.text(0, 0, '', subStyle).setOrigin(0.5).setDepth(21);

    this.lagoonSkull = this.add.image(0, 0, 'coral_skull').setOrigin(0.5).setDepth(22).setVisible(false);
    this.islandSkull = this.add.image(0, 0, 'coral_skull').setOrigin(0.5).setDepth(22).setVisible(false);

    // Outbreak alert banner
    this.outbreakBannerBg = this.add.graphics().setDepth(23);
    this.outbreakBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#fff2f5',
        stroke: '#4a071d',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(24)
      .setVisible(false);

    // 7. Allele-Marble Jars (Bottom-Left & Bottom-Right)
    this.jarMarbleGfx = this.add.graphics().setDepth(26);
    this.lagoonJarImg = this.add.image(0, 0, 'marble_jar').setOrigin(0.5).setDepth(25).setAlpha(0.92);
    this.islandJarImg = this.add.image(0, 0, 'marble_jar').setOrigin(0.5).setDepth(25).setAlpha(0.92);
    const jarLabelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '13px',
      color: '#fff8dc',
      stroke: '#072a40',
      strokeThickness: 4,
    };
    this.lagoonJarLabel = this.add.text(0, 0, 'LAGOON ALLELES', jarLabelStyle).setOrigin(0.5).setDepth(27);
    this.islandJarLabel = this.add.text(0, 0, 'ISLAND ALLELES', jarLabelStyle).setOrigin(0.5).setDepth(27);

    // 8. Top HUD Bar
    this.topHudGfx = this.add.graphics().setDepth(30);
    const hudStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      stroke: '#072a40',
      strokeThickness: 3,
    };
    this.seasonText = this.add.text(0, 0, 'SEASON 1 / 6', hudStyle).setOrigin(0, 0.5).setDepth(31);
    this.scoreText = this.add.text(0, 0, 'SCORE: 0', { ...hudStyle, color: '#ffe169' }).setOrigin(0.5, 0.5).setDepth(31);
    this.corridorHudText = this.add.text(0, 0, 'CORRIDORS: 2', { ...hudStyle, color: '#7ef9ff' }).setOrigin(1, 0.5).setDepth(31);

    this.muteBtnBg = this.add.graphics().setDepth(31);
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '14px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(32);
    this.muteBtnZone = this.add
      .zone(0, 0, 76, 44)
      .setOrigin(0.5)
      .setDepth(33)
      .setInteractive({ useHandCursor: true });
    this.muteBtnZone.on('pointerdown', () => {
      reefAudio.unlockAndStartBgm();
      const muted = reefAudio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
      this.drawHudChrome();
    });

    // 9. Bottom Conservation Dock (Field Note + Action Buttons)
    this.bottomDockGfx = this.add.graphics().setDepth(30);
    this.fieldNoteText = this.add
      .text(0, 0, this.fieldNote, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#e8fbff',
        align: 'center',
        wordWrap: { width: 460 },
      })
      .setOrigin(0.5)
      .setDepth(31);

    this.actionBtnBg = this.add.graphics().setDepth(31);
    this.actionBtnText = this.add
      .text(0, 0, 'UNLEASH HURRICANE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: '#072a40',
      })
      .setOrigin(0.5)
      .setDepth(32);
    this.actionBtnZone = this.add
      .zone(0, 0, 210, 46)
      .setOrigin(0.5)
      .setDepth(33)
      .setInteractive({ useHandCursor: true });
    this.actionBtnZone.on('pointerdown', () => {
      if (this.screen === 'playing') {
        this.handlePrimaryAction();
      }
    });

    this.corridorBtnBg = this.add.graphics().setDepth(31);
    this.corridorBtnText = this.add
      .text(0, 0, 'BUILD CORRIDOR', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '16px',
        color: '#052b36',
      })
      .setOrigin(0.5)
      .setDepth(32);
    this.corridorBtnZone = this.add
      .zone(0, 0, 170, 46)
      .setOrigin(0.5)
      .setDepth(33)
      .setInteractive({ useHandCursor: true });
    this.corridorBtnZone.on('pointerdown', () => {
      if (this.screen === 'playing') {
        this.tryPlaceCorridor();
      }
    });

    // 10. Spawn live initial reef population (visible behind title!)
    this.fishList = createInitialPopulation();
    this.syncFishVisuals();

    // 11. Build Title & Game Over overlays
    this.buildTitleOverlay();
    this.buildGameOverOverlay();

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'title') this.startSimulation();
      else if (this.screen === 'playing') this.handlePrimaryAction();
      else if (this.screen === 'gameover') this.restartSimulation();
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.screen === 'title') this.startSimulation();
      else if (this.screen === 'playing') this.handlePrimaryAction();
      else if (this.screen === 'gameover') this.restartSimulation();
    });
    this.input.keyboard?.on('keydown-C', () => {
      if (this.screen === 'playing') this.tryPlaceCorridor();
    });

    // Resize listener with clean teardown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.viewW = gameSize.width;
      this.viewH = gameSize.height;
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.setGameplayHudVisible(false);
    this.applyLayout();
    this.syncWindowState();
  }

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(50);

    const card = this.add.graphics();
    card.fillStyle(0x062c44, 0.86);
    card.fillRoundedRect(-275, -138, 550, 276, 24);
    card.lineStyle(4, 0x4ee2ec, 0.95);
    card.strokeRoundedRect(-275, -138, 550, 276, 24);
    card.lineStyle(2, 0xffd166, 0.5);
    card.strokeRoundedRect(-267, -130, 534, 260, 18);

    const title = this.add
      .text(0, -86, 'BOTTLENECK REEF', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '46px',
        color: '#ffe169',
        stroke: '#041c2c',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(0, -36, 'Genetic Drift • Bottleneck Effect • Founder Effect', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#7ef9ff',
        stroke: '#041c2c',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(
        0,
        14,
        'A hurricane randomly erases 85% of the reef, leaving tiny founder colonies\nvulnerable to Coral Blight. Build Wildlife Corridors to restore gene flow!',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '14px',
          color: '#e8fbff',
          align: 'center',
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5);

    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xffb81c, 1);
    btnBg.fillRoundedRect(-128, 60, 256, 54, 16);
    btnBg.lineStyle(3, 0xfff3c4, 1);
    btnBg.strokeRoundedRect(-128, 60, 256, 54, 16);

    const btnTxt = this.add
      .text(0, 87, 'START SIMULATION', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#06263b',
      })
      .setOrigin(0.5);

    this.titleStartZone = this.add
      .zone(0, 87, 260, 58)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.titleStartZone.on('pointerdown', () => this.startSimulation());

    this.titleContainer.add([card, title, subtitle, desc, btnBg, btnTxt, this.titleStartZone]);
  }

  private buildGameOverOverlay(): void {
    this.gameOverContainer = this.add.container(0, 0).setDepth(60).setVisible(false);
    // Rebuilt dynamically in showGameOver()
    this.playAgainZone = this.add.zone(0, 0, 200, 50).setInteractive({ useHandCursor: true });
  }

  private setGameplayHudVisible(visible: boolean): void {
    this.topHudGfx.setVisible(visible);
    this.seasonText.setVisible(visible);
    this.scoreText.setVisible(visible);
    this.corridorHudText.setVisible(visible);
    this.muteBtnBg.setVisible(visible);
    this.muteBtnText.setVisible(visible);
    this.muteBtnZone.setVisible(visible);

    this.bottomDockGfx.setVisible(visible);
    this.fieldNoteText.setVisible(visible);
    this.actionBtnBg.setVisible(visible);
    this.actionBtnText.setVisible(visible);
    this.actionBtnZone.setVisible(visible);
    this.corridorBtnBg.setVisible(visible);
    this.corridorBtnText.setVisible(visible);
    this.corridorBtnZone.setVisible(visible);

    this.pieGfx.setVisible(visible);
    this.lagoonPieLabel.setVisible(visible);
    this.lagoonPieSub.setVisible(visible);
    this.islandPieLabel.setVisible(visible);
    this.islandPieSub.setVisible(visible);

    this.lagoonJarImg.setVisible(visible);
    this.islandJarImg.setVisible(visible);
    this.jarMarbleGfx.setVisible(visible);
    this.lagoonJarLabel.setVisible(visible);
    this.islandJarLabel.setVisible(visible);

    this.corridorSlotGfx.setVisible(visible);
    this.corridorSlotLabel.setVisible(visible && !this.corridor.active);
    this.corridorSlotZone.setVisible(visible);
  }

  public startSimulation(): void {
    if (this.screen !== 'title') return;
    reefAudio.unlockAndStartBgm();
    reefAudio.play('corridor', { volume: 0.65 });
    this.screen = 'playing';
    this.titleContainer.setVisible(false);
    this.setGameplayHudVisible(true);
    this.phase = 'calm';
    this.season = 1;
    this.fieldNote =
      'Season 1: Lagoon holds 5 alleles (100% diversity). Click "Unleash Hurricane" to simulate a Bottleneck!';
    this.updateActionButtonState();
    this.applyLayout();
    this.syncWindowState();
  }

  public restartSimulation(): void {
    reefAudio.unlockAndStartBgm();
    reefAudio.play('bubble');
    this.gameOverContainer.setVisible(false);
    // Destroy old fish visuals
    for (const vis of this.fishVisuals.values()) {
      vis.sprite.destroy();
      vis.halo.destroy();
    }
    this.fishVisuals.clear();

    this.screen = 'playing';
    this.phase = 'calm';
    this.season = 1;
    this.score = 0;
    this.totalRescues = 0;
    this.totalImmuneEmergences = 0;
    this.totalWipeouts = 0;
    this.hurricaneTimer = 0;
    this.hurricaneApplied = false;
    this.islandEverColonized = false;
    this.corridor = { active: false, seasonsRemaining: 0, charges: 2, maxCharges: 3 };
    this.outbreak = {
      active: false,
      targetHabitat: 'island',
      pathogenName: '',
      resistantAllele: 'emerald',
      timeRemaining: 0,
      duration: 7.5,
      rescued: false,
    };
    this.corridorArchSprite.setVisible(false);
    this.lagoonSkull.setVisible(false);
    this.islandSkull.setVisible(false);
    this.outbreakBannerText.setVisible(false);
    this.outbreakBannerBg.clear();
    this.stormVortex.setVisible(false);
    this.stormRainGfx.clear();

    this.fishList = createInitialPopulation();
    this.syncFishVisuals();
    this.setGameplayHudVisible(true);
    this.fieldNote =
      'Season 1: Lagoon holds 5 alleles (100% diversity). Click "Unleash Hurricane" to simulate a Bottleneck!';
    this.updateActionButtonState();
    this.applyLayout();
    this.syncWindowState();
  }

  public handlePrimaryAction(): void {
    if (this.screen !== 'playing') return;
    reefAudio.unlockAndStartBgm();

    if (this.phase === 'calm') {
      this.startHurricanePhase();
    } else if (this.phase === 'summary') {
      this.advanceToNextSeason();
    } else if (this.phase === 'outbreak') {
      // Clicking primary button during outbreak tries to place a corridor if available
      this.tryPlaceCorridor();
    }
  }

  private startHurricanePhase(): void {
    this.phase = 'hurricane';
    this.hurricaneTimer = 2.4;
    this.hurricaneApplied = false;
    this.stormVortex.setVisible(true);
    this.stormVortex.setPosition(-120, this.viewH * 0.36);
    reefAudio.play('storm', { volume: 0.85 });

    this.fieldNote =
      this.season === 1
        ? 'HURRICANE BOTTLENECK! Random mortality wipes out ~85% of the lagoon (Genetic Drift)...'
        : `Season ${this.season} Storm sweeps the reef! Random allele loss threatens small colonies...`;
    this.updateActionButtonState();
    this.syncWindowState();
  }

  private executeHurricaneImpact(): void {
    const isFirst = this.season === 1;
    const res = applyHurricaneBottleneck(this.fishList, isFirst);
    this.fishList = res.survivors;

    // Dramatic casualty burst
    for (const dead of res.casualties) {
      const vis = this.fishVisuals.get(dead.id);
      if (vis) {
        vis.sprite.destroy();
        vis.halo.destroy();
        this.fishVisuals.delete(dead.id);
      }
    }
    this.syncFishVisuals();
    reefAudio.play('marble', { volume: 0.75, rate: 0.85 });

    // Camera shake for hurricane impact
    this.cameras.main.shake(320, 0.008);

    const erasedStr =
      res.erasedAlleles.length > 0
        ? `Erased alleles: ${res.erasedAlleles.map((a) => ALLELE_MAP[a].label).join(', ')}!`
        : 'Rare alleles shrunk dangerously!';

    if (res.founders.length > 0) {
      this.islandEverColonized = true;
    }

    if (isFirst) {
      this.spawnBanner(0.25, 0.45, '-85% BOTTLENECK!', '#ff6b81');
      this.spawnBanner(0.77, 0.45, `FOUNDER EFFECT (${res.founders.length} FISH)!`, '#ffe169');
      this.fieldNote = `Bottleneck & Founder Effect: ${res.founders.length} storm survivors founded the Island. ${erasedStr}`;
    } else {
      this.spawnBanner(0.5, 0.43, 'GENETIC DRIFT!', '#7ef9ff');
      this.fieldNote = `Storm Drift: Random deaths reshaped allele ratios. ${erasedStr}`;
    }
  }

  private startOutbreakPhase(): void {
    const picked = pickOutbreakTarget(this.fishList, this.season);
    if (!picked) {
      this.checkWinLoss();
      return;
    }

    this.phase = 'outbreak';
    this.outbreak = {
      active: true,
      targetHabitat: picked.target,
      pathogenName: picked.pathogenName,
      resistantAllele: picked.resistantAllele,
      timeRemaining: 7.5,
      duration: 7.5,
      rescued: false,
    };
    this.warningPulseAccum = 0;
    reefAudio.play('warning', { volume: 0.8 });

    const habName = picked.target === 'lagoon' ? 'Main Lagoon' : 'Island Colony';
    const resLabel = ALLELE_MAP[picked.resistantAllele].label;
    this.fieldNote = `${picked.pathogenName} hits ${habName}! Only ${resLabel} resists it — Build a Wildlife Corridor to restore gene flow!`;
    this.updateActionButtonState();
    this.syncWindowState();
  }

  public tryPlaceCorridor(): void {
    if (this.screen !== 'playing') return;
    reefAudio.unlockAndStartBgm();

    if (this.corridor.active) {
      this.spawnBanner(0.52, 0.5, 'CORRIDOR ALREADY ACTIVE!', '#7ef9ff');
      return;
    }
    if (this.corridor.charges <= 0) {
      this.spawnBanner(0.52, 0.5, 'NO CORRIDOR CHARGES!', '#ff8fa3');
      reefAudio.play('warning', { volume: 0.45, rate: 1.2 });
      return;
    }

    this.corridor.charges--;
    this.corridor.active = true;
    this.corridor.seasonsRemaining = 2;
    this.corridorArchSprite.setVisible(true);
    this.corridorArchSprite.setScale(0.1);
    this.tweens.add({
      targets: this.corridorArchSprite,
      scaleX: this.getCorridorScale(),
      scaleY: this.getCorridorScale(),
      duration: 420,
      ease: 'Back.easeOut',
    });

    reefAudio.play('corridor', { volume: 0.85 });
    reefAudio.play('marble', { volume: 0.65, rate: 1.15 });

    const priority = this.outbreak.active ? this.outbreak.targetHabitat : undefined;
    const flow = triggerCorridorGeneFlow(this.fishList, priority);
    this.fishList = flow.updatedFish;
    this.syncFishVisuals();

    this.score += 120;
    const restoredNames = flow.reintroducedAlleles.map((a) => ALLELE_MAP[a].label);
    const msg =
      restoredNames.length > 0
        ? `GENE FLOW! +${restoredNames.join(', ')}`
        : 'WILDLIFE CORRIDOR OPEN!';
    this.spawnBanner(0.52, 0.46, msg, '#7ef9ff');

    if (this.outbreak.active) {
      this.outbreak.rescued = true;
      this.totalRescues++;
      this.score += 150;
      // Resolve outbreak quickly after gene flow rescue!
      this.outbreak.timeRemaining = Math.min(this.outbreak.timeRemaining, 1.4);
      this.fieldNote = `Wildlife Corridor built! Migrating fish restore gene flow and rescue the colony!`;
    } else {
      this.fieldNote = `Wildlife Corridor bridges the trench! Fish migrate between reefs, boosting genetic diversity.`;
    }

    this.updateActionButtonState();
    this.syncWindowState();
  }

  private finishOutbreakPhase(): void {
    const outcome = resolveOutbreak(
      this.fishList,
      this.outbreak.targetHabitat,
      this.outbreak.resistantAllele,
      this.corridor.active
    );

    this.outbreak.active = false;
    this.outbreakBannerText.setVisible(false);
    this.outbreakBannerBg.clear();

    // Remove casualties
    for (const dead of outcome.casualties) {
      const vis = this.fishVisuals.get(dead.id);
      if (vis) {
        vis.sprite.destroy();
        vis.halo.destroy();
        this.fishVisuals.delete(dead.id);
      }
    }
    this.fishList = outcome.survivors;
    this.syncFishVisuals();

    const targetX = this.outbreak.targetHabitat === 'lagoon' ? 0.25 : 0.78;
    if (outcome.type === 'wipeout') {
      this.totalWipeouts++;
      reefAudio.play('wipeout', { volume: 0.9 });
      this.cameras.main.shake(420, 0.012);
      this.spawnBanner(targetX, 0.4, 'COLONY WIPEOUT!', '#ff3d5a');
    } else if (outcome.type === 'immune_survivors') {
      this.totalImmuneEmergences += Math.max(1, outcome.immuneEmergences.length);
      this.score += 140;
      reefAudio.play('immune', { volume: 0.85 });
      this.spawnBanner(targetX, 0.4, 'IMMUNE SURVIVOR MORPHS!', '#ffe169');
    } else if (outcome.type === 'rescued') {
      this.score += 180;
      reefAudio.play('fanfare', { volume: 0.75 });
      this.spawnBanner(targetX, 0.4, 'COLONY RESCUED!', '#1fd685');
    } else {
      this.score += 160;
      reefAudio.play('fanfare', { volume: 0.65 });
      this.spawnBanner(targetX, 0.4, 'DIVERSITY BUFFERED!', '#7ef9ff');
    }

    this.fieldNote = outcome.summaryText;
    this.phase = 'summary';

    if (!this.checkWinLoss()) {
      this.updateActionButtonState();
    }
    this.syncWindowState();
  }

  private advanceToNextSeason(): void {
    // Seasonal breeding preserves current allele ratios
    this.fishList = applySeasonalReproduction(this.fishList);
    this.syncFishVisuals();
    reefAudio.play('bubble', { volume: 0.65 });

    // Award diversity score for surviving season
    const lagM = computeHabitatMetrics(this.fishList, 'lagoon');
    const islM = computeHabitatMetrics(this.fishList, 'island');
    this.score += Math.round((lagM.diversity + islM.diversity) * 100) + (lagM.alleleRichness + islM.alleleRichness) * 15;

    // Corridor upkeep & recharge
    if (this.corridor.active) {
      this.corridor.seasonsRemaining--;
      if (this.corridor.seasonsRemaining <= 0) {
        this.corridor.active = false;
        this.corridorArchSprite.setVisible(false);
      } else {
        // Ongoing gentle gene flow while corridor stands
        const flow = triggerCorridorGeneFlow(this.fishList);
        this.fishList = flow.updatedFish;
        this.syncFishVisuals();
      }
    }
    this.corridor.charges = Math.min(this.corridor.maxCharges, this.corridor.charges + 1);

    if (this.season >= this.maxSeasons) {
      this.showGameOver(true, 'Reef populations survived all 6 seasons with resilient gene flow!');
      return;
    }

    this.season++;
    this.phase = 'calm';
    // On seasons 2+, players can either place a proactive corridor or launch the next season's storm/outbreak
    this.fieldNote = `Season ${this.season}: Surviving morphs bred (+1 Corridor charge). Launch Season ${this.season} Event or build a Corridor!`;
    this.updateActionButtonState();
    this.syncWindowState();
  }

  private checkWinLoss(): boolean {
    const lagM = computeHabitatMetrics(this.fishList, 'lagoon');
    const islM = computeHabitatMetrics(this.fishList, 'island');
    if (lagM.count === 0 && islM.count === 0) {
      this.showGameOver(
        false,
        'Both Main Lagoon and Island Colony collapsed after severe genetic drift and disease.'
      );
      return true;
    }
    return false;
  }

  private showGameOver(won: boolean, reason: string): void {
    this.screen = 'gameover';
    this.outbreak.active = false;
    this.outbreakBannerText.setVisible(false);
    this.outbreakBannerBg.clear();
    this.stormVortex.setVisible(false);
    this.stormRainGfx.clear();

    if (won) {
      reefAudio.play('fanfare', { volume: 0.9 });
    } else {
      reefAudio.play('wipeout', { volume: 0.85 });
    }

    const lagM = computeHabitatMetrics(this.fishList, 'lagoon');
    const islM = computeHabitatMetrics(this.fishList, 'island');
    const summary: SimulationSummary = {
      won,
      reason,
      seasonsSurvived: won ? this.maxSeasons : this.season,
      score: this.score,
      totalRescues: this.totalRescues,
      totalImmuneEmergences: this.totalImmuneEmergences,
      totalWipeouts: this.totalWipeouts,
      finalLagoonDiversity: Math.round(lagM.diversity * 100),
      finalIslandDiversity: Math.round(islM.diversity * 100),
    };

    this.gameOverContainer.removeAll(true);

    const card = this.add.graphics();
    card.fillStyle(0x062940, 0.93);
    card.fillRoundedRect(-270, -172, 540, 344, 24);
    card.lineStyle(4, won ? 0x1fd685 : 0xff4d6d, 1);
    card.strokeRoundedRect(-270, -172, 540, 344, 24);

    const header = this.add
      .text(0, -128, won ? 'REEF CONSERVED!' : 'ECOSYSTEM COLLAPSE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '40px',
        color: won ? '#7ef9c0' : '#ff6b81',
        stroke: '#041826',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const reasonTxt = this.add
      .text(0, -76, summary.reason, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#e6faff',
        align: 'center',
        wordWrap: { width: 480 },
      })
      .setOrigin(0.5);

    const statsLines = [
      `Conservation Score: ${summary.score}   •   Seasons Survived: ${summary.seasonsSurvived} / ${this.maxSeasons}`,
      `Lagoon Diversity: ${summary.finalLagoonDiversity}%   •   Island Diversity: ${summary.finalIslandDiversity}%`,
      `Corridor Rescues: ${summary.totalRescues}   •   Immune Morphs: ${summary.totalImmuneEmergences}   •   Wipeouts: ${summary.totalWipeouts}`,
    ].join('\n');

    const statsTxt = this.add
      .text(0, -6, statsLines, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#ffe169',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    const takeaway = this.add
      .text(
        0,
        62,
        'Biology Insight: Random bottlenecks erase rare alleles by chance.\nWildlife corridors restore gene flow so colonies survive new pathogens.',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: '#a8e6f0',
          align: 'center',
          lineSpacing: 4,
        }
      )
      .setOrigin(0.5);

    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xffb81c, 1);
    btnBg.fillRoundedRect(-115, 102, 230, 50, 14);
    btnBg.lineStyle(3, 0xfff3c4, 1);
    btnBg.strokeRoundedRect(-115, 102, 230, 50, 14);

    const btnTxt = this.add
      .text(0, 127, 'PLAY AGAIN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#06263b',
      })
      .setOrigin(0.5);

    this.playAgainZone = this.add
      .zone(0, 127, 234, 54)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.playAgainZone.on('pointerdown', () => this.restartSimulation());

    this.gameOverContainer.add([
      card,
      header,
      reasonTxt,
      statsTxt,
      takeaway,
      btnBg,
      btnTxt,
      this.playAgainZone,
    ]);
    this.gameOverContainer.setVisible(true);
    this.applyLayout();
    this.syncWindowState();
  }

  private syncFishVisuals(): void {
    const aliveIds = new Set(this.fishList.map((f) => f.id));
    for (const [id, vis] of this.fishVisuals.entries()) {
      if (!aliveIds.has(id)) {
        vis.sprite.destroy();
        vis.halo.destroy();
        this.fishVisuals.delete(id);
      }
    }

    for (const f of this.fishList) {
      let vis = this.fishVisuals.get(f.id);
      if (!vis) {
        const halo = this.add.graphics();
        const sprite = this.add.sprite(f.nx * this.viewW, f.ny * this.viewH, 'fish_swim');
        sprite.play('fish_swim_loop');
        sprite.anims.setProgress(Math.random());
        sprite.setInteractive({ useHandCursor: true });
        sprite.on('pointerdown', () => {
          if (this.screen === 'playing') {
            reefAudio.play('bubble', { rate: 0.9 + Math.random() * 0.25 });
            const label = f.immune
              ? `Immune ${ALLELE_MAP[f.allele].label}!`
              : `${ALLELE_MAP[f.allele].label} Allele`;
            this.spawnBanner(f.nx, f.ny - 0.05, label, ALLELE_MAP[f.allele].hex);
          }
        });
        this.fishLayer.add([halo, sprite]);
        vis = { data: f, sprite, halo };
        this.fishVisuals.set(f.id, vis);
      } else {
        vis.data = f;
      }
    }
  }

  private spawnBanner(nx: number, ny: number, msg: string, colorHex: string): void {
    const text = this.add
      .text(nx * this.viewW, ny * this.viewH, msg, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: this.viewH < 460 ? '15px' : '20px',
        color: colorHex,
        stroke: '#041a29',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(45);
    this.floatingBanners.push({ text, vy: -34, life: 1.7, maxLife: 1.7 });
  }

  private getCorridorScale(): number {
    const targetW = Math.min(260, this.viewW * 0.23);
    return targetW / 512;
  }

  private updateActionButtonState(): void {
    let label = 'UNLEASH HURRICANE';
    if (this.phase === 'calm') {
      label = this.season === 1 ? 'UNLEASH HURRICANE' : `START SEASON ${this.season}`;
    } else if (this.phase === 'hurricane') {
      label = 'STORM IN PROGRESS...';
    } else if (this.phase === 'outbreak') {
      label = this.corridor.active ? 'GENE FLOW ACTIVE!' : 'OUTBREAK! RESCUE!';
    } else if (this.phase === 'summary') {
      label = this.season >= this.maxSeasons ? 'FINISH SURVEY' : `NEXT SEASON (${this.season + 1})`;
    }
    this.actionBtnText.setText(label);
    this.corridorBtnText.setText(
      this.corridor.active ? 'CORRIDOR ACTIVE' : `CORRIDOR (${this.corridor.charges})`
    );
    this.fieldNoteText.setText(this.fieldNote);
    this.drawHudChrome();
  }

  private applyLayout(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 860;

    // Background cover scale
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Center Wildlife Corridor placement over the deep-water trench
    const corrX = w * 0.525;
    const corrY = h * 0.62;
    this.corridorArchSprite.setPosition(corrX, corrY).setScale(this.getCorridorScale());
    this.corridorSlotZone.setPosition(corrX, corrY).setSize(Math.max(130, w * 0.16), Math.max(85, h * 0.18));
    this.corridorSlotLabel.setPosition(corrX, corrY).setFontSize(compact ? '12px' : '15px');

    // Pie Ring labels above Main Lagoon & Island Colony
    const pieY = h * (compact ? 0.285 : 0.23);
    const lagPieX = w * 0.24;
    const islPieX = w * 0.77;
    const pieR = compact ? 28 : 38;

    this.lagoonPieLabel.setPosition(lagPieX, pieY - pieR - 14).setFontSize(compact ? '13px' : '16px');
    this.lagoonPieSub.setPosition(lagPieX, pieY + pieR + 13).setFontSize(compact ? '11px' : '13px');
    this.islandPieLabel.setPosition(islPieX, pieY - pieR - 14).setFontSize(compact ? '13px' : '16px');
    this.islandPieSub.setPosition(islPieX, pieY + pieR + 13).setFontSize(compact ? '11px' : '13px');

    const skullScale = compact ? 0.18 : 0.25;
    this.lagoonSkull.setPosition(lagPieX + pieR + (compact ? 30 : 44), pieY).setScale(skullScale);
    this.islandSkull.setPosition(islPieX - pieR - (compact ? 30 : 44), pieY).setScale(skullScale);

    // Outbreak Banner (top center below top HUD)
    this.outbreakBannerText.setPosition(w * 0.5, compact ? 66 : 82).setFontSize(compact ? '14px' : '18px');

    // Allele-Marble Jars (Bottom-Left & Bottom-Right)
    const jarScale = compact ? 0.2 : 0.28;
    const jarY = h - (compact ? 58 : 78);
    const jarMarginX = compact ? 52 : 76;
    this.lagoonJarImg.setPosition(jarMarginX, jarY).setScale(jarScale);
    this.islandJarImg.setPosition(w - jarMarginX, jarY).setScale(jarScale);
    this.lagoonJarLabel.setPosition(jarMarginX, h - (compact ? 12 : 16)).setFontSize(compact ? '10px' : '13px');
    this.islandJarLabel.setPosition(w - jarMarginX, h - (compact ? 12 : 16)).setFontSize(compact ? '10px' : '13px');

    // Title & GameOver overlays centered
    const overlayScale = Math.min(1, (w - 32) / 580, (h - 24) / 370);
    this.titleContainer.setPosition(w * 0.5, h * 0.5).setScale(overlayScale);
    this.gameOverContainer.setPosition(w * 0.5, h * 0.5).setScale(overlayScale);

    this.drawHudChrome();
  }

  private drawHudChrome(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 860;

    // Top HUD bar (leaves left ~64px safe on mobile for host Play button)
    const topH = compact ? 42 : 52;
    const leftSafe = compact ? 56 : 18;
    const barW = w - leftSafe - 18;
    const barY = 10;

    this.topHudGfx.clear();
    this.topHudGfx.fillStyle(0x06283d, 0.84);
    this.topHudGfx.fillRoundedRect(leftSafe, barY, barW, topH, 14);
    this.topHudGfx.lineStyle(2, 0x4ee2ec, 0.7);
    this.topHudGfx.strokeRoundedRect(leftSafe, barY, barW, topH, 14);

    const midY = barY + topH * 0.5;
    this.seasonText
      .setPosition(leftSafe + 16, midY)
      .setFontSize(compact ? '14px' : '18px')
      .setText(`SEASON ${this.season} / ${this.maxSeasons}`);

    this.scoreText
      .setPosition(leftSafe + barW * 0.44, midY)
      .setFontSize(compact ? '14px' : '18px')
      .setText(`SCORE: ${this.score}`);

    const muteW = compact ? 64 : 78;
    const muteX = leftSafe + barW - muteW * 0.5 - 8;
    this.corridorHudText
      .setPosition(muteX - muteW * 0.5 - 14, midY)
      .setFontSize(compact ? '13px' : '17px')
      .setText(`CORRIDORS: ${this.corridor.charges}`);

    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(reefAudio.isMuted() ? 0x475569 : 0x0e7490, 0.95);
    this.muteBtnBg.fillRoundedRect(muteX - muteW * 0.5, midY - 16, muteW, 32, 10);
    this.muteBtnBg.lineStyle(2, 0x7ef9ff, 0.8);
    this.muteBtnBg.strokeRoundedRect(muteX - muteW * 0.5, midY - 16, muteW, 32, 10);
    this.muteBtnText.setPosition(muteX, midY).setFontSize(compact ? '11px' : '13px');
    this.muteBtnZone.setPosition(muteX, midY).setSize(Math.max(44, muteW), 44);

    // Bottom Conservation Dock (centered between the two marble jars)
    const dockW = Math.min(compact ? 520 : 620, w - (compact ? 210 : 290));
    const dockH = compact ? 84 : 102;
    const dockX = (w - dockW) * 0.5;
    const dockY = h - dockH - (compact ? 8 : 14);

    this.bottomDockGfx.clear();
    this.bottomDockGfx.fillStyle(0x06283d, 0.88);
    this.bottomDockGfx.fillRoundedRect(dockX, dockY, dockW, dockH, 16);
    this.bottomDockGfx.lineStyle(2, 0x4ee2ec, 0.75);
    this.bottomDockGfx.strokeRoundedRect(dockX, dockY, dockW, dockH, 16);

    this.fieldNoteText
      .setPosition(w * 0.5, dockY + (compact ? 21 : 27))
      .setFontSize(compact ? '11px' : '13px')
      .setWordWrapWidth(dockW - 24);

    // Two tactile action buttons inside the bottom dock
    const btnY = dockY + dockH - (compact ? 26 : 31);
    const btnH = compact ? 36 : 42;
    const gap = 12;
    const actW = Math.min(220, (dockW - 36 - gap) * 0.56);
    const corW = Math.min(180, (dockW - 36 - gap) * 0.44);
    const totalBtnsW = actW + gap + corW;
    const actX = w * 0.5 - totalBtnsW * 0.5 + actW * 0.5;
    const corX = actX + actW * 0.5 + gap + corW * 0.5;

    const actionEnabled = this.phase === 'calm' || this.phase === 'summary';
    this.actionBtnBg.clear();
    this.actionBtnBg.fillStyle(actionEnabled ? 0xffb81c : 0x3b5b6d, 1);
    this.actionBtnBg.fillRoundedRect(actX - actW * 0.5, btnY - btnH * 0.5, actW, btnH, 11);
    this.actionBtnBg.lineStyle(2, actionEnabled ? 0xfff3c4 : 0x64889c, 1);
    this.actionBtnBg.strokeRoundedRect(actX - actW * 0.5, btnY - btnH * 0.5, actW, btnH, 11);
    this.actionBtnText
      .setPosition(actX, btnY)
      .setFontSize(compact ? '13px' : '16px')
      .setColor(actionEnabled ? '#06263b' : '#b8d4e0');
    this.actionBtnZone.setPosition(actX, btnY).setSize(actW, Math.max(44, btnH));

    const canCorridor = !this.corridor.active && this.corridor.charges > 0;
    this.corridorBtnBg.clear();
    this.corridorBtnBg.fillStyle(canCorridor ? 0x2de2c6 : 0x284b5c, 1);
    this.corridorBtnBg.fillRoundedRect(corX - corW * 0.5, btnY - btnH * 0.5, corW, btnH, 11);
    this.corridorBtnBg.lineStyle(2, canCorridor ? 0xc2fff5 : 0x567b8d, 1);
    this.corridorBtnBg.strokeRoundedRect(corX - corW * 0.5, btnY - btnH * 0.5, corW, btnH, 11);
    this.corridorBtnText
      .setPosition(corX, btnY)
      .setFontSize(compact ? '12px' : '15px')
      .setColor(canCorridor ? '#052936' : '#96b9c9');
    this.corridorBtnZone.setPosition(corX, btnY).setSize(corW, Math.max(44, btnH));
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(0.05, Math.max(0, dtSec));
    this.elapsedTime += dt;

    // 1. Update ambient bubbles & water caustics
    this.updateWaterAtmosphere(dt);

    // 2. Update fish swimming & migration
    const lagM = computeHabitatMetrics(this.fishList, 'lagoon');
    const islM = computeHabitatMetrics(this.fishList, 'island');
    this.updateFishMotion(dt, lagM, islM);

    // 3. Update floating banners
    for (let i = this.floatingBanners.length - 1; i >= 0; i--) {
      const b = this.floatingBanners[i];
      b.life -= dt;
      b.text.y += b.vy * dt;
      b.text.setAlpha(Math.max(0, b.life / b.maxLife));
      if (b.life <= 0) {
        b.text.destroy();
        this.floatingBanners.splice(i, 1);
      }
    }

    if (this.screen !== 'playing') {
      return;
    }

    // 4. Phase timers
    if (this.phase === 'hurricane') {
      this.hurricaneTimer -= dt;
      const progress = 1 - Math.max(0, this.hurricaneTimer) / 2.4;
      this.stormVortex.setPosition(
        Phaser.Math.Linear(-100, this.viewW + 140, progress),
        this.viewH * (0.35 + Math.sin(progress * Math.PI * 3) * 0.05)
      );
      this.stormVortex.setRotation(this.elapsedTime * 4.5);
      this.stormVortex.setScale(this.viewH < 480 ? 0.55 : 0.85);
      this.drawStormRain(progress);

      if (!this.hurricaneApplied && progress >= 0.48) {
        this.hurricaneApplied = true;
        this.executeHurricaneImpact();
      }
      if (this.hurricaneTimer <= 0) {
        this.stormVortex.setVisible(false);
        this.stormRainGfx.clear();
        this.startOutbreakPhase();
      }
    } else if (this.phase === 'outbreak' && this.outbreak.active) {
      this.outbreak.timeRemaining -= dt;
      this.warningPulseAccum += dt;
      if (this.warningPulseAccum >= 1.8 && !this.outbreak.rescued) {
        this.warningPulseAccum = 0;
        reefAudio.play('warning', { volume: 0.45 });
      }
      if (this.outbreak.timeRemaining <= 0) {
        this.finishOutbreakPhase();
      }
    }

    // 5. Render Live Pie Rings, Coral Skulls, Corridor Slot, and Allele-Marble Jars
    const freshLag = computeHabitatMetrics(this.fishList, 'lagoon');
    const freshIsl = computeHabitatMetrics(this.fishList, 'island');
    this.renderPieRingsAndSkulls(freshLag, freshIsl);
    this.renderCorridorSlot();
    this.renderMarbleJars(freshLag, freshIsl);
    this.syncWindowState(freshLag, freshIsl);
  }

  private updateWaterAtmosphere(dt: number): void {
    const w = this.viewW;
    const h = this.viewH;

    // Gentle sunlit caustic shafts
    this.causticGfx.clear();
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(this.elapsedTime * 0.7 + i * 1.4) * 28;
      const topX = w * (0.14 + i * 0.19) + sway;
      this.causticGfx.fillStyle(0xb8fff9, 0.055);
      this.causticGfx.fillTriangle(
        topX - 24,
        h * 0.22,
        topX + 24,
        h * 0.22,
        topX + 60,
        h * 0.85
      );
    }

    // Rising ambient bubbles
    this.bubbleGfx.clear();
    for (const b of this.ambientBubbles) {
      b.ny -= b.speed * dt;
      if (b.ny < 0.24) {
        b.ny = 0.86 + Math.random() * 0.1;
        b.nx = Math.random();
      }
      const bx = (b.nx + Math.sin(this.elapsedTime * 2 + b.radius) * 0.004) * w;
      const by = b.ny * h;
      this.bubbleGfx.lineStyle(1.4, 0xd9ffff, b.alpha);
      this.bubbleGfx.strokeCircle(bx, by, b.radius);
      this.bubbleGfx.fillStyle(0xffffff, b.alpha * 0.5);
      this.bubbleGfx.fillCircle(bx - b.radius * 0.3, by - b.radius * 0.3, b.radius * 0.28);
    }
  }

  private drawStormRain(progress: number): void {
    const w = this.viewW;
    const h = this.viewH;
    this.stormRainGfx.clear();
    const intensity = Math.sin(progress * Math.PI);
    this.stormRainGfx.fillStyle(0x062033, intensity * 0.32);
    this.stormRainGfx.fillRect(0, 0, w, h);

    this.stormRainGfx.lineStyle(2, 0x9ef0ff, intensity * 0.55);
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 97 + this.elapsedTime * 540) % (w + 120)) - 60;
      const ry = ((i * 63 + this.elapsedTime * 720) % (h + 80)) - 40;
      this.stormRainGfx.lineBetween(rx, ry, rx - 18, ry + 34);
    }
  }

  private updateFishMotion(dt: number, lagM: HabitatMetrics, islM: HabitatMetrics): void {
    const w = this.viewW;
    const h = this.viewH;
    const baseFishScale = Math.min(0.115, Math.max(0.068, h / 6500));

    for (const f of this.fishList) {
      if (f.migrating) {
        const dx = f.migrateTargetX - f.nx;
        const dy = f.migrateTargetY - f.ny;
        const dist = Math.hypot(dx, dy);
        const speed = 0.42;
        if (dist < 0.025) {
          f.migrating = false;
          f.habitat = f.migrateDest;
        } else {
          f.nx += (dx / dist) * speed * dt;
          f.ny += (dy / dist) * speed * dt;
          f.facingRight = dx >= 0;
        }
      } else {
        f.nx += f.vx * dt;
        f.ny += f.vy * dt + Math.sin(this.elapsedTime * 2.4 + f.bobPhase) * 0.008 * dt;

        const minX = f.habitat === 'lagoon' ? 0.06 : 0.63;
        const maxX = f.habitat === 'lagoon' ? 0.43 : 0.94;
        const minY = 0.38;
        const maxY = 0.77;

        if (f.nx < minX) {
          f.nx = minX;
          f.vx = Math.abs(f.vx);
          f.facingRight = true;
        } else if (f.nx > maxX) {
          f.nx = maxX;
          f.vx = -Math.abs(f.vx);
          f.facingRight = false;
        }
        if (f.ny < minY) {
          f.ny = minY;
          f.vy = Math.abs(f.vy);
        } else if (f.ny > maxY) {
          f.ny = maxY;
          f.vy = -Math.abs(f.vy);
        }
      }

      const vis = this.fishVisuals.get(f.id);
      if (!vis) continue;

      const px = f.nx * w;
      const py = f.ny * h;
      const scale = baseFishScale * f.sizeScale;
      vis.sprite.setPosition(px, py);
      vis.sprite.setScale(scale);
      vis.sprite.setFlipX(!f.facingRight);

      // Color fading to pale pastels when habitat genetic diversity is low!
      const metrics = f.habitat === 'lagoon' ? lagM : islM;
      const spec = ALLELE_MAP[f.allele];
      const usePastel = !f.immune && this.screen === 'playing' && metrics.diversity < 0.55;
      vis.sprite
        .setTint(usePastel ? spec.pastelColor : spec.color)
        .setTintMode(Phaser.TintModes.MULTIPLY);

      // Glowing golden halo for Immune Survivor Morphs
      vis.halo.clear();
      if (f.immune) {
        const pulse = 1 + Math.sin(this.elapsedTime * 6 + f.bobPhase) * 0.14;
        const r = 20 * pulse * (h < 480 ? 0.75 : 1);
        vis.halo.lineStyle(2.6, 0xffe169, 0.9);
        vis.halo.strokeCircle(px, py, r);
        vis.halo.fillStyle(0xfff5b8, 0.2);
        vis.halo.fillCircle(px, py, r * 0.82);
      }
    }
  }

  private renderPieRingsAndSkulls(lagM: HabitatMetrics, islM: HabitatMetrics): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 860;
    const pieY = h * (compact ? 0.285 : 0.23);
    const baseR = compact ? 28 : 38;

    this.pieGfx.clear();

    const drawHabitatRing = (
      cx: number,
      cy: number,
      metrics: HabitatMetrics,
      hab: HabitatId,
      subText: Phaser.GameObjects.Text,
      skull: Phaser.GameObjects.Image
    ) => {
      const isOutbreakHere = this.outbreak.active && this.outbreak.targetHabitat === hab;
      const isUncolonized = hab === 'island' && !this.islandEverColonized && metrics.count === 0;
      const lowDiv = !isUncolonized && (metrics.diversity < 0.55 || metrics.count === 0);
      // Pie ring visibly shrinks and cracks when diversity drops!
      const shrinkFactor = isUncolonized ? 0.9 : metrics.count === 0 ? 0.72 : lowDiv ? 0.78 + metrics.diversity * 0.25 : 1.0;
      const r = baseR * shrinkFactor;
      const innerR = r * 0.52;

      // Dark backing plate
      this.pieGfx.fillStyle(0x051e30, 0.82);
      this.pieGfx.fillCircle(cx, cy, r + 5);

      if (metrics.count > 0) {
        let startAngle = -Math.PI / 2;
        for (const spec of ALLELES) {
          const cnt = metrics.countsByAllele[spec.id];
          if (cnt <= 0) continue;
          const sweep = (cnt / metrics.count) * Math.PI * 2;
          const col = lowDiv ? spec.pastelColor : spec.color;
          this.pieGfx.fillStyle(col, 0.96);
          this.pieGfx.beginPath();
          this.pieGfx.moveTo(cx, cy);
          this.pieGfx.arc(cx, cy, r, startAngle, startAngle + sweep, false);
          this.pieGfx.closePath();
          this.pieGfx.fillPath();
          startAngle += sweep;
        }
      } else {
        this.pieGfx.fillStyle(isUncolonized ? 0x16425b : 0x3b1220, 0.9);
        this.pieGfx.fillCircle(cx, cy, r);
      }

      // Donut center cutout
      this.pieGfx.fillStyle(0x072a40, 0.95);
      this.pieGfx.fillCircle(cx, cy, innerR);

      // Outer bezel (flashes coral-red when low diversity or outbreak)
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 8);
      const bezelColor = isUncolonized ? 0x6497b1 : isOutbreakHere || lowDiv ? 0xff4d6d : 0x7ef9ff;
      this.pieGfx.lineStyle(lowDiv ? 3.5 : 2.5, bezelColor, lowDiv ? 0.65 + pulse * 0.35 : 0.9);
      this.pieGfx.strokeCircle(cx, cy, r + 2);

      // Jagged cracks across the pie ring when diversity is low!
      if (lowDiv) {
        this.pieGfx.lineStyle(2.2, 0xff2a5f, 0.9);
        const crackAngles = [0.4, 2.2, 4.1, 5.4];
        const numCracks = metrics.count === 0 ? 4 : metrics.diversity < 0.35 ? 3 : 2;
        for (let i = 0; i < numCracks; i++) {
          const a = crackAngles[i];
          const x1 = cx + Math.cos(a) * (innerR * 0.8);
          const y1 = cy + Math.sin(a) * (innerR * 0.8);
          const xm = cx + Math.cos(a + 0.16) * (r * 0.78);
          const ym = cy + Math.sin(a + 0.16) * (r * 0.78);
          const x2 = cx + Math.cos(a - 0.08) * (r + 5);
          const y2 = cy + Math.sin(a - 0.08) * (r + 5);
          this.pieGfx.lineBetween(x1, y1, xm, ym);
          this.pieGfx.lineBetween(xm, ym, x2, y2);
        }
      }

      const divPct = Math.round(metrics.diversity * 100);
      subText.setText(
        isUncolonized
          ? 'UNCOLONIZED'
          : metrics.count === 0
            ? 'WIPED OUT!'
            : `${metrics.count} fish • ${divPct}% Div (${metrics.alleleRichness}/5)`
      );
      subText.setColor(isUncolonized ? '#a8d8ea' : lowDiv ? '#ff9fb2' : '#d9f7ff');

      // Flashing Coral Skull warning!
      const showSkull =
        isOutbreakHere || (metrics.count > 0 && metrics.diversity < 0.55 && this.season >= 1 && this.phase !== 'calm');
      skull.setVisible(showSkull);
      if (showSkull) {
        const skullPulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * (isOutbreakHere ? 11 : 6));
        skull.setAlpha(skullPulse);
        const baseSkullScale = compact ? 0.18 : 0.25;
        skull.setScale(baseSkullScale * (0.92 + skullPulse * 0.16));

        // Outbreak countdown arc around skull
        if (isOutbreakHere) {
          const ratio = Math.max(0, this.outbreak.timeRemaining / this.outbreak.duration);
          const sr = compact ? 26 : 36;
          this.pieGfx.lineStyle(4, 0xff3d5a, 0.95);
          this.pieGfx.beginPath();
          this.pieGfx.arc(
            skull.x,
            skull.y,
            sr,
            -Math.PI / 2,
            -Math.PI / 2 + ratio * Math.PI * 2,
            false
          );
          this.pieGfx.strokePath();
        }
      }
    };

    drawHabitatRing(w * 0.24, pieY, lagM, 'lagoon', this.lagoonPieSub, this.lagoonSkull);
    drawHabitatRing(w * 0.77, pieY, islM, 'island', this.islandPieSub, this.islandSkull);

    // Outbreak top alert banner
    this.outbreakBannerBg.clear();
    if (this.outbreak.active) {
      const habName = this.outbreak.targetHabitat === 'lagoon' ? 'MAIN LAGOON' : 'ISLAND COLONY';
      const resName = ALLELE_MAP[this.outbreak.resistantAllele].label.toUpperCase();
      const secs = Math.max(0, this.outbreak.timeRemaining).toFixed(1);
      const txt = this.outbreak.rescued
        ? `GENE FLOW RESCUING ${habName}! (${secs}s)`
        : `⚠ ${this.outbreak.pathogenName.toUpperCase()} IN ${habName} (${secs}s) — ${resName} IMMUNE!`;
      this.outbreakBannerText.setText(txt).setVisible(true);
      const bw = Math.min(w - 40, this.outbreakBannerText.width + 34);
      const bh = compact ? 28 : 34;
      const bx = w * 0.5 - bw * 0.5;
      const by = this.outbreakBannerText.y - bh * 0.5;
      this.outbreakBannerBg.fillStyle(this.outbreak.rescued ? 0x0b5e4b : 0x7a0b28, 0.92);
      this.outbreakBannerBg.fillRoundedRect(bx, by, bw, bh, 10);
      this.outbreakBannerBg.lineStyle(2, this.outbreak.rescued ? 0x7ef9c0 : 0xff6b81, 1);
      this.outbreakBannerBg.strokeRoundedRect(bx, by, bw, bh, 10);
    } else {
      this.outbreakBannerText.setVisible(false);
    }
  }

  private renderCorridorSlot(): void {
    const w = this.viewW;
    const h = this.viewH;
    const corrX = w * 0.525;
    const corrY = h * 0.62;
    this.corridorSlotGfx.clear();

    if (this.corridor.active) {
      this.corridorSlotLabel.setVisible(false);
      // Shimmering gene-flow current dots swimming along the arch
      for (let i = 0; i < 6; i++) {
        const t = ((this.elapsedTime * 0.65 + i / 6) % 1);
        const px = corrX - 85 + t * 170;
        const py = corrY + 8 - Math.sin(t * Math.PI) * 34;
        this.corridorSlotGfx.fillStyle(0x7ef9ff, 0.75 * Math.sin(t * Math.PI));
        this.corridorSlotGfx.fillCircle(px, py, 4);
      }
      return;
    }

    const canBuild = this.corridor.charges > 0 && this.screen === 'playing';
    this.corridorSlotLabel.setVisible(canBuild);
    if (!canBuild) return;

    const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * (this.outbreak.active ? 9 : 4));
    const slotW = Math.min(180, w * 0.16);
    const slotH = Math.min(72, h * 0.13);
    const col = this.outbreak.active ? 0xffe169 : 0x4ee2ec;

    this.corridorSlotGfx.fillStyle(0x062c44, 0.45 + pulse * 0.2);
    this.corridorSlotGfx.fillRoundedRect(corrX - slotW * 0.5, corrY - slotH * 0.5, slotW, slotH, 16);
    this.corridorSlotGfx.lineStyle(3, col, 0.55 + pulse * 0.45);
    this.corridorSlotGfx.strokeRoundedRect(corrX - slotW * 0.5, corrY - slotH * 0.5, slotW, slotH, 16);
  }

  private renderMarbleJars(lagM: HabitatMetrics, islM: HabitatMetrics): void {
    const h = this.viewH;
    const compact = h < 480 || this.viewW < 860;
    this.jarMarbleGfx.clear();

    const drawJarMarbles = (jarImg: Phaser.GameObjects.Image, metrics: HabitatMetrics) => {
      if (metrics.count <= 0) return;
      // Build up to 20 representative marbles scaled proportionally to allele frequencies
      const totalMarbles = Math.min(20, Math.max(metrics.count, Math.min(20, metrics.count)));
      const marbles: number[] = [];
      for (const spec of ALLELES) {
        const cnt = metrics.countsByAllele[spec.id];
        if (cnt <= 0) continue;
        const n = Math.max(1, Math.round((cnt / metrics.count) * totalMarbles));
        const col = metrics.diversity < 0.55 ? spec.pastelColor : spec.color;
        for (let k = 0; k < n && marbles.length < 20; k++) {
          marbles.push(col);
        }
      }

      const r = compact ? 4.8 : 6.8;
      const cols = 4;
      const baseX = jarImg.x;
      const baseY = jarImg.y + (compact ? 36 : 52);

      for (let i = 0; i < marbles.length; i++) {
        const row = Math.floor(i / cols);
        const colIdx = i % cols;
        const offsetRow = (row % 2) * (r * 0.5);
        const mx = baseX + (colIdx - 1.5) * (r * 2.05) + offsetRow * 0.4;
        const my = baseY - row * (r * 1.9);
        this.jarMarbleGfx.fillStyle(marbles[i], 0.96);
        this.jarMarbleGfx.fillCircle(mx, my, r);
        this.jarMarbleGfx.lineStyle(1, 0x051e30, 0.55);
        this.jarMarbleGfx.strokeCircle(mx, my, r);
        // Glossy specular highlight on each marble
        this.jarMarbleGfx.fillStyle(0xffffff, 0.72);
        this.jarMarbleGfx.fillCircle(mx - r * 0.32, my - r * 0.32, r * 0.3);
      }
    };

    drawJarMarbles(this.lagoonJarImg, lagM);
    drawJarMarbles(this.islandJarImg, islM);
  }

  private syncWindowState(lagM?: HabitatMetrics, islM?: HabitatMetrics): void {
    const lm = lagM ?? computeHabitatMetrics(this.fishList, 'lagoon');
    const im = islM ?? computeHabitatMetrics(this.fishList, 'island');
    if (window.game) {
      window.game.state = {
        screen: this.screen,
        score: this.score,
        lives: (lm.count > 0 ? 1 : 0) + (im.count > 0 ? 1 : 0),
        season: this.season,
        maxSeasons: this.maxSeasons,
        phase: this.phase,
        corridorActive: this.corridor.active,
        corridorCharges: this.corridor.charges,
        lagoonCount: lm.count,
        islandCount: im.count,
        lagoonDiversity: Math.round(lm.diversity * 100),
        islandDiversity: Math.round(im.diversity * 100),
        outbreakActive: this.outbreak.active,
        player: { x: Math.round(this.viewW * 0.525), y: Math.round(this.viewH * 0.62) },
      };
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  update(_time: number, delta: number): void {
    if (this.isPaused) return;
    this.stepSimulation(delta / 1000);
  }
}
