import Phaser from 'phaser';
import {
  PedigreeNode,
  PedigreeVariant,
  PlayerNodePin,
  TraitCase,
} from '../types';

export interface ManorSceneHooks {
  onReady: () => void;
  onSelectNode: (nodeId: string) => void;
  onReshuffleTick: (remainingRatio: number) => void;
  onAutoReshuffle: () => void;
}

interface NodeVisual {
  node: PedigreeNode;
  container: Phaser.GameObjects.Container;
  screenX: number;
  screenY: number;
  baseScale: number;
  frameSprite: Phaser.GameObjects.Image;
  portraitSprite: Phaser.GameObjects.Image;
  shadeGfx: Phaser.GameObjects.Graphics;
  veilSprite: Phaser.GameObjects.Image;
  targetRing: Phaser.GameObjects.Graphics;
  selectRing: Phaser.GameObjects.Graphics;
  tagBg: Phaser.GameObjects.Graphics;
  tagText: Phaser.GameObjects.Text;
  idBadgeText: Phaser.GameObjects.Text;
  targetBanner?: Phaser.GameObjects.Text;
}

interface DustMote {
  sprite: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  phase: number;
  baseAlpha: number;
}

export class ManorScene extends Phaser.Scene {
  private hooks!: ManorSceneHooks;

  private bgImage!: Phaser.GameObjects.Image;
  private threadsGfx!: Phaser.GameObjects.Graphics;
  private glowThreadsGfx!: Phaser.GameObjects.Graphics;
  private genLabels: Phaser.GameObjects.Text[] = [];
  private dustMotes: DustMote[] = [];

  private currentCase: TraitCase | null = null;
  private currentVariant: PedigreeVariant | null = null;
  private veiledSet = new Set<string>();
  private pins = new Map<string, PlayerNodePin>();
  private nodeVisuals = new Map<string, NodeVisual>();

  private selectedNodeId: string | null = null;
  private hoveredNodeId: string | null = null;

  private boardInsetTop = 52;
  private boardInsetRight = 312;
  private animTime = 0;
  private reshuffleTimer = 22;
  private reshuffleDuration = 22;
  private reshuffleActive = false;

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'ManorScene' });
  }

  public setHooks(hooks: ManorSceneHooks): void {
    this.hooks = hooks;
  }

  public preload(): void {
    this.load.image('parlor_board', 'assets/backgrounds/parlor_board.png');
    this.load.image('frame_female', 'assets/sprites/frame_female.png');
    this.load.image('frame_male', 'assets/sprites/frame_male.png');
    this.load.image('portrait_veiled', 'assets/sprites/portrait_veiled.png');
    this.load.image('wax_seal', 'assets/sprites/wax_seal.png');
    this.load.spritesheet('portraits_sheet', 'assets/sprites/portraits_sheet_4x2.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.nodeVisuals.clear();
    this.genLabels = [];
    this.dustMotes = [];
    this.animTime = 0;

    // 1. Parlor velvet background
    this.bgImage = this.add.image(0, 0, 'parlor_board').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Ambient warm candlelit dust motes
    for (let i = 0; i < 28; i++) {
      const mote = this.add
        .circle(
          Phaser.Math.Between(0, this.scale.width),
          Phaser.Math.Between(0, this.scale.height),
          Phaser.Math.FloatBetween(1.2, 2.8),
          0xf7d98c,
          Phaser.Math.FloatBetween(0.15, 0.42)
        )
        .setDepth(2);
      this.dustMotes.push({
        sprite: mote,
        vx: Phaser.Math.FloatBetween(-5, 5),
        vy: Phaser.Math.FloatBetween(-9, -2.5),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        baseAlpha: mote.alpha,
      });
    }

    // 3. Lineage thread graphics layers
    this.threadsGfx = this.add.graphics().setDepth(5);
    this.glowThreadsGfx = this.add.graphics().setDepth(6);

    // 4. Generation Roman numeral labels (I, II, III, IV)
    const romans = ['I', 'II', 'III', 'IV'];
    for (let i = 0; i < 4; i++) {
      const txt = this.add
        .text(24, 0, romans[i], {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#d9b15e',
          stroke: '#111c16',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(7);
      this.genLabels.push(txt);
    }

    // Responsive resize listener
    this.resizeHandler = () => {
      this.layoutBoard();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.layoutBoard();
    this.hooks?.onReady();
  }

  public setBoardInsets(top: number, right: number): void {
    this.boardInsetTop = top;
    this.boardInsetRight = right;
    this.layoutBoard();
  }

  public setReshuffleActive(active: boolean, resetTimer = false): void {
    this.reshuffleActive = active;
    if (resetTimer) {
      this.reshuffleTimer = this.reshuffleDuration;
    }
  }

  public getReshuffleCountdown(): number {
    return this.reshuffleTimer;
  }

  public getReshuffleDuration(): number {
    return this.reshuffleDuration;
  }

  public loadVariant(
    traitCase: TraitCase,
    variant: PedigreeVariant,
    pins: Map<string, PlayerNodePin>,
    selectedNodeId: string | null,
    animateMutation = false
  ): void {
    this.currentCase = traitCase;
    this.currentVariant = variant;
    this.pins = pins;
    this.selectedNodeId = selectedNodeId;
    this.veiledSet.clear();
    this.reshuffleTimer = this.reshuffleDuration;

    for (const n of variant.nodes) {
      if (n.startsVeiled) {
        this.veiledSet.add(n.id);
      }
    }

    this.rebuildPortraitNodes(animateMutation);
    this.layoutBoard();
  }

  public setSelectedNode(nodeId: string | null): void {
    this.selectedNodeId = nodeId;
    this.refreshNodeVisualStates();
    this.drawLineageThreads();
  }

  public isNodeVeiled(nodeId: string): boolean {
    const pin = this.pins.get(nodeId);
    if (pin?.manuallyUnveiled) return false;
    return this.veiledSet.has(nodeId);
  }

  public unveilNode(nodeId: string): void {
    const pin = this.pins.get(nodeId) ?? {
      genotypeTag: null,
      markedCarrier: false,
      manuallyUnveiled: false,
    };
    pin.manuallyUnveiled = true;
    this.pins.set(nodeId, pin);
    this.veiledSet.delete(nodeId);
    this.refreshNodeVisualStates();

    const vis = this.nodeVisuals.get(nodeId);
    if (vis) {
      this.spawnGoldenSpark(vis.screenX, vis.screenY, 12);
    }
  }

  public refreshPins(pins: Map<string, PlayerNodePin>, burstNodeId?: string): void {
    this.pins = pins;
    this.refreshNodeVisualStates();
    if (burstNodeId) {
      const vis = this.nodeVisuals.get(burstNodeId);
      if (vis) {
        this.spawnGoldenSpark(vis.screenX, vis.screenY + 26, 8);
      }
    }
  }

  /** Periodically reshuffles which eligible hidden nodes are veiled */
  public performClueReshuffle(): void {
    if (!this.currentVariant) return;
    const eligible = this.currentVariant.nodes.filter(
      (n) => n.canBeVeiled && !n.isTarget && !this.pins.get(n.id)?.manuallyUnveiled
    );
    if (eligible.length < 2) {
      this.reshuffleTimer = this.reshuffleDuration;
      return;
    }

    // Rotate veil to a different subset of 1-2 eligible nodes
    const previouslyVeiled = new Set(this.veiledSet);
    this.veiledSet.clear();

    const unpreviously = eligible.filter((n) => !previouslyVeiled.has(n.id));
    const pickPool = unpreviously.length > 0 ? unpreviously : eligible;
    const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
    this.veiledSet.add(chosen.id);

    // Optionally veil a second distinct eligible node if 3+ exist
    if (eligible.length >= 3) {
      const others = eligible.filter((n) => n.id !== chosen.id);
      const second = others[Math.floor(Math.random() * others.length)];
      this.veiledSet.add(second.id);
    }

    this.reshuffleTimer = this.reshuffleDuration;
    this.refreshNodeVisualStates();

    // Subtle golden shimmer on changed nodes
    for (const n of eligible) {
      const vis = this.nodeVisuals.get(n.id);
      if (vis) {
        this.spawnGoldenSpark(vis.screenX, vis.screenY, 7);
      }
    }
  }

  public playSolvedCelebration(): void {
    if (!this.currentVariant) return;
    const targetVis = this.nodeVisuals.get(this.currentVariant.targetNodeId);
    if (targetVis) {
      this.spawnGoldenSpark(targetVis.screenX, targetVis.screenY, 28);
    }
    for (const vis of this.nodeVisuals.values()) {
      this.tweens.add({
        targets: vis.container,
        scaleX: vis.baseScale * 1.07,
        scaleY: vis.baseScale * 1.07,
        duration: 240,
        yoyo: true,
        ease: 'Sine.easeInOut',
      });
    }
  }

  public playMutationPulse(): void {
    this.cameras.main.flash(320, 145, 42, 46, false);
    this.cameras.main.shake(220, 0.004);
  }

  public stepSimulation(dtSeconds: number): void {
    this.animTime += dtSeconds;

    // Drift dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.sprite.x += m.vx * dtSeconds;
      m.sprite.y += m.vy * dtSeconds;
      m.sprite.alpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(this.animTime * 1.8 + m.phase));
      if (m.sprite.y < -8) {
        m.sprite.y = h + 8;
        m.sprite.x = Phaser.Math.Between(0, Math.max(10, w));
      }
      if (m.sprite.x < -8) m.sprite.x = w + 8;
      if (m.sprite.x > w + 8) m.sprite.x = -8;
    }

    // Pulse target ring & veiled shroud
    const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.4);
    for (const vis of this.nodeVisuals.values()) {
      if (vis.node.isTarget) {
        vis.targetRing.setAlpha(0.55 + 0.45 * pulse);
      }
      if (vis.veilSprite.visible) {
        vis.veilSprite.setScale(0.95 + 0.025 * Math.sin(this.animTime * 2.2));
      }
    }

    // Redraw glowing threads for subtle travelling golden shimmer
    if (this.currentVariant) {
      this.drawLineageThreads();
    }

    // Periodic clue reshuffle countdown
    if (this.reshuffleActive) {
      this.reshuffleTimer -= dtSeconds;
      if (this.reshuffleTimer <= 0) {
        this.performClueReshuffle();
        this.hooks?.onAutoReshuffle();
      }
      this.hooks?.onReshuffleTick(Math.max(0, this.reshuffleTimer / this.reshuffleDuration));
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private rebuildPortraitNodes(animateMutation: boolean): void {
    for (const vis of this.nodeVisuals.values()) {
      vis.container.destroy(true);
    }
    this.nodeVisuals.clear();

    if (!this.currentVariant) return;

    for (const node of this.currentVariant.nodes) {
      const container = this.add.container(0, 0).setDepth(10);

      // 1. Selection & Target halo rings behind frame
      const targetRing = this.add.graphics();
      const selectRing = this.add.graphics();

      // 2. Ornate Victorian frame (circle = female, square = male)
      const frameKey = node.sex === 'female' ? 'frame_female' : 'frame_male';
      const frameSprite = this.add.image(0, 0, frameKey).setOrigin(0.5, 0.5);

      // 3. Phenotype shading fill inside the parchment window
      const shadeGfx = this.add.graphics();

      // 4. Cameo bust portrait inside the frame
      // In portraits_sheet_4x2 (512x512 cells), the bust is bottom-center anchored (y0~254..508)
      const portraitSprite = this.add
        .image(0, 8, 'portraits_sheet', node.portraitFrame)
        .setOrigin(0.5, 0.78)
        .setScale(0.39);

      // 5. Veiled velvet mystery shroud
      const veilSprite = this.add.image(0, 4, 'portrait_veiled').setOrigin(0.5, 0.5).setScale(0.95);

      // 6. ID badge at top-left of frame
      const idBadgeText = this.add
        .text(0, -112, node.id, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#f4e7c8',
          backgroundColor: '#192920',
          padding: { x: 8, y: 2 },
        })
        .setOrigin(0.5, 0.5);

      // 7. Crisp parchment genotype tag pinned below the frame
      const tagBg = this.add.graphics();
      const tagText = this.add
        .text(0, 128, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '26px',
          fontStyle: 'bold',
          color: '#231811',
        })
        .setOrigin(0.5, 0.5);

      const children: Phaser.GameObjects.GameObject[] = [
        targetRing,
        selectRing,
        frameSprite,
        shadeGfx,
        portraitSprite,
        veilSprite,
        idBadgeText,
        tagBg,
        tagText,
      ];

      let targetBanner: Phaser.GameObjects.Text | undefined;
      if (node.isTarget) {
        targetBanner = this.add
          .text(0, -144, '★ TARGET ★', {
            fontFamily: 'Spectral, Georgia, serif',
            fontSize: '22px',
            fontStyle: 'bold',
            color: '#fff4d2',
            backgroundColor: '#8f2229',
            padding: { x: 10, y: 2 },
          })
          .setOrigin(0.5, 0.5);
        children.push(targetBanner);
      }

      container.add(children);

      // Interactive hit area (generous for touch & mouse)
      const hitRect = new Phaser.Geom.Rectangle(-120, -120, 240, 250);
      container.setInteractive(hitRect, Phaser.Geom.Rectangle.Contains);
      if (container.input) {
        container.input.cursor = 'pointer';
      }

      container.on('pointerover', () => {
        this.hoveredNodeId = node.id;
        this.drawLineageThreads();
      });
      container.on('pointerout', () => {
        if (this.hoveredNodeId === node.id) {
          this.hoveredNodeId = null;
          this.drawLineageThreads();
        }
      });
      container.on('pointerdown', () => {
        this.hooks?.onSelectNode(node.id);
      });

      const vis: NodeVisual = {
        node,
        container,
        screenX: 0,
        screenY: 0,
        baseScale: 0.4,
        frameSprite,
        portraitSprite,
        shadeGfx,
        veilSprite,
        targetRing,
        selectRing,
        tagBg,
        tagText,
        idBadgeText,
        targetBanner,
      };
      this.nodeVisuals.set(node.id, vis);

      if (animateMutation) {
        container.setAlpha(0);
        this.tweens.add({
          targets: container,
          alpha: 1,
          duration: 380,
          delay: node.generation * 65,
          ease: 'Quad.easeOut',
        });
      }
    }

    this.refreshNodeVisualStates();
  }

  private refreshNodeVisualStates(): void {
    for (const vis of this.nodeVisuals.values()) {
      const { node, shadeGfx, portraitSprite, veilSprite, targetRing, selectRing, tagBg, tagText } =
        vis;
      const veiled = this.isNodeVeiled(node.id);
      const pin = this.pins.get(node.id);
      const isTargetHidden = Boolean(node.isTarget && node.hideTargetPhenotype);

      // Veiled shroud visibility
      veilSprite.setVisible(veiled || isTargetHidden);
      portraitSprite.setVisible(!veiled && !isTargetHidden);

      // Phenotype shading inside frame (classic Pedigree shaded vs unshaded + carrier half-shade)
      shadeGfx.clear();
      if (!veiled && !isTargetHidden) {
        if (node.affected) {
          // Rich crimson-burgundy pedigree shading
          shadeGfx.fillStyle(0x7c1c24, 0.86);
          if (node.sex === 'female') {
            shadeGfx.fillCircle(0, 5, 73);
          } else {
            shadeGfx.fillRect(-74, -69, 148, 148);
          }
          portraitSprite.setTint(0xffd5d8);
          portraitSprite.setAlpha(0.92);
        } else if (pin?.markedCarrier) {
          // Classic half-shaded carrier indicator
          shadeGfx.fillStyle(0x8c242c, 0.62);
          if (node.sex === 'female') {
            shadeGfx.slice(0, 5, 73, Phaser.Math.DegToRad(90), Phaser.Math.DegToRad(270), false);
            shadeGfx.fillPath();
          } else {
            shadeGfx.fillRect(-74, -69, 74, 148);
          }
          portraitSprite.clearTint();
          portraitSprite.setAlpha(0.96);
        } else {
          portraitSprite.clearTint();
          portraitSprite.setAlpha(0.96);
        }
      }

      // Target golden halo
      targetRing.clear();
      if (node.isTarget) {
        targetRing.lineStyle(10, 0xf6cf74, 0.95);
        if (node.sex === 'female') {
          targetRing.strokeCircle(0, 4, 126);
        } else {
          targetRing.strokeRoundedRect(-124, -118, 248, 244, 14);
        }
      }

      // Selected highlight ring
      selectRing.clear();
      if (this.selectedNodeId === node.id) {
        selectRing.lineStyle(8, 0xfff0be, 1);
        if (node.sex === 'female') {
          selectRing.strokeCircle(0, 4, 136);
        } else {
          selectRing.strokeRoundedRect(-132, -126, 264, 260, 16);
        }
      }

      // Crisp pinned parchment genotype tag below portrait
      tagBg.clear();
      const labelStr = pin?.genotypeTag
        ? pin.genotypeTag
        : pin?.markedCarrier
          ? 'Carrier'
          : '';
      if (labelStr) {
        tagText.setText(labelStr).setVisible(true);
        const padW = Math.max(88, tagText.width + 26);
        const padH = 38;
        tagBg.fillStyle(0xf5e9cd, 0.98);
        tagBg.fillRoundedRect(-padW / 2, 128 - padH / 2, padW, padH, 6);
        tagBg.lineStyle(3, 0x9b7433, 1);
        tagBg.strokeRoundedRect(-padW / 2, 128 - padH / 2, padW, padH, 6);
        // Little brass pin dot at top center of parchment tag
        tagBg.fillStyle(0xd9ae52, 1);
        tagBg.fillCircle(0, 128 - padH / 2 + 2, 5);
      } else {
        tagText.setVisible(false);
      }
    }
  }

  private layoutBoard(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w <= 0 || h <= 0) return;

    // Cover-scale the parlor backdrop
    if (this.bgImage && this.bgImage.texture.key === 'parlor_board') {
      const texW = this.bgImage.width || 2048;
      const texH = this.bgImage.height || 1024;
      const scale = Math.max(w / texW, h / texH);
      this.bgImage.setPosition(w / 2, h / 2).setScale(scale);
    }

    // Usable playfield box (clear of top HUD, right Dossier, and bottom legend)
    const padLeft = Math.max(46, w * 0.045);
    const padRight = this.boardInsetRight + 24;
    const padTop = this.boardInsetTop + 30;
    const padBottom = 46;

    const boardW = Math.max(240, w - padLeft - padRight);
    const boardH = Math.max(220, h - padTop - padBottom);

    const rowY = [
      padTop + boardH * 0.11,
      padTop + boardH * 0.37,
      padTop + boardH * 0.63,
      padTop + boardH * 0.89,
    ];

    // Position Roman numeral generation labels
    const labelX = Math.max(20, padLeft * 0.52);
    for (let i = 0; i < this.genLabels.length; i++) {
      this.genLabels[i].setPosition(labelX, rowY[i]);
      this.genLabels[i].setFontSize(h < 460 ? '15px' : '20px');
    }

    // Compute uniform portrait scale from available cell spacing
    const rowSpacing = boardH * 0.255;
    const colSpacing = boardW * 0.21;
    const targetSize = Math.min(rowSpacing * 0.74, colSpacing * 0.76, 108);
    const baseScale = Math.max(0.22, Math.min(0.44, targetSize / 256));

    for (const vis of this.nodeVisuals.values()) {
      const gx = padLeft + vis.node.xNorm * boardW;
      const gy = rowY[vis.node.generation - 1];
      vis.screenX = gx;
      vis.screenY = gy;
      vis.baseScale = baseScale;
      vis.container.setPosition(gx, gy).setScale(baseScale);
    }

    this.drawLineageThreads();
  }

  private drawLineageThreads(): void {
    this.threadsGfx.clear();
    this.glowThreadsGfx.clear();

    if (!this.currentVariant) return;

    const activeId = this.hoveredNodeId ?? this.selectedNodeId;
    const pulseAlpha = 0.55 + 0.35 * Math.sin(this.animTime * 4.2);

    for (const m of this.currentVariant.marriages) {
      const a = this.nodeVisuals.get(m.partnerA);
      const b = this.nodeVisuals.get(m.partnerB);
      if (!a || !b) continue;

      const isHighlighted =
        activeId !== null &&
        (activeId === m.partnerA || activeId === m.partnerB || m.children.includes(activeId));

      const midX = (a.screenX + b.screenX) / 2;
      const midY = (a.screenY + b.screenY) / 2;

      // Base golden marriage thread
      this.threadsGfx.lineStyle(3, 0xc79c47, 0.85);
      this.threadsGfx.lineBetween(a.screenX, a.screenY, b.screenX, b.screenY);

      if (isHighlighted) {
        this.glowThreadsGfx.lineStyle(8, 0xf7d680, 0.35 * pulseAlpha);
        this.glowThreadsGfx.lineBetween(a.screenX, a.screenY, b.screenX, b.screenY);
        this.glowThreadsGfx.lineStyle(3.5, 0xfff0be, 0.95);
        this.glowThreadsGfx.lineBetween(a.screenX, a.screenY, b.screenX, b.screenY);
      }

      // Descent lines to children
      const childVis = m.children
        .map((cid) => this.nodeVisuals.get(cid))
        .filter((v): v is NodeVisual => Boolean(v));

      if (childVis.length === 0) continue;

      const childY = childVis[0].screenY;
      const barY = midY + (childY - midY) * 0.52;

      const minChildX = Math.min(...childVis.map((c) => c.screenX), midX);
      const maxChildX = Math.max(...childVis.map((c) => c.screenX), midX);

      // Vertical drop from marriage midpoint to sibling bar
      this.threadsGfx.lineStyle(2.5, 0xc79c47, 0.82);
      this.threadsGfx.lineBetween(midX, midY, midX, barY);
      // Horizontal sibling bar
      this.threadsGfx.lineBetween(minChildX, barY, maxChildX, barY);

      if (isHighlighted) {
        this.glowThreadsGfx.lineStyle(7, 0xf7d680, 0.32 * pulseAlpha);
        this.glowThreadsGfx.lineBetween(midX, midY, midX, barY);
        this.glowThreadsGfx.lineBetween(minChildX, barY, maxChildX, barY);
        this.glowThreadsGfx.lineStyle(3, 0xfff0be, 0.92);
        this.glowThreadsGfx.lineBetween(midX, midY, midX, barY);
        this.glowThreadsGfx.lineBetween(minChildX, barY, maxChildX, barY);
      }

      // Vertical drops to each child
      for (const c of childVis) {
        this.threadsGfx.lineStyle(2.5, 0xc79c47, 0.82);
        this.threadsGfx.lineBetween(c.screenX, barY, c.screenX, c.screenY);

        if (isHighlighted) {
          this.glowThreadsGfx.lineStyle(7, 0xf7d680, 0.32 * pulseAlpha);
          this.glowThreadsGfx.lineBetween(c.screenX, barY, c.screenX, c.screenY);
          this.glowThreadsGfx.lineStyle(3, 0xfff0be, 0.92);
          this.glowThreadsGfx.lineBetween(c.screenX, barY, c.screenX, c.screenY);
        }
      }

      // Small golden junction knot at marriage midpoint
      this.threadsGfx.fillStyle(isHighlighted ? 0xfff0be : 0xe0b55b, 1);
      this.threadsGfx.fillCircle(midX, midY, isHighlighted ? 5.5 : 4);
    }
  }

  private spawnGoldenSpark(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.25, 0.25);
      const dist = Phaser.Math.FloatBetween(24, 66);
      const spark = this.add
        .circle(x, y, Phaser.Math.FloatBetween(2.2, 4.2), 0xf9de92, 0.95)
        .setDepth(20);
      this.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(360, 620),
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }
  }
}
