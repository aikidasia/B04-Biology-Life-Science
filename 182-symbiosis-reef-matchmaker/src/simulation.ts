import {
  APEX_SPECIES,
  cleanerForParasite,
  DRAFTABLE_SPECIES,
  evaluatePair,
  INITIAL_GRID_LAYOUT,
  SPECIES_DB,
} from './data/ecology';
import {
  ActiveLink,
  DraftSlot,
  EnvEventType,
  EventScheduleState,
  GridNode,
  HabitatType,
  PlacementResult,
  PulseEvent,
  SpeciesId,
} from './types';

export const GRID_ROWS = 5;
export const GRID_COLS = 5;
export const MAX_TURNS = 20;
export const MAX_COLLAPSES = 5;

const ORTHO_DIRS: Array<[number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export class EcoSimulation {
  public grid: GridNode[][] = [];
  public draft: DraftSlot[] = [];
  public deck: SpeciesId[] = [];
  public selectedDraftIndex = 0;

  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public score = 0;
  public highScore = 0;
  public turn = 1;
  public collapses = 0;
  public mutualisms = 0;
  public commensalisms = 0;
  public parasitesCleaned = 0;
  public apexMeter = 0;
  public freeRefreshAvailable = true;
  public activeLinks: ActiveLink[] = [];

  public eventState: EventScheduleState = {
    active: 'none',
    activeTurnsLeft: 0,
    upcoming: 'nutrient_bloom',
    turnsUntilUpcoming: 4,
  };

  private nextUid = 1;
  private rngSeed = 1337;

  constructor() {
    this.reset(false);
  }

  private nextRand(): number {
    // Deterministic LCG for reproducible simulations
    this.rngSeed = (this.rngSeed * 1664525 + 1013904223) >>> 0;
    return this.rngSeed / 4294967296;
  }

  private shuffle<T>(arr: T[]): T[] {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.nextRand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  public reset(startPlaying = true): void {
    this.rngSeed = (Date.now() ^ 0x5a3c9f) >>> 0;
    this.screen = startPlaying ? 'playing' : 'title';
    this.score = 0;
    this.turn = 1;
    this.collapses = 0;
    this.mutualisms = 0;
    this.commensalisms = 0;
    this.parasitesCleaned = 0;
    this.apexMeter = 0;
    this.freeRefreshAvailable = true;
    this.selectedDraftIndex = 0;

    this.eventState = {
      active: 'none',
      activeTurnsLeft: 0,
      upcoming: 'nutrient_bloom',
      turnsUntilUpcoming: 4,
    };

    // Build 5x5 grid
    this.grid = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      const row: GridNode[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        row.push({
          row: r,
          col: c,
          habitat: INITIAL_GRID_LAYOUT[r][c],
          speciesId: null,
          vitality: 0,
          maxVitality: 100,
          shielded: false,
          bleachingStress: false,
          placedTurn: 0,
        });
      }
      this.grid.push(row);
    }

    // Seed 3 inviting starter species so Turn 1 immediately offers rich symbiosis pairings
    this.seedSpecies(1, 0, 'anemone');
    this.seedSpecies(1, 1, 'reef_fish');
    this.seedSpecies(2, 3, 'buffalo');

    this.buildDiscoveryDeck();
    this.draft = [];
    // Guarantee Turn 1 draft includes Clownfish & Oxpecker so first move feels great
    this.draft.push({ uid: this.nextUid++, speciesId: 'clownfish' });
    this.draft.push({ uid: this.nextUid++, speciesId: 'oxpecker' });
    this.draft.push({ uid: this.nextUid++, speciesId: 'cleaner_shrimp' });
    this.draft.push({ uid: this.nextUid++, speciesId: 'deer' });

    this.recomputeLinks();
  }

  private seedSpecies(row: number, col: number, id: SpeciesId): void {
    const def = SPECIES_DB[id];
    const node = this.grid[row][col];
    node.speciesId = id;
    node.vitality = def.baseVitality;
    node.maxVitality = def.maxVitality;
    node.placedTurn = 0;
  }

  private buildDiscoveryDeck(): void {
    const pool: SpeciesId[] = [];
    // Weighted discovery deck: rich mutualists, commensals, cleaners, and occasional parasites
    const weights: Partial<Record<SpeciesId, number>> = {
      clownfish: 3,
      anemone: 3,
      cleaner_shrimp: 3,
      reef_fish: 3,
      remora: 2,
      sea_isopod: 2,
      oxpecker: 3,
      buffalo: 3,
      deer: 3,
      bromeliad: 2,
      tick: 2,
    };
    for (const id of DRAFTABLE_SPECIES) {
      const count = weights[id] ?? 2;
      for (let i = 0; i < count; i++) {
        pool.push(id);
      }
    }
    this.deck = this.shuffle(pool);
  }

  private drawFromDeck(): SpeciesId {
    if (this.deck.length === 0) {
      this.buildDiscoveryDeck();
    }
    return this.deck.pop()!;
  }

  public getSelectedDraft(): DraftSlot | null {
    if (this.selectedDraftIndex < 0 || this.selectedDraftIndex >= this.draft.length) {
      return null;
    }
    return this.draft[this.selectedDraftIndex];
  }

  public selectDraft(index: number): void {
    if (index >= 0 && index < this.draft.length) {
      this.selectedDraftIndex = index;
    }
  }

  public refreshDraftFromDeck(): { refreshed: boolean; cost: number } {
    if (this.screen !== 'playing') return { refreshed: false, cost: 0 };
    const cost = this.freeRefreshAvailable ? 0 : 10;
    if (cost > 0 && this.score < cost) {
      return { refreshed: false, cost };
    }
    if (cost > 0) {
      this.score = Math.max(0, this.score - cost);
    }
    this.freeRefreshAvailable = false;

    for (let i = 0; i < this.draft.length; i++) {
      if (!this.draft[i].isApexBonus) {
        this.draft[i] = { uid: this.nextUid++, speciesId: this.drawFromDeck() };
      }
    }
    this.selectedDraftIndex = Math.min(this.selectedDraftIndex, this.draft.length - 1);
    return { refreshed: true, cost };
  }

  public claimApexIfReady(): SpeciesId | null {
    if (this.screen !== 'playing' || this.apexMeter < 100) return null;
    this.apexMeter = 0;
    const apexId = APEX_SPECIES[Math.floor(this.nextRand() * APEX_SPECIES.length)];
    // Replace the last non-apex slot or push a 4th/bonus slot
    const replaceIdx = this.draft.findIndex((s) => !s.isApexBonus);
    const slot: DraftSlot = { uid: this.nextUid++, speciesId: apexId, isApexBonus: true };
    if (replaceIdx >= 0) {
      this.draft[replaceIdx] = slot;
      this.selectedDraftIndex = replaceIdx;
    } else {
      this.draft[0] = slot;
      this.selectedDraftIndex = 0;
    }
    return apexId;
  }

  public canPlace(speciesId: SpeciesId, row: number, col: number): boolean {
    if (this.screen !== 'playing') return false;
    if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return false;
    const node = this.grid[row][col];
    if (node.speciesId !== null) return false;
    const def = SPECIES_DB[speciesId];
    return def.habitats.includes(node.habitat);
  }

  public getValidNodes(speciesId: SpeciesId): Array<{ row: number; col: number }> {
    const valid: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (this.canPlace(speciesId, r, c)) {
          valid.push({ row: r, col: c });
        }
      }
    }
    return valid;
  }

  /** Preview what ecological links would form if placing speciesId at (row, col) */
  public previewPlacement(speciesId: SpeciesId, row: number, col: number): ActiveLink[] {
    if (!this.canPlace(speciesId, row, col)) return [];
    const preview: ActiveLink[] = [];
    for (const [dr, dc] of ORTHO_DIRS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
      const other = this.grid[nr][nc];
      if (!other.speciesId) continue;
      if (other.speciesId === 'invasive' && SPECIES_DB[speciesId].isApex) {
        preview.push({
          r1: row,
          c1: col,
          r2: nr,
          c2: nc,
          type: 'biocontrol',
          beneficiary: 'both',
          cleaned: true,
        });
        continue;
      }
      const ev = evaluatePair(speciesId, other.speciesId);
      if (ev) {
        let type = ev.type;
        let cleaned = false;
        if (type === 'parasitism') {
          const parasiteId = ev.beneficiary === 'a' ? speciesId : other.speciesId;
          const cleanerId = cleanerForParasite(parasiteId);
          if (
            cleanerId &&
            (this.hasAdjacentSpecies(row, col, cleanerId) ||
              this.hasAdjacentSpecies(nr, nc, cleanerId))
          ) {
            type = 'biocontrol';
            cleaned = true;
          }
        }
        preview.push({
          r1: row,
          c1: col,
          r2: nr,
          c2: nc,
          type,
          beneficiary: ev.beneficiary,
          cleaned,
        });
      }
    }
    return preview;
  }

  private hasAdjacentSpecies(row: number, col: number, target: SpeciesId): boolean {
    for (const [dr, dc] of ORTHO_DIRS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
      if (this.grid[nr][nc].speciesId === target) return true;
    }
    return false;
  }

  public recomputeLinks(): ActiveLink[] {
    const links: ActiveLink[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const a = this.grid[r][c];
        if (!a.speciesId) continue;
        // Check Right and Down to avoid duplicate links
        const checks: Array<[number, number]> = [
          [r, c + 1],
          [r + 1, c],
        ];
        for (const [nr, nc] of checks) {
          if (nr >= GRID_ROWS || nc >= GRID_COLS) continue;
          const b = this.grid[nr][nc];
          if (!b.speciesId) continue;
          const ev = evaluatePair(a.speciesId, b.speciesId);
          if (!ev) continue;

          let type = ev.type;
          let cleaned = false;
          if (type === 'parasitism') {
            const parasiteId = ev.beneficiary === 'a' ? a.speciesId : b.speciesId;
            const cleanerId = cleanerForParasite(parasiteId);
            if (
              cleanerId &&
              (this.hasAdjacentSpecies(r, c, cleanerId) ||
                this.hasAdjacentSpecies(nr, nc, cleanerId))
            ) {
              type = 'biocontrol';
              cleaned = true;
            }
          }
          links.push({
            r1: r,
            c1: c,
            r2: nr,
            c2: nc,
            type,
            beneficiary: ev.beneficiary,
            cleaned,
          });
        }
      }
    }
    this.activeLinks = links;
    return links;
  }

  public placeSelectedAt(row: number, col: number): PlacementResult {
    const emptyRes: PlacementResult = {
      success: false,
      links: [],
      pulses: [],
      collapses: [],
      clearedInvasives: [],
      scoreDelta: 0,
      eventTriggered: null,
      apexUnlocked: false,
      flushedNodes: [],
    };
    const slot = this.getSelectedDraft();
    if (!slot || !this.canPlace(slot.speciesId, row, col)) {
      return emptyRes;
    }

    const def = SPECIES_DB[slot.speciesId];
    const node = this.grid[row][col];
    node.speciesId = slot.speciesId;
    node.vitality = def.baseVitality;
    node.maxVitality = def.maxVitality;
    node.placedTurn = this.turn;
    node.bleachingStress = false;

    const pulses: PulseEvent[] = [];
    const clearedInvasives: Array<{ row: number; col: number }> = [];
    let scoreDelta = 12; // Base healthy placement score

    // Apex species immediately clear adjacent Invasive Scavengers!
    if (def.isApex) {
      scoreDelta += 25;
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
        const adj = this.grid[nr][nc];
        if (adj.speciesId === 'invasive') {
          adj.speciesId = null;
          adj.vitality = 0;
          clearedInvasives.push({ row: nr, col: nc });
          scoreDelta += 50;
          pulses.push({
            row: nr,
            col: nc,
            text: 'CLEARED!',
            color: '#fbbf24',
            subText: '+50',
          });
        }
      }
    }

    // Recompute all active ecological links across the diorama
    const links = this.recomputeLinks();
    const bloomMultiplier = this.eventState.active === 'nutrient_bloom' ? 2 : 1;
    let apexGain = 0;

    // Resolve each link's turn pulse
    for (const link of links) {
      const n1 = this.grid[link.r1][link.c1];
      const n2 = this.grid[link.r2][link.c2];
      const involvesNew =
        (link.r1 === row && link.c1 === col) || (link.r2 === row && link.c2 === col);

      if (link.type === 'mutualism') {
        const pts = (involvesNew ? 35 : 14) * bloomMultiplier;
        scoreDelta += pts;
        this.adjustVitality(n1, involvesNew ? 14 : 6);
        this.adjustVitality(n2, involvesNew ? 14 : 6);
        if (involvesNew) {
          this.mutualisms += 1;
          apexGain += 28;
          pulses.push({
            row: link.r1,
            col: link.c1,
            text: bloomMultiplier > 1 ? '+/+ 2×!' : '+/+',
            color: '#4ade80',
            subText: `+${Math.round(pts / 2)}`,
          });
          pulses.push({
            row: link.r2,
            col: link.c2,
            text: bloomMultiplier > 1 ? '+/+ 2×!' : '+/+',
            color: '#4ade80',
            subText: `+${Math.round(pts / 2)}`,
          });
        }
      } else if (link.type === 'commensalism') {
        const benNode = link.beneficiary === 'a' ? n1 : n2;
        const hostNode = link.beneficiary === 'a' ? n2 : n1;
        const pts = involvesNew ? 24 : 8;
        scoreDelta += pts;
        this.adjustVitality(benNode, involvesNew ? 12 : 5);
        if (involvesNew) {
          this.commensalisms += 1;
          apexGain += 14;
          pulses.push({
            row: benNode.row,
            col: benNode.col,
            text: '+',
            color: '#60a5fa',
            subText: `+${pts}`,
          });
          pulses.push({
            row: hostNode.row,
            col: hostNode.col,
            text: '0',
            color: '#cbd5e1',
          });
        }
      } else if (link.type === 'biocontrol') {
        const hostNode = link.beneficiary === 'a' ? n2 : n1;
        const pts = involvesNew ? 40 : 15;
        scoreDelta += pts;
        this.adjustVitality(hostNode, 12);
        if (involvesNew) {
          this.parasitesCleaned += 1;
          apexGain += 25;
        }
        pulses.push({
          row: hostNode.row,
          col: hostNode.col,
          text: 'CLEAN +',
          color: '#2dd4bf',
          subText: `+${pts}`,
        });
      } else if (link.type === 'parasitism') {
        const parNode = link.beneficiary === 'a' ? n1 : n2;
        const hostNode = link.beneficiary === 'a' ? n2 : n1;
        this.adjustVitality(parNode, 10);
        this.adjustVitality(hostNode, -26);
        scoreDelta -= 10;
        pulses.push({
          row: parNode.row,
          col: parNode.col,
          text: '+',
          color: '#fb7185',
        });
        pulses.push({
          row: hostNode.row,
          col: hostNode.col,
          text: '-26',
          color: '#f43f5e',
          subText: 'PARASITE',
        });
      } else if (link.type === 'competition') {
        this.adjustVitality(n1, -8);
        this.adjustVitality(n2, -8);
        if (involvesNew) {
          pulses.push({ row: n1.row, col: n1.col, text: '-/-', color: '#fb923c' });
          pulses.push({ row: n2.row, col: n2.col, text: '-/-', color: '#fb923c' });
        }
      }
    }

    // Invasive Scavengers radiate stress to adjacent living species
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (this.grid[r][c].speciesId !== 'invasive') continue;
        for (const [dr, dc] of ORTHO_DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
          const adj = this.grid[nr][nc];
          if (adj.speciesId && adj.speciesId !== 'invasive') {
            this.adjustVitality(adj, -10);
            pulses.push({ row: nr, col: nc, text: '-10', color: '#ef4444' });
          }
        }
      }
    }

    // Apply active Coral Bleaching Wave stress on reef nodes
    if (this.eventState.active === 'coral_bleaching') {
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const n = this.grid[r][c];
          if (!n.speciesId || n.speciesId === 'invasive') continue;
          if (n.habitat === 'coral' || n.habitat === 'anemone') {
            const sp = SPECIES_DB[n.speciesId];
            const inMutualism = this.activeLinks.some(
              (l) =>
                l.type === 'mutualism' &&
                ((l.r1 === r && l.c1 === c) || (l.r2 === r && l.c2 === c))
            );
            if (!sp.heatTolerant && !inMutualism) {
              n.bleachingStress = true;
              this.adjustVitality(n, -18);
              pulses.push({
                row: r,
                col: c,
                text: '-18',
                color: '#fb923c',
                subText: 'HEAT',
              });
            } else {
              n.bleachingStress = false;
            }
          }
        }
      }
    }

    // Check Habitat Collapse (vitality <= 0)
    const collapses: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const n = this.grid[r][c];
        if (n.speciesId && n.speciesId !== 'invasive' && n.vitality <= 0) {
          n.speciesId = 'invasive';
          n.vitality = 100;
          n.maxVitality = 100;
          n.bleachingStress = false;
          this.collapses += 1;
          scoreDelta -= 60;
          collapses.push({ row: r, col: c });
          pulses.push({
            row: r,
            col: c,
            text: 'COLLAPSE!',
            color: '#ef4444',
            subText: '-60',
          });
          // Spread neighbor stress
          for (const [dr, dc] of ORTHO_DIRS) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
            const adj = this.grid[nr][nc];
            if (adj.speciesId && adj.speciesId !== 'invasive') {
              this.adjustVitality(adj, -12);
            }
          }
        }
      }
    }

    // Apex Meter progression
    const prevApex = this.apexMeter;
    this.apexMeter = Math.min(100, this.apexMeter + apexGain);
    const apexUnlocked = prevApex < 100 && this.apexMeter >= 100;

    // Update score
    this.score = Math.max(0, this.score + scoreDelta);
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }

    // Replace used draft card with next species from Discovery Deck
    this.draft[this.selectedDraftIndex] = {
      uid: this.nextUid++,
      speciesId: this.drawFromDeck(),
    };

    // Advance turn & environmental events
    this.turn += 1;
    if (this.turn % 2 === 1) {
      this.freeRefreshAvailable = true;
    }

    const { triggered, flushed } = this.advanceEnvironmentalEvents(pulses);
    this.recomputeLinks();

    // Check expedition completion or collapse game over
    const occupied = this.countOccupied();
    const emptyRemaining = GRID_ROWS * GRID_COLS - occupied;
    if (this.collapses >= MAX_COLLAPSES || this.turn > MAX_TURNS || emptyRemaining === 0) {
      this.screen = 'gameover';
    }

    return {
      success: true,
      links: this.activeLinks,
      pulses,
      collapses,
      clearedInvasives,
      scoreDelta,
      eventTriggered: triggered,
      apexUnlocked,
      flushedNodes: flushed,
    };
  }

  private adjustVitality(node: GridNode, delta: number): void {
    node.vitality = Math.max(0, Math.min(node.maxVitality, node.vitality + delta));
  }

  private advanceEnvironmentalEvents(pulses: PulseEvent[]): {
    triggered: EnvEventType | null;
    flushed: Array<{ row: number; col: number }>;
  } {
    let triggered: EnvEventType | null = null;
    const flushed: Array<{ row: number; col: number }> = [];

    // Tick down active event
    if (this.eventState.active !== 'none') {
      this.eventState.activeTurnsLeft -= 1;
      if (this.eventState.activeTurnsLeft <= 0) {
        this.eventState.active = 'none';
        // Clear bleaching stress flags
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            this.grid[r][c].bleachingStress = false;
          }
        }
      }
    }

    // Scheduled mid-game shake-ups at turns 5, 10, 15
    if (this.turn === 5) {
      this.eventState.active = 'nutrient_bloom';
      this.eventState.activeTurnsLeft = 3;
      this.eventState.upcoming = 'coral_bleaching';
      this.eventState.turnsUntilUpcoming = 5;
      triggered = 'nutrient_bloom';
    } else if (this.turn === 10) {
      this.eventState.active = 'coral_bleaching';
      this.eventState.activeTurnsLeft = 2;
      this.eventState.upcoming = 'monsoon_flood';
      this.eventState.turnsUntilUpcoming = 5;
      triggered = 'coral_bleaching';
    } else if (this.turn === 15) {
      this.eventState.active = 'monsoon_flood';
      this.eventState.activeTurnsLeft = 1;
      this.eventState.upcoming = 'none';
      this.eventState.turnsUntilUpcoming = 0;
      triggered = 'monsoon_flood';

      // Monsoon Flood flushes weak (< 48 vitality) non-flood-resistant species & reshuffles open nodes
      const openHabitats: HabitatType[] = [];
      const openCoords: Array<{ row: number; col: number }> = [];

      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const n = this.grid[r][c];
          if (n.speciesId && n.speciesId !== 'invasive') {
            const sp = SPECIES_DB[n.speciesId];
            if (!sp.floodResistant && n.vitality < 48) {
              n.speciesId = null;
              n.vitality = 0;
              flushed.push({ row: r, col: c });
              pulses.push({
                row: r,
                col: c,
                text: 'FLUSHED',
                color: '#38bdf8',
              });
            }
          }
          if (n.speciesId === null) {
            openHabitats.push(n.habitat);
            openCoords.push({ row: r, col: c });
          }
        }
      }

      const shuffledHabitats = this.shuffle(openHabitats);
      for (let i = 0; i < openCoords.length; i++) {
        const { row, col } = openCoords[i];
        this.grid[row][col].habitat = shuffledHabitats[i];
      }
    } else {
      // Update countdown to next scheduled event
      if (this.turn < 5) {
        this.eventState.upcoming = 'nutrient_bloom';
        this.eventState.turnsUntilUpcoming = 5 - this.turn;
      } else if (this.turn < 10) {
        this.eventState.upcoming = 'coral_bleaching';
        this.eventState.turnsUntilUpcoming = 10 - this.turn;
      } else if (this.turn < 15) {
        this.eventState.upcoming = 'monsoon_flood';
        this.eventState.turnsUntilUpcoming = 15 - this.turn;
      } else {
        this.eventState.upcoming = 'none';
        this.eventState.turnsUntilUpcoming = 0;
      }
    }

    return { triggered, flushed };
  }

  public countOccupied(): number {
    let count = 0;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (this.grid[r][c].speciesId !== null) count++;
      }
    }
    return count;
  }
}
