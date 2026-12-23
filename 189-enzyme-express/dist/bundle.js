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

  // ../tmp/pf-build-phaser-shim-lyhKYd/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-lyhKYd/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/config.ts
  var PALETTE = {
    bgDark: 2823715,
    inkPlum: 3874094,
    inkPlumHex: "#3b1d2e",
    cream: 16774888,
    creamHex: "#fff6e8",
    warmPanel: 4530229,
    warmPanelAlpha: 0.92,
    gold: 16762949,
    goldHex: "#ffc845",
    mouthBlue: 3718648,
    mouthBlueHex: "#38bdf8",
    hclAmber: 16096779,
    hclAmberHex: "#f59e0b",
    pepsinCoral: 16347926,
    pepsinCoralHex: "#f97316",
    liverGreen: 1096065,
    liverGreenHex: "#10b981",
    pancreasPurple: 11032055,
    pancreasPurpleHex: "#a855f7",
    villiPink: 16478597,
    villiPinkHex: "#fb7185",
    colonAqua: 2282478,
    colonAquaHex: "#22d3ee",
    goodGreen: 4906624,
    goodGreenHex: "#4ade80",
    warnRed: 15680580,
    warnRedHex: "#ef4444",
    residueBrown: 9132587
  };
  var BELT_ZONES = {
    villiStartT: 0.74,
    villiEndT: 0.86,
    colonStartT: 0.87,
    colonEndT: 0.97
  };
  var STOMACH_PH = {
    min: 1.5,
    max: 6.2,
    optimalMax: 2.8,
    start: 2.2,
    hclDrop: 1.65,
    foodBufferRise: 0.42
  };
  var SURGE_CONFIG = {
    comboThreshold: 5,
    durationSec: 7,
    speedMultiplier: 1.28,
    scoreMultiplier: 2,
    villiBonusMultiplier: 1.5
  };
  var STATIONS = {
    mouth: {
      id: "mouth",
      label: "AMYLASE",
      shortLabel: "AMYLASE",
      hotkey: "1",
      hotkeyAlt: "Q",
      color: PALETTE.mouthBlue,
      hexColor: PALETTE.mouthBlueHex,
      beltT: 0.14,
      hitMinT: 0.05,
      hitMaxT: 0.23,
      tankCost: 18,
      tankRechargePerSec: 16,
      roleTip: "Breaks Starch in Mouth"
    },
    hcl: {
      id: "hcl",
      label: "HCl ACID",
      shortLabel: "HCl pH~2",
      hotkey: "SPC",
      hotkeyAlt: "A",
      color: PALETTE.hclAmber,
      hexColor: PALETTE.hclAmberHex,
      beltT: 0.31,
      hitMinT: 0.23,
      hitMaxT: 0.4,
      tankCost: 14,
      tankRechargePerSec: 18,
      roleTip: "Lowers Stomach pH to ~2"
    },
    pepsin: {
      id: "pepsin",
      label: "PEPSIN",
      shortLabel: "PEPSIN",
      hotkey: "2",
      hotkeyAlt: "W",
      color: PALETTE.pepsinCoral,
      hexColor: PALETTE.pepsinCoralHex,
      beltT: 0.34,
      hitMinT: 0.24,
      hitMaxT: 0.41,
      tankCost: 18,
      tankRechargePerSec: 16,
      roleTip: "Digests Protein at pH ~2"
    },
    liver: {
      id: "liver",
      label: "BILE",
      shortLabel: "BILE",
      hotkey: "3",
      hotkeyAlt: "E",
      color: PALETTE.liverGreen,
      hexColor: PALETTE.liverGreenHex,
      beltT: 0.5,
      hitMinT: 0.42,
      hitMaxT: 0.58,
      tankCost: 18,
      tankRechargePerSec: 16,
      roleTip: "Emulsifies Fat Globules"
    },
    pancreas: {
      id: "pancreas",
      label: "PANCREAS",
      shortLabel: "PANCREAS",
      hotkey: "4",
      hotkeyAlt: "R",
      color: PALETTE.pancreasPurple,
      hexColor: PALETTE.pancreasPurpleHex,
      beltT: 0.66,
      hitMinT: 0.59,
      hitMaxT: 0.74,
      tankCost: 18,
      tankRechargePerSec: 16,
      roleTip: "Finishes Fats & Proteins"
    }
  };
  var STATION_ORDER = ["mouth", "hcl", "pepsin", "liver", "pancreas"];
  var WAVES = [
    {
      id: 1,
      title: "WAVE 1: MORNING SNACK",
      subtitle: "Starch (Amylase) & Protein (HCl pH~2 + Pepsin + Pancreas)",
      beltSpeed: 0.082,
      phDriftRate: 0.14,
      items: [
        { nutrient: "starch", delay: 0.7 },
        { nutrient: "starch", delay: 2.9 },
        { nutrient: "protein", delay: 3.1 },
        { nutrient: "starch", delay: 2.8 },
        { nutrient: "protein", delay: 2.8 },
        { nutrient: "starch", delay: 2.5 },
        { nutrient: "protein", delay: 2.7 },
        { nutrient: "starch", delay: 2.4 }
      ]
    },
    {
      id: 2,
      title: "WAVE 2: BALANCED LUNCH",
      subtitle: "Fats arrive! Emulsify with Liver Bile before Pancreatic Lipase",
      beltSpeed: 0.094,
      phDriftRate: 0.19,
      items: [
        { nutrient: "fat", delay: 1.2 },
        { nutrient: "starch", delay: 2.6 },
        { nutrient: "fat", delay: 2.5 },
        { nutrient: "protein", delay: 2.6 },
        { nutrient: "fat", delay: 2.4 },
        { nutrient: "starch", delay: 2.3 },
        { nutrient: "protein", delay: 2.4 },
        { nutrient: "fat", delay: 2.3 },
        { nutrient: "starch", delay: 2.2 },
        { nutrient: "protein", delay: 2.2 }
      ]
    },
    {
      id: 3,
      title: "WAVE 3: FEAST RUSH",
      subtitle: "Full meal medley! Chain combos for Enzyme Surge & Bonus Villi",
      beltSpeed: 0.106,
      phDriftRate: 0.24,
      items: [
        { nutrient: "starch", delay: 1 },
        { nutrient: "protein", delay: 2.1 },
        { nutrient: "fat", delay: 2.1 },
        { nutrient: "starch", delay: 1.9 },
        { nutrient: "fat", delay: 2 },
        { nutrient: "protein", delay: 1.9 },
        { nutrient: "fat", delay: 1.9 },
        { nutrient: "starch", delay: 1.8 },
        { nutrient: "protein", delay: 1.9 },
        { nutrient: "fat", delay: 1.8 },
        { nutrient: "starch", delay: 1.8 },
        { nutrient: "protein", delay: 1.8 }
      ]
    }
  ];
  var BIOLOGY_FACTS = [
    "Salivary amylase begins breaking starch into sugars right in your mouth!",
    "Stomach HCl keeps pH near 2.0 so pepsin can unfold and split proteins.",
    "Liver bile emulsifies large fat globules into tiny droplets so lipase can digest them.",
    "Folded velvet villi multiply small intestine surface area to absorb nutrients into blood.",
    "The colon reclaims water from digested remains to keep your body hydrated."
  ];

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
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "enzyme_express_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_enzyme_express.mp3",
        spray: "assets/audio/sfx_spray.wav",
        hcl: "assets/audio/sfx_hcl.wav",
        hit: "assets/audio/sfx_hit.wav",
        emulsify: "assets/audio/sfx_emulsify.wav",
        absorb: "assets/audio/sfx_absorb.wav",
        water: "assets/audio/sfx_water.wav",
        combo: "assets/audio/sfx_combo.wav",
        mismatch: "assets/audio/sfx_mismatch.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
    }
    play(key, rate = 1, jitter = 0.04) {
      this.audio.playSfx(key, { rate, jitter });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var sound = new SoundController();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor(PALETTE.bgDark);
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, 280, 18, 4530229).setStrokeStyle(3, 16762949);
      const barFill = this.add.rectangle(width / 2 - 134, height / 2 + 24, 4, 12, 3718648).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 14, "LOADING ENZYME EXPRESS...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#fff6e8"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, 268 * val);
      });
      this.load.once("complete", () => {
        barBg.destroy();
        barFill.destroy();
        label.destroy();
      });
      this.load.image("bg_lab", "assets/backgrounds/digestive_lab_bg.png");
      this.load.image("belt_tile", "assets/backgrounds/conveyor_belt_single.png");
      this.load.spritesheet("food_starch", "assets/sprites/food_starch_states_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("food_protein", "assets/sprites/food_protein_states_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("food_fat", "assets/sprites/food_fat_states_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("station_mouth", "assets/sprites/station_mouth.png");
      this.load.image("station_stomach", "assets/sprites/station_stomach.png");
      this.load.image("station_liver", "assets/sprites/station_liver.png");
      this.load.image("station_pancreas", "assets/sprites/station_pancreas.png");
      this.load.image("villi_static", "assets/sprites/villi_cluster.png");
      this.load.image("colon_reclaimer", "assets/sprites/colon_reclaimer.png");
      this.load.spritesheet("villi_wave", "assets/sprites/villi_wave_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      void sound.preload();
    }
    create() {
      if (!this.anims.exists("villi_sway")) {
        this.anims.create({
          key: "villi_sway",
          frames: this.anims.generateFrameNumbers("villi_wave", { start: 0, end: 20 }),
          frameRate: 10,
          repeat: -1,
          yoyo: true
        });
      }
      const startNext = () => {
        this.scene.start("GameScene");
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(startNext).catch(startNext);
      } else {
        startNext();
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser2.default.Scene {
    // Core state
    screen = "title";
    score = 0;
    lives = 5;
    waveIndex = 0;
    waveItemCursor = 0;
    nextSpawnTimer = 1;
    waveBannerTimer = 0;
    combo = 0;
    bestCombo = 0;
    stomachPh = STOMACH_PH.start;
    clogPercent = 0;
    nutrientsAbsorbed = 0;
    nutrientsTotalFinished = 0;
    waterReclaimed = 0;
    surgeTimeLeft = 0;
    activeStation = null;
    paused = false;
    elapsedTime = 0;
    nextFoodId = 1;
    demoSpawnTimer = 0.6;
    acidBubbleTimer = 0;
    lastGamepadButtons = [];
    // Station tanks & cooldowns
    stationTank = {
      mouth: 100,
      hcl: 100,
      pepsin: 100,
      liver: 100,
      pancreas: 100
    };
    stationRecoil = {
      mouth: 0,
      hcl: 0,
      pepsin: 0,
      liver: 0,
      pancreas: 0
    };
    // Layout geometry (updated by layoutScene)
    viewW = 1280;
    viewH = 720;
    beltLeft = 40;
    beltRight = 1240;
    beltY = 390;
    beltH = 110;
    isCompact = false;
    isTouch = false;
    // World display objects
    bgImage;
    beltTile;
    zoneOverlayGfx;
    residueGfx;
    reticleGfx;
    particleGfx;
    phGaugeGfx;
    phValueText;
    phAlertText;
    stationSprites = {};
    stationLabels = [];
    colonSprite;
    colonLabel;
    villiLabel;
    villiSprites = [];
    bonusVilliSprites = [];
    // Entities & VFX
    foods = [];
    popups = [];
    particles = [];
    residues = [];
    // HUD & Dock
    hudBg;
    hudWaveText;
    hudScoreText;
    hudAbsorbText;
    hudComboText;
    hudClogText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    dockButtons = {};
    // Banners & Overlays
    waveBannerContainer;
    waveBannerBg;
    waveBannerTitle;
    waveBannerSub;
    titleOverlay;
    summaryOverlay;
    // Resize listener reference for clean teardown
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.lives = 5;
      this.waveIndex = 0;
      this.waveItemCursor = 0;
      this.nextSpawnTimer = 1;
      this.waveBannerTimer = 0;
      this.combo = 0;
      this.bestCombo = 0;
      this.stomachPh = STOMACH_PH.start;
      this.clogPercent = 0;
      this.nutrientsAbsorbed = 0;
      this.nutrientsTotalFinished = 0;
      this.waterReclaimed = 0;
      this.surgeTimeLeft = 0;
      this.activeStation = null;
      this.paused = false;
      this.elapsedTime = 0;
      this.foods = [];
      this.popups = [];
      this.particles = [];
      this.residues = [];
      this.villiSprites = [];
      this.bonusVilliSprites = [];
      this.stationSprites = {};
      this.stationLabels = [];
      this.dockButtons = {};
      this.isTouch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      for (const id of STATION_ORDER) {
        this.stationTank[id] = 100;
        this.stationRecoil[id] = 0;
      }
    }
    create() {
      this.cameras.main.setBackgroundColor(PALETTE.bgDark);
      this.bgImage = this.add.image(0, 0, "bg_lab").setOrigin(0.5).setDepth(0);
      this.beltTile = this.add.tileSprite(0, 0, 1024, 128, "belt_tile").setOrigin(0.5).setDepth(5);
      this.zoneOverlayGfx = this.add.graphics().setDepth(6);
      this.residueGfx = this.add.graphics().setDepth(7);
      for (let i = 0; i < 4; i++) {
        const sp = this.add.sprite(0, 0, "villi_wave", 0).setDepth(i < 2 ? 4 : 18);
        sp.play("villi_sway");
        sp.anims.setProgress(i * 0.27 % 1);
        if (i < 2) sp.setFlipY(true);
        this.villiSprites.push(sp);
      }
      for (let i = 0; i < 4; i++) {
        const sp = this.add.sprite(0, 0, "villi_wave", 0).setDepth(i < 2 ? 4 : 19).setVisible(false);
        sp.play("villi_sway");
        sp.anims.setProgress((i + 0.5) * 0.25 % 1);
        if (i < 2) sp.setFlipY(true);
        sp.setTint(16765286);
        this.bonusVilliSprites.push(sp);
      }
      this.createStationProps();
      this.reticleGfx = this.add.graphics().setDepth(22);
      this.particleGfx = this.add.graphics().setDepth(25);
      this.phGaugeGfx = this.add.graphics().setDepth(20);
      this.phValueText = this.add.text(0, 0, "pH 2.2", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#fff6e8",
        stroke: "#3b1d2e",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(21);
      this.phAlertText = this.add.text(0, 0, "PUMP HCl!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#fde047",
        stroke: "#3b1d2e",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(21).setVisible(false);
      this.createHud();
      this.createControlDock();
      this.createWaveBanner();
      this.createTitleOverlay();
      this.createSummaryOverlay();
      this.bindInputs();
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.clearAllFoods();
      });
      this.spawnFood("starch", true, 0.16);
      this.spawnFood("protein", true, 0.52);
      this.registerGameHandle();
    }
    createStationProps() {
      const configs = [
        { id: "mouth", tex: "station_mouth", label: "MOUTH" },
        { id: "pepsin", tex: "station_stomach", label: "STOMACH" },
        { id: "liver", tex: "station_liver", label: "LIVER / BILE" },
        { id: "pancreas", tex: "station_pancreas", label: "PANCREAS" }
      ];
      for (const cfg of configs) {
        const img = this.add.image(0, 0, cfg.tex).setDepth(12).setInteractive({ useHandCursor: true });
        img.on("pointerdown", () => {
          sound.unlockAndStartBgm();
          if (this.screen !== "playing") return;
          if (cfg.id === "pepsin" && this.stomachPh > STOMACH_PH.optimalMax) {
            this.triggerStation("hcl");
          } else {
            this.triggerStation(cfg.id);
          }
        });
        this.stationSprites[cfg.id] = img;
        const txt = this.add.text(0, 0, cfg.label, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "14px",
          color: "#fff6e8",
          stroke: "#3b1d2e",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(14);
        this.stationLabels.push(txt);
      }
      this.colonSprite = this.add.image(0, 0, "colon_reclaimer").setDepth(12);
      this.colonLabel = this.add.text(0, 0, "COLON H2O", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#bae6fd",
        stroke: "#3b1d2e",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(14);
      this.villiLabel = this.add.text(0, 0, "VILLI ABSORB", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#fbcfe8",
        stroke: "#3b1d2e",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(14);
    }
    createHud() {
      this.hudBg = this.add.graphics().setDepth(40);
      const baseStyle = {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fff6e8",
        stroke: "#3b1d2e",
        strokeThickness: 4
      };
      this.hudWaveText = this.add.text(0, 0, "WAVE 1/3", { ...baseStyle, color: "#fde68a" }).setOrigin(0, 0.5).setDepth(41);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", { ...baseStyle, color: "#ffffff" }).setOrigin(0, 0.5).setDepth(41);
      this.hudAbsorbText = this.add.text(0, 0, "NUTRIENTS 0%", { ...baseStyle, color: "#86efac" }).setOrigin(0, 0.5).setDepth(41);
      this.hudComboText = this.add.text(0, 0, "COMBO x0", { ...baseStyle, color: "#7dd3fc" }).setOrigin(0, 0.5).setDepth(41);
      this.hudClogText = this.add.text(0, 0, "CLOG 0%", { ...baseStyle, color: "#fca5a5" }).setOrigin(0, 0.5).setDepth(41);
      this.muteBtnContainer = this.add.container(0, 0).setDepth(42);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, sound.isMuted() ? "MUTE" : "SFX", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#fff6e8"
      }).setOrigin(0.5);
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
      this.muteBtnContainer.setInteractive(new import_phaser2.default.Geom.Rectangle(-28, -22, 56, 44), import_phaser2.default.Geom.Rectangle.Contains);
      this.muteBtnContainer.on("pointerdown", () => {
        sound.unlockAndStartBgm();
        const muted = sound.toggleMute();
        this.muteBtnText.setText(muted ? "MUTE" : "SFX");
        this.drawMuteButton();
      });
    }
    drawMuteButton() {
      const muted = sound.isMuted();
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(muted ? 7023678 : 4530229, 0.95);
      this.muteBtnBg.fillRoundedRect(-28, -20, 56, 40, 10);
      this.muteBtnBg.lineStyle(3, muted ? 16281969 : PALETTE.gold, 1);
      this.muteBtnBg.strokeRoundedRect(-28, -20, 56, 40, 10);
    }
    createControlDock() {
      for (const id of STATION_ORDER) {
        const meta = STATIONS[id];
        const container = this.add.container(0, 0).setDepth(42);
        const bg = this.add.graphics();
        const tankFill = this.add.rectangle(0, 0, 100, 8, meta.color).setOrigin(0, 0.5);
        const titleText = this.add.text(0, 0, meta.label, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "18px",
          color: "#fff6e8",
          stroke: "#3b1d2e",
          strokeThickness: 4
        }).setOrigin(0.5);
        const keyText = this.add.text(0, 0, `[${meta.hotkey}/${meta.hotkeyAlt}]`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#fef08a"
        }).setOrigin(0.5);
        const subText = this.add.text(0, 0, meta.roleTip, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "11px",
          color: "#f5d0fe"
        }).setOrigin(0.5);
        container.add([bg, tankFill, titleText, keyText, subText]);
        const btn = {
          id,
          container,
          bg,
          tankFill,
          titleText,
          keyText,
          subText,
          width: 150,
          height: 68,
          pulseTimer: 0
        };
        this.dockButtons[id] = btn;
      }
    }
    drawDockButton(btn, highlight = false) {
      const meta = STATIONS[btn.id];
      const w = btn.width;
      const h = btn.height;
      const tankRatio = import_phaser2.default.Math.Clamp(this.stationTank[btn.id] / 100, 0, 1);
      btn.bg.clear();
      btn.bg.fillStyle(PALETTE.inkPlum, 0.85);
      btn.bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, 14);
      btn.bg.fillStyle(highlight ? meta.color : 4923961, 0.96);
      btn.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      btn.bg.fillStyle(meta.color, highlight ? 0.35 : 0.25);
      btn.bg.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.45, 10);
      btn.bg.lineStyle(3, highlight ? 16777215 : meta.color, 1);
      btn.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      const barW = w - 20;
      const barY = h / 2 - 11;
      btn.bg.fillStyle(2494493, 0.9);
      btn.bg.fillRoundedRect(-barW / 2, barY - 4, barW, 8, 4);
      btn.tankFill.setPosition(-barW / 2, barY);
      btn.tankFill.setSize(Math.max(2, barW * tankRatio), 7);
      btn.tankFill.setFillStyle(tankRatio < 0.2 ? PALETTE.warnRed : meta.color);
    }
    createWaveBanner() {
      this.waveBannerContainer = this.add.container(0, 0).setDepth(55).setVisible(false);
      this.waveBannerBg = this.add.graphics();
      this.waveBannerTitle = this.add.text(0, -10, "WAVE 1: MORNING SNACK", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#fde047",
        stroke: "#3b1d2e",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.waveBannerSub = this.add.text(0, 18, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#fff6e8"
      }).setOrigin(0.5);
      this.waveBannerContainer.add([this.waveBannerBg, this.waveBannerTitle, this.waveBannerSub]);
    }
    showWaveBanner(title, subtitle) {
      this.waveBannerTitle.setText(title);
      this.waveBannerSub.setText(subtitle);
      const bw = Math.min(this.viewW - 40, Math.max(400, this.waveBannerSub.width + 56));
      this.waveBannerBg.clear();
      this.waveBannerBg.fillStyle(3874094, 0.94);
      this.waveBannerBg.fillRoundedRect(-bw / 2, -36, bw, 72, 16);
      this.waveBannerBg.lineStyle(3, PALETTE.gold, 1);
      this.waveBannerBg.strokeRoundedRect(-bw / 2, -36, bw, 72, 16);
      const bannerY = this.isCompact ? 76 : 98;
      this.waveBannerContainer.setPosition(this.viewW / 2, bannerY);
      this.waveBannerContainer.setVisible(true).setAlpha(1);
      this.waveBannerTimer = 2.4;
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(70);
      this.rebuildTitleOverlay();
    }
    rebuildTitleOverlay() {
      this.titleOverlay.removeAll(true);
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 460 || w < 720;
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 2363420, 0.56);
      this.titleOverlay.add(scrim);
      const cardW = Math.min(w - 32, compact ? 640 : 740);
      const cardH = Math.min(h - 24, compact ? 330 : 450);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(3874094, 0.95);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
      card.lineStyle(5, PALETTE.gold, 1);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
      this.titleOverlay.add(card);
      const titleTxt = this.add.text(cx, cy - cardH / 2 + (compact ? 42 : 58), "ENZYME EXPRESS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "38px" : "54px",
        color: "#ffd166",
        stroke: "#24101c",
        strokeThickness: 8
      }).setOrigin(0.5);
      this.titleOverlay.add(titleTxt);
      const subTxt = this.add.text(cx, titleTxt.y + (compact ? 30 : 42), "Digestive System Assembly Line", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "15px" : "20px",
        color: "#fde68a"
      }).setOrigin(0.5);
      this.titleOverlay.add(subTxt);
      const steps = [
        { color: PALETTE.mouthBlue, title: "1. MOUTH", body: "Amylase breaks Starch" },
        { color: PALETTE.hclAmber, title: "2. STOMACH", body: "HCl (pH~2) + Pepsin -> Protein" },
        { color: PALETTE.liverGreen, title: "3. LIVER", body: "Bile emulsifies Fat globules" },
        { color: PALETTE.pancreasPurple, title: "4. PANCREAS", body: "Finishes Fats & Proteins for Villi" }
      ];
      const stepGap = 10;
      const boxW = (cardW - 44 - stepGap * 3) / 4;
      const boxH = compact ? 74 : 96;
      const startX = cx - cardW / 2 + 22 + boxW / 2;
      const rowY = subTxt.y + (compact ? 60 : 84);
      steps.forEach((st, idx) => {
        const bx = startX + idx * (boxW + stepGap);
        const g = this.add.graphics();
        g.fillStyle(5384256, 0.95);
        g.fillRoundedRect(bx - boxW / 2, rowY - boxH / 2, boxW, boxH, 12);
        g.lineStyle(3, st.color, 1);
        g.strokeRoundedRect(bx - boxW / 2, rowY - boxH / 2, boxW, boxH, 12);
        this.titleOverlay.add(g);
        const t1 = this.add.text(bx, rowY - boxH * 0.22, st.title, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "13px" : "16px",
          color: "#ffffff"
        }).setOrigin(0.5);
        const t2 = this.add.text(bx, rowY + boxH * 0.16, st.body, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: "#f5d0fe",
          align: "center",
          wordWrap: { width: boxW - 12 }
        }).setOrigin(0.5);
        this.titleOverlay.add([t1, t2]);
      });
      const ctrlCopy = this.isTouch ? "Tap organ stations or dock buttons to spray enzymes!" : "Click buttons or press 1-4 / Q-W-E-R to spray, SPACE to pump HCl acid!";
      const ctrlTxt = this.add.text(cx, rowY + boxH / 2 + (compact ? 22 : 34), ctrlCopy, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#bae6fd",
        align: "center",
        wordWrap: { width: cardW - 40 }
      }).setOrigin(0.5);
      this.titleOverlay.add(ctrlTxt);
      const btnW = compact ? 210 : 250;
      const btnH = compact ? 50 : 62;
      const btnY = cy + cardH / 2 - (compact ? 42 : 56);
      const btnContainer = this.add.container(cx, btnY);
      const btnBg = this.add.graphics();
      const drawBtn = (over) => {
        btnBg.clear();
        btnBg.fillStyle(2034968, 0.9);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 16);
        btnBg.fillStyle(over ? 3462041 : 1096065, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
        btnBg.lineStyle(4, 16774888, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      };
      drawBtn(false);
      const btnLabel = this.add.text(0, 0, "START MEAL", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "24px" : "30px",
        color: "#ffffff",
        stroke: "#164e3f",
        strokeThickness: 5
      }).setOrigin(0.5);
      btnContainer.add([btnBg, btnLabel]);
      btnContainer.setInteractive(new import_phaser2.default.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH), import_phaser2.default.Geom.Rectangle.Contains);
      btnContainer.on("pointerover", () => drawBtn(true));
      btnContainer.on("pointerout", () => drawBtn(false));
      btnContainer.on("pointerdown", () => {
        sound.unlockAndStartBgm();
        sound.play("click");
        this.startMeal();
      });
      this.titleOverlay.add(btnContainer);
      this.titleOverlay.setVisible(this.screen === "title");
    }
    createSummaryOverlay() {
      this.summaryOverlay = this.add.container(0, 0).setDepth(75).setVisible(false);
    }
    rebuildSummaryOverlay() {
      this.summaryOverlay.removeAll(true);
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 460 || w < 720;
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 2363420, 0.68);
      this.summaryOverlay.add(scrim);
      const cardW = Math.min(w - 32, compact ? 600 : 680);
      const cardH = Math.min(h - 24, compact ? 320 : 420);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(3874094, 0.96);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
      card.lineStyle(5, PALETTE.gold, 1);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
      this.summaryOverlay.add(card);
      const absorbPct = this.getAbsorptionPercent();
      const grade = absorbPct >= 90 ? "S" : absorbPct >= 75 ? "A" : absorbPct >= 55 ? "B" : "C";
      const gradeColor = grade === "S" ? "#fde047" : grade === "A" ? "#4ade80" : grade === "B" ? "#38bdf8" : "#fb923c";
      const header = this.add.text(cx, cy - cardH / 2 + (compact ? 38 : 52), "MEAL DIGESTED!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "32px" : "44px",
        color: "#ffd166",
        stroke: "#24101c",
        strokeThickness: 7
      }).setOrigin(0.5);
      this.summaryOverlay.add(header);
      const gradeBadge = this.add.text(cx + cardW / 2 - 58, cy - cardH / 2 + 52, `GRADE ${grade}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "22px" : "28px",
        color: gradeColor,
        stroke: "#24101c",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.summaryOverlay.add(gradeBadge);
      const stats = [
        { label: "SCORE", value: `${this.score}`, color: PALETTE.gold },
        { label: "ABSORBED", value: `${absorbPct}%`, color: PALETTE.goodGreen },
        { label: "H2O SAVED", value: `${this.waterReclaimed}`, color: PALETTE.colonAqua },
        { label: "BEST COMBO", value: `x${this.bestCombo}`, color: PALETTE.pancreasPurple }
      ];
      const gap = 12;
      const sw = (cardW - 48 - gap * 3) / 4;
      const sh = compact ? 74 : 92;
      const sx0 = cx - cardW / 2 + 24 + sw / 2;
      const sy = cy - (compact ? 18 : 16);
      stats.forEach((st, idx) => {
        const x = sx0 + idx * (sw + gap);
        const g = this.add.graphics();
        g.fillStyle(5384256, 0.95);
        g.fillRoundedRect(x - sw / 2, sy - sh / 2, sw, sh, 12);
        g.lineStyle(3, st.color, 1);
        g.strokeRoundedRect(x - sw / 2, sy - sh / 2, sw, sh, 12);
        this.summaryOverlay.add(g);
        const l = this.add.text(x, sy - sh * 0.22, st.label, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: "#f5d0fe"
        }).setOrigin(0.5);
        const v = this.add.text(x, sy + sh * 0.16, st.value, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "22px" : "28px",
          color: "#ffffff"
        }).setOrigin(0.5);
        this.summaryOverlay.add([l, v]);
      });
      const fact = BIOLOGY_FACTS[Math.floor(this.score / 100) % BIOLOGY_FACTS.length];
      const factText = this.add.text(cx, sy + sh / 2 + (compact ? 26 : 42), `Lab Note: ${fact}`, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#fde68a",
        align: "center",
        wordWrap: { width: cardW - 48 }
      }).setOrigin(0.5);
      this.summaryOverlay.add(factText);
      const btnW = compact ? 210 : 240;
      const btnH = compact ? 48 : 58;
      const btnY = cy + cardH / 2 - (compact ? 38 : 52);
      const btnContainer = this.add.container(cx, btnY);
      const btnBg = this.add.graphics();
      const drawBtn = (over) => {
        btnBg.clear();
        btnBg.fillStyle(2034968, 0.9);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 16);
        btnBg.fillStyle(over ? 3718648 : 959977, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
        btnBg.lineStyle(4, 16774888, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      };
      drawBtn(false);
      const btnLabel = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "22px" : "28px",
        color: "#ffffff",
        stroke: "#0c4a6e",
        strokeThickness: 5
      }).setOrigin(0.5);
      btnContainer.add([btnBg, btnLabel]);
      btnContainer.setInteractive(new import_phaser2.default.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH), import_phaser2.default.Geom.Rectangle.Contains);
      btnContainer.on("pointerover", () => drawBtn(true));
      btnContainer.on("pointerout", () => drawBtn(false));
      btnContainer.on("pointerdown", () => {
        sound.unlockAndStartBgm();
        sound.play("click");
        this.startMeal();
      });
      this.summaryOverlay.add(btnContainer);
      this.summaryOverlay.setVisible(this.screen === "gameover");
    }
    bindInputs() {
      this.input.on("pointerdown", () => {
        sound.unlockAndStartBgm();
      });
      const kb = this.input.keyboard;
      if (!kb) return;
      const bind = (key, fn) => {
        kb.on(`keydown-${key}`, () => {
          sound.unlockAndStartBgm();
          fn();
        });
      };
      bind("ONE", () => this.screen === "playing" && this.triggerStation("mouth"));
      bind("Q", () => this.screen === "playing" && this.triggerStation("mouth"));
      bind("SPACE", () => {
        if (this.screen === "title" || this.screen === "gameover") {
          sound.play("click");
          this.startMeal();
        } else {
          this.triggerStation("hcl");
        }
      });
      bind("A", () => this.screen === "playing" && this.triggerStation("hcl"));
      bind("F", () => this.screen === "playing" && this.triggerStation("hcl"));
      bind("TWO", () => this.screen === "playing" && this.triggerStation("pepsin"));
      bind("W", () => this.screen === "playing" && this.triggerStation("pepsin"));
      bind("THREE", () => this.screen === "playing" && this.triggerStation("liver"));
      bind("E", () => this.screen === "playing" && this.triggerStation("liver"));
      bind("FOUR", () => this.screen === "playing" && this.triggerStation("pancreas"));
      bind("R", () => this.screen === "playing" && this.triggerStation("pancreas"));
      bind("ENTER", () => {
        if (this.screen === "title" || this.screen === "gameover") {
          sound.play("click");
          this.startMeal();
        }
      });
      bind("M", () => {
        const muted = sound.toggleMute();
        this.muteBtnText.setText(muted ? "MUTE" : "SFX");
        this.drawMuteButton();
      });
    }
    layoutScene(w, h) {
      this.viewW = w;
      this.viewH = h;
      this.isCompact = h < 480 || w < 760;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.beltLeft = Math.round(w * 0.03);
      this.beltRight = Math.round(w * 0.97);
      const beltW = this.beltRight - this.beltLeft;
      this.beltY = Math.round(h * (this.isCompact ? 0.54 : 0.56));
      this.beltH = import_phaser2.default.Math.Clamp(Math.round(h * 0.165), 62, 122);
      this.beltTile.setPosition(w / 2, this.beltY);
      this.beltTile.setSize(beltW, this.beltH);
      const tileScale = this.beltH / 512;
      this.beltTile.setTileScale(tileScale, tileScale);
      const stationY = this.beltY - this.beltH * 0.98;
      const stationScale = import_phaser2.default.Math.Clamp(this.beltH * 1.15 / 256, 0.28, 0.54);
      const labelOffsetY = -(128 * stationScale) - (this.isCompact ? 10 : 14);
      const stationLayout = [
        { id: "mouth", t: STATIONS.mouth.beltT },
        { id: "pepsin", t: 0.325 },
        { id: "liver", t: STATIONS.liver.beltT },
        { id: "pancreas", t: STATIONS.pancreas.beltT }
      ];
      stationLayout.forEach((sl, idx) => {
        const sx = this.beltTToX(sl.t);
        const sp = this.stationSprites[sl.id];
        if (sp) {
          sp.setPosition(sx, stationY).setScale(stationScale);
        }
        const lbl = this.stationLabels[idx];
        if (lbl) {
          lbl.setPosition(sx, stationY + labelOffsetY).setFontSize(this.isCompact ? "12px" : "14px");
        }
      });
      const colonX = this.beltTToX(0.925);
      this.colonSprite.setPosition(colonX, stationY).setScale(stationScale * 0.96);
      this.colonLabel.setPosition(colonX, stationY + labelOffsetY).setFontSize(this.isCompact ? "12px" : "14px");
      const villiScale = import_phaser2.default.Math.Clamp(this.beltH * 1.18 / 512, 0.18, 0.36);
      const villiTs = [0.775, 0.835];
      for (let i = 0; i < 4; i++) {
        const sp = this.villiSprites[i];
        const vx = this.beltTToX(villiTs[i % 2]);
        const vy = i < 2 ? this.beltY - this.beltH * 0.62 : this.beltY + this.beltH * 0.62;
        sp.setPosition(vx, vy).setScale(villiScale);
      }
      const bonusTs = [0.748, 0.862];
      for (let i = 0; i < 4; i++) {
        const sp = this.bonusVilliSprites[i];
        const vx = this.beltTToX(bonusTs[i % 2]);
        const vy = i < 2 ? this.beltY - this.beltH * 0.65 : this.beltY + this.beltH * 0.65;
        sp.setPosition(vx, vy).setScale(villiScale * 0.96);
      }
      this.villiLabel.setPosition(this.beltTToX(0.805), stationY + labelOffsetY).setFontSize(this.isCompact ? "12px" : "14px");
      this.drawBeltZones();
      const hudH = this.isCompact ? 38 : 48;
      const hudTop = this.isCompact ? 8 : 12;
      const hudLeft = this.isCompact ? 64 : 18;
      const hudRight = w - 76;
      const hudW = Math.max(240, hudRight - hudLeft);
      const hudMidY = hudTop + hudH / 2;
      this.hudBg.clear();
      this.hudBg.fillStyle(PALETTE.inkPlum, 0.9);
      this.hudBg.fillRoundedRect(hudLeft, hudTop, hudW, hudH, 14);
      this.hudBg.lineStyle(3, PALETTE.gold, 0.9);
      this.hudBg.strokeRoundedRect(hudLeft, hudTop, hudW, hudH, 14);
      const hudFontSize = this.isCompact ? "13px" : "17px";
      const slots = [
        this.hudWaveText,
        this.hudScoreText,
        this.hudAbsorbText,
        this.hudComboText,
        this.hudClogText
      ];
      const slotW = (hudW - 24) / slots.length;
      slots.forEach((txt, i) => {
        txt.setFontSize(hudFontSize);
        txt.setPosition(hudLeft + 14 + i * slotW, hudMidY);
      });
      this.muteBtnContainer.setPosition(w - 40, hudMidY);
      this.drawMuteButton();
      const dockPadX = this.isCompact ? 12 : 24;
      const dockGap = this.isCompact ? 8 : 14;
      const dockW = w - dockPadX * 2;
      const btnW = Math.floor((dockW - dockGap * (STATION_ORDER.length - 1)) / STATION_ORDER.length);
      const btnH = this.isCompact ? 54 : 74;
      const dockY = h - btnH / 2 - (this.isCompact ? 10 : 16);
      STATION_ORDER.forEach((id, idx) => {
        const btn = this.dockButtons[id];
        if (!btn) return;
        btn.width = btnW;
        btn.height = btnH;
        const bx = dockPadX + btnW / 2 + idx * (btnW + dockGap);
        btn.container.setPosition(bx, dockY);
        btn.titleText.setFontSize(this.isCompact ? "14px" : "18px");
        btn.titleText.setPosition(0, this.isCompact ? -12 : -17);
        btn.keyText.setFontSize(this.isCompact ? "11px" : "12px");
        btn.keyText.setPosition(0, this.isCompact ? 5 : 4);
        btn.keyText.setVisible(!this.isTouch);
        btn.subText.setFontSize(this.isCompact ? "10px" : "11px");
        btn.subText.setPosition(0, this.isCompact ? 6 : 18);
        btn.subText.setVisible(!this.isCompact || this.isTouch);
        btn.container.removeInteractive();
        btn.container.setInteractive(
          new import_phaser2.default.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH),
          import_phaser2.default.Geom.Rectangle.Contains
        );
        btn.container.removeAllListeners("pointerdown");
        btn.container.on("pointerdown", () => {
          sound.unlockAndStartBgm();
          if (this.screen === "playing") {
            this.triggerStation(id);
          }
        });
        this.drawDockButton(btn, false);
      });
      this.drawStomachPhGauge();
      this.rebuildTitleOverlay();
      if (this.screen === "gameover") {
        this.rebuildSummaryOverlay();
      }
    }
    drawBeltZones() {
      this.zoneOverlayGfx.clear();
      const zoneSpecs = [
        { minT: STATIONS.mouth.hitMinT, maxT: STATIONS.mouth.hitMaxT, color: PALETTE.mouthBlue },
        { minT: STATIONS.pepsin.hitMinT, maxT: STATIONS.pepsin.hitMaxT, color: PALETTE.hclAmber },
        { minT: STATIONS.liver.hitMinT, maxT: STATIONS.liver.hitMaxT, color: PALETTE.liverGreen },
        { minT: STATIONS.pancreas.hitMinT, maxT: STATIONS.pancreas.hitMaxT, color: PALETTE.pancreasPurple },
        { minT: BELT_ZONES.villiStartT, maxT: BELT_ZONES.villiEndT, color: PALETTE.villiPink },
        { minT: BELT_ZONES.colonStartT, maxT: BELT_ZONES.colonEndT, color: PALETTE.colonAqua }
      ];
      for (const z of zoneSpecs) {
        const x1 = this.beltTToX(z.minT);
        const x2 = this.beltTToX(z.maxT);
        this.zoneOverlayGfx.fillStyle(z.color, 0.16);
        this.zoneOverlayGfx.fillRoundedRect(x1, this.beltY - this.beltH * 0.42, x2 - x1, this.beltH * 0.84, 10);
        this.zoneOverlayGfx.lineStyle(2, z.color, 0.55);
        this.zoneOverlayGfx.strokeRoundedRect(x1, this.beltY - this.beltH * 0.42, x2 - x1, this.beltH * 0.84, 10);
      }
    }
    drawStomachPhGauge() {
      const sx = this.beltTToX(0.325);
      const gy = this.beltY + this.beltH * 0.72;
      const gw = this.isCompact ? 116 : 148;
      const gh = this.isCompact ? 14 : 18;
      const isAcidic = this.stomachPh <= STOMACH_PH.optimalMax;
      this.phGaugeGfx.clear();
      this.phGaugeGfx.fillStyle(PALETTE.inkPlum, 0.92);
      this.phGaugeGfx.fillRoundedRect(sx - gw / 2 - 8, gy - gh / 2 - 6, gw + 16, gh + 12, 10);
      this.phGaugeGfx.lineStyle(2, isAcidic ? PALETTE.goodGreen : PALETTE.warnRed, 1);
      this.phGaugeGfx.strokeRoundedRect(sx - gw / 2 - 8, gy - gh / 2 - 6, gw + 16, gh + 12, 10);
      const optFrac = (STOMACH_PH.optimalMax - STOMACH_PH.min) / (STOMACH_PH.max - STOMACH_PH.min);
      this.phGaugeGfx.fillStyle(PALETTE.hclAmber, 0.45);
      this.phGaugeGfx.fillRoundedRect(sx - gw / 2, gy - gh / 2, gw * optFrac, gh, 5);
      this.phGaugeGfx.fillStyle(6583435, 0.35);
      this.phGaugeGfx.fillRoundedRect(sx - gw / 2 + gw * optFrac, gy - gh / 2, gw * (1 - optFrac), gh, 5);
      const phFrac = import_phaser2.default.Math.Clamp(
        (this.stomachPh - STOMACH_PH.min) / (STOMACH_PH.max - STOMACH_PH.min),
        0,
        1
      );
      const nx = sx - gw / 2 + gw * phFrac;
      this.phGaugeGfx.fillStyle(isAcidic ? 4906624 : 16281969, 1);
      this.phGaugeGfx.fillRoundedRect(nx - 4, gy - gh / 2 - 3, 8, gh + 6, 3);
      this.phValueText.setPosition(sx, gy + gh / 2 + (this.isCompact ? 11 : 14));
      this.phValueText.setText(`pH ${this.stomachPh.toFixed(1)} ${isAcidic ? "(ACID OK)" : "(TOO HIGH)"}`);
      this.phValueText.setColor(isAcidic ? "#86efac" : "#fca5a5");
      this.phValueText.setFontSize(this.isCompact ? "12px" : "14px");
      this.phAlertText.setPosition(sx, this.beltY - this.beltH * 0.48);
      this.phAlertText.setVisible(this.screen === "playing" && !isAcidic);
    }
    beltTToX(t) {
      return this.beltLeft + (this.beltRight - this.beltLeft) * t;
    }
    startMeal() {
      this.screen = "playing";
      this.score = 0;
      this.lives = 5;
      this.waveIndex = 0;
      this.waveItemCursor = 0;
      this.nextSpawnTimer = 0.8;
      this.combo = 0;
      this.bestCombo = 0;
      this.stomachPh = STOMACH_PH.start;
      this.clogPercent = 0;
      this.nutrientsAbsorbed = 0;
      this.nutrientsTotalFinished = 0;
      this.waterReclaimed = 0;
      this.surgeTimeLeft = 0;
      this.residues = [];
      for (const id of STATION_ORDER) {
        this.stationTank[id] = 100;
        this.stationRecoil[id] = 0;
      }
      this.clearAllFoods();
      this.titleOverlay.setVisible(false);
      this.summaryOverlay.setVisible(false);
      this.setBonusVilliVisible(false);
      const wave = WAVES[0];
      this.showWaveBanner(wave.title, wave.subtitle);
      this.updateHudTexts();
    }
    clearAllFoods() {
      for (const f of this.foods) {
        f.sprite.destroy();
        f.bubbleBg.destroy();
        f.bubbleText.destroy();
      }
      this.foods = [];
    }
    spawnFood(nutrient, isDemo = false, startT = 0.01) {
      const texKey = nutrient === "starch" ? "food_starch" : nutrient === "protein" ? "food_protein" : "food_fat";
      const baseBodyPx = nutrient === "starch" ? 275 : 240;
      const targetPx = import_phaser2.default.Math.Clamp(this.beltH * 0.68, 44, 78);
      const baseScale = targetPx / baseBodyPx;
      const laneOffsetY = (Math.random() - 0.5) * (this.beltH * 0.16);
      const x = this.beltTToX(startT);
      const y = this.beltY + laneOffsetY;
      const sprite = this.add.sprite(x, y, texKey, 0).setScale(baseScale).setDepth(15);
      const bubbleBg = this.add.graphics().setDepth(19);
      const bubbleText = this.add.text(x, y - targetPx * 0.65, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: this.isCompact ? "11px" : "13px",
        color: "#ffffff"
      }).setOrigin(0.5).setDepth(20);
      const entity = {
        id: this.nextFoodId++,
        nutrient,
        stage: "raw",
        t: startT,
        laneOffsetY,
        sprite,
        bubbleBg,
        bubbleText,
        enteredStomach: startT > 0.25,
        absorbed: false,
        waterReclaimed: false,
        clogged: false,
        flashTimer: 0,
        baseScale,
        isDemo
      };
      this.updateFoodBubble(entity);
      this.foods.push(entity);
    }
    getNeededStation(food) {
      if (food.stage === "absorbable") return null;
      if (food.nutrient === "starch") {
        if (food.t <= STATIONS.mouth.hitMaxT + 0.04) return "mouth";
        return "pancreas";
      }
      if (food.nutrient === "protein") {
        if (food.stage === "raw") return "pepsin";
        if (food.stage === "partial") return "pancreas";
      }
      if (food.nutrient === "fat") {
        if (food.stage === "raw") return "liver";
        if (food.stage === "partial") return "pancreas";
      }
      return null;
    }
    updateFoodBubble(food) {
      const needed = this.getNeededStation(food);
      let label = "ABSORB!";
      let color = PALETTE.goodGreen;
      if (needed === "mouth") {
        label = "AMYLASE";
        color = PALETTE.mouthBlue;
      } else if (needed === "pepsin") {
        label = this.stomachPh > STOMACH_PH.optimalMax ? "HCl + PEPSIN" : "PEPSIN";
        color = this.stomachPh > STOMACH_PH.optimalMax ? PALETTE.hclAmber : PALETTE.pepsinCoral;
      } else if (needed === "liver") {
        label = "BILE";
        color = PALETTE.liverGreen;
      } else if (needed === "pancreas") {
        label = food.nutrient === "fat" ? "LIPASE" : "PANCREAS";
        color = PALETTE.pancreasPurple;
      }
      food.bubbleText.setText(label);
      const padX = 12;
      const bw = Math.max(54, food.bubbleText.width + padX);
      const bh = this.isCompact ? 18 : 22;
      const bx = food.sprite.x;
      const by = food.sprite.y - this.beltH * 0.48;
      food.bubbleText.setPosition(bx, by);
      food.bubbleBg.clear();
      food.bubbleBg.fillStyle(PALETTE.inkPlum, 0.92);
      food.bubbleBg.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 9);
      food.bubbleBg.lineStyle(2, color, 1);
      food.bubbleBg.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 9);
      food.bubbleBg.fillStyle(color, 1);
      food.bubbleBg.fillTriangle(bx - 4, by + bh / 2, bx + 4, by + bh / 2, bx, by + bh / 2 + 5);
    }
    triggerStation(id) {
      if (this.screen !== "playing") return false;
      const meta = STATIONS[id];
      this.activeStation = id;
      if (this.stationTank[id] < meta.tankCost) {
        sound.play("mismatch", 0.9);
        this.spawnPopup(this.beltTToX(meta.beltT), this.beltY - this.beltH * 0.65, "RECHARGING!", "#fca5a5");
        return false;
      }
      this.stationTank[id] = Math.max(0, this.stationTank[id] - meta.tankCost);
      this.stationRecoil[id] = 1;
      const btn = this.dockButtons[id];
      if (btn) {
        btn.pulseTimer = 0.22;
        this.drawDockButton(btn, true);
      }
      if (id === "hcl") {
        sound.play("hcl");
        this.stomachPh = Math.max(STOMACH_PH.min, this.stomachPh - STOMACH_PH.hclDrop);
        const sx2 = this.beltTToX(0.325);
        this.spawnSprayBurst(sx2, this.beltY - this.beltH * 0.55, PALETTE.hclAmber, 16);
        this.spawnPopup(sx2, this.beltY - this.beltH * 0.72, `HCl PUMPED! pH ${this.stomachPh.toFixed(1)}`, "#fde047");
        this.drawStomachPhGauge();
        if (navigator.vibrate) navigator.vibrate(12);
        return true;
      }
      sound.play("spray");
      const sx = this.beltTToX(meta.beltT);
      this.spawnSprayBurst(sx, this.beltY - this.beltH * 0.45, meta.color, 14);
      const candidates = this.foods.filter(
        (f) => !f.isDemo && !f.absorbed && f.t >= meta.hitMinT && f.t <= meta.hitMaxT
      );
      if (candidates.length === 0) {
        this.spawnPopup(sx, this.beltY - 24, "MISS!", "#cbd5e1");
        return false;
      }
      let hitAnyValid = false;
      let mismatchReason = "";
      for (const food of candidates) {
        if (id === "mouth") {
          if (food.nutrient === "starch" && food.stage === "raw") {
            food.stage = "absorbable";
            food.sprite.setFrame(1);
            this.onEnzymeHit(food, "STARCH -> GLUCOSE!", PALETTE.mouthBlue, 120);
            hitAnyValid = true;
            break;
          } else if (food.nutrient !== "starch") {
            mismatchReason = "AMYLASE = STARCH ONLY!";
          }
        } else if (id === "pepsin") {
          if (food.nutrient === "protein" && food.stage === "raw") {
            if (this.stomachPh <= STOMACH_PH.optimalMax) {
              food.stage = "partial";
              food.sprite.setFrame(1);
              this.onEnzymeHit(food, "pH ~2 PEPSIN HIT!", PALETTE.pepsinCoral, 140);
              hitAnyValid = true;
              break;
            } else {
              mismatchReason = "TOO ALKALINE! PUMP HCl!";
              this.flashFood(food, PALETTE.warnRed);
            }
          } else if (food.nutrient !== "protein") {
            mismatchReason = "PEPSIN = PROTEIN ONLY!";
          }
        } else if (id === "liver") {
          if (food.nutrient === "fat" && food.stage === "raw") {
            food.stage = "partial";
            food.sprite.setFrame(1);
            sound.play("emulsify");
            this.onEnzymeHit(food, "FAT EMULSIFIED!", PALETTE.liverGreen, 140, false);
            hitAnyValid = true;
            break;
          } else if (food.nutrient !== "fat") {
            mismatchReason = "BILE = FATS ONLY!";
          }
        } else if (id === "pancreas") {
          if (food.nutrient === "fat" && food.stage === "partial") {
            food.stage = "absorbable";
            food.sprite.setFrame(2);
            this.onEnzymeHit(food, "LIPASE DIGESTED!", PALETTE.pancreasPurple, 160);
            hitAnyValid = true;
            break;
          } else if (food.nutrient === "fat" && food.stage === "raw") {
            mismatchReason = "NEEDS BILE FIRST!";
            this.flashFood(food, PALETTE.warnRed);
          } else if (food.nutrient === "protein" && food.stage === "partial") {
            food.stage = "absorbable";
            food.sprite.setFrame(2);
            this.onEnzymeHit(food, "AMINO ACIDS READY!", PALETTE.pancreasPurple, 150);
            hitAnyValid = true;
            break;
          } else if (food.nutrient === "starch" && food.stage === "raw") {
            food.stage = "absorbable";
            food.sprite.setFrame(1);
            this.onEnzymeHit(food, "PANCREATIC AMYLASE!", PALETTE.pancreasPurple, 90);
            hitAnyValid = true;
            break;
          } else if (food.nutrient === "protein" && food.stage === "raw") {
            mismatchReason = "NEEDS STOMACH PEPSIN!";
            this.flashFood(food, PALETTE.warnRed);
          }
        }
      }
      if (!hitAnyValid) {
        sound.play("mismatch");
        this.combo = 0;
        const target = candidates[0];
        this.flashFood(target, PALETTE.warnRed);
        this.spawnPopup(
          target.sprite.x,
          target.sprite.y - 38,
          mismatchReason || "WRONG ENZYME!",
          "#fca5a5"
        );
        this.updateHudTexts();
        return false;
      }
      return true;
    }
    onEnzymeHit(food, msg, color, basePoints, playHitSfx = true) {
      if (playHitSfx) sound.play("hit", 1 + Math.min(this.combo, 8) * 0.03);
      if (navigator.vibrate) navigator.vibrate(15);
      this.combo += 1;
      if (this.combo > this.bestCombo) this.bestCombo = this.combo;
      const mult = this.surgeTimeLeft > 0 ? SURGE_CONFIG.scoreMultiplier : 1;
      const pts = Math.round(basePoints * mult);
      this.score += pts;
      this.clogPercent = Math.max(0, this.clogPercent - 3);
      this.flashFood(food, 16777215);
      this.spawnSprayBurst(food.sprite.x, food.sprite.y, color, 12);
      this.spawnPopup(food.sprite.x, food.sprite.y - 36, `${msg} +${pts}`, "#fef08a");
      this.updateFoodBubble(food);
      this.tweens.add({
        targets: food.sprite,
        scaleX: food.baseScale * 1.24,
        scaleY: food.baseScale * 1.24,
        duration: 110,
        yoyo: true,
        ease: "Back.Out"
      });
      if (this.combo > 0 && this.combo % SURGE_CONFIG.comboThreshold === 0) {
        this.activateEnzymeSurge();
      }
      this.updateHudTexts();
    }
    activateEnzymeSurge() {
      this.surgeTimeLeft = SURGE_CONFIG.durationSec;
      sound.play("combo");
      for (const id of STATION_ORDER) {
        this.stationTank[id] = 100;
      }
      this.clogPercent = Math.max(0, this.clogPercent - 15);
      if (this.residues.length > 0) {
        this.residues.splice(0, Math.min(2, this.residues.length));
      }
      this.setBonusVilliVisible(true);
      this.showWaveBanner(
        "ENZYME SURGE! 2x SCORE",
        "Speed Boost + Extra Bonus Villi + Instant Tank Refill!"
      );
    }
    setBonusVilliVisible(visible) {
      for (const sp of this.bonusVilliSprites) {
        sp.setVisible(visible);
      }
    }
    flashFood(food, color) {
      food.sprite.setTint(color).setTintMode(import_phaser2.default.TintModes.FILL);
      food.flashTimer = 0.16;
    }
    spawnPopup(x, y, text, color) {
      const safeX = import_phaser2.default.Math.Clamp(x, 110, Math.max(110, this.viewW - 110));
      const t = this.add.text(safeX, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: this.isCompact ? "14px" : "17px",
        color,
        stroke: "#2b1623",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(35);
      this.popups.push({ text: t, vy: -46, life: 0.95, maxLife: 0.95 });
    }
    spawnSprayBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = import_phaser2.default.Math.FloatBetween(0, Math.PI * 2);
        const speed = import_phaser2.default.Math.FloatBetween(40, 155);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: import_phaser2.default.Math.FloatBetween(3, 6.5),
          color,
          alpha: 1,
          life: import_phaser2.default.Math.FloatBetween(0.28, 0.52),
          maxLife: 0.52
        });
      }
    }
    getEffectiveBeltSpeed() {
      const baseSpeed = this.screen === "playing" ? WAVES[this.waveIndex]?.beltSpeed ?? 0.09 : 0.065;
      const clogSlowdown = 1 - this.clogPercent / 100 * 0.45;
      const surgeBoost = this.surgeTimeLeft > 0 ? SURGE_CONFIG.speedMultiplier : 1;
      return baseSpeed * clogSlowdown * surgeBoost;
    }
    getAbsorptionPercent() {
      if (this.nutrientsTotalFinished === 0) return 0;
      return Math.round(this.nutrientsAbsorbed / this.nutrientsTotalFinished * 100);
    }
    updateHudTexts() {
      const waveNum = Math.min(this.waveIndex + 1, WAVES.length);
      this.hudWaveText.setText(`WAVE ${waveNum}/${WAVES.length}`);
      this.hudScoreText.setText(`SCORE ${this.score}`);
      this.hudAbsorbText.setText(`NUTRIENTS ${this.getAbsorptionPercent()}%`);
      if (this.surgeTimeLeft > 0) {
        this.hudComboText.setText(`SURGE ${this.surgeTimeLeft.toFixed(1)}s!`);
        this.hudComboText.setColor("#fde047");
      } else {
        this.hudComboText.setText(`COMBO x${this.combo}`);
        this.hudComboText.setColor(this.combo >= 3 ? "#fde047" : "#7dd3fc");
      }
      this.hudClogText.setText(`CLOG ${Math.round(this.clogPercent)}%`);
      this.hudClogText.setColor(this.clogPercent >= 40 ? "#f87171" : "#fca5a5");
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.pollHardwareGamepad();
      const beltSpeed = this.getEffectiveBeltSpeed();
      const pxSpeed = beltSpeed * (this.beltRight - this.beltLeft);
      this.beltTile.tilePositionX -= pxSpeed * dt / this.beltTile.tileScaleX;
      this.acidBubbleTimer -= dt;
      if (this.acidBubbleTimer <= 0) {
        this.acidBubbleTimer = this.stomachPh <= STOMACH_PH.optimalMax ? 0.24 : 0.6;
        const sx = this.beltTToX(0.325) + import_phaser2.default.Math.FloatBetween(-22, 22);
        const sy = this.beltY - this.beltH * 0.96 + import_phaser2.default.Math.FloatBetween(-12, 12);
        this.particles.push({
          x: sx,
          y: sy,
          vx: import_phaser2.default.Math.FloatBetween(-10, 10),
          vy: import_phaser2.default.Math.FloatBetween(-42, -22),
          radius: import_phaser2.default.Math.FloatBetween(3, 5.5),
          color: this.stomachPh <= STOMACH_PH.optimalMax ? PALETTE.hclAmber : 9741240,
          alpha: 0.9,
          life: 0.55,
          maxLife: 0.55
        });
      }
      if (this.screen === "title") {
        this.demoSpawnTimer -= dt;
        if (this.demoSpawnTimer <= 0 && this.foods.length < 4) {
          const types = ["starch", "protein", "fat"];
          this.spawnFood(types[this.nextFoodId % 3], true, 0.01);
          this.demoSpawnTimer = 2.8;
        }
      }
      if (this.screen === "playing") {
        const wave = WAVES[this.waveIndex];
        if (wave) {
          this.stomachPh = Math.min(STOMACH_PH.max, this.stomachPh + wave.phDriftRate * dt);
        }
        this.drawStomachPhGauge();
        for (const id of STATION_ORDER) {
          const meta = STATIONS[id];
          const boost = this.surgeTimeLeft > 0 ? 2.2 : 1;
          this.stationTank[id] = Math.min(100, this.stationTank[id] + meta.tankRechargePerSec * boost * dt);
          this.stationRecoil[id] = Math.max(0, this.stationRecoil[id] - dt * 5);
          const btn = this.dockButtons[id];
          if (btn) {
            if (btn.pulseTimer > 0) btn.pulseTimer = Math.max(0, btn.pulseTimer - dt);
            const urgentHcl = id === "hcl" && this.stomachPh > STOMACH_PH.optimalMax && Math.sin(this.elapsedTime * 10) > 0;
            this.drawDockButton(btn, btn.pulseTimer > 0 || urgentHcl);
          }
        }
        const stationScale = import_phaser2.default.Math.Clamp(this.beltH * 1.15 / 256, 0.28, 0.54);
        ["mouth", "pepsin", "liver", "pancreas"].forEach((id) => {
          const sp = this.stationSprites[id];
          if (!sp) return;
          const r = Math.max(this.stationRecoil[id], id === "pepsin" ? this.stationRecoil.hcl : 0);
          sp.setScale(stationScale * (1 + r * 0.14), stationScale * (1 - r * 0.12));
        });
        if (this.surgeTimeLeft > 0) {
          this.surgeTimeLeft = Math.max(0, this.surgeTimeLeft - dt);
          if (this.surgeTimeLeft === 0) {
            this.setBonusVilliVisible(false);
          }
        }
        if (this.waveBannerTimer > 0) {
          this.waveBannerTimer -= dt;
          if (this.waveBannerTimer <= 0.4) {
            this.waveBannerContainer.setAlpha(Math.max(0, this.waveBannerTimer / 0.4));
          }
          if (this.waveBannerTimer <= 0) {
            this.waveBannerContainer.setVisible(false);
          }
        }
        if (wave && this.waveItemCursor < wave.items.length) {
          this.nextSpawnTimer -= dt;
          if (this.nextSpawnTimer <= 0) {
            const spec = wave.items[this.waveItemCursor];
            this.spawnFood(spec.nutrient, false, 0.01);
            this.waveItemCursor += 1;
            this.nextSpawnTimer = this.waveItemCursor < wave.items.length ? wave.items[this.waveItemCursor].delay : 2;
          }
        } else if (wave && this.foods.filter((f) => !f.isDemo).length === 0) {
          if (this.waveIndex + 1 < WAVES.length) {
            this.waveIndex += 1;
            this.waveItemCursor = 0;
            const nextWave = WAVES[this.waveIndex];
            this.nextSpawnTimer = nextWave.items[0].delay;
            sound.play("combo", 1.05);
            this.showWaveBanner(nextWave.title, nextWave.subtitle);
          } else {
            this.finishMeal();
          }
        }
        this.updateHudTexts();
      }
      this.updateFoods(dt, beltSpeed);
      this.drawResidues();
      this.drawLockOnReticles();
      this.updatePopups(dt);
      this.updateParticles(dt);
    }
    updateFoods(dt, beltSpeed) {
      for (let i = this.foods.length - 1; i >= 0; i--) {
        const f = this.foods[i];
        f.t += beltSpeed * dt;
        const x = this.beltTToX(f.t);
        const y = this.beltY + f.laneOffsetY;
        f.sprite.setPosition(x, y);
        if (f.flashTimer > 0) {
          f.flashTimer -= dt;
          if (f.flashTimer <= 0) {
            f.sprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
          }
        }
        if (!f.isDemo && !f.enteredStomach && f.t >= STATIONS.pepsin.hitMinT) {
          f.enteredStomach = true;
          this.stomachPh = Math.min(STOMACH_PH.max, this.stomachPh + STOMACH_PH.foodBufferRise);
        }
        if (f.isDemo) {
          if (f.nutrient === "starch" && f.stage === "raw" && f.t > 0.16) {
            f.stage = "absorbable";
            f.sprite.setFrame(1);
          } else if (f.nutrient === "protein" && f.stage === "raw" && f.t > 0.34) {
            f.stage = "partial";
            f.sprite.setFrame(1);
          } else if (f.nutrient === "protein" && f.stage === "partial" && f.t > 0.67) {
            f.stage = "absorbable";
            f.sprite.setFrame(2);
          } else if (f.nutrient === "fat" && f.stage === "raw" && f.t > 0.51) {
            f.stage = "partial";
            f.sprite.setFrame(1);
          } else if (f.nutrient === "fat" && f.stage === "partial" && f.t > 0.67) {
            f.stage = "absorbable";
            f.sprite.setFrame(2);
          }
        }
        if (!f.isDemo && !f.absorbed && f.t >= 0.8) {
          if (f.stage === "absorbable") {
            f.absorbed = true;
            this.nutrientsAbsorbed += 1;
            this.nutrientsTotalFinished += 1;
            const villiMult = this.surgeTimeLeft > 0 ? SURGE_CONFIG.villiBonusMultiplier : 1;
            const pts = Math.round(150 * villiMult);
            this.score += pts;
            sound.play("absorb");
            this.spawnSprayBurst(x, y, PALETTE.villiPink, 14);
            this.spawnPopup(x, y - 34, `VILLI ABSORBED! +${pts}`, "#86efac");
            f.sprite.setAlpha(0.45).setScale(f.baseScale * 0.55);
            f.bubbleBg.clear();
            f.bubbleText.setVisible(false);
          } else if (!f.clogged && f.t >= 0.82) {
            f.clogged = true;
            this.nutrientsTotalFinished += 1;
            this.combo = 0;
            this.clogPercent = Math.min(85, this.clogPercent + 16);
            if (this.residues.length < 10) {
              this.residues.push({
                t: import_phaser2.default.Math.FloatBetween(0.75, 0.94),
                offsetY: import_phaser2.default.Math.FloatBetween(-this.beltH * 0.28, this.beltH * 0.28),
                radius: import_phaser2.default.Math.FloatBetween(8, 15)
              });
            }
            sound.play("mismatch", 0.8);
            this.flashFood(f, PALETTE.warnRed);
            this.spawnPopup(x, y - 34, "UNDIGESTED! COLON CLOG!", "#f87171");
          }
        }
        if (!f.isDemo && !f.waterReclaimed && f.t >= 0.92) {
          f.waterReclaimed = true;
          if (f.absorbed) {
            this.waterReclaimed += 1;
            this.score += 50;
            sound.play("water");
            this.spawnSprayBurst(x, y - 16, PALETTE.colonAqua, 10);
            this.spawnPopup(x, y - 28, "H2O RECLAIMED! +50", "#67e8f9");
          }
        }
        if (!f.absorbed) {
          this.updateFoodBubble(f);
        }
        if (f.t >= 1.02) {
          f.sprite.destroy();
          f.bubbleBg.destroy();
          f.bubbleText.destroy();
          this.foods.splice(i, 1);
        }
      }
    }
    drawResidues() {
      this.residueGfx.clear();
      if (this.clogPercent <= 0 || this.residues.length === 0) return;
      for (const r of this.residues) {
        const rx = this.beltTToX(r.t);
        const ry = this.beltY + r.offsetY;
        this.residueGfx.fillStyle(PALETTE.residueBrown, 0.72);
        this.residueGfx.fillCircle(rx, ry, r.radius);
        this.residueGfx.fillStyle(11817737, 0.55);
        this.residueGfx.fillCircle(rx - r.radius * 0.25, ry - r.radius * 0.25, r.radius * 0.45);
      }
    }
    drawLockOnReticles() {
      this.reticleGfx.clear();
      if (this.screen !== "playing") return;
      const pulse = 1 + Math.sin(this.elapsedTime * 12) * 0.08;
      const half = Math.round(this.beltH * 0.38 * pulse);
      const arm = 10;
      for (const f of this.foods) {
        if (f.isDemo || f.absorbed) continue;
        const needed = this.getNeededStation(f);
        if (!needed) continue;
        const meta = STATIONS[needed];
        if (f.t < meta.hitMinT || f.t > meta.hitMaxT) continue;
        const cx = f.sprite.x;
        const cy = f.sprite.y;
        const col = needed === "pepsin" && this.stomachPh > STOMACH_PH.optimalMax ? PALETTE.hclAmber : meta.color;
        this.reticleGfx.lineStyle(3, col, 0.95);
        this.reticleGfx.beginPath();
        this.reticleGfx.moveTo(cx - half, cy - half + arm);
        this.reticleGfx.lineTo(cx - half, cy - half);
        this.reticleGfx.lineTo(cx - half + arm, cy - half);
        this.reticleGfx.moveTo(cx + half - arm, cy - half);
        this.reticleGfx.lineTo(cx + half, cy - half);
        this.reticleGfx.lineTo(cx + half, cy - half + arm);
        this.reticleGfx.moveTo(cx + half, cy + half - arm);
        this.reticleGfx.lineTo(cx + half, cy + half);
        this.reticleGfx.lineTo(cx + half - arm, cy + half);
        this.reticleGfx.moveTo(cx - half + arm, cy + half);
        this.reticleGfx.lineTo(cx - half, cy + half);
        this.reticleGfx.lineTo(cx - half, cy + half - arm);
        this.reticleGfx.strokePath();
      }
    }
    updatePopups(dt) {
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.life -= dt;
        p.text.y += p.vy * dt;
        p.text.setAlpha(import_phaser2.default.Math.Clamp(p.life / (p.maxLife * 0.45), 0, 1));
        if (p.life <= 0) {
          p.text.destroy();
          this.popups.splice(i, 1);
        }
      }
    }
    updateParticles(dt) {
      this.particleGfx.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        const a = import_phaser2.default.Math.Clamp(p.life / p.maxLife, 0, 1) * p.alpha;
        this.particleGfx.fillStyle(p.color, a);
        this.particleGfx.fillCircle(p.x, p.y, p.radius);
      }
    }
    finishMeal() {
      this.screen = "gameover";
      sound.play("combo", 1.1);
      this.rebuildSummaryOverlay();
    }
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx) => Boolean(pressed[idx] && !this.lastGamepadButtons[idx]);
      if (this.screen === "title" || this.screen === "gameover") {
        if (justPressed(0) || justPressed(9)) {
          sound.unlockAndStartBgm();
          this.startMeal();
        }
      } else if (this.screen === "playing") {
        if (justPressed(2)) this.triggerStation("mouth");
        if (justPressed(4) || justPressed(5)) this.triggerStation("hcl");
        if (justPressed(0)) this.triggerStation("pepsin");
        if (justPressed(1)) this.triggerStation("liver");
        if (justPressed(3)) this.triggerStation("pancreas");
      }
      this.lastGamepadButtons = pressed;
    }
    getSnapshot() {
      const totalItems = WAVES.reduce((acc, w) => acc + w.items.length, 0);
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        wave: this.waveIndex + 1,
        totalWaves: WAVES.length,
        combo: this.combo,
        bestCombo: this.bestCombo,
        stomachPh: Number(this.stomachPh.toFixed(2)),
        clogPercent: Math.round(this.clogPercent),
        absorptionPercent: this.getAbsorptionPercent(),
        waterReclaimed: this.waterReclaimed,
        surgeActive: this.surgeTimeLeft > 0,
        surgeTimeLeft: Number(this.surgeTimeLeft.toFixed(2)),
        muted: sound.isMuted(),
        itemsProcessed: this.nutrientsTotalFinished,
        totalItems,
        player: {
          x: this.activeStation ? Math.round(this.beltTToX(STATIONS[this.activeStation].beltT)) : Math.round(this.viewW / 2),
          y: Math.round(this.beltY),
          activeStation: this.activeStation
        }
      };
    }
    registerGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startMeal() {
          self.startMeal();
        },
        triggerStation(id) {
          return self.triggerStation(id);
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
    backgroundColor: PALETTE.bgDark,
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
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
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, GameScene]
  };
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWx5aEtZZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL3NjZW5lcy9Cb290U2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBQQUxFVFRFIH0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IGFueSB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiYgZi52MCA9PT0gMSAmJiBmLnUxID09PSAxICYmIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIGJhY2tncm91bmRDb2xvcjogUEFMRVRURS5iZ0RhcmssXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgR2FtZVNjZW5lXSxcbn07XG5cbm5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuIiwgImltcG9ydCB0eXBlIHsgU3RhdGlvbklkLCBTdGF0aW9uTWV0YSwgV2F2ZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUEFMRVRURSA9IHtcbiAgYmdEYXJrOiAweDJiMTYyMyxcbiAgaW5rUGx1bTogMHgzYjFkMmUsXG4gIGlua1BsdW1IZXg6ICcjM2IxZDJlJyxcbiAgY3JlYW06IDB4ZmZmNmU4LFxuICBjcmVhbUhleDogJyNmZmY2ZTgnLFxuICB3YXJtUGFuZWw6IDB4NDUyMDM1LFxuICB3YXJtUGFuZWxBbHBoYTogMC45MixcbiAgZ29sZDogMHhmZmM4NDUsXG4gIGdvbGRIZXg6ICcjZmZjODQ1JyxcbiAgbW91dGhCbHVlOiAweDM4YmRmOCxcbiAgbW91dGhCbHVlSGV4OiAnIzM4YmRmOCcsXG4gIGhjbEFtYmVyOiAweGY1OWUwYixcbiAgaGNsQW1iZXJIZXg6ICcjZjU5ZTBiJyxcbiAgcGVwc2luQ29yYWw6IDB4Zjk3MzE2LFxuICBwZXBzaW5Db3JhbEhleDogJyNmOTczMTYnLFxuICBsaXZlckdyZWVuOiAweDEwYjk4MSxcbiAgbGl2ZXJHcmVlbkhleDogJyMxMGI5ODEnLFxuICBwYW5jcmVhc1B1cnBsZTogMHhhODU1ZjcsXG4gIHBhbmNyZWFzUHVycGxlSGV4OiAnI2E4NTVmNycsXG4gIHZpbGxpUGluazogMHhmYjcxODUsXG4gIHZpbGxpUGlua0hleDogJyNmYjcxODUnLFxuICBjb2xvbkFxdWE6IDB4MjJkM2VlLFxuICBjb2xvbkFxdWFIZXg6ICcjMjJkM2VlJyxcbiAgZ29vZEdyZWVuOiAweDRhZGU4MCxcbiAgZ29vZEdyZWVuSGV4OiAnIzRhZGU4MCcsXG4gIHdhcm5SZWQ6IDB4ZWY0NDQ0LFxuICB3YXJuUmVkSGV4OiAnI2VmNDQ0NCcsXG4gIHJlc2lkdWVCcm93bjogMHg4YjVhMmIsXG59O1xuXG5leHBvcnQgY29uc3QgQkVMVF9aT05FUyA9IHtcbiAgdmlsbGlTdGFydFQ6IDAuNzQsXG4gIHZpbGxpRW5kVDogMC44NixcbiAgY29sb25TdGFydFQ6IDAuODcsXG4gIGNvbG9uRW5kVDogMC45Nyxcbn07XG5cbmV4cG9ydCBjb25zdCBTVE9NQUNIX1BIID0ge1xuICBtaW46IDEuNSxcbiAgbWF4OiA2LjIsXG4gIG9wdGltYWxNYXg6IDIuOCxcbiAgc3RhcnQ6IDIuMixcbiAgaGNsRHJvcDogMS42NSxcbiAgZm9vZEJ1ZmZlclJpc2U6IDAuNDIsXG59O1xuXG5leHBvcnQgY29uc3QgU1VSR0VfQ09ORklHID0ge1xuICBjb21ib1RocmVzaG9sZDogNSxcbiAgZHVyYXRpb25TZWM6IDcuMCxcbiAgc3BlZWRNdWx0aXBsaWVyOiAxLjI4LFxuICBzY29yZU11bHRpcGxpZXI6IDIsXG4gIHZpbGxpQm9udXNNdWx0aXBsaWVyOiAxLjUsXG59O1xuXG5leHBvcnQgY29uc3QgU1RBVElPTlM6IFJlY29yZDxTdGF0aW9uSWQsIFN0YXRpb25NZXRhPiA9IHtcbiAgbW91dGg6IHtcbiAgICBpZDogJ21vdXRoJyxcbiAgICBsYWJlbDogJ0FNWUxBU0UnLFxuICAgIHNob3J0TGFiZWw6ICdBTVlMQVNFJyxcbiAgICBob3RrZXk6ICcxJyxcbiAgICBob3RrZXlBbHQ6ICdRJyxcbiAgICBjb2xvcjogUEFMRVRURS5tb3V0aEJsdWUsXG4gICAgaGV4Q29sb3I6IFBBTEVUVEUubW91dGhCbHVlSGV4LFxuICAgIGJlbHRUOiAwLjE0LFxuICAgIGhpdE1pblQ6IDAuMDUsXG4gICAgaGl0TWF4VDogMC4yMyxcbiAgICB0YW5rQ29zdDogMTgsXG4gICAgdGFua1JlY2hhcmdlUGVyU2VjOiAxNixcbiAgICByb2xlVGlwOiAnQnJlYWtzIFN0YXJjaCBpbiBNb3V0aCcsXG4gIH0sXG4gIGhjbDoge1xuICAgIGlkOiAnaGNsJyxcbiAgICBsYWJlbDogJ0hDbCBBQ0lEJyxcbiAgICBzaG9ydExhYmVsOiAnSENsIHBIfjInLFxuICAgIGhvdGtleTogJ1NQQycsXG4gICAgaG90a2V5QWx0OiAnQScsXG4gICAgY29sb3I6IFBBTEVUVEUuaGNsQW1iZXIsXG4gICAgaGV4Q29sb3I6IFBBTEVUVEUuaGNsQW1iZXJIZXgsXG4gICAgYmVsdFQ6IDAuMzEsXG4gICAgaGl0TWluVDogMC4yMyxcbiAgICBoaXRNYXhUOiAwLjQwLFxuICAgIHRhbmtDb3N0OiAxNCxcbiAgICB0YW5rUmVjaGFyZ2VQZXJTZWM6IDE4LFxuICAgIHJvbGVUaXA6ICdMb3dlcnMgU3RvbWFjaCBwSCB0byB+MicsXG4gIH0sXG4gIHBlcHNpbjoge1xuICAgIGlkOiAncGVwc2luJyxcbiAgICBsYWJlbDogJ1BFUFNJTicsXG4gICAgc2hvcnRMYWJlbDogJ1BFUFNJTicsXG4gICAgaG90a2V5OiAnMicsXG4gICAgaG90a2V5QWx0OiAnVycsXG4gICAgY29sb3I6IFBBTEVUVEUucGVwc2luQ29yYWwsXG4gICAgaGV4Q29sb3I6IFBBTEVUVEUucGVwc2luQ29yYWxIZXgsXG4gICAgYmVsdFQ6IDAuMzQsXG4gICAgaGl0TWluVDogMC4yNCxcbiAgICBoaXRNYXhUOiAwLjQxLFxuICAgIHRhbmtDb3N0OiAxOCxcbiAgICB0YW5rUmVjaGFyZ2VQZXJTZWM6IDE2LFxuICAgIHJvbGVUaXA6ICdEaWdlc3RzIFByb3RlaW4gYXQgcEggfjInLFxuICB9LFxuICBsaXZlcjoge1xuICAgIGlkOiAnbGl2ZXInLFxuICAgIGxhYmVsOiAnQklMRScsXG4gICAgc2hvcnRMYWJlbDogJ0JJTEUnLFxuICAgIGhvdGtleTogJzMnLFxuICAgIGhvdGtleUFsdDogJ0UnLFxuICAgIGNvbG9yOiBQQUxFVFRFLmxpdmVyR3JlZW4sXG4gICAgaGV4Q29sb3I6IFBBTEVUVEUubGl2ZXJHcmVlbkhleCxcbiAgICBiZWx0VDogMC41MCxcbiAgICBoaXRNaW5UOiAwLjQyLFxuICAgIGhpdE1heFQ6IDAuNTgsXG4gICAgdGFua0Nvc3Q6IDE4LFxuICAgIHRhbmtSZWNoYXJnZVBlclNlYzogMTYsXG4gICAgcm9sZVRpcDogJ0VtdWxzaWZpZXMgRmF0IEdsb2J1bGVzJyxcbiAgfSxcbiAgcGFuY3JlYXM6IHtcbiAgICBpZDogJ3BhbmNyZWFzJyxcbiAgICBsYWJlbDogJ1BBTkNSRUFTJyxcbiAgICBzaG9ydExhYmVsOiAnUEFOQ1JFQVMnLFxuICAgIGhvdGtleTogJzQnLFxuICAgIGhvdGtleUFsdDogJ1InLFxuICAgIGNvbG9yOiBQQUxFVFRFLnBhbmNyZWFzUHVycGxlLFxuICAgIGhleENvbG9yOiBQQUxFVFRFLnBhbmNyZWFzUHVycGxlSGV4LFxuICAgIGJlbHRUOiAwLjY2LFxuICAgIGhpdE1pblQ6IDAuNTksXG4gICAgaGl0TWF4VDogMC43NCxcbiAgICB0YW5rQ29zdDogMTgsXG4gICAgdGFua1JlY2hhcmdlUGVyU2VjOiAxNixcbiAgICByb2xlVGlwOiAnRmluaXNoZXMgRmF0cyAmIFByb3RlaW5zJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTVEFUSU9OX09SREVSOiBTdGF0aW9uSWRbXSA9IFsnbW91dGgnLCAnaGNsJywgJ3BlcHNpbicsICdsaXZlcicsICdwYW5jcmVhcyddO1xuXG5leHBvcnQgY29uc3QgV0FWRVM6IFdhdmVDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnV0FWRSAxOiBNT1JOSU5HIFNOQUNLJyxcbiAgICBzdWJ0aXRsZTogJ1N0YXJjaCAoQW15bGFzZSkgJiBQcm90ZWluIChIQ2wgcEh+MiArIFBlcHNpbiArIFBhbmNyZWFzKScsXG4gICAgYmVsdFNwZWVkOiAwLjA4MixcbiAgICBwaERyaWZ0UmF0ZTogMC4xNCxcbiAgICBpdGVtczogW1xuICAgICAgeyBudXRyaWVudDogJ3N0YXJjaCcsIGRlbGF5OiAwLjcgfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdzdGFyY2gnLCBkZWxheTogMi45IH0sXG4gICAgICB7IG51dHJpZW50OiAncHJvdGVpbicsIGRlbGF5OiAzLjEgfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdzdGFyY2gnLCBkZWxheTogMi44IH0sXG4gICAgICB7IG51dHJpZW50OiAncHJvdGVpbicsIGRlbGF5OiAyLjggfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdzdGFyY2gnLCBkZWxheTogMi41IH0sXG4gICAgICB7IG51dHJpZW50OiAncHJvdGVpbicsIGRlbGF5OiAyLjcgfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdzdGFyY2gnLCBkZWxheTogMi40IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnV0FWRSAyOiBCQUxBTkNFRCBMVU5DSCcsXG4gICAgc3VidGl0bGU6ICdGYXRzIGFycml2ZSEgRW11bHNpZnkgd2l0aCBMaXZlciBCaWxlIGJlZm9yZSBQYW5jcmVhdGljIExpcGFzZScsXG4gICAgYmVsdFNwZWVkOiAwLjA5NCxcbiAgICBwaERyaWZ0UmF0ZTogMC4xOSxcbiAgICBpdGVtczogW1xuICAgICAgeyBudXRyaWVudDogJ2ZhdCcsIGRlbGF5OiAxLjIgfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdzdGFyY2gnLCBkZWxheTogMi42IH0sXG4gICAgICB7IG51dHJpZW50OiAnZmF0JywgZGVsYXk6IDIuNSB9LFxuICAgICAgeyBudXRyaWVudDogJ3Byb3RlaW4nLCBkZWxheTogMi42IH0sXG4gICAgICB7IG51dHJpZW50OiAnZmF0JywgZGVsYXk6IDIuNCB9LFxuICAgICAgeyBudXRyaWVudDogJ3N0YXJjaCcsIGRlbGF5OiAyLjMgfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdwcm90ZWluJywgZGVsYXk6IDIuNCB9LFxuICAgICAgeyBudXRyaWVudDogJ2ZhdCcsIGRlbGF5OiAyLjMgfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdzdGFyY2gnLCBkZWxheTogMi4yIH0sXG4gICAgICB7IG51dHJpZW50OiAncHJvdGVpbicsIGRlbGF5OiAyLjIgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdXQVZFIDM6IEZFQVNUIFJVU0gnLFxuICAgIHN1YnRpdGxlOiAnRnVsbCBtZWFsIG1lZGxleSEgQ2hhaW4gY29tYm9zIGZvciBFbnp5bWUgU3VyZ2UgJiBCb251cyBWaWxsaScsXG4gICAgYmVsdFNwZWVkOiAwLjEwNixcbiAgICBwaERyaWZ0UmF0ZTogMC4yNCxcbiAgICBpdGVtczogW1xuICAgICAgeyBudXRyaWVudDogJ3N0YXJjaCcsIGRlbGF5OiAxLjAgfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdwcm90ZWluJywgZGVsYXk6IDIuMSB9LFxuICAgICAgeyBudXRyaWVudDogJ2ZhdCcsIGRlbGF5OiAyLjEgfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdzdGFyY2gnLCBkZWxheTogMS45IH0sXG4gICAgICB7IG51dHJpZW50OiAnZmF0JywgZGVsYXk6IDIuMCB9LFxuICAgICAgeyBudXRyaWVudDogJ3Byb3RlaW4nLCBkZWxheTogMS45IH0sXG4gICAgICB7IG51dHJpZW50OiAnZmF0JywgZGVsYXk6IDEuOSB9LFxuICAgICAgeyBudXRyaWVudDogJ3N0YXJjaCcsIGRlbGF5OiAxLjggfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdwcm90ZWluJywgZGVsYXk6IDEuOSB9LFxuICAgICAgeyBudXRyaWVudDogJ2ZhdCcsIGRlbGF5OiAxLjggfSxcbiAgICAgIHsgbnV0cmllbnQ6ICdzdGFyY2gnLCBkZWxheTogMS44IH0sXG4gICAgICB7IG51dHJpZW50OiAncHJvdGVpbicsIGRlbGF5OiAxLjggfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEJJT0xPR1lfRkFDVFM6IHN0cmluZ1tdID0gW1xuICAnU2FsaXZhcnkgYW15bGFzZSBiZWdpbnMgYnJlYWtpbmcgc3RhcmNoIGludG8gc3VnYXJzIHJpZ2h0IGluIHlvdXIgbW91dGghJyxcbiAgJ1N0b21hY2ggSENsIGtlZXBzIHBIIG5lYXIgMi4wIHNvIHBlcHNpbiBjYW4gdW5mb2xkIGFuZCBzcGxpdCBwcm90ZWlucy4nLFxuICAnTGl2ZXIgYmlsZSBlbXVsc2lmaWVzIGxhcmdlIGZhdCBnbG9idWxlcyBpbnRvIHRpbnkgZHJvcGxldHMgc28gbGlwYXNlIGNhbiBkaWdlc3QgdGhlbS4nLFxuICAnRm9sZGVkIHZlbHZldCB2aWxsaSBtdWx0aXBseSBzbWFsbCBpbnRlc3RpbmUgc3VyZmFjZSBhcmVhIHRvIGFic29yYiBudXRyaWVudHMgaW50byBibG9vZC4nLFxuICAnVGhlIGNvbG9uIHJlY2xhaW1zIHdhdGVyIGZyb20gZGlnZXN0ZWQgcmVtYWlucyB0byBrZWVwIHlvdXIgYm9keSBoeWRyYXRlZC4nLFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFBBTEVUVEUgfSBmcm9tICcuLi9jb25maWcnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcihQQUxFVFRFLmJnRGFyayk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIgKyAyNCwgMjgwLCAxOCwgMHg0NTIwMzUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmM4NDUpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyIC0gMTM0LCBoZWlnaHQgLyAyICsgMjQsIDQsIDEyLCAweDM4YmRmOClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkLnRleHQod2lkdGggLyAyLCBoZWlnaHQgLyAyIC0gMTQsICdMT0FESU5HIEVOWllNRSBFWFBSRVNTLi4uJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZTgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIDI2OCAqIHZhbCk7XG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLm9uY2UoJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgYmFyQmcuZGVzdHJveSgpO1xuICAgICAgYmFyRmlsbC5kZXN0cm95KCk7XG4gICAgICBsYWJlbC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kcyAmIGJlbHRcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2xhYicsICdhc3NldHMvYmFja2dyb3VuZHMvZGlnZXN0aXZlX2xhYl9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JlbHRfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvY29udmV5b3JfYmVsdF9zaW5nbGUucG5nJyk7XG5cbiAgICAvLyBGb29kIHN0YXRlIHNoZWV0c1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZm9vZF9zdGFyY2gnLCAnYXNzZXRzL3Nwcml0ZXMvZm9vZF9zdGFyY2hfc3RhdGVzXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZm9vZF9wcm90ZWluJywgJ2Fzc2V0cy9zcHJpdGVzL2Zvb2RfcHJvdGVpbl9zdGF0ZXNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdmb29kX2ZhdCcsICdhc3NldHMvc3ByaXRlcy9mb29kX2ZhdF9zdGF0ZXNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG5cbiAgICAvLyBPcmdhbiBzdGF0aW9uc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhdGlvbl9tb3V0aCcsICdhc3NldHMvc3ByaXRlcy9zdGF0aW9uX21vdXRoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhdGlvbl9zdG9tYWNoJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXRpb25fc3RvbWFjaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXRpb25fbGl2ZXInLCAnYXNzZXRzL3Nwcml0ZXMvc3RhdGlvbl9saXZlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXRpb25fcGFuY3JlYXMnLCAnYXNzZXRzL3Nwcml0ZXMvc3RhdGlvbl9wYW5jcmVhcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpbGxpX3N0YXRpYycsICdhc3NldHMvc3ByaXRlcy92aWxsaV9jbHVzdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29sb25fcmVjbGFpbWVyJywgJ2Fzc2V0cy9zcHJpdGVzL2NvbG9uX3JlY2xhaW1lci5wbmcnKTtcblxuICAgIC8vIFdhdmluZyB2ZWx2ZXQgdmlsbGkgc3ByaXRlc2hlZXQgKDh4NCwgMjUgZnJhbWVzLCA1MTJ4NTEyIGVhY2gpXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCd2aWxsaV93YXZlJywgJ2Fzc2V0cy9zcHJpdGVzL3ZpbGxpX3dhdmVfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG5cbiAgICAvLyBLaWNrIG9mZiBXZWJBdWRpbyB0cmFjayBsb2FkaW5nIGluIHBhcmFsbGVsXG4gICAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3ZpbGxpX3N3YXknKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICd2aWxsaV9zd2F5JyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCd2aWxsaV93YXZlJywgeyBzdGFydDogMCwgZW5kOiAyMCB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHN0YXJ0TmV4dCA9ICgpOiB2b2lkID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oc3RhcnROZXh0KS5jYXRjaChzdGFydE5leHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFydE5leHQoKTtcbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NwcmF5J1xuICB8ICdoY2wnXG4gIHwgJ2hpdCdcbiAgfCAnZW11bHNpZnknXG4gIHwgJ2Fic29yYidcbiAgfCAnd2F0ZXInXG4gIHwgJ2NvbWJvJ1xuICB8ICdtaXNtYXRjaCdcbiAgfCAnY2xpY2snO1xuXG5jbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2VuenltZV9leHByZXNzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fZW56eW1lX2V4cHJlc3MubXAzJyxcbiAgICAgIHNwcmF5OiAnYXNzZXRzL2F1ZGlvL3NmeF9zcHJheS53YXYnLFxuICAgICAgaGNsOiAnYXNzZXRzL2F1ZGlvL3NmeF9oY2wud2F2JyxcbiAgICAgIGhpdDogJ2Fzc2V0cy9hdWRpby9zZnhfaGl0LndhdicsXG4gICAgICBlbXVsc2lmeTogJ2Fzc2V0cy9hdWRpby9zZnhfZW11bHNpZnkud2F2JyxcbiAgICAgIGFic29yYjogJ2Fzc2V0cy9hdWRpby9zZnhfYWJzb3JiLndhdicsXG4gICAgICB3YXRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F0ZXIud2F2JyxcbiAgICAgIGNvbWJvOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb21iby53YXYnLFxuICAgICAgbWlzbWF0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X21pc21hdGNoLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHJhdGUgPSAxLjAsIGppdHRlciA9IDAuMDQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlciB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBCRUxUX1pPTkVTLFxuICBCSU9MT0dZX0ZBQ1RTLFxuICBQQUxFVFRFLFxuICBTVEFUSU9OUyxcbiAgU1RBVElPTl9PUkRFUixcbiAgU1RPTUFDSF9QSCxcbiAgU1VSR0VfQ09ORklHLFxuICBXQVZFUyxcbn0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB0eXBlIHtcbiAgRm9vZFN0YWdlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTnV0cmllbnRUeXBlLFxuICBTdGF0aW9uSWQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEZvb2RFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICBudXRyaWVudDogTnV0cmllbnRUeXBlO1xuICBzdGFnZTogRm9vZFN0YWdlO1xuICB0OiBudW1iZXI7IC8vIDAuLjEgYWxvbmcgY29udmV5b3IgYmVsdFxuICBsYW5lT2Zmc2V0WTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGJ1YmJsZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJ1YmJsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBlbnRlcmVkU3RvbWFjaDogYm9vbGVhbjtcbiAgYWJzb3JiZWQ6IGJvb2xlYW47XG4gIHdhdGVyUmVjbGFpbWVkOiBib29sZWFuO1xuICBjbG9nZ2VkOiBib29sZWFuO1xuICBmbGFzaFRpbWVyOiBudW1iZXI7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xuICBpc0RlbW86IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1BvcHVwIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGFydGljbGVEb3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmVzaWR1ZUdsb2Ige1xuICB0OiBudW1iZXI7XG4gIG9mZnNldFk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEb2NrQnV0dG9uVUkge1xuICBpZDogU3RhdGlvbklkO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHRhbmtGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICB0aXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBrZXlUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBwdWxzZVRpbWVyOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBDb3JlIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSA1O1xuICBwcml2YXRlIHdhdmVJbmRleCA9IDA7XG4gIHByaXZhdGUgd2F2ZUl0ZW1DdXJzb3IgPSAwO1xuICBwcml2YXRlIG5leHRTcGF3blRpbWVyID0gMS4wO1xuICBwcml2YXRlIHdhdmVCYW5uZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgY29tYm8gPSAwO1xuICBwcml2YXRlIGJlc3RDb21ibyA9IDA7XG4gIHByaXZhdGUgc3RvbWFjaFBoID0gU1RPTUFDSF9QSC5zdGFydDtcbiAgcHJpdmF0ZSBjbG9nUGVyY2VudCA9IDA7XG4gIHByaXZhdGUgbnV0cmllbnRzQWJzb3JiZWQgPSAwO1xuICBwcml2YXRlIG51dHJpZW50c1RvdGFsRmluaXNoZWQgPSAwO1xuICBwcml2YXRlIHdhdGVyUmVjbGFpbWVkID0gMDtcbiAgcHJpdmF0ZSBzdXJnZVRpbWVMZWZ0ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVTdGF0aW9uOiBTdGF0aW9uSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgbmV4dEZvb2RJZCA9IDE7XG4gIHByaXZhdGUgZGVtb1NwYXduVGltZXIgPSAwLjY7XG4gIHByaXZhdGUgYWNpZEJ1YmJsZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIC8vIFN0YXRpb24gdGFua3MgJiBjb29sZG93bnNcbiAgcHJpdmF0ZSBzdGF0aW9uVGFuazogUmVjb3JkPFN0YXRpb25JZCwgbnVtYmVyPiA9IHtcbiAgICBtb3V0aDogMTAwLFxuICAgIGhjbDogMTAwLFxuICAgIHBlcHNpbjogMTAwLFxuICAgIGxpdmVyOiAxMDAsXG4gICAgcGFuY3JlYXM6IDEwMCxcbiAgfTtcbiAgcHJpdmF0ZSBzdGF0aW9uUmVjb2lsOiBSZWNvcmQ8U3RhdGlvbklkLCBudW1iZXI+ID0ge1xuICAgIG1vdXRoOiAwLFxuICAgIGhjbDogMCxcbiAgICBwZXBzaW46IDAsXG4gICAgbGl2ZXI6IDAsXG4gICAgcGFuY3JlYXM6IDAsXG4gIH07XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5ICh1cGRhdGVkIGJ5IGxheW91dFNjZW5lKVxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBiZWx0TGVmdCA9IDQwO1xuICBwcml2YXRlIGJlbHRSaWdodCA9IDEyNDA7XG4gIHByaXZhdGUgYmVsdFkgPSAzOTA7XG4gIHByaXZhdGUgYmVsdEggPSAxMTA7XG4gIHByaXZhdGUgaXNDb21wYWN0ID0gZmFsc2U7XG4gIHByaXZhdGUgaXNUb3VjaCA9IGZhbHNlO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmVsdFRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB6b25lT3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByZXNpZHVlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJldGljbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFydGljbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGhHYXVnZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaFZhbHVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBoQWxlcnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzdGF0aW9uU3ByaXRlczogUGFydGlhbDxSZWNvcmQ8U3RhdGlvbklkLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+PiA9IHt9O1xuICBwcml2YXRlIHN0YXRpb25MYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBjb2xvblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb2xvbkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdmlsbGlMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZpbGxpU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZVtdID0gW107XG4gIHByaXZhdGUgYm9udXNWaWxsaVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGVbXSA9IFtdO1xuXG4gIC8vIEVudGl0aWVzICYgVkZYXG4gIHByaXZhdGUgZm9vZHM6IEZvb2RFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHBvcHVwczogRmxvYXRpbmdQb3B1cFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZURvdFtdID0gW107XG4gIHByaXZhdGUgcmVzaWR1ZXM6IFJlc2lkdWVHbG9iW10gPSBbXTtcblxuICAvLyBIVUQgJiBEb2NrXG4gIHByaXZhdGUgaHVkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkV2F2ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRBYnNvcmJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkQ29tYm9UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkQ2xvZ1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkb2NrQnV0dG9uczogUGFydGlhbDxSZWNvcmQ8U3RhdGlvbklkLCBEb2NrQnV0dG9uVUk+PiA9IHt9O1xuXG4gIC8vIEJhbm5lcnMgJiBPdmVybGF5c1xuICBwcml2YXRlIHdhdmVCYW5uZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHdhdmVCYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXZlQmFubmVyVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3YXZlQmFubmVyU3ViITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN1bW1hcnlPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBSZXNpemUgbGlzdGVuZXIgcmVmZXJlbmNlIGZvciBjbGVhbiB0ZWFyZG93blxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSA1O1xuICAgIHRoaXMud2F2ZUluZGV4ID0gMDtcbiAgICB0aGlzLndhdmVJdGVtQ3Vyc29yID0gMDtcbiAgICB0aGlzLm5leHRTcGF3blRpbWVyID0gMS4wO1xuICAgIHRoaXMud2F2ZUJhbm5lclRpbWVyID0gMDtcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLmJlc3RDb21ibyA9IDA7XG4gICAgdGhpcy5zdG9tYWNoUGggPSBTVE9NQUNIX1BILnN0YXJ0O1xuICAgIHRoaXMuY2xvZ1BlcmNlbnQgPSAwO1xuICAgIHRoaXMubnV0cmllbnRzQWJzb3JiZWQgPSAwO1xuICAgIHRoaXMubnV0cmllbnRzVG90YWxGaW5pc2hlZCA9IDA7XG4gICAgdGhpcy53YXRlclJlY2xhaW1lZCA9IDA7XG4gICAgdGhpcy5zdXJnZVRpbWVMZWZ0ID0gMDtcbiAgICB0aGlzLmFjdGl2ZVN0YXRpb24gPSBudWxsO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkVGltZSA9IDA7XG4gICAgdGhpcy5mb29kcyA9IFtdO1xuICAgIHRoaXMucG9wdXBzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnJlc2lkdWVzID0gW107XG4gICAgdGhpcy52aWxsaVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmJvbnVzVmlsbGlTcHJpdGVzID0gW107XG4gICAgdGhpcy5zdGF0aW9uU3ByaXRlcyA9IHt9O1xuICAgIHRoaXMuc3RhdGlvbkxhYmVscyA9IFtdO1xuICAgIHRoaXMuZG9ja0J1dHRvbnMgPSB7fTtcbiAgICB0aGlzLmlzVG91Y2ggPSB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgZm9yIChjb25zdCBpZCBvZiBTVEFUSU9OX09SREVSKSB7XG4gICAgICB0aGlzLnN0YXRpb25UYW5rW2lkXSA9IDEwMDtcbiAgICAgIHRoaXMuc3RhdGlvblJlY29pbFtpZF0gPSAwO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKFBBTEVUVEUuYmdEYXJrKTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgaWxsdXN0cmF0aW9uXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JnX2xhYicpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gQ29udmV5b3IgYmVsdCBUaWxlU3ByaXRlIChzZWFtbGVzcyBob3Jpem9udGFsIGxvb3ApXG4gICAgdGhpcy5iZWx0VGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMTAyNCwgMTI4LCAnYmVsdF90aWxlJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyAzLiBab25lIGhpZ2hsaWdodHMsIHJlc2lkdWUgZ2xvYnMsIGxvY2stb24gcmV0aWNsZXNcbiAgICB0aGlzLnpvbmVPdmVybGF5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnJlc2lkdWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gNC4gVmlsbGkgY2x1c3RlcnMgKHRvcCBhbmQgYm90dG9tIG9mIFNtYWxsIEludGVzdGluZSlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3ZpbGxpX3dhdmUnLCAwKS5zZXREZXB0aChpIDwgMiA/IDQgOiAxOCk7XG4gICAgICBzcC5wbGF5KCd2aWxsaV9zd2F5Jyk7XG4gICAgICBzcC5hbmltcy5zZXRQcm9ncmVzcygoaSAqIDAuMjcpICUgMSk7XG4gICAgICBpZiAoaSA8IDIpIHNwLnNldEZsaXBZKHRydWUpOyAvLyB0b3AgdmlsbGkgaGFuZyBkb3dud2FyZCBpbnRvIGx1bWVuXG4gICAgICB0aGlzLnZpbGxpU3ByaXRlcy5wdXNoKHNwKTtcbiAgICB9XG4gICAgLy8gRXh0cmEgYm9udXMgdmlsbGkgZmluZ2VycyAoc3Byb3V0IGR1cmluZyBFbnp5bWUgU3VyZ2UhKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAndmlsbGlfd2F2ZScsIDApLnNldERlcHRoKGkgPCAyID8gNCA6IDE5KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHNwLnBsYXkoJ3ZpbGxpX3N3YXknKTtcbiAgICAgIHNwLmFuaW1zLnNldFByb2dyZXNzKCgoaSArIDAuNSkgKiAwLjI1KSAlIDEpO1xuICAgICAgaWYgKGkgPCAyKSBzcC5zZXRGbGlwWSh0cnVlKTtcbiAgICAgIHNwLnNldFRpbnQoMHhmZmQxNjYpO1xuICAgICAgdGhpcy5ib251c1ZpbGxpU3ByaXRlcy5wdXNoKHNwKTtcbiAgICB9XG5cbiAgICAvLyA1LiBPcmdhbiBzdGF0aW9uIHByb3BzIChpbnRlcmFjdGl2ZSEpXG4gICAgdGhpcy5jcmVhdGVTdGF0aW9uUHJvcHMoKTtcblxuICAgIC8vIDYuIFJldGljbGVzICYgc3ByYXkgcGFydGljbGVzXG4gICAgdGhpcy5yZXRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMik7XG4gICAgdGhpcy5wYXJ0aWNsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuXG4gICAgLy8gNy4gU3RvbWFjaCBwSCBnYXVnZVxuICAgIHRoaXMucGhHYXVnZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMucGhWYWx1ZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdwSCAyLjInLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZTgnLFxuICAgICAgc3Ryb2tlOiAnIzNiMWQyZScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMjEpO1xuICAgIHRoaXMucGhBbGVydFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQVU1QIEhDbCEnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgc3Ryb2tlOiAnIzNiMWQyZScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMjEpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gOC4gVG9wIEhVRCBCYXIgJiBCb3R0b20gQ29udHJvbCBEb2NrXG4gICAgdGhpcy5jcmVhdGVIdWQoKTtcbiAgICB0aGlzLmNyZWF0ZUNvbnRyb2xEb2NrKCk7XG4gICAgdGhpcy5jcmVhdGVXYXZlQmFubmVyKCk7XG4gICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmNyZWF0ZVN1bW1hcnlPdmVybGF5KCk7XG5cbiAgICAvLyA5LiBJbnB1dCBiaW5kaW5ncyAoa2V5Ym9hcmQgKyBmaXJzdC1nZXN0dXJlIGF1ZGlvIHVubG9jaylcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcblxuICAgIC8vIDEwLiBJbml0aWFsIHJlc3BvbnNpdmUgbGF5b3V0ICsgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICB0aGlzLmNsZWFyQWxsRm9vZHMoKTtcbiAgICB9KTtcblxuICAgIC8vIFNwYXduIDIgZGVtbyBmb29kcyByaWdodCBhd2F5IHNvIHRoZSBsaXZlIHRpdGxlIHdvcmxkIGxvb2tzIGFsaXZlXG4gICAgdGhpcy5zcGF3bkZvb2QoJ3N0YXJjaCcsIHRydWUsIDAuMTYpO1xuICAgIHRoaXMuc3Bhd25Gb29kKCdwcm90ZWluJywgdHJ1ZSwgMC41Mik7XG5cbiAgICAvLyBSZWdpc3RlciBnbG9iYWwgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICAgIHRoaXMucmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVN0YXRpb25Qcm9wcygpOiB2b2lkIHtcbiAgICBjb25zdCBjb25maWdzOiBBcnJheTx7IGlkOiBTdGF0aW9uSWQ7IHRleDogc3RyaW5nOyBsYWJlbDogc3RyaW5nIH0+ID0gW1xuICAgICAgeyBpZDogJ21vdXRoJywgdGV4OiAnc3RhdGlvbl9tb3V0aCcsIGxhYmVsOiAnTU9VVEgnIH0sXG4gICAgICB7IGlkOiAncGVwc2luJywgdGV4OiAnc3RhdGlvbl9zdG9tYWNoJywgbGFiZWw6ICdTVE9NQUNIJyB9LFxuICAgICAgeyBpZDogJ2xpdmVyJywgdGV4OiAnc3RhdGlvbl9saXZlcicsIGxhYmVsOiAnTElWRVIgLyBCSUxFJyB9LFxuICAgICAgeyBpZDogJ3BhbmNyZWFzJywgdGV4OiAnc3RhdGlvbl9wYW5jcmVhcycsIGxhYmVsOiAnUEFOQ1JFQVMnIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgY2ZnIG9mIGNvbmZpZ3MpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGNmZy50ZXgpLnNldERlcHRoKDEyKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBpbWcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBpZiAoY2ZnLmlkID09PSAncGVwc2luJyAmJiB0aGlzLnN0b21hY2hQaCA+IFNUT01BQ0hfUEgub3B0aW1hbE1heCkge1xuICAgICAgICAgIC8vIENsaWNraW5nIHN0b21hY2ggd2hlbiBhbGthbGluZSBwdW1wcyBIQ2whXG4gICAgICAgICAgdGhpcy50cmlnZ2VyU3RhdGlvbignaGNsJyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyU3RhdGlvbihjZmcuaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3RhdGlvblNwcml0ZXNbY2ZnLmlkXSA9IGltZztcblxuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBjZmcubGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZlOCcsXG4gICAgICAgIHN0cm9rZTogJyMzYjFkMmUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxNCk7XG4gICAgICB0aGlzLnN0YXRpb25MYWJlbHMucHVzaCh0eHQpO1xuICAgIH1cblxuICAgIHRoaXMuY29sb25TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY29sb25fcmVjbGFpbWVyJykuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuY29sb25MYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0NPTE9OIEgyTycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnI2JhZTZmZCcsXG4gICAgICBzdHJva2U6ICcjM2IxZDJlJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxNCk7XG5cbiAgICB0aGlzLnZpbGxpTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdWSUxMSSBBQlNPUkInLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNmYmNmZTgnLFxuICAgICAgc3Ryb2tlOiAnIzNiMWQyZScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDApO1xuICAgIGNvbnN0IGJhc2VTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmU4JyxcbiAgICAgIHN0cm9rZTogJyMzYjFkMmUnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH07XG5cbiAgICB0aGlzLmh1ZFdhdmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnV0FWRSAxLzMnLCB7IC4uLmJhc2VTdHlsZSwgY29sb3I6ICcjZmRlNjhhJyB9KS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCg0MSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQ09SRSAwJywgeyAuLi5iYXNlU3R5bGUsIGNvbG9yOiAnI2ZmZmZmZicgfSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoNDEpO1xuICAgIHRoaXMuaHVkQWJzb3JiVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ05VVFJJRU5UUyAwJScsIHsgLi4uYmFzZVN0eWxlLCBjb2xvcjogJyM4NmVmYWMnIH0pLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDQxKTtcbiAgICB0aGlzLmh1ZENvbWJvVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0NPTUJPIHgwJywgeyAuLi5iYXNlU3R5bGUsIGNvbG9yOiAnIzdkZDNmYycgfSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoNDEpO1xuICAgIHRoaXMuaHVkQ2xvZ1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdDTE9HIDAlJywgeyAuLi5iYXNlU3R5bGUsIGNvbG9yOiAnI2ZjYTVhNScgfSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoNDEpO1xuXG4gICAgLy8gTXV0ZSB0b2dnbGUgYnV0dG9uXG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQyKTtcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgc291bmQuaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZjZlOCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLmFkZChbdGhpcy5tdXRlQnRuQmcsIHRoaXMubXV0ZUJ0blRleHRdKTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMjgsIC0yMiwgNTYsIDQ0KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgICAgdGhpcy5kcmF3TXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHNvdW5kLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZShtdXRlZCA/IDB4NmIyYzNlIDogMHg0NTIwMzUsIDAuOTUpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtMjgsIC0yMCwgNTYsIDQwLCAxMCk7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDMsIG11dGVkID8gMHhmODcxNzEgOiBQQUxFVFRFLmdvbGQsIDEpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yOCwgLTIwLCA1NiwgNDAsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29udHJvbERvY2soKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpZCBvZiBTVEFUSU9OX09SREVSKSB7XG4gICAgICBjb25zdCBtZXRhID0gU1RBVElPTlNbaWRdO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQyKTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHRhbmtGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgOCwgbWV0YS5jb2xvcikuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBjb25zdCB0aXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIG1ldGEubGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZlOCcsXG4gICAgICAgIHN0cm9rZTogJyMzYjFkMmUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGtleVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGBbJHttZXRhLmhvdGtleX0vJHttZXRhLmhvdGtleUFsdH1dYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBtZXRhLnJvbGVUaXAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjVkMGZlJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgdGFua0ZpbGwsIHRpdGxlVGV4dCwga2V5VGV4dCwgc3ViVGV4dF0pO1xuXG4gICAgICBjb25zdCBidG46IERvY2tCdXR0b25VSSA9IHtcbiAgICAgICAgaWQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmcsXG4gICAgICAgIHRhbmtGaWxsLFxuICAgICAgICB0aXRsZVRleHQsXG4gICAgICAgIGtleVRleHQsXG4gICAgICAgIHN1YlRleHQsXG4gICAgICAgIHdpZHRoOiAxNTAsXG4gICAgICAgIGhlaWdodDogNjgsXG4gICAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgICB9O1xuICAgICAgdGhpcy5kb2NrQnV0dG9uc1tpZF0gPSBidG47XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RG9ja0J1dHRvbihidG46IERvY2tCdXR0b25VSSwgaGlnaGxpZ2h0ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBtZXRhID0gU1RBVElPTlNbYnRuLmlkXTtcbiAgICBjb25zdCB3ID0gYnRuLndpZHRoO1xuICAgIGNvbnN0IGggPSBidG4uaGVpZ2h0O1xuICAgIGNvbnN0IHRhbmtSYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc3RhdGlvblRhbmtbYnRuLmlkXSAvIDEwMCwgMCwgMSk7XG5cbiAgICBidG4uYmcuY2xlYXIoKTtcbiAgICAvLyBEcm9wIHNoYWRvd1xuICAgIGJ0bi5iZy5maWxsU3R5bGUoUEFMRVRURS5pbmtQbHVtLCAwLjg1KTtcbiAgICBidG4uYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgNCwgdywgaCwgMTQpO1xuICAgIC8vIE1haW4gcGlsbCBib2R5XG4gICAgYnRuLmJnLmZpbGxTdHlsZShoaWdobGlnaHQgPyBtZXRhLmNvbG9yIDogMHg0YjIyMzksIDAuOTYpO1xuICAgIGJ0bi5iZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcbiAgICAvLyBBY2NlbnQgaGVhZGVyIHN0cmlwXG4gICAgYnRuLmJnLmZpbGxTdHlsZShtZXRhLmNvbG9yLCBoaWdobGlnaHQgPyAwLjM1IDogMC4yNSk7XG4gICAgYnRuLmJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyA0LCAtaCAvIDIgKyA0LCB3IC0gOCwgaCAqIDAuNDUsIDEwKTtcbiAgICAvLyBPdXRsaW5lXG4gICAgYnRuLmJnLmxpbmVTdHlsZSgzLCBoaWdobGlnaHQgPyAweGZmZmZmZiA6IG1ldGEuY29sb3IsIDEpO1xuICAgIGJ0bi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuICAgIC8vIFRhbmsgYmFyIHRyb3VnaFxuICAgIGNvbnN0IGJhclcgPSB3IC0gMjA7XG4gICAgY29uc3QgYmFyWSA9IGggLyAyIC0gMTE7XG4gICAgYnRuLmJnLmZpbGxTdHlsZSgweDI2MTAxZCwgMC45KTtcbiAgICBidG4uYmcuZmlsbFJvdW5kZWRSZWN0KC1iYXJXIC8gMiwgYmFyWSAtIDQsIGJhclcsIDgsIDQpO1xuXG4gICAgYnRuLnRhbmtGaWxsLnNldFBvc2l0aW9uKC1iYXJXIC8gMiwgYmFyWSk7XG4gICAgYnRuLnRhbmtGaWxsLnNldFNpemUoTWF0aC5tYXgoMiwgYmFyVyAqIHRhbmtSYXRpbyksIDcpO1xuICAgIGJ0bi50YW5rRmlsbC5zZXRGaWxsU3R5bGUodGFua1JhdGlvIDwgMC4yID8gUEFMRVRURS53YXJuUmVkIDogbWV0YS5jb2xvcik7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVdhdmVCYW5uZXIoKTogdm9pZCB7XG4gICAgdGhpcy53YXZlQmFubmVyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDU1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLndhdmVCYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53YXZlQmFubmVyVGl0bGUgPSB0aGlzLmFkZC50ZXh0KDAsIC0xMCwgJ1dBVkUgMTogTU9STklORyBTTkFDSycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICBzdHJva2U6ICcjM2IxZDJlJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLndhdmVCYW5uZXJTdWIgPSB0aGlzLmFkZC50ZXh0KDAsIDE4LCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZTgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMud2F2ZUJhbm5lckNvbnRhaW5lci5hZGQoW3RoaXMud2F2ZUJhbm5lckJnLCB0aGlzLndhdmVCYW5uZXJUaXRsZSwgdGhpcy53YXZlQmFubmVyU3ViXSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dXYXZlQmFubmVyKHRpdGxlOiBzdHJpbmcsIHN1YnRpdGxlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLndhdmVCYW5uZXJUaXRsZS5zZXRUZXh0KHRpdGxlKTtcbiAgICB0aGlzLndhdmVCYW5uZXJTdWIuc2V0VGV4dChzdWJ0aXRsZSk7XG4gICAgY29uc3QgYncgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gNDAsIE1hdGgubWF4KDQwMCwgdGhpcy53YXZlQmFubmVyU3ViLndpZHRoICsgNTYpKTtcbiAgICB0aGlzLndhdmVCYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMud2F2ZUJhbm5lckJnLmZpbGxTdHlsZSgweDNiMWQyZSwgMC45NCk7XG4gICAgdGhpcy53YXZlQmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC0zNiwgYncsIDcyLCAxNik7XG4gICAgdGhpcy53YXZlQmFubmVyQmcubGluZVN0eWxlKDMsIFBBTEVUVEUuZ29sZCwgMSk7XG4gICAgdGhpcy53YXZlQmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLTM2LCBidywgNzIsIDE2KTtcbiAgICBjb25zdCBiYW5uZXJZID0gdGhpcy5pc0NvbXBhY3QgPyA3NiA6IDk4O1xuICAgIHRoaXMud2F2ZUJhbm5lckNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgYmFubmVyWSk7XG4gICAgdGhpcy53YXZlQmFubmVyQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy53YXZlQmFubmVyVGltZXIgPSAyLjQ7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg3MCk7XG4gICAgdGhpcy5yZWJ1aWxkVGl0bGVPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA3MjA7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSB2aWduZXR0ZSBzY3JpbSBzbyBsaXZlIGNvbnZleW9yIHNoaW5lcyBiZWhpbmRcbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MjQxMDFjLCAwLjU2KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoc2NyaW0pO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMzIsIGNvbXBhY3QgPyA2NDAgOiA3NDApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDI0LCBjb21wYWN0ID8gMzMwIDogNDUwKTtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweDNiMWQyZSwgMC45NSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDI0KTtcbiAgICBjYXJkLmxpbmVTdHlsZSg1LCBQQUxFVFRFLmdvbGQsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDI0KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoY2FyZCk7XG5cbiAgICAvLyBUaXRsZVxuICAgIGNvbnN0IHRpdGxlVHh0ID0gdGhpcy5hZGQudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyAoY29tcGFjdCA/IDQyIDogNTgpLCAnRU5aWU1FIEVYUFJFU1MnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzM4cHgnIDogJzU0cHgnLFxuICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIHN0cm9rZTogJyMyNDEwMWMnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA4LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZCh0aXRsZVR4dCk7XG5cbiAgICBjb25zdCBzdWJUeHQgPSB0aGlzLmFkZC50ZXh0KGN4LCB0aXRsZVR4dC55ICsgKGNvbXBhY3QgPyAzMCA6IDQyKSwgJ0RpZ2VzdGl2ZSBTeXN0ZW0gQXNzZW1ibHkgTGluZScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcyMHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKHN1YlR4dCk7XG5cbiAgICAvLyA0LXN0ZXAgYmlvbG9neSBsZWdlbmQgYm94ZXNcbiAgICBjb25zdCBzdGVwcyA9IFtcbiAgICAgIHsgY29sb3I6IFBBTEVUVEUubW91dGhCbHVlLCB0aXRsZTogJzEuIE1PVVRIJywgYm9keTogJ0FteWxhc2UgYnJlYWtzIFN0YXJjaCcgfSxcbiAgICAgIHsgY29sb3I6IFBBTEVUVEUuaGNsQW1iZXIsIHRpdGxlOiAnMi4gU1RPTUFDSCcsIGJvZHk6ICdIQ2wgKHBIfjIpICsgUGVwc2luIC0+IFByb3RlaW4nIH0sXG4gICAgICB7IGNvbG9yOiBQQUxFVFRFLmxpdmVyR3JlZW4sIHRpdGxlOiAnMy4gTElWRVInLCBib2R5OiAnQmlsZSBlbXVsc2lmaWVzIEZhdCBnbG9idWxlcycgfSxcbiAgICAgIHsgY29sb3I6IFBBTEVUVEUucGFuY3JlYXNQdXJwbGUsIHRpdGxlOiAnNC4gUEFOQ1JFQVMnLCBib2R5OiAnRmluaXNoZXMgRmF0cyAmIFByb3RlaW5zIGZvciBWaWxsaScgfSxcbiAgICBdO1xuXG4gICAgY29uc3Qgc3RlcEdhcCA9IDEwO1xuICAgIGNvbnN0IGJveFcgPSAoY2FyZFcgLSA0NCAtIHN0ZXBHYXAgKiAzKSAvIDQ7XG4gICAgY29uc3QgYm94SCA9IGNvbXBhY3QgPyA3NCA6IDk2O1xuICAgIGNvbnN0IHN0YXJ0WCA9IGN4IC0gY2FyZFcgLyAyICsgMjIgKyBib3hXIC8gMjtcbiAgICBjb25zdCByb3dZID0gc3ViVHh0LnkgKyAoY29tcGFjdCA/IDYwIDogODQpO1xuXG4gICAgc3RlcHMuZm9yRWFjaCgoc3QsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnggPSBzdGFydFggKyBpZHggKiAoYm94VyArIHN0ZXBHYXApO1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweDUyMjg0MCwgMC45NSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChieCAtIGJveFcgLyAyLCByb3dZIC0gYm94SCAvIDIsIGJveFcsIGJveEgsIDEyKTtcbiAgICAgIGcubGluZVN0eWxlKDMsIHN0LmNvbG9yLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYnggLSBib3hXIC8gMiwgcm93WSAtIGJveEggLyAyLCBib3hXLCBib3hILCAxMik7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoZyk7XG5cbiAgICAgIGNvbnN0IHQxID0gdGhpcy5hZGQudGV4dChieCwgcm93WSAtIGJveEggKiAwLjIyLCBzdC50aXRsZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHQyID0gdGhpcy5hZGQudGV4dChieCwgcm93WSArIGJveEggKiAwLjE2LCBzdC5ib2R5LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWQwZmUnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBib3hXIC0gMTIgfSxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFt0MSwgdDJdKTtcbiAgICB9KTtcblxuICAgIC8vIENvbnRyb2xzIGhpbnQgKGRldmljZS1hd2FyZSlcbiAgICBjb25zdCBjdHJsQ29weSA9IHRoaXMuaXNUb3VjaFxuICAgICAgPyAnVGFwIG9yZ2FuIHN0YXRpb25zIG9yIGRvY2sgYnV0dG9ucyB0byBzcHJheSBlbnp5bWVzISdcbiAgICAgIDogJ0NsaWNrIGJ1dHRvbnMgb3IgcHJlc3MgMS00IC8gUS1XLUUtUiB0byBzcHJheSwgU1BBQ0UgdG8gcHVtcCBIQ2wgYWNpZCEnO1xuICAgIGNvbnN0IGN0cmxUeHQgPSB0aGlzLmFkZC50ZXh0KGN4LCByb3dZICsgYm94SCAvIDIgKyAoY29tcGFjdCA/IDIyIDogMzQpLCBjdHJsQ29weSwge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjYmFlNmZkJyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDQwIH0sXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKGN0cmxUeHQpO1xuXG4gICAgLy8gQmlnIFN0YXJ0IENUQSBidXR0b25cbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDIxMCA6IDI1MDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDUwIDogNjI7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyA0MiA6IDU2KTtcbiAgICBjb25zdCBidG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGJ0blkpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKG92ZXI6IGJvb2xlYW4pOiB2b2lkID0+IHtcbiAgICAgIGJ0bkJnLmNsZWFyKCk7XG4gICAgICBidG5CZy5maWxsU3R5bGUoMHgxZjBkMTgsIDAuOSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIgKyA1LCBidG5XLCBidG5ILCAxNik7XG4gICAgICBidG5CZy5maWxsU3R5bGUob3ZlciA/IDB4MzRkMzk5IDogMHgxMGI5ODEsIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxNik7XG4gICAgICBidG5CZy5saW5lU3R5bGUoNCwgMHhmZmY2ZTgsIDEpO1xuICAgICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmFsc2UpO1xuICAgIGNvbnN0IGJ0bkxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU1RBUlQgTUVBTCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjRweCcgOiAnMzBweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgc3Ryb2tlOiAnIzE2NGUzZicsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgYnRuQ29udGFpbmVyLmFkZChbYnRuQmcsIGJ0bkxhYmVsXSk7XG4gICAgYnRuQ29udGFpbmVyLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIGJ0bkNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3QnRuKHRydWUpKTtcbiAgICBidG5Db250YWluZXIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3QnRuKGZhbHNlKSk7XG4gICAgYnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydE1lYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoYnRuQ29udGFpbmVyKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTdW1tYXJ5T3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDc1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFN1bW1hcnlPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA3MjA7XG5cbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MjQxMDFjLCAwLjY4KTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmFkZChzY3JpbSk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDYwMCA6IDY4MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gMjQsIGNvbXBhY3QgPyAzMjAgOiA0MjApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4M2IxZDJlLCAwLjk2KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjQpO1xuICAgIGNhcmQubGluZVN0eWxlKDUsIFBBTEVUVEUuZ29sZCwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjQpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuYWRkKGNhcmQpO1xuXG4gICAgY29uc3QgYWJzb3JiUGN0ID0gdGhpcy5nZXRBYnNvcnB0aW9uUGVyY2VudCgpO1xuICAgIGNvbnN0IGdyYWRlID0gYWJzb3JiUGN0ID49IDkwID8gJ1MnIDogYWJzb3JiUGN0ID49IDc1ID8gJ0EnIDogYWJzb3JiUGN0ID49IDU1ID8gJ0InIDogJ0MnO1xuICAgIGNvbnN0IGdyYWRlQ29sb3IgPSBncmFkZSA9PT0gJ1MnID8gJyNmZGUwNDcnIDogZ3JhZGUgPT09ICdBJyA/ICcjNGFkZTgwJyA6IGdyYWRlID09PSAnQicgPyAnIzM4YmRmOCcgOiAnI2ZiOTIzYyc7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZC50ZXh0KGN4LCBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gMzggOiA1MiksICdNRUFMIERJR0VTVEVEIScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzJweCcgOiAnNDRweCcsXG4gICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgc3Ryb2tlOiAnIzI0MTAxYycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5hZGQoaGVhZGVyKTtcblxuICAgIGNvbnN0IGdyYWRlQmFkZ2UgPSB0aGlzLmFkZC50ZXh0KGN4ICsgY2FyZFcgLyAyIC0gNTgsIGN5IC0gY2FyZEggLyAyICsgNTIsIGBHUkFERSAke2dyYWRlfWAsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMjhweCcsXG4gICAgICBjb2xvcjogZ3JhZGVDb2xvcixcbiAgICAgIHN0cm9rZTogJyMyNDEwMWMnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuYWRkKGdyYWRlQmFkZ2UpO1xuXG4gICAgLy8gNCBTdGF0IGNhcmRzXG4gICAgY29uc3Qgc3RhdHMgPSBbXG4gICAgICB7IGxhYmVsOiAnU0NPUkUnLCB2YWx1ZTogYCR7dGhpcy5zY29yZX1gLCBjb2xvcjogUEFMRVRURS5nb2xkIH0sXG4gICAgICB7IGxhYmVsOiAnQUJTT1JCRUQnLCB2YWx1ZTogYCR7YWJzb3JiUGN0fSVgLCBjb2xvcjogUEFMRVRURS5nb29kR3JlZW4gfSxcbiAgICAgIHsgbGFiZWw6ICdIMk8gU0FWRUQnLCB2YWx1ZTogYCR7dGhpcy53YXRlclJlY2xhaW1lZH1gLCBjb2xvcjogUEFMRVRURS5jb2xvbkFxdWEgfSxcbiAgICAgIHsgbGFiZWw6ICdCRVNUIENPTUJPJywgdmFsdWU6IGB4JHt0aGlzLmJlc3RDb21ib31gLCBjb2xvcjogUEFMRVRURS5wYW5jcmVhc1B1cnBsZSB9LFxuICAgIF07XG4gICAgY29uc3QgZ2FwID0gMTI7XG4gICAgY29uc3Qgc3cgPSAoY2FyZFcgLSA0OCAtIGdhcCAqIDMpIC8gNDtcbiAgICBjb25zdCBzaCA9IGNvbXBhY3QgPyA3NCA6IDkyO1xuICAgIGNvbnN0IHN4MCA9IGN4IC0gY2FyZFcgLyAyICsgMjQgKyBzdyAvIDI7XG4gICAgY29uc3Qgc3kgPSBjeSAtIChjb21wYWN0ID8gMTggOiAxNik7XG5cbiAgICBzdGF0cy5mb3JFYWNoKChzdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB4ID0gc3gwICsgaWR4ICogKHN3ICsgZ2FwKTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHg1MjI4NDAsIDAuOTUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIHN3IC8gMiwgc3kgLSBzaCAvIDIsIHN3LCBzaCwgMTIpO1xuICAgICAgZy5saW5lU3R5bGUoMywgc3QuY29sb3IsIDEpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gc3cgLyAyLCBzeSAtIHNoIC8gMiwgc3csIHNoLCAxMik7XG4gICAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmFkZChnKTtcblxuICAgICAgY29uc3QgbCA9IHRoaXMuYWRkLnRleHQoeCwgc3kgLSBzaCAqIDAuMjIsIHN0LmxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWQwZmUnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCB2ID0gdGhpcy5hZGQudGV4dCh4LCBzeSArIHNoICogMC4xNiwgc3QudmFsdWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIycHgnIDogJzI4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmFkZChbbCwgdl0pO1xuICAgIH0pO1xuXG4gICAgLy8gQmlvbG9neSB0YWtlYXdheVxuICAgIGNvbnN0IGZhY3QgPSBCSU9MT0dZX0ZBQ1RTW01hdGguZmxvb3IodGhpcy5zY29yZSAvIDEwMCkgJSBCSU9MT0dZX0ZBQ1RTLmxlbmd0aF07XG4gICAgY29uc3QgZmFjdFRleHQgPSB0aGlzLmFkZC50ZXh0KGN4LCBzeSArIHNoIC8gMiArIChjb21wYWN0ID8gMjYgOiA0MiksIGBMYWIgTm90ZTogJHtmYWN0fWAsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA0OCB9LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuYWRkKGZhY3RUZXh0KTtcblxuICAgIC8vIFJlcGxheSBDVEFcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDIxMCA6IDI0MDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ4IDogNTg7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAzOCA6IDUyKTtcbiAgICBjb25zdCBidG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGJ0blkpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKG92ZXI6IGJvb2xlYW4pOiB2b2lkID0+IHtcbiAgICAgIGJ0bkJnLmNsZWFyKCk7XG4gICAgICBidG5CZy5maWxsU3R5bGUoMHgxZjBkMTgsIDAuOSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIgKyA1LCBidG5XLCBidG5ILCAxNik7XG4gICAgICBidG5CZy5maWxsU3R5bGUob3ZlciA/IDB4MzhiZGY4IDogMHgwZWE1ZTksIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxNik7XG4gICAgICBidG5CZy5saW5lU3R5bGUoNCwgMHhmZmY2ZTgsIDEpO1xuICAgICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmFsc2UpO1xuICAgIGNvbnN0IGJ0bkxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUExBWSBBR0FJTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMjhweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgc3Ryb2tlOiAnIzBjNGE2ZScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgYnRuQ29udGFpbmVyLmFkZChbYnRuQmcsIGJ0bkxhYmVsXSk7XG4gICAgYnRuQ29udGFpbmVyLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIGJ0bkNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3QnRuKHRydWUpKTtcbiAgICBidG5Db250YWluZXIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3QnRuKGZhbHNlKSk7XG4gICAgYnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydE1lYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmFkZChidG5Db250YWluZXIpO1xuXG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKCFrYikgcmV0dXJuO1xuXG4gICAgY29uc3QgYmluZCA9IChrZXk6IHN0cmluZywgZm46ICgpID0+IHZvaWQpOiB2b2lkID0+IHtcbiAgICAgIGtiLm9uKGBrZXlkb3duLSR7a2V5fWAsICgpID0+IHtcbiAgICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgZm4oKTtcbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICBiaW5kKCdPTkUnLCAoKSA9PiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMudHJpZ2dlclN0YXRpb24oJ21vdXRoJykpO1xuICAgIGJpbmQoJ1EnLCAoKSA9PiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMudHJpZ2dlclN0YXRpb24oJ21vdXRoJykpO1xuXG4gICAgYmluZCgnU1BBQ0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zdGFydE1lYWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclN0YXRpb24oJ2hjbCcpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIGJpbmQoJ0EnLCAoKSA9PiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMudHJpZ2dlclN0YXRpb24oJ2hjbCcpKTtcbiAgICBiaW5kKCdGJywgKCkgPT4gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnRyaWdnZXJTdGF0aW9uKCdoY2wnKSk7XG5cbiAgICBiaW5kKCdUV08nLCAoKSA9PiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMudHJpZ2dlclN0YXRpb24oJ3BlcHNpbicpKTtcbiAgICBiaW5kKCdXJywgKCkgPT4gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnRyaWdnZXJTdGF0aW9uKCdwZXBzaW4nKSk7XG5cbiAgICBiaW5kKCdUSFJFRScsICgpID0+IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy50cmlnZ2VyU3RhdGlvbignbGl2ZXInKSk7XG4gICAgYmluZCgnRScsICgpID0+IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy50cmlnZ2VyU3RhdGlvbignbGl2ZXInKSk7XG5cbiAgICBiaW5kKCdGT1VSJywgKCkgPT4gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnRyaWdnZXJTdGF0aW9uKCdwYW5jcmVhcycpKTtcbiAgICBiaW5kKCdSJywgKCkgPT4gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnRyaWdnZXJTdGF0aW9uKCdwYW5jcmVhcycpKTtcblxuICAgIGJpbmQoJ0VOVEVSJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc3RhcnRNZWFsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBiaW5kKCdNJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgICB0aGlzLmRyYXdNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHc7XG4gICAgdGhpcy52aWV3SCA9IGg7XG4gICAgdGhpcy5pc0NvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3NjA7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGNvdmVyIGZpdFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gQmVsdCBsYXlvdXRcbiAgICB0aGlzLmJlbHRMZWZ0ID0gTWF0aC5yb3VuZCh3ICogMC4wMyk7XG4gICAgdGhpcy5iZWx0UmlnaHQgPSBNYXRoLnJvdW5kKHcgKiAwLjk3KTtcbiAgICBjb25zdCBiZWx0VyA9IHRoaXMuYmVsdFJpZ2h0IC0gdGhpcy5iZWx0TGVmdDtcbiAgICB0aGlzLmJlbHRZID0gTWF0aC5yb3VuZChoICogKHRoaXMuaXNDb21wYWN0ID8gMC41NCA6IDAuNTYpKTtcbiAgICB0aGlzLmJlbHRIID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5yb3VuZChoICogMC4xNjUpLCA2MiwgMTIyKTtcblxuICAgIHRoaXMuYmVsdFRpbGUuc2V0UG9zaXRpb24odyAvIDIsIHRoaXMuYmVsdFkpO1xuICAgIHRoaXMuYmVsdFRpbGUuc2V0U2l6ZShiZWx0VywgdGhpcy5iZWx0SCk7XG4gICAgY29uc3QgdGlsZVNjYWxlID0gdGhpcy5iZWx0SCAvIDUxMjtcbiAgICB0aGlzLmJlbHRUaWxlLnNldFRpbGVTY2FsZSh0aWxlU2NhbGUsIHRpbGVTY2FsZSk7XG5cbiAgICAvLyBPcmdhbiBzdGF0aW9ucyBhYm92ZSB0aGUgYmVsdFxuICAgIGNvbnN0IHN0YXRpb25ZID0gdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggKiAwLjk4O1xuICAgIGNvbnN0IHN0YXRpb25TY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLmJlbHRIICogMS4xNSkgLyAyNTYsIDAuMjgsIDAuNTQpO1xuICAgIGNvbnN0IGxhYmVsT2Zmc2V0WSA9IC0oMTI4ICogc3RhdGlvblNjYWxlKSAtICh0aGlzLmlzQ29tcGFjdCA/IDEwIDogMTQpO1xuXG4gICAgY29uc3Qgc3RhdGlvbkxheW91dDogQXJyYXk8eyBpZDogU3RhdGlvbklkOyB0OiBudW1iZXIgfT4gPSBbXG4gICAgICB7IGlkOiAnbW91dGgnLCB0OiBTVEFUSU9OUy5tb3V0aC5iZWx0VCB9LFxuICAgICAgeyBpZDogJ3BlcHNpbicsIHQ6IDAuMzI1IH0sXG4gICAgICB7IGlkOiAnbGl2ZXInLCB0OiBTVEFUSU9OUy5saXZlci5iZWx0VCB9LFxuICAgICAgeyBpZDogJ3BhbmNyZWFzJywgdDogU1RBVElPTlMucGFuY3JlYXMuYmVsdFQgfSxcbiAgICBdO1xuXG4gICAgc3RhdGlvbkxheW91dC5mb3JFYWNoKChzbCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuYmVsdFRUb1goc2wudCk7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuc3RhdGlvblNwcml0ZXNbc2wuaWRdO1xuICAgICAgaWYgKHNwKSB7XG4gICAgICAgIHNwLnNldFBvc2l0aW9uKHN4LCBzdGF0aW9uWSkuc2V0U2NhbGUoc3RhdGlvblNjYWxlKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuc3RhdGlvbkxhYmVsc1tpZHhdO1xuICAgICAgaWYgKGxibCkge1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24oc3gsIHN0YXRpb25ZICsgbGFiZWxPZmZzZXRZKS5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBDb2xvbiB1bml0XG4gICAgY29uc3QgY29sb25YID0gdGhpcy5iZWx0VFRvWCgwLjkyNSk7XG4gICAgdGhpcy5jb2xvblNwcml0ZS5zZXRQb3NpdGlvbihjb2xvblgsIHN0YXRpb25ZKS5zZXRTY2FsZShzdGF0aW9uU2NhbGUgKiAwLjk2KTtcbiAgICB0aGlzLmNvbG9uTGFiZWwuc2V0UG9zaXRpb24oY29sb25YLCBzdGF0aW9uWSArIGxhYmVsT2Zmc2V0WSkuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgLy8gV2F2aW5nIHZlbHZldCB2aWxsaSBhbG9uZyBTbWFsbCBJbnRlc3RpbmUgKHRvcCBhbmQgYm90dG9tIGVkZ2UpXG4gICAgY29uc3QgdmlsbGlTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLmJlbHRIICogMS4xOCkgLyA1MTIsIDAuMTgsIDAuMzYpO1xuICAgIGNvbnN0IHZpbGxpVHMgPSBbMC43NzUsIDAuODM1XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnZpbGxpU3ByaXRlc1tpXTtcbiAgICAgIGNvbnN0IHZ4ID0gdGhpcy5iZWx0VFRvWCh2aWxsaVRzW2kgJSAyXSk7XG4gICAgICBjb25zdCB2eSA9IGkgPCAyXG4gICAgICAgID8gdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggKiAwLjYyXG4gICAgICAgIDogdGhpcy5iZWx0WSArIHRoaXMuYmVsdEggKiAwLjYyO1xuICAgICAgc3Auc2V0UG9zaXRpb24odngsIHZ5KS5zZXRTY2FsZSh2aWxsaVNjYWxlKTtcbiAgICB9XG4gICAgY29uc3QgYm9udXNUcyA9IFswLjc0OCwgMC44NjJdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYm9udXNWaWxsaVNwcml0ZXNbaV07XG4gICAgICBjb25zdCB2eCA9IHRoaXMuYmVsdFRUb1goYm9udXNUc1tpICUgMl0pO1xuICAgICAgY29uc3QgdnkgPSBpIDwgMlxuICAgICAgICA/IHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIICogMC42NVxuICAgICAgICA6IHRoaXMuYmVsdFkgKyB0aGlzLmJlbHRIICogMC42NTtcbiAgICAgIHNwLnNldFBvc2l0aW9uKHZ4LCB2eSkuc2V0U2NhbGUodmlsbGlTY2FsZSAqIDAuOTYpO1xuICAgIH1cbiAgICB0aGlzLnZpbGxpTGFiZWwuc2V0UG9zaXRpb24odGhpcy5iZWx0VFRvWCgwLjgwNSksIHN0YXRpb25ZICsgbGFiZWxPZmZzZXRZKS5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG5cbiAgICAvLyBEcmF3IHRhcmdldCB6b25lIG1hcmtlcnMgb24gYmVsdFxuICAgIHRoaXMuZHJhd0JlbHRab25lcygpO1xuXG4gICAgLy8gVG9wIEhVRCBCYXIgKGNsZWFyIG9mIHRvcC1sZWZ0IGhvc3QgbWVudSBvbiBwaG9uZXMpXG4gICAgY29uc3QgaHVkSCA9IHRoaXMuaXNDb21wYWN0ID8gMzggOiA0ODtcbiAgICBjb25zdCBodWRUb3AgPSB0aGlzLmlzQ29tcGFjdCA/IDggOiAxMjtcbiAgICBjb25zdCBodWRMZWZ0ID0gdGhpcy5pc0NvbXBhY3QgPyA2NCA6IDE4O1xuICAgIGNvbnN0IGh1ZFJpZ2h0ID0gdyAtIDc2O1xuICAgIGNvbnN0IGh1ZFcgPSBNYXRoLm1heCgyNDAsIGh1ZFJpZ2h0IC0gaHVkTGVmdCk7XG4gICAgY29uc3QgaHVkTWlkWSA9IGh1ZFRvcCArIGh1ZEggLyAyO1xuXG4gICAgdGhpcy5odWRCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFN0eWxlKFBBTEVUVEUuaW5rUGx1bSwgMC45MCk7XG4gICAgdGhpcy5odWRCZy5maWxsUm91bmRlZFJlY3QoaHVkTGVmdCwgaHVkVG9wLCBodWRXLCBodWRILCAxNCk7XG4gICAgdGhpcy5odWRCZy5saW5lU3R5bGUoMywgUEFMRVRURS5nb2xkLCAwLjkpO1xuICAgIHRoaXMuaHVkQmcuc3Ryb2tlUm91bmRlZFJlY3QoaHVkTGVmdCwgaHVkVG9wLCBodWRXLCBodWRILCAxNCk7XG5cbiAgICBjb25zdCBodWRGb250U2l6ZSA9IHRoaXMuaXNDb21wYWN0ID8gJzEzcHgnIDogJzE3cHgnO1xuICAgIGNvbnN0IHNsb3RzID0gW1xuICAgICAgdGhpcy5odWRXYXZlVGV4dCxcbiAgICAgIHRoaXMuaHVkU2NvcmVUZXh0LFxuICAgICAgdGhpcy5odWRBYnNvcmJUZXh0LFxuICAgICAgdGhpcy5odWRDb21ib1RleHQsXG4gICAgICB0aGlzLmh1ZENsb2dUZXh0LFxuICAgIF07XG4gICAgY29uc3Qgc2xvdFcgPSAoaHVkVyAtIDI0KSAvIHNsb3RzLmxlbmd0aDtcbiAgICBzbG90cy5mb3JFYWNoKCh0eHQsIGkpID0+IHtcbiAgICAgIHR4dC5zZXRGb250U2l6ZShodWRGb250U2l6ZSk7XG4gICAgICB0eHQuc2V0UG9zaXRpb24oaHVkTGVmdCArIDE0ICsgaSAqIHNsb3RXLCBodWRNaWRZKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC0gNDAsIGh1ZE1pZFkpO1xuICAgIHRoaXMuZHJhd011dGVCdXR0b24oKTtcblxuICAgIC8vIEJvdHRvbSBDb250cm9sIERvY2sgKDUgdGFjdGlsZSBidXR0b25zKVxuICAgIGNvbnN0IGRvY2tQYWRYID0gdGhpcy5pc0NvbXBhY3QgPyAxMiA6IDI0O1xuICAgIGNvbnN0IGRvY2tHYXAgPSB0aGlzLmlzQ29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBkb2NrVyA9IHcgLSBkb2NrUGFkWCAqIDI7XG4gICAgY29uc3QgYnRuVyA9IE1hdGguZmxvb3IoKGRvY2tXIC0gZG9ja0dhcCAqIChTVEFUSU9OX09SREVSLmxlbmd0aCAtIDEpKSAvIFNUQVRJT05fT1JERVIubGVuZ3RoKTtcbiAgICBjb25zdCBidG5IID0gdGhpcy5pc0NvbXBhY3QgPyA1NCA6IDc0O1xuICAgIGNvbnN0IGRvY2tZID0gaCAtIGJ0bkggLyAyIC0gKHRoaXMuaXNDb21wYWN0ID8gMTAgOiAxNik7XG5cbiAgICBTVEFUSU9OX09SREVSLmZvckVhY2goKGlkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuZG9ja0J1dHRvbnNbaWRdO1xuICAgICAgaWYgKCFidG4pIHJldHVybjtcbiAgICAgIGJ0bi53aWR0aCA9IGJ0blc7XG4gICAgICBidG4uaGVpZ2h0ID0gYnRuSDtcbiAgICAgIGNvbnN0IGJ4ID0gZG9ja1BhZFggKyBidG5XIC8gMiArIGlkeCAqIChidG5XICsgZG9ja0dhcCk7XG4gICAgICBidG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGJ4LCBkb2NrWSk7XG5cbiAgICAgIGJ0bi50aXRsZVRleHQuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAnMTRweCcgOiAnMThweCcpO1xuICAgICAgYnRuLnRpdGxlVGV4dC5zZXRQb3NpdGlvbigwLCB0aGlzLmlzQ29tcGFjdCA/IC0xMiA6IC0xNyk7XG4gICAgICBidG4ua2V5VGV4dC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgICBidG4ua2V5VGV4dC5zZXRQb3NpdGlvbigwLCB0aGlzLmlzQ29tcGFjdCA/IDUgOiA0KTtcbiAgICAgIGJ0bi5rZXlUZXh0LnNldFZpc2libGUoIXRoaXMuaXNUb3VjaCk7XG4gICAgICBidG4uc3ViVGV4dC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG4gICAgICBidG4uc3ViVGV4dC5zZXRQb3NpdGlvbigwLCB0aGlzLmlzQ29tcGFjdCA/IDYgOiAxOCk7XG4gICAgICBidG4uc3ViVGV4dC5zZXRWaXNpYmxlKCF0aGlzLmlzQ29tcGFjdCB8fCB0aGlzLmlzVG91Y2gpO1xuXG4gICAgICAvLyBSZS1iaW5kIGhpdCBhcmVhIHRvIG1hdGNoIHVwZGF0ZWQgYnV0dG9uIHNpemVcbiAgICAgIGJ0bi5jb250YWluZXIucmVtb3ZlSW50ZXJhY3RpdmUoKTtcbiAgICAgIGJ0bi5jb250YWluZXIuc2V0SW50ZXJhY3RpdmUoXG4gICAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgpLFxuICAgICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICAgICk7XG4gICAgICBidG4uY29udGFpbmVyLnJlbW92ZUFsbExpc3RlbmVycygncG9pbnRlcmRvd24nKTtcbiAgICAgIGJ0bi5jb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMudHJpZ2dlclN0YXRpb24oaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5kcmF3RG9ja0J1dHRvbihidG4sIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBTdG9tYWNoIHBIIGdhdWdlIHBvc2l0aW9uXG4gICAgdGhpcy5kcmF3U3RvbWFjaFBoR2F1Z2UoKTtcblxuICAgIC8vIFJlLWNlbnRlciBvdmVybGF5c1xuICAgIHRoaXMucmVidWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5yZWJ1aWxkU3VtbWFyeU92ZXJsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdCZWx0Wm9uZXMoKTogdm9pZCB7XG4gICAgdGhpcy56b25lT3ZlcmxheUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHpvbmVTcGVjczogQXJyYXk8eyBtaW5UOiBudW1iZXI7IG1heFQ6IG51bWJlcjsgY29sb3I6IG51bWJlciB9PiA9IFtcbiAgICAgIHsgbWluVDogU1RBVElPTlMubW91dGguaGl0TWluVCwgbWF4VDogU1RBVElPTlMubW91dGguaGl0TWF4VCwgY29sb3I6IFBBTEVUVEUubW91dGhCbHVlIH0sXG4gICAgICB7IG1pblQ6IFNUQVRJT05TLnBlcHNpbi5oaXRNaW5ULCBtYXhUOiBTVEFUSU9OUy5wZXBzaW4uaGl0TWF4VCwgY29sb3I6IFBBTEVUVEUuaGNsQW1iZXIgfSxcbiAgICAgIHsgbWluVDogU1RBVElPTlMubGl2ZXIuaGl0TWluVCwgbWF4VDogU1RBVElPTlMubGl2ZXIuaGl0TWF4VCwgY29sb3I6IFBBTEVUVEUubGl2ZXJHcmVlbiB9LFxuICAgICAgeyBtaW5UOiBTVEFUSU9OUy5wYW5jcmVhcy5oaXRNaW5ULCBtYXhUOiBTVEFUSU9OUy5wYW5jcmVhcy5oaXRNYXhULCBjb2xvcjogUEFMRVRURS5wYW5jcmVhc1B1cnBsZSB9LFxuICAgICAgeyBtaW5UOiBCRUxUX1pPTkVTLnZpbGxpU3RhcnRULCBtYXhUOiBCRUxUX1pPTkVTLnZpbGxpRW5kVCwgY29sb3I6IFBBTEVUVEUudmlsbGlQaW5rIH0sXG4gICAgICB7IG1pblQ6IEJFTFRfWk9ORVMuY29sb25TdGFydFQsIG1heFQ6IEJFTFRfWk9ORVMuY29sb25FbmRULCBjb2xvcjogUEFMRVRURS5jb2xvbkFxdWEgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCB6IG9mIHpvbmVTcGVjcykge1xuICAgICAgY29uc3QgeDEgPSB0aGlzLmJlbHRUVG9YKHoubWluVCk7XG4gICAgICBjb25zdCB4MiA9IHRoaXMuYmVsdFRUb1goei5tYXhUKTtcbiAgICAgIHRoaXMuem9uZU92ZXJsYXlHZnguZmlsbFN0eWxlKHouY29sb3IsIDAuMTYpO1xuICAgICAgdGhpcy56b25lT3ZlcmxheUdmeC5maWxsUm91bmRlZFJlY3QoeDEsIHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIICogMC40MiwgeDIgLSB4MSwgdGhpcy5iZWx0SCAqIDAuODQsIDEwKTtcbiAgICAgIHRoaXMuem9uZU92ZXJsYXlHZngubGluZVN0eWxlKDIsIHouY29sb3IsIDAuNTUpO1xuICAgICAgdGhpcy56b25lT3ZlcmxheUdmeC5zdHJva2VSb3VuZGVkUmVjdCh4MSwgdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggKiAwLjQyLCB4MiAtIHgxLCB0aGlzLmJlbHRIICogMC44NCwgMTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0b21hY2hQaEdhdWdlKCk6IHZvaWQge1xuICAgIGNvbnN0IHN4ID0gdGhpcy5iZWx0VFRvWCgwLjMyNSk7XG4gICAgY29uc3QgZ3kgPSB0aGlzLmJlbHRZICsgdGhpcy5iZWx0SCAqIDAuNzI7XG4gICAgY29uc3QgZ3cgPSB0aGlzLmlzQ29tcGFjdCA/IDExNiA6IDE0ODtcbiAgICBjb25zdCBnaCA9IHRoaXMuaXNDb21wYWN0ID8gMTQgOiAxODtcbiAgICBjb25zdCBpc0FjaWRpYyA9IHRoaXMuc3RvbWFjaFBoIDw9IFNUT01BQ0hfUEgub3B0aW1hbE1heDtcblxuICAgIHRoaXMucGhHYXVnZUdmeC5jbGVhcigpO1xuICAgIC8vIEJhY2tpbmcgcGxhdGVcbiAgICB0aGlzLnBoR2F1Z2VHZnguZmlsbFN0eWxlKFBBTEVUVEUuaW5rUGx1bSwgMC45Mik7XG4gICAgdGhpcy5waEdhdWdlR2Z4LmZpbGxSb3VuZGVkUmVjdChzeCAtIGd3IC8gMiAtIDgsIGd5IC0gZ2ggLyAyIC0gNiwgZ3cgKyAxNiwgZ2ggKyAxMiwgMTApO1xuICAgIHRoaXMucGhHYXVnZUdmeC5saW5lU3R5bGUoMiwgaXNBY2lkaWMgPyBQQUxFVFRFLmdvb2RHcmVlbiA6IFBBTEVUVEUud2FyblJlZCwgMSk7XG4gICAgdGhpcy5waEdhdWdlR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHN4IC0gZ3cgLyAyIC0gOCwgZ3kgLSBnaCAvIDIgLSA2LCBndyArIDE2LCBnaCArIDEyLCAxMCk7XG5cbiAgICAvLyBPcHRpbWFsIHBIIH4yIHpvbmUgKGxlZnQgMzAlIG9mIGJhcilcbiAgICBjb25zdCBvcHRGcmFjID0gKFNUT01BQ0hfUEgub3B0aW1hbE1heCAtIFNUT01BQ0hfUEgubWluKSAvIChTVE9NQUNIX1BILm1heCAtIFNUT01BQ0hfUEgubWluKTtcbiAgICB0aGlzLnBoR2F1Z2VHZnguZmlsbFN0eWxlKFBBTEVUVEUuaGNsQW1iZXIsIDAuNDUpO1xuICAgIHRoaXMucGhHYXVnZUdmeC5maWxsUm91bmRlZFJlY3Qoc3ggLSBndyAvIDIsIGd5IC0gZ2ggLyAyLCBndyAqIG9wdEZyYWMsIGdoLCA1KTtcblxuICAgIC8vIEFsa2FsaW5lIHpvbmUgKHJpZ2h0IHNpZGUpXG4gICAgdGhpcy5waEdhdWdlR2Z4LmZpbGxTdHlsZSgweDY0NzQ4YiwgMC4zNSk7XG4gICAgdGhpcy5waEdhdWdlR2Z4LmZpbGxSb3VuZGVkUmVjdChzeCAtIGd3IC8gMiArIGd3ICogb3B0RnJhYywgZ3kgLSBnaCAvIDIsIGd3ICogKDEgLSBvcHRGcmFjKSwgZ2gsIDUpO1xuXG4gICAgLy8gQ3VycmVudCBwSCBuZWVkbGVcbiAgICBjb25zdCBwaEZyYWMgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICh0aGlzLnN0b21hY2hQaCAtIFNUT01BQ0hfUEgubWluKSAvIChTVE9NQUNIX1BILm1heCAtIFNUT01BQ0hfUEgubWluKSxcbiAgICAgIDAsXG4gICAgICAxXG4gICAgKTtcbiAgICBjb25zdCBueCA9IHN4IC0gZ3cgLyAyICsgZ3cgKiBwaEZyYWM7XG4gICAgdGhpcy5waEdhdWdlR2Z4LmZpbGxTdHlsZShpc0FjaWRpYyA/IDB4NGFkZTgwIDogMHhmODcxNzEsIDEpO1xuICAgIHRoaXMucGhHYXVnZUdmeC5maWxsUm91bmRlZFJlY3QobnggLSA0LCBneSAtIGdoIC8gMiAtIDMsIDgsIGdoICsgNiwgMyk7XG5cbiAgICB0aGlzLnBoVmFsdWVUZXh0LnNldFBvc2l0aW9uKHN4LCBneSArIGdoIC8gMiArICh0aGlzLmlzQ29tcGFjdCA/IDExIDogMTQpKTtcbiAgICB0aGlzLnBoVmFsdWVUZXh0LnNldFRleHQoYHBIICR7dGhpcy5zdG9tYWNoUGgudG9GaXhlZCgxKX0gJHtpc0FjaWRpYyA/ICcoQUNJRCBPSyknIDogJyhUT08gSElHSCknfWApO1xuICAgIHRoaXMucGhWYWx1ZVRleHQuc2V0Q29sb3IoaXNBY2lkaWMgPyAnIzg2ZWZhYycgOiAnI2ZjYTVhNScpO1xuICAgIHRoaXMucGhWYWx1ZVRleHQuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgdGhpcy5waEFsZXJ0VGV4dC5zZXRQb3NpdGlvbihzeCwgdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggKiAwLjQ4KTtcbiAgICB0aGlzLnBoQWxlcnRUZXh0LnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhaXNBY2lkaWMpO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWx0VFRvWCh0OiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmJlbHRMZWZ0ICsgKHRoaXMuYmVsdFJpZ2h0IC0gdGhpcy5iZWx0TGVmdCkgKiB0O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TWVhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gNTtcbiAgICB0aGlzLndhdmVJbmRleCA9IDA7XG4gICAgdGhpcy53YXZlSXRlbUN1cnNvciA9IDA7XG4gICAgdGhpcy5uZXh0U3Bhd25UaW1lciA9IDAuODtcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLmJlc3RDb21ibyA9IDA7XG4gICAgdGhpcy5zdG9tYWNoUGggPSBTVE9NQUNIX1BILnN0YXJ0O1xuICAgIHRoaXMuY2xvZ1BlcmNlbnQgPSAwO1xuICAgIHRoaXMubnV0cmllbnRzQWJzb3JiZWQgPSAwO1xuICAgIHRoaXMubnV0cmllbnRzVG90YWxGaW5pc2hlZCA9IDA7XG4gICAgdGhpcy53YXRlclJlY2xhaW1lZCA9IDA7XG4gICAgdGhpcy5zdXJnZVRpbWVMZWZ0ID0gMDtcbiAgICB0aGlzLnJlc2lkdWVzID0gW107XG4gICAgZm9yIChjb25zdCBpZCBvZiBTVEFUSU9OX09SREVSKSB7XG4gICAgICB0aGlzLnN0YXRpb25UYW5rW2lkXSA9IDEwMDtcbiAgICAgIHRoaXMuc3RhdGlvblJlY29pbFtpZF0gPSAwO1xuICAgIH1cblxuICAgIHRoaXMuY2xlYXJBbGxGb29kcygpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zZXRCb251c1ZpbGxpVmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCB3YXZlID0gV0FWRVNbMF07XG4gICAgdGhpcy5zaG93V2F2ZUJhbm5lcih3YXZlLnRpdGxlLCB3YXZlLnN1YnRpdGxlKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWxsRm9vZHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZm9vZHMpIHtcbiAgICAgIGYuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGYuYnViYmxlQmcuZGVzdHJveSgpO1xuICAgICAgZi5idWJibGVUZXh0LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5mb29kcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZvb2QobnV0cmllbnQ6IE51dHJpZW50VHlwZSwgaXNEZW1vID0gZmFsc2UsIHN0YXJ0VCA9IDAuMDEpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXhLZXkgPSBudXRyaWVudCA9PT0gJ3N0YXJjaCcgPyAnZm9vZF9zdGFyY2gnIDogbnV0cmllbnQgPT09ICdwcm90ZWluJyA/ICdmb29kX3Byb3RlaW4nIDogJ2Zvb2RfZmF0JztcbiAgICBjb25zdCBiYXNlQm9keVB4ID0gbnV0cmllbnQgPT09ICdzdGFyY2gnID8gMjc1IDogMjQwO1xuICAgIGNvbnN0IHRhcmdldFB4ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5iZWx0SCAqIDAuNjgsIDQ0LCA3OCk7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gdGFyZ2V0UHggLyBiYXNlQm9keVB4O1xuXG4gICAgY29uc3QgbGFuZU9mZnNldFkgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAodGhpcy5iZWx0SCAqIDAuMTYpO1xuICAgIGNvbnN0IHggPSB0aGlzLmJlbHRUVG9YKHN0YXJ0VCk7XG4gICAgY29uc3QgeSA9IHRoaXMuYmVsdFkgKyBsYW5lT2Zmc2V0WTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSh4LCB5LCB0ZXhLZXksIDApLnNldFNjYWxlKGJhc2VTY2FsZSkuc2V0RGVwdGgoMTUpO1xuICAgIGNvbnN0IGJ1YmJsZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxOSk7XG4gICAgY29uc3QgYnViYmxlVGV4dCA9IHRoaXMuYWRkLnRleHQoeCwgeSAtIHRhcmdldFB4ICogMC42NSwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6IHRoaXMuaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgyMCk7XG5cbiAgICBjb25zdCBlbnRpdHk6IEZvb2RFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0Rm9vZElkKyssXG4gICAgICBudXRyaWVudCxcbiAgICAgIHN0YWdlOiAncmF3JyxcbiAgICAgIHQ6IHN0YXJ0VCxcbiAgICAgIGxhbmVPZmZzZXRZLFxuICAgICAgc3ByaXRlLFxuICAgICAgYnViYmxlQmcsXG4gICAgICBidWJibGVUZXh0LFxuICAgICAgZW50ZXJlZFN0b21hY2g6IHN0YXJ0VCA+IDAuMjUsXG4gICAgICBhYnNvcmJlZDogZmFsc2UsXG4gICAgICB3YXRlclJlY2xhaW1lZDogZmFsc2UsXG4gICAgICBjbG9nZ2VkOiBmYWxzZSxcbiAgICAgIGZsYXNoVGltZXI6IDAsXG4gICAgICBiYXNlU2NhbGUsXG4gICAgICBpc0RlbW8sXG4gICAgfTtcblxuICAgIHRoaXMudXBkYXRlRm9vZEJ1YmJsZShlbnRpdHkpO1xuICAgIHRoaXMuZm9vZHMucHVzaChlbnRpdHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXROZWVkZWRTdGF0aW9uKGZvb2Q6IEZvb2RFbnRpdHkpOiBTdGF0aW9uSWQgfCBudWxsIHtcbiAgICBpZiAoZm9vZC5zdGFnZSA9PT0gJ2Fic29yYmFibGUnKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoZm9vZC5udXRyaWVudCA9PT0gJ3N0YXJjaCcpIHtcbiAgICAgIGlmIChmb29kLnQgPD0gU1RBVElPTlMubW91dGguaGl0TWF4VCArIDAuMDQpIHJldHVybiAnbW91dGgnO1xuICAgICAgcmV0dXJuICdwYW5jcmVhcyc7IC8vIFBhbmNyZWF0aWMgYW15bGFzZSBjYW4gc2FsdmFnZSBtaXNzZWQgc3RhcmNoXG4gICAgfVxuICAgIGlmIChmb29kLm51dHJpZW50ID09PSAncHJvdGVpbicpIHtcbiAgICAgIGlmIChmb29kLnN0YWdlID09PSAncmF3JykgcmV0dXJuICdwZXBzaW4nO1xuICAgICAgaWYgKGZvb2Quc3RhZ2UgPT09ICdwYXJ0aWFsJykgcmV0dXJuICdwYW5jcmVhcyc7XG4gICAgfVxuICAgIGlmIChmb29kLm51dHJpZW50ID09PSAnZmF0Jykge1xuICAgICAgaWYgKGZvb2Quc3RhZ2UgPT09ICdyYXcnKSByZXR1cm4gJ2xpdmVyJztcbiAgICAgIGlmIChmb29kLnN0YWdlID09PSAncGFydGlhbCcpIHJldHVybiAncGFuY3JlYXMnO1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRm9vZEJ1YmJsZShmb29kOiBGb29kRW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgbmVlZGVkID0gdGhpcy5nZXROZWVkZWRTdGF0aW9uKGZvb2QpO1xuICAgIGxldCBsYWJlbCA9ICdBQlNPUkIhJztcbiAgICBsZXQgY29sb3IgPSBQQUxFVFRFLmdvb2RHcmVlbjtcblxuICAgIGlmIChuZWVkZWQgPT09ICdtb3V0aCcpIHtcbiAgICAgIGxhYmVsID0gJ0FNWUxBU0UnO1xuICAgICAgY29sb3IgPSBQQUxFVFRFLm1vdXRoQmx1ZTtcbiAgICB9IGVsc2UgaWYgKG5lZWRlZCA9PT0gJ3BlcHNpbicpIHtcbiAgICAgIGxhYmVsID0gdGhpcy5zdG9tYWNoUGggPiBTVE9NQUNIX1BILm9wdGltYWxNYXggPyAnSENsICsgUEVQU0lOJyA6ICdQRVBTSU4nO1xuICAgICAgY29sb3IgPSB0aGlzLnN0b21hY2hQaCA+IFNUT01BQ0hfUEgub3B0aW1hbE1heCA/IFBBTEVUVEUuaGNsQW1iZXIgOiBQQUxFVFRFLnBlcHNpbkNvcmFsO1xuICAgIH0gZWxzZSBpZiAobmVlZGVkID09PSAnbGl2ZXInKSB7XG4gICAgICBsYWJlbCA9ICdCSUxFJztcbiAgICAgIGNvbG9yID0gUEFMRVRURS5saXZlckdyZWVuO1xuICAgIH0gZWxzZSBpZiAobmVlZGVkID09PSAncGFuY3JlYXMnKSB7XG4gICAgICBsYWJlbCA9IGZvb2QubnV0cmllbnQgPT09ICdmYXQnID8gJ0xJUEFTRScgOiAnUEFOQ1JFQVMnO1xuICAgICAgY29sb3IgPSBQQUxFVFRFLnBhbmNyZWFzUHVycGxlO1xuICAgIH1cblxuICAgIGZvb2QuYnViYmxlVGV4dC5zZXRUZXh0KGxhYmVsKTtcbiAgICBjb25zdCBwYWRYID0gMTI7XG4gICAgY29uc3QgYncgPSBNYXRoLm1heCg1NCwgZm9vZC5idWJibGVUZXh0LndpZHRoICsgcGFkWCk7XG4gICAgY29uc3QgYmggPSB0aGlzLmlzQ29tcGFjdCA/IDE4IDogMjI7XG4gICAgY29uc3QgYnggPSBmb29kLnNwcml0ZS54O1xuICAgIGNvbnN0IGJ5ID0gZm9vZC5zcHJpdGUueSAtIHRoaXMuYmVsdEggKiAwLjQ4O1xuXG4gICAgZm9vZC5idWJibGVUZXh0LnNldFBvc2l0aW9uKGJ4LCBieSk7XG4gICAgZm9vZC5idWJibGVCZy5jbGVhcigpO1xuICAgIGZvb2QuYnViYmxlQmcuZmlsbFN0eWxlKFBBTEVUVEUuaW5rUGx1bSwgMC45Mik7XG4gICAgZm9vZC5idWJibGVCZy5maWxsUm91bmRlZFJlY3QoYnggLSBidyAvIDIsIGJ5IC0gYmggLyAyLCBidywgYmgsIDkpO1xuICAgIGZvb2QuYnViYmxlQmcubGluZVN0eWxlKDIsIGNvbG9yLCAxKTtcbiAgICBmb29kLmJ1YmJsZUJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gYncgLyAyLCBieSAtIGJoIC8gMiwgYncsIGJoLCA5KTtcbiAgICAvLyBUaW55IHNwZWVjaCBwb2ludGVyIHRyaWFuZ2xlXG4gICAgZm9vZC5idWJibGVCZy5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgIGZvb2QuYnViYmxlQmcuZmlsbFRyaWFuZ2xlKGJ4IC0gNCwgYnkgKyBiaCAvIDIsIGJ4ICsgNCwgYnkgKyBiaCAvIDIsIGJ4LCBieSArIGJoIC8gMiArIDUpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTdGF0aW9uKGlkOiBTdGF0aW9uSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG1ldGEgPSBTVEFUSU9OU1tpZF07XG4gICAgdGhpcy5hY3RpdmVTdGF0aW9uID0gaWQ7XG5cbiAgICAvLyBDaGVjayB0YW5rIGxldmVsXG4gICAgaWYgKHRoaXMuc3RhdGlvblRhbmtbaWRdIDwgbWV0YS50YW5rQ29zdCkge1xuICAgICAgc291bmQucGxheSgnbWlzbWF0Y2gnLCAwLjkpO1xuICAgICAgdGhpcy5zcGF3blBvcHVwKHRoaXMuYmVsdFRUb1gobWV0YS5iZWx0VCksIHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIICogMC42NSwgJ1JFQ0hBUkdJTkchJywgJyNmY2E1YTUnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRpb25UYW5rW2lkXSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGlvblRhbmtbaWRdIC0gbWV0YS50YW5rQ29zdCk7XG4gICAgdGhpcy5zdGF0aW9uUmVjb2lsW2lkXSA9IDEuMDtcblxuICAgIGNvbnN0IGJ0biA9IHRoaXMuZG9ja0J1dHRvbnNbaWRdO1xuICAgIGlmIChidG4pIHtcbiAgICAgIGJ0bi5wdWxzZVRpbWVyID0gMC4yMjtcbiAgICAgIHRoaXMuZHJhd0RvY2tCdXR0b24oYnRuLCB0cnVlKTtcbiAgICB9XG5cbiAgICAvLyBTcGVjaWFsIGNhc2U6IFN0b21hY2ggSENsIEFjaWQgcHVtcFxuICAgIGlmIChpZCA9PT0gJ2hjbCcpIHtcbiAgICAgIHNvdW5kLnBsYXkoJ2hjbCcpO1xuICAgICAgdGhpcy5zdG9tYWNoUGggPSBNYXRoLm1heChTVE9NQUNIX1BILm1pbiwgdGhpcy5zdG9tYWNoUGggLSBTVE9NQUNIX1BILmhjbERyb3ApO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmJlbHRUVG9YKDAuMzI1KTtcbiAgICAgIHRoaXMuc3Bhd25TcHJheUJ1cnN0KHN4LCB0aGlzLmJlbHRZIC0gdGhpcy5iZWx0SCAqIDAuNTUsIFBBTEVUVEUuaGNsQW1iZXIsIDE2KTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cChzeCwgdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggKiAwLjcyLCBgSENsIFBVTVBFRCEgcEggJHt0aGlzLnN0b21hY2hQaC50b0ZpeGVkKDEpfWAsICcjZmRlMDQ3Jyk7XG4gICAgICB0aGlzLmRyYXdTdG9tYWNoUGhHYXVnZSgpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxMik7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBFbnp5bWUgc3ByYXkgVkZYXG4gICAgc291bmQucGxheSgnc3ByYXknKTtcbiAgICBjb25zdCBzeCA9IHRoaXMuYmVsdFRUb1gobWV0YS5iZWx0VCk7XG4gICAgdGhpcy5zcGF3blNwcmF5QnVyc3Qoc3gsIHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIICogMC40NSwgbWV0YS5jb2xvciwgMTQpO1xuXG4gICAgLy8gRmluZCBmb29kIGl0ZW1zIGluc2lkZSB0aGlzIHN0YXRpb24ncyBoaXQgd2luZG93XG4gICAgY29uc3QgY2FuZGlkYXRlcyA9IHRoaXMuZm9vZHMuZmlsdGVyKFxuICAgICAgKGYpID0+ICFmLmlzRGVtbyAmJiAhZi5hYnNvcmJlZCAmJiBmLnQgPj0gbWV0YS5oaXRNaW5UICYmIGYudCA8PSBtZXRhLmhpdE1heFRcbiAgICApO1xuXG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNwYXduUG9wdXAoc3gsIHRoaXMuYmVsdFkgLSAyNCwgJ01JU1MhJywgJyNjYmQ1ZTEnKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBQcmVmZXIgdGhlIGZvb2QgdGhhdCBhY3R1YWxseSBuZWVkcyB0aGlzIHN0YXRpb25cbiAgICBsZXQgaGl0QW55VmFsaWQgPSBmYWxzZTtcbiAgICBsZXQgbWlzbWF0Y2hSZWFzb24gPSAnJztcblxuICAgIGZvciAoY29uc3QgZm9vZCBvZiBjYW5kaWRhdGVzKSB7XG4gICAgICBpZiAoaWQgPT09ICdtb3V0aCcpIHtcbiAgICAgICAgaWYgKGZvb2QubnV0cmllbnQgPT09ICdzdGFyY2gnICYmIGZvb2Quc3RhZ2UgPT09ICdyYXcnKSB7XG4gICAgICAgICAgZm9vZC5zdGFnZSA9ICdhYnNvcmJhYmxlJztcbiAgICAgICAgICBmb29kLnNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICAgICAgICB0aGlzLm9uRW56eW1lSGl0KGZvb2QsICdTVEFSQ0ggLT4gR0xVQ09TRSEnLCBQQUxFVFRFLm1vdXRoQmx1ZSwgMTIwKTtcbiAgICAgICAgICBoaXRBbnlWYWxpZCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH0gZWxzZSBpZiAoZm9vZC5udXRyaWVudCAhPT0gJ3N0YXJjaCcpIHtcbiAgICAgICAgICBtaXNtYXRjaFJlYXNvbiA9ICdBTVlMQVNFID0gU1RBUkNIIE9OTFkhJztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChpZCA9PT0gJ3BlcHNpbicpIHtcbiAgICAgICAgaWYgKGZvb2QubnV0cmllbnQgPT09ICdwcm90ZWluJyAmJiBmb29kLnN0YWdlID09PSAncmF3Jykge1xuICAgICAgICAgIGlmICh0aGlzLnN0b21hY2hQaCA8PSBTVE9NQUNIX1BILm9wdGltYWxNYXgpIHtcbiAgICAgICAgICAgIGZvb2Quc3RhZ2UgPSAncGFydGlhbCc7XG4gICAgICAgICAgICBmb29kLnNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICAgICAgICAgIHRoaXMub25Fbnp5bWVIaXQoZm9vZCwgJ3BIIH4yIFBFUFNJTiBISVQhJywgUEFMRVRURS5wZXBzaW5Db3JhbCwgMTQwKTtcbiAgICAgICAgICAgIGhpdEFueVZhbGlkID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtaXNtYXRjaFJlYXNvbiA9ICdUT08gQUxLQUxJTkUhIFBVTVAgSENsISc7XG4gICAgICAgICAgICB0aGlzLmZsYXNoRm9vZChmb29kLCBQQUxFVFRFLndhcm5SZWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChmb29kLm51dHJpZW50ICE9PSAncHJvdGVpbicpIHtcbiAgICAgICAgICBtaXNtYXRjaFJlYXNvbiA9ICdQRVBTSU4gPSBQUk9URUlOIE9OTFkhJztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChpZCA9PT0gJ2xpdmVyJykge1xuICAgICAgICBpZiAoZm9vZC5udXRyaWVudCA9PT0gJ2ZhdCcgJiYgZm9vZC5zdGFnZSA9PT0gJ3JhdycpIHtcbiAgICAgICAgICBmb29kLnN0YWdlID0gJ3BhcnRpYWwnO1xuICAgICAgICAgIGZvb2Quc3ByaXRlLnNldEZyYW1lKDEpO1xuICAgICAgICAgIHNvdW5kLnBsYXkoJ2VtdWxzaWZ5Jyk7XG4gICAgICAgICAgdGhpcy5vbkVuenltZUhpdChmb29kLCAnRkFUIEVNVUxTSUZJRUQhJywgUEFMRVRURS5saXZlckdyZWVuLCAxNDAsIGZhbHNlKTtcbiAgICAgICAgICBoaXRBbnlWYWxpZCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH0gZWxzZSBpZiAoZm9vZC5udXRyaWVudCAhPT0gJ2ZhdCcpIHtcbiAgICAgICAgICBtaXNtYXRjaFJlYXNvbiA9ICdCSUxFID0gRkFUUyBPTkxZISc7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoaWQgPT09ICdwYW5jcmVhcycpIHtcbiAgICAgICAgaWYgKGZvb2QubnV0cmllbnQgPT09ICdmYXQnICYmIGZvb2Quc3RhZ2UgPT09ICdwYXJ0aWFsJykge1xuICAgICAgICAgIGZvb2Quc3RhZ2UgPSAnYWJzb3JiYWJsZSc7XG4gICAgICAgICAgZm9vZC5zcHJpdGUuc2V0RnJhbWUoMik7XG4gICAgICAgICAgdGhpcy5vbkVuenltZUhpdChmb29kLCAnTElQQVNFIERJR0VTVEVEIScsIFBBTEVUVEUucGFuY3JlYXNQdXJwbGUsIDE2MCk7XG4gICAgICAgICAgaGl0QW55VmFsaWQgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9IGVsc2UgaWYgKGZvb2QubnV0cmllbnQgPT09ICdmYXQnICYmIGZvb2Quc3RhZ2UgPT09ICdyYXcnKSB7XG4gICAgICAgICAgbWlzbWF0Y2hSZWFzb24gPSAnTkVFRFMgQklMRSBGSVJTVCEnO1xuICAgICAgICAgIHRoaXMuZmxhc2hGb29kKGZvb2QsIFBBTEVUVEUud2FyblJlZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZm9vZC5udXRyaWVudCA9PT0gJ3Byb3RlaW4nICYmIGZvb2Quc3RhZ2UgPT09ICdwYXJ0aWFsJykge1xuICAgICAgICAgIGZvb2Quc3RhZ2UgPSAnYWJzb3JiYWJsZSc7XG4gICAgICAgICAgZm9vZC5zcHJpdGUuc2V0RnJhbWUoMik7XG4gICAgICAgICAgdGhpcy5vbkVuenltZUhpdChmb29kLCAnQU1JTk8gQUNJRFMgUkVBRFkhJywgUEFMRVRURS5wYW5jcmVhc1B1cnBsZSwgMTUwKTtcbiAgICAgICAgICBoaXRBbnlWYWxpZCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH0gZWxzZSBpZiAoZm9vZC5udXRyaWVudCA9PT0gJ3N0YXJjaCcgJiYgZm9vZC5zdGFnZSA9PT0gJ3JhdycpIHtcbiAgICAgICAgICBmb29kLnN0YWdlID0gJ2Fic29yYmFibGUnO1xuICAgICAgICAgIGZvb2Quc3ByaXRlLnNldEZyYW1lKDEpO1xuICAgICAgICAgIHRoaXMub25Fbnp5bWVIaXQoZm9vZCwgJ1BBTkNSRUFUSUMgQU1ZTEFTRSEnLCBQQUxFVFRFLnBhbmNyZWFzUHVycGxlLCA5MCk7XG4gICAgICAgICAgaGl0QW55VmFsaWQgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9IGVsc2UgaWYgKGZvb2QubnV0cmllbnQgPT09ICdwcm90ZWluJyAmJiBmb29kLnN0YWdlID09PSAncmF3Jykge1xuICAgICAgICAgIG1pc21hdGNoUmVhc29uID0gJ05FRURTIFNUT01BQ0ggUEVQU0lOISc7XG4gICAgICAgICAgdGhpcy5mbGFzaEZvb2QoZm9vZCwgUEFMRVRURS53YXJuUmVkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghaGl0QW55VmFsaWQpIHtcbiAgICAgIHNvdW5kLnBsYXkoJ21pc21hdGNoJyk7XG4gICAgICB0aGlzLmNvbWJvID0gMDtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGNhbmRpZGF0ZXNbMF07XG4gICAgICB0aGlzLmZsYXNoRm9vZCh0YXJnZXQsIFBBTEVUVEUud2FyblJlZCk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAoXG4gICAgICAgIHRhcmdldC5zcHJpdGUueCxcbiAgICAgICAgdGFyZ2V0LnNwcml0ZS55IC0gMzgsXG4gICAgICAgIG1pc21hdGNoUmVhc29uIHx8ICdXUk9ORyBFTlpZTUUhJyxcbiAgICAgICAgJyNmY2E1YTUnXG4gICAgICApO1xuICAgICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBvbkVuenltZUhpdChcbiAgICBmb29kOiBGb29kRW50aXR5LFxuICAgIG1zZzogc3RyaW5nLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYmFzZVBvaW50czogbnVtYmVyLFxuICAgIHBsYXlIaXRTZnggPSB0cnVlXG4gICk6IHZvaWQge1xuICAgIGlmIChwbGF5SGl0U2Z4KSBzb3VuZC5wbGF5KCdoaXQnLCAxICsgTWF0aC5taW4odGhpcy5jb21ibywgOCkgKiAwLjAzKTtcbiAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKDE1KTtcblxuICAgIHRoaXMuY29tYm8gKz0gMTtcbiAgICBpZiAodGhpcy5jb21ibyA+IHRoaXMuYmVzdENvbWJvKSB0aGlzLmJlc3RDb21ibyA9IHRoaXMuY29tYm87XG5cbiAgICBjb25zdCBtdWx0ID0gdGhpcy5zdXJnZVRpbWVMZWZ0ID4gMCA/IFNVUkdFX0NPTkZJRy5zY29yZU11bHRpcGxpZXIgOiAxO1xuICAgIGNvbnN0IHB0cyA9IE1hdGgucm91bmQoYmFzZVBvaW50cyAqIG11bHQpO1xuICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgLy8gU2xpZ2h0IHJlc2lkdWUgZmx1c2ggb24gY2xlYW4gaGl0c1xuICAgIHRoaXMuY2xvZ1BlcmNlbnQgPSBNYXRoLm1heCgwLCB0aGlzLmNsb2dQZXJjZW50IC0gMyk7XG5cbiAgICB0aGlzLmZsYXNoRm9vZChmb29kLCAweGZmZmZmZik7XG4gICAgdGhpcy5zcGF3blNwcmF5QnVyc3QoZm9vZC5zcHJpdGUueCwgZm9vZC5zcHJpdGUueSwgY29sb3IsIDEyKTtcbiAgICB0aGlzLnNwYXduUG9wdXAoZm9vZC5zcHJpdGUueCwgZm9vZC5zcHJpdGUueSAtIDM2LCBgJHttc2d9ICske3B0c31gLCAnI2ZlZjA4YScpO1xuICAgIHRoaXMudXBkYXRlRm9vZEJ1YmJsZShmb29kKTtcblxuICAgIC8vIFBvcCBhbmltYXRpb24gb24gZm9vZCBzcHJpdGVcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZm9vZC5zcHJpdGUsXG4gICAgICBzY2FsZVg6IGZvb2QuYmFzZVNjYWxlICogMS4yNCxcbiAgICAgIHNjYWxlWTogZm9vZC5iYXNlU2NhbGUgKiAxLjI0LFxuICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnQmFjay5PdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gVHJpZ2dlciBFbnp5bWUgU3VyZ2Ugb24gY29tYm8gbWlsZXN0b25lIVxuICAgIGlmICh0aGlzLmNvbWJvID4gMCAmJiB0aGlzLmNvbWJvICUgU1VSR0VfQ09ORklHLmNvbWJvVGhyZXNob2xkID09PSAwKSB7XG4gICAgICB0aGlzLmFjdGl2YXRlRW56eW1lU3VyZ2UoKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlRW56eW1lU3VyZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdXJnZVRpbWVMZWZ0ID0gU1VSR0VfQ09ORklHLmR1cmF0aW9uU2VjO1xuICAgIHNvdW5kLnBsYXkoJ2NvbWJvJyk7XG4gICAgLy8gSW5zdGFudCByZWZpbGwgb2YgYWxsIHNwcmF5ZXIgdGFua3MhXG4gICAgZm9yIChjb25zdCBpZCBvZiBTVEFUSU9OX09SREVSKSB7XG4gICAgICB0aGlzLnN0YXRpb25UYW5rW2lkXSA9IDEwMDtcbiAgICB9XG4gICAgLy8gQ2xlYXIgc29tZSBjbG9nIHJlc2lkdWUhXG4gICAgdGhpcy5jbG9nUGVyY2VudCA9IE1hdGgubWF4KDAsIHRoaXMuY2xvZ1BlcmNlbnQgLSAxNSk7XG4gICAgaWYgKHRoaXMucmVzaWR1ZXMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5yZXNpZHVlcy5zcGxpY2UoMCwgTWF0aC5taW4oMiwgdGhpcy5yZXNpZHVlcy5sZW5ndGgpKTtcbiAgICB9XG4gICAgdGhpcy5zZXRCb251c1ZpbGxpVmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnNob3dXYXZlQmFubmVyKFxuICAgICAgJ0VOWllNRSBTVVJHRSEgMnggU0NPUkUnLFxuICAgICAgJ1NwZWVkIEJvb3N0ICsgRXh0cmEgQm9udXMgVmlsbGkgKyBJbnN0YW50IFRhbmsgUmVmaWxsISdcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRCb251c1ZpbGxpVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmJvbnVzVmlsbGlTcHJpdGVzKSB7XG4gICAgICBzcC5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmxhc2hGb29kKGZvb2Q6IEZvb2RFbnRpdHksIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb29kLnNwcml0ZS5zZXRUaW50KGNvbG9yKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgIGZvb2QuZmxhc2hUaW1lciA9IDAuMTY7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUG9wdXAoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVYID0gUGhhc2VyLk1hdGguQ2xhbXAoeCwgMTEwLCBNYXRoLm1heCgxMTAsIHRoaXMudmlld1cgLSAxMTApKTtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGQudGV4dChzYWZlWCwgeSwgdGV4dCwge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogdGhpcy5pc0NvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcsXG4gICAgICBjb2xvcixcbiAgICAgIHN0cm9rZTogJyMyYjE2MjMnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHsgdGV4dDogdCwgdnk6IC00NiwgbGlmZTogMC45NSwgbWF4TGlmZTogMC45NSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcHJheUJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig0MCwgMTU1KTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgcmFkaXVzOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMywgNi41KSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBsaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4yOCwgMC41MiksXG4gICAgICAgIG1heExpZmU6IDAuNTIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEVmZmVjdGl2ZUJlbHRTcGVlZCgpOiBudW1iZXIge1xuICAgIGNvbnN0IGJhc2VTcGVlZCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZydcbiAgICAgID8gKFdBVkVTW3RoaXMud2F2ZUluZGV4XT8uYmVsdFNwZWVkID8/IDAuMDkpXG4gICAgICA6IDAuMDY1O1xuICAgIGNvbnN0IGNsb2dTbG93ZG93biA9IDEgLSAodGhpcy5jbG9nUGVyY2VudCAvIDEwMCkgKiAwLjQ1O1xuICAgIGNvbnN0IHN1cmdlQm9vc3QgPSB0aGlzLnN1cmdlVGltZUxlZnQgPiAwID8gU1VSR0VfQ09ORklHLnNwZWVkTXVsdGlwbGllciA6IDEuMDtcbiAgICByZXR1cm4gYmFzZVNwZWVkICogY2xvZ1Nsb3dkb3duICogc3VyZ2VCb29zdDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWJzb3JwdGlvblBlcmNlbnQoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5udXRyaWVudHNUb3RhbEZpbmlzaGVkID09PSAwKSByZXR1cm4gMDtcbiAgICByZXR1cm4gTWF0aC5yb3VuZCgodGhpcy5udXRyaWVudHNBYnNvcmJlZCAvIHRoaXMubnV0cmllbnRzVG90YWxGaW5pc2hlZCkgKiAxMDApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRUZXh0cygpOiB2b2lkIHtcbiAgICBjb25zdCB3YXZlTnVtID0gTWF0aC5taW4odGhpcy53YXZlSW5kZXggKyAxLCBXQVZFUy5sZW5ndGgpO1xuICAgIHRoaXMuaHVkV2F2ZVRleHQuc2V0VGV4dChgV0FWRSAke3dhdmVOdW19LyR7V0FWRVMubGVuZ3RofWApO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLmh1ZEFic29yYlRleHQuc2V0VGV4dChgTlVUUklFTlRTICR7dGhpcy5nZXRBYnNvcnB0aW9uUGVyY2VudCgpfSVgKTtcbiAgICBpZiAodGhpcy5zdXJnZVRpbWVMZWZ0ID4gMCkge1xuICAgICAgdGhpcy5odWRDb21ib1RleHQuc2V0VGV4dChgU1VSR0UgJHt0aGlzLnN1cmdlVGltZUxlZnQudG9GaXhlZCgxKX1zIWApO1xuICAgICAgdGhpcy5odWRDb21ib1RleHQuc2V0Q29sb3IoJyNmZGUwNDcnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRDb21ib1RleHQuc2V0VGV4dChgQ09NQk8geCR7dGhpcy5jb21ib31gKTtcbiAgICAgIHRoaXMuaHVkQ29tYm9UZXh0LnNldENvbG9yKHRoaXMuY29tYm8gPj0gMyA/ICcjZmRlMDQ3JyA6ICcjN2RkM2ZjJyk7XG4gICAgfVxuICAgIHRoaXMuaHVkQ2xvZ1RleHQuc2V0VGV4dChgQ0xPRyAke01hdGgucm91bmQodGhpcy5jbG9nUGVyY2VudCl9JWApO1xuICAgIHRoaXMuaHVkQ2xvZ1RleHQuc2V0Q29sb3IodGhpcy5jbG9nUGVyY2VudCA+PSA0MCA/ICcjZjg3MTcxJyA6ICcjZmNhNWE1Jyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGFNcyAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuXG4gICAgLy8gU2Nyb2xsIGNvbnZleW9yIGJlbHQgc21vb3RobHlcbiAgICBjb25zdCBiZWx0U3BlZWQgPSB0aGlzLmdldEVmZmVjdGl2ZUJlbHRTcGVlZCgpO1xuICAgIGNvbnN0IHB4U3BlZWQgPSBiZWx0U3BlZWQgKiAodGhpcy5iZWx0UmlnaHQgLSB0aGlzLmJlbHRMZWZ0KTtcbiAgICB0aGlzLmJlbHRUaWxlLnRpbGVQb3NpdGlvblggLT0gKHB4U3BlZWQgKiBkdCkgLyB0aGlzLmJlbHRUaWxlLnRpbGVTY2FsZVg7XG5cbiAgICAvLyBBbWJpZW50IGJ1YmJsaW5nIGFtYmVyIGFjaWQgcGFydGljbGVzIG9uIFN0b21hY2ggdmF0XG4gICAgdGhpcy5hY2lkQnViYmxlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuYWNpZEJ1YmJsZVRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuYWNpZEJ1YmJsZVRpbWVyID0gdGhpcy5zdG9tYWNoUGggPD0gU1RPTUFDSF9QSC5vcHRpbWFsTWF4ID8gMC4yNCA6IDAuNjtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5iZWx0VFRvWCgwLjMyNSkgKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTIyLCAyMik7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuYmVsdFkgLSB0aGlzLmJlbHRIICogMC45NiArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTIsIDEyKTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBzeCxcbiAgICAgICAgeTogc3ksXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTEwLCAxMCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTQyLCAtMjIpLFxuICAgICAgICByYWRpdXM6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLCA1LjUpLFxuICAgICAgICBjb2xvcjogdGhpcy5zdG9tYWNoUGggPD0gU1RPTUFDSF9QSC5vcHRpbWFsTWF4ID8gUEFMRVRURS5oY2xBbWJlciA6IDB4OTRhM2I4LFxuICAgICAgICBhbHBoYTogMC45LFxuICAgICAgICBsaWZlOiAwLjU1LFxuICAgICAgICBtYXhMaWZlOiAwLjU1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVGl0bGUgZGVtbyBtb2RlIHNwYXduc1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5kZW1vU3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmRlbW9TcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5mb29kcy5sZW5ndGggPCA0KSB7XG4gICAgICAgIGNvbnN0IHR5cGVzOiBOdXRyaWVudFR5cGVbXSA9IFsnc3RhcmNoJywgJ3Byb3RlaW4nLCAnZmF0J107XG4gICAgICAgIHRoaXMuc3Bhd25Gb29kKHR5cGVzW3RoaXMubmV4dEZvb2RJZCAlIDNdLCB0cnVlLCAwLjAxKTtcbiAgICAgICAgdGhpcy5kZW1vU3Bhd25UaW1lciA9IDIuODtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgZ2FtZXBsYXkgdGltZXJzICYgcHJvZ3Jlc3Npb25cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgLy8gU3RvbWFjaCBwSCBncmFkdWFsbHkgZHJpZnRzIHVwd2FyZCB0b3dhcmQgbmV1dHJhbFxuICAgICAgY29uc3Qgd2F2ZSA9IFdBVkVTW3RoaXMud2F2ZUluZGV4XTtcbiAgICAgIGlmICh3YXZlKSB7XG4gICAgICAgIHRoaXMuc3RvbWFjaFBoID0gTWF0aC5taW4oU1RPTUFDSF9QSC5tYXgsIHRoaXMuc3RvbWFjaFBoICsgd2F2ZS5waERyaWZ0UmF0ZSAqIGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhd1N0b21hY2hQaEdhdWdlKCk7XG5cbiAgICAgIC8vIFJlY2hhcmdlIHNwcmF5ZXIgdGFua3NcbiAgICAgIGZvciAoY29uc3QgaWQgb2YgU1RBVElPTl9PUkRFUikge1xuICAgICAgICBjb25zdCBtZXRhID0gU1RBVElPTlNbaWRdO1xuICAgICAgICBjb25zdCBib29zdCA9IHRoaXMuc3VyZ2VUaW1lTGVmdCA+IDAgPyAyLjIgOiAxLjA7XG4gICAgICAgIHRoaXMuc3RhdGlvblRhbmtbaWRdID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRpb25UYW5rW2lkXSArIG1ldGEudGFua1JlY2hhcmdlUGVyU2VjICogYm9vc3QgKiBkdCk7XG4gICAgICAgIHRoaXMuc3RhdGlvblJlY29pbFtpZF0gPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRpb25SZWNvaWxbaWRdIC0gZHQgKiA1KTtcblxuICAgICAgICBjb25zdCBidG4gPSB0aGlzLmRvY2tCdXR0b25zW2lkXTtcbiAgICAgICAgaWYgKGJ0bikge1xuICAgICAgICAgIGlmIChidG4ucHVsc2VUaW1lciA+IDApIGJ0bi5wdWxzZVRpbWVyID0gTWF0aC5tYXgoMCwgYnRuLnB1bHNlVGltZXIgLSBkdCk7XG4gICAgICAgICAgY29uc3QgdXJnZW50SGNsID0gaWQgPT09ICdoY2wnICYmIHRoaXMuc3RvbWFjaFBoID4gU1RPTUFDSF9QSC5vcHRpbWFsTWF4ICYmIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxMCkgPiAwO1xuICAgICAgICAgIHRoaXMuZHJhd0RvY2tCdXR0b24oYnRuLCBidG4ucHVsc2VUaW1lciA+IDAgfHwgdXJnZW50SGNsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBTdGF0aW9uIHNwcml0ZSByZWNvaWwgc3F1YXNoLXN0cmV0Y2hcbiAgICAgIGNvbnN0IHN0YXRpb25TY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLmJlbHRIICogMS4xNSkgLyAyNTYsIDAuMjgsIDAuNTQpO1xuICAgICAgKFsnbW91dGgnLCAncGVwc2luJywgJ2xpdmVyJywgJ3BhbmNyZWFzJ10gYXMgU3RhdGlvbklkW10pLmZvckVhY2goKGlkKSA9PiB7XG4gICAgICAgIGNvbnN0IHNwID0gdGhpcy5zdGF0aW9uU3ByaXRlc1tpZF07XG4gICAgICAgIGlmICghc3ApIHJldHVybjtcbiAgICAgICAgY29uc3QgciA9IE1hdGgubWF4KHRoaXMuc3RhdGlvblJlY29pbFtpZF0sIGlkID09PSAncGVwc2luJyA/IHRoaXMuc3RhdGlvblJlY29pbC5oY2wgOiAwKTtcbiAgICAgICAgc3Auc2V0U2NhbGUoc3RhdGlvblNjYWxlICogKDEgKyByICogMC4xNCksIHN0YXRpb25TY2FsZSAqICgxIC0gciAqIDAuMTIpKTtcbiAgICAgIH0pO1xuXG4gICAgICAvLyBTdXJnZSB0aW1lclxuICAgICAgaWYgKHRoaXMuc3VyZ2VUaW1lTGVmdCA+IDApIHtcbiAgICAgICAgdGhpcy5zdXJnZVRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5zdXJnZVRpbWVMZWZ0IC0gZHQpO1xuICAgICAgICBpZiAodGhpcy5zdXJnZVRpbWVMZWZ0ID09PSAwKSB7XG4gICAgICAgICAgdGhpcy5zZXRCb251c1ZpbGxpVmlzaWJsZShmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gV2F2ZSBiYW5uZXIgZmFkZVxuICAgICAgaWYgKHRoaXMud2F2ZUJhbm5lclRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLndhdmVCYW5uZXJUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMud2F2ZUJhbm5lclRpbWVyIDw9IDAuNCkge1xuICAgICAgICAgIHRoaXMud2F2ZUJhbm5lckNvbnRhaW5lci5zZXRBbHBoYShNYXRoLm1heCgwLCB0aGlzLndhdmVCYW5uZXJUaW1lciAvIDAuNCkpO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLndhdmVCYW5uZXJUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy53YXZlQmFubmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFNwYXduIG5leHQgaXRlbSBpbiBjdXJyZW50IHdhdmVcbiAgICAgIGlmICh3YXZlICYmIHRoaXMud2F2ZUl0ZW1DdXJzb3IgPCB3YXZlLml0ZW1zLmxlbmd0aCkge1xuICAgICAgICB0aGlzLm5leHRTcGF3blRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5uZXh0U3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICAgICAgY29uc3Qgc3BlYyA9IHdhdmUuaXRlbXNbdGhpcy53YXZlSXRlbUN1cnNvcl07XG4gICAgICAgICAgdGhpcy5zcGF3bkZvb2Qoc3BlYy5udXRyaWVudCwgZmFsc2UsIDAuMDEpO1xuICAgICAgICAgIHRoaXMud2F2ZUl0ZW1DdXJzb3IgKz0gMTtcbiAgICAgICAgICB0aGlzLm5leHRTcGF3blRpbWVyID0gdGhpcy53YXZlSXRlbUN1cnNvciA8IHdhdmUuaXRlbXMubGVuZ3RoXG4gICAgICAgICAgICA/IHdhdmUuaXRlbXNbdGhpcy53YXZlSXRlbUN1cnNvcl0uZGVsYXlcbiAgICAgICAgICAgIDogMi4wO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHdhdmUgJiYgdGhpcy5mb29kcy5maWx0ZXIoKGYpID0+ICFmLmlzRGVtbykubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIEFkdmFuY2Ugd2F2ZSBvciBmaW5pc2ggbWVhbFxuICAgICAgICBpZiAodGhpcy53YXZlSW5kZXggKyAxIDwgV0FWRVMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy53YXZlSW5kZXggKz0gMTtcbiAgICAgICAgICB0aGlzLndhdmVJdGVtQ3Vyc29yID0gMDtcbiAgICAgICAgICBjb25zdCBuZXh0V2F2ZSA9IFdBVkVTW3RoaXMud2F2ZUluZGV4XTtcbiAgICAgICAgICB0aGlzLm5leHRTcGF3blRpbWVyID0gbmV4dFdhdmUuaXRlbXNbMF0uZGVsYXk7XG4gICAgICAgICAgc291bmQucGxheSgnY29tYm8nLCAxLjA1KTtcbiAgICAgICAgICB0aGlzLnNob3dXYXZlQmFubmVyKG5leHRXYXZlLnRpdGxlLCBuZXh0V2F2ZS5zdWJ0aXRsZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5maW5pc2hNZWFsKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgIH1cblxuICAgIC8vIE1vdmUgZm9vZHMgJiBoYW5kbGUgVmlsbGkgLyBDb2xvbiB6b25lc1xuICAgIHRoaXMudXBkYXRlRm9vZHMoZHQsIGJlbHRTcGVlZCk7XG4gICAgdGhpcy5kcmF3UmVzaWR1ZXMoKTtcbiAgICB0aGlzLmRyYXdMb2NrT25SZXRpY2xlcygpO1xuICAgIHRoaXMudXBkYXRlUG9wdXBzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZvb2RzKGR0OiBudW1iZXIsIGJlbHRTcGVlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZm9vZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGYgPSB0aGlzLmZvb2RzW2ldO1xuICAgICAgZi50ICs9IGJlbHRTcGVlZCAqIGR0O1xuICAgICAgY29uc3QgeCA9IHRoaXMuYmVsdFRUb1goZi50KTtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmJlbHRZICsgZi5sYW5lT2Zmc2V0WTtcbiAgICAgIGYuc3ByaXRlLnNldFBvc2l0aW9uKHgsIHkpO1xuXG4gICAgICBpZiAoZi5mbGFzaFRpbWVyID4gMCkge1xuICAgICAgICBmLmZsYXNoVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChmLmZsYXNoVGltZXIgPD0gMCkge1xuICAgICAgICAgIGYuc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEVudGVyaW5nIHN0b21hY2ggc2xpZ2h0bHkgYnVmZmVycy9yYWlzZXMgc3RvbWFjaCBwSFxuICAgICAgaWYgKCFmLmlzRGVtbyAmJiAhZi5lbnRlcmVkU3RvbWFjaCAmJiBmLnQgPj0gU1RBVElPTlMucGVwc2luLmhpdE1pblQpIHtcbiAgICAgICAgZi5lbnRlcmVkU3RvbWFjaCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3RvbWFjaFBoID0gTWF0aC5taW4oU1RPTUFDSF9QSC5tYXgsIHRoaXMuc3RvbWFjaFBoICsgU1RPTUFDSF9QSC5mb29kQnVmZmVyUmlzZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbW8gaXRlbXMgYXV0b21hdGljYWxseSB0cmFuc2Zvcm0gYXMgdGhleSBwYXNzIHpvbmVzIGZvciBleWUgY2FuZHkgb24gVGl0bGUhXG4gICAgICBpZiAoZi5pc0RlbW8pIHtcbiAgICAgICAgaWYgKGYubnV0cmllbnQgPT09ICdzdGFyY2gnICYmIGYuc3RhZ2UgPT09ICdyYXcnICYmIGYudCA+IDAuMTYpIHtcbiAgICAgICAgICBmLnN0YWdlID0gJ2Fic29yYmFibGUnO1xuICAgICAgICAgIGYuc3ByaXRlLnNldEZyYW1lKDEpO1xuICAgICAgICB9IGVsc2UgaWYgKGYubnV0cmllbnQgPT09ICdwcm90ZWluJyAmJiBmLnN0YWdlID09PSAncmF3JyAmJiBmLnQgPiAwLjM0KSB7XG4gICAgICAgICAgZi5zdGFnZSA9ICdwYXJ0aWFsJztcbiAgICAgICAgICBmLnNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICAgICAgfSBlbHNlIGlmIChmLm51dHJpZW50ID09PSAncHJvdGVpbicgJiYgZi5zdGFnZSA9PT0gJ3BhcnRpYWwnICYmIGYudCA+IDAuNjcpIHtcbiAgICAgICAgICBmLnN0YWdlID0gJ2Fic29yYmFibGUnO1xuICAgICAgICAgIGYuc3ByaXRlLnNldEZyYW1lKDIpO1xuICAgICAgICB9IGVsc2UgaWYgKGYubnV0cmllbnQgPT09ICdmYXQnICYmIGYuc3RhZ2UgPT09ICdyYXcnICYmIGYudCA+IDAuNTEpIHtcbiAgICAgICAgICBmLnN0YWdlID0gJ3BhcnRpYWwnO1xuICAgICAgICAgIGYuc3ByaXRlLnNldEZyYW1lKDEpO1xuICAgICAgICB9IGVsc2UgaWYgKGYubnV0cmllbnQgPT09ICdmYXQnICYmIGYuc3RhZ2UgPT09ICdwYXJ0aWFsJyAmJiBmLnQgPiAwLjY3KSB7XG4gICAgICAgICAgZi5zdGFnZSA9ICdhYnNvcmJhYmxlJztcbiAgICAgICAgICBmLnNwcml0ZS5zZXRGcmFtZSgyKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBWaWxsaSBhYnNvcnB0aW9uIHpvbmUgKFNtYWxsIEludGVzdGluZSlcbiAgICAgIGlmICghZi5pc0RlbW8gJiYgIWYuYWJzb3JiZWQgJiYgZi50ID49IDAuODApIHtcbiAgICAgICAgaWYgKGYuc3RhZ2UgPT09ICdhYnNvcmJhYmxlJykge1xuICAgICAgICAgIGYuYWJzb3JiZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMubnV0cmllbnRzQWJzb3JiZWQgKz0gMTtcbiAgICAgICAgICB0aGlzLm51dHJpZW50c1RvdGFsRmluaXNoZWQgKz0gMTtcbiAgICAgICAgICBjb25zdCB2aWxsaU11bHQgPSB0aGlzLnN1cmdlVGltZUxlZnQgPiAwID8gU1VSR0VfQ09ORklHLnZpbGxpQm9udXNNdWx0aXBsaWVyIDogMS4wO1xuICAgICAgICAgIGNvbnN0IHB0cyA9IE1hdGgucm91bmQoMTUwICogdmlsbGlNdWx0KTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICAgICAgICBzb3VuZC5wbGF5KCdhYnNvcmInKTtcbiAgICAgICAgICB0aGlzLnNwYXduU3ByYXlCdXJzdCh4LCB5LCBQQUxFVFRFLnZpbGxpUGluaywgMTQpO1xuICAgICAgICAgIHRoaXMuc3Bhd25Qb3B1cCh4LCB5IC0gMzQsIGBWSUxMSSBBQlNPUkJFRCEgKyR7cHRzfWAsICcjODZlZmFjJyk7XG4gICAgICAgICAgLy8gU2hyaW5rIGludG8gY2xlYW4gbGlnaHQgZmliZXIgdHJhY2UgaGVhZGluZyB0byBjb2xvbiBmb3Igd2F0ZXIgcmVjbGFtYXRpb25cbiAgICAgICAgICBmLnNwcml0ZS5zZXRBbHBoYSgwLjQ1KS5zZXRTY2FsZShmLmJhc2VTY2FsZSAqIDAuNTUpO1xuICAgICAgICAgIGYuYnViYmxlQmcuY2xlYXIoKTtcbiAgICAgICAgICBmLmJ1YmJsZVRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoIWYuY2xvZ2dlZCAmJiBmLnQgPj0gMC44Mikge1xuICAgICAgICAgIC8vIE1pc3NlZCBkaWdlc3Rpb24hIFN0aWNreSByZXNpZHVlICsgcmVkdWNlZCBhYnNvcnB0aW9uXG4gICAgICAgICAgZi5jbG9nZ2VkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLm51dHJpZW50c1RvdGFsRmluaXNoZWQgKz0gMTtcbiAgICAgICAgICB0aGlzLmNvbWJvID0gMDtcbiAgICAgICAgICB0aGlzLmNsb2dQZXJjZW50ID0gTWF0aC5taW4oODUsIHRoaXMuY2xvZ1BlcmNlbnQgKyAxNik7XG4gICAgICAgICAgaWYgKHRoaXMucmVzaWR1ZXMubGVuZ3RoIDwgMTApIHtcbiAgICAgICAgICAgIHRoaXMucmVzaWR1ZXMucHVzaCh7XG4gICAgICAgICAgICAgIHQ6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjc1LCAwLjk0KSxcbiAgICAgICAgICAgICAgb2Zmc2V0WTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC10aGlzLmJlbHRIICogMC4yOCwgdGhpcy5iZWx0SCAqIDAuMjgpLFxuICAgICAgICAgICAgICByYWRpdXM6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig4LCAxNSksXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc291bmQucGxheSgnbWlzbWF0Y2gnLCAwLjgpO1xuICAgICAgICAgIHRoaXMuZmxhc2hGb29kKGYsIFBBTEVUVEUud2FyblJlZCk7XG4gICAgICAgICAgdGhpcy5zcGF3blBvcHVwKHgsIHkgLSAzNCwgJ1VORElHRVNURUQhIENPTE9OIENMT0chJywgJyNmODcxNzEnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDb2xvbiB3YXRlciByZWNsYW1hdGlvbiB6b25lXG4gICAgICBpZiAoIWYuaXNEZW1vICYmICFmLndhdGVyUmVjbGFpbWVkICYmIGYudCA+PSAwLjkyKSB7XG4gICAgICAgIGYud2F0ZXJSZWNsYWltZWQgPSB0cnVlO1xuICAgICAgICBpZiAoZi5hYnNvcmJlZCkge1xuICAgICAgICAgIHRoaXMud2F0ZXJSZWNsYWltZWQgKz0gMTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgICAgICAgIHNvdW5kLnBsYXkoJ3dhdGVyJyk7XG4gICAgICAgICAgdGhpcy5zcGF3blNwcmF5QnVyc3QoeCwgeSAtIDE2LCBQQUxFVFRFLmNvbG9uQXF1YSwgMTApO1xuICAgICAgICAgIHRoaXMuc3Bhd25Qb3B1cCh4LCB5IC0gMjgsICdIMk8gUkVDTEFJTUVEISArNTAnLCAnIzY3ZThmOScpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghZi5hYnNvcmJlZCkge1xuICAgICAgICB0aGlzLnVwZGF0ZUZvb2RCdWJibGUoZik7XG4gICAgICB9XG5cbiAgICAgIC8vIEV4aXQgY29udmV5b3JcbiAgICAgIGlmIChmLnQgPj0gMS4wMikge1xuICAgICAgICBmLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIGYuYnViYmxlQmcuZGVzdHJveSgpO1xuICAgICAgICBmLmJ1YmJsZVRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZvb2RzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSZXNpZHVlcygpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2lkdWVHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5jbG9nUGVyY2VudCA8PSAwIHx8IHRoaXMucmVzaWR1ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmVzaWR1ZXMpIHtcbiAgICAgIGNvbnN0IHJ4ID0gdGhpcy5iZWx0VFRvWChyLnQpO1xuICAgICAgY29uc3QgcnkgPSB0aGlzLmJlbHRZICsgci5vZmZzZXRZO1xuICAgICAgdGhpcy5yZXNpZHVlR2Z4LmZpbGxTdHlsZShQQUxFVFRFLnJlc2lkdWVCcm93biwgMC43Mik7XG4gICAgICB0aGlzLnJlc2lkdWVHZnguZmlsbENpcmNsZShyeCwgcnksIHIucmFkaXVzKTtcbiAgICAgIHRoaXMucmVzaWR1ZUdmeC5maWxsU3R5bGUoMHhiNDUzMDksIDAuNTUpO1xuICAgICAgdGhpcy5yZXNpZHVlR2Z4LmZpbGxDaXJjbGUocnggLSByLnJhZGl1cyAqIDAuMjUsIHJ5IC0gci5yYWRpdXMgKiAwLjI1LCByLnJhZGl1cyAqIDAuNDUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xvY2tPblJldGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucmV0aWNsZUdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMTIpICogMC4wODtcbiAgICBjb25zdCBoYWxmID0gTWF0aC5yb3VuZCh0aGlzLmJlbHRIICogMC4zOCAqIHB1bHNlKTtcbiAgICBjb25zdCBhcm0gPSAxMDtcblxuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZvb2RzKSB7XG4gICAgICBpZiAoZi5pc0RlbW8gfHwgZi5hYnNvcmJlZCkgY29udGludWU7XG4gICAgICBjb25zdCBuZWVkZWQgPSB0aGlzLmdldE5lZWRlZFN0YXRpb24oZik7XG4gICAgICBpZiAoIW5lZWRlZCkgY29udGludWU7XG4gICAgICBjb25zdCBtZXRhID0gU1RBVElPTlNbbmVlZGVkXTtcbiAgICAgIGlmIChmLnQgPCBtZXRhLmhpdE1pblQgfHwgZi50ID4gbWV0YS5oaXRNYXhUKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgY3ggPSBmLnNwcml0ZS54O1xuICAgICAgY29uc3QgY3kgPSBmLnNwcml0ZS55O1xuICAgICAgY29uc3QgY29sID0gbmVlZGVkID09PSAncGVwc2luJyAmJiB0aGlzLnN0b21hY2hQaCA+IFNUT01BQ0hfUEgub3B0aW1hbE1heFxuICAgICAgICA/IFBBTEVUVEUuaGNsQW1iZXJcbiAgICAgICAgOiBtZXRhLmNvbG9yO1xuXG4gICAgICB0aGlzLnJldGljbGVHZngubGluZVN0eWxlKDMsIGNvbCwgMC45NSk7XG4gICAgICAvLyA0IG1lY2hhbmljYWwgbG9jay1vbiBjb3JuZXIgYnJhY2tldHNcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgIC8vIFRvcC1sZWZ0XG4gICAgICB0aGlzLnJldGljbGVHZngubW92ZVRvKGN4IC0gaGFsZiwgY3kgLSBoYWxmICsgYXJtKTtcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5saW5lVG8oY3ggLSBoYWxmLCBjeSAtIGhhbGYpO1xuICAgICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVUbyhjeCAtIGhhbGYgKyBhcm0sIGN5IC0gaGFsZik7XG4gICAgICAvLyBUb3AtcmlnaHRcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5tb3ZlVG8oY3ggKyBoYWxmIC0gYXJtLCBjeSAtIGhhbGYpO1xuICAgICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVUbyhjeCArIGhhbGYsIGN5IC0gaGFsZik7XG4gICAgICB0aGlzLnJldGljbGVHZngubGluZVRvKGN4ICsgaGFsZiwgY3kgLSBoYWxmICsgYXJtKTtcbiAgICAgIC8vIEJvdHRvbS1yaWdodFxuICAgICAgdGhpcy5yZXRpY2xlR2Z4Lm1vdmVUbyhjeCArIGhhbGYsIGN5ICsgaGFsZiAtIGFybSk7XG4gICAgICB0aGlzLnJldGljbGVHZngubGluZVRvKGN4ICsgaGFsZiwgY3kgKyBoYWxmKTtcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5saW5lVG8oY3ggKyBoYWxmIC0gYXJtLCBjeSArIGhhbGYpO1xuICAgICAgLy8gQm90dG9tLWxlZnRcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5tb3ZlVG8oY3ggLSBoYWxmICsgYXJtLCBjeSArIGhhbGYpO1xuICAgICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVUbyhjeCAtIGhhbGYsIGN5ICsgaGFsZik7XG4gICAgICB0aGlzLnJldGljbGVHZngubGluZVRvKGN4IC0gaGFsZiwgY3kgKyBoYWxmIC0gYXJtKTtcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQb3B1cHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBvcHVwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucG9wdXBzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgcC50ZXh0LnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC50ZXh0LnNldEFscGhhKFBoYXNlci5NYXRoLkNsYW1wKHAubGlmZSAvIChwLm1heExpZmUgKiAwLjQ1KSwgMCwgMSkpO1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHAudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucG9wdXBzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYXJ0aWNsZUdmeC5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnggKj0gMC45NDtcbiAgICAgIHAudnkgKj0gMC45NDtcbiAgICAgIGNvbnN0IGEgPSBQaGFzZXIuTWF0aC5DbGFtcChwLmxpZmUgLyBwLm1heExpZmUsIDAsIDEpICogcC5hbHBoYTtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFN0eWxlKHAuY29sb3IsIGEpO1xuICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hNZWFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBzb3VuZC5wbGF5KCdjb21ibycsIDEuMSk7XG4gICAgdGhpcy5yZWJ1aWxkU3VtbWFyeU92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpOiBib29sZWFuID0+IEJvb2xlYW4ocHJlc3NlZFtpZHhdICYmICF0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1tpZHhdKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSB7XG4gICAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhcnRNZWFsKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMikpIHRoaXMudHJpZ2dlclN0YXRpb24oJ21vdXRoJyk7ICAgIC8vIFhcbiAgICAgIGlmIChqdXN0UHJlc3NlZCg0KSB8fCBqdXN0UHJlc3NlZCg1KSkgdGhpcy50cmlnZ2VyU3RhdGlvbignaGNsJyk7IC8vIExCL1JCXG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkpIHRoaXMudHJpZ2dlclN0YXRpb24oJ3BlcHNpbicpOyAgIC8vIEFcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgxKSkgdGhpcy50cmlnZ2VyU3RhdGlvbignbGl2ZXInKTsgICAgLy8gQlxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDMpKSB0aGlzLnRyaWdnZXJTdGF0aW9uKCdwYW5jcmVhcycpOyAvLyBZXG4gICAgfVxuICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zID0gcHJlc3NlZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHRvdGFsSXRlbXMgPSBXQVZFUy5yZWR1Y2UoKGFjYywgdykgPT4gYWNjICsgdy5pdGVtcy5sZW5ndGgsIDApO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHdhdmU6IHRoaXMud2F2ZUluZGV4ICsgMSxcbiAgICAgIHRvdGFsV2F2ZXM6IFdBVkVTLmxlbmd0aCxcbiAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgYmVzdENvbWJvOiB0aGlzLmJlc3RDb21ibyxcbiAgICAgIHN0b21hY2hQaDogTnVtYmVyKHRoaXMuc3RvbWFjaFBoLnRvRml4ZWQoMikpLFxuICAgICAgY2xvZ1BlcmNlbnQ6IE1hdGgucm91bmQodGhpcy5jbG9nUGVyY2VudCksXG4gICAgICBhYnNvcnB0aW9uUGVyY2VudDogdGhpcy5nZXRBYnNvcnB0aW9uUGVyY2VudCgpLFxuICAgICAgd2F0ZXJSZWNsYWltZWQ6IHRoaXMud2F0ZXJSZWNsYWltZWQsXG4gICAgICBzdXJnZUFjdGl2ZTogdGhpcy5zdXJnZVRpbWVMZWZ0ID4gMCxcbiAgICAgIHN1cmdlVGltZUxlZnQ6IE51bWJlcih0aGlzLnN1cmdlVGltZUxlZnQudG9GaXhlZCgyKSksXG4gICAgICBtdXRlZDogc291bmQuaXNNdXRlZCgpLFxuICAgICAgaXRlbXNQcm9jZXNzZWQ6IHRoaXMubnV0cmllbnRzVG90YWxGaW5pc2hlZCxcbiAgICAgIHRvdGFsSXRlbXMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogdGhpcy5hY3RpdmVTdGF0aW9uID8gTWF0aC5yb3VuZCh0aGlzLmJlbHRUVG9YKFNUQVRJT05TW3RoaXMuYWN0aXZlU3RhdGlvbl0uYmVsdFQpKSA6IE1hdGgucm91bmQodGhpcy52aWV3VyAvIDIpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuYmVsdFkpLFxuICAgICAgICBhY3RpdmVTdGF0aW9uOiB0aGlzLmFjdGl2ZVN0YXRpb24sXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRNZWFsKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0TWVhbCgpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJTdGF0aW9uKGlkOiBTdGF0aW9uSWQpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHNlbGYudHJpZ2dlclN0YXRpb24oaWQpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0VaLE1BQU0sVUFBVTtBQUFBLElBQ3JCLFFBQVE7QUFBQSxJQUNSLFNBQVM7QUFBQSxJQUNULFlBQVk7QUFBQSxJQUNaLE9BQU87QUFBQSxJQUNQLFVBQVU7QUFBQSxJQUNWLFdBQVc7QUFBQSxJQUNYLGdCQUFnQjtBQUFBLElBQ2hCLE1BQU07QUFBQSxJQUNOLFNBQVM7QUFBQSxJQUNULFdBQVc7QUFBQSxJQUNYLGNBQWM7QUFBQSxJQUNkLFVBQVU7QUFBQSxJQUNWLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUNiLGdCQUFnQjtBQUFBLElBQ2hCLFlBQVk7QUFBQSxJQUNaLGVBQWU7QUFBQSxJQUNmLGdCQUFnQjtBQUFBLElBQ2hCLG1CQUFtQjtBQUFBLElBQ25CLFdBQVc7QUFBQSxJQUNYLGNBQWM7QUFBQSxJQUNkLFdBQVc7QUFBQSxJQUNYLGNBQWM7QUFBQSxJQUNkLFdBQVc7QUFBQSxJQUNYLGNBQWM7QUFBQSxJQUNkLFNBQVM7QUFBQSxJQUNULFlBQVk7QUFBQSxJQUNaLGNBQWM7QUFBQSxFQUNoQjtBQUVPLE1BQU0sYUFBYTtBQUFBLElBQ3hCLGFBQWE7QUFBQSxJQUNiLFdBQVc7QUFBQSxJQUNYLGFBQWE7QUFBQSxJQUNiLFdBQVc7QUFBQSxFQUNiO0FBRU8sTUFBTSxhQUFhO0FBQUEsSUFDeEIsS0FBSztBQUFBLElBQ0wsS0FBSztBQUFBLElBQ0wsWUFBWTtBQUFBLElBQ1osT0FBTztBQUFBLElBQ1AsU0FBUztBQUFBLElBQ1QsZ0JBQWdCO0FBQUEsRUFDbEI7QUFFTyxNQUFNLGVBQWU7QUFBQSxJQUMxQixnQkFBZ0I7QUFBQSxJQUNoQixhQUFhO0FBQUEsSUFDYixpQkFBaUI7QUFBQSxJQUNqQixpQkFBaUI7QUFBQSxJQUNqQixzQkFBc0I7QUFBQSxFQUN4QjtBQUVPLE1BQU0sV0FBMkM7QUFBQSxJQUN0RCxPQUFPO0FBQUEsTUFDTCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxPQUFPLFFBQVE7QUFBQSxNQUNmLFVBQVUsUUFBUTtBQUFBLE1BQ2xCLE9BQU87QUFBQSxNQUNQLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxLQUFLO0FBQUEsTUFDSCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxPQUFPLFFBQVE7QUFBQSxNQUNmLFVBQVUsUUFBUTtBQUFBLE1BQ2xCLE9BQU87QUFBQSxNQUNQLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxPQUFPLFFBQVE7QUFBQSxNQUNmLFVBQVUsUUFBUTtBQUFBLE1BQ2xCLE9BQU87QUFBQSxNQUNQLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxPQUFPO0FBQUEsTUFDTCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxPQUFPLFFBQVE7QUFBQSxNQUNmLFVBQVUsUUFBUTtBQUFBLE1BQ2xCLE9BQU87QUFBQSxNQUNQLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxVQUFVO0FBQUEsTUFDUixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxPQUFPLFFBQVE7QUFBQSxNQUNmLFVBQVUsUUFBUTtBQUFBLE1BQ2xCLE9BQU87QUFBQSxNQUNQLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLG9CQUFvQjtBQUFBLE1BQ3BCLFNBQVM7QUFBQSxJQUNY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QUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQU0sU0FBdUM7QUFBQSxJQUMzQyxNQUFNLGVBQUFBLFFBQU87QUFBQSxJQUNiLFFBQVE7QUFBQSxJQUNSLGlCQUFpQixRQUFRO0FBQUEsSUFDekIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLElBQ2pCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULFVBQVUsQ0FBQyxTQUFzQjtBQUMvQix1Q0FBK0IsSUFBSTtBQUNuQyxjQUFNLFNBQVMsS0FBSztBQUNwQixZQUFJLFFBQVE7QUFDVixpQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxjQUFFLGVBQWU7QUFBQSxVQUNuQixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxTQUFTO0FBQUEsRUFDOUI7QUFFQSxNQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJzeCIsICJQaGFzZXIiXQp9Cg==
