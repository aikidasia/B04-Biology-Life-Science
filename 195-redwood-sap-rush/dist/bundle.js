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

  // ../tmp/pf-build-phaser-shim-I89naX/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-I89naX/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("forest_bg", "assets/backgrounds/redwood_forest_bg.png");
      this.load.image("trunk_bark", "assets/backgrounds/trunk_bark_tile.png");
      this.load.spritesheet("guard_cells", "assets/sprites/guard_cell_sheet_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("beetle_pest", "assets/sprites/beetle_pest.png");
      this.load.image("aphid_pest", "assets/sprites/aphid_pest.png");
      this.load.image("water_droplet", "assets/sprites/water_droplet.png");
      this.load.image("sugar_drop", "assets/sprites/sugar_drop.png");
      this.load.image("mineral_crystal", "assets/sprites/mineral_crystal.png");
      this.load.image("redwood_canopy", "assets/sprites/redwood_canopy.png");
      this.load.image("redwood_roots", "assets/sprites/redwood_roots.png");
      this.load.audio("forest_bgm", "assets/audio/forest_bgm.mp3");
      this.load.audio("guard_open", "assets/audio/guard_open.wav");
      this.load.audio("guard_close", "assets/audio/guard_close.wav");
      this.load.audio("sugar_chime", "assets/audio/sugar_chime.wav");
      this.load.audio("pest_squish", "assets/audio/pest_squish.wav");
      this.load.audio("bubble_warn", "assets/audio/bubble_warn.wav");
      this.load.audio("embolism_pop", "assets/audio/embolism_pop.wav");
      this.load.audio("pulse_whoosh", "assets/audio/pulse_whoosh.wav");
      this.load.audio("mineral_pickup", "assets/audio/mineral_pickup.wav");
      this.load.audio("season_shift", "assets/audio/season_shift.wav");
    }
    create() {
      const startNext = () => {
        this.scene.start("GameScene");
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startNext);
      } else {
        startNext();
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var BotanicalAudio = class {
    scene;
    bgm = null;
    unlocked = false;
    muted = false;
    lastWarnTime = 0;
    lastWhooshTime = 0;
    chimeStep = 0;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          try {
            this.bgm.play();
          } catch {
          }
        }
        return;
      }
      this.unlocked = true;
      try {
        const ctx = this.scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
      } catch {
      }
      if (this.scene.cache.audio.exists("forest_bgm")) {
        try {
          this.bgm = this.scene.sound.add("forest_bgm", {
            loop: true,
            volume: this.muted ? 0 : 0.34
          });
          if (!this.muted) {
            this.bgm.play();
          }
        } catch {
        }
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgm) {
        try {
          if (this.muted) {
            this.bgm.pause();
          } else {
            if (this.bgm.isPaused) {
              this.bgm.resume();
            } else {
              this.bgm.play();
            }
          }
        } catch {
        }
      }
      return this.muted;
    }
    play(key, volume = 0.5) {
      if (this.muted || !this.unlocked) return;
      if (!this.scene.cache.audio.exists(key)) return;
      const now = this.scene.time.now;
      if (key === "bubble_warn") {
        if (now - this.lastWarnTime < 750) return;
        this.lastWarnTime = now;
      }
      if (key === "pulse_whoosh") {
        if (now - this.lastWhooshTime < 900) return;
        this.lastWhooshTime = now;
      }
      let rate = 1;
      if (key === "sugar_chime") {
        const ratios = [1, 1.06, 1.12, 1.2, 0.94];
        rate = ratios[this.chimeStep % ratios.length];
        this.chimeStep++;
      } else if (key === "pest_squish") {
        rate = 0.92 + Math.random() * 0.18;
      }
      try {
        this.scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    destroy() {
      try {
        if (this.bgm) {
          this.bgm.stop();
          this.bgm.destroy();
          this.bgm = null;
        }
      } catch {
      }
    }
  };

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var HIGH_SCORE_KEY = "redwood_sap_rush_highscore_v1";
  async function loadHighScore() {
    try {
      if (window.pillowfort?.storage?.get) {
        const val = await Promise.race([
          window.pillowfort.storage.get(HIGH_SCORE_KEY, 0),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        if (typeof val === "number" && Number.isFinite(val) && val >= 0) {
          return Math.floor(val);
        }
      }
    } catch {
    }
    try {
      const local = window.localStorage?.getItem(HIGH_SCORE_KEY);
      if (local) {
        const parsed = parseInt(local, 10);
        if (Number.isFinite(parsed) && parsed >= 0) return parsed;
      }
    } catch {
    }
    return memoryFallback.get(HIGH_SCORE_KEY) ?? 0;
  }
  async function saveHighScore(score) {
    const cleanScore = Math.max(0, Math.floor(score));
    memoryFallback.set(HIGH_SCORE_KEY, cleanScore);
    try {
      if (window.pillowfort?.storage?.set) {
        await window.pillowfort.storage.set(HIGH_SCORE_KEY, cleanScore);
        return;
      }
    } catch {
    }
    try {
      window.localStorage?.setItem(HIGH_SCORE_KEY, String(cleanScore));
    } catch {
    }
  }

  // src/simulation.ts
  var SEASONS = {
    spring: {
      id: "spring",
      name: "Spring Thaw",
      subtitle: "Mineral Flushes & Rising Sap",
      baseSun: 66,
      baseHeat: 38,
      soilRegen: 3.8,
      pestInterval: 9.5,
      mineralInterval: 4.5,
      tintHex: 14284242,
      badgeColor: "#3f8f54"
    },
    summer: {
      id: "summer",
      name: "Summer Heatwave",
      subtitle: "Close Stomata in Scorching Heat",
      baseSun: 90,
      baseHeat: 62,
      soilRegen: 1.7,
      pestInterval: 6.2,
      mineralInterval: 9,
      tintHex: 16770229,
      badgeColor: "#c96228"
    },
    autumn: {
      id: "autumn",
      name: "Autumn Frost",
      subtitle: "Thick Sap & Final Push to 100m",
      baseSun: 54,
      baseHeat: 32,
      soilRegen: 2.3,
      pestInterval: 5.5,
      mineralInterval: 6.8,
      tintHex: 14670072,
      badgeColor: "#6f599e"
    }
  };
  var VascularSimulation = class {
    state;
    nextId = 1;
    waterSpawnAccum = 0;
    sugarSpawnAccum = 0;
    pestSpawnTimer = 4.5;
    mineralSpawnTimer = 2;
    embolismBuildTimer = 0;
    pulseCooldown = 0;
    weatherCooldown = 6;
    endlessMode = false;
    constructor(highScore = 0) {
      this.state = this.createInitialState(highScore);
      this.seedAmbientDroplets();
    }
    createInitialState(highScore) {
      return {
        screen: "title",
        time: 0,
        score: 0,
        highScore,
        heightMeters: 12,
        targetMeters: 100,
        stomataOpen: true,
        hydration: 82,
        soilMoisture: 78,
        tension: 30,
        sugarReserve: 45,
        sunlight: 66,
        heat: 38,
        xylemFlow: 0.65,
        phloemFlow: 0.55,
        season: "spring",
        seasonTimer: 0,
        weatherEvent: "calm",
        weatherTimer: 0,
        weatherBanner: "",
        strainWarning: 0,
        rootLevel: 1,
        sugarsDelivered: 0,
        pestsBlocked: 0,
        mineralsAbsorbed: 0,
        embolismsCleared: 0,
        lives: 3,
        droplets: [],
        embolisms: [],
        pests: [],
        minerals: [],
        pulses: []
      };
    }
    seedAmbientDroplets() {
      this.state.droplets = [];
      for (let i = 0; i < 8; i++) {
        this.state.droplets.push({
          id: this.nextId++,
          kind: "water",
          yNorm: i / 8,
          lane: (i % 3 - 1) * 0.45,
          speed: 0.24,
          size: 0.9 + i % 2 * 0.15
        });
      }
      for (let i = 0; i < 6; i++) {
        this.state.droplets.push({
          id: this.nextId++,
          kind: "sugar",
          yNorm: (i + 0.4) / 6,
          lane: (i % 3 - 1) * 0.42,
          speed: 0.2,
          size: 0.92 + i % 2 * 0.14
        });
      }
    }
    startNewRun(highScore) {
      const hs = highScore !== void 0 ? Math.max(highScore, this.state.highScore) : this.state.highScore;
      this.state = this.createInitialState(hs);
      this.state.screen = "playing";
      this.endlessMode = false;
      this.waterSpawnAccum = 0;
      this.sugarSpawnAccum = 0;
      this.pestSpawnTimer = 5;
      this.mineralSpawnTimer = 2.2;
      this.embolismBuildTimer = 0;
      this.pulseCooldown = 0;
      this.weatherCooldown = 6.5;
      this.seedAmbientDroplets();
      this.spawnSoilMineral();
    }
    continueEndless() {
      this.endlessMode = true;
      this.state.screen = "playing";
      this.state.targetMeters = Math.ceil(this.state.heightMeters / 50) * 50 + 50;
    }
    toggleStomata() {
      if (this.state.screen !== "playing") return [];
      this.state.stomataOpen = !this.state.stomataOpen;
      const events = [
        { type: "guard_toggle", value: this.state.stomataOpen ? 1 : 0 }
      ];
      if (this.state.stomataOpen && this.state.soilMoisture > 20 && this.state.embolisms.length < 3) {
        this.spawnPulse("sapphire", 0.85);
        events.push({ type: "pulse_wave", yNorm: 0 });
      }
      return events;
    }
    tapMineral(mineralId) {
      if (this.state.screen !== "playing") return [];
      const idx = this.state.minerals.findIndex((m2) => m2.id === mineralId);
      if (idx === -1) return [];
      const m = this.state.minerals[idx];
      this.state.minerals.splice(idx, 1);
      this.state.soilMoisture = Math.min(100, this.state.soilMoisture + 14);
      this.state.mineralsAbsorbed += 1;
      this.state.score += 75;
      this.state.tension = Math.max(10, this.state.tension - 8);
      for (let i = 0; i < 2; i++) {
        this.state.droplets.push({
          id: this.nextId++,
          kind: "mineral_water",
          yNorm: 0.02 + i * 0.04,
          lane: i === 0 ? -0.35 : 0.35,
          speed: 0.36,
          size: 1.15
        });
      }
      this.spawnPulse("teal", 1);
      return [
        {
          type: "mineral_absorbed",
          xNorm: m.xNorm,
          yNorm: m.yNorm,
          label: "+14% Soil & Mineral Boost!",
          value: 75
        }
      ];
    }
    tapNearestMineral() {
      if (this.state.minerals.length === 0) return [];
      return this.tapMineral(this.state.minerals[0].id);
    }
    tapPest(pestId) {
      if (this.state.screen !== "playing") return [];
      const idx = this.state.pests.findIndex((p) => p.id === pestId);
      if (idx === -1) return [];
      const pest = this.state.pests[idx];
      pest.hp -= 1;
      if (pest.hp <= 0) {
        this.state.pests.splice(idx, 1);
        this.state.pestsBlocked += 1;
        const pts = pest.kind === "beetle" ? 120 : 80;
        this.state.score += pts;
        return [
          {
            type: "pest_blocked",
            yNorm: pest.yNorm,
            label: pest.kind === "beetle" ? "Beetle Blocked! +120" : "Aphid Swatted! +80",
            value: pts
          }
        ];
      } else {
        pest.distance = Math.min(1, pest.distance + 0.25);
        return [
          {
            type: "pest_hit",
            yNorm: pest.yNorm,
            label: "Crack!"
          }
        ];
      }
    }
    tapNearestPest() {
      if (this.state.pests.length === 0) return [];
      let best = this.state.pests[0];
      for (const p of this.state.pests) {
        if (p.distance < best.distance) best = p;
      }
      return this.tapPest(best.id);
    }
    tapEmbolism(bubbleId) {
      if (this.state.screen !== "playing") return [];
      const idx = this.state.embolisms.findIndex((b2) => b2.id === bubbleId);
      if (idx === -1) return [];
      const b = this.state.embolisms[idx];
      const reduction = this.state.stomataOpen ? 0.42 : 0.72;
      b.severity -= reduction;
      if (b.severity <= 0.08) {
        this.state.embolisms.splice(idx, 1);
        this.state.embolismsCleared += 1;
        this.state.score += 100;
        this.spawnPulse("sapphire", 0.9);
        return [
          {
            type: "embolism_cleared",
            yNorm: b.yNorm,
            label: "Air Bubble Flushed! +100",
            value: 100
          }
        ];
      }
      return [{ type: "bubble_warn", yNorm: b.yNorm, label: "Dissolving..." }];
    }
    tapNearestEmbolism() {
      if (this.state.embolisms.length === 0) return [];
      return this.tapEmbolism(this.state.embolisms[0].id);
    }
    spawnPulse(color, strength) {
      this.state.pulses.push({
        id: this.nextId++,
        yNorm: color === "gold" ? 1 : 0,
        color,
        strength
      });
    }
    spawnSoilMineral() {
      if (this.state.minerals.length >= 3) return;
      this.state.minerals.push({
        id: this.nextId++,
        xNorm: Math.random() * 1.6 - 0.8,
        yNorm: 0.2 + Math.random() * 0.6,
        ttl: 9.5,
        maxTtl: 9.5,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }
    spawnPest() {
      if (this.state.pests.length >= 3) return;
      const isBeetle = this.state.season === "spring" ? Math.random() < 0.35 : Math.random() < 0.55;
      this.state.pests.push({
        id: this.nextId++,
        kind: isBeetle ? "beetle" : "aphid",
        yNorm: 0.22 + Math.random() * 0.56,
        distance: 1,
        hp: isBeetle ? 2 : 1,
        maxHp: isBeetle ? 2 : 1,
        chewTimer: 0,
        wobblePhase: Math.random() * Math.PI * 2
      });
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      const events = [];
      const s = this.state;
      s.time += clampedDt;
      if (s.screen !== "playing") {
        this.stepAmbient(clampedDt);
        return events;
      }
      const targetSeason = s.heightMeters < 35 ? "spring" : s.heightMeters < 70 ? "summer" : "autumn";
      if (targetSeason !== s.season) {
        s.season = targetSeason;
        s.seasonTimer = 0;
        s.weatherEvent = "calm";
        s.weatherTimer = 0;
        s.weatherBanner = `${SEASONS[targetSeason].name}: ${SEASONS[targetSeason].subtitle}`;
        this.weatherCooldown = 4;
        events.push({ type: "season_change", label: SEASONS[targetSeason].name });
      }
      s.seasonTimer += clampedDt;
      const cfg = SEASONS[s.season];
      if (s.weatherTimer > 0) {
        s.weatherTimer -= clampedDt;
        if (s.weatherTimer <= 0) {
          s.weatherEvent = "calm";
          s.weatherBanner = "";
          this.weatherCooldown = s.season === "summer" ? 6.5 : 7.5;
        }
      } else {
        this.weatherCooldown -= clampedDt;
        if (this.weatherCooldown <= 0) {
          if (s.season === "spring") {
            s.weatherEvent = "mineral_flush";
            s.weatherTimer = 8.5;
            s.weatherBanner = "Spring Mineral Flush \u2014 Tap Crystals & Open Stomata!";
            this.spawnSoilMineral();
            this.spawnSoilMineral();
          } else if (s.season === "summer") {
            s.weatherEvent = "heatwave";
            s.weatherTimer = 7.5;
            s.weatherBanner = "Afternoon Heatwave! Close Guard Cells to Prevent Embolisms";
          } else {
            if (Math.random() < 0.65) {
              s.weatherEvent = "frost";
              s.weatherTimer = 7.5;
              s.weatherBanner = "Autumn Frost Chill \u2014 Sap Thickens! Feed Roots Sugar";
            } else {
              s.weatherEvent = "heatwave";
              s.weatherTimer = 6;
              s.weatherBanner = "Dry Autumn Wind \u2014 Watch Xylem Tension!";
            }
          }
          events.push({ type: "weather_alert", label: s.weatherBanner });
        }
      }
      const sunWave = Math.sin(s.time * 0.45) * 8;
      let targetSun = cfg.baseSun + sunWave;
      let targetHeat = cfg.baseHeat + Math.sin(s.time * 0.35 + 1) * 6;
      if (s.weatherEvent === "heatwave") {
        targetSun = Math.min(100, targetSun + 16);
        targetHeat = Math.min(100, targetHeat + 36);
      } else if (s.weatherEvent === "frost") {
        targetSun = Math.max(35, targetSun - 14);
        targetHeat = Math.max(12, targetHeat - 22);
      } else if (s.weatherEvent === "mineral_flush") {
        targetSun = Math.min(92, targetSun + 10);
      }
      s.sunlight += (targetSun - s.sunlight) * Math.min(1, clampedDt * 2.2);
      s.heat += (targetHeat - s.heat) * Math.min(1, clampedDt * 2);
      const embolismPenalty = Math.max(0.15, 1 - s.embolisms.length * 0.3);
      const frostViscosity = s.weatherEvent === "frost" ? 0.68 : 1;
      const rootBonus = 1 + (s.rootLevel - 1) * 0.14;
      if (s.stomataOpen) {
        const evapPull = 0.35 + s.heat / 100 * 0.95;
        const soilStress = Math.max(0, (55 - s.soilMoisture) / 55) * 34;
        const heatStress = Math.max(0, (s.heat - 58) / 42) * 44;
        const targetTension = Math.min(100, 28 + evapPull * 28 + soilStress + heatStress + s.embolisms.length * 10);
        s.tension += (targetTension - s.tension) * Math.min(1, clampedDt * 1.45);
        const soilSupply = Math.min(1, s.soilMoisture / 28);
        s.xylemFlow = Math.min(1, (0.35 + s.tension / 100 * 0.65) * soilSupply * embolismPenalty * frostViscosity);
        const soilDrain = (2.8 + s.heat / 100 * 4.8) * clampedDt;
        const soilRefill = cfg.soilRegen * rootBonus * (s.weatherEvent === "mineral_flush" ? 1.8 : 1) * clampedDt;
        s.soilMoisture = Math.max(0, Math.min(100, s.soilMoisture - soilDrain + soilRefill));
        const evapLoss = (2.1 + s.heat / 100 * 5.4) * clampedDt;
        const waterDelivery = s.xylemFlow * 8.6 * clampedDt;
        s.hydration = Math.max(0, Math.min(100, s.hydration + waterDelivery - evapLoss));
      } else {
        s.tension = Math.max(8, s.tension - 24 * clampedDt);
        s.xylemFlow = Math.max(0.04, s.xylemFlow - 1.6 * clampedDt);
        const soilRefill = cfg.soilRegen * 1.55 * rootBonus * clampedDt;
        s.soilMoisture = Math.min(100, s.soilMoisture + soilRefill);
        const cuticularLoss = (0.65 + s.heat / 100 * 0.8) * clampedDt;
        s.hydration = Math.max(0, s.hydration - cuticularLoss);
      }
      if (s.tension > 74) {
        s.strainWarning = Math.min(1, (s.tension - 74) / 22);
        if (s.strainWarning > 0.35 && Math.random() < clampedDt * 2.2) {
          events.push({ type: "bubble_warn" });
        }
        if (s.tension > 87 && s.embolisms.length < 3) {
          this.embolismBuildTimer += clampedDt * ((s.tension - 84) / 10);
          if (this.embolismBuildTimer >= 1.85) {
            this.embolismBuildTimer = 0;
            const yNorm = 0.25 + Math.random() * 0.52;
            s.embolisms.push({
              id: this.nextId++,
              yNorm,
              severity: 0.85,
              phase: Math.random() * Math.PI * 2
            });
            events.push({
              type: "embolism_formed",
              yNorm,
              label: "Embolism! Close Stomata & Tap Bubble"
            });
          }
        }
      } else {
        s.strainWarning = Math.max(0, s.strainWarning - clampedDt * 2.5);
        this.embolismBuildTimer = Math.max(0, this.embolismBuildTimer - clampedDt * 1.5);
      }
      for (let i = s.embolisms.length - 1; i >= 0; i--) {
        const b = s.embolisms[i];
        b.phase += clampedDt * 4.5;
        if (!s.stomataOpen && s.tension < 48) {
          b.severity -= clampedDt * 0.22;
          if (b.severity <= 0.08) {
            s.embolisms.splice(i, 1);
            s.embolismsCleared += 1;
            s.score += 60;
            events.push({ type: "embolism_cleared", yNorm: b.yNorm, label: "Bubble Dissolved!" });
          }
        }
      }
      const latchedPests = s.pests.filter((p) => p.distance <= 0.05);
      const phloemBlock = Math.max(0.15, 1 - latchedPests.length * 0.42);
      const canPhotosynthesize = s.stomataOpen && s.hydration > 20;
      if (canPhotosynthesize) {
        const sugarRate = s.sunlight / 100 * (0.45 + s.xylemFlow * 0.75) * 11;
        s.sugarReserve = Math.min(100, s.sugarReserve + sugarRate * clampedDt);
      } else {
        s.sugarReserve = Math.max(0, s.sugarReserve - 2.2 * clampedDt);
      }
      s.phloemFlow = Math.min(1, (0.25 + s.sugarReserve / 100 * 0.75) * phloemBlock * frostViscosity);
      this.pulseCooldown -= clampedDt;
      if (s.stomataOpen && s.xylemFlow > 0.62 && this.pulseCooldown <= 0) {
        this.pulseCooldown = 2.4;
        this.spawnPulse("sapphire", s.xylemFlow);
        events.push({ type: "pulse_wave", yNorm: 0 });
      }
      for (let i = s.pulses.length - 1; i >= 0; i--) {
        const p = s.pulses[i];
        const dir = p.color === "gold" ? -1 : 1;
        p.yNorm += dir * clampedDt * 0.68;
        if (p.yNorm > 1.08 || p.yNorm < -0.08) {
          s.pulses.splice(i, 1);
        }
      }
      this.waterSpawnAccum += clampedDt * (0.6 + s.xylemFlow * 3.4);
      if (this.waterSpawnAccum >= 1 && s.droplets.length < 36) {
        this.waterSpawnAccum = 0;
        s.droplets.push({
          id: this.nextId++,
          kind: "water",
          yNorm: 0,
          lane: Math.random() * 1.4 - 0.7,
          speed: 0.24 + s.xylemFlow * 0.22,
          size: 0.82 + Math.random() * 0.25
        });
      }
      if (s.sugarReserve > 18) {
        this.sugarSpawnAccum += clampedDt * (0.38 + s.phloemFlow * 1.65);
        if (this.sugarSpawnAccum >= 1 && s.droplets.length < 36) {
          this.sugarSpawnAccum = 0;
          s.sugarReserve = Math.max(0, s.sugarReserve - 6.5);
          s.droplets.push({
            id: this.nextId++,
            kind: "sugar",
            yNorm: 1,
            lane: Math.random() * 1.3 - 0.65,
            speed: 0.2 + s.phloemFlow * 0.2,
            size: 0.88 + Math.random() * 0.22
          });
        }
      }
      for (let i = s.droplets.length - 1; i >= 0; i--) {
        const d = s.droplets[i];
        if (d.kind === "water" || d.kind === "mineral_water") {
          const move = (0.05 + s.xylemFlow * 0.44) * (d.kind === "mineral_water" ? 1.25 : 1);
          d.yNorm += move * clampedDt;
          if (d.yNorm >= 1) {
            if (d.kind === "mineral_water") {
              s.hydration = Math.min(100, s.hydration + 5.5);
              s.sugarReserve = Math.min(100, s.sugarReserve + 12);
              s.heightMeters += 0.9;
              s.score += 50;
            }
            s.droplets.splice(i, 1);
          }
        } else {
          const move = 0.07 + s.phloemFlow * 0.36;
          d.yNorm -= move * clampedDt;
          let siphoned = false;
          for (const p of latchedPests) {
            if (Math.abs(p.yNorm - d.yNorm) < 0.055) {
              siphoned = true;
              events.push({ type: "pest_siphon", yNorm: d.yNorm });
              break;
            }
          }
          if (siphoned) {
            s.droplets.splice(i, 1);
            continue;
          }
          if (d.yNorm <= 0) {
            s.droplets.splice(i, 1);
            s.sugarsDelivered += 1;
            s.soilMoisture = Math.min(100, s.soilMoisture + 4.5);
            const heightGain = 1.65;
            s.heightMeters += heightGain;
            s.score += 45;
            s.rootLevel = Math.min(5, 1 + Math.floor(s.sugarsDelivered / 7));
            this.spawnPulse("gold", 0.75);
            events.push({
              type: "sugar_delivered",
              yNorm: 0,
              label: `+${heightGain.toFixed(1)}m Growth`,
              value: 45
            });
          }
        }
      }
      this.mineralSpawnTimer -= clampedDt * (s.weatherEvent === "mineral_flush" ? 2.2 : 1);
      if (this.mineralSpawnTimer <= 0) {
        this.mineralSpawnTimer = cfg.mineralInterval;
        this.spawnSoilMineral();
      }
      for (let i = s.minerals.length - 1; i >= 0; i--) {
        const m = s.minerals[i];
        m.ttl -= clampedDt;
        m.pulsePhase += clampedDt * 3.8;
        if (m.ttl <= 0) {
          s.minerals.splice(i, 1);
        }
      }
      this.pestSpawnTimer -= clampedDt;
      if (this.pestSpawnTimer <= 0) {
        this.pestSpawnTimer = cfg.pestInterval * (0.85 + Math.random() * 0.35);
        this.spawnPest();
      }
      for (const p of s.pests) {
        p.wobblePhase += clampedDt * 6.5;
        if (p.distance > 0) {
          const approachSpeed = p.kind === "aphid" ? 0.24 : 0.16;
          p.distance = Math.max(0, p.distance - approachSpeed * clampedDt);
        } else {
          p.chewTimer += clampedDt;
        }
      }
      s.lives = s.hydration > 60 ? 3 : s.hydration > 30 ? 2 : s.hydration > 0 ? 1 : 0;
      if (s.score > s.highScore) {
        s.highScore = s.score;
      }
      if (s.hydration <= 0.1) {
        s.hydration = 0;
        s.screen = "gameover";
        events.push({ type: "gameover", label: "Canopy Wilted!" });
      } else if (!this.endlessMode && s.heightMeters >= s.targetMeters) {
        s.heightMeters = s.targetMeters;
        s.score += 500;
        if (s.score > s.highScore) s.highScore = s.score;
        s.screen = "victory";
        events.push({ type: "victory", label: "100m Giant Redwood!" });
      }
      return events;
    }
    stepAmbient(dt) {
      const s = this.state;
      for (const d of s.droplets) {
        if (d.kind === "water" || d.kind === "mineral_water") {
          d.yNorm += 0.18 * dt;
          if (d.yNorm > 1) d.yNorm -= 1;
        } else {
          d.yNorm -= 0.15 * dt;
          if (d.yNorm < 0) d.yNorm += 1;
        }
      }
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser2.default.Scene {
    sim;
    audio;
    layout;
    paused = false;
    isTouchDevice = false;
    // World display objects
    bgImage;
    seasonTintRect;
    soilBgGfx;
    trunkTile;
    pipesGfx;
    rootsImage;
    canopyImage;
    guardGlowGfx;
    guardSprite;
    guardLabel;
    heightTicksContainer;
    heightMarkerGfx;
    fxGfx;
    // Dynamic entity sprite pools keyed by entity ID
    dropletSprites = /* @__PURE__ */ new Map();
    pestSprites = /* @__PURE__ */ new Map();
    mineralSprites = /* @__PURE__ */ new Map();
    floatingTexts = [];
    sparks = [];
    // HUD objects
    hudGfx;
    hudTexts = {};
    stomataBtnZone;
    muteBtnZone;
    weatherBannerBg;
    weatherBannerText;
    // Overlays
    titleContainer;
    endContainer;
    endTitleText;
    endStatsText;
    endContinueBtn;
    // Input state
    prevGamepadButtons = [];
    resizeHandler;
    keySpace;
    keyEnter;
    keyW;
    keyUp;
    keyS;
    keyDown;
    keyE;
    keyRight;
    keyQ;
    keyLeft;
    keyM;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.paused = false;
      this.dropletSprites.clear();
      this.pestSprites.clear();
      this.mineralSprites.clear();
      this.floatingTexts = [];
      this.sparks = [];
      this.prevGamepadButtons = [];
      this.isTouchDevice = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches === true;
    }
    create() {
      this.sim = new VascularSimulation(0);
      this.audio = new BotanicalAudio(this);
      void loadHighScore().then((hs) => {
        if (hs > this.sim.state.highScore) {
          this.sim.state.highScore = hs;
        }
      });
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.bgImage = this.add.image(0, 0, "forest_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.seasonTintRect = this.add.rectangle(0, 0, this.layout.w, this.layout.h, 14284242, 0.08).setOrigin(0, 0).setDepth(1);
      this.soilBgGfx = this.add.graphics().setDepth(2);
      this.rootsImage = this.add.image(0, 0, "redwood_roots").setOrigin(0.5, 0.08).setDepth(4);
      this.trunkTile = this.add.tileSprite(0, 0, 220, 420, "trunk_bark").setOrigin(0.5, 0).setDepth(3);
      this.pipesGfx = this.add.graphics().setDepth(5);
      this.heightTicksContainer = this.add.container(0, 0).setDepth(10);
      this.heightMarkerGfx = this.add.graphics().setDepth(11);
      this.canopyImage = this.add.image(0, 0, "redwood_canopy").setOrigin(0.5, 0.55).setDepth(9);
      this.guardGlowGfx = this.add.graphics().setDepth(10);
      this.guardSprite = this.add.sprite(0, 0, "guard_cells", 0).setOrigin(0.5, 0.5).setDepth(11).setInteractive({ useHandCursor: true });
      this.guardSprite.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.state.screen === "playing") {
          const events = this.sim.toggleStomata();
          this.handleSimEvents(events);
          this.tweens.add({
            targets: this.guardSprite,
            scaleX: this.guardSprite.scaleX * 1.14,
            scaleY: this.guardSprite.scaleY * 1.14,
            duration: 95,
            yoyo: true,
            ease: "Quad.easeOut"
          });
        }
      });
      this.guardLabel = this.add.text(0, 0, "STOMATA OPEN", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#f8f5e6",
        stroke: "#1d2b18",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.fxGfx = this.add.graphics().setDepth(16);
      this.hudGfx = this.add.graphics().setDepth(20);
      this.createHudElements();
      this.weatherBannerBg = this.add.graphics().setDepth(24);
      this.weatherBannerText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#fff8e1",
        stroke: "#2b1d0e",
        strokeThickness: 3,
        align: "center"
      }).setOrigin(0.5, 0.5).setDepth(25);
      this.createTitleOverlay();
      this.createEndOverlay();
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.sim.state.screen === "playing") {
          this.checkWorldTap(pointer.x, pointer.y);
        }
      });
      if (this.input.keyboard) {
        this.keySpace = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyEnter = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ENTER);
        this.keyW = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W);
        this.keyUp = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.UP);
        this.keyS = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S);
        this.keyDown = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.DOWN);
        this.keyE = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.E);
        this.keyRight = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.RIGHT);
        this.keyQ = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.Q);
        this.keyLeft = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.LEFT);
        this.keyM = this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.M);
      }
      this.applyLayout();
      this.resizeHandler = (gameSize) => {
        this.layout = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.audio.destroy();
      });
      this.registerWindowHandle();
    }
    computeLayout(w, h) {
      const isPortrait = h > w * 1.05;
      const isCompact = w < 760;
      const topPad = isCompact ? 68 : 24;
      const bottomPad = isCompact ? 76 : 36;
      const usableH = Math.max(260, h - topPad - bottomPad);
      const canopySpace = Math.min(115, usableH * 0.18);
      const soilSpace = Math.min(110, usableH * 0.17);
      const trunkTop = topPad + canopySpace;
      const trunkBottom = h - bottomPad - soilSpace;
      const trunkH = Math.max(160, trunkBottom - trunkTop);
      const trunkW = isCompact ? Math.min(200, Math.max(138, w * 0.44)) : Math.min(276, Math.max(200, w * 0.24));
      const trunkX = w * 0.5;
      const pipeW = Math.max(28, trunkW * 0.24);
      const xylemX = trunkX - trunkW * 0.21;
      const phloemX = trunkX + trunkW * 0.21;
      const guardSize = isCompact ? Math.min(78, canopySpace * 0.85) : Math.min(92, canopySpace * 0.88);
      const guardX = trunkX;
      const guardY = trunkTop - guardSize * 0.34;
      const soilTop = trunkBottom - 4;
      return {
        w,
        h,
        isPortrait,
        isCompact,
        trunkX,
        trunkW,
        trunkTop,
        trunkBottom,
        trunkH,
        xylemX,
        phloemX,
        pipeW,
        guardX,
        guardY,
        guardSize,
        soilTop
      };
    }
    createHudElements() {
      const mkText = (key, txt, size, color = "#f8f3e3", font = "VarelaRound, sans-serif") => {
        const t = this.add.text(0, 0, txt, {
          fontFamily: font,
          fontSize: `${size}px`,
          color,
          stroke: "#1e160d",
          strokeThickness: 3
        }).setDepth(22);
        this.hudTexts[key] = t;
        return t;
      };
      mkText("heightTitle", "REDWOOD HEIGHT", 12, "#d8c9a8");
      mkText("heightVal", "12.0 / 100 m", 20, "#fff7dc", "Spectral, Georgia, serif");
      mkText("seasonBadge", "Spring Thaw", 14, "#eaffdf");
      mkText("hydrationLbl", "Canopy Hydration", 13, "#bfe8ff");
      mkText("hydrationVal", "82%", 13, "#ffffff");
      mkText("tensionLbl", "Xylem Tension", 13, "#ffd2a6");
      mkText("tensionVal", "30%", 13, "#ffffff");
      mkText("scoreTitle", "STEWARD SCORE", 12, "#d8c9a8");
      mkText("scoreVal", "0", 22, "#ffe58a", "Spectral, Georgia, serif");
      mkText("soilLbl", "Soil Moisture", 13, "#9fe8d2");
      mkText("soilVal", "78%", 13, "#ffffff");
      mkText("sugarLbl", "Sugar Reserves", 13, "#ffe394");
      mkText("sugarVal", "45%", 13, "#ffffff");
      mkText("heatLbl", "Afternoon Heat", 13, "#ffb88c");
      mkText("heatVal", "38\xB0", 13, "#ffffff");
      mkText("stomataBtnTxt", "STOMATA: OPEN", 15, "#ffffff");
      mkText("muteBtnTxt", "SFX ON", 13, "#f3ebd4");
      mkText("hintTxt", "", 13, "#efe6ce");
      mkText("xylemTag", "XYLEM \u25B2", 12, "#a8dcff");
      mkText("phloemTag", "PHLOEM \u25BC", 12, "#ffe18f");
      this.stomataBtnZone = this.add.zone(0, 0, 180, 48).setOrigin(0.5, 0.5).setDepth(23).setInteractive({ useHandCursor: true });
      this.stomataBtnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.sim.state.screen === "playing") {
          this.handleSimEvents(this.sim.toggleStomata());
        }
      });
      this.muteBtnZone = this.add.zone(0, 0, 74, 34).setOrigin(0.5, 0.5).setDepth(23).setInteractive({ useHandCursor: true });
      this.muteBtnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.hudTexts.muteBtnTxt.setText(muted ? "MUTED" : "SFX ON");
      });
    }
    createTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(40);
      const dim = this.add.rectangle(0, 0, 100, 100, 1055249, 0.52).setOrigin(0.5, 0.5);
      const card = this.add.graphics();
      const title = this.add.text(0, -112, "REDWOOD SAP RUSH", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "36px",
        color: "#fff4d4",
        stroke: "#2c190b",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5, 0.5);
      const subtitle = this.add.text(0, -68, "Pump Water 100m Up \xB7 Feed the Growing Roots", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#cde8b5",
        stroke: "#1b2817",
        strokeThickness: 3,
        align: "center"
      }).setOrigin(0.5, 0.5);
      const rules = this.add.text(
        0,
        6,
        "\u2022 Tap Guard Cells (or SPACE) to Open/Close Stomata\n\u2022 Open pulls Sapphire Water up Xylem & makes Golden Sugar\n\u2022 Close during Summer Heatwaves to prevent Embolism Bubbles\n\u2022 Tap Invasive Pests on Phloem & Teal Minerals in Soil",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "14px",
          color: "#f5eed8",
          lineSpacing: 7,
          align: "center"
        }
      ).setOrigin(0.5, 0.5);
      const btnGfx = this.add.graphics();
      const btnText = this.add.text(0, 106, "BEGIN STEWARDSHIP", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        color: "#fff9e6",
        stroke: "#1b3818",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      const btnZone = this.add.zone(0, 106, 250, 56).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      btnZone.on("pointerdown", () => {
        this.startRun();
      });
      this.titleContainer.add([dim, card, title, subtitle, rules, btnGfx, btnText, btnZone]);
      this.titleContainer.setData("dim", dim);
      this.titleContainer.setData("card", card);
      this.titleContainer.setData("title", title);
      this.titleContainer.setData("subtitle", subtitle);
      this.titleContainer.setData("rules", rules);
      this.titleContainer.setData("btnGfx", btnGfx);
      this.titleContainer.setData("btnText", btnText);
      this.titleContainer.setData("btnZone", btnZone);
    }
    createEndOverlay() {
      this.endContainer = this.add.container(0, 0).setDepth(45).setVisible(false);
      const dim = this.add.rectangle(0, 0, 100, 100, 923407, 0.68).setOrigin(0.5, 0.5);
      const card = this.add.graphics();
      this.endTitleText = this.add.text(0, -104, "100m GIANT REDWOOD!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "32px",
        color: "#ffe9a3",
        stroke: "#2a1808",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.endStatsText = this.add.text(0, -10, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#f7f1de",
        lineSpacing: 8,
        align: "center"
      }).setOrigin(0.5, 0.5);
      const retryGfx = this.add.graphics();
      const retryTxt = this.add.text(0, 96, "PLAY AGAIN", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        color: "#ffffff",
        stroke: "#1b3617",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      const retryZone = this.add.zone(0, 96, 210, 52).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      retryZone.on("pointerdown", () => {
        this.startRun();
      });
      this.endContinueBtn = this.add.container(0, 154);
      const contGfx = this.add.graphics();
      contGfx.fillStyle(10119972, 1);
      contGfx.lineStyle(2, 16770206, 0.9);
      contGfx.fillRoundedRect(-105, -22, 210, 44, 12);
      contGfx.strokeRoundedRect(-105, -22, 210, 44, 12);
      const contTxt = this.add.text(0, 0, "ENDLESS STEWARD", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#fff6d6"
      }).setOrigin(0.5, 0.5);
      const contZone = this.add.zone(0, 0, 210, 44).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      contZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.sim.continueEndless();
        this.endContainer.setVisible(false);
      });
      this.endContinueBtn.add([contGfx, contTxt, contZone]);
      this.endContainer.add([
        dim,
        card,
        this.endTitleText,
        this.endStatsText,
        retryGfx,
        retryTxt,
        retryZone,
        this.endContinueBtn
      ]);
      this.endContainer.setData("dim", dim);
      this.endContainer.setData("card", card);
      this.endContainer.setData("retryGfx", retryGfx);
    }
    applyLayout() {
      const L = this.layout;
      const bgScale = Math.max(L.w / 2048, L.h / 1024);
      this.bgImage.setPosition(L.w * 0.5, L.h * 0.5).setScale(bgScale);
      this.seasonTintRect.setSize(L.w, L.h);
      this.soilBgGfx.clear();
      const soilH = Math.max(80, L.h - L.soilTop);
      this.soilBgGfx.fillStyle(3810325, 0.92);
      this.soilBgGfx.fillRect(0, L.soilTop, L.w, soilH);
      this.soilBgGfx.fillStyle(5649951, 0.85);
      this.soilBgGfx.fillRect(0, L.soilTop, L.w, 12);
      this.soilBgGfx.lineStyle(2, 8082994, 0.8);
      this.soilBgGfx.lineBetween(0, L.soilTop, L.w, L.soilTop);
      const rootsW = L.trunkW * 1.65;
      const rootsScale = rootsW / 512;
      this.rootsImage.setPosition(L.trunkX, L.trunkBottom - 8).setScale(rootsScale);
      this.trunkTile.setPosition(L.trunkX, L.trunkTop).setSize(L.trunkW, L.trunkH);
      this.trunkTile.tileScaleX = L.trunkW / 1024;
      this.trunkTile.tileScaleY = L.trunkW / 1024;
      const canopyW = L.trunkW * 1.95;
      const canopyScale = canopyW / 512;
      this.canopyImage.setPosition(L.trunkX, L.trunkTop - 4).setScale(canopyScale);
      const gScale = L.guardSize / 256;
      this.guardSprite.setPosition(L.guardX, L.guardY).setScale(gScale);
      this.guardLabel.setPosition(L.guardX, L.guardY + L.guardSize * 0.58);
      this.heightTicksContainer.removeAll(true);
      const marks = [0, 25, 50, 75, 100];
      for (const m of marks) {
        const y = L.trunkBottom - m / 100 * L.trunkH;
        const tickTxt = this.add.text(L.trunkX - L.trunkW * 0.5 - 6, y, `${m}m`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: L.isCompact ? "11px" : "12px",
          color: "#f5e8c8",
          stroke: "#1e150b",
          strokeThickness: 3
        }).setOrigin(1, 0.5);
        this.heightTicksContainer.add(tickTxt);
      }
      this.hudTexts.xylemTag.setPosition(L.xylemX, L.trunkTop + 38).setOrigin(0.5, 0.5);
      this.hudTexts.phloemTag.setPosition(L.phloemX, L.trunkTop + 38).setOrigin(0.5, 0.5);
      this.layoutTitleOverlay();
      this.layoutEndOverlay();
      this.drawHud();
    }
    layoutTitleOverlay() {
      const L = this.layout;
      this.titleContainer.setPosition(L.w * 0.5, L.h * 0.5);
      const dim = this.titleContainer.getData("dim");
      dim.setSize(L.w, L.h);
      const cardW = Math.min(480, L.w - 32);
      const cardH = L.isCompact ? 340 : 320;
      const card = this.titleContainer.getData("card");
      card.clear();
      card.fillStyle(2299661, 0.92);
      card.lineStyle(3, 14198869, 0.95);
      card.fillRoundedRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 18);
      card.strokeRoundedRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 18);
      const title = this.titleContainer.getData("title");
      title.setFontSize(L.isCompact ? 28 : 36).setPosition(0, -cardH * 0.34);
      const subtitle = this.titleContainer.getData("subtitle");
      subtitle.setFontSize(L.isCompact ? 13 : 15).setPosition(0, -cardH * 0.21);
      const rules = this.titleContainer.getData("rules");
      rules.setFontSize(L.isCompact ? 12.5 : 14).setWordWrapWidth(cardW - 36).setPosition(0, 6);
      const btnY = cardH * 0.33;
      const btnW = Math.min(250, cardW - 44);
      const btnH = 54;
      const btnGfx = this.titleContainer.getData("btnGfx");
      btnGfx.clear();
      btnGfx.fillStyle(3833156, 1);
      btnGfx.lineStyle(2.5, 16770206, 1);
      btnGfx.fillRoundedRect(-btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 14);
      btnGfx.strokeRoundedRect(-btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 14);
      const btnText = this.titleContainer.getData("btnText");
      btnText.setPosition(0, btnY);
      const btnZone = this.titleContainer.getData("btnZone");
      btnZone.setPosition(0, btnY).setSize(btnW, btnH);
    }
    layoutEndOverlay() {
      const L = this.layout;
      this.endContainer.setPosition(L.w * 0.5, L.h * 0.5);
      const dim = this.endContainer.getData("dim");
      dim.setSize(L.w, L.h);
      const cardW = Math.min(430, L.w - 32);
      const cardH = 370;
      const card = this.endContainer.getData("card");
      card.clear();
      card.fillStyle(2299661, 0.94);
      card.lineStyle(3, 14198869, 0.95);
      card.fillRoundedRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 18);
      card.strokeRoundedRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 18);
      const retryGfx = this.endContainer.getData("retryGfx");
      retryGfx.clear();
      retryGfx.fillStyle(3833156, 1);
      retryGfx.lineStyle(2, 16770206, 1);
      retryGfx.fillRoundedRect(-105, 70, 210, 52, 13);
      retryGfx.strokeRoundedRect(-105, 70, 210, 52, 13);
    }
    startRun() {
      this.audio.unlockAndStartBgm();
      this.clearDynamicSprites();
      this.sim.startNewRun();
      this.titleContainer.setVisible(false);
      this.endContainer.setVisible(false);
      this.audio.play("guard_open", 0.45);
      this.audio.play("season_shift", 0.35);
      this.spawnFloatingText(this.layout.trunkX, this.layout.trunkTop + 60, "Pump Water to 100m!", "#d9ffcb");
    }
    clearDynamicSprites() {
      for (const s of this.dropletSprites.values()) s.destroy();
      this.dropletSprites.clear();
      for (const s of this.pestSprites.values()) s.destroy();
      this.pestSprites.clear();
      for (const s of this.mineralSprites.values()) s.destroy();
      this.mineralSprites.clear();
      for (const f of this.floatingTexts) f.text.destroy();
      this.floatingTexts = [];
      this.sparks = [];
    }
    checkWorldTap(px, py) {
      const L = this.layout;
      for (const b of this.sim.state.embolisms) {
        const bx = L.xylemX;
        const by = L.trunkBottom - b.yNorm * L.trunkH;
        if (import_phaser2.default.Math.Distance.Between(px, py, bx, by) < 38) {
          this.handleSimEvents(this.sim.tapEmbolism(b.id));
          return;
        }
      }
    }
    handleSimEvents(events) {
      const L = this.layout;
      for (const ev of events) {
        switch (ev.type) {
          case "guard_toggle":
            this.audio.play(ev.value ? "guard_open" : "guard_close", 0.5);
            this.spawnSparks(
              L.guardX,
              L.guardY,
              ev.value ? 7656703 : 13034122,
              8
            );
            break;
          case "pulse_wave":
            this.audio.play("pulse_whoosh", 0.35);
            break;
          case "sugar_delivered":
            this.audio.play("sugar_chime", 0.52);
            this.spawnSparks(L.phloemX, L.trunkBottom, 16765788, 10);
            if (ev.label) {
              this.spawnFloatingText(L.phloemX, L.trunkBottom - 16, ev.label, "#ffe785");
            }
            break;
          case "mineral_absorbed": {
            this.audio.play("mineral_pickup", 0.55);
            const mx = L.trunkX + (ev.xNorm ?? 0) * L.trunkW * 0.72;
            const my = L.soilTop + 18 + (ev.yNorm ?? 0.4) * Math.min(72, L.h - L.soilTop - 36);
            this.spawnSparks(mx, my, 5436104, 12);
            this.spawnFloatingText(mx, my - 12, ev.label ?? "+Mineral!", "#7dffe0");
            break;
          }
          case "pest_blocked": {
            this.audio.play("pest_squish", 0.58);
            const py = L.trunkBottom - (ev.yNorm ?? 0.5) * L.trunkH;
            this.spawnSparks(L.phloemX + 26, py, 16757575, 12);
            this.spawnFloatingText(L.phloemX + 34, py - 14, ev.label ?? "Blocked!", "#ffd87a");
            break;
          }
          case "pest_hit": {
            this.audio.play("pest_squish", 0.38);
            const py = L.trunkBottom - (ev.yNorm ?? 0.5) * L.trunkH;
            this.spawnSparks(L.phloemX + 32, py, 16769187, 6);
            this.spawnFloatingText(L.phloemX + 32, py - 10, "Crack!", "#fff2c2");
            break;
          }
          case "bubble_warn":
            this.audio.play("bubble_warn", 0.32);
            break;
          case "embolism_formed": {
            this.audio.play("embolism_pop", 0.6);
            const by = L.trunkBottom - (ev.yNorm ?? 0.5) * L.trunkH;
            this.spawnSparks(L.xylemX, by, 16747109, 10);
            this.spawnFloatingText(L.xylemX, by - 16, "Air Bubble!", "#ffad85");
            break;
          }
          case "embolism_cleared": {
            this.audio.play("guard_open", 0.5);
            const by = L.trunkBottom - (ev.yNorm ?? 0.5) * L.trunkH;
            this.spawnSparks(L.xylemX, by, 7261183, 10);
            this.spawnFloatingText(L.xylemX, by - 12, ev.label ?? "Cleared!", "#9ce3ff");
            break;
          }
          case "season_change":
            this.audio.play("season_shift", 0.5);
            this.spawnFloatingText(L.trunkX, L.trunkTop + 50, ev.label ?? "New Season", "#fff4bd");
            break;
          case "gameover":
          case "victory":
            void saveHighScore(this.sim.state.highScore);
            this.showEndOverlay(ev.type === "victory");
            break;
          default:
            break;
        }
      }
    }
    showEndOverlay(victory) {
      const s = this.sim.state;
      this.endTitleText.setText(victory ? "100m GIANT REDWOOD!" : "CANOPY WILTED");
      this.endTitleText.setColor(victory ? "#ffe899" : "#ffb096");
      this.endStatsText.setText(
        `Height Reached: ${s.heightMeters.toFixed(1)} m
Score: ${s.score}   \xB7   Best: ${s.highScore}
Sugars Delivered: ${s.sugarsDelivered}
Pests Blocked: ${s.pestsBlocked}   \xB7   Minerals: ${s.mineralsAbsorbed}`
      );
      this.endContinueBtn.setVisible(victory);
      this.endContainer.setVisible(true);
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color,
        stroke: "#1c140b",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(30);
      this.floatingTexts.push({ text: txt, vy: -34, life: 1.15, maxLife: 1.15 });
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 45 + Math.random() * 85;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          radius: 2.5 + Math.random() * 3,
          color,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7
        });
      }
    }
    pollKeyboardAndGamepad() {
      const s = this.sim.state;
      if (this.keyM && import_phaser2.default.Input.Keyboard.JustDown(this.keyM)) {
        const muted = this.audio.toggleMute();
        this.hudTexts.muteBtnTxt.setText(muted ? "MUTED" : "SFX ON");
      }
      if (s.screen === "title" || s.screen === "gameover" || s.screen === "victory") {
        if (this.keySpace && import_phaser2.default.Input.Keyboard.JustDown(this.keySpace) || this.keyEnter && import_phaser2.default.Input.Keyboard.JustDown(this.keyEnter)) {
          this.startRun();
          return;
        }
      } else if (s.screen === "playing") {
        if (this.keySpace && import_phaser2.default.Input.Keyboard.JustDown(this.keySpace) || this.keyW && import_phaser2.default.Input.Keyboard.JustDown(this.keyW) || this.keyUp && import_phaser2.default.Input.Keyboard.JustDown(this.keyUp)) {
          this.audio.unlockAndStartBgm();
          this.handleSimEvents(this.sim.toggleStomata());
        }
        if (this.keyS && import_phaser2.default.Input.Keyboard.JustDown(this.keyS) || this.keyDown && import_phaser2.default.Input.Keyboard.JustDown(this.keyDown)) {
          this.audio.unlockAndStartBgm();
          this.handleSimEvents(this.sim.tapNearestMineral());
        }
        if (this.keyE && import_phaser2.default.Input.Keyboard.JustDown(this.keyE) || this.keyRight && import_phaser2.default.Input.Keyboard.JustDown(this.keyRight)) {
          this.audio.unlockAndStartBgm();
          this.handleSimEvents(this.sim.tapNearestPest());
        }
        if (this.keyQ && import_phaser2.default.Input.Keyboard.JustDown(this.keyQ) || this.keyLeft && import_phaser2.default.Input.Keyboard.JustDown(this.keyLeft)) {
          this.audio.unlockAndStartBgm();
          this.handleSimEvents(this.sim.tapNearestEmbolism());
        }
      }
      const pads = navigator.getGamepads?.();
      const pad = pads?.[0];
      if (pad) {
        const btns = pad.buttons.map((b) => b.pressed);
        const justPressed = (idx) => btns[idx] && !this.prevGamepadButtons[idx];
        if (s.screen !== "playing" && (justPressed(0) || justPressed(9))) {
          this.startRun();
        } else if (s.screen === "playing") {
          if (justPressed(0)) this.handleSimEvents(this.sim.toggleStomata());
          if (justPressed(1)) this.handleSimEvents(this.sim.tapNearestPest());
          if (justPressed(2)) this.handleSimEvents(this.sim.tapNearestMineral());
          if (justPressed(3)) this.handleSimEvents(this.sim.tapNearestEmbolism());
        }
        this.prevGamepadButtons = btns;
      }
    }
    update(_time, delta) {
      this.pollKeyboardAndGamepad();
      if (!this.paused) {
        const dt = Math.min(delta / 1e3, 0.05);
        const events = this.sim.step(dt);
        this.handleSimEvents(events);
        this.updateVisualEffects(dt);
      }
      this.renderWorld();
      this.drawHud();
    }
    updateVisualEffects(dt) {
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const f = this.floatingTexts[i];
        f.life -= dt;
        f.text.y += f.vy * dt;
        f.text.setAlpha(Math.max(0, f.life / f.maxLife));
        if (f.life <= 0) {
          f.text.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life -= dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
        }
      }
    }
    renderWorld() {
      const s = this.sim.state;
      const L = this.layout;
      const seasonCfg = SEASONS[s.season];
      if (s.weatherEvent === "heatwave") {
        this.seasonTintRect.setFillStyle(16739115, 0.16 + Math.sin(s.time * 4) * 0.03);
      } else if (s.weatherEvent === "frost") {
        this.seasonTintRect.setFillStyle(10213119, 0.16);
      } else {
        this.seasonTintRect.setFillStyle(seasonCfg.tintHex, 0.09);
      }
      this.pipesGfx.clear();
      const xLeft = L.xylemX - L.pipeW * 0.5;
      this.pipesGfx.fillStyle(796487, 0.86);
      this.pipesGfx.fillRoundedRect(xLeft, L.trunkTop, L.pipeW, L.trunkH, 10);
      const xylemAlpha = 0.25 + s.xylemFlow * 0.5;
      this.pipesGfx.fillStyle(2658559, xylemAlpha);
      this.pipesGfx.fillRoundedRect(xLeft + 4, L.trunkTop + 4, L.pipeW - 8, L.trunkH - 8, 7);
      this.pipesGfx.lineStyle(2.5, 8377087, 0.78);
      this.pipesGfx.strokeRoundedRect(xLeft, L.trunkTop, L.pipeW, L.trunkH, 10);
      const chevronCount = 6;
      const xFlowOffset = s.time * (0.25 + s.xylemFlow * 0.9) % 1;
      this.pipesGfx.lineStyle(2, 12119039, 0.35 + s.xylemFlow * 0.35);
      for (let i = 0; i < chevronCount; i++) {
        const frac = (i / chevronCount + xFlowOffset) % 1;
        const cy = L.trunkBottom - frac * L.trunkH;
        this.pipesGfx.lineBetween(L.xylemX - 7, cy + 5, L.xylemX, cy - 3);
        this.pipesGfx.lineBetween(L.xylemX, cy - 3, L.xylemX + 7, cy + 5);
      }
      const pLeft = L.phloemX - L.pipeW * 0.5;
      this.pipesGfx.fillStyle(4335112, 0.86);
      this.pipesGfx.fillRoundedRect(pLeft, L.trunkTop, L.pipeW, L.trunkH, 10);
      const phloemAlpha = 0.25 + s.phloemFlow * 0.52;
      this.pipesGfx.fillStyle(16099618, phloemAlpha);
      this.pipesGfx.fillRoundedRect(pLeft + 4, L.trunkTop + 4, L.pipeW - 8, L.trunkH - 8, 7);
      this.pipesGfx.lineStyle(2.5, 16769154, 0.8);
      this.pipesGfx.strokeRoundedRect(pLeft, L.trunkTop, L.pipeW, L.trunkH, 10);
      this.pipesGfx.lineStyle(1.5, 16771235, 0.32);
      for (let i = 1; i < 7; i++) {
        const sy = L.trunkTop + L.trunkH * i / 7;
        this.pipesGfx.lineBetween(pLeft + 5, sy, pLeft + L.pipeW - 5, sy);
      }
      this.heightMarkerGfx.clear();
      const hFrac = Math.min(1, s.heightMeters / 100);
      const markerY = L.trunkBottom - hFrac * L.trunkH;
      const edgeX = L.trunkX - L.trunkW * 0.5;
      this.heightMarkerGfx.fillStyle(8322971, 1);
      this.heightMarkerGfx.fillTriangle(edgeX + 2, markerY, edgeX - 10, markerY - 6, edgeX - 10, markerY + 6);
      this.guardSprite.setFrame(s.stomataOpen ? 0 : 1);
      this.guardLabel.setText(s.stomataOpen ? "STOMATA OPEN" : "STOMATA CLOSED");
      this.guardLabel.setColor(s.stomataOpen ? "#c8ffdc" : "#ffd8a8");
      this.guardGlowGfx.clear();
      const ringR = L.guardSize * 0.56;
      if (s.stomataOpen) {
        const pulse = 0.22 + Math.sin(s.time * 5) * 0.08;
        this.guardGlowGfx.fillStyle(7727359, pulse);
        this.guardGlowGfx.fillCircle(L.guardX, L.guardY, ringR + 6);
        this.guardGlowGfx.lineStyle(2.5, 11073023, 0.85);
        this.guardGlowGfx.strokeCircle(L.guardX, L.guardY, ringR);
        for (let i = 0; i < 4; i++) {
          const phase = (s.time * 0.9 + i * 0.25) % 1;
          const vy = L.guardY - ringR * 0.5 - phase * 34;
          const vx = L.guardX + Math.sin(s.time * 3 + i * 1.9) * 14;
          this.guardGlowGfx.fillStyle(13169919, (1 - phase) * 0.75);
          this.guardGlowGfx.fillCircle(vx, vy, 3.5 * (1 - phase * 0.4));
        }
      } else {
        this.guardGlowGfx.fillStyle(2759952, 0.55);
        this.guardGlowGfx.fillCircle(L.guardX, L.guardY, ringR);
        this.guardGlowGfx.lineStyle(2.5, 15907430, 0.8);
        this.guardGlowGfx.strokeCircle(L.guardX, L.guardY, ringR);
      }
      this.syncDroplets(s.droplets);
      this.syncMinerals(s.minerals);
      this.syncPests(s.pests);
      this.fxGfx.clear();
      for (const p of s.pulses) {
        const py = L.trunkBottom - p.yNorm * L.trunkH;
        const color = p.color === "sapphire" ? 6080767 : p.color === "teal" ? 5439442 : 16766814;
        const cx = p.color === "gold" ? L.phloemX : L.xylemX;
        this.fxGfx.lineStyle(4, color, 0.75 * p.strength);
        this.fxGfx.strokeRoundedRect(cx - L.pipeW * 0.58, py - 10, L.pipeW * 1.16, 20, 9);
        this.fxGfx.fillStyle(color, 0.22 * p.strength);
        this.fxGfx.fillRoundedRect(cx - L.pipeW * 0.5, py - 8, L.pipeW, 16, 7);
      }
      if (s.strainWarning > 0.05) {
        const flicker = 0.45 + 0.55 * Math.abs(Math.sin(s.time * 18));
        this.fxGfx.lineStyle(3, 16739904, s.strainWarning * flicker * 0.9);
        this.fxGfx.strokeRoundedRect(
          L.xylemX - L.pipeW * 0.54,
          L.trunkTop + 2,
          L.pipeW * 1.08,
          L.trunkH - 4,
          10
        );
        for (let i = 0; i < 5; i++) {
          const yOff = (i * 0.19 + s.time * 0.7) % 0.88 + 0.06;
          const cy = L.trunkBottom - yOff * L.trunkH;
          const cx = L.xylemX + Math.sin(s.time * 24 + i * 3) * (L.pipeW * 0.28);
          this.fxGfx.fillStyle(16773329, s.strainWarning * flicker * 0.75);
          this.fxGfx.fillCircle(cx, cy, 3 + s.strainWarning * 3);
        }
      }
      for (const b of s.embolisms) {
        this.drawEmbolismBubble(b);
      }
      for (const sp of this.sparks) {
        const alpha = Math.max(0, sp.life / sp.maxLife);
        this.fxGfx.fillStyle(sp.color, alpha);
        this.fxGfx.fillCircle(sp.x, sp.y, sp.radius * alpha);
      }
    }
    drawEmbolismBubble(b) {
      const L = this.layout;
      const bx = L.xylemX;
      const by = L.trunkBottom - b.yNorm * L.trunkH;
      const r = 12 + b.severity * 11 + Math.sin(b.phase) * 2;
      this.fxGfx.fillStyle(16773088, 0.82);
      this.fxGfx.fillCircle(bx, by, r);
      this.fxGfx.lineStyle(3, 16734774, 0.95);
      this.fxGfx.strokeCircle(bx, by, r);
      this.fxGfx.fillStyle(16777215, 0.9);
      this.fxGfx.fillCircle(bx - r * 0.32, by - r * 0.32, r * 0.24);
    }
    syncDroplets(droplets) {
      const L = this.layout;
      const aliveIds = /* @__PURE__ */ new Set();
      for (const d of droplets) {
        aliveIds.add(d.id);
        let sp = this.dropletSprites.get(d.id);
        if (!sp) {
          const key = d.kind === "sugar" ? "sugar_drop" : "water_droplet";
          sp = this.add.image(0, 0, key).setDepth(8);
          if (d.kind === "mineral_water") {
            sp.setTint(6619098);
          }
          this.dropletSprites.set(d.id, sp);
        }
        const baseX = d.kind === "sugar" ? L.phloemX : L.xylemX;
        const x = baseX + d.lane * (L.pipeW * 0.28);
        const y = L.trunkBottom - d.yNorm * L.trunkH;
        const targetPx = Math.max(16, L.pipeW * 0.52) * d.size;
        sp.setPosition(x, y).setScale(targetPx / 256);
      }
      for (const [id, sp] of this.dropletSprites.entries()) {
        if (!aliveIds.has(id)) {
          sp.destroy();
          this.dropletSprites.delete(id);
        }
      }
    }
    syncMinerals(minerals) {
      const L = this.layout;
      const aliveIds = /* @__PURE__ */ new Set();
      const soilH = Math.min(72, Math.max(36, L.h - L.soilTop - 32));
      for (const m of minerals) {
        aliveIds.add(m.id);
        let sp = this.mineralSprites.get(m.id);
        if (!sp) {
          sp = this.add.image(0, 0, "mineral_crystal").setDepth(13).setInteractive({ useHandCursor: true });
          const mineralId = m.id;
          sp.on("pointerdown", (pointer) => {
            pointer.event.stopPropagation();
            this.audio.unlockAndStartBgm();
            this.handleSimEvents(this.sim.tapMineral(mineralId));
          });
          this.mineralSprites.set(m.id, sp);
        }
        const x = L.trunkX + m.xNorm * Math.min(L.trunkW * 0.72, L.w * 0.36);
        const y = L.soilTop + 18 + m.yNorm * soilH;
        const pulse = 1 + Math.sin(m.pulsePhase) * 0.1;
        const pxSize = L.isCompact ? 42 : 48;
        sp.setPosition(x, y).setScale(pxSize / 256 * pulse);
        sp.setAlpha(Math.min(1, m.ttl * 1.2));
      }
      for (const [id, sp] of this.mineralSprites.entries()) {
        if (!aliveIds.has(id)) {
          sp.destroy();
          this.mineralSprites.delete(id);
        }
      }
    }
    syncPests(pests) {
      const L = this.layout;
      const aliveIds = /* @__PURE__ */ new Set();
      for (const p of pests) {
        aliveIds.add(p.id);
        let sp = this.pestSprites.get(p.id);
        if (!sp) {
          const key = p.kind === "beetle" ? "beetle_pest" : "aphid_pest";
          sp = this.add.image(0, 0, key).setDepth(14).setInteractive({ useHandCursor: true });
          const pestId = p.id;
          sp.on("pointerdown", (pointer) => {
            pointer.event.stopPropagation();
            this.audio.unlockAndStartBgm();
            this.handleSimEvents(this.sim.tapPest(pestId));
          });
          this.pestSprites.set(p.id, sp);
        }
        const latchX = L.phloemX + L.pipeW * 0.55;
        const startX = Math.min(L.w - 34, L.trunkX + L.trunkW * 0.5 + (L.isCompact ? 58 : 115));
        const x = import_phaser2.default.Math.Linear(latchX, startX, p.distance);
        const y = L.trunkBottom - p.yNorm * L.trunkH + Math.sin(p.wobblePhase) * 3;
        const pxW = p.kind === "beetle" ? L.isCompact ? 54 : 64 : L.isCompact ? 46 : 54;
        sp.setPosition(x, y).setScale(pxW / 256);
        if (p.distance <= 0.05) {
          sp.setTint(16760985);
        } else {
          sp.clearTint();
        }
      }
      for (const [id, sp] of this.pestSprites.entries()) {
        if (!aliveIds.has(id)) {
          sp.destroy();
          this.pestSprites.delete(id);
        }
      }
    }
    drawHud() {
      const L = this.layout;
      const s = this.sim.state;
      const t = this.hudTexts;
      const seasonCfg = SEASONS[s.season];
      this.hudGfx.clear();
      if (!L.isCompact) {
        const pad = 18;
        const cardW = Math.min(232, Math.max(185, L.w * 0.21));
        const leftH = 228;
        const rightH = 278;
        this.drawCard(pad, pad, cardW, leftH);
        t.heightTitle.setVisible(true).setPosition(pad + 14, pad + 12).setOrigin(0, 0);
        t.heightVal.setVisible(true).setText(`${s.heightMeters.toFixed(1)} / ${s.targetMeters} m`).setPosition(pad + 14, pad + 28).setOrigin(0, 0);
        this.drawMeter(pad + 14, pad + 58, cardW - 28, 10, s.heightMeters / s.targetMeters, 6809211);
        this.hudGfx.fillStyle(import_phaser2.default.Display.Color.HexStringToColor(seasonCfg.badgeColor).color, 0.92);
        this.hudGfx.fillRoundedRect(pad + 14, pad + 78, cardW - 28, 26, 8);
        t.seasonBadge.setVisible(true).setText(seasonCfg.name).setPosition(pad + cardW * 0.5, pad + 91).setOrigin(0.5, 0.5);
        t.hydrationLbl.setVisible(true).setPosition(pad + 14, pad + 116).setOrigin(0, 0);
        t.hydrationVal.setVisible(true).setText(`${Math.round(s.hydration)}%`).setPosition(pad + cardW - 14, pad + 116).setOrigin(1, 0);
        this.drawMeter(
          pad + 14,
          pad + 136,
          cardW - 28,
          12,
          s.hydration / 100,
          s.hydration < 30 ? 16735821 : 4109311
        );
        t.tensionLbl.setVisible(true).setPosition(pad + 14, pad + 162).setOrigin(0, 0);
        t.tensionVal.setVisible(true).setText(`${Math.round(s.tension)}%`).setPosition(pad + cardW - 14, pad + 162).setOrigin(1, 0);
        const tensionCol = s.tension > 78 ? 16732728 : s.tension > 58 ? 16758605 : 7330047;
        this.drawMeter(pad + 14, pad + 182, cardW - 28, 12, s.tension / 100, tensionCol);
        const dangerX = pad + 14 + (cardW - 28) * 0.78;
        this.hudGfx.lineStyle(2, 16773017, 0.95);
        this.hudGfx.lineBetween(dangerX, pad + 179, dangerX, pad + 197);
        const rx = L.w - pad - cardW;
        this.drawCard(rx, pad, cardW, rightH);
        t.scoreTitle.setVisible(true).setPosition(rx + 14, pad + 12).setOrigin(0, 0);
        t.scoreVal.setVisible(true).setText(`${s.score}`).setPosition(rx + 14, pad + 28).setOrigin(0, 0);
        const muteX = rx + cardW - 44;
        const muteY = pad + 30;
        this.hudGfx.fillStyle(3811867, 0.95);
        this.hudGfx.lineStyle(1.5, 13214563, 0.85);
        this.hudGfx.fillRoundedRect(muteX - 32, muteY - 14, 64, 28, 7);
        this.hudGfx.strokeRoundedRect(muteX - 32, muteY - 14, 64, 28, 7);
        t.muteBtnTxt.setVisible(true).setPosition(muteX, muteY).setOrigin(0.5, 0.5);
        this.muteBtnZone.setPosition(muteX, muteY).setSize(68, 32);
        t.soilLbl.setVisible(true).setPosition(rx + 14, pad + 68).setOrigin(0, 0);
        t.soilVal.setVisible(true).setText(`${Math.round(s.soilMoisture)}%`).setPosition(rx + cardW - 14, pad + 68).setOrigin(1, 0);
        this.drawMeter(rx + 14, pad + 88, cardW - 28, 12, s.soilMoisture / 100, 3986592);
        t.sugarLbl.setVisible(true).setPosition(rx + 14, pad + 114).setOrigin(0, 0);
        t.sugarVal.setVisible(true).setText(`${Math.round(s.sugarReserve)}%`).setPosition(rx + cardW - 14, pad + 114).setOrigin(1, 0);
        this.drawMeter(rx + 14, pad + 134, cardW - 28, 12, s.sugarReserve / 100, 16763450);
        t.heatLbl.setVisible(true).setPosition(rx + 14, pad + 160).setOrigin(0, 0);
        t.heatVal.setVisible(true).setText(`${Math.round(12 + s.heat * 0.3)}\xB0C`).setPosition(rx + cardW - 14, pad + 160).setOrigin(1, 0);
        this.drawMeter(
          rx + 14,
          pad + 180,
          cardW - 28,
          12,
          s.heat / 100,
          s.heat > 72 ? 16731947 : 16755268
        );
        const btnX = rx + cardW * 0.5;
        const btnY = pad + 234;
        const btnW = cardW - 28;
        const btnH = 44;
        this.hudGfx.fillStyle(s.stomataOpen ? 3046730 : 9393699, 1);
        this.hudGfx.lineStyle(2, s.stomataOpen ? 10287038 : 16766353, 0.95);
        this.hudGfx.fillRoundedRect(btnX - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
        this.hudGfx.strokeRoundedRect(btnX - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
        t.stomataBtnTxt.setVisible(true).setText(s.stomataOpen ? "STOMATA: OPEN" : "STOMATA: CLOSED").setPosition(btnX, btnY).setOrigin(0.5, 0.5);
        this.stomataBtnZone.setPosition(btnX, btnY).setSize(btnW, btnH);
        t.hintTxt.setVisible(s.screen === "playing").setText(
          this.isTouchDevice ? "Tap Guard Cells, Pests, Minerals & Bubbles" : "SPACE: Guard Cells \xB7 Click Pests, Minerals & Bubbles"
        ).setPosition(pad, L.h - 14).setOrigin(0, 1);
      } else {
        const topX = 58;
        const topY = 10;
        const topW = L.w - topX - 10;
        const topH = 48;
        this.drawCard(topX, topY, topW, topH);
        t.heightTitle.setVisible(false);
        t.scoreTitle.setVisible(false);
        t.hintTxt.setVisible(false);
        t.heightVal.setVisible(true).setFontSize(16).setText(`${s.heightMeters.toFixed(0)}/${s.targetMeters}m`).setPosition(topX + 10, topY + 14).setOrigin(0, 0.5);
        t.seasonBadge.setVisible(true).setFontSize(12).setText(seasonCfg.name).setPosition(topX + 10, topY + 34).setOrigin(0, 0.5);
        t.scoreVal.setVisible(true).setFontSize(16).setText(`\u2605 ${s.score}`).setPosition(topX + topW - 76, topY + 24).setOrigin(1, 0.5);
        const muteX = topX + topW - 36;
        const muteY = topY + 24;
        this.hudGfx.fillStyle(3811867, 0.95);
        this.hudGfx.lineStyle(1.5, 13214563, 0.85);
        this.hudGfx.fillRoundedRect(muteX - 28, muteY - 14, 56, 28, 7);
        this.hudGfx.strokeRoundedRect(muteX - 28, muteY - 14, 56, 28, 7);
        t.muteBtnTxt.setVisible(true).setFontSize(11).setPosition(muteX, muteY).setOrigin(0.5, 0.5);
        this.muteBtnZone.setPosition(muteX, muteY).setSize(58, 34);
        const sideW = Math.max(76, Math.min(92, (L.w - L.trunkW) * 0.44));
        const sideY = L.trunkTop + 12;
        this.drawCard(8, sideY, sideW, 114);
        t.hydrationLbl.setVisible(true).setFontSize(11).setText("Hydrate").setPosition(14, sideY + 8).setOrigin(0, 0);
        t.hydrationVal.setVisible(true).setFontSize(11).setText(`${Math.round(s.hydration)}%`).setPosition(8 + sideW - 6, sideY + 8).setOrigin(1, 0);
        this.drawMeter(14, sideY + 26, sideW - 12, 10, s.hydration / 100, s.hydration < 30 ? 16735821 : 4109311);
        t.tensionLbl.setVisible(true).setFontSize(11).setText("Tension").setPosition(14, sideY + 56).setOrigin(0, 0);
        t.tensionVal.setVisible(true).setFontSize(11).setText(`${Math.round(s.tension)}%`).setPosition(8 + sideW - 6, sideY + 56).setOrigin(1, 0);
        this.drawMeter(14, sideY + 74, sideW - 12, 10, s.tension / 100, s.tension > 78 ? 16732728 : 7330047);
        const rx = L.w - sideW - 8;
        this.drawCard(rx, sideY, sideW, 152);
        t.soilLbl.setVisible(true).setFontSize(11).setText("Soil").setPosition(rx + 6, sideY + 8).setOrigin(0, 0);
        t.soilVal.setVisible(true).setFontSize(11).setText(`${Math.round(s.soilMoisture)}%`).setPosition(rx + sideW - 6, sideY + 8).setOrigin(1, 0);
        this.drawMeter(rx + 6, sideY + 26, sideW - 12, 10, s.soilMoisture / 100, 3986592);
        t.sugarLbl.setVisible(true).setFontSize(11).setText("Sugar").setPosition(rx + 6, sideY + 54).setOrigin(0, 0);
        t.sugarVal.setVisible(true).setFontSize(11).setText(`${Math.round(s.sugarReserve)}%`).setPosition(rx + sideW - 6, sideY + 54).setOrigin(1, 0);
        this.drawMeter(rx + 6, sideY + 72, sideW - 12, 10, s.sugarReserve / 100, 16763450);
        t.heatLbl.setVisible(true).setFontSize(11).setText("Heat").setPosition(rx + 6, sideY + 100).setOrigin(0, 0);
        t.heatVal.setVisible(true).setFontSize(11).setText(`${Math.round(12 + s.heat * 0.3)}\xB0`).setPosition(rx + sideW - 6, sideY + 100).setOrigin(1, 0);
        this.drawMeter(rx + 6, sideY + 118, sideW - 12, 10, s.heat / 100, s.heat > 72 ? 16731947 : 16755268);
        const btnW = Math.min(260, L.w - 32);
        const btnH = 48;
        const btnX = L.w * 0.5;
        const btnY = L.h - 36;
        this.hudGfx.fillStyle(s.stomataOpen ? 3046730 : 9393699, 0.96);
        this.hudGfx.lineStyle(2.5, s.stomataOpen ? 10287038 : 16766353, 1);
        this.hudGfx.fillRoundedRect(btnX - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 14);
        this.hudGfx.strokeRoundedRect(btnX - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 14);
        t.stomataBtnTxt.setVisible(true).setFontSize(15).setText(s.stomataOpen ? "STOMATA: OPEN (Tap to Close)" : "STOMATA: CLOSED (Tap to Open)").setPosition(btnX, btnY).setOrigin(0.5, 0.5);
        this.stomataBtnZone.setPosition(btnX, btnY).setSize(btnW, btnH);
      }
      this.weatherBannerBg.clear();
      if (s.screen === "playing" && s.weatherBanner) {
        const by = L.isCompact ? L.trunkBottom - 26 : L.h - 34;
        this.weatherBannerText.setVisible(true).setText(s.weatherBanner).setPosition(L.w * 0.5, by);
        const bw = Math.min(L.w - 28, this.weatherBannerText.width + 28);
        const bh = 30;
        const bgCol = s.weatherEvent === "heatwave" ? 9185046 : s.weatherEvent === "frost" ? 2902901 : 1989701;
        this.weatherBannerBg.fillStyle(bgCol, 0.92);
        this.weatherBannerBg.lineStyle(1.5, 16770723, 0.9);
        this.weatherBannerBg.fillRoundedRect(L.w * 0.5 - bw * 0.5, by - bh * 0.5, bw, bh, 10);
        this.weatherBannerBg.strokeRoundedRect(L.w * 0.5 - bw * 0.5, by - bh * 0.5, bw, bh, 10);
      } else {
        this.weatherBannerText.setVisible(false);
      }
    }
    drawCard(x, y, w, h) {
      this.hudGfx.fillStyle(2102797, 0.82);
      this.hudGfx.lineStyle(2, 12752981, 0.85);
      this.hudGfx.fillRoundedRect(x, y, w, h, 12);
      this.hudGfx.strokeRoundedRect(x, y, w, h, 12);
    }
    drawMeter(x, y, w, h, frac, color) {
      const clamped = Math.max(0, Math.min(1, frac));
      this.hudGfx.fillStyle(1182984, 0.9);
      this.hudGfx.fillRoundedRect(x, y, w, h, h * 0.45);
      if (clamped > 0.01) {
        this.hudGfx.fillStyle(color, 1);
        this.hudGfx.fillRoundedRect(x + 1, y + 1, Math.max(4, (w - 2) * clamped), h - 2, h * 0.4);
      }
      this.hudGfx.lineStyle(1, 9401420, 0.7);
      this.hudGfx.strokeRoundedRect(x, y, w, h, h * 0.45);
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const s = self.sim.state;
          return {
            screen: s.screen,
            score: s.score,
            lives: s.lives,
            heightMeters: Number(s.heightMeters.toFixed(2)),
            hydration: Math.round(s.hydration),
            soilMoisture: Math.round(s.soilMoisture),
            tension: Math.round(s.tension),
            stomataOpen: s.stomataOpen,
            season: s.season,
            weatherEvent: s.weatherEvent,
            player: {
              x: Math.round(self.layout.guardX),
              y: Math.round(self.layout.guardY),
              stomataOpen: s.stomataOpen
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            const evs = self.sim.step(dt);
            self.handleSimEvents(evs);
          }
          self.renderWorld();
          self.drawHud();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        toggleStomata() {
          self.handleSimEvents(self.sim.toggleStomata());
        },
        startGame() {
          self.startRun();
        }
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#1b281c",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, GameScene]
  };
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUk4OW5hWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gYW55IH07XG4gIH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxYjI4MWMnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIEdhbWVTY2VuZV0sXG59O1xuXG5uZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIC8vIEJhY2tncm91bmRzICYgdGV4dHVyZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZvcmVzdF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvcmVkd29vZF9mb3Jlc3RfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0cnVua19iYXJrJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90cnVua19iYXJrX3RpbGUucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzICYgc3RhdGUgc2hlZXRzXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdndWFyZF9jZWxscycsICdhc3NldHMvc3ByaXRlcy9ndWFyZF9jZWxsX3NoZWV0XzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVldGxlX3Blc3QnLCAnYXNzZXRzL3Nwcml0ZXMvYmVldGxlX3Blc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcGhpZF9wZXN0JywgJ2Fzc2V0cy9zcHJpdGVzL2FwaGlkX3Blc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXRlcl9kcm9wbGV0JywgJ2Fzc2V0cy9zcHJpdGVzL3dhdGVyX2Ryb3BsZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdWdhcl9kcm9wJywgJ2Fzc2V0cy9zcHJpdGVzL3N1Z2FyX2Ryb3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaW5lcmFsX2NyeXN0YWwnLCAnYXNzZXRzL3Nwcml0ZXMvbWluZXJhbF9jcnlzdGFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmVkd29vZF9jYW5vcHknLCAnYXNzZXRzL3Nwcml0ZXMvcmVkd29vZF9jYW5vcHkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZWR3b29kX3Jvb3RzJywgJ2Fzc2V0cy9zcHJpdGVzL3JlZHdvb2Rfcm9vdHMucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnZm9yZXN0X2JnbScsICdhc3NldHMvYXVkaW8vZm9yZXN0X2JnbS5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2d1YXJkX29wZW4nLCAnYXNzZXRzL2F1ZGlvL2d1YXJkX29wZW4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdndWFyZF9jbG9zZScsICdhc3NldHMvYXVkaW8vZ3VhcmRfY2xvc2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzdWdhcl9jaGltZScsICdhc3NldHMvYXVkaW8vc3VnYXJfY2hpbWUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdwZXN0X3NxdWlzaCcsICdhc3NldHMvYXVkaW8vcGVzdF9zcXVpc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdidWJibGVfd2FybicsICdhc3NldHMvYXVkaW8vYnViYmxlX3dhcm4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdlbWJvbGlzbV9wb3AnLCAnYXNzZXRzL2F1ZGlvL2VtYm9saXNtX3BvcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3B1bHNlX3dob29zaCcsICdhc3NldHMvYXVkaW8vcHVsc2Vfd2hvb3NoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnbWluZXJhbF9waWNrdXAnLCAnYXNzZXRzL2F1ZGlvL21pbmVyYWxfcGlja3VwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Vhc29uX3NoaWZ0JywgJ2Fzc2V0cy9hdWRpby9zZWFzb25fc2hpZnQud2F2Jyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnROZXh0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSkudGhlbihzdGFydE5leHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFydE5leHQoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb3RhbmljYWxBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRIaWdoU2NvcmUsIHNhdmVIaWdoU2NvcmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTRUFTT05TLCBWYXNjdWxhclNpbXVsYXRpb24gfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB7XG4gIERyb3BsZXRFbnRpdHksXG4gIEVtYm9saXNtQnViYmxlLFxuICBQZXN0RW50aXR5LFxuICBTaW1FdmVudCxcbiAgU29pbE1pbmVyYWwsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgaXNQb3J0cmFpdDogYm9vbGVhbjtcbiAgaXNDb21wYWN0OiBib29sZWFuO1xuICB0cnVua1g6IG51bWJlcjtcbiAgdHJ1bmtXOiBudW1iZXI7XG4gIHRydW5rVG9wOiBudW1iZXI7XG4gIHRydW5rQm90dG9tOiBudW1iZXI7XG4gIHRydW5rSDogbnVtYmVyO1xuICB4eWxlbVg6IG51bWJlcjtcbiAgcGhsb2VtWDogbnVtYmVyO1xuICBwaXBlVzogbnVtYmVyO1xuICBndWFyZFg6IG51bWJlcjtcbiAgZ3VhcmRZOiBudW1iZXI7XG4gIGd1YXJkU2l6ZTogbnVtYmVyO1xuICBzb2lsVG9wOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1RleHQge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogVmFzY3VsYXJTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvITogQm90YW5pY2FsQXVkaW87XG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG5cbiAgLy8gV29ybGQgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzZWFzb25UaW50UmVjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc29pbEJnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRydW5rVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHBpcGVzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJvb3RzSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2Fub3B5SW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ3VhcmRHbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGd1YXJkU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBndWFyZExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVpZ2h0VGlja3NDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhlaWdodE1hcmtlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBEeW5hbWljIGVudGl0eSBzcHJpdGUgcG9vbHMga2V5ZWQgYnkgZW50aXR5IElEXG4gIHByaXZhdGUgZHJvcGxldFNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIHBlc3RTcHJpdGVzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBtaW5lcmFsU3ByaXRlcyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgZmxvYXRpbmdUZXh0czogRmxvYXRpbmdUZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIEhVRCBvYmplY3RzXG4gIHByaXZhdGUgaHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFRleHRzOiBSZWNvcmQ8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4gPSB7fTtcbiAgcHJpdmF0ZSBzdG9tYXRhQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIG11dGVCdG5ab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgd2VhdGhlckJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdlYXRoZXJCYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZW5kQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlbmRUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRTdGF0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRDb250aW51ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUga2V5U3BhY2U/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUVudGVyPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlXPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlVcD86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5Uz86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RG93bj86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5UmlnaHQ/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVE/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUxlZnQ/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleU0/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmRyb3BsZXRTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5wZXN0U3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMubWluZXJhbFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gW107XG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzID09PSB0cnVlO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gbmV3IFZhc2N1bGFyU2ltdWxhdGlvbigwKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEJvdGFuaWNhbEF1ZGlvKHRoaXMpO1xuXG4gICAgdm9pZCBsb2FkSGlnaFNjb3JlKCkudGhlbigoaHMpID0+IHtcbiAgICAgIGlmIChocyA+IHRoaXMuc2ltLnN0YXRlLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLnNpbS5zdGF0ZS5oaWdoU2NvcmUgPSBocztcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgJiBhdG1vc3BoZXJlXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2ZvcmVzdF9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5zZWFzb25UaW50UmVjdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMubGF5b3V0LncsIHRoaXMubGF5b3V0LmgsIDB4ZDlmNWQyLCAwLjA4KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgLy8gMi4gU29pbCBjcm9zcy1zZWN0aW9uIGJhY2tkcm9wICYgcm9vdHNcbiAgICB0aGlzLnNvaWxCZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5yb290c0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JlZHdvb2Rfcm9vdHMnKS5zZXRPcmlnaW4oMC41LCAwLjA4KS5zZXREZXB0aCg0KTtcblxuICAgIC8vIDMuIEdpYW50IFJlZHdvb2QgVHJ1bmsgQ3Jvc3MtU2VjdGlvblxuICAgIHRoaXMudHJ1bmtUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIDIyMCwgNDIwLCAndHJ1bmtfYmFyaycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIC8vIDQuIFh5bGVtICYgUGhsb2VtIENoYW5uZWxzICsgSGVpZ2h0IFNjYWxlXG4gICAgdGhpcy5waXBlc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5oZWlnaHRUaWNrc0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5oZWlnaHRNYXJrZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcblxuICAgIC8vIDUuIENhbm9weSAmIEludGVyYWN0aXZlIEd1YXJkIENlbGxzXG4gICAgdGhpcy5jYW5vcHlJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyZWR3b29kX2Nhbm9weScpLnNldE9yaWdpbigwLjUsIDAuNTUpLnNldERlcHRoKDkpO1xuICAgIHRoaXMuZ3VhcmRHbG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5ndWFyZFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKDAsIDAsICdndWFyZF9jZWxscycsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDExKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMuZ3VhcmRTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IGV2ZW50cyA9IHRoaXMuc2ltLnRvZ2dsZVN0b21hdGEoKTtcbiAgICAgICAgdGhpcy5oYW5kbGVTaW1FdmVudHMoZXZlbnRzKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLmd1YXJkU3ByaXRlLFxuICAgICAgICAgIHNjYWxlWDogdGhpcy5ndWFyZFNwcml0ZS5zY2FsZVggKiAxLjE0LFxuICAgICAgICAgIHNjYWxlWTogdGhpcy5ndWFyZFNwcml0ZS5zY2FsZVkgKiAxLjE0LFxuICAgICAgICAgIGR1cmF0aW9uOiA5NSxcbiAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZ3VhcmRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RPTUFUQSBPUEVOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmOGY1ZTYnLFxuICAgICAgICBzdHJva2U6ICcjMWQyYjE4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gNi4gVkZYIGxheWVyIChwdWxzZSB3YXZlcywgZW1ib2xpc20gYnViYmxlcywgYnViYmxlIHN0cmFpbiBmbGlja2Vycywgc3BhcmtzKVxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE2KTtcblxuICAgIC8vIDcuIEhVRCBMYXllclxuICAgIHRoaXMuaHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5jcmVhdGVIdWRFbGVtZW50cygpO1xuXG4gICAgLy8gOC4gV2VhdGhlciBCYW5uZXJcbiAgICB0aGlzLndlYXRoZXJCYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjQpO1xuICAgIHRoaXMud2VhdGhlckJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOGUxJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJiMWQwZScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjUpO1xuXG4gICAgLy8gOS4gVGl0bGUgJiBFbmQgT3ZlcmxheXNcbiAgICB0aGlzLmNyZWF0ZVRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuY3JlYXRlRW5kT3ZlcmxheSgpO1xuXG4gICAgLy8gMTAuIEdsb2JhbCBQb2ludGVyIEhhbmRsZXIgZm9yIEVtYm9saXNtIEJ1YmJsZXMgJiBHZW5lcmFsIEF1ZGlvIFVubG9ja1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5jaGVja1dvcmxkVGFwKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIDExLiBLZXlib2FyZCBDb250cm9sc1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmtleVNwYWNlID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICAgIHRoaXMua2V5RW50ZXIgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpO1xuICAgICAgdGhpcy5rZXlXID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpO1xuICAgICAgdGhpcy5rZXlVcCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCk7XG4gICAgICB0aGlzLmtleVMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyk7XG4gICAgICB0aGlzLmtleURvd24gPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRE9XTik7XG4gICAgICB0aGlzLmtleUUgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSk7XG4gICAgICB0aGlzLmtleVJpZ2h0ID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKTtcbiAgICAgIHRoaXMua2V5USA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RKTtcbiAgICAgIHRoaXMua2V5TGVmdCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5MRUZUKTtcbiAgICAgIHRoaXMua2V5TSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5NKTtcbiAgICB9XG5cbiAgICAvLyAxMi4gUmVzcG9uc2l2ZSBSZXNpemUgTGlzdGVuZXIgKGNsZWFuZWQgdXAgb24gc2h1dGRvd24pXG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyAxMy4gUmVnaXN0ZXIgd2luZG93LmdhbWUgaGFuZGxlXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogTGF5b3V0TWV0cmljcyB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICogMS4wNTtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3IDwgNzYwO1xuXG4gICAgY29uc3QgdG9wUGFkID0gaXNDb21wYWN0ID8gNjggOiAyNDtcbiAgICBjb25zdCBib3R0b21QYWQgPSBpc0NvbXBhY3QgPyA3NiA6IDM2O1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgyNjAsIGggLSB0b3BQYWQgLSBib3R0b21QYWQpO1xuXG4gICAgY29uc3QgY2Fub3B5U3BhY2UgPSBNYXRoLm1pbigxMTUsIHVzYWJsZUggKiAwLjE4KTtcbiAgICBjb25zdCBzb2lsU3BhY2UgPSBNYXRoLm1pbigxMTAsIHVzYWJsZUggKiAwLjE3KTtcblxuICAgIGNvbnN0IHRydW5rVG9wID0gdG9wUGFkICsgY2Fub3B5U3BhY2U7XG4gICAgY29uc3QgdHJ1bmtCb3R0b20gPSBoIC0gYm90dG9tUGFkIC0gc29pbFNwYWNlO1xuICAgIGNvbnN0IHRydW5rSCA9IE1hdGgubWF4KDE2MCwgdHJ1bmtCb3R0b20gLSB0cnVua1RvcCk7XG4gICAgY29uc3QgdHJ1bmtXID0gaXNDb21wYWN0XG4gICAgICA/IE1hdGgubWluKDIwMCwgTWF0aC5tYXgoMTM4LCB3ICogMC40NCkpXG4gICAgICA6IE1hdGgubWluKDI3NiwgTWF0aC5tYXgoMjAwLCB3ICogMC4yNCkpO1xuXG4gICAgY29uc3QgdHJ1bmtYID0gdyAqIDAuNTtcbiAgICBjb25zdCBwaXBlVyA9IE1hdGgubWF4KDI4LCB0cnVua1cgKiAwLjI0KTtcbiAgICBjb25zdCB4eWxlbVggPSB0cnVua1ggLSB0cnVua1cgKiAwLjIxO1xuICAgIGNvbnN0IHBobG9lbVggPSB0cnVua1ggKyB0cnVua1cgKiAwLjIxO1xuXG4gICAgY29uc3QgZ3VhcmRTaXplID0gaXNDb21wYWN0ID8gTWF0aC5taW4oNzgsIGNhbm9weVNwYWNlICogMC44NSkgOiBNYXRoLm1pbig5MiwgY2Fub3B5U3BhY2UgKiAwLjg4KTtcbiAgICBjb25zdCBndWFyZFggPSB0cnVua1g7XG4gICAgY29uc3QgZ3VhcmRZID0gdHJ1bmtUb3AgLSBndWFyZFNpemUgKiAwLjM0O1xuICAgIGNvbnN0IHNvaWxUb3AgPSB0cnVua0JvdHRvbSAtIDQ7XG5cbiAgICByZXR1cm4ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBpc1BvcnRyYWl0LFxuICAgICAgaXNDb21wYWN0LFxuICAgICAgdHJ1bmtYLFxuICAgICAgdHJ1bmtXLFxuICAgICAgdHJ1bmtUb3AsXG4gICAgICB0cnVua0JvdHRvbSxcbiAgICAgIHRydW5rSCxcbiAgICAgIHh5bGVtWCxcbiAgICAgIHBobG9lbVgsXG4gICAgICBwaXBlVyxcbiAgICAgIGd1YXJkWCxcbiAgICAgIGd1YXJkWSxcbiAgICAgIGd1YXJkU2l6ZSxcbiAgICAgIHNvaWxUb3AsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkRWxlbWVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWtUZXh0ID0gKFxuICAgICAga2V5OiBzdHJpbmcsXG4gICAgICB0eHQ6IHN0cmluZyxcbiAgICAgIHNpemU6IG51bWJlcixcbiAgICAgIGNvbG9yID0gJyNmOGYzZTMnLFxuICAgICAgZm9udCA9ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZidcbiAgICApID0+IHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCB0eHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBmb250LFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtzaXplfXB4YCxcbiAgICAgICAgICBjb2xvcixcbiAgICAgICAgICBzdHJva2U6ICcjMWUxNjBkJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXREZXB0aCgyMik7XG4gICAgICB0aGlzLmh1ZFRleHRzW2tleV0gPSB0O1xuICAgICAgcmV0dXJuIHQ7XG4gICAgfTtcblxuICAgIG1rVGV4dCgnaGVpZ2h0VGl0bGUnLCAnUkVEV09PRCBIRUlHSFQnLCAxMiwgJyNkOGM5YTgnKTtcbiAgICBta1RleHQoJ2hlaWdodFZhbCcsICcxMi4wIC8gMTAwIG0nLCAyMCwgJyNmZmY3ZGMnLCAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyk7XG4gICAgbWtUZXh0KCdzZWFzb25CYWRnZScsICdTcHJpbmcgVGhhdycsIDE0LCAnI2VhZmZkZicpO1xuICAgIG1rVGV4dCgnaHlkcmF0aW9uTGJsJywgJ0Nhbm9weSBIeWRyYXRpb24nLCAxMywgJyNiZmU4ZmYnKTtcbiAgICBta1RleHQoJ2h5ZHJhdGlvblZhbCcsICc4MiUnLCAxMywgJyNmZmZmZmYnKTtcbiAgICBta1RleHQoJ3RlbnNpb25MYmwnLCAnWHlsZW0gVGVuc2lvbicsIDEzLCAnI2ZmZDJhNicpO1xuICAgIG1rVGV4dCgndGVuc2lvblZhbCcsICczMCUnLCAxMywgJyNmZmZmZmYnKTtcblxuICAgIG1rVGV4dCgnc2NvcmVUaXRsZScsICdTVEVXQVJEIFNDT1JFJywgMTIsICcjZDhjOWE4Jyk7XG4gICAgbWtUZXh0KCdzY29yZVZhbCcsICcwJywgMjIsICcjZmZlNThhJywgJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicpO1xuICAgIG1rVGV4dCgnc29pbExibCcsICdTb2lsIE1vaXN0dXJlJywgMTMsICcjOWZlOGQyJyk7XG4gICAgbWtUZXh0KCdzb2lsVmFsJywgJzc4JScsIDEzLCAnI2ZmZmZmZicpO1xuICAgIG1rVGV4dCgnc3VnYXJMYmwnLCAnU3VnYXIgUmVzZXJ2ZXMnLCAxMywgJyNmZmUzOTQnKTtcbiAgICBta1RleHQoJ3N1Z2FyVmFsJywgJzQ1JScsIDEzLCAnI2ZmZmZmZicpO1xuICAgIG1rVGV4dCgnaGVhdExibCcsICdBZnRlcm5vb24gSGVhdCcsIDEzLCAnI2ZmYjg4YycpO1xuICAgIG1rVGV4dCgnaGVhdFZhbCcsICczOFx1MDBCMCcsIDEzLCAnI2ZmZmZmZicpO1xuXG4gICAgbWtUZXh0KCdzdG9tYXRhQnRuVHh0JywgJ1NUT01BVEE6IE9QRU4nLCAxNSwgJyNmZmZmZmYnKTtcbiAgICBta1RleHQoJ211dGVCdG5UeHQnLCAnU0ZYIE9OJywgMTMsICcjZjNlYmQ0Jyk7XG4gICAgbWtUZXh0KCdoaW50VHh0JywgJycsIDEzLCAnI2VmZTZjZScpO1xuICAgIG1rVGV4dCgneHlsZW1UYWcnLCAnWFlMRU0gXHUyNUIyJywgMTIsICcjYThkY2ZmJyk7XG4gICAgbWtUZXh0KCdwaGxvZW1UYWcnLCAnUEhMT0VNIFx1MjVCQycsIDEyLCAnI2ZmZTE4ZicpO1xuXG4gICAgdGhpcy5zdG9tYXRhQnRuWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAxODAsIDQ4KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zdG9tYXRhQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTaW1FdmVudHModGhpcy5zaW0udG9nZ2xlU3RvbWF0YSgpKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0blpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgNzQsIDM0KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5odWRUZXh0cy5tdXRlQnRuVHh0LnNldFRleHQobXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTicpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCk7XG5cbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MTAxYTExLCAwLjUyKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMTIsICdSRURXT09EIFNBUCBSVVNIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGQ0JyxcbiAgICAgICAgc3Ryb2tlOiAnIzJjMTkwYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTY4LCAnUHVtcCBXYXRlciAxMDBtIFVwIFx1MDBCNyBGZWVkIHRoZSBHcm93aW5nIFJvb3RzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNjZGU4YjUnLFxuICAgICAgICBzdHJva2U6ICcjMWIyODE3JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBydWxlcyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgNixcbiAgICAgICAgJ1x1MjAyMiBUYXAgR3VhcmQgQ2VsbHMgKG9yIFNQQUNFKSB0byBPcGVuL0Nsb3NlIFN0b21hdGFcXG4nICtcbiAgICAgICAgICAnXHUyMDIyIE9wZW4gcHVsbHMgU2FwcGhpcmUgV2F0ZXIgdXAgWHlsZW0gJiBtYWtlcyBHb2xkZW4gU3VnYXJcXG4nICtcbiAgICAgICAgICAnXHUyMDIyIENsb3NlIGR1cmluZyBTdW1tZXIgSGVhdHdhdmVzIHRvIHByZXZlbnQgRW1ib2xpc20gQnViYmxlc1xcbicgK1xuICAgICAgICAgICdcdTIwMjIgVGFwIEludmFzaXZlIFBlc3RzIG9uIFBobG9lbSAmIFRlYWwgTWluZXJhbHMgaW4gU29pbCcsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjVlZWQ4JyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgYnRuR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEwNiwgJ0JFR0lOIFNURVdBUkRTSElQJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWU2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMzgxOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGJ0blpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMTA2LCAyNTAsIDU2KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBidG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFtkaW0sIGNhcmQsIHRpdGxlLCBzdWJ0aXRsZSwgcnVsZXMsIGJ0bkdmeCwgYnRuVGV4dCwgYnRuWm9uZV0pO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0RGF0YSgnZGltJywgZGltKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldERhdGEoJ2NhcmQnLCBjYXJkKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldERhdGEoJ3RpdGxlJywgdGl0bGUpO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0RGF0YSgnc3VidGl0bGUnLCBzdWJ0aXRsZSk7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXREYXRhKCdydWxlcycsIHJ1bGVzKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldERhdGEoJ2J0bkdmeCcsIGJ0bkdmeCk7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXREYXRhKCdidG5UZXh0JywgYnRuVGV4dCk7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXREYXRhKCdidG5ab25lJywgYnRuWm9uZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVuZE92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5lbmRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDBlMTcwZiwgMC42OCkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMuZW5kVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDQsICcxMDBtIEdJQU5UIFJFRFdPT0QhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlOWEzJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJhMTgwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lbmRTdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmN2YxZGUnLFxuICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgcmV0cnlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHJldHJ5VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDk2LCAnUExBWSBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMxYjM2MTcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgcmV0cnlab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDk2LCAyMTAsIDUyKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcmV0cnlab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICB9KTtcblxuICAgIC8vIE9wdGlvbmFsIENvbnRpbnVlIEVuZGxlc3MgYnV0dG9uIGZvciBWaWN0b3J5XG4gICAgdGhpcy5lbmRDb250aW51ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAxNTQpO1xuICAgIGNvbnN0IGNvbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnRHZnguZmlsbFN0eWxlKDB4OWE2YjI0LCAxKTtcbiAgICBjb250R2Z4LmxpbmVTdHlsZSgyLCAweGZmZTQ5ZSwgMC45KTtcbiAgICBjb250R2Z4LmZpbGxSb3VuZGVkUmVjdCgtMTA1LCAtMjIsIDIxMCwgNDQsIDEyKTtcbiAgICBjb250R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC0xMDUsIC0yMiwgMjEwLCA0NCwgMTIpO1xuICAgIGNvbnN0IGNvbnRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VORExFU1MgU1RFV0FSRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmQ2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBjb250Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAyMTAsIDQ0KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29udFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uY29udGludWVFbmRsZXNzKCk7XG4gICAgICB0aGlzLmVuZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9KTtcbiAgICB0aGlzLmVuZENvbnRpbnVlQnRuLmFkZChbY29udEdmeCwgY29udFR4dCwgY29udFpvbmVdKTtcblxuICAgIHRoaXMuZW5kQ29udGFpbmVyLmFkZChbXG4gICAgICBkaW0sXG4gICAgICBjYXJkLFxuICAgICAgdGhpcy5lbmRUaXRsZVRleHQsXG4gICAgICB0aGlzLmVuZFN0YXRzVGV4dCxcbiAgICAgIHJldHJ5R2Z4LFxuICAgICAgcmV0cnlUeHQsXG4gICAgICByZXRyeVpvbmUsXG4gICAgICB0aGlzLmVuZENvbnRpbnVlQnRuLFxuICAgIF0pO1xuICAgIHRoaXMuZW5kQ29udGFpbmVyLnNldERhdGEoJ2RpbScsIGRpbSk7XG4gICAgdGhpcy5lbmRDb250YWluZXIuc2V0RGF0YSgnY2FyZCcsIGNhcmQpO1xuICAgIHRoaXMuZW5kQ29udGFpbmVyLnNldERhdGEoJ3JldHJ5R2Z4JywgcmV0cnlHZngpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KEwudyAvIDIwNDgsIEwuaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbihMLncgKiAwLjUsIEwuaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy5zZWFzb25UaW50UmVjdC5zZXRTaXplKEwudywgTC5oKTtcblxuICAgIC8vIFNvaWwgY3Jvc3Mtc2VjdGlvbiBhdCBib3R0b21cbiAgICB0aGlzLnNvaWxCZ0dmeC5jbGVhcigpO1xuICAgIGNvbnN0IHNvaWxIID0gTWF0aC5tYXgoODAsIEwuaCAtIEwuc29pbFRvcCk7XG4gICAgdGhpcy5zb2lsQmdHZnguZmlsbFN0eWxlKDB4M2EyNDE1LCAwLjkyKTtcbiAgICB0aGlzLnNvaWxCZ0dmeC5maWxsUmVjdCgwLCBMLnNvaWxUb3AsIEwudywgc29pbEgpO1xuICAgIHRoaXMuc29pbEJnR2Z4LmZpbGxTdHlsZSgweDU2MzYxZiwgMC44NSk7XG4gICAgdGhpcy5zb2lsQmdHZnguZmlsbFJlY3QoMCwgTC5zb2lsVG9wLCBMLncsIDEyKTtcbiAgICB0aGlzLnNvaWxCZ0dmeC5saW5lU3R5bGUoMiwgMHg3YjU2MzIsIDAuOCk7XG4gICAgdGhpcy5zb2lsQmdHZngubGluZUJldHdlZW4oMCwgTC5zb2lsVG9wLCBMLncsIEwuc29pbFRvcCk7XG5cbiAgICAvLyBSb290cyBpbWFnZSBhbmNob3JlZCBhdCB0cnVuayBib3R0b21cbiAgICBjb25zdCByb290c1cgPSBMLnRydW5rVyAqIDEuNjU7XG4gICAgY29uc3Qgcm9vdHNTY2FsZSA9IHJvb3RzVyAvIDUxMjtcbiAgICB0aGlzLnJvb3RzSW1hZ2VcbiAgICAgIC5zZXRQb3NpdGlvbihMLnRydW5rWCwgTC50cnVua0JvdHRvbSAtIDgpXG4gICAgICAuc2V0U2NhbGUocm9vdHNTY2FsZSk7XG5cbiAgICAvLyBUcnVuayB2ZXJ0aWNhbCBUaWxlU3ByaXRlXG4gICAgdGhpcy50cnVua1RpbGVcbiAgICAgIC5zZXRQb3NpdGlvbihMLnRydW5rWCwgTC50cnVua1RvcClcbiAgICAgIC5zZXRTaXplKEwudHJ1bmtXLCBMLnRydW5rSCk7XG4gICAgdGhpcy50cnVua1RpbGUudGlsZVNjYWxlWCA9IEwudHJ1bmtXIC8gMTAyNDtcbiAgICB0aGlzLnRydW5rVGlsZS50aWxlU2NhbGVZID0gTC50cnVua1cgLyAxMDI0O1xuXG4gICAgLy8gQ2Fub3B5IGNyb3duXG4gICAgY29uc3QgY2Fub3B5VyA9IEwudHJ1bmtXICogMS45NTtcbiAgICBjb25zdCBjYW5vcHlTY2FsZSA9IGNhbm9weVcgLyA1MTI7XG4gICAgdGhpcy5jYW5vcHlJbWFnZVxuICAgICAgLnNldFBvc2l0aW9uKEwudHJ1bmtYLCBMLnRydW5rVG9wIC0gNClcbiAgICAgIC5zZXRTY2FsZShjYW5vcHlTY2FsZSk7XG5cbiAgICAvLyBHdWFyZCBDZWxsc1xuICAgIGNvbnN0IGdTY2FsZSA9IEwuZ3VhcmRTaXplIC8gMjU2O1xuICAgIHRoaXMuZ3VhcmRTcHJpdGUuc2V0UG9zaXRpb24oTC5ndWFyZFgsIEwuZ3VhcmRZKS5zZXRTY2FsZShnU2NhbGUpO1xuICAgIHRoaXMuZ3VhcmRMYWJlbC5zZXRQb3NpdGlvbihMLmd1YXJkWCwgTC5ndWFyZFkgKyBMLmd1YXJkU2l6ZSAqIDAuNTgpO1xuXG4gICAgLy8gSGVpZ2h0IFRpY2tzIGFsb25nIGxlZnQgYmFyayBlZGdlXG4gICAgdGhpcy5oZWlnaHRUaWNrc0NvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgbWFya3MgPSBbMCwgMjUsIDUwLCA3NSwgMTAwXTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgbWFya3MpIHtcbiAgICAgIGNvbnN0IHkgPSBMLnRydW5rQm90dG9tIC0gKG0gLyAxMDApICogTC50cnVua0g7XG4gICAgICBjb25zdCB0aWNrVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoTC50cnVua1ggLSBMLnRydW5rVyAqIDAuNSAtIDYsIHksIGAke219bWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmNWU4YzgnLFxuICAgICAgICAgIHN0cm9rZTogJyMxZTE1MGInLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgICAgdGhpcy5oZWlnaHRUaWNrc0NvbnRhaW5lci5hZGQodGlja1R4dCk7XG4gICAgfVxuXG4gICAgLy8gQ2hhbm5lbCBUYWdzIChjbGVhbmx5IGJlbG93IFNUT01BVEEgbGFiZWwpXG4gICAgdGhpcy5odWRUZXh0cy54eWxlbVRhZ1xuICAgICAgLnNldFBvc2l0aW9uKEwueHlsZW1YLCBMLnRydW5rVG9wICsgMzgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmh1ZFRleHRzLnBobG9lbVRhZ1xuICAgICAgLnNldFBvc2l0aW9uKEwucGhsb2VtWCwgTC50cnVua1RvcCArIDM4KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBMYXlvdXQgT3ZlcmxheXNcbiAgICB0aGlzLmxheW91dFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMubGF5b3V0RW5kT3ZlcmxheSgpO1xuXG4gICAgLy8gUmVkcmF3IHN0YXRpYy9IVUQgZnJhbWVcbiAgICB0aGlzLmRyYXdIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0VGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFBvc2l0aW9uKEwudyAqIDAuNSwgTC5oICogMC41KTtcbiAgICBjb25zdCBkaW0gPSB0aGlzLnRpdGxlQ29udGFpbmVyLmdldERhdGEoJ2RpbScpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gICAgZGltLnNldFNpemUoTC53LCBMLmgpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbig0ODAsIEwudyAtIDMyKTtcbiAgICBjb25zdCBjYXJkSCA9IEwuaXNDb21wYWN0ID8gMzQwIDogMzIwO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLnRpdGxlQ29udGFpbmVyLmdldERhdGEoJ2NhcmQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgY2FyZC5jbGVhcigpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MjMxNzBkLCAwLjkyKTtcbiAgICBjYXJkLmxpbmVTdHlsZSgzLCAweGQ4YTg1NSwgMC45NSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoLWNhcmRXICogMC41LCAtY2FyZEggKiAwLjUsIGNhcmRXLCBjYXJkSCwgMTgpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXICogMC41LCAtY2FyZEggKiAwLjUsIGNhcmRXLCBjYXJkSCwgMTgpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLnRpdGxlQ29udGFpbmVyLmdldERhdGEoJ3RpdGxlJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgdGl0bGUuc2V0Rm9udFNpemUoTC5pc0NvbXBhY3QgPyAyOCA6IDM2KS5zZXRQb3NpdGlvbigwLCAtY2FyZEggKiAwLjM0KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXREYXRhKCdzdWJ0aXRsZScpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHN1YnRpdGxlLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gMTMgOiAxNSkuc2V0UG9zaXRpb24oMCwgLWNhcmRIICogMC4yMSk7XG5cbiAgICBjb25zdCBydWxlcyA9IHRoaXMudGl0bGVDb250YWluZXIuZ2V0RGF0YSgncnVsZXMnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBydWxlc1xuICAgICAgLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gMTIuNSA6IDE0KVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSAzNilcbiAgICAgIC5zZXRQb3NpdGlvbigwLCA2KTtcblxuICAgIGNvbnN0IGJ0blkgPSBjYXJkSCAqIDAuMzM7XG4gICAgY29uc3QgYnRuVyA9IE1hdGgubWluKDI1MCwgY2FyZFcgLSA0NCk7XG4gICAgY29uc3QgYnRuSCA9IDU0O1xuICAgIGNvbnN0IGJ0bkdmeCA9IHRoaXMudGl0bGVDb250YWluZXIuZ2V0RGF0YSgnYnRuR2Z4JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGJ0bkdmeC5jbGVhcigpO1xuICAgIGJ0bkdmeC5maWxsU3R5bGUoMHgzYTdkNDQsIDEpO1xuICAgIGJ0bkdmeC5saW5lU3R5bGUoMi41LCAweGZmZTQ5ZSwgMSk7XG4gICAgYnRuR2Z4LmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAqIDAuNSwgYnRuWSAtIGJ0bkggKiAwLjUsIGJ0blcsIGJ0bkgsIDE0KTtcbiAgICBidG5HZnguc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgKiAwLjUsIGJ0blkgLSBidG5IICogMC41LCBidG5XLCBidG5ILCAxNCk7XG5cbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXREYXRhKCdidG5UZXh0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgYnRuVGV4dC5zZXRQb3NpdGlvbigwLCBidG5ZKTtcbiAgICBjb25zdCBidG5ab25lID0gdGhpcy50aXRsZUNvbnRhaW5lci5nZXREYXRhKCdidG5ab25lJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gICAgYnRuWm9uZS5zZXRQb3NpdGlvbigwLCBidG5ZKS5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRFbmRPdmVybGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICB0aGlzLmVuZENvbnRhaW5lci5zZXRQb3NpdGlvbihMLncgKiAwLjUsIEwuaCAqIDAuNSk7XG4gICAgY29uc3QgZGltID0gdGhpcy5lbmRDb250YWluZXIuZ2V0RGF0YSgnZGltJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgICBkaW0uc2V0U2l6ZShMLncsIEwuaCk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKDQzMCwgTC53IC0gMzIpO1xuICAgIGNvbnN0IGNhcmRIID0gMzcwO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmVuZENvbnRhaW5lci5nZXREYXRhKCdjYXJkJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGNhcmQuY2xlYXIoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweDIzMTcwZCwgMC45NCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMywgMHhkOGE4NTUsIDAuOTUpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KC1jYXJkVyAqIDAuNSwgLWNhcmRIICogMC41LCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAqIDAuNSwgLWNhcmRIICogMC41LCBjYXJkVywgY2FyZEgsIDE4KTtcblxuICAgIGNvbnN0IHJldHJ5R2Z4ID0gdGhpcy5lbmRDb250YWluZXIuZ2V0RGF0YSgncmV0cnlHZngnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgcmV0cnlHZnguY2xlYXIoKTtcbiAgICByZXRyeUdmeC5maWxsU3R5bGUoMHgzYTdkNDQsIDEpO1xuICAgIHJldHJ5R2Z4LmxpbmVTdHlsZSgyLCAweGZmZTQ5ZSwgMSk7XG4gICAgcmV0cnlHZnguZmlsbFJvdW5kZWRSZWN0KC0xMDUsIDcwLCAyMTAsIDUyLCAxMyk7XG4gICAgcmV0cnlHZnguc3Ryb2tlUm91bmRlZFJlY3QoLTEwNSwgNzAsIDIxMCwgNTIsIDEzKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5jbGVhckR5bmFtaWNTcHJpdGVzKCk7XG4gICAgdGhpcy5zaW0uc3RhcnROZXdSdW4oKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZW5kQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnZ3VhcmRfb3BlbicsIDAuNDUpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Vhc29uX3NoaWZ0JywgMC4zNSk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLmxheW91dC50cnVua1gsIHRoaXMubGF5b3V0LnRydW5rVG9wICsgNjAsICdQdW1wIFdhdGVyIHRvIDEwMG0hJywgJyNkOWZmY2InKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEeW5hbWljU3ByaXRlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5kcm9wbGV0U3ByaXRlcy52YWx1ZXMoKSkgcy5kZXN0cm95KCk7XG4gICAgdGhpcy5kcm9wbGV0U3ByaXRlcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnBlc3RTcHJpdGVzLnZhbHVlcygpKSBzLmRlc3Ryb3koKTtcbiAgICB0aGlzLnBlc3RTcHJpdGVzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMubWluZXJhbFNwcml0ZXMudmFsdWVzKCkpIHMuZGVzdHJveSgpO1xuICAgIHRoaXMubWluZXJhbFNwcml0ZXMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbG9hdGluZ1RleHRzKSBmLnRleHQuZGVzdHJveSgpO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gIH1cblxuICBwcml2YXRlIGNoZWNrV29ybGRUYXAocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICAvLyBDaGVjayBFbWJvbGlzbSBCdWJibGVzIGFsb25nIHh5bGVtXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuc2ltLnN0YXRlLmVtYm9saXNtcykge1xuICAgICAgY29uc3QgYnggPSBMLnh5bGVtWDtcbiAgICAgIGNvbnN0IGJ5ID0gTC50cnVua0JvdHRvbSAtIGIueU5vcm0gKiBMLnRydW5rSDtcbiAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHB4LCBweSwgYngsIGJ5KSA8IDM4KSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU2ltRXZlbnRzKHRoaXMuc2ltLnRhcEVtYm9saXNtKGIuaWQpKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2ltRXZlbnRzKGV2ZW50czogU2ltRXZlbnRbXSk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBmb3IgKGNvbnN0IGV2IG9mIGV2ZW50cykge1xuICAgICAgc3dpdGNoIChldi50eXBlKSB7XG4gICAgICAgIGNhc2UgJ2d1YXJkX3RvZ2dsZSc6XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KGV2LnZhbHVlID8gJ2d1YXJkX29wZW4nIDogJ2d1YXJkX2Nsb3NlJywgMC41KTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKFxuICAgICAgICAgICAgTC5ndWFyZFgsXG4gICAgICAgICAgICBMLmd1YXJkWSxcbiAgICAgICAgICAgIGV2LnZhbHVlID8gMHg3NGQ0ZmYgOiAweGM2ZTI4YSxcbiAgICAgICAgICAgIDhcbiAgICAgICAgICApO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdwdWxzZV93YXZlJzpcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3B1bHNlX3dob29zaCcsIDAuMzUpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdzdWdhcl9kZWxpdmVyZWQnOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3VnYXJfY2hpbWUnLCAwLjUyKTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKEwucGhsb2VtWCwgTC50cnVua0JvdHRvbSwgMHhmZmQzNWMsIDEwKTtcbiAgICAgICAgICBpZiAoZXYubGFiZWwpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoTC5waGxvZW1YLCBMLnRydW5rQm90dG9tIC0gMTYsIGV2LmxhYmVsLCAnI2ZmZTc4NScpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnbWluZXJhbF9hYnNvcmJlZCc6IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ21pbmVyYWxfcGlja3VwJywgMC41NSk7XG4gICAgICAgICAgY29uc3QgbXggPSBMLnRydW5rWCArIChldi54Tm9ybSA/PyAwKSAqIEwudHJ1bmtXICogMC43MjtcbiAgICAgICAgICBjb25zdCBteSA9IEwuc29pbFRvcCArIDE4ICsgKGV2LnlOb3JtID8/IDAuNCkgKiBNYXRoLm1pbig3MiwgTC5oIC0gTC5zb2lsVG9wIC0gMzYpO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3MobXgsIG15LCAweDUyZjJjOCwgMTIpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobXgsIG15IC0gMTIsIGV2LmxhYmVsID8/ICcrTWluZXJhbCEnLCAnIzdkZmZlMCcpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICAgIGNhc2UgJ3Blc3RfYmxvY2tlZCc6IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3Blc3Rfc3F1aXNoJywgMC41OCk7XG4gICAgICAgICAgY29uc3QgcHkgPSBMLnRydW5rQm90dG9tIC0gKGV2LnlOb3JtID8/IDAuNSkgKiBMLnRydW5rSDtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKEwucGhsb2VtWCArIDI2LCBweSwgMHhmZmIzNDcsIDEyKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KEwucGhsb2VtWCArIDM0LCBweSAtIDE0LCBldi5sYWJlbCA/PyAnQmxvY2tlZCEnLCAnI2ZmZDg3YScpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICAgIGNhc2UgJ3Blc3RfaGl0Jzoge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgncGVzdF9zcXVpc2gnLCAwLjM4KTtcbiAgICAgICAgICBjb25zdCBweSA9IEwudHJ1bmtCb3R0b20gLSAoZXYueU5vcm0gPz8gMC41KSAqIEwudHJ1bmtIO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3MoTC5waGxvZW1YICsgMzIsIHB5LCAweGZmZTBhMywgNik7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChMLnBobG9lbVggKyAzMiwgcHkgLSAxMCwgJ0NyYWNrIScsICcjZmZmMmMyJyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgY2FzZSAnYnViYmxlX3dhcm4nOlxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnYnViYmxlX3dhcm4nLCAwLjMyKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnZW1ib2xpc21fZm9ybWVkJzoge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZW1ib2xpc21fcG9wJywgMC42KTtcbiAgICAgICAgICBjb25zdCBieSA9IEwudHJ1bmtCb3R0b20gLSAoZXYueU5vcm0gPz8gMC41KSAqIEwudHJ1bmtIO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3MoTC54eWxlbVgsIGJ5LCAweGZmOGE2NSwgMTApO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoTC54eWxlbVgsIGJ5IC0gMTYsICdBaXIgQnViYmxlIScsICcjZmZhZDg1Jyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgY2FzZSAnZW1ib2xpc21fY2xlYXJlZCc6IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2d1YXJkX29wZW4nLCAwLjUpO1xuICAgICAgICAgIGNvbnN0IGJ5ID0gTC50cnVua0JvdHRvbSAtIChldi55Tm9ybSA/PyAwLjUpICogTC50cnVua0g7XG4gICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhMLnh5bGVtWCwgYnksIDB4NmVjYmZmLCAxMCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChMLnh5bGVtWCwgYnkgLSAxMiwgZXYubGFiZWwgPz8gJ0NsZWFyZWQhJywgJyM5Y2UzZmYnKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBjYXNlICdzZWFzb25fY2hhbmdlJzpcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlYXNvbl9zaGlmdCcsIDAuNSk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChMLnRydW5rWCwgTC50cnVua1RvcCArIDUwLCBldi5sYWJlbCA/PyAnTmV3IFNlYXNvbicsICcjZmZmNGJkJyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2dhbWVvdmVyJzpcbiAgICAgICAgY2FzZSAndmljdG9yeSc6XG4gICAgICAgICAgdm9pZCBzYXZlSGlnaFNjb3JlKHRoaXMuc2ltLnN0YXRlLmhpZ2hTY29yZSk7XG4gICAgICAgICAgdGhpcy5zaG93RW5kT3ZlcmxheShldi50eXBlID09PSAndmljdG9yeScpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0VuZE92ZXJsYXkodmljdG9yeTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICB0aGlzLmVuZFRpdGxlVGV4dC5zZXRUZXh0KHZpY3RvcnkgPyAnMTAwbSBHSUFOVCBSRURXT09EIScgOiAnQ0FOT1BZIFdJTFRFRCcpO1xuICAgIHRoaXMuZW5kVGl0bGVUZXh0LnNldENvbG9yKHZpY3RvcnkgPyAnI2ZmZTg5OScgOiAnI2ZmYjA5NicpO1xuICAgIHRoaXMuZW5kU3RhdHNUZXh0LnNldFRleHQoXG4gICAgICBgSGVpZ2h0IFJlYWNoZWQ6ICR7cy5oZWlnaHRNZXRlcnMudG9GaXhlZCgxKX0gbVxcbmAgK1xuICAgICAgICBgU2NvcmU6ICR7cy5zY29yZX0gICBcdTAwQjcgICBCZXN0OiAke3MuaGlnaFNjb3JlfVxcbmAgK1xuICAgICAgICBgU3VnYXJzIERlbGl2ZXJlZDogJHtzLnN1Z2Fyc0RlbGl2ZXJlZH1cXG5gICtcbiAgICAgICAgYFBlc3RzIEJsb2NrZWQ6ICR7cy5wZXN0c0Jsb2NrZWR9ICAgXHUwMEI3ICAgTWluZXJhbHM6ICR7cy5taW5lcmFsc0Fic29yYmVkfWBcbiAgICApO1xuICAgIHRoaXMuZW5kQ29udGludWVCdG4uc2V0VmlzaWJsZSh2aWN0b3J5KTtcbiAgICB0aGlzLmVuZENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMWMxNDBiJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wdXNoKHsgdGV4dDogdHh0LCB2eTogLTM0LCBsaWZlOiAxLjE1LCBtYXhMaWZlOiAxLjE1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA4NTtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIHJhZGl1czogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuMCxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGxpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgbWF4TGlmZTogMC43LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsS2V5Ym9hcmRBbmRHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcblxuICAgIGlmICh0aGlzLmtleU0gJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5TSkpIHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmh1ZFRleHRzLm11dGVCdG5UeHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJyk7XG4gICAgfVxuXG4gICAgaWYgKHMuc2NyZWVuID09PSAndGl0bGUnIHx8IHMuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHMuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIGlmIChcbiAgICAgICAgKHRoaXMua2V5U3BhY2UgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5U3BhY2UpKSB8fFxuICAgICAgICAodGhpcy5rZXlFbnRlciAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlFbnRlcikpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5zdGFydFJ1bigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoXG4gICAgICAgICh0aGlzLmtleVNwYWNlICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVNwYWNlKSkgfHxcbiAgICAgICAgKHRoaXMua2V5VyAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlXKSkgfHxcbiAgICAgICAgKHRoaXMua2V5VXAgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5VXApKVxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5oYW5kbGVTaW1FdmVudHModGhpcy5zaW0udG9nZ2xlU3RvbWF0YSgpKTtcbiAgICAgIH1cbiAgICAgIGlmIChcbiAgICAgICAgKHRoaXMua2V5UyAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlTKSkgfHxcbiAgICAgICAgKHRoaXMua2V5RG93biAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlEb3duKSlcbiAgICAgICkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlU2ltRXZlbnRzKHRoaXMuc2ltLnRhcE5lYXJlc3RNaW5lcmFsKCkpO1xuICAgICAgfVxuICAgICAgaWYgKFxuICAgICAgICAodGhpcy5rZXlFICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleUUpKSB8fFxuICAgICAgICAodGhpcy5rZXlSaWdodCAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlSaWdodCkpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmhhbmRsZVNpbUV2ZW50cyh0aGlzLnNpbS50YXBOZWFyZXN0UGVzdCgpKTtcbiAgICAgIH1cbiAgICAgIGlmIChcbiAgICAgICAgKHRoaXMua2V5USAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlRKSkgfHxcbiAgICAgICAgKHRoaXMua2V5TGVmdCAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlMZWZ0KSlcbiAgICAgICkge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlU2ltRXZlbnRzKHRoaXMuc2ltLnRhcE5lYXJlc3RFbWJvbGlzbSgpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBHYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgYnRucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBidG5zW2lkeF0gJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF07XG4gICAgICBpZiAocy5zY3JlZW4gIT09ICdwbGF5aW5nJyAmJiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpKSB7XG4gICAgICAgIHRoaXMuc3RhcnRSdW4oKTtcbiAgICAgIH0gZWxzZSBpZiAocy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAoanVzdFByZXNzZWQoMCkpIHRoaXMuaGFuZGxlU2ltRXZlbnRzKHRoaXMuc2ltLnRvZ2dsZVN0b21hdGEoKSk7XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgxKSkgdGhpcy5oYW5kbGVTaW1FdmVudHModGhpcy5zaW0udGFwTmVhcmVzdFBlc3QoKSk7XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgyKSkgdGhpcy5oYW5kbGVTaW1FdmVudHModGhpcy5zaW0udGFwTmVhcmVzdE1pbmVyYWwoKSk7XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgzKSkgdGhpcy5oYW5kbGVTaW1FdmVudHModGhpcy5zaW0udGFwTmVhcmVzdEVtYm9saXNtKCkpO1xuICAgICAgfVxuICAgICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBidG5zO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wb2xsS2V5Ym9hcmRBbmRHYW1lcGFkKCk7XG5cbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgICBjb25zdCBldmVudHMgPSB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICAgIHRoaXMuaGFuZGxlU2ltRXZlbnRzKGV2ZW50cyk7XG4gICAgICB0aGlzLnVwZGF0ZVZpc3VhbEVmZmVjdHMoZHQpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICB0aGlzLmRyYXdIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVmlzdWFsRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdUZXh0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZiA9IHRoaXMuZmxvYXRpbmdUZXh0c1tpXTtcbiAgICAgIGYubGlmZSAtPSBkdDtcbiAgICAgIGYudGV4dC55ICs9IGYudnkgKiBkdDtcbiAgICAgIGYudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCBmLmxpZmUgLyBmLm1heExpZmUpKTtcbiAgICAgIGlmIChmLmxpZmUgPD0gMCkge1xuICAgICAgICBmLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHNwLmxpZmUgLT0gZHQ7XG4gICAgICBzcC54ICs9IHNwLnZ4ICogZHQ7XG4gICAgICBzcC55ICs9IHNwLnZ5ICogZHQ7XG4gICAgICBzcC52eCAqPSAwLjk0O1xuICAgICAgc3AudnkgKj0gMC45NDtcbiAgICAgIGlmIChzcC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ybGQoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBzZWFzb25DZmcgPSBTRUFTT05TW3Muc2Vhc29uXTtcblxuICAgIC8vIFNlYXNvbiAmIGhlYXR3YXZlIGF0bW9zcGhlcmljIHRpbnRcbiAgICBpZiAocy53ZWF0aGVyRXZlbnQgPT09ICdoZWF0d2F2ZScpIHtcbiAgICAgIHRoaXMuc2Vhc29uVGludFJlY3Quc2V0RmlsbFN0eWxlKDB4ZmY2YjJiLCAwLjE2ICsgTWF0aC5zaW4ocy50aW1lICogNCkgKiAwLjAzKTtcbiAgICB9IGVsc2UgaWYgKHMud2VhdGhlckV2ZW50ID09PSAnZnJvc3QnKSB7XG4gICAgICB0aGlzLnNlYXNvblRpbnRSZWN0LnNldEZpbGxTdHlsZSgweDliZDZmZiwgMC4xNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2Vhc29uVGludFJlY3Quc2V0RmlsbFN0eWxlKHNlYXNvbkNmZy50aW50SGV4LCAwLjA5KTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IFh5bGVtIChsZWZ0LCBzYXBwaGlyZSkgJiBQaGxvZW0gKHJpZ2h0LCBnb2xkZW4gYW1iZXIpIHR1YmVzXG4gICAgdGhpcy5waXBlc0dmeC5jbGVhcigpO1xuXG4gICAgLy8gWHlsZW0gY2hhbm5lbCBob3VzaW5nXG4gICAgY29uc3QgeExlZnQgPSBMLnh5bGVtWCAtIEwucGlwZVcgKiAwLjU7XG4gICAgdGhpcy5waXBlc0dmeC5maWxsU3R5bGUoMHgwYzI3NDcsIDAuODYpO1xuICAgIHRoaXMucGlwZXNHZnguZmlsbFJvdW5kZWRSZWN0KHhMZWZ0LCBMLnRydW5rVG9wLCBMLnBpcGVXLCBMLnRydW5rSCwgMTApO1xuICAgIC8vIEx1bWlub3VzIHNhcHBoaXJlIHN0cmVhbSBmaWxsXG4gICAgY29uc3QgeHlsZW1BbHBoYSA9IDAuMjUgKyBzLnh5bGVtRmxvdyAqIDAuNTtcbiAgICB0aGlzLnBpcGVzR2Z4LmZpbGxTdHlsZSgweDI4OTBmZiwgeHlsZW1BbHBoYSk7XG4gICAgdGhpcy5waXBlc0dmeC5maWxsUm91bmRlZFJlY3QoeExlZnQgKyA0LCBMLnRydW5rVG9wICsgNCwgTC5waXBlVyAtIDgsIEwudHJ1bmtIIC0gOCwgNyk7XG4gICAgdGhpcy5waXBlc0dmeC5saW5lU3R5bGUoMi41LCAweDdmZDJmZiwgMC43OCk7XG4gICAgdGhpcy5waXBlc0dmeC5zdHJva2VSb3VuZGVkUmVjdCh4TGVmdCwgTC50cnVua1RvcCwgTC5waXBlVywgTC50cnVua0gsIDEwKTtcblxuICAgIC8vIFN1YnRsZSB1cHdhcmQgZmxvdyBjaGV2cm9ucyBpbiBYeWxlbVxuICAgIGNvbnN0IGNoZXZyb25Db3VudCA9IDY7XG4gICAgY29uc3QgeEZsb3dPZmZzZXQgPSAocy50aW1lICogKDAuMjUgKyBzLnh5bGVtRmxvdyAqIDAuOSkpICUgMTtcbiAgICB0aGlzLnBpcGVzR2Z4LmxpbmVTdHlsZSgyLCAweGI4ZWJmZiwgMC4zNSArIHMueHlsZW1GbG93ICogMC4zNSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjaGV2cm9uQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9ICgoaSAvIGNoZXZyb25Db3VudCkgKyB4Rmxvd09mZnNldCkgJSAxO1xuICAgICAgY29uc3QgY3kgPSBMLnRydW5rQm90dG9tIC0gZnJhYyAqIEwudHJ1bmtIO1xuICAgICAgdGhpcy5waXBlc0dmeC5saW5lQmV0d2VlbihMLnh5bGVtWCAtIDcsIGN5ICsgNSwgTC54eWxlbVgsIGN5IC0gMyk7XG4gICAgICB0aGlzLnBpcGVzR2Z4LmxpbmVCZXR3ZWVuKEwueHlsZW1YLCBjeSAtIDMsIEwueHlsZW1YICsgNywgY3kgKyA1KTtcbiAgICB9XG5cbiAgICAvLyBQaGxvZW0gY2hhbm5lbCBob3VzaW5nXG4gICAgY29uc3QgcExlZnQgPSBMLnBobG9lbVggLSBMLnBpcGVXICogMC41O1xuICAgIHRoaXMucGlwZXNHZnguZmlsbFN0eWxlKDB4NDIyNjA4LCAwLjg2KTtcbiAgICB0aGlzLnBpcGVzR2Z4LmZpbGxSb3VuZGVkUmVjdChwTGVmdCwgTC50cnVua1RvcCwgTC5waXBlVywgTC50cnVua0gsIDEwKTtcbiAgICAvLyBMdW1pbm91cyBnb2xkZW4gYW1iZXIgc3RyZWFtIGZpbGxcbiAgICBjb25zdCBwaGxvZW1BbHBoYSA9IDAuMjUgKyBzLnBobG9lbUZsb3cgKiAwLjUyO1xuICAgIHRoaXMucGlwZXNHZnguZmlsbFN0eWxlKDB4ZjVhOTIyLCBwaGxvZW1BbHBoYSk7XG4gICAgdGhpcy5waXBlc0dmeC5maWxsUm91bmRlZFJlY3QocExlZnQgKyA0LCBMLnRydW5rVG9wICsgNCwgTC5waXBlVyAtIDgsIEwudHJ1bmtIIC0gOCwgNyk7XG4gICAgdGhpcy5waXBlc0dmeC5saW5lU3R5bGUoMi41LCAweGZmZTA4MiwgMC44KTtcbiAgICB0aGlzLnBpcGVzR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHBMZWZ0LCBMLnRydW5rVG9wLCBMLnBpcGVXLCBMLnRydW5rSCwgMTApO1xuXG4gICAgLy8gU2lldmUtcGxhdGUgaG9yaXpvbnRhbCBiYXJzIGluIFBobG9lbVxuICAgIHRoaXMucGlwZXNHZngubGluZVN0eWxlKDEuNSwgMHhmZmU4YTMsIDAuMzIpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgNzsgaSsrKSB7XG4gICAgICBjb25zdCBzeSA9IEwudHJ1bmtUb3AgKyAoTC50cnVua0ggKiBpKSAvIDc7XG4gICAgICB0aGlzLnBpcGVzR2Z4LmxpbmVCZXR3ZWVuKHBMZWZ0ICsgNSwgc3ksIHBMZWZ0ICsgTC5waXBlVyAtIDUsIHN5KTtcbiAgICB9XG5cbiAgICAvLyBMaXZlIGhlaWdodCBtYXJrZXIgb24gdGhlIGxlZnQgZWRnZSBvZiB0cnVua1xuICAgIHRoaXMuaGVpZ2h0TWFya2VyR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgaEZyYWMgPSBNYXRoLm1pbigxLCBzLmhlaWdodE1ldGVycyAvIDEwMCk7XG4gICAgY29uc3QgbWFya2VyWSA9IEwudHJ1bmtCb3R0b20gLSBoRnJhYyAqIEwudHJ1bmtIO1xuICAgIGNvbnN0IGVkZ2VYID0gTC50cnVua1ggLSBMLnRydW5rVyAqIDAuNTtcbiAgICB0aGlzLmhlaWdodE1hcmtlckdmeC5maWxsU3R5bGUoMHg3ZWZmOWIsIDEpO1xuICAgIHRoaXMuaGVpZ2h0TWFya2VyR2Z4LmZpbGxUcmlhbmdsZShlZGdlWCArIDIsIG1hcmtlclksIGVkZ2VYIC0gMTAsIG1hcmtlclkgLSA2LCBlZGdlWCAtIDEwLCBtYXJrZXJZICsgNik7XG5cbiAgICAvLyBHdWFyZCBDZWxscyB2aXN1YWwgc3RhdGUgJiB0cmFuc3BpcmF0aW9uIGdsb3dcbiAgICB0aGlzLmd1YXJkU3ByaXRlLnNldEZyYW1lKHMuc3RvbWF0YU9wZW4gPyAwIDogMSk7XG4gICAgdGhpcy5ndWFyZExhYmVsLnNldFRleHQocy5zdG9tYXRhT3BlbiA/ICdTVE9NQVRBIE9QRU4nIDogJ1NUT01BVEEgQ0xPU0VEJyk7XG4gICAgdGhpcy5ndWFyZExhYmVsLnNldENvbG9yKHMuc3RvbWF0YU9wZW4gPyAnI2M4ZmZkYycgOiAnI2ZmZDhhOCcpO1xuXG4gICAgdGhpcy5ndWFyZEdsb3dHZnguY2xlYXIoKTtcbiAgICBjb25zdCByaW5nUiA9IEwuZ3VhcmRTaXplICogMC41NjtcbiAgICBpZiAocy5zdG9tYXRhT3Blbikge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjIyICsgTWF0aC5zaW4ocy50aW1lICogNSkgKiAwLjA4O1xuICAgICAgdGhpcy5ndWFyZEdsb3dHZnguZmlsbFN0eWxlKDB4NzVlOGZmLCBwdWxzZSk7XG4gICAgICB0aGlzLmd1YXJkR2xvd0dmeC5maWxsQ2lyY2xlKEwuZ3VhcmRYLCBMLmd1YXJkWSwgcmluZ1IgKyA2KTtcbiAgICAgIHRoaXMuZ3VhcmRHbG93R2Z4LmxpbmVTdHlsZSgyLjUsIDB4YThmNWZmLCAwLjg1KTtcbiAgICAgIHRoaXMuZ3VhcmRHbG93R2Z4LnN0cm9rZUNpcmNsZShMLmd1YXJkWCwgTC5ndWFyZFksIHJpbmdSKTtcbiAgICAgIC8vIFJpc2luZyB0cmFuc3BpcmF0aW9uIG1pc3QgYmVhZHMgYWJvdmUgZ3VhcmQgY2VsbHNcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHBoYXNlID0gKHMudGltZSAqIDAuOSArIGkgKiAwLjI1KSAlIDE7XG4gICAgICAgIGNvbnN0IHZ5ID0gTC5ndWFyZFkgLSByaW5nUiAqIDAuNSAtIHBoYXNlICogMzQ7XG4gICAgICAgIGNvbnN0IHZ4ID0gTC5ndWFyZFggKyBNYXRoLnNpbihzLnRpbWUgKiAzICsgaSAqIDEuOSkgKiAxNDtcbiAgICAgICAgdGhpcy5ndWFyZEdsb3dHZnguZmlsbFN0eWxlKDB4YzhmNGZmLCAoMSAtIHBoYXNlKSAqIDAuNzUpO1xuICAgICAgICB0aGlzLmd1YXJkR2xvd0dmeC5maWxsQ2lyY2xlKHZ4LCB2eSwgMy41ICogKDEgLSBwaGFzZSAqIDAuNCkpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmd1YXJkR2xvd0dmeC5maWxsU3R5bGUoMHgyYTFkMTAsIDAuNTUpO1xuICAgICAgdGhpcy5ndWFyZEdsb3dHZnguZmlsbENpcmNsZShMLmd1YXJkWCwgTC5ndWFyZFksIHJpbmdSKTtcbiAgICAgIHRoaXMuZ3VhcmRHbG93R2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZjJiYTY2LCAwLjgpO1xuICAgICAgdGhpcy5ndWFyZEdsb3dHZnguc3Ryb2tlQ2lyY2xlKEwuZ3VhcmRYLCBMLmd1YXJkWSwgcmluZ1IpO1xuICAgIH1cblxuICAgIC8vIFN5bmMgRHJvcGxldHMgKHdhdGVyLCBtaW5lcmFsX3dhdGVyLCBzdWdhcilcbiAgICB0aGlzLnN5bmNEcm9wbGV0cyhzLmRyb3BsZXRzKTtcblxuICAgIC8vIFN5bmMgU29pbCBNaW5lcmFsc1xuICAgIHRoaXMuc3luY01pbmVyYWxzKHMubWluZXJhbHMpO1xuXG4gICAgLy8gU3luYyBJbnZhc2l2ZSBQZXN0c1xuICAgIHRoaXMuc3luY1Blc3RzKHMucGVzdHMpO1xuXG4gICAgLy8gRHJhdyBWRlg6IFB1bHNlIFdhdmVzLCBCdWJibGUgU3RyYWluIEZsaWNrZXJzLCBFbWJvbGlzbXMsIFNwYXJrc1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIC8vIFZpYnJhbnQgcHVsc2Ugd2F2ZXMgcmlwcGxpbmcgdGhyb3VnaCB0aGUgdHJ1bmtcbiAgICBmb3IgKGNvbnN0IHAgb2Ygcy5wdWxzZXMpIHtcbiAgICAgIGNvbnN0IHB5ID0gTC50cnVua0JvdHRvbSAtIHAueU5vcm0gKiBMLnRydW5rSDtcbiAgICAgIGNvbnN0IGNvbG9yID0gcC5jb2xvciA9PT0gJ3NhcHBoaXJlJyA/IDB4NWNjOGZmIDogcC5jb2xvciA9PT0gJ3RlYWwnID8gMHg1MmZmZDIgOiAweGZmZDc1ZTtcbiAgICAgIGNvbnN0IGN4ID0gcC5jb2xvciA9PT0gJ2dvbGQnID8gTC5waGxvZW1YIDogTC54eWxlbVg7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg0LCBjb2xvciwgMC43NSAqIHAuc3RyZW5ndGgpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIEwucGlwZVcgKiAwLjU4LCBweSAtIDEwLCBMLnBpcGVXICogMS4xNiwgMjAsIDkpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoY29sb3IsIDAuMjIgKiBwLnN0cmVuZ3RoKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gTC5waXBlVyAqIDAuNSwgcHkgLSA4LCBMLnBpcGVXLCAxNiwgNyk7XG4gICAgfVxuXG4gICAgLy8gQnViYmxlIHN0cmFpbiB3YXJuaW5nIGZsaWNrZXJzIGluIFh5bGVtIHVuZGVyIGhpZ2ggdGVuc2lvbiFcbiAgICBpZiAocy5zdHJhaW5XYXJuaW5nID4gMC4wNSkge1xuICAgICAgY29uc3QgZmxpY2tlciA9IDAuNDUgKyAwLjU1ICogTWF0aC5hYnMoTWF0aC5zaW4ocy50aW1lICogMTgpKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMsIDB4ZmY2ZTQwLCBzLnN0cmFpbldhcm5pbmcgKiBmbGlja2VyICogMC45KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgIEwueHlsZW1YIC0gTC5waXBlVyAqIDAuNTQsXG4gICAgICAgIEwudHJ1bmtUb3AgKyAyLFxuICAgICAgICBMLnBpcGVXICogMS4wOCxcbiAgICAgICAgTC50cnVua0ggLSA0LFxuICAgICAgICAxMFxuICAgICAgKTtcbiAgICAgIC8vIFNoaW1tZXJpbmcgbWljcm8tY2F2aXRhdGlvbiBhcmNzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgICBjb25zdCB5T2ZmID0gKChpICogMC4xOSArIHMudGltZSAqIDAuNykgJSAwLjg4KSArIDAuMDY7XG4gICAgICAgIGNvbnN0IGN5ID0gTC50cnVua0JvdHRvbSAtIHlPZmYgKiBMLnRydW5rSDtcbiAgICAgICAgY29uc3QgY3ggPSBMLnh5bGVtWCArIE1hdGguc2luKHMudGltZSAqIDI0ICsgaSAqIDMpICogKEwucGlwZVcgKiAwLjI4KTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZmYwZDEsIHMuc3RyYWluV2FybmluZyAqIGZsaWNrZXIgKiAwLjc1KTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKGN4LCBjeSwgMyArIHMuc3RyYWluV2FybmluZyAqIDMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEVtYm9saXNtIEFpciBCdWJibGVzIGJsb2NraW5nIFh5bGVtXG4gICAgZm9yIChjb25zdCBiIG9mIHMuZW1ib2xpc21zKSB7XG4gICAgICB0aGlzLmRyYXdFbWJvbGlzbUJ1YmJsZShiKTtcbiAgICB9XG5cbiAgICAvLyBTcGFya3NcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHNwLmxpZmUgLyBzcC5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHNwLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoc3AueCwgc3AueSwgc3AucmFkaXVzICogYWxwaGEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VtYm9saXNtQnViYmxlKGI6IEVtYm9saXNtQnViYmxlKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGJ4ID0gTC54eWxlbVg7XG4gICAgY29uc3QgYnkgPSBMLnRydW5rQm90dG9tIC0gYi55Tm9ybSAqIEwudHJ1bmtIO1xuICAgIGNvbnN0IHIgPSAoMTIgKyBiLnNldmVyaXR5ICogMTEpICsgTWF0aC5zaW4oYi5waGFzZSkgKiAyO1xuXG4gICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZmVmZTAsIDAuODIpO1xuICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShieCwgYnksIHIpO1xuICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMsIDB4ZmY1YTM2LCAwLjk1KTtcbiAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShieCwgYnksIHIpO1xuICAgIC8vIFNwZWN1bGFyIGJ1YmJsZSBoaWdobGlnaHRcbiAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoYnggLSByICogMC4zMiwgYnkgLSByICogMC4zMiwgciAqIDAuMjQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jRHJvcGxldHMoZHJvcGxldHM6IERyb3BsZXRFbnRpdHlbXSk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBhbGl2ZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuXG4gICAgZm9yIChjb25zdCBkIG9mIGRyb3BsZXRzKSB7XG4gICAgICBhbGl2ZUlkcy5hZGQoZC5pZCk7XG4gICAgICBsZXQgc3AgPSB0aGlzLmRyb3BsZXRTcHJpdGVzLmdldChkLmlkKTtcbiAgICAgIGlmICghc3ApIHtcbiAgICAgICAgY29uc3Qga2V5ID0gZC5raW5kID09PSAnc3VnYXInID8gJ3N1Z2FyX2Ryb3AnIDogJ3dhdGVyX2Ryb3BsZXQnO1xuICAgICAgICBzcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGtleSkuc2V0RGVwdGgoOCk7XG4gICAgICAgIGlmIChkLmtpbmQgPT09ICdtaW5lcmFsX3dhdGVyJykge1xuICAgICAgICAgIHNwLnNldFRpbnQoMHg2NGZmZGEpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZHJvcGxldFNwcml0ZXMuc2V0KGQuaWQsIHNwKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGJhc2VYID0gZC5raW5kID09PSAnc3VnYXInID8gTC5waGxvZW1YIDogTC54eWxlbVg7XG4gICAgICBjb25zdCB4ID0gYmFzZVggKyBkLmxhbmUgKiAoTC5waXBlVyAqIDAuMjgpO1xuICAgICAgY29uc3QgeSA9IEwudHJ1bmtCb3R0b20gLSBkLnlOb3JtICogTC50cnVua0g7XG4gICAgICBjb25zdCB0YXJnZXRQeCA9IE1hdGgubWF4KDE2LCBMLnBpcGVXICogMC41MikgKiBkLnNpemU7XG4gICAgICBzcC5zZXRQb3NpdGlvbih4LCB5KS5zZXRTY2FsZSh0YXJnZXRQeCAvIDI1Nik7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIHNwXSBvZiB0aGlzLmRyb3BsZXRTcHJpdGVzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhbGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHNwLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5kcm9wbGV0U3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY01pbmVyYWxzKG1pbmVyYWxzOiBTb2lsTWluZXJhbFtdKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGFsaXZlSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgY29uc3Qgc29pbEggPSBNYXRoLm1pbig3MiwgTWF0aC5tYXgoMzYsIEwuaCAtIEwuc29pbFRvcCAtIDMyKSk7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgbWluZXJhbHMpIHtcbiAgICAgIGFsaXZlSWRzLmFkZChtLmlkKTtcbiAgICAgIGxldCBzcCA9IHRoaXMubWluZXJhbFNwcml0ZXMuZ2V0KG0uaWQpO1xuICAgICAgaWYgKCFzcCkge1xuICAgICAgICBzcCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKDAsIDAsICdtaW5lcmFsX2NyeXN0YWwnKVxuICAgICAgICAgIC5zZXREZXB0aCgxMylcbiAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBjb25zdCBtaW5lcmFsSWQgPSBtLmlkO1xuICAgICAgICBzcC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgICBwb2ludGVyLmV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZVNpbUV2ZW50cyh0aGlzLnNpbS50YXBNaW5lcmFsKG1pbmVyYWxJZCkpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5taW5lcmFsU3ByaXRlcy5zZXQobS5pZCwgc3ApO1xuICAgICAgfVxuICAgICAgY29uc3QgeCA9IEwudHJ1bmtYICsgbS54Tm9ybSAqIE1hdGgubWluKEwudHJ1bmtXICogMC43MiwgTC53ICogMC4zNik7XG4gICAgICBjb25zdCB5ID0gTC5zb2lsVG9wICsgMTggKyBtLnlOb3JtICogc29pbEg7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbihtLnB1bHNlUGhhc2UpICogMC4xO1xuICAgICAgY29uc3QgcHhTaXplID0gTC5pc0NvbXBhY3QgPyA0MiA6IDQ4O1xuICAgICAgc3Auc2V0UG9zaXRpb24oeCwgeSkuc2V0U2NhbGUoKHB4U2l6ZSAvIDI1NikgKiBwdWxzZSk7XG4gICAgICBzcC5zZXRBbHBoYShNYXRoLm1pbigxLCBtLnR0bCAqIDEuMikpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgW2lkLCBzcF0gb2YgdGhpcy5taW5lcmFsU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWxpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICBzcC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMubWluZXJhbFNwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNQZXN0cyhwZXN0czogUGVzdEVudGl0eVtdKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGFsaXZlSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgcGVzdHMpIHtcbiAgICAgIGFsaXZlSWRzLmFkZChwLmlkKTtcbiAgICAgIGxldCBzcCA9IHRoaXMucGVzdFNwcml0ZXMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCFzcCkge1xuICAgICAgICBjb25zdCBrZXkgPSBwLmtpbmQgPT09ICdiZWV0bGUnID8gJ2JlZXRsZV9wZXN0JyA6ICdhcGhpZF9wZXN0JztcbiAgICAgICAgc3AgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZSgwLCAwLCBrZXkpXG4gICAgICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIGNvbnN0IHBlc3RJZCA9IHAuaWQ7XG4gICAgICAgIHNwLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICAgIHBvaW50ZXIuZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlU2ltRXZlbnRzKHRoaXMuc2ltLnRhcFBlc3QocGVzdElkKSk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnBlc3RTcHJpdGVzLnNldChwLmlkLCBzcCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxhdGNoWCA9IEwucGhsb2VtWCArIEwucGlwZVcgKiAwLjU1O1xuICAgICAgY29uc3Qgc3RhcnRYID0gTWF0aC5taW4oTC53IC0gMzQsIEwudHJ1bmtYICsgTC50cnVua1cgKiAwLjUgKyAoTC5pc0NvbXBhY3QgPyA1OCA6IDExNSkpO1xuICAgICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkxpbmVhcihsYXRjaFgsIHN0YXJ0WCwgcC5kaXN0YW5jZSk7XG4gICAgICBjb25zdCB5ID0gTC50cnVua0JvdHRvbSAtIHAueU5vcm0gKiBMLnRydW5rSCArIE1hdGguc2luKHAud29iYmxlUGhhc2UpICogMztcbiAgICAgIGNvbnN0IHB4VyA9IHAua2luZCA9PT0gJ2JlZXRsZScgPyAoTC5pc0NvbXBhY3QgPyA1NCA6IDY0KSA6IChMLmlzQ29tcGFjdCA/IDQ2IDogNTQpO1xuICAgICAgc3Auc2V0UG9zaXRpb24oeCwgeSkuc2V0U2NhbGUocHhXIC8gMjU2KTtcbiAgICAgIC8vIFNsaWdodCByZWQgd2FybmluZyB0aW50IHdoZW4gYWN0aXZlbHkgY2hld2luZyBwaGxvZW1cbiAgICAgIGlmIChwLmRpc3RhbmNlIDw9IDAuMDUpIHtcbiAgICAgICAgc3Auc2V0VGludCgweGZmYzA5OSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcC5jbGVhclRpbnQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgc3BdIG9mIHRoaXMucGVzdFNwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFsaXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3AuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBlc3RTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG4gICAgY29uc3QgdCA9IHRoaXMuaHVkVGV4dHM7XG4gICAgY29uc3Qgc2Vhc29uQ2ZnID0gU0VBU09OU1tzLnNlYXNvbl07XG5cbiAgICB0aGlzLmh1ZEdmeC5jbGVhcigpO1xuXG4gICAgaWYgKCFMLmlzQ29tcGFjdCkge1xuICAgICAgLy8gREVTS1RPUCBMQVlPVVQ6IExlZnQgJiBSaWdodCBCb3RhbmljYWwgQ2FyZHNcbiAgICAgIGNvbnN0IHBhZCA9IDE4O1xuICAgICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbigyMzIsIE1hdGgubWF4KDE4NSwgTC53ICogMC4yMSkpO1xuICAgICAgY29uc3QgbGVmdEggPSAyMjg7XG4gICAgICBjb25zdCByaWdodEggPSAyNzg7XG5cbiAgICAgIC8vIExlZnQgQ2FyZFxuICAgICAgdGhpcy5kcmF3Q2FyZChwYWQsIHBhZCwgY2FyZFcsIGxlZnRIKTtcbiAgICAgIHQuaGVpZ2h0VGl0bGUuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihwYWQgKyAxNCwgcGFkICsgMTIpLnNldE9yaWdpbigwLCAwKTtcbiAgICAgIHQuaGVpZ2h0VmFsXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRUZXh0KGAke3MuaGVpZ2h0TWV0ZXJzLnRvRml4ZWQoMSl9IC8gJHtzLnRhcmdldE1ldGVyc30gbWApXG4gICAgICAgIC5zZXRQb3NpdGlvbihwYWQgKyAxNCwgcGFkICsgMjgpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG4gICAgICB0aGlzLmRyYXdNZXRlcihwYWQgKyAxNCwgcGFkICsgNTgsIGNhcmRXIC0gMjgsIDEwLCBzLmhlaWdodE1ldGVycyAvIHMudGFyZ2V0TWV0ZXJzLCAweDY3ZTY3Yik7XG5cbiAgICAgIC8vIFNlYXNvbiBQaWxsXG4gICAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihzZWFzb25DZmcuYmFkZ2VDb2xvcikuY29sb3IsIDAuOTIpO1xuICAgICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KHBhZCArIDE0LCBwYWQgKyA3OCwgY2FyZFcgLSAyOCwgMjYsIDgpO1xuICAgICAgdC5zZWFzb25CYWRnZVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0VGV4dChzZWFzb25DZmcubmFtZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHBhZCArIGNhcmRXICogMC41LCBwYWQgKyA5MSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIC8vIEh5ZHJhdGlvblxuICAgICAgdC5oeWRyYXRpb25MYmwuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihwYWQgKyAxNCwgcGFkICsgMTE2KS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgICB0Lmh5ZHJhdGlvblZhbFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHMuaHlkcmF0aW9uKX0lYClcbiAgICAgICAgLnNldFBvc2l0aW9uKHBhZCArIGNhcmRXIC0gMTQsIHBhZCArIDExNilcbiAgICAgICAgLnNldE9yaWdpbigxLCAwKTtcbiAgICAgIHRoaXMuZHJhd01ldGVyKFxuICAgICAgICBwYWQgKyAxNCxcbiAgICAgICAgcGFkICsgMTM2LFxuICAgICAgICBjYXJkVyAtIDI4LFxuICAgICAgICAxMixcbiAgICAgICAgcy5oeWRyYXRpb24gLyAxMDAsXG4gICAgICAgIHMuaHlkcmF0aW9uIDwgMzAgPyAweGZmNWU0ZCA6IDB4M2ViM2ZmXG4gICAgICApO1xuXG4gICAgICAvLyBYeWxlbSBUZW5zaW9uXG4gICAgICB0LnRlbnNpb25MYmwuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihwYWQgKyAxNCwgcGFkICsgMTYyKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgICB0LnRlbnNpb25WYWxcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFRleHQoYCR7TWF0aC5yb3VuZChzLnRlbnNpb24pfSVgKVxuICAgICAgICAuc2V0UG9zaXRpb24ocGFkICsgY2FyZFcgLSAxNCwgcGFkICsgMTYyKVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDApO1xuICAgICAgY29uc3QgdGVuc2lvbkNvbCA9IHMudGVuc2lvbiA+IDc4ID8gMHhmZjUyMzggOiBzLnRlbnNpb24gPiA1OCA/IDB4ZmZiNzRkIDogMHg2ZmQ4ZmY7XG4gICAgICB0aGlzLmRyYXdNZXRlcihwYWQgKyAxNCwgcGFkICsgMTgyLCBjYXJkVyAtIDI4LCAxMiwgcy50ZW5zaW9uIC8gMTAwLCB0ZW5zaW9uQ29sKTtcbiAgICAgIC8vIERhbmdlciB0aWNrIGF0IDc4JVxuICAgICAgY29uc3QgZGFuZ2VyWCA9IHBhZCArIDE0ICsgKGNhcmRXIC0gMjgpICogMC43ODtcbiAgICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgyLCAweGZmZWY5OSwgMC45NSk7XG4gICAgICB0aGlzLmh1ZEdmeC5saW5lQmV0d2VlbihkYW5nZXJYLCBwYWQgKyAxNzksIGRhbmdlclgsIHBhZCArIDE5Nyk7XG5cbiAgICAgIC8vIFJpZ2h0IENhcmRcbiAgICAgIGNvbnN0IHJ4ID0gTC53IC0gcGFkIC0gY2FyZFc7XG4gICAgICB0aGlzLmRyYXdDYXJkKHJ4LCBwYWQsIGNhcmRXLCByaWdodEgpO1xuICAgICAgdC5zY29yZVRpdGxlLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24ocnggKyAxNCwgcGFkICsgMTIpLnNldE9yaWdpbigwLCAwKTtcbiAgICAgIHQuc2NvcmVWYWxcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFRleHQoYCR7cy5zY29yZX1gKVxuICAgICAgICAuc2V0UG9zaXRpb24ocnggKyAxNCwgcGFkICsgMjgpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICAgIC8vIE11dGUgYnV0dG9uIGluIHRvcC1yaWdodCBvZiBSaWdodCBDYXJkXG4gICAgICBjb25zdCBtdXRlWCA9IHJ4ICsgY2FyZFcgLSA0NDtcbiAgICAgIGNvbnN0IG11dGVZID0gcGFkICsgMzA7XG4gICAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgzYTJhMWIsIDAuOTUpO1xuICAgICAgdGhpcy5odWRHZngubGluZVN0eWxlKDEuNSwgMHhjOWEzNjMsIDAuODUpO1xuICAgICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KG11dGVYIC0gMzIsIG11dGVZIC0gMTQsIDY0LCAyOCwgNyk7XG4gICAgICB0aGlzLmh1ZEdmeC5zdHJva2VSb3VuZGVkUmVjdChtdXRlWCAtIDMyLCBtdXRlWSAtIDE0LCA2NCwgMjgsIDcpO1xuICAgICAgdC5tdXRlQnRuVHh0LnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgdGhpcy5tdXRlQnRuWm9uZS5zZXRQb3NpdGlvbihtdXRlWCwgbXV0ZVkpLnNldFNpemUoNjgsIDMyKTtcblxuICAgICAgLy8gU29pbCBNb2lzdHVyZVxuICAgICAgdC5zb2lsTGJsLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24ocnggKyAxNCwgcGFkICsgNjgpLnNldE9yaWdpbigwLCAwKTtcbiAgICAgIHQuc29pbFZhbFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHMuc29pbE1vaXN0dXJlKX0lYClcbiAgICAgICAgLnNldFBvc2l0aW9uKHJ4ICsgY2FyZFcgLSAxNCwgcGFkICsgNjgpXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG4gICAgICB0aGlzLmRyYXdNZXRlcihyeCArIDE0LCBwYWQgKyA4OCwgY2FyZFcgLSAyOCwgMTIsIHMuc29pbE1vaXN0dXJlIC8gMTAwLCAweDNjZDRhMCk7XG5cbiAgICAgIC8vIFN1Z2FyIFJlc2VydmVzXG4gICAgICB0LnN1Z2FyTGJsLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24ocnggKyAxNCwgcGFkICsgMTE0KS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgICB0LnN1Z2FyVmFsXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRUZXh0KGAke01hdGgucm91bmQocy5zdWdhclJlc2VydmUpfSVgKVxuICAgICAgICAuc2V0UG9zaXRpb24ocnggKyBjYXJkVyAtIDE0LCBwYWQgKyAxMTQpXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG4gICAgICB0aGlzLmRyYXdNZXRlcihyeCArIDE0LCBwYWQgKyAxMzQsIGNhcmRXIC0gMjgsIDEyLCBzLnN1Z2FyUmVzZXJ2ZSAvIDEwMCwgMHhmZmNhM2EpO1xuXG4gICAgICAvLyBIZWF0IC8gU3VuXG4gICAgICB0LmhlYXRMYmwuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihyeCArIDE0LCBwYWQgKyAxNjApLnNldE9yaWdpbigwLCAwKTtcbiAgICAgIHQuaGVhdFZhbFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0VGV4dChgJHtNYXRoLnJvdW5kKDEyICsgcy5oZWF0ICogMC4zKX1cdTAwQjBDYClcbiAgICAgICAgLnNldFBvc2l0aW9uKHJ4ICsgY2FyZFcgLSAxNCwgcGFkICsgMTYwKVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDApO1xuICAgICAgdGhpcy5kcmF3TWV0ZXIoXG4gICAgICAgIHJ4ICsgMTQsXG4gICAgICAgIHBhZCArIDE4MCxcbiAgICAgICAgY2FyZFcgLSAyOCxcbiAgICAgICAgMTIsXG4gICAgICAgIHMuaGVhdCAvIDEwMCxcbiAgICAgICAgcy5oZWF0ID4gNzIgPyAweGZmNGYyYiA6IDB4ZmZhYTQ0XG4gICAgICApO1xuXG4gICAgICAvLyBTdG9tYXRhIEFjdGlvbiBCdXR0b24gaW5zaWRlIFJpZ2h0IENhcmRcbiAgICAgIGNvbnN0IGJ0blggPSByeCArIGNhcmRXICogMC41O1xuICAgICAgY29uc3QgYnRuWSA9IHBhZCArIDIzNDtcbiAgICAgIGNvbnN0IGJ0blcgPSBjYXJkVyAtIDI4O1xuICAgICAgY29uc3QgYnRuSCA9IDQ0O1xuICAgICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKHMuc3RvbWF0YU9wZW4gPyAweDJlN2Q0YSA6IDB4OGY1NjIzLCAxKTtcbiAgICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgyLCBzLnN0b21hdGFPcGVuID8gMHg5Y2Y3YmUgOiAweGZmZDU5MSwgMC45NSk7XG4gICAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QoYnRuWCAtIGJ0blcgKiAwLjUsIGJ0blkgLSBidG5IICogMC41LCBidG5XLCBidG5ILCAxMCk7XG4gICAgICB0aGlzLmh1ZEdmeC5zdHJva2VSb3VuZGVkUmVjdChidG5YIC0gYnRuVyAqIDAuNSwgYnRuWSAtIGJ0bkggKiAwLjUsIGJ0blcsIGJ0bkgsIDEwKTtcbiAgICAgIHQuc3RvbWF0YUJ0blR4dFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0VGV4dChzLnN0b21hdGFPcGVuID8gJ1NUT01BVEE6IE9QRU4nIDogJ1NUT01BVEE6IENMT1NFRCcpXG4gICAgICAgIC5zZXRQb3NpdGlvbihidG5YLCBidG5ZKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHRoaXMuc3RvbWF0YUJ0blpvbmUuc2V0UG9zaXRpb24oYnRuWCwgYnRuWSkuc2V0U2l6ZShidG5XLCBidG5IKTtcblxuICAgICAgLy8gQm90dG9tLWxlZnQgY29uY2lzZSBjb250cm9sIGhpbnRcbiAgICAgIHQuaGludFR4dFxuICAgICAgICAuc2V0VmlzaWJsZShzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKVxuICAgICAgICAuc2V0VGV4dChcbiAgICAgICAgICB0aGlzLmlzVG91Y2hEZXZpY2VcbiAgICAgICAgICAgID8gJ1RhcCBHdWFyZCBDZWxscywgUGVzdHMsIE1pbmVyYWxzICYgQnViYmxlcydcbiAgICAgICAgICAgIDogJ1NQQUNFOiBHdWFyZCBDZWxscyBcdTAwQjcgQ2xpY2sgUGVzdHMsIE1pbmVyYWxzICYgQnViYmxlcydcbiAgICAgICAgKVxuICAgICAgICAuc2V0UG9zaXRpb24ocGFkLCBMLmggLSAxNClcbiAgICAgICAgLnNldE9yaWdpbigwLCAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ09NUEFDVCAvIFBPUlRSQUlUIFBIT05FIExBWU9VVFxuICAgICAgLy8gVG9wIGJhciBjbGVhciBvZiB0b3AtbGVmdCBob3N0IFBsYXkgbWVudSAoc3RhcnRzIGF0IHggPSA1OClcbiAgICAgIGNvbnN0IHRvcFggPSA1ODtcbiAgICAgIGNvbnN0IHRvcFkgPSAxMDtcbiAgICAgIGNvbnN0IHRvcFcgPSBMLncgLSB0b3BYIC0gMTA7XG4gICAgICBjb25zdCB0b3BIID0gNDg7XG4gICAgICB0aGlzLmRyYXdDYXJkKHRvcFgsIHRvcFksIHRvcFcsIHRvcEgpO1xuXG4gICAgICB0LmhlaWdodFRpdGxlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdC5zY29yZVRpdGxlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdC5oaW50VHh0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICB0LmhlaWdodFZhbFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0Rm9udFNpemUoMTYpXG4gICAgICAgIC5zZXRUZXh0KGAke3MuaGVpZ2h0TWV0ZXJzLnRvRml4ZWQoMCl9LyR7cy50YXJnZXRNZXRlcnN9bWApXG4gICAgICAgIC5zZXRQb3NpdGlvbih0b3BYICsgMTAsIHRvcFkgKyAxNClcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICB0LnNlYXNvbkJhZGdlXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRGb250U2l6ZSgxMilcbiAgICAgICAgLnNldFRleHQoc2Vhc29uQ2ZnLm5hbWUpXG4gICAgICAgIC5zZXRQb3NpdGlvbih0b3BYICsgMTAsIHRvcFkgKyAzNClcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICB0LnNjb3JlVmFsXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRGb250U2l6ZSgxNilcbiAgICAgICAgLnNldFRleHQoYFx1MjYwNSAke3Muc2NvcmV9YClcbiAgICAgICAgLnNldFBvc2l0aW9uKHRvcFggKyB0b3BXIC0gNzYsIHRvcFkgKyAyNClcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgICAvLyBNdXRlIGJ1dHRvbiByaWdodCBzaWRlIG9mIHRvcCBiYXJcbiAgICAgIGNvbnN0IG11dGVYID0gdG9wWCArIHRvcFcgLSAzNjtcbiAgICAgIGNvbnN0IG11dGVZID0gdG9wWSArIDI0O1xuICAgICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4M2EyYTFiLCAwLjk1KTtcbiAgICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgxLjUsIDB4YzlhMzYzLCAwLjg1KTtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChtdXRlWCAtIDI4LCBtdXRlWSAtIDE0LCA1NiwgMjgsIDcpO1xuICAgICAgdGhpcy5odWRHZnguc3Ryb2tlUm91bmRlZFJlY3QobXV0ZVggLSAyOCwgbXV0ZVkgLSAxNCwgNTYsIDI4LCA3KTtcbiAgICAgIHQubXV0ZUJ0blR4dC5zZXRWaXNpYmxlKHRydWUpLnNldEZvbnRTaXplKDExKS5zZXRQb3NpdGlvbihtdXRlWCwgbXV0ZVkpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICB0aGlzLm11dGVCdG5ab25lLnNldFBvc2l0aW9uKG11dGVYLCBtdXRlWSkuc2V0U2l6ZSg1OCwgMzQpO1xuXG4gICAgICAvLyBDb21wYWN0IGZsYW5raW5nIG1pY3JvLWNhcmRzIG9uIGxlZnQgJiByaWdodCBvZiB0cnVua1xuICAgICAgY29uc3Qgc2lkZVcgPSBNYXRoLm1heCg3NiwgTWF0aC5taW4oOTIsIChMLncgLSBMLnRydW5rVykgKiAwLjQ0KSk7XG4gICAgICBjb25zdCBzaWRlWSA9IEwudHJ1bmtUb3AgKyAxMjtcblxuICAgICAgLy8gTGVmdCBjb21wYWN0IGNhcmQgKEh5ZHJhdGlvbiArIFRlbnNpb24pXG4gICAgICB0aGlzLmRyYXdDYXJkKDgsIHNpZGVZLCBzaWRlVywgMTE0KTtcbiAgICAgIHQuaHlkcmF0aW9uTGJsLnNldFZpc2libGUodHJ1ZSkuc2V0Rm9udFNpemUoMTEpLnNldFRleHQoJ0h5ZHJhdGUnKS5zZXRQb3NpdGlvbigxNCwgc2lkZVkgKyA4KS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgICB0Lmh5ZHJhdGlvblZhbC5zZXRWaXNpYmxlKHRydWUpLnNldEZvbnRTaXplKDExKS5zZXRUZXh0KGAke01hdGgucm91bmQocy5oeWRyYXRpb24pfSVgKS5zZXRQb3NpdGlvbig4ICsgc2lkZVcgLSA2LCBzaWRlWSArIDgpLnNldE9yaWdpbigxLCAwKTtcbiAgICAgIHRoaXMuZHJhd01ldGVyKDE0LCBzaWRlWSArIDI2LCBzaWRlVyAtIDEyLCAxMCwgcy5oeWRyYXRpb24gLyAxMDAsIHMuaHlkcmF0aW9uIDwgMzAgPyAweGZmNWU0ZCA6IDB4M2ViM2ZmKTtcblxuICAgICAgdC50ZW5zaW9uTGJsLnNldFZpc2libGUodHJ1ZSkuc2V0Rm9udFNpemUoMTEpLnNldFRleHQoJ1RlbnNpb24nKS5zZXRQb3NpdGlvbigxNCwgc2lkZVkgKyA1Nikuc2V0T3JpZ2luKDAsIDApO1xuICAgICAgdC50ZW5zaW9uVmFsLnNldFZpc2libGUodHJ1ZSkuc2V0Rm9udFNpemUoMTEpLnNldFRleHQoYCR7TWF0aC5yb3VuZChzLnRlbnNpb24pfSVgKS5zZXRQb3NpdGlvbig4ICsgc2lkZVcgLSA2LCBzaWRlWSArIDU2KS5zZXRPcmlnaW4oMSwgMCk7XG4gICAgICB0aGlzLmRyYXdNZXRlcigxNCwgc2lkZVkgKyA3NCwgc2lkZVcgLSAxMiwgMTAsIHMudGVuc2lvbiAvIDEwMCwgcy50ZW5zaW9uID4gNzggPyAweGZmNTIzOCA6IDB4NmZkOGZmKTtcblxuICAgICAgLy8gUmlnaHQgY29tcGFjdCBjYXJkIChTb2lsICsgU3VnYXIgKyBIZWF0KVxuICAgICAgY29uc3QgcnggPSBMLncgLSBzaWRlVyAtIDg7XG4gICAgICB0aGlzLmRyYXdDYXJkKHJ4LCBzaWRlWSwgc2lkZVcsIDE1Mik7XG4gICAgICB0LnNvaWxMYmwuc2V0VmlzaWJsZSh0cnVlKS5zZXRGb250U2l6ZSgxMSkuc2V0VGV4dCgnU29pbCcpLnNldFBvc2l0aW9uKHJ4ICsgNiwgc2lkZVkgKyA4KS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgICB0LnNvaWxWYWwuc2V0VmlzaWJsZSh0cnVlKS5zZXRGb250U2l6ZSgxMSkuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHMuc29pbE1vaXN0dXJlKX0lYCkuc2V0UG9zaXRpb24ocnggKyBzaWRlVyAtIDYsIHNpZGVZICsgOCkuc2V0T3JpZ2luKDEsIDApO1xuICAgICAgdGhpcy5kcmF3TWV0ZXIocnggKyA2LCBzaWRlWSArIDI2LCBzaWRlVyAtIDEyLCAxMCwgcy5zb2lsTW9pc3R1cmUgLyAxMDAsIDB4M2NkNGEwKTtcblxuICAgICAgdC5zdWdhckxibC5zZXRWaXNpYmxlKHRydWUpLnNldEZvbnRTaXplKDExKS5zZXRUZXh0KCdTdWdhcicpLnNldFBvc2l0aW9uKHJ4ICsgNiwgc2lkZVkgKyA1NCkuc2V0T3JpZ2luKDAsIDApO1xuICAgICAgdC5zdWdhclZhbC5zZXRWaXNpYmxlKHRydWUpLnNldEZvbnRTaXplKDExKS5zZXRUZXh0KGAke01hdGgucm91bmQocy5zdWdhclJlc2VydmUpfSVgKS5zZXRQb3NpdGlvbihyeCArIHNpZGVXIC0gNiwgc2lkZVkgKyA1NCkuc2V0T3JpZ2luKDEsIDApO1xuICAgICAgdGhpcy5kcmF3TWV0ZXIocnggKyA2LCBzaWRlWSArIDcyLCBzaWRlVyAtIDEyLCAxMCwgcy5zdWdhclJlc2VydmUgLyAxMDAsIDB4ZmZjYTNhKTtcblxuICAgICAgdC5oZWF0TGJsLnNldFZpc2libGUodHJ1ZSkuc2V0Rm9udFNpemUoMTEpLnNldFRleHQoJ0hlYXQnKS5zZXRQb3NpdGlvbihyeCArIDYsIHNpZGVZICsgMTAwKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgICB0LmhlYXRWYWwuc2V0VmlzaWJsZSh0cnVlKS5zZXRGb250U2l6ZSgxMSkuc2V0VGV4dChgJHtNYXRoLnJvdW5kKDEyICsgcy5oZWF0ICogMC4zKX1cdTAwQjBgKS5zZXRQb3NpdGlvbihyeCArIHNpZGVXIC0gNiwgc2lkZVkgKyAxMDApLnNldE9yaWdpbigxLCAwKTtcbiAgICAgIHRoaXMuZHJhd01ldGVyKHJ4ICsgNiwgc2lkZVkgKyAxMTgsIHNpZGVXIC0gMTIsIDEwLCBzLmhlYXQgLyAxMDAsIHMuaGVhdCA+IDcyID8gMHhmZjRmMmIgOiAweGZmYWE0NCk7XG5cbiAgICAgIC8vIEJvdHRvbSBUaHVtYi1GcmllbmRseSBTdG9tYXRhIEJ1dHRvbiAoNDhweCB0YWxsKVxuICAgICAgY29uc3QgYnRuVyA9IE1hdGgubWluKDI2MCwgTC53IC0gMzIpO1xuICAgICAgY29uc3QgYnRuSCA9IDQ4O1xuICAgICAgY29uc3QgYnRuWCA9IEwudyAqIDAuNTtcbiAgICAgIGNvbnN0IGJ0blkgPSBMLmggLSAzNjtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShzLnN0b21hdGFPcGVuID8gMHgyZTdkNGEgOiAweDhmNTYyMywgMC45Nik7XG4gICAgICB0aGlzLmh1ZEdmeC5saW5lU3R5bGUoMi41LCBzLnN0b21hdGFPcGVuID8gMHg5Y2Y3YmUgOiAweGZmZDU5MSwgMSk7XG4gICAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QoYnRuWCAtIGJ0blcgKiAwLjUsIGJ0blkgLSBidG5IICogMC41LCBidG5XLCBidG5ILCAxNCk7XG4gICAgICB0aGlzLmh1ZEdmeC5zdHJva2VSb3VuZGVkUmVjdChidG5YIC0gYnRuVyAqIDAuNSwgYnRuWSAtIGJ0bkggKiAwLjUsIGJ0blcsIGJ0bkgsIDE0KTtcbiAgICAgIHQuc3RvbWF0YUJ0blR4dFxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0Rm9udFNpemUoMTUpXG4gICAgICAgIC5zZXRUZXh0KHMuc3RvbWF0YU9wZW4gPyAnU1RPTUFUQTogT1BFTiAoVGFwIHRvIENsb3NlKScgOiAnU1RPTUFUQTogQ0xPU0VEIChUYXAgdG8gT3BlbiknKVxuICAgICAgICAuc2V0UG9zaXRpb24oYnRuWCwgYnRuWSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICB0aGlzLnN0b21hdGFCdG5ab25lLnNldFBvc2l0aW9uKGJ0blgsIGJ0blkpLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgfVxuXG4gICAgLy8gV2VhdGhlciBBbGVydCBCYW5uZXIgKGNlbnRlcmVkLCBub24tb3ZlcmxhcHBpbmcpXG4gICAgdGhpcy53ZWF0aGVyQmFubmVyQmcuY2xlYXIoKTtcbiAgICBpZiAocy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzLndlYXRoZXJCYW5uZXIpIHtcbiAgICAgIGNvbnN0IGJ5ID0gTC5pc0NvbXBhY3QgPyBMLnRydW5rQm90dG9tIC0gMjYgOiBMLmggLSAzNDtcbiAgICAgIHRoaXMud2VhdGhlckJhbm5lclRleHRcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFRleHQocy53ZWF0aGVyQmFubmVyKVxuICAgICAgICAuc2V0UG9zaXRpb24oTC53ICogMC41LCBieSk7XG4gICAgICBjb25zdCBidyA9IE1hdGgubWluKEwudyAtIDI4LCB0aGlzLndlYXRoZXJCYW5uZXJUZXh0LndpZHRoICsgMjgpO1xuICAgICAgY29uc3QgYmggPSAzMDtcbiAgICAgIGNvbnN0IGJnQ29sID1cbiAgICAgICAgcy53ZWF0aGVyRXZlbnQgPT09ICdoZWF0d2F2ZSdcbiAgICAgICAgICA/IDB4OGMyNzE2XG4gICAgICAgICAgOiBzLndlYXRoZXJFdmVudCA9PT0gJ2Zyb3N0J1xuICAgICAgICAgICAgPyAweDJjNGI3NVxuICAgICAgICAgICAgOiAweDFlNWM0NTtcbiAgICAgIHRoaXMud2VhdGhlckJhbm5lckJnLmZpbGxTdHlsZShiZ0NvbCwgMC45Mik7XG4gICAgICB0aGlzLndlYXRoZXJCYW5uZXJCZy5saW5lU3R5bGUoMS41LCAweGZmZTZhMywgMC45KTtcbiAgICAgIHRoaXMud2VhdGhlckJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdChMLncgKiAwLjUgLSBidyAqIDAuNSwgYnkgLSBiaCAqIDAuNSwgYncsIGJoLCAxMCk7XG4gICAgICB0aGlzLndlYXRoZXJCYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdChMLncgKiAwLjUgLSBidyAqIDAuNSwgYnkgLSBiaCAqIDAuNSwgYncsIGJoLCAxMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2VhdGhlckJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FyZCh4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgyMDE2MGQsIDAuODIpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgyLCAweGMyOTg1NSwgMC44NSk7XG4gICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDEyKTtcbiAgICB0aGlzLmh1ZEdmeC5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxMik7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNZXRlcihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgZnJhYzogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGZyYWMpKTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgxMjBkMDgsIDAuOSk7XG4gICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIGggKiAwLjQ1KTtcbiAgICBpZiAoY2xhbXBlZCA+IDAuMDEpIHtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShjb2xvciwgMSk7XG4gICAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QoeCArIDEsIHkgKyAxLCBNYXRoLm1heCg0LCAodyAtIDIpICogY2xhbXBlZCksIGggLSAyLCBoICogMC40KTtcbiAgICB9XG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDEsIDB4OGY3NDRjLCAwLjcpO1xuICAgIHRoaXMuaHVkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIGggKiAwLjQ1KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIGNvbnN0IHMgPSBzZWxmLnNpbS5zdGF0ZTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IHMuc2NyZWVuLFxuICAgICAgICAgIHNjb3JlOiBzLnNjb3JlLFxuICAgICAgICAgIGxpdmVzOiBzLmxpdmVzLFxuICAgICAgICAgIGhlaWdodE1ldGVyczogTnVtYmVyKHMuaGVpZ2h0TWV0ZXJzLnRvRml4ZWQoMikpLFxuICAgICAgICAgIGh5ZHJhdGlvbjogTWF0aC5yb3VuZChzLmh5ZHJhdGlvbiksXG4gICAgICAgICAgc29pbE1vaXN0dXJlOiBNYXRoLnJvdW5kKHMuc29pbE1vaXN0dXJlKSxcbiAgICAgICAgICB0ZW5zaW9uOiBNYXRoLnJvdW5kKHMudGVuc2lvbiksXG4gICAgICAgICAgc3RvbWF0YU9wZW46IHMuc3RvbWF0YU9wZW4sXG4gICAgICAgICAgc2Vhc29uOiBzLnNlYXNvbixcbiAgICAgICAgICB3ZWF0aGVyRXZlbnQ6IHMud2VhdGhlckV2ZW50LFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgeDogTWF0aC5yb3VuZChzZWxmLmxheW91dC5ndWFyZFgpLFxuICAgICAgICAgICAgeTogTWF0aC5yb3VuZChzZWxmLmxheW91dC5ndWFyZFkpLFxuICAgICAgICAgICAgc3RvbWF0YU9wZW46IHMuc3RvbWF0YU9wZW4sXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBldnMgPSBzZWxmLnNpbS5zdGVwKGR0KTtcbiAgICAgICAgICBzZWxmLmhhbmRsZVNpbUV2ZW50cyhldnMpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYucmVuZGVyV29ybGQoKTtcbiAgICAgICAgc2VsZi5kcmF3SHVkKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlU3RvbWF0YSgpIHtcbiAgICAgICAgc2VsZi5oYW5kbGVTaW1FdmVudHMoc2VsZi5zaW0udG9nZ2xlU3RvbWF0YSgpKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRSdW4oKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnZ3VhcmRfb3BlbidcbiAgfCAnZ3VhcmRfY2xvc2UnXG4gIHwgJ3N1Z2FyX2NoaW1lJ1xuICB8ICdwZXN0X3NxdWlzaCdcbiAgfCAnYnViYmxlX3dhcm4nXG4gIHwgJ2VtYm9saXNtX3BvcCdcbiAgfCAncHVsc2Vfd2hvb3NoJ1xuICB8ICdtaW5lcmFsX3BpY2t1cCdcbiAgfCAnc2Vhc29uX3NoaWZ0JztcblxuZXhwb3J0IGNsYXNzIEJvdGFuaWNhbEF1ZGlvIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHB1YmxpYyBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RXYXJuVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdFdob29zaFRpbWUgPSAwO1xuICBwcml2YXRlIGNoaW1lU3RlcCA9IDA7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIElnbm9yZSBhdXRvcGxheSByZXN0cmljdGlvbnNcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBjdHggPSAodGhpcy5zY2VuZS5zb3VuZCBhcyB1bmtub3duIGFzIHsgY29udGV4dD86IEF1ZGlvQ29udGV4dCB9KS5jb250ZXh0O1xuICAgICAgaWYgKGN0eCAmJiBjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgY3R4LnJlc3VtZSgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdmb3Jlc3RfYmdtJykpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ2ZvcmVzdF9iZ20nLCB7XG4gICAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgICB2b2x1bWU6IHRoaXMubXV0ZWQgPyAwIDogMC4zNCxcbiAgICAgICAgfSk7XG4gICAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIElnbm9yZSBhdWRpbyBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgaWYgKHRoaXMubXV0ZWQpIHtcbiAgICAgICAgICB0aGlzLmJnbS5wYXVzZSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmICh0aGlzLmJnbS5pc1BhdXNlZCkge1xuICAgICAgICAgICAgdGhpcy5iZ20ucmVzdW1lKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC41KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IHRoaXMuc2NlbmUudGltZS5ub3c7XG4gICAgaWYgKGtleSA9PT0gJ2J1YmJsZV93YXJuJykge1xuICAgICAgaWYgKG5vdyAtIHRoaXMubGFzdFdhcm5UaW1lIDwgNzUwKSByZXR1cm47XG4gICAgICB0aGlzLmxhc3RXYXJuVGltZSA9IG5vdztcbiAgICB9XG4gICAgaWYgKGtleSA9PT0gJ3B1bHNlX3dob29zaCcpIHtcbiAgICAgIGlmIChub3cgLSB0aGlzLmxhc3RXaG9vc2hUaW1lIDwgOTAwKSByZXR1cm47XG4gICAgICB0aGlzLmxhc3RXaG9vc2hUaW1lID0gbm93O1xuICAgIH1cblxuICAgIGxldCByYXRlID0gMS4wO1xuICAgIGlmIChrZXkgPT09ICdzdWdhcl9jaGltZScpIHtcbiAgICAgIC8vIEdlbnRsZSBwZW50YXRvbmljIHBpdGNoIGRyaWZ0IGZvciBoYXJtb25pYyBydXN0bGluZyBjaGltZXNcbiAgICAgIGNvbnN0IHJhdGlvcyA9IFsxLjAsIDEuMDYsIDEuMTIsIDEuMiwgMC45NF07XG4gICAgICByYXRlID0gcmF0aW9zW3RoaXMuY2hpbWVTdGVwICUgcmF0aW9zLmxlbmd0aF07XG4gICAgICB0aGlzLmNoaW1lU3RlcCsrO1xuICAgIH0gZWxzZSBpZiAoa2V5ID09PSAncGVzdF9zcXVpc2gnKSB7XG4gICAgICByYXRlID0gMC45MiArIE1hdGgucmFuZG9tKCkgKiAwLjE4O1xuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSwgcmF0ZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBwbGF5YmFjayBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmJnbSA9IG51bGw7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmVcbiAgICB9XG4gIH1cbn1cbiIsICJjb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdyZWR3b29kX3NhcF9ydXNoX2hpZ2hzY29yZV92MSc7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkSGlnaFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXQpIHtcbiAgICAgIGNvbnN0IHZhbCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHR5cGVvZiB2YWwgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2YWwpICYmIHZhbCA+PSAwKSB7XG4gICAgICAgIHJldHVybiBNYXRoLmZsb29yKHZhbCk7XG4gICAgICB9XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgcGxhdGZvcm0gc3RvcmFnZSBlcnJvcnNcbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgbG9jYWwgPSB3aW5kb3cubG9jYWxTdG9yYWdlPy5nZXRJdGVtKEhJR0hfU0NPUkVfS0VZKTtcbiAgICBpZiAobG9jYWwpIHtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IHBhcnNlSW50KGxvY2FsLCAxMCk7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHBhcnNlZCkgJiYgcGFyc2VkID49IDApIHJldHVybiBwYXJzZWQ7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgc2FuZGJveGVkIGlmcmFtZSBTZWN1cml0eUVycm9yXG4gIH1cblxuICByZXR1cm4gbWVtb3J5RmFsbGJhY2suZ2V0KEhJR0hfU0NPUkVfS0VZKSA/PyAwO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUhpZ2hTY29yZShzY29yZTogbnVtYmVyKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuU2NvcmUgPSBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHNjb3JlKSk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChISUdIX1NDT1JFX0tFWSwgY2xlYW5TY29yZSk7XG5cbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LnNldCkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoSElHSF9TQ09SRV9LRVksIGNsZWFuU2NvcmUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgYmVsb3dcbiAgfVxuXG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZT8uc2V0SXRlbShISUdIX1NDT1JFX0tFWSwgU3RyaW5nKGNsZWFuU2NvcmUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZTsgbWVtb3J5RmFsbGJhY2sgYWxyZWFkeSB1cGRhdGVkXG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBEcm9wbGV0RW50aXR5LFxuICBFbWJvbGlzbUJ1YmJsZSxcbiAgUGVzdEVudGl0eSxcbiAgU2Vhc29uQ29uZmlnLFxuICBTZWFzb25JZCxcbiAgU2ltRXZlbnQsXG4gIFNpbVN0YXRlLFxuICBTb2lsTWluZXJhbCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTRUFTT05TOiBSZWNvcmQ8U2Vhc29uSWQsIFNlYXNvbkNvbmZpZz4gPSB7XG4gIHNwcmluZzoge1xuICAgIGlkOiAnc3ByaW5nJyxcbiAgICBuYW1lOiAnU3ByaW5nIFRoYXcnLFxuICAgIHN1YnRpdGxlOiAnTWluZXJhbCBGbHVzaGVzICYgUmlzaW5nIFNhcCcsXG4gICAgYmFzZVN1bjogNjYsXG4gICAgYmFzZUhlYXQ6IDM4LFxuICAgIHNvaWxSZWdlbjogMy44LFxuICAgIHBlc3RJbnRlcnZhbDogOS41LFxuICAgIG1pbmVyYWxJbnRlcnZhbDogNC41LFxuICAgIHRpbnRIZXg6IDB4ZDlmNWQyLFxuICAgIGJhZGdlQ29sb3I6ICcjM2Y4ZjU0JyxcbiAgfSxcbiAgc3VtbWVyOiB7XG4gICAgaWQ6ICdzdW1tZXInLFxuICAgIG5hbWU6ICdTdW1tZXIgSGVhdHdhdmUnLFxuICAgIHN1YnRpdGxlOiAnQ2xvc2UgU3RvbWF0YSBpbiBTY29yY2hpbmcgSGVhdCcsXG4gICAgYmFzZVN1bjogOTAsXG4gICAgYmFzZUhlYXQ6IDYyLFxuICAgIHNvaWxSZWdlbjogMS43LFxuICAgIHBlc3RJbnRlcnZhbDogNi4yLFxuICAgIG1pbmVyYWxJbnRlcnZhbDogOS4wLFxuICAgIHRpbnRIZXg6IDB4ZmZlNGI1LFxuICAgIGJhZGdlQ29sb3I6ICcjYzk2MjI4JyxcbiAgfSxcbiAgYXV0dW1uOiB7XG4gICAgaWQ6ICdhdXR1bW4nLFxuICAgIG5hbWU6ICdBdXR1bW4gRnJvc3QnLFxuICAgIHN1YnRpdGxlOiAnVGhpY2sgU2FwICYgRmluYWwgUHVzaCB0byAxMDBtJyxcbiAgICBiYXNlU3VuOiA1NCxcbiAgICBiYXNlSGVhdDogMzIsXG4gICAgc29pbFJlZ2VuOiAyLjMsXG4gICAgcGVzdEludGVydmFsOiA1LjUsXG4gICAgbWluZXJhbEludGVydmFsOiA2LjgsXG4gICAgdGludEhleDogMHhkZmQ4ZjgsXG4gICAgYmFkZ2VDb2xvcjogJyM2ZjU5OWUnLFxuICB9LFxufTtcblxuZXhwb3J0IGNsYXNzIFZhc2N1bGFyU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBzdGF0ZTogU2ltU3RhdGU7XG4gIHByaXZhdGUgbmV4dElkID0gMTtcbiAgcHJpdmF0ZSB3YXRlclNwYXduQWNjdW0gPSAwO1xuICBwcml2YXRlIHN1Z2FyU3Bhd25BY2N1bSA9IDA7XG4gIHByaXZhdGUgcGVzdFNwYXduVGltZXIgPSA0LjU7XG4gIHByaXZhdGUgbWluZXJhbFNwYXduVGltZXIgPSAyLjA7XG4gIHByaXZhdGUgZW1ib2xpc21CdWlsZFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwdWxzZUNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSB3ZWF0aGVyQ29vbGRvd24gPSA2LjA7XG4gIHByaXZhdGUgZW5kbGVzc01vZGUgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihoaWdoU2NvcmUgPSAwKSB7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKGhpZ2hTY29yZSk7XG4gICAgdGhpcy5zZWVkQW1iaWVudERyb3BsZXRzKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxTdGF0ZShoaWdoU2NvcmU6IG51bWJlcik6IFNpbVN0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgdGltZTogMCxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgaGlnaFNjb3JlLFxuICAgICAgaGVpZ2h0TWV0ZXJzOiAxMi4wLFxuICAgICAgdGFyZ2V0TWV0ZXJzOiAxMDAuMCxcbiAgICAgIHN0b21hdGFPcGVuOiB0cnVlLFxuICAgICAgaHlkcmF0aW9uOiA4MixcbiAgICAgIHNvaWxNb2lzdHVyZTogNzgsXG4gICAgICB0ZW5zaW9uOiAzMCxcbiAgICAgIHN1Z2FyUmVzZXJ2ZTogNDUsXG4gICAgICBzdW5saWdodDogNjYsXG4gICAgICBoZWF0OiAzOCxcbiAgICAgIHh5bGVtRmxvdzogMC42NSxcbiAgICAgIHBobG9lbUZsb3c6IDAuNTUsXG4gICAgICBzZWFzb246ICdzcHJpbmcnLFxuICAgICAgc2Vhc29uVGltZXI6IDAsXG4gICAgICB3ZWF0aGVyRXZlbnQ6ICdjYWxtJyxcbiAgICAgIHdlYXRoZXJUaW1lcjogMCxcbiAgICAgIHdlYXRoZXJCYW5uZXI6ICcnLFxuICAgICAgc3RyYWluV2FybmluZzogMCxcbiAgICAgIHJvb3RMZXZlbDogMSxcbiAgICAgIHN1Z2Fyc0RlbGl2ZXJlZDogMCxcbiAgICAgIHBlc3RzQmxvY2tlZDogMCxcbiAgICAgIG1pbmVyYWxzQWJzb3JiZWQ6IDAsXG4gICAgICBlbWJvbGlzbXNDbGVhcmVkOiAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBkcm9wbGV0czogW10sXG4gICAgICBlbWJvbGlzbXM6IFtdLFxuICAgICAgcGVzdHM6IFtdLFxuICAgICAgbWluZXJhbHM6IFtdLFxuICAgICAgcHVsc2VzOiBbXSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkQW1iaWVudERyb3BsZXRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUuZHJvcGxldHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgdGhpcy5zdGF0ZS5kcm9wbGV0cy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIGtpbmQ6ICd3YXRlcicsXG4gICAgICAgIHlOb3JtOiBpIC8gOCxcbiAgICAgICAgbGFuZTogKGkgJSAzIC0gMSkgKiAwLjQ1LFxuICAgICAgICBzcGVlZDogMC4yNCxcbiAgICAgICAgc2l6ZTogMC45ICsgKGkgJSAyKSAqIDAuMTUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhdGUuZHJvcGxldHMucHVzaCh7XG4gICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICBraW5kOiAnc3VnYXInLFxuICAgICAgICB5Tm9ybTogKGkgKyAwLjQpIC8gNixcbiAgICAgICAgbGFuZTogKGkgJSAzIC0gMSkgKiAwLjQyLFxuICAgICAgICBzcGVlZDogMC4yLFxuICAgICAgICBzaXplOiAwLjkyICsgKGkgJSAyKSAqIDAuMTQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdSdW4oaGlnaFNjb3JlPzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaHMgPSBoaWdoU2NvcmUgIT09IHVuZGVmaW5lZCA/IE1hdGgubWF4KGhpZ2hTY29yZSwgdGhpcy5zdGF0ZS5oaWdoU2NvcmUpIDogdGhpcy5zdGF0ZS5oaWdoU2NvcmU7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKGhzKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy53YXRlclNwYXduQWNjdW0gPSAwO1xuICAgIHRoaXMuc3VnYXJTcGF3bkFjY3VtID0gMDtcbiAgICB0aGlzLnBlc3RTcGF3blRpbWVyID0gNS4wO1xuICAgIHRoaXMubWluZXJhbFNwYXduVGltZXIgPSAyLjI7XG4gICAgdGhpcy5lbWJvbGlzbUJ1aWxkVGltZXIgPSAwO1xuICAgIHRoaXMucHVsc2VDb29sZG93biA9IDA7XG4gICAgdGhpcy53ZWF0aGVyQ29vbGRvd24gPSA2LjU7XG4gICAgdGhpcy5zZWVkQW1iaWVudERyb3BsZXRzKCk7XG4gICAgLy8gU3Bhd24gb25lIHdlbGNvbWluZyBtaW5lcmFsIGNyeXN0YWwgaW4gdGhlIHNwcmluZyBzb2lsIHJpZ2h0IGF3YXlcbiAgICB0aGlzLnNwYXduU29pbE1pbmVyYWwoKTtcbiAgfVxuXG4gIHB1YmxpYyBjb250aW51ZUVuZGxlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IHRydWU7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zdGF0ZS50YXJnZXRNZXRlcnMgPSBNYXRoLmNlaWwodGhpcy5zdGF0ZS5oZWlnaHRNZXRlcnMgLyA1MCkgKiA1MCArIDUwO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVN0b21hdGEoKTogU2ltRXZlbnRbXSB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBbXTtcbiAgICB0aGlzLnN0YXRlLnN0b21hdGFPcGVuID0gIXRoaXMuc3RhdGUuc3RvbWF0YU9wZW47XG4gICAgY29uc3QgZXZlbnRzOiBTaW1FdmVudFtdID0gW1xuICAgICAgeyB0eXBlOiAnZ3VhcmRfdG9nZ2xlJywgdmFsdWU6IHRoaXMuc3RhdGUuc3RvbWF0YU9wZW4gPyAxIDogMCB9LFxuICAgIF07XG4gICAgaWYgKHRoaXMuc3RhdGUuc3RvbWF0YU9wZW4gJiYgdGhpcy5zdGF0ZS5zb2lsTW9pc3R1cmUgPiAyMCAmJiB0aGlzLnN0YXRlLmVtYm9saXNtcy5sZW5ndGggPCAzKSB7XG4gICAgICB0aGlzLnNwYXduUHVsc2UoJ3NhcHBoaXJlJywgMC44NSk7XG4gICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdwdWxzZV93YXZlJywgeU5vcm06IDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBldmVudHM7XG4gIH1cblxuICBwdWJsaWMgdGFwTWluZXJhbChtaW5lcmFsSWQ6IG51bWJlcik6IFNpbUV2ZW50W10ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gW107XG4gICAgY29uc3QgaWR4ID0gdGhpcy5zdGF0ZS5taW5lcmFscy5maW5kSW5kZXgoKG0pID0+IG0uaWQgPT09IG1pbmVyYWxJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBbXTtcbiAgICBjb25zdCBtID0gdGhpcy5zdGF0ZS5taW5lcmFsc1tpZHhdO1xuICAgIHRoaXMuc3RhdGUubWluZXJhbHMuc3BsaWNlKGlkeCwgMSk7XG5cbiAgICB0aGlzLnN0YXRlLnNvaWxNb2lzdHVyZSA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGF0ZS5zb2lsTW9pc3R1cmUgKyAxNCk7XG4gICAgdGhpcy5zdGF0ZS5taW5lcmFsc0Fic29yYmVkICs9IDE7XG4gICAgdGhpcy5zdGF0ZS5zY29yZSArPSA3NTtcbiAgICB0aGlzLnN0YXRlLnRlbnNpb24gPSBNYXRoLm1heCgxMCwgdGhpcy5zdGF0ZS50ZW5zaW9uIC0gOCk7XG5cbiAgICAvLyBJbmplY3QgdHdvIHN1cGVyY2hhcmdlZCBtaW5lcmFsLXdhdGVyIGJlYWRzIGludG8gdGhlIHh5bGVtXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhdGUuZHJvcGxldHMucHVzaCh7XG4gICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICBraW5kOiAnbWluZXJhbF93YXRlcicsXG4gICAgICAgIHlOb3JtOiAwLjAyICsgaSAqIDAuMDQsXG4gICAgICAgIGxhbmU6IChpID09PSAwID8gLTAuMzUgOiAwLjM1KSxcbiAgICAgICAgc3BlZWQ6IDAuMzYsXG4gICAgICAgIHNpemU6IDEuMTUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5zcGF3blB1bHNlKCd0ZWFsJywgMS4wKTtcblxuICAgIHJldHVybiBbXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdtaW5lcmFsX2Fic29yYmVkJyxcbiAgICAgICAgeE5vcm06IG0ueE5vcm0sXG4gICAgICAgIHlOb3JtOiBtLnlOb3JtLFxuICAgICAgICBsYWJlbDogJysxNCUgU29pbCAmIE1pbmVyYWwgQm9vc3QhJyxcbiAgICAgICAgdmFsdWU6IDc1LFxuICAgICAgfSxcbiAgICBdO1xuICB9XG5cbiAgcHVibGljIHRhcE5lYXJlc3RNaW5lcmFsKCk6IFNpbUV2ZW50W10ge1xuICAgIGlmICh0aGlzLnN0YXRlLm1pbmVyYWxzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuICAgIHJldHVybiB0aGlzLnRhcE1pbmVyYWwodGhpcy5zdGF0ZS5taW5lcmFsc1swXS5pZCk7XG4gIH1cblxuICBwdWJsaWMgdGFwUGVzdChwZXN0SWQ6IG51bWJlcik6IFNpbUV2ZW50W10ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gW107XG4gICAgY29uc3QgaWR4ID0gdGhpcy5zdGF0ZS5wZXN0cy5maW5kSW5kZXgoKHApID0+IHAuaWQgPT09IHBlc3RJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBbXTtcbiAgICBjb25zdCBwZXN0ID0gdGhpcy5zdGF0ZS5wZXN0c1tpZHhdO1xuICAgIHBlc3QuaHAgLT0gMTtcblxuICAgIGlmIChwZXN0LmhwIDw9IDApIHtcbiAgICAgIHRoaXMuc3RhdGUucGVzdHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB0aGlzLnN0YXRlLnBlc3RzQmxvY2tlZCArPSAxO1xuICAgICAgY29uc3QgcHRzID0gcGVzdC5raW5kID09PSAnYmVldGxlJyA/IDEyMCA6IDgwO1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBwdHM7XG4gICAgICByZXR1cm4gW1xuICAgICAgICB7XG4gICAgICAgICAgdHlwZTogJ3Blc3RfYmxvY2tlZCcsXG4gICAgICAgICAgeU5vcm06IHBlc3QueU5vcm0sXG4gICAgICAgICAgbGFiZWw6IHBlc3Qua2luZCA9PT0gJ2JlZXRsZScgPyAnQmVldGxlIEJsb2NrZWQhICsxMjAnIDogJ0FwaGlkIFN3YXR0ZWQhICs4MCcsXG4gICAgICAgICAgdmFsdWU6IHB0cyxcbiAgICAgICAgfSxcbiAgICAgIF07XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEtub2NrIGJlZXRsZSBiYWNrIHNsaWdodGx5XG4gICAgICBwZXN0LmRpc3RhbmNlID0gTWF0aC5taW4oMS4wLCBwZXN0LmRpc3RhbmNlICsgMC4yNSk7XG4gICAgICByZXR1cm4gW1xuICAgICAgICB7XG4gICAgICAgICAgdHlwZTogJ3Blc3RfaGl0JyxcbiAgICAgICAgICB5Tm9ybTogcGVzdC55Tm9ybSxcbiAgICAgICAgICBsYWJlbDogJ0NyYWNrIScsXG4gICAgICAgIH0sXG4gICAgICBdO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0YXBOZWFyZXN0UGVzdCgpOiBTaW1FdmVudFtdIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5wZXN0cy5sZW5ndGggPT09IDApIHJldHVybiBbXTtcbiAgICAvLyBQcmlvcml0aXplIGNsb3Nlc3QgcGVzdCB0byBwaGxvZW1cbiAgICBsZXQgYmVzdCA9IHRoaXMuc3RhdGUucGVzdHNbMF07XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3RhdGUucGVzdHMpIHtcbiAgICAgIGlmIChwLmRpc3RhbmNlIDwgYmVzdC5kaXN0YW5jZSkgYmVzdCA9IHA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLnRhcFBlc3QoYmVzdC5pZCk7XG4gIH1cblxuICBwdWJsaWMgdGFwRW1ib2xpc20oYnViYmxlSWQ6IG51bWJlcik6IFNpbUV2ZW50W10ge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gW107XG4gICAgY29uc3QgaWR4ID0gdGhpcy5zdGF0ZS5lbWJvbGlzbXMuZmluZEluZGV4KChiKSA9PiBiLmlkID09PSBidWJibGVJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBbXTtcbiAgICBjb25zdCBiID0gdGhpcy5zdGF0ZS5lbWJvbGlzbXNbaWR4XTtcbiAgICAvLyBFYXNpZXIgdG8gZGlzc29sdmUgd2hlbiBndWFyZCBjZWxscyBhcmUgY2xvc2VkIG9yIHRlbnNpb24gaXMgbW9kZXJhdGVcbiAgICBjb25zdCByZWR1Y3Rpb24gPSB0aGlzLnN0YXRlLnN0b21hdGFPcGVuID8gMC40MiA6IDAuNzI7XG4gICAgYi5zZXZlcml0eSAtPSByZWR1Y3Rpb247XG4gICAgaWYgKGIuc2V2ZXJpdHkgPD0gMC4wOCkge1xuICAgICAgdGhpcy5zdGF0ZS5lbWJvbGlzbXMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB0aGlzLnN0YXRlLmVtYm9saXNtc0NsZWFyZWQgKz0gMTtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gMTAwO1xuICAgICAgdGhpcy5zcGF3blB1bHNlKCdzYXBwaGlyZScsIDAuOSk7XG4gICAgICByZXR1cm4gW1xuICAgICAgICB7XG4gICAgICAgICAgdHlwZTogJ2VtYm9saXNtX2NsZWFyZWQnLFxuICAgICAgICAgIHlOb3JtOiBiLnlOb3JtLFxuICAgICAgICAgIGxhYmVsOiAnQWlyIEJ1YmJsZSBGbHVzaGVkISArMTAwJyxcbiAgICAgICAgICB2YWx1ZTogMTAwLFxuICAgICAgICB9LFxuICAgICAgXTtcbiAgICB9XG4gICAgcmV0dXJuIFt7IHR5cGU6ICdidWJibGVfd2FybicsIHlOb3JtOiBiLnlOb3JtLCBsYWJlbDogJ0Rpc3NvbHZpbmcuLi4nIH1dO1xuICB9XG5cbiAgcHVibGljIHRhcE5lYXJlc3RFbWJvbGlzbSgpOiBTaW1FdmVudFtdIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5lbWJvbGlzbXMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG4gICAgcmV0dXJuIHRoaXMudGFwRW1ib2xpc20odGhpcy5zdGF0ZS5lbWJvbGlzbXNbMF0uaWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blB1bHNlKGNvbG9yOiAnc2FwcGhpcmUnIHwgJ2dvbGQnIHwgJ3RlYWwnLCBzdHJlbmd0aDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5wdWxzZXMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIHlOb3JtOiBjb2xvciA9PT0gJ2dvbGQnID8gMS4wIDogMC4wLFxuICAgICAgY29sb3IsXG4gICAgICBzdHJlbmd0aCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Tb2lsTWluZXJhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5taW5lcmFscy5sZW5ndGggPj0gMykgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUubWluZXJhbHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgIHhOb3JtOiAoTWF0aC5yYW5kb20oKSAqIDEuNiAtIDAuOCksXG4gICAgICB5Tm9ybTogMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgIHR0bDogOS41LFxuICAgICAgbWF4VHRsOiA5LjUsXG4gICAgICBwdWxzZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGVzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5wZXN0cy5sZW5ndGggPj0gMykgcmV0dXJuO1xuICAgIGNvbnN0IGlzQmVldGxlID1cbiAgICAgIHRoaXMuc3RhdGUuc2Vhc29uID09PSAnc3ByaW5nJ1xuICAgICAgICA/IE1hdGgucmFuZG9tKCkgPCAwLjM1XG4gICAgICAgIDogTWF0aC5yYW5kb20oKSA8IDAuNTU7XG4gICAgdGhpcy5zdGF0ZS5wZXN0cy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAga2luZDogaXNCZWV0bGUgPyAnYmVldGxlJyA6ICdhcGhpZCcsXG4gICAgICB5Tm9ybTogMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjU2LFxuICAgICAgZGlzdGFuY2U6IDEuMCxcbiAgICAgIGhwOiBpc0JlZXRsZSA/IDIgOiAxLFxuICAgICAgbWF4SHA6IGlzQmVldGxlID8gMiA6IDEsXG4gICAgICBjaGV3VGltZXI6IDAsXG4gICAgICB3b2JibGVQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IFNpbUV2ZW50W10ge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICBjb25zdCBldmVudHM6IFNpbUV2ZW50W10gPSBbXTtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcblxuICAgIHMudGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyBPbiB0aXRsZS9nYW1lb3Zlci92aWN0b3J5LCBhbmltYXRlIGdlbnRsZSBhbWJpZW50IHNhcCBmbG93IG9ubHlcbiAgICBpZiAocy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGVwQW1iaWVudChjbGFtcGVkRHQpO1xuICAgICAgcmV0dXJuIGV2ZW50cztcbiAgICB9XG5cbiAgICAvLyAxLiBTZWFzb24gcHJvZ3Jlc3Npb24gYnkgdHJlZSBoZWlnaHRcbiAgICBjb25zdCB0YXJnZXRTZWFzb246IFNlYXNvbklkID1cbiAgICAgIHMuaGVpZ2h0TWV0ZXJzIDwgMzVcbiAgICAgICAgPyAnc3ByaW5nJ1xuICAgICAgICA6IHMuaGVpZ2h0TWV0ZXJzIDwgNzBcbiAgICAgICAgICA/ICdzdW1tZXInXG4gICAgICAgICAgOiAnYXV0dW1uJztcbiAgICBpZiAodGFyZ2V0U2Vhc29uICE9PSBzLnNlYXNvbikge1xuICAgICAgcy5zZWFzb24gPSB0YXJnZXRTZWFzb247XG4gICAgICBzLnNlYXNvblRpbWVyID0gMDtcbiAgICAgIHMud2VhdGhlckV2ZW50ID0gJ2NhbG0nO1xuICAgICAgcy53ZWF0aGVyVGltZXIgPSAwO1xuICAgICAgcy53ZWF0aGVyQmFubmVyID0gYCR7U0VBU09OU1t0YXJnZXRTZWFzb25dLm5hbWV9OiAke1NFQVNPTlNbdGFyZ2V0U2Vhc29uXS5zdWJ0aXRsZX1gO1xuICAgICAgdGhpcy53ZWF0aGVyQ29vbGRvd24gPSA0LjA7XG4gICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdzZWFzb25fY2hhbmdlJywgbGFiZWw6IFNFQVNPTlNbdGFyZ2V0U2Vhc29uXS5uYW1lIH0pO1xuICAgIH1cbiAgICBzLnNlYXNvblRpbWVyICs9IGNsYW1wZWREdDtcblxuICAgIGNvbnN0IGNmZyA9IFNFQVNPTlNbcy5zZWFzb25dO1xuXG4gICAgLy8gMi4gRHluYW1pYyBXZWF0aGVyIEV2ZW50cyAoU3ByaW5nIE1pbmVyYWwgRmx1c2gsIFN1bW1lciBIZWF0d2F2ZSwgQXV0dW1uIEZyb3N0KVxuICAgIGlmIChzLndlYXRoZXJUaW1lciA+IDApIHtcbiAgICAgIHMud2VhdGhlclRpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIGlmIChzLndlYXRoZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHMud2VhdGhlckV2ZW50ID0gJ2NhbG0nO1xuICAgICAgICBzLndlYXRoZXJCYW5uZXIgPSAnJztcbiAgICAgICAgdGhpcy53ZWF0aGVyQ29vbGRvd24gPSBzLnNlYXNvbiA9PT0gJ3N1bW1lcicgPyA2LjUgOiA3LjU7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2VhdGhlckNvb2xkb3duIC09IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLndlYXRoZXJDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGlmIChzLnNlYXNvbiA9PT0gJ3NwcmluZycpIHtcbiAgICAgICAgICBzLndlYXRoZXJFdmVudCA9ICdtaW5lcmFsX2ZsdXNoJztcbiAgICAgICAgICBzLndlYXRoZXJUaW1lciA9IDguNTtcbiAgICAgICAgICBzLndlYXRoZXJCYW5uZXIgPSAnU3ByaW5nIE1pbmVyYWwgRmx1c2ggXHUyMDE0IFRhcCBDcnlzdGFscyAmIE9wZW4gU3RvbWF0YSEnO1xuICAgICAgICAgIHRoaXMuc3Bhd25Tb2lsTWluZXJhbCgpO1xuICAgICAgICAgIHRoaXMuc3Bhd25Tb2lsTWluZXJhbCgpO1xuICAgICAgICB9IGVsc2UgaWYgKHMuc2Vhc29uID09PSAnc3VtbWVyJykge1xuICAgICAgICAgIHMud2VhdGhlckV2ZW50ID0gJ2hlYXR3YXZlJztcbiAgICAgICAgICBzLndlYXRoZXJUaW1lciA9IDcuNTtcbiAgICAgICAgICBzLndlYXRoZXJCYW5uZXIgPSAnQWZ0ZXJub29uIEhlYXR3YXZlISBDbG9zZSBHdWFyZCBDZWxscyB0byBQcmV2ZW50IEVtYm9saXNtcyc7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gQXV0dW1uIGFsdGVybmF0ZXMgYmV0d2VlbiBmcm9zdCBjaGlsbHMgYW5kIGNyaXNwIGRyeSBndXN0c1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC42NSkge1xuICAgICAgICAgICAgcy53ZWF0aGVyRXZlbnQgPSAnZnJvc3QnO1xuICAgICAgICAgICAgcy53ZWF0aGVyVGltZXIgPSA3LjU7XG4gICAgICAgICAgICBzLndlYXRoZXJCYW5uZXIgPSAnQXV0dW1uIEZyb3N0IENoaWxsIFx1MjAxNCBTYXAgVGhpY2tlbnMhIEZlZWQgUm9vdHMgU3VnYXInO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzLndlYXRoZXJFdmVudCA9ICdoZWF0d2F2ZSc7XG4gICAgICAgICAgICBzLndlYXRoZXJUaW1lciA9IDYuMDtcbiAgICAgICAgICAgIHMud2VhdGhlckJhbm5lciA9ICdEcnkgQXV0dW1uIFdpbmQgXHUyMDE0IFdhdGNoIFh5bGVtIFRlbnNpb24hJztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAnd2VhdGhlcl9hbGVydCcsIGxhYmVsOiBzLndlYXRoZXJCYW5uZXIgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IHN1bmxpZ2h0ICYgaGVhdFxuICAgIGNvbnN0IHN1bldhdmUgPSBNYXRoLnNpbihzLnRpbWUgKiAwLjQ1KSAqIDg7XG4gICAgbGV0IHRhcmdldFN1biA9IGNmZy5iYXNlU3VuICsgc3VuV2F2ZTtcbiAgICBsZXQgdGFyZ2V0SGVhdCA9IGNmZy5iYXNlSGVhdCArIE1hdGguc2luKHMudGltZSAqIDAuMzUgKyAxLjApICogNjtcblxuICAgIGlmIChzLndlYXRoZXJFdmVudCA9PT0gJ2hlYXR3YXZlJykge1xuICAgICAgdGFyZ2V0U3VuID0gTWF0aC5taW4oMTAwLCB0YXJnZXRTdW4gKyAxNik7XG4gICAgICB0YXJnZXRIZWF0ID0gTWF0aC5taW4oMTAwLCB0YXJnZXRIZWF0ICsgMzYpO1xuICAgIH0gZWxzZSBpZiAocy53ZWF0aGVyRXZlbnQgPT09ICdmcm9zdCcpIHtcbiAgICAgIHRhcmdldFN1biA9IE1hdGgubWF4KDM1LCB0YXJnZXRTdW4gLSAxNCk7XG4gICAgICB0YXJnZXRIZWF0ID0gTWF0aC5tYXgoMTIsIHRhcmdldEhlYXQgLSAyMik7XG4gICAgfSBlbHNlIGlmIChzLndlYXRoZXJFdmVudCA9PT0gJ21pbmVyYWxfZmx1c2gnKSB7XG4gICAgICB0YXJnZXRTdW4gPSBNYXRoLm1pbig5MiwgdGFyZ2V0U3VuICsgMTApO1xuICAgIH1cblxuICAgIHMuc3VubGlnaHQgKz0gKHRhcmdldFN1biAtIHMuc3VubGlnaHQpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogMi4yKTtcbiAgICBzLmhlYXQgKz0gKHRhcmdldEhlYXQgLSBzLmhlYXQpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogMi4wKTtcblxuICAgIC8vIDMuIENvaGVzaW9uLVRlbnNpb24gWHlsZW0gUGh5c2ljc1xuICAgIGNvbnN0IGVtYm9saXNtUGVuYWx0eSA9IE1hdGgubWF4KDAuMTUsIDEuMCAtIHMuZW1ib2xpc21zLmxlbmd0aCAqIDAuMyk7XG4gICAgY29uc3QgZnJvc3RWaXNjb3NpdHkgPSBzLndlYXRoZXJFdmVudCA9PT0gJ2Zyb3N0JyA/IDAuNjggOiAxLjA7XG4gICAgY29uc3Qgcm9vdEJvbnVzID0gMS4wICsgKHMucm9vdExldmVsIC0gMSkgKiAwLjE0O1xuXG4gICAgaWYgKHMuc3RvbWF0YU9wZW4pIHtcbiAgICAgIC8vIFRyYW5zcGlyYXRpb24gcHVsbCBkcml2ZW4gYnkgaGVhdC9zdW5cbiAgICAgIGNvbnN0IGV2YXBQdWxsID0gKDAuMzUgKyAocy5oZWF0IC8gMTAwKSAqIDAuOTUpO1xuICAgICAgLy8gTG93IHNvaWwgbW9pc3R1cmUgc3Bpa2VzIG5lZ2F0aXZlIHRlbnNpb24gc2hhcnBseSFcbiAgICAgIGNvbnN0IHNvaWxTdHJlc3MgPSBNYXRoLm1heCgwLCAoNTUgLSBzLnNvaWxNb2lzdHVyZSkgLyA1NSkgKiAzNDtcbiAgICAgIGNvbnN0IGhlYXRTdHJlc3MgPSBNYXRoLm1heCgwLCAocy5oZWF0IC0gNTgpIC8gNDIpICogNDQ7XG4gICAgICBjb25zdCB0YXJnZXRUZW5zaW9uID0gTWF0aC5taW4oMTAwLCAyOCArIGV2YXBQdWxsICogMjggKyBzb2lsU3RyZXNzICsgaGVhdFN0cmVzcyArIHMuZW1ib2xpc21zLmxlbmd0aCAqIDEwKTtcbiAgICAgIHMudGVuc2lvbiArPSAodGFyZ2V0VGVuc2lvbiAtIHMudGVuc2lvbikgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAxLjQ1KTtcblxuICAgICAgY29uc3Qgc29pbFN1cHBseSA9IE1hdGgubWluKDEsIHMuc29pbE1vaXN0dXJlIC8gMjgpO1xuICAgICAgcy54eWxlbUZsb3cgPSBNYXRoLm1pbigxLjAsICgwLjM1ICsgKHMudGVuc2lvbiAvIDEwMCkgKiAwLjY1KSAqIHNvaWxTdXBwbHkgKiBlbWJvbGlzbVBlbmFsdHkgKiBmcm9zdFZpc2Nvc2l0eSk7XG5cbiAgICAgIC8vIFNvaWwgbW9pc3R1cmUgY29uc3VtZWQgYnkgdHJhbnNwaXJhdGlvbiwgb2Zmc2V0IGJ5IHJvb3QgYWJzb3JwdGlvblxuICAgICAgY29uc3Qgc29pbERyYWluID0gKDIuOCArIChzLmhlYXQgLyAxMDApICogNC44KSAqIGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IHNvaWxSZWZpbGwgPSBjZmcuc29pbFJlZ2VuICogcm9vdEJvbnVzICogKHMud2VhdGhlckV2ZW50ID09PSAnbWluZXJhbF9mbHVzaCcgPyAxLjggOiAxLjApICogY2xhbXBlZER0O1xuICAgICAgcy5zb2lsTW9pc3R1cmUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHMuc29pbE1vaXN0dXJlIC0gc29pbERyYWluICsgc29pbFJlZmlsbCkpO1xuXG4gICAgICAvLyBDYW5vcHkgaHlkcmF0aW9uIGdhaW5zIGZyb20geHlsZW0gZmxvdywgbG9zZXMgdG8gaGVhdCBldmFwb3JhdGlvblxuICAgICAgY29uc3QgZXZhcExvc3MgPSAoMi4xICsgKHMuaGVhdCAvIDEwMCkgKiA1LjQpICogY2xhbXBlZER0O1xuICAgICAgY29uc3Qgd2F0ZXJEZWxpdmVyeSA9IHMueHlsZW1GbG93ICogOC42ICogY2xhbXBlZER0O1xuICAgICAgcy5oeWRyYXRpb24gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHMuaHlkcmF0aW9uICsgd2F0ZXJEZWxpdmVyeSAtIGV2YXBMb3NzKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEd1YXJkIGNlbGxzIGNsb3NlZDogdGVuc2lvbiBkcm9wcywgc29pbCBtb2lzdHVyZSByZWNvdmVycywgd2F0ZXIgY29uc2VydmVkXG4gICAgICBzLnRlbnNpb24gPSBNYXRoLm1heCg4LCBzLnRlbnNpb24gLSAyNCAqIGNsYW1wZWREdCk7XG4gICAgICBzLnh5bGVtRmxvdyA9IE1hdGgubWF4KDAuMDQsIHMueHlsZW1GbG93IC0gMS42ICogY2xhbXBlZER0KTtcbiAgICAgIGNvbnN0IHNvaWxSZWZpbGwgPSAoY2ZnLnNvaWxSZWdlbiAqIDEuNTUgKiByb290Qm9udXMpICogY2xhbXBlZER0O1xuICAgICAgcy5zb2lsTW9pc3R1cmUgPSBNYXRoLm1pbigxMDAsIHMuc29pbE1vaXN0dXJlICsgc29pbFJlZmlsbCk7XG4gICAgICAvLyBWZXJ5IHNsaWdodCBnZW50bGUgaHlkcmF0aW9uIGRyaWZ0IHdoZW4gY2xvc2VkIChtaW5pbWFsIGN1dGljdWxhciBsb3NzKVxuICAgICAgY29uc3QgY3V0aWN1bGFyTG9zcyA9ICgwLjY1ICsgKHMuaGVhdCAvIDEwMCkgKiAwLjgpICogY2xhbXBlZER0O1xuICAgICAgcy5oeWRyYXRpb24gPSBNYXRoLm1heCgwLCBzLmh5ZHJhdGlvbiAtIGN1dGljdWxhckxvc3MpO1xuICAgIH1cblxuICAgIC8vIDQuIEJ1YmJsZSBTdHJhaW4gV2FybmluZyAmIEVtYm9saXNtIENhdml0YXRpb25cbiAgICBpZiAocy50ZW5zaW9uID4gNzQpIHtcbiAgICAgIHMuc3RyYWluV2FybmluZyA9IE1hdGgubWluKDEsIChzLnRlbnNpb24gLSA3NCkgLyAyMik7XG4gICAgICBpZiAocy5zdHJhaW5XYXJuaW5nID4gMC4zNSAmJiBNYXRoLnJhbmRvbSgpIDwgY2xhbXBlZER0ICogMi4yKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKHsgdHlwZTogJ2J1YmJsZV93YXJuJyB9KTtcbiAgICAgIH1cbiAgICAgIGlmIChzLnRlbnNpb24gPiA4NyAmJiBzLmVtYm9saXNtcy5sZW5ndGggPCAzKSB7XG4gICAgICAgIHRoaXMuZW1ib2xpc21CdWlsZFRpbWVyICs9IGNsYW1wZWREdCAqICgocy50ZW5zaW9uIC0gODQpIC8gMTApO1xuICAgICAgICBpZiAodGhpcy5lbWJvbGlzbUJ1aWxkVGltZXIgPj0gMS44NSkge1xuICAgICAgICAgIHRoaXMuZW1ib2xpc21CdWlsZFRpbWVyID0gMDtcbiAgICAgICAgICBjb25zdCB5Tm9ybSA9IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC41MjtcbiAgICAgICAgICBzLmVtYm9saXNtcy5wdXNoKHtcbiAgICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgICAgeU5vcm0sXG4gICAgICAgICAgICBzZXZlcml0eTogMC44NSxcbiAgICAgICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgdHlwZTogJ2VtYm9saXNtX2Zvcm1lZCcsXG4gICAgICAgICAgICB5Tm9ybSxcbiAgICAgICAgICAgIGxhYmVsOiAnRW1ib2xpc20hIENsb3NlIFN0b21hdGEgJiBUYXAgQnViYmxlJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzLnN0cmFpbldhcm5pbmcgPSBNYXRoLm1heCgwLCBzLnN0cmFpbldhcm5pbmcgLSBjbGFtcGVkRHQgKiAyLjUpO1xuICAgICAgdGhpcy5lbWJvbGlzbUJ1aWxkVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmVtYm9saXNtQnVpbGRUaW1lciAtIGNsYW1wZWREdCAqIDEuNSk7XG4gICAgfVxuXG4gICAgLy8gTmF0dXJhbCBlbWJvbGlzbSBoZWFsaW5nIHdoZW4gZ3VhcmQgY2VsbHMgYXJlIGNsb3NlZCAmIHRlbnNpb24gaXMgbG93XG4gICAgZm9yIChsZXQgaSA9IHMuZW1ib2xpc21zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiID0gcy5lbWJvbGlzbXNbaV07XG4gICAgICBiLnBoYXNlICs9IGNsYW1wZWREdCAqIDQuNTtcbiAgICAgIGlmICghcy5zdG9tYXRhT3BlbiAmJiBzLnRlbnNpb24gPCA0OCkge1xuICAgICAgICBiLnNldmVyaXR5IC09IGNsYW1wZWREdCAqIDAuMjI7XG4gICAgICAgIGlmIChiLnNldmVyaXR5IDw9IDAuMDgpIHtcbiAgICAgICAgICBzLmVtYm9saXNtcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgcy5lbWJvbGlzbXNDbGVhcmVkICs9IDE7XG4gICAgICAgICAgcy5zY29yZSArPSA2MDtcbiAgICAgICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdlbWJvbGlzbV9jbGVhcmVkJywgeU5vcm06IGIueU5vcm0sIGxhYmVsOiAnQnViYmxlIERpc3NvbHZlZCEnIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gUGhvdG9zeW50aGVzaXMgJiBQaGxvZW0gU3VnYXIgRmxvd1xuICAgIGNvbnN0IGxhdGNoZWRQZXN0cyA9IHMucGVzdHMuZmlsdGVyKChwKSA9PiBwLmRpc3RhbmNlIDw9IDAuMDUpO1xuICAgIGNvbnN0IHBobG9lbUJsb2NrID0gTWF0aC5tYXgoMC4xNSwgMS4wIC0gbGF0Y2hlZFBlc3RzLmxlbmd0aCAqIDAuNDIpO1xuICAgIGNvbnN0IGNhblBob3Rvc3ludGhlc2l6ZSA9IHMuc3RvbWF0YU9wZW4gJiYgcy5oeWRyYXRpb24gPiAyMDtcbiAgICBpZiAoY2FuUGhvdG9zeW50aGVzaXplKSB7XG4gICAgICBjb25zdCBzdWdhclJhdGUgPSAocy5zdW5saWdodCAvIDEwMCkgKiAoMC40NSArIHMueHlsZW1GbG93ICogMC43NSkgKiAxMS4wO1xuICAgICAgcy5zdWdhclJlc2VydmUgPSBNYXRoLm1pbigxMDAsIHMuc3VnYXJSZXNlcnZlICsgc3VnYXJSYXRlICogY2xhbXBlZER0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgcy5zdWdhclJlc2VydmUgPSBNYXRoLm1heCgwLCBzLnN1Z2FyUmVzZXJ2ZSAtIDIuMiAqIGNsYW1wZWREdCk7XG4gICAgfVxuICAgIHMucGhsb2VtRmxvdyA9IE1hdGgubWluKDEuMCwgKDAuMjUgKyAocy5zdWdhclJlc2VydmUgLyAxMDApICogMC43NSkgKiBwaGxvZW1CbG9jayAqIGZyb3N0VmlzY29zaXR5KTtcblxuICAgIC8vIDYuIFRydW5rIFB1bHNlIFdhdmVzIHdoZW4geHlsZW0gcHVsbHMgc3Ryb25nbHlcbiAgICB0aGlzLnB1bHNlQ29vbGRvd24gLT0gY2xhbXBlZER0O1xuICAgIGlmIChzLnN0b21hdGFPcGVuICYmIHMueHlsZW1GbG93ID4gMC42MiAmJiB0aGlzLnB1bHNlQ29vbGRvd24gPD0gMCkge1xuICAgICAgdGhpcy5wdWxzZUNvb2xkb3duID0gMi40O1xuICAgICAgdGhpcy5zcGF3blB1bHNlKCdzYXBwaGlyZScsIHMueHlsZW1GbG93KTtcbiAgICAgIGV2ZW50cy5wdXNoKHsgdHlwZTogJ3B1bHNlX3dhdmUnLCB5Tm9ybTogMCB9KTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHMucHVsc2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gcy5wdWxzZXNbaV07XG4gICAgICBjb25zdCBkaXIgPSBwLmNvbG9yID09PSAnZ29sZCcgPyAtMSA6IDE7XG4gICAgICBwLnlOb3JtICs9IGRpciAqIGNsYW1wZWREdCAqIDAuNjg7XG4gICAgICBpZiAocC55Tm9ybSA+IDEuMDggfHwgcC55Tm9ybSA8IC0wLjA4KSB7XG4gICAgICAgIHMucHVsc2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBTcGF3biAmIE1vdmUgWHlsZW0gV2F0ZXIgQmVhZHMgJiBQaGxvZW0gU3VnYXIgRHJvcHNcbiAgICB0aGlzLndhdGVyU3Bhd25BY2N1bSArPSBjbGFtcGVkRHQgKiAoMC42ICsgcy54eWxlbUZsb3cgKiAzLjQpO1xuICAgIGlmICh0aGlzLndhdGVyU3Bhd25BY2N1bSA+PSAxLjAgJiYgcy5kcm9wbGV0cy5sZW5ndGggPCAzNikge1xuICAgICAgdGhpcy53YXRlclNwYXduQWNjdW0gPSAwO1xuICAgICAgcy5kcm9wbGV0cy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIGtpbmQ6ICd3YXRlcicsXG4gICAgICAgIHlOb3JtOiAwLjAsXG4gICAgICAgIGxhbmU6IChNYXRoLnJhbmRvbSgpICogMS40IC0gMC43KSxcbiAgICAgICAgc3BlZWQ6IDAuMjQgKyBzLnh5bGVtRmxvdyAqIDAuMjIsXG4gICAgICAgIHNpemU6IDAuODIgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChzLnN1Z2FyUmVzZXJ2ZSA+IDE4KSB7XG4gICAgICB0aGlzLnN1Z2FyU3Bhd25BY2N1bSArPSBjbGFtcGVkRHQgKiAoMC4zOCArIHMucGhsb2VtRmxvdyAqIDEuNjUpO1xuICAgICAgaWYgKHRoaXMuc3VnYXJTcGF3bkFjY3VtID49IDEuMCAmJiBzLmRyb3BsZXRzLmxlbmd0aCA8IDM2KSB7XG4gICAgICAgIHRoaXMuc3VnYXJTcGF3bkFjY3VtID0gMDtcbiAgICAgICAgcy5zdWdhclJlc2VydmUgPSBNYXRoLm1heCgwLCBzLnN1Z2FyUmVzZXJ2ZSAtIDYuNSk7XG4gICAgICAgIHMuZHJvcGxldHMucHVzaCh7XG4gICAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgICAga2luZDogJ3N1Z2FyJyxcbiAgICAgICAgICB5Tm9ybTogMS4wLFxuICAgICAgICAgIGxhbmU6IChNYXRoLnJhbmRvbSgpICogMS4zIC0gMC42NSksXG4gICAgICAgICAgc3BlZWQ6IDAuMiArIHMucGhsb2VtRmxvdyAqIDAuMixcbiAgICAgICAgICBzaXplOiAwLjg4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSBzLmRyb3BsZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBkID0gcy5kcm9wbGV0c1tpXTtcbiAgICAgIGlmIChkLmtpbmQgPT09ICd3YXRlcicgfHwgZC5raW5kID09PSAnbWluZXJhbF93YXRlcicpIHtcbiAgICAgICAgY29uc3QgbW92ZSA9ICgwLjA1ICsgcy54eWxlbUZsb3cgKiAwLjQ0KSAqIChkLmtpbmQgPT09ICdtaW5lcmFsX3dhdGVyJyA/IDEuMjUgOiAxLjApO1xuICAgICAgICBkLnlOb3JtICs9IG1vdmUgKiBjbGFtcGVkRHQ7XG4gICAgICAgIGlmIChkLnlOb3JtID49IDEuMCkge1xuICAgICAgICAgIGlmIChkLmtpbmQgPT09ICdtaW5lcmFsX3dhdGVyJykge1xuICAgICAgICAgICAgcy5oeWRyYXRpb24gPSBNYXRoLm1pbigxMDAsIHMuaHlkcmF0aW9uICsgNS41KTtcbiAgICAgICAgICAgIHMuc3VnYXJSZXNlcnZlID0gTWF0aC5taW4oMTAwLCBzLnN1Z2FyUmVzZXJ2ZSArIDEyKTtcbiAgICAgICAgICAgIHMuaGVpZ2h0TWV0ZXJzICs9IDAuOTtcbiAgICAgICAgICAgIHMuc2NvcmUgKz0gNTA7XG4gICAgICAgICAgfVxuICAgICAgICAgIHMuZHJvcGxldHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBHb2xkZW4gc3VnYXIgZHJvcCBkZXNjZW5kaW5nIHBobG9lbVxuICAgICAgICBjb25zdCBtb3ZlID0gKDAuMDcgKyBzLnBobG9lbUZsb3cgKiAwLjM2KTtcbiAgICAgICAgZC55Tm9ybSAtPSBtb3ZlICogY2xhbXBlZER0O1xuXG4gICAgICAgIC8vIENoZWNrIGlmIGEgbGF0Y2hlZCBwZXN0IHNpcGhvbnMgdGhpcyBzdWdhciBkcm9wIVxuICAgICAgICBsZXQgc2lwaG9uZWQgPSBmYWxzZTtcbiAgICAgICAgZm9yIChjb25zdCBwIG9mIGxhdGNoZWRQZXN0cykge1xuICAgICAgICAgIGlmIChNYXRoLmFicyhwLnlOb3JtIC0gZC55Tm9ybSkgPCAwLjA1NSkge1xuICAgICAgICAgICAgc2lwaG9uZWQgPSB0cnVlO1xuICAgICAgICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAncGVzdF9zaXBob24nLCB5Tm9ybTogZC55Tm9ybSB9KTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoc2lwaG9uZWQpIHtcbiAgICAgICAgICBzLmRyb3BsZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChkLnlOb3JtIDw9IDAuMCkge1xuICAgICAgICAgIC8vIERlbGl2ZXJlZCB0byBncm93aW5nIHJvb3RzIVxuICAgICAgICAgIHMuZHJvcGxldHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIHMuc3VnYXJzRGVsaXZlcmVkICs9IDE7XG4gICAgICAgICAgcy5zb2lsTW9pc3R1cmUgPSBNYXRoLm1pbigxMDAsIHMuc29pbE1vaXN0dXJlICsgNC41KTtcbiAgICAgICAgICBjb25zdCBoZWlnaHRHYWluID0gMS42NTtcbiAgICAgICAgICBzLmhlaWdodE1ldGVycyArPSBoZWlnaHRHYWluO1xuICAgICAgICAgIHMuc2NvcmUgKz0gNDU7XG4gICAgICAgICAgcy5yb290TGV2ZWwgPSBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcihzLnN1Z2Fyc0RlbGl2ZXJlZCAvIDcpKTtcbiAgICAgICAgICB0aGlzLnNwYXduUHVsc2UoJ2dvbGQnLCAwLjc1KTtcbiAgICAgICAgICBldmVudHMucHVzaCh7XG4gICAgICAgICAgICB0eXBlOiAnc3VnYXJfZGVsaXZlcmVkJyxcbiAgICAgICAgICAgIHlOb3JtOiAwLFxuICAgICAgICAgICAgbGFiZWw6IGArJHtoZWlnaHRHYWluLnRvRml4ZWQoMSl9bSBHcm93dGhgLFxuICAgICAgICAgICAgdmFsdWU6IDQ1LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gU29pbCBNaW5lcmFsc1xuICAgIHRoaXMubWluZXJhbFNwYXduVGltZXIgLT0gY2xhbXBlZER0ICogKHMud2VhdGhlckV2ZW50ID09PSAnbWluZXJhbF9mbHVzaCcgPyAyLjIgOiAxLjApO1xuICAgIGlmICh0aGlzLm1pbmVyYWxTcGF3blRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMubWluZXJhbFNwYXduVGltZXIgPSBjZmcubWluZXJhbEludGVydmFsO1xuICAgICAgdGhpcy5zcGF3blNvaWxNaW5lcmFsKCk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSBzLm1pbmVyYWxzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBtID0gcy5taW5lcmFsc1tpXTtcbiAgICAgIG0udHRsIC09IGNsYW1wZWREdDtcbiAgICAgIG0ucHVsc2VQaGFzZSArPSBjbGFtcGVkRHQgKiAzLjg7XG4gICAgICBpZiAobS50dGwgPD0gMCkge1xuICAgICAgICBzLm1pbmVyYWxzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA5LiBJbnZhc2l2ZSBQaGxvZW0gUGVzdHNcbiAgICB0aGlzLnBlc3RTcGF3blRpbWVyIC09IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy5wZXN0U3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnBlc3RTcGF3blRpbWVyID0gY2ZnLnBlc3RJbnRlcnZhbCAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUpO1xuICAgICAgdGhpcy5zcGF3blBlc3QoKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBwIG9mIHMucGVzdHMpIHtcbiAgICAgIHAud29iYmxlUGhhc2UgKz0gY2xhbXBlZER0ICogNi41O1xuICAgICAgaWYgKHAuZGlzdGFuY2UgPiAwKSB7XG4gICAgICAgIGNvbnN0IGFwcHJvYWNoU3BlZWQgPSBwLmtpbmQgPT09ICdhcGhpZCcgPyAwLjI0IDogMC4xNjtcbiAgICAgICAgcC5kaXN0YW5jZSA9IE1hdGgubWF4KDAsIHAuZGlzdGFuY2UgLSBhcHByb2FjaFNwZWVkICogY2xhbXBlZER0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAuY2hld1RpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxMC4gTGl2ZXMgaW5kaWNhdG9yICh2YXNjdWxhciBoZWFsdGggdGllcnMpICYgV2luL0xvc3MgQ2hlY2tzXG4gICAgcy5saXZlcyA9IHMuaHlkcmF0aW9uID4gNjAgPyAzIDogcy5oeWRyYXRpb24gPiAzMCA/IDIgOiBzLmh5ZHJhdGlvbiA+IDAgPyAxIDogMDtcblxuICAgIGlmIChzLnNjb3JlID4gcy5oaWdoU2NvcmUpIHtcbiAgICAgIHMuaGlnaFNjb3JlID0gcy5zY29yZTtcbiAgICB9XG5cbiAgICBpZiAocy5oeWRyYXRpb24gPD0gMC4xKSB7XG4gICAgICBzLmh5ZHJhdGlvbiA9IDA7XG4gICAgICBzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdnYW1lb3ZlcicsIGxhYmVsOiAnQ2Fub3B5IFdpbHRlZCEnIH0pO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuZW5kbGVzc01vZGUgJiYgcy5oZWlnaHRNZXRlcnMgPj0gcy50YXJnZXRNZXRlcnMpIHtcbiAgICAgIHMuaGVpZ2h0TWV0ZXJzID0gcy50YXJnZXRNZXRlcnM7XG4gICAgICBzLnNjb3JlICs9IDUwMDtcbiAgICAgIGlmIChzLnNjb3JlID4gcy5oaWdoU2NvcmUpIHMuaGlnaFNjb3JlID0gcy5zY29yZTtcbiAgICAgIHMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAndmljdG9yeScsIGxhYmVsOiAnMTAwbSBHaWFudCBSZWR3b29kIScgfSk7XG4gICAgfVxuXG4gICAgcmV0dXJuIGV2ZW50cztcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEFtYmllbnQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIGZvciAoY29uc3QgZCBvZiBzLmRyb3BsZXRzKSB7XG4gICAgICBpZiAoZC5raW5kID09PSAnd2F0ZXInIHx8IGQua2luZCA9PT0gJ21pbmVyYWxfd2F0ZXInKSB7XG4gICAgICAgIGQueU5vcm0gKz0gMC4xOCAqIGR0O1xuICAgICAgICBpZiAoZC55Tm9ybSA+IDEpIGQueU5vcm0gLT0gMTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGQueU5vcm0gLT0gMC4xNSAqIGR0O1xuICAgICAgICBpZiAoZC55Tm9ybSA8IDApIGQueU5vcm0gKz0gMTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjtBQUVaLE1BQU0sWUFBTixjQUF3QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUMxQyxjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDNUI7QUFBQSxJQUVBLFVBQWdCO0FBRWQsV0FBSyxLQUFLLE1BQU0sYUFBYSwwQ0FBMEM7QUFDdkUsV0FBSyxLQUFLLE1BQU0sY0FBYyx3Q0FBd0M7QUFHdEUsV0FBSyxLQUFLLFlBQVksZUFBZSwyQ0FBMkM7QUFBQSxRQUM5RSxZQUFZO0FBQUEsUUFDWixhQUFhO0FBQUEsTUFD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QUFZLEVBQUUsRUFBRSxRQUFRLE1BQU0sRUFBRSxZQUFZLEtBQUssR0FBRyxRQUFRLENBQUMsRUFBRSxVQUFVLEdBQUcsQ0FBQztBQUN4RyxVQUFFLFFBQVEsV0FBVyxJQUFJLEVBQUUsWUFBWSxFQUFFLEVBQUUsUUFBUSxHQUFHLEtBQUssTUFBTSxFQUFFLFlBQVksQ0FBQyxHQUFHLEVBQUUsWUFBWSxLQUFLLFFBQVEsR0FBRyxRQUFRLENBQUMsRUFBRSxVQUFVLEdBQUcsQ0FBQztBQUMxSSxhQUFLLFVBQVUsS0FBSyxHQUFHLFFBQVEsSUFBSSxRQUFRLElBQUksSUFBSSxFQUFFLGVBQWUsS0FBSyxPQUFRO0FBRWpGLFVBQUUsU0FBUyxXQUFXLElBQUksRUFBRSxZQUFZLEVBQUUsRUFBRSxRQUFRLE9BQU8sRUFBRSxZQUFZLEtBQUssR0FBRyxRQUFRLEVBQUUsRUFBRSxVQUFVLEdBQUcsQ0FBQztBQUMzRyxVQUFFLFNBQVMsV0FBVyxJQUFJLEVBQUUsWUFBWSxFQUFFLEVBQUUsUUFBUSxHQUFHLEtBQUssTUFBTSxFQUFFLFlBQVksQ0FBQyxHQUFHLEVBQUUsWUFBWSxLQUFLLFFBQVEsR0FBRyxRQUFRLEVBQUUsRUFBRSxVQUFVLEdBQUcsQ0FBQztBQUM1SSxhQUFLLFVBQVUsS0FBSyxHQUFHLFFBQVEsSUFBSSxRQUFRLElBQUksSUFBSSxFQUFFLGVBQWUsS0FBSyxRQUFRO0FBRWpGLFVBQUUsUUFBUSxXQUFXLElBQUksRUFBRSxZQUFZLEVBQUUsRUFBRSxRQUFRLE1BQU0sRUFBRSxZQUFZLEtBQUssR0FBRyxRQUFRLEdBQUcsRUFBRSxVQUFVLEdBQUcsQ0FBQztBQUMxRyxVQUFFLFFBQVEsV0FBVyxJQUFJLEVBQUUsWUFBWSxFQUFFLEVBQUUsUUFBUSxHQUFHLEtBQUssTUFBTSxLQUFLLEVBQUUsT0FBTyxHQUFHLENBQUMsTUFBRyxFQUFFLFlBQVksS0FBSyxRQUFRLEdBQUcsUUFBUSxHQUFHLEVBQUUsVUFBVSxHQUFHLENBQUM7QUFDL0ksYUFBSyxVQUFVLEtBQUssR0FBRyxRQUFRLEtBQUssUUFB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QUFBQSxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULFVBQVUsQ0FBQyxTQUFzQjtBQUMvQix1Q0FBK0IsSUFBSTtBQUNuQyxjQUFNLFNBQVMsS0FBSztBQUNwQixZQUFJLFFBQVE7QUFDVixpQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsT0FBTztBQUNsRCxlQUFHLGVBQWU7QUFBQSxVQUNwQixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxTQUFTO0FBQUEsRUFDOUI7QUFFQSxNQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIm0iLCAiYiIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
