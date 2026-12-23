(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-8ShgWb/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8ShgWb/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/seasons.ts
  var MAX_SEASONS = 20;
  var SEASON_SCHEDULE = [
    {
      season: 1,
      weather: "berry_boom",
      label: "Rainy Berry Boom",
      badgeClass: "",
      berryRate: 1.35,
      seedRate: 0.65,
      hawkActivity: 0.15,
      tideRise: false,
      windStrength: 0.1,
      heatDrain: 0,
      summaryHint: "Gentle rains burst the shrubs with soft ruby berries and nectar."
    },
    {
      season: 2,
      weather: "berry_boom",
      label: "Lush Berry Season",
      badgeClass: "",
      berryRate: 1.45,
      seedRate: 0.55,
      hawkActivity: 0.25,
      tideRise: false,
      windStrength: 0.12,
      heatDrain: 0,
      summaryHint: "Abundant berries reward nimble, slender-beaked foragers."
    },
    {
      season: 3,
      weather: "drought",
      label: "Hard-Seed Drought",
      badgeClass: "drought",
      berryRate: 0.22,
      seedRate: 1.45,
      hawkActivity: 0.35,
      tideRise: false,
      windStrength: 0.2,
      heatDrain: 0.25,
      summaryHint: "Dry trade winds wither soft fruit; only thick-shelled thorny seeds endure."
    },
    {
      season: 4,
      weather: "drought",
      label: "Severe Drought",
      badgeClass: "drought",
      berryRate: 0.12,
      seedRate: 1.55,
      hawkActivity: 0.45,
      tideRise: false,
      windStrength: 0.25,
      heatDrain: 0.35,
      summaryHint: "Drought deepens! Only deep, heavy beaks can crack the woody nuts."
    },
    {
      season: 5,
      weather: "monsoon",
      label: "Monsoon Deluge",
      badgeClass: "monsoon",
      berryRate: 1.4,
      seedRate: 0.25,
      hawkActivity: 0.15,
      tideRise: false,
      windStrength: 0.4,
      heatDrain: 0,
      summaryHint: "Torrential monsoons rot hard nuts on the ground while tender shoots explode."
    },
    {
      season: 6,
      weather: "rising_tides",
      label: "Rising Tides",
      badgeClass: "monsoon",
      berryRate: 1,
      seedRate: 0.85,
      hawkActivity: 0.5,
      tideRise: true,
      windStrength: 0.25,
      heatDrain: 0,
      summaryHint: "High tides flood low coastal patches, crowding birds onto rocky ledges."
    },
    {
      season: 7,
      weather: "volcanic_ash",
      label: "Volcanic Ash Fall",
      badgeClass: "ash",
      berryRate: 0.1,
      seedRate: 1.35,
      hawkActivity: 0.3,
      tideRise: false,
      windStrength: 0.3,
      heatDrain: 0.2,
      summaryHint: "Ash blankets soft blossoms; hardy thorny seed pods remain the sole meal."
    },
    {
      season: 8,
      weather: "heatwave",
      label: "Scorching Heatwave",
      badgeClass: "danger",
      berryRate: 0.35,
      seedRate: 1.3,
      hawkActivity: 0.55,
      tideRise: false,
      windStrength: 0.15,
      heatDrain: 0.85,
      summaryHint: "Blistering heat dries up shallow springs, draining energy across the flock."
    },
    {
      season: 9,
      weather: "berry_boom",
      label: "Rainy Berry Boom",
      badgeClass: "",
      berryRate: 1.5,
      seedRate: 0.45,
      hawkActivity: 0.25,
      tideRise: false,
      windStrength: 0.1,
      heatDrain: 0,
      summaryHint: "Warm rains restore emerald berry shrubs across the volcanic terraces."
    },
    {
      season: 10,
      weather: "windstorm",
      label: "Gale Windstorm",
      badgeClass: "monsoon",
      berryRate: 0.85,
      seedRate: 0.55,
      hawkActivity: 0.4,
      tideRise: false,
      windStrength: 0.95,
      heatDrain: 0.1,
      summaryHint: "Fierce gusts sweep loose seeds away; agile birds cling to sheltered bushes."
    },
    {
      season: 11,
      weather: "drought",
      label: "Hard-Seed Drought",
      badgeClass: "drought",
      berryRate: 0.2,
      seedRate: 1.5,
      hawkActivity: 0.5,
      tideRise: false,
      windStrength: 0.2,
      heatDrain: 0.3,
      summaryHint: "Rain clouds bypass the archipelago, leaving tough woody seed pods."
    },
    {
      season: 12,
      weather: "volcanic_ash",
      label: "Volcanic Ash Fall",
      badgeClass: "ash",
      berryRate: 0.08,
      seedRate: 1.4,
      hawkActivity: 0.35,
      tideRise: false,
      windStrength: 0.35,
      heatDrain: 0.25,
      summaryHint: "A distant caldera vents ash; only heavy-beaked seed crackers thrive."
    },
    {
      season: 13,
      weather: "monsoon",
      label: "Monsoon Deluge",
      badgeClass: "monsoon",
      berryRate: 1.45,
      seedRate: 0.2,
      hawkActivity: 0.2,
      tideRise: true,
      windStrength: 0.45,
      heatDrain: 0,
      summaryHint: "Soaking monsoons rot hard nuts and raise coastal water levels."
    },
    {
      season: 14,
      weather: "berry_boom",
      label: "Nectar & Berry Bloom",
      badgeClass: "",
      berryRate: 1.5,
      seedRate: 0.5,
      hawkActivity: 0.45,
      tideRise: false,
      windStrength: 0.12,
      heatDrain: 0,
      summaryHint: "Sunlit blooms feed slender-beaked finches while hawks patrol the cliffs."
    },
    {
      season: 15,
      weather: "heatwave",
      label: "Relentless Heatwave",
      badgeClass: "danger",
      berryRate: 0.25,
      seedRate: 1.4,
      hawkActivity: 0.65,
      tideRise: false,
      windStrength: 0.18,
      heatDrain: 0.95,
      summaryHint: "Parched watering holes and patrolling hawks test every finch."
    },
    {
      season: 16,
      weather: "windstorm",
      label: "Coastal Windstorm",
      badgeClass: "monsoon",
      berryRate: 0.75,
      seedRate: 0.7,
      hawkActivity: 0.45,
      tideRise: false,
      windStrength: 0.9,
      heatDrain: 0.1,
      summaryHint: "Salt gales scatter seeds down the slopes; only well-fed birds endure."
    },
    {
      season: 17,
      weather: "drought",
      label: "Severe Drought",
      badgeClass: "drought",
      berryRate: 0.12,
      seedRate: 1.55,
      hawkActivity: 0.6,
      tideRise: false,
      windStrength: 0.22,
      heatDrain: 0.4,
      summaryHint: "Cracked earth and thorny scrub push heavy-beak alleles to the fore."
    },
    {
      season: 18,
      weather: "rising_tides",
      label: "High Spring Tides",
      badgeClass: "monsoon",
      berryRate: 1.15,
      seedRate: 0.75,
      hawkActivity: 0.55,
      tideRise: true,
      windStrength: 0.3,
      heatDrain: 0,
      summaryHint: "Surging tides cover lowland scrub, forcing flocks onto upland ridges."
    },
    {
      season: 19,
      weather: "berry_boom",
      label: "Late Rainy Boom",
      badgeClass: "",
      berryRate: 1.35,
      seedRate: 0.65,
      hawkActivity: 0.35,
      tideRise: false,
      windStrength: 0.12,
      heatDrain: 0,
      summaryHint: "A burst of soft berries tests whether thin-beak alleles survived."
    },
    {
      season: 20,
      weather: "drought",
      label: "Final Dry Season",
      badgeClass: "drought",
      berryRate: 0.25,
      seedRate: 1.45,
      hawkActivity: 0.5,
      tideRise: false,
      windStrength: 0.2,
      heatDrain: 0.35,
      summaryHint: "Final season of the expedition\u2014logging the evolved beak distribution."
    }
  ];
  function getSeasonConfig(seasonNum) {
    const idx = ((seasonNum - 1) % SEASON_SCHEDULE.length + SEASON_SCHEDULE.length) % SEASON_SCHEDULE.length;
    return SEASON_SCHEDULE[idx];
  }
  function buildFieldNote(params) {
    const { season, weather, meanBeak, prevMeanBeak, barrierActive, leftMean, rightMean, warmingTrend } = params;
    if (barrierActive && leftMean !== null && rightMean !== null) {
      const gap = Math.abs(rightMean - leftMean);
      if (gap >= 1.2) {
        return `Speciation in progress! West Cove (${leftMean.toFixed(1)}mm) & East Ridge (${rightMean.toFixed(1)}mm) have diverged by ${gap.toFixed(1)}mm across the volcanic barrier.`;
      }
      return `Island split: West Cove favors soft berries (${leftMean.toFixed(1)}mm) while rain-shadowed East Ridge favors hard seeds (${rightMean.toFixed(1)}mm).`;
    }
    if (prevMeanBeak !== null) {
      const delta = meanBeak - prevMeanBeak;
      if (delta >= 0.35) {
        return `Season ${season}: Thick-beaked survivors dominated reproduction, shifting the flock average up +${delta.toFixed(1)}mm to ${meanBeak.toFixed(1)}mm.`;
      }
      if (delta <= -0.35) {
        return `Season ${season}: Slender-beaked finches thrived on soft food, shifting the next generation down ${delta.toFixed(1)}mm to ${meanBeak.toFixed(1)}mm.`;
      }
    }
    if (warmingTrend >= 60 && season >= 8) {
      return `Warming trend (${warmingTrend}%) is permanently drying flora toward thorny scrub, favoring thicker beaks (${meanBeak.toFixed(1)}mm).`;
    }
    const cfg = getSeasonConfig(season);
    return cfg.summaryHint;
  }

  // src/simulation.ts
  var WORLD_WIDTH = 1600;
  var BARRIER_X = 800;
  var BARRIER_HALF_WIDTH = 44;
  var GROUND_BASE_Y = 545;
  var SEASON_DURATION = 10;
  var MIN_BEAK = 6;
  var MAX_BEAK = 14;
  function getBeakMorph(beakDepth) {
    if (beakDepth < 8.9) return "thin";
    if (beakDepth > 11.1) return "thick";
    return "medium";
  }
  var IslandSimulation = class {
    screen = "title";
    season = 1;
    seasonElapsed = 0;
    paused = false;
    speed = 1;
    mutationRate = 0.45;
    // mm std dev
    warmingTrend = 20;
    // 0..100%
    barrierActive = false;
    expeditionCompleted = false;
    continuePast20 = false;
    finches = [];
    bushes = [];
    foods = [];
    wateringHoles = [];
    hawk;
    history = [];
    fieldNote = "";
    selectedFinchId = null;
    events = [];
    nextId = 1;
    foodSpawnTimer = 0;
    rngState = 18350915;
    constructor() {
      this.hawk = this.createIdleHawk();
      this.setupWorld();
      this.resetExpedition(false);
    }
    rand() {
      let t = this.rngState += 1831565813;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    randGaussian() {
      const u1 = Math.max(1e-6, this.rand());
      const u2 = this.rand();
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }
    createIdleHawk() {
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
    setupWorld() {
      this.bushes = [
        // Left zone (West Cove) — mix of berry & seed, slightly richer in berries
        { id: 1, kind: "berry", zone: "left", x: 130, y: 556, elevation: "low", flooded: false, vitality: 1 },
        { id: 2, kind: "seed", zone: "left", x: 245, y: 526, elevation: "high", flooded: false, vitality: 1 },
        { id: 3, kind: "berry", zone: "left", x: 375, y: 552, elevation: "low", flooded: false, vitality: 1 },
        { id: 4, kind: "berry", zone: "left", x: 505, y: 522, elevation: "high", flooded: false, vitality: 1 },
        { id: 5, kind: "seed", zone: "left", x: 635, y: 544, elevation: "low", flooded: false, vitality: 1 },
        { id: 6, kind: "berry", zone: "left", x: 715, y: 524, elevation: "high", flooded: false, vitality: 1 },
        // Right zone (East Ridge) — mix of berry & seed, slightly richer in hard seeds
        { id: 7, kind: "seed", zone: "right", x: 890, y: 524, elevation: "high", flooded: false, vitality: 1 },
        { id: 8, kind: "berry", zone: "right", x: 995, y: 554, elevation: "low", flooded: false, vitality: 1 },
        { id: 9, kind: "seed", zone: "right", x: 1120, y: 522, elevation: "high", flooded: false, vitality: 1 },
        { id: 10, kind: "seed", zone: "right", x: 1255, y: 548, elevation: "low", flooded: false, vitality: 1 },
        { id: 11, kind: "berry", zone: "right", x: 1375, y: 526, elevation: "high", flooded: false, vitality: 1 },
        { id: 12, kind: "seed", zone: "right", x: 1480, y: 552, elevation: "low", flooded: false, vitality: 1 }
      ];
      this.wateringHoles = [
        { id: 1, zone: "left", x: 310, y: 562, waterLevel: 1 },
        { id: 2, zone: "left", x: 575, y: 558, waterLevel: 1 },
        { id: 3, zone: "right", x: 1055, y: 560, waterLevel: 1 },
        { id: 4, zone: "right", x: 1320, y: 562, waterLevel: 1 }
      ];
    }
    resetExpedition(startPlaying = true) {
      this.rngState = 18350915 + Math.floor(Date.now() % 1e4);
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
      this.screen = startPlaying ? "playing" : "title";
      this.finches = [];
      for (let i = 0; i < 36; i++) {
        const zone = i < 18 ? "left" : "right";
        const beak = this.clampBeak(10 + this.randGaussian() * 1.35);
        const x = zone === "left" ? 90 + this.rand() * (BARRIER_X - BARRIER_HALF_WIDTH - 130) : BARRIER_X + BARRIER_HALF_WIDTH + 40 + this.rand() * (WORLD_WIDTH - BARRIER_X - BARRIER_HALF_WIDTH - 130);
        this.finches.push(this.createFinch(beak, zone, x, GROUND_BASE_Y - 10 - this.rand() * 30));
      }
      this.applySeasonEnvironment(true);
      this.recordSeasonSnapshot();
      this.updateFieldNote(null);
    }
    startExpedition() {
      if (this.screen === "title") {
        this.screen = "playing";
        this.paused = false;
      }
    }
    clampBeak(val) {
      return Math.round(Math.max(MIN_BEAK, Math.min(MAX_BEAK, val)) * 10) / 10;
    }
    createFinch(beakDepth, zone, x, y) {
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
        state: "foraging",
        stateTimer: 0.4 + this.rand() * 1.2,
        targetFoodId: null,
        hopPhase: this.rand() * Math.PI * 2,
        flapPhase: this.rand() * Math.PI * 2,
        peckCooldown: 0,
        lastFeedback: "",
        feedbackTimer: 0
      };
    }
    getCurrentSeasonConfig() {
      return getSeasonConfig(this.season);
    }
    toggleBarrier() {
      this.barrierActive = !this.barrierActive;
      if (this.barrierActive) {
        for (const f of this.finches) {
          if (!f.alive) continue;
          if (f.x < BARRIER_X) {
            f.zone = "left";
            f.x = Math.min(f.x, BARRIER_X - BARRIER_HALF_WIDTH - 24);
          } else {
            f.zone = "right";
            f.x = Math.max(f.x, BARRIER_X + BARRIER_HALF_WIDTH + 24);
          }
          f.targetFoodId = null;
        }
      }
      this.applySeasonEnvironment(false);
      this.updateFieldNote(this.getPreviousMeanBeak());
    }
    getWarmingProgress() {
      const seasonFactor = Math.min(1, (this.season - 1) / (MAX_SEASONS - 1));
      return this.warmingTrend / 100 * seasonFactor;
    }
    getEffectiveFoodRates(zone) {
      const cfg = this.getCurrentSeasonConfig();
      const warming = this.getWarmingProgress();
      let berryRate = cfg.berryRate * Math.max(0.15, 1 - warming * 0.72);
      let seedRate = cfg.seedRate * (1 + warming * 0.65);
      if (this.barrierActive) {
        if (zone === "left") {
          berryRate = berryRate * 1.45 + 0.55;
          seedRate = seedRate * 0.35;
        } else {
          berryRate = berryRate * 0.25;
          seedRate = seedRate * 1.5 + 0.55;
        }
      }
      return { berryRate, seedRate };
    }
    applySeasonEnvironment(clearOldFood) {
      const cfg = this.getCurrentSeasonConfig();
      if (clearOldFood) {
        this.foods = [];
      }
      for (const bush of this.bushes) {
        bush.flooded = cfg.tideRise && bush.elevation === "low";
        const rates = this.getEffectiveFoodRates(bush.zone);
        const rate = bush.kind === "berry" ? rates.berryRate : rates.seedRate;
        bush.vitality = bush.flooded ? 0.25 : Math.max(0.2, Math.min(1, rate * 0.8));
      }
      for (const hole of this.wateringHoles) {
        if (cfg.weather === "heatwave") {
          hole.waterLevel = hole.id % 2 === 0 ? 0 : 0.45;
        } else if (cfg.weather === "drought") {
          hole.waterLevel = 0.55;
        } else {
          hole.waterLevel = 1;
        }
      }
      this.spawnSeasonalFoodBurst(28);
    }
    spawnSeasonalFoodBurst(count) {
      const cfg = this.getCurrentSeasonConfig();
      for (let i = 0; i < count; i++) {
        if (this.foods.length >= 90) break;
        const availableBushes = this.bushes.filter((b) => !b.flooded);
        if (availableBushes.length === 0) break;
        const bush = availableBushes[Math.floor(this.rand() * availableBushes.length)];
        const rates = this.getEffectiveFoodRates(bush.zone);
        const spawnChance = bush.kind === "berry" ? rates.berryRate : rates.seedRate;
        if (cfg.weather === "monsoon" && bush.kind === "seed" && this.rand() < 0.72) {
          continue;
        }
        if (cfg.weather === "volcanic_ash" && bush.kind === "berry" && this.rand() < 0.82) {
          continue;
        }
        if (this.rand() < Math.min(0.95, spawnChance * 0.55)) {
          const offsetX = (this.rand() - 0.5) * 95;
          const offsetY = bush.kind === "berry" ? -10 - this.rand() * 44 : 4 + this.rand() * 14;
          const x = Math.max(60, Math.min(WORLD_WIDTH - 60, bush.x + offsetX));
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
    step(dt) {
      const clampedDt = Math.min(dt, 0.1);
      if (this.screen === "title") {
        this.updateFinches(clampedDt, true);
        return;
      }
      if (this.paused || this.screen === "gameover") {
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
    updateFoodSpawning(dt) {
      const cfg = this.getCurrentSeasonConfig();
      this.foodSpawnTimer += dt;
      if (cfg.windStrength > 0.6) {
        for (const food of this.foods) {
          if (!food.eaten && food.kind === "seed") {
            food.x += cfg.windStrength * 34 * dt;
            if (food.x > WORLD_WIDTH - 40 || this.barrierActive && Math.abs(food.x - BARRIER_X) < BARRIER_HALF_WIDTH) {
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
    updateHawk(dt) {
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
            this.events.push({ type: "hawk_appear", x: this.hawk.x, y: this.hawk.y });
          } else {
            this.hawk.cooldown = 3;
          }
        }
        return;
      }
      this.hawk.flapPhase += dt * 7.5;
      this.hawk.x += this.hawk.vx * dt;
      this.hawk.y += this.hawk.vy * dt;
      const aliveFinches = this.finches.filter((f) => f.alive);
      for (const f of aliveFinches) {
        const dist = Math.hypot(f.x - this.hawk.x, f.y - this.hawk.y);
        if (dist < 260 && f.state !== "fleeing") {
          f.state = "fleeing";
          f.stateTimer = 1.4;
          f.lastFeedback = "flee";
          f.feedbackTimer = 1;
          f.vx = f.x < this.hawk.x ? -155 : 155;
          f.facingRight = f.vx >= 0;
        }
      }
      if (!this.hawk.swooping && Math.abs(this.hawk.x - WORLD_WIDTH / 2) < 520 && aliveFinches.length > 10) {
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
            target.alive = false;
            this.events.push({ type: "hawk_catch", x: target.x, y: target.y });
            this.hawk.swooping = false;
            this.hawk.targetFinchId = null;
            this.hawk.vy = -140;
          } else {
            this.hawk.vx += Math.sign(dx) * 120 * dt;
            this.hawk.vy = Math.min(260, dy / dist * 250);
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
        this.hawk.cooldown = 4.5 + this.rand() * 4;
      }
    }
    updateFinches(dt, ambientOnly) {
      const cfg = this.getCurrentSeasonConfig();
      for (const f of this.finches) {
        if (!f.alive) continue;
        if (f.peckCooldown > 0) f.peckCooldown -= dt;
        if (f.feedbackTimer > 0) {
          f.feedbackTimer -= dt;
          if (f.feedbackTimer <= 0) f.lastFeedback = "";
        }
        if (!ambientOnly) {
          const drain = 3.2 + cfg.heatDrain * 2.6 + cfg.windStrength * 0.9;
          f.energy = Math.max(0, f.energy - drain * dt);
          f.hydration = Math.max(0, f.hydration - (1.8 + cfg.heatDrain * 4.5) * dt);
        }
        f.stateTimer -= dt;
        if (f.state !== "fleeing") {
          let targetFood = f.targetFoodId !== null ? this.foods.find((fd) => fd.id === f.targetFoodId && !fd.eaten) : void 0;
          if (!targetFood) {
            targetFood = this.findBestFoodFor(f);
            f.targetFoodId = targetFood ? targetFood.id : null;
          }
          if (f.hydration < 35 && !ambientOnly) {
            const hole = this.wateringHoles.find(
              (h) => h.waterLevel > 0.1 && (!this.barrierActive || h.zone === f.zone)
            );
            if (hole) {
              const dx = hole.x - f.x;
              if (Math.abs(dx) < 28) {
                f.hydration = Math.min(100, f.hydration + 40 * dt);
                f.energy = Math.min(100, f.energy + 4 * dt);
                f.state = "drinking";
                f.lastFeedback = "drink";
                f.feedbackTimer = 0.5;
                f.vx *= 0.8;
              } else {
                f.vx = Math.sign(dx) * 95;
                f.facingRight = f.vx >= 0;
                f.state = "hopping";
              }
            }
          } else if (targetFood) {
            const dx = targetFood.x - f.x;
            const dy = targetFood.y - f.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 24 && f.peckCooldown <= 0) {
              this.attemptEatFood(f, targetFood, ambientOnly);
            } else {
              const moveSpeed = f.morph === "thin" ? 115 : f.morph === "medium" ? 102 : 92;
              f.vx = dx / Math.max(1, dist) * moveSpeed;
              f.vy = dy / Math.max(1, dist) * moveSpeed * 0.7;
              f.facingRight = f.vx >= 0;
              f.state = Math.abs(dy) > 22 ? "flying" : "hopping";
            }
          } else if (f.stateTimer <= 0) {
            f.vx = (this.rand() - 0.5) * 90;
            f.vy = (GROUND_BASE_Y - 12 - f.y) * 1.4;
            f.facingRight = f.vx >= 0;
            f.state = "hopping";
            f.stateTimer = 1.1 + this.rand() * 1.5;
          }
        } else {
          if (f.stateTimer <= 0) {
            f.state = "foraging";
            f.targetFoodId = null;
          }
        }
        const windPush = ambientOnly ? 0 : cfg.windStrength * 22;
        f.x += (f.vx + windPush) * dt;
        f.y += f.vy * dt;
        const minY = 390;
        const maxY = GROUND_BASE_Y + 12;
        if (f.state !== "flying") {
          const targetGroundY = GROUND_BASE_Y - 6 + Math.sin(f.x * 0.012) * 10;
          f.y += (targetGroundY - f.y) * Math.min(1, dt * 4.5);
        }
        f.y = Math.max(minY, Math.min(maxY, f.y));
        let minX = 56;
        let maxX = WORLD_WIDTH - 56;
        if (this.barrierActive) {
          if (f.zone === "left") {
            maxX = BARRIER_X - BARRIER_HALF_WIDTH - 18;
          } else {
            minX = BARRIER_X + BARRIER_HALF_WIDTH + 18;
          }
        } else {
          f.zone = f.x < BARRIER_X ? "left" : "right";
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
        f.hopPhase += dt * (f.state === "fleeing" ? 14 : 8);
        f.flapPhase += dt * (f.state === "flying" || f.state === "fleeing" ? 15 : 4);
      }
    }
    findBestFoodFor(f) {
      let best;
      let bestScore = -Infinity;
      for (const food of this.foods) {
        if (food.eaten) continue;
        if (this.barrierActive && food.zone !== f.zone) continue;
        const dist = Math.hypot(food.x - f.x, food.y - f.y);
        let affinity = 0;
        if (food.kind === "berry") {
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
    attemptEatFood(f, food, ambientOnly) {
      f.peckCooldown = 0.65;
      f.targetFoodId = null;
      f.state = "eating";
      f.stateTimer = 0.35;
      if (food.kind === "berry") {
        food.eaten = true;
        let gain = 34;
        if (f.beakDepth >= 11.2) gain = 10;
        else if (f.beakDepth >= 9.4) gain = 22;
        if (!ambientOnly) f.energy = Math.min(100, f.energy + gain);
        f.lastFeedback = "eat";
        f.feedbackTimer = 0.75;
        this.events.push({ type: "eat_berry", x: food.x, y: food.y, beakDepth: f.beakDepth });
      } else {
        if (f.beakDepth < 9.4) {
          f.lastFeedback = "cant_crack";
          f.feedbackTimer = 0.9;
          if (!ambientOnly) f.energy = Math.max(0, f.energy - 2.5);
          this.events.push({ type: "cant_crack", x: food.x, y: food.y, beakDepth: f.beakDepth });
        } else if (f.beakDepth < 10.6) {
          food.eaten = true;
          if (!ambientOnly) f.energy = Math.min(100, f.energy + 18);
          f.lastFeedback = "eat";
          f.feedbackTimer = 0.75;
          this.events.push({ type: "crack_seed", x: food.x, y: food.y, beakDepth: f.beakDepth });
        } else {
          food.eaten = true;
          if (!ambientOnly) f.energy = Math.min(100, f.energy + 38);
          f.lastFeedback = "eat";
          f.feedbackTimer = 0.75;
          this.events.push({ type: "crack_seed", x: food.x, y: food.y, beakDepth: f.beakDepth });
        }
      }
    }
    advanceSeason() {
      const prevMean = this.getMeanBeakDepth();
      this.runGenerationTurnover();
      if (this.season >= MAX_SEASONS && !this.continuePast20) {
        this.expeditionCompleted = true;
        this.screen = "gameover";
        this.recordSeasonSnapshot();
        this.events.push({ type: "expedition_complete" });
        return;
      }
      this.season += 1;
      this.seasonElapsed = 0;
      this.applySeasonEnvironment(true);
      this.hawk = this.createIdleHawk();
      this.recordSeasonSnapshot();
      this.updateFieldNote(prevMean);
      this.events.push({ type: "season_change" });
      if (this.getAliveFinches().length === 0) {
        this.screen = "gameover";
        this.fieldNote = "Total flock extinction! The population could not adapt quickly enough to the shifting pressures.";
      }
    }
    runGenerationTurnover() {
      const zones = this.barrierActive ? ["left", "right"] : ["left"];
      const nextGeneration = [];
      for (const z of zones) {
        const pool = this.finches.filter((f) => f.alive && (!this.barrierActive || f.zone === z));
        if (pool.length === 0) continue;
        pool.sort((a, b) => b.energy - a.energy);
        const minSurvivors = Math.min(pool.length, Math.max(4, Math.floor(pool.length * 0.35)));
        const survivors = [];
        for (let i = 0; i < pool.length; i++) {
          const f = pool[i];
          if (f.energy >= 32 && f.age < 5 || i < minSurvivors) {
            f.age += 1;
            f.energy = Math.min(100, Math.max(52, f.energy * 0.85 + 15));
            f.hydration = 90;
            survivors.push(f);
          }
        }
        const targetCap = this.barrierActive ? 22 : 40;
        const breeders = survivors.filter((f) => f.energy >= 54);
        const activeBreeders = breeders.length >= 2 ? breeders : survivors;
        for (const s of survivors) {
          if (nextGeneration.length < (this.barrierActive ? 46 : 44)) {
            nextGeneration.push(s);
          }
        }
        const neededOffspring = Math.max(0, targetCap - survivors.length);
        for (let i = 0; i < neededOffspring; i++) {
          if (activeBreeders.length === 0) break;
          const p1 = activeBreeders[Math.floor(this.rand() * activeBreeders.length)];
          const p2 = activeBreeders[Math.floor(this.rand() * activeBreeders.length)];
          const inheritedBeak = (p1.beakDepth + p2.beakDepth) * 0.5 + this.randGaussian() * this.mutationRate;
          const childBeak = this.clampBeak(inheritedBeak);
          const childZone = this.barrierActive ? z : p1.zone;
          const childX = childZone === "left" ? 85 + this.rand() * (BARRIER_X - BARRIER_HALF_WIDTH - 125) : BARRIER_X + BARRIER_HALF_WIDTH + 35 + this.rand() * (WORLD_WIDTH - BARRIER_X - BARRIER_HALF_WIDTH - 125);
          const child = this.createFinch(childBeak, childZone, childX, GROUND_BASE_Y - 12 - this.rand() * 24);
          nextGeneration.push(child);
        }
      }
      this.finches = nextGeneration;
      if (this.selectedFinchId !== null && !this.finches.some((f) => f.id === this.selectedFinchId)) {
        this.selectedFinchId = null;
      }
    }
    getAliveFinches() {
      return this.finches.filter((f) => f.alive);
    }
    getMeanBeakDepth(zone) {
      const list = this.finches.filter((f) => f.alive && (!zone || f.zone === zone));
      if (list.length === 0) return 10;
      const sum = list.reduce((acc, f) => acc + f.beakDepth, 0);
      return Math.round(sum / list.length * 100) / 100;
    }
    getZoneMeanBeak(zone) {
      const list = this.finches.filter((f) => f.alive && f.zone === zone);
      if (list.length === 0) return null;
      const sum = list.reduce((acc, f) => acc + f.beakDepth, 0);
      return Math.round(sum / list.length * 100) / 100;
    }
    getPreviousMeanBeak() {
      if (this.history.length < 2) return null;
      return this.history[this.history.length - 2].meanBeak;
    }
    recordSeasonSnapshot() {
      const cfg = this.getCurrentSeasonConfig();
      this.history.push({
        season: this.season,
        weather: cfg.weather,
        population: this.getAliveFinches().length,
        meanBeak: this.getMeanBeakDepth(),
        leftMeanBeak: this.getZoneMeanBeak("left"),
        rightMeanBeak: this.getZoneMeanBeak("right"),
        barrierActive: this.barrierActive
      });
    }
    updateFieldNote(prevMean) {
      const cfg = this.getCurrentSeasonConfig();
      this.fieldNote = buildFieldNote({
        season: this.season,
        weather: cfg.weather,
        meanBeak: this.getMeanBeakDepth(),
        prevMeanBeak: prevMean,
        barrierActive: this.barrierActive,
        leftMean: this.getZoneMeanBeak("left"),
        rightMean: this.getZoneMeanBeak("right"),
        warmingTrend: this.warmingTrend
      });
    }
    getHistogramBins(zone) {
      const numBins = 16;
      const bins = new Array(numBins).fill(0);
      const binEdges = [];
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
    consumeEvents() {
      if (this.events.length === 0) return [];
      const out = this.events;
      this.events = [];
      return out;
    }
  };

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var IslandAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.45,
        muteStorageKey: "beak_evolution_muted",
        defaultSfxMinGapMs: 110
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/island_theme.mp3",
        chirp_thin: "assets/audio/chirp_thin.wav",
        chirp_thick: "assets/audio/chirp_thick.wav",
        seed_crack: "assets/audio/seed_crack.wav",
        berry_eat: "assets/audio/berry_eat.wav",
        hawk_cry: "assets/audio/hawk_cry.wav",
        season_chime: "assets/audio/season_chime.wav",
        ui_click: "assets/audio/ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playChirp(beakDepth) {
      const key = beakDepth >= 10.5 ? "chirp_thick" : "chirp_thin";
      const rate = beakDepth >= 10.5 ? 0.92 + (14 - beakDepth) * 0.04 : 0.95 + (10 - beakDepth) * 0.05;
      this.mgr.playSfx(key, { volume: 0.22, rate, jitter: 0.08, minGapMs: 420 });
    }
    playSeedCrack() {
      this.mgr.playSfx("seed_crack", { volume: 0.35, jitter: 0.12, minGapMs: 160 });
    }
    playBerryEat() {
      this.mgr.playSfx("berry_eat", { volume: 0.28, jitter: 0.12, minGapMs: 180 });
    }
    playHawkCry() {
      this.mgr.playSfx("hawk_cry", { volume: 0.32, jitter: 0.05, minGapMs: 3500 });
    }
    playSeasonChime() {
      this.mgr.playSfx("season_chime", { volume: 0.42, minGapMs: 500 });
    }
    playUiClick() {
      this.mgr.playSfx("ui_click", { volume: 0.38, minGapMs: 50 });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/ui.ts
  var FieldJournalUI = class {
    sim;
    audio;
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    bottomDock = document.getElementById("bottom-dock");
    summaryOverlay = document.getElementById("summary-overlay");
    finchInspector = document.getElementById("finch-inspector");
    inspectorText = document.getElementById("inspector-text");
    hudSeason = document.getElementById("hud-season");
    seasonProgressFill = document.getElementById("season-progress-fill");
    hudPop = document.getElementById("hud-pop");
    hudBeak = document.getElementById("hud-beak");
    weatherBadge = document.getElementById("weather-badge");
    fieldNoteEl = document.getElementById("field-note");
    histogramLegend = document.getElementById("histogram-legend");
    btnStart = document.getElementById("btn-start");
    btnPlay = document.getElementById("btn-play");
    btnSpeed1 = document.getElementById("btn-speed-1");
    btnSpeed2 = document.getElementById("btn-speed-2");
    btnSpeed4 = document.getElementById("btn-speed-4");
    btnNext = document.getElementById("btn-next");
    btnBarrier = document.getElementById("btn-barrier");
    btnReset = document.getElementById("btn-reset");
    btnMute = document.getElementById("btn-mute");
    btnToggleDrawer = document.getElementById("btn-toggle-drawer");
    btnCloseInspector = document.getElementById("btn-close-inspector");
    btnContinue = document.getElementById("btn-continue");
    btnNewExp = document.getElementById("btn-new-exp");
    sliderMutation = document.getElementById("slider-mutation");
    valMutation = document.getElementById("val-mutation");
    sliderWarming = document.getElementById("slider-warming");
    valWarming = document.getElementById("val-warming");
    histCanvas = document.getElementById("histogram-canvas");
    trendCanvas = document.getElementById("trend-canvas");
    sumHeading = document.getElementById("summary-heading");
    sumDesc = document.getElementById("summary-desc");
    sumStartBeak = document.getElementById("sum-start-beak");
    sumEndBeak = document.getElementById("sum-end-beak");
    sumFinalPop = document.getElementById("sum-final-pop");
    lastSummaryShown = false;
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.bindEvents();
      this.sync();
    }
    bindEvents() {
      const startAction = () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.sim.startExpedition();
        this.sync();
      };
      this.btnStart.addEventListener("click", startAction);
      this.btnPlay.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.sim.paused = !this.sim.paused;
        this.sync();
      });
      const setSpeed = (spd) => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.sim.speed = spd;
        this.sim.paused = false;
        this.sync();
      };
      this.btnSpeed1.addEventListener("click", () => setSpeed(1));
      this.btnSpeed2.addEventListener("click", () => setSpeed(2));
      this.btnSpeed4.addEventListener("click", () => setSpeed(4));
      this.btnNext.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.sim.advanceSeason();
        this.sync();
      });
      this.btnBarrier.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.sim.toggleBarrier();
        this.sync();
      });
      this.btnReset.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.lastSummaryShown = false;
        this.summaryOverlay.classList.remove("visible");
        this.sim.resetExpedition(true);
        this.sync();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.sync();
      });
      this.btnToggleDrawer.addEventListener("click", () => {
        this.audio.playUiClick();
        this.bottomDock.classList.toggle("drawer-collapsed");
      });
      this.btnCloseInspector.addEventListener("click", () => {
        this.sim.selectedFinchId = null;
        this.sync();
      });
      this.sliderMutation.addEventListener("input", () => {
        this.sim.mutationRate = parseFloat(this.sliderMutation.value);
        this.valMutation.textContent = `${this.sim.mutationRate.toFixed(2)} mm`;
      });
      this.sliderWarming.addEventListener("input", () => {
        this.sim.warmingTrend = parseInt(this.sliderWarming.value, 10);
        this.valWarming.textContent = `${this.sim.warmingTrend}%`;
      });
      this.btnContinue.addEventListener("click", () => {
        this.audio.playUiClick();
        this.sim.continuePast20 = true;
        this.sim.screen = "playing";
        this.sim.paused = false;
        this.lastSummaryShown = false;
        this.summaryOverlay.classList.remove("visible");
        this.sync();
      });
      this.btnNewExp.addEventListener("click", () => {
        this.audio.playUiClick();
        this.lastSummaryShown = false;
        this.summaryOverlay.classList.remove("visible");
        this.sim.resetExpedition(true);
        this.sync();
      });
      window.addEventListener("keydown", (e) => {
        if (this.sim.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          startAction();
          return;
        }
        if (this.sim.screen !== "playing") return;
        if (e.code === "Space") {
          e.preventDefault();
          this.sim.paused = !this.sim.paused;
          this.sync();
        } else if (e.code === "KeyN") {
          this.sim.advanceSeason();
          this.sync();
        } else if (e.code === "KeyB") {
          this.sim.toggleBarrier();
          this.sync();
        } else if (e.code === "KeyM") {
          this.audio.toggleMute();
          this.sync();
        } else if (e.code === "KeyR") {
          this.sim.resetExpedition(true);
          this.sync();
        }
      });
    }
    sync() {
      const isTitle = this.sim.screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topBar.classList.toggle("hidden", isTitle);
      this.bottomDock.classList.toggle("hidden", isTitle);
      const cfg = this.sim.getCurrentSeasonConfig();
      const pop = this.sim.getAliveFinches().length;
      const meanBeak = this.sim.getMeanBeakDepth();
      this.hudSeason.textContent = this.sim.season <= MAX_SEASONS ? `${this.sim.season} / ${MAX_SEASONS}` : `Season ${this.sim.season}`;
      const pct = Math.min(100, Math.max(0, this.sim.seasonElapsed / SEASON_DURATION * 100));
      this.seasonProgressFill.style.width = `${pct.toFixed(1)}%`;
      this.hudPop.textContent = `${pop}`;
      this.hudBeak.textContent = `${meanBeak.toFixed(1)} mm`;
      this.weatherBadge.textContent = cfg.label;
      this.weatherBadge.className = cfg.badgeClass ? cfg.badgeClass : "";
      this.fieldNoteEl.textContent = this.sim.fieldNote;
      this.btnPlay.textContent = this.sim.paused ? "Play" : "Pause";
      this.btnPlay.classList.toggle("active", !this.sim.paused);
      this.btnSpeed1.classList.toggle("active", this.sim.speed === 1);
      this.btnSpeed2.classList.toggle("active", this.sim.speed === 2);
      this.btnSpeed4.classList.toggle("active", this.sim.speed === 4);
      this.btnBarrier.textContent = this.sim.barrierActive ? "Remove Barrier" : "Split Island (Barrier)";
      this.btnBarrier.classList.toggle("barrier-on", this.sim.barrierActive);
      this.btnMute.textContent = this.audio.isMuted() ? "Muted" : "Sound On";
      this.valMutation.textContent = `${this.sim.mutationRate.toFixed(2)} mm`;
      this.valWarming.textContent = `${this.sim.warmingTrend}%`;
      if (this.sim.barrierActive) {
        const lm = this.sim.getZoneMeanBeak("left");
        const rm = this.sim.getZoneMeanBeak("right");
        this.histogramLegend.innerHTML = `<span><span class="legend-dot" style="background:#2d6a46;"></span>West ${lm !== null ? lm.toFixed(1) : "--"}</span><span><span class="legend-dot" style="background:#c46a1e;"></span>East ${rm !== null ? rm.toFixed(1) : "--"}</span>`;
      } else {
        this.histogramLegend.innerHTML = `<span><span class="legend-dot" style="background:#2d6a46;"></span>Mean: ${meanBeak.toFixed(1)} mm</span>`;
      }
      if (this.sim.selectedFinchId !== null && !isTitle) {
        const f = this.sim.finches.find((b) => b.id === this.sim.selectedFinchId && b.alive);
        if (f) {
          const morphLabel = f.morph === "thin" ? "Slender Beak" : f.morph === "thick" ? "Heavy Nut-Cracker" : "Medium Beak";
          const zoneLabel = this.sim.barrierActive ? f.zone === "left" ? " \u2022 West Cove" : " \u2022 East Ridge" : "";
          this.inspectorText.textContent = `Finch #${f.id} (${morphLabel}) \u2014 Beak: ${f.beakDepth.toFixed(1)} mm (Fixed from birth) \u2022 Energy: ${Math.round(f.energy)}% \u2022 Age: ${f.age}${zoneLabel}`;
          this.finchInspector.classList.add("visible");
        } else {
          this.finchInspector.classList.remove("visible");
        }
      } else {
        this.finchInspector.classList.remove("visible");
      }
      this.drawHistogram();
      if (this.sim.screen === "gameover" && !this.lastSummaryShown) {
        this.lastSummaryShown = true;
        this.showSummaryModal();
      }
    }
    drawHistogram() {
      const ctx = this.histCanvas.getContext("2d");
      if (!ctx) return;
      const w = this.histCanvas.width;
      const h = this.histCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const padL = 24;
      const padR = 12;
      const padT = 10;
      const padB = 22;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      ctx.strokeStyle = "rgba(143, 107, 58, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, padT + plotH);
      ctx.lineTo(w - padR, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = "#5c4530";
      ctx.font = "700 10px Spectral, Georgia, serif";
      ctx.textAlign = "center";
      for (let mm = 6; mm <= 14; mm += 2) {
        const t = (mm - MIN_BEAK) / (MAX_BEAK - MIN_BEAK);
        const x = padL + t * plotW;
        ctx.fillText(`${mm}mm`, x, h - 6);
      }
      if (this.sim.barrierActive) {
        const leftData = this.sim.getHistogramBins("left");
        const rightData = this.sim.getHistogramBins("right");
        const maxCount = Math.max(4, ...leftData.bins, ...rightData.bins);
        this.drawBarsAndBellCurve(ctx, leftData.bins, maxCount, padL, padT, plotW, plotH, "rgba(45, 106, 70, 0.42)", "#2d6a46", this.sim.getZoneMeanBeak("left"));
        this.drawBarsAndBellCurve(ctx, rightData.bins, maxCount, padL, padT, plotW, plotH, "rgba(196, 106, 30, 0.42)", "#c46a1e", this.sim.getZoneMeanBeak("right"));
      } else {
        const allData = this.sim.getHistogramBins();
        const maxCount = Math.max(5, ...allData.bins);
        this.drawBarsAndBellCurve(ctx, allData.bins, maxCount, padL, padT, plotW, plotH, "rgba(45, 106, 70, 0.48)", "#2d6a46", this.sim.getMeanBeakDepth());
      }
    }
    drawBarsAndBellCurve(ctx, bins, maxCount, padL, padT, plotW, plotH, barFill, curveStroke, meanVal) {
      const barW = plotW / bins.length;
      ctx.fillStyle = barFill;
      for (let i = 0; i < bins.length; i++) {
        const bh = bins[i] / maxCount * plotH;
        if (bh > 0.5) {
          ctx.fillRect(padL + i * barW + 1, padT + plotH - bh, Math.max(2, barW - 2), bh);
        }
      }
      ctx.strokeStyle = curveStroke;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < bins.length; i++) {
        const prev = bins[Math.max(0, i - 1)];
        const curr = bins[i];
        const next = bins[Math.min(bins.length - 1, i + 1)];
        const smooth = prev * 0.25 + curr * 0.5 + next * 0.25;
        const x = padL + (i + 0.5) * barW;
        const y = padT + plotH - smooth / maxCount * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (meanVal !== null) {
        const mt = (meanVal - MIN_BEAK) / (MAX_BEAK - MIN_BEAK);
        const mx = padL + mt * plotW;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = curveStroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(mx, padT);
        ctx.lineTo(mx, padT + plotH);
        ctx.stroke();
        ctx.restore();
      }
    }
    showSummaryModal() {
      const pop = this.sim.getAliveFinches().length;
      const first = this.sim.history[0];
      const last = this.sim.history[this.sim.history.length - 1];
      const startMean = first ? first.meanBeak : 10;
      const endMean = last ? last.meanBeak : this.sim.getMeanBeakDepth();
      this.sumStartBeak.textContent = `${startMean.toFixed(1)} mm`;
      this.sumEndBeak.textContent = `${endMean.toFixed(1)} mm`;
      this.sumFinalPop.textContent = `${pop}`;
      if (pop === 0) {
        this.sumHeading.textContent = "Flock Extinction Event";
        this.sumDesc.textContent = "Environmental pressures outpaced the flock\u2019s genetic variation. Try increasing the Mutation Rate or adjusting the Warming Trend.";
      } else if (this.sim.barrierActive && last?.leftMeanBeak && last?.rightMeanBeak) {
        const div = Math.abs(last.rightMeanBeak - last.leftMeanBeak);
        this.sumHeading.textContent = "20-Season Speciation Report";
        this.sumDesc.textContent = `Across the volcanic ridge, West Cove (${last.leftMeanBeak.toFixed(1)}mm) and East Ridge (${last.rightMeanBeak.toFixed(1)}mm) diverged by ${div.toFixed(1)}mm\u2014demonstrating allopatric speciation!`;
      } else {
        const diff = endMean - startMean;
        const dir = diff > 0.3 ? "thicker, nut-cracking" : diff < -0.3 ? "slender, berry-probing" : "balanced intermediate";
        this.sumHeading.textContent = "20-Season Expedition Complete";
        this.sumDesc.textContent = `Without any individual bird ever altering its own beak, selective survival shifted the island flock toward ${dir} beaks (${diff >= 0 ? "+" : ""}${diff.toFixed(1)}mm net shift).`;
      }
      this.drawTrendSparkline();
      this.summaryOverlay.classList.add("visible");
    }
    drawTrendSparkline() {
      const ctx = this.trendCanvas.getContext("2d");
      if (!ctx) return;
      const w = this.trendCanvas.width;
      const h = this.trendCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const padL = 40;
      const padR = 16;
      const padT = 14;
      const padB = 22;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      ctx.strokeStyle = "rgba(143, 107, 58, 0.25)";
      ctx.fillStyle = "#5c4530";
      ctx.font = "700 10px Spectral, Georgia, serif";
      ctx.textAlign = "right";
      for (const mm of [6, 10, 14]) {
        const y = padT + plotH - (mm - MIN_BEAK) / (MAX_BEAK - MIN_BEAK) * plotH;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        ctx.fillText(`${mm}mm`, padL - 6, y + 3);
      }
      const hist = this.sim.history;
      if (hist.length < 2) return;
      ctx.strokeStyle = "#2d6a46";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      hist.forEach((rec, idx) => {
        const x = padL + idx / Math.max(1, hist.length - 1) * plotW;
        const y = padT + plotH - (rec.meanBeak - MIN_BEAK) / (MAX_BEAK - MIN_BEAK) * plotH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillText("Season 1", padL + 16, h - 5);
      ctx.fillText(`Season ${hist[hist.length - 1].season}`, w - padR - 24, h - 5);
    }
  };

  // src/scenes/IslandScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var IslandScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    ui;
    skyTile;
    volcanoTile;
    groundTile;
    naturalistBoat;
    barrierSprite;
    tideRect;
    weatherOverlay;
    bushSprites = /* @__PURE__ */ new Map();
    holeSprites = /* @__PURE__ */ new Map();
    finchSprites = /* @__PURE__ */ new Map();
    foodGfx;
    feedbackGfx;
    weatherGfx;
    hawkSprite;
    hawkShadow;
    zoneLabelLeft;
    zoneLabelRight;
    weatherParticles = [];
    uiSyncAccum = 0;
    boatPhase = 0;
    isDragging = false;
    dragStartX = 0;
    camStartScrollX = 0;
    cursors;
    keyA;
    keyD;
    resizeHandler;
    constructor() {
      super({ key: "IslandScene" });
    }
    setDependencies(sim, audio, ui) {
      this.sim = sim;
      this.audio = audio;
      this.ui = ui;
    }
    preload() {
      this.load.image("island_sky", "assets/backgrounds/island_sky.png");
      this.load.image("volcano_mid", "assets/backgrounds/volcano_mid.png");
      this.load.image("island_ground", "assets/backgrounds/island_ground.png");
      this.load.image("finch_thin", "assets/sprites/finch_thin.png");
      this.load.image("finch_medium", "assets/sprites/finch_medium.png");
      this.load.image("finch_thick", "assets/sprites/finch_thick.png");
      this.load.image("hawk", "assets/sprites/hawk.png");
      this.load.image("berry_bush", "assets/sprites/berry_bush.png");
      this.load.image("seed_bush", "assets/sprites/seed_bush.png");
      this.load.image("volcanic_barrier", "assets/sprites/volcanic_barrier.png");
      this.load.image("watering_hole", "assets/sprites/watering_hole.png");
      this.load.image("naturalist_boat", "assets/sprites/naturalist_boat.png");
    }
    create() {
      this.bushSprites.clear();
      this.holeSprites.clear();
      this.finchSprites.clear();
      this.weatherParticles = [];
      this.isDragging = false;
      this.dragStartX = 0;
      this.camStartScrollX = 0;
      this.uiSyncAccum = 0;
      this.boatPhase = 0;
      const cam = this.cameras.main;
      cam.setBounds(0, 0, WORLD_WIDTH, 720);
      this.skyTile = this.add.tileSprite(0, 0, WORLD_WIDTH, 720, "island_sky").setOrigin(0, 0).setDepth(0);
      this.skyTile.setTileScale(0.75, 0.72);
      this.naturalistBoat = this.add.image(280, 355, "naturalist_boat").setScale(0.36).setDepth(2).setAlpha(0.92);
      this.volcanoTile = this.add.tileSprite(0, 40, WORLD_WIDTH, 680, "volcano_mid").setOrigin(0, 0).setDepth(3);
      this.volcanoTile.setTileScale(0.72, 0.68);
      this.groundTile = this.add.tileSprite(0, 128, WORLD_WIDTH, 720, "island_ground").setOrigin(0, 0).setDepth(5);
      this.groundTile.setTileScale(0.68, 0.64);
      this.tideRect = this.add.rectangle(WORLD_WIDTH / 2, 610, WORLD_WIDTH, 130, 2787481, 0).setDepth(6);
      for (const hole of this.sim.wateringHoles) {
        const img = this.add.image(hole.x, hole.y, "watering_hole").setOrigin(0.5, 0.65).setScale(0.38).setDepth(7);
        this.holeSprites.set(hole.id, img);
      }
      for (const bush of this.sim.bushes) {
        const key = bush.kind === "berry" ? "berry_bush" : "seed_bush";
        const img = this.add.image(bush.x, bush.y, key).setOrigin(0.5, 0.88).setScale(0.52).setDepth(8);
        this.bushSprites.set(bush.id, img);
      }
      this.foodGfx = this.add.graphics().setDepth(9);
      this.barrierSprite = this.add.image(BARRIER_X, GROUND_BASE_Y + 34, "volcanic_barrier").setOrigin(0.5, 0.92).setScale(0.82).setDepth(14).setVisible(this.sim.barrierActive);
      this.zoneLabelLeft = this.add.text(BARRIER_X - 240, 290, "WEST COVE\n(Windward Berries)", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fdf6e3",
        stroke: "#2b1e13",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5).setDepth(16).setVisible(false);
      this.zoneLabelRight = this.add.text(BARRIER_X + 240, 290, "EAST RIDGE\n(Rain-Shadow Seeds)", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fdf6e3",
        stroke: "#2b1e13",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5).setDepth(16).setVisible(false);
      this.hawkShadow = this.add.ellipse(-200, GROUND_BASE_Y + 4, 95, 22, 1708554, 0.28).setDepth(10).setVisible(false);
      this.hawkSprite = this.add.image(-200, 120, "hawk").setOrigin(0.5, 0.5).setScale(0.42).setDepth(18).setVisible(false);
      this.feedbackGfx = this.add.graphics().setDepth(19);
      this.weatherGfx = this.add.graphics().setDepth(20);
      this.weatherOverlay = this.add.rectangle(WORLD_WIDTH / 2, 360, WORLD_WIDTH, 720, 0, 0).setDepth(21);
      for (let i = 0; i < 90; i++) {
        this.weatherParticles.push({
          x: Math.random() * WORLD_WIDTH,
          y: Math.random() * 680,
          vx: 0,
          vy: 120,
          size: 2 + Math.random() * 2.5,
          alpha: 0.4 + Math.random() * 0.4
        });
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        const worldPt = cam.getWorldPoint(pointer.x, pointer.y);
        let closest = null;
        let bestDist = 34;
        for (const f of this.sim.finches) {
          if (!f.alive) continue;
          const d = Math.hypot(f.x - worldPt.x, f.y - 14 - worldPt.y);
          if (d < bestDist) {
            bestDist = d;
            closest = f;
          }
        }
        if (closest) {
          this.sim.selectedFinchId = closest.id;
          this.audio.playChirp(closest.beakDepth);
          this.ui.sync();
          return;
        }
        this.isDragging = true;
        this.dragStartX = pointer.x;
        this.camStartScrollX = cam.scrollX;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging) return;
        const dx = (this.dragStartX - pointer.x) / cam.zoom;
        cam.scrollX = import_phaser.default.Math.Clamp(this.camStartScrollX + dx, 0, Math.max(0, WORLD_WIDTH - cam.width / cam.zoom));
      });
      this.input.on("pointerup", () => {
        this.isDragging = false;
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      }
      this.updateCameraLayout();
      this.resizeHandler = () => this.updateCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
    }
    updateCameraLayout() {
      const cam = this.cameras.main;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const zoomY = vh / 700;
      const zoomX = vw / WORLD_WIDTH;
      const zoom = Math.max(zoomX, zoomY * 0.92);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH / 2, 365);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.handlePanInput(dt);
      this.sim.step(dt);
      this.processSimEvents();
      this.syncWorldVisuals(dt);
      this.uiSyncAccum += dt;
      if (this.uiSyncAccum >= 0.18) {
        this.uiSyncAccum = 0;
        this.ui.sync();
      }
    }
    handlePanInput(dt) {
      if (this.sim.screen !== "playing") return;
      const cam = this.cameras.main;
      let panDir = 0;
      if (this.cursors?.left?.isDown || this.keyA?.isDown) panDir -= 1;
      if (this.cursors?.right?.isDown || this.keyD?.isDown) panDir += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0]) > 0.25) {
          panDir += pad.axes[0];
        }
      }
      if (panDir !== 0) {
        cam.scrollX += panDir * 420 * dt;
      }
    }
    processSimEvents() {
      const events = this.sim.consumeEvents();
      for (const ev of events) {
        switch (ev.type) {
          case "eat_berry":
            this.audio.playBerryEat();
            if (Math.random() < 0.22 && ev.beakDepth) this.audio.playChirp(ev.beakDepth);
            break;
          case "crack_seed":
            this.audio.playSeedCrack();
            if (Math.random() < 0.22 && ev.beakDepth) this.audio.playChirp(ev.beakDepth);
            break;
          case "hawk_appear":
            this.audio.playHawkCry();
            break;
          case "season_change":
            this.audio.playSeasonChime();
            this.ui.sync();
            break;
          case "expedition_complete":
            this.audio.playSeasonChime();
            this.ui.sync();
            break;
        }
      }
    }
    syncWorldVisuals(dt) {
      const cfg = this.sim.getCurrentSeasonConfig();
      this.boatPhase += dt * 1.4;
      this.naturalistBoat.y = 354 + Math.sin(this.boatPhase) * 4.5;
      this.naturalistBoat.rotation = Math.sin(this.boatPhase * 0.8) * 0.03;
      this.naturalistBoat.x = 260 + Math.sin(this.boatPhase * 0.12) * 55;
      let overlayColor = 0;
      let overlayAlpha = 0;
      let skyTint = 16777215;
      if (cfg.weather === "drought") {
        overlayColor = 14261059;
        overlayAlpha = 0.14;
        skyTint = 16770232;
      } else if (cfg.weather === "volcanic_ash") {
        overlayColor = 3880242;
        overlayAlpha = 0.24;
        skyTint = 11905956;
      } else if (cfg.weather === "monsoon") {
        overlayColor = 1850706;
        overlayAlpha = 0.2;
        skyTint = 10205127;
      } else if (cfg.weather === "heatwave") {
        overlayColor = 14904365;
        overlayAlpha = 0.16;
        skyTint = 16766374;
      } else if (cfg.weather === "windstorm") {
        overlayColor = 3494238;
        overlayAlpha = 0.12;
        skyTint = 12966112;
      }
      this.skyTile.setTint(skyTint);
      this.weatherOverlay.setFillStyle(overlayColor, overlayAlpha);
      const targetTideAlpha = cfg.tideRise ? 0.56 : 0;
      const targetTideY = cfg.tideRise ? 592 + Math.sin(this.boatPhase * 2) * 3 : 660;
      this.tideRect.setAlpha(import_phaser.default.Math.Linear(this.tideRect.alpha, targetTideAlpha, dt * 3));
      this.tideRect.y = import_phaser.default.Math.Linear(this.tideRect.y, targetTideY, dt * 3);
      this.barrierSprite.setVisible(this.sim.barrierActive);
      this.zoneLabelLeft.setVisible(this.sim.barrierActive && this.sim.screen === "playing");
      this.zoneLabelRight.setVisible(this.sim.barrierActive && this.sim.screen === "playing");
      for (const bush of this.sim.bushes) {
        const img = this.bushSprites.get(bush.id);
        if (!img) continue;
        const scale = 0.42 + bush.vitality * 0.16;
        img.setScale(scale);
        if (bush.flooded) {
          img.setTint(7248552);
        } else if (cfg.weather === "volcanic_ash" && bush.kind === "berry") {
          img.setTint(9209730);
        } else if (cfg.weather === "drought" && bush.kind === "berry") {
          img.setTint(11903353);
        } else {
          img.clearTint();
        }
      }
      for (const hole of this.sim.wateringHoles) {
        const img = this.holeSprites.get(hole.id);
        if (!img) continue;
        if (hole.waterLevel <= 0.1) {
          img.setTint(9204566);
          img.setAlpha(0.75);
        } else {
          img.clearTint();
          img.setAlpha(1);
        }
      }
      this.drawFoods(this.sim.foods);
      this.syncFinchSprites();
      if (this.sim.hawk.active) {
        this.hawkSprite.setVisible(true);
        this.hawkSprite.setPosition(this.sim.hawk.x, this.sim.hawk.y);
        this.hawkSprite.setFlipX(this.sim.hawk.vx < 0);
        const wingBob = 1 + Math.sin(this.sim.hawk.flapPhase) * 0.08;
        this.hawkSprite.setScale(0.42, 0.42 * wingBob);
        this.hawkShadow.setVisible(true);
        this.hawkShadow.setPosition(this.sim.hawk.x, GROUND_BASE_Y + 8);
      } else {
        this.hawkSprite.setVisible(false);
        this.hawkShadow.setVisible(false);
      }
      this.updateWeatherParticles(dt, cfg.weather);
    }
    drawFoods(foods) {
      this.foodGfx.clear();
      for (const food of foods) {
        if (food.eaten) continue;
        if (food.kind === "berry") {
          this.foodGfx.fillStyle(13116211, 1);
          this.foodGfx.fillCircle(food.x, food.y, 4.5);
          this.foodGfx.fillStyle(16748451, 0.85);
          this.foodGfx.fillCircle(food.x - 1.3, food.y - 1.3, 1.5);
        } else {
          this.foodGfx.fillStyle(6043672, 1);
          this.foodGfx.fillCircle(food.x, food.y, 5.2);
          this.foodGfx.lineStyle(1.4, 2824200, 1);
          this.foodGfx.strokeCircle(food.x, food.y, 5.2);
          this.foodGfx.fillStyle(11040323, 0.9);
          this.foodGfx.fillCircle(food.x - 1.2, food.y - 1.4, 1.8);
        }
      }
    }
    syncFinchSprites() {
      const activeIds = /* @__PURE__ */ new Set();
      this.feedbackGfx.clear();
      for (const f of this.sim.finches) {
        if (!f.alive) continue;
        activeIds.add(f.id);
        let spr = this.finchSprites.get(f.id);
        const texKey = f.morph === "thin" ? "finch_thin" : f.morph === "thick" ? "finch_thick" : "finch_medium";
        if (!spr) {
          spr = this.add.image(f.x, f.y, texKey).setOrigin(0.5, 0.85).setDepth(12);
          this.finchSprites.set(f.id, spr);
        }
        const hopOffset = f.state === "hopping" || f.state === "fleeing" ? Math.abs(Math.sin(f.hopPhase)) * (f.state === "fleeing" ? 14 : 7) : f.state === "flying" ? Math.sin(f.flapPhase) * 6 : 0;
        spr.setPosition(f.x, f.y - hopOffset);
        spr.setFlipX(!f.facingRight);
        this.feedbackGfx.fillStyle(1774089, 0.28);
        this.feedbackGfx.fillEllipse(f.x, f.y + 2, 26, 8);
        const baseScale = 0.255 + (f.beakDepth - 6) / 8 * 0.04;
        const squashY = f.state === "eating" ? 0.92 : 1;
        spr.setScale(baseScale, baseScale * squashY);
        spr.setRotation(f.state === "eating" ? f.facingRight ? 0.22 : -0.22 : 0);
        if (this.sim.selectedFinchId === f.id) {
          this.feedbackGfx.lineStyle(2.5, 16773810, 0.95);
          this.feedbackGfx.strokeCircle(f.x, f.y - 22 - hopOffset, 24);
        }
        if (f.feedbackTimer > 0 && f.lastFeedback) {
          const fx = f.x + (f.facingRight ? 16 : -16);
          const fy = f.y - 34 - hopOffset;
          if (f.lastFeedback === "eat") {
            this.feedbackGfx.fillStyle(4704619, f.feedbackTimer);
            this.feedbackGfx.fillCircle(fx, fy, 4.5);
          } else if (f.lastFeedback === "cant_crack") {
            this.feedbackGfx.lineStyle(2.2, 14235689, f.feedbackTimer);
            this.feedbackGfx.beginPath();
            this.feedbackGfx.moveTo(fx - 4, fy - 4);
            this.feedbackGfx.lineTo(fx + 4, fy + 4);
            this.feedbackGfx.moveTo(fx + 4, fy - 4);
            this.feedbackGfx.lineTo(fx - 4, fy + 4);
            this.feedbackGfx.strokePath();
          } else if (f.lastFeedback === "drink") {
            this.feedbackGfx.fillStyle(5032432, f.feedbackTimer);
            this.feedbackGfx.fillCircle(fx, fy, 4);
          }
        }
      }
      for (const [id, spr] of this.finchSprites.entries()) {
        if (!activeIds.has(id)) {
          spr.destroy();
          this.finchSprites.delete(id);
        }
      }
    }
    updateWeatherParticles(dt, weather) {
      this.weatherGfx.clear();
      const showRain = weather === "berry_boom" || weather === "monsoon";
      const showAsh = weather === "volcanic_ash";
      const showWind = weather === "windstorm";
      const showDust = weather === "drought" || weather === "heatwave";
      if (!showRain && !showAsh && !showWind && !showDust) return;
      for (const p of this.weatherParticles) {
        if (showRain) {
          const heavy = weather === "monsoon";
          p.vx = heavy ? -140 : -35;
          p.vy = heavy ? 480 : 280;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          this.weatherGfx.lineStyle(heavy ? 1.8 : 1.2, 14282487, heavy ? 0.52 : 0.32);
          this.weatherGfx.beginPath();
          this.weatherGfx.moveTo(p.x, p.y);
          this.weatherGfx.lineTo(p.x + p.vx * 0.03, p.y + p.vy * 0.03);
          this.weatherGfx.strokePath();
        } else if (showAsh) {
          p.vx = -22 + Math.sin(p.y * 0.03) * 18;
          p.vy = 52;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          this.weatherGfx.fillStyle(4538429, 0.58);
          this.weatherGfx.fillCircle(p.x, p.y, p.size * 0.9);
        } else if (showWind) {
          p.vx = 420;
          p.vy = 25;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          this.weatherGfx.lineStyle(1.4, 15923189, 0.36);
          this.weatherGfx.beginPath();
          this.weatherGfx.moveTo(p.x, p.y);
          this.weatherGfx.lineTo(p.x - 28, p.y - 2);
          this.weatherGfx.strokePath();
        } else if (showDust) {
          p.vx = 35;
          p.vy = -12 + Math.sin(p.x * 0.02) * 10;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          this.weatherGfx.fillStyle(15253115, 0.35);
          this.weatherGfx.fillCircle(p.x, p.y, p.size * 0.8);
        }
        if (p.y > 680) p.y = -10;
        if (p.y < -15) p.y = 670;
        if (p.x > WORLD_WIDTH + 20) p.x = -10;
        if (p.x < -20) p.x = WORLD_WIDTH + 10;
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const sim = new IslandSimulation();
    const audio = new IslandAudio();
    audio.init().catch(() => {
    });
    const ui = new FieldJournalUI(sim, audio);
    const islandScene = new IslandScene();
    islandScene.setDependencies(sim, audio, ui);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#25424d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [islandScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        const pop = sim.getAliveFinches().length;
        const meanBeak = sim.getMeanBeakDepth();
        return {
          screen: sim.screen,
          score: sim.season * 100 + pop,
          lives: pop,
          season: sim.season,
          maxSeasons: MAX_SEASONS,
          population: pop,
          meanBeakDepth: meanBeak,
          leftMeanBeak: sim.getZoneMeanBeak("left"),
          rightMeanBeak: sim.getZoneMeanBeak("right"),
          weather: sim.getCurrentSeasonConfig().weather,
          barrierActive: sim.barrierActive,
          mutationRate: sim.mutationRate,
          warmingTrend: sim.warmingTrend,
          paused: sim.paused,
          speed: sim.speed,
          player: { x: 800, y: 360 }
        };
      },
      sim(seconds) {
        const stepSize = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / stepSize));
        for (let i = 0; i < steps; i++) {
          sim.step(stepSize);
        }
        ui.sync();
      },
      pause() {
        sim.paused = true;
        ui.sync();
      },
      resume() {
        sim.paused = false;
        ui.sync();
      },
      startExpedition() {
        sim.startExpedition();
        ui.sync();
      },
      nextSeason() {
        sim.advanceSeason();
        ui.sync();
      },
      toggleBarrier() {
        sim.toggleBarrier();
        ui.sync();
      },
      reset() {
        sim.resetExpedition(true);
        ui.sync();
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThTaGdXYi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zZWFzb25zLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9zY2VuZXMvSXNsYW5kU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgSXNsYW5kU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBJc2xhbmRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRmllbGRKb3VybmFsVUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IElzbGFuZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvSXNsYW5kU2NlbmUnO1xuaW1wb3J0IHsgTUFYX1NFQVNPTlMgfSBmcm9tICcuL3NlYXNvbnMnO1xuaW1wb3J0ICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gdW5rbm93biB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzIHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZTogYm9vbGVhbiB9IH0gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICAgIGZyYW1lPzogeyBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM6IG51bWJlcjsgd3JhcFQ6IG51bWJlciB9IH07IHUwOiBudW1iZXI7IHYwOiBudW1iZXI7IHUxOiBudW1iZXI7IHYxOiBudW1iZXIgfTtcbiAgICAgICAgdXZNYXRyaXg/OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gICAgICB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkIHx8ICF0ZXh0dXJlci5ydW4pIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiB0eXBlb2YgdGV4dHVyZXIsIGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZj8udTAgPT09IDAgJiZcbiAgICAgIGY/LnYwID09PSAxICYmXG4gICAgICBmPy51MSA9PT0gMSAmJlxuICAgICAgZj8udjEgPT09IDA7XG4gICAgaWYgKHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucykge1xuICAgICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICB9XG4gICAgaWYgKGh3UmVwZWF0ICYmIHRoaXMudXZNYXRyaXgpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBJc2xhbmRTaW11bGF0aW9uKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IElzbGFuZEF1ZGlvKCk7XG4gIGF1ZGlvLmluaXQoKS5jYXRjaCgoKSA9PiB7fSk7XG4gIGNvbnN0IHVpID0gbmV3IEZpZWxkSm91cm5hbFVJKHNpbSwgYXVkaW8pO1xuXG4gIGNvbnN0IGlzbGFuZFNjZW5lID0gbmV3IElzbGFuZFNjZW5lKCk7XG4gIGlzbGFuZFNjZW5lLnNldERlcGVuZGVuY2llcyhzaW0sIGF1ZGlvLCB1aSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjU0MjRkJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVJcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXRcbiAgICB9LFxuICAgIHNjZW5lOiBbaXNsYW5kU2NlbmVdXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgcG9wID0gc2ltLmdldEFsaXZlRmluY2hlcygpLmxlbmd0aDtcbiAgICAgIGNvbnN0IG1lYW5CZWFrID0gc2ltLmdldE1lYW5CZWFrRGVwdGgoKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNpbS5zZWFzb24gKiAxMDAgKyBwb3AsXG4gICAgICAgIGxpdmVzOiBwb3AsXG4gICAgICAgIHNlYXNvbjogc2ltLnNlYXNvbixcbiAgICAgICAgbWF4U2Vhc29uczogTUFYX1NFQVNPTlMsXG4gICAgICAgIHBvcHVsYXRpb246IHBvcCxcbiAgICAgICAgbWVhbkJlYWtEZXB0aDogbWVhbkJlYWssXG4gICAgICAgIGxlZnRNZWFuQmVhazogc2ltLmdldFpvbmVNZWFuQmVhaygnbGVmdCcpLFxuICAgICAgICByaWdodE1lYW5CZWFrOiBzaW0uZ2V0Wm9uZU1lYW5CZWFrKCdyaWdodCcpLFxuICAgICAgICB3ZWF0aGVyOiBzaW0uZ2V0Q3VycmVudFNlYXNvbkNvbmZpZygpLndlYXRoZXIsXG4gICAgICAgIGJhcnJpZXJBY3RpdmU6IHNpbS5iYXJyaWVyQWN0aXZlLFxuICAgICAgICBtdXRhdGlvblJhdGU6IHNpbS5tdXRhdGlvblJhdGUsXG4gICAgICAgIHdhcm1pbmdUcmVuZDogc2ltLndhcm1pbmdUcmVuZCxcbiAgICAgICAgcGF1c2VkOiBzaW0ucGF1c2VkLFxuICAgICAgICBzcGVlZDogc2ltLnNwZWVkLFxuICAgICAgICBwbGF5ZXI6IHsgeDogODAwLCB5OiAzNjAgfVxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBTaXplID0gMSAvIDYwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwU2l6ZSkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKHN0ZXBTaXplKTtcbiAgICAgIH1cbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICBzdGFydEV4cGVkaXRpb24oKSB7XG4gICAgICBzaW0uc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgICB1aS5zeW5jKCk7XG4gICAgfSxcbiAgICBuZXh0U2Vhc29uKCkge1xuICAgICAgc2ltLmFkdmFuY2VTZWFzb24oKTtcbiAgICAgIHVpLnN5bmMoKTtcbiAgICB9LFxuICAgIHRvZ2dsZUJhcnJpZXIoKSB7XG4gICAgICBzaW0udG9nZ2xlQmFycmllcigpO1xuICAgICAgdWkuc3luYygpO1xuICAgIH0sXG4gICAgcmVzZXQoKSB7XG4gICAgICBzaW0ucmVzZXRFeHBlZGl0aW9uKHRydWUpO1xuICAgICAgdWkuc3luYygpO1xuICAgIH1cbiAgfTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCB7IFNlYXNvbkNvbmZpZywgV2VhdGhlclR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1BWF9TRUFTT05TID0gMjA7XG5cbmV4cG9ydCBjb25zdCBTRUFTT05fU0NIRURVTEU6IFNlYXNvbkNvbmZpZ1tdID0gW1xuICB7XG4gICAgc2Vhc29uOiAxLFxuICAgIHdlYXRoZXI6ICdiZXJyeV9ib29tJyxcbiAgICBsYWJlbDogJ1JhaW55IEJlcnJ5IEJvb20nLFxuICAgIGJhZGdlQ2xhc3M6ICcnLFxuICAgIGJlcnJ5UmF0ZTogMS4zNSxcbiAgICBzZWVkUmF0ZTogMC42NSxcbiAgICBoYXdrQWN0aXZpdHk6IDAuMTUsXG4gICAgdGlkZVJpc2U6IGZhbHNlLFxuICAgIHdpbmRTdHJlbmd0aDogMC4xLFxuICAgIGhlYXREcmFpbjogMC4wLFxuICAgIHN1bW1hcnlIaW50OiAnR2VudGxlIHJhaW5zIGJ1cnN0IHRoZSBzaHJ1YnMgd2l0aCBzb2Z0IHJ1YnkgYmVycmllcyBhbmQgbmVjdGFyLidcbiAgfSxcbiAge1xuICAgIHNlYXNvbjogMixcbiAgICB3ZWF0aGVyOiAnYmVycnlfYm9vbScsXG4gICAgbGFiZWw6ICdMdXNoIEJlcnJ5IFNlYXNvbicsXG4gICAgYmFkZ2VDbGFzczogJycsXG4gICAgYmVycnlSYXRlOiAxLjQ1LFxuICAgIHNlZWRSYXRlOiAwLjU1LFxuICAgIGhhd2tBY3Rpdml0eTogMC4yNSxcbiAgICB0aWRlUmlzZTogZmFsc2UsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjEyLFxuICAgIGhlYXREcmFpbjogMC4wLFxuICAgIHN1bW1hcnlIaW50OiAnQWJ1bmRhbnQgYmVycmllcyByZXdhcmQgbmltYmxlLCBzbGVuZGVyLWJlYWtlZCBmb3JhZ2Vycy4nXG4gIH0sXG4gIHtcbiAgICBzZWFzb246IDMsXG4gICAgd2VhdGhlcjogJ2Ryb3VnaHQnLFxuICAgIGxhYmVsOiAnSGFyZC1TZWVkIERyb3VnaHQnLFxuICAgIGJhZGdlQ2xhc3M6ICdkcm91Z2h0JyxcbiAgICBiZXJyeVJhdGU6IDAuMjIsXG4gICAgc2VlZFJhdGU6IDEuNDUsXG4gICAgaGF3a0FjdGl2aXR5OiAwLjM1LFxuICAgIHRpZGVSaXNlOiBmYWxzZSxcbiAgICB3aW5kU3RyZW5ndGg6IDAuMixcbiAgICBoZWF0RHJhaW46IDAuMjUsXG4gICAgc3VtbWFyeUhpbnQ6ICdEcnkgdHJhZGUgd2luZHMgd2l0aGVyIHNvZnQgZnJ1aXQ7IG9ubHkgdGhpY2stc2hlbGxlZCB0aG9ybnkgc2VlZHMgZW5kdXJlLidcbiAgfSxcbiAge1xuICAgIHNlYXNvbjogNCxcbiAgICB3ZWF0aGVyOiAnZHJvdWdodCcsXG4gICAgbGFiZWw6ICdTZXZlcmUgRHJvdWdodCcsXG4gICAgYmFkZ2VDbGFzczogJ2Ryb3VnaHQnLFxuICAgIGJlcnJ5UmF0ZTogMC4xMixcbiAgICBzZWVkUmF0ZTogMS41NSxcbiAgICBoYXdrQWN0aXZpdHk6IDAuNDUsXG4gICAgdGlkZVJpc2U6IGZhbHNlLFxuICAgIHdpbmRTdHJlbmd0aDogMC4yNSxcbiAgICBoZWF0RHJhaW46IDAuMzUsXG4gICAgc3VtbWFyeUhpbnQ6ICdEcm91Z2h0IGRlZXBlbnMhIE9ubHkgZGVlcCwgaGVhdnkgYmVha3MgY2FuIGNyYWNrIHRoZSB3b29keSBudXRzLidcbiAgfSxcbiAge1xuICAgIHNlYXNvbjogNSxcbiAgICB3ZWF0aGVyOiAnbW9uc29vbicsXG4gICAgbGFiZWw6ICdNb25zb29uIERlbHVnZScsXG4gICAgYmFkZ2VDbGFzczogJ21vbnNvb24nLFxuICAgIGJlcnJ5UmF0ZTogMS40LFxuICAgIHNlZWRSYXRlOiAwLjI1LFxuICAgIGhhd2tBY3Rpdml0eTogMC4xNSxcbiAgICB0aWRlUmlzZTogZmFsc2UsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjQsXG4gICAgaGVhdERyYWluOiAwLjAsXG4gICAgc3VtbWFyeUhpbnQ6ICdUb3JyZW50aWFsIG1vbnNvb25zIHJvdCBoYXJkIG51dHMgb24gdGhlIGdyb3VuZCB3aGlsZSB0ZW5kZXIgc2hvb3RzIGV4cGxvZGUuJ1xuICB9LFxuICB7XG4gICAgc2Vhc29uOiA2LFxuICAgIHdlYXRoZXI6ICdyaXNpbmdfdGlkZXMnLFxuICAgIGxhYmVsOiAnUmlzaW5nIFRpZGVzJyxcbiAgICBiYWRnZUNsYXNzOiAnbW9uc29vbicsXG4gICAgYmVycnlSYXRlOiAxLjAsXG4gICAgc2VlZFJhdGU6IDAuODUsXG4gICAgaGF3a0FjdGl2aXR5OiAwLjUsXG4gICAgdGlkZVJpc2U6IHRydWUsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjI1LFxuICAgIGhlYXREcmFpbjogMC4wLFxuICAgIHN1bW1hcnlIaW50OiAnSGlnaCB0aWRlcyBmbG9vZCBsb3cgY29hc3RhbCBwYXRjaGVzLCBjcm93ZGluZyBiaXJkcyBvbnRvIHJvY2t5IGxlZGdlcy4nXG4gIH0sXG4gIHtcbiAgICBzZWFzb246IDcsXG4gICAgd2VhdGhlcjogJ3ZvbGNhbmljX2FzaCcsXG4gICAgbGFiZWw6ICdWb2xjYW5pYyBBc2ggRmFsbCcsXG4gICAgYmFkZ2VDbGFzczogJ2FzaCcsXG4gICAgYmVycnlSYXRlOiAwLjEsXG4gICAgc2VlZFJhdGU6IDEuMzUsXG4gICAgaGF3a0FjdGl2aXR5OiAwLjMsXG4gICAgdGlkZVJpc2U6IGZhbHNlLFxuICAgIHdpbmRTdHJlbmd0aDogMC4zLFxuICAgIGhlYXREcmFpbjogMC4yLFxuICAgIHN1bW1hcnlIaW50OiAnQXNoIGJsYW5rZXRzIHNvZnQgYmxvc3NvbXM7IGhhcmR5IHRob3JueSBzZWVkIHBvZHMgcmVtYWluIHRoZSBzb2xlIG1lYWwuJ1xuICB9LFxuICB7XG4gICAgc2Vhc29uOiA4LFxuICAgIHdlYXRoZXI6ICdoZWF0d2F2ZScsXG4gICAgbGFiZWw6ICdTY29yY2hpbmcgSGVhdHdhdmUnLFxuICAgIGJhZGdlQ2xhc3M6ICdkYW5nZXInLFxuICAgIGJlcnJ5UmF0ZTogMC4zNSxcbiAgICBzZWVkUmF0ZTogMS4zLFxuICAgIGhhd2tBY3Rpdml0eTogMC41NSxcbiAgICB0aWRlUmlzZTogZmFsc2UsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjE1LFxuICAgIGhlYXREcmFpbjogMC44NSxcbiAgICBzdW1tYXJ5SGludDogJ0JsaXN0ZXJpbmcgaGVhdCBkcmllcyB1cCBzaGFsbG93IHNwcmluZ3MsIGRyYWluaW5nIGVuZXJneSBhY3Jvc3MgdGhlIGZsb2NrLidcbiAgfSxcbiAge1xuICAgIHNlYXNvbjogOSxcbiAgICB3ZWF0aGVyOiAnYmVycnlfYm9vbScsXG4gICAgbGFiZWw6ICdSYWlueSBCZXJyeSBCb29tJyxcbiAgICBiYWRnZUNsYXNzOiAnJyxcbiAgICBiZXJyeVJhdGU6IDEuNSxcbiAgICBzZWVkUmF0ZTogMC40NSxcbiAgICBoYXdrQWN0aXZpdHk6IDAuMjUsXG4gICAgdGlkZVJpc2U6IGZhbHNlLFxuICAgIHdpbmRTdHJlbmd0aDogMC4xLFxuICAgIGhlYXREcmFpbjogMC4wLFxuICAgIHN1bW1hcnlIaW50OiAnV2FybSByYWlucyByZXN0b3JlIGVtZXJhbGQgYmVycnkgc2hydWJzIGFjcm9zcyB0aGUgdm9sY2FuaWMgdGVycmFjZXMuJ1xuICB9LFxuICB7XG4gICAgc2Vhc29uOiAxMCxcbiAgICB3ZWF0aGVyOiAnd2luZHN0b3JtJyxcbiAgICBsYWJlbDogJ0dhbGUgV2luZHN0b3JtJyxcbiAgICBiYWRnZUNsYXNzOiAnbW9uc29vbicsXG4gICAgYmVycnlSYXRlOiAwLjg1LFxuICAgIHNlZWRSYXRlOiAwLjU1LFxuICAgIGhhd2tBY3Rpdml0eTogMC40LFxuICAgIHRpZGVSaXNlOiBmYWxzZSxcbiAgICB3aW5kU3RyZW5ndGg6IDAuOTUsXG4gICAgaGVhdERyYWluOiAwLjEsXG4gICAgc3VtbWFyeUhpbnQ6ICdGaWVyY2UgZ3VzdHMgc3dlZXAgbG9vc2Ugc2VlZHMgYXdheTsgYWdpbGUgYmlyZHMgY2xpbmcgdG8gc2hlbHRlcmVkIGJ1c2hlcy4nXG4gIH0sXG4gIHtcbiAgICBzZWFzb246IDExLFxuICAgIHdlYXRoZXI6ICdkcm91Z2h0JyxcbiAgICBsYWJlbDogJ0hhcmQtU2VlZCBEcm91Z2h0JyxcbiAgICBiYWRnZUNsYXNzOiAnZHJvdWdodCcsXG4gICAgYmVycnlSYXRlOiAwLjIsXG4gICAgc2VlZFJhdGU6IDEuNSxcbiAgICBoYXdrQWN0aXZpdHk6IDAuNSxcbiAgICB0aWRlUmlzZTogZmFsc2UsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjIsXG4gICAgaGVhdERyYWluOiAwLjMsXG4gICAgc3VtbWFyeUhpbnQ6ICdSYWluIGNsb3VkcyBieXBhc3MgdGhlIGFyY2hpcGVsYWdvLCBsZWF2aW5nIHRvdWdoIHdvb2R5IHNlZWQgcG9kcy4nXG4gIH0sXG4gIHtcbiAgICBzZWFzb246IDEyLFxuICAgIHdlYXRoZXI6ICd2b2xjYW5pY19hc2gnLFxuICAgIGxhYmVsOiAnVm9sY2FuaWMgQXNoIEZhbGwnLFxuICAgIGJhZGdlQ2xhc3M6ICdhc2gnLFxuICAgIGJlcnJ5UmF0ZTogMC4wOCxcbiAgICBzZWVkUmF0ZTogMS40LFxuICAgIGhhd2tBY3Rpdml0eTogMC4zNSxcbiAgICB0aWRlUmlzZTogZmFsc2UsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjM1LFxuICAgIGhlYXREcmFpbjogMC4yNSxcbiAgICBzdW1tYXJ5SGludDogJ0EgZGlzdGFudCBjYWxkZXJhIHZlbnRzIGFzaDsgb25seSBoZWF2eS1iZWFrZWQgc2VlZCBjcmFja2VycyB0aHJpdmUuJ1xuICB9LFxuICB7XG4gICAgc2Vhc29uOiAxMyxcbiAgICB3ZWF0aGVyOiAnbW9uc29vbicsXG4gICAgbGFiZWw6ICdNb25zb29uIERlbHVnZScsXG4gICAgYmFkZ2VDbGFzczogJ21vbnNvb24nLFxuICAgIGJlcnJ5UmF0ZTogMS40NSxcbiAgICBzZWVkUmF0ZTogMC4yLFxuICAgIGhhd2tBY3Rpdml0eTogMC4yLFxuICAgIHRpZGVSaXNlOiB0cnVlLFxuICAgIHdpbmRTdHJlbmd0aDogMC40NSxcbiAgICBoZWF0RHJhaW46IDAuMCxcbiAgICBzdW1tYXJ5SGludDogJ1NvYWtpbmcgbW9uc29vbnMgcm90IGhhcmQgbnV0cyBhbmQgcmFpc2UgY29hc3RhbCB3YXRlciBsZXZlbHMuJ1xuICB9LFxuICB7XG4gICAgc2Vhc29uOiAxNCxcbiAgICB3ZWF0aGVyOiAnYmVycnlfYm9vbScsXG4gICAgbGFiZWw6ICdOZWN0YXIgJiBCZXJyeSBCbG9vbScsXG4gICAgYmFkZ2VDbGFzczogJycsXG4gICAgYmVycnlSYXRlOiAxLjUsXG4gICAgc2VlZFJhdGU6IDAuNSxcbiAgICBoYXdrQWN0aXZpdHk6IDAuNDUsXG4gICAgdGlkZVJpc2U6IGZhbHNlLFxuICAgIHdpbmRTdHJlbmd0aDogMC4xMixcbiAgICBoZWF0RHJhaW46IDAuMCxcbiAgICBzdW1tYXJ5SGludDogJ1N1bmxpdCBibG9vbXMgZmVlZCBzbGVuZGVyLWJlYWtlZCBmaW5jaGVzIHdoaWxlIGhhd2tzIHBhdHJvbCB0aGUgY2xpZmZzLidcbiAgfSxcbiAge1xuICAgIHNlYXNvbjogMTUsXG4gICAgd2VhdGhlcjogJ2hlYXR3YXZlJyxcbiAgICBsYWJlbDogJ1JlbGVudGxlc3MgSGVhdHdhdmUnLFxuICAgIGJhZGdlQ2xhc3M6ICdkYW5nZXInLFxuICAgIGJlcnJ5UmF0ZTogMC4yNSxcbiAgICBzZWVkUmF0ZTogMS40LFxuICAgIGhhd2tBY3Rpdml0eTogMC42NSxcbiAgICB0aWRlUmlzZTogZmFsc2UsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjE4LFxuICAgIGhlYXREcmFpbjogMC45NSxcbiAgICBzdW1tYXJ5SGludDogJ1BhcmNoZWQgd2F0ZXJpbmcgaG9sZXMgYW5kIHBhdHJvbGxpbmcgaGF3a3MgdGVzdCBldmVyeSBmaW5jaC4nXG4gIH0sXG4gIHtcbiAgICBzZWFzb246IDE2LFxuICAgIHdlYXRoZXI6ICd3aW5kc3Rvcm0nLFxuICAgIGxhYmVsOiAnQ29hc3RhbCBXaW5kc3Rvcm0nLFxuICAgIGJhZGdlQ2xhc3M6ICdtb25zb29uJyxcbiAgICBiZXJyeVJhdGU6IDAuNzUsXG4gICAgc2VlZFJhdGU6IDAuNyxcbiAgICBoYXdrQWN0aXZpdHk6IDAuNDUsXG4gICAgdGlkZVJpc2U6IGZhbHNlLFxuICAgIHdpbmRTdHJlbmd0aDogMC45LFxuICAgIGhlYXREcmFpbjogMC4xLFxuICAgIHN1bW1hcnlIaW50OiAnU2FsdCBnYWxlcyBzY2F0dGVyIHNlZWRzIGRvd24gdGhlIHNsb3Blczsgb25seSB3ZWxsLWZlZCBiaXJkcyBlbmR1cmUuJ1xuICB9LFxuICB7XG4gICAgc2Vhc29uOiAxNyxcbiAgICB3ZWF0aGVyOiAnZHJvdWdodCcsXG4gICAgbGFiZWw6ICdTZXZlcmUgRHJvdWdodCcsXG4gICAgYmFkZ2VDbGFzczogJ2Ryb3VnaHQnLFxuICAgIGJlcnJ5UmF0ZTogMC4xMixcbiAgICBzZWVkUmF0ZTogMS41NSxcbiAgICBoYXdrQWN0aXZpdHk6IDAuNixcbiAgICB0aWRlUmlzZTogZmFsc2UsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjIyLFxuICAgIGhlYXREcmFpbjogMC40LFxuICAgIHN1bW1hcnlIaW50OiAnQ3JhY2tlZCBlYXJ0aCBhbmQgdGhvcm55IHNjcnViIHB1c2ggaGVhdnktYmVhayBhbGxlbGVzIHRvIHRoZSBmb3JlLidcbiAgfSxcbiAge1xuICAgIHNlYXNvbjogMTgsXG4gICAgd2VhdGhlcjogJ3Jpc2luZ190aWRlcycsXG4gICAgbGFiZWw6ICdIaWdoIFNwcmluZyBUaWRlcycsXG4gICAgYmFkZ2VDbGFzczogJ21vbnNvb24nLFxuICAgIGJlcnJ5UmF0ZTogMS4xNSxcbiAgICBzZWVkUmF0ZTogMC43NSxcbiAgICBoYXdrQWN0aXZpdHk6IDAuNTUsXG4gICAgdGlkZVJpc2U6IHRydWUsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjMsXG4gICAgaGVhdERyYWluOiAwLjAsXG4gICAgc3VtbWFyeUhpbnQ6ICdTdXJnaW5nIHRpZGVzIGNvdmVyIGxvd2xhbmQgc2NydWIsIGZvcmNpbmcgZmxvY2tzIG9udG8gdXBsYW5kIHJpZGdlcy4nXG4gIH0sXG4gIHtcbiAgICBzZWFzb246IDE5LFxuICAgIHdlYXRoZXI6ICdiZXJyeV9ib29tJyxcbiAgICBsYWJlbDogJ0xhdGUgUmFpbnkgQm9vbScsXG4gICAgYmFkZ2VDbGFzczogJycsXG4gICAgYmVycnlSYXRlOiAxLjM1LFxuICAgIHNlZWRSYXRlOiAwLjY1LFxuICAgIGhhd2tBY3Rpdml0eTogMC4zNSxcbiAgICB0aWRlUmlzZTogZmFsc2UsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjEyLFxuICAgIGhlYXREcmFpbjogMC4wLFxuICAgIHN1bW1hcnlIaW50OiAnQSBidXJzdCBvZiBzb2Z0IGJlcnJpZXMgdGVzdHMgd2hldGhlciB0aGluLWJlYWsgYWxsZWxlcyBzdXJ2aXZlZC4nXG4gIH0sXG4gIHtcbiAgICBzZWFzb246IDIwLFxuICAgIHdlYXRoZXI6ICdkcm91Z2h0JyxcbiAgICBsYWJlbDogJ0ZpbmFsIERyeSBTZWFzb24nLFxuICAgIGJhZGdlQ2xhc3M6ICdkcm91Z2h0JyxcbiAgICBiZXJyeVJhdGU6IDAuMjUsXG4gICAgc2VlZFJhdGU6IDEuNDUsXG4gICAgaGF3a0FjdGl2aXR5OiAwLjUsXG4gICAgdGlkZVJpc2U6IGZhbHNlLFxuICAgIHdpbmRTdHJlbmd0aDogMC4yLFxuICAgIGhlYXREcmFpbjogMC4zNSxcbiAgICBzdW1tYXJ5SGludDogJ0ZpbmFsIHNlYXNvbiBvZiB0aGUgZXhwZWRpdGlvblx1MjAxNGxvZ2dpbmcgdGhlIGV2b2x2ZWQgYmVhayBkaXN0cmlidXRpb24uJ1xuICB9XG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2Vhc29uQ29uZmlnKHNlYXNvbk51bTogbnVtYmVyKTogU2Vhc29uQ29uZmlnIHtcbiAgY29uc3QgaWR4ID0gKChzZWFzb25OdW0gLSAxKSAlIFNFQVNPTl9TQ0hFRFVMRS5sZW5ndGggKyBTRUFTT05fU0NIRURVTEUubGVuZ3RoKSAlIFNFQVNPTl9TQ0hFRFVMRS5sZW5ndGg7XG4gIHJldHVybiBTRUFTT05fU0NIRURVTEVbaWR4XTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkRmllbGROb3RlKHBhcmFtczoge1xuICBzZWFzb246IG51bWJlcjtcbiAgd2VhdGhlcjogV2VhdGhlclR5cGU7XG4gIG1lYW5CZWFrOiBudW1iZXI7XG4gIHByZXZNZWFuQmVhazogbnVtYmVyIHwgbnVsbDtcbiAgYmFycmllckFjdGl2ZTogYm9vbGVhbjtcbiAgbGVmdE1lYW46IG51bWJlciB8IG51bGw7XG4gIHJpZ2h0TWVhbjogbnVtYmVyIHwgbnVsbDtcbiAgd2FybWluZ1RyZW5kOiBudW1iZXI7XG59KTogc3RyaW5nIHtcbiAgY29uc3QgeyBzZWFzb24sIHdlYXRoZXIsIG1lYW5CZWFrLCBwcmV2TWVhbkJlYWssIGJhcnJpZXJBY3RpdmUsIGxlZnRNZWFuLCByaWdodE1lYW4sIHdhcm1pbmdUcmVuZCB9ID0gcGFyYW1zO1xuXG4gIGlmIChiYXJyaWVyQWN0aXZlICYmIGxlZnRNZWFuICE9PSBudWxsICYmIHJpZ2h0TWVhbiAhPT0gbnVsbCkge1xuICAgIGNvbnN0IGdhcCA9IE1hdGguYWJzKHJpZ2h0TWVhbiAtIGxlZnRNZWFuKTtcbiAgICBpZiAoZ2FwID49IDEuMikge1xuICAgICAgcmV0dXJuIGBTcGVjaWF0aW9uIGluIHByb2dyZXNzISBXZXN0IENvdmUgKCR7bGVmdE1lYW4udG9GaXhlZCgxKX1tbSkgJiBFYXN0IFJpZGdlICgke3JpZ2h0TWVhbi50b0ZpeGVkKDEpfW1tKSBoYXZlIGRpdmVyZ2VkIGJ5ICR7Z2FwLnRvRml4ZWQoMSl9bW0gYWNyb3NzIHRoZSB2b2xjYW5pYyBiYXJyaWVyLmA7XG4gICAgfVxuICAgIHJldHVybiBgSXNsYW5kIHNwbGl0OiBXZXN0IENvdmUgZmF2b3JzIHNvZnQgYmVycmllcyAoJHtsZWZ0TWVhbi50b0ZpeGVkKDEpfW1tKSB3aGlsZSByYWluLXNoYWRvd2VkIEVhc3QgUmlkZ2UgZmF2b3JzIGhhcmQgc2VlZHMgKCR7cmlnaHRNZWFuLnRvRml4ZWQoMSl9bW0pLmA7XG4gIH1cblxuICBpZiAocHJldk1lYW5CZWFrICE9PSBudWxsKSB7XG4gICAgY29uc3QgZGVsdGEgPSBtZWFuQmVhayAtIHByZXZNZWFuQmVhaztcbiAgICBpZiAoZGVsdGEgPj0gMC4zNSkge1xuICAgICAgcmV0dXJuIGBTZWFzb24gJHtzZWFzb259OiBUaGljay1iZWFrZWQgc3Vydml2b3JzIGRvbWluYXRlZCByZXByb2R1Y3Rpb24sIHNoaWZ0aW5nIHRoZSBmbG9jayBhdmVyYWdlIHVwICske2RlbHRhLnRvRml4ZWQoMSl9bW0gdG8gJHttZWFuQmVhay50b0ZpeGVkKDEpfW1tLmA7XG4gICAgfVxuICAgIGlmIChkZWx0YSA8PSAtMC4zNSkge1xuICAgICAgcmV0dXJuIGBTZWFzb24gJHtzZWFzb259OiBTbGVuZGVyLWJlYWtlZCBmaW5jaGVzIHRocml2ZWQgb24gc29mdCBmb29kLCBzaGlmdGluZyB0aGUgbmV4dCBnZW5lcmF0aW9uIGRvd24gJHtkZWx0YS50b0ZpeGVkKDEpfW1tIHRvICR7bWVhbkJlYWsudG9GaXhlZCgxKX1tbS5gO1xuICAgIH1cbiAgfVxuXG4gIGlmICh3YXJtaW5nVHJlbmQgPj0gNjAgJiYgc2Vhc29uID49IDgpIHtcbiAgICByZXR1cm4gYFdhcm1pbmcgdHJlbmQgKCR7d2FybWluZ1RyZW5kfSUpIGlzIHBlcm1hbmVudGx5IGRyeWluZyBmbG9yYSB0b3dhcmQgdGhvcm55IHNjcnViLCBmYXZvcmluZyB0aGlja2VyIGJlYWtzICgke21lYW5CZWFrLnRvRml4ZWQoMSl9bW0pLmA7XG4gIH1cblxuICBjb25zdCBjZmcgPSBnZXRTZWFzb25Db25maWcoc2Vhc29uKTtcbiAgcmV0dXJuIGNmZy5zdW1tYXJ5SGludDtcbn1cbiIsICJpbXBvcnQge1xuICBCZWFrTW9ycGgsXG4gIEJ1c2gsXG4gIEZpbmNoLFxuICBGb29kSXRlbSxcbiAgRm9vZEtpbmQsXG4gIEhhd2tFbnRpdHksXG4gIFNlYXNvbkNvbmZpZyxcbiAgU2Vhc29uUmVjb3JkLFxuICBTaW1FdmVudCxcbiAgV2F0ZXJpbmdIb2xlLFxuICBab25lSWRcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBidWlsZEZpZWxkTm90ZSwgZ2V0U2Vhc29uQ29uZmlnLCBNQVhfU0VBU09OUyB9IGZyb20gJy4vc2Vhc29ucyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XSURUSCA9IDE2MDA7XG5leHBvcnQgY29uc3QgQkFSUklFUl9YID0gODAwO1xuZXhwb3J0IGNvbnN0IEJBUlJJRVJfSEFMRl9XSURUSCA9IDQ0O1xuZXhwb3J0IGNvbnN0IEdST1VORF9CQVNFX1kgPSA1NDU7XG5leHBvcnQgY29uc3QgU0VBU09OX0RVUkFUSU9OID0gMTAuMDsgLy8gc2Vjb25kcyBhdCAxeCBzcGVlZFxuZXhwb3J0IGNvbnN0IE1JTl9CRUFLID0gNi4wO1xuZXhwb3J0IGNvbnN0IE1BWF9CRUFLID0gMTQuMDtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEJlYWtNb3JwaChiZWFrRGVwdGg6IG51bWJlcik6IEJlYWtNb3JwaCB7XG4gIGlmIChiZWFrRGVwdGggPCA4LjkpIHJldHVybiAndGhpbic7XG4gIGlmIChiZWFrRGVwdGggPiAxMS4xKSByZXR1cm4gJ3RoaWNrJztcbiAgcmV0dXJuICdtZWRpdW0nO1xufVxuXG5leHBvcnQgY2xhc3MgSXNsYW5kU2ltdWxhdGlvbiB7XG4gIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBzZWFzb24gPSAxO1xuICBzZWFzb25FbGFwc2VkID0gMDtcbiAgcGF1c2VkID0gZmFsc2U7XG4gIHNwZWVkID0gMTtcbiAgbXV0YXRpb25SYXRlID0gMC40NTsgLy8gbW0gc3RkIGRldlxuICB3YXJtaW5nVHJlbmQgPSAyMDsgLy8gMC4uMTAwJVxuICBiYXJyaWVyQWN0aXZlID0gZmFsc2U7XG4gIGV4cGVkaXRpb25Db21wbGV0ZWQgPSBmYWxzZTtcbiAgY29udGludWVQYXN0MjAgPSBmYWxzZTtcblxuICBmaW5jaGVzOiBGaW5jaFtdID0gW107XG4gIGJ1c2hlczogQnVzaFtdID0gW107XG4gIGZvb2RzOiBGb29kSXRlbVtdID0gW107XG4gIHdhdGVyaW5nSG9sZXM6IFdhdGVyaW5nSG9sZVtdID0gW107XG4gIGhhd2s6IEhhd2tFbnRpdHk7XG4gIGhpc3Rvcnk6IFNlYXNvblJlY29yZFtdID0gW107XG4gIGZpZWxkTm90ZSA9ICcnO1xuICBzZWxlY3RlZEZpbmNoSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBldmVudHM6IFNpbUV2ZW50W10gPSBbXTtcblxuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgZm9vZFNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHJuZ1N0YXRlID0gMTgzNTA5MTU7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5oYXdrID0gdGhpcy5jcmVhdGVJZGxlSGF3aygpO1xuICAgIHRoaXMuc2V0dXBXb3JsZCgpO1xuICAgIHRoaXMucmVzZXRFeHBlZGl0aW9uKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIC8vIE11bGJlcnJ5MzIgZGV0ZXJtaW5pc3RpYyBQUk5HXG4gICAgbGV0IHQgPSAodGhpcy5ybmdTdGF0ZSArPSAweDZkMmI3OWY1KTtcbiAgICB0ID0gTWF0aC5pbXVsKHQgXiAodCA+Pj4gMTUpLCB0IHwgMSk7XG4gICAgdCBePSB0ICsgTWF0aC5pbXVsKHQgXiAodCA+Pj4gNyksIHQgfCA2MSk7XG4gICAgcmV0dXJuICgodCBeICh0ID4+PiAxNCkpID4+PiAwKSAvIDQyOTQ5NjcyOTY7XG4gIH1cblxuICBwcml2YXRlIHJhbmRHYXVzc2lhbigpOiBudW1iZXIge1xuICAgIGNvbnN0IHUxID0gTWF0aC5tYXgoMWUtNiwgdGhpcy5yYW5kKCkpO1xuICAgIGNvbnN0IHUyID0gdGhpcy5yYW5kKCk7XG4gICAgcmV0dXJuIE1hdGguc3FydCgtMi4wICogTWF0aC5sb2codTEpKSAqIE1hdGguY29zKDIuMCAqIE1hdGguUEkgKiB1Mik7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUlkbGVIYXdrKCk6IEhhd2tFbnRpdHkge1xuICAgIHJldHVybiB7XG4gICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgeDogLTE2MCxcbiAgICAgIHk6IDEyMCxcbiAgICAgIHZ4OiAyMjAsXG4gICAgICB2eTogMCxcbiAgICAgIHN3b29waW5nOiBmYWxzZSxcbiAgICAgIHRhcmdldEZpbmNoSWQ6IG51bGwsXG4gICAgICBjb29sZG93bjogNC41LFxuICAgICAgZmxhcFBoYXNlOiAwXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBXb3JsZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ1c2hlcyA9IFtcbiAgICAgIC8vIExlZnQgem9uZSAoV2VzdCBDb3ZlKSBcdTIwMTQgbWl4IG9mIGJlcnJ5ICYgc2VlZCwgc2xpZ2h0bHkgcmljaGVyIGluIGJlcnJpZXNcbiAgICAgIHsgaWQ6IDEsIGtpbmQ6ICdiZXJyeScsIHpvbmU6ICdsZWZ0JywgeDogMTMwLCB5OiA1NTYsIGVsZXZhdGlvbjogJ2xvdycsIGZsb29kZWQ6IGZhbHNlLCB2aXRhbGl0eTogMSB9LFxuICAgICAgeyBpZDogMiwga2luZDogJ3NlZWQnLCB6b25lOiAnbGVmdCcsIHg6IDI0NSwgeTogNTI2LCBlbGV2YXRpb246ICdoaWdoJywgZmxvb2RlZDogZmFsc2UsIHZpdGFsaXR5OiAxIH0sXG4gICAgICB7IGlkOiAzLCBraW5kOiAnYmVycnknLCB6b25lOiAnbGVmdCcsIHg6IDM3NSwgeTogNTUyLCBlbGV2YXRpb246ICdsb3cnLCBmbG9vZGVkOiBmYWxzZSwgdml0YWxpdHk6IDEgfSxcbiAgICAgIHsgaWQ6IDQsIGtpbmQ6ICdiZXJyeScsIHpvbmU6ICdsZWZ0JywgeDogNTA1LCB5OiA1MjIsIGVsZXZhdGlvbjogJ2hpZ2gnLCBmbG9vZGVkOiBmYWxzZSwgdml0YWxpdHk6IDEgfSxcbiAgICAgIHsgaWQ6IDUsIGtpbmQ6ICdzZWVkJywgem9uZTogJ2xlZnQnLCB4OiA2MzUsIHk6IDU0NCwgZWxldmF0aW9uOiAnbG93JywgZmxvb2RlZDogZmFsc2UsIHZpdGFsaXR5OiAxIH0sXG4gICAgICB7IGlkOiA2LCBraW5kOiAnYmVycnknLCB6b25lOiAnbGVmdCcsIHg6IDcxNSwgeTogNTI0LCBlbGV2YXRpb246ICdoaWdoJywgZmxvb2RlZDogZmFsc2UsIHZpdGFsaXR5OiAxIH0sXG5cbiAgICAgIC8vIFJpZ2h0IHpvbmUgKEVhc3QgUmlkZ2UpIFx1MjAxNCBtaXggb2YgYmVycnkgJiBzZWVkLCBzbGlnaHRseSByaWNoZXIgaW4gaGFyZCBzZWVkc1xuICAgICAgeyBpZDogNywga2luZDogJ3NlZWQnLCB6b25lOiAncmlnaHQnLCB4OiA4OTAsIHk6IDUyNCwgZWxldmF0aW9uOiAnaGlnaCcsIGZsb29kZWQ6IGZhbHNlLCB2aXRhbGl0eTogMSB9LFxuICAgICAgeyBpZDogOCwga2luZDogJ2JlcnJ5Jywgem9uZTogJ3JpZ2h0JywgeDogOTk1LCB5OiA1NTQsIGVsZXZhdGlvbjogJ2xvdycsIGZsb29kZWQ6IGZhbHNlLCB2aXRhbGl0eTogMSB9LFxuICAgICAgeyBpZDogOSwga2luZDogJ3NlZWQnLCB6b25lOiAncmlnaHQnLCB4OiAxMTIwLCB5OiA1MjIsIGVsZXZhdGlvbjogJ2hpZ2gnLCBmbG9vZGVkOiBmYWxzZSwgdml0YWxpdHk6IDEgfSxcbiAgICAgIHsgaWQ6IDEwLCBraW5kOiAnc2VlZCcsIHpvbmU6ICdyaWdodCcsIHg6IDEyNTUsIHk6IDU0OCwgZWxldmF0aW9uOiAnbG93JywgZmxvb2RlZDogZmFsc2UsIHZpdGFsaXR5OiAxIH0sXG4gICAgICB7IGlkOiAxMSwga2luZDogJ2JlcnJ5Jywgem9uZTogJ3JpZ2h0JywgeDogMTM3NSwgeTogNTI2LCBlbGV2YXRpb246ICdoaWdoJywgZmxvb2RlZDogZmFsc2UsIHZpdGFsaXR5OiAxIH0sXG4gICAgICB7IGlkOiAxMiwga2luZDogJ3NlZWQnLCB6b25lOiAncmlnaHQnLCB4OiAxNDgwLCB5OiA1NTIsIGVsZXZhdGlvbjogJ2xvdycsIGZsb29kZWQ6IGZhbHNlLCB2aXRhbGl0eTogMSB9XG4gICAgXTtcblxuICAgIHRoaXMud2F0ZXJpbmdIb2xlcyA9IFtcbiAgICAgIHsgaWQ6IDEsIHpvbmU6ICdsZWZ0JywgeDogMzEwLCB5OiA1NjIsIHdhdGVyTGV2ZWw6IDEgfSxcbiAgICAgIHsgaWQ6IDIsIHpvbmU6ICdsZWZ0JywgeDogNTc1LCB5OiA1NTgsIHdhdGVyTGV2ZWw6IDEgfSxcbiAgICAgIHsgaWQ6IDMsIHpvbmU6ICdyaWdodCcsIHg6IDEwNTUsIHk6IDU2MCwgd2F0ZXJMZXZlbDogMSB9LFxuICAgICAgeyBpZDogNCwgem9uZTogJ3JpZ2h0JywgeDogMTMyMCwgeTogNTYyLCB3YXRlckxldmVsOiAxIH1cbiAgICBdO1xuICB9XG5cbiAgcmVzZXRFeHBlZGl0aW9uKHN0YXJ0UGxheWluZyA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnJuZ1N0YXRlID0gMTgzNTA5MTUgKyBNYXRoLmZsb29yKERhdGUubm93KCkgJSAxMDAwMCk7XG4gICAgdGhpcy5zZWFzb24gPSAxO1xuICAgIHRoaXMuc2Vhc29uRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmV4cGVkaXRpb25Db21wbGV0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNvbnRpbnVlUGFzdDIwID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZEZpbmNoSWQgPSBudWxsO1xuICAgIHRoaXMuZm9vZHMgPSBbXTtcbiAgICB0aGlzLmhpc3RvcnkgPSBbXTtcbiAgICB0aGlzLmV2ZW50cyA9IFtdO1xuICAgIHRoaXMuaGF3ayA9IHRoaXMuY3JlYXRlSWRsZUhhd2soKTtcbiAgICB0aGlzLnNjcmVlbiA9IHN0YXJ0UGxheWluZyA/ICdwbGF5aW5nJyA6ICd0aXRsZSc7XG5cbiAgICAvLyBTZWVkIGluaXRpYWwgZGl2ZXJzZSBmbG9jayAoMzYgZmluY2hlcywgbm9ybWFsIGRpc3RyaWJ1dGlvbiBhcm91bmQgMTAuMG1tLCBzZD0xLjM1bW0pXG4gICAgdGhpcy5maW5jaGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICBjb25zdCB6b25lOiBab25lSWQgPSBpIDwgMTggPyAnbGVmdCcgOiAncmlnaHQnO1xuICAgICAgY29uc3QgYmVhayA9IHRoaXMuY2xhbXBCZWFrKDEwLjAgKyB0aGlzLnJhbmRHYXVzc2lhbigpICogMS4zNSk7XG4gICAgICBjb25zdCB4ID1cbiAgICAgICAgem9uZSA9PT0gJ2xlZnQnXG4gICAgICAgICAgPyA5MCArIHRoaXMucmFuZCgpICogKEJBUlJJRVJfWCAtIEJBUlJJRVJfSEFMRl9XSURUSCAtIDEzMClcbiAgICAgICAgICA6IEJBUlJJRVJfWCArIEJBUlJJRVJfSEFMRl9XSURUSCArIDQwICsgdGhpcy5yYW5kKCkgKiAoV09STERfV0lEVEggLSBCQVJSSUVSX1ggLSBCQVJSSUVSX0hBTEZfV0lEVEggLSAxMzApO1xuICAgICAgdGhpcy5maW5jaGVzLnB1c2godGhpcy5jcmVhdGVGaW5jaChiZWFrLCB6b25lLCB4LCBHUk9VTkRfQkFTRV9ZIC0gMTAgLSB0aGlzLnJhbmQoKSAqIDMwKSk7XG4gICAgfVxuXG4gICAgdGhpcy5hcHBseVNlYXNvbkVudmlyb25tZW50KHRydWUpO1xuICAgIHRoaXMucmVjb3JkU2Vhc29uU25hcHNob3QoKTtcbiAgICB0aGlzLnVwZGF0ZUZpZWxkTm90ZShudWxsKTtcbiAgfVxuXG4gIHN0YXJ0RXhwZWRpdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsYW1wQmVhayh2YWw6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoTWF0aC5tYXgoTUlOX0JFQUssIE1hdGgubWluKE1BWF9CRUFLLCB2YWwpKSAqIDEwKSAvIDEwO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVGaW5jaChiZWFrRGVwdGg6IG51bWJlciwgem9uZTogWm9uZUlkLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IEZpbmNoIHtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBiZWFrRGVwdGgsXG4gICAgICBtb3JwaDogZ2V0QmVha01vcnBoKGJlYWtEZXB0aCksXG4gICAgICB6b25lLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogKHRoaXMucmFuZCgpIC0gMC41KSAqIDQwLFxuICAgICAgdnk6IDAsXG4gICAgICBmYWNpbmdSaWdodDogdGhpcy5yYW5kKCkgPiAwLjUsXG4gICAgICBlbmVyZ3k6IDY0ICsgdGhpcy5yYW5kKCkgKiAyMCxcbiAgICAgIGh5ZHJhdGlvbjogODUgKyB0aGlzLnJhbmQoKSAqIDE1LFxuICAgICAgYWdlOiAwLFxuICAgICAgYWxpdmU6IHRydWUsXG4gICAgICBzdGF0ZTogJ2ZvcmFnaW5nJyxcbiAgICAgIHN0YXRlVGltZXI6IDAuNCArIHRoaXMucmFuZCgpICogMS4yLFxuICAgICAgdGFyZ2V0Rm9vZElkOiBudWxsLFxuICAgICAgaG9wUGhhc2U6IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICBmbGFwUGhhc2U6IHRoaXMucmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICBwZWNrQ29vbGRvd246IDAsXG4gICAgICBsYXN0RmVlZGJhY2s6ICcnLFxuICAgICAgZmVlZGJhY2tUaW1lcjogMFxuICAgIH07XG4gIH1cblxuICBnZXRDdXJyZW50U2Vhc29uQ29uZmlnKCk6IFNlYXNvbkNvbmZpZyB7XG4gICAgcmV0dXJuIGdldFNlYXNvbkNvbmZpZyh0aGlzLnNlYXNvbik7XG4gIH1cblxuICB0b2dnbGVCYXJyaWVyKCk6IHZvaWQge1xuICAgIHRoaXMuYmFycmllckFjdGl2ZSA9ICF0aGlzLmJhcnJpZXJBY3RpdmU7XG4gICAgaWYgKHRoaXMuYmFycmllckFjdGl2ZSkge1xuICAgICAgLy8gUGFydGl0aW9uIGZpbmNoZXMgY2xlYW5seSB0byBsZWZ0IG9yIHJpZ2h0IG9mIHRoZSBjZW50cmFsIHZvbGNhbmljIHJpZGdlXG4gICAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5maW5jaGVzKSB7XG4gICAgICAgIGlmICghZi5hbGl2ZSkgY29udGludWU7XG4gICAgICAgIGlmIChmLnggPCBCQVJSSUVSX1gpIHtcbiAgICAgICAgICBmLnpvbmUgPSAnbGVmdCc7XG4gICAgICAgICAgZi54ID0gTWF0aC5taW4oZi54LCBCQVJSSUVSX1ggLSBCQVJSSUVSX0hBTEZfV0lEVEggLSAyNCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZi56b25lID0gJ3JpZ2h0JztcbiAgICAgICAgICBmLnggPSBNYXRoLm1heChmLngsIEJBUlJJRVJfWCArIEJBUlJJRVJfSEFMRl9XSURUSCArIDI0KTtcbiAgICAgICAgfVxuICAgICAgICBmLnRhcmdldEZvb2RJZCA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuYXBwbHlTZWFzb25FbnZpcm9ubWVudChmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVGaWVsZE5vdGUodGhpcy5nZXRQcmV2aW91c01lYW5CZWFrKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRXYXJtaW5nUHJvZ3Jlc3MoKTogbnVtYmVyIHtcbiAgICAvLyAwLi4xIHNjYWxlZCBieSBib3RoIHNlYXNvbiBwcm9ncmVzcyAoMS4uMjApIGFuZCBwbGF5ZXIgd2FybWluZ1RyZW5kIHNsaWRlciAoMC4uMTAwKVxuICAgIGNvbnN0IHNlYXNvbkZhY3RvciA9IE1hdGgubWluKDEsICh0aGlzLnNlYXNvbiAtIDEpIC8gKE1BWF9TRUFTT05TIC0gMSkpO1xuICAgIHJldHVybiAodGhpcy53YXJtaW5nVHJlbmQgLyAxMDApICogc2Vhc29uRmFjdG9yO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRFZmZlY3RpdmVGb29kUmF0ZXMoem9uZTogWm9uZUlkKTogeyBiZXJyeVJhdGU6IG51bWJlcjsgc2VlZFJhdGU6IG51bWJlciB9IHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldEN1cnJlbnRTZWFzb25Db25maWcoKTtcbiAgICBjb25zdCB3YXJtaW5nID0gdGhpcy5nZXRXYXJtaW5nUHJvZ3Jlc3MoKTtcblxuICAgIC8vIExvbmctdGVybSB3YXJtaW5nIHBlcm1hbmVudGx5IHN1cHByZXNzZXMgc29mdCBiZXJyaWVzIGFuZCBib29zdHMgaGFyZHkgdGhvcm55IHNlZWRzXG4gICAgbGV0IGJlcnJ5UmF0ZSA9IGNmZy5iZXJyeVJhdGUgKiBNYXRoLm1heCgwLjE1LCAxIC0gd2FybWluZyAqIDAuNzIpO1xuICAgIGxldCBzZWVkUmF0ZSA9IGNmZy5zZWVkUmF0ZSAqICgxICsgd2FybWluZyAqIDAuNjUpO1xuXG4gICAgLy8gV2hlbiB0aGUgSXNvbGF0aW5nIEJhcnJpZXIgc3BsaXRzIHRoZSBpc2xhbmQsIFdlc3QgQ292ZSBpcyB3aW5kd2FyZCB3ZXQgKGJlcnJpZXMpXG4gICAgLy8gYW5kIEVhc3QgUmlkZ2UgaXMgZHJ5IHJhaW4tc2hhZG93IChoYXJkIHNlZWRzKSwgY3JlYXRpbmcgY2xlYXIgYWxsb3BhdHJpYyBzcGVjaWF0aW9uIVxuICAgIGlmICh0aGlzLmJhcnJpZXJBY3RpdmUpIHtcbiAgICAgIGlmICh6b25lID09PSAnbGVmdCcpIHtcbiAgICAgICAgYmVycnlSYXRlID0gYmVycnlSYXRlICogMS40NSArIDAuNTU7XG4gICAgICAgIHNlZWRSYXRlID0gc2VlZFJhdGUgKiAwLjM1O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYmVycnlSYXRlID0gYmVycnlSYXRlICogMC4yNTtcbiAgICAgICAgc2VlZFJhdGUgPSBzZWVkUmF0ZSAqIDEuNSArIDAuNTU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgYmVycnlSYXRlLCBzZWVkUmF0ZSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVNlYXNvbkVudmlyb25tZW50KGNsZWFyT2xkRm9vZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IHRoaXMuZ2V0Q3VycmVudFNlYXNvbkNvbmZpZygpO1xuICAgIGlmIChjbGVhck9sZEZvb2QpIHtcbiAgICAgIHRoaXMuZm9vZHMgPSBbXTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGJ1c2ggb2YgdGhpcy5idXNoZXMpIHtcbiAgICAgIGJ1c2guZmxvb2RlZCA9IGNmZy50aWRlUmlzZSAmJiBidXNoLmVsZXZhdGlvbiA9PT0gJ2xvdyc7XG4gICAgICBjb25zdCByYXRlcyA9IHRoaXMuZ2V0RWZmZWN0aXZlRm9vZFJhdGVzKGJ1c2guem9uZSk7XG4gICAgICBjb25zdCByYXRlID0gYnVzaC5raW5kID09PSAnYmVycnknID8gcmF0ZXMuYmVycnlSYXRlIDogcmF0ZXMuc2VlZFJhdGU7XG4gICAgICBidXNoLnZpdGFsaXR5ID0gYnVzaC5mbG9vZGVkID8gMC4yNSA6IE1hdGgubWF4KDAuMiwgTWF0aC5taW4oMS4wLCByYXRlICogMC44KSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBob2xlIG9mIHRoaXMud2F0ZXJpbmdIb2xlcykge1xuICAgICAgaWYgKGNmZy53ZWF0aGVyID09PSAnaGVhdHdhdmUnKSB7XG4gICAgICAgIC8vIFNoYWxsb3cgc3ByaW5ncyBkcnkgdXAgZHVyaW5nIGhlYXR3YXZlc1xuICAgICAgICBob2xlLndhdGVyTGV2ZWwgPSBob2xlLmlkICUgMiA9PT0gMCA/IDAuMCA6IDAuNDU7XG4gICAgICB9IGVsc2UgaWYgKGNmZy53ZWF0aGVyID09PSAnZHJvdWdodCcpIHtcbiAgICAgICAgaG9sZS53YXRlckxldmVsID0gMC41NTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGhvbGUud2F0ZXJMZXZlbCA9IDEuMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBhbiBpbW1lZGlhdGUgY3JvcCBvZiBzZWFzb25hbCBmb29kXG4gICAgdGhpcy5zcGF3blNlYXNvbmFsRm9vZEJ1cnN0KDI4KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TZWFzb25hbEZvb2RCdXJzdChjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRDdXJyZW50U2Vhc29uQ29uZmlnKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5mb29kcy5sZW5ndGggPj0gOTApIGJyZWFrO1xuICAgICAgY29uc3QgYXZhaWxhYmxlQnVzaGVzID0gdGhpcy5idXNoZXMuZmlsdGVyKChiKSA9PiAhYi5mbG9vZGVkKTtcbiAgICAgIGlmIChhdmFpbGFibGVCdXNoZXMubGVuZ3RoID09PSAwKSBicmVhaztcbiAgICAgIGNvbnN0IGJ1c2ggPSBhdmFpbGFibGVCdXNoZXNbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIGF2YWlsYWJsZUJ1c2hlcy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IHJhdGVzID0gdGhpcy5nZXRFZmZlY3RpdmVGb29kUmF0ZXMoYnVzaC56b25lKTtcbiAgICAgIGNvbnN0IHNwYXduQ2hhbmNlID0gYnVzaC5raW5kID09PSAnYmVycnknID8gcmF0ZXMuYmVycnlSYXRlIDogcmF0ZXMuc2VlZFJhdGU7XG5cbiAgICAgIC8vIE1vbnNvb24gcm90cyBoYXJkIHNlZWRzXG4gICAgICBpZiAoY2ZnLndlYXRoZXIgPT09ICdtb25zb29uJyAmJiBidXNoLmtpbmQgPT09ICdzZWVkJyAmJiB0aGlzLnJhbmQoKSA8IDAuNzIpIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICAvLyBWb2xjYW5pYyBhc2ggYnVyaWVzIHNvZnQgYmVycmllc1xuICAgICAgaWYgKGNmZy53ZWF0aGVyID09PSAndm9sY2FuaWNfYXNoJyAmJiBidXNoLmtpbmQgPT09ICdiZXJyeScgJiYgdGhpcy5yYW5kKCkgPCAwLjgyKSB7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5yYW5kKCkgPCBNYXRoLm1pbigwLjk1LCBzcGF3bkNoYW5jZSAqIDAuNTUpKSB7XG4gICAgICAgIGNvbnN0IG9mZnNldFggPSAodGhpcy5yYW5kKCkgLSAwLjUpICogOTU7XG4gICAgICAgIGNvbnN0IG9mZnNldFkgPSBidXNoLmtpbmQgPT09ICdiZXJyeScgPyAtMTAgLSB0aGlzLnJhbmQoKSAqIDQ0IDogNCArIHRoaXMucmFuZCgpICogMTQ7XG4gICAgICAgIGNvbnN0IHggPSBNYXRoLm1heCg2MCwgTWF0aC5taW4oV09STERfV0lEVEggLSA2MCwgYnVzaC54ICsgb2Zmc2V0WCkpO1xuICAgICAgICAvLyBLZWVwIGF3YXkgZnJvbSBiYXJyaWVyIGNlbnRlclxuICAgICAgICBpZiAodGhpcy5iYXJyaWVyQWN0aXZlICYmIE1hdGguYWJzKHggLSBCQVJSSUVSX1gpIDwgQkFSUklFUl9IQUxGX1dJRFRIICsgMTYpIGNvbnRpbnVlO1xuICAgICAgICB0aGlzLmZvb2RzLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIGtpbmQ6IGJ1c2gua2luZCxcbiAgICAgICAgICBidXNoSWQ6IGJ1c2guaWQsXG4gICAgICAgICAgem9uZTogYnVzaC56b25lLFxuICAgICAgICAgIHgsXG4gICAgICAgICAgeTogYnVzaC55ICsgb2Zmc2V0WSxcbiAgICAgICAgICBlYXRlbjogZmFsc2UsXG4gICAgICAgICAgcm90dGVkOiBmYWxzZVxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4xKTtcblxuICAgIC8vIE9uIHRpdGxlIHNjcmVlbiwgcnVuIGdlbnRsZSBhbWJpZW50IGZsb2NrIGZvcmFnaW5nIHdpdGhvdXQgYWR2YW5jaW5nIHNlYXNvbnNcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudXBkYXRlRmluY2hlcyhjbGFtcGVkRHQsIHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNpbUR0ID0gY2xhbXBlZER0ICogdGhpcy5zcGVlZDtcbiAgICB0aGlzLnNlYXNvbkVsYXBzZWQgKz0gc2ltRHQ7XG5cbiAgICB0aGlzLnVwZGF0ZUZvb2RTcGF3bmluZyhzaW1EdCk7XG4gICAgdGhpcy51cGRhdGVIYXdrKHNpbUR0KTtcbiAgICB0aGlzLnVwZGF0ZUZpbmNoZXMoc2ltRHQsIGZhbHNlKTtcblxuICAgIGlmICh0aGlzLnNlYXNvbkVsYXBzZWQgPj0gU0VBU09OX0RVUkFUSU9OKSB7XG4gICAgICB0aGlzLmFkdmFuY2VTZWFzb24oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZvb2RTcGF3bmluZyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRDdXJyZW50U2Vhc29uQ29uZmlnKCk7XG4gICAgdGhpcy5mb29kU3Bhd25UaW1lciArPSBkdDtcblxuICAgIC8vIFdpbmRzdG9ybXMgc3dlZXAgYXdheSBsb29zZSBzZWVkc1xuICAgIGlmIChjZmcud2luZFN0cmVuZ3RoID4gMC42KSB7XG4gICAgICBmb3IgKGNvbnN0IGZvb2Qgb2YgdGhpcy5mb29kcykge1xuICAgICAgICBpZiAoIWZvb2QuZWF0ZW4gJiYgZm9vZC5raW5kID09PSAnc2VlZCcpIHtcbiAgICAgICAgICBmb29kLnggKz0gY2ZnLndpbmRTdHJlbmd0aCAqIDM0ICogZHQ7XG4gICAgICAgICAgaWYgKGZvb2QueCA+IFdPUkxEX1dJRFRIIC0gNDAgfHwgKHRoaXMuYmFycmllckFjdGl2ZSAmJiBNYXRoLmFicyhmb29kLnggLSBCQVJSSUVSX1gpIDwgQkFSUklFUl9IQUxGX1dJRFRIKSkge1xuICAgICAgICAgICAgZm9vZC5lYXRlbiA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZm9vZFNwYXduVGltZXIgPj0gMC43NSkge1xuICAgICAgdGhpcy5mb29kU3Bhd25UaW1lciA9IDA7XG4gICAgICB0aGlzLmZvb2RzID0gdGhpcy5mb29kcy5maWx0ZXIoKGYpID0+ICFmLmVhdGVuKTtcbiAgICAgIHRoaXMuc3Bhd25TZWFzb25hbEZvb2RCdXJzdCg4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhhd2soZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IHRoaXMuZ2V0Q3VycmVudFNlYXNvbkNvbmZpZygpO1xuICAgIGlmICghdGhpcy5oYXdrLmFjdGl2ZSkge1xuICAgICAgdGhpcy5oYXdrLmNvb2xkb3duIC09IGR0O1xuICAgICAgaWYgKHRoaXMuaGF3ay5jb29sZG93biA8PSAwICYmIGNmZy5oYXdrQWN0aXZpdHkgPiAwLjEpIHtcbiAgICAgICAgaWYgKHRoaXMucmFuZCgpIDwgY2ZnLmhhd2tBY3Rpdml0eSAqIDAuODUpIHtcbiAgICAgICAgICB0aGlzLmhhd2suYWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgICBjb25zdCBmcm9tTGVmdCA9IHRoaXMucmFuZCgpID4gMC41O1xuICAgICAgICAgIHRoaXMuaGF3ay54ID0gZnJvbUxlZnQgPyAtMTIwIDogV09STERfV0lEVEggKyAxMjA7XG4gICAgICAgICAgdGhpcy5oYXdrLnkgPSAxMDUgKyB0aGlzLnJhbmQoKSAqIDU1O1xuICAgICAgICAgIHRoaXMuaGF3ay52eCA9IGZyb21MZWZ0ID8gMjEwICsgdGhpcy5yYW5kKCkgKiA2MCA6IC0oMjEwICsgdGhpcy5yYW5kKCkgKiA2MCk7XG4gICAgICAgICAgdGhpcy5oYXdrLnZ5ID0gMDtcbiAgICAgICAgICB0aGlzLmhhd2suc3dvb3BpbmcgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmhhd2sudGFyZ2V0RmluY2hJZCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5ldmVudHMucHVzaCh7IHR5cGU6ICdoYXdrX2FwcGVhcicsIHg6IHRoaXMuaGF3ay54LCB5OiB0aGlzLmhhd2sueSB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmhhd2suY29vbGRvd24gPSAzLjA7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmhhd2suZmxhcFBoYXNlICs9IGR0ICogNy41O1xuICAgIHRoaXMuaGF3ay54ICs9IHRoaXMuaGF3ay52eCAqIGR0O1xuICAgIHRoaXMuaGF3ay55ICs9IHRoaXMuaGF3ay52eSAqIGR0O1xuXG4gICAgLy8gU2NhcmUgbmVhcmJ5IGZpbmNoZXMgYW5kIG9jY2FzaW9uYWxseSBzd29vcCBvbiBhbiBleHBvc2VkLCBsb3ctZW5lcmd5IGZpbmNoXG4gICAgY29uc3QgYWxpdmVGaW5jaGVzID0gdGhpcy5maW5jaGVzLmZpbHRlcigoZikgPT4gZi5hbGl2ZSk7XG4gICAgZm9yIChjb25zdCBmIG9mIGFsaXZlRmluY2hlcykge1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZi54IC0gdGhpcy5oYXdrLngsIGYueSAtIHRoaXMuaGF3ay55KTtcbiAgICAgIGlmIChkaXN0IDwgMjYwICYmIGYuc3RhdGUgIT09ICdmbGVlaW5nJykge1xuICAgICAgICBmLnN0YXRlID0gJ2ZsZWVpbmcnO1xuICAgICAgICBmLnN0YXRlVGltZXIgPSAxLjQ7XG4gICAgICAgIGYubGFzdEZlZWRiYWNrID0gJ2ZsZWUnO1xuICAgICAgICBmLmZlZWRiYWNrVGltZXIgPSAxLjA7XG4gICAgICAgIGYudnggPSBmLnggPCB0aGlzLmhhd2sueCA/IC0xNTUgOiAxNTU7XG4gICAgICAgIGYuZmFjaW5nUmlnaHQgPSBmLnZ4ID49IDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmhhd2suc3dvb3BpbmcgJiYgTWF0aC5hYnModGhpcy5oYXdrLnggLSBXT1JMRF9XSURUSCAvIDIpIDwgNTIwICYmIGFsaXZlRmluY2hlcy5sZW5ndGggPiAxMCkge1xuICAgICAgLy8gUGljayBhbiBleHBvc2VkIHRhcmdldFxuICAgICAgY29uc3QgY2FuZGlkYXRlID0gYWxpdmVGaW5jaGVzLmZpbmQoXG4gICAgICAgIChmKSA9PiBNYXRoLmFicyhmLnggLSB0aGlzLmhhd2sueCkgPCAxODAgJiYgZi5lbmVyZ3kgPCA2NVxuICAgICAgKTtcbiAgICAgIGlmIChjYW5kaWRhdGUgJiYgdGhpcy5yYW5kKCkgPCAwLjA4ICogY2ZnLmhhd2tBY3Rpdml0eSkge1xuICAgICAgICB0aGlzLmhhd2suc3dvb3BpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLmhhd2sudGFyZ2V0RmluY2hJZCA9IGNhbmRpZGF0ZS5pZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5oYXdrLnN3b29waW5nICYmIHRoaXMuaGF3ay50YXJnZXRGaW5jaElkICE9PSBudWxsKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmZpbmNoZXMuZmluZCgoZikgPT4gZi5pZCA9PT0gdGhpcy5oYXdrLnRhcmdldEZpbmNoSWQgJiYgZi5hbGl2ZSk7XG4gICAgICBpZiAodGFyZ2V0KSB7XG4gICAgICAgIGNvbnN0IGR4ID0gdGFyZ2V0LnggLSB0aGlzLmhhd2sueDtcbiAgICAgICAgY29uc3QgZHkgPSB0YXJnZXQueSAtIHRoaXMuaGF3ay55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAoZGlzdCA8IDM4KSB7XG4gICAgICAgICAgLy8gQ2F1Z2h0IVxuICAgICAgICAgIHRhcmdldC5hbGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuZXZlbnRzLnB1c2goeyB0eXBlOiAnaGF3a19jYXRjaCcsIHg6IHRhcmdldC54LCB5OiB0YXJnZXQueSB9KTtcbiAgICAgICAgICB0aGlzLmhhd2suc3dvb3BpbmcgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmhhd2sudGFyZ2V0RmluY2hJZCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5oYXdrLnZ5ID0gLTE0MDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmhhd2sudnggKz0gTWF0aC5zaWduKGR4KSAqIDEyMCAqIGR0O1xuICAgICAgICAgIHRoaXMuaGF3ay52eSA9IE1hdGgubWluKDI2MCwgKGR5IC8gZGlzdCkgKiAyNTApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhhd2suc3dvb3BpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5oYXdrLnZ5ID0gLTEyMDtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuaGF3ay55ID4gMTQwKSB7XG4gICAgICB0aGlzLmhhd2sudnkgPSAtOTA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGF3ay52eSAqPSAwLjk0O1xuICAgIH1cblxuICAgIGlmICh0aGlzLmhhd2sueCA8IC0yMjAgfHwgdGhpcy5oYXdrLnggPiBXT1JMRF9XSURUSCArIDIyMCkge1xuICAgICAgdGhpcy5oYXdrLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5oYXdrLmNvb2xkb3duID0gNC41ICsgdGhpcy5yYW5kKCkgKiA0LjA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGaW5jaGVzKGR0OiBudW1iZXIsIGFtYmllbnRPbmx5OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRDdXJyZW50U2Vhc29uQ29uZmlnKCk7XG5cbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5maW5jaGVzKSB7XG4gICAgICBpZiAoIWYuYWxpdmUpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoZi5wZWNrQ29vbGRvd24gPiAwKSBmLnBlY2tDb29sZG93biAtPSBkdDtcbiAgICAgIGlmIChmLmZlZWRiYWNrVGltZXIgPiAwKSB7XG4gICAgICAgIGYuZmVlZGJhY2tUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKGYuZmVlZGJhY2tUaW1lciA8PSAwKSBmLmxhc3RGZWVkYmFjayA9ICcnO1xuICAgICAgfVxuXG4gICAgICAvLyBNZXRhYm9saWMgZW5lcmd5IGRyYWluIChoaWdoZXIgZHVyaW5nIGhlYXR3YXZlcyAmIHdpbmRzdG9ybXMpXG4gICAgICBpZiAoIWFtYmllbnRPbmx5KSB7XG4gICAgICAgIGNvbnN0IGRyYWluID0gMy4yICsgY2ZnLmhlYXREcmFpbiAqIDIuNiArIGNmZy53aW5kU3RyZW5ndGggKiAwLjk7XG4gICAgICAgIGYuZW5lcmd5ID0gTWF0aC5tYXgoMCwgZi5lbmVyZ3kgLSBkcmFpbiAqIGR0KTtcbiAgICAgICAgZi5oeWRyYXRpb24gPSBNYXRoLm1heCgwLCBmLmh5ZHJhdGlvbiAtICgxLjggKyBjZmcuaGVhdERyYWluICogNC41KSAqIGR0KTtcbiAgICAgIH1cblxuICAgICAgZi5zdGF0ZVRpbWVyIC09IGR0O1xuXG4gICAgICAvLyBTZWVrIG5lYXJlc3QgY29tcGF0aWJsZSBmb29kIGl0ZW1cbiAgICAgIGlmIChmLnN0YXRlICE9PSAnZmxlZWluZycpIHtcbiAgICAgICAgbGV0IHRhcmdldEZvb2QgPSBmLnRhcmdldEZvb2RJZCAhPT0gbnVsbCA/IHRoaXMuZm9vZHMuZmluZCgoZmQpID0+IGZkLmlkID09PSBmLnRhcmdldEZvb2RJZCAmJiAhZmQuZWF0ZW4pIDogdW5kZWZpbmVkO1xuICAgICAgICBpZiAoIXRhcmdldEZvb2QpIHtcbiAgICAgICAgICB0YXJnZXRGb29kID0gdGhpcy5maW5kQmVzdEZvb2RGb3IoZik7XG4gICAgICAgICAgZi50YXJnZXRGb29kSWQgPSB0YXJnZXRGb29kID8gdGFyZ2V0Rm9vZC5pZCA6IG51bGw7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZi5oeWRyYXRpb24gPCAzNSAmJiAhYW1iaWVudE9ubHkpIHtcbiAgICAgICAgICAvLyBTZWVrIGFjdGl2ZSB3YXRlcmluZyBob2xlXG4gICAgICAgICAgY29uc3QgaG9sZSA9IHRoaXMud2F0ZXJpbmdIb2xlcy5maW5kKFxuICAgICAgICAgICAgKGgpID0+IGgud2F0ZXJMZXZlbCA+IDAuMSAmJiAoIXRoaXMuYmFycmllckFjdGl2ZSB8fCBoLnpvbmUgPT09IGYuem9uZSlcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmIChob2xlKSB7XG4gICAgICAgICAgICBjb25zdCBkeCA9IGhvbGUueCAtIGYueDtcbiAgICAgICAgICAgIGlmIChNYXRoLmFicyhkeCkgPCAyOCkge1xuICAgICAgICAgICAgICBmLmh5ZHJhdGlvbiA9IE1hdGgubWluKDEwMCwgZi5oeWRyYXRpb24gKyA0MCAqIGR0KTtcbiAgICAgICAgICAgICAgZi5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIGYuZW5lcmd5ICsgNCAqIGR0KTtcbiAgICAgICAgICAgICAgZi5zdGF0ZSA9ICdkcmlua2luZyc7XG4gICAgICAgICAgICAgIGYubGFzdEZlZWRiYWNrID0gJ2RyaW5rJztcbiAgICAgICAgICAgICAgZi5mZWVkYmFja1RpbWVyID0gMC41O1xuICAgICAgICAgICAgICBmLnZ4ICo9IDAuODtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIGYudnggPSBNYXRoLnNpZ24oZHgpICogOTU7XG4gICAgICAgICAgICAgIGYuZmFjaW5nUmlnaHQgPSBmLnZ4ID49IDA7XG4gICAgICAgICAgICAgIGYuc3RhdGUgPSAnaG9wcGluZyc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHRhcmdldEZvb2QpIHtcbiAgICAgICAgICBjb25zdCBkeCA9IHRhcmdldEZvb2QueCAtIGYueDtcbiAgICAgICAgICBjb25zdCBkeSA9IHRhcmdldEZvb2QueSAtIGYueTtcbiAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgICAgICAgaWYgKGRpc3QgPCAyNCAmJiBmLnBlY2tDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLmF0dGVtcHRFYXRGb29kKGYsIHRhcmdldEZvb2QsIGFtYmllbnRPbmx5KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY29uc3QgbW92ZVNwZWVkID0gZi5tb3JwaCA9PT0gJ3RoaW4nID8gMTE1IDogZi5tb3JwaCA9PT0gJ21lZGl1bScgPyAxMDIgOiA5MjtcbiAgICAgICAgICAgIGYudnggPSAoZHggLyBNYXRoLm1heCgxLCBkaXN0KSkgKiBtb3ZlU3BlZWQ7XG4gICAgICAgICAgICBmLnZ5ID0gKGR5IC8gTWF0aC5tYXgoMSwgZGlzdCkpICogbW92ZVNwZWVkICogMC43O1xuICAgICAgICAgICAgZi5mYWNpbmdSaWdodCA9IGYudnggPj0gMDtcbiAgICAgICAgICAgIGYuc3RhdGUgPSBNYXRoLmFicyhkeSkgPiAyMiA/ICdmbHlpbmcnIDogJ2hvcHBpbmcnO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChmLnN0YXRlVGltZXIgPD0gMCkge1xuICAgICAgICAgIC8vIFdhbmRlciBhbG9uZyB0ZXJyYWluXG4gICAgICAgICAgZi52eCA9ICh0aGlzLnJhbmQoKSAtIDAuNSkgKiA5MDtcbiAgICAgICAgICBmLnZ5ID0gKEdST1VORF9CQVNFX1kgLSAxMiAtIGYueSkgKiAxLjQ7XG4gICAgICAgICAgZi5mYWNpbmdSaWdodCA9IGYudnggPj0gMDtcbiAgICAgICAgICBmLnN0YXRlID0gJ2hvcHBpbmcnO1xuICAgICAgICAgIGYuc3RhdGVUaW1lciA9IDEuMSArIHRoaXMucmFuZCgpICogMS41O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGbGVlaW5nIGZyb20gaGF3a1xuICAgICAgICBpZiAoZi5zdGF0ZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICBmLnN0YXRlID0gJ2ZvcmFnaW5nJztcbiAgICAgICAgICBmLnRhcmdldEZvb2RJZCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQXBwbHkgd2luZCBwdXNoXG4gICAgICBjb25zdCB3aW5kUHVzaCA9IGFtYmllbnRPbmx5ID8gMCA6IGNmZy53aW5kU3RyZW5ndGggKiAyMjtcbiAgICAgIGYueCArPSAoZi52eCArIHdpbmRQdXNoKSAqIGR0O1xuICAgICAgZi55ICs9IGYudnkgKiBkdDtcblxuICAgICAgLy8gR2VudGxlIHJldHVybiB0b3dhcmQgZ3JvdW5kIHBsYW5lIHdoZW4gaG9wcGluZ1xuICAgICAgY29uc3QgbWluWSA9IDM5MDtcbiAgICAgIGNvbnN0IG1heFkgPSBHUk9VTkRfQkFTRV9ZICsgMTI7XG4gICAgICBpZiAoZi5zdGF0ZSAhPT0gJ2ZseWluZycpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0R3JvdW5kWSA9IEdST1VORF9CQVNFX1kgLSA2ICsgTWF0aC5zaW4oZi54ICogMC4wMTIpICogMTA7XG4gICAgICAgIGYueSArPSAodGFyZ2V0R3JvdW5kWSAtIGYueSkgKiBNYXRoLm1pbigxLCBkdCAqIDQuNSk7XG4gICAgICB9XG4gICAgICBmLnkgPSBNYXRoLm1heChtaW5ZLCBNYXRoLm1pbihtYXhZLCBmLnkpKTtcblxuICAgICAgLy8gV29ybGQgJiBJc29sYXRpbmcgQmFycmllciBib3VuZHNcbiAgICAgIGxldCBtaW5YID0gNTY7XG4gICAgICBsZXQgbWF4WCA9IFdPUkxEX1dJRFRIIC0gNTY7XG4gICAgICBpZiAodGhpcy5iYXJyaWVyQWN0aXZlKSB7XG4gICAgICAgIGlmIChmLnpvbmUgPT09ICdsZWZ0Jykge1xuICAgICAgICAgIG1heFggPSBCQVJSSUVSX1ggLSBCQVJSSUVSX0hBTEZfV0lEVEggLSAxODtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBtaW5YID0gQkFSUklFUl9YICsgQkFSUklFUl9IQUxGX1dJRFRIICsgMTg7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGYuem9uZSA9IGYueCA8IEJBUlJJRVJfWCA/ICdsZWZ0JyA6ICdyaWdodCc7XG4gICAgICB9XG5cbiAgICAgIGlmIChmLnggPCBtaW5YKSB7XG4gICAgICAgIGYueCA9IG1pblg7XG4gICAgICAgIGYudnggPSBNYXRoLmFicyhmLnZ4KTtcbiAgICAgICAgZi5mYWNpbmdSaWdodCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKGYueCA+IG1heFgpIHtcbiAgICAgICAgZi54ID0gbWF4WDtcbiAgICAgICAgZi52eCA9IC1NYXRoLmFicyhmLnZ4KTtcbiAgICAgICAgZi5mYWNpbmdSaWdodCA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICBmLmhvcFBoYXNlICs9IGR0ICogKGYuc3RhdGUgPT09ICdmbGVlaW5nJyA/IDE0IDogOCk7XG4gICAgICBmLmZsYXBQaGFzZSArPSBkdCAqIChmLnN0YXRlID09PSAnZmx5aW5nJyB8fCBmLnN0YXRlID09PSAnZmxlZWluZycgPyAxNSA6IDQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZEJlc3RGb29kRm9yKGY6IEZpbmNoKTogRm9vZEl0ZW0gfCB1bmRlZmluZWQge1xuICAgIGxldCBiZXN0OiBGb29kSXRlbSB8IHVuZGVmaW5lZDtcbiAgICBsZXQgYmVzdFNjb3JlID0gLUluZmluaXR5O1xuXG4gICAgZm9yIChjb25zdCBmb29kIG9mIHRoaXMuZm9vZHMpIHtcbiAgICAgIGlmIChmb29kLmVhdGVuKSBjb250aW51ZTtcbiAgICAgIGlmICh0aGlzLmJhcnJpZXJBY3RpdmUgJiYgZm9vZC56b25lICE9PSBmLnpvbmUpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChmb29kLnggLSBmLngsIGZvb2QueSAtIGYueSk7XG4gICAgICAvLyBGaW5jaGVzIHByZWZlciBmb29kIG1hdGNoaW5nIHRoZWlyIGJlYWssIHRob3VnaCBodW5ncnkgYmlyZHMgd2lsbCBzdGlsbCB0cnkgYW55IGZvb2RcbiAgICAgIGxldCBhZmZpbml0eSA9IDA7XG4gICAgICBpZiAoZm9vZC5raW5kID09PSAnYmVycnknKSB7XG4gICAgICAgIGFmZmluaXR5ID0gZi5iZWFrRGVwdGggPCA5LjUgPyAyMjAgOiBmLmJlYWtEZXB0aCA8IDExLjIgPyAxMjAgOiAyMDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFmZmluaXR5ID0gZi5iZWFrRGVwdGggPj0gMTAuNiA/IDI0MCA6IGYuYmVha0RlcHRoID49IDkuNCA/IDExMCA6IC00MDtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNjb3JlID0gYWZmaW5pdHkgLSBkaXN0ICogMC42NTtcbiAgICAgIGlmIChzY29yZSA+IGJlc3RTY29yZSkge1xuICAgICAgICBiZXN0U2NvcmUgPSBzY29yZTtcbiAgICAgICAgYmVzdCA9IGZvb2Q7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0RWF0Rm9vZChmOiBGaW5jaCwgZm9vZDogRm9vZEl0ZW0sIGFtYmllbnRPbmx5OiBib29sZWFuKTogdm9pZCB7XG4gICAgZi5wZWNrQ29vbGRvd24gPSAwLjY1O1xuICAgIGYudGFyZ2V0Rm9vZElkID0gbnVsbDtcbiAgICBmLnN0YXRlID0gJ2VhdGluZyc7XG4gICAgZi5zdGF0ZVRpbWVyID0gMC4zNTtcblxuICAgIGlmIChmb29kLmtpbmQgPT09ICdiZXJyeScpIHtcbiAgICAgIGZvb2QuZWF0ZW4gPSB0cnVlO1xuICAgICAgLy8gVGhpbiBiZWFrcyBleGNlbCBhdCBzb2Z0IGJlcnJpZXMvbmVjdGFyOyB0aGljayBiZWFrcyBhcmUgY2x1bXN5IGFuZCBnYWluIG11Y2ggbGVzc1xuICAgICAgbGV0IGdhaW4gPSAzNDtcbiAgICAgIGlmIChmLmJlYWtEZXB0aCA+PSAxMS4yKSBnYWluID0gMTA7XG4gICAgICBlbHNlIGlmIChmLmJlYWtEZXB0aCA+PSA5LjQpIGdhaW4gPSAyMjtcbiAgICAgIGlmICghYW1iaWVudE9ubHkpIGYuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCBmLmVuZXJneSArIGdhaW4pO1xuICAgICAgZi5sYXN0RmVlZGJhY2sgPSAnZWF0JztcbiAgICAgIGYuZmVlZGJhY2tUaW1lciA9IDAuNzU7XG4gICAgICB0aGlzLmV2ZW50cy5wdXNoKHsgdHlwZTogJ2VhdF9iZXJyeScsIHg6IGZvb2QueCwgeTogZm9vZC55LCBiZWFrRGVwdGg6IGYuYmVha0RlcHRoIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBIYXJkIHRob3JueSBzZWVkOiB0aGluIGJlYWtzICg8IDkuNCBtbSkgQ0FOTk9UIGNyYWNrIGl0IVxuICAgICAgaWYgKGYuYmVha0RlcHRoIDwgOS40KSB7XG4gICAgICAgIGYubGFzdEZlZWRiYWNrID0gJ2NhbnRfY3JhY2snO1xuICAgICAgICBmLmZlZWRiYWNrVGltZXIgPSAwLjk7XG4gICAgICAgIGlmICghYW1iaWVudE9ubHkpIGYuZW5lcmd5ID0gTWF0aC5tYXgoMCwgZi5lbmVyZ3kgLSAyLjUpO1xuICAgICAgICB0aGlzLmV2ZW50cy5wdXNoKHsgdHlwZTogJ2NhbnRfY3JhY2snLCB4OiBmb29kLngsIHk6IGZvb2QueSwgYmVha0RlcHRoOiBmLmJlYWtEZXB0aCB9KTtcbiAgICAgIH0gZWxzZSBpZiAoZi5iZWFrRGVwdGggPCAxMC42KSB7XG4gICAgICAgIGZvb2QuZWF0ZW4gPSB0cnVlO1xuICAgICAgICBpZiAoIWFtYmllbnRPbmx5KSBmLmVuZXJneSA9IE1hdGgubWluKDEwMCwgZi5lbmVyZ3kgKyAxOCk7XG4gICAgICAgIGYubGFzdEZlZWRiYWNrID0gJ2VhdCc7XG4gICAgICAgIGYuZmVlZGJhY2tUaW1lciA9IDAuNzU7XG4gICAgICAgIHRoaXMuZXZlbnRzLnB1c2goeyB0eXBlOiAnY3JhY2tfc2VlZCcsIHg6IGZvb2QueCwgeTogZm9vZC55LCBiZWFrRGVwdGg6IGYuYmVha0RlcHRoIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZm9vZC5lYXRlbiA9IHRydWU7XG4gICAgICAgIGlmICghYW1iaWVudE9ubHkpIGYuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCBmLmVuZXJneSArIDM4KTtcbiAgICAgICAgZi5sYXN0RmVlZGJhY2sgPSAnZWF0JztcbiAgICAgICAgZi5mZWVkYmFja1RpbWVyID0gMC43NTtcbiAgICAgICAgdGhpcy5ldmVudHMucHVzaCh7IHR5cGU6ICdjcmFja19zZWVkJywgeDogZm9vZC54LCB5OiBmb29kLnksIGJlYWtEZXB0aDogZi5iZWFrRGVwdGggfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgYWR2YW5jZVNlYXNvbigpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2TWVhbiA9IHRoaXMuZ2V0TWVhbkJlYWtEZXB0aCgpO1xuXG4gICAgLy8gMS4gTmF0dXJhbCBTZWxlY3Rpb246IHN1cnZpdmFsICYgcmVwcm9kdWN0aW9uIHBhc3NcbiAgICB0aGlzLnJ1bkdlbmVyYXRpb25UdXJub3ZlcigpO1xuXG4gICAgLy8gMi4gSW5jcmVtZW50IHNlYXNvblxuICAgIGlmICh0aGlzLnNlYXNvbiA+PSBNQVhfU0VBU09OUyAmJiAhdGhpcy5jb250aW51ZVBhc3QyMCkge1xuICAgICAgdGhpcy5leHBlZGl0aW9uQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMucmVjb3JkU2Vhc29uU25hcHNob3QoKTtcbiAgICAgIHRoaXMuZXZlbnRzLnB1c2goeyB0eXBlOiAnZXhwZWRpdGlvbl9jb21wbGV0ZScgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zZWFzb24gKz0gMTtcbiAgICB0aGlzLnNlYXNvbkVsYXBzZWQgPSAwO1xuXG4gICAgLy8gMy4gQXBwbHkgbmV3IHNlYXNvbidzIGNsaW1hdGUgJiBmbG9yYVxuICAgIHRoaXMuYXBwbHlTZWFzb25FbnZpcm9ubWVudCh0cnVlKTtcbiAgICB0aGlzLmhhd2sgPSB0aGlzLmNyZWF0ZUlkbGVIYXdrKCk7XG4gICAgdGhpcy5yZWNvcmRTZWFzb25TbmFwc2hvdCgpO1xuICAgIHRoaXMudXBkYXRlRmllbGROb3RlKHByZXZNZWFuKTtcbiAgICB0aGlzLmV2ZW50cy5wdXNoKHsgdHlwZTogJ3NlYXNvbl9jaGFuZ2UnIH0pO1xuXG4gICAgLy8gQ2hlY2sgdG90YWwgZXh0aW5jdGlvblxuICAgIGlmICh0aGlzLmdldEFsaXZlRmluY2hlcygpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5maWVsZE5vdGUgPSAnVG90YWwgZmxvY2sgZXh0aW5jdGlvbiEgVGhlIHBvcHVsYXRpb24gY291bGQgbm90IGFkYXB0IHF1aWNrbHkgZW5vdWdoIHRvIHRoZSBzaGlmdGluZyBwcmVzc3VyZXMuJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJ1bkdlbmVyYXRpb25UdXJub3ZlcigpOiB2b2lkIHtcbiAgICBjb25zdCB6b25lczogWm9uZUlkW10gPSB0aGlzLmJhcnJpZXJBY3RpdmUgPyBbJ2xlZnQnLCAncmlnaHQnXSA6IFsnbGVmdCddO1xuICAgIGNvbnN0IG5leHRHZW5lcmF0aW9uOiBGaW5jaFtdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHogb2Ygem9uZXMpIHtcbiAgICAgIGNvbnN0IHBvb2wgPSB0aGlzLmZpbmNoZXMuZmlsdGVyKChmKSA9PiBmLmFsaXZlICYmICghdGhpcy5iYXJyaWVyQWN0aXZlIHx8IGYuem9uZSA9PT0geikpO1xuICAgICAgaWYgKHBvb2wubGVuZ3RoID09PSAwKSBjb250aW51ZTtcblxuICAgICAgLy8gU29ydCBieSBlbmVyZ3kgZGVzY2VuZGluZyBcdTIwMTQgZml0dGVzdCBmb3JhZ2VycyBzdXJ2aXZlIGJlc3RcbiAgICAgIHBvb2wuc29ydCgoYSwgYikgPT4gYi5lbmVyZ3kgLSBhLmVuZXJneSk7XG5cbiAgICAgIC8vIFN1cnZpdm9yczogZW5lcmd5ID49IDMyIChhbmQgYWdlIDwgNSkgb3IgYXQgbGVhc3QgdG9wIDM1JSBpZiBoYXJzaCBzZWFzb25cbiAgICAgIGNvbnN0IG1pblN1cnZpdm9ycyA9IE1hdGgubWluKHBvb2wubGVuZ3RoLCBNYXRoLm1heCg0LCBNYXRoLmZsb29yKHBvb2wubGVuZ3RoICogMC4zNSkpKTtcbiAgICAgIGNvbnN0IHN1cnZpdm9yczogRmluY2hbXSA9IFtdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb29sLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGYgPSBwb29sW2ldO1xuICAgICAgICBpZiAoKGYuZW5lcmd5ID49IDMyICYmIGYuYWdlIDwgNSkgfHwgaSA8IG1pblN1cnZpdm9ycykge1xuICAgICAgICAgIGYuYWdlICs9IDE7XG4gICAgICAgICAgZi5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIE1hdGgubWF4KDUyLCBmLmVuZXJneSAqIDAuODUgKyAxNSkpO1xuICAgICAgICAgIGYuaHlkcmF0aW9uID0gOTA7XG4gICAgICAgICAgc3Vydml2b3JzLnB1c2goZik7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRml0IHBhcmVudHMgcmVwcm9kdWNlIGFuZCBwYXNzIGhlcml0YWJsZSBiZWFrLWRlcHRoIGFsbGVsZXMgKyBtdXRhdGlvblxuICAgICAgY29uc3QgdGFyZ2V0Q2FwID0gdGhpcy5iYXJyaWVyQWN0aXZlID8gMjIgOiA0MDtcbiAgICAgIGNvbnN0IGJyZWVkZXJzID0gc3Vydml2b3JzLmZpbHRlcigoZikgPT4gZi5lbmVyZ3kgPj0gNTQpO1xuICAgICAgY29uc3QgYWN0aXZlQnJlZWRlcnMgPSBicmVlZGVycy5sZW5ndGggPj0gMiA/IGJyZWVkZXJzIDogc3Vydml2b3JzO1xuXG4gICAgICAvLyBLZWVwIHN1cnZpdm9yc1xuICAgICAgZm9yIChjb25zdCBzIG9mIHN1cnZpdm9ycykge1xuICAgICAgICBpZiAobmV4dEdlbmVyYXRpb24ubGVuZ3RoIDwgKHRoaXMuYmFycmllckFjdGl2ZSA/IDQ2IDogNDQpKSB7XG4gICAgICAgICAgbmV4dEdlbmVyYXRpb24ucHVzaChzKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQcm9kdWNlIG9mZnNwcmluZyB1cCB0byBjYXJyeWluZyBjYXBhY2l0eSBmb3IgdGhpcyB6b25lXG4gICAgICBjb25zdCBuZWVkZWRPZmZzcHJpbmcgPSBNYXRoLm1heCgwLCB0YXJnZXRDYXAgLSBzdXJ2aXZvcnMubGVuZ3RoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbmVlZGVkT2Zmc3ByaW5nOyBpKyspIHtcbiAgICAgICAgaWYgKGFjdGl2ZUJyZWVkZXJzLmxlbmd0aCA9PT0gMCkgYnJlYWs7XG4gICAgICAgIGNvbnN0IHAxID0gYWN0aXZlQnJlZWRlcnNbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIGFjdGl2ZUJyZWVkZXJzLmxlbmd0aCldO1xuICAgICAgICBjb25zdCBwMiA9IGFjdGl2ZUJyZWVkZXJzW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBhY3RpdmVCcmVlZGVycy5sZW5ndGgpXTtcbiAgICAgICAgLy8gSGVyaXRhYmxlIGFsbGVsZSBibGVuZCArIGdlbmV0aWMgbXV0YXRpb24gY29udHJvbGxlZCBieSBNdXRhdGlvbiBSYXRlIHNsaWRlclxuICAgICAgICBjb25zdCBpbmhlcml0ZWRCZWFrID0gKHAxLmJlYWtEZXB0aCArIHAyLmJlYWtEZXB0aCkgKiAwLjUgKyB0aGlzLnJhbmRHYXVzc2lhbigpICogdGhpcy5tdXRhdGlvblJhdGU7XG4gICAgICAgIGNvbnN0IGNoaWxkQmVhayA9IHRoaXMuY2xhbXBCZWFrKGluaGVyaXRlZEJlYWspO1xuICAgICAgICBjb25zdCBjaGlsZFpvbmU6IFpvbmVJZCA9IHRoaXMuYmFycmllckFjdGl2ZSA/IHogOiBwMS56b25lO1xuICAgICAgICBjb25zdCBjaGlsZFggPVxuICAgICAgICAgIGNoaWxkWm9uZSA9PT0gJ2xlZnQnXG4gICAgICAgICAgICA/IDg1ICsgdGhpcy5yYW5kKCkgKiAoQkFSUklFUl9YIC0gQkFSUklFUl9IQUxGX1dJRFRIIC0gMTI1KVxuICAgICAgICAgICAgOiBCQVJSSUVSX1ggKyBCQVJSSUVSX0hBTEZfV0lEVEggKyAzNSArIHRoaXMucmFuZCgpICogKFdPUkxEX1dJRFRIIC0gQkFSUklFUl9YIC0gQkFSUklFUl9IQUxGX1dJRFRIIC0gMTI1KTtcbiAgICAgICAgY29uc3QgY2hpbGQgPSB0aGlzLmNyZWF0ZUZpbmNoKGNoaWxkQmVhaywgY2hpbGRab25lLCBjaGlsZFgsIEdST1VORF9CQVNFX1kgLSAxMiAtIHRoaXMucmFuZCgpICogMjQpO1xuICAgICAgICBuZXh0R2VuZXJhdGlvbi5wdXNoKGNoaWxkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmZpbmNoZXMgPSBuZXh0R2VuZXJhdGlvbjtcbiAgICBpZiAodGhpcy5zZWxlY3RlZEZpbmNoSWQgIT09IG51bGwgJiYgIXRoaXMuZmluY2hlcy5zb21lKChmKSA9PiBmLmlkID09PSB0aGlzLnNlbGVjdGVkRmluY2hJZCkpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRGaW5jaElkID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBnZXRBbGl2ZUZpbmNoZXMoKTogRmluY2hbXSB7XG4gICAgcmV0dXJuIHRoaXMuZmluY2hlcy5maWx0ZXIoKGYpID0+IGYuYWxpdmUpO1xuICB9XG5cbiAgZ2V0TWVhbkJlYWtEZXB0aCh6b25lPzogWm9uZUlkKTogbnVtYmVyIHtcbiAgICBjb25zdCBsaXN0ID0gdGhpcy5maW5jaGVzLmZpbHRlcigoZikgPT4gZi5hbGl2ZSAmJiAoIXpvbmUgfHwgZi56b25lID09PSB6b25lKSk7XG4gICAgaWYgKGxpc3QubGVuZ3RoID09PSAwKSByZXR1cm4gMTAuMDtcbiAgICBjb25zdCBzdW0gPSBsaXN0LnJlZHVjZSgoYWNjLCBmKSA9PiBhY2MgKyBmLmJlYWtEZXB0aCwgMCk7XG4gICAgcmV0dXJuIE1hdGgucm91bmQoKHN1bSAvIGxpc3QubGVuZ3RoKSAqIDEwMCkgLyAxMDA7XG4gIH1cblxuICBnZXRab25lTWVhbkJlYWsoem9uZTogWm9uZUlkKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgY29uc3QgbGlzdCA9IHRoaXMuZmluY2hlcy5maWx0ZXIoKGYpID0+IGYuYWxpdmUgJiYgZi56b25lID09PSB6b25lKTtcbiAgICBpZiAobGlzdC5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHN1bSA9IGxpc3QucmVkdWNlKChhY2MsIGYpID0+IGFjYyArIGYuYmVha0RlcHRoLCAwKTtcbiAgICByZXR1cm4gTWF0aC5yb3VuZCgoc3VtIC8gbGlzdC5sZW5ndGgpICogMTAwKSAvIDEwMDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UHJldmlvdXNNZWFuQmVhaygpOiBudW1iZXIgfCBudWxsIHtcbiAgICBpZiAodGhpcy5oaXN0b3J5Lmxlbmd0aCA8IDIpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB0aGlzLmhpc3RvcnlbdGhpcy5oaXN0b3J5Lmxlbmd0aCAtIDJdLm1lYW5CZWFrO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRTZWFzb25TbmFwc2hvdCgpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldEN1cnJlbnRTZWFzb25Db25maWcoKTtcbiAgICB0aGlzLmhpc3RvcnkucHVzaCh7XG4gICAgICBzZWFzb246IHRoaXMuc2Vhc29uLFxuICAgICAgd2VhdGhlcjogY2ZnLndlYXRoZXIsXG4gICAgICBwb3B1bGF0aW9uOiB0aGlzLmdldEFsaXZlRmluY2hlcygpLmxlbmd0aCxcbiAgICAgIG1lYW5CZWFrOiB0aGlzLmdldE1lYW5CZWFrRGVwdGgoKSxcbiAgICAgIGxlZnRNZWFuQmVhazogdGhpcy5nZXRab25lTWVhbkJlYWsoJ2xlZnQnKSxcbiAgICAgIHJpZ2h0TWVhbkJlYWs6IHRoaXMuZ2V0Wm9uZU1lYW5CZWFrKCdyaWdodCcpLFxuICAgICAgYmFycmllckFjdGl2ZTogdGhpcy5iYXJyaWVyQWN0aXZlXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZpZWxkTm90ZShwcmV2TWVhbjogbnVtYmVyIHwgbnVsbCk6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IHRoaXMuZ2V0Q3VycmVudFNlYXNvbkNvbmZpZygpO1xuICAgIHRoaXMuZmllbGROb3RlID0gYnVpbGRGaWVsZE5vdGUoe1xuICAgICAgc2Vhc29uOiB0aGlzLnNlYXNvbixcbiAgICAgIHdlYXRoZXI6IGNmZy53ZWF0aGVyLFxuICAgICAgbWVhbkJlYWs6IHRoaXMuZ2V0TWVhbkJlYWtEZXB0aCgpLFxuICAgICAgcHJldk1lYW5CZWFrOiBwcmV2TWVhbixcbiAgICAgIGJhcnJpZXJBY3RpdmU6IHRoaXMuYmFycmllckFjdGl2ZSxcbiAgICAgIGxlZnRNZWFuOiB0aGlzLmdldFpvbmVNZWFuQmVhaygnbGVmdCcpLFxuICAgICAgcmlnaHRNZWFuOiB0aGlzLmdldFpvbmVNZWFuQmVhaygncmlnaHQnKSxcbiAgICAgIHdhcm1pbmdUcmVuZDogdGhpcy53YXJtaW5nVHJlbmRcbiAgICB9KTtcbiAgfVxuXG4gIGdldEhpc3RvZ3JhbUJpbnMoem9uZT86IFpvbmVJZCk6IHsgYmluczogbnVtYmVyW107IGJpbkVkZ2VzOiBudW1iZXJbXSB9IHtcbiAgICAvLyAxNiBiaW5zIGZyb20gNi4wIHRvIDE0LjAgbW0gKDAuNW1tIGVhY2gpXG4gICAgY29uc3QgbnVtQmlucyA9IDE2O1xuICAgIGNvbnN0IGJpbnMgPSBuZXcgQXJyYXk8bnVtYmVyPihudW1CaW5zKS5maWxsKDApO1xuICAgIGNvbnN0IGJpbkVkZ2VzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IG51bUJpbnM7IGkrKykge1xuICAgICAgYmluRWRnZXMucHVzaChNSU5fQkVBSyArIGkgKiAwLjUpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5maW5jaGVzKSB7XG4gICAgICBpZiAoIWYuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgaWYgKHpvbmUgJiYgZi56b25lICE9PSB6b25lKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGlkeCA9IE1hdGgubWluKG51bUJpbnMgLSAxLCBNYXRoLm1heCgwLCBNYXRoLmZsb29yKChmLmJlYWtEZXB0aCAtIE1JTl9CRUFLKSAvIDAuNSkpKTtcbiAgICAgIGJpbnNbaWR4XSsrO1xuICAgIH1cbiAgICByZXR1cm4geyBiaW5zLCBiaW5FZGdlcyB9O1xuICB9XG5cbiAgY29uc3VtZUV2ZW50cygpOiBTaW1FdmVudFtdIHtcbiAgICBpZiAodGhpcy5ldmVudHMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5ldmVudHM7XG4gICAgdGhpcy5ldmVudHMgPSBbXTtcbiAgICByZXR1cm4gb3V0O1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgSXNsYW5kQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC40NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYmVha19ldm9sdXRpb25fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAxMTBcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2lzbGFuZF90aGVtZS5tcDMnLFxuICAgICAgY2hpcnBfdGhpbjogJ2Fzc2V0cy9hdWRpby9jaGlycF90aGluLndhdicsXG4gICAgICBjaGlycF90aGljazogJ2Fzc2V0cy9hdWRpby9jaGlycF90aGljay53YXYnLFxuICAgICAgc2VlZF9jcmFjazogJ2Fzc2V0cy9hdWRpby9zZWVkX2NyYWNrLndhdicsXG4gICAgICBiZXJyeV9lYXQ6ICdhc3NldHMvYXVkaW8vYmVycnlfZWF0LndhdicsXG4gICAgICBoYXdrX2NyeTogJ2Fzc2V0cy9hdWRpby9oYXdrX2NyeS53YXYnLFxuICAgICAgc2Vhc29uX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3NlYXNvbl9jaGltZS53YXYnLFxuICAgICAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2J1xuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUNoaXJwKGJlYWtEZXB0aDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qga2V5ID0gYmVha0RlcHRoID49IDEwLjUgPyAnY2hpcnBfdGhpY2snIDogJ2NoaXJwX3RoaW4nO1xuICAgIGNvbnN0IHJhdGUgPSBiZWFrRGVwdGggPj0gMTAuNSA/IDAuOTIgKyAoMTQgLSBiZWFrRGVwdGgpICogMC4wNCA6IDAuOTUgKyAoMTAgLSBiZWFrRGVwdGgpICogMC4wNTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgeyB2b2x1bWU6IDAuMjIsIHJhdGUsIGppdHRlcjogMC4wOCwgbWluR2FwTXM6IDQyMCB9KTtcbiAgfVxuXG4gIHBsYXlTZWVkQ3JhY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc2VlZF9jcmFjaycsIHsgdm9sdW1lOiAwLjM1LCBqaXR0ZXI6IDAuMTIsIG1pbkdhcE1zOiAxNjAgfSk7XG4gIH1cblxuICBwbGF5QmVycnlFYXQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnYmVycnlfZWF0JywgeyB2b2x1bWU6IDAuMjgsIGppdHRlcjogMC4xMiwgbWluR2FwTXM6IDE4MCB9KTtcbiAgfVxuXG4gIHBsYXlIYXdrQ3J5KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2hhd2tfY3J5JywgeyB2b2x1bWU6IDAuMzIsIGppdHRlcjogMC4wNSwgbWluR2FwTXM6IDM1MDAgfSk7XG4gIH1cblxuICBwbGF5U2Vhc29uQ2hpbWUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc2Vhc29uX2NoaW1lJywgeyB2b2x1bWU6IDAuNDIsIG1pbkdhcE1zOiA1MDAgfSk7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjM4LCBtaW5HYXBNczogNTAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IElzbGFuZFNpbXVsYXRpb24sIE1BWF9CRUFLLCBNSU5fQkVBSywgU0VBU09OX0RVUkFUSU9OIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IElzbGFuZEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBNQVhfU0VBU09OUyB9IGZyb20gJy4vc2Vhc29ucyc7XG5cbmV4cG9ydCBjbGFzcyBGaWVsZEpvdXJuYWxVSSB7XG4gIHByaXZhdGUgc2ltOiBJc2xhbmRTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvOiBJc2xhbmRBdWRpbztcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykhO1xuICBwcml2YXRlIGJvdHRvbURvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWRvY2snKSE7XG4gIHByaXZhdGUgc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykhO1xuICBwcml2YXRlIGZpbmNoSW5zcGVjdG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmNoLWluc3BlY3RvcicpITtcbiAgcHJpdmF0ZSBpbnNwZWN0b3JUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci10ZXh0JykhO1xuXG4gIHByaXZhdGUgaHVkU2Vhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWFzb24nKSE7XG4gIHByaXZhdGUgc2Vhc29uUHJvZ3Jlc3NGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlYXNvbi1wcm9ncmVzcy1maWxsJykhO1xuICBwcml2YXRlIGh1ZFBvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcG9wJykhO1xuICBwcml2YXRlIGh1ZEJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJlYWsnKSE7XG4gIHByaXZhdGUgd2VhdGhlckJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dlYXRoZXItYmFkZ2UnKSE7XG4gIHByaXZhdGUgZmllbGROb3RlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmllbGQtbm90ZScpITtcbiAgcHJpdmF0ZSBoaXN0b2dyYW1MZWdlbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGlzdG9ncmFtLWxlZ2VuZCcpITtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTEnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TcGVlZDQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkLTQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQmFycmllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmFycmllcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ub2dnbGVEcmF3ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvZ2dsZS1kcmF3ZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbG9zZUluc3BlY3RvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtaW5zcGVjdG9yJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29udGludWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV3RXhwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXctZXhwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbGlkZXJNdXRhdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItbXV0YXRpb24nKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbE11dGF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1tdXRhdGlvbicpITtcbiAgcHJpdmF0ZSBzbGlkZXJXYXJtaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci13YXJtaW5nJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxXYXJtaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC13YXJtaW5nJykhO1xuXG4gIHByaXZhdGUgaGlzdENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaXN0b2dyYW0tY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgdHJlbmRDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJlbmQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzdW1IZWFkaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktaGVhZGluZycpITtcbiAgcHJpdmF0ZSBzdW1EZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktZGVzYycpITtcbiAgcHJpdmF0ZSBzdW1TdGFydEJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXN0YXJ0LWJlYWsnKSE7XG4gIHByaXZhdGUgc3VtRW5kQmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tZW5kLWJlYWsnKSE7XG4gIHByaXZhdGUgc3VtRmluYWxQb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWZpbmFsLXBvcCcpITtcblxuICBwcml2YXRlIGxhc3RTdW1tYXJ5U2hvd24gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzaW06IElzbGFuZFNpbXVsYXRpb24sIGF1ZGlvOiBJc2xhbmRBdWRpbykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnN5bmMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEFjdGlvbiA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0RXhwZWRpdGlvbigpO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEFjdGlvbik7XG5cbiAgICB0aGlzLmJ0blBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSAhdGhpcy5zaW0ucGF1c2VkO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzZXRTcGVlZCA9IChzcGQ6IG51bWJlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zaW0uc3BlZWQgPSBzcGQ7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH07XG4gICAgdGhpcy5idG5TcGVlZDEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzZXRTcGVlZCgxKSk7XG4gICAgdGhpcy5idG5TcGVlZDIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzZXRTcGVlZCgyKSk7XG4gICAgdGhpcy5idG5TcGVlZDQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzZXRTcGVlZCg0KSk7XG5cbiAgICB0aGlzLmJ0bk5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnNpbS5hZHZhbmNlU2Vhc29uKCk7XG4gICAgICB0aGlzLnN5bmMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQmFycmllci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLnRvZ2dsZUJhcnJpZXIoKTtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMubGFzdFN1bW1hcnlTaG93biA9IGZhbHNlO1xuICAgICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnNpbS5yZXNldEV4cGVkaXRpb24odHJ1ZSk7XG4gICAgICB0aGlzLnN5bmMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blRvZ2dsZURyYXdlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuYm90dG9tRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdkcmF3ZXItY29sbGFwc2VkJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlSW5zcGVjdG9yLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2VsZWN0ZWRGaW5jaElkID0gbnVsbDtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJNdXRhdGlvbi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLm11dGF0aW9uUmF0ZSA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJNdXRhdGlvbi52YWx1ZSk7XG4gICAgICB0aGlzLnZhbE11dGF0aW9uLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ubXV0YXRpb25SYXRlLnRvRml4ZWQoMil9IG1tYDtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyV2FybWluZy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc2ltLndhcm1pbmdUcmVuZCA9IHBhcnNlSW50KHRoaXMuc2xpZGVyV2FybWluZy52YWx1ZSwgMTApO1xuICAgICAgdGhpcy52YWxXYXJtaW5nLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ud2FybWluZ1RyZW5kfSVgO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2ltLmNvbnRpbnVlUGFzdDIwID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2ltLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5sYXN0U3VtbWFyeVNob3duID0gZmFsc2U7XG4gICAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuc3luYygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXdFeHAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmxhc3RTdW1tYXJ5U2hvd24gPSBmYWxzZTtcbiAgICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy5zaW0ucmVzZXRFeHBlZGl0aW9uKHRydWUpO1xuICAgICAgdGhpcy5zeW5jKCk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHN0YXJ0QWN0aW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2ltLnBhdXNlZCA9ICF0aGlzLnNpbS5wYXVzZWQ7XG4gICAgICAgIHRoaXMuc3luYygpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlOJykge1xuICAgICAgICB0aGlzLnNpbS5hZHZhbmNlU2Vhc29uKCk7XG4gICAgICAgIHRoaXMuc3luYygpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlCJykge1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVCYXJyaWVyKCk7XG4gICAgICAgIHRoaXMuc3luYygpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zeW5jKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICAgIHRoaXMuc2ltLnJlc2V0RXhwZWRpdGlvbih0cnVlKTtcbiAgICAgICAgdGhpcy5zeW5jKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBzeW5jKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuYm90dG9tRG9jay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcblxuICAgIGNvbnN0IGNmZyA9IHRoaXMuc2ltLmdldEN1cnJlbnRTZWFzb25Db25maWcoKTtcbiAgICBjb25zdCBwb3AgPSB0aGlzLnNpbS5nZXRBbGl2ZUZpbmNoZXMoKS5sZW5ndGg7XG4gICAgY29uc3QgbWVhbkJlYWsgPSB0aGlzLnNpbS5nZXRNZWFuQmVha0RlcHRoKCk7XG5cbiAgICB0aGlzLmh1ZFNlYXNvbi50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLnNpbS5zZWFzb24gPD0gTUFYX1NFQVNPTlMgPyBgJHt0aGlzLnNpbS5zZWFzb259IC8gJHtNQVhfU0VBU09OU31gIDogYFNlYXNvbiAke3RoaXMuc2ltLnNlYXNvbn1gO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoMCwgKHRoaXMuc2ltLnNlYXNvbkVsYXBzZWQgLyBTRUFTT05fRFVSQVRJT04pICogMTAwKSk7XG4gICAgdGhpcy5zZWFzb25Qcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmh1ZFBvcC50ZXh0Q29udGVudCA9IGAke3BvcH1gO1xuICAgIHRoaXMuaHVkQmVhay50ZXh0Q29udGVudCA9IGAke21lYW5CZWFrLnRvRml4ZWQoMSl9IG1tYDtcblxuICAgIHRoaXMud2VhdGhlckJhZGdlLnRleHRDb250ZW50ID0gY2ZnLmxhYmVsO1xuICAgIHRoaXMud2VhdGhlckJhZGdlLmNsYXNzTmFtZSA9IGNmZy5iYWRnZUNsYXNzID8gY2ZnLmJhZGdlQ2xhc3MgOiAnJztcblxuICAgIHRoaXMuZmllbGROb3RlRWwudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5maWVsZE5vdGU7XG5cbiAgICB0aGlzLmJ0blBsYXkudGV4dENvbnRlbnQgPSB0aGlzLnNpbS5wYXVzZWQgPyAnUGxheScgOiAnUGF1c2UnO1xuICAgIHRoaXMuYnRuUGxheS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhdGhpcy5zaW0ucGF1c2VkKTtcblxuICAgIHRoaXMuYnRuU3BlZWQxLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHRoaXMuc2ltLnNwZWVkID09PSAxKTtcbiAgICB0aGlzLmJ0blNwZWVkMi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNpbS5zcGVlZCA9PT0gMik7XG4gICAgdGhpcy5idG5TcGVlZDQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5zaW0uc3BlZWQgPT09IDQpO1xuXG4gICAgdGhpcy5idG5CYXJyaWVyLnRleHRDb250ZW50ID0gdGhpcy5zaW0uYmFycmllckFjdGl2ZSA/ICdSZW1vdmUgQmFycmllcicgOiAnU3BsaXQgSXNsYW5kIChCYXJyaWVyKSc7XG4gICAgdGhpcy5idG5CYXJyaWVyLmNsYXNzTGlzdC50b2dnbGUoJ2JhcnJpZXItb24nLCB0aGlzLnNpbS5iYXJyaWVyQWN0aXZlKTtcblxuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTb3VuZCBPbic7XG4gICAgdGhpcy52YWxNdXRhdGlvbi50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLm11dGF0aW9uUmF0ZS50b0ZpeGVkKDIpfSBtbWA7XG4gICAgdGhpcy52YWxXYXJtaW5nLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0ud2FybWluZ1RyZW5kfSVgO1xuXG4gICAgLy8gTGVnZW5kXG4gICAgaWYgKHRoaXMuc2ltLmJhcnJpZXJBY3RpdmUpIHtcbiAgICAgIGNvbnN0IGxtID0gdGhpcy5zaW0uZ2V0Wm9uZU1lYW5CZWFrKCdsZWZ0Jyk7XG4gICAgICBjb25zdCBybSA9IHRoaXMuc2ltLmdldFpvbmVNZWFuQmVhaygncmlnaHQnKTtcbiAgICAgIHRoaXMuaGlzdG9ncmFtTGVnZW5kLmlubmVySFRNTCA9XG4gICAgICAgIGA8c3Bhbj48c3BhbiBjbGFzcz1cImxlZ2VuZC1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6IzJkNmE0NjtcIj48L3NwYW4+V2VzdCAke2xtICE9PSBudWxsID8gbG0udG9GaXhlZCgxKSA6ICctLSd9PC9zcGFuPmAgK1xuICAgICAgICBgPHNwYW4+PHNwYW4gY2xhc3M9XCJsZWdlbmQtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiNjNDZhMWU7XCI+PC9zcGFuPkVhc3QgJHtybSAhPT0gbnVsbCA/IHJtLnRvRml4ZWQoMSkgOiAnLS0nfTwvc3Bhbj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhpc3RvZ3JhbUxlZ2VuZC5pbm5lckhUTUwgPVxuICAgICAgICBgPHNwYW4+PHNwYW4gY2xhc3M9XCJsZWdlbmQtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiMyZDZhNDY7XCI+PC9zcGFuPk1lYW46ICR7bWVhbkJlYWsudG9GaXhlZCgxKX0gbW08L3NwYW4+YDtcbiAgICB9XG5cbiAgICAvLyBTZWxlY3RlZCBmaW5jaCBpbnNwZWN0b3JcbiAgICBpZiAodGhpcy5zaW0uc2VsZWN0ZWRGaW5jaElkICE9PSBudWxsICYmICFpc1RpdGxlKSB7XG4gICAgICBjb25zdCBmID0gdGhpcy5zaW0uZmluY2hlcy5maW5kKChiKSA9PiBiLmlkID09PSB0aGlzLnNpbS5zZWxlY3RlZEZpbmNoSWQgJiYgYi5hbGl2ZSk7XG4gICAgICBpZiAoZikge1xuICAgICAgICBjb25zdCBtb3JwaExhYmVsID0gZi5tb3JwaCA9PT0gJ3RoaW4nID8gJ1NsZW5kZXIgQmVhaycgOiBmLm1vcnBoID09PSAndGhpY2snID8gJ0hlYXZ5IE51dC1DcmFja2VyJyA6ICdNZWRpdW0gQmVhayc7XG4gICAgICAgIGNvbnN0IHpvbmVMYWJlbCA9IHRoaXMuc2ltLmJhcnJpZXJBY3RpdmUgPyAoZi56b25lID09PSAnbGVmdCcgPyAnIFx1MjAyMiBXZXN0IENvdmUnIDogJyBcdTIwMjIgRWFzdCBSaWRnZScpIDogJyc7XG4gICAgICAgIHRoaXMuaW5zcGVjdG9yVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgYEZpbmNoICMke2YuaWR9ICgke21vcnBoTGFiZWx9KSBcdTIwMTQgQmVhazogJHtmLmJlYWtEZXB0aC50b0ZpeGVkKDEpfSBtbSAoRml4ZWQgZnJvbSBiaXJ0aCkgXHUyMDIyIEVuZXJneTogJHtNYXRoLnJvdW5kKGYuZW5lcmd5KX0lIFx1MjAyMiBBZ2U6ICR7Zi5hZ2V9JHt6b25lTGFiZWx9YDtcbiAgICAgICAgdGhpcy5maW5jaEluc3BlY3Rvci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZpbmNoSW5zcGVjdG9yLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5maW5jaEluc3BlY3Rvci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3SGlzdG9ncmFtKCk7XG5cbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInICYmICF0aGlzLmxhc3RTdW1tYXJ5U2hvd24pIHtcbiAgICAgIHRoaXMubGFzdFN1bW1hcnlTaG93biA9IHRydWU7XG4gICAgICB0aGlzLnNob3dTdW1tYXJ5TW9kYWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdIaXN0b2dyYW0oKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5oaXN0Q2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcblxuICAgIGNvbnN0IHcgPSB0aGlzLmhpc3RDYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGlzdENhbnZhcy5oZWlnaHQ7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IHBhZEwgPSAyNDtcbiAgICBjb25zdCBwYWRSID0gMTI7XG4gICAgY29uc3QgcGFkVCA9IDEwO1xuICAgIGNvbnN0IHBhZEIgPSAyMjtcbiAgICBjb25zdCBwbG90VyA9IHcgLSBwYWRMIC0gcGFkUjtcbiAgICBjb25zdCBwbG90SCA9IGggLSBwYWRUIC0gcGFkQjtcblxuICAgIC8vIERyYXcgc3VidGxlIGdyaWQgJiBheGlzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQzLCAxMDcsIDU4LCAwLjI4KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGFkTCwgcGFkVCArIHBsb3RIKTtcbiAgICBjdHgubGluZVRvKHcgLSBwYWRSLCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFgtYXhpcyBsYWJlbHMgKDZtbSwgOG1tLCAxMG1tLCAxMm1tLCAxNG1tKVxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVjNDUzMCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgZm9yIChsZXQgbW0gPSA2OyBtbSA8PSAxNDsgbW0gKz0gMikge1xuICAgICAgY29uc3QgdCA9IChtbSAtIE1JTl9CRUFLKSAvIChNQVhfQkVBSyAtIE1JTl9CRUFLKTtcbiAgICAgIGNvbnN0IHggPSBwYWRMICsgdCAqIHBsb3RXO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke21tfW1tYCwgeCwgaCAtIDYpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNpbS5iYXJyaWVyQWN0aXZlKSB7XG4gICAgICBjb25zdCBsZWZ0RGF0YSA9IHRoaXMuc2ltLmdldEhpc3RvZ3JhbUJpbnMoJ2xlZnQnKTtcbiAgICAgIGNvbnN0IHJpZ2h0RGF0YSA9IHRoaXMuc2ltLmdldEhpc3RvZ3JhbUJpbnMoJ3JpZ2h0Jyk7XG4gICAgICBjb25zdCBtYXhDb3VudCA9IE1hdGgubWF4KDQsIC4uLmxlZnREYXRhLmJpbnMsIC4uLnJpZ2h0RGF0YS5iaW5zKTtcblxuICAgICAgdGhpcy5kcmF3QmFyc0FuZEJlbGxDdXJ2ZShjdHgsIGxlZnREYXRhLmJpbnMsIG1heENvdW50LCBwYWRMLCBwYWRULCBwbG90VywgcGxvdEgsICdyZ2JhKDQ1LCAxMDYsIDcwLCAwLjQyKScsICcjMmQ2YTQ2JywgdGhpcy5zaW0uZ2V0Wm9uZU1lYW5CZWFrKCdsZWZ0JykpO1xuICAgICAgdGhpcy5kcmF3QmFyc0FuZEJlbGxDdXJ2ZShjdHgsIHJpZ2h0RGF0YS5iaW5zLCBtYXhDb3VudCwgcGFkTCwgcGFkVCwgcGxvdFcsIHBsb3RILCAncmdiYSgxOTYsIDEwNiwgMzAsIDAuNDIpJywgJyNjNDZhMWUnLCB0aGlzLnNpbS5nZXRab25lTWVhbkJlYWsoJ3JpZ2h0JykpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBhbGxEYXRhID0gdGhpcy5zaW0uZ2V0SGlzdG9ncmFtQmlucygpO1xuICAgICAgY29uc3QgbWF4Q291bnQgPSBNYXRoLm1heCg1LCAuLi5hbGxEYXRhLmJpbnMpO1xuICAgICAgdGhpcy5kcmF3QmFyc0FuZEJlbGxDdXJ2ZShjdHgsIGFsbERhdGEuYmlucywgbWF4Q291bnQsIHBhZEwsIHBhZFQsIHBsb3RXLCBwbG90SCwgJ3JnYmEoNDUsIDEwNiwgNzAsIDAuNDgpJywgJyMyZDZhNDYnLCB0aGlzLnNpbS5nZXRNZWFuQmVha0RlcHRoKCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhcnNBbmRCZWxsQ3VydmUoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgYmluczogbnVtYmVyW10sXG4gICAgbWF4Q291bnQ6IG51bWJlcixcbiAgICBwYWRMOiBudW1iZXIsXG4gICAgcGFkVDogbnVtYmVyLFxuICAgIHBsb3RXOiBudW1iZXIsXG4gICAgcGxvdEg6IG51bWJlcixcbiAgICBiYXJGaWxsOiBzdHJpbmcsXG4gICAgY3VydmVTdHJva2U6IHN0cmluZyxcbiAgICBtZWFuVmFsOiBudW1iZXIgfCBudWxsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJhclcgPSBwbG90VyAvIGJpbnMubGVuZ3RoO1xuICAgIGN0eC5maWxsU3R5bGUgPSBiYXJGaWxsO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmlucy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYmggPSAoYmluc1tpXSAvIG1heENvdW50KSAqIHBsb3RIO1xuICAgICAgaWYgKGJoID4gMC41KSB7XG4gICAgICAgIGN0eC5maWxsUmVjdChwYWRMICsgaSAqIGJhclcgKyAxLCBwYWRUICsgcGxvdEggLSBiaCwgTWF0aC5tYXgoMiwgYmFyVyAtIDIpLCBiaCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIGJlbGwtY3VydmUgcG9seWxpbmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBjdXJ2ZVN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJpbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHByZXYgPSBiaW5zW01hdGgubWF4KDAsIGkgLSAxKV07XG4gICAgICBjb25zdCBjdXJyID0gYmluc1tpXTtcbiAgICAgIGNvbnN0IG5leHQgPSBiaW5zW01hdGgubWluKGJpbnMubGVuZ3RoIC0gMSwgaSArIDEpXTtcbiAgICAgIGNvbnN0IHNtb290aCA9IHByZXYgKiAwLjI1ICsgY3VyciAqIDAuNSArIG5leHQgKiAwLjI1O1xuICAgICAgY29uc3QgeCA9IHBhZEwgKyAoaSArIDAuNSkgKiBiYXJXO1xuICAgICAgY29uc3QgeSA9IHBhZFQgKyBwbG90SCAtIChzbW9vdGggLyBtYXhDb3VudCkgKiBwbG90SDtcbiAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBNZWFuIHZlcnRpY2FsIG1hcmtlclxuICAgIGlmIChtZWFuVmFsICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBtdCA9IChtZWFuVmFsIC0gTUlOX0JFQUspIC8gKE1BWF9CRUFLIC0gTUlOX0JFQUspO1xuICAgICAgY29uc3QgbXggPSBwYWRMICsgbXQgKiBwbG90VztcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzMsIDNdKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGN1cnZlU3Ryb2tlO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8obXgsIHBhZFQpO1xuICAgICAgY3R4LmxpbmVUbyhteCwgcGFkVCArIHBsb3RIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93U3VtbWFyeU1vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHBvcCA9IHRoaXMuc2ltLmdldEFsaXZlRmluY2hlcygpLmxlbmd0aDtcbiAgICBjb25zdCBmaXJzdCA9IHRoaXMuc2ltLmhpc3RvcnlbMF07XG4gICAgY29uc3QgbGFzdCA9IHRoaXMuc2ltLmhpc3RvcnlbdGhpcy5zaW0uaGlzdG9yeS5sZW5ndGggLSAxXTtcbiAgICBjb25zdCBzdGFydE1lYW4gPSBmaXJzdCA/IGZpcnN0Lm1lYW5CZWFrIDogMTAuMDtcbiAgICBjb25zdCBlbmRNZWFuID0gbGFzdCA/IGxhc3QubWVhbkJlYWsgOiB0aGlzLnNpbS5nZXRNZWFuQmVha0RlcHRoKCk7XG5cbiAgICB0aGlzLnN1bVN0YXJ0QmVhay50ZXh0Q29udGVudCA9IGAke3N0YXJ0TWVhbi50b0ZpeGVkKDEpfSBtbWA7XG4gICAgdGhpcy5zdW1FbmRCZWFrLnRleHRDb250ZW50ID0gYCR7ZW5kTWVhbi50b0ZpeGVkKDEpfSBtbWA7XG4gICAgdGhpcy5zdW1GaW5hbFBvcC50ZXh0Q29udGVudCA9IGAke3BvcH1gO1xuXG4gICAgaWYgKHBvcCA9PT0gMCkge1xuICAgICAgdGhpcy5zdW1IZWFkaW5nLnRleHRDb250ZW50ID0gJ0Zsb2NrIEV4dGluY3Rpb24gRXZlbnQnO1xuICAgICAgdGhpcy5zdW1EZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0Vudmlyb25tZW50YWwgcHJlc3N1cmVzIG91dHBhY2VkIHRoZSBmbG9ja1x1MjAxOXMgZ2VuZXRpYyB2YXJpYXRpb24uIFRyeSBpbmNyZWFzaW5nIHRoZSBNdXRhdGlvbiBSYXRlIG9yIGFkanVzdGluZyB0aGUgV2FybWluZyBUcmVuZC4nO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0uYmFycmllckFjdGl2ZSAmJiBsYXN0Py5sZWZ0TWVhbkJlYWsgJiYgbGFzdD8ucmlnaHRNZWFuQmVhaykge1xuICAgICAgY29uc3QgZGl2ID0gTWF0aC5hYnMobGFzdC5yaWdodE1lYW5CZWFrIC0gbGFzdC5sZWZ0TWVhbkJlYWspO1xuICAgICAgdGhpcy5zdW1IZWFkaW5nLnRleHRDb250ZW50ID0gJzIwLVNlYXNvbiBTcGVjaWF0aW9uIFJlcG9ydCc7XG4gICAgICB0aGlzLnN1bURlc2MudGV4dENvbnRlbnQgPSBgQWNyb3NzIHRoZSB2b2xjYW5pYyByaWRnZSwgV2VzdCBDb3ZlICgke2xhc3QubGVmdE1lYW5CZWFrLnRvRml4ZWQoMSl9bW0pIGFuZCBFYXN0IFJpZGdlICgke2xhc3QucmlnaHRNZWFuQmVhay50b0ZpeGVkKDEpfW1tKSBkaXZlcmdlZCBieSAke2Rpdi50b0ZpeGVkKDEpfW1tXHUyMDE0ZGVtb25zdHJhdGluZyBhbGxvcGF0cmljIHNwZWNpYXRpb24hYDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZGlmZiA9IGVuZE1lYW4gLSBzdGFydE1lYW47XG4gICAgICBjb25zdCBkaXIgPSBkaWZmID4gMC4zID8gJ3RoaWNrZXIsIG51dC1jcmFja2luZycgOiBkaWZmIDwgLTAuMyA/ICdzbGVuZGVyLCBiZXJyeS1wcm9iaW5nJyA6ICdiYWxhbmNlZCBpbnRlcm1lZGlhdGUnO1xuICAgICAgdGhpcy5zdW1IZWFkaW5nLnRleHRDb250ZW50ID0gJzIwLVNlYXNvbiBFeHBlZGl0aW9uIENvbXBsZXRlJztcbiAgICAgIHRoaXMuc3VtRGVzYy50ZXh0Q29udGVudCA9IGBXaXRob3V0IGFueSBpbmRpdmlkdWFsIGJpcmQgZXZlciBhbHRlcmluZyBpdHMgb3duIGJlYWssIHNlbGVjdGl2ZSBzdXJ2aXZhbCBzaGlmdGVkIHRoZSBpc2xhbmQgZmxvY2sgdG93YXJkICR7ZGlyfSBiZWFrcyAoJHtkaWZmID49IDAgPyAnKycgOiAnJ30ke2RpZmYudG9GaXhlZCgxKX1tbSBuZXQgc2hpZnQpLmA7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3VHJlbmRTcGFya2xpbmUoKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyZW5kU3BhcmtsaW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMudHJlbmRDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnRyZW5kQ2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnRyZW5kQ2FudmFzLmhlaWdodDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgcGFkTCA9IDQwO1xuICAgIGNvbnN0IHBhZFIgPSAxNjtcbiAgICBjb25zdCBwYWRUID0gMTQ7XG4gICAgY29uc3QgcGFkQiA9IDIyO1xuICAgIGNvbnN0IHBsb3RXID0gdyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IHBsb3RIID0gaCAtIHBhZFQgLSBwYWRCO1xuXG4gICAgLy8gUmVmZXJlbmNlIGxpbmVzIGF0IDZtbSwgMTBtbSwgMTRtbVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0MywgMTA3LCA1OCwgMC4yNSknO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVjNDUzMCc7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEwcHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBmb3IgKGNvbnN0IG1tIG9mIFs2LCAxMCwgMTRdKSB7XG4gICAgICBjb25zdCB5ID0gcGFkVCArIHBsb3RIIC0gKChtbSAtIE1JTl9CRUFLKSAvIChNQVhfQkVBSyAtIE1JTl9CRUFLKSkgKiBwbG90SDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkTCwgeSk7XG4gICAgICBjdHgubGluZVRvKHcgLSBwYWRSLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsVGV4dChgJHttbX1tbWAsIHBhZEwgLSA2LCB5ICsgMyk7XG4gICAgfVxuXG4gICAgY29uc3QgaGlzdCA9IHRoaXMuc2ltLmhpc3Rvcnk7XG4gICAgaWYgKGhpc3QubGVuZ3RoIDwgMikgcmV0dXJuO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyZDZhNDYnO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGhpc3QuZm9yRWFjaCgocmVjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHggPSBwYWRMICsgKGlkeCAvIE1hdGgubWF4KDEsIGhpc3QubGVuZ3RoIC0gMSkpICogcGxvdFc7XG4gICAgICBjb25zdCB5ID0gcGFkVCArIHBsb3RIIC0gKChyZWMubWVhbkJlYWsgLSBNSU5fQkVBSykgLyAoTUFYX0JFQUsgLSBNSU5fQkVBSykpICogcGxvdEg7XG4gICAgICBpZiAoaWR4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgIH0pO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIExhYmVsIHNlYXNvbnNcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdTZWFzb24gMScsIHBhZEwgKyAxNiwgaCAtIDUpO1xuICAgIGN0eC5maWxsVGV4dChgU2Vhc29uICR7aGlzdFtoaXN0Lmxlbmd0aCAtIDFdLnNlYXNvbn1gLCB3IC0gcGFkUiAtIDI0LCBoIC0gNSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCQVJSSUVSX1gsIEdST1VORF9CQVNFX1ksIElzbGFuZFNpbXVsYXRpb24sIFdPUkxEX1dJRFRIIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBJc2xhbmRBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEZpZWxkSm91cm5hbFVJIH0gZnJvbSAnLi4vdWknO1xuaW1wb3J0IHsgRmluY2gsIEZvb2RJdGVtIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgV2VhdGhlclBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIElzbGFuZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBJc2xhbmRTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvITogSXNsYW5kQXVkaW87XG4gIHByaXZhdGUgdWkhOiBGaWVsZEpvdXJuYWxVSTtcblxuICBwcml2YXRlIHNreVRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB2b2xjYW5vVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGdyb3VuZFRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBuYXR1cmFsaXN0Qm9hdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiYXJyaWVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpZGVSZWN0ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB3ZWF0aGVyT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgcHJpdmF0ZSBidXNoU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgaG9sZVNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGZpbmNoU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgZm9vZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmZWVkYmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3ZWF0aGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhhd2tTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGF3a1NoYWRvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuXG4gIHByaXZhdGUgem9uZUxhYmVsTGVmdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHpvbmVMYWJlbFJpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB3ZWF0aGVyUGFydGljbGVzOiBXZWF0aGVyUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHVpU3luY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSBib2F0UGhhc2UgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBjYW1TdGFydFNjcm9sbFggPSAwO1xuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlBITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnSXNsYW5kU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0RGVwZW5kZW5jaWVzKHNpbTogSXNsYW5kU2ltdWxhdGlvbiwgYXVkaW86IElzbGFuZEF1ZGlvLCB1aTogRmllbGRKb3VybmFsVUkpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy51aSA9IHVpO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2lzbGFuZF9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL2lzbGFuZF9za3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2b2xjYW5vX21pZCcsICdhc3NldHMvYmFja2dyb3VuZHMvdm9sY2Fub19taWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpc2xhbmRfZ3JvdW5kJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9pc2xhbmRfZ3JvdW5kLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLmltYWdlKCdmaW5jaF90aGluJywgJ2Fzc2V0cy9zcHJpdGVzL2ZpbmNoX3RoaW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmaW5jaF9tZWRpdW0nLCAnYXNzZXRzL3Nwcml0ZXMvZmluY2hfbWVkaXVtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmluY2hfdGhpY2snLCAnYXNzZXRzL3Nwcml0ZXMvZmluY2hfdGhpY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYXdrJywgJ2Fzc2V0cy9zcHJpdGVzL2hhd2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZXJyeV9idXNoJywgJ2Fzc2V0cy9zcHJpdGVzL2JlcnJ5X2J1c2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzZWVkX2J1c2gnLCAnYXNzZXRzL3Nwcml0ZXMvc2VlZF9idXNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndm9sY2FuaWNfYmFycmllcicsICdhc3NldHMvc3ByaXRlcy92b2xjYW5pY19iYXJyaWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F0ZXJpbmdfaG9sZScsICdhc3NldHMvc3ByaXRlcy93YXRlcmluZ19ob2xlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmF0dXJhbGlzdF9ib2F0JywgJ2Fzc2V0cy9zcHJpdGVzL25hdHVyYWxpc3RfYm9hdC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBDbGVhciBkaXNwbGF5IG9iamVjdCBtYXBzICYgaW50ZXJhY3Rpb24gc3RhdGUgb24gcmVzdGFydFxuICAgIHRoaXMuYnVzaFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmhvbGVTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5maW5jaFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLndlYXRoZXJQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdTdGFydFggPSAwO1xuICAgIHRoaXMuY2FtU3RhcnRTY3JvbGxYID0gMDtcbiAgICB0aGlzLnVpU3luY0FjY3VtID0gMDtcbiAgICB0aGlzLmJvYXRQaGFzZSA9IDA7XG5cbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjYW0uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1dJRFRILCA3MjApO1xuXG4gICAgLy8gMS4gUGFyYWxsYXggU2t5XG4gICAgdGhpcy5za3lUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIFdPUkxEX1dJRFRILCA3MjAsICdpc2xhbmRfc2t5JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnNreVRpbGUuc2V0VGlsZVNjYWxlKDAuNzUsIDAuNzIpO1xuXG4gICAgLy8gMi4gTmF0dXJhbGlzdCBTYWlsaW5nIEJvYXQgb24gZGlzdGFudCBvY2VhbiBob3Jpem9uXG4gICAgdGhpcy5uYXR1cmFsaXN0Qm9hdCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMjgwLCAzNTUsICduYXR1cmFsaXN0X2JvYXQnKVxuICAgICAgLnNldFNjYWxlKDAuMzYpXG4gICAgICAuc2V0RGVwdGgoMilcbiAgICAgIC5zZXRBbHBoYSgwLjkyKTtcblxuICAgIC8vIDMuIFBhcmFsbGF4IFZvbGNhbmljIFBlYWtzIE1pZGdyb3VuZFxuICAgIHRoaXMudm9sY2Fub1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgNDAsIFdPUkxEX1dJRFRILCA2ODAsICd2b2xjYW5vX21pZCcpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy52b2xjYW5vVGlsZS5zZXRUaWxlU2NhbGUoMC43MiwgMC42OCk7XG5cbiAgICAvLyA0LiBJc2xhbmQgR3JvdW5kIFN0cmlwIChleHRlbmRzIGNsZWFubHkgcGFzdCBib3R0b20gZWRnZSlcbiAgICB0aGlzLmdyb3VuZFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMTI4LCBXT1JMRF9XSURUSCwgNzIwLCAnaXNsYW5kX2dyb3VuZCcpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5ncm91bmRUaWxlLnNldFRpbGVTY2FsZSgwLjY4LCAwLjY0KTtcblxuICAgIC8vIDUuIFJpc2luZyBUaWRlIFdhdGVyIE92ZXJsYXkgKGRlcHRoIDYpXG4gICAgdGhpcy50aWRlUmVjdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKFdPUkxEX1dJRFRIIC8gMiwgNjEwLCBXT1JMRF9XSURUSCwgMTMwLCAweDJhODg5OSwgMC4wKVxuICAgICAgLnNldERlcHRoKDYpO1xuXG4gICAgLy8gNi4gV2F0ZXJpbmcgSG9sZXNcbiAgICBmb3IgKGNvbnN0IGhvbGUgb2YgdGhpcy5zaW0ud2F0ZXJpbmdIb2xlcykge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGhvbGUueCwgaG9sZS55LCAnd2F0ZXJpbmdfaG9sZScpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjY1KVxuICAgICAgICAuc2V0U2NhbGUoMC4zOClcbiAgICAgICAgLnNldERlcHRoKDcpO1xuICAgICAgdGhpcy5ob2xlU3ByaXRlcy5zZXQoaG9sZS5pZCwgaW1nKTtcbiAgICB9XG5cbiAgICAvLyA3LiBCZXJyeSAmIEhhcmQtU2VlZCBCdXNoZXNcbiAgICBmb3IgKGNvbnN0IGJ1c2ggb2YgdGhpcy5zaW0uYnVzaGVzKSB7XG4gICAgICBjb25zdCBrZXkgPSBidXNoLmtpbmQgPT09ICdiZXJyeScgPyAnYmVycnlfYnVzaCcgOiAnc2VlZF9idXNoJztcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShidXNoLngsIGJ1c2gueSwga2V5KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC44OClcbiAgICAgICAgLnNldFNjYWxlKDAuNTIpXG4gICAgICAgIC5zZXREZXB0aCg4KTtcbiAgICAgIHRoaXMuYnVzaFNwcml0ZXMuc2V0KGJ1c2guaWQsIGltZyk7XG4gICAgfVxuXG4gICAgLy8gOC4gRm9vZCBncmFwaGljcyAoYmVycmllcyAmIHRob3JueSBzZWVkcylcbiAgICB0aGlzLmZvb2RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuXG4gICAgLy8gOS4gSXNvbGF0aW5nIFZvbGNhbmljIEJhcnJpZXIgU3BpcmUgKGhpZGRlbiB1bnRpbCB0b2dnbGVkKVxuICAgIHRoaXMuYmFycmllclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoQkFSUklFUl9YLCBHUk9VTkRfQkFTRV9ZICsgMzQsICd2b2xjYW5pY19iYXJyaWVyJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjkyKVxuICAgICAgLnNldFNjYWxlKDAuODIpXG4gICAgICAuc2V0RGVwdGgoMTQpXG4gICAgICAuc2V0VmlzaWJsZSh0aGlzLnNpbS5iYXJyaWVyQWN0aXZlKTtcblxuICAgIC8vIFpvbmUgaGVhZGVycyBmb3Igc3BsaXQtaXNsYW5kIHNwZWNpYXRpb24gbW9kZVxuICAgIHRoaXMuem9uZUxhYmVsTGVmdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChCQVJSSUVSX1ggLSAyNDAsIDI5MCwgJ1dFU1QgQ09WRVxcbihXaW5kd2FyZCBCZXJyaWVzKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGY2ZTMnLFxuICAgICAgICBzdHJva2U6ICcjMmIxZTEzJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcidcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuem9uZUxhYmVsUmlnaHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoQkFSUklFUl9YICsgMjQwLCAyOTAsICdFQVNUIFJJREdFXFxuKFJhaW4tU2hhZG93IFNlZWRzKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGY2ZTMnLFxuICAgICAgICBzdHJva2U6ICcjMmIxZTEzJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcidcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDEwLiBIYXdrIHNoYWRvdyAmIEhhd2sgcHJlZGF0b3JcbiAgICB0aGlzLmhhd2tTaGFkb3cgPSB0aGlzLmFkZFxuICAgICAgLmVsbGlwc2UoLTIwMCwgR1JPVU5EX0JBU0VfWSArIDQsIDk1LCAyMiwgMHgxYTEyMGEsIDAuMjgpXG4gICAgICAuc2V0RGVwdGgoMTApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmhhd2tTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKC0yMDAsIDEyMCwgJ2hhd2snKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRTY2FsZSgwLjQyKVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gMTEuIEZlZWRiYWNrIHBhcnRpY2xlcyAmIFdlYXRoZXIgb3ZlcmxheVxuICAgIHRoaXMuZmVlZGJhY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE5KTtcbiAgICB0aGlzLndlYXRoZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLndlYXRoZXJPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoV09STERfV0lEVEggLyAyLCAzNjAsIFdPUkxEX1dJRFRILCA3MjAsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldERlcHRoKDIxKTtcblxuICAgIC8vIFNlZWQgd2VhdGhlciBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDkwOyBpKyspIHtcbiAgICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIFdPUkxEX1dJRFRILFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogNjgwLFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDEyMCxcbiAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGFscGhhOiAwLjQgKyBNYXRoLnJhbmRvbSgpICogMC40XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDYW1lcmEgcGFubmluZyAmIGZpbmNoIGNsaWNrLXRvLWluc3BlY3RcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIHVzZXIgdGFwcGVkL2NsaWNrZWQgYSBmaW5jaFxuICAgICAgY29uc3Qgd29ybGRQdCA9IGNhbS5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGxldCBjbG9zZXN0OiBGaW5jaCB8IG51bGwgPSBudWxsO1xuICAgICAgbGV0IGJlc3REaXN0ID0gMzQ7XG4gICAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5zaW0uZmluY2hlcykge1xuICAgICAgICBpZiAoIWYuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChmLnggLSB3b3JsZFB0LngsIGYueSAtIDE0IC0gd29ybGRQdC55KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBjbG9zZXN0ID0gZjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGNsb3Nlc3QpIHtcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0ZWRGaW5jaElkID0gY2xvc2VzdC5pZDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2hpcnAoY2xvc2VzdC5iZWFrRGVwdGgpO1xuICAgICAgICB0aGlzLnVpLnN5bmMoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5jYW1TdGFydFNjcm9sbFggPSBjYW0uc2Nyb2xsWDtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSAodGhpcy5kcmFnU3RhcnRYIC0gcG9pbnRlci54KSAvIGNhbS56b29tO1xuICAgICAgY2FtLnNjcm9sbFggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNhbVN0YXJ0U2Nyb2xsWCArIGR4LCAwLCBNYXRoLm1heCgwLCBXT1JMRF9XSURUSCAtIGNhbS53aWR0aCAvIGNhbS56b29tKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5QSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKTtcbiAgICAgIHRoaXMua2V5RCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKTtcbiAgICB9XG5cbiAgICAvLyBSZXNwb25zaXZlIGNhbWVyYSBmcmFtaW5nXG4gICAgdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBGaXQgdmVydGljYWwgNzIwIHdvcmxkIGhlaWdodCBzbW9vdGhseSB3aGlsZSBhbGxvd2luZyB3aWRlIHBhbm9yYW1pYyB2aWV3XG4gICAgY29uc3Qgem9vbVkgPSB2aCAvIDcwMDtcbiAgICBjb25zdCB6b29tWCA9IHZ3IC8gV09STERfV0lEVEg7XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWF4KHpvb21YLCB6b29tWSAqIDAuOTIpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIGNhbS5jZW50ZXJPbihXT1JMRF9XSURUSCAvIDIsIDM2NSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuXG4gICAgdGhpcy5oYW5kbGVQYW5JbnB1dChkdCk7XG4gICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgdGhpcy5wcm9jZXNzU2ltRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jV29ybGRWaXN1YWxzKGR0KTtcblxuICAgIHRoaXMudWlTeW5jQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMudWlTeW5jQWNjdW0gPj0gMC4xOCkge1xuICAgICAgdGhpcy51aVN5bmNBY2N1bSA9IDA7XG4gICAgICB0aGlzLnVpLnN5bmMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBhbklucHV0KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBsZXQgcGFuRGlyID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQ/LmlzRG93biB8fCB0aGlzLmtleUE/LmlzRG93bikgcGFuRGlyIC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQ/LmlzRG93biB8fCB0aGlzLmtleUQ/LmlzRG93bikgcGFuRGlyICs9IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSkgPiAwLjI1KSB7XG4gICAgICAgIHBhbkRpciArPSBwYWQuYXhlc1swXTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAocGFuRGlyICE9PSAwKSB7XG4gICAgICBjYW0uc2Nyb2xsWCArPSBwYW5EaXIgKiA0MjAgKiBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByb2Nlc3NTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgZXZlbnRzID0gdGhpcy5zaW0uY29uc3VtZUV2ZW50cygpO1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBzd2l0Y2ggKGV2LnR5cGUpIHtcbiAgICAgICAgY2FzZSAnZWF0X2JlcnJ5JzpcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZXJyeUVhdCgpO1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC4yMiAmJiBldi5iZWFrRGVwdGgpIHRoaXMuYXVkaW8ucGxheUNoaXJwKGV2LmJlYWtEZXB0aCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2NyYWNrX3NlZWQnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNlZWRDcmFjaygpO1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC4yMiAmJiBldi5iZWFrRGVwdGgpIHRoaXMuYXVkaW8ucGxheUNoaXJwKGV2LmJlYWtEZXB0aCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2hhd2tfYXBwZWFyJzpcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlIYXdrQ3J5KCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3NlYXNvbl9jaGFuZ2UnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNlYXNvbkNoaW1lKCk7XG4gICAgICAgICAgdGhpcy51aS5zeW5jKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2V4cGVkaXRpb25fY29tcGxldGUnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNlYXNvbkNoaW1lKCk7XG4gICAgICAgICAgdGhpcy51aS5zeW5jKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV29ybGRWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLnNpbS5nZXRDdXJyZW50U2Vhc29uQ29uZmlnKCk7XG5cbiAgICAvLyBHZW50bGUgYm9hdCBib2JiaW5nIG9uIHRoZSBvY2VhbiBiYXlcbiAgICB0aGlzLmJvYXRQaGFzZSArPSBkdCAqIDEuNDtcbiAgICB0aGlzLm5hdHVyYWxpc3RCb2F0LnkgPSAzNTQgKyBNYXRoLnNpbih0aGlzLmJvYXRQaGFzZSkgKiA0LjU7XG4gICAgdGhpcy5uYXR1cmFsaXN0Qm9hdC5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuYm9hdFBoYXNlICogMC44KSAqIDAuMDM7XG4gICAgdGhpcy5uYXR1cmFsaXN0Qm9hdC54ID0gMjYwICsgTWF0aC5zaW4odGhpcy5ib2F0UGhhc2UgKiAwLjEyKSAqIDU1O1xuXG4gICAgLy8gV2VhdGhlciB0aW50ICYgYXRtb3NwaGVyZVxuICAgIGxldCBvdmVybGF5Q29sb3IgPSAweDAwMDAwMDtcbiAgICBsZXQgb3ZlcmxheUFscGhhID0gMC4wO1xuICAgIGxldCBza3lUaW50ID0gMHhmZmZmZmY7XG4gICAgaWYgKGNmZy53ZWF0aGVyID09PSAnZHJvdWdodCcpIHtcbiAgICAgIG92ZXJsYXlDb2xvciA9IDB4ZDk5YjQzO1xuICAgICAgb3ZlcmxheUFscGhhID0gMC4xNDtcbiAgICAgIHNreVRpbnQgPSAweGZmZTRiODtcbiAgICB9IGVsc2UgaWYgKGNmZy53ZWF0aGVyID09PSAndm9sY2FuaWNfYXNoJykge1xuICAgICAgb3ZlcmxheUNvbG9yID0gMHgzYjM1MzI7XG4gICAgICBvdmVybGF5QWxwaGEgPSAwLjI0O1xuICAgICAgc2t5VGludCA9IDB4YjVhYmE0O1xuICAgIH0gZWxzZSBpZiAoY2ZnLndlYXRoZXIgPT09ICdtb25zb29uJykge1xuICAgICAgb3ZlcmxheUNvbG9yID0gMHgxYzNkNTI7XG4gICAgICBvdmVybGF5QWxwaGEgPSAwLjI7XG4gICAgICBza3lUaW50ID0gMHg5YmI3Yzc7XG4gICAgfSBlbHNlIGlmIChjZmcud2VhdGhlciA9PT0gJ2hlYXR3YXZlJykge1xuICAgICAgb3ZlcmxheUNvbG9yID0gMHhlMzZjMmQ7XG4gICAgICBvdmVybGF5QWxwaGEgPSAwLjE2O1xuICAgICAgc2t5VGludCA9IDB4ZmZkNWE2O1xuICAgIH0gZWxzZSBpZiAoY2ZnLndlYXRoZXIgPT09ICd3aW5kc3Rvcm0nKSB7XG4gICAgICBvdmVybGF5Q29sb3IgPSAweDM1NTE1ZTtcbiAgICAgIG92ZXJsYXlBbHBoYSA9IDAuMTI7XG4gICAgICBza3lUaW50ID0gMHhjNWQ4ZTA7XG4gICAgfVxuICAgIHRoaXMuc2t5VGlsZS5zZXRUaW50KHNreVRpbnQpO1xuICAgIHRoaXMud2VhdGhlck92ZXJsYXkuc2V0RmlsbFN0eWxlKG92ZXJsYXlDb2xvciwgb3ZlcmxheUFscGhhKTtcblxuICAgIC8vIFJpc2luZyB0aWRlcyB3YXRlciBhbmltYXRpb25cbiAgICBjb25zdCB0YXJnZXRUaWRlQWxwaGEgPSBjZmcudGlkZVJpc2UgPyAwLjU2IDogMC4wO1xuICAgIGNvbnN0IHRhcmdldFRpZGVZID0gY2ZnLnRpZGVSaXNlID8gNTkyICsgTWF0aC5zaW4odGhpcy5ib2F0UGhhc2UgKiAyKSAqIDMgOiA2NjA7XG4gICAgdGhpcy50aWRlUmVjdC5zZXRBbHBoYShQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy50aWRlUmVjdC5hbHBoYSwgdGFyZ2V0VGlkZUFscGhhLCBkdCAqIDMpKTtcbiAgICB0aGlzLnRpZGVSZWN0LnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy50aWRlUmVjdC55LCB0YXJnZXRUaWRlWSwgZHQgKiAzKTtcblxuICAgIC8vIEJhcnJpZXIgJiB6b25lIGxhYmVsc1xuICAgIHRoaXMuYmFycmllclNwcml0ZS5zZXRWaXNpYmxlKHRoaXMuc2ltLmJhcnJpZXJBY3RpdmUpO1xuICAgIHRoaXMuem9uZUxhYmVsTGVmdC5zZXRWaXNpYmxlKHRoaXMuc2ltLmJhcnJpZXJBY3RpdmUgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpO1xuICAgIHRoaXMuem9uZUxhYmVsUmlnaHQuc2V0VmlzaWJsZSh0aGlzLnNpbS5iYXJyaWVyQWN0aXZlICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcblxuICAgIC8vIEJ1c2ggdml0YWxpdHkgJiBmbG9vZGluZ1xuICAgIGZvciAoY29uc3QgYnVzaCBvZiB0aGlzLnNpbS5idXNoZXMpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYnVzaFNwcml0ZXMuZ2V0KGJ1c2guaWQpO1xuICAgICAgaWYgKCFpbWcpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc2NhbGUgPSAwLjQyICsgYnVzaC52aXRhbGl0eSAqIDAuMTY7XG4gICAgICBpbWcuc2V0U2NhbGUoc2NhbGUpO1xuICAgICAgaWYgKGJ1c2guZmxvb2RlZCkge1xuICAgICAgICBpbWcuc2V0VGludCgweDZlOWFhOCk7XG4gICAgICB9IGVsc2UgaWYgKGNmZy53ZWF0aGVyID09PSAndm9sY2FuaWNfYXNoJyAmJiBidXNoLmtpbmQgPT09ICdiZXJyeScpIHtcbiAgICAgICAgaW1nLnNldFRpbnQoMHg4Yzg3ODIpO1xuICAgICAgfSBlbHNlIGlmIChjZmcud2VhdGhlciA9PT0gJ2Ryb3VnaHQnICYmIGJ1c2gua2luZCA9PT0gJ2JlcnJ5Jykge1xuICAgICAgICBpbWcuc2V0VGludCgweGI1YTE3OSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpbWcuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gV2F0ZXJpbmcgaG9sZXMgKGRpbS9jcmFja2VkIGR1cmluZyBoZWF0d2F2ZSlcbiAgICBmb3IgKGNvbnN0IGhvbGUgb2YgdGhpcy5zaW0ud2F0ZXJpbmdIb2xlcykge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5ob2xlU3ByaXRlcy5nZXQoaG9sZS5pZCk7XG4gICAgICBpZiAoIWltZykgY29udGludWU7XG4gICAgICBpZiAoaG9sZS53YXRlckxldmVsIDw9IDAuMSkge1xuICAgICAgICBpbWcuc2V0VGludCgweDhjNzM1Nik7XG4gICAgICAgIGltZy5zZXRBbHBoYSgwLjc1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGltZy5jbGVhclRpbnQoKTtcbiAgICAgICAgaW1nLnNldEFscGhhKDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgZm9vZCBpdGVtcyAoc29mdCBydWJ5IGJlcnJpZXMgdnMuIGhhcmQgYnJvd24gdGhvcm55IHNlZWRzKVxuICAgIHRoaXMuZHJhd0Zvb2RzKHRoaXMuc2ltLmZvb2RzKTtcblxuICAgIC8vIFN5bmMgZmluY2ggc3ByaXRlc1xuICAgIHRoaXMuc3luY0ZpbmNoU3ByaXRlcygpO1xuXG4gICAgLy8gU3luYyBoYXdrXG4gICAgaWYgKHRoaXMuc2ltLmhhd2suYWN0aXZlKSB7XG4gICAgICB0aGlzLmhhd2tTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuaGF3a1Nwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnNpbS5oYXdrLngsIHRoaXMuc2ltLmhhd2sueSk7XG4gICAgICB0aGlzLmhhd2tTcHJpdGUuc2V0RmxpcFgodGhpcy5zaW0uaGF3ay52eCA8IDApO1xuICAgICAgY29uc3Qgd2luZ0JvYiA9IDEgKyBNYXRoLnNpbih0aGlzLnNpbS5oYXdrLmZsYXBQaGFzZSkgKiAwLjA4O1xuICAgICAgdGhpcy5oYXdrU3ByaXRlLnNldFNjYWxlKDAuNDIsIDAuNDIgKiB3aW5nQm9iKTtcbiAgICAgIHRoaXMuaGF3a1NoYWRvdy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5oYXdrU2hhZG93LnNldFBvc2l0aW9uKHRoaXMuc2ltLmhhd2sueCwgR1JPVU5EX0JBU0VfWSArIDgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhd2tTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmhhd2tTaGFkb3cuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gV2VhdGhlciBwYXJ0aWNsZXNcbiAgICB0aGlzLnVwZGF0ZVdlYXRoZXJQYXJ0aWNsZXMoZHQsIGNmZy53ZWF0aGVyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Zvb2RzKGZvb2RzOiBGb29kSXRlbVtdKTogdm9pZCB7XG4gICAgdGhpcy5mb29kR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBmb29kIG9mIGZvb2RzKSB7XG4gICAgICBpZiAoZm9vZC5lYXRlbikgY29udGludWU7XG4gICAgICBpZiAoZm9vZC5raW5kID09PSAnYmVycnknKSB7XG4gICAgICAgIC8vIFNvZnQgcGx1bXAgcnVieSBiZXJyeSB3aXRoIHBhbGUgaGlnaGxpZ2h0XG4gICAgICAgIHRoaXMuZm9vZEdmeC5maWxsU3R5bGUoMHhjODIzMzMsIDEpO1xuICAgICAgICB0aGlzLmZvb2RHZnguZmlsbENpcmNsZShmb29kLngsIGZvb2QueSwgNC41KTtcbiAgICAgICAgdGhpcy5mb29kR2Z4LmZpbGxTdHlsZSgweGZmOGZhMywgMC44NSk7XG4gICAgICAgIHRoaXMuZm9vZEdmeC5maWxsQ2lyY2xlKGZvb2QueCAtIDEuMywgZm9vZC55IC0gMS4zLCAxLjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gSGFyZCB0aG9ybnkgbnV0L3NlZWQgcG9kXG4gICAgICAgIHRoaXMuZm9vZEdmeC5maWxsU3R5bGUoMHg1YzM4MTgsIDEpO1xuICAgICAgICB0aGlzLmZvb2RHZnguZmlsbENpcmNsZShmb29kLngsIGZvb2QueSwgNS4yKTtcbiAgICAgICAgdGhpcy5mb29kR2Z4LmxpbmVTdHlsZSgxLjQsIDB4MmIxODA4LCAxKTtcbiAgICAgICAgdGhpcy5mb29kR2Z4LnN0cm9rZUNpcmNsZShmb29kLngsIGZvb2QueSwgNS4yKTtcbiAgICAgICAgdGhpcy5mb29kR2Z4LmZpbGxTdHlsZSgweGE4NzY0MywgMC45KTtcbiAgICAgICAgdGhpcy5mb29kR2Z4LmZpbGxDaXJjbGUoZm9vZC54IC0gMS4yLCBmb29kLnkgLSAxLjQsIDEuOCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jRmluY2hTcHJpdGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIHRoaXMuZmVlZGJhY2tHZnguY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLnNpbS5maW5jaGVzKSB7XG4gICAgICBpZiAoIWYuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgYWN0aXZlSWRzLmFkZChmLmlkKTtcblxuICAgICAgbGV0IHNwciA9IHRoaXMuZmluY2hTcHJpdGVzLmdldChmLmlkKTtcbiAgICAgIGNvbnN0IHRleEtleSA9IGYubW9ycGggPT09ICd0aGluJyA/ICdmaW5jaF90aGluJyA6IGYubW9ycGggPT09ICd0aGljaycgPyAnZmluY2hfdGhpY2snIDogJ2ZpbmNoX21lZGl1bSc7XG5cbiAgICAgIGlmICghc3ByKSB7XG4gICAgICAgIHNwciA9IHRoaXMuYWRkLmltYWdlKGYueCwgZi55LCB0ZXhLZXkpLnNldE9yaWdpbigwLjUsIDAuODUpLnNldERlcHRoKDEyKTtcbiAgICAgICAgdGhpcy5maW5jaFNwcml0ZXMuc2V0KGYuaWQsIHNwcik7XG4gICAgICB9XG5cbiAgICAgIC8vIEV4cHJlc3NpdmUgaG9wcGluZyAmIGZsdXR0ZXJpbmcgYW5pbWF0aW9uXG4gICAgICBjb25zdCBob3BPZmZzZXQgPVxuICAgICAgICBmLnN0YXRlID09PSAnaG9wcGluZycgfHwgZi5zdGF0ZSA9PT0gJ2ZsZWVpbmcnXG4gICAgICAgICAgPyBNYXRoLmFicyhNYXRoLnNpbihmLmhvcFBoYXNlKSkgKiAoZi5zdGF0ZSA9PT0gJ2ZsZWVpbmcnID8gMTQgOiA3KVxuICAgICAgICAgIDogZi5zdGF0ZSA9PT0gJ2ZseWluZydcbiAgICAgICAgICAgID8gTWF0aC5zaW4oZi5mbGFwUGhhc2UpICogNlxuICAgICAgICAgICAgOiAwO1xuXG4gICAgICBzcHIuc2V0UG9zaXRpb24oZi54LCBmLnkgLSBob3BPZmZzZXQpO1xuICAgICAgc3ByLnNldEZsaXBYKCFmLmZhY2luZ1JpZ2h0KTtcblxuICAgICAgLy8gU3VidGxlIGdyb3VuZCBjb250YWN0IHNoYWRvdyBzbyBmaW5jaGVzIHBvcCBjbGVhbmx5IGFnYWluc3QgbHVzaCBmb2xpYWdlXG4gICAgICB0aGlzLmZlZWRiYWNrR2Z4LmZpbGxTdHlsZSgweDFiMTIwOSwgMC4yOCk7XG4gICAgICB0aGlzLmZlZWRiYWNrR2Z4LmZpbGxFbGxpcHNlKGYueCwgZi55ICsgMiwgMjYsIDgpO1xuXG4gICAgICAvLyBOYXR1cmFsIHNpemUgdmFyaWF0aW9uIHByb3BvcnRpb25hbCB0byBiZWFrIGRlcHRoXG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSAwLjI1NSArICgoZi5iZWFrRGVwdGggLSA2KSAvIDgpICogMC4wNDtcbiAgICAgIGNvbnN0IHNxdWFzaFkgPSBmLnN0YXRlID09PSAnZWF0aW5nJyA/IDAuOTIgOiAxLjA7XG4gICAgICBzcHIuc2V0U2NhbGUoYmFzZVNjYWxlLCBiYXNlU2NhbGUgKiBzcXVhc2hZKTtcbiAgICAgIHNwci5zZXRSb3RhdGlvbihmLnN0YXRlID09PSAnZWF0aW5nJyA/IChmLmZhY2luZ1JpZ2h0ID8gMC4yMiA6IC0wLjIyKSA6IDApO1xuXG4gICAgICAvLyBIaWdobGlnaHQgc2VsZWN0ZWQgZmluY2hcbiAgICAgIGlmICh0aGlzLnNpbS5zZWxlY3RlZEZpbmNoSWQgPT09IGYuaWQpIHtcbiAgICAgICAgdGhpcy5mZWVkYmFja0dmeC5saW5lU3R5bGUoMi41LCAweGZmZjJiMiwgMC45NSk7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tHZnguc3Ryb2tlQ2lyY2xlKGYueCwgZi55IC0gMjIgLSBob3BPZmZzZXQsIDI0KTtcbiAgICAgIH1cblxuICAgICAgLy8gVmlzdWFsIGZvcmFnaW5nIGZlZWRiYWNrIChncmVlbiBzcGFya2xlIG9uIGVhdCwgcmVkIFggd2hlbiB0aGluIGJlYWsgY2FuJ3QgY3JhY2sgaGFyZCBudXQpXG4gICAgICBpZiAoZi5mZWVkYmFja1RpbWVyID4gMCAmJiBmLmxhc3RGZWVkYmFjaykge1xuICAgICAgICBjb25zdCBmeCA9IGYueCArIChmLmZhY2luZ1JpZ2h0ID8gMTYgOiAtMTYpO1xuICAgICAgICBjb25zdCBmeSA9IGYueSAtIDM0IC0gaG9wT2Zmc2V0O1xuICAgICAgICBpZiAoZi5sYXN0RmVlZGJhY2sgPT09ICdlYXQnKSB7XG4gICAgICAgICAgdGhpcy5mZWVkYmFja0dmeC5maWxsU3R5bGUoMHg0N2M5NmIsIGYuZmVlZGJhY2tUaW1lcik7XG4gICAgICAgICAgdGhpcy5mZWVkYmFja0dmeC5maWxsQ2lyY2xlKGZ4LCBmeSwgNC41KTtcbiAgICAgICAgfSBlbHNlIGlmIChmLmxhc3RGZWVkYmFjayA9PT0gJ2NhbnRfY3JhY2snKSB7XG4gICAgICAgICAgdGhpcy5mZWVkYmFja0dmeC5saW5lU3R5bGUoMi4yLCAweGQ5MzgyOSwgZi5mZWVkYmFja1RpbWVyKTtcbiAgICAgICAgICB0aGlzLmZlZWRiYWNrR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIHRoaXMuZmVlZGJhY2tHZngubW92ZVRvKGZ4IC0gNCwgZnkgLSA0KTtcbiAgICAgICAgICB0aGlzLmZlZWRiYWNrR2Z4LmxpbmVUbyhmeCArIDQsIGZ5ICsgNCk7XG4gICAgICAgICAgdGhpcy5mZWVkYmFja0dmeC5tb3ZlVG8oZnggKyA0LCBmeSAtIDQpO1xuICAgICAgICAgIHRoaXMuZmVlZGJhY2tHZngubGluZVRvKGZ4IC0gNCwgZnkgKyA0KTtcbiAgICAgICAgICB0aGlzLmZlZWRiYWNrR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfSBlbHNlIGlmIChmLmxhc3RGZWVkYmFjayA9PT0gJ2RyaW5rJykge1xuICAgICAgICAgIHRoaXMuZmVlZGJhY2tHZnguZmlsbFN0eWxlKDB4NGNjOWYwLCBmLmZlZWRiYWNrVGltZXIpO1xuICAgICAgICAgIHRoaXMuZmVlZGJhY2tHZnguZmlsbENpcmNsZShmeCwgZnksIDQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2xlYW4gdXAgc3ByaXRlcyBvZiBkZWFkL3JlbW92ZWQgZmluY2hlc1xuICAgIGZvciAoY29uc3QgW2lkLCBzcHJdIG9mIHRoaXMuZmluY2hTcHJpdGVzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICBzcHIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZpbmNoU3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2VhdGhlclBhcnRpY2xlcyhkdDogbnVtYmVyLCB3ZWF0aGVyOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLndlYXRoZXJHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHNob3dSYWluID0gd2VhdGhlciA9PT0gJ2JlcnJ5X2Jvb20nIHx8IHdlYXRoZXIgPT09ICdtb25zb29uJztcbiAgICBjb25zdCBzaG93QXNoID0gd2VhdGhlciA9PT0gJ3ZvbGNhbmljX2FzaCc7XG4gICAgY29uc3Qgc2hvd1dpbmQgPSB3ZWF0aGVyID09PSAnd2luZHN0b3JtJztcbiAgICBjb25zdCBzaG93RHVzdCA9IHdlYXRoZXIgPT09ICdkcm91Z2h0JyB8fCB3ZWF0aGVyID09PSAnaGVhdHdhdmUnO1xuXG4gICAgaWYgKCFzaG93UmFpbiAmJiAhc2hvd0FzaCAmJiAhc2hvd1dpbmQgJiYgIXNob3dEdXN0KSByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy53ZWF0aGVyUGFydGljbGVzKSB7XG4gICAgICBpZiAoc2hvd1JhaW4pIHtcbiAgICAgICAgY29uc3QgaGVhdnkgPSB3ZWF0aGVyID09PSAnbW9uc29vbic7XG4gICAgICAgIHAudnggPSBoZWF2eSA/IC0xNDAgOiAtMzU7XG4gICAgICAgIHAudnkgPSBoZWF2eSA/IDQ4MCA6IDI4MDtcbiAgICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LmxpbmVTdHlsZShoZWF2eSA/IDEuOCA6IDEuMiwgMHhkOWVlZjcsIGhlYXZ5ID8gMC41MiA6IDAuMzIpO1xuICAgICAgICB0aGlzLndlYXRoZXJHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5tb3ZlVG8ocC54LCBwLnkpO1xuICAgICAgICB0aGlzLndlYXRoZXJHZngubGluZVRvKHAueCArIHAudnggKiAwLjAzLCBwLnkgKyBwLnZ5ICogMC4wMyk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9IGVsc2UgaWYgKHNob3dBc2gpIHtcbiAgICAgICAgcC52eCA9IC0yMiArIE1hdGguc2luKHAueSAqIDAuMDMpICogMTg7XG4gICAgICAgIHAudnkgPSA1MjtcbiAgICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxTdHlsZSgweDQ1NDAzZCwgMC41OCk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiAwLjkpO1xuICAgICAgfSBlbHNlIGlmIChzaG93V2luZCkge1xuICAgICAgICBwLnZ4ID0gNDIwO1xuICAgICAgICBwLnZ5ID0gMjU7XG4gICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lU3R5bGUoMS40LCAweGYyZjdmNSwgMC4zNik7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lVG8ocC54IC0gMjgsIHAueSAtIDIpO1xuICAgICAgICB0aGlzLndlYXRoZXJHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfSBlbHNlIGlmIChzaG93RHVzdCkge1xuICAgICAgICBwLnZ4ID0gMzU7XG4gICAgICAgIHAudnkgPSAtMTIgKyBNYXRoLnNpbihwLnggKiAwLjAyKSAqIDEwO1xuICAgICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgICB0aGlzLndlYXRoZXJHZnguZmlsbFN0eWxlKDB4ZThiZTdiLCAwLjM1KTtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqIDAuOCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChwLnkgPiA2ODApIHAueSA9IC0xMDtcbiAgICAgIGlmIChwLnkgPCAtMTUpIHAueSA9IDY3MDtcbiAgICAgIGlmIChwLnggPiBXT1JMRF9XSURUSCArIDIwKSBwLnggPSAtMTA7XG4gICAgICBpZiAocC54IDwgLTIwKSBwLnggPSBXT1JMRF9XSURUSCArIDEwO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNFWixNQUFNLGNBQWM7QUFFcEIsTUFBTSxrQkFBa0M7QUFBQSxJQUM3QztBQUFBLE1BQ0UsUUFBUTtBQUFBLE1BQ1IsU0FBUztBQUFBLE1BQ1QsT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsY0FBYztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsY0FBYztBQUFBLE1BQ2QsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxRQUFRO0FBQUEsTUFDUixTQUFTO0FBQUEsTUFDVCxPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixjQUFjO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixjQUFjO0FBQUEsTUFDZCxXQUFXO0FBQUEsTUFDWCxhQUFhO0FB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
