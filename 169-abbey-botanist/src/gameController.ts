import EventEmitter from 'eventemitter3';
import {
  buildPunnettSquare,
  chooseDefaultCrossMode,
  getDiscoveredTag,
  getPhenotypeLabel,
} from './genetics';
import { doesCrossFulfillOrder, getOrderForIndex } from './orders';
import { DEFAULT_SAVE, loadSaveData, registerAutoSave, saveGameData } from './platform';
import type { AudioManager } from './audio';
import type {
  CrossMode,
  FestivalState,
  PedigreeEntry,
  PersistedSave,
  PlantGenotype,
  PlantInstance,
  PlotSlot,
  PunnettResult,
  RoyalOrder,
  SeedPacket,
  ToolMode,
  UpgradeState,
} from './types';

export interface BloomEvent {
  plotIndices: number[];
  rare: boolean;
  goldenFlash: boolean;
  popupText?: string;
}

export class GameController extends EventEmitter {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public paused = false;

  public coins = DEFAULT_SAVE.coins;
  public badges = DEFAULT_SAVE.badges;
  public bestBadges = 0;
  public generation = 1;
  public completedOrderCount = 0;
  public upgrades: UpgradeState = structuredClone(DEFAULT_SAVE.upgrades);
  public discoveredGenotypes: Set<string> = new Set(DEFAULT_SAVE.discoveredGenotypes);
  public pedigree: PedigreeEntry[] = [];

  public plots: PlotSlot[] = [];
  public seeds: SeedPacket[] = [];
  public toolMode: ToolMode = 'pollinate';
  public selectedSeedId: string | null = null;
  public selectedPlots: number[] = [];

  public activePunnett: PunnettResult | null = null;
  public festival: FestivalState = {
    active: false,
    title: 'Spring Conservatory Festival',
    goalText: 'Breed a 1:2:1 Striped Snapdragon cross before Scholar Cedric!',
    species: 'snapdragon',
    expectedRatio: '1:2:1',
    timeRemaining: 0,
    duration: 45,
    rivalProgress: 0,
    rewardCoins: 90,
  };

  private nextPlantUid = 1;
  private passiveWaterTimer = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor(private audio: AudioManager) {
    super();
    this.initStartingGreenhouse();
    this.hydrateSaveAsync();
    this.registerWindowHandle();
  }

  private createPlant(genotype: PlantGenotype, label?: string): PlantInstance {
    return {
      id: `plant_${this.nextPlantUid++}`,
      label: label ?? getPhenotypeLabel(genotype),
      genotype: { ...genotype },
      generation: this.generation,
      plantedAt: Date.now(),
    };
  }

  private initStartingGreenhouse(): void {
    const unlockedCount = this.getUnlockedPlotCount();
    this.plots = [];
    for (let i = 0; i < 16; i++) {
      this.plots.push({
        index: i,
        unlocked: i < unlockedCount,
        plant: null,
      });
    }

    // Starting greenhouse layout carefully curated so every core order is immediately playable & inviting!
    this.plots[0].plant = this.createPlant({ species: 'pea', color: 'Aa', height: 'Tt' }, 'Purple Carrier');
    this.plots[1].plant = this.createPlant({ species: 'pea', color: 'Aa', height: 'Tt' }, 'Purple Carrier');
    this.plots[2].plant = this.createPlant(
      { species: 'pea', color: 'AA', height: 'Tt', mysteryHeight: true },
      'Mystery Tall #1'
    );
    this.plots[3].plant = this.createPlant({ species: 'pea', color: 'aa', height: 'tt' }, 'Dwarf Tester');
    this.plots[4].plant = this.createPlant({ species: 'snapdragon', color: 'Rr', height: 'TT' }, 'Striped Snap');
    this.plots[5].plant = this.createPlant({ species: 'snapdragon', color: 'Rr', height: 'TT' }, 'Striped Snap');
    // Plots 6 & 7 start empty ready for offspring or planting!

    this.seeds = [
      {
        id: 'seed_pea_AaTt',
        label: 'Purple Pea',
        genotype: { species: 'pea', color: 'Aa', height: 'Tt' },
        count: 3,
      },
      {
        id: 'seed_pea_aatt',
        label: 'Dwarf Tester',
        genotype: { species: 'pea', color: 'aa', height: 'tt' },
        count: 3,
      },
      {
        id: 'seed_snap_Rr',
        label: 'Striped Snap',
        genotype: { species: 'snapdragon', color: 'Rr', height: 'TT' },
        count: 2,
      },
    ];
    this.selectedSeedId = this.seeds[0].id;
  }

  private hydrateSaveAsync(): void {
    void loadSaveData().then((save) => {
      this.coins = save.coins;
      this.badges = save.badges;
      this.bestBadges = Math.max(save.bestBadges, save.badges);
      this.generation = save.generation;
      this.completedOrderCount = save.completedOrderCount;
      this.upgrades = { ...save.upgrades };
      this.discoveredGenotypes = new Set(save.discoveredGenotypes);
      this.pedigree = [...save.pedigree];
      this.syncUnlockedPlots();
      this.emitState();
    });

    this.unsubscribeAutoSave = registerAutoSave(() => this.buildSaveSnapshot());
  }

  private buildSaveSnapshot(): PersistedSave {
    return {
      schemaVersion: 1,
      coins: this.coins,
      badges: this.badges,
      bestBadges: Math.max(this.bestBadges, this.badges),
      generation: this.generation,
      completedOrderCount: this.completedOrderCount,
      upgrades: { ...this.upgrades },
      discoveredGenotypes: Array.from(this.discoveredGenotypes),
      pedigree: this.pedigree.slice(0, 25),
    };
  }

  private persistCheckpoint(): void {
    void saveGameData(this.buildSaveSnapshot());
  }

  public getUnlockedPlotCount(): number {
    if (this.upgrades.extraPlotsLevel >= 2) return 16;
    if (this.upgrades.extraPlotsLevel === 1) return 12;
    return 8;
  }

  private syncUnlockedPlots(): void {
    const count = this.getUnlockedPlotCount();
    for (let i = 0; i < this.plots.length; i++) {
      this.plots[i].unlocked = i < count;
    }
  }

  public getActiveOrder(): RoyalOrder {
    return getOrderForIndex(this.completedOrderCount);
  }

  public startGame(): void {
    this.audio.unlock();
    this.audio.play('bloom_chime');
    this.screen = 'playing';
    this.emitState();
    this.emit('toast', 'Select two flowering pots to open the Punnett Square!');
  }

  public setToolMode(mode: ToolMode): void {
    this.audio.unlock();
    this.audio.play('cell_click');
    this.toolMode = mode;
    if (mode !== 'pollinate') {
      this.selectedPlots = [];
    }
    this.emitState();
  }

  public selectSeed(seedId: string): void {
    this.audio.unlock();
    this.audio.play('cell_click');
    this.selectedSeedId = seedId;
    this.toolMode = 'plant';
    this.selectedPlots = [];
    this.emitState();
  }

  public handlePlotClick(plotIndex: number): void {
    if (this.screen !== 'playing' || this.activePunnett) return;
    this.audio.unlock();
    const slot = this.plots[plotIndex];
    if (!slot || !slot.unlocked) {
      this.audio.play('error');
      this.emit('toast', 'Unlock more plots in the Conservatory Shop!');
      return;
    }

    if (this.toolMode === 'plant') {
      if (slot.plant) {
        this.audio.play('error');
        this.emit('toast', 'That clay pot already holds a plant. Pick an empty pot!');
        return;
      }
      const pkt = this.seeds.find((s) => s.id === this.selectedSeedId && s.count > 0);
      if (!pkt) {
        this.audio.play('error');
        this.emit('toast', 'No seeds left in that packet — buy more in Shop or breed offspring!');
        return;
      }
      pkt.count -= 1;
      slot.plant = this.createPlant(pkt.genotype, pkt.label);
      this.discoveredGenotypes.add(getDiscoveredTag(pkt.genotype));
      this.audio.play('pot_place');
      this.emit('bloom', { plotIndices: [plotIndex], rare: false, goldenFlash: false } satisfies BloomEvent);
      this.emitState();
      return;
    }

    if (this.toolMode === 'sell') {
      if (!slot.plant) {
        this.audio.play('error');
        return;
      }
      // Keep at least 2 plants in greenhouse so player never soft-locks
      const occupied = this.plots.filter((p) => p.unlocked && p.plant).length;
      if (occupied <= 2) {
        this.audio.play('error');
        this.emit('toast', 'Keep at least 2 parent plants in the greenhouse!');
        return;
      }
      const value = slot.plant.genotype.rareMutation ? 28 : slot.plant.genotype.species === 'snapdragon' ? 16 : 12;
      slot.plant = null;
      this.coins += value;
      this.audio.play('coin');
      this.emit('toast', `Sold surplus pot for +${value} Coins!`);
      this.persistCheckpoint();
      this.emitState();
      return;
    }

    // Pollinate mode
    if (!slot.plant) {
      this.audio.play('error');
      this.emit('toast', 'Empty pot! Switch to Plant Seed or select a flowering pot.');
      return;
    }

    if (this.selectedPlots.includes(plotIndex)) {
      this.selectedPlots = this.selectedPlots.filter((i) => i !== plotIndex);
      this.audio.play('cell_click');
      this.emitState();
      return;
    }

    if (this.selectedPlots.length === 0) {
      this.selectedPlots = [plotIndex];
      this.audio.play('brush');
      this.emit('botanist_move', plotIndex);
      this.emitState();
      return;
    }

    const firstSlot = this.plots[this.selectedPlots[0]];
    if (!firstSlot?.plant) {
      this.selectedPlots = [plotIndex];
      this.emitState();
      return;
    }

    if (firstSlot.plant.genotype.species !== slot.plant.genotype.species) {
      this.audio.play('error');
      this.emit('toast', 'Cross plants of the same species (Pea × Pea or Snapdragon × Snapdragon)!');
      return;
    }

    this.selectedPlots = [firstSlot.index, plotIndex];
    this.audio.play('brush');
    this.emit('botanist_move', plotIndex);
    const activeOrder = this.getActiveOrder();
    const preferredMode =
      activeOrder.species === firstSlot.plant.genotype.species ? activeOrder.requiredMode : undefined;
    const defaultMode = chooseDefaultCrossMode(firstSlot.plant.genotype, slot.plant.genotype, preferredMode);
    this.activePunnett = buildPunnettSquare(
      firstSlot.index,
      plotIndex,
      firstSlot.plant,
      slot.plant,
      defaultMode
    );
    this.emitState();
  }

  public switchPunnettMode(): void {
    if (!this.activePunnett || this.activePunnett.species !== 'pea') return;
    this.audio.play('cell_click');
    const modes: CrossMode[] = ['color', 'height', 'dihybrid'];
    const idx = modes.indexOf(this.activePunnett.mode);
    const nextMode = modes[(idx + 1) % modes.length];
    this.activePunnett = buildPunnettSquare(
      this.activePunnett.parentAPlot,
      this.activePunnett.parentBPlot,
      this.activePunnett.parentA,
      this.activePunnett.parentB,
      nextMode
    );
    this.emitState();
  }

  public fillPunnettCell(cellIndex: number): void {
    if (!this.activePunnett) return;
    const cell = this.activePunnett.cells[cellIndex];
    if (!cell || cell.filled) return;
    cell.filled = true;
    this.audio.play('cell_click');
    this.emitState();
  }

  public autoFillPunnett(): void {
    if (!this.activePunnett) return;
    let changed = false;
    for (const c of this.activePunnett.cells) {
      if (!c.filled) {
        c.filled = true;
        changed = true;
      }
    }
    if (changed) {
      this.audio.play('bloom_chime');
      this.emitState();
    }
  }

  public closePunnett(): void {
    this.activePunnett = null;
    this.selectedPlots = [];
    this.audio.play('cell_click');
    this.emitState();
  }

  public confirmPunnettCross(): void {
    const res = this.activePunnett;
    if (!res) return;
    // Ensure all cells are filled
    res.cells.forEach((c) => {
      c.filled = true;
    });

    this.generation += 1;
    const alteredPlots: number[] = [res.parentAPlot, res.parentBPlot];
    let triggeredRare = false;
    let popupText = `Ratio ${res.ratioString}!`;

    // 1. If this was a Test-Cross, reveal the mystery tall plant's hidden genotype!
    if (res.isTestCross) {
      const mysteryPlot = res.parentA.genotype.mysteryHeight ? res.parentAPlot : res.parentBPlot;
      const targetPlant = this.plots[mysteryPlot]?.plant;
      if (targetPlant) {
        targetPlant.genotype.mysteryHeight = false;
        targetPlant.label = targetPlant.genotype.height === 'Tt' ? 'Revealed Tall (Tt)' : 'Revealed Tall (TT)';
        triggeredRare = true;
        popupText = `Revealed: ${targetPlant.genotype.height}!`;
      }
    }

    // 2. Plant representative offspring into empty unlocked plots & add seeds to tray
    const emptySlots = this.plots.filter((p) => p.unlocked && !p.plant);
    // Pick up to 2 diverse offspring cells (preferring recessive reveals so players see hidden traits bloom!)
    const sortedCells = [...res.cells].sort(
      (a, b) => Number(b.isRecessiveReveal) - Number(a.isRecessiveReveal)
    );
    const uniqueCells: typeof sortedCells = [];
    const seenKeys = new Set<string>();
    for (const cell of sortedCells) {
      const k = `${cell.genotype.color}_${cell.genotype.height}`;
      if (!seenKeys.has(k)) {
        seenKeys.add(k);
        uniqueCells.push(cell);
      }
    }

    const toPlantCount = Math.min(emptySlots.length, 2, uniqueCells.length);
    for (let i = 0; i < toPlantCount; i++) {
      const chosen = uniqueCells[i];
      const mutationRoll = this.upgrades.goldenBrush ? 0.35 : 0.14;
      const isRare = chosen.isRecessiveReveal || Math.random() < mutationRoll;
      if (isRare) triggeredRare = true;
      const childGeno: PlantGenotype = {
        ...chosen.genotype,
        rareMutation: isRare,
      };
      emptySlots[i].plant = this.createPlant(childGeno);
      alteredPlots.push(emptySlots[i].index);
      this.discoveredGenotypes.add(getDiscoveredTag(childGeno));
    }

    // Add offspring seeds into the player's seed strip so they always gain reusable stock
    for (const cell of uniqueCells.slice(0, 2)) {
      this.addSeedToTray(cell.genotype, 1);
      this.discoveredGenotypes.add(getDiscoveredTag(cell.genotype));
    }

    // 3. Log in Ancient Genetic Ledger
    this.pedigree.unshift({
      id: `ped_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      generation: this.generation,
      summary: `${res.parentA.label} × ${res.parentB.label} (${res.mode})`,
      ratio: res.ratioString,
      note: res.isTestCross ? `Test-cross revealed ${res.revealedGenotype}` : undefined,
    });
    if (this.pedigree.length > 25) this.pedigree.pop();

    // 4. Check Active Royal Order fulfillment
    const order = this.getActiveOrder();
    let orderFulfilled = false;
    if (doesCrossFulfillOrder(res, order)) {
      orderFulfilled = true;
      const bonus = this.upgrades.goldenBrush ? Math.round(order.rewardCoins * 0.25) : 0;
      const totalCoins = order.rewardCoins + bonus;
      this.coins += totalCoins;
      this.badges += order.rewardBadges;
      this.bestBadges = Math.max(this.bestBadges, this.badges);
      this.completedOrderCount += 1;
      triggeredRare = true;
      popupText = `Order Filled! +${totalCoins} Coins`;
      this.audio.play('badge_jingle');
      this.emit('toast', `Royal Order Complete! +${totalCoins} Coins & +${order.rewardBadges} Badge!`);

      // Ensure a mystery plant exists if next order is a test-cross
      const nextOrder = this.getActiveOrder();
      if (nextOrder.matchType === 'testcross') {
        const hasMystery = this.plots.some((p) => p.unlocked && p.plant?.genotype.mysteryHeight);
        if (!hasMystery) {
          const open = this.plots.find((p) => p.unlocked && !p.plant);
          if (open) {
            open.plant = this.createPlant(
              { species: 'pea', color: 'AA', height: 'Tt', mysteryHeight: true },
              'Mystery Tall'
            );
          }
        }
      }
    }

    // 5. Check Timed Seasonal Festival race
    if (
      this.festival.active &&
      res.species === this.festival.species &&
      res.ratioString === this.festival.expectedRatio
    ) {
      this.festival.active = false;
      this.coins += this.festival.rewardCoins;
      this.badges += 2;
      this.bestBadges = Math.max(this.bestBadges, this.badges);
      triggeredRare = true;
      this.audio.play('badge_jingle');
      this.emit('toast', `Festival Victory! You beat Scholar Cedric! +${this.festival.rewardCoins} Coins & +2 Badges!`);
    }

    if (!orderFulfilled) {
      this.audio.play(triggeredRare ? 'rare_bloom' : 'bloom_chime');
      if (res.isTestCross) {
        this.emit('toast', `Test-Cross Complete! Hidden genotype revealed: ${res.revealedGenotype}`);
      } else {
        this.emit('toast', `Cross complete! Offspring ratio: ${res.ratioString}`);
      }
    }

    this.activePunnett = null;
    this.selectedPlots = [];

    this.emit('bloom', {
      plotIndices: alteredPlots,
      rare: triggeredRare,
      goldenFlash: triggeredRare || orderFulfilled,
      popupText,
    } satisfies BloomEvent);

    this.persistCheckpoint();
    this.emitState();
  }

  private addSeedToTray(genotype: PlantGenotype, amount: number): void {
    const id = `seed_${genotype.species}_${genotype.color}_${genotype.height}`;
    const existing = this.seeds.find((s) => s.id === id);
    if (existing) {
      existing.count += amount;
    } else {
      this.seeds.push({
        id,
        label: getPhenotypeLabel(genotype).replace(' Pea', '').replace(' Snapdragon', ' Snap'),
        genotype: { ...genotype, mysteryHeight: false },
        count: amount,
      });
    }
  }

  public startFestival(): void {
    if (this.festival.active) {
      this.emit('toast', 'A Seasonal Festival race is already underway!');
      return;
    }
    this.audio.unlock();
    this.audio.play('rare_bloom');
    const variants: Array<Omit<FestivalState, 'active' | 'timeRemaining' | 'rivalProgress'>> = [
      {
        title: 'Spring Blossom Race vs. Scholar Cedric',
        goalText: 'Breed a 1:2:1 Striped Snapdragon cross (Rr × Rr) first!',
        species: 'snapdragon',
        expectedRatio: '1:2:1',
        duration: 45,
        rewardCoins: 85,
      },
      {
        title: 'Summer Pea Trial vs. Scholar Cedric',
        goalText: 'Breed a 3:1 Purple:White Pea cross (Aa × Aa) first!',
        species: 'pea',
        expectedRatio: '3:1',
        duration: 40,
        rewardCoins: 75,
      },
    ];
    const pick = variants[this.generation % variants.length];
    this.festival = {
      ...pick,
      active: true,
      timeRemaining: pick.duration,
      rivalProgress: 0,
    };
    this.emit('toast', `Festival Started! ${pick.goalText}`);
    this.emitState();
  }

  public buyUpgrade(kind: 'extra_plots' | 'auto_waterer' | 'golden_brush'): void {
    this.audio.unlock();
    if (kind === 'extra_plots') {
      if (this.upgrades.extraPlotsLevel >= 2) return;
      const cost = this.upgrades.extraPlotsLevel === 0 ? 50 : 95;
      if (this.coins < cost) {
        this.audio.play('error');
        this.emit('toast', `Need ${cost} Coins for Extra Clay Plots!`);
        return;
      }
      this.coins -= cost;
      this.upgrades.extraPlotsLevel += 1;
      this.syncUnlockedPlots();
      this.audio.play('badge_jingle');
      this.emit('toast', `Greenhouse expanded to ${this.getUnlockedPlotCount()} plots!`);
    } else if (kind === 'auto_waterer') {
      if (this.upgrades.autoWaterer) return;
      const cost = 65;
      if (this.coins < cost) {
        this.audio.play('error');
        this.emit('toast', `Need ${cost} Coins for Auto-Waterer!`);
        return;
      }
      this.coins -= cost;
      this.upgrades.autoWaterer = true;
      this.audio.play('badge_jingle');
      this.emit('toast', 'Auto-Waterer installed! Earns passive nectar coins.');
    } else if (kind === 'golden_brush') {
      if (this.upgrades.goldenBrush) return;
      const cost = 80;
      if (this.coins < cost) {
        this.audio.play('error');
        this.emit('toast', `Need ${cost} Coins for Golden Pollination Brush!`);
        return;
      }
      this.coins -= cost;
      this.upgrades.goldenBrush = true;
      this.audio.play('rare_bloom');
      this.emit('toast', 'Golden Brush equipped! +25% Order Coins & higher rare mutations!');
    }
    this.persistCheckpoint();
    this.emitState();
  }

  public buySeedPacket(kind: 'AaTt' | 'aatt' | 'Rr' | 'mystery'): void {
    this.audio.unlock();
    const costs: Record<typeof kind, number> = {
      AaTt: 18,
      aatt: 15,
      Rr: 22,
      mystery: 20,
    };
    const cost = costs[kind];
    if (this.coins < cost) {
      this.audio.play('error');
      this.emit('toast', `Need ${cost} Coins to buy this seed packet.`);
      return;
    }
    this.coins -= cost;
    this.audio.play('coin');
    if (kind === 'AaTt') {
      this.addSeedToTray({ species: 'pea', color: 'Aa', height: 'Tt' }, 2);
    } else if (kind === 'aatt') {
      this.addSeedToTray({ species: 'pea', color: 'aa', height: 'tt' }, 2);
    } else if (kind === 'Rr') {
      this.addSeedToTray({ species: 'snapdragon', color: 'Rr', height: 'TT' }, 2);
    } else {
      const open = this.plots.find((p) => p.unlocked && !p.plant);
      if (open) {
        const hiddenHeight = Math.random() < 0.7 ? 'Tt' : 'TT';
        open.plant = this.createPlant(
          { species: 'pea', color: 'AA', height: hiddenHeight, mysteryHeight: true },
          'Mystery Tall'
        );
        this.emit('bloom', { plotIndices: [open.index], rare: false, goldenFlash: false } satisfies BloomEvent);
      } else {
        this.addSeedToTray({ species: 'pea', color: 'AA', height: 'Tt', mysteryHeight: true }, 1);
      }
    }
    this.emit('toast', 'Botanical stock added to your conservatory!');
    this.persistCheckpoint();
    this.emitState();
  }

  public step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused) return;

    // Auto-waterer passive income
    if (this.upgrades.autoWaterer) {
      this.passiveWaterTimer += dtSeconds;
      if (this.passiveWaterTimer >= 8) {
        this.passiveWaterTimer -= 8;
        this.coins += 3;
        this.emitState();
      }
    }

    // Seasonal Festival rival timer
    if (this.festival.active) {
      this.festival.timeRemaining = Math.max(0, this.festival.timeRemaining - dtSeconds);
      this.festival.rivalProgress = Math.min(
        100,
        ((this.festival.duration - this.festival.timeRemaining) / this.festival.duration) * 100
      );
      if (this.festival.timeRemaining <= 0) {
        this.festival.active = false;
        this.audio.play('error');
        this.emit('toast', 'Scholar Cedric finished the festival specimen first! Try again anytime.');
      }
      this.emitState();
    }
  }

  public emitState(): void {
    this.syncWindowHandle();
    this.emit('state');
  }

  private registerWindowHandle(): void {
    const ctrl = this;
    window.game = {
      state: {
        screen: this.screen,
        score: this.badges * 100 + this.coins,
        coins: this.coins,
        badges: this.badges,
        generation: this.generation,
        activeOrderId: this.getActiveOrder().id,
        selectedPlots: [...this.selectedPlots],
        punnettOpen: Boolean(this.activePunnett),
        festivalActive: this.festival.active,
        player: { x: 0, y: 0 },
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.1));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          ctrl.step(dt);
        }
      },
      pause(): void {
        ctrl.paused = true;
      },
      resume(): void {
        ctrl.paused = false;
      },
      startGame(): void {
        ctrl.startGame();
      },
    };
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.badges * 100 + this.coins;
    window.game.state.coins = this.coins;
    window.game.state.badges = this.badges;
    window.game.state.generation = this.generation;
    window.game.state.activeOrderId = this.getActiveOrder().id;
    window.game.state.selectedPlots = [...this.selectedPlots];
    window.game.state.punnettOpen = Boolean(this.activePunnett);
    window.game.state.festivalActive = this.festival.active;
  }

  public destroy(): void {
    this.unsubscribeAutoSave?.();
  }
}
