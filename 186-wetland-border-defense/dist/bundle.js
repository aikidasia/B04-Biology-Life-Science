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

  // ../tmp/pf-build-phaser-shim-VbnPdB/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VbnPdB/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/WetlandScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/mapData.ts
  var MARSH_ISLANDS = [
    // North-Central Marsh Island
    {
      name: "North Marsh",
      points: [
        { x: 375, y: 115 },
        { x: 525, y: 78 },
        { x: 730, y: 88 },
        { x: 860, y: 145 },
        { x: 855, y: 268 },
        { x: 755, y: 325 },
        { x: 540, y: 318 },
        { x: 395, y: 262 },
        { x: 345, y: 188 }
      ]
    },
    // South-Central Marsh Island
    {
      name: "South Marsh",
      points: [
        { x: 380, y: 535 },
        { x: 545, y: 495 },
        { x: 760, y: 505 },
        { x: 875, y: 575 },
        { x: 845, y: 725 },
        { x: 675, y: 785 },
        { x: 465, y: 775 },
        { x: 355, y: 695 },
        { x: 335, y: 605 }
      ]
    },
    // Eastern Native Sanctuary Peninsula
    {
      name: "Eastern Sanctuary",
      points: [
        { x: 1030, y: 115 },
        { x: 1245, y: 92 },
        { x: 1385, y: 155 },
        { x: 1405, y: 430 },
        { x: 1380, y: 725 },
        { x: 1215, y: 785 },
        { x: 1035, y: 745 },
        { x: 975, y: 585 },
        { x: 1030, y: 430 },
        { x: 980, y: 270 }
      ]
    }
  ];
  var ZONE_DEFS = [
    // Lakeside Checkpoints (Docks)
    {
      id: "dock_nw",
      name: "North Pier Checkpoint",
      x: 330,
      y: 195,
      radius: 54,
      terrain: "dock",
      neighbors: ["water_n", "shore_n", "marsh_nw"]
    },
    {
      id: "dock_mid",
      name: "Central Inlet Dock",
      x: 295,
      y: 425,
      radius: 54,
      terrain: "dock",
      neighbors: ["water_c", "shore_n", "shore_s"]
    },
    {
      id: "dock_sw",
      name: "South Marina Gate",
      x: 330,
      y: 655,
      radius: 54,
      terrain: "dock",
      neighbors: ["water_s", "shore_s", "marsh_sw"]
    },
    {
      id: "dock_east",
      name: "Sanctuary Crossing",
      x: 945,
      y: 425,
      radius: 54,
      terrain: "dock",
      neighbors: ["water_c", "water_n", "water_s", "marsh_e_n", "marsh_e_s"]
    },
    // Waterway Channels
    {
      id: "water_n",
      name: "North Channel",
      x: 915,
      y: 210,
      radius: 52,
      terrain: "water",
      neighbors: ["dock_nw", "dock_east", "marsh_nw", "marsh_e_n"]
    },
    {
      id: "water_c",
      name: "Middle Bayou",
      x: 620,
      y: 412,
      radius: 54,
      terrain: "water",
      neighbors: ["dock_mid", "dock_east", "shore_n", "shore_s"]
    },
    {
      id: "water_s",
      name: "South Channel",
      x: 920,
      y: 645,
      radius: 52,
      terrain: "water",
      neighbors: ["dock_sw", "dock_east", "marsh_sw", "marsh_e_s"]
    },
    // Shoreline Zones
    {
      id: "shore_n",
      name: "Willow Shore",
      x: 520,
      y: 265,
      radius: 54,
      terrain: "shore",
      neighbors: ["dock_nw", "dock_mid", "water_c", "marsh_nw"]
    },
    {
      id: "shore_s",
      name: "Cattail Bank",
      x: 525,
      y: 575,
      radius: 54,
      terrain: "shore",
      neighbors: ["dock_mid", "dock_sw", "water_c", "marsh_sw"]
    },
    {
      id: "shore_e",
      name: "Heron Cove",
      x: 1090,
      y: 430,
      radius: 54,
      terrain: "shore",
      neighbors: ["dock_east", "marsh_e_n", "marsh_e_s", "refuge_core"]
    },
    // Interior Marshland & Native Refuges
    {
      id: "marsh_nw",
      name: "North Sedge Refuge",
      x: 705,
      y: 195,
      radius: 56,
      terrain: "marsh",
      neighbors: ["dock_nw", "shore_n", "water_n"],
      initialRefuge: true
    },
    {
      id: "marsh_sw",
      name: "South Reed Marsh",
      x: 710,
      y: 655,
      radius: 56,
      terrain: "marsh",
      neighbors: ["dock_sw", "shore_s", "water_s"],
      initialRefuge: true
    },
    {
      id: "marsh_e_n",
      name: "Cedar Sanctuary",
      x: 1215,
      y: 225,
      radius: 58,
      terrain: "marsh",
      neighbors: ["water_n", "dock_east", "shore_e", "refuge_core"],
      initialRefuge: true
    },
    {
      id: "marsh_e_s",
      name: "Lilypad Sanctuary",
      x: 1215,
      y: 635,
      radius: 58,
      terrain: "marsh",
      neighbors: ["water_s", "dock_east", "shore_e", "refuge_core"],
      initialRefuge: true
    },
    {
      id: "refuge_core",
      name: "Great Lakes Heart",
      x: 1280,
      y: 430,
      radius: 60,
      terrain: "marsh",
      neighbors: ["shore_e", "marsh_e_n", "marsh_e_s"],
      initialRefuge: true
    }
  ];
  var BOAT_LANES = [
    {
      id: "lane_north",
      dockZoneId: "dock_nw",
      targetWaterZoneId: "water_n",
      waypoints: [
        { x: 40, y: 120 },
        { x: 255, y: 155 },
        { x: 345, y: 80 },
        { x: 915, y: 95 },
        { x: 915, y: 210 }
      ]
    },
    {
      id: "lane_center",
      dockZoneId: "dock_mid",
      targetWaterZoneId: "water_c",
      waypoints: [
        { x: 40, y: 425 },
        { x: 295, y: 425 },
        { x: 620, y: 412 },
        { x: 945, y: 425 }
      ]
    },
    {
      id: "lane_south",
      dockZoneId: "dock_sw",
      targetWaterZoneId: "water_s",
      waypoints: [
        { x: 40, y: 740 },
        { x: 265, y: 715 },
        { x: 365, y: 795 },
        { x: 920, y: 790 },
        { x: 920, y: 645 }
      ]
    }
  ];

  // src/types.ts
  var UPGRADE_CONFIGS = [
    {
      key: "gates",
      title: "Automated Hull Gates",
      desc: "Inspection stations scan +25% wider and scrub zebra mussels & boats faster.",
      baseCost: 55,
      costStep: 35,
      maxLevel: 3
    },
    {
      key: "crew",
      title: "Ranger Crew Training",
      desc: "Warden and Removal Crews clear purple invasive patches +35% faster.",
      baseCost: 50,
      costStep: 35,
      maxLevel: 3
    },
    {
      key: "research",
      title: "Biological Balance",
      desc: "Wetland research introduces native controls, slowing the invasive J-curve by 18%.",
      baseCost: 65,
      costStep: 40,
      maxLevel: 3
    },
    {
      key: "boots",
      title: "Amphibious Patrol Gear",
      desc: "Boosts warden patrol speed +18% and reduces murky sediment slowdown.",
      baseCost: 45,
      costStep: 30,
      maxLevel: 3
    }
  ];
  var TOOL_COSTS = {
    patrol: 0,
    station: 45,
    crew: 55,
    refuge: 50
  };
  var WORLD_WIDTH = 1440;
  var WORLD_HEIGHT = 860;
  var TOTAL_SHIFTS = 5;
  var SHIFT_DURATION_S = 55;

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
  var SFX_TRACKS = {
    bgm: "assets/audio/wetland_bgm.mp3",
    clear_chime: "assets/audio/clear_chime.wav",
    water_ripple: "assets/audio/water_ripple.wav",
    ranger_cheer: "assets/audio/ranger_cheer.wav",
    deploy_station: "assets/audio/deploy_station.wav",
    boat_whistle: "assets/audio/boat_whistle.wav",
    debris_clear: "assets/audio/debris_clear.wav",
    emergency_alert: "assets/audio/emergency_alert.wav",
    upgrade_fanfare: "assets/audio/upgrade_fanfare.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var WetlandAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "wetland_border_defense_mute",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(SFX_TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      if (key === "bgm") return;
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.72,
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
  var wetlandAudio = new WetlandAudio();

  // src/scenes/WetlandScene.ts
  var WetlandScene = class extends import_phaser.default.Scene {
    hooks;
    // Core simulation state
    screen = "title";
    paused = false;
    score = 0;
    grants = 120;
    biodiversity = 86;
    shift = 1;
    shiftTimeLeft = SHIFT_DURATION_S;
    patchesCleared = 0;
    totalPatchesClearedRun = 0;
    activeTool = "patrol";
    upgrades = { gates: 0, crew: 0, research: 0, boots: 0 };
    // World entities
    zones = /* @__PURE__ */ new Map();
    zoneVisuals = /* @__PURE__ */ new Map();
    boats = [];
    debrisJams = [];
    sedimentPlumes = [];
    hoppingToads = [];
    migratoryBirds = [];
    ripples = [];
    // Warden player
    wardenX = 520;
    wardenY = 420;
    wardenAngle = 0;
    wardenTarget = null;
    wardenSprite;
    wardenRing;
    wardenWakeTimer = 0;
    // Visual layers
    waterTile;
    pathwayGfx;
    overlayGfx;
    emergencyGfx;
    rippleGfx;
    // Timers & Emergency
    activeEmergency = null;
    nextEmergencyIn = 18;
    emergencyCountThisShift = 0;
    nextBoatIn = 6;
    nextInvasiveSpawnIn = 4.5;
    nextDebrisIn = 15;
    nextSedimentIn = 19;
    nextId = 1;
    simClock = 0;
    hudSyncTimer = 0;
    rainOffset = 0;
    // Input
    cursors;
    wasd;
    resizeHandler;
    constructor() {
      super({ key: "WetlandScene" });
    }
    setHooks(hooks) {
      this.hooks = hooks;
    }
    preload() {
      this.load.image("water_tile", "assets/backgrounds/water_tile.png");
      this.load.image("marsh_tile", "assets/backgrounds/marsh_tile.png");
      this.load.image("warden", "assets/sprites/warden.png");
      this.load.image("boat_station", "assets/sprites/boat_station.png");
      this.load.image("removal_crew", "assets/sprites/removal_crew.png");
      this.load.image("native_refuge", "assets/sprites/native_refuge.png");
      this.load.image("invasive_mussels", "assets/sprites/invasive_mussels.png");
      this.load.image("invasive_kudzu", "assets/sprites/invasive_kudzu.png");
      this.load.image("invasive_toad", "assets/sprites/invasive_toad.png");
      this.load.image("tourist_boat", "assets/sprites/tourist_boat.png");
      this.load.image("debris_jam", "assets/sprites/debris_jam.png");
      this.load.image("migratory_bird", "assets/sprites/migratory_bird.png");
    }
    create() {
      this.zones.clear();
      this.zoneVisuals.clear();
      this.boats = [];
      this.debrisJams = [];
      this.sedimentPlumes = [];
      this.hoppingToads = [];
      this.migratoryBirds = [];
      this.ripples = [];
      this.activeEmergency = null;
      this.simClock = 0;
      this.wardenWakeTimer = 0;
      this.hudSyncTimer = 0;
      this.rainOffset = 0;
      this.waterTile = this.add.tileSprite(
        WORLD_WIDTH / 2,
        WORLD_HEIGHT / 2,
        WORLD_WIDTH + 1400,
        WORLD_HEIGHT + 900,
        "water_tile"
      );
      this.waterTile.setDepth(0);
      this.bakeMarshIslandsTexture();
      const marshLayer = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "marsh_islands_layer");
      marshLayer.setDepth(2);
      this.pathwayGfx = this.add.graphics().setDepth(4);
      this.drawPathwaysAndDocks();
      this.overlayGfx = this.add.graphics().setDepth(6);
      this.rippleGfx = this.add.graphics().setDepth(14);
      this.emergencyGfx = this.add.graphics().setDepth(24);
      this.initZones();
      this.wardenRing = this.add.graphics().setDepth(16);
      this.wardenSprite = this.add.image(this.wardenX, this.wardenY, "warden");
      this.wardenSprite.setScale(0.28);
      this.wardenSprite.setDepth(18);
      this.setupInput();
      this.updateLayout();
      this.resizeHandler = () => this.updateLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.seedDemoState();
      this.hooks?.ui.setScreen(this.screen);
      this.syncHud();
    }
    bakeMarshIslandsTexture() {
      if (this.textures.exists("marsh_islands_layer")) return;
      const canvasTex = this.textures.createCanvas("marsh_islands_layer", WORLD_WIDTH, WORLD_HEIGHT);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      const marshImg = this.textures.get("marsh_tile").getSourceImage();
      const pattern = ctx.createPattern(marshImg, "repeat");
      const traceSmoothPoly = (pts) => {
        ctx.beginPath();
        const n = pts.length;
        for (let i = 0; i < n; i++) {
          const curr = pts[i];
          const next = pts[(i + 1) % n];
          const midX = (curr.x + next.x) / 2;
          const midY = (curr.y + next.y) / 2;
          if (i === 0) {
            const prev = pts[n - 1];
            ctx.moveTo((prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
          }
          ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
        }
        ctx.closePath();
      };
      for (const island of MARSH_ISLANDS) {
        ctx.save();
        traceSmoothPoly(island.points);
        ctx.lineWidth = 34;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(116, 224, 212, 0.34)";
        ctx.stroke();
        ctx.lineWidth = 18;
        ctx.strokeStyle = "#d4be8a";
        ctx.stroke();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#2d4d3a";
        ctx.stroke();
        ctx.clip();
        if (pattern) {
          ctx.save();
          ctx.scale(0.38, 0.38);
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, WORLD_WIDTH / 0.38, WORLD_HEIGHT / 0.38);
          ctx.restore();
        } else {
          ctx.fillStyle = "#3d8b59";
          ctx.fill();
        }
        ctx.lineWidth = 8;
        ctx.strokeStyle = "rgba(148, 226, 138, 0.32)";
        ctx.stroke();
        ctx.restore();
      }
      canvasTex.refresh();
    }
    drawPathwaysAndDocks() {
      const g = this.pathwayGfx;
      g.clear();
      const drawn = /* @__PURE__ */ new Set();
      for (const z of ZONE_DEFS) {
        for (const nId of z.neighbors) {
          const key = z.id < nId ? `${z.id}-${nId}` : `${nId}-${z.id}`;
          if (drawn.has(key)) continue;
          drawn.add(key);
          const nb = ZONE_DEFS.find((d) => d.id === nId);
          if (!nb) continue;
          g.lineStyle(3, 15267564, 0.22);
          g.beginPath();
          g.moveTo(z.x, z.y);
          g.lineTo(nb.x, nb.y);
          g.strokePath();
        }
      }
      for (const z of ZONE_DEFS) {
        if (z.terrain === "dock") {
          g.fillStyle(9265980, 0.92);
          g.fillRoundedRect(z.x - 36, z.y - 28, 72, 56, 8);
          g.lineStyle(3, 4927770, 0.95);
          g.strokeRoundedRect(z.x - 36, z.y - 28, 72, 56, 8);
          g.lineStyle(1.5, 6241825, 0.65);
          for (let px = z.x - 24; px <= z.x + 24; px += 12) {
            g.beginPath();
            g.moveTo(px, z.y - 26);
            g.lineTo(px, z.y + 26);
            g.strokePath();
          }
        }
      }
    }
    initZones() {
      for (const def of ZONE_DEFS) {
        const state = {
          def,
          invasiveType: null,
          population: 0,
          nativeHealth: def.initialRefuge ? 100 : 80,
          hasStation: false,
          hasCrew: false,
          hasRefuge: Boolean(def.initialRefuge),
          birdRushTarget: false,
          birdRushTimer: 0,
          spreadCooldown: 4
        };
        this.zones.set(def.id, state);
        const baseGlow = this.add.graphics().setDepth(7);
        const labelText = this.add.text(def.x, def.y + def.radius + 8, def.name, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#eef8f0",
          stroke: "#0d2626",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(15);
        const statusText = this.add.text(def.x, def.y - def.radius - 10, "", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "15px",
          color: "#ffe57f",
          stroke: "#1c0c29",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(21);
        const vis = { baseGlow, statusText, labelText };
        if (state.hasRefuge) {
          vis.refugeSprite = this.add.image(def.x, def.y, "native_refuge").setScale(0.32).setDepth(8);
        }
        this.zoneVisuals.set(def.id, vis);
      }
    }
    seedDemoState() {
      this.infectZone("dock_nw", "mussels", 38);
      this.infectZone("shore_s", "kudzu", 42);
      this.infectZone("water_c", "mussels", 28);
    }
    setupInput() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          E: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E)
        };
        this.input.keyboard.on("keydown-ONE", () => this.selectTool("patrol"));
        this.input.keyboard.on("keydown-TWO", () => this.selectTool("station"));
        this.input.keyboard.on("keydown-THREE", () => this.selectTool("crew"));
        this.input.keyboard.on("keydown-FOUR", () => this.selectTool("refuge"));
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        wetlandAudio.unlockAndStartBgm();
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.handleMapClick(worldPt.x, worldPt.y);
      });
    }
    updateLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const cam = this.cameras.main;
      if (!cam) return;
      const usableH = Math.max(220, h - 110);
      const usableW = Math.max(320, w - 16);
      const zoom = Math.min(usableW / WORLD_WIDTH, usableH / WORLD_HEIGHT);
      cam.setZoom(Math.max(0.32, zoom));
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 4);
    }
    // ---- Public API called by UI & window.game ----
    startNewGame() {
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.grants = 120;
      this.biodiversity = 88;
      this.shift = 1;
      this.shiftTimeLeft = SHIFT_DURATION_S;
      this.patchesCleared = 0;
      this.totalPatchesClearedRun = 0;
      this.activeTool = "patrol";
      this.upgrades = { gates: 0, crew: 0, research: 0, boots: 0 };
      this.wardenX = 520;
      this.wardenY = 420;
      this.wardenTarget = null;
      this.activeEmergency = null;
      this.emergencyCountThisShift = 0;
      this.nextEmergencyIn = 15;
      this.nextBoatIn = 5;
      this.nextInvasiveSpawnIn = 4;
      this.nextDebrisIn = 14;
      this.nextSedimentIn = 18;
      this.clearDynamicEntities();
      this.resetZonesForNewRun();
      this.infectZone("dock_nw", "mussels", 30);
      this.infectZone("shore_s", "kudzu", 28);
      this.hooks?.ui.setScreen("playing");
      this.syncHud();
    }
    startNextShift() {
      this.shift += 1;
      this.screen = "playing";
      this.paused = false;
      this.shiftTimeLeft = SHIFT_DURATION_S;
      this.patchesCleared = 0;
      this.activeEmergency = null;
      this.emergencyCountThisShift = 0;
      this.nextEmergencyIn = Math.max(10, 15 - this.shift * 1.2);
      this.nextBoatIn = Math.max(3.5, 6 - this.shift * 0.5);
      this.nextInvasiveSpawnIn = Math.max(3.2, 5.2 - this.shift * 0.4);
      this.nextDebrisIn = 12;
      this.nextSedimentIn = 14;
      for (const b of this.boats) b.sprite.destroy();
      this.boats = [];
      for (const bird of this.migratoryBirds) bird.sprite.destroy();
      this.migratoryBirds = [];
      for (const p of this.sedimentPlumes) p.gfx.destroy();
      this.sedimentPlumes = [];
      for (const z of this.zones.values()) {
        z.birdRushTarget = false;
        z.birdRushTimer = 0;
      }
      const starterCount = Math.min(3, 1 + Math.floor(this.shift / 2));
      for (let i = 0; i < starterCount; i++) {
        this.spawnRandomInvasive();
      }
      this.hooks?.ui.setScreen("playing");
      this.syncHud();
    }
    selectTool(tool) {
      this.activeTool = tool;
      this.syncHud();
    }
    buyUpgrade(key) {
      const cfg = UPGRADE_CONFIGS.find((c) => c.key === key);
      if (!cfg) return;
      const lvl = this.upgrades[key];
      if (lvl >= cfg.maxLevel) return;
      const cost = cfg.baseCost + lvl * cfg.costStep;
      if (this.grants < cost) return;
      this.grants -= cost;
      this.upgrades[key] = lvl + 1;
      this.hooks?.ui.renderUpgradeShop({
        completedShift: this.shift,
        grants: this.grants,
        biodiversity: this.biodiversity,
        patchesCleared: this.patchesCleared,
        upgrades: this.upgrades
      });
    }
    setPaused(p) {
      this.paused = p;
    }
    getStateSnapshot() {
      let invasiveCount = 0;
      for (const z of this.zones.values()) {
        if (z.invasiveType && z.population > 0) invasiveCount++;
      }
      return {
        screen: this.screen,
        score: Math.floor(this.score),
        lives: Math.max(0, Math.ceil(this.biodiversity / 20)),
        biodiversity: Math.round(this.biodiversity),
        grants: Math.floor(this.grants),
        shift: this.shift,
        shiftTimeLeft: Math.max(0, Math.round(this.shiftTimeLeft)),
        patchesCleared: this.totalPatchesClearedRun,
        invasiveCount,
        activeTool: this.activeTool,
        activeEmergency: this.activeEmergency?.type ?? null,
        player: { x: Math.round(this.wardenX), y: Math.round(this.wardenY) }
      };
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    // ---- Internal Setup & Reset ----
    clearDynamicEntities() {
      for (const b of this.boats) b.sprite.destroy();
      this.boats = [];
      for (const d of this.debrisJams) {
        d.sprite.destroy();
        d.ring.destroy();
      }
      this.debrisJams = [];
      for (const p of this.sedimentPlumes) p.gfx.destroy();
      this.sedimentPlumes = [];
      for (const t of this.hoppingToads) t.sprite.destroy();
      this.hoppingToads = [];
      for (const bird of this.migratoryBirds) bird.sprite.destroy();
      this.migratoryBirds = [];
      this.ripples = [];
    }
    resetZonesForNewRun() {
      for (const [id, z] of this.zones.entries()) {
        z.invasiveType = null;
        z.population = 0;
        z.nativeHealth = z.def.initialRefuge ? 100 : 80;
        z.hasStation = false;
        z.hasCrew = false;
        z.hasRefuge = Boolean(z.def.initialRefuge);
        z.birdRushTarget = false;
        z.birdRushTimer = 0;
        z.spreadCooldown = 4;
        const vis = this.zoneVisuals.get(id);
        vis.stationSprite?.destroy();
        vis.stationSprite = void 0;
        vis.crewSprite?.destroy();
        vis.crewSprite = void 0;
        vis.invasiveSprite?.destroy();
        vis.invasiveSprite = void 0;
        vis.refugeSprite?.destroy();
        vis.refugeSprite = void 0;
        if (z.hasRefuge) {
          vis.refugeSprite = this.add.image(z.def.x, z.def.y, "native_refuge").setScale(0.32).setDepth(8);
        }
        vis.statusText.setText("");
      }
    }
    // ---- Map Click & Placement Logic ----
    handleMapClick(wx, wy) {
      const clampedX = import_phaser.default.Math.Clamp(wx, 45, WORLD_WIDTH - 45);
      const clampedY = import_phaser.default.Math.Clamp(wy, 45, WORLD_HEIGHT - 45);
      if (this.activeTool === "patrol") {
        for (const boat of this.boats) {
          if (!boat.intercepted && import_phaser.default.Math.Distance.Between(clampedX, clampedY, boat.x, boat.y) < 58) {
            if (import_phaser.default.Math.Distance.Between(this.wardenX, this.wardenY, boat.x, boat.y) < 190) {
              this.interceptBoat(boat, "WARDEN INTERCEPT!");
            } else {
              this.wardenTarget = { x: boat.x, y: boat.y };
            }
            return;
          }
        }
      }
      let clickedZone = null;
      let bestDist = 72;
      for (const z of this.zones.values()) {
        const d = import_phaser.default.Math.Distance.Between(clampedX, clampedY, z.def.x, z.def.y);
        if (d < bestDist) {
          bestDist = d;
          clickedZone = z;
        }
      }
      if (this.activeTool !== "patrol" && clickedZone) {
        if (this.tryDeployTool(clickedZone, this.activeTool)) {
          this.activeTool = "patrol";
          this.syncHud();
          return;
        }
      }
      this.wardenTarget = { x: clampedX, y: clampedY };
      if (clickedZone && import_phaser.default.Math.Distance.Between(this.wardenX, this.wardenY, clickedZone.def.x, clickedZone.def.y) < 130) {
        this.performManualClearPulse(clickedZone);
      }
    }
    tryDeployTool(zone, tool) {
      const cost = TOOL_COSTS[tool];
      if (this.grants < cost) {
        this.spawnFloatingText(zone.def.x, zone.def.y - 24, "Need More Grants!", "#ff8080");
        return false;
      }
      const vis = this.zoneVisuals.get(zone.def.id);
      if (tool === "station") {
        if (zone.def.terrain !== "dock") {
          this.spawnFloatingText(zone.def.x, zone.def.y - 24, "Deploy at Docks Only!", "#ffd166");
          return false;
        }
        if (zone.hasStation) {
          this.spawnFloatingText(zone.def.x, zone.def.y - 24, "Station Already Built", "#ffd166");
          return false;
        }
        this.grants -= cost;
        zone.hasStation = true;
        vis.stationSprite = this.add.image(zone.def.x, zone.def.y, "boat_station").setScale(0.32).setDepth(10);
        wetlandAudio.playSfx("deploy_station");
        this.spawnRipple(zone.def.x, zone.def.y, 95, 3457993);
        this.spawnFloatingText(zone.def.x, zone.def.y - 34, "HULL STATION ONLINE!", "#6df0ff");
        this.score += 35;
        return true;
      }
      if (tool === "crew") {
        if (zone.hasCrew) {
          this.spawnFloatingText(zone.def.x, zone.def.y - 24, "Crew Already Here", "#ffd166");
          return false;
        }
        this.grants -= cost;
        zone.hasCrew = true;
        vis.crewSprite = this.add.image(zone.def.x + 18, zone.def.y + 12, "removal_crew").setScale(0.26).setDepth(10);
        wetlandAudio.playSfx("deploy_station");
        this.spawnRipple(zone.def.x, zone.def.y, 85, 7792780);
        this.spawnFloatingText(zone.def.x, zone.def.y - 34, "REMOVAL CREW DEPLOYED!", "#8ef5a8");
        this.score += 35;
        return true;
      }
      if (tool === "refuge") {
        if (zone.def.terrain === "water" || zone.def.terrain === "dock") {
          this.spawnFloatingText(zone.def.x, zone.def.y - 24, "Restore Marsh / Shore Only!", "#ffd166");
          return false;
        }
        if (zone.population > 15) {
          this.spawnFloatingText(zone.def.x, zone.def.y - 24, "Clear Invasives First!", "#e68aff");
          return false;
        }
        if (zone.hasRefuge && zone.nativeHealth >= 98) {
          this.spawnFloatingText(zone.def.x, zone.def.y - 24, "Refuge Already Thriving!", "#8ef5a8");
          return false;
        }
        this.grants -= cost;
        zone.hasRefuge = true;
        zone.nativeHealth = 100;
        zone.invasiveType = null;
        zone.population = 0;
        vis.invasiveSprite?.destroy();
        vis.invasiveSprite = void 0;
        if (!vis.refugeSprite) {
          vis.refugeSprite = this.add.image(zone.def.x, zone.def.y, "native_refuge").setScale(0.34).setDepth(8);
        }
        wetlandAudio.playSfx("water_ripple");
        wetlandAudio.playSfx("ranger_cheer", { volume: 0.65 });
        this.spawnSproutBurst(zone.def.x, zone.def.y);
        this.spawnRipple(zone.def.x, zone.def.y, 115, 4511356);
        this.spawnRipple(zone.def.x, zone.def.y, 85, 5227511);
        this.spawnFloatingText(zone.def.x, zone.def.y - 36, "NATIVE REFUGE RESTORED! +BIO", "#6ef09c");
        this.score += 60;
        return true;
      }
      return false;
    }
    // ---- Main Phaser Update Loop ----
    update(_time, deltaMs) {
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (!this.waterTile) return;
      this.simClock += dt;
      this.waterTile.tilePositionX += dt * 14;
      this.waterTile.tilePositionY += dt * 5;
      if (this.screen === "title") {
        this.updateRipples(dt);
        this.renderWorldOverlays();
        return;
      }
      if (this.screen !== "playing" || this.paused) {
        this.updateRipples(dt);
        return;
      }
      this.shiftTimeLeft -= dt;
      if (this.shiftTimeLeft <= 0) {
        this.completeShift();
        return;
      }
      this.updateWarden(dt);
      this.updateZones(dt);
      this.updateEmergencies(dt);
      this.updateBoats(dt);
      this.updateDebrisJams(dt);
      this.updateSedimentPlumes(dt);
      this.updateHoppingToads(dt);
      this.updateMigratoryBirds(dt);
      this.nextInvasiveSpawnIn -= dt;
      if (this.nextInvasiveSpawnIn <= 0) {
        this.spawnRandomInvasive();
        this.nextInvasiveSpawnIn = Math.max(5.5, 11.5 - this.shift * 1.15);
      }
      this.recomputeBiodiversity(dt);
      this.grants += dt * (2.2 + this.shift * 0.25);
      if (this.biodiversity <= 0.5) {
        this.triggerGameOver();
        return;
      }
      this.updateRipples(dt);
      this.renderWorldOverlays();
      this.renderEmergencyFX(dt);
      this.hudSyncTimer += dt;
      if (this.hudSyncTimer >= 0.1) {
        this.hudSyncTimer = 0;
        this.syncHud();
      }
    }
    updateWarden(dt) {
      let vx = 0;
      let vy = 0;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) vx -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) vx += 1;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) vy -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) vy += 1;
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          if (Math.abs(pad.axes[0]) > 0.2) vx += pad.axes[0];
          if (Math.abs(pad.axes[1]) > 0.2) vy += pad.axes[1];
        }
      }
      if (vx !== 0 || vy !== 0) {
        this.wardenTarget = null;
      } else if (this.wardenTarget) {
        const dx = this.wardenTarget.x - this.wardenX;
        const dy = this.wardenTarget.y - this.wardenY;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          vx = dx / dist;
          vy = dy / dist;
        } else {
          this.wardenTarget = null;
        }
      }
      let speedMult = 1 + this.upgrades.boots * 0.18;
      const inSediment = this.sedimentPlumes.some(
        (p) => import_phaser.default.Math.Distance.Between(this.wardenX, this.wardenY, p.x, p.y) < p.radius
      );
      if (inSediment) {
        const penalty = Math.max(0.15, 0.45 - this.upgrades.boots * 0.1);
        speedMult *= 1 - penalty;
      }
      const baseSpeed = 255;
      const mag = Math.hypot(vx, vy);
      if (mag > 0.01) {
        const nx = vx / Math.max(1, mag);
        const ny = vy / Math.max(1, mag);
        this.wardenX = import_phaser.default.Math.Clamp(this.wardenX + nx * baseSpeed * speedMult * dt, 36, WORLD_WIDTH - 36);
        this.wardenY = import_phaser.default.Math.Clamp(this.wardenY + ny * baseSpeed * speedMult * dt, 36, WORLD_HEIGHT - 36);
        this.wardenAngle = Math.atan2(ny, nx) + Math.PI / 2;
        this.wardenWakeTimer += dt;
        if (this.wardenWakeTimer >= 0.22) {
          this.wardenWakeTimer = 0;
          this.spawnRipple(this.wardenX, this.wardenY, 24, 12120831, 1.5);
        }
      }
      this.wardenSprite.setPosition(this.wardenX, this.wardenY);
      this.wardenSprite.setRotation(this.wardenAngle);
      const clearPower = (42 + this.upgrades.crew * 15) * dt;
      const actionKeyHeld = this.wasd?.SPACE.isDown || this.wasd?.E.isDown;
      const bonusMult = actionKeyHeld ? 1.35 : 1;
      for (const z of this.zones.values()) {
        const dist = import_phaser.default.Math.Distance.Between(this.wardenX, this.wardenY, z.def.x, z.def.y);
        if (dist < z.def.radius + 42) {
          if (z.invasiveType && z.population > 0) {
            this.reduceInvasivePopulation(z, clearPower * bonusMult, true);
          }
        }
      }
      for (const jam of this.debrisJams) {
        const dist = import_phaser.default.Math.Distance.Between(this.wardenX, this.wardenY, jam.x, jam.y);
        if (dist < 85) {
          jam.health -= (58 + this.upgrades.crew * 14) * bonusMult * dt;
        }
      }
      for (const boat of this.boats) {
        if (!boat.intercepted && import_phaser.default.Math.Distance.Between(this.wardenX, this.wardenY, boat.x, boat.y) < 88) {
          this.interceptBoat(boat, "WARDEN INTERCEPT!");
        }
      }
      this.wardenRing.clear();
      this.wardenRing.lineStyle(2.5, inSediment ? 13935449 : 7205040, 0.72);
      this.wardenRing.strokeCircle(this.wardenX, this.wardenY, 34);
      if (this.wardenTarget) {
        this.wardenRing.lineStyle(2, 16173395, 0.55);
        this.wardenRing.strokeCircle(this.wardenTarget.x, this.wardenTarget.y, 12);
      }
    }
    performManualClearPulse(zone) {
      if (zone.invasiveType && zone.population > 0) {
        const burst = 14 + this.upgrades.crew * 5;
        this.reduceInvasivePopulation(zone, burst, true);
        this.spawnRipple(zone.def.x, zone.def.y, 48, 7270556, 2.5);
      }
    }
    updateZones(dt) {
      const floodMult = this.activeEmergency?.type === "flood" ? 2.15 : 1;
      const algalBlinded = this.activeEmergency?.type === "algal";
      const researchMult = Math.max(0.45, 1 - this.upgrades.research * 0.18);
      const shiftGrowthMult = 1 + (this.shift - 1) * 0.14;
      for (const z of this.zones.values()) {
        const vis = this.zoneVisuals.get(z.def.id);
        const blockedByDebris = this.debrisJams.some((j) => j.zoneId === z.def.id);
        if (z.invasiveType && z.population > 0) {
          const refugeResist = z.hasRefuge ? 0.62 : 1;
          const speciesRate = z.invasiveType === "mussels" ? 0.088 : z.invasiveType === "kudzu" ? 0.078 : 0.072;
          const jFactor = 1 + z.population / 36;
          const growth = Math.max(1.4, z.population * speciesRate * jFactor) * floodMult * researchMult * refugeResist * shiftGrowthMult * dt;
          z.population = Math.min(100, z.population + growth);
          z.nativeHealth = Math.max(0, z.nativeHealth - z.population / 100 * 6.5 * dt);
          if (z.population >= 62) {
            z.spreadCooldown -= dt * floodMult;
            if (z.spreadCooldown <= 0) {
              z.spreadCooldown = Math.max(3.5, 6.5 - this.shift * 0.5);
              this.spreadFromZone(z);
            }
          }
          if (vis.invasiveSprite) {
            const s = 0.16 + z.population / 100 * 0.28;
            vis.invasiveSprite.setScale(s);
            if (z.invasiveType === "toad") {
              vis.invasiveSprite.y = z.def.y + Math.sin(this.simClock * 7 + z.def.x) * 4;
            }
          }
          vis.statusText.setText(`${Math.round(z.population)}%`);
          vis.statusText.setColor(z.population >= 65 ? "#ff79c6" : "#f6d55c");
        } else {
          const regen = z.hasRefuge ? 5.5 : 1.6;
          z.nativeHealth = Math.min(100, z.nativeHealth + regen * dt);
          vis.statusText.setText(z.birdRushTarget ? "PROTECT!" : "");
          if (z.birdRushTarget) vis.statusText.setColor("#6ef09c");
        }
        if (z.hasCrew) {
          const crewPower = (16 + this.upgrades.crew * 6.5) * dt;
          if (z.invasiveType && z.population > 0) {
            this.reduceInvasivePopulation(z, crewPower, false);
          } else {
            for (const nbId of z.def.neighbors) {
              const nb = this.zones.get(nbId);
              if (nb && nb.invasiveType && nb.population > 0) {
                this.reduceInvasivePopulation(nb, crewPower * 0.65, false);
                break;
              }
            }
          }
        }
        if (z.hasStation && !algalBlinded && !blockedByDebris) {
          const scanRadius = 155 * (1 + this.upgrades.gates * 0.25);
          if (z.invasiveType === "mussels" && z.population > 0) {
            this.reduceInvasivePopulation(z, (22 + this.upgrades.gates * 8) * dt, false);
          }
          for (const boat of this.boats) {
            if (!boat.intercepted && import_phaser.default.Math.Distance.Between(z.def.x, z.def.y, boat.x, boat.y) <= scanRadius) {
              this.interceptBoat(boat, "HULL GATE INSPECTED!");
            }
          }
        }
        if (z.birdRushTarget) {
          if (z.invasiveType && z.population > 20) {
          } else {
            z.birdRushTimer -= dt;
            if (z.birdRushTimer <= 0) {
              z.birdRushTarget = false;
              this.grants += 80;
              this.score += 150;
              this.biodiversity = Math.min(100, this.biodiversity + 9);
              wetlandAudio.playSfx("ranger_cheer");
              wetlandAudio.playSfx("upgrade_fanfare", { volume: 0.6 });
              this.spawnSproutBurst(z.def.x, z.def.y);
              this.spawnRipple(z.def.x, z.def.y, 130, 7270556);
              this.spawnFloatingText(z.def.x, z.def.y - 40, "BIRD RUSH SAVED! +80 GRANTS", "#6ef09c");
            }
          }
        }
      }
    }
    reduceInvasivePopulation(zone, amount, byWarden) {
      if (!zone.invasiveType || zone.population <= 0) return;
      zone.population = Math.max(0, zone.population - amount);
      if (zone.population <= 0) {
        zone.invasiveType = null;
        const vis = this.zoneVisuals.get(zone.def.id);
        vis.invasiveSprite?.destroy();
        vis.invasiveSprite = void 0;
        this.patchesCleared += 1;
        this.totalPatchesClearedRun += 1;
        const reward = byWarden ? 24 : 16;
        this.grants += reward;
        this.score += byWarden ? 45 : 30;
        zone.nativeHealth = Math.min(100, zone.nativeHealth + 18);
        this.spawnSproutBurst(zone.def.x, zone.def.y);
        this.spawnRipple(zone.def.x, zone.def.y, 95, 4511356, 3.5);
        this.spawnRipple(zone.def.x, zone.def.y, 72, 5227511, 2.5);
        wetlandAudio.playSfx("clear_chime");
        if (this.patchesCleared % 3 === 0) {
          wetlandAudio.playSfx("ranger_cheer", { volume: 0.62 });
        } else {
          wetlandAudio.playSfx("water_ripple", { volume: 0.55 });
        }
        this.spawnFloatingText(zone.def.x, zone.def.y - 28, `CLEARED! +${reward}G`, "#6ef09c");
      }
    }
    infectZone(zoneId, type, initialPop) {
      const z = this.zones.get(zoneId);
      if (!z) return;
      if (z.invasiveType) {
        z.population = Math.min(100, z.population + initialPop * 0.5);
        return;
      }
      z.invasiveType = type;
      z.population = Math.min(100, initialPop);
      const spriteKey = type === "mussels" ? "invasive_mussels" : type === "kudzu" ? "invasive_kudzu" : "invasive_toad";
      const vis = this.zoneVisuals.get(zoneId);
      vis.invasiveSprite?.destroy();
      vis.invasiveSprite = this.add.image(z.def.x, z.def.y, spriteKey).setScale(0.2).setDepth(11);
    }
    spreadFromZone(source) {
      if (!source.invasiveType) return;
      const candidates = source.def.neighbors.map((id) => this.zones.get(id)).filter((n) => Boolean(n && !n.invasiveType));
      if (candidates.length === 0) return;
      let preferred = candidates;
      if (source.invasiveType === "mussels") {
        const waterPref = candidates.filter((c) => c.def.terrain === "water" || c.def.terrain === "dock");
        if (waterPref.length > 0) preferred = waterPref;
      } else if (source.invasiveType === "kudzu") {
        const landPref = candidates.filter((c) => c.def.terrain === "marsh" || c.def.terrain === "shore");
        if (landPref.length > 0) preferred = landPref;
      }
      const target = preferred[Math.floor(Math.random() * preferred.length)];
      if (source.invasiveType === "toad") {
        const sprite = this.add.image(source.def.x, source.def.y, "invasive_toad").setScale(0.22).setDepth(17);
        this.hoppingToads.push({
          x: source.def.x,
          y: source.def.y,
          startX: source.def.x,
          startY: source.def.y,
          targetX: target.def.x,
          targetY: target.def.y,
          targetZoneId: target.def.id,
          progress: 0,
          sprite
        });
      } else {
        this.infectZone(target.def.id, source.invasiveType, 22);
        this.spawnRipple(target.def.x, target.def.y, 68, 12080616, 2.5);
      }
    }
    spawnRandomInvasive() {
      const clearZones = Array.from(this.zones.values()).filter((z) => !z.invasiveType);
      if (clearZones.length === 0) return;
      const borderZones = clearZones.filter((z) => z.def.terrain !== "marsh");
      const pool = borderZones.length > 0 ? borderZones : clearZones;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      let species = "kudzu";
      if (pick.def.terrain === "dock" || pick.def.terrain === "water") {
        species = "mussels";
      } else if (pick.def.terrain === "shore") {
        species = Math.random() < 0.55 ? "toad" : "kudzu";
      } else {
        species = Math.random() < 0.7 ? "kudzu" : "toad";
      }
      if (species === "mussels" && pick.hasStation && this.activeEmergency?.type !== "algal" && !this.debrisJams.some((j) => j.zoneId === pick.def.id)) {
        this.spawnRipple(pick.def.x, pick.def.y, 70, 3457993);
        this.spawnFloatingText(pick.def.x, pick.def.y - 24, "MUSSELS BLOCKED!", "#6df0ff");
        return;
      }
      this.infectZone(pick.def.id, species, 24 + this.shift * 2);
      this.spawnRipple(pick.def.x, pick.def.y, 62, 12080616, 2.5);
    }
    // ---- Environmental Emergencies ----
    updateEmergencies(dt) {
      if (this.activeEmergency) {
        this.activeEmergency.remaining -= dt;
        if (this.activeEmergency.remaining <= 0) {
          if (this.activeEmergency.type === "birds") {
            for (const bird of this.migratoryBirds) bird.sprite.destroy();
            this.migratoryBirds = [];
            for (const z of this.zones.values()) {
              z.birdRushTarget = false;
              z.birdRushTimer = 0;
            }
          }
          this.activeEmergency = null;
          this.nextEmergencyIn = 17;
        }
        return;
      }
      if (this.emergencyCountThisShift >= 2) return;
      this.nextEmergencyIn -= dt;
      if (this.nextEmergencyIn <= 0 && this.shiftTimeLeft > 12) {
        this.triggerRandomEmergency();
      }
    }
    triggerRandomEmergency() {
      this.emergencyCountThisShift += 1;
      const types = ["flood", "algal", "birds"];
      const pick = types[(this.shift + this.emergencyCountThisShift - 1) % types.length];
      wetlandAudio.playSfx("emergency_alert");
      if (pick === "flood") {
        this.activeEmergency = {
          type: "flood",
          title: "SUDDEN SPRING FLOOD!",
          desc: "High water surges! All invasive species spread 2\xD7 faster across waterways.",
          remaining: 11,
          duration: 11
        };
      } else if (pick === "algal") {
        this.activeEmergency = {
          type: "algal",
          title: "ALGAL BLOOM CRISIS!",
          desc: "Dense algae blinds Boat-Hull Inspection Stations \u2014 manual patrol required!",
          remaining: 10,
          duration: 10
        };
      } else {
        this.activeEmergency = {
          type: "birds",
          title: "MIGRATORY BIRD RUSH!",
          desc: "Keep highlighted Native Refuges clear of invasives for +80 Grants & +Bio!",
          remaining: 12,
          duration: 12
        };
        const refuges = Array.from(this.zones.values()).filter((z) => z.def.terrain === "marsh");
        const target = refuges[Math.floor(Math.random() * refuges.length)];
        if (target) {
          target.birdRushTarget = true;
          target.birdRushTimer = 8.5;
          for (let i = 0; i < 3; i++) {
            const angle = i * Math.PI * 2 / 3;
            const sprite = this.add.image(target.def.x + Math.cos(angle) * 75, target.def.y + Math.sin(angle) * 75, "migratory_bird").setScale(0.24).setDepth(22);
            this.migratoryBirds.push({
              x: sprite.x,
              y: sprite.y,
              angle,
              orbitRadius: 68 + i * 12,
              targetX: target.def.x,
              targetY: target.def.y,
              sprite
            });
          }
        }
      }
      this.syncHud();
    }
    // ---- Patrol Hazards ----
    updateBoats(dt) {
      this.nextBoatIn -= dt;
      if (this.nextBoatIn <= 0 && this.boats.length < 3) {
        const laneIdx = Math.floor(Math.random() * BOAT_LANES.length);
        const lane = BOAT_LANES[laneIdx];
        const start = lane.waypoints[0];
        const sprite = this.add.image(start.x, start.y, "tourist_boat").setScale(0.26).setDepth(16);
        this.boats.push({
          id: this.nextId++,
          laneIdx,
          waypointIdx: 1,
          x: start.x,
          y: start.y,
          speed: 96 + this.shift * 9,
          sprite,
          wakeTimer: 0,
          intercepted: false
        });
        this.nextBoatIn = Math.max(5.5, 10.5 - this.shift * 0.9);
      }
      for (let i = this.boats.length - 1; i >= 0; i--) {
        const boat = this.boats[i];
        if (boat.intercepted) {
          boat.sprite.destroy();
          this.boats.splice(i, 1);
          continue;
        }
        const lane = BOAT_LANES[boat.laneIdx];
        const wp = lane.waypoints[boat.waypointIdx];
        const dx = wp.x - boat.x;
        const dy = wp.y - boat.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12) {
          boat.waypointIdx += 1;
          if (boat.waypointIdx >= lane.waypoints.length) {
            this.infectZone(lane.targetWaterZoneId, "mussels", 36);
            this.spawnFloatingText(boat.x, boat.y - 24, "MUSSELS DUMPED!", "#e68aff");
            boat.sprite.destroy();
            this.boats.splice(i, 1);
            continue;
          }
        } else {
          boat.x += dx / dist * boat.speed * dt;
          boat.y += dy / dist * boat.speed * dt;
          boat.sprite.setPosition(boat.x, boat.y);
          boat.sprite.setRotation(Math.atan2(dy, dx) + Math.PI / 2);
          boat.wakeTimer += dt;
          if (boat.wakeTimer >= 0.25) {
            boat.wakeTimer = 0;
            this.spawnRipple(boat.x, boat.y, 26, 16777215, 1.5);
          }
        }
      }
    }
    interceptBoat(boat, label) {
      if (boat.intercepted) return;
      boat.intercepted = true;
      this.grants += 25;
      this.score += 55;
      wetlandAudio.playSfx("boat_whistle");
      this.spawnRipple(boat.x, boat.y, 75, 3457993, 3);
      this.spawnFloatingText(boat.x, boat.y - 24, `${label} +25G`, "#6df0ff");
    }
    updateDebrisJams(dt) {
      this.nextDebrisIn -= dt;
      if (this.nextDebrisIn <= 0 && this.debrisJams.length < 2) {
        const waterZones = Array.from(this.zones.values()).filter(
          (z) => (z.def.terrain === "water" || z.def.terrain === "dock") && !this.debrisJams.some((j) => j.zoneId === z.def.id)
        );
        if (waterZones.length > 0) {
          const z = waterZones[Math.floor(Math.random() * waterZones.length)];
          const x = z.def.x + (Math.random() * 24 - 12);
          const y = z.def.y + (Math.random() * 24 - 12);
          const sprite = this.add.image(x, y, "debris_jam").setScale(0.28).setDepth(13);
          const ring = this.add.graphics().setDepth(13);
          this.debrisJams.push({
            id: this.nextId++,
            zoneId: z.def.id,
            x,
            y,
            health: 100,
            sprite,
            ring
          });
          this.spawnFloatingText(x, y - 28, "DEBRIS JAM!", "#ffd166");
        }
        this.nextDebrisIn = Math.max(13, 21 - this.shift * 1.4);
      }
      for (let i = this.debrisJams.length - 1; i >= 0; i--) {
        const jam = this.debrisJams[i];
        jam.sprite.setRotation(Math.sin(this.simClock * 2 + jam.id) * 0.08);
        jam.ring.clear();
        if (jam.health < 100) {
          jam.ring.lineStyle(4, 16173395, 0.9);
          jam.ring.beginPath();
          jam.ring.arc(jam.x, jam.y, 38, -Math.PI / 2, -Math.PI / 2 + jam.health / 100 * Math.PI * 2);
          jam.ring.strokePath();
        }
        if (jam.health <= 0) {
          this.grants += 20;
          this.score += 40;
          wetlandAudio.playSfx("debris_clear");
          this.spawnRipple(jam.x, jam.y, 80, 5227511, 3);
          this.spawnFloatingText(jam.x, jam.y - 24, "DEBRIS CLEARED! +20G", "#8ef5a8");
          jam.sprite.destroy();
          jam.ring.destroy();
          this.debrisJams.splice(i, 1);
        }
      }
    }
    updateSedimentPlumes(dt) {
      this.nextSedimentIn -= dt;
      if (this.nextSedimentIn <= 0 && this.sedimentPlumes.length < 2) {
        const startY = 160 + Math.random() * 540;
        const gfx = this.add.graphics().setDepth(12);
        this.sedimentPlumes.push({
          id: this.nextId++,
          x: 160,
          y: startY,
          vx: 26 + Math.random() * 14,
          vy: Math.random() * 14 - 7,
          radius: 78,
          remaining: 15,
          gfx
        });
        this.nextSedimentIn = Math.max(14, 22 - this.shift * 1.2);
      }
      for (let i = this.sedimentPlumes.length - 1; i >= 0; i--) {
        const p = this.sedimentPlumes[i];
        p.x += p.vx * dt;
        p.y = import_phaser.default.Math.Clamp(p.y + p.vy * dt, 90, WORLD_HEIGHT - 90);
        p.remaining -= dt;
        const alpha = Math.min(0.46, p.remaining * 0.14);
        p.gfx.clear();
        p.gfx.fillStyle(8149810, alpha);
        p.gfx.fillCircle(p.x, p.y, p.radius);
        p.gfx.fillStyle(10188096, alpha * 0.75);
        p.gfx.fillCircle(p.x + 18, p.y - 10, p.radius * 0.65);
        if (p.remaining <= 0 || p.x > WORLD_WIDTH + 80) {
          p.gfx.destroy();
          this.sedimentPlumes.splice(i, 1);
        }
      }
    }
    updateHoppingToads(dt) {
      for (let i = this.hoppingToads.length - 1; i >= 0; i--) {
        const t = this.hoppingToads[i];
        t.progress += dt * 0.65;
        if (t.progress >= 1) {
          this.infectZone(t.targetZoneId, "toad", 24);
          this.spawnRipple(t.targetX, t.targetY, 55, 12080616, 2);
          t.sprite.destroy();
          this.hoppingToads.splice(i, 1);
          continue;
        }
        t.x = import_phaser.default.Math.Linear(t.startX, t.targetX, t.progress);
        t.y = import_phaser.default.Math.Linear(t.startY, t.targetY, t.progress);
        const hopArc = Math.abs(Math.sin(t.progress * Math.PI * 3)) * 18;
        t.sprite.setPosition(t.x, t.y - hopArc);
        t.sprite.setScale(0.2 + hopArc * 4e-3);
        t.sprite.setRotation(Math.atan2(t.targetY - t.startY, t.targetX - t.startX) + Math.PI / 2);
      }
    }
    updateMigratoryBirds(dt) {
      for (const bird of this.migratoryBirds) {
        bird.angle += dt * 1.4;
        const nx = bird.targetX + Math.cos(bird.angle) * bird.orbitRadius;
        const ny = bird.targetY + Math.sin(bird.angle) * bird.orbitRadius;
        bird.sprite.setPosition(nx, ny);
        bird.sprite.setRotation(bird.angle + Math.PI);
        bird.sprite.setScale(0.24 + Math.sin(this.simClock * 6 + bird.angle) * 0.025);
      }
    }
    recomputeBiodiversity(dt) {
      let totalNative = 0;
      let totalInvasive = 0;
      let refugeCount = 0;
      for (const z of this.zones.values()) {
        totalNative += z.nativeHealth;
        totalInvasive += z.population;
        if (z.hasRefuge && z.population < 25) refugeCount += 1;
      }
      const n = this.zones.size;
      const avgNative = totalNative / n;
      const avgInvasive = totalInvasive / n;
      const targetBio = import_phaser.default.Math.Clamp(avgNative - avgInvasive * 0.85 + refugeCount * 2.2, 0, 100);
      this.biodiversity = import_phaser.default.Math.Linear(this.biodiversity, targetBio, Math.min(1, dt * 1.4));
    }
    // ---- Visual Overlays & FX ----
    renderWorldOverlays() {
      const g = this.overlayGfx;
      g.clear();
      const algalBlinded = this.activeEmergency?.type === "algal";
      const pulse = 0.5 + 0.5 * Math.sin(this.simClock * 5);
      for (const z of this.zones.values()) {
        const vis = this.zoneVisuals.get(z.def.id);
        vis.baseGlow.clear();
        if (z.hasRefuge && (!z.invasiveType || z.population < 35)) {
          vis.baseGlow.fillStyle(4511356, 0.22 + pulse * 0.08);
          vis.baseGlow.fillCircle(z.def.x, z.def.y, z.def.radius * 0.96);
          vis.baseGlow.lineStyle(2.5, 7270556, 0.72);
          vis.baseGlow.strokeCircle(z.def.x, z.def.y, z.def.radius * 0.96);
        }
        if (z.invasiveType && z.population > 0) {
          const r = z.def.radius * (0.45 + z.population / 100 * 0.88);
          vis.baseGlow.fillStyle(10169824, 0.24 + z.population / 100 * 0.34);
          vis.baseGlow.fillCircle(z.def.x, z.def.y, r);
          vis.baseGlow.lineStyle(3, 14185983, 0.85);
          vis.baseGlow.strokeCircle(z.def.x, z.def.y, r);
        }
        if (z.hasStation) {
          const scanRadius = 155 * (1 + this.upgrades.gates * 0.25);
          if (algalBlinded) {
            g.fillStyle(10013755, 0.22);
            g.fillCircle(z.def.x, z.def.y, 58);
            g.lineStyle(2.5, 13103706, 0.75);
            g.strokeCircle(z.def.x, z.def.y, 58);
          } else {
            g.lineStyle(2, 5105390, 0.36);
            g.strokeCircle(z.def.x, z.def.y, scanRadius);
          }
        }
        if (z.birdRushTarget) {
          g.lineStyle(4, 7270556, 0.55 + pulse * 0.45);
          g.strokeCircle(z.def.x, z.def.y, z.def.radius + 14 + pulse * 6);
        }
        if (this.screen === "playing" && this.activeTool !== "patrol") {
          const valid = this.activeTool === "station" && z.def.terrain === "dock" && !z.hasStation || this.activeTool === "crew" && !z.hasCrew || this.activeTool === "refuge" && (z.def.terrain === "marsh" || z.def.terrain === "shore") && z.population <= 15 && (!z.hasRefuge || z.nativeHealth < 98);
          if (valid) {
            g.lineStyle(3.5, 16173395, 0.55 + pulse * 0.45);
            g.strokeCircle(z.def.x, z.def.y, z.def.radius + 4);
          }
        }
      }
    }
    renderEmergencyFX(dt) {
      const g = this.emergencyGfx;
      g.clear();
      if (!this.activeEmergency) return;
      if (this.activeEmergency.type === "flood") {
        this.rainOffset = (this.rainOffset + dt * 360) % 140;
        g.lineStyle(2, 9167615, 0.35);
        for (let x = -140; x < WORLD_WIDTH + 140; x += 95) {
          for (let y = -140; y < WORLD_HEIGHT + 140; y += 110) {
            const rx = x + this.rainOffset;
            const ry = y + this.rainOffset * 0.55;
            g.beginPath();
            g.moveTo(rx, ry);
            g.lineTo(rx + 28, ry + 14);
            g.strokePath();
          }
        }
      } else if (this.activeEmergency.type === "algal") {
        g.fillStyle(8963109, 0.12);
        g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      }
    }
    spawnRipple(x, y, maxRadius, color, lineWidth = 3) {
      this.ripples.push({ x, y, radius: 10, maxRadius, color, alpha: 0.9, lineWidth });
    }
    updateRipples(dt) {
      const g = this.rippleGfx;
      g.clear();
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += (r.maxRadius - r.radius + 45) * dt * 2.4;
        r.alpha -= dt * 1.45;
        if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
          continue;
        }
        g.lineStyle(r.lineWidth, r.color, r.alpha);
        g.strokeCircle(r.x, r.y, r.radius);
      }
    }
    spawnSproutBurst(x, y) {
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI * 2 / 8 + Math.random() * 0.3;
        const dot = this.add.circle(x, y, 5, i % 2 === 0 ? 7270556 : 16180845).setDepth(23);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * (36 + Math.random() * 24),
          y: y + Math.sin(angle) * (36 + Math.random() * 24),
          alpha: 0,
          scale: 0.3,
          duration: 480,
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnFloatingText(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color,
        stroke: "#0c2020",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(25);
      this.tweens.add({
        targets: t,
        y: y - 42,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    // ---- Shift Complete / End States ----
    completeShift() {
      const shiftBonus = Math.round(45 + this.biodiversity * 0.75);
      this.grants += shiftBonus;
      this.score += Math.round(120 + this.biodiversity * 2);
      this.hooks?.onRecordUpdate(this.score, this.shift);
      wetlandAudio.playSfx("upgrade_fanfare");
      if (this.shift >= TOTAL_SHIFTS) {
        this.screen = "victory";
        this.hooks?.ui.showEndScreen({
          victory: true,
          score: this.score,
          biodiversity: this.biodiversity,
          bestScore: Math.max(this.score, this.hooks.getBestScore()),
          shift: this.shift
        });
        return;
      }
      this.screen = "upgrades";
      this.hooks?.ui.setScreen("upgrades");
      this.hooks?.ui.renderUpgradeShop({
        completedShift: this.shift,
        grants: this.grants,
        biodiversity: this.biodiversity,
        patchesCleared: this.patchesCleared,
        upgrades: this.upgrades
      });
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.hooks?.onRecordUpdate(this.score, this.shift);
      wetlandAudio.playSfx("emergency_alert");
      this.hooks?.ui.showEndScreen({
        victory: false,
        score: this.score,
        biodiversity: 0,
        bestScore: Math.max(this.score, this.hooks.getBestScore()),
        shift: this.shift
      });
    }
    syncHud() {
      this.hooks?.ui.updateHud({
        biodiversity: this.biodiversity,
        grants: this.grants,
        score: this.score,
        shift: this.shift,
        totalShifts: TOTAL_SHIFTS,
        timeLeft: this.shiftTimeLeft,
        activeTool: this.activeTool,
        emergency: this.activeEmergency
      });
    }
  };

  // src/ui.ts
  var WetlandUI = class {
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    bioValue = document.getElementById("bio-value");
    bioBarFill = document.getElementById("bio-bar-fill");
    grantsValue = document.getElementById("grants-value");
    scoreValue = document.getElementById("score-value");
    shiftLabel = document.getElementById("shift-label");
    timerValue = document.getElementById("timer-value");
    btnMute = document.getElementById("btn-mute");
    controlHint = document.getElementById("control-hint");
    emergencyBanner = document.getElementById("emergency-banner");
    emergencyTitle = document.getElementById("emergency-title");
    emergencyDesc = document.getElementById("emergency-desc");
    modalTitle = document.getElementById("modal-title");
    bestRecordLine = document.getElementById("best-record-line");
    btnStart = document.getElementById("btn-start");
    modalUpgrades = document.getElementById("modal-upgrades");
    upgradeModalTitle = document.getElementById("upgrade-modal-title");
    shopGrants = document.getElementById("shop-grants");
    shopBio = document.getElementById("shop-bio");
    shopCleared = document.getElementById("shop-cleared");
    upgradeGrid = document.getElementById("upgrade-grid");
    btnNextShift = document.getElementById("btn-next-shift");
    modalEnd = document.getElementById("modal-end");
    endTitle = document.getElementById("end-title");
    endSubtitle = document.getElementById("end-subtitle");
    endCopy = document.getElementById("end-copy");
    endScore = document.getElementById("end-score");
    endBio = document.getElementById("end-bio");
    endBest = document.getElementById("end-best");
    btnRestart = document.getElementById("btn-restart");
    toolButtons;
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.toolButtons = {
        patrol: document.getElementById("tool-patrol"),
        station: document.getElementById("tool-station"),
        crew: document.getElementById("tool-crew"),
        refuge: document.getElementById("tool-refuge")
      };
      this.bindEvents();
      this.updateControlCopy();
      this.syncMuteLabel();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        wetlandAudio.unlockAndStartBgm();
        wetlandAudio.playSfx("ui_click");
        this.callbacks.onStartGame();
      });
      this.btnNextShift.addEventListener("click", () => {
        wetlandAudio.playSfx("ui_click");
        this.callbacks.onNextShift();
      });
      this.btnRestart.addEventListener("click", () => {
        wetlandAudio.unlockAndStartBgm();
        wetlandAudio.playSfx("ui_click");
        this.callbacks.onRestart();
      });
      this.btnMute.addEventListener("click", () => {
        wetlandAudio.unlockAndStartBgm();
        wetlandAudio.toggleMute();
        this.syncMuteLabel();
      });
      Object.keys(this.toolButtons).forEach((tool) => {
        this.toolButtons[tool].addEventListener("click", () => {
          wetlandAudio.unlockAndStartBgm();
          wetlandAudio.playSfx("ui_click", { volume: 0.55 });
          this.callbacks.onSelectTool(tool);
        });
      });
    }
    updateControlCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.controlHint.textContent = "Tap to patrol & clear \xB7 Select a tool & tap highlighted zones";
      } else {
        this.controlHint.textContent = "WASD / Arrows to patrol \xB7 Click patches, boats & debris \xB7 Keys 1\u20134 for tools";
      }
    }
    syncMuteLabel() {
      this.btnMute.textContent = wetlandAudio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    setSavedRecords(records) {
      if (records.bestScore > 0) {
        this.bestRecordLine.textContent = `Best Patrol Score: ${records.bestScore} \xB7 Highest Shift: ${records.highestShift}`;
      } else {
        this.bestRecordLine.textContent = "Protect Great Lakes biodiversity above 0% across all 5 shifts!";
      }
    }
    setScreen(screen) {
      this.modalTitle.classList.toggle("hidden", screen !== "title");
      this.modalUpgrades.classList.toggle("hidden", screen !== "upgrades");
      this.modalEnd.classList.toggle("hidden", screen !== "victory" && screen !== "gameover");
      const showHud = screen === "playing";
      this.hudTop.classList.toggle("hidden", !showHud);
      this.hudBottom.classList.toggle("hidden", !showHud);
      if (!showHud) {
        this.emergencyBanner.classList.add("hidden");
      }
    }
    updateHud(params) {
      const bio = Math.max(0, Math.min(100, Math.round(params.biodiversity)));
      this.bioValue.textContent = `${bio}%`;
      this.bioBarFill.style.width = `${bio}%`;
      if (bio >= 65) {
        this.bioBarFill.style.background = "linear-gradient(90deg, #2fb86a, #6ef09c)";
        this.bioValue.style.color = "#44d67c";
      } else if (bio >= 35) {
        this.bioBarFill.style.background = "linear-gradient(90deg, #d4a12a, #f6d55c)";
        this.bioValue.style.color = "#f6c953";
      } else {
        this.bioBarFill.style.background = "linear-gradient(90deg, #c93b3b, #ff6b6b)";
        this.bioValue.style.color = "#ff6b6b";
      }
      this.grantsValue.textContent = String(Math.floor(params.grants));
      this.scoreValue.textContent = String(Math.floor(params.score));
      this.shiftLabel.textContent = `Shift ${params.shift} / ${params.totalShifts}`;
      const secs = Math.max(0, Math.ceil(params.timeLeft));
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      this.timerValue.textContent = `${m}:${s < 10 ? "0" : ""}${s}`;
      Object.keys(this.toolButtons).forEach((tool) => {
        const btn = this.toolButtons[tool];
        btn.classList.toggle("active", params.activeTool === tool);
        const cost = TOOL_COSTS[tool];
        btn.classList.toggle("disabled", cost > 0 && params.grants < cost);
      });
      if (params.emergency) {
        this.emergencyBanner.classList.remove("hidden", "flood", "algal", "birds");
        this.emergencyBanner.classList.add(params.emergency.type);
        const rem = Math.ceil(params.emergency.remaining);
        this.emergencyTitle.textContent = `${params.emergency.title} (${rem}s)`;
        this.emergencyDesc.textContent = params.emergency.desc;
      } else {
        this.emergencyBanner.classList.add("hidden");
      }
    }
    renderUpgradeShop(params) {
      this.upgradeModalTitle.textContent = `SHIFT ${params.completedShift} COMPLETE!`;
      this.shopGrants.textContent = String(Math.floor(params.grants));
      this.shopBio.textContent = `${Math.round(params.biodiversity)}%`;
      this.shopCleared.textContent = String(params.patchesCleared);
      this.btnNextShift.textContent = `BEGIN SHIFT ${params.completedShift + 1}`;
      this.upgradeGrid.innerHTML = "";
      for (const cfg of UPGRADE_CONFIGS) {
        const lvl = params.upgrades[cfg.key];
        const maxed = lvl >= cfg.maxLevel;
        const cost = cfg.baseCost + lvl * cfg.costStep;
        const canAfford = !maxed && params.grants >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <div class="upgrade-header">
            <span class="upgrade-title">${cfg.title}</span>
            <span class="upgrade-lvl">Lv ${lvl}/${cfg.maxLevel}</span>
          </div>
          <div class="upgrade-desc">${cfg.desc}</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "upgrade-buy-btn";
        btn.disabled = !canAfford;
        btn.textContent = maxed ? "MAXED OUT" : `FUND \xB7 ${cost} GRANTS`;
        btn.addEventListener("click", () => {
          wetlandAudio.playSfx("upgrade_fanfare", { volume: 0.65 });
          this.callbacks.onBuyUpgrade(cfg.key);
        });
        card.appendChild(btn);
        this.upgradeGrid.appendChild(card);
      }
    }
    showEndScreen(params) {
      if (params.victory) {
        this.endTitle.textContent = "WETLAND PRESERVED!";
        this.endTitle.style.color = "#44d67c";
        this.endSubtitle.textContent = "Great Lakes Biodiversity Successfully Defended";
        this.endCopy.textContent = "Outstanding conservation work, Warden! Your inspection gates, removal crews, and native refuges kept invasive J-curves in check and protected the wetland ecosystem.";
      } else {
        this.endTitle.textContent = "ECOSYSTEM OVERRUN";
        this.endTitle.style.color = "#ff6b6b";
        this.endSubtitle.textContent = `Wetland Collapsed on Shift ${params.shift}`;
        this.endCopy.textContent = "Unchecked invasive populations multiplied exponentially and crowded out native species. Deploy Hull Inspection Stations early and restore Native Refuges to slow the J-curve!";
      }
      this.endScore.textContent = String(Math.floor(params.score));
      this.endBio.textContent = `${Math.round(params.biodiversity)}%`;
      this.endBest.textContent = String(Math.floor(params.bestScore));
      this.setScreen(params.victory ? "victory" : "gameover");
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  var DEFAULT_RECORDS = {
    bestScore: 0,
    highestShift: 1
  };
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    void wetlandAudio.preload();
    const records = { ...DEFAULT_RECORDS };
    const scene = new WetlandScene();
    const ui = new WetlandUI({
      onStartGame: () => scene.startNewGame(),
      onSelectTool: (tool) => scene.selectTool(tool),
      onBuyUpgrade: (key) => scene.buyUpgrade(key),
      onNextShift: () => scene.startNextShift(),
      onRestart: () => scene.startNewGame()
    });
    ui.setSavedRecords(records);
    void loadState("wetland_records_v1", DEFAULT_RECORDS).then((rawRecords) => {
      if (Number.isFinite(rawRecords?.bestScore)) {
        records.bestScore = Math.max(records.bestScore, rawRecords.bestScore);
      }
      if (Number.isFinite(rawRecords?.highestShift)) {
        records.highestShift = Math.max(records.highestShift, rawRecords.highestShift);
      }
      ui.setSavedRecords(records);
    });
    scene.setHooks({
      ui,
      getBestScore: () => records.bestScore,
      onRecordUpdate: (score, shift) => {
        const nextBest = Math.max(records.bestScore, Math.floor(score));
        const nextShift = Math.max(records.highestShift, shift);
        if (nextBest > records.bestScore || nextShift > records.highestShift) {
          records.bestScore = nextBest;
          records.highestShift = nextShift;
          ui.setSavedRecords(records);
          void saveState("wetland_records_v1", records);
        }
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0e2c30",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          g.canvas?.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [scene]
    });
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame() {
        scene.startNewGame();
      },
      selectTool(tool) {
        scene.selectTool(tool);
      }
    };
    void game;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZiblBkQi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9XZXRsYW5kU2NlbmUudHMiLCAiLi4vc3JjL21hcERhdGEudHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgV2V0bGFuZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvV2V0bGFuZFNjZW5lJztcbmltcG9ydCB7IFdldGxhbmRVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgd2V0bGFuZEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFNhdmVkUmVjb3JkcywgVG9vbFR5cGUsIFVwZ3JhZGVMZXZlbHMgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuY29uc3QgREVGQVVMVF9SRUNPUkRTOiBTYXZlZFJlY29yZHMgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgaGlnaGVzdFNoaWZ0OiAxLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBDYW52YXMvV2ViR0wgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICAvLyBLaWNrIG9mZiBhdWRpbyBhc3NldCBwcmVsb2FkaW5nIGluIGJhY2tncm91bmRcbiAgdm9pZCB3ZXRsYW5kQXVkaW8ucHJlbG9hZCgpO1xuXG4gIC8vIEluaXRpYWxpemUgcmVjb3JkcyBzeW5jaHJvbm91c2x5IGFuZCBoeWRyYXRlIGZyb20gcGxhdGZvcm0gc3RvcmFnZSBpbiBiYWNrZ3JvdW5kXG4gIGNvbnN0IHJlY29yZHM6IFNhdmVkUmVjb3JkcyA9IHsgLi4uREVGQVVMVF9SRUNPUkRTIH07XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgV2V0bGFuZFNjZW5lKCk7XG5cbiAgY29uc3QgdWkgPSBuZXcgV2V0bGFuZFVJKHtcbiAgICBvblN0YXJ0R2FtZTogKCkgPT4gc2NlbmUuc3RhcnROZXdHYW1lKCksXG4gICAgb25TZWxlY3RUb29sOiAodG9vbDogVG9vbFR5cGUpID0+IHNjZW5lLnNlbGVjdFRvb2wodG9vbCksXG4gICAgb25CdXlVcGdyYWRlOiAoa2V5OiBrZXlvZiBVcGdyYWRlTGV2ZWxzKSA9PiBzY2VuZS5idXlVcGdyYWRlKGtleSksXG4gICAgb25OZXh0U2hpZnQ6ICgpID0+IHNjZW5lLnN0YXJ0TmV4dFNoaWZ0KCksXG4gICAgb25SZXN0YXJ0OiAoKSA9PiBzY2VuZS5zdGFydE5ld0dhbWUoKSxcbiAgfSk7XG4gIHVpLnNldFNhdmVkUmVjb3JkcyhyZWNvcmRzKTtcblxuICB2b2lkIGxvYWRTdGF0ZTxTYXZlZFJlY29yZHM+KCd3ZXRsYW5kX3JlY29yZHNfdjEnLCBERUZBVUxUX1JFQ09SRFMpLnRoZW4oKHJhd1JlY29yZHMpID0+IHtcbiAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd1JlY29yZHM/LmJlc3RTY29yZSkpIHtcbiAgICAgIHJlY29yZHMuYmVzdFNjb3JlID0gTWF0aC5tYXgocmVjb3Jkcy5iZXN0U2NvcmUsIHJhd1JlY29yZHMuYmVzdFNjb3JlKTtcbiAgICB9XG4gICAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdSZWNvcmRzPy5oaWdoZXN0U2hpZnQpKSB7XG4gICAgICByZWNvcmRzLmhpZ2hlc3RTaGlmdCA9IE1hdGgubWF4KHJlY29yZHMuaGlnaGVzdFNoaWZ0LCByYXdSZWNvcmRzLmhpZ2hlc3RTaGlmdCk7XG4gICAgfVxuICAgIHVpLnNldFNhdmVkUmVjb3JkcyhyZWNvcmRzKTtcbiAgfSk7XG5cbiAgc2NlbmUuc2V0SG9va3Moe1xuICAgIHVpLFxuICAgIGdldEJlc3RTY29yZTogKCkgPT4gcmVjb3Jkcy5iZXN0U2NvcmUsXG4gICAgb25SZWNvcmRVcGRhdGU6IChzY29yZTogbnVtYmVyLCBzaGlmdDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBuZXh0QmVzdCA9IE1hdGgubWF4KHJlY29yZHMuYmVzdFNjb3JlLCBNYXRoLmZsb29yKHNjb3JlKSk7XG4gICAgICBjb25zdCBuZXh0U2hpZnQgPSBNYXRoLm1heChyZWNvcmRzLmhpZ2hlc3RTaGlmdCwgc2hpZnQpO1xuICAgICAgaWYgKG5leHRCZXN0ID4gcmVjb3Jkcy5iZXN0U2NvcmUgfHwgbmV4dFNoaWZ0ID4gcmVjb3Jkcy5oaWdoZXN0U2hpZnQpIHtcbiAgICAgICAgcmVjb3Jkcy5iZXN0U2NvcmUgPSBuZXh0QmVzdDtcbiAgICAgICAgcmVjb3Jkcy5oaWdoZXN0U2hpZnQgPSBuZXh0U2hpZnQ7XG4gICAgICAgIHVpLnNldFNhdmVkUmVjb3JkcyhyZWNvcmRzKTtcbiAgICAgICAgdm9pZCBzYXZlU3RhdGUoJ3dldGxhbmRfcmVjb3Jkc192MScsIHJlY29yZHMpO1xuICAgICAgfVxuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGUyYzMwJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZykgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZyk7XG4gICAgICAgIGcuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0sXG4gICAgc2VsZWN0VG9vbCh0b29sOiBUb29sVHlwZSkge1xuICAgICAgc2NlbmUuc2VsZWN0VG9vbCh0b29sKTtcbiAgICB9LFxuICB9O1xuXG4gIC8vIFByZXZlbnQgdW51c2VkIGxpbnQgd2FybmluZ1xuICB2b2lkIGdhbWU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJPQVRfTEFORVMsIE1BUlNIX0lTTEFORFMsIFpPTkVfREVGUyB9IGZyb20gJy4uL21hcERhdGEnO1xuaW1wb3J0IHtcbiAgU0hJRlRfRFVSQVRJT05fUyxcbiAgVE9PTF9DT1NUUyxcbiAgVE9UQUxfU0hJRlRTLFxuICBVUEdSQURFX0NPTkZJR1MsXG4gIFdPUkxEX0hFSUdIVCxcbiAgV09STERfV0lEVEgsXG4gIHR5cGUgQWN0aXZlRW1lcmdlbmN5LFxuICB0eXBlIEVtZXJnZW5jeVR5cGUsXG4gIHR5cGUgR2FtZVN0YXRlU25hcHNob3QsXG4gIHR5cGUgSW52YXNpdmVUeXBlLFxuICB0eXBlIFNjcmVlblN0YXRlLFxuICB0eXBlIFRvb2xUeXBlLFxuICB0eXBlIFVwZ3JhZGVMZXZlbHMsXG4gIHR5cGUgWm9uZVN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyB3ZXRsYW5kQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFdldGxhbmRVSSB9IGZyb20gJy4uL3VpJztcblxuaW50ZXJmYWNlIFRvdXJpc3RCb2F0IHtcbiAgaWQ6IG51bWJlcjtcbiAgbGFuZUlkeDogbnVtYmVyO1xuICB3YXlwb2ludElkeDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHdha2VUaW1lcjogbnVtYmVyO1xuICBpbnRlcmNlcHRlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIERlYnJpc0phbSB7XG4gIGlkOiBudW1iZXI7XG4gIHpvbmVJZDogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgaGVhbHRoOiBudW1iZXI7IC8vIDAuLjEwMFxuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgU2VkaW1lbnRQbHVtZSB7XG4gIGlkOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgcmVtYWluaW5nOiBudW1iZXI7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgSG9wcGluZ1RvYWQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgdGFyZ2V0Wm9uZUlkOiBzdHJpbmc7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5pbnRlcmZhY2UgTWlncmF0b3J5QmlyZCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBvcmJpdFJhZGl1czogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBSaXBwbGVFZmZlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaW5lV2lkdGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFpvbmVWaXN1YWxzIHtcbiAgYmFzZUdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3RhdGlvblNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgY3Jld1Nwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmVmdWdlU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBpbnZhc2l2ZVNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc3RhdHVzVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVIb29rcyB7XG4gIHVpOiBXZXRsYW5kVUk7XG4gIG9uUmVjb3JkVXBkYXRlOiAoc2NvcmU6IG51bWJlciwgc2hpZnQ6IG51bWJlcikgPT4gdm9pZDtcbiAgZ2V0QmVzdFNjb3JlOiAoKSA9PiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBXZXRsYW5kU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGhvb2tzITogU2NlbmVIb29rcztcblxuICAvLyBDb3JlIHNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgZ3JhbnRzID0gMTIwO1xuICBwcml2YXRlIGJpb2RpdmVyc2l0eSA9IDg2O1xuICBwcml2YXRlIHNoaWZ0ID0gMTtcbiAgcHJpdmF0ZSBzaGlmdFRpbWVMZWZ0ID0gU0hJRlRfRFVSQVRJT05fUztcbiAgcHJpdmF0ZSBwYXRjaGVzQ2xlYXJlZCA9IDA7XG4gIHByaXZhdGUgdG90YWxQYXRjaGVzQ2xlYXJlZFJ1biA9IDA7XG4gIHByaXZhdGUgYWN0aXZlVG9vbDogVG9vbFR5cGUgPSAncGF0cm9sJztcbiAgcHJpdmF0ZSB1cGdyYWRlczogVXBncmFkZUxldmVscyA9IHsgZ2F0ZXM6IDAsIGNyZXc6IDAsIHJlc2VhcmNoOiAwLCBib290czogMCB9O1xuXG4gIC8vIFdvcmxkIGVudGl0aWVzXG4gIHByaXZhdGUgem9uZXM6IE1hcDxzdHJpbmcsIFpvbmVTdGF0ZT4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgem9uZVZpc3VhbHM6IE1hcDxzdHJpbmcsIFpvbmVWaXN1YWxzPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBib2F0czogVG91cmlzdEJvYXRbXSA9IFtdO1xuICBwcml2YXRlIGRlYnJpc0phbXM6IERlYnJpc0phbVtdID0gW107XG4gIHByaXZhdGUgc2VkaW1lbnRQbHVtZXM6IFNlZGltZW50UGx1bWVbXSA9IFtdO1xuICBwcml2YXRlIGhvcHBpbmdUb2FkczogSG9wcGluZ1RvYWRbXSA9IFtdO1xuICBwcml2YXRlIG1pZ3JhdG9yeUJpcmRzOiBNaWdyYXRvcnlCaXJkW10gPSBbXTtcbiAgcHJpdmF0ZSByaXBwbGVzOiBSaXBwbGVFZmZlY3RbXSA9IFtdO1xuXG4gIC8vIFdhcmRlbiBwbGF5ZXJcbiAgcHJpdmF0ZSB3YXJkZW5YID0gNTIwO1xuICBwcml2YXRlIHdhcmRlblkgPSA0MjA7XG4gIHByaXZhdGUgd2FyZGVuQW5nbGUgPSAwO1xuICBwcml2YXRlIHdhcmRlblRhcmdldDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2FyZGVuU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdhcmRlblJpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2FyZGVuV2FrZVRpbWVyID0gMDtcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgd2F0ZXJUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcGF0aHdheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVtZXJnZW5jeUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByaXBwbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gVGltZXJzICYgRW1lcmdlbmN5XG4gIHByaXZhdGUgYWN0aXZlRW1lcmdlbmN5OiBBY3RpdmVFbWVyZ2VuY3kgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBuZXh0RW1lcmdlbmN5SW4gPSAxODtcbiAgcHJpdmF0ZSBlbWVyZ2VuY3lDb3VudFRoaXNTaGlmdCA9IDA7XG4gIHByaXZhdGUgbmV4dEJvYXRJbiA9IDY7XG4gIHByaXZhdGUgbmV4dEludmFzaXZlU3Bhd25JbiA9IDQuNTtcbiAgcHJpdmF0ZSBuZXh0RGVicmlzSW4gPSAxNTtcbiAgcHJpdmF0ZSBuZXh0U2VkaW1lbnRJbiA9IDE5O1xuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgc2ltQ2xvY2sgPSAwO1xuICBwcml2YXRlIGh1ZFN5bmNUaW1lciA9IDA7XG4gIHByaXZhdGUgcmFpbk9mZnNldCA9IDA7XG5cbiAgLy8gSW5wdXRcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUgd2FzZCE6IHtcbiAgICBXOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNQQUNFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdXZXRsYW5kU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0SG9va3MoaG9va3M6IFNjZW5lSG9va3MpOiB2b2lkIHtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F0ZXJfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvd2F0ZXJfdGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hcnNoX3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL21hcnNoX3RpbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXJkZW4nLCAnYXNzZXRzL3Nwcml0ZXMvd2FyZGVuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm9hdF9zdGF0aW9uJywgJ2Fzc2V0cy9zcHJpdGVzL2JvYXRfc3RhdGlvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlbW92YWxfY3JldycsICdhc3NldHMvc3ByaXRlcy9yZW1vdmFsX2NyZXcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCduYXRpdmVfcmVmdWdlJywgJ2Fzc2V0cy9zcHJpdGVzL25hdGl2ZV9yZWZ1Z2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbnZhc2l2ZV9tdXNzZWxzJywgJ2Fzc2V0cy9zcHJpdGVzL2ludmFzaXZlX211c3NlbHMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbnZhc2l2ZV9rdWR6dScsICdhc3NldHMvc3ByaXRlcy9pbnZhc2l2ZV9rdWR6dS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ludmFzaXZlX3RvYWQnLCAnYXNzZXRzL3Nwcml0ZXMvaW52YXNpdmVfdG9hZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RvdXJpc3RfYm9hdCcsICdhc3NldHMvc3ByaXRlcy90b3VyaXN0X2JvYXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZWJyaXNfamFtJywgJ2Fzc2V0cy9zcHJpdGVzL2RlYnJpc19qYW0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaWdyYXRvcnlfYmlyZCcsICdhc3NldHMvc3ByaXRlcy9taWdyYXRvcnlfYmlyZC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBhcnJheXMvbWFwcyBmb3IgY2xlYW4gc2NlbmUgcmVzdGFydHNcbiAgICB0aGlzLnpvbmVzLmNsZWFyKCk7XG4gICAgdGhpcy56b25lVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuYm9hdHMgPSBbXTtcbiAgICB0aGlzLmRlYnJpc0phbXMgPSBbXTtcbiAgICB0aGlzLnNlZGltZW50UGx1bWVzID0gW107XG4gICAgdGhpcy5ob3BwaW5nVG9hZHMgPSBbXTtcbiAgICB0aGlzLm1pZ3JhdG9yeUJpcmRzID0gW107XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG4gICAgdGhpcy5hY3RpdmVFbWVyZ2VuY3kgPSBudWxsO1xuICAgIHRoaXMuc2ltQ2xvY2sgPSAwO1xuICAgIHRoaXMud2FyZGVuV2FrZVRpbWVyID0gMDtcbiAgICB0aGlzLmh1ZFN5bmNUaW1lciA9IDA7XG4gICAgdGhpcy5yYWluT2Zmc2V0ID0gMDtcblxuICAgIC8vIDEuIFNlYW1sZXNzIGFuaW1hdGVkIEdyZWF0IExha2VzIHdhdGVyIGxheWVyIChvdmVyc2l6ZWQgdG8gZmlsbCB3aWRlL3RhbGwgdmlld3BvcnRzIGVkZ2UtdG8tZWRnZSlcbiAgICB0aGlzLndhdGVyVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoXG4gICAgICBXT1JMRF9XSURUSCAvIDIsXG4gICAgICBXT1JMRF9IRUlHSFQgLyAyLFxuICAgICAgV09STERfV0lEVEggKyAxNDAwLFxuICAgICAgV09STERfSEVJR0hUICsgOTAwLFxuICAgICAgJ3dhdGVyX3RpbGUnXG4gICAgKTtcbiAgICB0aGlzLndhdGVyVGlsZS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIEJha2UgdGV4dHVyZWQgbWFyc2hsYW5kIGlzbGFuZHMgd2l0aCBzYW5keSBzaG9yZWxpbmVzIG9udG8gYSByZXVzYWJsZSBjYW52YXMgdGV4dHVyZVxuICAgIHRoaXMuYmFrZU1hcnNoSXNsYW5kc1RleHR1cmUoKTtcbiAgICBjb25zdCBtYXJzaExheWVyID0gdGhpcy5hZGQuaW1hZ2UoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyLCAnbWFyc2hfaXNsYW5kc19sYXllcicpO1xuICAgIG1hcnNoTGF5ZXIuc2V0RGVwdGgoMik7XG5cbiAgICAvLyAzLiBFY29sb2dpY2FsIHBhdGh3YXlzICYgc3VidGxlIGRvY2sgcGllcnNcbiAgICB0aGlzLnBhdGh3YXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZHJhd1BhdGh3YXlzQW5kRG9ja3MoKTtcblxuICAgIC8vIDQuIER5bmFtaWMgb3ZlcmxheXMgKHB1cnBsZSBpbnZhc2l2ZSBnbG93cywgc3RhdGlvbiBzY2FuIHJhZGlpLCBwbGFjZW1lbnQgaGlnaGxpZ2h0cylcbiAgICB0aGlzLm92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMucmlwcGxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5lbWVyZ2VuY3lHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI0KTtcblxuICAgIC8vIDUuIEluaXRpYWxpemUgZWNvbG9naWNhbCB6b25lcyAmIHZpc3VhbHNcbiAgICB0aGlzLmluaXRab25lcygpO1xuXG4gICAgLy8gNi4gQ29uc2VydmF0aW9uIFdhcmRlbiBzcHJpdGVcbiAgICB0aGlzLndhcmRlblJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLndhcmRlblNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMud2FyZGVuWCwgdGhpcy53YXJkZW5ZLCAnd2FyZGVuJyk7XG4gICAgdGhpcy53YXJkZW5TcHJpdGUuc2V0U2NhbGUoMC4yOCk7XG4gICAgdGhpcy53YXJkZW5TcHJpdGUuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gNy4gSW5wdXQgYmluZGluZ3NcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcblxuICAgIC8vIDguIFJlc3BvbnNpdmUgY2FtZXJhIGxheW91dFxuICAgIHRoaXMudXBkYXRlTGF5b3V0KCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy51cGRhdGVMYXlvdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2VlZCBkZWNvcmF0aXZlIHN0YXJ0ZXIgc3RhdGUgYmVoaW5kIHRpdGxlIHNjcmVlblxuICAgIHRoaXMuc2VlZERlbW9TdGF0ZSgpO1xuICAgIHRoaXMuaG9va3M/LnVpLnNldFNjcmVlbih0aGlzLnNjcmVlbik7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGJha2VNYXJzaElzbGFuZHNUZXh0dXJlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnbWFyc2hfaXNsYW5kc19sYXllcicpKSByZXR1cm47XG4gICAgY29uc3QgY2FudmFzVGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ21hcnNoX2lzbGFuZHNfbGF5ZXInLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hUKTtcbiAgICBpZiAoIWNhbnZhc1RleCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgY29uc3QgbWFyc2hJbWcgPSB0aGlzLnRleHR1cmVzLmdldCgnbWFyc2hfdGlsZScpLmdldFNvdXJjZUltYWdlKCkgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgICBjb25zdCBwYXR0ZXJuID0gY3R4LmNyZWF0ZVBhdHRlcm4obWFyc2hJbWcsICdyZXBlYXQnKTtcblxuICAgIGNvbnN0IHRyYWNlU21vb3RoUG9seSA9IChwdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdKSA9PiB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCBuID0gcHRzLmxlbmd0aDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGN1cnIgPSBwdHNbaV07XG4gICAgICAgIGNvbnN0IG5leHQgPSBwdHNbKGkgKyAxKSAlIG5dO1xuICAgICAgICBjb25zdCBtaWRYID0gKGN1cnIueCArIG5leHQueCkgLyAyO1xuICAgICAgICBjb25zdCBtaWRZID0gKGN1cnIueSArIG5leHQueSkgLyAyO1xuICAgICAgICBpZiAoaSA9PT0gMCkge1xuICAgICAgICAgIGNvbnN0IHByZXYgPSBwdHNbbiAtIDFdO1xuICAgICAgICAgIGN0eC5tb3ZlVG8oKHByZXYueCArIGN1cnIueCkgLyAyLCAocHJldi55ICsgY3Vyci55KSAvIDIpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN1cnIueCwgY3Vyci55LCBtaWRYLCBtaWRZKTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBpc2xhbmQgb2YgTUFSU0hfSVNMQU5EUykge1xuICAgICAgLy8gU29mdCBzaGFsbG93IHR1cnF1b2lzZSBoYWxvIGluIHdhdGVyXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgdHJhY2VTbW9vdGhQb2x5KGlzbGFuZC5wb2ludHMpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM0O1xuICAgICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExNiwgMjI0LCAyMTIsIDAuMzQpJztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gV2FybSBzYW5keSBzaG9yZWxpbmUgYmFua1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE4O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNkNGJlOGEnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBEYXJrIG9yZ2FuaWMgaW5rIHNob3JlbGluZSBjb250b3VyXG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmQ0ZDNhJztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gVGV4dHVyZWQgbHVzaCBtYXJzaCBmaWxsXG4gICAgICBjdHguY2xpcCgpO1xuICAgICAgaWYgKHBhdHRlcm4pIHtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnNjYWxlKDAuMzgsIDAuMzgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gcGF0dGVybjtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIFdPUkxEX1dJRFRIIC8gMC4zOCwgV09STERfSEVJR0hUIC8gMC4zOCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzZDhiNTknO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTdWJ0bGUgaW5uZXIgc3VubGl0IGVkZ2UgaGlnaGxpZ2h0XG4gICAgICBjdHgubGluZVdpZHRoID0gODtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMjI2LCAxMzgsIDAuMzIpJztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY2FudmFzVGV4LnJlZnJlc2goKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhdGh3YXlzQW5kRG9ja3MoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucGF0aHdheUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBEcmF3IHN1YnRsZSBlY29sb2dpY2FsIGNvcnJpZG9ycyBiZXR3ZWVuIGNvbm5lY3RlZCB6b25lc1xuICAgIGNvbnN0IGRyYXduID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCB6IG9mIFpPTkVfREVGUykge1xuICAgICAgZm9yIChjb25zdCBuSWQgb2Ygei5uZWlnaGJvcnMpIHtcbiAgICAgICAgY29uc3Qga2V5ID0gei5pZCA8IG5JZCA/IGAke3ouaWR9LSR7bklkfWAgOiBgJHtuSWR9LSR7ei5pZH1gO1xuICAgICAgICBpZiAoZHJhd24uaGFzKGtleSkpIGNvbnRpbnVlO1xuICAgICAgICBkcmF3bi5hZGQoa2V5KTtcbiAgICAgICAgY29uc3QgbmIgPSBaT05FX0RFRlMuZmluZCgoZCkgPT4gZC5pZCA9PT0gbklkKTtcbiAgICAgICAgaWYgKCFuYikgY29udGludWU7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIDB4ZThmNmVjLCAwLjIyKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oei54LCB6LnkpO1xuICAgICAgICBnLmxpbmVUbyhuYi54LCBuYi55KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyB3b29kZW4gY2hlY2twb2ludCBkb2NrIHBpZXJzIGF0IGVhY2ggJ2RvY2snIHpvbmVcbiAgICBmb3IgKGNvbnN0IHogb2YgWk9ORV9ERUZTKSB7XG4gICAgICBpZiAoei50ZXJyYWluID09PSAnZG9jaycpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHg4ZDYzM2MsIDAuOTIpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdCh6LnggLSAzNiwgei55IC0gMjgsIDcyLCA1NiwgOCk7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIDB4NGIzMTFhLCAwLjk1KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh6LnggLSAzNiwgei55IC0gMjgsIDcyLCA1NiwgOCk7XG4gICAgICAgIC8vIFBsYW5rIGxpbmVzXG4gICAgICAgIGcubGluZVN0eWxlKDEuNSwgMHg1ZjNlMjEsIDAuNjUpO1xuICAgICAgICBmb3IgKGxldCBweCA9IHoueCAtIDI0OyBweCA8PSB6LnggKyAyNDsgcHggKz0gMTIpIHtcbiAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGcubW92ZVRvKHB4LCB6LnkgLSAyNik7XG4gICAgICAgICAgZy5saW5lVG8ocHgsIHoueSArIDI2KTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdFpvbmVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZGVmIG9mIFpPTkVfREVGUykge1xuICAgICAgY29uc3Qgc3RhdGU6IFpvbmVTdGF0ZSA9IHtcbiAgICAgICAgZGVmLFxuICAgICAgICBpbnZhc2l2ZVR5cGU6IG51bGwsXG4gICAgICAgIHBvcHVsYXRpb246IDAsXG4gICAgICAgIG5hdGl2ZUhlYWx0aDogZGVmLmluaXRpYWxSZWZ1Z2UgPyAxMDAgOiA4MCxcbiAgICAgICAgaGFzU3RhdGlvbjogZmFsc2UsXG4gICAgICAgIGhhc0NyZXc6IGZhbHNlLFxuICAgICAgICBoYXNSZWZ1Z2U6IEJvb2xlYW4oZGVmLmluaXRpYWxSZWZ1Z2UpLFxuICAgICAgICBiaXJkUnVzaFRhcmdldDogZmFsc2UsXG4gICAgICAgIGJpcmRSdXNoVGltZXI6IDAsXG4gICAgICAgIHNwcmVhZENvb2xkb3duOiA0LFxuICAgICAgfTtcbiAgICAgIHRoaXMuem9uZXMuc2V0KGRlZi5pZCwgc3RhdGUpO1xuXG4gICAgICBjb25zdCBiYXNlR2xvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNyk7XG5cbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGRlZi54LCBkZWYueSArIGRlZi5yYWRpdXMgKyA4LCBkZWYubmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNlZWY4ZjAnLFxuICAgICAgICAgIHN0cm9rZTogJyMwZDI2MjYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDE1KTtcblxuICAgICAgY29uc3Qgc3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGRlZi54LCBkZWYueSAtIGRlZi5yYWRpdXMgLSAxMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTU3ZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzFjMGMyOScsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgICBjb25zdCB2aXM6IFpvbmVWaXN1YWxzID0geyBiYXNlR2xvdywgc3RhdHVzVGV4dCwgbGFiZWxUZXh0IH07XG4gICAgICBpZiAoc3RhdGUuaGFzUmVmdWdlKSB7XG4gICAgICAgIHZpcy5yZWZ1Z2VTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZShkZWYueCwgZGVmLnksICduYXRpdmVfcmVmdWdlJylcbiAgICAgICAgICAuc2V0U2NhbGUoMC4zMilcbiAgICAgICAgICAuc2V0RGVwdGgoOCk7XG4gICAgICB9XG4gICAgICB0aGlzLnpvbmVWaXN1YWxzLnNldChkZWYuaWQsIHZpcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZWVkRGVtb1N0YXRlKCk6IHZvaWQge1xuICAgIC8vIFNob3cgYSBsaXZlbHkgd2V0bGFuZCBwcmV2aWV3IG9uIHRoZSB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLmluZmVjdFpvbmUoJ2RvY2tfbncnLCAnbXVzc2VscycsIDM4KTtcbiAgICB0aGlzLmluZmVjdFpvbmUoJ3Nob3JlX3MnLCAna3VkenUnLCA0Mik7XG4gICAgdGhpcy5pbmZlY3Rab25lKCd3YXRlcl9jJywgJ211c3NlbHMnLCAyOCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy53YXNkID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIEE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgUzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIFNQQUNFOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBFOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSksXG4gICAgICB9O1xuXG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLU9ORScsICgpID0+IHRoaXMuc2VsZWN0VG9vbCgncGF0cm9sJykpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB0aGlzLnNlbGVjdFRvb2woJ3N0YXRpb24nKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVRIUkVFJywgKCkgPT4gdGhpcy5zZWxlY3RUb29sKCdjcmV3JykpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1GT1VSJywgKCkgPT4gdGhpcy5zZWxlY3RUb29sKCdyZWZ1Z2UnKSk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB3ZXRsYW5kQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuaGFuZGxlTWFwQ2xpY2sod29ybGRQdC54LCB3b3JsZFB0LnkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG5cbiAgICAvLyBSZXNlcnZlIGJyZWF0aGluZyByb29tIGZvciB0b3AgSFVEIGFuZCBib3R0b20gdG9vbCBkb2NrXG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDIyMCwgaCAtIDExMCk7XG4gICAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KDMyMCwgdyAtIDE2KTtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4odXNhYmxlVyAvIFdPUkxEX1dJRFRILCB1c2FibGVIIC8gV09STERfSEVJR0hUKTtcbiAgICBjYW0uc2V0Wm9vbShNYXRoLm1heCgwLjMyLCB6b29tKSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiAtIDQpO1xuICB9XG5cbiAgLy8gLS0tLSBQdWJsaWMgQVBJIGNhbGxlZCBieSBVSSAmIHdpbmRvdy5nYW1lIC0tLS1cblxuICBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmdyYW50cyA9IDEyMDtcbiAgICB0aGlzLmJpb2RpdmVyc2l0eSA9IDg4O1xuICAgIHRoaXMuc2hpZnQgPSAxO1xuICAgIHRoaXMuc2hpZnRUaW1lTGVmdCA9IFNISUZUX0RVUkFUSU9OX1M7XG4gICAgdGhpcy5wYXRjaGVzQ2xlYXJlZCA9IDA7XG4gICAgdGhpcy50b3RhbFBhdGNoZXNDbGVhcmVkUnVuID0gMDtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSAncGF0cm9sJztcbiAgICB0aGlzLnVwZ3JhZGVzID0geyBnYXRlczogMCwgY3JldzogMCwgcmVzZWFyY2g6IDAsIGJvb3RzOiAwIH07XG4gICAgdGhpcy53YXJkZW5YID0gNTIwO1xuICAgIHRoaXMud2FyZGVuWSA9IDQyMDtcbiAgICB0aGlzLndhcmRlblRhcmdldCA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVFbWVyZ2VuY3kgPSBudWxsO1xuICAgIHRoaXMuZW1lcmdlbmN5Q291bnRUaGlzU2hpZnQgPSAwO1xuICAgIHRoaXMubmV4dEVtZXJnZW5jeUluID0gMTU7XG4gICAgdGhpcy5uZXh0Qm9hdEluID0gNTtcbiAgICB0aGlzLm5leHRJbnZhc2l2ZVNwYXduSW4gPSA0O1xuICAgIHRoaXMubmV4dERlYnJpc0luID0gMTQ7XG4gICAgdGhpcy5uZXh0U2VkaW1lbnRJbiA9IDE4O1xuXG4gICAgdGhpcy5jbGVhckR5bmFtaWNFbnRpdGllcygpO1xuICAgIHRoaXMucmVzZXRab25lc0Zvck5ld1J1bigpO1xuXG4gICAgLy8gU3RhcnQgU2hpZnQgMSB3aXRoIHR3byBtYW5hZ2VhYmxlIHN0YXJ0ZXIgaW52YXNpdmUgcGF0Y2hlcyBzbyBhY3Rpb24gc3RhcnRzIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5pbmZlY3Rab25lKCdkb2NrX253JywgJ211c3NlbHMnLCAzMCk7XG4gICAgdGhpcy5pbmZlY3Rab25lKCdzaG9yZV9zJywgJ2t1ZHp1JywgMjgpO1xuXG4gICAgdGhpcy5ob29rcz8udWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBzdGFydE5leHRTaGlmdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNoaWZ0ICs9IDE7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNoaWZ0VGltZUxlZnQgPSBTSElGVF9EVVJBVElPTl9TO1xuICAgIHRoaXMucGF0Y2hlc0NsZWFyZWQgPSAwO1xuICAgIHRoaXMuYWN0aXZlRW1lcmdlbmN5ID0gbnVsbDtcbiAgICB0aGlzLmVtZXJnZW5jeUNvdW50VGhpc1NoaWZ0ID0gMDtcbiAgICB0aGlzLm5leHRFbWVyZ2VuY3lJbiA9IE1hdGgubWF4KDEwLCAxNSAtIHRoaXMuc2hpZnQgKiAxLjIpO1xuICAgIHRoaXMubmV4dEJvYXRJbiA9IE1hdGgubWF4KDMuNSwgNiAtIHRoaXMuc2hpZnQgKiAwLjUpO1xuICAgIHRoaXMubmV4dEludmFzaXZlU3Bhd25JbiA9IE1hdGgubWF4KDMuMiwgNS4yIC0gdGhpcy5zaGlmdCAqIDAuNCk7XG4gICAgdGhpcy5uZXh0RGVicmlzSW4gPSAxMjtcbiAgICB0aGlzLm5leHRTZWRpbWVudEluID0gMTQ7XG5cbiAgICAvLyBDbGVhciBsZWZ0b3ZlciBib2F0cy9iaXJkcy9wbHVtZXMgYmV0d2VlbiBzaGlmdHMgd2hpbGUga2VlcGluZyBwbGF5ZXIncyBkZXBsb3llZCBzdGF0aW9ucy9jcmV3cy9yZWZ1Z2VzIVxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvYXRzKSBiLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5ib2F0cyA9IFtdO1xuICAgIGZvciAoY29uc3QgYmlyZCBvZiB0aGlzLm1pZ3JhdG9yeUJpcmRzKSBiaXJkLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5taWdyYXRvcnlCaXJkcyA9IFtdO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNlZGltZW50UGx1bWVzKSBwLmdmeC5kZXN0cm95KCk7XG4gICAgdGhpcy5zZWRpbWVudFBsdW1lcyA9IFtdO1xuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzLnZhbHVlcygpKSB7XG4gICAgICB6LmJpcmRSdXNoVGFyZ2V0ID0gZmFsc2U7XG4gICAgICB6LmJpcmRSdXNoVGltZXIgPSAwO1xuICAgIH1cblxuICAgIC8vIFNwYXduIDIgaW5pdGlhbCB0aHJlYXRzIGZvciB0aGUgbmV3IHNoaWZ0XG4gICAgY29uc3Qgc3RhcnRlckNvdW50ID0gTWF0aC5taW4oMywgMSArIE1hdGguZmxvb3IodGhpcy5zaGlmdCAvIDIpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YXJ0ZXJDb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduUmFuZG9tSW52YXNpdmUoKTtcbiAgICB9XG5cbiAgICB0aGlzLmhvb2tzPy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHNlbGVjdFRvb2wodG9vbDogVG9vbFR5cGUpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSB0b29sO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgYnV5VXBncmFkZShrZXk6IGtleW9mIFVwZ3JhZGVMZXZlbHMpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBVUEdSQURFX0NPTkZJR1MuZmluZCgoYykgPT4gYy5rZXkgPT09IGtleSk7XG4gICAgaWYgKCFjZmcpIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLnVwZ3JhZGVzW2tleV07XG4gICAgaWYgKGx2bCA+PSBjZmcubWF4TGV2ZWwpIHJldHVybjtcbiAgICBjb25zdCBjb3N0ID0gY2ZnLmJhc2VDb3N0ICsgbHZsICogY2ZnLmNvc3RTdGVwO1xuICAgIGlmICh0aGlzLmdyYW50cyA8IGNvc3QpIHJldHVybjtcblxuICAgIHRoaXMuZ3JhbnRzIC09IGNvc3Q7XG4gICAgdGhpcy51cGdyYWRlc1trZXldID0gbHZsICsgMTtcbiAgICB0aGlzLmhvb2tzPy51aS5yZW5kZXJVcGdyYWRlU2hvcCh7XG4gICAgICBjb21wbGV0ZWRTaGlmdDogdGhpcy5zaGlmdCxcbiAgICAgIGdyYW50czogdGhpcy5ncmFudHMsXG4gICAgICBiaW9kaXZlcnNpdHk6IHRoaXMuYmlvZGl2ZXJzaXR5LFxuICAgICAgcGF0Y2hlc0NsZWFyZWQ6IHRoaXMucGF0Y2hlc0NsZWFyZWQsXG4gICAgICB1cGdyYWRlczogdGhpcy51cGdyYWRlcyxcbiAgICB9KTtcbiAgfVxuXG4gIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgbGV0IGludmFzaXZlQ291bnQgPSAwO1xuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzLnZhbHVlcygpKSB7XG4gICAgICBpZiAoei5pbnZhc2l2ZVR5cGUgJiYgei5wb3B1bGF0aW9uID4gMCkgaW52YXNpdmVDb3VudCsrO1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLmJpb2RpdmVyc2l0eSAvIDIwKSksXG4gICAgICBiaW9kaXZlcnNpdHk6IE1hdGgucm91bmQodGhpcy5iaW9kaXZlcnNpdHkpLFxuICAgICAgZ3JhbnRzOiBNYXRoLmZsb29yKHRoaXMuZ3JhbnRzKSxcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgc2hpZnRUaW1lTGVmdDogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLnNoaWZ0VGltZUxlZnQpKSxcbiAgICAgIHBhdGNoZXNDbGVhcmVkOiB0aGlzLnRvdGFsUGF0Y2hlc0NsZWFyZWRSdW4sXG4gICAgICBpbnZhc2l2ZUNvdW50LFxuICAgICAgYWN0aXZlVG9vbDogdGhpcy5hY3RpdmVUb29sLFxuICAgICAgYWN0aXZlRW1lcmdlbmN5OiB0aGlzLmFjdGl2ZUVtZXJnZW5jeT8udHlwZSA/PyBudWxsLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy53YXJkZW5YKSwgeTogTWF0aC5yb3VuZCh0aGlzLndhcmRlblkpIH0sXG4gICAgfTtcbiAgfVxuXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0tIEludGVybmFsIFNldHVwICYgUmVzZXQgLS0tLVxuXG4gIHByaXZhdGUgY2xlYXJEeW5hbWljRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9hdHMpIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLmJvYXRzID0gW107XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzSmFtcykge1xuICAgICAgZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgZC5yaW5nLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5kZWJyaXNKYW1zID0gW107XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc2VkaW1lbnRQbHVtZXMpIHAuZ2Z4LmRlc3Ryb3koKTtcbiAgICB0aGlzLnNlZGltZW50UGx1bWVzID0gW107XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMuaG9wcGluZ1RvYWRzKSB0LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5ob3BwaW5nVG9hZHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGJpcmQgb2YgdGhpcy5taWdyYXRvcnlCaXJkcykgYmlyZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHRoaXMubWlncmF0b3J5QmlyZHMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRab25lc0Zvck5ld1J1bigpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IFtpZCwgel0gb2YgdGhpcy56b25lcy5lbnRyaWVzKCkpIHtcbiAgICAgIHouaW52YXNpdmVUeXBlID0gbnVsbDtcbiAgICAgIHoucG9wdWxhdGlvbiA9IDA7XG4gICAgICB6Lm5hdGl2ZUhlYWx0aCA9IHouZGVmLmluaXRpYWxSZWZ1Z2UgPyAxMDAgOiA4MDtcbiAgICAgIHouaGFzU3RhdGlvbiA9IGZhbHNlO1xuICAgICAgei5oYXNDcmV3ID0gZmFsc2U7XG4gICAgICB6Lmhhc1JlZnVnZSA9IEJvb2xlYW4oei5kZWYuaW5pdGlhbFJlZnVnZSk7XG4gICAgICB6LmJpcmRSdXNoVGFyZ2V0ID0gZmFsc2U7XG4gICAgICB6LmJpcmRSdXNoVGltZXIgPSAwO1xuICAgICAgei5zcHJlYWRDb29sZG93biA9IDQ7XG5cbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuem9uZVZpc3VhbHMuZ2V0KGlkKSE7XG4gICAgICB2aXMuc3RhdGlvblNwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgdmlzLnN0YXRpb25TcHJpdGUgPSB1bmRlZmluZWQ7XG4gICAgICB2aXMuY3Jld1Nwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgdmlzLmNyZXdTcHJpdGUgPSB1bmRlZmluZWQ7XG4gICAgICB2aXMuaW52YXNpdmVTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgIHZpcy5pbnZhc2l2ZVNwcml0ZSA9IHVuZGVmaW5lZDtcbiAgICAgIHZpcy5yZWZ1Z2VTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgIHZpcy5yZWZ1Z2VTcHJpdGUgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoei5oYXNSZWZ1Z2UpIHtcbiAgICAgICAgdmlzLnJlZnVnZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKHouZGVmLngsIHouZGVmLnksICduYXRpdmVfcmVmdWdlJylcbiAgICAgICAgICAuc2V0U2NhbGUoMC4zMilcbiAgICAgICAgICAuc2V0RGVwdGgoOCk7XG4gICAgICB9XG4gICAgICB2aXMuc3RhdHVzVGV4dC5zZXRUZXh0KCcnKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0tIE1hcCBDbGljayAmIFBsYWNlbWVudCBMb2dpYyAtLS0tXG5cbiAgcHJpdmF0ZSBoYW5kbGVNYXBDbGljayh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZFggPSBQaGFzZXIuTWF0aC5DbGFtcCh3eCwgNDUsIFdPUkxEX1dJRFRIIC0gNDUpO1xuICAgIGNvbnN0IGNsYW1wZWRZID0gUGhhc2VyLk1hdGguQ2xhbXAod3ksIDQ1LCBXT1JMRF9IRUlHSFQgLSA0NSk7XG5cbiAgICAvLyBDaGVjayBpZiBjbGlja2luZyBhIHNwZWVkaW5nIHRvdXJpc3QgYm9hdCBkaXJlY3RseSBpbiBwYXRyb2wgbW9kZVxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdwYXRyb2wnKSB7XG4gICAgICBmb3IgKGNvbnN0IGJvYXQgb2YgdGhpcy5ib2F0cykge1xuICAgICAgICBpZiAoIWJvYXQuaW50ZXJjZXB0ZWQgJiYgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihjbGFtcGVkWCwgY2xhbXBlZFksIGJvYXQueCwgYm9hdC55KSA8IDU4KSB7XG4gICAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy53YXJkZW5YLCB0aGlzLndhcmRlblksIGJvYXQueCwgYm9hdC55KSA8IDE5MCkge1xuICAgICAgICAgICAgdGhpcy5pbnRlcmNlcHRCb2F0KGJvYXQsICdXQVJERU4gSU5URVJDRVBUIScpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLndhcmRlblRhcmdldCA9IHsgeDogYm9hdC54LCB5OiBib2F0LnkgfTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRmluZCBjbG9zZXN0IHpvbmUgd2l0aGluIGNsaWNrIHJhZGl1c1xuICAgIGxldCBjbGlja2VkWm9uZTogWm9uZVN0YXRlIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gNzI7XG4gICAgZm9yIChjb25zdCB6IG9mIHRoaXMuem9uZXMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGNsYW1wZWRYLCBjbGFtcGVkWSwgei5kZWYueCwgei5kZWYueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgY2xpY2tlZFpvbmUgPSB6O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgIT09ICdwYXRyb2wnICYmIGNsaWNrZWRab25lKSB7XG4gICAgICBpZiAodGhpcy50cnlEZXBsb3lUb29sKGNsaWNrZWRab25lLCB0aGlzLmFjdGl2ZVRvb2wpKSB7XG4gICAgICAgIC8vIEF1dG8tcmV0dXJuIHRvIHBhdHJvbCBtb2RlIGFmdGVyIHBsYWNpbmcgZm9yIHNtb290aCBmbG93XG4gICAgICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdwYXRyb2wnO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE90aGVyd2lzZSBtb3ZlIHdhcmRlbiB0byBjbGlja2VkIGxvY2F0aW9uIChhbmQgaWYgY2xpY2tpbmcgYSB6b25lL2RlYnJpcyBuZWFyYnksIGltbWVkaWF0ZWx5IGludGVyYWN0ISlcbiAgICB0aGlzLndhcmRlblRhcmdldCA9IHsgeDogY2xhbXBlZFgsIHk6IGNsYW1wZWRZIH07XG5cbiAgICBpZiAoY2xpY2tlZFpvbmUgJiYgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLndhcmRlblgsIHRoaXMud2FyZGVuWSwgY2xpY2tlZFpvbmUuZGVmLngsIGNsaWNrZWRab25lLmRlZi55KSA8IDEzMCkge1xuICAgICAgdGhpcy5wZXJmb3JtTWFudWFsQ2xlYXJQdWxzZShjbGlja2VkWm9uZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cnlEZXBsb3lUb29sKHpvbmU6IFpvbmVTdGF0ZSwgdG9vbDogVG9vbFR5cGUpOiBib29sZWFuIHtcbiAgICBjb25zdCBjb3N0ID0gVE9PTF9DT1NUU1t0b29sXTtcbiAgICBpZiAodGhpcy5ncmFudHMgPCBjb3N0KSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHpvbmUuZGVmLngsIHpvbmUuZGVmLnkgLSAyNCwgJ05lZWQgTW9yZSBHcmFudHMhJywgJyNmZjgwODAnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCB2aXMgPSB0aGlzLnpvbmVWaXN1YWxzLmdldCh6b25lLmRlZi5pZCkhO1xuXG4gICAgaWYgKHRvb2wgPT09ICdzdGF0aW9uJykge1xuICAgICAgaWYgKHpvbmUuZGVmLnRlcnJhaW4gIT09ICdkb2NrJykge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHpvbmUuZGVmLngsIHpvbmUuZGVmLnkgLSAyNCwgJ0RlcGxveSBhdCBEb2NrcyBPbmx5IScsICcjZmZkMTY2Jyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIGlmICh6b25lLmhhc1N0YXRpb24pIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh6b25lLmRlZi54LCB6b25lLmRlZi55IC0gMjQsICdTdGF0aW9uIEFscmVhZHkgQnVpbHQnLCAnI2ZmZDE2NicpO1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgICB0aGlzLmdyYW50cyAtPSBjb3N0O1xuICAgICAgem9uZS5oYXNTdGF0aW9uID0gdHJ1ZTtcbiAgICAgIHZpcy5zdGF0aW9uU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHpvbmUuZGVmLngsIHpvbmUuZGVmLnksICdib2F0X3N0YXRpb24nKVxuICAgICAgICAuc2V0U2NhbGUoMC4zMilcbiAgICAgICAgLnNldERlcHRoKDEwKTtcbiAgICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCdkZXBsb3lfc3RhdGlvbicpO1xuICAgICAgdGhpcy5zcGF3blJpcHBsZSh6b25lLmRlZi54LCB6b25lLmRlZi55LCA5NSwgMHgzNGMzYzkpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh6b25lLmRlZi54LCB6b25lLmRlZi55IC0gMzQsICdIVUxMIFNUQVRJT04gT05MSU5FIScsICcjNmRmMGZmJyk7XG4gICAgICB0aGlzLnNjb3JlICs9IDM1O1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHRvb2wgPT09ICdjcmV3Jykge1xuICAgICAgaWYgKHpvbmUuaGFzQ3Jldykge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHpvbmUuZGVmLngsIHpvbmUuZGVmLnkgLSAyNCwgJ0NyZXcgQWxyZWFkeSBIZXJlJywgJyNmZmQxNjYnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5ncmFudHMgLT0gY29zdDtcbiAgICAgIHpvbmUuaGFzQ3JldyA9IHRydWU7XG4gICAgICB2aXMuY3Jld1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh6b25lLmRlZi54ICsgMTgsIHpvbmUuZGVmLnkgKyAxMiwgJ3JlbW92YWxfY3JldycpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI2KVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuICAgICAgd2V0bGFuZEF1ZGlvLnBsYXlTZngoJ2RlcGxveV9zdGF0aW9uJyk7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHpvbmUuZGVmLngsIHpvbmUuZGVmLnksIDg1LCAweDc2ZTg4Yyk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHpvbmUuZGVmLngsIHpvbmUuZGVmLnkgLSAzNCwgJ1JFTU9WQUwgQ1JFVyBERVBMT1lFRCEnLCAnIzhlZjVhOCcpO1xuICAgICAgdGhpcy5zY29yZSArPSAzNTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0b29sID09PSAncmVmdWdlJykge1xuICAgICAgaWYgKHpvbmUuZGVmLnRlcnJhaW4gPT09ICd3YXRlcicgfHwgem9uZS5kZWYudGVycmFpbiA9PT0gJ2RvY2snKSB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoem9uZS5kZWYueCwgem9uZS5kZWYueSAtIDI0LCAnUmVzdG9yZSBNYXJzaCAvIFNob3JlIE9ubHkhJywgJyNmZmQxNjYnKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgaWYgKHpvbmUucG9wdWxhdGlvbiA+IDE1KSB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoem9uZS5kZWYueCwgem9uZS5kZWYueSAtIDI0LCAnQ2xlYXIgSW52YXNpdmVzIEZpcnN0IScsICcjZTY4YWZmJyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIGlmICh6b25lLmhhc1JlZnVnZSAmJiB6b25lLm5hdGl2ZUhlYWx0aCA+PSA5OCkge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHpvbmUuZGVmLngsIHpvbmUuZGVmLnkgLSAyNCwgJ1JlZnVnZSBBbHJlYWR5IFRocml2aW5nIScsICcjOGVmNWE4Jyk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ3JhbnRzIC09IGNvc3Q7XG4gICAgICB6b25lLmhhc1JlZnVnZSA9IHRydWU7XG4gICAgICB6b25lLm5hdGl2ZUhlYWx0aCA9IDEwMDtcbiAgICAgIHpvbmUuaW52YXNpdmVUeXBlID0gbnVsbDtcbiAgICAgIHpvbmUucG9wdWxhdGlvbiA9IDA7XG4gICAgICB2aXMuaW52YXNpdmVTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgIHZpcy5pbnZhc2l2ZVNwcml0ZSA9IHVuZGVmaW5lZDtcbiAgICAgIGlmICghdmlzLnJlZnVnZVNwcml0ZSkge1xuICAgICAgICB2aXMucmVmdWdlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2Uoem9uZS5kZWYueCwgem9uZS5kZWYueSwgJ25hdGl2ZV9yZWZ1Z2UnKVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjM0KVxuICAgICAgICAgIC5zZXREZXB0aCg4KTtcbiAgICAgIH1cbiAgICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCd3YXRlcl9yaXBwbGUnKTtcbiAgICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCdyYW5nZXJfY2hlZXInLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIHRoaXMuc3Bhd25TcHJvdXRCdXJzdCh6b25lLmRlZi54LCB6b25lLmRlZi55KTtcbiAgICAgIHRoaXMuc3Bhd25SaXBwbGUoem9uZS5kZWYueCwgem9uZS5kZWYueSwgMTE1LCAweDQ0ZDY3Yyk7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHpvbmUuZGVmLngsIHpvbmUuZGVmLnksIDg1LCAweDRmYzNmNyk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHpvbmUuZGVmLngsIHpvbmUuZGVmLnkgLSAzNiwgJ05BVElWRSBSRUZVR0UgUkVTVE9SRUQhICtCSU8nLCAnIzZlZjA5YycpO1xuICAgICAgdGhpcy5zY29yZSArPSA2MDtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIC8vIC0tLS0gTWFpbiBQaGFzZXIgVXBkYXRlIExvb3AgLS0tLVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy53YXRlclRpbGUpIHJldHVybjtcbiAgICB0aGlzLnNpbUNsb2NrICs9IGR0O1xuXG4gICAgLy8gR2VudGx5IHNjcm9sbCBHcmVhdCBMYWtlcyB3YXRlciByaXBwbGVzIGV2ZW4gb24gdGl0bGUgc2NyZWVuXG4gICAgdGhpcy53YXRlclRpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqIDE0O1xuICAgIHRoaXMud2F0ZXJUaWxlLnRpbGVQb3NpdGlvblkgKz0gZHQgKiA1O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnVwZGF0ZVJpcHBsZXMoZHQpO1xuICAgICAgdGhpcy5yZW5kZXJXb3JsZE92ZXJsYXlzKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMudXBkYXRlUmlwcGxlcyhkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMS4gU2hpZnQgdGltZXJcbiAgICB0aGlzLnNoaWZ0VGltZUxlZnQgLT0gZHQ7XG4gICAgaWYgKHRoaXMuc2hpZnRUaW1lTGVmdCA8PSAwKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlU2hpZnQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBVcGRhdGUgd2FyZGVuIG1vdmVtZW50ICYgbWFudWFsIGludGVyYWN0aW9uc1xuICAgIHRoaXMudXBkYXRlV2FyZGVuKGR0KTtcblxuICAgIC8vIDMuIFVwZGF0ZSBlY29sb2dpY2FsIEotY3VydmUgZ3Jvd3RoLCBzcHJlYWRzLCBjcmV3cyAmIHN0YXRpb25zXG4gICAgdGhpcy51cGRhdGVab25lcyhkdCk7XG5cbiAgICAvLyA0LiBVcGRhdGUgZW52aXJvbm1lbnRhbCBlbWVyZ2VuY2llc1xuICAgIHRoaXMudXBkYXRlRW1lcmdlbmNpZXMoZHQpO1xuXG4gICAgLy8gNS4gVXBkYXRlIHBhdHJvbCBoYXphcmRzIChib2F0cywgZGVicmlzIGphbXMsIHNlZGltZW50IHBsdW1lcywgaG9wcGluZyB0b2FkcylcbiAgICB0aGlzLnVwZGF0ZUJvYXRzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZURlYnJpc0phbXMoZHQpO1xuICAgIHRoaXMudXBkYXRlU2VkaW1lbnRQbHVtZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlSG9wcGluZ1RvYWRzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZU1pZ3JhdG9yeUJpcmRzKGR0KTtcblxuICAgIC8vIDYuIFBlcmlvZGljIGludmFzaXZlIG91dGJyZWFrIHNwYXduaW5nXG4gICAgdGhpcy5uZXh0SW52YXNpdmVTcGF3bkluIC09IGR0O1xuICAgIGlmICh0aGlzLm5leHRJbnZhc2l2ZVNwYXduSW4gPD0gMCkge1xuICAgICAgdGhpcy5zcGF3blJhbmRvbUludmFzaXZlKCk7XG4gICAgICB0aGlzLm5leHRJbnZhc2l2ZVNwYXduSW4gPSBNYXRoLm1heCg1LjUsIDExLjUgLSB0aGlzLnNoaWZ0ICogMS4xNSk7XG4gICAgfVxuXG4gICAgLy8gNy4gUmVjb21wdXRlIEJpb2RpdmVyc2l0eSBJbmRleCAmIHBhc3NpdmUgY29uc2VydmF0aW9uIHN0aXBlbmRcbiAgICB0aGlzLnJlY29tcHV0ZUJpb2RpdmVyc2l0eShkdCk7XG4gICAgdGhpcy5ncmFudHMgKz0gZHQgKiAoMi4yICsgdGhpcy5zaGlmdCAqIDAuMjUpO1xuXG4gICAgaWYgKHRoaXMuYmlvZGl2ZXJzaXR5IDw9IDAuNSkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA4LiBWaXN1YWwgRlggJiBIVUQgc3luY1xuICAgIHRoaXMudXBkYXRlUmlwcGxlcyhkdCk7XG4gICAgdGhpcy5yZW5kZXJXb3JsZE92ZXJsYXlzKCk7XG4gICAgdGhpcy5yZW5kZXJFbWVyZ2VuY3lGWChkdCk7XG5cbiAgICB0aGlzLmh1ZFN5bmNUaW1lciArPSBkdDtcbiAgICBpZiAodGhpcy5odWRTeW5jVGltZXIgPj0gMC4xKSB7XG4gICAgICB0aGlzLmh1ZFN5bmNUaW1lciA9IDA7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdhcmRlbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHZ4ID0gMDtcbiAgICBsZXQgdnkgPSAwO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkPy5BLmlzRG93bikgdnggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy53YXNkPy5ELmlzRG93bikgdnggKz0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy53YXNkPy5XLmlzRG93bikgdnkgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLndhc2Q/LlMuaXNEb3duKSB2eSArPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKHBhZHMpIHtcbiAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0pID4gMC4yKSB2eCArPSBwYWQuYXhlc1swXTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdKSA+IDAuMikgdnkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHZ4ICE9PSAwIHx8IHZ5ICE9PSAwKSB7XG4gICAgICB0aGlzLndhcmRlblRhcmdldCA9IG51bGw7XG4gICAgfSBlbHNlIGlmICh0aGlzLndhcmRlblRhcmdldCkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLndhcmRlblRhcmdldC54IC0gdGhpcy53YXJkZW5YO1xuICAgICAgY29uc3QgZHkgPSB0aGlzLndhcmRlblRhcmdldC55IC0gdGhpcy53YXJkZW5ZO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0ID4gMTApIHtcbiAgICAgICAgdnggPSBkeCAvIGRpc3Q7XG4gICAgICAgIHZ5ID0gZHkgLyBkaXN0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy53YXJkZW5UYXJnZXQgPSBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIG11cmt5IHNlZGltZW50IHBsdW1lIHNsb3dkb3duXG4gICAgbGV0IHNwZWVkTXVsdCA9IDEgKyB0aGlzLnVwZ3JhZGVzLmJvb3RzICogMC4xODtcbiAgICBjb25zdCBpblNlZGltZW50ID0gdGhpcy5zZWRpbWVudFBsdW1lcy5zb21lKFxuICAgICAgKHApID0+IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy53YXJkZW5YLCB0aGlzLndhcmRlblksIHAueCwgcC55KSA8IHAucmFkaXVzXG4gICAgKTtcbiAgICBpZiAoaW5TZWRpbWVudCkge1xuICAgICAgY29uc3QgcGVuYWx0eSA9IE1hdGgubWF4KDAuMTUsIDAuNDUgLSB0aGlzLnVwZ3JhZGVzLmJvb3RzICogMC4xKTtcbiAgICAgIHNwZWVkTXVsdCAqPSAxIC0gcGVuYWx0eTtcbiAgICB9XG5cbiAgICBjb25zdCBiYXNlU3BlZWQgPSAyNTU7XG4gICAgY29uc3QgbWFnID0gTWF0aC5oeXBvdCh2eCwgdnkpO1xuICAgIGlmIChtYWcgPiAwLjAxKSB7XG4gICAgICBjb25zdCBueCA9IHZ4IC8gTWF0aC5tYXgoMSwgbWFnKTtcbiAgICAgIGNvbnN0IG55ID0gdnkgLyBNYXRoLm1heCgxLCBtYWcpO1xuICAgICAgdGhpcy53YXJkZW5YID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy53YXJkZW5YICsgbnggKiBiYXNlU3BlZWQgKiBzcGVlZE11bHQgKiBkdCwgMzYsIFdPUkxEX1dJRFRIIC0gMzYpO1xuICAgICAgdGhpcy53YXJkZW5ZID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy53YXJkZW5ZICsgbnkgKiBiYXNlU3BlZWQgKiBzcGVlZE11bHQgKiBkdCwgMzYsIFdPUkxEX0hFSUdIVCAtIDM2KTtcbiAgICAgIHRoaXMud2FyZGVuQW5nbGUgPSBNYXRoLmF0YW4yKG55LCBueCkgKyBNYXRoLlBJIC8gMjtcblxuICAgICAgdGhpcy53YXJkZW5XYWtlVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy53YXJkZW5XYWtlVGltZXIgPj0gMC4yMikge1xuICAgICAgICB0aGlzLndhcmRlbldha2VUaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc3Bhd25SaXBwbGUodGhpcy53YXJkZW5YLCB0aGlzLndhcmRlblksIDI0LCAweGI4ZjJmZiwgMS41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLndhcmRlblNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLndhcmRlblgsIHRoaXMud2FyZGVuWSk7XG4gICAgdGhpcy53YXJkZW5TcHJpdGUuc2V0Um90YXRpb24odGhpcy53YXJkZW5BbmdsZSk7XG5cbiAgICAvLyBBdXRvLWludGVyYWN0IHdpdGggbmVhcmJ5IGludmFzaXZlIHBhdGNoZXMsIGRlYnJpcyBqYW1zLCBhbmQgc3BlZWRpbmcgdG91cmlzdCBib2F0c1xuICAgIGNvbnN0IGNsZWFyUG93ZXIgPSAoNDIgKyB0aGlzLnVwZ3JhZGVzLmNyZXcgKiAxNSkgKiBkdDtcbiAgICBjb25zdCBhY3Rpb25LZXlIZWxkID0gdGhpcy53YXNkPy5TUEFDRS5pc0Rvd24gfHwgdGhpcy53YXNkPy5FLmlzRG93bjtcbiAgICBjb25zdCBib251c011bHQgPSBhY3Rpb25LZXlIZWxkID8gMS4zNSA6IDEuMDtcblxuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLndhcmRlblgsIHRoaXMud2FyZGVuWSwgei5kZWYueCwgei5kZWYueSk7XG4gICAgICBpZiAoZGlzdCA8IHouZGVmLnJhZGl1cyArIDQyKSB7XG4gICAgICAgIGlmICh6LmludmFzaXZlVHlwZSAmJiB6LnBvcHVsYXRpb24gPiAwKSB7XG4gICAgICAgICAgdGhpcy5yZWR1Y2VJbnZhc2l2ZVBvcHVsYXRpb24oeiwgY2xlYXJQb3dlciAqIGJvbnVzTXVsdCwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGphbSBvZiB0aGlzLmRlYnJpc0phbXMpIHtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMud2FyZGVuWCwgdGhpcy53YXJkZW5ZLCBqYW0ueCwgamFtLnkpO1xuICAgICAgaWYgKGRpc3QgPCA4NSkge1xuICAgICAgICBqYW0uaGVhbHRoIC09ICg1OCArIHRoaXMudXBncmFkZXMuY3JldyAqIDE0KSAqIGJvbnVzTXVsdCAqIGR0O1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgYm9hdCBvZiB0aGlzLmJvYXRzKSB7XG4gICAgICBpZiAoIWJvYXQuaW50ZXJjZXB0ZWQgJiYgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLndhcmRlblgsIHRoaXMud2FyZGVuWSwgYm9hdC54LCBib2F0LnkpIDwgODgpIHtcbiAgICAgICAgdGhpcy5pbnRlcmNlcHRCb2F0KGJvYXQsICdXQVJERU4gSU5URVJDRVBUIScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgd2FyZGVuIHBhdHJvbCBhdXJhIHJpbmdcbiAgICB0aGlzLndhcmRlblJpbmcuY2xlYXIoKTtcbiAgICB0aGlzLndhcmRlblJpbmcubGluZVN0eWxlKDIuNSwgaW5TZWRpbWVudCA/IDB4ZDRhMzU5IDogMHg2ZGYwYjAsIDAuNzIpO1xuICAgIHRoaXMud2FyZGVuUmluZy5zdHJva2VDaXJjbGUodGhpcy53YXJkZW5YLCB0aGlzLndhcmRlblksIDM0KTtcbiAgICBpZiAodGhpcy53YXJkZW5UYXJnZXQpIHtcbiAgICAgIHRoaXMud2FyZGVuUmluZy5saW5lU3R5bGUoMiwgMHhmNmM5NTMsIDAuNTUpO1xuICAgICAgdGhpcy53YXJkZW5SaW5nLnN0cm9rZUNpcmNsZSh0aGlzLndhcmRlblRhcmdldC54LCB0aGlzLndhcmRlblRhcmdldC55LCAxMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJmb3JtTWFudWFsQ2xlYXJQdWxzZSh6b25lOiBab25lU3RhdGUpOiB2b2lkIHtcbiAgICBpZiAoem9uZS5pbnZhc2l2ZVR5cGUgJiYgem9uZS5wb3B1bGF0aW9uID4gMCkge1xuICAgICAgY29uc3QgYnVyc3QgPSAxNCArIHRoaXMudXBncmFkZXMuY3JldyAqIDU7XG4gICAgICB0aGlzLnJlZHVjZUludmFzaXZlUG9wdWxhdGlvbih6b25lLCBidXJzdCwgdHJ1ZSk7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHpvbmUuZGVmLngsIHpvbmUuZGVmLnksIDQ4LCAweDZlZjA5YywgMi41KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVpvbmVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmbG9vZE11bHQgPSB0aGlzLmFjdGl2ZUVtZXJnZW5jeT8udHlwZSA9PT0gJ2Zsb29kJyA/IDIuMTUgOiAxLjA7XG4gICAgY29uc3QgYWxnYWxCbGluZGVkID0gdGhpcy5hY3RpdmVFbWVyZ2VuY3k/LnR5cGUgPT09ICdhbGdhbCc7XG4gICAgY29uc3QgcmVzZWFyY2hNdWx0ID0gTWF0aC5tYXgoMC40NSwgMSAtIHRoaXMudXBncmFkZXMucmVzZWFyY2ggKiAwLjE4KTtcbiAgICBjb25zdCBzaGlmdEdyb3d0aE11bHQgPSAxICsgKHRoaXMuc2hpZnQgLSAxKSAqIDAuMTQ7XG5cbiAgICBmb3IgKGNvbnN0IHogb2YgdGhpcy56b25lcy52YWx1ZXMoKSkge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy56b25lVmlzdWFscy5nZXQoei5kZWYuaWQpITtcbiAgICAgIGNvbnN0IGJsb2NrZWRCeURlYnJpcyA9IHRoaXMuZGVicmlzSmFtcy5zb21lKChqKSA9PiBqLnpvbmVJZCA9PT0gei5kZWYuaWQpO1xuXG4gICAgICAvLyAxLiBFeHBvbmVudGlhbCBKLWN1cnZlIGdyb3d0aCB3aGVuIGludmFzaXZlIGlzIHByZXNlbnRcbiAgICAgIGlmICh6LmludmFzaXZlVHlwZSAmJiB6LnBvcHVsYXRpb24gPiAwKSB7XG4gICAgICAgIGNvbnN0IHJlZnVnZVJlc2lzdCA9IHouaGFzUmVmdWdlID8gMC42MiA6IDEuMDtcbiAgICAgICAgY29uc3Qgc3BlY2llc1JhdGUgPVxuICAgICAgICAgIHouaW52YXNpdmVUeXBlID09PSAnbXVzc2VscycgPyAwLjA4OCA6IHouaW52YXNpdmVUeXBlID09PSAna3VkenUnID8gMC4wNzggOiAwLjA3MjtcblxuICAgICAgICAvLyBFeHBvbmVudGlhbCBKLWN1cnZlOiBzbWFsbCBwYXRjaGVzIGdyb3cgc2xvd2x5LCBsYXJnZSBwYXRjaGVzIHN1cmdlIGRyYW1hdGljYWxseSFcbiAgICAgICAgY29uc3QgakZhY3RvciA9IDEgKyB6LnBvcHVsYXRpb24gLyAzNjtcbiAgICAgICAgY29uc3QgZ3Jvd3RoID1cbiAgICAgICAgICBNYXRoLm1heCgxLjQsIHoucG9wdWxhdGlvbiAqIHNwZWNpZXNSYXRlICogakZhY3RvcikgKlxuICAgICAgICAgIGZsb29kTXVsdCAqXG4gICAgICAgICAgcmVzZWFyY2hNdWx0ICpcbiAgICAgICAgICByZWZ1Z2VSZXNpc3QgKlxuICAgICAgICAgIHNoaWZ0R3Jvd3RoTXVsdCAqXG4gICAgICAgICAgZHQ7XG5cbiAgICAgICAgei5wb3B1bGF0aW9uID0gTWF0aC5taW4oMTAwLCB6LnBvcHVsYXRpb24gKyBncm93dGgpO1xuXG4gICAgICAgIC8vIEludmFzaXZlIGNyb3dkcyBvdXQgbmF0aXZlIGJpb2RpdmVyc2l0eVxuICAgICAgICB6Lm5hdGl2ZUhlYWx0aCA9IE1hdGgubWF4KDAsIHoubmF0aXZlSGVhbHRoIC0gKHoucG9wdWxhdGlvbiAvIDEwMCkgKiA2LjUgKiBkdCk7XG5cbiAgICAgICAgLy8gU3ByZWFkIHRvIGFkamFjZW50IHpvbmVzIG9uY2UgcG9wdWxhdGlvbiBzdXJnZXMgcGFzdCB0aHJlc2hvbGRcbiAgICAgICAgaWYgKHoucG9wdWxhdGlvbiA+PSA2Mikge1xuICAgICAgICAgIHouc3ByZWFkQ29vbGRvd24gLT0gZHQgKiBmbG9vZE11bHQ7XG4gICAgICAgICAgaWYgKHouc3ByZWFkQ29vbGRvd24gPD0gMCkge1xuICAgICAgICAgICAgei5zcHJlYWRDb29sZG93biA9IE1hdGgubWF4KDMuNSwgNi41IC0gdGhpcy5zaGlmdCAqIDAuNSk7XG4gICAgICAgICAgICB0aGlzLnNwcmVhZEZyb21ab25lKHopO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBpbnZhc2l2ZSBzcHJpdGUgc2NhbGUgc21vb3RobHkgd2l0aCBKLWN1cnZlIHBvcHVsYXRpb25cbiAgICAgICAgaWYgKHZpcy5pbnZhc2l2ZVNwcml0ZSkge1xuICAgICAgICAgIGNvbnN0IHMgPSAwLjE2ICsgKHoucG9wdWxhdGlvbiAvIDEwMCkgKiAwLjI4O1xuICAgICAgICAgIHZpcy5pbnZhc2l2ZVNwcml0ZS5zZXRTY2FsZShzKTtcbiAgICAgICAgICBpZiAoei5pbnZhc2l2ZVR5cGUgPT09ICd0b2FkJykge1xuICAgICAgICAgICAgdmlzLmludmFzaXZlU3ByaXRlLnkgPSB6LmRlZi55ICsgTWF0aC5zaW4odGhpcy5zaW1DbG9jayAqIDcgKyB6LmRlZi54KSAqIDQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHZpcy5zdGF0dXNUZXh0LnNldFRleHQoYCR7TWF0aC5yb3VuZCh6LnBvcHVsYXRpb24pfSVgKTtcbiAgICAgICAgdmlzLnN0YXR1c1RleHQuc2V0Q29sb3Ioei5wb3B1bGF0aW9uID49IDY1ID8gJyNmZjc5YzYnIDogJyNmNmQ1NWMnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJlY292ZXIgbmF0aXZlIGhlYWx0aCBzbG93bHkgd2hlbiBjbGVhciAoZmFzdGVyIHdpdGggYSBOYXRpdmUgUmVmdWdlKVxuICAgICAgICBjb25zdCByZWdlbiA9IHouaGFzUmVmdWdlID8gNS41IDogMS42O1xuICAgICAgICB6Lm5hdGl2ZUhlYWx0aCA9IE1hdGgubWluKDEwMCwgei5uYXRpdmVIZWFsdGggKyByZWdlbiAqIGR0KTtcbiAgICAgICAgdmlzLnN0YXR1c1RleHQuc2V0VGV4dCh6LmJpcmRSdXNoVGFyZ2V0ID8gJ1BST1RFQ1QhJyA6ICcnKTtcbiAgICAgICAgaWYgKHouYmlyZFJ1c2hUYXJnZXQpIHZpcy5zdGF0dXNUZXh0LnNldENvbG9yKCcjNmVmMDljJyk7XG4gICAgICB9XG5cbiAgICAgIC8vIDIuIFBoeXNpY2FsIFJlbW92YWwgQ3JldyBhdXRvbWF0ZWQgY2xlYXJpbmcgKHdvcmtzIG9uIG93biB6b25lICsgYWRqYWNlbnQgcGF0Y2hlcylcbiAgICAgIGlmICh6Lmhhc0NyZXcpIHtcbiAgICAgICAgY29uc3QgY3Jld1Bvd2VyID0gKDE2ICsgdGhpcy51cGdyYWRlcy5jcmV3ICogNi41KSAqIGR0O1xuICAgICAgICBpZiAoei5pbnZhc2l2ZVR5cGUgJiYgei5wb3B1bGF0aW9uID4gMCkge1xuICAgICAgICAgIHRoaXMucmVkdWNlSW52YXNpdmVQb3B1bGF0aW9uKHosIGNyZXdQb3dlciwgZmFsc2UpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGZvciAoY29uc3QgbmJJZCBvZiB6LmRlZi5uZWlnaGJvcnMpIHtcbiAgICAgICAgICAgIGNvbnN0IG5iID0gdGhpcy56b25lcy5nZXQobmJJZCk7XG4gICAgICAgICAgICBpZiAobmIgJiYgbmIuaW52YXNpdmVUeXBlICYmIG5iLnBvcHVsYXRpb24gPiAwKSB7XG4gICAgICAgICAgICAgIHRoaXMucmVkdWNlSW52YXNpdmVQb3B1bGF0aW9uKG5iLCBjcmV3UG93ZXIgKiAwLjY1LCBmYWxzZSk7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyAzLiBCb2F0LUh1bGwgSW5zcGVjdGlvbiBTdGF0aW9uIChzY3J1YnMgbXVzc2VscyBhdCBkb2NrICYgaW50ZXJjZXB0cyBib2F0cyB1bmxlc3MgYmxpbmRlZCBieSBBbGdhbCBCbG9vbSBvciBibG9ja2VkIGJ5IERlYnJpcylcbiAgICAgIGlmICh6Lmhhc1N0YXRpb24gJiYgIWFsZ2FsQmxpbmRlZCAmJiAhYmxvY2tlZEJ5RGVicmlzKSB7XG4gICAgICAgIGNvbnN0IHNjYW5SYWRpdXMgPSAxNTUgKiAoMSArIHRoaXMudXBncmFkZXMuZ2F0ZXMgKiAwLjI1KTtcbiAgICAgICAgaWYgKHouaW52YXNpdmVUeXBlID09PSAnbXVzc2VscycgJiYgei5wb3B1bGF0aW9uID4gMCkge1xuICAgICAgICAgIHRoaXMucmVkdWNlSW52YXNpdmVQb3B1bGF0aW9uKHosICgyMiArIHRoaXMudXBncmFkZXMuZ2F0ZXMgKiA4KSAqIGR0LCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgZm9yIChjb25zdCBib2F0IG9mIHRoaXMuYm9hdHMpIHtcbiAgICAgICAgICBpZiAoIWJvYXQuaW50ZXJjZXB0ZWQgJiYgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih6LmRlZi54LCB6LmRlZi55LCBib2F0LngsIGJvYXQueSkgPD0gc2NhblJhZGl1cykge1xuICAgICAgICAgICAgdGhpcy5pbnRlcmNlcHRCb2F0KGJvYXQsICdIVUxMIEdBVEUgSU5TUEVDVEVEIScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyA0LiBNaWdyYXRvcnkgQmlyZCBSdXNoIHRhcmdldCB0aW1lclxuICAgICAgaWYgKHouYmlyZFJ1c2hUYXJnZXQpIHtcbiAgICAgICAgaWYgKHouaW52YXNpdmVUeXBlICYmIHoucG9wdWxhdGlvbiA+IDIwKSB7XG4gICAgICAgICAgLy8gQmVpbmcgaW52YWRlZCBkdXJpbmcgYmlyZCBydXNoIHBhdXNlcyBib251cyBwcm9ncmVzc1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHouYmlyZFJ1c2hUaW1lciAtPSBkdDtcbiAgICAgICAgICBpZiAoei5iaXJkUnVzaFRpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIHouYmlyZFJ1c2hUYXJnZXQgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMuZ3JhbnRzICs9IDgwO1xuICAgICAgICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICAgICAgICB0aGlzLmJpb2RpdmVyc2l0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5iaW9kaXZlcnNpdHkgKyA5KTtcbiAgICAgICAgICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCdyYW5nZXJfY2hlZXInKTtcbiAgICAgICAgICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCd1cGdyYWRlX2ZhbmZhcmUnLCB7IHZvbHVtZTogMC42IH0pO1xuICAgICAgICAgICAgdGhpcy5zcGF3blNwcm91dEJ1cnN0KHouZGVmLngsIHouZGVmLnkpO1xuICAgICAgICAgICAgdGhpcy5zcGF3blJpcHBsZSh6LmRlZi54LCB6LmRlZi55LCAxMzAsIDB4NmVmMDljKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoei5kZWYueCwgei5kZWYueSAtIDQwLCAnQklSRCBSVVNIIFNBVkVEISArODAgR1JBTlRTJywgJyM2ZWYwOWMnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHVjZUludmFzaXZlUG9wdWxhdGlvbih6b25lOiBab25lU3RhdGUsIGFtb3VudDogbnVtYmVyLCBieVdhcmRlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghem9uZS5pbnZhc2l2ZVR5cGUgfHwgem9uZS5wb3B1bGF0aW9uIDw9IDApIHJldHVybjtcbiAgICB6b25lLnBvcHVsYXRpb24gPSBNYXRoLm1heCgwLCB6b25lLnBvcHVsYXRpb24gLSBhbW91bnQpO1xuXG4gICAgaWYgKHpvbmUucG9wdWxhdGlvbiA8PSAwKSB7XG4gICAgICB6b25lLmludmFzaXZlVHlwZSA9IG51bGw7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLnpvbmVWaXN1YWxzLmdldCh6b25lLmRlZi5pZCkhO1xuICAgICAgdmlzLmludmFzaXZlU3ByaXRlPy5kZXN0cm95KCk7XG4gICAgICB2aXMuaW52YXNpdmVTcHJpdGUgPSB1bmRlZmluZWQ7XG5cbiAgICAgIHRoaXMucGF0Y2hlc0NsZWFyZWQgKz0gMTtcbiAgICAgIHRoaXMudG90YWxQYXRjaGVzQ2xlYXJlZFJ1biArPSAxO1xuICAgICAgY29uc3QgcmV3YXJkID0gYnlXYXJkZW4gPyAyNCA6IDE2O1xuICAgICAgdGhpcy5ncmFudHMgKz0gcmV3YXJkO1xuICAgICAgdGhpcy5zY29yZSArPSBieVdhcmRlbiA/IDQ1IDogMzA7XG4gICAgICB6b25lLm5hdGl2ZUhlYWx0aCA9IE1hdGgubWluKDEwMCwgem9uZS5uYXRpdmVIZWFsdGggKyAxOCk7XG5cbiAgICAgIC8vIFZpYnJhbnQgZ3JlZW4gc3Byb3V0IGZsYXNoICsgZ2VudGxlIGJsdWUgd2F0ZXIgcmlwcGxlICsgY2hpbWVzICYgcmFuZ2VyIGNoZWVyXG4gICAgICB0aGlzLnNwYXduU3Byb3V0QnVyc3Qoem9uZS5kZWYueCwgem9uZS5kZWYueSk7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHpvbmUuZGVmLngsIHpvbmUuZGVmLnksIDk1LCAweDQ0ZDY3YywgMy41KTtcbiAgICAgIHRoaXMuc3Bhd25SaXBwbGUoem9uZS5kZWYueCwgem9uZS5kZWYueSwgNzIsIDB4NGZjM2Y3LCAyLjUpO1xuICAgICAgd2V0bGFuZEF1ZGlvLnBsYXlTZngoJ2NsZWFyX2NoaW1lJyk7XG4gICAgICBpZiAodGhpcy5wYXRjaGVzQ2xlYXJlZCAlIDMgPT09IDApIHtcbiAgICAgICAgd2V0bGFuZEF1ZGlvLnBsYXlTZngoJ3Jhbmdlcl9jaGVlcicsIHsgdm9sdW1lOiAwLjYyIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgd2V0bGFuZEF1ZGlvLnBsYXlTZngoJ3dhdGVyX3JpcHBsZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh6b25lLmRlZi54LCB6b25lLmRlZi55IC0gMjgsIGBDTEVBUkVEISArJHtyZXdhcmR9R2AsICcjNmVmMDljJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbmZlY3Rab25lKHpvbmVJZDogc3RyaW5nLCB0eXBlOiBJbnZhc2l2ZVR5cGUsIGluaXRpYWxQb3A6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHogPSB0aGlzLnpvbmVzLmdldCh6b25lSWQpO1xuICAgIGlmICgheikgcmV0dXJuO1xuICAgIGlmICh6LmludmFzaXZlVHlwZSkge1xuICAgICAgei5wb3B1bGF0aW9uID0gTWF0aC5taW4oMTAwLCB6LnBvcHVsYXRpb24gKyBpbml0aWFsUG9wICogMC41KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgei5pbnZhc2l2ZVR5cGUgPSB0eXBlO1xuICAgIHoucG9wdWxhdGlvbiA9IE1hdGgubWluKDEwMCwgaW5pdGlhbFBvcCk7XG4gICAgY29uc3Qgc3ByaXRlS2V5ID1cbiAgICAgIHR5cGUgPT09ICdtdXNzZWxzJyA/ICdpbnZhc2l2ZV9tdXNzZWxzJyA6IHR5cGUgPT09ICdrdWR6dScgPyAnaW52YXNpdmVfa3VkenUnIDogJ2ludmFzaXZlX3RvYWQnO1xuICAgIGNvbnN0IHZpcyA9IHRoaXMuem9uZVZpc3VhbHMuZ2V0KHpvbmVJZCkhO1xuICAgIHZpcy5pbnZhc2l2ZVNwcml0ZT8uZGVzdHJveSgpO1xuICAgIHZpcy5pbnZhc2l2ZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoei5kZWYueCwgei5kZWYueSwgc3ByaXRlS2V5KVxuICAgICAgLnNldFNjYWxlKDAuMilcbiAgICAgIC5zZXREZXB0aCgxMSk7XG4gIH1cblxuICBwcml2YXRlIHNwcmVhZEZyb21ab25lKHNvdXJjZTogWm9uZVN0YXRlKTogdm9pZCB7XG4gICAgaWYgKCFzb3VyY2UuaW52YXNpdmVUeXBlKSByZXR1cm47XG4gICAgY29uc3QgY2FuZGlkYXRlcyA9IHNvdXJjZS5kZWYubmVpZ2hib3JzXG4gICAgICAubWFwKChpZCkgPT4gdGhpcy56b25lcy5nZXQoaWQpKVxuICAgICAgLmZpbHRlcigobik6IG4gaXMgWm9uZVN0YXRlID0+IEJvb2xlYW4obiAmJiAhbi5pbnZhc2l2ZVR5cGUpKTtcblxuICAgIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgLy8gRmlsdGVyIGJ5IHNwZWNpZXMgZWNvbG9naWNhbCBuaWNoZSBwcmVmZXJlbmNlIHdoZW4gcG9zc2libGVcbiAgICBsZXQgcHJlZmVycmVkID0gY2FuZGlkYXRlcztcbiAgICBpZiAoc291cmNlLmludmFzaXZlVHlwZSA9PT0gJ211c3NlbHMnKSB7XG4gICAgICBjb25zdCB3YXRlclByZWYgPSBjYW5kaWRhdGVzLmZpbHRlcigoYykgPT4gYy5kZWYudGVycmFpbiA9PT0gJ3dhdGVyJyB8fCBjLmRlZi50ZXJyYWluID09PSAnZG9jaycpO1xuICAgICAgaWYgKHdhdGVyUHJlZi5sZW5ndGggPiAwKSBwcmVmZXJyZWQgPSB3YXRlclByZWY7XG4gICAgfSBlbHNlIGlmIChzb3VyY2UuaW52YXNpdmVUeXBlID09PSAna3VkenUnKSB7XG4gICAgICBjb25zdCBsYW5kUHJlZiA9IGNhbmRpZGF0ZXMuZmlsdGVyKChjKSA9PiBjLmRlZi50ZXJyYWluID09PSAnbWFyc2gnIHx8IGMuZGVmLnRlcnJhaW4gPT09ICdzaG9yZScpO1xuICAgICAgaWYgKGxhbmRQcmVmLmxlbmd0aCA+IDApIHByZWZlcnJlZCA9IGxhbmRQcmVmO1xuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldCA9IHByZWZlcnJlZFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwcmVmZXJyZWQubGVuZ3RoKV07XG4gICAgaWYgKHNvdXJjZS5pbnZhc2l2ZVR5cGUgPT09ICd0b2FkJykge1xuICAgICAgLy8gTGF1bmNoIGEgdmlzaWJsZSBob3BwaW5nIGNhbmUgdG9hZCB0b3dhcmQgdGhlIHRhcmdldCB6b25lIVxuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2Uoc291cmNlLmRlZi54LCBzb3VyY2UuZGVmLnksICdpbnZhc2l2ZV90b2FkJykuc2V0U2NhbGUoMC4yMikuc2V0RGVwdGgoMTcpO1xuICAgICAgdGhpcy5ob3BwaW5nVG9hZHMucHVzaCh7XG4gICAgICAgIHg6IHNvdXJjZS5kZWYueCxcbiAgICAgICAgeTogc291cmNlLmRlZi55LFxuICAgICAgICBzdGFydFg6IHNvdXJjZS5kZWYueCxcbiAgICAgICAgc3RhcnRZOiBzb3VyY2UuZGVmLnksXG4gICAgICAgIHRhcmdldFg6IHRhcmdldC5kZWYueCxcbiAgICAgICAgdGFyZ2V0WTogdGFyZ2V0LmRlZi55LFxuICAgICAgICB0YXJnZXRab25lSWQ6IHRhcmdldC5kZWYuaWQsXG4gICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICBzcHJpdGUsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5pbmZlY3Rab25lKHRhcmdldC5kZWYuaWQsIHNvdXJjZS5pbnZhc2l2ZVR5cGUsIDIyKTtcbiAgICAgIHRoaXMuc3Bhd25SaXBwbGUodGFyZ2V0LmRlZi54LCB0YXJnZXQuZGVmLnksIDY4LCAweGI4NTVlOCwgMi41KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUmFuZG9tSW52YXNpdmUoKTogdm9pZCB7XG4gICAgY29uc3QgY2xlYXJab25lcyA9IEFycmF5LmZyb20odGhpcy56b25lcy52YWx1ZXMoKSkuZmlsdGVyKCh6KSA9PiAhei5pbnZhc2l2ZVR5cGUpO1xuICAgIGlmIChjbGVhclpvbmVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgLy8gQmlhcyBzcGF3bnMgdG93YXJkIGRvY2tzL3dhdGVyd2F5cy9zaG9yZWxpbmVzIGZpcnN0XG4gICAgY29uc3QgYm9yZGVyWm9uZXMgPSBjbGVhclpvbmVzLmZpbHRlcigoeikgPT4gei5kZWYudGVycmFpbiAhPT0gJ21hcnNoJyk7XG4gICAgY29uc3QgcG9vbCA9IGJvcmRlclpvbmVzLmxlbmd0aCA+IDAgPyBib3JkZXJab25lcyA6IGNsZWFyWm9uZXM7XG4gICAgY29uc3QgcGljayA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcblxuICAgIGxldCBzcGVjaWVzOiBJbnZhc2l2ZVR5cGUgPSAna3VkenUnO1xuICAgIGlmIChwaWNrLmRlZi50ZXJyYWluID09PSAnZG9jaycgfHwgcGljay5kZWYudGVycmFpbiA9PT0gJ3dhdGVyJykge1xuICAgICAgc3BlY2llcyA9ICdtdXNzZWxzJztcbiAgICB9IGVsc2UgaWYgKHBpY2suZGVmLnRlcnJhaW4gPT09ICdzaG9yZScpIHtcbiAgICAgIHNwZWNpZXMgPSBNYXRoLnJhbmRvbSgpIDwgMC41NSA/ICd0b2FkJyA6ICdrdWR6dSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNwZWNpZXMgPSBNYXRoLnJhbmRvbSgpIDwgMC43ID8gJ2t1ZHp1JyA6ICd0b2FkJztcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgaW5zcGVjdGlvbiBzdGF0aW9ucyBhdCBkb2NrcyBibG9jayByYW5kb20gbXVzc2VsIGNvbG9uaXphdGlvblxuICAgIGlmIChcbiAgICAgIHNwZWNpZXMgPT09ICdtdXNzZWxzJyAmJlxuICAgICAgcGljay5oYXNTdGF0aW9uICYmXG4gICAgICB0aGlzLmFjdGl2ZUVtZXJnZW5jeT8udHlwZSAhPT0gJ2FsZ2FsJyAmJlxuICAgICAgIXRoaXMuZGVicmlzSmFtcy5zb21lKChqKSA9PiBqLnpvbmVJZCA9PT0gcGljay5kZWYuaWQpXG4gICAgKSB7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHBpY2suZGVmLngsIHBpY2suZGVmLnksIDcwLCAweDM0YzNjOSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHBpY2suZGVmLngsIHBpY2suZGVmLnkgLSAyNCwgJ01VU1NFTFMgQkxPQ0tFRCEnLCAnIzZkZjBmZicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuaW5mZWN0Wm9uZShwaWNrLmRlZi5pZCwgc3BlY2llcywgMjQgKyB0aGlzLnNoaWZ0ICogMik7XG4gICAgdGhpcy5zcGF3blJpcHBsZShwaWNrLmRlZi54LCBwaWNrLmRlZi55LCA2MiwgMHhiODU1ZTgsIDIuNSk7XG4gIH1cblxuICAvLyAtLS0tIEVudmlyb25tZW50YWwgRW1lcmdlbmNpZXMgLS0tLVxuXG4gIHByaXZhdGUgdXBkYXRlRW1lcmdlbmNpZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUVtZXJnZW5jeSkge1xuICAgICAgdGhpcy5hY3RpdmVFbWVyZ2VuY3kucmVtYWluaW5nIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRW1lcmdlbmN5LnJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZUVtZXJnZW5jeS50eXBlID09PSAnYmlyZHMnKSB7XG4gICAgICAgICAgZm9yIChjb25zdCBiaXJkIG9mIHRoaXMubWlncmF0b3J5QmlyZHMpIGJpcmQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLm1pZ3JhdG9yeUJpcmRzID0gW107XG4gICAgICAgICAgZm9yIChjb25zdCB6IG9mIHRoaXMuem9uZXMudmFsdWVzKCkpIHtcbiAgICAgICAgICAgIHouYmlyZFJ1c2hUYXJnZXQgPSBmYWxzZTtcbiAgICAgICAgICAgIHouYmlyZFJ1c2hUaW1lciA9IDA7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuYWN0aXZlRW1lcmdlbmN5ID0gbnVsbDtcbiAgICAgICAgdGhpcy5uZXh0RW1lcmdlbmN5SW4gPSAxNztcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5lbWVyZ2VuY3lDb3VudFRoaXNTaGlmdCA+PSAyKSByZXR1cm47XG4gICAgdGhpcy5uZXh0RW1lcmdlbmN5SW4gLT0gZHQ7XG4gICAgaWYgKHRoaXMubmV4dEVtZXJnZW5jeUluIDw9IDAgJiYgdGhpcy5zaGlmdFRpbWVMZWZ0ID4gMTIpIHtcbiAgICAgIHRoaXMudHJpZ2dlclJhbmRvbUVtZXJnZW5jeSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclJhbmRvbUVtZXJnZW5jeSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtZXJnZW5jeUNvdW50VGhpc1NoaWZ0ICs9IDE7XG4gICAgY29uc3QgdHlwZXM6IEVtZXJnZW5jeVR5cGVbXSA9IFsnZmxvb2QnLCAnYWxnYWwnLCAnYmlyZHMnXTtcbiAgICBjb25zdCBwaWNrID0gdHlwZXNbKHRoaXMuc2hpZnQgKyB0aGlzLmVtZXJnZW5jeUNvdW50VGhpc1NoaWZ0IC0gMSkgJSB0eXBlcy5sZW5ndGhdO1xuXG4gICAgd2V0bGFuZEF1ZGlvLnBsYXlTZngoJ2VtZXJnZW5jeV9hbGVydCcpO1xuXG4gICAgaWYgKHBpY2sgPT09ICdmbG9vZCcpIHtcbiAgICAgIHRoaXMuYWN0aXZlRW1lcmdlbmN5ID0ge1xuICAgICAgICB0eXBlOiAnZmxvb2QnLFxuICAgICAgICB0aXRsZTogJ1NVRERFTiBTUFJJTkcgRkxPT0QhJyxcbiAgICAgICAgZGVzYzogJ0hpZ2ggd2F0ZXIgc3VyZ2VzISBBbGwgaW52YXNpdmUgc3BlY2llcyBzcHJlYWQgMlx1MDBENyBmYXN0ZXIgYWNyb3NzIHdhdGVyd2F5cy4nLFxuICAgICAgICByZW1haW5pbmc6IDExLFxuICAgICAgICBkdXJhdGlvbjogMTEsXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAocGljayA9PT0gJ2FsZ2FsJykge1xuICAgICAgdGhpcy5hY3RpdmVFbWVyZ2VuY3kgPSB7XG4gICAgICAgIHR5cGU6ICdhbGdhbCcsXG4gICAgICAgIHRpdGxlOiAnQUxHQUwgQkxPT00gQ1JJU0lTIScsXG4gICAgICAgIGRlc2M6ICdEZW5zZSBhbGdhZSBibGluZHMgQm9hdC1IdWxsIEluc3BlY3Rpb24gU3RhdGlvbnMgXHUyMDE0IG1hbnVhbCBwYXRyb2wgcmVxdWlyZWQhJyxcbiAgICAgICAgcmVtYWluaW5nOiAxMCxcbiAgICAgICAgZHVyYXRpb246IDEwLFxuICAgICAgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RpdmVFbWVyZ2VuY3kgPSB7XG4gICAgICAgIHR5cGU6ICdiaXJkcycsXG4gICAgICAgIHRpdGxlOiAnTUlHUkFUT1JZIEJJUkQgUlVTSCEnLFxuICAgICAgICBkZXNjOiAnS2VlcCBoaWdobGlnaHRlZCBOYXRpdmUgUmVmdWdlcyBjbGVhciBvZiBpbnZhc2l2ZXMgZm9yICs4MCBHcmFudHMgJiArQmlvIScsXG4gICAgICAgIHJlbWFpbmluZzogMTIsXG4gICAgICAgIGR1cmF0aW9uOiAxMixcbiAgICAgIH07XG4gICAgICAvLyBQaWNrIDFcdTIwMTMyIG1hcnNoIHJlZnVnZSB6b25lcyBmb3IgYmlyZHMgdG8gZmxvY2sgdG93YXJkXG4gICAgICBjb25zdCByZWZ1Z2VzID0gQXJyYXkuZnJvbSh0aGlzLnpvbmVzLnZhbHVlcygpKS5maWx0ZXIoKHopID0+IHouZGVmLnRlcnJhaW4gPT09ICdtYXJzaCcpO1xuICAgICAgY29uc3QgdGFyZ2V0ID0gcmVmdWdlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiByZWZ1Z2VzLmxlbmd0aCldO1xuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICB0YXJnZXQuYmlyZFJ1c2hUYXJnZXQgPSB0cnVlO1xuICAgICAgICB0YXJnZXQuYmlyZFJ1c2hUaW1lciA9IDguNTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBhbmdsZSA9IChpICogTWF0aC5QSSAqIDIpIC8gMztcbiAgICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLmltYWdlKHRhcmdldC5kZWYueCArIE1hdGguY29zKGFuZ2xlKSAqIDc1LCB0YXJnZXQuZGVmLnkgKyBNYXRoLnNpbihhbmdsZSkgKiA3NSwgJ21pZ3JhdG9yeV9iaXJkJylcbiAgICAgICAgICAgIC5zZXRTY2FsZSgwLjI0KVxuICAgICAgICAgICAgLnNldERlcHRoKDIyKTtcbiAgICAgICAgICB0aGlzLm1pZ3JhdG9yeUJpcmRzLnB1c2goe1xuICAgICAgICAgICAgeDogc3ByaXRlLngsXG4gICAgICAgICAgICB5OiBzcHJpdGUueSxcbiAgICAgICAgICAgIGFuZ2xlLFxuICAgICAgICAgICAgb3JiaXRSYWRpdXM6IDY4ICsgaSAqIDEyLFxuICAgICAgICAgICAgdGFyZ2V0WDogdGFyZ2V0LmRlZi54LFxuICAgICAgICAgICAgdGFyZ2V0WTogdGFyZ2V0LmRlZi55LFxuICAgICAgICAgICAgc3ByaXRlLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgLy8gLS0tLSBQYXRyb2wgSGF6YXJkcyAtLS0tXG5cbiAgcHJpdmF0ZSB1cGRhdGVCb2F0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5uZXh0Qm9hdEluIC09IGR0O1xuICAgIGlmICh0aGlzLm5leHRCb2F0SW4gPD0gMCAmJiB0aGlzLmJvYXRzLmxlbmd0aCA8IDMpIHtcbiAgICAgIGNvbnN0IGxhbmVJZHggPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBCT0FUX0xBTkVTLmxlbmd0aCk7XG4gICAgICBjb25zdCBsYW5lID0gQk9BVF9MQU5FU1tsYW5lSWR4XTtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gbGFuZS53YXlwb2ludHNbMF07XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShzdGFydC54LCBzdGFydC55LCAndG91cmlzdF9ib2F0Jykuc2V0U2NhbGUoMC4yNikuc2V0RGVwdGgoMTYpO1xuICAgICAgdGhpcy5ib2F0cy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIGxhbmVJZHgsXG4gICAgICAgIHdheXBvaW50SWR4OiAxLFxuICAgICAgICB4OiBzdGFydC54LFxuICAgICAgICB5OiBzdGFydC55LFxuICAgICAgICBzcGVlZDogOTYgKyB0aGlzLnNoaWZ0ICogOSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB3YWtlVGltZXI6IDAsXG4gICAgICAgIGludGVyY2VwdGVkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5uZXh0Qm9hdEluID0gTWF0aC5tYXgoNS41LCAxMC41IC0gdGhpcy5zaGlmdCAqIDAuOSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYm9hdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGJvYXQgPSB0aGlzLmJvYXRzW2ldO1xuICAgICAgaWYgKGJvYXQuaW50ZXJjZXB0ZWQpIHtcbiAgICAgICAgYm9hdC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmJvYXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxhbmUgPSBCT0FUX0xBTkVTW2JvYXQubGFuZUlkeF07XG4gICAgICBjb25zdCB3cCA9IGxhbmUud2F5cG9pbnRzW2JvYXQud2F5cG9pbnRJZHhdO1xuICAgICAgY29uc3QgZHggPSB3cC54IC0gYm9hdC54O1xuICAgICAgY29uc3QgZHkgPSB3cC55IC0gYm9hdC55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcblxuICAgICAgaWYgKGRpc3QgPCAxMikge1xuICAgICAgICBib2F0LndheXBvaW50SWR4ICs9IDE7XG4gICAgICAgIGlmIChib2F0LndheXBvaW50SWR4ID49IGxhbmUud2F5cG9pbnRzLmxlbmd0aCkge1xuICAgICAgICAgIC8vIEJvYXQgc2xpcHBlZCBwYXN0IHVuaW5zcGVjdGVkIC0+IGR1bXBzIFplYnJhIE11c3NlbHMhXG4gICAgICAgICAgdGhpcy5pbmZlY3Rab25lKGxhbmUudGFyZ2V0V2F0ZXJab25lSWQsICdtdXNzZWxzJywgMzYpO1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoYm9hdC54LCBib2F0LnkgLSAyNCwgJ01VU1NFTFMgRFVNUEVEIScsICcjZTY4YWZmJyk7XG4gICAgICAgICAgYm9hdC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuYm9hdHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBib2F0LnggKz0gKGR4IC8gZGlzdCkgKiBib2F0LnNwZWVkICogZHQ7XG4gICAgICAgIGJvYXQueSArPSAoZHkgLyBkaXN0KSAqIGJvYXQuc3BlZWQgKiBkdDtcbiAgICAgICAgYm9hdC5zcHJpdGUuc2V0UG9zaXRpb24oYm9hdC54LCBib2F0LnkpO1xuICAgICAgICBib2F0LnNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLmF0YW4yKGR5LCBkeCkgKyBNYXRoLlBJIC8gMik7XG5cbiAgICAgICAgYm9hdC53YWtlVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmIChib2F0Lndha2VUaW1lciA+PSAwLjI1KSB7XG4gICAgICAgICAgYm9hdC53YWtlVGltZXIgPSAwO1xuICAgICAgICAgIHRoaXMuc3Bhd25SaXBwbGUoYm9hdC54LCBib2F0LnksIDI2LCAweGZmZmZmZiwgMS41KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW50ZXJjZXB0Qm9hdChib2F0OiBUb3VyaXN0Qm9hdCwgbGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmIChib2F0LmludGVyY2VwdGVkKSByZXR1cm47XG4gICAgYm9hdC5pbnRlcmNlcHRlZCA9IHRydWU7XG4gICAgdGhpcy5ncmFudHMgKz0gMjU7XG4gICAgdGhpcy5zY29yZSArPSA1NTtcbiAgICB3ZXRsYW5kQXVkaW8ucGxheVNmeCgnYm9hdF93aGlzdGxlJyk7XG4gICAgdGhpcy5zcGF3blJpcHBsZShib2F0LngsIGJvYXQueSwgNzUsIDB4MzRjM2M5LCAzKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGJvYXQueCwgYm9hdC55IC0gMjQsIGAke2xhYmVsfSArMjVHYCwgJyM2ZGYwZmYnKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGVicmlzSmFtcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5uZXh0RGVicmlzSW4gLT0gZHQ7XG4gICAgaWYgKHRoaXMubmV4dERlYnJpc0luIDw9IDAgJiYgdGhpcy5kZWJyaXNKYW1zLmxlbmd0aCA8IDIpIHtcbiAgICAgIGNvbnN0IHdhdGVyWm9uZXMgPSBBcnJheS5mcm9tKHRoaXMuem9uZXMudmFsdWVzKCkpLmZpbHRlcihcbiAgICAgICAgKHopID0+ICh6LmRlZi50ZXJyYWluID09PSAnd2F0ZXInIHx8IHouZGVmLnRlcnJhaW4gPT09ICdkb2NrJykgJiYgIXRoaXMuZGVicmlzSmFtcy5zb21lKChqKSA9PiBqLnpvbmVJZCA9PT0gei5kZWYuaWQpXG4gICAgICApO1xuICAgICAgaWYgKHdhdGVyWm9uZXMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCB6ID0gd2F0ZXJab25lc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB3YXRlclpvbmVzLmxlbmd0aCldO1xuICAgICAgICBjb25zdCB4ID0gei5kZWYueCArIChNYXRoLnJhbmRvbSgpICogMjQgLSAxMik7XG4gICAgICAgIGNvbnN0IHkgPSB6LmRlZi55ICsgKE1hdGgucmFuZG9tKCkgKiAyNCAtIDEyKTtcbiAgICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgJ2RlYnJpc19qYW0nKS5zZXRTY2FsZSgwLjI4KS5zZXREZXB0aCgxMyk7XG4gICAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEzKTtcbiAgICAgICAgdGhpcy5kZWJyaXNKYW1zLnB1c2goe1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgICAgIHpvbmVJZDogei5kZWYuaWQsXG4gICAgICAgICAgeCxcbiAgICAgICAgICB5LFxuICAgICAgICAgIGhlYWx0aDogMTAwLFxuICAgICAgICAgIHNwcml0ZSxcbiAgICAgICAgICByaW5nLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh4LCB5IC0gMjgsICdERUJSSVMgSkFNIScsICcjZmZkMTY2Jyk7XG4gICAgICB9XG4gICAgICB0aGlzLm5leHREZWJyaXNJbiA9IE1hdGgubWF4KDEzLCAyMSAtIHRoaXMuc2hpZnQgKiAxLjQpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmRlYnJpc0phbXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGphbSA9IHRoaXMuZGVicmlzSmFtc1tpXTtcbiAgICAgIGphbS5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5zaW1DbG9jayAqIDIgKyBqYW0uaWQpICogMC4wOCk7XG4gICAgICBqYW0ucmluZy5jbGVhcigpO1xuICAgICAgaWYgKGphbS5oZWFsdGggPCAxMDApIHtcbiAgICAgICAgamFtLnJpbmcubGluZVN0eWxlKDQsIDB4ZjZjOTUzLCAwLjkpO1xuICAgICAgICBqYW0ucmluZy5iZWdpblBhdGgoKTtcbiAgICAgICAgamFtLnJpbmcuYXJjKGphbS54LCBqYW0ueSwgMzgsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgKGphbS5oZWFsdGggLyAxMDApICogTWF0aC5QSSAqIDIpO1xuICAgICAgICBqYW0ucmluZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChqYW0uaGVhbHRoIDw9IDApIHtcbiAgICAgICAgdGhpcy5ncmFudHMgKz0gMjA7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNDA7XG4gICAgICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCdkZWJyaXNfY2xlYXInKTtcbiAgICAgICAgdGhpcy5zcGF3blJpcHBsZShqYW0ueCwgamFtLnksIDgwLCAweDRmYzNmNywgMyk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoamFtLngsIGphbS55IC0gMjQsICdERUJSSVMgQ0xFQVJFRCEgKzIwRycsICcjOGVmNWE4Jyk7XG4gICAgICAgIGphbS5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICBqYW0ucmluZy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZGVicmlzSmFtcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTZWRpbWVudFBsdW1lcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5uZXh0U2VkaW1lbnRJbiAtPSBkdDtcbiAgICBpZiAodGhpcy5uZXh0U2VkaW1lbnRJbiA8PSAwICYmIHRoaXMuc2VkaW1lbnRQbHVtZXMubGVuZ3RoIDwgMikge1xuICAgICAgY29uc3Qgc3RhcnRZID0gMTYwICsgTWF0aC5yYW5kb20oKSAqIDU0MDtcbiAgICAgIGNvbnN0IGdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgICAgdGhpcy5zZWRpbWVudFBsdW1lcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICAgIHg6IDE2MCxcbiAgICAgICAgeTogc3RhcnRZLFxuICAgICAgICB2eDogMjYgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHZ5OiBNYXRoLnJhbmRvbSgpICogMTQgLSA3LFxuICAgICAgICByYWRpdXM6IDc4LFxuICAgICAgICByZW1haW5pbmc6IDE1LFxuICAgICAgICBnZngsXG4gICAgICB9KTtcbiAgICAgIHRoaXMubmV4dFNlZGltZW50SW4gPSBNYXRoLm1heCgxNCwgMjIgLSB0aGlzLnNoaWZ0ICogMS4yKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zZWRpbWVudFBsdW1lcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc2VkaW1lbnRQbHVtZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ID0gUGhhc2VyLk1hdGguQ2xhbXAocC55ICsgcC52eSAqIGR0LCA5MCwgV09STERfSEVJR0hUIC0gOTApO1xuICAgICAgcC5yZW1haW5pbmcgLT0gZHQ7XG5cbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMC40NiwgcC5yZW1haW5pbmcgKiAwLjE0KTtcbiAgICAgIHAuZ2Z4LmNsZWFyKCk7XG4gICAgICBwLmdmeC5maWxsU3R5bGUoMHg3YzViMzIsIGFscGhhKTtcbiAgICAgIHAuZ2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAucmFkaXVzKTtcbiAgICAgIHAuZ2Z4LmZpbGxTdHlsZSgweDliNzU0MCwgYWxwaGEgKiAwLjc1KTtcbiAgICAgIHAuZ2Z4LmZpbGxDaXJjbGUocC54ICsgMTgsIHAueSAtIDEwLCBwLnJhZGl1cyAqIDAuNjUpO1xuXG4gICAgICBpZiAocC5yZW1haW5pbmcgPD0gMCB8fCBwLnggPiBXT1JMRF9XSURUSCArIDgwKSB7XG4gICAgICAgIHAuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zZWRpbWVudFBsdW1lcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3BwaW5nVG9hZHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmhvcHBpbmdUb2Fkcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdCA9IHRoaXMuaG9wcGluZ1RvYWRzW2ldO1xuICAgICAgdC5wcm9ncmVzcyArPSBkdCAqIDAuNjU7XG4gICAgICBpZiAodC5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuaW5mZWN0Wm9uZSh0LnRhcmdldFpvbmVJZCwgJ3RvYWQnLCAyNCk7XG4gICAgICAgIHRoaXMuc3Bhd25SaXBwbGUodC50YXJnZXRYLCB0LnRhcmdldFksIDU1LCAweGI4NTVlOCwgMik7XG4gICAgICAgIHQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5ob3BwaW5nVG9hZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHQueCA9IFBoYXNlci5NYXRoLkxpbmVhcih0LnN0YXJ0WCwgdC50YXJnZXRYLCB0LnByb2dyZXNzKTtcbiAgICAgIHQueSA9IFBoYXNlci5NYXRoLkxpbmVhcih0LnN0YXJ0WSwgdC50YXJnZXRZLCB0LnByb2dyZXNzKTtcbiAgICAgIGNvbnN0IGhvcEFyYyA9IE1hdGguYWJzKE1hdGguc2luKHQucHJvZ3Jlc3MgKiBNYXRoLlBJICogMykpICogMTg7XG4gICAgICB0LnNwcml0ZS5zZXRQb3NpdGlvbih0LngsIHQueSAtIGhvcEFyYyk7XG4gICAgICB0LnNwcml0ZS5zZXRTY2FsZSgwLjIgKyBob3BBcmMgKiAwLjAwNCk7XG4gICAgICB0LnNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLmF0YW4yKHQudGFyZ2V0WSAtIHQuc3RhcnRZLCB0LnRhcmdldFggLSB0LnN0YXJ0WCkgKyBNYXRoLlBJIC8gMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNaWdyYXRvcnlCaXJkcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiaXJkIG9mIHRoaXMubWlncmF0b3J5QmlyZHMpIHtcbiAgICAgIGJpcmQuYW5nbGUgKz0gZHQgKiAxLjQ7XG4gICAgICBjb25zdCBueCA9IGJpcmQudGFyZ2V0WCArIE1hdGguY29zKGJpcmQuYW5nbGUpICogYmlyZC5vcmJpdFJhZGl1cztcbiAgICAgIGNvbnN0IG55ID0gYmlyZC50YXJnZXRZICsgTWF0aC5zaW4oYmlyZC5hbmdsZSkgKiBiaXJkLm9yYml0UmFkaXVzO1xuICAgICAgYmlyZC5zcHJpdGUuc2V0UG9zaXRpb24obngsIG55KTtcbiAgICAgIGJpcmQuc3ByaXRlLnNldFJvdGF0aW9uKGJpcmQuYW5nbGUgKyBNYXRoLlBJKTtcbiAgICAgIGJpcmQuc3ByaXRlLnNldFNjYWxlKDAuMjQgKyBNYXRoLnNpbih0aGlzLnNpbUNsb2NrICogNiArIGJpcmQuYW5nbGUpICogMC4wMjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQmlvZGl2ZXJzaXR5KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgdG90YWxOYXRpdmUgPSAwO1xuICAgIGxldCB0b3RhbEludmFzaXZlID0gMDtcbiAgICBsZXQgcmVmdWdlQ291bnQgPSAwO1xuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzLnZhbHVlcygpKSB7XG4gICAgICB0b3RhbE5hdGl2ZSArPSB6Lm5hdGl2ZUhlYWx0aDtcbiAgICAgIHRvdGFsSW52YXNpdmUgKz0gei5wb3B1bGF0aW9uO1xuICAgICAgaWYgKHouaGFzUmVmdWdlICYmIHoucG9wdWxhdGlvbiA8IDI1KSByZWZ1Z2VDb3VudCArPSAxO1xuICAgIH1cbiAgICBjb25zdCBuID0gdGhpcy56b25lcy5zaXplO1xuICAgIGNvbnN0IGF2Z05hdGl2ZSA9IHRvdGFsTmF0aXZlIC8gbjtcbiAgICBjb25zdCBhdmdJbnZhc2l2ZSA9IHRvdGFsSW52YXNpdmUgLyBuO1xuICAgIGNvbnN0IHRhcmdldEJpbyA9IFBoYXNlci5NYXRoLkNsYW1wKGF2Z05hdGl2ZSAtIGF2Z0ludmFzaXZlICogMC44NSArIHJlZnVnZUNvdW50ICogMi4yLCAwLCAxMDApO1xuICAgIHRoaXMuYmlvZGl2ZXJzaXR5ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuYmlvZGl2ZXJzaXR5LCB0YXJnZXRCaW8sIE1hdGgubWluKDEsIGR0ICogMS40KSk7XG4gIH1cblxuICAvLyAtLS0tIFZpc3VhbCBPdmVybGF5cyAmIEZYIC0tLS1cblxuICBwcml2YXRlIHJlbmRlcldvcmxkT3ZlcmxheXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMub3ZlcmxheUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBhbGdhbEJsaW5kZWQgPSB0aGlzLmFjdGl2ZUVtZXJnZW5jeT8udHlwZSA9PT0gJ2FsZ2FsJztcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltQ2xvY2sgKiA1KTtcblxuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLnpvbmVWaXN1YWxzLmdldCh6LmRlZi5pZCkhO1xuICAgICAgdmlzLmJhc2VHbG93LmNsZWFyKCk7XG5cbiAgICAgIC8vIFZpYnJhbnQgZ3JlZW4gbmF0aXZlIHJlZnVnZSBhdXJhXG4gICAgICBpZiAoei5oYXNSZWZ1Z2UgJiYgKCF6LmludmFzaXZlVHlwZSB8fCB6LnBvcHVsYXRpb24gPCAzNSkpIHtcbiAgICAgICAgdmlzLmJhc2VHbG93LmZpbGxTdHlsZSgweDQ0ZDY3YywgMC4yMiArIHB1bHNlICogMC4wOCk7XG4gICAgICAgIHZpcy5iYXNlR2xvdy5maWxsQ2lyY2xlKHouZGVmLngsIHouZGVmLnksIHouZGVmLnJhZGl1cyAqIDAuOTYpO1xuICAgICAgICB2aXMuYmFzZUdsb3cubGluZVN0eWxlKDIuNSwgMHg2ZWYwOWMsIDAuNzIpO1xuICAgICAgICB2aXMuYmFzZUdsb3cuc3Ryb2tlQ2lyY2xlKHouZGVmLngsIHouZGVmLnksIHouZGVmLnJhZGl1cyAqIDAuOTYpO1xuICAgICAgfVxuXG4gICAgICAvLyBTcHJlYWRpbmcgcHVycGxlIGludmFzaXZlIEotY3VydmUgb3ZlcmxheVxuICAgICAgaWYgKHouaW52YXNpdmVUeXBlICYmIHoucG9wdWxhdGlvbiA+IDApIHtcbiAgICAgICAgY29uc3QgciA9IHouZGVmLnJhZGl1cyAqICgwLjQ1ICsgKHoucG9wdWxhdGlvbiAvIDEwMCkgKiAwLjg4KTtcbiAgICAgICAgdmlzLmJhc2VHbG93LmZpbGxTdHlsZSgweDliMmRlMCwgMC4yNCArICh6LnBvcHVsYXRpb24gLyAxMDApICogMC4zNCk7XG4gICAgICAgIHZpcy5iYXNlR2xvdy5maWxsQ2lyY2xlKHouZGVmLngsIHouZGVmLnksIHIpO1xuICAgICAgICB2aXMuYmFzZUdsb3cubGluZVN0eWxlKDMsIDB4ZDg3NWZmLCAwLjg1KTtcbiAgICAgICAgdmlzLmJhc2VHbG93LnN0cm9rZUNpcmNsZSh6LmRlZi54LCB6LmRlZi55LCByKTtcbiAgICAgIH1cblxuICAgICAgLy8gSW5zcGVjdGlvbiBzdGF0aW9uIHJhZGFyIHJhZGl1c1xuICAgICAgaWYgKHouaGFzU3RhdGlvbikge1xuICAgICAgICBjb25zdCBzY2FuUmFkaXVzID0gMTU1ICogKDEgKyB0aGlzLnVwZ3JhZGVzLmdhdGVzICogMC4yNSk7XG4gICAgICAgIGlmIChhbGdhbEJsaW5kZWQpIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDk4Y2MzYiwgMC4yMik7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKHouZGVmLngsIHouZGVmLnksIDU4KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4YzdmMjVhLCAwLjc1KTtcbiAgICAgICAgICBnLnN0cm9rZUNpcmNsZSh6LmRlZi54LCB6LmRlZi55LCA1OCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMiwgMHg0ZGU2ZWUsIDAuMzYpO1xuICAgICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHouZGVmLngsIHouZGVmLnksIHNjYW5SYWRpdXMpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIE1pZ3JhdG9yeSBiaXJkIHJ1c2ggdGFyZ2V0IGhpZ2hsaWdodFxuICAgICAgaWYgKHouYmlyZFJ1c2hUYXJnZXQpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoNCwgMHg2ZWYwOWMsIDAuNTUgKyBwdWxzZSAqIDAuNDUpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZSh6LmRlZi54LCB6LmRlZi55LCB6LmRlZi5yYWRpdXMgKyAxNCArIHB1bHNlICogNik7XG4gICAgICB9XG5cbiAgICAgIC8vIFRvb2wgcGxhY2VtZW50IGd1aWRlIGhpZ2hsaWdodHNcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuYWN0aXZlVG9vbCAhPT0gJ3BhdHJvbCcpIHtcbiAgICAgICAgY29uc3QgdmFsaWQgPVxuICAgICAgICAgICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdzdGF0aW9uJyAmJiB6LmRlZi50ZXJyYWluID09PSAnZG9jaycgJiYgIXouaGFzU3RhdGlvbikgfHxcbiAgICAgICAgICAodGhpcy5hY3RpdmVUb29sID09PSAnY3JldycgJiYgIXouaGFzQ3JldykgfHxcbiAgICAgICAgICAodGhpcy5hY3RpdmVUb29sID09PSAncmVmdWdlJyAmJlxuICAgICAgICAgICAgKHouZGVmLnRlcnJhaW4gPT09ICdtYXJzaCcgfHwgei5kZWYudGVycmFpbiA9PT0gJ3Nob3JlJykgJiZcbiAgICAgICAgICAgIHoucG9wdWxhdGlvbiA8PSAxNSAmJlxuICAgICAgICAgICAgKCF6Lmhhc1JlZnVnZSB8fCB6Lm5hdGl2ZUhlYWx0aCA8IDk4KSk7XG5cbiAgICAgICAgaWYgKHZhbGlkKSB7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMy41LCAweGY2Yzk1MywgMC41NSArIHB1bHNlICogMC40NSk7XG4gICAgICAgICAgZy5zdHJva2VDaXJjbGUoei5kZWYueCwgei5kZWYueSwgei5kZWYucmFkaXVzICsgNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVtZXJnZW5jeUZYKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5lbWVyZ2VuY3lHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmICghdGhpcy5hY3RpdmVFbWVyZ2VuY3kpIHJldHVybjtcblxuICAgIGlmICh0aGlzLmFjdGl2ZUVtZXJnZW5jeS50eXBlID09PSAnZmxvb2QnKSB7XG4gICAgICB0aGlzLnJhaW5PZmZzZXQgPSAodGhpcy5yYWluT2Zmc2V0ICsgZHQgKiAzNjApICUgMTQwO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHg4YmUyZmYsIDAuMzUpO1xuICAgICAgZm9yIChsZXQgeCA9IC0xNDA7IHggPCBXT1JMRF9XSURUSCArIDE0MDsgeCArPSA5NSkge1xuICAgICAgICBmb3IgKGxldCB5ID0gLTE0MDsgeSA8IFdPUkxEX0hFSUdIVCArIDE0MDsgeSArPSAxMTApIHtcbiAgICAgICAgICBjb25zdCByeCA9IHggKyB0aGlzLnJhaW5PZmZzZXQ7XG4gICAgICAgICAgY29uc3QgcnkgPSB5ICsgdGhpcy5yYWluT2Zmc2V0ICogMC41NTtcbiAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGcubW92ZVRvKHJ4LCByeSk7XG4gICAgICAgICAgZy5saW5lVG8ocnggKyAyOCwgcnkgKyAxNCk7XG4gICAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlRW1lcmdlbmN5LnR5cGUgPT09ICdhbGdhbCcpIHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ODhjNDI1LCAwLjEyKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJpcHBsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgbWF4UmFkaXVzOiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGxpbmVXaWR0aCA9IDMpOiB2b2lkIHtcbiAgICB0aGlzLnJpcHBsZXMucHVzaCh7IHgsIHksIHJhZGl1czogMTAsIG1heFJhZGl1cywgY29sb3IsIGFscGhhOiAwLjksIGxpbmVXaWR0aCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmlwcGxlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucmlwcGxlR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaXBwbGVzW2ldO1xuICAgICAgci5yYWRpdXMgKz0gKHIubWF4UmFkaXVzIC0gci5yYWRpdXMgKyA0NSkgKiBkdCAqIDIuNDtcbiAgICAgIHIuYWxwaGEgLT0gZHQgKiAxLjQ1O1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMC4wMiB8fCByLnJhZGl1cyA+PSByLm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGcubGluZVN0eWxlKHIubGluZVdpZHRoLCByLmNvbG9yLCByLmFscGhhKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwcm91dEJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKGkgKiBNYXRoLlBJICogMikgLyA4ICsgTWF0aC5yYW5kb20oKSAqIDAuMztcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCA1LCBpICUgMiA9PT0gMCA/IDB4NmVmMDljIDogMHhmNmU2NmQpLnNldERlcHRoKDIzKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqICgzNiArIE1hdGgucmFuZG9tKCkgKiAyNCksXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiAoMzYgKyBNYXRoLnJhbmRvbSgpICogMjQpLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMyxcbiAgICAgICAgZHVyYXRpb246IDQ4MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMGMyMDIwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTE1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tLSBTaGlmdCBDb21wbGV0ZSAvIEVuZCBTdGF0ZXMgLS0tLVxuXG4gIHByaXZhdGUgY29tcGxldGVTaGlmdCgpOiB2b2lkIHtcbiAgICBjb25zdCBzaGlmdEJvbnVzID0gTWF0aC5yb3VuZCg0NSArIHRoaXMuYmlvZGl2ZXJzaXR5ICogMC43NSk7XG4gICAgdGhpcy5ncmFudHMgKz0gc2hpZnRCb251cztcbiAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQoMTIwICsgdGhpcy5iaW9kaXZlcnNpdHkgKiAyKTtcbiAgICB0aGlzLmhvb2tzPy5vblJlY29yZFVwZGF0ZSh0aGlzLnNjb3JlLCB0aGlzLnNoaWZ0KTtcblxuICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCd1cGdyYWRlX2ZhbmZhcmUnKTtcblxuICAgIGlmICh0aGlzLnNoaWZ0ID49IFRPVEFMX1NISUZUUykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmhvb2tzPy51aS5zaG93RW5kU2NyZWVuKHtcbiAgICAgICAgdmljdG9yeTogdHJ1ZSxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGJpb2RpdmVyc2l0eTogdGhpcy5iaW9kaXZlcnNpdHksXG4gICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zY29yZSwgdGhpcy5ob29rcy5nZXRCZXN0U2NvcmUoKSksXG4gICAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zY3JlZW4gPSAndXBncmFkZXMnO1xuICAgIHRoaXMuaG9va3M/LnVpLnNldFNjcmVlbigndXBncmFkZXMnKTtcbiAgICB0aGlzLmhvb2tzPy51aS5yZW5kZXJVcGdyYWRlU2hvcCh7XG4gICAgICBjb21wbGV0ZWRTaGlmdDogdGhpcy5zaGlmdCxcbiAgICAgIGdyYW50czogdGhpcy5ncmFudHMsXG4gICAgICBiaW9kaXZlcnNpdHk6IHRoaXMuYmlvZGl2ZXJzaXR5LFxuICAgICAgcGF0Y2hlc0NsZWFyZWQ6IHRoaXMucGF0Y2hlc0NsZWFyZWQsXG4gICAgICB1cGdyYWRlczogdGhpcy51cGdyYWRlcyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmhvb2tzPy5vblJlY29yZFVwZGF0ZSh0aGlzLnNjb3JlLCB0aGlzLnNoaWZ0KTtcbiAgICB3ZXRsYW5kQXVkaW8ucGxheVNmeCgnZW1lcmdlbmN5X2FsZXJ0Jyk7XG4gICAgdGhpcy5ob29rcz8udWkuc2hvd0VuZFNjcmVlbih7XG4gICAgICB2aWN0b3J5OiBmYWxzZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmlvZGl2ZXJzaXR5OiAwLFxuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLnNjb3JlLCB0aGlzLmhvb2tzLmdldEJlc3RTY29yZSgpKSxcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaG9va3M/LnVpLnVwZGF0ZUh1ZCh7XG4gICAgICBiaW9kaXZlcnNpdHk6IHRoaXMuYmlvZGl2ZXJzaXR5LFxuICAgICAgZ3JhbnRzOiB0aGlzLmdyYW50cyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnQsXG4gICAgICB0b3RhbFNoaWZ0czogVE9UQUxfU0hJRlRTLFxuICAgICAgdGltZUxlZnQ6IHRoaXMuc2hpZnRUaW1lTGVmdCxcbiAgICAgIGFjdGl2ZVRvb2w6IHRoaXMuYWN0aXZlVG9vbCxcbiAgICAgIGVtZXJnZW5jeTogdGhpcy5hY3RpdmVFbWVyZ2VuY3ksXG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFpvbmVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBJc2xhbmRQb2x5IHtcbiAgbmFtZTogc3RyaW5nO1xuICBwb2ludHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEJvYXRMYW5lIHtcbiAgaWQ6IHN0cmluZztcbiAgZG9ja1pvbmVJZDogc3RyaW5nO1xuICB0YXJnZXRXYXRlclpvbmVJZDogc3RyaW5nO1xuICB3YXlwb2ludHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdO1xufVxuXG4vKipcbiAqIEdyZWF0IExha2VzIHdldGxhbmQgbWFyc2ggaXNsYW5kcyAob3JnYW5pYyBzbW9vdGggcG9seWdvbnMgcmVuZGVyZWQgd2l0aCBtYXJzaF90aWxlLnBuZykuXG4gKiBPcGVuIEdyZWF0IExha2VzIHdhdGVyIGZpbGxzIHRoZSBsZWZ0L3dlc3QgaW5sZXQgYW5kIHdpbmRzIHRocm91Z2ggdHdvIG1haW4gY2hhbm5lbHNcbiAqIGFyb3VuZCB0aGVzZSBsdXNoIG1hcnNoIGlzbGFuZHMgYW5kIHRoZSBlYXN0ZXJuIG5hdGl2ZSBzYW5jdHVhcnkgcGVuaW5zdWxhLlxuICovXG5leHBvcnQgY29uc3QgTUFSU0hfSVNMQU5EUzogSXNsYW5kUG9seVtdID0gW1xuICAvLyBOb3J0aC1DZW50cmFsIE1hcnNoIElzbGFuZFxuICB7XG4gICAgbmFtZTogJ05vcnRoIE1hcnNoJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMzc1LCB5OiAxMTUgfSxcbiAgICAgIHsgeDogNTI1LCB5OiA3OCB9LFxuICAgICAgeyB4OiA3MzAsIHk6IDg4IH0sXG4gICAgICB7IHg6IDg2MCwgeTogMTQ1IH0sXG4gICAgICB7IHg6IDg1NSwgeTogMjY4IH0sXG4gICAgICB7IHg6IDc1NSwgeTogMzI1IH0sXG4gICAgICB7IHg6IDU0MCwgeTogMzE4IH0sXG4gICAgICB7IHg6IDM5NSwgeTogMjYyIH0sXG4gICAgICB7IHg6IDM0NSwgeTogMTg4IH0sXG4gICAgXSxcbiAgfSxcbiAgLy8gU291dGgtQ2VudHJhbCBNYXJzaCBJc2xhbmRcbiAge1xuICAgIG5hbWU6ICdTb3V0aCBNYXJzaCcsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDM4MCwgeTogNTM1IH0sXG4gICAgICB7IHg6IDU0NSwgeTogNDk1IH0sXG4gICAgICB7IHg6IDc2MCwgeTogNTA1IH0sXG4gICAgICB7IHg6IDg3NSwgeTogNTc1IH0sXG4gICAgICB7IHg6IDg0NSwgeTogNzI1IH0sXG4gICAgICB7IHg6IDY3NSwgeTogNzg1IH0sXG4gICAgICB7IHg6IDQ2NSwgeTogNzc1IH0sXG4gICAgICB7IHg6IDM1NSwgeTogNjk1IH0sXG4gICAgICB7IHg6IDMzNSwgeTogNjA1IH0sXG4gICAgXSxcbiAgfSxcbiAgLy8gRWFzdGVybiBOYXRpdmUgU2FuY3R1YXJ5IFBlbmluc3VsYVxuICB7XG4gICAgbmFtZTogJ0Vhc3Rlcm4gU2FuY3R1YXJ5JyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMTAzMCwgeTogMTE1IH0sXG4gICAgICB7IHg6IDEyNDUsIHk6IDkyIH0sXG4gICAgICB7IHg6IDEzODUsIHk6IDE1NSB9LFxuICAgICAgeyB4OiAxNDA1LCB5OiA0MzAgfSxcbiAgICAgIHsgeDogMTM4MCwgeTogNzI1IH0sXG4gICAgICB7IHg6IDEyMTUsIHk6IDc4NSB9LFxuICAgICAgeyB4OiAxMDM1LCB5OiA3NDUgfSxcbiAgICAgIHsgeDogOTc1LCB5OiA1ODUgfSxcbiAgICAgIHsgeDogMTAzMCwgeTogNDMwIH0sXG4gICAgICB7IHg6IDk4MCwgeTogMjcwIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbi8qKlxuICogMTQgZWNvbG9naWNhbCB6b25lcyBjb25uZWN0ZWQgYnkgd2F0ZXJ3YXksIHNob3JlbGluZSwgYW5kIG1hcnNobGFuZCBwYXRod2F5cy5cbiAqIC0gNCAnZG9jaycgY2hlY2twb2ludHMgYWxvbmcgdGhlIGxha2UgYm9yZGVyIC8gY2hhbm5lbCBlbnRyaWVzICh2YWxpZCBmb3IgQm9hdC1IdWxsIEluc3BlY3Rpb24gU3RhdGlvbnMpXG4gKiAtIDMgJ3dhdGVyJyBjaGFubmVsIGp1bmN0aW9ucyAocHJvbmUgdG8gWmVicmEgTXVzc2VscywgRGVicmlzIEphbXMsIFNlZGltZW50IFBsdW1lcylcbiAqIC0gMyAnc2hvcmUnIHRyYW5zaXRpb24gem9uZXMgKHByb25lIHRvIENhbmUgVG9hZHMgJiBLdWR6dSlcbiAqIC0gNCAnbWFyc2gnIGludGVyaW9yL3NhbmN0dWFyeSB6b25lcyAocHJpbWUgTmF0aXZlIFJlZnVnZXMsIHByb25lIHRvIEt1ZHp1ICYgVG9hZHMpXG4gKi9cbmV4cG9ydCBjb25zdCBaT05FX0RFRlM6IFpvbmVEZWZbXSA9IFtcbiAgLy8gTGFrZXNpZGUgQ2hlY2twb2ludHMgKERvY2tzKVxuICB7XG4gICAgaWQ6ICdkb2NrX253JyxcbiAgICBuYW1lOiAnTm9ydGggUGllciBDaGVja3BvaW50JyxcbiAgICB4OiAzMzAsXG4gICAgeTogMTk1LFxuICAgIHJhZGl1czogNTQsXG4gICAgdGVycmFpbjogJ2RvY2snLFxuICAgIG5laWdoYm9yczogWyd3YXRlcl9uJywgJ3Nob3JlX24nLCAnbWFyc2hfbncnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZG9ja19taWQnLFxuICAgIG5hbWU6ICdDZW50cmFsIElubGV0IERvY2snLFxuICAgIHg6IDI5NSxcbiAgICB5OiA0MjUsXG4gICAgcmFkaXVzOiA1NCxcbiAgICB0ZXJyYWluOiAnZG9jaycsXG4gICAgbmVpZ2hib3JzOiBbJ3dhdGVyX2MnLCAnc2hvcmVfbicsICdzaG9yZV9zJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RvY2tfc3cnLFxuICAgIG5hbWU6ICdTb3V0aCBNYXJpbmEgR2F0ZScsXG4gICAgeDogMzMwLFxuICAgIHk6IDY1NSxcbiAgICByYWRpdXM6IDU0LFxuICAgIHRlcnJhaW46ICdkb2NrJyxcbiAgICBuZWlnaGJvcnM6IFsnd2F0ZXJfcycsICdzaG9yZV9zJywgJ21hcnNoX3N3J10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RvY2tfZWFzdCcsXG4gICAgbmFtZTogJ1NhbmN0dWFyeSBDcm9zc2luZycsXG4gICAgeDogOTQ1LFxuICAgIHk6IDQyNSxcbiAgICByYWRpdXM6IDU0LFxuICAgIHRlcnJhaW46ICdkb2NrJyxcbiAgICBuZWlnaGJvcnM6IFsnd2F0ZXJfYycsICd3YXRlcl9uJywgJ3dhdGVyX3MnLCAnbWFyc2hfZV9uJywgJ21hcnNoX2VfcyddLFxuICB9LFxuXG4gIC8vIFdhdGVyd2F5IENoYW5uZWxzXG4gIHtcbiAgICBpZDogJ3dhdGVyX24nLFxuICAgIG5hbWU6ICdOb3J0aCBDaGFubmVsJyxcbiAgICB4OiA5MTUsXG4gICAgeTogMjEwLFxuICAgIHJhZGl1czogNTIsXG4gICAgdGVycmFpbjogJ3dhdGVyJyxcbiAgICBuZWlnaGJvcnM6IFsnZG9ja19udycsICdkb2NrX2Vhc3QnLCAnbWFyc2hfbncnLCAnbWFyc2hfZV9uJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dhdGVyX2MnLFxuICAgIG5hbWU6ICdNaWRkbGUgQmF5b3UnLFxuICAgIHg6IDYyMCxcbiAgICB5OiA0MTIsXG4gICAgcmFkaXVzOiA1NCxcbiAgICB0ZXJyYWluOiAnd2F0ZXInLFxuICAgIG5laWdoYm9yczogWydkb2NrX21pZCcsICdkb2NrX2Vhc3QnLCAnc2hvcmVfbicsICdzaG9yZV9zJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dhdGVyX3MnLFxuICAgIG5hbWU6ICdTb3V0aCBDaGFubmVsJyxcbiAgICB4OiA5MjAsXG4gICAgeTogNjQ1LFxuICAgIHJhZGl1czogNTIsXG4gICAgdGVycmFpbjogJ3dhdGVyJyxcbiAgICBuZWlnaGJvcnM6IFsnZG9ja19zdycsICdkb2NrX2Vhc3QnLCAnbWFyc2hfc3cnLCAnbWFyc2hfZV9zJ10sXG4gIH0sXG5cbiAgLy8gU2hvcmVsaW5lIFpvbmVzXG4gIHtcbiAgICBpZDogJ3Nob3JlX24nLFxuICAgIG5hbWU6ICdXaWxsb3cgU2hvcmUnLFxuICAgIHg6IDUyMCxcbiAgICB5OiAyNjUsXG4gICAgcmFkaXVzOiA1NCxcbiAgICB0ZXJyYWluOiAnc2hvcmUnLFxuICAgIG5laWdoYm9yczogWydkb2NrX253JywgJ2RvY2tfbWlkJywgJ3dhdGVyX2MnLCAnbWFyc2hfbncnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2hvcmVfcycsXG4gICAgbmFtZTogJ0NhdHRhaWwgQmFuaycsXG4gICAgeDogNTI1LFxuICAgIHk6IDU3NSxcbiAgICByYWRpdXM6IDU0LFxuICAgIHRlcnJhaW46ICdzaG9yZScsXG4gICAgbmVpZ2hib3JzOiBbJ2RvY2tfbWlkJywgJ2RvY2tfc3cnLCAnd2F0ZXJfYycsICdtYXJzaF9zdyddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaG9yZV9lJyxcbiAgICBuYW1lOiAnSGVyb24gQ292ZScsXG4gICAgeDogMTA5MCxcbiAgICB5OiA0MzAsXG4gICAgcmFkaXVzOiA1NCxcbiAgICB0ZXJyYWluOiAnc2hvcmUnLFxuICAgIG5laWdoYm9yczogWydkb2NrX2Vhc3QnLCAnbWFyc2hfZV9uJywgJ21hcnNoX2VfcycsICdyZWZ1Z2VfY29yZSddLFxuICB9LFxuXG4gIC8vIEludGVyaW9yIE1hcnNobGFuZCAmIE5hdGl2ZSBSZWZ1Z2VzXG4gIHtcbiAgICBpZDogJ21hcnNoX253JyxcbiAgICBuYW1lOiAnTm9ydGggU2VkZ2UgUmVmdWdlJyxcbiAgICB4OiA3MDUsXG4gICAgeTogMTk1LFxuICAgIHJhZGl1czogNTYsXG4gICAgdGVycmFpbjogJ21hcnNoJyxcbiAgICBuZWlnaGJvcnM6IFsnZG9ja19udycsICdzaG9yZV9uJywgJ3dhdGVyX24nXSxcbiAgICBpbml0aWFsUmVmdWdlOiB0cnVlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXJzaF9zdycsXG4gICAgbmFtZTogJ1NvdXRoIFJlZWQgTWFyc2gnLFxuICAgIHg6IDcxMCxcbiAgICB5OiA2NTUsXG4gICAgcmFkaXVzOiA1NixcbiAgICB0ZXJyYWluOiAnbWFyc2gnLFxuICAgIG5laWdoYm9yczogWydkb2NrX3N3JywgJ3Nob3JlX3MnLCAnd2F0ZXJfcyddLFxuICAgIGluaXRpYWxSZWZ1Z2U6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21hcnNoX2VfbicsXG4gICAgbmFtZTogJ0NlZGFyIFNhbmN0dWFyeScsXG4gICAgeDogMTIxNSxcbiAgICB5OiAyMjUsXG4gICAgcmFkaXVzOiA1OCxcbiAgICB0ZXJyYWluOiAnbWFyc2gnLFxuICAgIG5laWdoYm9yczogWyd3YXRlcl9uJywgJ2RvY2tfZWFzdCcsICdzaG9yZV9lJywgJ3JlZnVnZV9jb3JlJ10sXG4gICAgaW5pdGlhbFJlZnVnZTogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFyc2hfZV9zJyxcbiAgICBuYW1lOiAnTGlseXBhZCBTYW5jdHVhcnknLFxuICAgIHg6IDEyMTUsXG4gICAgeTogNjM1LFxuICAgIHJhZGl1czogNTgsXG4gICAgdGVycmFpbjogJ21hcnNoJyxcbiAgICBuZWlnaGJvcnM6IFsnd2F0ZXJfcycsICdkb2NrX2Vhc3QnLCAnc2hvcmVfZScsICdyZWZ1Z2VfY29yZSddLFxuICAgIGluaXRpYWxSZWZ1Z2U6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlZnVnZV9jb3JlJyxcbiAgICBuYW1lOiAnR3JlYXQgTGFrZXMgSGVhcnQnLFxuICAgIHg6IDEyODAsXG4gICAgeTogNDMwLFxuICAgIHJhZGl1czogNjAsXG4gICAgdGVycmFpbjogJ21hcnNoJyxcbiAgICBuZWlnaGJvcnM6IFsnc2hvcmVfZScsICdtYXJzaF9lX24nLCAnbWFyc2hfZV9zJ10sXG4gICAgaW5pdGlhbFJlZnVnZTogdHJ1ZSxcbiAgfSxcbl07XG5cbi8qKlxuICogU3BlZWRpbmcgdG91cmlzdCBib2F0IGxhbmVzIGVudGVyaW5nIGZyb20gdGhlIG9wZW4gR3JlYXQgTGFrZXMgb24gdGhlIHdlc3RcbiAqIGFuZCBjcnVpc2luZyBwYXN0IGxha2VzaWRlIGRvY2tzIGludG8gdGhlIGludGVyaW9yIGNoYW5uZWxzLlxuICovXG5leHBvcnQgY29uc3QgQk9BVF9MQU5FUzogQm9hdExhbmVbXSA9IFtcbiAge1xuICAgIGlkOiAnbGFuZV9ub3J0aCcsXG4gICAgZG9ja1pvbmVJZDogJ2RvY2tfbncnLFxuICAgIHRhcmdldFdhdGVyWm9uZUlkOiAnd2F0ZXJfbicsXG4gICAgd2F5cG9pbnRzOiBbXG4gICAgICB7IHg6IDQwLCB5OiAxMjAgfSxcbiAgICAgIHsgeDogMjU1LCB5OiAxNTUgfSxcbiAgICAgIHsgeDogMzQ1LCB5OiA4MCB9LFxuICAgICAgeyB4OiA5MTUsIHk6IDk1IH0sXG4gICAgICB7IHg6IDkxNSwgeTogMjEwIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGFuZV9jZW50ZXInLFxuICAgIGRvY2tab25lSWQ6ICdkb2NrX21pZCcsXG4gICAgdGFyZ2V0V2F0ZXJab25lSWQ6ICd3YXRlcl9jJyxcbiAgICB3YXlwb2ludHM6IFtcbiAgICAgIHsgeDogNDAsIHk6IDQyNSB9LFxuICAgICAgeyB4OiAyOTUsIHk6IDQyNSB9LFxuICAgICAgeyB4OiA2MjAsIHk6IDQxMiB9LFxuICAgICAgeyB4OiA5NDUsIHk6IDQyNSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xhbmVfc291dGgnLFxuICAgIGRvY2tab25lSWQ6ICdkb2NrX3N3JyxcbiAgICB0YXJnZXRXYXRlclpvbmVJZDogJ3dhdGVyX3MnLFxuICAgIHdheXBvaW50czogW1xuICAgICAgeyB4OiA0MCwgeTogNzQwIH0sXG4gICAgICB7IHg6IDI2NSwgeTogNzE1IH0sXG4gICAgICB7IHg6IDM2NSwgeTogNzk1IH0sXG4gICAgICB7IHg6IDkyMCwgeTogNzkwIH0sXG4gICAgICB7IHg6IDkyMCwgeTogNjQ1IH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiZXhwb3J0IHR5cGUgU2NyZWVuU3RhdGUgPSAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ3VwZ3JhZGVzJyB8ICd2aWN0b3J5JyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCB0eXBlIEludmFzaXZlVHlwZSA9ICdtdXNzZWxzJyB8ICdrdWR6dScgfCAndG9hZCc7XG5cbmV4cG9ydCB0eXBlIFRvb2xUeXBlID0gJ3BhdHJvbCcgfCAnc3RhdGlvbicgfCAnY3JldycgfCAncmVmdWdlJztcblxuZXhwb3J0IHR5cGUgWm9uZVRlcnJhaW4gPSAnZG9jaycgfCAnd2F0ZXInIHwgJ3Nob3JlJyB8ICdtYXJzaCc7XG5cbmV4cG9ydCB0eXBlIEVtZXJnZW5jeVR5cGUgPSAnZmxvb2QnIHwgJ2FsZ2FsJyB8ICdiaXJkcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgWm9uZURlZiB7XG4gIGlkOiBzdHJpbmc7XG4gIG5hbWU6IHN0cmluZztcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICB0ZXJyYWluOiBab25lVGVycmFpbjtcbiAgbmVpZ2hib3JzOiBzdHJpbmdbXTtcbiAgaW5pdGlhbFJlZnVnZT86IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgWm9uZVN0YXRlIHtcbiAgZGVmOiBab25lRGVmO1xuICBpbnZhc2l2ZVR5cGU6IEludmFzaXZlVHlwZSB8IG51bGw7XG4gIHBvcHVsYXRpb246IG51bWJlcjsgLy8gMC4uMTAwXG4gIG5hdGl2ZUhlYWx0aDogbnVtYmVyOyAvLyAwLi4xMDBcbiAgaGFzU3RhdGlvbjogYm9vbGVhbjtcbiAgaGFzQ3JldzogYm9vbGVhbjtcbiAgaGFzUmVmdWdlOiBib29sZWFuO1xuICBiaXJkUnVzaFRhcmdldDogYm9vbGVhbjtcbiAgYmlyZFJ1c2hUaW1lcjogbnVtYmVyO1xuICBzcHJlYWRDb29sZG93bjogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFVwZ3JhZGVMZXZlbHMge1xuICBnYXRlczogbnVtYmVyOyAgICAgLy8gVGVjaDogZmFzdGVyIGJvYXQgaW5zcGVjdGlvbiAmIHdpZGVyIHN0YXRpb24gcmFkaXVzXG4gIGNyZXc6IG51bWJlcjsgICAgICAvLyBSYW5nZXIgdHJhaW5pbmc6IGZhc3RlciBtYW51YWwgJiBjcmV3IGNsZWFyaW5nXG4gIHJlc2VhcmNoOiBudW1iZXI7ICAvLyBXZXRsYW5kIHJlc2VhcmNoOiBzbG93ZXIgaW52YXNpdmUgSi1jdXJ2ZSBncm93dGhcbiAgYm9vdHM6IG51bWJlcjsgICAgIC8vIEZpZWxkIGdlYXI6IGZhc3RlciBwYXRyb2wgc3BlZWQgJiBzZWRpbWVudCByZXNpc3RhbmNlXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZUNvbmZpZyB7XG4gIGtleToga2V5b2YgVXBncmFkZUxldmVscztcbiAgdGl0bGU6IHN0cmluZztcbiAgZGVzYzogc3RyaW5nO1xuICBiYXNlQ29zdDogbnVtYmVyO1xuICBjb3N0U3RlcDogbnVtYmVyO1xuICBtYXhMZXZlbDogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgVVBHUkFERV9DT05GSUdTOiBVcGdyYWRlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBrZXk6ICdnYXRlcycsXG4gICAgdGl0bGU6ICdBdXRvbWF0ZWQgSHVsbCBHYXRlcycsXG4gICAgZGVzYzogJ0luc3BlY3Rpb24gc3RhdGlvbnMgc2NhbiArMjUlIHdpZGVyIGFuZCBzY3J1YiB6ZWJyYSBtdXNzZWxzICYgYm9hdHMgZmFzdGVyLicsXG4gICAgYmFzZUNvc3Q6IDU1LFxuICAgIGNvc3RTdGVwOiAzNSxcbiAgICBtYXhMZXZlbDogMyxcbiAgfSxcbiAge1xuICAgIGtleTogJ2NyZXcnLFxuICAgIHRpdGxlOiAnUmFuZ2VyIENyZXcgVHJhaW5pbmcnLFxuICAgIGRlc2M6ICdXYXJkZW4gYW5kIFJlbW92YWwgQ3Jld3MgY2xlYXIgcHVycGxlIGludmFzaXZlIHBhdGNoZXMgKzM1JSBmYXN0ZXIuJyxcbiAgICBiYXNlQ29zdDogNTAsXG4gICAgY29zdFN0ZXA6IDM1LFxuICAgIG1heExldmVsOiAzLFxuICB9LFxuICB7XG4gICAga2V5OiAncmVzZWFyY2gnLFxuICAgIHRpdGxlOiAnQmlvbG9naWNhbCBCYWxhbmNlJyxcbiAgICBkZXNjOiAnV2V0bGFuZCByZXNlYXJjaCBpbnRyb2R1Y2VzIG5hdGl2ZSBjb250cm9scywgc2xvd2luZyB0aGUgaW52YXNpdmUgSi1jdXJ2ZSBieSAxOCUuJyxcbiAgICBiYXNlQ29zdDogNjUsXG4gICAgY29zdFN0ZXA6IDQwLFxuICAgIG1heExldmVsOiAzLFxuICB9LFxuICB7XG4gICAga2V5OiAnYm9vdHMnLFxuICAgIHRpdGxlOiAnQW1waGliaW91cyBQYXRyb2wgR2VhcicsXG4gICAgZGVzYzogJ0Jvb3N0cyB3YXJkZW4gcGF0cm9sIHNwZWVkICsxOCUgYW5kIHJlZHVjZXMgbXVya3kgc2VkaW1lbnQgc2xvd2Rvd24uJyxcbiAgICBiYXNlQ29zdDogNDUsXG4gICAgY29zdFN0ZXA6IDMwLFxuICAgIG1heExldmVsOiAzLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRPT0xfQ09TVFM6IFJlY29yZDxUb29sVHlwZSwgbnVtYmVyPiA9IHtcbiAgcGF0cm9sOiAwLFxuICBzdGF0aW9uOiA0NSxcbiAgY3JldzogNTUsXG4gIHJlZnVnZTogNTAsXG59O1xuXG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSAxNDQwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDg2MDtcbmV4cG9ydCBjb25zdCBUT1RBTF9TSElGVFMgPSA1O1xuZXhwb3J0IGNvbnN0IFNISUZUX0RVUkFUSU9OX1MgPSA1NTtcblxuZXhwb3J0IGludGVyZmFjZSBBY3RpdmVFbWVyZ2VuY3kge1xuICB0eXBlOiBFbWVyZ2VuY3lUeXBlO1xuICB0aXRsZTogc3RyaW5nO1xuICBkZXNjOiBzdHJpbmc7XG4gIHJlbWFpbmluZzogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVkUmVjb3JkcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBoaWdoZXN0U2hpZnQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gIHNjcmVlbjogU2NyZWVuU3RhdGU7XG4gIHNjb3JlOiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIGJpb2RpdmVyc2l0eTogbnVtYmVyO1xuICBncmFudHM6IG51bWJlcjtcbiAgc2hpZnQ6IG51bWJlcjtcbiAgc2hpZnRUaW1lTGVmdDogbnVtYmVyO1xuICBwYXRjaGVzQ2xlYXJlZDogbnVtYmVyO1xuICBpbnZhc2l2ZUNvdW50OiBudW1iZXI7XG4gIGFjdGl2ZVRvb2w6IFRvb2xUeXBlO1xuICBhY3RpdmVFbWVyZ2VuY3k6IEVtZXJnZW5jeVR5cGUgfCBudWxsO1xuICBwbGF5ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIHN0YXJ0R2FtZSgpOiB2b2lkO1xuICBzZWxlY3RUb29sKHRvb2w6IFRvb2xUeXBlKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgU0ZYX1RSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL3dldGxhbmRfYmdtLm1wMycsXG4gIGNsZWFyX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2NsZWFyX2NoaW1lLndhdicsXG4gIHdhdGVyX3JpcHBsZTogJ2Fzc2V0cy9hdWRpby93YXRlcl9yaXBwbGUud2F2JyxcbiAgcmFuZ2VyX2NoZWVyOiAnYXNzZXRzL2F1ZGlvL3Jhbmdlcl9jaGVlci53YXYnLFxuICBkZXBsb3lfc3RhdGlvbjogJ2Fzc2V0cy9hdWRpby9kZXBsb3lfc3RhdGlvbi53YXYnLFxuICBib2F0X3doaXN0bGU6ICdhc3NldHMvYXVkaW8vYm9hdF93aGlzdGxlLndhdicsXG4gIGRlYnJpc19jbGVhcjogJ2Fzc2V0cy9hdWRpby9kZWJyaXNfY2xlYXIud2F2JyxcbiAgZW1lcmdlbmN5X2FsZXJ0OiAnYXNzZXRzL2F1ZGlvL2VtZXJnZW5jeV9hbGVydC53YXYnLFxuICB1cGdyYWRlX2ZhbmZhcmU6ICdhc3NldHMvYXVkaW8vdXBncmFkZV9mYW5mYXJlLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgV2V0bGFuZEF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3dldGxhbmRfYm9yZGVyX2RlZmVuc2VfbXV0ZScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZChTRlhfVFJBQ0tTKTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBrZXlvZiB0eXBlb2YgU0ZYX1RSQUNLUywgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmIChrZXkgPT09ICdiZ20nKSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNzIsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA2LFxuICAgIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHdldGxhbmRBdWRpbyA9IG5ldyBXZXRsYW5kQXVkaW8oKTtcbiIsICJpbXBvcnQge1xuICBUT09MX0NPU1RTLFxuICBVUEdSQURFX0NPTkZJR1MsXG4gIHR5cGUgQWN0aXZlRW1lcmdlbmN5LFxuICB0eXBlIFNhdmVkUmVjb3JkcyxcbiAgdHlwZSBTY3JlZW5TdGF0ZSxcbiAgdHlwZSBUb29sVHlwZSxcbiAgdHlwZSBVcGdyYWRlTGV2ZWxzLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IHdldGxhbmRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0VG9vbDogKHRvb2w6IFRvb2xUeXBlKSA9PiB2b2lkO1xuICBvbkJ1eVVwZ3JhZGU6IChrZXk6IGtleW9mIFVwZ3JhZGVMZXZlbHMpID0+IHZvaWQ7XG4gIG9uTmV4dFNoaWZ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBXZXRsYW5kVUkge1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIGJpb1ZhbHVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jpby12YWx1ZScpITtcbiAgcHJpdmF0ZSBiaW9CYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jpby1iYXItZmlsbCcpITtcbiAgcHJpdmF0ZSBncmFudHNWYWx1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFudHMtdmFsdWUnKSE7XG4gIHByaXZhdGUgc2NvcmVWYWx1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY29yZS12YWx1ZScpITtcbiAgcHJpdmF0ZSBzaGlmdExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NoaWZ0LWxhYmVsJykhO1xuICBwcml2YXRlIHRpbWVyVmFsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGltZXItdmFsdWUnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbnRyb2xIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtaGludCcpITtcblxuICBwcml2YXRlIGVtZXJnZW5jeUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbWVyZ2VuY3ktYmFubmVyJykhO1xuICBwcml2YXRlIGVtZXJnZW5jeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VtZXJnZW5jeS10aXRsZScpITtcbiAgcHJpdmF0ZSBlbWVyZ2VuY3lEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VtZXJnZW5jeS1kZXNjJykhO1xuXG4gIHByaXZhdGUgbW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpITtcbiAgcHJpdmF0ZSBiZXN0UmVjb3JkTGluZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiZXN0LXJlY29yZC1saW5lJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxVcGdyYWRlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC11cGdyYWRlcycpITtcbiAgcHJpdmF0ZSB1cGdyYWRlTW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLW1vZGFsLXRpdGxlJykhO1xuICBwcml2YXRlIHNob3BHcmFudHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1ncmFudHMnKSE7XG4gIHByaXZhdGUgc2hvcEJpbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLWJpbycpITtcbiAgcHJpdmF0ZSBzaG9wQ2xlYXJlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLWNsZWFyZWQnKSE7XG4gIHByaXZhdGUgdXBncmFkZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1ncmlkJykhO1xuICBwcml2YXRlIGJ0bk5leHRTaGlmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1zaGlmdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxFbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtZW5kJykhO1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbmRTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3VidGl0bGUnKSE7XG4gIHByaXZhdGUgZW5kQ29weSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtY29weScpITtcbiAgcHJpdmF0ZSBlbmRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2NvcmUnKSE7XG4gIHByaXZhdGUgZW5kQmlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1iaW8nKSE7XG4gIHByaXZhdGUgZW5kQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtYmVzdCcpITtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b29sQnV0dG9uczogUmVjb3JkPFRvb2xUeXBlLCBIVE1MQnV0dG9uRWxlbWVudD47XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBVSUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy50b29sQnV0dG9ucyA9IHtcbiAgICAgIHBhdHJvbDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtcGF0cm9sJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgICBzdGF0aW9uOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1zdGF0aW9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgICBjcmV3OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1jcmV3JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgICByZWZ1Z2U6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXJlZnVnZScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIH07XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZUNvbnRyb2xDb3B5KCk7XG4gICAgdGhpcy5zeW5jTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHdldGxhbmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgd2V0bGFuZEF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0U2hpZnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB3ZXRsYW5kQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dFNoaWZ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB3ZXRsYW5kQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB3ZXRsYW5kQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHdldGxhbmRBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIChPYmplY3Qua2V5cyh0aGlzLnRvb2xCdXR0b25zKSBhcyBUb29sVHlwZVtdKS5mb3JFYWNoKCh0b29sKSA9PiB7XG4gICAgICB0aGlzLnRvb2xCdXR0b25zW3Rvb2xdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB3ZXRsYW5kQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgd2V0bGFuZEF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VG9vbCh0b29sKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb250cm9sQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMuY29udHJvbEhpbnQudGV4dENvbnRlbnQgPSAnVGFwIHRvIHBhdHJvbCAmIGNsZWFyIFx1MDBCNyBTZWxlY3QgYSB0b29sICYgdGFwIGhpZ2hsaWdodGVkIHpvbmVzJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb250cm9sSGludC50ZXh0Q29udGVudCA9ICdXQVNEIC8gQXJyb3dzIHRvIHBhdHJvbCBcdTAwQjcgQ2xpY2sgcGF0Y2hlcywgYm9hdHMgJiBkZWJyaXMgXHUwMEI3IEtleXMgMVx1MjAxMzQgZm9yIHRvb2xzJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gd2V0bGFuZEF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgc2V0U2F2ZWRSZWNvcmRzKHJlY29yZHM6IFNhdmVkUmVjb3Jkcyk6IHZvaWQge1xuICAgIGlmIChyZWNvcmRzLmJlc3RTY29yZSA+IDApIHtcbiAgICAgIHRoaXMuYmVzdFJlY29yZExpbmUudGV4dENvbnRlbnQgPSBgQmVzdCBQYXRyb2wgU2NvcmU6ICR7cmVjb3Jkcy5iZXN0U2NvcmV9IFx1MDBCNyBIaWdoZXN0IFNoaWZ0OiAke3JlY29yZHMuaGlnaGVzdFNoaWZ0fWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmVzdFJlY29yZExpbmUudGV4dENvbnRlbnQgPSAnUHJvdGVjdCBHcmVhdCBMYWtlcyBiaW9kaXZlcnNpdHkgYWJvdmUgMCUgYWNyb3NzIGFsbCA1IHNoaWZ0cyEnO1xuICAgIH1cbiAgfVxuXG4gIHNldFNjcmVlbihzY3JlZW46IFNjcmVlblN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFRpdGxlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5tb2RhbFVwZ3JhZGVzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3VwZ3JhZGVzJyk7XG4gICAgdGhpcy5tb2RhbEVuZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd2aWN0b3J5JyAmJiBzY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgY29uc3Qgc2hvd0h1ZCA9IHNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0h1ZCk7XG4gICAgaWYgKCFzaG93SHVkKSB7XG4gICAgICB0aGlzLmVtZXJnZW5jeUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGVIdWQocGFyYW1zOiB7XG4gICAgYmlvZGl2ZXJzaXR5OiBudW1iZXI7XG4gICAgZ3JhbnRzOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBzaGlmdDogbnVtYmVyO1xuICAgIHRvdGFsU2hpZnRzOiBudW1iZXI7XG4gICAgdGltZUxlZnQ6IG51bWJlcjtcbiAgICBhY3RpdmVUb29sOiBUb29sVHlwZTtcbiAgICBlbWVyZ2VuY3k6IEFjdGl2ZUVtZXJnZW5jeSB8IG51bGw7XG4gIH0pOiB2b2lkIHtcbiAgICBjb25zdCBiaW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQocGFyYW1zLmJpb2RpdmVyc2l0eSkpKTtcbiAgICB0aGlzLmJpb1ZhbHVlLnRleHRDb250ZW50ID0gYCR7YmlvfSVgO1xuICAgIHRoaXMuYmlvQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke2Jpb30lYDtcbiAgICBpZiAoYmlvID49IDY1KSB7XG4gICAgICB0aGlzLmJpb0JhckZpbGwuc3R5bGUuYmFja2dyb3VuZCA9ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICMyZmI4NmEsICM2ZWYwOWMpJztcbiAgICAgIHRoaXMuYmlvVmFsdWUuc3R5bGUuY29sb3IgPSAnIzQ0ZDY3Yyc7XG4gICAgfSBlbHNlIGlmIChiaW8gPj0gMzUpIHtcbiAgICAgIHRoaXMuYmlvQmFyRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2Q0YTEyYSwgI2Y2ZDU1YyknO1xuICAgICAgdGhpcy5iaW9WYWx1ZS5zdHlsZS5jb2xvciA9ICcjZjZjOTUzJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iaW9CYXJGaWxsLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjYzkzYjNiLCAjZmY2YjZiKSc7XG4gICAgICB0aGlzLmJpb1ZhbHVlLnN0eWxlLmNvbG9yID0gJyNmZjZiNmInO1xuICAgIH1cblxuICAgIHRoaXMuZ3JhbnRzVmFsdWUudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihwYXJhbXMuZ3JhbnRzKSk7XG4gICAgdGhpcy5zY29yZVZhbHVlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3IocGFyYW1zLnNjb3JlKSk7XG4gICAgdGhpcy5zaGlmdExhYmVsLnRleHRDb250ZW50ID0gYFNoaWZ0ICR7cGFyYW1zLnNoaWZ0fSAvICR7cGFyYW1zLnRvdGFsU2hpZnRzfWA7XG5cbiAgICBjb25zdCBzZWNzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHBhcmFtcy50aW1lTGVmdCkpO1xuICAgIGNvbnN0IG0gPSBNYXRoLmZsb29yKHNlY3MgLyA2MCk7XG4gICAgY29uc3QgcyA9IHNlY3MgJSA2MDtcbiAgICB0aGlzLnRpbWVyVmFsdWUudGV4dENvbnRlbnQgPSBgJHttfToke3MgPCAxMCA/ICcwJyA6ICcnfSR7c31gO1xuXG4gICAgKE9iamVjdC5rZXlzKHRoaXMudG9vbEJ1dHRvbnMpIGFzIFRvb2xUeXBlW10pLmZvckVhY2goKHRvb2wpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMudG9vbEJ1dHRvbnNbdG9vbF07XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcGFyYW1zLmFjdGl2ZVRvb2wgPT09IHRvb2wpO1xuICAgICAgY29uc3QgY29zdCA9IFRPT0xfQ09TVFNbdG9vbF07XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCBjb3N0ID4gMCAmJiBwYXJhbXMuZ3JhbnRzIDwgY29zdCk7XG4gICAgfSk7XG5cbiAgICBpZiAocGFyYW1zLmVtZXJnZW5jeSkge1xuICAgICAgdGhpcy5lbWVyZ2VuY3lCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ2Zsb29kJywgJ2FsZ2FsJywgJ2JpcmRzJyk7XG4gICAgICB0aGlzLmVtZXJnZW5jeUJhbm5lci5jbGFzc0xpc3QuYWRkKHBhcmFtcy5lbWVyZ2VuY3kudHlwZSk7XG4gICAgICBjb25zdCByZW0gPSBNYXRoLmNlaWwocGFyYW1zLmVtZXJnZW5jeS5yZW1haW5pbmcpO1xuICAgICAgdGhpcy5lbWVyZ2VuY3lUaXRsZS50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5lbWVyZ2VuY3kudGl0bGV9ICgke3JlbX1zKWA7XG4gICAgICB0aGlzLmVtZXJnZW5jeURlc2MudGV4dENvbnRlbnQgPSBwYXJhbXMuZW1lcmdlbmN5LmRlc2M7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1lcmdlbmN5QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlclVwZ3JhZGVTaG9wKHBhcmFtczoge1xuICAgIGNvbXBsZXRlZFNoaWZ0OiBudW1iZXI7XG4gICAgZ3JhbnRzOiBudW1iZXI7XG4gICAgYmlvZGl2ZXJzaXR5OiBudW1iZXI7XG4gICAgcGF0Y2hlc0NsZWFyZWQ6IG51bWJlcjtcbiAgICB1cGdyYWRlczogVXBncmFkZUxldmVscztcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMudXBncmFkZU1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBgU0hJRlQgJHtwYXJhbXMuY29tcGxldGVkU2hpZnR9IENPTVBMRVRFIWA7XG4gICAgdGhpcy5zaG9wR3JhbnRzLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3IocGFyYW1zLmdyYW50cykpO1xuICAgIHRoaXMuc2hvcEJpby50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocGFyYW1zLmJpb2RpdmVyc2l0eSl9JWA7XG4gICAgdGhpcy5zaG9wQ2xlYXJlZC50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMucGF0Y2hlc0NsZWFyZWQpO1xuICAgIHRoaXMuYnRuTmV4dFNoaWZ0LnRleHRDb250ZW50ID0gYEJFR0lOIFNISUZUICR7cGFyYW1zLmNvbXBsZXRlZFNoaWZ0ICsgMX1gO1xuXG4gICAgdGhpcy51cGdyYWRlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBVUEdSQURFX0NPTkZJR1MpIHtcbiAgICAgIGNvbnN0IGx2bCA9IHBhcmFtcy51cGdyYWRlc1tjZmcua2V5XTtcbiAgICAgIGNvbnN0IG1heGVkID0gbHZsID49IGNmZy5tYXhMZXZlbDtcbiAgICAgIGNvbnN0IGNvc3QgPSBjZmcuYmFzZUNvc3QgKyBsdmwgKiBjZmcuY29zdFN0ZXA7XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSAhbWF4ZWQgJiYgcGFyYW1zLmdyYW50cyA+PSBjb3N0O1xuXG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICd1cGdyYWRlLWNhcmQnO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtaGVhZGVyXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInVwZ3JhZGUtdGl0bGVcIj4ke2NmZy50aXRsZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInVwZ3JhZGUtbHZsXCI+THYgJHtsdmx9LyR7Y2ZnLm1heExldmVsfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1kZXNjXCI+JHtjZmcuZGVzY308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3VwZ3JhZGUtYnV5LWJ0bic7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gbWF4ZWQgPyAnTUFYRUQgT1VUJyA6IGBGVU5EIFx1MDBCNyAke2Nvc3R9IEdSQU5UU2A7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHdldGxhbmRBdWRpby5wbGF5U2Z4KCd1cGdyYWRlX2ZhbmZhcmUnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25CdXlVcGdyYWRlKGNmZy5rZXkpO1xuICAgICAgfSk7XG5cbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudXBncmFkZUdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgc2hvd0VuZFNjcmVlbihwYXJhbXM6IHtcbiAgICB2aWN0b3J5OiBib29sZWFuO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgYmlvZGl2ZXJzaXR5OiBudW1iZXI7XG4gICAgYmVzdFNjb3JlOiBudW1iZXI7XG4gICAgc2hpZnQ6IG51bWJlcjtcbiAgfSk6IHZvaWQge1xuICAgIGlmIChwYXJhbXMudmljdG9yeSkge1xuICAgICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9ICdXRVRMQU5EIFBSRVNFUlZFRCEnO1xuICAgICAgdGhpcy5lbmRUaXRsZS5zdHlsZS5jb2xvciA9ICcjNDRkNjdjJztcbiAgICAgIHRoaXMuZW5kU3VidGl0bGUudGV4dENvbnRlbnQgPSAnR3JlYXQgTGFrZXMgQmlvZGl2ZXJzaXR5IFN1Y2Nlc3NmdWxseSBEZWZlbmRlZCc7XG4gICAgICB0aGlzLmVuZENvcHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnT3V0c3RhbmRpbmcgY29uc2VydmF0aW9uIHdvcmssIFdhcmRlbiEgWW91ciBpbnNwZWN0aW9uIGdhdGVzLCByZW1vdmFsIGNyZXdzLCBhbmQgbmF0aXZlIHJlZnVnZXMga2VwdCBpbnZhc2l2ZSBKLWN1cnZlcyBpbiBjaGVjayBhbmQgcHJvdGVjdGVkIHRoZSB3ZXRsYW5kIGVjb3N5c3RlbS4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuZFRpdGxlLnRleHRDb250ZW50ID0gJ0VDT1NZU1RFTSBPVkVSUlVOJztcbiAgICAgIHRoaXMuZW5kVGl0bGUuc3R5bGUuY29sb3IgPSAnI2ZmNmI2Yic7XG4gICAgICB0aGlzLmVuZFN1YnRpdGxlLnRleHRDb250ZW50ID0gYFdldGxhbmQgQ29sbGFwc2VkIG9uIFNoaWZ0ICR7cGFyYW1zLnNoaWZ0fWA7XG4gICAgICB0aGlzLmVuZENvcHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnVW5jaGVja2VkIGludmFzaXZlIHBvcHVsYXRpb25zIG11bHRpcGxpZWQgZXhwb25lbnRpYWxseSBhbmQgY3Jvd2RlZCBvdXQgbmF0aXZlIHNwZWNpZXMuIERlcGxveSBIdWxsIEluc3BlY3Rpb24gU3RhdGlvbnMgZWFybHkgYW5kIHJlc3RvcmUgTmF0aXZlIFJlZnVnZXMgdG8gc2xvdyB0aGUgSi1jdXJ2ZSEnO1xuICAgIH1cblxuICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihwYXJhbXMuc2NvcmUpKTtcbiAgICB0aGlzLmVuZEJpby50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocGFyYW1zLmJpb2RpdmVyc2l0eSl9JWA7XG4gICAgdGhpcy5lbmRCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3IocGFyYW1zLmJlc3RTY29yZSkpO1xuICAgIHRoaXMuc2V0U2NyZWVuKHBhcmFtcy52aWN0b3J5ID8gJ3ZpY3RvcnknIDogJ2dhbWVvdmVyJyk7XG4gIH1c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QUFLLElBQUksUUFBUSxXQUFXLEtBQUssTUFBTSxLQUFLLENBQUM7QUFDOUQsY0FBTSxZQUFZLEtBQUssSUFBSSxRQUFRLGNBQWMsS0FBSztBQUN0RCxZQUFJLFdBQVcsUUFBUSxhQUFhLFlBQVksUUFBUSxjQUFjO0FBQ3BFLGtCQUFRLFlBQVk7QUFDcEIsa0JBQVEsZUFBZTtBQUN2QixhQUFHLGdCQUFnQixPQUFPO0FBQzFCLGVBQUssVUFBVSxzQkFBc0IsT0FBTztBQUFBLFFBQzlDO0FBQUEsTUFDRjtBQUFBLElBQ0YsQ0FBQztBQUVELFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixjQUFjO0FBQUEsUUFDZCxXQUFXO0FBQUEsTUFDYjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLE1BQU07QUFDZix5Q0FBK0IsQ0FBQztBQUNoQyxZQUFFLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDcEQsY0FBRSxlQUFlO0FBQUEsVUFDbkIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPLENBQUMsS0FBSztBQUFBLElBQ2YsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxNQUFNLGlCQUFpQjtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sSUFBSSxPQUFPO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLFVBQVUsSUFBSTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxVQUFVLEtBQUs7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sYUFBYTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxXQUFXLE1BQWdCO0FBQ3pCLGNBQU0sV0FBVyxJQUFJO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBR0EsU0FBSztBQUFBLEVBQ1A7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
