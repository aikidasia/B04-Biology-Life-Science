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

  // ../tmp/pf-build-phaser-shim-oSw7cW/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-oSw7cW/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.58,
        muteStorageKey: "kelp_cascade_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load({
          bgm: "assets/audio/kelp_theme.mp3",
          splash: "assets/audio/sfx_splash.wav",
          otter: "assets/audio/sfx_otter.wav",
          sonar: "assets/audio/sfx_sonar.wav",
          spore: "assets/audio/sfx_spore.wav",
          urchin: "assets/audio/sfx_urchin.wav",
          kelp: "assets/audio/sfx_kelp.wav",
          grant: "assets/audio/sfx_grant.wav",
          storm: "assets/audio/sfx_storm.wav",
          click: "assets/audio/sfx_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
      }
    }
    play(key, opts) {
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.65,
        rate: opts?.rate ?? 1,
        jitter: opts?.jitter ?? 0.06
      });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/config.ts
  var WORLD_WIDTH = 1800;
  var WORLD_HEIGHT = 1200;
  var TOTAL_YEARS = 5;
  var YEAR_DURATION_SEC = 32;
  var BASE_COOLDOWNS = {
    otter: 4.2,
    drone: 5.5,
    sonar: 4
  };
  function createDefaultModifiers() {
    return {
      skiffSpeedMult: 1,
      ottersPerDeploy: 1,
      otterSpeedMult: 1,
      otterCooldownMult: 1,
      droneDurationBonus: 0,
      droneRadiusMult: 1,
      kelpGrowthMult: 1,
      stormResistance: 0,
      sonarRadiusMult: 1,
      sonarBoostDuration: 5.5,
      weedClearRadius: 72,
      fishSpawnBonus: 0
    };
  }
  var UPGRADE_POOL = [
    {
      id: "otter_pod",
      tag: "Keystone Grant",
      name: "Bonded Otter Pairs",
      description: "Release +1 additional sea otter on every deployment to collapse urchin barrens twice as fast.",
      apply: (m) => {
        m.ottersPerDeploy += 1;
      }
    },
    {
      id: "otter_forage",
      tag: "Marine Biology",
      name: "Kelp-Rafting Instinct",
      description: "Sea otters swim and forage 35% faster, and otter release cooldown drops by 20%.",
      apply: (m) => {
        m.otterSpeedMult *= 1.35;
        m.otterCooldownMult *= 0.8;
      }
    },
    {
      id: "hydro_skiff",
      tag: "Survey Vessel",
      name: "Hydro-Jet Skiff Hull",
      description: "Boost survey skiff speed by 28% and widen your wake to clear invasive weeds effortlessly.",
      apply: (m) => {
        m.skiffSpeedMult *= 1.28;
        m.weedClearRadius += 42;
      }
    },
    {
      id: "resilient_spores",
      tag: "Botany Grant",
      name: "Golden Spore Cultures",
      description: "Spore Drones last +4s longer, cover 35% more reef rock, and boost kelp regrowth by 35%.",
      apply: (m) => {
        m.droneDurationBonus += 4;
        m.droneRadiusMult *= 1.35;
        m.kelpGrowthMult *= 1.35;
      }
    },
    {
      id: "storm_anchors",
      tag: "Coastal Engineering",
      name: "Storm-Break Holdfasts",
      description: "Reinforced kelp holdfasts resist 65% of Storm Surge damage and regrow 20% faster.",
      apply: (m) => {
        m.stormResistance = Math.min(0.75, m.stormResistance + 0.65);
        m.kelpGrowthMult *= 1.2;
      }
    },
    {
      id: "deep_sonar",
      tag: "Acoustic Array",
      name: "Wide-Band Sonar Array",
      description: "Sonar Ping reaches 45% farther, stuns urchins longer, and boosts otter foraging for +3s.",
      apply: (m) => {
        m.sonarRadiusMult *= 1.45;
        m.sonarBoostDuration += 3;
      }
    },
    {
      id: "nursery_corridor",
      tag: "Habitat Reserve",
      name: "Fish Nursery Sanctuary",
      description: "Lush kelp beds attract +40% more Pacific rockfish schools and accelerate carbon capture.",
      apply: (m) => {
        m.fishSpawnBonus += 0.4;
        m.kelpGrowthMult *= 1.15;
      }
    }
  ];
  var REEF_LAYOUT = [
    { x: 320, y: 270, radius: 96, initialKelp: 0.12 },
    { x: 640, y: 220, radius: 105, initialKelp: 0.35 },
    { x: 960, y: 250, radius: 100, initialKelp: 0.08 },
    { x: 1290, y: 230, radius: 104, initialKelp: 0.22 },
    { x: 1540, y: 310, radius: 95, initialKelp: 0.06 },
    { x: 250, y: 580, radius: 102, initialKelp: 0.05 },
    { x: 560, y: 510, radius: 112, initialKelp: 0.55 },
    { x: 900, y: 570, radius: 115, initialKelp: 0.14 },
    { x: 1210, y: 520, radius: 108, initialKelp: 0.42 },
    { x: 1530, y: 610, radius: 98, initialKelp: 0.08 },
    { x: 340, y: 920, radius: 100, initialKelp: 0.1 },
    { x: 660, y: 890, radius: 106, initialKelp: 0.28 },
    { x: 970, y: 950, radius: 110, initialKelp: 0.06 },
    { x: 1300, y: 900, radius: 104, initialKelp: 0.18 },
    { x: 1550, y: 940, radius: 94, initialKelp: 0.04 }
  ];

  // src/ui.ts
  var GameUI = class {
    callbacks;
    isCoarsePointer = false;
    // DOM refs
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    modalOverlay = document.getElementById("modal-overlay");
    hudYear = document.getElementById("hud-year");
    hudYearBar = document.getElementById("hud-year-bar");
    hudKelp = document.getElementById("hud-kelp");
    hudUrchins = document.getElementById("hud-urchins");
    hudOtters = document.getElementById("hud-otters");
    hudFish = document.getElementById("hud-fish");
    hudCarbon = document.getElementById("hud-carbon");
    hudObjectiveText = document.getElementById("hud-objective-text");
    hazardBanner = document.getElementById("hazard-banner");
    btnStart = document.getElementById("btn-start");
    btnMute = document.getElementById("btn-mute");
    btnPause = document.getElementById("btn-pause");
    btnModalNext = document.getElementById("btn-modal-next");
    titleHint = document.getElementById("title-controls-hint");
    modalTitle = document.getElementById("modal-title");
    modalInsight = document.getElementById("modal-insight");
    modalBadge = document.getElementById("modal-badge");
    chartYearSpan = document.getElementById("chart-year-span");
    snapshotStatus = document.getElementById("snapshot-status");
    snapshotImg = document.getElementById("snapshot-img");
    summaryMetrics = document.getElementById("summary-metrics");
    grantsSection = document.getElementById("grants-section");
    grantsHeading = document.getElementById("grants-heading");
    grantsGrid = document.getElementById("grants-grid");
    timelineCanvas = document.getElementById("timeline-canvas");
    toolBtns;
    toolCdBars;
    toolSubs;
    selectedUpgradeId;
    isFinalSummary = false;
    chartAnimRaf = 0;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.toolBtns = {
        otter: document.getElementById("tool-otter"),
        drone: document.getElementById("tool-drone"),
        sonar: document.getElementById("tool-sonar")
      };
      this.toolCdBars = {
        otter: document.getElementById("cd-otter"),
        drone: document.getElementById("cd-drone"),
        sonar: document.getElementById("cd-sonar")
      };
      this.toolSubs = {
        otter: document.getElementById("tool-otter-sub"),
        drone: document.getElementById("tool-drone-sub"),
        sonar: document.getElementById("tool-sonar-sub")
      };
      if (this.isCoarsePointer) {
        this.titleHint.textContent = "Touch & drag water to steer skiff \xB7 Tap a tool button to deploy at your skiff";
      }
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onStart();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.callbacks.onStart();
        }
      });
      this.btnMute.addEventListener("click", (e) => {
        e.stopPropagation();
        const muted = this.callbacks.onToggleMute();
        this.setMuteLabel(muted);
      });
      this.btnPause.addEventListener("click", (e) => {
        e.stopPropagation();
        const paused = this.callbacks.onTogglePause();
        this.setPauseLabel(paused);
      });
      ["otter", "drone", "sonar"].forEach((tool) => {
        this.toolBtns[tool].addEventListener("click", (e) => {
          e.stopPropagation();
          const alreadyActive = this.toolBtns[tool].classList.contains("active");
          this.callbacks.onSelectTool(tool, this.isCoarsePointer || alreadyActive);
        });
      });
      this.btnModalNext.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this.isFinalSummary) {
          this.callbacks.onPlayAgain();
        } else {
          this.callbacks.onAdvanceYear(this.selectedUpgradeId);
        }
      });
    }
    setStartReady(ready) {
      this.btnStart.disabled = !ready;
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
    }
    setPauseLabel(paused) {
      this.btnPause.textContent = paused ? "RESUME" : "PAUSE";
    }
    showTitle() {
      this.cancelChartAnim();
      this.titleOverlay.classList.remove("hidden");
      this.uiLayer.classList.add("hidden");
      this.modalOverlay.classList.add("hidden");
    }
    showPlaying() {
      this.cancelChartAnim();
      this.titleOverlay.classList.add("hidden");
      this.modalOverlay.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
      this.setPauseLabel(false);
    }
    updateHud(stats) {
      this.hudYear.textContent = `Year ${stats.year} / ${TOTAL_YEARS}`;
      this.hudYearBar.style.width = `${Math.round(stats.yearProgress * 100)}%`;
      this.hudKelp.textContent = `${Math.round(stats.kelpPct)}%`;
      this.hudUrchins.textContent = `${stats.urchins}`;
      this.hudOtters.textContent = `${stats.otters}`;
      this.hudFish.textContent = `${stats.fish}`;
      this.hudCarbon.textContent = `${Math.round(stats.carbonTons)}t`;
      ["otter", "drone", "sonar"].forEach((tool) => {
        const btn = this.toolBtns[tool];
        btn.classList.toggle("active", stats.activeTool === tool);
        const cd = stats.cooldowns[tool];
        btn.classList.toggle("on-cooldown", cd > 0.01);
        this.toolCdBars[tool].style.width = `${Math.round(cd * 100)}%`;
      });
      this.toolSubs.otter.textContent = stats.cooldowns.otter > 0 ? "Recharging..." : "Release pod";
      this.toolSubs.drone.textContent = stats.cooldowns.drone > 0 ? "Recharging..." : "Reseed rock";
      this.toolSubs.sonar.textContent = stats.cooldowns.sonar > 0 ? "Recharging..." : "Track & boost";
      if (stats.activeHazard !== "none" && stats.hazardLabel) {
        this.hazardBanner.textContent = stats.hazardLabel;
        this.hazardBanner.classList.remove("hidden", "positive");
      } else if (stats.kelpPct >= 75) {
        this.hazardBanner.textContent = "Thriving Canopy! Fish nurseries & carbon capture surging.";
        this.hazardBanner.classList.remove("hidden");
        this.hazardBanner.classList.add("positive");
      } else {
        this.hazardBanner.classList.add("hidden");
      }
      if (stats.otters < 2) {
        this.hudObjectiveText.textContent = "Release Sea Otters near purple urchin barrens to break grazing pressure.";
      } else if (stats.invasiveCount > 2) {
        this.hudObjectiveText.textContent = "Drive through reddish invasive weeds or deploy a Spore Drone to clear them.";
      } else if (stats.urchins > 28) {
        this.hudObjectiveText.textContent = "Use Sonar Ping (3) to locate dense urchin clusters and boost nearby otters.";
      } else if (stats.kelpPct < 60) {
        this.hudObjectiveText.textContent = "Deploy Spore Drones (2) over bare reef rock to accelerate giant kelp regrowth.";
      } else {
        this.hudObjectiveText.textContent = "Protect the rebounding canopy from storms and watch fish nurseries flourish!";
      }
    }
    showYearSummary(history, upgrades, isFinal) {
      this.isFinalSummary = isFinal;
      const latest = history[history.length - 1];
      this.uiLayer.classList.add("hidden");
      this.modalOverlay.classList.remove("hidden");
      if (isFinal) {
        const grade = latest.kelpPct >= 78 ? "S \xB7 Thriving Sanctuary" : latest.kelpPct >= 58 ? "A \xB7 Restored Forest" : latest.kelpPct >= 38 ? "B \xB7 Recovering Reef" : "C \xB7 Fragile Barren";
        this.modalTitle.textContent = "5-Year Restoration Complete";
        this.modalBadge.textContent = `${grade} \xB7 ${latest.score} pts`;
        this.grantsSection.classList.add("hidden");
        this.btnModalNext.textContent = "New 5-Year Survey";
      } else {
        this.modalTitle.textContent = `Year ${latest.year} Ecological Field Report`;
        this.modalBadge.textContent = `Score: ${latest.score}`;
        this.grantsSection.classList.remove("hidden");
        this.grantsHeading.textContent = `Year ${latest.year} Ecosystem Grant \u2014 Select 1 Upgrade`;
        this.btnModalNext.textContent = `Begin Year ${latest.year + 1}`;
      }
      this.modalInsight.textContent = latest.insight;
      this.chartYearSpan.textContent = `Years 0\u2013${latest.year}`;
      this.snapshotStatus.textContent = `Year ${latest.year} Canopy: ${Math.round(latest.kelpPct)}%`;
      if (latest.snapshotDataUrl) {
        this.snapshotImg.src = latest.snapshotDataUrl;
      }
      this.summaryMetrics.innerHTML = `
      <div class="metric-mini"><div class="m-lbl">Kelp Canopy</div><div class="m-val" style="color:#7af0c2">${Math.round(latest.kelpPct)}%</div></div>
      <div class="metric-mini"><div class="m-lbl">Purple Urchins</div><div class="m-val" style="color:#b680ff">${latest.urchins}</div></div>
      <div class="metric-mini"><div class="m-lbl">Fish Nurseries</div><div class="m-val" style="color:#8ad8ff">${latest.fish}</div></div>
      <div class="metric-mini"><div class="m-lbl">CO\u2082 Captured</div><div class="m-val" style="color:#ffd98a">${Math.round(latest.carbonTons)} tons</div></div>
    `;
      this.grantsGrid.innerHTML = "";
      this.selectedUpgradeId = upgrades[0]?.id;
      if (!isFinal) {
        upgrades.forEach((upg, idx) => {
          const card = document.createElement("button");
          card.type = "button";
          card.className = "grant-card" + (idx === 0 ? " selected" : "");
          card.innerHTML = `
          <span class="grant-tag">${upg.tag}</span>
          <span class="grant-name">${upg.name}</span>
          <span class="grant-desc">${upg.description}</span>
        `;
          card.addEventListener("click", (e) => {
            e.stopPropagation();
            this.selectedUpgradeId = upg.id;
            this.grantsGrid.querySelectorAll(".grant-card").forEach((el) => {
              el.classList.remove("selected");
            });
            card.classList.add("selected");
          });
          this.grantsGrid.appendChild(card);
        });
      }
      this.animateTimelineChart(history);
    }
    cancelChartAnim() {
      if (this.chartAnimRaf) {
        cancelAnimationFrame(this.chartAnimRaf);
        this.chartAnimRaf = 0;
      }
    }
    animateTimelineChart(history) {
      this.cancelChartAnim();
      const startTime = performance.now();
      const durationMs = 750;
      const renderFrame = (now) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        this.drawTimelineChart(history, progress);
        if (progress < 1) {
          this.chartAnimRaf = requestAnimationFrame(renderFrame);
        } else {
          this.chartAnimRaf = 0;
        }
      };
      this.drawTimelineChart(history, 0.05);
      this.chartAnimRaf = requestAnimationFrame(renderFrame);
    }
    drawTimelineChart(history, progress) {
      const canvas = this.timelineCanvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const padL = 34;
      const padR = 16;
      const padT = 14;
      const padB = 26;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      ctx.fillStyle = "rgba(4, 24, 28, 0.85)";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(114, 212, 180, 0.14)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padT + plotH * i / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
      }
      ctx.fillStyle = "#9ac8bc";
      ctx.font = "700 10px SpaceMonoHUD, monospace";
      ctx.textAlign = "center";
      for (let yr = 0; yr <= TOTAL_YEARS; yr++) {
        const x = padL + plotW * yr / TOTAL_YEARS;
        ctx.fillText(`Y${yr}`, x, h - 8);
      }
      ctx.textAlign = "right";
      ctx.fillText("100", padL - 6, padT + 4);
      ctx.fillText("50", padL - 6, padT + plotH / 2 + 4);
      ctx.fillText("0", padL - 6, padT + plotH + 4);
      if (history.length < 2) return;
      const maxUrchin = Math.max(70, ...history.map((d) => d.urchins));
      const maxFish = Math.max(45, ...history.map((d) => d.fish));
      const maxCarbon = Math.max(120, ...history.map((d) => d.carbonTons));
      const series = [
        { color: "#b680ff", values: history.map((d) => Math.min(1, d.urchins / maxUrchin)) },
        { color: "#56e8af", values: history.map((d) => Math.min(1, d.kelpPct / 100)) },
        { color: "#f2b857", values: history.map((d) => Math.min(1, d.fish / maxFish)) },
        { color: "#6cd4ff", values: history.map((d) => Math.min(1, d.carbonTons / maxCarbon)) }
      ];
      const totalSegs = history.length - 1;
      const drawLimit = progress * totalSegs;
      for (const s of series) {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (let i = 0; i < history.length; i++) {
          const x = padL + plotW * history[i].year / TOTAL_YEARS;
          const y = padT + plotH * (1 - s.values[i]);
          if (i === 0) {
            ctx.moveTo(x, y);
          } else if (i <= Math.floor(drawLimit)) {
            ctx.lineTo(x, y);
          } else {
            const frac = Math.max(0, Math.min(1, drawLimit - (i - 1)));
            const prevX = padL + plotW * history[i - 1].year / TOTAL_YEARS;
            const prevY = padT + plotH * (1 - s.values[i - 1]);
            ctx.lineTo(prevX + (x - prevX) * frac, prevY + (y - prevY) * frac);
            break;
          }
        }
        ctx.stroke();
        ctx.fillStyle = s.color;
        for (let i = 0; i < history.length; i++) {
          if (i > drawLimit + 0.01) break;
          const x = padL + plotW * history[i].year / TOTAL_YEARS;
          const y = padT + plotH * (1 - s.values[i]);
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  };

  // src/scenes/ReefScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ReefScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    // Game state
    screen = "title";
    paused = false;
    year = 1;
    yearElapsed = 0;
    totalCarbon = 0;
    score = 0;
    modifiers = createDefaultModifiers();
    chosenUpgradeIds = /* @__PURE__ */ new Set();
    history = [];
    offeredUpgrades = [];
    // Tool state
    activeTool = "otter";
    cooldownTimers = { otter: 0, drone: 0, sonar: 0 };
    // Hazard state
    activeHazard = "none";
    hazardTimer = 0;
    hazardCooldown = 14;
    hazardLabel = "";
    stormGraphics;
    bloomOverlay;
    stormOverlay;
    // World & entities
    seabed;
    skiff;
    skiffX = WORLD_WIDTH * 0.5;
    skiffY = WORLD_HEIGHT * 0.52;
    skiffVx = 0;
    skiffVy = 0;
    skiffAngle = -Math.PI / 2;
    wakeTimer = 0;
    reefs = [];
    urchins = [];
    otters = [];
    drones = [];
    fish = [];
    weeds = [];
    sonarWaves = [];
    bubbles = [];
    sunbeams = [];
    sonarIndicator;
    sonarIndicatorTimer = 0;
    sonarTargetX = WORLD_WIDTH * 0.5;
    sonarTargetY = WORLD_HEIGHT * 0.5;
    // Input
    cursors;
    keys;
    pointerDown = false;
    pointerWorldX = WORLD_WIDTH * 0.5;
    pointerWorldY = WORLD_HEIGHT * 0.5;
    pointerDownTime = 0;
    pointerMovedDist = 0;
    pointerStartX = 0;
    pointerStartY = 0;
    // Timing & simulation accumulators
    simTime = 0;
    urchinSpawnAccum = 0;
    hudSyncAccum = 0;
    resizeHandler;
    onReadyCallback;
    constructor() {
      super({ key: "ReefScene" });
    }
    bindExternal(audio, ui, onReady) {
      this.audio = audio;
      this.ui = ui;
      this.onReadyCallback = onReady;
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.year = 1;
      this.yearElapsed = 0;
      this.totalCarbon = 0;
      this.score = 0;
      this.modifiers = createDefaultModifiers();
      this.chosenUpgradeIds.clear();
      this.history = [];
      this.offeredUpgrades = [];
      this.activeTool = "otter";
      this.cooldownTimers = { otter: 0, drone: 0, sonar: 0 };
      this.activeHazard = "none";
      this.hazardTimer = 0;
      this.hazardCooldown = 12;
      this.hazardLabel = "";
      this.skiffX = WORLD_WIDTH * 0.5;
      this.skiffY = WORLD_HEIGHT * 0.52;
      this.skiffVx = 0;
      this.skiffVy = 0;
      this.skiffAngle = -Math.PI / 2;
      this.simTime = 0;
      this.urchinSpawnAccum = 0;
      this.hudSyncAccum = 0;
      this.pointerDown = false;
      this.pointerWorldX = WORLD_WIDTH * 0.5;
      this.pointerWorldY = WORLD_HEIGHT * 0.5;
      this.pointerDownTime = 0;
      this.pointerMovedDist = 0;
      this.pointerStartX = 0;
      this.pointerStartY = 0;
      this.sonarIndicatorTimer = 0;
      this.reefs = [];
      this.urchins = [];
      this.otters = [];
      this.drones = [];
      this.fish = [];
      this.weeds = [];
      this.sonarWaves = [];
      this.bubbles = [];
      this.sunbeams = [];
    }
    preload() {
      this.load.image("seabed", "assets/backgrounds/seabed_tile.png");
      this.load.image("skiff", "assets/sprites/skiff.png");
      this.load.image("otter", "assets/sprites/otter.png");
      this.load.image("urchin", "assets/sprites/urchin.png");
      this.load.image("kelp_canopy", "assets/sprites/kelp_canopy.png");
      this.load.image("spore_drone", "assets/sprites/spore_drone.png");
      this.load.image("fish_school", "assets/sprites/fish_school.png");
      this.load.image("invasive_weed", "assets/sprites/invasive_weed.png");
      this.load.image("reef_rock", "assets/sprites/reef_rock.png");
      this.load.spritesheet("otter_swim", "assets/sprites/otter_swim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("kelp_sway", "assets/sprites/kelp_sway_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("fish_swim", "assets/sprites/fish_swim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.createProceduralParticles();
      this.createAnimations();
      this.seabed = this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, "seabed").setDepth(0).setTint(13496038);
      const borderGfx = this.add.graphics().setDepth(1);
      borderGfx.lineStyle(24, 269601, 0.55);
      borderGfx.strokeRect(12, 12, WORLD_WIDTH - 24, WORLD_HEIGHT - 24);
      this.buildReefs();
      this.populateInitialEcosystem();
      this.skiff = this.add.image(this.skiffX, this.skiffY, "skiff").setDepth(35).setScale(0.36);
      this.createSunbeams();
      this.bloomOverlay = this.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 8227374, 0).setDepth(42);
      this.stormOverlay = this.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 334884, 0).setDepth(43);
      this.stormGraphics = this.add.graphics().setDepth(44);
      this.sonarIndicator = this.add.triangle(0, 0, 0, -14, 11, 12, -11, 12, 12815615, 0.92).setStrokeStyle(2, 16774614, 0.95).setDepth(60).setScrollFactor(0).setVisible(false);
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.cameras.main.startFollow(this.skiff, true, 0.08, 0.08);
      this.updateCameraFraming(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.updateCameraFraming(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.bindInputs();
      this.recordBaselineYear0();
      this.ui.showTitle();
      this.onReadyCallback?.();
    }
    createProceduralParticles() {
      if (!this.textures.exists("fx_bubble")) {
        const c = this.textures.createCanvas("fx_bubble", 32, 32);
        if (c) {
          const ctx = c.getContext();
          const g = ctx.createRadialGradient(12, 11, 2, 16, 16, 14);
          g.addColorStop(0, "rgba(255,255,255,0.95)");
          g.addColorStop(0.55, "rgba(170,245,232,0.45)");
          g.addColorStop(1, "rgba(120,230,210,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(16, 16, 14, 0, Math.PI * 2);
          ctx.fill();
          c.refresh();
        }
      }
      if (!this.textures.exists("fx_spore")) {
        const c = this.textures.createCanvas("fx_spore", 32, 32);
        if (c) {
          const ctx = c.getContext();
          const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
          g.addColorStop(0, "rgba(255,236,158,1)");
          g.addColorStop(0.5, "rgba(98,238,180,0.65)");
          g.addColorStop(1, "rgba(72,214,161,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(16, 16, 15, 0, Math.PI * 2);
          ctx.fill();
          c.refresh();
        }
      }
    }
    createAnimations() {
      if (!this.anims.exists("otter_paddle")) {
        this.anims.create({
          key: "otter_paddle",
          frames: this.anims.generateFrameNumbers("otter_swim", { start: 0, end: 25 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("kelp_undulate")) {
        this.anims.create({
          key: "kelp_undulate",
          frames: this.anims.generateFrameNumbers("kelp_sway", { start: 0, end: 26 }),
          frameRate: 9,
          repeat: -1
        });
      }
      if (!this.anims.exists("fish_glide")) {
        this.anims.create({
          key: "fish_glide",
          frames: this.anims.generateFrameNumbers("fish_swim", { start: 0, end: 26 }),
          frameRate: 12,
          repeat: -1
        });
      }
    }
    buildReefs() {
      REEF_LAYOUT.forEach((cfg, idx) => {
        const rock = this.add.image(cfg.x, cfg.y, "reef_rock").setDepth(5).setScale(cfg.radius * 2.15 / 256).setAngle(idx * 47 % 360).setAlpha(0.95);
        const barrenRing = this.add.circle(cfg.x, cfg.y, cfg.radius * 0.92, 11960575, 0).setStrokeStyle(3, 12815615, 0).setDepth(6);
        const kelpMain = this.add.sprite(cfg.x, cfg.y, "kelp_sway", idx % 20).setDepth(14).setAngle(idx * 61 % 360);
        kelpMain.play("kelp_undulate");
        kelpMain.anims.setProgress(idx * 0.13 % 1);
        const kelpSubA = this.add.sprite(cfg.x - 28, cfg.y + 20, "kelp_sway", (idx + 7) % 20).setDepth(13).setAngle((idx + 3) * 83 % 360);
        kelpSubA.play("kelp_undulate");
        kelpSubA.anims.setProgress((idx + 5) * 0.17 % 1);
        const kelpSubB = this.add.sprite(cfg.x + 26, cfg.y - 18, "kelp_sway", (idx + 14) % 20).setDepth(13).setAngle((idx + 7) * 53 % 360);
        kelpSubB.play("kelp_undulate");
        kelpSubB.anims.setProgress((idx + 11) * 0.11 % 1);
        const reef = {
          id: idx,
          x: cfg.x,
          y: cfg.y,
          radius: cfg.radius,
          kelpHealth: cfg.initialKelp,
          rockSprite: rock,
          kelpMain,
          kelpSubA,
          kelpSubB,
          barrenRing,
          pingHighlightTimer: 0,
          swayPhase: idx * 0.9
        };
        this.syncReefVisuals(reef);
        this.reefs.push(reef);
      });
    }
    syncReefVisuals(reef) {
      const h = import_phaser.default.Math.Clamp(reef.kelpHealth, 0, 1);
      if (h < 0.04) {
        reef.kelpMain.setVisible(false);
        reef.kelpSubA.setVisible(false);
        reef.kelpSubB.setVisible(false);
      } else {
        reef.kelpMain.setVisible(true);
        const mainScale = 0.22 + h * 0.68;
        reef.kelpMain.setScale(mainScale).setAlpha(0.55 + h * 0.45);
        const showSubA = h > 0.32;
        reef.kelpSubA.setVisible(showSubA);
        if (showSubA) {
          const subScale = 0.22 + (h - 0.32) / 0.68 * 0.52;
          reef.kelpSubA.setScale(subScale).setAlpha(0.45 + h * 0.5);
        }
        const showSubB = h > 0.58;
        reef.kelpSubB.setVisible(showSubB);
        if (showSubB) {
          const subScale = 0.22 + (h - 0.58) / 0.42 * 0.48;
          reef.kelpSubB.setScale(subScale).setAlpha(0.45 + h * 0.5);
        }
      }
    }
    populateInitialEcosystem() {
      for (let i = 0; i < 54; i++) {
        const reef = this.reefs[i % this.reefs.length];
        const ang = i * 2.399 % (Math.PI * 2);
        const dist = 18 + i % 5 * 18;
        this.spawnUrchin(reef.x + Math.cos(ang) * dist, reef.y + Math.sin(ang) * dist, reef.id);
      }
      for (let i = 0; i < 8; i++) {
        const reefId = i % 2 === 0 ? 6 : 8;
        this.spawnFish(reefId);
      }
    }
    createSunbeams() {
      for (let i = 0; i < 7; i++) {
        const bx = 180 + i * 250;
        const rect = this.add.rectangle(bx, WORLD_HEIGHT / 2, 130 + i % 3 * 45, WORLD_HEIGHT * 1.4, 16770206, 0.065).setAngle(18).setDepth(40).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.sunbeams.push({
          rect,
          baseX: bx,
          phase: i * 1.25,
          speed: 0.22 + i % 3 * 0.07
        });
      }
    }
    updateCameraFraming(width, height) {
      if (!this.cameras?.main) return;
      const minDim = Math.min(width, height);
      const zoom = import_phaser.default.Math.Clamp(minDim / 640, 0.62, 1.15);
      this.cameras.main.setZoom(zoom);
    }
    bindInputs() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          one: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ONE),
          two: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.TWO),
          three: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.THREE),
          m: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M),
          p: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.P)
        };
        this.keys.one.on("down", () => this.selectTool("otter"));
        this.keys.two.on("down", () => this.selectTool("drone"));
        this.keys.three.on("down", () => this.selectTool("sonar"));
        this.keys.space.on("down", () => {
          if (this.screen === "playing" && !this.paused) {
            this.deployActiveTool();
          }
        });
        this.keys.m.on("down", () => {
          const muted = this.audio.toggleMute();
          this.ui.setMuteLabel(muted);
        });
        this.keys.p.on("down", () => {
          if (this.screen === "playing") {
            const isPaused = this.togglePause();
            this.ui.setPauseLabel(isPaused);
          }
        });
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        this.audio.unlockAndStartBgm();
        this.pointerDown = true;
        this.pointerDownTime = this.time.now;
        this.pointerMovedDist = 0;
        this.pointerStartX = pointer.x;
        this.pointerStartY = pointer.y;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = worldPt.x;
        this.pointerWorldY = worldPt.y;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerDown || this.screen !== "playing") return;
        const dx = pointer.x - this.pointerStartX;
        const dy = pointer.y - this.pointerStartY;
        this.pointerMovedDist = Math.max(this.pointerMovedDist, Math.hypot(dx, dy));
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.pointerWorldX = worldPt.x;
        this.pointerWorldY = worldPt.y;
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.pointerDown) return;
        this.pointerDown = false;
        if (this.screen !== "playing" || this.paused) return;
        const elapsed = this.time.now - this.pointerDownTime;
        const isMouse = !pointer.wasTouch;
        if (isMouse && elapsed < 260 && this.pointerMovedDist < 14) {
          this.deployActiveTool();
        }
      });
    }
    // ==================== PUBLIC CONTROLS & LIFECYCLE ====================
    startNewGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      if (this.screen === "gameover") {
        this.scene.restart();
        this.events.once(import_phaser.default.Scenes.Events.CREATE, () => {
          this.screen = "playing";
          this.ui.showPlaying();
          this.syncHud();
        });
        return;
      }
      this.screen = "playing";
      this.paused = false;
      this.ui.showPlaying();
      this.syncHud();
    }
    selectTool(tool, autoDeploy = false) {
      this.activeTool = tool;
      this.audio.play("click", { volume: 0.45 });
      if (autoDeploy && this.screen === "playing" && !this.paused) {
        this.deployActiveTool();
      }
      this.syncHud();
    }
    togglePause() {
      if (this.screen !== "playing") return false;
      this.paused = !this.paused;
      return this.paused;
    }
    setPaused(p) {
      this.paused = p;
    }
    deployActiveTool() {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.cooldownTimers[this.activeTool] > 0) return false;
      const frontX = this.skiffX + Math.cos(this.skiffAngle) * 34;
      const frontY = this.skiffY + Math.sin(this.skiffAngle) * 34;
      if (this.activeTool === "otter") {
        const count = this.modifiers.ottersPerDeploy;
        for (let i = 0; i < count; i++) {
          const spread = count > 1 ? (i - (count - 1) / 2) * 34 : 0;
          const ox = import_phaser.default.Math.Clamp(frontX + Math.cos(this.skiffAngle + Math.PI / 2) * spread, 60, WORLD_WIDTH - 60);
          const oy = import_phaser.default.Math.Clamp(frontY + Math.sin(this.skiffAngle + Math.PI / 2) * spread, 60, WORLD_HEIGHT - 60);
          this.spawnOtter(ox, oy);
        }
        this.cooldownTimers.otter = BASE_COOLDOWNS.otter * this.modifiers.otterCooldownMult;
        this.audio.play("splash", { volume: 0.65 });
        this.audio.play("otter", { volume: 0.72 });
        this.spawnSplashBurst(frontX, frontY, "fx_bubble", 10);
        this.spawnFloatingLabel(frontX, frontY - 18, count > 1 ? `+${count} Sea Otters!` : "+1 Sea Otter!", "#ffd98a");
        navigator.vibrate?.(15);
        this.syncHud();
        return true;
      }
      if (this.activeTool === "drone") {
        this.spawnDrone(frontX, frontY);
        this.cooldownTimers.drone = BASE_COOLDOWNS.drone;
        this.audio.play("spore", { volume: 0.7 });
        this.spawnSplashBurst(frontX, frontY, "fx_spore", 12);
        this.spawnFloatingLabel(frontX, frontY - 18, "Spore Drone Active", "#7af0c2");
        navigator.vibrate?.(15);
        this.syncHud();
        return true;
      }
      if (this.activeTool === "sonar") {
        this.triggerSonarPing(this.skiffX, this.skiffY);
        this.cooldownTimers.sonar = BASE_COOLDOWNS.sonar;
        this.audio.play("sonar", { volume: 0.75 });
        this.spawnFloatingLabel(this.skiffX, this.skiffY - 28, "Acoustic Ping!", "#8ad8ff");
        navigator.vibrate?.(12);
        this.syncHud();
        return true;
      }
      return false;
    }
    advanceFromSummary(upgradeId) {
      if (this.screen !== "summary") return;
      const chosen = this.offeredUpgrades.find((u) => u.id === upgradeId) ?? this.offeredUpgrades[0];
      if (chosen) {
        chosen.apply(this.modifiers);
        this.chosenUpgradeIds.add(chosen.id);
      }
      this.audio.play("grant", { volume: 0.65 });
      this.year += 1;
      this.yearElapsed = 0;
      this.activeHazard = "none";
      this.hazardTimer = 0;
      this.hazardCooldown = Math.max(7, 13 - this.year * 1.4);
      this.hazardLabel = "";
      this.cooldownTimers = { otter: 0, drone: 0, sonar: 0 };
      const extraUrchins = Math.max(4, 14 - Math.floor(this.otters.length * 0.6));
      for (let i = 0; i < extraUrchins; i++) {
        const reef = this.reefs[(i * 3 + this.year) % this.reefs.length];
        const ang = Math.random() * Math.PI * 2;
        this.spawnUrchin(
          reef.x + Math.cos(ang) * (reef.radius * 0.7),
          reef.y + Math.sin(ang) * (reef.radius * 0.7),
          reef.id
        );
      }
      this.screen = "playing";
      this.paused = false;
      this.ui.showPlaying();
      this.syncHud();
    }
    // ==================== ENTITY SPAWNERS ====================
    spawnUrchin(x, y, reefId) {
      if (this.urchins.length >= 95) return;
      const sprite = this.add.image(x, y, "urchin").setDepth(16).setScale(0.14 + Math.random() * 0.04).setAngle(Math.random() * 360);
      this.urchins.push({
        x,
        y,
        vx: 0,
        vy: 0,
        targetReefId: reefId,
        stunTimer: 0,
        grazeCooldown: Math.random() * 1.2,
        sprite,
        pulsePhase: Math.random() * Math.PI * 2
      });
    }
    spawnOtter(x, y) {
      if (this.otters.length >= 24) {
        const oldest = this.otters.shift();
        oldest?.sprite.destroy();
        oldest?.ring.destroy();
      }
      const ring = this.add.circle(x, y, 22, 15906903, 0.08).setStrokeStyle(1.8, 16767370, 0.45).setDepth(18);
      const sprite = this.add.sprite(x, y, "otter_swim", 0).setDepth(22).setScale(0.24);
      sprite.play("otter_paddle");
      this.otters.push({
        x,
        y,
        vx: 0,
        vy: 0,
        homeX: x,
        homeY: y,
        forageCooldown: 0.4,
        boostTimer: 0,
        sprite,
        ring
      });
    }
    spawnDrone(x, y) {
      const maxLife = 8.5 + this.modifiers.droneDurationBonus;
      const radius = 145 * this.modifiers.droneRadiusMult;
      const ring = this.add.circle(x, y, radius, 4773537, 0.08).setStrokeStyle(2, 8057026, 0.55).setDepth(17);
      const sprite = this.add.image(x, y, "spore_drone").setDepth(24).setScale(0.21);
      this.drones.push({
        x,
        y,
        life: maxLife,
        maxLife,
        pulseTimer: 0.2,
        sprite,
        ring
      });
    }
    spawnFish(reefId) {
      if (this.fish.length >= 52) return;
      const reef = this.reefs[reefId];
      if (!reef) return;
      const angle = Math.random() * Math.PI * 2;
      const orbitRadius = 35 + Math.random() * (reef.radius * 0.85);
      const x = reef.x + Math.cos(angle) * orbitRadius;
      const y = reef.y + Math.sin(angle) * orbitRadius;
      const sprite = this.add.sprite(x, y, "fish_swim", Math.floor(Math.random() * 20)).setDepth(20).setScale(0.11 + Math.random() * 0.035);
      sprite.play("fish_glide");
      this.fish.push({
        x,
        y,
        angle: angle + Math.PI / 2,
        speed: 44 + Math.random() * 28,
        reefId,
        orbitRadius,
        orbitDir: Math.random() < 0.5 ? 1 : -1,
        sprite
      });
    }
    spawnWeed(reef) {
      if (this.weeds.length >= 16) return;
      const ang = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * (reef.radius * 0.55);
      const x = reef.x + Math.cos(ang) * dist;
      const y = reef.y + Math.sin(ang) * dist;
      const sprite = this.add.image(x, y, "invasive_weed").setDepth(15).setScale(0.32 + Math.random() * 0.08).setAngle(Math.random() * 360).setAlpha(0.92);
      this.weeds.push({ x, y, reefId: reef.id, hp: 1, sprite });
    }
    triggerSonarPing(x, y) {
      const maxRadius = 460 * this.modifiers.sonarRadiusMult;
      const arc = this.add.circle(x, y, 24, 8057026, 0.05).setStrokeStyle(3.5, 9099519, 0.9).setDepth(38);
      this.sonarWaves.push({ x, y, radius: 24, maxRadius, graphics: arc });
      for (const u of this.urchins) {
        const dist = import_phaser.default.Math.Distance.Between(x, y, u.x, u.y);
        if (dist <= maxRadius) {
          u.stunTimer = Math.max(u.stunTimer, 4);
          const pushAng = Math.atan2(u.y - y, u.x - x);
          u.vx += Math.cos(pushAng) * 45;
          u.vy += Math.sin(pushAng) * 45;
        }
      }
      for (const o of this.otters) {
        const dist = import_phaser.default.Math.Distance.Between(x, y, o.x, o.y);
        if (dist <= maxRadius * 1.15) {
          o.boostTimer = Math.max(o.boostTimer, this.modifiers.sonarBoostDuration);
        }
      }
      const ranked = this.reefs.map((r) => {
        let localUrchins = 0;
        for (const u of this.urchins) {
          if (import_phaser.default.Math.Distance.Between(r.x, r.y, u.x, u.y) < r.radius + 55) {
            localUrchins++;
          }
        }
        return { reef: r, localUrchins, threat: localUrchins * 2 + (1 - r.kelpHealth) * 3 };
      }).filter((entry) => entry.localUrchins > 0).sort((a, b) => b.threat - a.threat);
      ranked.slice(0, 4).forEach((entry) => {
        entry.reef.pingHighlightTimer = 5.5;
      });
      if (ranked.length > 0) {
        this.sonarTargetX = ranked[0].reef.x;
        this.sonarTargetY = ranked[0].reef.y;
        this.sonarIndicatorTimer = 5.5;
      }
      if (this.activeHazard === "bloom") {
        this.hazardTimer = Math.max(0.5, this.hazardTimer - 3.5);
      }
    }
    spawnSplashBurst(x, y, texture, count) {
      for (let i = 0; i < count; i++) {
        if (this.bubbles.length >= 90) break;
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 65;
        const sp = this.add.image(x, y, texture).setDepth(32).setScale(0.35 + Math.random() * 0.45).setAlpha(0.85);
        this.bubbles.push({
          sprite: sp,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1
        });
      }
    }
    spawnFloatingLabel(x, y, text, color) {
      const label = this.add.text(x, y, text, {
        fontFamily: "VarelaBody, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#041a1e",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(50);
      this.tweens.add({
        targets: label,
        y: y - 34,
        alpha: 0,
        duration: 950,
        ease: "Cubic.Out",
        onComplete: () => label.destroy()
      });
    }
    // ==================== MAIN UPDATE & DETERMINISTIC SIMULATION ====================
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      if (this.paused) return;
      if (this.screen === "title") {
        this.simTime += dt;
        this.updateAmbientAtmosphere(dt);
        this.updateFish(dt);
        this.updateUrchinsAmbient(dt);
        return;
      }
      if (this.screen !== "playing") {
        this.simTime += dt;
        this.updateAmbientAtmosphere(dt);
        return;
      }
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.screen !== "playing" || this.paused) return;
      this.simTime += dt;
      this.yearElapsed += dt;
      ["otter", "drone", "sonar"].forEach((t) => {
        if (this.cooldownTimers[t] > 0) {
          this.cooldownTimers[t] = Math.max(0, this.cooldownTimers[t] - dt);
        }
      });
      this.updateSkiff(dt);
      this.updateHazards(dt);
      this.updateUrchins(dt);
      this.updateOtters(dt);
      this.updateDrones(dt);
      this.updateWeeds(dt);
      this.updateReefsAndCarbon(dt);
      this.updateFish(dt);
      this.updateSonarWaves(dt);
      this.updateAmbientAtmosphere(dt);
      const kelpPct = this.computeKelpPercent();
      this.score = Math.round(
        kelpPct * 12 + this.fish.length * 18 + this.totalCarbon * 4 + this.otters.length * 15
      );
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.1) {
        this.hudSyncAccum = 0;
        this.syncHud();
      }
      if (this.yearElapsed >= YEAR_DURATION_SEC) {
        this.completeCurrentYear();
      }
    }
    updateSkiff(dt) {
      let ix = 0;
      let iy = 0;
      if (this.cursors?.left.isDown || this.keys?.a.isDown) ix -= 1;
      if (this.cursors?.right.isDown || this.keys?.d.isDown) ix += 1;
      if (this.cursors?.up.isDown || this.keys?.w.isDown) iy -= 1;
      if (this.cursors?.down.isDown || this.keys?.s.isDown) iy += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0] ?? 0) > 0.2) ix += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.2) iy += pad.axes[1];
        if (pad.buttons[0]?.pressed) this.deployActiveTool();
        break;
      }
      if (this.pointerDown && Math.hypot(ix, iy) < 0.1) {
        const dx = this.pointerWorldX - this.skiffX;
        const dy = this.pointerWorldY - this.skiffY;
        const dist = Math.hypot(dx, dy);
        if (dist > 26) {
          ix = dx / dist;
          iy = dy / dist;
        }
      }
      const mag = Math.hypot(ix, iy);
      const accel = 760 * this.modifiers.skiffSpeedMult;
      const maxSpeed = 285 * this.modifiers.skiffSpeedMult;
      if (mag > 0.05) {
        const nx = ix / Math.max(1, mag);
        const ny = iy / Math.max(1, mag);
        this.skiffVx += nx * accel * dt;
        this.skiffVy += ny * accel * dt;
      }
      const drag = Math.exp(-3.4 * dt);
      this.skiffVx *= drag;
      this.skiffVy *= drag;
      const spd = Math.hypot(this.skiffVx, this.skiffVy);
      if (spd > maxSpeed) {
        this.skiffVx = this.skiffVx / spd * maxSpeed;
        this.skiffVy = this.skiffVy / spd * maxSpeed;
      }
      this.skiffX = import_phaser.default.Math.Clamp(this.skiffX + this.skiffVx * dt, 48, WORLD_WIDTH - 48);
      this.skiffY = import_phaser.default.Math.Clamp(this.skiffY + this.skiffVy * dt, 48, WORLD_HEIGHT - 48);
      if (spd > 18) {
        const targetAngle = Math.atan2(this.skiffVy, this.skiffVx);
        this.skiffAngle = import_phaser.default.Math.Angle.RotateTo(this.skiffAngle, targetAngle, 7.5 * dt);
        this.wakeTimer -= dt;
        if (this.wakeTimer <= 0) {
          this.wakeTimer = 0.09;
          const sternX = this.skiffX - Math.cos(this.skiffAngle) * 34;
          const sternY = this.skiffY - Math.sin(this.skiffAngle) * 34;
          this.spawnSplashBurst(sternX, sternY, "fx_bubble", 1);
        }
      }
      this.skiff.setPosition(this.skiffX, this.skiffY);
      this.skiff.setRotation(this.skiffAngle + Math.PI / 2);
    }
    updateHazards(dt) {
      if (this.activeHazard !== "none") {
        this.hazardTimer -= dt;
        if (this.hazardTimer <= 0) {
          this.activeHazard = "none";
          this.hazardLabel = "";
          this.hazardCooldown = Math.max(8, 15 - this.year * 1.5);
        }
      } else if (this.year >= 2 || this.yearElapsed > 16) {
        this.hazardCooldown -= dt;
        if (this.hazardCooldown <= 0) {
          this.triggerRandomHazard();
        }
      }
      const targetBloomAlpha = this.activeHazard === "bloom" ? 0.32 : 0;
      this.bloomOverlay.alpha = import_phaser.default.Math.Linear(this.bloomOverlay.alpha, targetBloomAlpha, dt * 2.5);
      const targetStormAlpha = this.activeHazard === "storm" ? 0.34 : 0;
      this.stormOverlay.alpha = import_phaser.default.Math.Linear(this.stormOverlay.alpha, targetStormAlpha, dt * 2.5);
      this.stormGraphics.clear();
      if (this.activeHazard === "storm") {
        this.stormGraphics.lineStyle(2, 13170431, 0.36);
        const cam = this.cameras.main;
        const left = cam.worldView.x - 40;
        const top = cam.worldView.y - 40;
        const vw = cam.worldView.width + 80;
        const vh = cam.worldView.height + 80;
        for (let i = 0; i < 38; i++) {
          const rx = left + (i * 197 + this.simTime * 480) % vw;
          const ry = top + (i * 131 + this.simTime * 680) % vh;
          this.stormGraphics.lineBetween(rx, ry, rx - 18, ry + 34);
        }
      }
    }
    triggerRandomHazard() {
      const roll = (this.year + Math.floor(this.simTime)) % 3;
      if (roll === 0) {
        this.activeHazard = "storm";
        this.hazardTimer = 8.5;
        this.hazardLabel = "STORM SURGE: Heavy swells battering exposed kelp canopies!";
        this.audio.play("storm", { volume: 0.72 });
      } else if (roll === 1) {
        this.activeHazard = "invasive";
        this.hazardTimer = 9;
        this.hazardLabel = "INVASIVE WEEDS: Clear reddish Sargassum with your skiff wake or Spore Drone!";
        const sorted = [...this.reefs].sort((a, b) => b.kelpHealth - a.kelpHealth);
        for (let i = 0; i < 3; i++) {
          if (sorted[i]) this.spawnWeed(sorted[i]);
        }
        this.audio.play("storm", { volume: 0.5, rate: 1.25 });
      } else {
        this.activeHazard = "bloom";
        this.hazardTimer = 9;
        this.hazardLabel = "WARM ALGAE BLOOM: Low visibility & slowed kelp growth \u2014 Sonar Ping disperses haze!";
        this.audio.play("storm", { volume: 0.55, rate: 0.85 });
      }
    }
    updateUrchinsAmbient(dt) {
      for (const u of this.urchins) {
        u.pulsePhase += dt * 2.2;
        u.sprite.setScale(0.15 + Math.sin(u.pulsePhase) * 8e-3);
      }
    }
    updateUrchins(dt) {
      this.urchinSpawnAccum += dt;
      const spawnInterval = Math.max(2.6, 5.5 - this.year * 0.4);
      if (this.urchinSpawnAccum >= spawnInterval && this.urchins.length < 75) {
        this.urchinSpawnAccum = 0;
        const reef = this.reefs[Math.floor(Math.random() * this.reefs.length)];
        const ang = Math.random() * Math.PI * 2;
        this.spawnUrchin(
          reef.x + Math.cos(ang) * (reef.radius * 0.65),
          reef.y + Math.sin(ang) * (reef.radius * 0.65),
          reef.id
        );
      }
      for (const u of this.urchins) {
        u.pulsePhase += dt * 2.8;
        if (u.stunTimer > 0) {
          u.stunTimer -= dt;
          u.vx *= Math.exp(-3 * dt);
          u.vy *= Math.exp(-3 * dt);
          u.x = import_phaser.default.Math.Clamp(u.x + u.vx * dt, 30, WORLD_WIDTH - 30);
          u.y = import_phaser.default.Math.Clamp(u.y + u.vy * dt, 30, WORLD_HEIGHT - 30);
          u.sprite.setPosition(u.x, u.y).setTint(10216191);
          continue;
        }
        u.sprite.clearTint();
        const targetReef = this.reefs[u.targetReefId] ?? this.reefs[0];
        const dx = targetReef.x - u.x;
        const dy = targetReef.y - u.y;
        const dist = Math.hypot(dx, dy);
        if (dist > targetReef.radius * 0.55) {
          const crawlSpeed = 16;
          u.x += dx / dist * crawlSpeed * dt;
          u.y += dy / dist * crawlSpeed * dt;
        } else {
          u.grazeCooldown -= dt;
          if (u.grazeCooldown <= 0) {
            u.grazeCooldown = 1;
            if (targetReef.kelpHealth > 0.01) {
              targetReef.kelpHealth = Math.max(0, targetReef.kelpHealth - 0.022);
            } else {
              const lush = this.reefs.find(
                (r) => r.kelpHealth > 0.25 && import_phaser.default.Math.Distance.Between(r.x, r.y, u.x, u.y) < 420
              );
              if (lush) u.targetReefId = lush.id;
            }
          }
        }
        u.sprite.setPosition(u.x, u.y).setScale(0.15 + Math.sin(u.pulsePhase) * 0.01);
      }
    }
    updateOtters(dt) {
      const baseSpeed = 108 * this.modifiers.otterSpeedMult;
      for (const o of this.otters) {
        if (o.boostTimer > 0) o.boostTimer -= dt;
        if (o.forageCooldown > 0) o.forageCooldown -= dt;
        const speed = baseSpeed * (o.boostTimer > 0 ? 1.45 : 1);
        let nearestIdx = -1;
        let nearestDist = 480;
        for (let i = 0; i < this.urchins.length; i++) {
          const u = this.urchins[i];
          const d = import_phaser.default.Math.Distance.Between(o.x, o.y, u.x, u.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearestIdx = i;
          }
        }
        if (nearestIdx >= 0) {
          const target = this.urchins[nearestIdx];
          const dx = target.x - o.x;
          const dy = target.y - o.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          o.vx = import_phaser.default.Math.Linear(o.vx, dx / dist * speed, dt * 4);
          o.vy = import_phaser.default.Math.Linear(o.vy, dy / dist * speed, dt * 4);
          if (dist < 28 && o.forageCooldown <= 0) {
            target.sprite.destroy();
            this.urchins.splice(nearestIdx, 1);
            o.forageCooldown = 0.72 / this.modifiers.otterSpeedMult;
            this.audio.play("urchin", { volume: 0.42 });
            this.spawnSplashBurst(target.x, target.y, "fx_bubble", 5);
          }
        } else {
          const patrolAngle = this.simTime * 0.5 + o.homeX * 0.01;
          const tx = o.homeX + Math.cos(patrolAngle) * 70;
          const ty = o.homeY + Math.sin(patrolAngle) * 70;
          const dx = tx - o.x;
          const dy = ty - o.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          o.vx = import_phaser.default.Math.Linear(o.vx, dx / dist * (speed * 0.45), dt * 2.5);
          o.vy = import_phaser.default.Math.Linear(o.vy, dy / dist * (speed * 0.45), dt * 2.5);
        }
        o.x = import_phaser.default.Math.Clamp(o.x + o.vx * dt, 40, WORLD_WIDTH - 40);
        o.y = import_phaser.default.Math.Clamp(o.y + o.vy * dt, 40, WORLD_HEIGHT - 40);
        const moveSpd = Math.hypot(o.vx, o.vy);
        if (moveSpd > 8) {
          const rot = Math.atan2(o.vy, o.vx) + Math.PI / 2;
          o.sprite.setRotation(import_phaser.default.Math.Angle.RotateTo(o.sprite.rotation, rot, 6 * dt));
        }
        o.sprite.setPosition(o.x, o.y);
        o.ring.setPosition(o.x, o.y).setStrokeStyle(o.boostTimer > 0 ? 2.6 : 1.5, o.boostTimer > 0 ? 8057026 : 16767370, o.boostTimer > 0 ? 0.85 : 0.35);
      }
    }
    updateDrones(dt) {
      const radius = 145 * this.modifiers.droneRadiusMult;
      for (let i = this.drones.length - 1; i >= 0; i--) {
        const d = this.drones[i];
        d.life -= dt;
        d.sprite.rotation += dt * 1.1;
        d.pulseTimer -= dt;
        if (d.pulseTimer <= 0) {
          d.pulseTimer = 0.65;
          this.spawnSplashBurst(d.x, d.y, "fx_spore", 4);
          for (const r of this.reefs) {
            if (import_phaser.default.Math.Distance.Between(d.x, d.y, r.x, r.y) <= radius + r.radius * 0.5) {
              r.kelpHealth = Math.min(1, r.kelpHealth + 0.085 * this.modifiers.kelpGrowthMult);
            }
          }
          for (let wIdx = this.weeds.length - 1; wIdx >= 0; wIdx--) {
            const w = this.weeds[wIdx];
            if (import_phaser.default.Math.Distance.Between(d.x, d.y, w.x, w.y) <= radius) {
              w.sprite.destroy();
              this.weeds.splice(wIdx, 1);
              this.spawnFloatingLabel(w.x, w.y - 12, "Weed Cleared!", "#7af0c2");
            }
          }
        }
        const alphaFrac = import_phaser.default.Math.Clamp(d.life / 1.5, 0, 1);
        d.sprite.setAlpha(alphaFrac);
        d.ring.setAlpha(alphaFrac * 0.75);
        if (d.life <= 0) {
          d.sprite.destroy();
          d.ring.destroy();
          this.drones.splice(i, 1);
        }
      }
    }
    updateWeeds(dt) {
      for (let i = this.weeds.length - 1; i >= 0; i--) {
        const w = this.weeds[i];
        const distToSkiff = import_phaser.default.Math.Distance.Between(this.skiffX, this.skiffY, w.x, w.y);
        if (distToSkiff <= this.modifiers.weedClearRadius) {
          w.sprite.destroy();
          this.weeds.splice(i, 1);
          this.audio.play("kelp", { volume: 0.45, rate: 1.2 });
          this.spawnSplashBurst(w.x, w.y, "fx_spore", 6);
          this.spawnFloatingLabel(w.x, w.y - 14, "Invasive Cleared!", "#7af0c2");
          continue;
        }
        const reef = this.reefs[w.reefId];
        if (reef) {
          reef.kelpHealth = Math.max(0, reef.kelpHealth - 0.018 * dt);
        }
        w.sprite.rotation += Math.sin(this.simTime * 1.5 + i) * 0.15 * dt;
      }
    }
    updateReefsAndCarbon(dt) {
      const bloomSlow = this.activeHazard === "bloom" ? 0.35 : 1;
      const stormDamage = this.activeHazard === "storm" ? 0.022 * (1 - this.modifiers.stormResistance) : 0;
      let lushReefCount = 0;
      for (const r of this.reefs) {
        let localUrchins = 0;
        for (const u of this.urchins) {
          if (import_phaser.default.Math.Distance.Between(r.x, r.y, u.x, u.y) < r.radius + 38) {
            localUrchins++;
          }
        }
        if (localUrchins <= 1) {
          const baseGrow = r.kelpHealth > 0.06 ? 0.036 : 0.016;
          const prev = r.kelpHealth;
          r.kelpHealth = Math.min(
            1,
            r.kelpHealth + baseGrow * this.modifiers.kelpGrowthMult * bloomSlow * dt
          );
          if (prev < 0.7 && r.kelpHealth >= 0.7) {
            this.audio.play("kelp", { volume: 0.45 });
          }
        } else if (localUrchins === 2) {
          r.kelpHealth = Math.min(1, r.kelpHealth + 0.01 * this.modifiers.kelpGrowthMult * bloomSlow * dt);
        }
        if (stormDamage > 0 && r.kelpHealth > 0.12) {
          r.kelpHealth = Math.max(0.08, r.kelpHealth - stormDamage * dt);
        }
        if (r.kelpHealth >= 0.52) lushReefCount++;
        const swayAmp = this.activeHazard === "storm" ? 0.09 : 0.025;
        r.swayPhase += dt * (this.activeHazard === "storm" ? 3.5 : 1.1);
        r.kelpMain.rotation += Math.sin(r.swayPhase) * swayAmp * dt;
        if (r.pingHighlightTimer > 0) {
          r.pingHighlightTimer -= dt;
          const pulse = 0.45 + 0.4 * Math.sin(this.simTime * 7);
          r.barrenRing.setStrokeStyle(3, 12815615, pulse);
        } else {
          r.barrenRing.setStrokeStyle(0, 12815615, 0);
        }
        this.syncReefVisuals(r);
      }
      const kelpPct = this.computeKelpPercent();
      const carbonRate = kelpPct / 100 * (1.8 + this.modifiers.fishSpawnBonus * 0.6);
      this.totalCarbon += carbonRate * dt;
      const targetFish = Math.min(
        50,
        Math.round((6 + lushReefCount * 3.1) * (1 + this.modifiers.fishSpawnBonus))
      );
      if (this.fish.length < targetFish && Math.random() < dt * 1.4) {
        const lushReefs = this.reefs.filter((r) => r.kelpHealth >= 0.45);
        const chosen = lushReefs.length > 0 ? lushReefs[Math.floor(Math.random() * lushReefs.length)] : this.reefs[0];
        this.spawnFish(chosen.id);
      } else if (this.fish.length > targetFish + 3 && Math.random() < dt * 0.5) {
        const removed = this.fish.pop();
        removed?.sprite.destroy();
      }
    }
    updateFish(dt) {
      for (const f of this.fish) {
        const reef = this.reefs[f.reefId] ?? this.reefs[0];
        const toCenterAng = Math.atan2(reef.y - f.y, reef.x - f.x);
        const dist = import_phaser.default.Math.Distance.Between(f.x, f.y, reef.x, reef.y);
        const tangent = toCenterAng + Math.PI / 2 * f.orbitDir;
        const pullWeight = import_phaser.default.Math.Clamp((dist - f.orbitRadius) / 90, -0.5, 0.7);
        const desiredAngle = tangent - pullWeight * f.orbitDir;
        f.angle = import_phaser.default.Math.Angle.RotateTo(f.angle, desiredAngle, 2.6 * dt);
        f.x += Math.cos(f.angle) * f.speed * dt;
        f.y += Math.sin(f.angle) * f.speed * dt;
        f.sprite.setPosition(f.x, f.y);
        f.sprite.setRotation(f.angle + Math.PI / 2);
      }
    }
    updateSonarWaves(dt) {
      for (let i = this.sonarWaves.length - 1; i >= 0; i--) {
        const w = this.sonarWaves[i];
        w.radius += 340 * dt;
        const frac = Math.min(1, w.radius / w.maxRadius);
        w.graphics.setRadius(w.radius).setAlpha(1 - frac);
        if (frac >= 1) {
          w.graphics.destroy();
          this.sonarWaves.splice(i, 1);
        }
      }
      if (this.sonarIndicatorTimer > 0 && this.screen === "playing") {
        this.sonarIndicatorTimer -= dt;
        const cam = this.cameras.main;
        const worldView = cam.worldView;
        const inView = this.sonarTargetX > worldView.x + 40 && this.sonarTargetX < worldView.right - 40 && this.sonarTargetY > worldView.y + 40 && this.sonarTargetY < worldView.bottom - 40;
        if (inView) {
          this.sonarIndicator.setVisible(false);
        } else {
          const ang = Math.atan2(this.sonarTargetY - this.skiffY, this.sonarTargetX - this.skiffX);
          const cx = this.scale.width / 2;
          const cy = this.scale.height / 2;
          const rx = this.scale.width * 0.42;
          const ry = this.scale.height * 0.36;
          this.sonarIndicator.setVisible(true).setPosition(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry).setRotation(ang + Math.PI / 2).setAlpha(Math.min(1, this.sonarIndicatorTimer));
        }
      } else {
        this.sonarIndicator.setVisible(false);
      }
    }
    updateAmbientAtmosphere(dt) {
      const sunAlpha = this.activeHazard === "storm" ? 0.02 : this.activeHazard === "bloom" ? 0.035 : 0.07;
      for (const s of this.sunbeams) {
        s.phase += dt * s.speed;
        s.rect.x = s.baseX + Math.sin(s.phase) * 55;
        s.rect.alpha = sunAlpha * (0.75 + 0.25 * Math.sin(s.phase * 1.6));
      }
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.life -= dt;
        b.sprite.x += b.vx * dt;
        b.sprite.y += b.vy * dt;
        b.vx *= Math.exp(-2.2 * dt);
        b.vy *= Math.exp(-2.2 * dt);
        b.sprite.setAlpha(Math.max(0, b.life / b.maxLife));
        if (b.life <= 0) {
          b.sprite.destroy();
          this.bubbles.splice(i, 1);
        }
      }
    }
    // ==================== YEAR SUMMARY & TELEMETRY ====================
    computeKelpPercent() {
      if (this.reefs.length === 0) return 0;
      const sum = this.reefs.reduce((acc, r) => acc + r.kelpHealth, 0);
      return sum / this.reefs.length * 100;
    }
    captureCanvasSnapshot() {
      try {
        const canvas = this.game.canvas;
        if (!canvas) return "";
        return canvas.toDataURL("image/jpeg", 0.72);
      } catch {
        return "";
      }
    }
    recordBaselineYear0() {
      this.history = [
        {
          year: 0,
          kelpPct: this.computeKelpPercent(),
          urchins: this.urchins.length,
          otters: 0,
          fish: this.fish.length,
          carbonTons: 0,
          score: 0,
          insight: "Baseline survey: Unchecked sea urchins have grazed the reef into barrens.",
          snapshotDataUrl: ""
        }
      ];
    }
    completeCurrentYear() {
      const kelpPct = this.computeKelpPercent();
      const prev = this.history[this.history.length - 1];
      const urchinDelta = this.urchins.length - prev.urchins;
      const kelpDelta = Math.round(kelpPct - prev.kelpPct);
      let insight = "";
      if (urchinDelta < -8 && kelpDelta > 8) {
        insight = `Trophic cascade thriving! Sea otters cut urchins by ${Math.abs(urchinDelta)}, allowing giant kelp canopy to surge +${kelpDelta}%.`;
      } else if (kelpDelta > 5) {
        insight = `Kelp holdfasts are rebounding (+${kelpDelta}% canopy), drawing ${this.fish.length} rockfish into sheltered nurseries.`;
      } else if (this.otters.length < 3) {
        insight = `Urchin grazing remains intense (${this.urchins.length} urchins). Reintroduce more sea otters to trigger canopy recovery.`;
      } else {
        insight = `Your ${this.otters.length} sea otters are holding back urchin barrens. Pair Spore Drones with Sonar Pings to accelerate regrowth.`;
      }
      const snap = {
        year: this.year,
        kelpPct,
        urchins: this.urchins.length,
        otters: this.otters.length,
        fish: this.fish.length,
        carbonTons: this.totalCarbon,
        score: this.score,
        insight,
        snapshotDataUrl: this.captureCanvasSnapshot()
      };
      this.history.push(snap);
      const isFinal = this.year >= TOTAL_YEARS;
      this.screen = isFinal ? "gameover" : "summary";
      this.audio.play("grant", { volume: 0.75 });
      const remaining = UPGRADE_POOL.filter((u) => !this.chosenUpgradeIds.has(u.id));
      const pool = remaining.length >= 3 ? remaining : UPGRADE_POOL;
      this.offeredUpgrades = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
      this.ui.showYearSummary(this.history, this.offeredUpgrades, isFinal);
    }
    syncHud() {
      const stats = {
        year: this.year,
        yearProgress: import_phaser.default.Math.Clamp(this.yearElapsed / YEAR_DURATION_SEC, 0, 1),
        kelpPct: this.computeKelpPercent(),
        urchins: this.urchins.length,
        otters: this.otters.length,
        fish: this.fish.length,
        carbonTons: this.totalCarbon,
        invasiveCount: this.weeds.length,
        activeHazard: this.activeHazard,
        hazardLabel: this.hazardLabel,
        activeTool: this.activeTool,
        cooldowns: {
          otter: import_phaser.default.Math.Clamp(
            this.cooldownTimers.otter / (BASE_COOLDOWNS.otter * this.modifiers.otterCooldownMult),
            0,
            1
          ),
          drone: import_phaser.default.Math.Clamp(this.cooldownTimers.drone / BASE_COOLDOWNS.drone, 0, 1),
          sonar: import_phaser.default.Math.Clamp(this.cooldownTimers.sonar / BASE_COOLDOWNS.sonar, 0, 1)
        },
        score: this.score
      };
      this.ui.updateHud(stats);
    }
    getPublicState() {
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(1, TOTAL_YEARS - this.year + 1),
        year: this.year,
        kelpPct: Math.round(this.computeKelpPercent()),
        urchins: this.urchins.length,
        otters: this.otters.length,
        fish: this.fish.length,
        carbonTons: Math.round(this.totalCarbon),
        activeTool: this.activeTool,
        activeHazard: this.activeHazard,
        player: { x: Math.round(this.skiffX), y: Math.round(this.skiffY) }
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
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const audio = new GameAudio();
    void audio.preload();
    const reefScene = new ReefScene();
    const ui = new GameUI({
      onStart: () => reefScene.startNewGame(),
      onSelectTool: (tool, deployIfTouch) => reefScene.selectTool(tool, Boolean(deployIfTouch)),
      onToggleMute: () => audio.toggleMute(),
      onTogglePause: () => reefScene.togglePause(),
      onAdvanceYear: (upgradeId) => reefScene.advanceFromSummary(upgradeId),
      onPlayAgain: () => reefScene.startNewGame()
    });
    ui.setStartReady(false);
    ui.setMuteLabel(audio.isMuted());
    reefScene.bindExternal(audio, ui, () => {
      ui.setStartReady(true);
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#062124",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        preserveDrawingBuffer: true
        // Enables underwater snapshot capture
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
      scene: [reefScene]
    };
    new import_phaser2.default.Game(config);
    window.game = {
      get state() {
        return reefScene.getPublicState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          reefScene.stepSimulation(dt);
        }
      },
      pause() {
        reefScene.setPaused(true);
        ui.setPauseLabel(true);
      },
      resume() {
        reefScene.setPaused(false);
        ui.setPauseLabel(false);
      },
      selectTool(tool) {
        reefScene.selectTool(tool, false);
      },
      deployActiveTool() {
        return reefScene.deployActiveTool();
      },
      startGame() {
        reefScene.startNewGame();
      },
      advanceFromSummary(upgradeId) {
        reefScene.advanceFromSummary(upgradeId);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW9TdzdjVy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL3NjZW5lcy9SZWVmU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IFJlZWZTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1JlZWZTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IFRvb2xJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHJlZWZTY2VuZSA9IG5ldyBSZWVmU2NlbmUoKTtcblxuICBjb25zdCB1aSA9IG5ldyBHYW1lVUkoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHJlZWZTY2VuZS5zdGFydE5ld0dhbWUoKSxcbiAgICBvblNlbGVjdFRvb2w6ICh0b29sOiBUb29sSWQsIGRlcGxveUlmVG91Y2g/OiBib29sZWFuKSA9PlxuICAgICAgcmVlZlNjZW5lLnNlbGVjdFRvb2wodG9vbCwgQm9vbGVhbihkZXBsb3lJZlRvdWNoKSksXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiBhdWRpby50b2dnbGVNdXRlKCksXG4gICAgb25Ub2dnbGVQYXVzZTogKCkgPT4gcmVlZlNjZW5lLnRvZ2dsZVBhdXNlKCksXG4gICAgb25BZHZhbmNlWWVhcjogKHVwZ3JhZGVJZD86IHN0cmluZykgPT4gcmVlZlNjZW5lLmFkdmFuY2VGcm9tU3VtbWFyeSh1cGdyYWRlSWQpLFxuICAgIG9uUGxheUFnYWluOiAoKSA9PiByZWVmU2NlbmUuc3RhcnROZXdHYW1lKCksXG4gIH0pO1xuXG4gIHVpLnNldFN0YXJ0UmVhZHkoZmFsc2UpO1xuICB1aS5zZXRNdXRlTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICByZWVmU2NlbmUuYmluZEV4dGVybmFsKGF1ZGlvLCB1aSwgKCkgPT4ge1xuICAgIHVpLnNldFN0YXJ0UmVhZHkodHJ1ZSk7XG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MjEyNCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcHJlc2VydmVEcmF3aW5nQnVmZmVyOiB0cnVlLCAvLyBFbmFibGVzIHVuZGVyd2F0ZXIgc25hcHNob3QgY2FwdHVyZVxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGdhbWU6IFBoYXNlci5HYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW3JlZWZTY2VuZV0sXG4gIH07XG5cbiAgbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gcmVlZlNjZW5lLmdldFB1YmxpY1N0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHJlZWZTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHJlZWZTY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB1aS5zZXRQYXVzZUxhYmVsKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgcmVlZlNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB1aS5zZXRQYXVzZUxhYmVsKGZhbHNlKTtcbiAgICB9LFxuICAgIHNlbGVjdFRvb2wodG9vbDogVG9vbElkKSB7XG4gICAgICByZWVmU2NlbmUuc2VsZWN0VG9vbCh0b29sLCBmYWxzZSk7XG4gICAgfSxcbiAgICBkZXBsb3lBY3RpdmVUb29sKCkge1xuICAgICAgcmV0dXJuIHJlZWZTY2VuZS5kZXBsb3lBY3RpdmVUb29sKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICByZWVmU2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBhZHZhbmNlRnJvbVN1bW1hcnkodXBncmFkZUlkPzogc3RyaW5nKSB7XG4gICAgICByZWVmU2NlbmUuYWR2YW5jZUZyb21TdW1tYXJ5KHVwZ3JhZGVJZCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzcGxhc2gnXG4gIHwgJ290dGVyJ1xuICB8ICdzb25hcidcbiAgfCAnc3BvcmUnXG4gIHwgJ3VyY2hpbidcbiAgfCAna2VscCdcbiAgfCAnZ3JhbnQnXG4gIHwgJ3N0b3JtJ1xuICB8ICdjbGljayc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC41OCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAna2VscF9jYXNjYWRlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNzAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8va2VscF90aGVtZS5tcDMnLFxuICAgICAgICBzcGxhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X3NwbGFzaC53YXYnLFxuICAgICAgICBvdHRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfb3R0ZXIud2F2JyxcbiAgICAgICAgc29uYXI6ICdhc3NldHMvYXVkaW8vc2Z4X3NvbmFyLndhdicsXG4gICAgICAgIHNwb3JlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcG9yZS53YXYnLFxuICAgICAgICB1cmNoaW46ICdhc3NldHMvYXVkaW8vc2Z4X3VyY2hpbi53YXYnLFxuICAgICAgICBrZWxwOiAnYXNzZXRzL2F1ZGlvL3NmeF9rZWxwLndhdicsXG4gICAgICAgIGdyYW50OiAnYXNzZXRzL2F1ZGlvL3NmeF9ncmFudC53YXYnLFxuICAgICAgICBzdG9ybTogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rvcm0ud2F2JyxcbiAgICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIGRlY29kZSBtYXkgZGVmZXIgdW50aWwgdW5sb2NrIGluIHN0cmljdCBicm93c2Vyc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCB7XG4gICAgICB2b2x1bWU6IG9wdHM/LnZvbHVtZSA/PyAwLjY1LFxuICAgICAgcmF0ZTogb3B0cz8ucmF0ZSA/PyAxLjAsXG4gICAgICBqaXR0ZXI6IG9wdHM/LmppdHRlciA/PyAwLjA2LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQbGF5ZXJNb2RpZmllcnMsIFVwZ3JhZGVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMTgwMDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSAxMjAwO1xuXG5leHBvcnQgY29uc3QgVE9UQUxfWUVBUlMgPSA1O1xuZXhwb3J0IGNvbnN0IFlFQVJfRFVSQVRJT05fU0VDID0gMzI7XG5cbmV4cG9ydCBjb25zdCBCQVNFX0NPT0xET1dOUyA9IHtcbiAgb3R0ZXI6IDQuMixcbiAgZHJvbmU6IDUuNSxcbiAgc29uYXI6IDQuMCxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWZhdWx0TW9kaWZpZXJzKCk6IFBsYXllck1vZGlmaWVycyB7XG4gIHJldHVybiB7XG4gICAgc2tpZmZTcGVlZE11bHQ6IDEuMCxcbiAgICBvdHRlcnNQZXJEZXBsb3k6IDEsXG4gICAgb3R0ZXJTcGVlZE11bHQ6IDEuMCxcbiAgICBvdHRlckNvb2xkb3duTXVsdDogMS4wLFxuICAgIGRyb25lRHVyYXRpb25Cb251czogMCxcbiAgICBkcm9uZVJhZGl1c011bHQ6IDEuMCxcbiAgICBrZWxwR3Jvd3RoTXVsdDogMS4wLFxuICAgIHN0b3JtUmVzaXN0YW5jZTogMC4wLFxuICAgIHNvbmFyUmFkaXVzTXVsdDogMS4wLFxuICAgIHNvbmFyQm9vc3REdXJhdGlvbjogNS41LFxuICAgIHdlZWRDbGVhclJhZGl1czogNzIsXG4gICAgZmlzaFNwYXduQm9udXM6IDAsXG4gIH07XG59XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFX1BPT0w6IFVwZ3JhZGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnb3R0ZXJfcG9kJyxcbiAgICB0YWc6ICdLZXlzdG9uZSBHcmFudCcsXG4gICAgbmFtZTogJ0JvbmRlZCBPdHRlciBQYWlycycsXG4gICAgZGVzY3JpcHRpb246ICdSZWxlYXNlICsxIGFkZGl0aW9uYWwgc2VhIG90dGVyIG9uIGV2ZXJ5IGRlcGxveW1lbnQgdG8gY29sbGFwc2UgdXJjaGluIGJhcnJlbnMgdHdpY2UgYXMgZmFzdC4nLFxuICAgIGFwcGx5OiAobSkgPT4ge1xuICAgICAgbS5vdHRlcnNQZXJEZXBsb3kgKz0gMTtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdvdHRlcl9mb3JhZ2UnLFxuICAgIHRhZzogJ01hcmluZSBCaW9sb2d5JyxcbiAgICBuYW1lOiAnS2VscC1SYWZ0aW5nIEluc3RpbmN0JyxcbiAgICBkZXNjcmlwdGlvbjogJ1NlYSBvdHRlcnMgc3dpbSBhbmQgZm9yYWdlIDM1JSBmYXN0ZXIsIGFuZCBvdHRlciByZWxlYXNlIGNvb2xkb3duIGRyb3BzIGJ5IDIwJS4nLFxuICAgIGFwcGx5OiAobSkgPT4ge1xuICAgICAgbS5vdHRlclNwZWVkTXVsdCAqPSAxLjM1O1xuICAgICAgbS5vdHRlckNvb2xkb3duTXVsdCAqPSAwLjg7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaHlkcm9fc2tpZmYnLFxuICAgIHRhZzogJ1N1cnZleSBWZXNzZWwnLFxuICAgIG5hbWU6ICdIeWRyby1KZXQgU2tpZmYgSHVsbCcsXG4gICAgZGVzY3JpcHRpb246ICdCb29zdCBzdXJ2ZXkgc2tpZmYgc3BlZWQgYnkgMjglIGFuZCB3aWRlbiB5b3VyIHdha2UgdG8gY2xlYXIgaW52YXNpdmUgd2VlZHMgZWZmb3J0bGVzc2x5LicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLnNraWZmU3BlZWRNdWx0ICo9IDEuMjg7XG4gICAgICBtLndlZWRDbGVhclJhZGl1cyArPSA0MjtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZXNpbGllbnRfc3BvcmVzJyxcbiAgICB0YWc6ICdCb3RhbnkgR3JhbnQnLFxuICAgIG5hbWU6ICdHb2xkZW4gU3BvcmUgQ3VsdHVyZXMnLFxuICAgIGRlc2NyaXB0aW9uOiAnU3BvcmUgRHJvbmVzIGxhc3QgKzRzIGxvbmdlciwgY292ZXIgMzUlIG1vcmUgcmVlZiByb2NrLCBhbmQgYm9vc3Qga2VscCByZWdyb3d0aCBieSAzNSUuJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0uZHJvbmVEdXJhdGlvbkJvbnVzICs9IDQ7XG4gICAgICBtLmRyb25lUmFkaXVzTXVsdCAqPSAxLjM1O1xuICAgICAgbS5rZWxwR3Jvd3RoTXVsdCAqPSAxLjM1O1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3N0b3JtX2FuY2hvcnMnLFxuICAgIHRhZzogJ0NvYXN0YWwgRW5naW5lZXJpbmcnLFxuICAgIG5hbWU6ICdTdG9ybS1CcmVhayBIb2xkZmFzdHMnLFxuICAgIGRlc2NyaXB0aW9uOiAnUmVpbmZvcmNlZCBrZWxwIGhvbGRmYXN0cyByZXNpc3QgNjUlIG9mIFN0b3JtIFN1cmdlIGRhbWFnZSBhbmQgcmVncm93IDIwJSBmYXN0ZXIuJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0uc3Rvcm1SZXNpc3RhbmNlID0gTWF0aC5taW4oMC43NSwgbS5zdG9ybVJlc2lzdGFuY2UgKyAwLjY1KTtcbiAgICAgIG0ua2VscEdyb3d0aE11bHQgKj0gMS4yO1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RlZXBfc29uYXInLFxuICAgIHRhZzogJ0Fjb3VzdGljIEFycmF5JyxcbiAgICBuYW1lOiAnV2lkZS1CYW5kIFNvbmFyIEFycmF5JyxcbiAgICBkZXNjcmlwdGlvbjogJ1NvbmFyIFBpbmcgcmVhY2hlcyA0NSUgZmFydGhlciwgc3R1bnMgdXJjaGlucyBsb25nZXIsIGFuZCBib29zdHMgb3R0ZXIgZm9yYWdpbmcgZm9yICszcy4nLFxuICAgIGFwcGx5OiAobSkgPT4ge1xuICAgICAgbS5zb25hclJhZGl1c011bHQgKj0gMS40NTtcbiAgICAgIG0uc29uYXJCb29zdER1cmF0aW9uICs9IDMuMDtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdudXJzZXJ5X2NvcnJpZG9yJyxcbiAgICB0YWc6ICdIYWJpdGF0IFJlc2VydmUnLFxuICAgIG5hbWU6ICdGaXNoIE51cnNlcnkgU2FuY3R1YXJ5JyxcbiAgICBkZXNjcmlwdGlvbjogJ0x1c2gga2VscCBiZWRzIGF0dHJhY3QgKzQwJSBtb3JlIFBhY2lmaWMgcm9ja2Zpc2ggc2Nob29scyBhbmQgYWNjZWxlcmF0ZSBjYXJib24gY2FwdHVyZS4nLFxuICAgIGFwcGx5OiAobSkgPT4ge1xuICAgICAgbS5maXNoU3Bhd25Cb251cyArPSAwLjQ7XG4gICAgICBtLmtlbHBHcm93dGhNdWx0ICo9IDEuMTU7XG4gICAgfSxcbiAgfSxcbl07XG5cbi8vIDE1IG9yZ2FuaWMgcm9ja3kgcmVlZiB6b25lcyBhY3Jvc3MgdGhlIDE4MDB4MTIwMCBjb3ZlXG5leHBvcnQgY29uc3QgUkVFRl9MQVlPVVQ6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHJhZGl1czogbnVtYmVyOyBpbml0aWFsS2VscDogbnVtYmVyIH0+ID0gW1xuICB7IHg6IDMyMCwgeTogMjcwLCByYWRpdXM6IDk2LCBpbml0aWFsS2VscDogMC4xMiB9LFxuICB7IHg6IDY0MCwgeTogMjIwLCByYWRpdXM6IDEwNSwgaW5pdGlhbEtlbHA6IDAuMzUgfSxcbiAgeyB4OiA5NjAsIHk6IDI1MCwgcmFkaXVzOiAxMDAsIGluaXRpYWxLZWxwOiAwLjA4IH0sXG4gIHsgeDogMTI5MCwgeTogMjMwLCByYWRpdXM6IDEwNCwgaW5pdGlhbEtlbHA6IDAuMjIgfSxcbiAgeyB4OiAxNTQwLCB5OiAzMTAsIHJhZGl1czogOTUsIGluaXRpYWxLZWxwOiAwLjA2IH0sXG5cbiAgeyB4OiAyNTAsIHk6IDU4MCwgcmFkaXVzOiAxMDIsIGluaXRpYWxLZWxwOiAwLjA1IH0sXG4gIHsgeDogNTYwLCB5OiA1MTAsIHJhZGl1czogMTEyLCBpbml0aWFsS2VscDogMC41NSB9LFxuICB7IHg6IDkwMCwgeTogNTcwLCByYWRpdXM6IDExNSwgaW5pdGlhbEtlbHA6IDAuMTQgfSxcbiAgeyB4OiAxMjEwLCB5OiA1MjAsIHJhZGl1czogMTA4LCBpbml0aWFsS2VscDogMC40MiB9LFxuICB7IHg6IDE1MzAsIHk6IDYxMCwgcmFkaXVzOiA5OCwgaW5pdGlhbEtlbHA6IDAuMDggfSxcblxuICB7IHg6IDM0MCwgeTogOTIwLCByYWRpdXM6IDEwMCwgaW5pdGlhbEtlbHA6IDAuMTAgfSxcbiAgeyB4OiA2NjAsIHk6IDg5MCwgcmFkaXVzOiAxMDYsIGluaXRpYWxLZWxwOiAwLjI4IH0sXG4gIHsgeDogOTcwLCB5OiA5NTAsIHJhZGl1czogMTEwLCBpbml0aWFsS2VscDogMC4wNiB9LFxuICB7IHg6IDEzMDAsIHk6IDkwMCwgcmFkaXVzOiAxMDQsIGluaXRpYWxLZWxwOiAwLjE4IH0sXG4gIHsgeDogMTU1MCwgeTogOTQwLCByYWRpdXM6IDk0LCBpbml0aWFsS2VscDogMC4wNCB9LFxuXTtcbiIsICJpbXBvcnQgdHlwZSB7IEVjb1N0YXRzLCBUb29sSWQsIFVwZ3JhZGVEZWYsIFllYXJTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVE9UQUxfWUVBUlMgfSBmcm9tICcuL2NvbmZpZyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFRvb2w6ICh0b29sOiBUb29sSWQsIGRlcGxveUlmVG91Y2g/OiBib29sZWFuKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IGJvb2xlYW47XG4gIG9uQWR2YW5jZVllYXI6IChzZWxlY3RlZFVwZ3JhZGVJZD86IHN0cmluZykgPT4gdm9pZDtcbiAgb25QbGF5QWdhaW46ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3M7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIG1vZGFsT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1vdmVybGF5JykhO1xuXG4gIHByaXZhdGUgaHVkWWVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQteWVhcicpITtcbiAgcHJpdmF0ZSBodWRZZWFyQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC15ZWFyLWJhcicpITtcbiAgcHJpdmF0ZSBodWRLZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1rZWxwJykhO1xuICBwcml2YXRlIGh1ZFVyY2hpbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXVyY2hpbnMnKSE7XG4gIHByaXZhdGUgaHVkT3R0ZXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vdHRlcnMnKSE7XG4gIHByaXZhdGUgaHVkRmlzaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZmlzaCcpITtcbiAgcHJpdmF0ZSBodWRDYXJib24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhcmJvbicpITtcbiAgcHJpdmF0ZSBodWRPYmplY3RpdmVUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1vYmplY3RpdmUtdGV4dCcpITtcbiAgcHJpdmF0ZSBoYXphcmRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGF6YXJkLWJhbm5lcicpITtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Nb2RhbE5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1vZGFsLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtaGludCcpITtcblxuICBwcml2YXRlIG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgbW9kYWxJbnNpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWluc2lnaHQnKSE7XG4gIHByaXZhdGUgbW9kYWxCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWRnZScpITtcbiAgcHJpdmF0ZSBjaGFydFllYXJTcGFuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXJ0LXllYXItc3BhbicpITtcbiAgcHJpdmF0ZSBzbmFwc2hvdFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbmFwc2hvdC1zdGF0dXMnKSE7XG4gIHByaXZhdGUgc25hcHNob3RJbWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc25hcHNob3QtaW1nJykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5TWV0cmljcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1ldHJpY3MnKSE7XG4gIHByaXZhdGUgZ3JhbnRzU2VjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmFudHMtc2VjdGlvbicpITtcbiAgcHJpdmF0ZSBncmFudHNIZWFkaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyYW50cy1oZWFkaW5nJykhO1xuICBwcml2YXRlIGdyYW50c0dyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhbnRzLWdyaWQnKSE7XG4gIHByaXZhdGUgdGltZWxpbmVDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGltZWxpbmUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b29sQnRuczogUmVjb3JkPFRvb2xJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+O1xuICBwcml2YXRlIHRvb2xDZEJhcnM6IFJlY29yZDxUb29sSWQsIEhUTUxFbGVtZW50PjtcbiAgcHJpdmF0ZSB0b29sU3ViczogUmVjb3JkPFRvb2xJZCwgSFRNTEVsZW1lbnQ+O1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRVcGdyYWRlSWQ6IHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgcHJpdmF0ZSBpc0ZpbmFsU3VtbWFyeSA9IGZhbHNlO1xuICBwcml2YXRlIGNoYXJ0QW5pbVJhZiA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcyA/PyBmYWxzZTtcblxuICAgIHRoaXMudG9vbEJ0bnMgPSB7XG4gICAgICBvdHRlcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtb3R0ZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICAgIGRyb25lOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1kcm9uZScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgICAgc29uYXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXNvbmFyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgfTtcbiAgICB0aGlzLnRvb2xDZEJhcnMgPSB7XG4gICAgICBvdHRlcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NkLW90dGVyJykhLFxuICAgICAgZHJvbmU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjZC1kcm9uZScpISxcbiAgICAgIHNvbmFyOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2Qtc29uYXInKSEsXG4gICAgfTtcbiAgICB0aGlzLnRvb2xTdWJzID0ge1xuICAgICAgb3R0ZXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLW90dGVyLXN1YicpISxcbiAgICAgIGRyb25lOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1kcm9uZS1zdWInKSEsXG4gICAgICBzb25hcjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2wtc29uYXItc3ViJykhLFxuICAgIH07XG5cbiAgICBpZiAodGhpcy5pc0NvYXJzZVBvaW50ZXIpIHtcbiAgICAgIHRoaXMudGl0bGVIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RvdWNoICYgZHJhZyB3YXRlciB0byBzdGVlciBza2lmZiBcdTAwQjcgVGFwIGEgdG9vbCBidXR0b24gdG8gZGVwbG95IGF0IHlvdXIgc2tpZmYnO1xuICAgIH1cblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gdGl0bGUgb3ZlcmxheSB0byBzdGFydCBjbGVhbmx5IG9uIG1vYmlsZVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY29uc3QgcGF1c2VkID0gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVQYXVzZSgpO1xuICAgICAgdGhpcy5zZXRQYXVzZUxhYmVsKHBhdXNlZCk7XG4gICAgfSk7XG5cbiAgICAoWydvdHRlcicsICdkcm9uZScsICdzb25hciddIGFzIFRvb2xJZFtdKS5mb3JFYWNoKCh0b29sKSA9PiB7XG4gICAgICB0aGlzLnRvb2xCdG5zW3Rvb2xdLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgLy8gT24gdG91Y2ggb3IgY2xpY2tpbmcgYW4gYWxyZWFkeS1hY3RpdmUgdG9vbCwgYWxzbyB0cmlnZ2VyIGltbWVkaWF0ZSBkZXBsb3ltZW50XG4gICAgICAgIGNvbnN0IGFscmVhZHlBY3RpdmUgPSB0aGlzLnRvb2xCdG5zW3Rvb2xdLmNsYXNzTGlzdC5jb250YWlucygnYWN0aXZlJyk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VG9vbCh0b29sLCB0aGlzLmlzQ29hcnNlUG9pbnRlciB8fCBhbHJlYWR5QWN0aXZlKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Nb2RhbE5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGlmICh0aGlzLmlzRmluYWxTdW1tYXJ5KSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUFnYWluKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkFkdmFuY2VZZWFyKHRoaXMuc2VsZWN0ZWRVcGdyYWRlSWQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFN0YXJ0UmVhZHkocmVhZHk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gIXJlYWR5O1xuICB9XG5cbiAgcHVibGljIHNldE11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlTGFiZWwocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHBhdXNlZCA/ICdSRVNVTUUnIDogJ1BBVVNFJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW5jZWxDaGFydEFuaW0oKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1BsYXlpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5jYW5jZWxDaGFydEFuaW0oKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zZXRQYXVzZUxhYmVsKGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoc3RhdHM6IEVjb1N0YXRzKTogdm9pZCB7XG4gICAgdGhpcy5odWRZZWFyLnRleHRDb250ZW50ID0gYFllYXIgJHtzdGF0cy55ZWFyfSAvICR7VE9UQUxfWUVBUlN9YDtcbiAgICB0aGlzLmh1ZFllYXJCYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHN0YXRzLnllYXJQcm9ncmVzcyAqIDEwMCl9JWA7XG4gICAgdGhpcy5odWRLZWxwLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0cy5rZWxwUGN0KX0lYDtcbiAgICB0aGlzLmh1ZFVyY2hpbnMudGV4dENvbnRlbnQgPSBgJHtzdGF0cy51cmNoaW5zfWA7XG4gICAgdGhpcy5odWRPdHRlcnMudGV4dENvbnRlbnQgPSBgJHtzdGF0cy5vdHRlcnN9YDtcbiAgICB0aGlzLmh1ZEZpc2gudGV4dENvbnRlbnQgPSBgJHtzdGF0cy5maXNofWA7XG4gICAgdGhpcy5odWRDYXJib24udGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRzLmNhcmJvblRvbnMpfXRgO1xuXG4gICAgLy8gVG9vbCBhY3RpdmUgJiBjb29sZG93biBiYXJzXG4gICAgKFsnb3R0ZXInLCAnZHJvbmUnLCAnc29uYXInXSBhcyBUb29sSWRbXSkuZm9yRWFjaCgodG9vbCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy50b29sQnRuc1t0b29sXTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzdGF0cy5hY3RpdmVUb29sID09PSB0b29sKTtcbiAgICAgIGNvbnN0IGNkID0gc3RhdHMuY29vbGRvd25zW3Rvb2xdO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ29uLWNvb2xkb3duJywgY2QgPiAwLjAxKTtcbiAgICAgIHRoaXMudG9vbENkQmFyc1t0b29sXS5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoY2QgKiAxMDApfSVgO1xuICAgIH0pO1xuXG4gICAgdGhpcy50b29sU3Vicy5vdHRlci50ZXh0Q29udGVudCA9IHN0YXRzLmNvb2xkb3ducy5vdHRlciA+IDAgPyAnUmVjaGFyZ2luZy4uLicgOiAnUmVsZWFzZSBwb2QnO1xuICAgIHRoaXMudG9vbFN1YnMuZHJvbmUudGV4dENvbnRlbnQgPSBzdGF0cy5jb29sZG93bnMuZHJvbmUgPiAwID8gJ1JlY2hhcmdpbmcuLi4nIDogJ1Jlc2VlZCByb2NrJztcbiAgICB0aGlzLnRvb2xTdWJzLnNvbmFyLnRleHRDb250ZW50ID0gc3RhdHMuY29vbGRvd25zLnNvbmFyID4gMCA/ICdSZWNoYXJnaW5nLi4uJyA6ICdUcmFjayAmIGJvb3N0JztcblxuICAgIC8vIEhhemFyZCBiYW5uZXJcbiAgICBpZiAoc3RhdHMuYWN0aXZlSGF6YXJkICE9PSAnbm9uZScgJiYgc3RhdHMuaGF6YXJkTGFiZWwpIHtcbiAgICAgIHRoaXMuaGF6YXJkQmFubmVyLnRleHRDb250ZW50ID0gc3RhdHMuaGF6YXJkTGFiZWw7XG4gICAgICB0aGlzLmhhemFyZEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nLCAncG9zaXRpdmUnKTtcbiAgICB9IGVsc2UgaWYgKHN0YXRzLmtlbHBQY3QgPj0gNzUpIHtcbiAgICAgIHRoaXMuaGF6YXJkQmFubmVyLnRleHRDb250ZW50ID0gJ1Rocml2aW5nIENhbm9weSEgRmlzaCBudXJzZXJpZXMgJiBjYXJib24gY2FwdHVyZSBzdXJnaW5nLic7XG4gICAgICB0aGlzLmhhemFyZEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaGF6YXJkQmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Bvc2l0aXZlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGF6YXJkQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIER5bmFtaWMgZWNvbG9naWNhbCBvYmplY3RpdmUgaGludFxuICAgIGlmIChzdGF0cy5vdHRlcnMgPCAyKSB7XG4gICAgICB0aGlzLmh1ZE9iamVjdGl2ZVRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnUmVsZWFzZSBTZWEgT3R0ZXJzIG5lYXIgcHVycGxlIHVyY2hpbiBiYXJyZW5zIHRvIGJyZWFrIGdyYXppbmcgcHJlc3N1cmUuJztcbiAgICB9IGVsc2UgaWYgKHN0YXRzLmludmFzaXZlQ291bnQgPiAyKSB7XG4gICAgICB0aGlzLmh1ZE9iamVjdGl2ZVRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnRHJpdmUgdGhyb3VnaCByZWRkaXNoIGludmFzaXZlIHdlZWRzIG9yIGRlcGxveSBhIFNwb3JlIERyb25lIHRvIGNsZWFyIHRoZW0uJztcbiAgICB9IGVsc2UgaWYgKHN0YXRzLnVyY2hpbnMgPiAyOCkge1xuICAgICAgdGhpcy5odWRPYmplY3RpdmVUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1VzZSBTb25hciBQaW5nICgzKSB0byBsb2NhdGUgZGVuc2UgdXJjaGluIGNsdXN0ZXJzIGFuZCBib29zdCBuZWFyYnkgb3R0ZXJzLic7XG4gICAgfSBlbHNlIGlmIChzdGF0cy5rZWxwUGN0IDwgNjApIHtcbiAgICAgIHRoaXMuaHVkT2JqZWN0aXZlVGV4dC50ZXh0Q29udGVudCA9XG4gICAgICAgICdEZXBsb3kgU3BvcmUgRHJvbmVzICgyKSBvdmVyIGJhcmUgcmVlZiByb2NrIHRvIGFjY2VsZXJhdGUgZ2lhbnQga2VscCByZWdyb3d0aC4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZE9iamVjdGl2ZVRleHQudGV4dENvbnRlbnQgPVxuICAgICAgICAnUHJvdGVjdCB0aGUgcmVib3VuZGluZyBjYW5vcHkgZnJvbSBzdG9ybXMgYW5kIHdhdGNoIGZpc2ggbnVyc2VyaWVzIGZsb3VyaXNoISc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dZZWFyU3VtbWFyeShcbiAgICBoaXN0b3J5OiBZZWFyU25hcHNob3RbXSxcbiAgICB1cGdyYWRlczogVXBncmFkZURlZltdLFxuICAgIGlzRmluYWw6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5pc0ZpbmFsU3VtbWFyeSA9IGlzRmluYWw7XG4gICAgY29uc3QgbGF0ZXN0ID0gaGlzdG9yeVtoaXN0b3J5Lmxlbmd0aCAtIDFdO1xuICAgIHRoaXMudWlMYXllci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGlmIChpc0ZpbmFsKSB7XG4gICAgICBjb25zdCBncmFkZSA9XG4gICAgICAgIGxhdGVzdC5rZWxwUGN0ID49IDc4XG4gICAgICAgICAgPyAnUyBcdTAwQjcgVGhyaXZpbmcgU2FuY3R1YXJ5J1xuICAgICAgICAgIDogbGF0ZXN0LmtlbHBQY3QgPj0gNThcbiAgICAgICAgICAgID8gJ0EgXHUwMEI3IFJlc3RvcmVkIEZvcmVzdCdcbiAgICAgICAgICAgIDogbGF0ZXN0LmtlbHBQY3QgPj0gMzhcbiAgICAgICAgICAgICAgPyAnQiBcdTAwQjcgUmVjb3ZlcmluZyBSZWVmJ1xuICAgICAgICAgICAgICA6ICdDIFx1MDBCNyBGcmFnaWxlIEJhcnJlbic7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSAnNS1ZZWFyIFJlc3RvcmF0aW9uIENvbXBsZXRlJztcbiAgICAgIHRoaXMubW9kYWxCYWRnZS50ZXh0Q29udGVudCA9IGAke2dyYWRlfSBcdTAwQjcgJHtsYXRlc3Quc2NvcmV9IHB0c2A7XG4gICAgICB0aGlzLmdyYW50c1NlY3Rpb24uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0bk1vZGFsTmV4dC50ZXh0Q29udGVudCA9ICdOZXcgNS1ZZWFyIFN1cnZleSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IGBZZWFyICR7bGF0ZXN0LnllYXJ9IEVjb2xvZ2ljYWwgRmllbGQgUmVwb3J0YDtcbiAgICAgIHRoaXMubW9kYWxCYWRnZS50ZXh0Q29udGVudCA9IGBTY29yZTogJHtsYXRlc3Quc2NvcmV9YDtcbiAgICAgIHRoaXMuZ3JhbnRzU2VjdGlvbi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZ3JhbnRzSGVhZGluZy50ZXh0Q29udGVudCA9IGBZZWFyICR7bGF0ZXN0LnllYXJ9IEVjb3N5c3RlbSBHcmFudCBcdTIwMTQgU2VsZWN0IDEgVXBncmFkZWA7XG4gICAgICB0aGlzLmJ0bk1vZGFsTmV4dC50ZXh0Q29udGVudCA9IGBCZWdpbiBZZWFyICR7bGF0ZXN0LnllYXIgKyAxfWA7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbEluc2lnaHQudGV4dENvbnRlbnQgPSBsYXRlc3QuaW5zaWdodDtcbiAgICB0aGlzLmNoYXJ0WWVhclNwYW4udGV4dENvbnRlbnQgPSBgWWVhcnMgMFx1MjAxMyR7bGF0ZXN0LnllYXJ9YDtcbiAgICB0aGlzLnNuYXBzaG90U3RhdHVzLnRleHRDb250ZW50ID0gYFllYXIgJHtsYXRlc3QueWVhcn0gQ2Fub3B5OiAke01hdGgucm91bmQobGF0ZXN0LmtlbHBQY3QpfSVgO1xuXG4gICAgaWYgKGxhdGVzdC5zbmFwc2hvdERhdGFVcmwpIHtcbiAgICAgIHRoaXMuc25hcHNob3RJbWcuc3JjID0gbGF0ZXN0LnNuYXBzaG90RGF0YVVybDtcbiAgICB9XG5cbiAgICB0aGlzLnN1bW1hcnlNZXRyaWNzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtbWluaVwiPjxkaXYgY2xhc3M9XCJtLWxibFwiPktlbHAgQ2Fub3B5PC9kaXY+PGRpdiBjbGFzcz1cIm0tdmFsXCIgc3R5bGU9XCJjb2xvcjojN2FmMGMyXCI+JHtNYXRoLnJvdW5kKGxhdGVzdC5rZWxwUGN0KX0lPC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLW1pbmlcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5QdXJwbGUgVXJjaGluczwvZGl2PjxkaXYgY2xhc3M9XCJtLXZhbFwiIHN0eWxlPVwiY29sb3I6I2I2ODBmZlwiPiR7bGF0ZXN0LnVyY2hpbnN9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLW1pbmlcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5GaXNoIE51cnNlcmllczwvZGl2PjxkaXYgY2xhc3M9XCJtLXZhbFwiIHN0eWxlPVwiY29sb3I6IzhhZDhmZlwiPiR7bGF0ZXN0LmZpc2h9PC9kaXY+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLW1pbmlcIj48ZGl2IGNsYXNzPVwibS1sYmxcIj5DT1x1MjA4MiBDYXB0dXJlZDwvZGl2PjxkaXYgY2xhc3M9XCJtLXZhbFwiIHN0eWxlPVwiY29sb3I6I2ZmZDk4YVwiPiR7TWF0aC5yb3VuZChsYXRlc3QuY2FyYm9uVG9ucyl9IHRvbnM8L2Rpdj48L2Rpdj5cbiAgICBgO1xuXG4gICAgLy8gUmVuZGVyIGdyYW50IGNhcmRzXG4gICAgdGhpcy5ncmFudHNHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMuc2VsZWN0ZWRVcGdyYWRlSWQgPSB1cGdyYWRlc1swXT8uaWQ7XG4gICAgaWYgKCFpc0ZpbmFsKSB7XG4gICAgICB1cGdyYWRlcy5mb3JFYWNoKCh1cGcsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBjYXJkLmNsYXNzTmFtZSA9ICdncmFudC1jYXJkJyArIChpZHggPT09IDAgPyAnIHNlbGVjdGVkJyA6ICcnKTtcbiAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJncmFudC10YWdcIj4ke3VwZy50YWd9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ3JhbnQtbmFtZVwiPiR7dXBnLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ3JhbnQtZGVzY1wiPiR7dXBnLmRlc2NyaXB0aW9ufTwvc3Bhbj5cbiAgICAgICAgYDtcbiAgICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkVXBncmFkZUlkID0gdXBnLmlkO1xuICAgICAgICAgIHRoaXMuZ3JhbnRzR3JpZC5xdWVyeVNlbGVjdG9yQWxsKCcuZ3JhbnQtY2FyZCcpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICAgICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZCcpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuZ3JhbnRzR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYW5pbWF0ZVRpbWVsaW5lQ2hhcnQoaGlzdG9yeSk7XG4gIH1cblxuICBwcml2YXRlIGNhbmNlbENoYXJ0QW5pbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jaGFydEFuaW1SYWYpIHtcbiAgICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMuY2hhcnRBbmltUmFmKTtcbiAgICAgIHRoaXMuY2hhcnRBbmltUmFmID0gMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFuaW1hdGVUaW1lbGluZUNoYXJ0KGhpc3Rvcnk6IFllYXJTbmFwc2hvdFtdKTogdm9pZCB7XG4gICAgdGhpcy5jYW5jZWxDaGFydEFuaW0oKTtcbiAgICBjb25zdCBzdGFydFRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBkdXJhdGlvbk1zID0gNzUwO1xuXG4gICAgY29uc3QgcmVuZGVyRnJhbWUgPSAobm93OiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gTWF0aC5taW4oMSwgKG5vdyAtIHN0YXJ0VGltZSkgLyBkdXJhdGlvbk1zKTtcbiAgICAgIHRoaXMuZHJhd1RpbWVsaW5lQ2hhcnQoaGlzdG9yeSwgcHJvZ3Jlc3MpO1xuICAgICAgaWYgKHByb2dyZXNzIDwgMSkge1xuICAgICAgICB0aGlzLmNoYXJ0QW5pbVJhZiA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShyZW5kZXJGcmFtZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNoYXJ0QW5pbVJhZiA9IDA7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLmRyYXdUaW1lbGluZUNoYXJ0KGhpc3RvcnksIDAuMDUpO1xuICAgIHRoaXMuY2hhcnRBbmltUmFmID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHJlbmRlckZyYW1lKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpbWVsaW5lQ2hhcnQoaGlzdG9yeTogWWVhclNuYXBzaG90W10sIHByb2dyZXNzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW52YXMgPSB0aGlzLnRpbWVsaW5lQ2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBjb25zdCB3ID0gY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSBjYW52YXMuaGVpZ2h0O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGdyaWRcbiAgICBjb25zdCBwYWRMID0gMzQ7XG4gICAgY29uc3QgcGFkUiA9IDE2O1xuICAgIGNvbnN0IHBhZFQgPSAxNDtcbiAgICBjb25zdCBwYWRCID0gMjY7XG4gICAgY29uc3QgcGxvdFcgPSB3IC0gcGFkTCAtIHBhZFI7XG4gICAgY29uc3QgcGxvdEggPSBoIC0gcGFkVCAtIHBhZEI7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNCwgMjQsIDI4LCAwLjg1KSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTE0LCAyMTIsIDE4MCwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDQ7IGkrKykge1xuICAgICAgY29uc3QgeSA9IHBhZFQgKyAocGxvdEggKiBpKSAvIDQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHBhZEwsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gcGFkUiwgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gWC1heGlzIHllYXIgdGlja3MgKDAuLjUpXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOWFjOGJjJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm9IVUQsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGZvciAobGV0IHlyID0gMDsgeXIgPD0gVE9UQUxfWUVBUlM7IHlyKyspIHtcbiAgICAgIGNvbnN0IHggPSBwYWRMICsgKHBsb3RXICogeXIpIC8gVE9UQUxfWUVBUlM7XG4gICAgICBjdHguZmlsbFRleHQoYFkke3lyfWAsIHgsIGggLSA4KTtcbiAgICB9XG5cbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFRleHQoJzEwMCcsIHBhZEwgLSA2LCBwYWRUICsgNCk7XG4gICAgY3R4LmZpbGxUZXh0KCc1MCcsIHBhZEwgLSA2LCBwYWRUICsgcGxvdEggLyAyICsgNCk7XG4gICAgY3R4LmZpbGxUZXh0KCcwJywgcGFkTCAtIDYsIHBhZFQgKyBwbG90SCArIDQpO1xuXG4gICAgaWYgKGhpc3RvcnkubGVuZ3RoIDwgMikgcmV0dXJuO1xuXG4gICAgY29uc3QgbWF4VXJjaGluID0gTWF0aC5tYXgoNzAsIC4uLmhpc3RvcnkubWFwKChkKSA9PiBkLnVyY2hpbnMpKTtcbiAgICBjb25zdCBtYXhGaXNoID0gTWF0aC5tYXgoNDUsIC4uLmhpc3RvcnkubWFwKChkKSA9PiBkLmZpc2gpKTtcbiAgICBjb25zdCBtYXhDYXJib24gPSBNYXRoLm1heCgxMjAsIC4uLmhpc3RvcnkubWFwKChkKSA9PiBkLmNhcmJvblRvbnMpKTtcblxuICAgIGNvbnN0IHNlcmllczogQXJyYXk8eyBjb2xvcjogc3RyaW5nOyB2YWx1ZXM6IG51bWJlcltdIH0+ID0gW1xuICAgICAgeyBjb2xvcjogJyNiNjgwZmYnLCB2YWx1ZXM6IGhpc3RvcnkubWFwKChkKSA9PiBNYXRoLm1pbigxLCBkLnVyY2hpbnMgLyBtYXhVcmNoaW4pKSB9LFxuICAgICAgeyBjb2xvcjogJyM1NmU4YWYnLCB2YWx1ZXM6IGhpc3RvcnkubWFwKChkKSA9PiBNYXRoLm1pbigxLCBkLmtlbHBQY3QgLyAxMDApKSB9LFxuICAgICAgeyBjb2xvcjogJyNmMmI4NTcnLCB2YWx1ZXM6IGhpc3RvcnkubWFwKChkKSA9PiBNYXRoLm1pbigxLCBkLmZpc2ggLyBtYXhGaXNoKSkgfSxcbiAgICAgIHsgY29sb3I6ICcjNmNkNGZmJywgdmFsdWVzOiBoaXN0b3J5Lm1hcCgoZCkgPT4gTWF0aC5taW4oMSwgZC5jYXJib25Ub25zIC8gbWF4Q2FyYm9uKSkgfSxcbiAgICBdO1xuXG4gICAgY29uc3QgdG90YWxTZWdzID0gaGlzdG9yeS5sZW5ndGggLSAxO1xuICAgIGNvbnN0IGRyYXdMaW1pdCA9IHByb2dyZXNzICogdG90YWxTZWdzO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHNlcmllcykge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGhpc3RvcnkubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgeCA9IHBhZEwgKyAocGxvdFcgKiBoaXN0b3J5W2ldLnllYXIpIC8gVE9UQUxfWUVBUlM7XG4gICAgICAgIGNvbnN0IHkgPSBwYWRUICsgcGxvdEggKiAoMSAtIHMudmFsdWVzW2ldKTtcbiAgICAgICAgaWYgKGkgPT09IDApIHtcbiAgICAgICAgICBjdHgubW92ZVRvKHgsIHkpO1xuICAgICAgICB9IGVsc2UgaWYgKGkgPD0gTWF0aC5mbG9vcihkcmF3TGltaXQpKSB7XG4gICAgICAgICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCBmcmFjID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgZHJhd0xpbWl0IC0gKGkgLSAxKSkpO1xuICAgICAgICAgIGNvbnN0IHByZXZYID0gcGFkTCArIChwbG90VyAqIGhpc3RvcnlbaSAtIDFdLnllYXIpIC8gVE9UQUxfWUVBUlM7XG4gICAgICAgICAgY29uc3QgcHJldlkgPSBwYWRUICsgcGxvdEggKiAoMSAtIHMudmFsdWVzW2kgLSAxXSk7XG4gICAgICAgICAgY3R4LmxpbmVUbyhwcmV2WCArICh4IC0gcHJldlgpICogZnJhYywgcHJldlkgKyAoeSAtIHByZXZZKSAqIGZyYWMpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIERyYXcgZGF0YSBwb2ludHNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBoaXN0b3J5Lmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpID4gZHJhd0xpbWl0ICsgMC4wMSkgYnJlYWs7XG4gICAgICAgIGNvbnN0IHggPSBwYWRMICsgKHBsb3RXICogaGlzdG9yeVtpXS55ZWFyKSAvIFRPVEFMX1lFQVJTO1xuICAgICAgICBjb25zdCB5ID0gcGFkVCArIHBsb3RIICogKDEgLSBzLnZhbHVlc1tpXSk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyh4LCB5LCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBCQVNFX0NPT0xET1dOUyxcbiAgY3JlYXRlRGVmYXVsdE1vZGlmaWVycyxcbiAgUkVFRl9MQVlPVVQsXG4gIFRPVEFMX1lFQVJTLFxuICBVUEdSQURFX1BPT0wsXG4gIFdPUkxEX0hFSUdIVCxcbiAgV09STERfV0lEVEgsXG4gIFlFQVJfRFVSQVRJT05fU0VDLFxufSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHR5cGUge1xuICBFY29TdGF0cyxcbiAgR2FtZVNjcmVlbixcbiAgSGF6YXJkVHlwZSxcbiAgUGxheWVyTW9kaWZpZXJzLFxuICBUb29sSWQsXG4gIFVwZ3JhZGVEZWYsXG4gIFllYXJTbmFwc2hvdCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVVSSB9IGZyb20gJy4uL3VpJztcblxuaW50ZXJmYWNlIFJlZWZab25lIHtcbiAgaWQ6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBrZWxwSGVhbHRoOiBudW1iZXI7IC8vIDAuLjFcbiAgcm9ja1Nwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBrZWxwTWFpbjogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAga2VscFN1YkE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGtlbHBTdWJCOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBiYXJyZW5SaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwaW5nSGlnaGxpZ2h0VGltZXI6IG51bWJlcjtcbiAgc3dheVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBVcmNoaW5FbnRpdHkge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdGFyZ2V0UmVlZklkOiBudW1iZXI7XG4gIHN0dW5UaW1lcjogbnVtYmVyO1xuICBncmF6ZUNvb2xkb3duOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwdWxzZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBPdHRlckVudGl0eSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBmb3JhZ2VDb29sZG93bjogbnVtYmVyO1xuICBib29zdFRpbWVyOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuaW50ZXJmYWNlIERyb25lRW50aXR5IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBwdWxzZVRpbWVyOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xufVxuXG5pbnRlcmZhY2UgRmlzaEVudGl0eSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICByZWVmSWQ6IG51bWJlcjtcbiAgb3JiaXRSYWRpdXM6IG51bWJlcjtcbiAgb3JiaXREaXI6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xufVxuXG5pbnRlcmZhY2UgV2VlZEVudGl0eSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByZWVmSWQ6IG51bWJlcjtcbiAgaHA6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBTb25hcldhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBncmFwaGljczogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nQnViYmxlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3VuYmVhbVJpYmJvbiB7XG4gIHJlY3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGJhc2VYOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBSZWVmU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogR2FtZUF1ZGlvO1xuICBwcml2YXRlIHVpITogR2FtZVVJO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgeWVhciA9IDE7XG4gIHByaXZhdGUgeWVhckVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHRvdGFsQ2FyYm9uID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbW9kaWZpZXJzOiBQbGF5ZXJNb2RpZmllcnMgPSBjcmVhdGVEZWZhdWx0TW9kaWZpZXJzKCk7XG4gIHByaXZhdGUgY2hvc2VuVXBncmFkZUlkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIGhpc3Rvcnk6IFllYXJTbmFwc2hvdFtdID0gW107XG4gIHByaXZhdGUgb2ZmZXJlZFVwZ3JhZGVzOiBVcGdyYWRlRGVmW10gPSBbXTtcblxuICAvLyBUb29sIHN0YXRlXG4gIHByaXZhdGUgYWN0aXZlVG9vbDogVG9vbElkID0gJ290dGVyJztcbiAgcHJpdmF0ZSBjb29sZG93blRpbWVyczogUmVjb3JkPFRvb2xJZCwgbnVtYmVyPiA9IHsgb3R0ZXI6IDAsIGRyb25lOiAwLCBzb25hcjogMCB9O1xuXG4gIC8vIEhhemFyZCBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZUhhemFyZDogSGF6YXJkVHlwZSA9ICdub25lJztcbiAgcHJpdmF0ZSBoYXphcmRUaW1lciA9IDA7XG4gIHByaXZhdGUgaGF6YXJkQ29vbGRvd24gPSAxNDtcbiAgcHJpdmF0ZSBoYXphcmRMYWJlbCA9ICcnO1xuICBwcml2YXRlIHN0b3JtR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmxvb21PdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdG9ybU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIC8vIFdvcmxkICYgZW50aXRpZXNcbiAgcHJpdmF0ZSBzZWFiZWQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBza2lmZiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBza2lmZlggPSBXT1JMRF9XSURUSCAqIDAuNTtcbiAgcHJpdmF0ZSBza2lmZlkgPSBXT1JMRF9IRUlHSFQgKiAwLjUyO1xuICBwcml2YXRlIHNraWZmVnggPSAwO1xuICBwcml2YXRlIHNraWZmVnkgPSAwO1xuICBwcml2YXRlIHNraWZmQW5nbGUgPSAtTWF0aC5QSSAvIDI7XG4gIHByaXZhdGUgd2FrZVRpbWVyID0gMDtcblxuICBwcml2YXRlIHJlZWZzOiBSZWVmWm9uZVtdID0gW107XG4gIHByaXZhdGUgdXJjaGluczogVXJjaGluRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBvdHRlcnM6IE90dGVyRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBkcm9uZXM6IERyb25lRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBmaXNoOiBGaXNoRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSB3ZWVkczogV2VlZEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgc29uYXJXYXZlczogU29uYXJXYXZlW10gPSBbXTtcbiAgcHJpdmF0ZSBidWJibGVzOiBGbG9hdGluZ0J1YmJsZVtdID0gW107XG4gIHByaXZhdGUgc3VuYmVhbXM6IFN1bmJlYW1SaWJib25bXSA9IFtdO1xuICBwcml2YXRlIHNvbmFySW5kaWNhdG9yITogUGhhc2VyLkdhbWVPYmplY3RzLlRyaWFuZ2xlO1xuICBwcml2YXRlIHNvbmFySW5kaWNhdG9yVGltZXIgPSAwO1xuICBwcml2YXRlIHNvbmFyVGFyZ2V0WCA9IFdPUkxEX1dJRFRIICogMC41O1xuICBwcml2YXRlIHNvbmFyVGFyZ2V0WSA9IFdPUkxEX0hFSUdIVCAqIDAuNTtcblxuICAvLyBJbnB1dFxuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlzPzoge1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgb25lOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHR3bzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB0aHJlZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBtOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgcG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyV29ybGRYID0gV09STERfV0lEVEggKiAwLjU7XG4gIHByaXZhdGUgcG9pbnRlcldvcmxkWSA9IFdPUkxEX0hFSUdIVCAqIDAuNTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blRpbWUgPSAwO1xuICBwcml2YXRlIHBvaW50ZXJNb3ZlZERpc3QgPSAwO1xuICBwcml2YXRlIHBvaW50ZXJTdGFydFggPSAwO1xuICBwcml2YXRlIHBvaW50ZXJTdGFydFkgPSAwO1xuXG4gIC8vIFRpbWluZyAmIHNpbXVsYXRpb24gYWNjdW11bGF0b3JzXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgdXJjaGluU3Bhd25BY2N1bSA9IDA7XG4gIHByaXZhdGUgaHVkU3luY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUmVhZHlDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdSZWVmU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGJpbmRFeHRlcm5hbChhdWRpbzogR2FtZUF1ZGlvLCB1aTogR2FtZVVJLCBvblJlYWR5PzogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnVpID0gdWk7XG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2sgPSBvblJlYWR5O1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy55ZWFyID0gMTtcbiAgICB0aGlzLnllYXJFbGFwc2VkID0gMDtcbiAgICB0aGlzLnRvdGFsQ2FyYm9uID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm1vZGlmaWVycyA9IGNyZWF0ZURlZmF1bHRNb2RpZmllcnMoKTtcbiAgICB0aGlzLmNob3NlblVwZ3JhZGVJZHMuY2xlYXIoKTtcbiAgICB0aGlzLmhpc3RvcnkgPSBbXTtcbiAgICB0aGlzLm9mZmVyZWRVcGdyYWRlcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlVG9vbCA9ICdvdHRlcic7XG4gICAgdGhpcy5jb29sZG93blRpbWVycyA9IHsgb3R0ZXI6IDAsIGRyb25lOiAwLCBzb25hcjogMCB9O1xuICAgIHRoaXMuYWN0aXZlSGF6YXJkID0gJ25vbmUnO1xuICAgIHRoaXMuaGF6YXJkVGltZXIgPSAwO1xuICAgIHRoaXMuaGF6YXJkQ29vbGRvd24gPSAxMjtcbiAgICB0aGlzLmhhemFyZExhYmVsID0gJyc7XG4gICAgdGhpcy5za2lmZlggPSBXT1JMRF9XSURUSCAqIDAuNTtcbiAgICB0aGlzLnNraWZmWSA9IFdPUkxEX0hFSUdIVCAqIDAuNTI7XG4gICAgdGhpcy5za2lmZlZ4ID0gMDtcbiAgICB0aGlzLnNraWZmVnkgPSAwO1xuICAgIHRoaXMuc2tpZmZBbmdsZSA9IC1NYXRoLlBJIC8gMjtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMudXJjaGluU3Bhd25BY2N1bSA9IDA7XG4gICAgdGhpcy5odWRTeW5jQWNjdW0gPSAwO1xuICAgIHRoaXMucG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJXb3JsZFggPSBXT1JMRF9XSURUSCAqIDAuNTtcbiAgICB0aGlzLnBvaW50ZXJXb3JsZFkgPSBXT1JMRF9IRUlHSFQgKiAwLjU7XG4gICAgdGhpcy5wb2ludGVyRG93blRpbWUgPSAwO1xuICAgIHRoaXMucG9pbnRlck1vdmVkRGlzdCA9IDA7XG4gICAgdGhpcy5wb2ludGVyU3RhcnRYID0gMDtcbiAgICB0aGlzLnBvaW50ZXJTdGFydFkgPSAwO1xuICAgIHRoaXMuc29uYXJJbmRpY2F0b3JUaW1lciA9IDA7XG5cbiAgICB0aGlzLnJlZWZzID0gW107XG4gICAgdGhpcy51cmNoaW5zID0gW107XG4gICAgdGhpcy5vdHRlcnMgPSBbXTtcbiAgICB0aGlzLmRyb25lcyA9IFtdO1xuICAgIHRoaXMuZmlzaCA9IFtdO1xuICAgIHRoaXMud2VlZHMgPSBbXTtcbiAgICB0aGlzLnNvbmFyV2F2ZXMgPSBbXTtcbiAgICB0aGlzLmJ1YmJsZXMgPSBbXTtcbiAgICB0aGlzLnN1bmJlYW1zID0gW107XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NlYWJlZCcsICdhc3NldHMvYmFja2dyb3VuZHMvc2VhYmVkX3RpbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdza2lmZicsICdhc3NldHMvc3ByaXRlcy9za2lmZi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ290dGVyJywgJ2Fzc2V0cy9zcHJpdGVzL290dGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndXJjaGluJywgJ2Fzc2V0cy9zcHJpdGVzL3VyY2hpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2tlbHBfY2Fub3B5JywgJ2Fzc2V0cy9zcHJpdGVzL2tlbHBfY2Fub3B5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3BvcmVfZHJvbmUnLCAnYXNzZXRzL3Nwcml0ZXMvc3BvcmVfZHJvbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmaXNoX3NjaG9vbCcsICdhc3NldHMvc3ByaXRlcy9maXNoX3NjaG9vbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ludmFzaXZlX3dlZWQnLCAnYXNzZXRzL3Nwcml0ZXMvaW52YXNpdmVfd2VlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlZWZfcm9jaycsICdhc3NldHMvc3ByaXRlcy9yZWVmX3JvY2sucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ290dGVyX3N3aW0nLCAnYXNzZXRzL3Nwcml0ZXMvb3R0ZXJfc3dpbV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2tlbHBfc3dheScsICdhc3NldHMvc3ByaXRlcy9rZWxwX3N3YXlfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdmaXNoX3N3aW0nLCAnYXNzZXRzL3Nwcml0ZXMvZmlzaF9zd2ltXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZVByb2NlZHVyYWxQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLmNyZWF0ZUFuaW1hdGlvbnMoKTtcblxuICAgIC8vIFNlYW1sZXNzIHRpbGVkIHNlYWJlZFxuICAgIHRoaXMuc2VhYmVkID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCwgJ3NlYWJlZCcpXG4gICAgICAuc2V0RGVwdGgoMClcbiAgICAgIC5zZXRUaW50KDB4Y2RlZWU2KTtcblxuICAgIC8vIFN1YnRsZSBkZWVwIGNvYXN0YWwgYm9yZGVyIHZpZ25ldHRlXG4gICAgY29uc3QgYm9yZGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICBib3JkZXJHZngubGluZVN0eWxlKDI0LCAweDA0MWQyMSwgMC41NSk7XG4gICAgYm9yZGVyR2Z4LnN0cm9rZVJlY3QoMTIsIDEyLCBXT1JMRF9XSURUSCAtIDI0LCBXT1JMRF9IRUlHSFQgLSAyNCk7XG5cbiAgICAvLyBCdWlsZCAxNSByb2NreSByZWVmIHpvbmVzIHdpdGggZHluYW1pYyBzd2F5aW5nIGtlbHAgY2Fub3BpZXNcbiAgICB0aGlzLmJ1aWxkUmVlZnMoKTtcblxuICAgIC8vIFNwYXduIGluaXRpYWwgY3Jpc2lzIHN0YXRlOiBsb3RzIG9mIHB1cnBsZSBzZWEgdXJjaGlucyAmIHNwYXJzZSBmaXNoXG4gICAgdGhpcy5wb3B1bGF0ZUluaXRpYWxFY29zeXN0ZW0oKTtcblxuICAgIC8vIFBsYXllciBjb2FzdGFsIHN1cnZleSBza2lmZlxuICAgIHRoaXMuc2tpZmYgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMuc2tpZmZYLCB0aGlzLnNraWZmWSwgJ3NraWZmJylcbiAgICAgIC5zZXREZXB0aCgzNSlcbiAgICAgIC5zZXRTY2FsZSgwLjM2KTtcblxuICAgIC8vIFN1bmJlYW1zICYgYXRtb3NwaGVyaWMgd2VhdGhlciBsYXllcnNcbiAgICB0aGlzLmNyZWF0ZVN1bmJlYW1zKCk7XG5cbiAgICB0aGlzLmJsb29tT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMiwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCwgMHg3ZDhhMmUsIDApXG4gICAgICAuc2V0RGVwdGgoNDIpO1xuICAgIHRoaXMuc3Rvcm1PdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyLCBXT1JMRF9XSURUSCwgV09STERfSEVJR0hULCAweDA1MWMyNCwgMClcbiAgICAgIC5zZXREZXB0aCg0Myk7XG4gICAgdGhpcy5zdG9ybUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0NCk7XG5cbiAgICAvLyBPZmYtc2NyZWVuIHNvbmFyIGFycm93IGluZGljYXRvciAoSFVELXNwYWNlIHZpYSBzY3JvbGxGYWN0b3IgMClcbiAgICB0aGlzLnNvbmFySW5kaWNhdG9yID0gdGhpcy5hZGRcbiAgICAgIC50cmlhbmdsZSgwLCAwLCAwLCAtMTQsIDExLCAxMiwgLTExLCAxMiwgMHhjMzhjZmYsIDAuOTIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZmY1ZDYsIDAuOTUpXG4gICAgICAuc2V0RGVwdGgoNjApXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBDYW1lcmEgc2V0dXBcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc3RhcnRGb2xsb3codGhpcy5za2lmZiwgdHJ1ZSwgMC4wOCwgMC4wOCk7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFGcmFtaW5nKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgcmVzaXplIGxpc3RlbmVyIChjbGVhbmVkIHVwIG9uIHNodXRkb3duKVxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy51cGRhdGVDYW1lcmFGcmFtaW5nKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcblxuICAgIC8vIFJlY29yZCBiYXNlbGluZSBZZWFyIDAgc25hcHNob3QgZm9yIHRoZSB0cm9waGljIGNhc2NhZGUgY2hhcnRcbiAgICB0aGlzLnJlY29yZEJhc2VsaW5lWWVhcjAoKTtcblxuICAgIC8vIFRpdGxlIHNjcmVlbiBzaG93cyBsaXZlIGFuaW1hdGVkIHJlZWYgYmVoaW5kIHRoZSB0aXRsZSBmcmFtZVxuICAgIHRoaXMudWkuc2hvd1RpdGxlKCk7XG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2s/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQcm9jZWR1cmFsUGFydGljbGVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X2J1YmJsZScpKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2Z4X2J1YmJsZScsIDMyLCAzMik7XG4gICAgICBpZiAoYykge1xuICAgICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgxMiwgMTEsIDIsIDE2LCAxNiwgMTQpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsMjU1LDI1NSwwLjk1KScpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgwLjU1LCAncmdiYSgxNzAsMjQ1LDIzMiwwLjQ1KScpO1xuICAgICAgICBnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMjAsMjMwLDIxMCwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDE2LCAxNiwgMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X3Nwb3JlJykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZnhfc3BvcmUnLCAzMiwgMzIpO1xuICAgICAgaWYgKGMpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTYsIDE2LCAyLCAxNiwgMTYsIDE1KTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LDIzNiwxNTgsMSknKTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMC41LCAncmdiYSg5OCwyMzgsMTgwLDAuNjUpJyk7XG4gICAgICAgIGcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDcyLDIxNCwxNjEsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygxNiwgMTYsIDE1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGMucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQW5pbWF0aW9ucygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdvdHRlcl9wYWRkbGUnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdvdHRlcl9wYWRkbGUnLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ290dGVyX3N3aW0nLCB7IHN0YXJ0OiAwLCBlbmQ6IDI1IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2tlbHBfdW5kdWxhdGUnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdrZWxwX3VuZHVsYXRlJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdrZWxwX3N3YXknLCB7IHN0YXJ0OiAwLCBlbmQ6IDI2IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDksXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnZmlzaF9nbGlkZScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2Zpc2hfZ2xpZGUnLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2Zpc2hfc3dpbScsIHsgc3RhcnQ6IDAsIGVuZDogMjYgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTIsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUmVlZnMoKTogdm9pZCB7XG4gICAgUkVFRl9MQVlPVVQuZm9yRWFjaCgoY2ZnLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHJvY2sgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY2ZnLngsIGNmZy55LCAncmVlZl9yb2NrJylcbiAgICAgICAgLnNldERlcHRoKDUpXG4gICAgICAgIC5zZXRTY2FsZSgoY2ZnLnJhZGl1cyAqIDIuMTUpIC8gMjU2KVxuICAgICAgICAuc2V0QW5nbGUoKGlkeCAqIDQ3KSAlIDM2MClcbiAgICAgICAgLnNldEFscGhhKDAuOTUpO1xuXG4gICAgICBjb25zdCBiYXJyZW5SaW5nID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShjZmcueCwgY2ZnLnksIGNmZy5yYWRpdXMgKiAwLjkyLCAweGI2ODBmZiwgMClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4YzM4Y2ZmLCAwKVxuICAgICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICAgIGNvbnN0IGtlbHBNYWluID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZShjZmcueCwgY2ZnLnksICdrZWxwX3N3YXknLCBpZHggJSAyMClcbiAgICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgICAuc2V0QW5nbGUoKGlkeCAqIDYxKSAlIDM2MCk7XG4gICAgICBrZWxwTWFpbi5wbGF5KCdrZWxwX3VuZHVsYXRlJyk7XG4gICAgICBrZWxwTWFpbi5hbmltcy5zZXRQcm9ncmVzcygoaWR4ICogMC4xMykgJSAxKTtcblxuICAgICAgY29uc3Qga2VscFN1YkEgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKGNmZy54IC0gMjgsIGNmZy55ICsgMjAsICdrZWxwX3N3YXknLCAoaWR4ICsgNykgJSAyMClcbiAgICAgICAgLnNldERlcHRoKDEzKVxuICAgICAgICAuc2V0QW5nbGUoKChpZHggKyAzKSAqIDgzKSAlIDM2MCk7XG4gICAgICBrZWxwU3ViQS5wbGF5KCdrZWxwX3VuZHVsYXRlJyk7XG4gICAgICBrZWxwU3ViQS5hbmltcy5zZXRQcm9ncmVzcygoKGlkeCArIDUpICogMC4xNykgJSAxKTtcblxuICAgICAgY29uc3Qga2VscFN1YkIgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKGNmZy54ICsgMjYsIGNmZy55IC0gMTgsICdrZWxwX3N3YXknLCAoaWR4ICsgMTQpICUgMjApXG4gICAgICAgIC5zZXREZXB0aCgxMylcbiAgICAgICAgLnNldEFuZ2xlKCgoaWR4ICsgNykgKiA1MykgJSAzNjApO1xuICAgICAga2VscFN1YkIucGxheSgna2VscF91bmR1bGF0ZScpO1xuICAgICAga2VscFN1YkIuYW5pbXMuc2V0UHJvZ3Jlc3MoKChpZHggKyAxMSkgKiAwLjExKSAlIDEpO1xuXG4gICAgICBjb25zdCByZWVmOiBSZWVmWm9uZSA9IHtcbiAgICAgICAgaWQ6IGlkeCxcbiAgICAgICAgeDogY2ZnLngsXG4gICAgICAgIHk6IGNmZy55LFxuICAgICAgICByYWRpdXM6IGNmZy5yYWRpdXMsXG4gICAgICAgIGtlbHBIZWFsdGg6IGNmZy5pbml0aWFsS2VscCxcbiAgICAgICAgcm9ja1Nwcml0ZTogcm9jayxcbiAgICAgICAga2VscE1haW4sXG4gICAgICAgIGtlbHBTdWJBLFxuICAgICAgICBrZWxwU3ViQixcbiAgICAgICAgYmFycmVuUmluZyxcbiAgICAgICAgcGluZ0hpZ2hsaWdodFRpbWVyOiAwLFxuICAgICAgICBzd2F5UGhhc2U6IGlkeCAqIDAuOSxcbiAgICAgIH07XG4gICAgICB0aGlzLnN5bmNSZWVmVmlzdWFscyhyZWVmKTtcbiAgICAgIHRoaXMucmVlZnMucHVzaChyZWVmKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1JlZWZWaXN1YWxzKHJlZWY6IFJlZWZab25lKTogdm9pZCB7XG4gICAgY29uc3QgaCA9IFBoYXNlci5NYXRoLkNsYW1wKHJlZWYua2VscEhlYWx0aCwgMCwgMSk7XG4gICAgaWYgKGggPCAwLjA0KSB7XG4gICAgICByZWVmLmtlbHBNYWluLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmVlZi5rZWxwU3ViQS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJlZWYua2VscFN1YkIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJlZWYua2VscE1haW4uc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGNvbnN0IG1haW5TY2FsZSA9IDAuMjIgKyBoICogMC42ODtcbiAgICAgIHJlZWYua2VscE1haW4uc2V0U2NhbGUobWFpblNjYWxlKS5zZXRBbHBoYSgwLjU1ICsgaCAqIDAuNDUpO1xuXG4gICAgICBjb25zdCBzaG93U3ViQSA9IGggPiAwLjMyO1xuICAgICAgcmVlZi5rZWxwU3ViQS5zZXRWaXNpYmxlKHNob3dTdWJBKTtcbiAgICAgIGlmIChzaG93U3ViQSkge1xuICAgICAgICBjb25zdCBzdWJTY2FsZSA9IDAuMjIgKyAoKGggLSAwLjMyKSAvIDAuNjgpICogMC41MjtcbiAgICAgICAgcmVlZi5rZWxwU3ViQS5zZXRTY2FsZShzdWJTY2FsZSkuc2V0QWxwaGEoMC40NSArIGggKiAwLjUpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzaG93U3ViQiA9IGggPiAwLjU4O1xuICAgICAgcmVlZi5rZWxwU3ViQi5zZXRWaXNpYmxlKHNob3dTdWJCKTtcbiAgICAgIGlmIChzaG93U3ViQikge1xuICAgICAgICBjb25zdCBzdWJTY2FsZSA9IDAuMjIgKyAoKGggLSAwLjU4KSAvIDAuNDIpICogMC40ODtcbiAgICAgICAgcmVlZi5rZWxwU3ViQi5zZXRTY2FsZShzdWJTY2FsZSkuc2V0QWxwaGEoMC40NSArIGggKiAwLjUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVJbml0aWFsRWNvc3lzdGVtKCk6IHZvaWQge1xuICAgIC8vIDU0IHB1cnBsZSBzZWEgdXJjaGlucyBzd2FybWluZyB0aGUgcmVlZiBvdXRjcm9wcyBhdCBzdGFydCBvZiBZZWFyIDFcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU0OyBpKyspIHtcbiAgICAgIGNvbnN0IHJlZWYgPSB0aGlzLnJlZWZzW2kgJSB0aGlzLnJlZWZzLmxlbmd0aF07XG4gICAgICBjb25zdCBhbmcgPSAoaSAqIDIuMzk5KSAlIChNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBkaXN0ID0gMTggKyAoaSAlIDUpICogMTg7XG4gICAgICB0aGlzLnNwYXduVXJjaGluKHJlZWYueCArIE1hdGguY29zKGFuZykgKiBkaXN0LCByZWVmLnkgKyBNYXRoLnNpbihhbmcpICogZGlzdCwgcmVlZi5pZCk7XG4gICAgfVxuXG4gICAgLy8gOCBpbml0aWFsIHJvY2tmaXNoIGFyb3VuZCB0aGUgdHdvIGhlYWx0aGllc3Qgc3RhcnRpbmcga2VscCBwYXRjaGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IHJlZWZJZCA9IGkgJSAyID09PSAwID8gNiA6IDg7XG4gICAgICB0aGlzLnNwYXduRmlzaChyZWVmSWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU3VuYmVhbXMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA3OyBpKyspIHtcbiAgICAgIGNvbnN0IGJ4ID0gMTgwICsgaSAqIDI1MDtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGJ4LCBXT1JMRF9IRUlHSFQgLyAyLCAxMzAgKyAoaSAlIDMpICogNDUsIFdPUkxEX0hFSUdIVCAqIDEuNCwgMHhmZmU0OWUsIDAuMDY1KVxuICAgICAgICAuc2V0QW5nbGUoMTgpXG4gICAgICAgIC5zZXREZXB0aCg0MClcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgICAgdGhpcy5zdW5iZWFtcy5wdXNoKHtcbiAgICAgICAgcmVjdCxcbiAgICAgICAgYmFzZVg6IGJ4LFxuICAgICAgICBwaGFzZTogaSAqIDEuMjUsXG4gICAgICAgIHNwZWVkOiAwLjIyICsgKGkgJSAzKSAqIDAuMDcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNhbWVyYUZyYW1pbmcod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FtZXJhcz8ubWFpbikgcmV0dXJuO1xuICAgIC8vIE1haW50YWluIGEgY29tZm9ydGFibGUgZmllbGQgb2YgdmlldyBhY3Jvc3MgZGVza3RvcCAoMTI4MHg3MjApLCBlZGl0b3IgKH44MjBweCksIGFuZCBtb2JpbGUgbGFuZHNjYXBlICg4NDR4MzkwKVxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHdpZHRoLCBoZWlnaHQpO1xuICAgIGNvbnN0IHpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gLyA2NDAsIDAuNjIsIDEuMTUpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oem9vbSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICB3OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIGE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgczogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBkOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIHNwYWNlOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBvbmU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5PTkUpLFxuICAgICAgICB0d286IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UV08pLFxuICAgICAgICB0aHJlZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRIUkVFKSxcbiAgICAgICAgbTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk0pLFxuICAgICAgICBwOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUCksXG4gICAgICB9O1xuXG4gICAgICB0aGlzLmtleXMub25lLm9uKCdkb3duJywgKCkgPT4gdGhpcy5zZWxlY3RUb29sKCdvdHRlcicpKTtcbiAgICAgIHRoaXMua2V5cy50d28ub24oJ2Rvd24nLCAoKSA9PiB0aGlzLnNlbGVjdFRvb2woJ2Ryb25lJykpO1xuICAgICAgdGhpcy5rZXlzLnRocmVlLm9uKCdkb3duJywgKCkgPT4gdGhpcy5zZWxlY3RUb29sKCdzb25hcicpKTtcbiAgICAgIHRoaXMua2V5cy5zcGFjZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgICAgdGhpcy5kZXBsb3lBY3RpdmVUb29sKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlzLm0ub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudWkuc2V0TXV0ZUxhYmVsKG11dGVkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlzLnAub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgY29uc3QgaXNQYXVzZWQgPSB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICAgICAgdGhpcy51aS5zZXRQYXVzZUxhYmVsKGlzUGF1c2VkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUG9pbnRlciAvIFRvdWNoIGNvbnRyb2xzOlxuICAgIC8vIC0gRHJhZy9ob2xkIGFueXdoZXJlIG9uIGNhbnZhcyB0byBzdGVlciBza2lmZiBzbW9vdGhseSB0b3dhcmQgcG9pbnRlclxuICAgIC8vIC0gUXVpY2sgY2xpY2svdGFwIG9uIGRlc2t0b3AgZGVwbG95cyBhY3RpdmUgdG9vbCAob24gdG91Y2gsIHRvb2wgYnV0dG9ucyBkZXBsb3kgaW1tZWRpYXRlbHkgYW5kIGRyYWdnaW5nIHN0ZWVycylcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucG9pbnRlckRvd24gPSB0cnVlO1xuICAgICAgdGhpcy5wb2ludGVyRG93blRpbWUgPSB0aGlzLnRpbWUubm93O1xuICAgICAgdGhpcy5wb2ludGVyTW92ZWREaXN0ID0gMDtcbiAgICAgIHRoaXMucG9pbnRlclN0YXJ0WCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMucG9pbnRlclN0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWCA9IHdvcmxkUHQueDtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWSA9IHdvcmxkUHQueTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMucG9pbnRlckRvd24gfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLnBvaW50ZXJTdGFydFg7XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMucG9pbnRlclN0YXJ0WTtcbiAgICAgIHRoaXMucG9pbnRlck1vdmVkRGlzdCA9IE1hdGgubWF4KHRoaXMucG9pbnRlck1vdmVkRGlzdCwgTWF0aC5oeXBvdChkeCwgZHkpKTtcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWCA9IHdvcmxkUHQueDtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWSA9IHdvcmxkUHQueTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJEb3duKSByZXR1cm47XG4gICAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgZWxhcHNlZCA9IHRoaXMudGltZS5ub3cgLSB0aGlzLnBvaW50ZXJEb3duVGltZTtcbiAgICAgIGNvbnN0IGlzTW91c2UgPSAhcG9pbnRlci53YXNUb3VjaDtcbiAgICAgIGlmIChpc01vdXNlICYmIGVsYXBzZWQgPCAyNjAgJiYgdGhpcy5wb2ludGVyTW92ZWREaXN0IDwgMTQpIHtcbiAgICAgICAgdGhpcy5kZXBsb3lBY3RpdmVUb29sKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBQVUJMSUMgQ09OVFJPTFMgJiBMSUZFQ1lDTEUgPT09PT09PT09PT09PT09PT09PT1cblxuICBwdWJsaWMgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoKTtcbiAgICAgIC8vIEFmdGVyIHJlc3RhcnQsIHN0YXJ0IGltbWVkaWF0ZWx5IG9uY2UgY3JlYXRlIGZpbmlzaGVzXG4gICAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLkNSRUFURSwgKCkgPT4ge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgICAgdGhpcy51aS5zaG93UGxheWluZygpO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMudWkuc2hvd1BsYXlpbmcoKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RUb29sKHRvb2w6IFRvb2xJZCwgYXV0b0RlcGxveSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVUb29sID0gdG9vbDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgaWYgKGF1dG9EZXBsb3kgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuZGVwbG95QWN0aXZlVG9vbCgpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVQYXVzZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gIXRoaXMucGF1c2VkO1xuICAgIHJldHVybiB0aGlzLnBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBkZXBsb3lBY3RpdmVUb29sKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY29vbGRvd25UaW1lcnNbdGhpcy5hY3RpdmVUb29sXSA+IDApIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGZyb250WCA9IHRoaXMuc2tpZmZYICsgTWF0aC5jb3ModGhpcy5za2lmZkFuZ2xlKSAqIDM0O1xuICAgIGNvbnN0IGZyb250WSA9IHRoaXMuc2tpZmZZICsgTWF0aC5zaW4odGhpcy5za2lmZkFuZ2xlKSAqIDM0O1xuXG4gICAgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ290dGVyJykge1xuICAgICAgY29uc3QgY291bnQgPSB0aGlzLm1vZGlmaWVycy5vdHRlcnNQZXJEZXBsb3k7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3ByZWFkID0gY291bnQgPiAxID8gKGkgLSAoY291bnQgLSAxKSAvIDIpICogMzQgOiAwO1xuICAgICAgICBjb25zdCBveCA9IFBoYXNlci5NYXRoLkNsYW1wKGZyb250WCArIE1hdGguY29zKHRoaXMuc2tpZmZBbmdsZSArIE1hdGguUEkgLyAyKSAqIHNwcmVhZCwgNjAsIFdPUkxEX1dJRFRIIC0gNjApO1xuICAgICAgICBjb25zdCBveSA9IFBoYXNlci5NYXRoLkNsYW1wKGZyb250WSArIE1hdGguc2luKHRoaXMuc2tpZmZBbmdsZSArIE1hdGguUEkgLyAyKSAqIHNwcmVhZCwgNjAsIFdPUkxEX0hFSUdIVCAtIDYwKTtcbiAgICAgICAgdGhpcy5zcGF3bk90dGVyKG94LCBveSk7XG4gICAgICB9XG4gICAgICB0aGlzLmNvb2xkb3duVGltZXJzLm90dGVyID0gQkFTRV9DT09MRE9XTlMub3R0ZXIgKiB0aGlzLm1vZGlmaWVycy5vdHRlckNvb2xkb3duTXVsdDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3BsYXNoJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ290dGVyJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgICB0aGlzLnNwYXduU3BsYXNoQnVyc3QoZnJvbnRYLCBmcm9udFksICdmeF9idWJibGUnLCAxMCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbChmcm9udFgsIGZyb250WSAtIDE4LCBjb3VudCA+IDEgPyBgKyR7Y291bnR9IFNlYSBPdHRlcnMhYCA6ICcrMSBTZWEgT3R0ZXIhJywgJyNmZmQ5OGEnKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnZHJvbmUnKSB7XG4gICAgICB0aGlzLnNwYXduRHJvbmUoZnJvbnRYLCBmcm9udFkpO1xuICAgICAgdGhpcy5jb29sZG93blRpbWVycy5kcm9uZSA9IEJBU0VfQ09PTERPV05TLmRyb25lO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzcG9yZScsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgICB0aGlzLnNwYXduU3BsYXNoQnVyc3QoZnJvbnRYLCBmcm9udFksICdmeF9zcG9yZScsIDEyKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0xhYmVsKGZyb250WCwgZnJvbnRZIC0gMTgsICdTcG9yZSBEcm9uZSBBY3RpdmUnLCAnIzdhZjBjMicpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdzb25hcicpIHtcbiAgICAgIHRoaXMudHJpZ2dlclNvbmFyUGluZyh0aGlzLnNraWZmWCwgdGhpcy5za2lmZlkpO1xuICAgICAgdGhpcy5jb29sZG93blRpbWVycy5zb25hciA9IEJBU0VfQ09PTERPV05TLnNvbmFyO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzb25hcicsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nTGFiZWwodGhpcy5za2lmZlgsIHRoaXMuc2tpZmZZIC0gMjgsICdBY291c3RpYyBQaW5nIScsICcjOGFkOGZmJyk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VGcm9tU3VtbWFyeSh1cGdyYWRlSWQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdzdW1tYXJ5JykgcmV0dXJuO1xuICAgIGNvbnN0IGNob3NlbiA9XG4gICAgICB0aGlzLm9mZmVyZWRVcGdyYWRlcy5maW5kKCh1KSA9PiB1LmlkID09PSB1cGdyYWRlSWQpID8/IHRoaXMub2ZmZXJlZFVwZ3JhZGVzWzBdO1xuICAgIGlmIChjaG9zZW4pIHtcbiAgICAgIGNob3Nlbi5hcHBseSh0aGlzLm1vZGlmaWVycyk7XG4gICAgICB0aGlzLmNob3NlblVwZ3JhZGVJZHMuYWRkKGNob3Nlbi5pZCk7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdncmFudCcsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgIHRoaXMueWVhciArPSAxO1xuICAgIHRoaXMueWVhckVsYXBzZWQgPSAwO1xuICAgIHRoaXMuYWN0aXZlSGF6YXJkID0gJ25vbmUnO1xuICAgIHRoaXMuaGF6YXJkVGltZXIgPSAwO1xuICAgIHRoaXMuaGF6YXJkQ29vbGRvd24gPSBNYXRoLm1heCg3LCAxMyAtIHRoaXMueWVhciAqIDEuNCk7XG4gICAgdGhpcy5oYXphcmRMYWJlbCA9ICcnO1xuICAgIHRoaXMuY29vbGRvd25UaW1lcnMgPSB7IG90dGVyOiAwLCBkcm9uZTogMCwgc29uYXI6IDAgfTtcblxuICAgIC8vIE5hdHVyYWwgZWNvbG9naWNhbCBwcmVzc3VyZSBhdCB0aGUgc3RhcnQgb2YgZWFjaCBuZXcgeWVhclxuICAgIGNvbnN0IGV4dHJhVXJjaGlucyA9IE1hdGgubWF4KDQsIDE0IC0gTWF0aC5mbG9vcih0aGlzLm90dGVycy5sZW5ndGggKiAwLjYpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGV4dHJhVXJjaGluczsgaSsrKSB7XG4gICAgICBjb25zdCByZWVmID0gdGhpcy5yZWVmc1soaSAqIDMgKyB0aGlzLnllYXIpICUgdGhpcy5yZWVmcy5sZW5ndGhdO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5zcGF3blVyY2hpbihcbiAgICAgICAgcmVlZi54ICsgTWF0aC5jb3MoYW5nKSAqIChyZWVmLnJhZGl1cyAqIDAuNyksXG4gICAgICAgIHJlZWYueSArIE1hdGguc2luKGFuZykgKiAocmVlZi5yYWRpdXMgKiAwLjcpLFxuICAgICAgICByZWVmLmlkXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy51aS5zaG93UGxheWluZygpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gRU5USVRZIFNQQVdORVJTID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBzcGF3blVyY2hpbih4OiBudW1iZXIsIHk6IG51bWJlciwgcmVlZklkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51cmNoaW5zLmxlbmd0aCA+PSA5NSkgcmV0dXJuO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoeCwgeSwgJ3VyY2hpbicpXG4gICAgICAuc2V0RGVwdGgoMTYpXG4gICAgICAuc2V0U2NhbGUoMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjA0KVxuICAgICAgLnNldEFuZ2xlKE1hdGgucmFuZG9tKCkgKiAzNjApO1xuICAgIHRoaXMudXJjaGlucy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIHRhcmdldFJlZWZJZDogcmVlZklkLFxuICAgICAgc3R1blRpbWVyOiAwLFxuICAgICAgZ3JhemVDb29sZG93bjogTWF0aC5yYW5kb20oKSAqIDEuMixcbiAgICAgIHNwcml0ZSxcbiAgICAgIHB1bHNlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25PdHRlcih4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIENhcCBhY3RpdmUgb3R0ZXJzIGZvciBjcmlzcCByZWFkYWJpbGl0eSAmIG1vYmlsZSBmcmFtZXJhdGUgKG1heCAyNClcbiAgICBpZiAodGhpcy5vdHRlcnMubGVuZ3RoID49IDI0KSB7XG4gICAgICBjb25zdCBvbGRlc3QgPSB0aGlzLm90dGVycy5zaGlmdCgpO1xuICAgICAgb2xkZXN0Py5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgb2xkZXN0Py5yaW5nLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHgsIHksIDIyLCAweGYyYjg1NywgMC4wOClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjgsIDB4ZmZkOThhLCAwLjQ1KVxuICAgICAgLnNldERlcHRoKDE4KTtcbiAgICAvLyBvdHRlcl9zd2ltIGlzIDUxMng1MTIgY2VsbCB3aXRoIH4yNTNweCBib2R5OyAwLjI0IHNjYWxlIGdpdmVzIH42MHB4IG90dGVyIChtYXRjaGluZyBza2lmZiB+OTJweClcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh4LCB5LCAnb3R0ZXJfc3dpbScsIDApXG4gICAgICAuc2V0RGVwdGgoMjIpXG4gICAgICAuc2V0U2NhbGUoMC4yNCk7XG4gICAgc3ByaXRlLnBsYXkoJ290dGVyX3BhZGRsZScpO1xuICAgIHRoaXMub3R0ZXJzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgaG9tZVg6IHgsXG4gICAgICBob21lWTogeSxcbiAgICAgIGZvcmFnZUNvb2xkb3duOiAwLjQsXG4gICAgICBib29zdFRpbWVyOiAwLFxuICAgICAgc3ByaXRlLFxuICAgICAgcmluZyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Ecm9uZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG1heExpZmUgPSA4LjUgKyB0aGlzLm1vZGlmaWVycy5kcm9uZUR1cmF0aW9uQm9udXM7XG4gICAgY29uc3QgcmFkaXVzID0gMTQ1ICogdGhpcy5tb2RpZmllcnMuZHJvbmVSYWRpdXNNdWx0O1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZSh4LCB5LCByYWRpdXMsIDB4NDhkNmExLCAwLjA4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4N2FmMGMyLCAwLjU1KVxuICAgICAgLnNldERlcHRoKDE3KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHksICdzcG9yZV9kcm9uZScpXG4gICAgICAuc2V0RGVwdGgoMjQpXG4gICAgICAuc2V0U2NhbGUoMC4yMSk7XG4gICAgdGhpcy5kcm9uZXMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICBtYXhMaWZlLFxuICAgICAgcHVsc2VUaW1lcjogMC4yLFxuICAgICAgc3ByaXRlLFxuICAgICAgcmluZyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GaXNoKHJlZWZJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmlzaC5sZW5ndGggPj0gNTIpIHJldHVybjtcbiAgICBjb25zdCByZWVmID0gdGhpcy5yZWVmc1tyZWVmSWRdO1xuICAgIGlmICghcmVlZikgcmV0dXJuO1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IG9yYml0UmFkaXVzID0gMzUgKyBNYXRoLnJhbmRvbSgpICogKHJlZWYucmFkaXVzICogMC44NSk7XG4gICAgY29uc3QgeCA9IHJlZWYueCArIE1hdGguY29zKGFuZ2xlKSAqIG9yYml0UmFkaXVzO1xuICAgIGNvbnN0IHkgPSByZWVmLnkgKyBNYXRoLnNpbihhbmdsZSkgKiBvcmJpdFJhZGl1cztcbiAgICAvLyBmaXNoX3N3aW0gaXMgNTEyeDUxMiBjZWxsOyAwLjEzIHNjYWxlIGdpdmVzIGNyaXNwIHNoaW1tZXJpbmcgcm9ja2Zpc2hcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh4LCB5LCAnZmlzaF9zd2ltJywgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMjApKVxuICAgICAgLnNldERlcHRoKDIwKVxuICAgICAgLnNldFNjYWxlKDAuMTEgKyBNYXRoLnJhbmRvbSgpICogMC4wMzUpO1xuICAgIHNwcml0ZS5wbGF5KCdmaXNoX2dsaWRlJyk7XG4gICAgdGhpcy5maXNoLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICBhbmdsZTogYW5nbGUgKyBNYXRoLlBJIC8gMixcbiAgICAgIHNwZWVkOiA0NCArIE1hdGgucmFuZG9tKCkgKiAyOCxcbiAgICAgIHJlZWZJZCxcbiAgICAgIG9yYml0UmFkaXVzLFxuICAgICAgb3JiaXREaXI6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxIDogLTEsXG4gICAgICBzcHJpdGUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduV2VlZChyZWVmOiBSZWVmWm9uZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLndlZWRzLmxlbmd0aCA+PSAxNikgcmV0dXJuO1xuICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICBjb25zdCBkaXN0ID0gMTYgKyBNYXRoLnJhbmRvbSgpICogKHJlZWYucmFkaXVzICogMC41NSk7XG4gICAgY29uc3QgeCA9IHJlZWYueCArIE1hdGguY29zKGFuZykgKiBkaXN0O1xuICAgIGNvbnN0IHkgPSByZWVmLnkgKyBNYXRoLnNpbihhbmcpICogZGlzdDtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHksICdpbnZhc2l2ZV93ZWVkJylcbiAgICAgIC5zZXREZXB0aCgxNSlcbiAgICAgIC5zZXRTY2FsZSgwLjMyICsgTWF0aC5yYW5kb20oKSAqIDAuMDgpXG4gICAgICAuc2V0QW5nbGUoTWF0aC5yYW5kb20oKSAqIDM2MClcbiAgICAgIC5zZXRBbHBoYSgwLjkyKTtcbiAgICB0aGlzLndlZWRzLnB1c2goeyB4LCB5LCByZWVmSWQ6IHJlZWYuaWQsIGhwOiAxLCBzcHJpdGUgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTb25hclBpbmcoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtYXhSYWRpdXMgPSA0NjAgKiB0aGlzLm1vZGlmaWVycy5zb25hclJhZGl1c011bHQ7XG4gICAgY29uc3QgYXJjID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoeCwgeSwgMjQsIDB4N2FmMGMyLCAwLjA1KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMuNSwgMHg4YWQ4ZmYsIDAuOSlcbiAgICAgIC5zZXREZXB0aCgzOCk7XG4gICAgdGhpcy5zb25hcldhdmVzLnB1c2goeyB4LCB5LCByYWRpdXM6IDI0LCBtYXhSYWRpdXMsIGdyYXBoaWNzOiBhcmMgfSk7XG5cbiAgICAvLyBTdHVuIHVyY2hpbnMgaW4gcmFuZ2UgJiBidWZmIG90dGVycyBpbiByYW5nZVxuICAgIGZvciAoY29uc3QgdSBvZiB0aGlzLnVyY2hpbnMpIHtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIHUueCwgdS55KTtcbiAgICAgIGlmIChkaXN0IDw9IG1heFJhZGl1cykge1xuICAgICAgICB1LnN0dW5UaW1lciA9IE1hdGgubWF4KHUuc3R1blRpbWVyLCA0LjApO1xuICAgICAgICBjb25zdCBwdXNoQW5nID0gTWF0aC5hdGFuMih1LnkgLSB5LCB1LnggLSB4KTtcbiAgICAgICAgdS52eCArPSBNYXRoLmNvcyhwdXNoQW5nKSAqIDQ1O1xuICAgICAgICB1LnZ5ICs9IE1hdGguc2luKHB1c2hBbmcpICogNDU7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgbyBvZiB0aGlzLm90dGVycykge1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgby54LCBvLnkpO1xuICAgICAgaWYgKGRpc3QgPD0gbWF4UmFkaXVzICogMS4xNSkge1xuICAgICAgICBvLmJvb3N0VGltZXIgPSBNYXRoLm1heChvLmJvb3N0VGltZXIsIHRoaXMubW9kaWZpZXJzLnNvbmFyQm9vc3REdXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IHRoZSB0b3AgNCBkZW5zZXN0IHVyY2hpbiBiYXJyZW4gcmVlZnMgJiBhaW0gb2ZmLXNjcmVlbiBzb25hciBhcnJvd1xuICAgIGNvbnN0IHJhbmtlZCA9IHRoaXMucmVlZnNcbiAgICAgIC5tYXAoKHIpID0+IHtcbiAgICAgICAgbGV0IGxvY2FsVXJjaGlucyA9IDA7XG4gICAgICAgIGZvciAoY29uc3QgdSBvZiB0aGlzLnVyY2hpbnMpIHtcbiAgICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihyLngsIHIueSwgdS54LCB1LnkpIDwgci5yYWRpdXMgKyA1NSkge1xuICAgICAgICAgICAgbG9jYWxVcmNoaW5zKys7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHJldHVybiB7IHJlZWY6IHIsIGxvY2FsVXJjaGlucywgdGhyZWF0OiBsb2NhbFVyY2hpbnMgKiAyICsgKDEgLSByLmtlbHBIZWFsdGgpICogMyB9O1xuICAgICAgfSlcbiAgICAgIC5maWx0ZXIoKGVudHJ5KSA9PiBlbnRyeS5sb2NhbFVyY2hpbnMgPiAwKVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGIudGhyZWF0IC0gYS50aHJlYXQpO1xuXG4gICAgcmFua2VkLnNsaWNlKDAsIDQpLmZvckVhY2goKGVudHJ5KSA9PiB7XG4gICAgICBlbnRyeS5yZWVmLnBpbmdIaWdobGlnaHRUaW1lciA9IDUuNTtcbiAgICB9KTtcblxuICAgIGlmIChyYW5rZWQubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5zb25hclRhcmdldFggPSByYW5rZWRbMF0ucmVlZi54O1xuICAgICAgdGhpcy5zb25hclRhcmdldFkgPSByYW5rZWRbMF0ucmVlZi55O1xuICAgICAgdGhpcy5zb25hckluZGljYXRvclRpbWVyID0gNS41O1xuICAgIH1cblxuICAgIC8vIERpc3BlcnNlIGFsZ2FlIGJsb29tIHBhcnRpYWxseSBpZiBhY3RpdmVcbiAgICBpZiAodGhpcy5hY3RpdmVIYXphcmQgPT09ICdibG9vbScpIHtcbiAgICAgIHRoaXMuaGF6YXJkVGltZXIgPSBNYXRoLm1heCgwLjUsIHRoaXMuaGF6YXJkVGltZXIgLSAzLjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGxhc2hCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dHVyZTogc3RyaW5nLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5idWJibGVzLmxlbmd0aCA+PSA5MCkgYnJlYWs7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSAyNSArIE1hdGgucmFuZG9tKCkgKiA2NTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHgsIHksIHRleHR1cmUpXG4gICAgICAgIC5zZXREZXB0aCgzMilcbiAgICAgICAgLnNldFNjYWxlKDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSlcbiAgICAgICAgLnNldEFscGhhKDAuODUpO1xuICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgbWF4TGlmZTogMS4wLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nTGFiZWwoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYUJvZHksIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwNDFhMWUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNTApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGxhYmVsLFxuICAgICAgeTogeSAtIDM0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBsYWJlbC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBNQUlOIFVQREFURSAmIERFVEVSTUlOSVNUSUMgU0lNVUxBVElPTiA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBsaXZpbmcgdW5kZXJ3YXRlciBkaW9yYW1hIGJlaGluZCB0aGUgdGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgICB0aGlzLnVwZGF0ZUFtYmllbnRBdG1vc3BoZXJlKGR0KTtcbiAgICAgIHRoaXMudXBkYXRlRmlzaChkdCk7XG4gICAgICB0aGlzLnVwZGF0ZVVyY2hpbnNBbWJpZW50KGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgICAgdGhpcy51cGRhdGVBbWJpZW50QXRtb3NwaGVyZShkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIHRoaXMueWVhckVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyAxLiBDb29sZG93bnNcbiAgICAoWydvdHRlcicsICdkcm9uZScsICdzb25hciddIGFzIFRvb2xJZFtdKS5mb3JFYWNoKCh0KSA9PiB7XG4gICAgICBpZiAodGhpcy5jb29sZG93blRpbWVyc1t0XSA+IDApIHtcbiAgICAgICAgdGhpcy5jb29sZG93blRpbWVyc1t0XSA9IE1hdGgubWF4KDAsIHRoaXMuY29vbGRvd25UaW1lcnNbdF0gLSBkdCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyAyLiBQbGF5ZXIgc2tpZmYgc3RlZXJpbmcgKEtleWJvYXJkICsgVG91Y2gvTW91c2UgKyBHYW1lcGFkKVxuICAgIHRoaXMudXBkYXRlU2tpZmYoZHQpO1xuXG4gICAgLy8gMy4gRW52aXJvbm1lbnRhbCBoYXphcmRzIChZZWFycyAyLi41LCBwbHVzIGxpZ2h0IGV2ZW50IGxhdGUgaW4gWWVhciAxKVxuICAgIHRoaXMudXBkYXRlSGF6YXJkcyhkdCk7XG5cbiAgICAvLyA0LiBFbnRpdGllcyAmIFRyb3BoaWMgQ2FzY2FkZSBFY29sb2d5XG4gICAgdGhpcy51cGRhdGVVcmNoaW5zKGR0KTtcbiAgICB0aGlzLnVwZGF0ZU90dGVycyhkdCk7XG4gICAgdGhpcy51cGRhdGVEcm9uZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlV2VlZHMoZHQpO1xuICAgIHRoaXMudXBkYXRlUmVlZnNBbmRDYXJib24oZHQpO1xuICAgIHRoaXMudXBkYXRlRmlzaChkdCk7XG4gICAgdGhpcy51cGRhdGVTb25hcldhdmVzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUFtYmllbnRBdG1vc3BoZXJlKGR0KTtcblxuICAgIC8vIDUuIFVwZGF0ZSBzY29yZVxuICAgIGNvbnN0IGtlbHBQY3QgPSB0aGlzLmNvbXB1dGVLZWxwUGVyY2VudCgpO1xuICAgIHRoaXMuc2NvcmUgPSBNYXRoLnJvdW5kKFxuICAgICAga2VscFBjdCAqIDEyICsgdGhpcy5maXNoLmxlbmd0aCAqIDE4ICsgdGhpcy50b3RhbENhcmJvbiAqIDQgKyB0aGlzLm90dGVycy5sZW5ndGggKiAxNVxuICAgICk7XG5cbiAgICAvLyA2LiBTeW5jIEhVRCBhdCB+MTBIelxuICAgIHRoaXMuaHVkU3luY0FjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLmh1ZFN5bmNBY2N1bSA+PSAwLjEpIHtcbiAgICAgIHRoaXMuaHVkU3luY0FjY3VtID0gMDtcbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIH1cblxuICAgIC8vIDcuIENoZWNrIFllYXIgY29tcGxldGlvblxuICAgIGlmICh0aGlzLnllYXJFbGFwc2VkID49IFlFQVJfRFVSQVRJT05fU0VDKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudFllYXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNraWZmKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgaXggPSAwO1xuICAgIGxldCBpeSA9IDA7XG5cbiAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXM/LmEuaXNEb3duKSBpeCAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXM/LmQuaXNEb3duKSBpeCArPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnVwLmlzRG93biB8fCB0aGlzLmtleXM/LncuaXNEb3duKSBpeSAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMua2V5cz8ucy5pc0Rvd24pIGl5ICs9IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjIpIGl4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yKSBpeSArPSBwYWQuYXhlc1sxXTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkgdGhpcy5kZXBsb3lBY3RpdmVUb29sKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICAvLyBEaXJlY3QgdG91Y2gvcG9pbnRlciBzdGVlcmluZyB3aGVuIGhvbGRpbmcvZHJhZ2dpbmcgd2F0ZXJcbiAgICBpZiAodGhpcy5wb2ludGVyRG93biAmJiBNYXRoLmh5cG90KGl4LCBpeSkgPCAwLjEpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5wb2ludGVyV29ybGRYIC0gdGhpcy5za2lmZlg7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucG9pbnRlcldvcmxkWSAtIHRoaXMuc2tpZmZZO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0ID4gMjYpIHtcbiAgICAgICAgaXggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGl5ID0gZHkgLyBkaXN0O1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG1hZyA9IE1hdGguaHlwb3QoaXgsIGl5KTtcbiAgICBjb25zdCBhY2NlbCA9IDc2MCAqIHRoaXMubW9kaWZpZXJzLnNraWZmU3BlZWRNdWx0O1xuICAgIGNvbnN0IG1heFNwZWVkID0gMjg1ICogdGhpcy5tb2RpZmllcnMuc2tpZmZTcGVlZE11bHQ7XG5cbiAgICBpZiAobWFnID4gMC4wNSkge1xuICAgICAgY29uc3QgbnggPSBpeCAvIE1hdGgubWF4KDEsIG1hZyk7XG4gICAgICBjb25zdCBueSA9IGl5IC8gTWF0aC5tYXgoMSwgbWFnKTtcbiAgICAgIHRoaXMuc2tpZmZWeCArPSBueCAqIGFjY2VsICogZHQ7XG4gICAgICB0aGlzLnNraWZmVnkgKz0gbnkgKiBhY2NlbCAqIGR0O1xuICAgIH1cblxuICAgIC8vIFdhdGVyIGRyYWdcbiAgICBjb25zdCBkcmFnID0gTWF0aC5leHAoLTMuNCAqIGR0KTtcbiAgICB0aGlzLnNraWZmVnggKj0gZHJhZztcbiAgICB0aGlzLnNraWZmVnkgKj0gZHJhZztcblxuICAgIGNvbnN0IHNwZCA9IE1hdGguaHlwb3QodGhpcy5za2lmZlZ4LCB0aGlzLnNraWZmVnkpO1xuICAgIGlmIChzcGQgPiBtYXhTcGVlZCkge1xuICAgICAgdGhpcy5za2lmZlZ4ID0gKHRoaXMuc2tpZmZWeCAvIHNwZCkgKiBtYXhTcGVlZDtcbiAgICAgIHRoaXMuc2tpZmZWeSA9ICh0aGlzLnNraWZmVnkgLyBzcGQpICogbWF4U3BlZWQ7XG4gICAgfVxuXG4gICAgdGhpcy5za2lmZlggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNraWZmWCArIHRoaXMuc2tpZmZWeCAqIGR0LCA0OCwgV09STERfV0lEVEggLSA0OCk7XG4gICAgdGhpcy5za2lmZlkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNraWZmWSArIHRoaXMuc2tpZmZWeSAqIGR0LCA0OCwgV09STERfSEVJR0hUIC0gNDgpO1xuXG4gICAgaWYgKHNwZCA+IDE4KSB7XG4gICAgICBjb25zdCB0YXJnZXRBbmdsZSA9IE1hdGguYXRhbjIodGhpcy5za2lmZlZ5LCB0aGlzLnNraWZmVngpO1xuICAgICAgdGhpcy5za2lmZkFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuUm90YXRlVG8odGhpcy5za2lmZkFuZ2xlLCB0YXJnZXRBbmdsZSwgNy41ICogZHQpO1xuXG4gICAgICAvLyBHZW50bGUgd2FrZSBmb2FtIHRyYWlsIGJlaGluZCBzdGVyblxuICAgICAgdGhpcy53YWtlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy53YWtlVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLndha2VUaW1lciA9IDAuMDk7XG4gICAgICAgIGNvbnN0IHN0ZXJuWCA9IHRoaXMuc2tpZmZYIC0gTWF0aC5jb3ModGhpcy5za2lmZkFuZ2xlKSAqIDM0O1xuICAgICAgICBjb25zdCBzdGVyblkgPSB0aGlzLnNraWZmWSAtIE1hdGguc2luKHRoaXMuc2tpZmZBbmdsZSkgKiAzNDtcbiAgICAgICAgdGhpcy5zcGF3blNwbGFzaEJ1cnN0KHN0ZXJuWCwgc3Rlcm5ZLCAnZnhfYnViYmxlJywgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5za2lmZi5zZXRQb3NpdGlvbih0aGlzLnNraWZmWCwgdGhpcy5za2lmZlkpO1xuICAgIC8vIFNwcml0ZSBmYWNlcyB1cHdhcmQgKC1QSS8yKSwgc28gYWRkICtQSS8yIHdoZW4gcm90YXRpbmcgdG8gdmVsb2NpdHkgYW5nbGVcbiAgICB0aGlzLnNraWZmLnNldFJvdGF0aW9uKHRoaXMuc2tpZmZBbmdsZSArIE1hdGguUEkgLyAyKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSGF6YXJkcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlSGF6YXJkICE9PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuaGF6YXJkVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5oYXphcmRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlSGF6YXJkID0gJ25vbmUnO1xuICAgICAgICB0aGlzLmhhemFyZExhYmVsID0gJyc7XG4gICAgICAgIHRoaXMuaGF6YXJkQ29vbGRvd24gPSBNYXRoLm1heCg4LCAxNSAtIHRoaXMueWVhciAqIDEuNSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnllYXIgPj0gMiB8fCB0aGlzLnllYXJFbGFwc2VkID4gMTYpIHtcbiAgICAgIHRoaXMuaGF6YXJkQ29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5oYXphcmRDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclJhbmRvbUhhemFyZCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFZpc3VhbCB3ZWF0aGVyIHRyYW5zaXRpb25zXG4gICAgY29uc3QgdGFyZ2V0Qmxvb21BbHBoYSA9IHRoaXMuYWN0aXZlSGF6YXJkID09PSAnYmxvb20nID8gMC4zMiA6IDA7XG4gICAgdGhpcy5ibG9vbU92ZXJsYXkuYWxwaGEgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5ibG9vbU92ZXJsYXkuYWxwaGEsIHRhcmdldEJsb29tQWxwaGEsIGR0ICogMi41KTtcblxuICAgIGNvbnN0IHRhcmdldFN0b3JtQWxwaGEgPSB0aGlzLmFjdGl2ZUhhemFyZCA9PT0gJ3N0b3JtJyA/IDAuMzQgOiAwO1xuICAgIHRoaXMuc3Rvcm1PdmVybGF5LmFscGhhID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc3Rvcm1PdmVybGF5LmFscGhhLCB0YXJnZXRTdG9ybUFscGhhLCBkdCAqIDIuNSk7XG5cbiAgICB0aGlzLnN0b3JtR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5hY3RpdmVIYXphcmQgPT09ICdzdG9ybScpIHtcbiAgICAgIHRoaXMuc3Rvcm1HcmFwaGljcy5saW5lU3R5bGUoMiwgMHhjOGY2ZmYsIDAuMzYpO1xuICAgICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgICBjb25zdCBsZWZ0ID0gY2FtLndvcmxkVmlldy54IC0gNDA7XG4gICAgICBjb25zdCB0b3AgPSBjYW0ud29ybGRWaWV3LnkgLSA0MDtcbiAgICAgIGNvbnN0IHZ3ID0gY2FtLndvcmxkVmlldy53aWR0aCArIDgwO1xuICAgICAgY29uc3QgdmggPSBjYW0ud29ybGRWaWV3LmhlaWdodCArIDgwO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHJ4ID0gbGVmdCArICgoaSAqIDE5NyArIHRoaXMuc2ltVGltZSAqIDQ4MCkgJSB2dyk7XG4gICAgICAgIGNvbnN0IHJ5ID0gdG9wICsgKChpICogMTMxICsgdGhpcy5zaW1UaW1lICogNjgwKSAlIHZoKTtcbiAgICAgICAgdGhpcy5zdG9ybUdyYXBoaWNzLmxpbmVCZXR3ZWVuKHJ4LCByeSwgcnggLSAxOCwgcnkgKyAzNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUmFuZG9tSGF6YXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvbGwgPSAodGhpcy55ZWFyICsgTWF0aC5mbG9vcih0aGlzLnNpbVRpbWUpKSAlIDM7XG4gICAgaWYgKHJvbGwgPT09IDApIHtcbiAgICAgIHRoaXMuYWN0aXZlSGF6YXJkID0gJ3N0b3JtJztcbiAgICAgIHRoaXMuaGF6YXJkVGltZXIgPSA4LjU7XG4gICAgICB0aGlzLmhhemFyZExhYmVsID0gJ1NUT1JNIFNVUkdFOiBIZWF2eSBzd2VsbHMgYmF0dGVyaW5nIGV4cG9zZWQga2VscCBjYW5vcGllcyEnO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdG9ybScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgIH0gZWxzZSBpZiAocm9sbCA9PT0gMSkge1xuICAgICAgdGhpcy5hY3RpdmVIYXphcmQgPSAnaW52YXNpdmUnO1xuICAgICAgdGhpcy5oYXphcmRUaW1lciA9IDkuMDtcbiAgICAgIHRoaXMuaGF6YXJkTGFiZWwgPSAnSU5WQVNJVkUgV0VFRFM6IENsZWFyIHJlZGRpc2ggU2FyZ2Fzc3VtIHdpdGggeW91ciBza2lmZiB3YWtlIG9yIFNwb3JlIERyb25lISc7XG4gICAgICAvLyBTcHJvdXQgMyBpbnZhc2l2ZSB3ZWVkcyBvbiBoZWFsdGh5IHJlZWZzXG4gICAgICBjb25zdCBzb3J0ZWQgPSBbLi4udGhpcy5yZWVmc10uc29ydCgoYSwgYikgPT4gYi5rZWxwSGVhbHRoIC0gYS5rZWxwSGVhbHRoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGlmIChzb3J0ZWRbaV0pIHRoaXMuc3Bhd25XZWVkKHNvcnRlZFtpXSk7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N0b3JtJywgeyB2b2x1bWU6IDAuNSwgcmF0ZTogMS4yNSB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RpdmVIYXphcmQgPSAnYmxvb20nO1xuICAgICAgdGhpcy5oYXphcmRUaW1lciA9IDkuMDtcbiAgICAgIHRoaXMuaGF6YXJkTGFiZWwgPSAnV0FSTSBBTEdBRSBCTE9PTTogTG93IHZpc2liaWxpdHkgJiBzbG93ZWQga2VscCBncm93dGggXHUyMDE0IFNvbmFyIFBpbmcgZGlzcGVyc2VzIGhhemUhJztcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3Rvcm0nLCB7IHZvbHVtZTogMC41NSwgcmF0ZTogMC44NSB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVVyY2hpbnNBbWJpZW50KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHUgb2YgdGhpcy51cmNoaW5zKSB7XG4gICAgICB1LnB1bHNlUGhhc2UgKz0gZHQgKiAyLjI7XG4gICAgICB1LnNwcml0ZS5zZXRTY2FsZSgwLjE1ICsgTWF0aC5zaW4odS5wdWxzZVBoYXNlKSAqIDAuMDA4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVVyY2hpbnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNsb3cgbmF0dXJhbCB1cmNoaW4gcmVwcm9kdWN0aW9uIHdoZW4ga2VscCBpcyBiZWluZyBncmF6ZWQgYW5kIG90dGVycyBhcmUgc2NhcmNlXG4gICAgdGhpcy51cmNoaW5TcGF3bkFjY3VtICs9IGR0O1xuICAgIGNvbnN0IHNwYXduSW50ZXJ2YWwgPSBNYXRoLm1heCgyLjYsIDUuNSAtIHRoaXMueWVhciAqIDAuNCk7XG4gICAgaWYgKHRoaXMudXJjaGluU3Bhd25BY2N1bSA+PSBzcGF3bkludGVydmFsICYmIHRoaXMudXJjaGlucy5sZW5ndGggPCA3NSkge1xuICAgICAgdGhpcy51cmNoaW5TcGF3bkFjY3VtID0gMDtcbiAgICAgIC8vIFBpY2sgYSByZWVmIHdpdGggbG93IG90dGVyIHByZXNlbmNlXG4gICAgICBjb25zdCByZWVmID0gdGhpcy5yZWVmc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB0aGlzLnJlZWZzLmxlbmd0aCldO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5zcGF3blVyY2hpbihcbiAgICAgICAgcmVlZi54ICsgTWF0aC5jb3MoYW5nKSAqIChyZWVmLnJhZGl1cyAqIDAuNjUpLFxuICAgICAgICByZWVmLnkgKyBNYXRoLnNpbihhbmcpICogKHJlZWYucmFkaXVzICogMC42NSksXG4gICAgICAgIHJlZWYuaWRcbiAgICAgICk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCB1IG9mIHRoaXMudXJjaGlucykge1xuICAgICAgdS5wdWxzZVBoYXNlICs9IGR0ICogMi44O1xuICAgICAgaWYgKHUuc3R1blRpbWVyID4gMCkge1xuICAgICAgICB1LnN0dW5UaW1lciAtPSBkdDtcbiAgICAgICAgdS52eCAqPSBNYXRoLmV4cCgtMyAqIGR0KTtcbiAgICAgICAgdS52eSAqPSBNYXRoLmV4cCgtMyAqIGR0KTtcbiAgICAgICAgdS54ID0gUGhhc2VyLk1hdGguQ2xhbXAodS54ICsgdS52eCAqIGR0LCAzMCwgV09STERfV0lEVEggLSAzMCk7XG4gICAgICAgIHUueSA9IFBoYXNlci5NYXRoLkNsYW1wKHUueSArIHUudnkgKiBkdCwgMzAsIFdPUkxEX0hFSUdIVCAtIDMwKTtcbiAgICAgICAgdS5zcHJpdGUuc2V0UG9zaXRpb24odS54LCB1LnkpLnNldFRpbnQoMHg5YmUyZmYpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgdS5zcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICBjb25zdCB0YXJnZXRSZWVmID0gdGhpcy5yZWVmc1t1LnRhcmdldFJlZWZJZF0gPz8gdGhpcy5yZWVmc1swXTtcbiAgICAgIGNvbnN0IGR4ID0gdGFyZ2V0UmVlZi54IC0gdS54O1xuICAgICAgY29uc3QgZHkgPSB0YXJnZXRSZWVmLnkgLSB1Lnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgICBpZiAoZGlzdCA+IHRhcmdldFJlZWYucmFkaXVzICogMC41NSkge1xuICAgICAgICBjb25zdCBjcmF3bFNwZWVkID0gMTY7XG4gICAgICAgIHUueCArPSAoZHggLyBkaXN0KSAqIGNyYXdsU3BlZWQgKiBkdDtcbiAgICAgICAgdS55ICs9IChkeSAvIGRpc3QpICogY3Jhd2xTcGVlZCAqIGR0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gR3JhemUga2VscCBob2xkZmFzdCFcbiAgICAgICAgdS5ncmF6ZUNvb2xkb3duIC09IGR0O1xuICAgICAgICBpZiAodS5ncmF6ZUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICB1LmdyYXplQ29vbGRvd24gPSAxLjA7XG4gICAgICAgICAgaWYgKHRhcmdldFJlZWYua2VscEhlYWx0aCA+IDAuMDEpIHtcbiAgICAgICAgICAgIHRhcmdldFJlZWYua2VscEhlYWx0aCA9IE1hdGgubWF4KDAsIHRhcmdldFJlZWYua2VscEhlYWx0aCAtIDAuMDIyKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgLy8gTWlncmF0ZSB0byBhIG5lYXJieSByZWVmIHRoYXQgc3RpbGwgaGFzIGtlbHBcbiAgICAgICAgICAgIGNvbnN0IGx1c2ggPSB0aGlzLnJlZWZzLmZpbmQoXG4gICAgICAgICAgICAgIChyKSA9PiByLmtlbHBIZWFsdGggPiAwLjI1ICYmIFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oci54LCByLnksIHUueCwgdS55KSA8IDQyMFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIGlmIChsdXNoKSB1LnRhcmdldFJlZWZJZCA9IGx1c2guaWQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHUuc3ByaXRlLnNldFBvc2l0aW9uKHUueCwgdS55KS5zZXRTY2FsZSgwLjE1ICsgTWF0aC5zaW4odS5wdWxzZVBoYXNlKSAqIDAuMDEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlT3R0ZXJzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlU3BlZWQgPSAxMDggKiB0aGlzLm1vZGlmaWVycy5vdHRlclNwZWVkTXVsdDtcblxuICAgIGZvciAoY29uc3QgbyBvZiB0aGlzLm90dGVycykge1xuICAgICAgaWYgKG8uYm9vc3RUaW1lciA+IDApIG8uYm9vc3RUaW1lciAtPSBkdDtcbiAgICAgIGlmIChvLmZvcmFnZUNvb2xkb3duID4gMCkgby5mb3JhZ2VDb29sZG93biAtPSBkdDtcblxuICAgICAgY29uc3Qgc3BlZWQgPSBiYXNlU3BlZWQgKiAoby5ib29zdFRpbWVyID4gMCA/IDEuNDUgOiAxLjApO1xuXG4gICAgICAvLyBGaW5kIG5lYXJlc3QgcHVycGxlIHNlYSB1cmNoaW4gd2l0aGluIGZvcmFnaW5nIHJhbmdlICg0ODBweClcbiAgICAgIGxldCBuZWFyZXN0SWR4ID0gLTE7XG4gICAgICBsZXQgbmVhcmVzdERpc3QgPSA0ODA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMudXJjaGlucy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCB1ID0gdGhpcy51cmNoaW5zW2ldO1xuICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihvLngsIG8ueSwgdS54LCB1LnkpO1xuICAgICAgICBpZiAoZCA8IG5lYXJlc3REaXN0KSB7XG4gICAgICAgICAgbmVhcmVzdERpc3QgPSBkO1xuICAgICAgICAgIG5lYXJlc3RJZHggPSBpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChuZWFyZXN0SWR4ID49IDApIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy51cmNoaW5zW25lYXJlc3RJZHhdO1xuICAgICAgICBjb25zdCBkeCA9IHRhcmdldC54IC0gby54O1xuICAgICAgICBjb25zdCBkeSA9IHRhcmdldC55IC0gby55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5tYXgoMSwgTWF0aC5oeXBvdChkeCwgZHkpKTtcbiAgICAgICAgby52eCA9IFBoYXNlci5NYXRoLkxpbmVhcihvLnZ4LCAoZHggLyBkaXN0KSAqIHNwZWVkLCBkdCAqIDQpO1xuICAgICAgICBvLnZ5ID0gUGhhc2VyLk1hdGguTGluZWFyKG8udnksIChkeSAvIGRpc3QpICogc3BlZWQsIGR0ICogNCk7XG5cbiAgICAgICAgaWYgKGRpc3QgPCAyOCAmJiBvLmZvcmFnZUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICAvLyBPdHRlciBlYXRzIHRoZSBwdXJwbGUgc2VhIHVyY2hpbiFcbiAgICAgICAgICB0YXJnZXQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnVyY2hpbnMuc3BsaWNlKG5lYXJlc3RJZHgsIDEpO1xuICAgICAgICAgIG8uZm9yYWdlQ29vbGRvd24gPSAwLjcyIC8gdGhpcy5tb2RpZmllcnMub3R0ZXJTcGVlZE11bHQ7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1cmNoaW4nLCB7IHZvbHVtZTogMC40MiB9KTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BsYXNoQnVyc3QodGFyZ2V0LngsIHRhcmdldC55LCAnZnhfYnViYmxlJywgNSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFBhdHJvbCBncmFjZWZ1bGx5IG5lYXIgaG9tZSByZWVmXG4gICAgICAgIGNvbnN0IHBhdHJvbEFuZ2xlID0gdGhpcy5zaW1UaW1lICogMC41ICsgby5ob21lWCAqIDAuMDE7XG4gICAgICAgIGNvbnN0IHR4ID0gby5ob21lWCArIE1hdGguY29zKHBhdHJvbEFuZ2xlKSAqIDcwO1xuICAgICAgICBjb25zdCB0eSA9IG8uaG9tZVkgKyBNYXRoLnNpbihwYXRyb2xBbmdsZSkgKiA3MDtcbiAgICAgICAgY29uc3QgZHggPSB0eCAtIG8ueDtcbiAgICAgICAgY29uc3QgZHkgPSB0eSAtIG8ueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGgubWF4KDEsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgICAgIG8udnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoby52eCwgKGR4IC8gZGlzdCkgKiAoc3BlZWQgKiAwLjQ1KSwgZHQgKiAyLjUpO1xuICAgICAgICBvLnZ5ID0gUGhhc2VyLk1hdGguTGluZWFyKG8udnksIChkeSAvIGRpc3QpICogKHNwZWVkICogMC40NSksIGR0ICogMi41KTtcbiAgICAgIH1cblxuICAgICAgby54ID0gUGhhc2VyLk1hdGguQ2xhbXAoby54ICsgby52eCAqIGR0LCA0MCwgV09STERfV0lEVEggLSA0MCk7XG4gICAgICBvLnkgPSBQaGFzZXIuTWF0aC5DbGFtcChvLnkgKyBvLnZ5ICogZHQsIDQwLCBXT1JMRF9IRUlHSFQgLSA0MCk7XG5cbiAgICAgIGNvbnN0IG1vdmVTcGQgPSBNYXRoLmh5cG90KG8udngsIG8udnkpO1xuICAgICAgaWYgKG1vdmVTcGQgPiA4KSB7XG4gICAgICAgIGNvbnN0IHJvdCA9IE1hdGguYXRhbjIoby52eSwgby52eCkgKyBNYXRoLlBJIC8gMjtcbiAgICAgICAgby5zcHJpdGUuc2V0Um90YXRpb24oUGhhc2VyLk1hdGguQW5nbGUuUm90YXRlVG8oby5zcHJpdGUucm90YXRpb24sIHJvdCwgNiAqIGR0KSk7XG4gICAgICB9XG4gICAgICBvLnNwcml0ZS5zZXRQb3NpdGlvbihvLngsIG8ueSk7XG4gICAgICBvLnJpbmdcbiAgICAgICAgLnNldFBvc2l0aW9uKG8ueCwgby55KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoby5ib29zdFRpbWVyID4gMCA/IDIuNiA6IDEuNSwgby5ib29zdFRpbWVyID4gMCA/IDB4N2FmMGMyIDogMHhmZmQ5OGEsIG8uYm9vc3RUaW1lciA+IDAgPyAwLjg1IDogMC4zNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEcm9uZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhZGl1cyA9IDE0NSAqIHRoaXMubW9kaWZpZXJzLmRyb25lUmFkaXVzTXVsdDtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmRyb25lcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZHJvbmVzW2ldO1xuICAgICAgZC5saWZlIC09IGR0O1xuICAgICAgZC5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAxLjE7XG4gICAgICBkLnB1bHNlVGltZXIgLT0gZHQ7XG5cbiAgICAgIGlmIChkLnB1bHNlVGltZXIgPD0gMCkge1xuICAgICAgICBkLnB1bHNlVGltZXIgPSAwLjY1O1xuICAgICAgICB0aGlzLnNwYXduU3BsYXNoQnVyc3QoZC54LCBkLnksICdmeF9zcG9yZScsIDQpO1xuXG4gICAgICAgIC8vIFJlc2VlZCBrZWxwIG9uIG5lYXJieSByZWVmc1xuICAgICAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yZWVmcykge1xuICAgICAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGQueCwgZC55LCByLngsIHIueSkgPD0gcmFkaXVzICsgci5yYWRpdXMgKiAwLjUpIHtcbiAgICAgICAgICAgIHIua2VscEhlYWx0aCA9IE1hdGgubWluKDEsIHIua2VscEhlYWx0aCArIDAuMDg1ICogdGhpcy5tb2RpZmllcnMua2VscEdyb3d0aE11bHQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERpc3NvbHZlIG5lYXJieSBpbnZhc2l2ZSB3ZWVkc1xuICAgICAgICBmb3IgKGxldCB3SWR4ID0gdGhpcy53ZWVkcy5sZW5ndGggLSAxOyB3SWR4ID49IDA7IHdJZHgtLSkge1xuICAgICAgICAgIGNvbnN0IHcgPSB0aGlzLndlZWRzW3dJZHhdO1xuICAgICAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGQueCwgZC55LCB3LngsIHcueSkgPD0gcmFkaXVzKSB7XG4gICAgICAgICAgICB3LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgICAgICB0aGlzLndlZWRzLnNwbGljZSh3SWR4LCAxKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0xhYmVsKHcueCwgdy55IC0gMTIsICdXZWVkIENsZWFyZWQhJywgJyM3YWYwYzInKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgYWxwaGFGcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAoZC5saWZlIC8gMS41LCAwLCAxKTtcbiAgICAgIGQuc3ByaXRlLnNldEFscGhhKGFscGhhRnJhYyk7XG4gICAgICBkLnJpbmcuc2V0QWxwaGEoYWxwaGFGcmFjICogMC43NSk7XG5cbiAgICAgIGlmIChkLmxpZmUgPD0gMCkge1xuICAgICAgICBkLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIGQucmluZy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZHJvbmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdlZWRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy53ZWVkcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdyA9IHRoaXMud2VlZHNbaV07XG4gICAgICAvLyBDbGVhciBpbnZhc2l2ZSB3ZWVkcyBieSBzYWlsaW5nIHRoZSBza2lmZiB3YWtlIHRocm91Z2ggdGhlbVxuICAgICAgY29uc3QgZGlzdFRvU2tpZmYgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMuc2tpZmZYLCB0aGlzLnNraWZmWSwgdy54LCB3LnkpO1xuICAgICAgaWYgKGRpc3RUb1NraWZmIDw9IHRoaXMubW9kaWZpZXJzLndlZWRDbGVhclJhZGl1cykge1xuICAgICAgICB3LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMud2VlZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2tlbHAnLCB7IHZvbHVtZTogMC40NSwgcmF0ZTogMS4yIH0pO1xuICAgICAgICB0aGlzLnNwYXduU3BsYXNoQnVyc3Qody54LCB3LnksICdmeF9zcG9yZScsIDYpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdMYWJlbCh3LngsIHcueSAtIDE0LCAnSW52YXNpdmUgQ2xlYXJlZCEnLCAnIzdhZjBjMicpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGV0ZSB3aXRoIGtlbHAgb24gaXRzIGhvc3QgcmVlZlxuICAgICAgY29uc3QgcmVlZiA9IHRoaXMucmVlZnNbdy5yZWVmSWRdO1xuICAgICAgaWYgKHJlZWYpIHtcbiAgICAgICAgcmVlZi5rZWxwSGVhbHRoID0gTWF0aC5tYXgoMCwgcmVlZi5rZWxwSGVhbHRoIC0gMC4wMTggKiBkdCk7XG4gICAgICB9XG4gICAgICB3LnNwcml0ZS5yb3RhdGlvbiArPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxLjUgKyBpKSAqIDAuMTUgKiBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJlZWZzQW5kQ2FyYm9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBibG9vbVNsb3cgPSB0aGlzLmFjdGl2ZUhhemFyZCA9PT0gJ2Jsb29tJyA/IDAuMzUgOiAxLjA7XG4gICAgY29uc3Qgc3Rvcm1EYW1hZ2UgPVxuICAgICAgdGhpcy5hY3RpdmVIYXphcmQgPT09ICdzdG9ybScgPyAwLjAyMiAqICgxIC0gdGhpcy5tb2RpZmllcnMuc3Rvcm1SZXNpc3RhbmNlKSA6IDA7XG5cbiAgICBsZXQgbHVzaFJlZWZDb3VudCA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yZWVmcykge1xuICAgICAgLy8gQ291bnQgbG9jYWwgdXJjaGlucyBvbiB0aGlzIHJlZWZcbiAgICAgIGxldCBsb2NhbFVyY2hpbnMgPSAwO1xuICAgICAgZm9yIChjb25zdCB1IG9mIHRoaXMudXJjaGlucykge1xuICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihyLngsIHIueSwgdS54LCB1LnkpIDwgci5yYWRpdXMgKyAzOCkge1xuICAgICAgICAgIGxvY2FsVXJjaGlucysrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIE5hdHVyYWwga2VscCByZWJvdW5kIHdoZW4gdXJjaGluIGdyYXppbmcgaXMgdW5kZXIgY29udHJvbCFcbiAgICAgIGlmIChsb2NhbFVyY2hpbnMgPD0gMSkge1xuICAgICAgICBjb25zdCBiYXNlR3JvdyA9IHIua2VscEhlYWx0aCA+IDAuMDYgPyAwLjAzNiA6IDAuMDE2O1xuICAgICAgICBjb25zdCBwcmV2ID0gci5rZWxwSGVhbHRoO1xuICAgICAgICByLmtlbHBIZWFsdGggPSBNYXRoLm1pbihcbiAgICAgICAgICAxLFxuICAgICAgICAgIHIua2VscEhlYWx0aCArIGJhc2VHcm93ICogdGhpcy5tb2RpZmllcnMua2VscEdyb3d0aE11bHQgKiBibG9vbVNsb3cgKiBkdFxuICAgICAgICApO1xuICAgICAgICBpZiAocHJldiA8IDAuNyAmJiByLmtlbHBIZWFsdGggPj0gMC43KSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdrZWxwJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobG9jYWxVcmNoaW5zID09PSAyKSB7XG4gICAgICAgIHIua2VscEhlYWx0aCA9IE1hdGgubWluKDEsIHIua2VscEhlYWx0aCArIDAuMDEgKiB0aGlzLm1vZGlmaWVycy5rZWxwR3Jvd3RoTXVsdCAqIGJsb29tU2xvdyAqIGR0KTtcbiAgICAgIH1cblxuICAgICAgLy8gU3Rvcm0gc3VyZ2UgZGFtYWdlcyBleHBvc2VkIGNhbm9waWVzXG4gICAgICBpZiAoc3Rvcm1EYW1hZ2UgPiAwICYmIHIua2VscEhlYWx0aCA+IDAuMTIpIHtcbiAgICAgICAgci5rZWxwSGVhbHRoID0gTWF0aC5tYXgoMC4wOCwgci5rZWxwSGVhbHRoIC0gc3Rvcm1EYW1hZ2UgKiBkdCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChyLmtlbHBIZWFsdGggPj0gMC41MikgbHVzaFJlZWZDb3VudCsrO1xuXG4gICAgICAvLyBTd2F5IHJvdGF0aW9uIHN1YnRseSBzdHJvbmdlciBkdXJpbmcgc3Rvcm0gc3VyZ2VcbiAgICAgIGNvbnN0IHN3YXlBbXAgPSB0aGlzLmFjdGl2ZUhhemFyZCA9PT0gJ3N0b3JtJyA/IDAuMDkgOiAwLjAyNTtcbiAgICAgIHIuc3dheVBoYXNlICs9IGR0ICogKHRoaXMuYWN0aXZlSGF6YXJkID09PSAnc3Rvcm0nID8gMy41IDogMS4xKTtcbiAgICAgIHIua2VscE1haW4ucm90YXRpb24gKz0gTWF0aC5zaW4oci5zd2F5UGhhc2UpICogc3dheUFtcCAqIGR0O1xuXG4gICAgICAvLyBTb25hciBoaWdobGlnaHQgcmluZyBvbiBiYXJyZW4gcmVlZnNcbiAgICAgIGlmIChyLnBpbmdIaWdobGlnaHRUaW1lciA+IDApIHtcbiAgICAgICAgci5waW5nSGlnaGxpZ2h0VGltZXIgLT0gZHQ7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC40NSArIDAuNCAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDcpO1xuICAgICAgICByLmJhcnJlblJpbmcuc2V0U3Ryb2tlU3R5bGUoMywgMHhjMzhjZmYsIHB1bHNlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHIuYmFycmVuUmluZy5zZXRTdHJva2VTdHlsZSgwLCAweGMzOGNmZiwgMCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3luY1JlZWZWaXN1YWxzKHIpO1xuICAgIH1cblxuICAgIC8vIENvYXN0YWwgY2FyYm9uIGNhcHR1cmUgc2NhbGVzIHdpdGggbGl2ZSBrZWxwIGNhbm9weVxuICAgIGNvbnN0IGtlbHBQY3QgPSB0aGlzLmNvbXB1dGVLZWxwUGVyY2VudCgpO1xuICAgIGNvbnN0IGNhcmJvblJhdGUgPSAoa2VscFBjdCAvIDEwMCkgKiAoMS44ICsgdGhpcy5tb2RpZmllcnMuZmlzaFNwYXduQm9udXMgKiAwLjYpO1xuICAgIHRoaXMudG90YWxDYXJib24gKz0gY2FyYm9uUmF0ZSAqIGR0O1xuXG4gICAgLy8gRmlzaCBudXJzZXJ5IHBvcHVsYXRpb24gdHJhY2tzIGx1c2gga2VscCBjYW5vcGllc1xuICAgIGNvbnN0IHRhcmdldEZpc2ggPSBNYXRoLm1pbihcbiAgICAgIDUwLFxuICAgICAgTWF0aC5yb3VuZCgoNiArIGx1c2hSZWVmQ291bnQgKiAzLjEpICogKDEgKyB0aGlzLm1vZGlmaWVycy5maXNoU3Bhd25Cb251cykpXG4gICAgKTtcbiAgICBpZiAodGhpcy5maXNoLmxlbmd0aCA8IHRhcmdldEZpc2ggJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMS40KSB7XG4gICAgICBjb25zdCBsdXNoUmVlZnMgPSB0aGlzLnJlZWZzLmZpbHRlcigocikgPT4gci5rZWxwSGVhbHRoID49IDAuNDUpO1xuICAgICAgY29uc3QgY2hvc2VuID1cbiAgICAgICAgbHVzaFJlZWZzLmxlbmd0aCA+IDBcbiAgICAgICAgICA/IGx1c2hSZWVmc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBsdXNoUmVlZnMubGVuZ3RoKV1cbiAgICAgICAgICA6IHRoaXMucmVlZnNbMF07XG4gICAgICB0aGlzLnNwYXduRmlzaChjaG9zZW4uaWQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5maXNoLmxlbmd0aCA+IHRhcmdldEZpc2ggKyAzICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDAuNSkge1xuICAgICAgY29uc3QgcmVtb3ZlZCA9IHRoaXMuZmlzaC5wb3AoKTtcbiAgICAgIHJlbW92ZWQ/LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGaXNoKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5maXNoKSB7XG4gICAgICBjb25zdCByZWVmID0gdGhpcy5yZWVmc1tmLnJlZWZJZF0gPz8gdGhpcy5yZWVmc1swXTtcbiAgICAgIGNvbnN0IHRvQ2VudGVyQW5nID0gTWF0aC5hdGFuMihyZWVmLnkgLSBmLnksIHJlZWYueCAtIGYueCk7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihmLngsIGYueSwgcmVlZi54LCByZWVmLnkpO1xuICAgICAgY29uc3QgdGFuZ2VudCA9IHRvQ2VudGVyQW5nICsgKE1hdGguUEkgLyAyKSAqIGYub3JiaXREaXI7XG4gICAgICBjb25zdCBwdWxsV2VpZ2h0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKGRpc3QgLSBmLm9yYml0UmFkaXVzKSAvIDkwLCAtMC41LCAwLjcpO1xuICAgICAgY29uc3QgZGVzaXJlZEFuZ2xlID0gdGFuZ2VudCAtIHB1bGxXZWlnaHQgKiBmLm9yYml0RGlyO1xuXG4gICAgICBmLmFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuUm90YXRlVG8oZi5hbmdsZSwgZGVzaXJlZEFuZ2xlLCAyLjYgKiBkdCk7XG4gICAgICBmLnggKz0gTWF0aC5jb3MoZi5hbmdsZSkgKiBmLnNwZWVkICogZHQ7XG4gICAgICBmLnkgKz0gTWF0aC5zaW4oZi5hbmdsZSkgKiBmLnNwZWVkICogZHQ7XG5cbiAgICAgIGYuc3ByaXRlLnNldFBvc2l0aW9uKGYueCwgZi55KTtcbiAgICAgIGYuc3ByaXRlLnNldFJvdGF0aW9uKGYuYW5nbGUgKyBNYXRoLlBJIC8gMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTb25hcldhdmVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zb25hcldhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB3ID0gdGhpcy5zb25hcldhdmVzW2ldO1xuICAgICAgdy5yYWRpdXMgKz0gMzQwICogZHQ7XG4gICAgICBjb25zdCBmcmFjID0gTWF0aC5taW4oMSwgdy5yYWRpdXMgLyB3Lm1heFJhZGl1cyk7XG4gICAgICB3LmdyYXBoaWNzLnNldFJhZGl1cyh3LnJhZGl1cykuc2V0QWxwaGEoMSAtIGZyYWMpO1xuICAgICAgaWYgKGZyYWMgPj0gMSkge1xuICAgICAgICB3LmdyYXBoaWNzLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zb25hcldhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBPZmYtc2NyZWVuIHNvbmFyIGFycm93IHBvaW50aW5nIHRvIGRlbnNlc3QgdXJjaGluIGJhcnJlblxuICAgIGlmICh0aGlzLnNvbmFySW5kaWNhdG9yVGltZXIgPiAwICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc29uYXJJbmRpY2F0b3JUaW1lciAtPSBkdDtcbiAgICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgICAgY29uc3Qgd29ybGRWaWV3ID0gY2FtLndvcmxkVmlldztcbiAgICAgIGNvbnN0IGluVmlldyA9XG4gICAgICAgIHRoaXMuc29uYXJUYXJnZXRYID4gd29ybGRWaWV3LnggKyA0MCAmJlxuICAgICAgICB0aGlzLnNvbmFyVGFyZ2V0WCA8IHdvcmxkVmlldy5yaWdodCAtIDQwICYmXG4gICAgICAgIHRoaXMuc29uYXJUYXJnZXRZID4gd29ybGRWaWV3LnkgKyA0MCAmJlxuICAgICAgICB0aGlzLnNvbmFyVGFyZ2V0WSA8IHdvcmxkVmlldy5ib3R0b20gLSA0MDtcblxuICAgICAgaWYgKGluVmlldykge1xuICAgICAgICB0aGlzLnNvbmFySW5kaWNhdG9yLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMih0aGlzLnNvbmFyVGFyZ2V0WSAtIHRoaXMuc2tpZmZZLCB0aGlzLnNvbmFyVGFyZ2V0WCAtIHRoaXMuc2tpZmZYKTtcbiAgICAgICAgY29uc3QgY3ggPSB0aGlzLnNjYWxlLndpZHRoIC8gMjtcbiAgICAgICAgY29uc3QgY3kgPSB0aGlzLnNjYWxlLmhlaWdodCAvIDI7XG4gICAgICAgIGNvbnN0IHJ4ID0gdGhpcy5zY2FsZS53aWR0aCAqIDAuNDI7XG4gICAgICAgIGNvbnN0IHJ5ID0gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjM2O1xuICAgICAgICB0aGlzLnNvbmFySW5kaWNhdG9yXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgICAuc2V0UG9zaXRpb24oY3ggKyBNYXRoLmNvcyhhbmcpICogcngsIGN5ICsgTWF0aC5zaW4oYW5nKSAqIHJ5KVxuICAgICAgICAgIC5zZXRSb3RhdGlvbihhbmcgKyBNYXRoLlBJIC8gMilcbiAgICAgICAgICAuc2V0QWxwaGEoTWF0aC5taW4oMSwgdGhpcy5zb25hckluZGljYXRvclRpbWVyKSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc29uYXJJbmRpY2F0b3Iuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbWJpZW50QXRtb3NwaGVyZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gR2VudGx5IGRyaWZ0aW5nIHN1bmxpdCBnb2xkZW4tYW1iZXIgY2F1c3RpY3NcbiAgICBjb25zdCBzdW5BbHBoYSA9IHRoaXMuYWN0aXZlSGF6YXJkID09PSAnc3Rvcm0nID8gMC4wMiA6IHRoaXMuYWN0aXZlSGF6YXJkID09PSAnYmxvb20nID8gMC4wMzUgOiAwLjA3O1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN1bmJlYW1zKSB7XG4gICAgICBzLnBoYXNlICs9IGR0ICogcy5zcGVlZDtcbiAgICAgIHMucmVjdC54ID0gcy5iYXNlWCArIE1hdGguc2luKHMucGhhc2UpICogNTU7XG4gICAgICBzLnJlY3QuYWxwaGEgPSBzdW5BbHBoYSAqICgwLjc1ICsgMC4yNSAqIE1hdGguc2luKHMucGhhc2UgKiAxLjYpKTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBzcGxhc2ggLyBzcG9yZSBidWJibGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnViYmxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYnViYmxlc1tpXTtcbiAgICAgIGIubGlmZSAtPSBkdDtcbiAgICAgIGIuc3ByaXRlLnggKz0gYi52eCAqIGR0O1xuICAgICAgYi5zcHJpdGUueSArPSBiLnZ5ICogZHQ7XG4gICAgICBiLnZ4ICo9IE1hdGguZXhwKC0yLjIgKiBkdCk7XG4gICAgICBiLnZ5ICo9IE1hdGguZXhwKC0yLjIgKiBkdCk7XG4gICAgICBiLnNwcml0ZS5zZXRBbHBoYShNYXRoLm1heCgwLCBiLmxpZmUgLyBiLm1heExpZmUpKTtcbiAgICAgIGlmIChiLmxpZmUgPD0gMCkge1xuICAgICAgICBiLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuYnViYmxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gWUVBUiBTVU1NQVJZICYgVEVMRU1FVFJZID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBjb21wdXRlS2VscFBlcmNlbnQoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5yZWVmcy5sZW5ndGggPT09IDApIHJldHVybiAwO1xuICAgIGNvbnN0IHN1bSA9IHRoaXMucmVlZnMucmVkdWNlKChhY2MsIHIpID0+IGFjYyArIHIua2VscEhlYWx0aCwgMCk7XG4gICAgcmV0dXJuIChzdW0gLyB0aGlzLnJlZWZzLmxlbmd0aCkgKiAxMDA7XG4gIH1cblxuICBwcml2YXRlIGNhcHR1cmVDYW52YXNTbmFwc2hvdCgpOiBzdHJpbmcge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBjYW52YXMgPSB0aGlzLmdhbWUuY2FudmFzO1xuICAgICAgaWYgKCFjYW52YXMpIHJldHVybiAnJztcbiAgICAgIHJldHVybiBjYW52YXMudG9EYXRhVVJMKCdpbWFnZS9qcGVnJywgMC43Mik7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gJyc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWNvcmRCYXNlbGluZVllYXIwKCk6IHZvaWQge1xuICAgIHRoaXMuaGlzdG9yeSA9IFtcbiAgICAgIHtcbiAgICAgICAgeWVhcjogMCxcbiAgICAgICAga2VscFBjdDogdGhpcy5jb21wdXRlS2VscFBlcmNlbnQoKSxcbiAgICAgICAgdXJjaGluczogdGhpcy51cmNoaW5zLmxlbmd0aCxcbiAgICAgICAgb3R0ZXJzOiAwLFxuICAgICAgICBmaXNoOiB0aGlzLmZpc2gubGVuZ3RoLFxuICAgICAgICBjYXJib25Ub25zOiAwLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgaW5zaWdodDogJ0Jhc2VsaW5lIHN1cnZleTogVW5jaGVja2VkIHNlYSB1cmNoaW5zIGhhdmUgZ3JhemVkIHRoZSByZWVmIGludG8gYmFycmVucy4nLFxuICAgICAgICBzbmFwc2hvdERhdGFVcmw6ICcnLFxuICAgICAgfSxcbiAgICBdO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUN1cnJlbnRZZWFyKCk6IHZvaWQge1xuICAgIGNvbnN0IGtlbHBQY3QgPSB0aGlzLmNvbXB1dGVLZWxwUGVyY2VudCgpO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmhpc3RvcnlbdGhpcy5oaXN0b3J5Lmxlbmd0aCAtIDFdO1xuICAgIGNvbnN0IHVyY2hpbkRlbHRhID0gdGhpcy51cmNoaW5zLmxlbmd0aCAtIHByZXYudXJjaGlucztcbiAgICBjb25zdCBrZWxwRGVsdGEgPSBNYXRoLnJvdW5kKGtlbHBQY3QgLSBwcmV2LmtlbHBQY3QpO1xuXG4gICAgbGV0IGluc2lnaHQgPSAnJztcbiAgICBpZiAodXJjaGluRGVsdGEgPCAtOCAmJiBrZWxwRGVsdGEgPiA4KSB7XG4gICAgICBpbnNpZ2h0ID0gYFRyb3BoaWMgY2FzY2FkZSB0aHJpdmluZyEgU2VhIG90dGVycyBjdXQgdXJjaGlucyBieSAke01hdGguYWJzKHVyY2hpbkRlbHRhKX0sIGFsbG93aW5nIGdpYW50IGtlbHAgY2Fub3B5IHRvIHN1cmdlICske2tlbHBEZWx0YX0lLmA7XG4gICAgfSBlbHNlIGlmIChrZWxwRGVsdGEgPiA1KSB7XG4gICAgICBpbnNpZ2h0ID0gYEtlbHAgaG9sZGZhc3RzIGFyZSByZWJvdW5kaW5nICgrJHtrZWxwRGVsdGF9JSBjYW5vcHkpLCBkcmF3aW5nICR7dGhpcy5maXNoLmxlbmd0aH0gcm9ja2Zpc2ggaW50byBzaGVsdGVyZWQgbnVyc2VyaWVzLmA7XG4gICAgfSBlbHNlIGlmICh0aGlzLm90dGVycy5sZW5ndGggPCAzKSB7XG4gICAgICBpbnNpZ2h0ID0gYFVyY2hpbiBncmF6aW5nIHJlbWFpbnMgaW50ZW5zZSAoJHt0aGlzLnVyY2hpbnMubGVuZ3RofSB1cmNoaW5zKS4gUmVpbnRyb2R1Y2UgbW9yZSBzZWEgb3R0ZXJzIHRvIHRyaWdnZXIgY2Fub3B5IHJlY292ZXJ5LmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGluc2lnaHQgPSBgWW91ciAke3RoaXMub3R0ZXJzLmxlbmd0aH0gc2VhIG90dGVycyBhcmUgaG9sZGluZyBiYWNrIHVyY2hpbiBiYXJyZW5zLiBQYWlyIFNwb3JlIERyb25lcyB3aXRoIFNvbmFyIFBpbmdzIHRvIGFjY2VsZXJhdGUgcmVncm93dGguYDtcbiAgICB9XG5cbiAgICBjb25zdCBzbmFwOiBZZWFyU25hcHNob3QgPSB7XG4gICAgICB5ZWFyOiB0aGlzLnllYXIsXG4gICAgICBrZWxwUGN0LFxuICAgICAgdXJjaGluczogdGhpcy51cmNoaW5zLmxlbmd0aCxcbiAgICAgIG90dGVyczogdGhpcy5vdHRlcnMubGVuZ3RoLFxuICAgICAgZmlzaDogdGhpcy5maXNoLmxlbmd0aCxcbiAgICAgIGNhcmJvblRvbnM6IHRoaXMudG90YWxDYXJib24sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGluc2lnaHQsXG4gICAgICBzbmFwc2hvdERhdGFVcmw6IHRoaXMuY2FwdHVyZUNhbnZhc1NuYXBzaG90KCksXG4gICAgfTtcbiAgICB0aGlzLmhpc3RvcnkucHVzaChzbmFwKTtcblxuICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLnllYXIgPj0gVE9UQUxfWUVBUlM7XG4gICAgdGhpcy5zY3JlZW4gPSBpc0ZpbmFsID8gJ2dhbWVvdmVyJyA6ICdzdW1tYXJ5JztcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dyYW50JywgeyB2b2x1bWU6IDAuNzUgfSk7XG5cbiAgICAvLyBQaWNrIDMgRWNvc3lzdGVtIEdyYW50IHVwZ3JhZGVzIChwcmlvcml0aXppbmcgdW5waWNrZWQgb25lcylcbiAgICBjb25zdCByZW1haW5pbmcgPSBVUEdSQURFX1BPT0wuZmlsdGVyKCh1KSA9PiAhdGhpcy5jaG9zZW5VcGdyYWRlSWRzLmhhcyh1LmlkKSk7XG4gICAgY29uc3QgcG9vbCA9IHJlbWFpbmluZy5sZW5ndGggPj0gMyA/IHJlbWFpbmluZyA6IFVQR1JBREVfUE9PTDtcbiAgICB0aGlzLm9mZmVyZWRVcGdyYWRlcyA9IFsuLi5wb29sXS5zb3J0KCgpID0+IE1hdGgucmFuZG9tKCkgLSAwLjUpLnNsaWNlKDAsIDMpO1xuXG4gICAgdGhpcy51aS5zaG93WWVhclN1bW1hcnkodGhpcy5oaXN0b3J5LCB0aGlzLm9mZmVyZWRVcGdyYWRlcywgaXNGaW5hbCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdHM6IEVjb1N0YXRzID0ge1xuICAgICAgeWVhcjogdGhpcy55ZWFyLFxuICAgICAgeWVhclByb2dyZXNzOiBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnllYXJFbGFwc2VkIC8gWUVBUl9EVVJBVElPTl9TRUMsIDAsIDEpLFxuICAgICAga2VscFBjdDogdGhpcy5jb21wdXRlS2VscFBlcmNlbnQoKSxcbiAgICAgIHVyY2hpbnM6IHRoaXMudXJjaGlucy5sZW5ndGgsXG4gICAgICBvdHRlcnM6IHRoaXMub3R0ZXJzLmxlbmd0aCxcbiAgICAgIGZpc2g6IHRoaXMuZmlzaC5sZW5ndGgsXG4gICAgICBjYXJib25Ub25zOiB0aGlzLnRvdGFsQ2FyYm9uLFxuICAgICAgaW52YXNpdmVDb3VudDogdGhpcy53ZWVkcy5sZW5ndGgsXG4gICAgICBhY3RpdmVIYXphcmQ6IHRoaXMuYWN0aXZlSGF6YXJkLFxuICAgICAgaGF6YXJkTGFiZWw6IHRoaXMuaGF6YXJkTGFiZWwsXG4gICAgICBhY3RpdmVUb29sOiB0aGlzLmFjdGl2ZVRvb2wsXG4gICAgICBjb29sZG93bnM6IHtcbiAgICAgICAgb3R0ZXI6IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgIHRoaXMuY29vbGRvd25UaW1lcnMub3R0ZXIgLyAoQkFTRV9DT09MRE9XTlMub3R0ZXIgKiB0aGlzLm1vZGlmaWVycy5vdHRlckNvb2xkb3duTXVsdCksXG4gICAgICAgICAgMCxcbiAgICAgICAgICAxXG4gICAgICAgICksXG4gICAgICAgIGRyb25lOiBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNvb2xkb3duVGltZXJzLmRyb25lIC8gQkFTRV9DT09MRE9XTlMuZHJvbmUsIDAsIDEpLFxuICAgICAgICBzb25hcjogUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jb29sZG93blRpbWVycy5zb25hciAvIEJBU0VfQ09PTERPV05TLnNvbmFyLCAwLCAxKSxcbiAgICAgIH0sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICB9O1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHN0YXRzKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQdWJsaWNTdGF0ZSgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IE1hdGgubWF4KDEsIFRPVEFMX1lFQVJTIC0gdGhpcy55ZWFyICsgMSksXG4gICAgICB5ZWFyOiB0aGlzLnllYXIsXG4gICAgICBrZWxwUGN0OiBNYXRoLnJvdW5kKHRoaXMuY29tcHV0ZUtlbHBQZXJjZW50KCkpLFxuICAgICAgdXJjaGluczogdGhpcy51cmNoaW5zLmxlbmd0aCxcbiAgICAgIG90dGVyczogdGhpcy5vdHRlcnMubGVuZ3RoLFxuICAgICAgZmlzaDogdGhpcy5maXNoLmxlbmd0aCxcbiAgICAgIGNhcmJvblRvbnM6IE1hdGgucm91bmQodGhpcy50b3RhbENhcmJvbiksXG4gICAgICBhY3RpdmVUb29sOiB0aGlzLmFjdGl2ZVRvb2wsXG4gICAgICBhY3RpdmVIYXphcmQ6IHRoaXMuYWN0aXZlSGF6YXJkLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5za2lmZlgpLCB5OiBNYXRoLnJvdW5kKHRoaXMuc2tpZmZZKSB9LFxuICAgIH07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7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SztBQUN0QixPQUFHLGFBQWEsTUFBTSxRQUFRLENBQUM7QUFFL0IsY0FBVSxhQUFhLE9BQU8sSUFBSSxNQUFNO0FBQ3RDLFNBQUcsY0FBYyxJQUFJO0FBQUEsSUFDdkIsQ0FBQztBQUVELFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsdUJBQXVCO0FBQUE7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLFNBQXNCO0FBQy9CLHlDQUErQixJQUFJO0FBQ25DLGdCQUFNLFNBQVMsS0FBSztBQUNwQixjQUFJLFFBQVE7QUFDVixtQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxnQkFBRSxlQUFlO0FBQUEsWUFDbkIsQ0FBQztBQUFBLFVBQ0g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFNBQVM7QUFBQSxJQUNuQjtBQUVBLFFBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHdEIsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLFVBQVUsZUFBZTtBQUFBLE1BQ2xDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxFQUFFLENBQUM7QUFDakQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLG9CQUFVLGVBQWUsRUFBRTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGtCQUFVLFVBQVUsSUFBSTtBQUN4QixXQUFHLGNBQWMsSUFBSTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asa0JBQVUsVUFBVSxLQUFLO0FBQ3pCLFdBQUcsY0FBYyxLQUFLO0FBQUEsTUFDeEI7QUFBQSxNQUNBLFdBQVcsTUFBYztBQUN2QixrQkFBVSxXQUFXLE1BQU0sS0FBSztBQUFBLE1BQ2xDO0FBQUEsTUFDQSxtQkFBbUI7QUFDakIsZUFBTyxVQUFVLGlCQUFpQjtBQUFBLE1BQ3BDO0FBQUEsTUFDQSxZQUFZO0FBQ1Ysa0JBQVUsYUFBYTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxtQkFBbUIsV0FBb0I7QUFDckMsa0JBQVUsbUJBQW1CLFNBQVM7QUFBQSxNQUN4QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
