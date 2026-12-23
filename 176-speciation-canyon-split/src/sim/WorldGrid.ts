import type { BarrierType, BiomeType } from '../types';

export const WORLD_W = 1600;
export const WORLD_H = 900;
export const GRID_COLS = 64;
export const GRID_ROWS = 36;
export const CELL_W = WORLD_W / GRID_COLS; // 25
export const CELL_H = WORLD_H / GRID_ROWS; // 25

export interface GridCell {
  col: number;
  row: number;
  barrier: BarrierType;
  biome: BiomeType;
  regionId: number;     // connected component id (-1 for barrier)
  scarcity: number;     // 0..1 (higher = scarcer food)
  ashTimer: number;     // > 0 means smoldering volcanic ash
  floodPulse: number;   // > 0 means river currently surging
  elevation: number;    // 0..1 subtle natural topography for contour lines
}

export interface PredatorZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  angle: number;
  ttl: number;
}

export class WorldGrid {
  public cells: GridCell[] = [];
  public regionSizes: Map<number, number> = new Map();
  public regionCount = 1;
  public predators: PredatorZone[] = [];
  public dirty = true;
  private nextPredatorId = 1;

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.cells = [];
    this.predators = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        // Gentle deterministic valley topography (higher at outer rims, lush floor in center)
        const nx = (c / (GRID_COLS - 1)) * 2 - 1;
        const ny = (r / (GRID_ROWS - 1)) * 2 - 1;
        const ridge = Math.sin(c * 0.22) * Math.cos(r * 0.27) * 0.18;
        const rim = Math.min(1, Math.hypot(nx * 0.85, ny * 0.9) * 0.72);
        const elevation = Math.max(0, Math.min(1, 0.22 + rim * 0.55 + ridge));

        // Slight natural biome accents on far corners, mostly lush valley floor
        let biome: BiomeType = 'valley';
        if (c < 8 && r < 12) biome = 'alpine';
        else if (c > GRID_COLS - 9 && r > GRID_ROWS - 13) biome = 'arid';

        this.cells.push({
          col: c,
          row: r,
          barrier: 'none',
          biome,
          regionId: 0,
          scarcity: 0,
          ashTimer: 0,
          floodPulse: 0,
          elevation,
        });
      }
    }
    this.recomputeRegions();
    this.dirty = true;
  }

  public idx(col: number, row: number): number {
    return row * GRID_COLS + col;
  }

  public inBounds(col: number, row: number): boolean {
    return col >= 0 && col < GRID_COLS && row >= 0 && row < GRID_ROWS;
  }

  public getCell(col: number, row: number): GridCell | null {
    if (!this.inBounds(col, row)) return null;
    return this.cells[this.idx(col, row)];
  }

  public getCellAtWorld(x: number, y: number): GridCell | null {
    const col = Math.floor(x / CELL_W);
    const row = Math.floor(y / CELL_H);
    return this.getCell(col, row);
  }

  public isPassableWorld(x: number, y: number): boolean {
    if (x < 24 || x > WORLD_W - 24 || y < 24 || y > WORLD_H - 24) return false;
    const cell = this.getCellAtWorld(x, y);
    return !!cell && cell.barrier === 'none';
  }

  public paintBarrier(worldX: number, worldY: number, barrier: BarrierType, radiusCells = 1.6): boolean {
    const cx = worldX / CELL_W;
    const cy = worldY / CELL_H;
    const rCeil = Math.ceil(radiusCells);
    let changed = false;

    for (let r = Math.floor(cy) - rCeil; r <= Math.floor(cy) + rCeil; r++) {
      for (let c = Math.floor(cx) - rCeil; c <= Math.floor(cx) + rCeil; c++) {
        const cell = this.getCell(c, r);
        if (!cell) continue;
        const dist = Math.hypot(c + 0.5 - cx, r + 0.5 - cy);
        if (dist <= radiusCells) {
          if (cell.barrier !== barrier) {
            cell.barrier = barrier;
            if (barrier === 'canyon') cell.elevation = Math.min(1, cell.elevation + 0.35);
            changed = true;
          }
        }
      }
    }

    if (changed) {
      this.recomputeRegions();
      this.dirty = true;
    }
    return changed;
  }

  public paintBiome(worldX: number, worldY: number, biome: BiomeType, radiusCells = 4.2): boolean {
    const cx = worldX / CELL_W;
    const cy = worldY / CELL_H;
    const rCeil = Math.ceil(radiusCells);
    let changed = false;

    for (let r = Math.floor(cy) - rCeil; r <= Math.floor(cy) + rCeil; r++) {
      for (let c = Math.floor(cx) - rCeil; c <= Math.floor(cx) + rCeil; c++) {
        const cell = this.getCell(c, r);
        if (!cell) continue;
        const dist = Math.hypot(c + 0.5 - cx, r + 0.5 - cy);
        if (dist <= radiusCells) {
          if (cell.biome !== biome) {
            cell.biome = biome;
            changed = true;
          }
          if (biome === 'ash') {
            cell.ashTimer = 18;
          }
        }
      }
    }

    if (changed) this.dirty = true;
    return changed;
  }

  public paintScarcity(worldX: number, worldY: number, radiusCells = 4.2): boolean {
    const cx = worldX / CELL_W;
    const cy = worldY / CELL_H;
    const rCeil = Math.ceil(radiusCells);
    let changed = false;

    for (let r = Math.floor(cy) - rCeil; r <= Math.floor(cy) + rCeil; r++) {
      for (let c = Math.floor(cx) - rCeil; c <= Math.floor(cx) + rCeil; c++) {
        const cell = this.getCell(c, r);
        if (!cell) continue;
        const dist = Math.hypot(c + 0.5 - cx, r + 0.5 - cy);
        if (dist <= radiusCells) {
          const next = Math.min(1, cell.scarcity + 0.55);
          if (Math.abs(next - cell.scarcity) > 0.01) {
            cell.scarcity = next;
            changed = true;
          }
        }
      }
    }
    if (changed) this.dirty = true;
    return changed;
  }

  public addPredatorZone(x: number, y: number): PredatorZone {
    // Keep max 4 active hawks; replace oldest if needed
    if (this.predators.length >= 4) {
      this.predators.shift();
    }
    const zone: PredatorZone = {
      id: this.nextPredatorId++,
      x: Math.max(80, Math.min(WORLD_W - 80, x)),
      y: Math.max(80, Math.min(WORLD_H - 80, y)),
      radius: 145,
      angle: Math.random() * Math.PI * 2,
      ttl: 45,
    };
    this.predators.push(zone);
    return zone;
  }

  public clearAllBarriers(): boolean {
    let changed = false;
    for (const cell of this.cells) {
      if (cell.barrier !== 'none') {
        cell.barrier = 'none';
        changed = true;
      }
    }
    if (changed) {
      this.recomputeRegions();
      this.dirty = true;
    }
    return changed;
  }

  /**
   * Builds a clean natural S-curved canyon ridge & contrasting biomes so players
   * can immediately see allopatric speciation in action via Quick Split or manual painting.
   */
  public applyQuickSplit(): void {
    for (let r = 0; r < GRID_ROWS; r++) {
      const wave = Math.sin(r * 0.24) * 2.4;
      const centerCol = Math.round(GRID_COLS * 0.5 + wave);
      for (let dc = -1; dc <= 1; dc++) {
        const cell = this.getCell(centerCol + dc, r);
        if (cell) {
          cell.barrier = r > 14 && r < 23 && dc === 0 ? 'river' : 'canyon';
          if (cell.barrier === 'canyon') cell.elevation = Math.min(1, cell.elevation + 0.35);
        }
      }
      // Shift West side toward cool Misty Alpine and East side toward Arid High Plateau
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.getCell(c, r);
        if (!cell) continue;
        if (c < centerCol - 4) {
          cell.biome = 'alpine';
        } else if (c > centerCol + 4) {
          cell.biome = 'arid';
        }
      }
    }
    this.recomputeRegions();
    this.dirty = true;
  }

  public triggerRiverFlood(): boolean {
    let hasRiver = false;
    for (const cell of this.cells) {
      if (cell.barrier === 'river') {
        cell.floodPulse = 3.2;
        hasRiver = true;
      }
    }
    if (hasRiver) this.dirty = true;
    return hasRiver;
  }

  public update(dt: number): void {
    let visualDirty = false;
    for (const cell of this.cells) {
      if (cell.ashTimer > 0) {
        cell.ashTimer = Math.max(0, cell.ashTimer - dt);
        if (cell.ashTimer === 0 && cell.biome === 'ash') {
          cell.biome = 'valley';
          visualDirty = true;
        }
      }
      if (cell.floodPulse > 0) {
        cell.floodPulse = Math.max(0, cell.floodPulse - dt);
        if (cell.floodPulse === 0) visualDirty = true;
      }
      if (cell.scarcity > 0) {
        cell.scarcity = Math.max(0, cell.scarcity - dt * 0.008);
      }
    }

    for (let i = this.predators.length - 1; i >= 0; i--) {
      const p = this.predators[i];
      p.angle += dt * 0.85;
      p.ttl -= dt;
      if (p.ttl <= 0) {
        this.predators.splice(i, 1);
      }
    }

    if (visualDirty) this.dirty = true;
  }

  /**
   * 4-connected BFS flood fill to identify isolated geographic habitat regions.
   */
  public recomputeRegions(): void {
    for (const cell of this.cells) {
      cell.regionId = -1;
    }
    this.regionSizes.clear();

    let nextRegion = 0;
    const queue: number[] = [];

    for (let i = 0; i < this.cells.length; i++) {
      const start = this.cells[i];
      if (start.barrier !== 'none' || start.regionId !== -1) continue;

      const rid = nextRegion++;
      let count = 0;
      start.regionId = rid;
      queue.length = 0;
      queue.push(i);

      let head = 0;
      while (head < queue.length) {
        const curIdx = queue[head++];
        const cur = this.cells[curIdx];
        count++;

        const neighbors = [
          [cur.col - 1, cur.row],
          [cur.col + 1, cur.row],
          [cur.col, cur.row - 1],
          [cur.col, cur.row + 1],
        ];
        for (const [nc, nr] of neighbors) {
          if (!this.inBounds(nc, nr)) continue;
          const nIdx = this.idx(nc, nr);
          const nCell = this.cells[nIdx];
          if (nCell.barrier === 'none' && nCell.regionId === -1) {
            nCell.regionId = rid;
            queue.push(nIdx);
          }
        }
      }

      this.regionSizes.set(rid, count);
    }

    // Count meaningful regions (>= 24 cells)
    let meaningful = 0;
    for (const sz of this.regionSizes.values()) {
      if (sz >= 24) meaningful++;
    }
    this.regionCount = Math.max(1, meaningful);
  }

  public hasAnyBarrier(): boolean {
    for (const cell of this.cells) {
      if (cell.barrier !== 'none') return true;
    }
    return false;
  }
}
