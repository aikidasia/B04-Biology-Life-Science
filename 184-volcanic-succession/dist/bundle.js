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

  // ../tmp/pf-build-phaser-shim-52sp6R/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-52sp6R/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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

  // src/scenes/IslandScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/config.ts
  var MAX_YEARS = 150;
  var COLUMN_COUNT = 26;
  var BASE_YEARS_PER_SECOND = 1.25;
  var SPECIES_ORDER = ["lichen", "grass", "shrub", "pine", "oak"];
  var SPECIES = {
    lichen: {
      id: "lichen",
      name: "Lichens & Moss",
      textureKey: "lichen_moss",
      minSoil: 0,
      minShade: 0,
      shadeTolerant: true,
      soilBuildRate: 2.35,
      nutrientRate: 1.9,
      canopyContribution: 0.4,
      growthRate: 0.24,
      maxHeightPx: 42,
      tooltip: "Pioneer species: grows directly on bare basalt, secreting acids that weather lava rock into thin soil."
    },
    grass: {
      id: "grass",
      name: "Meadow Grass",
      textureKey: "meadow_grass",
      minSoil: 12,
      minShade: 0,
      shadeTolerant: false,
      soilBuildRate: 2,
      nutrientRate: 2.4,
      canopyContribution: 1,
      growthRate: 0.28,
      maxHeightPx: 66,
      tooltip: "Needs 12% soil & sunlight. Deep fibrous roots trap moisture and enrich organic humus."
    },
    shrub: {
      id: "shrub",
      name: "Hardy Shrubs",
      textureKey: "hardy_shrub",
      minSoil: 28,
      minShade: 0,
      shadeTolerant: false,
      soilBuildRate: 1.65,
      nutrientRate: 2.2,
      canopyContribution: 2.2,
      growthRate: 0.18,
      maxHeightPx: 88,
      tooltip: "Needs 28% soil. Woody branches shelter young tree seedlings and stabilize volcanic slopes."
    },
    pine: {
      id: "pine",
      name: "Pioneer Pines",
      textureKey: "pioneer_pine",
      minSoil: 45,
      minShade: 0,
      shadeTolerant: false,
      soilBuildRate: 1.15,
      nutrientRate: 1.4,
      canopyContribution: 4.5,
      growthRate: 0.13,
      maxHeightPx: 185,
      tooltip: "Needs 45% soil & sun. Fast-growing canopy trees that cast shade\u2014watch for bark beetles in monocultures!"
    },
    oak: {
      id: "oak",
      name: "Climax Oaks",
      textureKey: "climax_oak",
      minSoil: 65,
      minShade: 0,
      shadeTolerant: true,
      soilBuildRate: 1.1,
      nutrientRate: 1.9,
      canopyContribution: 6.2,
      growthRate: 0.085,
      maxHeightPx: 215,
      tooltip: "Needs 65% soil. Shade-tolerant broadleaf giants that anchor a resilient Climax Woodland and attract fauna."
    }
  };

  // src/scenes/IslandScene.ts
  var IslandScene = class extends import_phaser.default.Scene {
    sim;
    ui;
    audio;
    // Background & parallax
    skyBg;
    volcanoLayer;
    weatherTint;
    // Island terrain canvas layer (crisp pattern-clipped basalt + dynamic soil stratum + nutrient glow)
    terrainTexKey = "island_terrain_canvas";
    terrainCanvasTex;
    terrainImage;
    basaltPattern = null;
    soilPattern = null;
    terrainDirty = true;
    lastTerrainRedrawTime = -1;
    terrainOverlayGfx;
    fxGfx;
    // Flora sprites per column
    colVisuals = [];
    // Fauna & beetles
    birds = [];
    deer = [];
    beetleSprites = [];
    // Particles
    particles = [];
    lightningAlpha = 0;
    lightningColIndex = -1;
    // Pointer dispersal state
    isPointerDown = false;
    lastDisperseTime = 0;
    lastRejectToastTime = 0;
    elapsedSec = 0;
    uiSyncAccum = 0;
    bgmStarted = false;
    // Cached layout geometry
    viewW = 1280;
    viewH = 720;
    islandLeft = 80;
    islandRight = 1200;
    seaLineY = 540;
    peakHeight = 145;
    boundResize;
    constructor() {
      super({ key: "IslandScene" });
    }
    attachRuntime(sim, ui, audio) {
      this.sim = sim;
      this.ui = ui;
      this.audio = audio;
    }
    preload() {
      this.load.image("sky_ocean_bg", "assets/backgrounds/sky_ocean_bg.png");
      this.load.image("volcano_mid_layer", "assets/backgrounds/volcano_mid_layer.png");
      this.load.image("basalt_tile", "assets/backgrounds/basalt_tile.png");
      this.load.image("soil_tile", "assets/backgrounds/soil_tile.png");
      this.load.image("lichen_moss", "assets/sprites/lichen_moss.png");
      this.load.image("meadow_grass", "assets/sprites/meadow_grass.png");
      this.load.image("hardy_shrub", "assets/sprites/hardy_shrub.png");
      this.load.image("pioneer_pine", "assets/sprites/pioneer_pine.png");
      this.load.image("climax_oak", "assets/sprites/climax_oak.png");
      this.load.image("charred_snag", "assets/sprites/charred_snag.png");
      this.load.image("beetle_swarm", "assets/sprites/beetle_swarm.png");
      this.load.spritesheet("fauna_bird_fly", "assets/sprites/fauna_bird_fly_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("fauna_deer_walk", "assets/sprites/fauna_deer_walk_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.colVisuals = [];
      this.birds = [];
      this.deer = [];
      this.beetleSprites = [];
      this.particles = [];
      this.isPointerDown = false;
      this.lastDisperseTime = 0;
      this.lastRejectToastTime = 0;
      this.lastTerrainRedrawTime = -1;
      this.uiSyncAccum = 0;
      this.lightningAlpha = 0;
      this.lightningColIndex = -1;
      this.elapsedSec = 0;
      this.terrainDirty = true;
      if (!this.anims.exists("bird_fly")) {
        this.anims.create({
          key: "bird_fly",
          frames: this.anims.generateFrameNumbers("fauna_bird_fly", { start: 2, end: 25 }),
          frameRate: 11,
          repeat: -1
        });
      }
      if (!this.anims.exists("deer_walk")) {
        this.anims.create({
          key: "deer_walk",
          frames: this.anims.generateFrameNumbers("fauna_deer_walk", { start: 2, end: 23 }),
          frameRate: 10,
          repeat: -1
        });
      }
      this.skyBg = this.add.image(0, 0, "sky_ocean_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.volcanoLayer = this.add.image(0, 0, "volcano_mid_layer").setOrigin(0.5, 0.5).setDepth(2).setAlpha(0.92);
      if (this.textures.exists(this.terrainTexKey)) {
        this.textures.remove(this.terrainTexKey);
      }
      this.terrainCanvasTex = this.textures.createCanvas(
        this.terrainTexKey,
        Math.max(320, Math.round(this.scale.width)),
        Math.max(240, Math.round(this.scale.height))
      ) ?? void 0;
      this.terrainImage = this.add.image(0, 0, this.terrainTexKey).setOrigin(0, 0).setDepth(12);
      this.buildTerrainPatterns();
      this.terrainOverlayGfx = this.add.graphics().setDepth(14);
      for (let i = 0; i < COLUMN_COUNT; i++) {
        const snag = this.add.image(0, 0, "charred_snag").setOrigin(0.5, 0.96).setDepth(18).setVisible(false);
        const oak = this.add.image(0, 0, "climax_oak").setOrigin(0.5, 0.95).setDepth(20).setVisible(false);
        const pine = this.add.image(0, 0, "pioneer_pine").setOrigin(0.5, 0.96).setDepth(22).setVisible(false);
        const shrub = this.add.image(0, 0, "hardy_shrub").setOrigin(0.5, 0.94).setDepth(25).setVisible(false);
        const grass = this.add.image(0, 0, "meadow_grass").setOrigin(0.5, 0.94).setDepth(27).setVisible(false);
        const lichen = this.add.image(0, 0, "lichen_moss").setOrigin(0.5, 0.88).setDepth(29).setVisible(false);
        this.colVisuals.push({
          snag,
          lichen,
          grass,
          shrub,
          pine,
          oak,
          swayPhase: i * 0.73
        });
      }
      for (let i = 0; i < 14; i++) {
        const b = this.add.image(0, 0, "beetle_swarm").setOrigin(0.5, 0.5).setDepth(35).setVisible(false);
        this.beetleSprites.push(b);
      }
      this.weatherTint = this.add.rectangle(0, 0, 1280, 720, 1780792, 0).setOrigin(0, 0).setDepth(38);
      this.fxGfx = this.add.graphics().setDepth(42);
      this.input.on("pointerdown", (pointer) => {
        this.unlockAudio();
        if (this.sim.screen !== "playing") return;
        this.isPointerDown = true;
        this.tryDisperseAtScreen(pointer.x, pointer.y, true);
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isPointerDown || this.sim.screen !== "playing") return;
        const now = this.time.now;
        if (now - this.lastDisperseTime > 95) {
          this.tryDisperseAtScreen(pointer.x, pointer.y, false);
        }
      });
      this.input.on("pointerup", () => {
        this.isPointerDown = false;
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.sim.screen !== "playing") return;
        const keyMap = {
          "1": "lichen",
          "2": "grass",
          "3": "shrub",
          "4": "pine",
          "5": "oak"
        };
        if (keyMap[ev.key]) {
          this.sim.selectedSpecies = keyMap[ev.key];
          this.audio.playSfx("click", { volume: 0.45 });
          this.syncUI();
        } else if (ev.code === "Space") {
          this.sim.speed = this.sim.speed === 0 ? 1 : 0;
          this.audio.playSfx("click", { volume: 0.45 });
          this.syncUI();
        }
      });
      this.boundResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
      });
      this.layout(this.scale.width, this.scale.height);
      this.redrawTerrainAndFlora();
      this.syncUI();
    }
    unlockAudio() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 900 });
      }
    }
    startScenario(id) {
      this.unlockAudio();
      this.sim.reset(id, "playing");
      this.clearFauna();
      this.particles = [];
      this.terrainDirty = true;
      this.ui.showPlaying();
      this.redrawTerrainAndFlora();
      this.syncUI();
      this.audio.playSfx("click", { volume: 0.5 });
    }
    onEventTriggered(kind, colIndex) {
      if (kind === "rain") {
        this.audio.playSfx("rain", { volume: 0.55 });
      } else if (kind === "fire") {
        this.lightningAlpha = 0.85;
        this.lightningColIndex = colIndex ?? Math.floor(COLUMN_COUNT / 2);
        this.audio.playSfx("thunder", { volume: 0.65 });
      } else if (kind === "beetle") {
        this.audio.playSfx("beetle", { volume: 0.5 });
      }
    }
    onStageMilestone() {
      this.audio.playSfx("milestone", { volume: 0.6 });
    }
    clearFauna() {
      for (const b of this.birds) b.sprite.destroy();
      for (const d of this.deer) d.sprite.destroy();
      this.birds = [];
      this.deer = [];
      this.sim.faunaCount = 0;
    }
    buildTerrainPatterns() {
      if (!this.terrainCanvasTex) return;
      const ctx = this.terrainCanvasTex.getContext();
      const makeScaledPattern = (key, targetSize) => {
        const src = this.textures.get(key)?.getSourceImage();
        if (!src) return null;
        const off = document.createElement("canvas");
        off.width = targetSize;
        off.height = targetSize;
        const octx = off.getContext("2d");
        if (!octx) return null;
        octx.drawImage(src, 0, 0, targetSize, targetSize);
        return ctx.createPattern(off, "repeat");
      };
      this.basaltPattern = makeScaledPattern("basalt_tile", 280);
      this.soilPattern = makeScaledPattern("soil_tile", 240);
    }
    layout(w, h) {
      this.viewW = Math.max(320, Math.round(w));
      this.viewH = Math.max(240, Math.round(h));
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.skyBg.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
      const volScale = Math.max(this.viewW / 2048, this.viewH / 1024) * 0.92;
      this.volcanoLayer.setPosition(this.viewW * 0.5, this.viewH * 0.44).setScale(volScale);
      this.weatherTint.setSize(this.viewW, this.viewH);
      const compact = this.viewH < 500;
      const marginX = Math.max(28, this.viewW * 0.06);
      this.islandLeft = marginX;
      this.islandRight = this.viewW - marginX;
      this.seaLineY = this.viewH * (compact ? 0.74 : 0.77);
      this.peakHeight = Math.min(this.viewH * (compact ? 0.2 : 0.21), 165);
      if (this.terrainCanvasTex) {
        if (this.terrainCanvasTex.width !== this.viewW || this.terrainCanvasTex.height !== this.viewH) {
          this.terrainCanvasTex.setSize(this.viewW, this.viewH);
          this.terrainImage.setDisplaySize(this.viewW, this.viewH);
          this.buildTerrainPatterns();
        }
      }
      this.terrainDirty = true;
      this.redrawTerrainAndFlora();
    }
    getSurfacePoint(xNorm) {
      const clamped = Math.max(0, Math.min(1, xNorm));
      const idxFloat = clamped * (COLUMN_COUNT - 1);
      const i0 = Math.floor(idxFloat);
      const i1 = Math.min(COLUMN_COUNT - 1, i0 + 1);
      const t = idxFloat - i0;
      const elev = this.sim.columns[i0].elevationNorm * (1 - t) + this.sim.columns[i1].elevationNorm * t;
      const x = this.islandLeft + clamped * (this.islandRight - this.islandLeft);
      const y = this.seaLineY - elev * this.peakHeight;
      return { x, y };
    }
    tryDisperseAtScreen(sx, sy, isClick) {
      if (sy < 54 || sy > this.viewH - 78) return;
      if (sx < this.islandLeft - 30 || sx > this.islandRight + 30) return;
      const xNorm = Math.max(0, Math.min(1, (sx - this.islandLeft) / (this.islandRight - this.islandLeft)));
      const result = this.sim.disperseAt(xNorm);
      this.lastDisperseTime = this.time.now;
      const surf = this.getSurfacePoint(xNorm);
      if (result.ok) {
        this.audio.playSfx("seed", { volume: 0.45, jitter: 0.14, minGapMs: 75 });
        this.spawnSporeBurst(surf.x, surf.y - 12, this.sim.selectedSpecies);
        this.syncUI();
      } else if (isClick && result.reason && this.time.now - this.lastRejectToastTime > 700) {
        this.lastRejectToastTime = this.time.now;
        this.audio.playSfx("reject", { volume: 0.4 });
        this.spawnFloatingNotice(surf.x, surf.y - 36, result.reason);
      }
    }
    spawnFloatingNotice(x, y, message) {
      const clampedX = Math.max(150, Math.min(this.viewW - 150, x));
      const txt = this.add.text(clampedX, y, message, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#ffe4b8",
        backgroundColor: "rgba(22,28,32,0.88)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(50);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 1550,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnSporeBurst(x, y, species) {
      const colorMap = {
        lichen: 11462810,
        grass: 15389804,
        shrub: 7783019,
        pine: 6203509,
        oak: 15911003
      };
      const col = colorMap[species];
      for (let i = 0; i < 10; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 34,
          y: y - 16 - Math.random() * 24,
          vx: (Math.random() - 0.5) * 38,
          vy: 18 + Math.random() * 28,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          size: 2.5 + Math.random() * 2.5,
          color: col,
          alpha: 0.95,
          kind: "spore"
        });
      }
    }
    syncUI() {
      this.ui.update(this.sim.getSnapshot(), this.sim.getMaxSoilDepth());
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.elapsedSec += dt;
      if (this.sim.screen === "playing") {
        this.sim.step(dt);
      }
      this.updateWeatherAndParticles(dt);
      this.updateFauna(dt);
      this.redrawTerrainAndFlora();
      this.uiSyncAccum += dt;
      if (this.uiSyncAccum >= 0.14) {
        this.uiSyncAccum = 0;
        this.syncUI();
      }
    }
    updateWeatherAndParticles(dt) {
      const targetTint = this.sim.weather === "rain" ? { color: 1981010, alpha: 0.24 } : this.sim.weather === "ash" ? { color: 3880240, alpha: 0.34 } : { color: 16112014, alpha: this.sim.getSnapshot().stage === "Climax Woodland" ? 0.06 : 0 };
      this.weatherTint.setFillStyle(targetTint.color, targetTint.alpha);
      if (Math.random() < dt * 2.8) {
        this.particles.push({
          x: this.viewW * 0.58 + (Math.random() - 0.5) * 18,
          y: this.viewH * 0.32,
          vx: 10 + Math.random() * 10,
          vy: -16 - Math.random() * 14,
          life: 0,
          maxLife: 2.8 + Math.random() * 1.4,
          size: 6 + Math.random() * 8,
          color: 15134194,
          alpha: 0.22,
          kind: "steam"
        });
      }
      if (this.sim.weather === "rain") {
        const count = Math.min(10, Math.ceil(dt * 120));
        for (let i = 0; i < count; i++) {
          this.particles.push({
            x: Math.random() * (this.viewW + 140),
            y: -15,
            vx: -115,
            vy: 480 + Math.random() * 140,
            life: 0,
            maxLife: 1.8,
            size: 1.6,
            color: 12444927,
            alpha: 0.55,
            kind: "rain"
          });
        }
      }
      if (this.sim.weather === "ash") {
        const count = Math.min(7, Math.ceil(dt * 70));
        for (let i = 0; i < count; i++) {
          this.particles.push({
            x: Math.random() * this.viewW,
            y: -10,
            vx: -24 + Math.random() * 48,
            vy: 42 + Math.random() * 38,
            life: 0,
            maxLife: 6.5,
            size: 2.4 + Math.random() * 2.5,
            color: 6051666,
            alpha: 0.72,
            kind: "ash"
          });
        }
      }
      for (const c of this.sim.columns) {
        if (c.burnTimer > 0 && Math.random() < dt * 16) {
          const pt = this.getSurfacePoint(c.xNorm);
          this.particles.push({
            x: pt.x + (Math.random() - 0.5) * 28,
            y: pt.y - 6,
            vx: (Math.random() - 0.5) * 26,
            vy: -45 - Math.random() * 55,
            life: 0,
            maxLife: 0.8 + Math.random() * 0.5,
            size: 3 + Math.random() * 3.5,
            color: Math.random() < 0.5 ? 16743209 : 16765517,
            alpha: 0.9,
            kind: "ember"
          });
        }
      }
      const snap = this.sim.getSnapshot();
      if (snap.canopyCover >= 35 && this.sim.weather === "sunny" && Math.random() < dt * 2.2) {
        const xNorm = 0.15 + Math.random() * 0.7;
        const pt = this.getSurfacePoint(xNorm);
        this.particles.push({
          x: pt.x,
          y: pt.y - 24 - Math.random() * 55,
          vx: (Math.random() - 0.5) * 32,
          vy: (Math.random() - 0.5) * 14,
          life: 0,
          maxLife: 3.5,
          size: 3.2,
          color: Math.random() < 0.5 ? 16770168 : 10217215,
          alpha: 0.9,
          kind: "butterfly"
        });
      }
      if (this.lightningAlpha > 0) {
        this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 2.8);
      }
      this.fxGfx.clear();
      if (this.lightningAlpha > 0.02 && this.lightningColIndex >= 0) {
        const pt = this.getSurfacePoint(this.sim.columns[this.lightningColIndex].xNorm);
        this.fxGfx.lineStyle(3.5, 16775375, this.lightningAlpha);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(pt.x + 28, 0);
        this.fxGfx.lineTo(pt.x - 10, pt.y * 0.35);
        this.fxGfx.lineTo(pt.x + 14, pt.y * 0.65);
        this.fxGfx.lineTo(pt.x, pt.y);
        this.fxGfx.strokePath();
      }
      const alive = [];
      for (const p of this.particles) {
        p.life += dt;
        if (p.life >= p.maxLife || p.y > this.viewH + 30) continue;
        if (p.kind === "butterfly") {
          p.vy += Math.sin(this.elapsedSec * 7 + p.x) * 24 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const fade = 1 - p.life / p.maxLife;
        const a = p.alpha * (p.kind === "rain" ? 1 : fade);
        if (p.kind === "rain") {
          this.fxGfx.lineStyle(p.size, p.color, a);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(p.x, p.y);
          this.fxGfx.lineTo(p.x - 6, p.y + 18);
          this.fxGfx.strokePath();
        } else {
          this.fxGfx.fillStyle(p.color, a);
          this.fxGfx.fillCircle(p.x, p.y, p.size);
        }
        alive.push(p);
      }
      this.particles = alive.slice(-260);
    }
    updateFauna(dt) {
      const snap = this.sim.getSnapshot();
      const targetBirds = snap.canopyCover >= 58 ? 4 : snap.canopyCover >= 25 ? 2 : 0;
      const targetDeer = snap.canopyCover >= 64 ? 2 : snap.canopyCover >= 42 ? 1 : 0;
      while (this.birds.length < targetBirds) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        const sp = this.add.sprite(0, 0, "fauna_bird_fly").setDepth(32);
        sp.play("bird_fly");
        sp.setScale(0.11);
        sp.setFlipX(dir < 0);
        this.birds.push({
          sprite: sp,
          xNorm: dir === 1 ? -0.05 : 1.05,
          yFrac: 0.2 + Math.random() * 0.22,
          speed: 0.045 + Math.random() * 0.035,
          dir,
          bobPhase: Math.random() * Math.PI * 2
        });
      }
      while (this.deer.length < targetDeer) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        const sp = this.add.sprite(0, 0, "fauna_deer_walk").setOrigin(0.5, 0.92).setDepth(30);
        sp.play("deer_walk");
        sp.setScale(0.13);
        sp.setFlipX(dir < 0);
        this.deer.push({
          sprite: sp,
          xNorm: 0.25 + Math.random() * 0.5,
          speed: 0.018 + Math.random() * 0.01,
          dir,
          pauseTimer: 0
        });
      }
      this.sim.faunaCount = this.birds.length + this.deer.length;
      for (const b of this.birds) {
        b.xNorm += b.dir * b.speed * dt;
        if (b.xNorm > 1.12) {
          b.dir = -1;
          b.sprite.setFlipX(true);
        } else if (b.xNorm < -0.12) {
          b.dir = 1;
          b.sprite.setFlipX(false);
        }
        const px = b.xNorm * this.viewW;
        const py = b.yFrac * this.viewH + Math.sin(this.elapsedSec * 3.2 + b.bobPhase) * 14;
        b.sprite.setPosition(px, py);
      }
      for (const d of this.deer) {
        if (d.pauseTimer > 0) {
          d.pauseTimer -= dt;
        } else {
          d.xNorm += d.dir * d.speed * dt;
          if (d.xNorm > 0.82) {
            d.dir = -1;
            d.sprite.setFlipX(true);
            d.pauseTimer = 1.4;
          } else if (d.xNorm < 0.18) {
            d.dir = 1;
            d.sprite.setFlipX(false);
            d.pauseTimer = 1.4;
          }
        }
        const pt = this.getSurfacePoint(d.xNorm);
        d.sprite.setPosition(pt.x, pt.y + 4);
      }
      const affectedCols = this.sim.columns.filter((c) => c.beetleTimer > 0);
      for (let i = 0; i < this.beetleSprites.length; i++) {
        const b = this.beetleSprites[i];
        if (affectedCols.length === 0) {
          b.setVisible(false);
          continue;
        }
        const col = affectedCols[i % affectedCols.length];
        const pt = this.getSurfacePoint(col.xNorm);
        const orbit = this.elapsedSec * 4.5 + i * 1.3;
        b.setVisible(true);
        b.setScale(0.095);
        b.setPosition(
          pt.x + Math.cos(orbit) * (20 + i % 3 * 10),
          pt.y - 36 - i % 4 * 18 + Math.sin(orbit * 1.4) * 12
        );
        b.setFlipX(Math.sin(orbit) < 0);
      }
    }
    redrawTerrainCanvas() {
      if (!this.terrainCanvasTex) return;
      const ctx = this.terrainCanvasTex.getContext();
      const w = this.terrainCanvasTex.width;
      const h = this.terrainCanvasTex.height;
      const cols = this.sim.columns;
      const maxSoilPx = Math.min(54, this.peakHeight * 0.42);
      const waterTopY = this.seaLineY + 14;
      ctx.clearRect(0, 0, w, h);
      const pts = [];
      for (let i = 0; i < COLUMN_COUNT; i++) {
        pts.push(this.getSurfacePoint(cols[i].xNorm));
      }
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.islandLeft - 22, h + 4);
      ctx.lineTo(this.islandLeft - 14, waterTopY + 4);
      for (let i = 0; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.lineTo(this.islandRight + 14, waterTopY + 4);
      ctx.lineTo(this.islandRight + 22, h + 4);
      ctx.closePath();
      ctx.fillStyle = this.basaltPattern || "#24292e";
      ctx.fill();
      ctx.clip();
      const rockGrad = ctx.createLinearGradient(0, this.seaLineY - this.peakHeight, 0, h);
      rockGrad.addColorStop(0, "rgba(18, 22, 26, 0.12)");
      rockGrad.addColorStop(0.55, "rgba(14, 18, 22, 0.34)");
      rockGrad.addColorStop(1, "rgba(10, 14, 18, 0.72)");
      ctx.fillStyle = rockGrad;
      ctx.fillRect(0, 0, w, h);
      const hasSoil = cols.some((c) => c.soilDepth > 1.5);
      if (hasSoil) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pts[0].x - 10, pts[0].y + 8);
        for (let i = 0; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.lineTo(pts[pts.length - 1].x + 10, pts[pts.length - 1].y + 8);
        for (let i = pts.length - 1; i >= 0; i--) {
          const thick = cols[i].soilDepth / 100 * maxSoilPx;
          ctx.lineTo(pts[i].x, pts[i].y + thick);
        }
        ctx.closePath();
        ctx.fillStyle = this.soilPattern || "#4e3522";
        ctx.fill();
        ctx.clip();
        for (let i = 0; i < pts.length; i++) {
          const c = cols[i];
          if (c.soilDepth < 3) continue;
          const thick = c.soilDepth / 100 * maxSoilPx;
          const cy = pts[i].y + thick * 0.5;
          const rad = Math.max(18, thick * 1.15);
          const alpha = Math.min(0.46, c.nutrients / 100 * 0.42);
          const rgb = c.moisture > 72 ? "92, 222, 184" : c.nutrients > 62 ? "168, 232, 108" : "234, 192, 98";
          const g = ctx.createRadialGradient(pts[i].x, cy, 2, pts[i].x, cy, rad);
          g.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
          g.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = g;
          ctx.fillRect(pts[i].x - rad, cy - rad, rad * 2, rad * 2);
        }
        ctx.restore();
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const thick = cols[i].soilDepth / 100 * maxSoilPx;
          if (i === 0) ctx.moveTo(pts[i].x, pts[i].y + thick);
          else ctx.lineTo(pts[i].x, pts[i].y + thick);
        }
        ctx.strokeStyle = "rgba(24, 18, 12, 0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(this.islandLeft - 14, waterTopY + 4);
      for (let i = 0; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.lineTo(this.islandRight + 14, waterTopY + 4);
      ctx.strokeStyle = "rgba(22, 28, 32, 0.9)";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.stroke();
      const seaGrad = ctx.createLinearGradient(0, waterTopY, 0, h);
      seaGrad.addColorStop(0, "rgba(38, 128, 148, 0.56)");
      seaGrad.addColorStop(0.45, "rgba(24, 86, 106, 0.72)");
      seaGrad.addColorStop(1, "rgba(14, 48, 66, 0.88)");
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, waterTopY, w, h - waterTopY);
      this.terrainCanvasTex.refresh();
    }
    redrawTerrainAndFlora() {
      const cols = this.sim.columns;
      if (this.terrainDirty || this.elapsedSec - this.lastTerrainRedrawTime >= 0.1) {
        this.terrainDirty = false;
        this.lastTerrainRedrawTime = this.elapsedSec;
        this.redrawTerrainCanvas();
      }
      this.terrainOverlayGfx.clear();
      const waveShift = Math.sin(this.elapsedSec * 1.8) * 3;
      this.terrainOverlayGfx.lineStyle(2.5, 15005685, 0.52);
      this.terrainOverlayGfx.beginPath();
      this.terrainOverlayGfx.moveTo(0, this.seaLineY + 15 + waveShift);
      this.terrainOverlayGfx.lineTo(this.viewW, this.seaLineY + 15 - waveShift);
      this.terrainOverlayGfx.strokePath();
      const worldScale = Math.min(1, this.viewH / 720);
      const windSway = Math.sin(this.elapsedSec * 1.7) * 0.035;
      for (let i = 0; i < COLUMN_COUNT; i++) {
        const c = cols[i];
        const vis = this.colVisuals[i];
        const pt = this.getSurfacePoint(c.xNorm);
        const sway = windSway * Math.sin(this.elapsedSec * 1.3 + vis.swayPhase);
        if (c.hasSnag) {
          const s = 155 / 512 * worldScale;
          vis.snag.setVisible(true).setPosition(pt.x, pt.y + 6).setScale(s);
        } else {
          vis.snag.setVisible(false);
        }
        if (c.lichen > 0.02) {
          const sc = SPECIES.lichen.maxHeightPx / 128 * (0.45 + c.lichen * 0.65) * worldScale;
          vis.lichen.setVisible(true).setPosition(pt.x, pt.y + 4).setScale(sc);
        } else {
          vis.lichen.setVisible(false);
        }
        if (c.grass > 0.02) {
          const sc = SPECIES.grass.maxHeightPx / 256 * (0.35 + c.grass * 0.7) * worldScale;
          vis.grass.setVisible(true).setPosition(pt.x, pt.y + 5).setScale(sc).setRotation(sway * 1.4);
        } else {
          vis.grass.setVisible(false);
        }
        if (c.shrub > 0.02) {
          const sc = SPECIES.shrub.maxHeightPx / 256 * (0.32 + c.shrub * 0.72) * worldScale;
          vis.shrub.setVisible(true).setPosition(pt.x + 5, pt.y + 6).setScale(sc).setRotation(sway * 0.8);
        } else {
          vis.shrub.setVisible(false);
        }
        if (c.pine > 0.02) {
          const sc = SPECIES.pine.maxHeightPx / 512 * (0.28 + c.pine * 0.78) * worldScale;
          vis.pine.setVisible(true).setPosition(pt.x - 4, pt.y + 6).setScale(sc).setRotation(sway * 0.65);
          if (c.beetleTimer > 0) {
            vis.pine.setTint(14198890);
          } else {
            vis.pine.clearTint();
          }
        } else {
          vis.pine.setVisible(false);
        }
        if (c.oak > 0.02) {
          const sc = SPECIES.oak.maxHeightPx / 512 * (0.26 + c.oak * 0.82) * worldScale;
          vis.oak.setVisible(true).setPosition(pt.x + 2, pt.y + 8).setScale(sc).setRotation(sway * 0.45);
        } else {
          vis.oak.setVisible(false);
        }
      }
    }
  };

  // src/simulation.ts
  var EcologySimulation = class {
    scenario = "primary";
    screen = "title";
    year = 0;
    speed = 1;
    selectedSpecies = "lichen";
    weather = "sunny";
    weatherTimer = 14;
    activeEvent = null;
    eventBannerTimer = 0;
    columns = [];
    completedNotified = false;
    faunaCount = 0;
    lastStage = "Bare Basalt";
    nextHazardTimer = 18;
    rngState = 1337;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.reset("primary", "title");
    }
    rand() {
      this.rngState |= 0;
      this.rngState = this.rngState + 1831565813 | 0;
      let t = Math.imul(this.rngState ^ this.rngState >>> 15, 1 | this.rngState);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    reset(scenario, screen = "playing") {
      this.scenario = scenario;
      this.screen = screen;
      this.year = 0;
      this.speed = 1;
      this.weather = "sunny";
      this.weatherTimer = 14;
      this.activeEvent = null;
      this.eventBannerTimer = 0;
      this.completedNotified = false;
      this.nextHazardTimer = scenario === "primary" ? 22 : 16;
      this.rngState = scenario === "primary" ? 18401 : 18402;
      this.selectedSpecies = scenario === "primary" ? "lichen" : "grass";
      this.columns = [];
      for (let i = 0; i < COLUMN_COUNT; i++) {
        const xNorm = i / (COLUMN_COUNT - 1);
        const arch = Math.sin(xNorm * Math.PI);
        const ridge = Math.pow(arch, 0.72) * 0.78 + Math.sin(xNorm * Math.PI * 3) * 0.08 * arch + Math.cos(xNorm * Math.PI * 2 - 0.5) * 0.06 * arch;
        const elevationNorm = Math.max(0.08, Math.min(1, ridge));
        const isSecondary = scenario === "secondary";
        const snagSpot = isSecondary && i >= 3 && i <= COLUMN_COUNT - 4 && (i % 3 === 1 || i === 12);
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
          beetleTimer: 0
        });
      }
      this.lastStage = this.computeStage();
    }
    getMaxSoilDepth() {
      let m = 0;
      for (const c of this.columns) {
        if (c.soilDepth > m) m = c.soilDepth;
      }
      return m;
    }
    disperseAt(xNorm, speciesId = this.selectedSpecies) {
      const clamped = Math.max(0, Math.min(1, xNorm));
      const idx = Math.round(clamped * (COLUMN_COUNT - 1));
      const col = this.columns[idx];
      const spec = SPECIES[speciesId];
      if (col.burnTimer > 0.2) {
        return { ok: false, reason: "Ground is still smoldering from spot fire!", colIndex: idx };
      }
      if (col.soilDepth + 0.5 < spec.minSoil) {
        const hint = spec.minSoil <= 12 ? "Disperse Lichens & Moss first to weather basalt." : `Needs ${spec.minSoil}% soil (here: ${Math.round(col.soilDepth)}%).`;
        return { ok: false, reason: hint, colIndex: idx };
      }
      if (!spec.shadeTolerant && col.shade > 78 && speciesId === "grass") {
        return {
          ok: false,
          reason: "Too shaded for Meadow Grass \u2014 try shade-tolerant Climax Oaks!",
          colIndex: idx
        };
      }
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
        if (speciesId === "lichen") {
          c.soilDepth = Math.min(100, c.soilDepth + (t === 0 ? 1.4 : 0.45));
          c.nutrients = Math.min(100, c.nutrients + (t === 0 ? 1.2 : 0.4));
        }
      }
      return { ok: plantedAny, reason: plantedAny ? void 0 : "Already dense here!", colIndex: idx };
    }
    triggerEvent(kind) {
      if (kind === "rain") {
        this.weather = "rain";
        this.weatherTimer = 10;
        this.activeEvent = "Rainstorm: Moisture surges, accelerating weathering and growth!";
        this.eventBannerTimer = 6.5;
        this.callbacks.onEventStart?.("rain", this.activeEvent);
      } else if (kind === "ash") {
        this.weather = "ash";
        this.weatherTimer = 9;
        this.activeEvent = "Heavy Ash Fall: Sunlight dimmed, slowing photosynthesis temporarily.";
        this.eventBannerTimer = 6.5;
        this.callbacks.onEventStart?.("ash", this.activeEvent);
      } else if (kind === "beetle") {
        const candidates = this.columns.filter((c) => c.pine > 0.25 || c.shrub > 0.35);
        if (candidates.length === 0) return;
        const pick = candidates[Math.floor(this.rand() * candidates.length)];
        const span = 2;
        for (let i = Math.max(0, pick.index - span); i <= Math.min(COLUMN_COUNT - 1, pick.index + span); i++) {
          this.columns[i].beetleTimer = 7.5;
        }
        this.activeEvent = "Bark Beetle Swarm: Hungry beetles are stressing saplings & pine clusters!";
        this.eventBannerTimer = 6.5;
        this.callbacks.onEventStart?.("beetle", this.activeEvent, pick.index);
      } else if (kind === "fire") {
        const candidates = this.columns.filter((c) => c.pine > 0.3 || c.shrub > 0.4 || c.grass > 0.5);
        if (candidates.length === 0) return;
        const pick = candidates[Math.floor(this.rand() * candidates.length)];
        for (let i = Math.max(0, pick.index - 1); i <= Math.min(COLUMN_COUNT - 1, pick.index + 1); i++) {
          this.columns[i].burnTimer = 4.2;
        }
        this.activeEvent = "Lightning Spot Fire: Localized blaze tests woodland recovery speed!";
        this.eventBannerTimer = 6.5;
        this.callbacks.onEventStart?.("fire", this.activeEvent, pick.index);
      }
    }
    step(realDeltaSeconds) {
      if (this.screen !== "playing") return;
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
      const scenarioPace = this.scenario === "secondary" ? 2.8 : 1;
      this.weatherTimer -= dt * Math.min(this.speed, 3);
      if (this.weatherTimer <= 0) {
        const r = this.rand();
        if (this.weather !== "sunny") {
          this.weather = "sunny";
          this.weatherTimer = 11 + this.rand() * 8;
        } else if (r < 0.56) {
          this.triggerEvent("rain");
        } else if (r < 0.85) {
          this.triggerEvent("ash");
        } else {
          this.weather = "sunny";
          this.weatherTimer = 10;
        }
      }
      this.nextHazardTimer -= dt * Math.min(this.speed, 2.5);
      if (this.nextHazardTimer <= 0 && this.year > 12 && this.year < MAX_YEARS - 8) {
        const hasWoody = this.columns.some((c) => c.pine > 0.3 || c.shrub > 0.4);
        if (hasWoody) {
          if (this.rand() < 0.55) {
            this.triggerEvent("beetle");
          } else {
            this.triggerEvent("fire");
          }
        }
        this.nextHazardTimer = 20 + this.rand() * 14;
      }
      const sunFactor = this.weather === "ash" ? 0.45 : this.weather === "rain" ? 0.85 : 1;
      const rainBoost = this.weather === "rain" ? 1.55 : 1;
      for (let i = 0; i < COLUMN_COUNT; i++) {
        const c = this.columns[i];
        const targetMoisture = this.weather === "rain" ? 92 : this.weather === "ash" ? 42 : 52 + c.shade * 0.28;
        c.moisture += (targetMoisture - c.moisture) * Math.min(1, simYears * 0.35);
        c.shade = Math.min(100, c.oak * 64 + c.pine * 46 + c.shrub * 18);
        if (c.burnTimer > 0) {
          const extinguishRate = this.weather === "rain" ? 2.4 : 1;
          c.burnTimer = Math.max(0, c.burnTimer - dt * extinguishRate * Math.max(1, this.speed * 0.5));
          const burnLoss = simYears * 0.32;
          c.grass = Math.max(0, c.grass - burnLoss * 1.4);
          c.shrub = Math.max(0, c.shrub - burnLoss * 1.1);
          c.pine = Math.max(0, c.pine - burnLoss * 0.9);
          c.oak = Math.max(0, c.oak - burnLoss * 0.35);
          c.nutrients = Math.min(100, c.nutrients + simYears * 4.5);
          continue;
        }
        if (c.beetleTimer > 0) {
          c.beetleTimer = Math.max(0, c.beetleTimer - dt * Math.max(1, this.speed * 0.45));
          const resilience = 1 - c.oak * 0.55;
          c.pine = Math.max(0.08, c.pine - simYears * 0.14 * resilience);
          c.shrub = Math.max(0.05, c.shrub - simYears * 0.06 * resilience);
        }
        const weatherBonus = rainBoost * (this.scenario === "secondary" ? 1.55 : 1);
        const soilGain = (c.lichen * SPECIES.lichen.soilBuildRate + c.grass * SPECIES.grass.soilBuildRate + c.shrub * SPECIES.shrub.soilBuildRate + c.pine * SPECIES.pine.soilBuildRate + c.oak * SPECIES.oak.soilBuildRate) * simYears * 0.55 * weatherBonus;
        c.soilDepth = Math.min(100, c.soilDepth + soilGain);
        const nutrientGain = (c.lichen * SPECIES.lichen.nutrientRate + c.grass * SPECIES.grass.nutrientRate + c.shrub * SPECIES.shrub.nutrientRate + c.pine * SPECIES.pine.nutrientRate + c.oak * SPECIES.oak.nutrientRate) * simYears * 0.48 * rainBoost;
        c.nutrients = Math.min(100, c.nutrients + nutrientGain);
        if (this.weather === "ash") {
          c.nutrients = Math.min(100, c.nutrients + simYears * 0.6);
        }
        const nutrientMult = 0.65 + c.nutrients / 100 * 0.65;
        const moistureMult = 0.65 + c.moisture / 100 * 0.55;
        for (const spId of SPECIES_ORDER) {
          const val = c[spId];
          if (val <= 0) continue;
          const spec = SPECIES[spId];
          let lightMult = sunFactor;
          if (!spec.shadeTolerant && c.shade > 55) {
            lightMult *= Math.max(0.2, 1 - (c.shade - 55) / 65);
          }
          if (spId === "oak" && c.shade > 20) {
            lightMult *= 1.18;
          }
          const grow = spec.growthRate * simYears * scenarioPace * nutrientMult * moistureMult * lightMult;
          c[spId] = Math.min(1, val + grow);
        }
        if (c.oak > 0.7 && c.grass > 0.35) {
          c.grass = Math.max(0.32, c.grass - simYears * 0.04);
        }
        if (c.hasSnag && (c.pine > 0.72 || c.oak > 0.55)) {
          c.hasSnag = false;
        }
      }
      for (let i = 0; i < COLUMN_COUNT; i++) {
        const src = this.columns[i];
        for (const spId of SPECIES_ORDER) {
          if (src[spId] < 0.45) continue;
          const spec = SPECIES[spId];
          const spreadProb = simYears * 0.14 * (this.scenario === "secondary" ? 2.1 : 1);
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
      const newStage = this.computeStage();
      if (newStage !== this.lastStage) {
        this.lastStage = newStage;
        this.callbacks.onStageChange?.(newStage);
      }
      if (this.year >= MAX_YEARS && !this.completedNotified) {
        this.completedNotified = true;
        this.callbacks.onComplete?.(this.getSnapshot());
      }
    }
    computeStage() {
      const { avgSoil, canopyCover, oakCoverage, plantPresence, grassShrubAvg } = this.computeMetrics();
      if (oakCoverage >= 0.32 && canopyCover >= 62) {
        return "Climax Woodland";
      }
      if (canopyCover >= 32) {
        return "Young Woodland";
      }
      if (avgSoil >= 22 && grassShrubAvg >= 0.16) {
        return "Meadow & Shrubs";
      }
      if (plantPresence >= 0.08 && (this.scenario === "primary" || this.year > 0.5 || canopyCover >= 6)) {
        return "Pioneer Stage";
      }
      return this.scenario === "secondary" ? "Charred Remnant" : "Bare Basalt";
    }
    computeMetrics() {
      let soilSum = 0;
      let nutSum = 0;
      let canopySum = 0;
      let oakSum = 0;
      let plantCount = 0;
      const guildTotals = {
        lichen: 0,
        grass: 0,
        shrub: 0,
        pine: 0,
        oak: 0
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
        grassShrubAvg
      };
    }
    getSnapshot() {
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
        player: { x: 0.5, y: 0.5 }
      };
    }
  };

  // src/ui.ts
  var GameUI = class {
    selectedTitleScenario = "primary";
    actions;
    titleOverlay = document.getElementById("title-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    elYear = document.getElementById("hud-year");
    elSoil = document.getElementById("hud-soil");
    elCanopy = document.getElementById("hud-canopy");
    elBio = document.getElementById("hud-bio");
    barSoil = document.getElementById("bar-soil");
    barCanopy = document.getElementById("bar-canopy");
    elStageText = document.getElementById("hud-stage-text");
    elStageDot = document.getElementById("hud-stage-dot");
    elTooltip = document.getElementById("species-tooltip");
    elEventBanner = document.getElementById("event-banner");
    elEventText = document.getElementById("event-banner-text");
    btnMute = document.getElementById("btn-mute");
    speciesBtns = /* @__PURE__ */ new Map();
    speedBtns = /* @__PURE__ */ new Map();
    isTouch = false;
    constructor(actions) {
      this.actions = actions;
      this.isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.bindEvents();
    }
    bindEvents() {
      const cardPrimary = document.getElementById("card-primary");
      const cardSecondary = document.getElementById("card-secondary");
      const selectCard = (id) => {
        this.selectedTitleScenario = id;
        cardPrimary.classList.toggle("selected", id === "primary");
        cardSecondary.classList.toggle("selected", id === "secondary");
      };
      cardPrimary.addEventListener("click", () => selectCard("primary"));
      cardSecondary.addEventListener("click", () => selectCard("secondary"));
      document.getElementById("btn-start").addEventListener("click", () => {
        this.actions.onStartScenario(this.selectedTitleScenario);
      });
      document.getElementById("btn-scenario-switch").addEventListener("click", () => {
        this.actions.onOpenScenarios();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.actions.onToggleMute();
        this.btnMute.textContent = muted ? "Muted" : "Sound On";
      });
      document.querySelectorAll("[data-speed]").forEach((btn) => {
        const sp = Number(btn.dataset.speed);
        this.speedBtns.set(sp, btn);
        btn.addEventListener("click", () => {
          this.actions.onSetSpeed(sp);
        });
      });
      document.querySelectorAll("[data-species]").forEach((btn) => {
        const sp = btn.dataset.species;
        this.speciesBtns.set(sp, btn);
        btn.addEventListener("click", () => {
          this.actions.onSelectSpecies(sp);
        });
      });
      document.getElementById("btn-replay").addEventListener("click", () => {
        const next = this.selectedTitleScenario === "primary" ? "secondary" : "primary";
        this.selectedTitleScenario = next;
        selectCard(next);
        this.summaryOverlay.classList.remove("visible");
        this.actions.onStartScenario(next);
      });
      document.getElementById("btn-continue").addEventListener("click", () => {
        this.summaryOverlay.classList.remove("visible");
        this.actions.onContinueObserving();
      });
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.summaryOverlay.classList.remove("visible");
      this.hudTop.classList.add("hidden");
      this.hudBottom.classList.add("hidden");
      this.elEventBanner.classList.remove("visible");
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.remove("visible");
      this.hudTop.classList.remove("hidden");
      this.hudBottom.classList.remove("hidden");
    }
    showSummary(snap) {
      document.getElementById("sum-soil").textContent = `${snap.avgSoil}%`;
      document.getElementById("sum-canopy").textContent = `${snap.canopyCover}%`;
      document.getElementById("sum-bio").textContent = `${snap.biodiversity}%`;
      const titleEl = document.getElementById("summary-title");
      const noteEl = document.getElementById("summary-note");
      const replayBtn = document.getElementById("btn-replay");
      if (snap.stage === "Climax Woodland") {
        titleEl.textContent = "Climax Woodland Achieved!";
        noteEl.textContent = snap.scenario === "primary" ? "From sterile black lava rock to a towering multi-layered oak woodland! Pioneer lichens weathered basalt into deep soil, paving the way for grasses, shrubs, pines, oaks, and returning wildlife." : "With intact ash-enriched soil left after the wildfire, secondary succession rebounded dramatically faster into a thriving climax woodland.";
      } else {
        titleEl.textContent = `Year 150: ${snap.stage}`;
        noteEl.textContent = "Your island ecosystem evolved across 150 years! Try dispersing pioneer lichens early and introducing shade-tolerant Climax Oaks once soil exceeds 65% to reach a full Climax Woodland.";
      }
      replayBtn.textContent = snap.scenario === "primary" ? "Play Secondary Succession" : "Play Primary Succession";
      this.summaryOverlay.classList.add("visible");
    }
    update(snap, maxSoilOnIsland) {
      this.elYear.textContent = `${snap.year} / ${snap.maxYears}`;
      this.elSoil.textContent = `${snap.avgSoil}%`;
      this.elCanopy.textContent = `${snap.canopyCover}%`;
      this.elBio.textContent = `${snap.biodiversity}%`;
      this.barSoil.style.width = `${snap.avgSoil}%`;
      this.barCanopy.style.width = `${snap.canopyCover}%`;
      this.elStageText.textContent = snap.stage;
      const stageColors = {
        "Bare Basalt": "#7e888e",
        "Charred Remnant": "#d4844a",
        "Pioneer Stage": "#8bc46f",
        "Meadow & Shrubs": "#d9c55b",
        "Young Woodland": "#5ea862",
        "Climax Woodland": "#e6b84c"
      };
      this.elStageDot.style.background = stageColors[snap.stage] || "#6db86a";
      this.speedBtns.forEach((btn, sp) => {
        btn.classList.toggle("active", snap.speed === sp);
      });
      for (const sp of SPECIES_ORDER) {
        const btn = this.speciesBtns.get(sp);
        if (!btn) continue;
        const spec = SPECIES[sp];
        btn.classList.toggle("selected", snap.selectedSpecies === sp);
        btn.classList.toggle("locked", maxSoilOnIsland + 0.5 < spec.minSoil);
      }
      const activeSpec = SPECIES[snap.selectedSpecies];
      const ready = maxSoilOnIsland + 0.5 >= activeSpec.minSoil;
      const actionVerb = this.isTouch ? "Tap or drag" : "Click or drag";
      const statusHtml = ready ? `<span class="req-ok">Ready</span>` : `<span class="req-warn">Needs ${activeSpec.minSoil}% soil (max now: ${Math.round(maxSoilOnIsland)}%)</span>`;
      this.elTooltip.innerHTML = `<strong>${activeSpec.name}</strong> (${statusHtml}) \u2014 ${activeSpec.tooltip} <em>${actionVerb} on the island to disperse.</em>`;
      if (snap.activeEvent) {
        this.elEventText.textContent = snap.activeEvent;
        this.elEventBanner.classList.add("visible");
        const isDanger = snap.activeEvent.includes("Fire") || snap.activeEvent.includes("Beetle") || snap.activeEvent.includes("Ash");
        this.elEventBanner.classList.toggle("danger", isDanger);
        this.elEventBanner.classList.toggle("weather", !isDanger);
      } else {
        this.elEventBanner.classList.remove("visible");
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
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const audio = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: "volcanic_succession_muted"
    });
    void audio.load({
      bgm: "assets/audio/ambient_woodland.mp3",
      seed: "assets/audio/sfx_seed.wav",
      reject: "assets/audio/sfx_reject.wav",
      milestone: "assets/audio/sfx_milestone.wav",
      thunder: "assets/audio/sfx_thunder.wav",
      rain: "assets/audio/sfx_rain.wav",
      click: "assets/audio/sfx_click.wav",
      beetle: "assets/audio/sfx_beetle.wav"
    });
    const scene = new IslandScene();
    let ui;
    const sim = new EcologySimulation({
      onStageChange: () => {
        scene.onStageMilestone();
      },
      onEventStart: (kind, _msg, colIndex) => {
        scene.onEventTriggered(kind, colIndex);
      },
      onComplete: (snap) => {
        scene.onStageMilestone();
        ui.showSummary(snap);
      }
    });
    ui = new GameUI({
      onStartScenario: (scenario) => {
        scene.startScenario(scenario);
      },
      onSelectSpecies: (species) => {
        sim.selectedSpecies = species;
        audio.unlock();
        audio.playSfx("click", { volume: 0.45 });
        scene.syncUI();
      },
      onSetSpeed: (speed) => {
        sim.speed = speed;
        audio.unlock();
        audio.playSfx("click", { volume: 0.45 });
        scene.syncUI();
      },
      onToggleMute: () => {
        audio.unlock();
        audio.toggleMute();
        return audio.isMuted();
      },
      onOpenScenarios: () => {
        sim.screen = "title";
        ui.showTitle();
        audio.playSfx("click", { volume: 0.45 });
      },
      onContinueObserving: () => {
        sim.speed = 1;
        scene.syncUI();
      }
    });
    scene.attachRuntime(sim, ui, audio);
    const container = document.getElementById("game-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2c6882",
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
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        scene.syncUI();
      },
      pause() {
        sim.speed = 0;
        scene.syncUI();
      },
      resume() {
        if (sim.speed === 0) sim.speed = 1;
        scene.syncUI();
      },
      startScenario(id) {
        scene.startScenario(id);
      },
      setSpeed(mult) {
        sim.speed = mult;
        scene.syncUI();
      },
      selectSpecies(id) {
        sim.selectedSpecies = id;
        scene.syncUI();
      },
      disperseAtNorm(xNorm, species) {
        const res = sim.disperseAt(xNorm, species);
        scene.syncUI();
        return res.ok;
      },
      triggerEvent(kind) {
        sim.triggerEvent(kind);
        scene.syncUI();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTUyc3A2Ui9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0lzbGFuZFNjZW5lLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBJc2xhbmRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0lzbGFuZFNjZW5lJztcbmltcG9ydCB7IEVjb2xvZ3lTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IFNjZW5hcmlvSWQsIFNwZWNpZXNJZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IHVua25vd24gfSB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhcyB7IF9yZW5kZXJPcHRpb25zPzogeyB3cmFwRnJhbWU6IGJvb2xlYW4gfSB9IHwgdW5kZWZpbmVkO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpIGFzIHtcbiAgICBfaHdSZXBlYXRQYXRjaGVkPzogYm9vbGVhbjtcbiAgICBydW4/OiAoY3R4OiB1bmtub3duLCBnbzogdW5rbm93biwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgZnJhbWU/OiB7XG4gICAgICBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM6IG51bWJlcjsgd3JhcFQ6IG51bWJlciB9IH07XG4gICAgICB1MDogbnVtYmVyO1xuICAgICAgdjA6IG51bWJlcjtcbiAgICAgIHUxOiBudW1iZXI7XG4gICAgICB2MTogbnVtYmVyO1xuICAgIH07XG4gICAgdXZNYXRyaXg/OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gIH0gfCB1bmRlZmluZWQ7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkIHx8ICF0ZXh0dXJlci5ydW4pIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGY/LnUwID09PSAwICYmXG4gICAgICBmPy52MCA9PT0gMSAmJlxuICAgICAgZj8udTEgPT09IDEgJiZcbiAgICAgIGY/LnYxID09PSAwO1xuICAgIGlmIChzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMpIHtcbiAgICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgfVxuICAgIGlmIChod1JlcGVhdCAmJiB0aGlzLnV2TWF0cml4KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICBtdXRlU3RvcmFnZUtleTogJ3ZvbGNhbmljX3N1Y2Nlc3Npb25fbXV0ZWQnLFxuICB9KTtcblxuICAvLyBQcmVsb2FkIGF1ZGlvIHRyYWNrcyBhc3luY2hyb25vdXNseSAod29uJ3QgYmxvY2sgaW5pdGlhbCBmcmFtZSlcbiAgdm9pZCBhdWRpby5sb2FkKHtcbiAgICBiZ206ICdhc3NldHMvYXVkaW8vYW1iaWVudF93b29kbGFuZC5tcDMnLFxuICAgIHNlZWQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NlZWQud2F2JyxcbiAgICByZWplY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X3JlamVjdC53YXYnLFxuICAgIG1pbGVzdG9uZTogJ2Fzc2V0cy9hdWRpby9zZnhfbWlsZXN0b25lLndhdicsXG4gICAgdGh1bmRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfdGh1bmRlci53YXYnLFxuICAgIHJhaW46ICdhc3NldHMvYXVkaW8vc2Z4X3JhaW4ud2F2JyxcbiAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICBiZWV0bGU6ICdhc3NldHMvYXVkaW8vc2Z4X2JlZXRsZS53YXYnLFxuICB9KTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBJc2xhbmRTY2VuZSgpO1xuICBsZXQgdWkhOiBHYW1lVUk7XG5cbiAgY29uc3Qgc2ltID0gbmV3IEVjb2xvZ3lTaW11bGF0aW9uKHtcbiAgICBvblN0YWdlQ2hhbmdlOiAoKSA9PiB7XG4gICAgICBzY2VuZS5vblN0YWdlTWlsZXN0b25lKCk7XG4gICAgfSxcbiAgICBvbkV2ZW50U3RhcnQ6IChraW5kLCBfbXNnLCBjb2xJbmRleCkgPT4ge1xuICAgICAgc2NlbmUub25FdmVudFRyaWdnZXJlZChraW5kLCBjb2xJbmRleCk7XG4gICAgfSxcbiAgICBvbkNvbXBsZXRlOiAoc25hcCkgPT4ge1xuICAgICAgc2NlbmUub25TdGFnZU1pbGVzdG9uZSgpO1xuICAgICAgdWkuc2hvd1N1bW1hcnkoc25hcCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkgPSBuZXcgR2FtZVVJKHtcbiAgICBvblN0YXJ0U2NlbmFyaW86IChzY2VuYXJpbzogU2NlbmFyaW9JZCkgPT4ge1xuICAgICAgc2NlbmUuc3RhcnRTY2VuYXJpbyhzY2VuYXJpbyk7XG4gICAgfSxcbiAgICBvblNlbGVjdFNwZWNpZXM6IChzcGVjaWVzOiBTcGVjaWVzSWQpID0+IHtcbiAgICAgIHNpbS5zZWxlY3RlZFNwZWNpZXMgPSBzcGVjaWVzO1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBhdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgc2NlbmUuc3luY1VJKCk7XG4gICAgfSxcbiAgICBvblNldFNwZWVkOiAoc3BlZWQ6IG51bWJlcikgPT4ge1xuICAgICAgc2ltLnNwZWVkID0gc3BlZWQ7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICBzY2VuZS5zeW5jVUkoKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICByZXR1cm4gYXVkaW8uaXNNdXRlZCgpO1xuICAgIH0sXG4gICAgb25PcGVuU2NlbmFyaW9zOiAoKSA9PiB7XG4gICAgICBzaW0uc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHVpLnNob3dUaXRsZSgpO1xuICAgICAgYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICB9LFxuICAgIG9uQ29udGludWVPYnNlcnZpbmc6ICgpID0+IHtcbiAgICAgIHNpbS5zcGVlZCA9IDE7XG4gICAgICBzY2VuZS5zeW5jVUkoKTtcbiAgICB9LFxuICB9KTtcblxuICBzY2VuZS5hdHRhY2hSdW50aW1lKHNpbSwgdWksIGF1ZGlvKTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSE7XG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmM2ODgyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgc2NlbmUuc3luY1VJKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zcGVlZCA9IDA7XG4gICAgICBzY2VuZS5zeW5jVUkoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGlmIChzaW0uc3BlZWQgPT09IDApIHNpbS5zcGVlZCA9IDE7XG4gICAgICBzY2VuZS5zeW5jVUkoKTtcbiAgICB9LFxuICAgIHN0YXJ0U2NlbmFyaW8oaWQ6IFNjZW5hcmlvSWQpIHtcbiAgICAgIHNjZW5lLnN0YXJ0U2NlbmFyaW8oaWQpO1xuICAgIH0sXG4gICAgc2V0U3BlZWQobXVsdDogbnVtYmVyKSB7XG4gICAgICBzaW0uc3BlZWQgPSBtdWx0O1xuICAgICAgc2NlbmUuc3luY1VJKCk7XG4gICAgfSxcbiAgICBzZWxlY3RTcGVjaWVzKGlkOiBTcGVjaWVzSWQpIHtcbiAgICAgIHNpbS5zZWxlY3RlZFNwZWNpZXMgPSBpZDtcbiAgICAgIHNjZW5lLnN5bmNVSSgpO1xuICAgIH0sXG4gICAgZGlzcGVyc2VBdE5vcm0oeE5vcm06IG51bWJlciwgc3BlY2llcz86IFNwZWNpZXNJZCkge1xuICAgICAgY29uc3QgcmVzID0gc2ltLmRpc3BlcnNlQXQoeE5vcm0sIHNwZWNpZXMpO1xuICAgICAgc2NlbmUuc3luY1VJKCk7XG4gICAgICByZXR1cm4gcmVzLm9rO1xuICAgIH0sXG4gICAgdHJpZ2dlckV2ZW50KGtpbmQ6ICdyYWluJyB8ICdhc2gnIHwgJ2JlZXRsZScgfCAnZmlyZScpIHtcbiAgICAgIHNpbS50cmlnZ2VyRXZlbnQoa2luZCk7XG4gICAgICBzY2VuZS5zeW5jVUkoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IENPTFVNTl9DT1VOVCwgU1BFQ0lFUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBFY29sb2d5U2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgU2NlbmFyaW9JZCwgU3BlY2llc0lkIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi4vdWknO1xuXG5pbnRlcmZhY2UgQ29sdW1uVmlzdWFscyB7XG4gIHNuYWc6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGljaGVuOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGdyYXNzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNocnViOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHBpbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgb2FrOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHN3YXlQaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQmlyZEFnZW50IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICB4Tm9ybTogbnVtYmVyO1xuICB5RnJhYzogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBkaXI6IDEgfCAtMTtcbiAgYm9iUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIERlZXJBZ2VudCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgeE5vcm06IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgZGlyOiAxIHwgLTE7XG4gIHBhdXNlVGltZXI6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAga2luZDogJ3Nwb3JlJyB8ICdyYWluJyB8ICdhc2gnIHwgJ2VtYmVyJyB8ICdzdGVhbScgfCAnYnV0dGVyZmx5Jztcbn1cblxuZXhwb3J0IGNsYXNzIElzbGFuZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHNpbSE6IEVjb2xvZ3lTaW11bGF0aW9uO1xuICBwcml2YXRlIHVpITogR2FtZVVJO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuXG4gIC8vIEJhY2tncm91bmQgJiBwYXJhbGxheFxuICBwcml2YXRlIHNreUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZvbGNhbm9MYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3ZWF0aGVyVGludCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgLy8gSXNsYW5kIHRlcnJhaW4gY2FudmFzIGxheWVyIChjcmlzcCBwYXR0ZXJuLWNsaXBwZWQgYmFzYWx0ICsgZHluYW1pYyBzb2lsIHN0cmF0dW0gKyBudXRyaWVudCBnbG93KVxuICBwcml2YXRlIHRlcnJhaW5UZXhLZXkgPSAnaXNsYW5kX3RlcnJhaW5fY2FudmFzJztcbiAgcHJpdmF0ZSB0ZXJyYWluQ2FudmFzVGV4PzogUGhhc2VyLlRleHR1cmVzLkNhbnZhc1RleHR1cmU7XG4gIHByaXZhdGUgdGVycmFpbkltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJhc2FsdFBhdHRlcm46IENhbnZhc1BhdHRlcm4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzb2lsUGF0dGVybjogQ2FudmFzUGF0dGVybiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRlcnJhaW5EaXJ0eSA9IHRydWU7XG4gIHByaXZhdGUgbGFzdFRlcnJhaW5SZWRyYXdUaW1lID0gLTE7XG4gIHByaXZhdGUgdGVycmFpbk92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gRmxvcmEgc3ByaXRlcyBwZXIgY29sdW1uXG4gIHByaXZhdGUgY29sVmlzdWFsczogQ29sdW1uVmlzdWFsc1tdID0gW107XG5cbiAgLy8gRmF1bmEgJiBiZWV0bGVzXG4gIHByaXZhdGUgYmlyZHM6IEJpcmRBZ2VudFtdID0gW107XG4gIHByaXZhdGUgZGVlcjogRGVlckFnZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBiZWV0bGVTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuXG4gIC8vIFBhcnRpY2xlc1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgbGlnaHRuaW5nQWxwaGEgPSAwO1xuICBwcml2YXRlIGxpZ2h0bmluZ0NvbEluZGV4ID0gLTE7XG5cbiAgLy8gUG9pbnRlciBkaXNwZXJzYWwgc3RhdGVcbiAgcHJpdmF0ZSBpc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdERpc3BlcnNlVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdFJlamVjdFRvYXN0VGltZSA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZFNlYyA9IDA7XG4gIHByaXZhdGUgdWlTeW5jQWNjdW0gPSAwO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICAvLyBDYWNoZWQgbGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGlzbGFuZExlZnQgPSA4MDtcbiAgcHJpdmF0ZSBpc2xhbmRSaWdodCA9IDEyMDA7XG4gIHByaXZhdGUgc2VhTGluZVkgPSA1NDA7XG4gIHByaXZhdGUgcGVha0hlaWdodCA9IDE0NTtcblxuICBwcml2YXRlIGJvdW5kUmVzaXplPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnSXNsYW5kU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGF0dGFjaFJ1bnRpbWUoc2ltOiBFY29sb2d5U2ltdWxhdGlvbiwgdWk6IEdhbWVVSSwgYXVkaW86IEF1ZGlvTWFuYWdlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMudWkgPSB1aTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NreV9vY2Vhbl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc2t5X29jZWFuX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndm9sY2Fub19taWRfbGF5ZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL3ZvbGNhbm9fbWlkX2xheWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFzYWx0X3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL2Jhc2FsdF90aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc29pbF90aWxlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zb2lsX3RpbGUucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xpY2hlbl9tb3NzJywgJ2Fzc2V0cy9zcHJpdGVzL2xpY2hlbl9tb3NzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWVhZG93X2dyYXNzJywgJ2Fzc2V0cy9zcHJpdGVzL21lYWRvd19ncmFzcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhcmR5X3NocnViJywgJ2Fzc2V0cy9zcHJpdGVzL2hhcmR5X3NocnViLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGlvbmVlcl9waW5lJywgJ2Fzc2V0cy9zcHJpdGVzL3Bpb25lZXJfcGluZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NsaW1heF9vYWsnLCAnYXNzZXRzL3Nwcml0ZXMvY2xpbWF4X29hay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NoYXJyZWRfc25hZycsICdhc3NldHMvc3ByaXRlcy9jaGFycmVkX3NuYWcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZWV0bGVfc3dhcm0nLCAnYXNzZXRzL3Nwcml0ZXMvYmVldGxlX3N3YXJtLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdmYXVuYV9iaXJkX2ZseScsICdhc3NldHMvc3ByaXRlcy9mYXVuYV9iaXJkX2ZseV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2ZhdW5hX2RlZXJfd2FsaycsICdhc3NldHMvc3ByaXRlcy9mYXVuYV9kZWVyX3dhbGtfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY29sVmlzdWFscyA9IFtdO1xuICAgIHRoaXMuYmlyZHMgPSBbXTtcbiAgICB0aGlzLmRlZXIgPSBbXTtcbiAgICB0aGlzLmJlZXRsZVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgIHRoaXMubGFzdERpc3BlcnNlVGltZSA9IDA7XG4gICAgdGhpcy5sYXN0UmVqZWN0VG9hc3RUaW1lID0gMDtcbiAgICB0aGlzLmxhc3RUZXJyYWluUmVkcmF3VGltZSA9IC0xO1xuICAgIHRoaXMudWlTeW5jQWNjdW0gPSAwO1xuICAgIHRoaXMubGlnaHRuaW5nQWxwaGEgPSAwO1xuICAgIHRoaXMubGlnaHRuaW5nQ29sSW5kZXggPSAtMTtcbiAgICB0aGlzLmVsYXBzZWRTZWMgPSAwO1xuICAgIHRoaXMudGVycmFpbkRpcnR5ID0gdHJ1ZTtcblxuICAgIC8vIENyZWF0ZSBhbmltYXRpb25zIHNhZmVseSAodGV4dHVyZXMvYW5pbXMgcGVyc2lzdCBhY3Jvc3MgcmVzdGFydHMpXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnYmlyZF9mbHknKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdiaXJkX2ZseScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnZmF1bmFfYmlyZF9mbHknLCB7IHN0YXJ0OiAyLCBlbmQ6IDI1IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDExLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2RlZXJfd2FsaycpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2RlZXJfd2FsaycsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnZmF1bmFfZGVlcl93YWxrJywgeyBzdGFydDogMiwgZW5kOiAyMyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNreSAmIG9jZWFuIGJhY2tkcm9wXG4gICAgdGhpcy5za3lCZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdza3lfb2NlYW5fYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMudm9sY2Fub0xheWVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZvbGNhbm9fbWlkX2xheWVyJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyKS5zZXRBbHBoYSgwLjkyKTtcblxuICAgIC8vIFByZXBhcmUgQ2FudmFzVGV4dHVyZSBmb3IgY3Jpc3AgcGF0dGVybi1jbGlwcGVkIHZvbGNhbmljIGJhc2FsdCArIGR5bmFtaWMgc29pbCBjcm9zcy1zZWN0aW9uXG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKHRoaXMudGVycmFpblRleEtleSkpIHtcbiAgICAgIHRoaXMudGV4dHVyZXMucmVtb3ZlKHRoaXMudGVycmFpblRleEtleSk7XG4gICAgfVxuICAgIHRoaXMudGVycmFpbkNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKFxuICAgICAgdGhpcy50ZXJyYWluVGV4S2V5LFxuICAgICAgTWF0aC5tYXgoMzIwLCBNYXRoLnJvdW5kKHRoaXMuc2NhbGUud2lkdGgpKSxcbiAgICAgIE1hdGgubWF4KDI0MCwgTWF0aC5yb3VuZCh0aGlzLnNjYWxlLmhlaWdodCkpXG4gICAgKSA/PyB1bmRlZmluZWQ7XG4gICAgdGhpcy50ZXJyYWluSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0aGlzLnRlcnJhaW5UZXhLZXkpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5idWlsZFRlcnJhaW5QYXR0ZXJucygpO1xuXG4gICAgLy8gQW5pbWF0ZWQgc2hvcmVsaW5lIHdhdGVyIHNoaW1tZXIgb3ZlcmxheVxuICAgIHRoaXMudGVycmFpbk92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcblxuICAgIC8vIENyZWF0ZSBmbG9yYSBzcHJpdGVzIGZvciBlYWNoIGlzbGFuZCBjb2x1bW5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IENPTFVNTl9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCBzbmFnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NoYXJyZWRfc25hZycpLnNldE9yaWdpbigwLjUsIDAuOTYpLnNldERlcHRoKDE4KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IG9hayA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjbGltYXhfb2FrJykuc2V0T3JpZ2luKDAuNSwgMC45NSkuc2V0RGVwdGgoMjApLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgcGluZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwaW9uZWVyX3BpbmUnKS5zZXRPcmlnaW4oMC41LCAwLjk2KS5zZXREZXB0aCgyMikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBzaHJ1YiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdoYXJkeV9zaHJ1YicpLnNldE9yaWdpbigwLjUsIDAuOTQpLnNldERlcHRoKDI1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGdyYXNzID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21lYWRvd19ncmFzcycpLnNldE9yaWdpbigwLjUsIDAuOTQpLnNldERlcHRoKDI3KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGxpY2hlbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsaWNoZW5fbW9zcycpLnNldE9yaWdpbigwLjUsIDAuODgpLnNldERlcHRoKDI5KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgdGhpcy5jb2xWaXN1YWxzLnB1c2goe1xuICAgICAgICBzbmFnLFxuICAgICAgICBsaWNoZW4sXG4gICAgICAgIGdyYXNzLFxuICAgICAgICBzaHJ1YixcbiAgICAgICAgcGluZSxcbiAgICAgICAgb2FrLFxuICAgICAgICBzd2F5UGhhc2U6IGkgKiAwLjczLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUG9vbCBvZiBiZWV0bGUgc3ByaXRlcyBmb3IgYmVldGxlIHN3YXJtIGV2ZW50c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZWV0bGVfc3dhcm0nKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDM1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYmVldGxlU3ByaXRlcy5wdXNoKGIpO1xuICAgIH1cblxuICAgIC8vIEF0bW9zcGhlcmljIHdlYXRoZXIgdGludCAmIHBhcnRpY2xlc1xuICAgIHRoaXMud2VhdGhlclRpbnQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MWIyYzM4LCAwKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDM4KTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0Mik7XG5cbiAgICAvLyBQb2ludGVyIGRpc3BlcnNhbCBpbnB1dFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuaXNQb2ludGVyRG93biA9IHRydWU7XG4gICAgICB0aGlzLnRyeURpc3BlcnNlQXRTY3JlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1BvaW50ZXJEb3duIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBub3cgPSB0aGlzLnRpbWUubm93O1xuICAgICAgaWYgKG5vdyAtIHRoaXMubGFzdERpc3BlcnNlVGltZSA+IDk1KSB7XG4gICAgICAgIHRoaXMudHJ5RGlzcGVyc2VBdFNjcmVlbihwb2ludGVyLngsIHBvaW50ZXIueSwgZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKDEtNSBzcGVjaWVzLCBTcGFjZSBwYXVzZS9wbGF5KVxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGtleU1hcDogUmVjb3JkPHN0cmluZywgU3BlY2llc0lkPiA9IHtcbiAgICAgICAgJzEnOiAnbGljaGVuJyxcbiAgICAgICAgJzInOiAnZ3Jhc3MnLFxuICAgICAgICAnMyc6ICdzaHJ1YicsXG4gICAgICAgICc0JzogJ3BpbmUnLFxuICAgICAgICAnNSc6ICdvYWsnLFxuICAgICAgfTtcbiAgICAgIGlmIChrZXlNYXBbZXYua2V5XSkge1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RlZFNwZWNpZXMgPSBrZXlNYXBbZXYua2V5XTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIHRoaXMuc2ltLnNwZWVkID0gdGhpcy5zaW0uc3BlZWQgPT09IDAgPyAxIDogMDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgICB0aGlzLnN5bmNVSSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemUgaGFuZGxpbmdcbiAgICB0aGlzLmJvdW5kUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemUpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVkcmF3VGVycmFpbkFuZEZsb3JhKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBdWRpbygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0U2NlbmFyaW8oaWQ6IFNjZW5hcmlvSWQpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja0F1ZGlvKCk7XG4gICAgdGhpcy5zaW0ucmVzZXQoaWQsICdwbGF5aW5nJyk7XG4gICAgdGhpcy5jbGVhckZhdW5hKCk7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnRlcnJhaW5EaXJ0eSA9IHRydWU7XG4gICAgdGhpcy51aS5zaG93UGxheWluZygpO1xuICAgIHRoaXMucmVkcmF3VGVycmFpbkFuZEZsb3JhKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvbkV2ZW50VHJpZ2dlcmVkKGtpbmQ6ICdyYWluJyB8ICdhc2gnIHwgJ2JlZXRsZScgfCAnZmlyZScsIGNvbEluZGV4PzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGtpbmQgPT09ICdyYWluJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyYWluJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnZmlyZScpIHtcbiAgICAgIHRoaXMubGlnaHRuaW5nQWxwaGEgPSAwLjg1O1xuICAgICAgdGhpcy5saWdodG5pbmdDb2xJbmRleCA9IGNvbEluZGV4ID8/IE1hdGguZmxvb3IoQ09MVU1OX0NPVU5UIC8gMik7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RodW5kZXInLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdiZWV0bGUnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JlZXRsZScsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9uU3RhZ2VNaWxlc3RvbmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtaWxlc3RvbmUnLCB7IHZvbHVtZTogMC42IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckZhdW5hKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJpcmRzKSBiLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVlcikgZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHRoaXMuYmlyZHMgPSBbXTtcbiAgICB0aGlzLmRlZXIgPSBbXTtcbiAgICB0aGlzLnNpbS5mYXVuYUNvdW50ID0gMDtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUZXJyYWluUGF0dGVybnMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRlcnJhaW5DYW52YXNUZXgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLnRlcnJhaW5DYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgIGNvbnN0IG1ha2VTY2FsZWRQYXR0ZXJuID0gKGtleTogc3RyaW5nLCB0YXJnZXRTaXplOiBudW1iZXIpOiBDYW52YXNQYXR0ZXJuIHwgbnVsbCA9PiB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLnRleHR1cmVzLmdldChrZXkpPy5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQgfCBIVE1MQ2FudmFzRWxlbWVudCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmICghc3JjKSByZXR1cm4gbnVsbDtcbiAgICAgIGNvbnN0IG9mZiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgICAgb2ZmLndpZHRoID0gdGFyZ2V0U2l6ZTtcbiAgICAgIG9mZi5oZWlnaHQgPSB0YXJnZXRTaXplO1xuICAgICAgY29uc3Qgb2N0eCA9IG9mZi5nZXRDb250ZXh0KCcyZCcpO1xuICAgICAgaWYgKCFvY3R4KSByZXR1cm4gbnVsbDtcbiAgICAgIG9jdHguZHJhd0ltYWdlKHNyYywgMCwgMCwgdGFyZ2V0U2l6ZSwgdGFyZ2V0U2l6ZSk7XG4gICAgICByZXR1cm4gY3R4LmNyZWF0ZVBhdHRlcm4ob2ZmLCAncmVwZWF0Jyk7XG4gICAgfTtcbiAgICB0aGlzLmJhc2FsdFBhdHRlcm4gPSBtYWtlU2NhbGVkUGF0dGVybignYmFzYWx0X3RpbGUnLCAyODApO1xuICAgIHRoaXMuc29pbFBhdHRlcm4gPSBtYWtlU2NhbGVkUGF0dGVybignc29pbF90aWxlJywgMjQwKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgTWF0aC5yb3VuZCh3KSk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI0MCwgTWF0aC5yb3VuZChoKSk7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHNlYW1sZXNzbHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodGhpcy52aWV3VyAvIDIwNDgsIHRoaXMudmlld0ggLyAxMDI0KTtcbiAgICB0aGlzLnNreUJnLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gVm9sY2FubyBzaXRzIGNsZWFubHkgYWJvdmUgdGhlIGlzbGFuZCBiYXkgaG9yaXpvblxuICAgIGNvbnN0IHZvbFNjYWxlID0gTWF0aC5tYXgodGhpcy52aWV3VyAvIDIwNDgsIHRoaXMudmlld0ggLyAxMDI0KSAqIDAuOTI7XG4gICAgdGhpcy52b2xjYW5vTGF5ZXIuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCAqIDAuNDQpLnNldFNjYWxlKHZvbFNjYWxlKTtcblxuICAgIHRoaXMud2VhdGhlclRpbnQuc2V0U2l6ZSh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIElzbGFuZCBmcmFtaW5nOiBsZWF2ZSBzYWZlIHNwYWNlIGZvciB0b3AgSFVEIGFuZCBib3R0b20gc3BlY2llcyBkb2NrXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld0ggPCA1MDA7XG4gICAgY29uc3QgbWFyZ2luWCA9IE1hdGgubWF4KDI4LCB0aGlzLnZpZXdXICogMC4wNik7XG4gICAgdGhpcy5pc2xhbmRMZWZ0ID0gbWFyZ2luWDtcbiAgICB0aGlzLmlzbGFuZFJpZ2h0ID0gdGhpcy52aWV3VyAtIG1hcmdpblg7XG4gICAgdGhpcy5zZWFMaW5lWSA9IHRoaXMudmlld0ggKiAoY29tcGFjdCA/IDAuNzQgOiAwLjc3KTtcbiAgICB0aGlzLnBlYWtIZWlnaHQgPSBNYXRoLm1pbih0aGlzLnZpZXdIICogKGNvbXBhY3QgPyAwLjIgOiAwLjIxKSwgMTY1KTtcblxuICAgIGlmICh0aGlzLnRlcnJhaW5DYW52YXNUZXgpIHtcbiAgICAgIGlmICh0aGlzLnRlcnJhaW5DYW52YXNUZXgud2lkdGggIT09IHRoaXMudmlld1cgfHwgdGhpcy50ZXJyYWluQ2FudmFzVGV4LmhlaWdodCAhPT0gdGhpcy52aWV3SCkge1xuICAgICAgICB0aGlzLnRlcnJhaW5DYW52YXNUZXguc2V0U2l6ZSh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgICAgICAgdGhpcy50ZXJyYWluSW1hZ2Uuc2V0RGlzcGxheVNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgICAgIHRoaXMuYnVpbGRUZXJyYWluUGF0dGVybnMoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnRlcnJhaW5EaXJ0eSA9IHRydWU7XG4gICAgdGhpcy5yZWRyYXdUZXJyYWluQW5kRmxvcmEoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3VyZmFjZVBvaW50KHhOb3JtOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB4Tm9ybSkpO1xuICAgIGNvbnN0IGlkeEZsb2F0ID0gY2xhbXBlZCAqIChDT0xVTU5fQ09VTlQgLSAxKTtcbiAgICBjb25zdCBpMCA9IE1hdGguZmxvb3IoaWR4RmxvYXQpO1xuICAgIGNvbnN0IGkxID0gTWF0aC5taW4oQ09MVU1OX0NPVU5UIC0gMSwgaTAgKyAxKTtcbiAgICBjb25zdCB0ID0gaWR4RmxvYXQgLSBpMDtcbiAgICBjb25zdCBlbGV2ID1cbiAgICAgIHRoaXMuc2ltLmNvbHVtbnNbaTBdLmVsZXZhdGlvbk5vcm0gKiAoMSAtIHQpICtcbiAgICAgIHRoaXMuc2ltLmNvbHVtbnNbaTFdLmVsZXZhdGlvbk5vcm0gKiB0O1xuICAgIGNvbnN0IHggPSB0aGlzLmlzbGFuZExlZnQgKyBjbGFtcGVkICogKHRoaXMuaXNsYW5kUmlnaHQgLSB0aGlzLmlzbGFuZExlZnQpO1xuICAgIGNvbnN0IHkgPSB0aGlzLnNlYUxpbmVZIC0gZWxldiAqIHRoaXMucGVha0hlaWdodDtcbiAgICByZXR1cm4geyB4LCB5IH07XG4gIH1cblxuICBwcml2YXRlIHRyeURpc3BlcnNlQXRTY3JlZW4oc3g6IG51bWJlciwgc3k6IG51bWJlciwgaXNDbGljazogYm9vbGVhbik6IHZvaWQge1xuICAgIC8vIElnbm9yZSBjbGlja3MgaW4gdGhlIHZlcnkgdG9wIEhVRCBvciBib3R0b20gc3BlY2llcyBkb2NrIG1hcmdpbnNcbiAgICBpZiAoc3kgPCA1NCB8fCBzeSA+IHRoaXMudmlld0ggLSA3OCkgcmV0dXJuO1xuICAgIGlmIChzeCA8IHRoaXMuaXNsYW5kTGVmdCAtIDMwIHx8IHN4ID4gdGhpcy5pc2xhbmRSaWdodCArIDMwKSByZXR1cm47XG5cbiAgICBjb25zdCB4Tm9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChzeCAtIHRoaXMuaXNsYW5kTGVmdCkgLyAodGhpcy5pc2xhbmRSaWdodCAtIHRoaXMuaXNsYW5kTGVmdCkpKTtcbiAgICBjb25zdCByZXN1bHQgPSB0aGlzLnNpbS5kaXNwZXJzZUF0KHhOb3JtKTtcbiAgICB0aGlzLmxhc3REaXNwZXJzZVRpbWUgPSB0aGlzLnRpbWUubm93O1xuXG4gICAgY29uc3Qgc3VyZiA9IHRoaXMuZ2V0U3VyZmFjZVBvaW50KHhOb3JtKTtcbiAgICBpZiAocmVzdWx0Lm9rKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NlZWQnLCB7IHZvbHVtZTogMC40NSwgaml0dGVyOiAwLjE0LCBtaW5HYXBNczogNzUgfSk7XG4gICAgICB0aGlzLnNwYXduU3BvcmVCdXJzdChzdXJmLngsIHN1cmYueSAtIDEyLCB0aGlzLnNpbS5zZWxlY3RlZFNwZWNpZXMpO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9IGVsc2UgaWYgKGlzQ2xpY2sgJiYgcmVzdWx0LnJlYXNvbiAmJiB0aGlzLnRpbWUubm93IC0gdGhpcy5sYXN0UmVqZWN0VG9hc3RUaW1lID4gNzAwKSB7XG4gICAgICB0aGlzLmxhc3RSZWplY3RUb2FzdFRpbWUgPSB0aGlzLnRpbWUubm93O1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyZWplY3QnLCB7IHZvbHVtZTogMC40IH0pO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTm90aWNlKHN1cmYueCwgc3VyZi55IC0gMzYsIHJlc3VsdC5yZWFzb24pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ05vdGljZSh4OiBudW1iZXIsIHk6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZFggPSBNYXRoLm1heCgxNTAsIE1hdGgubWluKHRoaXMudmlld1cgLSAxNTAsIHgpKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2xhbXBlZFgsIHksIG1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlNGI4JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyMiwyOCwzMiwwLjg4KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNTApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSAzNCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDE1NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwb3JlQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIHNwZWNpZXM6IFNwZWNpZXNJZCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9yTWFwOiBSZWNvcmQ8U3BlY2llc0lkLCBudW1iZXI+ID0ge1xuICAgICAgbGljaGVuOiAweGFlZTg5YSxcbiAgICAgIGdyYXNzOiAweGVhZDQ2YyxcbiAgICAgIHNocnViOiAweDc2YzI2YixcbiAgICAgIHBpbmU6IDB4NWVhODc1LFxuICAgICAgb2FrOiAweGYyYzg1YixcbiAgICB9O1xuICAgIGNvbnN0IGNvbCA9IGNvbG9yTWFwW3NwZWNpZXNdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNCxcbiAgICAgICAgeTogeSAtIDE2IC0gTWF0aC5yYW5kb20oKSAqIDI0LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzgsXG4gICAgICAgIHZ5OiAxOCArIE1hdGgucmFuZG9tKCkgKiAyOCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBjb2xvcjogY29sLFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgICAga2luZDogJ3Nwb3JlJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzeW5jVUkoKTogdm9pZCB7XG4gICAgdGhpcy51aS51cGRhdGUodGhpcy5zaW0uZ2V0U25hcHNob3QoKSwgdGhpcy5zaW0uZ2V0TWF4U29pbERlcHRoKCkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVdlYXRoZXJBbmRQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlRmF1bmEoZHQpO1xuICAgIHRoaXMucmVkcmF3VGVycmFpbkFuZEZsb3JhKCk7XG5cbiAgICB0aGlzLnVpU3luY0FjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLnVpU3luY0FjY3VtID49IDAuMTQpIHtcbiAgICAgIHRoaXMudWlTeW5jQWNjdW0gPSAwO1xuICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdlYXRoZXJBbmRQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNtb290aCBhdG1vc3BoZXJpYyB3ZWF0aGVyIHRpbnRcbiAgICBjb25zdCB0YXJnZXRUaW50ID1cbiAgICAgIHRoaXMuc2ltLndlYXRoZXIgPT09ICdyYWluJ1xuICAgICAgICA/IHsgY29sb3I6IDB4MWUzYTUyLCBhbHBoYTogMC4yNCB9XG4gICAgICAgIDogdGhpcy5zaW0ud2VhdGhlciA9PT0gJ2FzaCdcbiAgICAgICAgICA/IHsgY29sb3I6IDB4M2IzNTMwLCBhbHBoYTogMC4zNCB9XG4gICAgICAgICAgOiB7IGNvbG9yOiAweGY1ZDk4ZSwgYWxwaGE6IHRoaXMuc2ltLmdldFNuYXBzaG90KCkuc3RhZ2UgPT09ICdDbGltYXggV29vZGxhbmQnID8gMC4wNiA6IDAgfTtcbiAgICB0aGlzLndlYXRoZXJUaW50LnNldEZpbGxTdHlsZSh0YXJnZXRUaW50LmNvbG9yLCB0YXJnZXRUaW50LmFscGhhKTtcblxuICAgIC8vIERpc3RhbnQgdm9sY2FubyBzdWJ0bGUgc3RlYW0gd2lzcHNcbiAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGR0ICogMi44KSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy52aWV3VyAqIDAuNTggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgeTogdGhpcy52aWV3SCAqIDAuMzIsXG4gICAgICAgIHZ4OiAxMCArIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgICAgdnk6IC0xNiAtIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMi44ICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgc2l6ZTogNiArIE1hdGgucmFuZG9tKCkgKiA4LFxuICAgICAgICBjb2xvcjogMHhlNmVkZjIsXG4gICAgICAgIGFscGhhOiAwLjIyLFxuICAgICAgICBraW5kOiAnc3RlYW0nLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUmFpbnN0b3JtIHN0cmVha3NcbiAgICBpZiAodGhpcy5zaW0ud2VhdGhlciA9PT0gJ3JhaW4nKSB7XG4gICAgICBjb25zdCBjb3VudCA9IE1hdGgubWluKDEwLCBNYXRoLmNlaWwoZHQgKiAxMjApKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogKHRoaXMudmlld1cgKyAxNDApLFxuICAgICAgICAgIHk6IC0xNSxcbiAgICAgICAgICB2eDogLTExNSxcbiAgICAgICAgICB2eTogNDgwICsgTWF0aC5yYW5kb20oKSAqIDE0MCxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDEuOCxcbiAgICAgICAgICBzaXplOiAxLjYsXG4gICAgICAgICAgY29sb3I6IDB4YmRlNGZmLFxuICAgICAgICAgIGFscGhhOiAwLjU1LFxuICAgICAgICAgIGtpbmQ6ICdyYWluJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGVhdnkgQXNoIEZhbGwgZmxha2VzXG4gICAgaWYgKHRoaXMuc2ltLndlYXRoZXIgPT09ICdhc2gnKSB7XG4gICAgICBjb25zdCBjb3VudCA9IE1hdGgubWluKDcsIE1hdGguY2VpbChkdCAqIDcwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMudmlld1csXG4gICAgICAgICAgeTogLTEwLFxuICAgICAgICAgIHZ4OiAtMjQgKyBNYXRoLnJhbmRvbSgpICogNDgsXG4gICAgICAgICAgdnk6IDQyICsgTWF0aC5yYW5kb20oKSAqIDM4LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogNi41LFxuICAgICAgICAgIHNpemU6IDIuNCArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgICAgY29sb3I6IDB4NWM1NzUyLFxuICAgICAgICAgIGFscGhhOiAwLjcyLFxuICAgICAgICAgIGtpbmQ6ICdhc2gnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcG90IGZpcmUgZW1iZXJzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuc2ltLmNvbHVtbnMpIHtcbiAgICAgIGlmIChjLmJ1cm5UaW1lciA+IDAgJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMTYpIHtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLmdldFN1cmZhY2VQb2ludChjLnhOb3JtKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogcHQueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI4LFxuICAgICAgICAgIHk6IHB0LnkgLSA2LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNixcbiAgICAgICAgICB2eTogLTQ1IC0gTWF0aC5yYW5kb20oKSAqIDU1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC44ICsgTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA8IDAuNSA/IDB4ZmY3YjI5IDogMHhmZmQyNGQsXG4gICAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgICBraW5kOiAnZW1iZXInLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdXR0ZXJmbGllcyBvbmNlIG1lYWRvdy93b29kbGFuZCBmbG91cmlzaGVzXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgaWYgKHNuYXAuY2Fub3B5Q292ZXIgPj0gMzUgJiYgdGhpcy5zaW0ud2VhdGhlciA9PT0gJ3N1bm55JyAmJiBNYXRoLnJhbmRvbSgpIDwgZHQgKiAyLjIpIHtcbiAgICAgIGNvbnN0IHhOb3JtID0gMC4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjc7XG4gICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0U3VyZmFjZVBvaW50KHhOb3JtKTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBwdC54LFxuICAgICAgICB5OiBwdC55IC0gMjQgLSBNYXRoLnJhbmRvbSgpICogNTUsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMixcbiAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAzLjUsXG4gICAgICAgIHNpemU6IDMuMixcbiAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAweGZmZTQ3OCA6IDB4OWJlNmZmLFxuICAgICAgICBhbHBoYTogMC45LFxuICAgICAgICBraW5kOiAnYnV0dGVyZmx5JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIERlY2F5IGxpZ2h0bmluZyBmbGFzaFxuICAgIGlmICh0aGlzLmxpZ2h0bmluZ0FscGhhID4gMCkge1xuICAgICAgdGhpcy5saWdodG5pbmdBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMubGlnaHRuaW5nQWxwaGEgLSBkdCAqIDIuOCk7XG4gICAgfVxuXG4gICAgLy8gSW50ZWdyYXRlICYgZHJhdyBwYXJ0aWNsZXNcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMubGlnaHRuaW5nQWxwaGEgPiAwLjAyICYmIHRoaXMubGlnaHRuaW5nQ29sSW5kZXggPj0gMCkge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmdldFN1cmZhY2VQb2ludCh0aGlzLnNpbS5jb2x1bW5zW3RoaXMubGlnaHRuaW5nQ29sSW5kZXhdLnhOb3JtKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMuNSwgMHhmZmY4Y2YsIHRoaXMubGlnaHRuaW5nQWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZngubW92ZVRvKHB0LnggKyAyOCwgMCk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhwdC54IC0gMTAsIHB0LnkgKiAwLjM1KTtcbiAgICAgIHRoaXMuZnhHZngubGluZVRvKHB0LnggKyAxNCwgcHQueSAqIDAuNjUpO1xuICAgICAgdGhpcy5meEdmeC5saW5lVG8ocHQueCwgcHQueSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICBjb25zdCBhbGl2ZTogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSB8fCBwLnkgPiB0aGlzLnZpZXdIICsgMzApIGNvbnRpbnVlO1xuXG4gICAgICBpZiAocC5raW5kID09PSAnYnV0dGVyZmx5Jykge1xuICAgICAgICBwLnZ5ICs9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDcgKyBwLngpICogMjQgKiBkdDtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuXG4gICAgICBjb25zdCBmYWRlID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGNvbnN0IGEgPSBwLmFscGhhICogKHAua2luZCA9PT0gJ3JhaW4nID8gMSA6IGZhZGUpO1xuXG4gICAgICBpZiAocC5raW5kID09PSAncmFpbicpIHtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUocC5zaXplLCBwLmNvbG9yLCBhKTtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8ocC54LCBwLnkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhwLnggLSA2LCBwLnkgKyAxOCk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgYSk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplKTtcbiAgICAgIH1cblxuICAgICAgYWxpdmUucHVzaChwKTtcbiAgICB9XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBhbGl2ZS5zbGljZSgtMjYwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRmF1bmEoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IHRhcmdldEJpcmRzID0gc25hcC5jYW5vcHlDb3ZlciA+PSA1OCA/IDQgOiBzbmFwLmNhbm9weUNvdmVyID49IDI1ID8gMiA6IDA7XG4gICAgY29uc3QgdGFyZ2V0RGVlciA9IHNuYXAuY2Fub3B5Q292ZXIgPj0gNjQgPyAyIDogc25hcC5jYW5vcHlDb3ZlciA+PSA0MiA/IDEgOiAwO1xuXG4gICAgd2hpbGUgKHRoaXMuYmlyZHMubGVuZ3RoIDwgdGFyZ2V0QmlyZHMpIHtcbiAgICAgIGNvbnN0IGRpcjogMSB8IC0xID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IDEgOiAtMTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdmYXVuYV9iaXJkX2ZseScpLnNldERlcHRoKDMyKTtcbiAgICAgIHNwLnBsYXkoJ2JpcmRfZmx5Jyk7XG4gICAgICBzcC5zZXRTY2FsZSgwLjExKTtcbiAgICAgIHNwLnNldEZsaXBYKGRpciA8IDApO1xuICAgICAgdGhpcy5iaXJkcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgeE5vcm06IGRpciA9PT0gMSA/IC0wLjA1IDogMS4wNSxcbiAgICAgICAgeUZyYWM6IDAuMiArIE1hdGgucmFuZG9tKCkgKiAwLjIyLFxuICAgICAgICBzcGVlZDogMC4wNDUgKyBNYXRoLnJhbmRvbSgpICogMC4wMzUsXG4gICAgICAgIGRpcixcbiAgICAgICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHdoaWxlICh0aGlzLmRlZXIubGVuZ3RoIDwgdGFyZ2V0RGVlcikge1xuICAgICAgY29uc3QgZGlyOiAxIHwgLTEgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2ZhdW5hX2RlZXJfd2FsaycpLnNldE9yaWdpbigwLjUsIDAuOTIpLnNldERlcHRoKDMwKTtcbiAgICAgIHNwLnBsYXkoJ2RlZXJfd2FsaycpO1xuICAgICAgc3Auc2V0U2NhbGUoMC4xMyk7XG4gICAgICBzcC5zZXRGbGlwWChkaXIgPCAwKTtcbiAgICAgIHRoaXMuZGVlci5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgeE5vcm06IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC41LFxuICAgICAgICBzcGVlZDogMC4wMTggKyBNYXRoLnJhbmRvbSgpICogMC4wMSxcbiAgICAgICAgZGlyLFxuICAgICAgICBwYXVzZVRpbWVyOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zaW0uZmF1bmFDb3VudCA9IHRoaXMuYmlyZHMubGVuZ3RoICsgdGhpcy5kZWVyLmxlbmd0aDtcblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJpcmRzKSB7XG4gICAgICBiLnhOb3JtICs9IGIuZGlyICogYi5zcGVlZCAqIGR0O1xuICAgICAgaWYgKGIueE5vcm0gPiAxLjEyKSB7XG4gICAgICAgIGIuZGlyID0gLTE7XG4gICAgICAgIGIuc3ByaXRlLnNldEZsaXBYKHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChiLnhOb3JtIDwgLTAuMTIpIHtcbiAgICAgICAgYi5kaXIgPSAxO1xuICAgICAgICBiLnNwcml0ZS5zZXRGbGlwWChmYWxzZSk7XG4gICAgICB9XG4gICAgICBjb25zdCBweCA9IGIueE5vcm0gKiB0aGlzLnZpZXdXO1xuICAgICAgY29uc3QgcHkgPSBiLnlGcmFjICogdGhpcy52aWV3SCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDMuMiArIGIuYm9iUGhhc2UpICogMTQ7XG4gICAgICBiLnNwcml0ZS5zZXRQb3NpdGlvbihweCwgcHkpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRlZXIpIHtcbiAgICAgIGlmIChkLnBhdXNlVGltZXIgPiAwKSB7XG4gICAgICAgIGQucGF1c2VUaW1lciAtPSBkdDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGQueE5vcm0gKz0gZC5kaXIgKiBkLnNwZWVkICogZHQ7XG4gICAgICAgIGlmIChkLnhOb3JtID4gMC44Mikge1xuICAgICAgICAgIGQuZGlyID0gLTE7XG4gICAgICAgICAgZC5zcHJpdGUuc2V0RmxpcFgodHJ1ZSk7XG4gICAgICAgICAgZC5wYXVzZVRpbWVyID0gMS40O1xuICAgICAgICB9IGVsc2UgaWYgKGQueE5vcm0gPCAwLjE4KSB7XG4gICAgICAgICAgZC5kaXIgPSAxO1xuICAgICAgICAgIGQuc3ByaXRlLnNldEZsaXBYKGZhbHNlKTtcbiAgICAgICAgICBkLnBhdXNlVGltZXIgPSAxLjQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRTdXJmYWNlUG9pbnQoZC54Tm9ybSk7XG4gICAgICBkLnNwcml0ZS5zZXRQb3NpdGlvbihwdC54LCBwdC55ICsgNCk7XG4gICAgfVxuXG4gICAgLy8gQmVldGxlIHN3YXJtIHNwcml0ZXMgYXJvdW5kIGFmZmVjdGVkIGNvbHVtbnNcbiAgICBjb25zdCBhZmZlY3RlZENvbHMgPSB0aGlzLnNpbS5jb2x1bW5zLmZpbHRlcigoYykgPT4gYy5iZWV0bGVUaW1lciA+IDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5iZWV0bGVTcHJpdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5iZWV0bGVTcHJpdGVzW2ldO1xuICAgICAgaWYgKGFmZmVjdGVkQ29scy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgYi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBjb2wgPSBhZmZlY3RlZENvbHNbaSAlIGFmZmVjdGVkQ29scy5sZW5ndGhdO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmdldFN1cmZhY2VQb2ludChjb2wueE5vcm0pO1xuICAgICAgY29uc3Qgb3JiaXQgPSB0aGlzLmVsYXBzZWRTZWMgKiA0LjUgKyBpICogMS4zO1xuICAgICAgYi5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgYi5zZXRTY2FsZSgwLjA5NSk7XG4gICAgICBiLnNldFBvc2l0aW9uKFxuICAgICAgICBwdC54ICsgTWF0aC5jb3Mob3JiaXQpICogKDIwICsgKGkgJSAzKSAqIDEwKSxcbiAgICAgICAgcHQueSAtIDM2IC0gKGkgJSA0KSAqIDE4ICsgTWF0aC5zaW4ob3JiaXQgKiAxLjQpICogMTJcbiAgICAgICk7XG4gICAgICBiLnNldEZsaXBYKE1hdGguc2luKG9yYml0KSA8IDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3VGVycmFpbkNhbnZhcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGVycmFpbkNhbnZhc1RleCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMudGVycmFpbkNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgY29uc3QgdyA9IHRoaXMudGVycmFpbkNhbnZhc1RleC53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy50ZXJyYWluQ2FudmFzVGV4LmhlaWdodDtcbiAgICBjb25zdCBjb2xzID0gdGhpcy5zaW0uY29sdW1ucztcbiAgICBjb25zdCBtYXhTb2lsUHggPSBNYXRoLm1pbig1NCwgdGhpcy5wZWFrSGVpZ2h0ICogMC40Mik7XG4gICAgY29uc3Qgd2F0ZXJUb3BZID0gdGhpcy5zZWFMaW5lWSArIDE0O1xuXG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIEJ1aWxkIHNtb290aCBzdXJmYWNlIHBvaW50c1xuICAgIGNvbnN0IHB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IENPTFVNTl9DT1VOVDsgaSsrKSB7XG4gICAgICBwdHMucHVzaCh0aGlzLmdldFN1cmZhY2VQb2ludChjb2xzW2ldLnhOb3JtKSk7XG4gICAgfVxuXG4gICAgLy8gMS4gVm9sY2FuaWMgYmFzYWx0IGRvbWUgY3Jvc3Mtc2VjdGlvblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odGhpcy5pc2xhbmRMZWZ0IC0gMjIsIGggKyA0KTtcbiAgICBjdHgubGluZVRvKHRoaXMuaXNsYW5kTGVmdCAtIDE0LCB3YXRlclRvcFkgKyA0KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY3R4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBjdHgubGluZVRvKHRoaXMuaXNsYW5kUmlnaHQgKyAxNCwgd2F0ZXJUb3BZICsgNCk7XG4gICAgY3R4LmxpbmVUbyh0aGlzLmlzbGFuZFJpZ2h0ICsgMjIsIGggKyA0KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5iYXNhbHRQYXR0ZXJuIHx8ICcjMjQyOTJlJztcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgdm9sY2FuaWMgZGVwdGggc2hhZGluZyB0b3dhcmQgdGhlIHVuZGVyd2F0ZXIgYmFzZVxuICAgIGN0eC5jbGlwKCk7XG4gICAgY29uc3Qgcm9ja0dyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgdGhpcy5zZWFMaW5lWSAtIHRoaXMucGVha0hlaWdodCwgMCwgaCk7XG4gICAgcm9ja0dyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE4LCAyMiwgMjYsIDAuMTIpJyk7XG4gICAgcm9ja0dyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDE0LCAxOCwgMjIsIDAuMzQpJyk7XG4gICAgcm9ja0dyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEwLCAxNCwgMTgsIDAuNzIpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHJvY2tHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIDIuIER5bmFtaWMgZmVydGlsZSBzb2lsIHN0cmF0dW0gaHVnZ2luZyB0aGUgaXNsYW5kIHN1cmZhY2VcbiAgICBjb25zdCBoYXNTb2lsID0gY29scy5zb21lKChjKSA9PiBjLnNvaWxEZXB0aCA+IDEuNSk7XG4gICAgaWYgKGhhc1NvaWwpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB0c1swXS54IC0gMTAsIHB0c1swXS55ICsgOCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjdHgubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICB9XG4gICAgICBjdHgubGluZVRvKHB0c1twdHMubGVuZ3RoIC0gMV0ueCArIDEwLCBwdHNbcHRzLmxlbmd0aCAtIDFdLnkgKyA4KTtcbiAgICAgIGZvciAobGV0IGkgPSBwdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgdGhpY2sgPSAoY29sc1tpXS5zb2lsRGVwdGggLyAxMDApICogbWF4U29pbFB4O1xuICAgICAgICBjdHgubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSArIHRoaWNrKTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMuc29pbFBhdHRlcm4gfHwgJyM0ZTM1MjInO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gU29mdCBjb250aW51b3VzIG51dHJpZW50IGNvbG9yIGdsb3cgaW5zaWRlIHRoZSBzb2lsIHN0cmF0dW1cbiAgICAgIGN0eC5jbGlwKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBjID0gY29sc1tpXTtcbiAgICAgICAgaWYgKGMuc29pbERlcHRoIDwgMykgY29udGludWU7XG4gICAgICAgIGNvbnN0IHRoaWNrID0gKGMuc29pbERlcHRoIC8gMTAwKSAqIG1heFNvaWxQeDtcbiAgICAgICAgY29uc3QgY3kgPSBwdHNbaV0ueSArIHRoaWNrICogMC41O1xuICAgICAgICBjb25zdCByYWQgPSBNYXRoLm1heCgxOCwgdGhpY2sgKiAxLjE1KTtcbiAgICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigwLjQ2LCAoYy5udXRyaWVudHMgLyAxMDApICogMC40Mik7XG4gICAgICAgIGNvbnN0IHJnYiA9XG4gICAgICAgICAgYy5tb2lzdHVyZSA+IDcyXG4gICAgICAgICAgICA/ICc5MiwgMjIyLCAxODQnXG4gICAgICAgICAgICA6IGMubnV0cmllbnRzID4gNjJcbiAgICAgICAgICAgICAgPyAnMTY4LCAyMzIsIDEwOCdcbiAgICAgICAgICAgICAgOiAnMjM0LCAxOTIsIDk4JztcbiAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChwdHNbaV0ueCwgY3ksIDIsIHB0c1tpXS54LCBjeSwgcmFkKTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMCwgYHJnYmEoJHtyZ2J9LCAke2FscGhhLnRvRml4ZWQoMyl9KWApO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgke3JnYn0sIDApYCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBnO1xuICAgICAgICBjdHguZmlsbFJlY3QocHRzW2ldLnggLSByYWQsIGN5IC0gcmFkLCByYWQgKiAyLCByYWQgKiAyKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIFN1YnRsZSB3YXJtLWRhcmsgZ2VvbG9naWNhbCBib3VuZGFyeSBiZXR3ZWVuIHNvaWwgYW5kIGJhc2FsdFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgdGhpY2sgPSAoY29sc1tpXS5zb2lsRGVwdGggLyAxMDApICogbWF4U29pbFB4O1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkgKyB0aGljayk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkgKyB0aGljayk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNCwgMTgsIDEyLCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDMuIENyaXNwIGhhbmQtaW5rZWQgaXNsYW5kIGNvbnRvdXIgb3V0bGluZVxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRoaXMuaXNsYW5kTGVmdCAtIDE0LCB3YXRlclRvcFkgKyA0KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY3R4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICBjdHgubGluZVRvKHRoaXMuaXNsYW5kUmlnaHQgKyAxNCwgd2F0ZXJUb3BZICsgNCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjIsIDI4LCAzMiwgMC45KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyA0LiBUcmFuc2x1Y2VudCBjb2FzdGFsIHNlYSBmb3JlZ3JvdW5kIGJhbmQgc28gdGhlIGlzbGFuZCByaXNlcyBjbGVhbmx5IGZyb20gdGhlIG9jZWFuXG4gICAgY29uc3Qgc2VhR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCB3YXRlclRvcFksIDAsIGgpO1xuICAgIHNlYUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDM4LCAxMjgsIDE0OCwgMC41NiknKTtcbiAgICBzZWFHcmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAncmdiYSgyNCwgODYsIDEwNiwgMC43MiknKTtcbiAgICBzZWFHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxNCwgNDgsIDY2LCAwLjg4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzZWFHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCB3YXRlclRvcFksIHcsIGggLSB3YXRlclRvcFkpO1xuXG4gICAgdGhpcy50ZXJyYWluQ2FudmFzVGV4LnJlZnJlc2goKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3VGVycmFpbkFuZEZsb3JhKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbHMgPSB0aGlzLnNpbS5jb2x1bW5zO1xuXG4gICAgLy8gUmVkcmF3IHRlcnJhaW4gdGV4dHVyZSBhdCB+MTAgSHogb3IgaW1tZWRpYXRlbHkgd2hlbiBkaXJ0eVxuICAgIGlmICh0aGlzLnRlcnJhaW5EaXJ0eSB8fCB0aGlzLmVsYXBzZWRTZWMgLSB0aGlzLmxhc3RUZXJyYWluUmVkcmF3VGltZSA+PSAwLjEpIHtcbiAgICAgIHRoaXMudGVycmFpbkRpcnR5ID0gZmFsc2U7XG4gICAgICB0aGlzLmxhc3RUZXJyYWluUmVkcmF3VGltZSA9IHRoaXMuZWxhcHNlZFNlYztcbiAgICAgIHRoaXMucmVkcmF3VGVycmFpbkNhbnZhcygpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIHNob3JlbGluZSB3YXRlciBmb2FtIHNoaW1tZXJcbiAgICB0aGlzLnRlcnJhaW5PdmVybGF5R2Z4LmNsZWFyKCk7XG4gICAgY29uc3Qgd2F2ZVNoaWZ0ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMS44KSAqIDM7XG4gICAgdGhpcy50ZXJyYWluT3ZlcmxheUdmeC5saW5lU3R5bGUoMi41LCAweGU0ZjdmNSwgMC41Mik7XG4gICAgdGhpcy50ZXJyYWluT3ZlcmxheUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnRlcnJhaW5PdmVybGF5R2Z4Lm1vdmVUbygwLCB0aGlzLnNlYUxpbmVZICsgMTUgKyB3YXZlU2hpZnQpO1xuICAgIHRoaXMudGVycmFpbk92ZXJsYXlHZngubGluZVRvKHRoaXMudmlld1csIHRoaXMuc2VhTGluZVkgKyAxNSAtIHdhdmVTaGlmdCk7XG4gICAgdGhpcy50ZXJyYWluT3ZlcmxheUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyA0LiBQb3NpdGlvbiAmIHNjYWxlIGZsb3JhIHNwcml0ZXMgZm9yIGVhY2ggY29sdW1uXG4gICAgY29uc3Qgd29ybGRTY2FsZSA9IE1hdGgubWluKDEsIHRoaXMudmlld0ggLyA3MjApO1xuICAgIGNvbnN0IHdpbmRTd2F5ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMS43KSAqIDAuMDM1O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBDT0xVTU5fQ09VTlQ7IGkrKykge1xuICAgICAgY29uc3QgYyA9IGNvbHNbaV07XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmNvbFZpc3VhbHNbaV07XG4gICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0U3VyZmFjZVBvaW50KGMueE5vcm0pO1xuICAgICAgY29uc3Qgc3dheSA9IHdpbmRTd2F5ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMS4zICsgdmlzLnN3YXlQaGFzZSk7XG5cbiAgICAgIC8vIENoYXJyZWQgc25hZyAoU2Vjb25kYXJ5IFN1Y2Nlc3Npb24pXG4gICAgICBpZiAoYy5oYXNTbmFnKSB7XG4gICAgICAgIGNvbnN0IHMgPSAoMTU1IC8gNTEyKSAqIHdvcmxkU2NhbGU7XG4gICAgICAgIHZpcy5zbmFnLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24ocHQueCwgcHQueSArIDYpLnNldFNjYWxlKHMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdmlzLnNuYWcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExpY2hlbiAmIE1vc3NcbiAgICAgIGlmIChjLmxpY2hlbiA+IDAuMDIpIHtcbiAgICAgICAgY29uc3Qgc2MgPSAoKFNQRUNJRVMubGljaGVuLm1heEhlaWdodFB4IC8gMTI4KSAqICgwLjQ1ICsgYy5saWNoZW4gKiAwLjY1KSkgKiB3b3JsZFNjYWxlO1xuICAgICAgICB2aXMubGljaGVuLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24ocHQueCwgcHQueSArIDQpLnNldFNjYWxlKHNjKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5saWNoZW4uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1lYWRvdyBHcmFzc1xuICAgICAgaWYgKGMuZ3Jhc3MgPiAwLjAyKSB7XG4gICAgICAgIGNvbnN0IHNjID0gKChTUEVDSUVTLmdyYXNzLm1heEhlaWdodFB4IC8gMjU2KSAqICgwLjM1ICsgYy5ncmFzcyAqIDAuNykpICogd29ybGRTY2FsZTtcbiAgICAgICAgdmlzLmdyYXNzLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24ocHQueCwgcHQueSArIDUpLnNldFNjYWxlKHNjKS5zZXRSb3RhdGlvbihzd2F5ICogMS40KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5ncmFzcy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cblxuICAgICAgLy8gSGFyZHkgU2hydWJcbiAgICAgIGlmIChjLnNocnViID4gMC4wMikge1xuICAgICAgICBjb25zdCBzYyA9ICgoU1BFQ0lFUy5zaHJ1Yi5tYXhIZWlnaHRQeCAvIDI1NikgKiAoMC4zMiArIGMuc2hydWIgKiAwLjcyKSkgKiB3b3JsZFNjYWxlO1xuICAgICAgICB2aXMuc2hydWIuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihwdC54ICsgNSwgcHQueSArIDYpLnNldFNjYWxlKHNjKS5zZXRSb3RhdGlvbihzd2F5ICogMC44KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5zaHJ1Yi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cblxuICAgICAgLy8gUGlvbmVlciBQaW5lXG4gICAgICBpZiAoYy5waW5lID4gMC4wMikge1xuICAgICAgICBjb25zdCBzYyA9ICgoU1BFQ0lFUy5waW5lLm1heEhlaWdodFB4IC8gNTEyKSAqICgwLjI4ICsgYy5waW5lICogMC43OCkpICogd29ybGRTY2FsZTtcbiAgICAgICAgdmlzLnBpbmUuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihwdC54IC0gNCwgcHQueSArIDYpLnNldFNjYWxlKHNjKS5zZXRSb3RhdGlvbihzd2F5ICogMC42NSk7XG4gICAgICAgIGlmIChjLmJlZXRsZVRpbWVyID4gMCkge1xuICAgICAgICAgIHZpcy5waW5lLnNldFRpbnQoMHhkOGE4NmEpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZpcy5waW5lLmNsZWFyVGludCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMucGluZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xpbWF4IE9ha1xuICAgICAgaWYgKGMub2FrID4gMC4wMikge1xuICAgICAgICBjb25zdCBzYyA9ICgoU1BFQ0lFUy5vYWsubWF4SGVpZ2h0UHggLyA1MTIpICogKDAuMjYgKyBjLm9hayAqIDAuODIpKSAqIHdvcmxkU2NhbGU7XG4gICAgICAgIHZpcy5vYWsuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbihwdC54ICsgMiwgcHQueSArIDgpLnNldFNjYWxlKHNjKS5zZXRSb3RhdGlvbihzd2F5ICogMC40NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2aXMub2FrLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFNwZWNpZXNJZCwgU3BlY2llc1NwZWMgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1BWF9ZRUFSUyA9IDE1MDtcbmV4cG9ydCBjb25zdCBDT0xVTU5fQ09VTlQgPSAyNjtcbmV4cG9ydCBjb25zdCBCQVNFX1lFQVJTX1BFUl9TRUNPTkQgPSAxLjI1OyAvLyAxNTAgeWVhcnMgdGFrZXMgfjEyMHMgYXQgMXgsIH4xMnMgYXQgMTB4XG5cbmV4cG9ydCBjb25zdCBTUEVDSUVTX09SREVSOiBTcGVjaWVzSWRbXSA9IFsnbGljaGVuJywgJ2dyYXNzJywgJ3NocnViJywgJ3BpbmUnLCAnb2FrJ107XG5cbmV4cG9ydCBjb25zdCBTUEVDSUVTOiBSZWNvcmQ8U3BlY2llc0lkLCBTcGVjaWVzU3BlYz4gPSB7XG4gIGxpY2hlbjoge1xuICAgIGlkOiAnbGljaGVuJyxcbiAgICBuYW1lOiAnTGljaGVucyAmIE1vc3MnLFxuICAgIHRleHR1cmVLZXk6ICdsaWNoZW5fbW9zcycsXG4gICAgbWluU29pbDogMCxcbiAgICBtaW5TaGFkZTogMCxcbiAgICBzaGFkZVRvbGVyYW50OiB0cnVlLFxuICAgIHNvaWxCdWlsZFJhdGU6IDIuMzUsXG4gICAgbnV0cmllbnRSYXRlOiAxLjksXG4gICAgY2Fub3B5Q29udHJpYnV0aW9uOiAwLjQsXG4gICAgZ3Jvd3RoUmF0ZTogMC4yNCxcbiAgICBtYXhIZWlnaHRQeDogNDIsXG4gICAgdG9vbHRpcDogJ1Bpb25lZXIgc3BlY2llczogZ3Jvd3MgZGlyZWN0bHkgb24gYmFyZSBiYXNhbHQsIHNlY3JldGluZyBhY2lkcyB0aGF0IHdlYXRoZXIgbGF2YSByb2NrIGludG8gdGhpbiBzb2lsLicsXG4gIH0sXG4gIGdyYXNzOiB7XG4gICAgaWQ6ICdncmFzcycsXG4gICAgbmFtZTogJ01lYWRvdyBHcmFzcycsXG4gICAgdGV4dHVyZUtleTogJ21lYWRvd19ncmFzcycsXG4gICAgbWluU29pbDogMTIsXG4gICAgbWluU2hhZGU6IDAsXG4gICAgc2hhZGVUb2xlcmFudDogZmFsc2UsXG4gICAgc29pbEJ1aWxkUmF0ZTogMi4wLFxuICAgIG51dHJpZW50UmF0ZTogMi40LFxuICAgIGNhbm9weUNvbnRyaWJ1dGlvbjogMS4wLFxuICAgIGdyb3d0aFJhdGU6IDAuMjgsXG4gICAgbWF4SGVpZ2h0UHg6IDY2LFxuICAgIHRvb2x0aXA6ICdOZWVkcyAxMiUgc29pbCAmIHN1bmxpZ2h0LiBEZWVwIGZpYnJvdXMgcm9vdHMgdHJhcCBtb2lzdHVyZSBhbmQgZW5yaWNoIG9yZ2FuaWMgaHVtdXMuJyxcbiAgfSxcbiAgc2hydWI6IHtcbiAgICBpZDogJ3NocnViJyxcbiAgICBuYW1lOiAnSGFyZHkgU2hydWJzJyxcbiAgICB0ZXh0dXJlS2V5OiAnaGFyZHlfc2hydWInLFxuICAgIG1pblNvaWw6IDI4LFxuICAgIG1pblNoYWRlOiAwLFxuICAgIHNoYWRlVG9sZXJhbnQ6IGZhbHNlLFxuICAgIHNvaWxCdWlsZFJhdGU6IDEuNjUsXG4gICAgbnV0cmllbnRSYXRlOiAyLjIsXG4gICAgY2Fub3B5Q29udHJpYnV0aW9uOiAyLjIsXG4gICAgZ3Jvd3RoUmF0ZTogMC4xOCxcbiAgICBtYXhIZWlnaHRQeDogODgsXG4gICAgdG9vbHRpcDogJ05lZWRzIDI4JSBzb2lsLiBXb29keSBicmFuY2hlcyBzaGVsdGVyIHlvdW5nIHRyZWUgc2VlZGxpbmdzIGFuZCBzdGFiaWxpemUgdm9sY2FuaWMgc2xvcGVzLicsXG4gIH0sXG4gIHBpbmU6IHtcbiAgICBpZDogJ3BpbmUnLFxuICAgIG5hbWU6ICdQaW9uZWVyIFBpbmVzJyxcbiAgICB0ZXh0dXJlS2V5OiAncGlvbmVlcl9waW5lJyxcbiAgICBtaW5Tb2lsOiA0NSxcbiAgICBtaW5TaGFkZTogMCxcbiAgICBzaGFkZVRvbGVyYW50OiBmYWxzZSxcbiAgICBzb2lsQnVpbGRSYXRlOiAxLjE1LFxuICAgIG51dHJpZW50UmF0ZTogMS40LFxuICAgIGNhbm9weUNvbnRyaWJ1dGlvbjogNC41LFxuICAgIGdyb3d0aFJhdGU6IDAuMTMsXG4gICAgbWF4SGVpZ2h0UHg6IDE4NSxcbiAgICB0b29sdGlwOiAnTmVlZHMgNDUlIHNvaWwgJiBzdW4uIEZhc3QtZ3Jvd2luZyBjYW5vcHkgdHJlZXMgdGhhdCBjYXN0IHNoYWRlXHUyMDE0d2F0Y2ggZm9yIGJhcmsgYmVldGxlcyBpbiBtb25vY3VsdHVyZXMhJyxcbiAgfSxcbiAgb2FrOiB7XG4gICAgaWQ6ICdvYWsnLFxuICAgIG5hbWU6ICdDbGltYXggT2FrcycsXG4gICAgdGV4dHVyZUtleTogJ2NsaW1heF9vYWsnLFxuICAgIG1pblNvaWw6IDY1LFxuICAgIG1pblNoYWRlOiAwLFxuICAgIHNoYWRlVG9sZXJhbnQ6IHRydWUsXG4gICAgc29pbEJ1aWxkUmF0ZTogMS4xLFxuICAgIG51dHJpZW50UmF0ZTogMS45LFxuICAgIGNhbm9weUNvbnRyaWJ1dGlvbjogNi4yLFxuICAgIGdyb3d0aFJhdGU6IDAuMDg1LFxuICAgIG1heEhlaWdodFB4OiAyMTUsXG4gICAgdG9vbHRpcDogJ05lZWRzIDY1JSBzb2lsLiBTaGFkZS10b2xlcmFudCBicm9hZGxlYWYgZ2lhbnRzIHRoYXQgYW5jaG9yIGEgcmVzaWxpZW50IENsaW1heCBXb29kbGFuZCBhbmQgYXR0cmFjdCBmYXVuYS4nLFxuICB9LFxufTtcbiIsICJpbXBvcnQge1xuICBCQVNFX1lFQVJTX1BFUl9TRUNPTkQsXG4gIENPTFVNTl9DT1VOVCxcbiAgTUFYX1lFQVJTLFxuICBTUEVDSUVTLFxuICBTUEVDSUVTX09SREVSLFxufSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQge1xuICBFY29sb2d5U25hcHNob3QsXG4gIElzbGFuZENvbHVtbixcbiAgU2NlbmFyaW9JZCxcbiAgU3BlY2llc0lkLFxuICBTdWNjZXNzaW9uU3RhZ2UsXG4gIFdlYXRoZXJLaW5kLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudENhbGxiYWNrIHtcbiAgb25TdGFnZUNoYW5nZT86IChzdGFnZTogU3VjY2Vzc2lvblN0YWdlKSA9PiB2b2lkO1xuICBvbkV2ZW50U3RhcnQ/OiAoa2luZDogJ3JhaW4nIHwgJ2FzaCcgfCAnYmVldGxlJyB8ICdmaXJlJywgbWVzc2FnZTogc3RyaW5nLCBjb2xJbmRleD86IG51bWJlcikgPT4gdm9pZDtcbiAgb25Db21wbGV0ZT86IChzbmFwc2hvdDogRWNvbG9neVNuYXBzaG90KSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRWNvbG9neVNpbXVsYXRpb24ge1xuICBwdWJsaWMgc2NlbmFyaW86IFNjZW5hcmlvSWQgPSAncHJpbWFyeSc7XG4gIHB1YmxpYyBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHVibGljIHllYXIgPSAwO1xuICBwdWJsaWMgc3BlZWQgPSAxO1xuICBwdWJsaWMgc2VsZWN0ZWRTcGVjaWVzOiBTcGVjaWVzSWQgPSAnbGljaGVuJztcbiAgcHVibGljIHdlYXRoZXI6IFdlYXRoZXJLaW5kID0gJ3N1bm55JztcbiAgcHVibGljIHdlYXRoZXJUaW1lciA9IDE0O1xuICBwdWJsaWMgYWN0aXZlRXZlbnQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgZXZlbnRCYW5uZXJUaW1lciA9IDA7XG4gIHB1YmxpYyBjb2x1bW5zOiBJc2xhbmRDb2x1bW5bXSA9IFtdO1xuICBwdWJsaWMgY29tcGxldGVkTm90aWZpZWQgPSBmYWxzZTtcbiAgcHVibGljIGZhdW5hQ291bnQgPSAwO1xuXG4gIHByaXZhdGUgbGFzdFN0YWdlOiBTdWNjZXNzaW9uU3RhZ2UgPSAnQmFyZSBCYXNhbHQnO1xuICBwcml2YXRlIG5leHRIYXphcmRUaW1lciA9IDE4O1xuICBwcml2YXRlIHJuZ1N0YXRlID0gMTMzNztcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbUV2ZW50Q2FsbGJhY2s7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBTaW1FdmVudENhbGxiYWNrID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnJlc2V0KCdwcmltYXJ5JywgJ3RpdGxlJyk7XG4gIH1cblxuICBwcml2YXRlIHJhbmQoKTogbnVtYmVyIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIE11bGJlcnJ5MzItc3R5bGUgUFJORyBmb3IgcmVwZWF0YWJsZSBzaW0oKSB0ZXN0c1xuICAgIHRoaXMucm5nU3RhdGUgfD0gMDtcbiAgICB0aGlzLnJuZ1N0YXRlID0gKHRoaXMucm5nU3RhdGUgKyAweDZkMmI3OWY1KSB8IDA7XG4gICAgbGV0IHQgPSBNYXRoLmltdWwodGhpcy5ybmdTdGF0ZSBeICh0aGlzLnJuZ1N0YXRlID4+PiAxNSksIDEgfCB0aGlzLnJuZ1N0YXRlKTtcbiAgICB0ID0gKHQgKyBNYXRoLmltdWwodCBeICh0ID4+PiA3KSwgNjEgfCB0KSkgXiB0O1xuICAgIHJldHVybiAoKHQgXiAodCA+Pj4gMTQpKSA+Pj4gMCkgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHNjZW5hcmlvOiBTY2VuYXJpb0lkLCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgPSAncGxheWluZycpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5hcmlvID0gc2NlbmFyaW87XG4gICAgdGhpcy5zY3JlZW4gPSBzY3JlZW47XG4gICAgdGhpcy55ZWFyID0gMDtcbiAgICB0aGlzLnNwZWVkID0gMTtcbiAgICB0aGlzLndlYXRoZXIgPSAnc3VubnknO1xuICAgIHRoaXMud2VhdGhlclRpbWVyID0gMTQ7XG4gICAgdGhpcy5hY3RpdmVFdmVudCA9IG51bGw7XG4gICAgdGhpcy5ldmVudEJhbm5lclRpbWVyID0gMDtcbiAgICB0aGlzLmNvbXBsZXRlZE5vdGlmaWVkID0gZmFsc2U7XG4gICAgdGhpcy5uZXh0SGF6YXJkVGltZXIgPSBzY2VuYXJpbyA9PT0gJ3ByaW1hcnknID8gMjIgOiAxNjtcbiAgICB0aGlzLnJuZ1N0YXRlID0gc2NlbmFyaW8gPT09ICdwcmltYXJ5JyA/IDE4NDAxIDogMTg0MDI7XG4gICAgdGhpcy5zZWxlY3RlZFNwZWNpZXMgPSBzY2VuYXJpbyA9PT0gJ3ByaW1hcnknID8gJ2xpY2hlbicgOiAnZ3Jhc3MnO1xuXG4gICAgdGhpcy5jb2x1bW5zID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBDT0xVTU5fQ09VTlQ7IGkrKykge1xuICAgICAgY29uc3QgeE5vcm0gPSBpIC8gKENPTFVNTl9DT1VOVCAtIDEpO1xuICAgICAgLy8gU21vb3RoIHZvbGNhbmljIGlzbGFuZCBkb21lIHdpdGggZ2VudGxlIHJpZGdlIGNvbnRvdXJcbiAgICAgIGNvbnN0IGFyY2ggPSBNYXRoLnNpbih4Tm9ybSAqIE1hdGguUEkpO1xuICAgICAgY29uc3QgcmlkZ2UgPVxuICAgICAgICBNYXRoLnBvdyhhcmNoLCAwLjcyKSAqIDAuNzggK1xuICAgICAgICBNYXRoLnNpbih4Tm9ybSAqIE1hdGguUEkgKiAzLjApICogMC4wOCAqIGFyY2ggK1xuICAgICAgICBNYXRoLmNvcyh4Tm9ybSAqIE1hdGguUEkgKiAyLjAgLSAwLjUpICogMC4wNiAqIGFyY2g7XG4gICAgICBjb25zdCBlbGV2YXRpb25Ob3JtID0gTWF0aC5tYXgoMC4wOCwgTWF0aC5taW4oMSwgcmlkZ2UpKTtcblxuICAgICAgY29uc3QgaXNTZWNvbmRhcnkgPSBzY2VuYXJpbyA9PT0gJ3NlY29uZGFyeSc7XG4gICAgICBjb25zdCBzbmFnU3BvdCA9XG4gICAgICAgIGlzU2Vjb25kYXJ5ICYmXG4gICAgICAgIGkgPj0gMyAmJlxuICAgICAgICBpIDw9IENPTFVNTl9DT1VOVCAtIDQgJiZcbiAgICAgICAgKGkgJSAzID09PSAxIHx8IGkgPT09IDEyKTtcblxuICAgICAgdGhpcy5jb2x1bW5zLnB1c2goe1xuICAgICAgICBpbmRleDogaSxcbiAgICAgICAgeE5vcm0sXG4gICAgICAgIGVsZXZhdGlvbk5vcm0sXG4gICAgICAgIHNvaWxEZXB0aDogaXNTZWNvbmRhcnkgPyA0MiArIHRoaXMucmFuZCgpICogMTAgOiAwLFxuICAgICAgICBudXRyaWVudHM6IGlzU2Vjb25kYXJ5ID8gNjQgKyB0aGlzLnJhbmQoKSAqIDE0IDogMyxcbiAgICAgICAgbW9pc3R1cmU6IGlzU2Vjb25kYXJ5ID8gNTIgOiAzNixcbiAgICAgICAgc2hhZGU6IDAsXG4gICAgICAgIGxpY2hlbjogaXNTZWNvbmRhcnkgPyAwLjI1ICsgdGhpcy5yYW5kKCkgKiAwLjI1IDogMCxcbiAgICAgICAgZ3Jhc3M6IGlzU2Vjb25kYXJ5ICYmIGkgJSA0ID09PSAwID8gMC4xMiA6IDAsXG4gICAgICAgIHNocnViOiAwLFxuICAgICAgICBwaW5lOiAwLFxuICAgICAgICBvYWs6IDAsXG4gICAgICAgIGhhc1NuYWc6IHNuYWdTcG90LFxuICAgICAgICBidXJuVGltZXI6IDAsXG4gICAgICAgIGJlZXRsZVRpbWVyOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0U3RhZ2UgPSB0aGlzLmNvbXB1dGVTdGFnZSgpO1xuICB9XG5cbiAgcHVibGljIGdldE1heFNvaWxEZXB0aCgpOiBudW1iZXIge1xuICAgIGxldCBtID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb2x1bW5zKSB7XG4gICAgICBpZiAoYy5zb2lsRGVwdGggPiBtKSBtID0gYy5zb2lsRGVwdGg7XG4gICAgfVxuICAgIHJldHVybiBtO1xuICB9XG5cbiAgcHVibGljIGRpc3BlcnNlQXQoXG4gICAgeE5vcm06IG51bWJlcixcbiAgICBzcGVjaWVzSWQ6IFNwZWNpZXNJZCA9IHRoaXMuc2VsZWN0ZWRTcGVjaWVzXG4gICk6IHsgb2s6IGJvb2xlYW47IHJlYXNvbj86IHN0cmluZzsgY29sSW5kZXg6IG51bWJlciB9IHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgeE5vcm0pKTtcbiAgICBjb25zdCBpZHggPSBNYXRoLnJvdW5kKGNsYW1wZWQgKiAoQ09MVU1OX0NPVU5UIC0gMSkpO1xuICAgIGNvbnN0IGNvbCA9IHRoaXMuY29sdW1uc1tpZHhdO1xuICAgIGNvbnN0IHNwZWMgPSBTUEVDSUVTW3NwZWNpZXNJZF07XG5cbiAgICBpZiAoY29sLmJ1cm5UaW1lciA+IDAuMikge1xuICAgICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb246ICdHcm91bmQgaXMgc3RpbGwgc21vbGRlcmluZyBmcm9tIHNwb3QgZmlyZSEnLCBjb2xJbmRleDogaWR4IH07XG4gICAgfVxuXG4gICAgaWYgKGNvbC5zb2lsRGVwdGggKyAwLjUgPCBzcGVjLm1pblNvaWwpIHtcbiAgICAgIGNvbnN0IGhpbnQgPVxuICAgICAgICBzcGVjLm1pblNvaWwgPD0gMTJcbiAgICAgICAgICA/ICdEaXNwZXJzZSBMaWNoZW5zICYgTW9zcyBmaXJzdCB0byB3ZWF0aGVyIGJhc2FsdC4nXG4gICAgICAgICAgOiBgTmVlZHMgJHtzcGVjLm1pblNvaWx9JSBzb2lsIChoZXJlOiAke01hdGgucm91bmQoY29sLnNvaWxEZXB0aCl9JSkuYDtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSwgcmVhc29uOiBoaW50LCBjb2xJbmRleDogaWR4IH07XG4gICAgfVxuXG4gICAgaWYgKCFzcGVjLnNoYWRlVG9sZXJhbnQgJiYgY29sLnNoYWRlID4gNzggJiYgc3BlY2llc0lkID09PSAnZ3Jhc3MnKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ1RvbyBzaGFkZWQgZm9yIE1lYWRvdyBHcmFzcyBcdTIwMTQgdHJ5IHNoYWRlLXRvbGVyYW50IENsaW1heCBPYWtzIScsXG4gICAgICAgIGNvbEluZGV4OiBpZHgsXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIFBsYW50IG9uIHRhcmdldCBjb2x1bW4gYW5kIGxpZ2h0bHkgZHVzdCBpbW1lZGlhdGUgbmVpZ2hib3JzXG4gICAgY29uc3QgdGFyZ2V0cyA9IFtpZHgsIGlkeCAtIDEsIGlkeCArIDFdO1xuICAgIGxldCBwbGFudGVkQW55ID0gZmFsc2U7XG4gICAgZm9yIChsZXQgdCA9IDA7IHQgPCB0YXJnZXRzLmxlbmd0aDsgdCsrKSB7XG4gICAgICBjb25zdCBjaSA9IHRhcmdldHNbdF07XG4gICAgICBpZiAoY2kgPCAwIHx8IGNpID49IENPTFVNTl9DT1VOVCkgY29udGludWU7XG4gICAgICBjb25zdCBjID0gdGhpcy5jb2x1bW5zW2NpXTtcbiAgICAgIGlmIChjLmJ1cm5UaW1lciA+IDAuMikgY29udGludWU7XG4gICAgICBpZiAoYy5zb2lsRGVwdGggKyAwLjUgPCBzcGVjLm1pblNvaWwpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBib29zdCA9IHQgPT09IDAgPyAwLjIyIDogMC4wODtcbiAgICAgIGlmIChjW3NwZWNpZXNJZF0gPCAwLjk2KSB7XG4gICAgICAgIGNbc3BlY2llc0lkXSA9IE1hdGgubWluKDEsIE1hdGgubWF4KGNbc3BlY2llc0lkXSwgdCA9PT0gMCA/IDAuMTQgOiAwLjA2KSArIGJvb3N0ICogMC41NSk7XG4gICAgICAgIHBsYW50ZWRBbnkgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHNwZWNpZXNJZCA9PT0gJ2xpY2hlbicpIHtcbiAgICAgICAgLy8gSW1tZWRpYXRlIHRpbnkgcGlvbmVlciB3ZWF0aGVyaW5nIGtpY2sgc28gcGxheWVyIGZlZWxzIGluc3RhbnQgZmVlZGJhY2tcbiAgICAgICAgYy5zb2lsRGVwdGggPSBNYXRoLm1pbigxMDAsIGMuc29pbERlcHRoICsgKHQgPT09IDAgPyAxLjQgOiAwLjQ1KSk7XG4gICAgICAgIGMubnV0cmllbnRzID0gTWF0aC5taW4oMTAwLCBjLm51dHJpZW50cyArICh0ID09PSAwID8gMS4yIDogMC40KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgb2s6IHBsYW50ZWRBbnksIHJlYXNvbjogcGxhbnRlZEFueSA/IHVuZGVmaW5lZCA6ICdBbHJlYWR5IGRlbnNlIGhlcmUhJywgY29sSW5kZXg6IGlkeCB9O1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJFdmVudChraW5kOiAncmFpbicgfCAnYXNoJyB8ICdiZWV0bGUnIHwgJ2ZpcmUnKTogdm9pZCB7XG4gICAgaWYgKGtpbmQgPT09ICdyYWluJykge1xuICAgICAgdGhpcy53ZWF0aGVyID0gJ3JhaW4nO1xuICAgICAgdGhpcy53ZWF0aGVyVGltZXIgPSAxMDtcbiAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSAnUmFpbnN0b3JtOiBNb2lzdHVyZSBzdXJnZXMsIGFjY2VsZXJhdGluZyB3ZWF0aGVyaW5nIGFuZCBncm93dGghJztcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXJUaW1lciA9IDYuNTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRXZlbnRTdGFydD8uKCdyYWluJywgdGhpcy5hY3RpdmVFdmVudCk7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnYXNoJykge1xuICAgICAgdGhpcy53ZWF0aGVyID0gJ2FzaCc7XG4gICAgICB0aGlzLndlYXRoZXJUaW1lciA9IDk7XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50ID0gJ0hlYXZ5IEFzaCBGYWxsOiBTdW5saWdodCBkaW1tZWQsIHNsb3dpbmcgcGhvdG9zeW50aGVzaXMgdGVtcG9yYXJpbHkuJztcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXJUaW1lciA9IDYuNTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRXZlbnRTdGFydD8uKCdhc2gnLCB0aGlzLmFjdGl2ZUV2ZW50KTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdiZWV0bGUnKSB7XG4gICAgICAvLyBUYXJnZXQgY29sdW1ucyB3aXRoIHBpbmVzIG9yIHNocnVic1xuICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMuY29sdW1ucy5maWx0ZXIoKGMpID0+IGMucGluZSA+IDAuMjUgfHwgYy5zaHJ1YiA+IDAuMzUpO1xuICAgICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgICBjb25zdCBwaWNrID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKHRoaXMucmFuZCgpICogY2FuZGlkYXRlcy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IHNwYW4gPSAyO1xuICAgICAgZm9yIChsZXQgaSA9IE1hdGgubWF4KDAsIHBpY2suaW5kZXggLSBzcGFuKTsgaSA8PSBNYXRoLm1pbihDT0xVTU5fQ09VTlQgLSAxLCBwaWNrLmluZGV4ICsgc3Bhbik7IGkrKykge1xuICAgICAgICB0aGlzLmNvbHVtbnNbaV0uYmVldGxlVGltZXIgPSA3LjU7XG4gICAgICB9XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50ID0gJ0JhcmsgQmVldGxlIFN3YXJtOiBIdW5ncnkgYmVldGxlcyBhcmUgc3RyZXNzaW5nIHNhcGxpbmdzICYgcGluZSBjbHVzdGVycyEnO1xuICAgICAgdGhpcy5ldmVudEJhbm5lclRpbWVyID0gNi41O1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25FdmVudFN0YXJ0Py4oJ2JlZXRsZScsIHRoaXMuYWN0aXZlRXZlbnQsIHBpY2suaW5kZXgpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ2ZpcmUnKSB7XG4gICAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5jb2x1bW5zLmZpbHRlcigoYykgPT4gYy5waW5lID4gMC4zIHx8IGMuc2hydWIgPiAwLjQgfHwgYy5ncmFzcyA+IDAuNSk7XG4gICAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICAgIGNvbnN0IHBpY2sgPSBjYW5kaWRhdGVzW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgZm9yIChsZXQgaSA9IE1hdGgubWF4KDAsIHBpY2suaW5kZXggLSAxKTsgaSA8PSBNYXRoLm1pbihDT0xVTU5fQ09VTlQgLSAxLCBwaWNrLmluZGV4ICsgMSk7IGkrKykge1xuICAgICAgICB0aGlzLmNvbHVtbnNbaV0uYnVyblRpbWVyID0gNC4yO1xuICAgICAgfVxuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9ICdMaWdodG5pbmcgU3BvdCBGaXJlOiBMb2NhbGl6ZWQgYmxhemUgdGVzdHMgd29vZGxhbmQgcmVjb3Zlcnkgc3BlZWQhJztcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXJUaW1lciA9IDYuNTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRXZlbnRTdGFydD8uKCdmaXJlJywgdGhpcy5hY3RpdmVFdmVudCwgcGljay5pbmRleCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAocmVhbERlbHRhU2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4ocmVhbERlbHRhU2Vjb25kcywgMC4xKTtcbiAgICBpZiAodGhpcy5ldmVudEJhbm5lclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5ldmVudEJhbm5lclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5ldmVudEJhbm5lclRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuZXZlbnRCYW5uZXJUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLmFjdGl2ZUV2ZW50ID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zcGVlZCA8PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBzaW1ZZWFycyA9IGR0ICogQkFTRV9ZRUFSU19QRVJfU0VDT05EICogdGhpcy5zcGVlZDtcbiAgICBpZiAodGhpcy55ZWFyIDwgTUFYX1lFQVJTKSB7XG4gICAgICB0aGlzLnllYXIgPSBNYXRoLm1pbihNQVhfWUVBUlMsIHRoaXMueWVhciArIHNpbVllYXJzKTtcbiAgICB9XG5cbiAgICAvLyBTZWNvbmRhcnkgc3VjY2Vzc2lvbiByZWJvdW5kcyB+NXggZmFzdGVyIG9uIGludGFjdCBhc2gtZW5yaWNoZWQgc29pbFxuICAgIGNvbnN0IHNjZW5hcmlvUGFjZSA9IHRoaXMuc2NlbmFyaW8gPT09ICdzZWNvbmRhcnknID8gMi44IDogMS4wO1xuXG4gICAgLy8gV2VhdGhlciBjeWNsZVxuICAgIHRoaXMud2VhdGhlclRpbWVyIC09IGR0ICogTWF0aC5taW4odGhpcy5zcGVlZCwgMyk7XG4gICAgaWYgKHRoaXMud2VhdGhlclRpbWVyIDw9IDApIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJhbmQoKTtcbiAgICAgIGlmICh0aGlzLndlYXRoZXIgIT09ICdzdW5ueScpIHtcbiAgICAgICAgdGhpcy53ZWF0aGVyID0gJ3N1bm55JztcbiAgICAgICAgdGhpcy53ZWF0aGVyVGltZXIgPSAxMSArIHRoaXMucmFuZCgpICogODtcbiAgICAgIH0gZWxzZSBpZiAociA8IDAuNTYpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyRXZlbnQoJ3JhaW4nKTtcbiAgICAgIH0gZWxzZSBpZiAociA8IDAuODUpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyRXZlbnQoJ2FzaCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy53ZWF0aGVyID0gJ3N1bm55JztcbiAgICAgICAgdGhpcy53ZWF0aGVyVGltZXIgPSAxMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFY29sb2dpY2FsIGhhemFyZHMgKGJlZXRsZSBzd2FybXMgJiBsaWdodG5pbmcgc3BvdCBmaXJlcylcbiAgICB0aGlzLm5leHRIYXphcmRUaW1lciAtPSBkdCAqIE1hdGgubWluKHRoaXMuc3BlZWQsIDIuNSk7XG4gICAgaWYgKHRoaXMubmV4dEhhemFyZFRpbWVyIDw9IDAgJiYgdGhpcy55ZWFyID4gMTIgJiYgdGhpcy55ZWFyIDwgTUFYX1lFQVJTIC0gOCkge1xuICAgICAgY29uc3QgaGFzV29vZHkgPSB0aGlzLmNvbHVtbnMuc29tZSgoYykgPT4gYy5waW5lID4gMC4zIHx8IGMuc2hydWIgPiAwLjQpO1xuICAgICAgaWYgKGhhc1dvb2R5KSB7XG4gICAgICAgIGlmICh0aGlzLnJhbmQoKSA8IDAuNTUpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJFdmVudCgnYmVldGxlJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyRXZlbnQoJ2ZpcmUnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5uZXh0SGF6YXJkVGltZXIgPSAyMCArIHRoaXMucmFuZCgpICogMTQ7XG4gICAgfVxuXG4gICAgY29uc3Qgc3VuRmFjdG9yID0gdGhpcy53ZWF0aGVyID09PSAnYXNoJyA/IDAuNDUgOiB0aGlzLndlYXRoZXIgPT09ICdyYWluJyA/IDAuODUgOiAxLjA7XG4gICAgY29uc3QgcmFpbkJvb3N0ID0gdGhpcy53ZWF0aGVyID09PSAncmFpbicgPyAxLjU1IDogMS4wO1xuXG4gICAgLy8gVXBkYXRlIGVhY2ggY29sdW1uXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBDT0xVTU5fQ09VTlQ7IGkrKykge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29sdW1uc1tpXTtcblxuICAgICAgLy8gTW9pc3R1cmUgJiBudXRyaWVudHMgZHJpZnRcbiAgICAgIGNvbnN0IHRhcmdldE1vaXN0dXJlID0gdGhpcy53ZWF0aGVyID09PSAncmFpbicgPyA5MiA6IHRoaXMud2VhdGhlciA9PT0gJ2FzaCcgPyA0MiA6IDUyICsgYy5zaGFkZSAqIDAuMjg7XG4gICAgICBjLm1vaXN0dXJlICs9ICh0YXJnZXRNb2lzdHVyZSAtIGMubW9pc3R1cmUpICogTWF0aC5taW4oMSwgc2ltWWVhcnMgKiAwLjM1KTtcblxuICAgICAgLy8gQ29tcHV0ZSBjYW5vcHkgc2hhZGUgZnJvbSB0cmVlcyAmIHNocnVic1xuICAgICAgYy5zaGFkZSA9IE1hdGgubWluKDEwMCwgYy5vYWsgKiA2NCArIGMucGluZSAqIDQ2ICsgYy5zaHJ1YiAqIDE4KTtcblxuICAgICAgLy8gSGFuZGxlIHNwb3QgZmlyZVxuICAgICAgaWYgKGMuYnVyblRpbWVyID4gMCkge1xuICAgICAgICBjb25zdCBleHRpbmd1aXNoUmF0ZSA9IHRoaXMud2VhdGhlciA9PT0gJ3JhaW4nID8gMi40IDogMS4wO1xuICAgICAgICBjLmJ1cm5UaW1lciA9IE1hdGgubWF4KDAsIGMuYnVyblRpbWVyIC0gZHQgKiBleHRpbmd1aXNoUmF0ZSAqIE1hdGgubWF4KDEsIHRoaXMuc3BlZWQgKiAwLjUpKTtcbiAgICAgICAgY29uc3QgYnVybkxvc3MgPSBzaW1ZZWFycyAqIDAuMzI7XG4gICAgICAgIGMuZ3Jhc3MgPSBNYXRoLm1heCgwLCBjLmdyYXNzIC0gYnVybkxvc3MgKiAxLjQpO1xuICAgICAgICBjLnNocnViID0gTWF0aC5tYXgoMCwgYy5zaHJ1YiAtIGJ1cm5Mb3NzICogMS4xKTtcbiAgICAgICAgYy5waW5lID0gTWF0aC5tYXgoMCwgYy5waW5lIC0gYnVybkxvc3MgKiAwLjkpO1xuICAgICAgICBjLm9hayA9IE1hdGgubWF4KDAsIGMub2FrIC0gYnVybkxvc3MgKiAwLjM1KTsgLy8gVGhpY2sgb2FrIGJhcmsgcmVzaXN0cyBmaXJlIGJldHRlclxuICAgICAgICAvLyBBc2ggZW5yaWNoZXMgc29pbCBhZnRlciBmaXJlXG4gICAgICAgIGMubnV0cmllbnRzID0gTWF0aC5taW4oMTAwLCBjLm51dHJpZW50cyArIHNpbVllYXJzICogNC41KTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIEhhbmRsZSBiZWV0bGUgc3dhcm0gKHdvcnNlIGluIHBpbmUgbW9ub2N1bHR1cmVzIHdpdGhvdXQgb2FrIGRpdmVyc2l0eSlcbiAgICAgIGlmIChjLmJlZXRsZVRpbWVyID4gMCkge1xuICAgICAgICBjLmJlZXRsZVRpbWVyID0gTWF0aC5tYXgoMCwgYy5iZWV0bGVUaW1lciAtIGR0ICogTWF0aC5tYXgoMSwgdGhpcy5zcGVlZCAqIDAuNDUpKTtcbiAgICAgICAgY29uc3QgcmVzaWxpZW5jZSA9IDEgLSBjLm9hayAqIDAuNTU7XG4gICAgICAgIGMucGluZSA9IE1hdGgubWF4KDAuMDgsIGMucGluZSAtIHNpbVllYXJzICogMC4xNCAqIHJlc2lsaWVuY2UpO1xuICAgICAgICBjLnNocnViID0gTWF0aC5tYXgoMC4wNSwgYy5zaHJ1YiAtIHNpbVllYXJzICogMC4wNiAqIHJlc2lsaWVuY2UpO1xuICAgICAgfVxuXG4gICAgICAvLyBXZWF0aGVyaW5nICYgc29pbCBidWlsZGluZyBmcm9tIGxpdmluZyBwbGFudHNcbiAgICAgIGNvbnN0IHdlYXRoZXJCb251cyA9IHJhaW5Cb29zdCAqICh0aGlzLnNjZW5hcmlvID09PSAnc2Vjb25kYXJ5JyA/IDEuNTUgOiAxLjApO1xuICAgICAgY29uc3Qgc29pbEdhaW4gPVxuICAgICAgICAoYy5saWNoZW4gKiBTUEVDSUVTLmxpY2hlbi5zb2lsQnVpbGRSYXRlICtcbiAgICAgICAgICBjLmdyYXNzICogU1BFQ0lFUy5ncmFzcy5zb2lsQnVpbGRSYXRlICtcbiAgICAgICAgICBjLnNocnViICogU1BFQ0lFUy5zaHJ1Yi5zb2lsQnVpbGRSYXRlICtcbiAgICAgICAgICBjLnBpbmUgKiBTUEVDSUVTLnBpbmUuc29pbEJ1aWxkUmF0ZSArXG4gICAgICAgICAgYy5vYWsgKiBTUEVDSUVTLm9hay5zb2lsQnVpbGRSYXRlKSAqXG4gICAgICAgIHNpbVllYXJzICpcbiAgICAgICAgMC41NSAqXG4gICAgICAgIHdlYXRoZXJCb251cztcblxuICAgICAgYy5zb2lsRGVwdGggPSBNYXRoLm1pbigxMDAsIGMuc29pbERlcHRoICsgc29pbEdhaW4pO1xuXG4gICAgICBjb25zdCBudXRyaWVudEdhaW4gPVxuICAgICAgICAoYy5saWNoZW4gKiBTUEVDSUVTLmxpY2hlbi5udXRyaWVudFJhdGUgK1xuICAgICAgICAgIGMuZ3Jhc3MgKiBTUEVDSUVTLmdyYXNzLm51dHJpZW50UmF0ZSArXG4gICAgICAgICAgYy5zaHJ1YiAqIFNQRUNJRVMuc2hydWIubnV0cmllbnRSYXRlICtcbiAgICAgICAgICBjLnBpbmUgKiBTUEVDSUVTLnBpbmUubnV0cmllbnRSYXRlICtcbiAgICAgICAgICBjLm9hayAqIFNQRUNJRVMub2FrLm51dHJpZW50UmF0ZSkgKlxuICAgICAgICBzaW1ZZWFycyAqXG4gICAgICAgIDAuNDggKlxuICAgICAgICByYWluQm9vc3Q7XG4gICAgICBjLm51dHJpZW50cyA9IE1hdGgubWluKDEwMCwgYy5udXRyaWVudHMgKyBudXRyaWVudEdhaW4pO1xuXG4gICAgICAvLyBBc2ggZmFsbCBhZGRzIHRyYWNlIHZvbGNhbmljIG1pbmVyYWxzIHNsb3dseVxuICAgICAgaWYgKHRoaXMud2VhdGhlciA9PT0gJ2FzaCcpIHtcbiAgICAgICAgYy5udXRyaWVudHMgPSBNYXRoLm1pbigxMDAsIGMubnV0cmllbnRzICsgc2ltWWVhcnMgKiAwLjYpO1xuICAgICAgfVxuXG4gICAgICAvLyBHcm93dGggb2YgZXhpc3RpbmcgcGxhbnRzXG4gICAgICBjb25zdCBudXRyaWVudE11bHQgPSAwLjY1ICsgKGMubnV0cmllbnRzIC8gMTAwKSAqIDAuNjU7XG4gICAgICBjb25zdCBtb2lzdHVyZU11bHQgPSAwLjY1ICsgKGMubW9pc3R1cmUgLyAxMDApICogMC41NTtcblxuICAgICAgZm9yIChjb25zdCBzcElkIG9mIFNQRUNJRVNfT1JERVIpIHtcbiAgICAgICAgY29uc3QgdmFsID0gY1tzcElkXTtcbiAgICAgICAgaWYgKHZhbCA8PSAwKSBjb250aW51ZTtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFNQRUNJRVNbc3BJZF07XG4gICAgICAgIGxldCBsaWdodE11bHQgPSBzdW5GYWN0b3I7XG4gICAgICAgIGlmICghc3BlYy5zaGFkZVRvbGVyYW50ICYmIGMuc2hhZGUgPiA1NSkge1xuICAgICAgICAgIGxpZ2h0TXVsdCAqPSBNYXRoLm1heCgwLjIsIDEgLSAoYy5zaGFkZSAtIDU1KSAvIDY1KTtcbiAgICAgICAgfVxuICAgICAgICAvLyBTaGFkZS10b2xlcmFudCBvYWtzIHRocml2ZSB1bmRlciBwaW5lL3NocnViIG51cnNlIGNhbm9weVxuICAgICAgICBpZiAoc3BJZCA9PT0gJ29haycgJiYgYy5zaGFkZSA+IDIwKSB7XG4gICAgICAgICAgbGlnaHRNdWx0ICo9IDEuMTg7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgZ3JvdyA9IHNwZWMuZ3Jvd3RoUmF0ZSAqIHNpbVllYXJzICogc2NlbmFyaW9QYWNlICogbnV0cmllbnRNdWx0ICogbW9pc3R1cmVNdWx0ICogbGlnaHRNdWx0O1xuICAgICAgICBjW3NwSWRdID0gTWF0aC5taW4oMSwgdmFsICsgZ3Jvdyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNoYWRlLWludG9sZXJhbnQgZ3Jhc3NlcyBnZW50bHkgdGhpbiB1bmRlciBkZW5zZSBtYXR1cmUgb2FrIGNhbm9weVxuICAgICAgaWYgKGMub2FrID4gMC43ICYmIGMuZ3Jhc3MgPiAwLjM1KSB7XG4gICAgICAgIGMuZ3Jhc3MgPSBNYXRoLm1heCgwLjMyLCBjLmdyYXNzIC0gc2ltWWVhcnMgKiAwLjA0KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hhcnJlZCBzbmFncyBuYXR1cmFsbHkgZGVjYXkgb25jZSBtYXR1cmUgZm9yZXN0IHRha2VzIG92ZXJcbiAgICAgIGlmIChjLmhhc1NuYWcgJiYgKGMucGluZSA+IDAuNzIgfHwgYy5vYWsgPiAwLjU1KSkge1xuICAgICAgICBjLmhhc1NuYWcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBOYXR1cmFsIGxhdGVyYWwgc2VlZCBkaXNwZXJzYWwgYmV0d2VlbiBhZGphY2VudCBjb2x1bW5zXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBDT0xVTU5fQ09VTlQ7IGkrKykge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jb2x1bW5zW2ldO1xuICAgICAgZm9yIChjb25zdCBzcElkIG9mIFNQRUNJRVNfT1JERVIpIHtcbiAgICAgICAgaWYgKHNyY1tzcElkXSA8IDAuNDUpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBzcGVjID0gU1BFQ0lFU1tzcElkXTtcbiAgICAgICAgY29uc3Qgc3ByZWFkUHJvYiA9IHNpbVllYXJzICogMC4xNCAqICh0aGlzLnNjZW5hcmlvID09PSAnc2Vjb25kYXJ5JyA/IDIuMSA6IDEuMCk7XG4gICAgICAgIGlmICh0aGlzLnJhbmQoKSA8IHNwcmVhZFByb2IpIHtcbiAgICAgICAgICBjb25zdCBkaXIgPSB0aGlzLnJhbmQoKSA8IDAuNSA/IC0xIDogMTtcbiAgICAgICAgICBjb25zdCBuaSA9IGkgKyBkaXI7XG4gICAgICAgICAgaWYgKG5pID49IDAgJiYgbmkgPCBDT0xVTU5fQ09VTlQpIHtcbiAgICAgICAgICAgIGNvbnN0IGRzdCA9IHRoaXMuY29sdW1uc1tuaV07XG4gICAgICAgICAgICBpZiAoZHN0LmJ1cm5UaW1lciA8PSAwICYmIGRzdFtzcElkXSA8IDAuMDUgJiYgZHN0LnNvaWxEZXB0aCA+PSBzcGVjLm1pblNvaWwpIHtcbiAgICAgICAgICAgICAgZHN0W3NwSWRdID0gMC4wODtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdGFnZSB0cmFuc2l0aW9uIGNoZWNrXG4gICAgY29uc3QgbmV3U3RhZ2UgPSB0aGlzLmNvbXB1dGVTdGFnZSgpO1xuICAgIGlmIChuZXdTdGFnZSAhPT0gdGhpcy5sYXN0U3RhZ2UpIHtcbiAgICAgIHRoaXMubGFzdFN0YWdlID0gbmV3U3RhZ2U7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YWdlQ2hhbmdlPy4obmV3U3RhZ2UpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIFllYXIgMTUwIGNvbXBsZXRpb25cbiAgICBpZiAodGhpcy55ZWFyID49IE1BWF9ZRUFSUyAmJiAhdGhpcy5jb21wbGV0ZWROb3RpZmllZCkge1xuICAgICAgdGhpcy5jb21wbGV0ZWROb3RpZmllZCA9IHRydWU7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNvbXBsZXRlPy4odGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZVN0YWdlKCk6IFN1Y2Nlc3Npb25TdGFnZSB7XG4gICAgY29uc3QgeyBhdmdTb2lsLCBjYW5vcHlDb3Zlciwgb2FrQ292ZXJhZ2UsIHBsYW50UHJlc2VuY2UsIGdyYXNzU2hydWJBdmcgfSA9IHRoaXMuY29tcHV0ZU1ldHJpY3MoKTtcbiAgICBpZiAob2FrQ292ZXJhZ2UgPj0gMC4zMiAmJiBjYW5vcHlDb3ZlciA+PSA2Mikge1xuICAgICAgcmV0dXJuICdDbGltYXggV29vZGxhbmQnO1xuICAgIH1cbiAgICBpZiAoY2Fub3B5Q292ZXIgPj0gMzIpIHtcbiAgICAgIHJldHVybiAnWW91bmcgV29vZGxhbmQnO1xuICAgIH1cbiAgICBpZiAoYXZnU29pbCA+PSAyMiAmJiBncmFzc1NocnViQXZnID49IDAuMTYpIHtcbiAgICAgIHJldHVybiAnTWVhZG93ICYgU2hydWJzJztcbiAgICB9XG4gICAgaWYgKHBsYW50UHJlc2VuY2UgPj0gMC4wOCAmJiAodGhpcy5zY2VuYXJpbyA9PT0gJ3ByaW1hcnknIHx8IHRoaXMueWVhciA+IDAuNSB8fCBjYW5vcHlDb3ZlciA+PSA2KSkge1xuICAgICAgcmV0dXJuICdQaW9uZWVyIFN0YWdlJztcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuc2NlbmFyaW8gPT09ICdzZWNvbmRhcnknID8gJ0NoYXJyZWQgUmVtbmFudCcgOiAnQmFyZSBCYXNhbHQnO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTWV0cmljcygpIHtcbiAgICBsZXQgc29pbFN1bSA9IDA7XG4gICAgbGV0IG51dFN1bSA9IDA7XG4gICAgbGV0IGNhbm9weVN1bSA9IDA7XG4gICAgbGV0IG9ha1N1bSA9IDA7XG4gICAgbGV0IHBsYW50Q291bnQgPSAwO1xuICAgIGNvbnN0IGd1aWxkVG90YWxzOiBSZWNvcmQ8U3BlY2llc0lkLCBudW1iZXI+ID0ge1xuICAgICAgbGljaGVuOiAwLFxuICAgICAgZ3Jhc3M6IDAsXG4gICAgICBzaHJ1YjogMCxcbiAgICAgIHBpbmU6IDAsXG4gICAgICBvYWs6IDAsXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbHVtbnMpIHtcbiAgICAgIHNvaWxTdW0gKz0gYy5zb2lsRGVwdGg7XG4gICAgICBudXRTdW0gKz0gYy5udXRyaWVudHM7XG4gICAgICBjb25zdCBjb2xDYW5vcHkgPSBNYXRoLm1pbihcbiAgICAgICAgMTAwLFxuICAgICAgICBjLmxpY2hlbiAqIDggKyBjLmdyYXNzICogMTYgKyBjLnNocnViICogMjggKyBjLnBpbmUgKiA1OCArIGMub2FrICogNzhcbiAgICAgICk7XG4gICAgICBjYW5vcHlTdW0gKz0gY29sQ2Fub3B5O1xuICAgICAgb2FrU3VtICs9IGMub2FrO1xuICAgICAgZm9yIChjb25zdCBzcCBvZiBTUEVDSUVTX09SREVSKSB7XG4gICAgICAgIGd1aWxkVG90YWxzW3NwXSArPSBjW3NwXTtcbiAgICAgICAgaWYgKGNbc3BdID4gMC4wOCkgcGxhbnRDb3VudCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGF2Z1NvaWwgPSBzb2lsU3VtIC8gQ09MVU1OX0NPVU5UO1xuICAgIGNvbnN0IGF2Z051dHJpZW50cyA9IG51dFN1bSAvIENPTFVNTl9DT1VOVDtcbiAgICBjb25zdCBjYW5vcHlDb3ZlciA9IE1hdGgubWluKDEwMCwgY2Fub3B5U3VtIC8gQ09MVU1OX0NPVU5UKTtcbiAgICBjb25zdCBvYWtDb3ZlcmFnZSA9IG9ha1N1bSAvIENPTFVNTl9DT1VOVDtcblxuICAgIC8vIEJpb2RpdmVyc2l0eSBjb21iaW5lcyBzcGVjaWVzIHJpY2huZXNzIChob3cgbWFueSBndWlsZHMgZXN0YWJsaXNoZWQpICYgZXZlbm5lc3NcbiAgICBsZXQgYWN0aXZlR3VpbGRzID0gMDtcbiAgICBsZXQgdG90YWxCaW8gPSAwO1xuICAgIGZvciAoY29uc3Qgc3Agb2YgU1BFQ0lFU19PUkRFUikge1xuICAgICAgY29uc3QgYXZnID0gZ3VpbGRUb3RhbHNbc3BdIC8gQ09MVU1OX0NPVU5UO1xuICAgICAgaWYgKGF2ZyA+IDAuMDQpIGFjdGl2ZUd1aWxkcysrO1xuICAgICAgdG90YWxCaW8gKz0gTWF0aC5taW4oMSwgYXZnICogMi4yKSAqIDE2O1xuICAgIH1cbiAgICBjb25zdCBiaW9kaXZlcnNpdHkgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoYWN0aXZlR3VpbGRzICogNCArIHRvdGFsQmlvKSk7XG4gICAgY29uc3QgcGxhbnRQcmVzZW5jZSA9IHBsYW50Q291bnQgLyAoQ09MVU1OX0NPVU5UICogMik7XG4gICAgY29uc3QgZ3Jhc3NTaHJ1YkF2ZyA9IChndWlsZFRvdGFscy5ncmFzcyArIGd1aWxkVG90YWxzLnNocnViKSAvIENPTFVNTl9DT1VOVDtcblxuICAgIHJldHVybiB7XG4gICAgICBhdmdTb2lsLFxuICAgICAgYXZnTnV0cmllbnRzLFxuICAgICAgY2Fub3B5Q292ZXIsXG4gICAgICBiaW9kaXZlcnNpdHksXG4gICAgICBvYWtDb3ZlcmFnZSxcbiAgICAgIHBsYW50Q291bnQsXG4gICAgICBwbGFudFByZXNlbmNlLFxuICAgICAgZ3Jhc3NTaHJ1YkF2ZyxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEVjb2xvZ3lTbmFwc2hvdCB7XG4gICAgY29uc3QgbSA9IHRoaXMuY29tcHV0ZU1ldHJpY3MoKTtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuY29tcHV0ZVN0YWdlKCk7XG4gICAgY29uc3Qgc2NvcmUgPSBNYXRoLnJvdW5kKG0uYXZnU29pbCAqIDMgKyBtLmNhbm9weUNvdmVyICogNCArIG0uYmlvZGl2ZXJzaXR5ICogNSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY2VuYXJpbzogdGhpcy5zY2VuYXJpbyxcbiAgICAgIHllYXI6IE1hdGguZmxvb3IodGhpcy55ZWFyKSxcbiAgICAgIG1heFllYXJzOiBNQVhfWUVBUlMsXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIHNlbGVjdGVkU3BlY2llczogdGhpcy5zZWxlY3RlZFNwZWNpZXMsXG4gICAgICBhdmdTb2lsOiBNYXRoLnJvdW5kKG0uYXZnU29pbCksXG4gICAgICBhdmdOdXRyaWVudHM6IE1hdGgucm91bmQobS5hdmdOdXRyaWVudHMpLFxuICAgICAgY2Fub3B5Q292ZXI6IE1hdGgucm91bmQobS5jYW5vcHlDb3ZlciksXG4gICAgICBiaW9kaXZlcnNpdHk6IG0uYmlvZGl2ZXJzaXR5LFxuICAgICAgc3RhZ2UsXG4gICAgICB3ZWF0aGVyOiB0aGlzLndlYXRoZXIsXG4gICAgICBhY3RpdmVFdmVudDogdGhpcy5hY3RpdmVFdmVudCxcbiAgICAgIHBsYW50Q291bnQ6IG0ucGxhbnRDb3VudCxcbiAgICAgIGZhdW5hQ291bnQ6IHRoaXMuZmF1bmFDb3VudCxcbiAgICAgIHNjb3JlLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBwbGF5ZXI6IHsgeDogMC41LCB5OiAwLjUgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU1BFQ0lFUywgU1BFQ0lFU19PUkRFUiB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7IEVjb2xvZ3lTbmFwc2hvdCwgU2NlbmFyaW9JZCwgU3BlY2llc0lkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlBY3Rpb25zIHtcbiAgb25TdGFydFNjZW5hcmlvOiAoc2NlbmFyaW86IFNjZW5hcmlvSWQpID0+IHZvaWQ7XG4gIG9uU2VsZWN0U3BlY2llczogKHNwZWNpZXM6IFNwZWNpZXNJZCkgPT4gdm9pZDtcbiAgb25TZXRTcGVlZDogKHNwZWVkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25PcGVuU2NlbmFyaW9zOiAoKSA9PiB2b2lkO1xuICBvbkNvbnRpbnVlT2JzZXJ2aW5nOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBzZWxlY3RlZFRpdGxlU2NlbmFyaW86IFNjZW5hcmlvSWQgPSAncHJpbWFyeSc7XG4gIHByaXZhdGUgYWN0aW9uczogVUlBY3Rpb25zO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykhO1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuXG4gIHByaXZhdGUgZWxZZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyJykhO1xuICBwcml2YXRlIGVsU29pbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc29pbCcpITtcbiAgcHJpdmF0ZSBlbENhbm9weSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2Fub3B5JykhO1xuICBwcml2YXRlIGVsQmlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iaW8nKSE7XG4gIHByaXZhdGUgYmFyU29pbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItc29pbCcpITtcbiAgcHJpdmF0ZSBiYXJDYW5vcHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWNhbm9weScpITtcbiAgcHJpdmF0ZSBlbFN0YWdlVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhZ2UtdGV4dCcpITtcbiAgcHJpdmF0ZSBlbFN0YWdlRG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdGFnZS1kb3QnKSE7XG4gIHByaXZhdGUgZWxUb29sdGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWNpZXMtdG9vbHRpcCcpITtcbiAgcHJpdmF0ZSBlbEV2ZW50QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBlbEV2ZW50VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1iYW5uZXItdGV4dCcpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuXG4gIHByaXZhdGUgc3BlY2llc0J0bnM6IE1hcDxTcGVjaWVzSWQsIEhUTUxCdXR0b25FbGVtZW50PiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBzcGVlZEJ0bnM6IE1hcDxudW1iZXIsIEhUTUxCdXR0b25FbGVtZW50PiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBpc1RvdWNoID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoYWN0aW9uczogVUlBY3Rpb25zKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcbiAgICB0aGlzLmlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgLy8gU2NlbmFyaW8gc2VsZWN0b3IgY2FyZHMgb24gdGl0bGUgc2NyZWVuXG4gICAgY29uc3QgY2FyZFByaW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1wcmltYXJ5JykhO1xuICAgIGNvbnN0IGNhcmRTZWNvbmRhcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1zZWNvbmRhcnknKSE7XG4gICAgY29uc3Qgc2VsZWN0Q2FyZCA9IChpZDogU2NlbmFyaW9JZCkgPT4ge1xuICAgICAgdGhpcy5zZWxlY3RlZFRpdGxlU2NlbmFyaW8gPSBpZDtcbiAgICAgIGNhcmRQcmltYXJ5LmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgaWQgPT09ICdwcmltYXJ5Jyk7XG4gICAgICBjYXJkU2Vjb25kYXJ5LmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgaWQgPT09ICdzZWNvbmRhcnknKTtcbiAgICB9O1xuICAgIGNhcmRQcmltYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2VsZWN0Q2FyZCgncHJpbWFyeScpKTtcbiAgICBjYXJkU2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2VsZWN0Q2FyZCgnc2Vjb25kYXJ5JykpO1xuXG4gICAgLy8gU3RhcnQgQ1RBXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0U2NlbmFyaW8odGhpcy5zZWxlY3RlZFRpdGxlU2NlbmFyaW8pO1xuICAgIH0pO1xuXG4gICAgLy8gU3dpdGNoIHNjZW5hcmlvcyBidXR0b25cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNjZW5hcmlvLXN3aXRjaCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbk9wZW5TY2VuYXJpb3MoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmFjdGlvbnMub25Ub2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICAgIH0pO1xuXG4gICAgLy8gU3BlZWQgYnV0dG9uc1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1zcGVlZF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHNwID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnNwZWVkKTtcbiAgICAgIHRoaXMuc3BlZWRCdG5zLnNldChzcCwgYnRuKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uU2V0U3BlZWQoc3ApO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBTcGVjaWVzIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtc3BlY2llc10nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHNwID0gYnRuLmRhdGFzZXQuc3BlY2llcyBhcyBTcGVjaWVzSWQ7XG4gICAgICB0aGlzLnNwZWNpZXNCdG5zLnNldChzcCwgYnRuKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uU2VsZWN0U3BlY2llcyhzcCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFN1bW1hcnkgbW9kYWwgYnV0dG9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dDogU2NlbmFyaW9JZCA9IHRoaXMuc2VsZWN0ZWRUaXRsZVNjZW5hcmlvID09PSAncHJpbWFyeScgPyAnc2Vjb25kYXJ5JyA6ICdwcmltYXJ5JztcbiAgICAgIHRoaXMuc2VsZWN0ZWRUaXRsZVNjZW5hcmlvID0gbmV4dDtcbiAgICAgIHNlbGVjdENhcmQobmV4dCk7XG4gICAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0U2NlbmFyaW8obmV4dCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbnRpbnVlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmFjdGlvbnMub25Db250aW51ZU9ic2VydmluZygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsRXZlbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICB9XG5cbiAgcHVibGljIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dTdW1tYXJ5KHNuYXA6IEVjb2xvZ3lTbmFwc2hvdCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tc29pbCcpIS50ZXh0Q29udGVudCA9IGAke3NuYXAuYXZnU29pbH0lYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWNhbm9weScpIS50ZXh0Q29udGVudCA9IGAke3NuYXAuY2Fub3B5Q292ZXJ9JWA7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1iaW8nKSEudGV4dENvbnRlbnQgPSBgJHtzbmFwLmJpb2RpdmVyc2l0eX0lYDtcblxuICAgIGNvbnN0IHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgICBjb25zdCBub3RlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1ub3RlJykhO1xuICAgIGNvbnN0IHJlcGxheUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykhO1xuXG4gICAgaWYgKHNuYXAuc3RhZ2UgPT09ICdDbGltYXggV29vZGxhbmQnKSB7XG4gICAgICB0aXRsZUVsLnRleHRDb250ZW50ID0gJ0NsaW1heCBXb29kbGFuZCBBY2hpZXZlZCEnO1xuICAgICAgbm90ZUVsLnRleHRDb250ZW50ID1cbiAgICAgICAgc25hcC5zY2VuYXJpbyA9PT0gJ3ByaW1hcnknXG4gICAgICAgICAgPyAnRnJvbSBzdGVyaWxlIGJsYWNrIGxhdmEgcm9jayB0byBhIHRvd2VyaW5nIG11bHRpLWxheWVyZWQgb2FrIHdvb2RsYW5kISBQaW9uZWVyIGxpY2hlbnMgd2VhdGhlcmVkIGJhc2FsdCBpbnRvIGRlZXAgc29pbCwgcGF2aW5nIHRoZSB3YXkgZm9yIGdyYXNzZXMsIHNocnVicywgcGluZXMsIG9ha3MsIGFuZCByZXR1cm5pbmcgd2lsZGxpZmUuJ1xuICAgICAgICAgIDogJ1dpdGggaW50YWN0IGFzaC1lbnJpY2hlZCBzb2lsIGxlZnQgYWZ0ZXIgdGhlIHdpbGRmaXJlLCBzZWNvbmRhcnkgc3VjY2Vzc2lvbiByZWJvdW5kZWQgZHJhbWF0aWNhbGx5IGZhc3RlciBpbnRvIGEgdGhyaXZpbmcgY2xpbWF4IHdvb2RsYW5kLic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRpdGxlRWwudGV4dENvbnRlbnQgPSBgWWVhciAxNTA6ICR7c25hcC5zdGFnZX1gO1xuICAgICAgbm90ZUVsLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1lvdXIgaXNsYW5kIGVjb3N5c3RlbSBldm9sdmVkIGFjcm9zcyAxNTAgeWVhcnMhIFRyeSBkaXNwZXJzaW5nIHBpb25lZXIgbGljaGVucyBlYXJseSBhbmQgaW50cm9kdWNpbmcgc2hhZGUtdG9sZXJhbnQgQ2xpbWF4IE9ha3Mgb25jZSBzb2lsIGV4Y2VlZHMgNjUlIHRvIHJlYWNoIGEgZnVsbCBDbGltYXggV29vZGxhbmQuJztcbiAgICB9XG5cbiAgICByZXBsYXlCdG4udGV4dENvbnRlbnQgPVxuICAgICAgc25hcC5zY2VuYXJpbyA9PT0gJ3ByaW1hcnknID8gJ1BsYXkgU2Vjb25kYXJ5IFN1Y2Nlc3Npb24nIDogJ1BsYXkgUHJpbWFyeSBTdWNjZXNzaW9uJztcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoc25hcDogRWNvbG9neVNuYXBzaG90LCBtYXhTb2lsT25Jc2xhbmQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxZZWFyLnRleHRDb250ZW50ID0gYCR7c25hcC55ZWFyfSAvICR7c25hcC5tYXhZZWFyc31gO1xuICAgIHRoaXMuZWxTb2lsLnRleHRDb250ZW50ID0gYCR7c25hcC5hdmdTb2lsfSVgO1xuICAgIHRoaXMuZWxDYW5vcHkudGV4dENvbnRlbnQgPSBgJHtzbmFwLmNhbm9weUNvdmVyfSVgO1xuICAgIHRoaXMuZWxCaW8udGV4dENvbnRlbnQgPSBgJHtzbmFwLmJpb2RpdmVyc2l0eX0lYDtcbiAgICB0aGlzLmJhclNvaWwuc3R5bGUud2lkdGggPSBgJHtzbmFwLmF2Z1NvaWx9JWA7XG4gICAgdGhpcy5iYXJDYW5vcHkuc3R5bGUud2lkdGggPSBgJHtzbmFwLmNhbm9weUNvdmVyfSVgO1xuICAgIHRoaXMuZWxTdGFnZVRleHQudGV4dENvbnRlbnQgPSBzbmFwLnN0YWdlO1xuXG4gICAgY29uc3Qgc3RhZ2VDb2xvcnM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gICAgICAnQmFyZSBCYXNhbHQnOiAnIzdlODg4ZScsXG4gICAgICAnQ2hhcnJlZCBSZW1uYW50JzogJyNkNDg0NGEnLFxuICAgICAgJ1Bpb25lZXIgU3RhZ2UnOiAnIzhiYzQ2ZicsXG4gICAgICAnTWVhZG93ICYgU2hydWJzJzogJyNkOWM1NWInLFxuICAgICAgJ1lvdW5nIFdvb2RsYW5kJzogJyM1ZWE4NjInLFxuICAgICAgJ0NsaW1heCBXb29kbGFuZCc6ICcjZTZiODRjJyxcbiAgICB9O1xuICAgIHRoaXMuZWxTdGFnZURvdC5zdHlsZS5iYWNrZ3JvdW5kID0gc3RhZ2VDb2xvcnNbc25hcC5zdGFnZV0gfHwgJyM2ZGI4NmEnO1xuXG4gICAgLy8gU3BlZWQgYnV0dG9ucyBhY3RpdmUgc3RhdGVcbiAgICB0aGlzLnNwZWVkQnRucy5mb3JFYWNoKChidG4sIHNwKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zcGVlZCA9PT0gc3ApO1xuICAgIH0pO1xuXG4gICAgLy8gU3BlY2llcyBidXR0b25zIHNlbGVjdGlvbiAmIHNvaWwgbG9jayBzdGF0ZVxuICAgIGZvciAoY29uc3Qgc3Agb2YgU1BFQ0lFU19PUkRFUikge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5zcGVjaWVzQnRucy5nZXQoc3ApO1xuICAgICAgaWYgKCFidG4pIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3BlYyA9IFNQRUNJRVNbc3BdO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgc25hcC5zZWxlY3RlZFNwZWNpZXMgPT09IHNwKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdsb2NrZWQnLCBtYXhTb2lsT25Jc2xhbmQgKyAwLjUgPCBzcGVjLm1pblNvaWwpO1xuICAgIH1cblxuICAgIC8vIFNwZWNpZXMgdG9vbHRpcCBjb3B5XG4gICAgY29uc3QgYWN0aXZlU3BlYyA9IFNQRUNJRVNbc25hcC5zZWxlY3RlZFNwZWNpZXNdO1xuICAgIGNvbnN0IHJlYWR5ID0gbWF4U29pbE9uSXNsYW5kICsgMC41ID49IGFjdGl2ZVNwZWMubWluU29pbDtcbiAgICBjb25zdCBhY3Rpb25WZXJiID0gdGhpcy5pc1RvdWNoID8gJ1RhcCBvciBkcmFnJyA6ICdDbGljayBvciBkcmFnJztcbiAgICBjb25zdCBzdGF0dXNIdG1sID0gcmVhZHlcbiAgICAgID8gYDxzcGFuIGNsYXNzPVwicmVxLW9rXCI+UmVhZHk8L3NwYW4+YFxuICAgICAgOiBgPHNwYW4gY2xhc3M9XCJyZXEtd2FyblwiPk5lZWRzICR7YWN0aXZlU3BlYy5taW5Tb2lsfSUgc29pbCAobWF4IG5vdzogJHtNYXRoLnJvdW5kKG1heFNvaWxPbklzbGFuZCl9JSk8L3NwYW4+YDtcbiAgICB0aGlzLmVsVG9vbHRpcC5pbm5lckhUTUwgPSBgPHN0cm9uZz4ke2FjdGl2ZVNwZWMubmFtZX08L3N0cm9uZz4gKCR7c3RhdHVzSHRtbH0pIFx1MjAxNCAke2FjdGl2ZVNwZWMudG9vbHRpcH0gPGVtPiR7YWN0aW9uVmVyYn0gb24gdGhlIGlzbGFuZCB0byBkaXNwZXJzZS48L2VtPmA7XG5cbiAgICAvLyBFdmVudCBiYW5uZXJcbiAgICBpZiAoc25hcC5hY3RpdmVFdmVudCkge1xuICAgICAgdGhpcy5lbEV2ZW50VGV4dC50ZXh0Q29udGVudCA9IHNuYXAuYWN0aXZlRXZlbnQ7XG4gICAgICB0aGlzLmVsRXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgY29uc3QgaXNEYW5nZXIgPVxuICAgICAgICBzbmFwLmFjdGl2ZUV2ZW50LmluY2x1ZGVzKCdGaXJlJykgfHxcbiAgICAgICAgc25hcC5hY3RpdmVFdmVudC5pbmNsdWRlcygnQmVldGxlJykgfHxcbiAgICAgICAgc25hcC5hY3RpdmVFdmVudC5pbmNsdWRlcygnQXNoJyk7XG4gICAgICB0aGlzLmVsRXZlbnRCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnZGFuZ2VyJywgaXNEYW5nZXIpO1xuICAgICAgdGhpcy5lbEV2ZW50QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ3dlYXRoZXInLCAhaXNEYW5nZXIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsRXZlbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FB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
