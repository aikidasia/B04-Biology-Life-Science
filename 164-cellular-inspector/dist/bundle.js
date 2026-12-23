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

  // ../tmp/pf-build-phaser-shim-BV1Xs4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-BV1Xs4/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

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
  var LabAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "cellular_inspector_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preloadBgm() {
      if (this.bgmLoaded) return;
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/microscopy_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      } else if (!this.bgmLoaded) {
        void this.preloadBgm().then(() => {
          if (this.bgmLoaded && !this.bgmStarted) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
          }
        });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
      }
      return muted;
    }
    getSfxBus() {
      if (this.manager.isMuted()) return null;
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playTone(freqStart, freqEnd, duration, type, volume, delay = 0) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playNoise(duration, filterFreq, volume, delay = 0) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime + delay;
      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / bufferSize * 3.5);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(2, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(now);
      src.stop(now + duration + 0.02);
    }
    playScan() {
      this.playTone(520, 780, 0.14, "sine", 0.14);
      this.playTone(1040, 1180, 0.1, "triangle", 0.08, 0.05);
    }
    playApprove() {
      this.playTone(440, 554, 0.11, "sine", 0.18, 0);
      this.playTone(659, 880, 0.18, "triangle", 0.16, 0.07);
    }
    playApoptosis() {
      this.playTone(620, 180, 0.22, "sawtooth", 0.11, 0);
      this.playNoise(0.24, 1400, 0.18, 0.02);
      this.playTone(320, 480, 0.16, "sine", 0.14, 0.15);
    }
    playRepair() {
      this.playTone(392, 523, 0.12, "sine", 0.15, 0);
      this.playTone(523, 659, 0.12, "sine", 0.15, 0.08);
      this.playTone(659, 1046, 0.2, "triangle", 0.16, 0.16);
    }
    playGrab() {
      this.playTone(340, 460, 0.07, "sine", 0.12);
    }
    playEquatorSnap() {
      this.playTone(587, 880, 0.12, "triangle", 0.18, 0);
      this.playTone(1174, 1318, 0.09, "sine", 0.1, 0.04);
    }
    playSpindleAttach(comboIndex) {
      const base = 440 * Math.pow(1.09, Math.min(comboIndex, 10));
      this.playTone(base, base * 1.25, 0.11, "triangle", 0.17, 0);
      this.playTone(base * 2, base * 2.1, 0.08, "sine", 0.09, 0.03);
    }
    playAnaphasePull() {
      this.playTone(220, 560, 0.35, "sine", 0.16, 0);
      this.playNoise(0.32, 900, 0.12, 0);
      this.playTone(440, 660, 0.28, "triangle", 0.12, 0.12);
    }
    playCytokinesisPop() {
      this.playTone(330, 660, 0.14, "sine", 0.2, 0);
      this.playTone(523, 784, 0.16, "triangle", 0.18, 0.08);
      this.playTone(784, 1046, 0.24, "sine", 0.18, 0.16);
    }
    playWarningAlarm() {
      this.playTone(260, 190, 0.16, "sawtooth", 0.18, 0);
      this.playTone(230, 150, 0.22, "sawtooth", 0.2, 0.14);
    }
    playUpgrade() {
      this.playTone(523, 659, 0.1, "triangle", 0.16, 0);
      this.playTone(659, 784, 0.1, "triangle", 0.16, 0.07);
      this.playTone(784, 1046, 0.2, "sine", 0.18, 0.14);
    }
    playWaveClear() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => {
        this.playTone(n, n * 1.02, 0.18, "triangle", 0.15, i * 0.08);
      });
    }
    playVictory() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((n, i) => {
        this.playTone(n, n * 1.01, 0.28, "triangle", 0.17, i * 0.1);
      });
    }
    playGameOver() {
      const notes = [330, 293, 246, 196];
      notes.forEach((n, i) => {
        this.playTone(n, n * 0.96, 0.28, "sawtooth", 0.13, i * 0.13);
      });
    }
    playClick() {
      this.playTone(680, 520, 0.05, "sine", 0.1);
    }
  };
  var labAudio = new LabAudio();

  // src/storage.ts
  var STORAGE_KEY = "cellular_inspector_record_v1";
  var DEFAULT_RECORD = {
    highScore: 0,
    bestTimeSec: 0,
    wins: 0
  };
  var cachedRecord = { ...DEFAULT_RECORD };
  function getCachedRecord() {
    return cachedRecord;
  }
  async function hydrateRecord() {
    try {
      const raw = await loadState(STORAGE_KEY, DEFAULT_RECORD);
      cachedRecord = {
        highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        bestTimeSec: Number.isFinite(raw?.bestTimeSec) ? Math.max(0, Number(raw.bestTimeSec)) : 0,
        wins: Number.isFinite(raw?.wins) ? Math.max(0, Number(raw.wins)) : 0
      };
    } catch {
      cachedRecord = { ...DEFAULT_RECORD };
    }
    return cachedRecord;
  }
  async function recordRunOutcome(score, won, elapsedSec) {
    const next = {
      highScore: Math.max(cachedRecord.highScore, Math.round(score)),
      bestTimeSec: won && elapsedSec > 0 ? cachedRecord.bestTimeSec > 0 ? Math.min(cachedRecord.bestTimeSec, Math.round(elapsedSec)) : Math.round(elapsedSec) : cachedRecord.bestTimeSec,
      wins: cachedRecord.wins + (won ? 1 : 0)
    };
    cachedRecord = next;
    try {
      await saveState(STORAGE_KEY, next);
    } catch {
    }
    return next;
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      this.load.image("microscope_bg", "assets/backgrounds/microscope_bg.png");
      this.load.image("cell_healthy", "assets/sprites/cell_healthy.png");
      this.load.image("cell_damaged", "assets/sprites/cell_damaged.png");
      this.load.image("chromatid_healthy", "assets/sprites/chromatid_healthy.png");
      this.load.image("chromatid_damaged", "assets/sprites/chromatid_damaged.png");
      this.load.image("chromatid_half", "assets/sprites/chromatid_half.png");
      this.load.image("centrosome", "assets/sprites/centrosome.png");
      this.load.image("fibroblast", "assets/sprites/fibroblast.png");
    }
    create() {
      void labAudio.preloadBgm();
      const waitFonts = document.fonts?.ready ? Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200))
      ]) : Promise.resolve();
      void Promise.all([waitFonts, hydrateRecord()]).then(() => {
        if (this.scene && this.scene.isActive("BootScene")) {
          this.scene.start("TitleScene");
        }
      });
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/config.ts
  var COLORS = {
    bgDeep: 330260,
    panelBg: 595238,
    panelBorder: 1985899,
    cyan: 2287871,
    teal: 1096065,
    emerald: 3473290,
    magenta: 16727784,
    magentaSoft: 16020150,
    amber: 16756768,
    crimson: 16726876,
    gold: 16765286,
    white: 15661311,
    mutedText: 9417417
  };
  var PHASE_ORDER = [
    { id: "interphase", code: "S/G2", label: "S/G2 CHECKPOINT" },
    { id: "prophase", code: "P", label: "PROPHASE" },
    { id: "metaphase", code: "M", label: "METAPHASE" },
    { id: "anaphase", code: "A", label: "ANAPHASE" },
    { id: "telophase", code: "T", label: "TELOPHASE" },
    { id: "cytokinesis", code: "C", label: "CYTOKINESIS" }
  ];
  var WAVES = [
    {
      wave: 1,
      title: "STAGE 1: SURFACE ABRASION",
      minHealing: 0,
      maxHealing: 25,
      chromatidCount: 2,
      damageChance: 0.35,
      subtleDamageChance: 0,
      turnTimeSec: 28,
      driftSpeed: 8,
      healPerCell: 10
    },
    {
      wave: 2,
      title: "STAGE 2: EPIDERMAL BREACH",
      minHealing: 25,
      maxHealing: 50,
      chromatidCount: 3,
      damageChance: 0.4,
      subtleDamageChance: 0.3,
      turnTimeSec: 24,
      driftSpeed: 15,
      healPerCell: 9
    },
    {
      wave: 3,
      title: "STAGE 3: DERMAL REPAIR",
      minHealing: 50,
      maxHealing: 75,
      chromatidCount: 3,
      damageChance: 0.45,
      subtleDamageChance: 0.55,
      turnTimeSec: 21,
      driftSpeed: 22,
      healPerCell: 9
    },
    {
      wave: 4,
      title: "STAGE 4: DEEP TISSUE CLOSURE",
      minHealing: 75,
      maxHealing: 100,
      chromatidCount: 4,
      damageChance: 0.5,
      subtleDamageChance: 0.7,
      turnTimeSec: 19,
      driftSpeed: 28,
      healPerCell: 10
    }
  ];
  var UPGRADES = [
    {
      id: "fibroblast",
      name: "Fibroblast",
      shortDesc: "Auto-aligns DNA",
      baseCost: 30,
      costStep: 25,
      maxLevel: 3,
      accentColor: COLORS.gold
    },
    {
      id: "spindle",
      name: "Spindle Lock",
      shortDesc: "Auto-cables + snap",
      baseCost: 25,
      costStep: 20,
      maxLevel: 3,
      accentColor: COLORS.emerald
    },
    {
      id: "proliferation",
      name: "Proliferate",
      shortDesc: "+25% heal & score",
      baseCost: 35,
      costStep: 30,
      maxLevel: 3,
      accentColor: COLORS.cyan
    },
    {
      id: "scarring",
      name: "Scar Seal",
      shortDesc: "+12% heal / +6% risk",
      baseCost: 20,
      costStep: 10,
      maxLevel: 0,
      accentColor: COLORS.amber
    }
  ];
  var BALANCE = {
    startingEnergy: 30,
    repairEnergyCost: 20,
    haltHealthyPenaltyEnergy: 10,
    haltDamagedRewardEnergy: 18,
    haltDamagedRewardScore: 150,
    cleanDivisionRewardEnergy: 22,
    cleanDivisionBaseScore: 250,
    perfectBonusScore: 100,
    damagedApprovedTumorSpike: 20,
    brokenDivisionBaseTumorSpike: 14,
    brokenDivisionPerErrorTumorSpike: 7,
    timeoutTumorSpike: 12,
    maxMultiplier: 4,
    multiplierStep: 0.25,
    scarHealAmount: 12,
    scarTumorRisk: 6
  };

  // src/stateBridge.ts
  var sharedState = {
    screen: "title",
    score: 0,
    highScore: 0,
    lives: 100,
    woundHealing: 0,
    tumorRisk: 0,
    energy: 30,
    multiplier: 1,
    wave: 1,
    phase: "interphase",
    cellDamaged: false,
    alignedCount: 0,
    attachedCount: 0,
    totalChromatids: 2,
    muted: false,
    player: { x: 0, y: 0 }
  };
  function updateGlobalScreen(screen) {
    sharedState.screen = screen;
    sharedState.highScore = Math.max(sharedState.highScore, getCachedRecord().highScore);
    sharedState.muted = labAudio.isMuted();
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    reticleGfx;
    specimens = [];
    uiContainer;
    startBtnBg;
    startBtnHit;
    startBtnText;
    titleText;
    subtitleText;
    descText;
    bestText;
    hintText;
    badgeGfx;
    starting = false;
    elapsed = 0;
    constructor() {
      super("TitleScene");
    }
    init() {
      this.starting = false;
      this.elapsed = 0;
      this.specimens = [];
    }
    create() {
      updateGlobalScreen("title");
      this.cameras.main.setBackgroundColor(COLORS.bgDeep);
      this.bg = this.add.image(0, 0, "microscope_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.reticleGfx = this.add.graphics().setDepth(1);
      const specs = [
        { key: "cell_healthy", x: 0.16, y: 0.28, scale: 0.36, vx: 6, vy: 4, rot: 0.08 },
        { key: "cell_healthy", x: 0.84, y: 0.72, scale: 0.42, vx: -5, vy: -4, rot: -0.06 },
        { key: "cell_damaged", x: 0.82, y: 0.24, scale: 0.28, vx: -7, vy: 5, rot: 0.12 },
        { key: "chromatid_healthy", x: 0.22, y: 0.72, scale: 0.38, vx: 8, vy: -6, rot: 0.35 },
        { key: "centrosome", x: 0.76, y: 0.5, scale: 0.28, vx: -4, vy: 6, rot: 0.5 },
        { key: "fibroblast", x: 0.15, y: 0.52, scale: 0.34, vx: 9, vy: 3, rot: -0.15 }
      ];
      const w = this.scale.width;
      const h = this.scale.height;
      specs.forEach((s, idx) => {
        const img = this.add.image(w * s.x, h * s.y, s.key).setScale(s.scale).setAlpha(s.key.startsWith("cell") ? 0.52 : 0.72).setDepth(2);
        this.specimens.push({
          sprite: img,
          vx: s.vx,
          vy: s.vy,
          rotSpeed: s.rot,
          baseScale: s.scale,
          pulseOffset: idx * 1.1
        });
      });
      this.uiContainer = this.add.container(0, 0).setDepth(10);
      this.badgeGfx = this.add.graphics();
      this.uiContainer.add(this.badgeGfx);
      this.titleText = this.add.text(0, -100, "CELLULAR INSPECTOR", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "54px",
        fontStyle: "700",
        color: "#eef8ff",
        stroke: "#04121f",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, -48, "MITOSIS QUALITY CONTROL  \u2022  SCRAPED KNEE REPAIR", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "17px",
        fontStyle: "700",
        color: "#22e8ff",
        letterSpacing: 2
      }).setOrigin(0.5);
      this.descText = this.add.text(
        0,
        6,
        "Inspect S/G2 DNA checkpoints, halt mutated cells before tumors form,\nalign sister chromatids on the metaphase equator, and guide clean mitosis.",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "16px",
          color: "#bfd8ea",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      this.startBtnBg = this.add.graphics();
      this.startBtnText = this.add.text(0, 96, "START INSPECTION", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "22px",
        fontStyle: "700",
        color: "#04121f"
      }).setOrigin(0.5);
      this.startBtnHit = this.add.zone(0, 96, 284, 58).setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.drawStartButton(false);
      this.startBtnHit.on("pointerover", () => this.drawStartButton(true));
      this.startBtnHit.on("pointerout", () => this.drawStartButton(false));
      this.startBtnHit.on("pointerdown", () => this.launchGame());
      const rec = getCachedRecord();
      const recordLine = rec.highScore > 0 ? `HIGH SCORE: ${rec.highScore.toLocaleString()}   \u2022   WOUNDS HEALED: ${rec.wins}` : "TARGET: 100% WOUND HEALING  \u2022  KEEP TUMOR RISK < 100%";
      this.bestText = this.add.text(0, 152, recordLine, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "700",
        color: "#ffd166"
      }).setOrigin(0.5);
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.hintText = this.add.text(
        0,
        182,
        isCoarse ? "Tap & drag chromatids \u2022 Tap kinetochores to attach spindles" : "Drag & click with mouse  \u2022  Shortcuts: [A] Approve  [H] Halt  [Space] Anaphase",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "14px",
          color: "#8fb2c9"
        }
      ).setOrigin(0.5);
      this.uiContainer.add([
        this.titleText,
        this.subtitleText,
        this.descText,
        this.startBtnBg,
        this.startBtnText,
        this.startBtnHit,
        this.bestText,
        this.hintText
      ]);
      const onKeyDown = (ev) => {
        if (ev.code === "Space" || ev.code === "Enter") {
          this.launchGame();
        }
      };
      window.addEventListener("keydown", onKeyDown);
      if (window.game) {
        window.game.startGame = () => this.launchGame();
      }
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        window.removeEventListener("keydown", onKeyDown);
      });
    }
    drawStartButton(hover) {
      this.startBtnBg.clear();
      const bw = 284;
      const bh = 58;
      const x = -bw / 2;
      const y = 96 - bh / 2;
      this.startBtnBg.fillStyle(hover ? 6225840 : COLORS.emerald, 1);
      this.startBtnBg.fillRoundedRect(x, y, bw, bh, 12);
      this.startBtnBg.lineStyle(2.5, 16777215, hover ? 0.95 : 0.6);
      this.startBtnBg.strokeRoundedRect(x, y, bw, bh, 12);
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.reticleGfx.clear();
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.44;
      this.reticleGfx.lineStyle(1, COLORS.cyan, 0.08);
      const gridStep = Math.max(40, Math.round(Math.min(w, h) / 14));
      for (let x = cx % gridStep; x < w; x += gridStep) {
        this.reticleGfx.lineBetween(x, 0, x, h);
      }
      for (let y = cy % gridStep; y < h; y += gridStep) {
        this.reticleGfx.lineBetween(0, y, w, y);
      }
      this.reticleGfx.lineStyle(1.5, COLORS.cyan, 0.22);
      this.reticleGfx.strokeCircle(cx, cy, r);
      this.reticleGfx.lineStyle(1, COLORS.magenta, 0.16);
      this.reticleGfx.strokeCircle(cx, cy, r * 0.76);
      const compactScale = Math.min(1, w / 760, h / 460);
      this.uiContainer.setPosition(cx, cy);
      this.uiContainer.setScale(Math.max(0.66, compactScale));
      this.badgeGfx.clear();
      this.badgeGfx.fillStyle(397343, 0.78);
      this.badgeGfx.fillRoundedRect(-350, -158, 700, 368, 18);
      this.badgeGfx.lineStyle(2, COLORS.cyan, 0.45);
      this.badgeGfx.strokeRoundedRect(-350, -158, 700, 368, 18);
      const b = 18;
      this.badgeGfx.lineStyle(3, COLORS.emerald, 0.9);
      this.badgeGfx.lineBetween(-350, -158 + b, -350, -158);
      this.badgeGfx.lineBetween(-350, -158, -350 + b, -158);
      this.badgeGfx.lineBetween(350 - b, -158, 350, -158);
      this.badgeGfx.lineBetween(350, -158, 350, -158 + b);
      this.badgeGfx.lineBetween(-350, 210 - b, -350, 210);
      this.badgeGfx.lineBetween(-350, 210, -350 + b, 210);
      this.badgeGfx.lineBetween(350 - b, 210, 350, 210);
      this.badgeGfx.lineBetween(350, 210, 350, 210 - b);
    }
    launchGame() {
      if (this.starting) return;
      this.starting = true;
      labAudio.unlockAndStartBgm();
      labAudio.playApprove();
      this.scene.start("GameScene");
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const s of this.specimens) {
        s.sprite.x += s.vx * dt;
        s.sprite.y += s.vy * dt;
        s.sprite.rotation += s.rotSpeed * dt;
        const pulse = 1 + Math.sin(this.elapsed * 1.6 + s.pulseOffset) * 0.04;
        s.sprite.setScale(s.baseScale * pulse);
        if (s.sprite.x < -80) s.sprite.x = w + 80;
        if (s.sprite.x > w + 80) s.sprite.x = -80;
        if (s.sprite.y < -80) s.sprite.y = h + 80;
        if (s.sprite.y > h + 80) s.sprite.y = -80;
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser3.default.Scene {
    // Visual layers
    bg;
    reticleGfx;
    spindleGfx;
    fxGfx;
    hudGfx;
    phaseDialGfx;
    // Cell & organelles
    cellContainer;
    cellSprite;
    daughterLeftSprite;
    daughterRightSprite;
    leftPole;
    rightPole;
    chromatids = [];
    fibroblasts = [];
    particles = [];
    // HUD text elements
    healLabelText;
    healPctText;
    riskLabelText;
    riskPctText;
    energyText;
    scoreText;
    multText;
    waveText;
    promptBg;
    promptText;
    phaseHeaderText;
    phaseDialLabels = [];
    muteBtnGfx;
    muteBtnText;
    muteBtnHit;
    statusBannerText;
    // Action buttons & upgrades
    actionButtons = [];
    upgradeCards = [];
    // Layout geometry
    stageX = 640;
    stageY = 360;
    cellRadius = 155;
    poleOffset = 124;
    isCompact = false;
    isCoarsePointer = false;
    // Gameplay state
    phase = "interphase";
    phaseTimer = 0;
    turnTimer = 0;
    turnDuration = 28;
    elapsedSec = 0;
    cellIndex = 0;
    currentCellDamaged = false;
    currentCellSubtleDamage = false;
    anaphaseErrors = 0;
    woundHealing = 0;
    tumorRisk = 0;
    energy = BALANCE.startingEnergy;
    score = 0;
    multiplier = 1;
    waveIndex = 0;
    runEnded = false;
    // Upgrades state
    upgradeLevels = {
      fibroblast: 0,
      spindle: 0,
      proliferation: 0,
      scarring: 0
    };
    fibroblastTimer = 0;
    // Stats
    healthyDivisions = 0;
    damagedHalted = 0;
    damagedApproved = 0;
    perfectMetaphases = 0;
    brokenDivisions = 0;
    maxMultiplier = 1;
    // Interaction state
    draggingChromatid = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    draggingSpindleFrom = null;
    pointerWorldX = 0;
    pointerWorldY = 0;
    shakeTimer = 0;
    shakeIntensity = 0;
    scanSweepAngle = 0;
    constructor() {
      super("GameScene");
    }
    init() {
      this.phase = "interphase";
      this.phaseTimer = 0;
      this.turnTimer = 0;
      this.turnDuration = WAVES[0].turnTimeSec;
      this.elapsedSec = 0;
      this.cellIndex = 0;
      this.currentCellDamaged = false;
      this.currentCellSubtleDamage = false;
      this.anaphaseErrors = 0;
      this.woundHealing = 0;
      this.tumorRisk = 0;
      this.energy = BALANCE.startingEnergy;
      this.score = 0;
      this.multiplier = 1;
      this.waveIndex = 0;
      this.runEnded = false;
      this.upgradeLevels = {
        fibroblast: 0,
        spindle: 0,
        proliferation: 0,
        scarring: 0
      };
      this.fibroblastTimer = 0;
      this.healthyDivisions = 0;
      this.damagedHalted = 0;
      this.damagedApproved = 0;
      this.perfectMetaphases = 0;
      this.brokenDivisions = 0;
      this.maxMultiplier = 1;
      this.chromatids = [];
      this.fibroblasts = [];
      this.particles = [];
      this.actionButtons = [];
      this.upgradeCards = [];
      this.phaseDialLabels = [];
      this.draggingChromatid = null;
      this.draggingSpindleFrom = null;
      this.shakeTimer = 0;
      this.scanSweepAngle = 0;
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    }
    create() {
      updateGlobalScreen("playing");
      this.cameras.main.setBackgroundColor(COLORS.bgDeep);
      this.bg = this.add.image(0, 0, "microscope_bg").setOrigin(0.5).setDepth(0);
      this.reticleGfx = this.add.graphics().setDepth(1);
      this.cellContainer = this.add.container(0, 0).setDepth(4);
      this.cellSprite = this.add.image(0, 0, "cell_healthy").setOrigin(0.5);
      this.daughterLeftSprite = this.add.image(0, 0, "cell_healthy").setOrigin(0.5).setVisible(false);
      this.daughterRightSprite = this.add.image(0, 0, "cell_healthy").setOrigin(0.5).setVisible(false);
      this.leftPole = this.add.image(0, 0, "centrosome").setOrigin(0.5).setVisible(false);
      this.rightPole = this.add.image(0, 0, "centrosome").setOrigin(0.5).setVisible(false);
      this.spindleGfx = this.add.graphics().setDepth(5);
      this.cellContainer.add([
        this.cellSprite,
        this.daughterLeftSprite,
        this.daughterRightSprite,
        this.spindleGfx,
        this.leftPole,
        this.rightPole
      ]);
      this.fxGfx = this.add.graphics().setDepth(9);
      this.hudGfx = this.add.graphics().setDepth(14);
      this.phaseDialGfx = this.add.graphics().setDepth(15);
      this.promptBg = this.add.graphics().setDepth(15);
      this.createHudElements();
      this.createUpgradeCards();
      this.bindPointerInteractions();
      this.bindKeyboardShortcuts();
      if (window.game) {
        window.game.approveCell = () => this.handleApprove();
        window.game.haltCell = () => this.handleHalt();
        window.game.autoAlignAndAttach = () => this.debugAlignAndAttachAll();
        window.game.triggerAnaphase = () => this.handleTriggerAnaphase();
        window.game.buyUpgrade = (id) => this.purchaseUpgrade(id);
      }
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.spawnNextCell();
      this.syncSharedState();
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.unbindKeyboardShortcuts();
      });
    }
    createHudElements() {
      const font = '"Chakra Petch", sans-serif';
      this.healLabelText = this.add.text(0, 0, "WOUND HEALING", { fontFamily: font, fontSize: "12px", fontStyle: "700", color: "#34ff8a" }).setDepth(16);
      this.healPctText = this.add.text(0, 0, "0%", { fontFamily: font, fontSize: "13px", fontStyle: "700", color: "#eef8ff" }).setOrigin(1, 0).setDepth(16);
      this.riskLabelText = this.add.text(0, 0, "TUMOR RISK", { fontFamily: font, fontSize: "12px", fontStyle: "700", color: "#ff5c7a" }).setDepth(16);
      this.riskPctText = this.add.text(0, 0, "0%", { fontFamily: font, fontSize: "13px", fontStyle: "700", color: "#eef8ff" }).setOrigin(1, 0).setDepth(16);
      this.energyText = this.add.text(0, 0, "ATP 30", { fontFamily: font, fontSize: "16px", fontStyle: "700", color: "#ffd166" }).setOrigin(0.5, 0.5).setDepth(16);
      this.scoreText = this.add.text(0, 0, "SCORE 0", { fontFamily: font, fontSize: "16px", fontStyle: "700", color: "#eef8ff" }).setOrigin(0.5, 0.5).setDepth(16);
      this.multText = this.add.text(0, 0, "x1.0", { fontFamily: font, fontSize: "14px", fontStyle: "700", color: "#22e8ff" }).setOrigin(0.5, 0.5).setDepth(16);
      this.waveText = this.add.text(0, 0, "STAGE 1/4", { fontFamily: font, fontSize: "13px", fontStyle: "700", color: "#8fb2c9" }).setOrigin(0.5, 0.5).setDepth(16);
      this.promptText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "15px",
        fontStyle: "700",
        color: "#eef8ff",
        align: "center"
      }).setOrigin(0.5).setDepth(16);
      this.phaseHeaderText = this.add.text(0, 0, "CELL CYCLE", {
        fontFamily: font,
        fontSize: "12px",
        fontStyle: "700",
        color: "#22e8ff"
      }).setOrigin(0.5).setDepth(16);
      this.phaseDialLabels = PHASE_ORDER.map(
        (p) => this.add.text(0, 0, p.code, {
          fontFamily: font,
          fontSize: "13px",
          fontStyle: "700",
          color: "#8fb2c9"
        }).setOrigin(0.5).setDepth(16)
      );
      this.statusBannerText = this.add.text(0, 0, "", {
        fontFamily: font,
        fontSize: "16px",
        fontStyle: "700",
        color: "#34ff8a"
      }).setOrigin(0.5).setDepth(16);
      this.muteBtnGfx = this.add.graphics().setDepth(16);
      this.muteBtnText = this.add.text(0, 0, labAudio.isMuted() ? "MUTE" : "SFX", {
        fontFamily: font,
        fontSize: "13px",
        fontStyle: "700",
        color: "#eef8ff"
      }).setOrigin(0.5).setDepth(17);
      this.muteBtnHit = this.add.zone(0, 0, 52, 44).setOrigin(0.5).setDepth(18).setInteractive({ useHandCursor: true });
      this.muteBtnHit.on("pointerdown", () => {
        const muted = labAudio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTE" : "SFX");
        this.drawMuteBtn();
        sharedState.muted = muted;
      });
    }
    createUpgradeCards() {
      const font = '"Chakra Petch", sans-serif';
      for (const cfg of UPGRADES) {
        const container = this.add.container(0, 0).setDepth(16);
        const bg = this.add.graphics();
        const nameText = this.add.text(0, 0, cfg.name, {
          fontFamily: font,
          fontSize: "13px",
          fontStyle: "700",
          color: "#eef8ff"
        });
        const descText = this.add.text(0, 0, cfg.shortDesc, {
          fontFamily: font,
          fontSize: "11px",
          color: "#9fc2d9"
        });
        const costText = this.add.text(0, 0, `${cfg.baseCost} ATP`, {
          fontFamily: font,
          fontSize: "12px",
          fontStyle: "700",
          color: "#ffd166"
        }).setOrigin(1, 0);
        const zone = this.add.zone(0, 0, 148, 54).setOrigin(0).setInteractive({ useHandCursor: true });
        container.add([bg, nameText, descText, costText, zone]);
        const card = {
          id: cfg.id,
          container,
          bg,
          nameText,
          descText,
          costText,
          zone,
          width: 152,
          height: 54,
          hovered: false
        };
        zone.on("pointerover", () => {
          card.hovered = true;
          this.redrawUpgradeCards();
        });
        zone.on("pointerout", () => {
          card.hovered = false;
          this.redrawUpgradeCards();
        });
        zone.on("pointerdown", () => {
          labAudio.unlockAndStartBgm();
          this.purchaseUpgrade(cfg.id);
        });
        this.upgradeCards.push(card);
      }
    }
    getUpgradeCost(id) {
      const cfg = UPGRADES.find((u) => u.id === id);
      return cfg.baseCost + this.upgradeLevels[id] * cfg.costStep;
    }
    purchaseUpgrade(id) {
      if (this.runEnded) return false;
      const cfg = UPGRADES.find((u) => u.id === id);
      if (!cfg) return false;
      const lvl = this.upgradeLevels[id];
      if (cfg.maxLevel > 0 && lvl >= cfg.maxLevel) return false;
      const cost = this.getUpgradeCost(id);
      if (this.energy < cost) {
        labAudio.playWarningAlarm();
        this.spawnToast(this.stageX, this.stageY - this.cellRadius - 12, "NEED MORE ATP", "#ff5c7a");
        return false;
      }
      this.energy -= cost;
      this.upgradeLevels[id] += 1;
      labAudio.playUpgrade();
      if (id === "fibroblast") {
        this.syncFibroblastHelpers();
        this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.7, "FIBROBLAST DEPLOYED!", "#ffd166");
      } else if (id === "spindle") {
        this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.7, "SPINDLE LOCK UPGRADED!", "#34ff8a");
        if (this.phase === "metaphase") {
          this.autoAttachOneSpindle();
        }
      } else if (id === "proliferation") {
        this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.7, "RAPID PROLIFERATION +25%!", "#22e8ff");
      } else if (id === "scarring") {
        this.woundHealing = Math.min(100, this.woundHealing + BALANCE.scarHealAmount);
        this.tumorRisk = Math.min(100, this.tumorRisk + BALANCE.scarTumorRisk);
        this.spawnToast(
          this.stageX,
          this.stageY - this.cellRadius * 0.7,
          `SCAR SEAL: +${BALANCE.scarHealAmount}% HEAL / +${BALANCE.scarTumorRisk}% RISK`,
          "#ffb020"
        );
        this.checkWaveAdvance();
        this.checkEndConditions();
      }
      this.redrawUpgradeCards();
      this.updateHudTexts();
      this.syncSharedState();
      return true;
    }
    syncFibroblastHelpers() {
      const count = this.upgradeLevels.fibroblast;
      while (this.fibroblasts.length < count) {
        const fb = this.add.image(this.stageX, this.stageY, "fibroblast").setDepth(7).setAlpha(0.92);
        this.fibroblasts.push(fb);
      }
      const fbScale = Math.max(0.22, this.cellRadius / 155 * 0.34);
      this.fibroblasts.forEach((fb) => fb.setScale(fbScale));
    }
    rebuildActionButtons() {
      for (const b of this.actionButtons) {
        b.container.destroy();
      }
      this.actionButtons = [];
      const specs = [];
      if (this.phase === "interphase") {
        specs.push({
          id: "approve",
          label: this.isCoarsePointer ? "APPROVE" : "[A] APPROVE",
          sub: "Proceed to Mitosis",
          color: COLORS.emerald,
          enabled: true,
          onClick: () => this.handleApprove()
        });
        specs.push({
          id: "halt",
          label: this.isCoarsePointer ? "HALT / APOPTOSIS" : "[H] HALT CELL",
          sub: "Clear Damaged DNA",
          color: COLORS.crimson,
          enabled: true,
          onClick: () => this.handleHalt()
        });
        specs.push({
          id: "repair",
          label: this.isCoarsePointer ? "DNA REPAIR" : "[R] DNA REPAIR",
          sub: `${BALANCE.repairEnergyCost} ATP`,
          color: COLORS.cyan,
          enabled: this.currentCellDamaged && this.energy >= BALANCE.repairEnergyCost,
          onClick: () => this.handleRepair()
        });
      } else if (this.phase === "metaphase") {
        const { allReady, attached, needed } = this.getMetaphaseReadiness();
        specs.push({
          id: "anaphase",
          label: this.isCoarsePointer ? "TRIGGER ANAPHASE" : "[SPACE] TRIGGER ANAPHASE",
          sub: allReady ? "ALL ALIGNED & ATTACHED" : `CAUTION: ${attached}/${needed} CABLES READY`,
          color: allReady ? COLORS.emerald : COLORS.amber,
          enabled: true,
          onClick: () => this.handleTriggerAnaphase()
        });
      }
      const font = '"Chakra Petch", sans-serif';
      const w = this.scale.width;
      const h = this.scale.height;
      const btnH = this.isCompact ? 46 : 54;
      const gap = this.isCompact ? 10 : 14;
      const maxTotalW = Math.min(w - 32, 680);
      const count = specs.length;
      const btnW = count === 1 ? Math.min(340, maxTotalW) : Math.min(200, Math.floor((maxTotalW - gap * (count - 1)) / Math.max(1, count)));
      const totalW = count * btnW + Math.max(0, count - 1) * gap;
      const startX = this.stageX - totalW / 2;
      const y = h - (this.isCompact ? 34 : 42);
      specs.forEach((s, idx) => {
        const cx = startX + idx * (btnW + gap) + btnW / 2;
        const container = this.add.container(cx, y).setDepth(17);
        const bg = this.add.graphics();
        const label = this.add.text(0, -7, s.label, {
          fontFamily: font,
          fontSize: this.isCompact ? "14px" : "16px",
          fontStyle: "700",
          color: s.enabled ? "#04121f" : "#6c879c"
        }).setOrigin(0.5);
        const subLabel = this.add.text(0, 12, s.sub, {
          fontFamily: font,
          fontSize: "11px",
          fontStyle: "700",
          color: s.enabled ? "#0b2538" : "#536b7d"
        }).setOrigin(0.5);
        const zone = this.add.zone(0, 0, btnW, btnH).setOrigin(0.5).setInteractive({ useHandCursor: s.enabled });
        container.add([bg, label, subLabel, zone]);
        const btn = {
          id: s.id,
          container,
          bg,
          label,
          subLabel,
          zone,
          width: btnW,
          height: btnH,
          color: s.color,
          enabled: s.enabled,
          hovered: false,
          onClick: s.onClick
        };
        this.drawActionButton(btn);
        zone.on("pointerover", () => {
          if (!btn.enabled) return;
          btn.hovered = true;
          this.drawActionButton(btn);
        });
        zone.on("pointerout", () => {
          btn.hovered = false;
          this.drawActionButton(btn);
        });
        zone.on("pointerdown", () => {
          labAudio.unlockAndStartBgm();
          if (btn.enabled) btn.onClick();
        });
        this.actionButtons.push(btn);
      });
    }
    drawActionButton(btn) {
      btn.bg.clear();
      const x = -btn.width / 2;
      const y = -btn.height / 2;
      if (!btn.enabled) {
        btn.bg.fillStyle(1188404, 0.78);
        btn.bg.fillRoundedRect(x, y, btn.width, btn.height, 10);
        btn.bg.lineStyle(1.5, 2770269, 0.7);
        btn.bg.strokeRoundedRect(x, y, btn.width, btn.height, 10);
        return;
      }
      btn.bg.fillStyle(btn.hovered ? 16777215 : btn.color, btn.hovered ? 0.96 : 0.92);
      btn.bg.fillRoundedRect(x, y, btn.width, btn.height, 10);
      btn.bg.lineStyle(2, 16777215, btn.hovered ? 1 : 0.65);
      btn.bg.strokeRoundedRect(x, y, btn.width, btn.height, 10);
    }
    bindPointerInteractions() {
      this.input.on("pointerdown", (pointer) => {
        labAudio.unlockAndStartBgm();
        this.pointerWorldX = pointer.x;
        this.pointerWorldY = pointer.y;
        sharedState.player.x = Math.round(pointer.x);
        sharedState.player.y = Math.round(pointer.y);
        if (this.phase !== "metaphase" || this.runEnded) return;
        const lx = pointer.x - this.stageX;
        const ly = pointer.y - this.stageY;
        const poleHitR = Math.max(34, this.cellRadius * 0.25);
        if (import_phaser3.default.Math.Distance.Between(lx, ly, -this.poleOffset, 0) <= poleHitR) {
          this.draggingSpindleFrom = "left";
          labAudio.playGrab();
          return;
        }
        if (import_phaser3.default.Math.Distance.Between(lx, ly, this.poleOffset, 0) <= poleHitR) {
          this.draggingSpindleFrom = "right";
          labAudio.playGrab();
          return;
        }
        const chromHitR = Math.max(38, this.cellRadius * 0.26);
        let best = null;
        let bestDist = chromHitR;
        for (const c of this.chromatids) {
          const d = import_phaser3.default.Math.Distance.Between(lx, ly, c.lx, c.ly);
          if (d < bestDist) {
            bestDist = d;
            best = c;
          }
        }
        if (best) {
          if (best.aligned) {
            const preferLeft = lx < best.lx;
            if (preferLeft && !best.leftAttached) {
              this.attachSpindle(best, "left");
            } else if (!preferLeft && !best.rightAttached) {
              this.attachSpindle(best, "right");
            } else if (!best.leftAttached) {
              this.attachSpindle(best, "left");
            } else if (!best.rightAttached) {
              this.attachSpindle(best, "right");
            }
            return;
          }
          this.draggingChromatid = best;
          best.dragging = true;
          this.dragStartX = pointer.x;
          this.dragStartY = pointer.y;
          this.dragMoved = false;
          labAudio.playGrab();
        }
      });
      this.input.on("pointermove", (pointer) => {
        this.pointerWorldX = pointer.x;
        this.pointerWorldY = pointer.y;
        sharedState.player.x = Math.round(pointer.x);
        sharedState.player.y = Math.round(pointer.y);
        if (this.draggingChromatid && this.phase === "metaphase") {
          if (import_phaser3.default.Math.Distance.Between(pointer.x, pointer.y, this.dragStartX, this.dragStartY) > 8) {
            this.dragMoved = true;
          }
          let lx = pointer.x - this.stageX;
          let ly = pointer.y - this.stageY;
          const maxR = this.cellRadius * 0.72;
          const dist = Math.hypot(lx, ly);
          if (dist > maxR) {
            lx = lx / dist * maxR;
            ly = ly / dist * maxR;
          }
          this.draggingChromatid.lx = lx;
          this.draggingChromatid.ly = ly;
          const snapX = this.cellRadius * (0.16 + this.upgradeLevels.spindle * 0.04);
          if (Math.abs(lx) <= snapX) {
            this.snapChromatidToEquator(this.draggingChromatid);
            this.draggingChromatid.dragging = false;
            this.draggingChromatid = null;
          }
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (this.draggingSpindleFrom && this.phase === "metaphase") {
          const lx = pointer.x - this.stageX;
          const ly = pointer.y - this.stageY;
          const hitR = Math.max(46, this.cellRadius * 0.32);
          let best = null;
          let bestDist = hitR;
          for (const c of this.chromatids) {
            const d = import_phaser3.default.Math.Distance.Between(lx, ly, c.lx, c.ly);
            if (d < bestDist) {
              bestDist = d;
              best = c;
            }
          }
          if (best) {
            this.attachSpindle(best, this.draggingSpindleFrom);
          }
          this.draggingSpindleFrom = null;
          return;
        }
        if (this.draggingChromatid) {
          const c = this.draggingChromatid;
          c.dragging = false;
          this.draggingChromatid = null;
          const snapX = this.cellRadius * (0.24 + this.upgradeLevels.spindle * 0.05);
          if (!this.dragMoved) {
            c.lx *= 0.25;
            if (Math.abs(c.lx) <= snapX) {
              this.snapChromatidToEquator(c);
            }
          } else if (Math.abs(c.lx) <= snapX) {
            this.snapChromatidToEquator(c);
          }
        }
      });
    }
    keyHandler = null;
    bindKeyboardShortcuts() {
      this.keyHandler = (ev) => {
        if (this.runEnded) return;
        labAudio.unlockAndStartBgm();
        if (ev.code === "KeyA" && this.phase === "interphase") {
          this.handleApprove();
        } else if (ev.code === "KeyH" && this.phase === "interphase") {
          this.handleHalt();
        } else if (ev.code === "KeyR" && this.phase === "interphase") {
          this.handleRepair();
        } else if (ev.code === "Space" && this.phase === "metaphase") {
          ev.preventDefault();
          this.handleTriggerAnaphase();
        } else if (ev.code === "KeyM") {
          const muted = labAudio.toggleMute();
          this.muteBtnText.setText(muted ? "MUTE" : "SFX");
          this.drawMuteBtn();
        } else if (ev.code === "Digit1") {
          this.purchaseUpgrade("fibroblast");
        } else if (ev.code === "Digit2") {
          this.purchaseUpgrade("spindle");
        } else if (ev.code === "Digit3") {
          this.purchaseUpgrade("proliferation");
        } else if (ev.code === "Digit4") {
          this.purchaseUpgrade("scarring");
        }
      };
      window.addEventListener("keydown", this.keyHandler);
    }
    unbindKeyboardShortcuts() {
      if (this.keyHandler) {
        window.removeEventListener("keydown", this.keyHandler);
        this.keyHandler = null;
      }
    }
    getCurrentWave() {
      return WAVES[Math.min(this.waveIndex, WAVES.length - 1)];
    }
    getSlotY(slotIndex, total) {
      if (total <= 1) return 0;
      const span = this.cellRadius * 1.05;
      const step = span / (total - 1);
      return -span / 2 + slotIndex * step;
    }
    spawnNextCell() {
      if (this.runEnded) return;
      this.clearChromatids();
      this.cellIndex += 1;
      const wave = this.getCurrentWave();
      this.phase = "interphase";
      this.phaseTimer = 0;
      this.turnDuration = Math.max(12, wave.turnTimeSec - this.upgradeLevels.proliferation * 1.2);
      this.turnTimer = this.turnDuration;
      this.anaphaseErrors = 0;
      this.draggingChromatid = null;
      this.draggingSpindleFrom = null;
      if (this.cellIndex === 1) {
        this.currentCellDamaged = false;
        this.currentCellSubtleDamage = false;
      } else if (this.cellIndex === 2) {
        this.currentCellDamaged = true;
        this.currentCellSubtleDamage = false;
      } else {
        this.currentCellDamaged = Math.random() < wave.damageChance;
        this.currentCellSubtleDamage = this.currentCellDamaged && Math.random() < wave.subtleDamageChance;
      }
      const useDamagedMembrane = this.currentCellDamaged && !this.currentCellSubtleDamage;
      this.cellSprite.setTexture(useDamagedMembrane ? "cell_damaged" : "cell_healthy").setVisible(true).setAlpha(0.55).setPosition(0, 0).setScale(this.cellRadius * 2 / 512 * 0.82);
      this.daughterLeftSprite.setVisible(false);
      this.daughterRightSprite.setVisible(false);
      this.leftPole.setVisible(false);
      this.rightPole.setVisible(false);
      const targetScale = this.cellRadius * 2 / 512;
      this.tweens.add({
        targets: this.cellSprite,
        alpha: 0.94,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 210,
        ease: "Back.easeOut"
      });
      const count = wave.chromatidCount;
      const damagedIdx = Math.floor(Math.random() * count);
      const chromScale = Math.max(0.24, this.cellRadius / 155 * 0.34);
      for (let i = 0; i < count; i++) {
        const isChromDamaged = this.currentCellDamaged && (!this.currentCellSubtleDamage || i === damagedIdx);
        const angle = i / count * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const dist = this.cellRadius * (0.28 + Math.random() * 0.24);
        const lx = Math.cos(angle) * dist;
        const ly = Math.sin(angle) * dist;
        const sprite = this.add.image(lx, ly, isChromDamaged ? "chromatid_damaged" : "chromatid_healthy").setOrigin(0.5).setScale(chromScale * 0.85).setAlpha(0.88).setRotation((Math.random() - 0.5) * 0.8);
        this.cellContainer.add(sprite);
        this.chromatids.push({
          id: i,
          sprite,
          damaged: isChromDamaged,
          lx,
          ly,
          vx: (Math.random() - 0.5) * wave.driftSpeed,
          vy: (Math.random() - 0.5) * wave.driftSpeed,
          slotIndex: i,
          aligned: false,
          leftAttached: false,
          rightAttached: false,
          dragging: false
        });
      }
      labAudio.playScan();
      this.updatePromptText();
      this.rebuildActionButtons();
      this.updateHudTexts();
      this.syncSharedState();
    }
    clearChromatids() {
      for (const c of this.chromatids) {
        c.sprite.destroy();
        c.leftHalf?.destroy();
        c.rightHalf?.destroy();
      }
      this.chromatids = [];
    }
    handleApprove() {
      if (this.phase !== "interphase" || this.runEnded) return;
      if (this.currentCellDamaged) {
        this.damagedApproved += 1;
        this.tumorRisk = Math.min(100, this.tumorRisk + BALANCE.damagedApprovedTumorSpike);
        this.multiplier = 1;
        labAudio.playWarningAlarm();
        this.triggerShake(10, 0.32);
        this.spawnBurst(this.stageX, this.stageY, COLORS.crimson, 20);
        this.spawnToast(
          this.stageX,
          this.stageY - this.cellRadius * 0.65,
          `MUTATED DNA APPROVED! +${BALANCE.damagedApprovedTumorSpike}% TUMOR RISK`,
          "#ff3b5c"
        );
        this.updateHudTexts();
        this.syncSharedState();
        if (this.checkEndConditions()) return;
        this.enterProphase();
      } else {
        labAudio.playApprove();
        this.spawnBurst(this.stageX, this.stageY, COLORS.cyan, 14);
        this.enterProphase();
      }
    }
    handleHalt() {
      if (this.phase !== "interphase" || this.runEnded) return;
      this.phase = "apoptosis";
      this.phaseTimer = 0;
      this.rebuildActionButtons();
      if (this.currentCellDamaged) {
        this.damagedHalted += 1;
        const pts = Math.round(BALANCE.haltDamagedRewardScore * this.multiplier);
        this.score += pts;
        this.energy += BALANCE.haltDamagedRewardEnergy;
        this.multiplier = Math.min(BALANCE.maxMultiplier, +(this.multiplier + BALANCE.multiplierStep).toFixed(2));
        this.maxMultiplier = Math.max(this.maxMultiplier, this.multiplier);
        labAudio.playApoptosis();
        this.spawnBurst(this.stageX, this.stageY, COLORS.amber, 24);
        this.spawnToast(
          this.stageX,
          this.stageY - 24,
          `APOPTOSIS CLEAN! +${pts} PTS  +${BALANCE.haltDamagedRewardEnergy} ATP`,
          "#34ff8a"
        );
      } else {
        this.energy = Math.max(0, this.energy - BALANCE.haltHealthyPenaltyEnergy);
        this.multiplier = Math.max(1, +(this.multiplier - 0.25).toFixed(2));
        labAudio.playWarningAlarm();
        this.spawnBurst(this.stageX, this.stageY, COLORS.mutedText, 12);
        this.spawnToast(
          this.stageX,
          this.stageY - 24,
          `HEALTHY CELL HALTED! -${BALANCE.haltHealthyPenaltyEnergy} ATP`,
          "#ffb020"
        );
      }
      this.tweens.add({
        targets: [this.cellSprite, ...this.chromatids.map((c) => c.sprite)],
        alpha: 0,
        scaleX: 0.15,
        scaleY: 0.15,
        duration: 420,
        ease: "Cubic.easeIn"
      });
      this.updatePromptText();
      this.updateHudTexts();
      this.redrawUpgradeCards();
      this.syncSharedState();
    }
    handleRepair() {
      if (this.phase !== "interphase" || this.runEnded) return;
      if (!this.currentCellDamaged || this.energy < BALANCE.repairEnergyCost) return;
      this.energy -= BALANCE.repairEnergyCost;
      this.currentCellDamaged = false;
      this.currentCellSubtleDamage = false;
      this.cellSprite.setTexture("cell_healthy");
      for (const c of this.chromatids) {
        c.damaged = false;
        c.sprite.setTexture("chromatid_healthy");
      }
      labAudio.playRepair();
      this.spawnBurst(this.stageX, this.stageY, COLORS.cyan, 20);
      this.spawnToast(this.stageX, this.stageY - 24, "DNA REPAIRED! SAFE FOR MITOSIS", "#22e8ff");
      this.updatePromptText();
      this.rebuildActionButtons();
      this.updateHudTexts();
      this.redrawUpgradeCards();
      this.syncSharedState();
    }
    enterProphase() {
      this.phase = "prophase";
      this.phaseTimer = 0;
      this.rebuildActionButtons();
      this.updatePromptText();
      const poleScale = Math.max(0.2, this.cellRadius / 155 * 0.28);
      this.leftPole.setVisible(true).setPosition(0, -14).setScale(poleScale * 0.5).setAlpha(0.2);
      this.rightPole.setVisible(true).setPosition(0, 14).setScale(poleScale * 0.5).setAlpha(0.2);
      this.tweens.add({
        targets: this.leftPole,
        x: -this.poleOffset,
        y: 0,
        scaleX: poleScale,
        scaleY: poleScale,
        alpha: 1,
        duration: 820,
        ease: "Cubic.easeOut"
      });
      this.tweens.add({
        targets: this.rightPole,
        x: this.poleOffset,
        y: 0,
        scaleX: poleScale,
        scaleY: poleScale,
        alpha: 1,
        duration: 820,
        ease: "Cubic.easeOut"
      });
      const chromScale = Math.max(0.26, this.cellRadius / 155 * 0.38);
      const total = this.chromatids.length;
      this.chromatids.forEach((c, idx) => {
        const side = idx % 2 === 0 ? -1 : 1;
        const targetLx = side * this.cellRadius * (0.34 + Math.random() * 0.22);
        const targetLy = this.getSlotY(idx, total) + (Math.random() - 0.5) * 26;
        c.lx = targetLx;
        c.ly = targetLy;
        this.tweens.add({
          targets: c.sprite,
          x: targetLx,
          y: targetLy,
          scaleX: chromScale,
          scaleY: chromScale,
          alpha: 1,
          rotation: 0,
          duration: 750,
          ease: "Sine.easeOut"
        });
      });
      this.syncSharedState();
    }
    enterMetaphase() {
      this.phase = "metaphase";
      this.phaseTimer = 0;
      this.fibroblastTimer = 1.4;
      this.turnTimer = this.turnDuration;
      this.updatePromptText();
      this.rebuildActionButtons();
      this.syncSharedState();
    }
    snapChromatidToEquator(c) {
      if (c.aligned) return;
      const total = this.chromatids.length;
      const occupied = new Set(this.chromatids.filter((o) => o.aligned).map((o) => o.slotIndex));
      let bestSlot = 0;
      let bestDist = Infinity;
      for (let s = 0; s < total; s++) {
        if (occupied.has(s)) continue;
        const sy = this.getSlotY(s, total);
        const d = Math.abs(c.ly - sy);
        if (d < bestDist) {
          bestDist = d;
          bestSlot = s;
        }
      }
      c.slotIndex = bestSlot;
      c.aligned = true;
      c.lx = 0;
      c.ly = this.getSlotY(bestSlot, total);
      c.vx = 0;
      c.vy = 0;
      c.sprite.setRotation(0);
      labAudio.playEquatorSnap();
      this.spawnBurst(this.stageX + c.lx, this.stageY + c.ly, COLORS.magenta, 12);
      this.tweens.add({
        targets: c.sprite,
        scaleX: c.sprite.scaleX * 1.15,
        scaleY: c.sprite.scaleY * 1.15,
        duration: 110,
        yoyo: true
      });
      if (this.upgradeLevels.spindle >= 1 && !c.leftAttached) {
        this.attachSpindle(c, "left");
      }
      if (this.upgradeLevels.spindle >= 3 && !c.rightAttached) {
        this.attachSpindle(c, "right");
      }
      this.updatePromptText();
      this.rebuildActionButtons();
      this.syncSharedState();
    }
    attachSpindle(c, side) {
      if (side === "left" && c.leftAttached) return;
      if (side === "right" && c.rightAttached) return;
      if (side === "left") c.leftAttached = true;
      else c.rightAttached = true;
      const totalAttached = this.chromatids.reduce(
        (acc, item) => acc + (item.leftAttached ? 1 : 0) + (item.rightAttached ? 1 : 0),
        0
      );
      labAudio.playSpindleAttach(totalAttached);
      this.spawnBurst(
        this.stageX + c.lx + (side === "left" ? -14 : 14),
        this.stageY + c.ly,
        COLORS.emerald,
        10
      );
      this.updatePromptText();
      this.rebuildActionButtons();
      this.syncSharedState();
    }
    autoAttachOneSpindle() {
      for (const c of this.chromatids) {
        if (!c.aligned) continue;
        if (!c.leftAttached) {
          this.attachSpindle(c, "left");
          return;
        }
        if (!c.rightAttached) {
          this.attachSpindle(c, "right");
          return;
        }
      }
    }
    debugAlignAndAttachAll() {
      if (this.phase !== "metaphase") return;
      for (const c of this.chromatids) {
        if (!c.aligned) this.snapChromatidToEquator(c);
        if (!c.leftAttached) this.attachSpindle(c, "left");
        if (!c.rightAttached) this.attachSpindle(c, "right");
      }
    }
    getMetaphaseReadiness() {
      const total = this.chromatids.length;
      let aligned = 0;
      let attached = 0;
      for (const c of this.chromatids) {
        if (c.aligned) aligned++;
        if (c.leftAttached) attached++;
        if (c.rightAttached) attached++;
      }
      const needed = total * 2;
      return {
        allReady: aligned === total && attached === needed,
        aligned,
        attached,
        needed
      };
    }
    handleTriggerAnaphase() {
      if (this.phase !== "metaphase" || this.runEnded) return;
      this.phase = "anaphase";
      this.phaseTimer = 0;
      this.draggingChromatid = null;
      this.draggingSpindleFrom = null;
      this.rebuildActionButtons();
      let errors = 0;
      const halfScale = Math.max(0.18, this.cellRadius / 155 * 0.24);
      for (const c of this.chromatids) {
        const clean = c.aligned && c.leftAttached && c.rightAttached && !c.damaged;
        if (!clean) errors += 1;
        c.disjunctionError = !clean;
        c.sprite.setVisible(false);
        const leftHalf = this.add.image(c.lx - 6, c.ly, "chromatid_half").setOrigin(0.5).setScale(halfScale).setFlipX(true);
        const rightHalf = this.add.image(c.lx + 6, c.ly, "chromatid_half").setOrigin(0.5).setScale(halfScale);
        if (c.damaged || !clean) {
          leftHalf.setTint(16746564);
          rightHalf.setTint(16746564);
        }
        this.cellContainer.add([leftHalf, rightHalf]);
        c.leftHalf = leftHalf;
        c.rightHalf = rightHalf;
        const yOff = c.ly * 0.55;
        if (clean) {
          c.leftTargetX = -this.poleOffset * 0.84;
          c.leftTargetY = yOff;
          c.rightTargetX = this.poleOffset * 0.84;
          c.rightTargetY = yOff;
        } else {
          const pullDir = c.leftAttached && !c.rightAttached ? -1 : c.rightAttached && !c.leftAttached ? 1 : Math.random() < 0.5 ? -1 : 1;
          c.leftTargetX = pullDir * this.poleOffset * 0.78 + (Math.random() - 0.5) * 24;
          c.leftTargetY = yOff - 12;
          c.rightTargetX = pullDir * this.poleOffset * 0.62 + (Math.random() - 0.5) * 28;
          c.rightTargetY = yOff + 14;
        }
      }
      this.anaphaseErrors = errors;
      labAudio.playAnaphasePull();
      if (errors > 0) {
        labAudio.playWarningAlarm();
        this.triggerShake(9, 0.35);
        this.spawnToast(
          this.stageX,
          this.stageY - this.cellRadius * 0.72,
          `NON-DISJUNCTION! ${errors} BROKEN SEPARATION${errors > 1 ? "S" : ""}`,
          "#ff3b5c"
        );
      }
      this.updatePromptText();
      this.syncSharedState();
    }
    enterTelophase() {
      this.phase = "telophase";
      this.phaseTimer = 0;
      this.updatePromptText();
      const baseScale = this.cellRadius * 2 / 512;
      this.tweens.add({
        targets: this.cellSprite,
        scaleX: baseScale * 1.28,
        scaleY: baseScale * 0.82,
        duration: 620,
        ease: "Sine.easeInOut"
      });
      this.syncSharedState();
    }
    enterCytokinesis() {
      this.phase = "cytokinesis";
      this.phaseTimer = 0;
      this.updatePromptText();
      const clean = this.anaphaseErrors === 0 && !this.currentCellDamaged;
      const daughterTex = clean ? "cell_healthy" : "cell_damaged";
      const dScale = this.cellRadius * 2 / 512 * 0.76;
      this.cellSprite.setVisible(false);
      this.daughterLeftSprite.setTexture(daughterTex).setVisible(true).setPosition(-this.cellRadius * 0.36, 0).setScale(dScale).setAlpha(0.95);
      this.daughterRightSprite.setTexture(daughterTex).setVisible(true).setPosition(this.cellRadius * 0.36, 0).setScale(dScale).setAlpha(0.95);
      this.tweens.add({
        targets: this.daughterLeftSprite,
        x: -this.cellRadius * 0.82,
        alpha: 0.15,
        duration: 860,
        ease: "Cubic.easeOut"
      });
      this.tweens.add({
        targets: this.daughterRightSprite,
        x: this.cellRadius * 0.82,
        alpha: 0.15,
        duration: 860,
        ease: "Cubic.easeOut"
      });
      const wave = this.getCurrentWave();
      const prolifBonus = 1 + this.upgradeLevels.proliferation * 0.25;
      if (clean) {
        this.healthyDivisions += 1;
        this.perfectMetaphases += 1;
        const healGain = wave.healPerCell * prolifBonus;
        const pts = Math.round(
          (BALANCE.cleanDivisionBaseScore + BALANCE.perfectBonusScore) * this.multiplier * prolifBonus
        );
        this.woundHealing = Math.min(100, this.woundHealing + healGain);
        this.score += pts;
        this.energy += BALANCE.cleanDivisionRewardEnergy;
        this.multiplier = Math.min(BALANCE.maxMultiplier, +(this.multiplier + BALANCE.multiplierStep).toFixed(2));
        this.maxMultiplier = Math.max(this.maxMultiplier, this.multiplier);
        labAudio.playCytokinesisPop();
        this.spawnBurst(this.stageX - this.cellRadius * 0.6, this.stageY, COLORS.emerald, 16);
        this.spawnBurst(this.stageX + this.cellRadius * 0.6, this.stageY, COLORS.cyan, 16);
        this.spawnToast(
          this.stageX,
          this.stageY - 26,
          `CLEAN MITOSIS! +${Math.round(healGain)}% HEAL  +${pts} PTS`,
          "#34ff8a"
        );
      } else {
        this.brokenDivisions += 1;
        const riskSpike = BALANCE.brokenDivisionBaseTumorSpike + this.anaphaseErrors * BALANCE.brokenDivisionPerErrorTumorSpike;
        this.tumorRisk = Math.min(100, this.tumorRisk + riskSpike);
        this.multiplier = 1;
        labAudio.playWarningAlarm();
        this.triggerShake(11, 0.4);
        this.spawnBurst(this.stageX, this.stageY, COLORS.crimson, 24);
        this.spawnToast(
          this.stageX,
          this.stageY - 26,
          `ANEUPLOID DAUGHTERS! +${riskSpike}% TUMOR RISK`,
          "#ff3b5c"
        );
      }
      this.checkWaveAdvance();
      this.updateHudTexts();
      this.redrawUpgradeCards();
      this.syncSharedState();
      this.checkEndConditions();
    }
    checkWaveAdvance() {
      let targetWave = 0;
      for (let i = 0; i < WAVES.length; i++) {
        if (this.woundHealing >= WAVES[i].minHealing) {
          targetWave = i;
        }
      }
      if (targetWave > this.waveIndex) {
        this.waveIndex = targetWave;
        labAudio.playWaveClear();
        const w = this.getCurrentWave();
        this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.82, w.title, "#22e8ff");
      }
    }
    checkEndConditions() {
      if (this.runEnded) return true;
      if (this.woundHealing >= 100) {
        this.finishRun(true);
        return true;
      }
      if (this.tumorRisk >= 100) {
        this.finishRun(false);
        return true;
      }
      return false;
    }
    finishRun(won) {
      if (this.runEnded) return;
      this.runEnded = true;
      if (won) labAudio.playVictory();
      else labAudio.playGameOver();
      void recordRunOutcome(this.score, won, this.elapsedSec).then((rec) => {
        const stats = {
          won,
          score: this.score,
          highScore: rec.highScore,
          woundHealing: this.woundHealing,
          tumorRisk: this.tumorRisk,
          healthyDivisions: this.healthyDivisions,
          damagedHalted: this.damagedHalted,
          damagedApproved: this.damagedApproved,
          perfectMetaphases: this.perfectMetaphases,
          brokenDivisions: this.brokenDivisions,
          maxMultiplier: this.maxMultiplier,
          waveReached: this.waveIndex + 1,
          elapsedSec: this.elapsedSec
        };
        this.time.delayedCall(650, () => {
          if (this.scene && this.scene.isActive("GameScene")) {
            this.scene.start("ResultScene", stats);
          }
        });
      });
    }
    updatePromptText() {
      let msg = "";
      let color = "#eef8ff";
      if (this.phase === "interphase") {
        if (this.cellIndex === 1) {
          msg = "S/G2 CHECKPOINT: Intact magenta X-chromatids detected \u2014 click APPROVE!";
          color = "#34ff8a";
        } else if (this.cellIndex === 2) {
          msg = "DNA DAMAGE DETECTED! Broken orange chromatids \u2014 click HALT CELL (Apoptosis)!";
          color = "#ff5c7a";
        } else {
          msg = "S/G2 CHECKPOINT: Inspect chromosomes carefully. APPROVE healthy DNA or HALT damaged cells.";
          color = "#22e8ff";
        }
      } else if (this.phase === "prophase") {
        msg = "PROPHASE: Chromosomes condensing \u2022 Centrosomes migrating to opposite poles...";
        color = "#22e8ff";
      } else if (this.phase === "metaphase") {
        const r = this.getMetaphaseReadiness();
        if (r.aligned < this.chromatids.length) {
          msg = this.isCoarsePointer ? "METAPHASE: Drag (or tap) magenta chromosomes onto the center dashed equator." : "METAPHASE: Drag chromosomes onto the center dashed equator plate.";
          color = "#ff8ff3";
        } else if (r.attached < r.needed) {
          msg = "SPINDLE ATTACH: Drag from green poles (or tap left/right of each chromosome) to attach cables!";
          color = "#34ff8a";
        } else {
          msg = "METAPHASE LOCKED! All chromatids aligned & attached \u2014 click TRIGGER ANAPHASE!";
          color = "#34ff8a";
        }
      } else if (this.phase === "anaphase") {
        msg = "ANAPHASE: Spindle fibers pulling sister chromatids apart to opposite poles!";
        color = "#34ff8a";
      } else if (this.phase === "telophase") {
        msg = "TELOPHASE: Nuclear envelopes reforming around daughter chromosomes...";
        color = "#22e8ff";
      } else if (this.phase === "cytokinesis") {
        msg = "CYTOKINESIS: Cleavage furrow pinching into two daughter skin cells!";
        color = "#34ff8a";
      } else if (this.phase === "apoptosis") {
        msg = "APOPTOSIS: Programmed cell death safely recycling cell debris...";
        color = "#ffb020";
      }
      this.promptText.setText(msg).setColor(color);
      this.drawPromptPlate();
    }
    drawPromptPlate() {
      this.promptBg.clear();
      const w = this.scale.width;
      const padX = 18;
      const bw = Math.min(w - 32, Math.max(360, this.promptText.width + padX * 2));
      const bh = this.isCompact ? 28 : 32;
      const x = this.promptText.x - bw / 2;
      const y = this.promptText.y - bh / 2;
      this.promptBg.fillStyle(397860, 0.82);
      this.promptBg.fillRoundedRect(x, y, bw, bh, 8);
      this.promptBg.lineStyle(1.5, COLORS.cyan, 0.35);
      this.promptBg.strokeRoundedRect(x, y, bw, bh, 8);
    }
    spawnToast(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: this.isCompact ? "14px" : "16px",
        fontStyle: "700",
        color,
        stroke: "#040b16",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(22);
      this.tweens.add({
        targets: t,
        y: y - 44,
        alpha: 0,
        duration: 1250,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          color,
          size: 2.5 + Math.random() * 3
        });
      }
    }
    triggerShake(intensity, duration) {
      this.shakeIntensity = intensity;
      this.shakeTimer = duration;
    }
    updateHudTexts() {
      this.healPctText.setText(`${Math.round(this.woundHealing)}%`);
      this.riskPctText.setText(`${Math.round(this.tumorRisk)}%`);
      this.energyText.setText(`ATP ${Math.round(this.energy)}`);
      this.scoreText.setText(`SCORE ${this.score.toLocaleString()}`);
      this.multText.setText(`x${this.multiplier.toFixed(2)}`);
      this.waveText.setText(`STAGE ${this.waveIndex + 1}/4`);
      this.drawTopHudBars();
    }
    drawTopHudBars() {
      const w = this.scale.width;
      const topH = this.isCompact ? 48 : 56;
      this.hudGfx.clear();
      this.hudGfx.fillStyle(331293, 0.88);
      this.hudGfx.fillRect(0, 0, w, topH);
      this.hudGfx.lineStyle(1.5, COLORS.cyan, 0.3);
      this.hudGfx.lineBetween(0, topH, w, topH);
      const leftSafe = this.isCoarsePointer ? 62 : 18;
      const barW = Math.min(200, Math.max(105, Math.floor(w * 0.165)));
      const barH = this.isCompact ? 10 : 12;
      const barY = this.isCompact ? 27 : 31;
      const healX = leftSafe;
      this.hudGfx.fillStyle(926262, 1);
      this.hudGfx.fillRoundedRect(healX, barY, barW, barH, 4);
      const healFill = Math.max(0, Math.min(1, this.woundHealing / 100)) * barW;
      if (healFill > 0) {
        this.hudGfx.fillStyle(COLORS.emerald, 0.95);
        this.hudGfx.fillRoundedRect(healX, barY, healFill, barH, 4);
      }
      this.hudGfx.lineStyle(1, COLORS.emerald, 0.55);
      this.hudGfx.strokeRoundedRect(healX, barY, barW, barH, 4);
      const riskX = healX + barW + (this.isCompact ? 14 : 24);
      this.hudGfx.fillStyle(2625562, 1);
      this.hudGfx.fillRoundedRect(riskX, barY, barW, barH, 4);
      const riskFill = Math.max(0, Math.min(1, this.tumorRisk / 100)) * barW;
      if (riskFill > 0) {
        const pulseColor = this.tumorRisk >= 65 ? COLORS.crimson : 16739146;
        this.hudGfx.fillStyle(pulseColor, 0.95);
        this.hudGfx.fillRoundedRect(riskX, barY, riskFill, barH, 4);
      }
      this.hudGfx.lineStyle(1, COLORS.crimson, 0.55);
      this.hudGfx.strokeRoundedRect(riskX, barY, barW, barH, 4);
    }
    drawMuteBtn() {
      this.muteBtnGfx.clear();
      const cx = this.muteBtnHit.x;
      const cy = this.muteBtnHit.y;
      const bw = 52;
      const bh = 34;
      this.muteBtnGfx.fillStyle(labAudio.isMuted() ? 2757664 : 860728, 0.92);
      this.muteBtnGfx.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 7);
      this.muteBtnGfx.lineStyle(1.5, labAudio.isMuted() ? COLORS.crimson : COLORS.cyan, 0.65);
      this.muteBtnGfx.strokeRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 7);
    }
    redrawUpgradeCards() {
      for (const card of this.upgradeCards) {
        const cfg = UPGRADES.find((u) => u.id === card.id);
        const lvl = this.upgradeLevels[card.id];
        const maxed = cfg.maxLevel > 0 && lvl >= cfg.maxLevel;
        const cost = this.getUpgradeCost(card.id);
        const canAfford = !maxed && this.energy >= cost;
        card.bg.clear();
        card.bg.fillStyle(card.hovered && canAfford ? 1256518 : 463910, 0.88);
        card.bg.fillRoundedRect(0, 0, card.width, card.height, 9);
        card.bg.lineStyle(
          canAfford ? 1.8 : 1,
          canAfford ? cfg.accentColor : 2308946,
          canAfford ? 0.9 : 0.6
        );
        card.bg.strokeRoundedRect(0, 0, card.width, card.height, 9);
        const lvlSuffix = cfg.maxLevel > 0 ? ` [${lvl}/${cfg.maxLevel}]` : lvl > 0 ? ` [x${lvl}]` : "";
        card.nameText.setText(cfg.name);
        card.descText.setText(`${cfg.shortDesc}${lvlSuffix}`);
        card.costText.setText(maxed ? "MAX" : `${cost} ATP`).setColor(maxed ? "#34ff8a" : canAfford ? "#ffd166" : "#657d91");
      }
    }
    drawPhaseDial() {
      this.phaseDialGfx.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const dialW = this.isCompact ? 70 : 92;
      const dialX = this.isCompact ? 10 : 18;
      const topY = this.isCompact ? 86 : 108;
      const bottomY = h - (this.isCompact ? 66 : 90);
      const dialH = Math.max(200, bottomY - topY);
      this.phaseDialGfx.fillStyle(397860, 0.82);
      this.phaseDialGfx.fillRoundedRect(dialX, topY, dialW, dialH, 12);
      this.phaseDialGfx.lineStyle(1.5, COLORS.cyan, 0.35);
      this.phaseDialGfx.strokeRoundedRect(dialX, topY, dialW, dialH, 12);
      this.phaseHeaderText.setPosition(dialX + dialW / 2, topY + 18);
      const innerTop = topY + (this.isCompact ? 46 : 54);
      const innerH = dialH - (this.isCompact ? 62 : 76);
      const step = innerH / Math.max(1, PHASE_ORDER.length - 1);
      const cx = dialX + dialW / 2;
      this.phaseDialGfx.lineStyle(2, COLORS.panelBorder, 0.8);
      this.phaseDialGfx.lineBetween(cx, innerTop, cx, innerTop + innerH);
      PHASE_ORDER.forEach((p, idx) => {
        const ny = innerTop + idx * step;
        const active = this.phase === p.id;
        const nodeR = active ? this.isCompact ? 14 : 17 : this.isCompact ? 10 : 13;
        if (active) {
          this.phaseDialGfx.fillStyle(COLORS.cyan, 0.22);
          this.phaseDialGfx.fillCircle(cx, ny, nodeR + 5);
          this.phaseDialGfx.fillStyle(COLORS.emerald, 0.95);
          this.phaseDialGfx.fillCircle(cx, ny, nodeR);
          this.phaseDialGfx.lineStyle(2, 16777215, 0.95);
          this.phaseDialGfx.strokeCircle(cx, ny, nodeR);
        } else {
          this.phaseDialGfx.fillStyle(794164, 1);
          this.phaseDialGfx.fillCircle(cx, ny, nodeR);
          this.phaseDialGfx.lineStyle(1.5, COLORS.panelBorder, 0.9);
          this.phaseDialGfx.strokeCircle(cx, ny, nodeR);
        }
        const lbl = this.phaseDialLabels[idx];
        lbl.setPosition(cx, ny).setColor(active ? "#04121f" : "#8fb2c9").setFontSize(this.isCompact ? "10px" : "11px");
      });
      void w;
    }
    drawMicroscopeReticle() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.reticleGfx.clear();
      const grid = Math.max(38, Math.round(Math.min(w, h) / 14));
      this.reticleGfx.lineStyle(1, COLORS.cyan, 0.06);
      for (let x = this.stageX % grid; x < w; x += grid) {
        this.reticleGfx.lineBetween(x, 0, x, h);
      }
      for (let y = this.stageY % grid; y < h; y += grid) {
        this.reticleGfx.lineBetween(0, y, w, y);
      }
      const ringR = this.cellRadius * 1.18;
      this.reticleGfx.lineStyle(1.5, COLORS.cyan, 0.26);
      this.reticleGfx.strokeCircle(this.stageX, this.stageY, ringR);
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = import_phaser3.default.Math.DegToRad(deg);
        const len = deg % 45 === 0 ? 10 : 5;
        this.reticleGfx.lineStyle(1, COLORS.cyan, deg % 45 === 0 ? 0.45 : 0.2);
        this.reticleGfx.lineBetween(
          this.stageX + Math.cos(rad) * ringR,
          this.stageY + Math.sin(rad) * ringR,
          this.stageX + Math.cos(rad) * (ringR + len),
          this.stageY + Math.sin(rad) * (ringR + len)
        );
      }
      if (this.phase === "interphase" || this.phase === "metaphase") {
        const frac = Math.max(0, Math.min(1, this.turnTimer / this.turnDuration));
        const arcColor = frac > 0.35 ? COLORS.cyan : frac > 0.18 ? COLORS.amber : COLORS.crimson;
        this.reticleGfx.lineStyle(3.5, arcColor, 0.85);
        this.reticleGfx.beginPath();
        this.reticleGfx.arc(
          this.stageX,
          this.stageY,
          ringR + 8,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * frac,
          false
        );
        this.reticleGfx.strokePath();
      }
    }
    drawSpindleFibers() {
      this.spindleGfx.clear();
      if (this.phase === "interphase") {
        const sweepX = Math.cos(this.scanSweepAngle) * (this.cellRadius * 0.86);
        const sweepY = Math.sin(this.scanSweepAngle) * (this.cellRadius * 0.86);
        this.spindleGfx.lineStyle(2, COLORS.cyan, 0.32);
        this.spindleGfx.lineBetween(0, 0, sweepX, sweepY);
        return;
      }
      if (this.phase !== "metaphase" && this.phase !== "anaphase") return;
      const leftPoleX = -this.poleOffset;
      const rightPoleX = this.poleOffset;
      const poleY = 0;
      const pulse = 0.72 + Math.sin(this.elapsedSec * 9) * 0.22;
      if (this.phase === "metaphase") {
        const topY = -this.cellRadius * 0.8;
        const botY = this.cellRadius * 0.8;
        const dashLen = 10;
        const gapLen = 8;
        this.spindleGfx.lineStyle(2.5, COLORS.cyan, 0.75);
        for (let y = topY; y < botY; y += dashLen + gapLen) {
          this.spindleGfx.lineBetween(0, y, 0, Math.min(botY, y + dashLen));
        }
        const total = this.chromatids.length;
        for (let i = 0; i < total; i++) {
          const sy = this.getSlotY(i, total);
          const occupied = this.chromatids.some((c) => c.aligned && c.slotIndex === i);
          this.spindleGfx.lineStyle(2, occupied ? COLORS.emerald : COLORS.magenta, occupied ? 0.85 : 0.65);
          this.spindleGfx.strokeCircle(0, sy, occupied ? 15 : 12);
        }
        for (const c of this.chromatids) {
          const cx = c.lx;
          const cy = c.ly;
          if (c.aligned) {
            if (!c.leftAttached) {
              this.spindleGfx.lineStyle(2.2, COLORS.emerald, pulse);
              this.spindleGfx.strokeCircle(cx - 18, cy, 8);
            }
            if (!c.rightAttached) {
              this.spindleGfx.lineStyle(2.2, COLORS.emerald, pulse);
              this.spindleGfx.strokeCircle(cx + 18, cy, 8);
            }
          }
          if (c.leftAttached) {
            this.drawSpindleCable(leftPoleX, poleY, cx - 10, cy, pulse);
          }
          if (c.rightAttached) {
            this.drawSpindleCable(rightPoleX, poleY, cx + 10, cy, pulse);
          }
        }
        if (this.draggingSpindleFrom) {
          const sx = this.draggingSpindleFrom === "left" ? leftPoleX : rightPoleX;
          this.drawSpindleCable(
            sx,
            poleY,
            this.pointerWorldX - this.stageX,
            this.pointerWorldY - this.stageY,
            0.95
          );
        }
      } else if (this.phase === "anaphase") {
        for (const c of this.chromatids) {
          if (c.leftAttached && c.leftHalf) {
            this.drawSpindleCable(leftPoleX, poleY, c.leftHalf.x - 14, c.leftHalf.y, 0.9);
          }
          if (c.rightAttached && c.rightHalf) {
            this.drawSpindleCable(rightPoleX, poleY, c.rightHalf.x + 14, c.rightHalf.y, 0.9);
          }
        }
      }
    }
    drawSpindleCable(x1, y1, x2, y2, alpha) {
      this.spindleGfx.lineStyle(5.5, COLORS.emerald, alpha * 0.25);
      this.spindleGfx.lineBetween(x1, y1, x2, y2);
      this.spindleGfx.lineStyle(2, 10223560, alpha * 0.95);
      this.spindleGfx.lineBetween(x1, y1, x2, y2);
      this.spindleGfx.fillStyle(COLORS.emerald, alpha);
      this.spindleGfx.fillCircle(x2, y2, 4.5);
    }
    layout(w, h) {
      this.isCompact = w < 920 || h < 500;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const topH = this.isCompact ? 48 : 56;
      const leftSafe = this.isCoarsePointer ? 62 : 18;
      const barW = Math.min(200, Math.max(105, Math.floor(w * 0.165)));
      const labelY = this.isCompact ? 8 : 11;
      this.healLabelText.setPosition(leftSafe, labelY);
      this.healPctText.setPosition(leftSafe + barW, labelY);
      const riskX = leftSafe + barW + (this.isCompact ? 14 : 24);
      this.riskLabelText.setPosition(riskX, labelY);
      this.riskPctText.setPosition(riskX + barW, labelY);
      const rightEdge = w - 14;
      this.muteBtnHit.setPosition(rightEdge - 26, topH / 2);
      this.muteBtnText.setPosition(rightEdge - 26, topH / 2);
      this.drawMuteBtn();
      const telemetryRight = rightEdge - 64;
      const availRight = telemetryRight - (riskX + barW + 12);
      const step = Math.min(120, Math.max(72, Math.floor(availRight / 3.4)));
      this.waveText.setPosition(telemetryRight - step * 0.4, topH / 2);
      this.multText.setPosition(telemetryRight - step * 1.15, topH / 2);
      this.scoreText.setPosition(telemetryRight - step * 2.05, topH / 2);
      this.energyText.setPosition(telemetryRight - step * 3.05, topH / 2);
      const upgW = this.isCompact ? 152 : 182;
      const upgH = this.isCompact ? 46 : 56;
      const upgGap = this.isCompact ? 7 : 10;
      const upgX = w - upgW - (this.isCompact ? 10 : 18);
      const totalUpgH = UPGRADES.length * upgH + (UPGRADES.length - 1) * upgGap;
      const upgStartY = Math.max(topH + 46, h / 2 - totalUpgH / 2);
      this.upgradeCards.forEach((card, idx) => {
        card.width = upgW;
        card.height = upgH;
        card.container.setPosition(upgX, upgStartY + idx * (upgH + upgGap));
        card.nameText.setPosition(9, 7).setFontSize(this.isCompact ? "11px" : "13px");
        card.descText.setPosition(9, this.isCompact ? 24 : 30).setFontSize(this.isCompact ? "10px" : "11px");
        card.costText.setPosition(upgW - 9, 7).setFontSize(this.isCompact ? "10px" : "12px");
        card.zone.setSize(upgW, upgH);
      });
      this.redrawUpgradeCards();
      const leftBound = this.isCompact ? 86 : 122;
      const rightBound = upgX - 12;
      const topBound = topH + (this.isCompact ? 42 : 50);
      const bottomBound = h - (this.isCompact ? 64 : 82);
      this.stageX = Math.round((leftBound + rightBound) / 2);
      this.stageY = Math.round((topBound + bottomBound) / 2);
      const availW = Math.max(180, rightBound - leftBound);
      const availH = Math.max(160, bottomBound - topBound);
      this.cellRadius = Math.round(Math.min(availW * 0.34, availH * 0.41, 178));
      this.poleOffset = Math.round(this.cellRadius * 0.8);
      this.cellContainer.setPosition(this.stageX, this.stageY);
      const cellScale = this.cellRadius * 2 / 512;
      if (this.phase !== "telophase" && this.phase !== "apoptosis") {
        this.cellSprite.setScale(cellScale);
      }
      const poleScale = Math.max(0.2, this.cellRadius / 155 * 0.28);
      if (this.leftPole.visible) {
        this.leftPole.setPosition(-this.poleOffset, 0).setScale(poleScale);
        this.rightPole.setPosition(this.poleOffset, 0).setScale(poleScale);
      }
      this.syncFibroblastHelpers();
      this.promptText.setPosition(this.stageX, topH + (this.isCompact ? 18 : 22)).setFontSize(this.isCompact ? "12px" : "14px");
      this.drawPromptPlate();
      this.statusBannerText.setPosition(this.stageX, bottomBound + 22);
      this.drawTopHudBars();
      this.drawPhaseDial();
      this.rebuildActionButtons();
    }
    syncSharedState() {
      const r = this.getMetaphaseReadiness();
      sharedState.screen = this.runEnded ? "gameover" : "playing";
      sharedState.score = this.score;
      sharedState.highScore = Math.max(getCachedRecord().highScore, this.score);
      sharedState.lives = Math.max(0, Math.round(100 - this.tumorRisk));
      sharedState.woundHealing = Math.round(this.woundHealing);
      sharedState.tumorRisk = Math.round(this.tumorRisk);
      sharedState.energy = Math.round(this.energy);
      sharedState.multiplier = this.multiplier;
      sharedState.wave = this.waveIndex + 1;
      sharedState.phase = this.phase;
      sharedState.cellDamaged = this.currentCellDamaged;
      sharedState.alignedCount = r.aligned;
      sharedState.attachedCount = r.attached;
      sharedState.totalChromatids = this.chromatids.length;
      sharedState.muted = labAudio.isMuted();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsedSec += dt;
      this.phaseTimer += dt;
      this.scanSweepAngle += dt * 1.9;
      if (this.shakeTimer > 0) {
        this.shakeTimer -= dt;
        const sx = (Math.random() - 0.5) * this.shakeIntensity;
        const sy = (Math.random() - 0.5) * this.shakeIntensity;
        this.cellContainer.setPosition(this.stageX + sx, this.stageY + sy);
      } else {
        this.cellContainer.setPosition(this.stageX, this.stageY);
      }
      if (this.leftPole.visible) {
        this.leftPole.rotation += dt * 0.7;
        this.rightPole.rotation -= dt * 0.7;
      }
      this.fibroblasts.forEach((fb, idx) => {
        const angle = this.elapsedSec * 0.85 + idx / Math.max(1, this.fibroblasts.length) * Math.PI * 2;
        const orbitR = this.cellRadius * 1.07;
        fb.setPosition(
          this.stageX + Math.cos(angle) * orbitR,
          this.stageY + Math.sin(angle) * orbitR
        );
        fb.setRotation(angle + Math.PI / 2);
      });
      if (!this.runEnded) {
        this.updatePhaseLogic(dt);
      }
      this.drawMicroscopeReticle();
      this.drawSpindleFibers();
      this.drawPhaseDial();
      this.updateParticles(dt);
    }
    updatePhaseLogic(dt) {
      if (this.phase === "interphase") {
        const maxR = this.cellRadius * 0.56;
        for (const c of this.chromatids) {
          c.lx += c.vx * dt;
          c.ly += c.vy * dt;
          const d = Math.hypot(c.lx, c.ly);
          if (d > maxR) {
            c.vx *= -1;
            c.vy *= -1;
            c.lx = c.lx / d * maxR;
            c.ly = c.ly / d * maxR;
          }
          c.sprite.setPosition(c.lx, c.ly);
        }
        if (this.cellIndex > 2) {
          this.turnTimer -= dt;
          if (this.turnTimer <= 0) {
            this.handleApprove();
          }
        }
      } else if (this.phase === "prophase") {
        if (this.phaseTimer >= 0.88) {
          this.enterMetaphase();
        }
      } else if (this.phase === "metaphase") {
        const maxR = this.cellRadius * 0.68;
        for (const c of this.chromatids) {
          if (!c.aligned && !c.dragging) {
            c.lx += c.vx * dt;
            c.ly += c.vy * dt;
            const d = Math.hypot(c.lx, c.ly);
            if (d > maxR) {
              c.vx *= -1;
              c.vy *= -1;
              c.lx = c.lx / d * maxR;
              c.ly = c.ly / d * maxR;
            }
          }
          c.sprite.setPosition(c.lx, c.ly);
        }
        if (this.upgradeLevels.fibroblast > 0) {
          this.fibroblastTimer -= dt;
          if (this.fibroblastTimer <= 0) {
            const unaligned = this.chromatids.find((c) => !c.aligned && !c.dragging);
            if (unaligned) {
              this.snapChromatidToEquator(unaligned);
              this.spawnBurst(this.stageX + unaligned.lx, this.stageY + unaligned.ly, COLORS.gold, 10);
            }
            this.fibroblastTimer = Math.max(0.9, 3 - this.upgradeLevels.fibroblast * 0.65);
          }
        }
        if (this.cellIndex > 1) {
          this.turnTimer -= dt;
          if (this.turnTimer <= 0) {
            this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.72, "PREMATURE ANAPHASE!", "#ffb020");
            this.handleTriggerAnaphase();
          }
        }
      } else if (this.phase === "anaphase") {
        const progress = Math.min(1, this.phaseTimer / 0.85);
        const ease = 1 - Math.pow(1 - progress, 3);
        for (const c of this.chromatids) {
          if (c.leftHalf && c.leftTargetX !== void 0 && c.leftTargetY !== void 0) {
            c.leftHalf.setPosition(
              import_phaser3.default.Math.Linear(c.lx - 6, c.leftTargetX, ease),
              import_phaser3.default.Math.Linear(c.ly, c.leftTargetY, ease)
            );
          }
          if (c.rightHalf && c.rightTargetX !== void 0 && c.rightTargetY !== void 0) {
            c.rightHalf.setPosition(
              import_phaser3.default.Math.Linear(c.lx + 6, c.rightTargetX, ease),
              import_phaser3.default.Math.Linear(c.ly, c.rightTargetY, ease)
            );
          }
        }
        if (this.phaseTimer >= 0.9) {
          this.enterTelophase();
        }
      } else if (this.phase === "telophase") {
        if (this.phaseTimer >= 0.68) {
          this.enterCytokinesis();
        }
      } else if (this.phase === "cytokinesis") {
        if (this.phaseTimer >= 0.95) {
          this.spawnNextCell();
        }
      } else if (this.phase === "apoptosis") {
        if (this.phaseTimer >= 0.5) {
          this.spawnNextCell();
        }
      }
    }
    updateParticles(dt) {
      this.fxGfx.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
        const alpha = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
  };

  // src/scenes/ResultScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var ResultScene = class extends import_phaser4.default.Scene {
    stats;
    bg;
    panelContainer;
    panelGfx;
    replayBtnGfx;
    replayBtnHit;
    starting = false;
    constructor() {
      super("ResultScene");
    }
    init(data) {
      this.starting = false;
      this.stats = {
        won: Boolean(data?.won),
        score: Number.isFinite(data?.score) ? Number(data?.score) : 0,
        highScore: Number.isFinite(data?.highScore) ? Number(data?.highScore) : 0,
        woundHealing: Number.isFinite(data?.woundHealing) ? Number(data?.woundHealing) : 0,
        tumorRisk: Number.isFinite(data?.tumorRisk) ? Number(data?.tumorRisk) : 0,
        healthyDivisions: Number.isFinite(data?.healthyDivisions) ? Number(data?.healthyDivisions) : 0,
        damagedHalted: Number.isFinite(data?.damagedHalted) ? Number(data?.damagedHalted) : 0,
        damagedApproved: Number.isFinite(data?.damagedApproved) ? Number(data?.damagedApproved) : 0,
        perfectMetaphases: Number.isFinite(data?.perfectMetaphases) ? Number(data?.perfectMetaphases) : 0,
        brokenDivisions: Number.isFinite(data?.brokenDivisions) ? Number(data?.brokenDivisions) : 0,
        maxMultiplier: Number.isFinite(data?.maxMultiplier) ? Number(data?.maxMultiplier) : 1,
        waveReached: Number.isFinite(data?.waveReached) ? Number(data?.waveReached) : 1,
        elapsedSec: Number.isFinite(data?.elapsedSec) ? Number(data?.elapsedSec) : 0
      };
    }
    create() {
      updateGlobalScreen("gameover");
      this.cameras.main.setBackgroundColor(COLORS.bgDeep);
      this.bg = this.add.image(0, 0, "microscope_bg").setOrigin(0.5, 0.5).setDepth(0);
      const accent = this.stats.won ? COLORS.emerald : COLORS.crimson;
      const accentHex = this.stats.won ? "#34ff8a" : "#ff3b5c";
      this.panelContainer = this.add.container(0, 0).setDepth(10);
      this.panelGfx = this.add.graphics();
      this.panelContainer.add(this.panelGfx);
      let grade = "C";
      if (this.stats.won) {
        if (this.stats.tumorRisk <= 15 && this.stats.brokenDivisions === 0) grade = "S";
        else if (this.stats.tumorRisk <= 40) grade = "A";
        else grade = "B";
      } else if (this.stats.woundHealing >= 60) {
        grade = "C";
      } else {
        grade = "D";
      }
      const headline = this.stats.won ? "WOUND 100% HEALED" : "TUMOR RISK CRITICAL";
      const subline = this.stats.won ? "Clean mitotic repair restored healthy epidermal tissue!" : "Unchecked DNA errors triggered uncontrolled tumor growth.";
      const titleText = this.add.text(0, -148, headline, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "40px",
        fontStyle: "700",
        color: accentHex,
        stroke: "#04121f",
        strokeThickness: 5
      }).setOrigin(0.5);
      const subText = this.add.text(0, -104, subline, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        color: "#bfd8ea"
      }).setOrigin(0.5);
      const mins = Math.floor(this.stats.elapsedSec / 60);
      const secs = Math.floor(this.stats.elapsedSec % 60);
      const timeStr = `${mins}:${secs.toString().padStart(2, "0")}`;
      const leftCol = [
        `FINAL SCORE:  ${this.stats.score.toLocaleString()}`,
        `HIGH SCORE:   ${this.stats.highScore.toLocaleString()}`,
        `WOUND HEALED: ${Math.round(this.stats.woundHealing)}%`,
        `TUMOR RISK:   ${Math.round(this.stats.tumorRisk)}%`
      ].join("\n");
      const rightCol = [
        `CLEAN DIVISIONS:  ${this.stats.healthyDivisions}`,
        `MUTATIONS HALTED: ${this.stats.damagedHalted}`,
        `PERFECT METAPHASE:${this.stats.perfectMetaphases}`,
        `REPAIR TIME:      ${timeStr}`
      ].join("\n");
      const leftText = this.add.text(-260, -54, leftCol, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "700",
        color: "#eef8ff",
        lineSpacing: 12
      }).setOrigin(0, 0);
      const rightText = this.add.text(10, -54, rightCol, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "700",
        color: "#22e8ff",
        lineSpacing: 12
      }).setOrigin(0, 0);
      const gradeBadge = this.add.text(255, -24, grade, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "64px",
        fontStyle: "700",
        color: "#ffd166",
        stroke: "#04121f",
        strokeThickness: 6
      }).setOrigin(0.5);
      const gradeLabel = this.add.text(255, 28, "LAB GRADE", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "700",
        color: "#8fb2c9"
      }).setOrigin(0.5);
      this.replayBtnGfx = this.add.graphics();
      const replayText = this.add.text(0, 124, "PLAY AGAIN", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "22px",
        fontStyle: "700",
        color: "#04121f"
      }).setOrigin(0.5);
      this.replayBtnHit = this.add.zone(0, 124, 240, 54).setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.drawReplayBtn(false, accent);
      this.replayBtnHit.on("pointerover", () => this.drawReplayBtn(true, accent));
      this.replayBtnHit.on("pointerout", () => this.drawReplayBtn(false, accent));
      this.replayBtnHit.on("pointerdown", () => this.restartGame());
      this.panelContainer.add([
        titleText,
        subText,
        leftText,
        rightText,
        gradeBadge,
        gradeLabel,
        this.replayBtnGfx,
        replayText,
        this.replayBtnHit
      ]);
      const onKeyDown = (ev) => {
        if (ev.code === "Space" || ev.code === "Enter") {
          this.restartGame();
        }
      };
      window.addEventListener("keydown", onKeyDown);
      this.layout(this.scale.width, this.scale.height, accent);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height, accent);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        window.removeEventListener("keydown", onKeyDown);
      });
    }
    drawReplayBtn(hover, accent) {
      this.replayBtnGfx.clear();
      const bw = 240;
      const bh = 54;
      this.replayBtnGfx.fillStyle(hover ? 16777215 : accent, 1);
      this.replayBtnGfx.fillRoundedRect(-bw / 2, 124 - bh / 2, bw, bh, 12);
      this.replayBtnGfx.lineStyle(2, 16777215, 0.85);
      this.replayBtnGfx.strokeRoundedRect(-bw / 2, 124 - bh / 2, bw, bh, 12);
    }
    layout(w, h, accent) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const scale = Math.min(1, w / 740, h / 420);
      this.panelContainer.setPosition(w / 2, h / 2);
      this.panelContainer.setScale(Math.max(0.64, scale));
      this.panelGfx.clear();
      this.panelGfx.fillStyle(397343, 0.88);
      this.panelGfx.fillRoundedRect(-330, -186, 660, 366, 18);
      this.panelGfx.lineStyle(2.5, accent, 0.85);
      this.panelGfx.strokeRoundedRect(-330, -186, 660, 366, 18);
    }
    restartGame() {
      if (this.starting) return;
      this.starting = true;
      labAudio.playApprove();
      this.scene.start("GameScene");
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    backgroundColor: "#050a14",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      pixelArt: false
    },
    scene: [BootScene, TitleScene, GameScene, ResultScene]
  };
  var game = new import_phaser5.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    state: sharedState,
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dtMs = seconds * 1e3 / steps;
      let now = performance.now();
      for (let i = 0; i < steps; i++) {
        now += dtMs;
        game.step(now, dtMs);
      }
    },
    pause() {
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUJWMVhzNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vc3JjL3N0YXRlQnJpZGdlLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmVzdWx0U2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBSZXN1bHRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1Jlc3VsdFNjZW5lJztcbmltcG9ydCB7IHNoYXJlZFN0YXRlIH0gZnJvbSAnLi9zdGF0ZUJyaWRnZSc7XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzA1MGExNCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICBwaXhlbEFydDogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBHYW1lU2NlbmUsIFJlc3VsdFNjZW5lXSxcbn07XG5cbmNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG5nYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuXG4vLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHNoYXJlZFN0YXRlLFxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgIGNvbnN0IGR0TXMgPSAoc2Vjb25kcyAqIDEwMDApIC8gc3RlcHM7XG4gICAgbGV0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgbm93ICs9IGR0TXM7XG4gICAgICBnYW1lLnN0ZXAobm93LCBkdE1zKTtcbiAgICB9XG4gIH0sXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIGdhbWUubG9vcC5zbGVlcCgpO1xuICB9LFxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgZ2FtZS5sb29wLndha2UoKTtcbiAgfSxcbn07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBoeWRyYXRlUmVjb3JkIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWljcm9zY29wZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbWljcm9zY29wZV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NlbGxfaGVhbHRoeScsICdhc3NldHMvc3ByaXRlcy9jZWxsX2hlYWx0aHkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjZWxsX2RhbWFnZWQnLCAnYXNzZXRzL3Nwcml0ZXMvY2VsbF9kYW1hZ2VkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2hyb21hdGlkX2hlYWx0aHknLCAnYXNzZXRzL3Nwcml0ZXMvY2hyb21hdGlkX2hlYWx0aHkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaHJvbWF0aWRfZGFtYWdlZCcsICdhc3NldHMvc3ByaXRlcy9jaHJvbWF0aWRfZGFtYWdlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nocm9tYXRpZF9oYWxmJywgJ2Fzc2V0cy9zcHJpdGVzL2Nocm9tYXRpZF9oYWxmLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2VudHJvc29tZScsICdhc3NldHMvc3ByaXRlcy9jZW50cm9zb21lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmlicm9ibGFzdCcsICdhc3NldHMvc3ByaXRlcy9maWJyb2JsYXN0LnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHZvaWQgbGFiQXVkaW8ucHJlbG9hZEJnbSgpO1xuICAgIGNvbnN0IHdhaXRGb250cyA9IGRvY3VtZW50LmZvbnRzPy5yZWFkeVxuICAgICAgPyBQcm9taXNlLnJhY2UoW1xuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiB3aW5kb3cuc2V0VGltZW91dChyZXNvbHZlLCAxMjAwKSksXG4gICAgICAgIF0pXG4gICAgICA6IFByb21pc2UucmVzb2x2ZSgpO1xuXG4gICAgdm9pZCBQcm9taXNlLmFsbChbd2FpdEZvbnRzLCBoeWRyYXRlUmVjb3JkKCldKS50aGVuKCgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lICYmIHRoaXMuc2NlbmUuaXNBY3RpdmUoJ0Jvb3RTY2VuZScpKSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbUxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NlbGx1bGFyX2luc3BlY3Rvcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZEJnbSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5iZ21Mb2FkZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vbWljcm9zY29weV9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWRCZ20oKS50aGVuKCgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZnhCdXMoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIGZyZXFTdGFydDogbnVtYmVyLFxuICAgIGZyZXFFbmQ6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlLFxuICAgIHZvbHVtZTogbnVtYmVyLFxuICAgIGRlbGF5ID0gMFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZSArIGRlbGF5O1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSB0eXBlO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcVN0YXJ0LCBub3cpO1xuICAgIGlmIChmcmVxRW5kICE9PSBmcmVxU3RhcnQpIHtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShNYXRoLm1heCgyMCwgZnJlcUVuZCksIG5vdyArIGR1cmF0aW9uKTtcbiAgICB9XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodm9sdW1lLCBub3cgKyAwLjAxMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvbik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgZHVyYXRpb24gKyAwLjAyKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheU5vaXNlKGR1cmF0aW9uOiBudW1iZXIsIGZpbHRlckZyZXE6IG51bWJlciwgdm9sdW1lOiBudW1iZXIsIGRlbGF5ID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lICsgZGVsYXk7XG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiBkdXJhdGlvbikpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIE1hdGguZXhwKCgtaSAvIGJ1ZmZlclNpemUpICogMy41KTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZpbHRlckZyZXEsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMi4wLCBub3cpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvbik7XG4gICAgc3JjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBzcmMuc3RhcnQobm93KTtcbiAgICBzcmMuc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcGxheVNjYW4oKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSg1MjAsIDc4MCwgMC4xNCwgJ3NpbmUnLCAwLjE0KTtcbiAgICB0aGlzLnBsYXlUb25lKDEwNDAsIDExODAsIDAuMSwgJ3RyaWFuZ2xlJywgMC4wOCwgMC4wNSk7XG4gIH1cblxuICBwbGF5QXBwcm92ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDQ0MCwgNTU0LCAwLjExLCAnc2luZScsIDAuMTgsIDApO1xuICAgIHRoaXMucGxheVRvbmUoNjU5LCA4ODAsIDAuMTgsICd0cmlhbmdsZScsIDAuMTYsIDAuMDcpO1xuICB9XG5cbiAgcGxheUFwb3B0b3NpcygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDYyMCwgMTgwLCAwLjIyLCAnc2F3dG9vdGgnLCAwLjExLCAwKTtcbiAgICB0aGlzLnBsYXlOb2lzZSgwLjI0LCAxNDAwLCAwLjE4LCAwLjAyKTtcbiAgICB0aGlzLnBsYXlUb25lKDMyMCwgNDgwLCAwLjE2LCAnc2luZScsIDAuMTQsIDAuMTUpO1xuICB9XG5cbiAgcGxheVJlcGFpcigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDM5MiwgNTIzLCAwLjEyLCAnc2luZScsIDAuMTUsIDApO1xuICAgIHRoaXMucGxheVRvbmUoNTIzLCA2NTksIDAuMTIsICdzaW5lJywgMC4xNSwgMC4wOCk7XG4gICAgdGhpcy5wbGF5VG9uZSg2NTksIDEwNDYsIDAuMiwgJ3RyaWFuZ2xlJywgMC4xNiwgMC4xNik7XG4gIH1cblxuICBwbGF5R3JhYigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDM0MCwgNDYwLCAwLjA3LCAnc2luZScsIDAuMTIpO1xuICB9XG5cbiAgcGxheUVxdWF0b3JTbmFwKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNTg3LCA4ODAsIDAuMTIsICd0cmlhbmdsZScsIDAuMTgsIDApO1xuICAgIHRoaXMucGxheVRvbmUoMTE3NCwgMTMxOCwgMC4wOSwgJ3NpbmUnLCAwLjEsIDAuMDQpO1xuICB9XG5cbiAgcGxheVNwaW5kbGVBdHRhY2goY29tYm9JbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmFzZSA9IDQ0MCAqIE1hdGgucG93KDEuMDksIE1hdGgubWluKGNvbWJvSW5kZXgsIDEwKSk7XG4gICAgdGhpcy5wbGF5VG9uZShiYXNlLCBiYXNlICogMS4yNSwgMC4xMSwgJ3RyaWFuZ2xlJywgMC4xNywgMCk7XG4gICAgdGhpcy5wbGF5VG9uZShiYXNlICogMiwgYmFzZSAqIDIuMSwgMC4wOCwgJ3NpbmUnLCAwLjA5LCAwLjAzKTtcbiAgfVxuXG4gIHBsYXlBbmFwaGFzZVB1bGwoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgyMjAsIDU2MCwgMC4zNSwgJ3NpbmUnLCAwLjE2LCAwKTtcbiAgICB0aGlzLnBsYXlOb2lzZSgwLjMyLCA5MDAsIDAuMTIsIDApO1xuICAgIHRoaXMucGxheVRvbmUoNDQwLCA2NjAsIDAuMjgsICd0cmlhbmdsZScsIDAuMTIsIDAuMTIpO1xuICB9XG5cbiAgcGxheUN5dG9raW5lc2lzUG9wKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoMzMwLCA2NjAsIDAuMTQsICdzaW5lJywgMC4yLCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDUyMywgNzg0LCAwLjE2LCAndHJpYW5nbGUnLCAwLjE4LCAwLjA4KTtcbiAgICB0aGlzLnBsYXlUb25lKDc4NCwgMTA0NiwgMC4yNCwgJ3NpbmUnLCAwLjE4LCAwLjE2KTtcbiAgfVxuXG4gIHBsYXlXYXJuaW5nQWxhcm0oKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgyNjAsIDE5MCwgMC4xNiwgJ3Nhd3Rvb3RoJywgMC4xOCwgMCk7XG4gICAgdGhpcy5wbGF5VG9uZSgyMzAsIDE1MCwgMC4yMiwgJ3Nhd3Rvb3RoJywgMC4yLCAwLjE0KTtcbiAgfVxuXG4gIHBsYXlVcGdyYWRlKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNTIzLCA2NTksIDAuMSwgJ3RyaWFuZ2xlJywgMC4xNiwgMCk7XG4gICAgdGhpcy5wbGF5VG9uZSg2NTksIDc4NCwgMC4xLCAndHJpYW5nbGUnLCAwLjE2LCAwLjA3KTtcbiAgICB0aGlzLnBsYXlUb25lKDc4NCwgMTA0NiwgMC4yLCAnc2luZScsIDAuMTgsIDAuMTQpO1xuICB9XG5cbiAgcGxheVdhdmVDbGVhcigpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMsIDY1OSwgNzg0LCAxMDQ2XTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpKSA9PiB7XG4gICAgICB0aGlzLnBsYXlUb25lKG4sIG4gKiAxLjAyLCAwLjE4LCAndHJpYW5nbGUnLCAwLjE1LCBpICogMC4wOCk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMsIDY1OSwgNzg0LCAxMDQ2LCAxMzE4XTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpKSA9PiB7XG4gICAgICB0aGlzLnBsYXlUb25lKG4sIG4gKiAxLjAxLCAwLjI4LCAndHJpYW5nbGUnLCAwLjE3LCBpICogMC4xKTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFszMzAsIDI5MywgMjQ2LCAxOTZdO1xuICAgIG5vdGVzLmZvckVhY2goKG4sIGkpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUobiwgbiAqIDAuOTYsIDAuMjgsICdzYXd0b290aCcsIDAuMTMsIGkgKiAwLjEzKTtcbiAgICB9KTtcbiAgfVxuXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDY4MCwgNTIwLCAwLjA1LCAnc2luZScsIDAuMSk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNhdmVSZWNvcmQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnY2VsbHVsYXJfaW5zcGVjdG9yX3JlY29yZF92MSc7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEOiBTYXZlUmVjb3JkID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RUaW1lU2VjOiAwLFxuICB3aW5zOiAwLFxufTtcblxubGV0IGNhY2hlZFJlY29yZDogU2F2ZVJlY29yZCA9IHsgLi4uREVGQVVMVF9SRUNPUkQgfTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldENhY2hlZFJlY29yZCgpOiBTYXZlUmVjb3JkIHtcbiAgcmV0dXJuIGNhY2hlZFJlY29yZDtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVSZWNvcmQoKTogUHJvbWlzZTxTYXZlUmVjb3JkPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZVJlY29yZD4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1JFQ09SRCk7XG4gICAgY2FjaGVkUmVjb3JkID0ge1xuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3Py5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoU2NvcmUpKSA6IDAsXG4gICAgICBiZXN0VGltZVNlYzogTnVtYmVyLmlzRmluaXRlKHJhdz8uYmVzdFRpbWVTZWMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5iZXN0VGltZVNlYykpIDogMCxcbiAgICAgIHdpbnM6IE51bWJlci5pc0Zpbml0ZShyYXc/LndpbnMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy53aW5zKSkgOiAwLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIGNhY2hlZFJlY29yZCA9IHsgLi4uREVGQVVMVF9SRUNPUkQgfTtcbiAgfVxuICByZXR1cm4gY2FjaGVkUmVjb3JkO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcmVjb3JkUnVuT3V0Y29tZShzY29yZTogbnVtYmVyLCB3b246IGJvb2xlYW4sIGVsYXBzZWRTZWM6IG51bWJlcik6IFByb21pc2U8U2F2ZVJlY29yZD4ge1xuICBjb25zdCBuZXh0OiBTYXZlUmVjb3JkID0ge1xuICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoY2FjaGVkUmVjb3JkLmhpZ2hTY29yZSwgTWF0aC5yb3VuZChzY29yZSkpLFxuICAgIGJlc3RUaW1lU2VjOlxuICAgICAgd29uICYmIGVsYXBzZWRTZWMgPiAwXG4gICAgICAgID8gY2FjaGVkUmVjb3JkLmJlc3RUaW1lU2VjID4gMFxuICAgICAgICAgID8gTWF0aC5taW4oY2FjaGVkUmVjb3JkLmJlc3RUaW1lU2VjLCBNYXRoLnJvdW5kKGVsYXBzZWRTZWMpKVxuICAgICAgICAgIDogTWF0aC5yb3VuZChlbGFwc2VkU2VjKVxuICAgICAgICA6IGNhY2hlZFJlY29yZC5iZXN0VGltZVNlYyxcbiAgICB3aW5zOiBjYWNoZWRSZWNvcmQud2lucyArICh3b24gPyAxIDogMCksXG4gIH07XG4gIGNhY2hlZFJlY29yZCA9IG5leHQ7XG4gIHRyeSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCBuZXh0KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHN0b3JhZ2UgZmFpbHVyZXMgaW4gc2FuZGJveGVkIGVudmlyb25tZW50c1xuICB9XG4gIHJldHVybiBuZXh0O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENPTE9SUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBsYWJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGdldENhY2hlZFJlY29yZCB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHsgdXBkYXRlR2xvYmFsU2NyZWVuIH0gZnJvbSAnLi4vc3RhdGVCcmlkZ2UnO1xuXG5pbnRlcmZhY2UgRmxvYXRpbmdTcGVjaW1lbiB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgcHVsc2VPZmZzZXQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJldGljbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BlY2ltZW5zOiBGbG9hdGluZ1NwZWNpbWVuW10gPSBbXTtcbiAgcHJpdmF0ZSB1aUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhcnRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFydEJ0bkhpdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHN0YXJ0QnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1YnRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRlc2NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmVzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhZGdlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1RpdGxlU2NlbmUnKTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5zcGVjaW1lbnMgPSBbXTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB1cGRhdGVHbG9iYWxTY3JlZW4oJ3RpdGxlJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKENPTE9SUy5iZ0RlZXApO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtaWNyb3Njb3BlX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnJldGljbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuXG4gICAgLy8gQW1iaWVudCBmbG9hdGluZyBtaWNyb3Njb3B5IHNwZWNpbWVuc1xuICAgIGNvbnN0IHNwZWNzID0gW1xuICAgICAgeyBrZXk6ICdjZWxsX2hlYWx0aHknLCB4OiAwLjE2LCB5OiAwLjI4LCBzY2FsZTogMC4zNiwgdng6IDYsIHZ5OiA0LCByb3Q6IDAuMDggfSxcbiAgICAgIHsga2V5OiAnY2VsbF9oZWFsdGh5JywgeDogMC44NCwgeTogMC43Miwgc2NhbGU6IDAuNDIsIHZ4OiAtNSwgdnk6IC00LCByb3Q6IC0wLjA2IH0sXG4gICAgICB7IGtleTogJ2NlbGxfZGFtYWdlZCcsIHg6IDAuODIsIHk6IDAuMjQsIHNjYWxlOiAwLjI4LCB2eDogLTcsIHZ5OiA1LCByb3Q6IDAuMTIgfSxcbiAgICAgIHsga2V5OiAnY2hyb21hdGlkX2hlYWx0aHknLCB4OiAwLjIyLCB5OiAwLjcyLCBzY2FsZTogMC4zOCwgdng6IDgsIHZ5OiAtNiwgcm90OiAwLjM1IH0sXG4gICAgICB7IGtleTogJ2NlbnRyb3NvbWUnLCB4OiAwLjc2LCB5OiAwLjUsIHNjYWxlOiAwLjI4LCB2eDogLTQsIHZ5OiA2LCByb3Q6IDAuNSB9LFxuICAgICAgeyBrZXk6ICdmaWJyb2JsYXN0JywgeDogMC4xNSwgeTogMC41Miwgc2NhbGU6IDAuMzQsIHZ4OiA5LCB2eTogMywgcm90OiAtMC4xNSB9LFxuICAgIF07XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHNwZWNzLmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHcgKiBzLngsIGggKiBzLnksIHMua2V5KVxuICAgICAgICAuc2V0U2NhbGUocy5zY2FsZSlcbiAgICAgICAgLnNldEFscGhhKHMua2V5LnN0YXJ0c1dpdGgoJ2NlbGwnKSA/IDAuNTIgOiAwLjcyKVxuICAgICAgICAuc2V0RGVwdGgoMik7XG4gICAgICB0aGlzLnNwZWNpbWVucy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBpbWcsXG4gICAgICAgIHZ4OiBzLnZ4LFxuICAgICAgICB2eTogcy52eSxcbiAgICAgICAgcm90U3BlZWQ6IHMucm90LFxuICAgICAgICBiYXNlU2NhbGU6IHMuc2NhbGUsXG4gICAgICAgIHB1bHNlT2Zmc2V0OiBpZHggKiAxLjEsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIENlbnRlciB0aXRsZSBVSSBjb250YWluZXJcbiAgICB0aGlzLnVpQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmJhZGdlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZCh0aGlzLmJhZGdlR2Z4KTtcblxuICAgIHRoaXMudGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDAsICdDRUxMVUxBUiBJTlNQRUNUT1InLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc1NHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnNzAwJyxcbiAgICAgICAgY29sb3I6ICcjZWVmOGZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTIxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNDgsICdNSVRPU0lTIFFVQUxJVFkgQ09OVFJPTCAgXHUyMDIyICBTQ1JBUEVEIEtORUUgUkVQQUlSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJzcwMCcsXG4gICAgICAgIGNvbG9yOiAnIzIyZThmZicsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5kZXNjVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgNixcbiAgICAgICAgJ0luc3BlY3QgUy9HMiBETkEgY2hlY2twb2ludHMsIGhhbHQgbXV0YXRlZCBjZWxscyBiZWZvcmUgdHVtb3JzIGZvcm0sXFxuYWxpZ24gc2lzdGVyIGNocm9tYXRpZHMgb24gdGhlIG1ldGFwaGFzZSBlcXVhdG9yLCBhbmQgZ3VpZGUgY2xlYW4gbWl0b3Npcy4nLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjYmZkOGVhJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDYsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFN0YXJ0IENUQSBidXR0b25cbiAgICB0aGlzLnN0YXJ0QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3RhcnRCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDk2LCAnU1RBUlQgSU5TUEVDVElPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICBjb2xvcjogJyMwNDEyMWYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG5IaXQgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgOTYsIDI4NCwgNTgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmRyYXdTdGFydEJ1dHRvbihmYWxzZSk7XG5cbiAgICB0aGlzLnN0YXJ0QnRuSGl0Lm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHRoaXMuZHJhd1N0YXJ0QnV0dG9uKHRydWUpKTtcbiAgICB0aGlzLnN0YXJ0QnRuSGl0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4gdGhpcy5kcmF3U3RhcnRCdXR0b24oZmFsc2UpKTtcbiAgICB0aGlzLnN0YXJ0QnRuSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMubGF1bmNoR2FtZSgpKTtcblxuICAgIGNvbnN0IHJlYyA9IGdldENhY2hlZFJlY29yZCgpO1xuICAgIGNvbnN0IHJlY29yZExpbmUgPVxuICAgICAgcmVjLmhpZ2hTY29yZSA+IDBcbiAgICAgICAgPyBgSElHSCBTQ09SRTogJHtyZWMuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9ICAgXHUyMDIyICAgV09VTkRTIEhFQUxFRDogJHtyZWMud2luc31gXG4gICAgICAgIDogJ1RBUkdFVDogMTAwJSBXT1VORCBIRUFMSU5HICBcdTIwMjIgIEtFRVAgVFVNT1IgUklTSyA8IDEwMCUnO1xuXG4gICAgdGhpcy5iZXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxNTIsIHJlY29yZExpbmUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcyA/PyBmYWxzZTtcbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAxODIsXG4gICAgICAgIGlzQ29hcnNlXG4gICAgICAgICAgPyAnVGFwICYgZHJhZyBjaHJvbWF0aWRzIFx1MjAyMiBUYXAga2luZXRvY2hvcmVzIHRvIGF0dGFjaCBzcGluZGxlcydcbiAgICAgICAgICA6ICdEcmFnICYgY2xpY2sgd2l0aCBtb3VzZSAgXHUyMDIyICBTaG9ydGN1dHM6IFtBXSBBcHByb3ZlICBbSF0gSGFsdCAgW1NwYWNlXSBBbmFwaGFzZScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM4ZmIyYzknLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnRpdGxlVGV4dCxcbiAgICAgIHRoaXMuc3VidGl0bGVUZXh0LFxuICAgICAgdGhpcy5kZXNjVGV4dCxcbiAgICAgIHRoaXMuc3RhcnRCdG5CZyxcbiAgICAgIHRoaXMuc3RhcnRCdG5UZXh0LFxuICAgICAgdGhpcy5zdGFydEJ0bkhpdCxcbiAgICAgIHRoaXMuYmVzdFRleHQsXG4gICAgICB0aGlzLmhpbnRUZXh0LFxuICAgIF0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc3RhcnRcbiAgICBjb25zdCBvbktleURvd24gPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgdGhpcy5sYXVuY2hHYW1lKCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5RG93bik7XG5cbiAgICAvLyBFeHBvc2Ugc3RhcnRHYW1lIGhvb2sgb24gd2luZG93LmdhbWVcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXJ0R2FtZSA9ICgpID0+IHRoaXMubGF1bmNoR2FtZSgpO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5RG93bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFydEJ1dHRvbihob3ZlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IGJ3ID0gMjg0O1xuICAgIGNvbnN0IGJoID0gNTg7XG4gICAgY29uc3QgeCA9IC1idyAvIDI7XG4gICAgY29uc3QgeSA9IDk2IC0gYmggLyAyO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsU3R5bGUoaG92ZXIgPyAweDVlZmZiMCA6IENPTE9SUy5lbWVyYWxkLCAxKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIGJ3LCBiaCwgMTIpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5saW5lU3R5bGUoMi41LCAweGZmZmZmZiwgaG92ZXIgPyAwLjk1IDogMC42KTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgYncsIGJoLCAxMik7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIENvdmVyIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBEcmF3IHN1YnRsZSBtaWNyb3Njb3B5IHZpZXdwb3J0IHJldGljbGVcbiAgICB0aGlzLnJldGljbGVHZnguY2xlYXIoKTtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG4gICAgY29uc3QgciA9IE1hdGgubWluKHcsIGgpICogMC40NDtcblxuICAgIHRoaXMucmV0aWNsZUdmeC5saW5lU3R5bGUoMSwgQ09MT1JTLmN5YW4sIDAuMDgpO1xuICAgIGNvbnN0IGdyaWRTdGVwID0gTWF0aC5tYXgoNDAsIE1hdGgucm91bmQoTWF0aC5taW4odywgaCkgLyAxNCkpO1xuICAgIGZvciAobGV0IHggPSBjeCAlIGdyaWRTdGVwOyB4IDwgdzsgeCArPSBncmlkU3RlcCkge1xuICAgICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVCZXR3ZWVuKHgsIDAsIHgsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gY3kgJSBncmlkU3RlcDsgeSA8IGg7IHkgKz0gZ3JpZFN0ZXApIHtcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5saW5lQmV0d2VlbigwLCB5LCB3LCB5KTtcbiAgICB9XG5cbiAgICB0aGlzLnJldGljbGVHZngubGluZVN0eWxlKDEuNSwgQ09MT1JTLmN5YW4sIDAuMjIpO1xuICAgIHRoaXMucmV0aWNsZUdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCByKTtcbiAgICB0aGlzLnJldGljbGVHZngubGluZVN0eWxlKDEsIENPTE9SUy5tYWdlbnRhLCAwLjE2KTtcbiAgICB0aGlzLnJldGljbGVHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuNzYpO1xuXG4gICAgLy8gU2NhbGUgVUkgY29udGFpbmVyIGNsZWFubHkgZm9yIHNtYWxsL3Bob25lIHNjcmVlbnNcbiAgICBjb25zdCBjb21wYWN0U2NhbGUgPSBNYXRoLm1pbigxLCB3IC8gNzYwLCBoIC8gNDYwKTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5zZXRTY2FsZShNYXRoLm1heCgwLjY2LCBjb21wYWN0U2NhbGUpKTtcblxuICAgIC8vIERyYXcgZGllZ2V0aWMgbWljcm9zY29weSB0aXRsZSBwbGF0ZVxuICAgIHRoaXMuYmFkZ2VHZnguY2xlYXIoKTtcbiAgICB0aGlzLmJhZGdlR2Z4LmZpbGxTdHlsZSgweDA2MTAxZiwgMC43OCk7XG4gICAgdGhpcy5iYWRnZUdmeC5maWxsUm91bmRlZFJlY3QoLTM1MCwgLTE1OCwgNzAwLCAzNjgsIDE4KTtcbiAgICB0aGlzLmJhZGdlR2Z4LmxpbmVTdHlsZSgyLCBDT0xPUlMuY3lhbiwgMC40NSk7XG4gICAgdGhpcy5iYWRnZUdmeC5zdHJva2VSb3VuZGVkUmVjdCgtMzUwLCAtMTU4LCA3MDAsIDM2OCwgMTgpO1xuICAgIC8vIENvcm5lciByZXRpY2xlIGJyYWNrZXRzXG4gICAgY29uc3QgYiA9IDE4O1xuICAgIHRoaXMuYmFkZ2VHZngubGluZVN0eWxlKDMsIENPTE9SUy5lbWVyYWxkLCAwLjkpO1xuICAgIC8vIFRvcC1sZWZ0XG4gICAgdGhpcy5iYWRnZUdmeC5saW5lQmV0d2VlbigtMzUwLCAtMTU4ICsgYiwgLTM1MCwgLTE1OCk7XG4gICAgdGhpcy5iYWRnZUdmeC5saW5lQmV0d2VlbigtMzUwLCAtMTU4LCAtMzUwICsgYiwgLTE1OCk7XG4gICAgLy8gVG9wLXJpZ2h0XG4gICAgdGhpcy5iYWRnZUdmeC5saW5lQmV0d2VlbigzNTAgLSBiLCAtMTU4LCAzNTAsIC0xNTgpO1xuICAgIHRoaXMuYmFkZ2VHZngubGluZUJldHdlZW4oMzUwLCAtMTU4LCAzNTAsIC0xNTggKyBiKTtcbiAgICAvLyBCb3R0b20tbGVmdFxuICAgIHRoaXMuYmFkZ2VHZngubGluZUJldHdlZW4oLTM1MCwgMjEwIC0gYiwgLTM1MCwgMjEwKTtcbiAgICB0aGlzLmJhZGdlR2Z4LmxpbmVCZXR3ZWVuKC0zNTAsIDIxMCwgLTM1MCArIGIsIDIxMCk7XG4gICAgLy8gQm90dG9tLXJpZ2h0XG4gICAgdGhpcy5iYWRnZUdmeC5saW5lQmV0d2VlbigzNTAgLSBiLCAyMTAsIDM1MCwgMjEwKTtcbiAgICB0aGlzLmJhZGdlR2Z4LmxpbmVCZXR3ZWVuKDM1MCwgMjEwLCAzNTAsIDIxMCAtIGIpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXVuY2hHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBsYWJBdWRpby5wbGF5QXBwcm92ZSgpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwZWNpbWVucykge1xuICAgICAgcy5zcHJpdGUueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnNwcml0ZS55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMuc3ByaXRlLnJvdGF0aW9uICs9IHMucm90U3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNiArIHMucHVsc2VPZmZzZXQpICogMC4wNDtcbiAgICAgIHMuc3ByaXRlLnNldFNjYWxlKHMuYmFzZVNjYWxlICogcHVsc2UpO1xuICAgICAgaWYgKHMuc3ByaXRlLnggPCAtODApIHMuc3ByaXRlLnggPSB3ICsgODA7XG4gICAgICBpZiAocy5zcHJpdGUueCA+IHcgKyA4MCkgcy5zcHJpdGUueCA9IC04MDtcbiAgICAgIGlmIChzLnNwcml0ZS55IDwgLTgwKSBzLnNwcml0ZS55ID0gaCArIDgwO1xuICAgICAgaWYgKHMuc3ByaXRlLnkgPiBoICsgODApIHMuc3ByaXRlLnkgPSAtODA7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgVXBncmFkZUNvbmZpZywgV2F2ZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09MT1JTID0ge1xuICBiZ0RlZXA6IDB4MDUwYTE0LFxuICBwYW5lbEJnOiAweDA5MTUyNixcbiAgcGFuZWxCb3JkZXI6IDB4MWU0ZDZiLFxuICBjeWFuOiAweDIyZThmZixcbiAgdGVhbDogMHgxMGI5ODEsXG4gIGVtZXJhbGQ6IDB4MzRmZjhhLFxuICBtYWdlbnRhOiAweGZmM2VlOCxcbiAgbWFnZW50YVNvZnQ6IDB4ZjQ3MmI2LFxuICBhbWJlcjogMHhmZmIwMjAsXG4gIGNyaW1zb246IDB4ZmYzYjVjLFxuICBnb2xkOiAweGZmZDE2NixcbiAgd2hpdGU6IDB4ZWVmOGZmLFxuICBtdXRlZFRleHQ6IDB4OGZiMmM5LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFBIQVNFX09SREVSID0gW1xuICB7IGlkOiAnaW50ZXJwaGFzZScsIGNvZGU6ICdTL0cyJywgbGFiZWw6ICdTL0cyIENIRUNLUE9JTlQnIH0sXG4gIHsgaWQ6ICdwcm9waGFzZScsIGNvZGU6ICdQJywgbGFiZWw6ICdQUk9QSEFTRScgfSxcbiAgeyBpZDogJ21ldGFwaGFzZScsIGNvZGU6ICdNJywgbGFiZWw6ICdNRVRBUEhBU0UnIH0sXG4gIHsgaWQ6ICdhbmFwaGFzZScsIGNvZGU6ICdBJywgbGFiZWw6ICdBTkFQSEFTRScgfSxcbiAgeyBpZDogJ3RlbG9waGFzZScsIGNvZGU6ICdUJywgbGFiZWw6ICdURUxPUEhBU0UnIH0sXG4gIHsgaWQ6ICdjeXRva2luZXNpcycsIGNvZGU6ICdDJywgbGFiZWw6ICdDWVRPS0lORVNJUycgfSxcbl0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBXQVZFUzogV2F2ZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgd2F2ZTogMSxcbiAgICB0aXRsZTogJ1NUQUdFIDE6IFNVUkZBQ0UgQUJSQVNJT04nLFxuICAgIG1pbkhlYWxpbmc6IDAsXG4gICAgbWF4SGVhbGluZzogMjUsXG4gICAgY2hyb21hdGlkQ291bnQ6IDIsXG4gICAgZGFtYWdlQ2hhbmNlOiAwLjM1LFxuICAgIHN1YnRsZURhbWFnZUNoYW5jZTogMC4wLFxuICAgIHR1cm5UaW1lU2VjOiAyOCxcbiAgICBkcmlmdFNwZWVkOiA4LFxuICAgIGhlYWxQZXJDZWxsOiAxMCxcbiAgfSxcbiAge1xuICAgIHdhdmU6IDIsXG4gICAgdGl0bGU6ICdTVEFHRSAyOiBFUElERVJNQUwgQlJFQUNIJyxcbiAgICBtaW5IZWFsaW5nOiAyNSxcbiAgICBtYXhIZWFsaW5nOiA1MCxcbiAgICBjaHJvbWF0aWRDb3VudDogMyxcbiAgICBkYW1hZ2VDaGFuY2U6IDAuNCxcbiAgICBzdWJ0bGVEYW1hZ2VDaGFuY2U6IDAuMyxcbiAgICB0dXJuVGltZVNlYzogMjQsXG4gICAgZHJpZnRTcGVlZDogMTUsXG4gICAgaGVhbFBlckNlbGw6IDksXG4gIH0sXG4gIHtcbiAgICB3YXZlOiAzLFxuICAgIHRpdGxlOiAnU1RBR0UgMzogREVSTUFMIFJFUEFJUicsXG4gICAgbWluSGVhbGluZzogNTAsXG4gICAgbWF4SGVhbGluZzogNzUsXG4gICAgY2hyb21hdGlkQ291bnQ6IDMsXG4gICAgZGFtYWdlQ2hhbmNlOiAwLjQ1LFxuICAgIHN1YnRsZURhbWFnZUNoYW5jZTogMC41NSxcbiAgICB0dXJuVGltZVNlYzogMjEsXG4gICAgZHJpZnRTcGVlZDogMjIsXG4gICAgaGVhbFBlckNlbGw6IDksXG4gIH0sXG4gIHtcbiAgICB3YXZlOiA0LFxuICAgIHRpdGxlOiAnU1RBR0UgNDogREVFUCBUSVNTVUUgQ0xPU1VSRScsXG4gICAgbWluSGVhbGluZzogNzUsXG4gICAgbWF4SGVhbGluZzogMTAwLFxuICAgIGNocm9tYXRpZENvdW50OiA0LFxuICAgIGRhbWFnZUNoYW5jZTogMC41LFxuICAgIHN1YnRsZURhbWFnZUNoYW5jZTogMC43LFxuICAgIHR1cm5UaW1lU2VjOiAxOSxcbiAgICBkcmlmdFNwZWVkOiAyOCxcbiAgICBoZWFsUGVyQ2VsbDogMTAsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERVM6IFVwZ3JhZGVDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnZmlicm9ibGFzdCcsXG4gICAgbmFtZTogJ0ZpYnJvYmxhc3QnLFxuICAgIHNob3J0RGVzYzogJ0F1dG8tYWxpZ25zIEROQScsXG4gICAgYmFzZUNvc3Q6IDMwLFxuICAgIGNvc3RTdGVwOiAyNSxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBhY2NlbnRDb2xvcjogQ09MT1JTLmdvbGQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NwaW5kbGUnLFxuICAgIG5hbWU6ICdTcGluZGxlIExvY2snLFxuICAgIHNob3J0RGVzYzogJ0F1dG8tY2FibGVzICsgc25hcCcsXG4gICAgYmFzZUNvc3Q6IDI1LFxuICAgIGNvc3RTdGVwOiAyMCxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBhY2NlbnRDb2xvcjogQ09MT1JTLmVtZXJhbGQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Byb2xpZmVyYXRpb24nLFxuICAgIG5hbWU6ICdQcm9saWZlcmF0ZScsXG4gICAgc2hvcnREZXNjOiAnKzI1JSBoZWFsICYgc2NvcmUnLFxuICAgIGJhc2VDb3N0OiAzNSxcbiAgICBjb3N0U3RlcDogMzAsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgYWNjZW50Q29sb3I6IENPTE9SUy5jeWFuLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzY2FycmluZycsXG4gICAgbmFtZTogJ1NjYXIgU2VhbCcsXG4gICAgc2hvcnREZXNjOiAnKzEyJSBoZWFsIC8gKzYlIHJpc2snLFxuICAgIGJhc2VDb3N0OiAyMCxcbiAgICBjb3N0U3RlcDogMTAsXG4gICAgbWF4TGV2ZWw6IDAsXG4gICAgYWNjZW50Q29sb3I6IENPTE9SUy5hbWJlcixcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBCQUxBTkNFID0ge1xuICBzdGFydGluZ0VuZXJneTogMzAsXG4gIHJlcGFpckVuZXJneUNvc3Q6IDIwLFxuICBoYWx0SGVhbHRoeVBlbmFsdHlFbmVyZ3k6IDEwLFxuICBoYWx0RGFtYWdlZFJld2FyZEVuZXJneTogMTgsXG4gIGhhbHREYW1hZ2VkUmV3YXJkU2NvcmU6IDE1MCxcbiAgY2xlYW5EaXZpc2lvblJld2FyZEVuZXJneTogMjIsXG4gIGNsZWFuRGl2aXNpb25CYXNlU2NvcmU6IDI1MCxcbiAgcGVyZmVjdEJvbnVzU2NvcmU6IDEwMCxcbiAgZGFtYWdlZEFwcHJvdmVkVHVtb3JTcGlrZTogMjAsXG4gIGJyb2tlbkRpdmlzaW9uQmFzZVR1bW9yU3Bpa2U6IDE0LFxuICBicm9rZW5EaXZpc2lvblBlckVycm9yVHVtb3JTcGlrZTogNyxcbiAgdGltZW91dFR1bW9yU3Bpa2U6IDEyLFxuICBtYXhNdWx0aXBsaWVyOiA0LjAsXG4gIG11bHRpcGxpZXJTdGVwOiAwLjI1LFxuICBzY2FySGVhbEFtb3VudDogMTIsXG4gIHNjYXJUdW1vclJpc2s6IDYsXG59IGFzIGNvbnN0O1xuIiwgImltcG9ydCB7IEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRDYWNoZWRSZWNvcmQgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcblxuZXhwb3J0IGNvbnN0IHNoYXJlZFN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCA9IHtcbiAgc2NyZWVuOiAndGl0bGUnLFxuICBzY29yZTogMCxcbiAgaGlnaFNjb3JlOiAwLFxuICBsaXZlczogMTAwLFxuICB3b3VuZEhlYWxpbmc6IDAsXG4gIHR1bW9yUmlzazogMCxcbiAgZW5lcmd5OiAzMCxcbiAgbXVsdGlwbGllcjogMSxcbiAgd2F2ZTogMSxcbiAgcGhhc2U6ICdpbnRlcnBoYXNlJyxcbiAgY2VsbERhbWFnZWQ6IGZhbHNlLFxuICBhbGlnbmVkQ291bnQ6IDAsXG4gIGF0dGFjaGVkQ291bnQ6IDAsXG4gIHRvdGFsQ2hyb21hdGlkczogMixcbiAgbXV0ZWQ6IGZhbHNlLFxuICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIHVwZGF0ZUdsb2JhbFNjcmVlbihzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInKTogdm9pZCB7XG4gIHNoYXJlZFN0YXRlLnNjcmVlbiA9IHNjcmVlbjtcbiAgc2hhcmVkU3RhdGUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc2hhcmVkU3RhdGUuaGlnaFNjb3JlLCBnZXRDYWNoZWRSZWNvcmQoKS5oaWdoU2NvcmUpO1xuICBzaGFyZWRTdGF0ZS5tdXRlZCA9IGxhYkF1ZGlvLmlzTXV0ZWQoKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCQUxBTkNFLCBDT0xPUlMsIFBIQVNFX09SREVSLCBVUEdSQURFUywgV0FWRVMgfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgQ2VsbFBoYXNlLCBSdW5TdGF0cywgVXBncmFkZUlkLCBXYXZlQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnZXRDYWNoZWRSZWNvcmQsIHJlY29yZFJ1bk91dGNvbWUgfSBmcm9tICcuLi9zdG9yYWdlJztcbmltcG9ydCB7IHNoYXJlZFN0YXRlLCB1cGRhdGVHbG9iYWxTY3JlZW4gfSBmcm9tICcuLi9zdGF0ZUJyaWRnZSc7XG5cbmludGVyZmFjZSBDaHJvbWF0aWRFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZGFtYWdlZDogYm9vbGVhbjtcbiAgLyoqIExvY2FsIG9mZnNldCBmcm9tIHN0YWdlIGNlbnRlciAqL1xuICBseDogbnVtYmVyO1xuICBseTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzbG90SW5kZXg6IG51bWJlcjtcbiAgYWxpZ25lZDogYm9vbGVhbjtcbiAgbGVmdEF0dGFjaGVkOiBib29sZWFuO1xuICByaWdodEF0dGFjaGVkOiBib29sZWFuO1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbiAgLyoqIERhdWdodGVyIGhhbHZlcyBjcmVhdGVkIGR1cmluZyBBbmFwaGFzZSAqL1xuICBsZWZ0SGFsZj86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmlnaHRIYWxmPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsZWZ0VGFyZ2V0WD86IG51bWJlcjtcbiAgbGVmdFRhcmdldFk/OiBudW1iZXI7XG4gIHJpZ2h0VGFyZ2V0WD86IG51bWJlcjtcbiAgcmlnaHRUYXJnZXRZPzogbnVtYmVyO1xuICBkaXNqdW5jdGlvbkVycm9yPzogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFjdGlvbkJ1dHRvbiB7XG4gIGlkOiBzdHJpbmc7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgZW5hYmxlZDogYm9vbGVhbjtcbiAgaG92ZXJlZDogYm9vbGVhbjtcbiAgb25DbGljazogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFVwZ3JhZGVDYXJkIHtcbiAgaWQ6IFVwZ3JhZGVJZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGRlc2NUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY29zdFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB6b25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGhvdmVyZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmV0aWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzcGluZGxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaGFzZURpYWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gQ2VsbCAmIG9yZ2FuZWxsZXNcbiAgcHJpdmF0ZSBjZWxsQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjZWxsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRhdWdodGVyTGVmdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkYXVnaHRlclJpZ2h0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxlZnRQb2xlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0UG9sZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjaHJvbWF0aWRzOiBDaHJvbWF0aWRFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGZpYnJvYmxhc3RzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gSFVEIHRleHQgZWxlbWVudHNcbiAgcHJpdmF0ZSBoZWFsTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVhbFBjdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByaXNrTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmlza1BjdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmVyZ3lUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXVsdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3YXZlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb21wdEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByb21wdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwaGFzZUhlYWRlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwaGFzZURpYWxMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBtdXRlQnRuR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkhpdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBBY3Rpb24gYnV0dG9ucyAmIHVwZ3JhZGVzXG4gIHByaXZhdGUgYWN0aW9uQnV0dG9uczogQWN0aW9uQnV0dG9uW10gPSBbXTtcbiAgcHJpdmF0ZSB1cGdyYWRlQ2FyZHM6IFVwZ3JhZGVDYXJkW10gPSBbXTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnlcbiAgcHJpdmF0ZSBzdGFnZVggPSA2NDA7XG4gIHByaXZhdGUgc3RhZ2VZID0gMzYwO1xuICBwcml2YXRlIGNlbGxSYWRpdXMgPSAxNTU7XG4gIHByaXZhdGUgcG9sZU9mZnNldCA9IDEyNDtcbiAgcHJpdmF0ZSBpc0NvbXBhY3QgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBHYW1lcGxheSBzdGF0ZVxuICBwcml2YXRlIHBoYXNlOiBDZWxsUGhhc2UgPSAnaW50ZXJwaGFzZSc7XG4gIHByaXZhdGUgcGhhc2VUaW1lciA9IDA7XG4gIHByaXZhdGUgdHVyblRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0dXJuRHVyYXRpb24gPSAyODtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSBjZWxsSW5kZXggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRDZWxsRGFtYWdlZCA9IGZhbHNlO1xuICBwcml2YXRlIGN1cnJlbnRDZWxsU3VidGxlRGFtYWdlID0gZmFsc2U7XG4gIHByaXZhdGUgYW5hcGhhc2VFcnJvcnMgPSAwO1xuXG4gIHByaXZhdGUgd291bmRIZWFsaW5nID0gMDtcbiAgcHJpdmF0ZSB0dW1vclJpc2sgPSAwO1xuICBwcml2YXRlIGVuZXJneTogbnVtYmVyID0gQkFMQU5DRS5zdGFydGluZ0VuZXJneTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbXVsdGlwbGllciA9IDEuMDtcbiAgcHJpdmF0ZSB3YXZlSW5kZXggPSAwO1xuICBwcml2YXRlIHJ1bkVuZGVkID0gZmFsc2U7XG5cbiAgLy8gVXBncmFkZXMgc3RhdGVcbiAgcHJpdmF0ZSB1cGdyYWRlTGV2ZWxzOiBSZWNvcmQ8VXBncmFkZUlkLCBudW1iZXI+ID0ge1xuICAgIGZpYnJvYmxhc3Q6IDAsXG4gICAgc3BpbmRsZTogMCxcbiAgICBwcm9saWZlcmF0aW9uOiAwLFxuICAgIHNjYXJyaW5nOiAwLFxuICB9O1xuICBwcml2YXRlIGZpYnJvYmxhc3RUaW1lciA9IDA7XG5cbiAgLy8gU3RhdHNcbiAgcHJpdmF0ZSBoZWFsdGh5RGl2aXNpb25zID0gMDtcbiAgcHJpdmF0ZSBkYW1hZ2VkSGFsdGVkID0gMDtcbiAgcHJpdmF0ZSBkYW1hZ2VkQXBwcm92ZWQgPSAwO1xuICBwcml2YXRlIHBlcmZlY3RNZXRhcGhhc2VzID0gMDtcbiAgcHJpdmF0ZSBicm9rZW5EaXZpc2lvbnMgPSAwO1xuICBwcml2YXRlIG1heE11bHRpcGxpZXIgPSAxLjA7XG5cbiAgLy8gSW50ZXJhY3Rpb24gc3RhdGVcbiAgcHJpdmF0ZSBkcmFnZ2luZ0Nocm9tYXRpZDogQ2hyb21hdGlkRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ2dpbmdTcGluZGxlRnJvbTogJ2xlZnQnIHwgJ3JpZ2h0JyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBvaW50ZXJXb3JsZFggPSAwO1xuICBwcml2YXRlIHBvaW50ZXJXb3JsZFkgPSAwO1xuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIHNoYWtlSW50ZW5zaXR5ID0gMDtcbiAgcHJpdmF0ZSBzY2FuU3dlZXBBbmdsZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ2ludGVycGhhc2UnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy50dXJuVGltZXIgPSAwO1xuICAgIHRoaXMudHVybkR1cmF0aW9uID0gV0FWRVNbMF0udHVyblRpbWVTZWM7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLmNlbGxJbmRleCA9IDA7XG4gICAgdGhpcy5jdXJyZW50Q2VsbERhbWFnZWQgPSBmYWxzZTtcbiAgICB0aGlzLmN1cnJlbnRDZWxsU3VidGxlRGFtYWdlID0gZmFsc2U7XG4gICAgdGhpcy5hbmFwaGFzZUVycm9ycyA9IDA7XG5cbiAgICB0aGlzLndvdW5kSGVhbGluZyA9IDA7XG4gICAgdGhpcy50dW1vclJpc2sgPSAwO1xuICAgIHRoaXMuZW5lcmd5ID0gQkFMQU5DRS5zdGFydGluZ0VuZXJneTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm11bHRpcGxpZXIgPSAxLjA7XG4gICAgdGhpcy53YXZlSW5kZXggPSAwO1xuICAgIHRoaXMucnVuRW5kZWQgPSBmYWxzZTtcblxuICAgIHRoaXMudXBncmFkZUxldmVscyA9IHtcbiAgICAgIGZpYnJvYmxhc3Q6IDAsXG4gICAgICBzcGluZGxlOiAwLFxuICAgICAgcHJvbGlmZXJhdGlvbjogMCxcbiAgICAgIHNjYXJyaW5nOiAwLFxuICAgIH07XG4gICAgdGhpcy5maWJyb2JsYXN0VGltZXIgPSAwO1xuXG4gICAgdGhpcy5oZWFsdGh5RGl2aXNpb25zID0gMDtcbiAgICB0aGlzLmRhbWFnZWRIYWx0ZWQgPSAwO1xuICAgIHRoaXMuZGFtYWdlZEFwcHJvdmVkID0gMDtcbiAgICB0aGlzLnBlcmZlY3RNZXRhcGhhc2VzID0gMDtcbiAgICB0aGlzLmJyb2tlbkRpdmlzaW9ucyA9IDA7XG4gICAgdGhpcy5tYXhNdWx0aXBsaWVyID0gMS4wO1xuXG4gICAgdGhpcy5jaHJvbWF0aWRzID0gW107XG4gICAgdGhpcy5maWJyb2JsYXN0cyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5hY3Rpb25CdXR0b25zID0gW107XG4gICAgdGhpcy51cGdyYWRlQ2FyZHMgPSBbXTtcbiAgICB0aGlzLnBoYXNlRGlhbExhYmVscyA9IFtdO1xuICAgIHRoaXMuZHJhZ2dpbmdDaHJvbWF0aWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dpbmdTcGluZGxlRnJvbSA9IG51bGw7XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gMDtcbiAgICB0aGlzLnNjYW5Td2VlcEFuZ2xlID0gMDtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMgPz8gZmFsc2U7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdXBkYXRlR2xvYmFsU2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKENPTE9SUy5iZ0RlZXApO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtaWNyb3Njb3BlX2JnJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5yZXRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcblxuICAgIC8vIENlbGwgY29udGFpbmVyIChjZW50ZXIgb2YgbWljcm9zY29wZSBzdGFnZSlcbiAgICB0aGlzLmNlbGxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5jZWxsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NlbGxfaGVhbHRoeScpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZGF1Z2h0ZXJMZWZ0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NlbGxfaGVhbHRoeScpLnNldE9yaWdpbigwLjUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZGF1Z2h0ZXJSaWdodFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjZWxsX2hlYWx0aHknKS5zZXRPcmlnaW4oMC41KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmxlZnRQb2xlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NlbnRyb3NvbWUnKS5zZXRPcmlnaW4oMC41KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJpZ2h0UG9sZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjZW50cm9zb21lJykuc2V0T3JpZ2luKDAuNSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBFcXVhdG9yICYgc3BpbmRsZSBjYWJsZXMgZHJhd24gaW5zaWRlIGNlbGxDb250YWluZXIgcmlnaHQgYWJvdmUgbWVtYnJhbmUgYW5kIGJlbG93IGNocm9tYXRpZHMvcG9sZXNcbiAgICB0aGlzLnNwaW5kbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuY2VsbENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5jZWxsU3ByaXRlLFxuICAgICAgdGhpcy5kYXVnaHRlckxlZnRTcHJpdGUsXG4gICAgICB0aGlzLmRhdWdodGVyUmlnaHRTcHJpdGUsXG4gICAgICB0aGlzLnNwaW5kbGVHZngsXG4gICAgICB0aGlzLmxlZnRQb2xlLFxuICAgICAgdGhpcy5yaWdodFBvbGUsXG4gICAgXSk7XG5cbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcblxuICAgIC8vIEhVRCBsYXllcnNcbiAgICB0aGlzLmh1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMucGhhc2VEaWFsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5wcm9tcHRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy5jcmVhdGVIdWRFbGVtZW50cygpO1xuICAgIHRoaXMuY3JlYXRlVXBncmFkZUNhcmRzKCk7XG4gICAgdGhpcy5iaW5kUG9pbnRlckludGVyYWN0aW9ucygpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkU2hvcnRjdXRzKCk7XG5cbiAgICAvLyBSZWdpc3RlciBkZWJ1Zy90ZXN0IGhvb2tzIG9uIHdpbmRvdy5nYW1lXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5hcHByb3ZlQ2VsbCA9ICgpID0+IHRoaXMuaGFuZGxlQXBwcm92ZSgpO1xuICAgICAgd2luZG93LmdhbWUuaGFsdENlbGwgPSAoKSA9PiB0aGlzLmhhbmRsZUhhbHQoKTtcbiAgICAgIHdpbmRvdy5nYW1lLmF1dG9BbGlnbkFuZEF0dGFjaCA9ICgpID0+IHRoaXMuZGVidWdBbGlnbkFuZEF0dGFjaEFsbCgpO1xuICAgICAgd2luZG93LmdhbWUudHJpZ2dlckFuYXBoYXNlID0gKCkgPT4gdGhpcy5oYW5kbGVUcmlnZ2VyQW5hcGhhc2UoKTtcbiAgICAgIHdpbmRvdy5nYW1lLmJ1eVVwZ3JhZGUgPSAoaWQ6IFVwZ3JhZGVJZCkgPT4gdGhpcy5wdXJjaGFzZVVwZ3JhZGUoaWQpO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBTcGF3biBmaXJzdCBza2luIGNlbGwhXG4gICAgdGhpcy5zcGF3bk5leHRDZWxsKCk7XG4gICAgdGhpcy5zeW5jU2hhcmVkU3RhdGUoKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMudW5iaW5kS2V5Ym9hcmRTaG9ydGN1dHMoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkRWxlbWVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgZm9udCA9ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICB0aGlzLmhlYWxMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1dPVU5EIEhFQUxJTkcnLCB7IGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTJweCcsIGZvbnRTdHlsZTogJzcwMCcsIGNvbG9yOiAnIzM0ZmY4YScgfSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5oZWFsUGN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMCUnLCB7IGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTNweCcsIGZvbnRTdHlsZTogJzcwMCcsIGNvbG9yOiAnI2VlZjhmZicgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMClcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLnJpc2tMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RVTU9SIFJJU0snLCB7IGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTJweCcsIGZvbnRTdHlsZTogJzcwMCcsIGNvbG9yOiAnI2ZmNWM3YScgfSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5yaXNrUGN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMCUnLCB7IGZvbnRGYW1pbHk6IGZvbnQsIGZvbnRTaXplOiAnMTNweCcsIGZvbnRTdHlsZTogJzcwMCcsIGNvbG9yOiAnI2VlZjhmZicgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMClcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLmVuZXJneVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FUUCAzMCcsIHsgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxNnB4JywgZm9udFN0eWxlOiAnNzAwJywgY29sb3I6ICcjZmZkMTY2JyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHsgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxNnB4JywgZm9udFN0eWxlOiAnNzAwJywgY29sb3I6ICcjZWVmOGZmJyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLm11bHRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICd4MS4wJywgeyBmb250RmFtaWx5OiBmb250LCBmb250U2l6ZTogJzE0cHgnLCBmb250U3R5bGU6ICc3MDAnLCBjb2xvcjogJyMyMmU4ZmYnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDE2KTtcblxuICAgIHRoaXMud2F2ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQUdFIDEvNCcsIHsgZm9udEZhbWlseTogZm9udCwgZm9udFNpemU6ICcxM3B4JywgZm9udFN0eWxlOiAnNzAwJywgY29sb3I6ICcjOGZiMmM5JyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLnByb21wdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udCxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnNzAwJyxcbiAgICAgICAgY29sb3I6ICcjZWVmOGZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE2KTtcblxuICAgIHRoaXMucGhhc2VIZWFkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDRUxMIENZQ0xFJywge1xuICAgICAgICBmb250RmFtaWx5OiBmb250LFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICBjb2xvcjogJyMyMmU4ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE2KTtcblxuICAgIHRoaXMucGhhc2VEaWFsTGFiZWxzID0gUEhBU0VfT1JERVIubWFwKChwKSA9PlxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgcC5jb2RlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogZm9udCxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJzcwMCcsXG4gICAgICAgICAgY29sb3I6ICcjOGZiMmM5JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNilcbiAgICApO1xuXG4gICAgdGhpcy5zdGF0dXNCYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGZvbnQsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJzcwMCcsXG4gICAgICAgIGNvbG9yOiAnIzM0ZmY4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTYpO1xuXG4gICAgLy8gTXV0ZSB0b2dnbGUgYnV0dG9uICh0b3AtcmlnaHQsID49NDRweCB0YXAgdGFyZ2V0KVxuICAgIHRoaXMubXV0ZUJ0bkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiQXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udCxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnNzAwJyxcbiAgICAgICAgY29sb3I6ICcjZWVmOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNyk7XG4gICAgdGhpcy5tdXRlQnRuSGl0ID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDUyLCA0NClcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG5IaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBsYWJBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgICB0aGlzLmRyYXdNdXRlQnRuKCk7XG4gICAgICBzaGFyZWRTdGF0ZS5tdXRlZCA9IG11dGVkO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVVcGdyYWRlQ2FyZHMoKTogdm9pZCB7XG4gICAgY29uc3QgZm9udCA9ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBVUEdSQURFUykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE2KTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBjZmcubmFtZSwge1xuICAgICAgICBmb250RmFtaWx5OiBmb250LFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICBjb2xvcjogJyNlZWY4ZmYnLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBkZXNjVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgY2ZnLnNob3J0RGVzYywge1xuICAgICAgICBmb250RmFtaWx5OiBmb250LFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM5ZmMyZDknLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBjb3N0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGAke2NmZy5iYXNlQ29zdH0gQVRQYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IGZvbnQsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxNDgsIDU0KS5zZXRPcmlnaW4oMCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgY29udGFpbmVyLmFkZChbYmcsIG5hbWVUZXh0LCBkZXNjVGV4dCwgY29zdFRleHQsIHpvbmVdKTtcblxuICAgICAgY29uc3QgY2FyZDogVXBncmFkZUNhcmQgPSB7XG4gICAgICAgIGlkOiBjZmcuaWQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmcsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICBkZXNjVGV4dCxcbiAgICAgICAgY29zdFRleHQsXG4gICAgICAgIHpvbmUsXG4gICAgICAgIHdpZHRoOiAxNTIsXG4gICAgICAgIGhlaWdodDogNTQsXG4gICAgICAgIGhvdmVyZWQ6IGZhbHNlLFxuICAgICAgfTtcbiAgICAgIHpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBjYXJkLmhvdmVyZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnJlZHJhd1VwZ3JhZGVDYXJkcygpO1xuICAgICAgfSk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBjYXJkLmhvdmVyZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5yZWRyYXdVcGdyYWRlQ2FyZHMoKTtcbiAgICAgIH0pO1xuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMucHVyY2hhc2VVcGdyYWRlKGNmZy5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudXBncmFkZUNhcmRzLnB1c2goY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRVcGdyYWRlQ29zdChpZDogVXBncmFkZUlkKTogbnVtYmVyIHtcbiAgICBjb25zdCBjZmcgPSBVUEdSQURFUy5maW5kKCh1KSA9PiB1LmlkID09PSBpZCkhO1xuICAgIHJldHVybiBjZmcuYmFzZUNvc3QgKyB0aGlzLnVwZ3JhZGVMZXZlbHNbaWRdICogY2ZnLmNvc3RTdGVwO1xuICB9XG5cbiAgcHJpdmF0ZSBwdXJjaGFzZVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnJ1bkVuZGVkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2ZnID0gVVBHUkFERVMuZmluZCgodSkgPT4gdS5pZCA9PT0gaWQpO1xuICAgIGlmICghY2ZnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbHZsID0gdGhpcy51cGdyYWRlTGV2ZWxzW2lkXTtcbiAgICBpZiAoY2ZnLm1heExldmVsID4gMCAmJiBsdmwgPj0gY2ZnLm1heExldmVsKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY29zdCA9IHRoaXMuZ2V0VXBncmFkZUNvc3QoaWQpO1xuICAgIGlmICh0aGlzLmVuZXJneSA8IGNvc3QpIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlXYXJuaW5nQWxhcm0oKTtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdCh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkgLSB0aGlzLmNlbGxSYWRpdXMgLSAxMiwgJ05FRUQgTU9SRSBBVFAnLCAnI2ZmNWM3YScpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuZW5lcmd5IC09IGNvc3Q7XG4gICAgdGhpcy51cGdyYWRlTGV2ZWxzW2lkXSArPSAxO1xuICAgIGxhYkF1ZGlvLnBsYXlVcGdyYWRlKCk7XG5cbiAgICBpZiAoaWQgPT09ICdmaWJyb2JsYXN0Jykge1xuICAgICAgdGhpcy5zeW5jRmlicm9ibGFzdEhlbHBlcnMoKTtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdCh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkgLSB0aGlzLmNlbGxSYWRpdXMgKiAwLjcsICdGSUJST0JMQVNUIERFUExPWUVEIScsICcjZmZkMTY2Jyk7XG4gICAgfSBlbHNlIGlmIChpZCA9PT0gJ3NwaW5kbGUnKSB7XG4gICAgICB0aGlzLnNwYXduVG9hc3QodGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZIC0gdGhpcy5jZWxsUmFkaXVzICogMC43LCAnU1BJTkRMRSBMT0NLIFVQR1JBREVEIScsICcjMzRmZjhhJyk7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ21ldGFwaGFzZScpIHtcbiAgICAgICAgdGhpcy5hdXRvQXR0YWNoT25lU3BpbmRsZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoaWQgPT09ICdwcm9saWZlcmF0aW9uJykge1xuICAgICAgdGhpcy5zcGF3blRvYXN0KHRoaXMuc3RhZ2VYLCB0aGlzLnN0YWdlWSAtIHRoaXMuY2VsbFJhZGl1cyAqIDAuNywgJ1JBUElEIFBST0xJRkVSQVRJT04gKzI1JSEnLCAnIzIyZThmZicpO1xuICAgIH0gZWxzZSBpZiAoaWQgPT09ICdzY2FycmluZycpIHtcbiAgICAgIHRoaXMud291bmRIZWFsaW5nID0gTWF0aC5taW4oMTAwLCB0aGlzLndvdW5kSGVhbGluZyArIEJBTEFOQ0Uuc2NhckhlYWxBbW91bnQpO1xuICAgICAgdGhpcy50dW1vclJpc2sgPSBNYXRoLm1pbigxMDAsIHRoaXMudHVtb3JSaXNrICsgQkFMQU5DRS5zY2FyVHVtb3JSaXNrKTtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdChcbiAgICAgICAgdGhpcy5zdGFnZVgsXG4gICAgICAgIHRoaXMuc3RhZ2VZIC0gdGhpcy5jZWxsUmFkaXVzICogMC43LFxuICAgICAgICBgU0NBUiBTRUFMOiArJHtCQUxBTkNFLnNjYXJIZWFsQW1vdW50fSUgSEVBTCAvICske0JBTEFOQ0Uuc2NhclR1bW9yUmlza30lIFJJU0tgLFxuICAgICAgICAnI2ZmYjAyMCdcbiAgICAgICk7XG4gICAgICB0aGlzLmNoZWNrV2F2ZUFkdmFuY2UoKTtcbiAgICAgIHRoaXMuY2hlY2tFbmRDb25kaXRpb25zKCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdVcGdyYWRlQ2FyZHMoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgdGhpcy5zeW5jU2hhcmVkU3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0ZpYnJvYmxhc3RIZWxwZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy51cGdyYWRlTGV2ZWxzLmZpYnJvYmxhc3Q7XG4gICAgd2hpbGUgKHRoaXMuZmlicm9ibGFzdHMubGVuZ3RoIDwgY291bnQpIHtcbiAgICAgIGNvbnN0IGZiID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZLCAnZmlicm9ibGFzdCcpLnNldERlcHRoKDcpLnNldEFscGhhKDAuOTIpO1xuICAgICAgdGhpcy5maWJyb2JsYXN0cy5wdXNoKGZiKTtcbiAgICB9XG4gICAgY29uc3QgZmJTY2FsZSA9IE1hdGgubWF4KDAuMjIsICh0aGlzLmNlbGxSYWRpdXMgLyAxNTUpICogMC4zNCk7XG4gICAgdGhpcy5maWJyb2JsYXN0cy5mb3JFYWNoKChmYikgPT4gZmIuc2V0U2NhbGUoZmJTY2FsZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQWN0aW9uQnV0dG9ucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5hY3Rpb25CdXR0b25zKSB7XG4gICAgICBiLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuYWN0aW9uQnV0dG9ucyA9IFtdO1xuXG4gICAgY29uc3Qgc3BlY3M6IEFycmF5PHtcbiAgICAgIGlkOiBzdHJpbmc7XG4gICAgICBsYWJlbDogc3RyaW5nO1xuICAgICAgc3ViOiBzdHJpbmc7XG4gICAgICBjb2xvcjogbnVtYmVyO1xuICAgICAgZW5hYmxlZDogYm9vbGVhbjtcbiAgICAgIG9uQ2xpY2s6ICgpID0+IHZvaWQ7XG4gICAgfT4gPSBbXTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW50ZXJwaGFzZScpIHtcbiAgICAgIHNwZWNzLnB1c2goe1xuICAgICAgICBpZDogJ2FwcHJvdmUnLFxuICAgICAgICBsYWJlbDogdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnQVBQUk9WRScgOiAnW0FdIEFQUFJPVkUnLFxuICAgICAgICBzdWI6ICdQcm9jZWVkIHRvIE1pdG9zaXMnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLmVtZXJhbGQsXG4gICAgICAgIGVuYWJsZWQ6IHRydWUsXG4gICAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuaGFuZGxlQXBwcm92ZSgpLFxuICAgICAgfSk7XG4gICAgICBzcGVjcy5wdXNoKHtcbiAgICAgICAgaWQ6ICdoYWx0JyxcbiAgICAgICAgbGFiZWw6IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gJ0hBTFQgLyBBUE9QVE9TSVMnIDogJ1tIXSBIQUxUIENFTEwnLFxuICAgICAgICBzdWI6ICdDbGVhciBEYW1hZ2VkIEROQScsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuY3JpbXNvbixcbiAgICAgICAgZW5hYmxlZDogdHJ1ZSxcbiAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5oYW5kbGVIYWx0KCksXG4gICAgICB9KTtcbiAgICAgIHNwZWNzLnB1c2goe1xuICAgICAgICBpZDogJ3JlcGFpcicsXG4gICAgICAgIGxhYmVsOiB0aGlzLmlzQ29hcnNlUG9pbnRlciA/ICdETkEgUkVQQUlSJyA6ICdbUl0gRE5BIFJFUEFJUicsXG4gICAgICAgIHN1YjogYCR7QkFMQU5DRS5yZXBhaXJFbmVyZ3lDb3N0fSBBVFBgLFxuICAgICAgICBjb2xvcjogQ09MT1JTLmN5YW4sXG4gICAgICAgIGVuYWJsZWQ6IHRoaXMuY3VycmVudENlbGxEYW1hZ2VkICYmIHRoaXMuZW5lcmd5ID49IEJBTEFOQ0UucmVwYWlyRW5lcmd5Q29zdCxcbiAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5oYW5kbGVSZXBhaXIoKSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ21ldGFwaGFzZScpIHtcbiAgICAgIGNvbnN0IHsgYWxsUmVhZHksIGF0dGFjaGVkLCBuZWVkZWQgfSA9IHRoaXMuZ2V0TWV0YXBoYXNlUmVhZGluZXNzKCk7XG4gICAgICBzcGVjcy5wdXNoKHtcbiAgICAgICAgaWQ6ICdhbmFwaGFzZScsXG4gICAgICAgIGxhYmVsOiB0aGlzLmlzQ29hcnNlUG9pbnRlciA/ICdUUklHR0VSIEFOQVBIQVNFJyA6ICdbU1BBQ0VdIFRSSUdHRVIgQU5BUEhBU0UnLFxuICAgICAgICBzdWI6IGFsbFJlYWR5ID8gJ0FMTCBBTElHTkVEICYgQVRUQUNIRUQnIDogYENBVVRJT046ICR7YXR0YWNoZWR9LyR7bmVlZGVkfSBDQUJMRVMgUkVBRFlgLFxuICAgICAgICBjb2xvcjogYWxsUmVhZHkgPyBDT0xPUlMuZW1lcmFsZCA6IENPTE9SUy5hbWJlcixcbiAgICAgICAgZW5hYmxlZDogdHJ1ZSxcbiAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5oYW5kbGVUcmlnZ2VyQW5hcGhhc2UoKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGZvbnQgPSAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGJ0bkggPSB0aGlzLmlzQ29tcGFjdCA/IDQ2IDogNTQ7XG4gICAgY29uc3QgZ2FwID0gdGhpcy5pc0NvbXBhY3QgPyAxMCA6IDE0O1xuICAgIGNvbnN0IG1heFRvdGFsVyA9IE1hdGgubWluKHcgLSAzMiwgNjgwKTtcbiAgICBjb25zdCBjb3VudCA9IHNwZWNzLmxlbmd0aDtcbiAgICBjb25zdCBidG5XID1cbiAgICAgIGNvdW50ID09PSAxXG4gICAgICAgID8gTWF0aC5taW4oMzQwLCBtYXhUb3RhbFcpXG4gICAgICAgIDogTWF0aC5taW4oMjAwLCBNYXRoLmZsb29yKChtYXhUb3RhbFcgLSBnYXAgKiAoY291bnQgLSAxKSkgLyBNYXRoLm1heCgxLCBjb3VudCkpKTtcblxuICAgIGNvbnN0IHRvdGFsVyA9IGNvdW50ICogYnRuVyArIE1hdGgubWF4KDAsIGNvdW50IC0gMSkgKiBnYXA7XG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5zdGFnZVggLSB0b3RhbFcgLyAyO1xuICAgIGNvbnN0IHkgPSBoIC0gKHRoaXMuaXNDb21wYWN0ID8gMzQgOiA0Mik7XG5cbiAgICBzcGVjcy5mb3JFYWNoKChzLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgaWR4ICogKGJ0blcgKyBnYXApICsgYnRuVyAvIDI7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIHkpLnNldERlcHRoKDE3KTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTcsIHMubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBmb250LFxuICAgICAgICAgIGZvbnRTaXplOiB0aGlzLmlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICAgIGNvbG9yOiBzLmVuYWJsZWQgPyAnIzA0MTIxZicgOiAnIzZjODc5YycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHN1YkxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMTIsIHMuc3ViLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogZm9udCxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJzcwMCcsXG4gICAgICAgICAgY29sb3I6IHMuZW5hYmxlZCA/ICcjMGIyNTM4JyA6ICcjNTM2YjdkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgYnRuVywgYnRuSCkuc2V0T3JpZ2luKDAuNSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiBzLmVuYWJsZWQgfSk7XG4gICAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWwsIHN1YkxhYmVsLCB6b25lXSk7XG5cbiAgICAgIGNvbnN0IGJ0bjogQWN0aW9uQnV0dG9uID0ge1xuICAgICAgICBpZDogcy5pZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBiZyxcbiAgICAgICAgbGFiZWwsXG4gICAgICAgIHN1YkxhYmVsLFxuICAgICAgICB6b25lLFxuICAgICAgICB3aWR0aDogYnRuVyxcbiAgICAgICAgaGVpZ2h0OiBidG5ILFxuICAgICAgICBjb2xvcjogcy5jb2xvcixcbiAgICAgICAgZW5hYmxlZDogcy5lbmFibGVkLFxuICAgICAgICBob3ZlcmVkOiBmYWxzZSxcbiAgICAgICAgb25DbGljazogcy5vbkNsaWNrLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZHJhd0FjdGlvbkJ1dHRvbihidG4pO1xuXG4gICAgICB6b25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKCFidG4uZW5hYmxlZCkgcmV0dXJuO1xuICAgICAgICBidG4uaG92ZXJlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuZHJhd0FjdGlvbkJ1dHRvbihidG4pO1xuICAgICAgfSk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBidG4uaG92ZXJlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmRyYXdBY3Rpb25CdXR0b24oYnRuKTtcbiAgICAgIH0pO1xuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGlmIChidG4uZW5hYmxlZCkgYnRuLm9uQ2xpY2soKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmFjdGlvbkJ1dHRvbnMucHVzaChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QWN0aW9uQnV0dG9uKGJ0bjogQWN0aW9uQnV0dG9uKTogdm9pZCB7XG4gICAgYnRuLmJnLmNsZWFyKCk7XG4gICAgY29uc3QgeCA9IC1idG4ud2lkdGggLyAyO1xuICAgIGNvbnN0IHkgPSAtYnRuLmhlaWdodCAvIDI7XG4gICAgaWYgKCFidG4uZW5hYmxlZCkge1xuICAgICAgYnRuLmJnLmZpbGxTdHlsZSgweDEyMjIzNCwgMC43OCk7XG4gICAgICBidG4uYmcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIGJ0bi53aWR0aCwgYnRuLmhlaWdodCwgMTApO1xuICAgICAgYnRuLmJnLmxpbmVTdHlsZSgxLjUsIDB4MmE0NTVkLCAwLjcpO1xuICAgICAgYnRuLmJnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIGJ0bi53aWR0aCwgYnRuLmhlaWdodCwgMTApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBidG4uYmcuZmlsbFN0eWxlKGJ0bi5ob3ZlcmVkID8gMHhmZmZmZmYgOiBidG4uY29sb3IsIGJ0bi5ob3ZlcmVkID8gMC45NiA6IDAuOTIpO1xuICAgIGJ0bi5iZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgYnRuLndpZHRoLCBidG4uaGVpZ2h0LCAxMCk7XG4gICAgYnRuLmJnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgYnRuLmhvdmVyZWQgPyAxIDogMC42NSk7XG4gICAgYnRuLmJnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIGJ0bi53aWR0aCwgYnRuLmhlaWdodCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUG9pbnRlckludGVyYWN0aW9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWSA9IHBvaW50ZXIueTtcbiAgICAgIHNoYXJlZFN0YXRlLnBsYXllci54ID0gTWF0aC5yb3VuZChwb2ludGVyLngpO1xuICAgICAgc2hhcmVkU3RhdGUucGxheWVyLnkgPSBNYXRoLnJvdW5kKHBvaW50ZXIueSk7XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbWV0YXBoYXNlJyB8fCB0aGlzLnJ1bkVuZGVkKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGx4ID0gcG9pbnRlci54IC0gdGhpcy5zdGFnZVg7XG4gICAgICBjb25zdCBseSA9IHBvaW50ZXIueSAtIHRoaXMuc3RhZ2VZO1xuXG4gICAgICAvLyAxLiBDaGVjayBpZiBncmFiYmluZyBsZWZ0IG9yIHJpZ2h0IGdyZWVuIGNlbnRyb3NvbWUgcG9sZSB0byBwdWxsIGEgc3BpbmRsZSBjYWJsZVxuICAgICAgY29uc3QgcG9sZUhpdFIgPSBNYXRoLm1heCgzNCwgdGhpcy5jZWxsUmFkaXVzICogMC4yNSk7XG4gICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihseCwgbHksIC10aGlzLnBvbGVPZmZzZXQsIDApIDw9IHBvbGVIaXRSKSB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdTcGluZGxlRnJvbSA9ICdsZWZ0JztcbiAgICAgICAgbGFiQXVkaW8ucGxheUdyYWIoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4obHgsIGx5LCB0aGlzLnBvbGVPZmZzZXQsIDApIDw9IHBvbGVIaXRSKSB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdTcGluZGxlRnJvbSA9ICdyaWdodCc7XG4gICAgICAgIGxhYkF1ZGlvLnBsYXlHcmFiKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMi4gQ2hlY2sgaWYgdG91Y2hpbmcgYSBjaHJvbWF0aWQgKGVpdGhlciB0byBkcmFnIHRvIGVxdWF0b3IsIG9yIHRvIHRhcC1hdHRhY2gga2luZXRvY2hvcmUhKVxuICAgICAgY29uc3QgY2hyb21IaXRSID0gTWF0aC5tYXgoMzgsIHRoaXMuY2VsbFJhZGl1cyAqIDAuMjYpO1xuICAgICAgbGV0IGJlc3Q6IENocm9tYXRpZEVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgICAgbGV0IGJlc3REaXN0ID0gY2hyb21IaXRSO1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2hyb21hdGlkcykge1xuICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihseCwgbHksIGMubHgsIGMubHkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGJlc3QgPSBjO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChiZXN0KSB7XG4gICAgICAgIGlmIChiZXN0LmFsaWduZWQpIHtcbiAgICAgICAgICAvLyBDbGljay90YXAgbGVmdCBvciByaWdodCBzaWRlIG9mIGFsaWduZWQgY2hyb21hdGlkIGF0dGFjaGVzIHNwaW5kbGUgY2FibGUhXG4gICAgICAgICAgY29uc3QgcHJlZmVyTGVmdCA9IGx4IDwgYmVzdC5seDtcbiAgICAgICAgICBpZiAocHJlZmVyTGVmdCAmJiAhYmVzdC5sZWZ0QXR0YWNoZWQpIHtcbiAgICAgICAgICAgIHRoaXMuYXR0YWNoU3BpbmRsZShiZXN0LCAnbGVmdCcpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoIXByZWZlckxlZnQgJiYgIWJlc3QucmlnaHRBdHRhY2hlZCkge1xuICAgICAgICAgICAgdGhpcy5hdHRhY2hTcGluZGxlKGJlc3QsICdyaWdodCcpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoIWJlc3QubGVmdEF0dGFjaGVkKSB7XG4gICAgICAgICAgICB0aGlzLmF0dGFjaFNwaW5kbGUoYmVzdCwgJ2xlZnQnKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKCFiZXN0LnJpZ2h0QXR0YWNoZWQpIHtcbiAgICAgICAgICAgIHRoaXMuYXR0YWNoU3BpbmRsZShiZXN0LCAncmlnaHQnKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIC8vIFN0YXJ0IGRyYWdnaW5nIHVuYWxpZ25lZCBjaHJvbWF0aWRcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0Nocm9tYXRpZCA9IGJlc3Q7XG4gICAgICAgIGJlc3QuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgICAgbGFiQXVkaW8ucGxheUdyYWIoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZFkgPSBwb2ludGVyLnk7XG4gICAgICBzaGFyZWRTdGF0ZS5wbGF5ZXIueCA9IE1hdGgucm91bmQocG9pbnRlci54KTtcbiAgICAgIHNoYXJlZFN0YXRlLnBsYXllci55ID0gTWF0aC5yb3VuZChwb2ludGVyLnkpO1xuXG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ0Nocm9tYXRpZCAmJiB0aGlzLnBoYXNlID09PSAnbWV0YXBoYXNlJykge1xuICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy5kcmFnU3RhcnRYLCB0aGlzLmRyYWdTdGFydFkpID4gOCkge1xuICAgICAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBsZXQgbHggPSBwb2ludGVyLnggLSB0aGlzLnN0YWdlWDtcbiAgICAgICAgbGV0IGx5ID0gcG9pbnRlci55IC0gdGhpcy5zdGFnZVk7XG4gICAgICAgIGNvbnN0IG1heFIgPSB0aGlzLmNlbGxSYWRpdXMgKiAwLjcyO1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChseCwgbHkpO1xuICAgICAgICBpZiAoZGlzdCA+IG1heFIpIHtcbiAgICAgICAgICBseCA9IChseCAvIGRpc3QpICogbWF4UjtcbiAgICAgICAgICBseSA9IChseSAvIGRpc3QpICogbWF4UjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmRyYWdnaW5nQ2hyb21hdGlkLmx4ID0gbHg7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdDaHJvbWF0aWQubHkgPSBseTtcblxuICAgICAgICAvLyBNYWduZXRpYyBhdXRvLXNuYXAgd2hlbiBkcmFnZ2VkIGNsb3NlIHRvIHRoZSBtZXRhcGhhc2UgZXF1YXRvclxuICAgICAgICBjb25zdCBzbmFwWCA9IHRoaXMuY2VsbFJhZGl1cyAqICgwLjE2ICsgdGhpcy51cGdyYWRlTGV2ZWxzLnNwaW5kbGUgKiAwLjA0KTtcbiAgICAgICAgaWYgKE1hdGguYWJzKGx4KSA8PSBzbmFwWCkge1xuICAgICAgICAgIHRoaXMuc25hcENocm9tYXRpZFRvRXF1YXRvcih0aGlzLmRyYWdnaW5nQ2hyb21hdGlkKTtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nQ2hyb21hdGlkLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5kcmFnZ2luZ0Nocm9tYXRpZCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdTcGluZGxlRnJvbSAmJiB0aGlzLnBoYXNlID09PSAnbWV0YXBoYXNlJykge1xuICAgICAgICBjb25zdCBseCA9IHBvaW50ZXIueCAtIHRoaXMuc3RhZ2VYO1xuICAgICAgICBjb25zdCBseSA9IHBvaW50ZXIueSAtIHRoaXMuc3RhZ2VZO1xuICAgICAgICBjb25zdCBoaXRSID0gTWF0aC5tYXgoNDYsIHRoaXMuY2VsbFJhZGl1cyAqIDAuMzIpO1xuICAgICAgICBsZXQgYmVzdDogQ2hyb21hdGlkRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgICAgIGxldCBiZXN0RGlzdCA9IGhpdFI7XG4gICAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNocm9tYXRpZHMpIHtcbiAgICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihseCwgbHksIGMubHgsIGMubHkpO1xuICAgICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICAgIGJlc3QgPSBjO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoYmVzdCkge1xuICAgICAgICAgIHRoaXMuYXR0YWNoU3BpbmRsZShiZXN0LCB0aGlzLmRyYWdnaW5nU3BpbmRsZUZyb20pO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdTcGluZGxlRnJvbSA9IG51bGw7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdDaHJvbWF0aWQpIHtcbiAgICAgICAgY29uc3QgYyA9IHRoaXMuZHJhZ2dpbmdDaHJvbWF0aWQ7XG4gICAgICAgIGMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0Nocm9tYXRpZCA9IG51bGw7XG5cbiAgICAgICAgLy8gSWYgcGxheWVyIGp1c3QgdGFwcGVkIGFuIHVuYWxpZ25lZCBjaHJvbWF0aWQgKGRpZG4ndCBkcmFnIGZhciksIG51ZGdlIGl0IHN0cm9uZ2x5IHRvd2FyZCBlcXVhdG9yIVxuICAgICAgICBjb25zdCBzbmFwWCA9IHRoaXMuY2VsbFJhZGl1cyAqICgwLjI0ICsgdGhpcy51cGdyYWRlTGV2ZWxzLnNwaW5kbGUgKiAwLjA1KTtcbiAgICAgICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgICAgIGMubHggKj0gMC4yNTtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMoYy5seCkgPD0gc25hcFgpIHtcbiAgICAgICAgICAgIHRoaXMuc25hcENocm9tYXRpZFRvRXF1YXRvcihjKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoTWF0aC5hYnMoYy5seCkgPD0gc25hcFgpIHtcbiAgICAgICAgICB0aGlzLnNuYXBDaHJvbWF0aWRUb0VxdWF0b3IoYyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUga2V5SGFuZGxlcjogKChldjogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGJpbmRLZXlib2FyZFNob3J0Y3V0cygpOiB2b2lkIHtcbiAgICB0aGlzLmtleUhhbmRsZXIgPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnJ1bkVuZGVkKSByZXR1cm47XG4gICAgICBsYWJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlBJyAmJiB0aGlzLnBoYXNlID09PSAnaW50ZXJwaGFzZScpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVBcHByb3ZlKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlIJyAmJiB0aGlzLnBoYXNlID09PSAnaW50ZXJwaGFzZScpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVIYWx0KCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlSJyAmJiB0aGlzLnBoYXNlID09PSAnaW50ZXJwaGFzZScpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVSZXBhaXIoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyAmJiB0aGlzLnBoYXNlID09PSAnbWV0YXBoYXNlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmhhbmRsZVRyaWdnZXJBbmFwaGFzZSgpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSBsYWJBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICAgICAgdGhpcy5kcmF3TXV0ZUJ0bigpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQxJykge1xuICAgICAgICB0aGlzLnB1cmNoYXNlVXBncmFkZSgnZmlicm9ibGFzdCcpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQyJykge1xuICAgICAgICB0aGlzLnB1cmNoYXNlVXBncmFkZSgnc3BpbmRsZScpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQzJykge1xuICAgICAgICB0aGlzLnB1cmNoYXNlVXBncmFkZSgncHJvbGlmZXJhdGlvbicpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQ0Jykge1xuICAgICAgICB0aGlzLnB1cmNoYXNlVXBncmFkZSgnc2NhcnJpbmcnKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlIYW5kbGVyKTtcbiAgfVxuXG4gIHByaXZhdGUgdW5iaW5kS2V5Ym9hcmRTaG9ydGN1dHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMua2V5SGFuZGxlcikge1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleUhhbmRsZXIpO1xuICAgICAgdGhpcy5rZXlIYW5kbGVyID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRXYXZlKCk6IFdhdmVDb25maWcge1xuICAgIHJldHVybiBXQVZFU1tNYXRoLm1pbih0aGlzLndhdmVJbmRleCwgV0FWRVMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbG90WShzbG90SW5kZXg6IG51bWJlciwgdG90YWw6IG51bWJlcik6IG51bWJlciB7XG4gICAgaWYgKHRvdGFsIDw9IDEpIHJldHVybiAwO1xuICAgIGNvbnN0IHNwYW4gPSB0aGlzLmNlbGxSYWRpdXMgKiAxLjA1O1xuICAgIGNvbnN0IHN0ZXAgPSBzcGFuIC8gKHRvdGFsIC0gMSk7XG4gICAgcmV0dXJuIC1zcGFuIC8gMiArIHNsb3RJbmRleCAqIHN0ZXA7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTmV4dENlbGwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucnVuRW5kZWQpIHJldHVybjtcbiAgICB0aGlzLmNsZWFyQ2hyb21hdGlkcygpO1xuICAgIHRoaXMuY2VsbEluZGV4ICs9IDE7XG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICB0aGlzLnBoYXNlID0gJ2ludGVycGhhc2UnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy50dXJuRHVyYXRpb24gPSBNYXRoLm1heCgxMiwgd2F2ZS50dXJuVGltZVNlYyAtIHRoaXMudXBncmFkZUxldmVscy5wcm9saWZlcmF0aW9uICogMS4yKTtcbiAgICB0aGlzLnR1cm5UaW1lciA9IHRoaXMudHVybkR1cmF0aW9uO1xuICAgIHRoaXMuYW5hcGhhc2VFcnJvcnMgPSAwO1xuICAgIHRoaXMuZHJhZ2dpbmdDaHJvbWF0aWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dpbmdTcGluZGxlRnJvbSA9IG51bGw7XG5cbiAgICAvLyBHdWlkZWQgZmlyc3QgdHdvIGNlbGxzIGluIFN0YWdlIDE6IENlbGwgMSA9IEhlYWx0aHksIENlbGwgMiA9IERhbWFnZWRcbiAgICBpZiAodGhpcy5jZWxsSW5kZXggPT09IDEpIHtcbiAgICAgIHRoaXMuY3VycmVudENlbGxEYW1hZ2VkID0gZmFsc2U7XG4gICAgICB0aGlzLmN1cnJlbnRDZWxsU3VidGxlRGFtYWdlID0gZmFsc2U7XG4gICAgfSBlbHNlIGlmICh0aGlzLmNlbGxJbmRleCA9PT0gMikge1xuICAgICAgdGhpcy5jdXJyZW50Q2VsbERhbWFnZWQgPSB0cnVlO1xuICAgICAgdGhpcy5jdXJyZW50Q2VsbFN1YnRsZURhbWFnZSA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmN1cnJlbnRDZWxsRGFtYWdlZCA9IE1hdGgucmFuZG9tKCkgPCB3YXZlLmRhbWFnZUNoYW5jZTtcbiAgICAgIHRoaXMuY3VycmVudENlbGxTdWJ0bGVEYW1hZ2UgPVxuICAgICAgICB0aGlzLmN1cnJlbnRDZWxsRGFtYWdlZCAmJiBNYXRoLnJhbmRvbSgpIDwgd2F2ZS5zdWJ0bGVEYW1hZ2VDaGFuY2U7XG4gICAgfVxuXG4gICAgLy8gQ29uZmlndXJlIGNlbGwgbWVtYnJhbmUgc3ByaXRlXG4gICAgY29uc3QgdXNlRGFtYWdlZE1lbWJyYW5lID0gdGhpcy5jdXJyZW50Q2VsbERhbWFnZWQgJiYgIXRoaXMuY3VycmVudENlbGxTdWJ0bGVEYW1hZ2U7XG4gICAgdGhpcy5jZWxsU3ByaXRlXG4gICAgICAuc2V0VGV4dHVyZSh1c2VEYW1hZ2VkTWVtYnJhbmUgPyAnY2VsbF9kYW1hZ2VkJyA6ICdjZWxsX2hlYWx0aHknKVxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5zZXRBbHBoYSgwLjU1KVxuICAgICAgLnNldFBvc2l0aW9uKDAsIDApXG4gICAgICAuc2V0U2NhbGUoKCh0aGlzLmNlbGxSYWRpdXMgKiAyKSAvIDUxMikgKiAwLjgyKTtcbiAgICB0aGlzLmRhdWdodGVyTGVmdFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmRhdWdodGVyUmlnaHRTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sZWZ0UG9sZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJpZ2h0UG9sZS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFBvcC1pbiB0d2VlbiBmb3IgaW5jb21pbmcgY2VsbFxuICAgIGNvbnN0IHRhcmdldFNjYWxlID0gKHRoaXMuY2VsbFJhZGl1cyAqIDIpIC8gNTEyO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNlbGxTcHJpdGUsXG4gICAgICBhbHBoYTogMC45NCxcbiAgICAgIHNjYWxlWDogdGFyZ2V0U2NhbGUsXG4gICAgICBzY2FsZVk6IHRhcmdldFNjYWxlLFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gU3Bhd24gY2hyb21hdGlkcyBpbnNpZGUgdGhlIGNlbGxcbiAgICBjb25zdCBjb3VudCA9IHdhdmUuY2hyb21hdGlkQ291bnQ7XG4gICAgY29uc3QgZGFtYWdlZElkeCA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNvdW50KTtcbiAgICBjb25zdCBjaHJvbVNjYWxlID0gTWF0aC5tYXgoMC4yNCwgKHRoaXMuY2VsbFJhZGl1cyAvIDE1NSkgKiAwLjM0KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgaXNDaHJvbURhbWFnZWQgPVxuICAgICAgICB0aGlzLmN1cnJlbnRDZWxsRGFtYWdlZCAmJiAoIXRoaXMuY3VycmVudENlbGxTdWJ0bGVEYW1hZ2UgfHwgaSA9PT0gZGFtYWdlZElkeCk7XG4gICAgICBjb25zdCBhbmdsZSA9IChpIC8gY291bnQpICogTWF0aC5QSSAqIDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjU7XG4gICAgICBjb25zdCBkaXN0ID0gdGhpcy5jZWxsUmFkaXVzICogKDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC4yNCk7XG4gICAgICBjb25zdCBseCA9IE1hdGguY29zKGFuZ2xlKSAqIGRpc3Q7XG4gICAgICBjb25zdCBseSA9IE1hdGguc2luKGFuZ2xlKSAqIGRpc3Q7XG5cbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShseCwgbHksIGlzQ2hyb21EYW1hZ2VkID8gJ2Nocm9tYXRpZF9kYW1hZ2VkJyA6ICdjaHJvbWF0aWRfaGVhbHRoeScpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0U2NhbGUoY2hyb21TY2FsZSAqIDAuODUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjg4KVxuICAgICAgICAuc2V0Um90YXRpb24oKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC44KTtcbiAgICAgIHRoaXMuY2VsbENvbnRhaW5lci5hZGQoc3ByaXRlKTtcblxuICAgICAgdGhpcy5jaHJvbWF0aWRzLnB1c2goe1xuICAgICAgICBpZDogaSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBkYW1hZ2VkOiBpc0Nocm9tRGFtYWdlZCxcbiAgICAgICAgbHgsXG4gICAgICAgIGx5LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogd2F2ZS5kcmlmdFNwZWVkLFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogd2F2ZS5kcmlmdFNwZWVkLFxuICAgICAgICBzbG90SW5kZXg6IGksXG4gICAgICAgIGFsaWduZWQ6IGZhbHNlLFxuICAgICAgICBsZWZ0QXR0YWNoZWQ6IGZhbHNlLFxuICAgICAgICByaWdodEF0dGFjaGVkOiBmYWxzZSxcbiAgICAgICAgZHJhZ2dpbmc6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgbGFiQXVkaW8ucGxheVNjYW4oKTtcbiAgICB0aGlzLnVwZGF0ZVByb21wdFRleHQoKTtcbiAgICB0aGlzLnJlYnVpbGRBY3Rpb25CdXR0b25zKCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgIHRoaXMuc3luY1NoYXJlZFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQ2hyb21hdGlkcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jaHJvbWF0aWRzKSB7XG4gICAgICBjLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBjLmxlZnRIYWxmPy5kZXN0cm95KCk7XG4gICAgICBjLnJpZ2h0SGFsZj8uZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNocm9tYXRpZHMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQXBwcm92ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2ludGVycGhhc2UnIHx8IHRoaXMucnVuRW5kZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5jdXJyZW50Q2VsbERhbWFnZWQpIHtcbiAgICAgIC8vIEFwcHJvdmluZyBkYW1hZ2VkIEROQSBzcGlrZXMgdHVtb3IgcmlzayFcbiAgICAgIHRoaXMuZGFtYWdlZEFwcHJvdmVkICs9IDE7XG4gICAgICB0aGlzLnR1bW9yUmlzayA9IE1hdGgubWluKDEwMCwgdGhpcy50dW1vclJpc2sgKyBCQUxBTkNFLmRhbWFnZWRBcHByb3ZlZFR1bW9yU3Bpa2UpO1xuICAgICAgdGhpcy5tdWx0aXBsaWVyID0gMS4wO1xuICAgICAgbGFiQXVkaW8ucGxheVdhcm5pbmdBbGFybSgpO1xuICAgICAgdGhpcy50cmlnZ2VyU2hha2UoMTAsIDAuMzIpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuc3RhZ2VYLCB0aGlzLnN0YWdlWSwgQ09MT1JTLmNyaW1zb24sIDIwKTtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdChcbiAgICAgICAgdGhpcy5zdGFnZVgsXG4gICAgICAgIHRoaXMuc3RhZ2VZIC0gdGhpcy5jZWxsUmFkaXVzICogMC42NSxcbiAgICAgICAgYE1VVEFURUQgRE5BIEFQUFJPVkVEISArJHtCQUxBTkNFLmRhbWFnZWRBcHByb3ZlZFR1bW9yU3Bpa2V9JSBUVU1PUiBSSVNLYCxcbiAgICAgICAgJyNmZjNiNWMnXG4gICAgICApO1xuICAgICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgICAgdGhpcy5zeW5jU2hhcmVkU3RhdGUoKTtcbiAgICAgIGlmICh0aGlzLmNoZWNrRW5kQ29uZGl0aW9ucygpKSByZXR1cm47XG4gICAgICAvLyBTdGlsbCBlbnRlcnMgUHJvcGhhc2UgLT4gTWV0YXBoYXNlIHdpdGggZGFtYWdlZCBjaHJvbWF0aWRzIVxuICAgICAgdGhpcy5lbnRlclByb3BoYXNlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlBcHByb3ZlKCk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZLCBDT0xPUlMuY3lhbiwgMTQpO1xuICAgICAgdGhpcy5lbnRlclByb3BoYXNlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVIYWx0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnaW50ZXJwaGFzZScgfHwgdGhpcy5ydW5FbmRlZCkgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAnYXBvcHRvc2lzJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuICAgIHRoaXMucmVidWlsZEFjdGlvbkJ1dHRvbnMoKTtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRDZWxsRGFtYWdlZCkge1xuICAgICAgdGhpcy5kYW1hZ2VkSGFsdGVkICs9IDE7XG4gICAgICBjb25zdCBwdHMgPSBNYXRoLnJvdW5kKEJBTEFOQ0UuaGFsdERhbWFnZWRSZXdhcmRTY29yZSAqIHRoaXMubXVsdGlwbGllcik7XG4gICAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICAgIHRoaXMuZW5lcmd5ICs9IEJBTEFOQ0UuaGFsdERhbWFnZWRSZXdhcmRFbmVyZ3k7XG4gICAgICB0aGlzLm11bHRpcGxpZXIgPSBNYXRoLm1pbihCQUxBTkNFLm1heE11bHRpcGxpZXIsICsodGhpcy5tdWx0aXBsaWVyICsgQkFMQU5DRS5tdWx0aXBsaWVyU3RlcCkudG9GaXhlZCgyKSk7XG4gICAgICB0aGlzLm1heE11bHRpcGxpZXIgPSBNYXRoLm1heCh0aGlzLm1heE11bHRpcGxpZXIsIHRoaXMubXVsdGlwbGllcik7XG4gICAgICBsYWJBdWRpby5wbGF5QXBvcHRvc2lzKCk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZLCBDT0xPUlMuYW1iZXIsIDI0KTtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdChcbiAgICAgICAgdGhpcy5zdGFnZVgsXG4gICAgICAgIHRoaXMuc3RhZ2VZIC0gMjQsXG4gICAgICAgIGBBUE9QVE9TSVMgQ0xFQU4hICske3B0c30gUFRTICArJHtCQUxBTkNFLmhhbHREYW1hZ2VkUmV3YXJkRW5lcmd5fSBBVFBgLFxuICAgICAgICAnIzM0ZmY4YSdcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSBCQUxBTkNFLmhhbHRIZWFsdGh5UGVuYWx0eUVuZXJneSk7XG4gICAgICB0aGlzLm11bHRpcGxpZXIgPSBNYXRoLm1heCgxLjAsICsodGhpcy5tdWx0aXBsaWVyIC0gMC4yNSkudG9GaXhlZCgyKSk7XG4gICAgICBsYWJBdWRpby5wbGF5V2FybmluZ0FsYXJtKCk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZLCBDT0xPUlMubXV0ZWRUZXh0LCAxMik7XG4gICAgICB0aGlzLnNwYXduVG9hc3QoXG4gICAgICAgIHRoaXMuc3RhZ2VYLFxuICAgICAgICB0aGlzLnN0YWdlWSAtIDI0LFxuICAgICAgICBgSEVBTFRIWSBDRUxMIEhBTFRFRCEgLSR7QkFMQU5DRS5oYWx0SGVhbHRoeVBlbmFsdHlFbmVyZ3l9IEFUUGAsXG4gICAgICAgICcjZmZiMDIwJ1xuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBEaXNzb2x2ZSBjZWxsIGFuaW1hdGlvblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBbdGhpcy5jZWxsU3ByaXRlLCAuLi50aGlzLmNocm9tYXRpZHMubWFwKChjKSA9PiBjLnNwcml0ZSldLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZVg6IDAuMTUsXG4gICAgICBzY2FsZVk6IDAuMTUsXG4gICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgfSk7XG5cbiAgICB0aGlzLnVwZGF0ZVByb21wdFRleHQoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgdGhpcy5yZWRyYXdVcGdyYWRlQ2FyZHMoKTtcbiAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXBhaXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdpbnRlcnBoYXNlJyB8fCB0aGlzLnJ1bkVuZGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRDZWxsRGFtYWdlZCB8fCB0aGlzLmVuZXJneSA8IEJBTEFOQ0UucmVwYWlyRW5lcmd5Q29zdCkgcmV0dXJuO1xuXG4gICAgdGhpcy5lbmVyZ3kgLT0gQkFMQU5DRS5yZXBhaXJFbmVyZ3lDb3N0O1xuICAgIHRoaXMuY3VycmVudENlbGxEYW1hZ2VkID0gZmFsc2U7XG4gICAgdGhpcy5jdXJyZW50Q2VsbFN1YnRsZURhbWFnZSA9IGZhbHNlO1xuICAgIHRoaXMuY2VsbFNwcml0ZS5zZXRUZXh0dXJlKCdjZWxsX2hlYWx0aHknKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jaHJvbWF0aWRzKSB7XG4gICAgICBjLmRhbWFnZWQgPSBmYWxzZTtcbiAgICAgIGMuc3ByaXRlLnNldFRleHR1cmUoJ2Nocm9tYXRpZF9oZWFsdGh5Jyk7XG4gICAgfVxuICAgIGxhYkF1ZGlvLnBsYXlSZXBhaXIoKTtcbiAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZLCBDT0xPUlMuY3lhbiwgMjApO1xuICAgIHRoaXMuc3Bhd25Ub2FzdCh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkgLSAyNCwgJ0ROQSBSRVBBSVJFRCEgU0FGRSBGT1IgTUlUT1NJUycsICcjMjJlOGZmJyk7XG4gICAgdGhpcy51cGRhdGVQcm9tcHRUZXh0KCk7XG4gICAgdGhpcy5yZWJ1aWxkQWN0aW9uQnV0dG9ucygpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnJlZHJhd1VwZ3JhZGVDYXJkcygpO1xuICAgIHRoaXMuc3luY1NoYXJlZFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyUHJvcGhhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdwcm9waGFzZSc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICB0aGlzLnJlYnVpbGRBY3Rpb25CdXR0b25zKCk7XG4gICAgdGhpcy51cGRhdGVQcm9tcHRUZXh0KCk7XG5cbiAgICAvLyBTaG93IGNlbnRyb3NvbWVzIG1pZ3JhdGluZyBmcm9tIGNlbnRlciB0byBvcHBvc2l0ZSBwb2xlc1xuICAgIGNvbnN0IHBvbGVTY2FsZSA9IE1hdGgubWF4KDAuMiwgKHRoaXMuY2VsbFJhZGl1cyAvIDE1NSkgKiAwLjI4KTtcbiAgICB0aGlzLmxlZnRQb2xlLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24oMCwgLTE0KS5zZXRTY2FsZShwb2xlU2NhbGUgKiAwLjUpLnNldEFscGhhKDAuMik7XG4gICAgdGhpcy5yaWdodFBvbGUuc2V0VmlzaWJsZSh0cnVlKS5zZXRQb3NpdGlvbigwLCAxNCkuc2V0U2NhbGUocG9sZVNjYWxlICogMC41KS5zZXRBbHBoYSgwLjIpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMubGVmdFBvbGUsXG4gICAgICB4OiAtdGhpcy5wb2xlT2Zmc2V0LFxuICAgICAgeTogMCxcbiAgICAgIHNjYWxlWDogcG9sZVNjYWxlLFxuICAgICAgc2NhbGVZOiBwb2xlU2NhbGUsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiA4MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucmlnaHRQb2xlLFxuICAgICAgeDogdGhpcy5wb2xlT2Zmc2V0LFxuICAgICAgeTogMCxcbiAgICAgIHNjYWxlWDogcG9sZVNjYWxlLFxuICAgICAgc2NhbGVZOiBwb2xlU2NhbGUsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiA4MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBDb25kZW5zZSBjaHJvbWF0aWRzIHRvIGZ1bGwgYnJpZ2h0IHNjYWxlIGFuZCBzY2F0dGVyIHRoZW0gb2ZmIHRoZSBjZW50ZXIgZXF1YXRvclxuICAgIGNvbnN0IGNocm9tU2NhbGUgPSBNYXRoLm1heCgwLjI2LCAodGhpcy5jZWxsUmFkaXVzIC8gMTU1KSAqIDAuMzgpO1xuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5jaHJvbWF0aWRzLmxlbmd0aDtcbiAgICB0aGlzLmNocm9tYXRpZHMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzaWRlID0gaWR4ICUgMiA9PT0gMCA/IC0xIDogMTtcbiAgICAgIGNvbnN0IHRhcmdldEx4ID0gc2lkZSAqIHRoaXMuY2VsbFJhZGl1cyAqICgwLjM0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjIpO1xuICAgICAgY29uc3QgdGFyZ2V0THkgPSB0aGlzLmdldFNsb3RZKGlkeCwgdG90YWwpICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjY7XG4gICAgICBjLmx4ID0gdGFyZ2V0THg7XG4gICAgICBjLmx5ID0gdGFyZ2V0THk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjLnNwcml0ZSxcbiAgICAgICAgeDogdGFyZ2V0THgsXG4gICAgICAgIHk6IHRhcmdldEx5LFxuICAgICAgICBzY2FsZVg6IGNocm9tU2NhbGUsXG4gICAgICAgIHNjYWxlWTogY2hyb21TY2FsZSxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIHJvdGF0aW9uOiAwLFxuICAgICAgICBkdXJhdGlvbjogNzUwLFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jU2hhcmVkU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJNZXRhcGhhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdtZXRhcGhhc2UnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5maWJyb2JsYXN0VGltZXIgPSAxLjQ7XG4gICAgdGhpcy50dXJuVGltZXIgPSB0aGlzLnR1cm5EdXJhdGlvbjtcblxuICAgIC8vIFNwaW5kbGUgTG9jayB1cGdyYWRlIGF1dG9tYXRpY2FsbHkgYXR0YWNoZXMgYm9udXMgY2FibGVzIG9uY2UgYWxpZ25lZCBvciBvbiBzdGFydFxuICAgIHRoaXMudXBkYXRlUHJvbXB0VGV4dCgpO1xuICAgIHRoaXMucmVidWlsZEFjdGlvbkJ1dHRvbnMoKTtcbiAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzbmFwQ2hyb21hdGlkVG9FcXVhdG9yKGM6IENocm9tYXRpZEVudGl0eSk6IHZvaWQge1xuICAgIGlmIChjLmFsaWduZWQpIHJldHVybjtcbiAgICAvLyBDaG9vc2UgbmVhcmVzdCB1bm9jY3VwaWVkIGVxdWF0b3Igc2xvdFxuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5jaHJvbWF0aWRzLmxlbmd0aDtcbiAgICBjb25zdCBvY2N1cGllZCA9IG5ldyBTZXQodGhpcy5jaHJvbWF0aWRzLmZpbHRlcigobykgPT4gby5hbGlnbmVkKS5tYXAoKG8pID0+IG8uc2xvdEluZGV4KSk7XG4gICAgbGV0IGJlc3RTbG90ID0gMDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGxldCBzID0gMDsgcyA8IHRvdGFsOyBzKyspIHtcbiAgICAgIGlmIChvY2N1cGllZC5oYXMocykpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLmdldFNsb3RZKHMsIHRvdGFsKTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmFicyhjLmx5IC0gc3kpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3RTbG90ID0gcztcbiAgICAgIH1cbiAgICB9XG4gICAgYy5zbG90SW5kZXggPSBiZXN0U2xvdDtcbiAgICBjLmFsaWduZWQgPSB0cnVlO1xuICAgIGMubHggPSAwO1xuICAgIGMubHkgPSB0aGlzLmdldFNsb3RZKGJlc3RTbG90LCB0b3RhbCk7XG4gICAgYy52eCA9IDA7XG4gICAgYy52eSA9IDA7XG4gICAgYy5zcHJpdGUuc2V0Um90YXRpb24oMCk7XG5cbiAgICBsYWJBdWRpby5wbGF5RXF1YXRvclNuYXAoKTtcbiAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5zdGFnZVggKyBjLmx4LCB0aGlzLnN0YWdlWSArIGMubHksIENPTE9SUy5tYWdlbnRhLCAxMik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGMuc3ByaXRlLFxuICAgICAgc2NhbGVYOiBjLnNwcml0ZS5zY2FsZVggKiAxLjE1LFxuICAgICAgc2NhbGVZOiBjLnNwcml0ZS5zY2FsZVkgKiAxLjE1LFxuICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgfSk7XG5cbiAgICAvLyBTcGluZGxlIExvY2sgdXBncmFkZSBhdXRvLWF0dGFjaGVzIGxlZnQgY2FibGUgdXBvbiBhbGlnbm1lbnQgaWYgbGV2ZWwgPj0gMSAoYW5kIHJpZ2h0IGlmIGxldmVsID49IDMpXG4gICAgaWYgKHRoaXMudXBncmFkZUxldmVscy5zcGluZGxlID49IDEgJiYgIWMubGVmdEF0dGFjaGVkKSB7XG4gICAgICB0aGlzLmF0dGFjaFNwaW5kbGUoYywgJ2xlZnQnKTtcbiAgICB9XG4gICAgaWYgKHRoaXMudXBncmFkZUxldmVscy5zcGluZGxlID49IDMgJiYgIWMucmlnaHRBdHRhY2hlZCkge1xuICAgICAgdGhpcy5hdHRhY2hTcGluZGxlKGMsICdyaWdodCcpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlUHJvbXB0VGV4dCgpO1xuICAgIHRoaXMucmVidWlsZEFjdGlvbkJ1dHRvbnMoKTtcbiAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRhY2hTcGluZGxlKGM6IENocm9tYXRpZEVudGl0eSwgc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0Jyk6IHZvaWQge1xuICAgIGlmIChzaWRlID09PSAnbGVmdCcgJiYgYy5sZWZ0QXR0YWNoZWQpIHJldHVybjtcbiAgICBpZiAoc2lkZSA9PT0gJ3JpZ2h0JyAmJiBjLnJpZ2h0QXR0YWNoZWQpIHJldHVybjtcbiAgICBpZiAoc2lkZSA9PT0gJ2xlZnQnKSBjLmxlZnRBdHRhY2hlZCA9IHRydWU7XG4gICAgZWxzZSBjLnJpZ2h0QXR0YWNoZWQgPSB0cnVlO1xuXG4gICAgY29uc3QgdG90YWxBdHRhY2hlZCA9IHRoaXMuY2hyb21hdGlkcy5yZWR1Y2UoXG4gICAgICAoYWNjLCBpdGVtKSA9PiBhY2MgKyAoaXRlbS5sZWZ0QXR0YWNoZWQgPyAxIDogMCkgKyAoaXRlbS5yaWdodEF0dGFjaGVkID8gMSA6IDApLFxuICAgICAgMFxuICAgICk7XG4gICAgbGFiQXVkaW8ucGxheVNwaW5kbGVBdHRhY2godG90YWxBdHRhY2hlZCk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KFxuICAgICAgdGhpcy5zdGFnZVggKyBjLmx4ICsgKHNpZGUgPT09ICdsZWZ0JyA/IC0xNCA6IDE0KSxcbiAgICAgIHRoaXMuc3RhZ2VZICsgYy5seSxcbiAgICAgIENPTE9SUy5lbWVyYWxkLFxuICAgICAgMTBcbiAgICApO1xuICAgIHRoaXMudXBkYXRlUHJvbXB0VGV4dCgpO1xuICAgIHRoaXMucmVidWlsZEFjdGlvbkJ1dHRvbnMoKTtcbiAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdXRvQXR0YWNoT25lU3BpbmRsZSgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jaHJvbWF0aWRzKSB7XG4gICAgICBpZiAoIWMuYWxpZ25lZCkgY29udGludWU7XG4gICAgICBpZiAoIWMubGVmdEF0dGFjaGVkKSB7XG4gICAgICAgIHRoaXMuYXR0YWNoU3BpbmRsZShjLCAnbGVmdCcpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoIWMucmlnaHRBdHRhY2hlZCkge1xuICAgICAgICB0aGlzLmF0dGFjaFNwaW5kbGUoYywgJ3JpZ2h0Jyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRlYnVnQWxpZ25BbmRBdHRhY2hBbGwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdtZXRhcGhhc2UnKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2hyb21hdGlkcykge1xuICAgICAgaWYgKCFjLmFsaWduZWQpIHRoaXMuc25hcENocm9tYXRpZFRvRXF1YXRvcihjKTtcbiAgICAgIGlmICghYy5sZWZ0QXR0YWNoZWQpIHRoaXMuYXR0YWNoU3BpbmRsZShjLCAnbGVmdCcpO1xuICAgICAgaWYgKCFjLnJpZ2h0QXR0YWNoZWQpIHRoaXMuYXR0YWNoU3BpbmRsZShjLCAncmlnaHQnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldE1ldGFwaGFzZVJlYWRpbmVzcygpOiB7IGFsbFJlYWR5OiBib29sZWFuOyBhbGlnbmVkOiBudW1iZXI7IGF0dGFjaGVkOiBudW1iZXI7IG5lZWRlZDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5jaHJvbWF0aWRzLmxlbmd0aDtcbiAgICBsZXQgYWxpZ25lZCA9IDA7XG4gICAgbGV0IGF0dGFjaGVkID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jaHJvbWF0aWRzKSB7XG4gICAgICBpZiAoYy5hbGlnbmVkKSBhbGlnbmVkKys7XG4gICAgICBpZiAoYy5sZWZ0QXR0YWNoZWQpIGF0dGFjaGVkKys7XG4gICAgICBpZiAoYy5yaWdodEF0dGFjaGVkKSBhdHRhY2hlZCsrO1xuICAgIH1cbiAgICBjb25zdCBuZWVkZWQgPSB0b3RhbCAqIDI7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFsbFJlYWR5OiBhbGlnbmVkID09PSB0b3RhbCAmJiBhdHRhY2hlZCA9PT0gbmVlZGVkLFxuICAgICAgYWxpZ25lZCxcbiAgICAgIGF0dGFjaGVkLFxuICAgICAgbmVlZGVkLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRyaWdnZXJBbmFwaGFzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ21ldGFwaGFzZScgfHwgdGhpcy5ydW5FbmRlZCkgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAnYW5hcGhhc2UnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5kcmFnZ2luZ0Nocm9tYXRpZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2luZ1NwaW5kbGVGcm9tID0gbnVsbDtcbiAgICB0aGlzLnJlYnVpbGRBY3Rpb25CdXR0b25zKCk7XG5cbiAgICAvLyBFdmFsdWF0ZSBlcnJvcnMgKHVuYWxpZ25lZCBvciBhc3ltbWV0cmljIHNwaW5kbGUgYXR0YWNobWVudCAtPiBub24tZGlzanVuY3Rpb24hKVxuICAgIGxldCBlcnJvcnMgPSAwO1xuICAgIGNvbnN0IGhhbGZTY2FsZSA9IE1hdGgubWF4KDAuMTgsICh0aGlzLmNlbGxSYWRpdXMgLyAxNTUpICogMC4yNCk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2hyb21hdGlkcykge1xuICAgICAgY29uc3QgY2xlYW4gPSBjLmFsaWduZWQgJiYgYy5sZWZ0QXR0YWNoZWQgJiYgYy5yaWdodEF0dGFjaGVkICYmICFjLmRhbWFnZWQ7XG4gICAgICBpZiAoIWNsZWFuKSBlcnJvcnMgKz0gMTtcbiAgICAgIGMuZGlzanVuY3Rpb25FcnJvciA9ICFjbGVhbjtcblxuICAgICAgLy8gUmVwbGFjZSBYLWNocm9tb3NvbWUgd2l0aCB0d28gVi1zaGFwZWQgZGF1Z2h0ZXIgY2hyb21hdGlkc1xuICAgICAgYy5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBsZWZ0SGFsZiA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjLmx4IC0gNiwgYy5seSwgJ2Nocm9tYXRpZF9oYWxmJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRTY2FsZShoYWxmU2NhbGUpXG4gICAgICAgIC5zZXRGbGlwWCh0cnVlKTsgLy8gQXBleCBwb2ludHMgbGVmdCB0b3dhcmQgbGVmdCBwb2xlXG4gICAgICBjb25zdCByaWdodEhhbGYgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoYy5seCArIDYsIGMubHksICdjaHJvbWF0aWRfaGFsZicpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0U2NhbGUoaGFsZlNjYWxlKTsgLy8gQXBleCBwb2ludHMgcmlnaHQgdG93YXJkIHJpZ2h0IHBvbGVcblxuICAgICAgaWYgKGMuZGFtYWdlZCB8fCAhY2xlYW4pIHtcbiAgICAgICAgbGVmdEhhbGYuc2V0VGludCgweGZmODg0NCk7XG4gICAgICAgIHJpZ2h0SGFsZi5zZXRUaW50KDB4ZmY4ODQ0KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5jZWxsQ29udGFpbmVyLmFkZChbbGVmdEhhbGYsIHJpZ2h0SGFsZl0pO1xuICAgICAgYy5sZWZ0SGFsZiA9IGxlZnRIYWxmO1xuICAgICAgYy5yaWdodEhhbGYgPSByaWdodEhhbGY7XG5cbiAgICAgIC8vIERlc3RpbmF0aW9uIHRhcmdldHMgYmFzZWQgb24gc3BpbmRsZSBhdHRhY2htZW50c1xuICAgICAgY29uc3QgeU9mZiA9IGMubHkgKiAwLjU1O1xuICAgICAgaWYgKGNsZWFuKSB7XG4gICAgICAgIGMubGVmdFRhcmdldFggPSAtdGhpcy5wb2xlT2Zmc2V0ICogMC44NDtcbiAgICAgICAgYy5sZWZ0VGFyZ2V0WSA9IHlPZmY7XG4gICAgICAgIGMucmlnaHRUYXJnZXRYID0gdGhpcy5wb2xlT2Zmc2V0ICogMC44NDtcbiAgICAgICAgYy5yaWdodFRhcmdldFkgPSB5T2ZmO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQnJva2VuIHNlcGFyYXRpb24gLyBub24tZGlzanVuY3Rpb24hXG4gICAgICAgIGNvbnN0IHB1bGxEaXIgPVxuICAgICAgICAgIGMubGVmdEF0dGFjaGVkICYmICFjLnJpZ2h0QXR0YWNoZWRcbiAgICAgICAgICAgID8gLTFcbiAgICAgICAgICAgIDogYy5yaWdodEF0dGFjaGVkICYmICFjLmxlZnRBdHRhY2hlZFxuICAgICAgICAgICAgPyAxXG4gICAgICAgICAgICA6IE1hdGgucmFuZG9tKCkgPCAwLjVcbiAgICAgICAgICAgID8gLTFcbiAgICAgICAgICAgIDogMTtcbiAgICAgICAgYy5sZWZ0VGFyZ2V0WCA9IHB1bGxEaXIgKiB0aGlzLnBvbGVPZmZzZXQgKiAwLjc4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQ7XG4gICAgICAgIGMubGVmdFRhcmdldFkgPSB5T2ZmIC0gMTI7XG4gICAgICAgIGMucmlnaHRUYXJnZXRYID0gcHVsbERpciAqIHRoaXMucG9sZU9mZnNldCAqIDAuNjIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyODtcbiAgICAgICAgYy5yaWdodFRhcmdldFkgPSB5T2ZmICsgMTQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5hbmFwaGFzZUVycm9ycyA9IGVycm9ycztcbiAgICBsYWJBdWRpby5wbGF5QW5hcGhhc2VQdWxsKCk7XG4gICAgaWYgKGVycm9ycyA+IDApIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlXYXJuaW5nQWxhcm0oKTtcbiAgICAgIHRoaXMudHJpZ2dlclNoYWtlKDksIDAuMzUpO1xuICAgICAgdGhpcy5zcGF3blRvYXN0KFxuICAgICAgICB0aGlzLnN0YWdlWCxcbiAgICAgICAgdGhpcy5zdGFnZVkgLSB0aGlzLmNlbGxSYWRpdXMgKiAwLjcyLFxuICAgICAgICBgTk9OLURJU0pVTkNUSU9OISAke2Vycm9yc30gQlJPS0VOIFNFUEFSQVRJT04ke2Vycm9ycyA+IDEgPyAnUycgOiAnJ31gLFxuICAgICAgICAnI2ZmM2I1YydcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQcm9tcHRUZXh0KCk7XG4gICAgdGhpcy5zeW5jU2hhcmVkU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJUZWxvcGhhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICd0ZWxvcGhhc2UnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy51cGRhdGVQcm9tcHRUZXh0KCk7XG5cbiAgICAvLyBFbG9uZ2F0ZSBwYXJlbnQgY2VsbCBtZW1icmFuZSBob3Jpem9udGFsbHlcbiAgICBjb25zdCBiYXNlU2NhbGUgPSAodGhpcy5jZWxsUmFkaXVzICogMikgLyA1MTI7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuY2VsbFNwcml0ZSxcbiAgICAgIHNjYWxlWDogYmFzZVNjYWxlICogMS4yOCxcbiAgICAgIHNjYWxlWTogYmFzZVNjYWxlICogMC44MixcbiAgICAgIGR1cmF0aW9uOiA2MjAsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgIH0pO1xuICAgIHRoaXMuc3luY1NoYXJlZFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyQ3l0b2tpbmVzaXMoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdjeXRva2luZXNpcyc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICB0aGlzLnVwZGF0ZVByb21wdFRleHQoKTtcblxuICAgIGNvbnN0IGNsZWFuID0gdGhpcy5hbmFwaGFzZUVycm9ycyA9PT0gMCAmJiAhdGhpcy5jdXJyZW50Q2VsbERhbWFnZWQ7XG4gICAgY29uc3QgZGF1Z2h0ZXJUZXggPSBjbGVhbiA/ICdjZWxsX2hlYWx0aHknIDogJ2NlbGxfZGFtYWdlZCc7XG4gICAgY29uc3QgZFNjYWxlID0gKCh0aGlzLmNlbGxSYWRpdXMgKiAyKSAvIDUxMikgKiAwLjc2O1xuXG4gICAgdGhpcy5jZWxsU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZGF1Z2h0ZXJMZWZ0U3ByaXRlXG4gICAgICAuc2V0VGV4dHVyZShkYXVnaHRlclRleClcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAuc2V0UG9zaXRpb24oLXRoaXMuY2VsbFJhZGl1cyAqIDAuMzYsIDApXG4gICAgICAuc2V0U2NhbGUoZFNjYWxlKVxuICAgICAgLnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMuZGF1Z2h0ZXJSaWdodFNwcml0ZVxuICAgICAgLnNldFRleHR1cmUoZGF1Z2h0ZXJUZXgpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuY2VsbFJhZGl1cyAqIDAuMzYsIDApXG4gICAgICAuc2V0U2NhbGUoZFNjYWxlKVxuICAgICAgLnNldEFscGhhKDAuOTUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZGF1Z2h0ZXJMZWZ0U3ByaXRlLFxuICAgICAgeDogLXRoaXMuY2VsbFJhZGl1cyAqIDAuODIsXG4gICAgICBhbHBoYTogMC4xNSxcbiAgICAgIGR1cmF0aW9uOiA4NjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZGF1Z2h0ZXJSaWdodFNwcml0ZSxcbiAgICAgIHg6IHRoaXMuY2VsbFJhZGl1cyAqIDAuODIsXG4gICAgICBhbHBoYTogMC4xNSxcbiAgICAgIGR1cmF0aW9uOiA4NjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBBcHBseSBvdXRjb21lIHJld2FyZHMgLyBwZW5hbHRpZXNcbiAgICBjb25zdCB3YXZlID0gdGhpcy5nZXRDdXJyZW50V2F2ZSgpO1xuICAgIGNvbnN0IHByb2xpZkJvbnVzID0gMSArIHRoaXMudXBncmFkZUxldmVscy5wcm9saWZlcmF0aW9uICogMC4yNTtcblxuICAgIGlmIChjbGVhbikge1xuICAgICAgdGhpcy5oZWFsdGh5RGl2aXNpb25zICs9IDE7XG4gICAgICB0aGlzLnBlcmZlY3RNZXRhcGhhc2VzICs9IDE7XG4gICAgICBjb25zdCBoZWFsR2FpbiA9IHdhdmUuaGVhbFBlckNlbGwgKiBwcm9saWZCb251cztcbiAgICAgIGNvbnN0IHB0cyA9IE1hdGgucm91bmQoXG4gICAgICAgIChCQUxBTkNFLmNsZWFuRGl2aXNpb25CYXNlU2NvcmUgKyBCQUxBTkNFLnBlcmZlY3RCb251c1Njb3JlKSAqIHRoaXMubXVsdGlwbGllciAqIHByb2xpZkJvbnVzXG4gICAgICApO1xuICAgICAgdGhpcy53b3VuZEhlYWxpbmcgPSBNYXRoLm1pbigxMDAsIHRoaXMud291bmRIZWFsaW5nICsgaGVhbEdhaW4pO1xuICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICB0aGlzLmVuZXJneSArPSBCQUxBTkNFLmNsZWFuRGl2aXNpb25SZXdhcmRFbmVyZ3k7XG4gICAgICB0aGlzLm11bHRpcGxpZXIgPSBNYXRoLm1pbihCQUxBTkNFLm1heE11bHRpcGxpZXIsICsodGhpcy5tdWx0aXBsaWVyICsgQkFMQU5DRS5tdWx0aXBsaWVyU3RlcCkudG9GaXhlZCgyKSk7XG4gICAgICB0aGlzLm1heE11bHRpcGxpZXIgPSBNYXRoLm1heCh0aGlzLm1heE11bHRpcGxpZXIsIHRoaXMubXVsdGlwbGllcik7XG5cbiAgICAgIGxhYkF1ZGlvLnBsYXlDeXRva2luZXNpc1BvcCgpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuc3RhZ2VYIC0gdGhpcy5jZWxsUmFkaXVzICogMC42LCB0aGlzLnN0YWdlWSwgQ09MT1JTLmVtZXJhbGQsIDE2KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLnN0YWdlWCArIHRoaXMuY2VsbFJhZGl1cyAqIDAuNiwgdGhpcy5zdGFnZVksIENPTE9SUy5jeWFuLCAxNik7XG4gICAgICB0aGlzLnNwYXduVG9hc3QoXG4gICAgICAgIHRoaXMuc3RhZ2VYLFxuICAgICAgICB0aGlzLnN0YWdlWSAtIDI2LFxuICAgICAgICBgQ0xFQU4gTUlUT1NJUyEgKyR7TWF0aC5yb3VuZChoZWFsR2Fpbil9JSBIRUFMICArJHtwdHN9IFBUU2AsXG4gICAgICAgICcjMzRmZjhhJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5icm9rZW5EaXZpc2lvbnMgKz0gMTtcbiAgICAgIGNvbnN0IHJpc2tTcGlrZSA9XG4gICAgICAgIEJBTEFOQ0UuYnJva2VuRGl2aXNpb25CYXNlVHVtb3JTcGlrZSArXG4gICAgICAgIHRoaXMuYW5hcGhhc2VFcnJvcnMgKiBCQUxBTkNFLmJyb2tlbkRpdmlzaW9uUGVyRXJyb3JUdW1vclNwaWtlO1xuICAgICAgdGhpcy50dW1vclJpc2sgPSBNYXRoLm1pbigxMDAsIHRoaXMudHVtb3JSaXNrICsgcmlza1NwaWtlKTtcbiAgICAgIHRoaXMubXVsdGlwbGllciA9IDEuMDtcblxuICAgICAgbGFiQXVkaW8ucGxheVdhcm5pbmdBbGFybSgpO1xuICAgICAgdGhpcy50cmlnZ2VyU2hha2UoMTEsIDAuNCk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZLCBDT0xPUlMuY3JpbXNvbiwgMjQpO1xuICAgICAgdGhpcy5zcGF3blRvYXN0KFxuICAgICAgICB0aGlzLnN0YWdlWCxcbiAgICAgICAgdGhpcy5zdGFnZVkgLSAyNixcbiAgICAgICAgYEFORVVQTE9JRCBEQVVHSFRFUlMhICske3Jpc2tTcGlrZX0lIFRVTU9SIFJJU0tgLFxuICAgICAgICAnI2ZmM2I1YydcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5jaGVja1dhdmVBZHZhbmNlKCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgIHRoaXMucmVkcmF3VXBncmFkZUNhcmRzKCk7XG4gICAgdGhpcy5zeW5jU2hhcmVkU3RhdGUoKTtcbiAgICB0aGlzLmNoZWNrRW5kQ29uZGl0aW9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1dhdmVBZHZhbmNlKCk6IHZvaWQge1xuICAgIGxldCB0YXJnZXRXYXZlID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFdBVkVTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy53b3VuZEhlYWxpbmcgPj0gV0FWRVNbaV0ubWluSGVhbGluZykge1xuICAgICAgICB0YXJnZXRXYXZlID0gaTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRhcmdldFdhdmUgPiB0aGlzLndhdmVJbmRleCkge1xuICAgICAgdGhpcy53YXZlSW5kZXggPSB0YXJnZXRXYXZlO1xuICAgICAgbGFiQXVkaW8ucGxheVdhdmVDbGVhcigpO1xuICAgICAgY29uc3QgdyA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICAgIHRoaXMuc3Bhd25Ub2FzdCh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkgLSB0aGlzLmNlbGxSYWRpdXMgKiAwLjgyLCB3LnRpdGxlLCAnIzIyZThmZicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tFbmRDb25kaXRpb25zKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnJ1bkVuZGVkKSByZXR1cm4gdHJ1ZTtcbiAgICBpZiAodGhpcy53b3VuZEhlYWxpbmcgPj0gMTAwKSB7XG4gICAgICB0aGlzLmZpbmlzaFJ1bih0cnVlKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy50dW1vclJpc2sgPj0gMTAwKSB7XG4gICAgICB0aGlzLmZpbmlzaFJ1bihmYWxzZSk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hSdW4od29uOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucnVuRW5kZWQpIHJldHVybjtcbiAgICB0aGlzLnJ1bkVuZGVkID0gdHJ1ZTtcbiAgICBpZiAod29uKSBsYWJBdWRpby5wbGF5VmljdG9yeSgpO1xuICAgIGVsc2UgbGFiQXVkaW8ucGxheUdhbWVPdmVyKCk7XG5cbiAgICB2b2lkIHJlY29yZFJ1bk91dGNvbWUodGhpcy5zY29yZSwgd29uLCB0aGlzLmVsYXBzZWRTZWMpLnRoZW4oKHJlYykgPT4ge1xuICAgICAgY29uc3Qgc3RhdHM6IFJ1blN0YXRzID0ge1xuICAgICAgICB3b24sXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBoaWdoU2NvcmU6IHJlYy5oaWdoU2NvcmUsXG4gICAgICAgIHdvdW5kSGVhbGluZzogdGhpcy53b3VuZEhlYWxpbmcsXG4gICAgICAgIHR1bW9yUmlzazogdGhpcy50dW1vclJpc2ssXG4gICAgICAgIGhlYWx0aHlEaXZpc2lvbnM6IHRoaXMuaGVhbHRoeURpdmlzaW9ucyxcbiAgICAgICAgZGFtYWdlZEhhbHRlZDogdGhpcy5kYW1hZ2VkSGFsdGVkLFxuICAgICAgICBkYW1hZ2VkQXBwcm92ZWQ6IHRoaXMuZGFtYWdlZEFwcHJvdmVkLFxuICAgICAgICBwZXJmZWN0TWV0YXBoYXNlczogdGhpcy5wZXJmZWN0TWV0YXBoYXNlcyxcbiAgICAgICAgYnJva2VuRGl2aXNpb25zOiB0aGlzLmJyb2tlbkRpdmlzaW9ucyxcbiAgICAgICAgbWF4TXVsdGlwbGllcjogdGhpcy5tYXhNdWx0aXBsaWVyLFxuICAgICAgICB3YXZlUmVhY2hlZDogdGhpcy53YXZlSW5kZXggKyAxLFxuICAgICAgICBlbGFwc2VkU2VjOiB0aGlzLmVsYXBzZWRTZWMsXG4gICAgICB9O1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDY1MCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY2VuZSAmJiB0aGlzLnNjZW5lLmlzQWN0aXZlKCdHYW1lU2NlbmUnKSkge1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1Jlc3VsdFNjZW5lJywgc3RhdHMpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUHJvbXB0VGV4dCgpOiB2b2lkIHtcbiAgICBsZXQgbXNnID0gJyc7XG4gICAgbGV0IGNvbG9yID0gJyNlZWY4ZmYnO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW50ZXJwaGFzZScpIHtcbiAgICAgIGlmICh0aGlzLmNlbGxJbmRleCA9PT0gMSkge1xuICAgICAgICBtc2cgPSAnUy9HMiBDSEVDS1BPSU5UOiBJbnRhY3QgbWFnZW50YSBYLWNocm9tYXRpZHMgZGV0ZWN0ZWQgXHUyMDE0IGNsaWNrIEFQUFJPVkUhJztcbiAgICAgICAgY29sb3IgPSAnIzM0ZmY4YSc7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY2VsbEluZGV4ID09PSAyKSB7XG4gICAgICAgIG1zZyA9ICdETkEgREFNQUdFIERFVEVDVEVEISBCcm9rZW4gb3JhbmdlIGNocm9tYXRpZHMgXHUyMDE0IGNsaWNrIEhBTFQgQ0VMTCAoQXBvcHRvc2lzKSEnO1xuICAgICAgICBjb2xvciA9ICcjZmY1YzdhJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG1zZyA9ICdTL0cyIENIRUNLUE9JTlQ6IEluc3BlY3QgY2hyb21vc29tZXMgY2FyZWZ1bGx5LiBBUFBST1ZFIGhlYWx0aHkgRE5BIG9yIEhBTFQgZGFtYWdlZCBjZWxscy4nO1xuICAgICAgICBjb2xvciA9ICcjMjJlOGZmJztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwcm9waGFzZScpIHtcbiAgICAgIG1zZyA9ICdQUk9QSEFTRTogQ2hyb21vc29tZXMgY29uZGVuc2luZyBcdTIwMjIgQ2VudHJvc29tZXMgbWlncmF0aW5nIHRvIG9wcG9zaXRlIHBvbGVzLi4uJztcbiAgICAgIGNvbG9yID0gJyMyMmU4ZmYnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ21ldGFwaGFzZScpIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmdldE1ldGFwaGFzZVJlYWRpbmVzcygpO1xuICAgICAgaWYgKHIuYWxpZ25lZCA8IHRoaXMuY2hyb21hdGlkcy5sZW5ndGgpIHtcbiAgICAgICAgbXNnID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgICA/ICdNRVRBUEhBU0U6IERyYWcgKG9yIHRhcCkgbWFnZW50YSBjaHJvbW9zb21lcyBvbnRvIHRoZSBjZW50ZXIgZGFzaGVkIGVxdWF0b3IuJ1xuICAgICAgICAgIDogJ01FVEFQSEFTRTogRHJhZyBjaHJvbW9zb21lcyBvbnRvIHRoZSBjZW50ZXIgZGFzaGVkIGVxdWF0b3IgcGxhdGUuJztcbiAgICAgICAgY29sb3IgPSAnI2ZmOGZmMyc7XG4gICAgICB9IGVsc2UgaWYgKHIuYXR0YWNoZWQgPCByLm5lZWRlZCkge1xuICAgICAgICBtc2cgPSAnU1BJTkRMRSBBVFRBQ0g6IERyYWcgZnJvbSBncmVlbiBwb2xlcyAob3IgdGFwIGxlZnQvcmlnaHQgb2YgZWFjaCBjaHJvbW9zb21lKSB0byBhdHRhY2ggY2FibGVzISc7XG4gICAgICAgIGNvbG9yID0gJyMzNGZmOGEnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbXNnID0gJ01FVEFQSEFTRSBMT0NLRUQhIEFsbCBjaHJvbWF0aWRzIGFsaWduZWQgJiBhdHRhY2hlZCBcdTIwMTQgY2xpY2sgVFJJR0dFUiBBTkFQSEFTRSEnO1xuICAgICAgICBjb2xvciA9ICcjMzRmZjhhJztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdhbmFwaGFzZScpIHtcbiAgICAgIG1zZyA9ICdBTkFQSEFTRTogU3BpbmRsZSBmaWJlcnMgcHVsbGluZyBzaXN0ZXIgY2hyb21hdGlkcyBhcGFydCB0byBvcHBvc2l0ZSBwb2xlcyEnO1xuICAgICAgY29sb3IgPSAnIzM0ZmY4YSc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndGVsb3BoYXNlJykge1xuICAgICAgbXNnID0gJ1RFTE9QSEFTRTogTnVjbGVhciBlbnZlbG9wZXMgcmVmb3JtaW5nIGFyb3VuZCBkYXVnaHRlciBjaHJvbW9zb21lcy4uLic7XG4gICAgICBjb2xvciA9ICcjMjJlOGZmJztcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdjeXRva2luZXNpcycpIHtcbiAgICAgIG1zZyA9ICdDWVRPS0lORVNJUzogQ2xlYXZhZ2UgZnVycm93IHBpbmNoaW5nIGludG8gdHdvIGRhdWdodGVyIHNraW4gY2VsbHMhJztcbiAgICAgIGNvbG9yID0gJyMzNGZmOGEnO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2Fwb3B0b3NpcycpIHtcbiAgICAgIG1zZyA9ICdBUE9QVE9TSVM6IFByb2dyYW1tZWQgY2VsbCBkZWF0aCBzYWZlbHkgcmVjeWNsaW5nIGNlbGwgZGVicmlzLi4uJztcbiAgICAgIGNvbG9yID0gJyNmZmIwMjAnO1xuICAgIH1cbiAgICB0aGlzLnByb21wdFRleHQuc2V0VGV4dChtc2cpLnNldENvbG9yKGNvbG9yKTtcbiAgICB0aGlzLmRyYXdQcm9tcHRQbGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHJvbXB0UGxhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5wcm9tcHRCZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHBhZFggPSAxODtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHcgLSAzMiwgTWF0aC5tYXgoMzYwLCB0aGlzLnByb21wdFRleHQud2lkdGggKyBwYWRYICogMikpO1xuICAgIGNvbnN0IGJoID0gdGhpcy5pc0NvbXBhY3QgPyAyOCA6IDMyO1xuICAgIGNvbnN0IHggPSB0aGlzLnByb21wdFRleHQueCAtIGJ3IC8gMjtcbiAgICBjb25zdCB5ID0gdGhpcy5wcm9tcHRUZXh0LnkgLSBiaCAvIDI7XG4gICAgdGhpcy5wcm9tcHRCZy5maWxsU3R5bGUoMHgwNjEyMjQsIDAuODIpO1xuICAgIHRoaXMucHJvbXB0QmcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIGJ3LCBiaCwgOCk7XG4gICAgdGhpcy5wcm9tcHRCZy5saW5lU3R5bGUoMS41LCBDT0xPUlMuY3lhbiwgMC4zNSk7XG4gICAgdGhpcy5wcm9tcHRCZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCBidywgYmgsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blRvYXN0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogdGhpcy5pc0NvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJzcwMCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQwYjE2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdCxcbiAgICAgIHk6IHkgLSA0NCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDEyNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNoYWtlKGludGVuc2l0eTogbnVtYmVyLCBkdXJhdGlvbjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IGludGVuc2l0eTtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkVGV4dHMoKTogdm9pZCB7XG4gICAgdGhpcy5oZWFsUGN0VGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQodGhpcy53b3VuZEhlYWxpbmcpfSVgKTtcbiAgICB0aGlzLnJpc2tQY3RUZXh0LnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLnR1bW9yUmlzayl9JWApO1xuICAgIHRoaXMuZW5lcmd5VGV4dC5zZXRUZXh0KGBBVFAgJHtNYXRoLnJvdW5kKHRoaXMuZW5lcmd5KX1gKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gKTtcbiAgICB0aGlzLm11bHRUZXh0LnNldFRleHQoYHgke3RoaXMubXVsdGlwbGllci50b0ZpeGVkKDIpfWApO1xuICAgIHRoaXMud2F2ZVRleHQuc2V0VGV4dChgU1RBR0UgJHt0aGlzLndhdmVJbmRleCArIDF9LzRgKTtcbiAgICB0aGlzLmRyYXdUb3BIdWRCYXJzKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUb3BIdWRCYXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHRvcEggPSB0aGlzLmlzQ29tcGFjdCA/IDQ4IDogNTY7XG4gICAgdGhpcy5odWRHZnguY2xlYXIoKTtcblxuICAgIC8vIFRvcCB0ZWxlbWV0cnkgc3RyaXBcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgwNTBlMWQsIDAuODgpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIHRvcEgpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgxLjUsIENPTE9SUy5jeWFuLCAwLjMpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVCZXR3ZWVuKDAsIHRvcEgsIHcsIHRvcEgpO1xuXG4gICAgLy8gQmFycyBnZW9tZXRyeVxuICAgIGNvbnN0IGxlZnRTYWZlID0gdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyA2MiA6IDE4O1xuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigyMDAsIE1hdGgubWF4KDEwNSwgTWF0aC5mbG9vcih3ICogMC4xNjUpKSk7XG4gICAgY29uc3QgYmFySCA9IHRoaXMuaXNDb21wYWN0ID8gMTAgOiAxMjtcbiAgICBjb25zdCBiYXJZID0gdGhpcy5pc0NvbXBhY3QgPyAyNyA6IDMxO1xuXG4gICAgLy8gV291bmQgSGVhbGluZyBiYXJcbiAgICBjb25zdCBoZWFsWCA9IGxlZnRTYWZlO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZSgweDBlMjIzNiwgMSk7XG4gICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KGhlYWxYLCBiYXJZLCBiYXJXLCBiYXJILCA0KTtcbiAgICBjb25zdCBoZWFsRmlsbCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMud291bmRIZWFsaW5nIC8gMTAwKSkgKiBiYXJXO1xuICAgIGlmIChoZWFsRmlsbCA+IDApIHtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShDT0xPUlMuZW1lcmFsZCwgMC45NSk7XG4gICAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QoaGVhbFgsIGJhclksIGhlYWxGaWxsLCBiYXJILCA0KTtcbiAgICB9XG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDEsIENPTE9SUy5lbWVyYWxkLCAwLjU1KTtcbiAgICB0aGlzLmh1ZEdmeC5zdHJva2VSb3VuZGVkUmVjdChoZWFsWCwgYmFyWSwgYmFyVywgYmFySCwgNCk7XG5cbiAgICAvLyBUdW1vciBSaXNrIGJhclxuICAgIGNvbnN0IHJpc2tYID0gaGVhbFggKyBiYXJXICsgKHRoaXMuaXNDb21wYWN0ID8gMTQgOiAyNCk7XG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MjgxMDFhLCAxKTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3Qocmlza1gsIGJhclksIGJhclcsIGJhckgsIDQpO1xuICAgIGNvbnN0IHJpc2tGaWxsID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGhpcy50dW1vclJpc2sgLyAxMDApKSAqIGJhclc7XG4gICAgaWYgKHJpc2tGaWxsID4gMCkge1xuICAgICAgY29uc3QgcHVsc2VDb2xvciA9IHRoaXMudHVtb3JSaXNrID49IDY1ID8gQ09MT1JTLmNyaW1zb24gOiAweGZmNmI0YTtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShwdWxzZUNvbG9yLCAwLjk1KTtcbiAgICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChyaXNrWCwgYmFyWSwgcmlza0ZpbGwsIGJhckgsIDQpO1xuICAgIH1cbiAgICB0aGlzLmh1ZEdmeC5saW5lU3R5bGUoMSwgQ09MT1JTLmNyaW1zb24sIDAuNTUpO1xuICAgIHRoaXMuaHVkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHJpc2tYLCBiYXJZLCBiYXJXLCBiYXJILCA0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd011dGVCdG4oKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgY3ggPSB0aGlzLm11dGVCdG5IaXQueDtcbiAgICBjb25zdCBjeSA9IHRoaXMubXV0ZUJ0bkhpdC55O1xuICAgIGNvbnN0IGJ3ID0gNTI7XG4gICAgY29uc3QgYmggPSAzNDtcbiAgICB0aGlzLm11dGVCdG5HZnguZmlsbFN0eWxlKGxhYkF1ZGlvLmlzTXV0ZWQoKSA/IDB4MmExNDIwIDogMHgwZDIyMzgsIDAuOTIpO1xuICAgIHRoaXMubXV0ZUJ0bkdmeC5maWxsUm91bmRlZFJlY3QoY3ggLSBidyAvIDIsIGN5IC0gYmggLyAyLCBidywgYmgsIDcpO1xuICAgIHRoaXMubXV0ZUJ0bkdmeC5saW5lU3R5bGUoMS41LCBsYWJBdWRpby5pc011dGVkKCkgPyBDT0xPUlMuY3JpbXNvbiA6IENPTE9SUy5jeWFuLCAwLjY1KTtcbiAgICB0aGlzLm11dGVCdG5HZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBidyAvIDIsIGN5IC0gYmggLyAyLCBidywgYmgsIDcpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdVcGdyYWRlQ2FyZHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjYXJkIG9mIHRoaXMudXBncmFkZUNhcmRzKSB7XG4gICAgICBjb25zdCBjZmcgPSBVUEdSQURFUy5maW5kKCh1KSA9PiB1LmlkID09PSBjYXJkLmlkKSE7XG4gICAgICBjb25zdCBsdmwgPSB0aGlzLnVwZ3JhZGVMZXZlbHNbY2FyZC5pZF07XG4gICAgICBjb25zdCBtYXhlZCA9IGNmZy5tYXhMZXZlbCA+IDAgJiYgbHZsID49IGNmZy5tYXhMZXZlbDtcbiAgICAgIGNvbnN0IGNvc3QgPSB0aGlzLmdldFVwZ3JhZGVDb3N0KGNhcmQuaWQpO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gIW1heGVkICYmIHRoaXMuZW5lcmd5ID49IGNvc3Q7XG5cbiAgICAgIGNhcmQuYmcuY2xlYXIoKTtcbiAgICAgIGNhcmQuYmcuZmlsbFN0eWxlKGNhcmQuaG92ZXJlZCAmJiBjYW5BZmZvcmQgPyAweDEzMmM0NiA6IDB4MDcxNDI2LCAwLjg4KTtcbiAgICAgIGNhcmQuYmcuZmlsbFJvdW5kZWRSZWN0KDAsIDAsIGNhcmQud2lkdGgsIGNhcmQuaGVpZ2h0LCA5KTtcbiAgICAgIGNhcmQuYmcubGluZVN0eWxlKFxuICAgICAgICBjYW5BZmZvcmQgPyAxLjggOiAxLFxuICAgICAgICBjYW5BZmZvcmQgPyBjZmcuYWNjZW50Q29sb3IgOiAweDIzM2I1MixcbiAgICAgICAgY2FuQWZmb3JkID8gMC45IDogMC42XG4gICAgICApO1xuICAgICAgY2FyZC5iZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCBjYXJkLndpZHRoLCBjYXJkLmhlaWdodCwgOSk7XG5cbiAgICAgIGNvbnN0IGx2bFN1ZmZpeCA9IGNmZy5tYXhMZXZlbCA+IDAgPyBgIFske2x2bH0vJHtjZmcubWF4TGV2ZWx9XWAgOiBsdmwgPiAwID8gYCBbeCR7bHZsfV1gIDogJyc7XG4gICAgICBjYXJkLm5hbWVUZXh0LnNldFRleHQoY2ZnLm5hbWUpO1xuICAgICAgY2FyZC5kZXNjVGV4dC5zZXRUZXh0KGAke2NmZy5zaG9ydERlc2N9JHtsdmxTdWZmaXh9YCk7XG4gICAgICBjYXJkLmNvc3RUZXh0XG4gICAgICAgIC5zZXRUZXh0KG1heGVkID8gJ01BWCcgOiBgJHtjb3N0fSBBVFBgKVxuICAgICAgICAuc2V0Q29sb3IobWF4ZWQgPyAnIzM0ZmY4YScgOiBjYW5BZmZvcmQgPyAnI2ZmZDE2NicgOiAnIzY1N2Q5MScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BoYXNlRGlhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlRGlhbEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBkaWFsVyA9IHRoaXMuaXNDb21wYWN0ID8gNzAgOiA5MjtcbiAgICBjb25zdCBkaWFsWCA9IHRoaXMuaXNDb21wYWN0ID8gMTAgOiAxODtcbiAgICBjb25zdCB0b3BZID0gdGhpcy5pc0NvbXBhY3QgPyA4NiA6IDEwODtcbiAgICBjb25zdCBib3R0b21ZID0gaCAtICh0aGlzLmlzQ29tcGFjdCA/IDY2IDogOTApO1xuICAgIGNvbnN0IGRpYWxIID0gTWF0aC5tYXgoMjAwLCBib3R0b21ZIC0gdG9wWSk7XG5cbiAgICAvLyBCYWNraW5nIHBhbmVsXG4gICAgdGhpcy5waGFzZURpYWxHZnguZmlsbFN0eWxlKDB4MDYxMjI0LCAwLjgyKTtcbiAgICB0aGlzLnBoYXNlRGlhbEdmeC5maWxsUm91bmRlZFJlY3QoZGlhbFgsIHRvcFksIGRpYWxXLCBkaWFsSCwgMTIpO1xuICAgIHRoaXMucGhhc2VEaWFsR2Z4LmxpbmVTdHlsZSgxLjUsIENPTE9SUy5jeWFuLCAwLjM1KTtcbiAgICB0aGlzLnBoYXNlRGlhbEdmeC5zdHJva2VSb3VuZGVkUmVjdChkaWFsWCwgdG9wWSwgZGlhbFcsIGRpYWxILCAxMik7XG5cbiAgICB0aGlzLnBoYXNlSGVhZGVyVGV4dC5zZXRQb3NpdGlvbihkaWFsWCArIGRpYWxXIC8gMiwgdG9wWSArIDE4KTtcblxuICAgIGNvbnN0IGlubmVyVG9wID0gdG9wWSArICh0aGlzLmlzQ29tcGFjdCA/IDQ2IDogNTQpO1xuICAgIGNvbnN0IGlubmVySCA9IGRpYWxIIC0gKHRoaXMuaXNDb21wYWN0ID8gNjIgOiA3Nik7XG4gICAgY29uc3Qgc3RlcCA9IGlubmVySCAvIE1hdGgubWF4KDEsIFBIQVNFX09SREVSLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IGN4ID0gZGlhbFggKyBkaWFsVyAvIDI7XG5cbiAgICAvLyBWZXJ0aWNhbCBzcGluZSBjb25uZWN0aW5nIHBoYXNlIG5vZGVzXG4gICAgdGhpcy5waGFzZURpYWxHZngubGluZVN0eWxlKDIsIENPTE9SUy5wYW5lbEJvcmRlciwgMC44KTtcbiAgICB0aGlzLnBoYXNlRGlhbEdmeC5saW5lQmV0d2VlbihjeCwgaW5uZXJUb3AsIGN4LCBpbm5lclRvcCArIGlubmVySCk7XG5cbiAgICBQSEFTRV9PUkRFUi5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG55ID0gaW5uZXJUb3AgKyBpZHggKiBzdGVwO1xuICAgICAgY29uc3QgYWN0aXZlID0gdGhpcy5waGFzZSA9PT0gcC5pZDtcbiAgICAgIGNvbnN0IG5vZGVSID0gYWN0aXZlID8gKHRoaXMuaXNDb21wYWN0ID8gMTQgOiAxNykgOiAodGhpcy5pc0NvbXBhY3QgPyAxMCA6IDEzKTtcblxuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICB0aGlzLnBoYXNlRGlhbEdmeC5maWxsU3R5bGUoQ09MT1JTLmN5YW4sIDAuMjIpO1xuICAgICAgICB0aGlzLnBoYXNlRGlhbEdmeC5maWxsQ2lyY2xlKGN4LCBueSwgbm9kZVIgKyA1KTtcbiAgICAgICAgdGhpcy5waGFzZURpYWxHZnguZmlsbFN0eWxlKENPTE9SUy5lbWVyYWxkLCAwLjk1KTtcbiAgICAgICAgdGhpcy5waGFzZURpYWxHZnguZmlsbENpcmNsZShjeCwgbnksIG5vZGVSKTtcbiAgICAgICAgdGhpcy5waGFzZURpYWxHZngubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgICAgdGhpcy5waGFzZURpYWxHZnguc3Ryb2tlQ2lyY2xlKGN4LCBueSwgbm9kZVIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5waGFzZURpYWxHZnguZmlsbFN0eWxlKDB4MGMxZTM0LCAxKTtcbiAgICAgICAgdGhpcy5waGFzZURpYWxHZnguZmlsbENpcmNsZShjeCwgbnksIG5vZGVSKTtcbiAgICAgICAgdGhpcy5waGFzZURpYWxHZngubGluZVN0eWxlKDEuNSwgQ09MT1JTLnBhbmVsQm9yZGVyLCAwLjkpO1xuICAgICAgICB0aGlzLnBoYXNlRGlhbEdmeC5zdHJva2VDaXJjbGUoY3gsIG55LCBub2RlUik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGxibCA9IHRoaXMucGhhc2VEaWFsTGFiZWxzW2lkeF07XG4gICAgICBsYmxcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCBueSlcbiAgICAgICAgLnNldENvbG9yKGFjdGl2ZSA/ICcjMDQxMjFmJyA6ICcjOGZiMmM5JylcbiAgICAgICAgLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcbiAgICB9KTtcblxuICAgIC8vIFNpbGVuY2UgdW51c2VkIHdpZHRoIHdhcm5pbmdcbiAgICB2b2lkIHc7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNaWNyb3Njb3BlUmV0aWNsZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgdGhpcy5yZXRpY2xlR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgc2NpZW50aWZpYyBncmlkXG4gICAgY29uc3QgZ3JpZCA9IE1hdGgubWF4KDM4LCBNYXRoLnJvdW5kKE1hdGgubWluKHcsIGgpIC8gMTQpKTtcbiAgICB0aGlzLnJldGljbGVHZngubGluZVN0eWxlKDEsIENPTE9SUy5jeWFuLCAwLjA2KTtcbiAgICBmb3IgKGxldCB4ID0gdGhpcy5zdGFnZVggJSBncmlkOyB4IDwgdzsgeCArPSBncmlkKSB7XG4gICAgICB0aGlzLnJldGljbGVHZngubGluZUJldHdlZW4oeCwgMCwgeCwgaCk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSB0aGlzLnN0YWdlWSAlIGdyaWQ7IHkgPCBoOyB5ICs9IGdyaWQpIHtcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5saW5lQmV0d2VlbigwLCB5LCB3LCB5KTtcbiAgICB9XG5cbiAgICAvLyBPdXRlciBvcHRpY2FsIGZpZWxkLW9mLXZpZXcgcmluZ1xuICAgIGNvbnN0IHJpbmdSID0gdGhpcy5jZWxsUmFkaXVzICogMS4xODtcbiAgICB0aGlzLnJldGljbGVHZngubGluZVN0eWxlKDEuNSwgQ09MT1JTLmN5YW4sIDAuMjYpO1xuICAgIHRoaXMucmV0aWNsZUdmeC5zdHJva2VDaXJjbGUodGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZLCByaW5nUik7XG5cbiAgICAvLyBUaWNrIG1hcmtzIGFyb3VuZCBvcHRpY2FsIHJpbmdcbiAgICBmb3IgKGxldCBkZWcgPSAwOyBkZWcgPCAzNjA7IGRlZyArPSAxNSkge1xuICAgICAgY29uc3QgcmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoZGVnKTtcbiAgICAgIGNvbnN0IGxlbiA9IGRlZyAlIDQ1ID09PSAwID8gMTAgOiA1O1xuICAgICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVTdHlsZSgxLCBDT0xPUlMuY3lhbiwgZGVnICUgNDUgPT09IDAgPyAwLjQ1IDogMC4yKTtcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgdGhpcy5zdGFnZVggKyBNYXRoLmNvcyhyYWQpICogcmluZ1IsXG4gICAgICAgIHRoaXMuc3RhZ2VZICsgTWF0aC5zaW4ocmFkKSAqIHJpbmdSLFxuICAgICAgICB0aGlzLnN0YWdlWCArIE1hdGguY29zKHJhZCkgKiAocmluZ1IgKyBsZW4pLFxuICAgICAgICB0aGlzLnN0YWdlWSArIE1hdGguc2luKHJhZCkgKiAocmluZ1IgKyBsZW4pXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIENlbGwgY3ljbGUgdHVybiB0aW1lciBhcmMgYXJvdW5kIHRoZSBvcHRpY2FsIHJpbmcgZHVyaW5nIGludGVyYWN0aXZlIHBoYXNlc1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW50ZXJwaGFzZScgfHwgdGhpcy5waGFzZSA9PT0gJ21ldGFwaGFzZScpIHtcbiAgICAgIGNvbnN0IGZyYWMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0aGlzLnR1cm5UaW1lciAvIHRoaXMudHVybkR1cmF0aW9uKSk7XG4gICAgICBjb25zdCBhcmNDb2xvciA9IGZyYWMgPiAwLjM1ID8gQ09MT1JTLmN5YW4gOiBmcmFjID4gMC4xOCA/IENPTE9SUy5hbWJlciA6IENPTE9SUy5jcmltc29uO1xuICAgICAgdGhpcy5yZXRpY2xlR2Z4LmxpbmVTdHlsZSgzLjUsIGFyY0NvbG9yLCAwLjg1KTtcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMucmV0aWNsZUdmeC5hcmMoXG4gICAgICAgIHRoaXMuc3RhZ2VYLFxuICAgICAgICB0aGlzLnN0YWdlWSxcbiAgICAgICAgcmluZ1IgKyA4LFxuICAgICAgICAtTWF0aC5QSSAvIDIsXG4gICAgICAgIC1NYXRoLlBJIC8gMiArIE1hdGguUEkgKiAyICogZnJhYyxcbiAgICAgICAgZmFsc2VcbiAgICAgICk7XG4gICAgICB0aGlzLnJldGljbGVHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwaW5kbGVGaWJlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5zcGluZGxlR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgUy9HMiByYWRhciBzY2FuIHN3ZWVwIGluc2lkZSB0aGUgY2VsbCBkdXJpbmcgSW50ZXJwaGFzZVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW50ZXJwaGFzZScpIHtcbiAgICAgIGNvbnN0IHN3ZWVwWCA9IE1hdGguY29zKHRoaXMuc2NhblN3ZWVwQW5nbGUpICogKHRoaXMuY2VsbFJhZGl1cyAqIDAuODYpO1xuICAgICAgY29uc3Qgc3dlZXBZID0gTWF0aC5zaW4odGhpcy5zY2FuU3dlZXBBbmdsZSkgKiAodGhpcy5jZWxsUmFkaXVzICogMC44Nik7XG4gICAgICB0aGlzLnNwaW5kbGVHZngubGluZVN0eWxlKDIsIENPTE9SUy5jeWFuLCAwLjMyKTtcbiAgICAgIHRoaXMuc3BpbmRsZUdmeC5saW5lQmV0d2VlbigwLCAwLCBzd2VlcFgsIHN3ZWVwWSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdtZXRhcGhhc2UnICYmIHRoaXMucGhhc2UgIT09ICdhbmFwaGFzZScpIHJldHVybjtcblxuICAgIGNvbnN0IGxlZnRQb2xlWCA9IC10aGlzLnBvbGVPZmZzZXQ7XG4gICAgY29uc3QgcmlnaHRQb2xlWCA9IHRoaXMucG9sZU9mZnNldDtcbiAgICBjb25zdCBwb2xlWSA9IDA7XG4gICAgY29uc3QgcHVsc2UgPSAwLjcyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogOSkgKiAwLjIyO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdtZXRhcGhhc2UnKSB7XG4gICAgICAvLyBEcmF3IGNyaXNwIE1ldGFwaGFzZSBFcXVhdG9yIFBsYXRlICh2ZXJ0aWNhbCBkYXNoZWQgZ3VpZGUpIGRpcmVjdGx5IGFib3ZlIGNlbGwgbWVtYnJhbmVcbiAgICAgIGNvbnN0IHRvcFkgPSAtdGhpcy5jZWxsUmFkaXVzICogMC44O1xuICAgICAgY29uc3QgYm90WSA9IHRoaXMuY2VsbFJhZGl1cyAqIDAuODtcbiAgICAgIGNvbnN0IGRhc2hMZW4gPSAxMDtcbiAgICAgIGNvbnN0IGdhcExlbiA9IDg7XG4gICAgICB0aGlzLnNwaW5kbGVHZngubGluZVN0eWxlKDIuNSwgQ09MT1JTLmN5YW4sIDAuNzUpO1xuICAgICAgZm9yIChsZXQgeSA9IHRvcFk7IHkgPCBib3RZOyB5ICs9IGRhc2hMZW4gKyBnYXBMZW4pIHtcbiAgICAgICAgdGhpcy5zcGluZGxlR2Z4LmxpbmVCZXR3ZWVuKDAsIHksIDAsIE1hdGgubWluKGJvdFksIHkgKyBkYXNoTGVuKSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEVxdWF0b3IgdGFyZ2V0IHNsb3QgcmluZ3NcbiAgICAgIGNvbnN0IHRvdGFsID0gdGhpcy5jaHJvbWF0aWRzLmxlbmd0aDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG90YWw7IGkrKykge1xuICAgICAgICBjb25zdCBzeSA9IHRoaXMuZ2V0U2xvdFkoaSwgdG90YWwpO1xuICAgICAgICBjb25zdCBvY2N1cGllZCA9IHRoaXMuY2hyb21hdGlkcy5zb21lKChjKSA9PiBjLmFsaWduZWQgJiYgYy5zbG90SW5kZXggPT09IGkpO1xuICAgICAgICB0aGlzLnNwaW5kbGVHZngubGluZVN0eWxlKDIsIG9jY3VwaWVkID8gQ09MT1JTLmVtZXJhbGQgOiBDT0xPUlMubWFnZW50YSwgb2NjdXBpZWQgPyAwLjg1IDogMC42NSk7XG4gICAgICAgIHRoaXMuc3BpbmRsZUdmeC5zdHJva2VDaXJjbGUoMCwgc3ksIG9jY3VwaWVkID8gMTUgOiAxMik7XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNocm9tYXRpZHMpIHtcbiAgICAgICAgY29uc3QgY3ggPSBjLmx4O1xuICAgICAgICBjb25zdCBjeSA9IGMubHk7XG5cbiAgICAgICAgLy8gS2luZXRvY2hvcmUgYXR0YWNoIHNvY2tldCByaW5ncyB3aGVuIGNocm9tYXRpZCBpcyBhbGlnbmVkXG4gICAgICAgIGlmIChjLmFsaWduZWQpIHtcbiAgICAgICAgICBpZiAoIWMubGVmdEF0dGFjaGVkKSB7XG4gICAgICAgICAgICB0aGlzLnNwaW5kbGVHZngubGluZVN0eWxlKDIuMiwgQ09MT1JTLmVtZXJhbGQsIHB1bHNlKTtcbiAgICAgICAgICAgIHRoaXMuc3BpbmRsZUdmeC5zdHJva2VDaXJjbGUoY3ggLSAxOCwgY3ksIDgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoIWMucmlnaHRBdHRhY2hlZCkge1xuICAgICAgICAgICAgdGhpcy5zcGluZGxlR2Z4LmxpbmVTdHlsZSgyLjIsIENPTE9SUy5lbWVyYWxkLCBwdWxzZSk7XG4gICAgICAgICAgICB0aGlzLnNwaW5kbGVHZnguc3Ryb2tlQ2lyY2xlKGN4ICsgMTgsIGN5LCA4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBBdHRhY2hlZCBnbG93aW5nIGdyZWVuIHNwaW5kbGUgY2FibGVzXG4gICAgICAgIGlmIChjLmxlZnRBdHRhY2hlZCkge1xuICAgICAgICAgIHRoaXMuZHJhd1NwaW5kbGVDYWJsZShsZWZ0UG9sZVgsIHBvbGVZLCBjeCAtIDEwLCBjeSwgcHVsc2UpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChjLnJpZ2h0QXR0YWNoZWQpIHtcbiAgICAgICAgICB0aGlzLmRyYXdTcGluZGxlQ2FibGUocmlnaHRQb2xlWCwgcG9sZVksIGN4ICsgMTAsIGN5LCBwdWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gTGl2ZSBlbGFzdGljIGNhYmxlIHdoaWxlIGRyYWdnaW5nIGZyb20gYSBwb2xlXG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ1NwaW5kbGVGcm9tKSB7XG4gICAgICAgIGNvbnN0IHN4ID0gdGhpcy5kcmFnZ2luZ1NwaW5kbGVGcm9tID09PSAnbGVmdCcgPyBsZWZ0UG9sZVggOiByaWdodFBvbGVYO1xuICAgICAgICB0aGlzLmRyYXdTcGluZGxlQ2FibGUoXG4gICAgICAgICAgc3gsXG4gICAgICAgICAgcG9sZVksXG4gICAgICAgICAgdGhpcy5wb2ludGVyV29ybGRYIC0gdGhpcy5zdGFnZVgsXG4gICAgICAgICAgdGhpcy5wb2ludGVyV29ybGRZIC0gdGhpcy5zdGFnZVksXG4gICAgICAgICAgMC45NVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2FuYXBoYXNlJykge1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2hyb21hdGlkcykge1xuICAgICAgICBpZiAoYy5sZWZ0QXR0YWNoZWQgJiYgYy5sZWZ0SGFsZikge1xuICAgICAgICAgIHRoaXMuZHJhd1NwaW5kbGVDYWJsZShsZWZ0UG9sZVgsIHBvbGVZLCBjLmxlZnRIYWxmLnggLSAxNCwgYy5sZWZ0SGFsZi55LCAwLjkpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChjLnJpZ2h0QXR0YWNoZWQgJiYgYy5yaWdodEhhbGYpIHtcbiAgICAgICAgICB0aGlzLmRyYXdTcGluZGxlQ2FibGUocmlnaHRQb2xlWCwgcG9sZVksIGMucmlnaHRIYWxmLnggKyAxNCwgYy5yaWdodEhhbGYueSwgMC45KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwaW5kbGVDYWJsZSh4MTogbnVtYmVyLCB5MTogbnVtYmVyLCB4MjogbnVtYmVyLCB5MjogbnVtYmVyLCBhbHBoYTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gT3V0ZXIgc29mdCBlbWVyYWxkIGdsb3dcbiAgICB0aGlzLnNwaW5kbGVHZngubGluZVN0eWxlKDUuNSwgQ09MT1JTLmVtZXJhbGQsIGFscGhhICogMC4yNSk7XG4gICAgdGhpcy5zcGluZGxlR2Z4LmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcbiAgICAvLyBDcmlzcCBicmlnaHQgaW5uZXIgY29yZVxuICAgIHRoaXMuc3BpbmRsZUdmeC5saW5lU3R5bGUoMiwgMHg5YmZmYzgsIGFscGhhICogMC45NSk7XG4gICAgdGhpcy5zcGluZGxlR2Z4LmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcbiAgICAvLyBLaW5ldG9jaG9yZSBhbmNob3IgZG90XG4gICAgdGhpcy5zcGluZGxlR2Z4LmZpbGxTdHlsZShDT0xPUlMuZW1lcmFsZCwgYWxwaGEpO1xuICAgIHRoaXMuc3BpbmRsZUdmeC5maWxsQ2lyY2xlKHgyLCB5MiwgNC41KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pc0NvbXBhY3QgPSB3IDwgOTIwIHx8IGggPCA1MDA7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3QgdG9wSCA9IHRoaXMuaXNDb21wYWN0ID8gNDggOiA1NjtcbiAgICBjb25zdCBsZWZ0U2FmZSA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gNjIgOiAxODtcbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMjAwLCBNYXRoLm1heCgxMDUsIE1hdGguZmxvb3IodyAqIDAuMTY1KSkpO1xuICAgIGNvbnN0IGxhYmVsWSA9IHRoaXMuaXNDb21wYWN0ID8gOCA6IDExO1xuXG4gICAgdGhpcy5oZWFsTGFiZWxUZXh0LnNldFBvc2l0aW9uKGxlZnRTYWZlLCBsYWJlbFkpO1xuICAgIHRoaXMuaGVhbFBjdFRleHQuc2V0UG9zaXRpb24obGVmdFNhZmUgKyBiYXJXLCBsYWJlbFkpO1xuXG4gICAgY29uc3Qgcmlza1ggPSBsZWZ0U2FmZSArIGJhclcgKyAodGhpcy5pc0NvbXBhY3QgPyAxNCA6IDI0KTtcbiAgICB0aGlzLnJpc2tMYWJlbFRleHQuc2V0UG9zaXRpb24ocmlza1gsIGxhYmVsWSk7XG4gICAgdGhpcy5yaXNrUGN0VGV4dC5zZXRQb3NpdGlvbihyaXNrWCArIGJhclcsIGxhYmVsWSk7XG5cbiAgICAvLyBSaWdodCBzaWRlIEhVRCB0ZWxlbWV0cnlcbiAgICBjb25zdCByaWdodEVkZ2UgPSB3IC0gMTQ7XG4gICAgdGhpcy5tdXRlQnRuSGl0LnNldFBvc2l0aW9uKHJpZ2h0RWRnZSAtIDI2LCB0b3BIIC8gMik7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRQb3NpdGlvbihyaWdodEVkZ2UgLSAyNiwgdG9wSCAvIDIpO1xuICAgIHRoaXMuZHJhd011dGVCdG4oKTtcblxuICAgIGNvbnN0IHRlbGVtZXRyeVJpZ2h0ID0gcmlnaHRFZGdlIC0gNjQ7XG4gICAgY29uc3QgYXZhaWxSaWdodCA9IHRlbGVtZXRyeVJpZ2h0IC0gKHJpc2tYICsgYmFyVyArIDEyKTtcbiAgICBjb25zdCBzdGVwID0gTWF0aC5taW4oMTIwLCBNYXRoLm1heCg3MiwgTWF0aC5mbG9vcihhdmFpbFJpZ2h0IC8gMy40KSkpO1xuICAgIHRoaXMud2F2ZVRleHQuc2V0UG9zaXRpb24odGVsZW1ldHJ5UmlnaHQgLSBzdGVwICogMC40LCB0b3BIIC8gMik7XG4gICAgdGhpcy5tdWx0VGV4dC5zZXRQb3NpdGlvbih0ZWxlbWV0cnlSaWdodCAtIHN0ZXAgKiAxLjE1LCB0b3BIIC8gMik7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0UG9zaXRpb24odGVsZW1ldHJ5UmlnaHQgLSBzdGVwICogMi4wNSwgdG9wSCAvIDIpO1xuICAgIHRoaXMuZW5lcmd5VGV4dC5zZXRQb3NpdGlvbih0ZWxlbWV0cnlSaWdodCAtIHN0ZXAgKiAzLjA1LCB0b3BIIC8gMik7XG5cbiAgICAvLyBVcGdyYWRlIGNhcmRzIG9uIHRoZSByaWdodCBzaWRlXG4gICAgY29uc3QgdXBnVyA9IHRoaXMuaXNDb21wYWN0ID8gMTUyIDogMTgyO1xuICAgIGNvbnN0IHVwZ0ggPSB0aGlzLmlzQ29tcGFjdCA/IDQ2IDogNTY7XG4gICAgY29uc3QgdXBnR2FwID0gdGhpcy5pc0NvbXBhY3QgPyA3IDogMTA7XG4gICAgY29uc3QgdXBnWCA9IHcgLSB1cGdXIC0gKHRoaXMuaXNDb21wYWN0ID8gMTAgOiAxOCk7XG4gICAgY29uc3QgdG90YWxVcGdIID0gVVBHUkFERVMubGVuZ3RoICogdXBnSCArIChVUEdSQURFUy5sZW5ndGggLSAxKSAqIHVwZ0dhcDtcbiAgICBjb25zdCB1cGdTdGFydFkgPSBNYXRoLm1heCh0b3BIICsgNDYsIGggLyAyIC0gdG90YWxVcGdIIC8gMik7XG5cbiAgICB0aGlzLnVwZ3JhZGVDYXJkcy5mb3JFYWNoKChjYXJkLCBpZHgpID0+IHtcbiAgICAgIGNhcmQud2lkdGggPSB1cGdXO1xuICAgICAgY2FyZC5oZWlnaHQgPSB1cGdIO1xuICAgICAgY2FyZC5jb250YWluZXIuc2V0UG9zaXRpb24odXBnWCwgdXBnU3RhcnRZICsgaWR4ICogKHVwZ0ggKyB1cGdHYXApKTtcbiAgICAgIGNhcmQubmFtZVRleHQuc2V0UG9zaXRpb24oOSwgNykuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgICAgY2FyZC5kZXNjVGV4dC5zZXRQb3NpdGlvbig5LCB0aGlzLmlzQ29tcGFjdCA/IDI0IDogMzApLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcbiAgICAgIGNhcmQuY29zdFRleHQuc2V0UG9zaXRpb24odXBnVyAtIDksIDcpLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcbiAgICAgIGNhcmQuem9uZS5zZXRTaXplKHVwZ1csIHVwZ0gpO1xuICAgIH0pO1xuICAgIHRoaXMucmVkcmF3VXBncmFkZUNhcmRzKCk7XG5cbiAgICAvLyBDb21wdXRlIG1pY3Jvc2NvcGUgc3RhZ2UgY2VudGVyICYgcmFkaXVzIGNsZWFubHkgYmV0d2VlbiBQaGFzZSBEaWFsIGFuZCBVcGdyYWRlIFBhbmVsXG4gICAgY29uc3QgbGVmdEJvdW5kID0gKHRoaXMuaXNDb21wYWN0ID8gODYgOiAxMjIpO1xuICAgIGNvbnN0IHJpZ2h0Qm91bmQgPSB1cGdYIC0gMTI7XG4gICAgY29uc3QgdG9wQm91bmQgPSB0b3BIICsgKHRoaXMuaXNDb21wYWN0ID8gNDIgOiA1MCk7XG4gICAgY29uc3QgYm90dG9tQm91bmQgPSBoIC0gKHRoaXMuaXNDb21wYWN0ID8gNjQgOiA4Mik7XG5cbiAgICB0aGlzLnN0YWdlWCA9IE1hdGgucm91bmQoKGxlZnRCb3VuZCArIHJpZ2h0Qm91bmQpIC8gMik7XG4gICAgdGhpcy5zdGFnZVkgPSBNYXRoLnJvdW5kKCh0b3BCb3VuZCArIGJvdHRvbUJvdW5kKSAvIDIpO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDE4MCwgcmlnaHRCb3VuZCAtIGxlZnRCb3VuZCk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBib3R0b21Cb3VuZCAtIHRvcEJvdW5kKTtcbiAgICB0aGlzLmNlbGxSYWRpdXMgPSBNYXRoLnJvdW5kKE1hdGgubWluKGF2YWlsVyAqIDAuMzQsIGF2YWlsSCAqIDAuNDEsIDE3OCkpO1xuICAgIHRoaXMucG9sZU9mZnNldCA9IE1hdGgucm91bmQodGhpcy5jZWxsUmFkaXVzICogMC44KTtcblxuICAgIHRoaXMuY2VsbENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkpO1xuXG4gICAgLy8gUmVzY2FsZSBhY3RpdmUgY2VsbCAmIG9yZ2FuZWxsZXMgY2xlYW5seVxuICAgIGNvbnN0IGNlbGxTY2FsZSA9ICh0aGlzLmNlbGxSYWRpdXMgKiAyKSAvIDUxMjtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3RlbG9waGFzZScgJiYgdGhpcy5waGFzZSAhPT0gJ2Fwb3B0b3NpcycpIHtcbiAgICAgIHRoaXMuY2VsbFNwcml0ZS5zZXRTY2FsZShjZWxsU2NhbGUpO1xuICAgIH1cbiAgICBjb25zdCBwb2xlU2NhbGUgPSBNYXRoLm1heCgwLjIsICh0aGlzLmNlbGxSYWRpdXMgLyAxNTUpICogMC4yOCk7XG4gICAgaWYgKHRoaXMubGVmdFBvbGUudmlzaWJsZSkge1xuICAgICAgdGhpcy5sZWZ0UG9sZS5zZXRQb3NpdGlvbigtdGhpcy5wb2xlT2Zmc2V0LCAwKS5zZXRTY2FsZShwb2xlU2NhbGUpO1xuICAgICAgdGhpcy5yaWdodFBvbGUuc2V0UG9zaXRpb24odGhpcy5wb2xlT2Zmc2V0LCAwKS5zZXRTY2FsZShwb2xlU2NhbGUpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNGaWJyb2JsYXN0SGVscGVycygpO1xuXG4gICAgLy8gUHJvbXB0IGJhbm5lciBjZW50ZXJlZCBiZWxvdyBUb3AgSFVEXG4gICAgdGhpcy5wcm9tcHRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5zdGFnZVgsIHRvcEggKyAodGhpcy5pc0NvbXBhY3QgPyAxOCA6IDIyKSlcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgdGhpcy5kcmF3UHJvbXB0UGxhdGUoKTtcblxuICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dC5zZXRQb3NpdGlvbih0aGlzLnN0YWdlWCwgYm90dG9tQm91bmQgKyAyMik7XG5cbiAgICB0aGlzLmRyYXdUb3BIdWRCYXJzKCk7XG4gICAgdGhpcy5kcmF3UGhhc2VEaWFsKCk7XG4gICAgdGhpcy5yZWJ1aWxkQWN0aW9uQnV0dG9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2hhcmVkU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0TWV0YXBoYXNlUmVhZGluZXNzKCk7XG4gICAgc2hhcmVkU3RhdGUuc2NyZWVuID0gdGhpcy5ydW5FbmRlZCA/ICdnYW1lb3ZlcicgOiAncGxheWluZyc7XG4gICAgc2hhcmVkU3RhdGUuc2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIHNoYXJlZFN0YXRlLmhpZ2hTY29yZSA9IE1hdGgubWF4KGdldENhY2hlZFJlY29yZCgpLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgc2hhcmVkU3RhdGUubGl2ZXMgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKDEwMCAtIHRoaXMudHVtb3JSaXNrKSk7XG4gICAgc2hhcmVkU3RhdGUud291bmRIZWFsaW5nID0gTWF0aC5yb3VuZCh0aGlzLndvdW5kSGVhbGluZyk7XG4gICAgc2hhcmVkU3RhdGUudHVtb3JSaXNrID0gTWF0aC5yb3VuZCh0aGlzLnR1bW9yUmlzayk7XG4gICAgc2hhcmVkU3RhdGUuZW5lcmd5ID0gTWF0aC5yb3VuZCh0aGlzLmVuZXJneSk7XG4gICAgc2hhcmVkU3RhdGUubXVsdGlwbGllciA9IHRoaXMubXVsdGlwbGllcjtcbiAgICBzaGFyZWRTdGF0ZS53YXZlID0gdGhpcy53YXZlSW5kZXggKyAxO1xuICAgIHNoYXJlZFN0YXRlLnBoYXNlID0gdGhpcy5waGFzZTtcbiAgICBzaGFyZWRTdGF0ZS5jZWxsRGFtYWdlZCA9IHRoaXMuY3VycmVudENlbGxEYW1hZ2VkO1xuICAgIHNoYXJlZFN0YXRlLmFsaWduZWRDb3VudCA9IHIuYWxpZ25lZDtcbiAgICBzaGFyZWRTdGF0ZS5hdHRhY2hlZENvdW50ID0gci5hdHRhY2hlZDtcbiAgICBzaGFyZWRTdGF0ZS50b3RhbENocm9tYXRpZHMgPSB0aGlzLmNocm9tYXRpZHMubGVuZ3RoO1xuICAgIHNoYXJlZFN0YXRlLm11dGVkID0gbGFiQXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuICAgIHRoaXMucGhhc2VUaW1lciArPSBkdDtcbiAgICB0aGlzLnNjYW5Td2VlcEFuZ2xlICs9IGR0ICogMS45O1xuXG4gICAgLy8gVmlld3BvcnQgc2hha2VcbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyIC09IGR0O1xuICAgICAgY29uc3Qgc3ggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnNoYWtlSW50ZW5zaXR5O1xuICAgICAgY29uc3Qgc3kgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnNoYWtlSW50ZW5zaXR5O1xuICAgICAgdGhpcy5jZWxsQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuc3RhZ2VYICsgc3gsIHRoaXMuc3RhZ2VZICsgc3kpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNlbGxDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZKTtcbiAgICB9XG5cbiAgICAvLyBSb3RhdGUgY2VudHJvc29tZXMgZ2VudGx5XG4gICAgaWYgKHRoaXMubGVmdFBvbGUudmlzaWJsZSkge1xuICAgICAgdGhpcy5sZWZ0UG9sZS5yb3RhdGlvbiArPSBkdCAqIDAuNztcbiAgICAgIHRoaXMucmlnaHRQb2xlLnJvdGF0aW9uIC09IGR0ICogMC43O1xuICAgIH1cblxuICAgIC8vIE9yYml0IGZpYnJvYmxhc3QgaGVscGVyIGNlbGxzIGFyb3VuZCB0aGUgbWljcm9zY29wZSBjZWxsXG4gICAgdGhpcy5maWJyb2JsYXN0cy5mb3JFYWNoKChmYiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBhbmdsZSA9IHRoaXMuZWxhcHNlZFNlYyAqIDAuODUgKyAoaWR4IC8gTWF0aC5tYXgoMSwgdGhpcy5maWJyb2JsYXN0cy5sZW5ndGgpKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgb3JiaXRSID0gdGhpcy5jZWxsUmFkaXVzICogMS4wNztcbiAgICAgIGZiLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLnN0YWdlWCArIE1hdGguY29zKGFuZ2xlKSAqIG9yYml0UixcbiAgICAgICAgdGhpcy5zdGFnZVkgKyBNYXRoLnNpbihhbmdsZSkgKiBvcmJpdFJcbiAgICAgICk7XG4gICAgICBmYi5zZXRSb3RhdGlvbihhbmdsZSArIE1hdGguUEkgLyAyKTtcbiAgICB9KTtcblxuICAgIGlmICghdGhpcy5ydW5FbmRlZCkge1xuICAgICAgdGhpcy51cGRhdGVQaGFzZUxvZ2ljKGR0KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdNaWNyb3Njb3BlUmV0aWNsZSgpO1xuICAgIHRoaXMuZHJhd1NwaW5kbGVGaWJlcnMoKTtcbiAgICB0aGlzLmRyYXdQaGFzZURpYWwoKTtcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBoYXNlTG9naWMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW50ZXJwaGFzZScpIHtcbiAgICAgIC8vIEdlbnRsZSBjeXRvcGxhc21pYyBkcmlmdCBvZiBjaHJvbWF0aWRzXG4gICAgICBjb25zdCBtYXhSID0gdGhpcy5jZWxsUmFkaXVzICogMC41NjtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNocm9tYXRpZHMpIHtcbiAgICAgICAgYy5seCArPSBjLnZ4ICogZHQ7XG4gICAgICAgIGMubHkgKz0gYy52eSAqIGR0O1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChjLmx4LCBjLmx5KTtcbiAgICAgICAgaWYgKGQgPiBtYXhSKSB7XG4gICAgICAgICAgYy52eCAqPSAtMTtcbiAgICAgICAgICBjLnZ5ICo9IC0xO1xuICAgICAgICAgIGMubHggPSAoYy5seCAvIGQpICogbWF4UjtcbiAgICAgICAgICBjLmx5ID0gKGMubHkgLyBkKSAqIG1heFI7XG4gICAgICAgIH1cbiAgICAgICAgYy5zcHJpdGUuc2V0UG9zaXRpb24oYy5seCwgYy5seSk7XG4gICAgICB9XG4gICAgICAvLyBUdXJuIHRpbWVyIGNvdW50ZG93biAoZ3JhY2VmdWwgaW4gY2VsbCAxICYgMilcbiAgICAgIGlmICh0aGlzLmNlbGxJbmRleCA+IDIpIHtcbiAgICAgICAgdGhpcy50dXJuVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnR1cm5UaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVBcHByb3ZlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwcm9waGFzZScpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlVGltZXIgPj0gMC44OCkge1xuICAgICAgICB0aGlzLmVudGVyTWV0YXBoYXNlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbWV0YXBoYXNlJykge1xuICAgICAgY29uc3QgbWF4UiA9IHRoaXMuY2VsbFJhZGl1cyAqIDAuNjg7XG4gICAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jaHJvbWF0aWRzKSB7XG4gICAgICAgIGlmICghYy5hbGlnbmVkICYmICFjLmRyYWdnaW5nKSB7XG4gICAgICAgICAgYy5seCArPSBjLnZ4ICogZHQ7XG4gICAgICAgICAgYy5seSArPSBjLnZ5ICogZHQ7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoYy5seCwgYy5seSk7XG4gICAgICAgICAgaWYgKGQgPiBtYXhSKSB7XG4gICAgICAgICAgICBjLnZ4ICo9IC0xO1xuICAgICAgICAgICAgYy52eSAqPSAtMTtcbiAgICAgICAgICAgIGMubHggPSAoYy5seCAvIGQpICogbWF4UjtcbiAgICAgICAgICAgIGMubHkgPSAoYy5seSAvIGQpICogbWF4UjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgYy5zcHJpdGUuc2V0UG9zaXRpb24oYy5seCwgYy5seSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEZpYnJvYmxhc3QgaGVscGVyIHBlcmlvZGljYWxseSBhdXRvLWFsaWducyBhbiB1bmFsaWduZWQgY2hyb21hdGlkIVxuICAgICAgaWYgKHRoaXMudXBncmFkZUxldmVscy5maWJyb2JsYXN0ID4gMCkge1xuICAgICAgICB0aGlzLmZpYnJvYmxhc3RUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuZmlicm9ibGFzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgICBjb25zdCB1bmFsaWduZWQgPSB0aGlzLmNocm9tYXRpZHMuZmluZCgoYykgPT4gIWMuYWxpZ25lZCAmJiAhYy5kcmFnZ2luZyk7XG4gICAgICAgICAgaWYgKHVuYWxpZ25lZCkge1xuICAgICAgICAgICAgdGhpcy5zbmFwQ2hyb21hdGlkVG9FcXVhdG9yKHVuYWxpZ25lZCk7XG4gICAgICAgICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5zdGFnZVggKyB1bmFsaWduZWQubHgsIHRoaXMuc3RhZ2VZICsgdW5hbGlnbmVkLmx5LCBDT0xPUlMuZ29sZCwgMTApO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmZpYnJvYmxhc3RUaW1lciA9IE1hdGgubWF4KDAuOSwgMy4wIC0gdGhpcy51cGdyYWRlTGV2ZWxzLmZpYnJvYmxhc3QgKiAwLjY1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUdXJuIHRpbWVyIGNvdW50ZG93biBkdXJpbmcgbWV0YXBoYXNlIChza2lwIGNlbGwgMSBzbyB0dXRvcmlhbCBpc24ndCBydXNoZWQpXG4gICAgICBpZiAodGhpcy5jZWxsSW5kZXggPiAxKSB7XG4gICAgICAgIHRoaXMudHVyblRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy50dXJuVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3Bhd25Ub2FzdCh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkgLSB0aGlzLmNlbGxSYWRpdXMgKiAwLjcyLCAnUFJFTUFUVVJFIEFOQVBIQVNFIScsICcjZmZiMDIwJyk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVUcmlnZ2VyQW5hcGhhc2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2FuYXBoYXNlJykge1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnBoYXNlVGltZXIgLyAwLjg1KTtcbiAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHByb2dyZXNzLCAzKTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNocm9tYXRpZHMpIHtcbiAgICAgICAgaWYgKGMubGVmdEhhbGYgJiYgYy5sZWZ0VGFyZ2V0WCAhPT0gdW5kZWZpbmVkICYmIGMubGVmdFRhcmdldFkgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgIGMubGVmdEhhbGYuc2V0UG9zaXRpb24oXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIoYy5seCAtIDYsIGMubGVmdFRhcmdldFgsIGVhc2UpLFxuICAgICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKGMubHksIGMubGVmdFRhcmdldFksIGVhc2UpXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYy5yaWdodEhhbGYgJiYgYy5yaWdodFRhcmdldFggIT09IHVuZGVmaW5lZCAmJiBjLnJpZ2h0VGFyZ2V0WSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgYy5yaWdodEhhbGYuc2V0UG9zaXRpb24oXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIoYy5seCArIDYsIGMucmlnaHRUYXJnZXRYLCBlYXNlKSxcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihjLmx5LCBjLnJpZ2h0VGFyZ2V0WSwgZWFzZSlcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5waGFzZVRpbWVyID49IDAuOSkge1xuICAgICAgICB0aGlzLmVudGVyVGVsb3BoYXNlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAndGVsb3BoYXNlJykge1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA+PSAwLjY4KSB7XG4gICAgICAgIHRoaXMuZW50ZXJDeXRva2luZXNpcygpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2N5dG9raW5lc2lzJykge1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA+PSAwLjk1KSB7XG4gICAgICAgIHRoaXMuc3Bhd25OZXh0Q2VsbCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2Fwb3B0b3NpcycpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlVGltZXIgPj0gMC41KSB7XG4gICAgICAgIHRoaXMuc3Bhd25OZXh0Q2VsbCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk1O1xuICAgICAgcC52eSAqPSAwLjk1O1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiBhbHBoYSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ09MT1JTIH0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IFJ1blN0YXRzIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgbGFiQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyB1cGRhdGVHbG9iYWxTY3JlZW4gfSBmcm9tICcuLi9zdGF0ZUJyaWRnZSc7XG5cbmV4cG9ydCBjbGFzcyBSZXN1bHRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc3RhdHMhOiBSdW5TdGF0cztcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwYW5lbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcGFuZWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmVwbGF5QnRuR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJlcGxheUJ0bkhpdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHN0YXJ0aW5nID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1Jlc3VsdFNjZW5lJyk7XG4gIH1cblxuICBpbml0KGRhdGE/OiBQYXJ0aWFsPFJ1blN0YXRzPik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRzID0ge1xuICAgICAgd29uOiBCb29sZWFuKGRhdGE/LndvbiksXG4gICAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKGRhdGE/LnNjb3JlKSA/IE51bWJlcihkYXRhPy5zY29yZSkgOiAwLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoZGF0YT8uaGlnaFNjb3JlKSA/IE51bWJlcihkYXRhPy5oaWdoU2NvcmUpIDogMCxcbiAgICAgIHdvdW5kSGVhbGluZzogTnVtYmVyLmlzRmluaXRlKGRhdGE/LndvdW5kSGVhbGluZykgPyBOdW1iZXIoZGF0YT8ud291bmRIZWFsaW5nKSA6IDAsXG4gICAgICB0dW1vclJpc2s6IE51bWJlci5pc0Zpbml0ZShkYXRhPy50dW1vclJpc2spID8gTnVtYmVyKGRhdGE/LnR1bW9yUmlzaykgOiAwLFxuICAgICAgaGVhbHRoeURpdmlzaW9uczogTnVtYmVyLmlzRmluaXRlKGRhdGE/LmhlYWx0aHlEaXZpc2lvbnMpID8gTnVtYmVyKGRhdGE/LmhlYWx0aHlEaXZpc2lvbnMpIDogMCxcbiAgICAgIGRhbWFnZWRIYWx0ZWQ6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5kYW1hZ2VkSGFsdGVkKSA/IE51bWJlcihkYXRhPy5kYW1hZ2VkSGFsdGVkKSA6IDAsXG4gICAgICBkYW1hZ2VkQXBwcm92ZWQ6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5kYW1hZ2VkQXBwcm92ZWQpID8gTnVtYmVyKGRhdGE/LmRhbWFnZWRBcHByb3ZlZCkgOiAwLFxuICAgICAgcGVyZmVjdE1ldGFwaGFzZXM6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5wZXJmZWN0TWV0YXBoYXNlcykgPyBOdW1iZXIoZGF0YT8ucGVyZmVjdE1ldGFwaGFzZXMpIDogMCxcbiAgICAgIGJyb2tlbkRpdmlzaW9uczogTnVtYmVyLmlzRmluaXRlKGRhdGE/LmJyb2tlbkRpdmlzaW9ucykgPyBOdW1iZXIoZGF0YT8uYnJva2VuRGl2aXNpb25zKSA6IDAsXG4gICAgICBtYXhNdWx0aXBsaWVyOiBOdW1iZXIuaXNGaW5pdGUoZGF0YT8ubWF4TXVsdGlwbGllcikgPyBOdW1iZXIoZGF0YT8ubWF4TXVsdGlwbGllcikgOiAxLFxuICAgICAgd2F2ZVJlYWNoZWQ6IE51bWJlci5pc0Zpbml0ZShkYXRhPy53YXZlUmVhY2hlZCkgPyBOdW1iZXIoZGF0YT8ud2F2ZVJlYWNoZWQpIDogMSxcbiAgICAgIGVsYXBzZWRTZWM6IE51bWJlci5pc0Zpbml0ZShkYXRhPy5lbGFwc2VkU2VjKSA/IE51bWJlcihkYXRhPy5lbGFwc2VkU2VjKSA6IDAsXG4gICAgfTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB1cGRhdGVHbG9iYWxTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKENPTE9SUy5iZ0RlZXApO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtaWNyb3Njb3BlX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIGNvbnN0IGFjY2VudCA9IHRoaXMuc3RhdHMud29uID8gQ09MT1JTLmVtZXJhbGQgOiBDT0xPUlMuY3JpbXNvbjtcbiAgICBjb25zdCBhY2NlbnRIZXggPSB0aGlzLnN0YXRzLndvbiA/ICcjMzRmZjhhJyA6ICcjZmYzYjVjJztcblxuICAgIHRoaXMucGFuZWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMucGFuZWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGFuZWxDb250YWluZXIuYWRkKHRoaXMucGFuZWxHZngpO1xuXG4gICAgLy8gQ29tcHV0ZSBncmFkZVxuICAgIGxldCBncmFkZSA9ICdDJztcbiAgICBpZiAodGhpcy5zdGF0cy53b24pIHtcbiAgICAgIGlmICh0aGlzLnN0YXRzLnR1bW9yUmlzayA8PSAxNSAmJiB0aGlzLnN0YXRzLmJyb2tlbkRpdmlzaW9ucyA9PT0gMCkgZ3JhZGUgPSAnUyc7XG4gICAgICBlbHNlIGlmICh0aGlzLnN0YXRzLnR1bW9yUmlzayA8PSA0MCkgZ3JhZGUgPSAnQSc7XG4gICAgICBlbHNlIGdyYWRlID0gJ0InO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0cy53b3VuZEhlYWxpbmcgPj0gNjApIHtcbiAgICAgIGdyYWRlID0gJ0MnO1xuICAgIH0gZWxzZSB7XG4gICAgICBncmFkZSA9ICdEJztcbiAgICB9XG5cbiAgICBjb25zdCBoZWFkbGluZSA9IHRoaXMuc3RhdHMud29uID8gJ1dPVU5EIDEwMCUgSEVBTEVEJyA6ICdUVU1PUiBSSVNLIENSSVRJQ0FMJztcbiAgICBjb25zdCBzdWJsaW5lID0gdGhpcy5zdGF0cy53b25cbiAgICAgID8gJ0NsZWFuIG1pdG90aWMgcmVwYWlyIHJlc3RvcmVkIGhlYWx0aHkgZXBpZGVybWFsIHRpc3N1ZSEnXG4gICAgICA6ICdVbmNoZWNrZWQgRE5BIGVycm9ycyB0cmlnZ2VyZWQgdW5jb250cm9sbGVkIHR1bW9yIGdyb3d0aC4nO1xuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNDgsIGhlYWRsaW5lLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0MHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnNzAwJyxcbiAgICAgICAgY29sb3I6IGFjY2VudEhleCxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTIxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDQsIHN1YmxpbmUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNiZmQ4ZWEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKHRoaXMuc3RhdHMuZWxhcHNlZFNlYyAvIDYwKTtcbiAgICBjb25zdCBzZWNzID0gTWF0aC5mbG9vcih0aGlzLnN0YXRzLmVsYXBzZWRTZWMgJSA2MCk7XG4gICAgY29uc3QgdGltZVN0ciA9IGAke21pbnN9OiR7c2Vjcy50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9YDtcblxuICAgIGNvbnN0IGxlZnRDb2wgPSBbXG4gICAgICBgRklOQUwgU0NPUkU6ICAke3RoaXMuc3RhdHMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gLFxuICAgICAgYEhJR0ggU0NPUkU6ICAgJHt0aGlzLnN0YXRzLmhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfWAsXG4gICAgICBgV09VTkQgSEVBTEVEOiAke01hdGgucm91bmQodGhpcy5zdGF0cy53b3VuZEhlYWxpbmcpfSVgLFxuICAgICAgYFRVTU9SIFJJU0s6ICAgJHtNYXRoLnJvdW5kKHRoaXMuc3RhdHMudHVtb3JSaXNrKX0lYCxcbiAgICBdLmpvaW4oJ1xcbicpO1xuXG4gICAgY29uc3QgcmlnaHRDb2wgPSBbXG4gICAgICBgQ0xFQU4gRElWSVNJT05TOiAgJHt0aGlzLnN0YXRzLmhlYWx0aHlEaXZpc2lvbnN9YCxcbiAgICAgIGBNVVRBVElPTlMgSEFMVEVEOiAke3RoaXMuc3RhdHMuZGFtYWdlZEhhbHRlZH1gLFxuICAgICAgYFBFUkZFQ1QgTUVUQVBIQVNFOiR7dGhpcy5zdGF0cy5wZXJmZWN0TWV0YXBoYXNlc31gLFxuICAgICAgYFJFUEFJUiBUSU1FOiAgICAgICR7dGltZVN0cn1gLFxuICAgIF0uam9pbignXFxuJyk7XG5cbiAgICBjb25zdCBsZWZ0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtMjYwLCAtNTQsIGxlZnRDb2wsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICBjb2xvcjogJyNlZWY4ZmYnLFxuICAgICAgICBsaW5lU3BhY2luZzogMTIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIGNvbnN0IHJpZ2h0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxMCwgLTU0LCByaWdodENvbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJzcwMCcsXG4gICAgICAgIGNvbG9yOiAnIzIyZThmZicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiAxMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgY29uc3QgZ3JhZGVCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgyNTUsIC0yNCwgZ3JhZGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzY0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICBzdHJva2U6ICcjMDQxMjFmJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGdyYWRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMjU1LCAyOCwgJ0xBQiBHUkFERScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICc3MDAnLFxuICAgICAgICBjb2xvcjogJyM4ZmIyYzknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucmVwbGF5QnRuR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCByZXBsYXlUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEyNCwgJ1BMQVkgQUdBSU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnNzAwJyxcbiAgICAgICAgY29sb3I6ICcjMDQxMjFmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnJlcGxheUJ0bkhpdCA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAxMjQsIDI0MCwgNTQpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmRyYXdSZXBsYXlCdG4oZmFsc2UsIGFjY2VudCk7XG4gICAgdGhpcy5yZXBsYXlCdG5IaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gdGhpcy5kcmF3UmVwbGF5QnRuKHRydWUsIGFjY2VudCkpO1xuICAgIHRoaXMucmVwbGF5QnRuSGl0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4gdGhpcy5kcmF3UmVwbGF5QnRuKGZhbHNlLCBhY2NlbnQpKTtcbiAgICB0aGlzLnJlcGxheUJ0bkhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnJlc3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy5wYW5lbENvbnRhaW5lci5hZGQoW1xuICAgICAgdGl0bGVUZXh0LFxuICAgICAgc3ViVGV4dCxcbiAgICAgIGxlZnRUZXh0LFxuICAgICAgcmlnaHRUZXh0LFxuICAgICAgZ3JhZGVCYWRnZSxcbiAgICAgIGdyYWRlTGFiZWwsXG4gICAgICB0aGlzLnJlcGxheUJ0bkdmeCxcbiAgICAgIHJlcGxheVRleHQsXG4gICAgICB0aGlzLnJlcGxheUJ0bkhpdCxcbiAgICBdKTtcblxuICAgIGNvbnN0IG9uS2V5RG93biA9IChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICB0aGlzLnJlc3RhcnRHYW1lKCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5RG93bik7XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgYWNjZW50KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCwgYWNjZW50KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25LZXlEb3duKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JlcGxheUJ0bihob3ZlcjogYm9vbGVhbiwgYWNjZW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJlcGxheUJ0bkdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGJ3ID0gMjQwO1xuICAgIGNvbnN0IGJoID0gNTQ7XG4gICAgdGhpcy5yZXBsYXlCdG5HZnguZmlsbFN0eWxlKGhvdmVyID8gMHhmZmZmZmYgOiBhY2NlbnQsIDEpO1xuICAgIHRoaXMucmVwbGF5QnRuR2Z4LmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAxMjQgLSBiaCAvIDIsIGJ3LCBiaCwgMTIpO1xuICAgIHRoaXMucmVwbGF5QnRuR2Z4LmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC44NSk7XG4gICAgdGhpcy5yZXBsYXlCdG5HZnguc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgMTI0IC0gYmggLyAyLCBidywgYmgsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyLCBhY2NlbnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5taW4oMSwgdyAvIDc0MCwgaCAvIDQyMCk7XG4gICAgdGhpcy5wYW5lbENvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgIHRoaXMucGFuZWxDb250YWluZXIuc2V0U2NhbGUoTWF0aC5tYXgoMC42NCwgc2NhbGUpKTtcblxuICAgIHRoaXMucGFuZWxHZnguY2xlYXIoKTtcbiAgICB0aGlzLnBhbmVsR2Z4LmZpbGxTdHlsZSgweDA2MTAxZiwgMC44OCk7XG4gICAgdGhpcy5wYW5lbEdmeC5maWxsUm91bmRlZFJlY3QoLTMzMCwgLTE4NiwgNjYwLCAzNjYsIDE4KTtcbiAgICB0aGlzLnBhbmVsR2Z4LmxpbmVTdHlsZSgyLjUsIGFjY2VudCwgMC44NSk7XG4gICAgdGhpcy5wYW5lbEdmeC5zdHJva2VSb3VuZGVkUmVjdCgtMzMwLCAtMTg2LCA2NjAsIDM2NiwgMTgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGxhYkF1ZGlvLnBsYXlBcHByb3ZlKCk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFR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QUVsRCxXQUFLLFNBQVMsTUFBTTtBQUNwQixXQUFLLFNBQVMsVUFBVSxRQUFVLElBQUk7QUFDdEMsV0FBSyxTQUFTLGdCQUFnQixNQUFNLE1BQU0sS0FBSyxLQUFLLEVBQUU7QUFDdEQsV0FBSyxTQUFTLFVBQVUsS0FBSyxRQUFRLElBQUk7QUFDekMsV0FBSyxTQUFTLGtCQUFrQixNQUFNLE1BQU0sS0FBSyxLQUFLLEVBQUU7QUFBQSxJQUMxRDtBQUFBLElBRVEsY0FBb0I7QUFDMUIsVUFBSSxLQUFLLFNBQVU7QUFDbkIsV0FBSyxXQUFXO0FBQ2hCLGVBQVMsWUFBWTtBQUNyQixXQUFLLE1BQU0sTUFBTSxXQUFXO0FBQUEsSUFDOUI7QUFBQSxFQUNGOzs7QVY1TkEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ3pCLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsSUFDakI7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxNQUNkLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxZQUFZLFdBQVcsV0FBVztBQUFBLEVBQ3ZEO0FBRUEsTUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsT0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFVBQU0sU0FBUyxLQUFLO0FBQ3BCLFFBQUksUUFBUTtBQUNWLGFBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsVUFBRSxlQUFlO0FBQUEsTUFDbkIsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGLENBQUM7QUFHRCxTQUFPLE9BQU87QUFBQSxJQUNaLE9BQU87QUFBQSxJQUNQLElBQUksU0FBdUI7QUFDekIsWUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxZQUFNLE9BQVEsVUFBVSxNQUFRO0FBQ2hDLFVBQUksTUFBTSxZQUFZLElBQUk7QUFDMUIsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZUFBTztBQUNQLGFBQUssS0FBSyxLQUFLLElBQUk7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFFBQWM7QUFDWixXQUFLLEtBQUssTUFBTTtBQUFBLElBQ2xCO0FBQUEsSUFDQSxTQUFlO0FBQ2IsV0FBSyxLQUFLLEtBQUs7QUFBQSxJQUNqQjtBQUFBLEVBQ0Y7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
