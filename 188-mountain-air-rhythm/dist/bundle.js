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

  // ../tmp/pf-build-phaser-shim-COg4pC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-COg4pC/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scene.ts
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
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    noiseBuffer = null;
    lastBreathSfxTime = 0;
    lastAlarmTime = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "mountain_air_rhythm_muted",
        defaultSfxMinGapMs: 50
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/himalayan_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      this.ensureNoiseBuffer();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    ensureNoiseBuffer() {
      const ctx = this.audio.context;
      if (!ctx) return null;
      if (this.noiseBuffer) return this.noiseBuffer;
      const len = Math.floor(ctx.sampleRate * 1.2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
      return buf;
    }
    playBreath(inhale) {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastBreathSfxTime < 0.22) return;
      this.lastBreathSfxTime = now;
      const buf = this.ensureNoiseBuffer();
      if (!buf) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.8;
      if (inhale) {
        filter.frequency.setValueAtTime(340, now);
        filter.frequency.exponentialRampToValueAtTime(920, now + 0.36);
      } else {
        filter.frequency.setValueAtTime(780, now);
        filter.frequency.exponentialRampToValueAtTime(260, now + 0.42);
      }
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(inhale ? 0.16 : 0.13, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + (inhale ? 0.42 : 0.48));
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(now);
      src.stop(now + 0.5);
    }
    playBubblePop() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    playValveHiss() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const buf = this.ensureNoiseBuffer();
      if (buf) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(1800, now);
        hp.frequency.exponentialRampToValueAtTime(4200, now + 0.3);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(dest);
        src.start(now);
        src.stop(now + 0.4);
      }
      const click = ctx.createOscillator();
      click.type = "triangle";
      click.frequency.setValueAtTime(520, now);
      click.frequency.exponentialRampToValueAtTime(180, now + 0.06);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.18, now);
      cg.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      click.connect(cg);
      cg.connect(dest);
      click.start(now);
      click.stop(now + 0.08);
    }
    playFlowTick(flowNorm) {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320 + flowNorm * 320, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.065);
    }
    playWeatherAlert() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const freqs = [587.33, 440];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1400;
        const t = now + idx * 0.14;
        osc.frequency.setValueAtTime(f, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.13, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.16);
        osc.connect(filter);
        filter.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    }
    playCampChime() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        const t = now + idx * 0.085;
        osc.frequency.setValueAtTime(f, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.15, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
    playSummitFanfare() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        const t = now + idx * 0.09;
        osc.frequency.setValueAtTime(f, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.17, t + 0.04);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.9);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.95);
      });
    }
    playDangerPulse() {
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      if (now - this.lastAlarmTime < 1.1) return;
      this.lastAlarmTime = now;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.18);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  };

  // src/sim.ts
  var CAMPS = [
    { name: "Base Camp", shortName: "BASE", altitude: 5364, ambientO2Factor: 1 },
    { name: "Camp 1", shortName: "C1", altitude: 6065, ambientO2Factor: 0.91 },
    { name: "Camp 2", shortName: "C2", altitude: 6400, ambientO2Factor: 0.84 },
    { name: "Camp 3", shortName: "C3", altitude: 7200, ambientO2Factor: 0.75 },
    { name: "Summit", shortName: "SUMMIT", altitude: 8848, ambientO2Factor: 0.64 }
  ];
  var START_ALTITUDE = CAMPS[0].altitude;
  var SUMMIT_ALTITUDE = CAMPS[CAMPS.length - 1].altitude;
  var WEATHER_LABELS = {
    clear: "CLEAR SKIES",
    thin_air: "THIN AIR PRESSURE DROP",
    blizzard: "BLINDING BLIZZARD",
    wind_gust: "GALE WIND GUST",
    rockslide: "RUMBLING ROCKSLIDE"
  };
  var RespiratorySim = class {
    state;
    nextId = 1;
    bubbleSpawnTimer = 4.5;
    callbacks;
    constructor(callbacks = {}, highScore = 0) {
      this.callbacks = callbacks;
      this.state = this.createInitialState(highScore);
      this.seedEntities();
    }
    setCallbacks(callbacks) {
      this.callbacks = callbacks;
    }
    createInitialState(highScore = 0) {
      return {
        screen: "title",
        time: 0,
        altitude: START_ALTITUDE,
        campIndex: 0,
        score: 0,
        highScore,
        diaphragmContracted: false,
        capillaryFlow: 0.85,
        optimalFlow: 0.85,
        valveActiveTimer: 0,
        valveCooldown: 0,
        lungVolume: 0.52,
        lungPressure: 0,
        airflow: 0,
        alveolarO2: 96,
        alveolarCO2: 36,
        spO2: 95,
        co2Toxicity: 14,
        membraneEfficiency: 1,
        rhythmStreak: 0,
        lastBreathPhase: "exhale",
        breathPhasePeak: 0.52,
        breathPhaseTrough: 0.52,
        breathCycles: 0,
        climbRate: 0,
        bubblesPopped: 0,
        peakSpO2Avg: 95,
        spO2SampleSum: 95,
        spO2SampleCount: 1,
        lossReason: "",
        weather: "clear",
        weatherLabel: WEATHER_LABELS.clear,
        weatherTimer: 0,
        weatherCooldown: 11,
        weatherIntensity: 0,
        pressureDisturbance: 0,
        molecules: [],
        rbcs: [],
        bubbles: []
      };
    }
    reset(startImmediately) {
      const prevHigh = Math.max(this.state.highScore, Math.round(this.state.score));
      this.state = this.createInitialState(prevHigh);
      this.state.screen = startImmediately ? "playing" : "title";
      this.bubbleSpawnTimer = 4.2;
      this.seedEntities();
    }
    seedEntities() {
      this.state.molecules = [];
      this.state.rbcs = [];
      this.state.bubbles = [];
      const rbcCount = 11;
      for (let i = 0; i < rbcCount; i++) {
        const t = i / rbcCount;
        this.state.rbcs.push({
          id: this.nextId++,
          t,
          o2Load: t > 0.5 ? 0.85 : 0.25,
          co2Load: t > 0.5 ? 0.2 : 0.8,
          laneOffset: (i % 2 === 0 ? 1 : -1) * 0.22,
          rot: Math.random() * Math.PI * 2
        });
      }
      for (let i = 0; i < 34; i++) {
        this.state.molecules.push(this.spawnMolecule("o2", i < 24 ? "alveolus" : "capillary"));
      }
      for (let i = 0; i < 24; i++) {
        this.state.molecules.push(this.spawnMolecule("co2", i < 12 ? "alveolus" : "capillary"));
      }
    }
    spawnMolecule(kind, zone) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 0.65;
      return {
        id: this.nextId++,
        kind,
        zone,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist * 0.72,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        capT: Math.random(),
        diffT: 0,
        radius: kind === "o2" ? 4.4 : 5.2,
        alpha: 0.92,
        life: 1
      };
    }
    setDiaphragm(contracted) {
      if (this.state.screen !== "playing") return;
      if (this.state.diaphragmContracted !== contracted) {
        this.state.diaphragmContracted = contracted;
        this.callbacks.onBreathChange?.(contracted);
      }
    }
    adjustFlow(delta) {
      if (this.state.screen !== "playing") return;
      this.state.capillaryFlow = clamp(this.state.capillaryFlow + delta, 0.3, 1.5);
    }
    setFlow(value) {
      if (this.state.screen !== "playing") return;
      this.state.capillaryFlow = clamp(value, 0.3, 1.5);
    }
    triggerPressureValve() {
      const s = this.state;
      if (s.screen !== "playing") return false;
      if (s.valveCooldown > 0 || s.valveActiveTimer > 0) return false;
      s.valveActiveTimer = 4.5;
      s.valveCooldown = 8.5;
      s.pressureDisturbance *= 0.15;
      s.alveolarCO2 = Math.max(26, s.alveolarCO2 - 9);
      s.co2Toxicity = Math.max(4, s.co2Toxicity - 6);
      s.score += 75;
      const target = s.bubbles.find((b) => !b.popped);
      if (target) {
        target.popped = true;
        s.bubblesPopped += 1;
        this.callbacks.onBubblePop?.(target.nx, target.ny, 60);
        s.score += 60;
      }
      this.callbacks.onValveActivate?.();
      return true;
    }
    popBubbleById(id) {
      const s = this.state;
      if (s.screen !== "playing") return false;
      const idx = s.bubbles.findIndex((b2) => b2.id === id && !b2.popped);
      if (idx === -1) return false;
      const b = s.bubbles[idx];
      b.popped = true;
      s.bubblesPopped += 1;
      const pts = 90 + s.rhythmStreak * 15;
      s.score += pts;
      s.alveolarCO2 = Math.max(24, s.alveolarCO2 - 6.5);
      s.co2Toxicity = Math.max(4, s.co2Toxicity - 4.5);
      s.spO2 = Math.min(100, s.spO2 + 1.4);
      this.callbacks.onBubblePop?.(b.nx, b.ny, pts);
      return true;
    }
    popNearestBubble() {
      const b = this.state.bubbles.find((item) => !item.popped);
      if (!b) return false;
      return this.popBubbleById(b.id);
    }
    getAltitudeProgress() {
      return clamp(
        (this.state.altitude - START_ALTITUDE) / (SUMMIT_ALTITUDE - START_ALTITUDE),
        0,
        1
      );
    }
    getAmbientO2() {
      const prog = this.getAltitudeProgress();
      let base = 108 - prog * 36;
      if (this.state.weather === "thin_air") {
        const penalty = this.state.valveActiveTimer > 0 ? 4 : 17;
        base -= penalty * this.state.weatherIntensity;
      }
      return Math.max(48, base);
    }
    step(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.08);
      const s = this.state;
      s.time += clampedDt;
      if (s.screen === "title") {
        const wave = 0.5 + 0.32 * Math.sin(s.time * 1.45);
        const prevVol2 = s.lungVolume;
        s.lungVolume = wave;
        s.airflow = (wave - prevVol2) / Math.max(clampedDt, 1e-3);
        s.lungPressure = -s.airflow * 7.5;
        this.updateEntities(clampedDt, 0.5, 0.35);
        return;
      }
      if (s.screen !== "playing") {
        this.updateEntities(clampedDt, 0.25, 0.15);
        return;
      }
      if (s.valveActiveTimer > 0) {
        s.valveActiveTimer = Math.max(0, s.valveActiveTimer - clampedDt);
      }
      if (s.valveCooldown > 0) {
        s.valveCooldown = Math.max(0, s.valveCooldown - clampedDt);
      }
      this.updateWeather(clampedDt);
      const targetVol = s.diaphragmContracted ? 0.98 : 0.22;
      const breathSpeed = s.diaphragmContracted ? 0.58 : 0.52;
      const prevVol = s.lungVolume;
      const volDelta = (targetVol - s.lungVolume) * Math.min(1, clampedDt * (2.6 * breathSpeed));
      const distScale = s.valveActiveTimer > 0 ? 0.15 : 1;
      const weatherVolJostle = s.pressureDisturbance * 8e-3 * distScale * clampedDt;
      s.lungVolume = clamp(s.lungVolume + volDelta + weatherVolJostle, 0.18, 1);
      s.airflow = (s.lungVolume - prevVol) / Math.max(clampedDt, 1e-3);
      const rawPressure = -s.airflow * 10.5 + s.pressureDisturbance * distScale;
      s.lungPressure = lerp(s.lungPressure, clamp(rawPressure, -9.5, 9.5), clampedDt * 8);
      if (s.diaphragmContracted) {
        if (s.lastBreathPhase === "exhale") {
          if (s.breathPhaseTrough < 0.42) {
            s.breathCycles += 1;
            s.rhythmStreak = Math.min(6, s.rhythmStreak + 1);
            s.score += 35 + s.rhythmStreak * 10;
            this.callbacks.onRhythmBonus?.(s.rhythmStreak);
          } else {
            s.rhythmStreak = Math.max(0, s.rhythmStreak - 1);
          }
          s.lastBreathPhase = "inhale";
          s.breathPhasePeak = s.lungVolume;
        }
        s.breathPhasePeak = Math.max(s.breathPhasePeak, s.lungVolume);
      } else {
        if (s.lastBreathPhase === "inhale") {
          if (s.breathPhasePeak > 0.74) {
            s.rhythmStreak = Math.min(6, s.rhythmStreak + 1);
            s.score += 35 + s.rhythmStreak * 10;
          } else {
            s.rhythmStreak = Math.max(0, s.rhythmStreak - 1);
          }
          s.lastBreathPhase = "exhale";
          s.breathPhaseTrough = s.lungVolume;
        }
        s.breathPhaseTrough = Math.min(s.breathPhaseTrough, s.lungVolume);
      }
      const ambientO2 = this.getAmbientO2();
      const inhaleRate = Math.max(0, s.airflow);
      const exhaleRate = Math.max(0, -s.airflow);
      if (inhaleRate > 0.01) {
        const pull = inhaleRate * 46 * clampedDt;
        s.alveolarO2 = clamp(s.alveolarO2 + (ambientO2 - s.alveolarO2) * Math.min(0.9, pull * 0.055), 35, 118);
        s.alveolarCO2 = clamp(s.alveolarCO2 - pull * 0.16, 22, 85);
      }
      if (exhaleRate > 0.01) {
        const vent = exhaleRate * 44 * clampedDt;
        s.alveolarCO2 = clamp(s.alveolarCO2 - vent * 0.62, 22, 85);
      }
      s.bubbles = s.bubbles.filter((b) => !b.popped);
      for (const b of s.bubbles) {
        b.age += clampedDt;
        b.pulsePhase += clampedDt * 3.4;
        b.radius = lerp(b.radius, b.maxRadius, clampedDt * 3.5);
      }
      this.bubbleSpawnTimer -= clampedDt * (s.weather === "blizzard" ? 1.55 : 1);
      if (this.bubbleSpawnTimer <= 0 && s.bubbles.length < 4) {
        const prog2 = this.getAltitudeProgress();
        this.spawnTrappedBubble();
        this.bubbleSpawnTimer = Math.max(3.2, 6.2 - prog2 * 2.2) + Math.random() * 1.8;
      }
      s.membraneEfficiency = clamp(1 - s.bubbles.length * 0.14, 0.4, 1);
      const prog = this.getAltitudeProgress();
      const rockslideExertion = s.weather === "rockslide" ? 0.22 * s.weatherIntensity : 0;
      s.optimalFlow = clamp(0.84 + prog * 0.22 + rockslideExertion, 0.75, 1.25);
      const transitEfficiency = s.capillaryFlow <= 1.05 ? 1 : clamp(1 - (s.capillaryFlow - 1.05) * 0.75, 0.45, 1);
      const flowDiff = Math.abs(s.capillaryFlow - s.optimalFlow);
      const flowBalance = clamp(1 - flowDiff * 0.85, 0.42, 1);
      const venousO2 = 40 + (s.spO2 - 40) * 0.42;
      const o2Gradient = Math.max(0, s.alveolarO2 - venousO2);
      const o2DiffusionRate = o2Gradient / 52 * s.membraneEfficiency * transitEfficiency * flowBalance;
      const bloodCO2Pressure = 42 + s.co2Toxicity * 0.48;
      const co2Gradient = Math.max(0, bloodCO2Pressure - s.alveolarCO2);
      const co2DiffusionRate = co2Gradient / 34 * s.membraneEfficiency * transitEfficiency * flowBalance;
      s.alveolarO2 = clamp(s.alveolarO2 - o2DiffusionRate * 8.2 * clampedDt, 34, 118);
      s.alveolarCO2 = clamp(s.alveolarCO2 + (4.2 + co2DiffusionRate * 5.8 + s.bubbles.length * 1.1) * clampedDt, 22, 85);
      const o2Demand = 5.4 + prog * 2.2 + (s.weather === "rockslide" ? 2.4 * s.weatherIntensity : 0);
      const co2Production = 4.6 + prog * 1.7 + (s.weather === "rockslide" ? 2.1 * s.weatherIntensity : 0);
      const netO2 = o2DiffusionRate * 11.4 - o2Demand;
      const netCO2 = co2Production - co2DiffusionRate * 8.6 + s.bubbles.length * 0.9;
      s.spO2 = clamp(s.spO2 + netO2 * clampedDt, 38, 100);
      s.co2Toxicity = clamp(s.co2Toxicity + netCO2 * clampedDt, 4, 100);
      if (s.spO2 < 64 || s.co2Toxicity > 76) {
        this.callbacks.onDangerPulse?.();
      }
      s.spO2SampleSum += s.spO2;
      s.spO2SampleCount += 1;
      s.peakSpO2Avg = s.spO2SampleSum / s.spO2SampleCount;
      const healthFactor = clamp((s.spO2 - 58) / 36, 0, 1.15) * clamp((88 - s.co2Toxicity) / 68, 0.1, 1.1);
      const streakBonus = 1 + Math.min(s.rhythmStreak, 5) * 0.06;
      const weatherSlow = s.weather === "blizzard" ? 0.82 : s.weather === "wind_gust" ? 0.88 : 1;
      s.climbRate = 42 * healthFactor * streakBonus * weatherSlow;
      s.altitude = Math.min(SUMMIT_ALTITUDE, s.altitude + s.climbRate * clampedDt);
      s.score += s.climbRate * 0.65 * clampedDt;
      for (let i = s.campIndex + 1; i < CAMPS.length; i++) {
        if (s.altitude >= CAMPS[i].altitude) {
          s.campIndex = i;
          s.score += 300 * i;
          this.callbacks.onCampReached?.(CAMPS[i]);
        }
      }
      if (s.altitude >= SUMMIT_ALTITUDE) {
        s.screen = "victory";
        s.score += 1e3 + Math.round(s.spO2 * 10);
        s.highScore = Math.max(s.highScore, Math.round(s.score));
        this.callbacks.onVictory?.();
      } else if (s.spO2 <= 40) {
        s.screen = "gameover";
        s.lossReason = "hypoxia";
        s.highScore = Math.max(s.highScore, Math.round(s.score));
        this.callbacks.onGameOver?.("hypoxia");
      } else if (s.co2Toxicity >= 100) {
        s.screen = "gameover";
        s.lossReason = "hypercapnia";
        s.highScore = Math.max(s.highScore, Math.round(s.score));
        this.callbacks.onGameOver?.("hypercapnia");
      }
      this.updateEntities(clampedDt, o2DiffusionRate, co2DiffusionRate);
    }
    updateWeather(dt) {
      const s = this.state;
      if (s.weather !== "clear") {
        s.weatherTimer -= dt;
        s.weatherIntensity = lerp(s.weatherIntensity, 1, dt * 2.2);
        if (s.weather === "wind_gust") {
          s.pressureDisturbance = Math.sin(s.time * 5.2) * 4.5 + Math.cos(s.time * 2.7) * 2.2;
        } else if (s.weather === "blizzard") {
          s.pressureDisturbance = Math.sin(s.time * 2.8) * 3.2;
        } else if (s.weather === "thin_air") {
          s.pressureDisturbance = -2.8;
        } else if (s.weather === "rockslide") {
          s.pressureDisturbance = Math.sin(s.time * 11.5) * 2.6;
        }
        if (s.weatherTimer <= 0) {
          s.weather = "clear";
          s.weatherLabel = WEATHER_LABELS.clear;
          s.weatherCooldown = Math.max(7.5, 13 - this.getAltitudeProgress() * 4.5);
          s.pressureDisturbance = 0;
        }
      } else {
        s.weatherIntensity = lerp(s.weatherIntensity, 0, dt * 2.5);
        s.pressureDisturbance = lerp(s.pressureDisturbance, 0, dt * 4);
        if (s.altitude > START_ALTITUDE + 220) {
          s.weatherCooldown -= dt;
          if (s.weatherCooldown <= 0) {
            const pool = ["thin_air", "blizzard", "wind_gust", "rockslide"];
            const pick = pool[Math.floor(Math.random() * pool.length)];
            s.weather = pick;
            s.weatherLabel = WEATHER_LABELS[pick];
            s.weatherTimer = 10 + Math.random() * 4;
            this.callbacks.onWeatherStart?.(pick, s.weatherLabel);
          }
        }
      }
    }
    spawnTrappedBubble() {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.14 + Math.random() * 0.34;
      this.state.bubbles.push({
        id: this.nextId++,
        nx: Math.cos(angle) * dist,
        ny: -0.05 + Math.sin(angle) * dist * 0.72,
        radius: 8,
        maxRadius: 24 + Math.random() * 7,
        age: 0,
        pulsePhase: Math.random() * Math.PI * 2,
        popped: false
      });
    }
    updateEntities(dt, o2Diff, co2Diff) {
      const s = this.state;
      const rbcSpeed = 0.14 * s.capillaryFlow;
      for (const rbc of s.rbcs) {
        rbc.t += rbcSpeed * dt;
        rbc.rot += (0.8 + s.capillaryFlow * 0.6) * dt;
        if (rbc.t >= 1) {
          rbc.t -= 1;
          rbc.o2Load = 0.22;
          rbc.co2Load = 0.85;
        }
        if (rbc.t > 0.22 && rbc.t < 0.78) {
          rbc.o2Load = clamp(rbc.o2Load + o2Diff * 1.15 * dt, 0.18, 1);
          rbc.co2Load = clamp(rbc.co2Load - co2Diff * 1.05 * dt, 0.1, 0.95);
        }
      }
      const gustX = s.weather === "wind_gust" || s.weather === "blizzard" ? Math.sin(s.time * 4.5) * 0.55 * s.weatherIntensity * (s.valveActiveTimer > 0 ? 0.2 : 1) : 0;
      for (const m of s.molecules) {
        if (m.zone === "airway") {
          m.vy += (s.airflow > 0 ? 1.8 : -1.8) * dt;
          m.x = clamp(m.x + (m.vx + gustX * 0.4) * dt, -0.22, 0.22);
          m.y += m.vy * dt;
          if (m.y > -0.45) {
            m.zone = "alveolus";
            m.vy = 0.35;
          } else if (m.y < -1.35) {
            if (m.kind === "o2") {
              m.y = -1.25;
              m.vy = 0.4;
            } else {
              m.zone = "capillary";
              m.capT = 0.05 + Math.random() * 0.2;
            }
          }
        } else if (m.zone === "alveolus") {
          m.vx += ((Math.random() - 0.5) * 2.2 + gustX) * dt;
          m.vy += ((Math.random() - 0.5) * 2.2 + (s.airflow > 0.05 ? 0.45 : s.airflow < -0.05 ? -0.75 : 0)) * dt;
          m.vx *= 0.96;
          m.vy *= 0.96;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          const r2 = (m.x / 0.72) ** 2 + (m.y / 0.62) ** 2;
          if (r2 > 1) {
            if (m.y < -0.42 && Math.abs(m.x) < 0.25 && s.airflow < -0.04) {
              m.zone = "airway";
              m.vy = -0.9;
            } else if (m.kind === "o2" && m.y > 0.36 && o2Diff > 0.25 && Math.random() < o2Diff * 0.45) {
              m.zone = "membrane";
              m.diffT = 0;
            } else {
              const scale = 1 / Math.sqrt(r2);
              m.x *= scale * 0.96;
              m.y *= scale * 0.96;
              m.vx *= -0.6;
              m.vy *= -0.6;
            }
          }
        } else if (m.zone === "membrane") {
          m.diffT += dt * (m.kind === "o2" ? 1.5 + o2Diff : 1.4 + co2Diff);
          if (m.diffT >= 1) {
            if (m.kind === "o2") {
              m.zone = "capillary";
              m.capT = 0.45 + Math.random() * 0.25;
            } else {
              m.zone = "alveolus";
              m.x = (Math.random() - 0.5) * 0.8;
              m.y = 0.38;
              m.vy = -0.45;
            }
          }
        } else if (m.zone === "capillary") {
          m.capT += rbcSpeed * dt;
          if (m.kind === "co2" && m.capT > 0.28 && m.capT < 0.68 && co2Diff > 0.2 && Math.random() < co2Diff * 0.08) {
            m.zone = "membrane";
            m.diffT = 0;
            m.x = (m.capT - 0.5) * 1.1;
          }
          if (m.capT >= 1) {
            if (m.kind === "o2") {
              m.zone = "airway";
              m.x = (Math.random() - 0.5) * 0.2;
              m.y = -1.2;
              m.vy = 0.45;
            } else {
              m.capT -= 1;
            }
          }
        }
      }
    }
  };
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }

  // src/scene.ts
  var FONT_DISPLAY = "ChakraPetch, sans-serif";
  var FONT_MONO = "SpaceMono, monospace";
  var ExpeditionScene = class extends import_phaser.default.Scene {
    sim;
    sfx;
    paused = false;
    // Layout
    L;
    isCoarsePointer = false;
    // Background & VFX layers
    bgImage;
    bgDim;
    chamberGfx;
    alveolusSprite;
    entityGfx;
    weatherGfx;
    vignetteGfx;
    // Top Expedition HUD
    topHudGfx;
    campBadgeSprite;
    altText;
    campNameText;
    mountaineerSprite;
    campLabelTexts = [];
    scoreText;
    muteBtnBg;
    muteBtnText;
    weatherPillBg;
    weatherPillText;
    // Left Telemetry Panel
    leftPanelGfx;
    spo2ValueText;
    spo2LabelText;
    co2ValueText;
    co2LabelText;
    pressValueText;
    pressLabelText;
    gradLabelText;
    gradValueText;
    rhythmBadgeText;
    // Center micro-labels
    airwayLabel;
    capillaryLabel;
    diaphragmLabel;
    footerHintText;
    // Right Control Deck
    rightPanelGfx;
    diaphBtnZone;
    diaphBtnText;
    diaphSubText;
    flowMinusZone;
    flowPlusZone;
    flowTitleText;
    flowValText;
    flowMinusText;
    flowPlusText;
    valveBtnZone;
    valveSprite;
    valveTitleText;
    valveStatusText;
    membraneText;
    legendO2Text;
    legendCO2Text;
    // Overlays (Title / Victory / GameOver)
    titleContainer;
    endContainer;
    endTitleText;
    endSubtitleText;
    endStatsText;
    endTipText;
    endBtnText;
    endBadgeSprite;
    // Input state
    keySpace;
    keyUp;
    keyW;
    keyLeft;
    keyRight;
    keyA;
    keyD;
    keyV;
    keyE;
    keyEnter;
    keyM;
    keyR;
    pointerHoldingDiaphragm = false;
    gamepadPrevValve = false;
    gamepadPrevPop = false;
    flowTickCooldown = 0;
    // Dynamic VFX state
    popups = [];
    particles = [];
    flakes = [];
    shakeTimer = 0;
    shakeMag = 0;
    valveSpinAngle = 0;
    // Resize listener ref for clean teardown
    resizeHandler;
    constructor() {
      super({ key: "ExpeditionScene" });
    }
    preload() {
      this.load.image("himalayan_bg", "assets/backgrounds/himalayan_bg.png");
      this.load.image("alveolus", "assets/sprites/alveolus_chamber.png");
      this.load.image("mountaineer", "assets/sprites/mountaineer.png");
      this.load.image("pressure_valve", "assets/sprites/pressure_valve.png");
      this.load.image("camp_badge", "assets/sprites/camp_badge.png");
    }
    create() {
      this.paused = false;
      this.pointerHoldingDiaphragm = false;
      this.popups = [];
      this.particles = [];
      this.flakes = [];
      this.shakeTimer = 0;
      this.isCoarsePointer = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      if (!this.sfx) {
        this.sfx = new SoundEngine();
        void this.sfx.preload();
      }
      this.sim = new RespiratorySim(
        {
          onBreathChange: (inhaling) => {
            this.sfx.playBreath(inhaling);
          },
          onBubblePop: (nx, ny, pts) => {
            this.sfx.playBubblePop();
            const pos = this.normAlveolusToScreen(nx, ny);
            this.spawnBurst(pos.x, pos.y, 16755268, 14);
            this.spawnPopup(pos.x, pos.y - 10, `+${pts} CO2 CLEAR`, "#ffbe66");
          },
          onValveActivate: () => {
            this.sfx.playValveHiss();
            this.spawnBurst(this.L.chamberCx, this.L.chamberCy, 3732223, 18);
            this.spawnPopup(this.L.chamberCx, this.L.chamberCy - this.L.sacRadius * 0.7, "PRESSURE STABILIZED", "#5cf2ff");
          },
          onCampReached: (camp) => {
            if (camp.altitude < SUMMIT_ALTITUDE) {
              this.sfx.playCampChime();
              this.spawnPopup(this.L.w * 0.5, this.L.topBarH + 54, `${camp.name.toUpperCase()} REACHED!`, "#ffd166");
            }
          },
          onWeatherStart: (kind, label) => {
            this.sfx.playWeatherAlert();
            if (kind === "rockslide") {
              this.shakeTimer = 1.1;
              this.shakeMag = 5;
            }
            this.spawnPopup(this.L.w * 0.5, this.L.topBarH + 56, label, "#ff9e3d");
          },
          onVictory: () => {
            this.sfx.playSummitFanfare();
            void saveState("mountain_air_rhythm_highscore", Math.round(this.sim.state.highScore));
            this.showEndOverlay(true);
          },
          onGameOver: () => {
            void saveState("mountain_air_rhythm_highscore", Math.round(this.sim.state.highScore));
            this.showEndOverlay(false);
          },
          onDangerPulse: () => {
            this.sfx.playDangerPulse();
          },
          onRhythmBonus: (streak) => {
            if (streak >= 2) {
              this.spawnPopup(
                this.L.chamberCx,
                this.L.diaphragmY - 18,
                `RHYTHM x${streak}`,
                "#4ef3ff"
              );
            }
          }
        },
        0
      );
      void loadState("mountain_air_rhythm_highscore", 0).then((best) => {
        if (typeof best === "number" && best > this.sim.state.highScore) {
          this.sim.state.highScore = best;
        }
      });
      for (let i = 0; i < 60; i++) {
        this.flakes.push({
          x: Math.random(),
          y: Math.random(),
          vx: -0.25 - Math.random() * 0.45,
          vy: 0.18 + Math.random() * 0.32,
          size: 1.5 + Math.random() * 2.5,
          alpha: 0.25 + Math.random() * 0.55
        });
      }
      this.buildLayers();
      this.buildTopHud();
      this.buildLeftTelemetry();
      this.buildCenterLabels();
      this.buildRightControls();
      this.buildTitleOverlay();
      this.buildEndOverlay();
      this.bindInputs();
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.syncOverlayVisibility();
    }
    buildLayers() {
      this.bgImage = this.add.image(0, 0, "himalayan_bg").setDepth(0);
      this.bgDim = this.add.rectangle(0, 0, 100, 100, 331292, 0.42).setOrigin(0, 0).setDepth(1);
      this.chamberGfx = this.add.graphics().setDepth(4);
      this.alveolusSprite = this.add.image(0, 0, "alveolus").setDepth(6).setAlpha(0.95);
      this.entityGfx = this.add.graphics().setDepth(8);
      this.weatherGfx = this.add.graphics().setDepth(12);
      this.vignetteGfx = this.add.graphics().setDepth(14);
    }
    buildTopHud() {
      this.topHudGfx = this.add.graphics().setDepth(20);
      this.campBadgeSprite = this.add.image(0, 0, "camp_badge").setDepth(22);
      this.altText = this.add.text(0, 0, "5,364m", {
        fontFamily: FONT_MONO,
        fontSize: "20px",
        color: "#e8f9ff",
        fontStyle: "bold"
      }).setDepth(22);
      this.campNameText = this.add.text(0, 0, "BASE CAMP", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#63e6ff",
        fontStyle: "bold"
      }).setDepth(22);
      this.campLabelTexts = CAMPS.map(
        (c) => this.add.text(0, 0, c.shortName, {
          fontFamily: FONT_DISPLAY,
          fontSize: "11px",
          color: "#9ec8dc",
          fontStyle: "bold"
        }).setOrigin(0.5, 0).setDepth(22)
      );
      this.mountaineerSprite = this.add.image(0, 0, "mountaineer").setDepth(24);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: FONT_MONO,
        fontSize: "15px",
        color: "#ffd670",
        fontStyle: "bold"
      }).setOrigin(1, 0.5).setDepth(22);
      this.muteBtnBg = this.add.rectangle(0, 0, 44, 36, 860728, 0.88).setStrokeStyle(1.5, 4114664, 0.75).setDepth(22).setInteractive({ useHandCursor: true });
      this.muteBtnText = this.add.text(0, 0, "SFX", {
        fontFamily: FONT_DISPLAY,
        fontSize: "13px",
        color: "#8cf2ff",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(23);
      this.muteBtnBg.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
        const muted = this.sfx.toggleMute();
        this.muteBtnText.setText(muted ? "MUTE" : "SFX");
        this.muteBtnText.setColor(muted ? "#ff8b7b" : "#8cf2ff");
      });
      this.weatherPillBg = this.add.graphics().setDepth(20);
      this.weatherPillText = this.add.text(0, 0, "CLEAR SKIES \u2022 AMBIENT O2 108 mmHg", {
        fontFamily: FONT_DISPLAY,
        fontSize: "13px",
        color: "#bceeff",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(22);
    }
    buildLeftTelemetry() {
      this.leftPanelGfx = this.add.graphics().setDepth(20);
      this.spo2LabelText = this.add.text(0, 0, "BLOOD O2 (SpO2)", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#88d8ee",
        fontStyle: "bold"
      }).setDepth(22);
      this.spo2ValueText = this.add.text(0, 0, "95%", {
        fontFamily: FONT_MONO,
        fontSize: "20px",
        color: "#4ef3ff",
        fontStyle: "bold"
      }).setOrigin(1, 0).setDepth(22);
      this.co2LabelText = this.add.text(0, 0, "CO2 BUILDUP", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#f2be85",
        fontStyle: "bold"
      }).setDepth(22);
      this.co2ValueText = this.add.text(0, 0, "14%", {
        fontFamily: FONT_MONO,
        fontSize: "20px",
        color: "#ffaa4f",
        fontStyle: "bold"
      }).setOrigin(1, 0).setDepth(22);
      this.pressLabelText = this.add.text(0, 0, "LUNG PRESSURE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#9ecae0",
        fontStyle: "bold"
      }).setDepth(22);
      this.pressValueText = this.add.text(0, 0, "0.0 mmHg", {
        fontFamily: FONT_MONO,
        fontSize: "14px",
        color: "#e5f8ff",
        fontStyle: "bold"
      }).setOrigin(1, 0).setDepth(22);
      this.gradLabelText = this.add.text(0, 0, "ALVEOLAR GAS", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#9ecae0",
        fontStyle: "bold"
      }).setDepth(22);
      this.gradValueText = this.add.text(0, 0, "O2 96  CO2 36", {
        fontFamily: FONT_MONO,
        fontSize: "13px",
        color: "#d4f4ff"
      }).setDepth(22);
      this.rhythmBadgeText = this.add.text(0, 0, "RHYTHM SYNC x0", {
        fontFamily: FONT_DISPLAY,
        fontSize: "13px",
        color: "#6ff7ff",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(22);
    }
    buildCenterLabels() {
      this.airwayLabel = this.add.text(0, 0, "BRONCHIOLE AIRWAY", {
        fontFamily: FONT_DISPLAY,
        fontSize: "11px",
        color: "#8ad9ec",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(10);
      this.capillaryLabel = this.add.text(0, 0, "CAPILLARY GAS EXCHANGE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "11px",
        color: "#ff96a8",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(10);
      this.diaphragmLabel = this.add.text(0, 0, "DIAPHRAGM", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#7fefff",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(10);
      this.footerHintText = this.add.text(0, 0, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "13px",
        color: "#b2dced"
      }).setOrigin(0.5).setDepth(22);
    }
    buildRightControls() {
      this.rightPanelGfx = this.add.graphics().setDepth(20);
      this.diaphBtnZone = this.add.zone(0, 0, 160, 80).setInteractive({ useHandCursor: true }).setDepth(25);
      this.diaphBtnText = this.add.text(0, 0, "HOLD: INHALE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "16px",
        color: "#e8fcff",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(23);
      this.diaphSubText = this.add.text(0, 0, "CONTRACT DIAPHRAGM", {
        fontFamily: FONT_DISPLAY,
        fontSize: "11px",
        color: "#7ee8ff"
      }).setOrigin(0.5).setDepth(23);
      this.diaphBtnZone.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
        this.pointerHoldingDiaphragm = true;
        this.sim.setDiaphragm(true);
      });
      this.diaphBtnZone.on("pointerup", () => {
        this.pointerHoldingDiaphragm = false;
        this.sim.setDiaphragm(false);
      });
      this.diaphBtnZone.on("pointerout", () => {
        if (this.pointerHoldingDiaphragm) {
          this.pointerHoldingDiaphragm = false;
          this.sim.setDiaphragm(false);
        }
      });
      this.flowTitleText = this.add.text(0, 0, "CAPILLARY FLOW", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#ff9fae",
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(22);
      this.flowValText = this.add.text(0, 0, "0.85x", {
        fontFamily: FONT_MONO,
        fontSize: "14px",
        color: "#ffe3e8",
        fontStyle: "bold"
      }).setOrigin(0.5, 0).setDepth(22);
      this.flowMinusZone = this.add.zone(0, 0, 46, 44).setInteractive({ useHandCursor: true }).setDepth(25);
      this.flowPlusZone = this.add.zone(0, 0, 46, 44).setInteractive({ useHandCursor: true }).setDepth(25);
      this.flowMinusText = this.add.text(0, 0, "\u2212", { fontFamily: FONT_DISPLAY, fontSize: "24px", color: "#ffffff", fontStyle: "bold" }).setOrigin(0.5).setDepth(23);
      this.flowPlusText = this.add.text(0, 0, "+", { fontFamily: FONT_DISPLAY, fontSize: "24px", color: "#ffffff", fontStyle: "bold" }).setOrigin(0.5).setDepth(23);
      this.flowMinusZone.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
        this.sim.adjustFlow(-0.12);
        this.sfx.playFlowTick((this.sim.state.capillaryFlow - 0.3) / 1.2);
      });
      this.flowPlusZone.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
        this.sim.adjustFlow(0.12);
        this.sfx.playFlowTick((this.sim.state.capillaryFlow - 0.3) / 1.2);
      });
      this.valveBtnZone = this.add.zone(0, 0, 160, 76).setInteractive({ useHandCursor: true }).setDepth(25);
      this.valveSprite = this.add.image(0, 0, "pressure_valve").setDepth(23);
      this.valveTitleText = this.add.text(0, 0, "PRESSURE VALVE", {
        fontFamily: FONT_DISPLAY,
        fontSize: "13px",
        color: "#e6fbff",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setDepth(23);
      this.valveStatusText = this.add.text(0, 0, "READY [V]", {
        fontFamily: FONT_MONO,
        fontSize: "12px",
        color: "#5cf2ff",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setDepth(23);
      this.valveBtnZone.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
        this.sim.triggerPressureValve();
      });
      this.membraneText = this.add.text(0, 0, "MEMBRANE AREA: 100%", {
        fontFamily: FONT_MONO,
        fontSize: "11px",
        color: "#8ee8ff"
      }).setOrigin(0.5, 0).setDepth(22);
      this.legendO2Text = this.add.text(0, 0, "\u25CF O2  Inhale -> Blood", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#5cf2ff",
        fontStyle: "bold"
      }).setOrigin(0, 0).setDepth(22);
      this.legendCO2Text = this.add.text(0, 0, "\u25CF CO2  Blood -> Exhale", {
        fontFamily: FONT_DISPLAY,
        fontSize: "12px",
        color: "#ffa94d",
        fontStyle: "bold"
      }).setOrigin(0, 0).setDepth(22);
    }
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(50);
      const scrim = this.add.rectangle(0, 0, 2400, 1600, 264982, 0.64).setInteractive();
      const card = this.add.rectangle(0, 0, 560, 390, 596267, 0.94).setStrokeStyle(2, 4382975, 0.85);
      const badge = this.add.image(0, -138, "camp_badge").setDisplaySize(74, 74);
      const title = this.add.text(0, -72, "MOUNTAIN AIR RHYTHM", {
        fontFamily: FONT_DISPLAY,
        fontSize: "34px",
        color: "#effcff",
        fontStyle: "bold",
        stroke: "#041222",
        strokeThickness: 4
      }).setOrigin(0.5);
      const subtitle = this.add.text(0, -34, "Guide your Himalayan climber to 8,848m by balancing breathing & blood flow", {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        color: "#8ee6ff",
        align: "center",
        wordWrap: { width: 500 }
      }).setOrigin(0.5);
      const rules = [
        "\u2022 HOLD SPACE / DIAPHRAGM to inhale O2, RELEASE to exhale CO2",
        "\u2022 TUNE BLOOD FLOW (\u2190/\u2192) so red blood cells absorb O2 along the gradient",
        "\u2022 CLICK FOGGY CO2 BUBBLES to clear pockets & toggle PRESSURE VALVE (V) in storms"
      ].join("\n");
      const rulesText = this.add.text(0, 38, rules, {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        color: "#d4eef8",
        lineSpacing: 8,
        align: "left",
        wordWrap: { width: 486 }
      }).setOrigin(0.5);
      const startBtn = this.add.rectangle(0, 134, 260, 54, 1024964, 1).setStrokeStyle(2, 9369599, 1).setInteractive({ useHandCursor: true });
      const startText = this.add.text(0, 134, "START EXPEDITION", {
        fontFamily: FONT_DISPLAY,
        fontSize: "20px",
        color: "#031521",
        fontStyle: "bold"
      }).setOrigin(0.5);
      startBtn.on("pointerover", () => startBtn.setFillStyle(2672360, 1));
      startBtn.on("pointerout", () => startBtn.setFillStyle(1024964, 1));
      startBtn.on("pointerdown", () => {
        this.startExpedition();
      });
      this.titleContainer.add([scrim, card, badge, title, subtitle, rulesText, startBtn, startText]);
    }
    buildEndOverlay() {
      this.endContainer = this.add.container(0, 0).setDepth(55).setVisible(false);
      const scrim = this.add.rectangle(0, 0, 2400, 1600, 264982, 0.72).setInteractive();
      const card = this.add.rectangle(0, 0, 520, 360, 596267, 0.95).setStrokeStyle(2, 4382975, 0.85);
      this.endBadgeSprite = this.add.image(0, -124, "camp_badge").setDisplaySize(70, 70);
      this.endTitleText = this.add.text(0, -64, "SUMMIT REACHED!", {
        fontFamily: FONT_DISPLAY,
        fontSize: "32px",
        color: "#ffd670",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.endSubtitleText = this.add.text(0, -28, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        color: "#9ee8ff",
        align: "center",
        wordWrap: { width: 460 }
      }).setOrigin(0.5);
      this.endStatsText = this.add.text(0, 32, "", {
        fontFamily: FONT_MONO,
        fontSize: "14px",
        color: "#e5f8ff",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5);
      this.endTipText = this.add.text(0, 82, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "13px",
        color: "#ffbe70",
        align: "center",
        wordWrap: { width: 450 }
      }).setOrigin(0.5);
      const retryBtn = this.add.rectangle(0, 130, 230, 50, 1024964, 1).setStrokeStyle(2, 9369599, 1).setInteractive({ useHandCursor: true });
      this.endBtnText = this.add.text(0, 130, "PLAY AGAIN", {
        fontFamily: FONT_DISPLAY,
        fontSize: "19px",
        color: "#031521",
        fontStyle: "bold"
      }).setOrigin(0.5);
      retryBtn.on("pointerover", () => retryBtn.setFillStyle(2672360, 1));
      retryBtn.on("pointerout", () => retryBtn.setFillStyle(1024964, 1));
      retryBtn.on("pointerdown", () => {
        this.restartExpedition();
      });
      this.endContainer.add([
        scrim,
        card,
        this.endBadgeSprite,
        this.endTitleText,
        this.endSubtitleText,
        this.endStatsText,
        this.endTipText,
        retryBtn,
        this.endBtnText
      ]);
    }
    bindInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        this.keySpace = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyUp = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP);
        this.keyW = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyLeft = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT);
        this.keyRight = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT);
        this.keyA = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
        this.keyV = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.V);
        this.keyE = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E);
        this.keyEnter = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
        this.keyM = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M);
        this.keyR = kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R);
        this.keyV.on("down", () => {
          if (this.sim.state.screen === "playing") {
            this.sfx.unlockAndStartBgm();
            this.sim.triggerPressureValve();
          }
        });
        this.keyE.on("down", () => {
          if (this.sim.state.screen === "playing") {
            this.sfx.unlockAndStartBgm();
            this.sim.popNearestBubble();
          }
        });
        this.keyM.on("down", () => {
          const muted = this.sfx.toggleMute();
          this.muteBtnText.setText(muted ? "MUTE" : "SFX");
          this.muteBtnText.setColor(muted ? "#ff8b7b" : "#8cf2ff");
        });
        this.keyR.on("down", () => {
          if (this.sim.state.screen === "victory" || this.sim.state.screen === "gameover") {
            this.restartExpedition();
          }
        });
        this.keyEnter.on("down", () => {
          if (this.sim.state.screen === "title") {
            this.startExpedition();
          } else if (this.sim.state.screen === "victory" || this.sim.state.screen === "gameover") {
            this.restartExpedition();
          } else if (this.sim.state.screen === "playing") {
            this.sim.popNearestBubble();
          }
        });
        this.keySpace.on("down", () => {
          if (this.sim.state.screen === "title") {
            this.startExpedition();
          }
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.sfx.unlockAndStartBgm();
        if (this.sim.state.screen !== "playing") return;
        for (const b of this.sim.state.bubbles) {
          if (b.popped) continue;
          const pos = this.normAlveolusToScreen(b.nx, b.ny);
          const hitR = Math.max(30, b.radius + 14);
          const dx = pointer.x - pos.x;
          const dy = pointer.y - pos.y;
          if (dx * dx + dy * dy <= hitR * hitR) {
            this.sim.popBubbleById(b.id);
            return;
          }
        }
      });
    }
    startExpedition() {
      this.sfx.unlockAndStartBgm();
      this.sim.reset(true);
      this.syncOverlayVisibility();
      this.sfx.playCampChime();
    }
    restartExpedition() {
      this.sfx.unlockAndStartBgm();
      this.sim.reset(true);
      this.syncOverlayVisibility();
      this.sfx.playCampChime();
    }
    setPaused(p) {
      this.paused = p;
    }
    syncOverlayVisibility() {
      const scr = this.sim.state.screen;
      this.titleContainer.setVisible(scr === "title");
      this.endContainer.setVisible(scr === "victory" || scr === "gameover");
    }
    showEndOverlay(victory) {
      const s = this.sim.state;
      this.syncOverlayVisibility();
      if (victory) {
        this.endTitleText.setText("SUMMIT REACHED \u2014 8,848m!");
        this.endTitleText.setColor("#ffd670");
        this.endSubtitleText.setText("Masterful respiratory pacing conquered the Himalayan peak!");
        this.endTipText.setText(`High Score: ${Math.round(s.highScore)}`);
        this.endBtnText.setText("CLIMB AGAIN");
      } else {
        this.endTitleText.setText("ALTITUDE SICKNESS");
        this.endTitleText.setColor("#ff6b7a");
        const reasonText = s.lossReason === "hypoxia" ? "Blood O2 saturation (SpO2) dropped critically low." : "Carbon dioxide (CO2) built up to toxic levels in the blood.";
        this.endSubtitleText.setText(reasonText);
        const tipText = s.lossReason === "hypoxia" ? "Tip: Hold Diaphragm deeply to draw O2 in & keep Blood Flow near the optimal marker." : "Tip: Release Diaphragm fully to exhale CO2, pop foggy CO2 bubbles, and use the Pressure Valve!";
        this.endTipText.setText(tipText);
        this.endBtnText.setText("TRY AGAIN");
      }
      const mins = Math.floor(s.time / 60);
      const secs = Math.floor(s.time % 60).toString().padStart(2, "0");
      this.endStatsText.setText(
        `ALTITUDE: ${Math.round(s.altitude)}m   \u2022   TIME: ${mins}:${secs}
SCORE: ${Math.round(s.score)}   \u2022   AVG SpO2: ${Math.round(s.peakSpO2Avg)}%   \u2022   CO2 CLEARED: ${s.bubblesPopped}`
      );
    }
    layoutScene(w, h) {
      const compact = w < 900 || h < 460;
      const pad = compact ? 10 : 16;
      const topBarH = compact ? 52 : 66;
      const sideW = clamp(Math.round(w * (compact ? 0.24 : 0.215)), compact ? 168 : 210, 265);
      const leftX = pad;
      const rightX = w - pad - sideW;
      const centerLeft = leftX + sideW + pad;
      const centerRight = rightX - pad;
      const centerW = Math.max(180, centerRight - centerLeft);
      const chamberCx = centerLeft + centerW * 0.5;
      const availH = h - topBarH - (compact ? 56 : 74);
      const chamberCy = topBarH + (compact ? 38 : 48) + availH * 0.43;
      const sacRadius = clamp(Math.min(centerW * 0.34, availH * 0.28), 64, 152);
      const capY = chamberCy + sacRadius * 1.06;
      const diaphragmY = Math.min(h - (compact ? 26 : 42), capY + (compact ? 42 : 62));
      this.L = {
        w,
        h,
        compact,
        topBarH,
        leftX,
        leftW: sideW,
        rightX,
        rightW: sideW,
        chamberCx,
        chamberCy,
        sacRadius,
        capY,
        diaphragmY
      };
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.bgDim.setPosition(0, 0).setSize(w, h);
      const badgeSize = compact ? 36 : 46;
      this.campBadgeSprite.setPosition(pad + badgeSize * 0.5 + 4, topBarH * 0.5).setDisplaySize(badgeSize, badgeSize);
      this.altText.setPosition(pad + badgeSize + 12, compact ? 8 : 11).setFontSize(compact ? "16px" : "21px");
      this.campNameText.setPosition(pad + badgeSize + 12, compact ? 29 : 37).setFontSize(compact ? "11px" : "12px");
      this.muteBtnBg.setPosition(w - pad - 24, topBarH * 0.5).setSize(44, compact ? 34 : 38);
      this.muteBtnText.setPosition(w - pad - 24, topBarH * 0.5);
      this.scoreText.setPosition(w - pad - 56, topBarH * 0.5).setFontSize(compact ? "13px" : "16px");
      const trackStart = pad + (compact ? 148 : 196);
      const trackEnd = w - pad - (compact ? 156 : 210);
      const trackY = compact ? 22 : 28;
      for (let i = 0; i < CAMPS.length; i++) {
        const t = (CAMPS[i].altitude - START_ALTITUDE) / (SUMMIT_ALTITUDE - START_ALTITUDE);
        const x = trackStart + t * Math.max(80, trackEnd - trackStart);
        this.campLabelTexts[i].setPosition(x, trackY + (compact ? 12 : 15)).setFontSize(compact ? "10px" : "11px");
      }
      this.weatherPillText.setPosition(w * 0.5, topBarH + (compact ? 16 : 22)).setFontSize(compact ? "11px" : "13px");
      const panelTop = topBarH + (compact ? 34 : 44);
      const panelH = h - panelTop - (compact ? 16 : 28);
      const lx = leftX + 12;
      const lRight = leftX + sideW - 12;
      const rowGap = panelH / 4.2;
      this.spo2LabelText.setPosition(lx, panelTop + 12).setFontSize(compact ? "11px" : "12px");
      this.spo2ValueText.setPosition(lRight, panelTop + 6).setFontSize(compact ? "17px" : "21px");
      this.co2LabelText.setPosition(lx, panelTop + 12 + rowGap).setFontSize(compact ? "11px" : "12px");
      this.co2ValueText.setPosition(lRight, panelTop + 6 + rowGap).setFontSize(compact ? "17px" : "21px");
      this.pressLabelText.setPosition(lx, panelTop + 12 + rowGap * 2).setFontSize(compact ? "11px" : "12px");
      this.pressValueText.setPosition(lRight, panelTop + 10 + rowGap * 2).setFontSize(compact ? "12px" : "14px");
      this.gradLabelText.setPosition(lx, panelTop + 10 + rowGap * 3).setFontSize(compact ? "11px" : "12px");
      this.gradValueText.setPosition(lx, panelTop + 28 + rowGap * 3).setFontSize(compact ? "11px" : "13px");
      this.rhythmBadgeText.setPosition(leftX + sideW * 0.5, panelTop + panelH - (compact ? 14 : 20)).setFontSize(compact ? "11px" : "13px");
      const rCx = rightX + sideW * 0.5;
      const diaphH = compact ? 64 : 84;
      const diaphY = panelTop + diaphH * 0.5 + 8;
      this.diaphBtnZone.setPosition(rCx, diaphY).setSize(sideW - 18, diaphH);
      this.diaphBtnText.setPosition(rCx, diaphY - (compact ? 8 : 11)).setFontSize(compact ? "14px" : "17px");
      this.diaphSubText.setPosition(rCx, diaphY + (compact ? 11 : 14)).setFontSize(compact ? "10px" : "11px");
      const flowTop = panelTop + diaphH + (compact ? 18 : 26);
      const flowH = compact ? 84 : 112;
      this.flowTitleText.setPosition(rCx, flowTop + 6).setFontSize(compact ? "11px" : "12px");
      this.flowValText.setPosition(rCx, flowTop + (compact ? 22 : 26)).setFontSize(compact ? "13px" : "15px");
      const btnY = flowTop + flowH - (compact ? 24 : 30);
      const btnW = Math.max(44, Math.round((sideW - 36) * 0.42));
      this.flowMinusZone.setPosition(rightX + 12 + btnW * 0.5, btnY).setSize(btnW, 40);
      this.flowPlusZone.setPosition(rightX + sideW - 12 - btnW * 0.5, btnY).setSize(btnW, 40);
      this.flowMinusText.setPosition(rightX + 12 + btnW * 0.5, btnY);
      this.flowPlusText.setPosition(rightX + sideW - 12 - btnW * 0.5, btnY);
      const valveTop = flowTop + flowH + (compact ? 12 : 18);
      const valveH = Math.min(compact ? 64 : 82, panelTop + panelH - valveTop - 8);
      const valveCy = valveTop + valveH * 0.5;
      this.valveBtnZone.setPosition(rCx, valveCy).setSize(sideW - 18, Math.max(48, valveH));
      const vIconSize = compact ? 38 : 48;
      this.valveSprite.setPosition(rightX + 14 + vIconSize * 0.5, valveCy).setDisplaySize(vIconSize, vIconSize);
      this.valveTitleText.setPosition(rightX + 20 + vIconSize, valveCy - 9).setFontSize(compact ? "11px" : "13px");
      this.valveStatusText.setPosition(rightX + 20 + vIconSize, valveCy + 10).setFontSize(compact ? "11px" : "12px");
      const legendTop = valveTop + valveH + (compact ? 10 : 18);
      const hasLegendRoom = panelTop + panelH - legendTop >= 58;
      this.membraneText.setPosition(rCx, legendTop).setFontSize(compact ? "10px" : "11px").setVisible(hasLegendRoom);
      this.legendO2Text.setPosition(rightX + 16, legendTop + (compact ? 18 : 24)).setFontSize(compact ? "11px" : "12px").setVisible(hasLegendRoom);
      this.legendCO2Text.setPosition(rightX + 16, legendTop + (compact ? 36 : 46)).setFontSize(compact ? "11px" : "12px").setVisible(hasLegendRoom);
      this.airwayLabel.setPosition(chamberCx, chamberCy - sacRadius * 1.4);
      this.capillaryLabel.setPosition(chamberCx, capY + (compact ? 20 : 25));
      this.diaphragmLabel.setPosition(chamberCx, diaphragmY + (compact ? 14 : 18));
      const hint = this.isCoarsePointer ? "HOLD DIAPHRAGM to breathe  \u2022  TAP CO2 bubbles  \u2022  TUNE BLOOD FLOW" : "SPACE / \u2191 : Hold to Inhale  \u2022  \u2190 / \u2192 : Blood Flow  \u2022  V : Pressure Valve  \u2022  CLICK : Pop CO2";
      this.footerHintText.setText(hint).setPosition(w * 0.5, h - (compact ? 10 : 14)).setFontSize(compact ? "11px" : "13px").setVisible(h > 360);
      const overlayScale = Math.min(1, (w - 32) / 580, (h - 24) / 410);
      this.titleContainer.setPosition(w * 0.5, h * 0.5).setScale(overlayScale);
      this.endContainer.setPosition(w * 0.5, h * 0.5).setScale(overlayScale);
    }
    normAlveolusToScreen(nx, ny) {
      const scale = 0.86 + this.sim.state.lungVolume * 0.28;
      const r = this.L.sacRadius * scale;
      return {
        x: this.L.chamberCx + nx * r,
        y: this.L.chamberCy + ny * r * 0.85
      };
    }
    getCapillaryPoint(t) {
      const span = this.L.sacRadius * 1.65;
      const x = lerp(this.L.chamberCx - span, this.L.chamberCx + span, t);
      const curve = Math.sin(t * Math.PI);
      const y = this.L.capY - curve * (this.L.sacRadius * 0.24);
      return { x, y, nx: 0, ny: 1 };
    }
    spawnPopup(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        color,
        fontStyle: "bold",
        stroke: "#040d1a",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(35);
      this.popups.push({ text: txt, vy: -34, life: 1.15, maxLife: 1.15 });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 45 + Math.random() * 95;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          radius: 2.5 + Math.random() * 3,
          color,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7
        });
      }
    }
    stepSimulation(dt) {
      this.sim.step(dt);
      this.updateEffects(dt);
      this.renderAll();
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollContinuousInputs(dt);
      this.sim.step(dt);
      this.updateEffects(dt);
      this.renderAll();
    }
    pollContinuousInputs(dt) {
      if (this.sim.state.screen !== "playing") return;
      let holdDiaphragm = this.pointerHoldingDiaphragm;
      if (this.keySpace?.isDown || this.keyUp?.isDown || this.keyW?.isDown) {
        holdDiaphragm = true;
      }
      let flowDir = 0;
      if (this.keyLeft?.isDown || this.keyA?.isDown) flowDir -= 1;
      if (this.keyRight?.isDown || this.keyD?.isDown) flowDir += 1;
      const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed) holdDiaphragm = true;
        const axisX = pad.axes[0] ?? 0;
        if (axisX < -0.25 || pad.buttons[14]?.pressed) flowDir -= 1;
        if (axisX > 0.25 || pad.buttons[15]?.pressed) flowDir += 1;
        const valvePressed = Boolean(pad.buttons[2]?.pressed || pad.buttons[5]?.pressed);
        if (valvePressed && !this.gamepadPrevValve) {
          this.sim.triggerPressureValve();
        }
        this.gamepadPrevValve = valvePressed;
        const popPressed = Boolean(pad.buttons[1]?.pressed);
        if (popPressed && !this.gamepadPrevPop) {
          this.sim.popNearestBubble();
        }
        this.gamepadPrevPop = popPressed;
      }
      this.sim.setDiaphragm(holdDiaphragm);
      if (flowDir !== 0) {
        this.sim.adjustFlow(flowDir * 0.72 * dt);
        this.flowTickCooldown -= dt;
        if (this.flowTickCooldown <= 0) {
          this.flowTickCooldown = 0.14;
          this.sfx.playFlowTick((this.sim.state.capillaryFlow - 0.3) / 1.2);
        }
      }
    }
    updateEffects(dt) {
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.life -= dt;
        p.text.y += p.vy * dt;
        p.text.setAlpha(clamp(p.life / p.maxLife, 0, 1));
        if (p.life <= 0) {
          p.text.destroy();
          this.popups.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
      const s = this.sim.state;
      const speedMult = s.weather === "blizzard" ? 2.8 : s.weather === "wind_gust" ? 3.4 : s.weather === "rockslide" ? 1.8 : 0.45;
      for (const f of this.flakes) {
        f.x += f.vx * speedMult * dt;
        f.y += f.vy * (s.weather === "wind_gust" ? 0.4 : speedMult * 0.65) * dt;
        if (f.x < -0.05) f.x += 1.1;
        if (f.y > 1.05) {
          f.y = -0.05;
          f.x = Math.random() * 1.1;
        }
      }
      if (s.valveActiveTimer > 0) {
        this.valveSpinAngle += dt * 4.5;
      } else {
        this.valveSpinAngle = lerp(this.valveSpinAngle, 0, dt * 3);
      }
      if (s.weather === "rockslide" && s.screen === "playing") {
        this.shakeTimer = Math.max(this.shakeTimer, 0.15);
        this.shakeMag = 2.5 * s.weatherIntensity;
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        const ox = (Math.random() - 0.5) * this.shakeMag * 2;
        const oy = (Math.random() - 0.5) * this.shakeMag * 2;
        this.cameras.main.setScroll(ox, oy);
      } else {
        this.cameras.main.setScroll(0, 0);
      }
    }
    renderAll() {
      this.renderTopHud();
      this.renderCenterChamber();
      this.renderEntities();
      this.renderLeftTelemetry();
      this.renderRightControls();
      this.renderWeatherAndVignette();
    }
    renderTopHud() {
      const s = this.sim.state;
      const { w, topBarH, compact } = this.L;
      const pad = compact ? 10 : 16;
      const g = this.topHudGfx;
      g.clear();
      g.fillStyle(464166, 0.86);
      g.fillRect(0, 0, w, topBarH);
      g.lineStyle(1.5, 3127772, 0.45);
      g.lineBetween(0, topBarH, w, topBarH);
      this.altText.setText(`${Math.round(s.altitude).toLocaleString()}m`);
      this.campNameText.setText(CAMPS[s.campIndex].name.toUpperCase());
      this.scoreText.setText(`SCORE ${Math.round(s.score)}`);
      const trackStart = pad + (compact ? 148 : 196);
      const trackEnd = w - pad - (compact ? 156 : 210);
      const trackW = Math.max(80, trackEnd - trackStart);
      const trackY = compact ? 22 : 28;
      const prog = this.sim.getAltitudeProgress();
      g.fillStyle(1256517, 0.95);
      g.fillRoundedRect(trackStart, trackY - 4, trackW, 8, 4);
      g.fillStyle(3729663, 0.95);
      g.fillRoundedRect(trackStart, trackY - 4, Math.max(6, trackW * prog), 8, 4);
      for (let i = 0; i < CAMPS.length; i++) {
        const t = (CAMPS[i].altitude - START_ALTITUDE) / (SUMMIT_ALTITUDE - START_ALTITUDE);
        const mx = trackStart + t * trackW;
        const reached = s.altitude >= CAMPS[i].altitude;
        g.fillStyle(reached ? 16765286 : 2641518, 1);
        g.fillCircle(mx, trackY, reached ? 5.5 : 4);
        g.lineStyle(1.5, reached ? 16774084 : 5940937, 1);
        g.strokeCircle(mx, trackY, reached ? 5.5 : 4);
        this.campLabelTexts[i].setColor(reached ? "#ffe082" : "#7ea8bf");
      }
      const climberX = trackStart + prog * trackW;
      const bob = s.screen === "playing" ? Math.sin(s.time * 7) * 1.5 : 0;
      const mSize = compact ? 24 : 32;
      this.mountaineerSprite.setPosition(climberX, trackY - (compact ? 4 : 6) + bob).setDisplaySize(mSize, mSize);
      const wg = this.weatherPillBg;
      wg.clear();
      const isHazard = s.weather !== "clear";
      const ambientO2 = Math.round(this.sim.getAmbientO2());
      const pillStr = isHazard ? `\u26A0 ${s.weatherLabel} (${Math.ceil(s.weatherTimer)}s)` : `CLEAR SKIES  \u2022  AMBIENT O2 ${ambientO2} mmHg`;
      this.weatherPillText.setText(pillStr);
      this.weatherPillText.setColor(isHazard ? "#ffd685" : "#bceeff");
      const pillW = Math.min(w - 40, this.weatherPillText.width + 28);
      const pillH = compact ? 22 : 26;
      const pillY = topBarH + (compact ? 16 : 22);
      wg.fillStyle(isHazard ? 4857104 : 597299, isHazard ? 0.92 : 0.82);
      wg.fillRoundedRect(w * 0.5 - pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, 12);
      wg.lineStyle(1.5, isHazard ? 16752189 : 3588064, isHazard ? 0.95 : 0.5);
      wg.strokeRoundedRect(w * 0.5 - pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, 12);
    }
    renderCenterChamber() {
      const s = this.sim.state;
      const { chamberCx, chamberCy, sacRadius, capY, diaphragmY } = this.L;
      const g = this.chamberGfx;
      g.clear();
      const expand = 0.86 + s.lungVolume * 0.28;
      const dynR = sacRadius * expand;
      const glowAlpha = 0.12 + s.spO2 / 100 * 0.14;
      g.fillStyle(s.valveActiveTimer > 0 ? 5174271 : 2009289, glowAlpha);
      g.fillCircle(chamberCx, chamberCy, dynR * 1.18);
      const arrowCount = 3;
      for (let i = 0; i < arrowCount; i++) {
        const phase = (s.time * 2.2 + i / arrowCount) % 1;
        const inhaling = s.airflow >= -0.02;
        const ay = inhaling ? lerp(chamberCy - sacRadius * 1.24, chamberCy - dynR * 0.82, phase) : lerp(chamberCy - dynR * 0.82, chamberCy - sacRadius * 1.24, phase);
        const alpha = Math.min(1, Math.abs(s.airflow) * 2.5 + 0.18) * (1 - Math.abs(phase - 0.5) * 1.5);
        g.lineStyle(2.5, inhaling ? 5042943 : 16754253, clamp(alpha, 0.08, 0.95));
        const dir = inhaling ? 1 : -1;
        g.beginPath();
        g.moveTo(chamberCx - 10, ay - 5 * dir);
        g.lineTo(chamberCx, ay + 4 * dir);
        g.lineTo(chamberCx + 10, ay - 5 * dir);
        g.strokePath();
      }
      const targetDisplay = dynR * 2.15;
      this.alveolusSprite.setPosition(chamberCx, chamberCy - dynR * 0.08).setDisplaySize(targetDisplay, targetDisplay);
      g.lineStyle(4, s.valveActiveTimer > 0 ? 8060927 : 4124927, 0.45 + s.membraneEfficiency * 0.4);
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const t = 0.2 + i / 24 * 0.6;
        const p = this.getCapillaryPoint(t);
        const my = p.y - 18;
        if (i === 0) g.moveTo(p.x, my);
        else g.lineTo(p.x, my);
      }
      g.strokePath();
      const tubeRadius = this.L.compact ? 14 : 18;
      g.lineStyle(tubeRadius * 2 + 5, 4526628, 0.92);
      g.beginPath();
      for (let i = 0; i <= 32; i++) {
        const p = this.getCapillaryPoint(i / 32);
        if (i === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      }
      g.strokePath();
      g.lineStyle(tubeRadius * 2 - 2, 8002613, 0.82);
      g.beginPath();
      for (let i = 0; i <= 32; i++) {
        const p = this.getCapillaryPoint(i / 32);
        if (i === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      }
      g.strokePath();
      g.lineStyle(1.5, 16741775, 0.45);
      g.beginPath();
      for (let i = 0; i <= 32; i++) {
        const p = this.getCapillaryPoint(i / 32);
        if (i === 0) g.moveTo(p.x, p.y - tubeRadius + 2);
        else g.lineTo(p.x, p.y - tubeRadius + 2);
      }
      g.strokePath();
      const dSpan = sacRadius * 1.45;
      const domeHeight = lerp(24, 2, (s.lungVolume - 0.2) / 0.8);
      const dShift = lerp(-8, 12, (s.lungVolume - 0.2) / 0.8);
      const baseY = diaphragmY + dShift;
      g.lineStyle(12, s.diaphragmContracted ? 1816792 : 6043216, 0.45);
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const x = lerp(chamberCx - dSpan, chamberCx + dSpan, u);
        const y = baseY - Math.sin(u * Math.PI) * domeHeight;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
      g.lineStyle(5, s.diaphragmContracted ? 6419711 : 14250892, 0.95);
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const x = lerp(chamberCx - dSpan, chamberCx + dSpan, u);
        const y = baseY - Math.sin(u * Math.PI) * domeHeight;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
      this.diaphragmLabel.setY(baseY + (this.L.compact ? 14 : 18));
      this.diaphragmLabel.setColor(s.diaphragmContracted ? "#75f6ff" : "#f29eb3");
      this.diaphragmLabel.setText(s.diaphragmContracted ? "DIAPHRAGM CONTRACTED (INHALE)" : "DIAPHRAGM RELAXED (EXHALE)");
    }
    renderEntities() {
      const s = this.sim.state;
      const g = this.entityGfx;
      g.clear();
      const rbcRx = this.L.compact ? 9 : 11.5;
      const rbcRy = this.L.compact ? 5.5 : 7;
      for (const rbc of s.rbcs) {
        const p = this.getCapillaryPoint(rbc.t);
        const yOff = rbc.laneOffset * (this.L.compact ? 12 : 15);
        const r = Math.round(lerp(130, 255, rbc.o2Load));
        const gr = Math.round(lerp(28, 62, rbc.o2Load));
        const b = Math.round(lerp(56, 94, rbc.o2Load));
        const col = r << 16 | gr << 8 | b;
        g.fillStyle(col, 0.96);
        g.fillEllipse(p.x, p.y + yOff, rbcRx * 2, rbcRy * 2);
        g.fillStyle(3869208, 0.45);
        g.fillEllipse(p.x, p.y + yOff, rbcRx * 0.9, rbcRy * 0.8);
        if (rbc.o2Load > 0.72) {
          g.lineStyle(1.5, 6485247, (rbc.o2Load - 0.7) * 2);
          g.strokeEllipse(p.x, p.y + yOff, rbcRx * 2, rbcRy * 2);
        }
      }
      for (const m of s.molecules) {
        let sx = 0;
        let sy = 0;
        if (m.zone === "airway" || m.zone === "alveolus") {
          const pt = this.normAlveolusToScreen(m.x, m.y);
          sx = pt.x;
          sy = pt.y;
        } else if (m.zone === "membrane") {
          const topPt = this.normAlveolusToScreen(m.x * 0.7, 0.45);
          const capPt = this.getCapillaryPoint(clamp(0.5 + m.x * 0.35, 0.25, 0.75));
          const u = m.kind === "o2" ? m.diffT : 1 - m.diffT;
          sx = lerp(topPt.x, capPt.x, u);
          sy = lerp(topPt.y, capPt.y, u);
        } else {
          const capPt = this.getCapillaryPoint(m.capT);
          sx = capPt.x;
          sy = capPt.y + (m.kind === "o2" ? -4 : 4);
        }
        const isO2 = m.kind === "o2";
        const coreCol = isO2 ? 5240319 : 16752440;
        const haloCol = isO2 ? 1489112 : 14248728;
        const rad = this.L.compact ? m.radius * 0.85 : m.radius;
        g.fillStyle(haloCol, 0.32);
        g.fillCircle(sx, sy, rad * 1.9);
        g.fillStyle(coreCol, 0.96);
        g.fillCircle(sx, sy, rad);
        g.fillStyle(16777215, 0.7);
        g.fillCircle(sx - rad * 0.28, sy - rad * 0.28, rad * 0.32);
      }
      for (const b of s.bubbles) {
        if (b.popped) continue;
        const pos = this.normAlveolusToScreen(b.nx, b.ny);
        const pulse = 1 + Math.sin(b.pulsePhase) * 0.08;
        const r = b.radius * pulse * (this.L.compact ? 0.85 : 1);
        g.fillStyle(16747563, 0.24);
        g.fillCircle(pos.x, pos.y, r * 1.35);
        g.fillStyle(4858894, 0.78);
        g.fillCircle(pos.x, pos.y, r);
        g.lineStyle(2.5, 16757575, 0.95);
        g.strokeCircle(pos.x, pos.y, r);
        g.fillStyle(16769187, 0.65);
        g.fillCircle(pos.x - r * 0.32, pos.y - r * 0.32, r * 0.24);
      }
      for (const pt of this.particles) {
        g.fillStyle(pt.color, clamp(pt.life / pt.maxLife, 0, 1));
        g.fillCircle(pt.x, pt.y, pt.radius);
      }
    }
    renderLeftTelemetry() {
      const s = this.sim.state;
      const { leftX, leftW, topBarH, h, compact } = this.L;
      const panelTop = topBarH + (compact ? 34 : 44);
      const panelH = h - panelTop - (compact ? 16 : 28);
      const g = this.leftPanelGfx;
      g.clear();
      g.fillStyle(464422, 0.85);
      g.fillRoundedRect(leftX, panelTop, leftW, panelH, 12);
      g.lineStyle(1.5, 2861516, 0.55);
      g.strokeRoundedRect(leftX, panelTop, leftW, panelH, 12);
      const lx = leftX + 12;
      const barW = leftW - 24;
      const rowGap = panelH / 4.2;
      const spo2Pct = clamp((s.spO2 - 40) / 60, 0, 1);
      const spo2Col = s.spO2 < 62 ? 16731498 : s.spO2 < 78 ? 16758861 : 4125439;
      const spo2BarY = panelTop + (compact ? 34 : 38);
      g.fillStyle(1059136, 1);
      g.fillRoundedRect(lx, spo2BarY, barW, 12, 6);
      g.fillStyle(spo2Col, 0.95);
      g.fillRoundedRect(lx, spo2BarY, Math.max(4, barW * spo2Pct), 12, 6);
      this.spo2ValueText.setText(`${Math.round(s.spO2)}%`);
      this.spo2ValueText.setColor(s.spO2 < 62 ? "#ff6b80" : s.spO2 < 78 ? "#ffc970" : "#4ef3ff");
      const co2Pct = clamp(s.co2Toxicity / 100, 0, 1);
      const co2Col = s.co2Toxicity > 75 ? 16731482 : s.co2Toxicity > 50 ? 16752189 : 5691548;
      const co2BarY = panelTop + (compact ? 34 : 38) + rowGap;
      g.fillStyle(1059136, 1);
      g.fillRoundedRect(lx, co2BarY, barW, 12, 6);
      g.fillStyle(co2Col, 0.95);
      g.fillRoundedRect(lx, co2BarY, Math.max(4, barW * co2Pct), 12, 6);
      this.co2ValueText.setText(`${Math.round(s.co2Toxicity)}%`);
      this.co2ValueText.setColor(s.co2Toxicity > 75 ? "#ff6b78" : s.co2Toxicity > 50 ? "#ffae52" : "#72f0b5");
      const pBarY = panelTop + (compact ? 34 : 38) + rowGap * 2;
      const pCenter = lx + barW * 0.5;
      const pNorm = clamp(s.lungPressure / 9, -1, 1);
      g.fillStyle(1059136, 1);
      g.fillRoundedRect(lx, pBarY, barW, 12, 6);
      g.fillStyle(pNorm < 0 ? 4125439 : 16753735, 0.95);
      if (pNorm < 0) {
        const fw = Math.abs(pNorm) * (barW * 0.5);
        g.fillRoundedRect(pCenter - fw, pBarY, fw, 12, 4);
      } else {
        const fw = pNorm * (barW * 0.5);
        g.fillRoundedRect(pCenter, pBarY, fw, 12, 4);
      }
      g.lineStyle(2, 15268351, 0.9);
      g.lineBetween(pCenter, pBarY - 2, pCenter, pBarY + 14);
      const sign = s.lungPressure > 0.05 ? "+" : "";
      this.pressValueText.setText(`${sign}${s.lungPressure.toFixed(1)} mmHg`);
      this.gradValueText.setText(`pO2 ${Math.round(s.alveolarO2)}  \u2022  pCO2 ${Math.round(s.alveolarCO2)}`);
      this.rhythmBadgeText.setText(
        s.rhythmStreak > 0 ? `RHYTHM SYNC x${s.rhythmStreak}` : "PACE STEADY BREATHS"
      );
      this.rhythmBadgeText.setColor(s.rhythmStreak >= 2 ? "#6ff7ff" : "#85b3c9");
    }
    renderRightControls() {
      const s = this.sim.state;
      const { rightX, rightW, topBarH, h, compact } = this.L;
      const panelTop = topBarH + (compact ? 34 : 44);
      const panelH = h - panelTop - (compact ? 16 : 28);
      const g = this.rightPanelGfx;
      g.clear();
      g.fillStyle(464422, 0.85);
      g.fillRoundedRect(rightX, panelTop, rightW, panelH, 12);
      g.lineStyle(1.5, 2861516, 0.55);
      g.strokeRoundedRect(rightX, panelTop, rightW, panelH, 12);
      const diaphH = compact ? 64 : 84;
      const diaphTop = panelTop + 8;
      const active = s.diaphragmContracted;
      g.fillStyle(active ? 1415354 : 862274, 0.96);
      g.fillRoundedRect(rightX + 9, diaphTop, rightW - 18, diaphH, 10);
      g.lineStyle(2, active ? 9370111 : 4114150, 0.95);
      g.strokeRoundedRect(rightX + 9, diaphTop, rightW - 18, diaphH, 10);
      this.diaphBtnText.setText(active ? "INHALING..." : "HOLD: INHALE");
      this.diaphSubText.setText(active ? "RELEASE TO EXHALE CO2" : "CONTRACT DIAPHRAGM");
      const flowTop = panelTop + diaphH + (compact ? 18 : 26);
      const flowH = compact ? 84 : 112;
      g.fillStyle(728883, 0.9);
      g.fillRoundedRect(rightX + 9, flowTop, rightW - 18, flowH, 10);
      g.lineStyle(1.2, 13063279, 0.55);
      g.strokeRoundedRect(rightX + 9, flowTop, rightW - 18, flowH, 10);
      const barX = rightX + 18;
      const barW = rightW - 36;
      const barY = flowTop + (compact ? 42 : 50);
      g.fillStyle(1709350, 1);
      g.fillRoundedRect(barX, barY, barW, 10, 5);
      const optNorm = clamp((s.optimalFlow - 0.3) / 1.2, 0, 1);
      const optStart = clamp(optNorm - 0.11, 0, 0.78);
      g.fillStyle(4253852, 0.4);
      g.fillRoundedRect(barX + optStart * barW, barY - 2, barW * 0.22, 14, 4);
      const curNorm = clamp((s.capillaryFlow - 0.3) / 1.2, 0, 1);
      g.fillStyle(16732791, 0.95);
      g.fillRoundedRect(barX, barY, Math.max(4, barW * curNorm), 10, 5);
      g.fillStyle(16777215, 1);
      g.fillCircle(barX + barW * curNorm, barY + 5, 6);
      const btnY = flowTop + flowH - (compact ? 24 : 30);
      const btnW = Math.max(44, Math.round((rightW - 36) * 0.42));
      g.fillStyle(1389133, 0.95);
      g.fillRoundedRect(rightX + 12, btnY - 17, btnW, 34, 8);
      g.fillRoundedRect(rightX + rightW - 12 - btnW, btnY - 17, btnW, 34, 8);
      g.lineStyle(1.5, 16743319, 0.7);
      g.strokeRoundedRect(rightX + 12, btnY - 17, btnW, 34, 8);
      g.strokeRoundedRect(rightX + rightW - 12 - btnW, btnY - 17, btnW, 34, 8);
      const flowDiff = Math.abs(s.capillaryFlow - s.optimalFlow);
      const flowTag = flowDiff < 0.14 ? "OPTIMAL" : s.capillaryFlow > s.optimalFlow ? "FAST" : "SLOW";
      this.flowValText.setText(`${s.capillaryFlow.toFixed(2)}x (${flowTag})`);
      this.flowValText.setColor(flowDiff < 0.14 ? "#72f5b8" : "#ffb8c4");
      const valveTop = flowTop + flowH + (compact ? 12 : 18);
      const valveH = Math.min(compact ? 64 : 82, panelTop + panelH - valveTop - 8);
      const vActive = s.valveActiveTimer > 0;
      const vReady = s.valveCooldown <= 0 && !vActive;
      g.fillStyle(vActive ? 1202800 : vReady ? 862274 : 661286, 0.94);
      g.fillRoundedRect(rightX + 9, valveTop, rightW - 18, Math.max(48, valveH), 10);
      g.lineStyle(1.8, vActive ? 8060927 : vReady ? 4577013 : 3889262, 0.9);
      g.strokeRoundedRect(rightX + 9, valveTop, rightW - 18, Math.max(48, valveH), 10);
      this.valveSprite.setRotation(this.valveSpinAngle);
      this.valveSprite.setAlpha(vReady || vActive ? 1 : 0.45);
      if (vActive) {
        this.valveStatusText.setText(`ACTIVE ${s.valveActiveTimer.toFixed(1)}s`);
        this.valveStatusText.setColor("#7affff");
      } else if (vReady) {
        this.valveStatusText.setText("READY [V]");
        this.valveStatusText.setColor("#5cf2ff");
      } else {
        this.valveStatusText.setText(`WAIT ${Math.ceil(s.valveCooldown)}s`);
        this.valveStatusText.setColor("#8ca8ba");
      }
      const memPct = Math.round(s.membraneEfficiency * 100);
      this.membraneText.setText(`MEMBRANE AREA: ${memPct}%`);
      this.membraneText.setColor(memPct < 75 ? "#ffae52" : "#8ee8ff");
    }
    renderWeatherAndVignette() {
      const s = this.sim.state;
      const { w, h } = this.L;
      const wg = this.weatherGfx;
      wg.clear();
      const flakeAlphaScale = s.weather === "blizzard" ? 1 : s.weather === "wind_gust" ? 0.7 : 0.22;
      for (const f of this.flakes) {
        const fx = f.x * w;
        const fy = f.y * h;
        if (s.weather === "wind_gust" || s.weather === "blizzard") {
          wg.lineStyle(f.size * 0.7, 14481663, f.alpha * flakeAlphaScale);
          wg.lineBetween(fx, fy, fx + (s.weather === "wind_gust" ? 32 : 16), fy - (s.weather === "wind_gust" ? 4 : 10));
        } else {
          wg.fillStyle(13955839, f.alpha * flakeAlphaScale);
          wg.fillCircle(fx, fy, f.size);
        }
      }
      const vg = this.vignetteGfx;
      vg.clear();
      const danger = s.screen === "playing" && (s.spO2 < 65 || s.co2Toxicity > 75) ? Math.max((65 - s.spO2) / 25, (s.co2Toxicity - 75) / 25) : 0;
      if (danger > 0) {
        const pulse = 0.25 + 0.25 * Math.sin(s.time * 7);
        vg.lineStyle(18, 16726872, clamp(danger * pulse, 0.08, 0.55));
        vg.strokeRect(0, 0, w, h);
      } else if (s.weather === "thin_air") {
        vg.lineStyle(12, 3725567, 0.22 * s.weatherIntensity);
        vg.strokeRect(0, 0, w, h);
      }
    }
  };

  // src/main.ts
  function bootGame() {
    const container = document.getElementById("game-container") ?? document.body;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      backgroundColor: "#060f1d",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [ExpeditionScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const getScene = () => {
      const sc = game.scene.getScene("ExpeditionScene");
      return sc instanceof ExpeditionScene ? sc : null;
    };
    window.game = {
      get state() {
        const sc = getScene();
        const s = sc?.sim?.state;
        if (!s) {
          return {
            screen: "title",
            score: 0,
            lives: 1,
            altitude: 5364,
            spO2: 95,
            co2Toxicity: 14,
            lungVolume: 0.5,
            lungPressure: 0,
            capillaryFlow: 0.85,
            weather: "clear",
            bubblesCount: 0,
            player: { x: 0, y: 0, altitude: 5364 }
          };
        }
        const mappedScreen = s.screen === "victory" ? "gameover" : s.screen;
        const outcome = s.screen === "victory" ? "victory" : s.screen === "gameover" ? "gameover" : void 0;
        return {
          screen: mappedScreen,
          outcome,
          score: Math.round(s.score),
          lives: s.screen === "gameover" ? 0 : 1,
          altitude: Math.round(s.altitude),
          spO2: Math.round(s.spO2),
          co2Toxicity: Math.round(s.co2Toxicity),
          lungVolume: Number(s.lungVolume.toFixed(2)),
          lungPressure: Number(s.lungPressure.toFixed(2)),
          capillaryFlow: Number(s.capillaryFlow.toFixed(2)),
          weather: s.weather,
          bubblesCount: s.bubbles.filter((b) => !b.popped).length,
          player: { x: Math.round(s.altitude), y: Math.round(s.spO2), altitude: Math.round(s.altitude) }
        };
      },
      sim(seconds) {
        const sc = getScene();
        if (!sc || !sc.sim) return;
        const step = 1 / 60;
        let rem = Math.max(0, seconds);
        while (rem > 0) {
          const dt = Math.min(step, rem);
          sc.stepSimulation(dt);
          rem -= dt;
        }
      },
      pause() {
        getScene()?.setPaused(true);
      },
      resume() {
        getScene()?.setPaused(false);
      },
      startGame() {
        getScene()?.startExpedition();
      },
      restart() {
        getScene()?.restartExpedition();
      }
    };
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(bootGame).catch(bootGame);
  } else {
    bootGame();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUNPZzRwQy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zaW0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRXhwZWRpdGlvblNjZW5lIH0gZnJvbSAnLi9zY2VuZSc7XG5cbmZ1bmN0aW9uIGJvb3RHYW1lKCk6IHZvaWQge1xuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSA/PyBkb2N1bWVudC5ib2R5O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjBmMWQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbRXhwZWRpdGlvblNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBnZXRTY2VuZSA9ICgpOiBFeHBlZGl0aW9uU2NlbmUgfCBudWxsID0+IHtcbiAgICBjb25zdCBzYyA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0V4cGVkaXRpb25TY2VuZScpO1xuICAgIHJldHVybiBzYyBpbnN0YW5jZW9mIEV4cGVkaXRpb25TY2VuZSA/IHNjIDogbnVsbDtcbiAgfTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc2MgPSBnZXRTY2VuZSgpO1xuICAgICAgY29uc3QgcyA9IHNjPy5zaW0/LnN0YXRlO1xuICAgICAgaWYgKCFzKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiAndGl0bGUnIGFzIGNvbnN0LFxuICAgICAgICAgIHNjb3JlOiAwLFxuICAgICAgICAgIGxpdmVzOiAxLFxuICAgICAgICAgIGFsdGl0dWRlOiA1MzY0LFxuICAgICAgICAgIHNwTzI6IDk1LFxuICAgICAgICAgIGNvMlRveGljaXR5OiAxNCxcbiAgICAgICAgICBsdW5nVm9sdW1lOiAwLjUsXG4gICAgICAgICAgbHVuZ1ByZXNzdXJlOiAwLFxuICAgICAgICAgIGNhcGlsbGFyeUZsb3c6IDAuODUsXG4gICAgICAgICAgd2VhdGhlcjogJ2NsZWFyJyBhcyBjb25zdCxcbiAgICAgICAgICBidWJibGVzQ291bnQ6IDAsXG4gICAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIGFsdGl0dWRlOiA1MzY0IH0sXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICBjb25zdCBtYXBwZWRTY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgICAgcy5zY3JlZW4gPT09ICd2aWN0b3J5JyA/ICdnYW1lb3ZlcicgOiBzLnNjcmVlbjtcbiAgICAgIGNvbnN0IG91dGNvbWU6ICd2aWN0b3J5JyB8ICdnYW1lb3ZlcicgfCB1bmRlZmluZWQgPVxuICAgICAgICBzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknID8gJ3ZpY3RvcnknIDogcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgPyAnZ2FtZW92ZXInIDogdW5kZWZpbmVkO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBtYXBwZWRTY3JlZW4sXG4gICAgICAgIG91dGNvbWUsXG4gICAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHMuc2NvcmUpLFxuICAgICAgICBsaXZlczogcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicgPyAwIDogMSxcbiAgICAgICAgYWx0aXR1ZGU6IE1hdGgucm91bmQocy5hbHRpdHVkZSksXG4gICAgICAgIHNwTzI6IE1hdGgucm91bmQocy5zcE8yKSxcbiAgICAgICAgY28yVG94aWNpdHk6IE1hdGgucm91bmQocy5jbzJUb3hpY2l0eSksXG4gICAgICAgIGx1bmdWb2x1bWU6IE51bWJlcihzLmx1bmdWb2x1bWUudG9GaXhlZCgyKSksXG4gICAgICAgIGx1bmdQcmVzc3VyZTogTnVtYmVyKHMubHVuZ1ByZXNzdXJlLnRvRml4ZWQoMikpLFxuICAgICAgICBjYXBpbGxhcnlGbG93OiBOdW1iZXIocy5jYXBpbGxhcnlGbG93LnRvRml4ZWQoMikpLFxuICAgICAgICB3ZWF0aGVyOiBzLndlYXRoZXIsXG4gICAgICAgIGJ1YmJsZXNDb3VudDogcy5idWJibGVzLmZpbHRlcigoYikgPT4gIWIucG9wcGVkKS5sZW5ndGgsXG4gICAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHMuYWx0aXR1ZGUpLCB5OiBNYXRoLnJvdW5kKHMuc3BPMiksIGFsdGl0dWRlOiBNYXRoLnJvdW5kKHMuYWx0aXR1ZGUpIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc2MgPSBnZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzYyB8fCAhc2Muc2ltKSByZXR1cm47XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgbGV0IHJlbSA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgd2hpbGUgKHJlbSA+IDApIHtcbiAgICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW0pO1xuICAgICAgICBzYy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIHJlbSAtPSBkdDtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2V0U2NlbmUoKT8uc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2V0U2NlbmUoKT8uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGdldFNjZW5lKCk/LnN0YXJ0RXhwZWRpdGlvbigpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIGdldFNjZW5lKCk/LnJlc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgfSxcbiAgfTtcbn1cblxuaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4oYm9vdEdhbWUpLmNhdGNoKGJvb3RHYW1lKTtcbn0gZWxzZSB7XG4gIGJvb3RHYW1lKCk7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDQU1QUywgUmVzcGlyYXRvcnlTaW0sIFNUQVJUX0FMVElUVURFLCBTVU1NSVRfQUxUSVRVREUsIGNsYW1wLCBsZXJwIH0gZnJvbSAnLi9zaW0nO1xuaW1wb3J0IHR5cGUgeyBDYW1wTWlsZXN0b25lLCBXZWF0aGVyS2luZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRmxvYXRpbmdQb3B1cCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2VhdGhlckZsYWtlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbiAgdG9wQmFySDogbnVtYmVyO1xuICBsZWZ0WDogbnVtYmVyO1xuICBsZWZ0VzogbnVtYmVyO1xuICByaWdodFg6IG51bWJlcjtcbiAgcmlnaHRXOiBudW1iZXI7XG4gIGNoYW1iZXJDeDogbnVtYmVyO1xuICBjaGFtYmVyQ3k6IG51bWJlcjtcbiAgc2FjUmFkaXVzOiBudW1iZXI7XG4gIGNhcFk6IG51bWJlcjtcbiAgZGlhcGhyYWdtWTogbnVtYmVyO1xufVxuXG5jb25zdCBGT05UX0RJU1BMQVkgPSAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnO1xuY29uc3QgRk9OVF9NT05PID0gJ1NwYWNlTW9ubywgbW9ub3NwYWNlJztcblxuZXhwb3J0IGNsYXNzIEV4cGVkaXRpb25TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBzaW0hOiBSZXNwaXJhdG9yeVNpbTtcbiAgcHVibGljIHNmeCE6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIExheW91dFxuICBwcml2YXRlIEwhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuXG4gIC8vIEJhY2tncm91bmQgJiBWRlggbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZ0RpbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgY2hhbWJlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhbHZlb2x1c1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlbnRpdHlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2VhdGhlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2aWduZXR0ZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBUb3AgRXhwZWRpdGlvbiBIVURcbiAgcHJpdmF0ZSB0b3BIdWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2FtcEJhZGdlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFsdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjYW1wTmFtZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtb3VudGFpbmVlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjYW1wTGFiZWxUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3ZWF0aGVyUGlsbEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdlYXRoZXJQaWxsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIExlZnQgVGVsZW1ldHJ5IFBhbmVsXG4gIHByaXZhdGUgbGVmdFBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwbzJWYWx1ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzcG8yTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY28yVmFsdWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY28yTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJlc3NWYWx1ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcmVzc0xhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdyYWRMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBncmFkVmFsdWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmh5dGhtQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQ2VudGVyIG1pY3JvLWxhYmVsc1xuICBwcml2YXRlIGFpcndheUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2FwaWxsYXJ5TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkaWFwaHJhZ21MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZvb3RlckhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gUmlnaHQgQ29udHJvbCBEZWNrXG4gIHByaXZhdGUgcmlnaHRQYW5lbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaWFwaEJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBkaWFwaEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkaWFwaFN1YlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmbG93TWludXNab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgZmxvd1BsdXNab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgZmxvd1RpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZsb3dWYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmxvd01pbnVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZsb3dQbHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZhbHZlQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHZhbHZlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZhbHZlVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdmFsdmVTdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbWVtYnJhbmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGVnZW5kTzJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGVnZW5kQ08yVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE92ZXJsYXlzIChUaXRsZSAvIFZpY3RvcnkgLyBHYW1lT3ZlcilcbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZW5kQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlbmRUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRTdWJ0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRTdGF0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRUaXBUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5kQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVuZEJhZGdlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUga2V5U3BhY2UhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVVwITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlXITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlMZWZ0ITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlSaWdodCE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5QSE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RCE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5ViE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RSE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RW50ZXIhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleU0hOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVIhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIHBvaW50ZXJIb2xkaW5nRGlhcGhyYWdtID0gZmFsc2U7XG4gIHByaXZhdGUgZ2FtZXBhZFByZXZWYWx2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWRQcmV2UG9wID0gZmFsc2U7XG4gIHByaXZhdGUgZmxvd1RpY2tDb29sZG93biA9IDA7XG5cbiAgLy8gRHluYW1pYyBWRlggc3RhdGVcbiAgcHJpdmF0ZSBwb3B1cHM6IEZsb2F0aW5nUG9wdXBbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogQnVyc3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZmxha2VzOiBXZWF0aGVyRmxha2VbXSA9IFtdO1xuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIHNoYWtlTWFnID0gMDtcbiAgcHJpdmF0ZSB2YWx2ZVNwaW5BbmdsZSA9IDA7XG5cbiAgLy8gUmVzaXplIGxpc3RlbmVyIHJlZiBmb3IgY2xlYW4gdGVhcmRvd25cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRXhwZWRpdGlvblNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGltYWxheWFuX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9oaW1hbGF5YW5fYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhbHZlb2x1cycsICdhc3NldHMvc3ByaXRlcy9hbHZlb2x1c19jaGFtYmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW91bnRhaW5lZXInLCAnYXNzZXRzL3Nwcml0ZXMvbW91bnRhaW5lZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmVzc3VyZV92YWx2ZScsICdhc3NldHMvc3ByaXRlcy9wcmVzc3VyZV92YWx2ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhbXBfYmFkZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvY2FtcF9iYWRnZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJIb2xkaW5nRGlhcGhyYWdtID0gZmFsc2U7XG4gICAgdGhpcy5wb3B1cHMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuZmxha2VzID0gW107XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gMDtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyB8fCAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3cpO1xuXG4gICAgaWYgKCF0aGlzLnNmeCkge1xuICAgICAgdGhpcy5zZnggPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgICAgIHZvaWQgdGhpcy5zZngucHJlbG9hZCgpO1xuICAgIH1cblxuICAgIHRoaXMuc2ltID0gbmV3IFJlc3BpcmF0b3J5U2ltKFxuICAgICAge1xuICAgICAgICBvbkJyZWF0aENoYW5nZTogKGluaGFsaW5nKSA9PiB7XG4gICAgICAgICAgdGhpcy5zZngucGxheUJyZWF0aChpbmhhbGluZyk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uQnViYmxlUG9wOiAobngsIG55LCBwdHMpID0+IHtcbiAgICAgICAgICB0aGlzLnNmeC5wbGF5QnViYmxlUG9wKCk7XG4gICAgICAgICAgY29uc3QgcG9zID0gdGhpcy5ub3JtQWx2ZW9sdXNUb1NjcmVlbihueCwgbnkpO1xuICAgICAgICAgIHRoaXMuc3Bhd25CdXJzdChwb3MueCwgcG9zLnksIDB4ZmZhYTQ0LCAxNCk7XG4gICAgICAgICAgdGhpcy5zcGF3blBvcHVwKHBvcy54LCBwb3MueSAtIDEwLCBgKyR7cHRzfSBDTzIgQ0xFQVJgLCAnI2ZmYmU2NicpO1xuICAgICAgICB9LFxuICAgICAgICBvblZhbHZlQWN0aXZhdGU6ICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNmeC5wbGF5VmFsdmVIaXNzKCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuTC5jaGFtYmVyQ3gsIHRoaXMuTC5jaGFtYmVyQ3ksIDB4MzhmMmZmLCAxOCk7XG4gICAgICAgICAgdGhpcy5zcGF3blBvcHVwKHRoaXMuTC5jaGFtYmVyQ3gsIHRoaXMuTC5jaGFtYmVyQ3kgLSB0aGlzLkwuc2FjUmFkaXVzICogMC43LCAnUFJFU1NVUkUgU1RBQklMSVpFRCcsICcjNWNmMmZmJyk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uQ2FtcFJlYWNoZWQ6IChjYW1wOiBDYW1wTWlsZXN0b25lKSA9PiB7XG4gICAgICAgICAgaWYgKGNhbXAuYWx0aXR1ZGUgPCBTVU1NSVRfQUxUSVRVREUpIHtcbiAgICAgICAgICAgIHRoaXMuc2Z4LnBsYXlDYW1wQ2hpbWUoKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25Qb3B1cCh0aGlzLkwudyAqIDAuNSwgdGhpcy5MLnRvcEJhckggKyA1NCwgYCR7Y2FtcC5uYW1lLnRvVXBwZXJDYXNlKCl9IFJFQUNIRUQhYCwgJyNmZmQxNjYnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIG9uV2VhdGhlclN0YXJ0OiAoa2luZDogV2VhdGhlcktpbmQsIGxhYmVsOiBzdHJpbmcpID0+IHtcbiAgICAgICAgICB0aGlzLnNmeC5wbGF5V2VhdGhlckFsZXJ0KCk7XG4gICAgICAgICAgaWYgKGtpbmQgPT09ICdyb2Nrc2xpZGUnKSB7XG4gICAgICAgICAgICB0aGlzLnNoYWtlVGltZXIgPSAxLjE7XG4gICAgICAgICAgICB0aGlzLnNoYWtlTWFnID0gNTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5zcGF3blBvcHVwKHRoaXMuTC53ICogMC41LCB0aGlzLkwudG9wQmFySCArIDU2LCBsYWJlbCwgJyNmZjllM2QnKTtcbiAgICAgICAgfSxcbiAgICAgICAgb25WaWN0b3J5OiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zZngucGxheVN1bW1pdEZhbmZhcmUoKTtcbiAgICAgICAgICB2b2lkIHNhdmVTdGF0ZSgnbW91bnRhaW5fYWlyX3JoeXRobV9oaWdoc2NvcmUnLCBNYXRoLnJvdW5kKHRoaXMuc2ltLnN0YXRlLmhpZ2hTY29yZSkpO1xuICAgICAgICAgIHRoaXMuc2hvd0VuZE92ZXJsYXkodHJ1ZSk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uR2FtZU92ZXI6ICgpID0+IHtcbiAgICAgICAgICB2b2lkIHNhdmVTdGF0ZSgnbW91bnRhaW5fYWlyX3JoeXRobV9oaWdoc2NvcmUnLCBNYXRoLnJvdW5kKHRoaXMuc2ltLnN0YXRlLmhpZ2hTY29yZSkpO1xuICAgICAgICAgIHRoaXMuc2hvd0VuZE92ZXJsYXkoZmFsc2UpO1xuICAgICAgICB9LFxuICAgICAgICBvbkRhbmdlclB1bHNlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zZngucGxheURhbmdlclB1bHNlKCk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uUmh5dGhtQm9udXM6IChzdHJlYWspID0+IHtcbiAgICAgICAgICBpZiAoc3RyZWFrID49IDIpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25Qb3B1cChcbiAgICAgICAgICAgICAgdGhpcy5MLmNoYW1iZXJDeCxcbiAgICAgICAgICAgICAgdGhpcy5MLmRpYXBocmFnbVkgLSAxOCxcbiAgICAgICAgICAgICAgYFJIWVRITSB4JHtzdHJlYWt9YCxcbiAgICAgICAgICAgICAgJyM0ZWYzZmYnLFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgMCxcbiAgICApO1xuXG4gICAgdm9pZCBsb2FkU3RhdGU8bnVtYmVyPignbW91bnRhaW5fYWlyX3JoeXRobV9oaWdoc2NvcmUnLCAwKS50aGVuKChiZXN0KSA9PiB7XG4gICAgICBpZiAodHlwZW9mIGJlc3QgPT09ICdudW1iZXInICYmIGJlc3QgPiB0aGlzLnNpbS5zdGF0ZS5oaWdoU2NvcmUpIHtcbiAgICAgICAgdGhpcy5zaW0uc3RhdGUuaGlnaFNjb3JlID0gYmVzdDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFNlZWQgc25vdy93aW5kIGZsYWtlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjA7IGkrKykge1xuICAgICAgdGhpcy5mbGFrZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHZ4OiAtMC4yNSAtIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICB2eTogMC4xOCArIE1hdGgucmFuZG9tKCkgKiAwLjMyLFxuICAgICAgICBzaXplOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBhbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZExheWVycygpO1xuICAgIHRoaXMuYnVpbGRUb3BIdWQoKTtcbiAgICB0aGlzLmJ1aWxkTGVmdFRlbGVtZXRyeSgpO1xuICAgIHRoaXMuYnVpbGRDZW50ZXJMYWJlbHMoKTtcbiAgICB0aGlzLmJ1aWxkUmlnaHRDb250cm9scygpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkRW5kT3ZlcmxheSgpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jT3ZlcmxheVZpc2liaWxpdHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRMYXllcnMoKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2hpbWFsYXlhbl9iZycpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdEaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MDUwZTFjLCAwLjQyKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5jaGFtYmVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmFsdmVvbHVzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FsdmVvbHVzJykuc2V0RGVwdGgoNikuc2V0QWxwaGEoMC45NSk7XG4gICAgdGhpcy5lbnRpdHlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMud2VhdGhlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMudmlnbmV0dGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb3BIdWQoKTogdm9pZCB7XG4gICAgdGhpcy50b3BIdWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmNhbXBCYWRnZVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYW1wX2JhZGdlJykuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5hbHRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICc1LDM2NG0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZThmOWZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuY2FtcE5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCQVNFIENBTVAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjNjNlNmZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuY2FtcExhYmVsVGV4dHMgPSBDQU1QUy5tYXAoKGMpID0+XG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBjLnNob3J0TmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzllYzhkYycsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAuc2V0RGVwdGgoMjIpLFxuICAgICk7XG5cbiAgICB0aGlzLm1vdW50YWluZWVyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21vdW50YWluZWVyJykuc2V0RGVwdGgoMjQpO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkNjcwJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA0NCwgMzYsIDB4MGQyMjM4LCAwLjg4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgzZWM4ZTgsIDAuNzUpXG4gICAgICAuc2V0RGVwdGgoMjIpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzhjZjJmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIzKTtcblxuICAgIHRoaXMubXV0ZUJ0bkJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc2Z4LnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0Q29sb3IobXV0ZWQgPyAnI2ZmOGI3YicgOiAnIzhjZjJmZicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy53ZWF0aGVyUGlsbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy53ZWF0aGVyUGlsbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NMRUFSIFNLSUVTIFx1MjAyMiBBTUJJRU5UIE8yIDEwOCBtbUhnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2JjZWVmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRMZWZ0VGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIHRoaXMubGVmdFBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG5cbiAgICB0aGlzLnNwbzJMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0JMT09EIE8yIChTcE8yKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM4OGQ4ZWUnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5zcG8yVmFsdWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICc5NSUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjNGVmM2ZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuY28yTGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDTzIgQlVJTERVUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmMmJlODUnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5jbzJWYWx1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzE0JScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmFhNGYnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5wcmVzc0xhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTFVORyBQUkVTU1VSRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM5ZWNhZTAnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5wcmVzc1ZhbHVlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMC4wIG1tSGcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZTVmOGZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuZ3JhZExhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQUxWRU9MQVIgR0FTJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzllY2FlMCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLmdyYWRWYWx1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ08yIDk2ICBDTzIgMzYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZDRmNGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5yaHl0aG1CYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JIWVRITSBTWU5DIHgwJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzZmZjdmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDZW50ZXJMYWJlbHMoKTogdm9pZCB7XG4gICAgdGhpcy5haXJ3YXlMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQlJPTkNISU9MRSBBSVJXQVknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjOGFkOWVjJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5jYXBpbGxhcnlMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ0FQSUxMQVJZIEdBUyBFWENIQU5HRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZjk2YTgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmRpYXBocmFnbUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdESUFQSFJBR00nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjN2ZlZmZmJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5mb290ZXJIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2IyZGNlZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFJpZ2h0Q29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy5yaWdodFBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG5cbiAgICAvLyAxLiBEaWFwaHJhZ20gSG9sZCBCdXR0b25cbiAgICB0aGlzLmRpYXBoQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTYwLCA4MCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLmRpYXBoQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSE9MRDogSU5IQUxFJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmNmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIzKTtcbiAgICB0aGlzLmRpYXBoU3ViVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ09OVFJBQ1QgRElBUEhSQUdNJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzdlZThmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjMpO1xuXG4gICAgdGhpcy5kaWFwaEJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucG9pbnRlckhvbGRpbmdEaWFwaHJhZ20gPSB0cnVlO1xuICAgICAgdGhpcy5zaW0uc2V0RGlhcGhyYWdtKHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuZGlhcGhCdG5ab25lLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJIb2xkaW5nRGlhcGhyYWdtID0gZmFsc2U7XG4gICAgICB0aGlzLnNpbS5zZXREaWFwaHJhZ20oZmFsc2UpO1xuICAgIH0pO1xuICAgIHRoaXMuZGlhcGhCdG5ab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucG9pbnRlckhvbGRpbmdEaWFwaHJhZ20pIHtcbiAgICAgICAgdGhpcy5wb2ludGVySG9sZGluZ0RpYXBocmFnbSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNpbS5zZXREaWFwaHJhZ20oZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gMi4gQ2FwaWxsYXJ5IEJsb29kIEZsb3cgQ29udHJvbFxuICAgIHRoaXMuZmxvd1RpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ0FQSUxMQVJZIEZMT1cnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmY5ZmFlJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5mbG93VmFsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMC44NXgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfTU9OTyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlM2U4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5mbG93TWludXNab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA0NiwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KS5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy5mbG93UGx1c1pvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDQ2LCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLmZsb3dNaW51c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MjIxMicsIHsgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLCBmb250U2l6ZTogJzI0cHgnLCBjb2xvcjogJyNmZmZmZmYnLCBmb250U3R5bGU6ICdib2xkJyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjMpO1xuICAgIHRoaXMuZmxvd1BsdXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcrJywgeyBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksIGZvbnRTaXplOiAnMjRweCcsIGNvbG9yOiAnI2ZmZmZmZicsIGZvbnRTdHlsZTogJ2JvbGQnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMyk7XG5cbiAgICB0aGlzLmZsb3dNaW51c1pvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLmFkanVzdEZsb3coLTAuMTIpO1xuICAgICAgdGhpcy5zZngucGxheUZsb3dUaWNrKCh0aGlzLnNpbS5zdGF0ZS5jYXBpbGxhcnlGbG93IC0gMC4zKSAvIDEuMik7XG4gICAgfSk7XG4gICAgdGhpcy5mbG93UGx1c1pvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLmFkanVzdEZsb3coMC4xMik7XG4gICAgICB0aGlzLnNmeC5wbGF5Rmxvd1RpY2soKHRoaXMuc2ltLnN0YXRlLmNhcGlsbGFyeUZsb3cgLSAwLjMpIC8gMS4yKTtcbiAgICB9KTtcblxuICAgIC8vIDMuIFByZXNzdXJlIFZhbHZlIENvbnRyb2xcbiAgICB0aGlzLnZhbHZlQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTYwLCA3Nikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLnZhbHZlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ByZXNzdXJlX3ZhbHZlJykuc2V0RGVwdGgoMjMpO1xuICAgIHRoaXMudmFsdmVUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BSRVNTVVJFIFZBTFZFJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2U2ZmJmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDIzKTtcbiAgICB0aGlzLnZhbHZlU3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUkVBRFkgW1ZdJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzVjZjJmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDIzKTtcblxuICAgIHRoaXMudmFsdmVCdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNpbS50cmlnZ2VyUHJlc3N1cmVWYWx2ZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gNC4gTWVtYnJhbmUgRWZmaWNpZW5jeSAmIE1vbGVjdWxlIExlZ2VuZFxuICAgIHRoaXMubWVtYnJhbmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdNRU1CUkFORSBBUkVBOiAxMDAlJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX01PTk8sXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzhlZThmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5sZWdlbmRPMlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MjVDRiBPMiAgSW5oYWxlIC0+IEJsb29kJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzVjZjJmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLmxlZ2VuZENPMlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MjVDRiBDTzIgIEJsb29kIC0+IEV4aGFsZScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmE5NGQnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwKTtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDI0MDAsIDE2MDAsIDB4MDQwYjE2LCAwLjY0KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA1NjAsIDM5MCwgMHgwOTE5MmIsIDAuOTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHg0MmUwZmYsIDAuODUpO1xuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAtMTM4LCAnY2FtcF9iYWRnZScpLnNldERpc3BsYXlTaXplKDc0LCA3NCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNzIsICdNT1VOVEFJTiBBSVIgUkhZVEhNJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGNvbG9yOiAnI2VmZmNmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBzdHJva2U6ICcjMDQxMjIyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0zNCwgJ0d1aWRlIHlvdXIgSGltYWxheWFuIGNsaW1iZXIgdG8gOCw4NDhtIGJ5IGJhbGFuY2luZyBicmVhdGhpbmcgJiBibG9vZCBmbG93Jywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzhlZTZmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDUwMCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHJ1bGVzID0gW1xuICAgICAgJ1x1MjAyMiBIT0xEIFNQQUNFIC8gRElBUEhSQUdNIHRvIGluaGFsZSBPMiwgUkVMRUFTRSB0byBleGhhbGUgQ08yJyxcbiAgICAgICdcdTIwMjIgVFVORSBCTE9PRCBGTE9XIChcdTIxOTAvXHUyMTkyKSBzbyByZWQgYmxvb2QgY2VsbHMgYWJzb3JiIE8yIGFsb25nIHRoZSBncmFkaWVudCcsXG4gICAgICAnXHUyMDIyIENMSUNLIEZPR0dZIENPMiBCVUJCTEVTIHRvIGNsZWFyIHBvY2tldHMgJiB0b2dnbGUgUFJFU1NVUkUgVkFMVkUgKFYpIGluIHN0b3JtcycsXG4gICAgXS5qb2luKCdcXG4nKTtcblxuICAgIGNvbnN0IHJ1bGVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAzOCwgcnVsZXMsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNkNGVlZjgnLFxuICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgICAgYWxpZ246ICdsZWZ0JyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDQ4NiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMTM0LCAyNjAsIDU0LCAweDBmYTNjNCwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDhlZjdmZiwgMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCBzdGFydFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTM0LCAnU1RBUlQgRVhQRURJVElPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyMwMzE1MjEnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBzdGFydEJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBzdGFydEJ0bi5zZXRGaWxsU3R5bGUoMHgyOGM2ZTgsIDEpKTtcbiAgICBzdGFydEJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHN0YXJ0QnRuLnNldEZpbGxTdHlsZSgweDBmYTNjNCwgMSkpO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLmFkZChbc2NyaW0sIGNhcmQsIGJhZGdlLCB0aXRsZSwgc3VidGl0bGUsIHJ1bGVzVGV4dCwgc3RhcnRCdG4sIHN0YXJ0VGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEVuZE92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5lbmRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3Qgc2NyaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjQwMCwgMTYwMCwgMHgwNDBiMTYsIDAuNzIpLnNldEludGVyYWN0aXZlKCk7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDUyMCwgMzYwLCAweDA5MTkyYiwgMC45NSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDQyZTBmZiwgMC44NSk7XG5cbiAgICB0aGlzLmVuZEJhZGdlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTEyNCwgJ2NhbXBfYmFkZ2UnKS5zZXREaXNwbGF5U2l6ZSg3MCwgNzApO1xuXG4gICAgdGhpcy5lbmRUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTY0LCAnU1VNTUlUIFJFQUNIRUQhJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMzJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDY3MCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZW5kU3VidGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0yOCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyM5ZWU4ZmYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA0NjAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmVuZFN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAzMiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9NT05PLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNlNWY4ZmYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZW5kVGlwVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA4MiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmJlNzAnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA0NTAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZXRyeUJ0biA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDEzMCwgMjMwLCA1MCwgMHgwZmEzYzQsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHg4ZWY3ZmYsIDEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5lbmRCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEzMCwgJ1BMQVkgQUdBSU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjMDMxNTIxJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgcmV0cnlCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gcmV0cnlCdG4uc2V0RmlsbFN0eWxlKDB4MjhjNmU4LCAxKSk7XG4gICAgcmV0cnlCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiByZXRyeUJ0bi5zZXRGaWxsU3R5bGUoMHgwZmEzYzQsIDEpKTtcbiAgICByZXRyeUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVuZENvbnRhaW5lci5hZGQoW1xuICAgICAgc2NyaW0sXG4gICAgICBjYXJkLFxuICAgICAgdGhpcy5lbmRCYWRnZVNwcml0ZSxcbiAgICAgIHRoaXMuZW5kVGl0bGVUZXh0LFxuICAgICAgdGhpcy5lbmRTdWJ0aXRsZVRleHQsXG4gICAgICB0aGlzLmVuZFN0YXRzVGV4dCxcbiAgICAgIHRoaXMuZW5kVGlwVGV4dCxcbiAgICAgIHJldHJ5QnRuLFxuICAgICAgdGhpcy5lbmRCdG5UZXh0LFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoa2IpIHtcbiAgICAgIHRoaXMua2V5U3BhY2UgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICAgIHRoaXMua2V5VXAgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlVQKTtcbiAgICAgIHRoaXMua2V5VyA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyk7XG4gICAgICB0aGlzLmtleUxlZnQgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpO1xuICAgICAgdGhpcy5rZXlSaWdodCA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUklHSFQpO1xuICAgICAgdGhpcy5rZXlBID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKTtcbiAgICAgIHRoaXMua2V5RCA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCk7XG4gICAgICB0aGlzLmtleVYgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlYpO1xuICAgICAgdGhpcy5rZXlFID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKTtcbiAgICAgIHRoaXMua2V5RW50ZXIgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVOVEVSKTtcbiAgICAgIHRoaXMua2V5TSA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTSk7XG4gICAgICB0aGlzLmtleVIgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlIpO1xuXG4gICAgICB0aGlzLmtleVYub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5zaW0udHJpZ2dlclByZXNzdXJlVmFsdmUoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmtleUUub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5zaW0ucG9wTmVhcmVzdEJ1YmJsZSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5TS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNmeC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRDb2xvcihtdXRlZCA/ICcjZmY4YjdiJyA6ICcjOGNmMmZmJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5Ui5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHRoaXMuc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICAgIHRoaXMucmVzdGFydEV4cGVkaXRpb24oKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmtleUVudGVyLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEV4cGVkaXRpb24oKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCB0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgICB0aGlzLnJlc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnNpbS5wb3BOZWFyZXN0QnViYmxlKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5rZXlTcGFjZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFBvaW50ZXIgY2xpY2svdGFwIGFueXdoZXJlIGluIHRoZSBhbHZlb2xhciBjaGFtYmVyIHBvcHMgdHJhcHBlZCBDTzIgYnViYmxlcyFcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNpbS5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICAvLyBDaGVjayB0cmFwcGVkIENPMiBidWJibGVzIGZpcnN0XG4gICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5zaW0uc3RhdGUuYnViYmxlcykge1xuICAgICAgICBpZiAoYi5wb3BwZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLm5vcm1BbHZlb2x1c1RvU2NyZWVuKGIubngsIGIubnkpO1xuICAgICAgICBjb25zdCBoaXRSID0gTWF0aC5tYXgoMzAsIGIucmFkaXVzICsgMTQpO1xuICAgICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHBvcy54O1xuICAgICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHBvcy55O1xuICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gaGl0UiAqIGhpdFIpIHtcbiAgICAgICAgICB0aGlzLnNpbS5wb3BCdWJibGVCeUlkKGIuaWQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RXhwZWRpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2ltLnJlc2V0KHRydWUpO1xuICAgIHRoaXMuc3luY092ZXJsYXlWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5zZngucGxheUNhbXBDaGltZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc3RhcnRFeHBlZGl0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zaW0ucmVzZXQodHJ1ZSk7XG4gICAgdGhpcy5zeW5jT3ZlcmxheVZpc2liaWxpdHkoKTtcbiAgICB0aGlzLnNmeC5wbGF5Q2FtcENoaW1lKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwcml2YXRlIHN5bmNPdmVybGF5VmlzaWJpbGl0eSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY3IgPSB0aGlzLnNpbS5zdGF0ZS5zY3JlZW47XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKHNjciA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5lbmRDb250YWluZXIuc2V0VmlzaWJsZShzY3IgPT09ICd2aWN0b3J5JyB8fCBzY3IgPT09ICdnYW1lb3ZlcicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kT3ZlcmxheSh2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIHRoaXMuc3luY092ZXJsYXlWaXNpYmlsaXR5KCk7XG4gICAgaWYgKHZpY3RvcnkpIHtcbiAgICAgIHRoaXMuZW5kVGl0bGVUZXh0LnNldFRleHQoJ1NVTU1JVCBSRUFDSEVEIFx1MjAxNCA4LDg0OG0hJyk7XG4gICAgICB0aGlzLmVuZFRpdGxlVGV4dC5zZXRDb2xvcignI2ZmZDY3MCcpO1xuICAgICAgdGhpcy5lbmRTdWJ0aXRsZVRleHQuc2V0VGV4dCgnTWFzdGVyZnVsIHJlc3BpcmF0b3J5IHBhY2luZyBjb25xdWVyZWQgdGhlIEhpbWFsYXlhbiBwZWFrIScpO1xuICAgICAgdGhpcy5lbmRUaXBUZXh0LnNldFRleHQoYEhpZ2ggU2NvcmU6ICR7TWF0aC5yb3VuZChzLmhpZ2hTY29yZSl9YCk7XG4gICAgICB0aGlzLmVuZEJ0blRleHQuc2V0VGV4dCgnQ0xJTUIgQUdBSU4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbmRUaXRsZVRleHQuc2V0VGV4dCgnQUxUSVRVREUgU0lDS05FU1MnKTtcbiAgICAgIHRoaXMuZW5kVGl0bGVUZXh0LnNldENvbG9yKCcjZmY2YjdhJyk7XG4gICAgICBjb25zdCByZWFzb25UZXh0ID1cbiAgICAgICAgcy5sb3NzUmVhc29uID09PSAnaHlwb3hpYSdcbiAgICAgICAgICA/ICdCbG9vZCBPMiBzYXR1cmF0aW9uIChTcE8yKSBkcm9wcGVkIGNyaXRpY2FsbHkgbG93LidcbiAgICAgICAgICA6ICdDYXJib24gZGlveGlkZSAoQ08yKSBidWlsdCB1cCB0byB0b3hpYyBsZXZlbHMgaW4gdGhlIGJsb29kLic7XG4gICAgICB0aGlzLmVuZFN1YnRpdGxlVGV4dC5zZXRUZXh0KHJlYXNvblRleHQpO1xuICAgICAgY29uc3QgdGlwVGV4dCA9XG4gICAgICAgIHMubG9zc1JlYXNvbiA9PT0gJ2h5cG94aWEnXG4gICAgICAgICAgPyAnVGlwOiBIb2xkIERpYXBocmFnbSBkZWVwbHkgdG8gZHJhdyBPMiBpbiAmIGtlZXAgQmxvb2QgRmxvdyBuZWFyIHRoZSBvcHRpbWFsIG1hcmtlci4nXG4gICAgICAgICAgOiAnVGlwOiBSZWxlYXNlIERpYXBocmFnbSBmdWxseSB0byBleGhhbGUgQ08yLCBwb3AgZm9nZ3kgQ08yIGJ1YmJsZXMsIGFuZCB1c2UgdGhlIFByZXNzdXJlIFZhbHZlISc7XG4gICAgICB0aGlzLmVuZFRpcFRleHQuc2V0VGV4dCh0aXBUZXh0KTtcbiAgICAgIHRoaXMuZW5kQnRuVGV4dC5zZXRUZXh0KCdUUlkgQUdBSU4nKTtcbiAgICB9XG5cbiAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcihzLnRpbWUgLyA2MCk7XG4gICAgY29uc3Qgc2VjcyA9IE1hdGguZmxvb3Iocy50aW1lICUgNjApXG4gICAgICAudG9TdHJpbmcoKVxuICAgICAgLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgdGhpcy5lbmRTdGF0c1RleHQuc2V0VGV4dChcbiAgICAgIGBBTFRJVFVERTogJHtNYXRoLnJvdW5kKHMuYWx0aXR1ZGUpfW0gICBcdTIwMjIgICBUSU1FOiAke21pbnN9OiR7c2Vjc31cXG5TQ09SRTogJHtNYXRoLnJvdW5kKHMuc2NvcmUpfSAgIFx1MjAyMiAgIEFWRyBTcE8yOiAke01hdGgucm91bmQocy5wZWFrU3BPMkF2Zyl9JSAgIFx1MjAyMiAgIENPMiBDTEVBUkVEOiAke3MuYnViYmxlc1BvcHBlZH1gLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDQ2MDtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgICBjb25zdCB0b3BCYXJIID0gY29tcGFjdCA/IDUyIDogNjY7XG5cbiAgICBjb25zdCBzaWRlVyA9IGNsYW1wKE1hdGgucm91bmQodyAqIChjb21wYWN0ID8gMC4yNCA6IDAuMjE1KSksIGNvbXBhY3QgPyAxNjggOiAyMTAsIDI2NSk7XG4gICAgY29uc3QgbGVmdFggPSBwYWQ7XG4gICAgY29uc3QgcmlnaHRYID0gdyAtIHBhZCAtIHNpZGVXO1xuXG4gICAgY29uc3QgY2VudGVyTGVmdCA9IGxlZnRYICsgc2lkZVcgKyBwYWQ7XG4gICAgY29uc3QgY2VudGVyUmlnaHQgPSByaWdodFggLSBwYWQ7XG4gICAgY29uc3QgY2VudGVyVyA9IE1hdGgubWF4KDE4MCwgY2VudGVyUmlnaHQgLSBjZW50ZXJMZWZ0KTtcbiAgICBjb25zdCBjaGFtYmVyQ3ggPSBjZW50ZXJMZWZ0ICsgY2VudGVyVyAqIDAuNTtcbiAgICBjb25zdCBhdmFpbEggPSBoIC0gdG9wQmFySCAtIChjb21wYWN0ID8gNTYgOiA3NCk7XG4gICAgY29uc3QgY2hhbWJlckN5ID0gdG9wQmFySCArIChjb21wYWN0ID8gMzggOiA0OCkgKyBhdmFpbEggKiAwLjQzO1xuICAgIGNvbnN0IHNhY1JhZGl1cyA9IGNsYW1wKE1hdGgubWluKGNlbnRlclcgKiAwLjM0LCBhdmFpbEggKiAwLjI4KSwgNjQsIDE1Mik7XG4gICAgY29uc3QgY2FwWSA9IGNoYW1iZXJDeSArIHNhY1JhZGl1cyAqIDEuMDY7XG4gICAgY29uc3QgZGlhcGhyYWdtWSA9IE1hdGgubWluKGggLSAoY29tcGFjdCA/IDI2IDogNDIpLCBjYXBZICsgKGNvbXBhY3QgPyA0MiA6IDYyKSk7XG5cbiAgICB0aGlzLkwgPSB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIGNvbXBhY3QsXG4gICAgICB0b3BCYXJILFxuICAgICAgbGVmdFgsXG4gICAgICBsZWZ0Vzogc2lkZVcsXG4gICAgICByaWdodFgsXG4gICAgICByaWdodFc6IHNpZGVXLFxuICAgICAgY2hhbWJlckN4LFxuICAgICAgY2hhbWJlckN5LFxuICAgICAgc2FjUmFkaXVzLFxuICAgICAgY2FwWSxcbiAgICAgIGRpYXBocmFnbVksXG4gICAgfTtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXIgZml0XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuYmdEaW0uc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIFRvcCBIVUQgcG9zaXRpb25pbmdcbiAgICBjb25zdCBiYWRnZVNpemUgPSBjb21wYWN0ID8gMzYgOiA0NjtcbiAgICB0aGlzLmNhbXBCYWRnZVNwcml0ZS5zZXRQb3NpdGlvbihwYWQgKyBiYWRnZVNpemUgKiAwLjUgKyA0LCB0b3BCYXJIICogMC41KS5zZXREaXNwbGF5U2l6ZShiYWRnZVNpemUsIGJhZGdlU2l6ZSk7XG4gICAgdGhpcy5hbHRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24ocGFkICsgYmFkZ2VTaXplICsgMTIsIGNvbXBhY3QgPyA4IDogMTEpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNnB4JyA6ICcyMXB4Jyk7XG4gICAgdGhpcy5jYW1wTmFtZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihwYWQgKyBiYWRnZVNpemUgKyAxMiwgY29tcGFjdCA/IDI5IDogMzcpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG5cbiAgICB0aGlzLm11dGVCdG5CZy5zZXRQb3NpdGlvbih3IC0gcGFkIC0gMjQsIHRvcEJhckggKiAwLjUpLnNldFNpemUoNDQsIGNvbXBhY3QgPyAzNCA6IDM4KTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFBvc2l0aW9uKHcgLSBwYWQgLSAyNCwgdG9wQmFySCAqIDAuNSk7XG4gICAgdGhpcy5zY29yZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih3IC0gcGFkIC0gNTYsIHRvcEJhckggKiAwLjUpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG5cbiAgICAvLyBDYW1wIGxhYmVscyBhbG9uZyB0b3AgcHJvZ3Jlc3MgcmFpbFxuICAgIGNvbnN0IHRyYWNrU3RhcnQgPSBwYWQgKyAoY29tcGFjdCA/IDE0OCA6IDE5Nik7XG4gICAgY29uc3QgdHJhY2tFbmQgPSB3IC0gcGFkIC0gKGNvbXBhY3QgPyAxNTYgOiAyMTApO1xuICAgIGNvbnN0IHRyYWNrWSA9IGNvbXBhY3QgPyAyMiA6IDI4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQ0FNUFMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSAoQ0FNUFNbaV0uYWx0aXR1ZGUgLSBTVEFSVF9BTFRJVFVERSkgLyAoU1VNTUlUX0FMVElUVURFIC0gU1RBUlRfQUxUSVRVREUpO1xuICAgICAgY29uc3QgeCA9IHRyYWNrU3RhcnQgKyB0ICogTWF0aC5tYXgoODAsIHRyYWNrRW5kIC0gdHJhY2tTdGFydCk7XG4gICAgICB0aGlzLmNhbXBMYWJlbFRleHRzW2ldLnNldFBvc2l0aW9uKHgsIHRyYWNrWSArIChjb21wYWN0ID8gMTIgOiAxNSkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuICAgIH1cblxuICAgIC8vIFdlYXRoZXIgcGlsbFxuICAgIHRoaXMud2VhdGhlclBpbGxUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSwgdG9wQmFySCArIChjb21wYWN0ID8gMTYgOiAyMikpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG5cbiAgICAvLyBMZWZ0IFRlbGVtZXRyeSBQYW5lbCBsYXlvdXRcbiAgICBjb25zdCBwYW5lbFRvcCA9IHRvcEJhckggKyAoY29tcGFjdCA/IDM0IDogNDQpO1xuICAgIGNvbnN0IHBhbmVsSCA9IGggLSBwYW5lbFRvcCAtIChjb21wYWN0ID8gMTYgOiAyOCk7XG4gICAgY29uc3QgbHggPSBsZWZ0WCArIDEyO1xuICAgIGNvbnN0IGxSaWdodCA9IGxlZnRYICsgc2lkZVcgLSAxMjtcbiAgICBjb25zdCByb3dHYXAgPSBwYW5lbEggLyA0LjI7XG5cbiAgICB0aGlzLnNwbzJMYWJlbFRleHQuc2V0UG9zaXRpb24obHgsIHBhbmVsVG9wICsgMTIpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpO1xuICAgIHRoaXMuc3BvMlZhbHVlVGV4dC5zZXRQb3NpdGlvbihsUmlnaHQsIHBhbmVsVG9wICsgNikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxN3B4JyA6ICcyMXB4Jyk7XG5cbiAgICB0aGlzLmNvMkxhYmVsVGV4dC5zZXRQb3NpdGlvbihseCwgcGFuZWxUb3AgKyAxMiArIHJvd0dhcCkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgdGhpcy5jbzJWYWx1ZVRleHQuc2V0UG9zaXRpb24obFJpZ2h0LCBwYW5lbFRvcCArIDYgKyByb3dHYXApLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTdweCcgOiAnMjFweCcpO1xuXG4gICAgdGhpcy5wcmVzc0xhYmVsVGV4dC5zZXRQb3NpdGlvbihseCwgcGFuZWxUb3AgKyAxMiArIHJvd0dhcCAqIDIpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpO1xuICAgIHRoaXMucHJlc3NWYWx1ZVRleHQuc2V0UG9zaXRpb24obFJpZ2h0LCBwYW5lbFRvcCArIDEwICsgcm93R2FwICogMikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG5cbiAgICB0aGlzLmdyYWRMYWJlbFRleHQuc2V0UG9zaXRpb24obHgsIHBhbmVsVG9wICsgMTAgKyByb3dHYXAgKiAzKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKTtcbiAgICB0aGlzLmdyYWRWYWx1ZVRleHQuc2V0UG9zaXRpb24obHgsIHBhbmVsVG9wICsgMjggKyByb3dHYXAgKiAzKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcblxuICAgIHRoaXMucmh5dGhtQmFkZ2VUZXh0XG4gICAgICAuc2V0UG9zaXRpb24obGVmdFggKyBzaWRlVyAqIDAuNSwgcGFuZWxUb3AgKyBwYW5lbEggLSAoY29tcGFjdCA/IDE0IDogMjApKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgLy8gUmlnaHQgQ29udHJvbCBEZWNrIGxheW91dFxuICAgIGNvbnN0IHJDeCA9IHJpZ2h0WCArIHNpZGVXICogMC41O1xuICAgIGNvbnN0IGRpYXBoSCA9IGNvbXBhY3QgPyA2NCA6IDg0O1xuICAgIGNvbnN0IGRpYXBoWSA9IHBhbmVsVG9wICsgZGlhcGhIICogMC41ICsgODtcbiAgICB0aGlzLmRpYXBoQnRuWm9uZS5zZXRQb3NpdGlvbihyQ3gsIGRpYXBoWSkuc2V0U2l6ZShzaWRlVyAtIDE4LCBkaWFwaEgpO1xuICAgIHRoaXMuZGlhcGhCdG5UZXh0LnNldFBvc2l0aW9uKHJDeCwgZGlhcGhZIC0gKGNvbXBhY3QgPyA4IDogMTEpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKTtcbiAgICB0aGlzLmRpYXBoU3ViVGV4dC5zZXRQb3NpdGlvbihyQ3gsIGRpYXBoWSArIChjb21wYWN0ID8gMTEgOiAxNCkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpO1xuXG4gICAgY29uc3QgZmxvd1RvcCA9IHBhbmVsVG9wICsgZGlhcGhIICsgKGNvbXBhY3QgPyAxOCA6IDI2KTtcbiAgICBjb25zdCBmbG93SCA9IGNvbXBhY3QgPyA4NCA6IDExMjtcbiAgICB0aGlzLmZsb3dUaXRsZVRleHQuc2V0UG9zaXRpb24ockN4LCBmbG93VG9wICsgNikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgdGhpcy5mbG93VmFsVGV4dC5zZXRQb3NpdGlvbihyQ3gsIGZsb3dUb3AgKyAoY29tcGFjdCA/IDIyIDogMjYpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKTtcbiAgICBjb25zdCBidG5ZID0gZmxvd1RvcCArIGZsb3dIIC0gKGNvbXBhY3QgPyAyNCA6IDMwKTtcbiAgICBjb25zdCBidG5XID0gTWF0aC5tYXgoNDQsIE1hdGgucm91bmQoKHNpZGVXIC0gMzYpICogMC40MikpO1xuICAgIHRoaXMuZmxvd01pbnVzWm9uZS5zZXRQb3NpdGlvbihyaWdodFggKyAxMiArIGJ0blcgKiAwLjUsIGJ0blkpLnNldFNpemUoYnRuVywgNDApO1xuICAgIHRoaXMuZmxvd1BsdXNab25lLnNldFBvc2l0aW9uKHJpZ2h0WCArIHNpZGVXIC0gMTIgLSBidG5XICogMC41LCBidG5ZKS5zZXRTaXplKGJ0blcsIDQwKTtcbiAgICB0aGlzLmZsb3dNaW51c1RleHQuc2V0UG9zaXRpb24ocmlnaHRYICsgMTIgKyBidG5XICogMC41LCBidG5ZKTtcbiAgICB0aGlzLmZsb3dQbHVzVGV4dC5zZXRQb3NpdGlvbihyaWdodFggKyBzaWRlVyAtIDEyIC0gYnRuVyAqIDAuNSwgYnRuWSk7XG5cbiAgICBjb25zdCB2YWx2ZVRvcCA9IGZsb3dUb3AgKyBmbG93SCArIChjb21wYWN0ID8gMTIgOiAxOCk7XG4gICAgY29uc3QgdmFsdmVIID0gTWF0aC5taW4oY29tcGFjdCA/IDY0IDogODIsIHBhbmVsVG9wICsgcGFuZWxIIC0gdmFsdmVUb3AgLSA4KTtcbiAgICBjb25zdCB2YWx2ZUN5ID0gdmFsdmVUb3AgKyB2YWx2ZUggKiAwLjU7XG4gICAgdGhpcy52YWx2ZUJ0blpvbmUuc2V0UG9zaXRpb24ockN4LCB2YWx2ZUN5KS5zZXRTaXplKHNpZGVXIC0gMTgsIE1hdGgubWF4KDQ4LCB2YWx2ZUgpKTtcbiAgICBjb25zdCB2SWNvblNpemUgPSBjb21wYWN0ID8gMzggOiA0ODtcbiAgICB0aGlzLnZhbHZlU3ByaXRlLnNldFBvc2l0aW9uKHJpZ2h0WCArIDE0ICsgdkljb25TaXplICogMC41LCB2YWx2ZUN5KS5zZXREaXNwbGF5U2l6ZSh2SWNvblNpemUsIHZJY29uU2l6ZSk7XG4gICAgdGhpcy52YWx2ZVRpdGxlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCArIDIwICsgdkljb25TaXplLCB2YWx2ZUN5IC0gOSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLnZhbHZlU3RhdHVzVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCArIDIwICsgdkljb25TaXplLCB2YWx2ZUN5ICsgMTApXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG5cbiAgICAvLyA0LiBNZW1icmFuZSBFZmZpY2llbmN5ICYgTW9sZWN1bGUgTGVnZW5kIChzaG93biB3aGVuIHZlcnRpY2FsIHJvb20gcGVybWl0cylcbiAgICBjb25zdCBsZWdlbmRUb3AgPSB2YWx2ZVRvcCArIHZhbHZlSCArIChjb21wYWN0ID8gMTAgOiAxOCk7XG4gICAgY29uc3QgaGFzTGVnZW5kUm9vbSA9IHBhbmVsVG9wICsgcGFuZWxIIC0gbGVnZW5kVG9wID49IDU4O1xuICAgIHRoaXMubWVtYnJhbmVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24ockN4LCBsZWdlbmRUb3ApXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JylcbiAgICAgIC5zZXRWaXNpYmxlKGhhc0xlZ2VuZFJvb20pO1xuICAgIHRoaXMubGVnZW5kTzJUZXh0XG4gICAgICAuc2V0UG9zaXRpb24ocmlnaHRYICsgMTYsIGxlZ2VuZFRvcCArIChjb21wYWN0ID8gMTggOiAyNCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRWaXNpYmxlKGhhc0xlZ2VuZFJvb20pO1xuICAgIHRoaXMubGVnZW5kQ08yVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHJpZ2h0WCArIDE2LCBsZWdlbmRUb3AgKyAoY29tcGFjdCA/IDM2IDogNDYpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpXG4gICAgICAuc2V0VmlzaWJsZShoYXNMZWdlbmRSb29tKTtcblxuICAgIC8vIENlbnRlciBtaWNyby1sYWJlbHNcbiAgICB0aGlzLmFpcndheUxhYmVsLnNldFBvc2l0aW9uKGNoYW1iZXJDeCwgY2hhbWJlckN5IC0gc2FjUmFkaXVzICogMS40KTtcbiAgICB0aGlzLmNhcGlsbGFyeUxhYmVsLnNldFBvc2l0aW9uKGNoYW1iZXJDeCwgY2FwWSArIChjb21wYWN0ID8gMjAgOiAyNSkpO1xuICAgIHRoaXMuZGlhcGhyYWdtTGFiZWwuc2V0UG9zaXRpb24oY2hhbWJlckN4LCBkaWFwaHJhZ21ZICsgKGNvbXBhY3QgPyAxNCA6IDE4KSk7XG5cbiAgICBjb25zdCBoaW50ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgID8gJ0hPTEQgRElBUEhSQUdNIHRvIGJyZWF0aGUgIFx1MjAyMiAgVEFQIENPMiBidWJibGVzICBcdTIwMjIgIFRVTkUgQkxPT0QgRkxPVydcbiAgICAgIDogJ1NQQUNFIC8gXHUyMTkxIDogSG9sZCB0byBJbmhhbGUgIFx1MjAyMiAgXHUyMTkwIC8gXHUyMTkyIDogQmxvb2QgRmxvdyAgXHUyMDIyICBWIDogUHJlc3N1cmUgVmFsdmUgIFx1MjAyMiAgQ0xJQ0sgOiBQb3AgQ08yJztcbiAgICB0aGlzLmZvb3RlckhpbnRUZXh0XG4gICAgICAuc2V0VGV4dChoaW50KVxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggLSAoY29tcGFjdCA/IDEwIDogMTQpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0VmlzaWJsZShoID4gMzYwKTtcblxuICAgIC8vIE92ZXJsYXlzIGNlbnRlcmVkICYgc2NhbGVkIHNtb290aGx5IGZvciBjb21wYWN0IHNjcmVlbnNcbiAgICBjb25zdCBvdmVybGF5U2NhbGUgPSBNYXRoLm1pbigxLCAodyAtIDMyKSAvIDU4MCwgKGggLSAyNCkgLyA0MTApO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUob3ZlcmxheVNjYWxlKTtcbiAgICB0aGlzLmVuZENvbnRhaW5lci5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShvdmVybGF5U2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBub3JtQWx2ZW9sdXNUb1NjcmVlbihueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBzY2FsZSA9IDAuODYgKyB0aGlzLnNpbS5zdGF0ZS5sdW5nVm9sdW1lICogMC4yODtcbiAgICBjb25zdCByID0gdGhpcy5MLnNhY1JhZGl1cyAqIHNjYWxlO1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLkwuY2hhbWJlckN4ICsgbnggKiByLFxuICAgICAgeTogdGhpcy5MLmNoYW1iZXJDeSArIG55ICogciAqIDAuODUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q2FwaWxsYXJ5UG9pbnQodDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgbng6IG51bWJlcjsgbnk6IG51bWJlciB9IHtcbiAgICBjb25zdCBzcGFuID0gdGhpcy5MLnNhY1JhZGl1cyAqIDEuNjU7XG4gICAgY29uc3QgeCA9IGxlcnAodGhpcy5MLmNoYW1iZXJDeCAtIHNwYW4sIHRoaXMuTC5jaGFtYmVyQ3ggKyBzcGFuLCB0KTtcbiAgICAvLyBHZW50bGUgY3JhZGxlIGN1cnZlIHdyYXBwaW5nIGJlbG93IHRoZSBhbHZlb2x1c1xuICAgIGNvbnN0IGN1cnZlID0gTWF0aC5zaW4odCAqIE1hdGguUEkpO1xuICAgIGNvbnN0IHkgPSB0aGlzLkwuY2FwWSAtIGN1cnZlICogKHRoaXMuTC5zYWNSYWRpdXMgKiAwLjI0KTtcbiAgICByZXR1cm4geyB4LCB5LCBueDogMCwgbnk6IDEgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Qb3B1cCh4OiBudW1iZXIsIHk6IG51bWJlciwgbXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBzdHJva2U6ICcjMDQwZDFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHsgdGV4dDogdHh0LCB2eTogLTM0LCBsaWZlOiAxLjE1LCBtYXhMaWZlOiAxLjE1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA5NTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCxcbiAgICAgICAgcmFkaXVzOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGxpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgbWF4TGlmZTogMC43LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUVmZmVjdHMoZHQpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG5cbiAgICB0aGlzLnBvbGxDb250aW51b3VzSW5wdXRzKGR0KTtcbiAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUVmZmVjdHMoZHQpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxDb250aW51b3VzSW5wdXRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIEtleWJvYXJkICsgcG9pbnRlciBkaWFwaHJhZ21cbiAgICBsZXQgaG9sZERpYXBocmFnbSA9IHRoaXMucG9pbnRlckhvbGRpbmdEaWFwaHJhZ207XG4gICAgaWYgKHRoaXMua2V5U3BhY2U/LmlzRG93biB8fCB0aGlzLmtleVVwPy5pc0Rvd24gfHwgdGhpcy5rZXlXPy5pc0Rvd24pIHtcbiAgICAgIGhvbGREaWFwaHJhZ20gPSB0cnVlO1xuICAgIH1cblxuICAgIC8vIEtleWJvYXJkIGNhcGlsbGFyeSBmbG93XG4gICAgbGV0IGZsb3dEaXIgPSAwO1xuICAgIGlmICh0aGlzLmtleUxlZnQ/LmlzRG93biB8fCB0aGlzLmtleUE/LmlzRG93bikgZmxvd0RpciAtPSAxO1xuICAgIGlmICh0aGlzLmtleVJpZ2h0Py5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIGZsb3dEaXIgKz0gMTtcblxuICAgIC8vIEhhcmR3YXJlIEdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSB0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbN10/LnByZXNzZWQpIGhvbGREaWFwaHJhZ20gPSB0cnVlO1xuICAgICAgY29uc3QgYXhpc1ggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgaWYgKGF4aXNYIDwgLTAuMjUgfHwgcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSBmbG93RGlyIC09IDE7XG4gICAgICBpZiAoYXhpc1ggPiAwLjI1IHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkgZmxvd0RpciArPSAxO1xuICAgICAgY29uc3QgdmFsdmVQcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCk7XG4gICAgICBpZiAodmFsdmVQcmVzc2VkICYmICF0aGlzLmdhbWVwYWRQcmV2VmFsdmUpIHtcbiAgICAgICAgdGhpcy5zaW0udHJpZ2dlclByZXNzdXJlVmFsdmUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ2FtZXBhZFByZXZWYWx2ZSA9IHZhbHZlUHJlc3NlZDtcbiAgICAgIGNvbnN0IHBvcFByZXNzZWQgPSBCb29sZWFuKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKTtcbiAgICAgIGlmIChwb3BQcmVzc2VkICYmICF0aGlzLmdhbWVwYWRQcmV2UG9wKSB7XG4gICAgICAgIHRoaXMuc2ltLnBvcE5lYXJlc3RCdWJibGUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ2FtZXBhZFByZXZQb3AgPSBwb3BQcmVzc2VkO1xuICAgIH1cblxuICAgIHRoaXMuc2ltLnNldERpYXBocmFnbShob2xkRGlhcGhyYWdtKTtcblxuICAgIGlmIChmbG93RGlyICE9PSAwKSB7XG4gICAgICB0aGlzLnNpbS5hZGp1c3RGbG93KGZsb3dEaXIgKiAwLjcyICogZHQpO1xuICAgICAgdGhpcy5mbG93VGlja0Nvb2xkb3duIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZmxvd1RpY2tDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmxvd1RpY2tDb29sZG93biA9IDAuMTQ7XG4gICAgICAgIHRoaXMuc2Z4LnBsYXlGbG93VGljaygodGhpcy5zaW0uc3RhdGUuY2FwaWxsYXJ5RmxvdyAtIDAuMykgLyAxLjIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gRmxvYXRpbmcgcG9wdXBzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9wdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wb3B1cHNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBwLnRleHQueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnRleHQuc2V0QWxwaGEoY2xhbXAocC5saWZlIC8gcC5tYXhMaWZlLCAwLCAxKSk7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgcC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3B1cHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHB0LmxpZmUgLT0gZHQ7XG4gICAgICBwdC54ICs9IHB0LnZ4ICogZHQ7XG4gICAgICBwdC55ICs9IHB0LnZ5ICogZHQ7XG4gICAgICBwdC52eCAqPSAwLjk0O1xuICAgICAgcHQudnkgKj0gMC45NDtcbiAgICAgIGlmIChwdC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFdlYXRoZXIgZmxha2VzXG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IHNwZWVkTXVsdCA9XG4gICAgICBzLndlYXRoZXIgPT09ICdibGl6emFyZCcgPyAyLjggOiBzLndlYXRoZXIgPT09ICd3aW5kX2d1c3QnID8gMy40IDogcy53ZWF0aGVyID09PSAncm9ja3NsaWRlJyA/IDEuOCA6IDAuNDU7XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxha2VzKSB7XG4gICAgICBmLnggKz0gZi52eCAqIHNwZWVkTXVsdCAqIGR0O1xuICAgICAgZi55ICs9IGYudnkgKiAocy53ZWF0aGVyID09PSAnd2luZF9ndXN0JyA/IDAuNCA6IHNwZWVkTXVsdCAqIDAuNjUpICogZHQ7XG4gICAgICBpZiAoZi54IDwgLTAuMDUpIGYueCArPSAxLjE7XG4gICAgICBpZiAoZi55ID4gMS4wNSkge1xuICAgICAgICBmLnkgPSAtMC4wNTtcbiAgICAgICAgZi54ID0gTWF0aC5yYW5kb20oKSAqIDEuMTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBWYWx2ZSB3aGVlbCBhbmltYXRpb25cbiAgICBpZiAocy52YWx2ZUFjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy52YWx2ZVNwaW5BbmdsZSArPSBkdCAqIDQuNTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52YWx2ZVNwaW5BbmdsZSA9IGxlcnAodGhpcy52YWx2ZVNwaW5BbmdsZSwgMCwgZHQgKiAzKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcm9ja3NsaWRlIGNhbWVyYSB0cmVtb3JcbiAgICBpZiAocy53ZWF0aGVyID09PSAncm9ja3NsaWRlJyAmJiBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZXIgPSBNYXRoLm1heCh0aGlzLnNoYWtlVGltZXIsIDAuMTUpO1xuICAgICAgdGhpcy5zaGFrZU1hZyA9IDIuNSAqIHMud2VhdGhlckludGVuc2l0eTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2hha2VUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IG94ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5zaGFrZU1hZyAqIDI7XG4gICAgICBjb25zdCBveSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMuc2hha2VNYWcgKiAyO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0U2Nyb2xsKG94LCBveSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFNjcm9sbCgwLCAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlclRvcEh1ZCgpO1xuICAgIHRoaXMucmVuZGVyQ2VudGVyQ2hhbWJlcigpO1xuICAgIHRoaXMucmVuZGVyRW50aXRpZXMoKTtcbiAgICB0aGlzLnJlbmRlckxlZnRUZWxlbWV0cnkoKTtcbiAgICB0aGlzLnJlbmRlclJpZ2h0Q29udHJvbHMoKTtcbiAgICB0aGlzLnJlbmRlcldlYXRoZXJBbmRWaWduZXR0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUb3BIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IHsgdywgdG9wQmFySCwgY29tcGFjdCB9ID0gdGhpcy5MO1xuICAgIGNvbnN0IHBhZCA9IGNvbXBhY3QgPyAxMCA6IDE2O1xuXG4gICAgY29uc3QgZyA9IHRoaXMudG9wSHVkR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIEhlYWRlciBwbGF0ZVxuICAgIGcuZmlsbFN0eWxlKDB4MDcxNTI2LCAwLjg2KTtcbiAgICBnLmZpbGxSZWN0KDAsIDAsIHcsIHRvcEJhckgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgyZmI5ZGMsIDAuNDUpO1xuICAgIGcubGluZUJldHdlZW4oMCwgdG9wQmFySCwgdywgdG9wQmFySCk7XG5cbiAgICAvLyBFbGV2YXRpb24gdGV4dFxuICAgIHRoaXMuYWx0VGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQocy5hbHRpdHVkZSkudG9Mb2NhbGVTdHJpbmcoKX1tYCk7XG4gICAgdGhpcy5jYW1wTmFtZVRleHQuc2V0VGV4dChDQU1QU1tzLmNhbXBJbmRleF0ubmFtZS50b1VwcGVyQ2FzZSgpKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke01hdGgucm91bmQocy5zY29yZSl9YCk7XG5cbiAgICAvLyBDbGltYiBwcm9ncmVzcyByYWlsXG4gICAgY29uc3QgdHJhY2tTdGFydCA9IHBhZCArIChjb21wYWN0ID8gMTQ4IDogMTk2KTtcbiAgICBjb25zdCB0cmFja0VuZCA9IHcgLSBwYWQgLSAoY29tcGFjdCA/IDE1NiA6IDIxMCk7XG4gICAgY29uc3QgdHJhY2tXID0gTWF0aC5tYXgoODAsIHRyYWNrRW5kIC0gdHJhY2tTdGFydCk7XG4gICAgY29uc3QgdHJhY2tZID0gY29tcGFjdCA/IDIyIDogMjg7XG4gICAgY29uc3QgcHJvZyA9IHRoaXMuc2ltLmdldEFsdGl0dWRlUHJvZ3Jlc3MoKTtcblxuICAgIGcuZmlsbFN0eWxlKDB4MTMyYzQ1LCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0cmFja1N0YXJ0LCB0cmFja1kgLSA0LCB0cmFja1csIDgsIDQpO1xuXG4gICAgLy8gQ3lhbiBwcm9ncmVzcyBmaWxsXG4gICAgZy5maWxsU3R5bGUoMHgzOGU4ZmYsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRyYWNrU3RhcnQsIHRyYWNrWSAtIDQsIE1hdGgubWF4KDYsIHRyYWNrVyAqIHByb2cpLCA4LCA0KTtcblxuICAgIC8vIENhbXAgbWlsZXN0b25lIG1hcmtlcnNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IENBTVBTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gKENBTVBTW2ldLmFsdGl0dWRlIC0gU1RBUlRfQUxUSVRVREUpIC8gKFNVTU1JVF9BTFRJVFVERSAtIFNUQVJUX0FMVElUVURFKTtcbiAgICAgIGNvbnN0IG14ID0gdHJhY2tTdGFydCArIHQgKiB0cmFja1c7XG4gICAgICBjb25zdCByZWFjaGVkID0gcy5hbHRpdHVkZSA+PSBDQU1QU1tpXS5hbHRpdHVkZTtcbiAgICAgIGcuZmlsbFN0eWxlKHJlYWNoZWQgPyAweGZmZDE2NiA6IDB4Mjg0ZTZlLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShteCwgdHJhY2tZLCByZWFjaGVkID8gNS41IDogNCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIHJlYWNoZWQgPyAweGZmZjNjNCA6IDB4NWFhNmM5LCAxKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKG14LCB0cmFja1ksIHJlYWNoZWQgPyA1LjUgOiA0KTtcbiAgICAgIHRoaXMuY2FtcExhYmVsVGV4dHNbaV0uc2V0Q29sb3IocmVhY2hlZCA/ICcjZmZlMDgyJyA6ICcjN2VhOGJmJyk7XG4gICAgfVxuXG4gICAgLy8gTW91bnRhaW5lZXIgc3ByaXRlIGNsaW1iaW5nIGFsb25nIHJhaWxcbiAgICBjb25zdCBjbGltYmVyWCA9IHRyYWNrU3RhcnQgKyBwcm9nICogdHJhY2tXO1xuICAgIGNvbnN0IGJvYiA9IHMuc2NyZWVuID09PSAncGxheWluZycgPyBNYXRoLnNpbihzLnRpbWUgKiA3KSAqIDEuNSA6IDA7XG4gICAgY29uc3QgbVNpemUgPSBjb21wYWN0ID8gMjQgOiAzMjtcbiAgICB0aGlzLm1vdW50YWluZWVyU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oY2xpbWJlclgsIHRyYWNrWSAtIChjb21wYWN0ID8gNCA6IDYpICsgYm9iKVxuICAgICAgLnNldERpc3BsYXlTaXplKG1TaXplLCBtU2l6ZSk7XG5cbiAgICAvLyBXZWF0aGVyIEFsZXJ0IFBpbGxcbiAgICBjb25zdCB3ZyA9IHRoaXMud2VhdGhlclBpbGxCZztcbiAgICB3Zy5jbGVhcigpO1xuICAgIGNvbnN0IGlzSGF6YXJkID0gcy53ZWF0aGVyICE9PSAnY2xlYXInO1xuICAgIGNvbnN0IGFtYmllbnRPMiA9IE1hdGgucm91bmQodGhpcy5zaW0uZ2V0QW1iaWVudE8yKCkpO1xuICAgIGNvbnN0IHBpbGxTdHIgPSBpc0hhemFyZFxuICAgICAgPyBgXHUyNkEwICR7cy53ZWF0aGVyTGFiZWx9ICgke01hdGguY2VpbChzLndlYXRoZXJUaW1lcil9cylgXG4gICAgICA6IGBDTEVBUiBTS0lFUyAgXHUyMDIyICBBTUJJRU5UIE8yICR7YW1iaWVudE8yfSBtbUhnYDtcbiAgICB0aGlzLndlYXRoZXJQaWxsVGV4dC5zZXRUZXh0KHBpbGxTdHIpO1xuICAgIHRoaXMud2VhdGhlclBpbGxUZXh0LnNldENvbG9yKGlzSGF6YXJkID8gJyNmZmQ2ODUnIDogJyNiY2VlZmYnKTtcblxuICAgIGNvbnN0IHBpbGxXID0gTWF0aC5taW4odyAtIDQwLCB0aGlzLndlYXRoZXJQaWxsVGV4dC53aWR0aCArIDI4KTtcbiAgICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyAyMiA6IDI2O1xuICAgIGNvbnN0IHBpbGxZID0gdG9wQmFySCArIChjb21wYWN0ID8gMTYgOiAyMik7XG4gICAgd2cuZmlsbFN0eWxlKGlzSGF6YXJkID8gMHg0YTFkMTAgOiAweDA5MWQzMywgaXNIYXphcmQgPyAwLjkyIDogMC44Mik7XG4gICAgd2cuZmlsbFJvdW5kZWRSZWN0KHcgKiAwLjUgLSBwaWxsVyAqIDAuNSwgcGlsbFkgLSBwaWxsSCAqIDAuNSwgcGlsbFcsIHBpbGxILCAxMik7XG4gICAgd2cubGluZVN0eWxlKDEuNSwgaXNIYXphcmQgPyAweGZmOWUzZCA6IDB4MzZiZmUwLCBpc0hhemFyZCA/IDAuOTUgOiAwLjUpO1xuICAgIHdnLnN0cm9rZVJvdW5kZWRSZWN0KHcgKiAwLjUgLSBwaWxsVyAqIDAuNSwgcGlsbFkgLSBwaWxsSCAqIDAuNSwgcGlsbFcsIHBpbGxILCAxMik7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNlbnRlckNoYW1iZXIoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltLnN0YXRlO1xuICAgIGNvbnN0IHsgY2hhbWJlckN4LCBjaGFtYmVyQ3ksIHNhY1JhZGl1cywgY2FwWSwgZGlhcGhyYWdtWSB9ID0gdGhpcy5MO1xuICAgIGNvbnN0IGcgPSB0aGlzLmNoYW1iZXJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgZXhwYW5kID0gMC44NiArIHMubHVuZ1ZvbHVtZSAqIDAuMjg7XG4gICAgY29uc3QgZHluUiA9IHNhY1JhZGl1cyAqIGV4cGFuZDtcblxuICAgIC8vIE91dGVyIGF0bW9zcGhlcmljIGJyZWF0aGluZyBnbG93IGhhbG9cbiAgICBjb25zdCBnbG93QWxwaGEgPSAwLjEyICsgKHMuc3BPMiAvIDEwMCkgKiAwLjE0O1xuICAgIGcuZmlsbFN0eWxlKHMudmFsdmVBY3RpdmVUaW1lciA+IDAgPyAweDRlZjNmZiA6IDB4MWVhOGM5LCBnbG93QWxwaGEpO1xuICAgIGcuZmlsbENpcmNsZShjaGFtYmVyQ3gsIGNoYW1iZXJDeSwgZHluUiAqIDEuMTgpO1xuXG4gICAgLy8gQnJvbmNoaW9sZSBhaXJmbG93IGluZGljYXRvciBjaGV2cm9ucyBhYm92ZSBhbHZlb2x1c1xuICAgIGNvbnN0IGFycm93Q291bnQgPSAzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYXJyb3dDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwaGFzZSA9ICgocy50aW1lICogMi4yICsgaSAvIGFycm93Q291bnQpICUgMSk7XG4gICAgICBjb25zdCBpbmhhbGluZyA9IHMuYWlyZmxvdyA+PSAtMC4wMjtcbiAgICAgIGNvbnN0IGF5ID0gaW5oYWxpbmdcbiAgICAgICAgPyBsZXJwKGNoYW1iZXJDeSAtIHNhY1JhZGl1cyAqIDEuMjQsIGNoYW1iZXJDeSAtIGR5blIgKiAwLjgyLCBwaGFzZSlcbiAgICAgICAgOiBsZXJwKGNoYW1iZXJDeSAtIGR5blIgKiAwLjgyLCBjaGFtYmVyQ3kgLSBzYWNSYWRpdXMgKiAxLjI0LCBwaGFzZSk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIE1hdGguYWJzKHMuYWlyZmxvdykgKiAyLjUgKyAwLjE4KSAqICgxIC0gTWF0aC5hYnMocGhhc2UgLSAwLjUpICogMS41KTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgaW5oYWxpbmcgPyAweDRjZjJmZiA6IDB4ZmZhNjRkLCBjbGFtcChhbHBoYSwgMC4wOCwgMC45NSkpO1xuICAgICAgY29uc3QgZGlyID0gaW5oYWxpbmcgPyAxIDogLTE7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oY2hhbWJlckN4IC0gMTAsIGF5IC0gNSAqIGRpcik7XG4gICAgICBnLmxpbmVUbyhjaGFtYmVyQ3gsIGF5ICsgNCAqIGRpcik7XG4gICAgICBnLmxpbmVUbyhjaGFtYmVyQ3ggKyAxMCwgYXkgLSA1ICogZGlyKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uICYgc2NhbGUgdGhlIGdlbmVyYXRlZCBBbHZlb2x1cyBjdXRhd2F5IHNwcml0ZVxuICAgIGNvbnN0IHRhcmdldERpc3BsYXkgPSBkeW5SICogMi4xNTtcbiAgICB0aGlzLmFsdmVvbHVzU3ByaXRlLnNldFBvc2l0aW9uKGNoYW1iZXJDeCwgY2hhbWJlckN5IC0gZHluUiAqIDAuMDgpLnNldERpc3BsYXlTaXplKHRhcmdldERpc3BsYXksIHRhcmdldERpc3BsYXkpO1xuXG4gICAgLy8gVGhpbiBtb2lzdCBhbHZlb2xhci1jYXBpbGxhcnkgZXhjaGFuZ2UgbWVtYnJhbmUgZ2xvdyBhcmNcbiAgICBnLmxpbmVTdHlsZSg0LCBzLnZhbHZlQWN0aXZlVGltZXIgPiAwID8gMHg3YWZmZmYgOiAweDNlZjBmZiwgMC40NSArIHMubWVtYnJhbmVFZmZpY2llbmN5ICogMC40KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDI0OyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSAwLjIgKyAoaSAvIDI0KSAqIDAuNjtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmdldENhcGlsbGFyeVBvaW50KHQpO1xuICAgICAgY29uc3QgbXkgPSBwLnkgLSAxODtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhwLngsIG15KTtcbiAgICAgIGVsc2UgZy5saW5lVG8ocC54LCBteSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gV3JhcHBpbmcgQ2FwaWxsYXJ5IEJsb29kIFZlc3NlbCAoc2xlZWsgdHJhbnNsdWNlbnQgY3JpbXNvbiB0dWJlKVxuICAgIGNvbnN0IHR1YmVSYWRpdXMgPSB0aGlzLkwuY29tcGFjdCA/IDE0IDogMTg7XG4gICAgLy8gT3V0ZXIgd2FsbFxuICAgIGcubGluZVN0eWxlKHR1YmVSYWRpdXMgKiAyICsgNSwgMHg0NTEyMjQsIDAuOTIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMzI7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZ2V0Q2FwaWxsYXJ5UG9pbnQoaSAvIDMyKTtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhwLngsIHAueSk7XG4gICAgICBlbHNlIGcubGluZVRvKHAueCwgcC55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBJbm5lciBwbGFzbWEgbHVtZW5cbiAgICBnLmxpbmVTdHlsZSh0dWJlUmFkaXVzICogMiAtIDIsIDB4N2ExYzM1LCAwLjgyKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDMyOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmdldENhcGlsbGFyeVBvaW50KGkgLyAzMik7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocC54LCBwLnkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhwLngsIHAueSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gSGlnaGxpZ2h0IHJpbVxuICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZjc1OGYsIDAuNDUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMzI7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZ2V0Q2FwaWxsYXJ5UG9pbnQoaSAvIDMyKTtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhwLngsIHAueSAtIHR1YmVSYWRpdXMgKyAyKTtcbiAgICAgIGVsc2UgZy5saW5lVG8ocC54LCBwLnkgLSB0dWJlUmFkaXVzICsgMik7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQW5pbWF0ZWQgRGlhcGhyYWdtIE11c2NsZSBBcmNoIHVuZGVybmVhdGggY2FwaWxsYXJ5XG4gICAgLy8gQ29udHJhY3RzIGRvd253YXJkIChmbGF0dGVucykgd2hlbiBpbmhhbGluZywgZG9tZXMgdXB3YXJkIHdoZW4gcmVsYXhlZFxuICAgIGNvbnN0IGRTcGFuID0gc2FjUmFkaXVzICogMS40NTtcbiAgICBjb25zdCBkb21lSGVpZ2h0ID0gbGVycCgyNCwgMiwgKHMubHVuZ1ZvbHVtZSAtIDAuMikgLyAwLjgpO1xuICAgIGNvbnN0IGRTaGlmdCA9IGxlcnAoLTgsIDEyLCAocy5sdW5nVm9sdW1lIC0gMC4yKSAvIDAuOCk7XG4gICAgY29uc3QgYmFzZVkgPSBkaWFwaHJhZ21ZICsgZFNoaWZ0O1xuXG4gICAgZy5saW5lU3R5bGUoMTIsIHMuZGlhcGhyYWdtQ29udHJhY3RlZCA/IDB4MWJiOGQ4IDogMHg1YzM2NTAsIDAuNDUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMjQ7IGkrKykge1xuICAgICAgY29uc3QgdSA9IGkgLyAyNDtcbiAgICAgIGNvbnN0IHggPSBsZXJwKGNoYW1iZXJDeCAtIGRTcGFuLCBjaGFtYmVyQ3ggKyBkU3BhbiwgdSk7XG4gICAgICBjb25zdCB5ID0gYmFzZVkgLSBNYXRoLnNpbih1ICogTWF0aC5QSSkgKiBkb21lSGVpZ2h0O1xuICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZSg1LCBzLmRpYXBocmFnbUNvbnRyYWN0ZWQgPyAweDYxZjRmZiA6IDB4ZDk3MzhjLCAwLjk1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDI0OyBpKyspIHtcbiAgICAgIGNvbnN0IHUgPSBpIC8gMjQ7XG4gICAgICBjb25zdCB4ID0gbGVycChjaGFtYmVyQ3ggLSBkU3BhbiwgY2hhbWJlckN4ICsgZFNwYW4sIHUpO1xuICAgICAgY29uc3QgeSA9IGJhc2VZIC0gTWF0aC5zaW4odSAqIE1hdGguUEkpICogZG9tZUhlaWdodDtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgdGhpcy5kaWFwaHJhZ21MYWJlbC5zZXRZKGJhc2VZICsgKHRoaXMuTC5jb21wYWN0ID8gMTQgOiAxOCkpO1xuICAgIHRoaXMuZGlhcGhyYWdtTGFiZWwuc2V0Q29sb3Iocy5kaWFwaHJhZ21Db250cmFjdGVkID8gJyM3NWY2ZmYnIDogJyNmMjllYjMnKTtcbiAgICB0aGlzLmRpYXBocmFnbUxhYmVsLnNldFRleHQocy5kaWFwaHJhZ21Db250cmFjdGVkID8gJ0RJQVBIUkFHTSBDT05UUkFDVEVEIChJTkhBTEUpJyA6ICdESUFQSFJBR00gUkVMQVhFRCAoRVhIQUxFKScpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbnRpdGllcygpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW0uc3RhdGU7XG4gICAgY29uc3QgZyA9IHRoaXMuZW50aXR5R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIDEuIFJlZCBCbG9vZCBDZWxscyBmbG93aW5nIGluIGNhcGlsbGFyeVxuICAgIGNvbnN0IHJiY1J4ID0gdGhpcy5MLmNvbXBhY3QgPyA5IDogMTEuNTtcbiAgICBjb25zdCByYmNSeSA9IHRoaXMuTC5jb21wYWN0ID8gNS41IDogNztcbiAgICBmb3IgKGNvbnN0IHJiYyBvZiBzLnJiY3MpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmdldENhcGlsbGFyeVBvaW50KHJiYy50KTtcbiAgICAgIGNvbnN0IHlPZmYgPSByYmMubGFuZU9mZnNldCAqICh0aGlzLkwuY29tcGFjdCA/IDEyIDogMTUpO1xuICAgICAgLy8gQ29sb3IgaW50ZXJwb2xhdGVzIGZyb20gdmVub3VzIGRhcmsgY3JpbXNvbiAoIzdkMWUzOCkgdG8gYnJpZ2h0IG94eWdlbmF0ZWQgYXJ0ZXJpYWwgc2NhcmxldCAoI2ZmMzg1OClcbiAgICAgIGNvbnN0IHIgPSBNYXRoLnJvdW5kKGxlcnAoMTMwLCAyNTUsIHJiYy5vMkxvYWQpKTtcbiAgICAgIGNvbnN0IGdyID0gTWF0aC5yb3VuZChsZXJwKDI4LCA2MiwgcmJjLm8yTG9hZCkpO1xuICAgICAgY29uc3QgYiA9IE1hdGgucm91bmQobGVycCg1NiwgOTQsIHJiYy5vMkxvYWQpKTtcbiAgICAgIGNvbnN0IGNvbCA9IChyIDw8IDE2KSB8IChnciA8PCA4KSB8IGI7XG5cbiAgICAgIGcuZmlsbFN0eWxlKGNvbCwgMC45Nik7XG4gICAgICBnLmZpbGxFbGxpcHNlKHAueCwgcC55ICsgeU9mZiwgcmJjUnggKiAyLCByYmNSeSAqIDIpO1xuICAgICAgLy8gQmljb25jYXZlIGNlbnRlciBkaW1wbGVcbiAgICAgIGcuZmlsbFN0eWxlKDB4M2IwYTE4LCAwLjQ1KTtcbiAgICAgIGcuZmlsbEVsbGlwc2UocC54LCBwLnkgKyB5T2ZmLCByYmNSeCAqIDAuOSwgcmJjUnkgKiAwLjgpO1xuICAgICAgLy8gU3VidGxlIGN5YW4gcmltIHdoZW4gaGlnaGx5IG94eWdlbmF0ZWRcbiAgICAgIGlmIChyYmMubzJMb2FkID4gMC43Mikge1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NjJmNGZmLCAocmJjLm8yTG9hZCAtIDAuNykgKiAyKTtcbiAgICAgICAgZy5zdHJva2VFbGxpcHNlKHAueCwgcC55ICsgeU9mZiwgcmJjUnggKiAyLCByYmNSeSAqIDIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENyaXNwIE8yIChjeWFuKSBhbmQgQ08yIChhbWJlcikgbW9sZWN1bGUgZG90c1xuICAgIGZvciAoY29uc3QgbSBvZiBzLm1vbGVjdWxlcykge1xuICAgICAgbGV0IHN4ID0gMDtcbiAgICAgIGxldCBzeSA9IDA7XG4gICAgICBpZiAobS56b25lID09PSAnYWlyd2F5JyB8fCBtLnpvbmUgPT09ICdhbHZlb2x1cycpIHtcbiAgICAgICAgY29uc3QgcHQgPSB0aGlzLm5vcm1BbHZlb2x1c1RvU2NyZWVuKG0ueCwgbS55KTtcbiAgICAgICAgc3ggPSBwdC54O1xuICAgICAgICBzeSA9IHB0Lnk7XG4gICAgICB9IGVsc2UgaWYgKG0uem9uZSA9PT0gJ21lbWJyYW5lJykge1xuICAgICAgICBjb25zdCB0b3BQdCA9IHRoaXMubm9ybUFsdmVvbHVzVG9TY3JlZW4obS54ICogMC43LCAwLjQ1KTtcbiAgICAgICAgY29uc3QgY2FwUHQgPSB0aGlzLmdldENhcGlsbGFyeVBvaW50KGNsYW1wKDAuNSArIG0ueCAqIDAuMzUsIDAuMjUsIDAuNzUpKTtcbiAgICAgICAgY29uc3QgdSA9IG0ua2luZCA9PT0gJ28yJyA/IG0uZGlmZlQgOiAxIC0gbS5kaWZmVDtcbiAgICAgICAgc3ggPSBsZXJwKHRvcFB0LngsIGNhcFB0LngsIHUpO1xuICAgICAgICBzeSA9IGxlcnAodG9wUHQueSwgY2FwUHQueSwgdSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjYXBQdCA9IHRoaXMuZ2V0Q2FwaWxsYXJ5UG9pbnQobS5jYXBUKTtcbiAgICAgICAgc3ggPSBjYXBQdC54O1xuICAgICAgICBzeSA9IGNhcFB0LnkgKyAobS5raW5kID09PSAnbzInID8gLTQgOiA0KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaXNPMiA9IG0ua2luZCA9PT0gJ28yJztcbiAgICAgIGNvbnN0IGNvcmVDb2wgPSBpc08yID8gMHg0ZmY1ZmYgOiAweGZmOWYzODtcbiAgICAgIGNvbnN0IGhhbG9Db2wgPSBpc08yID8gMHgxNmI4ZDggOiAweGQ5NmIxODtcbiAgICAgIGNvbnN0IHJhZCA9IHRoaXMuTC5jb21wYWN0ID8gbS5yYWRpdXMgKiAwLjg1IDogbS5yYWRpdXM7XG5cbiAgICAgIGcuZmlsbFN0eWxlKGhhbG9Db2wsIDAuMzIpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgcmFkICogMS45KTtcbiAgICAgIGcuZmlsbFN0eWxlKGNvcmVDb2wsIDAuOTYpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgcmFkKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjcpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN4IC0gcmFkICogMC4yOCwgc3kgLSByYWQgKiAwLjI4LCByYWQgKiAwLjMyKTtcbiAgICB9XG5cbiAgICAvLyAzLiBJbnRlcmFjdGl2ZSBUcmFwcGVkIEZvZ2d5IENPMiBCdWJibGVzIGluc2lkZSB0aGUgYWx2ZW9sYXIgc2FjXG4gICAgZm9yIChjb25zdCBiIG9mIHMuYnViYmxlcykge1xuICAgICAgaWYgKGIucG9wcGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMubm9ybUFsdmVvbHVzVG9TY3JlZW4oYi5ueCwgYi5ueSk7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbihiLnB1bHNlUGhhc2UpICogMC4wODtcbiAgICAgIGNvbnN0IHIgPSBiLnJhZGl1cyAqIHB1bHNlICogKHRoaXMuTC5jb21wYWN0ID8gMC44NSA6IDEpO1xuXG4gICAgICAvLyBGb2dneSBhbWJlciBhdXJhXG4gICAgICBnLmZpbGxTdHlsZSgweGZmOGMyYiwgMC4yNCk7XG4gICAgICBnLmZpbGxDaXJjbGUocG9zLngsIHBvcy55LCByICogMS4zNSk7XG4gICAgICAvLyBCdWJibGUgYm9keVxuICAgICAgZy5maWxsU3R5bGUoMHg0YTI0MGUsIDAuNzgpO1xuICAgICAgZy5maWxsQ2lyY2xlKHBvcy54LCBwb3MueSwgcik7XG4gICAgICAvLyBDcmlzcCBwb3AgcmluZ1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmYjM0NywgMC45NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIHIpO1xuICAgICAgLy8gU3BlY3VsYXIgaGlnaGxpZ2h0XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZTBhMywgMC42NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocG9zLnggLSByICogMC4zMiwgcG9zLnkgLSByICogMC4zMiwgciAqIDAuMjQpO1xuICAgIH1cblxuICAgIC8vIDQuIEJ1cnN0IHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcHQgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGcuZmlsbFN0eWxlKHB0LmNvbG9yLCBjbGFtcChwdC5saWZlIC8gcHQubWF4TGlmZSwgMCwgMSkpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHB0LnJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMZWZ0VGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBjb25zdCB7IGxlZnRYLCBsZWZ0VywgdG9wQmFySCwgaCwgY29tcGFjdCB9ID0gdGhpcy5MO1xuICAgIGNvbnN0IHBhbmVsVG9wID0gdG9wQmFySCArIChjb21wYWN0ID8gMzQgOiA0NCk7XG4gICAgY29uc3QgcGFuZWxIID0gaCAtIHBhbmVsVG9wIC0gKGNvbXBhY3QgPyAxNiA6IDI4KTtcbiAgICBjb25zdCBnID0gdGhpcy5sZWZ0UGFuZWxHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gUGFuZWwgY29udGFpbmVyXG4gICAgZy5maWxsU3R5bGUoMHgwNzE2MjYsIDAuODUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnRYLCBwYW5lbFRvcCwgbGVmdFcsIHBhbmVsSCwgMTIpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgyYmE5Y2MsIDAuNTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QobGVmdFgsIHBhbmVsVG9wLCBsZWZ0VywgcGFuZWxILCAxMik7XG5cbiAgICBjb25zdCBseCA9IGxlZnRYICsgMTI7XG4gICAgY29uc3QgYmFyVyA9IGxlZnRXIC0gMjQ7XG4gICAgY29uc3Qgcm93R2FwID0gcGFuZWxIIC8gNC4yO1xuXG4gICAgLy8gMS4gU3BPMiBCYXJcbiAgICBjb25zdCBzcG8yUGN0ID0gY2xhbXAoKHMuc3BPMiAtIDQwKSAvIDYwLCAwLCAxKTtcbiAgICBjb25zdCBzcG8yQ29sID0gcy5zcE8yIDwgNjIgPyAweGZmNGQ2YSA6IHMuc3BPMiA8IDc4ID8gMHhmZmI4NGQgOiAweDNlZjJmZjtcbiAgICBjb25zdCBzcG8yQmFyWSA9IHBhbmVsVG9wICsgKGNvbXBhY3QgPyAzNCA6IDM4KTtcbiAgICBnLmZpbGxTdHlsZSgweDEwMjk0MCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobHgsIHNwbzJCYXJZLCBiYXJXLCAxMiwgNik7XG4gICAgZy5maWxsU3R5bGUoc3BvMkNvbCwgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobHgsIHNwbzJCYXJZLCBNYXRoLm1heCg0LCBiYXJXICogc3BvMlBjdCksIDEyLCA2KTtcbiAgICB0aGlzLnNwbzJWYWx1ZVRleHQuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHMuc3BPMil9JWApO1xuICAgIHRoaXMuc3BvMlZhbHVlVGV4dC5zZXRDb2xvcihzLnNwTzIgPCA2MiA/ICcjZmY2YjgwJyA6IHMuc3BPMiA8IDc4ID8gJyNmZmM5NzAnIDogJyM0ZWYzZmYnKTtcblxuICAgIC8vIDIuIENPMiBUb3hpY2l0eSBCYXJcbiAgICBjb25zdCBjbzJQY3QgPSBjbGFtcChzLmNvMlRveGljaXR5IC8gMTAwLCAwLCAxKTtcbiAgICBjb25zdCBjbzJDb2wgPSBzLmNvMlRveGljaXR5ID4gNzUgPyAweGZmNGQ1YSA6IHMuY28yVG94aWNpdHkgPiA1MCA/IDB4ZmY5ZTNkIDogMHg1NmQ4OWM7XG4gICAgY29uc3QgY28yQmFyWSA9IHBhbmVsVG9wICsgKGNvbXBhY3QgPyAzNCA6IDM4KSArIHJvd0dhcDtcbiAgICBnLmZpbGxTdHlsZSgweDEwMjk0MCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobHgsIGNvMkJhclksIGJhclcsIDEyLCA2KTtcbiAgICBnLmZpbGxTdHlsZShjbzJDb2wsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGx4LCBjbzJCYXJZLCBNYXRoLm1heCg0LCBiYXJXICogY28yUGN0KSwgMTIsIDYpO1xuICAgIHRoaXMuY28yVmFsdWVUZXh0LnNldFRleHQoYCR7TWF0aC5yb3VuZChzLmNvMlRveGljaXR5KX0lYCk7XG4gICAgdGhpcy5jbzJWYWx1ZVRleHQuc2V0Q29sb3Iocy5jbzJUb3hpY2l0eSA+IDc1ID8gJyNmZjZiNzgnIDogcy5jbzJUb3hpY2l0eSA+IDUwID8gJyNmZmFlNTInIDogJyM3MmYwYjUnKTtcblxuICAgIC8vIDMuIEJpZGlyZWN0aW9uYWwgTHVuZyBQcmVzc3VyZSBHYXVnZSAoLTkgLi4gKzkgbW1IZylcbiAgICBjb25zdCBwQmFyWSA9IHBhbmVsVG9wICsgKGNvbXBhY3QgPyAzNCA6IDM4KSArIHJvd0dhcCAqIDI7XG4gICAgY29uc3QgcENlbnRlciA9IGx4ICsgYmFyVyAqIDAuNTtcbiAgICBjb25zdCBwTm9ybSA9IGNsYW1wKHMubHVuZ1ByZXNzdXJlIC8gOSwgLTEsIDEpO1xuICAgIGcuZmlsbFN0eWxlKDB4MTAyOTQwLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChseCwgcEJhclksIGJhclcsIDEyLCA2KTtcbiAgICBnLmZpbGxTdHlsZShwTm9ybSA8IDAgPyAweDNlZjJmZiA6IDB4ZmZhNDQ3LCAwLjk1KTtcbiAgICBpZiAocE5vcm0gPCAwKSB7XG4gICAgICBjb25zdCBmdyA9IE1hdGguYWJzKHBOb3JtKSAqIChiYXJXICogMC41KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHBDZW50ZXIgLSBmdywgcEJhclksIGZ3LCAxMiwgNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGZ3ID0gcE5vcm0gKiAoYmFyVyAqIDAuNSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChwQ2VudGVyLCBwQmFyWSwgZncsIDEyLCA0KTtcbiAgICB9XG4gICAgZy5saW5lU3R5bGUoMiwgMHhlOGY5ZmYsIDAuOSk7XG4gICAgZy5saW5lQmV0d2VlbihwQ2VudGVyLCBwQmFyWSAtIDIsIHBDZW50ZXIsIHBCYXJZICsgMTQpO1xuICAgIGNvbnN0IHNpZ24gPSBzLmx1bmdQcmVzc3VyZSA+IDAuMDUgPyAnKycgOiAnJztcbiAgICB0aGlzLnByZXNzVmFsdWVUZXh0LnNldFRleHQoYCR7c2lnbn0ke3MubHVuZ1ByZXNzdXJlLnRvRml4ZWQoMSl9IG1tSGdgKTtcblxuICAgIC8vIDQuIEFsdmVvbGFyIFBhcnRpYWwgUHJlc3N1cmVzICsgUmh5dGhtIFN0cmVha1xuICAgIHRoaXMuZ3JhZFZhbHVlVGV4dC5zZXRUZXh0KGBwTzIgJHtNYXRoLnJvdW5kKHMuYWx2ZW9sYXJPMil9ICBcdTIwMjIgIHBDTzIgJHtNYXRoLnJvdW5kKHMuYWx2ZW9sYXJDTzIpfWApO1xuICAgIHRoaXMucmh5dGhtQmFkZ2VUZXh0LnNldFRleHQoXG4gICAgICBzLnJoeXRobVN0cmVhayA+IDAgPyBgUkhZVEhNIFNZTkMgeCR7cy5yaHl0aG1TdHJlYWt9YCA6ICdQQUNFIFNURUFEWSBCUkVBVEhTJyxcbiAgICApO1xuICAgIHRoaXMucmh5dGhtQmFkZ2VUZXh0LnNldENvbG9yKHMucmh5dGhtU3RyZWFrID49IDIgPyAnIzZmZjdmZicgOiAnIzg1YjNjOScpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSaWdodENvbnRyb2xzKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBjb25zdCB7IHJpZ2h0WCwgcmlnaHRXLCB0b3BCYXJILCBoLCBjb21wYWN0IH0gPSB0aGlzLkw7XG4gICAgY29uc3QgcGFuZWxUb3AgPSB0b3BCYXJIICsgKGNvbXBhY3QgPyAzNCA6IDQ0KTtcbiAgICBjb25zdCBwYW5lbEggPSBoIC0gcGFuZWxUb3AgLSAoY29tcGFjdCA/IDE2IDogMjgpO1xuICAgIGNvbnN0IGcgPSB0aGlzLnJpZ2h0UGFuZWxHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gUGFuZWwgY29udGFpbmVyXG4gICAgZy5maWxsU3R5bGUoMHgwNzE2MjYsIDAuODUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJpZ2h0WCwgcGFuZWxUb3AsIHJpZ2h0VywgcGFuZWxILCAxMik7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDJiYTljYywgMC41NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyaWdodFgsIHBhbmVsVG9wLCByaWdodFcsIHBhbmVsSCwgMTIpO1xuXG4gICAgLy8gMS4gRGlhcGhyYWdtIEhvbGQgQnV0dG9uIHZpc3VhbFxuICAgIGNvbnN0IGRpYXBoSCA9IGNvbXBhY3QgPyA2NCA6IDg0O1xuICAgIGNvbnN0IGRpYXBoVG9wID0gcGFuZWxUb3AgKyA4O1xuICAgIGNvbnN0IGFjdGl2ZSA9IHMuZGlhcGhyYWdtQ29udHJhY3RlZDtcbiAgICBnLmZpbGxTdHlsZShhY3RpdmUgPyAweDE1OThiYSA6IDB4MGQyODQyLCAwLjk2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChyaWdodFggKyA5LCBkaWFwaFRvcCwgcmlnaHRXIC0gMTgsIGRpYXBoSCwgMTApO1xuICAgIGcubGluZVN0eWxlKDIsIGFjdGl2ZSA/IDB4OGVmOWZmIDogMHgzZWM2ZTYsIDAuOTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYICsgOSwgZGlhcGhUb3AsIHJpZ2h0VyAtIDE4LCBkaWFwaEgsIDEwKTtcbiAgICB0aGlzLmRpYXBoQnRuVGV4dC5zZXRUZXh0KGFjdGl2ZSA/ICdJTkhBTElORy4uLicgOiAnSE9MRDogSU5IQUxFJyk7XG4gICAgdGhpcy5kaWFwaFN1YlRleHQuc2V0VGV4dChhY3RpdmUgPyAnUkVMRUFTRSBUTyBFWEhBTEUgQ08yJyA6ICdDT05UUkFDVCBESUFQSFJBR00nKTtcblxuICAgIC8vIDIuIENhcGlsbGFyeSBCbG9vZCBGbG93IHNlY3Rpb25cbiAgICBjb25zdCBmbG93VG9wID0gcGFuZWxUb3AgKyBkaWFwaEggKyAoY29tcGFjdCA/IDE4IDogMjYpO1xuICAgIGNvbnN0IGZsb3dIID0gY29tcGFjdCA/IDg0IDogMTEyO1xuICAgIGcuZmlsbFN0eWxlKDB4MGIxZjMzLCAwLjkpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJpZ2h0WCArIDksIGZsb3dUb3AsIHJpZ2h0VyAtIDE4LCBmbG93SCwgMTApO1xuICAgIGcubGluZVN0eWxlKDEuMiwgMHhjNzU0NmYsIDAuNTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYICsgOSwgZmxvd1RvcCwgcmlnaHRXIC0gMTgsIGZsb3dILCAxMCk7XG5cbiAgICAvLyBGbG93IHNsaWRlciBiYXIgd2l0aCBvcHRpbWFsIHpvbmUgbWFya2VyXG4gICAgY29uc3QgYmFyWCA9IHJpZ2h0WCArIDE4O1xuICAgIGNvbnN0IGJhclcgPSByaWdodFcgLSAzNjtcbiAgICBjb25zdCBiYXJZID0gZmxvd1RvcCArIChjb21wYWN0ID8gNDIgOiA1MCk7XG4gICAgZy5maWxsU3R5bGUoMHgxYTE1MjYsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJhclgsIGJhclksIGJhclcsIDEwLCA1KTtcblxuICAgIGNvbnN0IG9wdE5vcm0gPSBjbGFtcCgocy5vcHRpbWFsRmxvdyAtIDAuMykgLyAxLjIsIDAsIDEpO1xuICAgIGNvbnN0IG9wdFN0YXJ0ID0gY2xhbXAob3B0Tm9ybSAtIDAuMTEsIDAsIDAuNzgpO1xuICAgIGcuZmlsbFN0eWxlKDB4NDBlODljLCAwLjQpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJhclggKyBvcHRTdGFydCAqIGJhclcsIGJhclkgLSAyLCBiYXJXICogMC4yMiwgMTQsIDQpO1xuXG4gICAgY29uc3QgY3VyTm9ybSA9IGNsYW1wKChzLmNhcGlsbGFyeUZsb3cgLSAwLjMpIC8gMS4yLCAwLCAxKTtcbiAgICBnLmZpbGxTdHlsZSgweGZmNTI3NywgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgTWF0aC5tYXgoNCwgYmFyVyAqIGN1ck5vcm0pLCAxMCwgNSk7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgIGcuZmlsbENpcmNsZShiYXJYICsgYmFyVyAqIGN1ck5vcm0sIGJhclkgKyA1LCA2KTtcblxuICAgIC8vIE1pbnVzIC8gUGx1cyBidXR0b24gZnJhbWVzXG4gICAgY29uc3QgYnRuWSA9IGZsb3dUb3AgKyBmbG93SCAtIChjb21wYWN0ID8gMjQgOiAzMCk7XG4gICAgY29uc3QgYnRuVyA9IE1hdGgubWF4KDQ0LCBNYXRoLnJvdW5kKChyaWdodFcgLSAzNikgKiAwLjQyKSk7XG4gICAgZy5maWxsU3R5bGUoMHgxNTMyNGQsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJpZ2h0WCArIDEyLCBidG5ZIC0gMTcsIGJ0blcsIDM0LCA4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChyaWdodFggKyByaWdodFcgLSAxMiAtIGJ0blcsIGJ0blkgLSAxNywgYnRuVywgMzQsIDgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZjdiOTcsIDAuNyk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyaWdodFggKyAxMiwgYnRuWSAtIDE3LCBidG5XLCAzNCwgOCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyaWdodFggKyByaWdodFcgLSAxMiAtIGJ0blcsIGJ0blkgLSAxNywgYnRuVywgMzQsIDgpO1xuXG4gICAgY29uc3QgZmxvd0RpZmYgPSBNYXRoLmFicyhzLmNhcGlsbGFyeUZsb3cgLSBzLm9wdGltYWxGbG93KTtcbiAgICBjb25zdCBmbG93VGFnID0gZmxvd0RpZmYgPCAwLjE0ID8gJ09QVElNQUwnIDogcy5jYXBpbGxhcnlGbG93ID4gcy5vcHRpbWFsRmxvdyA/ICdGQVNUJyA6ICdTTE9XJztcbiAgICB0aGlzLmZsb3dWYWxUZXh0LnNldFRleHQoYCR7cy5jYXBpbGxhcnlGbG93LnRvRml4ZWQoMil9eCAoJHtmbG93VGFnfSlgKTtcbiAgICB0aGlzLmZsb3dWYWxUZXh0LnNldENvbG9yKGZsb3dEaWZmIDwgMC4xNCA/ICcjNzJmNWI4JyA6ICcjZmZiOGM0Jyk7XG5cbiAgICAvLyAzLiBQcmVzc3VyZSBWYWx2ZSBidXR0b25cbiAgICBjb25zdCB2YWx2ZVRvcCA9IGZsb3dUb3AgKyBmbG93SCArIChjb21wYWN0ID8gMTIgOiAxOCk7XG4gICAgY29uc3QgdmFsdmVIID0gTWF0aC5taW4oY29tcGFjdCA/IDY0IDogODIsIHBhbmVsVG9wICsgcGFuZWxIIC0gdmFsdmVUb3AgLSA4KTtcbiAgICBjb25zdCB2QWN0aXZlID0gcy52YWx2ZUFjdGl2ZVRpbWVyID4gMDtcbiAgICBjb25zdCB2UmVhZHkgPSBzLnZhbHZlQ29vbGRvd24gPD0gMCAmJiAhdkFjdGl2ZTtcblxuICAgIGcuZmlsbFN0eWxlKHZBY3RpdmUgPyAweDEyNWE3MCA6IHZSZWFkeSA/IDB4MGQyODQyIDogMHgwYTE3MjYsIDAuOTQpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJpZ2h0WCArIDksIHZhbHZlVG9wLCByaWdodFcgLSAxOCwgTWF0aC5tYXgoNDgsIHZhbHZlSCksIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgxLjgsIHZBY3RpdmUgPyAweDdhZmZmZiA6IHZSZWFkeSA/IDB4NDVkNmY1IDogMHgzYjU4NmUsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChyaWdodFggKyA5LCB2YWx2ZVRvcCwgcmlnaHRXIC0gMTgsIE1hdGgubWF4KDQ4LCB2YWx2ZUgpLCAxMCk7XG5cbiAgICB0aGlzLnZhbHZlU3ByaXRlLnNldFJvdGF0aW9uKHRoaXMudmFsdmVTcGluQW5nbGUpO1xuICAgIHRoaXMudmFsdmVTcHJpdGUuc2V0QWxwaGEodlJlYWR5IHx8IHZBY3RpdmUgPyAxIDogMC40NSk7XG4gICAgaWYgKHZBY3RpdmUpIHtcbiAgICAgIHRoaXMudmFsdmVTdGF0dXNUZXh0LnNldFRleHQoYEFDVElWRSAke3MudmFsdmVBY3RpdmVUaW1lci50b0ZpeGVkKDEpfXNgKTtcbiAgICAgIHRoaXMudmFsdmVTdGF0dXNUZXh0LnNldENvbG9yKCcjN2FmZmZmJyk7XG4gICAgfSBlbHNlIGlmICh2UmVhZHkpIHtcbiAgICAgIHRoaXMudmFsdmVTdGF0dXNUZXh0LnNldFRleHQoJ1JFQURZIFtWXScpO1xuICAgICAgdGhpcy52YWx2ZVN0YXR1c1RleHQuc2V0Q29sb3IoJyM1Y2YyZmYnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52YWx2ZVN0YXR1c1RleHQuc2V0VGV4dChgV0FJVCAke01hdGguY2VpbChzLnZhbHZlQ29vbGRvd24pfXNgKTtcbiAgICAgIHRoaXMudmFsdmVTdGF0dXNUZXh0LnNldENvbG9yKCcjOGNhOGJhJyk7XG4gICAgfVxuXG4gICAgY29uc3QgbWVtUGN0ID0gTWF0aC5yb3VuZChzLm1lbWJyYW5lRWZmaWNpZW5jeSAqIDEwMCk7XG4gICAgdGhpcy5tZW1icmFuZVRleHQuc2V0VGV4dChgTUVNQlJBTkUgQVJFQTogJHttZW1QY3R9JWApO1xuICAgIHRoaXMubWVtYnJhbmVUZXh0LnNldENvbG9yKG1lbVBjdCA8IDc1ID8gJyNmZmFlNTInIDogJyM4ZWU4ZmYnKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV2VhdGhlckFuZFZpZ25ldHRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbS5zdGF0ZTtcbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMuTDtcblxuICAgIGNvbnN0IHdnID0gdGhpcy53ZWF0aGVyR2Z4O1xuICAgIHdnLmNsZWFyKCk7XG5cbiAgICAvLyBBbWJpZW50IG1vdW50YWluIHNub3cgKyBpbnRlbnNpZmllZCBibGl6emFyZC93aW5kIHN0cmVha3NcbiAgICBjb25zdCBmbGFrZUFscGhhU2NhbGUgPVxuICAgICAgcy53ZWF0aGVyID09PSAnYmxpenphcmQnID8gMS4wIDogcy53ZWF0aGVyID09PSAnd2luZF9ndXN0JyA/IDAuNyA6IDAuMjI7XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmxha2VzKSB7XG4gICAgICBjb25zdCBmeCA9IGYueCAqIHc7XG4gICAgICBjb25zdCBmeSA9IGYueSAqIGg7XG4gICAgICBpZiAocy53ZWF0aGVyID09PSAnd2luZF9ndXN0JyB8fCBzLndlYXRoZXIgPT09ICdibGl6emFyZCcpIHtcbiAgICAgICAgd2cubGluZVN0eWxlKGYuc2l6ZSAqIDAuNywgMHhkY2Y4ZmYsIGYuYWxwaGEgKiBmbGFrZUFscGhhU2NhbGUpO1xuICAgICAgICB3Zy5saW5lQmV0d2VlbihmeCwgZnksIGZ4ICsgKHMud2VhdGhlciA9PT0gJ3dpbmRfZ3VzdCcgPyAzMiA6IDE2KSwgZnkgLSAocy53ZWF0aGVyID09PSAnd2luZF9ndXN0JyA/IDQgOiAxMCkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgd2cuZmlsbFN0eWxlKDB4ZDRmMmZmLCBmLmFscGhhICogZmxha2VBbHBoYVNjYWxlKTtcbiAgICAgICAgd2cuZmlsbENpcmNsZShmeCwgZnksIGYuc2l6ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGFuZ2VyIC8gSHlwb3hpYSAvIFdlYXRoZXIgZWRnZSB2aWduZXR0ZVxuICAgIGNvbnN0IHZnID0gdGhpcy52aWduZXR0ZUdmeDtcbiAgICB2Zy5jbGVhcigpO1xuICAgIGNvbnN0IGRhbmdlciA9XG4gICAgICBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIChzLnNwTzIgPCA2NSB8fCBzLmNvMlRveGljaXR5ID4gNzUpXG4gICAgICAgID8gTWF0aC5tYXgoKDY1IC0gcy5zcE8yKSAvIDI1LCAocy5jbzJUb3hpY2l0eSAtIDc1KSAvIDI1KVxuICAgICAgICA6IDA7XG4gICAgaWYgKGRhbmdlciA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4yNSArIDAuMjUgKiBNYXRoLnNpbihzLnRpbWUgKiA3KTtcbiAgICAgIHZnLmxpbmVTdHlsZSgxOCwgMHhmZjNiNTgsIGNsYW1wKGRhbmdlciAqIHB1bHNlLCAwLjA4LCAwLjU1KSk7XG4gICAgICB2Zy5zdHJva2VSZWN0KDAsIDAsIHcsIGgpO1xuICAgIH0gZWxzZSBpZiAocy53ZWF0aGVyID09PSAndGhpbl9haXInKSB7XG4gICAgICB2Zy5saW5lU3R5bGUoMTIsIDB4MzhkOGZmLCAwLjIyICogcy53ZWF0aGVySW50ZW5zaXR5KTtcbiAgICAgIHZnLnN0cm9rZVJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIG5vaXNlQnVmZmVyOiBBdWRpb0J1ZmZlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RCcmVhdGhTZnhUaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0QWxhcm1UaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdtb3VudGFpbl9haXJfcmh5dGhtX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2hpbWFsYXlhbl9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5lbnN1cmVOb2lzZUJ1ZmZlcigpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVOb2lzZUJ1ZmZlcigpOiBBdWRpb0J1ZmZlciB8IG51bGwge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBpZiAoIWN0eCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKHRoaXMubm9pc2VCdWZmZXIpIHJldHVybiB0aGlzLm5vaXNlQnVmZmVyO1xuICAgIGNvbnN0IGxlbiA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAxLjIpO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gTWF0aC5yYW5kb20oKSAqIDIgLSAxO1xuICAgIH1cbiAgICB0aGlzLm5vaXNlQnVmZmVyID0gYnVmO1xuICAgIHJldHVybiBidWY7XG4gIH1cblxuICBwdWJsaWMgcGxheUJyZWF0aChpbmhhbGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0QnJlYXRoU2Z4VGltZSA8IDAuMjIpIHJldHVybjtcbiAgICB0aGlzLmxhc3RCcmVhdGhTZnhUaW1lID0gbm93O1xuXG4gICAgY29uc3QgYnVmID0gdGhpcy5lbnN1cmVOb2lzZUJ1ZmZlcigpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG5cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAxLjg7XG4gICAgaWYgKGluaGFsZSkge1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIG5vdyk7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTIwLCBub3cgKyAwLjM2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3ODAsIG5vdyk7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjYwLCBub3cgKyAwLjQyKTtcbiAgICB9XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGluaGFsZSA/IDAuMTYgOiAwLjEzLCBub3cgKyAwLjA4KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgKGluaGFsZSA/IDAuNDIgOiAwLjQ4KSk7XG5cbiAgICBzcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICBzcmMuc3RhcnQobm93KTtcbiAgICBzcmMuc3RvcChub3cgKyAwLjUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlCdWJibGVQb3AoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuMDgpO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTIpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTMpO1xuICB9XG5cbiAgcHVibGljIHBsYXlWYWx2ZUhpc3MoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBidWYgPSB0aGlzLmVuc3VyZU5vaXNlQnVmZmVyKCk7XG4gICAgaWYgKGJ1Zikge1xuICAgICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcblxuICAgICAgY29uc3QgaHAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBocC50eXBlID0gJ2hpZ2hwYXNzJztcbiAgICAgIGhwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxODAwLCBub3cpO1xuICAgICAgaHAuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwMCwgbm93ICsgMC4zKTtcblxuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgbm93ICsgMC4wNCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zOCk7XG5cbiAgICAgIHNyYy5jb25uZWN0KGhwKTtcbiAgICAgIGhwLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBzcmMuc3RhcnQobm93KTtcbiAgICAgIHNyYy5zdG9wKG5vdyArIDAuNCk7XG4gICAgfVxuXG4gICAgLy8gTWVjaGFuaWNhbCBsYXRjaCBjbGlja1xuICAgIGNvbnN0IGNsaWNrID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjbGljay50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBjbGljay5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgIGNsaWNrLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE4MCwgbm93ICsgMC4wNik7XG4gICAgY29uc3QgY2cgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGNnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICBjZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuICAgIGNsaWNrLmNvbm5lY3QoY2cpO1xuICAgIGNnLmNvbm5lY3QoZGVzdCk7XG4gICAgY2xpY2suc3RhcnQobm93KTtcbiAgICBjbGljay5zdG9wKG5vdyArIDAuMDgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlGbG93VGljayhmbG93Tm9ybTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDMyMCArIGZsb3dOb3JtICogMzIwLCBub3cpO1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDY1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2VhdGhlckFsZXJ0KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgZnJlcXMgPSBbNTg3LjMzLCA0NDBdO1xuICAgIGZyZXFzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDE0MDA7XG5cbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjE0O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjEzLCB0ICsgMC4wMik7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTYpO1xuXG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xOCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNhbXBDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhZGVzdCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wODU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuXG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNSwgdCArIDAuMDIpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjM0KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN1bW1pdEZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDk7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuXG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNywgdCArIDAuMDQpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjkpO1xuXG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjk1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGFuZ2VyUHVsc2UoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGRlc3QgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdEFsYXJtVGltZSA8IDEuMSkgcmV0dXJuO1xuICAgIHRoaXMubGFzdEFsYXJtVGltZSA9IG5vdztcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE2NSwgbm93ICsgMC4xOCk7XG5cbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yMik7XG5cbiAgICBvc2MuY29ubmVjdChnKTtcbiAgICBnLmNvbm5lY3QoZGVzdCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yNCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIENhbXBNaWxlc3RvbmUsXG4gIE1vbGVjdWxlLFxuICBSZWRCbG9vZENlbGwsXG4gIFNpbVN0YXRlLFxuICBUcmFwcGVkQnViYmxlLFxuICBXZWF0aGVyS2luZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDQU1QUzogQ2FtcE1pbGVzdG9uZVtdID0gW1xuICB7IG5hbWU6ICdCYXNlIENhbXAnLCBzaG9ydE5hbWU6ICdCQVNFJywgYWx0aXR1ZGU6IDUzNjQsIGFtYmllbnRPMkZhY3RvcjogMS4wIH0sXG4gIHsgbmFtZTogJ0NhbXAgMScsIHNob3J0TmFtZTogJ0MxJywgYWx0aXR1ZGU6IDYwNjUsIGFtYmllbnRPMkZhY3RvcjogMC45MSB9LFxuICB7IG5hbWU6ICdDYW1wIDInLCBzaG9ydE5hbWU6ICdDMicsIGFsdGl0dWRlOiA2NDAwLCBhbWJpZW50TzJGYWN0b3I6IDAuODQgfSxcbiAgeyBuYW1lOiAnQ2FtcCAzJywgc2hvcnROYW1lOiAnQzMnLCBhbHRpdHVkZTogNzIwMCwgYW1iaWVudE8yRmFjdG9yOiAwLjc1IH0sXG4gIHsgbmFtZTogJ1N1bW1pdCcsIHNob3J0TmFtZTogJ1NVTU1JVCcsIGFsdGl0dWRlOiA4ODQ4LCBhbWJpZW50TzJGYWN0b3I6IDAuNjQgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTVEFSVF9BTFRJVFVERSA9IENBTVBTWzBdLmFsdGl0dWRlO1xuZXhwb3J0IGNvbnN0IFNVTU1JVF9BTFRJVFVERSA9IENBTVBTW0NBTVBTLmxlbmd0aCAtIDFdLmFsdGl0dWRlO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUNhbGxiYWNrcyB7XG4gIG9uQnJlYXRoQ2hhbmdlPzogKGluaGFsaW5nOiBib29sZWFuKSA9PiB2b2lkO1xuICBvbkJ1YmJsZVBvcD86ICh4OiBudW1iZXIsIHk6IG51bWJlciwgcG9pbnRzOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVmFsdmVBY3RpdmF0ZT86ICgpID0+IHZvaWQ7XG4gIG9uQ2FtcFJlYWNoZWQ/OiAoY2FtcDogQ2FtcE1pbGVzdG9uZSkgPT4gdm9pZDtcbiAgb25XZWF0aGVyU3RhcnQ/OiAoa2luZDogV2VhdGhlcktpbmQsIGxhYmVsOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uVmljdG9yeT86ICgpID0+IHZvaWQ7XG4gIG9uR2FtZU92ZXI/OiAocmVhc29uOiAnaHlwb3hpYScgfCAnaHlwZXJjYXBuaWEnKSA9PiB2b2lkO1xuICBvbkRhbmdlclB1bHNlPzogKCkgPT4gdm9pZDtcbiAgb25SaHl0aG1Cb251cz86IChzdHJlYWs6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuY29uc3QgV0VBVEhFUl9MQUJFTFM6IFJlY29yZDxXZWF0aGVyS2luZCwgc3RyaW5nPiA9IHtcbiAgY2xlYXI6ICdDTEVBUiBTS0lFUycsXG4gIHRoaW5fYWlyOiAnVEhJTiBBSVIgUFJFU1NVUkUgRFJPUCcsXG4gIGJsaXp6YXJkOiAnQkxJTkRJTkcgQkxJWlpBUkQnLFxuICB3aW5kX2d1c3Q6ICdHQUxFIFdJTkQgR1VTVCcsXG4gIHJvY2tzbGlkZTogJ1JVTUJMSU5HIFJPQ0tTTElERScsXG59O1xuXG5leHBvcnQgY2xhc3MgUmVzcGlyYXRvcnlTaW0ge1xuICBwdWJsaWMgc3RhdGU6IFNpbVN0YXRlO1xuICBwcml2YXRlIG5leHRJZCA9IDE7XG4gIHByaXZhdGUgYnViYmxlU3Bhd25UaW1lciA9IDQuNTtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFNpbUNhbGxiYWNrcyA9IHt9LCBoaWdoU2NvcmUgPSAwKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKGhpZ2hTY29yZSk7XG4gICAgdGhpcy5zZWVkRW50aXRpZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDYWxsYmFja3MoY2FsbGJhY2tzOiBTaW1DYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGVJbml0aWFsU3RhdGUoaGlnaFNjb3JlID0gMCk6IFNpbVN0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgdGltZTogMCxcbiAgICAgIGFsdGl0dWRlOiBTVEFSVF9BTFRJVFVERSxcbiAgICAgIGNhbXBJbmRleDogMCxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgaGlnaFNjb3JlLFxuXG4gICAgICBkaWFwaHJhZ21Db250cmFjdGVkOiBmYWxzZSxcbiAgICAgIGNhcGlsbGFyeUZsb3c6IDAuODUsXG4gICAgICBvcHRpbWFsRmxvdzogMC44NSxcbiAgICAgIHZhbHZlQWN0aXZlVGltZXI6IDAsXG4gICAgICB2YWx2ZUNvb2xkb3duOiAwLFxuXG4gICAgICBsdW5nVm9sdW1lOiAwLjUyLFxuICAgICAgbHVuZ1ByZXNzdXJlOiAwLFxuICAgICAgYWlyZmxvdzogMCxcbiAgICAgIGFsdmVvbGFyTzI6IDk2LFxuICAgICAgYWx2ZW9sYXJDTzI6IDM2LFxuICAgICAgc3BPMjogOTUsXG4gICAgICBjbzJUb3hpY2l0eTogMTQsXG4gICAgICBtZW1icmFuZUVmZmljaWVuY3k6IDEsXG4gICAgICByaHl0aG1TdHJlYWs6IDAsXG4gICAgICBsYXN0QnJlYXRoUGhhc2U6ICdleGhhbGUnLFxuICAgICAgYnJlYXRoUGhhc2VQZWFrOiAwLjUyLFxuICAgICAgYnJlYXRoUGhhc2VUcm91Z2g6IDAuNTIsXG4gICAgICBicmVhdGhDeWNsZXM6IDAsXG5cbiAgICAgIGNsaW1iUmF0ZTogMCxcbiAgICAgIGJ1YmJsZXNQb3BwZWQ6IDAsXG4gICAgICBwZWFrU3BPMkF2ZzogOTUsXG4gICAgICBzcE8yU2FtcGxlU3VtOiA5NSxcbiAgICAgIHNwTzJTYW1wbGVDb3VudDogMSxcbiAgICAgIGxvc3NSZWFzb246ICcnLFxuXG4gICAgICB3ZWF0aGVyOiAnY2xlYXInLFxuICAgICAgd2VhdGhlckxhYmVsOiBXRUFUSEVSX0xBQkVMUy5jbGVhcixcbiAgICAgIHdlYXRoZXJUaW1lcjogMCxcbiAgICAgIHdlYXRoZXJDb29sZG93bjogMTEsXG4gICAgICB3ZWF0aGVySW50ZW5zaXR5OiAwLFxuICAgICAgcHJlc3N1cmVEaXN0dXJiYW5jZTogMCxcblxuICAgICAgbW9sZWN1bGVzOiBbXSxcbiAgICAgIHJiY3M6IFtdLFxuICAgICAgYnViYmxlczogW10sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChzdGFydEltbWVkaWF0ZWx5OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcHJldkhpZ2ggPSBNYXRoLm1heCh0aGlzLnN0YXRlLmhpZ2hTY29yZSwgTWF0aC5yb3VuZCh0aGlzLnN0YXRlLnNjb3JlKSk7XG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKHByZXZIaWdoKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9IHN0YXJ0SW1tZWRpYXRlbHkgPyAncGxheWluZycgOiAndGl0bGUnO1xuICAgIHRoaXMuYnViYmxlU3Bhd25UaW1lciA9IDQuMjtcbiAgICB0aGlzLnNlZWRFbnRpdGllcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkRW50aXRpZXMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5tb2xlY3VsZXMgPSBbXTtcbiAgICB0aGlzLnN0YXRlLnJiY3MgPSBbXTtcbiAgICB0aGlzLnN0YXRlLmJ1YmJsZXMgPSBbXTtcblxuICAgIC8vIDExIFJlZCBCbG9vZCBDZWxscyBldmVubHkgc3BhY2VkIGFsb25nIHRoZSBjYXBpbGxhcnkgbG9vcFxuICAgIGNvbnN0IHJiY0NvdW50ID0gMTE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByYmNDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHJiY0NvdW50O1xuICAgICAgdGhpcy5zdGF0ZS5yYmNzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0SWQrKyxcbiAgICAgICAgdCxcbiAgICAgICAgbzJMb2FkOiB0ID4gMC41ID8gMC44NSA6IDAuMjUsXG4gICAgICAgIGNvMkxvYWQ6IHQgPiAwLjUgPyAwLjIgOiAwLjgsXG4gICAgICAgIGxhbmVPZmZzZXQ6IChpICUgMiA9PT0gMCA/IDEgOiAtMSkgKiAwLjIyLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlZWQgY3Jpc3AgTzIgKGN5YW4pIGFuZCBDTzIgKGFtYmVyKSBtb2xlY3VsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM0OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhdGUubW9sZWN1bGVzLnB1c2godGhpcy5zcGF3bk1vbGVjdWxlKCdvMicsIGkgPCAyNCA/ICdhbHZlb2x1cycgOiAnY2FwaWxsYXJ5JykpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMuc3RhdGUubW9sZWN1bGVzLnB1c2godGhpcy5zcGF3bk1vbGVjdWxlKCdjbzInLCBpIDwgMTIgPyAnYWx2ZW9sdXMnIDogJ2NhcGlsbGFyeScpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduTW9sZWN1bGUoa2luZDogJ28yJyB8ICdjbzInLCB6b25lOiBNb2xlY3VsZVsnem9uZSddKTogTW9sZWN1bGUge1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLnJhbmRvbSgpICogMC42NTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBraW5kLFxuICAgICAgem9uZSxcbiAgICAgIHg6IE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICB5OiBNYXRoLnNpbihhbmdsZSkgKiBkaXN0ICogMC43MixcbiAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjU1LFxuICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNTUsXG4gICAgICBjYXBUOiBNYXRoLnJhbmRvbSgpLFxuICAgICAgZGlmZlQ6IDAsXG4gICAgICByYWRpdXM6IGtpbmQgPT09ICdvMicgPyA0LjQgOiA1LjIsXG4gICAgICBhbHBoYTogMC45MixcbiAgICAgIGxpZmU6IDEsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzZXREaWFwaHJhZ20oY29udHJhY3RlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc3RhdGUuZGlhcGhyYWdtQ29udHJhY3RlZCAhPT0gY29udHJhY3RlZCkge1xuICAgICAgdGhpcy5zdGF0ZS5kaWFwaHJhZ21Db250cmFjdGVkID0gY29udHJhY3RlZDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQnJlYXRoQ2hhbmdlPy4oY29udHJhY3RlZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGFkanVzdEZsb3coZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5jYXBpbGxhcnlGbG93ID0gY2xhbXAodGhpcy5zdGF0ZS5jYXBpbGxhcnlGbG93ICsgZGVsdGEsIDAuMywgMS41KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRGbG93KHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUuY2FwaWxsYXJ5RmxvdyA9IGNsYW1wKHZhbHVlLCAwLjMsIDEuNSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclByZXNzdXJlVmFsdmUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcyA9IHRoaXMuc3RhdGU7XG4gICAgaWYgKHMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAocy52YWx2ZUNvb2xkb3duID4gMCB8fCBzLnZhbHZlQWN0aXZlVGltZXIgPiAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICBzLnZhbHZlQWN0aXZlVGltZXIgPSA0LjU7XG4gICAgcy52YWx2ZUNvb2xkb3duID0gOC41O1xuICAgIHMucHJlc3N1cmVEaXN0dXJiYW5jZSAqPSAwLjE1O1xuICAgIHMuYWx2ZW9sYXJDTzIgPSBNYXRoLm1heCgyNiwgcy5hbHZlb2xhckNPMiAtIDkpO1xuICAgIHMuY28yVG94aWNpdHkgPSBNYXRoLm1heCg0LCBzLmNvMlRveGljaXR5IC0gNik7XG4gICAgcy5zY29yZSArPSA3NTtcblxuICAgIC8vIEFsc28gY2xlYXIgMSBhY3RpdmUgZm9nZ3kgQ08yIGJ1YmJsZSBpZiBwcmVzZW50XG4gICAgY29uc3QgdGFyZ2V0ID0gcy5idWJibGVzLmZpbmQoKGIpID0+ICFiLnBvcHBlZCk7XG4gICAgaWYgKHRhcmdldCkge1xuICAgICAgdGFyZ2V0LnBvcHBlZCA9IHRydWU7XG4gICAgICBzLmJ1YmJsZXNQb3BwZWQgKz0gMTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQnViYmxlUG9wPy4odGFyZ2V0Lm54LCB0YXJnZXQubnksIDYwKTtcbiAgICAgIHMuc2NvcmUgKz0gNjA7XG4gICAgfVxuXG4gICAgdGhpcy5jYWxsYmFja3Mub25WYWx2ZUFjdGl2YXRlPy4oKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBwb3BCdWJibGVCeUlkKGlkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZTtcbiAgICBpZiAocy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGlkeCA9IHMuYnViYmxlcy5maW5kSW5kZXgoKGIpID0+IGIuaWQgPT09IGlkICYmICFiLnBvcHBlZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBiID0gcy5idWJibGVzW2lkeF07XG4gICAgYi5wb3BwZWQgPSB0cnVlO1xuICAgIHMuYnViYmxlc1BvcHBlZCArPSAxO1xuICAgIGNvbnN0IHB0cyA9IDkwICsgcy5yaHl0aG1TdHJlYWsgKiAxNTtcbiAgICBzLnNjb3JlICs9IHB0cztcbiAgICBzLmFsdmVvbGFyQ08yID0gTWF0aC5tYXgoMjQsIHMuYWx2ZW9sYXJDTzIgLSA2LjUpO1xuICAgIHMuY28yVG94aWNpdHkgPSBNYXRoLm1heCg0LCBzLmNvMlRveGljaXR5IC0gNC41KTtcbiAgICBzLnNwTzIgPSBNYXRoLm1pbigxMDAsIHMuc3BPMiArIDEuNCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25CdWJibGVQb3A/LihiLm54LCBiLm55LCBwdHMpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHBvcE5lYXJlc3RCdWJibGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgYiA9IHRoaXMuc3RhdGUuYnViYmxlcy5maW5kKChpdGVtKSA9PiAhaXRlbS5wb3BwZWQpO1xuICAgIGlmICghYikgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLnBvcEJ1YmJsZUJ5SWQoYi5pZCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWx0aXR1ZGVQcm9ncmVzcygpOiBudW1iZXIge1xuICAgIHJldHVybiBjbGFtcChcbiAgICAgICh0aGlzLnN0YXRlLmFsdGl0dWRlIC0gU1RBUlRfQUxUSVRVREUpIC8gKFNVTU1JVF9BTFRJVFVERSAtIFNUQVJUX0FMVElUVURFKSxcbiAgICAgIDAsXG4gICAgICAxLFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QW1iaWVudE8yKCk6IG51bWJlciB7XG4gICAgY29uc3QgcHJvZyA9IHRoaXMuZ2V0QWx0aXR1ZGVQcm9ncmVzcygpO1xuICAgIC8vIEFtYmllbnQgTzIgZHJvcHMgZnJvbSAxMDggbW1IZyBhdCBCYXNlIENhbXAgdG8gfjcwIG1tSGcgbmVhciBTdW1taXRcbiAgICBsZXQgYmFzZSA9IDEwOCAtIHByb2cgKiAzNjtcbiAgICBpZiAodGhpcy5zdGF0ZS53ZWF0aGVyID09PSAndGhpbl9haXInKSB7XG4gICAgICBjb25zdCBwZW5hbHR5ID0gdGhpcy5zdGF0ZS52YWx2ZUFjdGl2ZVRpbWVyID4gMCA/IDQgOiAxNztcbiAgICAgIGJhc2UgLT0gcGVuYWx0eSAqIHRoaXMuc3RhdGUud2VhdGhlckludGVuc2l0eTtcbiAgICB9XG4gICAgcmV0dXJuIE1hdGgubWF4KDQ4LCBiYXNlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihNYXRoLm1heChkdCwgMCksIDAuMDgpO1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIHMudGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICBpZiAocy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBsaXZpbmcgYnJlYXRoaW5nIHByZXZpZXcgb24gdGl0bGUgc2NyZWVuXG4gICAgICBjb25zdCB3YXZlID0gMC41ICsgMC4zMiAqIE1hdGguc2luKHMudGltZSAqIDEuNDUpO1xuICAgICAgY29uc3QgcHJldlZvbCA9IHMubHVuZ1ZvbHVtZTtcbiAgICAgIHMubHVuZ1ZvbHVtZSA9IHdhdmU7XG4gICAgICBzLmFpcmZsb3cgPSAod2F2ZSAtIHByZXZWb2wpIC8gTWF0aC5tYXgoY2xhbXBlZER0LCAwLjAwMSk7XG4gICAgICBzLmx1bmdQcmVzc3VyZSA9IC1zLmFpcmZsb3cgKiA3LjU7XG4gICAgICB0aGlzLnVwZGF0ZUVudGl0aWVzKGNsYW1wZWREdCwgMC41LCAwLjM1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51cGRhdGVFbnRpdGllcyhjbGFtcGVkRHQsIDAuMjUsIDAuMTUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDEuIFVwZGF0ZSB2YWx2ZSB0aW1lcnNcbiAgICBpZiAocy52YWx2ZUFjdGl2ZVRpbWVyID4gMCkge1xuICAgICAgcy52YWx2ZUFjdGl2ZVRpbWVyID0gTWF0aC5tYXgoMCwgcy52YWx2ZUFjdGl2ZVRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICB9XG4gICAgaWYgKHMudmFsdmVDb29sZG93biA+IDApIHtcbiAgICAgIHMudmFsdmVDb29sZG93biA9IE1hdGgubWF4KDAsIHMudmFsdmVDb29sZG93biAtIGNsYW1wZWREdCk7XG4gICAgfVxuXG4gICAgLy8gMi4gRHluYW1pYyBXZWF0aGVyIEV2ZW50c1xuICAgIHRoaXMudXBkYXRlV2VhdGhlcihjbGFtcGVkRHQpO1xuXG4gICAgLy8gMy4gRGlhcGhyYWdtICYgQm95bGUncyBMYXcgKFZvbHVtZSA8LT4gSW50cmFwdWxtb25hcnkgUHJlc3N1cmUpXG4gICAgY29uc3QgdGFyZ2V0Vm9sID0gcy5kaWFwaHJhZ21Db250cmFjdGVkID8gMC45OCA6IDAuMjI7XG4gICAgY29uc3QgYnJlYXRoU3BlZWQgPSBzLmRpYXBocmFnbUNvbnRyYWN0ZWQgPyAwLjU4IDogMC41MjtcbiAgICBjb25zdCBwcmV2Vm9sID0gcy5sdW5nVm9sdW1lO1xuICAgIGNvbnN0IHZvbERlbHRhID0gKHRhcmdldFZvbCAtIHMubHVuZ1ZvbHVtZSkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAoMi42ICogYnJlYXRoU3BlZWQpKTtcbiAgICAvLyBBZGQgc3VidGxlIHByZXNzdXJlIGRpc3R1cmJhbmNlIGZyb20gd2luZC9ibGl6emFyZCB3aGVuIHZhbHZlIGlzbid0IHN0YWJpbGl6aW5nXG4gICAgY29uc3QgZGlzdFNjYWxlID0gcy52YWx2ZUFjdGl2ZVRpbWVyID4gMCA/IDAuMTUgOiAxLjA7XG4gICAgY29uc3Qgd2VhdGhlclZvbEpvc3RsZSA9IHMucHJlc3N1cmVEaXN0dXJiYW5jZSAqIDAuMDA4ICogZGlzdFNjYWxlICogY2xhbXBlZER0O1xuICAgIHMubHVuZ1ZvbHVtZSA9IGNsYW1wKHMubHVuZ1ZvbHVtZSArIHZvbERlbHRhICsgd2VhdGhlclZvbEpvc3RsZSwgMC4xOCwgMS4wKTtcbiAgICBzLmFpcmZsb3cgPSAocy5sdW5nVm9sdW1lIC0gcHJldlZvbCkgLyBNYXRoLm1heChjbGFtcGVkRHQsIDAuMDAxKTtcblxuICAgIC8vIEludHJhcHVsbW9uYXJ5IHByZXNzdXJlIChtbUhnIHJlbGF0aXZlIHRvIGFtYmllbnQpOiBuZWdhdGl2ZSBkdXJpbmcgaW5oYWxlLCBwb3NpdGl2ZSBkdXJpbmcgZXhoYWxlXG4gICAgY29uc3QgcmF3UHJlc3N1cmUgPSAtcy5haXJmbG93ICogMTAuNSArIHMucHJlc3N1cmVEaXN0dXJiYW5jZSAqIGRpc3RTY2FsZTtcbiAgICBzLmx1bmdQcmVzc3VyZSA9IGxlcnAocy5sdW5nUHJlc3N1cmUsIGNsYW1wKHJhd1ByZXNzdXJlLCAtOS41LCA5LjUpLCBjbGFtcGVkRHQgKiA4KTtcblxuICAgIC8vIERldGVjdCBjbGVhbiBicmVhdGhpbmcgcmh5dGhtIGN5Y2xlc1xuICAgIGlmIChzLmRpYXBocmFnbUNvbnRyYWN0ZWQpIHtcbiAgICAgIGlmIChzLmxhc3RCcmVhdGhQaGFzZSA9PT0gJ2V4aGFsZScpIHtcbiAgICAgICAgaWYgKHMuYnJlYXRoUGhhc2VUcm91Z2ggPCAwLjQyKSB7XG4gICAgICAgICAgcy5icmVhdGhDeWNsZXMgKz0gMTtcbiAgICAgICAgICBzLnJoeXRobVN0cmVhayA9IE1hdGgubWluKDYsIHMucmh5dGhtU3RyZWFrICsgMSk7XG4gICAgICAgICAgcy5zY29yZSArPSAzNSArIHMucmh5dGhtU3RyZWFrICogMTA7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25SaHl0aG1Cb251cz8uKHMucmh5dGhtU3RyZWFrKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzLnJoeXRobVN0cmVhayA9IE1hdGgubWF4KDAsIHMucmh5dGhtU3RyZWFrIC0gMSk7XG4gICAgICAgIH1cbiAgICAgICAgcy5sYXN0QnJlYXRoUGhhc2UgPSAnaW5oYWxlJztcbiAgICAgICAgcy5icmVhdGhQaGFzZVBlYWsgPSBzLmx1bmdWb2x1bWU7XG4gICAgICB9XG4gICAgICBzLmJyZWF0aFBoYXNlUGVhayA9IE1hdGgubWF4KHMuYnJlYXRoUGhhc2VQZWFrLCBzLmx1bmdWb2x1bWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAocy5sYXN0QnJlYXRoUGhhc2UgPT09ICdpbmhhbGUnKSB7XG4gICAgICAgIGlmIChzLmJyZWF0aFBoYXNlUGVhayA+IDAuNzQpIHtcbiAgICAgICAgICBzLnJoeXRobVN0cmVhayA9IE1hdGgubWluKDYsIHMucmh5dGhtU3RyZWFrICsgMSk7XG4gICAgICAgICAgcy5zY29yZSArPSAzNSArIHMucmh5dGhtU3RyZWFrICogMTA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcy5yaHl0aG1TdHJlYWsgPSBNYXRoLm1heCgwLCBzLnJoeXRobVN0cmVhayAtIDEpO1xuICAgICAgICB9XG4gICAgICAgIHMubGFzdEJyZWF0aFBoYXNlID0gJ2V4aGFsZSc7XG4gICAgICAgIHMuYnJlYXRoUGhhc2VUcm91Z2ggPSBzLmx1bmdWb2x1bWU7XG4gICAgICB9XG4gICAgICBzLmJyZWF0aFBoYXNlVHJvdWdoID0gTWF0aC5taW4ocy5icmVhdGhQaGFzZVRyb3VnaCwgcy5sdW5nVm9sdW1lKTtcbiAgICB9XG5cbiAgICAvLyA0LiBBbHZlb2xhciBHYXMgVmVudGlsYXRpb24gKEluaGFsZSBicmluZ3MgZnJlc2ggTzI7IEV4aGFsZSB2ZW50cyBDTzIpXG4gICAgY29uc3QgYW1iaWVudE8yID0gdGhpcy5nZXRBbWJpZW50TzIoKTtcbiAgICBjb25zdCBpbmhhbGVSYXRlID0gTWF0aC5tYXgoMCwgcy5haXJmbG93KTtcbiAgICBjb25zdCBleGhhbGVSYXRlID0gTWF0aC5tYXgoMCwgLXMuYWlyZmxvdyk7XG5cbiAgICBpZiAoaW5oYWxlUmF0ZSA+IDAuMDEpIHtcbiAgICAgIC8vIEZyZXNoIGFtYmllbnQgYWlyIHJlcGxlbmlzaGVzIGFsdmVvbGFyIE8yIGFuZCBzbGlnaHRseSBkaWx1dGVzIGFsdmVvbGFyIENPMlxuICAgICAgY29uc3QgcHVsbCA9IGluaGFsZVJhdGUgKiA0NiAqIGNsYW1wZWREdDtcbiAgICAgIHMuYWx2ZW9sYXJPMiA9IGNsYW1wKHMuYWx2ZW9sYXJPMiArIChhbWJpZW50TzIgLSBzLmFsdmVvbGFyTzIpICogTWF0aC5taW4oMC45LCBwdWxsICogMC4wNTUpLCAzNSwgMTE4KTtcbiAgICAgIHMuYWx2ZW9sYXJDTzIgPSBjbGFtcChzLmFsdmVvbGFyQ08yIC0gcHVsbCAqIDAuMTYsIDIyLCA4NSk7XG4gICAgfVxuICAgIGlmIChleGhhbGVSYXRlID4gMC4wMSkge1xuICAgICAgLy8gRXhoYWxpbmcgdmVudHMgQ08yIG91dCB0aHJvdWdoIHRoZSBicm9uY2hpb2xlXG4gICAgICBjb25zdCB2ZW50ID0gZXhoYWxlUmF0ZSAqIDQ0ICogY2xhbXBlZER0O1xuICAgICAgcy5hbHZlb2xhckNPMiA9IGNsYW1wKHMuYWx2ZW9sYXJDTzIgLSB2ZW50ICogMC42MiwgMjIsIDg1KTtcbiAgICB9XG5cbiAgICAvLyA1LiBUcmFwcGVkIENPMiBCdWJibGVzIChGb2dneSBBaXIgUG9ja2V0cylcbiAgICBzLmJ1YmJsZXMgPSBzLmJ1YmJsZXMuZmlsdGVyKChiKSA9PiAhYi5wb3BwZWQpO1xuICAgIGZvciAoY29uc3QgYiBvZiBzLmJ1YmJsZXMpIHtcbiAgICAgIGIuYWdlICs9IGNsYW1wZWREdDtcbiAgICAgIGIucHVsc2VQaGFzZSArPSBjbGFtcGVkRHQgKiAzLjQ7XG4gICAgICBiLnJhZGl1cyA9IGxlcnAoYi5yYWRpdXMsIGIubWF4UmFkaXVzLCBjbGFtcGVkRHQgKiAzLjUpO1xuICAgIH1cbiAgICB0aGlzLmJ1YmJsZVNwYXduVGltZXIgLT0gY2xhbXBlZER0ICogKHMud2VhdGhlciA9PT0gJ2JsaXp6YXJkJyA/IDEuNTUgOiAxLjApO1xuICAgIGlmICh0aGlzLmJ1YmJsZVNwYXduVGltZXIgPD0gMCAmJiBzLmJ1YmJsZXMubGVuZ3RoIDwgNCkge1xuICAgICAgY29uc3QgcHJvZyA9IHRoaXMuZ2V0QWx0aXR1ZGVQcm9ncmVzcygpO1xuICAgICAgdGhpcy5zcGF3blRyYXBwZWRCdWJibGUoKTtcbiAgICAgIHRoaXMuYnViYmxlU3Bhd25UaW1lciA9IE1hdGgubWF4KDMuMiwgNi4yIC0gcHJvZyAqIDIuMikgKyBNYXRoLnJhbmRvbSgpICogMS44O1xuICAgIH1cblxuICAgIC8vIE1lbWJyYW5lIGVmZmljaWVuY3kgcmVkdWNlZCBieSB0cmFwcGVkIENPMiBwb2NrZXRzXG4gICAgcy5tZW1icmFuZUVmZmljaWVuY3kgPSBjbGFtcCgxLjAgLSBzLmJ1YmJsZXMubGVuZ3RoICogMC4xNCwgMC40LCAxLjApO1xuXG4gICAgLy8gNi4gQ2FwaWxsYXJ5IEJsb29kIEZsb3cgJiBQYXJ0aWFsLVByZXNzdXJlIEdyYWRpZW50IERpZmZ1c2lvblxuICAgIGNvbnN0IHByb2cgPSB0aGlzLmdldEFsdGl0dWRlUHJvZ3Jlc3MoKTtcbiAgICBjb25zdCByb2Nrc2xpZGVFeGVydGlvbiA9IHMud2VhdGhlciA9PT0gJ3JvY2tzbGlkZScgPyAwLjIyICogcy53ZWF0aGVySW50ZW5zaXR5IDogMDtcbiAgICBzLm9wdGltYWxGbG93ID0gY2xhbXAoMC44NCArIHByb2cgKiAwLjIyICsgcm9ja3NsaWRlRXhlcnRpb24sIDAuNzUsIDEuMjUpO1xuXG4gICAgLy8gVHJhbnNpdCB0aW1lIGVmZmljaWVuY3kgKHBlbmFsaXplcyBydXNoaW5nIGJsb29kIHRvbyBmYXN0KVxuICAgIGNvbnN0IHRyYW5zaXRFZmZpY2llbmN5ID1cbiAgICAgIHMuY2FwaWxsYXJ5RmxvdyA8PSAxLjA1XG4gICAgICAgID8gMS4wXG4gICAgICAgIDogY2xhbXAoMS4wIC0gKHMuY2FwaWxsYXJ5RmxvdyAtIDEuMDUpICogMC43NSwgMC40NSwgMS4wKTtcbiAgICAvLyBEZWxpdmVyeSBlZmZpY2llbmN5IChwZW5hbGl6ZXMgZmxvdyB0b28gZmFyIGZyb20gb3B0aW1hbClcbiAgICBjb25zdCBmbG93RGlmZiA9IE1hdGguYWJzKHMuY2FwaWxsYXJ5RmxvdyAtIHMub3B0aW1hbEZsb3cpO1xuICAgIGNvbnN0IGZsb3dCYWxhbmNlID0gY2xhbXAoMS4wIC0gZmxvd0RpZmYgKiAwLjg1LCAwLjQyLCAxLjApO1xuXG4gICAgLy8gUGFydGlhbCBwcmVzc3VyZSBncmFkaWVudHMgYWNyb3NzIHRoaW4gYWx2ZW9sYXItY2FwaWxsYXJ5IG1lbWJyYW5lXG4gICAgY29uc3QgdmVub3VzTzIgPSA0MCArIChzLnNwTzIgLSA0MCkgKiAwLjQyO1xuICAgIGNvbnN0IG8yR3JhZGllbnQgPSBNYXRoLm1heCgwLCBzLmFsdmVvbGFyTzIgLSB2ZW5vdXNPMik7XG4gICAgY29uc3QgbzJEaWZmdXNpb25SYXRlID0gKG8yR3JhZGllbnQgLyA1MikgKiBzLm1lbWJyYW5lRWZmaWNpZW5jeSAqIHRyYW5zaXRFZmZpY2llbmN5ICogZmxvd0JhbGFuY2U7XG5cbiAgICBjb25zdCBibG9vZENPMlByZXNzdXJlID0gNDIgKyBzLmNvMlRveGljaXR5ICogMC40ODtcbiAgICBjb25zdCBjbzJHcmFkaWVudCA9IE1hdGgubWF4KDAsIGJsb29kQ08yUHJlc3N1cmUgLSBzLmFsdmVvbGFyQ08yKTtcbiAgICBjb25zdCBjbzJEaWZmdXNpb25SYXRlID0gKGNvMkdyYWRpZW50IC8gMzQpICogcy5tZW1icmFuZUVmZmljaWVuY3kgKiB0cmFuc2l0RWZmaWNpZW5jeSAqIGZsb3dCYWxhbmNlO1xuXG4gICAgLy8gQWx2ZW9sYXIgZ2FzIGV4Y2hhbmdlIGJhY2stcmVhY3Rpb24gKGJsb29kIHB1bGxzIE8yIGZyb20gYWx2ZW9sdXMgJiBkdW1wcyBDTzIgaW50byBhbHZlb2x1cylcbiAgICBzLmFsdmVvbGFyTzIgPSBjbGFtcChzLmFsdmVvbGFyTzIgLSBvMkRpZmZ1c2lvblJhdGUgKiA4LjIgKiBjbGFtcGVkRHQsIDM0LCAxMTgpO1xuICAgIHMuYWx2ZW9sYXJDTzIgPSBjbGFtcChzLmFsdmVvbGFyQ08yICsgKDQuMiArIGNvMkRpZmZ1c2lvblJhdGUgKiA1LjggKyBzLmJ1YmJsZXMubGVuZ3RoICogMS4xKSAqIGNsYW1wZWREdCwgMjIsIDg1KTtcblxuICAgIC8vIE1ldGFib2xpYyBkZW1hbmQgaW5jcmVhc2VzIHdpdGggYWx0aXR1ZGUgYW5kIHJvY2tzbGlkZXNcbiAgICBjb25zdCBvMkRlbWFuZCA9IDUuNCArIHByb2cgKiAyLjIgKyAocy53ZWF0aGVyID09PSAncm9ja3NsaWRlJyA/IDIuNCAqIHMud2VhdGhlckludGVuc2l0eSA6IDApO1xuICAgIGNvbnN0IGNvMlByb2R1Y3Rpb24gPSA0LjYgKyBwcm9nICogMS43ICsgKHMud2VhdGhlciA9PT0gJ3JvY2tzbGlkZScgPyAyLjEgKiBzLndlYXRoZXJJbnRlbnNpdHkgOiAwKTtcblxuICAgIC8vIFVwZGF0ZSBCbG9vZCBTcE8yICYgQ08yIFRveGljaXR5XG4gICAgY29uc3QgbmV0TzIgPSBvMkRpZmZ1c2lvblJhdGUgKiAxMS40IC0gbzJEZW1hbmQ7XG4gICAgY29uc3QgbmV0Q08yID0gY28yUHJvZHVjdGlvbiAtIGNvMkRpZmZ1c2lvblJhdGUgKiA4LjYgKyBzLmJ1YmJsZXMubGVuZ3RoICogMC45O1xuXG4gICAgcy5zcE8yID0gY2xhbXAocy5zcE8yICsgbmV0TzIgKiBjbGFtcGVkRHQsIDM4LCAxMDApO1xuICAgIHMuY28yVG94aWNpdHkgPSBjbGFtcChzLmNvMlRveGljaXR5ICsgbmV0Q08yICogY2xhbXBlZER0LCA0LCAxMDApO1xuXG4gICAgLy8gRGFuZ2VyIGFsYXJtIHB1bHNlXG4gICAgaWYgKHMuc3BPMiA8IDY0IHx8IHMuY28yVG94aWNpdHkgPiA3Nikge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25EYW5nZXJQdWxzZT8uKCk7XG4gICAgfVxuXG4gICAgLy8gVHJhY2sgYXZlcmFnZSBTcE8yXG4gICAgcy5zcE8yU2FtcGxlU3VtICs9IHMuc3BPMjtcbiAgICBzLnNwTzJTYW1wbGVDb3VudCArPSAxO1xuICAgIHMucGVha1NwTzJBdmcgPSBzLnNwTzJTYW1wbGVTdW0gLyBzLnNwTzJTYW1wbGVDb3VudDtcblxuICAgIC8vIDcuIE1vdW50YWluZWVyIEFzY2VudCBQcm9ncmVzc1xuICAgIGNvbnN0IGhlYWx0aEZhY3RvciA9XG4gICAgICBjbGFtcCgocy5zcE8yIC0gNTgpIC8gMzYsIDAsIDEuMTUpICogY2xhbXAoKDg4IC0gcy5jbzJUb3hpY2l0eSkgLyA2OCwgMC4xLCAxLjEpO1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gMSArIE1hdGgubWluKHMucmh5dGhtU3RyZWFrLCA1KSAqIDAuMDY7XG4gICAgY29uc3Qgd2VhdGhlclNsb3cgPSBzLndlYXRoZXIgPT09ICdibGl6emFyZCcgPyAwLjgyIDogcy53ZWF0aGVyID09PSAnd2luZF9ndXN0JyA/IDAuODggOiAxLjA7XG4gICAgcy5jbGltYlJhdGUgPSA0MiAqIGhlYWx0aEZhY3RvciAqIHN0cmVha0JvbnVzICogd2VhdGhlclNsb3c7XG4gICAgcy5hbHRpdHVkZSA9IE1hdGgubWluKFNVTU1JVF9BTFRJVFVERSwgcy5hbHRpdHVkZSArIHMuY2xpbWJSYXRlICogY2xhbXBlZER0KTtcbiAgICBzLnNjb3JlICs9IHMuY2xpbWJSYXRlICogMC42NSAqIGNsYW1wZWREdDtcblxuICAgIC8vIENoZWNrIENhbXAgTWlsZXN0b25lc1xuICAgIGZvciAobGV0IGkgPSBzLmNhbXBJbmRleCArIDE7IGkgPCBDQU1QUy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHMuYWx0aXR1ZGUgPj0gQ0FNUFNbaV0uYWx0aXR1ZGUpIHtcbiAgICAgICAgcy5jYW1wSW5kZXggPSBpO1xuICAgICAgICBzLnNjb3JlICs9IDMwMCAqIGk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2FtcFJlYWNoZWQ/LihDQU1QU1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gV2luIC8gTG9zcyBDaGVja3NcbiAgICBpZiAocy5hbHRpdHVkZSA+PSBTVU1NSVRfQUxUSVRVREUpIHtcbiAgICAgIHMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgcy5zY29yZSArPSAxMDAwICsgTWF0aC5yb3VuZChzLnNwTzIgKiAxMCk7XG4gICAgICBzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHMuaGlnaFNjb3JlLCBNYXRoLnJvdW5kKHMuc2NvcmUpKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVmljdG9yeT8uKCk7XG4gICAgfSBlbHNlIGlmIChzLnNwTzIgPD0gNDApIHtcbiAgICAgIHMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHMubG9zc1JlYXNvbiA9ICdoeXBveGlhJztcbiAgICAgIHMuaGlnaFNjb3JlID0gTWF0aC5tYXgocy5oaWdoU2NvcmUsIE1hdGgucm91bmQocy5zY29yZSkpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25HYW1lT3Zlcj8uKCdoeXBveGlhJyk7XG4gICAgfSBlbHNlIGlmIChzLmNvMlRveGljaXR5ID49IDEwMCkge1xuICAgICAgcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgcy5sb3NzUmVhc29uID0gJ2h5cGVyY2FwbmlhJztcbiAgICAgIHMuaGlnaFNjb3JlID0gTWF0aC5tYXgocy5oaWdoU2NvcmUsIE1hdGgucm91bmQocy5zY29yZSkpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25HYW1lT3Zlcj8uKCdoeXBlcmNhcG5pYScpO1xuICAgIH1cblxuICAgIC8vIDkuIFVwZGF0ZSBWaXN1YWwgTW9sZWN1bGVzICYgUmVkIEJsb29kIENlbGxzXG4gICAgdGhpcy51cGRhdGVFbnRpdGllcyhjbGFtcGVkRHQsIG8yRGlmZnVzaW9uUmF0ZSwgY28yRGlmZnVzaW9uUmF0ZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdlYXRoZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuICAgIGlmIChzLndlYXRoZXIgIT09ICdjbGVhcicpIHtcbiAgICAgIHMud2VhdGhlclRpbWVyIC09IGR0O1xuICAgICAgcy53ZWF0aGVySW50ZW5zaXR5ID0gbGVycChzLndlYXRoZXJJbnRlbnNpdHksIDEsIGR0ICogMi4yKTtcblxuICAgICAgLy8gQ29tcHV0ZSBkeW5hbWljIHByZXNzdXJlIGRpc3R1cmJhbmNlXG4gICAgICBpZiAocy53ZWF0aGVyID09PSAnd2luZF9ndXN0Jykge1xuICAgICAgICBzLnByZXNzdXJlRGlzdHVyYmFuY2UgPSBNYXRoLnNpbihzLnRpbWUgKiA1LjIpICogNC41ICsgTWF0aC5jb3Mocy50aW1lICogMi43KSAqIDIuMjtcbiAgICAgIH0gZWxzZSBpZiAocy53ZWF0aGVyID09PSAnYmxpenphcmQnKSB7XG4gICAgICAgIHMucHJlc3N1cmVEaXN0dXJiYW5jZSA9IE1hdGguc2luKHMudGltZSAqIDIuOCkgKiAzLjI7XG4gICAgICB9IGVsc2UgaWYgKHMud2VhdGhlciA9PT0gJ3RoaW5fYWlyJykge1xuICAgICAgICBzLnByZXNzdXJlRGlzdHVyYmFuY2UgPSAtMi44O1xuICAgICAgfSBlbHNlIGlmIChzLndlYXRoZXIgPT09ICdyb2Nrc2xpZGUnKSB7XG4gICAgICAgIHMucHJlc3N1cmVEaXN0dXJiYW5jZSA9IE1hdGguc2luKHMudGltZSAqIDExLjUpICogMi42O1xuICAgICAgfVxuXG4gICAgICBpZiAocy53ZWF0aGVyVGltZXIgPD0gMCkge1xuICAgICAgICBzLndlYXRoZXIgPSAnY2xlYXInO1xuICAgICAgICBzLndlYXRoZXJMYWJlbCA9IFdFQVRIRVJfTEFCRUxTLmNsZWFyO1xuICAgICAgICBzLndlYXRoZXJDb29sZG93biA9IE1hdGgubWF4KDcuNSwgMTMgLSB0aGlzLmdldEFsdGl0dWRlUHJvZ3Jlc3MoKSAqIDQuNSk7XG4gICAgICAgIHMucHJlc3N1cmVEaXN0dXJiYW5jZSA9IDA7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHMud2VhdGhlckludGVuc2l0eSA9IGxlcnAocy53ZWF0aGVySW50ZW5zaXR5LCAwLCBkdCAqIDIuNSk7XG4gICAgICBzLnByZXNzdXJlRGlzdHVyYmFuY2UgPSBsZXJwKHMucHJlc3N1cmVEaXN0dXJiYW5jZSwgMCwgZHQgKiA0KTtcbiAgICAgIGlmIChzLmFsdGl0dWRlID4gU1RBUlRfQUxUSVRVREUgKyAyMjApIHtcbiAgICAgICAgcy53ZWF0aGVyQ29vbGRvd24gLT0gZHQ7XG4gICAgICAgIGlmIChzLndlYXRoZXJDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgY29uc3QgcG9vbDogV2VhdGhlcktpbmRbXSA9IFsndGhpbl9haXInLCAnYmxpenphcmQnLCAnd2luZF9ndXN0JywgJ3JvY2tzbGlkZSddO1xuICAgICAgICAgIGNvbnN0IHBpY2sgPSBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG4gICAgICAgICAgcy53ZWF0aGVyID0gcGljaztcbiAgICAgICAgICBzLndlYXRoZXJMYWJlbCA9IFdFQVRIRVJfTEFCRUxTW3BpY2tdO1xuICAgICAgICAgIHMud2VhdGhlclRpbWVyID0gMTAgKyBNYXRoLnJhbmRvbSgpICogNDtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbldlYXRoZXJTdGFydD8uKHBpY2ssIHMud2VhdGhlckxhYmVsKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25UcmFwcGVkQnViYmxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGRpc3QgPSAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMzQ7XG4gICAgdGhpcy5zdGF0ZS5idWJibGVzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dElkKyssXG4gICAgICBueDogTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgIG55OiAtMC4wNSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QgKiAwLjcyLFxuICAgICAgcmFkaXVzOiA4LFxuICAgICAgbWF4UmFkaXVzOiAyNCArIE1hdGgucmFuZG9tKCkgKiA3LFxuICAgICAgYWdlOiAwLFxuICAgICAgcHVsc2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgcG9wcGVkOiBmYWxzZSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRW50aXRpZXMoZHQ6IG51bWJlciwgbzJEaWZmOiBudW1iZXIsIGNvMkRpZmY6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLnN0YXRlO1xuXG4gICAgLy8gVXBkYXRlIFJlZCBCbG9vZCBDZWxscyBtb3ZpbmcgdGhyb3VnaCBjYXBpbGxhcnlcbiAgICBjb25zdCByYmNTcGVlZCA9IDAuMTQgKiBzLmNhcGlsbGFyeUZsb3c7XG4gICAgZm9yIChjb25zdCByYmMgb2Ygcy5yYmNzKSB7XG4gICAgICByYmMudCArPSByYmNTcGVlZCAqIGR0O1xuICAgICAgcmJjLnJvdCArPSAoMC44ICsgcy5jYXBpbGxhcnlGbG93ICogMC42KSAqIGR0O1xuICAgICAgaWYgKHJiYy50ID49IDEpIHtcbiAgICAgICAgcmJjLnQgLT0gMTtcbiAgICAgICAgLy8gRW50ZXJpbmcgZnJvbSB2ZW5vdXMgc2lkZTogZGFyayBkZW94eWdlbmF0ZWQgYmxvb2RcbiAgICAgICAgcmJjLm8yTG9hZCA9IDAuMjI7XG4gICAgICAgIHJiYy5jbzJMb2FkID0gMC44NTtcbiAgICAgIH1cbiAgICAgIC8vIEluIGV4Y2hhbmdlIHpvbmUgKHQgaW4gMC4yMi4uMC43OCksIGJsb29kIHBpY2tzIHVwIE8yIGFuZCByZWxlYXNlcyBDTzJcbiAgICAgIGlmIChyYmMudCA+IDAuMjIgJiYgcmJjLnQgPCAwLjc4KSB7XG4gICAgICAgIHJiYy5vMkxvYWQgPSBjbGFtcChyYmMubzJMb2FkICsgbzJEaWZmICogMS4xNSAqIGR0LCAwLjE4LCAxLjApO1xuICAgICAgICByYmMuY28yTG9hZCA9IGNsYW1wKHJiYy5jbzJMb2FkIC0gY28yRGlmZiAqIDEuMDUgKiBkdCwgMC4xLCAwLjk1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgTzIgJiBDTzIgbW9sZWN1bGUgZG90c1xuICAgIGNvbnN0IGd1c3RYID1cbiAgICAgIHMud2VhdGhlciA9PT0gJ3dpbmRfZ3VzdCcgfHwgcy53ZWF0aGVyID09PSAnYmxpenphcmQnXG4gICAgICAgID8gTWF0aC5zaW4ocy50aW1lICogNC41KSAqIDAuNTUgKiBzLndlYXRoZXJJbnRlbnNpdHkgKiAocy52YWx2ZUFjdGl2ZVRpbWVyID4gMCA/IDAuMiA6IDEpXG4gICAgICAgIDogMDtcblxuICAgIGZvciAoY29uc3QgbSBvZiBzLm1vbGVjdWxlcykge1xuICAgICAgaWYgKG0uem9uZSA9PT0gJ2FpcndheScpIHtcbiAgICAgICAgbS52eSArPSAocy5haXJmbG93ID4gMCA/IDEuOCA6IC0xLjgpICogZHQ7XG4gICAgICAgIG0ueCA9IGNsYW1wKG0ueCArIChtLnZ4ICsgZ3VzdFggKiAwLjQpICogZHQsIC0wLjIyLCAwLjIyKTtcbiAgICAgICAgbS55ICs9IG0udnkgKiBkdDtcbiAgICAgICAgaWYgKG0ueSA+IC0wLjQ1KSB7XG4gICAgICAgICAgbS56b25lID0gJ2FsdmVvbHVzJztcbiAgICAgICAgICBtLnZ5ID0gMC4zNTtcbiAgICAgICAgfSBlbHNlIGlmIChtLnkgPCAtMS4zNSkge1xuICAgICAgICAgIC8vIEV4aXRlZCBhaXJ3YXk7IHJlc3Bhd24gYXBwcm9wcmlhdGVseVxuICAgICAgICAgIGlmIChtLmtpbmQgPT09ICdvMicpIHtcbiAgICAgICAgICAgIG0ueSA9IC0xLjI1O1xuICAgICAgICAgICAgbS52eSA9IDAuNDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgbS56b25lID0gJ2NhcGlsbGFyeSc7XG4gICAgICAgICAgICBtLmNhcFQgPSAwLjA1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobS56b25lID09PSAnYWx2ZW9sdXMnKSB7XG4gICAgICAgIC8vIEJyb3duaWFuIHRoZXJtYWwgbW90aW9uICsgYWlyZmxvdyBiaWFzXG4gICAgICAgIG0udnggKz0gKChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIuMiArIGd1c3RYKSAqIGR0O1xuICAgICAgICBtLnZ5ICs9ICgoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyLjIgKyAocy5haXJmbG93ID4gMC4wNSA/IDAuNDUgOiBzLmFpcmZsb3cgPCAtMC4wNSA/IC0wLjc1IDogMCkpICogZHQ7XG4gICAgICAgIG0udnggKj0gMC45NjtcbiAgICAgICAgbS52eSAqPSAwLjk2O1xuICAgICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgICBtLnkgKz0gbS52eSAqIGR0O1xuXG4gICAgICAgIC8vIEtlZXAgaW5zaWRlIGFsdmVvbGFyIGx1bWVuIGVsbGlwc2VcbiAgICAgICAgY29uc3QgcjIgPSAobS54IC8gMC43MikgKiogMiArIChtLnkgLyAwLjYyKSAqKiAyO1xuICAgICAgICBpZiAocjIgPiAxKSB7XG4gICAgICAgICAgLy8gVG9wIG9wZW5pbmcgLT4gYWlyd2F5IG9uIGV4aGFsZSBmb3IgQ08yXG4gICAgICAgICAgaWYgKG0ueSA8IC0wLjQyICYmIE1hdGguYWJzKG0ueCkgPCAwLjI1ICYmIHMuYWlyZmxvdyA8IC0wLjA0KSB7XG4gICAgICAgICAgICBtLnpvbmUgPSAnYWlyd2F5JztcbiAgICAgICAgICAgIG0udnkgPSAtMC45O1xuICAgICAgICAgIH0gZWxzZSBpZiAobS5raW5kID09PSAnbzInICYmIG0ueSA+IDAuMzYgJiYgbzJEaWZmID4gMC4yNSAmJiBNYXRoLnJhbmRvbSgpIDwgbzJEaWZmICogMC40NSkge1xuICAgICAgICAgICAgLy8gRGlmZnVzZSBPMiBhY3Jvc3MgdGhpbiBsb3dlciBtZW1icmFuZSBpbnRvIGNhcGlsbGFyeSFcbiAgICAgICAgICAgIG0uem9uZSA9ICdtZW1icmFuZSc7XG4gICAgICAgICAgICBtLmRpZmZUID0gMDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY29uc3Qgc2NhbGUgPSAxIC8gTWF0aC5zcXJ0KHIyKTtcbiAgICAgICAgICAgIG0ueCAqPSBzY2FsZSAqIDAuOTY7XG4gICAgICAgICAgICBtLnkgKj0gc2NhbGUgKiAwLjk2O1xuICAgICAgICAgICAgbS52eCAqPSAtMC42O1xuICAgICAgICAgICAgbS52eSAqPSAtMC42O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChtLnpvbmUgPT09ICdtZW1icmFuZScpIHtcbiAgICAgICAgbS5kaWZmVCArPSBkdCAqIChtLmtpbmQgPT09ICdvMicgPyAxLjUgKyBvMkRpZmYgOiAxLjQgKyBjbzJEaWZmKTtcbiAgICAgICAgaWYgKG0uZGlmZlQgPj0gMSkge1xuICAgICAgICAgIGlmIChtLmtpbmQgPT09ICdvMicpIHtcbiAgICAgICAgICAgIG0uem9uZSA9ICdjYXBpbGxhcnknO1xuICAgICAgICAgICAgbS5jYXBUID0gMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1O1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtLnpvbmUgPSAnYWx2ZW9sdXMnO1xuICAgICAgICAgICAgbS54ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC44O1xuICAgICAgICAgICAgbS55ID0gMC4zODtcbiAgICAgICAgICAgIG0udnkgPSAtMC40NTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAobS56b25lID09PSAnY2FwaWxsYXJ5Jykge1xuICAgICAgICBtLmNhcFQgKz0gcmJjU3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKG0ua2luZCA9PT0gJ2NvMicgJiYgbS5jYXBUID4gMC4yOCAmJiBtLmNhcFQgPCAwLjY4ICYmIGNvMkRpZmYgPiAwLjIgJiYgTWF0aC5yYW5kb20oKSA8IGNvMkRpZmYgKiAwLjA4KSB7XG4gICAgICAgICAgLy8gQ08yIGRpZmZ1c2VzIHVwd2FyZCBmcm9tIGNhcGlsbGFyeSBhY3Jvc3MgbWVtYnJhbmUgaW50byBhbHZlb2x1cyFcbiAgICAgICAgICBtLnpvbmUgPSAnbWVtYnJhbmUnO1xuICAgICAgICAgIG0uZGlmZlQgPSAwO1xuICAgICAgICAgIG0ueCA9IChtLmNhcFQgLSAwLjUpICogMS4xO1xuICAgICAgICB9XG4gICAgICAgIGlmIChtLmNhcFQgPj0gMSkge1xuICAgICAgICAgIGlmIChtLmtpbmQgPT09ICdvMicpIHtcbiAgICAgICAgICAgIC8vIERlbGl2ZXJlZCB0byBib2R5ISBSZXNwYXduIGZyZXNoIE8yIGluIGFpcndheS9hbHZlb2x1c1xuICAgICAgICAgICAgbS56b25lID0gJ2FpcndheSc7XG4gICAgICAgICAgICBtLnggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI7XG4gICAgICAgICAgICBtLnkgPSAtMS4yO1xuICAgICAgICAgICAgbS52eSA9IDAuNDU7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIG0uY2FwVCAtPSAxO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXAodjogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHYpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxlcnAoYTogbnVtYmVyLCBiOiBudW1iZXIsIHQ6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBhICsgKGIgLSBhKSAqIGNsYW1wKHQsIDAsIDEpO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVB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MUMsY0FBTSxVQUNKLEVBQUUsV0FBVyxZQUFZLFlBQVksRUFBRSxXQUFXLGFBQWEsYUFBYTtBQUM5RSxlQUFPO0FBQUEsVUFDTCxRQUFRO0FBQUEsVUFDUjtBQUFBLFVBQ0EsT0FBTyxLQUFLLE1BQU0sRUFBRSxLQUFLO0FBQUEsVUFDekIsT0FBTyxFQUFFLFdBQVcsYUFBYSxJQUFJO0FBQUEsVUFDckMsVUFBVSxLQUFLLE1BQU0sRUFBRSxRQUFRO0FBQUEsVUFDL0IsTUFBTSxLQUFLLE1BQU0sRUFBRSxJQUFJO0FBQUEsVUFDdkIsYUFBYSxLQUFLLE1BQU0sRUFBRSxXQUFXO0FBQUEsVUFDckMsWUFBWSxPQUFPLEVBQUUsV0FBVyxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQzFDLGNBQWMsT0FBTyxFQUFFLGFBQWEsUUFBUSxDQUFDLENBQUM7QUFBQSxVQUM5QyxlQUFlLE9BQU8sRUFBRSxjQUFjLFFBQVEsQ0FBQyxDQUFDO0FBQUEsVUFDaEQsU0FBUyxFQUFFO0FBQUEsVUFDWCxjQUFjLEVBQUUsUUFBUSxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsTUFBTSxFQUFFO0FBQUEsVUFDakQsUUFBUSxFQUFFLEdBQUcsS0FBSyxNQUFNLEVBQUUsUUFBUSxHQUFHLEdBQUcsS0FBSyxNQUFNLEVBQUUsSUFBSSxHQUFHLFVBQVUsS0FBSyxNQUFNLEVBQUUsUUFBUSxFQUFFO0FBQUEsUUFDL0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sS0FBSyxTQUFTO0FBQ3BCLFlBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxJQUFLO0FBQ3BCLGNBQU0sT0FBTyxJQUFJO0FBQ2pCLFlBQUksTUFBTSxLQUFLLElBQUksR0FBRyxPQUFPO0FBQzdCLGVBQU8sTUFBTSxHQUFHO0FBQ2QsZ0JBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxHQUFHO0FBQzdCLGFBQUcsZUFBZSxFQUFFO0FBQ3BCLGlCQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixpQkFBUyxHQUFHLFVBQVUsSUFBSTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsaUJBQVMsR0FBRyxVQUFVLEtBQUs7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGlCQUFTLEdBQUcsZ0JBQWdCO0FBQUEsTUFDOUI7QUFBQSxNQUNBLFVBQVU7QUFDUixpQkFBUyxHQUFHLGtCQUFrQjtBQUFBLE1BQ2hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxhQUFTLE1BQU0sTUFBTSxLQUFLLFFBQVEsRUFBRSxNQUFNLFFBQVE7QUFBQSxFQUNwRCxPQUFPO0FBQ0wsYUFBUztBQUFBLEVBQ1g7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiYiIsICJwcmV2Vm9sIiwgInByb2ciLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
