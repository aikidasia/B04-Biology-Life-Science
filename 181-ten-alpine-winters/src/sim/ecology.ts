import EventEmitter from 'eventemitter3';
import type {
  ConservationPerk,
  CullLevel,
  GameScreen,
  HistoryPoint,
  MeadowZone,
  SeasonalEvent,
  SeasonName,
  SimSnapshot,
  WinterReport,
} from '../types';

export const SEASON_ORDER: SeasonName[] = ['spring', 'autumn', 'winter'];
export const SEASON_DURATION_SEC = 11.5; // Seconds per season at 1x speed
export const TOTAL_WINTERS = 10;

const PERK_POOL: ConservationPerk[] = [
  {
    id: 'willow_restoration',
    name: 'Riparian Willow Restoration',
    summary: '+16% alpine forage regrowth during Spring and Autumn.',
    forageRegenBonus: 0.16,
  },
  {
    id: 'snow_telemetry',
    name: 'Snow-Track Telemetry',
    summary: '+1 maximum active migration blockade (up to 3 meadows).',
    extraBlockade: 1,
  },
  {
    id: 'bark_guards',
    name: 'Sapling Bark Guards',
    summary: '-45% winter bark-stripping damage when deer overgraze.',
    barkResistance: 0.45,
  },
  {
    id: 'wolf_corridors',
    name: 'Ridge Pack Corridors',
    summary: 'Stabilizes wolf winter survival (-22% starvation loss).',
    wolfWinterSurvival: 0.22,
  },
  {
    id: 'rotational_grazing',
    name: 'Rotational Grazing Plan',
    summary: '+15% meadow carrying capacity (K) across all four zones.',
    carryingCapacityBonus: 0.15,
  },
  {
    id: 'windbreak_shelters',
    name: 'Subalpine Windbreaks',
    summary: 'Softens blizzard winter mortality for deer by 20%.',
    deerWinterResilience: 0.2,
  },
];

const SEASONAL_EVENTS: SeasonalEvent[] = [
  {
    id: 'severe_blizzard',
    title: 'Severe Alpine Blizzard',
    description: 'Deep snowpack buries forage and increases winter mortality across exposed ridges.',
    severity: 'danger',
    winterSeverityMult: 1.45,
    isBlizzard: true,
  },
  {
    id: 'forage_blight',
    title: 'Alpine Sedge Blight',
    description: 'Fungal blight slows forage regeneration in one meadow zone this year.',
    severity: 'warning',
    forageRegenMult: 0.72,
    blightZoneIndex: 0,
  },
  {
    id: 'deer_migration',
    title: 'Surprise Deer Migration',
    description: 'Neighboring valley snow pushes +32 deer into your meadows. Watch forage levels!',
    severity: 'warning',
    deerInflux: 32,
  },
  {
    id: 'predator_illness',
    title: 'Pack Distemper Outbreak',
    description: 'Illness weakens the wolf packs, elevating wolf mortality this year.',
    severity: 'danger',
    wolfMortalityMult: 1.55,
  },
  {
    id: 'early_thaw',
    title: 'Lush Spring Snowmelt',
    description: 'Abundant snowmelt supercharges alpine wildflowers (+25% forage regrowth).',
    severity: 'info',
    forageRegenMult: 1.25,
  },
  {
    id: 'wolf_dispersal',
    title: 'Ridge Wolf Dispersal',
    description: 'A roaming pack of +5 wolves crosses the high pass into the valley.',
    severity: 'info',
    wolfInflux: 5,
  },
];

function createInitialZones(): MeadowZone[] {
  return [
    { id: 'north_basin', name: 'North Basin', nx: 0.30, ny: 0.30, forage: 80, blockaded: false, blighted: false, barkDamage: 0 },
    { id: 'east_bench', name: 'East Bench', nx: 0.69, ny: 0.30, forage: 76, blockaded: false, blighted: false, barkDamage: 0 },
    { id: 'west_glade', name: 'West Glade', nx: 0.33, ny: 0.60, forage: 78, blockaded: false, blighted: false, barkDamage: 0 },
    { id: 'south_flats', name: 'South Flats', nx: 0.67, ny: 0.60, forage: 82, blockaded: false, blighted: false, barkDamage: 0 },
  ];
}

export class EcologySim extends EventEmitter {
  public screen: GameScreen = 'title';
  public winter = 1;
  public seasonIndex = 0; // 0: spring, 1: autumn, 2: winter
  public seasonProgress = 0; // 0..1

  // Continuous populations for smooth Lotka-Volterra integration
  public wolves = 18;
  public deer = 128;
  public zones: MeadowZone[] = createInitialZones();

  public wolfCull: CullLevel = 0;
  public deerCull: CullLevel = 0;
  public perks: ConservationPerk[] = [];
  public activeEvent: SeasonalEvent | null = null;
  public barkStripping = false;
  public paused = false;
  public speed: 1 | 2 = 1;

  public score = 0;
  public bestWinters = 0;
  public collapseReason: string | null = null;
  public lastReport: WinterReport | null = null;
  public history: HistoryPoint[] = [];

  private winterStartTotalPop = 146;
  private barkStrippingThisWinter = false;
  private cullAppliedThisYear = false;
  private historySampleAccum = 0;
  private rngState = 1812026;

  constructor(bestWinters = 0) {
    super();
    this.bestWinters = bestWinters;
    this.recordHistoryPoint();
  }

  private nextRand(): number {
    // Deterministic Lehmer PRNG for reproducible playtesting
    this.rngState = (this.rngState * 48271) % 2147483647;
    return (this.rngState - 1) / 2147483646;
  }

  public get season(): SeasonName {
    return SEASON_ORDER[this.seasonIndex];
  }

  public get meanForage(): number {
    const sum = this.zones.reduce((acc, z) => acc + z.forage, 0);
    return sum / this.zones.length;
  }

  public get maxBlockades(): number {
    const extra = this.perks.reduce((acc, p) => acc + (p.extraBlockade ?? 0), 0);
    return Math.min(3, 2 + extra);
  }

  public get activeBlockades(): number {
    return this.zones.filter((z) => z.blockaded).length;
  }

  public get carryingCapacity(): number {
    const kBonus = 1 + this.perks.reduce((acc, p) => acc + (p.carryingCapacityBonus ?? 0), 0);
    // Base carrying capacity K scales linearly with mean meadow forage (0..100%)
    return Math.max(25, (this.meanForage / 100) * 230 * kBonus);
  }

  public reset(startPlaying = false): void {
    this.screen = startPlaying ? 'playing' : 'title';
    this.winter = 1;
    this.seasonIndex = 0;
    this.seasonProgress = 0;
    this.wolves = 18;
    this.deer = 128;
    this.zones = createInitialZones();
    this.wolfCull = 0;
    this.deerCull = 0;
    this.perks = [];
    this.activeEvent = {
      id: 'spring_opening',
      title: 'Year 1 Spring Survey',
      description: 'Snow-track counts look balanced. Protect vulnerable meadows and adjust culls before winter.',
      severity: 'info',
    };
    this.barkStripping = false;
    this.barkStrippingThisWinter = false;
    this.cullAppliedThisYear = false;
    this.paused = false;
    this.speed = 1;
    this.score = 0;
    this.collapseReason = null;
    this.lastReport = null;
    this.history = [];
    this.historySampleAccum = 0;
    this.rngState = 1812026;
    this.winterStartTotalPop = this.wolves + this.deer;
    this.recordHistoryPoint();
    this.emit('state', this.getSnapshot());
    this.emit('season-changed', this.season, this.winter);
  }

  public startGame(): void {
    if (this.screen === 'title') {
      this.reset(true);
    }
  }

  public setCull(species: 'wolf' | 'deer', level: CullLevel): void {
    if (species === 'wolf') this.wolfCull = level;
    else this.deerCull = level;
    this.emit('state', this.getSnapshot());
  }

  public toggleBlockade(zoneIndex: number): boolean {
    const z = this.zones[zoneIndex];
    if (!z) return false;
    if (z.blockaded) {
      z.blockaded = false;
    } else {
      if (this.activeBlockades >= this.maxBlockades) {
        // Rotate oldest blockaded zone off so tapping always feels responsive
        const firstActive = this.zones.find((item) => item.blockaded);
        if (firstActive) firstActive.blockaded = false;
      }
      z.blockaded = true;
    }
    this.emit('blockade-changed', zoneIndex, z.blockaded);
    this.emit('state', this.getSnapshot());
    return z.blockaded;
  }

  public togglePause(): void {
    if (this.screen !== 'playing') return;
    this.paused = !this.paused;
    this.emit('state', this.getSnapshot());
  }

  public toggleSpeed(): void {
    this.speed = this.speed === 1 ? 2 : 1;
    this.emit('state', this.getSnapshot());
  }

  /** Advance directly to the end of the current season (running the ecological math smoothly in substeps) */
  public skipCurrentSeason(): void {
    if (this.screen !== 'playing') return;
    const remainingSec = Math.max(0.1, (1 - this.seasonProgress) * SEASON_DURATION_SEC + 0.05);
    const step = 0.25;
    let left = remainingSec;
    while (left > 0 && this.screen === 'playing') {
      const dt = Math.min(step, left);
      this.stepSimulation(dt, true);
      left -= dt;
    }
    this.emit('state', this.getSnapshot());
  }

  public choosePerkAndContinue(perkId: string | null): void {
    if (this.screen !== 'report') return;
    if (perkId && this.lastReport) {
      const chosen = this.lastReport.perkChoices.find((p) => p.id === perkId);
      if (chosen && !this.perks.some((p) => p.id === chosen.id)) {
        this.perks.push(chosen);
        this.emit('perk-chosen', chosen);
      }
    }

    if (this.winter >= TOTAL_WINTERS) {
      this.screen = 'victory';
      this.bestWinters = Math.max(this.bestWinters, TOTAL_WINTERS);
      this.emit('victory', this.getSnapshot());
      this.emit('state', this.getSnapshot());
      return;
    }

    this.winter += 1;
    this.seasonIndex = 0;
    this.seasonProgress = 0;
    this.cullAppliedThisYear = false;
    this.barkStripping = false;
    this.barkStrippingThisWinter = false;
    this.screen = 'playing';

    this.rollYearlyEvent();
    this.emit('season-changed', this.season, this.winter);
    this.emit('state', this.getSnapshot());
  }

  public step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const scaled = Math.min(dtSeconds, 0.25) * this.speed;
    this.stepSimulation(scaled, false);
  }

  /** Deterministic step usable by window.game.sim() even if paused */
  public stepForced(dtSeconds: number): void {
    if (this.screen !== 'playing') return;
    let remaining = dtSeconds;
    while (remaining > 0 && this.screen === 'playing') {
      const dt = Math.min(0.1, remaining);
      this.stepSimulation(dt, true);
      remaining -= dt;
    }
    this.emit('state', this.getSnapshot());
  }

  private stepSimulation(dt: number, silent = false): void {
    const seasonFraction = dt / SEASON_DURATION_SEC;
    this.seasonProgress += seasonFraction;

    // Integrate coupled Lotka-Volterra + Carrying Capacity ODE over this fraction of a season
    this.integrateEcology(seasonFraction);

    // Sample population trend graph
    this.historySampleAccum += seasonFraction;
    if (this.historySampleAccum >= 0.18) {
      this.historySampleAccum = 0;
      this.recordHistoryPoint();
    }

    // Check ecological collapse conditions
    if (this.checkCollapse()) {
      return;
    }

    // Season transition
    if (this.seasonProgress >= 1) {
      this.seasonProgress -= 1;
      this.advanceSeason();
    }

    if (!silent) {
      this.emit('state', this.getSnapshot());
    }
  }

  private integrateEcology(dSeason: number): void {
    const season = this.season;
    const ev = this.activeEvent;

    const foragePerk = 1 + this.perks.reduce((a, p) => a + (p.forageRegenBonus ?? 0), 0);
    const barkResist = 1 - Math.min(0.75, this.perks.reduce((a, p) => a + (p.barkResistance ?? 0), 0));
    const wolfSurvBonus = 1 - Math.min(0.55, this.perks.reduce((a, p) => a + (p.wolfWinterSurvival ?? 0), 0));
    const deerResilBonus = 1 - Math.min(0.5, this.perks.reduce((a, p) => a + (p.deerWinterResilience ?? 0), 0));

    const eventForageMult = ev?.forageRegenMult ?? 1;
    const eventWolfMort = ev?.wolfMortalityMult ?? 1;
    const eventWinterSev = season === 'winter' ? (ev?.winterSeverityMult ?? 1) : 1;

    // 1. Update each meadow zone's forage (Carrying Capacity K)
    // Distribute deer grazing pressure across zones; blockaded zones deflect 72% of grazing
    const weights = this.zones.map((z) => {
      const access = z.blockaded ? 0.28 : 1.0;
      return access * (0.35 + 0.65 * (z.forage / 100));
    });
    const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

    let overgrazedZones = 0;
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i];
      const localDeerShare = this.deer * (weights[i] / totalWeight);

      // Logistic forage regeneration during Spring (strong) & Autumn (moderate), dormant in Winter
      const baseRegen = season === 'spring' ? 42 : season === 'autumn' ? 20 : 2.5;
      const blightMult = z.blighted ? 0.45 : 1.0;
      const blockadeBoost = z.blockaded ? 1.32 : 1.0;
      const barkPenalty = Math.max(0.45, 1 - z.barkDamage * 0.55);
      const regen = baseRegen * foragePerk * eventForageMult * blightMult * blockadeBoost * barkPenalty * (1 - z.forage / 105);

      // Grazing depletion proportional to local deer density
      const grazeRate = season === 'winter' ? 0.46 : 0.36;
      const grazing = localDeerShare * grazeRate;

      // Winter bark-stripping when deer crowd a depleted meadow (< 36% forage)
      let barkLoss = 0;
      if (season === 'winter' && z.forage < 36 && localDeerShare > 22) {
        overgrazedZones++;
        barkLoss = (localDeerShare - 20) * 0.42 * barkResist;
        z.barkDamage = Math.min(1, z.barkDamage + 0.35 * dSeason * barkResist);
      } else if (season === 'spring') {
        z.barkDamage = Math.max(0, z.barkDamage - 0.35 * dSeason);
      }

      z.forage = Math.max(0, Math.min(100, z.forage + (regen - grazing - barkLoss) * dSeason));
    }

    const wasBark = this.barkStripping;
    this.barkStripping = overgrazedZones > 0 || (season === 'winter' && this.meanForage < 32 && this.deer > 105);
    if (this.barkStripping) {
      this.barkStrippingThisWinter = true;
      if (!wasBark) {
        this.emit('warning', 'Winter Bark-Stripping! Overgrazed deer are stripping sapling bark.');
      }
    }

    // 2. Coupled Lotka-Volterra + Logistic Carrying Capacity for Deer (Prey) and Wolves (Predators)
    const D = Math.max(0.1, this.deer);
    const W = Math.max(0.1, this.wolves);
    const K = this.carryingCapacity;
    const forageRatio = this.meanForage / 100;

    // Holling Type II functional response: kills per wolf per season
    const attackRate = season === 'winter' ? 0.015 : 0.011;
    const handlingTime = 0.0055;
    const predationPerWolf = (attackRate * D) / (1 + attackRate * handlingTime * D);
    const totalPredation = predationPerWolf * W;

    // Deer intrinsic growth (spring fawning, autumn browsing, winter starvation pressure)
    let deerGrowth = 0;
    if (season === 'spring') {
      deerGrowth = 0.64 * D * (1 - D / (K * 1.25));
    } else if (season === 'autumn') {
      deerGrowth = 0.28 * D * (1 - D / (K * 1.1));
    } else {
      // Winter: no births; starvation rises sharply when D > K or forage < 35%
      const foodDeficit = Math.max(0, (D / K) - 0.78);
      const famineFactor = forageRatio < 0.32 ? (0.32 - forageRatio) * 1.75 : 0;
      const winterMort = (0.07 + foodDeficit * 0.36 + famineFactor) * eventWinterSev * deerResilBonus;
      deerGrowth = -winterMort * D;
    }

    // Wolves: numerical response from predation minus natural/winter mortality
    const conversion = season === 'spring' ? 0.21 : season === 'autumn' ? 0.13 : 0.07;
    const baseWolfMort = season === 'winter' ? 0.22 * eventWinterSev * wolfSurvBonus : 0.12;
    const wolfStarve = D < 55 ? ((55 - D) / 55) * 0.34 : 0;
    const wolfGrowth = conversion * totalPredation - (baseWolfMort * eventWolfMort + wolfStarve) * W;

    this.deer = Math.max(0, Math.min(340, this.deer + (deerGrowth - totalPredation) * dSeason));
    this.wolves = Math.max(0, Math.min(80, this.wolves + wolfGrowth * dSeason));
  }

  private advanceSeason(): void {
    this.recordHistoryPoint();

    // Apply Autumn/Winter wildlife management culls when entering Winter
    if (this.seasonIndex === 1 && !this.cullAppliedThisYear) {
      this.applyManagementCulls();
      this.cullAppliedThisYear = true;
    }

    if (this.seasonIndex < 2) {
      this.seasonIndex += 1;
      if (this.season === 'winter') {
        this.winterStartTotalPop = Math.max(1, this.wolves + this.deer);
        if (this.activeEvent?.isBlizzard) {
          this.emit('blizzard-start');
        }
      }
      this.emit('season-changed', this.season, this.winter);
    } else {
      // End of Winter -> Winter Report Card
      this.finishWinter();
    }
  }

  private applyManagementCulls(): void {
    const cullFractions: Record<CullLevel, number> = { 0: 0, 1: 0.14, 2: 0.28, 3: 0.48 };
    const wFrac = cullFractions[this.wolfCull];
    const dFrac = cullFractions[this.deerCull];
    if (wFrac > 0) {
      this.wolves = Math.max(0, this.wolves * (1 - wFrac));
    }
    if (dFrac > 0) {
      this.deer = Math.max(0, this.deer * (1 - dFrac));
    }
  }

  private checkCollapse(): boolean {
    if (this.wolves < 1.5) {
      this.triggerCollapse(
        'Wolf Pack Extinction — Without apex predators, deer herds will explode unchecked and strip the alpine valley bare.'
      );
      return true;
    }
    if (this.deer < 12) {
      this.triggerCollapse(
        'Deer Herd Collapse — Too few prey remain to sustain the valley’s wolf packs through another mountain winter.'
      );
      return true;
    }
    if (this.meanForage < 10) {
      this.triggerCollapse(
        'Meadow Forage Collapse — Severe overgrazing and winter bark-stripping exhausted the valley’s carrying capacity (K).'
      );
      return true;
    }
    return false;
  }

  private triggerCollapse(reason: string): void {
    this.screen = 'gameover';
    this.collapseReason = reason;
    this.bestWinters = Math.max(this.bestWinters, this.winter - 1);
    this.recordHistoryPoint();
    this.emit('collapse', this.getSnapshot());
    this.emit('state', this.getSnapshot());
  }

  private finishWinter(): void {
    const wolves = Math.round(this.wolves);
    const deer = Math.round(this.deer);
    const forage = Math.round(this.meanForage);
    const endPop = wolves + deer;
    const survivalRate = Math.min(100, Math.max(15, Math.round((endPop / Math.max(1, this.winterStartTotalPop)) * 100)));

    const wolfTarget: [number, number] = [10, 28];
    const deerTarget: [number, number] = [80, 175];
    const forageTarget = 52;

    const wolfMet = wolves >= wolfTarget[0] && wolves <= wolfTarget[1];
    const deerMet = deer >= deerTarget[0] && deer <= deerTarget[1];
    const forageMet = forage >= forageTarget;
    const targetsMet = (wolfMet ? 1 : 0) + (deerMet ? 1 : 0) + (forageMet ? 1 : 0);

    let grade: WinterReport['grade'] = 'C';
    if (targetsMet === 3 && forage >= 65 && !this.barkStrippingThisWinter) grade = 'A+';
    else if (targetsMet === 3) grade = 'A';
    else if (targetsMet === 2) grade = 'B';
    else if (targetsMet === 1) grade = 'C';
    else grade = 'D';

    let note = 'Balanced wolf predation kept deer near carrying capacity (K), allowing alpine meadows to endure winter intact.';
    if (this.barkStrippingThisWinter) {
      note = 'High deer density triggered winter bark-stripping. Ease wolf culls or blockade stressed meadows next spring.';
    } else if (wolves < wolfTarget[0]) {
      note = 'Wolf numbers dipped low—watch for a spring deer boom that could overgraze the meadows.';
    } else if (deer > deerTarget[1]) {
      note = 'Deer herd is overshooting meadow capacity. Consider a light deer cull and rotating timber blockades.';
    } else if (forage < forageTarget) {
      note = 'Forage reserves are thin. Rotate migration blockades onto depleted meadows during spring regrowth.';
    } else if (wolves > wolfTarget[1]) {
      note = 'Large wolf packs are pressing hard on the deer herd—a light wolf quota may stabilize next winter.';
    }

    // Score & Momentum Perks
    this.score += targetsMet * 120 + Math.round(forage * 1.5) + (grade === 'A+' ? 100 : 0);
    this.bestWinters = Math.max(this.bestWinters, this.winter);

    const remainingPerks = PERK_POOL.filter((p) => !this.perks.some((owned) => owned.id === p.id));
    let perkChoices: ConservationPerk[] = [];
    if (targetsMet >= 2 && remainingPerks.length > 0 && this.winter < TOTAL_WINTERS) {
      const shuffled = [...remainingPerks].sort(() => this.nextRand() - 0.5);
      perkChoices = shuffled.slice(0, 2);
    }

    this.lastReport = {
      winter: this.winter,
      wolves,
      deer,
      forage,
      survivalRate,
      wolfTarget,
      deerTarget,
      forageTarget,
      wolfMet,
      deerMet,
      forageMet,
      targetsMet,
      grade,
      note,
      barkStrippingOccurred: this.barkStrippingThisWinter,
      perkChoices,
    };

    this.screen = 'report';
    this.emit('winter-report', this.lastReport);
    this.emit('state', this.getSnapshot());
  }

  private rollYearlyEvent(): void {
    // Clear previous zone blights
    for (const z of this.zones) z.blighted = false;

    const idx = Math.floor(this.nextRand() * SEASONAL_EVENTS.length);
    const template = SEASONAL_EVENTS[idx];
    const ev: SeasonalEvent = { ...template };

    if (ev.id === 'forage_blight') {
      const zi = Math.floor(this.nextRand() * this.zones.length);
      ev.blightZoneIndex = zi;
      this.zones[zi].blighted = true;
      ev.description = `Fungal blight slows forage regrowth in ${this.zones[zi].name} this year.`;
    }
    if (ev.deerInflux) {
      this.deer = Math.min(320, this.deer + ev.deerInflux);
    }
    if (ev.wolfInflux) {
      this.wolves = Math.min(75, this.wolves + ev.wolfInflux);
    }

    this.activeEvent = ev;
    this.emit('event-triggered', ev);
  }

  private recordHistoryPoint(): void {
    const time = (this.winter - 1) + (this.seasonIndex + this.seasonProgress) / 3;
    this.history.push({
      time,
      wolves: Number(this.wolves.toFixed(1)),
      deer: Number(this.deer.toFixed(1)),
      forage: Number(this.meanForage.toFixed(1)),
    });
    if (this.history.length > 180) {
      this.history.shift();
    }
  }

  public getSnapshot(): SimSnapshot {
    return {
      screen: this.screen,
      winter: this.winter,
      season: this.season,
      seasonProgress: this.seasonProgress,
      wolves: Math.round(this.wolves),
      deer: Math.round(this.deer),
      forage: Math.round(this.meanForage),
      carryingCapacity: Math.round(this.carryingCapacity),
      wolfCull: this.wolfCull,
      deerCull: this.deerCull,
      maxBlockades: this.maxBlockades,
      activeBlockades: this.activeBlockades,
      zones: this.zones.map((z) => ({ ...z })),
      history: this.history,
      activeEvent: this.activeEvent,
      barkStripping: this.barkStripping,
      perks: [...this.perks],
      score: this.score,
      bestWinters: this.bestWinters,
      paused: this.paused,
      speed: this.speed,
      collapseReason: this.collapseReason,
      lastReport: this.lastReport,
    };
  }
}
