import Phaser from 'phaser';
import { HABITAT_INFO, SPECIES_DB } from '../data/ecology';
import { EcoSimulation, GRID_COLS, GRID_ROWS } from '../simulation';
import { ActiveLink, EnvEventType, PlacementResult, PulseEvent, SpeciesId } from '../types';

interface CellVisual {
  row: number;
  col: number;
  x: number;
  y: number;
  container: Phaser.GameObjects.Container;
  plateGfx: Phaser.GameObjects.Graphics;
  ringGfx: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  sprite: Phaser.GameObjects.Image | null;
  hitZone: Phaser.GameObjects.Zone;
}

export class DioramaScene extends Phaser.Scene {
  private sim!: EcoSimulation;
  private onNodeClicked!: (row: number, col: number) => void;

  private bgImage!: Phaser.GameObjects.Image;
  private ambientGfx!: Phaser.GameObjects.Graphics;
  private linkGfx!: Phaser.GameObjects.Graphics;
  private previewGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private cells: CellVisual[][] = [];

  private boardCenterX = 640;
  private boardCenterY = 360;
  private cellSize = 84;
  private cellGap = 10;

  private hoveredCell: { row: number; col: number } | null = null;
  private elapsedSec = 0;
  private weatherDrops: Array<{ x: number; y: number; speed: number; size: number }> = [];
  private motes: Array<{ x: number; y: number; phase: number; speed: number; radius: number }> = [];

  constructor() {
    super({ key: 'DioramaScene' });
  }

  public bindController(
    sim: EcoSimulation,
    onNodeClicked: (row: number, col: number) => void
  ): void {
    this.sim = sim;
    this.onNodeClicked = onNodeClicked;
  }

  public preload(): void {
    this.load.image('diorama_bg', 'assets/backgrounds/diorama_bg.png');
    const speciesIds = Object.keys(SPECIES_DB) as SpeciesId[];
    for (const id of speciesIds) {
      const key = SPECIES_DB[id].spriteKey;
      this.load.image(key, `assets/sprites/${key}.png`);
    }
  }

  public create(): void {
    this.hoveredCell = null;
    this.elapsedSec = 0;
    this.cells = [];

    // Full-bleed tropical diorama backdrop
    this.bgImage = this.add.image(0, 0, 'diorama_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle animated water caustic shimmer & drifting sun motes
    this.ambientGfx = this.add.graphics().setDepth(2);

    // Initialize ambient sun motes & rain particles
    this.motes = [];
    for (let i = 0; i < 24; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02,
        radius: 2 + Math.random() * 3,
      });
    }
    this.weatherDrops = [];
    for (let i = 0; i < 42; i++) {
      this.weatherDrops.push({
        x: Math.random(),
        y: Math.random(),
        speed: 0.45 + Math.random() * 0.45,
        size: 10 + Math.random() * 14,
      });
    }

    // Create 5x5 interactive habitat node grid
    for (let r = 0; r < GRID_ROWS; r++) {
      const rowArr: CellVisual[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        const container = this.add.container(0, 0).setDepth(10);
        const plateGfx = this.add.graphics();
        const ringGfx = this.add.graphics();
        const labelText = this.add
          .text(0, 26, '', {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '11px',
            color: '#fff7e6',
            stroke: '#0b2226',
            strokeThickness: 3,
            align: 'center',
          })
          .setOrigin(0.5, 0.5);

        const hitZone = this.add
          .zone(0, 0, 80, 80)
          .setInteractive({ useHandCursor: true });

        hitZone.on('pointerover', () => {
          this.hoveredCell = { row: r, col: c };
        });
        hitZone.on('pointerout', () => {
          if (this.hoveredCell?.row === r && this.hoveredCell?.col === c) {
            this.hoveredCell = null;
          }
        });
        hitZone.on('pointerdown', () => {
          this.hoveredCell = { row: r, col: c };
          if (this.onNodeClicked) {
            this.onNodeClicked(r, c);
          }
        });

        container.add([plateGfx, ringGfx, labelText, hitZone]);

        rowArr.push({
          row: r,
          col: c,
          x: 0,
          y: 0,
          container,
          plateGfx,
          ringGfx,
          labelText,
          sprite: null,
          hitZone,
        });
      }
      this.cells.push(rowArr);
    }

    // Link tethers & preview layers above cell plates, below floating pulses
    this.linkGfx = this.add.graphics().setDepth(20);
    this.previewGfx = this.add.graphics().setDepth(22);
    this.weatherGfx = this.add.graphics().setDepth(30);

    // Responsive layout
    this.layoutBoard(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.syncBoard();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutBoard(gameSize.width, gameSize.height);
    this.syncBoard();
  }

  public layoutBoard(width: number, height: number): void {
    if (!this.bgImage || width <= 0 || height <= 0) return;

    // Cover full viewport cleanly with diorama_bg
    const tex = this.textures.get('diorama_bg').getSourceImage();
    const imgW = tex ? tex.width : 2048;
    const imgH = tex ? tex.height : 1024;
    const coverScale = Math.max(width / imgW, height / imgH);
    this.bgImage.setPosition(width / 2, height / 2).setScale(coverScale);

    // Reserve safe vertical zones for top HUD and bottom Legend + Draft Dock
    const isShortLandscape = height <= 460;
    const topSafe = isShortLandscape ? 54 : 82;
    const bottomSafe = isShortLandscape ? 118 : 222;
    const sideSafe = Math.max(20, width * 0.04);

    const availW = Math.max(220, width - sideSafe * 2);
    const availH = Math.max(180, height - topSafe - bottomSafe);

    this.cellGap = isShortLandscape ? 6 : 10;
    const maxCellW = (availW - this.cellGap * (GRID_COLS - 1)) / GRID_COLS;
    const maxCellH = (availH - this.cellGap * (GRID_ROWS - 1)) / GRID_ROWS;
    this.cellSize = Math.max(40, Math.min(96, Math.floor(Math.min(maxCellW, maxCellH))));

    const totalW = this.cellSize * GRID_COLS + this.cellGap * (GRID_COLS - 1);
    const totalH = this.cellSize * GRID_ROWS + this.cellGap * (GRID_ROWS - 1);

    this.boardCenterX = width / 2;
    this.boardCenterY = topSafe + availH / 2;

    const startX = this.boardCenterX - totalW / 2 + this.cellSize / 2;
    const startY = this.boardCenterY - totalH / 2 + this.cellSize / 2;

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.cells[r]?.[c];
        if (!cell) continue;
        cell.x = startX + c * (this.cellSize + this.cellGap);
        cell.y = startY + r * (this.cellSize + this.cellGap);
        cell.container.setPosition(cell.x, cell.y);
        cell.hitZone.setSize(this.cellSize, this.cellSize);
        const fontSize = this.cellSize < 58 ? '9px' : '11px';
        cell.labelText.setFontSize(fontSize);
        cell.labelText.setPosition(0, this.cellSize * 0.37);
      }
    }
  }

  public syncBoard(): void {
    if (!this.sim || this.cells.length === 0) return;

    const selectedDraft = this.sim.getSelectedDraft();
    const playing = this.sim.screen === 'playing';

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const node = this.sim.grid[r][c];
        const cell = this.cells[r][c];
        const hab = HABITAT_INFO[node.habitat];
        const isValidTarget =
          playing && selectedDraft !== null && this.sim.canPlace(selectedDraft.speciesId, r, c);

        // Draw habitat medallion plate
        cell.plateGfx.clear();
        const half = this.cellSize * 0.48;
        const radius = Math.max(8, this.cellSize * 0.18);

        // Soft drop shadow
        cell.plateGfx.fillStyle(0x06191d, 0.42);
        cell.plateGfx.fillRoundedRect(-half, -half + 3, half * 2, half * 2, radius);

        // Biome-tinted glass/stone medallion
        const fillAlpha = node.speciesId ? 0.82 : isValidTarget ? 0.72 : 0.56;
        cell.plateGfx.fillStyle(hab.fillColor, fillAlpha);
        cell.plateGfx.fillRoundedRect(-half, -half, half * 2, half * 2, radius);

        // Border highlight
        const borderColor = node.bleachingStress
          ? 0xfb923c
          : isValidTarget
            ? 0xffd166
            : hab.borderColor;
        const borderW = isValidTarget ? 3 : 2;
        cell.plateGfx.lineStyle(borderW, borderColor, isValidTarget ? 0.98 : 0.72);
        cell.plateGfx.strokeRoundedRect(-half, -half, half * 2, half * 2, radius);

        // Habitat label (visible on empty nodes)
        if (!node.speciesId) {
          cell.labelText.setText(hab.label).setVisible(true);
        } else {
          cell.labelText.setVisible(false);
        }

        // Sync species sprite
        if (node.speciesId) {
          const def = SPECIES_DB[node.speciesId];
          if (!cell.sprite) {
            cell.sprite = this.add.image(0, -2, def.spriteKey).setOrigin(0.5, 0.5);
            cell.container.addAt(cell.sprite, 2);
          } else if (cell.sprite.texture.key !== def.spriteKey) {
            cell.sprite.setTexture(def.spriteKey);
          }
          const targetSpritePx = this.cellSize * 0.72;
          const baseScale = targetSpritePx / 256;
          cell.sprite.setScale(baseScale).setVisible(true);
          cell.sprite.setData('baseScale', baseScale);
        } else if (cell.sprite) {
          cell.sprite.setVisible(false);
        }

        // Vitality ring
        this.drawVitalityRing(cell, node.speciesId, node.vitality, node.maxVitality);
      }
    }
  }

  private drawVitalityRing(
    cell: CellVisual,
    speciesId: SpeciesId | null,
    vitality: number,
    maxVitality: number
  ): void {
    cell.ringGfx.clear();
    if (!speciesId) return;

    const r = this.cellSize * 0.4;
    const pct = Math.max(0, Math.min(1, vitality / Math.max(1, maxVitality)));
    const strokeW = Math.max(3, this.cellSize * 0.06);

    // Track ring
    cell.ringGfx.lineStyle(strokeW, 0x091d21, 0.65);
    cell.ringGfx.beginPath();
    cell.ringGfx.arc(0, -1, r, 0, Math.PI * 2);
    cell.ringGfx.strokePath();

    // Color by vitality or invasive status
    let color = 0x4ade80;
    if (speciesId === 'invasive') {
      color = 0xef4444;
    } else if (pct < 0.35) {
      color = 0xf43f5e;
    } else if (pct < 0.65) {
      color = 0xfbbf24;
    }

    cell.ringGfx.lineStyle(strokeW, color, 0.95);
    cell.ringGfx.beginPath();
    cell.ringGfx.arc(0, -1, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct, false);
    cell.ringGfx.strokePath();
  }

  public playPlacementEffects(row: number, col: number, result: PlacementResult): void {
    const cell = this.cells[row]?.[col];
    if (cell && cell.sprite) {
      const baseScale = (cell.sprite.getData('baseScale') as number) || 0.25;
      cell.sprite.setScale(baseScale * 0.35);
      this.tweens.add({
        targets: cell.sprite,
        scale: baseScale,
        duration: 240,
        ease: 'Back.easeOut',
      });
    }

    // Floating + / 0 / - vitality pulses
    for (let i = 0; i < result.pulses.length; i++) {
      this.spawnPulse(result.pulses[i], i * 45);
    }

    // Camera shake on habitat collapse
    if (result.collapses.length > 0) {
      this.cameras.main.shake(260, 0.008);
    }

    this.syncBoard();
  }

  public spawnPulse(pulse: PulseEvent, delayMs = 0): void {
    const cell = this.cells[pulse.row]?.[pulse.col];
    if (!cell) return;

    const label = pulse.subText ? `${pulse.text} ${pulse.subText}` : pulse.text;
    const textObj = this.add
      .text(cell.x, cell.y - this.cellSize * 0.15, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: this.cellSize < 60 ? '14px' : '18px',
        color: pulse.color,
        stroke: '#0a1f22',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(40)
      .setAlpha(0);

    this.tweens.add({
      targets: textObj,
      y: cell.y - this.cellSize * 0.78,
      alpha: { from: 1, to: 0 },
      scale: { from: 0.85, to: 1.15 },
      delay: delayMs,
      duration: 980,
      ease: 'Cubic.easeOut',
      onComplete: () => textObj.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.elapsedSec += dt;

    this.renderAmbient(dt);
    this.renderSpritesIdle();
    this.renderLinks();
    this.renderHoverPreview();
    this.renderWeather(dt);
  }

  private renderAmbient(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.ambientGfx.clear();

    // Gentle sunlit water ripples & canopy light motes
    for (const m of this.motes) {
      m.y -= m.speed * dt;
      if (m.y < -0.05) {
        m.y = 1.05;
        m.x = Math.random();
      }
      const px = m.x * w + Math.sin(this.elapsedSec * 1.4 + m.phase) * 14;
      const py = m.y * h;
      const alpha = 0.14 + 0.12 * Math.sin(this.elapsedSec * 2.1 + m.phase);
      const color = m.x < 0.5 ? 0x9bf6ff : 0xfef08a;
      this.ambientGfx.fillStyle(color, alpha);
      this.ambientGfx.fillCircle(px, py, m.radius);
    }
  }

  private renderSpritesIdle(): void {
    if (!this.sim) return;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.cells[r]?.[c];
        if (!cell || !cell.sprite || !cell.sprite.visible) continue;
        const phase = r * 1.1 + c * 0.8;
        cell.sprite.y = -2 + Math.sin(this.elapsedSec * 2.6 + phase) * 2.2;
      }
    }
  }

  private renderLinks(): void {
    this.linkGfx.clear();
    if (!this.sim) return;
    for (const link of this.sim.activeLinks) {
      this.drawLinkTether(this.linkGfx, link, 0.85, false);
    }
  }

  private renderHoverPreview(): void {
    this.previewGfx.clear();
    if (!this.sim || this.sim.screen !== 'playing' || !this.hoveredCell) return;
    const slot = this.sim.getSelectedDraft();
    if (!slot) return;

    const { row, col } = this.hoveredCell;
    if (!this.sim.canPlace(slot.speciesId, row, col)) return;

    const cell = this.cells[row]?.[col];
    if (!cell) return;

    // Pulsing placement halo
    const pulse = 0.65 + 0.35 * Math.sin(this.elapsedSec * 6);
    const half = this.cellSize * 0.5;
    this.previewGfx.lineStyle(3.5, 0xffd166, pulse);
    this.previewGfx.strokeRoundedRect(
      cell.x - half,
      cell.y - half,
      half * 2,
      half * 2,
      Math.max(8, this.cellSize * 0.18)
    );

    const previewLinks = this.sim.previewPlacement(slot.speciesId, row, col);
    for (const link of previewLinks) {
      this.drawLinkTether(this.previewGfx, link, 0.95, true);
    }
  }

  private drawLinkTether(
    gfx: Phaser.GameObjects.Graphics,
    link: ActiveLink,
    alpha: number,
    isPreview: boolean
  ): void {
    const a = this.cells[link.r1]?.[link.c1];
    const b = this.cells[link.r2]?.[link.c2];
    if (!a || !b) return;

    let color = 0x4ade80;
    if (link.type === 'commensalism') color = 0x60a5fa;
    else if (link.type === 'parasitism') color = 0xf43f5e;
    else if (link.type === 'biocontrol') color = 0x2dd4bf;
    else if (link.type === 'competition') color = 0xfb923c;

    const pulse = 0.72 + 0.28 * Math.sin(this.elapsedSec * (isPreview ? 7 : 4));
    const width = isPreview ? 5 : 4;

    // Soft glow line
    gfx.lineStyle(width + 4, color, alpha * 0.28 * pulse);
    gfx.beginPath();
    gfx.moveTo(a.x, a.y);
    gfx.lineTo(b.x, b.y);
    gfx.strokePath();

    // Core tether line
    gfx.lineStyle(width, color, alpha * pulse);
    gfx.beginPath();
    gfx.moveTo(a.x, a.y);
    gfx.lineTo(b.x, b.y);
    gfx.strokePath();

    // Midpoint node dot
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    gfx.fillStyle(0x0b2226, 0.92);
    gfx.fillCircle(mx, my, isPreview ? 7 : 6);
    gfx.fillStyle(color, 1);
    gfx.fillCircle(mx, my, isPreview ? 4.5 : 3.5);
  }

  private renderWeather(dt: number): void {
    this.weatherGfx.clear();
    if (!this.sim) return;
    const ev: EnvEventType = this.sim.eventState.active;
    if (ev === 'none') return;

    const w = this.scale.width;
    const h = this.scale.height;

    if (ev === 'nutrient_bloom') {
      // Golden sunlit bloom sparkles
      for (const d of this.weatherDrops) {
        d.y -= d.speed * 0.14 * dt;
        if (d.y < 0) {
          d.y = 1;
          d.x = Math.random();
        }
        this.weatherGfx.fillStyle(0x86efac, 0.38);
        this.weatherGfx.fillCircle(d.x * w, d.y * h, 3.5);
      }
    } else if (ev === 'coral_bleaching') {
      // Warm coral heat shimmer over the left reef half
      const pulse = 0.1 + 0.05 * Math.sin(this.elapsedSec * 3.5);
      this.weatherGfx.fillStyle(0xf97316, pulse);
      this.weatherGfx.fillRect(0, 0, w * 0.55, h);
    } else if (ev === 'monsoon_flood') {
      // Diagonal monsoon rain streaks
      this.weatherGfx.lineStyle(2, 0xbae6fd, 0.42);
      for (const d of this.weatherDrops) {
        d.y += d.speed * dt;
        d.x -= d.speed * 0.25 * dt;
        if (d.y > 1) {
          d.y = 0;
          d.x = Math.random();
        }
        if (d.x < 0) d.x = 1;
        const px = d.x * w;
        const py = d.y * h;
        this.weatherGfx.beginPath();
        this.weatherGfx.moveTo(px, py);
        this.weatherGfx.lineTo(px - d.size * 0.35, py + d.size);
        this.weatherGfx.strokePath();
      }
    }
  }
}
