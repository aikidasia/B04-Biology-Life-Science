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

  // ../tmp/pf-build-phaser-shim-S3BUCc/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-S3BUCc/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GardenScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/bgm_cozy_garden.mp3",
    bubble_pop: "assets/audio/bubble_pop.wav",
    microbe_grow: "assets/audio/microbe_grow.wav",
    shield_pulse: "assets/audio/shield_pulse.wav",
    antibiotic_warn: "assets/audio/antibiotic_warn.wav",
    bloom_fanfare: "assets/audio/bloom_fanfare.wav",
    pathogen_zap: "assets/audio/pathogen_zap.wav",
    spore_rest: "assets/audio/spore_rest.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var GardenAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "microbial_gut_garden_mute",
        defaultSfxMinGapMs: 45
      });
    }
    async initAndUnlock() {
      try {
        await this.mgr.unlock();
        if (!this.loaded) {
          this.loaded = true;
          await this.mgr.load(AUDIO_TRACKS);
        }
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      } catch {
      }
    }
    play(key, opts) {
      if (!this.loaded) return;
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.65,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.06
      });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/types.ts
  var GRID_COLS = 7;
  var GRID_ROWS = 5;
  var SPECIES_DATA = {
    bifido: {
      id: "bifido",
      name: "Bifido Round",
      shortName: "Bifido",
      textureKey: "microbe_bifido",
      preferredFiber: "inulin",
      color: 6280124,
      hex: "#5fd3bc",
      role: "B-Vitamins & Acetate"
    },
    lacto: {
      id: "lacto",
      name: "Lacto Rod",
      shortName: "Lacto",
      textureKey: "microbe_lacto",
      preferredFiber: "pectin",
      color: 16234824,
      hex: "#f7b948",
      role: "Immune Shield Trainer"
    },
    butyro: {
      id: "butyro",
      name: "Butyro Bloom",
      shortName: "Butyro",
      textureKey: "microbe_butyro",
      preferredFiber: "starch",
      color: 11634152,
      hex: "#b185e8",
      role: "Butyrate SCFA & Healing"
    },
    akkermansia: {
      id: "akkermansia",
      name: "Akkermansia Jewel",
      shortName: "Jewel",
      textureKey: "microbe_akkermansia",
      preferredFiber: "any",
      color: 15100574,
      hex: "#e66a9e",
      role: "Rare Mucus & Biofilm"
    },
    pathogen: {
      id: "pathogen",
      name: "Saccharo Spiker",
      shortName: "Spiker",
      textureKey: "microbe_pathogen",
      preferredFiber: null,
      color: 9383254,
      hex: "#8f2d56",
      role: "Opportunistic Pathogen"
    }
  };
  var FIBER_DATA = {
    inulin: {
      id: "inulin",
      name: "Inulin",
      shortName: "Inulin",
      frameIndex: 0,
      targetSpecies: "bifido",
      color: 5689272,
      hex: "#56cfb8",
      cost: 12,
      hint: "Feeds Bifido (Vitamins)"
    },
    pectin: {
      id: "pectin",
      name: "Pectin",
      shortName: "Pectin",
      frameIndex: 1,
      targetSpecies: "lacto",
      color: 16026715,
      hex: "#f48c5b",
      cost: 12,
      hint: "Feeds Lacto (Shield)"
    },
    starch: {
      id: "starch",
      name: "Starch",
      shortName: "Starch",
      frameIndex: 2,
      targetSpecies: "butyro",
      color: 15911244,
      hex: "#f2c94c",
      cost: 12,
      hint: "Feeds Butyro (SCFA)"
    }
  };
  var EVENT_LABELS = {
    calm: {
      title: "Cozy Mutualism",
      subtitle: "Feed diverse fibers to grow",
      color: "#4caf8c"
    },
    festival: {
      title: "Fiber Festival!",
      subtitle: "Half-cost fibers & 2x SCFA",
      color: "#3bb59b"
    },
    pollen: {
      title: "Pollen Flurry",
      subtitle: "Golden motes nourish colonies",
      color: "#e6a82e"
    },
    traveler: {
      title: "Traveler Microbe!",
      subtitle: "Rare Akkermansia visits!",
      color: "#d9538f"
    },
    sugar_wave: {
      title: "Sugary Diet Wave!",
      subtitle: "Shield zaps incoming pathogens",
      color: "#c9436d"
    },
    antibiotic: {
      title: "Antibiotic Wave!",
      subtitle: "Deploy Biofilm! Spores rebound",
      color: "#d97b29"
    }
  };

  // src/ecosystem.ts
  var EVENT_SEQUENCE = [
    "calm",
    "festival",
    "sugar_wave",
    "pollen",
    "traveler",
    "antibiotic",
    "festival",
    "sugar_wave",
    "pollen",
    "antibiotic"
  ];
  var EcosystemSim = class {
    screen = "title";
    cells = [];
    score = 0;
    bestScore = 0;
    vitality = 100;
    diversity = 45;
    shield = 35;
    energy = 70;
    vitamins = 30;
    scfaTotal = 0;
    bloomProgress = 0;
    bloomTier = 0;
    event = "calm";
    eventPhase = "active";
    eventTimer = 14;
    eventIndex = 0;
    eventTickAcc = 0;
    antibioticApplied = false;
    biofilmCooldown = 0;
    selectedFiber = "inulin";
    cursorCol = Math.floor(GRID_COLS / 2);
    cursorRow = Math.floor(GRID_ROWS / 2);
    elapsed = 0;
    rngState = 133742;
    pendingFeedback = [];
    constructor() {
      this.reset("title");
    }
    rand() {
      this.rngState = this.rngState + 1831565813 | 0;
      let t = Math.imul(this.rngState ^ this.rngState >>> 15, 1 | this.rngState);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    reset(targetScreen = "playing") {
      this.screen = targetScreen;
      this.score = 0;
      this.vitality = 100;
      this.shield = 35;
      this.energy = 72;
      this.vitamins = 30;
      this.scfaTotal = 0;
      this.bloomProgress = 0;
      this.bloomTier = 0;
      this.event = "calm";
      this.eventPhase = "active";
      this.eventTimer = 14;
      this.eventIndex = 0;
      this.eventTickAcc = 0;
      this.antibioticApplied = false;
      this.biofilmCooldown = 0;
      this.selectedFiber = "inulin";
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
            age: 0
          });
        }
      }
      this.plantColony(1, 2, "bifido", 1);
      this.plantColony(3, 1, "lacto", 1);
      this.plantColony(5, 2, "butyro", 1);
      this.recomputeDiversity();
    }
    getCell(col, row) {
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      return this.cells[row * GRID_COLS + col];
    }
    getNeighbors(col, row) {
      const out = [];
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1]
      ];
      for (const [dc, dr] of dirs) {
        const n = this.getCell(col + dc, row + dr);
        if (n) out.push(n);
      }
      return out;
    }
    plantColony(col, row, species, level = 1) {
      const cell = this.getCell(col, row);
      if (!cell) return;
      cell.species = species;
      cell.level = level;
      cell.health = species === "pathogen" ? 75 : 85;
      cell.fedTimer = species === "pathogen" ? 0 : 8;
      cell.biofilm = 0;
      cell.isSpore = false;
      cell.sporeSpecies = null;
      cell.sporeTimer = 0;
      cell.age = 0;
    }
    getFiberCost(fiber) {
      const base = FIBER_DATA[fiber].cost;
      return this.event === "festival" ? Math.floor(base * 0.5) : base;
    }
    drainFeedback() {
      if (this.pendingFeedback.length === 0) return [];
      const copy = this.pendingFeedback.slice();
      this.pendingFeedback.length = 0;
      return copy;
    }
    emit(fb) {
      this.pendingFeedback.push(fb);
    }
    feedTile(col, row, fiber = this.selectedFiber) {
      if (this.screen !== "playing") return false;
      const cell = this.getCell(col, row);
      if (!cell) return false;
      const cost = this.getFiberCost(fiber);
      if (this.energy < cost) {
        this.emit({ type: "hint", col, row, text: "Wait for Energy!", color: "#f48c5b" });
        return false;
      }
      const fiberInfo = FIBER_DATA[fiber];
      this.energy = Math.max(0, this.energy - cost);
      this.cursorCol = col;
      this.cursorRow = row;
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
        this.emit({ type: "spore_wake", col, row, text: "Spore Rebound!", color: "#f7c948" });
        this.recomputeDiversity();
        return true;
      }
      if (!cell.species) {
        let spawnSpecies = fiberInfo.targetSpecies;
        if (this.diversity >= 75 && this.rand() < 0.16) {
          spawnSpecies = "akkermansia";
        }
        this.plantColony(col, row, spawnSpecies, 1);
        this.score += spawnSpecies === "akkermansia" ? 60 : 25;
        this.scfaTotal += 4;
        this.vitamins = Math.min(100, this.vitamins + 6);
        this.emit({
          type: "grow",
          col,
          row,
          text: `+${SPECIES_DATA[spawnSpecies].shortName}!`,
          color: SPECIES_DATA[spawnSpecies].hex
        });
        this.splashNeighbors(col, row);
        this.recomputeDiversity();
        return true;
      }
      if (cell.species === "pathogen") {
        const healthyNeighbors = this.getNeighbors(col, row).filter(
          (n) => n.species && n.species !== "pathogen" && !n.isSpore
        );
        const dmg = 34 + healthyNeighbors.length * 28;
        cell.health -= dmg;
        if (cell.health <= 0) {
          this.plantColony(col, row, fiberInfo.targetSpecies, 1);
          this.score += 65;
          this.shield = Math.min(100, this.shield + 8);
          this.emit({
            type: "crowd_out",
            col,
            row,
            text: "Crowded Out!",
            color: "#5fd3bc"
          });
        } else {
          this.emit({
            type: "feed",
            col,
            row,
            text: healthyNeighbors.length > 0 ? "Weakened!" : "Grow neighbors!",
            color: "#e66a9e"
          });
        }
        this.recomputeDiversity();
        return true;
      }
      const spInfo = SPECIES_DATA[cell.species];
      const isMatch = spInfo.preferredFiber === fiber || spInfo.preferredFiber === "any";
      cell.health = Math.min(100, cell.health + (isMatch ? 35 : 18));
      cell.fedTimer = Math.min(18, cell.fedTimer + (isMatch ? 12 : 6));
      if (isMatch && cell.level < 3) {
        cell.level += 1;
        this.score += 45 * cell.level;
        this.scfaTotal += 8 * cell.level;
        this.vitamins = Math.min(100, this.vitamins + 12);
        if (cell.species === "lacto" || cell.species === "akkermansia") {
          this.shield = Math.min(100, this.shield + 10);
        }
        this.emit({
          type: "grow",
          col,
          row,
          text: `Lv.${cell.level} +SCFA!`,
          color: spInfo.hex
        });
      } else {
        const scfaGain = isMatch ? 10 : 4;
        this.score += isMatch ? 30 : 12;
        this.scfaTotal += scfaGain;
        this.vitamins = Math.min(100, this.vitamins + (isMatch ? 10 : 4));
        if (cell.species === "lacto") {
          this.shield = Math.min(100, this.shield + 7);
        } else if (cell.species === "akkermansia") {
          cell.biofilm = Math.min(100, cell.biofilm + 35);
        }
        this.emit({
          type: "feed",
          col,
          row,
          text: isMatch ? `+${scfaGain} SCFA` : "+Nourished",
          color: spInfo.hex
        });
      }
      this.splashNeighbors(col, row);
      this.recomputeDiversity();
      return true;
    }
    splashNeighbors(col, row) {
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
            this.emit({ type: "spore_wake", col: n.col, row: n.row, text: "Rebound!", color: "#f7c948" });
          }
        } else if (n.species && n.species !== "pathogen") {
          n.health = Math.min(100, n.health + 8);
        }
      }
    }
    triggerBiofilm() {
      if (this.screen !== "playing") return false;
      if (this.biofilmCooldown > 0 || this.energy < 20) {
        this.emit({
          type: "hint",
          col: Math.floor(GRID_COLS / 2),
          row: Math.floor(GRID_ROWS / 2),
          text: this.biofilmCooldown > 0 ? "Biofilm Recharging" : "Need 20 Energy",
          color: "#5fd3bc"
        });
        return false;
      }
      this.energy -= 20;
      this.biofilmCooldown = 12;
      let protectedCount = 0;
      for (const cell of this.cells) {
        if (cell.species && cell.species !== "pathogen") {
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
        type: "biofilm",
        col: Math.floor(GRID_COLS / 2),
        row: Math.floor(GRID_ROWS / 2),
        text: "Biofilm Deployed!",
        color: "#5fd3bc"
      });
      return true;
    }
    triggerVitaminPulse() {
      if (this.screen !== "playing") return false;
      if (this.vitamins < 50) {
        this.emit({
          type: "hint",
          col: Math.floor(GRID_COLS / 2),
          row: Math.floor(GRID_ROWS / 2),
          text: "Need 50% Vitamins",
          color: "#f7c948"
        });
        return false;
      }
      this.vitamins = Math.max(0, this.vitamins - 50);
      let cleared = 0;
      for (const cell of this.cells) {
        if (cell.species === "pathogen") {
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
        type: "vitamin_pulse",
        col: Math.floor(GRID_COLS / 2),
        row: Math.floor(GRID_ROWS / 2),
        text: cleared > 0 ? `Vitamin Pulse! -${cleared} Pathogens` : "Vitamin Boost Pulse!",
        color: "#f7c948"
      });
      this.recomputeDiversity();
      this.checkGardenBloom();
      return true;
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.25);
      this.elapsed += clamped;
      if (this.screen !== "playing") {
        for (const cell of this.cells) {
          if (cell.species || cell.isSpore) cell.age += clamped;
        }
        return;
      }
      if (this.biofilmCooldown > 0) {
        this.biofilmCooldown = Math.max(0, this.biofilmCooldown - clamped);
      }
      let bifidoPower = 0;
      let lactoPower = 0;
      let butyroPower = 0;
      let akkPower = 0;
      let pathogenCount = 0;
      let beneficialCount = 0;
      for (const cell of this.cells) {
        if (cell.isSpore && cell.sporeSpecies) {
          cell.age += clamped;
          const goodNeighbors = this.getNeighbors(cell.col, cell.row).filter(
            (n) => n.species && n.species !== "pathogen" && !n.isSpore
          ).length;
          cell.sporeTimer -= clamped * (1 + goodNeighbors * 0.65);
          if (cell.sporeTimer <= 0) {
            cell.species = cell.sporeSpecies;
            cell.isSpore = false;
            cell.sporeSpecies = null;
            cell.health = 78;
            cell.fedTimer = 6;
            this.score += 20;
            this.emit({ type: "spore_wake", col: cell.col, row: cell.row, text: "Spore Rebound!", color: "#f7c948" });
          }
          continue;
        }
        if (!cell.species) continue;
        cell.age += clamped;
        if (cell.species === "pathogen") {
          pathogenCount++;
          const goodNeighbors = this.getNeighbors(cell.col, cell.row).filter(
            (n) => n.species && n.species !== "pathogen" && !n.isSpore
          ).length;
          if (goodNeighbors >= 3) {
            cell.health -= clamped * 9;
            if (cell.health <= 0) {
              cell.species = null;
              cell.level = 0;
              this.score += 45;
              this.emit({ type: "crowd_out", col: cell.col, row: cell.row, text: "Crowded Out!", color: "#5fd3bc" });
            }
          }
          continue;
        }
        beneficialCount++;
        if (cell.fedTimer > 0) cell.fedTimer = Math.max(0, cell.fedTimer - clamped);
        if (cell.biofilm > 0) cell.biofilm = Math.max(0, cell.biofilm - clamped * 4.5);
        const power = cell.level * (cell.fedTimer > 0 ? 1.35 : 0.75);
        if (cell.species === "bifido") bifidoPower += power;
        else if (cell.species === "lacto") lactoPower += power;
        else if (cell.species === "butyro") butyroPower += power;
        else if (cell.species === "akkermansia") akkPower += power;
        if (cell.fedTimer > 0 && cell.health < 100) {
          cell.health = Math.min(100, cell.health + clamped * 3.5);
        }
      }
      const festivalMult = this.event === "festival" ? 2 : 1;
      const scfaRate = (0.45 + butyroPower * 0.42 + bifidoPower * 0.25 + akkPower * 0.35) * festivalMult;
      this.scfaTotal += scfaRate * clamped;
      this.energy = Math.min(100, this.energy + (4.2 + scfaRate * 1.15) * clamped);
      const vitRate = (bifidoPower * 0.7 + akkPower * 0.9 + butyroPower * 0.25) * festivalMult;
      this.vitamins = Math.min(100, this.vitamins + vitRate * clamped);
      const shieldTarget = Math.min(
        100,
        15 + lactoPower * 8.5 + akkPower * 9 + this.diversity * 0.45 - pathogenCount * 7
      );
      const shieldLerp = shieldTarget > this.shield ? 0.22 : 0.14;
      this.shield = Math.max(0, Math.min(100, this.shield + (shieldTarget - this.shield) * clamped * shieldLerp));
      if (pathogenCount > 0) {
        const drain = pathogenCount * (this.shield >= 60 ? 0.55 : 1.45);
        this.vitality = Math.max(0, this.vitality - drain * clamped);
      } else if (beneficialCount > 0) {
        const heal = 1.2 + butyroPower * 0.45;
        this.vitality = Math.min(100, this.vitality + heal * clamped);
      }
      this.recomputeDiversity();
      if (this.diversity >= 65 && pathogenCount <= 1) {
        const bloomRate = (this.diversity - 55) * 0.14 + (this.shield >= 60 ? 2.6 : 0.8);
        this.bloomProgress = Math.min(100, this.bloomProgress + bloomRate * clamped);
        this.score += this.diversity * 0.12 * clamped;
      }
      this.checkGardenBloom();
      this.updateEcosystemEvents(clamped);
      if (this.score > this.bestScore) {
        this.bestScore = Math.floor(this.score);
      }
      if (this.vitality <= 0 || beneficialCount === 0 && this.getSporeCount() === 0 && pathogenCount >= 3) {
        this.vitality = 0;
        this.screen = "gameover";
        this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      }
    }
    checkGardenBloom() {
      if (this.bloomProgress < 100) return;
      this.bloomProgress = 0;
      this.bloomTier += 1;
      this.score += 500 * this.bloomTier;
      this.vitality = 100;
      this.energy = Math.min(100, this.energy + 35);
      this.shield = Math.min(100, this.shield + 25);
      for (const cell of this.cells) {
        if (cell.species === "pathogen") {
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
      const empty = this.cells.filter((c) => !c.species && !c.isSpore);
      if (empty.length > 0) {
        const pick = empty[Math.floor(this.rand() * empty.length)];
        this.plantColony(pick.col, pick.row, "akkermansia", 2);
      }
      this.emit({
        type: "bloom",
        col: Math.floor(GRID_COLS / 2),
        row: Math.floor(GRID_ROWS / 2),
        text: `GARDEN BLOOM ${this.bloomTier}!`,
        color: "#f7c948"
      });
      this.recomputeDiversity();
    }
    updateEcosystemEvents(dt) {
      this.eventTimer -= dt;
      this.eventTickAcc += dt;
      if (this.event === "pollen" && this.eventTickAcc >= 2.8) {
        this.eventTickAcc = 0;
        const benef = this.cells.filter((c) => c.species && c.species !== "pathogen");
        if (benef.length > 0) {
          const target = benef[Math.floor(this.rand() * benef.length)];
          target.health = Math.min(100, target.health + 20);
          target.fedTimer = Math.max(target.fedTimer, 10);
          this.vitamins = Math.min(100, this.vitamins + 5);
          this.emit({ type: "pollen_boost", col: target.col, row: target.row, text: "Pollen!", color: "#f7c948" });
        }
      } else if (this.event === "sugar_wave" && this.eventTickAcc >= 4.2) {
        this.eventTickAcc = 0;
        this.spawnSugarChallenge();
      } else if (this.event === "antibiotic" && this.eventPhase === "warning" && this.eventTimer <= 8.5 && !this.antibioticApplied) {
        this.eventPhase = "active";
        this.antibioticApplied = true;
        this.applyAntibioticSweep();
      }
      if (this.eventTimer <= 0) {
        this.eventIndex = (this.eventIndex + 1) % EVENT_SEQUENCE.length;
        this.startEvent(EVENT_SEQUENCE[this.eventIndex]);
      }
    }
    startEvent(next) {
      this.event = next;
      this.eventTickAcc = 0;
      this.antibioticApplied = false;
      if (next === "calm") {
        this.eventPhase = "active";
        this.eventTimer = 14;
      } else if (next === "festival") {
        this.eventPhase = "active";
        this.eventTimer = 16;
        this.energy = Math.min(100, this.energy + 25);
        this.emit({ type: "festival_start", text: "Seasonal Fiber Festival!", color: "#3bb59b" });
      } else if (next === "pollen") {
        this.eventPhase = "active";
        this.eventTimer = 15;
      } else if (next === "traveler") {
        this.eventPhase = "active";
        this.eventTimer = 12;
        const empty = this.cells.filter((c) => !c.species && !c.isSpore);
        if (empty.length > 0) {
          const pick = empty[Math.floor(this.rand() * empty.length)];
          this.plantColony(pick.col, pick.row, "akkermansia", 1);
          this.emit({
            type: "traveler_arrive",
            col: pick.col,
            row: pick.row,
            text: "Akkermansia Arrived!",
            color: "#e66a9e"
          });
          this.recomputeDiversity();
        }
      } else if (next === "sugar_wave") {
        this.eventPhase = "active";
        this.eventTimer = 16;
        this.spawnSugarChallenge();
      } else if (next === "antibiotic") {
        this.eventPhase = "warning";
        this.eventTimer = 13;
        this.emit({
          type: "antibiotic_warn",
          text: "Antibiotic Incoming! Use Biofilm!",
          color: "#e68a2e"
        });
      }
    }
    spawnSugarChallenge() {
      const empty = this.cells.filter((c) => !c.species && !c.isSpore);
      if (empty.length === 0) return;
      const pick = empty[Math.floor(this.rand() * empty.length)];
      if (this.shield >= 62 && this.rand() < 0.72) {
        this.score += 40;
        this.emit({
          type: "shield_zap",
          col: pick.col,
          row: pick.row,
          text: "Shield Blocked!",
          color: "#5fd3bc"
        });
        return;
      }
      this.plantColony(pick.col, pick.row, "pathogen", 1);
      this.emit({
        type: "sugar_drop",
        col: pick.col,
        row: pick.row,
        text: "Pathogen!",
        color: "#c9436d"
      });
      this.recomputeDiversity();
    }
    applyAntibioticSweep() {
      let sporeCount = 0;
      let protectedCount = 0;
      for (const cell of this.cells) {
        if (!cell.species) continue;
        if (cell.species === "pathogen") {
          if (this.rand() < 0.5) {
            cell.species = null;
            cell.level = 0;
          }
          continue;
        }
        if (cell.biofilm >= 25) {
          cell.biofilm = Math.max(0, cell.biofilm - 55);
          protectedCount++;
        } else if (cell.level >= 2 || this.rand() < 0.65) {
          cell.sporeSpecies = cell.species;
          cell.species = null;
          cell.isSpore = true;
          cell.sporeTimer = 9;
          sporeCount++;
          this.emit({ type: "spore_enter", col: cell.col, row: cell.row, text: "Spore Rest", color: "#f7c948" });
        } else {
          cell.species = null;
          cell.level = 0;
          cell.health = 0;
        }
      }
      this.emit({
        type: "antibiotic_hit",
        text: protectedCount > 0 ? `Biofilm Saved ${protectedCount}!` : `${sporeCount} Colonies Entered Spores!`,
        color: "#e68a2e"
      });
      this.recomputeDiversity();
    }
    getSporeCount() {
      let count = 0;
      for (const c of this.cells) if (c.isSpore) count++;
      return count;
    }
    recomputeDiversity() {
      const counts = {
        bifido: 0,
        lacto: 0,
        butyro: 0,
        akkermansia: 0
      };
      let totalGood = 0;
      let pathogens = 0;
      for (const cell of this.cells) {
        if (!cell.species) continue;
        if (cell.species === "pathogen") {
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
      let shannon = 0;
      let speciesPresent = 0;
      for (const key of ["bifido", "lacto", "butyro", "akkermansia"]) {
        if (counts[key] > 0) {
          speciesPresent++;
          const p = counts[key] / totalGood;
          shannon -= p * Math.log(p);
        }
      }
      const maxShannon = Math.log(4);
      const evenness = shannon / maxShannon;
      const richnessBonus = speciesPresent / 4 * 38;
      const coverageBonus = Math.min(1, totalGood / 16) * 28;
      const raw = evenness * 42 + richnessBonus + coverageBonus - pathogens * 9;
      this.diversity = Math.round(Math.max(0, Math.min(100, raw)));
    }
    getSnapshot() {
      let beneficialCount = 0;
      let pathogenCount = 0;
      let sporeCount = 0;
      for (const c of this.cells) {
        if (c.isSpore) sporeCount++;
        else if (c.species === "pathogen") pathogenCount++;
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
          selectedFiber: this.selectedFiber
        }
      };
    }
  };

  // src/scenes/GardenScene.ts
  var SAVE_KEY = "microbial_gut_garden_v1";
  var GardenScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    bgImage;
    shieldAura;
    gridFrame;
    tilesLayer;
    biofilmLayer;
    levelDotsLayer;
    hoverHighlight;
    antibioticOverlay;
    bloomFlash;
    cellVisuals = [];
    particles = [];
    // HUD
    hudContainer;
    hudBg;
    meterTexts = {};
    meterBars;
    eventPillBg;
    eventTitleText;
    eventSubText;
    scoreText;
    bloomText;
    muteBtn;
    muteBg;
    muteLabel;
    // Bottom Tray
    trayContainer;
    trayBg;
    energyLabel;
    energyBarGfx;
    fiberButtons = [];
    actionButtons = [];
    // Drag ghost
    dragGhost;
    draggingFiber = null;
    hoveredCell = null;
    gridInputUnlockTime = 0;
    // Overlays
    titleContainer;
    gameOverContainer;
    gameOverStatsText;
    // Layout geometry
    gridOriginX = 0;
    gridOriginY = 0;
    cellSize = 80;
    cellGap = 10;
    viewW = 1280;
    viewH = 720;
    isCompact = false;
    isPaused = false;
    // Gamepad polling
    gpCooldown = 0;
    prevGpButtons = [];
    // Resize listener reference for clean shutdown
    onResizeBound;
    constructor() {
      super({ key: "GardenScene" });
    }
    preload() {
      this.load.image("gut_bg", "assets/backgrounds/gut_garden_bg.png");
      this.load.image("microbe_bifido", "assets/sprites/microbe_bifido.png");
      this.load.image("microbe_lacto", "assets/sprites/microbe_lacto.png");
      this.load.image("microbe_butyro", "assets/sprites/microbe_butyro.png");
      this.load.image("microbe_akkermansia", "assets/sprites/microbe_akkermansia.png");
      this.load.image("microbe_pathogen", "assets/sprites/microbe_pathogen.png");
      this.load.image("spore_pod", "assets/sprites/spore_pod.png");
      this.load.spritesheet("fiber_bubbles", "assets/sprites/fiber_bubbles_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.sim = new EcosystemSim();
      this.audio = new GardenAudio();
      this.cellVisuals = [];
      this.fiberButtons = [];
      this.actionButtons = [];
      this.particles = [];
      this.draggingFiber = null;
      this.hoveredCell = null;
      this.gridInputUnlockTime = 0;
      this.isPaused = false;
      this.gpCooldown = 0;
      this.prevGpButtons = [];
      loadState(SAVE_KEY, { bestScore: 0 }).then((saved) => {
        if (saved && typeof saved.bestScore === "number") {
          this.sim.bestScore = Math.max(this.sim.bestScore, saved.bestScore);
        }
      });
      this.bgImage = this.add.image(0, 0, "gut_bg").setOrigin(0.5).setDepth(0);
      this.shieldAura = this.add.graphics().setDepth(2);
      this.gridFrame = this.add.graphics().setDepth(3);
      this.tilesLayer = this.add.graphics().setDepth(4);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const sprite = this.add.image(0, 0, "microbe_bifido").setVisible(false).setDepth(6);
          this.cellVisuals.push({
            sprite,
            x: 0,
            y: 0,
            size: 80
          });
        }
      }
      this.biofilmLayer = this.add.graphics().setDepth(7);
      this.levelDotsLayer = this.add.graphics().setDepth(8);
      this.hoverHighlight = this.add.graphics().setDepth(9);
      this.antibioticOverlay = this.add.rectangle(0, 0, 1280, 720, 15898954, 0).setOrigin(0, 0).setDepth(14);
      this.bloomFlash = this.add.rectangle(0, 0, 1280, 720, 16774064, 0).setOrigin(0, 0).setDepth(15);
      this.buildTopHud();
      this.buildBottomTray();
      this.dragGhost = this.add.image(0, 0, "fiber_bubbles", 0).setVisible(false).setDepth(35).setAlpha(0.92);
      this.buildTitleOverlay();
      this.buildGameOverOverlay();
      this.setupInput();
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
      });
      this.registerGameHandle();
      this.syncVisuals();
    }
    registerGameHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.sim.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.sim.step(dt);
            scene.consumeFeedback(true);
          }
          scene.syncVisuals();
        },
        pause() {
          scene.isPaused = true;
        },
        resume() {
          scene.isPaused = false;
        },
        startGame() {
          scene.startGameplay();
        },
        restartGame() {
          scene.startGameplay();
        },
        feedTile(col, row, fiber) {
          const ok = scene.sim.feedTile(col, row, fiber);
          scene.consumeFeedback(false);
          scene.syncVisuals();
          return ok;
        },
        triggerBiofilm() {
          const ok = scene.sim.triggerBiofilm();
          scene.consumeFeedback(false);
          scene.syncVisuals();
          return ok;
        },
        triggerVitaminPulse() {
          const ok = scene.sim.triggerVitaminPulse();
          scene.consumeFeedback(false);
          scene.syncVisuals();
          return ok;
        }
      };
    }
    buildTopHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(20);
      this.hudBg = this.add.graphics();
      this.meterBars = this.add.graphics();
      this.eventPillBg = this.add.graphics();
      const makeText = (txt, size = 14, color = "#4a2535", font = "VarelaRound") => this.add.text(0, 0, txt, {
        fontFamily: font,
        fontSize: `${size}px`,
        color,
        stroke: "#fff7ee",
        strokeThickness: 2
      });
      this.meterTexts.diversity = makeText("Diversity 45%", 13, "#2c6e60", "LilitaOne");
      this.meterTexts.shield = makeText("Shield 35%", 13, "#336699", "LilitaOne");
      this.meterTexts.vitamins = makeText("Vitamins 30%", 13, "#9c6615", "LilitaOne");
      this.meterTexts.vitality = makeText("Vitality 100%", 13, "#a6365a", "LilitaOne");
      this.eventTitleText = this.add.text(0, 0, "Cozy Mutualism", {
        fontFamily: "LilitaOne",
        fontSize: "16px",
        color: "#ffffff",
        stroke: "#4a2535",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.eventSubText = this.add.text(0, 0, "Feed diverse fibers", {
        fontFamily: "VarelaRound",
        fontSize: "12px",
        color: "#fff8ef"
      }).setOrigin(0.5, 0.5);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "LilitaOne",
        fontSize: "18px",
        color: "#4a2535",
        stroke: "#fff7ee",
        strokeThickness: 3
      }).setOrigin(1, 0.5);
      this.bloomText = this.add.text(0, 0, "BLOOM 0%", {
        fontFamily: "VarelaRound",
        fontSize: "12px",
        color: "#8f4770"
      }).setOrigin(1, 0.5);
      this.muteBtn = this.add.container(0, 0);
      this.muteBg = this.add.graphics();
      this.muteLabel = this.add.text(0, 0, "SFX", {
        fontFamily: "LilitaOne",
        fontSize: "13px",
        color: "#4a2535"
      }).setOrigin(0.5);
      this.muteBtn.add([this.muteBg, this.muteLabel]);
      this.muteBtn.setSize(44, 44);
      this.muteBtn.setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.audio.initAndUnlock();
        const muted = this.audio.toggleMute();
        this.muteLabel.setText(muted ? "OFF" : "SFX");
        this.drawMuteButton();
      });
      this.hudContainer.add([
        this.hudBg,
        this.meterBars,
        this.meterTexts.diversity,
        this.meterTexts.shield,
        this.meterTexts.vitamins,
        this.meterTexts.vitality,
        this.eventPillBg,
        this.eventTitleText,
        this.eventSubText,
        this.scoreText,
        this.bloomText,
        this.muteBtn
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    drawMuteButton() {
      this.muteBg.clear();
      const muted = this.audio.isMuted();
      this.muteBg.fillStyle(muted ? 14731456 : 16774632, 0.96);
      this.muteBg.lineStyle(2.5, 6042693, 1);
      this.muteBg.fillRoundedRect(-22, -20, 44, 40, 12);
      this.muteBg.strokeRoundedRect(-22, -20, 44, 40, 12);
    }
    buildBottomTray() {
      this.trayContainer = this.add.container(0, 0).setDepth(21);
      this.trayBg = this.add.graphics();
      this.energyBarGfx = this.add.graphics();
      this.energyLabel = this.add.text(0, 0, "ENERGY 72", {
        fontFamily: "LilitaOne",
        fontSize: "14px",
        color: "#2c6e60"
      }).setOrigin(0.5, 0.5);
      this.trayContainer.add([this.trayBg, this.energyBarGfx, this.energyLabel]);
      const fibers = ["inulin", "pectin", "starch"];
      for (const fiber of fibers) {
        const info = FIBER_DATA[fiber];
        const container = this.add.container(0, 0);
        const bg = this.add.graphics();
        const icon = this.add.image(0, 0, "fiber_bubbles", info.frameIndex);
        const label = this.add.text(0, 0, info.shortName, {
          fontFamily: "LilitaOne",
          fontSize: "14px",
          color: "#4a2535"
        }).setOrigin(0.5, 0.5);
        const costText = this.add.text(0, 0, `${info.cost} E`, {
          fontFamily: "VarelaRound",
          fontSize: "11px",
          color: "#6e4555"
        }).setOrigin(0.5, 0.5);
        container.add([bg, icon, label, costText]);
        const btnObj = {
          fiber,
          container,
          bg,
          icon,
          label,
          costText,
          width: 112,
          height: 64
        };
        this.fiberButtons.push(btnObj);
        this.trayContainer.add(container);
        container.setSize(112, 64);
        container.setInteractive({ useHandCursor: true });
        container.on("pointerdown", (pointer) => {
          if (this.sim.screen !== "playing") return;
          this.audio.initAndUnlock();
          this.sim.selectedFiber = fiber;
          this.audio.play("ui_click", { volume: 0.45 });
          this.draggingFiber = fiber;
          this.dragGhost.setFrame(info.frameIndex);
          this.dragGhost.setPosition(pointer.x, pointer.y);
          this.dragGhost.setVisible(true);
          this.syncVisuals();
        });
      }
      const actions = [
        { id: "biofilm", title: "Biofilm", sub: "20 E" },
        { id: "vitamin", title: "Pulse!", sub: "50% Vit" }
      ];
      for (const act of actions) {
        const container = this.add.container(0, 0);
        const bg = this.add.graphics();
        const title = this.add.text(0, -8, act.title, {
          fontFamily: "LilitaOne",
          fontSize: "15px",
          color: "#ffffff",
          stroke: "#4a2535",
          strokeThickness: 2.5
        }).setOrigin(0.5);
        const sub = this.add.text(0, 12, act.sub, {
          fontFamily: "VarelaRound",
          fontSize: "12px",
          color: "#fff8ef"
        }).setOrigin(0.5);
        container.add([bg, title, sub]);
        const btnObj = {
          id: act.id,
          container,
          bg,
          title,
          sub,
          width: 108,
          height: 60
        };
        this.actionButtons.push(btnObj);
        this.trayContainer.add(container);
        container.setSize(108, 60);
        container.setInteractive({ useHandCursor: true });
        container.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          if (this.sim.screen !== "playing") return;
          this.audio.initAndUnlock();
          if (act.id === "biofilm") {
            this.sim.triggerBiofilm();
          } else {
            this.sim.triggerVitaminPulse();
          }
          this.consumeFeedback(false);
          this.syncVisuals();
        });
      }
      this.trayContainer.setScrollFactor(0, 0, true);
    }
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(40);
      this.rebuildTitleOverlay(this.scale.width, this.scale.height);
    }
    rebuildTitleOverlay(w, h) {
      this.titleContainer.removeAll(true);
      const compact = h < 480 || w < 700;
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 3873321, 0.36);
      scrim.setInteractive();
      this.titleContainer.add(scrim);
      const cardW = Math.min(w - 36, compact ? 540 : 620);
      const cardH = Math.min(h - 32, compact ? 310 : 410);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(16775150, 0.96);
      card.lineStyle(5, 6042693, 1);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 28);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 28);
      card.lineStyle(2, 15906203, 0.9);
      card.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 22);
      this.titleContainer.add(card);
      const titleY = cy - cardH / 2 + (compact ? 38 : 54);
      const title = this.add.text(cx, titleY, "MICROBIAL GUT GARDEN", {
        fontFamily: "LilitaOne",
        fontSize: `${compact ? 30 : 42}px`,
        color: "#4a2535",
        stroke: "#ffdcb8",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.titleContainer.add(title);
      const subtitle = this.add.text(
        cx,
        titleY + (compact ? 30 : 42),
        "Feed diverse prebiotic fibers to grow a thriving microbiome!",
        {
          fontFamily: "VarelaRound",
          fontSize: `${compact ? 14 : 17}px`,
          color: "#6e3f52",
          align: "center",
          wordWrap: { width: cardW - 48 }
        }
      ).setOrigin(0.5);
      this.titleContainer.add(subtitle);
      const rowY = cy + (compact ? -14 : 4);
      const colSpacing = cardW / 3.3;
      const pairs = [
        { frame: 0, sprite: "microbe_bifido", label: "Inulin \u2192 Bifido" },
        { frame: 1, sprite: "microbe_lacto", label: "Pectin \u2192 Lacto" },
        { frame: 2, sprite: "microbe_butyro", label: "Starch \u2192 Butyro" }
      ];
      pairs.forEach((p, i) => {
        const px = cx + (i - 1) * colSpacing;
        const pill = this.add.graphics();
        pill.fillStyle(16706007, 0.95);
        pill.lineStyle(2, 14856856, 1);
        const pw = colSpacing - 16;
        const ph = compact ? 74 : 98;
        pill.fillRoundedRect(px - pw / 2, rowY - ph / 2, pw, ph, 16);
        pill.strokeRoundedRect(px - pw / 2, rowY - ph / 2, pw, ph, 16);
        this.titleContainer.add(pill);
        const iconSize = compact ? 34 : 46;
        const bubble = this.add.image(px - iconSize * 0.55, rowY - (compact ? 10 : 12), "fiber_bubbles", p.frame).setDisplaySize(iconSize, iconSize);
        const microbe = this.add.image(px + iconSize * 0.55, rowY - (compact ? 10 : 12), p.sprite);
        const scale = iconSize / Math.max(microbe.width, microbe.height);
        microbe.setScale(scale);
        const lbl = this.add.text(px, rowY + (compact ? 20 : 28), p.label, {
          fontFamily: "LilitaOne",
          fontSize: `${compact ? 12 : 14}px`,
          color: "#4a2535"
        }).setOrigin(0.5);
        this.titleContainer.add([bubble, microbe, lbl]);
      });
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      const tipCopy = isCoarse ? "Drag or tap fibers onto tiles \u2022 Use Biofilm before Antibiotics!" : "Drag or click fibers onto tiles \u2022 Use Biofilm before Antibiotics!";
      const tip = this.add.text(cx, rowY + (compact ? 54 : 74), tipCopy, {
        fontFamily: "VarelaRound",
        fontSize: `${compact ? 12 : 14}px`,
        color: "#7a4b5d",
        align: "center",
        wordWrap: { width: cardW - 44 }
      }).setOrigin(0.5);
      this.titleContainer.add(tip);
      const btnW = compact ? 220 : 260;
      const btnH = compact ? 48 : 56;
      const btnY = cy + cardH / 2 - (compact ? 38 : 48);
      const startBtn = this.add.container(cx, btnY);
      const btnBg = this.add.graphics();
      const drawBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 4571045 : 5689272, 1);
        btnBg.lineStyle(3.5, 4859189, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);
      };
      drawBtn(false);
      const btnTxt = this.add.text(0, 0, "START GARDEN", {
        fontFamily: "LilitaOne",
        fontSize: `${compact ? 22 : 26}px`,
        color: "#ffffff",
        stroke: "#335952",
        strokeThickness: 4
      }).setOrigin(0.5);
      startBtn.add([btnBg, btnTxt]);
      startBtn.setSize(btnW, btnH);
      startBtn.setInteractive({ useHandCursor: true });
      startBtn.on("pointerover", () => drawBtn(true));
      startBtn.on("pointerout", () => drawBtn(false));
      startBtn.on("pointerdown", () => this.startGameplay());
      this.titleContainer.add(startBtn);
      this.titleContainer.setVisible(this.sim.screen === "title");
    }
    buildGameOverOverlay() {
      this.gameOverContainer = this.add.container(0, 0).setDepth(42);
      this.rebuildGameOverOverlay(this.scale.width, this.scale.height);
    }
    rebuildGameOverOverlay(w, h) {
      this.gameOverContainer.removeAll(true);
      const compact = h < 480 || w < 700;
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 3873321, 0.5);
      scrim.setInteractive();
      this.gameOverContainer.add(scrim);
      const cardW = Math.min(w - 40, compact ? 440 : 490);
      const cardH = Math.min(h - 36, compact ? 270 : 330);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(16775150, 0.97);
      card.lineStyle(5, 6042693, 1);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
      this.gameOverContainer.add(card);
      const heading = this.add.text(cx, cy - cardH / 2 + (compact ? 38 : 48), "GARDEN NEEDS CARE", {
        fontFamily: "LilitaOne",
        fontSize: `${compact ? 28 : 34}px`,
        color: "#a6365a",
        stroke: "#ffe3d1",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.gameOverContainer.add(heading);
      this.gameOverStatsText = this.add.text(cx, cy - 4, "", {
        fontFamily: "VarelaRound",
        fontSize: `${compact ? 15 : 18}px`,
        color: "#4a2535",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5);
      this.gameOverContainer.add(this.gameOverStatsText);
      const btnW = 220;
      const btnH = 50;
      const btnY = cy + cardH / 2 - (compact ? 40 : 48);
      const retryBtn = this.add.container(cx, btnY);
      const btnBg = this.add.graphics();
      btnBg.fillStyle(16026715, 1);
      btnBg.lineStyle(3.5, 4859189, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      const btnTxt = this.add.text(0, 0, "PLANT AGAIN", {
        fontFamily: "LilitaOne",
        fontSize: "22px",
        color: "#ffffff",
        stroke: "#5c3445",
        strokeThickness: 3.5
      }).setOrigin(0.5);
      retryBtn.add([btnBg, btnTxt]);
      retryBtn.setSize(btnW, btnH);
      retryBtn.setInteractive({ useHandCursor: true });
      retryBtn.on("pointerdown", () => this.startGameplay());
      this.gameOverContainer.add(retryBtn);
      this.gameOverContainer.setVisible(this.sim.screen === "gameover");
    }
    startGameplay() {
      this.audio.initAndUnlock();
      this.audio.play("microbe_grow", { volume: 0.7 });
      this.sim.reset("playing");
      this.gridInputUnlockTime = this.time.now + 180;
      this.titleContainer.setVisible(false);
      this.gameOverContainer.setVisible(false);
      this.syncVisuals();
    }
    setupInput() {
      this.input.on("pointermove", (pointer) => {
        if (this.draggingFiber) {
          this.dragGhost.setPosition(pointer.x, pointer.y);
        }
        this.hoveredCell = this.screenToGrid(pointer.x, pointer.y);
      });
      this.input.on("pointerup", (pointer) => {
        if (this.sim.screen !== "playing") return;
        const cell = this.screenToGrid(pointer.x, pointer.y);
        if (this.draggingFiber) {
          const droppedFiber = this.draggingFiber;
          this.draggingFiber = null;
          this.dragGhost.setVisible(false);
          if (cell) {
            this.sim.feedTile(cell.col, cell.row, droppedFiber);
            this.consumeFeedback(false);
            this.syncVisuals();
          }
        }
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.sim.screen !== "playing") return;
        if (this.time.now < this.gridInputUnlockTime) return;
        if (this.draggingFiber) return;
        const cell = this.screenToGrid(pointer.x, pointer.y);
        if (cell) {
          this.audio.initAndUnlock();
          this.sim.feedTile(cell.col, cell.row, this.sim.selectedFiber);
          this.consumeFeedback(false);
          this.syncVisuals();
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.sim.screen === "title" && (ev.code === "Space" || ev.code === "Enter")) {
          this.startGameplay();
          return;
        }
        if (this.sim.screen === "gameover" && (ev.code === "Space" || ev.code === "Enter")) {
          this.startGameplay();
          return;
        }
        if (this.sim.screen !== "playing") return;
        if (ev.key === "1") this.sim.selectedFiber = "inulin";
        else if (ev.key === "2") this.sim.selectedFiber = "pectin";
        else if (ev.key === "3") this.sim.selectedFiber = "starch";
        else if (ev.code === "KeyB" || ev.code === "KeyQ") {
          this.sim.triggerBiofilm();
          this.consumeFeedback(false);
        } else if (ev.code === "KeyV" || ev.code === "KeyE") {
          this.sim.triggerVitaminPulse();
          this.consumeFeedback(false);
        } else if (ev.code === "ArrowLeft" || ev.code === "KeyA") {
          this.sim.cursorCol = Math.max(0, this.sim.cursorCol - 1);
        } else if (ev.code === "ArrowRight" || ev.code === "KeyD") {
          this.sim.cursorCol = Math.min(GRID_COLS - 1, this.sim.cursorCol + 1);
        } else if (ev.code === "ArrowUp" || ev.code === "KeyW") {
          this.sim.cursorRow = Math.max(0, this.sim.cursorRow - 1);
        } else if (ev.code === "ArrowDown" || ev.code === "KeyS") {
          this.sim.cursorRow = Math.min(GRID_ROWS - 1, this.sim.cursorRow + 1);
        } else if (ev.code === "Space" || ev.code === "Enter") {
          this.sim.feedTile(this.sim.cursorCol, this.sim.cursorRow, this.sim.selectedFiber);
          this.consumeFeedback(false);
        }
        this.syncVisuals();
      });
    }
    screenToGrid(x, y) {
      const step = this.cellSize + this.cellGap;
      const col = Math.floor((x - this.gridOriginX) / step);
      const row = Math.floor((y - this.gridOriginY) / step);
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
      const localX = x - (this.gridOriginX + col * step);
      const localY = y - (this.gridOriginY + row * step);
      if (localX > this.cellSize || localY > this.cellSize) return null;
      return { col, row };
    }
    layoutScene(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(300, h);
      this.isCompact = this.viewH < 500 || this.viewW < 760;
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);
      this.antibioticOverlay.setSize(this.viewW, this.viewH);
      this.bloomFlash.setSize(this.viewW, this.viewH);
      const topSafe = 10;
      const leftSafe = this.isCompact ? 54 : 16;
      const rightSafe = 16;
      const hudH = this.isCompact ? 54 : 70;
      const hudW = this.viewW - leftSafe - rightSafe;
      this.hudContainer.setPosition(leftSafe, topSafe);
      this.hudBg.clear();
      this.hudBg.fillStyle(16775150, 0.9);
      this.hudBg.lineStyle(3, 6042693, 0.95);
      this.hudBg.fillRoundedRect(0, 0, hudW, hudH, 18);
      this.hudBg.strokeRoundedRect(0, 0, hudW, hudH, 18);
      const metersAreaW = Math.min(440, hudW * 0.45);
      const meterColW = metersAreaW / 2;
      const fontSize = this.isCompact ? 11 : 13;
      this.meterTexts.diversity.setFontSize(fontSize).setPosition(14, this.isCompact ? 5 : 8);
      this.meterTexts.shield.setFontSize(fontSize).setPosition(14 + meterColW, this.isCompact ? 5 : 8);
      this.meterTexts.vitamins.setFontSize(fontSize).setPosition(14, this.isCompact ? 29 : 38);
      this.meterTexts.vitality.setFontSize(fontSize).setPosition(14 + meterColW, this.isCompact ? 29 : 38);
      const eventCenterX = metersAreaW + (hudW - metersAreaW - (this.isCompact ? 148 : 195)) * 0.52;
      this.eventTitleText.setFontSize(this.isCompact ? 13 : 16).setPosition(eventCenterX, this.isCompact ? 19 : 24);
      this.eventSubText.setFontSize(this.isCompact ? 10 : 12).setPosition(eventCenterX, this.isCompact ? 37 : 46);
      this.eventSubText.setVisible(hudW > 560);
      this.muteBtn.setPosition(hudW - 30, hudH / 2);
      this.drawMuteButton();
      this.scoreText.setFontSize(this.isCompact ? 15 : 19).setPosition(hudW - 62, this.isCompact ? 18 : 23);
      this.bloomText.setFontSize(this.isCompact ? 11 : 13).setPosition(hudW - 62, this.isCompact ? 38 : 47);
      const trayH = this.isCompact ? 68 : 86;
      const trayW = Math.min(this.viewW - 24, 760);
      const trayX = (this.viewW - trayW) / 2;
      const trayY = this.viewH - trayH - 10;
      this.trayContainer.setPosition(trayX, trayY);
      this.trayBg.clear();
      this.trayBg.fillStyle(16775150, 0.92);
      this.trayBg.lineStyle(3, 6042693, 0.95);
      this.trayBg.fillRoundedRect(0, 0, trayW, trayH, 20);
      this.trayBg.strokeRoundedRect(0, 0, trayW, trayH, 20);
      const innerPad = 10;
      const energyW = this.isCompact ? 76 : 98;
      const gap = this.isCompact ? 6 : 10;
      const remainingW = trayW - innerPad * 2 - energyW - gap * 5;
      const btnW = Math.floor(remainingW / 5);
      const btnH = trayH - 14;
      this.energyLabel.setFontSize(this.isCompact ? 12 : 14).setPosition(innerPad + energyW / 2, trayH * 0.34);
      let cursorX = innerPad + energyW + gap;
      for (const fb of this.fiberButtons) {
        fb.width = btnW;
        fb.height = btnH;
        fb.container.setPosition(cursorX + btnW / 2, trayH / 2);
        fb.container.setSize(btnW, btnH);
        const iconSz = Math.min(btnH - 16, btnW * 0.42);
        fb.icon.setDisplaySize(iconSz, iconSz).setPosition(-btnW * 0.25, 0);
        fb.label.setFontSize(this.isCompact ? 12 : 15).setPosition(btnW * 0.16, -9);
        fb.costText.setFontSize(this.isCompact ? 10 : 12).setPosition(btnW * 0.16, 11);
        cursorX += btnW + gap;
      }
      for (const ab of this.actionButtons) {
        ab.width = btnW;
        ab.height = btnH;
        ab.container.setPosition(cursorX + btnW / 2, trayH / 2);
        ab.container.setSize(btnW, btnH);
        ab.title.setFontSize(this.isCompact ? 13 : 15).setPosition(0, -9);
        ab.sub.setFontSize(this.isCompact ? 10 : 12).setPosition(0, 11);
        cursorX += btnW + gap;
      }
      const playTop = topSafe + hudH + 14;
      const playBottom = trayY - 14;
      const availH = Math.max(140, playBottom - playTop);
      const availW = Math.max(240, this.viewW - 44);
      this.cellGap = this.isCompact ? 6 : 10;
      const maxCellW = Math.floor((availW - this.cellGap * (GRID_COLS - 1)) / GRID_COLS);
      const maxCellH = Math.floor((availH - this.cellGap * (GRID_ROWS - 1)) / GRID_ROWS);
      this.cellSize = Math.max(36, Math.min(92, maxCellW, maxCellH));
      const totalGridW = GRID_COLS * this.cellSize + (GRID_COLS - 1) * this.cellGap;
      const totalGridH = GRID_ROWS * this.cellSize + (GRID_ROWS - 1) * this.cellGap;
      this.gridOriginX = Math.floor((this.viewW - totalGridW) / 2);
      this.gridOriginY = Math.floor(playTop + (availH - totalGridH) / 2);
      this.gridFrame.clear();
      this.gridFrame.fillStyle(16771030, 0.48);
      this.gridFrame.lineStyle(3.5, 9064289, 0.55);
      this.gridFrame.fillRoundedRect(
        this.gridOriginX - 14,
        this.gridOriginY - 14,
        totalGridW + 28,
        totalGridH + 28,
        26
      );
      this.gridFrame.strokeRoundedRect(
        this.gridOriginX - 14,
        this.gridOriginY - 14,
        totalGridW + 28,
        totalGridH + 28,
        26
      );
      this.tilesLayer.clear();
      this.tilesLayer.fillStyle(16774635, 0.72);
      this.tilesLayer.lineStyle(2, 13933193, 0.75);
      const tileRadius = Math.max(10, this.cellSize * 0.22);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cv = this.cellVisuals[r * GRID_COLS + c];
          const x = this.gridOriginX + c * (this.cellSize + this.cellGap) + this.cellSize / 2;
          const y = this.gridOriginY + r * (this.cellSize + this.cellGap) + this.cellSize / 2;
          cv.x = x;
          cv.y = y;
          cv.size = this.cellSize;
          cv.sprite.setPosition(x, y);
          this.tilesLayer.fillRoundedRect(
            x - this.cellSize / 2,
            y - this.cellSize / 2,
            this.cellSize,
            this.cellSize,
            tileRadius
          );
          this.tilesLayer.strokeRoundedRect(
            x - this.cellSize / 2,
            y - this.cellSize / 2,
            this.cellSize,
            this.cellSize,
            tileRadius
          );
        }
      }
      this.dragGhost.setDisplaySize(this.cellSize * 0.75, this.cellSize * 0.75);
      this.rebuildTitleOverlay(this.viewW, this.viewH);
      this.rebuildGameOverOverlay(this.viewW, this.viewH);
      this.syncVisuals();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      if (!this.isPaused) {
        this.sim.step(dt);
        this.consumeFeedback(false);
      }
      this.pollGamepad(dt);
      this.updateParticles(dt);
      this.syncVisuals();
    }
    pollGamepad(dt) {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      if (this.gpCooldown > 0) this.gpCooldown -= dt;
      const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGpButtons[idx];
      if (this.sim.screen !== "playing") {
        if (justPressed(0) || justPressed(9)) {
          this.startGameplay();
        }
      } else {
        const ax = gp.axes[0] ?? 0;
        const ay = gp.axes[1] ?? 0;
        if (this.gpCooldown <= 0) {
          if (ax < -0.5 || pressed(14)) {
            this.sim.cursorCol = Math.max(0, this.sim.cursorCol - 1);
            this.gpCooldown = 0.16;
          } else if (ax > 0.5 || pressed(15)) {
            this.sim.cursorCol = Math.min(GRID_COLS - 1, this.sim.cursorCol + 1);
            this.gpCooldown = 0.16;
          } else if (ay < -0.5 || pressed(12)) {
            this.sim.cursorRow = Math.max(0, this.sim.cursorRow - 1);
            this.gpCooldown = 0.16;
          } else if (ay > 0.5 || pressed(13)) {
            this.sim.cursorRow = Math.min(GRID_ROWS - 1, this.sim.cursorRow + 1);
            this.gpCooldown = 0.16;
          }
        }
        const order = ["inulin", "pectin", "starch"];
        if (justPressed(4)) {
          const idx = (order.indexOf(this.sim.selectedFiber) + 2) % 3;
          this.sim.selectedFiber = order[idx];
        } else if (justPressed(5)) {
          const idx = (order.indexOf(this.sim.selectedFiber) + 1) % 3;
          this.sim.selectedFiber = order[idx];
        } else if (justPressed(0)) {
          this.sim.feedTile(this.sim.cursorCol, this.sim.cursorRow, this.sim.selectedFiber);
          this.consumeFeedback(false);
        } else if (justPressed(2)) {
          this.sim.triggerBiofilm();
          this.consumeFeedback(false);
        } else if (justPressed(3)) {
          this.sim.triggerVitaminPulse();
          this.consumeFeedback(false);
        }
      }
      this.prevGpButtons = gp.buttons.map((b) => b.pressed);
    }
    consumeFeedback(silent) {
      const items = this.sim.drainFeedback();
      for (const fb of items) {
        if (silent) continue;
        this.handleFeedback(fb);
      }
    }
    handleFeedback(fb) {
      const pos = fb.col !== void 0 && fb.row !== void 0 ? this.cellVisuals[fb.row * GRID_COLS + fb.col] : { x: this.viewW / 2, y: this.viewH / 2 };
      if (fb.type === "feed") {
        this.audio.play("bubble_pop");
        this.spawnBurst(pos.x, pos.y, 6280124, 7);
      } else if (fb.type === "grow" || fb.type === "traveler_arrive") {
        this.audio.play("microbe_grow");
        this.spawnBurst(pos.x, pos.y, 16238920, 12);
      } else if (fb.type === "crowd_out" || fb.type === "shield_zap") {
        this.audio.play("pathogen_zap");
        this.spawnBurst(pos.x, pos.y, 6280124, 12);
      } else if (fb.type === "biofilm") {
        this.audio.play("shield_pulse");
        this.spawnRingWave(this.viewW / 2, this.viewH / 2, 6280124);
      } else if (fb.type === "vitamin_pulse") {
        this.audio.play("shield_pulse", { rate: 1.15 });
        this.spawnRingWave(this.viewW / 2, this.viewH / 2, 16238920);
      } else if (fb.type === "bloom") {
        this.audio.play("bloom_fanfare");
        this.triggerBloomCelebration();
      } else if (fb.type === "antibiotic_warn") {
        this.audio.play("antibiotic_warn");
      } else if (fb.type === "antibiotic_hit") {
        this.audio.play("spore_rest");
        this.tweens.add({
          targets: this.antibioticOverlay,
          alpha: { from: 0.42, to: 0 },
          duration: 750,
          ease: "Quad.easeOut"
        });
      } else if (fb.type === "spore_wake") {
        this.audio.play("microbe_grow", { rate: 1.12 });
        this.spawnBurst(pos.x, pos.y, 16238920, 8);
      } else if (fb.type === "spore_enter") {
        this.spawnBurst(pos.x, pos.y, 15116334, 5);
      } else if (fb.type === "pollen_boost") {
        this.spawnBurst(pos.x, pos.y, 16242536, 6);
      }
      if (fb.text) {
        this.spawnFloatingText(pos.x, pos.y - 12, fb.text, fb.color ?? "#4a2535");
      }
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "LilitaOne",
        fontSize: this.isCompact ? "14px" : "17px",
        color,
        stroke: "#fff7ee",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(30);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: { from: 1, to: 0 },
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 35 + Math.random() * 65;
        const dot = this.add.circle(x, y, 3 + Math.random() * 3, color, 0.9).setDepth(26);
        this.particles.push({
          gfx: dot,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 15,
          life: 0.55 + Math.random() * 0.3,
          maxLife: 0.85
        });
      }
    }
    spawnRingWave(x, y, color) {
      const ring = this.add.circle(x, y, 24).setStrokeStyle(6, color, 0.9).setDepth(25);
      this.tweens.add({
        targets: ring,
        scale: { from: 1, to: 18 },
        alpha: { from: 0.9, to: 0 },
        duration: 720,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    triggerBloomCelebration() {
      this.tweens.add({
        targets: this.bloomFlash,
        alpha: { from: 0.5, to: 0 },
        duration: 900,
        ease: "Sine.easeOut"
      });
      this.spawnRingWave(this.viewW / 2, this.viewH / 2, 16238920);
      this.spawnRingWave(this.viewW / 2, this.viewH / 2, 6280124);
      for (let i = 0; i < 24; i++) {
        const rx = this.gridOriginX + Math.random() * (GRID_COLS * (this.cellSize + this.cellGap));
        const ry = this.gridOriginY + Math.random() * (GRID_ROWS * (this.cellSize + this.cellGap));
        const palette = [6280124, 16238920, 15100574, 11634152];
        this.spawnBurst(rx, ry, palette[i % palette.length], 2);
      }
    }
    updateParticles(dt) {
      if (this.sim.screen === "playing" && (this.sim.event === "pollen" || this.sim.event === "festival") && this.particles.length < 36 && Math.random() < dt * 8) {
        const color = this.sim.event === "pollen" ? 16242536 : 6280124;
        const dot = this.add.circle(Math.random() * this.viewW, -10, 3 + Math.random() * 2.5, color, 0.85).setDepth(18);
        this.particles.push({
          gfx: dot,
          vx: -18 + Math.random() * 36,
          vy: 38 + Math.random() * 34,
          life: 3.5,
          maxLife: 3.5
        });
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          p.gfx.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        p.gfx.x += p.vx * dt;
        p.gfx.y += p.vy * dt;
        p.gfx.setAlpha(Math.min(1, p.life / p.maxLife));
      }
    }
    syncVisuals() {
      const t = this.sim.elapsed;
      this.shieldAura.clear();
      if (this.sim.shield >= 45) {
        const totalGridW = GRID_COLS * this.cellSize + (GRID_COLS - 1) * this.cellGap;
        const totalGridH = GRID_ROWS * this.cellSize + (GRID_ROWS - 1) * this.cellGap;
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
        const strength = (this.sim.shield - 40) / 60;
        const alpha = 0.22 + strength * 0.45 + pulse * 0.15;
        this.shieldAura.lineStyle(5 + pulse * 3, 6280124, alpha);
        this.shieldAura.strokeRoundedRect(
          this.gridOriginX - 20,
          this.gridOriginY - 20,
          totalGridW + 40,
          totalGridH + 40,
          32
        );
      }
      if (this.sim.event === "antibiotic" && this.sim.eventPhase === "warning") {
        const warnPulse = 0.08 + 0.08 * Math.sin(t * 7);
        this.antibioticOverlay.setAlpha(warnPulse);
      } else if (this.antibioticOverlay.alpha > 0.01 && !this.tweens.isTweening(this.antibioticOverlay)) {
        this.antibioticOverlay.setAlpha(0);
      }
      this.biofilmLayer.clear();
      this.levelDotsLayer.clear();
      for (let i = 0; i < this.sim.cells.length; i++) {
        const cell = this.sim.cells[i];
        const cv = this.cellVisuals[i];
        if (cell.isSpore) {
          cv.sprite.setVisible(true);
          if (cv.sprite.texture.key !== "spore_pod") {
            cv.sprite.setTexture("spore_pod").setOrigin(0.5, 0.5);
          }
          const baseScale2 = cv.size * 0.68 / 256;
          const bob = 1 + 0.05 * Math.sin(t * 3 + i);
          cv.sprite.setScale(baseScale2 * bob, baseScale2 / bob);
          cv.sprite.setPosition(cv.x, cv.y);
          cv.sprite.setAngle(0);
          this.biofilmLayer.lineStyle(2.5, 15907147, 0.75);
          this.biofilmLayer.strokeCircle(cv.x, cv.y, cv.size * 0.36);
          continue;
        }
        if (!cell.species) {
          cv.sprite.setVisible(false);
          continue;
        }
        const spInfo = SPECIES_DATA[cell.species];
        cv.sprite.setVisible(true);
        if (cv.sprite.texture.key !== spInfo.textureKey) {
          cv.sprite.setTexture(spInfo.textureKey).setOrigin(0.5, 0.5);
        }
        const levelMult = cell.species === "pathogen" ? 0.78 : 0.64 + cell.level * 0.11;
        const maxDim = Math.max(cv.sprite.width, cv.sprite.height) || 256;
        const baseScale = cv.size * levelMult / maxDim;
        const wobblePhase = t * (cell.species === "pathogen" ? 6.2 : 3.2) + i * 0.7;
        const squashX = 1 + 0.05 * Math.sin(wobblePhase);
        const squashY = 1 - 0.04 * Math.sin(wobblePhase);
        cv.sprite.setScale(baseScale * squashX, baseScale * squashY);
        cv.sprite.setPosition(cv.x, cv.y + Math.sin(wobblePhase * 0.8) * 2.5);
        cv.sprite.setAngle(
          cell.species === "pathogen" ? Math.sin(wobblePhase) * 6 : Math.sin(wobblePhase * 0.5) * 3.5
        );
        if (cell.biofilm > 5) {
          const bAlpha = Math.min(0.85, 0.25 + cell.biofilm / 100 * 0.6);
          this.biofilmLayer.fillStyle(8319708, bAlpha * 0.22);
          this.biofilmLayer.lineStyle(3, 4904637, bAlpha);
          this.biofilmLayer.fillCircle(cv.x, cv.y, cv.size * 0.42);
          this.biofilmLayer.strokeCircle(cv.x, cv.y, cv.size * 0.42);
        }
        if (cell.species !== "pathogen" && cell.level > 0) {
          const dotY = cv.y + cv.size * 0.36;
          for (let lv = 0; lv < cell.level; lv++) {
            const offset = (lv - (cell.level - 1) / 2) * 10;
            this.levelDotsLayer.fillStyle(16238920, 1);
            this.levelDotsLayer.lineStyle(1.5, 6042693, 1);
            this.levelDotsLayer.fillCircle(cv.x + offset, dotY, 3.6);
            this.levelDotsLayer.strokeCircle(cv.x + offset, dotY, 3.6);
          }
        }
      }
      this.hoverHighlight.clear();
      if (this.sim.screen === "playing") {
        const target = this.hoveredCell ?? { col: this.sim.cursorCol, row: this.sim.cursorRow };
        const cv = this.cellVisuals[target.row * GRID_COLS + target.col];
        if (cv) {
          const fColor = FIBER_DATA[this.draggingFiber ?? this.sim.selectedFiber].color;
          this.hoverHighlight.lineStyle(3.5, fColor, 0.95);
          this.hoverHighlight.strokeRoundedRect(
            cv.x - cv.size / 2,
            cv.y - cv.size / 2,
            cv.size,
            cv.size,
            Math.max(10, cv.size * 0.22)
          );
        }
      }
      const leftSafe = this.isCompact ? 54 : 16;
      const hudW = this.viewW - leftSafe - 16;
      const metersAreaW = Math.min(440, hudW * 0.45);
      const meterColW = metersAreaW / 2;
      const barW = Math.max(48, meterColW - 22);
      const barH = this.isCompact ? 6 : 8;
      this.meterTexts.diversity.setText(`Diversity ${this.sim.diversity}%`);
      this.meterTexts.shield.setText(`Shield ${Math.round(this.sim.shield)}%`);
      this.meterTexts.vitamins.setText(`Vitamins ${Math.round(this.sim.vitamins)}%`);
      this.meterTexts.vitality.setText(`Vitality ${Math.round(this.sim.vitality)}%`);
      this.meterBars.clear();
      const drawMeter = (x, y, pct, color) => {
        this.meterBars.fillStyle(15258309, 1);
        this.meterBars.fillRoundedRect(x, y, barW, barH, 4);
        const fillW = Math.max(0, Math.min(1, pct / 100)) * barW;
        if (fillW > 1) {
          this.meterBars.fillStyle(color, 1);
          this.meterBars.fillRoundedRect(x, y, fillW, barH, 4);
        }
      };
      const row1BarY = this.isCompact ? 20 : 26;
      const row2BarY = this.isCompact ? 44 : 56;
      drawMeter(14, row1BarY, this.sim.diversity, 4571045);
      drawMeter(14 + meterColW, row1BarY, this.sim.shield, 5677267);
      drawMeter(14, row2BarY, this.sim.vitamins, 15907147);
      drawMeter(14 + meterColW, row2BarY, this.sim.vitality, 14703741);
      const evMeta = EVENT_LABELS[this.sim.event];
      const pillColor = import_phaser.default.Display.Color.HexStringToColor(evMeta.color).color;
      const eventCenterX = metersAreaW + (hudW - metersAreaW - (this.isCompact ? 148 : 195)) * 0.52;
      const pillW = Math.max(120, Math.min(275, hudW - metersAreaW - (this.isCompact ? 168 : 220)));
      const pillH = this.isCompact ? 42 : 52;
      this.eventPillBg.clear();
      this.eventPillBg.fillStyle(pillColor, 0.94);
      this.eventPillBg.lineStyle(2.5, 4859189, 0.9);
      this.eventPillBg.fillRoundedRect(
        eventCenterX - pillW / 2,
        (this.isCompact ? 54 : 70) / 2 - pillH / 2,
        pillW,
        pillH,
        14
      );
      this.eventPillBg.strokeRoundedRect(
        eventCenterX - pillW / 2,
        (this.isCompact ? 54 : 70) / 2 - pillH / 2,
        pillW,
        pillH,
        14
      );
      const timerSec = Math.ceil(this.sim.eventTimer);
      this.eventTitleText.setText(`${evMeta.title} ${timerSec}s`);
      this.eventSubText.setText(
        this.sim.event === "antibiotic" && this.sim.eventPhase === "warning" ? "TAP BIOFILM NOW!" : evMeta.subtitle
      );
      this.scoreText.setText(`SCORE ${Math.floor(this.sim.score)}`);
      this.bloomText.setText(
        this.sim.bloomTier > 0 ? `BLOOM ${this.sim.bloomTier} (${Math.round(this.sim.bloomProgress)}%)` : `BLOOM ${Math.round(this.sim.bloomProgress)}%`
      );
      const trayH = this.isCompact ? 68 : 86;
      const energyW = this.isCompact ? 76 : 98;
      this.energyLabel.setText(`ENERGY ${Math.round(this.sim.energy)}`);
      this.energyBarGfx.clear();
      const eBarW = energyW - 10;
      this.energyBarGfx.fillStyle(15258309, 1);
      this.energyBarGfx.fillRoundedRect(15, trayH * 0.56, eBarW, 12, 6);
      this.energyBarGfx.fillStyle(4571045, 1);
      this.energyBarGfx.fillRoundedRect(
        15,
        trayH * 0.56,
        Math.max(0, Math.min(1, this.sim.energy / 100)) * eBarW,
        12,
        6
      );
      for (const fb of this.fiberButtons) {
        const selected = this.sim.selectedFiber === fb.fiber;
        const cost = this.sim.getFiberCost(fb.fiber);
        const canAfford = this.sim.energy >= cost;
        fb.costText.setText(this.sim.event === "festival" ? `${cost} E \u2605` : `${cost} E`);
        fb.bg.clear();
        fb.bg.fillStyle(selected ? 16769992 : 16775924, canAfford ? 1 : 0.6);
        fb.bg.lineStyle(selected ? 3.5 : 2, selected ? FIBER_DATA[fb.fiber].color : 13608084, 1);
        fb.bg.fillRoundedRect(-fb.width / 2, -fb.height / 2, fb.width, fb.height, 14);
        fb.bg.strokeRoundedRect(-fb.width / 2, -fb.height / 2, fb.width, fb.height, 14);
      }
      for (const ab of this.actionButtons) {
        ab.bg.clear();
        if (ab.id === "biofilm") {
          const ready = this.sim.biofilmCooldown <= 0 && this.sim.energy >= 20;
          const urgent = this.sim.event === "antibiotic" && this.sim.eventPhase === "warning";
          const fill = !ready ? 12101795 : urgent && Math.sin(t * 10) > 0 ? 15898954 : 4571045;
          ab.bg.fillStyle(fill, 1);
          ab.bg.lineStyle(2.5, 4859189, 1);
          ab.bg.fillRoundedRect(-ab.width / 2, -ab.height / 2, ab.width, ab.height, 14);
          ab.bg.strokeRoundedRect(-ab.width / 2, -ab.height / 2, ab.width, ab.height, 14);
          ab.sub.setText(this.sim.biofilmCooldown > 0 ? `${Math.ceil(this.sim.biofilmCooldown)}s` : "20 E");
        } else {
          const ready = this.sim.vitamins >= 50;
          const fill = ready ? Math.sin(t * 6) > 0 ? 16238920 : 15247416 : 12101795;
          ab.bg.fillStyle(fill, 1);
          ab.bg.lineStyle(2.5, 4859189, 1);
          ab.bg.fillRoundedRect(-ab.width / 2, -ab.height / 2, ab.width, ab.height, 14);
          ab.bg.strokeRoundedRect(-ab.width / 2, -ab.height / 2, ab.width, ab.height, 14);
          ab.sub.setText(ready ? "READY!" : `${Math.round(this.sim.vitamins)}/50%`);
        }
      }
      if (this.sim.screen === "gameover" && !this.gameOverContainer.visible) {
        saveState(SAVE_KEY, { bestScore: this.sim.bestScore });
        this.gameOverStatsText.setText(
          `Score: ${Math.floor(this.sim.score)}   \u2022   Best: ${this.sim.bestScore}
Garden Blooms: ${this.sim.bloomTier}   \u2022   SCFA Produced: ${Math.floor(this.sim.scfaTotal)}

Tip: Feed all 3 fibers for high Diversity & deploy Biofilm!`
        );
        this.gameOverContainer.setVisible(true);
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#f6c2a8",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [GardenScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVMzQlVDYy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FyZGVuU2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vc3JjL2Vjb3N5c3RlbS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYXJkZW5TY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhcmRlblNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBpZiBmb250IGxvYWRpbmcgZmFpbHMgaW4gaGVhZGxlc3MgbW9kZVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2Y2YzJhOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtHYXJkZW5TY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59XG5cbmJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FyZGVuQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBFY29zeXN0ZW1TaW0gfSBmcm9tICcuLi9lY29zeXN0ZW0nO1xuaW1wb3J0IHtcbiAgRVZFTlRfTEFCRUxTLFxuICBGSUJFUl9EQVRBLFxuICB0eXBlIEZpYmVyVHlwZSxcbiAgR1JJRF9DT0xTLFxuICBHUklEX1JPV1MsXG4gIHR5cGUgU2ltRXZlbnRGZWVkYmFjayxcbiAgU1BFQ0lFU19EQVRBLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBDZWxsVmlzdWFsIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUcmF5RmliZXJCdXR0b24ge1xuICBmaWJlcjogRmliZXJUeXBlO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGljb246IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBjb3N0VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQWN0aW9uQnV0dG9uIHtcbiAgaWQ6ICdiaW9maWxtJyB8ICd2aXRhbWluJztcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0aXRsZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN1YjogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGFydGljbGVNb3RlIHtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgU0FWRV9LRVkgPSAnbWljcm9iaWFsX2d1dF9nYXJkZW5fdjEnO1xuXG5leHBvcnQgY2xhc3MgR2FyZGVuU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgc2ltITogRWNvc3lzdGVtU2ltO1xuICBwdWJsaWMgYXVkaW8hOiBHYXJkZW5BdWRpbztcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2hpZWxkQXVyYSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBncmlkRnJhbWUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGlsZXNMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiaW9maWxtTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGV2ZWxEb3RzTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaG92ZXJIaWdobGlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYW50aWJpb3RpY092ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGJsb29tRmxhc2ghOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIHByaXZhdGUgY2VsbFZpc3VhbHM6IENlbGxWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVNb3RlW10gPSBbXTtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1ldGVyVGV4dHM6IFJlY29yZDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PiA9IHt9O1xuICBwcml2YXRlIG1ldGVyQmFycyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBldmVudFBpbGxCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBldmVudFRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGV2ZW50U3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJsb29tVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3R0b20gVHJheVxuICBwcml2YXRlIHRyYXlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRyYXlCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbmVyZ3lMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVuZXJneUJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmaWJlckJ1dHRvbnM6IFRyYXlGaWJlckJ1dHRvbltdID0gW107XG4gIHByaXZhdGUgYWN0aW9uQnV0dG9uczogQWN0aW9uQnV0dG9uW10gPSBbXTtcblxuICAvLyBEcmFnIGdob3N0XG4gIHByaXZhdGUgZHJhZ0dob3N0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRyYWdnaW5nRmliZXI6IEZpYmVyVHlwZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRDZWxsOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZ3JpZElucHV0VW5sb2NrVGltZSA9IDA7XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ2FtZU92ZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdhbWVPdmVyU3RhdHNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgZ3JpZE9yaWdpblggPSAwO1xuICBwcml2YXRlIGdyaWRPcmlnaW5ZID0gMDtcbiAgcHJpdmF0ZSBjZWxsU2l6ZSA9IDgwO1xuICBwcml2YXRlIGNlbGxHYXAgPSAxMDtcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgaXNDb21wYWN0ID0gZmFsc2U7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcblxuICAvLyBHYW1lcGFkIHBvbGxpbmdcbiAgcHJpdmF0ZSBncENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBwcmV2R3BCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBSZXNpemUgbGlzdGVuZXIgcmVmZXJlbmNlIGZvciBjbGVhbiBzaHV0ZG93blxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYXJkZW5TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2d1dF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvZ3V0X2dhcmRlbl9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21pY3JvYmVfYmlmaWRvJywgJ2Fzc2V0cy9zcHJpdGVzL21pY3JvYmVfYmlmaWRvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWljcm9iZV9sYWN0bycsICdhc3NldHMvc3ByaXRlcy9taWNyb2JlX2xhY3RvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWljcm9iZV9idXR5cm8nLCAnYXNzZXRzL3Nwcml0ZXMvbWljcm9iZV9idXR5cm8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaWNyb2JlX2Fra2VybWFuc2lhJywgJ2Fzc2V0cy9zcHJpdGVzL21pY3JvYmVfYWtrZXJtYW5zaWEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaWNyb2JlX3BhdGhvZ2VuJywgJ2Fzc2V0cy9zcHJpdGVzL21pY3JvYmVfcGF0aG9nZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcG9yZV9wb2QnLCAnYXNzZXRzL3Nwcml0ZXMvc3BvcmVfcG9kLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZmliZXJfYnViYmxlcycsICdhc3NldHMvc3ByaXRlcy9maWJlcl9idWJibGVzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IG5ldyBFY29zeXN0ZW1TaW0oKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEdhcmRlbkF1ZGlvKCk7XG4gICAgdGhpcy5jZWxsVmlzdWFscyA9IFtdO1xuICAgIHRoaXMuZmliZXJCdXR0b25zID0gW107XG4gICAgdGhpcy5hY3Rpb25CdXR0b25zID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmRyYWdnaW5nRmliZXIgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENlbGwgPSBudWxsO1xuICAgIHRoaXMuZ3JpZElucHV0VW5sb2NrVGltZSA9IDA7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZ3BDb29sZG93biA9IDA7XG4gICAgdGhpcy5wcmV2R3BCdXR0b25zID0gW107XG5cbiAgICAvLyBMb2FkIHNhdmVkIGJlc3Qgc2NvcmUgYXN5bmNocm9ub3VzbHlcbiAgICBsb2FkU3RhdGU8eyBiZXN0U2NvcmU6IG51bWJlciB9PihTQVZFX0tFWSwgeyBiZXN0U2NvcmU6IDAgfSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJykge1xuICAgICAgICB0aGlzLnNpbS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNpbS5iZXN0U2NvcmUsIHNhdmVkLmJlc3RTY29yZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2d1dF9iZycpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gU2hpZWxkIEF1cmEgJiBHcmlkIEZyYW1lICYgU2hhcmVkIENlbGwgTGF5ZXJzXG4gICAgdGhpcy5zaGllbGRBdXJhID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmdyaWRGcmFtZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy50aWxlc0xheWVyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIENyZWF0ZSA3eDUgQ2VsbCBTcHJpdGVzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbWljcm9iZV9iaWZpZG8nKS5zZXRWaXNpYmxlKGZhbHNlKS5zZXREZXB0aCg2KTtcbiAgICAgICAgdGhpcy5jZWxsVmlzdWFscy5wdXNoKHtcbiAgICAgICAgICBzcHJpdGUsXG4gICAgICAgICAgeDogMCxcbiAgICAgICAgICB5OiAwLFxuICAgICAgICAgIHNpemU6IDgwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmJpb2ZpbG1MYXllciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG4gICAgdGhpcy5sZXZlbERvdHNMYXllciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5ob3ZlckhpZ2hsaWdodCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyBTY3JlZW4gZWZmZWN0IG92ZXJsYXlzXG4gICAgdGhpcy5hbnRpYmlvdGljT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHhmMjk5NGEsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuYmxvb21GbGFzaCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHhmZmYzYjAsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgLy8gQnVpbGQgSFVELCBCb3R0b20gVHJheSwgRHJhZyBHaG9zdCwgYW5kIE92ZXJsYXlzXG4gICAgdGhpcy5idWlsZFRvcEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRCb3R0b21UcmF5KCk7XG5cbiAgICB0aGlzLmRyYWdHaG9zdCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2ZpYmVyX2J1YmJsZXMnLCAwKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0RGVwdGgoMzUpXG4gICAgICAuc2V0QWxwaGEoMC45Mik7XG5cbiAgICB0aGlzLmJ1aWxkVGl0bGVPdmVybGF5KCk7XG4gICAgdGhpcy5idWlsZEdhbWVPdmVyT3ZlcmxheSgpO1xuXG4gICAgLy8gUG9pbnRlciAmIEtleWJvYXJkIElucHV0XG4gICAgdGhpcy5zZXR1cElucHV0KCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICAgIHRoaXMub25SZXNpemVCb3VuZCA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEV4cG9zZSB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuICAgIHRoaXMuc3luY1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLnNpbS5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZS5zaW0uc3RlcChkdCk7XG4gICAgICAgICAgc2NlbmUuY29uc3VtZUZlZWRiYWNrKHRydWUpO1xuICAgICAgICB9XG4gICAgICAgIHNjZW5lLnN5bmNWaXN1YWxzKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNjZW5lLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNjZW5lLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzY2VuZS5zdGFydEdhbWVwbGF5KCk7XG4gICAgICB9LFxuICAgICAgcmVzdGFydEdhbWUoKSB7XG4gICAgICAgIHNjZW5lLnN0YXJ0R2FtZXBsYXkoKTtcbiAgICAgIH0sXG4gICAgICBmZWVkVGlsZShjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIGZpYmVyPzogRmliZXJUeXBlKSB7XG4gICAgICAgIGNvbnN0IG9rID0gc2NlbmUuc2ltLmZlZWRUaWxlKGNvbCwgcm93LCBmaWJlcik7XG4gICAgICAgIHNjZW5lLmNvbnN1bWVGZWVkYmFjayhmYWxzZSk7XG4gICAgICAgIHNjZW5lLnN5bmNWaXN1YWxzKCk7XG4gICAgICAgIHJldHVybiBvaztcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyQmlvZmlsbSgpIHtcbiAgICAgICAgY29uc3Qgb2sgPSBzY2VuZS5zaW0udHJpZ2dlckJpb2ZpbG0oKTtcbiAgICAgICAgc2NlbmUuY29uc3VtZUZlZWRiYWNrKGZhbHNlKTtcbiAgICAgICAgc2NlbmUuc3luY1Zpc3VhbHMoKTtcbiAgICAgICAgcmV0dXJuIG9rO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJWaXRhbWluUHVsc2UoKSB7XG4gICAgICAgIGNvbnN0IG9rID0gc2NlbmUuc2ltLnRyaWdnZXJWaXRhbWluUHVsc2UoKTtcbiAgICAgICAgc2NlbmUuY29uc3VtZUZlZWRiYWNrKGZhbHNlKTtcbiAgICAgICAgc2NlbmUuc3luY1Zpc3VhbHMoKTtcbiAgICAgICAgcmV0dXJuIG9rO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvcEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tZXRlckJhcnMgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZXZlbnRQaWxsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3QgbWFrZVRleHQgPSAodHh0OiBzdHJpbmcsIHNpemUgPSAxNCwgY29sb3IgPSAnIzRhMjUzNScsIGZvbnQgPSAnVmFyZWxhUm91bmQnKSA9PlxuICAgICAgdGhpcy5hZGQudGV4dCgwLCAwLCB0eHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udCxcbiAgICAgICAgZm9udFNpemU6IGAke3NpemV9cHhgLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZjdlZScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgIH0pO1xuXG4gICAgdGhpcy5tZXRlclRleHRzLmRpdmVyc2l0eSA9IG1ha2VUZXh0KCdEaXZlcnNpdHkgNDUlJywgMTMsICcjMmM2ZTYwJywgJ0xpbGl0YU9uZScpO1xuICAgIHRoaXMubWV0ZXJUZXh0cy5zaGllbGQgPSBtYWtlVGV4dCgnU2hpZWxkIDM1JScsIDEzLCAnIzMzNjY5OScsICdMaWxpdGFPbmUnKTtcbiAgICB0aGlzLm1ldGVyVGV4dHMudml0YW1pbnMgPSBtYWtlVGV4dCgnVml0YW1pbnMgMzAlJywgMTMsICcjOWM2NjE1JywgJ0xpbGl0YU9uZScpO1xuICAgIHRoaXMubWV0ZXJUZXh0cy52aXRhbGl0eSA9IG1ha2VUZXh0KCdWaXRhbGl0eSAxMDAlJywgMTMsICcjYTYzNjVhJywgJ0xpbGl0YU9uZScpO1xuXG4gICAgdGhpcy5ldmVudFRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ296eSBNdXR1YWxpc20nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjNGEyNTM1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5ldmVudFN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0ZlZWQgZGl2ZXJzZSBmaWJlcnMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjhlZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzRhMjUzNScsXG4gICAgICAgIHN0cm9rZTogJyNmZmY3ZWUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5ibG9vbVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0JMT09NIDAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM4ZjQ3NzAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMubXV0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjNGEyNTM1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbdGhpcy5tdXRlQmcsIHRoaXMubXV0ZUxhYmVsXSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldFNpemUoNDQsIDQ0KTtcbiAgICB0aGlzLm11dGVCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVMYWJlbC5zZXRUZXh0KG11dGVkID8gJ09GRicgOiAnU0ZYJyk7XG4gICAgICB0aGlzLmRyYXdNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5odWRCZyxcbiAgICAgIHRoaXMubWV0ZXJCYXJzLFxuICAgICAgdGhpcy5tZXRlclRleHRzLmRpdmVyc2l0eSxcbiAgICAgIHRoaXMubWV0ZXJUZXh0cy5zaGllbGQsXG4gICAgICB0aGlzLm1ldGVyVGV4dHMudml0YW1pbnMsXG4gICAgICB0aGlzLm1ldGVyVGV4dHMudml0YWxpdHksXG4gICAgICB0aGlzLmV2ZW50UGlsbEJnLFxuICAgICAgdGhpcy5ldmVudFRpdGxlVGV4dCxcbiAgICAgIHRoaXMuZXZlbnRTdWJUZXh0LFxuICAgICAgdGhpcy5zY29yZVRleHQsXG4gICAgICB0aGlzLmJsb29tVGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0bixcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJnLmNsZWFyKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCZy5maWxsU3R5bGUobXV0ZWQgPyAweGUwYzhjMCA6IDB4ZmZmNWU4LCAwLjk2KTtcbiAgICB0aGlzLm11dGVCZy5saW5lU3R5bGUoMi41LCAweDVjMzQ0NSwgMSk7XG4gICAgdGhpcy5tdXRlQmcuZmlsbFJvdW5kZWRSZWN0KC0yMiwgLTIwLCA0NCwgNDAsIDEyKTtcbiAgICB0aGlzLm11dGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjIsIC0yMCwgNDQsIDQwLCAxMik7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQm90dG9tVHJheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRyYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjEpO1xuICAgIHRoaXMudHJheUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmVuZXJneUJhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5lbmVyZ3lMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRU5FUkdZIDcyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMmM2ZTYwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudHJheUNvbnRhaW5lci5hZGQoW3RoaXMudHJheUJnLCB0aGlzLmVuZXJneUJhckdmeCwgdGhpcy5lbmVyZ3lMYWJlbF0pO1xuXG4gICAgY29uc3QgZmliZXJzOiBGaWJlclR5cGVbXSA9IFsnaW51bGluJywgJ3BlY3RpbicsICdzdGFyY2gnXTtcbiAgICBmb3IgKGNvbnN0IGZpYmVyIG9mIGZpYmVycykge1xuICAgICAgY29uc3QgaW5mbyA9IEZJQkVSX0RBVEFbZmliZXJdO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdmaWJlcl9idWJibGVzJywgaW5mby5mcmFtZUluZGV4KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgaW5mby5zaG9ydE5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzRhMjUzNScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgY29uc3QgY29zdFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgJHtpbmZvLmNvc3R9IEVgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzZlNDU1NScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgaWNvbiwgbGFiZWwsIGNvc3RUZXh0XSk7XG4gICAgICBjb25zdCBidG5PYmo6IFRyYXlGaWJlckJ1dHRvbiA9IHtcbiAgICAgICAgZmliZXIsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmcsXG4gICAgICAgIGljb24sXG4gICAgICAgIGxhYmVsLFxuICAgICAgICBjb3N0VGV4dCxcbiAgICAgICAgd2lkdGg6IDExMixcbiAgICAgICAgaGVpZ2h0OiA2NCxcbiAgICAgIH07XG4gICAgICB0aGlzLmZpYmVyQnV0dG9ucy5wdXNoKGJ0bk9iaik7XG4gICAgICB0aGlzLnRyYXlDb250YWluZXIuYWRkKGNvbnRhaW5lcik7XG5cbiAgICAgIGNvbnRhaW5lci5zZXRTaXplKDExMiwgNjQpO1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLnNpbS5zZWxlY3RlZEZpYmVyID0gZmliZXI7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0ZpYmVyID0gZmliZXI7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0LnNldEZyYW1lKGluZm8uZnJhbWVJbmRleCk7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0LnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgdGhpcy5kcmFnR2hvc3Quc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy5zeW5jVmlzdWFscygpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgYWN0aW9uczogQXJyYXk8eyBpZDogJ2Jpb2ZpbG0nIHwgJ3ZpdGFtaW4nOyB0aXRsZTogc3RyaW5nOyBzdWI6IHN0cmluZyB9PiA9IFtcbiAgICAgIHsgaWQ6ICdiaW9maWxtJywgdGl0bGU6ICdCaW9maWxtJywgc3ViOiAnMjAgRScgfSxcbiAgICAgIHsgaWQ6ICd2aXRhbWluJywgdGl0bGU6ICdQdWxzZSEnLCBzdWI6ICc1MCUgVml0JyB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IGFjdCBvZiBhY3Rpb25zKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC04LCBhY3QudGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzRhMjUzNScsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAyLjUsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDEyLCBhY3Quc3ViLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjhlZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbYmcsIHRpdGxlLCBzdWJdKTtcbiAgICAgIGNvbnN0IGJ0bk9iajogQWN0aW9uQnV0dG9uID0ge1xuICAgICAgICBpZDogYWN0LmlkLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJnLFxuICAgICAgICB0aXRsZSxcbiAgICAgICAgc3ViLFxuICAgICAgICB3aWR0aDogMTA4LFxuICAgICAgICBoZWlnaHQ6IDYwLFxuICAgICAgfTtcbiAgICAgIHRoaXMuYWN0aW9uQnV0dG9ucy5wdXNoKGJ0bk9iaik7XG4gICAgICB0aGlzLnRyYXlDb250YWluZXIuYWRkKGNvbnRhaW5lcik7XG5cbiAgICAgIGNvbnRhaW5lci5zZXRTaXplKDEwOCwgNjApO1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuYXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICBpZiAoYWN0LmlkID09PSAnYmlvZmlsbScpIHtcbiAgICAgICAgICB0aGlzLnNpbS50cmlnZ2VyQmlvZmlsbSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2ltLnRyaWdnZXJWaXRhbWluUHVsc2UoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmNvbnN1bWVGZWVkYmFjayhmYWxzZSk7XG4gICAgICAgIHRoaXMuc3luY1Zpc3VhbHMoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMudHJheUNvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDApO1xuICAgIHRoaXMucmVidWlsZFRpdGxlT3ZlcmxheSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRUaXRsZU92ZXJsYXkodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzAwO1xuXG4gICAgY29uc3Qgc2NyaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDNiMWEyOSwgMC4zNik7XG4gICAgc2NyaW0uc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLmFkZChzY3JpbSk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzNiwgY29tcGFjdCA/IDU0MCA6IDYyMCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAzMTAgOiA0MTApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4ZmZmN2VlLCAwLjk2KTtcbiAgICBjYXJkLmxpbmVTdHlsZSg1LCAweDVjMzQ0NSwgMSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDI4KTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyOCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMiwgMHhmMmI1OWIsIDAuOSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDgsIGN5IC0gY2FyZEggLyAyICsgOCwgY2FyZFcgLSAxNiwgY2FyZEggLSAxNiwgMjIpO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKGNhcmQpO1xuXG4gICAgY29uc3QgdGl0bGVZID0gY3kgLSBjYXJkSCAvIDIgKyAoY29tcGFjdCA/IDM4IDogNTQpO1xuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0aXRsZVksICdNSUNST0JJQUwgR1VUIEdBUkRFTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgIGZvbnRTaXplOiBgJHtjb21wYWN0ID8gMzAgOiA0Mn1weGAsXG4gICAgICAgIGNvbG9yOiAnIzRhMjUzNScsXG4gICAgICAgIHN0cm9rZTogJyNmZmRjYjgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKHRpdGxlKTtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgdGl0bGVZICsgKGNvbXBhY3QgPyAzMCA6IDQyKSxcbiAgICAgICAgJ0ZlZWQgZGl2ZXJzZSBwcmViaW90aWMgZmliZXJzIHRvIGdyb3cgYSB0aHJpdmluZyBtaWNyb2Jpb21lIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQnLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtjb21wYWN0ID8gMTQgOiAxN31weGAsXG4gICAgICAgICAgY29sb3I6ICcjNmUzZjUyJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDggfSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKHN1YnRpdGxlKTtcblxuICAgIC8vIDMtY29sdW1uIGZpYmVyIC0+IG1pY3JvYmUgdmlzdWFsIGd1aWRlXG4gICAgY29uc3Qgcm93WSA9IGN5ICsgKGNvbXBhY3QgPyAtMTQgOiA0KTtcbiAgICBjb25zdCBjb2xTcGFjaW5nID0gY2FyZFcgLyAzLjM7XG4gICAgY29uc3QgcGFpcnM6IEFycmF5PHsgZnJhbWU6IG51bWJlcjsgc3ByaXRlOiBzdHJpbmc7IGxhYmVsOiBzdHJpbmcgfT4gPSBbXG4gICAgICB7IGZyYW1lOiAwLCBzcHJpdGU6ICdtaWNyb2JlX2JpZmlkbycsIGxhYmVsOiAnSW51bGluIFx1MjE5MiBCaWZpZG8nIH0sXG4gICAgICB7IGZyYW1lOiAxLCBzcHJpdGU6ICdtaWNyb2JlX2xhY3RvJywgbGFiZWw6ICdQZWN0aW4gXHUyMTkyIExhY3RvJyB9LFxuICAgICAgeyBmcmFtZTogMiwgc3ByaXRlOiAnbWljcm9iZV9idXR5cm8nLCBsYWJlbDogJ1N0YXJjaCBcdTIxOTIgQnV0eXJvJyB9LFxuICAgIF07XG4gICAgcGFpcnMuZm9yRWFjaCgocCwgaSkgPT4ge1xuICAgICAgY29uc3QgcHggPSBjeCArIChpIC0gMSkgKiBjb2xTcGFjaW5nO1xuICAgICAgY29uc3QgcGlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBwaWxsLmZpbGxTdHlsZSgweGZlZTlkNywgMC45NSk7XG4gICAgICBwaWxsLmxpbmVTdHlsZSgyLCAweGUyYjI5OCwgMSk7XG4gICAgICBjb25zdCBwdyA9IGNvbFNwYWNpbmcgLSAxNjtcbiAgICAgIGNvbnN0IHBoID0gY29tcGFjdCA/IDc0IDogOTg7XG4gICAgICBwaWxsLmZpbGxSb3VuZGVkUmVjdChweCAtIHB3IC8gMiwgcm93WSAtIHBoIC8gMiwgcHcsIHBoLCAxNik7XG4gICAgICBwaWxsLnN0cm9rZVJvdW5kZWRSZWN0KHB4IC0gcHcgLyAyLCByb3dZIC0gcGggLyAyLCBwdywgcGgsIDE2KTtcbiAgICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKHBpbGwpO1xuXG4gICAgICBjb25zdCBpY29uU2l6ZSA9IGNvbXBhY3QgPyAzNCA6IDQ2O1xuICAgICAgY29uc3QgYnViYmxlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHB4IC0gaWNvblNpemUgKiAwLjU1LCByb3dZIC0gKGNvbXBhY3QgPyAxMCA6IDEyKSwgJ2ZpYmVyX2J1YmJsZXMnLCBwLmZyYW1lKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoaWNvblNpemUsIGljb25TaXplKTtcbiAgICAgIGNvbnN0IG1pY3JvYmUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocHggKyBpY29uU2l6ZSAqIDAuNTUsIHJvd1kgLSAoY29tcGFjdCA/IDEwIDogMTIpLCBwLnNwcml0ZSk7XG4gICAgICBjb25zdCBzY2FsZSA9IGljb25TaXplIC8gTWF0aC5tYXgobWljcm9iZS53aWR0aCwgbWljcm9iZS5oZWlnaHQpO1xuICAgICAgbWljcm9iZS5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHB4LCByb3dZICsgKGNvbXBhY3QgPyAyMCA6IDI4KSwgcC5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtjb21wYWN0ID8gMTIgOiAxNH1weGAsXG4gICAgICAgICAgY29sb3I6ICcjNGEyNTM1JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQoW2J1YmJsZSwgbWljcm9iZSwgbGJsXSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBpc0NvYXJzZSA9IHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCB0aXBDb3B5ID0gaXNDb2Fyc2VcbiAgICAgID8gJ0RyYWcgb3IgdGFwIGZpYmVycyBvbnRvIHRpbGVzIFx1MjAyMiBVc2UgQmlvZmlsbSBiZWZvcmUgQW50aWJpb3RpY3MhJ1xuICAgICAgOiAnRHJhZyBvciBjbGljayBmaWJlcnMgb250byB0aWxlcyBcdTIwMjIgVXNlIEJpb2ZpbG0gYmVmb3JlIEFudGliaW90aWNzISc7XG4gICAgY29uc3QgdGlwID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCByb3dZICsgKGNvbXBhY3QgPyA1NCA6IDc0KSwgdGlwQ29weSwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQnLFxuICAgICAgICBmb250U2l6ZTogYCR7Y29tcGFjdCA/IDEyIDogMTR9cHhgLFxuICAgICAgICBjb2xvcjogJyM3YTRiNWQnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDQ0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKHRpcCk7XG5cbiAgICAvLyBTdGFydCBDVEEgQnV0dG9uXG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAyMjAgOiAyNjA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0OCA6IDU2O1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIIC8gMiAtIChjb21wYWN0ID8gMzggOiA0OCk7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGJ0blkpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKGhvdmVyID8gMHg0NWJmYTUgOiAweDU2Y2ZiOCwgMSk7XG4gICAgICBidG5CZy5saW5lU3R5bGUoMy41LCAweDRhMjUzNSwgMSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE4KTtcbiAgICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxOCk7XG4gICAgfTtcbiAgICBkcmF3QnRuKGZhbHNlKTtcbiAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQVJUIEdBUkRFTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgIGZvbnRTaXplOiBgJHtjb21wYWN0ID8gMjIgOiAyNn1weGAsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMzMzU5NTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHN0YXJ0QnRuLmFkZChbYnRuQmcsIGJ0blR4dF0pO1xuICAgIHN0YXJ0QnRuLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgc3RhcnRCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdCdG4odHJ1ZSkpO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhd0J0bihmYWxzZSkpO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuc3RhcnRHYW1lcGxheSgpKTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKHN0YXJ0QnRuKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFZpc2libGUodGhpcy5zaW0uc2NyZWVuID09PSAndGl0bGUnKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0Mik7XG4gICAgdGhpcy5yZWJ1aWxkR2FtZU92ZXJPdmVybGF5KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEdhbWVPdmVyT3ZlcmxheSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MDA7XG4gICAgY29uc3Qgc2NyaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDNiMWEyOSwgMC41KTtcbiAgICBzY3JpbS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuYWRkKHNjcmltKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDQwLCBjb21wYWN0ID8gNDQwIDogNDkwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGggLSAzNiwgY29tcGFjdCA/IDI3MCA6IDMzMCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHhmZmY3ZWUsIDAuOTcpO1xuICAgIGNhcmQubGluZVN0eWxlKDUsIDB4NWMzNDQ1LCAxKTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjYpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDI2KTtcbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLmFkZChjYXJkKTtcblxuICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggLyAyICsgKGNvbXBhY3QgPyAzOCA6IDQ4KSwgJ0dBUkRFTiBORUVEUyBDQVJFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6IGAke2NvbXBhY3QgPyAyOCA6IDM0fXB4YCxcbiAgICAgICAgY29sb3I6ICcjYTYzNjVhJyxcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZTNkMScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5hZGQoaGVhZGluZyk7XG5cbiAgICB0aGlzLmdhbWVPdmVyU3RhdHNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDQsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCcsXG4gICAgICAgIGZvbnRTaXplOiBgJHtjb21wYWN0ID8gMTUgOiAxOH1weGAsXG4gICAgICAgIGNvbG9yOiAnIzRhMjUzNScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuYWRkKHRoaXMuZ2FtZU92ZXJTdGF0c1RleHQpO1xuXG4gICAgY29uc3QgYnRuVyA9IDIyMDtcbiAgICBjb25zdCBidG5IID0gNTA7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyA0MCA6IDQ4KTtcbiAgICBjb25zdCByZXRyeUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgYnRuWSk7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJ0bkJnLmZpbGxTdHlsZSgweGY0OGM1YiwgMSk7XG4gICAgYnRuQmcubGluZVN0eWxlKDMuNSwgMHg0YTI1MzUsIDEpO1xuICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTYpO1xuICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxNik7XG4gICAgY29uc3QgYnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQTEFOVCBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyM1YzM0NDUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMuNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcmV0cnlCdG4uYWRkKFtidG5CZywgYnRuVHh0XSk7XG4gICAgcmV0cnlCdG4uc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICByZXRyeUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcmV0cnlCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zdGFydEdhbWVwbGF5KCkpO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuYWRkKHJldHJ5QnRuKTtcblxuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuc2V0VmlzaWJsZSh0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdtaWNyb2JlX2dyb3cnLCB7IHZvbHVtZTogMC43IH0pO1xuICAgIHRoaXMuc2ltLnJlc2V0KCdwbGF5aW5nJyk7XG4gICAgdGhpcy5ncmlkSW5wdXRVbmxvY2tUaW1lID0gdGhpcy50aW1lLm5vdyArIDE4MDtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zeW5jVmlzdWFscygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ0ZpYmVyKSB7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0LnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuaG92ZXJlZENlbGwgPSB0aGlzLnNjcmVlblRvR3JpZChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2NyZWVuVG9HcmlkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nRmliZXIpIHtcbiAgICAgICAgY29uc3QgZHJvcHBlZEZpYmVyID0gdGhpcy5kcmFnZ2luZ0ZpYmVyO1xuICAgICAgICB0aGlzLmRyYWdnaW5nRmliZXIgPSBudWxsO1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgaWYgKGNlbGwpIHtcbiAgICAgICAgICB0aGlzLnNpbS5mZWVkVGlsZShjZWxsLmNvbCwgY2VsbC5yb3csIGRyb3BwZWRGaWJlcik7XG4gICAgICAgICAgdGhpcy5jb25zdW1lRmVlZGJhY2soZmFsc2UpO1xuICAgICAgICAgIHRoaXMuc3luY1Zpc3VhbHMoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMudGltZS5ub3cgPCB0aGlzLmdyaWRJbnB1dFVubG9ja1RpbWUpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nRmliZXIpIHJldHVybjtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLnNjcmVlblRvR3JpZChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBpZiAoY2VsbCkge1xuICAgICAgICB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgdGhpcy5zaW0uZmVlZFRpbGUoY2VsbC5jb2wsIGNlbGwucm93LCB0aGlzLnNpbS5zZWxlY3RlZEZpYmVyKTtcbiAgICAgICAgdGhpcy5jb25zdW1lRmVlZGJhY2soZmFsc2UpO1xuICAgICAgICB0aGlzLnN5bmNWaXN1YWxzKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZXBsYXkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZXBsYXkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChldi5rZXkgPT09ICcxJykgdGhpcy5zaW0uc2VsZWN0ZWRGaWJlciA9ICdpbnVsaW4nO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicpIHRoaXMuc2ltLnNlbGVjdGVkRmliZXIgPSAncGVjdGluJztcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzMnKSB0aGlzLnNpbS5zZWxlY3RlZEZpYmVyID0gJ3N0YXJjaCc7XG4gICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5QicgfHwgZXYuY29kZSA9PT0gJ0tleVEnKSB7XG4gICAgICAgIHRoaXMuc2ltLnRyaWdnZXJCaW9maWxtKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZUZlZWRiYWNrKGZhbHNlKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleVYnIHx8IGV2LmNvZGUgPT09ICdLZXlFJykge1xuICAgICAgICB0aGlzLnNpbS50cmlnZ2VyVml0YW1pblB1bHNlKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZUZlZWRiYWNrKGZhbHNlKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZXYuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgIHRoaXMuc2ltLmN1cnNvckNvbCA9IE1hdGgubWF4KDAsIHRoaXMuc2ltLmN1cnNvckNvbCAtIDEpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQXJyb3dSaWdodCcgfHwgZXYuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICAgIHRoaXMuc2ltLmN1cnNvckNvbCA9IE1hdGgubWluKEdSSURfQ09MUyAtIDEsIHRoaXMuc2ltLmN1cnNvckNvbCArIDEpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQXJyb3dVcCcgfHwgZXYuY29kZSA9PT0gJ0tleVcnKSB7XG4gICAgICAgIHRoaXMuc2ltLmN1cnNvclJvdyA9IE1hdGgubWF4KDAsIHRoaXMuc2ltLmN1cnNvclJvdyAtIDEpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQXJyb3dEb3duJyB8fCBldi5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgICAgdGhpcy5zaW0uY3Vyc29yUm93ID0gTWF0aC5taW4oR1JJRF9ST1dTIC0gMSwgdGhpcy5zaW0uY3Vyc29yUm93ICsgMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICB0aGlzLnNpbS5mZWVkVGlsZSh0aGlzLnNpbS5jdXJzb3JDb2wsIHRoaXMuc2ltLmN1cnNvclJvdywgdGhpcy5zaW0uc2VsZWN0ZWRGaWJlcik7XG4gICAgICAgIHRoaXMuY29uc3VtZUZlZWRiYWNrKGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1Zpc3VhbHMoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9HcmlkKHg6IG51bWJlciwgeTogbnVtYmVyKTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB8IG51bGwge1xuICAgIGNvbnN0IHN0ZXAgPSB0aGlzLmNlbGxTaXplICsgdGhpcy5jZWxsR2FwO1xuICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3IoKHggLSB0aGlzLmdyaWRPcmlnaW5YKSAvIHN0ZXApO1xuICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoKHkgLSB0aGlzLmdyaWRPcmlnaW5ZKSAvIHN0ZXApO1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSBHUklEX0NPTFMgfHwgcm93IDwgMCB8fCByb3cgPj0gR1JJRF9ST1dTKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBsb2NhbFggPSB4IC0gKHRoaXMuZ3JpZE9yaWdpblggKyBjb2wgKiBzdGVwKTtcbiAgICBjb25zdCBsb2NhbFkgPSB5IC0gKHRoaXMuZ3JpZE9yaWdpblkgKyByb3cgKiBzdGVwKTtcbiAgICBpZiAobG9jYWxYID4gdGhpcy5jZWxsU2l6ZSB8fCBsb2NhbFkgPiB0aGlzLmNlbGxTaXplKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjb2wsIHJvdyB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHcpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgzMDAsIGgpO1xuICAgIHRoaXMuaXNDb21wYWN0ID0gdGhpcy52aWV3SCA8IDUwMCB8fCB0aGlzLnZpZXdXIDwgNzYwO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh0aGlzLnZpZXdXIC8gMjA0OCwgdGhpcy52aWV3SCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gRnVsbC1zY3JlZW4gZWZmZWN0IG92ZXJsYXlzXG4gICAgdGhpcy5hbnRpYmlvdGljT3ZlcmxheS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMuYmxvb21GbGFzaC5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgLy8gVG9wIEhVRCBkaW1lbnNpb25zXG4gICAgY29uc3QgdG9wU2FmZSA9IDEwO1xuICAgIGNvbnN0IGxlZnRTYWZlID0gdGhpcy5pc0NvbXBhY3QgPyA1NCA6IDE2OyAvLyBjbGVhciBob3N0IFBsYXkgbWVudSBvbiBwaG9uZXNcbiAgICBjb25zdCByaWdodFNhZmUgPSAxNjtcbiAgICBjb25zdCBodWRIID0gdGhpcy5pc0NvbXBhY3QgPyA1NCA6IDcwO1xuICAgIGNvbnN0IGh1ZFcgPSB0aGlzLnZpZXdXIC0gbGVmdFNhZmUgLSByaWdodFNhZmU7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRQb3NpdGlvbihsZWZ0U2FmZSwgdG9wU2FmZSk7XG4gICAgdGhpcy5odWRCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFN0eWxlKDB4ZmZmN2VlLCAwLjkpO1xuICAgIHRoaXMuaHVkQmcubGluZVN0eWxlKDMsIDB4NWMzNDQ1LCAwLjk1KTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCBodWRXLCBodWRILCAxOCk7XG4gICAgdGhpcy5odWRCZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCBodWRXLCBodWRILCAxOCk7XG5cbiAgICAvLyBNZXRlcnMgb24gbGVmdCBzaWRlIG9mIHRvcCBIVUQgKHVwIHRvIH40NiUgd2lkdGgpXG4gICAgY29uc3QgbWV0ZXJzQXJlYVcgPSBNYXRoLm1pbig0NDAsIGh1ZFcgKiAwLjQ1KTtcbiAgICBjb25zdCBtZXRlckNvbFcgPSBtZXRlcnNBcmVhVyAvIDI7XG4gICAgY29uc3QgZm9udFNpemUgPSB0aGlzLmlzQ29tcGFjdCA/IDExIDogMTM7XG4gICAgdGhpcy5tZXRlclRleHRzLmRpdmVyc2l0eS5zZXRGb250U2l6ZShmb250U2l6ZSkuc2V0UG9zaXRpb24oMTQsIHRoaXMuaXNDb21wYWN0ID8gNSA6IDgpO1xuICAgIHRoaXMubWV0ZXJUZXh0cy5zaGllbGQuc2V0Rm9udFNpemUoZm9udFNpemUpLnNldFBvc2l0aW9uKDE0ICsgbWV0ZXJDb2xXLCB0aGlzLmlzQ29tcGFjdCA/IDUgOiA4KTtcbiAgICB0aGlzLm1ldGVyVGV4dHMudml0YW1pbnMuc2V0Rm9udFNpemUoZm9udFNpemUpLnNldFBvc2l0aW9uKDE0LCB0aGlzLmlzQ29tcGFjdCA/IDI5IDogMzgpO1xuICAgIHRoaXMubWV0ZXJUZXh0cy52aXRhbGl0eS5zZXRGb250U2l6ZShmb250U2l6ZSkuc2V0UG9zaXRpb24oMTQgKyBtZXRlckNvbFcsIHRoaXMuaXNDb21wYWN0ID8gMjkgOiAzOCk7XG5cbiAgICAvLyBFdmVudCBwaWxsIGluIGNlbnRlci1yaWdodFxuICAgIGNvbnN0IGV2ZW50Q2VudGVyWCA9IG1ldGVyc0FyZWFXICsgKGh1ZFcgLSBtZXRlcnNBcmVhVyAtICh0aGlzLmlzQ29tcGFjdCA/IDE0OCA6IDE5NSkpICogMC41MjtcbiAgICB0aGlzLmV2ZW50VGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAxMyA6IDE2KVxuICAgICAgLnNldFBvc2l0aW9uKGV2ZW50Q2VudGVyWCwgdGhpcy5pc0NvbXBhY3QgPyAxOSA6IDI0KTtcbiAgICB0aGlzLmV2ZW50U3ViVGV4dFxuICAgICAgLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gMTAgOiAxMilcbiAgICAgIC5zZXRQb3NpdGlvbihldmVudENlbnRlclgsIHRoaXMuaXNDb21wYWN0ID8gMzcgOiA0Nik7XG4gICAgdGhpcy5ldmVudFN1YlRleHQuc2V0VmlzaWJsZShodWRXID4gNTYwKTtcblxuICAgIC8vIFNjb3JlICsgTXV0ZSBvbiByaWdodFxuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbihodWRXIC0gMzAsIGh1ZEggLyAyKTtcbiAgICB0aGlzLmRyYXdNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5zY29yZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/IDE1IDogMTkpXG4gICAgICAuc2V0UG9zaXRpb24oaHVkVyAtIDYyLCB0aGlzLmlzQ29tcGFjdCA/IDE4IDogMjMpO1xuICAgIHRoaXMuYmxvb21UZXh0XG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAxMSA6IDEzKVxuICAgICAgLnNldFBvc2l0aW9uKGh1ZFcgLSA2MiwgdGhpcy5pc0NvbXBhY3QgPyAzOCA6IDQ3KTtcblxuICAgIC8vIEJvdHRvbSBUcmF5XG4gICAgY29uc3QgdHJheUggPSB0aGlzLmlzQ29tcGFjdCA/IDY4IDogODY7XG4gICAgY29uc3QgdHJheVcgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gMjQsIDc2MCk7XG4gICAgY29uc3QgdHJheVggPSAodGhpcy52aWV3VyAtIHRyYXlXKSAvIDI7XG4gICAgY29uc3QgdHJheVkgPSB0aGlzLnZpZXdIIC0gdHJheUggLSAxMDtcbiAgICB0aGlzLnRyYXlDb250YWluZXIuc2V0UG9zaXRpb24odHJheVgsIHRyYXlZKTtcblxuICAgIHRoaXMudHJheUJnLmNsZWFyKCk7XG4gICAgdGhpcy50cmF5QmcuZmlsbFN0eWxlKDB4ZmZmN2VlLCAwLjkyKTtcbiAgICB0aGlzLnRyYXlCZy5saW5lU3R5bGUoMywgMHg1YzM0NDUsIDAuOTUpO1xuICAgIHRoaXMudHJheUJnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCB0cmF5VywgdHJheUgsIDIwKTtcbiAgICB0aGlzLnRyYXlCZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCB0cmF5VywgdHJheUgsIDIwKTtcblxuICAgIC8vIExheSBvdXQgRW5lcmd5IGdhdWdlICsgMyBGaWJlciBidXR0b25zICsgMiBBY3Rpb24gYnV0dG9ucyBpbnNpZGUgdHJheVxuICAgIGNvbnN0IGlubmVyUGFkID0gMTA7XG4gICAgY29uc3QgZW5lcmd5VyA9IHRoaXMuaXNDb21wYWN0ID8gNzYgOiA5ODtcbiAgICBjb25zdCBnYXAgPSB0aGlzLmlzQ29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCByZW1haW5pbmdXID0gdHJheVcgLSBpbm5lclBhZCAqIDIgLSBlbmVyZ3lXIC0gZ2FwICogNTtcbiAgICBjb25zdCBidG5XID0gTWF0aC5mbG9vcihyZW1haW5pbmdXIC8gNSk7XG4gICAgY29uc3QgYnRuSCA9IHRyYXlIIC0gMTQ7XG5cbiAgICB0aGlzLmVuZXJneUxhYmVsXG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAxMiA6IDE0KVxuICAgICAgLnNldFBvc2l0aW9uKGlubmVyUGFkICsgZW5lcmd5VyAvIDIsIHRyYXlIICogMC4zNCk7XG5cbiAgICBsZXQgY3Vyc29yWCA9IGlubmVyUGFkICsgZW5lcmd5VyArIGdhcDtcbiAgICBmb3IgKGNvbnN0IGZiIG9mIHRoaXMuZmliZXJCdXR0b25zKSB7XG4gICAgICBmYi53aWR0aCA9IGJ0blc7XG4gICAgICBmYi5oZWlnaHQgPSBidG5IO1xuICAgICAgZmIuY29udGFpbmVyLnNldFBvc2l0aW9uKGN1cnNvclggKyBidG5XIC8gMiwgdHJheUggLyAyKTtcbiAgICAgIGZiLmNvbnRhaW5lci5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICAgICAgY29uc3QgaWNvblN6ID0gTWF0aC5taW4oYnRuSCAtIDE2LCBidG5XICogMC40Mik7XG4gICAgICBmYi5pY29uLnNldERpc3BsYXlTaXplKGljb25TeiwgaWNvblN6KS5zZXRQb3NpdGlvbigtYnRuVyAqIDAuMjUsIDApO1xuICAgICAgZmIubGFiZWxcbiAgICAgICAgLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gMTIgOiAxNSlcbiAgICAgICAgLnNldFBvc2l0aW9uKGJ0blcgKiAwLjE2LCAtOSk7XG4gICAgICBmYi5jb3N0VGV4dFxuICAgICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAxMCA6IDEyKVxuICAgICAgICAuc2V0UG9zaXRpb24oYnRuVyAqIDAuMTYsIDExKTtcbiAgICAgIGN1cnNvclggKz0gYnRuVyArIGdhcDtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGFiIG9mIHRoaXMuYWN0aW9uQnV0dG9ucykge1xuICAgICAgYWIud2lkdGggPSBidG5XO1xuICAgICAgYWIuaGVpZ2h0ID0gYnRuSDtcbiAgICAgIGFiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjdXJzb3JYICsgYnRuVyAvIDIsIHRyYXlIIC8gMik7XG4gICAgICBhYi5jb250YWluZXIuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICAgIGFiLnRpdGxlLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gMTMgOiAxNSkuc2V0UG9zaXRpb24oMCwgLTkpO1xuICAgICAgYWIuc3ViLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gMTAgOiAxMikuc2V0UG9zaXRpb24oMCwgMTEpO1xuICAgICAgY3Vyc29yWCArPSBidG5XICsgZ2FwO1xuICAgIH1cblxuICAgIC8vIENlbnRlciA3eDUgR3JpZCBiZXR3ZWVuIEhVRCBhbmQgVHJheVxuICAgIGNvbnN0IHBsYXlUb3AgPSB0b3BTYWZlICsgaHVkSCArIDE0O1xuICAgIGNvbnN0IHBsYXlCb3R0b20gPSB0cmF5WSAtIDE0O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE0MCwgcGxheUJvdHRvbSAtIHBsYXlUb3ApO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgdGhpcy52aWV3VyAtIDQ0KTtcblxuICAgIHRoaXMuY2VsbEdhcCA9IHRoaXMuaXNDb21wYWN0ID8gNiA6IDEwO1xuICAgIGNvbnN0IG1heENlbGxXID0gTWF0aC5mbG9vcigoYXZhaWxXIC0gdGhpcy5jZWxsR2FwICogKEdSSURfQ09MUyAtIDEpKSAvIEdSSURfQ09MUyk7XG4gICAgY29uc3QgbWF4Q2VsbEggPSBNYXRoLmZsb29yKChhdmFpbEggLSB0aGlzLmNlbGxHYXAgKiAoR1JJRF9ST1dTIC0gMSkpIC8gR1JJRF9ST1dTKTtcbiAgICB0aGlzLmNlbGxTaXplID0gTWF0aC5tYXgoMzYsIE1hdGgubWluKDkyLCBtYXhDZWxsVywgbWF4Q2VsbEgpKTtcblxuICAgIGNvbnN0IHRvdGFsR3JpZFcgPSBHUklEX0NPTFMgKiB0aGlzLmNlbGxTaXplICsgKEdSSURfQ09MUyAtIDEpICogdGhpcy5jZWxsR2FwO1xuICAgIGNvbnN0IHRvdGFsR3JpZEggPSBHUklEX1JPV1MgKiB0aGlzLmNlbGxTaXplICsgKEdSSURfUk9XUyAtIDEpICogdGhpcy5jZWxsR2FwO1xuICAgIHRoaXMuZ3JpZE9yaWdpblggPSBNYXRoLmZsb29yKCh0aGlzLnZpZXdXIC0gdG90YWxHcmlkVykgLyAyKTtcbiAgICB0aGlzLmdyaWRPcmlnaW5ZID0gTWF0aC5mbG9vcihwbGF5VG9wICsgKGF2YWlsSCAtIHRvdGFsR3JpZEgpIC8gMik7XG5cbiAgICAvLyBEcmF3IGdhcmRlbiBiZWQgZnJhbWVcbiAgICB0aGlzLmdyaWRGcmFtZS5jbGVhcigpO1xuICAgIHRoaXMuZ3JpZEZyYW1lLmZpbGxTdHlsZSgweGZmZTdkNiwgMC40OCk7XG4gICAgdGhpcy5ncmlkRnJhbWUubGluZVN0eWxlKDMuNSwgMHg4YTRmNjEsIDAuNTUpO1xuICAgIHRoaXMuZ3JpZEZyYW1lLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuZ3JpZE9yaWdpblggLSAxNCxcbiAgICAgIHRoaXMuZ3JpZE9yaWdpblkgLSAxNCxcbiAgICAgIHRvdGFsR3JpZFcgKyAyOCxcbiAgICAgIHRvdGFsR3JpZEggKyAyOCxcbiAgICAgIDI2XG4gICAgKTtcbiAgICB0aGlzLmdyaWRGcmFtZS5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuZ3JpZE9yaWdpblggLSAxNCxcbiAgICAgIHRoaXMuZ3JpZE9yaWdpblkgLSAxNCxcbiAgICAgIHRvdGFsR3JpZFcgKyAyOCxcbiAgICAgIHRvdGFsR3JpZEggKyAyOCxcbiAgICAgIDI2XG4gICAgKTtcblxuICAgIC8vIFBvc2l0aW9uIGFsbCBjZWxscyBhbmQgZHJhdyBzaGFyZWQgdGlsZXNMYXllclxuICAgIHRoaXMudGlsZXNMYXllci5jbGVhcigpO1xuICAgIHRoaXMudGlsZXNMYXllci5maWxsU3R5bGUoMHhmZmY1ZWIsIDAuNzIpO1xuICAgIHRoaXMudGlsZXNMYXllci5saW5lU3R5bGUoMiwgMHhkNDlhODksIDAuNzUpO1xuICAgIGNvbnN0IHRpbGVSYWRpdXMgPSBNYXRoLm1heCgxMCwgdGhpcy5jZWxsU2l6ZSAqIDAuMjIpO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY3YgPSB0aGlzLmNlbGxWaXN1YWxzW3IgKiBHUklEX0NPTFMgKyBjXTtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMuZ3JpZE9yaWdpblggKyBjICogKHRoaXMuY2VsbFNpemUgKyB0aGlzLmNlbGxHYXApICsgdGhpcy5jZWxsU2l6ZSAvIDI7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLmdyaWRPcmlnaW5ZICsgciAqICh0aGlzLmNlbGxTaXplICsgdGhpcy5jZWxsR2FwKSArIHRoaXMuY2VsbFNpemUgLyAyO1xuICAgICAgICBjdi54ID0geDtcbiAgICAgICAgY3YueSA9IHk7XG4gICAgICAgIGN2LnNpemUgPSB0aGlzLmNlbGxTaXplO1xuICAgICAgICBjdi5zcHJpdGUuc2V0UG9zaXRpb24oeCwgeSk7XG5cbiAgICAgICAgdGhpcy50aWxlc0xheWVyLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgICAgICB4IC0gdGhpcy5jZWxsU2l6ZSAvIDIsXG4gICAgICAgICAgeSAtIHRoaXMuY2VsbFNpemUgLyAyLFxuICAgICAgICAgIHRoaXMuY2VsbFNpemUsXG4gICAgICAgICAgdGhpcy5jZWxsU2l6ZSxcbiAgICAgICAgICB0aWxlUmFkaXVzXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMudGlsZXNMYXllci5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICB4IC0gdGhpcy5jZWxsU2l6ZSAvIDIsXG4gICAgICAgICAgeSAtIHRoaXMuY2VsbFNpemUgLyAyLFxuICAgICAgICAgIHRoaXMuY2VsbFNpemUsXG4gICAgICAgICAgdGhpcy5jZWxsU2l6ZSxcbiAgICAgICAgICB0aWxlUmFkaXVzXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmFnR2hvc3Quc2V0RGlzcGxheVNpemUodGhpcy5jZWxsU2l6ZSAqIDAuNzUsIHRoaXMuY2VsbFNpemUgKiAwLjc1KTtcblxuICAgIC8vIFJlYnVpbGQgb3ZlcmxheXMgc28gdGhleSBmaXQgY2xlYW5seSBvbiByZXNpemVcbiAgICB0aGlzLnJlYnVpbGRUaXRsZU92ZXJsYXkodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5yZWJ1aWxkR2FtZU92ZXJPdmVybGF5KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMuc3luY1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIGlmICghdGhpcy5pc1BhdXNlZCkge1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgICB0aGlzLmNvbnN1bWVGZWVkYmFjayhmYWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMuc3luY1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yID09PSAndW5kZWZpbmVkJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IGdwID0gcGFkcz8uWzBdO1xuICAgIGlmICghZ3ApIHJldHVybjtcblxuICAgIGlmICh0aGlzLmdwQ29vbGRvd24gPiAwKSB0aGlzLmdwQ29vbGRvd24gLT0gZHQ7XG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihncC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMucHJldkdwQnV0dG9uc1tpZHhdO1xuXG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWVwbGF5KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGF4ID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgYXkgPSBncC5heGVzWzFdID8/IDA7XG4gICAgICBpZiAodGhpcy5ncENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgaWYgKGF4IDwgLTAuNSB8fCBwcmVzc2VkKDE0KSkge1xuICAgICAgICAgIHRoaXMuc2ltLmN1cnNvckNvbCA9IE1hdGgubWF4KDAsIHRoaXMuc2ltLmN1cnNvckNvbCAtIDEpO1xuICAgICAgICAgIHRoaXMuZ3BDb29sZG93biA9IDAuMTY7XG4gICAgICAgIH0gZWxzZSBpZiAoYXggPiAwLjUgfHwgcHJlc3NlZCgxNSkpIHtcbiAgICAgICAgICB0aGlzLnNpbS5jdXJzb3JDb2wgPSBNYXRoLm1pbihHUklEX0NPTFMgLSAxLCB0aGlzLnNpbS5jdXJzb3JDb2wgKyAxKTtcbiAgICAgICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjE2O1xuICAgICAgICB9IGVsc2UgaWYgKGF5IDwgLTAuNSB8fCBwcmVzc2VkKDEyKSkge1xuICAgICAgICAgIHRoaXMuc2ltLmN1cnNvclJvdyA9IE1hdGgubWF4KDAsIHRoaXMuc2ltLmN1cnNvclJvdyAtIDEpO1xuICAgICAgICAgIHRoaXMuZ3BDb29sZG93biA9IDAuMTY7XG4gICAgICAgIH0gZWxzZSBpZiAoYXkgPiAwLjUgfHwgcHJlc3NlZCgxMykpIHtcbiAgICAgICAgICB0aGlzLnNpbS5jdXJzb3JSb3cgPSBNYXRoLm1pbihHUklEX1JPV1MgLSAxLCB0aGlzLnNpbS5jdXJzb3JSb3cgKyAxKTtcbiAgICAgICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjE2O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb25zdCBvcmRlcjogRmliZXJUeXBlW10gPSBbJ2ludWxpbicsICdwZWN0aW4nLCAnc3RhcmNoJ107XG4gICAgICBpZiAoanVzdFByZXNzZWQoNCkpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gKG9yZGVyLmluZGV4T2YodGhpcy5zaW0uc2VsZWN0ZWRGaWJlcikgKyAyKSAlIDM7XG4gICAgICAgIHRoaXMuc2ltLnNlbGVjdGVkRmliZXIgPSBvcmRlcltpZHhdO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCg1KSkge1xuICAgICAgICBjb25zdCBpZHggPSAob3JkZXIuaW5kZXhPZih0aGlzLnNpbS5zZWxlY3RlZEZpYmVyKSArIDEpICUgMztcbiAgICAgICAgdGhpcy5zaW0uc2VsZWN0ZWRGaWJlciA9IG9yZGVyW2lkeF07XG4gICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgIHRoaXMuc2ltLmZlZWRUaWxlKHRoaXMuc2ltLmN1cnNvckNvbCwgdGhpcy5zaW0uY3Vyc29yUm93LCB0aGlzLnNpbS5zZWxlY3RlZEZpYmVyKTtcbiAgICAgICAgdGhpcy5jb25zdW1lRmVlZGJhY2soZmFsc2UpO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgyKSkge1xuICAgICAgICB0aGlzLnNpbS50cmlnZ2VyQmlvZmlsbSgpO1xuICAgICAgICB0aGlzLmNvbnN1bWVGZWVkYmFjayhmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDMpKSB7XG4gICAgICAgIHRoaXMuc2ltLnRyaWdnZXJWaXRhbWluUHVsc2UoKTtcbiAgICAgICAgdGhpcy5jb25zdW1lRmVlZGJhY2soZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucHJldkdwQnV0dG9ucyA9IGdwLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25zdW1lRmVlZGJhY2soc2lsZW50OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbXMgPSB0aGlzLnNpbS5kcmFpbkZlZWRiYWNrKCk7XG4gICAgZm9yIChjb25zdCBmYiBvZiBpdGVtcykge1xuICAgICAgaWYgKHNpbGVudCkgY29udGludWU7XG4gICAgICB0aGlzLmhhbmRsZUZlZWRiYWNrKGZiKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUZlZWRiYWNrKGZiOiBTaW1FdmVudEZlZWRiYWNrKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID1cbiAgICAgIGZiLmNvbCAhPT0gdW5kZWZpbmVkICYmIGZiLnJvdyAhPT0gdW5kZWZpbmVkXG4gICAgICAgID8gdGhpcy5jZWxsVmlzdWFsc1tmYi5yb3cgKiBHUklEX0NPTFMgKyBmYi5jb2xdXG4gICAgICAgIDogeyB4OiB0aGlzLnZpZXdXIC8gMiwgeTogdGhpcy52aWV3SCAvIDIgfTtcblxuICAgIGlmIChmYi50eXBlID09PSAnZmVlZCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYnViYmxlX3BvcCcpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgMHg1ZmQzYmMsIDcpO1xuICAgIH0gZWxzZSBpZiAoZmIudHlwZSA9PT0gJ2dyb3cnIHx8IGZiLnR5cGUgPT09ICd0cmF2ZWxlcl9hcnJpdmUnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ21pY3JvYmVfZ3JvdycpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgMHhmN2M5NDgsIDEyKTtcbiAgICB9IGVsc2UgaWYgKGZiLnR5cGUgPT09ICdjcm93ZF9vdXQnIHx8IGZiLnR5cGUgPT09ICdzaGllbGRfemFwJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdwYXRob2dlbl96YXAnKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChwb3MueCwgcG9zLnksIDB4NWZkM2JjLCAxMik7XG4gICAgfSBlbHNlIGlmIChmYi50eXBlID09PSAnYmlvZmlsbScpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2hpZWxkX3B1bHNlJyk7XG4gICAgICB0aGlzLnNwYXduUmluZ1dhdmUodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCAweDVmZDNiYyk7XG4gICAgfSBlbHNlIGlmIChmYi50eXBlID09PSAndml0YW1pbl9wdWxzZScpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2hpZWxkX3B1bHNlJywgeyByYXRlOiAxLjE1IH0pO1xuICAgICAgdGhpcy5zcGF3blJpbmdXYXZlKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMiwgMHhmN2M5NDgpO1xuICAgIH0gZWxzZSBpZiAoZmIudHlwZSA9PT0gJ2Jsb29tJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdibG9vbV9mYW5mYXJlJyk7XG4gICAgICB0aGlzLnRyaWdnZXJCbG9vbUNlbGVicmF0aW9uKCk7XG4gICAgfSBlbHNlIGlmIChmYi50eXBlID09PSAnYW50aWJpb3RpY193YXJuJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdhbnRpYmlvdGljX3dhcm4nKTtcbiAgICB9IGVsc2UgaWYgKGZiLnR5cGUgPT09ICdhbnRpYmlvdGljX2hpdCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3BvcmVfcmVzdCcpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5hbnRpYmlvdGljT3ZlcmxheSxcbiAgICAgICAgYWxwaGE6IHsgZnJvbTogMC40MiwgdG86IDAgfSxcbiAgICAgICAgZHVyYXRpb246IDc1MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKGZiLnR5cGUgPT09ICdzcG9yZV93YWtlJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdtaWNyb2JlX2dyb3cnLCB7IHJhdGU6IDEuMTIgfSk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QocG9zLngsIHBvcy55LCAweGY3Yzk0OCwgOCk7XG4gICAgfSBlbHNlIGlmIChmYi50eXBlID09PSAnc3BvcmVfZW50ZXInKSB7XG4gICAgICB0aGlzLnNwYXduQnVyc3QocG9zLngsIHBvcy55LCAweGU2YTgyZSwgNSk7XG4gICAgfSBlbHNlIGlmIChmYi50eXBlID09PSAncG9sbGVuX2Jvb3N0Jykge1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgMHhmN2Q3NjgsIDYpO1xuICAgIH1cblxuICAgIGlmIChmYi50ZXh0KSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHBvcy54LCBwb3MueSAtIDEyLCBmYi50ZXh0LCBmYi5jb2xvciA/PyAnIzRhMjUzNScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtZXNzYWdlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUnLFxuICAgICAgICBmb250U2l6ZTogdGhpcy5pc0NvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjZmZmN2VlJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMwKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICBhbHBoYTogeyBmcm9tOiAxLCB0bzogMCB9LFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BkID0gMzUgKyBNYXRoLnJhbmRvbSgpICogNjU7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMyArIE1hdGgucmFuZG9tKCkgKiAzLCBjb2xvciwgMC45KS5zZXREZXB0aCgyNik7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgZ2Z4OiBkb3QsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDE1LFxuICAgICAgICBsaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyxcbiAgICAgICAgbWF4TGlmZTogMC44NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SaW5nV2F2ZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMjQpLnNldFN0cm9rZVN0eWxlKDYsIGNvbG9yLCAwLjkpLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlOiB7IGZyb206IDEsIHRvOiAxOCB9LFxuICAgICAgYWxwaGE6IHsgZnJvbTogMC45LCB0bzogMCB9LFxuICAgICAgZHVyYXRpb246IDcyMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQmxvb21DZWxlYnJhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5ibG9vbUZsYXNoLFxuICAgICAgYWxwaGE6IHsgZnJvbTogMC41LCB0bzogMCB9LFxuICAgICAgZHVyYXRpb246IDkwMCxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgIH0pO1xuICAgIHRoaXMuc3Bhd25SaW5nV2F2ZSh0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIsIDB4ZjdjOTQ4KTtcbiAgICB0aGlzLnNwYXduUmluZ1dhdmUodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCAweDVmZDNiYyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCByeCA9IHRoaXMuZ3JpZE9yaWdpblggKyBNYXRoLnJhbmRvbSgpICogKEdSSURfQ09MUyAqICh0aGlzLmNlbGxTaXplICsgdGhpcy5jZWxsR2FwKSk7XG4gICAgICBjb25zdCByeSA9IHRoaXMuZ3JpZE9yaWdpblkgKyBNYXRoLnJhbmRvbSgpICogKEdSSURfUk9XUyAqICh0aGlzLmNlbGxTaXplICsgdGhpcy5jZWxsR2FwKSk7XG4gICAgICBjb25zdCBwYWxldHRlID0gWzB4NWZkM2JjLCAweGY3Yzk0OCwgMHhlNjZhOWUsIDB4YjE4NWU4XTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChyeCwgcnksIHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSwgMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEFtYmllbnQgcG9sbGVuIGZsdXJyeSBtb3RlcyBkdXJpbmcgcG9sbGVuL2Zlc3RpdmFsIGV2ZW50c1xuICAgIGlmIChcbiAgICAgIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAodGhpcy5zaW0uZXZlbnQgPT09ICdwb2xsZW4nIHx8IHRoaXMuc2ltLmV2ZW50ID09PSAnZmVzdGl2YWwnKSAmJlxuICAgICAgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgMzYgJiZcbiAgICAgIE1hdGgucmFuZG9tKCkgPCBkdCAqIDhcbiAgICApIHtcbiAgICAgIGNvbnN0IGNvbG9yID0gdGhpcy5zaW0uZXZlbnQgPT09ICdwb2xsZW4nID8gMHhmN2Q3NjggOiAweDVmZDNiYztcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoTWF0aC5yYW5kb20oKSAqIHRoaXMudmlld1csIC0xMCwgMyArIE1hdGgucmFuZG9tKCkgKiAyLjUsIGNvbG9yLCAwLjg1KVxuICAgICAgICAuc2V0RGVwdGgoMTgpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIGdmeDogZG90LFxuICAgICAgICB2eDogLTE4ICsgTWF0aC5yYW5kb20oKSAqIDM2LFxuICAgICAgICB2eTogMzggKyBNYXRoLnJhbmRvbSgpICogMzQsXG4gICAgICAgIGxpZmU6IDMuNSxcbiAgICAgICAgbWF4TGlmZTogMy41LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgcC5nZnguZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC5nZngueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLmdmeC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuZ2Z4LnNldEFscGhhKE1hdGgubWluKDEsIHAubGlmZSAvIHAubWF4TGlmZSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuc2ltLmVsYXBzZWQ7XG5cbiAgICAvLyAxLiBJbW11bmUgRGVmZW5zZSBTaGllbGQgYXVyYSByaW5nIGFyb3VuZCB0aGUgZ2FyZGVuXG4gICAgdGhpcy5zaGllbGRBdXJhLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2ltLnNoaWVsZCA+PSA0NSkge1xuICAgICAgY29uc3QgdG90YWxHcmlkVyA9IEdSSURfQ09MUyAqIHRoaXMuY2VsbFNpemUgKyAoR1JJRF9DT0xTIC0gMSkgKiB0aGlzLmNlbGxHYXA7XG4gICAgICBjb25zdCB0b3RhbEdyaWRIID0gR1JJRF9ST1dTICogdGhpcy5jZWxsU2l6ZSArIChHUklEX1JPV1MgLSAxKSAqIHRoaXMuY2VsbEdhcDtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odCAqIDMuMik7XG4gICAgICBjb25zdCBzdHJlbmd0aCA9ICh0aGlzLnNpbS5zaGllbGQgLSA0MCkgLyA2MDtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4yMiArIHN0cmVuZ3RoICogMC40NSArIHB1bHNlICogMC4xNTtcbiAgICAgIHRoaXMuc2hpZWxkQXVyYS5saW5lU3R5bGUoNSArIHB1bHNlICogMywgMHg1ZmQzYmMsIGFscGhhKTtcbiAgICAgIHRoaXMuc2hpZWxkQXVyYS5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgdGhpcy5ncmlkT3JpZ2luWCAtIDIwLFxuICAgICAgICB0aGlzLmdyaWRPcmlnaW5ZIC0gMjAsXG4gICAgICAgIHRvdGFsR3JpZFcgKyA0MCxcbiAgICAgICAgdG90YWxHcmlkSCArIDQwLFxuICAgICAgICAzMlxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBBbnRpYmlvdGljIHdhcm5pbmcgZ2VudGxlIGFtYmVyIHRpbnRcbiAgICBpZiAodGhpcy5zaW0uZXZlbnQgPT09ICdhbnRpYmlvdGljJyAmJiB0aGlzLnNpbS5ldmVudFBoYXNlID09PSAnd2FybmluZycpIHtcbiAgICAgIGNvbnN0IHdhcm5QdWxzZSA9IDAuMDggKyAwLjA4ICogTWF0aC5zaW4odCAqIDcpO1xuICAgICAgdGhpcy5hbnRpYmlvdGljT3ZlcmxheS5zZXRBbHBoYSh3YXJuUHVsc2UpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hbnRpYmlvdGljT3ZlcmxheS5hbHBoYSA+IDAuMDEgJiYgIXRoaXMudHdlZW5zLmlzVHdlZW5pbmcodGhpcy5hbnRpYmlvdGljT3ZlcmxheSkpIHtcbiAgICAgIHRoaXMuYW50aWJpb3RpY092ZXJsYXkuc2V0QWxwaGEoMCk7XG4gICAgfVxuXG4gICAgLy8gMi4gU3luYyBhbGwgMzUgZ3JpZCBjZWxscyB1c2luZyBzaGFyZWQgYmlvZmlsbUxheWVyIGFuZCBsZXZlbERvdHNMYXllclxuICAgIHRoaXMuYmlvZmlsbUxheWVyLmNsZWFyKCk7XG4gICAgdGhpcy5sZXZlbERvdHNMYXllci5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNpbS5jZWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2ltLmNlbGxzW2ldO1xuICAgICAgY29uc3QgY3YgPSB0aGlzLmNlbGxWaXN1YWxzW2ldO1xuXG4gICAgICBpZiAoY2VsbC5pc1Nwb3JlKSB7XG4gICAgICAgIGN2LnNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBpZiAoY3Yuc3ByaXRlLnRleHR1cmUua2V5ICE9PSAnc3BvcmVfcG9kJykge1xuICAgICAgICAgIGN2LnNwcml0ZS5zZXRUZXh0dXJlKCdzcG9yZV9wb2QnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IChjdi5zaXplICogMC42OCkgLyAyNTY7XG4gICAgICAgIGNvbnN0IGJvYiA9IDEgKyAwLjA1ICogTWF0aC5zaW4odCAqIDMgKyBpKTtcbiAgICAgICAgY3Yuc3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSAqIGJvYiwgYmFzZVNjYWxlIC8gYm9iKTtcbiAgICAgICAgY3Yuc3ByaXRlLnNldFBvc2l0aW9uKGN2LngsIGN2LnkpO1xuICAgICAgICBjdi5zcHJpdGUuc2V0QW5nbGUoMCk7XG5cbiAgICAgICAgLy8gQW1iZXIgc3BvcmUgaGFsb1xuICAgICAgICB0aGlzLmJpb2ZpbG1MYXllci5saW5lU3R5bGUoMi41LCAweGYyYjk0YiwgMC43NSk7XG4gICAgICAgIHRoaXMuYmlvZmlsbUxheWVyLnN0cm9rZUNpcmNsZShjdi54LCBjdi55LCBjdi5zaXplICogMC4zNik7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWNlbGwuc3BlY2llcykge1xuICAgICAgICBjdi5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzcEluZm8gPSBTUEVDSUVTX0RBVEFbY2VsbC5zcGVjaWVzXTtcbiAgICAgIGN2LnNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgaWYgKGN2LnNwcml0ZS50ZXh0dXJlLmtleSAhPT0gc3BJbmZvLnRleHR1cmVLZXkpIHtcbiAgICAgICAgY3Yuc3ByaXRlLnNldFRleHR1cmUoc3BJbmZvLnRleHR1cmVLZXkpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxldmVsTXVsdCA9IGNlbGwuc3BlY2llcyA9PT0gJ3BhdGhvZ2VuJyA/IDAuNzggOiAwLjY0ICsgY2VsbC5sZXZlbCAqIDAuMTE7XG4gICAgICBjb25zdCBtYXhEaW0gPSBNYXRoLm1heChjdi5zcHJpdGUud2lkdGgsIGN2LnNwcml0ZS5oZWlnaHQpIHx8IDI1NjtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IChjdi5zaXplICogbGV2ZWxNdWx0KSAvIG1heERpbTtcbiAgICAgIGNvbnN0IHdvYmJsZVBoYXNlID0gdCAqIChjZWxsLnNwZWNpZXMgPT09ICdwYXRob2dlbicgPyA2LjIgOiAzLjIpICsgaSAqIDAuNztcbiAgICAgIGNvbnN0IHNxdWFzaFggPSAxICsgMC4wNSAqIE1hdGguc2luKHdvYmJsZVBoYXNlKTtcbiAgICAgIGNvbnN0IHNxdWFzaFkgPSAxIC0gMC4wNCAqIE1hdGguc2luKHdvYmJsZVBoYXNlKTtcbiAgICAgIGN2LnNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiBzcXVhc2hYLCBiYXNlU2NhbGUgKiBzcXVhc2hZKTtcbiAgICAgIGN2LnNwcml0ZS5zZXRQb3NpdGlvbihjdi54LCBjdi55ICsgTWF0aC5zaW4od29iYmxlUGhhc2UgKiAwLjgpICogMi41KTtcbiAgICAgIGN2LnNwcml0ZS5zZXRBbmdsZShcbiAgICAgICAgY2VsbC5zcGVjaWVzID09PSAncGF0aG9nZW4nXG4gICAgICAgICAgPyBNYXRoLnNpbih3b2JibGVQaGFzZSkgKiA2XG4gICAgICAgICAgOiBNYXRoLnNpbih3b2JibGVQaGFzZSAqIDAuNSkgKiAzLjVcbiAgICAgICk7XG5cbiAgICAgIC8vIEJpb2ZpbG0gcHJvdGVjdGl2ZSB0cmFuc2x1Y2VudCByaW5nXG4gICAgICBpZiAoY2VsbC5iaW9maWxtID4gNSkge1xuICAgICAgICBjb25zdCBiQWxwaGEgPSBNYXRoLm1pbigwLjg1LCAwLjI1ICsgKGNlbGwuYmlvZmlsbSAvIDEwMCkgKiAwLjYpO1xuICAgICAgICB0aGlzLmJpb2ZpbG1MYXllci5maWxsU3R5bGUoMHg3ZWYyZGMsIGJBbHBoYSAqIDAuMjIpO1xuICAgICAgICB0aGlzLmJpb2ZpbG1MYXllci5saW5lU3R5bGUoMywgMHg0YWQ2YmQsIGJBbHBoYSk7XG4gICAgICAgIHRoaXMuYmlvZmlsbUxheWVyLmZpbGxDaXJjbGUoY3YueCwgY3YueSwgY3Yuc2l6ZSAqIDAuNDIpO1xuICAgICAgICB0aGlzLmJpb2ZpbG1MYXllci5zdHJva2VDaXJjbGUoY3YueCwgY3YueSwgY3Yuc2l6ZSAqIDAuNDIpO1xuICAgICAgfVxuXG4gICAgICAvLyBMZXZlbCBzdGFycy9kb3RzIGZvciBiZW5lZmljaWFsIGNvbG9uaWVzXG4gICAgICBpZiAoY2VsbC5zcGVjaWVzICE9PSAncGF0aG9nZW4nICYmIGNlbGwubGV2ZWwgPiAwKSB7XG4gICAgICAgIGNvbnN0IGRvdFkgPSBjdi55ICsgY3Yuc2l6ZSAqIDAuMzY7XG4gICAgICAgIGZvciAobGV0IGx2ID0gMDsgbHYgPCBjZWxsLmxldmVsOyBsdisrKSB7XG4gICAgICAgICAgY29uc3Qgb2Zmc2V0ID0gKGx2IC0gKGNlbGwubGV2ZWwgLSAxKSAvIDIpICogMTA7XG4gICAgICAgICAgdGhpcy5sZXZlbERvdHNMYXllci5maWxsU3R5bGUoMHhmN2M5NDgsIDEpO1xuICAgICAgICAgIHRoaXMubGV2ZWxEb3RzTGF5ZXIubGluZVN0eWxlKDEuNSwgMHg1YzM0NDUsIDEpO1xuICAgICAgICAgIHRoaXMubGV2ZWxEb3RzTGF5ZXIuZmlsbENpcmNsZShjdi54ICsgb2Zmc2V0LCBkb3RZLCAzLjYpO1xuICAgICAgICAgIHRoaXMubGV2ZWxEb3RzTGF5ZXIuc3Ryb2tlQ2lyY2xlKGN2LnggKyBvZmZzZXQsIGRvdFksIDMuNik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBIb3ZlciAvIGN1cnNvciBoaWdobGlnaHRcbiAgICB0aGlzLmhvdmVySGlnaGxpZ2h0LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmhvdmVyZWRDZWxsID8/IHsgY29sOiB0aGlzLnNpbS5jdXJzb3JDb2wsIHJvdzogdGhpcy5zaW0uY3Vyc29yUm93IH07XG4gICAgICBjb25zdCBjdiA9IHRoaXMuY2VsbFZpc3VhbHNbdGFyZ2V0LnJvdyAqIEdSSURfQ09MUyArIHRhcmdldC5jb2xdO1xuICAgICAgaWYgKGN2KSB7XG4gICAgICAgIGNvbnN0IGZDb2xvciA9IEZJQkVSX0RBVEFbdGhpcy5kcmFnZ2luZ0ZpYmVyID8/IHRoaXMuc2ltLnNlbGVjdGVkRmliZXJdLmNvbG9yO1xuICAgICAgICB0aGlzLmhvdmVySGlnaGxpZ2h0LmxpbmVTdHlsZSgzLjUsIGZDb2xvciwgMC45NSk7XG4gICAgICAgIHRoaXMuaG92ZXJIaWdobGlnaHQuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgICAgY3YueCAtIGN2LnNpemUgLyAyLFxuICAgICAgICAgIGN2LnkgLSBjdi5zaXplIC8gMixcbiAgICAgICAgICBjdi5zaXplLFxuICAgICAgICAgIGN2LnNpemUsXG4gICAgICAgICAgTWF0aC5tYXgoMTAsIGN2LnNpemUgKiAwLjIyKVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFVwZGF0ZSBUb3AgSFVEIG1ldGVycyAmIGJhcnNcbiAgICBjb25zdCBsZWZ0U2FmZSA9IHRoaXMuaXNDb21wYWN0ID8gNTQgOiAxNjtcbiAgICBjb25zdCBodWRXID0gdGhpcy52aWV3VyAtIGxlZnRTYWZlIC0gMTY7XG4gICAgY29uc3QgbWV0ZXJzQXJlYVcgPSBNYXRoLm1pbig0NDAsIGh1ZFcgKiAwLjQ1KTtcbiAgICBjb25zdCBtZXRlckNvbFcgPSBtZXRlcnNBcmVhVyAvIDI7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWF4KDQ4LCBtZXRlckNvbFcgLSAyMik7XG4gICAgY29uc3QgYmFySCA9IHRoaXMuaXNDb21wYWN0ID8gNiA6IDg7XG5cbiAgICB0aGlzLm1ldGVyVGV4dHMuZGl2ZXJzaXR5LnNldFRleHQoYERpdmVyc2l0eSAke3RoaXMuc2ltLmRpdmVyc2l0eX0lYCk7XG4gICAgdGhpcy5tZXRlclRleHRzLnNoaWVsZC5zZXRUZXh0KGBTaGllbGQgJHtNYXRoLnJvdW5kKHRoaXMuc2ltLnNoaWVsZCl9JWApO1xuICAgIHRoaXMubWV0ZXJUZXh0cy52aXRhbWlucy5zZXRUZXh0KGBWaXRhbWlucyAke01hdGgucm91bmQodGhpcy5zaW0udml0YW1pbnMpfSVgKTtcbiAgICB0aGlzLm1ldGVyVGV4dHMudml0YWxpdHkuc2V0VGV4dChgVml0YWxpdHkgJHtNYXRoLnJvdW5kKHRoaXMuc2ltLnZpdGFsaXR5KX0lYCk7XG5cbiAgICB0aGlzLm1ldGVyQmFycy5jbGVhcigpO1xuICAgIGNvbnN0IGRyYXdNZXRlciA9ICh4OiBudW1iZXIsIHk6IG51bWJlciwgcGN0OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMubWV0ZXJCYXJzLmZpbGxTdHlsZSgweGU4ZDJjNSwgMSk7XG4gICAgICB0aGlzLm1ldGVyQmFycy5maWxsUm91bmRlZFJlY3QoeCwgeSwgYmFyVywgYmFySCwgNCk7XG4gICAgICBjb25zdCBmaWxsVyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHBjdCAvIDEwMCkpICogYmFyVztcbiAgICAgIGlmIChmaWxsVyA+IDEpIHtcbiAgICAgICAgdGhpcy5tZXRlckJhcnMuZmlsbFN0eWxlKGNvbG9yLCAxKTtcbiAgICAgICAgdGhpcy5tZXRlckJhcnMuZmlsbFJvdW5kZWRSZWN0KHgsIHksIGZpbGxXLCBiYXJILCA0KTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGNvbnN0IHJvdzFCYXJZID0gdGhpcy5pc0NvbXBhY3QgPyAyMCA6IDI2O1xuICAgIGNvbnN0IHJvdzJCYXJZID0gdGhpcy5pc0NvbXBhY3QgPyA0NCA6IDU2O1xuICAgIGRyYXdNZXRlcigxNCwgcm93MUJhclksIHRoaXMuc2ltLmRpdmVyc2l0eSwgMHg0NWJmYTUpO1xuICAgIGRyYXdNZXRlcigxNCArIG1ldGVyQ29sVywgcm93MUJhclksIHRoaXMuc2ltLnNoaWVsZCwgMHg1NmEwZDMpO1xuICAgIGRyYXdNZXRlcigxNCwgcm93MkJhclksIHRoaXMuc2ltLnZpdGFtaW5zLCAweGYyYjk0Yik7XG4gICAgZHJhd01ldGVyKDE0ICsgbWV0ZXJDb2xXLCByb3cyQmFyWSwgdGhpcy5zaW0udml0YWxpdHksIDB4ZTA1YzdkKTtcblxuICAgIC8vIEV2ZW50IFBpbGxcbiAgICBjb25zdCBldk1ldGEgPSBFVkVOVF9MQUJFTFNbdGhpcy5zaW0uZXZlbnRdO1xuICAgIGNvbnN0IHBpbGxDb2xvciA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkhleFN0cmluZ1RvQ29sb3IoZXZNZXRhLmNvbG9yKS5jb2xvcjtcbiAgICBjb25zdCBldmVudENlbnRlclggPSBtZXRlcnNBcmVhVyArIChodWRXIC0gbWV0ZXJzQXJlYVcgLSAodGhpcy5pc0NvbXBhY3QgPyAxNDggOiAxOTUpKSAqIDAuNTI7XG4gICAgY29uc3QgcGlsbFcgPSBNYXRoLm1heCgxMjAsIE1hdGgubWluKDI3NSwgaHVkVyAtIG1ldGVyc0FyZWFXIC0gKHRoaXMuaXNDb21wYWN0ID8gMTY4IDogMjIwKSkpO1xuICAgIGNvbnN0IHBpbGxIID0gdGhpcy5pc0NvbXBhY3QgPyA0MiA6IDUyO1xuICAgIHRoaXMuZXZlbnRQaWxsQmcuY2xlYXIoKTtcbiAgICB0aGlzLmV2ZW50UGlsbEJnLmZpbGxTdHlsZShwaWxsQ29sb3IsIDAuOTQpO1xuICAgIHRoaXMuZXZlbnRQaWxsQmcubGluZVN0eWxlKDIuNSwgMHg0YTI1MzUsIDAuOSk7XG4gICAgdGhpcy5ldmVudFBpbGxCZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICBldmVudENlbnRlclggLSBwaWxsVyAvIDIsXG4gICAgICAodGhpcy5pc0NvbXBhY3QgPyA1NCA6IDcwKSAvIDIgLSBwaWxsSCAvIDIsXG4gICAgICBwaWxsVyxcbiAgICAgIHBpbGxILFxuICAgICAgMTRcbiAgICApO1xuICAgIHRoaXMuZXZlbnRQaWxsQmcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICBldmVudENlbnRlclggLSBwaWxsVyAvIDIsXG4gICAgICAodGhpcy5pc0NvbXBhY3QgPyA1NCA6IDcwKSAvIDIgLSBwaWxsSCAvIDIsXG4gICAgICBwaWxsVyxcbiAgICAgIHBpbGxILFxuICAgICAgMTRcbiAgICApO1xuICAgIGNvbnN0IHRpbWVyU2VjID0gTWF0aC5jZWlsKHRoaXMuc2ltLmV2ZW50VGltZXIpO1xuICAgIHRoaXMuZXZlbnRUaXRsZVRleHQuc2V0VGV4dChgJHtldk1ldGEudGl0bGV9ICR7dGltZXJTZWN9c2ApO1xuICAgIHRoaXMuZXZlbnRTdWJUZXh0LnNldFRleHQoXG4gICAgICB0aGlzLnNpbS5ldmVudCA9PT0gJ2FudGliaW90aWMnICYmIHRoaXMuc2ltLmV2ZW50UGhhc2UgPT09ICd3YXJuaW5nJ1xuICAgICAgICA/ICdUQVAgQklPRklMTSBOT1chJ1xuICAgICAgICA6IGV2TWV0YS5zdWJ0aXRsZVxuICAgICk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke01hdGguZmxvb3IodGhpcy5zaW0uc2NvcmUpfWApO1xuICAgIHRoaXMuYmxvb21UZXh0LnNldFRleHQoXG4gICAgICB0aGlzLnNpbS5ibG9vbVRpZXIgPiAwXG4gICAgICAgID8gYEJMT09NICR7dGhpcy5zaW0uYmxvb21UaWVyfSAoJHtNYXRoLnJvdW5kKHRoaXMuc2ltLmJsb29tUHJvZ3Jlc3MpfSUpYFxuICAgICAgICA6IGBCTE9PTSAke01hdGgucm91bmQodGhpcy5zaW0uYmxvb21Qcm9ncmVzcyl9JWBcbiAgICApO1xuXG4gICAgLy8gNS4gVXBkYXRlIEJvdHRvbSBUcmF5XG4gICAgY29uc3QgdHJheUggPSB0aGlzLmlzQ29tcGFjdCA/IDY4IDogODY7XG4gICAgY29uc3QgZW5lcmd5VyA9IHRoaXMuaXNDb21wYWN0ID8gNzYgOiA5ODtcbiAgICB0aGlzLmVuZXJneUxhYmVsLnNldFRleHQoYEVORVJHWSAke01hdGgucm91bmQodGhpcy5zaW0uZW5lcmd5KX1gKTtcbiAgICB0aGlzLmVuZXJneUJhckdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGVCYXJXID0gZW5lcmd5VyAtIDEwO1xuICAgIHRoaXMuZW5lcmd5QmFyR2Z4LmZpbGxTdHlsZSgweGU4ZDJjNSwgMSk7XG4gICAgdGhpcy5lbmVyZ3lCYXJHZnguZmlsbFJvdW5kZWRSZWN0KDE1LCB0cmF5SCAqIDAuNTYsIGVCYXJXLCAxMiwgNik7XG4gICAgdGhpcy5lbmVyZ3lCYXJHZnguZmlsbFN0eWxlKDB4NDViZmE1LCAxKTtcbiAgICB0aGlzLmVuZXJneUJhckdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICAxNSxcbiAgICAgIHRyYXlIICogMC41NixcbiAgICAgIE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMuc2ltLmVuZXJneSAvIDEwMCkpICogZUJhclcsXG4gICAgICAxMixcbiAgICAgIDZcbiAgICApO1xuXG4gICAgZm9yIChjb25zdCBmYiBvZiB0aGlzLmZpYmVyQnV0dG9ucykge1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLnNpbS5zZWxlY3RlZEZpYmVyID09PSBmYi5maWJlcjtcbiAgICAgIGNvbnN0IGNvc3QgPSB0aGlzLnNpbS5nZXRGaWJlckNvc3QoZmIuZmliZXIpO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5zaW0uZW5lcmd5ID49IGNvc3Q7XG4gICAgICBmYi5jb3N0VGV4dC5zZXRUZXh0KHRoaXMuc2ltLmV2ZW50ID09PSAnZmVzdGl2YWwnID8gYCR7Y29zdH0gRSBcdTI2MDVgIDogYCR7Y29zdH0gRWApO1xuXG4gICAgICBmYi5iZy5jbGVhcigpO1xuICAgICAgZmIuYmcuZmlsbFN0eWxlKHNlbGVjdGVkID8gMHhmZmUzYzggOiAweGZmZmFmNCwgY2FuQWZmb3JkID8gMSA6IDAuNik7XG4gICAgICBmYi5iZy5saW5lU3R5bGUoc2VsZWN0ZWQgPyAzLjUgOiAyLCBzZWxlY3RlZCA/IEZJQkVSX0RBVEFbZmIuZmliZXJdLmNvbG9yIDogMHhjZmE0OTQsIDEpO1xuICAgICAgZmIuYmcuZmlsbFJvdW5kZWRSZWN0KC1mYi53aWR0aCAvIDIsIC1mYi5oZWlnaHQgLyAyLCBmYi53aWR0aCwgZmIuaGVpZ2h0LCAxNCk7XG4gICAgICBmYi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtZmIud2lkdGggLyAyLCAtZmIuaGVpZ2h0IC8gMiwgZmIud2lkdGgsIGZiLmhlaWdodCwgMTQpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYWIgb2YgdGhpcy5hY3Rpb25CdXR0b25zKSB7XG4gICAgICBhYi5iZy5jbGVhcigpO1xuICAgICAgaWYgKGFiLmlkID09PSAnYmlvZmlsbScpIHtcbiAgICAgICAgY29uc3QgcmVhZHkgPSB0aGlzLnNpbS5iaW9maWxtQ29vbGRvd24gPD0gMCAmJiB0aGlzLnNpbS5lbmVyZ3kgPj0gMjA7XG4gICAgICAgIGNvbnN0IHVyZ2VudCA9IHRoaXMuc2ltLmV2ZW50ID09PSAnYW50aWJpb3RpYycgJiYgdGhpcy5zaW0uZXZlbnRQaGFzZSA9PT0gJ3dhcm5pbmcnO1xuICAgICAgICBjb25zdCBmaWxsID0gIXJlYWR5ID8gMHhiOGE4YTMgOiB1cmdlbnQgJiYgTWF0aC5zaW4odCAqIDEwKSA+IDAgPyAweGYyOTk0YSA6IDB4NDViZmE1O1xuICAgICAgICBhYi5iZy5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgICAgIGFiLmJnLmxpbmVTdHlsZSgyLjUsIDB4NGEyNTM1LCAxKTtcbiAgICAgICAgYWIuYmcuZmlsbFJvdW5kZWRSZWN0KC1hYi53aWR0aCAvIDIsIC1hYi5oZWlnaHQgLyAyLCBhYi53aWR0aCwgYWIuaGVpZ2h0LCAxNCk7XG4gICAgICAgIGFiLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC1hYi53aWR0aCAvIDIsIC1hYi5oZWlnaHQgLyAyLCBhYi53aWR0aCwgYWIuaGVpZ2h0LCAxNCk7XG4gICAgICAgIGFiLnN1Yi5zZXRUZXh0KHRoaXMuc2ltLmJpb2ZpbG1Db29sZG93biA+IDAgPyBgJHtNYXRoLmNlaWwodGhpcy5zaW0uYmlvZmlsbUNvb2xkb3duKX1zYCA6ICcyMCBFJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCByZWFkeSA9IHRoaXMuc2ltLnZpdGFtaW5zID49IDUwO1xuICAgICAgICBjb25zdCBmaWxsID0gcmVhZHkgPyAoTWF0aC5zaW4odCAqIDYpID4gMCA/IDB4ZjdjOTQ4IDogMHhlOGE4MzgpIDogMHhiOGE4YTM7XG4gICAgICAgIGFiLmJnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICAgICAgYWIuYmcubGluZVN0eWxlKDIuNSwgMHg0YTI1MzUsIDEpO1xuICAgICAgICBhYi5iZy5maWxsUm91bmRlZFJlY3QoLWFiLndpZHRoIC8gMiwgLWFiLmhlaWdodCAvIDIsIGFiLndpZHRoLCBhYi5oZWlnaHQsIDE0KTtcbiAgICAgICAgYWIuYmcuc3Ryb2tlUm91bmRlZFJlY3QoLWFiLndpZHRoIC8gMiwgLWFiLmhlaWdodCAvIDIsIGFiLndpZHRoLCBhYi5oZWlnaHQsIDE0KTtcbiAgICAgICAgYWIuc3ViLnNldFRleHQocmVhZHkgPyAnUkVBRFkhJyA6IGAke01hdGgucm91bmQodGhpcy5zaW0udml0YW1pbnMpfS81MCVgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBHYW1lIE92ZXIgdHJhbnNpdGlvbiBjaGVja1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgIXRoaXMuZ2FtZU92ZXJDb250YWluZXIudmlzaWJsZSkge1xuICAgICAgc2F2ZVN0YXRlKFNBVkVfS0VZLCB7IGJlc3RTY29yZTogdGhpcy5zaW0uYmVzdFNjb3JlIH0pO1xuICAgICAgdGhpcy5nYW1lT3ZlclN0YXRzVGV4dC5zZXRUZXh0KFxuICAgICAgICBgU2NvcmU6ICR7TWF0aC5mbG9vcih0aGlzLnNpbS5zY29yZSl9ICAgXHUyMDIyICAgQmVzdDogJHt0aGlzLnNpbS5iZXN0U2NvcmV9XFxuYCArXG4gICAgICAgICAgYEdhcmRlbiBCbG9vbXM6ICR7dGhpcy5zaW0uYmxvb21UaWVyfSAgIFx1MjAyMiAgIFNDRkEgUHJvZHVjZWQ6ICR7TWF0aC5mbG9vcih0aGlzLnNpbS5zY2ZhVG90YWwpfVxcblxcbmAgK1xuICAgICAgICAgIGBUaXA6IEZlZWQgYWxsIDMgZmliZXJzIGZvciBoaWdoIERpdmVyc2l0eSAmIGRlcGxveSBCaW9maWxtIWBcbiAgICAgICk7XG4gICAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdidWJibGVfcG9wJ1xuICB8ICdtaWNyb2JlX2dyb3cnXG4gIHwgJ3NoaWVsZF9wdWxzZSdcbiAgfCAnYW50aWJpb3RpY193YXJuJ1xuICB8ICdibG9vbV9mYW5mYXJlJ1xuICB8ICdwYXRob2dlbl96YXAnXG4gIHwgJ3Nwb3JlX3Jlc3QnXG4gIHwgJ3VpX2NsaWNrJztcblxuY29uc3QgQVVESU9fVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NvenlfZ2FyZGVuLm1wMycsXG4gIGJ1YmJsZV9wb3A6ICdhc3NldHMvYXVkaW8vYnViYmxlX3BvcC53YXYnLFxuICBtaWNyb2JlX2dyb3c6ICdhc3NldHMvYXVkaW8vbWljcm9iZV9ncm93LndhdicsXG4gIHNoaWVsZF9wdWxzZTogJ2Fzc2V0cy9hdWRpby9zaGllbGRfcHVsc2Uud2F2JyxcbiAgYW50aWJpb3RpY193YXJuOiAnYXNzZXRzL2F1ZGlvL2FudGliaW90aWNfd2Fybi53YXYnLFxuICBibG9vbV9mYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL2Jsb29tX2ZhbmZhcmUud2F2JyxcbiAgcGF0aG9nZW5femFwOiAnYXNzZXRzL2F1ZGlvL3BhdGhvZ2VuX3phcC53YXYnLFxuICBzcG9yZV9yZXN0OiAnYXNzZXRzL2F1ZGlvL3Nwb3JlX3Jlc3Qud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBHYXJkZW5BdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdtaWNyb2JpYWxfZ3V0X2dhcmRlbl9tdXRlJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1nci51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKEFVRElPX1RSQUNLUyk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gdW5sb2NrIHJlamVjdGlvbnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC42NSxcbiAgICAgIHJhdGU6IG9wdHM/LnJhdGUgPz8gMSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDYsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImV4cG9ydCB0eXBlIEJlbmVmaWNpYWxTcGVjaWVzID0gJ2JpZmlkbycgfCAnbGFjdG8nIHwgJ2J1dHlybycgfCAnYWtrZXJtYW5zaWEnO1xuZXhwb3J0IHR5cGUgTWljcm9iZVNwZWNpZXMgPSBCZW5lZmljaWFsU3BlY2llcyB8ICdwYXRob2dlbic7XG5leHBvcnQgdHlwZSBGaWJlclR5cGUgPSAnaW51bGluJyB8ICdwZWN0aW4nIHwgJ3N0YXJjaCc7XG5leHBvcnQgdHlwZSBTY3JlZW5TdGF0ZSA9ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgdHlwZSBFY29zeXN0ZW1FdmVudFR5cGUgPVxuICB8ICdjYWxtJ1xuICB8ICdmZXN0aXZhbCdcbiAgfCAncG9sbGVuJ1xuICB8ICd0cmF2ZWxlcidcbiAgfCAnc3VnYXJfd2F2ZSdcbiAgfCAnYW50aWJpb3RpYyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3BlY2llc0luZm8ge1xuICBpZDogTWljcm9iZVNwZWNpZXM7XG4gIG5hbWU6IHN0cmluZztcbiAgc2hvcnROYW1lOiBzdHJpbmc7XG4gIHRleHR1cmVLZXk6IHN0cmluZztcbiAgcHJlZmVycmVkRmliZXI6IEZpYmVyVHlwZSB8ICdhbnknIHwgbnVsbDtcbiAgY29sb3I6IG51bWJlcjtcbiAgaGV4OiBzdHJpbmc7XG4gIHJvbGU6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBGaWJlckluZm8ge1xuICBpZDogRmliZXJUeXBlO1xuICBuYW1lOiBzdHJpbmc7XG4gIHNob3J0TmFtZTogc3RyaW5nO1xuICBmcmFtZUluZGV4OiBudW1iZXI7XG4gIHRhcmdldFNwZWNpZXM6IEJlbmVmaWNpYWxTcGVjaWVzO1xuICBjb2xvcjogbnVtYmVyO1xuICBoZXg6IHN0cmluZztcbiAgY29zdDogbnVtYmVyO1xuICBoaW50OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2VsbFN0YXRlIHtcbiAgY29sOiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICBzcGVjaWVzOiBNaWNyb2JlU3BlY2llcyB8IG51bGw7XG4gIGxldmVsOiBudW1iZXI7IC8vIDEuLjNcbiAgaGVhbHRoOiBudW1iZXI7IC8vIDAuLjEwMFxuICBmZWRUaW1lcjogbnVtYmVyOyAvLyBzZWNvbmRzIG9mIHJlY2VudCBub3VyaXNobWVudFxuICBiaW9maWxtOiBudW1iZXI7IC8vIDAuLjEwMCBwcm90ZWN0aXZlIGxheWVyXG4gIGlzU3BvcmU6IGJvb2xlYW47XG4gIHNwb3JlU3BlY2llczogQmVuZWZpY2lhbFNwZWNpZXMgfCBudWxsO1xuICBzcG9yZVRpbWVyOiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUV2ZW50RmVlZGJhY2sge1xuICB0eXBlOlxuICAgIHwgJ2ZlZWQnXG4gICAgfCAnZ3JvdydcbiAgICB8ICdjcm93ZF9vdXQnXG4gICAgfCAnc3BvcmVfd2FrZSdcbiAgICB8ICdzcG9yZV9lbnRlcidcbiAgICB8ICdzaGllbGRfemFwJ1xuICAgIHwgJ2Jpb2ZpbG0nXG4gICAgfCAndml0YW1pbl9wdWxzZSdcbiAgICB8ICdibG9vbSdcbiAgICB8ICdhbnRpYmlvdGljX3dhcm4nXG4gICAgfCAnYW50aWJpb3RpY19oaXQnXG4gICAgfCAnc3VnYXJfZHJvcCdcbiAgICB8ICdwb2xsZW5fYm9vc3QnXG4gICAgfCAndHJhdmVsZXJfYXJyaXZlJ1xuICAgIHwgJ2Zlc3RpdmFsX3N0YXJ0J1xuICAgIHwgJ2hpbnQnO1xuICBjb2w/OiBudW1iZXI7XG4gIHJvdz86IG51bWJlcjtcbiAgdGV4dD86IHN0cmluZztcbiAgY29sb3I/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46IFNjcmVlblN0YXRlO1xuICBzY29yZTogbnVtYmVyO1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgbGl2ZXM6IG51bWJlcjtcbiAgdml0YWxpdHk6IG51bWJlcjtcbiAgZGl2ZXJzaXR5OiBudW1iZXI7XG4gIHNoaWVsZDogbnVtYmVyO1xuICBlbmVyZ3k6IG51bWJlcjtcbiAgdml0YW1pbnM6IG51bWJlcjtcbiAgc2NmYVRvdGFsOiBudW1iZXI7XG4gIGJsb29tUHJvZ3Jlc3M6IG51bWJlcjtcbiAgYmxvb21UaWVyOiBudW1iZXI7XG4gIGV2ZW50OiBFY29zeXN0ZW1FdmVudFR5cGU7XG4gIGV2ZW50UGhhc2U6ICd3YXJuaW5nJyB8ICdhY3RpdmUnO1xuICBldmVudFRpbWVyOiBudW1iZXI7XG4gIHNlbGVjdGVkRmliZXI6IEZpYmVyVHlwZTtcbiAgYmVuZWZpY2lhbENvdW50OiBudW1iZXI7XG4gIHBhdGhvZ2VuQ291bnQ6IG51bWJlcjtcbiAgc3BvcmVDb3VudDogbnVtYmVyO1xuICBwbGF5ZXI6IHtcbiAgICBjb2w6IG51bWJlcjtcbiAgICByb3c6IG51bWJlcjtcbiAgICBzZWxlY3RlZEZpYmVyOiBGaWJlclR5cGU7XG4gIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBzdGFydEdhbWUoKTogdm9pZDtcbiAgcmVzdGFydEdhbWUoKTogdm9pZDtcbiAgZmVlZFRpbGUoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBmaWJlcj86IEZpYmVyVHlwZSk6IGJvb2xlYW47XG4gIHRyaWdnZXJCaW9maWxtKCk6IGJvb2xlYW47XG4gIHRyaWdnZXJWaXRhbWluUHVsc2UoKTogYm9vbGVhbjtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgR1JJRF9DT0xTID0gNztcbmV4cG9ydCBjb25zdCBHUklEX1JPV1MgPSA1O1xuXG5leHBvcnQgY29uc3QgU1BFQ0lFU19EQVRBOiBSZWNvcmQ8TWljcm9iZVNwZWNpZXMsIFNwZWNpZXNJbmZvPiA9IHtcbiAgYmlmaWRvOiB7XG4gICAgaWQ6ICdiaWZpZG8nLFxuICAgIG5hbWU6ICdCaWZpZG8gUm91bmQnLFxuICAgIHNob3J0TmFtZTogJ0JpZmlkbycsXG4gICAgdGV4dHVyZUtleTogJ21pY3JvYmVfYmlmaWRvJyxcbiAgICBwcmVmZXJyZWRGaWJlcjogJ2ludWxpbicsXG4gICAgY29sb3I6IDB4NWZkM2JjLFxuICAgIGhleDogJyM1ZmQzYmMnLFxuICAgIHJvbGU6ICdCLVZpdGFtaW5zICYgQWNldGF0ZScsXG4gIH0sXG4gIGxhY3RvOiB7XG4gICAgaWQ6ICdsYWN0bycsXG4gICAgbmFtZTogJ0xhY3RvIFJvZCcsXG4gICAgc2hvcnROYW1lOiAnTGFjdG8nLFxuICAgIHRleHR1cmVLZXk6ICdtaWNyb2JlX2xhY3RvJyxcbiAgICBwcmVmZXJyZWRGaWJlcjogJ3BlY3RpbicsXG4gICAgY29sb3I6IDB4ZjdiOTQ4LFxuICAgIGhleDogJyNmN2I5NDgnLFxuICAgIHJvbGU6ICdJbW11bmUgU2hpZWxkIFRyYWluZXInLFxuICB9LFxuICBidXR5cm86IHtcbiAgICBpZDogJ2J1dHlybycsXG4gICAgbmFtZTogJ0J1dHlybyBCbG9vbScsXG4gICAgc2hvcnROYW1lOiAnQnV0eXJvJyxcbiAgICB0ZXh0dXJlS2V5OiAnbWljcm9iZV9idXR5cm8nLFxuICAgIHByZWZlcnJlZEZpYmVyOiAnc3RhcmNoJyxcbiAgICBjb2xvcjogMHhiMTg1ZTgsXG4gICAgaGV4OiAnI2IxODVlOCcsXG4gICAgcm9sZTogJ0J1dHlyYXRlIFNDRkEgJiBIZWFsaW5nJyxcbiAgfSxcbiAgYWtrZXJtYW5zaWE6IHtcbiAgICBpZDogJ2Fra2VybWFuc2lhJyxcbiAgICBuYW1lOiAnQWtrZXJtYW5zaWEgSmV3ZWwnLFxuICAgIHNob3J0TmFtZTogJ0pld2VsJyxcbiAgICB0ZXh0dXJlS2V5OiAnbWljcm9iZV9ha2tlcm1hbnNpYScsXG4gICAgcHJlZmVycmVkRmliZXI6ICdhbnknLFxuICAgIGNvbG9yOiAweGU2NmE5ZSxcbiAgICBoZXg6ICcjZTY2YTllJyxcbiAgICByb2xlOiAnUmFyZSBNdWN1cyAmIEJpb2ZpbG0nLFxuICB9LFxuICBwYXRob2dlbjoge1xuICAgIGlkOiAncGF0aG9nZW4nLFxuICAgIG5hbWU6ICdTYWNjaGFybyBTcGlrZXInLFxuICAgIHNob3J0TmFtZTogJ1NwaWtlcicsXG4gICAgdGV4dHVyZUtleTogJ21pY3JvYmVfcGF0aG9nZW4nLFxuICAgIHByZWZlcnJlZEZpYmVyOiBudWxsLFxuICAgIGNvbG9yOiAweDhmMmQ1NixcbiAgICBoZXg6ICcjOGYyZDU2JyxcbiAgICByb2xlOiAnT3Bwb3J0dW5pc3RpYyBQYXRob2dlbicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRklCRVJfREFUQTogUmVjb3JkPEZpYmVyVHlwZSwgRmliZXJJbmZvPiA9IHtcbiAgaW51bGluOiB7XG4gICAgaWQ6ICdpbnVsaW4nLFxuICAgIG5hbWU6ICdJbnVsaW4nLFxuICAgIHNob3J0TmFtZTogJ0ludWxpbicsXG4gICAgZnJhbWVJbmRleDogMCxcbiAgICB0YXJnZXRTcGVjaWVzOiAnYmlmaWRvJyxcbiAgICBjb2xvcjogMHg1NmNmYjgsXG4gICAgaGV4OiAnIzU2Y2ZiOCcsXG4gICAgY29zdDogMTIsXG4gICAgaGludDogJ0ZlZWRzIEJpZmlkbyAoVml0YW1pbnMpJyxcbiAgfSxcbiAgcGVjdGluOiB7XG4gICAgaWQ6ICdwZWN0aW4nLFxuICAgIG5hbWU6ICdQZWN0aW4nLFxuICAgIHNob3J0TmFtZTogJ1BlY3RpbicsXG4gICAgZnJhbWVJbmRleDogMSxcbiAgICB0YXJnZXRTcGVjaWVzOiAnbGFjdG8nLFxuICAgIGNvbG9yOiAweGY0OGM1YixcbiAgICBoZXg6ICcjZjQ4YzViJyxcbiAgICBjb3N0OiAxMixcbiAgICBoaW50OiAnRmVlZHMgTGFjdG8gKFNoaWVsZCknLFxuICB9LFxuICBzdGFyY2g6IHtcbiAgICBpZDogJ3N0YXJjaCcsXG4gICAgbmFtZTogJ1N0YXJjaCcsXG4gICAgc2hvcnROYW1lOiAnU3RhcmNoJyxcbiAgICBmcmFtZUluZGV4OiAyLFxuICAgIHRhcmdldFNwZWNpZXM6ICdidXR5cm8nLFxuICAgIGNvbG9yOiAweGYyYzk0YyxcbiAgICBoZXg6ICcjZjJjOTRjJyxcbiAgICBjb3N0OiAxMixcbiAgICBoaW50OiAnRmVlZHMgQnV0eXJvIChTQ0ZBKScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRVZFTlRfTEFCRUxTOiBSZWNvcmQ8RWNvc3lzdGVtRXZlbnRUeXBlLCB7IHRpdGxlOiBzdHJpbmc7IHN1YnRpdGxlOiBzdHJpbmc7IGNvbG9yOiBzdHJpbmcgfT4gPSB7XG4gIGNhbG06IHtcbiAgICB0aXRsZTogJ0NvenkgTXV0dWFsaXNtJyxcbiAgICBzdWJ0aXRsZTogJ0ZlZWQgZGl2ZXJzZSBmaWJlcnMgdG8gZ3JvdycsXG4gICAgY29sb3I6ICcjNGNhZjhjJyxcbiAgfSxcbiAgZmVzdGl2YWw6IHtcbiAgICB0aXRsZTogJ0ZpYmVyIEZlc3RpdmFsIScsXG4gICAgc3VidGl0bGU6ICdIYWxmLWNvc3QgZmliZXJzICYgMnggU0NGQScsXG4gICAgY29sb3I6ICcjM2JiNTliJyxcbiAgfSxcbiAgcG9sbGVuOiB7XG4gICAgdGl0bGU6ICdQb2xsZW4gRmx1cnJ5JyxcbiAgICBzdWJ0aXRsZTogJ0dvbGRlbiBtb3RlcyBub3VyaXNoIGNvbG9uaWVzJyxcbiAgICBjb2xvcjogJyNlNmE4MmUnLFxuICB9LFxuICB0cmF2ZWxlcjoge1xuICAgIHRpdGxlOiAnVHJhdmVsZXIgTWljcm9iZSEnLFxuICAgIHN1YnRpdGxlOiAnUmFyZSBBa2tlcm1hbnNpYSB2aXNpdHMhJyxcbiAgICBjb2xvcjogJyNkOTUzOGYnLFxuICB9LFxuICBzdWdhcl93YXZlOiB7XG4gICAgdGl0bGU6ICdTdWdhcnkgRGlldCBXYXZlIScsXG4gICAgc3VidGl0bGU6ICdTaGllbGQgemFwcyBpbmNvbWluZyBwYXRob2dlbnMnLFxuICAgIGNvbG9yOiAnI2M5NDM2ZCcsXG4gIH0sXG4gIGFudGliaW90aWM6IHtcbiAgICB0aXRsZTogJ0FudGliaW90aWMgV2F2ZSEnLFxuICAgIHN1YnRpdGxlOiAnRGVwbG95IEJpb2ZpbG0hIFNwb3JlcyByZWJvdW5kJyxcbiAgICBjb2xvcjogJyNkOTdiMjknLFxuICB9LFxufTtcbiIsICJpbXBvcnQge1xuICB0eXBlIEJlbmVmaWNpYWxTcGVjaWVzLFxuICB0eXBlIENlbGxTdGF0ZSxcbiAgdHlwZSBFY29zeXN0ZW1FdmVudFR5cGUsXG4gIHR5cGUgRmliZXJUeXBlLFxuICBGSUJFUl9EQVRBLFxuICBHUklEX0NPTFMsXG4gIEdSSURfUk9XUyxcbiAgdHlwZSBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgdHlwZSBTY3JlZW5TdGF0ZSxcbiAgdHlwZSBTaW1FdmVudEZlZWRiYWNrLFxuICBTUEVDSUVTX0RBVEEsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBFVkVOVF9TRVFVRU5DRTogRWNvc3lzdGVtRXZlbnRUeXBlW10gPSBbXG4gICdjYWxtJyxcbiAgJ2Zlc3RpdmFsJyxcbiAgJ3N1Z2FyX3dhdmUnLFxuICAncG9sbGVuJyxcbiAgJ3RyYXZlbGVyJyxcbiAgJ2FudGliaW90aWMnLFxuICAnZmVzdGl2YWwnLFxuICAnc3VnYXJfd2F2ZScsXG4gICdwb2xsZW4nLFxuICAnYW50aWJpb3RpYycsXG5dO1xuXG5leHBvcnQgY2xhc3MgRWNvc3lzdGVtU2ltIHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgY2VsbHM6IENlbGxTdGF0ZVtdID0gW107XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBiZXN0U2NvcmUgPSAwO1xuICBwdWJsaWMgdml0YWxpdHkgPSAxMDA7XG4gIHB1YmxpYyBkaXZlcnNpdHkgPSA0NTtcbiAgcHVibGljIHNoaWVsZCA9IDM1O1xuICBwdWJsaWMgZW5lcmd5ID0gNzA7XG4gIHB1YmxpYyB2aXRhbWlucyA9IDMwO1xuICBwdWJsaWMgc2NmYVRvdGFsID0gMDtcbiAgcHVibGljIGJsb29tUHJvZ3Jlc3MgPSAwO1xuICBwdWJsaWMgYmxvb21UaWVyID0gMDtcblxuICBwdWJsaWMgZXZlbnQ6IEVjb3N5c3RlbUV2ZW50VHlwZSA9ICdjYWxtJztcbiAgcHVibGljIGV2ZW50UGhhc2U6ICd3YXJuaW5nJyB8ICdhY3RpdmUnID0gJ2FjdGl2ZSc7XG4gIHB1YmxpYyBldmVudFRpbWVyID0gMTQ7XG4gIHByaXZhdGUgZXZlbnRJbmRleCA9IDA7XG4gIHByaXZhdGUgZXZlbnRUaWNrQWNjID0gMDtcbiAgcHJpdmF0ZSBhbnRpYmlvdGljQXBwbGllZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBiaW9maWxtQ29vbGRvd24gPSAwO1xuICBwdWJsaWMgc2VsZWN0ZWRGaWJlcjogRmliZXJUeXBlID0gJ2ludWxpbic7XG4gIHB1YmxpYyBjdXJzb3JDb2wgPSBNYXRoLmZsb29yKEdSSURfQ09MUyAvIDIpO1xuICBwdWJsaWMgY3Vyc29yUm93ID0gTWF0aC5mbG9vcihHUklEX1JPV1MgLyAyKTtcbiAgcHVibGljIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgcm5nU3RhdGUgPSAxMzM3NDI7XG4gIHByaXZhdGUgcGVuZGluZ0ZlZWRiYWNrOiBTaW1FdmVudEZlZWRiYWNrW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnJlc2V0KCd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSByYW5kKCk6IG51bWJlciB7XG4gICAgLy8gTXVsYmVycnkzMiBkZXRlcm1pbmlzdGljIFBSTkcgZm9yIHJlbGlhYmxlIHNpbSgpIHBsYXl0ZXN0aW5nXG4gICAgdGhpcy5ybmdTdGF0ZSA9ICh0aGlzLnJuZ1N0YXRlICsgMHg2ZDJiNzlmNSkgfCAwO1xuICAgIGxldCB0ID0gTWF0aC5pbXVsKHRoaXMucm5nU3RhdGUgXiAodGhpcy5ybmdTdGF0ZSA+Pj4gMTUpLCAxIHwgdGhpcy5ybmdTdGF0ZSk7XG4gICAgdCA9ICh0ICsgTWF0aC5pbXVsKHQgXiAodCA+Pj4gNyksIDYxIHwgdCkpIF4gdDtcbiAgICByZXR1cm4gKCh0IF4gKHQgPj4+IDE0KSkgPj4+IDApIC8gNDI5NDk2NzI5NjtcbiAgfVxuXG4gIHB1YmxpYyByZXNldCh0YXJnZXRTY3JlZW46IFNjcmVlblN0YXRlID0gJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSB0YXJnZXRTY3JlZW47XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy52aXRhbGl0eSA9IDEwMDtcbiAgICB0aGlzLnNoaWVsZCA9IDM1O1xuICAgIHRoaXMuZW5lcmd5ID0gNzI7XG4gICAgdGhpcy52aXRhbWlucyA9IDMwO1xuICAgIHRoaXMuc2NmYVRvdGFsID0gMDtcbiAgICB0aGlzLmJsb29tUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuYmxvb21UaWVyID0gMDtcbiAgICB0aGlzLmV2ZW50ID0gJ2NhbG0nO1xuICAgIHRoaXMuZXZlbnRQaGFzZSA9ICdhY3RpdmUnO1xuICAgIHRoaXMuZXZlbnRUaW1lciA9IDE0O1xuICAgIHRoaXMuZXZlbnRJbmRleCA9IDA7XG4gICAgdGhpcy5ldmVudFRpY2tBY2MgPSAwO1xuICAgIHRoaXMuYW50aWJpb3RpY0FwcGxpZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJpb2ZpbG1Db29sZG93biA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZEZpYmVyID0gJ2ludWxpbic7XG4gICAgdGhpcy5jdXJzb3JDb2wgPSBNYXRoLmZsb29yKEdSSURfQ09MUyAvIDIpO1xuICAgIHRoaXMuY3Vyc29yUm93ID0gTWF0aC5mbG9vcihHUklEX1JPV1MgLyAyKTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMucm5nU3RhdGUgPSAxMzM3NDI7XG4gICAgdGhpcy5wZW5kaW5nRmVlZGJhY2sgPSBbXTtcblxuICAgIHRoaXMuY2VsbHMgPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIHRoaXMuY2VsbHMucHVzaCh7XG4gICAgICAgICAgY29sOiBjLFxuICAgICAgICAgIHJvdzogcixcbiAgICAgICAgICBzcGVjaWVzOiBudWxsLFxuICAgICAgICAgIGxldmVsOiAwLFxuICAgICAgICAgIGhlYWx0aDogMCxcbiAgICAgICAgICBmZWRUaW1lcjogMCxcbiAgICAgICAgICBiaW9maWxtOiAwLFxuICAgICAgICAgIGlzU3BvcmU6IGZhbHNlLFxuICAgICAgICAgIHNwb3JlU3BlY2llczogbnVsbCxcbiAgICAgICAgICBzcG9yZVRpbWVyOiAwLFxuICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2VlZCAzIHN0YXJ0ZXIgYmVuZWZpY2lhbCBjb2xvbmllcyBzbyB0aGUgZ2FyZGVuIHN0YXJ0cyBjb3p5IGFuZCBhbGl2ZVxuICAgIHRoaXMucGxhbnRDb2xvbnkoMSwgMiwgJ2JpZmlkbycsIDEpO1xuICAgIHRoaXMucGxhbnRDb2xvbnkoMywgMSwgJ2xhY3RvJywgMSk7XG4gICAgdGhpcy5wbGFudENvbG9ueSg1LCAyLCAnYnV0eXJvJywgMSk7XG4gICAgdGhpcy5yZWNvbXB1dGVEaXZlcnNpdHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDZWxsKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IENlbGxTdGF0ZSB8IG51bGwge1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSBHUklEX0NPTFMgfHwgcm93IDwgMCB8fCByb3cgPj0gR1JJRF9ST1dTKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5jZWxsc1tyb3cgKiBHUklEX0NPTFMgKyBjb2xdO1xuICB9XG5cbiAgcHVibGljIGdldE5laWdoYm9ycyhjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBDZWxsU3RhdGVbXSB7XG4gICAgY29uc3Qgb3V0OiBDZWxsU3RhdGVbXSA9IFtdO1xuICAgIGNvbnN0IGRpcnMgPSBbXG4gICAgICBbLTEsIDBdLFxuICAgICAgWzEsIDBdLFxuICAgICAgWzAsIC0xXSxcbiAgICAgIFswLCAxXSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW2RjLCBkcl0gb2YgZGlycykge1xuICAgICAgY29uc3QgbiA9IHRoaXMuZ2V0Q2VsbChjb2wgKyBkYywgcm93ICsgZHIpO1xuICAgICAgaWYgKG4pIG91dC5wdXNoKG4pO1xuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFudENvbG9ueShjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHNwZWNpZXM6IEJlbmVmaWNpYWxTcGVjaWVzIHwgJ3BhdGhvZ2VuJywgbGV2ZWwgPSAxKTogdm9pZCB7XG4gICAgY29uc3QgY2VsbCA9IHRoaXMuZ2V0Q2VsbChjb2wsIHJvdyk7XG4gICAgaWYgKCFjZWxsKSByZXR1cm47XG4gICAgY2VsbC5zcGVjaWVzID0gc3BlY2llcztcbiAgICBjZWxsLmxldmVsID0gbGV2ZWw7XG4gICAgY2VsbC5oZWFsdGggPSBzcGVjaWVzID09PSAncGF0aG9nZW4nID8gNzUgOiA4NTtcbiAgICBjZWxsLmZlZFRpbWVyID0gc3BlY2llcyA9PT0gJ3BhdGhvZ2VuJyA/IDAgOiA4O1xuICAgIGNlbGwuYmlvZmlsbSA9IDA7XG4gICAgY2VsbC5pc1Nwb3JlID0gZmFsc2U7XG4gICAgY2VsbC5zcG9yZVNwZWNpZXMgPSBudWxsO1xuICAgIGNlbGwuc3BvcmVUaW1lciA9IDA7XG4gICAgY2VsbC5hZ2UgPSAwO1xuICB9XG5cbiAgcHVibGljIGdldEZpYmVyQ29zdChmaWJlcjogRmliZXJUeXBlKTogbnVtYmVyIHtcbiAgICBjb25zdCBiYXNlID0gRklCRVJfREFUQVtmaWJlcl0uY29zdDtcbiAgICByZXR1cm4gdGhpcy5ldmVudCA9PT0gJ2Zlc3RpdmFsJyA/IE1hdGguZmxvb3IoYmFzZSAqIDAuNSkgOiBiYXNlO1xuICB9XG5cbiAgcHVibGljIGRyYWluRmVlZGJhY2soKTogU2ltRXZlbnRGZWVkYmFja1tdIHtcbiAgICBpZiAodGhpcy5wZW5kaW5nRmVlZGJhY2subGVuZ3RoID09PSAwKSByZXR1cm4gW107XG4gICAgY29uc3QgY29weSA9IHRoaXMucGVuZGluZ0ZlZWRiYWNrLnNsaWNlKCk7XG4gICAgdGhpcy5wZW5kaW5nRmVlZGJhY2subGVuZ3RoID0gMDtcbiAgICByZXR1cm4gY29weTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdChmYjogU2ltRXZlbnRGZWVkYmFjayk6IHZvaWQge1xuICAgIHRoaXMucGVuZGluZ0ZlZWRiYWNrLnB1c2goZmIpO1xuICB9XG5cbiAgcHVibGljIGZlZWRUaWxlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgZmliZXI6IEZpYmVyVHlwZSA9IHRoaXMuc2VsZWN0ZWRGaWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2VsbCA9IHRoaXMuZ2V0Q2VsbChjb2wsIHJvdyk7XG4gICAgaWYgKCFjZWxsKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRGaWJlckNvc3QoZmliZXIpO1xuICAgIGlmICh0aGlzLmVuZXJneSA8IGNvc3QpIHtcbiAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdoaW50JywgY29sLCByb3csIHRleHQ6ICdXYWl0IGZvciBFbmVyZ3khJywgY29sb3I6ICcjZjQ4YzViJyB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBmaWJlckluZm8gPSBGSUJFUl9EQVRBW2ZpYmVyXTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gY29zdCk7XG4gICAgdGhpcy5jdXJzb3JDb2wgPSBjb2w7XG4gICAgdGhpcy5jdXJzb3JSb3cgPSByb3c7XG5cbiAgICAvLyBDYXNlIDE6IFJlc3Rpbmcgc3BvcmUgcG9kIC0+IGltbWVkaWF0ZSBEaXZlcnNpdHkgUmVib3VuZCB3YWtlLXVwIVxuICAgIGlmIChjZWxsLmlzU3BvcmUgJiYgY2VsbC5zcG9yZVNwZWNpZXMpIHtcbiAgICAgIGNvbnN0IHdva2UgPSBjZWxsLnNwb3JlU3BlY2llcztcbiAgICAgIGNlbGwuaXNTcG9yZSA9IGZhbHNlO1xuICAgICAgY2VsbC5zcGVjaWVzID0gd29rZTtcbiAgICAgIGNlbGwuc3BvcmVTcGVjaWVzID0gbnVsbDtcbiAgICAgIGNlbGwuaGVhbHRoID0gOTA7XG4gICAgICBjZWxsLmZlZFRpbWVyID0gMTI7XG4gICAgICBjZWxsLmJpb2ZpbG0gPSBNYXRoLm1heChjZWxsLmJpb2ZpbG0sIDQwKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMzU7XG4gICAgICB0aGlzLnZpdGFtaW5zID0gTWF0aC5taW4oMTAwLCB0aGlzLnZpdGFtaW5zICsgOCk7XG4gICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc3BvcmVfd2FrZScsIGNvbCwgcm93LCB0ZXh0OiAnU3BvcmUgUmVib3VuZCEnLCBjb2xvcjogJyNmN2M5NDgnIH0pO1xuICAgICAgdGhpcy5yZWNvbXB1dGVEaXZlcnNpdHkoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIC8vIENhc2UgMjogRW1wdHkgdGlsZSAtPiBzcHJvdXQgcHJlZmVycmVkIGJlbmVmaWNpYWwgbWljcm9iZSAob3IgcmFyZSBBa2tlcm1hbnNpYSBhdCBoaWdoIGRpdmVyc2l0eSEpXG4gICAgaWYgKCFjZWxsLnNwZWNpZXMpIHtcbiAgICAgIGxldCBzcGF3blNwZWNpZXM6IEJlbmVmaWNpYWxTcGVjaWVzID0gZmliZXJJbmZvLnRhcmdldFNwZWNpZXM7XG4gICAgICBpZiAodGhpcy5kaXZlcnNpdHkgPj0gNzUgJiYgdGhpcy5yYW5kKCkgPCAwLjE2KSB7XG4gICAgICAgIHNwYXduU3BlY2llcyA9ICdha2tlcm1hbnNpYSc7XG4gICAgICB9XG4gICAgICB0aGlzLnBsYW50Q29sb255KGNvbCwgcm93LCBzcGF3blNwZWNpZXMsIDEpO1xuICAgICAgdGhpcy5zY29yZSArPSBzcGF3blNwZWNpZXMgPT09ICdha2tlcm1hbnNpYScgPyA2MCA6IDI1O1xuICAgICAgdGhpcy5zY2ZhVG90YWwgKz0gNDtcbiAgICAgIHRoaXMudml0YW1pbnMgPSBNYXRoLm1pbigxMDAsIHRoaXMudml0YW1pbnMgKyA2KTtcbiAgICAgIHRoaXMuZW1pdCh7XG4gICAgICAgIHR5cGU6ICdncm93JyxcbiAgICAgICAgY29sLFxuICAgICAgICByb3csXG4gICAgICAgIHRleHQ6IGArJHtTUEVDSUVTX0RBVEFbc3Bhd25TcGVjaWVzXS5zaG9ydE5hbWV9IWAsXG4gICAgICAgIGNvbG9yOiBTUEVDSUVTX0RBVEFbc3Bhd25TcGVjaWVzXS5oZXgsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3BsYXNoTmVpZ2hib3JzKGNvbCwgcm93KTtcbiAgICAgIHRoaXMucmVjb21wdXRlRGl2ZXJzaXR5KCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBDYXNlIDM6IFBhdGhvZ2VuIHRpbGUgLT4gY29tcGV0aXRpdmUgZXhjbHVzaW9uIGlmIGhlYWx0aHkgbmVpZ2hib3JzIHN1cnJvdW5kIGl0XG4gICAgaWYgKGNlbGwuc3BlY2llcyA9PT0gJ3BhdGhvZ2VuJykge1xuICAgICAgY29uc3QgaGVhbHRoeU5laWdoYm9ycyA9IHRoaXMuZ2V0TmVpZ2hib3JzKGNvbCwgcm93KS5maWx0ZXIoXG4gICAgICAgIChuKSA9PiBuLnNwZWNpZXMgJiYgbi5zcGVjaWVzICE9PSAncGF0aG9nZW4nICYmICFuLmlzU3BvcmVcbiAgICAgICk7XG4gICAgICBjb25zdCBkbWcgPSAzNCArIGhlYWx0aHlOZWlnaGJvcnMubGVuZ3RoICogMjg7XG4gICAgICBjZWxsLmhlYWx0aCAtPSBkbWc7XG4gICAgICBpZiAoY2VsbC5oZWFsdGggPD0gMCkge1xuICAgICAgICAvLyBDcm93ZGVkIG91dCBhbmQgcmVwbGFjZWQgd2l0aCBiZW5lZmljaWFsIG1pY3JvYmUhXG4gICAgICAgIHRoaXMucGxhbnRDb2xvbnkoY29sLCByb3csIGZpYmVySW5mby50YXJnZXRTcGVjaWVzLCAxKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSA2NTtcbiAgICAgICAgdGhpcy5zaGllbGQgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2hpZWxkICsgOCk7XG4gICAgICAgIHRoaXMuZW1pdCh7XG4gICAgICAgICAgdHlwZTogJ2Nyb3dkX291dCcsXG4gICAgICAgICAgY29sLFxuICAgICAgICAgIHJvdyxcbiAgICAgICAgICB0ZXh0OiAnQ3Jvd2RlZCBPdXQhJyxcbiAgICAgICAgICBjb2xvcjogJyM1ZmQzYmMnLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW1pdCh7XG4gICAgICAgICAgdHlwZTogJ2ZlZWQnLFxuICAgICAgICAgIGNvbCxcbiAgICAgICAgICByb3csXG4gICAgICAgICAgdGV4dDogaGVhbHRoeU5laWdoYm9ycy5sZW5ndGggPiAwID8gJ1dlYWtlbmVkIScgOiAnR3JvdyBuZWlnaGJvcnMhJyxcbiAgICAgICAgICBjb2xvcjogJyNlNjZhOWUnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVjb21wdXRlRGl2ZXJzaXR5KCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBDYXNlIDQ6IEV4aXN0aW5nIGJlbmVmaWNpYWwgY29sb255XG4gICAgY29uc3Qgc3BJbmZvID0gU1BFQ0lFU19EQVRBW2NlbGwuc3BlY2llc107XG4gICAgY29uc3QgaXNNYXRjaCA9IHNwSW5mby5wcmVmZXJyZWRGaWJlciA9PT0gZmliZXIgfHwgc3BJbmZvLnByZWZlcnJlZEZpYmVyID09PSAnYW55JztcbiAgICBjZWxsLmhlYWx0aCA9IE1hdGgubWluKDEwMCwgY2VsbC5oZWFsdGggKyAoaXNNYXRjaCA/IDM1IDogMTgpKTtcbiAgICBjZWxsLmZlZFRpbWVyID0gTWF0aC5taW4oMTgsIGNlbGwuZmVkVGltZXIgKyAoaXNNYXRjaCA/IDEyIDogNikpO1xuXG4gICAgaWYgKGlzTWF0Y2ggJiYgY2VsbC5sZXZlbCA8IDMpIHtcbiAgICAgIGNlbGwubGV2ZWwgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNDUgKiBjZWxsLmxldmVsO1xuICAgICAgdGhpcy5zY2ZhVG90YWwgKz0gOCAqIGNlbGwubGV2ZWw7XG4gICAgICB0aGlzLnZpdGFtaW5zID0gTWF0aC5taW4oMTAwLCB0aGlzLnZpdGFtaW5zICsgMTIpO1xuICAgICAgaWYgKGNlbGwuc3BlY2llcyA9PT0gJ2xhY3RvJyB8fCBjZWxsLnNwZWNpZXMgPT09ICdha2tlcm1hbnNpYScpIHtcbiAgICAgICAgdGhpcy5zaGllbGQgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2hpZWxkICsgMTApO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0KHtcbiAgICAgICAgdHlwZTogJ2dyb3cnLFxuICAgICAgICBjb2wsXG4gICAgICAgIHJvdyxcbiAgICAgICAgdGV4dDogYEx2LiR7Y2VsbC5sZXZlbH0gK1NDRkEhYCxcbiAgICAgICAgY29sb3I6IHNwSW5mby5oZXgsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc2NmYUdhaW4gPSBpc01hdGNoID8gMTAgOiA0O1xuICAgICAgdGhpcy5zY29yZSArPSBpc01hdGNoID8gMzAgOiAxMjtcbiAgICAgIHRoaXMuc2NmYVRvdGFsICs9IHNjZmFHYWluO1xuICAgICAgdGhpcy52aXRhbWlucyA9IE1hdGgubWluKDEwMCwgdGhpcy52aXRhbWlucyArIChpc01hdGNoID8gMTAgOiA0KSk7XG4gICAgICBpZiAoY2VsbC5zcGVjaWVzID09PSAnbGFjdG8nKSB7XG4gICAgICAgIHRoaXMuc2hpZWxkID0gTWF0aC5taW4oMTAwLCB0aGlzLnNoaWVsZCArIDcpO1xuICAgICAgfSBlbHNlIGlmIChjZWxsLnNwZWNpZXMgPT09ICdha2tlcm1hbnNpYScpIHtcbiAgICAgICAgY2VsbC5iaW9maWxtID0gTWF0aC5taW4oMTAwLCBjZWxsLmJpb2ZpbG0gKyAzNSk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoe1xuICAgICAgICB0eXBlOiAnZmVlZCcsXG4gICAgICAgIGNvbCxcbiAgICAgICAgcm93LFxuICAgICAgICB0ZXh0OiBpc01hdGNoID8gYCske3NjZmFHYWlufSBTQ0ZBYCA6ICcrTm91cmlzaGVkJyxcbiAgICAgICAgY29sb3I6IHNwSW5mby5oZXgsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnNwbGFzaE5laWdoYm9ycyhjb2wsIHJvdyk7XG4gICAgdGhpcy5yZWNvbXB1dGVEaXZlcnNpdHkoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc3BsYXNoTmVpZ2hib3JzKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLmdldE5laWdoYm9ycyhjb2wsIHJvdykpIHtcbiAgICAgIGlmIChuLmlzU3BvcmUgJiYgbi5zcG9yZVNwZWNpZXMpIHtcbiAgICAgICAgbi5zcG9yZVRpbWVyIC09IDMuNTtcbiAgICAgICAgaWYgKG4uc3BvcmVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgbi5zcGVjaWVzID0gbi5zcG9yZVNwZWNpZXM7XG4gICAgICAgICAgbi5pc1Nwb3JlID0gZmFsc2U7XG4gICAgICAgICAgbi5zcG9yZVNwZWNpZXMgPSBudWxsO1xuICAgICAgICAgIG4uaGVhbHRoID0gNzU7XG4gICAgICAgICAgbi5mZWRUaW1lciA9IDg7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc3BvcmVfd2FrZScsIGNvbDogbi5jb2wsIHJvdzogbi5yb3csIHRleHQ6ICdSZWJvdW5kIScsIGNvbG9yOiAnI2Y3Yzk0OCcgfSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobi5zcGVjaWVzICYmIG4uc3BlY2llcyAhPT0gJ3BhdGhvZ2VuJykge1xuICAgICAgICBuLmhlYWx0aCA9IE1hdGgubWluKDEwMCwgbi5oZWFsdGggKyA4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckJpb2ZpbG0oKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5iaW9maWxtQ29vbGRvd24gPiAwIHx8IHRoaXMuZW5lcmd5IDwgMjApIHtcbiAgICAgIHRoaXMuZW1pdCh7XG4gICAgICAgIHR5cGU6ICdoaW50JyxcbiAgICAgICAgY29sOiBNYXRoLmZsb29yKEdSSURfQ09MUyAvIDIpLFxuICAgICAgICByb3c6IE1hdGguZmxvb3IoR1JJRF9ST1dTIC8gMiksXG4gICAgICAgIHRleHQ6IHRoaXMuYmlvZmlsbUNvb2xkb3duID4gMCA/ICdCaW9maWxtIFJlY2hhcmdpbmcnIDogJ05lZWQgMjAgRW5lcmd5JyxcbiAgICAgICAgY29sb3I6ICcjNWZkM2JjJyxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuZW5lcmd5IC09IDIwO1xuICAgIHRoaXMuYmlvZmlsbUNvb2xkb3duID0gMTI7XG4gICAgbGV0IHByb3RlY3RlZENvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5jZWxscykge1xuICAgICAgaWYgKGNlbGwuc3BlY2llcyAmJiBjZWxsLnNwZWNpZXMgIT09ICdwYXRob2dlbicpIHtcbiAgICAgICAgY2VsbC5iaW9maWxtID0gMTAwO1xuICAgICAgICBjZWxsLmhlYWx0aCA9IE1hdGgubWluKDEwMCwgY2VsbC5oZWFsdGggKyAxNSk7XG4gICAgICAgIHByb3RlY3RlZENvdW50Kys7XG4gICAgICB9IGVsc2UgaWYgKGNlbGwuaXNTcG9yZSkge1xuICAgICAgICBjZWxsLnNwb3JlVGltZXIgPSBNYXRoLm1heCgwLjUsIGNlbGwuc3BvcmVUaW1lciAtIDQpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnNoaWVsZCA9IE1hdGgubWluKDEwMCwgdGhpcy5zaGllbGQgKyAxMik7XG4gICAgdGhpcy5zY29yZSArPSBwcm90ZWN0ZWRDb3VudCAqIDg7XG4gICAgdGhpcy5lbWl0KHtcbiAgICAgIHR5cGU6ICdiaW9maWxtJyxcbiAgICAgIGNvbDogTWF0aC5mbG9vcihHUklEX0NPTFMgLyAyKSxcbiAgICAgIHJvdzogTWF0aC5mbG9vcihHUklEX1JPV1MgLyAyKSxcbiAgICAgIHRleHQ6ICdCaW9maWxtIERlcGxveWVkIScsXG4gICAgICBjb2xvcjogJyM1ZmQzYmMnLFxuICAgIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJWaXRhbWluUHVsc2UoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy52aXRhbWlucyA8IDUwKSB7XG4gICAgICB0aGlzLmVtaXQoe1xuICAgICAgICB0eXBlOiAnaGludCcsXG4gICAgICAgIGNvbDogTWF0aC5mbG9vcihHUklEX0NPTFMgLyAyKSxcbiAgICAgICAgcm93OiBNYXRoLmZsb29yKEdSSURfUk9XUyAvIDIpLFxuICAgICAgICB0ZXh0OiAnTmVlZCA1MCUgVml0YW1pbnMnLFxuICAgICAgICBjb2xvcjogJyNmN2M5NDgnLFxuICAgICAgfSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgdGhpcy52aXRhbWlucyA9IE1hdGgubWF4KDAsIHRoaXMudml0YW1pbnMgLSA1MCk7XG4gICAgbGV0IGNsZWFyZWQgPSAwO1xuICAgIGZvciAoY29uc3QgY2VsbCBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICBpZiAoY2VsbC5zcGVjaWVzID09PSAncGF0aG9nZW4nKSB7XG4gICAgICAgIGNlbGwuc3BlY2llcyA9IG51bGw7XG4gICAgICAgIGNlbGwubGV2ZWwgPSAwO1xuICAgICAgICBjZWxsLmhlYWx0aCA9IDA7XG4gICAgICAgIGNsZWFyZWQrKztcbiAgICAgIH0gZWxzZSBpZiAoY2VsbC5zcGVjaWVzKSB7XG4gICAgICAgIGNlbGwuaGVhbHRoID0gTWF0aC5taW4oMTAwLCBjZWxsLmhlYWx0aCArIDMwKTtcbiAgICAgICAgY2VsbC5mZWRUaW1lciA9IE1hdGgubWF4KGNlbGwuZmVkVGltZXIsIDEwKTtcbiAgICAgIH0gZWxzZSBpZiAoY2VsbC5pc1Nwb3JlICYmIGNlbGwuc3BvcmVTcGVjaWVzKSB7XG4gICAgICAgIGNlbGwuc3BlY2llcyA9IGNlbGwuc3BvcmVTcGVjaWVzO1xuICAgICAgICBjZWxsLmlzU3BvcmUgPSBmYWxzZTtcbiAgICAgICAgY2VsbC5zcG9yZVNwZWNpZXMgPSBudWxsO1xuICAgICAgICBjZWxsLmhlYWx0aCA9IDg1O1xuICAgICAgICBjZWxsLmZlZFRpbWVyID0gODtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zaGllbGQgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2hpZWxkICsgMjIpO1xuICAgIHRoaXMudml0YWxpdHkgPSBNYXRoLm1pbigxMDAsIHRoaXMudml0YWxpdHkgKyAxOCk7XG4gICAgdGhpcy5ibG9vbVByb2dyZXNzID0gTWF0aC5taW4oMTAwLCB0aGlzLmJsb29tUHJvZ3Jlc3MgKyAyNSk7XG4gICAgdGhpcy5zY29yZSArPSAxMjAgKyBjbGVhcmVkICogNTU7XG4gICAgdGhpcy5lbWl0KHtcbiAgICAgIHR5cGU6ICd2aXRhbWluX3B1bHNlJyxcbiAgICAgIGNvbDogTWF0aC5mbG9vcihHUklEX0NPTFMgLyAyKSxcbiAgICAgIHJvdzogTWF0aC5mbG9vcihHUklEX1JPV1MgLyAyKSxcbiAgICAgIHRleHQ6IGNsZWFyZWQgPiAwID8gYFZpdGFtaW4gUHVsc2UhIC0ke2NsZWFyZWR9IFBhdGhvZ2Vuc2AgOiAnVml0YW1pbiBCb29zdCBQdWxzZSEnLFxuICAgICAgY29sb3I6ICcjZjdjOTQ4JyxcbiAgICB9KTtcbiAgICB0aGlzLnJlY29tcHV0ZURpdmVyc2l0eSgpO1xuICAgIHRoaXMuY2hlY2tHYXJkZW5CbG9vbSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMjUpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIGFuaW1hdGlvbiBjbG9jayBvbiB0aXRsZS9nYW1lb3ZlclxuICAgICAgZm9yIChjb25zdCBjZWxsIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgICAgaWYgKGNlbGwuc3BlY2llcyB8fCBjZWxsLmlzU3BvcmUpIGNlbGwuYWdlICs9IGNsYW1wZWQ7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYmlvZmlsbUNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5iaW9maWxtQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmJpb2ZpbG1Db29sZG93biAtIGNsYW1wZWQpO1xuICAgIH1cblxuICAgIC8vIENvdW50IGNvbG9uaWVzIGFuZCB1cGRhdGUgcGVyLWNlbGwgdGltZXJzXG4gICAgbGV0IGJpZmlkb1Bvd2VyID0gMDtcbiAgICBsZXQgbGFjdG9Qb3dlciA9IDA7XG4gICAgbGV0IGJ1dHlyb1Bvd2VyID0gMDtcbiAgICBsZXQgYWtrUG93ZXIgPSAwO1xuICAgIGxldCBwYXRob2dlbkNvdW50ID0gMDtcbiAgICBsZXQgYmVuZWZpY2lhbENvdW50ID0gMDtcblxuICAgIGZvciAoY29uc3QgY2VsbCBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICBpZiAoY2VsbC5pc1Nwb3JlICYmIGNlbGwuc3BvcmVTcGVjaWVzKSB7XG4gICAgICAgIGNlbGwuYWdlICs9IGNsYW1wZWQ7XG4gICAgICAgIC8vIERpdmVyc2l0eSByZWJvdW5kOiBzcG9yZXMgd2FrZSBmYXN0ZXIgd2hlbiBhZGphY2VudCB0byBoZWFsdGh5IGJlbmVmaWNpYWwgbmVpZ2hib3JzXG4gICAgICAgIGNvbnN0IGdvb2ROZWlnaGJvcnMgPSB0aGlzLmdldE5laWdoYm9ycyhjZWxsLmNvbCwgY2VsbC5yb3cpLmZpbHRlcihcbiAgICAgICAgICAobikgPT4gbi5zcGVjaWVzICYmIG4uc3BlY2llcyAhPT0gJ3BhdGhvZ2VuJyAmJiAhbi5pc1Nwb3JlXG4gICAgICAgICkubGVuZ3RoO1xuICAgICAgICBjZWxsLnNwb3JlVGltZXIgLT0gY2xhbXBlZCAqICgxICsgZ29vZE5laWdoYm9ycyAqIDAuNjUpO1xuICAgICAgICBpZiAoY2VsbC5zcG9yZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICBjZWxsLnNwZWNpZXMgPSBjZWxsLnNwb3JlU3BlY2llcztcbiAgICAgICAgICBjZWxsLmlzU3BvcmUgPSBmYWxzZTtcbiAgICAgICAgICBjZWxsLnNwb3JlU3BlY2llcyA9IG51bGw7XG4gICAgICAgICAgY2VsbC5oZWFsdGggPSA3ODtcbiAgICAgICAgICBjZWxsLmZlZFRpbWVyID0gNjtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDIwO1xuICAgICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdzcG9yZV93YWtlJywgY29sOiBjZWxsLmNvbCwgcm93OiBjZWxsLnJvdywgdGV4dDogJ1Nwb3JlIFJlYm91bmQhJywgY29sb3I6ICcjZjdjOTQ4JyB9KTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFjZWxsLnNwZWNpZXMpIGNvbnRpbnVlO1xuICAgICAgY2VsbC5hZ2UgKz0gY2xhbXBlZDtcblxuICAgICAgaWYgKGNlbGwuc3BlY2llcyA9PT0gJ3BhdGhvZ2VuJykge1xuICAgICAgICBwYXRob2dlbkNvdW50Kys7XG4gICAgICAgIC8vIEhlYWx0aHkgc3Vycm91bmRpbmcgbmVpZ2hib3JzIGNyb3dkIG91dCBwYXRob2dlbnMgbmF0dXJhbGx5XG4gICAgICAgIGNvbnN0IGdvb2ROZWlnaGJvcnMgPSB0aGlzLmdldE5laWdoYm9ycyhjZWxsLmNvbCwgY2VsbC5yb3cpLmZpbHRlcihcbiAgICAgICAgICAobikgPT4gbi5zcGVjaWVzICYmIG4uc3BlY2llcyAhPT0gJ3BhdGhvZ2VuJyAmJiAhbi5pc1Nwb3JlXG4gICAgICAgICkubGVuZ3RoO1xuICAgICAgICBpZiAoZ29vZE5laWdoYm9ycyA+PSAzKSB7XG4gICAgICAgICAgY2VsbC5oZWFsdGggLT0gY2xhbXBlZCAqIDk7XG4gICAgICAgICAgaWYgKGNlbGwuaGVhbHRoIDw9IDApIHtcbiAgICAgICAgICAgIGNlbGwuc3BlY2llcyA9IG51bGw7XG4gICAgICAgICAgICBjZWxsLmxldmVsID0gMDtcbiAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gNDU7XG4gICAgICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnY3Jvd2Rfb3V0JywgY29sOiBjZWxsLmNvbCwgcm93OiBjZWxsLnJvdywgdGV4dDogJ0Nyb3dkZWQgT3V0IScsIGNvbG9yOiAnIzVmZDNiYycgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBiZW5lZmljaWFsQ291bnQrKztcbiAgICAgIGlmIChjZWxsLmZlZFRpbWVyID4gMCkgY2VsbC5mZWRUaW1lciA9IE1hdGgubWF4KDAsIGNlbGwuZmVkVGltZXIgLSBjbGFtcGVkKTtcbiAgICAgIGlmIChjZWxsLmJpb2ZpbG0gPiAwKSBjZWxsLmJpb2ZpbG0gPSBNYXRoLm1heCgwLCBjZWxsLmJpb2ZpbG0gLSBjbGFtcGVkICogNC41KTtcblxuICAgICAgY29uc3QgcG93ZXIgPSBjZWxsLmxldmVsICogKGNlbGwuZmVkVGltZXIgPiAwID8gMS4zNSA6IDAuNzUpO1xuICAgICAgaWYgKGNlbGwuc3BlY2llcyA9PT0gJ2JpZmlkbycpIGJpZmlkb1Bvd2VyICs9IHBvd2VyO1xuICAgICAgZWxzZSBpZiAoY2VsbC5zcGVjaWVzID09PSAnbGFjdG8nKSBsYWN0b1Bvd2VyICs9IHBvd2VyO1xuICAgICAgZWxzZSBpZiAoY2VsbC5zcGVjaWVzID09PSAnYnV0eXJvJykgYnV0eXJvUG93ZXIgKz0gcG93ZXI7XG4gICAgICBlbHNlIGlmIChjZWxsLnNwZWNpZXMgPT09ICdha2tlcm1hbnNpYScpIGFra1Bvd2VyICs9IHBvd2VyO1xuXG4gICAgICAvLyBHZW50bGUgaGVhbHRoIHJlZ2VuIHdoZW4gZmVkXG4gICAgICBpZiAoY2VsbC5mZWRUaW1lciA+IDAgJiYgY2VsbC5oZWFsdGggPCAxMDApIHtcbiAgICAgICAgY2VsbC5oZWFsdGggPSBNYXRoLm1pbigxMDAsIGNlbGwuaGVhbHRoICsgY2xhbXBlZCAqIDMuNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVzb3VyY2UgcHJvZHVjdGlvbiBmcm9tIFNDRkEgZmVybWVudGF0aW9uXG4gICAgY29uc3QgZmVzdGl2YWxNdWx0ID0gdGhpcy5ldmVudCA9PT0gJ2Zlc3RpdmFsJyA/IDIuMCA6IDEuMDtcbiAgICBjb25zdCBzY2ZhUmF0ZSA9ICgwLjQ1ICsgYnV0eXJvUG93ZXIgKiAwLjQyICsgYmlmaWRvUG93ZXIgKiAwLjI1ICsgYWtrUG93ZXIgKiAwLjM1KSAqIGZlc3RpdmFsTXVsdDtcbiAgICB0aGlzLnNjZmFUb3RhbCArPSBzY2ZhUmF0ZSAqIGNsYW1wZWQ7XG4gICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIHRoaXMuZW5lcmd5ICsgKDQuMiArIHNjZmFSYXRlICogMS4xNSkgKiBjbGFtcGVkKTtcblxuICAgIGNvbnN0IHZpdFJhdGUgPSAoYmlmaWRvUG93ZXIgKiAwLjcgKyBha2tQb3dlciAqIDAuOSArIGJ1dHlyb1Bvd2VyICogMC4yNSkgKiBmZXN0aXZhbE11bHQ7XG4gICAgdGhpcy52aXRhbWlucyA9IE1hdGgubWluKDEwMCwgdGhpcy52aXRhbWlucyArIHZpdFJhdGUgKiBjbGFtcGVkKTtcblxuICAgIC8vIEltbXVuZSBTaGllbGQgdHJhaW5lZCBieSBMYWN0byArIEFra2VybWFuc2lhICsgb3ZlcmFsbCBkaXZlcnNpdHlcbiAgICBjb25zdCBzaGllbGRUYXJnZXQgPSBNYXRoLm1pbihcbiAgICAgIDEwMCxcbiAgICAgIDE1ICsgbGFjdG9Qb3dlciAqIDguNSArIGFra1Bvd2VyICogOSArIHRoaXMuZGl2ZXJzaXR5ICogMC40NSAtIHBhdGhvZ2VuQ291bnQgKiA3XG4gICAgKTtcbiAgICBjb25zdCBzaGllbGRMZXJwID0gc2hpZWxkVGFyZ2V0ID4gdGhpcy5zaGllbGQgPyAwLjIyIDogMC4xNDtcbiAgICB0aGlzLnNoaWVsZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy5zaGllbGQgKyAoc2hpZWxkVGFyZ2V0IC0gdGhpcy5zaGllbGQpICogY2xhbXBlZCAqIHNoaWVsZExlcnApKTtcblxuICAgIC8vIEd1dCBWaXRhbGl0eSByZWNvdmVyeSAvIHBhdGhvZ2VuIGRyYWluXG4gICAgaWYgKHBhdGhvZ2VuQ291bnQgPiAwKSB7XG4gICAgICBjb25zdCBkcmFpbiA9IHBhdGhvZ2VuQ291bnQgKiAodGhpcy5zaGllbGQgPj0gNjAgPyAwLjU1IDogMS40NSk7XG4gICAgICB0aGlzLnZpdGFsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy52aXRhbGl0eSAtIGRyYWluICogY2xhbXBlZCk7XG4gICAgfSBlbHNlIGlmIChiZW5lZmljaWFsQ291bnQgPiAwKSB7XG4gICAgICBjb25zdCBoZWFsID0gMS4yICsgYnV0eXJvUG93ZXIgKiAwLjQ1O1xuICAgICAgdGhpcy52aXRhbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy52aXRhbGl0eSArIGhlYWwgKiBjbGFtcGVkKTtcbiAgICB9XG5cbiAgICAvLyBTY29yZSAmIEJsb29tIHByb2dyZXNzaW9uIHdoZW4gYmFsYW5jZWRcbiAgICB0aGlzLnJlY29tcHV0ZURpdmVyc2l0eSgpO1xuICAgIGlmICh0aGlzLmRpdmVyc2l0eSA+PSA2NSAmJiBwYXRob2dlbkNvdW50IDw9IDEpIHtcbiAgICAgIGNvbnN0IGJsb29tUmF0ZSA9ICh0aGlzLmRpdmVyc2l0eSAtIDU1KSAqIDAuMTQgKyAodGhpcy5zaGllbGQgPj0gNjAgPyAyLjYgOiAwLjgpO1xuICAgICAgdGhpcy5ibG9vbVByb2dyZXNzID0gTWF0aC5taW4oMTAwLCB0aGlzLmJsb29tUHJvZ3Jlc3MgKyBibG9vbVJhdGUgKiBjbGFtcGVkKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gKHRoaXMuZGl2ZXJzaXR5ICogMC4xMikgKiBjbGFtcGVkO1xuICAgIH1cblxuICAgIHRoaXMuY2hlY2tHYXJkZW5CbG9vbSgpO1xuICAgIHRoaXMudXBkYXRlRWNvc3lzdGVtRXZlbnRzKGNsYW1wZWQpO1xuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLmZsb29yKHRoaXMuc2NvcmUpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGxvc3MgY29uZGl0aW9uOiB2aXRhbGl0eSBkZXBsZXRlZCBvciB0b3RhbCBjb2xsYXBzZVxuICAgIGlmICh0aGlzLnZpdGFsaXR5IDw9IDAgfHwgKGJlbmVmaWNpYWxDb3VudCA9PT0gMCAmJiB0aGlzLmdldFNwb3JlQ291bnQoKSA9PT0gMCAmJiBwYXRob2dlbkNvdW50ID49IDMpKSB7XG4gICAgICB0aGlzLnZpdGFsaXR5ID0gMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIE1hdGguZmxvb3IodGhpcy5zY29yZSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tHYXJkZW5CbG9vbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5ibG9vbVByb2dyZXNzIDwgMTAwKSByZXR1cm47XG4gICAgdGhpcy5ibG9vbVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmJsb29tVGllciArPSAxO1xuICAgIHRoaXMuc2NvcmUgKz0gNTAwICogdGhpcy5ibG9vbVRpZXI7XG4gICAgdGhpcy52aXRhbGl0eSA9IDEwMDtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKDEwMCwgdGhpcy5lbmVyZ3kgKyAzNSk7XG4gICAgdGhpcy5zaGllbGQgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2hpZWxkICsgMjUpO1xuXG4gICAgLy8gQ2xlYXIgcGF0aG9nZW5zICYgd2FrZSBzcG9yZXNcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5jZWxscykge1xuICAgICAgaWYgKGNlbGwuc3BlY2llcyA9PT0gJ3BhdGhvZ2VuJykge1xuICAgICAgICBjZWxsLnNwZWNpZXMgPSBudWxsO1xuICAgICAgICBjZWxsLmxldmVsID0gMDtcbiAgICAgICAgY2VsbC5oZWFsdGggPSAwO1xuICAgICAgfSBlbHNlIGlmIChjZWxsLmlzU3BvcmUgJiYgY2VsbC5zcG9yZVNwZWNpZXMpIHtcbiAgICAgICAgY2VsbC5zcGVjaWVzID0gY2VsbC5zcG9yZVNwZWNpZXM7XG4gICAgICAgIGNlbGwuaXNTcG9yZSA9IGZhbHNlO1xuICAgICAgICBjZWxsLnNwb3JlU3BlY2llcyA9IG51bGw7XG4gICAgICAgIGNlbGwuaGVhbHRoID0gMTAwO1xuICAgICAgfSBlbHNlIGlmIChjZWxsLnNwZWNpZXMpIHtcbiAgICAgICAgY2VsbC5oZWFsdGggPSAxMDA7XG4gICAgICAgIGNlbGwuZmVkVGltZXIgPSAxNDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBhIHJhcmUgQWtrZXJtYW5zaWEgSmV3ZWwgb24gYW4gb3BlbiB0aWxlIVxuICAgIGNvbnN0IGVtcHR5ID0gdGhpcy5jZWxscy5maWx0ZXIoKGMpID0+ICFjLnNwZWNpZXMgJiYgIWMuaXNTcG9yZSk7XG4gICAgaWYgKGVtcHR5Lmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHBpY2sgPSBlbXB0eVtNYXRoLmZsb29yKHRoaXMucmFuZCgpICogZW1wdHkubGVuZ3RoKV07XG4gICAgICB0aGlzLnBsYW50Q29sb255KHBpY2suY29sLCBwaWNrLnJvdywgJ2Fra2VybWFuc2lhJywgMik7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KHtcbiAgICAgIHR5cGU6ICdibG9vbScsXG4gICAgICBjb2w6IE1hdGguZmxvb3IoR1JJRF9DT0xTIC8gMiksXG4gICAgICByb3c6IE1hdGguZmxvb3IoR1JJRF9ST1dTIC8gMiksXG4gICAgICB0ZXh0OiBgR0FSREVOIEJMT09NICR7dGhpcy5ibG9vbVRpZXJ9IWAsXG4gICAgICBjb2xvcjogJyNmN2M5NDgnLFxuICAgIH0pO1xuICAgIHRoaXMucmVjb21wdXRlRGl2ZXJzaXR5KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVjb3N5c3RlbUV2ZW50cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5ldmVudFRpbWVyIC09IGR0O1xuICAgIHRoaXMuZXZlbnRUaWNrQWNjICs9IGR0O1xuXG4gICAgLy8gUGVyaW9kaWMgdGlja3MgZHVyaW5nIGFjdGl2ZSBldmVudHNcbiAgICBpZiAodGhpcy5ldmVudCA9PT0gJ3BvbGxlbicgJiYgdGhpcy5ldmVudFRpY2tBY2MgPj0gMi44KSB7XG4gICAgICB0aGlzLmV2ZW50VGlja0FjYyA9IDA7XG4gICAgICBjb25zdCBiZW5lZiA9IHRoaXMuY2VsbHMuZmlsdGVyKChjKSA9PiBjLnNwZWNpZXMgJiYgYy5zcGVjaWVzICE9PSAncGF0aG9nZW4nKTtcbiAgICAgIGlmIChiZW5lZi5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IGJlbmVmW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBiZW5lZi5sZW5ndGgpXTtcbiAgICAgICAgdGFyZ2V0LmhlYWx0aCA9IE1hdGgubWluKDEwMCwgdGFyZ2V0LmhlYWx0aCArIDIwKTtcbiAgICAgICAgdGFyZ2V0LmZlZFRpbWVyID0gTWF0aC5tYXgodGFyZ2V0LmZlZFRpbWVyLCAxMCk7XG4gICAgICAgIHRoaXMudml0YW1pbnMgPSBNYXRoLm1pbigxMDAsIHRoaXMudml0YW1pbnMgKyA1KTtcbiAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3BvbGxlbl9ib29zdCcsIGNvbDogdGFyZ2V0LmNvbCwgcm93OiB0YXJnZXQucm93LCB0ZXh0OiAnUG9sbGVuIScsIGNvbG9yOiAnI2Y3Yzk0OCcgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmV2ZW50ID09PSAnc3VnYXJfd2F2ZScgJiYgdGhpcy5ldmVudFRpY2tBY2MgPj0gNC4yKSB7XG4gICAgICB0aGlzLmV2ZW50VGlja0FjYyA9IDA7XG4gICAgICB0aGlzLnNwYXduU3VnYXJDaGFsbGVuZ2UoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZXZlbnQgPT09ICdhbnRpYmlvdGljJyAmJiB0aGlzLmV2ZW50UGhhc2UgPT09ICd3YXJuaW5nJyAmJiB0aGlzLmV2ZW50VGltZXIgPD0gOC41ICYmICF0aGlzLmFudGliaW90aWNBcHBsaWVkKSB7XG4gICAgICB0aGlzLmV2ZW50UGhhc2UgPSAnYWN0aXZlJztcbiAgICAgIHRoaXMuYW50aWJpb3RpY0FwcGxpZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hcHBseUFudGliaW90aWNTd2VlcCgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmV2ZW50VGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5ldmVudEluZGV4ID0gKHRoaXMuZXZlbnRJbmRleCArIDEpICUgRVZFTlRfU0VRVUVOQ0UubGVuZ3RoO1xuICAgICAgdGhpcy5zdGFydEV2ZW50KEVWRU5UX1NFUVVFTkNFW3RoaXMuZXZlbnRJbmRleF0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRFdmVudChuZXh0OiBFY29zeXN0ZW1FdmVudFR5cGUpOiB2b2lkIHtcbiAgICB0aGlzLmV2ZW50ID0gbmV4dDtcbiAgICB0aGlzLmV2ZW50VGlja0FjYyA9IDA7XG4gICAgdGhpcy5hbnRpYmlvdGljQXBwbGllZCA9IGZhbHNlO1xuXG4gICAgaWYgKG5leHQgPT09ICdjYWxtJykge1xuICAgICAgdGhpcy5ldmVudFBoYXNlID0gJ2FjdGl2ZSc7XG4gICAgICB0aGlzLmV2ZW50VGltZXIgPSAxNDtcbiAgICB9IGVsc2UgaWYgKG5leHQgPT09ICdmZXN0aXZhbCcpIHtcbiAgICAgIHRoaXMuZXZlbnRQaGFzZSA9ICdhY3RpdmUnO1xuICAgICAgdGhpcy5ldmVudFRpbWVyID0gMTY7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKDEwMCwgdGhpcy5lbmVyZ3kgKyAyNSk7XG4gICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnZmVzdGl2YWxfc3RhcnQnLCB0ZXh0OiAnU2Vhc29uYWwgRmliZXIgRmVzdGl2YWwhJywgY29sb3I6ICcjM2JiNTliJyB9KTtcbiAgICB9IGVsc2UgaWYgKG5leHQgPT09ICdwb2xsZW4nKSB7XG4gICAgICB0aGlzLmV2ZW50UGhhc2UgPSAnYWN0aXZlJztcbiAgICAgIHRoaXMuZXZlbnRUaW1lciA9IDE1O1xuICAgIH0gZWxzZSBpZiAobmV4dCA9PT0gJ3RyYXZlbGVyJykge1xuICAgICAgdGhpcy5ldmVudFBoYXNlID0gJ2FjdGl2ZSc7XG4gICAgICB0aGlzLmV2ZW50VGltZXIgPSAxMjtcbiAgICAgIGNvbnN0IGVtcHR5ID0gdGhpcy5jZWxscy5maWx0ZXIoKGMpID0+ICFjLnNwZWNpZXMgJiYgIWMuaXNTcG9yZSk7XG4gICAgICBpZiAoZW1wdHkubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBwaWNrID0gZW1wdHlbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIGVtcHR5Lmxlbmd0aCldO1xuICAgICAgICB0aGlzLnBsYW50Q29sb255KHBpY2suY29sLCBwaWNrLnJvdywgJ2Fra2VybWFuc2lhJywgMSk7XG4gICAgICAgIHRoaXMuZW1pdCh7XG4gICAgICAgICAgdHlwZTogJ3RyYXZlbGVyX2Fycml2ZScsXG4gICAgICAgICAgY29sOiBwaWNrLmNvbCxcbiAgICAgICAgICByb3c6IHBpY2sucm93LFxuICAgICAgICAgIHRleHQ6ICdBa2tlcm1hbnNpYSBBcnJpdmVkIScsXG4gICAgICAgICAgY29sb3I6ICcjZTY2YTllJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMucmVjb21wdXRlRGl2ZXJzaXR5KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChuZXh0ID09PSAnc3VnYXJfd2F2ZScpIHtcbiAgICAgIHRoaXMuZXZlbnRQaGFzZSA9ICdhY3RpdmUnO1xuICAgICAgdGhpcy5ldmVudFRpbWVyID0gMTY7XG4gICAgICB0aGlzLnNwYXduU3VnYXJDaGFsbGVuZ2UoKTtcbiAgICB9IGVsc2UgaWYgKG5leHQgPT09ICdhbnRpYmlvdGljJykge1xuICAgICAgdGhpcy5ldmVudFBoYXNlID0gJ3dhcm5pbmcnO1xuICAgICAgdGhpcy5ldmVudFRpbWVyID0gMTM7IC8vIDQuNXMgd2FybmluZywgdGhlbiBzd2VlcCBhdCA4LjVzXG4gICAgICB0aGlzLmVtaXQoe1xuICAgICAgICB0eXBlOiAnYW50aWJpb3RpY193YXJuJyxcbiAgICAgICAgdGV4dDogJ0FudGliaW90aWMgSW5jb21pbmchIFVzZSBCaW9maWxtIScsXG4gICAgICAgIGNvbG9yOiAnI2U2OGEyZScsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3VnYXJDaGFsbGVuZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgZW1wdHkgPSB0aGlzLmNlbGxzLmZpbHRlcigoYykgPT4gIWMuc3BlY2llcyAmJiAhYy5pc1Nwb3JlKTtcbiAgICBpZiAoZW1wdHkubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgcGljayA9IGVtcHR5W01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBlbXB0eS5sZW5ndGgpXTtcblxuICAgIC8vIEhpZ2ggSW1tdW5lIERlZmVuc2UgU2hpZWxkIGludGVyY2VwdHMgcGF0aG9nZW5zIVxuICAgIGlmICh0aGlzLnNoaWVsZCA+PSA2MiAmJiB0aGlzLnJhbmQoKSA8IDAuNzIpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNDA7XG4gICAgICB0aGlzLmVtaXQoe1xuICAgICAgICB0eXBlOiAnc2hpZWxkX3phcCcsXG4gICAgICAgIGNvbDogcGljay5jb2wsXG4gICAgICAgIHJvdzogcGljay5yb3csXG4gICAgICAgIHRleHQ6ICdTaGllbGQgQmxvY2tlZCEnLFxuICAgICAgICBjb2xvcjogJyM1ZmQzYmMnLFxuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wbGFudENvbG9ueShwaWNrLmNvbCwgcGljay5yb3csICdwYXRob2dlbicsIDEpO1xuICAgIHRoaXMuZW1pdCh7XG4gICAgICB0eXBlOiAnc3VnYXJfZHJvcCcsXG4gICAgICBjb2w6IHBpY2suY29sLFxuICAgICAgcm93OiBwaWNrLnJvdyxcbiAgICAgIHRleHQ6ICdQYXRob2dlbiEnLFxuICAgICAgY29sb3I6ICcjYzk0MzZkJyxcbiAgICB9KTtcbiAgICB0aGlzLnJlY29tcHV0ZURpdmVyc2l0eSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUFudGliaW90aWNTd2VlcCgpOiB2b2lkIHtcbiAgICBsZXQgc3BvcmVDb3VudCA9IDA7XG4gICAgbGV0IHByb3RlY3RlZENvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5jZWxscykge1xuICAgICAgaWYgKCFjZWxsLnNwZWNpZXMpIGNvbnRpbnVlO1xuICAgICAgaWYgKGNlbGwuc3BlY2llcyA9PT0gJ3BhdGhvZ2VuJykge1xuICAgICAgICAvLyBCcm9hZC1zcGVjdHJ1bSB3aXBlcyBzb21lIHBhdGhvZ2VucyB0b28sIGJ1dCBvcGVucyBuaWNoZXNcbiAgICAgICAgaWYgKHRoaXMucmFuZCgpIDwgMC41KSB7XG4gICAgICAgICAgY2VsbC5zcGVjaWVzID0gbnVsbDtcbiAgICAgICAgICBjZWxsLmxldmVsID0gMDtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKGNlbGwuYmlvZmlsbSA+PSAyNSkge1xuICAgICAgICAvLyBQcm90ZWN0aXZlIGJpb2ZpbG0gc2F2ZXMgdGhlIGNvbG9ueSFcbiAgICAgICAgY2VsbC5iaW9maWxtID0gTWF0aC5tYXgoMCwgY2VsbC5iaW9maWxtIC0gNTUpO1xuICAgICAgICBwcm90ZWN0ZWRDb3VudCsrO1xuICAgICAgfSBlbHNlIGlmIChjZWxsLmxldmVsID49IDIgfHwgdGhpcy5yYW5kKCkgPCAwLjY1KSB7XG4gICAgICAgIC8vIFJhcGlkIFNwb3JlIFJlc3RpbmchXG4gICAgICAgIGNlbGwuc3BvcmVTcGVjaWVzID0gY2VsbC5zcGVjaWVzO1xuICAgICAgICBjZWxsLnNwZWNpZXMgPSBudWxsO1xuICAgICAgICBjZWxsLmlzU3BvcmUgPSB0cnVlO1xuICAgICAgICBjZWxsLnNwb3JlVGltZXIgPSA5LjA7XG4gICAgICAgIHNwb3JlQ291bnQrKztcbiAgICAgICAgdGhpcy5lbWl0KHsgdHlwZTogJ3Nwb3JlX2VudGVyJywgY29sOiBjZWxsLmNvbCwgcm93OiBjZWxsLnJvdywgdGV4dDogJ1Nwb3JlIFJlc3QnLCBjb2xvcjogJyNmN2M5NDgnIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gVnVsbmVyYWJsZSBzbWFsbCBjb2xvbnkgaXMgd2lwZWQgb3V0XG4gICAgICAgIGNlbGwuc3BlY2llcyA9IG51bGw7XG4gICAgICAgIGNlbGwubGV2ZWwgPSAwO1xuICAgICAgICBjZWxsLmhlYWx0aCA9IDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KHtcbiAgICAgIHR5cGU6ICdhbnRpYmlvdGljX2hpdCcsXG4gICAgICB0ZXh0OiBwcm90ZWN0ZWRDb3VudCA+IDAgPyBgQmlvZmlsbSBTYXZlZCAke3Byb3RlY3RlZENvdW50fSFgIDogYCR7c3BvcmVDb3VudH0gQ29sb25pZXMgRW50ZXJlZCBTcG9yZXMhYCxcbiAgICAgIGNvbG9yOiAnI2U2OGEyZScsXG4gICAgfSk7XG4gICAgdGhpcy5yZWNvbXB1dGVEaXZlcnNpdHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTcG9yZUNvdW50KCk6IG51bWJlciB7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jZWxscykgaWYgKGMuaXNTcG9yZSkgY291bnQrKztcbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwdWJsaWMgcmVjb21wdXRlRGl2ZXJzaXR5KCk6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50czogUmVjb3JkPEJlbmVmaWNpYWxTcGVjaWVzLCBudW1iZXI+ID0ge1xuICAgICAgYmlmaWRvOiAwLFxuICAgICAgbGFjdG86IDAsXG4gICAgICBidXR5cm86IDAsXG4gICAgICBha2tlcm1hbnNpYTogMCxcbiAgICB9O1xuICAgIGxldCB0b3RhbEdvb2QgPSAwO1xuICAgIGxldCBwYXRob2dlbnMgPSAwO1xuICAgIGZvciAoY29uc3QgY2VsbCBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICBpZiAoIWNlbGwuc3BlY2llcykgY29udGludWU7XG4gICAgICBpZiAoY2VsbC5zcGVjaWVzID09PSAncGF0aG9nZW4nKSB7XG4gICAgICAgIHBhdGhvZ2VucysrO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY291bnRzW2NlbGwuc3BlY2llc10gKz0gY2VsbC5sZXZlbDtcbiAgICAgICAgdG90YWxHb29kICs9IGNlbGwubGV2ZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRvdGFsR29vZCA9PT0gMCkge1xuICAgICAgdGhpcy5kaXZlcnNpdHkgPSAwO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNoYW5ub24tbGlrZSBldmVubmVzcyArIHNwZWNpZXMgcmljaG5lc3MgKyBjb3ZlcmFnZVxuICAgIGxldCBzaGFubm9uID0gMDtcbiAgICBsZXQgc3BlY2llc1ByZXNlbnQgPSAwO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIFsnYmlmaWRvJywgJ2xhY3RvJywgJ2J1dHlybycsICdha2tlcm1hbnNpYSddIGFzIEJlbmVmaWNpYWxTcGVjaWVzW10pIHtcbiAgICAgIGlmIChjb3VudHNba2V5XSA+IDApIHtcbiAgICAgICAgc3BlY2llc1ByZXNlbnQrKztcbiAgICAgICAgY29uc3QgcCA9IGNvdW50c1trZXldIC8gdG90YWxHb29kO1xuICAgICAgICBzaGFubm9uIC09IHAgKiBNYXRoLmxvZyhwKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY29uc3QgbWF4U2hhbm5vbiA9IE1hdGgubG9nKDQpOyAvLyAxLjM4NlxuICAgIGNvbnN0IGV2ZW5uZXNzID0gc2hhbm5vbiAvIG1heFNoYW5ub247IC8vIDAuLjFcbiAgICBjb25zdCByaWNobmVzc0JvbnVzID0gKHNwZWNpZXNQcmVzZW50IC8gNCkgKiAzODtcbiAgICBjb25zdCBjb3ZlcmFnZUJvbnVzID0gTWF0aC5taW4oMSwgdG90YWxHb29kIC8gMTYpICogMjg7XG4gICAgY29uc3QgcmF3ID0gZXZlbm5lc3MgKiA0MiArIHJpY2huZXNzQm9udXMgKyBjb3ZlcmFnZUJvbnVzIC0gcGF0aG9nZW5zICogOTtcbiAgICB0aGlzLmRpdmVyc2l0eSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCByYXcpKSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGxldCBiZW5lZmljaWFsQ291bnQgPSAwO1xuICAgIGxldCBwYXRob2dlbkNvdW50ID0gMDtcbiAgICBsZXQgc3BvcmVDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIGlmIChjLmlzU3BvcmUpIHNwb3JlQ291bnQrKztcbiAgICAgIGVsc2UgaWYgKGMuc3BlY2llcyA9PT0gJ3BhdGhvZ2VuJykgcGF0aG9nZW5Db3VudCsrO1xuICAgICAgZWxzZSBpZiAoYy5zcGVjaWVzKSBiZW5lZmljaWFsQ291bnQrKztcbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogTWF0aC5mbG9vcih0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5jZWlsKHRoaXMudml0YWxpdHkgLyAzNCksXG4gICAgICB2aXRhbGl0eTogTWF0aC5yb3VuZCh0aGlzLnZpdGFsaXR5KSxcbiAgICAgIGRpdmVyc2l0eTogdGhpcy5kaXZlcnNpdHksXG4gICAgICBzaGllbGQ6IE1hdGgucm91bmQodGhpcy5zaGllbGQpLFxuICAgICAgZW5lcmd5OiBNYXRoLnJvdW5kKHRoaXMuZW5lcmd5KSxcbiAgICAgIHZpdGFtaW5zOiBNYXRoLnJvdW5kKHRoaXMudml0YW1pbnMpLFxuICAgICAgc2NmYVRvdGFsOiBNYXRoLmZsb29yKHRoaXMuc2NmYVRvdGFsKSxcbiAgICAgIGJsb29tUHJvZ3Jlc3M6IE1hdGgucm91bmQodGhpcy5ibG9vbVByb2dyZXNzKSxcbiAgICAgIGJsb29tVGllcjogdGhpcy5ibG9vbVRpZXIsXG4gICAgICBldmVudDogdGhpcy5ldmVudCxcbiAgICAgIGV2ZW50UGhhc2U6IHRoaXMuZXZlbnRQaGFzZSxcbiAgICAgIGV2ZW50VGltZXI6IE51bWJlcih0aGlzLmV2ZW50VGltZXIudG9GaXhlZCgxKSksXG4gICAgICBzZWxlY3RlZEZpYmVyOiB0aGlzLnNlbGVjdGVkRmliZXIsXG4gICAgICBiZW5lZmljaWFsQ291bnQsXG4gICAgICBwYXRob2dlbkNvdW50LFxuICAgICAgc3BvcmVDb3VudCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBjb2w6IHRoaXMuY3Vyc29yQ29sLFxuICAgICAgICByb3c6IHRoaXMuY3Vyc29yUm93LFxuICAgICAgICBzZWxlY3RlZEZpYmVyOiB0aGlzLnNlbGVjdGVkRmliZXIsXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxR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
