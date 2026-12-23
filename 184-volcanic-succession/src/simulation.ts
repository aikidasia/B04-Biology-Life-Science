import {
  BASE_YEARS_PER_SECOND,
  COLUMN_COUNT,
  MAX_YEARS,
  SPECIES,
  SPECIES_ORDER,
} from './config';
import {
  EcologySnapshot,
  IslandColumn,
  ScenarioId,
  SpeciesId,
  SuccessionStage,
  WeatherKind,
} from './types';

export interface SimEventCallback {
  onStageChange?: (stage: SuccessionStage) => void;
  onEventStart?: (kind: 'rain' | 'ash' | 'beetle' | 'fire', message: string, colIndex?: number) => void;
  onComplete?: (snapshot: EcologySnapshot) => void;
}

export class EcologySimulation {
  public scenario: ScenarioId = 'primary';
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public year = 0;
  public speed = 1;
  public selectedSpecies: SpeciesId = 'lichen';
  public weather: WeatherKind = 'sunny';
  public weatherTimer = 14;
  public activeEvent: string | null = null;
  public eventBannerTimer = 0;
  public columns: IslandColumn[] = [];
  public completedNotified = false;
  public faunaCount = 0;

  private lastStage: SuccessionStage = 'Bare Basalt';
  private nextHazardTimer = 18;
  private rngState = 1337;
  private callbacks: SimEventCallback;

  constructor(callbacks: SimEventCallback = {}) {
    this.callbacks = callbacks;
    this.reset('primary', 'title');
  }

  private rand(): number {
    // Deterministic Mulberry32-style PRNG for repeatable sim() tests
    this.rngState |= 0;
    this.rngState = (this.rngState + 0x6d2b79f5) | 0;
    let t = Math.imul(this.rngState ^ (this.rngState >>> 15), 1 | this.rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  public reset(scenario: ScenarioId, screen: 'title' | 'playing' = 'playing'): void {
    this.scenario = scenario;
    this.screen = screen;
    this.year = 0;
    this.speed = 1;
    this.weather = 'sunny';
    this.weatherTimer = 14;
    this.activeEvent = null;
    this.eventBannerTimer = 0;
    this.completedNotified = false;
    this.nextHazardTimer = scenario === 'primary' ? 22 : 16;
    this.rngState = scenario === 'primary' ? 18401 : 18402;
    this.selectedSpecies = scenario === 'primary' ? 'lichen' : 'grass';

    this.columns = [];
    for (let i = 0; i < COLUMN_COUNT; i++) {
      const xNorm = i / (COLUMN_COUNT - 1);
      // Smooth volcanic island dome with gentle ridge contour
      const arch = Math.sin(xNorm * Math.PI);
      const ridge =
        Math.pow(arch, 0.72) * 0.78 +
        Math.sin(xNorm * Math.PI * 3.0) * 0.08 * arch +
        Math.cos(xNorm * Math.PI * 2.0 - 0.5) * 0.06 * arch;
      const elevationNorm = Math.max(0.08, Math.min(1, ridge));

      const isSecondary = scenario === 'secondary';
      const snagSpot =
        isSecondary &&
        i >= 3 &&
        i <= COLUMN_COUNT - 4 &&
        (i % 3 === 1 || i === 12);

      this.columns.push({
        index: i,
        xNorm,
        elevationNorm,
        soilDepth: isSecondary ? 42 + this.rand() * 10 : 0,
        nutrients: isSecondary ? 64 + this.rand() * 14 : 3,
        moisture: isSecondary ? 52 : 36,
        shade: 0,
        lichen: isSecondary ? 0.25 + this.rand() * 0.25 : 0,
        grass: isSecondary && i % 4 === 0 ? 0.12 : 0,
        shrub: 0,
        pine: 0,
        oak: 0,
        hasSnag: snagSpot,
        burnTimer: 0,
        beetleTimer: 0,
      });
    }

    this.lastStage = this.computeStage();
  }

  public getMaxSoilDepth(): number {
    let m = 0;
    for (const c of this.columns) {
      if (c.soilDepth > m) m = c.soilDepth;
    }
    return m;
  }

  public disperseAt(
    xNorm: number,
    speciesId: SpeciesId = this.selectedSpecies
  ): { ok: boolean; reason?: string; colIndex: number } {
    const clamped = Math.max(0, Math.min(1, xNorm));
    const idx = Math.round(clamped * (COLUMN_COUNT - 1));
    const col = this.columns[idx];
    const spec = SPECIES[speciesId];

    if (col.burnTimer > 0.2) {
      return { ok: false, reason: 'Ground is still smoldering from spot fire!', colIndex: idx };
    }

    if (col.soilDepth + 0.5 < spec.minSoil) {
      const hint =
        spec.minSoil <= 12
          ? 'Disperse Lichens & Moss first to weather basalt.'
          : `Needs ${spec.minSoil}% soil (here: ${Math.round(col.soilDepth)}%).`;
      return { ok: false, reason: hint, colIndex: idx };
    }

    if (!spec.shadeTolerant && col.shade > 78 && speciesId === 'grass') {
      return {
        ok: false,
        reason: 'Too shaded for Meadow Grass — try shade-tolerant Climax Oaks!',
        colIndex: idx,
      };
    }

    // Plant on target column and lightly dust immediate neighbors
    const targets = [idx, idx - 1, idx + 1];
    let plantedAny = false;
    for (let t = 0; t < targets.length; t++) {
      const ci = targets[t];
      if (ci < 0 || ci >= COLUMN_COUNT) continue;
      const c = this.columns[ci];
      if (c.burnTimer > 0.2) continue;
      if (c.soilDepth + 0.5 < spec.minSoil) continue;

      const boost = t === 0 ? 0.22 : 0.08;
      if (c[speciesId] < 0.96) {
        c[speciesId] = Math.min(1, Math.max(c[speciesId], t === 0 ? 0.14 : 0.06) + boost * 0.55);
        plantedAny = true;
      }
      if (speciesId === 'lichen') {
        // Immediate tiny pioneer weathering kick so player feels instant feedback
        c.soilDepth = Math.min(100, c.soilDepth + (t === 0 ? 1.4 : 0.45));
        c.nutrients = Math.min(100, c.nutrients + (t === 0 ? 1.2 : 0.4));
      }
    }

    return { ok: plantedAny, reason: plantedAny ? undefined : 'Already dense here!', colIndex: idx };
  }

  public triggerEvent(kind: 'rain' | 'ash' | 'beetle' | 'fire'): void {
    if (kind === 'rain') {
      this.weather = 'rain';
      this.weatherTimer = 10;
      this.activeEvent = 'Rainstorm: Moisture surges, accelerating weathering and growth!';
      this.eventBannerTimer = 6.5;
      this.callbacks.onEventStart?.('rain', this.activeEvent);
    } else if (kind === 'ash') {
      this.weather = 'ash';
      this.weatherTimer = 9;
      this.activeEvent = 'Heavy Ash Fall: Sunlight dimmed, slowing photosynthesis temporarily.';
      this.eventBannerTimer = 6.5;
      this.callbacks.onEventStart?.('ash', this.activeEvent);
    } else if (kind === 'beetle') {
      // Target columns with pines or shrubs
      const candidates = this.columns.filter((c) => c.pine > 0.25 || c.shrub > 0.35);
      if (candidates.length === 0) return;
      const pick = candidates[Math.floor(this.rand() * candidates.length)];
      const span = 2;
      for (let i = Math.max(0, pick.index - span); i <= Math.min(COLUMN_COUNT - 1, pick.index + span); i++) {
        this.columns[i].beetleTimer = 7.5;
      }
      this.activeEvent = 'Bark Beetle Swarm: Hungry beetles are stressing saplings & pine clusters!';
      this.eventBannerTimer = 6.5;
      this.callbacks.onEventStart?.('beetle', this.activeEvent, pick.index);
    } else if (kind === 'fire') {
      const candidates = this.columns.filter((c) => c.pine > 0.3 || c.shrub > 0.4 || c.grass > 0.5);
      if (candidates.length === 0) return;
      const pick = candidates[Math.floor(this.rand() * candidates.length)];
      for (let i = Math.max(0, pick.index - 1); i <= Math.min(COLUMN_COUNT - 1, pick.index + 1); i++) {
        this.columns[i].burnTimer = 4.2;
      }
      this.activeEvent = 'Lightning Spot Fire: Localized blaze tests woodland recovery speed!';
      this.eventBannerTimer = 6.5;
      this.callbacks.onEventStart?.('fire', this.activeEvent, pick.index);
    }
  }

  public step(realDeltaSeconds: number): void {
    if (this.screen !== 'playing') return;

    const dt = Math.min(realDeltaSeconds, 0.1);
    if (this.eventBannerTimer > 0) {
      this.eventBannerTimer = Math.max(0, this.eventBannerTimer - dt);
      if (this.eventBannerTimer === 0) {
        this.activeEvent = null;
      }
    }

    if (this.speed <= 0) return;

    const simYears = dt * BASE_YEARS_PER_SECOND * this.speed;
    if (this.year < MAX_YEARS) {
      this.year = Math.min(MAX_YEARS, this.year + simYears);
    }

    // Secondary succession rebounds ~5x faster on intact ash-enriched soil
    const scenarioPace = this.scenario === 'secondary' ? 2.8 : 1.0;

    // Weather cycle
    this.weatherTimer -= dt * Math.min(this.speed, 3);
    if (this.weatherTimer <= 0) {
      const r = this.rand();
      if (this.weather !== 'sunny') {
        this.weather = 'sunny';
        this.weatherTimer = 11 + this.rand() * 8;
      } else if (r < 0.56) {
        this.triggerEvent('rain');
      } else if (r < 0.85) {
        this.triggerEvent('ash');
      } else {
        this.weather = 'sunny';
        this.weatherTimer = 10;
      }
    }

    // Ecological hazards (beetle swarms & lightning spot fires)
    this.nextHazardTimer -= dt * Math.min(this.speed, 2.5);
    if (this.nextHazardTimer <= 0 && this.year > 12 && this.year < MAX_YEARS - 8) {
      const hasWoody = this.columns.some((c) => c.pine > 0.3 || c.shrub > 0.4);
      if (hasWoody) {
        if (this.rand() < 0.55) {
          this.triggerEvent('beetle');
        } else {
          this.triggerEvent('fire');
        }
      }
      this.nextHazardTimer = 20 + this.rand() * 14;
    }

    const sunFactor = this.weather === 'ash' ? 0.45 : this.weather === 'rain' ? 0.85 : 1.0;
    const rainBoost = this.weather === 'rain' ? 1.55 : 1.0;

    // Update each column
    for (let i = 0; i < COLUMN_COUNT; i++) {
      const c = this.columns[i];

      // Moisture & nutrients drift
      const targetMoisture = this.weather === 'rain' ? 92 : this.weather === 'ash' ? 42 : 52 + c.shade * 0.28;
      c.moisture += (targetMoisture - c.moisture) * Math.min(1, simYears * 0.35);

      // Compute canopy shade from trees & shrubs
      c.shade = Math.min(100, c.oak * 64 + c.pine * 46 + c.shrub * 18);

      // Handle spot fire
      if (c.burnTimer > 0) {
        const extinguishRate = this.weather === 'rain' ? 2.4 : 1.0;
        c.burnTimer = Math.max(0, c.burnTimer - dt * extinguishRate * Math.max(1, this.speed * 0.5));
        const burnLoss = simYears * 0.32;
        c.grass = Math.max(0, c.grass - burnLoss * 1.4);
        c.shrub = Math.max(0, c.shrub - burnLoss * 1.1);
        c.pine = Math.max(0, c.pine - burnLoss * 0.9);
        c.oak = Math.max(0, c.oak - burnLoss * 0.35); // Thick oak bark resists fire better
        // Ash enriches soil after fire
        c.nutrients = Math.min(100, c.nutrients + simYears * 4.5);
        continue;
      }

      // Handle beetle swarm (worse in pine monocultures without oak diversity)
      if (c.beetleTimer > 0) {
        c.beetleTimer = Math.max(0, c.beetleTimer - dt * Math.max(1, this.speed * 0.45));
        const resilience = 1 - c.oak * 0.55;
        c.pine = Math.max(0.08, c.pine - simYears * 0.14 * resilience);
        c.shrub = Math.max(0.05, c.shrub - simYears * 0.06 * resilience);
      }

      // Weathering & soil building from living plants
      const weatherBonus = rainBoost * (this.scenario === 'secondary' ? 1.55 : 1.0);
      const soilGain =
        (c.lichen * SPECIES.lichen.soilBuildRate +
          c.grass * SPECIES.grass.soilBuildRate +
          c.shrub * SPECIES.shrub.soilBuildRate +
          c.pine * SPECIES.pine.soilBuildRate +
          c.oak * SPECIES.oak.soilBuildRate) *
        simYears *
        0.55 *
        weatherBonus;

      c.soilDepth = Math.min(100, c.soilDepth + soilGain);

      const nutrientGain =
        (c.lichen * SPECIES.lichen.nutrientRate +
          c.grass * SPECIES.grass.nutrientRate +
          c.shrub * SPECIES.shrub.nutrientRate +
          c.pine * SPECIES.pine.nutrientRate +
          c.oak * SPECIES.oak.nutrientRate) *
        simYears *
        0.48 *
        rainBoost;
      c.nutrients = Math.min(100, c.nutrients + nutrientGain);

      // Ash fall adds trace volcanic minerals slowly
      if (this.weather === 'ash') {
        c.nutrients = Math.min(100, c.nutrients + simYears * 0.6);
      }

      // Growth of existing plants
      const nutrientMult = 0.65 + (c.nutrients / 100) * 0.65;
      const moistureMult = 0.65 + (c.moisture / 100) * 0.55;

      for (const spId of SPECIES_ORDER) {
        const val = c[spId];
        if (val <= 0) continue;
        const spec = SPECIES[spId];
        let lightMult = sunFactor;
        if (!spec.shadeTolerant && c.shade > 55) {
          lightMult *= Math.max(0.2, 1 - (c.shade - 55) / 65);
        }
        // Shade-tolerant oaks thrive under pine/shrub nurse canopy
        if (spId === 'oak' && c.shade > 20) {
          lightMult *= 1.18;
        }
        const grow = spec.growthRate * simYears * scenarioPace * nutrientMult * moistureMult * lightMult;
        c[spId] = Math.min(1, val + grow);
      }

      // Shade-intolerant grasses gently thin under dense mature oak canopy
      if (c.oak > 0.7 && c.grass > 0.35) {
        c.grass = Math.max(0.32, c.grass - simYears * 0.04);
      }

      // Charred snags naturally decay once mature forest takes over
      if (c.hasSnag && (c.pine > 0.72 || c.oak > 0.55)) {
        c.hasSnag = false;
      }
    }

    // Natural lateral seed dispersal between adjacent columns
    for (let i = 0; i < COLUMN_COUNT; i++) {
      const src = this.columns[i];
      for (const spId of SPECIES_ORDER) {
        if (src[spId] < 0.45) continue;
        const spec = SPECIES[spId];
        const spreadProb = simYears * 0.14 * (this.scenario === 'secondary' ? 2.1 : 1.0);
        if (this.rand() < spreadProb) {
          const dir = this.rand() < 0.5 ? -1 : 1;
          const ni = i + dir;
          if (ni >= 0 && ni < COLUMN_COUNT) {
            const dst = this.columns[ni];
            if (dst.burnTimer <= 0 && dst[spId] < 0.05 && dst.soilDepth >= spec.minSoil) {
              dst[spId] = 0.08;
            }
          }
        }
      }
    }

    // Stage transition check
    const newStage = this.computeStage();
    if (newStage !== this.lastStage) {
      this.lastStage = newStage;
      this.callbacks.onStageChange?.(newStage);
    }

    // Check Year 150 completion
    if (this.year >= MAX_YEARS && !this.completedNotified) {
      this.completedNotified = true;
      this.callbacks.onComplete?.(this.getSnapshot());
    }
  }

  public computeStage(): SuccessionStage {
    const { avgSoil, canopyCover, oakCoverage, plantPresence, grassShrubAvg } = this.computeMetrics();
    if (oakCoverage >= 0.32 && canopyCover >= 62) {
      return 'Climax Woodland';
    }
    if (canopyCover >= 32) {
      return 'Young Woodland';
    }
    if (avgSoil >= 22 && grassShrubAvg >= 0.16) {
      return 'Meadow & Shrubs';
    }
    if (plantPresence >= 0.08 && (this.scenario === 'primary' || this.year > 0.5 || canopyCover >= 6)) {
      return 'Pioneer Stage';
    }
    return this.scenario === 'secondary' ? 'Charred Remnant' : 'Bare Basalt';
  }

  private computeMetrics() {
    let soilSum = 0;
    let nutSum = 0;
    let canopySum = 0;
    let oakSum = 0;
    let plantCount = 0;
    const guildTotals: Record<SpeciesId, number> = {
      lichen: 0,
      grass: 0,
      shrub: 0,
      pine: 0,
      oak: 0,
    };

    for (const c of this.columns) {
      soilSum += c.soilDepth;
      nutSum += c.nutrients;
      const colCanopy = Math.min(
        100,
        c.lichen * 8 + c.grass * 16 + c.shrub * 28 + c.pine * 58 + c.oak * 78
      );
      canopySum += colCanopy;
      oakSum += c.oak;
      for (const sp of SPECIES_ORDER) {
        guildTotals[sp] += c[sp];
        if (c[sp] > 0.08) plantCount++;
      }
    }

    const avgSoil = soilSum / COLUMN_COUNT;
    const avgNutrients = nutSum / COLUMN_COUNT;
    const canopyCover = Math.min(100, canopySum / COLUMN_COUNT);
    const oakCoverage = oakSum / COLUMN_COUNT;

    // Biodiversity combines species richness (how many guilds established) & evenness
    let activeGuilds = 0;
    let totalBio = 0;
    for (const sp of SPECIES_ORDER) {
      const avg = guildTotals[sp] / COLUMN_COUNT;
      if (avg > 0.04) activeGuilds++;
      totalBio += Math.min(1, avg * 2.2) * 16;
    }
    const biodiversity = Math.min(100, Math.round(activeGuilds * 4 + totalBio));
    const plantPresence = plantCount / (COLUMN_COUNT * 2);
    const grassShrubAvg = (guildTotals.grass + guildTotals.shrub) / COLUMN_COUNT;

    return {
      avgSoil,
      avgNutrients,
      canopyCover,
      biodiversity,
      oakCoverage,
      plantCount,
      plantPresence,
      grassShrubAvg,
    };
  }

  public getSnapshot(): EcologySnapshot {
    const m = this.computeMetrics();
    const stage = this.computeStage();
    const score = Math.round(m.avgSoil * 3 + m.canopyCover * 4 + m.biodiversity * 5);
    return {
      screen: this.screen,
      scenario: this.scenario,
      year: Math.floor(this.year),
      maxYears: MAX_YEARS,
      speed: this.speed,
      selectedSpecies: this.selectedSpecies,
      avgSoil: Math.round(m.avgSoil),
      avgNutrients: Math.round(m.avgNutrients),
      canopyCover: Math.round(m.canopyCover),
      biodiversity: m.biodiversity,
      stage,
      weather: this.weather,
      activeEvent: this.activeEvent,
      plantCount: m.plantCount,
      faunaCount: this.faunaCount,
      score,
      lives: 1,
      player: { x: 0.5, y: 0.5 },
    };
  }
}
