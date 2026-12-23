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

  // ../tmp/pf-build-phaser-shim-m3277c/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-m3277c/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser6 = __toESM(require_phaser_global_shim());

  // src/config.ts
  var BASE_LETTERS = ["A", "T", "C", "G"];
  var COMPLEMENT_MAP = {
    A: "T",
    T: "A",
    C: "G",
    G: "C"
  };
  var BASE_COLORS = {
    A: {
      hex: 2291082,
      css: "#22f58a",
      dark: 741170,
      keyHint: "A / 1",
      fullName: "Adenine"
    },
    T: {
      hex: 16758830,
      css: "#ffb82e",
      dark: 6044936,
      keyHint: "S / 2",
      fullName: "Thymine"
    },
    C: {
      hex: 1894655,
      css: "#1ce8ff",
      dark: 608348,
      keyHint: "D / 3",
      fullName: "Cytosine"
    },
    G: {
      hex: 16727206,
      css: "#ff3ca6",
      dark: 5836090,
      keyHint: "F / 4",
      fullName: "Guanine"
    }
  };
  var TRACKS = [
    {
      id: 1,
      name: "CHROMOSOME 01",
      subtitle: "S-Phase Warmup",
      nodeCount: 28,
      baseSpeed: 215,
      mitosisLimitSec: 65,
      okazakiInterval: 7,
      uvChance: 0,
      powerupInterval: 10,
      forkCollapseEnabled: false,
      showPairHint: true,
      accentColor: 1894655
    },
    {
      id: 2,
      name: "CHROMOSOME 02",
      subtitle: "Replication Fork",
      nodeCount: 38,
      baseSpeed: 255,
      mitosisLimitSec: 72,
      okazakiInterval: 6,
      uvChance: 0.14,
      powerupInterval: 9,
      forkCollapseEnabled: false,
      showPairHint: false,
      accentColor: 2291082
    },
    {
      id: 3,
      name: "CHROMOSOME 03",
      subtitle: "Telomere Overdrive",
      nodeCount: 48,
      baseSpeed: 295,
      mitosisLimitSec: 78,
      okazakiInterval: 6,
      uvChance: 0.18,
      powerupInterval: 9,
      forkCollapseEnabled: true,
      showPairHint: false,
      accentColor: 16758830
    },
    {
      id: 4,
      name: "CHROMOSOME 04",
      subtitle: "Mitosis Grand Prix",
      nodeCount: 60,
      baseSpeed: 335,
      mitosisLimitSec: 86,
      okazakiInterval: 5,
      uvChance: 0.22,
      powerupInterval: 8,
      forkCollapseEnabled: true,
      showPairHint: false,
      accentColor: 16727206
    }
  ];
  var UPGRADE_DEFS = [
    {
      id: "speedBoost",
      name: "HELICASE TURBO",
      shortDesc: "+12% rail speed & time bonus",
      maxLevel: 3,
      costs: [120, 260, 460],
      color: 1894655
    },
    {
      id: "backtrackResist",
      name: "PROOFREADER SHIELD",
      shortDesc: "-25% mismatch knockback & stun",
      maxLevel: 3,
      costs: [100, 230, 420],
      color: 16758830
    },
    {
      id: "pulseCharge",
      name: "ATP CAPACITOR",
      shortDesc: "+25% pulse charge & surge duration",
      maxLevel: 3,
      costs: [130, 280, 480],
      color: 16727206
    },
    {
      id: "ligaseWindow",
      name: "LIGASE AUTO-ASSIST",
      shortDesc: "+25% Okazaki window & bonus ATP",
      maxLevel: 3,
      costs: [110, 240, 430],
      color: 2291082
    }
  ];
  var DEFAULT_UPGRADES = {
    speedBoost: 0,
    backtrackResist: 0,
    pulseCharge: 0,
    ligaseWindow: 0
  };
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    atpCredits: 0,
    unlockedTrack: 1,
    bestTimesMs: {},
    upgrades: { ...DEFAULT_UPGRADES }
  };
  var NODE_SPACING_X = 205;
  var START_TRACK_X = 360;
  var FONT_DISPLAY = "'ChakraPetch', sans-serif";
  var FONT_MONO = "'SpaceMono', monospace";
  function formatTimeMs(ms) {
    const clamped = Math.max(0, ms);
    const totalSec = Math.floor(clamped / 1e3);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const centis = Math.floor(clamped % 1e3 / 10);
    const mStr = String(mins).padStart(2, "0");
    const sStr = String(secs).padStart(2, "0");
    const cStr = String(centis).padStart(2, "0");
    return `${mStr}:${sStr}.${cStr}`;
  }

  // src/scenes/BootScene.ts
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
  var TRACK_MAP = {
    bgm: "assets/audio/helix_bgm.mp3",
    pair_ok: "assets/audio/pair_ok.wav",
    pair_combo: "assets/audio/pair_combo.wav",
    ligase_stitch: "assets/audio/ligase_stitch.wav",
    mismatch_buzz: "assets/audio/mismatch_buzz.wav",
    uv_warn: "assets/audio/uv_warn.wav",
    uv_clear: "assets/audio/uv_clear.wav",
    surge_boost: "assets/audio/surge_boost.wav",
    pulse_blast: "assets/audio/pulse_blast.wav",
    echo_spawn: "assets/audio/echo_spawn.wav",
    mitosis_fanfare: "assets/audio/mitosis_fanfare.wav",
    ui_click: "assets/audio/ui_click.wav",
    upgrade_buy: "assets/audio/upgrade_buy.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: "helix_sprint_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(TRACK_MAP);
    }
    unlockAndPlayBgm() {
      void this.mgr.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 400 });
        }
      });
    }
    playSfx(key, opts) {
      void this.mgr.unlock();
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndPlayBgm();
      }
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var gameAudio = new GameAudio();

  // src/storage.ts
  var SAVE_KEY = "helix_sprint_save_v1";
  var cachedSave = structuredClone(DEFAULT_SAVE);
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const rawUpgrades = obj.upgrades && typeof obj.upgrades === "object" ? obj.upgrades : {};
    const clampLvl = (v) => Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(Number(v)))) : 0;
    const bestTimesMs = {};
    if (obj.bestTimesMs && typeof obj.bestTimesMs === "object") {
      for (const [k, v] of Object.entries(obj.bestTimesMs)) {
        const id = Number(k);
        if (Number.isFinite(id) && Number.isFinite(v) && Number(v) > 0) {
          bestTimesMs[id] = Number(v);
        }
      }
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(Number(obj.highScore))) : 0,
      atpCredits: Number.isFinite(obj.atpCredits) ? Math.max(0, Math.floor(Number(obj.atpCredits))) : 0,
      unlockedTrack: Number.isFinite(obj.unlockedTrack) ? Math.max(1, Math.min(TRACKS.length, Math.floor(Number(obj.unlockedTrack)))) : 1,
      bestTimesMs,
      upgrades: {
        speedBoost: clampLvl(rawUpgrades.speedBoost ?? DEFAULT_UPGRADES.speedBoost),
        backtrackResist: clampLvl(rawUpgrades.backtrackResist ?? DEFAULT_UPGRADES.backtrackResist),
        pulseCharge: clampLvl(rawUpgrades.pulseCharge ?? DEFAULT_UPGRADES.pulseCharge),
        ligaseWindow: clampLvl(rawUpgrades.ligaseWindow ?? DEFAULT_UPGRADES.ligaseWindow)
      }
    };
  }
  async function hydrateSave() {
    try {
      const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
      cachedSave = sanitizeSave(loaded);
    } catch {
      cachedSave = structuredClone(DEFAULT_SAVE);
    }
    return cachedSave;
  }
  function getSave() {
    return cachedSave;
  }
  async function persistSave(next) {
    if (next) {
      cachedSave = sanitizeSave(next);
    }
    try {
      await saveState(SAVE_KEY, cachedSave);
    } catch {
    }
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(340, width * 0.65);
      const barX = width * 0.5 - barW * 0.5;
      const barY = height * 0.54;
      const bgRect = this.add.rectangle(width * 0.5, height * 0.5, width, height, 395288);
      const label = this.add.text(width * 0.5, height * 0.45, "INITIALIZING HELIX SPRINT...", {
        fontFamily: FONT_DISPLAY,
        fontSize: "20px",
        color: "#1ce8ff",
        fontStyle: "bold"
      }).setOrigin(0.5);
      const frame = this.add.rectangle(width * 0.5, barY, barW + 6, 16, 923704).setStrokeStyle(2, 1894655, 0.8);
      const fill = this.add.rectangle(barX, barY, 0, 10, 2291082).setOrigin(0, 0.5);
      this.load.on("progress", (value) => {
        fill.width = barW * value;
      });
      this.load.on("complete", () => {
        bgRect.destroy();
        label.destroy();
        frame.destroy();
        fill.destroy();
      });
      this.load.image("bio_bg", "assets/backgrounds/bio_bg.png");
      this.load.image("bio_mid_parallax", "assets/backgrounds/bio_mid_parallax.png");
      this.load.image("polymerase_cart", "assets/sprites/polymerase_cart.png");
      this.load.image("helicase_unzipper", "assets/sprites/helicase_unzipper.png");
      this.load.image("proofreader_drone", "assets/sprites/proofreader_drone.png");
      this.load.image("uv_hazard", "assets/sprites/uv_hazard.png");
      this.load.spritesheet("powerup_orbs", "assets/sprites/powerup_orbs_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("mitosis_cell", "assets/sprites/mitosis_cell_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("polymerase_cart_anim", "assets/sprites/polymerase_cart_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("helicase_unzipper_anim", "assets/sprites/helicase_unzipper_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    async create() {
      if (!this.textures.exists("glow_dot")) {
        const canvasTex = this.textures.createCanvas("glow_dot", 32, 32);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 16);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.4, "rgba(255,255,255,0.65)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          canvasTex.refresh();
        }
      }
      if (!this.anims.exists("cart_cruise")) {
        this.anims.create({
          key: "cart_cruise",
          frames: this.anims.generateFrameNumbers("polymerase_cart_anim", { start: 2, end: 15 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("helicase_spin")) {
        this.anims.create({
          key: "helicase_spin",
          frames: this.anims.generateFrameNumbers("helicase_unzipper_anim", { start: 2, end: 15 }),
          frameRate: 12,
          repeat: -1
        });
      }
      await Promise.all([
        document.fonts?.ready?.catch(() => void 0),
        hydrateSave(),
        gameAudio.init().catch(() => void 0)
      ]);
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var LabScene = class extends import_phaser2.default.Scene {
    returnTrackId = 1;
    bgTile;
    headerText;
    creditsText;
    backBtn;
    backLabel;
    raceBtn;
    raceLabel;
    cards = [];
    constructor() {
      super({ key: "LabScene" });
    }
    init(data) {
      this.returnTrackId = data?.returnTrackId ?? 1;
    }
    create() {
      const { width, height } = this.scale;
      this.cards = [];
      this.bgTile = this.add.tileSprite(0, 0, width, height, "bio_bg").setOrigin(0, 0);
      this.headerText = this.add.text(0, 0, "BIO-LAB UPGRADES", {
        fontFamily: FONT_DISPLAY,
        fontSize: "36px",
        fontStyle: "bold",
        color: "#1ce8ff",
        stroke: "#091532",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.creditsText = this.add.text(0, 0, "", {
        fontFamily: FONT_MONO,
        fontSize: "18px",
        color: "#ffb82e",
        backgroundColor: "#0b1636dd",
        padding: { x: 14, y: 6 }
      }).setOrigin(0.5);
      for (const def of UPGRADE_DEFS) {
        const bg = this.add.rectangle(0, 0, 260, 140, 726584, 0.94).setStrokeStyle(2, def.color, 0.85);
        const nameText = this.add.text(0, 0, def.name, {
          fontFamily: FONT_DISPLAY,
          fontSize: "17px",
          fontStyle: "bold",
          color: "#ffffff"
        }).setOrigin(0.5);
        const descText = this.add.text(0, 0, def.shortDesc, {
          fontFamily: FONT_DISPLAY,
          fontSize: "13px",
          color: "#a8cbe8",
          align: "center"
        }).setOrigin(0.5);
        const levelText = this.add.text(0, 0, "", {
          fontFamily: FONT_MONO,
          fontSize: "13px",
          color: "#22f58a"
        }).setOrigin(0.5);
        const buyBtn = this.add.rectangle(0, 0, 156, 38, 1091704, 1).setStrokeStyle(2, 2291082, 1).setInteractive({ useHandCursor: true });
        const buyLabel = this.add.text(0, 0, "", {
          fontFamily: FONT_DISPLAY,
          fontSize: "14px",
          fontStyle: "bold",
          color: "#04121c"
        }).setOrigin(0.5);
        buyBtn.on("pointerdown", () => this.purchaseUpgrade(def.id));
        this.cards.push({ id: def.id, bg, nameText, descText, levelText, buyBtn, buyLabel });
      }
      this.backBtn = this.add.rectangle(0, 0, 170, 48, 1450573, 0.95).setStrokeStyle(2, 1894655, 0.9).setInteractive({ useHandCursor: true });
      this.backLabel = this.add.text(0, 0, "TITLE MENU", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#1ce8ff"
      }).setOrigin(0.5);
      this.backBtn.on("pointerdown", () => {
        gameAudio.playSfx("ui_click");
        this.scene.start("TitleScene", { trackId: this.returnTrackId });
      });
      this.raceBtn = this.add.rectangle(0, 0, 190, 48, 1091704, 1).setStrokeStyle(2, 2291082, 1).setInteractive({ useHandCursor: true });
      this.raceLabel = this.add.text(0, 0, "LAUNCH RACE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#04121c"
      }).setOrigin(0.5);
      this.raceBtn.on("pointerdown", () => {
        gameAudio.playSfx("ui_click");
        this.scene.start("RaceScene", { trackId: this.returnTrackId });
      });
      this.refreshUI();
      this.layout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    purchaseUpgrade(id) {
      const save = getSave();
      const def = UPGRADE_DEFS.find((u) => u.id === id);
      if (!def) return;
      const currentLvl = save.upgrades[id];
      if (currentLvl >= def.maxLevel) return;
      const cost = def.costs[currentLvl];
      if (save.atpCredits < cost) {
        gameAudio.playSfx("mismatch_buzz", { volume: 0.4 });
        return;
      }
      save.atpCredits -= cost;
      save.upgrades[id] = currentLvl + 1;
      void persistSave(save);
      gameAudio.playSfx("upgrade_buy");
      this.refreshUI();
    }
    refreshUI() {
      const save = getSave();
      this.creditsText.setText(`ATP CREDITS: ${save.atpCredits}`);
      for (const card of this.cards) {
        const def = UPGRADE_DEFS.find((u) => u.id === card.id);
        const lvl = save.upgrades[card.id];
        const pips = "\u25A0".repeat(lvl) + "\u25A1".repeat(def.maxLevel - lvl);
        card.levelText.setText(`LVL ${lvl}/${def.maxLevel}  ${pips}`);
        if (lvl >= def.maxLevel) {
          card.buyBtn.setFillStyle(2043735, 0.9);
          card.buyBtn.setStrokeStyle(2, 6059432, 0.7);
          card.buyLabel.setText("MAXED").setColor("#9ab3d9");
        } else {
          const cost = def.costs[lvl];
          const canAfford = save.atpCredits >= cost;
          card.buyBtn.setFillStyle(canAfford ? 1091704 : 2239562, 1);
          card.buyBtn.setStrokeStyle(2, canAfford ? 2291082 : 5596298, 1);
          card.buyLabel.setText(`UPGRADE \u2022 ${cost} ATP`).setColor(canAfford ? "#04121c" : "#8091b5");
        }
      }
      if (window.game) {
        window.game.state = {
          ...window.game.state,
          screen: "lab",
          atpCredits: save.atpCredits
        };
      }
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = h < 480 || w < 720;
      this.bgTile.setSize(w, h);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgTile.setTileScale(bgScale, bgScale);
      this.headerText.setPosition(w * 0.5, compact ? 34 : 52).setFontSize(compact ? "26px" : "36px");
      this.creditsText.setPosition(w * 0.5, compact ? 70 : 102).setFontSize(compact ? "14px" : "18px");
      const cols = 2;
      const gridW = Math.min(w - 32, 740);
      const gapX = compact ? 12 : 20;
      const gapY = compact ? 10 : 18;
      const cardW = Math.floor((gridW - gapX) / cols);
      const cardH = compact ? 104 : 148;
      const gridTop = compact ? 98 : 144;
      const startX = w * 0.5 - gridW * 0.5 + cardW * 0.5;
      this.cards.forEach((card, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = startX + col * (cardW + gapX);
        const cy = gridTop + cardH * 0.5 + row * (cardH + gapY);
        card.bg.setPosition(cx, cy).setSize(cardW, cardH);
        card.nameText.setPosition(cx, cy - cardH * 0.32).setFontSize(compact ? "14px" : "17px");
        card.descText.setPosition(cx, cy - cardH * 0.08).setFontSize(compact ? "11px" : "13px").setWordWrapWidth(cardW - 20);
        card.levelText.setPosition(cx, cy + cardH * 0.12).setFontSize(compact ? "11px" : "13px");
        card.buyBtn.setPosition(cx, cy + cardH * 0.34).setSize(Math.min(cardW - 24, 174), compact ? 30 : 36);
        card.buyLabel.setPosition(cx, cy + cardH * 0.34).setFontSize(compact ? "12px" : "14px");
      });
      const footerY = Math.min(h - (compact ? 28 : 44), gridTop + cardH * 2 + gapY + (compact ? 38 : 54));
      this.backBtn.setPosition(w * 0.5 - 102, footerY).setSize(166, compact ? 42 : 48);
      this.backLabel.setPosition(this.backBtn.x, footerY);
      this.raceBtn.setPosition(w * 0.5 + 102, footerY).setSize(186, compact ? 42 : 48);
      this.raceLabel.setPosition(this.raceBtn.x, footerY);
    }
    update(_time, delta) {
      this.bgTile.tilePositionX += Math.min(delta, 50) / 1e3 * 35;
    }
  };

  // src/scenes/MitosisScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var MITOSIS_STAGES = [
    { frame: 0, title: "METAPHASE", sub: "Replicated sister chromatids align at the metaphase plate!" },
    { frame: 1, title: "ANAPHASE", sub: "Spindle fibers separate twin chromosomes to opposite poles!" },
    { frame: 2, title: "CYTOKINESIS COMPLETE!", sub: "Two genetically identical daughter cells formed!" }
  ];
  var MitosisScene = class extends import_phaser3.default.Scene {
    result;
    bgTile;
    cellSprite;
    stageTitle;
    stageSub;
    statsPanel;
    statsText;
    nextBtn;
    nextLabel;
    labBtn;
    labLabel;
    replayBtn;
    replayLabel;
    stageIdx = 0;
    stageTimer = 0;
    emitters = [];
    constructor() {
      super({ key: "MitosisScene" });
    }
    init(data) {
      this.stageIdx = 0;
      this.stageTimer = 0;
      this.result = data?.result ?? {
        trackId: 1,
        won: true,
        reason: "completed",
        score: 1200,
        elapsedMs: 24500,
        matchedCount: 24,
        mismatchCount: 1,
        stitchesCount: 3,
        maxCombo: 12,
        atpEarned: 140,
        isNewBestTime: true
      };
    }
    create() {
      const { width, height } = this.scale;
      this.emitters = [];
      this.bgTile = this.add.tileSprite(0, 0, width, height, "bio_bg").setOrigin(0, 0);
      this.cellSprite = this.add.sprite(width * 0.5, height * 0.34, "mitosis_cell", 0);
      this.stageTitle = this.add.text(width * 0.5, height * 0.1, MITOSIS_STAGES[0].title, {
        fontFamily: FONT_DISPLAY,
        fontSize: "36px",
        fontStyle: "bold",
        color: "#22f58a",
        stroke: "#061229",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.stageSub = this.add.text(width * 0.5, height * 0.16, MITOSIS_STAGES[0].sub, {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        color: "#c7e5ff"
      }).setOrigin(0.5);
      this.statsPanel = this.add.rectangle(width * 0.5, height * 0.64, 560, 128, 661048, 0.92).setStrokeStyle(2, 1894655, 0.85);
      const totalAttempts = this.result.matchedCount + this.result.mismatchCount;
      const accuracy = totalAttempts > 0 ? Math.round(this.result.matchedCount / totalAttempts * 100) : 100;
      const bestBadge = this.result.isNewBestTime ? "  \u2605 NEW BEST!" : "";
      this.statsText = this.add.text(
        width * 0.5,
        height * 0.64,
        [
          `TRACK ${this.result.trackId} COMPLETE   \u2022   TIME: ${formatTimeMs(this.result.elapsedMs)}${bestBadge}`,
          `SCORE: ${this.result.score}   \u2022   ACCURACY: ${accuracy}%   \u2022   MAX COMBO: ${this.result.maxCombo}x`,
          `OKAZAKI STITCHES: ${this.result.stitchesCount}   \u2022   ATP EARNED: +${this.result.atpEarned} ATP`
        ].join("\n"),
        {
          fontFamily: FONT_MONO,
          fontSize: "15px",
          color: "#e8f7ff",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const hasNext = this.result.trackId < TRACKS.length;
      this.nextBtn = this.add.rectangle(0, 0, 190, 48, 1091704, 1).setStrokeStyle(2, 2291082, 1).setInteractive({ useHandCursor: true });
      this.nextLabel = this.add.text(0, 0, hasNext ? "NEXT TRACK" : "TITLE MENU", {
        fontFamily: FONT_DISPLAY,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#04121c"
      }).setOrigin(0.5);
      this.nextBtn.on("pointerdown", () => {
        gameAudio.playSfx("ui_click");
        if (hasNext) {
          this.scene.start("RaceScene", { trackId: this.result.trackId + 1 });
        } else {
          this.scene.start("TitleScene", { trackId: this.result.trackId });
        }
      });
      this.labBtn = this.add.rectangle(0, 0, 176, 48, 1450573, 0.95).setStrokeStyle(2, 1894655, 0.9).setInteractive({ useHandCursor: true });
      this.labLabel = this.add.text(0, 0, "LAB UPGRADES", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#1ce8ff"
      }).setOrigin(0.5);
      this.labBtn.on("pointerdown", () => {
        gameAudio.playSfx("ui_click");
        this.scene.start("LabScene", {
          returnTrackId: Math.min(TRACKS.length, this.result.trackId + 1)
        });
      });
      this.replayBtn = this.add.rectangle(0, 0, 148, 48, 2496586, 0.95).setStrokeStyle(2, 16727206, 0.9).setInteractive({ useHandCursor: true });
      this.replayLabel = this.add.text(0, 0, "SPEED RUN", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ff96d0"
      }).setOrigin(0.5);
      this.replayBtn.on("pointerdown", () => {
        gameAudio.playSfx("ui_click");
        this.scene.start("RaceScene", { trackId: this.result.trackId });
      });
      const emitter = this.add.particles(width * 0.5, height * 0.34, "glow_dot", {
        speed: { min: 40, max: 160 },
        scale: { start: 0.7, end: 0 },
        alpha: { start: 0.9, end: 0 },
        lifespan: 900,
        tint: [1894655, 2291082, 16727206, 16758830],
        frequency: 90,
        quantity: 2
      });
      this.emitters.push(emitter);
      gameAudio.playSfx("mitosis_fanfare");
      this.layout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      const save = getSave();
      if (window.game) {
        window.game.state = {
          ...window.game.state,
          screen: "mitosis",
          score: this.result.score,
          trackId: this.result.trackId,
          progress: 1,
          elapsedMs: this.result.elapsedMs,
          atpCredits: save.atpCredits
        };
      }
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = h < 480 || w < 720;
      this.bgTile.setSize(w, h);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgTile.setTileScale(bgScale, bgScale);
      this.stageTitle.setPosition(w * 0.5, compact ? 30 : 48).setFontSize(compact ? "24px" : "36px");
      this.stageSub.setPosition(w * 0.5, compact ? 56 : 86).setFontSize(compact ? "12px" : "16px").setWordWrapWidth(w - 32);
      const cellY = compact ? h * 0.36 : h * 0.35;
      const cellScale = compact ? 0.3 : 0.46;
      this.cellSprite.setPosition(w * 0.5, cellY).setScale(cellScale);
      this.emitters.forEach((em) => em.setPosition(w * 0.5, cellY));
      const panelW = Math.min(w - 32, 620);
      const panelH = compact ? 92 : 122;
      const panelY = compact ? h * 0.66 : h * 0.66;
      this.statsPanel.setPosition(w * 0.5, panelY).setSize(panelW, panelH);
      this.statsText.setPosition(w * 0.5, panelY).setFontSize(compact ? "11px" : "15px");
      const btnY = compact ? h * 0.87 : h * 0.86;
      const btnH = compact ? 42 : 48;
      const gap = compact ? 10 : 16;
      const w1 = compact ? 148 : 186;
      const w2 = compact ? 144 : 176;
      const w3 = compact ? 124 : 150;
      const totalW = w1 + w2 + w3 + gap * 2;
      const x1 = w * 0.5 - totalW * 0.5 + w1 * 0.5;
      const x2 = x1 + w1 * 0.5 + gap + w2 * 0.5;
      const x3 = x2 + w2 * 0.5 + gap + w3 * 0.5;
      this.nextBtn.setPosition(x1, btnY).setSize(w1, btnH);
      this.nextLabel.setPosition(x1, btnY).setFontSize(compact ? "14px" : "17px");
      this.labBtn.setPosition(x2, btnY).setSize(w2, btnH);
      this.labLabel.setPosition(x2, btnY).setFontSize(compact ? "13px" : "16px");
      this.replayBtn.setPosition(x3, btnY).setSize(w3, btnH);
      this.replayLabel.setPosition(x3, btnY).setFontSize(compact ? "13px" : "16px");
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.bgTile.tilePositionX += dt * 42;
      this.stageTimer += dt;
      const baseScale = this.scale.height < 480 ? 0.3 : 0.46;
      this.cellSprite.setScale(baseScale * (1 + Math.sin(this.stageTimer * 4) * 0.04));
      if (this.stageIdx < MITOSIS_STAGES.length - 1 && this.stageTimer > 1.35) {
        this.stageTimer = 0;
        this.stageIdx += 1;
        const st = MITOSIS_STAGES[this.stageIdx];
        this.cellSprite.setFrame(st.frame);
        this.stageTitle.setText(st.title);
        this.stageSub.setText(st.sub);
        gameAudio.playSfx("pair_combo", { rate: 1 + this.stageIdx * 0.12 });
      }
    }
  };

  // src/scenes/RaceScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var RaceScene = class extends import_phaser4.default.Scene {
    track;
    nodes = [];
    nodeVisuals = /* @__PURE__ */ new Map();
    // Core simulation state
    cartWorldX = 120;
    cartSpeed = 220;
    cartStunTimer = 0;
    cartFlashTimer = 0;
    proofreaderDist = 230;
    proofreaderLunge = 0;
    activeNodeIndex = 0;
    finishWorldX = 4e3;
    score = 0;
    combo = 0;
    maxCombo = 0;
    matchedCount = 0;
    mismatchCount = 0;
    stitchesCount = 0;
    lives = 3;
    elapsedMs = 0;
    mitosisRemainingSec = 60;
    pulseCharge = 0;
    // 0..100
    surgeTimer = 0;
    echoCharges = 0;
    echoCooldown = 0;
    // Fork collapse dynamic turbulence
    forkCollapseTimer = 0;
    nextForkCollapseAt = 16;
    waveTime = 0;
    cameraShake = 0;
    pulseWaveRadius = -1;
    pulseWaveAlpha = 0;
    ligaseBeamTimer = 0;
    ligaseBeamTargetX = 0;
    ligaseBeamTargetY = 0;
    isPaused = false;
    isEnded = false;
    prevGamepadButtons = [];
    // Visual layers
    bgTile;
    midTile;
    trackGfx;
    fxGfx;
    nodesLayer;
    cartSprite;
    echoSprite;
    helicaseSprite;
    proofreaderSprite;
    thrusterEmitter;
    // HUD elements
    hudTopBar;
    trackLabel;
    timerText;
    mitosisText;
    scoreText;
    comboText;
    progressBg;
    progressFill;
    statusBanner;
    targetPromptText;
    laggingLabel;
    leadingLabel;
    pauseBtn;
    pauseBtnText;
    muteBtn;
    muteBtnText;
    // Bottom touch/click control dock
    dockBg;
    controlButtons = [];
    // Overlay for pause / game over
    overlayGroup;
    overlayDim;
    overlayBox;
    overlayTitle;
    overlayBody;
    overlayBtn1;
    overlayBtn1Text;
    overlayBtn2;
    overlayBtn2Text;
    overlayBtn3;
    overlayBtn3Text;
    popups = [];
    bannerTimer = 0;
    constructor() {
      super({ key: "RaceScene" });
    }
    init(data) {
      const id = data?.trackId ?? 1;
      this.track = TRACKS[Math.max(0, Math.min(TRACKS.length - 1, id - 1))];
      this.nodes = [];
      this.nodeVisuals = /* @__PURE__ */ new Map();
      this.popups = [];
      this.controlButtons = [];
      this.cartWorldX = 120;
      this.cartSpeed = this.getTargetBaseSpeed();
      this.cartStunTimer = 0;
      this.cartFlashTimer = 0;
      this.proofreaderDist = 240;
      this.proofreaderLunge = 0;
      this.activeNodeIndex = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.matchedCount = 0;
      this.mismatchCount = 0;
      this.stitchesCount = 0;
      this.lives = 3;
      this.elapsedMs = 0;
      this.mitosisRemainingSec = this.track.mitosisLimitSec;
      this.pulseCharge = 25;
      this.surgeTimer = 0;
      this.echoCharges = 0;
      this.echoCooldown = 0;
      this.forkCollapseTimer = 0;
      this.nextForkCollapseAt = 13;
      this.waveTime = 0;
      this.cameraShake = 0;
      this.pulseWaveRadius = -1;
      this.pulseWaveAlpha = 0;
      this.ligaseBeamTimer = 0;
      this.bannerTimer = 0;
      this.isPaused = false;
      this.isEnded = false;
      this.prevGamepadButtons = [];
    }
    getTargetBaseSpeed() {
      const upg = getSave().upgrades;
      return this.track.baseSpeed * (1 + upg.speedBoost * 0.12);
    }
    buildTrackNodes() {
      let seed = this.track.id * 9301 + 49297;
      const rand = () => {
        seed = seed * 16807 % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const powerups = ["surge", "echo", "pulse"];
      let pIdx = 0;
      for (let i = 0; i < this.track.nodeCount; i++) {
        const worldX = START_TRACK_X + i * NODE_SPACING_X;
        if (i > 3 && i % this.track.powerupInterval === 0 && i < this.track.nodeCount - 2) {
          this.nodes.push({
            index: i,
            worldX,
            kind: "powerup",
            powerupType: powerups[pIdx % powerups.length],
            resolved: false,
            failed: false
          });
          pIdx += 1;
          continue;
        }
        if (i > 2 && i % this.track.okazakiInterval === 0) {
          this.nodes.push({
            index: i,
            worldX,
            kind: "okazaki",
            resolved: false,
            failed: false
          });
          continue;
        }
        if (i > 4 && this.track.uvChance > 0 && rand() < this.track.uvChance) {
          this.nodes.push({
            index: i,
            worldX,
            kind: "uv",
            resolved: false,
            failed: false
          });
          continue;
        }
        const templateBase = BASE_LETTERS[Math.floor(rand() * 4)];
        this.nodes.push({
          index: i,
          worldX,
          kind: "base",
          templateBase,
          expectedBase: COMPLEMENT_MAP[templateBase],
          resolved: false,
          failed: false
        });
      }
      this.finishWorldX = START_TRACK_X + this.track.nodeCount * NODE_SPACING_X + 120;
    }
    create() {
      const { width, height } = this.scale;
      this.buildTrackNodes();
      this.bgTile = this.add.tileSprite(0, 0, width, height, "bio_bg").setOrigin(0, 0);
      this.midTile = this.add.tileSprite(0, 0, width, height, "bio_mid_parallax").setOrigin(0, 0).setAlpha(0.42);
      this.trackGfx = this.add.graphics();
      this.nodesLayer = this.add.container(0, 0);
      this.createNodeVisuals();
      this.thrusterEmitter = this.add.particles(0, 0, "glow_dot", {
        speedX: { min: -220, max: -90 },
        speedY: { min: -28, max: 28 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.85, end: 0 },
        lifespan: 320,
        tint: [1894655, 2291082],
        frequency: 30,
        quantity: 1
      });
      this.helicaseSprite = this.add.sprite(0, 0, "helicase_unzipper_anim");
      this.helicaseSprite.play("helicase_spin");
      this.proofreaderSprite = this.add.sprite(0, 0, "proofreader_drone");
      this.echoSprite = this.add.sprite(0, 0, "polymerase_cart").setTint(1894655).setAlpha(0).setVisible(false);
      this.cartSprite = this.add.sprite(0, 0, "polymerase_cart_anim");
      this.cartSprite.play("cart_cruise");
      this.fxGfx = this.add.graphics();
      this.createHud();
      this.createControlDock();
      this.createOverlay();
      this.bindKeyboard();
      this.layout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.unbindKeyboard();
      });
      this.showBanner(`${this.track.name} \u2014 UNZIP & MATCH 5' \u2192 3'!`, "#1ce8ff", 2.2);
      this.renderWorld();
      this.publishState();
    }
    createNodeVisuals() {
      for (const node of this.nodes) {
        const container = this.add.container(0, 0);
        const vis = { container };
        if (node.kind === "base" && node.templateBase) {
          const info = BASE_COLORS[node.templateBase];
          const tileBg = this.add.rectangle(0, 0, 50, 50, info.dark, 0.96).setStrokeStyle(3, info.hex, 1);
          const letterText = this.add.text(0, 0, node.templateBase, {
            fontFamily: FONT_DISPLAY,
            fontSize: "26px",
            fontStyle: "bold",
            color: info.css
          }).setOrigin(0.5);
          const expInfo = BASE_COLORS[node.expectedBase];
          const pairedBg = this.add.rectangle(0, -56, 44, 40, expInfo.dark, 0.95).setStrokeStyle(2, expInfo.hex, 1).setVisible(false);
          const pairedText = this.add.text(0, -56, node.expectedBase, {
            fontFamily: FONT_DISPLAY,
            fontSize: "22px",
            fontStyle: "bold",
            color: expInfo.css
          }).setOrigin(0.5).setVisible(false);
          container.add([tileBg, letterText, pairedBg, pairedText]);
          vis.tileBg = tileBg;
          vis.letterText = letterText;
          vis.pairedBg = pairedBg;
          vis.pairedText = pairedText;
        } else if (node.kind === "okazaki") {
          const tileBg = this.add.rectangle(0, 0, 86, 42, 2888271, 0.94).setStrokeStyle(3, 16758830, 1);
          const tagText = this.add.text(0, 0, "OKAZAKI\nGAP", {
            fontFamily: FONT_DISPLAY,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#ffb82e",
            align: "center"
          }).setOrigin(0.5);
          container.add([tileBg, tagText]);
          vis.tileBg = tileBg;
          vis.tagText = tagText;
        } else if (node.kind === "uv") {
          const sprite = this.add.sprite(0, 0, "uv_hazard").setScale(0.28);
          const tagText = this.add.text(0, -40, "UV BURST", {
            fontFamily: FONT_MONO,
            fontSize: "11px",
            color: "#ff66e0",
            backgroundColor: "#1b0830cc",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          container.add([sprite, tagText]);
          vis.sprite = sprite;
          vis.tagText = tagText;
        } else if (node.kind === "powerup" && node.powerupType) {
          const frame = node.powerupType === "surge" ? 0 : node.powerupType === "echo" ? 1 : 2;
          const label = node.powerupType === "surge" ? "ATP SURGE" : node.powerupType === "echo" ? "ECHO BOT" : "PULSE CORE";
          const col = node.powerupType === "surge" ? "#22f58a" : node.powerupType === "echo" ? "#1ce8ff" : "#ff66d9";
          const sprite = this.add.sprite(0, 0, "powerup_orbs", frame).setScale(0.26);
          const tagText = this.add.text(0, -38, label, {
            fontFamily: FONT_MONO,
            fontSize: "11px",
            color: col,
            backgroundColor: "#091532cc",
            padding: { x: 4, y: 2 }
          }).setOrigin(0.5);
          container.add([sprite, tagText]);
          vis.sprite = sprite;
          vis.tagText = tagText;
        }
        this.nodesLayer.add(container);
        this.nodeVisuals.set(node.index, vis);
      }
    }
    createHud() {
      this.hudTopBar = this.add.rectangle(0, 0, 1280, 56, 462116, 0.88).setOrigin(0, 0);
      this.trackLabel = this.add.text(0, 0, `${this.track.name}`, {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#1ce8ff"
      }).setOrigin(0, 0.5);
      this.progressBg = this.add.rectangle(0, 0, 180, 10, 1385290, 1).setOrigin(0, 0.5).setStrokeStyle(1, 1894655, 0.55);
      this.progressFill = this.add.rectangle(0, 0, 0, 8, 2291082, 1).setOrigin(0, 0.5);
      this.timerText = this.add.text(0, 0, "00:00.00", {
        fontFamily: FONT_MONO,
        fontSize: "16px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.mitosisText = this.add.text(0, 0, `MITOSIS: ${this.mitosisRemainingSec.toFixed(1)}s`, {
        fontFamily: FONT_MONO,
        fontSize: "13px",
        color: "#ffb82e"
      }).setOrigin(0.5);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(1, 0.5);
      this.comboText = this.add.text(0, 0, "COMBO x0", {
        fontFamily: FONT_MONO,
        fontSize: "12px",
        color: "#22f58a"
      }).setOrigin(1, 0.5);
      this.pauseBtn = this.add.rectangle(0, 0, 44, 34, 1187914, 0.95).setStrokeStyle(2, 1894655, 0.8).setInteractive({ useHandCursor: true });
      this.pauseBtnText = this.add.text(0, 0, "II", {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#e8f7ff"
      }).setOrigin(0.5);
      this.pauseBtn.on("pointerdown", () => this.togglePause());
      this.muteBtn = this.add.rectangle(0, 0, 44, 34, 1187914, 0.95).setStrokeStyle(2, 1894655, 0.8).setInteractive({ useHandCursor: true });
      this.muteBtnText = this.add.text(0, 0, gameAudio.isMuted() ? "M" : "\u266A", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#e8f7ff"
      }).setOrigin(0.5);
      this.muteBtn.on("pointerdown", () => {
        const muted = gameAudio.toggleMute();
        this.muteBtnText.setText(muted ? "M" : "\u266A");
      });
      this.statusBanner = this.add.text(0, 0, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "20px",
        fontStyle: "bold",
        color: "#1ce8ff",
        backgroundColor: "#07112ccc",
        padding: { x: 14, y: 5 }
      }).setOrigin(0.5).setVisible(false);
      this.targetPromptText = this.add.text(0, 0, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "#091532dd",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5);
      this.laggingLabel = this.add.text(0, 0, "3' \u2190 5' LAGGING", {
        fontFamily: FONT_MONO,
        fontSize: "11px",
        color: "#ff7ec4",
        backgroundColor: "#1a0928cc",
        padding: { x: 6, y: 2 }
      }).setOrigin(0, 0.5);
      this.leadingLabel = this.add.text(0, 0, "5' \u2192 3' LEADING", {
        fontFamily: FONT_MONO,
        fontSize: "11px",
        color: "#4cf0ff",
        backgroundColor: "#071d36cc",
        padding: { x: 6, y: 2 }
      }).setOrigin(0, 0.5);
    }
    createControlDock() {
      this.dockBg = this.add.rectangle(0, 0, 1280, 96, 396322, 0.92).setOrigin(0, 1).setStrokeStyle(2, 1894655, 0.35);
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const specs = [
        {
          id: "A",
          main: "A",
          sub: isCoarse ? "ADENINE" : "KEY A / 1",
          color: BASE_COLORS.A.hex,
          dark: BASE_COLORS.A.dark,
          action: () => this.handleBaseInput("A")
        },
        {
          id: "T",
          main: "T",
          sub: isCoarse ? "THYMINE" : "KEY S / 2",
          color: BASE_COLORS.T.hex,
          dark: BASE_COLORS.T.dark,
          action: () => this.handleBaseInput("T")
        },
        {
          id: "C",
          main: "C",
          sub: isCoarse ? "CYTOSINE" : "KEY D / 3",
          color: BASE_COLORS.C.hex,
          dark: BASE_COLORS.C.dark,
          action: () => this.handleBaseInput("C")
        },
        {
          id: "G",
          main: "G",
          sub: isCoarse ? "GUANINE" : "KEY F / 4",
          color: BASE_COLORS.G.hex,
          dark: BASE_COLORS.G.dark,
          action: () => this.handleBaseInput("G")
        },
        {
          id: "STITCH",
          main: "STITCH",
          sub: isCoarse ? "LIGASE / UV" : "SPACE",
          color: 16758830,
          dark: 3876361,
          action: () => this.handleStitchInput()
        },
        {
          id: "PULSE",
          main: "PULSE 25%",
          sub: isCoarse ? "NOVA WAVE" : "KEY E",
          color: 16727206,
          dark: 3673139,
          action: () => this.handlePulseInput()
        }
      ];
      for (const sp of specs) {
        const bg = this.add.rectangle(0, 0, 120, 62, sp.dark, 0.96).setStrokeStyle(3, sp.color, 0.95).setInteractive({ useHandCursor: true });
        const mainText = this.add.text(0, 0, sp.main, {
          fontFamily: FONT_DISPLAY,
          fontSize: "22px",
          fontStyle: "bold",
          color: "#ffffff"
        }).setOrigin(0.5);
        const subText = this.add.text(0, 0, sp.sub, {
          fontFamily: FONT_MONO,
          fontSize: "10px",
          color: "#c9e6ff"
        }).setOrigin(0.5);
        bg.on("pointerdown", () => {
          gameAudio.unlockAndPlayBgm();
          this.flashButton(bg, sp.color, sp.dark);
          sp.action();
        });
        this.controlButtons.push({
          id: sp.id,
          bg,
          mainText,
          subText,
          baseColor: sp.color,
          darkColor: sp.dark
        });
      }
    }
    flashButton(bg, bright, dark) {
      bg.setFillStyle(bright, 0.65);
      this.time.delayedCall(100, () => {
        if (bg.scene) bg.setFillStyle(dark, 0.96);
      });
    }
    createOverlay() {
      this.overlayGroup = this.add.container(0, 0).setVisible(false).setDepth(50);
      this.overlayDim = this.add.rectangle(0, 0, 1280, 720, 263956, 0.78).setInteractive();
      this.overlayBox = this.add.rectangle(0, 0, 480, 290, 726584, 0.97).setStrokeStyle(3, 1894655, 0.95);
      this.overlayTitle = this.add.text(0, 0, "PAUSED", {
        fontFamily: FONT_DISPLAY,
        fontSize: "34px",
        fontStyle: "bold",
        color: "#1ce8ff"
      }).setOrigin(0.5);
      this.overlayBody = this.add.text(0, 0, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        color: "#cde7ff",
        align: "center"
      }).setOrigin(0.5);
      this.overlayBtn1 = this.add.rectangle(0, 0, 180, 44, 1091704, 1).setStrokeStyle(2, 2291082, 1).setInteractive({ useHandCursor: true });
      this.overlayBtn1Text = this.add.text(0, 0, "RESUME", {
        fontFamily: FONT_DISPLAY,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#04121c"
      }).setOrigin(0.5);
      this.overlayBtn2 = this.add.rectangle(0, 0, 150, 44, 1450573, 0.95).setStrokeStyle(2, 1894655, 0.9).setInteractive({ useHandCursor: true });
      this.overlayBtn2Text = this.add.text(0, 0, "LAB UPGRADES", {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#1ce8ff"
      }).setOrigin(0.5);
      this.overlayBtn3 = this.add.rectangle(0, 0, 130, 44, 2496586, 0.95).setStrokeStyle(2, 16727206, 0.9).setInteractive({ useHandCursor: true });
      this.overlayBtn3Text = this.add.text(0, 0, "TITLE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ff96d0"
      }).setOrigin(0.5);
      this.overlayBtn1.on("pointerdown", () => {
        gameAudio.playSfx("ui_click");
        if (this.isEnded) {
          this.scene.restart({ trackId: this.track.id });
        } else {
          this.togglePause();
        }
      });
      this.overlayBtn2.on("pointerdown", () => {
        gameAudio.playSfx("ui_click");
        this.scene.start("LabScene", { returnTrackId: this.track.id });
      });
      this.overlayBtn3.on("pointerdown", () => {
        gameAudio.playSfx("ui_click");
        this.scene.start("TitleScene", { trackId: this.track.id });
      });
      this.overlayGroup.add([
        this.overlayDim,
        this.overlayBox,
        this.overlayTitle,
        this.overlayBody,
        this.overlayBtn1,
        this.overlayBtn1Text,
        this.overlayBtn2,
        this.overlayBtn2Text,
        this.overlayBtn3,
        this.overlayBtn3Text
      ]);
    }
    onKeyDown = (ev) => {
      if (ev.repeat) return;
      gameAudio.unlockAndPlayBgm();
      const code = ev.code;
      if (code === "KeyP" || code === "Escape") {
        if (!this.isEnded) this.togglePause();
        return;
      }
      if (code === "KeyM") {
        const muted = gameAudio.toggleMute();
        this.muteBtnText.setText(muted ? "M" : "\u266A");
        return;
      }
      if (this.isPaused || this.isEnded) return;
      if (code === "KeyA" || code === "Digit1") this.pressButtonAndHandle("A");
      else if (code === "KeyS" || code === "Digit2") this.pressButtonAndHandle("T");
      else if (code === "KeyD" || code === "Digit3") this.pressButtonAndHandle("C");
      else if (code === "KeyF" || code === "Digit4") this.pressButtonAndHandle("G");
      else if (code === "Space" || code === "Digit5") {
        ev.preventDefault();
        this.pressButtonAndHandle("STITCH");
      } else if (code === "KeyE" || code === "KeyQ" || code === "ShiftLeft" || code === "ShiftRight") {
        this.pressButtonAndHandle("PULSE");
      }
    };
    pressButtonAndHandle(id) {
      const btn = this.controlButtons.find((b) => b.id === id);
      if (btn) this.flashButton(btn.bg, btn.baseColor, btn.darkColor);
      if (id === "A" || id === "T" || id === "C" || id === "G") {
        this.handleBaseInput(id);
      } else if (id === "STITCH") {
        this.handleStitchInput();
      } else if (id === "PULSE") {
        this.handlePulseInput();
      }
    }
    bindKeyboard() {
      window.addEventListener("keydown", this.onKeyDown);
    }
    unbindKeyboard() {
      window.removeEventListener("keydown", this.onKeyDown);
    }
    togglePause() {
      if (this.isEnded) return;
      this.isPaused = !this.isPaused;
      this.overlayTitle.setText("RACE PAUSED").setColor("#1ce8ff");
      this.overlayBody.setText(
        `Track: ${this.track.name}
Match A\u2194T & C\u2194G on the 5'\u21923' Leading Strand
Stitch Okazaki Gaps & Clear UV Bursts with SPACE`
      );
      this.overlayBtn1Text.setText("RESUME");
      this.overlayGroup.setVisible(this.isPaused);
      this.publishState();
    }
    handleBaseInput(base) {
      if (this.isPaused || this.isEnded) return;
      const node = this.getNextActionableNode();
      if (!node) return;
      const dist = node.worldX - this.cartWorldX;
      if (dist > 340) {
        this.spawnPopup(this.getCartScreenX() + 40, this.getCartScreenY() - 46, "TOO FAR!", "#94b8db");
        return;
      }
      if (node.kind !== "base") {
        this.spawnPopup(
          this.getCartScreenX() + 30,
          this.getCartScreenY() - 48,
          node.kind === "okazaki" ? "USE LIGASE [SPACE]!" : "CLEAR UV [SPACE]!",
          "#ffb82e"
        );
        return;
      }
      if (base === node.expectedBase) {
        this.resolveBaseSuccess(node, false);
      } else {
        this.triggerProofreaderPenalty(node, base);
      }
    }
    handleStitchInput() {
      if (this.isPaused || this.isEnded) return;
      const node = this.getNextActionableNode();
      if (!node) return;
      const upg = getSave().upgrades;
      const windowRange = 320 * (1 + upg.ligaseWindow * 0.25);
      const dist = node.worldX - this.cartWorldX;
      if (dist > windowRange) {
        this.spawnPopup(this.getCartScreenX() + 30, this.getCartScreenY() - 46, "APPROACH GAP!", "#ffb82e");
        return;
      }
      if (node.kind === "okazaki") {
        node.resolved = true;
        this.stitchesCount += 1;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        const bonusPts = 220 + this.combo * 15 + upg.ligaseWindow * 40;
        this.score += bonusPts;
        this.addPulseCharge(16);
        this.cartSpeed = Math.max(this.cartSpeed, this.getTargetBaseSpeed() * 1.28);
        this.proofreaderDist = Math.min(280, this.proofreaderDist + 24);
        const vis = this.nodeVisuals.get(node.index);
        if (vis?.tileBg && vis.tagText) {
          vis.tileBg.setFillStyle(741170, 0.95).setStrokeStyle(3, 2291082, 1);
          vis.tagText.setText("LIGASE\nWELDED!").setColor("#22f58a");
        }
        this.ligaseBeamTimer = 0.28;
        this.ligaseBeamTargetX = this.worldToScreenX(node.worldX);
        this.ligaseBeamTargetY = this.getStrandY(node.worldX, "lagging");
        gameAudio.playSfx("ligase_stitch");
        this.spawnPopup(this.ligaseBeamTargetX, this.ligaseBeamTargetY - 26, `STITCHED! +${bonusPts}`, "#22f58a");
        this.advanceActiveNode();
        this.publishState();
        return;
      }
      if (node.kind === "uv") {
        node.resolved = true;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        const pts = 180 + this.combo * 10;
        this.score += pts;
        this.addPulseCharge(14);
        const vis = this.nodeVisuals.get(node.index);
        if (vis) vis.container.setVisible(false);
        this.ligaseBeamTimer = 0.22;
        this.ligaseBeamTargetX = this.worldToScreenX(node.worldX);
        this.ligaseBeamTargetY = this.getStrandY(node.worldX, "leading");
        gameAudio.playSfx("uv_clear");
        this.spawnPopup(this.ligaseBeamTargetX, this.ligaseBeamTargetY - 30, `UV CLEARED! +${pts}`, "#ff7ae6");
        this.advanceActiveNode();
        this.publishState();
        return;
      }
      this.spawnPopup(
        this.getCartScreenX() + 30,
        this.getCartScreenY() - 48,
        `MATCH ${node.templateBase} \u2192 ${node.expectedBase}!`,
        "#1ce8ff"
      );
    }
    handlePulseInput() {
      if (this.isPaused || this.isEnded) return;
      if (this.pulseCharge < 100) {
        this.spawnPopup(
          this.getCartScreenX(),
          this.getCartScreenY() - 56,
          `PULSE ${Math.floor(this.pulseCharge)}%`,
          "#ff66d9"
        );
        return;
      }
      this.pulseCharge = 0;
      this.pulseWaveRadius = 24;
      this.pulseWaveAlpha = 1;
      this.cameraShake = 0.32;
      this.proofreaderDist = Math.min(300, this.proofreaderDist + 110);
      let cleared = 0;
      for (let i = this.activeNodeIndex; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (n.resolved) continue;
        if (n.kind === "uv") {
          n.resolved = true;
          const vis = this.nodeVisuals.get(n.index);
          if (vis) vis.container.setVisible(false);
          this.score += 150;
          cleared += 1;
        } else if (cleared < 3 && n.worldX - this.cartWorldX < 620) {
          if (n.kind === "base") {
            this.resolveBaseSuccess(n, true);
            cleared += 1;
          } else if (n.kind === "okazaki") {
            n.resolved = true;
            this.stitchesCount += 1;
            const vis = this.nodeVisuals.get(n.index);
            if (vis?.tileBg && vis.tagText) {
              vis.tileBg.setFillStyle(741170, 0.95).setStrokeStyle(3, 2291082, 1);
              vis.tagText.setText("PULSE\nWELDED").setColor("#22f58a");
            }
            this.score += 200;
            cleared += 1;
          }
        }
      }
      this.advanceActiveNode();
      gameAudio.playSfx("pulse_blast");
      this.showBanner("MOLECULAR PULSE NOVA!", "#ff66d9", 1.5);
      this.publishState();
    }
    resolveBaseSuccess(node, byEcho) {
      node.resolved = true;
      node.resolvedByEcho = byEcho;
      this.matchedCount += 1;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const surgeMult = this.surgeTimer > 0 ? 1.5 : 1;
      const pts = Math.round((100 + Math.min(this.combo, 20) * 15) * surgeMult);
      this.score += pts;
      if (!byEcho) {
        this.addPulseCharge(11);
        if (this.combo > 0 && this.combo % 10 === 0) {
          this.triggerSpeedSurge(3.2);
        }
      }
      this.cartSpeed = Math.max(this.cartSpeed, this.getTargetBaseSpeed() * (1.1 + Math.min(this.combo, 12) * 0.025));
      this.proofreaderDist = Math.min(285, this.proofreaderDist + 14);
      const vis = this.nodeVisuals.get(node.index);
      if (vis?.pairedBg && vis.pairedText) {
        vis.pairedBg.setVisible(true);
        vis.pairedText.setVisible(true);
      }
      const sx = this.worldToScreenX(node.worldX);
      const sy = this.getStrandY(node.worldX, "leading");
      const col = BASE_COLORS[node.expectedBase].css;
      if (byEcho) {
        gameAudio.playSfx("pair_ok", { rate: 1.25 });
        this.spawnPopup(sx, sy - 70, `ECHO ${node.templateBase}-${node.expectedBase} +${pts}`, "#1ce8ff");
      } else if (this.combo >= 5 && this.combo % 5 === 0) {
        gameAudio.playSfx("pair_combo", { rate: 1 + Math.min(this.combo, 15) * 0.02 });
        this.spawnPopup(sx, sy - 74, `${this.combo}x COMBO! +${pts}`, "#22f58a");
      } else {
        gameAudio.playSfx("pair_ok", { rate: 0.96 + Math.min(this.combo, 12) * 0.03 });
        this.spawnPopup(sx, sy - 70, `${node.templateBase}-${node.expectedBase} +${pts}`, col);
      }
      this.advanceActiveNode();
      this.publishState();
    }
    triggerProofreaderPenalty(node, pressed) {
      const upg = getSave().upgrades;
      const resist = 1 - upg.backtrackResist * 0.25;
      this.mismatchCount += 1;
      this.combo = 0;
      this.cartStunTimer = 0.55 * resist;
      this.cartFlashTimer = 0.45;
      this.cameraShake = 0.26;
      this.proofreaderLunge = 1;
      const knockback = 125 * resist;
      this.cartWorldX = Math.max(80, this.cartWorldX - knockback);
      this.cartSpeed = this.getTargetBaseSpeed() * 0.35;
      this.proofreaderDist = Math.max(48, this.proofreaderDist - 42 * resist);
      gameAudio.playSfx("mismatch_buzz");
      this.showBanner(
        `PROOFREADER BACKTRACK! ${node.templateBase} PAIRS WITH ${node.expectedBase} (NOT ${pressed})`,
        "#ff5277",
        1.7
      );
      this.spawnPopup(this.getCartScreenX(), this.getCartScreenY() - 62, "MISMATCH!", "#ff5277");
      this.publishState();
    }
    triggerSpeedSurge(durationBase) {
      const upg = getSave().upgrades;
      const dur = durationBase * (1 + upg.pulseCharge * 0.25);
      this.surgeTimer = Math.max(this.surgeTimer, dur);
      gameAudio.playSfx("surge_boost");
      this.showBanner("CELLULAR SPEED SURGE! +50% SCORE", "#22f58a", 1.4);
    }
    addPulseCharge(amount) {
      const upg = getSave().upgrades;
      const mult = 1 + upg.pulseCharge * 0.25;
      this.pulseCharge = Math.min(100, this.pulseCharge + amount * mult);
    }
    getNextActionableNode() {
      for (let i = this.activeNodeIndex; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (!n.resolved && n.kind !== "powerup") {
          return n;
        }
      }
      return null;
    }
    advanceActiveNode() {
      while (this.activeNodeIndex < this.nodes.length && this.nodes[this.activeNodeIndex].resolved) {
        this.activeNodeIndex += 1;
      }
    }
    showBanner(msg, color, durationSec) {
      this.statusBanner.setText(msg).setColor(color).setVisible(true);
      this.bannerTimer = durationSec;
    }
    spawnPopup(x, y, label, color) {
      const text = this.add.text(x, y, label, {
        fontFamily: FONT_DISPLAY,
        fontSize: "18px",
        fontStyle: "bold",
        color,
        stroke: "#050b1d",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(30);
      this.popups.push({ text, vy: -52, life: 0.78, maxLife: 0.78 });
    }
    finishRun(won, reason) {
      if (this.isEnded) return;
      this.isEnded = true;
      const save = getSave();
      const upg = save.upgrades;
      const speedBonus = won ? Math.round(this.mitosisRemainingSec * (22 + upg.speedBoost * 8)) : 0;
      const finalScore = this.score + speedBonus;
      const atpEarned = won ? Math.round(80 + this.track.id * 45 + this.stitchesCount * (12 + upg.ligaseWindow * 6) + this.maxCombo * 3) : Math.max(20, Math.round(this.matchedCount * 3));
      save.atpCredits += atpEarned;
      save.highScore = Math.max(save.highScore, finalScore);
      let isNewBestTime = false;
      if (won) {
        if (this.track.id >= save.unlockedTrack && save.unlockedTrack < TRACKS.length) {
          save.unlockedTrack = this.track.id + 1;
        }
        const prevBest = save.bestTimesMs[this.track.id];
        if (!prevBest || this.elapsedMs < prevBest) {
          save.bestTimesMs[this.track.id] = Math.round(this.elapsedMs);
          isNewBestTime = true;
        }
      }
      void persistSave(save);
      const result = {
        trackId: this.track.id,
        won,
        reason,
        score: finalScore,
        elapsedMs: Math.round(this.elapsedMs),
        matchedCount: this.matchedCount,
        mismatchCount: this.mismatchCount,
        stitchesCount: this.stitchesCount,
        maxCombo: this.maxCombo,
        atpEarned,
        isNewBestTime
      };
      if (won) {
        this.scene.start("MitosisScene", { result });
      } else {
        gameAudio.playSfx("mismatch_buzz", { volume: 0.85 });
        this.overlayTitle.setText(reason === "timeout" ? "MITOSIS BEGAN!" : "PROOFREADER INTERCEPT!").setColor("#ff5277");
        this.overlayBody.setText(
          `Replication halted at ${Math.round(this.getProgress() * 100)}%
Score: ${finalScore}  \u2022  Earned +${atpEarned} ATP Credits
Upgrade your Polymerase in the Bio-Lab or Retry!`
        );
        this.overlayBtn1Text.setText("RETRY TRACK");
        this.overlayGroup.setVisible(true);
        this.publishState();
      }
    }
    getProgress() {
      return import_phaser4.default.Math.Clamp(
        (this.cartWorldX - 120) / Math.max(1, this.finishWorldX - 120),
        0,
        1
      );
    }
    worldToScreenX(worldX) {
      const anchorX = this.scale.width * 0.27;
      return anchorX + (worldX - this.cartWorldX);
    }
    getCartScreenX() {
      return this.scale.width * 0.27;
    }
    getTrackCenterY() {
      const h = this.scale.height;
      const topSafe = 58;
      const dockH = h < 480 ? 78 : 96;
      return topSafe + (h - topSafe - dockH) * 0.54;
    }
    getStrandY(worldX, strand) {
      const centerY = this.getTrackCenterY();
      const h = this.scale.height;
      const maxSplit = Math.min(72, h * 0.145);
      const helicaseWorldX = this.cartWorldX + Math.min(420, this.scale.width * 0.44);
      const dx = worldX - helicaseWorldX;
      const turbulence = this.forkCollapseTimer > 0 ? 1.55 : 1;
      const waveAmp = Math.min(20, h * 0.038) * turbulence;
      const wave = Math.sin(worldX * 85e-4 - this.waveTime * 2.8) * waveAmp;
      if (dx > 0) {
        const twist = Math.sin(worldX * 0.017 - this.waveTime * 4.2) * (maxSplit * 0.62);
        return centerY + (strand === "leading" ? twist : -twist);
      }
      const openT = import_phaser4.default.Math.Clamp(-dx / 150, 0, 1);
      const split = openT * maxSplit;
      return strand === "leading" ? centerY + split + wave : centerY - split + wave * 0.7;
    }
    getCartScreenY() {
      return this.getStrandY(this.cartWorldX, "leading");
    }
    stepSimulation(dt) {
      if (this.isPaused || this.isEnded) return;
      this.waveTime += dt;
      this.elapsedMs += dt * 1e3;
      this.mitosisRemainingSec = Math.max(0, this.mitosisRemainingSec - dt);
      if (this.mitosisRemainingSec <= 0) {
        this.finishRun(false, "timeout");
        return;
      }
      if (this.cartStunTimer > 0) this.cartStunTimer = Math.max(0, this.cartStunTimer - dt);
      if (this.cartFlashTimer > 0) this.cartFlashTimer = Math.max(0, this.cartFlashTimer - dt);
      if (this.surgeTimer > 0) this.surgeTimer = Math.max(0, this.surgeTimer - dt);
      if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt);
      if (this.proofreaderLunge > 0) this.proofreaderLunge = Math.max(0, this.proofreaderLunge - dt * 2.5);
      if (this.ligaseBeamTimer > 0) this.ligaseBeamTimer = Math.max(0, this.ligaseBeamTimer - dt);
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) this.statusBanner.setVisible(false);
      }
      if (this.pulseWaveRadius >= 0) {
        this.pulseWaveRadius += dt * 1250;
        this.pulseWaveAlpha = Math.max(0, 1 - this.pulseWaveRadius / (this.scale.width * 0.95));
        if (this.pulseWaveAlpha <= 0) this.pulseWaveRadius = -1;
      }
      if (this.track.forkCollapseEnabled) {
        if (this.forkCollapseTimer > 0) {
          this.forkCollapseTimer = Math.max(0, this.forkCollapseTimer - dt);
        } else if (this.elapsedMs / 1e3 >= this.nextForkCollapseAt) {
          this.forkCollapseTimer = 4.2;
          this.nextForkCollapseAt = this.elapsedMs / 1e3 + 16;
          this.cameraShake = 0.28;
          gameAudio.playSfx("uv_warn");
          this.showBanner("FORK COLLAPSE! RAIL TURBULENCE SURGE!", "#ffb82e", 2);
        }
      }
      const baseSpeed = this.getTargetBaseSpeed();
      const surgeMult = this.surgeTimer > 0 ? 1.48 : 1;
      const collapseMult = this.forkCollapseTimer > 0 ? 1.18 : 1;
      const targetSpeed = this.cartStunTimer > 0 ? baseSpeed * 0.25 : baseSpeed * surgeMult * collapseMult;
      this.cartSpeed = import_phaser4.default.Math.Linear(this.cartSpeed, targetSpeed, Math.min(1, dt * 5));
      const nextNode = this.nodes[this.activeNodeIndex];
      let canAdvance = true;
      if (nextNode && !nextNode.resolved) {
        const dist = nextNode.worldX - this.cartWorldX;
        if (nextNode.kind === "powerup" && dist <= 46) {
          this.collectPowerUp(nextNode);
        } else if (nextNode.kind === "uv" && dist <= 34) {
          nextNode.resolved = true;
          nextNode.failed = true;
          const vis = this.nodeVisuals.get(nextNode.index);
          if (vis) vis.container.setVisible(false);
          this.combo = 0;
          this.cartStunTimer = 0.7;
          this.cartFlashTimer = 0.5;
          this.cameraShake = 0.35;
          this.proofreaderDist = Math.max(40, this.proofreaderDist - 55);
          gameAudio.playSfx("mismatch_buzz");
          this.showBanner("UV DAMAGE HIT! CLEAR WITH SPACE!", "#ff66e0", 1.6);
          this.advanceActiveNode();
        } else if ((nextNode.kind === "base" || nextNode.kind === "okazaki") && dist <= 56) {
          canAdvance = false;
          this.cartSpeed = 0;
          this.proofreaderDist -= dt * 36;
        }
      }
      if (this.echoCharges > 0) {
        this.echoCooldown = Math.max(0, this.echoCooldown - dt);
        const actionNode = this.getNextActionableNode();
        if (actionNode && actionNode.kind === "base" && actionNode.worldX - this.cartWorldX < 230 && this.echoCooldown <= 0) {
          this.echoCharges -= 1;
          this.echoCooldown = 0.25;
          this.resolveBaseSuccess(actionNode, true);
        }
      }
      if (canAdvance) {
        this.cartWorldX += this.cartSpeed * dt;
        this.proofreaderDist = Math.min(265, this.proofreaderDist + dt * 10);
      }
      if (this.proofreaderDist <= 28) {
        this.lives = Math.max(0, this.lives - 1);
        if (this.lives <= 0) {
          this.finishRun(false, "proofreader");
          return;
        } else {
          this.proofreaderDist = 175;
          this.cartFlashTimer = 0.45;
          this.cameraShake = 0.3;
          gameAudio.playSfx("mismatch_buzz");
          this.showBanner(`PROOFREADER WARNING! (${this.lives} SHIELD LEFT)`, "#ff5277", 1.5);
        }
      }
      if (this.cartWorldX >= this.finishWorldX) {
        this.finishRun(true, "completed");
        return;
      }
      this.bgTile.tilePositionX += this.cartSpeed * dt * 0.16;
      this.midTile.tilePositionX += this.cartSpeed * dt * 0.48;
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.life -= dt;
        p.text.y += p.vy * dt;
        p.text.setAlpha(Math.max(0, p.life / p.maxLife));
        if (p.life <= 0) {
          p.text.destroy();
          this.popups.splice(i, 1);
        }
      }
      this.renderWorld();
      this.updateHudText();
      this.publishState();
    }
    collectPowerUp(node) {
      node.resolved = true;
      const vis = this.nodeVisuals.get(node.index);
      if (vis) vis.container.setVisible(false);
      const sx = this.worldToScreenX(node.worldX);
      const sy = this.getStrandY(node.worldX, "leading");
      if (node.powerupType === "surge") {
        this.triggerSpeedSurge(4.5);
        this.spawnPopup(sx, sy - 46, "ATP SPEED SURGE!", "#22f58a");
      } else if (node.powerupType === "echo") {
        const bonus = getSave().upgrades.pulseCharge > 0 ? 1 : 0;
        this.echoCharges += 4 + bonus;
        gameAudio.playSfx("echo_spawn");
        this.showBanner("HELPER PROTEIN ECHO DEPLOYED!", "#1ce8ff", 1.5);
        this.spawnPopup(sx, sy - 46, `+${4 + bonus} AUTO-MATCHES`, "#1ce8ff");
      } else if (node.powerupType === "pulse") {
        this.addPulseCharge(50);
        gameAudio.playSfx("pair_combo", { rate: 1.2 });
        this.spawnPopup(sx, sy - 46, "+50% PULSE CHARGE!", "#ff66d9");
      }
      this.advanceActiveNode();
    }
    renderWorld() {
      const { width, height } = this.scale;
      const shakeX = this.cameraShake > 0 ? (Math.random() - 0.5) * 10 : 0;
      const shakeY = this.cameraShake > 0 ? (Math.random() - 0.5) * 10 : 0;
      this.trackGfx.clear();
      this.fxGfx.clear();
      const startWorld = this.cartWorldX - width * 0.35;
      const endWorld = this.cartWorldX + width * 0.85;
      const helicaseWorldX = this.cartWorldX + Math.min(420, width * 0.44);
      const rungStep = 28;
      const firstRung = Math.ceil(helicaseWorldX / rungStep) * rungStep;
      for (let wx = firstRung; wx < endWorld; wx += rungStep) {
        const sx = this.worldToScreenX(wx) + shakeX;
        const y1 = this.getStrandY(wx, "leading") + shakeY;
        const y2 = this.getStrandY(wx, "lagging") + shakeY;
        const col = BASE_COLORS[BASE_LETTERS[Math.abs(Math.floor(wx / rungStep)) % 4]].hex;
        this.trackGfx.lineStyle(3, col, 0.55);
        this.trackGfx.lineBetween(sx, y1, sx, y2);
      }
      this.trackGfx.lineStyle(10, 16727206, 0.16);
      this.strokeStrand(startWorld, endWorld, "lagging", shakeX, shakeY);
      this.trackGfx.lineStyle(4, 16727206, 0.88);
      this.strokeStrand(startWorld, endWorld, "lagging", shakeX, shakeY);
      this.trackGfx.lineStyle(12, 1894655, 0.2);
      this.strokeStrand(startWorld, endWorld, "leading", shakeX, shakeY);
      this.trackGfx.lineStyle(4, 1894655, 0.96);
      this.strokeStrand(startWorld, endWorld, "leading", shakeX, shakeY);
      const arrowStep = 115;
      const firstArrow = Math.floor(startWorld / arrowStep) * arrowStep;
      this.trackGfx.lineStyle(2.5, 2291082, 0.72);
      for (let wx = firstArrow; wx < helicaseWorldX - 30; wx += arrowStep) {
        const sx = this.worldToScreenX(wx) + shakeX;
        const sy = this.getStrandY(wx, "leading") + 22 + shakeY;
        this.trackGfx.lineBetween(sx - 10, sy - 5, sx + 4, sy);
        this.trackGfx.lineBetween(sx - 10, sy + 5, sx + 4, sy);
      }
      const finX = this.worldToScreenX(this.finishWorldX) + shakeX;
      if (finX > -80 && finX < width + 80) {
        const topY = this.getTrackCenterY() - 125 + shakeY;
        const botY = this.getTrackCenterY() + 125 + shakeY;
        this.trackGfx.lineStyle(6, 2291082, 0.9);
        this.trackGfx.lineBetween(finX, topY, finX, botY);
        this.trackGfx.lineStyle(16, 2291082, 0.22);
        this.trackGfx.lineBetween(finX, topY, finX, botY);
      }
      const nextAction = this.getNextActionableNode();
      for (const node of this.nodes) {
        const vis = this.nodeVisuals.get(node.index);
        if (!vis) continue;
        const sx = this.worldToScreenX(node.worldX) + shakeX;
        const inView = sx > -100 && sx < width + 100;
        if (!inView) {
          vis.container.setVisible(false);
          continue;
        }
        if ((node.kind === "uv" || node.kind === "powerup") && node.resolved) {
          vis.container.setVisible(false);
          continue;
        }
        const strand = node.kind === "okazaki" ? "lagging" : "leading";
        const sy = this.getStrandY(node.worldX, strand) + shakeY;
        vis.container.setVisible(true).setPosition(sx, sy);
        if (node.kind === "powerup") {
          vis.container.y += Math.sin(this.waveTime * 5 + node.index) * 6;
        }
        if (nextAction && node.index === nextAction.index) {
          const pulse = 1 + Math.sin(this.waveTime * 11) * 0.08;
          vis.container.setScale(pulse);
          const ringCol = node.kind === "base" ? BASE_COLORS[node.templateBase].hex : node.kind === "okazaki" ? 16758830 : 16738016;
          this.fxGfx.lineStyle(3, ringCol, 0.85);
          this.fxGfx.strokeCircle(sx, sy, 36 + Math.sin(this.waveTime * 10) * 4);
        } else {
          vis.container.setScale(1);
        }
      }
      const compact = height < 480;
      const cartX = this.getCartScreenX() + shakeX;
      const cartY = this.getStrandY(this.cartWorldX, "leading") + shakeY;
      const cartYNext = this.getStrandY(this.cartWorldX + 24, "leading") + shakeY;
      const cartAngle = Math.atan2(cartYNext - cartY, 24) * 0.45;
      this.cartSprite.setPosition(cartX, cartY - 12).setRotation(cartAngle).setScale(compact ? 0.24 : 0.31);
      if (this.cartFlashTimer > 0) {
        this.cartSprite.setTint(16729190).setTintMode(import_phaser4.default.TintModes.FILL);
      } else if (this.surgeTimer > 0) {
        this.cartSprite.setTint(2291082).setTintMode(import_phaser4.default.TintModes.MULTIPLY);
      } else {
        this.cartSprite.clearTint().setTintMode(import_phaser4.default.TintModes.MULTIPLY);
      }
      this.thrusterEmitter.setPosition(cartX - (compact ? 42 : 56), cartY - 8);
      if (this.echoCharges > 0) {
        const echoWorldX = this.cartWorldX + 108;
        const echoX = this.worldToScreenX(echoWorldX) + shakeX;
        const echoY = this.getStrandY(echoWorldX, "leading") - 14 + shakeY;
        this.echoSprite.setVisible(true).setPosition(echoX, echoY).setScale(compact ? 0.36 : 0.46).setAlpha(0.55 + Math.sin(this.waveTime * 12) * 0.15);
      } else {
        this.echoSprite.setVisible(false);
      }
      const heliX = this.worldToScreenX(helicaseWorldX) + shakeX;
      const heliY = this.getTrackCenterY() + shakeY;
      this.helicaseSprite.setPosition(heliX, heliY).setScale(compact ? 0.2 : 0.26);
      const prWorldX = this.cartWorldX - this.proofreaderDist + this.proofreaderLunge * 58;
      const prX = this.worldToScreenX(prWorldX) + shakeX;
      const prY = this.getStrandY(prWorldX, "leading") - 16 + Math.sin(this.waveTime * 7) * 5 + shakeY;
      this.proofreaderSprite.setPosition(prX, prY).setScale(compact ? 0.36 : 0.48);
      if (this.surgeTimer > 0) {
        this.fxGfx.lineStyle(2, 2291082, 0.45);
        for (let i = 0; i < 8; i++) {
          const ly = 70 + (i * 73 + this.waveTime * 40) % (height - 170);
          const lx = width - (this.waveTime * 950 + i * 230) % (width + 180);
          this.fxGfx.lineBetween(lx, ly, lx + 85, ly);
        }
      }
      if (this.ligaseBeamTimer > 0) {
        this.fxGfx.lineStyle(8, 16758830, 0.45);
        this.fxGfx.lineBetween(cartX + 28, cartY - 14, this.ligaseBeamTargetX, this.ligaseBeamTargetY);
        this.fxGfx.lineStyle(3, 16777215, 0.95);
        this.fxGfx.lineBetween(cartX + 28, cartY - 14, this.ligaseBeamTargetX, this.ligaseBeamTargetY);
      }
      if (this.pulseWaveRadius >= 0) {
        this.fxGfx.lineStyle(14, 16727206, this.pulseWaveAlpha * 0.5);
        this.fxGfx.strokeCircle(cartX, cartY, this.pulseWaveRadius);
        this.fxGfx.lineStyle(4, 16777215, this.pulseWaveAlpha);
        this.fxGfx.strokeCircle(cartX, cartY, this.pulseWaveRadius);
      }
    }
    strokeStrand(startWorld, endWorld, strand, shakeX, shakeY) {
      this.trackGfx.beginPath();
      const step = 20;
      let started = false;
      for (let wx = startWorld; wx <= endWorld; wx += step) {
        const sx = this.worldToScreenX(wx) + shakeX;
        const sy = this.getStrandY(wx, strand) + shakeY;
        if (!started) {
          this.trackGfx.moveTo(sx, sy);
          started = true;
        } else {
          this.trackGfx.lineTo(sx, sy);
        }
      }
      this.trackGfx.strokePath();
    }
    updateHudText() {
      const progress = this.getProgress();
      this.progressFill.width = this.progressBg.width * progress;
      this.timerText.setText(formatTimeMs(this.elapsedMs));
      this.mitosisText.setText(`MITOSIS: ${this.mitosisRemainingSec.toFixed(1)}s`).setColor(this.mitosisRemainingSec < 12 ? "#ff5277" : "#ffb82e");
      this.scoreText.setText(`SCORE ${this.score}`);
      this.comboText.setText(this.echoCharges > 0 ? `COMBO x${this.combo} \u2022 ECHO:${this.echoCharges}` : `COMBO x${this.combo}`).setColor(this.combo >= 10 ? "#ffb82e" : "#22f58a");
      const pulseBtn = this.controlButtons.find((b) => b.id === "PULSE");
      if (pulseBtn) {
        const ready = this.pulseCharge >= 100;
        pulseBtn.mainText.setText(ready ? "PULSE!" : `${Math.floor(this.pulseCharge)}%`);
        pulseBtn.bg.setStrokeStyle(3, ready ? 16777215 : 16727206, ready ? 1 : 0.65);
        pulseBtn.bg.setFillStyle(ready ? 12066169 : 3673139, 0.96);
      }
      const next = this.getNextActionableNode();
      if (!next) {
        this.targetPromptText.setText("SPRINT TO MITOSIS GATE!").setColor("#22f58a");
      } else if (next.kind === "base" && next.templateBase) {
        if (this.track.showPairHint) {
          this.targetPromptText.setText(`LEADING 5'\u21923': TEMPLATE ${next.templateBase}  \u2192  PRESS ${next.expectedBase}`).setColor(BASE_COLORS[next.expectedBase].css);
        } else {
          this.targetPromptText.setText(`LEADING 5'\u21923': MATCH TEMPLATE ${next.templateBase}`).setColor(BASE_COLORS[next.templateBase].css);
        }
      } else if (next.kind === "okazaki") {
        this.targetPromptText.setText("LAGGING 3'\u21905': OKAZAKI GAP  \u2192  STITCH [SPACE]").setColor("#ffb82e");
      } else if (next.kind === "uv") {
        this.targetPromptText.setText("HAZARD: UV DAMAGE BURST  \u2192  CLEAR [SPACE]").setColor("#ff66e0");
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const curr = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx) => Boolean(curr[idx] && !this.prevGamepadButtons[idx]);
      if (justPressed(0)) this.pressButtonAndHandle("A");
      if (justPressed(1)) this.pressButtonAndHandle("T");
      if (justPressed(2)) this.pressButtonAndHandle("C");
      if (justPressed(3)) this.pressButtonAndHandle("G");
      if (justPressed(5) || justPressed(7)) this.pressButtonAndHandle("STITCH");
      if (justPressed(4) || justPressed(6)) this.pressButtonAndHandle("PULSE");
      if (justPressed(9)) this.togglePause();
      this.prevGamepadButtons = curr;
    }
    publishState() {
      if (!window.game) return;
      window.game.state = {
        screen: this.isEnded ? "gameover" : "playing",
        score: this.score,
        lives: this.lives,
        trackId: this.track.id,
        combo: this.combo,
        progress: Number(this.getProgress().toFixed(3)),
        elapsedMs: Math.round(this.elapsedMs),
        mitosisRemainingSec: Number(this.mitosisRemainingSec.toFixed(2)),
        pulseCharge: Math.round(this.pulseCharge),
        atpCredits: getSave().atpCredits,
        player: {
          x: Math.round(this.cartWorldX),
          y: Math.round(this.getCartScreenY()),
          speed: Math.round(this.cartSpeed),
          surgeActive: this.surgeTimer > 0,
          echoCount: this.echoCharges
        }
      };
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = h < 480 || w < 720;
      this.bgTile.setSize(w, h);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgTile.setTileScale(bgScale, bgScale);
      this.midTile.setSize(w, h);
      this.midTile.setTileScale(bgScale, bgScale);
      const topH = compact ? 48 : 56;
      this.hudTopBar.setPosition(0, 0).setSize(w, topH);
      const leftPad = compact ? 54 : 22;
      this.trackLabel.setPosition(leftPad, topH * 0.33).setFontSize(compact ? "12px" : "15px");
      const progW = compact ? Math.min(130, w * 0.2) : Math.min(190, w * 0.22);
      this.progressBg.setPosition(leftPad, topH * 0.72).setSize(progW, 9);
      this.progressFill.setPosition(leftPad, topH * 0.72).setSize(progW * this.getProgress(), 7);
      this.timerText.setPosition(w * 0.5, topH * 0.32).setFontSize(compact ? "14px" : "17px");
      this.mitosisText.setPosition(w * 0.5, topH * 0.72).setFontSize(compact ? "11px" : "13px");
      const rightMargin = 14;
      this.muteBtn.setPosition(w - rightMargin - 22, topH * 0.5).setSize(40, 32);
      this.muteBtnText.setPosition(this.muteBtn.x, this.muteBtn.y);
      this.pauseBtn.setPosition(this.muteBtn.x - 48, topH * 0.5).setSize(40, 32);
      this.pauseBtnText.setPosition(this.pauseBtn.x, this.pauseBtn.y);
      const scoreRightX = this.pauseBtn.x - 32;
      this.scoreText.setPosition(scoreRightX, topH * 0.32).setFontSize(compact ? "13px" : "16px");
      this.comboText.setPosition(scoreRightX, topH * 0.72).setFontSize(compact ? "11px" : "12px");
      this.statusBanner.setPosition(w * 0.5, topH + (compact ? 22 : 30)).setFontSize(compact ? "14px" : "18px");
      const dockH = compact ? 74 : 92;
      this.dockBg.setPosition(0, h).setSize(w, dockH);
      this.targetPromptText.setPosition(w * 0.5, h - dockH - (compact ? 16 : 22)).setFontSize(compact ? "12px" : "15px");
      const centerY = this.getTrackCenterY();
      const maxSplit = Math.min(72, h * 0.145);
      this.laggingLabel.setPosition(14, centerY - maxSplit - (compact ? 22 : 28)).setFontSize(compact ? "10px" : "11px");
      this.leadingLabel.setPosition(14, centerY + maxSplit + (compact ? 24 : 30)).setFontSize(compact ? "10px" : "11px");
      const count = this.controlButtons.length;
      const maxDockW = Math.min(w - 24, 960);
      const gap = compact ? 6 : 12;
      const btnW = Math.floor((maxDockW - gap * (count - 1)) / count);
      const btnH = compact ? 54 : 64;
      const startX = w * 0.5 - maxDockW * 0.5 + btnW * 0.5;
      const btnY = h - dockH * 0.5;
      this.controlButtons.forEach((b, i) => {
        const cx = startX + i * (btnW + gap);
        b.bg.setPosition(cx, btnY).setSize(btnW, btnH);
        b.mainText.setPosition(cx, btnY - (compact ? 8 : 10)).setFontSize(compact ? b.id.length > 1 ? "13px" : "20px" : b.id.length > 1 ? "17px" : "24px");
        b.subText.setPosition(cx, btnY + (compact ? 14 : 17)).setFontSize(compact ? "9px" : "11px");
      });
      this.overlayDim.setPosition(w * 0.5, h * 0.5).setSize(w, h);
      const boxW = Math.min(w - 32, 500);
      const boxH = compact ? 230 : 280;
      this.overlayBox.setPosition(w * 0.5, h * 0.5).setSize(boxW, boxH);
      this.overlayTitle.setPosition(w * 0.5, h * 0.5 - boxH * 0.32).setFontSize(compact ? "24px" : "32px");
      this.overlayBody.setPosition(w * 0.5, h * 0.5 - boxH * 0.02).setFontSize(compact ? "13px" : "15px").setWordWrapWidth(boxW - 36);
      const obY = h * 0.5 + boxH * 0.31;
      const obH = compact ? 38 : 44;
      const obGap = 10;
      const bw1 = Math.floor((boxW - 40 - obGap * 2) * 0.38);
      const bw2 = Math.floor((boxW - 40 - obGap * 2) * 0.34);
      const bw3 = Math.floor((boxW - 40 - obGap * 2) * 0.28);
      const totalObW = bw1 + bw2 + bw3 + obGap * 2;
      const ox1 = w * 0.5 - totalObW * 0.5 + bw1 * 0.5;
      const ox2 = ox1 + bw1 * 0.5 + obGap + bw2 * 0.5;
      const ox3 = ox2 + bw2 * 0.5 + obGap + bw3 * 0.5;
      this.overlayBtn1.setPosition(ox1, obY).setSize(bw1, obH);
      this.overlayBtn1Text.setPosition(ox1, obY).setFontSize(compact ? "12px" : "15px");
      this.overlayBtn2.setPosition(ox2, obY).setSize(bw2, obH);
      this.overlayBtn2Text.setPosition(ox2, obY).setFontSize(compact ? "12px" : "14px");
      this.overlayBtn3.setPosition(ox3, obY).setSize(bw3, obH);
      this.overlayBtn3Text.setPosition(ox3, obY).setFontSize(compact ? "12px" : "14px");
    }
    update(_time, delta) {
      this.pollGamepad();
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser5.default.Scene {
    selectedTrackId = 1;
    bgTile;
    midTile;
    helixGfx;
    heroCart;
    heroHelicase;
    scrollT = 0;
    uiRoot;
    starting = false;
    trackCards = [];
    muteLabel;
    startBtnBg;
    labBtnBg;
    subtitleText;
    titleText;
    titleGlowText;
    badgeText;
    statsBarText;
    hintText;
    startBtnLabel;
    labBtnLabel;
    muteBtnBg;
    keyHintPanel;
    constructor() {
      super({ key: "TitleScene" });
    }
    init(data) {
      this.starting = false;
      const save = getSave();
      if (data?.trackId && data.trackId >= 1 && data.trackId <= TRACKS.length) {
        this.selectedTrackId = Math.min(data.trackId, save.unlockedTrack);
      } else {
        this.selectedTrackId = Math.min(this.selectedTrackId, save.unlockedTrack);
      }
    }
    create() {
      const { width, height } = this.scale;
      this.trackCards = [];
      this.bgTile = this.add.tileSprite(0, 0, width, height, "bio_bg").setOrigin(0, 0);
      this.midTile = this.add.tileSprite(0, 0, width, height, "bio_mid_parallax").setOrigin(0, 0).setAlpha(0.55);
      this.helixGfx = this.add.graphics();
      this.heroCart = this.add.sprite(width * 0.25, height * 0.56, "polymerase_cart_anim");
      this.heroCart.play("cart_cruise");
      this.heroHelicase = this.add.sprite(width * 0.72, height * 0.56, "helicase_unzipper_anim");
      this.heroHelicase.play("helicase_spin");
      this.uiRoot = this.add.container(0, 0);
      this.muteBtnBg = this.add.rectangle(0, 0, 108, 38, 726067, 0.88).setStrokeStyle(2, 1894655, 0.85).setInteractive({ useHandCursor: true });
      this.muteLabel = this.add.text(0, 0, gameAudio.isMuted() ? "SFX: OFF" : "SFX: ON", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e8f7ff"
      }).setOrigin(0.5);
      this.muteBtnBg.on("pointerdown", () => {
        const muted = gameAudio.toggleMute();
        this.muteLabel.setText(muted ? "SFX: OFF" : "SFX: ON");
        if (!muted) gameAudio.playSfx("ui_click");
      });
      this.uiRoot.add([this.muteBtnBg, this.muteLabel]);
      this.badgeText = this.add.text(0, 0, "DNA ZIPPER REPLICATION RACE  \u2022  5' \u2192 3'", {
        fontFamily: FONT_MONO,
        fontSize: "13px",
        color: "#22f58a",
        backgroundColor: "#091532cc",
        padding: { x: 12, y: 4 }
      }).setOrigin(0.5);
      this.titleGlowText = this.add.text(0, 0, "HELIX SPRINT RACE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "52px",
        fontStyle: "bold",
        color: "#1ce8ff"
      }).setOrigin(0.5).setAlpha(0.28);
      this.titleText = this.add.text(0, 0, "HELIX SPRINT RACE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "52px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#0d224f",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 0, "Match A\u2194T & C\u2194G on the Leading Strand \u2022 Stitch Okazaki Gaps with Ligase", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        color: "#b8dcf8"
      }).setOrigin(0.5);
      this.uiRoot.add([this.badgeText, this.titleGlowText, this.titleText, this.subtitleText]);
      this.keyHintPanel = this.add.container(0, 0);
      const pillW = 92;
      const pillGap = 10;
      const totalPillW = BASE_LETTERS.length * pillW + (BASE_LETTERS.length - 1) * pillGap;
      BASE_LETTERS.forEach((letter, idx) => {
        const info = BASE_COLORS[letter];
        const cx = -totalPillW * 0.5 + pillW * 0.5 + idx * (pillW + pillGap);
        const pill = this.add.rectangle(cx, 0, pillW, 32, info.dark, 0.92).setStrokeStyle(2, info.hex, 0.95);
        const txt = this.add.text(cx, 0, `${letter}  [${info.keyHint.split(" ")[0]}]`, {
          fontFamily: FONT_DISPLAY,
          fontSize: "14px",
          fontStyle: "bold",
          color: info.css
        }).setOrigin(0.5);
        this.keyHintPanel.add([pill, txt]);
      });
      this.uiRoot.add(this.keyHintPanel);
      const save = getSave();
      for (const track of TRACKS) {
        const unlocked = track.id <= save.unlockedTrack;
        const bg = this.add.rectangle(0, 0, 180, 74, unlocked ? 792636 : 659236, unlocked ? 0.9 : 0.72).setStrokeStyle(2, unlocked ? track.accentColor : 3885163, unlocked ? 0.85 : 0.5);
        if (unlocked) {
          bg.setInteractive({ useHandCursor: true });
          bg.on("pointerdown", () => {
            gameAudio.unlockAndPlayBgm();
            gameAudio.playSfx("ui_click");
            this.selectedTrackId = track.id;
            this.refreshTrackCards();
          });
        }
        const title = this.add.text(0, 0, unlocked ? track.name : `LOCKED ${track.id}`, {
          fontFamily: FONT_DISPLAY,
          fontSize: "14px",
          fontStyle: "bold",
          color: unlocked ? "#ffffff" : "#6f7c9e"
        }).setOrigin(0.5);
        const sub = this.add.text(0, 0, unlocked ? track.subtitle : `Clear Track ${track.id - 1}`, {
          fontFamily: FONT_DISPLAY,
          fontSize: "12px",
          color: unlocked ? "#9fd3f5" : "#566282"
        }).setOrigin(0.5);
        const bestMs = save.bestTimesMs[track.id];
        const best = this.add.text(0, 0, bestMs ? `BEST ${formatTimeMs(bestMs)}` : `${track.nodeCount} BP`, {
          fontFamily: FONT_MONO,
          fontSize: "11px",
          color: bestMs ? "#22f58a" : "#85a6cc"
        }).setOrigin(0.5);
        this.uiRoot.add([bg, title, sub, best]);
        this.trackCards.push({ id: track.id, bg, title, sub, best });
      }
      this.startBtnBg = this.add.rectangle(0, 0, 236, 54, 1091704, 1).setStrokeStyle(3, 2291082, 1).setInteractive({ useHandCursor: true });
      this.startBtnLabel = this.add.text(0, 0, "START RACE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#04121c"
      }).setOrigin(0.5);
      this.startBtnBg.on("pointerover", () => this.startBtnBg.setFillStyle(2291082, 1));
      this.startBtnBg.on("pointerout", () => this.startBtnBg.setFillStyle(1091704, 1));
      this.startBtnBg.on("pointerdown", () => this.startRace());
      this.labBtnBg = this.add.rectangle(0, 0, 196, 54, 1450573, 0.95).setStrokeStyle(2, 1894655, 0.95).setInteractive({ useHandCursor: true });
      this.labBtnLabel = this.add.text(0, 0, "LAB UPGRADES", {
        fontFamily: FONT_DISPLAY,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#1ce8ff"
      }).setOrigin(0.5);
      this.labBtnBg.on("pointerover", () => this.labBtnBg.setFillStyle(2176368, 1));
      this.labBtnBg.on("pointerout", () => this.labBtnBg.setFillStyle(1450573, 0.95));
      this.labBtnBg.on("pointerdown", () => {
        gameAudio.unlockAndPlayBgm();
        gameAudio.playSfx("ui_click");
        this.scene.start("LabScene", { returnTrackId: this.selectedTrackId });
      });
      this.statsBarText = this.add.text(0, 0, `ATP CREDITS: ${save.atpCredits}   \u2022   HIGH SCORE: ${save.highScore}`, {
        fontFamily: FONT_MONO,
        fontSize: "13px",
        color: "#ffb82e",
        backgroundColor: "#060c22cc",
        padding: { x: 12, y: 4 }
      }).setOrigin(0.5);
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.hintText = this.add.text(
        0,
        0,
        isCoarse ? "Tap A / T / C / G buttons to match base pairs \u2022 Tap STITCH on Okazaki gaps" : "Keys: A/S/D/F (or 1-4) for A/T/C/G  \u2022  SPACE: Ligase Stitch  \u2022  E: Molecular Pulse",
        {
          fontFamily: FONT_DISPLAY,
          fontSize: "13px",
          color: "#b8dcf8",
          backgroundColor: "#060c22cc",
          padding: { x: 12, y: 4 }
        }
      ).setOrigin(0.5);
      this.uiRoot.add([
        this.startBtnBg,
        this.startBtnLabel,
        this.labBtnBg,
        this.labBtnLabel,
        this.statsBarText,
        this.hintText
      ]);
      this.input.keyboard?.on("keydown-ENTER", this.startRace, this);
      this.input.keyboard?.on("keydown-SPACE", this.startRace, this);
      this.refreshTrackCards();
      this.layout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.input.keyboard?.off("keydown-ENTER", this.startRace, this);
        this.input.keyboard?.off("keydown-SPACE", this.startRace, this);
      });
      this.publishHandleState();
    }
    publishHandleState() {
      if (!window.game) return;
      const save = getSave();
      window.game.state = {
        screen: "title",
        score: save.highScore,
        lives: 3,
        trackId: this.selectedTrackId,
        combo: 0,
        progress: 0,
        elapsedMs: 0,
        mitosisRemainingSec: TRACKS[this.selectedTrackId - 1].mitosisLimitSec,
        pulseCharge: 0,
        atpCredits: save.atpCredits,
        player: { x: 0, y: 0, speed: 0, surgeActive: false, echoCount: 0 }
      };
    }
    startRace() {
      if (this.starting) return;
      this.starting = true;
      gameAudio.unlockAndPlayBgm();
      gameAudio.playSfx("ui_click");
      this.scene.start("RaceScene", { trackId: this.selectedTrackId });
    }
    refreshTrackCards() {
      const save = getSave();
      for (const card of this.trackCards) {
        const track = TRACKS[card.id - 1];
        const unlocked = card.id <= save.unlockedTrack;
        const selected = card.id === this.selectedTrackId;
        if (!unlocked) {
          card.bg.setFillStyle(659236, 0.72);
          card.bg.setStrokeStyle(2, 3885163, 0.45);
        } else if (selected) {
          card.bg.setFillStyle(1454440, 0.96);
          card.bg.setStrokeStyle(3, track.accentColor, 1);
        } else {
          card.bg.setFillStyle(792636, 0.88);
          card.bg.setStrokeStyle(2, track.accentColor, 0.55);
        }
      }
      this.publishHandleState();
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = h < 480 || w < 720;
      this.bgTile.setSize(w, h);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgTile.setTileScale(bgScale, bgScale);
      this.midTile.setSize(w, h);
      this.midTile.setTileScale(bgScale, bgScale);
      const cartScale = compact ? 0.24 : 0.34;
      const heliScale = compact ? 0.2 : 0.28;
      this.heroCart.setScale(cartScale);
      this.heroHelicase.setScale(heliScale);
      this.muteBtnBg.setPosition(w - 72, Math.max(28, h * 0.065));
      this.muteLabel.setPosition(this.muteBtnBg.x, this.muteBtnBg.y);
      const titleY = compact ? h * 0.16 : h * 0.165;
      const titleFont = compact ? "34px" : w < 900 ? "44px" : "54px";
      this.badgeText.setPosition(w * 0.5, titleY - (compact ? 30 : 44));
      this.badgeText.setFontSize(compact ? "11px" : "13px");
      this.titleGlowText.setPosition(w * 0.5, titleY + 2).setFontSize(titleFont);
      this.titleText.setPosition(w * 0.5, titleY).setFontSize(titleFont);
      this.subtitleText.setPosition(w * 0.5, titleY + (compact ? 28 : 42)).setFontSize(compact ? "13px" : "16px").setWordWrapWidth(w - 40);
      this.keyHintPanel.setPosition(w * 0.5, titleY + (compact ? 58 : 78));
      this.keyHintPanel.setScale(compact ? 0.85 : 1);
      const cardCount = this.trackCards.length;
      const maxRowW = Math.min(w - 32, 820);
      const cardGap = compact ? 8 : 14;
      const cardW = Math.floor((maxRowW - cardGap * (cardCount - 1)) / cardCount);
      const cardH = compact ? 58 : 74;
      const cardsY = compact ? h * 0.57 : h * 0.58;
      const startX = w * 0.5 - maxRowW * 0.5 + cardW * 0.5;
      this.trackCards.forEach((card, i) => {
        const cx = startX + i * (cardW + cardGap);
        card.bg.setPosition(cx, cardsY).setSize(cardW, cardH);
        card.title.setPosition(cx, cardsY - (compact ? 15 : 20)).setFontSize(compact ? "12px" : "14px");
        card.sub.setPosition(cx, cardsY + 1).setFontSize(compact ? "11px" : "12px");
        card.best.setPosition(cx, cardsY + (compact ? 17 : 22)).setFontSize(compact ? "10px" : "11px");
      });
      const btnY = compact ? h * 0.78 : h * 0.76;
      const btnH = compact ? 46 : 54;
      const startW = compact ? 196 : 236;
      const labW = compact ? 168 : 196;
      const gap = compact ? 14 : 22;
      const totalBtnW = startW + labW + gap;
      const startCx = w * 0.5 - totalBtnW * 0.5 + startW * 0.5;
      const labCx = startCx + startW * 0.5 + gap + labW * 0.5;
      this.startBtnBg.setPosition(startCx, btnY).setSize(startW, btnH);
      this.startBtnLabel.setPosition(startCx, btnY).setFontSize(compact ? "18px" : "22px");
      this.labBtnBg.setPosition(labCx, btnY).setSize(labW, btnH);
      this.labBtnLabel.setPosition(labCx, btnY).setFontSize(compact ? "15px" : "18px");
      this.statsBarText.setPosition(w * 0.5, compact ? h * 0.9 : h * 0.87).setFontSize(compact ? "12px" : "14px");
      this.hintText.setPosition(w * 0.5, compact ? h * 0.96 : h * 0.935).setFontSize(compact ? "11px" : "13px").setWordWrapWidth(w - 32);
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.scrollT += dt;
      this.bgTile.tilePositionX += dt * 48;
      this.midTile.tilePositionX += dt * 115;
      const { width, height } = this.scale;
      const centerY = height * 0.43;
      const amp = Math.min(44, height * 0.085);
      const freq = 0.011;
      const phase = this.scrollT * 3.4;
      this.helixGfx.clear();
      for (let x = 24; x < width; x += 36) {
        const y1 = centerY + Math.sin(x * freq - phase) * amp;
        const y2 = centerY - Math.sin(x * freq - phase) * amp;
        const color = BASE_COLORS[BASE_LETTERS[Math.floor(x / 36) % 4]].hex;
        this.helixGfx.lineStyle(2, color, 0.34);
        this.helixGfx.lineBetween(x, y1, x, y2);
      }
      this.helixGfx.lineStyle(4, 1894655, 0.55);
      this.helixGfx.beginPath();
      for (let x = 0; x <= width; x += 16) {
        const y = centerY + Math.sin(x * freq - phase) * amp;
        if (x === 0) this.helixGfx.moveTo(x, y);
        else this.helixGfx.lineTo(x, y);
      }
      this.helixGfx.strokePath();
      this.helixGfx.lineStyle(4, 16727206, 0.55);
      this.helixGfx.beginPath();
      for (let x = 0; x <= width; x += 16) {
        const y = centerY - Math.sin(x * freq - phase) * amp;
        if (x === 0) this.helixGfx.moveTo(x, y);
        else this.helixGfx.lineTo(x, y);
      }
      this.helixGfx.strokePath();
      const cartX = width * 0.2;
      const heliX = width * 0.8;
      const cartY = centerY + Math.sin(cartX * freq - phase) * amp;
      const heliY = centerY + Math.sin(heliX * freq - phase) * amp * 0.45;
      this.heroCart.setPosition(cartX, cartY);
      this.heroHelicase.setPosition(heliX, heliY);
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser6.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser6.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
    type: import_phaser6.default.AUTO,
    parent: "game-container",
    backgroundColor: "#060818",
    scale: {
      mode: import_phaser6.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      powerPreference: "high-performance"
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat
    },
    scene: [BootScene, TitleScene, RaceScene, MitosisScene, LabScene]
  };
  var phaserGame = new import_phaser6.default.Game(config);
  phaserGame.events.once(import_phaser6.default.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    state: {
      screen: "title",
      score: 0,
      lives: 3,
      trackId: 1,
      combo: 0,
      progress: 0,
      elapsedMs: 0,
      mitosisRemainingSec: TRACKS[0].mitosisLimitSec,
      pulseCharge: 0,
      atpCredits: 0,
      player: { x: 0, y: 0, speed: 0, surgeActive: false, echoCount: 0 }
    },
    sim(seconds) {
      const race = phaserGame.scene.getScene("RaceScene");
      if (race && phaserGame.scene.isActive("RaceScene")) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          race.stepSimulation(dt);
        }
      }
    },
    pause() {
      const race = phaserGame.scene.getScene("RaceScene");
      if (race && phaserGame.scene.isActive("RaceScene")) {
        race.togglePause();
      }
    },
    resume() {
      const race = phaserGame.scene.getScene("RaceScene");
      if (race && phaserGame.scene.isActive("RaceScene")) {
        race.togglePause();
      }
    },
    triggerBase(base) {
      const race = phaserGame.scene.getScene("RaceScene");
      if (race && phaserGame.scene.isActive("RaceScene")) {
        race.handleBaseInput(base);
      }
    },
    triggerStitch() {
      const race = phaserGame.scene.getScene("RaceScene");
      if (race && phaserGame.scene.isActive("RaceScene")) {
        race.handleStitchInput();
      }
    },
    triggerPulse() {
      const race = phaserGame.scene.getScene("RaceScene");
      if (race && phaserGame.scene.isActive("RaceScene")) {
        race.handlePulseInput();
      }
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW0zMjc3Yy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL3NjZW5lcy9Cb290U2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvc2NlbmVzL0xhYlNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWl0b3Npc1NjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmFjZVNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBUUkFDS1MgfSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5pbXBvcnQgeyBNaXRvc2lzU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NaXRvc2lzU2NlbmUnO1xuaW1wb3J0IHsgUmFjZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmFjZVNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEJhc2VMZXR0ZXIgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzA2MDgxOCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBSYWNlU2NlbmUsIE1pdG9zaXNTY2VuZSwgTGFiU2NlbmVdLFxufTtcblxuY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbnBoYXNlckdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59KTtcblxuLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbndpbmRvdy5nYW1lID0ge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMyxcbiAgICB0cmFja0lkOiAxLFxuICAgIGNvbWJvOiAwLFxuICAgIHByb2dyZXNzOiAwLFxuICAgIGVsYXBzZWRNczogMCxcbiAgICBtaXRvc2lzUmVtYWluaW5nU2VjOiBUUkFDS1NbMF0ubWl0b3Npc0xpbWl0U2VjLFxuICAgIHB1bHNlQ2hhcmdlOiAwLFxuICAgIGF0cENyZWRpdHM6IDAsXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIHNwZWVkOiAwLCBzdXJnZUFjdGl2ZTogZmFsc2UsIGVjaG9Db3VudDogMCB9LFxuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmFjZSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1JhY2VTY2VuZScpIGFzIFJhY2VTY2VuZSB8IG51bGw7XG4gICAgaWYgKHJhY2UgJiYgcGhhc2VyR2FtZS5zY2VuZS5pc0FjdGl2ZSgnUmFjZVNjZW5lJykpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHJhY2Uuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH1cbiAgfSxcbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgY29uc3QgcmFjZSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1JhY2VTY2VuZScpIGFzIFJhY2VTY2VuZSB8IG51bGw7XG4gICAgaWYgKHJhY2UgJiYgcGhhc2VyR2FtZS5zY2VuZS5pc0FjdGl2ZSgnUmFjZVNjZW5lJykpIHtcbiAgICAgIHJhY2UudG9nZ2xlUGF1c2UoKTtcbiAgICB9XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCByYWNlID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnUmFjZVNjZW5lJykgYXMgUmFjZVNjZW5lIHwgbnVsbDtcbiAgICBpZiAocmFjZSAmJiBwaGFzZXJHYW1lLnNjZW5lLmlzQWN0aXZlKCdSYWNlU2NlbmUnKSkge1xuICAgICAgcmFjZS50b2dnbGVQYXVzZSgpO1xuICAgIH1cbiAgfSxcbiAgdHJpZ2dlckJhc2UoYmFzZTogQmFzZUxldHRlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhY2UgPSBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lKCdSYWNlU2NlbmUnKSBhcyBSYWNlU2NlbmUgfCBudWxsO1xuICAgIGlmIChyYWNlICYmIHBoYXNlckdhbWUuc2NlbmUuaXNBY3RpdmUoJ1JhY2VTY2VuZScpKSB7XG4gICAgICByYWNlLmhhbmRsZUJhc2VJbnB1dChiYXNlKTtcbiAgICB9XG4gIH0sXG4gIHRyaWdnZXJTdGl0Y2goKTogdm9pZCB7XG4gICAgY29uc3QgcmFjZSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1JhY2VTY2VuZScpIGFzIFJhY2VTY2VuZSB8IG51bGw7XG4gICAgaWYgKHJhY2UgJiYgcGhhc2VyR2FtZS5zY2VuZS5pc0FjdGl2ZSgnUmFjZVNjZW5lJykpIHtcbiAgICAgIHJhY2UuaGFuZGxlU3RpdGNoSW5wdXQoKTtcbiAgICB9XG4gIH0sXG4gIHRyaWdnZXJQdWxzZSgpOiB2b2lkIHtcbiAgICBjb25zdCByYWNlID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnUmFjZVNjZW5lJykgYXMgUmFjZVNjZW5lIHwgbnVsbDtcbiAgICBpZiAocmFjZSAmJiBwaGFzZXJHYW1lLnNjZW5lLmlzQWN0aXZlKCdSYWNlU2NlbmUnKSkge1xuICAgICAgcmFjZS5oYW5kbGVQdWxzZUlucHV0KCk7XG4gICAgfVxuICB9LFxufTtcbiIsICJpbXBvcnQgeyBCYXNlTGV0dGVyLCBMYWJVcGdyYWRlcywgU2F2ZURhdGEsIFRyYWNrQ29uZmlnLCBVcGdyYWRlSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJBU0VfTEVUVEVSUzogQmFzZUxldHRlcltdID0gWydBJywgJ1QnLCAnQycsICdHJ107XG5cbmV4cG9ydCBjb25zdCBDT01QTEVNRU5UX01BUDogUmVjb3JkPEJhc2VMZXR0ZXIsIEJhc2VMZXR0ZXI+ID0ge1xuICBBOiAnVCcsXG4gIFQ6ICdBJyxcbiAgQzogJ0cnLFxuICBHOiAnQycsXG59O1xuXG5leHBvcnQgY29uc3QgQkFTRV9DT0xPUlM6IFJlY29yZDxcbiAgQmFzZUxldHRlcixcbiAgeyBoZXg6IG51bWJlcjsgY3NzOiBzdHJpbmc7IGRhcms6IG51bWJlcjsga2V5SGludDogc3RyaW5nOyBmdWxsTmFtZTogc3RyaW5nIH1cbj4gPSB7XG4gIEE6IHtcbiAgICBoZXg6IDB4MjJmNThhLFxuICAgIGNzczogJyMyMmY1OGEnLFxuICAgIGRhcms6IDB4MGI0ZjMyLFxuICAgIGtleUhpbnQ6ICdBIC8gMScsXG4gICAgZnVsbE5hbWU6ICdBZGVuaW5lJyxcbiAgfSxcbiAgVDoge1xuICAgIGhleDogMHhmZmI4MmUsXG4gICAgY3NzOiAnI2ZmYjgyZScsXG4gICAgZGFyazogMHg1YzNkMDgsXG4gICAga2V5SGludDogJ1MgLyAyJyxcbiAgICBmdWxsTmFtZTogJ1RoeW1pbmUnLFxuICB9LFxuICBDOiB7XG4gICAgaGV4OiAweDFjZThmZixcbiAgICBjc3M6ICcjMWNlOGZmJyxcbiAgICBkYXJrOiAweDA5NDg1YyxcbiAgICBrZXlIaW50OiAnRCAvIDMnLFxuICAgIGZ1bGxOYW1lOiAnQ3l0b3NpbmUnLFxuICB9LFxuICBHOiB7XG4gICAgaGV4OiAweGZmM2NhNixcbiAgICBjc3M6ICcjZmYzY2E2JyxcbiAgICBkYXJrOiAweDU5MGQzYSxcbiAgICBrZXlIaW50OiAnRiAvIDQnLFxuICAgIGZ1bGxOYW1lOiAnR3VhbmluZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVFJBQ0tTOiBUcmFja0NvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0NIUk9NT1NPTUUgMDEnLFxuICAgIHN1YnRpdGxlOiAnUy1QaGFzZSBXYXJtdXAnLFxuICAgIG5vZGVDb3VudDogMjgsXG4gICAgYmFzZVNwZWVkOiAyMTUsXG4gICAgbWl0b3Npc0xpbWl0U2VjOiA2NSxcbiAgICBva2F6YWtpSW50ZXJ2YWw6IDcsXG4gICAgdXZDaGFuY2U6IDAuMCxcbiAgICBwb3dlcnVwSW50ZXJ2YWw6IDEwLFxuICAgIGZvcmtDb2xsYXBzZUVuYWJsZWQ6IGZhbHNlLFxuICAgIHNob3dQYWlySGludDogdHJ1ZSxcbiAgICBhY2NlbnRDb2xvcjogMHgxY2U4ZmYsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnQ0hST01PU09NRSAwMicsXG4gICAgc3VidGl0bGU6ICdSZXBsaWNhdGlvbiBGb3JrJyxcbiAgICBub2RlQ291bnQ6IDM4LFxuICAgIGJhc2VTcGVlZDogMjU1LFxuICAgIG1pdG9zaXNMaW1pdFNlYzogNzIsXG4gICAgb2themFraUludGVydmFsOiA2LFxuICAgIHV2Q2hhbmNlOiAwLjE0LFxuICAgIHBvd2VydXBJbnRlcnZhbDogOSxcbiAgICBmb3JrQ29sbGFwc2VFbmFibGVkOiBmYWxzZSxcbiAgICBzaG93UGFpckhpbnQ6IGZhbHNlLFxuICAgIGFjY2VudENvbG9yOiAweDIyZjU4YSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdDSFJPTU9TT01FIDAzJyxcbiAgICBzdWJ0aXRsZTogJ1RlbG9tZXJlIE92ZXJkcml2ZScsXG4gICAgbm9kZUNvdW50OiA0OCxcbiAgICBiYXNlU3BlZWQ6IDI5NSxcbiAgICBtaXRvc2lzTGltaXRTZWM6IDc4LFxuICAgIG9rYXpha2lJbnRlcnZhbDogNixcbiAgICB1dkNoYW5jZTogMC4xOCxcbiAgICBwb3dlcnVwSW50ZXJ2YWw6IDksXG4gICAgZm9ya0NvbGxhcHNlRW5hYmxlZDogdHJ1ZSxcbiAgICBzaG93UGFpckhpbnQ6IGZhbHNlLFxuICAgIGFjY2VudENvbG9yOiAweGZmYjgyZSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdDSFJPTU9TT01FIDA0JyxcbiAgICBzdWJ0aXRsZTogJ01pdG9zaXMgR3JhbmQgUHJpeCcsXG4gICAgbm9kZUNvdW50OiA2MCxcbiAgICBiYXNlU3BlZWQ6IDMzNSxcbiAgICBtaXRvc2lzTGltaXRTZWM6IDg2LFxuICAgIG9rYXpha2lJbnRlcnZhbDogNSxcbiAgICB1dkNoYW5jZTogMC4yMixcbiAgICBwb3dlcnVwSW50ZXJ2YWw6IDgsXG4gICAgZm9ya0NvbGxhcHNlRW5hYmxlZDogdHJ1ZSxcbiAgICBzaG93UGFpckhpbnQ6IGZhbHNlLFxuICAgIGFjY2VudENvbG9yOiAweGZmM2NhNixcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZURlZiB7XG4gIGlkOiBVcGdyYWRlSWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgc2hvcnREZXNjOiBzdHJpbmc7XG4gIG1heExldmVsOiBudW1iZXI7XG4gIGNvc3RzOiBudW1iZXJbXTtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IFVQR1JBREVfREVGUzogVXBncmFkZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdzcGVlZEJvb3N0JyxcbiAgICBuYW1lOiAnSEVMSUNBU0UgVFVSQk8nLFxuICAgIHNob3J0RGVzYzogJysxMiUgcmFpbCBzcGVlZCAmIHRpbWUgYm9udXMnLFxuICAgIG1heExldmVsOiAzLFxuICAgIGNvc3RzOiBbMTIwLCAyNjAsIDQ2MF0sXG4gICAgY29sb3I6IDB4MWNlOGZmLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiYWNrdHJhY2tSZXNpc3QnLFxuICAgIG5hbWU6ICdQUk9PRlJFQURFUiBTSElFTEQnLFxuICAgIHNob3J0RGVzYzogJy0yNSUgbWlzbWF0Y2gga25vY2tiYWNrICYgc3R1bicsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgY29zdHM6IFsxMDAsIDIzMCwgNDIwXSxcbiAgICBjb2xvcjogMHhmZmI4MmUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B1bHNlQ2hhcmdlJyxcbiAgICBuYW1lOiAnQVRQIENBUEFDSVRPUicsXG4gICAgc2hvcnREZXNjOiAnKzI1JSBwdWxzZSBjaGFyZ2UgJiBzdXJnZSBkdXJhdGlvbicsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgY29zdHM6IFsxMzAsIDI4MCwgNDgwXSxcbiAgICBjb2xvcjogMHhmZjNjYTYsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xpZ2FzZVdpbmRvdycsXG4gICAgbmFtZTogJ0xJR0FTRSBBVVRPLUFTU0lTVCcsXG4gICAgc2hvcnREZXNjOiAnKzI1JSBPa2F6YWtpIHdpbmRvdyAmIGJvbnVzIEFUUCcsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgY29zdHM6IFsxMTAsIDI0MCwgNDMwXSxcbiAgICBjb2xvcjogMHgyMmY1OGEsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9VUEdSQURFUzogTGFiVXBncmFkZXMgPSB7XG4gIHNwZWVkQm9vc3Q6IDAsXG4gIGJhY2t0cmFja1Jlc2lzdDogMCxcbiAgcHVsc2VDaGFyZ2U6IDAsXG4gIGxpZ2FzZVdpbmRvdzogMCxcbn07XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGF0cENyZWRpdHM6IDAsXG4gIHVubG9ja2VkVHJhY2s6IDEsXG4gIGJlc3RUaW1lc01zOiB7fSxcbiAgdXBncmFkZXM6IHsgLi4uREVGQVVMVF9VUEdSQURFUyB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE5PREVfU1BBQ0lOR19YID0gMjA1O1xuZXhwb3J0IGNvbnN0IFNUQVJUX1RSQUNLX1ggPSAzNjA7XG5leHBvcnQgY29uc3QgRk9OVF9ESVNQTEFZID0gXCInQ2hha3JhUGV0Y2gnLCBzYW5zLXNlcmlmXCI7XG5leHBvcnQgY29uc3QgRk9OVF9NT05PID0gXCInU3BhY2VNb25vJywgbW9ub3NwYWNlXCI7XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRUaW1lTXMobXM6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBtcyk7XG4gIGNvbnN0IHRvdGFsU2VjID0gTWF0aC5mbG9vcihjbGFtcGVkIC8gMTAwMCk7XG4gIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKHRvdGFsU2VjIC8gNjApO1xuICBjb25zdCBzZWNzID0gdG90YWxTZWMgJSA2MDtcbiAgY29uc3QgY2VudGlzID0gTWF0aC5mbG9vcigoY2xhbXBlZCAlIDEwMDApIC8gMTApO1xuICBjb25zdCBtU3RyID0gU3RyaW5nKG1pbnMpLnBhZFN0YXJ0KDIsICcwJyk7XG4gIGNvbnN0IHNTdHIgPSBTdHJpbmcoc2VjcykucGFkU3RhcnQoMiwgJzAnKTtcbiAgY29uc3QgY1N0ciA9IFN0cmluZyhjZW50aXMpLnBhZFN0YXJ0KDIsICcwJyk7XG4gIHJldHVybiBgJHttU3RyfToke3NTdHJ9LiR7Y1N0cn1gO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEZPTlRfRElTUExBWSB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBoeWRyYXRlU2F2ZSB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM0MCwgd2lkdGggKiAwLjY1KTtcbiAgICBjb25zdCBiYXJYID0gd2lkdGggKiAwLjUgLSBiYXJXICogMC41O1xuICAgIGNvbnN0IGJhclkgPSBoZWlnaHQgKiAwLjU0O1xuXG4gICAgY29uc3QgYmdSZWN0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUsIHdpZHRoLCBoZWlnaHQsIDB4MDYwODE4KTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC40NSwgJ0lOSVRJQUxJWklORyBIRUxJWCBTUFJJTlQuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjMWNlOGZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZnJhbWUgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggKiAwLjUsIGJhclksIGJhclcgKyA2LCAxNiwgMHgwZTE4MzgpLnNldFN0cm9rZVN0eWxlKDIsIDB4MWNlOGZmLCAwLjgpO1xuICAgIGNvbnN0IGZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoYmFyWCwgYmFyWSwgMCwgMTAsIDB4MjJmNThhKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsdWU6IG51bWJlcikgPT4ge1xuICAgICAgZmlsbC53aWR0aCA9IGJhclcgKiB2YWx1ZTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbignY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBiZ1JlY3QuZGVzdHJveSgpO1xuICAgICAgbGFiZWwuZGVzdHJveSgpO1xuICAgICAgZnJhbWUuZGVzdHJveSgpO1xuICAgICAgZmlsbC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmlvX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iaW9fYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiaW9fbWlkX3BhcmFsbGF4JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iaW9fbWlkX3BhcmFsbGF4LnBuZycpO1xuXG4gICAgLy8gU3RhdGljIHNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BvbHltZXJhc2VfY2FydCcsICdhc3NldHMvc3ByaXRlcy9wb2x5bWVyYXNlX2NhcnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoZWxpY2FzZV91bnppcHBlcicsICdhc3NldHMvc3ByaXRlcy9oZWxpY2FzZV91bnppcHBlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb29mcmVhZGVyX2Ryb25lJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb29mcmVhZGVyX2Ryb25lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndXZfaGF6YXJkJywgJ2Fzc2V0cy9zcHJpdGVzL3V2X2hhemFyZC5wbmcnKTtcblxuICAgIC8vIEl0ZW0gc3RhdGUgc2hlZXRzXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwb3dlcnVwX29yYnMnLCAnYXNzZXRzL3Nwcml0ZXMvcG93ZXJ1cF9vcmJzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnbWl0b3Npc19jZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL21pdG9zaXNfY2VsbF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIC8vIEFuaW1hdGVkIHNwcml0ZXNoZWV0cyAoNDA5NngyMDQ4IC0+IDh4NCBvZiA1MTJ4NTEyIGNlbGxzKVxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgncG9seW1lcmFzZV9jYXJ0X2FuaW0nLCAnYXNzZXRzL3Nwcml0ZXMvcG9seW1lcmFzZV9jYXJ0X2FuaW1fOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdoZWxpY2FzZV91bnppcHBlcl9hbmltJywgJ2Fzc2V0cy9zcHJpdGVzL2hlbGljYXNlX3VuemlwcGVyX2FuaW1fOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBjcmVhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gQ3JlYXRlIHJldXNhYmxlIGdsb3cgcGFydGljbGUgdGV4dHVyZSBzYWZlbHlcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdnbG93X2RvdCcpKSB7XG4gICAgICBjb25zdCBjYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZ2xvd19kb3QnLCAzMiwgMzIpO1xuICAgICAgaWYgKGNhbnZhc1RleCkge1xuICAgICAgICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDE2LCAxNiwgMiwgMTYsIDE2LCAxNik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC42NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAzMiwgMzIpO1xuICAgICAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlZ2lzdGVyIHNtb290aCBsb29waW5nIGFuaW1hdGlvbnMgdXNpbmcgY2xlYW4gbWlkZGxlIHN1Yi1yYW5nZXNcbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdjYXJ0X2NydWlzZScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2NhcnRfY3J1aXNlJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdwb2x5bWVyYXNlX2NhcnRfYW5pbScsIHsgc3RhcnQ6IDIsIGVuZDogMTUgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTIsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdoZWxpY2FzZV9zcGluJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnaGVsaWNhc2Vfc3BpbicsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnaGVsaWNhc2VfdW56aXBwZXJfYW5pbScsIHsgc3RhcnQ6IDIsIGVuZDogMTUgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTIsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBXYWl0IGZvciBmb250cyAmIGh5ZHJhdGUgcGVyc2lzdGVudCBzdG9yYWdlICsgYXVkaW8gcHJlbG9hZFxuICAgIGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeT8uY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSxcbiAgICAgIGh5ZHJhdGVTYXZlKCksXG4gICAgICBnYW1lQXVkaW8uaW5pdCgpLmNhdGNoKCgpID0+IHVuZGVmaW5lZCksXG4gICAgXSk7XG5cbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLX01BUDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2hlbGl4X2JnbS5tcDMnLFxuICBwYWlyX29rOiAnYXNzZXRzL2F1ZGlvL3BhaXJfb2sud2F2JyxcbiAgcGFpcl9jb21ibzogJ2Fzc2V0cy9hdWRpby9wYWlyX2NvbWJvLndhdicsXG4gIGxpZ2FzZV9zdGl0Y2g6ICdhc3NldHMvYXVkaW8vbGlnYXNlX3N0aXRjaC53YXYnLFxuICBtaXNtYXRjaF9idXp6OiAnYXNzZXRzL2F1ZGlvL21pc21hdGNoX2J1enoud2F2JyxcbiAgdXZfd2FybjogJ2Fzc2V0cy9hdWRpby91dl93YXJuLndhdicsXG4gIHV2X2NsZWFyOiAnYXNzZXRzL2F1ZGlvL3V2X2NsZWFyLndhdicsXG4gIHN1cmdlX2Jvb3N0OiAnYXNzZXRzL2F1ZGlvL3N1cmdlX2Jvb3N0LndhdicsXG4gIHB1bHNlX2JsYXN0OiAnYXNzZXRzL2F1ZGlvL3B1bHNlX2JsYXN0LndhdicsXG4gIGVjaG9fc3Bhd246ICdhc3NldHMvYXVkaW8vZWNob19zcGF3bi53YXYnLFxuICBtaXRvc2lzX2ZhbmZhcmU6ICdhc3NldHMvYXVkaW8vbWl0b3Npc19mYW5mYXJlLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gIHVwZ3JhZGVfYnV5OiAnYXNzZXRzL2F1ZGlvL3VwZ3JhZGVfYnV5LndhdicsXG59O1xuXG5jbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC40MixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaGVsaXhfc3ByaW50X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLX01BUCk7XG4gIH1cblxuICB1bmxvY2tBbmRQbGF5QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tZ3IudW5sb2NrKCkudGhlbigoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiwgZmFkZU1zOiA0MDAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwbGF5U2Z4KGtleToga2V5b2YgdHlwZW9mIFRSQUNLX01BUCwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVBdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBERUZBVUxUX1VQR1JBREVTLCBUUkFDS1MgfSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdoZWxpeF9zcHJpbnRfc2F2ZV92MSc7XG5cbmxldCBjYWNoZWRTYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IHJhd1VwZ3JhZGVzID1cbiAgICBvYmoudXBncmFkZXMgJiYgdHlwZW9mIG9iai51cGdyYWRlcyA9PT0gJ29iamVjdCdcbiAgICAgID8gKG9iai51cGdyYWRlcyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgIDoge307XG5cbiAgY29uc3QgY2xhbXBMdmwgPSAodjogdW5rbm93bikgPT5cbiAgICBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBNYXRoLmZsb29yKE51bWJlcih2KSkpKSA6IDA7XG5cbiAgY29uc3QgYmVzdFRpbWVzTXM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgaWYgKG9iai5iZXN0VGltZXNNcyAmJiB0eXBlb2Ygb2JqLmJlc3RUaW1lc01zID09PSAnb2JqZWN0Jykge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKG9iai5iZXN0VGltZXNNcyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGNvbnN0IGlkID0gTnVtYmVyKGspO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShpZCkgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIE51bWJlcih2KSA+IDApIHtcbiAgICAgICAgYmVzdFRpbWVzTXNbaWRdID0gTnVtYmVyKHYpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoTnVtYmVyKG9iai5oaWdoU2NvcmUpKSkgOiAwLFxuICAgIGF0cENyZWRpdHM6IE51bWJlci5pc0Zpbml0ZShvYmouYXRwQ3JlZGl0cylcbiAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihOdW1iZXIob2JqLmF0cENyZWRpdHMpKSlcbiAgICAgIDogMCxcbiAgICB1bmxvY2tlZFRyYWNrOiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkVHJhY2spXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKFRSQUNLUy5sZW5ndGgsIE1hdGguZmxvb3IoTnVtYmVyKG9iai51bmxvY2tlZFRyYWNrKSkpKVxuICAgICAgOiAxLFxuICAgIGJlc3RUaW1lc01zLFxuICAgIHVwZ3JhZGVzOiB7XG4gICAgICBzcGVlZEJvb3N0OiBjbGFtcEx2bChyYXdVcGdyYWRlcy5zcGVlZEJvb3N0ID8/IERFRkFVTFRfVVBHUkFERVMuc3BlZWRCb29zdCksXG4gICAgICBiYWNrdHJhY2tSZXNpc3Q6IGNsYW1wTHZsKHJhd1VwZ3JhZGVzLmJhY2t0cmFja1Jlc2lzdCA/PyBERUZBVUxUX1VQR1JBREVTLmJhY2t0cmFja1Jlc2lzdCksXG4gICAgICBwdWxzZUNoYXJnZTogY2xhbXBMdmwocmF3VXBncmFkZXMucHVsc2VDaGFyZ2UgPz8gREVGQVVMVF9VUEdSQURFUy5wdWxzZUNoYXJnZSksXG4gICAgICBsaWdhc2VXaW5kb3c6IGNsYW1wTHZsKHJhd1VwZ3JhZGVzLmxpZ2FzZVdpbmRvdyA/PyBERUZBVUxUX1VQR1JBREVTLmxpZ2FzZVdpbmRvdyksXG4gICAgfSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZURhdGE+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICAgIGNhY2hlZFNhdmUgPSBzYW5pdGl6ZVNhdmUobG9hZGVkKTtcbiAgfSBjYXRjaCB7XG4gICAgY2FjaGVkU2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2F2ZSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmUobmV4dD86IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChuZXh0KSB7XG4gICAgY2FjaGVkU2F2ZSA9IHNhbml0aXplU2F2ZShuZXh0KTtcbiAgfVxuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgY2FjaGVkU2F2ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vbi1mYXRhbCBpbiByZXN0cmljdGVkIHByZXZpZXcgZW52aXJvbm1lbnRzXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBGT05UX0RJU1BMQVksIEZPTlRfTU9OTywgVVBHUkFERV9ERUZTIH0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IGdldFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5pbXBvcnQgeyBVcGdyYWRlSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBVcGdyYWRlQ2FyZFVJIHtcbiAgaWQ6IFVwZ3JhZGVJZDtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIG5hbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZGVzY1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsZXZlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBidXlCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGJ1eUxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSByZXR1cm5UcmFja0lkID0gMTtcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBoZWFkZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3JlZGl0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYWNrQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBiYWNrTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByYWNlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSByYWNlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjYXJkczogVXBncmFkZUNhcmRVSVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdMYWJTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE/OiB7IHJldHVyblRyYWNrSWQ/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMucmV0dXJuVHJhY2tJZCA9IGRhdGE/LnJldHVyblRyYWNrSWQgPz8gMTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYXJkcyA9IFtdO1xuXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHdpZHRoLCBoZWlnaHQsICdiaW9fYmcnKS5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLmhlYWRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0JJTy1MQUIgVVBHUkFERVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFjZThmZicsXG4gICAgICAgIHN0cm9rZTogJyMwOTE1MzInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5jcmVkaXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjgyZScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjE2MzZkZCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTQsIHk6IDYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBVUEdSQURFX0RFRlMpIHtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCAyNjAsIDE0MCwgMHgwYjE2MzgsIDAuOTQpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBkZWYuY29sb3IsIDAuODUpO1xuXG4gICAgICBjb25zdCBuYW1lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGRlZi5uYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBkZXNjVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGRlZi5zaG9ydERlc2MsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNhOGNiZTgnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBsZXZlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzIyZjU4YScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgYnV5QnRuID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxNTYsIDM4LCAweDEwYTg3OCwgMSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4MjJmNThhLCAxKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb25zdCBidXlMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMDQxMjFjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBidXlCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5wdXJjaGFzZVVwZ3JhZGUoZGVmLmlkKSk7XG5cbiAgICAgIHRoaXMuY2FyZHMucHVzaCh7IGlkOiBkZWYuaWQsIGJnLCBuYW1lVGV4dCwgZGVzY1RleHQsIGxldmVsVGV4dCwgYnV5QnRuLCBidXlMYWJlbCB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJhY2tCdG4gPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxNzAsIDQ4LCAweDE2MjI0ZCwgMC45NSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDFjZThmZiwgMC45KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmJhY2tMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVElUTEUgTUVOVScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWNlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5iYWNrQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScsIHsgdHJhY2tJZDogdGhpcy5yZXR1cm5UcmFja0lkIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yYWNlQnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTkwLCA0OCwgMHgxMGE4NzgsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgyMmY1OGEsIDEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMucmFjZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMQVVOQ0ggUkFDRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDQxMjFjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yYWNlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnUmFjZVNjZW5lJywgeyB0cmFja0lkOiB0aGlzLnJldHVyblRyYWNrSWQgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIHRoaXMubGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHB1cmNoYXNlVXBncmFkZShpZDogVXBncmFkZUlkKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICBjb25zdCBkZWYgPSBVUEdSQURFX0RFRlMuZmluZCgodSkgPT4gdS5pZCA9PT0gaWQpO1xuICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgY29uc3QgY3VycmVudEx2bCA9IHNhdmUudXBncmFkZXNbaWRdO1xuICAgIGlmIChjdXJyZW50THZsID49IGRlZi5tYXhMZXZlbCkgcmV0dXJuO1xuICAgIGNvbnN0IGNvc3QgPSBkZWYuY29zdHNbY3VycmVudEx2bF07XG4gICAgaWYgKHNhdmUuYXRwQ3JlZGl0cyA8IGNvc3QpIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdtaXNtYXRjaF9idXp6JywgeyB2b2x1bWU6IDAuNCB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzYXZlLmF0cENyZWRpdHMgLT0gY29zdDtcbiAgICBzYXZlLnVwZ3JhZGVzW2lkXSA9IGN1cnJlbnRMdmwgKyAxO1xuICAgIHZvaWQgcGVyc2lzdFNhdmUoc2F2ZSk7XG4gICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VwZ3JhZGVfYnV5Jyk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFVJKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgdGhpcy5jcmVkaXRzVGV4dC5zZXRUZXh0KGBBVFAgQ1JFRElUUzogJHtzYXZlLmF0cENyZWRpdHN9YCk7XG5cbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5jYXJkcykge1xuICAgICAgY29uc3QgZGVmID0gVVBHUkFERV9ERUZTLmZpbmQoKHUpID0+IHUuaWQgPT09IGNhcmQuaWQpITtcbiAgICAgIGNvbnN0IGx2bCA9IHNhdmUudXBncmFkZXNbY2FyZC5pZF07XG4gICAgICBjb25zdCBwaXBzID0gJ1x1MjVBMCcucmVwZWF0KGx2bCkgKyAnXHUyNUExJy5yZXBlYXQoZGVmLm1heExldmVsIC0gbHZsKTtcbiAgICAgIGNhcmQubGV2ZWxUZXh0LnNldFRleHQoYExWTCAke2x2bH0vJHtkZWYubWF4TGV2ZWx9ICAke3BpcHN9YCk7XG5cbiAgICAgIGlmIChsdmwgPj0gZGVmLm1heExldmVsKSB7XG4gICAgICAgIGNhcmQuYnV5QnRuLnNldEZpbGxTdHlsZSgweDFmMmY1NywgMC45KTtcbiAgICAgICAgY2FyZC5idXlCdG4uc2V0U3Ryb2tlU3R5bGUoMiwgMHg1Yzc1YTgsIDAuNyk7XG4gICAgICAgIGNhcmQuYnV5TGFiZWwuc2V0VGV4dCgnTUFYRUQnKS5zZXRDb2xvcignIzlhYjNkOScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY29zdCA9IGRlZi5jb3N0c1tsdmxdO1xuICAgICAgICBjb25zdCBjYW5BZmZvcmQgPSBzYXZlLmF0cENyZWRpdHMgPj0gY29zdDtcbiAgICAgICAgY2FyZC5idXlCdG4uc2V0RmlsbFN0eWxlKGNhbkFmZm9yZCA/IDB4MTBhODc4IDogMHgyMjJjNGEsIDEpO1xuICAgICAgICBjYXJkLmJ1eUJ0bi5zZXRTdHJva2VTdHlsZSgyLCBjYW5BZmZvcmQgPyAweDIyZjU4YSA6IDB4NTU2NDhhLCAxKTtcbiAgICAgICAgY2FyZC5idXlMYWJlbC5zZXRUZXh0KGBVUEdSQURFIFx1MjAyMiAke2Nvc3R9IEFUUGApLnNldENvbG9yKGNhbkFmZm9yZCA/ICcjMDQxMjFjJyA6ICcjODA5MWI1Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgICAgLi4ud2luZG93LmdhbWUuc3RhdGUsXG4gICAgICAgIHNjcmVlbjogJ2xhYicsXG4gICAgICAgIGF0cENyZWRpdHM6IHNhdmUuYXRwQ3JlZGl0cyxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcyMDtcbiAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdUaWxlLnNldFRpbGVTY2FsZShiZ1NjYWxlLCBiZ1NjYWxlKTtcblxuICAgIHRoaXMuaGVhZGVyVGV4dC5zZXRQb3NpdGlvbih3ICogMC41LCBjb21wYWN0ID8gMzQgOiA1Mikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcyNnB4JyA6ICczNnB4Jyk7XG4gICAgdGhpcy5jcmVkaXRzVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUsIGNvbXBhY3QgPyA3MCA6IDEwMilcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnKTtcblxuICAgIC8vIDJ4MiBHcmlkIG9mIHVwZ3JhZGUgY2FyZHNcbiAgICBjb25zdCBjb2xzID0gMjtcbiAgICBjb25zdCBncmlkVyA9IE1hdGgubWluKHcgLSAzMiwgNzQwKTtcbiAgICBjb25zdCBnYXBYID0gY29tcGFjdCA/IDEyIDogMjA7XG4gICAgY29uc3QgZ2FwWSA9IGNvbXBhY3QgPyAxMCA6IDE4O1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5mbG9vcigoZ3JpZFcgLSBnYXBYKSAvIGNvbHMpO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDEwNCA6IDE0ODtcbiAgICBjb25zdCBncmlkVG9wID0gY29tcGFjdCA/IDk4IDogMTQ0O1xuICAgIGNvbnN0IHN0YXJ0WCA9IHcgKiAwLjUgLSBncmlkVyAqIDAuNSArIGNhcmRXICogMC41O1xuXG4gICAgdGhpcy5jYXJkcy5mb3JFYWNoKChjYXJkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbCA9IGlkeCAlIGNvbHM7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGlkeCAvIGNvbHMpO1xuICAgICAgY29uc3QgY3ggPSBzdGFydFggKyBjb2wgKiAoY2FyZFcgKyBnYXBYKTtcbiAgICAgIGNvbnN0IGN5ID0gZ3JpZFRvcCArIGNhcmRIICogMC41ICsgcm93ICogKGNhcmRIICsgZ2FwWSk7XG5cbiAgICAgIGNhcmQuYmcuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gICAgICBjYXJkLm5hbWVUZXh0XG4gICAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kgLSBjYXJkSCAqIDAuMzIpXG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKTtcbiAgICAgIGNhcmQuZGVzY1RleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSAtIGNhcmRIICogMC4wOClcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gMjApO1xuICAgICAgY2FyZC5sZXZlbFRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIGNhcmRIICogMC4xMilcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgICAgY2FyZC5idXlCdG5cbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIGNhcmRIICogMC4zNClcbiAgICAgICAgLnNldFNpemUoTWF0aC5taW4oY2FyZFcgLSAyNCwgMTc0KSwgY29tcGFjdCA/IDMwIDogMzYpO1xuICAgICAgY2FyZC5idXlMYWJlbFxuICAgICAgICAuc2V0UG9zaXRpb24oY3gsIGN5ICsgY2FyZEggKiAwLjM0KVxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBmb290ZXJZID0gTWF0aC5taW4oaCAtIChjb21wYWN0ID8gMjggOiA0NCksIGdyaWRUb3AgKyBjYXJkSCAqIDIgKyBnYXBZICsgKGNvbXBhY3QgPyAzOCA6IDU0KSk7XG4gICAgdGhpcy5iYWNrQnRuLnNldFBvc2l0aW9uKHcgKiAwLjUgLSAxMDIsIGZvb3RlclkpLnNldFNpemUoMTY2LCBjb21wYWN0ID8gNDIgOiA0OCk7XG4gICAgdGhpcy5iYWNrTGFiZWwuc2V0UG9zaXRpb24odGhpcy5iYWNrQnRuLngsIGZvb3RlclkpO1xuICAgIHRoaXMucmFjZUJ0bi5zZXRQb3NpdGlvbih3ICogMC41ICsgMTAyLCBmb290ZXJZKS5zZXRTaXplKDE4NiwgY29tcGFjdCA/IDQyIDogNDgpO1xuICAgIHRoaXMucmFjZUxhYmVsLnNldFBvc2l0aW9uKHRoaXMucmFjZUJ0bi54LCBmb290ZXJZKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSAoTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDApICogMzU7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBGT05UX0RJU1BMQVksIEZPTlRfTU9OTywgZm9ybWF0VGltZU1zLCBUUkFDS1MgfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgZ2V0U2F2ZSB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHsgUnVuUmVzdWx0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBNSVRPU0lTX1NUQUdFUyA9IFtcbiAgeyBmcmFtZTogMCwgdGl0bGU6ICdNRVRBUEhBU0UnLCBzdWI6ICdSZXBsaWNhdGVkIHNpc3RlciBjaHJvbWF0aWRzIGFsaWduIGF0IHRoZSBtZXRhcGhhc2UgcGxhdGUhJyB9LFxuICB7IGZyYW1lOiAxLCB0aXRsZTogJ0FOQVBIQVNFJywgc3ViOiAnU3BpbmRsZSBmaWJlcnMgc2VwYXJhdGUgdHdpbiBjaHJvbW9zb21lcyB0byBvcHBvc2l0ZSBwb2xlcyEnIH0sXG4gIHsgZnJhbWU6IDIsIHRpdGxlOiAnQ1lUT0tJTkVTSVMgQ09NUExFVEUhJywgc3ViOiAnVHdvIGdlbmV0aWNhbGx5IGlkZW50aWNhbCBkYXVnaHRlciBjZWxscyBmb3JtZWQhJyB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIE1pdG9zaXNTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgcmVzdWx0ITogUnVuUmVzdWx0O1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGNlbGxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHN0YWdlVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFnZVN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXRzUGFuZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHN0YXRzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG5leHRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG5leHRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhYkJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbGFiTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZXBsYXlCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHJlcGxheUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhZ2VJZHggPSAwO1xuICBwcml2YXRlIHN0YWdlVGltZXIgPSAwO1xuICBwcml2YXRlIGVtaXR0ZXJzOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcltdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNaXRvc2lzU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyByZXN1bHQ/OiBSdW5SZXN1bHQgfSk6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2VJZHggPSAwO1xuICAgIHRoaXMuc3RhZ2VUaW1lciA9IDA7XG4gICAgdGhpcy5yZXN1bHQgPSBkYXRhPy5yZXN1bHQgPz8ge1xuICAgICAgdHJhY2tJZDogMSxcbiAgICAgIHdvbjogdHJ1ZSxcbiAgICAgIHJlYXNvbjogJ2NvbXBsZXRlZCcsXG4gICAgICBzY29yZTogMTIwMCxcbiAgICAgIGVsYXBzZWRNczogMjQ1MDAsXG4gICAgICBtYXRjaGVkQ291bnQ6IDI0LFxuICAgICAgbWlzbWF0Y2hDb3VudDogMSxcbiAgICAgIHN0aXRjaGVzQ291bnQ6IDMsXG4gICAgICBtYXhDb21ibzogMTIsXG4gICAgICBhdHBFYXJuZWQ6IDE0MCxcbiAgICAgIGlzTmV3QmVzdFRpbWU6IHRydWUsXG4gICAgfTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5lbWl0dGVycyA9IFtdO1xuXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHdpZHRoLCBoZWlnaHQsICdiaW9fYmcnKS5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICAvLyBNaXRvc2lzIGNlbGwgYW5pbWF0aW9uIGNlbnRlcnBpZWNlXG4gICAgdGhpcy5jZWxsU3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjM0LCAnbWl0b3Npc19jZWxsJywgMCk7XG5cbiAgICB0aGlzLnN0YWdlVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggKiAwLjUsIGhlaWdodCAqIDAuMSwgTUlUT1NJU19TVEFHRVNbMF0udGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzM2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMjJmNThhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA2MTIyOScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YWdlU3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjE2LCBNSVRPU0lTX1NUQUdFU1swXS5zdWIsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNjN2U1ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFJlc3VsdHMgc3VtbWFyeSBjYXJkXG4gICAgdGhpcy5zdGF0c1BhbmVsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNjQsIDU2MCwgMTI4LCAweDBhMTYzOCwgMC45MilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDFjZThmZiwgMC44NSk7XG5cbiAgICBjb25zdCB0b3RhbEF0dGVtcHRzID0gdGhpcy5yZXN1bHQubWF0Y2hlZENvdW50ICsgdGhpcy5yZXN1bHQubWlzbWF0Y2hDb3VudDtcbiAgICBjb25zdCBhY2N1cmFjeSA9IHRvdGFsQXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgodGhpcy5yZXN1bHQubWF0Y2hlZENvdW50IC8gdG90YWxBdHRlbXB0cykgKiAxMDApIDogMTAwO1xuICAgIGNvbnN0IGJlc3RCYWRnZSA9IHRoaXMucmVzdWx0LmlzTmV3QmVzdFRpbWUgPyAnICBcdTI2MDUgTkVXIEJFU1QhJyA6ICcnO1xuXG4gICAgdGhpcy5zdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIHdpZHRoICogMC41LFxuICAgICAgICBoZWlnaHQgKiAwLjY0LFxuICAgICAgICBbXG4gICAgICAgICAgYFRSQUNLICR7dGhpcy5yZXN1bHQudHJhY2tJZH0gQ09NUExFVEUgICBcdTIwMjIgICBUSU1FOiAke2Zvcm1hdFRpbWVNcyh0aGlzLnJlc3VsdC5lbGFwc2VkTXMpfSR7YmVzdEJhZGdlfWAsXG4gICAgICAgICAgYFNDT1JFOiAke3RoaXMucmVzdWx0LnNjb3JlfSAgIFx1MjAyMiAgIEFDQ1VSQUNZOiAke2FjY3VyYWN5fSUgICBcdTIwMjIgICBNQVggQ09NQk86ICR7dGhpcy5yZXN1bHQubWF4Q29tYm99eGAsXG4gICAgICAgICAgYE9LQVpBS0kgU1RJVENIRVM6ICR7dGhpcy5yZXN1bHQuc3RpdGNoZXNDb3VudH0gICBcdTIwMjIgICBBVFAgRUFSTkVEOiArJHt0aGlzLnJlc3VsdC5hdHBFYXJuZWR9IEFUUGAsXG4gICAgICAgIF0uam9pbignXFxuJyksXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlOGY3ZmYnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgICAgfSxcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEFjdGlvbiBidXR0b25zXG4gICAgY29uc3QgaGFzTmV4dCA9IHRoaXMucmVzdWx0LnRyYWNrSWQgPCBUUkFDS1MubGVuZ3RoO1xuICAgIHRoaXMubmV4dEJ0biA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDE5MCwgNDgsIDB4MTBhODc4LCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4MjJmNThhLCAxKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm5leHRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBoYXNOZXh0ID8gJ05FWFQgVFJBQ0snIDogJ1RJVExFIE1FTlUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA0MTIxYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubmV4dEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8ucGxheVNmeCgndWlfY2xpY2snKTtcbiAgICAgIGlmIChoYXNOZXh0KSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1JhY2VTY2VuZScsIHsgdHJhY2tJZDogdGhpcy5yZXN1bHQudHJhY2tJZCArIDEgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJywgeyB0cmFja0lkOiB0aGlzLnJlc3VsdC50cmFja0lkIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYWJCdG4gPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxNzYsIDQ4LCAweDE2MjI0ZCwgMC45NSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDFjZThmZiwgMC45KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmxhYkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMQUIgVVBHUkFERVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFjZThmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubGFiQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnTGFiU2NlbmUnLCB7XG4gICAgICAgIHJldHVyblRyYWNrSWQ6IE1hdGgubWluKFRSQUNLUy5sZW5ndGgsIHRoaXMucmVzdWx0LnRyYWNrSWQgKyAxKSxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZXBsYXlCdG4gPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxNDgsIDQ4LCAweDI2MTg0YSwgMC45NSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGZmM2NhNiwgMC45KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnJlcGxheUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTUEVFRCBSVU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmOTZkMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucmVwbGF5QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnUmFjZVNjZW5lJywgeyB0cmFja0lkOiB0aGlzLnJlc3VsdC50cmFja0lkIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQ2VsZWJyYXRvcnkgZ2xvdyBwYXJ0aWNsZXNcbiAgICBjb25zdCBlbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjM0LCAnZ2xvd19kb3QnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDQwLCBtYXg6IDE2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNywgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC45LCBlbmQ6IDAgfSxcbiAgICAgIGxpZmVzcGFuOiA5MDAsXG4gICAgICB0aW50OiBbMHgxY2U4ZmYsIDB4MjJmNThhLCAweGZmM2NhNiwgMHhmZmI4MmVdLFxuICAgICAgZnJlcXVlbmN5OiA5MCxcbiAgICAgIHF1YW50aXR5OiAyLFxuICAgIH0pO1xuICAgIHRoaXMuZW1pdHRlcnMucHVzaChlbWl0dGVyKTtcblxuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdtaXRvc2lzX2ZhbmZhcmUnKTtcblxuICAgIHRoaXMubGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICAgIC4uLndpbmRvdy5nYW1lLnN0YXRlLFxuICAgICAgICBzY3JlZW46ICdtaXRvc2lzJyxcbiAgICAgICAgc2NvcmU6IHRoaXMucmVzdWx0LnNjb3JlLFxuICAgICAgICB0cmFja0lkOiB0aGlzLnJlc3VsdC50cmFja0lkLFxuICAgICAgICBwcm9ncmVzczogMSxcbiAgICAgICAgZWxhcHNlZE1zOiB0aGlzLnJlc3VsdC5lbGFwc2VkTXMsXG4gICAgICAgIGF0cENyZWRpdHM6IHNhdmUuYXRwQ3JlZGl0cyxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcyMDtcbiAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdUaWxlLnNldFRpbGVTY2FsZShiZ1NjYWxlLCBiZ1NjYWxlKTtcblxuICAgIHRoaXMuc3RhZ2VUaXRsZS5zZXRQb3NpdGlvbih3ICogMC41LCBjb21wYWN0ID8gMzAgOiA0OCkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcyNHB4JyA6ICczNnB4Jyk7XG4gICAgdGhpcy5zdGFnZVN1YlxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUsIGNvbXBhY3QgPyA1NiA6IDg2KVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTZweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aCh3IC0gMzIpO1xuXG4gICAgY29uc3QgY2VsbFkgPSBjb21wYWN0ID8gaCAqIDAuMzYgOiBoICogMC4zNTtcbiAgICBjb25zdCBjZWxsU2NhbGUgPSBjb21wYWN0ID8gMC4zIDogMC40NjtcbiAgICB0aGlzLmNlbGxTcHJpdGUuc2V0UG9zaXRpb24odyAqIDAuNSwgY2VsbFkpLnNldFNjYWxlKGNlbGxTY2FsZSk7XG4gICAgdGhpcy5lbWl0dGVycy5mb3JFYWNoKChlbSkgPT4gZW0uc2V0UG9zaXRpb24odyAqIDAuNSwgY2VsbFkpKTtcblxuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKHcgLSAzMiwgNjIwKTtcbiAgICBjb25zdCBwYW5lbEggPSBjb21wYWN0ID8gOTIgOiAxMjI7XG4gICAgY29uc3QgcGFuZWxZID0gY29tcGFjdCA/IGggKiAwLjY2IDogaCAqIDAuNjY7XG4gICAgdGhpcy5zdGF0c1BhbmVsLnNldFBvc2l0aW9uKHcgKiAwLjUsIHBhbmVsWSkuc2V0U2l6ZShwYW5lbFcsIHBhbmVsSCk7XG4gICAgdGhpcy5zdGF0c1RleHQuc2V0UG9zaXRpb24odyAqIDAuNSwgcGFuZWxZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzE1cHgnKTtcblxuICAgIGNvbnN0IGJ0blkgPSBjb21wYWN0ID8gaCAqIDAuODcgOiBoICogMC44NjtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQyIDogNDg7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDEwIDogMTY7XG4gICAgY29uc3QgdzEgPSBjb21wYWN0ID8gMTQ4IDogMTg2O1xuICAgIGNvbnN0IHcyID0gY29tcGFjdCA/IDE0NCA6IDE3NjtcbiAgICBjb25zdCB3MyA9IGNvbXBhY3QgPyAxMjQgOiAxNTA7XG4gICAgY29uc3QgdG90YWxXID0gdzEgKyB3MiArIHczICsgZ2FwICogMjtcbiAgICBjb25zdCB4MSA9IHcgKiAwLjUgLSB0b3RhbFcgKiAwLjUgKyB3MSAqIDAuNTtcbiAgICBjb25zdCB4MiA9IHgxICsgdzEgKiAwLjUgKyBnYXAgKyB3MiAqIDAuNTtcbiAgICBjb25zdCB4MyA9IHgyICsgdzIgKiAwLjUgKyBnYXAgKyB3MyAqIDAuNTtcblxuICAgIHRoaXMubmV4dEJ0bi5zZXRQb3NpdGlvbih4MSwgYnRuWSkuc2V0U2l6ZSh3MSwgYnRuSCk7XG4gICAgdGhpcy5uZXh0TGFiZWwuc2V0UG9zaXRpb24oeDEsIGJ0blkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcpO1xuICAgIHRoaXMubGFiQnRuLnNldFBvc2l0aW9uKHgyLCBidG5ZKS5zZXRTaXplKHcyLCBidG5IKTtcbiAgICB0aGlzLmxhYkxhYmVsLnNldFBvc2l0aW9uKHgyLCBidG5ZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnKTtcbiAgICB0aGlzLnJlcGxheUJ0bi5zZXRQb3NpdGlvbih4MywgYnRuWSkuc2V0U2l6ZSh3MywgYnRuSCk7XG4gICAgdGhpcy5yZXBsYXlMYWJlbC5zZXRQb3NpdGlvbih4MywgYnRuWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqIDQyO1xuICAgIHRoaXMuc3RhZ2VUaW1lciArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBicmVhdGhpbmcgcHVsc2Ugb24gdGhlIGRpdmlkaW5nIGNlbGxcbiAgICBjb25zdCBiYXNlU2NhbGUgPSB0aGlzLnNjYWxlLmhlaWdodCA8IDQ4MCA/IDAuMyA6IDAuNDY7XG4gICAgdGhpcy5jZWxsU3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSAqICgxICsgTWF0aC5zaW4odGhpcy5zdGFnZVRpbWVyICogNCkgKiAwLjA0KSk7XG5cbiAgICBpZiAodGhpcy5zdGFnZUlkeCA8IE1JVE9TSVNfU1RBR0VTLmxlbmd0aCAtIDEgJiYgdGhpcy5zdGFnZVRpbWVyID4gMS4zNSkge1xuICAgICAgdGhpcy5zdGFnZVRpbWVyID0gMDtcbiAgICAgIHRoaXMuc3RhZ2VJZHggKz0gMTtcbiAgICAgIGNvbnN0IHN0ID0gTUlUT1NJU19TVEFHRVNbdGhpcy5zdGFnZUlkeF07XG4gICAgICB0aGlzLmNlbGxTcHJpdGUuc2V0RnJhbWUoc3QuZnJhbWUpO1xuICAgICAgdGhpcy5zdGFnZVRpdGxlLnNldFRleHQoc3QudGl0bGUpO1xuICAgICAgdGhpcy5zdGFnZVN1Yi5zZXRUZXh0KHN0LnN1Yik7XG4gICAgICBnYW1lQXVkaW8ucGxheVNmeCgncGFpcl9jb21ibycsIHsgcmF0ZTogMSArIHRoaXMuc3RhZ2VJZHggKiAwLjEyIH0pO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdhbWVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIEJBU0VfQ09MT1JTLFxuICBCQVNFX0xFVFRFUlMsXG4gIENPTVBMRU1FTlRfTUFQLFxuICBGT05UX0RJU1BMQVksXG4gIEZPTlRfTU9OTyxcbiAgZm9ybWF0VGltZU1zLFxuICBOT0RFX1NQQUNJTkdfWCxcbiAgU1RBUlRfVFJBQ0tfWCxcbiAgVFJBQ0tTLFxufSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgZ2V0U2F2ZSwgcGVyc2lzdFNhdmUgfSBmcm9tICcuLi9zdG9yYWdlJztcbmltcG9ydCB7IEJhc2VMZXR0ZXIsIFBvd2VyVXBUeXBlLCBSdW5SZXN1bHQsIFRyYWNrQ29uZmlnLCBUcmFja05vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBGbG9hdGluZ1BvcHVwIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTm9kZVZpc3VhbCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgdGlsZUJnPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgbGV0dGVyVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwYWlyZWRCZz86IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHBhaXJlZFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgdGFnVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgQ29udHJvbEJ1dHRvblVJIHtcbiAgaWQ6IHN0cmluZztcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIG1haW5UZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJhc2VDb2xvcjogbnVtYmVyO1xuICBkYXJrQ29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFJhY2VTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgdHJhY2shOiBUcmFja0NvbmZpZztcbiAgcHJpdmF0ZSBub2RlczogVHJhY2tOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBub2RlVmlzdWFsczogTWFwPG51bWJlciwgTm9kZVZpc3VhbD4gPSBuZXcgTWFwKCk7XG5cbiAgLy8gQ29yZSBzaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgY2FydFdvcmxkWCA9IDEyMDtcbiAgcHJpdmF0ZSBjYXJ0U3BlZWQgPSAyMjA7XG4gIHByaXZhdGUgY2FydFN0dW5UaW1lciA9IDA7XG4gIHByaXZhdGUgY2FydEZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIHByb29mcmVhZGVyRGlzdCA9IDIzMDtcbiAgcHJpdmF0ZSBwcm9vZnJlYWRlckx1bmdlID0gMDtcblxuICBwcml2YXRlIGFjdGl2ZU5vZGVJbmRleCA9IDA7XG4gIHByaXZhdGUgZmluaXNoV29ybGRYID0gNDAwMDtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgbWF4Q29tYm8gPSAwO1xuICBwcml2YXRlIG1hdGNoZWRDb3VudCA9IDA7XG4gIHByaXZhdGUgbWlzbWF0Y2hDb3VudCA9IDA7XG4gIHByaXZhdGUgc3RpdGNoZXNDb3VudCA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuXG4gIHByaXZhdGUgZWxhcHNlZE1zID0gMDtcbiAgcHJpdmF0ZSBtaXRvc2lzUmVtYWluaW5nU2VjID0gNjA7XG4gIHByaXZhdGUgcHVsc2VDaGFyZ2UgPSAwOyAvLyAwLi4xMDBcbiAgcHJpdmF0ZSBzdXJnZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBlY2hvQ2hhcmdlcyA9IDA7XG4gIHByaXZhdGUgZWNob0Nvb2xkb3duID0gMDtcblxuICAvLyBGb3JrIGNvbGxhcHNlIGR5bmFtaWMgdHVyYnVsZW5jZVxuICBwcml2YXRlIGZvcmtDb2xsYXBzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBuZXh0Rm9ya0NvbGxhcHNlQXQgPSAxNjtcbiAgcHJpdmF0ZSB3YXZlVGltZSA9IDA7XG4gIHByaXZhdGUgY2FtZXJhU2hha2UgPSAwO1xuICBwcml2YXRlIHB1bHNlV2F2ZVJhZGl1cyA9IC0xO1xuICBwcml2YXRlIHB1bHNlV2F2ZUFscGhhID0gMDtcbiAgcHJpdmF0ZSBsaWdhc2VCZWFtVGltZXIgPSAwO1xuICBwcml2YXRlIGxpZ2FzZUJlYW1UYXJnZXRYID0gMDtcbiAgcHJpdmF0ZSBsaWdhc2VCZWFtVGFyZ2V0WSA9IDA7XG5cbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGlzRW5kZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBtaWRUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgdHJhY2tHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbm9kZXNMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgcHJpdmF0ZSBjYXJ0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBlY2hvU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBoZWxpY2FzZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgcHJvb2ZyZWFkZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHRocnVzdGVyRW1pdHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5QYXJ0aWNsZXMuUGFydGljbGVFbWl0dGVyO1xuXG4gIC8vIEhVRCBlbGVtZW50c1xuICBwcml2YXRlIGh1ZFRvcEJhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgdHJhY2tMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1pdG9zaXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29tYm9UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcHJvZ3Jlc3NGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0YXJnZXRQcm9tcHRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFnZ2luZ0xhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGVhZGluZ0xhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGF1c2VCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHBhdXNlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQm90dG9tIHRvdWNoL2NsaWNrIGNvbnRyb2wgZG9ja1xuICBwcml2YXRlIGRvY2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgY29udHJvbEJ1dHRvbnM6IENvbnRyb2xCdXR0b25VSVtdID0gW107XG5cbiAgLy8gT3ZlcmxheSBmb3IgcGF1c2UgLyBnYW1lIG92ZXJcbiAgcHJpdmF0ZSBvdmVybGF5R3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG92ZXJsYXlEaW0hOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG92ZXJsYXlCb3ghOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG92ZXJsYXlUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlCb2R5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheUJ0bjEhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG92ZXJsYXlCdG4xVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlCdG4yITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBvdmVybGF5QnRuMlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvdmVybGF5QnRuMyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgb3ZlcmxheUJ0bjNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwb3B1cHM6IEZsb2F0aW5nUG9wdXBbXSA9IFtdO1xuICBwcml2YXRlIGJhbm5lclRpbWVyID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1JhY2VTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE/OiB7IHRyYWNrSWQ/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGNvbnN0IGlkID0gZGF0YT8udHJhY2tJZCA/PyAxO1xuICAgIHRoaXMudHJhY2sgPSBUUkFDS1NbTWF0aC5tYXgoMCwgTWF0aC5taW4oVFJBQ0tTLmxlbmd0aCAtIDEsIGlkIC0gMSkpXTtcblxuICAgIHRoaXMubm9kZXMgPSBbXTtcbiAgICB0aGlzLm5vZGVWaXN1YWxzID0gbmV3IE1hcCgpO1xuICAgIHRoaXMucG9wdXBzID0gW107XG4gICAgdGhpcy5jb250cm9sQnV0dG9ucyA9IFtdO1xuXG4gICAgdGhpcy5jYXJ0V29ybGRYID0gMTIwO1xuICAgIHRoaXMuY2FydFNwZWVkID0gdGhpcy5nZXRUYXJnZXRCYXNlU3BlZWQoKTtcbiAgICB0aGlzLmNhcnRTdHVuVGltZXIgPSAwO1xuICAgIHRoaXMuY2FydEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMucHJvb2ZyZWFkZXJEaXN0ID0gMjQwO1xuICAgIHRoaXMucHJvb2ZyZWFkZXJMdW5nZSA9IDA7XG5cbiAgICB0aGlzLmFjdGl2ZU5vZGVJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5tYXhDb21ibyA9IDA7XG4gICAgdGhpcy5tYXRjaGVkQ291bnQgPSAwO1xuICAgIHRoaXMubWlzbWF0Y2hDb3VudCA9IDA7XG4gICAgdGhpcy5zdGl0Y2hlc0NvdW50ID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcblxuICAgIHRoaXMuZWxhcHNlZE1zID0gMDtcbiAgICB0aGlzLm1pdG9zaXNSZW1haW5pbmdTZWMgPSB0aGlzLnRyYWNrLm1pdG9zaXNMaW1pdFNlYztcbiAgICB0aGlzLnB1bHNlQ2hhcmdlID0gMjU7XG4gICAgdGhpcy5zdXJnZVRpbWVyID0gMDtcbiAgICB0aGlzLmVjaG9DaGFyZ2VzID0gMDtcbiAgICB0aGlzLmVjaG9Db29sZG93biA9IDA7XG5cbiAgICB0aGlzLmZvcmtDb2xsYXBzZVRpbWVyID0gMDtcbiAgICB0aGlzLm5leHRGb3JrQ29sbGFwc2VBdCA9IDEzO1xuICAgIHRoaXMud2F2ZVRpbWUgPSAwO1xuICAgIHRoaXMuY2FtZXJhU2hha2UgPSAwO1xuICAgIHRoaXMucHVsc2VXYXZlUmFkaXVzID0gLTE7XG4gICAgdGhpcy5wdWxzZVdhdmVBbHBoYSA9IDA7XG4gICAgdGhpcy5saWdhc2VCZWFtVGltZXIgPSAwO1xuICAgIHRoaXMuYmFubmVyVGltZXIgPSAwO1xuXG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuaXNFbmRlZCA9IGZhbHNlO1xuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gW107XG4gIH1cblxuICBwcml2YXRlIGdldFRhcmdldEJhc2VTcGVlZCgpOiBudW1iZXIge1xuICAgIGNvbnN0IHVwZyA9IGdldFNhdmUoKS51cGdyYWRlcztcbiAgICByZXR1cm4gdGhpcy50cmFjay5iYXNlU3BlZWQgKiAoMSArIHVwZy5zcGVlZEJvb3N0ICogMC4xMik7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVHJhY2tOb2RlcygpOiB2b2lkIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljIHNlZWRlZCBQUk5HIHBlciB0cmFjayBzbyBzcGVlZC1ydW5zIGFyZSBmYWlyIGFuZCByZXBlYXRhYmxlXG4gICAgbGV0IHNlZWQgPSB0aGlzLnRyYWNrLmlkICogOTMwMSArIDQ5Mjk3O1xuICAgIGNvbnN0IHJhbmQgPSAoKSA9PiB7XG4gICAgICBzZWVkID0gKHNlZWQgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgICAgcmV0dXJuIChzZWVkIC0gMSkgLyAyMTQ3NDgzNjQ2O1xuICAgIH07XG5cbiAgICBjb25zdCBwb3dlcnVwczogUG93ZXJVcFR5cGVbXSA9IFsnc3VyZ2UnLCAnZWNobycsICdwdWxzZSddO1xuICAgIGxldCBwSWR4ID0gMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy50cmFjay5ub2RlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgd29ybGRYID0gU1RBUlRfVFJBQ0tfWCArIGkgKiBOT0RFX1NQQUNJTkdfWDtcblxuICAgICAgLy8gUG93ZXItdXAgY2Fwc3VsZXMgYXQgc3RlYWR5IGludGVydmFsc1xuICAgICAgaWYgKGkgPiAzICYmIGkgJSB0aGlzLnRyYWNrLnBvd2VydXBJbnRlcnZhbCA9PT0gMCAmJiBpIDwgdGhpcy50cmFjay5ub2RlQ291bnQgLSAyKSB7XG4gICAgICAgIHRoaXMubm9kZXMucHVzaCh7XG4gICAgICAgICAgaW5kZXg6IGksXG4gICAgICAgICAgd29ybGRYLFxuICAgICAgICAgIGtpbmQ6ICdwb3dlcnVwJyxcbiAgICAgICAgICBwb3dlcnVwVHlwZTogcG93ZXJ1cHNbcElkeCAlIHBvd2VydXBzLmxlbmd0aF0sXG4gICAgICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgICAgIGZhaWxlZDogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgICBwSWR4ICs9IDE7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBPa2F6YWtpIGZyYWdtZW50IGdhcHMgb24gdGhlIGxhZ2dpbmcgc3RyYW5kXG4gICAgICBpZiAoaSA+IDIgJiYgaSAlIHRoaXMudHJhY2sub2themFraUludGVydmFsID09PSAwKSB7XG4gICAgICAgIHRoaXMubm9kZXMucHVzaCh7XG4gICAgICAgICAgaW5kZXg6IGksXG4gICAgICAgICAgd29ybGRYLFxuICAgICAgICAgIGtpbmQ6ICdva2F6YWtpJyxcbiAgICAgICAgICByZXNvbHZlZDogZmFsc2UsXG4gICAgICAgICAgZmFpbGVkOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBVViBEYW1hZ2UgQnVyc3RzIG9uIFRyYWNrIDIrXG4gICAgICBpZiAoaSA+IDQgJiYgdGhpcy50cmFjay51dkNoYW5jZSA+IDAgJiYgcmFuZCgpIDwgdGhpcy50cmFjay51dkNoYW5jZSkge1xuICAgICAgICB0aGlzLm5vZGVzLnB1c2goe1xuICAgICAgICAgIGluZGV4OiBpLFxuICAgICAgICAgIHdvcmxkWCxcbiAgICAgICAgICBraW5kOiAndXYnLFxuICAgICAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICAgICAgICBmYWlsZWQ6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YW5kYXJkIExlYWRpbmcgU3RyYW5kIG51Y2xlb3RpZGUgdGlsZSAoQSwgVCwgQywgRylcbiAgICAgIGNvbnN0IHRlbXBsYXRlQmFzZSA9IEJBU0VfTEVUVEVSU1tNYXRoLmZsb29yKHJhbmQoKSAqIDQpXTtcbiAgICAgIHRoaXMubm9kZXMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICB3b3JsZFgsXG4gICAgICAgIGtpbmQ6ICdiYXNlJyxcbiAgICAgICAgdGVtcGxhdGVCYXNlLFxuICAgICAgICBleHBlY3RlZEJhc2U6IENPTVBMRU1FTlRfTUFQW3RlbXBsYXRlQmFzZV0sXG4gICAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICAgICAgZmFpbGVkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZmluaXNoV29ybGRYID0gU1RBUlRfVFJBQ0tfWCArIHRoaXMudHJhY2subm9kZUNvdW50ICogTk9ERV9TUEFDSU5HX1ggKyAxMjA7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMuYnVpbGRUcmFja05vZGVzKCk7XG5cbiAgICAvLyBQYXJhbGxheCBjZWxsdWxhciBiYWNrZ3JvdW5kc1xuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCAnYmlvX2JnJykuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMubWlkVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCAnYmlvX21pZF9wYXJhbGxheCcpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0QWxwaGEoMC40Mik7XG5cbiAgICAvLyBUcmFjayAmIHN0cmFuZCByYWlscyBncmFwaGljcyBsYXllclxuICAgIHRoaXMudHJhY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubm9kZXNMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIEJ1aWxkIHZpc3VhbCBvYmplY3RzIGZvciBhbGwgdHJhY2sgbm9kZXNcbiAgICB0aGlzLmNyZWF0ZU5vZGVWaXN1YWxzKCk7XG5cbiAgICAvLyBUaHJ1c3RlciBwYXJ0aWNsZSBlbWl0dGVyIGJlaGluZCBjYXJ0XG4gICAgdGhpcy50aHJ1c3RlckVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoMCwgMCwgJ2dsb3dfZG90Jywge1xuICAgICAgc3BlZWRYOiB7IG1pbjogLTIyMCwgbWF4OiAtOTAgfSxcbiAgICAgIHNwZWVkWTogeyBtaW46IC0yOCwgbWF4OiAyOCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNTUsIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuODUsIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IDMyMCxcbiAgICAgIHRpbnQ6IFsweDFjZThmZiwgMHgyMmY1OGFdLFxuICAgICAgZnJlcXVlbmN5OiAzMCxcbiAgICAgIHF1YW50aXR5OiAxLFxuICAgIH0pO1xuXG4gICAgLy8gSGVsaWNhc2UgVW56aXBwZXIgYWhlYWQgb2YgcGxheWVyXG4gICAgdGhpcy5oZWxpY2FzZVNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnaGVsaWNhc2VfdW56aXBwZXJfYW5pbScpO1xuICAgIHRoaXMuaGVsaWNhc2VTcHJpdGUucGxheSgnaGVsaWNhc2Vfc3BpbicpO1xuXG4gICAgLy8gUHJvb2ZyZWFkZXIgRHJvbmUgdHJhaWxpbmcgYmVoaW5kIHBsYXllclxuICAgIHRoaXMucHJvb2ZyZWFkZXJTcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3Byb29mcmVhZGVyX2Ryb25lJyk7XG5cbiAgICAvLyBIZWxwZXIgUHJvdGVpbiBFY2hvIGhvbG9ncmFtIChoaWRkZW4gdW50aWwgYWN0aXZlKVxuICAgIHRoaXMuZWNob1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKDAsIDAsICdwb2x5bWVyYXNlX2NhcnQnKVxuICAgICAgLnNldFRpbnQoMHgxY2U4ZmYpXG4gICAgICAuc2V0QWxwaGEoMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFBsYXllciBQb2x5bWVyYXNlIFJhaWwtQ2FydFxuICAgIHRoaXMuY2FydFNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAncG9seW1lcmFzZV9jYXJ0X2FuaW0nKTtcbiAgICB0aGlzLmNhcnRTcHJpdGUucGxheSgnY2FydF9jcnVpc2UnKTtcblxuICAgIC8vIExhc2VyIGJlYW1zLCBwdWxzZSByaW5ncywgaGl0IHNwYXJrc1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gQnVpbGQgSFVEICYgQm90dG9tIENvbnRyb2wgRG9ja1xuICAgIHRoaXMuY3JlYXRlSHVkKCk7XG4gICAgdGhpcy5jcmVhdGVDb250cm9sRG9jaygpO1xuICAgIHRoaXMuY3JlYXRlT3ZlcmxheSgpO1xuXG4gICAgLy8gQmluZCBrZXlib2FyZCBpbnB1dHNcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuXG4gICAgdGhpcy5sYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMudW5iaW5kS2V5Ym9hcmQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2hvd0Jhbm5lcihgJHt0aGlzLnRyYWNrLm5hbWV9IFx1MjAxNCBVTlpJUCAmIE1BVENIIDUnIFx1MjE5MiAzJyFgLCAnIzFjZThmZicsIDIuMik7XG4gICAgdGhpcy5yZW5kZXJXb3JsZCgpO1xuICAgIHRoaXMucHVibGlzaFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU5vZGVWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCB2aXM6IE5vZGVWaXN1YWwgPSB7IGNvbnRhaW5lciB9O1xuXG4gICAgICBpZiAobm9kZS5raW5kID09PSAnYmFzZScgJiYgbm9kZS50ZW1wbGF0ZUJhc2UpIHtcbiAgICAgICAgY29uc3QgaW5mbyA9IEJBU0VfQ09MT1JTW25vZGUudGVtcGxhdGVCYXNlXTtcbiAgICAgICAgY29uc3QgdGlsZUJnID0gdGhpcy5hZGRcbiAgICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDUwLCA1MCwgaW5mby5kYXJrLCAwLjk2KVxuICAgICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCBpbmZvLmhleCwgMSk7XG4gICAgICAgIGNvbnN0IGxldHRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIDAsIG5vZGUudGVtcGxhdGVCYXNlLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogaW5mby5jc3MsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgICAgLy8gUGFpcmVkIGNvbXBsZW1lbnRhcnkgc2xvdCAoYXBwZWFycyBkaXJlY3RseSBhYm92ZSB3aGVuIG1hdGNoZWQpXG4gICAgICAgIGNvbnN0IGV4cEluZm8gPSBCQVNFX0NPTE9SU1tub2RlLmV4cGVjdGVkQmFzZSFdO1xuICAgICAgICBjb25zdCBwYWlyZWRCZyA9IHRoaXMuYWRkXG4gICAgICAgICAgLnJlY3RhbmdsZSgwLCAtNTYsIDQ0LCA0MCwgZXhwSW5mby5kYXJrLCAwLjk1KVxuICAgICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBleHBJbmZvLmhleCwgMSlcbiAgICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnN0IHBhaXJlZFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIC01Niwgbm9kZS5leHBlY3RlZEJhc2UhLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogZXhwSW5mby5jc3MsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgICAgY29udGFpbmVyLmFkZChbdGlsZUJnLCBsZXR0ZXJUZXh0LCBwYWlyZWRCZywgcGFpcmVkVGV4dF0pO1xuICAgICAgICB2aXMudGlsZUJnID0gdGlsZUJnO1xuICAgICAgICB2aXMubGV0dGVyVGV4dCA9IGxldHRlclRleHQ7XG4gICAgICAgIHZpcy5wYWlyZWRCZyA9IHBhaXJlZEJnO1xuICAgICAgICB2aXMucGFpcmVkVGV4dCA9IHBhaXJlZFRleHQ7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ29rYXpha2knKSB7XG4gICAgICAgIGNvbnN0IHRpbGVCZyA9IHRoaXMuYWRkXG4gICAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCA4NiwgNDIsIDB4MmMxMjRmLCAwLjk0KVxuICAgICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGZmYjgyZSwgMSk7XG4gICAgICAgIGNvbnN0IHRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIDAsICdPS0FaQUtJXFxuR0FQJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZiODJlJyxcbiAgICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgICAgY29udGFpbmVyLmFkZChbdGlsZUJnLCB0YWdUZXh0XSk7XG4gICAgICAgIHZpcy50aWxlQmcgPSB0aWxlQmc7XG4gICAgICAgIHZpcy50YWdUZXh0ID0gdGFnVGV4dDtcbiAgICAgIH0gZWxzZSBpZiAobm9kZS5raW5kID09PSAndXYnKSB7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAndXZfaGF6YXJkJykuc2V0U2NhbGUoMC4yOCk7XG4gICAgICAgIGNvbnN0IHRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIC00MCwgJ1VWIEJVUlNUJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmNjZlMCcsXG4gICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIwODMwY2MnLFxuICAgICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIGNvbnRhaW5lci5hZGQoW3Nwcml0ZSwgdGFnVGV4dF0pO1xuICAgICAgICB2aXMuc3ByaXRlID0gc3ByaXRlO1xuICAgICAgICB2aXMudGFnVGV4dCA9IHRhZ1RleHQ7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUua2luZCA9PT0gJ3Bvd2VydXAnICYmIG5vZGUucG93ZXJ1cFR5cGUpIHtcbiAgICAgICAgY29uc3QgZnJhbWUgPSBub2RlLnBvd2VydXBUeXBlID09PSAnc3VyZ2UnID8gMCA6IG5vZGUucG93ZXJ1cFR5cGUgPT09ICdlY2hvJyA/IDEgOiAyO1xuICAgICAgICBjb25zdCBsYWJlbCA9XG4gICAgICAgICAgbm9kZS5wb3dlcnVwVHlwZSA9PT0gJ3N1cmdlJ1xuICAgICAgICAgICAgPyAnQVRQIFNVUkdFJ1xuICAgICAgICAgICAgOiBub2RlLnBvd2VydXBUeXBlID09PSAnZWNobydcbiAgICAgICAgICAgICAgPyAnRUNITyBCT1QnXG4gICAgICAgICAgICAgIDogJ1BVTFNFIENPUkUnO1xuICAgICAgICBjb25zdCBjb2wgPVxuICAgICAgICAgIG5vZGUucG93ZXJ1cFR5cGUgPT09ICdzdXJnZSdcbiAgICAgICAgICAgID8gJyMyMmY1OGEnXG4gICAgICAgICAgICA6IG5vZGUucG93ZXJ1cFR5cGUgPT09ICdlY2hvJ1xuICAgICAgICAgICAgICA/ICcjMWNlOGZmJ1xuICAgICAgICAgICAgICA6ICcjZmY2NmQ5JztcblxuICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3Bvd2VydXBfb3JicycsIGZyYW1lKS5zZXRTY2FsZSgwLjI2KTtcbiAgICAgICAgY29uc3QgdGFnVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgLTM4LCBsYWJlbCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICAgIGNvbG9yOiBjb2wsXG4gICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDkxNTMyY2MnLFxuICAgICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIGNvbnRhaW5lci5hZGQoW3Nwcml0ZSwgdGFnVGV4dF0pO1xuICAgICAgICB2aXMuc3ByaXRlID0gc3ByaXRlO1xuICAgICAgICB2aXMudGFnVGV4dCA9IHRhZ1RleHQ7XG4gICAgICB9XG5cbiAgICAgIHRoaXMubm9kZXNMYXllci5hZGQoY29udGFpbmVyKTtcbiAgICAgIHRoaXMubm9kZVZpc3VhbHMuc2V0KG5vZGUuaW5kZXgsIHZpcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRUb3BCYXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNTYsIDB4MDcwZDI0LCAwLjg4KS5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLnRyYWNrTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgYCR7dGhpcy50cmFjay5uYW1lfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWNlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnByb2dyZXNzQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxODAsIDEwLCAweDE1MjM0YSwgMSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIDB4MWNlOGZmLCAwLjU1KTtcbiAgICB0aGlzLnByb2dyZXNzRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAwLCA4LCAweDIyZjU4YSwgMSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnRpbWVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMDA6MDAuMDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1pdG9zaXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGBNSVRPU0lTOiAke3RoaXMubWl0b3Npc1JlbWFpbmluZ1NlYy50b0ZpeGVkKDEpfXNgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZiODJlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLmNvbWJvVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ09NQk8geDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMjJmNThhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICAvLyBQYXVzZSAmIE11dGUgYnV0dG9ucyB0b3AtcmlnaHRcbiAgICB0aGlzLnBhdXNlQnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDQsIDM0LCAweDEyMjA0YSwgMC45NSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDFjZThmZiwgMC44KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnBhdXNlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSUknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZjdmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucGF1c2VCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy50b2dnbGVQYXVzZSgpKTtcblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ0LCAzNCwgMHgxMjIwNGEsIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgxY2U4ZmYsIDAuOClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBnYW1lQXVkaW8uaXNNdXRlZCgpID8gJ00nIDogJ1x1MjY2QScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZThmN2ZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gZ2FtZUF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNJyA6ICdcdTI2NkEnKTtcbiAgICB9KTtcblxuICAgIC8vIER5bmFtaWMgYWxlcnQgYmFubmVyICYgbmV4dC1ub2RlIGN1ZVxuICAgIHRoaXMuc3RhdHVzQmFubmVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFjZThmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzExMmNjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTQsIHk6IDUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMudGFyZ2V0UHJvbXB0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDkxNTMyZGQnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sYWdnaW5nTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgXCIzJyBcdTIxOTAgNScgTEFHR0lOR1wiLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmY3ZWM0JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMDkyOGNjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5sZWFkaW5nTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgXCI1JyBcdTIxOTIgMycgTEVBRElOR1wiLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjNGNmMGZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MWQzNmNjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDb250cm9sRG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLmRvY2tCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDk2LCAweDA2MGMyMiwgMC45MilcbiAgICAgIC5zZXRPcmlnaW4oMCwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDFjZThmZiwgMC4zNSk7XG5cbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAgIGNvbnN0IHNwZWNzOiBBcnJheTx7XG4gICAgICBpZDogc3RyaW5nO1xuICAgICAgbWFpbjogc3RyaW5nO1xuICAgICAgc3ViOiBzdHJpbmc7XG4gICAgICBjb2xvcjogbnVtYmVyO1xuICAgICAgZGFyazogbnVtYmVyO1xuICAgICAgYWN0aW9uOiAoKSA9PiB2b2lkO1xuICAgIH0+ID0gW1xuICAgICAge1xuICAgICAgICBpZDogJ0EnLFxuICAgICAgICBtYWluOiAnQScsXG4gICAgICAgIHN1YjogaXNDb2Fyc2UgPyAnQURFTklORScgOiAnS0VZIEEgLyAxJyxcbiAgICAgICAgY29sb3I6IEJBU0VfQ09MT1JTLkEuaGV4LFxuICAgICAgICBkYXJrOiBCQVNFX0NPTE9SUy5BLmRhcmssXG4gICAgICAgIGFjdGlvbjogKCkgPT4gdGhpcy5oYW5kbGVCYXNlSW5wdXQoJ0EnKSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnVCcsXG4gICAgICAgIG1haW46ICdUJyxcbiAgICAgICAgc3ViOiBpc0NvYXJzZSA/ICdUSFlNSU5FJyA6ICdLRVkgUyAvIDInLFxuICAgICAgICBjb2xvcjogQkFTRV9DT0xPUlMuVC5oZXgsXG4gICAgICAgIGRhcms6IEJBU0VfQ09MT1JTLlQuZGFyayxcbiAgICAgICAgYWN0aW9uOiAoKSA9PiB0aGlzLmhhbmRsZUJhc2VJbnB1dCgnVCcpLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdDJyxcbiAgICAgICAgbWFpbjogJ0MnLFxuICAgICAgICBzdWI6IGlzQ29hcnNlID8gJ0NZVE9TSU5FJyA6ICdLRVkgRCAvIDMnLFxuICAgICAgICBjb2xvcjogQkFTRV9DT0xPUlMuQy5oZXgsXG4gICAgICAgIGRhcms6IEJBU0VfQ09MT1JTLkMuZGFyayxcbiAgICAgICAgYWN0aW9uOiAoKSA9PiB0aGlzLmhhbmRsZUJhc2VJbnB1dCgnQycpLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdHJyxcbiAgICAgICAgbWFpbjogJ0cnLFxuICAgICAgICBzdWI6IGlzQ29hcnNlID8gJ0dVQU5JTkUnIDogJ0tFWSBGIC8gNCcsXG4gICAgICAgIGNvbG9yOiBCQVNFX0NPTE9SUy5HLmhleCxcbiAgICAgICAgZGFyazogQkFTRV9DT0xPUlMuRy5kYXJrLFxuICAgICAgICBhY3Rpb246ICgpID0+IHRoaXMuaGFuZGxlQmFzZUlucHV0KCdHJyksXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ1NUSVRDSCcsXG4gICAgICAgIG1haW46ICdTVElUQ0gnLFxuICAgICAgICBzdWI6IGlzQ29hcnNlID8gJ0xJR0FTRSAvIFVWJyA6ICdTUEFDRScsXG4gICAgICAgIGNvbG9yOiAweGZmYjgyZSxcbiAgICAgICAgZGFyazogMHgzYjI2MDksXG4gICAgICAgIGFjdGlvbjogKCkgPT4gdGhpcy5oYW5kbGVTdGl0Y2hJbnB1dCgpLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdQVUxTRScsXG4gICAgICAgIG1haW46ICdQVUxTRSAyNSUnLFxuICAgICAgICBzdWI6IGlzQ29hcnNlID8gJ05PVkEgV0FWRScgOiAnS0VZIEUnLFxuICAgICAgICBjb2xvcjogMHhmZjNjYTYsXG4gICAgICAgIGRhcms6IDB4MzgwYzMzLFxuICAgICAgICBhY3Rpb246ICgpID0+IHRoaXMuaGFuZGxlUHVsc2VJbnB1dCgpLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBzcCBvZiBzcGVjcykge1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyMCwgNjIsIHNwLmRhcmssIDAuOTYpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCBzcC5jb2xvciwgMC45NSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgY29uc3QgbWFpblRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBzcC5tYWluLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgc3Auc3ViLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6ICcjYzllNmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBiZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGdhbWVBdWRpby51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgICAgIHRoaXMuZmxhc2hCdXR0b24oYmcsIHNwLmNvbG9yLCBzcC5kYXJrKTtcbiAgICAgICAgc3AuYWN0aW9uKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5jb250cm9sQnV0dG9ucy5wdXNoKHtcbiAgICAgICAgaWQ6IHNwLmlkLFxuICAgICAgICBiZyxcbiAgICAgICAgbWFpblRleHQsXG4gICAgICAgIHN1YlRleHQsXG4gICAgICAgIGJhc2VDb2xvcjogc3AuY29sb3IsXG4gICAgICAgIGRhcmtDb2xvcjogc3AuZGFyayxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmxhc2hCdXR0b24oYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUsIGJyaWdodDogbnVtYmVyLCBkYXJrOiBudW1iZXIpOiB2b2lkIHtcbiAgICBiZy5zZXRGaWxsU3R5bGUoYnJpZ2h0LCAwLjY1KTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTAwLCAoKSA9PiB7XG4gICAgICBpZiAoYmcuc2NlbmUpIGJnLnNldEZpbGxTdHlsZShkYXJrLCAwLjk2KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKS5zZXREZXB0aCg1MCk7XG5cbiAgICB0aGlzLm92ZXJsYXlEaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDA0MDcxNCwgMC43OCkuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLm92ZXJsYXlCb3ggPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA0ODAsIDI5MCwgMHgwYjE2MzgsIDAuOTcpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHgxY2U4ZmYsIDAuOTUpO1xuXG4gICAgdGhpcy5vdmVybGF5VGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BBVVNFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWNlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm92ZXJsYXlCb2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjY2RlN2ZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMub3ZlcmxheUJ0bjEgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxODAsIDQ0LCAweDEwYTg3OCwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDIyZjU4YSwgMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5vdmVybGF5QnRuMVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JFU1VNRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDQxMjFjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm92ZXJsYXlCdG4yID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTUwLCA0NCwgMHgxNjIyNGQsIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgxY2U4ZmYsIDAuOSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5vdmVybGF5QnRuMlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xBQiBVUEdSQURFUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWNlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm92ZXJsYXlCdG4zID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTMwLCA0NCwgMHgyNjE4NGEsIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZjNjYTYsIDAuOSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5vdmVybGF5QnRuM1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RJVExFJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZjk2ZDAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMub3ZlcmxheUJ0bjEub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICBpZiAodGhpcy5pc0VuZGVkKSB7XG4gICAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IHRyYWNrSWQ6IHRoaXMudHJhY2suaWQgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm92ZXJsYXlCdG4yLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnTGFiU2NlbmUnLCB7IHJldHVyblRyYWNrSWQ6IHRoaXMudHJhY2suaWQgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm92ZXJsYXlCdG4zLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScsIHsgdHJhY2tJZDogdGhpcy50cmFjay5pZCB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMub3ZlcmxheUdyb3VwLmFkZChbXG4gICAgICB0aGlzLm92ZXJsYXlEaW0sXG4gICAgICB0aGlzLm92ZXJsYXlCb3gsXG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZSxcbiAgICAgIHRoaXMub3ZlcmxheUJvZHksXG4gICAgICB0aGlzLm92ZXJsYXlCdG4xLFxuICAgICAgdGhpcy5vdmVybGF5QnRuMVRleHQsXG4gICAgICB0aGlzLm92ZXJsYXlCdG4yLFxuICAgICAgdGhpcy5vdmVybGF5QnRuMlRleHQsXG4gICAgICB0aGlzLm92ZXJsYXlCdG4zLFxuICAgICAgdGhpcy5vdmVybGF5QnRuM1RleHQsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIG9uS2V5RG93biA9IChldjogS2V5Ym9hcmRFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmIChldi5yZXBlYXQpIHJldHVybjtcbiAgICBnYW1lQXVkaW8udW5sb2NrQW5kUGxheUJnbSgpO1xuICAgIGNvbnN0IGNvZGUgPSBldi5jb2RlO1xuXG4gICAgaWYgKGNvZGUgPT09ICdLZXlQJyB8fCBjb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgaWYgKCF0aGlzLmlzRW5kZWQpIHRoaXMudG9nZ2xlUGF1c2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGNvZGUgPT09ICdLZXlNJykge1xuICAgICAgY29uc3QgbXV0ZWQgPSBnYW1lQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ00nIDogJ1x1MjY2QScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmlzUGF1c2VkIHx8IHRoaXMuaXNFbmRlZCkgcmV0dXJuO1xuXG4gICAgaWYgKGNvZGUgPT09ICdLZXlBJyB8fCBjb2RlID09PSAnRGlnaXQxJykgdGhpcy5wcmVzc0J1dHRvbkFuZEhhbmRsZSgnQScpO1xuICAgIGVsc2UgaWYgKGNvZGUgPT09ICdLZXlTJyB8fCBjb2RlID09PSAnRGlnaXQyJykgdGhpcy5wcmVzc0J1dHRvbkFuZEhhbmRsZSgnVCcpO1xuICAgIGVsc2UgaWYgKGNvZGUgPT09ICdLZXlEJyB8fCBjb2RlID09PSAnRGlnaXQzJykgdGhpcy5wcmVzc0J1dHRvbkFuZEhhbmRsZSgnQycpO1xuICAgIGVsc2UgaWYgKGNvZGUgPT09ICdLZXlGJyB8fCBjb2RlID09PSAnRGlnaXQ0JykgdGhpcy5wcmVzc0J1dHRvbkFuZEhhbmRsZSgnRycpO1xuICAgIGVsc2UgaWYgKGNvZGUgPT09ICdTcGFjZScgfHwgY29kZSA9PT0gJ0RpZ2l0NScpIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnByZXNzQnV0dG9uQW5kSGFuZGxlKCdTVElUQ0gnKTtcbiAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlFJyB8fCBjb2RlID09PSAnS2V5UScgfHwgY29kZSA9PT0gJ1NoaWZ0TGVmdCcgfHwgY29kZSA9PT0gJ1NoaWZ0UmlnaHQnKSB7XG4gICAgICB0aGlzLnByZXNzQnV0dG9uQW5kSGFuZGxlKCdQVUxTRScpO1xuICAgIH1cbiAgfTtcblxuICBwcml2YXRlIHByZXNzQnV0dG9uQW5kSGFuZGxlKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBidG4gPSB0aGlzLmNvbnRyb2xCdXR0b25zLmZpbmQoKGIpID0+IGIuaWQgPT09IGlkKTtcbiAgICBpZiAoYnRuKSB0aGlzLmZsYXNoQnV0dG9uKGJ0bi5iZywgYnRuLmJhc2VDb2xvciwgYnRuLmRhcmtDb2xvcik7XG4gICAgaWYgKGlkID09PSAnQScgfHwgaWQgPT09ICdUJyB8fCBpZCA9PT0gJ0MnIHx8IGlkID09PSAnRycpIHtcbiAgICAgIHRoaXMuaGFuZGxlQmFzZUlucHV0KGlkKTtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnU1RJVENIJykge1xuICAgICAgdGhpcy5oYW5kbGVTdGl0Y2hJbnB1dCgpO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICdQVUxTRScpIHtcbiAgICAgIHRoaXMuaGFuZGxlUHVsc2VJbnB1dCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd24pO1xuICB9XG5cbiAgcHJpdmF0ZSB1bmJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMub25LZXlEb3duKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVQYXVzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0VuZGVkKSByZXR1cm47XG4gICAgdGhpcy5pc1BhdXNlZCA9ICF0aGlzLmlzUGF1c2VkO1xuICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldFRleHQoJ1JBQ0UgUEFVU0VEJykuc2V0Q29sb3IoJyMxY2U4ZmYnKTtcbiAgICB0aGlzLm92ZXJsYXlCb2R5LnNldFRleHQoXG4gICAgICBgVHJhY2s6ICR7dGhpcy50cmFjay5uYW1lfVxcbk1hdGNoIEFcdTIxOTRUICYgQ1x1MjE5NEcgb24gdGhlIDUnXHUyMTkyMycgTGVhZGluZyBTdHJhbmRcXG5TdGl0Y2ggT2themFraSBHYXBzICYgQ2xlYXIgVVYgQnVyc3RzIHdpdGggU1BBQ0VgLFxuICAgICk7XG4gICAgdGhpcy5vdmVybGF5QnRuMVRleHQuc2V0VGV4dCgnUkVTVU1FJyk7XG4gICAgdGhpcy5vdmVybGF5R3JvdXAuc2V0VmlzaWJsZSh0aGlzLmlzUGF1c2VkKTtcbiAgICB0aGlzLnB1Ymxpc2hTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZUJhc2VJbnB1dChiYXNlOiBCYXNlTGV0dGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQgfHwgdGhpcy5pc0VuZGVkKSByZXR1cm47XG4gICAgY29uc3Qgbm9kZSA9IHRoaXMuZ2V0TmV4dEFjdGlvbmFibGVOb2RlKCk7XG4gICAgaWYgKCFub2RlKSByZXR1cm47XG5cbiAgICAvLyBBbGxvdyBtYXRjaGluZyB3aGVuIHRoZSBub2RlIGlzIHdpdGhpbiBjb21mb3J0YWJsZSBzaWdodC9hY3Rpb24gcmFuZ2VcbiAgICBjb25zdCBkaXN0ID0gbm9kZS53b3JsZFggLSB0aGlzLmNhcnRXb3JsZFg7XG4gICAgaWYgKGRpc3QgPiAzNDApIHtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cCh0aGlzLmdldENhcnRTY3JlZW5YKCkgKyA0MCwgdGhpcy5nZXRDYXJ0U2NyZWVuWSgpIC0gNDYsICdUT08gRkFSIScsICcjOTRiOGRiJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKG5vZGUua2luZCAhPT0gJ2Jhc2UnKSB7XG4gICAgICAvLyBQcmVzc2luZyBhIG51Y2xlb3RpZGUgb24gYW4gT2themFraSBnYXAgb3IgVVYgYnVyc3QgcmVtaW5kcyB0aGUgcGxheWVyIHRvIHVzZSBMaWdhc2UvU3BhY2VcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChcbiAgICAgICAgdGhpcy5nZXRDYXJ0U2NyZWVuWCgpICsgMzAsXG4gICAgICAgIHRoaXMuZ2V0Q2FydFNjcmVlblkoKSAtIDQ4LFxuICAgICAgICBub2RlLmtpbmQgPT09ICdva2F6YWtpJyA/ICdVU0UgTElHQVNFIFtTUEFDRV0hJyA6ICdDTEVBUiBVViBbU1BBQ0VdIScsXG4gICAgICAgICcjZmZiODJlJyxcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGJhc2UgPT09IG5vZGUuZXhwZWN0ZWRCYXNlKSB7XG4gICAgICB0aGlzLnJlc29sdmVCYXNlU3VjY2Vzcyhub2RlLCBmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHJpZ2dlclByb29mcmVhZGVyUGVuYWx0eShub2RlLCBiYXNlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlU3RpdGNoSW5wdXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQgfHwgdGhpcy5pc0VuZGVkKSByZXR1cm47XG4gICAgY29uc3Qgbm9kZSA9IHRoaXMuZ2V0TmV4dEFjdGlvbmFibGVOb2RlKCk7XG4gICAgaWYgKCFub2RlKSByZXR1cm47XG5cbiAgICBjb25zdCB1cGcgPSBnZXRTYXZlKCkudXBncmFkZXM7XG4gICAgY29uc3Qgd2luZG93UmFuZ2UgPSAzMjAgKiAoMSArIHVwZy5saWdhc2VXaW5kb3cgKiAwLjI1KTtcbiAgICBjb25zdCBkaXN0ID0gbm9kZS53b3JsZFggLSB0aGlzLmNhcnRXb3JsZFg7XG4gICAgaWYgKGRpc3QgPiB3aW5kb3dSYW5nZSkge1xuICAgICAgdGhpcy5zcGF3blBvcHVwKHRoaXMuZ2V0Q2FydFNjcmVlblgoKSArIDMwLCB0aGlzLmdldENhcnRTY3JlZW5ZKCkgLSA0NiwgJ0FQUFJPQUNIIEdBUCEnLCAnI2ZmYjgyZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChub2RlLmtpbmQgPT09ICdva2F6YWtpJykge1xuICAgICAgbm9kZS5yZXNvbHZlZCA9IHRydWU7XG4gICAgICB0aGlzLnN0aXRjaGVzQ291bnQgKz0gMTtcbiAgICAgIHRoaXMuY29tYm8gKz0gMTtcbiAgICAgIHRoaXMubWF4Q29tYm8gPSBNYXRoLm1heCh0aGlzLm1heENvbWJvLCB0aGlzLmNvbWJvKTtcblxuICAgICAgY29uc3QgYm9udXNQdHMgPSAyMjAgKyB0aGlzLmNvbWJvICogMTUgKyB1cGcubGlnYXNlV2luZG93ICogNDA7XG4gICAgICB0aGlzLnNjb3JlICs9IGJvbnVzUHRzO1xuICAgICAgdGhpcy5hZGRQdWxzZUNoYXJnZSgxNik7XG4gICAgICB0aGlzLmNhcnRTcGVlZCA9IE1hdGgubWF4KHRoaXMuY2FydFNwZWVkLCB0aGlzLmdldFRhcmdldEJhc2VTcGVlZCgpICogMS4yOCk7XG4gICAgICB0aGlzLnByb29mcmVhZGVyRGlzdCA9IE1hdGgubWluKDI4MCwgdGhpcy5wcm9vZnJlYWRlckRpc3QgKyAyNCk7XG5cbiAgICAgIC8vIFVwZGF0ZSBPa2F6YWtpIG5vZGUgdmlzdWFsIHRvIHdlbGRlZCBncmVlblxuICAgICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZS5pbmRleCk7XG4gICAgICBpZiAodmlzPy50aWxlQmcgJiYgdmlzLnRhZ1RleHQpIHtcbiAgICAgICAgdmlzLnRpbGVCZy5zZXRGaWxsU3R5bGUoMHgwYjRmMzIsIDAuOTUpLnNldFN0cm9rZVN0eWxlKDMsIDB4MjJmNThhLCAxKTtcbiAgICAgICAgdmlzLnRhZ1RleHQuc2V0VGV4dCgnTElHQVNFXFxuV0VMREVEIScpLnNldENvbG9yKCcjMjJmNThhJyk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMubGlnYXNlQmVhbVRpbWVyID0gMC4yODtcbiAgICAgIHRoaXMubGlnYXNlQmVhbVRhcmdldFggPSB0aGlzLndvcmxkVG9TY3JlZW5YKG5vZGUud29ybGRYKTtcbiAgICAgIHRoaXMubGlnYXNlQmVhbVRhcmdldFkgPSB0aGlzLmdldFN0cmFuZFkobm9kZS53b3JsZFgsICdsYWdnaW5nJyk7XG5cbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdsaWdhc2Vfc3RpdGNoJyk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAodGhpcy5saWdhc2VCZWFtVGFyZ2V0WCwgdGhpcy5saWdhc2VCZWFtVGFyZ2V0WSAtIDI2LCBgU1RJVENIRUQhICske2JvbnVzUHRzfWAsICcjMjJmNThhJyk7XG4gICAgICB0aGlzLmFkdmFuY2VBY3RpdmVOb2RlKCk7XG4gICAgICB0aGlzLnB1Ymxpc2hTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChub2RlLmtpbmQgPT09ICd1dicpIHtcbiAgICAgIG5vZGUucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5jb21ibyArPSAxO1xuICAgICAgdGhpcy5tYXhDb21ibyA9IE1hdGgubWF4KHRoaXMubWF4Q29tYm8sIHRoaXMuY29tYm8pO1xuICAgICAgY29uc3QgcHRzID0gMTgwICsgdGhpcy5jb21ibyAqIDEwO1xuICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICB0aGlzLmFkZFB1bHNlQ2hhcmdlKDE0KTtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KG5vZGUuaW5kZXgpO1xuICAgICAgaWYgKHZpcykgdmlzLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgdGhpcy5saWdhc2VCZWFtVGltZXIgPSAwLjIyO1xuICAgICAgdGhpcy5saWdhc2VCZWFtVGFyZ2V0WCA9IHRoaXMud29ybGRUb1NjcmVlblgobm9kZS53b3JsZFgpO1xuICAgICAgdGhpcy5saWdhc2VCZWFtVGFyZ2V0WSA9IHRoaXMuZ2V0U3RyYW5kWShub2RlLndvcmxkWCwgJ2xlYWRpbmcnKTtcblxuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3V2X2NsZWFyJyk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAodGhpcy5saWdhc2VCZWFtVGFyZ2V0WCwgdGhpcy5saWdhc2VCZWFtVGFyZ2V0WSAtIDMwLCBgVVYgQ0xFQVJFRCEgKyR7cHRzfWAsICcjZmY3YWU2Jyk7XG4gICAgICB0aGlzLmFkdmFuY2VBY3RpdmVOb2RlKCk7XG4gICAgICB0aGlzLnB1Ymxpc2hTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc3Bhd25Qb3B1cChcbiAgICAgIHRoaXMuZ2V0Q2FydFNjcmVlblgoKSArIDMwLFxuICAgICAgdGhpcy5nZXRDYXJ0U2NyZWVuWSgpIC0gNDgsXG4gICAgICBgTUFUQ0ggJHtub2RlLnRlbXBsYXRlQmFzZX0gXHUyMTkyICR7bm9kZS5leHBlY3RlZEJhc2V9IWAsXG4gICAgICAnIzFjZThmZicsXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVQdWxzZUlucHV0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkIHx8IHRoaXMuaXNFbmRlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnB1bHNlQ2hhcmdlIDwgMTAwKSB7XG4gICAgICB0aGlzLnNwYXduUG9wdXAoXG4gICAgICAgIHRoaXMuZ2V0Q2FydFNjcmVlblgoKSxcbiAgICAgICAgdGhpcy5nZXRDYXJ0U2NyZWVuWSgpIC0gNTYsXG4gICAgICAgIGBQVUxTRSAke01hdGguZmxvb3IodGhpcy5wdWxzZUNoYXJnZSl9JWAsXG4gICAgICAgICcjZmY2NmQ5JyxcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wdWxzZUNoYXJnZSA9IDA7XG4gICAgdGhpcy5wdWxzZVdhdmVSYWRpdXMgPSAyNDtcbiAgICB0aGlzLnB1bHNlV2F2ZUFscGhhID0gMTtcbiAgICB0aGlzLmNhbWVyYVNoYWtlID0gMC4zMjtcbiAgICB0aGlzLnByb29mcmVhZGVyRGlzdCA9IE1hdGgubWluKDMwMCwgdGhpcy5wcm9vZnJlYWRlckRpc3QgKyAxMTApO1xuXG4gICAgLy8gQ2xlYXIgYWxsIFVWIGhhemFyZHMgJiBhdXRvLWNvbXBsZXRlIHRoZSBuZXh0IDMgbm9kZXMgYWhlYWQhXG4gICAgbGV0IGNsZWFyZWQgPSAwO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmFjdGl2ZU5vZGVJbmRleDsgaSA8IHRoaXMubm9kZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG4gPSB0aGlzLm5vZGVzW2ldO1xuICAgICAgaWYgKG4ucmVzb2x2ZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKG4ua2luZCA9PT0gJ3V2Jykge1xuICAgICAgICBuLnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobi5pbmRleCk7XG4gICAgICAgIGlmICh2aXMpIHZpcy5jb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgICBjbGVhcmVkICs9IDE7XG4gICAgICB9IGVsc2UgaWYgKGNsZWFyZWQgPCAzICYmIG4ud29ybGRYIC0gdGhpcy5jYXJ0V29ybGRYIDwgNjIwKSB7XG4gICAgICAgIGlmIChuLmtpbmQgPT09ICdiYXNlJykge1xuICAgICAgICAgIHRoaXMucmVzb2x2ZUJhc2VTdWNjZXNzKG4sIHRydWUpO1xuICAgICAgICAgIGNsZWFyZWQgKz0gMTtcbiAgICAgICAgfSBlbHNlIGlmIChuLmtpbmQgPT09ICdva2F6YWtpJykge1xuICAgICAgICAgIG4ucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc3RpdGNoZXNDb3VudCArPSAxO1xuICAgICAgICAgIGNvbnN0IHZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KG4uaW5kZXgpO1xuICAgICAgICAgIGlmICh2aXM/LnRpbGVCZyAmJiB2aXMudGFnVGV4dCkge1xuICAgICAgICAgICAgdmlzLnRpbGVCZy5zZXRGaWxsU3R5bGUoMHgwYjRmMzIsIDAuOTUpLnNldFN0cm9rZVN0eWxlKDMsIDB4MjJmNThhLCAxKTtcbiAgICAgICAgICAgIHZpcy50YWdUZXh0LnNldFRleHQoJ1BVTFNFXFxuV0VMREVEJykuc2V0Q29sb3IoJyMyMmY1OGEnKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAyMDA7XG4gICAgICAgICAgY2xlYXJlZCArPSAxO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5hZHZhbmNlQWN0aXZlTm9kZSgpO1xuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdwdWxzZV9ibGFzdCcpO1xuICAgIHRoaXMuc2hvd0Jhbm5lcignTU9MRUNVTEFSIFBVTFNFIE5PVkEhJywgJyNmZjY2ZDknLCAxLjUpO1xuICAgIHRoaXMucHVibGlzaFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVCYXNlU3VjY2Vzcyhub2RlOiBUcmFja05vZGUsIGJ5RWNobzogYm9vbGVhbik6IHZvaWQge1xuICAgIG5vZGUucmVzb2x2ZWQgPSB0cnVlO1xuICAgIG5vZGUucmVzb2x2ZWRCeUVjaG8gPSBieUVjaG87XG4gICAgdGhpcy5tYXRjaGVkQ291bnQgKz0gMTtcbiAgICB0aGlzLmNvbWJvICs9IDE7XG4gICAgdGhpcy5tYXhDb21ibyA9IE1hdGgubWF4KHRoaXMubWF4Q29tYm8sIHRoaXMuY29tYm8pO1xuXG4gICAgY29uc3Qgc3VyZ2VNdWx0ID0gdGhpcy5zdXJnZVRpbWVyID4gMCA/IDEuNSA6IDEuMDtcbiAgICBjb25zdCBwdHMgPSBNYXRoLnJvdW5kKCgxMDAgKyBNYXRoLm1pbih0aGlzLmNvbWJvLCAyMCkgKiAxNSkgKiBzdXJnZU11bHQpO1xuICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgaWYgKCFieUVjaG8pIHtcbiAgICAgIHRoaXMuYWRkUHVsc2VDaGFyZ2UoMTEpO1xuICAgICAgLy8gU3BlZWQgc3VyZ2Ugb24gZXZlcnkgMTAtY29tYm8gbWlsZXN0b25lIVxuICAgICAgaWYgKHRoaXMuY29tYm8gPiAwICYmIHRoaXMuY29tYm8gJSAxMCA9PT0gMCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJTcGVlZFN1cmdlKDMuMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jYXJ0U3BlZWQgPSBNYXRoLm1heCh0aGlzLmNhcnRTcGVlZCwgdGhpcy5nZXRUYXJnZXRCYXNlU3BlZWQoKSAqICgxLjEgKyBNYXRoLm1pbih0aGlzLmNvbWJvLCAxMikgKiAwLjAyNSkpO1xuICAgIHRoaXMucHJvb2ZyZWFkZXJEaXN0ID0gTWF0aC5taW4oMjg1LCB0aGlzLnByb29mcmVhZGVyRGlzdCArIDE0KTtcblxuICAgIC8vIFJldmVhbCBwYWlyZWQgbnVjbGVvdGlkZSB0aWxlIG9uIHRoZSBub2RlXG4gICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZS5pbmRleCk7XG4gICAgaWYgKHZpcz8ucGFpcmVkQmcgJiYgdmlzLnBhaXJlZFRleHQpIHtcbiAgICAgIHZpcy5wYWlyZWRCZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdmlzLnBhaXJlZFRleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9XG5cbiAgICBjb25zdCBzeCA9IHRoaXMud29ybGRUb1NjcmVlblgobm9kZS53b3JsZFgpO1xuICAgIGNvbnN0IHN5ID0gdGhpcy5nZXRTdHJhbmRZKG5vZGUud29ybGRYLCAnbGVhZGluZycpO1xuICAgIGNvbnN0IGNvbCA9IEJBU0VfQ09MT1JTW25vZGUuZXhwZWN0ZWRCYXNlIV0uY3NzO1xuXG4gICAgaWYgKGJ5RWNobykge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3BhaXJfb2snLCB7IHJhdGU6IDEuMjUgfSk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAoc3gsIHN5IC0gNzAsIGBFQ0hPICR7bm9kZS50ZW1wbGF0ZUJhc2V9LSR7bm9kZS5leHBlY3RlZEJhc2V9ICske3B0c31gLCAnIzFjZThmZicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jb21ibyA+PSA1ICYmIHRoaXMuY29tYm8gJSA1ID09PSAwKSB7XG4gICAgICBnYW1lQXVkaW8ucGxheVNmeCgncGFpcl9jb21ibycsIHsgcmF0ZTogMSArIE1hdGgubWluKHRoaXMuY29tYm8sIDE1KSAqIDAuMDIgfSk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAoc3gsIHN5IC0gNzQsIGAke3RoaXMuY29tYm99eCBDT01CTyEgKyR7cHRzfWAsICcjMjJmNThhJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdwYWlyX29rJywgeyByYXRlOiAwLjk2ICsgTWF0aC5taW4odGhpcy5jb21ibywgMTIpICogMC4wMyB9KTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChzeCwgc3kgLSA3MCwgYCR7bm9kZS50ZW1wbGF0ZUJhc2V9LSR7bm9kZS5leHBlY3RlZEJhc2V9ICske3B0c31gLCBjb2wpO1xuICAgIH1cblxuICAgIHRoaXMuYWR2YW5jZUFjdGl2ZU5vZGUoKTtcbiAgICB0aGlzLnB1Ymxpc2hTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUHJvb2ZyZWFkZXJQZW5hbHR5KG5vZGU6IFRyYWNrTm9kZSwgcHJlc3NlZDogQmFzZUxldHRlcik6IHZvaWQge1xuICAgIGNvbnN0IHVwZyA9IGdldFNhdmUoKS51cGdyYWRlcztcbiAgICBjb25zdCByZXNpc3QgPSAxIC0gdXBnLmJhY2t0cmFja1Jlc2lzdCAqIDAuMjU7XG5cbiAgICB0aGlzLm1pc21hdGNoQ291bnQgKz0gMTtcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLmNhcnRTdHVuVGltZXIgPSAwLjU1ICogcmVzaXN0O1xuICAgIHRoaXMuY2FydEZsYXNoVGltZXIgPSAwLjQ1O1xuICAgIHRoaXMuY2FtZXJhU2hha2UgPSAwLjI2O1xuICAgIHRoaXMucHJvb2ZyZWFkZXJMdW5nZSA9IDEuMDtcblxuICAgIC8vIEJhY2t0cmFjayBrbm9ja2JhY2sgYWxvbmcgdGhlIHJhaWxcbiAgICBjb25zdCBrbm9ja2JhY2sgPSAxMjUgKiByZXNpc3Q7XG4gICAgdGhpcy5jYXJ0V29ybGRYID0gTWF0aC5tYXgoODAsIHRoaXMuY2FydFdvcmxkWCAtIGtub2NrYmFjayk7XG4gICAgdGhpcy5jYXJ0U3BlZWQgPSB0aGlzLmdldFRhcmdldEJhc2VTcGVlZCgpICogMC4zNTtcbiAgICB0aGlzLnByb29mcmVhZGVyRGlzdCA9IE1hdGgubWF4KDQ4LCB0aGlzLnByb29mcmVhZGVyRGlzdCAtIDQyICogcmVzaXN0KTtcblxuICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdtaXNtYXRjaF9idXp6Jyk7XG4gICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgYFBST09GUkVBREVSIEJBQ0tUUkFDSyEgJHtub2RlLnRlbXBsYXRlQmFzZX0gUEFJUlMgV0lUSCAke25vZGUuZXhwZWN0ZWRCYXNlfSAoTk9UICR7cHJlc3NlZH0pYCxcbiAgICAgICcjZmY1Mjc3JyxcbiAgICAgIDEuNyxcbiAgICApO1xuICAgIHRoaXMuc3Bhd25Qb3B1cCh0aGlzLmdldENhcnRTY3JlZW5YKCksIHRoaXMuZ2V0Q2FydFNjcmVlblkoKSAtIDYyLCAnTUlTTUFUQ0ghJywgJyNmZjUyNzcnKTtcbiAgICB0aGlzLnB1Ymxpc2hTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU3BlZWRTdXJnZShkdXJhdGlvbkJhc2U6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHVwZyA9IGdldFNhdmUoKS51cGdyYWRlcztcbiAgICBjb25zdCBkdXIgPSBkdXJhdGlvbkJhc2UgKiAoMSArIHVwZy5wdWxzZUNoYXJnZSAqIDAuMjUpO1xuICAgIHRoaXMuc3VyZ2VUaW1lciA9IE1hdGgubWF4KHRoaXMuc3VyZ2VUaW1lciwgZHVyKTtcbiAgICBnYW1lQXVkaW8ucGxheVNmeCgnc3VyZ2VfYm9vc3QnKTtcbiAgICB0aGlzLnNob3dCYW5uZXIoJ0NFTExVTEFSIFNQRUVEIFNVUkdFISArNTAlIFNDT1JFJywgJyMyMmY1OGEnLCAxLjQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRQdWxzZUNoYXJnZShhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHVwZyA9IGdldFNhdmUoKS51cGdyYWRlcztcbiAgICBjb25zdCBtdWx0ID0gMSArIHVwZy5wdWxzZUNoYXJnZSAqIDAuMjU7XG4gICAgdGhpcy5wdWxzZUNoYXJnZSA9IE1hdGgubWluKDEwMCwgdGhpcy5wdWxzZUNoYXJnZSArIGFtb3VudCAqIG11bHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXROZXh0QWN0aW9uYWJsZU5vZGUoKTogVHJhY2tOb2RlIHwgbnVsbCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYWN0aXZlTm9kZUluZGV4OyBpIDwgdGhpcy5ub2Rlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbiA9IHRoaXMubm9kZXNbaV07XG4gICAgICBpZiAoIW4ucmVzb2x2ZWQgJiYgbi5raW5kICE9PSAncG93ZXJ1cCcpIHtcbiAgICAgICAgcmV0dXJuIG47XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlQWN0aXZlTm9kZSgpOiB2b2lkIHtcbiAgICB3aGlsZSAodGhpcy5hY3RpdmVOb2RlSW5kZXggPCB0aGlzLm5vZGVzLmxlbmd0aCAmJiB0aGlzLm5vZGVzW3RoaXMuYWN0aXZlTm9kZUluZGV4XS5yZXNvbHZlZCkge1xuICAgICAgdGhpcy5hY3RpdmVOb2RlSW5kZXggKz0gMTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dCYW5uZXIobXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcsIGR1cmF0aW9uU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lci5zZXRUZXh0KG1zZykuc2V0Q29sb3IoY29sb3IpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IGR1cmF0aW9uU2VjO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBvcHVwKHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA1MGIxZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5wb3B1cHMucHVzaCh7IHRleHQsIHZ5OiAtNTIsIGxpZmU6IDAuNzgsIG1heExpZmU6IDAuNzggfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFJ1bih3b246IGJvb2xlYW4sIHJlYXNvbjogUnVuUmVzdWx0WydyZWFzb24nXSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzRW5kZWQpIHJldHVybjtcbiAgICB0aGlzLmlzRW5kZWQgPSB0cnVlO1xuXG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICBjb25zdCB1cGcgPSBzYXZlLnVwZ3JhZGVzO1xuICAgIGNvbnN0IHNwZWVkQm9udXMgPSB3b24gPyBNYXRoLnJvdW5kKHRoaXMubWl0b3Npc1JlbWFpbmluZ1NlYyAqICgyMiArIHVwZy5zcGVlZEJvb3N0ICogOCkpIDogMDtcbiAgICBjb25zdCBmaW5hbFNjb3JlID0gdGhpcy5zY29yZSArIHNwZWVkQm9udXM7XG4gICAgY29uc3QgYXRwRWFybmVkID0gd29uXG4gICAgICA/IE1hdGgucm91bmQoODAgKyB0aGlzLnRyYWNrLmlkICogNDUgKyB0aGlzLnN0aXRjaGVzQ291bnQgKiAoMTIgKyB1cGcubGlnYXNlV2luZG93ICogNikgKyB0aGlzLm1heENvbWJvICogMylcbiAgICAgIDogTWF0aC5tYXgoMjAsIE1hdGgucm91bmQodGhpcy5tYXRjaGVkQ291bnQgKiAzKSk7XG5cbiAgICBzYXZlLmF0cENyZWRpdHMgKz0gYXRwRWFybmVkO1xuICAgIHNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc2F2ZS5oaWdoU2NvcmUsIGZpbmFsU2NvcmUpO1xuXG4gICAgbGV0IGlzTmV3QmVzdFRpbWUgPSBmYWxzZTtcbiAgICBpZiAod29uKSB7XG4gICAgICBpZiAodGhpcy50cmFjay5pZCA+PSBzYXZlLnVubG9ja2VkVHJhY2sgJiYgc2F2ZS51bmxvY2tlZFRyYWNrIDwgVFJBQ0tTLmxlbmd0aCkge1xuICAgICAgICBzYXZlLnVubG9ja2VkVHJhY2sgPSB0aGlzLnRyYWNrLmlkICsgMTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHByZXZCZXN0ID0gc2F2ZS5iZXN0VGltZXNNc1t0aGlzLnRyYWNrLmlkXTtcbiAgICAgIGlmICghcHJldkJlc3QgfHwgdGhpcy5lbGFwc2VkTXMgPCBwcmV2QmVzdCkge1xuICAgICAgICBzYXZlLmJlc3RUaW1lc01zW3RoaXMudHJhY2suaWRdID0gTWF0aC5yb3VuZCh0aGlzLmVsYXBzZWRNcyk7XG4gICAgICAgIGlzTmV3QmVzdFRpbWUgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIHZvaWQgcGVyc2lzdFNhdmUoc2F2ZSk7XG5cbiAgICBjb25zdCByZXN1bHQ6IFJ1blJlc3VsdCA9IHtcbiAgICAgIHRyYWNrSWQ6IHRoaXMudHJhY2suaWQsXG4gICAgICB3b24sXG4gICAgICByZWFzb24sXG4gICAgICBzY29yZTogZmluYWxTY29yZSxcbiAgICAgIGVsYXBzZWRNczogTWF0aC5yb3VuZCh0aGlzLmVsYXBzZWRNcyksXG4gICAgICBtYXRjaGVkQ291bnQ6IHRoaXMubWF0Y2hlZENvdW50LFxuICAgICAgbWlzbWF0Y2hDb3VudDogdGhpcy5taXNtYXRjaENvdW50LFxuICAgICAgc3RpdGNoZXNDb3VudDogdGhpcy5zdGl0Y2hlc0NvdW50LFxuICAgICAgbWF4Q29tYm86IHRoaXMubWF4Q29tYm8sXG4gICAgICBhdHBFYXJuZWQsXG4gICAgICBpc05ld0Jlc3RUaW1lLFxuICAgIH07XG5cbiAgICBpZiAod29uKSB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdNaXRvc2lzU2NlbmUnLCB7IHJlc3VsdCB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ21pc21hdGNoX2J1enonLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlXG4gICAgICAgIC5zZXRUZXh0KHJlYXNvbiA9PT0gJ3RpbWVvdXQnID8gJ01JVE9TSVMgQkVHQU4hJyA6ICdQUk9PRlJFQURFUiBJTlRFUkNFUFQhJylcbiAgICAgICAgLnNldENvbG9yKCcjZmY1Mjc3Jyk7XG4gICAgICB0aGlzLm92ZXJsYXlCb2R5LnNldFRleHQoXG4gICAgICAgIGBSZXBsaWNhdGlvbiBoYWx0ZWQgYXQgJHtNYXRoLnJvdW5kKHRoaXMuZ2V0UHJvZ3Jlc3MoKSAqIDEwMCl9JVxcblNjb3JlOiAke2ZpbmFsU2NvcmV9ICBcdTIwMjIgIEVhcm5lZCArJHthdHBFYXJuZWR9IEFUUCBDcmVkaXRzXFxuVXBncmFkZSB5b3VyIFBvbHltZXJhc2UgaW4gdGhlIEJpby1MYWIgb3IgUmV0cnkhYCxcbiAgICAgICk7XG4gICAgICB0aGlzLm92ZXJsYXlCdG4xVGV4dC5zZXRUZXh0KCdSRVRSWSBUUkFDSycpO1xuICAgICAgdGhpcy5vdmVybGF5R3JvdXAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMucHVibGlzaFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQcm9ncmVzcygpOiBudW1iZXIge1xuICAgIHJldHVybiBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICh0aGlzLmNhcnRXb3JsZFggLSAxMjApIC8gTWF0aC5tYXgoMSwgdGhpcy5maW5pc2hXb3JsZFggLSAxMjApLFxuICAgICAgMCxcbiAgICAgIDEsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgd29ybGRUb1NjcmVlblgod29ybGRYOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGFuY2hvclggPSB0aGlzLnNjYWxlLndpZHRoICogMC4yNztcbiAgICByZXR1cm4gYW5jaG9yWCArICh3b3JsZFggLSB0aGlzLmNhcnRXb3JsZFgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDYXJ0U2NyZWVuWCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnNjYWxlLndpZHRoICogMC4yNztcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VHJhY2tDZW50ZXJZKCk6IG51bWJlciB7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHRvcFNhZmUgPSA1ODtcbiAgICBjb25zdCBkb2NrSCA9IGggPCA0ODAgPyA3OCA6IDk2O1xuICAgIHJldHVybiB0b3BTYWZlICsgKGggLSB0b3BTYWZlIC0gZG9ja0gpICogMC41NDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RyYW5kWSh3b3JsZFg6IG51bWJlciwgc3RyYW5kOiAnbGVhZGluZycgfCAnbGFnZ2luZycpOiBudW1iZXIge1xuICAgIGNvbnN0IGNlbnRlclkgPSB0aGlzLmdldFRyYWNrQ2VudGVyWSgpO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBtYXhTcGxpdCA9IE1hdGgubWluKDcyLCBoICogMC4xNDUpO1xuICAgIGNvbnN0IGhlbGljYXNlV29ybGRYID0gdGhpcy5jYXJ0V29ybGRYICsgTWF0aC5taW4oNDIwLCB0aGlzLnNjYWxlLndpZHRoICogMC40NCk7XG5cbiAgICAvLyBTbW9vdGggdW56aXAgdHJhbnNpdGlvbiBhcm91bmQgSGVsaWNhc2VcbiAgICBjb25zdCBkeCA9IHdvcmxkWCAtIGhlbGljYXNlV29ybGRYO1xuICAgIGNvbnN0IHR1cmJ1bGVuY2UgPSB0aGlzLmZvcmtDb2xsYXBzZVRpbWVyID4gMCA/IDEuNTUgOiAxLjA7XG4gICAgY29uc3Qgd2F2ZUFtcCA9IE1hdGgubWluKDIwLCBoICogMC4wMzgpICogdHVyYnVsZW5jZTtcbiAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4od29ybGRYICogMC4wMDg1IC0gdGhpcy53YXZlVGltZSAqIDIuOCkgKiB3YXZlQW1wO1xuXG4gICAgaWYgKGR4ID4gMCkge1xuICAgICAgLy8gQ2xvc2VkIHR3aXN0aW5nIGRvdWJsZSBoZWxpeCBhaGVhZCBvZiBIZWxpY2FzZVxuICAgICAgY29uc3QgdHdpc3QgPSBNYXRoLnNpbih3b3JsZFggKiAwLjAxNyAtIHRoaXMud2F2ZVRpbWUgKiA0LjIpICogKG1heFNwbGl0ICogMC42Mik7XG4gICAgICByZXR1cm4gY2VudGVyWSArIChzdHJhbmQgPT09ICdsZWFkaW5nJyA/IHR3aXN0IDogLXR3aXN0KTtcbiAgICB9XG5cbiAgICAvLyBVbnppcHBlZCByYWlscyBiZWhpbmQgSGVsaWNhc2VcbiAgICBjb25zdCBvcGVuVCA9IFBoYXNlci5NYXRoLkNsYW1wKC1keCAvIDE1MCwgMCwgMSk7XG4gICAgY29uc3Qgc3BsaXQgPSBvcGVuVCAqIG1heFNwbGl0O1xuICAgIHJldHVybiBzdHJhbmQgPT09ICdsZWFkaW5nJyA/IGNlbnRlclkgKyBzcGxpdCArIHdhdmUgOiBjZW50ZXJZIC0gc3BsaXQgKyB3YXZlICogMC43O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDYXJ0U2NyZWVuWSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmdldFN0cmFuZFkodGhpcy5jYXJ0V29ybGRYLCAnbGVhZGluZycpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCB8fCB0aGlzLmlzRW5kZWQpIHJldHVybjtcblxuICAgIHRoaXMud2F2ZVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5lbGFwc2VkTXMgKz0gZHQgKiAxMDAwO1xuICAgIHRoaXMubWl0b3Npc1JlbWFpbmluZ1NlYyA9IE1hdGgubWF4KDAsIHRoaXMubWl0b3Npc1JlbWFpbmluZ1NlYyAtIGR0KTtcblxuICAgIGlmICh0aGlzLm1pdG9zaXNSZW1haW5pbmdTZWMgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hSdW4oZmFsc2UsICd0aW1lb3V0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2FydFN0dW5UaW1lciA+IDApIHRoaXMuY2FydFN0dW5UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2FydFN0dW5UaW1lciAtIGR0KTtcbiAgICBpZiAodGhpcy5jYXJ0Rmxhc2hUaW1lciA+IDApIHRoaXMuY2FydEZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmNhcnRGbGFzaFRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLnN1cmdlVGltZXIgPiAwKSB0aGlzLnN1cmdlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN1cmdlVGltZXIgLSBkdCk7XG4gICAgaWYgKHRoaXMuY2FtZXJhU2hha2UgPiAwKSB0aGlzLmNhbWVyYVNoYWtlID0gTWF0aC5tYXgoMCwgdGhpcy5jYW1lcmFTaGFrZSAtIGR0KTtcbiAgICBpZiAodGhpcy5wcm9vZnJlYWRlckx1bmdlID4gMCkgdGhpcy5wcm9vZnJlYWRlckx1bmdlID0gTWF0aC5tYXgoMCwgdGhpcy5wcm9vZnJlYWRlckx1bmdlIC0gZHQgKiAyLjUpO1xuICAgIGlmICh0aGlzLmxpZ2FzZUJlYW1UaW1lciA+IDApIHRoaXMubGlnYXNlQmVhbVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5saWdhc2VCZWFtVGltZXIgLSBkdCk7XG5cbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA8PSAwKSB0aGlzLnN0YXR1c0Jhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBQdWxzZSBzaG9ja3dhdmUgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMucHVsc2VXYXZlUmFkaXVzID49IDApIHtcbiAgICAgIHRoaXMucHVsc2VXYXZlUmFkaXVzICs9IGR0ICogMTI1MDtcbiAgICAgIHRoaXMucHVsc2VXYXZlQWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gdGhpcy5wdWxzZVdhdmVSYWRpdXMgLyAodGhpcy5zY2FsZS53aWR0aCAqIDAuOTUpKTtcbiAgICAgIGlmICh0aGlzLnB1bHNlV2F2ZUFscGhhIDw9IDApIHRoaXMucHVsc2VXYXZlUmFkaXVzID0gLTE7XG4gICAgfVxuXG4gICAgLy8gVW5wcmVkaWN0YWJsZSBGb3JrIENvbGxhcHNlIGV2ZW50cyBvbiBUcmFja3MgMytcbiAgICBpZiAodGhpcy50cmFjay5mb3JrQ29sbGFwc2VFbmFibGVkKSB7XG4gICAgICBpZiAodGhpcy5mb3JrQ29sbGFwc2VUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5mb3JrQ29sbGFwc2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZm9ya0NvbGxhcHNlVGltZXIgLSBkdCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZWxhcHNlZE1zIC8gMTAwMCA+PSB0aGlzLm5leHRGb3JrQ29sbGFwc2VBdCkge1xuICAgICAgICB0aGlzLmZvcmtDb2xsYXBzZVRpbWVyID0gNC4yO1xuICAgICAgICB0aGlzLm5leHRGb3JrQ29sbGFwc2VBdCA9IHRoaXMuZWxhcHNlZE1zIC8gMTAwMCArIDE2O1xuICAgICAgICB0aGlzLmNhbWVyYVNoYWtlID0gMC4yODtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3V2X3dhcm4nKTtcbiAgICAgICAgdGhpcy5zaG93QmFubmVyKCdGT1JLIENPTExBUFNFISBSQUlMIFRVUkJVTEVOQ0UgU1VSR0UhJywgJyNmZmI4MmUnLCAyLjApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbXB1dGUgZGVzaXJlZCBzcGVlZFxuICAgIGNvbnN0IGJhc2VTcGVlZCA9IHRoaXMuZ2V0VGFyZ2V0QmFzZVNwZWVkKCk7XG4gICAgY29uc3Qgc3VyZ2VNdWx0ID0gdGhpcy5zdXJnZVRpbWVyID4gMCA/IDEuNDggOiAxLjA7XG4gICAgY29uc3QgY29sbGFwc2VNdWx0ID0gdGhpcy5mb3JrQ29sbGFwc2VUaW1lciA+IDAgPyAxLjE4IDogMS4wO1xuICAgIGNvbnN0IHRhcmdldFNwZWVkID0gdGhpcy5jYXJ0U3R1blRpbWVyID4gMCA/IGJhc2VTcGVlZCAqIDAuMjUgOiBiYXNlU3BlZWQgKiBzdXJnZU11bHQgKiBjb2xsYXBzZU11bHQ7XG4gICAgdGhpcy5jYXJ0U3BlZWQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jYXJ0U3BlZWQsIHRhcmdldFNwZWVkLCBNYXRoLm1pbigxLCBkdCAqIDUpKTtcblxuICAgIC8vIENoZWNrIG5leHQgdW5yZXNvbHZlZCBub2RlIGFoZWFkXG4gICAgY29uc3QgbmV4dE5vZGUgPSB0aGlzLm5vZGVzW3RoaXMuYWN0aXZlTm9kZUluZGV4XTtcbiAgICBsZXQgY2FuQWR2YW5jZSA9IHRydWU7XG5cbiAgICBpZiAobmV4dE5vZGUgJiYgIW5leHROb2RlLnJlc29sdmVkKSB7XG4gICAgICBjb25zdCBkaXN0ID0gbmV4dE5vZGUud29ybGRYIC0gdGhpcy5jYXJ0V29ybGRYO1xuXG4gICAgICAvLyBBdXRvLWNvbGxlY3QgcG93ZXItdXAgY2Fwc3VsZXMgb24gdG91Y2hcbiAgICAgIGlmIChuZXh0Tm9kZS5raW5kID09PSAncG93ZXJ1cCcgJiYgZGlzdCA8PSA0Nikge1xuICAgICAgICB0aGlzLmNvbGxlY3RQb3dlclVwKG5leHROb2RlKTtcbiAgICAgIH0gZWxzZSBpZiAobmV4dE5vZGUua2luZCA9PT0gJ3V2JyAmJiBkaXN0IDw9IDM0KSB7XG4gICAgICAgIC8vIENvbGxpZGVkIHdpdGggdW5jbGVhcmVkIFVWIGRhbWFnZSBidXJzdCFcbiAgICAgICAgbmV4dE5vZGUucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgICBuZXh0Tm9kZS5mYWlsZWQgPSB0cnVlO1xuICAgICAgICBjb25zdCB2aXMgPSB0aGlzLm5vZGVWaXN1YWxzLmdldChuZXh0Tm9kZS5pbmRleCk7XG4gICAgICAgIGlmICh2aXMpIHZpcy5jb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuY29tYm8gPSAwO1xuICAgICAgICB0aGlzLmNhcnRTdHVuVGltZXIgPSAwLjc7XG4gICAgICAgIHRoaXMuY2FydEZsYXNoVGltZXIgPSAwLjU7XG4gICAgICAgIHRoaXMuY2FtZXJhU2hha2UgPSAwLjM1O1xuICAgICAgICB0aGlzLnByb29mcmVhZGVyRGlzdCA9IE1hdGgubWF4KDQwLCB0aGlzLnByb29mcmVhZGVyRGlzdCAtIDU1KTtcbiAgICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ21pc21hdGNoX2J1enonKTtcbiAgICAgICAgdGhpcy5zaG93QmFubmVyKCdVViBEQU1BR0UgSElUISBDTEVBUiBXSVRIIFNQQUNFIScsICcjZmY2NmUwJywgMS42KTtcbiAgICAgICAgdGhpcy5hZHZhbmNlQWN0aXZlTm9kZSgpO1xuICAgICAgfSBlbHNlIGlmICgobmV4dE5vZGUua2luZCA9PT0gJ2Jhc2UnIHx8IG5leHROb2RlLmtpbmQgPT09ICdva2F6YWtpJykgJiYgZGlzdCA8PSA1Nikge1xuICAgICAgICAvLyBIb2xkIGF0IHRoZSBub2RlIHVudGlsIG1hdGNoZWQvc3RpdGNoZWQgd2hpbGUgUHJvb2ZyZWFkZXIgY3JlZXBzIGNsb3NlciFcbiAgICAgICAgY2FuQWR2YW5jZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLmNhcnRTcGVlZCA9IDA7XG4gICAgICAgIHRoaXMucHJvb2ZyZWFkZXJEaXN0IC09IGR0ICogMzY7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGVscGVyIFByb3RlaW4gRWNobyBhdXRvLW1hdGNoZXMgdXBjb21pbmcgYmFzZSBub2Rlc1xuICAgIGlmICh0aGlzLmVjaG9DaGFyZ2VzID4gMCkge1xuICAgICAgdGhpcy5lY2hvQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmVjaG9Db29sZG93biAtIGR0KTtcbiAgICAgIGNvbnN0IGFjdGlvbk5vZGUgPSB0aGlzLmdldE5leHRBY3Rpb25hYmxlTm9kZSgpO1xuICAgICAgaWYgKFxuICAgICAgICBhY3Rpb25Ob2RlICYmXG4gICAgICAgIGFjdGlvbk5vZGUua2luZCA9PT0gJ2Jhc2UnICYmXG4gICAgICAgIGFjdGlvbk5vZGUud29ybGRYIC0gdGhpcy5jYXJ0V29ybGRYIDwgMjMwICYmXG4gICAgICAgIHRoaXMuZWNob0Nvb2xkb3duIDw9IDBcbiAgICAgICkge1xuICAgICAgICB0aGlzLmVjaG9DaGFyZ2VzIC09IDE7XG4gICAgICAgIHRoaXMuZWNob0Nvb2xkb3duID0gMC4yNTtcbiAgICAgICAgdGhpcy5yZXNvbHZlQmFzZVN1Y2Nlc3MoYWN0aW9uTm9kZSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGNhbkFkdmFuY2UpIHtcbiAgICAgIHRoaXMuY2FydFdvcmxkWCArPSB0aGlzLmNhcnRTcGVlZCAqIGR0O1xuICAgICAgLy8gUHJvb2ZyZWFkZXIgc2xvd2x5IHJlY292ZXJzIGRpc3RhbmNlIHdoZW4gcGxheWVyIGlzIGNydWlzaW5nIHNtb290aGx5XG4gICAgICB0aGlzLnByb29mcmVhZGVyRGlzdCA9IE1hdGgubWluKDI2NSwgdGhpcy5wcm9vZnJlYWRlckRpc3QgKyBkdCAqIDEwKTtcbiAgICB9XG5cbiAgICAvLyBQcm9vZnJlYWRlciBjYXRjaCBjaGVja1xuICAgIGlmICh0aGlzLnByb29mcmVhZGVyRGlzdCA8PSAyOCkge1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hSdW4oZmFsc2UsICdwcm9vZnJlYWRlcicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnByb29mcmVhZGVyRGlzdCA9IDE3NTtcbiAgICAgICAgdGhpcy5jYXJ0Rmxhc2hUaW1lciA9IDAuNDU7XG4gICAgICAgIHRoaXMuY2FtZXJhU2hha2UgPSAwLjM7XG4gICAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCdtaXNtYXRjaF9idXp6Jyk7XG4gICAgICAgIHRoaXMuc2hvd0Jhbm5lcihgUFJPT0ZSRUFERVIgV0FSTklORyEgKCR7dGhpcy5saXZlc30gU0hJRUxEIExFRlQpYCwgJyNmZjUyNzcnLCAxLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZpbmlzaCBsaW5lIGNoZWNrIVxuICAgIGlmICh0aGlzLmNhcnRXb3JsZFggPj0gdGhpcy5maW5pc2hXb3JsZFgpIHtcbiAgICAgIHRoaXMuZmluaXNoUnVuKHRydWUsICdjb21wbGV0ZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTY3JvbGwgYmFja2dyb3VuZHMgcHJvcG9ydGlvbmFsIHRvIGNhcnQgc3BlZWRcbiAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9IHRoaXMuY2FydFNwZWVkICogZHQgKiAwLjE2O1xuICAgIHRoaXMubWlkVGlsZS50aWxlUG9zaXRpb25YICs9IHRoaXMuY2FydFNwZWVkICogZHQgKiAwLjQ4O1xuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIHBvcHVwc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBvcHVwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucG9wdXBzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgcC50ZXh0LnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSkpO1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHAudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucG9wdXBzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlcldvcmxkKCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG4gICAgdGhpcy5wdWJsaXNoU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29sbGVjdFBvd2VyVXAobm9kZTogVHJhY2tOb2RlKTogdm9pZCB7XG4gICAgbm9kZS5yZXNvbHZlZCA9IHRydWU7XG4gICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZS5pbmRleCk7XG4gICAgaWYgKHZpcykgdmlzLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IHN4ID0gdGhpcy53b3JsZFRvU2NyZWVuWChub2RlLndvcmxkWCk7XG4gICAgY29uc3Qgc3kgPSB0aGlzLmdldFN0cmFuZFkobm9kZS53b3JsZFgsICdsZWFkaW5nJyk7XG5cbiAgICBpZiAobm9kZS5wb3dlcnVwVHlwZSA9PT0gJ3N1cmdlJykge1xuICAgICAgdGhpcy50cmlnZ2VyU3BlZWRTdXJnZSg0LjUpO1xuICAgICAgdGhpcy5zcGF3blBvcHVwKHN4LCBzeSAtIDQ2LCAnQVRQIFNQRUVEIFNVUkdFIScsICcjMjJmNThhJyk7XG4gICAgfSBlbHNlIGlmIChub2RlLnBvd2VydXBUeXBlID09PSAnZWNobycpIHtcbiAgICAgIGNvbnN0IGJvbnVzID0gZ2V0U2F2ZSgpLnVwZ3JhZGVzLnB1bHNlQ2hhcmdlID4gMCA/IDEgOiAwO1xuICAgICAgdGhpcy5lY2hvQ2hhcmdlcyArPSA0ICsgYm9udXM7XG4gICAgICBnYW1lQXVkaW8ucGxheVNmeCgnZWNob19zcGF3bicpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdIRUxQRVIgUFJPVEVJTiBFQ0hPIERFUExPWUVEIScsICcjMWNlOGZmJywgMS41KTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChzeCwgc3kgLSA0NiwgYCskezQgKyBib251c30gQVVUTy1NQVRDSEVTYCwgJyMxY2U4ZmYnKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUucG93ZXJ1cFR5cGUgPT09ICdwdWxzZScpIHtcbiAgICAgIHRoaXMuYWRkUHVsc2VDaGFyZ2UoNTApO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3BhaXJfY29tYm8nLCB7IHJhdGU6IDEuMiB9KTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChzeCwgc3kgLSA0NiwgJys1MCUgUFVMU0UgQ0hBUkdFIScsICcjZmY2NmQ5Jyk7XG4gICAgfVxuXG4gICAgdGhpcy5hZHZhbmNlQWN0aXZlTm9kZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3Qgc2hha2VYID0gdGhpcy5jYW1lcmFTaGFrZSA+IDAgPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCA6IDA7XG4gICAgY29uc3Qgc2hha2VZID0gdGhpcy5jYW1lcmFTaGFrZSA+IDAgPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCA6IDA7XG5cbiAgICB0aGlzLnRyYWNrR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuXG4gICAgY29uc3Qgc3RhcnRXb3JsZCA9IHRoaXMuY2FydFdvcmxkWCAtIHdpZHRoICogMC4zNTtcbiAgICBjb25zdCBlbmRXb3JsZCA9IHRoaXMuY2FydFdvcmxkWCArIHdpZHRoICogMC44NTtcbiAgICBjb25zdCBoZWxpY2FzZVdvcmxkWCA9IHRoaXMuY2FydFdvcmxkWCArIE1hdGgubWluKDQyMCwgd2lkdGggKiAwLjQ0KTtcblxuICAgIC8vIDEuIERyYXcgSHlkcm9nZW4tQm9uZCBydW5ncyBhaGVhZCBvZiBIZWxpY2FzZSAoY2xvc2VkIGRvdWJsZSBoZWxpeClcbiAgICBjb25zdCBydW5nU3RlcCA9IDI4O1xuICAgIGNvbnN0IGZpcnN0UnVuZyA9IE1hdGguY2VpbChoZWxpY2FzZVdvcmxkWCAvIHJ1bmdTdGVwKSAqIHJ1bmdTdGVwO1xuICAgIGZvciAobGV0IHd4ID0gZmlyc3RSdW5nOyB3eCA8IGVuZFdvcmxkOyB3eCArPSBydW5nU3RlcCkge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLndvcmxkVG9TY3JlZW5YKHd4KSArIHNoYWtlWDtcbiAgICAgIGNvbnN0IHkxID0gdGhpcy5nZXRTdHJhbmRZKHd4LCAnbGVhZGluZycpICsgc2hha2VZO1xuICAgICAgY29uc3QgeTIgPSB0aGlzLmdldFN0cmFuZFkod3gsICdsYWdnaW5nJykgKyBzaGFrZVk7XG4gICAgICBjb25zdCBjb2wgPSBCQVNFX0NPTE9SU1tCQVNFX0xFVFRFUlNbTWF0aC5hYnMoTWF0aC5mbG9vcih3eCAvIHJ1bmdTdGVwKSkgJSA0XV0uaGV4O1xuICAgICAgdGhpcy50cmFja0dmeC5saW5lU3R5bGUoMywgY29sLCAwLjU1KTtcbiAgICAgIHRoaXMudHJhY2tHZngubGluZUJldHdlZW4oc3gsIHkxLCBzeCwgeTIpO1xuICAgIH1cblxuICAgIC8vIDIuIERyYXcgTGFnZ2luZyBTdHJhbmQgUmFpbCAoVXBwZXIgXHUyMDE0IDMnIDwtIDUnKVxuICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDEwLCAweGZmM2NhNiwgMC4xNik7XG4gICAgdGhpcy5zdHJva2VTdHJhbmQoc3RhcnRXb3JsZCwgZW5kV29ybGQsICdsYWdnaW5nJywgc2hha2VYLCBzaGFrZVkpO1xuICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDQsIDB4ZmYzY2E2LCAwLjg4KTtcbiAgICB0aGlzLnN0cm9rZVN0cmFuZChzdGFydFdvcmxkLCBlbmRXb3JsZCwgJ2xhZ2dpbmcnLCBzaGFrZVgsIHNoYWtlWSk7XG5cbiAgICAvLyAzLiBEcmF3IExlYWRpbmcgU3RyYW5kIFJhaWwgKExvd2VyIFx1MjAxNCA1JyAtPiAzJylcbiAgICB0aGlzLnRyYWNrR2Z4LmxpbmVTdHlsZSgxMiwgMHgxY2U4ZmYsIDAuMik7XG4gICAgdGhpcy5zdHJva2VTdHJhbmQoc3RhcnRXb3JsZCwgZW5kV29ybGQsICdsZWFkaW5nJywgc2hha2VYLCBzaGFrZVkpO1xuICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDQsIDB4MWNlOGZmLCAwLjk2KTtcbiAgICB0aGlzLnN0cm9rZVN0cmFuZChzdGFydFdvcmxkLCBlbmRXb3JsZCwgJ2xlYWRpbmcnLCBzaGFrZVgsIHNoYWtlWSk7XG5cbiAgICAvLyA0LiBDcmlzcCA1JyAtPiAzJyBkaXJlY3Rpb25hbCBjaGV2cm9ucyBhbG9uZyB0aGUgTGVhZGluZyBTdHJhbmQgYmVoaW5kIEhlbGljYXNlXG4gICAgY29uc3QgYXJyb3dTdGVwID0gMTE1O1xuICAgIGNvbnN0IGZpcnN0QXJyb3cgPSBNYXRoLmZsb29yKHN0YXJ0V29ybGQgLyBhcnJvd1N0ZXApICogYXJyb3dTdGVwO1xuICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDIuNSwgMHgyMmY1OGEsIDAuNzIpO1xuICAgIGZvciAobGV0IHd4ID0gZmlyc3RBcnJvdzsgd3ggPCBoZWxpY2FzZVdvcmxkWCAtIDMwOyB3eCArPSBhcnJvd1N0ZXApIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy53b3JsZFRvU2NyZWVuWCh3eCkgKyBzaGFrZVg7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuZ2V0U3RyYW5kWSh3eCwgJ2xlYWRpbmcnKSArIDIyICsgc2hha2VZO1xuICAgICAgdGhpcy50cmFja0dmeC5saW5lQmV0d2VlbihzeCAtIDEwLCBzeSAtIDUsIHN4ICsgNCwgc3kpO1xuICAgICAgdGhpcy50cmFja0dmeC5saW5lQmV0d2VlbihzeCAtIDEwLCBzeSArIDUsIHN4ICsgNCwgc3kpO1xuICAgIH1cblxuICAgIC8vIDUuIEZpbmlzaCBMaW5lIE1pdG9zaXMgR2F0ZVxuICAgIGNvbnN0IGZpblggPSB0aGlzLndvcmxkVG9TY3JlZW5YKHRoaXMuZmluaXNoV29ybGRYKSArIHNoYWtlWDtcbiAgICBpZiAoZmluWCA+IC04MCAmJiBmaW5YIDwgd2lkdGggKyA4MCkge1xuICAgICAgY29uc3QgdG9wWSA9IHRoaXMuZ2V0VHJhY2tDZW50ZXJZKCkgLSAxMjUgKyBzaGFrZVk7XG4gICAgICBjb25zdCBib3RZID0gdGhpcy5nZXRUcmFja0NlbnRlclkoKSArIDEyNSArIHNoYWtlWTtcbiAgICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDYsIDB4MjJmNThhLCAwLjkpO1xuICAgICAgdGhpcy50cmFja0dmeC5saW5lQmV0d2VlbihmaW5YLCB0b3BZLCBmaW5YLCBib3RZKTtcbiAgICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDE2LCAweDIyZjU4YSwgMC4yMik7XG4gICAgICB0aGlzLnRyYWNrR2Z4LmxpbmVCZXR3ZWVuKGZpblgsIHRvcFksIGZpblgsIGJvdFkpO1xuICAgIH1cblxuICAgIC8vIDYuIFBvc2l0aW9uIHZpc2libGUgdHJhY2sgbm9kZXMgJiBoaWdobGlnaHQgdGhlIG5leHQgYWN0aXZlIG5vZGVcbiAgICBjb25zdCBuZXh0QWN0aW9uID0gdGhpcy5nZXROZXh0QWN0aW9uYWJsZU5vZGUoKTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5ub2Rlcykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZS5pbmRleCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG4gICAgICBjb25zdCBzeCA9IHRoaXMud29ybGRUb1NjcmVlblgobm9kZS53b3JsZFgpICsgc2hha2VYO1xuICAgICAgY29uc3QgaW5WaWV3ID0gc3ggPiAtMTAwICYmIHN4IDwgd2lkdGggKyAxMDA7XG4gICAgICBpZiAoIWluVmlldykge1xuICAgICAgICB2aXMuY29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmICgobm9kZS5raW5kID09PSAndXYnIHx8IG5vZGUua2luZCA9PT0gJ3Bvd2VydXAnKSAmJiBub2RlLnJlc29sdmVkKSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzdHJhbmQgPSBub2RlLmtpbmQgPT09ICdva2F6YWtpJyA/ICdsYWdnaW5nJyA6ICdsZWFkaW5nJztcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5nZXRTdHJhbmRZKG5vZGUud29ybGRYLCBzdHJhbmQpICsgc2hha2VZO1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHN4LCBzeSk7XG5cbiAgICAgIC8vIFN1YnRsZSBib2IgZm9yIHBvd2VydXBzICYgcHVsc2UgZm9yIGFjdGl2ZSB0YXJnZXRcbiAgICAgIGlmIChub2RlLmtpbmQgPT09ICdwb3dlcnVwJykge1xuICAgICAgICB2aXMuY29udGFpbmVyLnkgKz0gTWF0aC5zaW4odGhpcy53YXZlVGltZSAqIDUgKyBub2RlLmluZGV4KSAqIDY7XG4gICAgICB9XG5cbiAgICAgIGlmIChuZXh0QWN0aW9uICYmIG5vZGUuaW5kZXggPT09IG5leHRBY3Rpb24uaW5kZXgpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy53YXZlVGltZSAqIDExKSAqIDAuMDg7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0U2NhbGUocHVsc2UpO1xuXG4gICAgICAgIC8vIEdsb3dpbmcgdGFyZ2V0IGxvY2sgcmluZyBhcm91bmQgYWN0aXZlIG5vZGVcbiAgICAgICAgY29uc3QgcmluZ0NvbCA9XG4gICAgICAgICAgbm9kZS5raW5kID09PSAnYmFzZSdcbiAgICAgICAgICAgID8gQkFTRV9DT0xPUlNbbm9kZS50ZW1wbGF0ZUJhc2UhXS5oZXhcbiAgICAgICAgICAgIDogbm9kZS5raW5kID09PSAnb2themFraSdcbiAgICAgICAgICAgICAgPyAweGZmYjgyZVxuICAgICAgICAgICAgICA6IDB4ZmY2NmUwO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgzLCByaW5nQ29sLCAwLjg1KTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUoc3gsIHN5LCAzNiArIE1hdGguc2luKHRoaXMud2F2ZVRpbWUgKiAxMCkgKiA0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNy4gUG9zaXRpb24gSGVsaWNhc2UsIFBvbHltZXJhc2UgQ2FydCwgRWNobywgUHJvb2ZyZWFkZXJcbiAgICBjb25zdCBjb21wYWN0ID0gaGVpZ2h0IDwgNDgwO1xuICAgIGNvbnN0IGNhcnRYID0gdGhpcy5nZXRDYXJ0U2NyZWVuWCgpICsgc2hha2VYO1xuICAgIGNvbnN0IGNhcnRZID0gdGhpcy5nZXRTdHJhbmRZKHRoaXMuY2FydFdvcmxkWCwgJ2xlYWRpbmcnKSArIHNoYWtlWTtcbiAgICBjb25zdCBjYXJ0WU5leHQgPSB0aGlzLmdldFN0cmFuZFkodGhpcy5jYXJ0V29ybGRYICsgMjQsICdsZWFkaW5nJykgKyBzaGFrZVk7XG4gICAgY29uc3QgY2FydEFuZ2xlID0gTWF0aC5hdGFuMihjYXJ0WU5leHQgLSBjYXJ0WSwgMjQpICogMC40NTtcblxuICAgIHRoaXMuY2FydFNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKGNhcnRYLCBjYXJ0WSAtIDEyKVxuICAgICAgLnNldFJvdGF0aW9uKGNhcnRBbmdsZSlcbiAgICAgIC5zZXRTY2FsZShjb21wYWN0ID8gMC4yNCA6IDAuMzEpO1xuXG4gICAgaWYgKHRoaXMuY2FydEZsYXNoVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmNhcnRTcHJpdGUuc2V0VGludCgweGZmNDQ2Nikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3VyZ2VUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuY2FydFNwcml0ZS5zZXRUaW50KDB4MjJmNThhKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYXJ0U3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgIH1cblxuICAgIHRoaXMudGhydXN0ZXJFbWl0dGVyLnNldFBvc2l0aW9uKGNhcnRYIC0gKGNvbXBhY3QgPyA0MiA6IDU2KSwgY2FydFkgLSA4KTtcblxuICAgIC8vIEhlbHBlciBQcm90ZWluIEVjaG8gaG9sb2dyYW0gYWhlYWQgb2YgY2FydFxuICAgIGlmICh0aGlzLmVjaG9DaGFyZ2VzID4gMCkge1xuICAgICAgY29uc3QgZWNob1dvcmxkWCA9IHRoaXMuY2FydFdvcmxkWCArIDEwODtcbiAgICAgIGNvbnN0IGVjaG9YID0gdGhpcy53b3JsZFRvU2NyZWVuWChlY2hvV29ybGRYKSArIHNoYWtlWDtcbiAgICAgIGNvbnN0IGVjaG9ZID0gdGhpcy5nZXRTdHJhbmRZKGVjaG9Xb3JsZFgsICdsZWFkaW5nJykgLSAxNCArIHNoYWtlWTtcbiAgICAgIHRoaXMuZWNob1Nwcml0ZVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0UG9zaXRpb24oZWNob1gsIGVjaG9ZKVxuICAgICAgICAuc2V0U2NhbGUoY29tcGFjdCA/IDAuMzYgOiAwLjQ2KVxuICAgICAgICAuc2V0QWxwaGEoMC41NSArIE1hdGguc2luKHRoaXMud2F2ZVRpbWUgKiAxMikgKiAwLjE1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lY2hvU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIEhlbGljYXNlIFVuemlwcGVyIGF0IHRoZSByZXBsaWNhdGlvbiBmb3JrXG4gICAgY29uc3QgaGVsaVggPSB0aGlzLndvcmxkVG9TY3JlZW5YKGhlbGljYXNlV29ybGRYKSArIHNoYWtlWDtcbiAgICBjb25zdCBoZWxpWSA9IHRoaXMuZ2V0VHJhY2tDZW50ZXJZKCkgKyBzaGFrZVk7XG4gICAgdGhpcy5oZWxpY2FzZVNwcml0ZS5zZXRQb3NpdGlvbihoZWxpWCwgaGVsaVkpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjIgOiAwLjI2KTtcblxuICAgIC8vIFByb29mcmVhZGVyIERyb25lIGNoYXNpbmcgZnJvbSBiZWhpbmRcbiAgICBjb25zdCBwcldvcmxkWCA9IHRoaXMuY2FydFdvcmxkWCAtIHRoaXMucHJvb2ZyZWFkZXJEaXN0ICsgdGhpcy5wcm9vZnJlYWRlckx1bmdlICogNTg7XG4gICAgY29uc3QgcHJYID0gdGhpcy53b3JsZFRvU2NyZWVuWChwcldvcmxkWCkgKyBzaGFrZVg7XG4gICAgY29uc3QgcHJZID0gdGhpcy5nZXRTdHJhbmRZKHByV29ybGRYLCAnbGVhZGluZycpIC0gMTYgKyBNYXRoLnNpbih0aGlzLndhdmVUaW1lICogNykgKiA1ICsgc2hha2VZO1xuICAgIHRoaXMucHJvb2ZyZWFkZXJTcHJpdGUuc2V0UG9zaXRpb24ocHJYLCBwclkpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjM2IDogMC40OCk7XG5cbiAgICAvLyA4LiBTcGVlZCBzdXJnZSBsaW5lc1xuICAgIGlmICh0aGlzLnN1cmdlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCAweDIyZjU4YSwgMC40NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgICBjb25zdCBseSA9IDcwICsgKChpICogNzMgKyB0aGlzLndhdmVUaW1lICogNDApICUgKGhlaWdodCAtIDE3MCkpO1xuICAgICAgICBjb25zdCBseCA9IHdpZHRoIC0gKCh0aGlzLndhdmVUaW1lICogOTUwICsgaSAqIDIzMCkgJSAod2lkdGggKyAxODApKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihseCwgbHksIGx4ICsgODUsIGx5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA5LiBMaWdhc2Ugc3RpdGNoIC8gVVYgcmVwYWlyIGJlYW1cbiAgICBpZiAodGhpcy5saWdhc2VCZWFtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg4LCAweGZmYjgyZSwgMC40NSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKGNhcnRYICsgMjgsIGNhcnRZIC0gMTQsIHRoaXMubGlnYXNlQmVhbVRhcmdldFgsIHRoaXMubGlnYXNlQmVhbVRhcmdldFkpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgMHhmZmZmZmYsIDAuOTUpO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihjYXJ0WCArIDI4LCBjYXJ0WSAtIDE0LCB0aGlzLmxpZ2FzZUJlYW1UYXJnZXRYLCB0aGlzLmxpZ2FzZUJlYW1UYXJnZXRZKTtcbiAgICB9XG5cbiAgICAvLyAxMC4gRXhwYW5kaW5nIE1vbGVjdWxhciBQdWxzZSBOb3ZhIHJpbmdcbiAgICBpZiAodGhpcy5wdWxzZVdhdmVSYWRpdXMgPj0gMCkge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMTQsIDB4ZmYzY2E2LCB0aGlzLnB1bHNlV2F2ZUFscGhhICogMC41KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGNhcnRYLCBjYXJ0WSwgdGhpcy5wdWxzZVdhdmVSYWRpdXMpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNCwgMHhmZmZmZmYsIHRoaXMucHVsc2VXYXZlQWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUoY2FydFgsIGNhcnRZLCB0aGlzLnB1bHNlV2F2ZVJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VTdHJhbmQoXG4gICAgc3RhcnRXb3JsZDogbnVtYmVyLFxuICAgIGVuZFdvcmxkOiBudW1iZXIsXG4gICAgc3RyYW5kOiAnbGVhZGluZycgfCAnbGFnZ2luZycsXG4gICAgc2hha2VYOiBudW1iZXIsXG4gICAgc2hha2VZOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIHRoaXMudHJhY2tHZnguYmVnaW5QYXRoKCk7XG4gICAgY29uc3Qgc3RlcCA9IDIwO1xuICAgIGxldCBzdGFydGVkID0gZmFsc2U7XG4gICAgZm9yIChsZXQgd3ggPSBzdGFydFdvcmxkOyB3eCA8PSBlbmRXb3JsZDsgd3ggKz0gc3RlcCkge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLndvcmxkVG9TY3JlZW5YKHd4KSArIHNoYWtlWDtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5nZXRTdHJhbmRZKHd4LCBzdHJhbmQpICsgc2hha2VZO1xuICAgICAgaWYgKCFzdGFydGVkKSB7XG4gICAgICAgIHRoaXMudHJhY2tHZngubW92ZVRvKHN4LCBzeSk7XG4gICAgICAgIHN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50cmFja0dmeC5saW5lVG8oc3gsIHN5KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy50cmFja0dmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHQoKTogdm9pZCB7XG4gICAgY29uc3QgcHJvZ3Jlc3MgPSB0aGlzLmdldFByb2dyZXNzKCk7XG4gICAgdGhpcy5wcm9ncmVzc0ZpbGwud2lkdGggPSB0aGlzLnByb2dyZXNzQmcud2lkdGggKiBwcm9ncmVzcztcbiAgICB0aGlzLnRpbWVyVGV4dC5zZXRUZXh0KGZvcm1hdFRpbWVNcyh0aGlzLmVsYXBzZWRNcykpO1xuICAgIHRoaXMubWl0b3Npc1RleHRcbiAgICAgIC5zZXRUZXh0KGBNSVRPU0lTOiAke3RoaXMubWl0b3Npc1JlbWFpbmluZ1NlYy50b0ZpeGVkKDEpfXNgKVxuICAgICAgLnNldENvbG9yKHRoaXMubWl0b3Npc1JlbWFpbmluZ1NlYyA8IDEyID8gJyNmZjUyNzcnIDogJyNmZmI4MmUnKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5jb21ib1RleHRcbiAgICAgIC5zZXRUZXh0KHRoaXMuZWNob0NoYXJnZXMgPiAwID8gYENPTUJPIHgke3RoaXMuY29tYm99IFx1MjAyMiBFQ0hPOiR7dGhpcy5lY2hvQ2hhcmdlc31gIDogYENPTUJPIHgke3RoaXMuY29tYm99YClcbiAgICAgIC5zZXRDb2xvcih0aGlzLmNvbWJvID49IDEwID8gJyNmZmI4MmUnIDogJyMyMmY1OGEnKTtcblxuICAgIC8vIFVwZGF0ZSBQdWxzZSBidXR0b24gbGFiZWwgJiBnbG93IHN0YXRlXG4gICAgY29uc3QgcHVsc2VCdG4gPSB0aGlzLmNvbnRyb2xCdXR0b25zLmZpbmQoKGIpID0+IGIuaWQgPT09ICdQVUxTRScpO1xuICAgIGlmIChwdWxzZUJ0bikge1xuICAgICAgY29uc3QgcmVhZHkgPSB0aGlzLnB1bHNlQ2hhcmdlID49IDEwMDtcbiAgICAgIHB1bHNlQnRuLm1haW5UZXh0LnNldFRleHQocmVhZHkgPyAnUFVMU0UhJyA6IGAke01hdGguZmxvb3IodGhpcy5wdWxzZUNoYXJnZSl9JWApO1xuICAgICAgcHVsc2VCdG4uYmcuc2V0U3Ryb2tlU3R5bGUoMywgcmVhZHkgPyAweGZmZmZmZiA6IDB4ZmYzY2E2LCByZWFkeSA/IDEgOiAwLjY1KTtcbiAgICAgIHB1bHNlQnRuLmJnLnNldEZpbGxTdHlsZShyZWFkeSA/IDB4YjgxZDc5IDogMHgzODBjMzMsIDAuOTYpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjb250ZXh0dWFsIHByb21wdCBwaWxsIGZvciB0aGUgbmV4dCBub2RlXG4gICAgY29uc3QgbmV4dCA9IHRoaXMuZ2V0TmV4dEFjdGlvbmFibGVOb2RlKCk7XG4gICAgaWYgKCFuZXh0KSB7XG4gICAgICB0aGlzLnRhcmdldFByb21wdFRleHQuc2V0VGV4dCgnU1BSSU5UIFRPIE1JVE9TSVMgR0FURSEnKS5zZXRDb2xvcignIzIyZjU4YScpO1xuICAgIH0gZWxzZSBpZiAobmV4dC5raW5kID09PSAnYmFzZScgJiYgbmV4dC50ZW1wbGF0ZUJhc2UpIHtcbiAgICAgIGlmICh0aGlzLnRyYWNrLnNob3dQYWlySGludCkge1xuICAgICAgICB0aGlzLnRhcmdldFByb21wdFRleHRcbiAgICAgICAgICAuc2V0VGV4dChgTEVBRElORyA1J1x1MjE5MjMnOiBURU1QTEFURSAke25leHQudGVtcGxhdGVCYXNlfSAgXHUyMTkyICBQUkVTUyAke25leHQuZXhwZWN0ZWRCYXNlfWApXG4gICAgICAgICAgLnNldENvbG9yKEJBU0VfQ09MT1JTW25leHQuZXhwZWN0ZWRCYXNlIV0uY3NzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudGFyZ2V0UHJvbXB0VGV4dFxuICAgICAgICAgIC5zZXRUZXh0KGBMRUFESU5HIDUnXHUyMTkyMyc6IE1BVENIIFRFTVBMQVRFICR7bmV4dC50ZW1wbGF0ZUJhc2V9YClcbiAgICAgICAgICAuc2V0Q29sb3IoQkFTRV9DT0xPUlNbbmV4dC50ZW1wbGF0ZUJhc2VdLmNzcyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChuZXh0LmtpbmQgPT09ICdva2F6YWtpJykge1xuICAgICAgdGhpcy50YXJnZXRQcm9tcHRUZXh0XG4gICAgICAgIC5zZXRUZXh0KFwiTEFHR0lORyAzJ1x1MjE5MDUnOiBPS0FaQUtJIEdBUCAgXHUyMTkyICBTVElUQ0ggW1NQQUNFXVwiKVxuICAgICAgICAuc2V0Q29sb3IoJyNmZmI4MmUnKTtcbiAgICB9IGVsc2UgaWYgKG5leHQua2luZCA9PT0gJ3V2Jykge1xuICAgICAgdGhpcy50YXJnZXRQcm9tcHRUZXh0LnNldFRleHQoJ0hBWkFSRDogVVYgREFNQUdFIEJVUlNUICBcdTIxOTIgIENMRUFSIFtTUEFDRV0nKS5zZXRDb2xvcignI2ZmNjZlMCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY3VyciA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gYi5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihjdXJyW2lkeF0gJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF0pO1xuXG4gICAgaWYgKGp1c3RQcmVzc2VkKDApKSB0aGlzLnByZXNzQnV0dG9uQW5kSGFuZGxlKCdBJyk7XG4gICAgaWYgKGp1c3RQcmVzc2VkKDEpKSB0aGlzLnByZXNzQnV0dG9uQW5kSGFuZGxlKCdUJyk7XG4gICAgaWYgKGp1c3RQcmVzc2VkKDIpKSB0aGlzLnByZXNzQnV0dG9uQW5kSGFuZGxlKCdDJyk7XG4gICAgaWYgKGp1c3RQcmVzc2VkKDMpKSB0aGlzLnByZXNzQnV0dG9uQW5kSGFuZGxlKCdHJyk7XG4gICAgaWYgKGp1c3RQcmVzc2VkKDUpIHx8IGp1c3RQcmVzc2VkKDcpKSB0aGlzLnByZXNzQnV0dG9uQW5kSGFuZGxlKCdTVElUQ0gnKTtcbiAgICBpZiAoanVzdFByZXNzZWQoNCkgfHwganVzdFByZXNzZWQoNikpIHRoaXMucHJlc3NCdXR0b25BbmRIYW5kbGUoJ1BVTFNFJyk7XG4gICAgaWYgKGp1c3RQcmVzc2VkKDkpKSB0aGlzLnRvZ2dsZVBhdXNlKCk7XG5cbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IGN1cnI7XG4gIH1cblxuICBwcml2YXRlIHB1Ymxpc2hTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMuaXNFbmRlZCA/ICdnYW1lb3ZlcicgOiAncGxheWluZycsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgdHJhY2tJZDogdGhpcy50cmFjay5pZCxcbiAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgcHJvZ3Jlc3M6IE51bWJlcih0aGlzLmdldFByb2dyZXNzKCkudG9GaXhlZCgzKSksXG4gICAgICBlbGFwc2VkTXM6IE1hdGgucm91bmQodGhpcy5lbGFwc2VkTXMpLFxuICAgICAgbWl0b3Npc1JlbWFpbmluZ1NlYzogTnVtYmVyKHRoaXMubWl0b3Npc1JlbWFpbmluZ1NlYy50b0ZpeGVkKDIpKSxcbiAgICAgIHB1bHNlQ2hhcmdlOiBNYXRoLnJvdW5kKHRoaXMucHVsc2VDaGFyZ2UpLFxuICAgICAgYXRwQ3JlZGl0czogZ2V0U2F2ZSgpLmF0cENyZWRpdHMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmNhcnRXb3JsZFgpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuZ2V0Q2FydFNjcmVlblkoKSksXG4gICAgICAgIHNwZWVkOiBNYXRoLnJvdW5kKHRoaXMuY2FydFNwZWVkKSxcbiAgICAgICAgc3VyZ2VBY3RpdmU6IHRoaXMuc3VyZ2VUaW1lciA+IDAsXG4gICAgICAgIGVjaG9Db3VudDogdGhpcy5lY2hvQ2hhcmdlcyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MjA7XG5cbiAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdUaWxlLnNldFRpbGVTY2FsZShiZ1NjYWxlLCBiZ1NjYWxlKTtcbiAgICB0aGlzLm1pZFRpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLm1pZFRpbGUuc2V0VGlsZVNjYWxlKGJnU2NhbGUsIGJnU2NhbGUpO1xuXG4gICAgLy8gVG9wIEhVRCBiYXIgKHNhZmUgdG9wLWxlZnQgbWFyZ2luIGZvciBob3N0IHBsYXkgbWVudSlcbiAgICBjb25zdCB0b3BIID0gY29tcGFjdCA/IDQ4IDogNTY7XG4gICAgdGhpcy5odWRUb3BCYXIuc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZSh3LCB0b3BIKTtcblxuICAgIGNvbnN0IGxlZnRQYWQgPSBjb21wYWN0ID8gNTQgOiAyMjtcbiAgICB0aGlzLnRyYWNrTGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0UGFkLCB0b3BIICogMC4zMylcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnKTtcblxuICAgIGNvbnN0IHByb2dXID0gY29tcGFjdCA/IE1hdGgubWluKDEzMCwgdyAqIDAuMikgOiBNYXRoLm1pbigxOTAsIHcgKiAwLjIyKTtcbiAgICB0aGlzLnByb2dyZXNzQmcuc2V0UG9zaXRpb24obGVmdFBhZCwgdG9wSCAqIDAuNzIpLnNldFNpemUocHJvZ1csIDkpO1xuICAgIHRoaXMucHJvZ3Jlc3NGaWxsLnNldFBvc2l0aW9uKGxlZnRQYWQsIHRvcEggKiAwLjcyKS5zZXRTaXplKHByb2dXICogdGhpcy5nZXRQcm9ncmVzcygpLCA3KTtcblxuICAgIC8vIENlbnRlciB0aW1lciArIG1pdG9zaXMgY291bnRkb3duXG4gICAgdGhpcy50aW1lclRleHQuc2V0UG9zaXRpb24odyAqIDAuNSwgdG9wSCAqIDAuMzIpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcpO1xuICAgIHRoaXMubWl0b3Npc1RleHQuc2V0UG9zaXRpb24odyAqIDAuNSwgdG9wSCAqIDAuNzIpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgLy8gUmlnaHQgc2NvcmUgKyBjb21ibyArIHBhdXNlL211dGUgYnV0dG9uc1xuICAgIGNvbnN0IHJpZ2h0TWFyZ2luID0gMTQ7XG4gICAgdGhpcy5tdXRlQnRuLnNldFBvc2l0aW9uKHcgLSByaWdodE1hcmdpbiAtIDIyLCB0b3BIICogMC41KS5zZXRTaXplKDQwLCAzMik7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRQb3NpdGlvbih0aGlzLm11dGVCdG4ueCwgdGhpcy5tdXRlQnRuLnkpO1xuICAgIHRoaXMucGF1c2VCdG4uc2V0UG9zaXRpb24odGhpcy5tdXRlQnRuLnggLSA0OCwgdG9wSCAqIDAuNSkuc2V0U2l6ZSg0MCwgMzIpO1xuICAgIHRoaXMucGF1c2VCdG5UZXh0LnNldFBvc2l0aW9uKHRoaXMucGF1c2VCdG4ueCwgdGhpcy5wYXVzZUJ0bi55KTtcblxuICAgIGNvbnN0IHNjb3JlUmlnaHRYID0gdGhpcy5wYXVzZUJ0bi54IC0gMzI7XG4gICAgdGhpcy5zY29yZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihzY29yZVJpZ2h0WCwgdG9wSCAqIDAuMzIpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG4gICAgdGhpcy5jb21ib1RleHRcbiAgICAgIC5zZXRQb3NpdGlvbihzY29yZVJpZ2h0WCwgdG9wSCAqIDAuNzIpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG5cbiAgICAvLyBTdGF0dXMgYmFubmVyICYgY29udGV4dHVhbCB0YXJnZXQgcHJvbXB0XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41LCB0b3BIICsgKGNvbXBhY3QgPyAyMiA6IDMwKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnKTtcblxuICAgIC8vIEJvdHRvbSB0YWN0aWxlIGNvbnRyb2wgZG9ja1xuICAgIGNvbnN0IGRvY2tIID0gY29tcGFjdCA/IDc0IDogOTI7XG4gICAgdGhpcy5kb2NrQmcuc2V0UG9zaXRpb24oMCwgaCkuc2V0U2l6ZSh3LCBkb2NrSCk7XG5cbiAgICB0aGlzLnRhcmdldFByb21wdFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41LCBoIC0gZG9ja0ggLSAoY29tcGFjdCA/IDE2IDogMjIpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcpO1xuXG4gICAgY29uc3QgY2VudGVyWSA9IHRoaXMuZ2V0VHJhY2tDZW50ZXJZKCk7XG4gICAgY29uc3QgbWF4U3BsaXQgPSBNYXRoLm1pbig3MiwgaCAqIDAuMTQ1KTtcbiAgICB0aGlzLmxhZ2dpbmdMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKDE0LCBjZW50ZXJZIC0gbWF4U3BsaXQgLSAoY29tcGFjdCA/IDIyIDogMjgpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuICAgIHRoaXMubGVhZGluZ0xhYmVsXG4gICAgICAuc2V0UG9zaXRpb24oMTQsIGNlbnRlclkgKyBtYXhTcGxpdCArIChjb21wYWN0ID8gMjQgOiAzMCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG5cbiAgICBjb25zdCBjb3VudCA9IHRoaXMuY29udHJvbEJ1dHRvbnMubGVuZ3RoO1xuICAgIGNvbnN0IG1heERvY2tXID0gTWF0aC5taW4odyAtIDI0LCA5NjApO1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyA2IDogMTI7XG4gICAgY29uc3QgYnRuVyA9IE1hdGguZmxvb3IoKG1heERvY2tXIC0gZ2FwICogKGNvdW50IC0gMSkpIC8gY291bnQpO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNTQgOiA2NDtcbiAgICBjb25zdCBzdGFydFggPSB3ICogMC41IC0gbWF4RG9ja1cgKiAwLjUgKyBidG5XICogMC41O1xuICAgIGNvbnN0IGJ0blkgPSBoIC0gZG9ja0ggKiAwLjU7XG5cbiAgICB0aGlzLmNvbnRyb2xCdXR0b25zLmZvckVhY2goKGIsIGkpID0+IHtcbiAgICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgaSAqIChidG5XICsgZ2FwKTtcbiAgICAgIGIuYmcuc2V0UG9zaXRpb24oY3gsIGJ0blkpLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgICBiLm1haW5UZXh0XG4gICAgICAgIC5zZXRQb3NpdGlvbihjeCwgYnRuWSAtIChjb21wYWN0ID8gOCA6IDEwKSlcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAoYi5pZC5sZW5ndGggPiAxID8gJzEzcHgnIDogJzIwcHgnKSA6IGIuaWQubGVuZ3RoID4gMSA/ICcxN3B4JyA6ICcyNHB4Jyk7XG4gICAgICBiLnN1YlRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCBidG5ZICsgKGNvbXBhY3QgPyAxNCA6IDE3KSlcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMXB4Jyk7XG4gICAgfSk7XG5cbiAgICAvLyBQYXVzZSAvIEdhbWUgT3ZlciBvdmVybGF5IHNpemluZ1xuICAgIHRoaXMub3ZlcmxheURpbS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnN0IGJveFcgPSBNYXRoLm1pbih3IC0gMzIsIDUwMCk7XG4gICAgY29uc3QgYm94SCA9IGNvbXBhY3QgPyAyMzAgOiAyODA7XG4gICAgdGhpcy5vdmVybGF5Qm94LnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNpemUoYm94VywgYm94SCk7XG4gICAgdGhpcy5vdmVybGF5VGl0bGUuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSAtIGJveEggKiAwLjMyKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzI0cHgnIDogJzMycHgnKTtcbiAgICB0aGlzLm92ZXJsYXlCb2R5XG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSAtIGJveEggKiAwLjAyKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChib3hXIC0gMzYpO1xuXG4gICAgY29uc3Qgb2JZID0gaCAqIDAuNSArIGJveEggKiAwLjMxO1xuICAgIGNvbnN0IG9iSCA9IGNvbXBhY3QgPyAzOCA6IDQ0O1xuICAgIGNvbnN0IG9iR2FwID0gMTA7XG4gICAgY29uc3QgYncxID0gTWF0aC5mbG9vcigoYm94VyAtIDQwIC0gb2JHYXAgKiAyKSAqIDAuMzgpO1xuICAgIGNvbnN0IGJ3MiA9IE1hdGguZmxvb3IoKGJveFcgLSA0MCAtIG9iR2FwICogMikgKiAwLjM0KTtcbiAgICBjb25zdCBidzMgPSBNYXRoLmZsb29yKChib3hXIC0gNDAgLSBvYkdhcCAqIDIpICogMC4yOCk7XG4gICAgY29uc3QgdG90YWxPYlcgPSBidzEgKyBidzIgKyBidzMgKyBvYkdhcCAqIDI7XG4gICAgY29uc3Qgb3gxID0gdyAqIDAuNSAtIHRvdGFsT2JXICogMC41ICsgYncxICogMC41O1xuICAgIGNvbnN0IG94MiA9IG94MSArIGJ3MSAqIDAuNSArIG9iR2FwICsgYncyICogMC41O1xuICAgIGNvbnN0IG94MyA9IG94MiArIGJ3MiAqIDAuNSArIG9iR2FwICsgYnczICogMC41O1xuXG4gICAgdGhpcy5vdmVybGF5QnRuMS5zZXRQb3NpdGlvbihveDEsIG9iWSkuc2V0U2l6ZShidzEsIG9iSCk7XG4gICAgdGhpcy5vdmVybGF5QnRuMVRleHQuc2V0UG9zaXRpb24ob3gxLCBvYlkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcpO1xuICAgIHRoaXMub3ZlcmxheUJ0bjIuc2V0UG9zaXRpb24ob3gyLCBvYlkpLnNldFNpemUoYncyLCBvYkgpO1xuICAgIHRoaXMub3ZlcmxheUJ0bjJUZXh0LnNldFBvc2l0aW9uKG94Miwgb2JZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKTtcbiAgICB0aGlzLm92ZXJsYXlCdG4zLnNldFBvc2l0aW9uKG94Mywgb2JZKS5zZXRTaXplKGJ3Mywgb2JIKTtcbiAgICB0aGlzLm92ZXJsYXlCdG4zVGV4dC5zZXRQb3NpdGlvbihveDMsIG9iWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZ2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQkFTRV9DT0xPUlMsXG4gIEJBU0VfTEVUVEVSUyxcbiAgRk9OVF9ESVNQTEFZLFxuICBGT05UX01PTk8sXG4gIGZvcm1hdFRpbWVNcyxcbiAgVFJBQ0tTLFxufSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgZ2V0U2F2ZSB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2VsZWN0ZWRUcmFja0lkID0gMTtcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBtaWRUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgaGVsaXhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGVyb0NhcnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGhlcm9IZWxpY2FzZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgc2Nyb2xsVCA9IDA7XG4gIHByaXZhdGUgdWlSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHRyYWNrQ2FyZHM6IEFycmF5PHtcbiAgICBpZDogbnVtYmVyO1xuICAgIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICAgIHRpdGxlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBzdWI6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGJlc3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB9PiA9IFtdO1xuICBwcml2YXRlIG11dGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXJ0QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGxhYkJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdWJ0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZUdsb3dUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhdHNCYXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydEJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFiQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGtleUhpbnRQYW5lbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YT86IHsgdHJhY2tJZD86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgaWYgKGRhdGE/LnRyYWNrSWQgJiYgZGF0YS50cmFja0lkID49IDEgJiYgZGF0YS50cmFja0lkIDw9IFRSQUNLUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUcmFja0lkID0gTWF0aC5taW4oZGF0YS50cmFja0lkLCBzYXZlLnVubG9ja2VkVHJhY2spO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVHJhY2tJZCA9IE1hdGgubWluKHRoaXMuc2VsZWN0ZWRUcmFja0lkLCBzYXZlLnVubG9ja2VkVHJhY2spO1xuICAgIH1cbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy50cmFja0NhcmRzID0gW107XG5cbiAgICAvLyBTZWFtbGVzcyBzY3JvbGxpbmcgY2VsbHVsYXIgYmFja2dyb3VuZHNcbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgd2lkdGgsIGhlaWdodCwgJ2Jpb19iZycpLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLm1pZFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgd2lkdGgsIGhlaWdodCwgJ2Jpb19taWRfcGFyYWxsYXgnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldEFscGhhKDAuNTUpO1xuXG4gICAgLy8gTGl2ZSBhbmltYXRlZCBuZW9uIGRvdWJsZSBoZWxpeCBzaG93Y2FzZSBiZWhpbmQgVUlcbiAgICB0aGlzLmhlbGl4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIExpdmUgYW5pbWF0ZWQgUG9seW1lcmFzZSBjYXJ0ICYgSGVsaWNhc2UgdW56aXBwZXIgY3J1aXNpbmcgb24gdGhlIHNob3djYXNlIHJhaWxcbiAgICB0aGlzLmhlcm9DYXJ0ID0gdGhpcy5hZGQuc3ByaXRlKHdpZHRoICogMC4yNSwgaGVpZ2h0ICogMC41NiwgJ3BvbHltZXJhc2VfY2FydF9hbmltJyk7XG4gICAgdGhpcy5oZXJvQ2FydC5wbGF5KCdjYXJ0X2NydWlzZScpO1xuICAgIHRoaXMuaGVyb0hlbGljYXNlID0gdGhpcy5hZGQuc3ByaXRlKHdpZHRoICogMC43MiwgaGVpZ2h0ICogMC41NiwgJ2hlbGljYXNlX3VuemlwcGVyX2FuaW0nKTtcbiAgICB0aGlzLmhlcm9IZWxpY2FzZS5wbGF5KCdoZWxpY2FzZV9zcGluJyk7XG5cbiAgICAvLyBVSSBDb250YWluZXJcbiAgICB0aGlzLnVpUm9vdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIFRvcC1yaWdodCBNdXRlIHRvZ2dsZVxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTA4LCAzOCwgMHgwYjE0MzMsIDAuODgpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgxY2U4ZmYsIDAuODUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGdhbWVBdWRpby5pc011dGVkKCkgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZjdmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gZ2FtZUF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUxhYmVsLnNldFRleHQobXV0ZWQgPyAnU0ZYOiBPRkYnIDogJ1NGWDogT04nKTtcbiAgICAgIGlmICghbXV0ZWQpIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LmFkZChbdGhpcy5tdXRlQnRuQmcsIHRoaXMubXV0ZUxhYmVsXSk7XG5cbiAgICAvLyBCYWRnZSArIE1haW4gVGl0bGVcbiAgICB0aGlzLmJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBcIkROQSBaSVBQRVIgUkVQTElDQVRJT04gUkFDRSAgXHUyMDIyICA1JyBcdTIxOTIgMydcIiwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzIyZjU4YScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTE1MzJjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlR2xvd1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hFTElYIFNQUklOVCBSQUNFJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnNTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxY2U4ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEFscGhhKDAuMjgpO1xuXG4gICAgdGhpcy50aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hFTElYIFNQUklOVCBSQUNFJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnNTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMGQyMjRmJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3VidGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdNYXRjaCBBXHUyMTk0VCAmIENcdTIxOTRHIG9uIHRoZSBMZWFkaW5nIFN0cmFuZCBcdTIwMjIgU3RpdGNoIE9rYXpha2kgR2FwcyB3aXRoIExpZ2FzZScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNiOGRjZjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudWlSb290LmFkZChbdGhpcy5iYWRnZVRleHQsIHRoaXMudGl0bGVHbG93VGV4dCwgdGhpcy50aXRsZVRleHQsIHRoaXMuc3VidGl0bGVUZXh0XSk7XG5cbiAgICAvLyBCYXNlIHBhaXIgbGVnZW5kIHBpbGwgYmFyXG4gICAgdGhpcy5rZXlIaW50UGFuZWwgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgcGlsbFcgPSA5MjtcbiAgICBjb25zdCBwaWxsR2FwID0gMTA7XG4gICAgY29uc3QgdG90YWxQaWxsVyA9IEJBU0VfTEVUVEVSUy5sZW5ndGggKiBwaWxsVyArIChCQVNFX0xFVFRFUlMubGVuZ3RoIC0gMSkgKiBwaWxsR2FwO1xuICAgIEJBU0VfTEVUVEVSUy5mb3JFYWNoKChsZXR0ZXIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgaW5mbyA9IEJBU0VfQ09MT1JTW2xldHRlcl07XG4gICAgICBjb25zdCBjeCA9IC10b3RhbFBpbGxXICogMC41ICsgcGlsbFcgKiAwLjUgKyBpZHggKiAocGlsbFcgKyBwaWxsR2FwKTtcbiAgICAgIGNvbnN0IHBpbGwgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGN4LCAwLCBwaWxsVywgMzIsIGluZm8uZGFyaywgMC45MilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIGluZm8uaGV4LCAwLjk1KTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCAwLCBgJHtsZXR0ZXJ9ICBbJHtpbmZvLmtleUhpbnQuc3BsaXQoJyAnKVswXX1dYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBpbmZvLmNzcyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5rZXlIaW50UGFuZWwuYWRkKFtwaWxsLCB0eHRdKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQodGhpcy5rZXlIaW50UGFuZWwpO1xuXG4gICAgLy8gVHJhY2sgc2VsZWN0aW9uIGNhcmRzXG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IHRyYWNrIG9mIFRSQUNLUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0cmFjay5pZCA8PSBzYXZlLnVubG9ja2VkVHJhY2s7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTgwLCA3NCwgdW5sb2NrZWQgPyAweDBjMTgzYyA6IDB4MGEwZjI0LCB1bmxvY2tlZCA/IDAuOSA6IDAuNzIpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCB1bmxvY2tlZCA/IHRyYWNrLmFjY2VudENvbG9yIDogMHgzYjQ4NmIsIHVubG9ja2VkID8gMC44NSA6IDAuNSk7XG5cbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBiZy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIGJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICBnYW1lQXVkaW8udW5sb2NrQW5kUGxheUJnbSgpO1xuICAgICAgICAgIGdhbWVBdWRpby5wbGF5U2Z4KCd1aV9jbGljaycpO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRUcmFja0lkID0gdHJhY2suaWQ7XG4gICAgICAgICAgdGhpcy5yZWZyZXNoVHJhY2tDYXJkcygpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCB1bmxvY2tlZCA/IHRyYWNrLm5hbWUgOiBgTE9DS0VEICR7dHJhY2suaWR9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiB1bmxvY2tlZCA/ICcjZmZmZmZmJyA6ICcjNmY3YzllJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCB1bmxvY2tlZCA/IHRyYWNrLnN1YnRpdGxlIDogYENsZWFyIFRyYWNrICR7dHJhY2suaWQgLSAxfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogdW5sb2NrZWQgPyAnIzlmZDNmNScgOiAnIzU2NjI4MicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgYmVzdE1zID0gc2F2ZS5iZXN0VGltZXNNc1t0cmFjay5pZF07XG4gICAgICBjb25zdCBiZXN0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYmVzdE1zID8gYEJFU1QgJHtmb3JtYXRUaW1lTXMoYmVzdE1zKX1gIDogYCR7dHJhY2subm9kZUNvdW50fSBCUGAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogYmVzdE1zID8gJyMyMmY1OGEnIDogJyM4NWE2Y2MnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMudWlSb290LmFkZChbYmcsIHRpdGxlLCBzdWIsIGJlc3RdKTtcbiAgICAgIHRoaXMudHJhY2tDYXJkcy5wdXNoKHsgaWQ6IHRyYWNrLmlkLCBiZywgdGl0bGUsIHN1YiwgYmVzdCB9KTtcbiAgICB9XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IENUQSBidXR0b25cbiAgICB0aGlzLnN0YXJ0QnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAyMzYsIDU0LCAweDEwYTg3OCwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweDIyZjU4YSwgMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zdGFydEJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVEFSVCBSQUNFJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwNDEyMWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG5CZy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB0aGlzLnN0YXJ0QnRuQmcuc2V0RmlsbFN0eWxlKDB4MjJmNThhLCAxKSk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gdGhpcy5zdGFydEJ0bkJnLnNldEZpbGxTdHlsZSgweDEwYTg3OCwgMSkpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0UmFjZSgpKTtcblxuICAgIC8vIExhYiBVcGdyYWRlcyBidXR0b25cbiAgICB0aGlzLmxhYkJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTk2LCA1NCwgMHgxNjIyNGQsIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgxY2U4ZmYsIDAuOTUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubGFiQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xBQiBVUEdSQURFUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWNlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxhYkJ0bkJnLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHRoaXMubGFiQnRuQmcuc2V0RmlsbFN0eWxlKDB4MjEzNTcwLCAxKSk7XG4gICAgdGhpcy5sYWJCdG5CZy5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMubGFiQnRuQmcuc2V0RmlsbFN0eWxlKDB4MTYyMjRkLCAwLjk1KSk7XG4gICAgdGhpcy5sYWJCdG5CZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBnYW1lQXVkaW8udW5sb2NrQW5kUGxheUJnbSgpO1xuICAgICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdMYWJTY2VuZScsIHsgcmV0dXJuVHJhY2tJZDogdGhpcy5zZWxlY3RlZFRyYWNrSWQgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YXRzQmFyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgQVRQIENSRURJVFM6ICR7c2F2ZS5hdHBDcmVkaXRzfSAgIFx1MjAyMiAgIEhJR0ggU0NPUkU6ICR7c2F2ZS5oaWdoU2NvcmV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjgyZScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjBjMjJjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICBpc0NvYXJzZVxuICAgICAgICAgID8gJ1RhcCBBIC8gVCAvIEMgLyBHIGJ1dHRvbnMgdG8gbWF0Y2ggYmFzZSBwYWlycyBcdTIwMjIgVGFwIFNUSVRDSCBvbiBPa2F6YWtpIGdhcHMnXG4gICAgICAgICAgOiAnS2V5czogQS9TL0QvRiAob3IgMS00KSBmb3IgQS9UL0MvRyAgXHUyMDIyICBTUEFDRTogTGlnYXNlIFN0aXRjaCAgXHUyMDIyICBFOiBNb2xlY3VsYXIgUHVsc2UnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjYjhkY2Y4JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYwYzIyY2MnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDQgfSxcbiAgICAgICAgfSxcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudWlSb290LmFkZChbXG4gICAgICB0aGlzLnN0YXJ0QnRuQmcsXG4gICAgICB0aGlzLnN0YXJ0QnRuTGFiZWwsXG4gICAgICB0aGlzLmxhYkJ0bkJnLFxuICAgICAgdGhpcy5sYWJCdG5MYWJlbCxcbiAgICAgIHRoaXMuc3RhdHNCYXJUZXh0LFxuICAgICAgdGhpcy5oaW50VGV4dCxcbiAgICBdKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyB0byBzdGFydCBpbW1lZGlhdGVseVxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgdGhpcy5zdGFydFJhY2UsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgdGhpcy5zdGFydFJhY2UsIHRoaXMpO1xuXG4gICAgdGhpcy5yZWZyZXNoVHJhY2tDYXJkcygpO1xuICAgIHRoaXMubGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vZmYoJ2tleWRvd24tRU5URVInLCB0aGlzLnN0YXJ0UmFjZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vZmYoJ2tleWRvd24tU1BBQ0UnLCB0aGlzLnN0YXJ0UmFjZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnB1Ymxpc2hIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdWJsaXNoSGFuZGxlU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogc2F2ZS5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHRyYWNrSWQ6IHRoaXMuc2VsZWN0ZWRUcmFja0lkLFxuICAgICAgY29tYm86IDAsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIGVsYXBzZWRNczogMCxcbiAgICAgIG1pdG9zaXNSZW1haW5pbmdTZWM6IFRSQUNLU1t0aGlzLnNlbGVjdGVkVHJhY2tJZCAtIDFdLm1pdG9zaXNMaW1pdFNlYyxcbiAgICAgIHB1bHNlQ2hhcmdlOiAwLFxuICAgICAgYXRwQ3JlZGl0czogc2F2ZS5hdHBDcmVkaXRzLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIHNwZWVkOiAwLCBzdXJnZUFjdGl2ZTogZmFsc2UsIGVjaG9Db3VudDogMCB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0UmFjZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGdhbWVBdWRpby51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgZ2FtZUF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnUmFjZVNjZW5lJywgeyB0cmFja0lkOiB0aGlzLnNlbGVjdGVkVHJhY2tJZCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFRyYWNrQ2FyZHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy50cmFja0NhcmRzKSB7XG4gICAgICBjb25zdCB0cmFjayA9IFRSQUNLU1tjYXJkLmlkIC0gMV07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGNhcmQuaWQgPD0gc2F2ZS51bmxvY2tlZFRyYWNrO1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBjYXJkLmlkID09PSB0aGlzLnNlbGVjdGVkVHJhY2tJZDtcbiAgICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgICAgY2FyZC5iZy5zZXRGaWxsU3R5bGUoMHgwYTBmMjQsIDAuNzIpO1xuICAgICAgICBjYXJkLmJnLnNldFN0cm9rZVN0eWxlKDIsIDB4M2I0ODZiLCAwLjQ1KTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZWN0ZWQpIHtcbiAgICAgICAgY2FyZC5iZy5zZXRGaWxsU3R5bGUoMHgxNjMxNjgsIDAuOTYpO1xuICAgICAgICBjYXJkLmJnLnNldFN0cm9rZVN0eWxlKDMsIHRyYWNrLmFjY2VudENvbG9yLCAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNhcmQuYmcuc2V0RmlsbFN0eWxlKDB4MGMxODNjLCAwLjg4KTtcbiAgICAgICAgY2FyZC5iZy5zZXRTdHJva2VTdHlsZSgyLCB0cmFjay5hY2NlbnRDb2xvciwgMC41NSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucHVibGlzaEhhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzIwO1xuXG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3LCBoKTtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnVGlsZS5zZXRUaWxlU2NhbGUoYmdTY2FsZSwgYmdTY2FsZSk7XG4gICAgdGhpcy5taWRUaWxlLnNldFNpemUodywgaCk7XG4gICAgdGhpcy5taWRUaWxlLnNldFRpbGVTY2FsZShiZ1NjYWxlLCBiZ1NjYWxlKTtcblxuICAgIC8vIEhlcm8gc3ByaXRlcyBzY2FsZSBjbGVhbmx5XG4gICAgY29uc3QgY2FydFNjYWxlID0gY29tcGFjdCA/IDAuMjQgOiAwLjM0O1xuICAgIGNvbnN0IGhlbGlTY2FsZSA9IGNvbXBhY3QgPyAwLjIgOiAwLjI4O1xuICAgIHRoaXMuaGVyb0NhcnQuc2V0U2NhbGUoY2FydFNjYWxlKTtcbiAgICB0aGlzLmhlcm9IZWxpY2FzZS5zZXRTY2FsZShoZWxpU2NhbGUpO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gdG9wLXJpZ2h0IHdpdGggc2FmZSBtYXJnaW5cbiAgICB0aGlzLm11dGVCdG5CZy5zZXRQb3NpdGlvbih3IC0gNzIsIE1hdGgubWF4KDI4LCBoICogMC4wNjUpKTtcbiAgICB0aGlzLm11dGVMYWJlbC5zZXRQb3NpdGlvbih0aGlzLm11dGVCdG5CZy54LCB0aGlzLm11dGVCdG5CZy55KTtcblxuICAgIC8vIFRpdGxlIGhpZXJhcmNoeVxuICAgIGNvbnN0IHRpdGxlWSA9IGNvbXBhY3QgPyBoICogMC4xNiA6IGggKiAwLjE2NTtcbiAgICBjb25zdCB0aXRsZUZvbnQgPSBjb21wYWN0ID8gJzM0cHgnIDogdyA8IDkwMCA/ICc0NHB4JyA6ICc1NHB4JztcbiAgICB0aGlzLmJhZGdlVGV4dC5zZXRQb3NpdGlvbih3ICogMC41LCB0aXRsZVkgLSAoY29tcGFjdCA/IDMwIDogNDQpKTtcbiAgICB0aGlzLmJhZGdlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLnRpdGxlR2xvd1RleHQuc2V0UG9zaXRpb24odyAqIDAuNSwgdGl0bGVZICsgMikuc2V0Rm9udFNpemUodGl0bGVGb250KTtcbiAgICB0aGlzLnRpdGxlVGV4dC5zZXRQb3NpdGlvbih3ICogMC41LCB0aXRsZVkpLnNldEZvbnRTaXplKHRpdGxlRm9udCk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUsIHRpdGxlWSArIChjb21wYWN0ID8gMjggOiA0MikpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKHcgLSA0MCk7XG5cbiAgICAvLyBLZXkgbGVnZW5kIHBpbGxzXG4gICAgdGhpcy5rZXlIaW50UGFuZWwuc2V0UG9zaXRpb24odyAqIDAuNSwgdGl0bGVZICsgKGNvbXBhY3QgPyA1OCA6IDc4KSk7XG4gICAgdGhpcy5rZXlIaW50UGFuZWwuc2V0U2NhbGUoY29tcGFjdCA/IDAuODUgOiAxKTtcblxuICAgIC8vIFRyYWNrIHNlbGVjdG9yIGNhcmRzIGluIGEgbmVhdCBob3Jpem9udGFsIHJvd1xuICAgIGNvbnN0IGNhcmRDb3VudCA9IHRoaXMudHJhY2tDYXJkcy5sZW5ndGg7XG4gICAgY29uc3QgbWF4Um93VyA9IE1hdGgubWluKHcgLSAzMiwgODIwKTtcbiAgICBjb25zdCBjYXJkR2FwID0gY29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGguZmxvb3IoKG1heFJvd1cgLSBjYXJkR2FwICogKGNhcmRDb3VudCAtIDEpKSAvIGNhcmRDb3VudCk7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gNTggOiA3NDtcbiAgICBjb25zdCBjYXJkc1kgPSBjb21wYWN0ID8gaCAqIDAuNTcgOiBoICogMC41ODtcbiAgICBjb25zdCBzdGFydFggPSB3ICogMC41IC0gbWF4Um93VyAqIDAuNSArIGNhcmRXICogMC41O1xuXG4gICAgdGhpcy50cmFja0NhcmRzLmZvckVhY2goKGNhcmQsIGkpID0+IHtcbiAgICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgaSAqIChjYXJkVyArIGNhcmRHYXApO1xuICAgICAgY2FyZC5iZy5zZXRQb3NpdGlvbihjeCwgY2FyZHNZKS5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gICAgICBjYXJkLnRpdGxlXG4gICAgICAgIC5zZXRQb3NpdGlvbihjeCwgY2FyZHNZIC0gKGNvbXBhY3QgPyAxNSA6IDIwKSlcbiAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgICAgY2FyZC5zdWJcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCBjYXJkc1kgKyAxKVxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgICBjYXJkLmJlc3RcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCBjYXJkc1kgKyAoY29tcGFjdCA/IDE3IDogMjIpKVxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IENUQSArIExhYiBVcGdyYWRlcyBidXR0b25zXG4gICAgY29uc3QgYnRuWSA9IGNvbXBhY3QgPyBoICogMC43OCA6IGggKiAwLjc2O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDYgOiA1NDtcbiAgICBjb25zdCBzdGFydFcgPSBjb21wYWN0ID8gMTk2IDogMjM2O1xuICAgIGNvbnN0IGxhYlcgPSBjb21wYWN0ID8gMTY4IDogMTk2O1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyAxNCA6IDIyO1xuICAgIGNvbnN0IHRvdGFsQnRuVyA9IHN0YXJ0VyArIGxhYlcgKyBnYXA7XG4gICAgY29uc3Qgc3RhcnRDeCA9IHcgKiAwLjUgLSB0b3RhbEJ0blcgKiAwLjUgKyBzdGFydFcgKiAwLjU7XG4gICAgY29uc3QgbGFiQ3ggPSBzdGFydEN4ICsgc3RhcnRXICogMC41ICsgZ2FwICsgbGFiVyAqIDAuNTtcblxuICAgIHRoaXMuc3RhcnRCdG5CZy5zZXRQb3NpdGlvbihzdGFydEN4LCBidG5ZKS5zZXRTaXplKHN0YXJ0VywgYnRuSCk7XG4gICAgdGhpcy5zdGFydEJ0bkxhYmVsLnNldFBvc2l0aW9uKHN0YXJ0Q3gsIGJ0blkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMThweCcgOiAnMjJweCcpO1xuXG4gICAgdGhpcy5sYWJCdG5CZy5zZXRQb3NpdGlvbihsYWJDeCwgYnRuWSkuc2V0U2l6ZShsYWJXLCBidG5IKTtcbiAgICB0aGlzLmxhYkJ0bkxhYmVsLnNldFBvc2l0aW9uKGxhYkN4LCBidG5ZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKTtcblxuICAgIC8vIEJvdHRvbSBzdGF0cyAmIGNvbnRyb2wgaGludFxuICAgIHRoaXMuc3RhdHNCYXJUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgY29tcGFjdCA/IGggKiAwLjkgOiBoICogMC44NylcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKTtcbiAgICB0aGlzLmhpbnRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgY29tcGFjdCA/IGggKiAwLjk2IDogaCAqIDAuOTM1KVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aCh3IC0gMzIpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuc2Nyb2xsVCArPSBkdDtcblxuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggKz0gZHQgKiA0ODtcbiAgICB0aGlzLm1pZFRpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqIDExNTtcblxuICAgIC8vIERyYXcgbGl2ZSBhbmltYXRlZCBuZW9uIGRvdWJsZSBoZWxpeCBiZWhpbmQgdGhlIFVJXG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGNlbnRlclkgPSBoZWlnaHQgKiAwLjQzO1xuICAgIGNvbnN0IGFtcCA9IE1hdGgubWluKDQ0LCBoZWlnaHQgKiAwLjA4NSk7XG4gICAgY29uc3QgZnJlcSA9IDAuMDExO1xuICAgIGNvbnN0IHBoYXNlID0gdGhpcy5zY3JvbGxUICogMy40O1xuXG4gICAgdGhpcy5oZWxpeEdmeC5jbGVhcigpO1xuXG4gICAgLy8gQmFzZSBwYWlyIHJ1bmdzXG4gICAgZm9yIChsZXQgeCA9IDI0OyB4IDwgd2lkdGg7IHggKz0gMzYpIHtcbiAgICAgIGNvbnN0IHkxID0gY2VudGVyWSArIE1hdGguc2luKHggKiBmcmVxIC0gcGhhc2UpICogYW1wO1xuICAgICAgY29uc3QgeTIgPSBjZW50ZXJZIC0gTWF0aC5zaW4oeCAqIGZyZXEgLSBwaGFzZSkgKiBhbXA7XG4gICAgICBjb25zdCBjb2xvciA9IEJBU0VfQ09MT1JTW0JBU0VfTEVUVEVSU1tNYXRoLmZsb29yKHggLyAzNikgJSA0XV0uaGV4O1xuICAgICAgdGhpcy5oZWxpeEdmeC5saW5lU3R5bGUoMiwgY29sb3IsIDAuMzQpO1xuICAgICAgdGhpcy5oZWxpeEdmeC5saW5lQmV0d2Vlbih4LCB5MSwgeCwgeTIpO1xuICAgIH1cblxuICAgIC8vIFR3byBnbG93aW5nIGJhY2tib25lIHJhaWxzXG4gICAgdGhpcy5oZWxpeEdmeC5saW5lU3R5bGUoNCwgMHgxY2U4ZmYsIDAuNTUpO1xuICAgIHRoaXMuaGVsaXhHZnguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPD0gd2lkdGg7IHggKz0gMTYpIHtcbiAgICAgIGNvbnN0IHkgPSBjZW50ZXJZICsgTWF0aC5zaW4oeCAqIGZyZXEgLSBwaGFzZSkgKiBhbXA7XG4gICAgICBpZiAoeCA9PT0gMCkgdGhpcy5oZWxpeEdmeC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIHRoaXMuaGVsaXhHZngubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICB0aGlzLmhlbGl4R2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIHRoaXMuaGVsaXhHZngubGluZVN0eWxlKDQsIDB4ZmYzY2E2LCAwLjU1KTtcbiAgICB0aGlzLmhlbGl4R2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHdpZHRoOyB4ICs9IDE2KSB7XG4gICAgICBjb25zdCB5ID0gY2VudGVyWSAtIE1hdGguc2luKHggKiBmcmVxIC0gcGhhc2UpICogYW1wO1xuICAgICAgaWYgKHggPT09IDApIHRoaXMuaGVsaXhHZngubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSB0aGlzLmhlbGl4R2Z4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgdGhpcy5oZWxpeEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBBbmltYXRlIGhlcm8gUG9seW1lcmFzZSBjYXJ0ICYgSGVsaWNhc2UgYWxvbmcgdGhlIHNob3djYXNlIGhlbGl4XG4gICAgY29uc3QgY2FydFggPSB3aWR0aCAqIDAuMjtcbiAgICBjb25zdCBoZWxpWCA9IHdpZHRoICogMC44O1xuICAgIGNvbnN0IGNhcnRZID0gY2VudGVyWSArIE1hdGguc2luKGNhcnRYICogZnJlcSAtIHBoYXNlKSAqIGFtcDtcbiAgICBjb25zdCBoZWxpWSA9IGNlbnRlclkgKyBNYXRoLnNpbihoZWxpWCAqIGZyZXEgLSBwaGFzZSkgKiBhbXAgKiAwLjQ1O1xuICAgIHRoaXMuaGVyb0NhcnQuc2V0UG9zaXRpb24oY2FydFgsIGNhcnRZKTtcbiAgICB0aGlzLmhlcm9IZWxpY2FzZS5zZXRQb3NpdGlvbihoZWxpWCwgaGVsaVkpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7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cUJBQXFCLE9BQU8sQ0FBQyxFQUFFO0FBQUEsTUFDL0IsYUFBYTtBQUFBLE1BQ2IsWUFBWTtBQUFBLE1BQ1osUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsT0FBTyxHQUFHLGFBQWEsT0FBTyxXQUFXLEVBQUU7QUFBQSxJQUNuRTtBQUFBLElBQ0EsSUFBSSxTQUF1QjtBQUN6QixZQUFNLE9BQU8sV0FBVyxNQUFNLFNBQVMsV0FBVztBQUNsRCxVQUFJLFFBQVEsV0FBVyxNQUFNLFNBQVMsV0FBVyxHQUFHO0FBQ2xELGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGVBQUssZUFBZSxFQUFFO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBYztBQUNaLFlBQU0sT0FBTyxXQUFXLE1BQU0sU0FBUyxXQUFXO0FBQ2xELFVBQUksUUFBUSxXQUFXLE1BQU0sU0FBUyxXQUFXLEdBQUc7QUFDbEQsYUFBSyxZQUFZO0FBQUEsTUFDbkI7QUFBQSxJQUNGO0FBQUEsSUFDQSxTQUFlO0FBQ2IsWUFBTSxPQUFPLFdBQVcsTUFBTSxTQUFTLFdBQVc7QUFDbEQsVUFBSSxRQUFRLFdBQVcsTUFBTSxTQUFTLFdBQVcsR0FBRztBQUNsRCxhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFlBQVksTUFBd0I7QUFDbEMsWUFBTSxPQUFPLFdBQVcsTUFBTSxTQUFTLFdBQVc7QUFDbEQsVUFBSSxRQUFRLFdBQVcsTUFBTSxTQUFTLFdBQVcsR0FBRztBQUNsRCxhQUFLLGdCQUFnQixJQUFJO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBQUEsSUFDQSxnQkFBc0I7QUFDcEIsWUFBTSxPQUFPLFdBQVcsTUFBTSxTQUFTLFdBQVc7QUFDbEQsVUFBSSxRQUFRLFdBQVcsTUFBTSxTQUFTLFdBQVcsR0FBRztBQUNsRCxhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCO0FBQUEsSUFDRjtBQUFBLElBQ0EsZUFBcUI7QUFDbkIsWUFBTSxPQUFPLFdBQVcsTUFBTSxTQUFTLFdBQVc7QUFDbEQsVUFBSSxRQUFRLFdBQVcsTUFBTSxTQUFTLFdBQVcsR0FBRztBQUNsRCxhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
