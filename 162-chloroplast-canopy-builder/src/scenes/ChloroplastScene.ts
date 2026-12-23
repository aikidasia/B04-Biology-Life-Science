import Phaser from 'phaser';
import { CANOPY_STAGES } from '../config';
import { ChloroplastSim } from '../simulation';
import { SimEvent } from '../types';

interface MovingOrb {
  gfx: Phaser.GameObjects.Arc | Phaser.GameObjects.Image;
  t: number;
  duration: number;
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  ex: number;
  ey: number;
  kind: 'atp' | 'nadph' | 'adp' | 'glucose' | 'h2o' | 'co2' | 'o2' | 'vapor';
}

interface HazardParticle {
  gfx: Phaser.GameObjects.Arc | Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  life: number;
}

export class ChloroplastScene extends Phaser.Scene {
  private sim!: ChloroplastSim;
  private onAudioEvent?: (ev: SimEvent) => void;
  private unsubscribeSim?: () => void;

  private bg!: Phaser.GameObjects.Image;
  private beamGfx!: Phaser.GameObjects.Graphics;
  private conduitGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private shieldGfx!: Phaser.GameObjects.Graphics;

  private granaSprites: Phaser.GameObjects.Image[] = [];
  private calvinWheel!: Phaser.GameObjects.Image;
  private stomataSprite!: Phaser.GameObjects.Sprite;
  private canopyTree!: Phaser.GameObjects.Image;
  private rootZone!: Phaser.GameObjects.Zone;

  private worldLabels: Phaser.GameObjects.Text[] = [];
  private orbs: MovingOrb[] = [];
  private hazardParticles: HazardParticle[] = [];
  private ambientMotes: { arc: Phaser.GameObjects.Arc; speedX: number; speedY: number }[] = [];

  private shieldWaveRadius = 0;
  private shieldWaveAlpha = 0;
  private ambientSpawnTimer = 0;
  private hazardSpawnTimer = 0;
  private calvinPulse = 0;

  // Responsive anchor coordinates computed in layout()
  private ptGrana: { x: number; y: number }[] = [];
  private ptCalvin = { x: 0, y: 0 };
  private ptStomata = { x: 0, y: 0 };
  private ptTree = { x: 0, y: 0 };
  private ptRoot = { x: 0, y: 0 };

  constructor() {
    super({ key: 'ChloroplastScene' });
  }

  public bindSimulation(sim: ChloroplastSim, onAudioEvent: (ev: SimEvent) => void): void {
    this.sim = sim;
    this.onAudioEvent = onAudioEvent;
  }

  public preload(): void {
    this.load.image('bg_chloroplast', 'assets/backgrounds/chloroplast_bg.png');
    this.load.image('thylakoid_granum', 'assets/sprites/thylakoid_granum.png');
    this.load.image('calvin_wheel', 'assets/sprites/calvin_wheel.png');
    this.load.image('glucose_crystal', 'assets/sprites/glucose_crystal.png');
    this.load.image('canopy_tree', 'assets/sprites/canopy_tree.png');
    this.load.spritesheet('stomata_valve', 'assets/sprites/stomata_valve_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.orbs = [];
    this.hazardParticles = [];
    this.ambientMotes = [];
    this.worldLabels = [];
    this.granaSprites = [];
    this.calvinPulse = 0;
    this.shieldWaveRadius = 0;
    this.shieldWaveAlpha = 0;
    this.ambientSpawnTimer = 0;
    this.hazardSpawnTimer = 0;

    // 1. Background
    this.bg = this.add.image(0, 0, 'bg_chloroplast').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Graphics layers
    this.conduitGfx = this.add.graphics().setDepth(2);
    this.beamGfx = this.add.graphics().setDepth(3);
    this.beamGfx.setBlendMode(Phaser.BlendModes.ADD);

    // Ambient drifting stroma motes
    for (let i = 0; i < 24; i++) {
      const arc = this.add
        .circle(
          Phaser.Math.Between(0, this.scale.width),
          Phaser.Math.Between(0, this.scale.height),
          Phaser.Math.FloatBetween(1.8, 4.2),
          i % 3 === 0 ? 0xf7d868 : 0x7ef2c4,
          Phaser.Math.FloatBetween(0.14, 0.35)
        )
        .setDepth(1);
      this.ambientMotes.push({
        arc,
        speedX: Phaser.Math.FloatBetween(-10, 14),
        speedY: Phaser.Math.FloatBetween(-8, 8),
      });
    }

    // 3. Thylakoid Grana (3 stations; 2 & 3 unlock as canopy expands)
    for (let i = 0; i < 3; i++) {
      const g = this.add
        .image(0, 0, 'thylakoid_granum')
        .setOrigin(0.5, 0.6)
        .setDepth(6)
        .setInteractive({ useHandCursor: true });

      g.on('pointerdown', () => {
        if (!this.sim || this.sim.screen !== 'playing') return;
        if (i < this.sim.activeGrana) {
          this.sim.triggerPhotonBoost();
        }
      });

      g.on('pointerover', () => {
        if (this.sim && i < this.sim.activeGrana) {
          g.setTint(0xd8ffbe);
        }
      });

      g.on('pointerout', () => {
        g.clearTint();
      });

      this.granaSprites.push(g);
    }

    // 4. Calvin Cycle Reactor Wheel
    this.calvinWheel = this.add
      .image(0, 0, 'calvin_wheel')
      .setOrigin(0.5, 0.5)
      .setDepth(6);

    // 5. Interactive Leaf Stomata Valve (3-frame state sheet: 0=closed, 1=half, 2=open)
    this.stomataSprite = this.add
      .sprite(0, 0, 'stomata_valve', 1)
      .setOrigin(0.5, 0.5)
      .setDepth(7)
      .setInteractive({ useHandCursor: true });

    this.stomataSprite.on('pointerdown', () => {
      if (!this.sim || this.sim.screen !== 'playing') return;
      this.sim.cycleStomata();
    });

    // 6. Live Rainforest Canopy Tree indicator
    this.canopyTree = this.add
      .image(0, 0, 'canopy_tree')
      .setOrigin(0.5, 0.85)
      .setDepth(6);

    // 7. Interactive Root Water Conduit zone (bottom-left)
    this.rootZone = this.add
      .zone(0, 0, 140, 80)
      .setDepth(8)
      .setInteractive({ useHandCursor: true });

    this.rootZone.on('pointerdown', () => {
      if (!this.sim || this.sim.screen !== 'playing') return;
      this.sim.triggerRootPump();
    });

    // 8. Weather & Radiant Shield Overlay Graphics
    this.weatherGfx = this.add.graphics().setDepth(12);
    this.shieldGfx = this.add.graphics().setDepth(14);
    this.shieldGfx.setBlendMode(Phaser.BlendModes.ADD);

    // 9. Diegetic World Labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      color: '#e5fff2',
      backgroundColor: 'rgba(5, 28, 22, 0.72)',
      padding: { x: 8, y: 3 },
      stroke: '#041813',
      strokeThickness: 2,
    };

    const titles = ['THYLAKOID GRANA', 'CALVIN CYCLE', 'STOMATA VALVE', 'CANOPY TREE'];
    for (const title of titles) {
      const txt = this.add.text(0, 0, title, labelStyle).setOrigin(0.5, 0.5).setDepth(9);
      this.worldLabels.push(txt);
    }

    // Bind simulation events
    if (this.sim) {
      this.unsubscribeSim = this.sim.onEvent((ev) => this.handleSimEvent(ev));
    }

    // Initial responsive layout & resize listener
    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.unsubscribeSim?.();
      this.unsubscribeSim = undefined;
    });
  }

  private layout(w: number, h: number): void {
    if (!this.bg) return;

    // Cover background cleanly across any aspect ratio
    const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    const minDim = Math.min(w, h);
    const unit = Phaser.Math.Clamp(minDim / 720, 0.52, 1.15);

    // Compute clean factory station coordinates avoiding top/bottom HUD docks
    const midY = h * 0.51;
    this.ptGrana = [
      { x: w * 0.21, y: midY + 14 * unit },
      { x: w * 0.125, y: midY + 24 * unit },
      { x: w * 0.295, y: midY + 24 * unit },
    ];
    this.ptCalvin = { x: w * 0.54, y: midY + 4 * unit };
    this.ptStomata = { x: w * 0.73, y: h * 0.27 };
    this.ptTree = { x: w * 0.86, y: h * 0.67 };
    this.ptRoot = { x: w * 0.21, y: h * 0.78 };

    // Position Grana
    for (let i = 0; i < 3; i++) {
      const s = i === 0 ? 0.56 * unit : 0.45 * unit;
      this.granaSprites[i].setPosition(this.ptGrana[i].x, this.ptGrana[i].y).setScale(s);
    }

    // Position Calvin Wheel
    this.calvinWheel.setPosition(this.ptCalvin.x, this.ptCalvin.y).setScale(0.47 * unit);

    // Position Stomata Valve
    this.stomataSprite.setPosition(this.ptStomata.x, this.ptStomata.y).setScale(0.28 * unit);

    // Position Canopy Tree
    const stageCfg = CANOPY_STAGES[(this.sim?.canopyStage ?? 1) - 1];
    const treeBaseScale = 0.52 * unit * (stageCfg?.treeScale ?? 0.6);
    this.canopyTree.setPosition(this.ptTree.x, this.ptTree.y).setScale(treeBaseScale);

    // Root pump clickable zone
    this.rootZone.setPosition(this.ptRoot.x, this.ptRoot.y).setSize(160 * unit, 70 * unit);

    // Position diegetic station labels
    const fontSize = Math.max(10, Math.round(12 * unit));
    for (const lbl of this.worldLabels) {
      lbl.setFontSize(fontSize);
    }
    this.worldLabels[0].setPosition(this.ptGrana[0].x, this.ptGrana[0].y + 92 * unit);
    this.worldLabels[1].setPosition(this.ptCalvin.x, this.ptCalvin.y + 102 * unit);
    this.worldLabels[2].setPosition(this.ptStomata.x, this.ptStomata.y + 62 * unit);
    this.worldLabels[3].setPosition(this.ptTree.x, this.ptTree.y + 34 * unit);
  }

  private handleSimEvent(ev: SimEvent): void {
    this.onAudioEvent?.(ev);

    switch (ev.type) {
      case 'photon_boost': {
        this.spawnFloatingText(
          this.ptGrana[0].x,
          this.ptGrana[0].y - 50,
          `+${ev.amount ?? 12} ATP/NADPH`,
          '#ffe66d'
        );
        for (let i = 0; i < 4; i++) {
          this.spawnShuttleOrb(i % 2 === 0 ? 'atp' : 'nadph');
        }
        for (const g of this.granaSprites) {
          this.tweens.add({
            targets: g,
            scaleY: g.scaleY * 1.09,
            duration: 110,
            yoyo: true,
          });
        }
        break;
      }
      case 'root_pump': {
        this.spawnFloatingText(
          this.ptRoot.x,
          this.ptRoot.y - 24,
          `+${ev.amount ?? 14} H₂O`,
          '#69e8ff'
        );
        for (let i = 0; i < 6; i++) {
          this.spawnWaterDroplet();
        }
        break;
      }
      case 'o2_bubble': {
        this.spawnO2Bubble();
        break;
      }
      case 'shuttle_launch': {
        this.spawnShuttleOrb(Math.random() < 0.5 ? 'atp' : 'nadph');
        this.spawnShuttleOrb('adp');
        break;
      }
      case 'glucose_made': {
        this.calvinPulse = 1;
        this.spawnGlucoseOrb();
        break;
      }
      case 'shield_burst': {
        this.shieldWaveRadius = 18;
        this.shieldWaveAlpha = 1;
        this.cameras.main.shake(160, 0.004);
        if (ev.amount && ev.amount > 0) {
          this.spawnFloatingText(
            this.ptCalvin.x,
            this.ptCalvin.y - 60,
            `SHIELD DEFLECT! +${ev.amount} GLUCOSE`,
            '#ffe875'
          );
        } else {
          this.spawnFloatingText(
            this.ptCalvin.x,
            this.ptCalvin.y - 60,
            `RADIANT SHIELD ACTIVE`,
            '#80ffcb'
          );
        }
        break;
      }
      case 'canopy_expand': {
        this.layout(this.scale.width, this.scale.height);
        this.spawnFloatingText(
          this.ptTree.x,
          this.ptTree.y - 90,
          `CANOPY STAGE ${ev.stage}!`,
          '#ffe675'
        );
        this.spawnBlossomBurst();
        break;
      }
      case 'upgrade_bought': {
        this.spawnFloatingText(
          this.ptCalvin.x,
          this.ptCalvin.y - 70,
          `UPGRADE LV.${ev.amount}!`,
          '#7dffb8'
        );
        break;
      }
      default:
        break;
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color,
        stroke: '#041a14',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(15);

    this.tweens.add({
      targets: t,
      y: y - 42,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private spawnShuttleOrb(kind: 'atp' | 'nadph' | 'adp'): void {
    if (this.orbs.length > 70) return;
    const activeCount = this.sim?.activeGrana ?? 1;
    const src = this.ptGrana[Phaser.Math.Between(0, activeCount - 1)];
    const dst = this.ptCalvin;

    const isReturn = kind === 'adp';
    const sx = isReturn ? dst.x : src.x + 24;
    const sy = isReturn ? dst.y + 18 : src.y - 16 + Phaser.Math.Between(-24, 24);
    const ex = isReturn ? src.x + 18 : dst.x - 24;
    const ey = isReturn ? src.y + 18 : dst.y + Phaser.Math.Between(-18, 18);
    const cx = (sx + ex) * 0.5;
    const cy = isReturn ? Math.max(sy, ey) + 48 : Math.min(sy, ey) - 48;

    const color =
      kind === 'atp' ? 0xffd147 : kind === 'nadph' ? 0x62f5ff : 0x528f82;
    const radius = isReturn ? 4 : 6.5;
    const gfx = this.add.circle(sx, sy, radius, color, isReturn ? 0.5 : 0.95).setDepth(8);

    this.orbs.push({
      gfx,
      t: 0,
      duration: isReturn ? 1.35 : 0.95,
      sx,
      sy,
      cx,
      cy,
      ex,
      ey,
      kind,
    });
  }

  private spawnGlucoseOrb(): void {
    if (this.orbs.length > 75) return;
    const sx = this.ptCalvin.x + 12;
    const sy = this.ptCalvin.y;
    const ex = this.ptTree.x - 10;
    const ey = this.ptTree.y - 60;
    const cx = (sx + ex) * 0.5;
    const cy = Math.min(sy, ey) - 42;

    const img = this.add
      .image(sx, sy, 'glucose_crystal')
      .setScale(0.14)
      .setDepth(9);

    this.orbs.push({
      gfx: img,
      t: 0,
      duration: 1.05,
      sx,
      sy,
      cx,
      cy,
      ex,
      ey,
      kind: 'glucose',
    });
  }

  private spawnO2Bubble(): void {
    if (this.orbs.length > 75) return;
    const activeCount = this.sim?.activeGrana ?? 1;
    const src = this.ptGrana[Phaser.Math.Between(0, activeCount - 1)];
    const sx = src.x + Phaser.Math.Between(-24, 24);
    const sy = src.y - 26;
    const ex = sx + Phaser.Math.Between(-30, 30);
    const ey = this.scale.height * 0.1;

    const arc = this.add
      .circle(sx, sy, Phaser.Math.FloatBetween(3.5, 6.5), 0xb8ffec, 0.72)
      .setStrokeStyle(1.5, 0xffffff, 0.85)
      .setDepth(8);

    this.orbs.push({
      gfx: arc,
      t: 0,
      duration: 1.8,
      sx,
      sy,
      cx: sx + Phaser.Math.Between(-22, 22),
      cy: (sy + ey) * 0.5,
      ex,
      ey,
      kind: 'o2',
    });
  }

  private spawnWaterDroplet(): void {
    if (this.orbs.length > 75) return;
    const activeCount = this.sim?.activeGrana ?? 1;
    const dst = this.ptGrana[Phaser.Math.Between(0, activeCount - 1)];
    const sx = this.ptRoot.x + Phaser.Math.Between(-35, 35);
    const sy = this.ptRoot.y + 18;
    const arc = this.add.circle(sx, sy, 4.5, 0x52dcff, 0.85).setDepth(7);

    this.orbs.push({
      gfx: arc,
      t: 0,
      duration: 0.9,
      sx,
      sy,
      cx: (sx + dst.x) * 0.5,
      cy: (sy + dst.y) * 0.5,
      ex: dst.x,
      ey: dst.y + 20,
      kind: 'h2o',
    });
  }

  private spawnStomataGas(kind: 'co2' | 'vapor'): void {
    if (this.orbs.length > 75) return;
    const isCo2 = kind === 'co2';
    const sx = isCo2 ? this.ptStomata.x + Phaser.Math.Between(-16, 16) : this.ptStomata.x;
    const sy = isCo2 ? this.ptStomata.y - 48 : this.ptStomata.y + 18;
    const ex = isCo2 ? this.ptCalvin.x + 28 : this.ptStomata.x + Phaser.Math.Between(-34, 34);
    const ey = isCo2 ? this.ptCalvin.y - 16 : this.ptStomata.y - 68;

    const isDrought = this.sim?.weather === 'drought';
    const color = isCo2 ? 0x99d6ff : isDrought ? 0xffb366 : 0x62e6ff;
    const arc = this.add.circle(sx, sy, isCo2 ? 4.5 : 3.8, color, 0.78).setDepth(8);

    this.orbs.push({
      gfx: arc,
      t: 0,
      duration: isCo2 ? 1.15 : 0.85,
      sx,
      sy,
      cx: (sx + ex) * 0.5 + (isCo2 ? 20 : 0),
      cy: (sy + ey) * 0.5,
      ex,
      ey,
      kind,
    });
  }

  private spawnBlossomBurst(): void {
    for (let i = 0; i < 16; i++) {
      const petal = this.add
        .circle(
          this.ptTree.x + Phaser.Math.Between(-40, 40),
          this.ptTree.y - Phaser.Math.Between(60, 130),
          Phaser.Math.FloatBetween(3, 6),
          i % 2 === 0 ? 0xffd25a : 0xff7e82,
          0.95
        )
        .setDepth(13);

      this.tweens.add({
        targets: petal,
        x: petal.x + Phaser.Math.Between(-70, 70),
        y: petal.y + Phaser.Math.Between(-55, 45),
        alpha: 0,
        scale: 0.2,
        duration: 1200,
        ease: 'Quad.easeOut',
        onComplete: () => petal.destroy(),
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    if (!this.sim) return;

    // Advance simulation when playing
    if (this.sim.screen === 'playing' && !this.sim.paused) {
      this.sim.step(dt);
    }

    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Update Grana visibility/alpha based on unlocked stations
    for (let i = 0; i < 3; i++) {
      const unlocked = i < this.sim.activeGrana;
      this.granaSprites[i].setAlpha(unlocked ? 1.0 : 0.22);
      if (!unlocked) {
        this.granaSprites[i].setTint(0x1f5947);
      } else if (this.sim.photonCooldown > 0.9) {
        this.granaSprites[i].setTint(0xfff1a6);
      } else {
        this.granaSprites[i].clearTint();
      }
    }

    // 2. Sync Stomata Valve frame (0=closed, 1=half, 2=open)
    const stomaFrame =
      this.sim.stomata === 'closed' ? 0 : this.sim.stomata === 'half' ? 1 : 2;
    if (this.stomataSprite.frame.name !== String(stomaFrame)) {
      this.stomataSprite.setFrame(stomaFrame);
    }

    // 3. Spin Calvin Cycle wheel proportional to glucose synthesis rate
    const spinSpeed = 0.25 + this.sim.glucoseRate * 0.42;
    this.calvinWheel.rotation += spinSpeed * dt;
    if (this.calvinPulse > 0) {
      this.calvinPulse = Math.max(0, this.calvinPulse - dt * 2.5);
      this.calvinWheel.setTint(
        Phaser.Display.Color.Interpolate.ColorWithColor(
          Phaser.Display.Color.ValueToColor(0xffffff),
          Phaser.Display.Color.ValueToColor(0xffe785),
          100,
          Math.round(this.calvinPulse * 100)
        ).color
      );
    } else {
      this.calvinWheel.clearTint();
    }

    // 4. Draw Stroma Conduits (Root -> Grana -> Calvin -> Tree)
    this.conduitGfx.clear();
    this.conduitGfx.lineStyle(3, 0x45d4a8, 0.28);
    for (let i = 0; i < this.sim.activeGrana; i++) {
      this.conduitGfx.lineBetween(
        this.ptRoot.x,
        this.ptRoot.y,
        this.ptGrana[i].x,
        this.ptGrana[i].y + 30
      );
      this.conduitGfx.lineBetween(
        this.ptGrana[i].x + 25,
        this.ptGrana[i].y,
        this.ptCalvin.x - 45,
        this.ptCalvin.y
      );
    }
    this.conduitGfx.lineStyle(3, 0x80d2ff, this.sim.stomata === 'closed' ? 0.12 : 0.35);
    this.conduitGfx.lineBetween(
      this.ptStomata.x,
      this.ptStomata.y + 24,
      this.ptCalvin.x + 25,
      this.ptCalvin.y - 24
    );
    this.conduitGfx.lineStyle(3, 0xf7c948, 0.32);
    this.conduitGfx.lineBetween(
      this.ptCalvin.x + 50,
      this.ptCalvin.y,
      this.ptTree.x - 20,
      this.ptTree.y - 50
    );

    // 5. Draw Golden Photon Beams descending from top onto active Grana
    this.beamGfx.clear();
    const sunAlpha = Phaser.Math.Clamp(this.sim.sunlight * 0.32, 0.05, 0.38);
    const beamColor =
      this.sim.weather === 'drought'
        ? 0xffb347
        : this.sim.weather === 'clouds'
        ? 0x88c9b8
        : 0xffe478;
    const sunTilt = (this.sim.dayProgress - 0.45) * 140;

    for (let i = 0; i < this.sim.activeGrana; i++) {
      const gp = this.ptGrana[i];
      this.beamGfx.fillStyle(beamColor, sunAlpha);
      this.beamGfx.beginPath();
      this.beamGfx.moveTo(gp.x - 36 + sunTilt, 0);
      this.beamGfx.lineTo(gp.x + 36 + sunTilt, 0);
      this.beamGfx.lineTo(gp.x + 54, gp.y + 38);
      this.beamGfx.lineTo(gp.x - 54, gp.y + 38);
      this.beamGfx.closePath();
      this.beamGfx.fillPath();
    }

    // 6. Ambient & Gas Particle Emission
    this.ambientSpawnTimer += dt;
    if (this.ambientSpawnTimer >= 0.36) {
      this.ambientSpawnTimer = 0;
      if (this.sim.water > 5) {
        this.spawnWaterDroplet();
      }
      if (this.sim.stomata !== 'closed') {
        this.spawnStomataGas('co2');
        if (this.sim.stomata === 'open' || this.sim.weather === 'drought') {
          this.spawnStomataGas('vapor');
        }
      }
    }

    // 7. Move Drifting Stroma Motes
    for (const m of this.ambientMotes) {
      m.arc.x += m.speedX * dt;
      m.arc.y += m.speedY * dt;
      if (m.arc.x < -10) m.arc.x = w + 10;
      if (m.arc.x > w + 10) m.arc.x = -10;
      if (m.arc.y < -10) m.arc.y = h + 10;
      if (m.arc.y > h + 10) m.arc.y = -10;
    }

    // 8. Move Bezier Resource Orbs
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.t += dt / o.duration;
      if (o.t >= 1) {
        o.gfx.destroy();
        this.orbs.splice(i, 1);
        continue;
      }
      const inv = 1 - o.t;
      o.gfx.x = inv * inv * o.sx + 2 * inv * o.t * o.cx + o.t * o.t * o.ex;
      o.gfx.y = inv * inv * o.sy + 2 * inv * o.t * o.cy + o.t * o.t * o.ey;
      if (o.kind === 'o2' || o.kind === 'vapor') {
        o.gfx.setAlpha(inv * 0.85);
      }
    }

    // 9. Weather Visual Effects
    this.weatherGfx.clear();
    if (this.sim.weather === 'clouds') {
      this.weatherGfx.fillStyle(0x04191a, 0.28);
      this.weatherGfx.fillRect(0, 0, w, h);
    } else if (this.sim.weather === 'drought') {
      this.weatherGfx.fillStyle(0xff8c24, 0.14);
      this.weatherGfx.fillRect(0, 0, w, h);
    } else if (this.sim.weather === 'acid_rain' || this.sim.weather === 'pollen_storm') {
      this.hazardSpawnTimer += dt;
      if (this.hazardSpawnTimer >= 0.06 && this.hazardParticles.length < 48) {
        this.hazardSpawnTimer = 0;
        if (this.sim.weather === 'acid_rain') {
          const drop = this.add
            .rectangle(
              Phaser.Math.Between(0, w),
              -10,
              3,
              18,
              0xb7ff4a,
              0.82
            )
            .setDepth(12);
          this.hazardParticles.push({ gfx: drop, vx: -55, vy: 420, life: 1.8 });
        } else {
          const dust = this.add
            .circle(
              w + 10,
              Phaser.Math.Between(40, h - 80),
              Phaser.Math.FloatBetween(3, 6),
              0xf2be42,
              0.75
            )
            .setDepth(12);
          this.hazardParticles.push({
            gfx: dust,
            vx: Phaser.Math.Between(-240, -140),
            vy: Phaser.Math.Between(-30, 35),
            life: 3.0,
          });
        }
      }
    }

    for (let i = this.hazardParticles.length - 1; i >= 0; i--) {
      const p = this.hazardParticles[i];
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.gfx.y > h + 20 || p.gfx.x < -20) {
        p.gfx.destroy();
        this.hazardParticles.splice(i, 1);
      }
    }

    // 10. Radiant Shield Dome / Burst Wave
    this.shieldGfx.clear();
    if (this.shieldWaveAlpha > 0) {
      this.shieldWaveRadius += 780 * dt;
      this.shieldWaveAlpha = Math.max(0, this.shieldWaveAlpha - dt * 1.45);
      this.shieldGfx.lineStyle(8, 0xffe675, this.shieldWaveAlpha);
      this.shieldGfx.strokeCircle(this.ptCalvin.x, this.ptCalvin.y, this.shieldWaveRadius);
      this.shieldGfx.lineStyle(4, 0x5effb8, this.shieldWaveAlpha * 0.8);
      this.shieldGfx.strokeCircle(
        this.ptCalvin.x,
        this.ptCalvin.y,
        this.shieldWaveRadius * 0.78
      );
    }

    if (this.sim.shieldActiveTimer > 0) {
      const pulse = 0.16 + 0.08 * Math.sin(this.sim.elapsed * 8);
      this.shieldGfx.lineStyle(4, 0x7effc8, 0.55);
      this.shieldGfx.strokeRoundedRect(10, 10, w - 20, h - 20, 24);
      this.shieldGfx.fillStyle(0x52ffb8, pulse * 0.35);
      this.shieldGfx.fillRect(0, 0, w, 18);
    }
  }
}
