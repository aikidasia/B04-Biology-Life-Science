import {
  type BeneficialSpecies,
  type CellState,
  type EcosystemEventType,
  type FiberType,
  FIBER_DATA,
  GRID_COLS,
  GRID_ROWS,
  type GameStateSnapshot,
  type ScreenState,
  type SimEventFeedback,
  SPECIES_DATA,
} from './types';

const EVENT_SEQUENCE: EcosystemEventType[] = [
  'calm',
  'festival',
  'sugar_wave',
  'pollen',
  'traveler',
  'antibiotic',
  'festival',
  'sugar_wave',
  'pollen',
  'antibiotic',
];

export class EcosystemSim {
  public screen: ScreenState = 'title';
  public cells: CellState[] = [];
  public score = 0;
  public bestScore = 0;
  public vitality = 100;
  public diversity = 45;
  public shield = 35;
  public energy = 70;
  public vitamins = 30;
  public scfaTotal = 0;
  public bloomProgress = 0;
  public bloomTier = 0;

  public event: EcosystemEventType = 'calm';
  public eventPhase: 'warning' | 'active' = 'active';
  public eventTimer = 14;
  private eventIndex = 0;
  private eventTickAcc = 0;
  private antibioticApplied = false;

  public biofilmCooldown = 0;
  public selectedFiber: FiberType = 'inulin';
  public cursorCol = Math.floor(GRID_COLS / 2);
  public cursorRow = Math.floor(GRID_ROWS / 2);
  public elapsed = 0;

  private rngState = 133742;
  private pendingFeedback: SimEventFeedback[] = [];

  constructor() {
    this.reset('title');
  }

  private rand(): number {
    // Mulberry32 deterministic PRNG for reliable sim() playtesting
    this.rngState = (this.rngState + 0x6d2b79f5) | 0;
    let t = Math.imul(this.rngState ^ (this.rngState >>> 15), 1 | this.rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  public reset(targetScreen: ScreenState = 'playing'): void {
    this.screen = targetScreen;
    this.score = 0;
    this.vitality = 100;
    this.shield = 35;
    this.energy = 72;
    this.vitamins = 30;
    this.scfaTotal = 0;
    this.bloomProgress = 0;
    this.bloomTier = 0;
    this.event = 'calm';
    this.eventPhase = 'active';
    this.eventTimer = 14;
    this.eventIndex = 0;
    this.eventTickAcc = 0;
    this.antibioticApplied = false;
    this.biofilmCooldown = 0;
    this.selectedFiber = 'inulin';
    this.cursorCol = Math.floor(GRID_COLS / 2);
    this.cursorRow = Math.floor(GRID_ROWS / 2);
    this.elapsed = 0;
    this.rngState = 133742;
    this.pendingFeedback = [];

    this.cells = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        this.cells.push({
          col: c,
          row: r,
          species: null,
          level: 0,
          health: 0,
          fedTimer: 0,
          biofilm: 0,
          isSpore: false,
          sporeSpecies: null,
          sporeTimer: 0,
          age: 0,
        });
      }
    }

    // Seed 3 starter beneficial colonies so the garden starts cozy and alive
    this.plantColony(1, 2, 'bifido', 1);
    this.plantColony(3, 1, 'lacto', 1);
    this.plantColony(5, 2, 'butyro', 1);
    this.recomputeDiversity();
  }

  public getCell(col: number, row: number): CellState | null {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return this.cells[row * GRID_COLS + col];
  }

  public getNeighbors(col: number, row: number): CellState[] {
    const out: CellState[] = [];
    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    for (const [dc, dr] of dirs) {
      const n = this.getCell(col + dc, row + dr);
      if (n) out.push(n);
    }
    return out;
  }

  private plantColony(col: number, row: number, species: BeneficialSpecies | 'pathogen', level = 1): void {
    const cell = this.getCell(col, row);
    if (!cell) return;
    cell.species = species;
    cell.level = level;
    cell.health = species === 'pathogen' ? 75 : 85;
    cell.fedTimer = species === 'pathogen' ? 0 : 8;
    cell.biofilm = 0;
    cell.isSpore = false;
    cell.sporeSpecies = null;
    cell.sporeTimer = 0;
    cell.age = 0;
  }

  public getFiberCost(fiber: FiberType): number {
    const base = FIBER_DATA[fiber].cost;
    return this.event === 'festival' ? Math.floor(base * 0.5) : base;
  }

  public drainFeedback(): SimEventFeedback[] {
    if (this.pendingFeedback.length === 0) return [];
    const copy = this.pendingFeedback.slice();
    this.pendingFeedback.length = 0;
    return copy;
  }

  private emit(fb: SimEventFeedback): void {
    this.pendingFeedback.push(fb);
  }

  public feedTile(col: number, row: number, fiber: FiberType = this.selectedFiber): boolean {
    if (this.screen !== 'playing') return false;
    const cell = this.getCell(col, row);
    if (!cell) return false;

    const cost = this.getFiberCost(fiber);
    if (this.energy < cost) {
      this.emit({ type: 'hint', col, row, text: 'Wait for Energy!', color: '#f48c5b' });
      return false;
    }

    const fiberInfo = FIBER_DATA[fiber];
    this.energy = Math.max(0, this.energy - cost);
    this.cursorCol = col;
    this.cursorRow = row;

    // Case 1: Resting spore pod -> immediate Diversity Rebound wake-up!
    if (cell.isSpore && cell.sporeSpecies) {
      const woke = cell.sporeSpecies;
      cell.isSpore = false;
      cell.species = woke;
      cell.sporeSpecies = null;
      cell.health = 90;
      cell.fedTimer = 12;
      cell.biofilm = Math.max(cell.biofilm, 40);
      this.score += 35;
      this.vitamins = Math.min(100, this.vitamins + 8);
      this.emit({ type: 'spore_wake', col, row, text: 'Spore Rebound!', color: '#f7c948' });
      this.recomputeDiversity();
      return true;
    }

    // Case 2: Empty tile -> sprout preferred beneficial microbe (or rare Akkermansia at high diversity!)
    if (!cell.species) {
      let spawnSpecies: BeneficialSpecies = fiberInfo.targetSpecies;
      if (this.diversity >= 75 && this.rand() < 0.16) {
        spawnSpecies = 'akkermansia';
      }
      this.plantColony(col, row, spawnSpecies, 1);
      this.score += spawnSpecies === 'akkermansia' ? 60 : 25;
      this.scfaTotal += 4;
      this.vitamins = Math.min(100, this.vitamins + 6);
      this.emit({
        type: 'grow',
        col,
        row,
        text: `+${SPECIES_DATA[spawnSpecies].shortName}!`,
        color: SPECIES_DATA[spawnSpecies].hex,
      });
      this.splashNeighbors(col, row);
      this.recomputeDiversity();
      return true;
    }

    // Case 3: Pathogen tile -> competitive exclusion if healthy neighbors surround it
    if (cell.species === 'pathogen') {
      const healthyNeighbors = this.getNeighbors(col, row).filter(
        (n) => n.species && n.species !== 'pathogen' && !n.isSpore
      );
      const dmg = 34 + healthyNeighbors.length * 28;
      cell.health -= dmg;
      if (cell.health <= 0) {
        // Crowded out and replaced with beneficial microbe!
        this.plantColony(col, row, fiberInfo.targetSpecies, 1);
        this.score += 65;
        this.shield = Math.min(100, this.shield + 8);
        this.emit({
          type: 'crowd_out',
          col,
          row,
          text: 'Crowded Out!',
          color: '#5fd3bc',
        });
      } else {
        this.emit({
          type: 'feed',
          col,
          row,
          text: healthyNeighbors.length > 0 ? 'Weakened!' : 'Grow neighbors!',
          color: '#e66a9e',
        });
      }
      this.recomputeDiversity();
      return true;
    }

    // Case 4: Existing beneficial colony
    const spInfo = SPECIES_DATA[cell.species];
    const isMatch = spInfo.preferredFiber === fiber || spInfo.preferredFiber === 'any';
    cell.health = Math.min(100, cell.health + (isMatch ? 35 : 18));
    cell.fedTimer = Math.min(18, cell.fedTimer + (isMatch ? 12 : 6));

    if (isMatch && cell.level < 3) {
      cell.level += 1;
      this.score += 45 * cell.level;
      this.scfaTotal += 8 * cell.level;
      this.vitamins = Math.min(100, this.vitamins + 12);
      if (cell.species === 'lacto' || cell.species === 'akkermansia') {
        this.shield = Math.min(100, this.shield + 10);
      }
      this.emit({
        type: 'grow',
        col,
        row,
        text: `Lv.${cell.level} +SCFA!`,
        color: spInfo.hex,
      });
    } else {
      const scfaGain = isMatch ? 10 : 4;
      this.score += isMatch ? 30 : 12;
      this.scfaTotal += scfaGain;
      this.vitamins = Math.min(100, this.vitamins + (isMatch ? 10 : 4));
      if (cell.species === 'lacto') {
        this.shield = Math.min(100, this.shield + 7);
      } else if (cell.species === 'akkermansia') {
        cell.biofilm = Math.min(100, cell.biofilm + 35);
      }
      this.emit({
        type: 'feed',
        col,
        row,
        text: isMatch ? `+${scfaGain} SCFA` : '+Nourished',
        color: spInfo.hex,
      });
    }

    this.splashNeighbors(col, row);
    this.recomputeDiversity();
    return true;
  }

  private splashNeighbors(col: number, row: number): void {
    for (const n of this.getNeighbors(col, row)) {
      if (n.isSpore && n.sporeSpecies) {
        n.sporeTimer -= 3.5;
        if (n.sporeTimer <= 0) {
          n.species = n.sporeSpecies;
          n.isSpore = false;
          n.sporeSpecies = null;
          n.health = 75;
          n.fedTimer = 8;
          this.score += 25;
          this.emit({ type: 'spore_wake', col: n.col, row: n.row, text: 'Rebound!', color: '#f7c948' });
        }
      } else if (n.species && n.species !== 'pathogen') {
        n.health = Math.min(100, n.health + 8);
      }
    }
  }

  public triggerBiofilm(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.biofilmCooldown > 0 || this.energy < 20) {
      this.emit({
        type: 'hint',
        col: Math.floor(GRID_COLS / 2),
        row: Math.floor(GRID_ROWS / 2),
        text: this.biofilmCooldown > 0 ? 'Biofilm Recharging' : 'Need 20 Energy',
        color: '#5fd3bc',
      });
      return false;
    }

    this.energy -= 20;
    this.biofilmCooldown = 12;
    let protectedCount = 0;
    for (const cell of this.cells) {
      if (cell.species && cell.species !== 'pathogen') {
        cell.biofilm = 100;
        cell.health = Math.min(100, cell.health + 15);
        protectedCount++;
      } else if (cell.isSpore) {
        cell.sporeTimer = Math.max(0.5, cell.sporeTimer - 4);
      }
    }
    this.shield = Math.min(100, this.shield + 12);
    this.score += protectedCount * 8;
    this.emit({
      type: 'biofilm',
      col: Math.floor(GRID_COLS / 2),
      row: Math.floor(GRID_ROWS / 2),
      text: 'Biofilm Deployed!',
      color: '#5fd3bc',
    });
    return true;
  }

  public triggerVitaminPulse(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.vitamins < 50) {
      this.emit({
        type: 'hint',
        col: Math.floor(GRID_COLS / 2),
        row: Math.floor(GRID_ROWS / 2),
        text: 'Need 50% Vitamins',
        color: '#f7c948',
      });
      return false;
    }

    this.vitamins = Math.max(0, this.vitamins - 50);
    let cleared = 0;
    for (const cell of this.cells) {
      if (cell.species === 'pathogen') {
        cell.species = null;
        cell.level = 0;
        cell.health = 0;
        cleared++;
      } else if (cell.species) {
        cell.health = Math.min(100, cell.health + 30);
        cell.fedTimer = Math.max(cell.fedTimer, 10);
      } else if (cell.isSpore && cell.sporeSpecies) {
        cell.species = cell.sporeSpecies;
        cell.isSpore = false;
        cell.sporeSpecies = null;
        cell.health = 85;
        cell.fedTimer = 8;
      }
    }
    this.shield = Math.min(100, this.shield + 22);
    this.vitality = Math.min(100, this.vitality + 18);
    this.bloomProgress = Math.min(100, this.bloomProgress + 25);
    this.score += 120 + cleared * 55;
    this.emit({
      type: 'vitamin_pulse',
      col: Math.floor(GRID_COLS / 2),
      row: Math.floor(GRID_ROWS / 2),
      text: cleared > 0 ? `Vitamin Pulse! -${cleared} Pathogens` : 'Vitamin Boost Pulse!',
      color: '#f7c948',
    });
    this.recomputeDiversity();
    this.checkGardenBloom();
    return true;
  }

  public step(dt: number): void {
    const clamped = Math.min(Math.max(dt, 0), 0.25);
    this.elapsed += clamped;

    if (this.screen !== 'playing') {
      // Gentle idle animation clock on title/gameover
      for (const cell of this.cells) {
        if (cell.species || cell.isSpore) cell.age += clamped;
      }
      return;
    }

    if (this.biofilmCooldown > 0) {
      this.biofilmCooldown = Math.max(0, this.biofilmCooldown - clamped);
    }

    // Count colonies and update per-cell timers
    let bifidoPower = 0;
    let lactoPower = 0;
    let butyroPower = 0;
    let akkPower = 0;
    let pathogenCount = 0;
    let beneficialCount = 0;

    for (const cell of this.cells) {
      if (cell.isSpore && cell.sporeSpecies) {
        cell.age += clamped;
        // Diversity rebound: spores wake faster when adjacent to healthy beneficial neighbors
        const goodNeighbors = this.getNeighbors(cell.col, cell.row).filter(
          (n) => n.species && n.species !== 'pathogen' && !n.isSpore
        ).length;
        cell.sporeTimer -= clamped * (1 + goodNeighbors * 0.65);
        if (cell.sporeTimer <= 0) {
          cell.species = cell.sporeSpecies;
          cell.isSpore = false;
          cell.sporeSpecies = null;
          cell.health = 78;
          cell.fedTimer = 6;
          this.score += 20;
          this.emit({ type: 'spore_wake', col: cell.col, row: cell.row, text: 'Spore Rebound!', color: '#f7c948' });
        }
        continue;
      }

      if (!cell.species) continue;
      cell.age += clamped;

      if (cell.species === 'pathogen') {
        pathogenCount++;
        // Healthy surrounding neighbors crowd out pathogens naturally
        const goodNeighbors = this.getNeighbors(cell.col, cell.row).filter(
          (n) => n.species && n.species !== 'pathogen' && !n.isSpore
        ).length;
        if (goodNeighbors >= 3) {
          cell.health -= clamped * 9;
          if (cell.health <= 0) {
            cell.species = null;
            cell.level = 0;
            this.score += 45;
            this.emit({ type: 'crowd_out', col: cell.col, row: cell.row, text: 'Crowded Out!', color: '#5fd3bc' });
          }
        }
        continue;
      }

      beneficialCount++;
      if (cell.fedTimer > 0) cell.fedTimer = Math.max(0, cell.fedTimer - clamped);
      if (cell.biofilm > 0) cell.biofilm = Math.max(0, cell.biofilm - clamped * 4.5);

      const power = cell.level * (cell.fedTimer > 0 ? 1.35 : 0.75);
      if (cell.species === 'bifido') bifidoPower += power;
      else if (cell.species === 'lacto') lactoPower += power;
      else if (cell.species === 'butyro') butyroPower += power;
      else if (cell.species === 'akkermansia') akkPower += power;

      // Gentle health regen when fed
      if (cell.fedTimer > 0 && cell.health < 100) {
        cell.health = Math.min(100, cell.health + clamped * 3.5);
      }
    }

    // Resource production from SCFA fermentation
    const festivalMult = this.event === 'festival' ? 2.0 : 1.0;
    const scfaRate = (0.45 + butyroPower * 0.42 + bifidoPower * 0.25 + akkPower * 0.35) * festivalMult;
    this.scfaTotal += scfaRate * clamped;
    this.energy = Math.min(100, this.energy + (4.2 + scfaRate * 1.15) * clamped);

    const vitRate = (bifidoPower * 0.7 + akkPower * 0.9 + butyroPower * 0.25) * festivalMult;
    this.vitamins = Math.min(100, this.vitamins + vitRate * clamped);

    // Immune Shield trained by Lacto + Akkermansia + overall diversity
    const shieldTarget = Math.min(
      100,
      15 + lactoPower * 8.5 + akkPower * 9 + this.diversity * 0.45 - pathogenCount * 7
    );
    const shieldLerp = shieldTarget > this.shield ? 0.22 : 0.14;
    this.shield = Math.max(0, Math.min(100, this.shield + (shieldTarget - this.shield) * clamped * shieldLerp));

    // Gut Vitality recovery / pathogen drain
    if (pathogenCount > 0) {
      const drain = pathogenCount * (this.shield >= 60 ? 0.55 : 1.45);
      this.vitality = Math.max(0, this.vitality - drain * clamped);
    } else if (beneficialCount > 0) {
      const heal = 1.2 + butyroPower * 0.45;
      this.vitality = Math.min(100, this.vitality + heal * clamped);
    }

    // Score & Bloom progression when balanced
    this.recomputeDiversity();
    if (this.diversity >= 65 && pathogenCount <= 1) {
      const bloomRate = (this.diversity - 55) * 0.14 + (this.shield >= 60 ? 2.6 : 0.8);
      this.bloomProgress = Math.min(100, this.bloomProgress + bloomRate * clamped);
      this.score += (this.diversity * 0.12) * clamped;
    }

    this.checkGardenBloom();
    this.updateEcosystemEvents(clamped);

    if (this.score > this.bestScore) {
      this.bestScore = Math.floor(this.score);
    }

    // Check loss condition: vitality depleted or total collapse
    if (this.vitality <= 0 || (beneficialCount === 0 && this.getSporeCount() === 0 && pathogenCount >= 3)) {
      this.vitality = 0;
      this.screen = 'gameover';
      this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
    }
  }

  private checkGardenBloom(): void {
    if (this.bloomProgress < 100) return;
    this.bloomProgress = 0;
    this.bloomTier += 1;
    this.score += 500 * this.bloomTier;
    this.vitality = 100;
    this.energy = Math.min(100, this.energy + 35);
    this.shield = Math.min(100, this.shield + 25);

    // Clear pathogens & wake spores
    for (const cell of this.cells) {
      if (cell.species === 'pathogen') {
        cell.species = null;
        cell.level = 0;
        cell.health = 0;
      } else if (cell.isSpore && cell.sporeSpecies) {
        cell.species = cell.sporeSpecies;
        cell.isSpore = false;
        cell.sporeSpecies = null;
        cell.health = 100;
      } else if (cell.species) {
        cell.health = 100;
        cell.fedTimer = 14;
      }
    }

    // Spawn a rare Akkermansia Jewel on an open tile!
    const empty = this.cells.filter((c) => !c.species && !c.isSpore);
    if (empty.length > 0) {
      const pick = empty[Math.floor(this.rand() * empty.length)];
      this.plantColony(pick.col, pick.row, 'akkermansia', 2);
    }

    this.emit({
      type: 'bloom',
      col: Math.floor(GRID_COLS / 2),
      row: Math.floor(GRID_ROWS / 2),
      text: `GARDEN BLOOM ${this.bloomTier}!`,
      color: '#f7c948',
    });
    this.recomputeDiversity();
  }

  private updateEcosystemEvents(dt: number): void {
    this.eventTimer -= dt;
    this.eventTickAcc += dt;

    // Periodic ticks during active events
    if (this.event === 'pollen' && this.eventTickAcc >= 2.8) {
      this.eventTickAcc = 0;
      const benef = this.cells.filter((c) => c.species && c.species !== 'pathogen');
      if (benef.length > 0) {
        const target = benef[Math.floor(this.rand() * benef.length)];
        target.health = Math.min(100, target.health + 20);
        target.fedTimer = Math.max(target.fedTimer, 10);
        this.vitamins = Math.min(100, this.vitamins + 5);
        this.emit({ type: 'pollen_boost', col: target.col, row: target.row, text: 'Pollen!', color: '#f7c948' });
      }
    } else if (this.event === 'sugar_wave' && this.eventTickAcc >= 4.2) {
      this.eventTickAcc = 0;
      this.spawnSugarChallenge();
    } else if (this.event === 'antibiotic' && this.eventPhase === 'warning' && this.eventTimer <= 8.5 && !this.antibioticApplied) {
      this.eventPhase = 'active';
      this.antibioticApplied = true;
      this.applyAntibioticSweep();
    }

    if (this.eventTimer <= 0) {
      this.eventIndex = (this.eventIndex + 1) % EVENT_SEQUENCE.length;
      this.startEvent(EVENT_SEQUENCE[this.eventIndex]);
    }
  }

  private startEvent(next: EcosystemEventType): void {
    this.event = next;
    this.eventTickAcc = 0;
    this.antibioticApplied = false;

    if (next === 'calm') {
      this.eventPhase = 'active';
      this.eventTimer = 14;
    } else if (next === 'festival') {
      this.eventPhase = 'active';
      this.eventTimer = 16;
      this.energy = Math.min(100, this.energy + 25);
      this.emit({ type: 'festival_start', text: 'Seasonal Fiber Festival!', color: '#3bb59b' });
    } else if (next === 'pollen') {
      this.eventPhase = 'active';
      this.eventTimer = 15;
    } else if (next === 'traveler') {
      this.eventPhase = 'active';
      this.eventTimer = 12;
      const empty = this.cells.filter((c) => !c.species && !c.isSpore);
      if (empty.length > 0) {
        const pick = empty[Math.floor(this.rand() * empty.length)];
        this.plantColony(pick.col, pick.row, 'akkermansia', 1);
        this.emit({
          type: 'traveler_arrive',
          col: pick.col,
          row: pick.row,
          text: 'Akkermansia Arrived!',
          color: '#e66a9e',
        });
        this.recomputeDiversity();
      }
    } else if (next === 'sugar_wave') {
      this.eventPhase = 'active';
      this.eventTimer = 16;
      this.spawnSugarChallenge();
    } else if (next === 'antibiotic') {
      this.eventPhase = 'warning';
      this.eventTimer = 13; // 4.5s warning, then sweep at 8.5s
      this.emit({
        type: 'antibiotic_warn',
        text: 'Antibiotic Incoming! Use Biofilm!',
        color: '#e68a2e',
      });
    }
  }

  private spawnSugarChallenge(): void {
    const empty = this.cells.filter((c) => !c.species && !c.isSpore);
    if (empty.length === 0) return;
    const pick = empty[Math.floor(this.rand() * empty.length)];

    // High Immune Defense Shield intercepts pathogens!
    if (this.shield >= 62 && this.rand() < 0.72) {
      this.score += 40;
      this.emit({
        type: 'shield_zap',
        col: pick.col,
        row: pick.row,
        text: 'Shield Blocked!',
        color: '#5fd3bc',
      });
      return;
    }

    this.plantColony(pick.col, pick.row, 'pathogen', 1);
    this.emit({
      type: 'sugar_drop',
      col: pick.col,
      row: pick.row,
      text: 'Pathogen!',
      color: '#c9436d',
    });
    this.recomputeDiversity();
  }

  private applyAntibioticSweep(): void {
    let sporeCount = 0;
    let protectedCount = 0;
    for (const cell of this.cells) {
      if (!cell.species) continue;
      if (cell.species === 'pathogen') {
        // Broad-spectrum wipes some pathogens too, but opens niches
        if (this.rand() < 0.5) {
          cell.species = null;
          cell.level = 0;
        }
        continue;
      }

      if (cell.biofilm >= 25) {
        // Protective biofilm saves the colony!
        cell.biofilm = Math.max(0, cell.biofilm - 55);
        protectedCount++;
      } else if (cell.level >= 2 || this.rand() < 0.65) {
        // Rapid Spore Resting!
        cell.sporeSpecies = cell.species;
        cell.species = null;
        cell.isSpore = true;
        cell.sporeTimer = 9.0;
        sporeCount++;
        this.emit({ type: 'spore_enter', col: cell.col, row: cell.row, text: 'Spore Rest', color: '#f7c948' });
      } else {
        // Vulnerable small colony is wiped out
        cell.species = null;
        cell.level = 0;
        cell.health = 0;
      }
    }

    this.emit({
      type: 'antibiotic_hit',
      text: protectedCount > 0 ? `Biofilm Saved ${protectedCount}!` : `${sporeCount} Colonies Entered Spores!`,
      color: '#e68a2e',
    });
    this.recomputeDiversity();
  }

  public getSporeCount(): number {
    let count = 0;
    for (const c of this.cells) if (c.isSpore) count++;
    return count;
  }

  public recomputeDiversity(): void {
    const counts: Record<BeneficialSpecies, number> = {
      bifido: 0,
      lacto: 0,
      butyro: 0,
      akkermansia: 0,
    };
    let totalGood = 0;
    let pathogens = 0;
    for (const cell of this.cells) {
      if (!cell.species) continue;
      if (cell.species === 'pathogen') {
        pathogens++;
      } else {
        counts[cell.species] += cell.level;
        totalGood += cell.level;
      }
    }

    if (totalGood === 0) {
      this.diversity = 0;
      return;
    }

    // Shannon-like evenness + species richness + coverage
    let shannon = 0;
    let speciesPresent = 0;
    for (const key of ['bifido', 'lacto', 'butyro', 'akkermansia'] as BeneficialSpecies[]) {
      if (counts[key] > 0) {
        speciesPresent++;
        const p = counts[key] / totalGood;
        shannon -= p * Math.log(p);
      }
    }
    const maxShannon = Math.log(4); // 1.386
    const evenness = shannon / maxShannon; // 0..1
    const richnessBonus = (speciesPresent / 4) * 38;
    const coverageBonus = Math.min(1, totalGood / 16) * 28;
    const raw = evenness * 42 + richnessBonus + coverageBonus - pathogens * 9;
    this.diversity = Math.round(Math.max(0, Math.min(100, raw)));
  }

  public getSnapshot(): GameStateSnapshot {
    let beneficialCount = 0;
    let pathogenCount = 0;
    let sporeCount = 0;
    for (const c of this.cells) {
      if (c.isSpore) sporeCount++;
      else if (c.species === 'pathogen') pathogenCount++;
      else if (c.species) beneficialCount++;
    }
    return {
      screen: this.screen,
      score: Math.floor(this.score),
      bestScore: this.bestScore,
      lives: Math.ceil(this.vitality / 34),
      vitality: Math.round(this.vitality),
      diversity: this.diversity,
      shield: Math.round(this.shield),
      energy: Math.round(this.energy),
      vitamins: Math.round(this.vitamins),
      scfaTotal: Math.floor(this.scfaTotal),
      bloomProgress: Math.round(this.bloomProgress),
      bloomTier: this.bloomTier,
      event: this.event,
      eventPhase: this.eventPhase,
      eventTimer: Number(this.eventTimer.toFixed(1)),
      selectedFiber: this.selectedFiber,
      beneficialCount,
      pathogenCount,
      sporeCount,
      player: {
        col: this.cursorCol,
        row: this.cursorRow,
        selectedFiber: this.selectedFiber,
      },
    };
  }
}
