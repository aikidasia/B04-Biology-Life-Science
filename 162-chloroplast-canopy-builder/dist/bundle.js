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

  // ../tmp/pf-build-phaser-shim-W7dNEK/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-W7dNEK/phaser-global-shim.cjs"(exports, module) {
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
  var AudioController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.55,
        muteStorageKey: "chloroplast_canopy_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_chloroplast.mp3",
        photon: "assets/audio/sfx_photon.wav",
        bubble: "assets/audio/sfx_bubble.wav",
        valve: "assets/audio/sfx_valve.wav",
        glucose: "assets/audio/sfx_glucose.wav",
        shield: "assets/audio/sfx_shield.wav",
        upgrade: "assets/audio/sfx_upgrade.wav",
        hazard: "assets/audio/sfx_hazard.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.manager.playSfx(key, {
        volume: opts?.volume ?? 0.6,
        jitter: opts?.jitter ?? 0.08,
        minGapMs: opts?.minGapMs ?? 90
      });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/config.ts
  var CANOPY_STAGES = [
    { stage: 1, name: "Sapling", expandCost: 35, granaUnlocked: 1, treeScale: 0.56 },
    { stage: 2, name: "Understory", expandCost: 65, granaUnlocked: 2, treeScale: 0.7 },
    { stage: 3, name: "Mid-Canopy", expandCost: 105, granaUnlocked: 2, treeScale: 0.82 },
    { stage: 4, name: "Emergent Crown", expandCost: 155, granaUnlocked: 3, treeScale: 0.94 },
    { stage: 5, name: "Rainforest Bloom", expandCost: 0, granaUnlocked: 3, treeScale: 1.08 }
  ];
  var MAX_CANOPY_STAGE = 5;
  var UPGRADE_CONFIGS = {
    enzyme: {
      id: "enzyme",
      label: "Enzyme Catalyst",
      baseCost: 20,
      costStep: 18,
      maxLevel: 5
    },
    stomata: {
      id: "stomata",
      label: "Stomata Seal",
      baseCost: 22,
      costStep: 20,
      maxLevel: 5
    },
    granum: {
      id: "granum",
      label: "Granum Stack",
      baseCost: 24,
      costStep: 22,
      maxLevel: 5
    }
  };
  function getUpgradeCost(id, currentLevel) {
    const cfg = UPGRADE_CONFIGS[id];
    return cfg.baseCost + (currentLevel - 1) * cfg.costStep;
  }
  var WEATHER_META = {
    clear: {
      label: "Sunlit Canopy",
      icon: "\u2600",
      lightMult: 1,
      transpirationMult: 1,
      co2Mult: 1,
      hazardDamage: 0,
      warningText: ""
    },
    clouds: {
      label: "Cloud Cover",
      icon: "\u2601",
      lightMult: 0.42,
      transpirationMult: 0.55,
      co2Mult: 1,
      hazardDamage: 0,
      warningText: "\u2601 Cloud Cover \u2014 Sunlight reduced! Tap Grana to boost photons."
    },
    drought: {
      label: "Midday Drought",
      icon: "\u{1F525}",
      lightMult: 1.25,
      transpirationMult: 2.85,
      co2Mult: 1,
      hazardDamage: 0,
      warningText: "\u{1F525} Midday Drought \u2014 Close Stomata to prevent rapid H\u2082O loss!"
    },
    acid_rain: {
      label: "Acid Rain Squall",
      icon: "\u{1F9EA}",
      lightMult: 0.65,
      transpirationMult: 0.4,
      co2Mult: 0.85,
      hazardDamage: 3.4,
      warningText: "\u{1F9EA} Acid Rain Squall \u2014 Fire Radiant Shield (F) to protect leaves!"
    },
    pollen_storm: {
      label: "Pollen Dust Storm",
      icon: "\u{1F32A}",
      lightMult: 0.72,
      transpirationMult: 1.25,
      co2Mult: 0.22,
      hazardDamage: 1.6,
      warningText: "\u{1F32A} Pollen Storm \u2014 Stomata clogged! Fire Radiant Shield (F) to clear!"
    }
  };
  var DAY_CYCLE_SECONDS = 48;
  var PHOTON_BOOST_COOLDOWN = 1.4;
  var WATER_PUMP_COOLDOWN = 2;
  var SHIELD_MIN_CHARGE = 50;
  var SHIELD_IMMUNITY_SECONDS = 7;

  // src/hud.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el;
  }
  var HudController = class {
    sim;
    audio;
    hudRoot = byId("hud-root");
    titleOverlay = byId("title-overlay");
    helpOverlay = byId("help-overlay");
    endOverlay = byId("end-overlay");
    pillH2o = byId("pill-h2o");
    pillCo2 = byId("pill-co2");
    pillHp = byId("pill-hp");
    valH2o = byId("val-h2o");
    barH2o = byId("bar-h2o");
    valCo2 = byId("val-co2");
    barCo2 = byId("bar-co2");
    valAtp = byId("val-atp");
    barAtp = byId("bar-atp");
    valGlu = byId("val-glu");
    valGluRate = byId("val-glu-rate");
    valO2 = byId("val-o2");
    valHp = byId("val-hp");
    barHp = byId("bar-hp");
    valWeather = byId("val-weather");
    valCanopy = byId("val-canopy");
    hazardBanner = byId("hazard-banner");
    btnMute = byId("btn-mute");
    btnHelp = byId("btn-help");
    btnStart = byId("btn-start");
    btnHelpClose = byId("btn-help-close");
    btnRestart = byId("btn-restart");
    btnStomaClosed = byId("btn-stoma-closed");
    btnStomaHalf = byId("btn-stoma-half");
    btnStomaOpen = byId("btn-stoma-open");
    btnPhoton = byId("btn-photon");
    subPhoton = byId("sub-photon");
    btnWater = byId("btn-water");
    subWater = byId("sub-water");
    btnShield = byId("btn-shield");
    subShield = byId("sub-shield");
    btnExpand = byId("btn-expand");
    subExpand = byId("sub-expand");
    btnUpgEnzyme = byId("btn-upg-enzyme");
    subUpgEnzyme = byId("sub-upg-enzyme");
    btnUpgStomata = byId("btn-upg-stomata");
    subUpgStomata = byId("sub-upg-stomata");
    btnUpgGranum = byId("btn-upg-granum");
    subUpgGranum = byId("sub-upg-granum");
    endEyebrow = byId("end-eyebrow");
    endTitle = byId("end-title");
    endDesc = byId("end-desc");
    statGlucose = byId("stat-glucose");
    statO2 = byId("stat-o2");
    statStage = byId("stat-stage");
    lastScreen = "title";
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.bindInputs();
      this.syncMuteIcon();
    }
    bindInputs() {
      const startGame = () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("upgrade", { volume: 0.5 });
        this.sim.start();
        this.render(this.sim.getSnapshot());
      };
      this.btnStart.addEventListener("click", startGame);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) startGame();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("upgrade", { volume: 0.5 });
        this.sim.restart();
        this.render(this.sim.getSnapshot());
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.syncMuteIcon();
      });
      this.btnHelp.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.paused = true;
        this.helpOverlay.classList.remove("hidden");
      });
      this.btnHelpClose.addEventListener("click", () => {
        this.sim.paused = false;
        this.helpOverlay.classList.add("hidden");
      });
      this.btnStomaClosed.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setStomata("closed");
      });
      this.btnStomaHalf.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setStomata("half");
      });
      this.btnStomaOpen.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.setStomata("open");
      });
      this.btnPhoton.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerPhotonBoost();
      });
      this.btnWater.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerRootPump();
      });
      this.btnShield.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerRadiantShield();
      });
      this.btnExpand.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.expandCanopy();
      });
      this.btnUpgEnzyme.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.buyUpgrade("enzyme");
      });
      this.btnUpgStomata.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.buyUpgrade("stomata");
      });
      this.btnUpgGranum.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.sim.buyUpgrade("granum");
      });
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        if (this.sim.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
          e.preventDefault();
          startGame();
          return;
        }
        if (this.sim.screen !== "playing") return;
        switch (e.code) {
          case "Digit1":
            this.sim.setStomata("closed");
            break;
          case "Digit2":
            this.sim.setStomata("half");
            break;
          case "Digit3":
            this.sim.setStomata("open");
            break;
          case "KeyS":
            this.sim.cycleStomata();
            break;
          case "Space":
            e.preventDefault();
            this.sim.triggerPhotonBoost();
            break;
          case "KeyR":
            this.sim.triggerRootPump();
            break;
          case "KeyF":
          case "ShiftLeft":
          case "ShiftRight":
            this.sim.triggerRadiantShield();
            break;
          case "KeyE":
            this.sim.expandCanopy();
            break;
          case "KeyM":
            this.audio.toggleMute();
            this.syncMuteIcon();
            break;
          default:
            break;
        }
      });
    }
    handleAudioEvent(ev) {
      switch (ev.type) {
        case "photon_boost":
          this.audio.play("photon", { volume: 0.6 });
          break;
        case "root_pump":
        case "o2_bubble":
          this.audio.play("bubble", { volume: ev.type === "root_pump" ? 0.55 : 0.25, minGapMs: 260 });
          break;
        case "stomata_change":
          this.audio.play("valve", { volume: 0.65 });
          break;
        case "glucose_made":
          this.audio.play("glucose", { volume: 0.35, minGapMs: 420 });
          break;
        case "shield_burst":
          this.audio.play("shield", { volume: 0.78 });
          break;
        case "upgrade_bought":
        case "canopy_expand":
        case "victory":
          this.audio.play("upgrade", { volume: 0.75 });
          break;
        case "weather_warn":
        case "weather_start":
          if (ev.weather && ev.weather !== "clear") {
            this.audio.play("hazard", { volume: 0.5 });
          }
          break;
        default:
          break;
      }
    }
    syncMuteIcon() {
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    render(snap) {
      if (snap.screen !== this.lastScreen) {
        this.lastScreen = snap.screen;
        this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
        this.hudRoot.classList.toggle("visible", snap.screen === "playing");
        const isEnd = snap.screen === "victory" || snap.screen === "gameover";
        this.endOverlay.classList.toggle("hidden", !isEnd);
        if (isEnd) {
          const won = snap.screen === "victory";
          this.endEyebrow.textContent = won ? "Photosynthesis Mastery" : "Chloroplast Alert";
          this.endTitle.textContent = won ? "Canopy Full Bloom!" : "Canopy Wilted";
          this.endDesc.textContent = snap.endReason;
          this.statGlucose.textContent = String(Math.floor(snap.totalGlucose));
          this.statO2.textContent = String(Math.floor(snap.o2Produced));
          this.statStage.textContent = `${snap.canopyStage}/${snap.maxCanopyStage}`;
        }
      }
      if (snap.screen !== "playing") return;
      const h2oPct = Math.round(snap.water / snap.maxWater * 100);
      const co2Pct = Math.round(snap.co2 / snap.maxCo2 * 100);
      const atpPct = Math.round(snap.energy / snap.maxEnergy * 100);
      const hpPct = Math.round(snap.vitality);
      this.valH2o.textContent = `${h2oPct}%`;
      this.barH2o.style.width = `${h2oPct}%`;
      this.pillH2o.classList.toggle("warn", h2oPct < 20);
      this.valCo2.textContent = `${co2Pct}%`;
      this.barCo2.style.width = `${co2Pct}%`;
      this.pillCo2.classList.toggle("warn", co2Pct < 15);
      this.valAtp.textContent = `${atpPct}%`;
      this.barAtp.style.width = `${atpPct}%`;
      this.valGlu.textContent = String(Math.floor(snap.glucose));
      this.valGluRate.textContent = `+${snap.glucoseRate.toFixed(1)}/s`;
      this.valO2.textContent = String(Math.floor(snap.o2Produced));
      this.valHp.textContent = `${hpPct}%`;
      this.barHp.style.width = `${hpPct}%`;
      this.pillHp.classList.toggle("warn", hpPct < 35);
      const wMeta = WEATHER_META[snap.weather];
      this.valWeather.textContent = `${wMeta.icon} ${wMeta.label} \xB7 ${snap.timePhase}`;
      const stageCfg = CANOPY_STAGES[snap.canopyStage - 1];
      this.valCanopy.textContent = `Stage ${snap.canopyStage}/${snap.maxCanopyStage} \xB7 ${stageCfg.name} (${snap.activeGrana} Grana)`;
      if (snap.weather !== "clear") {
        this.hazardBanner.textContent = wMeta.warningText;
        this.hazardBanner.className = "hazard-banner active";
      } else if (snap.upcomingWeather && snap.upcomingIn <= 4) {
        const nextMeta = WEATHER_META[snap.upcomingWeather];
        this.hazardBanner.textContent = `${nextMeta.icon} Incoming ${nextMeta.label} in ${Math.ceil(snap.upcomingIn)}s!`;
        this.hazardBanner.className = "hazard-banner active info";
      } else if (snap.shieldActiveTimer > 0) {
        this.hazardBanner.textContent = `\u26A1 Radiant Shield Active (${Math.ceil(snap.shieldActiveTimer)}s)`;
        this.hazardBanner.className = "hazard-banner active info";
      } else {
        this.hazardBanner.className = "hazard-banner";
      }
      this.btnStomaClosed.classList.toggle("active", snap.stomata === "closed");
      this.btnStomaHalf.classList.toggle("active", snap.stomata === "half");
      this.btnStomaOpen.classList.toggle("active", snap.stomata === "open");
      this.btnPhoton.disabled = snap.photonCooldown > 0 || snap.water < 2;
      this.subPhoton.textContent = snap.photonCooldown > 0 ? `${snap.photonCooldown.toFixed(1)}s` : "Boost";
      this.btnWater.disabled = snap.waterCooldown > 0;
      this.subWater.textContent = snap.waterCooldown > 0 ? `${snap.waterCooldown.toFixed(1)}s` : "+H\u2082O";
      const shieldReady = snap.shieldCharge >= SHIELD_MIN_CHARGE;
      this.btnShield.disabled = !shieldReady;
      this.btnShield.classList.toggle("ready-glow", shieldReady);
      this.subShield.textContent = shieldReady ? `READY ${Math.floor(snap.shieldCharge)}%` : `${Math.floor(snap.shieldCharge)}%`;
      if (snap.canopyStage >= MAX_CANOPY_STAGE) {
        this.btnExpand.disabled = true;
        this.btnExpand.classList.remove("can-afford");
        this.subExpand.textContent = "MAX";
      } else {
        const cost = stageCfg.expandCost;
        const afford = snap.glucose >= cost;
        this.btnExpand.disabled = !afford;
        this.btnExpand.classList.toggle("can-afford", afford);
        this.subExpand.textContent = `${cost} Glu`;
      }
      this.updateUpgradeBtn(this.btnUpgEnzyme, this.subUpgEnzyme, "enzyme", snap);
      this.updateUpgradeBtn(this.btnUpgStomata, this.subUpgStomata, "stomata", snap);
      this.updateUpgradeBtn(this.btnUpgGranum, this.subUpgGranum, "granum", snap);
    }
    updateUpgradeBtn(btn, sub, id, snap) {
      const lvl = snap.upgrades[id];
      const max = UPGRADE_CONFIGS[id].maxLevel;
      if (lvl >= max) {
        btn.disabled = true;
        sub.textContent = "MAX";
        return;
      }
      const cost = getUpgradeCost(id, lvl);
      btn.disabled = snap.glucose < cost;
      sub.textContent = `Lv${lvl} \xB7 ${cost}`;
    }
  };

  // src/scenes/ChloroplastScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ChloroplastScene = class extends import_phaser.default.Scene {
    sim;
    onAudioEvent;
    unsubscribeSim;
    bg;
    beamGfx;
    conduitGfx;
    weatherGfx;
    shieldGfx;
    granaSprites = [];
    calvinWheel;
    stomataSprite;
    canopyTree;
    rootZone;
    worldLabels = [];
    orbs = [];
    hazardParticles = [];
    ambientMotes = [];
    shieldWaveRadius = 0;
    shieldWaveAlpha = 0;
    ambientSpawnTimer = 0;
    hazardSpawnTimer = 0;
    calvinPulse = 0;
    // Responsive anchor coordinates computed in layout()
    ptGrana = [];
    ptCalvin = { x: 0, y: 0 };
    ptStomata = { x: 0, y: 0 };
    ptTree = { x: 0, y: 0 };
    ptRoot = { x: 0, y: 0 };
    constructor() {
      super({ key: "ChloroplastScene" });
    }
    bindSimulation(sim, onAudioEvent) {
      this.sim = sim;
      this.onAudioEvent = onAudioEvent;
    }
    preload() {
      this.load.image("bg_chloroplast", "assets/backgrounds/chloroplast_bg.png");
      this.load.image("thylakoid_granum", "assets/sprites/thylakoid_granum.png");
      this.load.image("calvin_wheel", "assets/sprites/calvin_wheel.png");
      this.load.image("glucose_crystal", "assets/sprites/glucose_crystal.png");
      this.load.image("canopy_tree", "assets/sprites/canopy_tree.png");
      this.load.spritesheet("stomata_valve", "assets/sprites/stomata_valve_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.orbs = [];
      this.hazardParticles = [];
      this.ambientMotes = [];
      this.worldLabels = [];
      this.granaSprites = [];
      this.calvinPulse = 0;
      this.shieldWaveRadius = 0;
      this.shieldWaveAlpha = 0;
      this.ambientSpawnTimer = 0;
      this.hazardSpawnTimer = 0;
      this.bg = this.add.image(0, 0, "bg_chloroplast").setOrigin(0.5, 0.5).setDepth(0);
      this.conduitGfx = this.add.graphics().setDepth(2);
      this.beamGfx = this.add.graphics().setDepth(3);
      this.beamGfx.setBlendMode(import_phaser.default.BlendModes.ADD);
      for (let i = 0; i < 24; i++) {
        const arc = this.add.circle(
          import_phaser.default.Math.Between(0, this.scale.width),
          import_phaser.default.Math.Between(0, this.scale.height),
          import_phaser.default.Math.FloatBetween(1.8, 4.2),
          i % 3 === 0 ? 16242792 : 8319684,
          import_phaser.default.Math.FloatBetween(0.14, 0.35)
        ).setDepth(1);
        this.ambientMotes.push({
          arc,
          speedX: import_phaser.default.Math.FloatBetween(-10, 14),
          speedY: import_phaser.default.Math.FloatBetween(-8, 8)
        });
      }
      for (let i = 0; i < 3; i++) {
        const g = this.add.image(0, 0, "thylakoid_granum").setOrigin(0.5, 0.6).setDepth(6).setInteractive({ useHandCursor: true });
        g.on("pointerdown", () => {
          if (!this.sim || this.sim.screen !== "playing") return;
          if (i < this.sim.activeGrana) {
            this.sim.triggerPhotonBoost();
          }
        });
        g.on("pointerover", () => {
          if (this.sim && i < this.sim.activeGrana) {
            g.setTint(14221246);
          }
        });
        g.on("pointerout", () => {
          g.clearTint();
        });
        this.granaSprites.push(g);
      }
      this.calvinWheel = this.add.image(0, 0, "calvin_wheel").setOrigin(0.5, 0.5).setDepth(6);
      this.stomataSprite = this.add.sprite(0, 0, "stomata_valve", 1).setOrigin(0.5, 0.5).setDepth(7).setInteractive({ useHandCursor: true });
      this.stomataSprite.on("pointerdown", () => {
        if (!this.sim || this.sim.screen !== "playing") return;
        this.sim.cycleStomata();
      });
      this.canopyTree = this.add.image(0, 0, "canopy_tree").setOrigin(0.5, 0.85).setDepth(6);
      this.rootZone = this.add.zone(0, 0, 140, 80).setDepth(8).setInteractive({ useHandCursor: true });
      this.rootZone.on("pointerdown", () => {
        if (!this.sim || this.sim.screen !== "playing") return;
        this.sim.triggerRootPump();
      });
      this.weatherGfx = this.add.graphics().setDepth(12);
      this.shieldGfx = this.add.graphics().setDepth(14);
      this.shieldGfx.setBlendMode(import_phaser.default.BlendModes.ADD);
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#e5fff2",
        backgroundColor: "rgba(5, 28, 22, 0.72)",
        padding: { x: 8, y: 3 },
        stroke: "#041813",
        strokeThickness: 2
      };
      const titles = ["THYLAKOID GRANA", "CALVIN CYCLE", "STOMATA VALVE", "CANOPY TREE"];
      for (const title of titles) {
        const txt = this.add.text(0, 0, title, labelStyle).setOrigin(0.5, 0.5).setDepth(9);
        this.worldLabels.push(txt);
      }
      if (this.sim) {
        this.unsubscribeSim = this.sim.onEvent((ev) => this.handleSimEvent(ev));
      }
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.unsubscribeSim?.();
        this.unsubscribeSim = void 0;
      });
    }
    layout(w, h) {
      if (!this.bg) return;
      const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const minDim = Math.min(w, h);
      const unit = import_phaser.default.Math.Clamp(minDim / 720, 0.52, 1.15);
      const midY = h * 0.51;
      this.ptGrana = [
        { x: w * 0.21, y: midY + 14 * unit },
        { x: w * 0.125, y: midY + 24 * unit },
        { x: w * 0.295, y: midY + 24 * unit }
      ];
      this.ptCalvin = { x: w * 0.54, y: midY + 4 * unit };
      this.ptStomata = { x: w * 0.73, y: h * 0.27 };
      this.ptTree = { x: w * 0.86, y: h * 0.67 };
      this.ptRoot = { x: w * 0.21, y: h * 0.78 };
      for (let i = 0; i < 3; i++) {
        const s = i === 0 ? 0.56 * unit : 0.45 * unit;
        this.granaSprites[i].setPosition(this.ptGrana[i].x, this.ptGrana[i].y).setScale(s);
      }
      this.calvinWheel.setPosition(this.ptCalvin.x, this.ptCalvin.y).setScale(0.47 * unit);
      this.stomataSprite.setPosition(this.ptStomata.x, this.ptStomata.y).setScale(0.28 * unit);
      const stageCfg = CANOPY_STAGES[(this.sim?.canopyStage ?? 1) - 1];
      const treeBaseScale = 0.52 * unit * (stageCfg?.treeScale ?? 0.6);
      this.canopyTree.setPosition(this.ptTree.x, this.ptTree.y).setScale(treeBaseScale);
      this.rootZone.setPosition(this.ptRoot.x, this.ptRoot.y).setSize(160 * unit, 70 * unit);
      const fontSize = Math.max(10, Math.round(12 * unit));
      for (const lbl of this.worldLabels) {
        lbl.setFontSize(fontSize);
      }
      this.worldLabels[0].setPosition(this.ptGrana[0].x, this.ptGrana[0].y + 92 * unit);
      this.worldLabels[1].setPosition(this.ptCalvin.x, this.ptCalvin.y + 102 * unit);
      this.worldLabels[2].setPosition(this.ptStomata.x, this.ptStomata.y + 62 * unit);
      this.worldLabels[3].setPosition(this.ptTree.x, this.ptTree.y + 34 * unit);
    }
    handleSimEvent(ev) {
      this.onAudioEvent?.(ev);
      switch (ev.type) {
        case "photon_boost": {
          this.spawnFloatingText(
            this.ptGrana[0].x,
            this.ptGrana[0].y - 50,
            `+${ev.amount ?? 12} ATP/NADPH`,
            "#ffe66d"
          );
          for (let i = 0; i < 4; i++) {
            this.spawnShuttleOrb(i % 2 === 0 ? "atp" : "nadph");
          }
          for (const g of this.granaSprites) {
            this.tweens.add({
              targets: g,
              scaleY: g.scaleY * 1.09,
              duration: 110,
              yoyo: true
            });
          }
          break;
        }
        case "root_pump": {
          this.spawnFloatingText(
            this.ptRoot.x,
            this.ptRoot.y - 24,
            `+${ev.amount ?? 14} H\u2082O`,
            "#69e8ff"
          );
          for (let i = 0; i < 6; i++) {
            this.spawnWaterDroplet();
          }
          break;
        }
        case "o2_bubble": {
          this.spawnO2Bubble();
          break;
        }
        case "shuttle_launch": {
          this.spawnShuttleOrb(Math.random() < 0.5 ? "atp" : "nadph");
          this.spawnShuttleOrb("adp");
          break;
        }
        case "glucose_made": {
          this.calvinPulse = 1;
          this.spawnGlucoseOrb();
          break;
        }
        case "shield_burst": {
          this.shieldWaveRadius = 18;
          this.shieldWaveAlpha = 1;
          this.cameras.main.shake(160, 4e-3);
          if (ev.amount && ev.amount > 0) {
            this.spawnFloatingText(
              this.ptCalvin.x,
              this.ptCalvin.y - 60,
              `SHIELD DEFLECT! +${ev.amount} GLUCOSE`,
              "#ffe875"
            );
          } else {
            this.spawnFloatingText(
              this.ptCalvin.x,
              this.ptCalvin.y - 60,
              `RADIANT SHIELD ACTIVE`,
              "#80ffcb"
            );
          }
          break;
        }
        case "canopy_expand": {
          this.layout(this.scale.width, this.scale.height);
          this.spawnFloatingText(
            this.ptTree.x,
            this.ptTree.y - 90,
            `CANOPY STAGE ${ev.stage}!`,
            "#ffe675"
          );
          this.spawnBlossomBurst();
          break;
        }
        case "upgrade_bought": {
          this.spawnFloatingText(
            this.ptCalvin.x,
            this.ptCalvin.y - 70,
            `UPGRADE LV.${ev.amount}!`,
            "#7dffb8"
          );
          break;
        }
        default:
          break;
      }
    }
    spawnFloatingText(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color,
        stroke: "#041a14",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(15);
      this.tweens.add({
        targets: t,
        y: y - 42,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    spawnShuttleOrb(kind) {
      if (this.orbs.length > 70) return;
      const activeCount = this.sim?.activeGrana ?? 1;
      const src = this.ptGrana[import_phaser.default.Math.Between(0, activeCount - 1)];
      const dst = this.ptCalvin;
      const isReturn = kind === "adp";
      const sx = isReturn ? dst.x : src.x + 24;
      const sy = isReturn ? dst.y + 18 : src.y - 16 + import_phaser.default.Math.Between(-24, 24);
      const ex = isReturn ? src.x + 18 : dst.x - 24;
      const ey = isReturn ? src.y + 18 : dst.y + import_phaser.default.Math.Between(-18, 18);
      const cx = (sx + ex) * 0.5;
      const cy = isReturn ? Math.max(sy, ey) + 48 : Math.min(sy, ey) - 48;
      const color = kind === "atp" ? 16765255 : kind === "nadph" ? 6485503 : 5410690;
      const radius = isReturn ? 4 : 6.5;
      const gfx = this.add.circle(sx, sy, radius, color, isReturn ? 0.5 : 0.95).setDepth(8);
      this.orbs.push({
        gfx,
        t: 0,
        duration: isReturn ? 1.35 : 0.95,
        sx,
        sy,
        cx,
        cy,
        ex,
        ey,
        kind
      });
    }
    spawnGlucoseOrb() {
      if (this.orbs.length > 75) return;
      const sx = this.ptCalvin.x + 12;
      const sy = this.ptCalvin.y;
      const ex = this.ptTree.x - 10;
      const ey = this.ptTree.y - 60;
      const cx = (sx + ex) * 0.5;
      const cy = Math.min(sy, ey) - 42;
      const img = this.add.image(sx, sy, "glucose_crystal").setScale(0.14).setDepth(9);
      this.orbs.push({
        gfx: img,
        t: 0,
        duration: 1.05,
        sx,
        sy,
        cx,
        cy,
        ex,
        ey,
        kind: "glucose"
      });
    }
    spawnO2Bubble() {
      if (this.orbs.length > 75) return;
      const activeCount = this.sim?.activeGrana ?? 1;
      const src = this.ptGrana[import_phaser.default.Math.Between(0, activeCount - 1)];
      const sx = src.x + import_phaser.default.Math.Between(-24, 24);
      const sy = src.y - 26;
      const ex = sx + import_phaser.default.Math.Between(-30, 30);
      const ey = this.scale.height * 0.1;
      const arc = this.add.circle(sx, sy, import_phaser.default.Math.FloatBetween(3.5, 6.5), 12124140, 0.72).setStrokeStyle(1.5, 16777215, 0.85).setDepth(8);
      this.orbs.push({
        gfx: arc,
        t: 0,
        duration: 1.8,
        sx,
        sy,
        cx: sx + import_phaser.default.Math.Between(-22, 22),
        cy: (sy + ey) * 0.5,
        ex,
        ey,
        kind: "o2"
      });
    }
    spawnWaterDroplet() {
      if (this.orbs.length > 75) return;
      const activeCount = this.sim?.activeGrana ?? 1;
      const dst = this.ptGrana[import_phaser.default.Math.Between(0, activeCount - 1)];
      const sx = this.ptRoot.x + import_phaser.default.Math.Between(-35, 35);
      const sy = this.ptRoot.y + 18;
      const arc = this.add.circle(sx, sy, 4.5, 5430527, 0.85).setDepth(7);
      this.orbs.push({
        gfx: arc,
        t: 0,
        duration: 0.9,
        sx,
        sy,
        cx: (sx + dst.x) * 0.5,
        cy: (sy + dst.y) * 0.5,
        ex: dst.x,
        ey: dst.y + 20,
        kind: "h2o"
      });
    }
    spawnStomataGas(kind) {
      if (this.orbs.length > 75) return;
      const isCo2 = kind === "co2";
      const sx = isCo2 ? this.ptStomata.x + import_phaser.default.Math.Between(-16, 16) : this.ptStomata.x;
      const sy = isCo2 ? this.ptStomata.y - 48 : this.ptStomata.y + 18;
      const ex = isCo2 ? this.ptCalvin.x + 28 : this.ptStomata.x + import_phaser.default.Math.Between(-34, 34);
      const ey = isCo2 ? this.ptCalvin.y - 16 : this.ptStomata.y - 68;
      const isDrought = this.sim?.weather === "drought";
      const color = isCo2 ? 10082047 : isDrought ? 16757606 : 6481663;
      const arc = this.add.circle(sx, sy, isCo2 ? 4.5 : 3.8, color, 0.78).setDepth(8);
      this.orbs.push({
        gfx: arc,
        t: 0,
        duration: isCo2 ? 1.15 : 0.85,
        sx,
        sy,
        cx: (sx + ex) * 0.5 + (isCo2 ? 20 : 0),
        cy: (sy + ey) * 0.5,
        ex,
        ey,
        kind
      });
    }
    spawnBlossomBurst() {
      for (let i = 0; i < 16; i++) {
        const petal = this.add.circle(
          this.ptTree.x + import_phaser.default.Math.Between(-40, 40),
          this.ptTree.y - import_phaser.default.Math.Between(60, 130),
          import_phaser.default.Math.FloatBetween(3, 6),
          i % 2 === 0 ? 16765530 : 16744066,
          0.95
        ).setDepth(13);
        this.tweens.add({
          targets: petal,
          x: petal.x + import_phaser.default.Math.Between(-70, 70),
          y: petal.y + import_phaser.default.Math.Between(-55, 45),
          alpha: 0,
          scale: 0.2,
          duration: 1200,
          ease: "Quad.easeOut",
          onComplete: () => petal.destroy()
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      if (!this.sim) return;
      if (this.sim.screen === "playing" && !this.sim.paused) {
        this.sim.step(dt);
      }
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < 3; i++) {
        const unlocked = i < this.sim.activeGrana;
        this.granaSprites[i].setAlpha(unlocked ? 1 : 0.22);
        if (!unlocked) {
          this.granaSprites[i].setTint(2054471);
        } else if (this.sim.photonCooldown > 0.9) {
          this.granaSprites[i].setTint(16773542);
        } else {
          this.granaSprites[i].clearTint();
        }
      }
      const stomaFrame = this.sim.stomata === "closed" ? 0 : this.sim.stomata === "half" ? 1 : 2;
      if (this.stomataSprite.frame.name !== String(stomaFrame)) {
        this.stomataSprite.setFrame(stomaFrame);
      }
      const spinSpeed = 0.25 + this.sim.glucoseRate * 0.42;
      this.calvinWheel.rotation += spinSpeed * dt;
      if (this.calvinPulse > 0) {
        this.calvinPulse = Math.max(0, this.calvinPulse - dt * 2.5);
        this.calvinWheel.setTint(
          import_phaser.default.Display.Color.Interpolate.ColorWithColor(
            import_phaser.default.Display.Color.ValueToColor(16777215),
            import_phaser.default.Display.Color.ValueToColor(16770949),
            100,
            Math.round(this.calvinPulse * 100)
          ).color
        );
      } else {
        this.calvinWheel.clearTint();
      }
      this.conduitGfx.clear();
      this.conduitGfx.lineStyle(3, 4576424, 0.28);
      for (let i = 0; i < this.sim.activeGrana; i++) {
        this.conduitGfx.lineBetween(
          this.ptRoot.x,
          this.ptRoot.y,
          this.ptGrana[i].x,
          this.ptGrana[i].y + 30
        );
        this.conduitGfx.lineBetween(
          this.ptGrana[i].x + 25,
          this.ptGrana[i].y,
          this.ptCalvin.x - 45,
          this.ptCalvin.y
        );
      }
      this.conduitGfx.lineStyle(3, 8442623, this.sim.stomata === "closed" ? 0.12 : 0.35);
      this.conduitGfx.lineBetween(
        this.ptStomata.x,
        this.ptStomata.y + 24,
        this.ptCalvin.x + 25,
        this.ptCalvin.y - 24
      );
      this.conduitGfx.lineStyle(3, 16238920, 0.32);
      this.conduitGfx.lineBetween(
        this.ptCalvin.x + 50,
        this.ptCalvin.y,
        this.ptTree.x - 20,
        this.ptTree.y - 50
      );
      this.beamGfx.clear();
      const sunAlpha = import_phaser.default.Math.Clamp(this.sim.sunlight * 0.32, 0.05, 0.38);
      const beamColor = this.sim.weather === "drought" ? 16757575 : this.sim.weather === "clouds" ? 8964536 : 16770168;
      const sunTilt = (this.sim.dayProgress - 0.45) * 140;
      for (let i = 0; i < this.sim.activeGrana; i++) {
        const gp = this.ptGrana[i];
        this.beamGfx.fillStyle(beamColor, sunAlpha);
        this.beamGfx.beginPath();
        this.beamGfx.moveTo(gp.x - 36 + sunTilt, 0);
        this.beamGfx.lineTo(gp.x + 36 + sunTilt, 0);
        this.beamGfx.lineTo(gp.x + 54, gp.y + 38);
        this.beamGfx.lineTo(gp.x - 54, gp.y + 38);
        this.beamGfx.closePath();
        this.beamGfx.fillPath();
      }
      this.ambientSpawnTimer += dt;
      if (this.ambientSpawnTimer >= 0.36) {
        this.ambientSpawnTimer = 0;
        if (this.sim.water > 5) {
          this.spawnWaterDroplet();
        }
        if (this.sim.stomata !== "closed") {
          this.spawnStomataGas("co2");
          if (this.sim.stomata === "open" || this.sim.weather === "drought") {
            this.spawnStomataGas("vapor");
          }
        }
      }
      for (const m of this.ambientMotes) {
        m.arc.x += m.speedX * dt;
        m.arc.y += m.speedY * dt;
        if (m.arc.x < -10) m.arc.x = w + 10;
        if (m.arc.x > w + 10) m.arc.x = -10;
        if (m.arc.y < -10) m.arc.y = h + 10;
        if (m.arc.y > h + 10) m.arc.y = -10;
      }
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.t += dt / o.duration;
        if (o.t >= 1) {
          o.gfx.destroy();
          this.orbs.splice(i, 1);
          continue;
        }
        const inv = 1 - o.t;
        o.gfx.x = inv * inv * o.sx + 2 * inv * o.t * o.cx + o.t * o.t * o.ex;
        o.gfx.y = inv * inv * o.sy + 2 * inv * o.t * o.cy + o.t * o.t * o.ey;
        if (o.kind === "o2" || o.kind === "vapor") {
          o.gfx.setAlpha(inv * 0.85);
        }
      }
      this.weatherGfx.clear();
      if (this.sim.weather === "clouds") {
        this.weatherGfx.fillStyle(268570, 0.28);
        this.weatherGfx.fillRect(0, 0, w, h);
      } else if (this.sim.weather === "drought") {
        this.weatherGfx.fillStyle(16747556, 0.14);
        this.weatherGfx.fillRect(0, 0, w, h);
      } else if (this.sim.weather === "acid_rain" || this.sim.weather === "pollen_storm") {
        this.hazardSpawnTimer += dt;
        if (this.hazardSpawnTimer >= 0.06 && this.hazardParticles.length < 48) {
          this.hazardSpawnTimer = 0;
          if (this.sim.weather === "acid_rain") {
            const drop = this.add.rectangle(
              import_phaser.default.Math.Between(0, w),
              -10,
              3,
              18,
              12058442,
              0.82
            ).setDepth(12);
            this.hazardParticles.push({ gfx: drop, vx: -55, vy: 420, life: 1.8 });
          } else {
            const dust = this.add.circle(
              w + 10,
              import_phaser.default.Math.Between(40, h - 80),
              import_phaser.default.Math.FloatBetween(3, 6),
              15908418,
              0.75
            ).setDepth(12);
            this.hazardParticles.push({
              gfx: dust,
              vx: import_phaser.default.Math.Between(-240, -140),
              vy: import_phaser.default.Math.Between(-30, 35),
              life: 3
            });
          }
        }
      }
      for (let i = this.hazardParticles.length - 1; i >= 0; i--) {
        const p = this.hazardParticles[i];
        p.gfx.x += p.vx * dt;
        p.gfx.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0 || p.gfx.y > h + 20 || p.gfx.x < -20) {
          p.gfx.destroy();
          this.hazardParticles.splice(i, 1);
        }
      }
      this.shieldGfx.clear();
      if (this.shieldWaveAlpha > 0) {
        this.shieldWaveRadius += 780 * dt;
        this.shieldWaveAlpha = Math.max(0, this.shieldWaveAlpha - dt * 1.45);
        this.shieldGfx.lineStyle(8, 16770677, this.shieldWaveAlpha);
        this.shieldGfx.strokeCircle(this.ptCalvin.x, this.ptCalvin.y, this.shieldWaveRadius);
        this.shieldGfx.lineStyle(4, 6225848, this.shieldWaveAlpha * 0.8);
        this.shieldGfx.strokeCircle(
          this.ptCalvin.x,
          this.ptCalvin.y,
          this.shieldWaveRadius * 0.78
        );
      }
      if (this.sim.shieldActiveTimer > 0) {
        const pulse = 0.16 + 0.08 * Math.sin(this.sim.elapsed * 8);
        this.shieldGfx.lineStyle(4, 8323016, 0.55);
        this.shieldGfx.strokeRoundedRect(10, 10, w - 20, h - 20, 24);
        this.shieldGfx.fillStyle(5439416, pulse * 0.35);
        this.shieldGfx.fillRect(0, 0, w, 18);
      }
    }
  };

  // src/simulation.ts
  var WEATHER_SEQUENCE = [
    "clouds",
    "drought",
    "acid_rain",
    "pollen_storm",
    "drought",
    "acid_rain"
  ];
  var ChloroplastSim = class {
    screen = "title";
    water = 78;
    maxWater = 100;
    co2 = 55;
    maxCo2 = 100;
    energy = 45;
    // ATP + NADPH
    maxEnergy = 100;
    glucose = 0;
    totalGlucose = 0;
    o2Produced = 0;
    vitality = 100;
    shieldCharge = 30;
    shieldActiveTimer = 0;
    stomata = "half";
    canopyStage = 1;
    upgrades = { enzyme: 1, stomata: 1, granum: 1 };
    elapsed = 0;
    dayNumber = 1;
    dayProgress = 0.08;
    sunlight = 0.72;
    timePhase = "Morning";
    weather = "clear";
    weatherTimer = 0;
    upcomingWeather = null;
    upcomingIn = 14;
    weatherSeqIndex = 0;
    warnedUpcoming = false;
    glucoseRate = 0;
    photonCooldown = 0;
    waterCooldown = 0;
    endReason = "";
    paused = false;
    glucoseAccum = 0;
    o2Accum = 0;
    shuttleAccum = 0;
    dehydrateTimer = 0;
    starveTimer = 0;
    listeners = /* @__PURE__ */ new Set();
    onEvent(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    emit(ev) {
      for (const l of this.listeners) {
        l(ev);
      }
    }
    start() {
      this.reset(true);
    }
    restart() {
      this.reset(true);
    }
    reset(playImmediately) {
      this.screen = playImmediately ? "playing" : "title";
      this.water = 78;
      this.maxWater = 100;
      this.co2 = 55;
      this.maxCo2 = 100;
      this.energy = 45;
      this.maxEnergy = 100;
      this.glucose = 0;
      this.totalGlucose = 0;
      this.o2Produced = 0;
      this.vitality = 100;
      this.shieldCharge = 35;
      this.shieldActiveTimer = 0;
      this.stomata = "half";
      this.canopyStage = 1;
      this.upgrades = { enzyme: 1, stomata: 1, granum: 1 };
      this.elapsed = 0;
      this.dayNumber = 1;
      this.dayProgress = 0.08;
      this.sunlight = 0.72;
      this.timePhase = "Morning";
      this.weather = "clear";
      this.weatherTimer = 0;
      this.upcomingWeather = "clouds";
      this.upcomingIn = 13;
      this.weatherSeqIndex = 0;
      this.warnedUpcoming = false;
      this.glucoseRate = 0;
      this.photonCooldown = 0;
      this.waterCooldown = 0;
      this.endReason = "";
      this.paused = false;
      this.glucoseAccum = 0;
      this.o2Accum = 0;
      this.shuttleAccum = 0;
      this.dehydrateTimer = 0;
      this.starveTimer = 0;
    }
    get activeGrana() {
      return CANOPY_STAGES[this.canopyStage - 1]?.granaUnlocked ?? 1;
    }
    setStomata(state) {
      if (this.stomata === state) return;
      this.stomata = state;
      this.emit({ type: "stomata_change" });
    }
    cycleStomata() {
      const order = ["closed", "half", "open"];
      const next = order[(order.indexOf(this.stomata) + 1) % order.length];
      this.setStomata(next);
    }
    triggerPhotonBoost() {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.photonCooldown > 0 || this.water < 2) return false;
      this.photonCooldown = PHOTON_BOOST_COOLDOWN;
      const boost = 11 + this.activeGrana * 3 + (this.upgrades.granum - 1) * 3;
      this.water = Math.max(0, this.water - 1.8);
      const overflow = Math.max(0, this.energy + boost - this.maxEnergy);
      this.energy = Math.min(this.maxEnergy, this.energy + boost);
      this.shieldCharge = Math.min(100, this.shieldCharge + overflow * 0.9 + 5);
      this.o2Produced += 3;
      this.emit({ type: "photon_boost", amount: Math.round(boost) });
      this.emit({ type: "o2_bubble", amount: 3 });
      return true;
    }
    triggerRootPump() {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.waterCooldown > 0) return false;
      this.waterCooldown = WATER_PUMP_COOLDOWN;
      const gain = 14 + (this.canopyStage - 1) * 1.5;
      this.water = Math.min(this.maxWater, this.water + gain);
      this.emit({ type: "root_pump", amount: Math.round(gain) });
      return true;
    }
    triggerRadiantShield() {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.shieldCharge < SHIELD_MIN_CHARGE) return false;
      const spend = this.shieldCharge >= 95 ? 70 : SHIELD_MIN_CHARGE;
      this.shieldCharge = Math.max(0, this.shieldCharge - spend);
      this.shieldActiveTimer = SHIELD_IMMUNITY_SECONDS;
      let bonus = 0;
      if (this.weather === "acid_rain" || this.weather === "pollen_storm") {
        this.weather = "clear";
        this.weatherTimer = 0;
        bonus = 10 + this.canopyStage * 2;
        this.glucose += bonus;
        this.totalGlucose += bonus;
        this.vitality = Math.min(100, this.vitality + 8);
      }
      this.emit({ type: "shield_burst", amount: bonus });
      return true;
    }
    buyUpgrade(id) {
      if (this.screen !== "playing" || this.paused) return false;
      const cfg = UPGRADE_CONFIGS[id];
      const current = this.upgrades[id];
      if (current >= cfg.maxLevel) return false;
      const cost = getUpgradeCost(id, current);
      if (this.glucose < cost) return false;
      this.glucose -= cost;
      this.upgrades[id] = current + 1;
      if (id === "granum") {
        this.maxEnergy = 100 + (this.upgrades.granum - 1) * 20;
      }
      this.emit({ type: "upgrade_bought", amount: this.upgrades[id] });
      return true;
    }
    expandCanopy() {
      if (this.screen !== "playing" || this.paused) return false;
      if (this.canopyStage >= MAX_CANOPY_STAGE) return false;
      const stageCfg = CANOPY_STAGES[this.canopyStage - 1];
      if (this.glucose < stageCfg.expandCost) return false;
      this.glucose -= stageCfg.expandCost;
      this.canopyStage += 1;
      this.vitality = Math.min(100, this.vitality + 18);
      this.water = Math.min(this.maxWater, this.water + 15);
      this.emit({ type: "canopy_expand", stage: this.canopyStage });
      if (this.canopyStage >= MAX_CANOPY_STAGE) {
        this.screen = "victory";
        this.endReason = "Full Rainforest Canopy Bloom achieved!";
        this.emit({ type: "victory", stage: this.canopyStage });
      }
      return true;
    }
    setWeather(weather, duration = 14) {
      this.weather = weather;
      this.weatherTimer = weather === "clear" ? 0 : duration;
      this.warnedUpcoming = false;
      this.emit({ type: "weather_start", weather });
    }
    step(rawDt) {
      if (this.screen !== "playing" || this.paused) return;
      const dt = Math.min(Math.max(rawDt, 0), 0.1);
      this.elapsed += dt;
      this.photonCooldown = Math.max(0, this.photonCooldown - dt);
      this.waterCooldown = Math.max(0, this.waterCooldown - dt);
      this.shieldActiveTimer = Math.max(0, this.shieldActiveTimer - dt);
      this.dayProgress += dt / DAY_CYCLE_SECONDS;
      if (this.dayProgress >= 1) {
        this.dayProgress -= 1;
        this.dayNumber += 1;
      }
      const solarCurve = 0.42 + 0.58 * Math.sin(this.dayProgress * Math.PI);
      if (this.dayProgress < 0.25) this.timePhase = "Morning";
      else if (this.dayProgress < 0.58) this.timePhase = "Midday";
      else if (this.dayProgress < 0.82) this.timePhase = "Afternoon";
      else this.timePhase = "Dusk";
      if (this.weather !== "clear") {
        this.weatherTimer -= dt;
        if (this.weatherTimer <= 0) {
          this.weather = "clear";
          this.weatherTimer = 0;
          this.upcomingWeather = WEATHER_SEQUENCE[this.weatherSeqIndex % WEATHER_SEQUENCE.length];
          this.weatherSeqIndex += 1;
          this.upcomingIn = 11 + Math.max(0, 4 - this.canopyStage);
          this.warnedUpcoming = false;
        }
      } else if (this.upcomingWeather) {
        this.upcomingIn -= dt;
        if (this.upcomingIn <= 4 && !this.warnedUpcoming) {
          this.warnedUpcoming = true;
          this.emit({ type: "weather_warn", weather: this.upcomingWeather });
        }
        if (this.upcomingIn <= 0) {
          const nextW = this.upcomingWeather;
          this.upcomingWeather = null;
          this.setWeather(nextW, nextW === "drought" ? 12 : 13);
        }
      }
      const wMeta = WEATHER_META[this.weather];
      const shielded = this.shieldActiveTimer > 0;
      const effectiveCo2Mult = shielded ? 1 : wMeta.co2Mult;
      const effectiveLight = Math.max(0.18, Math.min(1, solarCurve * wMeta.lightMult));
      this.sunlight = effectiveLight;
      const rootUptake = 4.2 + (this.canopyStage - 1) * 0.45;
      const stomaFactor = this.stomata === "closed" ? 0.08 : this.stomata === "half" ? 0.52 : 1;
      const sealReduction = 1 - (this.upgrades.stomata - 1) * 0.14;
      const middayHeatMult = this.timePhase === "Midday" ? 1.25 : 1;
      const transpiration = stomaFactor * 6.4 * wMeta.transpirationMult * middayHeatMult * Math.max(0.38, sealReduction);
      const granumPower = this.activeGrana * (1 + (this.upgrades.granum - 1) * 0.28);
      const hasWater = this.water > 0.5;
      const photolysisWaterUse = hasWater ? effectiveLight * granumPower * 0.85 : 0;
      const energyGenerated = hasWater ? effectiveLight * granumPower * 7.8 : 0;
      this.water = Math.max(
        0,
        Math.min(this.maxWater, this.water + (rootUptake - transpiration - photolysisWaterUse) * dt)
      );
      const prevEnergy = this.energy;
      const newEnergy = prevEnergy + energyGenerated * dt;
      if (newEnergy > this.maxEnergy) {
        const overflow = newEnergy - this.maxEnergy;
        this.shieldCharge = Math.min(100, this.shieldCharge + overflow * 1.35);
        this.energy = this.maxEnergy;
      } else {
        this.energy = newEnergy;
        if (this.energy > this.maxEnergy * 0.72) {
          this.shieldCharge = Math.min(100, this.shieldCharge + effectiveLight * 2.4 * dt);
        }
      }
      if (energyGenerated > 0.5) {
        this.o2Accum += energyGenerated * 0.24 * dt;
        if (this.o2Accum >= 1) {
          const whole = Math.floor(this.o2Accum);
          this.o2Accum -= whole;
          this.o2Produced += whole;
          this.emit({ type: "o2_bubble", amount: whole });
        }
      }
      const co2Inflow = (this.stomata === "closed" ? 0 : this.stomata === "half" ? 6.2 : 12.6) * effectiveCo2Mult;
      this.co2 = Math.min(this.maxCo2, this.co2 + co2Inflow * dt);
      const enzymeMult = 1 + (this.upgrades.enzyme - 1) * 0.34;
      const calvinCapacity = (4.6 + (this.canopyStage - 1) * 1.1) * enzymeMult;
      const canFix = this.energy > 3 && this.co2 > 2;
      let glucoseProducedRate = 0;
      if (canFix) {
        const rateScale = Math.min(1, this.energy / 14, this.co2 / 14);
        const fixRate = calvinCapacity * rateScale;
        const energyUse = fixRate * 1.32;
        const co2Use = fixRate * 1.18;
        this.energy = Math.max(0, this.energy - energyUse * dt);
        this.co2 = Math.max(0, this.co2 - co2Use * dt);
        glucoseProducedRate = fixRate * 0.68;
        this.glucose += glucoseProducedRate * dt;
        this.totalGlucose += glucoseProducedRate * dt;
        this.glucoseAccum += glucoseProducedRate * dt;
        if (this.glucoseAccum >= 2.5) {
          this.glucoseAccum -= 2.5;
          this.emit({ type: "glucose_made", amount: 1 });
        }
        this.shuttleAccum += fixRate * dt;
        if (this.shuttleAccum >= 3.2) {
          this.shuttleAccum -= 3.2;
          this.emit({ type: "shuttle_launch" });
        }
      }
      this.glucoseRate = glucoseProducedRate;
      let vitalityDelta = 0;
      if (this.water <= 1) {
        this.dehydrateTimer += dt;
        vitalityDelta -= 5.5 + Math.min(4, this.dehydrateTimer * 0.5);
      } else {
        this.dehydrateTimer = Math.max(0, this.dehydrateTimer - dt * 2);
      }
      if (!shielded && wMeta.hazardDamage > 0) {
        vitalityDelta -= wMeta.hazardDamage;
      }
      if (glucoseProducedRate < 0.25 && this.glucose < 1) {
        this.starveTimer += dt;
        if (this.starveTimer > 3.5) {
          vitalityDelta -= 3.2;
        }
      } else {
        this.starveTimer = Math.max(0, this.starveTimer - dt * 2);
      }
      if (vitalityDelta >= 0 && glucoseProducedRate > 1.2 && this.water > 22) {
        vitalityDelta += 1.6;
      }
      this.vitality = Math.max(0, Math.min(100, this.vitality + vitalityDelta * dt));
      if (this.vitality <= 0) {
        this.screen = "gameover";
        if (this.water <= 2) {
          this.endReason = "Dehydration \u2014 Close Stomata during Midday Drought to conserve H\u2082O!";
        } else if (this.weather === "acid_rain") {
          this.endReason = "Acid Rain Damage \u2014 Fire Radiant Shield (F) to deflect acid squalls!";
        } else {
          this.endReason = "Metabolic Collapse \u2014 Keep CO\u2082 and ATP/NADPH flowing to the Calvin Cycle!";
        }
        this.emit({ type: "gameover", reason: this.endReason });
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: Math.floor(this.totalGlucose * 10 + this.o2Produced * 2 + (this.canopyStage - 1) * 250),
        lives: Math.ceil(this.vitality / 34),
        water: this.water,
        maxWater: this.maxWater,
        co2: this.co2,
        maxCo2: this.maxCo2,
        energy: this.energy,
        maxEnergy: this.maxEnergy,
        glucose: this.glucose,
        totalGlucose: this.totalGlucose,
        o2Produced: this.o2Produced,
        vitality: this.vitality,
        shieldCharge: this.shieldCharge,
        shieldActiveTimer: this.shieldActiveTimer,
        stomata: this.stomata,
        canopyStage: this.canopyStage,
        maxCanopyStage: MAX_CANOPY_STAGE,
        activeGrana: this.activeGrana,
        upgrades: { ...this.upgrades },
        sunlight: this.sunlight,
        dayNumber: this.dayNumber,
        dayProgress: this.dayProgress,
        timePhase: this.timePhase,
        weather: this.weather,
        weatherTimer: this.weatherTimer,
        upcomingWeather: this.upcomingWeather,
        upcomingIn: this.upcomingIn,
        glucoseRate: this.glucoseRate,
        photonCooldown: this.photonCooldown,
        waterCooldown: this.waterCooldown,
        endReason: this.endReason,
        elapsed: this.elapsed,
        player: {
          stomata: this.stomata,
          canopyStage: this.canopyStage,
          vitality: Math.round(this.vitality)
        }
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new ChloroplastSim();
    const audio = new AudioController();
    void audio.preload();
    const hud = new HudController(sim, audio);
    const scene = new ChloroplastScene();
    scene.bindSimulation(sim, (ev) => hud.handleAudioEvent(ev));
    const container = document.getElementById("game-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#06211c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    let prevButtons = [];
    const pollLoop = () => {
      hud.render(sim.getSnapshot());
      pollGamepad();
      requestAnimationFrame(pollLoop);
    };
    function pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !prevButtons[idx];
      if (sim.screen === "title" && (justPressed(0) || justPressed(9))) {
        audio.unlockAndStartBgm();
        sim.start();
      } else if (sim.screen === "playing") {
        if (justPressed(0)) sim.triggerPhotonBoost();
        if (justPressed(1)) sim.triggerRootPump();
        if (justPressed(2)) sim.cycleStomata();
        if (justPressed(3)) sim.triggerRadiantShield();
        if (justPressed(5)) sim.expandCanopy();
      }
      prevButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    const handle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        hud.render(sim.getSnapshot());
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      start() {
        sim.start();
        hud.render(sim.getSnapshot());
      },
      restart() {
        sim.restart();
        hud.render(sim.getSnapshot());
      },
      setStomata(state) {
        sim.setStomata(state);
        hud.render(sim.getSnapshot());
      },
      triggerPhotonBoost() {
        const ok = sim.triggerPhotonBoost();
        hud.render(sim.getSnapshot());
        return ok;
      },
      triggerRootPump() {
        const ok = sim.triggerRootPump();
        hud.render(sim.getSnapshot());
        return ok;
      },
      triggerRadiantShield() {
        const ok = sim.triggerRadiantShield();
        hud.render(sim.getSnapshot());
        return ok;
      },
      buyUpgrade(id) {
        const ok = sim.buyUpgrade(id);
        hud.render(sim.getSnapshot());
        return ok;
      },
      expandCanopy() {
        const ok = sim.expandCanopy();
        hud.render(sim.getSnapshot());
        return ok;
      },
      setWeather(weather, duration = 12) {
        sim.setWeather(weather, duration);
        hud.render(sim.getSnapshot());
      }
    };
    window.game = handle;
    hud.render(sim.getSnapshot());
    requestAnimationFrame(pollLoop);
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVc3ZE5FSy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2hsb3JvcGxhc3RTY2VuZS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQgeyBDaGxvcm9wbGFzdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2hsb3JvcGxhc3RTY2VuZSc7XG5pbXBvcnQgeyBDaGxvcm9wbGFzdFNpbSB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBHYW1lSGFuZGxlLCBTdG9tYXRhU3RhdGUsIFVwZ3JhZGVJZCwgV2VhdGhlclR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBPRkwgZm9udHMgYXJlIHJlYWR5IGJlZm9yZSBjYW52YXMgdGV4dCBkcmF3c1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgZm9udCBsb2FkaW5nIGZhbGxiYWNrXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IENobG9yb3BsYXN0U2ltKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvQ29udHJvbGxlcigpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIGF1ZGlvKTtcbiAgY29uc3Qgc2NlbmUgPSBuZXcgQ2hsb3JvcGxhc3RTY2VuZSgpO1xuICBzY2VuZS5iaW5kU2ltdWxhdGlvbihzaW0sIChldikgPT4gaHVkLmhhbmRsZUF1ZGlvRXZlbnQoZXYpKTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSE7XG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYyMTFjJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gUG9sbCBIVUQgJiBvcHRpb25hbCBoYXJkd2FyZSBnYW1lcGFkIGF0IGRpc3BsYXkgY2FkZW5jZVxuICBsZXQgcHJldkJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBjb25zdCBwb2xsTG9vcCA9ICgpID0+IHtcbiAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICBwb2xsR2FtZXBhZCgpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShwb2xsTG9vcCk7XG4gIH07XG5cbiAgZnVuY3Rpb24gcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IEJvb2xlYW4ocGFkLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCk7XG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWQoaWR4KSAmJiAhcHJldkJ1dHRvbnNbaWR4XTtcblxuICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCg5KSkpIHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzaW0uc3RhcnQoKTtcbiAgICB9IGVsc2UgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApKSBzaW0udHJpZ2dlclBob3RvbkJvb3N0KCk7IC8vIEFcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgxKSkgc2ltLnRyaWdnZXJSb290UHVtcCgpOyAvLyBCXG4gICAgICBpZiAoanVzdFByZXNzZWQoMikpIHNpbS5jeWNsZVN0b21hdGEoKTsgLy8gWFxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDMpKSBzaW0udHJpZ2dlclJhZGlhbnRTaGllbGQoKTsgLy8gWVxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDUpKSBzaW0uZXhwYW5kQ2Fub3B5KCk7IC8vIFJCXG4gICAgfVxuICAgIHByZXZCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGIucHJlc3NlZCkpO1xuICB9XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnQoKSB7XG4gICAgICBzaW0uc3RhcnQoKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNpbS5yZXN0YXJ0KCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIHNldFN0b21hdGEoc3RhdGU6IFN0b21hdGFTdGF0ZSkge1xuICAgICAgc2ltLnNldFN0b21hdGEoc3RhdGUpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICB0cmlnZ2VyUGhvdG9uQm9vc3QoKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS50cmlnZ2VyUGhvdG9uQm9vc3QoKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgdHJpZ2dlclJvb3RQdW1wKCkge1xuICAgICAgY29uc3Qgb2sgPSBzaW0udHJpZ2dlclJvb3RQdW1wKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIHRyaWdnZXJSYWRpYW50U2hpZWxkKCkge1xuICAgICAgY29uc3Qgb2sgPSBzaW0udHJpZ2dlclJhZGlhbnRTaGllbGQoKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgYnV5VXBncmFkZShpZDogVXBncmFkZUlkKSB7XG4gICAgICBjb25zdCBvayA9IHNpbS5idXlVcGdyYWRlKGlkKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuIG9rO1xuICAgIH0sXG4gICAgZXhwYW5kQ2Fub3B5KCkge1xuICAgICAgY29uc3Qgb2sgPSBzaW0uZXhwYW5kQ2Fub3B5KCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybiBvaztcbiAgICB9LFxuICAgIHNldFdlYXRoZXIod2VhdGhlcjogV2VhdGhlclR5cGUsIGR1cmF0aW9uID0gMTIpIHtcbiAgICAgIHNpbS5zZXRXZWF0aGVyKHdlYXRoZXIsIGR1cmF0aW9uKTtcbiAgICAgIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gIGh1ZC5yZW5kZXIoc2ltLmdldFNuYXBzaG90KCkpO1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbExvb3ApO1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGhvdG9uJ1xuICB8ICdidWJibGUnXG4gIHwgJ3ZhbHZlJ1xuICB8ICdnbHVjb3NlJ1xuICB8ICdzaGllbGQnXG4gIHwgJ3VwZ3JhZGUnXG4gIHwgJ2hhemFyZCc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM2LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjU1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjaGxvcm9wbGFzdF9jYW5vcHlfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2NobG9yb3BsYXN0Lm1wMycsXG4gICAgICBwaG90b246ICdhc3NldHMvYXVkaW8vc2Z4X3Bob3Rvbi53YXYnLFxuICAgICAgYnViYmxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9idWJibGUud2F2JyxcbiAgICAgIHZhbHZlOiAnYXNzZXRzL2F1ZGlvL3NmeF92YWx2ZS53YXYnLFxuICAgICAgZ2x1Y29zZTogJ2Fzc2V0cy9hdWRpby9zZnhfZ2x1Y29zZS53YXYnLFxuICAgICAgc2hpZWxkOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaGllbGQud2F2JyxcbiAgICAgIHVwZ3JhZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3VwZ3JhZGUud2F2JyxcbiAgICAgIGhhemFyZDogJ2Fzc2V0cy9hdWRpby9zZnhfaGF6YXJkLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXI7IG1pbkdhcE1zPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHtcbiAgICAgIHZvbHVtZTogb3B0cz8udm9sdW1lID8/IDAuNixcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDgsXG4gICAgICBtaW5HYXBNczogb3B0cz8ubWluR2FwTXMgPz8gOTAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBVcGdyYWRlSWQsIFdlYXRoZXJUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2Fub3B5U3RhZ2VDb25maWcge1xuICBzdGFnZTogbnVtYmVyO1xuICBuYW1lOiBzdHJpbmc7XG4gIGV4cGFuZENvc3Q6IG51bWJlcjsgLy8gR2x1Y29zZSBuZWVkZWQgdG8gYWR2YW5jZSBGUk9NIHRoaXMgc3RhZ2UgdG8gbmV4dFxuICBncmFuYVVubG9ja2VkOiBudW1iZXI7XG4gIHRyZWVTY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgQ0FOT1BZX1NUQUdFUzogQ2Fub3B5U3RhZ2VDb25maWdbXSA9IFtcbiAgeyBzdGFnZTogMSwgbmFtZTogJ1NhcGxpbmcnLCBleHBhbmRDb3N0OiAzNSwgZ3JhbmFVbmxvY2tlZDogMSwgdHJlZVNjYWxlOiAwLjU2IH0sXG4gIHsgc3RhZ2U6IDIsIG5hbWU6ICdVbmRlcnN0b3J5JywgZXhwYW5kQ29zdDogNjUsIGdyYW5hVW5sb2NrZWQ6IDIsIHRyZWVTY2FsZTogMC43MCB9LFxuICB7IHN0YWdlOiAzLCBuYW1lOiAnTWlkLUNhbm9weScsIGV4cGFuZENvc3Q6IDEwNSwgZ3JhbmFVbmxvY2tlZDogMiwgdHJlZVNjYWxlOiAwLjgyIH0sXG4gIHsgc3RhZ2U6IDQsIG5hbWU6ICdFbWVyZ2VudCBDcm93bicsIGV4cGFuZENvc3Q6IDE1NSwgZ3JhbmFVbmxvY2tlZDogMywgdHJlZVNjYWxlOiAwLjk0IH0sXG4gIHsgc3RhZ2U6IDUsIG5hbWU6ICdSYWluZm9yZXN0IEJsb29tJywgZXhwYW5kQ29zdDogMCwgZ3JhbmFVbmxvY2tlZDogMywgdHJlZVNjYWxlOiAxLjA4IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTUFYX0NBTk9QWV9TVEFHRSA9IDU7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZUNvbmZpZyB7XG4gIGlkOiBVcGdyYWRlSWQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGJhc2VDb3N0OiBudW1iZXI7XG4gIGNvc3RTdGVwOiBudW1iZXI7XG4gIG1heExldmVsOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFX0NPTkZJR1M6IFJlY29yZDxVcGdyYWRlSWQsIFVwZ3JhZGVDb25maWc+ID0ge1xuICBlbnp5bWU6IHtcbiAgICBpZDogJ2VuenltZScsXG4gICAgbGFiZWw6ICdFbnp5bWUgQ2F0YWx5c3QnLFxuICAgIGJhc2VDb3N0OiAyMCxcbiAgICBjb3N0U3RlcDogMTgsXG4gICAgbWF4TGV2ZWw6IDUsXG4gIH0sXG4gIHN0b21hdGE6IHtcbiAgICBpZDogJ3N0b21hdGEnLFxuICAgIGxhYmVsOiAnU3RvbWF0YSBTZWFsJyxcbiAgICBiYXNlQ29zdDogMjIsXG4gICAgY29zdFN0ZXA6IDIwLFxuICAgIG1heExldmVsOiA1LFxuICB9LFxuICBncmFudW06IHtcbiAgICBpZDogJ2dyYW51bScsXG4gICAgbGFiZWw6ICdHcmFudW0gU3RhY2snLFxuICAgIGJhc2VDb3N0OiAyNCxcbiAgICBjb3N0U3RlcDogMjIsXG4gICAgbWF4TGV2ZWw6IDUsXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VXBncmFkZUNvc3QoaWQ6IFVwZ3JhZGVJZCwgY3VycmVudExldmVsOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBjZmcgPSBVUEdSQURFX0NPTkZJR1NbaWRdO1xuICByZXR1cm4gY2ZnLmJhc2VDb3N0ICsgKGN1cnJlbnRMZXZlbCAtIDEpICogY2ZnLmNvc3RTdGVwO1xufVxuXG5leHBvcnQgY29uc3QgV0VBVEhFUl9NRVRBOiBSZWNvcmQ8XG4gIFdlYXRoZXJUeXBlLFxuICB7XG4gICAgbGFiZWw6IHN0cmluZztcbiAgICBpY29uOiBzdHJpbmc7XG4gICAgbGlnaHRNdWx0OiBudW1iZXI7XG4gICAgdHJhbnNwaXJhdGlvbk11bHQ6IG51bWJlcjtcbiAgICBjbzJNdWx0OiBudW1iZXI7XG4gICAgaGF6YXJkRGFtYWdlOiBudW1iZXI7XG4gICAgd2FybmluZ1RleHQ6IHN0cmluZztcbiAgfVxuPiA9IHtcbiAgY2xlYXI6IHtcbiAgICBsYWJlbDogJ1N1bmxpdCBDYW5vcHknLFxuICAgIGljb246ICdcdTI2MDAnLFxuICAgIGxpZ2h0TXVsdDogMS4wLFxuICAgIHRyYW5zcGlyYXRpb25NdWx0OiAxLjAsXG4gICAgY28yTXVsdDogMS4wLFxuICAgIGhhemFyZERhbWFnZTogMCxcbiAgICB3YXJuaW5nVGV4dDogJycsXG4gIH0sXG4gIGNsb3Vkczoge1xuICAgIGxhYmVsOiAnQ2xvdWQgQ292ZXInLFxuICAgIGljb246ICdcdTI2MDEnLFxuICAgIGxpZ2h0TXVsdDogMC40MixcbiAgICB0cmFuc3BpcmF0aW9uTXVsdDogMC41NSxcbiAgICBjbzJNdWx0OiAxLjAsXG4gICAgaGF6YXJkRGFtYWdlOiAwLFxuICAgIHdhcm5pbmdUZXh0OiAnXHUyNjAxIENsb3VkIENvdmVyIFx1MjAxNCBTdW5saWdodCByZWR1Y2VkISBUYXAgR3JhbmEgdG8gYm9vc3QgcGhvdG9ucy4nLFxuICB9LFxuICBkcm91Z2h0OiB7XG4gICAgbGFiZWw6ICdNaWRkYXkgRHJvdWdodCcsXG4gICAgaWNvbjogJ1x1RDgzRFx1REQyNScsXG4gICAgbGlnaHRNdWx0OiAxLjI1LFxuICAgIHRyYW5zcGlyYXRpb25NdWx0OiAyLjg1LFxuICAgIGNvMk11bHQ6IDEuMCxcbiAgICBoYXphcmREYW1hZ2U6IDAsXG4gICAgd2FybmluZ1RleHQ6ICdcdUQ4M0RcdUREMjUgTWlkZGF5IERyb3VnaHQgXHUyMDE0IENsb3NlIFN0b21hdGEgdG8gcHJldmVudCByYXBpZCBIXHUyMDgyTyBsb3NzIScsXG4gIH0sXG4gIGFjaWRfcmFpbjoge1xuICAgIGxhYmVsOiAnQWNpZCBSYWluIFNxdWFsbCcsXG4gICAgaWNvbjogJ1x1RDgzRVx1RERFQScsXG4gICAgbGlnaHRNdWx0OiAwLjY1LFxuICAgIHRyYW5zcGlyYXRpb25NdWx0OiAwLjQsXG4gICAgY28yTXVsdDogMC44NSxcbiAgICBoYXphcmREYW1hZ2U6IDMuNCxcbiAgICB3YXJuaW5nVGV4dDogJ1x1RDgzRVx1RERFQSBBY2lkIFJhaW4gU3F1YWxsIFx1MjAxNCBGaXJlIFJhZGlhbnQgU2hpZWxkIChGKSB0byBwcm90ZWN0IGxlYXZlcyEnLFxuICB9LFxuICBwb2xsZW5fc3Rvcm06IHtcbiAgICBsYWJlbDogJ1BvbGxlbiBEdXN0IFN0b3JtJyxcbiAgICBpY29uOiAnXHVEODNDXHVERjJBJyxcbiAgICBsaWdodE11bHQ6IDAuNzIsXG4gICAgdHJhbnNwaXJhdGlvbk11bHQ6IDEuMjUsXG4gICAgY28yTXVsdDogMC4yMixcbiAgICBoYXphcmREYW1hZ2U6IDEuNixcbiAgICB3YXJuaW5nVGV4dDogJ1x1RDgzQ1x1REYyQSBQb2xsZW4gU3Rvcm0gXHUyMDE0IFN0b21hdGEgY2xvZ2dlZCEgRmlyZSBSYWRpYW50IFNoaWVsZCAoRikgdG8gY2xlYXIhJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBEQVlfQ1lDTEVfU0VDT05EUyA9IDQ4O1xuZXhwb3J0IGNvbnN0IFBIT1RPTl9CT09TVF9DT09MRE9XTiA9IDEuNDtcbmV4cG9ydCBjb25zdCBXQVRFUl9QVU1QX0NPT0xET1dOID0gMi4wO1xuZXhwb3J0IGNvbnN0IFNISUVMRF9NSU5fQ0hBUkdFID0gNTA7XG5leHBvcnQgY29uc3QgU0hJRUxEX0lNTVVOSVRZX1NFQ09ORFMgPSA3LjA7XG4iLCAiaW1wb3J0IHsgQXVkaW9Db250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBDQU5PUFlfU1RBR0VTLFxuICBNQVhfQ0FOT1BZX1NUQUdFLFxuICBTSElFTERfTUlOX0NIQVJHRSxcbiAgVVBHUkFERV9DT05GSUdTLFxuICBXRUFUSEVSX01FVEEsXG4gIGdldFVwZ3JhZGVDb3N0LFxufSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBDaGxvcm9wbGFzdFNpbSB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBGYWN0b3J5U25hcHNob3QsIFNpbUV2ZW50IH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGJ5SWQ8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgSFVEIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBlbCBhcyBUO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2ltOiBDaGxvcm9wbGFzdFNpbTtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9Db250cm9sbGVyO1xuXG4gIHByaXZhdGUgaHVkUm9vdCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtcm9vdCcpO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd0aXRsZS1vdmVybGF5Jyk7XG4gIHByaXZhdGUgaGVscE92ZXJsYXkgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaGVscC1vdmVybGF5Jyk7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdlbmQtb3ZlcmxheScpO1xuXG4gIHByaXZhdGUgcGlsbEgybyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdwaWxsLWgybycpO1xuICBwcml2YXRlIHBpbGxDbzIgPSBieUlkPEhUTUxEaXZFbGVtZW50PigncGlsbC1jbzInKTtcbiAgcHJpdmF0ZSBwaWxsSHAgPSBieUlkPEhUTUxEaXZFbGVtZW50PigncGlsbC1ocCcpO1xuXG4gIHByaXZhdGUgdmFsSDJvID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtaDJvJyk7XG4gIHByaXZhdGUgYmFySDJvID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2Jhci1oMm8nKTtcbiAgcHJpdmF0ZSB2YWxDbzIgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1jbzInKTtcbiAgcHJpdmF0ZSBiYXJDbzIgPSBieUlkPEhUTUxEaXZFbGVtZW50PignYmFyLWNvMicpO1xuICBwcml2YXRlIHZhbEF0cCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PigndmFsLWF0cCcpO1xuICBwcml2YXRlIGJhckF0cCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdiYXItYXRwJyk7XG4gIHByaXZhdGUgdmFsR2x1ID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtZ2x1Jyk7XG4gIHByaXZhdGUgdmFsR2x1UmF0ZSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PigndmFsLWdsdS1yYXRlJyk7XG4gIHByaXZhdGUgdmFsTzIgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1vMicpO1xuICBwcml2YXRlIHZhbEhwID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtaHAnKTtcbiAgcHJpdmF0ZSBiYXJIcCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdiYXItaHAnKTtcblxuICBwcml2YXRlIHZhbFdlYXRoZXIgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC13ZWF0aGVyJyk7XG4gIHByaXZhdGUgdmFsQ2Fub3B5ID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCd2YWwtY2Fub3B5Jyk7XG4gIHByaXZhdGUgaGF6YXJkQmFubmVyID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2hhemFyZC1iYW5uZXInKTtcblxuICBwcml2YXRlIGJ0bk11dGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgcHJpdmF0ZSBidG5IZWxwID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1oZWxwJyk7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0Jyk7XG4gIHByaXZhdGUgYnRuSGVscENsb3NlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1oZWxwLWNsb3NlJyk7XG4gIHByaXZhdGUgYnRuUmVzdGFydCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVzdGFydCcpO1xuXG4gIHByaXZhdGUgYnRuU3RvbWFDbG9zZWQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0b21hLWNsb3NlZCcpO1xuICBwcml2YXRlIGJ0blN0b21hSGFsZiA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RvbWEtaGFsZicpO1xuICBwcml2YXRlIGJ0blN0b21hT3BlbiA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3RvbWEtb3BlbicpO1xuXG4gIHByaXZhdGUgYnRuUGhvdG9uID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1waG90b24nKTtcbiAgcHJpdmF0ZSBzdWJQaG90b24gPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi1waG90b24nKTtcbiAgcHJpdmF0ZSBidG5XYXRlciA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4td2F0ZXInKTtcbiAgcHJpdmF0ZSBzdWJXYXRlciA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50Pignc3ViLXdhdGVyJyk7XG4gIHByaXZhdGUgYnRuU2hpZWxkID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zaGllbGQnKTtcbiAgcHJpdmF0ZSBzdWJTaGllbGQgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3N1Yi1zaGllbGQnKTtcblxuICBwcml2YXRlIGJ0bkV4cGFuZCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZXhwYW5kJyk7XG4gIHByaXZhdGUgc3ViRXhwYW5kID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdWItZXhwYW5kJyk7XG4gIHByaXZhdGUgYnRuVXBnRW56eW1lID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi11cGctZW56eW1lJyk7XG4gIHByaXZhdGUgc3ViVXBnRW56eW1lID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdWItdXBnLWVuenltZScpO1xuICBwcml2YXRlIGJ0blVwZ1N0b21hdGEgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXVwZy1zdG9tYXRhJyk7XG4gIHByaXZhdGUgc3ViVXBnU3RvbWF0YSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50Pignc3ViLXVwZy1zdG9tYXRhJyk7XG4gIHByaXZhdGUgYnRuVXBnR3JhbnVtID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi11cGctZ3JhbnVtJyk7XG4gIHByaXZhdGUgc3ViVXBnR3JhbnVtID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdWItdXBnLWdyYW51bScpO1xuXG4gIHByaXZhdGUgZW5kRXllYnJvdyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdlbmQtZXllYnJvdycpO1xuICBwcml2YXRlIGVuZFRpdGxlID0gYnlJZDxIVE1MSGVhZGluZ0VsZW1lbnQ+KCdlbmQtdGl0bGUnKTtcbiAgcHJpdmF0ZSBlbmREZXNjID0gYnlJZDxIVE1MUGFyYWdyYXBoRWxlbWVudD4oJ2VuZC1kZXNjJyk7XG4gIHByaXZhdGUgc3RhdEdsdWNvc2UgPSBieUlkPEhUTUxEaXZFbGVtZW50Pignc3RhdC1nbHVjb3NlJyk7XG4gIHByaXZhdGUgc3RhdE8yID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3N0YXQtbzInKTtcbiAgcHJpdmF0ZSBzdGF0U3RhZ2UgPSBieUlkPEhUTUxEaXZFbGVtZW50Pignc3RhdC1zdGFnZScpO1xuXG4gIHByaXZhdGUgbGFzdFNjcmVlbjogc3RyaW5nID0gJ3RpdGxlJztcblxuICBjb25zdHJ1Y3RvcihzaW06IENobG9yb3BsYXN0U2ltLCBhdWRpbzogQXVkaW9Db250cm9sbGVyKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuICAgIHRoaXMuc3luY011dGVJY29uKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRHYW1lID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1cGdyYWRlJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0KCk7XG4gICAgICB0aGlzLnJlbmRlcih0aGlzLnNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9O1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0R2FtZSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkgc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VwZ3JhZGUnLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgdGhpcy5zaW0ucmVzdGFydCgpO1xuICAgICAgdGhpcy5yZW5kZXIodGhpcy5zaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVJY29uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhlbHAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSB0cnVlO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGVscENsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICB0aGlzLmhlbHBPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RvbWF0YSBWYWx2ZVxuICAgIHRoaXMuYnRuU3RvbWFDbG9zZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS5zZXRTdG9tYXRhKCdjbG9zZWQnKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blN0b21hSGFsZi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnNldFN0b21hdGEoJ2hhbGYnKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blN0b21hT3Blbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnNldFN0b21hdGEoJ29wZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIEFjdGlvbnNcbiAgICB0aGlzLmJ0blBob3Rvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJQaG90b25Cb29zdCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuV2F0ZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS50cmlnZ2VyUm9vdFB1bXAoKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blNoaWVsZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJSYWRpYW50U2hpZWxkKCk7XG4gICAgfSk7XG5cbiAgICAvLyBDYW5vcHkgRXhwYW5zaW9uICYgVXBncmFkZXNcbiAgICB0aGlzLmJ0bkV4cGFuZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLmV4cGFuZENhbm9weSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuVXBnRW56eW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uYnV5VXBncmFkZSgnZW56eW1lJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5VcGdTdG9tYXRhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uYnV5VXBncmFkZSgnc3RvbWF0YScpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuVXBnR3JhbnVtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zaW0uYnV5VXBncmFkZSgnZ3JhbnVtJyk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5yZXBlYXQpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBzd2l0Y2ggKGUuY29kZSkge1xuICAgICAgICBjYXNlICdEaWdpdDEnOlxuICAgICAgICAgIHRoaXMuc2ltLnNldFN0b21hdGEoJ2Nsb3NlZCcpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdEaWdpdDInOlxuICAgICAgICAgIHRoaXMuc2ltLnNldFN0b21hdGEoJ2hhbGYnKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnRGlnaXQzJzpcbiAgICAgICAgICB0aGlzLnNpbS5zZXRTdG9tYXRhKCdvcGVuJyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ0tleVMnOlxuICAgICAgICAgIHRoaXMuc2ltLmN5Y2xlU3RvbWF0YSgpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdTcGFjZSc6XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2ltLnRyaWdnZXJQaG90b25Cb29zdCgpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdLZXlSJzpcbiAgICAgICAgICB0aGlzLnNpbS50cmlnZ2VyUm9vdFB1bXAoKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5Ric6XG4gICAgICAgIGNhc2UgJ1NoaWZ0TGVmdCc6XG4gICAgICAgIGNhc2UgJ1NoaWZ0UmlnaHQnOlxuICAgICAgICAgIHRoaXMuc2ltLnRyaWdnZXJSYWRpYW50U2hpZWxkKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ0tleUUnOlxuICAgICAgICAgIHRoaXMuc2ltLmV4cGFuZENhbm9weSgpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdLZXlNJzpcbiAgICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLnN5bmNNdXRlSWNvbigpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZUF1ZGlvRXZlbnQoZXY6IFNpbUV2ZW50KTogdm9pZCB7XG4gICAgc3dpdGNoIChldi50eXBlKSB7XG4gICAgICBjYXNlICdwaG90b25fYm9vc3QnOlxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3Bob3RvbicsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAncm9vdF9wdW1wJzpcbiAgICAgIGNhc2UgJ28yX2J1YmJsZSc6XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnYnViYmxlJywgeyB2b2x1bWU6IGV2LnR5cGUgPT09ICdyb290X3B1bXAnID8gMC41NSA6IDAuMjUsIG1pbkdhcE1zOiAyNjAgfSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc3RvbWF0YV9jaGFuZ2UnOlxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3ZhbHZlJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnZ2x1Y29zZV9tYWRlJzpcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdnbHVjb3NlJywgeyB2b2x1bWU6IDAuMzUsIG1pbkdhcE1zOiA0MjAgfSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnc2hpZWxkX2J1cnN0JzpcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzaGllbGQnLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd1cGdyYWRlX2JvdWdodCc6XG4gICAgICBjYXNlICdjYW5vcHlfZXhwYW5kJzpcbiAgICAgIGNhc2UgJ3ZpY3RvcnknOlxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VwZ3JhZGUnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd3ZWF0aGVyX3dhcm4nOlxuICAgICAgY2FzZSAnd2VhdGhlcl9zdGFydCc6XG4gICAgICAgIGlmIChldi53ZWF0aGVyICYmIGV2LndlYXRoZXIgIT09ICdjbGVhcicpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2hhemFyZCcsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlSWNvbigpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNuYXA6IEZhY3RvcnlTbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIFNjcmVlbiB0cmFuc2l0aW9uc1xuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gdGhpcy5sYXN0U2NyZWVuKSB7XG4gICAgICB0aGlzLmxhc3RTY3JlZW4gPSBzbmFwLnNjcmVlbjtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgICBjb25zdCBpc0VuZCA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeScgfHwgc25hcC5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmVuZE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzRW5kKTtcblxuICAgICAgaWYgKGlzRW5kKSB7XG4gICAgICAgIGNvbnN0IHdvbiA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgICAgIHRoaXMuZW5kRXllYnJvdy50ZXh0Q29udGVudCA9IHdvbiA/ICdQaG90b3N5bnRoZXNpcyBNYXN0ZXJ5JyA6ICdDaGxvcm9wbGFzdCBBbGVydCc7XG4gICAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSB3b24gPyAnQ2Fub3B5IEZ1bGwgQmxvb20hJyA6ICdDYW5vcHkgV2lsdGVkJztcbiAgICAgICAgdGhpcy5lbmREZXNjLnRleHRDb250ZW50ID0gc25hcC5lbmRSZWFzb247XG4gICAgICAgIHRoaXMuc3RhdEdsdWNvc2UudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihzbmFwLnRvdGFsR2x1Y29zZSkpO1xuICAgICAgICB0aGlzLnN0YXRPMi50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLmZsb29yKHNuYXAubzJQcm9kdWNlZCkpO1xuICAgICAgICB0aGlzLnN0YXRTdGFnZS50ZXh0Q29udGVudCA9IGAke3NuYXAuY2Fub3B5U3RhZ2V9LyR7c25hcC5tYXhDYW5vcHlTdGFnZX1gO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBSZXNvdXJjZSBtZXRlcnNcbiAgICBjb25zdCBoMm9QY3QgPSBNYXRoLnJvdW5kKChzbmFwLndhdGVyIC8gc25hcC5tYXhXYXRlcikgKiAxMDApO1xuICAgIGNvbnN0IGNvMlBjdCA9IE1hdGgucm91bmQoKHNuYXAuY28yIC8gc25hcC5tYXhDbzIpICogMTAwKTtcbiAgICBjb25zdCBhdHBQY3QgPSBNYXRoLnJvdW5kKChzbmFwLmVuZXJneSAvIHNuYXAubWF4RW5lcmd5KSAqIDEwMCk7XG4gICAgY29uc3QgaHBQY3QgPSBNYXRoLnJvdW5kKHNuYXAudml0YWxpdHkpO1xuXG4gICAgdGhpcy52YWxIMm8udGV4dENvbnRlbnQgPSBgJHtoMm9QY3R9JWA7XG4gICAgdGhpcy5iYXJIMm8uc3R5bGUud2lkdGggPSBgJHtoMm9QY3R9JWA7XG4gICAgdGhpcy5waWxsSDJvLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBoMm9QY3QgPCAyMCk7XG5cbiAgICB0aGlzLnZhbENvMi50ZXh0Q29udGVudCA9IGAke2NvMlBjdH0lYDtcbiAgICB0aGlzLmJhckNvMi5zdHlsZS53aWR0aCA9IGAke2NvMlBjdH0lYDtcbiAgICB0aGlzLnBpbGxDbzIuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsIGNvMlBjdCA8IDE1KTtcblxuICAgIHRoaXMudmFsQXRwLnRleHRDb250ZW50ID0gYCR7YXRwUGN0fSVgO1xuICAgIHRoaXMuYmFyQXRwLnN0eWxlLndpZHRoID0gYCR7YXRwUGN0fSVgO1xuXG4gICAgdGhpcy52YWxHbHUudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihzbmFwLmdsdWNvc2UpKTtcbiAgICB0aGlzLnZhbEdsdVJhdGUudGV4dENvbnRlbnQgPSBgKyR7c25hcC5nbHVjb3NlUmF0ZS50b0ZpeGVkKDEpfS9zYDtcbiAgICB0aGlzLnZhbE8yLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGguZmxvb3Ioc25hcC5vMlByb2R1Y2VkKSk7XG5cbiAgICB0aGlzLnZhbEhwLnRleHRDb250ZW50ID0gYCR7aHBQY3R9JWA7XG4gICAgdGhpcy5iYXJIcC5zdHlsZS53aWR0aCA9IGAke2hwUGN0fSVgO1xuICAgIHRoaXMucGlsbEhwLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBocFBjdCA8IDM1KTtcblxuICAgIC8vIFdlYXRoZXIgJiBDYW5vcHkgU3RhdHVzXG4gICAgY29uc3Qgd01ldGEgPSBXRUFUSEVSX01FVEFbc25hcC53ZWF0aGVyXTtcbiAgICB0aGlzLnZhbFdlYXRoZXIudGV4dENvbnRlbnQgPSBgJHt3TWV0YS5pY29ufSAke3dNZXRhLmxhYmVsfSBcdTAwQjcgJHtzbmFwLnRpbWVQaGFzZX1gO1xuICAgIGNvbnN0IHN0YWdlQ2ZnID0gQ0FOT1BZX1NUQUdFU1tzbmFwLmNhbm9weVN0YWdlIC0gMV07XG4gICAgdGhpcy52YWxDYW5vcHkudGV4dENvbnRlbnQgPSBgU3RhZ2UgJHtzbmFwLmNhbm9weVN0YWdlfS8ke3NuYXAubWF4Q2Fub3B5U3RhZ2V9IFx1MDBCNyAke3N0YWdlQ2ZnLm5hbWV9ICgke3NuYXAuYWN0aXZlR3JhbmF9IEdyYW5hKWA7XG5cbiAgICAvLyBBbGVydCBCYW5uZXJcbiAgICBpZiAoc25hcC53ZWF0aGVyICE9PSAnY2xlYXInKSB7XG4gICAgICB0aGlzLmhhemFyZEJhbm5lci50ZXh0Q29udGVudCA9IHdNZXRhLndhcm5pbmdUZXh0O1xuICAgICAgdGhpcy5oYXphcmRCYW5uZXIuY2xhc3NOYW1lID0gJ2hhemFyZC1iYW5uZXIgYWN0aXZlJztcbiAgICB9IGVsc2UgaWYgKHNuYXAudXBjb21pbmdXZWF0aGVyICYmIHNuYXAudXBjb21pbmdJbiA8PSA0LjApIHtcbiAgICAgIGNvbnN0IG5leHRNZXRhID0gV0VBVEhFUl9NRVRBW3NuYXAudXBjb21pbmdXZWF0aGVyXTtcbiAgICAgIHRoaXMuaGF6YXJkQmFubmVyLnRleHRDb250ZW50ID0gYCR7bmV4dE1ldGEuaWNvbn0gSW5jb21pbmcgJHtuZXh0TWV0YS5sYWJlbH0gaW4gJHtNYXRoLmNlaWwoc25hcC51cGNvbWluZ0luKX1zIWA7XG4gICAgICB0aGlzLmhhemFyZEJhbm5lci5jbGFzc05hbWUgPSAnaGF6YXJkLWJhbm5lciBhY3RpdmUgaW5mbyc7XG4gICAgfSBlbHNlIGlmIChzbmFwLnNoaWVsZEFjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5oYXphcmRCYW5uZXIudGV4dENvbnRlbnQgPSBgXHUyNkExIFJhZGlhbnQgU2hpZWxkIEFjdGl2ZSAoJHtNYXRoLmNlaWwoc25hcC5zaGllbGRBY3RpdmVUaW1lcil9cylgO1xuICAgICAgdGhpcy5oYXphcmRCYW5uZXIuY2xhc3NOYW1lID0gJ2hhemFyZC1iYW5uZXIgYWN0aXZlIGluZm8nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhemFyZEJhbm5lci5jbGFzc05hbWUgPSAnaGF6YXJkLWJhbm5lcic7XG4gICAgfVxuXG4gICAgLy8gU3RvbWF0YSBWYWx2ZSBCdXR0b25zXG4gICAgdGhpcy5idG5TdG9tYUNsb3NlZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnN0b21hdGEgPT09ICdjbG9zZWQnKTtcbiAgICB0aGlzLmJ0blN0b21hSGFsZi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnN0b21hdGEgPT09ICdoYWxmJyk7XG4gICAgdGhpcy5idG5TdG9tYU9wZW4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5zdG9tYXRhID09PSAnb3BlbicpO1xuXG4gICAgLy8gQWN0aW9uIEJ1dHRvbnNcbiAgICB0aGlzLmJ0blBob3Rvbi5kaXNhYmxlZCA9IHNuYXAucGhvdG9uQ29vbGRvd24gPiAwIHx8IHNuYXAud2F0ZXIgPCAyO1xuICAgIHRoaXMuc3ViUGhvdG9uLnRleHRDb250ZW50ID1cbiAgICAgIHNuYXAucGhvdG9uQ29vbGRvd24gPiAwID8gYCR7c25hcC5waG90b25Db29sZG93bi50b0ZpeGVkKDEpfXNgIDogJ0Jvb3N0JztcblxuICAgIHRoaXMuYnRuV2F0ZXIuZGlzYWJsZWQgPSBzbmFwLndhdGVyQ29vbGRvd24gPiAwO1xuICAgIHRoaXMuc3ViV2F0ZXIudGV4dENvbnRlbnQgPVxuICAgICAgc25hcC53YXRlckNvb2xkb3duID4gMCA/IGAke3NuYXAud2F0ZXJDb29sZG93bi50b0ZpeGVkKDEpfXNgIDogJytIXHUyMDgyTyc7XG5cbiAgICBjb25zdCBzaGllbGRSZWFkeSA9IHNuYXAuc2hpZWxkQ2hhcmdlID49IFNISUVMRF9NSU5fQ0hBUkdFO1xuICAgIHRoaXMuYnRuU2hpZWxkLmRpc2FibGVkID0gIXNoaWVsZFJlYWR5O1xuICAgIHRoaXMuYnRuU2hpZWxkLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5LWdsb3cnLCBzaGllbGRSZWFkeSk7XG4gICAgdGhpcy5zdWJTaGllbGQudGV4dENvbnRlbnQgPSBzaGllbGRSZWFkeVxuICAgICAgPyBgUkVBRFkgJHtNYXRoLmZsb29yKHNuYXAuc2hpZWxkQ2hhcmdlKX0lYFxuICAgICAgOiBgJHtNYXRoLmZsb29yKHNuYXAuc2hpZWxkQ2hhcmdlKX0lYDtcblxuICAgIC8vIEV4cGFuZCBDYW5vcHkgQnV0dG9uXG4gICAgaWYgKHNuYXAuY2Fub3B5U3RhZ2UgPj0gTUFYX0NBTk9QWV9TVEFHRSkge1xuICAgICAgdGhpcy5idG5FeHBhbmQuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5idG5FeHBhbmQuY2xhc3NMaXN0LnJlbW92ZSgnY2FuLWFmZm9yZCcpO1xuICAgICAgdGhpcy5zdWJFeHBhbmQudGV4dENvbnRlbnQgPSAnTUFYJztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY29zdCA9IHN0YWdlQ2ZnLmV4cGFuZENvc3Q7XG4gICAgICBjb25zdCBhZmZvcmQgPSBzbmFwLmdsdWNvc2UgPj0gY29zdDtcbiAgICAgIHRoaXMuYnRuRXhwYW5kLmRpc2FibGVkID0gIWFmZm9yZDtcbiAgICAgIHRoaXMuYnRuRXhwYW5kLmNsYXNzTGlzdC50b2dnbGUoJ2Nhbi1hZmZvcmQnLCBhZmZvcmQpO1xuICAgICAgdGhpcy5zdWJFeHBhbmQudGV4dENvbnRlbnQgPSBgJHtjb3N0fSBHbHVgO1xuICAgIH1cblxuICAgIC8vIFVwZ3JhZGVzXG4gICAgdGhpcy51cGRhdGVVcGdyYWRlQnRuKHRoaXMuYnRuVXBnRW56eW1lLCB0aGlzLnN1YlVwZ0VuenltZSwgJ2VuenltZScsIHNuYXApO1xuICAgIHRoaXMudXBkYXRlVXBncmFkZUJ0bih0aGlzLmJ0blVwZ1N0b21hdGEsIHRoaXMuc3ViVXBnU3RvbWF0YSwgJ3N0b21hdGEnLCBzbmFwKTtcbiAgICB0aGlzLnVwZGF0ZVVwZ3JhZGVCdG4odGhpcy5idG5VcGdHcmFudW0sIHRoaXMuc3ViVXBnR3JhbnVtLCAnZ3JhbnVtJywgc25hcCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVVwZ3JhZGVCdG4oXG4gICAgYnRuOiBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBzdWI6IEhUTUxTcGFuRWxlbWVudCxcbiAgICBpZDogJ2VuenltZScgfCAnc3RvbWF0YScgfCAnZ3JhbnVtJyxcbiAgICBzbmFwOiBGYWN0b3J5U25hcHNob3RcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gc25hcC51cGdyYWRlc1tpZF07XG4gICAgY29uc3QgbWF4ID0gVVBHUkFERV9DT05GSUdTW2lkXS5tYXhMZXZlbDtcbiAgICBpZiAobHZsID49IG1heCkge1xuICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHN1Yi50ZXh0Q29udGVudCA9ICdNQVgnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBjb3N0ID0gZ2V0VXBncmFkZUNvc3QoaWQsIGx2bCk7XG4gICAgYnRuLmRpc2FibGVkID0gc25hcC5nbHVjb3NlIDwgY29zdDtcbiAgICBzdWIudGV4dENvbnRlbnQgPSBgTHYke2x2bH0gXHUwMEI3ICR7Y29zdH1gO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ0FOT1BZX1NUQUdFUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBDaGxvcm9wbGFzdFNpbSB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgU2ltRXZlbnQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBNb3ZpbmdPcmIge1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmMgfCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHQ6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgc3g6IG51bWJlcjtcbiAgc3k6IG51bWJlcjtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgZXg6IG51bWJlcjtcbiAgZXk6IG51bWJlcjtcbiAga2luZDogJ2F0cCcgfCAnbmFkcGgnIHwgJ2FkcCcgfCAnZ2x1Y29zZScgfCAnaDJvJyB8ICdjbzInIHwgJ28yJyB8ICd2YXBvcic7XG59XG5cbmludGVyZmFjZSBIYXphcmRQYXJ0aWNsZSB7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYyB8IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENobG9yb3BsYXN0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IENobG9yb3BsYXN0U2ltO1xuICBwcml2YXRlIG9uQXVkaW9FdmVudD86IChldjogU2ltRXZlbnQpID0+IHZvaWQ7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVTaW0/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmVhbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb25kdWl0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdlYXRoZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hpZWxkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgZ3JhbmFTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGNhbHZpbldoZWVsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0b21hdGFTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGNhbm9weVRyZWUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcm9vdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIHdvcmxkTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgb3JiczogTW92aW5nT3JiW10gPSBbXTtcbiAgcHJpdmF0ZSBoYXphcmRQYXJ0aWNsZXM6IEhhemFyZFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBhbWJpZW50TW90ZXM6IHsgYXJjOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyBzcGVlZFg6IG51bWJlcjsgc3BlZWRZOiBudW1iZXIgfVtdID0gW107XG5cbiAgcHJpdmF0ZSBzaGllbGRXYXZlUmFkaXVzID0gMDtcbiAgcHJpdmF0ZSBzaGllbGRXYXZlQWxwaGEgPSAwO1xuICBwcml2YXRlIGFtYmllbnRTcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBoYXphcmRTcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjYWx2aW5QdWxzZSA9IDA7XG5cbiAgLy8gUmVzcG9uc2l2ZSBhbmNob3IgY29vcmRpbmF0ZXMgY29tcHV0ZWQgaW4gbGF5b3V0KClcbiAgcHJpdmF0ZSBwdEdyYW5hOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIHB0Q2FsdmluID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgcHRTdG9tYXRhID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgcHRUcmVlID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgcHRSb290ID0geyB4OiAwLCB5OiAwIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDaGxvcm9wbGFzdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU2ltdWxhdGlvbihzaW06IENobG9yb3BsYXN0U2ltLCBvbkF1ZGlvRXZlbnQ6IChldjogU2ltRXZlbnQpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uQXVkaW9FdmVudCA9IG9uQXVkaW9FdmVudDtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfY2hsb3JvcGxhc3QnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NobG9yb3BsYXN0X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGh5bGFrb2lkX2dyYW51bScsICdhc3NldHMvc3ByaXRlcy90aHlsYWtvaWRfZ3JhbnVtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FsdmluX3doZWVsJywgJ2Fzc2V0cy9zcHJpdGVzL2NhbHZpbl93aGVlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dsdWNvc2VfY3J5c3RhbCcsICdhc3NldHMvc3ByaXRlcy9nbHVjb3NlX2NyeXN0YWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYW5vcHlfdHJlZScsICdhc3NldHMvc3ByaXRlcy9jYW5vcHlfdHJlZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3N0b21hdGFfdmFsdmUnLCAnYXNzZXRzL3Nwcml0ZXMvc3RvbWF0YV92YWx2ZV80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5vcmJzID0gW107XG4gICAgdGhpcy5oYXphcmRQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmFtYmllbnRNb3RlcyA9IFtdO1xuICAgIHRoaXMud29ybGRMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmdyYW5hU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuY2FsdmluUHVsc2UgPSAwO1xuICAgIHRoaXMuc2hpZWxkV2F2ZVJhZGl1cyA9IDA7XG4gICAgdGhpcy5zaGllbGRXYXZlQWxwaGEgPSAwO1xuICAgIHRoaXMuYW1iaWVudFNwYXduVGltZXIgPSAwO1xuICAgIHRoaXMuaGF6YXJkU3Bhd25UaW1lciA9IDA7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19jaGxvcm9wbGFzdCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBHcmFwaGljcyBsYXllcnNcbiAgICB0aGlzLmNvbmR1aXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuYmVhbUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5iZWFtR2Z4LnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuXG4gICAgLy8gQW1iaWVudCBkcmlmdGluZyBzdHJvbWEgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIGNvbnN0IGFyYyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCB0aGlzLnNjYWxlLndpZHRoKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHRoaXMuc2NhbGUuaGVpZ2h0KSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS44LCA0LjIpLFxuICAgICAgICAgIGkgJSAzID09PSAwID8gMHhmN2Q4NjggOiAweDdlZjJjNCxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4xNCwgMC4zNSlcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMSk7XG4gICAgICB0aGlzLmFtYmllbnRNb3Rlcy5wdXNoKHtcbiAgICAgICAgYXJjLFxuICAgICAgICBzcGVlZFg6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTAsIDE0KSxcbiAgICAgICAgc3BlZWRZOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTgsIDgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gVGh5bGFrb2lkIEdyYW5hICgzIHN0YXRpb25zOyAyICYgMyB1bmxvY2sgYXMgY2Fub3B5IGV4cGFuZHMpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ3RoeWxha29pZF9ncmFudW0nKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC42KVxuICAgICAgICAuc2V0RGVwdGgoNilcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgaWYgKGkgPCB0aGlzLnNpbS5hY3RpdmVHcmFuYSkge1xuICAgICAgICAgIHRoaXMuc2ltLnRyaWdnZXJQaG90b25Cb29zdCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgZy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbSAmJiBpIDwgdGhpcy5zaW0uYWN0aXZlR3JhbmEpIHtcbiAgICAgICAgICBnLnNldFRpbnQoMHhkOGZmYmUpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgZy5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgZy5jbGVhclRpbnQoKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmdyYW5hU3ByaXRlcy5wdXNoKGcpO1xuICAgIH1cblxuICAgIC8vIDQuIENhbHZpbiBDeWNsZSBSZWFjdG9yIFdoZWVsXG4gICAgdGhpcy5jYWx2aW5XaGVlbCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2NhbHZpbl93aGVlbCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDYpO1xuXG4gICAgLy8gNS4gSW50ZXJhY3RpdmUgTGVhZiBTdG9tYXRhIFZhbHZlICgzLWZyYW1lIHN0YXRlIHNoZWV0OiAwPWNsb3NlZCwgMT1oYWxmLCAyPW9wZW4pXG4gICAgdGhpcy5zdG9tYXRhU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMCwgMCwgJ3N0b21hdGFfdmFsdmUnLCAxKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMuc3RvbWF0YVNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2ltIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnNpbS5jeWNsZVN0b21hdGEoKTtcbiAgICB9KTtcblxuICAgIC8vIDYuIExpdmUgUmFpbmZvcmVzdCBDYW5vcHkgVHJlZSBpbmRpY2F0b3JcbiAgICB0aGlzLmNhbm9weVRyZWUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdjYW5vcHlfdHJlZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NSlcbiAgICAgIC5zZXREZXB0aCg2KTtcblxuICAgIC8vIDcuIEludGVyYWN0aXZlIFJvb3QgV2F0ZXIgQ29uZHVpdCB6b25lIChib3R0b20tbGVmdClcbiAgICB0aGlzLnJvb3Rab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDE0MCwgODApXG4gICAgICAuc2V0RGVwdGgoOClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLnJvb3Rab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaW0gfHwgdGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJSb290UHVtcCgpO1xuICAgIH0pO1xuXG4gICAgLy8gOC4gV2VhdGhlciAmIFJhZGlhbnQgU2hpZWxkIE92ZXJsYXkgR3JhcGhpY3NcbiAgICB0aGlzLndlYXRoZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnNoaWVsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuc2hpZWxkR2Z4LnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuXG4gICAgLy8gOS4gRGllZ2V0aWMgV29ybGQgTGFiZWxzXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNlNWZmZjInLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg1LCAyOCwgMjIsIDAuNzIpJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgICAgc3Ryb2tlOiAnIzA0MTgxMycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDIsXG4gICAgfTtcblxuICAgIGNvbnN0IHRpdGxlcyA9IFsnVEhZTEFLT0lEIEdSQU5BJywgJ0NBTFZJTiBDWUNMRScsICdTVE9NQVRBIFZBTFZFJywgJ0NBTk9QWSBUUkVFJ107XG4gICAgZm9yIChjb25zdCB0aXRsZSBvZiB0aXRsZXMpIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgdGl0bGUsIGxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoOSk7XG4gICAgICB0aGlzLndvcmxkTGFiZWxzLnB1c2godHh0KTtcbiAgICB9XG5cbiAgICAvLyBCaW5kIHNpbXVsYXRpb24gZXZlbnRzXG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlU2ltID0gdGhpcy5zaW0ub25FdmVudCgoZXYpID0+IHRoaXMuaGFuZGxlU2ltRXZlbnQoZXYpKTtcbiAgICB9XG5cbiAgICAvLyBJbml0aWFsIHJlc3BvbnNpdmUgbGF5b3V0ICYgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVTaW0/LigpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZVNpbSA9IHVuZGVmaW5lZDtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHkgYWNyb3NzIGFueSBhc3BlY3QgcmF0aW9cbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmcud2lkdGgsIGggLyB0aGlzLmJnLmhlaWdodCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIGgpO1xuICAgIGNvbnN0IHVuaXQgPSBQaGFzZXIuTWF0aC5DbGFtcChtaW5EaW0gLyA3MjAsIDAuNTIsIDEuMTUpO1xuXG4gICAgLy8gQ29tcHV0ZSBjbGVhbiBmYWN0b3J5IHN0YXRpb24gY29vcmRpbmF0ZXMgYXZvaWRpbmcgdG9wL2JvdHRvbSBIVUQgZG9ja3NcbiAgICBjb25zdCBtaWRZID0gaCAqIDAuNTE7XG4gICAgdGhpcy5wdEdyYW5hID0gW1xuICAgICAgeyB4OiB3ICogMC4yMSwgeTogbWlkWSArIDE0ICogdW5pdCB9LFxuICAgICAgeyB4OiB3ICogMC4xMjUsIHk6IG1pZFkgKyAyNCAqIHVuaXQgfSxcbiAgICAgIHsgeDogdyAqIDAuMjk1LCB5OiBtaWRZICsgMjQgKiB1bml0IH0sXG4gICAgXTtcbiAgICB0aGlzLnB0Q2FsdmluID0geyB4OiB3ICogMC41NCwgeTogbWlkWSArIDQgKiB1bml0IH07XG4gICAgdGhpcy5wdFN0b21hdGEgPSB7IHg6IHcgKiAwLjczLCB5OiBoICogMC4yNyB9O1xuICAgIHRoaXMucHRUcmVlID0geyB4OiB3ICogMC44NiwgeTogaCAqIDAuNjcgfTtcbiAgICB0aGlzLnB0Um9vdCA9IHsgeDogdyAqIDAuMjEsIHk6IGggKiAwLjc4IH07XG5cbiAgICAvLyBQb3NpdGlvbiBHcmFuYVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gaSA9PT0gMCA/IDAuNTYgKiB1bml0IDogMC40NSAqIHVuaXQ7XG4gICAgICB0aGlzLmdyYW5hU3ByaXRlc1tpXS5zZXRQb3NpdGlvbih0aGlzLnB0R3JhbmFbaV0ueCwgdGhpcy5wdEdyYW5hW2ldLnkpLnNldFNjYWxlKHMpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIENhbHZpbiBXaGVlbFxuICAgIHRoaXMuY2FsdmluV2hlZWwuc2V0UG9zaXRpb24odGhpcy5wdENhbHZpbi54LCB0aGlzLnB0Q2FsdmluLnkpLnNldFNjYWxlKDAuNDcgKiB1bml0KTtcblxuICAgIC8vIFBvc2l0aW9uIFN0b21hdGEgVmFsdmVcbiAgICB0aGlzLnN0b21hdGFTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wdFN0b21hdGEueCwgdGhpcy5wdFN0b21hdGEueSkuc2V0U2NhbGUoMC4yOCAqIHVuaXQpO1xuXG4gICAgLy8gUG9zaXRpb24gQ2Fub3B5IFRyZWVcbiAgICBjb25zdCBzdGFnZUNmZyA9IENBTk9QWV9TVEFHRVNbKHRoaXMuc2ltPy5jYW5vcHlTdGFnZSA/PyAxKSAtIDFdO1xuICAgIGNvbnN0IHRyZWVCYXNlU2NhbGUgPSAwLjUyICogdW5pdCAqIChzdGFnZUNmZz8udHJlZVNjYWxlID8/IDAuNik7XG4gICAgdGhpcy5jYW5vcHlUcmVlLnNldFBvc2l0aW9uKHRoaXMucHRUcmVlLngsIHRoaXMucHRUcmVlLnkpLnNldFNjYWxlKHRyZWVCYXNlU2NhbGUpO1xuXG4gICAgLy8gUm9vdCBwdW1wIGNsaWNrYWJsZSB6b25lXG4gICAgdGhpcy5yb290Wm9uZS5zZXRQb3NpdGlvbih0aGlzLnB0Um9vdC54LCB0aGlzLnB0Um9vdC55KS5zZXRTaXplKDE2MCAqIHVuaXQsIDcwICogdW5pdCk7XG5cbiAgICAvLyBQb3NpdGlvbiBkaWVnZXRpYyBzdGF0aW9uIGxhYmVsc1xuICAgIGNvbnN0IGZvbnRTaXplID0gTWF0aC5tYXgoMTAsIE1hdGgucm91bmQoMTIgKiB1bml0KSk7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy53b3JsZExhYmVscykge1xuICAgICAgbGJsLnNldEZvbnRTaXplKGZvbnRTaXplKTtcbiAgICB9XG4gICAgdGhpcy53b3JsZExhYmVsc1swXS5zZXRQb3NpdGlvbih0aGlzLnB0R3JhbmFbMF0ueCwgdGhpcy5wdEdyYW5hWzBdLnkgKyA5MiAqIHVuaXQpO1xuICAgIHRoaXMud29ybGRMYWJlbHNbMV0uc2V0UG9zaXRpb24odGhpcy5wdENhbHZpbi54LCB0aGlzLnB0Q2FsdmluLnkgKyAxMDIgKiB1bml0KTtcbiAgICB0aGlzLndvcmxkTGFiZWxzWzJdLnNldFBvc2l0aW9uKHRoaXMucHRTdG9tYXRhLngsIHRoaXMucHRTdG9tYXRhLnkgKyA2MiAqIHVuaXQpO1xuICAgIHRoaXMud29ybGRMYWJlbHNbM10uc2V0UG9zaXRpb24odGhpcy5wdFRyZWUueCwgdGhpcy5wdFRyZWUueSArIDM0ICogdW5pdCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNpbUV2ZW50KGV2OiBTaW1FdmVudCk6IHZvaWQge1xuICAgIHRoaXMub25BdWRpb0V2ZW50Py4oZXYpO1xuXG4gICAgc3dpdGNoIChldi50eXBlKSB7XG4gICAgICBjYXNlICdwaG90b25fYm9vc3QnOiB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgdGhpcy5wdEdyYW5hWzBdLngsXG4gICAgICAgICAgdGhpcy5wdEdyYW5hWzBdLnkgLSA1MCxcbiAgICAgICAgICBgKyR7ZXYuYW1vdW50ID8/IDEyfSBBVFAvTkFEUEhgLFxuICAgICAgICAgICcjZmZlNjZkJ1xuICAgICAgICApO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3Bhd25TaHV0dGxlT3JiKGkgJSAyID09PSAwID8gJ2F0cCcgOiAnbmFkcGgnKTtcbiAgICAgICAgfVxuICAgICAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5ncmFuYVNwcml0ZXMpIHtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogZyxcbiAgICAgICAgICAgIHNjYWxlWTogZy5zY2FsZVkgKiAxLjA5LFxuICAgICAgICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdyb290X3B1bXAnOiB7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgdGhpcy5wdFJvb3QueCxcbiAgICAgICAgICB0aGlzLnB0Um9vdC55IC0gMjQsXG4gICAgICAgICAgYCske2V2LmFtb3VudCA/PyAxNH0gSFx1MjA4Mk9gLFxuICAgICAgICAgICcjNjllOGZmJ1xuICAgICAgICApO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3Bhd25XYXRlckRyb3BsZXQoKTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ28yX2J1YmJsZSc6IHtcbiAgICAgICAgdGhpcy5zcGF3bk8yQnViYmxlKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnc2h1dHRsZV9sYXVuY2gnOiB7XG4gICAgICAgIHRoaXMuc3Bhd25TaHV0dGxlT3JiKE1hdGgucmFuZG9tKCkgPCAwLjUgPyAnYXRwJyA6ICduYWRwaCcpO1xuICAgICAgICB0aGlzLnNwYXduU2h1dHRsZU9yYignYWRwJyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZ2x1Y29zZV9tYWRlJzoge1xuICAgICAgICB0aGlzLmNhbHZpblB1bHNlID0gMTtcbiAgICAgICAgdGhpcy5zcGF3bkdsdWNvc2VPcmIoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdzaGllbGRfYnVyc3QnOiB7XG4gICAgICAgIHRoaXMuc2hpZWxkV2F2ZVJhZGl1cyA9IDE4O1xuICAgICAgICB0aGlzLnNoaWVsZFdhdmVBbHBoYSA9IDE7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE2MCwgMC4wMDQpO1xuICAgICAgICBpZiAoZXYuYW1vdW50ICYmIGV2LmFtb3VudCA+IDApIHtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgICAgdGhpcy5wdENhbHZpbi54LFxuICAgICAgICAgICAgdGhpcy5wdENhbHZpbi55IC0gNjAsXG4gICAgICAgICAgICBgU0hJRUxEIERFRkxFQ1QhICske2V2LmFtb3VudH0gR0xVQ09TRWAsXG4gICAgICAgICAgICAnI2ZmZTg3NSdcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgICB0aGlzLnB0Q2FsdmluLngsXG4gICAgICAgICAgICB0aGlzLnB0Q2FsdmluLnkgLSA2MCxcbiAgICAgICAgICAgIGBSQURJQU5UIFNISUVMRCBBQ1RJVkVgLFxuICAgICAgICAgICAgJyM4MGZmY2InXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2Nhbm9weV9leHBhbmQnOiB7XG4gICAgICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICB0aGlzLnB0VHJlZS54LFxuICAgICAgICAgIHRoaXMucHRUcmVlLnkgLSA5MCxcbiAgICAgICAgICBgQ0FOT1BZIFNUQUdFICR7ZXYuc3RhZ2V9IWAsXG4gICAgICAgICAgJyNmZmU2NzUnXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuc3Bhd25CbG9zc29tQnVyc3QoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICd1cGdyYWRlX2JvdWdodCc6IHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICB0aGlzLnB0Q2FsdmluLngsXG4gICAgICAgICAgdGhpcy5wdENhbHZpbi55IC0gNzAsXG4gICAgICAgICAgYFVQR1JBREUgTFYuJHtldi5hbW91bnR9IWAsXG4gICAgICAgICAgJyM3ZGZmYjgnXG4gICAgICAgICk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgZGVmYXVsdDpcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQxYTE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogeSAtIDQyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU2h1dHRsZU9yYihraW5kOiAnYXRwJyB8ICduYWRwaCcgfCAnYWRwJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm9yYnMubGVuZ3RoID4gNzApIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmVDb3VudCA9IHRoaXMuc2ltPy5hY3RpdmVHcmFuYSA/PyAxO1xuICAgIGNvbnN0IHNyYyA9IHRoaXMucHRHcmFuYVtQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIGFjdGl2ZUNvdW50IC0gMSldO1xuICAgIGNvbnN0IGRzdCA9IHRoaXMucHRDYWx2aW47XG5cbiAgICBjb25zdCBpc1JldHVybiA9IGtpbmQgPT09ICdhZHAnO1xuICAgIGNvbnN0IHN4ID0gaXNSZXR1cm4gPyBkc3QueCA6IHNyYy54ICsgMjQ7XG4gICAgY29uc3Qgc3kgPSBpc1JldHVybiA/IGRzdC55ICsgMTggOiBzcmMueSAtIDE2ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjQsIDI0KTtcbiAgICBjb25zdCBleCA9IGlzUmV0dXJuID8gc3JjLnggKyAxOCA6IGRzdC54IC0gMjQ7XG4gICAgY29uc3QgZXkgPSBpc1JldHVybiA/IHNyYy55ICsgMTggOiBkc3QueSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE4LCAxOCk7XG4gICAgY29uc3QgY3ggPSAoc3ggKyBleCkgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBpc1JldHVybiA/IE1hdGgubWF4KHN5LCBleSkgKyA0OCA6IE1hdGgubWluKHN5LCBleSkgLSA0ODtcblxuICAgIGNvbnN0IGNvbG9yID1cbiAgICAgIGtpbmQgPT09ICdhdHAnID8gMHhmZmQxNDcgOiBraW5kID09PSAnbmFkcGgnID8gMHg2MmY1ZmYgOiAweDUyOGY4MjtcbiAgICBjb25zdCByYWRpdXMgPSBpc1JldHVybiA/IDQgOiA2LjU7XG4gICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGQuY2lyY2xlKHN4LCBzeSwgcmFkaXVzLCBjb2xvciwgaXNSZXR1cm4gPyAwLjUgOiAwLjk1KS5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMub3Jicy5wdXNoKHtcbiAgICAgIGdmeCxcbiAgICAgIHQ6IDAsXG4gICAgICBkdXJhdGlvbjogaXNSZXR1cm4gPyAxLjM1IDogMC45NSxcbiAgICAgIHN4LFxuICAgICAgc3ksXG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgZXgsXG4gICAgICBleSxcbiAgICAgIGtpbmQsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduR2x1Y29zZU9yYigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5vcmJzLmxlbmd0aCA+IDc1KSByZXR1cm47XG4gICAgY29uc3Qgc3ggPSB0aGlzLnB0Q2FsdmluLnggKyAxMjtcbiAgICBjb25zdCBzeSA9IHRoaXMucHRDYWx2aW4ueTtcbiAgICBjb25zdCBleCA9IHRoaXMucHRUcmVlLnggLSAxMDtcbiAgICBjb25zdCBleSA9IHRoaXMucHRUcmVlLnkgLSA2MDtcbiAgICBjb25zdCBjeCA9IChzeCArIGV4KSAqIDAuNTtcbiAgICBjb25zdCBjeSA9IE1hdGgubWluKHN5LCBleSkgLSA0MjtcblxuICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc3gsIHN5LCAnZ2x1Y29zZV9jcnlzdGFsJylcbiAgICAgIC5zZXRTY2FsZSgwLjE0KVxuICAgICAgLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5vcmJzLnB1c2goe1xuICAgICAgZ2Z4OiBpbWcsXG4gICAgICB0OiAwLFxuICAgICAgZHVyYXRpb246IDEuMDUsXG4gICAgICBzeCxcbiAgICAgIHN5LFxuICAgICAgY3gsXG4gICAgICBjeSxcbiAgICAgIGV4LFxuICAgICAgZXksXG4gICAgICBraW5kOiAnZ2x1Y29zZScsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTzJCdWJibGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMub3Jicy5sZW5ndGggPiA3NSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZUNvdW50ID0gdGhpcy5zaW0/LmFjdGl2ZUdyYW5hID8/IDE7XG4gICAgY29uc3Qgc3JjID0gdGhpcy5wdEdyYW5hW1BoYXNlci5NYXRoLkJldHdlZW4oMCwgYWN0aXZlQ291bnQgLSAxKV07XG4gICAgY29uc3Qgc3ggPSBzcmMueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTI0LCAyNCk7XG4gICAgY29uc3Qgc3kgPSBzcmMueSAtIDI2O1xuICAgIGNvbnN0IGV4ID0gc3ggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0zMCwgMzApO1xuICAgIGNvbnN0IGV5ID0gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjE7XG5cbiAgICBjb25zdCBhcmMgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZShzeCwgc3ksIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLjUsIDYuNSksIDB4YjhmZmVjLCAwLjcyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhmZmZmZmYsIDAuODUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLm9yYnMucHVzaCh7XG4gICAgICBnZng6IGFyYyxcbiAgICAgIHQ6IDAsXG4gICAgICBkdXJhdGlvbjogMS44LFxuICAgICAgc3gsXG4gICAgICBzeSxcbiAgICAgIGN4OiBzeCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTIyLCAyMiksXG4gICAgICBjeTogKHN5ICsgZXkpICogMC41LFxuICAgICAgZXgsXG4gICAgICBleSxcbiAgICAgIGtpbmQ6ICdvMicsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduV2F0ZXJEcm9wbGV0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm9yYnMubGVuZ3RoID4gNzUpIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmVDb3VudCA9IHRoaXMuc2ltPy5hY3RpdmVHcmFuYSA/PyAxO1xuICAgIGNvbnN0IGRzdCA9IHRoaXMucHRHcmFuYVtQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIGFjdGl2ZUNvdW50IC0gMSldO1xuICAgIGNvbnN0IHN4ID0gdGhpcy5wdFJvb3QueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTM1LCAzNSk7XG4gICAgY29uc3Qgc3kgPSB0aGlzLnB0Um9vdC55ICsgMTg7XG4gICAgY29uc3QgYXJjID0gdGhpcy5hZGQuY2lyY2xlKHN4LCBzeSwgNC41LCAweDUyZGNmZiwgMC44NSkuc2V0RGVwdGgoNyk7XG5cbiAgICB0aGlzLm9yYnMucHVzaCh7XG4gICAgICBnZng6IGFyYyxcbiAgICAgIHQ6IDAsXG4gICAgICBkdXJhdGlvbjogMC45LFxuICAgICAgc3gsXG4gICAgICBzeSxcbiAgICAgIGN4OiAoc3ggKyBkc3QueCkgKiAwLjUsXG4gICAgICBjeTogKHN5ICsgZHN0LnkpICogMC41LFxuICAgICAgZXg6IGRzdC54LFxuICAgICAgZXk6IGRzdC55ICsgMjAsXG4gICAgICBraW5kOiAnaDJvJyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdG9tYXRhR2FzKGtpbmQ6ICdjbzInIHwgJ3ZhcG9yJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm9yYnMubGVuZ3RoID4gNzUpIHJldHVybjtcbiAgICBjb25zdCBpc0NvMiA9IGtpbmQgPT09ICdjbzInO1xuICAgIGNvbnN0IHN4ID0gaXNDbzIgPyB0aGlzLnB0U3RvbWF0YS54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTYsIDE2KSA6IHRoaXMucHRTdG9tYXRhLng7XG4gICAgY29uc3Qgc3kgPSBpc0NvMiA/IHRoaXMucHRTdG9tYXRhLnkgLSA0OCA6IHRoaXMucHRTdG9tYXRhLnkgKyAxODtcbiAgICBjb25zdCBleCA9IGlzQ28yID8gdGhpcy5wdENhbHZpbi54ICsgMjggOiB0aGlzLnB0U3RvbWF0YS54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMzQsIDM0KTtcbiAgICBjb25zdCBleSA9IGlzQ28yID8gdGhpcy5wdENhbHZpbi55IC0gMTYgOiB0aGlzLnB0U3RvbWF0YS55IC0gNjg7XG5cbiAgICBjb25zdCBpc0Ryb3VnaHQgPSB0aGlzLnNpbT8ud2VhdGhlciA9PT0gJ2Ryb3VnaHQnO1xuICAgIGNvbnN0IGNvbG9yID0gaXNDbzIgPyAweDk5ZDZmZiA6IGlzRHJvdWdodCA/IDB4ZmZiMzY2IDogMHg2MmU2ZmY7XG4gICAgY29uc3QgYXJjID0gdGhpcy5hZGQuY2lyY2xlKHN4LCBzeSwgaXNDbzIgPyA0LjUgOiAzLjgsIGNvbG9yLCAwLjc4KS5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMub3Jicy5wdXNoKHtcbiAgICAgIGdmeDogYXJjLFxuICAgICAgdDogMCxcbiAgICAgIGR1cmF0aW9uOiBpc0NvMiA/IDEuMTUgOiAwLjg1LFxuICAgICAgc3gsXG4gICAgICBzeSxcbiAgICAgIGN4OiAoc3ggKyBleCkgKiAwLjUgKyAoaXNDbzIgPyAyMCA6IDApLFxuICAgICAgY3k6IChzeSArIGV5KSAqIDAuNSxcbiAgICAgIGV4LFxuICAgICAgZXksXG4gICAgICBraW5kLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJsb3Nzb21CdXJzdCgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IHBldGFsID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICB0aGlzLnB0VHJlZS54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNDAsIDQwKSxcbiAgICAgICAgICB0aGlzLnB0VHJlZS55IC0gUGhhc2VyLk1hdGguQmV0d2Vlbig2MCwgMTMwKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMywgNiksXG4gICAgICAgICAgaSAlIDIgPT09IDAgPyAweGZmZDI1YSA6IDB4ZmY3ZTgyLFxuICAgICAgICAgIDAuOTVcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwZXRhbCxcbiAgICAgICAgeDogcGV0YWwueCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTcwLCA3MCksXG4gICAgICAgIHk6IHBldGFsLnkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01NSwgNDUpLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDEyMDAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwZXRhbC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuXG4gICAgLy8gQWR2YW5jZSBzaW11bGF0aW9uIHdoZW4gcGxheWluZ1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5zaW0ucGF1c2VkKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB9XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBVcGRhdGUgR3JhbmEgdmlzaWJpbGl0eS9hbHBoYSBiYXNlZCBvbiB1bmxvY2tlZCBzdGF0aW9uc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGkgPCB0aGlzLnNpbS5hY3RpdmVHcmFuYTtcbiAgICAgIHRoaXMuZ3JhbmFTcHJpdGVzW2ldLnNldEFscGhhKHVubG9ja2VkID8gMS4wIDogMC4yMik7XG4gICAgICBpZiAoIXVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMuZ3JhbmFTcHJpdGVzW2ldLnNldFRpbnQoMHgxZjU5NDcpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5waG90b25Db29sZG93biA+IDAuOSkge1xuICAgICAgICB0aGlzLmdyYW5hU3ByaXRlc1tpXS5zZXRUaW50KDB4ZmZmMWE2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ3JhbmFTcHJpdGVzW2ldLmNsZWFyVGludCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFN5bmMgU3RvbWF0YSBWYWx2ZSBmcmFtZSAoMD1jbG9zZWQsIDE9aGFsZiwgMj1vcGVuKVxuICAgIGNvbnN0IHN0b21hRnJhbWUgPVxuICAgICAgdGhpcy5zaW0uc3RvbWF0YSA9PT0gJ2Nsb3NlZCcgPyAwIDogdGhpcy5zaW0uc3RvbWF0YSA9PT0gJ2hhbGYnID8gMSA6IDI7XG4gICAgaWYgKHRoaXMuc3RvbWF0YVNwcml0ZS5mcmFtZS5uYW1lICE9PSBTdHJpbmcoc3RvbWFGcmFtZSkpIHtcbiAgICAgIHRoaXMuc3RvbWF0YVNwcml0ZS5zZXRGcmFtZShzdG9tYUZyYW1lKTtcbiAgICB9XG5cbiAgICAvLyAzLiBTcGluIENhbHZpbiBDeWNsZSB3aGVlbCBwcm9wb3J0aW9uYWwgdG8gZ2x1Y29zZSBzeW50aGVzaXMgcmF0ZVxuICAgIGNvbnN0IHNwaW5TcGVlZCA9IDAuMjUgKyB0aGlzLnNpbS5nbHVjb3NlUmF0ZSAqIDAuNDI7XG4gICAgdGhpcy5jYWx2aW5XaGVlbC5yb3RhdGlvbiArPSBzcGluU3BlZWQgKiBkdDtcbiAgICBpZiAodGhpcy5jYWx2aW5QdWxzZSA+IDApIHtcbiAgICAgIHRoaXMuY2FsdmluUHVsc2UgPSBNYXRoLm1heCgwLCB0aGlzLmNhbHZpblB1bHNlIC0gZHQgKiAyLjUpO1xuICAgICAgdGhpcy5jYWx2aW5XaGVlbC5zZXRUaW50KFxuICAgICAgICBQaGFzZXIuRGlzcGxheS5Db2xvci5JbnRlcnBvbGF0ZS5Db2xvcldpdGhDb2xvcihcbiAgICAgICAgICBQaGFzZXIuRGlzcGxheS5Db2xvci5WYWx1ZVRvQ29sb3IoMHhmZmZmZmYpLFxuICAgICAgICAgIFBoYXNlci5EaXNwbGF5LkNvbG9yLlZhbHVlVG9Db2xvcigweGZmZTc4NSksXG4gICAgICAgICAgMTAwLFxuICAgICAgICAgIE1hdGgucm91bmQodGhpcy5jYWx2aW5QdWxzZSAqIDEwMClcbiAgICAgICAgKS5jb2xvclxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYWx2aW5XaGVlbC5jbGVhclRpbnQoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBEcmF3IFN0cm9tYSBDb25kdWl0cyAoUm9vdCAtPiBHcmFuYSAtPiBDYWx2aW4gLT4gVHJlZSlcbiAgICB0aGlzLmNvbmR1aXRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmNvbmR1aXRHZngubGluZVN0eWxlKDMsIDB4NDVkNGE4LCAwLjI4KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2ltLmFjdGl2ZUdyYW5hOyBpKyspIHtcbiAgICAgIHRoaXMuY29uZHVpdEdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgdGhpcy5wdFJvb3QueCxcbiAgICAgICAgdGhpcy5wdFJvb3QueSxcbiAgICAgICAgdGhpcy5wdEdyYW5hW2ldLngsXG4gICAgICAgIHRoaXMucHRHcmFuYVtpXS55ICsgMzBcbiAgICAgICk7XG4gICAgICB0aGlzLmNvbmR1aXRHZngubGluZUJldHdlZW4oXG4gICAgICAgIHRoaXMucHRHcmFuYVtpXS54ICsgMjUsXG4gICAgICAgIHRoaXMucHRHcmFuYVtpXS55LFxuICAgICAgICB0aGlzLnB0Q2FsdmluLnggLSA0NSxcbiAgICAgICAgdGhpcy5wdENhbHZpbi55XG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLmNvbmR1aXRHZngubGluZVN0eWxlKDMsIDB4ODBkMmZmLCB0aGlzLnNpbS5zdG9tYXRhID09PSAnY2xvc2VkJyA/IDAuMTIgOiAwLjM1KTtcbiAgICB0aGlzLmNvbmR1aXRHZngubGluZUJldHdlZW4oXG4gICAgICB0aGlzLnB0U3RvbWF0YS54LFxuICAgICAgdGhpcy5wdFN0b21hdGEueSArIDI0LFxuICAgICAgdGhpcy5wdENhbHZpbi54ICsgMjUsXG4gICAgICB0aGlzLnB0Q2FsdmluLnkgLSAyNFxuICAgICk7XG4gICAgdGhpcy5jb25kdWl0R2Z4LmxpbmVTdHlsZSgzLCAweGY3Yzk0OCwgMC4zMik7XG4gICAgdGhpcy5jb25kdWl0R2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgdGhpcy5wdENhbHZpbi54ICsgNTAsXG4gICAgICB0aGlzLnB0Q2FsdmluLnksXG4gICAgICB0aGlzLnB0VHJlZS54IC0gMjAsXG4gICAgICB0aGlzLnB0VHJlZS55IC0gNTBcbiAgICApO1xuXG4gICAgLy8gNS4gRHJhdyBHb2xkZW4gUGhvdG9uIEJlYW1zIGRlc2NlbmRpbmcgZnJvbSB0b3Agb250byBhY3RpdmUgR3JhbmFcbiAgICB0aGlzLmJlYW1HZnguY2xlYXIoKTtcbiAgICBjb25zdCBzdW5BbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc2ltLnN1bmxpZ2h0ICogMC4zMiwgMC4wNSwgMC4zOCk7XG4gICAgY29uc3QgYmVhbUNvbG9yID1cbiAgICAgIHRoaXMuc2ltLndlYXRoZXIgPT09ICdkcm91Z2h0J1xuICAgICAgICA/IDB4ZmZiMzQ3XG4gICAgICAgIDogdGhpcy5zaW0ud2VhdGhlciA9PT0gJ2Nsb3VkcydcbiAgICAgICAgPyAweDg4YzliOFxuICAgICAgICA6IDB4ZmZlNDc4O1xuICAgIGNvbnN0IHN1blRpbHQgPSAodGhpcy5zaW0uZGF5UHJvZ3Jlc3MgLSAwLjQ1KSAqIDE0MDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zaW0uYWN0aXZlR3JhbmE7IGkrKykge1xuICAgICAgY29uc3QgZ3AgPSB0aGlzLnB0R3JhbmFbaV07XG4gICAgICB0aGlzLmJlYW1HZnguZmlsbFN0eWxlKGJlYW1Db2xvciwgc3VuQWxwaGEpO1xuICAgICAgdGhpcy5iZWFtR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5iZWFtR2Z4Lm1vdmVUbyhncC54IC0gMzYgKyBzdW5UaWx0LCAwKTtcbiAgICAgIHRoaXMuYmVhbUdmeC5saW5lVG8oZ3AueCArIDM2ICsgc3VuVGlsdCwgMCk7XG4gICAgICB0aGlzLmJlYW1HZngubGluZVRvKGdwLnggKyA1NCwgZ3AueSArIDM4KTtcbiAgICAgIHRoaXMuYmVhbUdmeC5saW5lVG8oZ3AueCAtIDU0LCBncC55ICsgMzgpO1xuICAgICAgdGhpcy5iZWFtR2Z4LmNsb3NlUGF0aCgpO1xuICAgICAgdGhpcy5iZWFtR2Z4LmZpbGxQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gNi4gQW1iaWVudCAmIEdhcyBQYXJ0aWNsZSBFbWlzc2lvblxuICAgIHRoaXMuYW1iaWVudFNwYXduVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuYW1iaWVudFNwYXduVGltZXIgPj0gMC4zNikge1xuICAgICAgdGhpcy5hbWJpZW50U3Bhd25UaW1lciA9IDA7XG4gICAgICBpZiAodGhpcy5zaW0ud2F0ZXIgPiA1KSB7XG4gICAgICAgIHRoaXMuc3Bhd25XYXRlckRyb3BsZXQoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbS5zdG9tYXRhICE9PSAnY2xvc2VkJykge1xuICAgICAgICB0aGlzLnNwYXduU3RvbWF0YUdhcygnY28yJyk7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zdG9tYXRhID09PSAnb3BlbicgfHwgdGhpcy5zaW0ud2VhdGhlciA9PT0gJ2Ryb3VnaHQnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blN0b21hdGFHYXMoJ3ZhcG9yJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBNb3ZlIERyaWZ0aW5nIFN0cm9tYSBNb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmFtYmllbnRNb3Rlcykge1xuICAgICAgbS5hcmMueCArPSBtLnNwZWVkWCAqIGR0O1xuICAgICAgbS5hcmMueSArPSBtLnNwZWVkWSAqIGR0O1xuICAgICAgaWYgKG0uYXJjLnggPCAtMTApIG0uYXJjLnggPSB3ICsgMTA7XG4gICAgICBpZiAobS5hcmMueCA+IHcgKyAxMCkgbS5hcmMueCA9IC0xMDtcbiAgICAgIGlmIChtLmFyYy55IDwgLTEwKSBtLmFyYy55ID0gaCArIDEwO1xuICAgICAgaWYgKG0uYXJjLnkgPiBoICsgMTApIG0uYXJjLnkgPSAtMTA7XG4gICAgfVxuXG4gICAgLy8gOC4gTW92ZSBCZXppZXIgUmVzb3VyY2UgT3Jic1xuICAgIGZvciAobGV0IGkgPSB0aGlzLm9yYnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG8gPSB0aGlzLm9yYnNbaV07XG4gICAgICBvLnQgKz0gZHQgLyBvLmR1cmF0aW9uO1xuICAgICAgaWYgKG8udCA+PSAxKSB7XG4gICAgICAgIG8uZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5vcmJzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBpbnYgPSAxIC0gby50O1xuICAgICAgby5nZngueCA9IGludiAqIGludiAqIG8uc3ggKyAyICogaW52ICogby50ICogby5jeCArIG8udCAqIG8udCAqIG8uZXg7XG4gICAgICBvLmdmeC55ID0gaW52ICogaW52ICogby5zeSArIDIgKiBpbnYgKiBvLnQgKiBvLmN5ICsgby50ICogby50ICogby5leTtcbiAgICAgIGlmIChvLmtpbmQgPT09ICdvMicgfHwgby5raW5kID09PSAndmFwb3InKSB7XG4gICAgICAgIG8uZ2Z4LnNldEFscGhhKGludiAqIDAuODUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDkuIFdlYXRoZXIgVmlzdWFsIEVmZmVjdHNcbiAgICB0aGlzLndlYXRoZXJHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zaW0ud2VhdGhlciA9PT0gJ2Nsb3VkcycpIHtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHgwNDE5MWEsIDAuMjgpO1xuICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0ud2VhdGhlciA9PT0gJ2Ryb3VnaHQnKSB7XG4gICAgICB0aGlzLndlYXRoZXJHZnguZmlsbFN0eWxlKDB4ZmY4YzI0LCAwLjE0KTtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltLndlYXRoZXIgPT09ICdhY2lkX3JhaW4nIHx8IHRoaXMuc2ltLndlYXRoZXIgPT09ICdwb2xsZW5fc3Rvcm0nKSB7XG4gICAgICB0aGlzLmhhemFyZFNwYXduVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5oYXphcmRTcGF3blRpbWVyID49IDAuMDYgJiYgdGhpcy5oYXphcmRQYXJ0aWNsZXMubGVuZ3RoIDwgNDgpIHtcbiAgICAgICAgdGhpcy5oYXphcmRTcGF3blRpbWVyID0gMDtcbiAgICAgICAgaWYgKHRoaXMuc2ltLndlYXRoZXIgPT09ICdhY2lkX3JhaW4nKSB7XG4gICAgICAgICAgY29uc3QgZHJvcCA9IHRoaXMuYWRkXG4gICAgICAgICAgICAucmVjdGFuZ2xlKFxuICAgICAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHcpLFxuICAgICAgICAgICAgICAtMTAsXG4gICAgICAgICAgICAgIDMsXG4gICAgICAgICAgICAgIDE4LFxuICAgICAgICAgICAgICAweGI3ZmY0YSxcbiAgICAgICAgICAgICAgMC44MlxuICAgICAgICAgICAgKVxuICAgICAgICAgICAgLnNldERlcHRoKDEyKTtcbiAgICAgICAgICB0aGlzLmhhemFyZFBhcnRpY2xlcy5wdXNoKHsgZ2Z4OiBkcm9wLCB2eDogLTU1LCB2eTogNDIwLCBsaWZlOiAxLjggfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgZHVzdCA9IHRoaXMuYWRkXG4gICAgICAgICAgICAuY2lyY2xlKFxuICAgICAgICAgICAgICB3ICsgMTAsXG4gICAgICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIGggLSA4MCksXG4gICAgICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLCA2KSxcbiAgICAgICAgICAgICAgMHhmMmJlNDIsXG4gICAgICAgICAgICAgIDAuNzVcbiAgICAgICAgICAgIClcbiAgICAgICAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgICAgICAgdGhpcy5oYXphcmRQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICBnZng6IGR1c3QsXG4gICAgICAgICAgICB2eDogUGhhc2VyLk1hdGguQmV0d2VlbigtMjQwLCAtMTQwKSxcbiAgICAgICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0zMCwgMzUpLFxuICAgICAgICAgICAgbGlmZTogMy4wLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaGF6YXJkUGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5oYXphcmRQYXJ0aWNsZXNbaV07XG4gICAgICBwLmdmeC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAuZ2Z4LnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwIHx8IHAuZ2Z4LnkgPiBoICsgMjAgfHwgcC5nZngueCA8IC0yMCkge1xuICAgICAgICBwLmdmeC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuaGF6YXJkUGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxMC4gUmFkaWFudCBTaGllbGQgRG9tZSAvIEJ1cnN0IFdhdmVcbiAgICB0aGlzLnNoaWVsZEdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNoaWVsZFdhdmVBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuc2hpZWxkV2F2ZVJhZGl1cyArPSA3ODAgKiBkdDtcbiAgICAgIHRoaXMuc2hpZWxkV2F2ZUFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5zaGllbGRXYXZlQWxwaGEgLSBkdCAqIDEuNDUpO1xuICAgICAgdGhpcy5zaGllbGRHZngubGluZVN0eWxlKDgsIDB4ZmZlNjc1LCB0aGlzLnNoaWVsZFdhdmVBbHBoYSk7XG4gICAgICB0aGlzLnNoaWVsZEdmeC5zdHJva2VDaXJjbGUodGhpcy5wdENhbHZpbi54LCB0aGlzLnB0Q2FsdmluLnksIHRoaXMuc2hpZWxkV2F2ZVJhZGl1cyk7XG4gICAgICB0aGlzLnNoaWVsZEdmeC5saW5lU3R5bGUoNCwgMHg1ZWZmYjgsIHRoaXMuc2hpZWxkV2F2ZUFscGhhICogMC44KTtcbiAgICAgIHRoaXMuc2hpZWxkR2Z4LnN0cm9rZUNpcmNsZShcbiAgICAgICAgdGhpcy5wdENhbHZpbi54LFxuICAgICAgICB0aGlzLnB0Q2FsdmluLnksXG4gICAgICAgIHRoaXMuc2hpZWxkV2F2ZVJhZGl1cyAqIDAuNzhcbiAgICAgICk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLnNoaWVsZEFjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjE2ICsgMC4wOCAqIE1hdGguc2luKHRoaXMuc2ltLmVsYXBzZWQgKiA4KTtcbiAgICAgIHRoaXMuc2hpZWxkR2Z4LmxpbmVTdHlsZSg0LCAweDdlZmZjOCwgMC41NSk7XG4gICAgICB0aGlzLnNoaWVsZEdmeC5zdHJva2VSb3VuZGVkUmVjdCgxMCwgMTAsIHcgLSAyMCwgaCAtIDIwLCAyNCk7XG4gICAgICB0aGlzLnNoaWVsZEdmeC5maWxsU3R5bGUoMHg1MmZmYjgsIHB1bHNlICogMC4zNSk7XG4gICAgICB0aGlzLnNoaWVsZEdmeC5maWxsUmVjdCgwLCAwLCB3LCAxOCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ0FOT1BZX1NUQUdFUyxcbiAgREFZX0NZQ0xFX1NFQ09ORFMsXG4gIE1BWF9DQU5PUFlfU1RBR0UsXG4gIFBIT1RPTl9CT09TVF9DT09MRE9XTixcbiAgU0hJRUxEX0lNTVVOSVRZX1NFQ09ORFMsXG4gIFNISUVMRF9NSU5fQ0hBUkdFLFxuICBVUEdSQURFX0NPTkZJR1MsXG4gIFdBVEVSX1BVTVBfQ09PTERPV04sXG4gIFdFQVRIRVJfTUVUQSxcbiAgZ2V0VXBncmFkZUNvc3QsXG59IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB7XG4gIEZhY3RvcnlTbmFwc2hvdCxcbiAgU2NyZWVuU3RhdGUsXG4gIFNpbUV2ZW50LFxuICBTdG9tYXRhU3RhdGUsXG4gIFRpbWVQaGFzZSxcbiAgVXBncmFkZUlkLFxuICBVcGdyYWRlU3RhdGUsXG4gIFdlYXRoZXJUeXBlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IHR5cGUgU2ltTGlzdGVuZXIgPSAoZXZlbnQ6IFNpbUV2ZW50KSA9PiB2b2lkO1xuXG5jb25zdCBXRUFUSEVSX1NFUVVFTkNFOiBXZWF0aGVyVHlwZVtdID0gW1xuICAnY2xvdWRzJyxcbiAgJ2Ryb3VnaHQnLFxuICAnYWNpZF9yYWluJyxcbiAgJ3BvbGxlbl9zdG9ybScsXG4gICdkcm91Z2h0JyxcbiAgJ2FjaWRfcmFpbicsXG5dO1xuXG5leHBvcnQgY2xhc3MgQ2hsb3JvcGxhc3RTaW0ge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyB3YXRlciA9IDc4O1xuICBwdWJsaWMgbWF4V2F0ZXIgPSAxMDA7XG4gIHB1YmxpYyBjbzIgPSA1NTtcbiAgcHVibGljIG1heENvMiA9IDEwMDtcbiAgcHVibGljIGVuZXJneSA9IDQ1OyAvLyBBVFAgKyBOQURQSFxuICBwdWJsaWMgbWF4RW5lcmd5ID0gMTAwO1xuICBwdWJsaWMgZ2x1Y29zZSA9IDA7XG4gIHB1YmxpYyB0b3RhbEdsdWNvc2UgPSAwO1xuICBwdWJsaWMgbzJQcm9kdWNlZCA9IDA7XG4gIHB1YmxpYyB2aXRhbGl0eSA9IDEwMDtcbiAgcHVibGljIHNoaWVsZENoYXJnZSA9IDMwO1xuICBwdWJsaWMgc2hpZWxkQWN0aXZlVGltZXIgPSAwO1xuXG4gIHB1YmxpYyBzdG9tYXRhOiBTdG9tYXRhU3RhdGUgPSAnaGFsZic7XG4gIHB1YmxpYyBjYW5vcHlTdGFnZSA9IDE7XG4gIHB1YmxpYyB1cGdyYWRlczogVXBncmFkZVN0YXRlID0geyBlbnp5bWU6IDEsIHN0b21hdGE6IDEsIGdyYW51bTogMSB9O1xuXG4gIHB1YmxpYyBlbGFwc2VkID0gMDtcbiAgcHVibGljIGRheU51bWJlciA9IDE7XG4gIHB1YmxpYyBkYXlQcm9ncmVzcyA9IDAuMDg7XG4gIHB1YmxpYyBzdW5saWdodCA9IDAuNzI7XG4gIHB1YmxpYyB0aW1lUGhhc2U6IFRpbWVQaGFzZSA9ICdNb3JuaW5nJztcblxuICBwdWJsaWMgd2VhdGhlcjogV2VhdGhlclR5cGUgPSAnY2xlYXInO1xuICBwdWJsaWMgd2VhdGhlclRpbWVyID0gMDtcbiAgcHVibGljIHVwY29taW5nV2VhdGhlcjogV2VhdGhlclR5cGUgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHVwY29taW5nSW4gPSAxNDtcbiAgcHJpdmF0ZSB3ZWF0aGVyU2VxSW5kZXggPSAwO1xuICBwcml2YXRlIHdhcm5lZFVwY29taW5nID0gZmFsc2U7XG5cbiAgcHVibGljIGdsdWNvc2VSYXRlID0gMDtcbiAgcHVibGljIHBob3RvbkNvb2xkb3duID0gMDtcbiAgcHVibGljIHdhdGVyQ29vbGRvd24gPSAwO1xuICBwdWJsaWMgZW5kUmVhc29uID0gJyc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGdsdWNvc2VBY2N1bSA9IDA7XG4gIHByaXZhdGUgbzJBY2N1bSA9IDA7XG4gIHByaXZhdGUgc2h1dHRsZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBkZWh5ZHJhdGVUaW1lciA9IDA7XG4gIHByaXZhdGUgc3RhcnZlVGltZXIgPSAwO1xuICBwcml2YXRlIGxpc3RlbmVyczogU2V0PFNpbUxpc3RlbmVyPiA9IG5ldyBTZXQoKTtcblxuICBwdWJsaWMgb25FdmVudChsaXN0ZW5lcjogU2ltTGlzdGVuZXIpOiAoKSA9PiB2b2lkIHtcbiAgICB0aGlzLmxpc3RlbmVycy5hZGQobGlzdGVuZXIpO1xuICAgIHJldHVybiAoKSA9PiB0aGlzLmxpc3RlbmVycy5kZWxldGUobGlzdGVuZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0KGV2OiBTaW1FdmVudCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgbCBvZiB0aGlzLmxpc3RlbmVycykge1xuICAgICAgbChldik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXQodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0KHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHBsYXlJbW1lZGlhdGVseTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gcGxheUltbWVkaWF0ZWx5ID8gJ3BsYXlpbmcnIDogJ3RpdGxlJztcbiAgICB0aGlzLndhdGVyID0gNzg7XG4gICAgdGhpcy5tYXhXYXRlciA9IDEwMDtcbiAgICB0aGlzLmNvMiA9IDU1O1xuICAgIHRoaXMubWF4Q28yID0gMTAwO1xuICAgIHRoaXMuZW5lcmd5ID0gNDU7XG4gICAgdGhpcy5tYXhFbmVyZ3kgPSAxMDA7XG4gICAgdGhpcy5nbHVjb3NlID0gMDtcbiAgICB0aGlzLnRvdGFsR2x1Y29zZSA9IDA7XG4gICAgdGhpcy5vMlByb2R1Y2VkID0gMDtcbiAgICB0aGlzLnZpdGFsaXR5ID0gMTAwO1xuICAgIHRoaXMuc2hpZWxkQ2hhcmdlID0gMzU7XG4gICAgdGhpcy5zaGllbGRBY3RpdmVUaW1lciA9IDA7XG5cbiAgICB0aGlzLnN0b21hdGEgPSAnaGFsZic7XG4gICAgdGhpcy5jYW5vcHlTdGFnZSA9IDE7XG4gICAgdGhpcy51cGdyYWRlcyA9IHsgZW56eW1lOiAxLCBzdG9tYXRhOiAxLCBncmFudW06IDEgfTtcblxuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5kYXlOdW1iZXIgPSAxO1xuICAgIHRoaXMuZGF5UHJvZ3Jlc3MgPSAwLjA4O1xuICAgIHRoaXMuc3VubGlnaHQgPSAwLjcyO1xuICAgIHRoaXMudGltZVBoYXNlID0gJ01vcm5pbmcnO1xuXG4gICAgdGhpcy53ZWF0aGVyID0gJ2NsZWFyJztcbiAgICB0aGlzLndlYXRoZXJUaW1lciA9IDA7XG4gICAgdGhpcy51cGNvbWluZ1dlYXRoZXIgPSAnY2xvdWRzJztcbiAgICB0aGlzLnVwY29taW5nSW4gPSAxMztcbiAgICB0aGlzLndlYXRoZXJTZXFJbmRleCA9IDA7XG4gICAgdGhpcy53YXJuZWRVcGNvbWluZyA9IGZhbHNlO1xuXG4gICAgdGhpcy5nbHVjb3NlUmF0ZSA9IDA7XG4gICAgdGhpcy5waG90b25Db29sZG93biA9IDA7XG4gICAgdGhpcy53YXRlckNvb2xkb3duID0gMDtcbiAgICB0aGlzLmVuZFJlYXNvbiA9ICcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICB0aGlzLmdsdWNvc2VBY2N1bSA9IDA7XG4gICAgdGhpcy5vMkFjY3VtID0gMDtcbiAgICB0aGlzLnNodXR0bGVBY2N1bSA9IDA7XG4gICAgdGhpcy5kZWh5ZHJhdGVUaW1lciA9IDA7XG4gICAgdGhpcy5zdGFydmVUaW1lciA9IDA7XG4gIH1cblxuICBwdWJsaWMgZ2V0IGFjdGl2ZUdyYW5hKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIENBTk9QWV9TVEFHRVNbdGhpcy5jYW5vcHlTdGFnZSAtIDFdPy5ncmFuYVVubG9ja2VkID8/IDE7XG4gIH1cblxuICBwdWJsaWMgc2V0U3RvbWF0YShzdGF0ZTogU3RvbWF0YVN0YXRlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RvbWF0YSA9PT0gc3RhdGUpIHJldHVybjtcbiAgICB0aGlzLnN0b21hdGEgPSBzdGF0ZTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc3RvbWF0YV9jaGFuZ2UnIH0pO1xuICB9XG5cbiAgcHVibGljIGN5Y2xlU3RvbWF0YSgpOiB2b2lkIHtcbiAgICBjb25zdCBvcmRlcjogU3RvbWF0YVN0YXRlW10gPSBbJ2Nsb3NlZCcsICdoYWxmJywgJ29wZW4nXTtcbiAgICBjb25zdCBuZXh0ID0gb3JkZXJbKG9yZGVyLmluZGV4T2YodGhpcy5zdG9tYXRhKSArIDEpICUgb3JkZXIubGVuZ3RoXTtcbiAgICB0aGlzLnNldFN0b21hdGEobmV4dCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclBob3RvbkJvb3N0KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMucGhvdG9uQ29vbGRvd24gPiAwIHx8IHRoaXMud2F0ZXIgPCAyKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5waG90b25Db29sZG93biA9IFBIT1RPTl9CT09TVF9DT09MRE9XTjtcbiAgICBjb25zdCBib29zdCA9IDExICsgdGhpcy5hY3RpdmVHcmFuYSAqIDMgKyAodGhpcy51cGdyYWRlcy5ncmFudW0gLSAxKSAqIDM7XG4gICAgdGhpcy53YXRlciA9IE1hdGgubWF4KDAsIHRoaXMud2F0ZXIgLSAxLjgpO1xuICAgIGNvbnN0IG92ZXJmbG93ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgKyBib29zdCAtIHRoaXMubWF4RW5lcmd5KTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKHRoaXMubWF4RW5lcmd5LCB0aGlzLmVuZXJneSArIGJvb3N0KTtcbiAgICB0aGlzLnNoaWVsZENoYXJnZSA9IE1hdGgubWluKDEwMCwgdGhpcy5zaGllbGRDaGFyZ2UgKyBvdmVyZmxvdyAqIDAuOSArIDUpO1xuICAgIHRoaXMubzJQcm9kdWNlZCArPSAzO1xuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdwaG90b25fYm9vc3QnLCBhbW91bnQ6IE1hdGgucm91bmQoYm9vc3QpIH0pO1xuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdvMl9idWJibGUnLCBhbW91bnQ6IDMgfSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclJvb3RQdW1wKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMud2F0ZXJDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLndhdGVyQ29vbGRvd24gPSBXQVRFUl9QVU1QX0NPT0xET1dOO1xuICAgIGNvbnN0IGdhaW4gPSAxNCArICh0aGlzLmNhbm9weVN0YWdlIC0gMSkgKiAxLjU7XG4gICAgdGhpcy53YXRlciA9IE1hdGgubWluKHRoaXMubWF4V2F0ZXIsIHRoaXMud2F0ZXIgKyBnYWluKTtcbiAgICB0aGlzLmVtaXQoeyB0eXBlOiAncm9vdF9wdW1wJywgYW1vdW50OiBNYXRoLnJvdW5kKGdhaW4pIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJSYWRpYW50U2hpZWxkKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc2hpZWxkQ2hhcmdlIDwgU0hJRUxEX01JTl9DSEFSR0UpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzcGVuZCA9IHRoaXMuc2hpZWxkQ2hhcmdlID49IDk1ID8gNzAgOiBTSElFTERfTUlOX0NIQVJHRTtcbiAgICB0aGlzLnNoaWVsZENoYXJnZSA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkQ2hhcmdlIC0gc3BlbmQpO1xuICAgIHRoaXMuc2hpZWxkQWN0aXZlVGltZXIgPSBTSElFTERfSU1NVU5JVFlfU0VDT05EUztcblxuICAgIC8vIERlZmxlY3QgYWN0aXZlIGhhemFyZCBzdG9ybXMgaW1tZWRpYXRlbHkhXG4gICAgbGV0IGJvbnVzID0gMDtcbiAgICBpZiAodGhpcy53ZWF0aGVyID09PSAnYWNpZF9yYWluJyB8fCB0aGlzLndlYXRoZXIgPT09ICdwb2xsZW5fc3Rvcm0nKSB7XG4gICAgICB0aGlzLndlYXRoZXIgPSAnY2xlYXInO1xuICAgICAgdGhpcy53ZWF0aGVyVGltZXIgPSAwO1xuICAgICAgYm9udXMgPSAxMCArIHRoaXMuY2Fub3B5U3RhZ2UgKiAyO1xuICAgICAgdGhpcy5nbHVjb3NlICs9IGJvbnVzO1xuICAgICAgdGhpcy50b3RhbEdsdWNvc2UgKz0gYm9udXM7XG4gICAgICB0aGlzLnZpdGFsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnZpdGFsaXR5ICsgOCk7XG4gICAgfVxuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdzaGllbGRfYnVyc3QnLCBhbW91bnQ6IGJvbnVzIH0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGJ1eVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2ZnID0gVVBHUkFERV9DT05GSUdTW2lkXTtcbiAgICBjb25zdCBjdXJyZW50ID0gdGhpcy51cGdyYWRlc1tpZF07XG4gICAgaWYgKGN1cnJlbnQgPj0gY2ZnLm1heExldmVsKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IGdldFVwZ3JhZGVDb3N0KGlkLCBjdXJyZW50KTtcbiAgICBpZiAodGhpcy5nbHVjb3NlIDwgY29zdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5nbHVjb3NlIC09IGNvc3Q7XG4gICAgdGhpcy51cGdyYWRlc1tpZF0gPSBjdXJyZW50ICsgMTtcbiAgICBpZiAoaWQgPT09ICdncmFudW0nKSB7XG4gICAgICB0aGlzLm1heEVuZXJneSA9IDEwMCArICh0aGlzLnVwZ3JhZGVzLmdyYW51bSAtIDEpICogMjA7XG4gICAgfVxuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICd1cGdyYWRlX2JvdWdodCcsIGFtb3VudDogdGhpcy51cGdyYWRlc1tpZF0gfSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZXhwYW5kQ2Fub3B5KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY2Fub3B5U3RhZ2UgPj0gTUFYX0NBTk9QWV9TVEFHRSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHN0YWdlQ2ZnID0gQ0FOT1BZX1NUQUdFU1t0aGlzLmNhbm9weVN0YWdlIC0gMV07XG4gICAgaWYgKHRoaXMuZ2x1Y29zZSA8IHN0YWdlQ2ZnLmV4cGFuZENvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuZ2x1Y29zZSAtPSBzdGFnZUNmZy5leHBhbmRDb3N0O1xuICAgIHRoaXMuY2Fub3B5U3RhZ2UgKz0gMTtcbiAgICB0aGlzLnZpdGFsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnZpdGFsaXR5ICsgMTgpO1xuICAgIHRoaXMud2F0ZXIgPSBNYXRoLm1pbih0aGlzLm1heFdhdGVyLCB0aGlzLndhdGVyICsgMTUpO1xuICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdjYW5vcHlfZXhwYW5kJywgc3RhZ2U6IHRoaXMuY2Fub3B5U3RhZ2UgfSk7XG5cbiAgICBpZiAodGhpcy5jYW5vcHlTdGFnZSA+PSBNQVhfQ0FOT1BZX1NUQUdFKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuZW5kUmVhc29uID0gJ0Z1bGwgUmFpbmZvcmVzdCBDYW5vcHkgQmxvb20gYWNoaWV2ZWQhJztcbiAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICd2aWN0b3J5Jywgc3RhZ2U6IHRoaXMuY2Fub3B5U3RhZ2UgfSk7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNldFdlYXRoZXIod2VhdGhlcjogV2VhdGhlclR5cGUsIGR1cmF0aW9uID0gMTQpOiB2b2lkIHtcbiAgICB0aGlzLndlYXRoZXIgPSB3ZWF0aGVyO1xuICAgIHRoaXMud2VhdGhlclRpbWVyID0gd2VhdGhlciA9PT0gJ2NsZWFyJyA/IDAgOiBkdXJhdGlvbjtcbiAgICB0aGlzLndhcm5lZFVwY29taW5nID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0KHsgdHlwZTogJ3dlYXRoZXJfc3RhcnQnLCB3ZWF0aGVyIH0pO1xuICB9XG5cbiAgcHVibGljIHN0ZXAocmF3RHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihNYXRoLm1heChyYXdEdCwgMCksIDAuMSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gQ29vbGRvd25zICYgYWN0aXZlIHRpbWVyc1xuICAgIHRoaXMucGhvdG9uQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnBob3RvbkNvb2xkb3duIC0gZHQpO1xuICAgIHRoaXMud2F0ZXJDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMud2F0ZXJDb29sZG93biAtIGR0KTtcbiAgICB0aGlzLnNoaWVsZEFjdGl2ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGllbGRBY3RpdmVUaW1lciAtIGR0KTtcblxuICAgIC8vIERheS90aW1lIGN5Y2xlXG4gICAgdGhpcy5kYXlQcm9ncmVzcyArPSBkdCAvIERBWV9DWUNMRV9TRUNPTkRTO1xuICAgIGlmICh0aGlzLmRheVByb2dyZXNzID49IDEpIHtcbiAgICAgIHRoaXMuZGF5UHJvZ3Jlc3MgLT0gMTtcbiAgICAgIHRoaXMuZGF5TnVtYmVyICs9IDE7XG4gICAgfVxuXG4gICAgLy8gRGl1cm5hbCBzdW5saWdodCBjdXJ2ZTogY2xvdWR5IG1vcm5pbmcgLT4gYnJpZ2h0IG1pZGRheS9hZnRlcm5vb24gLT4gc29mdGVyIGR1c2tcbiAgICBjb25zdCBzb2xhckN1cnZlID0gMC40MiArIDAuNTggKiBNYXRoLnNpbih0aGlzLmRheVByb2dyZXNzICogTWF0aC5QSSk7XG4gICAgaWYgKHRoaXMuZGF5UHJvZ3Jlc3MgPCAwLjI1KSB0aGlzLnRpbWVQaGFzZSA9ICdNb3JuaW5nJztcbiAgICBlbHNlIGlmICh0aGlzLmRheVByb2dyZXNzIDwgMC41OCkgdGhpcy50aW1lUGhhc2UgPSAnTWlkZGF5JztcbiAgICBlbHNlIGlmICh0aGlzLmRheVByb2dyZXNzIDwgMC44MikgdGhpcy50aW1lUGhhc2UgPSAnQWZ0ZXJub29uJztcbiAgICBlbHNlIHRoaXMudGltZVBoYXNlID0gJ0R1c2snO1xuXG4gICAgLy8gV2VhdGhlciBzY2hlZHVsZXJcbiAgICBpZiAodGhpcy53ZWF0aGVyICE9PSAnY2xlYXInKSB7XG4gICAgICB0aGlzLndlYXRoZXJUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLndlYXRoZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMud2VhdGhlciA9ICdjbGVhcic7XG4gICAgICAgIHRoaXMud2VhdGhlclRpbWVyID0gMDtcbiAgICAgICAgdGhpcy51cGNvbWluZ1dlYXRoZXIgPVxuICAgICAgICAgIFdFQVRIRVJfU0VRVUVOQ0VbdGhpcy53ZWF0aGVyU2VxSW5kZXggJSBXRUFUSEVSX1NFUVVFTkNFLmxlbmd0aF07XG4gICAgICAgIHRoaXMud2VhdGhlclNlcUluZGV4ICs9IDE7XG4gICAgICAgIHRoaXMudXBjb21pbmdJbiA9IDExICsgTWF0aC5tYXgoMCwgNCAtIHRoaXMuY2Fub3B5U3RhZ2UpO1xuICAgICAgICB0aGlzLndhcm5lZFVwY29taW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnVwY29taW5nV2VhdGhlcikge1xuICAgICAgdGhpcy51cGNvbWluZ0luIC09IGR0O1xuICAgICAgaWYgKHRoaXMudXBjb21pbmdJbiA8PSA0LjAgJiYgIXRoaXMud2FybmVkVXBjb21pbmcpIHtcbiAgICAgICAgdGhpcy53YXJuZWRVcGNvbWluZyA9IHRydWU7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICd3ZWF0aGVyX3dhcm4nLCB3ZWF0aGVyOiB0aGlzLnVwY29taW5nV2VhdGhlciB9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVwY29taW5nSW4gPD0gMCkge1xuICAgICAgICBjb25zdCBuZXh0VyA9IHRoaXMudXBjb21pbmdXZWF0aGVyO1xuICAgICAgICB0aGlzLnVwY29taW5nV2VhdGhlciA9IG51bGw7XG4gICAgICAgIHRoaXMuc2V0V2VhdGhlcihuZXh0VywgbmV4dFcgPT09ICdkcm91Z2h0JyA/IDEyIDogMTMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHdNZXRhID0gV0VBVEhFUl9NRVRBW3RoaXMud2VhdGhlcl07XG4gICAgY29uc3Qgc2hpZWxkZWQgPSB0aGlzLnNoaWVsZEFjdGl2ZVRpbWVyID4gMDtcbiAgICBjb25zdCBlZmZlY3RpdmVDbzJNdWx0ID0gc2hpZWxkZWQgPyAxLjAgOiB3TWV0YS5jbzJNdWx0O1xuICAgIGNvbnN0IGVmZmVjdGl2ZUxpZ2h0ID0gTWF0aC5tYXgoMC4xOCwgTWF0aC5taW4oMS4wLCBzb2xhckN1cnZlICogd01ldGEubGlnaHRNdWx0KSk7XG4gICAgdGhpcy5zdW5saWdodCA9IGVmZmVjdGl2ZUxpZ2h0O1xuXG4gICAgLy8gMS4gV2F0ZXIgKEgyTykgQmFsYW5jZTogUm9vdCB1cHRha2UgdnMgU3RvbWF0YSB0cmFuc3BpcmF0aW9uICYgcGhvdG9seXNpc1xuICAgIGNvbnN0IHJvb3RVcHRha2UgPSA0LjIgKyAodGhpcy5jYW5vcHlTdGFnZSAtIDEpICogMC40NTtcbiAgICBjb25zdCBzdG9tYUZhY3RvciA9XG4gICAgICB0aGlzLnN0b21hdGEgPT09ICdjbG9zZWQnID8gMC4wOCA6IHRoaXMuc3RvbWF0YSA9PT0gJ2hhbGYnID8gMC41MiA6IDEuMDtcbiAgICBjb25zdCBzZWFsUmVkdWN0aW9uID0gMSAtICh0aGlzLnVwZ3JhZGVzLnN0b21hdGEgLSAxKSAqIDAuMTQ7XG4gICAgY29uc3QgbWlkZGF5SGVhdE11bHQgPSB0aGlzLnRpbWVQaGFzZSA9PT0gJ01pZGRheScgPyAxLjI1IDogMS4wO1xuICAgIGNvbnN0IHRyYW5zcGlyYXRpb24gPVxuICAgICAgc3RvbWFGYWN0b3IgKlxuICAgICAgNi40ICpcbiAgICAgIHdNZXRhLnRyYW5zcGlyYXRpb25NdWx0ICpcbiAgICAgIG1pZGRheUhlYXRNdWx0ICpcbiAgICAgIE1hdGgubWF4KDAuMzgsIHNlYWxSZWR1Y3Rpb24pO1xuXG4gICAgLy8gMi4gU3RhZ2UgMTogTGlnaHQtRGVwZW5kZW50IFJlYWN0aW9ucyAoVGh5bGFrb2lkIEdyYW5hKVxuICAgIGNvbnN0IGdyYW51bVBvd2VyID1cbiAgICAgIHRoaXMuYWN0aXZlR3JhbmEgKiAoMSArICh0aGlzLnVwZ3JhZGVzLmdyYW51bSAtIDEpICogMC4yOCk7XG4gICAgY29uc3QgaGFzV2F0ZXIgPSB0aGlzLndhdGVyID4gMC41O1xuICAgIGNvbnN0IHBob3RvbHlzaXNXYXRlclVzZSA9IGhhc1dhdGVyID8gZWZmZWN0aXZlTGlnaHQgKiBncmFudW1Qb3dlciAqIDAuODUgOiAwO1xuICAgIGNvbnN0IGVuZXJneUdlbmVyYXRlZCA9IGhhc1dhdGVyID8gZWZmZWN0aXZlTGlnaHQgKiBncmFudW1Qb3dlciAqIDcuOCA6IDA7XG5cbiAgICB0aGlzLndhdGVyID0gTWF0aC5tYXgoXG4gICAgICAwLFxuICAgICAgTWF0aC5taW4odGhpcy5tYXhXYXRlciwgdGhpcy53YXRlciArIChyb290VXB0YWtlIC0gdHJhbnNwaXJhdGlvbiAtIHBob3RvbHlzaXNXYXRlclVzZSkgKiBkdClcbiAgICApO1xuXG4gICAgLy8gQ2hhcmdlIEFUUC9OQURQSCBhbmQgb3ZlcmZsb3cgaW50byBSYWRpYW50IFNoaWVsZFxuICAgIGNvbnN0IHByZXZFbmVyZ3kgPSB0aGlzLmVuZXJneTtcbiAgICBjb25zdCBuZXdFbmVyZ3kgPSBwcmV2RW5lcmd5ICsgZW5lcmd5R2VuZXJhdGVkICogZHQ7XG4gICAgaWYgKG5ld0VuZXJneSA+IHRoaXMubWF4RW5lcmd5KSB7XG4gICAgICBjb25zdCBvdmVyZmxvdyA9IG5ld0VuZXJneSAtIHRoaXMubWF4RW5lcmd5O1xuICAgICAgdGhpcy5zaGllbGRDaGFyZ2UgPSBNYXRoLm1pbigxMDAsIHRoaXMuc2hpZWxkQ2hhcmdlICsgb3ZlcmZsb3cgKiAxLjM1KTtcbiAgICAgIHRoaXMuZW5lcmd5ID0gdGhpcy5tYXhFbmVyZ3k7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW5lcmd5ID0gbmV3RW5lcmd5O1xuICAgICAgaWYgKHRoaXMuZW5lcmd5ID4gdGhpcy5tYXhFbmVyZ3kgKiAwLjcyKSB7XG4gICAgICAgIHRoaXMuc2hpZWxkQ2hhcmdlID0gTWF0aC5taW4oMTAwLCB0aGlzLnNoaWVsZENoYXJnZSArIGVmZmVjdGl2ZUxpZ2h0ICogMi40ICogZHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE8yIG94eWdlbiByZWxlYXNlIHByb3BvcnRpb25hbCB0byBsaWdodC1kZXBlbmRlbnQgd2F0ZXIgc3BsaXR0aW5nXG4gICAgaWYgKGVuZXJneUdlbmVyYXRlZCA+IDAuNSkge1xuICAgICAgdGhpcy5vMkFjY3VtICs9IGVuZXJneUdlbmVyYXRlZCAqIDAuMjQgKiBkdDtcbiAgICAgIGlmICh0aGlzLm8yQWNjdW0gPj0gMSkge1xuICAgICAgICBjb25zdCB3aG9sZSA9IE1hdGguZmxvb3IodGhpcy5vMkFjY3VtKTtcbiAgICAgICAgdGhpcy5vMkFjY3VtIC09IHdob2xlO1xuICAgICAgICB0aGlzLm8yUHJvZHVjZWQgKz0gd2hvbGU7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdvMl9idWJibGUnLCBhbW91bnQ6IHdob2xlIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIENPMiBJbnRha2UgdGhyb3VnaCBTdG9tYXRhXG4gICAgY29uc3QgY28ySW5mbG93ID1cbiAgICAgICh0aGlzLnN0b21hdGEgPT09ICdjbG9zZWQnID8gMCA6IHRoaXMuc3RvbWF0YSA9PT0gJ2hhbGYnID8gNi4yIDogMTIuNikgKlxuICAgICAgZWZmZWN0aXZlQ28yTXVsdDtcbiAgICB0aGlzLmNvMiA9IE1hdGgubWluKHRoaXMubWF4Q28yLCB0aGlzLmNvMiArIGNvMkluZmxvdyAqIGR0KTtcblxuICAgIC8vIDQuIFN0YWdlIDI6IENhbHZpbiBDeWNsZSAoU3Ryb21hKSBcdTIwMTQgZml4ZXMgQ08yIHVzaW5nIEFUUC9OQURQSCBpbnRvIEdsdWNvc2VcbiAgICBjb25zdCBlbnp5bWVNdWx0ID0gMSArICh0aGlzLnVwZ3JhZGVzLmVuenltZSAtIDEpICogMC4zNDtcbiAgICBjb25zdCBjYWx2aW5DYXBhY2l0eSA9ICg0LjYgKyAodGhpcy5jYW5vcHlTdGFnZSAtIDEpICogMS4xKSAqIGVuenltZU11bHQ7XG4gICAgY29uc3QgY2FuRml4ID0gdGhpcy5lbmVyZ3kgPiAzICYmIHRoaXMuY28yID4gMjtcbiAgICBsZXQgZ2x1Y29zZVByb2R1Y2VkUmF0ZSA9IDA7XG5cbiAgICBpZiAoY2FuRml4KSB7XG4gICAgICBjb25zdCByYXRlU2NhbGUgPSBNYXRoLm1pbigxLCB0aGlzLmVuZXJneSAvIDE0LCB0aGlzLmNvMiAvIDE0KTtcbiAgICAgIGNvbnN0IGZpeFJhdGUgPSBjYWx2aW5DYXBhY2l0eSAqIHJhdGVTY2FsZTtcbiAgICAgIGNvbnN0IGVuZXJneVVzZSA9IGZpeFJhdGUgKiAxLjMyO1xuICAgICAgY29uc3QgY28yVXNlID0gZml4UmF0ZSAqIDEuMTg7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gZW5lcmd5VXNlICogZHQpO1xuICAgICAgdGhpcy5jbzIgPSBNYXRoLm1heCgwLCB0aGlzLmNvMiAtIGNvMlVzZSAqIGR0KTtcblxuICAgICAgZ2x1Y29zZVByb2R1Y2VkUmF0ZSA9IGZpeFJhdGUgKiAwLjY4O1xuICAgICAgdGhpcy5nbHVjb3NlICs9IGdsdWNvc2VQcm9kdWNlZFJhdGUgKiBkdDtcbiAgICAgIHRoaXMudG90YWxHbHVjb3NlICs9IGdsdWNvc2VQcm9kdWNlZFJhdGUgKiBkdDtcblxuICAgICAgdGhpcy5nbHVjb3NlQWNjdW0gKz0gZ2x1Y29zZVByb2R1Y2VkUmF0ZSAqIGR0O1xuICAgICAgaWYgKHRoaXMuZ2x1Y29zZUFjY3VtID49IDIuNSkge1xuICAgICAgICB0aGlzLmdsdWNvc2VBY2N1bSAtPSAyLjU7XG4gICAgICAgIHRoaXMuZW1pdCh7IHR5cGU6ICdnbHVjb3NlX21hZGUnLCBhbW91bnQ6IDEgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2h1dHRsZUFjY3VtICs9IGZpeFJhdGUgKiBkdDtcbiAgICAgIGlmICh0aGlzLnNodXR0bGVBY2N1bSA+PSAzLjIpIHtcbiAgICAgICAgdGhpcy5zaHV0dGxlQWNjdW0gLT0gMy4yO1xuICAgICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnc2h1dHRsZV9sYXVuY2gnIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZ2x1Y29zZVJhdGUgPSBnbHVjb3NlUHJvZHVjZWRSYXRlO1xuXG4gICAgLy8gNS4gVHJlZSBWaXRhbGl0eSwgSGF6YXJkcyAmIExvc3MgQ2hlY2tzXG4gICAgbGV0IHZpdGFsaXR5RGVsdGEgPSAwO1xuXG4gICAgLy8gRGVoeWRyYXRpb24gY2hlY2tcbiAgICBpZiAodGhpcy53YXRlciA8PSAxLjApIHtcbiAgICAgIHRoaXMuZGVoeWRyYXRlVGltZXIgKz0gZHQ7XG4gICAgICB2aXRhbGl0eURlbHRhIC09IDUuNSArIE1hdGgubWluKDQsIHRoaXMuZGVoeWRyYXRlVGltZXIgKiAwLjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRlaHlkcmF0ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5kZWh5ZHJhdGVUaW1lciAtIGR0ICogMik7XG4gICAgfVxuXG4gICAgLy8gSGF6YXJkIGRhbWFnZSAoQWNpZCBSYWluIC8gUG9sbGVuIFN0b3JtIHdoZW4gbm90IHNoaWVsZGVkKVxuICAgIGlmICghc2hpZWxkZWQgJiYgd01ldGEuaGF6YXJkRGFtYWdlID4gMCkge1xuICAgICAgdml0YWxpdHlEZWx0YSAtPSB3TWV0YS5oYXphcmREYW1hZ2U7XG4gICAgfVxuXG4gICAgLy8gTWV0YWJvbGljIHN0YXJ2YXRpb24gY2hlY2sgKHN0YWxsZWQgQ2FsdmluIEN5Y2xlICsgemVybyBnbHVjb3NlIHJlc2VydmUpXG4gICAgaWYgKGdsdWNvc2VQcm9kdWNlZFJhdGUgPCAwLjI1ICYmIHRoaXMuZ2x1Y29zZSA8IDEpIHtcbiAgICAgIHRoaXMuc3RhcnZlVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zdGFydmVUaW1lciA+IDMuNSkge1xuICAgICAgICB2aXRhbGl0eURlbHRhIC09IDMuMjtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFydmVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc3RhcnZlVGltZXIgLSBkdCAqIDIpO1xuICAgIH1cblxuICAgIC8vIEhlYWx0aHkgcmVjb3Zlcnkgd2hlbiBhY3RpdmVseSBwaG90b3N5bnRoZXNpemluZyB3aXRoIGFkZXF1YXRlIHdhdGVyXG4gICAgaWYgKHZpdGFsaXR5RGVsdGEgPj0gMCAmJiBnbHVjb3NlUHJvZHVjZWRSYXRlID4gMS4yICYmIHRoaXMud2F0ZXIgPiAyMikge1xuICAgICAgdml0YWxpdHlEZWx0YSArPSAxLjY7XG4gICAgfVxuXG4gICAgdGhpcy52aXRhbGl0eSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy52aXRhbGl0eSArIHZpdGFsaXR5RGVsdGEgKiBkdCkpO1xuXG4gICAgaWYgKHRoaXMudml0YWxpdHkgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgaWYgKHRoaXMud2F0ZXIgPD0gMikge1xuICAgICAgICB0aGlzLmVuZFJlYXNvbiA9ICdEZWh5ZHJhdGlvbiBcdTIwMTQgQ2xvc2UgU3RvbWF0YSBkdXJpbmcgTWlkZGF5IERyb3VnaHQgdG8gY29uc2VydmUgSFx1MjA4Mk8hJztcbiAgICAgIH0gZWxzZSBpZiAodGhpcy53ZWF0aGVyID09PSAnYWNpZF9yYWluJykge1xuICAgICAgICB0aGlzLmVuZFJlYXNvbiA9ICdBY2lkIFJhaW4gRGFtYWdlIFx1MjAxNCBGaXJlIFJhZGlhbnQgU2hpZWxkIChGKSB0byBkZWZsZWN0IGFjaWQgc3F1YWxscyEnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbmRSZWFzb24gPSAnTWV0YWJvbGljIENvbGxhcHNlIFx1MjAxNCBLZWVwIENPXHUyMDgyIGFuZCBBVFAvTkFEUEggZmxvd2luZyB0byB0aGUgQ2FsdmluIEN5Y2xlISc7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoeyB0eXBlOiAnZ2FtZW92ZXInLCByZWFzb246IHRoaXMuZW5kUmVhc29uIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBGYWN0b3J5U25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGguZmxvb3IodGhpcy50b3RhbEdsdWNvc2UgKiAxMCArIHRoaXMubzJQcm9kdWNlZCAqIDIgKyAodGhpcy5jYW5vcHlTdGFnZSAtIDEpICogMjUwKSxcbiAgICAgIGxpdmVzOiBNYXRoLmNlaWwodGhpcy52aXRhbGl0eSAvIDM0KSxcbiAgICAgIHdhdGVyOiB0aGlzLndhdGVyLFxuICAgICAgbWF4V2F0ZXI6IHRoaXMubWF4V2F0ZXIsXG4gICAgICBjbzI6IHRoaXMuY28yLFxuICAgICAgbWF4Q28yOiB0aGlzLm1heENvMixcbiAgICAgIGVuZXJneTogdGhpcy5lbmVyZ3ksXG4gICAgICBtYXhFbmVyZ3k6IHRoaXMubWF4RW5lcmd5LFxuICAgICAgZ2x1Y29zZTogdGhpcy5nbHVjb3NlLFxuICAgICAgdG90YWxHbHVjb3NlOiB0aGlzLnRvdGFsR2x1Y29zZSxcbiAgICAgIG8yUHJvZHVjZWQ6IHRoaXMubzJQcm9kdWNlZCxcbiAgICAgIHZpdGFsaXR5OiB0aGlzLnZpdGFsaXR5LFxuICAgICAgc2hpZWxkQ2hhcmdlOiB0aGlzLnNoaWVsZENoYXJnZSxcbiAgICAgIHNoaWVsZEFjdGl2ZVRpbWVyOiB0aGlzLnNoaWVsZEFjdGl2ZVRpbWVyLFxuICAgICAgc3RvbWF0YTogdGhpcy5zdG9tYXRhLFxuICAgICAgY2Fub3B5U3RhZ2U6IHRoaXMuY2Fub3B5U3RhZ2UsXG4gICAgICBtYXhDYW5vcHlTdGFnZTogTUFYX0NBTk9QWV9TVEFHRSxcbiAgICAgIGFjdGl2ZUdyYW5hOiB0aGlzLmFjdGl2ZUdyYW5hLFxuICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgICAgc3VubGlnaHQ6IHRoaXMuc3VubGlnaHQsXG4gICAgICBkYXlOdW1iZXI6IHRoaXMuZGF5TnVtYmVyLFxuICAgICAgZGF5UHJvZ3Jlc3M6IHRoaXMuZGF5UHJvZ3Jlc3MsXG4gICAgICB0aW1lUGhhc2U6IHRoaXMudGltZVBoYXNlLFxuICAgICAgd2VhdGhlcjogdGhpcy53ZWF0aGVyLFxuICAgICAgd2VhdGhlclRpbWVyOiB0aGlzLndlYXRoZXJUaW1lcixcbiAgICAgIHVwY29taW5nV2VhdGhlcjogdGhpcy51cGNvbWluZ1dlYXRoZXIsXG4gICAgICB1cGNvbWluZ0luOiB0aGlzLnVwY29taW5nSW4sXG4gICAgICBnbHVjb3NlUmF0ZTogdGhpcy5nbHVjb3NlUmF0ZSxcbiAgICAgIHBob3RvbkNvb2xkb3duOiB0aGlzLnBob3RvbkNvb2xkb3duLFxuICAgICAgd2F0ZXJDb29sZG93bjogdGhpcy53YXRlckNvb2xkb3duLFxuICAgICAgZW5kUmVhc29uOiB0aGlzLmVuZFJlYXNvbixcbiAgICAgIGVsYXBzZWQ6IHRoaXMuZWxhcHNlZCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzdG9tYXRhOiB0aGlzLnN0b21hdGEsXG4gICAgICAgIGNhbm9weVN0YWdlOiB0aGlzLmNhbm9weVN0YWdlLFxuICAgICAgICB2aXRhbGl0eTogTWF0aC5yb3VuZCh0aGlzLnZpdGFsaXR5KSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxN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QUNBLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUFBLE1BQzlCO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFFBQVE7QUFDTixZQUFJLE1BQU07QUFDVixZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsVUFBVTtBQUNSLFlBQUksUUFBUTtBQUNaLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUFBLE1BQzlCO0FBQUEsTUFDQSxXQUFXLE9BQXFCO0FBQzlCLFlBQUksV0FBVyxLQUFLO0FBQ3BCLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUFBLE1BQzlCO0FBQUEsTUFDQSxxQkFBcUI7QUFDbkIsY0FBTSxLQUFLLElBQUksbUJBQW1CO0FBQ2xDLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUM1QixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0Esa0JBQWtCO0FBQ2hCLGNBQU0sS0FBSyxJQUFJLGdCQUFnQjtBQUMvQixZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFDNUIsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLHVCQUF1QjtBQUNyQixjQUFNLEtBQUssSUFBSSxxQkFBcUI7QUFDcEMsWUFBSSxPQUFPLElBQUksWUFBWSxDQUFDO0FBQzVCLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxXQUFXLElBQWU7QUFDeEIsY0FBTSxLQUFLLElBQUksV0FBVyxFQUFFO0FBQzVCLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUM1QixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsZUFBZTtBQUNiLGNBQU0sS0FBSyxJQUFJLGFBQWE7QUFDNUIsWUFBSSxPQUFPLElBQUksWUFBWSxDQUFDO0FBQzVCLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxXQUFXLFNBQXNCLFdBQVcsSUFBSTtBQUM5QyxZQUFJLFdBQVcsU0FBUyxRQUFRO0FBQ2hDLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUNkLFFBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUM1QiwwQkFBc0IsUUFBUTtBQUFBLEVBQ2hDO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
