import {
  BeakMorph,
  Bush,
  Finch,
  FoodItem,
  FoodKind,
  HawkEntity,
  SeasonConfig,
  SeasonRecord,
  SimEvent,
  WateringHole,
  ZoneId
} from './types';
import { buildFieldNote, getSeasonConfig, MAX_SEASONS } from './seasons';

export const WORLD_WIDTH = 1600;
export const BARRIER_X = 800;
export const BARRIER_HALF_WIDTH = 44;
export const GROUND_BASE_Y = 545;
export const SEASON_DURATION = 10.0; // seconds at 1x speed
export const MIN_BEAK = 6.0;
export const MAX_BEAK = 14.0;

export function getBeakMorph(beakDepth: number): BeakMorph {
  if (beakDepth < 8.9) return 'thin';
  if (beakDepth > 11.1) return 'thick';
  return 'medium';
}

export class IslandSimulation {
  screen: 'title' | 'playing' | 'gameover' = 'title';
  season = 1;
  seasonElapsed = 0;
  paused = false;
  speed = 1;
  mutationRate = 0.45; // mm std dev
  warmingTrend = 20; // 0..100%
  barrierActive = false;
  expeditionCompleted = false;
  continuePast20 = false;

  finches: Finch[] = [];
  bushes: Bush[] = [];
  foods: FoodItem[] = [];
  wateringHoles: WateringHole[] = [];
  hawk: HawkEntity;
  history: SeasonRecord[] = [];
  fieldNote = '';
  selectedFinchId: number | null = null;
  events: SimEvent[] = [];

  private nextId = 1;
  private foodSpawnTimer = 0;
  private rngState = 18350915;

  constructor() {
    this.hawk = this.createIdleHawk();
    this.setupWorld();
    this.resetExpedition(false);
  }

  private rand(): number {
    // Mulberry32 deterministic PRNG
    let t = (this.rngState += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  private randGaussian(): number {
    const u1 = Math.max(1e-6, this.rand());
    const u2 = this.rand();
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  }

  private createIdleHawk(): HawkEntity {
    return {
      active: false,
      x: -160,
      y: 120,
      vx: 220,
      vy: 0,
      swooping: false,
      targetFinchId: null,
      cooldown: 4.5,
      flapPhase: 0
    };
  }

  private setupWorld(): void {
    this.bushes = [
      // Left zone (West Cove) — mix of berry & seed, slightly richer in berries
      { id: 1, kind: 'berry', zone: 'left', x: 130, y: 556, elevation: 'low', flooded: false, vitality: 1 },
      { id: 2, kind: 'seed', zone: 'left', x: 245, y: 526, elevation: 'high', flooded: false, vitality: 1 },
      { id: 3, kind: 'berry', zone: 'left', x: 375, y: 552, elevation: 'low', flooded: false, vitality: 1 },
      { id: 4, kind: 'berry', zone: 'left', x: 505, y: 522, elevation: 'high', flooded: false, vitality: 1 },
      { id: 5, kind: 'seed', zone: 'left', x: 635, y: 544, elevation: 'low', flooded: false, vitality: 1 },
      { id: 6, kind: 'berry', zone: 'left', x: 715, y: 524, elevation: 'high', flooded: false, vitality: 1 },

      // Right zone (East Ridge) — mix of berry & seed, slightly richer in hard seeds
      { id: 7, kind: 'seed', zone: 'right', x: 890, y: 524, elevation: 'high', flooded: false, vitality: 1 },
      { id: 8, kind: 'berry', zone: 'right', x: 995, y: 554, elevation: 'low', flooded: false, vitality: 1 },
      { id: 9, kind: 'seed', zone: 'right', x: 1120, y: 522, elevation: 'high', flooded: false, vitality: 1 },
      { id: 10, kind: 'seed', zone: 'right', x: 1255, y: 548, elevation: 'low', flooded: false, vitality: 1 },
      { id: 11, kind: 'berry', zone: 'right', x: 1375, y: 526, elevation: 'high', flooded: false, vitality: 1 },
      { id: 12, kind: 'seed', zone: 'right', x: 1480, y: 552, elevation: 'low', flooded: false, vitality: 1 }
    ];

    this.wateringHoles = [
      { id: 1, zone: 'left', x: 310, y: 562, waterLevel: 1 },
      { id: 2, zone: 'left', x: 575, y: 558, waterLevel: 1 },
      { id: 3, zone: 'right', x: 1055, y: 560, waterLevel: 1 },
      { id: 4, zone: 'right', x: 1320, y: 562, waterLevel: 1 }
    ];
  }

  resetExpedition(startPlaying = true): void {
    this.rngState = 18350915 + Math.floor(Date.now() % 10000);
    this.season = 1;
    this.seasonElapsed = 0;
    this.paused = false;
    this.expeditionCompleted = false;
    this.continuePast20 = false;
    this.selectedFinchId = null;
    this.foods = [];
    this.history = [];
    this.events = [];
    this.hawk = this.createIdleHawk();
    this.screen = startPlaying ? 'playing' : 'title';

    // Seed initial diverse flock (36 finches, normal distribution around 10.0mm, sd=1.35mm)
    this.finches = [];
    for (let i = 0; i < 36; i++) {
      const zone: ZoneId = i < 18 ? 'left' : 'right';
      const beak = this.clampBeak(10.0 + this.randGaussian() * 1.35);
      const x =
        zone === 'left'
          ? 90 + this.rand() * (BARRIER_X - BARRIER_HALF_WIDTH - 130)
          : BARRIER_X + BARRIER_HALF_WIDTH + 40 + this.rand() * (WORLD_WIDTH - BARRIER_X - BARRIER_HALF_WIDTH - 130);
      this.finches.push(this.createFinch(beak, zone, x, GROUND_BASE_Y - 10 - this.rand() * 30));
    }

    this.applySeasonEnvironment(true);
    this.recordSeasonSnapshot();
    this.updateFieldNote(null);
  }

  startExpedition(): void {
    if (this.screen === 'title') {
      this.screen = 'playing';
      this.paused = false;
    }
  }

  private clampBeak(val: number): number {
    return Math.round(Math.max(MIN_BEAK, Math.min(MAX_BEAK, val)) * 10) / 10;
  }

  private createFinch(beakDepth: number, zone: ZoneId, x: number, y: number): Finch {
    return {
      id: this.nextId++,
      beakDepth,
      morph: getBeakMorph(beakDepth),
      zone,
      x,
      y,
      vx: (this.rand() - 0.5) * 40,
      vy: 0,
      facingRight: this.rand() > 0.5,
      energy: 64 + this.rand() * 20,
      hydration: 85 + this.rand() * 15,
      age: 0,
      alive: true,
      state: 'foraging',
      stateTimer: 0.4 + this.rand() * 1.2,
      targetFoodId: null,
      hopPhase: this.rand() * Math.PI * 2,
      flapPhase: this.rand() * Math.PI * 2,
      peckCooldown: 0,
      lastFeedback: '',
      feedbackTimer: 0
    };
  }

  getCurrentSeasonConfig(): SeasonConfig {
    return getSeasonConfig(this.season);
  }

  toggleBarrier(): void {
    this.barrierActive = !this.barrierActive;
    if (this.barrierActive) {
      // Partition finches cleanly to left or right of the central volcanic ridge
      for (const f of this.finches) {
        if (!f.alive) continue;
        if (f.x < BARRIER_X) {
          f.zone = 'left';
          f.x = Math.min(f.x, BARRIER_X - BARRIER_HALF_WIDTH - 24);
        } else {
          f.zone = 'right';
          f.x = Math.max(f.x, BARRIER_X + BARRIER_HALF_WIDTH + 24);
        }
        f.targetFoodId = null;
      }
    }
    this.applySeasonEnvironment(false);
    this.updateFieldNote(this.getPreviousMeanBeak());
  }

  private getWarmingProgress(): number {
    // 0..1 scaled by both season progress (1..20) and player warmingTrend slider (0..100)
    const seasonFactor = Math.min(1, (this.season - 1) / (MAX_SEASONS - 1));
    return (this.warmingTrend / 100) * seasonFactor;
  }

  private getEffectiveFoodRates(zone: ZoneId): { berryRate: number; seedRate: number } {
    const cfg = this.getCurrentSeasonConfig();
    const warming = this.getWarmingProgress();

    // Long-term warming permanently suppresses soft berries and boosts hardy thorny seeds
    let berryRate = cfg.berryRate * Math.max(0.15, 1 - warming * 0.72);
    let seedRate = cfg.seedRate * (1 + warming * 0.65);

    // When the Isolating Barrier splits the island, West Cove is windward wet (berries)
    // and East Ridge is dry rain-shadow (hard seeds), creating clear allopatric speciation!
    if (this.barrierActive) {
      if (zone === 'left') {
        berryRate = berryRate * 1.45 + 0.55;
        seedRate = seedRate * 0.35;
      } else {
        berryRate = berryRate * 0.25;
        seedRate = seedRate * 1.5 + 0.55;
      }
    }

    return { berryRate, seedRate };
  }

  private applySeasonEnvironment(clearOldFood: boolean): void {
    const cfg = this.getCurrentSeasonConfig();
    if (clearOldFood) {
      this.foods = [];
    }

    for (const bush of this.bushes) {
      bush.flooded = cfg.tideRise && bush.elevation === 'low';
      const rates = this.getEffectiveFoodRates(bush.zone);
      const rate = bush.kind === 'berry' ? rates.berryRate : rates.seedRate;
      bush.vitality = bush.flooded ? 0.25 : Math.max(0.2, Math.min(1.0, rate * 0.8));
    }

    for (const hole of this.wateringHoles) {
      if (cfg.weather === 'heatwave') {
        // Shallow springs dry up during heatwaves
        hole.waterLevel = hole.id % 2 === 0 ? 0.0 : 0.45;
      } else if (cfg.weather === 'drought') {
        hole.waterLevel = 0.55;
      } else {
        hole.waterLevel = 1.0;
      }
    }

    // Spawn an immediate crop of seasonal food
    this.spawnSeasonalFoodBurst(28);
  }

  private spawnSeasonalFoodBurst(count: number): void {
    const cfg = this.getCurrentSeasonConfig();
    for (let i = 0; i < count; i++) {
      if (this.foods.length >= 90) break;
      const availableBushes = this.bushes.filter((b) => !b.flooded);
      if (availableBushes.length === 0) break;
      const bush = availableBushes[Math.floor(this.rand() * availableBushes.length)];
      const rates = this.getEffectiveFoodRates(bush.zone);
      const spawnChance = bush.kind === 'berry' ? rates.berryRate : rates.seedRate;

      // Monsoon rots hard seeds
      if (cfg.weather === 'monsoon' && bush.kind === 'seed' && this.rand() < 0.72) {
        continue;
      }
      // Volcanic ash buries soft berries
      if (cfg.weather === 'volcanic_ash' && bush.kind === 'berry' && this.rand() < 0.82) {
        continue;
      }

      if (this.rand() < Math.min(0.95, spawnChance * 0.55)) {
        const offsetX = (this.rand() - 0.5) * 95;
        const offsetY = bush.kind === 'berry' ? -10 - this.rand() * 44 : 4 + this.rand() * 14;
        const x = Math.max(60, Math.min(WORLD_WIDTH - 60, bush.x + offsetX));
        // Keep away from barrier center
        if (this.barrierActive && Math.abs(x - BARRIER_X) < BARRIER_HALF_WIDTH + 16) continue;
        this.foods.push({
          id: this.nextId++,
          kind: bush.kind,
          bushId: bush.id,
          zone: bush.zone,
          x,
          y: bush.y + offsetY,
          eaten: false,
          rotted: false
        });
      }
    }
  }

  step(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);

    // On title screen, run gentle ambient flock foraging without advancing seasons
    if (this.screen === 'title') {
      this.updateFinches(clampedDt, true);
      return;
    }

    if (this.paused || this.screen === 'gameover') {
      return;
    }

    const simDt = clampedDt * this.speed;
    this.seasonElapsed += simDt;

    this.updateFoodSpawning(simDt);
    this.updateHawk(simDt);
    this.updateFinches(simDt, false);

    if (this.seasonElapsed >= SEASON_DURATION) {
      this.advanceSeason();
    }
  }

  private updateFoodSpawning(dt: number): void {
    const cfg = this.getCurrentSeasonConfig();
    this.foodSpawnTimer += dt;

    // Windstorms sweep away loose seeds
    if (cfg.windStrength > 0.6) {
      for (const food of this.foods) {
        if (!food.eaten && food.kind === 'seed') {
          food.x += cfg.windStrength * 34 * dt;
          if (food.x > WORLD_WIDTH - 40 || (this.barrierActive && Math.abs(food.x - BARRIER_X) < BARRIER_HALF_WIDTH)) {
            food.eaten = true;
          }
        }
      }
    }

    if (this.foodSpawnTimer >= 0.75) {
      this.foodSpawnTimer = 0;
      this.foods = this.foods.filter((f) => !f.eaten);
      this.spawnSeasonalFoodBurst(8);
    }
  }

  private updateHawk(dt: number): void {
    const cfg = this.getCurrentSeasonConfig();
    if (!this.hawk.active) {
      this.hawk.cooldown -= dt;
      if (this.hawk.cooldown <= 0 && cfg.hawkActivity > 0.1) {
        if (this.rand() < cfg.hawkActivity * 0.85) {
          this.hawk.active = true;
          const fromLeft = this.rand() > 0.5;
          this.hawk.x = fromLeft ? -120 : WORLD_WIDTH + 120;
          this.hawk.y = 105 + this.rand() * 55;
          this.hawk.vx = fromLeft ? 210 + this.rand() * 60 : -(210 + this.rand() * 60);
          this.hawk.vy = 0;
          this.hawk.swooping = false;
          this.hawk.targetFinchId = null;
          this.events.push({ type: 'hawk_appear', x: this.hawk.x, y: this.hawk.y });
        } else {
          this.hawk.cooldown = 3.0;
        }
      }
      return;
    }

    this.hawk.flapPhase += dt * 7.5;
    this.hawk.x += this.hawk.vx * dt;
    this.hawk.y += this.hawk.vy * dt;

    // Scare nearby finches and occasionally swoop on an exposed, low-energy finch
    const aliveFinches = this.finches.filter((f) => f.alive);
    for (const f of aliveFinches) {
      const dist = Math.hypot(f.x - this.hawk.x, f.y - this.hawk.y);
      if (dist < 260 && f.state !== 'fleeing') {
        f.state = 'fleeing';
        f.stateTimer = 1.4;
        f.lastFeedback = 'flee';
        f.feedbackTimer = 1.0;
        f.vx = f.x < this.hawk.x ? -155 : 155;
        f.facingRight = f.vx >= 0;
      }
    }

    if (!this.hawk.swooping && Math.abs(this.hawk.x - WORLD_WIDTH / 2) < 520 && aliveFinches.length > 10) {
      // Pick an exposed target
      const candidate = aliveFinches.find(
        (f) => Math.abs(f.x - this.hawk.x) < 180 && f.energy < 65
      );
      if (candidate && this.rand() < 0.08 * cfg.hawkActivity) {
        this.hawk.swooping = true;
        this.hawk.targetFinchId = candidate.id;
      }
    }

    if (this.hawk.swooping && this.hawk.targetFinchId !== null) {
      const target = this.finches.find((f) => f.id === this.hawk.targetFinchId && f.alive);
      if (target) {
        const dx = target.x - this.hawk.x;
        const dy = target.y - this.hawk.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 38) {
          // Caught!
          target.alive = false;
          this.events.push({ type: 'hawk_catch', x: target.x, y: target.y });
          this.hawk.swooping = false;
          this.hawk.targetFinchId = null;
          this.hawk.vy = -140;
        } else {
          this.hawk.vx += Math.sign(dx) * 120 * dt;
          this.hawk.vy = Math.min(260, (dy / dist) * 250);
        }
      } else {
        this.hawk.swooping = false;
        this.hawk.vy = -120;
      }
    } else if (this.hawk.y > 140) {
      this.hawk.vy = -90;
    } else {
      this.hawk.vy *= 0.94;
    }

    if (this.hawk.x < -220 || this.hawk.x > WORLD_WIDTH + 220) {
      this.hawk.active = false;
      this.hawk.cooldown = 4.5 + this.rand() * 4.0;
    }
  }

  private updateFinches(dt: number, ambientOnly: boolean): void {
    const cfg = this.getCurrentSeasonConfig();

    for (const f of this.finches) {
      if (!f.alive) continue;

      if (f.peckCooldown > 0) f.peckCooldown -= dt;
      if (f.feedbackTimer > 0) {
        f.feedbackTimer -= dt;
        if (f.feedbackTimer <= 0) f.lastFeedback = '';
      }

      // Metabolic energy drain (higher during heatwaves & windstorms)
      if (!ambientOnly) {
        const drain = 3.2 + cfg.heatDrain * 2.6 + cfg.windStrength * 0.9;
        f.energy = Math.max(0, f.energy - drain * dt);
        f.hydration = Math.max(0, f.hydration - (1.8 + cfg.heatDrain * 4.5) * dt);
      }

      f.stateTimer -= dt;

      // Seek nearest compatible food item
      if (f.state !== 'fleeing') {
        let targetFood = f.targetFoodId !== null ? this.foods.find((fd) => fd.id === f.targetFoodId && !fd.eaten) : undefined;
        if (!targetFood) {
          targetFood = this.findBestFoodFor(f);
          f.targetFoodId = targetFood ? targetFood.id : null;
        }

        if (f.hydration < 35 && !ambientOnly) {
          // Seek active watering hole
          const hole = this.wateringHoles.find(
            (h) => h.waterLevel > 0.1 && (!this.barrierActive || h.zone === f.zone)
          );
          if (hole) {
            const dx = hole.x - f.x;
            if (Math.abs(dx) < 28) {
              f.hydration = Math.min(100, f.hydration + 40 * dt);
              f.energy = Math.min(100, f.energy + 4 * dt);
              f.state = 'drinking';
              f.lastFeedback = 'drink';
              f.feedbackTimer = 0.5;
              f.vx *= 0.8;
            } else {
              f.vx = Math.sign(dx) * 95;
              f.facingRight = f.vx >= 0;
              f.state = 'hopping';
            }
          }
        } else if (targetFood) {
          const dx = targetFood.x - f.x;
          const dy = targetFood.y - f.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 24 && f.peckCooldown <= 0) {
            this.attemptEatFood(f, targetFood, ambientOnly);
          } else {
            const moveSpeed = f.morph === 'thin' ? 115 : f.morph === 'medium' ? 102 : 92;
            f.vx = (dx / Math.max(1, dist)) * moveSpeed;
            f.vy = (dy / Math.max(1, dist)) * moveSpeed * 0.7;
            f.facingRight = f.vx >= 0;
            f.state = Math.abs(dy) > 22 ? 'flying' : 'hopping';
          }
        } else if (f.stateTimer <= 0) {
          // Wander along terrain
          f.vx = (this.rand() - 0.5) * 90;
          f.vy = (GROUND_BASE_Y - 12 - f.y) * 1.4;
          f.facingRight = f.vx >= 0;
          f.state = 'hopping';
          f.stateTimer = 1.1 + this.rand() * 1.5;
        }
      } else {
        // Fleeing from hawk
        if (f.stateTimer <= 0) {
          f.state = 'foraging';
          f.targetFoodId = null;
        }
      }

      // Apply wind push
      const windPush = ambientOnly ? 0 : cfg.windStrength * 22;
      f.x += (f.vx + windPush) * dt;
      f.y += f.vy * dt;

      // Gentle return toward ground plane when hopping
      const minY = 390;
      const maxY = GROUND_BASE_Y + 12;
      if (f.state !== 'flying') {
        const targetGroundY = GROUND_BASE_Y - 6 + Math.sin(f.x * 0.012) * 10;
        f.y += (targetGroundY - f.y) * Math.min(1, dt * 4.5);
      }
      f.y = Math.max(minY, Math.min(maxY, f.y));

      // World & Isolating Barrier bounds
      let minX = 56;
      let maxX = WORLD_WIDTH - 56;
      if (this.barrierActive) {
        if (f.zone === 'left') {
          maxX = BARRIER_X - BARRIER_HALF_WIDTH - 18;
        } else {
          minX = BARRIER_X + BARRIER_HALF_WIDTH + 18;
        }
      } else {
        f.zone = f.x < BARRIER_X ? 'left' : 'right';
      }

      if (f.x < minX) {
        f.x = minX;
        f.vx = Math.abs(f.vx);
        f.facingRight = true;
      } else if (f.x > maxX) {
        f.x = maxX;
        f.vx = -Math.abs(f.vx);
        f.facingRight = false;
      }

      f.hopPhase += dt * (f.state === 'fleeing' ? 14 : 8);
      f.flapPhase += dt * (f.state === 'flying' || f.state === 'fleeing' ? 15 : 4);
    }
  }

  private findBestFoodFor(f: Finch): FoodItem | undefined {
    let best: FoodItem | undefined;
    let bestScore = -Infinity;

    for (const food of this.foods) {
      if (food.eaten) continue;
      if (this.barrierActive && food.zone !== f.zone) continue;

      const dist = Math.hypot(food.x - f.x, food.y - f.y);
      // Finches prefer food matching their beak, though hungry birds will still try any food
      let affinity = 0;
      if (food.kind === 'berry') {
        affinity = f.beakDepth < 9.5 ? 220 : f.beakDepth < 11.2 ? 120 : 20;
      } else {
        affinity = f.beakDepth >= 10.6 ? 240 : f.beakDepth >= 9.4 ? 110 : -40;
      }
      const score = affinity - dist * 0.65;
      if (score > bestScore) {
        bestScore = score;
        best = food;
      }
    }
    return best;
  }

  private attemptEatFood(f: Finch, food: FoodItem, ambientOnly: boolean): void {
    f.peckCooldown = 0.65;
    f.targetFoodId = null;
    f.state = 'eating';
    f.stateTimer = 0.35;

    if (food.kind === 'berry') {
      food.eaten = true;
      // Thin beaks excel at soft berries/nectar; thick beaks are clumsy and gain much less
      let gain = 34;
      if (f.beakDepth >= 11.2) gain = 10;
      else if (f.beakDepth >= 9.4) gain = 22;
      if (!ambientOnly) f.energy = Math.min(100, f.energy + gain);
      f.lastFeedback = 'eat';
      f.feedbackTimer = 0.75;
      this.events.push({ type: 'eat_berry', x: food.x, y: food.y, beakDepth: f.beakDepth });
    } else {
      // Hard thorny seed: thin beaks (< 9.4 mm) CANNOT crack it!
      if (f.beakDepth < 9.4) {
        f.lastFeedback = 'cant_crack';
        f.feedbackTimer = 0.9;
        if (!ambientOnly) f.energy = Math.max(0, f.energy - 2.5);
        this.events.push({ type: 'cant_crack', x: food.x, y: food.y, beakDepth: f.beakDepth });
      } else if (f.beakDepth < 10.6) {
        food.eaten = true;
        if (!ambientOnly) f.energy = Math.min(100, f.energy + 18);
        f.lastFeedback = 'eat';
        f.feedbackTimer = 0.75;
        this.events.push({ type: 'crack_seed', x: food.x, y: food.y, beakDepth: f.beakDepth });
      } else {
        food.eaten = true;
        if (!ambientOnly) f.energy = Math.min(100, f.energy + 38);
        f.lastFeedback = 'eat';
        f.feedbackTimer = 0.75;
        this.events.push({ type: 'crack_seed', x: food.x, y: food.y, beakDepth: f.beakDepth });
      }
    }
  }

  advanceSeason(): void {
    const prevMean = this.getMeanBeakDepth();

    // 1. Natural Selection: survival & reproduction pass
    this.runGenerationTurnover();

    // 2. Increment season
    if (this.season >= MAX_SEASONS && !this.continuePast20) {
      this.expeditionCompleted = true;
      this.screen = 'gameover';
      this.recordSeasonSnapshot();
      this.events.push({ type: 'expedition_complete' });
      return;
    }

    this.season += 1;
    this.seasonElapsed = 0;

    // 3. Apply new season's climate & flora
    this.applySeasonEnvironment(true);
    this.hawk = this.createIdleHawk();
    this.recordSeasonSnapshot();
    this.updateFieldNote(prevMean);
    this.events.push({ type: 'season_change' });

    // Check total extinction
    if (this.getAliveFinches().length === 0) {
      this.screen = 'gameover';
      this.fieldNote = 'Total flock extinction! The population could not adapt quickly enough to the shifting pressures.';
    }
  }

  private runGenerationTurnover(): void {
    const zones: ZoneId[] = this.barrierActive ? ['left', 'right'] : ['left'];
    const nextGeneration: Finch[] = [];

    for (const z of zones) {
      const pool = this.finches.filter((f) => f.alive && (!this.barrierActive || f.zone === z));
      if (pool.length === 0) continue;

      // Sort by energy descending — fittest foragers survive best
      pool.sort((a, b) => b.energy - a.energy);

      // Survivors: energy >= 32 (and age < 5) or at least top 35% if harsh season
      const minSurvivors = Math.min(pool.length, Math.max(4, Math.floor(pool.length * 0.35)));
      const survivors: Finch[] = [];
      for (let i = 0; i < pool.length; i++) {
        const f = pool[i];
        if ((f.energy >= 32 && f.age < 5) || i < minSurvivors) {
          f.age += 1;
          f.energy = Math.min(100, Math.max(52, f.energy * 0.85 + 15));
          f.hydration = 90;
          survivors.push(f);
        }
      }

      // Fit parents reproduce and pass heritable beak-depth alleles + mutation
      const targetCap = this.barrierActive ? 22 : 40;
      const breeders = survivors.filter((f) => f.energy >= 54);
      const activeBreeders = breeders.length >= 2 ? breeders : survivors;

      // Keep survivors
      for (const s of survivors) {
        if (nextGeneration.length < (this.barrierActive ? 46 : 44)) {
          nextGeneration.push(s);
        }
      }

      // Produce offspring up to carrying capacity for this zone
      const neededOffspring = Math.max(0, targetCap - survivors.length);
      for (let i = 0; i < neededOffspring; i++) {
        if (activeBreeders.length === 0) break;
        const p1 = activeBreeders[Math.floor(this.rand() * activeBreeders.length)];
        const p2 = activeBreeders[Math.floor(this.rand() * activeBreeders.length)];
        // Heritable allele blend + genetic mutation controlled by Mutation Rate slider
        const inheritedBeak = (p1.beakDepth + p2.beakDepth) * 0.5 + this.randGaussian() * this.mutationRate;
        const childBeak = this.clampBeak(inheritedBeak);
        const childZone: ZoneId = this.barrierActive ? z : p1.zone;
        const childX =
          childZone === 'left'
            ? 85 + this.rand() * (BARRIER_X - BARRIER_HALF_WIDTH - 125)
            : BARRIER_X + BARRIER_HALF_WIDTH + 35 + this.rand() * (WORLD_WIDTH - BARRIER_X - BARRIER_HALF_WIDTH - 125);
        const child = this.createFinch(childBeak, childZone, childX, GROUND_BASE_Y - 12 - this.rand() * 24);
        nextGeneration.push(child);
      }
    }

    this.finches = nextGeneration;
    if (this.selectedFinchId !== null && !this.finches.some((f) => f.id === this.selectedFinchId)) {
      this.selectedFinchId = null;
    }
  }

  getAliveFinches(): Finch[] {
    return this.finches.filter((f) => f.alive);
  }

  getMeanBeakDepth(zone?: ZoneId): number {
    const list = this.finches.filter((f) => f.alive && (!zone || f.zone === zone));
    if (list.length === 0) return 10.0;
    const sum = list.reduce((acc, f) => acc + f.beakDepth, 0);
    return Math.round((sum / list.length) * 100) / 100;
  }

  getZoneMeanBeak(zone: ZoneId): number | null {
    const list = this.finches.filter((f) => f.alive && f.zone === zone);
    if (list.length === 0) return null;
    const sum = list.reduce((acc, f) => acc + f.beakDepth, 0);
    return Math.round((sum / list.length) * 100) / 100;
  }

  private getPreviousMeanBeak(): number | null {
    if (this.history.length < 2) return null;
    return this.history[this.history.length - 2].meanBeak;
  }

  private recordSeasonSnapshot(): void {
    const cfg = this.getCurrentSeasonConfig();
    this.history.push({
      season: this.season,
      weather: cfg.weather,
      population: this.getAliveFinches().length,
      meanBeak: this.getMeanBeakDepth(),
      leftMeanBeak: this.getZoneMeanBeak('left'),
      rightMeanBeak: this.getZoneMeanBeak('right'),
      barrierActive: this.barrierActive
    });
  }

  private updateFieldNote(prevMean: number | null): void {
    const cfg = this.getCurrentSeasonConfig();
    this.fieldNote = buildFieldNote({
      season: this.season,
      weather: cfg.weather,
      meanBeak: this.getMeanBeakDepth(),
      prevMeanBeak: prevMean,
      barrierActive: this.barrierActive,
      leftMean: this.getZoneMeanBeak('left'),
      rightMean: this.getZoneMeanBeak('right'),
      warmingTrend: this.warmingTrend
    });
  }

  getHistogramBins(zone?: ZoneId): { bins: number[]; binEdges: number[] } {
    // 16 bins from 6.0 to 14.0 mm (0.5mm each)
    const numBins = 16;
    const bins = new Array<number>(numBins).fill(0);
    const binEdges: number[] = [];
    for (let i = 0; i <= numBins; i++) {
      binEdges.push(MIN_BEAK + i * 0.5);
    }
    for (const f of this.finches) {
      if (!f.alive) continue;
      if (zone && f.zone !== zone) continue;
      const idx = Math.min(numBins - 1, Math.max(0, Math.floor((f.beakDepth - MIN_BEAK) / 0.5)));
      bins[idx]++;
    }
    return { bins, binEdges };
  }

  consumeEvents(): SimEvent[] {
    if (this.events.length === 0) return [];
    const out = this.events;
    this.events = [];
    return out;
  }
}
