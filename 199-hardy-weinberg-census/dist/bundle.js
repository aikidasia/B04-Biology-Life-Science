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

  // ../tmp/pf-build-phaser-shim-nwcy1Y/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-nwcy1Y/phaser-global-shim.cjs"(exports, module) {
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
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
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
  var SanctuaryAudio = class {
    mgr;
    bgmStarted = false;
    loaded = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "hw_census_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async initAndPlayBgm() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        try {
          await this.mgr.load({ bgm: "assets/audio/bgm_sanctuary.mp3" });
        } catch {
        }
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.mgr.unlock();
      const next = this.mgr.toggleMute();
      if (!next && !this.bgmStarted) {
        void this.initAndPlayBgm();
      }
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    getCtxAndOut() {
      if (this.mgr.isMuted()) return null;
      this.mgr.unlock();
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playUiClick() {
      const ao = this.getCtxAndOut();
      if (!ao) return;
      const { ctx, out } = ao;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playNetSwoosh() {
      const ao = this.getCtxAndOut();
      if (!ao) return;
      const { ctx, out } = ao;
      const now = ctx.currentTime;
      const dur = 0.16;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin(i / data.length * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(750, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + dur);
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(now);
    }
    playDataPing(morph, isMutant = false) {
      const ao = this.getCtxAndOut();
      if (!ao) return;
      const { ctx, out } = ao;
      const now = ctx.currentTime;
      const freqMap = {
        AA: 523.25,
        // C5
        Aa: 659.25,
        // E5
        aa: 783.99
        // G5
      };
      const baseFreq = isMutant ? 932.33 : freqMap[morph];
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.015, now + 0.08);
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(baseFreq * 2, now);
      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.08, now);
      overGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(out);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + 0.24);
      overtone.stop(now + 0.12);
    }
    playTrapDeploy() {
      const ao = this.getCtxAndOut();
      if (!ao) return;
      const { ctx, out } = ao;
      const now = ctx.currentTime;
      const notes = [392, 587.33];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + idx * 0.07;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
    playGelScan() {
      const ao = this.getCtxAndOut();
      if (!ao) return;
      const { ctx, out } = ao;
      const now = ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
    playStampThud(isCorrect) {
      const ao = this.getCtxAndOut();
      if (!ao) return;
      const { ctx, out } = ao;
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(155, now);
      thud.frequency.exponentialRampToValueAtTime(46, now + 0.13);
      thudGain.gain.setValueAtTime(0.45, now);
      thudGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      thud.connect(thudGain);
      thudGain.connect(out);
      thud.start(now);
      thud.stop(now + 0.18);
      const fb = ctx.createOscillator();
      const fbGain = ctx.createGain();
      fb.type = isCorrect ? "triangle" : "sawtooth";
      const t = now + 0.09;
      if (isCorrect) {
        fb.frequency.setValueAtTime(587.33, t);
        fb.frequency.setValueAtTime(880, t + 0.08);
        fbGain.gain.setValueAtTime(0.18, t);
        fbGain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
      } else {
        fb.frequency.setValueAtTime(220, t);
        fb.frequency.linearRampToValueAtTime(165, t + 0.22);
        fbGain.gain.setValueAtTime(0.14, t);
        fbGain.gain.exponentialRampToValueAtTime(1e-3, t + 0.26);
      }
      fb.connect(fbGain);
      fbGain.connect(out);
      fb.start(t);
      fb.stop(t + 0.36);
    }
    playMorphDance() {
      const ao = this.getCtxAndOut();
      if (!ao) return;
      const { ctx, out } = ao;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const t = now + idx * 0.075;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.17, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.65);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.68);
      });
    }
  };
  var sanctuaryAudio = new SanctuaryAudio();

  // src/genetics.ts
  var TARGET_SAMPLE_SIZE = 18;
  var MIN_STAMP_SAMPLE = 14;
  var HW_CONDITIONS = {
    natural_selection: {
      id: "natural_selection",
      name: "Natural Selection",
      shortName: "Natural Selection",
      badgeColor: "#c44536",
      hwAssumption: "No differential survival or reproduction",
      clueTitle: "Invasive Predator Sighting",
      clueText: "Crimson hawker dragonflies have invaded the sunny clearing, selectively hunting bright Amber (aa) butterflies while Indigo (AA) morphs blend into shaded foliage.",
      explanation: "Because Amber (aa) butterflies survive at a much lower rate, the recessive allele frequency q dropped sharply."
    },
    migration: {
      id: "migration",
      name: "Gene Flow (Migration)",
      shortName: "Gene Flow",
      badgeColor: "#2a7f8e",
      hwAssumption: "No immigration or emigration between populations",
      clueTitle: "Coastal Trade-Wind Influx",
      clueText: "Strong easterly gusts swept a flock of Amber (aa) butterflies across the strait from a neighboring island, visibly streaming in from the eastern shore.",
      explanation: "Immigrants carrying the a allele joined the sanctuary gene pool, rapidly boosting q and breaking population isolation."
    },
    genetic_drift: {
      id: "genetic_drift",
      name: "Genetic Drift (Small Population)",
      shortName: "Genetic Drift",
      badgeColor: "#b86b24",
      hwAssumption: "Infinitely large population size",
      clueTitle: "Wildfire Habitat Bottleneck",
      clueText: "A sudden brushfire scorched most of the sanctuary meadow, leaving only a tiny surviving cluster huddled in the central green refuge.",
      explanation: "In a severely shrunk population, random chance alone caused allele frequencies (p and q) to jump unpredictably\u2014a classic bottleneck effect."
    },
    non_random_mating: {
      id: "non_random_mating",
      name: "Non-Random Mating",
      shortName: "Non-Random Mating",
      badgeColor: "#6b4c9a",
      hwAssumption: "Random mating across all genotypes",
      clueTitle: "Assortative Courtship Rings",
      clueText: "Butterflies are clustering by wing color\u2014Indigo (AA) pairing only with Indigo and Amber (aa) with Amber\u2014while Teal-Gold (Aa) hybrids have become unusually scarce.",
      explanation: "Assortative mating keeps allele frequencies p and q nearly unchanged, but dramatically lowers heterozygotes (Aa) far below the expected 2pq!"
    },
    mutation: {
      id: "mutation",
      name: "Mutation",
      shortName: "Mutation",
      badgeColor: "#9c2f86",
      hwAssumption: "No net new mutations altering alleles",
      clueTitle: "Novel Wing-Spot Variant",
      clueText: "Luminous violet pollen drifted over the sanctuary, and Gel Electrophoresis revealed a brand-new mutant DNA band (A*) alongside vivid violet eye-spot butterflies.",
      explanation: "Spontaneous genetic mutations introduced novel alleles into the sanctuary gene pool, shifting genotype distributions out of equilibrium."
    }
  };
  var ALL_CONDITION_IDS = [
    "natural_selection",
    "migration",
    "genetic_drift",
    "non_random_mating",
    "mutation"
  ];
  function computeCensusStats(counts, prevP) {
    const total = counts.AA + counts.Aa + counts.aa;
    if (total === 0) {
      return {
        total: 0,
        counts: { ...counts },
        obsAA: 0,
        obsAa: 0,
        obsaa: 0,
        p: 0.5,
        q: 0.5,
        expAA: 0.25,
        expAa: 0.5,
        expaa: 0.25,
        maxGenotypeDiff: 0,
        alleleShift: 0,
        chiSquare: 0,
        isDeviating: false
      };
    }
    const obsAA = counts.AA / total;
    const obsAa = counts.Aa / total;
    const obsaa = counts.aa / total;
    const p = (2 * counts.AA + counts.Aa) / (2 * total);
    const q = 1 - p;
    const expAA = p * p;
    const expAa = 2 * p * q;
    const expaa = q * q;
    const diffAA = Math.abs(obsAA - expAA);
    const diffAa = Math.abs(obsAa - expAa);
    const diffaa = Math.abs(obsaa - expaa);
    const maxGenotypeDiff = Math.max(diffAA, diffAa, diffaa);
    const alleleShift = prevP === null ? 0 : Math.abs(p - prevP);
    const eAA = Math.max(0.5, expAA * total);
    const eAa = Math.max(0.5, expAa * total);
    const eaa = Math.max(0.5, expaa * total);
    const chiSquare = Math.pow(counts.AA - eAA, 2) / eAA + Math.pow(counts.Aa - eAa, 2) / eAa + Math.pow(counts.aa - eaa, 2) / eaa;
    const isDeviating = maxGenotypeDiff >= 0.11 || alleleShift >= 0.14 || counts.mutant > 0;
    return {
      total,
      counts: { ...counts },
      obsAA,
      obsAa,
      obsaa,
      p,
      q,
      expAA,
      expAa,
      expaa,
      maxGenotypeDiff,
      alleleShift,
      chiSquare,
      isDeviating
    };
  }
  function buildAuditRun(runIndex) {
    const conditionOrder = runIndex % 2 === 0 ? [
      "natural_selection",
      "non_random_mating",
      "migration",
      "genetic_drift",
      "mutation"
    ] : [
      "genetic_drift",
      "mutation",
      "non_random_mating",
      "migration",
      "natural_selection"
    ];
    const chosenBroken = conditionOrder.slice(0, 3);
    const secondEqGen = runIndex % 2 === 0 ? 4 : 3;
    const scenarios = [];
    let runningP = 0.6;
    scenarios.push({
      generation: 1,
      title: "Baseline Sanctuary Survey",
      isEquilibrium: true,
      brokenCondition: null,
      targetCounts: { AA: 9, Aa: 12, aa: 4, mutant: 0 },
      // p=0.60, q=0.40 exact HW!
      expectedBaselineP: 0.6,
      fieldNote: "Calm coastal breeze. Sample butterflies with your Net, Trap, or Gel Scanner and check if Observed matches p\xB2 + 2pq + q\xB2.",
      cluePrompt: "Observed frequencies closely match Hardy-Weinberg expectations.",
      meadowEffect: "calm"
    });
    let brokenIdx = 0;
    for (let gen = 2; gen <= 5; gen++) {
      if (gen === secondEqGen) {
        const pEq = Math.max(0.25, Math.min(0.75, Math.round(runningP * 10) / 10));
        const qEq = 1 - pEq;
        const total = 25;
        const nAA = Math.round(pEq * pEq * total);
        const nAa = Math.round(2 * pEq * qEq * total);
        const naa = Math.max(1, total - nAA - nAa);
        const actualP = (2 * nAA + nAa) / (2 * (nAA + nAa + naa));
        scenarios.push({
          generation: gen,
          title: "Post-Season Stability Check",
          isEquilibrium: true,
          brokenCondition: null,
          targetCounts: { AA: nAA, Aa: nAa, aa: naa, mutant: 0 },
          expectedBaselineP: runningP,
          fieldNote: "Weather is calm and predators have moved on. Verify whether the gene pool has settled into a new equilibrium.",
          cluePrompt: "No evolutionary disturbance detected in this generation.",
          meadowEffect: "calm"
        });
        runningP = actualP;
      } else {
        const cond = chosenBroken[brokenIdx++];
        const scenario = makeBrokenScenario(gen, cond, runningP);
        scenarios.push(scenario);
        const tot = scenario.targetCounts.AA + scenario.targetCounts.Aa + scenario.targetCounts.aa;
        runningP = (2 * scenario.targetCounts.AA + scenario.targetCounts.Aa) / (2 * tot);
      }
    }
    return scenarios;
  }
  function makeBrokenScenario(generation, cond, prevP) {
    switch (cond) {
      case "natural_selection":
        return {
          generation,
          title: "Meadow Clearing Anomaly",
          isEquilibrium: false,
          brokenCondition: "natural_selection",
          targetCounts: { AA: 18, Aa: 6, aa: 1, mutant: 0 },
          // p=0.84, q=0.16 (huge shift from ~0.60)
          expectedBaselineP: prevP,
          fieldNote: "Field alert: Crimson dragonflies spotted patrolling the sunny clearing. Watch which morphs survive!",
          cluePrompt: HW_CONDITIONS.natural_selection.clueText,
          meadowEffect: "predator"
        };
      case "non_random_mating":
        return {
          generation,
          title: "Courtship Patch Audit",
          isEquilibrium: false,
          brokenCondition: "non_random_mating",
          targetCounts: { AA: 13, Aa: 2, aa: 10, mutant: 0 },
          // p=0.56, exp Aa=49%, obs Aa=8%!
          expectedBaselineP: prevP,
          fieldNote: "Butterflies are gathering in color-matched clusters. Compare Observed Aa against Expected 2pq!",
          cluePrompt: HW_CONDITIONS.non_random_mating.clueText,
          meadowEffect: "mating_clusters"
        };
      case "migration":
        return {
          generation,
          title: "Eastern Strait Gusts",
          isEquilibrium: false,
          brokenCondition: "migration",
          targetCounts: { AA: 2, Aa: 7, aa: 16, mutant: 0 },
          // p=0.22, q=0.78 (huge shift!)
          expectedBaselineP: prevP,
          fieldNote: "Strong easterly winds blowing off the strait. Tally incoming butterflies and compare p & q to last generation!",
          cluePrompt: HW_CONDITIONS.migration.clueText,
          meadowEffect: "migration_wind"
        };
      case "genetic_drift":
        return {
          generation,
          title: "Post-Wildfire Refuge Count",
          isEquilibrium: false,
          brokenCondition: "genetic_drift",
          targetCounts: { AA: 15, Aa: 4, aa: 1, mutant: 0 },
          // Small 20-butterfly bottleneck, p=0.85!
          expectedBaselineP: prevP,
          fieldNote: "Brushfire scorched the outer meadow! Only a tiny surviving refuge remains\u2014audit the bottlenecked population.",
          cluePrompt: HW_CONDITIONS.genetic_drift.clueText,
          meadowEffect: "wildfire_bottleneck"
        };
      case "mutation":
        return {
          generation,
          title: "Irradiant Pollen Bloom",
          isEquilibrium: false,
          brokenCondition: "mutation",
          targetCounts: { AA: 6, Aa: 11, aa: 8, mutant: 6 },
          // 6 of them carry novel violet eye-spots!
          expectedBaselineP: prevP,
          fieldNote: "Luminous violet pollen drifted over the sanctuary. Use your Net or Gel Scanner to inspect unusual wing markings!",
          cluePrompt: HW_CONDITIONS.mutation.clueText,
          meadowEffect: "mutant_spores"
        };
    }
  }

  // src/clipboardUi.ts
  var ClipboardUI = class {
    cb;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start-game");
    titleBestScore = document.getElementById("title-best-score");
    hudTopLeft = document.getElementById("hud-top-left");
    hudGenPill = document.getElementById("hud-gen-pill");
    hudScorePill = document.getElementById("hud-score-pill");
    btnMute = document.getElementById("btn-mute");
    hudScenarioTitle = document.getElementById("hud-scenario-title");
    hudFieldNoteText = document.getElementById("hud-field-note-text");
    toolDock = document.getElementById("tool-dock");
    btnTrap = document.getElementById("btn-tool-trap");
    trapStatus = document.getElementById("trap-status");
    btnGel = document.getElementById("btn-tool-gel");
    gelStatus = document.getElementById("gel-status");
    clipboard = document.getElementById("census-clipboard");
    clipboardInner = document.querySelector(".clipboard-inner");
    sampleBadge = document.getElementById("clip-sample-badge");
    sampleFill = document.getElementById("clip-sample-fill");
    countAA = document.getElementById("count-AA");
    countAa = document.getElementById("count-Aa");
    countaa = document.getElementById("count-aa");
    obsAA = document.getElementById("obs-AA");
    obsAa = document.getElementById("obs-Aa");
    obsaa = document.getElementById("obs-aa");
    mutantAlertBar = document.getElementById("mutant-alert-bar");
    countMutant = document.getElementById("count-mutant");
    valP = document.getElementById("val-p");
    valQ = document.getElementById("val-q");
    valDp = document.getElementById("val-dp");
    valDg = document.getElementById("val-dg");
    prevPTag = document.getElementById("prev-p-tag");
    punnettSvg = document.getElementById("punnett-svg");
    cmpAATxt = document.getElementById("cmp-AA-txt");
    cmpAaTxt = document.getElementById("cmp-Aa-txt");
    cmpaaTxt = document.getElementById("cmp-aa-txt");
    barExpAA = document.getElementById("bar-exp-AA");
    barObsAA = document.getElementById("bar-obs-AA");
    barExpAa = document.getElementById("bar-exp-Aa");
    barObsAa = document.getElementById("bar-obs-Aa");
    barExpaa = document.getElementById("bar-exp-aa");
    barObsaa = document.getElementById("bar-obs-aa");
    gelPanel = document.getElementById("gel-panel");
    gelReadoutStatus = document.getElementById("gel-readout-status");
    verdictHint = document.getElementById("verdict-hint");
    btnStampEq = document.getElementById("btn-stamp-eq");
    btnStampEv = document.getElementById("btn-stamp-ev");
    censusStamp = document.getElementById("census-stamp");
    censusStampText = document.getElementById("census-stamp-text");
    genToast = document.getElementById("gen-toast");
    genToastBadge = document.getElementById("gen-toast-badge");
    genToastTitle = document.getElementById("gen-toast-title");
    genToastDesc = document.getElementById("gen-toast-desc");
    btnNextGen = document.getElementById("btn-next-gen");
    invModal = document.getElementById("investigation-modal");
    invClueTitle = document.getElementById("inv-clue-title");
    invClueText = document.getElementById("inv-clue-text");
    invClueMetrics = document.getElementById("inv-clue-metrics");
    conditionGrid = document.getElementById("condition-grid");
    reportModal = document.getElementById("report-modal");
    repScore = document.getElementById("rep-score");
    repAccuracy = document.getElementById("rep-accuracy");
    repHighscore = document.getElementById("rep-highscore");
    reportRows = document.getElementById("report-rows");
    btnReplay = document.getElementById("btn-replay");
    pingTimer = null;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindEvents();
      this.renderPunnettSquare(0.5, 0.5);
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.cb.onStartGame());
      this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
      this.btnTrap.addEventListener("click", () => this.cb.onUseTrap());
      this.btnGel.addEventListener("click", () => this.cb.onUseGelScan());
      this.btnStampEq.addEventListener("click", () => this.cb.onStampVerdict("equilibrium"));
      this.btnStampEv.addEventListener("click", () => this.cb.onStampVerdict("evolving"));
      this.btnNextGen.addEventListener("click", () => this.cb.onNextGeneration());
      this.btnReplay.addEventListener("click", () => this.cb.onReplay());
      this.conditionGrid.innerHTML = "";
      for (const id of ALL_CONDITION_IDS) {
        const info = HW_CONDITIONS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cond-btn";
        btn.dataset.cond = id;
        btn.innerHTML = `
        <span class="cond-btn-name">${info.name}</span>
        <span class="cond-btn-sub">Breaks: ${info.hwAssumption}</span>
      `;
        btn.addEventListener("click", () => this.cb.onPickCondition(id));
        this.conditionGrid.appendChild(btn);
      }
    }
    setReadyToStart(highScore) {
      this.btnStart.disabled = false;
      this.titleBestScore.textContent = highScore > 0 ? `High Score: ${highScore}` : "Ready for Field Audit";
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.reportModal.classList.add("hidden");
      this.invModal.classList.add("hidden");
      this.genToast.classList.add("hidden");
      this.hudTopLeft.classList.remove("hud-hidden");
      this.toolDock.classList.remove("hud-hidden");
      this.clipboard.classList.remove("hud-hidden");
    }
    startGeneration(scenario, score, prevP) {
      this.hudGenPill.textContent = `GEN ${scenario.generation} / 5`;
      this.hudScorePill.textContent = `SCORE ${score}`;
      this.hudScenarioTitle.textContent = scenario.title;
      this.hudFieldNoteText.textContent = scenario.fieldNote;
      this.prevPTag.textContent = prevP === null ? "Gen 1 Baseline" : `Prev p = ${prevP.toFixed(2)}`;
      this.censusStamp.classList.add("hidden");
      this.genToast.classList.add("hidden");
      this.invModal.classList.add("hidden");
      this.gelPanel.classList.remove("scanned", "has-mutant");
      this.gelReadoutStatus.textContent = "Standby";
    }
    updateScore(score) {
      this.hudScorePill.textContent = `SCORE ${score}`;
    }
    updateToolCooldowns(trapCd, gelCd, locked) {
      if (locked || trapCd > 0) {
        this.btnTrap.disabled = true;
        this.trapStatus.textContent = trapCd > 0 ? `${Math.ceil(trapCd)}s` : "Wait";
      } else {
        this.btnTrap.disabled = false;
        this.trapStatus.textContent = "Ready [T]";
      }
      if (locked || gelCd > 0) {
        this.btnGel.disabled = true;
        this.gelStatus.textContent = gelCd > 0 ? `${Math.ceil(gelCd)}s` : "Wait";
      } else {
        this.btnGel.disabled = false;
        this.gelStatus.textContent = "Ready [G]";
      }
    }
    flashGelScan(hasMutant) {
      this.gelPanel.classList.add("scanned");
      if (hasMutant) {
        this.gelPanel.classList.add("has-mutant");
        this.gelReadoutStatus.textContent = "A* BAND FOUND!";
      } else {
        this.gelPanel.classList.remove("has-mutant");
        this.gelReadoutStatus.textContent = "A / a Verified";
      }
    }
    updateStats(stats, prevP, canStamp) {
      const pct = Math.min(100, Math.round(stats.total / TARGET_SAMPLE_SIZE * 100));
      this.sampleBadge.textContent = stats.total >= TARGET_SAMPLE_SIZE ? `${stats.total} TAGGED` : `${stats.total} / ${TARGET_SAMPLE_SIZE}`;
      this.sampleFill.style.width = `${pct}%`;
      this.countAA.textContent = String(stats.counts.AA);
      this.countAa.textContent = String(stats.counts.Aa);
      this.countaa.textContent = String(stats.counts.aa);
      this.obsAA.textContent = `${Math.round(stats.obsAA * 100)}%`;
      this.obsAa.textContent = `${Math.round(stats.obsAa * 100)}%`;
      this.obsaa.textContent = `${Math.round(stats.obsaa * 100)}%`;
      if (stats.counts.mutant > 0) {
        this.mutantAlertBar.classList.remove("hidden");
        this.countMutant.textContent = String(stats.counts.mutant);
      } else {
        this.mutantAlertBar.classList.add("hidden");
      }
      this.valP.textContent = stats.total > 0 ? stats.p.toFixed(2) : "\u2014";
      this.valQ.textContent = stats.total > 0 ? stats.q.toFixed(2) : "\u2014";
      if (stats.total > 0 && prevP !== null) {
        const signed = stats.p - prevP;
        const sign = signed >= 0 ? "+" : "";
        this.valDp.textContent = `${sign}${signed.toFixed(2)}`;
        this.valDp.classList.toggle("alert-val", stats.alleleShift >= 0.14);
      } else {
        this.valDp.textContent = "\u2014";
        this.valDp.classList.remove("alert-val");
      }
      if (stats.total > 0) {
        this.valDg.textContent = `${Math.round(stats.maxGenotypeDiff * 100)}%`;
        this.valDg.classList.toggle("alert-val", stats.maxGenotypeDiff >= 0.11);
      } else {
        this.valDg.textContent = "\u2014";
        this.valDg.classList.remove("alert-val");
      }
      const obsAAPct = Math.round(stats.obsAA * 100);
      const obsAaPct = Math.round(stats.obsAa * 100);
      const obsaaPct = Math.round(stats.obsaa * 100);
      const expAAPct = Math.round(stats.expAA * 100);
      const expAaPct = Math.round(stats.expAa * 100);
      const expaaPct = Math.round(stats.expaa * 100);
      this.cmpAATxt.textContent = `Obs ${obsAAPct}% \xB7 p\xB2 ${expAAPct}%`;
      this.cmpAaTxt.textContent = `Obs ${obsAaPct}% \xB7 2pq ${expAaPct}%`;
      this.cmpaaTxt.textContent = `Obs ${obsaaPct}% \xB7 q\xB2 ${expaaPct}%`;
      this.barExpAA.style.width = `${expAAPct}%`;
      this.barObsAA.style.width = `${obsAAPct}%`;
      this.barExpAa.style.width = `${expAaPct}%`;
      this.barObsAa.style.width = `${obsAaPct}%`;
      this.barExpaa.style.width = `${expaaPct}%`;
      this.barObsaa.style.width = `${obsaaPct}%`;
      this.renderPunnettSquare(stats.p, stats.q);
      if (stats.total > 0) {
        this.clipboardInner.classList.add("glow-ping");
        if (this.pingTimer !== null) window.clearTimeout(this.pingTimer);
        this.pingTimer = window.setTimeout(() => {
          this.clipboardInner.classList.remove("glow-ping");
        }, 180);
      }
      const ready = canStamp && stats.total >= MIN_STAMP_SAMPLE;
      this.btnStampEq.disabled = !ready;
      this.btnStampEv.disabled = !ready;
      if (!canStamp) {
        this.verdictHint.textContent = "Audit stamped for this generation";
      } else if (ready) {
        this.verdictHint.textContent = "Ready! Stamp Equilibrium or Evolving";
      } else {
        const rem = MIN_STAMP_SAMPLE - stats.total;
        this.verdictHint.textContent = `Sample ${rem} more ${rem === 1 ? "butterfly" : "butterflies"} to stamp`;
      }
    }
    renderPunnettSquare(pRaw, qRaw) {
      const p = Math.max(0.12, Math.min(0.88, pRaw));
      const q = 1 - p;
      const pad = 18;
      const size = 104;
      const pw = Math.round(p * size);
      const qw = size - pw;
      const x0 = pad;
      const y0 = pad;
      const x1 = x0 + pw;
      const y1 = y0 + pw;
      this.punnettSvg.innerHTML = `
      <text x="${x0 + pw / 2}" y="12" text-anchor="middle" font-family="SpaceMono" font-size="9.5" font-weight="700" fill="#394899">p=${pRaw.toFixed(2)}</text>
      <text x="${x1 + qw / 2}" y="12" text-anchor="middle" font-family="SpaceMono" font-size="9.5" font-weight="700" fill="#d47b1c">q=${qRaw.toFixed(2)}</text>
      <text x="8" y="${y0 + pw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="9.5" font-weight="700" fill="#394899">p</text>
      <text x="8" y="${y1 + qw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="9.5" font-weight="700" fill="#d47b1c">q</text>

      <rect x="${x0}" y="${y0}" width="${pw}" height="${pw}" fill="rgba(57,72,153,0.82)" stroke="#f8f3e6" stroke-width="1.5"/>
      <rect x="${x1}" y="${y0}" width="${qw}" height="${pw}" fill="rgba(29,138,123,0.78)" stroke="#f8f3e6" stroke-width="1.5"/>
      <rect x="${x0}" y="${y1}" width="${pw}" height="${qw}" fill="rgba(29,138,123,0.78)" stroke="#f8f3e6" stroke-width="1.5"/>
      <rect x="${x1}" y="${y1}" width="${qw}" height="${qw}" fill="rgba(212,123,28,0.85)" stroke="#f8f3e6" stroke-width="1.5"/>

      ${pw >= 26 ? `<text x="${x0 + pw / 2}" y="${y0 + pw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="10" font-weight="700" fill="#fff">p\xB2</text>` : ""}
      ${qw >= 22 && pw >= 22 ? `<text x="${x1 + qw / 2}" y="${y0 + pw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="9" font-weight="700" fill="#fff">pq</text>` : ""}
      ${pw >= 22 && qw >= 22 ? `<text x="${x0 + pw / 2}" y="${y1 + qw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="9" font-weight="700" fill="#fff">pq</text>` : ""}
      ${qw >= 24 ? `<text x="${x1 + qw / 2}" y="${y1 + qw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="10" font-weight="700" fill="#fff">q\xB2</text>` : ""}
    `;
    }
    showStamp(verdict) {
      this.censusStamp.classList.remove("hidden", "stamp-evolving");
      void this.censusStamp.offsetWidth;
      if (verdict === "equilibrium") {
        this.censusStampText.textContent = "EQUILIBRIUM VERIFIED";
      } else {
        this.censusStamp.classList.add("stamp-evolving");
        this.censusStampText.textContent = "EVOLUTION DETECTED";
      }
    }
    openInvestigation(scenario, stats, prevP) {
      const cond = scenario.brokenCondition ? HW_CONDITIONS[scenario.brokenCondition] : null;
      this.invClueTitle.textContent = cond ? cond.clueTitle : "Meadow Evidence";
      this.invClueText.textContent = scenario.cluePrompt;
      const dpText = prevP === null ? "Baseline" : `\u0394p = ${stats.p - prevP >= 0 ? "+" : ""}${(stats.p - prevP).toFixed(2)}`;
      const mutText = stats.counts.mutant > 0 ? ` \xB7 Mutant A*: ${stats.counts.mutant}` : "";
      this.invClueMetrics.textContent = `p=${stats.p.toFixed(2)}, q=${stats.q.toFixed(2)} \xB7 ${dpText} \xB7 Max \u0394G=${Math.round(stats.maxGenotypeDiff * 100)}%${mutText}`;
      this.invModal.classList.remove("hidden");
    }
    closeInvestigation() {
      this.invModal.classList.add("hidden");
    }
    showGenerationToast(correct, badge, title, description, isFinalGen) {
      this.genToastBadge.textContent = badge;
      this.genToastBadge.classList.toggle("warn", !correct);
      this.genToastTitle.textContent = title;
      this.genToastDesc.textContent = description;
      this.btnNextGen.textContent = isFinalGen ? "View Report \u2192" : "Next Gen \u2192";
      this.genToast.classList.remove("hidden");
    }
    showFinalReport(results, score, highScore) {
      this.genToast.classList.add("hidden");
      this.invModal.classList.add("hidden");
      let correctChecks = 0;
      let totalChecks = 0;
      this.reportRows.innerHTML = "";
      for (const r of results) {
        totalChecks += 1;
        if (r.verdictCorrect) correctChecks += 1;
        if (r.expectedCondition) {
          totalChecks += 1;
          if (r.conditionCorrect) correctChecks += 1;
        }
        const perfect = r.verdictCorrect && (!r.expectedCondition || r.conditionCorrect);
        const row = document.createElement("div");
        row.className = "rep-row";
        const detail = r.expectedCondition ? HW_CONDITIONS[r.expectedCondition].shortName : "Hardy-Weinberg Equilibrium";
        row.innerHTML = `
        <div>
          <strong>Gen ${r.generation}:</strong> ${detail}
          <span style="color:#53615b;font-family:SpaceMono;font-size:11px;margin-left:6px;">p=${r.stats.p.toFixed(2)} q=${r.stats.q.toFixed(2)}</span>
        </div>
        <span class="rep-tag ${perfect ? "ok" : "miss"}">${perfect ? `+${r.pointsEarned}` : "Review"}</span>
      `;
        this.reportRows.appendChild(row);
      }
      const acc = totalChecks > 0 ? Math.round(correctChecks / totalChecks * 100) : 100;
      this.repScore.textContent = String(score);
      this.repAccuracy.textContent = `${acc}%`;
      this.repHighscore.textContent = String(Math.max(score, highScore));
      this.reportModal.classList.remove("hidden");
    }
  };

  // src/MeadowScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var MeadowScene = class extends import_phaser.default.Scene {
    cb;
    meadowBg;
    meadowWash;
    effectGfx;
    netGfx;
    flowers = [];
    butterflies = [];
    predators = [];
    motes = [];
    activeTrap = null;
    scenario = null;
    isSamplingEnabled = false;
    isDancing = false;
    danceTimer = 0;
    isDraggingNet = false;
    netX = 0;
    netY = 0;
    lastSwooshTime = 0;
    playBounds = new import_phaser.default.Geom.Rectangle(60, 100, 760, 520);
    resizeHandler;
    constructor() {
      super("MeadowScene");
    }
    setCallbacks(cb) {
      this.cb = cb;
    }
    preload() {
      this.load.image("meadow_tile", "assets/backgrounds/meadow_tile.png");
      this.load.image("butterfly_AA_static", "assets/sprites/butterfly_AA.png");
      this.load.image("butterfly_Aa_static", "assets/sprites/butterfly_Aa.png");
      this.load.image("butterfly_aa_static", "assets/sprites/butterfly_aa.png");
      this.load.image("butterfly_mutant", "assets/sprites/butterfly_mutant.png");
      this.load.image("trap_sensor", "assets/sprites/trap_sensor.png");
      this.load.image("predator_dragonfly_static", "assets/sprites/predator_dragonfly.png");
      this.load.image("wildflower_cluster", "assets/sprites/wildflower_cluster.png");
      this.load.spritesheet("butterfly_AA_fly", "assets/sprites/butterfly_AA_fly_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("butterfly_Aa_fly", "assets/sprites/butterfly_Aa_fly_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("butterfly_aa_fly", "assets/sprites/butterfly_aa_fly_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet(
        "predator_dragonfly_fly",
        "assets/sprites/predator_dragonfly_fly_8x4.png",
        {
          frameWidth: 256,
          frameHeight: 256
        }
      );
    }
    create() {
      this.isDraggingNet = false;
      this.netX = 0;
      this.netY = 0;
      this.lastSwooshTime = 0;
      this.createAnimations();
      this.computePlayBounds();
      const w = this.scale.width;
      const h = this.scale.height;
      this.meadowBg = this.add.tileSprite(0, 0, w, h, "meadow_tile").setOrigin(0, 0).setDepth(0);
      this.meadowBg.setTint(15923180);
      this.meadowWash = this.add.rectangle(0, 0, w, h, 14674390, 0.34).setOrigin(0, 0).setDepth(1);
      this.effectGfx = this.add.graphics().setDepth(3);
      this.netGfx = this.add.graphics().setDepth(30);
      this.spawnWildflowers();
      this.spawnTitleButterflies();
      this.input.on("pointerdown", (pointer) => {
        if (!this.isSamplingEnabled) return;
        if (!this.isInsideMeadowInput(pointer.x, pointer.y)) return;
        this.isDraggingNet = true;
        this.netX = pointer.x;
        this.netY = pointer.y;
        this.tryNetSweep(pointer.x, pointer.y, true);
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isSamplingEnabled || !this.isDraggingNet) return;
        if (!pointer.isDown) {
          this.isDraggingNet = false;
          this.netGfx.clear();
          return;
        }
        this.netX = pointer.x;
        this.netY = pointer.y;
        this.tryNetSweep(pointer.x, pointer.y, false);
      });
      this.input.on("pointerup", () => {
        this.isDraggingNet = false;
        this.netGfx.clear();
      });
      this.resizeHandler = () => this.handleResize();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.cb?.onReady();
    }
    createAnimations() {
      if (!this.anims.exists("anim_AA_fly")) {
        this.anims.create({
          key: "anim_AA_fly",
          frames: this.anims.generateFrameNumbers("butterfly_AA_fly", { start: 2, end: 24 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("anim_Aa_fly")) {
        this.anims.create({
          key: "anim_Aa_fly",
          frames: this.anims.generateFrameNumbers("butterfly_Aa_fly", { start: 2, end: 25 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("anim_aa_fly")) {
        this.anims.create({
          key: "anim_aa_fly",
          frames: this.anims.generateFrameNumbers("butterfly_aa_fly", { start: 2, end: 24 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("anim_dragonfly_fly")) {
        this.anims.create({
          key: "anim_dragonfly_fly",
          frames: this.anims.generateFrameNumbers("predator_dragonfly_fly", { start: 1, end: 18 }),
          frameRate: 14,
          repeat: -1
        });
      }
    }
    computePlayBounds() {
      const w = this.scale.width;
      const h = this.scale.height;
      const clipboardWidth = w <= 900 ? 294 : 346;
      const rightMargin = Math.min(clipboardWidth, Math.max(240, w * 0.36));
      const leftPad = 48;
      const topPad = h < 480 ? 86 : 118;
      const bottomPad = h < 480 ? 74 : 96;
      const usableW = Math.max(240, w - rightMargin - leftPad - 18);
      const usableH = Math.max(180, h - topPad - bottomPad);
      this.playBounds.setTo(leftPad, topPad, usableW, usableH);
    }
    isInsideMeadowInput(x, y) {
      return x < this.playBounds.right + 16 && y > 40;
    }
    handleResize() {
      if (!this.meadowBg) return;
      this.meadowBg.setSize(this.scale.width, this.scale.height);
      this.meadowWash?.setSize(this.scale.width, this.scale.height);
      this.computePlayBounds();
      this.repositionWildflowers();
      this.redrawScenarioBackdrop();
      for (const b of this.butterflies) {
        b.sprite.x = import_phaser.default.Math.Clamp(b.sprite.x, this.playBounds.left, this.playBounds.right);
        b.sprite.y = import_phaser.default.Math.Clamp(b.sprite.y, this.playBounds.top, this.playBounds.bottom);
      }
    }
    spawnWildflowers() {
      for (const f of this.flowers) f.destroy();
      this.flowers = [];
      const positions = [
        { rx: 0.14, ry: 0.22, s: 0.34 },
        { rx: 0.82, ry: 0.18, s: 0.32 },
        { rx: 0.24, ry: 0.78, s: 0.36 },
        { rx: 0.76, ry: 0.82, s: 0.35 },
        { rx: 0.52, ry: 0.48, s: 0.28 }
      ];
      for (const p of positions) {
        const img = this.add.image(
          this.playBounds.left + this.playBounds.width * p.rx,
          this.playBounds.top + this.playBounds.height * p.ry,
          "wildflower_cluster"
        ).setScale(p.s).setAlpha(0.86).setDepth(2).setData("rx", p.rx).setData("ry", p.ry);
        this.flowers.push(img);
      }
    }
    repositionWildflowers() {
      for (const f of this.flowers) {
        const rx = f.getData("rx") ?? 0.5;
        const ry = f.getData("ry") ?? 0.5;
        f.setPosition(
          this.playBounds.left + this.playBounds.width * rx,
          this.playBounds.top + this.playBounds.height * ry
        );
      }
    }
    clearEntities() {
      for (const b of this.butterflies) {
        b.sprite.destroy();
        b.shadow.destroy();
        b.ring.destroy();
      }
      this.butterflies = [];
      for (const p of this.predators) {
        p.sprite.destroy();
      }
      this.predators = [];
      for (const m of this.motes) {
        m.gfx.destroy();
      }
      this.motes = [];
      if (this.activeTrap) {
        this.activeTrap.sprite.destroy();
        this.activeTrap.ring.destroy();
        this.activeTrap = null;
      }
      this.effectGfx.clear();
      this.netGfx.clear();
      this.isDancing = false;
      this.danceTimer = 0;
    }
    spawnTitleButterflies() {
      this.clearEntities();
      this.isSamplingEnabled = false;
      const morphs = ["AA", "Aa", "aa", "AA", "Aa", "aa", "Aa", "AA", "aa", "Aa"];
      morphs.forEach((m, i) => {
        const x = import_phaser.default.Math.Between(80, Math.max(200, this.scale.width - 80));
        const y = import_phaser.default.Math.Between(80, Math.max(200, this.scale.height - 80));
        this.createButterfly(m, false, x, y, x, y, 220, i);
      });
    }
    loadScenario(scenario) {
      this.scenario = scenario;
      this.isSamplingEnabled = true;
      this.clearEntities();
      this.computePlayBounds();
      this.redrawScenarioBackdrop();
      const cx = this.playBounds.centerX;
      const cy = this.playBounds.centerY;
      const list = [];
      for (let i = 0; i < scenario.targetCounts.AA; i++) list.push({ morph: "AA", isMutant: false });
      for (let i = 0; i < scenario.targetCounts.Aa; i++) list.push({ morph: "Aa", isMutant: false });
      for (let i = 0; i < scenario.targetCounts.aa; i++) list.push({ morph: "aa", isMutant: false });
      let mutRemaining = scenario.targetCounts.mutant;
      for (let i = 0; i < list.length && mutRemaining > 0; i += 3) {
        list[i].isMutant = true;
        mutRemaining--;
      }
      import_phaser.default.Utils.Array.Shuffle(list);
      list.forEach((item, idx) => {
        let x = import_phaser.default.Math.FloatBetween(this.playBounds.left + 20, this.playBounds.right - 20);
        let y = import_phaser.default.Math.FloatBetween(this.playBounds.top + 20, this.playBounds.bottom - 20);
        let homeX = cx;
        let homeY = cy;
        let homeR = Math.max(this.playBounds.width, this.playBounds.height) * 0.6;
        if (scenario.meadowEffect === "wildfire_bottleneck") {
          const refugeR = Math.min(this.playBounds.width, this.playBounds.height) * 0.28;
          const a = Math.random() * Math.PI * 2;
          const d = Math.random() * refugeR * 0.85;
          x = cx + Math.cos(a) * d;
          y = cy + Math.sin(a) * d;
          homeX = cx;
          homeY = cy;
          homeR = refugeR;
        } else if (scenario.meadowEffect === "mating_clusters") {
          if (item.morph === "AA") {
            homeX = this.playBounds.left + this.playBounds.width * 0.28;
            homeY = this.playBounds.top + this.playBounds.height * 0.34;
            homeR = Math.min(this.playBounds.width, this.playBounds.height) * 0.22;
          } else if (item.morph === "aa") {
            homeX = this.playBounds.left + this.playBounds.width * 0.72;
            homeY = this.playBounds.top + this.playBounds.height * 0.68;
            homeR = Math.min(this.playBounds.width, this.playBounds.height) * 0.22;
          } else {
            homeX = cx;
            homeY = cy;
            homeR = 90;
          }
          const a = Math.random() * Math.PI * 2;
          const d = Math.random() * homeR * 0.75;
          x = homeX + Math.cos(a) * d;
          y = homeY + Math.sin(a) * d;
        }
        this.createButterfly(item.morph, item.isMutant, x, y, homeX, homeY, homeR, idx);
      });
      if (scenario.meadowEffect === "predator") {
        for (let i = 0; i < 2; i++) {
          const spr = this.add.sprite(cx, cy, "predator_dragonfly_fly").setScale(0.32).setDepth(18);
          spr.play("anim_dragonfly_fly");
          this.predators.push({
            sprite: spr,
            angle: i * Math.PI,
            orbitRx: this.playBounds.width * 0.34,
            orbitRy: this.playBounds.height * 0.3,
            speed: 1.05 + i * 0.25
          });
        }
      } else if (scenario.meadowEffect === "migration_wind") {
        for (let i = 0; i < 16; i++) {
          const dot = this.add.circle(
            import_phaser.default.Math.FloatBetween(this.playBounds.left, this.playBounds.right),
            import_phaser.default.Math.FloatBetween(this.playBounds.top, this.playBounds.bottom),
            import_phaser.default.Math.FloatBetween(2, 4),
            16774620,
            0.55
          ).setDepth(16);
          this.motes.push({
            gfx: dot,
            vx: -import_phaser.default.Math.FloatBetween(75, 130),
            vy: import_phaser.default.Math.FloatBetween(-12, 12),
            alpha: 0.55
          });
        }
      } else if (scenario.meadowEffect === "wildfire_bottleneck") {
        for (let i = 0; i < 18; i++) {
          const dot = this.add.circle(
            import_phaser.default.Math.FloatBetween(this.playBounds.left, this.playBounds.right),
            import_phaser.default.Math.FloatBetween(this.playBounds.top, this.playBounds.bottom),
            import_phaser.default.Math.FloatBetween(2, 3.8),
            16742959,
            0.7
          ).setDepth(16);
          this.motes.push({
            gfx: dot,
            vx: import_phaser.default.Math.FloatBetween(-18, 18),
            vy: -import_phaser.default.Math.FloatBetween(24, 52),
            alpha: 0.7
          });
        }
      } else if (scenario.meadowEffect === "mutant_spores") {
        for (let i = 0; i < 20; i++) {
          const dot = this.add.circle(
            import_phaser.default.Math.FloatBetween(this.playBounds.left, this.playBounds.right),
            import_phaser.default.Math.FloatBetween(this.playBounds.top, this.playBounds.bottom),
            import_phaser.default.Math.FloatBetween(2.5, 4.5),
            14837503,
            0.65
          ).setDepth(16);
          this.motes.push({
            gfx: dot,
            vx: import_phaser.default.Math.FloatBetween(-16, 16),
            vy: import_phaser.default.Math.FloatBetween(-16, 16),
            alpha: 0.65
          });
        }
      }
    }
    redrawScenarioBackdrop() {
      this.effectGfx.clear();
      if (!this.scenario) return;
      const cx = this.playBounds.centerX;
      const cy = this.playBounds.centerY;
      if (this.scenario.meadowEffect === "wildfire_bottleneck") {
        const refugeR = Math.min(this.playBounds.width, this.playBounds.height) * 0.31;
        this.effectGfx.lineStyle(54, 2890514, 0.58);
        this.effectGfx.strokeCircle(cx, cy, refugeR + 36);
        this.effectGfx.lineStyle(3, 15233834, 0.72);
        this.effectGfx.strokeCircle(cx, cy, refugeR + 8);
      } else if (this.scenario.meadowEffect === "mating_clusters") {
        const r = Math.min(this.playBounds.width, this.playBounds.height) * 0.24;
        const ax = this.playBounds.left + this.playBounds.width * 0.28;
        const ay = this.playBounds.top + this.playBounds.height * 0.34;
        const bx = this.playBounds.left + this.playBounds.width * 0.72;
        const by = this.playBounds.top + this.playBounds.height * 0.68;
        this.effectGfx.fillStyle(3754137, 0.14);
        this.effectGfx.fillCircle(ax, ay, r);
        this.effectGfx.lineStyle(2, 3754137, 0.55);
        this.effectGfx.strokeCircle(ax, ay, r);
        this.effectGfx.fillStyle(13925148, 0.15);
        this.effectGfx.fillCircle(bx, by, r);
        this.effectGfx.lineStyle(2, 13925148, 0.55);
        this.effectGfx.strokeCircle(bx, by, r);
      } else if (this.scenario.meadowEffect === "migration_wind") {
        this.effectGfx.lineStyle(2, 16315366, 0.45);
        for (let i = 0; i < 4; i++) {
          const y = this.playBounds.top + this.playBounds.height * (0.2 + i * 0.2);
          this.effectGfx.beginPath();
          this.effectGfx.moveTo(this.playBounds.right + 10, y);
          this.effectGfx.lineTo(this.playBounds.left + 40, y + 10);
          this.effectGfx.strokePath();
        }
      }
    }
    createButterfly(morph, isMutant, x, y, homeX, homeY, homeRadius, index) {
      const baseScale = this.scale.height < 480 ? 0.21 : 0.24;
      const shadow = this.add.ellipse(x + 6, y + 10, 34, 22, 1451549, 0.22).setDepth(7);
      const ring = this.add.circle(x, y, 26, isMutant ? 14239471 : 16044894, 0).setStrokeStyle(2.5, isMutant ? 15235577 : 16044894, isMutant ? 0.65 : 0).setDepth(8);
      const texKey = isMutant ? "butterfly_mutant" : morph === "AA" ? "butterfly_AA_fly" : morph === "Aa" ? "butterfly_Aa_fly" : "butterfly_aa_fly";
      const sprite = this.add.sprite(x, y, texKey).setScale(baseScale).setDepth(10);
      if (!isMutant) {
        const animKey = morph === "AA" ? "anim_AA_fly" : morph === "Aa" ? "anim_Aa_fly" : "anim_aa_fly";
        sprite.play({ key: animKey, startFrame: index % 12 });
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = import_phaser.default.Math.FloatBetween(38, 66);
      this.butterflies.push({
        sprite,
        shadow,
        ring,
        morph,
        isMutant,
        tagged: false,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        wanderAngle: angle,
        speed,
        homeX,
        homeY,
        homeRadius,
        danceAngle: index / 25 * Math.PI * 2,
        danceRadius: 60 + index % 3 * 42,
        baseScale,
        phaseOffset: index * 0.7
      });
    }
    tryNetSweep(x, y, isInitialTap) {
      const now = this.time.now;
      if (isInitialTap || now - this.lastSwooshTime > 260) {
        this.lastSwooshTime = now;
        this.cb?.onNetSwoosh();
      }
      const radius = isInitialTap ? 54 : 48;
      this.netGfx.clear();
      this.netGfx.fillStyle(16315366, 0.22);
      this.netGfx.fillCircle(x, y, radius);
      this.netGfx.lineStyle(3, 13936979, 0.92);
      this.netGfx.strokeCircle(x, y, radius);
      for (const b of this.butterflies) {
        if (b.tagged) continue;
        const dist = import_phaser.default.Math.Distance.Between(x, y, b.sprite.x, b.sprite.y);
        if (dist <= radius + 16) {
          this.tagButterfly(b);
        }
      }
      if (isInitialTap) {
        this.time.delayedCall(150, () => {
          if (!this.isDraggingNet) this.netGfx.clear();
        });
      }
    }
    tagButterfly(b) {
      if (b.tagged) return;
      b.tagged = true;
      const tagColor = b.isMutant ? 15235577 : b.morph === "AA" ? 6518758 : b.morph === "Aa" ? 3065014 : 16032310;
      b.ring.setStrokeStyle(3, tagColor, 0.95);
      b.ring.setFillStyle(tagColor, 0.14);
      this.tweens.add({
        targets: b.sprite,
        scaleX: b.baseScale * 1.24,
        scaleY: b.baseScale * 1.24,
        duration: 130,
        yoyo: true,
        ease: "Back.easeOut"
      });
      const labelStr = b.isMutant ? `+${b.morph} (A*)` : `+${b.morph}`;
      const txt = this.add.text(b.sprite.x, b.sprite.y - 20, labelStr, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: b.isMutant ? "#9a2f8c" : b.morph === "AA" ? "#394899" : b.morph === "Aa" ? "#1d8a7b" : "#d47b1c",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(28);
      this.tweens.add({
        targets: txt,
        y: txt.y - 34,
        alpha: 0,
        duration: 750,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
      this.cb?.onButterflyTagged(b.morph, b.isMutant);
    }
    deployAutoTrap() {
      if (!this.isSamplingEnabled) return false;
      if (this.activeTrap) {
        this.activeTrap.sprite.destroy();
        this.activeTrap.ring.destroy();
      }
      const x = this.playBounds.centerX + import_phaser.default.Math.Between(-60, 60);
      const y = this.playBounds.centerY + import_phaser.default.Math.Between(-50, 50);
      const ring = this.add.circle(x, y, 24, 6022072, 0.16).setStrokeStyle(2.5, 6022072, 0.9).setDepth(6);
      const sprite = this.add.image(x, y, "trap_sensor").setScale(0.24).setDepth(14);
      this.activeTrap = {
        sprite,
        ring,
        x,
        y,
        timeLeft: 4,
        tagTimer: 0.45,
        taggedCount: 0,
        maxTags: 5
      };
      return true;
    }
    triggerGelScanner() {
      if (!this.isSamplingEnabled) return { tagged: 0, foundMutant: false };
      const cx = this.playBounds.centerX;
      const cy = this.playBounds.centerY;
      const pulse = this.add.circle(cx, cy, 24, 3725737, 0.14).setStrokeStyle(4, 3725737, 0.95).setDepth(26);
      this.tweens.add({
        targets: pulse,
        radius: Math.max(this.playBounds.width, this.playBounds.height) * 0.65,
        alpha: 0,
        duration: 580,
        ease: "Cubic.easeOut",
        onComplete: () => pulse.destroy()
      });
      const untagged = this.butterflies.filter((b) => !b.tagged);
      const batch = untagged.slice(0, 6);
      let foundMutant = false;
      batch.forEach((b, idx) => {
        if (b.isMutant) foundMutant = true;
        this.time.delayedCall(idx * 65, () => {
          if (!b.tagged) this.tagButterfly(b);
        });
      });
      const anyMutant = foundMutant || this.butterflies.some((b) => b.isMutant);
      return { tagged: batch.length, foundMutant: anyMutant };
    }
    tagAllRemainingForTest() {
      for (const b of this.butterflies) {
        if (!b.tagged) this.tagButterfly(b);
      }
    }
    setSamplingEnabled(enabled) {
      this.isSamplingEnabled = enabled;
      if (!enabled) {
        this.isDraggingNet = false;
        this.netGfx.clear();
      }
    }
    playMorphDance() {
      this.isSamplingEnabled = false;
      this.isDancing = true;
      this.danceTimer = 0;
      const cx = this.playBounds.centerX;
      const cy = this.playBounds.centerY;
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * Math.PI * 2;
        const star = this.add.circle(cx, cy, import_phaser.default.Math.FloatBetween(3, 6), i % 2 === 0 ? 16176490 : 6022072, 0.95).setDepth(29);
        this.tweens.add({
          targets: star,
          x: cx + Math.cos(a) * import_phaser.default.Math.FloatBetween(80, 180),
          y: cy + Math.sin(a) * import_phaser.default.Math.FloatBetween(80, 160),
          alpha: 0,
          scale: 0.2,
          duration: 900,
          ease: "Cubic.easeOut",
          onComplete: () => star.destroy()
        });
      }
    }
    getPlayerCursor() {
      return { x: Math.round(this.netX), y: Math.round(this.netY) };
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.simStep(dt);
    }
    simStep(dt) {
      const cx = this.playBounds.centerX;
      const cy = this.playBounds.centerY;
      if (this.isDancing) {
        this.danceTimer += dt;
        for (const b of this.butterflies) {
          b.danceAngle += dt * 2.1;
          const r = b.danceRadius + Math.sin(this.danceTimer * 4 + b.phaseOffset) * 14;
          const tx = cx + Math.cos(b.danceAngle) * r;
          const ty = cy + Math.sin(b.danceAngle) * r * 0.78;
          const dx = tx - b.sprite.x;
          const dy = ty - b.sprite.y;
          b.sprite.x += dx * Math.min(1, dt * 4.5);
          b.sprite.y += dy * Math.min(1, dt * 4.5);
          b.sprite.rotation = Math.atan2(dy, dx) + Math.PI / 2;
          b.shadow.setPosition(b.sprite.x + 6, b.sprite.y + 10);
          b.ring.setPosition(b.sprite.x, b.sprite.y);
        }
      } else {
        for (const b of this.butterflies) {
          b.wanderAngle += import_phaser.default.Math.FloatBetween(-2.2, 2.2) * dt;
          if (this.activeTrap && !b.tagged) {
            const dTrap = import_phaser.default.Math.Distance.Between(
              b.sprite.x,
              b.sprite.y,
              this.activeTrap.x,
              this.activeTrap.y
            );
            if (dTrap < 220) {
              const toTrap = Math.atan2(
                this.activeTrap.y - b.sprite.y,
                this.activeTrap.x - b.sprite.x
              );
              b.wanderAngle = import_phaser.default.Math.Angle.RotateTo(b.wanderAngle, toTrap, dt * 3.5);
            }
          }
          let windVx = 0;
          if (this.scenario?.meadowEffect === "migration_wind" && b.morph === "aa") {
            windVx = -24;
          }
          b.vx = Math.cos(b.wanderAngle) * b.speed + windVx;
          b.vy = Math.sin(b.wanderAngle) * b.speed;
          b.sprite.x += b.vx * dt;
          b.sprite.y += b.vy * dt;
          if (this.scenario?.meadowEffect === "wildfire_bottleneck" || this.scenario?.meadowEffect === "mating_clusters") {
            const distHome = import_phaser.default.Math.Distance.Between(
              b.sprite.x,
              b.sprite.y,
              b.homeX,
              b.homeY
            );
            if (distHome > b.homeRadius) {
              b.wanderAngle = Math.atan2(b.homeY - b.sprite.y, b.homeX - b.sprite.x);
            }
          }
          const pad = 16;
          if (b.sprite.x < this.playBounds.left + pad) {
            if (this.scenario?.meadowEffect === "migration_wind" && b.morph === "aa") {
              b.sprite.x = this.playBounds.right - pad;
            } else {
              b.sprite.x = this.playBounds.left + pad;
              b.wanderAngle = Math.PI - b.wanderAngle;
            }
          } else if (b.sprite.x > this.playBounds.right - pad) {
            b.sprite.x = this.playBounds.right - pad;
            b.wanderAngle = Math.PI - b.wanderAngle;
          }
          if (b.sprite.y < this.playBounds.top + pad) {
            b.sprite.y = this.playBounds.top + pad;
            b.wanderAngle = -b.wanderAngle;
          } else if (b.sprite.y > this.playBounds.bottom - pad) {
            b.sprite.y = this.playBounds.bottom - pad;
            b.wanderAngle = -b.wanderAngle;
          }
          b.sprite.rotation = Math.atan2(b.vy, b.vx) + Math.PI / 2;
          if (b.isMutant) {
            const beat = 1 + Math.sin(this.time.now * 0.014 + b.phaseOffset) * 0.1;
            b.sprite.setScale(b.baseScale * beat, b.baseScale);
          }
          b.shadow.setPosition(b.sprite.x + 6, b.sprite.y + 10);
          b.ring.setPosition(b.sprite.x, b.sprite.y);
        }
      }
      for (const p of this.predators) {
        p.angle += p.speed * dt;
        const nx = cx + Math.cos(p.angle) * p.orbitRx;
        const ny = cy + Math.sin(p.angle * 1.4) * p.orbitRy;
        const dx = nx - p.sprite.x;
        const dy = ny - p.sprite.y;
        p.sprite.setPosition(nx, ny);
        p.sprite.rotation = Math.atan2(dy, dx) + Math.PI / 2;
      }
      for (const m of this.motes) {
        m.gfx.x += m.vx * dt;
        m.gfx.y += m.vy * dt;
        if (m.gfx.x < this.playBounds.left) m.gfx.x = this.playBounds.right;
        if (m.gfx.x > this.playBounds.right) m.gfx.x = this.playBounds.left;
        if (m.gfx.y < this.playBounds.top) m.gfx.y = this.playBounds.bottom;
        if (m.gfx.y > this.playBounds.bottom) m.gfx.y = this.playBounds.top;
      }
      if (this.activeTrap) {
        this.activeTrap.timeLeft -= dt;
        this.activeTrap.tagTimer -= dt;
        const pulseR = 26 + this.time.now * 0.07 % 58;
        this.activeTrap.ring.setRadius(pulseR);
        this.activeTrap.ring.setAlpha(Math.max(0.08, 1 - pulseR / 90));
        if (this.activeTrap.tagTimer <= 0 && this.activeTrap.taggedCount < this.activeTrap.maxTags) {
          this.activeTrap.tagTimer = 0.55;
          let best = null;
          let bestDist = Infinity;
          for (const b of this.butterflies) {
            if (b.tagged) continue;
            const d = import_phaser.default.Math.Distance.Between(
              this.activeTrap.x,
              this.activeTrap.y,
              b.sprite.x,
              b.sprite.y
            );
            if (d < bestDist) {
              bestDist = d;
              best = b;
            }
          }
          if (best) {
            this.tagButterfly(best);
            this.activeTrap.taggedCount += 1;
          }
        }
        if (this.activeTrap.timeLeft <= 0 || this.activeTrap.taggedCount >= this.activeTrap.maxTags) {
          this.activeTrap.sprite.destroy();
          this.activeTrap.ring.destroy();
          this.activeTrap = null;
        }
      }
    }
  };

  // src/main.ts
  var DEFAULT_PROFILE = {
    schemaVersion: 1,
    highScore: 0,
    runsCompleted: 0,
    bestAccuracy: 0,
    conditionsMastered: []
  };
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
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
  var HardyWeinbergApp = class {
    phaserGame;
    scene;
    ui;
    profile = structuredClone(DEFAULT_PROFILE);
    screen = "title";
    phase = "sampling";
    runIndex = 0;
    scenarios = [];
    genIndex = 0;
    score = 0;
    prevP = null;
    counts = { AA: 0, Aa: 0, aa: 0, mutant: 0 };
    stats = computeCensusStats(this.counts, null);
    results = [];
    pendingVerdict = null;
    trapCooldown = 0;
    gelCooldown = 0;
    isPaused = false;
    async boot() {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const loaded = await loadState("hw_census_profile", DEFAULT_PROFILE);
      this.profile = {
        ...structuredClone(DEFAULT_PROFILE),
        ...loaded && typeof loaded === "object" ? loaded : {},
        highScore: Number.isFinite(loaded?.highScore) ? Number(loaded.highScore) : 0,
        runsCompleted: Number.isFinite(loaded?.runsCompleted) ? Number(loaded.runsCompleted) : 0,
        bestAccuracy: Number.isFinite(loaded?.bestAccuracy) ? Number(loaded.bestAccuracy) : 0,
        conditionsMastered: Array.isArray(loaded?.conditionsMastered) ? loaded.conditionsMastered : []
      };
      this.ui = new ClipboardUI({
        onStartGame: () => this.startNewRun(),
        onToggleMute: () => {
          const muted = sanctuaryAudio.toggleMute();
          this.ui.setMuted(muted);
        },
        onUseTrap: () => this.activateTrap(),
        onUseGelScan: () => this.activateGelScan(),
        onStampVerdict: (verdict) => this.handleVerdictStamp(verdict),
        onPickCondition: (cond) => this.handleConditionSelection(cond),
        onNextGeneration: () => this.advanceGeneration(),
        onReplay: () => this.startNewRun()
      });
      this.ui.setMuted(sanctuaryAudio.isMuted());
      this.scene = new MeadowScene();
      this.scene.setCallbacks({
        onReady: () => {
          this.ui.setReadyToStart(this.profile.highScore);
          this.syncWindowHandle();
        },
        onButterflyTagged: (morph, isMutant) => this.handleButterflyTagged(morph, isMutant),
        onNetSwoosh: () => sanctuaryAudio.playNetSwoosh()
      });
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#2f4b3c",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          width: "100%",
          height: "100%"
        },
        render: {
          mipmapFilter: "LINEAR_MIPMAP_LINEAR",
          antialias: true
        },
        callbacks: {
          postBoot: enableTileSpriteHardwareRepeat
        },
        scene: [this.scene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startNewRun();
          return;
        }
        if (this.screen !== "playing" || this.phase !== "sampling") return;
        if (e.key === "t" || e.key === "T") this.activateTrap();
        if (e.key === "g" || e.key === "G") this.activateGelScan();
      });
      window.setInterval(() => {
        if (!this.isPaused && this.screen === "playing") {
          this.tickCooldowns(0.25);
        }
      }, 250);
      registerAutoSave(() => ({ hw_census_profile: this.profile }), { intervalMs: 15e3 });
      this.registerWindowHandle();
    }
    tickCooldowns(dt) {
      if (this.trapCooldown > 0) this.trapCooldown = Math.max(0, this.trapCooldown - dt);
      if (this.gelCooldown > 0) this.gelCooldown = Math.max(0, this.gelCooldown - dt);
      this.ui.updateToolCooldowns(
        this.trapCooldown,
        this.gelCooldown,
        this.phase !== "sampling"
      );
    }
    startNewRun() {
      sanctuaryAudio.playUiClick();
      void sanctuaryAudio.initAndPlayBgm();
      this.screen = "playing";
      this.scenarios = buildAuditRun(this.runIndex++);
      this.genIndex = 0;
      this.score = 0;
      this.prevP = null;
      this.results = [];
      this.ui.showGameplay();
      this.beginGeneration(0);
    }
    beginGeneration(idx) {
      this.genIndex = idx;
      this.phase = "sampling";
      this.pendingVerdict = null;
      this.counts = { AA: 0, Aa: 0, aa: 0, mutant: 0 };
      this.stats = computeCensusStats(this.counts, this.prevP);
      this.trapCooldown = 0;
      this.gelCooldown = 0;
      const scenario = this.scenarios[idx];
      this.ui.startGeneration(scenario, this.score, this.prevP);
      this.ui.updateStats(this.stats, this.prevP, true);
      this.ui.updateToolCooldowns(0, 0, false);
      this.scene.loadScenario(scenario);
      this.syncWindowHandle();
    }
    handleButterflyTagged(morph, isMutant) {
      if (this.phase !== "sampling") return;
      this.counts[morph] += 1;
      if (isMutant) this.counts.mutant += 1;
      sanctuaryAudio.playDataPing(morph, isMutant);
      this.stats = computeCensusStats(this.counts, this.prevP);
      this.ui.updateStats(this.stats, this.prevP, true);
      this.syncWindowHandle();
    }
    activateTrap() {
      if (this.phase !== "sampling" || this.trapCooldown > 0) return;
      if (this.scene.deployAutoTrap()) {
        this.trapCooldown = 6.5;
        sanctuaryAudio.playTrapDeploy();
        this.ui.updateToolCooldowns(this.trapCooldown, this.gelCooldown, false);
      }
    }
    activateGelScan() {
      if (this.phase !== "sampling" || this.gelCooldown > 0) return;
      const res = this.scene.triggerGelScanner();
      if (res.tagged > 0) {
        this.gelCooldown = 6;
        sanctuaryAudio.playGelScan();
        this.ui.flashGelScan(res.foundMutant);
        this.ui.updateToolCooldowns(this.trapCooldown, this.gelCooldown, false);
      }
    }
    handleVerdictStamp(verdict) {
      if (this.phase !== "sampling" || this.stats.total < MIN_STAMP_SAMPLE) return;
      const scenario = this.scenarios[this.genIndex];
      const expectedVerdict = scenario.isEquilibrium ? "equilibrium" : "evolving";
      const verdictCorrect = verdict === expectedVerdict;
      this.pendingVerdict = verdict;
      this.scene.setSamplingEnabled(false);
      this.ui.updateStats(this.stats, this.prevP, false);
      this.ui.updateToolCooldowns(this.trapCooldown, this.gelCooldown, true);
      this.ui.showStamp(expectedVerdict);
      sanctuaryAudio.playStampThud(verdictCorrect);
      if (!scenario.isEquilibrium) {
        this.phase = "investigating";
        this.syncWindowHandle();
        window.setTimeout(() => {
          if (this.phase === "investigating") {
            this.ui.openInvestigation(scenario, this.stats, this.prevP);
          }
        }, 420);
        return;
      }
      const points = verdictCorrect ? 200 : 40;
      this.score += points;
      this.ui.updateScore(this.score);
      this.results.push({
        generation: scenario.generation,
        scenarioTitle: scenario.title,
        expectedVerdict,
        playerVerdict: verdict,
        verdictCorrect,
        expectedCondition: null,
        playerCondition: null,
        conditionCorrect: true,
        stats: { ...this.stats },
        pointsEarned: points
      });
      this.finishGenerationCelebration(
        verdictCorrect,
        verdictCorrect ? "EQUILIBRIUM VERIFIED" : "ACTUALLY EQUILIBRIUM",
        verdictCorrect ? `Generation ${scenario.generation} Verified! +${points}` : "Equilibrium Missed",
        verdictCorrect ? `Observed frequencies matched p\xB2 + 2pq + q\xB2 (p=${this.stats.p.toFixed(2)}, q=${this.stats.q.toFixed(2)}).` : `Observed morphs stayed close to p\xB2 + 2pq + q\xB2 with no allele shift\u2014this generation was in Hardy-Weinberg Equilibrium.`
      );
    }
    handleConditionSelection(chosen) {
      if (this.phase !== "investigating") return;
      const scenario = this.scenarios[this.genIndex];
      const expectedCond = scenario.brokenCondition;
      const condCorrect = chosen === expectedCond;
      const verdictCorrect = this.pendingVerdict === "evolving";
      this.ui.closeInvestigation();
      sanctuaryAudio.playStampThud(condCorrect);
      const points = (verdictCorrect ? 150 : 40) + (condCorrect ? 150 : 0);
      this.score += points;
      this.ui.updateScore(this.score);
      if (condCorrect && !this.profile.conditionsMastered.includes(expectedCond)) {
        this.profile.conditionsMastered.push(expectedCond);
      }
      const info = HW_CONDITIONS[expectedCond];
      this.results.push({
        generation: scenario.generation,
        scenarioTitle: scenario.title,
        expectedVerdict: "evolving",
        playerVerdict: this.pendingVerdict ?? "evolving",
        verdictCorrect,
        expectedCondition: expectedCond,
        playerCondition: chosen,
        conditionCorrect: condCorrect,
        stats: { ...this.stats },
        pointsEarned: points
      });
      this.finishGenerationCelebration(
        verdictCorrect && condCorrect,
        condCorrect ? info.shortName.toUpperCase() : `CAUSE: ${info.shortName.toUpperCase()}`,
        condCorrect ? `Pinpointed ${info.shortName}! +${points}` : `Broken Condition: ${info.shortName}`,
        info.explanation
      );
    }
    finishGenerationCelebration(celebrate, badge, title, description) {
      this.phase = "celebrating";
      this.prevP = this.stats.p;
      if (celebrate) {
        this.scene.playMorphDance();
        sanctuaryAudio.playMorphDance();
      }
      const isFinal = this.genIndex >= this.scenarios.length - 1;
      this.ui.showGenerationToast(celebrate, badge, title, description, isFinal);
      this.syncWindowHandle();
    }
    advanceGeneration() {
      sanctuaryAudio.playUiClick();
      if (this.genIndex + 1 < this.scenarios.length) {
        this.beginGeneration(this.genIndex + 1);
        return;
      }
      this.screen = "gameover";
      this.phase = "report";
      this.profile.runsCompleted += 1;
      this.profile.highScore = Math.max(this.profile.highScore, this.score);
      void saveState("hw_census_profile", this.profile);
      this.ui.showFinalReport(this.results, this.score, this.profile.highScore);
      this.syncWindowHandle();
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          phase: this.phase,
          score: this.score,
          lives: 5,
          generation: this.genIndex + 1,
          sampledCount: this.stats.total,
          targetSample: TARGET_SAMPLE_SIZE,
          p: Number(this.stats.p.toFixed(3)),
          q: Number(this.stats.q.toFixed(3)),
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene?.simStep(dt);
            this.tickCooldowns(dt);
          }
          this.syncWindowHandle();
        },
        pause: () => {
          this.isPaused = true;
          this.scene?.scene.pause();
        },
        resume: () => {
          this.isPaused = false;
          this.scene?.scene.resume();
        },
        startAudit: () => this.startNewRun(),
        quickSampleAll: () => this.scene?.tagAllRemainingForTest()
      };
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state = {
        screen: this.screen,
        phase: this.phase,
        score: this.score,
        lives: 5,
        generation: this.genIndex + 1,
        sampledCount: this.stats.total,
        targetSample: TARGET_SAMPLE_SIZE,
        p: Number(this.stats.p.toFixed(3)),
        q: Number(this.stats.q.toFixed(3)),
        player: this.scene ? this.scene.getPlayerCursor() : { x: 0, y: 0 }
      };
    }
  };
  var app = new HardyWeinbergApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW53Y3kxWS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2dlbmV0aWNzLnRzIiwgIi4uL3NyYy9jbGlwYm9hcmRVaS50cyIsICIuLi9zcmMvTWVhZG93U2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IHNhbmN0dWFyeUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDbGlwYm9hcmRVSSB9IGZyb20gJy4vY2xpcGJvYXJkVWknO1xuaW1wb3J0IHtcbiAgYnVpbGRBdWRpdFJ1bixcbiAgY29tcHV0ZUNlbnN1c1N0YXRzLFxuICBIV19DT05ESVRJT05TLFxuICBNSU5fU1RBTVBfU0FNUExFLFxuICBUQVJHRVRfU0FNUExFX1NJWkUsXG59IGZyb20gJy4vZ2VuZXRpY3MnO1xuaW1wb3J0IHsgTWVhZG93U2NlbmUgfSBmcm9tICcuL01lYWRvd1NjZW5lJztcbmltcG9ydCB7XG4gIEF1ZGl0UGhhc2UsXG4gIENlbnN1c1N0YXRzLFxuICBHZW5lcmF0aW9uUmVzdWx0LFxuICBHZW5lcmF0aW9uU2NlbmFyaW8sXG4gIEhXQ29uZGl0aW9uSWQsXG4gIE1vcnBoQ291bnRzLFxuICBNb3JwaFR5cGUsXG4gIFNhdmVkUHJvZmlsZSxcbiAgU2NyZWVuU3RhdGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1BST0ZJTEU6IFNhdmVkUHJvZmlsZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBydW5zQ29tcGxldGVkOiAwLFxuICBiZXN0QWNjdXJhY3k6IDAsXG4gIGNvbmRpdGlvbnNNYXN0ZXJlZDogW10sXG59O1xuXG4vLyBQaGFzZXIgNCBUaWxlU3ByaXRlIGhhcmR3YXJlLXJlcGVhdCBtaXBtYXAgc2VhbSBmaXhcbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IHVua25vd24gfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwgeyBfcmVuZGVyT3B0aW9uczogeyB3cmFwRnJhbWU6IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bjogKGN0eDogdW5rbm93biwgZ286IHVua25vd24sIGVsOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgICBmcmFtZT86IHtcbiAgICAgICAgICB1MDogbnVtYmVyO1xuICAgICAgICAgIHYwOiBudW1iZXI7XG4gICAgICAgICAgdTE6IG51bWJlcjtcbiAgICAgICAgICB2MTogbnVtYmVyO1xuICAgICAgICAgIHNvdXJjZT86IHsgZ2xUZXh0dXJlPzogeyB3cmFwUzogbnVtYmVyOyB3cmFwVDogbnVtYmVyIH0gfTtcbiAgICAgICAgfTtcbiAgICAgICAgdXZNYXRyaXg6IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGY/LnUwID09PSAwICYmXG4gICAgICBmPy52MCA9PT0gMSAmJlxuICAgICAgZj8udTEgPT09IDEgJiZcbiAgICAgIGY/LnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuY2xhc3MgSGFyZHlXZWluYmVyZ0FwcCB7XG4gIHByaXZhdGUgcGhhc2VyR2FtZSE6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHNjZW5lITogTWVhZG93U2NlbmU7XG4gIHByaXZhdGUgdWkhOiBDbGlwYm9hcmRVSTtcbiAgcHJpdmF0ZSBwcm9maWxlOiBTYXZlZFByb2ZpbGUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9QUk9GSUxFKTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBBdWRpdFBoYXNlID0gJ3NhbXBsaW5nJztcbiAgcHJpdmF0ZSBydW5JbmRleCA9IDA7XG4gIHByaXZhdGUgc2NlbmFyaW9zOiBHZW5lcmF0aW9uU2NlbmFyaW9bXSA9IFtdO1xuICBwcml2YXRlIGdlbkluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgcHJldlA6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvdW50czogTW9ycGhDb3VudHMgPSB7IEFBOiAwLCBBYTogMCwgYWE6IDAsIG11dGFudDogMCB9O1xuICBwcml2YXRlIHN0YXRzOiBDZW5zdXNTdGF0cyA9IGNvbXB1dGVDZW5zdXNTdGF0cyh0aGlzLmNvdW50cywgbnVsbCk7XG4gIHByaXZhdGUgcmVzdWx0czogR2VuZXJhdGlvblJlc3VsdFtdID0gW107XG4gIHByaXZhdGUgcGVuZGluZ1ZlcmRpY3Q6ICdlcXVpbGlicml1bScgfCAnZXZvbHZpbmcnIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB0cmFwQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGdlbENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBhc3luYyBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIC8vIFdhaXQgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIGJlZm9yZSByZW5kZXJpbmdcbiAgICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9XG5cbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlZFByb2ZpbGU+PignaHdfY2Vuc3VzX3Byb2ZpbGUnLCBERUZBVUxUX1BST0ZJTEUpO1xuICAgIHRoaXMucHJvZmlsZSA9IHtcbiAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1BST0ZJTEUpLFxuICAgICAgLi4uKGxvYWRlZCAmJiB0eXBlb2YgbG9hZGVkID09PSAnb2JqZWN0JyA/IGxvYWRlZCA6IHt9KSxcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8uaGlnaFNjb3JlKSA/IE51bWJlcihsb2FkZWQuaGlnaFNjb3JlKSA6IDAsXG4gICAgICBydW5zQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5ydW5zQ29tcGxldGVkKSA/IE51bWJlcihsb2FkZWQucnVuc0NvbXBsZXRlZCkgOiAwLFxuICAgICAgYmVzdEFjY3VyYWN5OiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5iZXN0QWNjdXJhY3kpID8gTnVtYmVyKGxvYWRlZC5iZXN0QWNjdXJhY3kpIDogMCxcbiAgICAgIGNvbmRpdGlvbnNNYXN0ZXJlZDogQXJyYXkuaXNBcnJheShsb2FkZWQ/LmNvbmRpdGlvbnNNYXN0ZXJlZClcbiAgICAgICAgPyBsb2FkZWQuY29uZGl0aW9uc01hc3RlcmVkXG4gICAgICAgIDogW10sXG4gICAgfTtcblxuICAgIHRoaXMudWkgPSBuZXcgQ2xpcGJvYXJkVUkoe1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnROZXdSdW4oKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHNhbmN0dWFyeUF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy51aS5zZXRNdXRlZChtdXRlZCk7XG4gICAgICB9LFxuICAgICAgb25Vc2VUcmFwOiAoKSA9PiB0aGlzLmFjdGl2YXRlVHJhcCgpLFxuICAgICAgb25Vc2VHZWxTY2FuOiAoKSA9PiB0aGlzLmFjdGl2YXRlR2VsU2NhbigpLFxuICAgICAgb25TdGFtcFZlcmRpY3Q6ICh2ZXJkaWN0KSA9PiB0aGlzLmhhbmRsZVZlcmRpY3RTdGFtcCh2ZXJkaWN0KSxcbiAgICAgIG9uUGlja0NvbmRpdGlvbjogKGNvbmQpID0+IHRoaXMuaGFuZGxlQ29uZGl0aW9uU2VsZWN0aW9uKGNvbmQpLFxuICAgICAgb25OZXh0R2VuZXJhdGlvbjogKCkgPT4gdGhpcy5hZHZhbmNlR2VuZXJhdGlvbigpLFxuICAgICAgb25SZXBsYXk6ICgpID0+IHRoaXMuc3RhcnROZXdSdW4oKSxcbiAgICB9KTtcbiAgICB0aGlzLnVpLnNldE11dGVkKHNhbmN0dWFyeUF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IE1lYWRvd1NjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5zZXRDYWxsYmFja3Moe1xuICAgICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgICB0aGlzLnVpLnNldFJlYWR5VG9TdGFydCh0aGlzLnByb2ZpbGUuaGlnaFNjb3JlKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgb25CdXR0ZXJmbHlUYWdnZWQ6IChtb3JwaCwgaXNNdXRhbnQpID0+IHRoaXMuaGFuZGxlQnV0dGVyZmx5VGFnZ2VkKG1vcnBoLCBpc011dGFudCksXG4gICAgICBvbk5ldFN3b29zaDogKCkgPT4gc2FuY3R1YXJ5QXVkaW8ucGxheU5ldFN3b29zaCgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmY0YjNjJyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIHdpZHRoOiAnMTAwJScsXG4gICAgICAgIGhlaWdodDogJzEwMCUnLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICBjYWxsYmFja3M6IHtcbiAgICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH0pO1xuXG4gICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gICAgdGhpcy5waGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnc2FtcGxpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPT09ICd0JyB8fCBlLmtleSA9PT0gJ1QnKSB0aGlzLmFjdGl2YXRlVHJhcCgpO1xuICAgICAgaWYgKGUua2V5ID09PSAnZycgfHwgZS5rZXkgPT09ICdHJykgdGhpcy5hY3RpdmF0ZUdlbFNjYW4oKTtcbiAgICB9KTtcblxuICAgIC8vIENvb2xkb3duIHRpY2tlclxuICAgIHdpbmRvdy5zZXRJbnRlcnZhbCgoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQYXVzZWQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnRpY2tDb29sZG93bnMoMC4yNSk7XG4gICAgICB9XG4gICAgfSwgMjUwKTtcblxuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgaHdfY2Vuc3VzX3Byb2ZpbGU6IHRoaXMucHJvZmlsZSB9KSwgeyBpbnRlcnZhbE1zOiAxNTAwMCB9KTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHRpY2tDb29sZG93bnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnRyYXBDb29sZG93biA+IDApIHRoaXMudHJhcENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy50cmFwQ29vbGRvd24gLSBkdCk7XG4gICAgaWYgKHRoaXMuZ2VsQ29vbGRvd24gPiAwKSB0aGlzLmdlbENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nZWxDb29sZG93biAtIGR0KTtcbiAgICB0aGlzLnVpLnVwZGF0ZVRvb2xDb29sZG93bnMoXG4gICAgICB0aGlzLnRyYXBDb29sZG93bixcbiAgICAgIHRoaXMuZ2VsQ29vbGRvd24sXG4gICAgICB0aGlzLnBoYXNlICE9PSAnc2FtcGxpbmcnLFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdSdW4oKTogdm9pZCB7XG4gICAgc2FuY3R1YXJ5QXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICB2b2lkIHNhbmN0dWFyeUF1ZGlvLmluaXRBbmRQbGF5QmdtKCk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjZW5hcmlvcyA9IGJ1aWxkQXVkaXRSdW4odGhpcy5ydW5JbmRleCsrKTtcbiAgICB0aGlzLmdlbkluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnByZXZQID0gbnVsbDtcbiAgICB0aGlzLnJlc3VsdHMgPSBbXTtcbiAgICB0aGlzLnVpLnNob3dHYW1lcGxheSgpO1xuICAgIHRoaXMuYmVnaW5HZW5lcmF0aW9uKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpbkdlbmVyYXRpb24oaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdlbkluZGV4ID0gaWR4O1xuICAgIHRoaXMucGhhc2UgPSAnc2FtcGxpbmcnO1xuICAgIHRoaXMucGVuZGluZ1ZlcmRpY3QgPSBudWxsO1xuICAgIHRoaXMuY291bnRzID0geyBBQTogMCwgQWE6IDAsIGFhOiAwLCBtdXRhbnQ6IDAgfTtcbiAgICB0aGlzLnN0YXRzID0gY29tcHV0ZUNlbnN1c1N0YXRzKHRoaXMuY291bnRzLCB0aGlzLnByZXZQKTtcbiAgICB0aGlzLnRyYXBDb29sZG93biA9IDA7XG4gICAgdGhpcy5nZWxDb29sZG93biA9IDA7XG5cbiAgICBjb25zdCBzY2VuYXJpbyA9IHRoaXMuc2NlbmFyaW9zW2lkeF07XG4gICAgdGhpcy51aS5zdGFydEdlbmVyYXRpb24oc2NlbmFyaW8sIHRoaXMuc2NvcmUsIHRoaXMucHJldlApO1xuICAgIHRoaXMudWkudXBkYXRlU3RhdHModGhpcy5zdGF0cywgdGhpcy5wcmV2UCwgdHJ1ZSk7XG4gICAgdGhpcy51aS51cGRhdGVUb29sQ29vbGRvd25zKDAsIDAsIGZhbHNlKTtcbiAgICB0aGlzLnNjZW5lLmxvYWRTY2VuYXJpbyhzY2VuYXJpbyk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUJ1dHRlcmZseVRhZ2dlZChtb3JwaDogTW9ycGhUeXBlLCBpc011dGFudDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnc2FtcGxpbmcnKSByZXR1cm47XG4gICAgdGhpcy5jb3VudHNbbW9ycGhdICs9IDE7XG4gICAgaWYgKGlzTXV0YW50KSB0aGlzLmNvdW50cy5tdXRhbnQgKz0gMTtcblxuICAgIHNhbmN0dWFyeUF1ZGlvLnBsYXlEYXRhUGluZyhtb3JwaCwgaXNNdXRhbnQpO1xuICAgIHRoaXMuc3RhdHMgPSBjb21wdXRlQ2Vuc3VzU3RhdHModGhpcy5jb3VudHMsIHRoaXMucHJldlApO1xuICAgIHRoaXMudWkudXBkYXRlU3RhdHModGhpcy5zdGF0cywgdGhpcy5wcmV2UCwgdHJ1ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlVHJhcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NhbXBsaW5nJyB8fCB0aGlzLnRyYXBDb29sZG93biA+IDApIHJldHVybjtcbiAgICBpZiAodGhpcy5zY2VuZS5kZXBsb3lBdXRvVHJhcCgpKSB7XG4gICAgICB0aGlzLnRyYXBDb29sZG93biA9IDYuNTtcbiAgICAgIHNhbmN0dWFyeUF1ZGlvLnBsYXlUcmFwRGVwbG95KCk7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVRvb2xDb29sZG93bnModGhpcy50cmFwQ29vbGRvd24sIHRoaXMuZ2VsQ29vbGRvd24sIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlR2VsU2NhbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NhbXBsaW5nJyB8fCB0aGlzLmdlbENvb2xkb3duID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcyA9IHRoaXMuc2NlbmUudHJpZ2dlckdlbFNjYW5uZXIoKTtcbiAgICBpZiAocmVzLnRhZ2dlZCA+IDApIHtcbiAgICAgIHRoaXMuZ2VsQ29vbGRvd24gPSA2LjA7XG4gICAgICBzYW5jdHVhcnlBdWRpby5wbGF5R2VsU2NhbigpO1xuICAgICAgdGhpcy51aS5mbGFzaEdlbFNjYW4ocmVzLmZvdW5kTXV0YW50KTtcbiAgICAgIHRoaXMudWkudXBkYXRlVG9vbENvb2xkb3ducyh0aGlzLnRyYXBDb29sZG93biwgdGhpcy5nZWxDb29sZG93biwgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVmVyZGljdFN0YW1wKHZlcmRpY3Q6ICdlcXVpbGlicml1bScgfCAnZXZvbHZpbmcnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdzYW1wbGluZycgfHwgdGhpcy5zdGF0cy50b3RhbCA8IE1JTl9TVEFNUF9TQU1QTEUpIHJldHVybjtcblxuICAgIGNvbnN0IHNjZW5hcmlvID0gdGhpcy5zY2VuYXJpb3NbdGhpcy5nZW5JbmRleF07XG4gICAgY29uc3QgZXhwZWN0ZWRWZXJkaWN0ID0gc2NlbmFyaW8uaXNFcXVpbGlicml1bSA/ICdlcXVpbGlicml1bScgOiAnZXZvbHZpbmcnO1xuICAgIGNvbnN0IHZlcmRpY3RDb3JyZWN0ID0gdmVyZGljdCA9PT0gZXhwZWN0ZWRWZXJkaWN0O1xuXG4gICAgdGhpcy5wZW5kaW5nVmVyZGljdCA9IHZlcmRpY3Q7XG4gICAgdGhpcy5zY2VuZS5zZXRTYW1wbGluZ0VuYWJsZWQoZmFsc2UpO1xuICAgIHRoaXMudWkudXBkYXRlU3RhdHModGhpcy5zdGF0cywgdGhpcy5wcmV2UCwgZmFsc2UpO1xuICAgIHRoaXMudWkudXBkYXRlVG9vbENvb2xkb3ducyh0aGlzLnRyYXBDb29sZG93biwgdGhpcy5nZWxDb29sZG93biwgdHJ1ZSk7XG4gICAgdGhpcy51aS5zaG93U3RhbXAoZXhwZWN0ZWRWZXJkaWN0KTtcbiAgICBzYW5jdHVhcnlBdWRpby5wbGF5U3RhbXBUaHVkKHZlcmRpY3RDb3JyZWN0KTtcblxuICAgIGlmICghc2NlbmFyaW8uaXNFcXVpbGlicml1bSkge1xuICAgICAgLy8gRXZvbHZpbmcgZ2VuZXJhdGlvbiAtPiB0cmlnZ2VyIGZpZWxkIGludmVzdGlnYXRpb24gdG8gcGlucG9pbnQgd2hpY2ggSFcgY29uZGl0aW9uIGJyb2tlXG4gICAgICB0aGlzLnBoYXNlID0gJ2ludmVzdGlnYXRpbmcnO1xuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW52ZXN0aWdhdGluZycpIHtcbiAgICAgICAgICB0aGlzLnVpLm9wZW5JbnZlc3RpZ2F0aW9uKHNjZW5hcmlvLCB0aGlzLnN0YXRzLCB0aGlzLnByZXZQKTtcbiAgICAgICAgfVxuICAgICAgfSwgNDIwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBFcXVpbGlicml1bSBnZW5lcmF0aW9uIC0+IGNvbmNsdWRlIGltbWVkaWF0ZWx5XG4gICAgY29uc3QgcG9pbnRzID0gdmVyZGljdENvcnJlY3QgPyAyMDAgOiA0MDtcbiAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICB0aGlzLnVpLnVwZGF0ZVNjb3JlKHRoaXMuc2NvcmUpO1xuXG4gICAgdGhpcy5yZXN1bHRzLnB1c2goe1xuICAgICAgZ2VuZXJhdGlvbjogc2NlbmFyaW8uZ2VuZXJhdGlvbixcbiAgICAgIHNjZW5hcmlvVGl0bGU6IHNjZW5hcmlvLnRpdGxlLFxuICAgICAgZXhwZWN0ZWRWZXJkaWN0LFxuICAgICAgcGxheWVyVmVyZGljdDogdmVyZGljdCxcbiAgICAgIHZlcmRpY3RDb3JyZWN0LFxuICAgICAgZXhwZWN0ZWRDb25kaXRpb246IG51bGwsXG4gICAgICBwbGF5ZXJDb25kaXRpb246IG51bGwsXG4gICAgICBjb25kaXRpb25Db3JyZWN0OiB0cnVlLFxuICAgICAgc3RhdHM6IHsgLi4udGhpcy5zdGF0cyB9LFxuICAgICAgcG9pbnRzRWFybmVkOiBwb2ludHMsXG4gICAgfSk7XG5cbiAgICB0aGlzLmZpbmlzaEdlbmVyYXRpb25DZWxlYnJhdGlvbihcbiAgICAgIHZlcmRpY3RDb3JyZWN0LFxuICAgICAgdmVyZGljdENvcnJlY3QgPyAnRVFVSUxJQlJJVU0gVkVSSUZJRUQnIDogJ0FDVFVBTExZIEVRVUlMSUJSSVVNJyxcbiAgICAgIHZlcmRpY3RDb3JyZWN0ID8gYEdlbmVyYXRpb24gJHtzY2VuYXJpby5nZW5lcmF0aW9ufSBWZXJpZmllZCEgKyR7cG9pbnRzfWAgOiAnRXF1aWxpYnJpdW0gTWlzc2VkJyxcbiAgICAgIHZlcmRpY3RDb3JyZWN0XG4gICAgICAgID8gYE9ic2VydmVkIGZyZXF1ZW5jaWVzIG1hdGNoZWQgcFx1MDBCMiArIDJwcSArIHFcdTAwQjIgKHA9JHt0aGlzLnN0YXRzLnAudG9GaXhlZCgyKX0sIHE9JHt0aGlzLnN0YXRzLnEudG9GaXhlZCgyKX0pLmBcbiAgICAgICAgOiBgT2JzZXJ2ZWQgbW9ycGhzIHN0YXllZCBjbG9zZSB0byBwXHUwMEIyICsgMnBxICsgcVx1MDBCMiB3aXRoIG5vIGFsbGVsZSBzaGlmdFx1MjAxNHRoaXMgZ2VuZXJhdGlvbiB3YXMgaW4gSGFyZHktV2VpbmJlcmcgRXF1aWxpYnJpdW0uYCxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb25kaXRpb25TZWxlY3Rpb24oY2hvc2VuOiBIV0NvbmRpdGlvbklkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdpbnZlc3RpZ2F0aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2NlbmFyaW8gPSB0aGlzLnNjZW5hcmlvc1t0aGlzLmdlbkluZGV4XTtcbiAgICBjb25zdCBleHBlY3RlZENvbmQgPSBzY2VuYXJpby5icm9rZW5Db25kaXRpb24hO1xuICAgIGNvbnN0IGNvbmRDb3JyZWN0ID0gY2hvc2VuID09PSBleHBlY3RlZENvbmQ7XG4gICAgY29uc3QgdmVyZGljdENvcnJlY3QgPSB0aGlzLnBlbmRpbmdWZXJkaWN0ID09PSAnZXZvbHZpbmcnO1xuXG4gICAgdGhpcy51aS5jbG9zZUludmVzdGlnYXRpb24oKTtcbiAgICBzYW5jdHVhcnlBdWRpby5wbGF5U3RhbXBUaHVkKGNvbmRDb3JyZWN0KTtcblxuICAgIGNvbnN0IHBvaW50cyA9ICh2ZXJkaWN0Q29ycmVjdCA/IDE1MCA6IDQwKSArIChjb25kQ29ycmVjdCA/IDE1MCA6IDApO1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgIHRoaXMudWkudXBkYXRlU2NvcmUodGhpcy5zY29yZSk7XG5cbiAgICBpZiAoY29uZENvcnJlY3QgJiYgIXRoaXMucHJvZmlsZS5jb25kaXRpb25zTWFzdGVyZWQuaW5jbHVkZXMoZXhwZWN0ZWRDb25kKSkge1xuICAgICAgdGhpcy5wcm9maWxlLmNvbmRpdGlvbnNNYXN0ZXJlZC5wdXNoKGV4cGVjdGVkQ29uZCk7XG4gICAgfVxuXG4gICAgY29uc3QgaW5mbyA9IEhXX0NPTkRJVElPTlNbZXhwZWN0ZWRDb25kXTtcbiAgICB0aGlzLnJlc3VsdHMucHVzaCh7XG4gICAgICBnZW5lcmF0aW9uOiBzY2VuYXJpby5nZW5lcmF0aW9uLFxuICAgICAgc2NlbmFyaW9UaXRsZTogc2NlbmFyaW8udGl0bGUsXG4gICAgICBleHBlY3RlZFZlcmRpY3Q6ICdldm9sdmluZycsXG4gICAgICBwbGF5ZXJWZXJkaWN0OiB0aGlzLnBlbmRpbmdWZXJkaWN0ID8/ICdldm9sdmluZycsXG4gICAgICB2ZXJkaWN0Q29ycmVjdCxcbiAgICAgIGV4cGVjdGVkQ29uZGl0aW9uOiBleHBlY3RlZENvbmQsXG4gICAgICBwbGF5ZXJDb25kaXRpb246IGNob3NlbixcbiAgICAgIGNvbmRpdGlvbkNvcnJlY3Q6IGNvbmRDb3JyZWN0LFxuICAgICAgc3RhdHM6IHsgLi4udGhpcy5zdGF0cyB9LFxuICAgICAgcG9pbnRzRWFybmVkOiBwb2ludHMsXG4gICAgfSk7XG5cbiAgICB0aGlzLmZpbmlzaEdlbmVyYXRpb25DZWxlYnJhdGlvbihcbiAgICAgIHZlcmRpY3RDb3JyZWN0ICYmIGNvbmRDb3JyZWN0LFxuICAgICAgY29uZENvcnJlY3QgPyBpbmZvLnNob3J0TmFtZS50b1VwcGVyQ2FzZSgpIDogYENBVVNFOiAke2luZm8uc2hvcnROYW1lLnRvVXBwZXJDYXNlKCl9YCxcbiAgICAgIGNvbmRDb3JyZWN0XG4gICAgICAgID8gYFBpbnBvaW50ZWQgJHtpbmZvLnNob3J0TmFtZX0hICske3BvaW50c31gXG4gICAgICAgIDogYEJyb2tlbiBDb25kaXRpb246ICR7aW5mby5zaG9ydE5hbWV9YCxcbiAgICAgIGluZm8uZXhwbGFuYXRpb24sXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoR2VuZXJhdGlvbkNlbGVicmF0aW9uKFxuICAgIGNlbGVicmF0ZTogYm9vbGVhbixcbiAgICBiYWRnZTogc3RyaW5nLFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgZGVzY3JpcHRpb246IHN0cmluZyxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdjZWxlYnJhdGluZyc7XG4gICAgdGhpcy5wcmV2UCA9IHRoaXMuc3RhdHMucDtcbiAgICBpZiAoY2VsZWJyYXRlKSB7XG4gICAgICB0aGlzLnNjZW5lLnBsYXlNb3JwaERhbmNlKCk7XG4gICAgICBzYW5jdHVhcnlBdWRpby5wbGF5TW9ycGhEYW5jZSgpO1xuICAgIH1cbiAgICBjb25zdCBpc0ZpbmFsID0gdGhpcy5nZW5JbmRleCA+PSB0aGlzLnNjZW5hcmlvcy5sZW5ndGggLSAxO1xuICAgIHRoaXMudWkuc2hvd0dlbmVyYXRpb25Ub2FzdChjZWxlYnJhdGUsIGJhZGdlLCB0aXRsZSwgZGVzY3JpcHRpb24sIGlzRmluYWwpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlR2VuZXJhdGlvbigpOiB2b2lkIHtcbiAgICBzYW5jdHVhcnlBdWRpby5wbGF5VWlDbGljaygpO1xuICAgIGlmICh0aGlzLmdlbkluZGV4ICsgMSA8IHRoaXMuc2NlbmFyaW9zLmxlbmd0aCkge1xuICAgICAgdGhpcy5iZWdpbkdlbmVyYXRpb24odGhpcy5nZW5JbmRleCArIDEpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENvbXBsZXRlIDUtZ2VuZXJhdGlvbiBhdWRpdCAtPiBzaG93IFNhbmN0dWFyeSBSZXBvcnRcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5waGFzZSA9ICdyZXBvcnQnO1xuICAgIHRoaXMucHJvZmlsZS5ydW5zQ29tcGxldGVkICs9IDE7XG4gICAgdGhpcy5wcm9maWxlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMucHJvZmlsZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdod19jZW5zdXNfcHJvZmlsZScsIHRoaXMucHJvZmlsZSk7XG5cbiAgICB0aGlzLnVpLnNob3dGaW5hbFJlcG9ydCh0aGlzLnJlc3VsdHMsIHRoaXMuc2NvcmUsIHRoaXMucHJvZmlsZS5oaWdoU2NvcmUpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDUsXG4gICAgICAgIGdlbmVyYXRpb246IHRoaXMuZ2VuSW5kZXggKyAxLFxuICAgICAgICBzYW1wbGVkQ291bnQ6IHRoaXMuc3RhdHMudG90YWwsXG4gICAgICAgIHRhcmdldFNhbXBsZTogVEFSR0VUX1NBTVBMRV9TSVpFLFxuICAgICAgICBwOiBOdW1iZXIodGhpcy5zdGF0cy5wLnRvRml4ZWQoMykpLFxuICAgICAgICBxOiBOdW1iZXIodGhpcy5zdGF0cy5xLnRvRml4ZWQoMykpLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnNjZW5lPy5zaW1TdGVwKGR0KTtcbiAgICAgICAgICB0aGlzLnRpY2tDb29sZG93bnMoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuaXNQYXVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjZW5lPy5zY2VuZS5wYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2NlbmU/LnNjZW5lLnJlc3VtZSgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0QXVkaXQ6ICgpID0+IHRoaXMuc3RhcnROZXdSdW4oKSxcbiAgICAgIHF1aWNrU2FtcGxlQWxsOiAoKSA9PiB0aGlzLnNjZW5lPy50YWdBbGxSZW1haW5pbmdGb3JUZXN0KCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiA1LFxuICAgICAgZ2VuZXJhdGlvbjogdGhpcy5nZW5JbmRleCArIDEsXG4gICAgICBzYW1wbGVkQ291bnQ6IHRoaXMuc3RhdHMudG90YWwsXG4gICAgICB0YXJnZXRTYW1wbGU6IFRBUkdFVF9TQU1QTEVfU0laRSxcbiAgICAgIHA6IE51bWJlcih0aGlzLnN0YXRzLnAudG9GaXhlZCgzKSksXG4gICAgICBxOiBOdW1iZXIodGhpcy5zdGF0cy5xLnRvRml4ZWQoMykpLFxuICAgICAgcGxheWVyOiB0aGlzLnNjZW5lID8gdGhpcy5zY2VuZS5nZXRQbGF5ZXJDdXJzb3IoKSA6IHsgeDogMCwgeTogMCB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgYXBwID0gbmV3IEhhcmR5V2VpbmJlcmdBcHAoKTtcbnZvaWQgYXBwLmJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBNb3JwaFR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgU2FuY3R1YXJ5QXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zOCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaHdfY2Vuc3VzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdEFuZFBsYXlCZ20oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7IGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fc2FuY3R1YXJ5Lm1wMycgfSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gTm9uLWZhdGFsIGlmIGF1ZGlvIGZhaWxzIGluIGhlYWRsZXNzIGVudmlyb25tZW50XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDIsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHZvaWQgdGhpcy5pbml0QW5kUGxheUJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eEFuZE91dCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgIT09ICdydW5uaW5nJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBhbyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGFvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTkwLCBub3cgKyAwLjA0NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDU1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TmV0U3dvb3NoKCk6IHZvaWQge1xuICAgIGNvbnN0IGFvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWFvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gU2hvcnQgZmlsdGVyZWQgbm9pc2UgYnVyc3QgZm9yIGJ1dHRlcmZseSBuZXQgYWlyIHN3b29zaFxuICAgIGNvbnN0IGR1ciA9IDAuMTY7XG4gICAgY29uc3QgYnVmID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyKSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkYXRhLmxlbmd0aDsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLnNpbigoaSAvIGRhdGEubGVuZ3RoKSAqIE1hdGguUEkpO1xuICAgIH1cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3NTAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDIyMDAsIG5vdyArIGR1cik7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAxLjY7XG5cbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgZHVyKTtcblxuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgc3JjLnN0YXJ0KG5vdyk7XG4gIH1cblxuICBwdWJsaWMgcGxheURhdGFQaW5nKG1vcnBoOiBNb3JwaFR5cGUsIGlzTXV0YW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBhbyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFhbykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGFvO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGZyZXFNYXA6IFJlY29yZDxNb3JwaFR5cGUsIG51bWJlcj4gPSB7XG4gICAgICBBQTogNTIzLjI1LCAvLyBDNVxuICAgICAgQWE6IDY1OS4yNSwgLy8gRTVcbiAgICAgIGFhOiA3ODMuOTksIC8vIEc1XG4gICAgfTtcbiAgICBjb25zdCBiYXNlRnJlcSA9IGlzTXV0YW50ID8gOTMyLjMzIDogZnJlcU1hcFttb3JwaF07IC8vIEJiNSBmb3IgbXV0YW50IGFsZXJ0XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG92ZXJ0b25lID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4wMTUsIG5vdyArIDAuMDgpO1xuXG4gICAgb3ZlcnRvbmUudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3ZlcnRvbmUuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxICogMiwgbm93KTtcblxuICAgIGNvbnN0IG92ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvdmVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgb3ZlckdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA5KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yNCwgbm93ICsgMC4wMTIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIyKTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIG92ZXJ0b25lLmNvbm5lY3Qob3ZlckdhaW4pO1xuICAgIG92ZXJHYWluLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG5cbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvdmVydG9uZS5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMjQpO1xuICAgIG92ZXJ0b25lLnN0b3Aobm93ICsgMC4xMik7XG4gIH1cblxuICBwdWJsaWMgcGxheVRyYXBEZXBsb3koKTogdm9pZCB7XG4gICAgY29uc3QgYW8gPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFszOTIuMCwgNTg3LjMzXTsgLy8gRzQgLT4gRDUgYnJhc3MgcGluZ1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI0KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdlbFNjYW4oKTogdm9pZCB7XG4gICAgY29uc3QgYW8gPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODBdOyAvLyBBIG1ham9yIGxhYi1jaGltZSBzd2VlcFxuICAgIG5vdGVzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA1NTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNSwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjI0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3RhbXBUaHVkKGlzQ29ycmVjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGFvID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIWFvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gUHVuY2h5IG1lY2hhbmljYWwgcnViYmVyLXN0YW1wIHRodWRcbiAgICBjb25zdCB0aHVkID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCB0aHVkR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgdGh1ZC50eXBlID0gJ3NpbmUnO1xuICAgIHRodWQuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE1NSwgbm93KTtcbiAgICB0aHVkLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQ2LCBub3cgKyAwLjEzKTtcbiAgICB0aHVkR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuNDUsIG5vdyk7XG4gICAgdGh1ZEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE2KTtcbiAgICB0aHVkLmNvbm5lY3QodGh1ZEdhaW4pO1xuICAgIHRodWRHYWluLmNvbm5lY3Qob3V0KTtcbiAgICB0aHVkLnN0YXJ0KG5vdyk7XG4gICAgdGh1ZC5zdG9wKG5vdyArIDAuMTgpO1xuXG4gICAgLy8gRmVlZGJhY2sgY2hpbWUgb3IgbXV0ZWQgZG91YmxlLWJ1enpcbiAgICBjb25zdCBmYiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZmJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBmYi50eXBlID0gaXNDb3JyZWN0ID8gJ3RyaWFuZ2xlJyA6ICdzYXd0b290aCc7XG4gICAgY29uc3QgdCA9IG5vdyArIDAuMDk7XG4gICAgaWYgKGlzQ29ycmVjdCkge1xuICAgICAgZmIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDU4Ny4zMywgdCk7XG4gICAgICBmYi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoODgwLCB0ICsgMC4wOCk7XG4gICAgICBmYkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCB0KTtcbiAgICAgIGZiR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjM0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZmIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgdCk7XG4gICAgICBmYi5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTY1LCB0ICsgMC4yMik7XG4gICAgICBmYkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCB0KTtcbiAgICAgIGZiR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI2KTtcbiAgICB9XG4gICAgZmIuY29ubmVjdChmYkdhaW4pO1xuICAgIGZiR2Fpbi5jb25uZWN0KG91dCk7XG4gICAgZmIuc3RhcnQodCk7XG4gICAgZmIuc3RvcCh0ICsgMC4zNik7XG4gIH1cblxuICBwdWJsaWMgcGxheU1vcnBoRGFuY2UoKTogdm9pZCB7XG4gICAgY29uc3QgYW8gPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghYW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBMdXNoIGNlbGVicmF0b3J5IG1ham9yLTl0aCBhcnBlZ2dpb1xuICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDk4Ny43NywgMTE3NC42Nl07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNzU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE3LCB0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNjUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjY4KTtcbiAgICB9KTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc2FuY3R1YXJ5QXVkaW8gPSBuZXcgU2FuY3R1YXJ5QXVkaW8oKTtcbiIsICJpbXBvcnQge1xuICBDZW5zdXNTdGF0cyxcbiAgQ29uZGl0aW9uSW5mbyxcbiAgR2VuZXJhdGlvblNjZW5hcmlvLFxuICBIV0NvbmRpdGlvbklkLFxuICBNb3JwaENvdW50cyxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUQVJHRVRfU0FNUExFX1NJWkUgPSAxODtcbmV4cG9ydCBjb25zdCBNSU5fU1RBTVBfU0FNUExFID0gMTQ7XG5cbmV4cG9ydCBjb25zdCBIV19DT05ESVRJT05TOiBSZWNvcmQ8SFdDb25kaXRpb25JZCwgQ29uZGl0aW9uSW5mbz4gPSB7XG4gIG5hdHVyYWxfc2VsZWN0aW9uOiB7XG4gICAgaWQ6ICduYXR1cmFsX3NlbGVjdGlvbicsXG4gICAgbmFtZTogJ05hdHVyYWwgU2VsZWN0aW9uJyxcbiAgICBzaG9ydE5hbWU6ICdOYXR1cmFsIFNlbGVjdGlvbicsXG4gICAgYmFkZ2VDb2xvcjogJyNjNDQ1MzYnLFxuICAgIGh3QXNzdW1wdGlvbjogJ05vIGRpZmZlcmVudGlhbCBzdXJ2aXZhbCBvciByZXByb2R1Y3Rpb24nLFxuICAgIGNsdWVUaXRsZTogJ0ludmFzaXZlIFByZWRhdG9yIFNpZ2h0aW5nJyxcbiAgICBjbHVlVGV4dDpcbiAgICAgICdDcmltc29uIGhhd2tlciBkcmFnb25mbGllcyBoYXZlIGludmFkZWQgdGhlIHN1bm55IGNsZWFyaW5nLCBzZWxlY3RpdmVseSBodW50aW5nIGJyaWdodCBBbWJlciAoYWEpIGJ1dHRlcmZsaWVzIHdoaWxlIEluZGlnbyAoQUEpIG1vcnBocyBibGVuZCBpbnRvIHNoYWRlZCBmb2xpYWdlLicsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQmVjYXVzZSBBbWJlciAoYWEpIGJ1dHRlcmZsaWVzIHN1cnZpdmUgYXQgYSBtdWNoIGxvd2VyIHJhdGUsIHRoZSByZWNlc3NpdmUgYWxsZWxlIGZyZXF1ZW5jeSBxIGRyb3BwZWQgc2hhcnBseS4nLFxuICB9LFxuICBtaWdyYXRpb246IHtcbiAgICBpZDogJ21pZ3JhdGlvbicsXG4gICAgbmFtZTogJ0dlbmUgRmxvdyAoTWlncmF0aW9uKScsXG4gICAgc2hvcnROYW1lOiAnR2VuZSBGbG93JyxcbiAgICBiYWRnZUNvbG9yOiAnIzJhN2Y4ZScsXG4gICAgaHdBc3N1bXB0aW9uOiAnTm8gaW1taWdyYXRpb24gb3IgZW1pZ3JhdGlvbiBiZXR3ZWVuIHBvcHVsYXRpb25zJyxcbiAgICBjbHVlVGl0bGU6ICdDb2FzdGFsIFRyYWRlLVdpbmQgSW5mbHV4JyxcbiAgICBjbHVlVGV4dDpcbiAgICAgICdTdHJvbmcgZWFzdGVybHkgZ3VzdHMgc3dlcHQgYSBmbG9jayBvZiBBbWJlciAoYWEpIGJ1dHRlcmZsaWVzIGFjcm9zcyB0aGUgc3RyYWl0IGZyb20gYSBuZWlnaGJvcmluZyBpc2xhbmQsIHZpc2libHkgc3RyZWFtaW5nIGluIGZyb20gdGhlIGVhc3Rlcm4gc2hvcmUuJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdJbW1pZ3JhbnRzIGNhcnJ5aW5nIHRoZSBhIGFsbGVsZSBqb2luZWQgdGhlIHNhbmN0dWFyeSBnZW5lIHBvb2wsIHJhcGlkbHkgYm9vc3RpbmcgcSBhbmQgYnJlYWtpbmcgcG9wdWxhdGlvbiBpc29sYXRpb24uJyxcbiAgfSxcbiAgZ2VuZXRpY19kcmlmdDoge1xuICAgIGlkOiAnZ2VuZXRpY19kcmlmdCcsXG4gICAgbmFtZTogJ0dlbmV0aWMgRHJpZnQgKFNtYWxsIFBvcHVsYXRpb24pJyxcbiAgICBzaG9ydE5hbWU6ICdHZW5ldGljIERyaWZ0JyxcbiAgICBiYWRnZUNvbG9yOiAnI2I4NmIyNCcsXG4gICAgaHdBc3N1bXB0aW9uOiAnSW5maW5pdGVseSBsYXJnZSBwb3B1bGF0aW9uIHNpemUnLFxuICAgIGNsdWVUaXRsZTogJ1dpbGRmaXJlIEhhYml0YXQgQm90dGxlbmVjaycsXG4gICAgY2x1ZVRleHQ6XG4gICAgICAnQSBzdWRkZW4gYnJ1c2hmaXJlIHNjb3JjaGVkIG1vc3Qgb2YgdGhlIHNhbmN0dWFyeSBtZWFkb3csIGxlYXZpbmcgb25seSBhIHRpbnkgc3Vydml2aW5nIGNsdXN0ZXIgaHVkZGxlZCBpbiB0aGUgY2VudHJhbCBncmVlbiByZWZ1Z2UuJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdJbiBhIHNldmVyZWx5IHNocnVuayBwb3B1bGF0aW9uLCByYW5kb20gY2hhbmNlIGFsb25lIGNhdXNlZCBhbGxlbGUgZnJlcXVlbmNpZXMgKHAgYW5kIHEpIHRvIGp1bXAgdW5wcmVkaWN0YWJseVx1MjAxNGEgY2xhc3NpYyBib3R0bGVuZWNrIGVmZmVjdC4nLFxuICB9LFxuICBub25fcmFuZG9tX21hdGluZzoge1xuICAgIGlkOiAnbm9uX3JhbmRvbV9tYXRpbmcnLFxuICAgIG5hbWU6ICdOb24tUmFuZG9tIE1hdGluZycsXG4gICAgc2hvcnROYW1lOiAnTm9uLVJhbmRvbSBNYXRpbmcnLFxuICAgIGJhZGdlQ29sb3I6ICcjNmI0YzlhJyxcbiAgICBod0Fzc3VtcHRpb246ICdSYW5kb20gbWF0aW5nIGFjcm9zcyBhbGwgZ2Vub3R5cGVzJyxcbiAgICBjbHVlVGl0bGU6ICdBc3NvcnRhdGl2ZSBDb3VydHNoaXAgUmluZ3MnLFxuICAgIGNsdWVUZXh0OlxuICAgICAgJ0J1dHRlcmZsaWVzIGFyZSBjbHVzdGVyaW5nIGJ5IHdpbmcgY29sb3JcdTIwMTRJbmRpZ28gKEFBKSBwYWlyaW5nIG9ubHkgd2l0aCBJbmRpZ28gYW5kIEFtYmVyIChhYSkgd2l0aCBBbWJlclx1MjAxNHdoaWxlIFRlYWwtR29sZCAoQWEpIGh5YnJpZHMgaGF2ZSBiZWNvbWUgdW51c3VhbGx5IHNjYXJjZS4nLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0Fzc29ydGF0aXZlIG1hdGluZyBrZWVwcyBhbGxlbGUgZnJlcXVlbmNpZXMgcCBhbmQgcSBuZWFybHkgdW5jaGFuZ2VkLCBidXQgZHJhbWF0aWNhbGx5IGxvd2VycyBoZXRlcm96eWdvdGVzIChBYSkgZmFyIGJlbG93IHRoZSBleHBlY3RlZCAycHEhJyxcbiAgfSxcbiAgbXV0YXRpb246IHtcbiAgICBpZDogJ211dGF0aW9uJyxcbiAgICBuYW1lOiAnTXV0YXRpb24nLFxuICAgIHNob3J0TmFtZTogJ011dGF0aW9uJyxcbiAgICBiYWRnZUNvbG9yOiAnIzljMmY4NicsXG4gICAgaHdBc3N1bXB0aW9uOiAnTm8gbmV0IG5ldyBtdXRhdGlvbnMgYWx0ZXJpbmcgYWxsZWxlcycsXG4gICAgY2x1ZVRpdGxlOiAnTm92ZWwgV2luZy1TcG90IFZhcmlhbnQnLFxuICAgIGNsdWVUZXh0OlxuICAgICAgJ0x1bWlub3VzIHZpb2xldCBwb2xsZW4gZHJpZnRlZCBvdmVyIHRoZSBzYW5jdHVhcnksIGFuZCBHZWwgRWxlY3Ryb3Bob3Jlc2lzIHJldmVhbGVkIGEgYnJhbmQtbmV3IG11dGFudCBETkEgYmFuZCAoQSopIGFsb25nc2lkZSB2aXZpZCB2aW9sZXQgZXllLXNwb3QgYnV0dGVyZmxpZXMuJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdTcG9udGFuZW91cyBnZW5ldGljIG11dGF0aW9ucyBpbnRyb2R1Y2VkIG5vdmVsIGFsbGVsZXMgaW50byB0aGUgc2FuY3R1YXJ5IGdlbmUgcG9vbCwgc2hpZnRpbmcgZ2Vub3R5cGUgZGlzdHJpYnV0aW9ucyBvdXQgb2YgZXF1aWxpYnJpdW0uJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBBTExfQ09ORElUSU9OX0lEUzogSFdDb25kaXRpb25JZFtdID0gW1xuICAnbmF0dXJhbF9zZWxlY3Rpb24nLFxuICAnbWlncmF0aW9uJyxcbiAgJ2dlbmV0aWNfZHJpZnQnLFxuICAnbm9uX3JhbmRvbV9tYXRpbmcnLFxuICAnbXV0YXRpb24nLFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVDZW5zdXNTdGF0cyhcbiAgY291bnRzOiBNb3JwaENvdW50cyxcbiAgcHJldlA6IG51bWJlciB8IG51bGwsXG4pOiBDZW5zdXNTdGF0cyB7XG4gIGNvbnN0IHRvdGFsID0gY291bnRzLkFBICsgY291bnRzLkFhICsgY291bnRzLmFhO1xuICBpZiAodG90YWwgPT09IDApIHtcbiAgICByZXR1cm4ge1xuICAgICAgdG90YWw6IDAsXG4gICAgICBjb3VudHM6IHsgLi4uY291bnRzIH0sXG4gICAgICBvYnNBQTogMCxcbiAgICAgIG9ic0FhOiAwLFxuICAgICAgb2JzYWE6IDAsXG4gICAgICBwOiAwLjUsXG4gICAgICBxOiAwLjUsXG4gICAgICBleHBBQTogMC4yNSxcbiAgICAgIGV4cEFhOiAwLjUsXG4gICAgICBleHBhYTogMC4yNSxcbiAgICAgIG1heEdlbm90eXBlRGlmZjogMCxcbiAgICAgIGFsbGVsZVNoaWZ0OiAwLFxuICAgICAgY2hpU3F1YXJlOiAwLFxuICAgICAgaXNEZXZpYXRpbmc6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBjb25zdCBvYnNBQSA9IGNvdW50cy5BQSAvIHRvdGFsO1xuICBjb25zdCBvYnNBYSA9IGNvdW50cy5BYSAvIHRvdGFsO1xuICBjb25zdCBvYnNhYSA9IGNvdW50cy5hYSAvIHRvdGFsO1xuXG4gIGNvbnN0IHAgPSAoMiAqIGNvdW50cy5BQSArIGNvdW50cy5BYSkgLyAoMiAqIHRvdGFsKTtcbiAgY29uc3QgcSA9IDEgLSBwO1xuXG4gIGNvbnN0IGV4cEFBID0gcCAqIHA7XG4gIGNvbnN0IGV4cEFhID0gMiAqIHAgKiBxO1xuICBjb25zdCBleHBhYSA9IHEgKiBxO1xuXG4gIGNvbnN0IGRpZmZBQSA9IE1hdGguYWJzKG9ic0FBIC0gZXhwQUEpO1xuICBjb25zdCBkaWZmQWEgPSBNYXRoLmFicyhvYnNBYSAtIGV4cEFhKTtcbiAgY29uc3QgZGlmZmFhID0gTWF0aC5hYnMob2JzYWEgLSBleHBhYSk7XG4gIGNvbnN0IG1heEdlbm90eXBlRGlmZiA9IE1hdGgubWF4KGRpZmZBQSwgZGlmZkFhLCBkaWZmYWEpO1xuXG4gIGNvbnN0IGFsbGVsZVNoaWZ0ID0gcHJldlAgPT09IG51bGwgPyAwIDogTWF0aC5hYnMocCAtIHByZXZQKTtcblxuICAvLyBDaGktc3F1YXJlIGFnYWluc3QgSGFyZHktV2VpbmJlcmcgZXhwZWN0ZWQgY291bnRzIChndWFyZCB0aW55IGRlbm9taW5hdG9ycylcbiAgY29uc3QgZUFBID0gTWF0aC5tYXgoMC41LCBleHBBQSAqIHRvdGFsKTtcbiAgY29uc3QgZUFhID0gTWF0aC5tYXgoMC41LCBleHBBYSAqIHRvdGFsKTtcbiAgY29uc3QgZWFhID0gTWF0aC5tYXgoMC41LCBleHBhYSAqIHRvdGFsKTtcbiAgY29uc3QgY2hpU3F1YXJlID1cbiAgICBNYXRoLnBvdyhjb3VudHMuQUEgLSBlQUEsIDIpIC8gZUFBICtcbiAgICBNYXRoLnBvdyhjb3VudHMuQWEgLSBlQWEsIDIpIC8gZUFhICtcbiAgICBNYXRoLnBvdyhjb3VudHMuYWEgLSBlYWEsIDIpIC8gZWFhO1xuXG4gIC8vIFBvcHVsYXRpb24gaXMgY2xlYXJseSBvdXQgb2YgZXF1aWxpYnJpdW0gaWYgZ2Vub3R5cGUgZGlmZiA+PSAwLjExLFxuICAvLyBhbGxlbGUgc2hpZnQgPj0gMC4xNCwgb3IgbXV0YW50IGFsbGVsZXMgZGV0ZWN0ZWRcbiAgY29uc3QgaXNEZXZpYXRpbmcgPVxuICAgIG1heEdlbm90eXBlRGlmZiA+PSAwLjExIHx8IGFsbGVsZVNoaWZ0ID49IDAuMTQgfHwgY291bnRzLm11dGFudCA+IDA7XG5cbiAgcmV0dXJuIHtcbiAgICB0b3RhbCxcbiAgICBjb3VudHM6IHsgLi4uY291bnRzIH0sXG4gICAgb2JzQUEsXG4gICAgb2JzQWEsXG4gICAgb2JzYWEsXG4gICAgcCxcbiAgICBxLFxuICAgIGV4cEFBLFxuICAgIGV4cEFhLFxuICAgIGV4cGFhLFxuICAgIG1heEdlbm90eXBlRGlmZixcbiAgICBhbGxlbGVTaGlmdCxcbiAgICBjaGlTcXVhcmUsXG4gICAgaXNEZXZpYXRpbmcsXG4gIH07XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGEgNS1nZW5lcmF0aW9uIGF1ZGl0IHNlcXVlbmNlLlxuICogR2VuIDEgaXMgYWx3YXlzIGEgY2xlYW4gSGFyZHktV2VpbmJlcmcgRXF1aWxpYnJpdW0gYmFzZWxpbmUgKHA9MC42MCwgcT0wLjQwKS5cbiAqIEdlbnMgMi01IGluY2x1ZGUgMSBFcXVpbGlicml1bSBjaGVjayArIDMgZGlzdGluY3QgQnJva2VuIEhXIGNvbmRpdGlvbnMgKHJvdGF0aW5nIGFjcm9zcyBydW5zIHNvIGFsbCA1IGNvbmRpdGlvbnMgYXBwZWFyKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkQXVkaXRSdW4ocnVuSW5kZXg6IG51bWJlcik6IEdlbmVyYXRpb25TY2VuYXJpb1tdIHtcbiAgLy8gRGV0ZXJtaW5pc3RpYyByb3RhdGlvbiBzbyBSdW4gMCBzaG93Y2FzZXMgY2xhc3NpYyBjb25kaXRpb25zIGFuZCBSdW4gMSsgc2hvd2Nhc2VzIHRoZSByZXN0XG4gIGNvbnN0IGNvbmRpdGlvbk9yZGVyOiBIV0NvbmRpdGlvbklkW10gPVxuICAgIHJ1bkluZGV4ICUgMiA9PT0gMFxuICAgICAgPyBbXG4gICAgICAgICAgJ25hdHVyYWxfc2VsZWN0aW9uJyxcbiAgICAgICAgICAnbm9uX3JhbmRvbV9tYXRpbmcnLFxuICAgICAgICAgICdtaWdyYXRpb24nLFxuICAgICAgICAgICdnZW5ldGljX2RyaWZ0JyxcbiAgICAgICAgICAnbXV0YXRpb24nLFxuICAgICAgICBdXG4gICAgICA6IFtcbiAgICAgICAgICAnZ2VuZXRpY19kcmlmdCcsXG4gICAgICAgICAgJ211dGF0aW9uJyxcbiAgICAgICAgICAnbm9uX3JhbmRvbV9tYXRpbmcnLFxuICAgICAgICAgICdtaWdyYXRpb24nLFxuICAgICAgICAgICduYXR1cmFsX3NlbGVjdGlvbicsXG4gICAgICAgIF07XG5cbiAgLy8gUGljayAzIGRpc3RpbmN0IGJyb2tlbiBjb25kaXRpb25zIGZvciB0aGlzIDUtZ2VuIHJ1biAoKyAyIGVxdWlsaWJyaXVtIGdlbnM6IEdlbiAxIGFuZCBHZW4gNClcbiAgLy8gV2FpdDogbGV0J3MgZG8gR2VuIDEgPSBFcXVpbGlicml1bSwgR2VuIDIgPSBCcm9rZW4gIzEsIEdlbiAzID0gQnJva2VuICMyLCBHZW4gNCA9IEVxdWlsaWJyaXVtIChvciBCcm9rZW4gIzMgb24gb2RkIHJ1bnMpLCBHZW4gNSA9IEJyb2tlbiAjMy8jNCFcbiAgLy8gTGV0J3Mga2VlcCAyIEVxdWlsaWJyaXVtICsgMyBCcm9rZW4gb24gZXZlcnkgcnVuICh3aXRoIHRoZSAybmQgZXF1aWxpYnJpdW0gYXQgR2VuIDQgb24gZXZlbiBydW5zLCBHZW4gMyBvbiBvZGQgcnVucylcbiAgLy8gc28gcGxheWVycyBtdXN0IGdlbnVpbmVseSByZWFkIHAsIHEsIHBcdTAwQjIsIDJwcSwgcVx1MDBCMiBldmVyeSBzaW5nbGUgZ2VuZXJhdGlvbiFcbiAgY29uc3QgY2hvc2VuQnJva2VuID0gY29uZGl0aW9uT3JkZXIuc2xpY2UoMCwgMyk7XG4gIGNvbnN0IHNlY29uZEVxR2VuID0gcnVuSW5kZXggJSAyID09PSAwID8gNCA6IDM7XG5cbiAgY29uc3Qgc2NlbmFyaW9zOiBHZW5lcmF0aW9uU2NlbmFyaW9bXSA9IFtdO1xuICBsZXQgcnVubmluZ1AgPSAwLjY7XG5cbiAgLy8gR2VuIDE6IEVxdWlsaWJyaXVtIEJhc2VsaW5lIChwID0gMC42MCwgcSA9IDAuNDAgLT4gMzYlIEFBLCA0OCUgQWEsIDE2JSBhYSAtPiBvdXQgb2YgMjU6IDkgQUEsIDEyIEFhLCA0IGFhKVxuICBzY2VuYXJpb3MucHVzaCh7XG4gICAgZ2VuZXJhdGlvbjogMSxcbiAgICB0aXRsZTogJ0Jhc2VsaW5lIFNhbmN0dWFyeSBTdXJ2ZXknLFxuICAgIGlzRXF1aWxpYnJpdW06IHRydWUsXG4gICAgYnJva2VuQ29uZGl0aW9uOiBudWxsLFxuICAgIHRhcmdldENvdW50czogeyBBQTogOSwgQWE6IDEyLCBhYTogNCwgbXV0YW50OiAwIH0sIC8vIHA9MC42MCwgcT0wLjQwIGV4YWN0IEhXIVxuICAgIGV4cGVjdGVkQmFzZWxpbmVQOiAwLjYsXG4gICAgZmllbGROb3RlOlxuICAgICAgJ0NhbG0gY29hc3RhbCBicmVlemUuIFNhbXBsZSBidXR0ZXJmbGllcyB3aXRoIHlvdXIgTmV0LCBUcmFwLCBvciBHZWwgU2Nhbm5lciBhbmQgY2hlY2sgaWYgT2JzZXJ2ZWQgbWF0Y2hlcyBwXHUwMEIyICsgMnBxICsgcVx1MDBCMi4nLFxuICAgIGNsdWVQcm9tcHQ6ICdPYnNlcnZlZCBmcmVxdWVuY2llcyBjbG9zZWx5IG1hdGNoIEhhcmR5LVdlaW5iZXJnIGV4cGVjdGF0aW9ucy4nLFxuICAgIG1lYWRvd0VmZmVjdDogJ2NhbG0nLFxuICB9KTtcblxuICBsZXQgYnJva2VuSWR4ID0gMDtcblxuICBmb3IgKGxldCBnZW4gPSAyOyBnZW4gPD0gNTsgZ2VuKyspIHtcbiAgICBpZiAoZ2VuID09PSBzZWNvbmRFcUdlbikge1xuICAgICAgLy8gRXF1aWxpYnJpdW0gYXQgY3VycmVudCBydW5uaW5nUCFcbiAgICAgIGNvbnN0IHBFcSA9IE1hdGgubWF4KDAuMjUsIE1hdGgubWluKDAuNzUsIE1hdGgucm91bmQocnVubmluZ1AgKiAxMCkgLyAxMCkpO1xuICAgICAgY29uc3QgcUVxID0gMSAtIHBFcTtcbiAgICAgIGNvbnN0IHRvdGFsID0gMjU7XG4gICAgICBjb25zdCBuQUEgPSBNYXRoLnJvdW5kKHBFcSAqIHBFcSAqIHRvdGFsKTtcbiAgICAgIGNvbnN0IG5BYSA9IE1hdGgucm91bmQoMiAqIHBFcSAqIHFFcSAqIHRvdGFsKTtcbiAgICAgIGNvbnN0IG5hYSA9IE1hdGgubWF4KDEsIHRvdGFsIC0gbkFBIC0gbkFhKTtcbiAgICAgIGNvbnN0IGFjdHVhbFAgPSAoMiAqIG5BQSArIG5BYSkgLyAoMiAqIChuQUEgKyBuQWEgKyBuYWEpKTtcblxuICAgICAgc2NlbmFyaW9zLnB1c2goe1xuICAgICAgICBnZW5lcmF0aW9uOiBnZW4sXG4gICAgICAgIHRpdGxlOiAnUG9zdC1TZWFzb24gU3RhYmlsaXR5IENoZWNrJyxcbiAgICAgICAgaXNFcXVpbGlicml1bTogdHJ1ZSxcbiAgICAgICAgYnJva2VuQ29uZGl0aW9uOiBudWxsLFxuICAgICAgICB0YXJnZXRDb3VudHM6IHsgQUE6IG5BQSwgQWE6IG5BYSwgYWE6IG5hYSwgbXV0YW50OiAwIH0sXG4gICAgICAgIGV4cGVjdGVkQmFzZWxpbmVQOiBydW5uaW5nUCxcbiAgICAgICAgZmllbGROb3RlOlxuICAgICAgICAgICdXZWF0aGVyIGlzIGNhbG0gYW5kIHByZWRhdG9ycyBoYXZlIG1vdmVkIG9uLiBWZXJpZnkgd2hldGhlciB0aGUgZ2VuZSBwb29sIGhhcyBzZXR0bGVkIGludG8gYSBuZXcgZXF1aWxpYnJpdW0uJyxcbiAgICAgICAgY2x1ZVByb21wdDogJ05vIGV2b2x1dGlvbmFyeSBkaXN0dXJiYW5jZSBkZXRlY3RlZCBpbiB0aGlzIGdlbmVyYXRpb24uJyxcbiAgICAgICAgbWVhZG93RWZmZWN0OiAnY2FsbScsXG4gICAgICB9KTtcbiAgICAgIHJ1bm5pbmdQID0gYWN0dWFsUDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY29uZCA9IGNob3NlbkJyb2tlblticm9rZW5JZHgrK107XG4gICAgICBjb25zdCBzY2VuYXJpbyA9IG1ha2VCcm9rZW5TY2VuYXJpbyhnZW4sIGNvbmQsIHJ1bm5pbmdQKTtcbiAgICAgIHNjZW5hcmlvcy5wdXNoKHNjZW5hcmlvKTtcbiAgICAgIGNvbnN0IHRvdCA9XG4gICAgICAgIHNjZW5hcmlvLnRhcmdldENvdW50cy5BQSArXG4gICAgICAgIHNjZW5hcmlvLnRhcmdldENvdW50cy5BYSArXG4gICAgICAgIHNjZW5hcmlvLnRhcmdldENvdW50cy5hYTtcbiAgICAgIHJ1bm5pbmdQID1cbiAgICAgICAgKDIgKiBzY2VuYXJpby50YXJnZXRDb3VudHMuQUEgKyBzY2VuYXJpby50YXJnZXRDb3VudHMuQWEpIC8gKDIgKiB0b3QpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBzY2VuYXJpb3M7XG59XG5cbmZ1bmN0aW9uIG1ha2VCcm9rZW5TY2VuYXJpbyhcbiAgZ2VuZXJhdGlvbjogbnVtYmVyLFxuICBjb25kOiBIV0NvbmRpdGlvbklkLFxuICBwcmV2UDogbnVtYmVyLFxuKTogR2VuZXJhdGlvblNjZW5hcmlvIHtcbiAgc3dpdGNoIChjb25kKSB7XG4gICAgY2FzZSAnbmF0dXJhbF9zZWxlY3Rpb24nOlxuICAgICAgLy8gUHJlZGF0b3IgdGFyZ2V0cyBhYSAtPiBBQSAmIEFhIGRvbWluYXRlLCBwIHN1cmdlcyB0byB+MC44NiwgcSBkcm9wcyB0byB+MC4xNFxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgZ2VuZXJhdGlvbixcbiAgICAgICAgdGl0bGU6ICdNZWFkb3cgQ2xlYXJpbmcgQW5vbWFseScsXG4gICAgICAgIGlzRXF1aWxpYnJpdW06IGZhbHNlLFxuICAgICAgICBicm9rZW5Db25kaXRpb246ICduYXR1cmFsX3NlbGVjdGlvbicsXG4gICAgICAgIHRhcmdldENvdW50czogeyBBQTogMTgsIEFhOiA2LCBhYTogMSwgbXV0YW50OiAwIH0sIC8vIHA9MC44NCwgcT0wLjE2IChodWdlIHNoaWZ0IGZyb20gfjAuNjApXG4gICAgICAgIGV4cGVjdGVkQmFzZWxpbmVQOiBwcmV2UCxcbiAgICAgICAgZmllbGROb3RlOlxuICAgICAgICAgICdGaWVsZCBhbGVydDogQ3JpbXNvbiBkcmFnb25mbGllcyBzcG90dGVkIHBhdHJvbGxpbmcgdGhlIHN1bm55IGNsZWFyaW5nLiBXYXRjaCB3aGljaCBtb3JwaHMgc3Vydml2ZSEnLFxuICAgICAgICBjbHVlUHJvbXB0OiBIV19DT05ESVRJT05TLm5hdHVyYWxfc2VsZWN0aW9uLmNsdWVUZXh0LFxuICAgICAgICBtZWFkb3dFZmZlY3Q6ICdwcmVkYXRvcicsXG4gICAgICB9O1xuXG4gICAgY2FzZSAnbm9uX3JhbmRvbV9tYXRpbmcnOlxuICAgICAgLy8gcCBzdGF5cyBjbG9zZSB0byBwcmV2UCAofjAuNTYpLCBidXQgQWEgcGx1bW1ldHMgd2F5IGJlbG93IDJwcSAoaG9tb3p5Z290ZSBleGNlc3MhKVxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgZ2VuZXJhdGlvbixcbiAgICAgICAgdGl0bGU6ICdDb3VydHNoaXAgUGF0Y2ggQXVkaXQnLFxuICAgICAgICBpc0VxdWlsaWJyaXVtOiBmYWxzZSxcbiAgICAgICAgYnJva2VuQ29uZGl0aW9uOiAnbm9uX3JhbmRvbV9tYXRpbmcnLFxuICAgICAgICB0YXJnZXRDb3VudHM6IHsgQUE6IDEzLCBBYTogMiwgYWE6IDEwLCBtdXRhbnQ6IDAgfSwgLy8gcD0wLjU2LCBleHAgQWE9NDklLCBvYnMgQWE9OCUhXG4gICAgICAgIGV4cGVjdGVkQmFzZWxpbmVQOiBwcmV2UCxcbiAgICAgICAgZmllbGROb3RlOlxuICAgICAgICAgICdCdXR0ZXJmbGllcyBhcmUgZ2F0aGVyaW5nIGluIGNvbG9yLW1hdGNoZWQgY2x1c3RlcnMuIENvbXBhcmUgT2JzZXJ2ZWQgQWEgYWdhaW5zdCBFeHBlY3RlZCAycHEhJyxcbiAgICAgICAgY2x1ZVByb21wdDogSFdfQ09ORElUSU9OUy5ub25fcmFuZG9tX21hdGluZy5jbHVlVGV4dCxcbiAgICAgICAgbWVhZG93RWZmZWN0OiAnbWF0aW5nX2NsdXN0ZXJzJyxcbiAgICAgIH07XG5cbiAgICBjYXNlICdtaWdyYXRpb24nOlxuICAgICAgLy8gV2luZCBicmluZ3MgZmxvY2sgb2YgYWEgb3V0c2lkZXJzIC0+IHEgc3VyZ2VzLCBwIGRyb3BzIHNoYXJwbHkgdG8gfjAuMjZcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGdlbmVyYXRpb24sXG4gICAgICAgIHRpdGxlOiAnRWFzdGVybiBTdHJhaXQgR3VzdHMnLFxuICAgICAgICBpc0VxdWlsaWJyaXVtOiBmYWxzZSxcbiAgICAgICAgYnJva2VuQ29uZGl0aW9uOiAnbWlncmF0aW9uJyxcbiAgICAgICAgdGFyZ2V0Q291bnRzOiB7IEFBOiAyLCBBYTogNywgYWE6IDE2LCBtdXRhbnQ6IDAgfSwgLy8gcD0wLjIyLCBxPTAuNzggKGh1Z2Ugc2hpZnQhKVxuICAgICAgICBleHBlY3RlZEJhc2VsaW5lUDogcHJldlAsXG4gICAgICAgIGZpZWxkTm90ZTpcbiAgICAgICAgICAnU3Ryb25nIGVhc3Rlcmx5IHdpbmRzIGJsb3dpbmcgb2ZmIHRoZSBzdHJhaXQuIFRhbGx5IGluY29taW5nIGJ1dHRlcmZsaWVzIGFuZCBjb21wYXJlIHAgJiBxIHRvIGxhc3QgZ2VuZXJhdGlvbiEnLFxuICAgICAgICBjbHVlUHJvbXB0OiBIV19DT05ESVRJT05TLm1pZ3JhdGlvbi5jbHVlVGV4dCxcbiAgICAgICAgbWVhZG93RWZmZWN0OiAnbWlncmF0aW9uX3dpbmQnLFxuICAgICAgfTtcblxuICAgIGNhc2UgJ2dlbmV0aWNfZHJpZnQnOlxuICAgICAgLy8gV2lsZGZpcmUgc2hyaW5rcyBoYWJpdGF0IHRvIHNtYWxsIGJvdHRsZW5lY2sgcGF0Y2ggLT4gcmFuZG9tIGRyYW1hdGljIHNoaWZ0IGluIHBcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGdlbmVyYXRpb24sXG4gICAgICAgIHRpdGxlOiAnUG9zdC1XaWxkZmlyZSBSZWZ1Z2UgQ291bnQnLFxuICAgICAgICBpc0VxdWlsaWJyaXVtOiBmYWxzZSxcbiAgICAgICAgYnJva2VuQ29uZGl0aW9uOiAnZ2VuZXRpY19kcmlmdCcsXG4gICAgICAgIHRhcmdldENvdW50czogeyBBQTogMTUsIEFhOiA0LCBhYTogMSwgbXV0YW50OiAwIH0sIC8vIFNtYWxsIDIwLWJ1dHRlcmZseSBib3R0bGVuZWNrLCBwPTAuODUhXG4gICAgICAgIGV4cGVjdGVkQmFzZWxpbmVQOiBwcmV2UCxcbiAgICAgICAgZmllbGROb3RlOlxuICAgICAgICAgICdCcnVzaGZpcmUgc2NvcmNoZWQgdGhlIG91dGVyIG1lYWRvdyEgT25seSBhIHRpbnkgc3Vydml2aW5nIHJlZnVnZSByZW1haW5zXHUyMDE0YXVkaXQgdGhlIGJvdHRsZW5lY2tlZCBwb3B1bGF0aW9uLicsXG4gICAgICAgIGNsdWVQcm9tcHQ6IEhXX0NPTkRJVElPTlMuZ2VuZXRpY19kcmlmdC5jbHVlVGV4dCxcbiAgICAgICAgbWVhZG93RWZmZWN0OiAnd2lsZGZpcmVfYm90dGxlbmVjaycsXG4gICAgICB9O1xuXG4gICAgY2FzZSAnbXV0YXRpb24nOlxuICAgICAgLy8gTm92ZWwgbXV0YW50IHdpbmctc3BvdCBidXR0ZXJmbGllcyBhcHBlYXIgKyBnZWwgc2NhbiBmbGFncyBBKiBiYW5kXG4gICAgICByZXR1cm4ge1xuICAgICAgICBnZW5lcmF0aW9uLFxuICAgICAgICB0aXRsZTogJ0lycmFkaWFudCBQb2xsZW4gQmxvb20nLFxuICAgICAgICBpc0VxdWlsaWJyaXVtOiBmYWxzZSxcbiAgICAgICAgYnJva2VuQ29uZGl0aW9uOiAnbXV0YXRpb24nLFxuICAgICAgICB0YXJnZXRDb3VudHM6IHsgQUE6IDYsIEFhOiAxMSwgYWE6IDgsIG11dGFudDogNiB9LCAvLyA2IG9mIHRoZW0gY2Fycnkgbm92ZWwgdmlvbGV0IGV5ZS1zcG90cyFcbiAgICAgICAgZXhwZWN0ZWRCYXNlbGluZVA6IHByZXZQLFxuICAgICAgICBmaWVsZE5vdGU6XG4gICAgICAgICAgJ0x1bWlub3VzIHZpb2xldCBwb2xsZW4gZHJpZnRlZCBvdmVyIHRoZSBzYW5jdHVhcnkuIFVzZSB5b3VyIE5ldCBvciBHZWwgU2Nhbm5lciB0byBpbnNwZWN0IHVudXN1YWwgd2luZyBtYXJraW5ncyEnLFxuICAgICAgICBjbHVlUHJvbXB0OiBIV19DT05ESVRJT05TLm11dGF0aW9uLmNsdWVUZXh0LFxuICAgICAgICBtZWFkb3dFZmZlY3Q6ICdtdXRhbnRfc3BvcmVzJyxcbiAgICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBBTExfQ09ORElUSU9OX0lEUyxcbiAgSFdfQ09ORElUSU9OUyxcbiAgTUlOX1NUQU1QX1NBTVBMRSxcbiAgVEFSR0VUX1NBTVBMRV9TSVpFLFxufSBmcm9tICcuL2dlbmV0aWNzJztcbmltcG9ydCB7XG4gIENlbnN1c1N0YXRzLFxuICBHZW5lcmF0aW9uUmVzdWx0LFxuICBHZW5lcmF0aW9uU2NlbmFyaW8sXG4gIEhXQ29uZGl0aW9uSWQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENsaXBib2FyZENhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uVXNlVHJhcDogKCkgPT4gdm9pZDtcbiAgb25Vc2VHZWxTY2FuOiAoKSA9PiB2b2lkO1xuICBvblN0YW1wVmVyZGljdDogKHZlcmRpY3Q6ICdlcXVpbGlicml1bScgfCAnZXZvbHZpbmcnKSA9PiB2b2lkO1xuICBvblBpY2tDb25kaXRpb246IChjb25kOiBIV0NvbmRpdGlvbklkKSA9PiB2b2lkO1xuICBvbk5leHRHZW5lcmF0aW9uOiAoKSA9PiB2b2lkO1xuICBvblJlcGxheTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIENsaXBib2FyZFVJIHtcbiAgcHJpdmF0ZSBjYjogQ2xpcGJvYXJkQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykhO1xuXG4gIHByaXZhdGUgaHVkVG9wTGVmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wLWxlZnQnKSE7XG4gIHByaXZhdGUgaHVkR2VuUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZ2VuLXBpbGwnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmVQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS1waWxsJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY2VuYXJpb1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY2VuYXJpby10aXRsZScpITtcbiAgcHJpdmF0ZSBodWRGaWVsZE5vdGVUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1maWVsZC1ub3RlLXRleHQnKSE7XG5cbiAgcHJpdmF0ZSB0b29sRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLWRvY2snKSE7XG4gIHByaXZhdGUgYnRuVHJhcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9vbC10cmFwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdHJhcFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmFwLXN0YXR1cycpITtcbiAgcHJpdmF0ZSBidG5HZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvb2wtZ2VsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZ2VsU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dlbC1zdGF0dXMnKSE7XG5cbiAgcHJpdmF0ZSBjbGlwYm9hcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2Vuc3VzLWNsaXBib2FyZCcpITtcbiAgcHJpdmF0ZSBjbGlwYm9hcmRJbm5lciA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoJy5jbGlwYm9hcmQtaW5uZXInKSE7XG4gIHByaXZhdGUgc2FtcGxlQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xpcC1zYW1wbGUtYmFkZ2UnKSE7XG4gIHByaXZhdGUgc2FtcGxlRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGlwLXNhbXBsZS1maWxsJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb3VudEFBID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvdW50LUFBJykhO1xuICBwcml2YXRlIGNvdW50QWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY291bnQtQWEnKSE7XG4gIHByaXZhdGUgY291bnRhYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb3VudC1hYScpITtcbiAgcHJpdmF0ZSBvYnNBQSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvYnMtQUEnKSE7XG4gIHByaXZhdGUgb2JzQWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JzLUFhJykhO1xuICBwcml2YXRlIG9ic2FhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29icy1hYScpITtcbiAgcHJpdmF0ZSBtdXRhbnRBbGVydEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRhbnQtYWxlcnQtYmFyJykhO1xuICBwcml2YXRlIGNvdW50TXV0YW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvdW50LW11dGFudCcpITtcblxuICBwcml2YXRlIHZhbFAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXAnKSE7XG4gIHByaXZhdGUgdmFsUSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcScpITtcbiAgcHJpdmF0ZSB2YWxEcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZHAnKSE7XG4gIHByaXZhdGUgdmFsRGcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWRnJykhO1xuICBwcml2YXRlIHByZXZQVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXYtcC10YWcnKSE7XG5cbiAgcHJpdmF0ZSBwdW5uZXR0U3ZnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1bm5ldHQtc3ZnJykhO1xuICBwcml2YXRlIGNtcEFBVHh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NtcC1BQS10eHQnKSE7XG4gIHByaXZhdGUgY21wQWFUeHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY21wLUFhLXR4dCcpITtcbiAgcHJpdmF0ZSBjbXBhYVR4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbXAtYWEtdHh0JykhO1xuICBwcml2YXRlIGJhckV4cEFBID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1leHAtQUEnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJPYnNBQSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItb2JzLUFBJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyRXhwQWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWV4cC1BYScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJhck9ic0FhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1vYnMtQWEnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJFeHBhYSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZXhwLWFhJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFyT2JzYWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLW9icy1hYScpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgZ2VsUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2VsLXBhbmVsJykhO1xuICBwcml2YXRlIGdlbFJlYWRvdXRTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2VsLXJlYWRvdXQtc3RhdHVzJykhO1xuXG4gIHByaXZhdGUgdmVyZGljdEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVyZGljdC1oaW50JykhO1xuICBwcml2YXRlIGJ0blN0YW1wRXEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YW1wLWVxJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhbXBFdiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhbXAtZXYnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjZW5zdXNTdGFtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjZW5zdXMtc3RhbXAnKSE7XG4gIHByaXZhdGUgY2Vuc3VzU3RhbXBUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbnN1cy1zdGFtcC10ZXh0JykhO1xuXG4gIHByaXZhdGUgZ2VuVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2VuLXRvYXN0JykhO1xuICBwcml2YXRlIGdlblRvYXN0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2VuLXRvYXN0LWJhZGdlJykhO1xuICBwcml2YXRlIGdlblRvYXN0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2VuLXRvYXN0LXRpdGxlJykhO1xuICBwcml2YXRlIGdlblRvYXN0RGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnZW4tdG9hc3QtZGVzYycpITtcbiAgcHJpdmF0ZSBidG5OZXh0R2VuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWdlbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaW52TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW52ZXN0aWdhdGlvbi1tb2RhbCcpITtcbiAgcHJpdmF0ZSBpbnZDbHVlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW52LWNsdWUtdGl0bGUnKSE7XG4gIHByaXZhdGUgaW52Q2x1ZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW52LWNsdWUtdGV4dCcpITtcbiAgcHJpdmF0ZSBpbnZDbHVlTWV0cmljcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnYtY2x1ZS1tZXRyaWNzJykhO1xuICBwcml2YXRlIGNvbmRpdGlvbkdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uZGl0aW9uLWdyaWQnKSE7XG5cbiAgcHJpdmF0ZSByZXBvcnRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVwU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLXNjb3JlJykhO1xuICBwcml2YXRlIHJlcEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1hY2N1cmFjeScpITtcbiAgcHJpdmF0ZSByZXBIaWdoc2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwLWhpZ2hzY29yZScpITtcbiAgcHJpdmF0ZSByZXBvcnRSb3dzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1yb3dzJykhO1xuICBwcml2YXRlIGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBwaW5nVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogQ2xpcGJvYXJkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlclB1bm5ldHRTcXVhcmUoMC41LCAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuYnRuVHJhcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Vc2VUcmFwKCkpO1xuICAgIHRoaXMuYnRuR2VsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblVzZUdlbFNjYW4oKSk7XG4gICAgdGhpcy5idG5TdGFtcEVxLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YW1wVmVyZGljdCgnZXF1aWxpYnJpdW0nKSk7XG4gICAgdGhpcy5idG5TdGFtcEV2LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YW1wVmVyZGljdCgnZXZvbHZpbmcnKSk7XG4gICAgdGhpcy5idG5OZXh0R2VuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk5leHRHZW5lcmF0aW9uKCkpO1xuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJlcGxheSgpKTtcblxuICAgIC8vIEJ1aWxkIHRoZSA1IEhhcmR5LVdlaW5iZXJnIGNvbmRpdGlvbiBidXR0b25zIG9uY2VcbiAgICB0aGlzLmNvbmRpdGlvbkdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpZCBvZiBBTExfQ09ORElUSU9OX0lEUykge1xuICAgICAgY29uc3QgaW5mbyA9IEhXX0NPTkRJVElPTlNbaWRdO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjb25kLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5jb25kID0gaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImNvbmQtYnRuLW5hbWVcIj4ke2luZm8ubmFtZX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY29uZC1idG4tc3ViXCI+QnJlYWtzOiAke2luZm8uaHdBc3N1bXB0aW9ufTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUGlja0NvbmRpdGlvbihpZCkpO1xuICAgICAgdGhpcy5jb25kaXRpb25HcmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFJlYWR5VG9TdGFydChoaWdoU2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnRpdGxlQmVzdFNjb3JlLnRleHRDb250ZW50ID1cbiAgICAgIGhpZ2hTY29yZSA+IDAgPyBgSGlnaCBTY29yZTogJHtoaWdoU2NvcmV9YCA6ICdSZWFkeSBmb3IgRmllbGQgQXVkaXQnO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgcHVibGljIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlcG9ydE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW52TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nZW5Ub2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcExlZnQuY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMudG9vbERvY2suY2xhc3NMaXN0LnJlbW92ZSgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMuY2xpcGJvYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdlbmVyYXRpb24oc2NlbmFyaW86IEdlbmVyYXRpb25TY2VuYXJpbywgc2NvcmU6IG51bWJlciwgcHJldlA6IG51bWJlciB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEdlblBpbGwudGV4dENvbnRlbnQgPSBgR0VOICR7c2NlbmFyaW8uZ2VuZXJhdGlvbn0gLyA1YDtcbiAgICB0aGlzLmh1ZFNjb3JlUGlsbC50ZXh0Q29udGVudCA9IGBTQ09SRSAke3Njb3JlfWA7XG4gICAgdGhpcy5odWRTY2VuYXJpb1RpdGxlLnRleHRDb250ZW50ID0gc2NlbmFyaW8udGl0bGU7XG4gICAgdGhpcy5odWRGaWVsZE5vdGVUZXh0LnRleHRDb250ZW50ID0gc2NlbmFyaW8uZmllbGROb3RlO1xuICAgIHRoaXMucHJldlBUYWcudGV4dENvbnRlbnQgPVxuICAgICAgcHJldlAgPT09IG51bGwgPyAnR2VuIDEgQmFzZWxpbmUnIDogYFByZXYgcCA9ICR7cHJldlAudG9GaXhlZCgyKX1gO1xuXG4gICAgdGhpcy5jZW5zdXNTdGFtcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdlblRvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW52TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nZWxQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdzY2FubmVkJywgJ2hhcy1tdXRhbnQnKTtcbiAgICB0aGlzLmdlbFJlYWRvdXRTdGF0dXMudGV4dENvbnRlbnQgPSAnU3RhbmRieSc7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU2NvcmUoc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmVQaWxsLnRleHRDb250ZW50ID0gYFNDT1JFICR7c2NvcmV9YDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUb29sQ29vbGRvd25zKHRyYXBDZDogbnVtYmVyLCBnZWxDZDogbnVtYmVyLCBsb2NrZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAobG9ja2VkIHx8IHRyYXBDZCA+IDApIHtcbiAgICAgIHRoaXMuYnRuVHJhcC5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLnRyYXBTdGF0dXMudGV4dENvbnRlbnQgPSB0cmFwQ2QgPiAwID8gYCR7TWF0aC5jZWlsKHRyYXBDZCl9c2AgOiAnV2FpdCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuVHJhcC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy50cmFwU3RhdHVzLnRleHRDb250ZW50ID0gJ1JlYWR5IFtUXSc7XG4gICAgfVxuXG4gICAgaWYgKGxvY2tlZCB8fCBnZWxDZCA+IDApIHtcbiAgICAgIHRoaXMuYnRuR2VsLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ2VsU3RhdHVzLnRleHRDb250ZW50ID0gZ2VsQ2QgPiAwID8gYCR7TWF0aC5jZWlsKGdlbENkKX1zYCA6ICdXYWl0JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5HZWwuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuZ2VsU3RhdHVzLnRleHRDb250ZW50ID0gJ1JlYWR5IFtHXSc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGZsYXNoR2VsU2NhbihoYXNNdXRhbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmdlbFBhbmVsLmNsYXNzTGlzdC5hZGQoJ3NjYW5uZWQnKTtcbiAgICBpZiAoaGFzTXV0YW50KSB7XG4gICAgICB0aGlzLmdlbFBhbmVsLmNsYXNzTGlzdC5hZGQoJ2hhcy1tdXRhbnQnKTtcbiAgICAgIHRoaXMuZ2VsUmVhZG91dFN0YXR1cy50ZXh0Q29udGVudCA9ICdBKiBCQU5EIEZPVU5EISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ2VsUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGFzLW11dGFudCcpO1xuICAgICAgdGhpcy5nZWxSZWFkb3V0U3RhdHVzLnRleHRDb250ZW50ID0gJ0EgLyBhIFZlcmlmaWVkJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU3RhdHMoc3RhdHM6IENlbnN1c1N0YXRzLCBwcmV2UDogbnVtYmVyIHwgbnVsbCwgY2FuU3RhbXA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHN0YXRzLnRvdGFsIC8gVEFSR0VUX1NBTVBMRV9TSVpFKSAqIDEwMCkpO1xuICAgIHRoaXMuc2FtcGxlQmFkZ2UudGV4dENvbnRlbnQgPVxuICAgICAgc3RhdHMudG90YWwgPj0gVEFSR0VUX1NBTVBMRV9TSVpFXG4gICAgICAgID8gYCR7c3RhdHMudG90YWx9IFRBR0dFRGBcbiAgICAgICAgOiBgJHtzdGF0cy50b3RhbH0gLyAke1RBUkdFVF9TQU1QTEVfU0laRX1gO1xuICAgIHRoaXMuc2FtcGxlRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcblxuICAgIHRoaXMuY291bnRBQS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5jb3VudHMuQUEpO1xuICAgIHRoaXMuY291bnRBYS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5jb3VudHMuQWEpO1xuICAgIHRoaXMuY291bnRhYS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5jb3VudHMuYWEpO1xuXG4gICAgdGhpcy5vYnNBQS50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdHMub2JzQUEgKiAxMDApfSVgO1xuICAgIHRoaXMub2JzQWEudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRzLm9ic0FhICogMTAwKX0lYDtcbiAgICB0aGlzLm9ic2FhLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0cy5vYnNhYSAqIDEwMCl9JWA7XG5cbiAgICBpZiAoc3RhdHMuY291bnRzLm11dGFudCA+IDApIHtcbiAgICAgIHRoaXMubXV0YW50QWxlcnRCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNvdW50TXV0YW50LnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRzLmNvdW50cy5tdXRhbnQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm11dGFudEFsZXJ0QmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMudmFsUC50ZXh0Q29udGVudCA9IHN0YXRzLnRvdGFsID4gMCA/IHN0YXRzLnAudG9GaXhlZCgyKSA6ICdcdTIwMTQnO1xuICAgIHRoaXMudmFsUS50ZXh0Q29udGVudCA9IHN0YXRzLnRvdGFsID4gMCA/IHN0YXRzLnEudG9GaXhlZCgyKSA6ICdcdTIwMTQnO1xuXG4gICAgaWYgKHN0YXRzLnRvdGFsID4gMCAmJiBwcmV2UCAhPT0gbnVsbCkge1xuICAgICAgY29uc3Qgc2lnbmVkID0gc3RhdHMucCAtIHByZXZQO1xuICAgICAgY29uc3Qgc2lnbiA9IHNpZ25lZCA+PSAwID8gJysnIDogJyc7XG4gICAgICB0aGlzLnZhbERwLnRleHRDb250ZW50ID0gYCR7c2lnbn0ke3NpZ25lZC50b0ZpeGVkKDIpfWA7XG4gICAgICB0aGlzLnZhbERwLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0LXZhbCcsIHN0YXRzLmFsbGVsZVNoaWZ0ID49IDAuMTQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZhbERwLnRleHRDb250ZW50ID0gJ1x1MjAxNCc7XG4gICAgICB0aGlzLnZhbERwLmNsYXNzTGlzdC5yZW1vdmUoJ2FsZXJ0LXZhbCcpO1xuICAgIH1cblxuICAgIGlmIChzdGF0cy50b3RhbCA+IDApIHtcbiAgICAgIHRoaXMudmFsRGcudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRzLm1heEdlbm90eXBlRGlmZiAqIDEwMCl9JWA7XG4gICAgICB0aGlzLnZhbERnLmNsYXNzTGlzdC50b2dnbGUoJ2FsZXJ0LXZhbCcsIHN0YXRzLm1heEdlbm90eXBlRGlmZiA+PSAwLjExKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52YWxEZy50ZXh0Q29udGVudCA9ICdcdTIwMTQnO1xuICAgICAgdGhpcy52YWxEZy5jbGFzc0xpc3QucmVtb3ZlKCdhbGVydC12YWwnKTtcbiAgICB9XG5cbiAgICBjb25zdCBvYnNBQVBjdCA9IE1hdGgucm91bmQoc3RhdHMub2JzQUEgKiAxMDApO1xuICAgIGNvbnN0IG9ic0FhUGN0ID0gTWF0aC5yb3VuZChzdGF0cy5vYnNBYSAqIDEwMCk7XG4gICAgY29uc3Qgb2JzYWFQY3QgPSBNYXRoLnJvdW5kKHN0YXRzLm9ic2FhICogMTAwKTtcbiAgICBjb25zdCBleHBBQVBjdCA9IE1hdGgucm91bmQoc3RhdHMuZXhwQUEgKiAxMDApO1xuICAgIGNvbnN0IGV4cEFhUGN0ID0gTWF0aC5yb3VuZChzdGF0cy5leHBBYSAqIDEwMCk7XG4gICAgY29uc3QgZXhwYWFQY3QgPSBNYXRoLnJvdW5kKHN0YXRzLmV4cGFhICogMTAwKTtcblxuICAgIHRoaXMuY21wQUFUeHQudGV4dENvbnRlbnQgPSBgT2JzICR7b2JzQUFQY3R9JSBcdTAwQjcgcFx1MDBCMiAke2V4cEFBUGN0fSVgO1xuICAgIHRoaXMuY21wQWFUeHQudGV4dENvbnRlbnQgPSBgT2JzICR7b2JzQWFQY3R9JSBcdTAwQjcgMnBxICR7ZXhwQWFQY3R9JWA7XG4gICAgdGhpcy5jbXBhYVR4dC50ZXh0Q29udGVudCA9IGBPYnMgJHtvYnNhYVBjdH0lIFx1MDBCNyBxXHUwMEIyICR7ZXhwYWFQY3R9JWA7XG5cbiAgICB0aGlzLmJhckV4cEFBLnN0eWxlLndpZHRoID0gYCR7ZXhwQUFQY3R9JWA7XG4gICAgdGhpcy5iYXJPYnNBQS5zdHlsZS53aWR0aCA9IGAke29ic0FBUGN0fSVgO1xuICAgIHRoaXMuYmFyRXhwQWEuc3R5bGUud2lkdGggPSBgJHtleHBBYVBjdH0lYDtcbiAgICB0aGlzLmJhck9ic0FhLnN0eWxlLndpZHRoID0gYCR7b2JzQWFQY3R9JWA7XG4gICAgdGhpcy5iYXJFeHBhYS5zdHlsZS53aWR0aCA9IGAke2V4cGFhUGN0fSVgO1xuICAgIHRoaXMuYmFyT2JzYWEuc3R5bGUud2lkdGggPSBgJHtvYnNhYVBjdH0lYDtcblxuICAgIHRoaXMucmVuZGVyUHVubmV0dFNxdWFyZShzdGF0cy5wLCBzdGF0cy5xKTtcblxuICAgIC8vIFN1YnRsZSBjbGlwYm9hcmQgZ2xvdyBwdWxzZSBvbiB0YWxseVxuICAgIGlmIChzdGF0cy50b3RhbCA+IDApIHtcbiAgICAgIHRoaXMuY2xpcGJvYXJkSW5uZXIuY2xhc3NMaXN0LmFkZCgnZ2xvdy1waW5nJyk7XG4gICAgICBpZiAodGhpcy5waW5nVGltZXIgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5waW5nVGltZXIpO1xuICAgICAgdGhpcy5waW5nVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIHRoaXMuY2xpcGJvYXJkSW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnZ2xvdy1waW5nJyk7XG4gICAgICB9LCAxODApO1xuICAgIH1cblxuICAgIC8vIEVuYWJsZSBzdGFtcCBidXR0b25zIG9uY2UgZW5vdWdoIGJ1dHRlcmZsaWVzIGFyZSBzYW1wbGVkXG4gICAgY29uc3QgcmVhZHkgPSBjYW5TdGFtcCAmJiBzdGF0cy50b3RhbCA+PSBNSU5fU1RBTVBfU0FNUExFO1xuICAgIHRoaXMuYnRuU3RhbXBFcS5kaXNhYmxlZCA9ICFyZWFkeTtcbiAgICB0aGlzLmJ0blN0YW1wRXYuZGlzYWJsZWQgPSAhcmVhZHk7XG4gICAgaWYgKCFjYW5TdGFtcCkge1xuICAgICAgdGhpcy52ZXJkaWN0SGludC50ZXh0Q29udGVudCA9ICdBdWRpdCBzdGFtcGVkIGZvciB0aGlzIGdlbmVyYXRpb24nO1xuICAgIH0gZWxzZSBpZiAocmVhZHkpIHtcbiAgICAgIHRoaXMudmVyZGljdEhpbnQudGV4dENvbnRlbnQgPSAnUmVhZHkhIFN0YW1wIEVxdWlsaWJyaXVtIG9yIEV2b2x2aW5nJztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcmVtID0gTUlOX1NUQU1QX1NBTVBMRSAtIHN0YXRzLnRvdGFsO1xuICAgICAgdGhpcy52ZXJkaWN0SGludC50ZXh0Q29udGVudCA9IGBTYW1wbGUgJHtyZW19IG1vcmUgJHtyZW0gPT09IDEgPyAnYnV0dGVyZmx5JyA6ICdidXR0ZXJmbGllcyd9IHRvIHN0YW1wYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclB1bm5ldHRTcXVhcmUocFJhdzogbnVtYmVyLCBxUmF3OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwID0gTWF0aC5tYXgoMC4xMiwgTWF0aC5taW4oMC44OCwgcFJhdykpO1xuICAgIGNvbnN0IHEgPSAxIC0gcDtcbiAgICBjb25zdCBwYWQgPSAxODtcbiAgICBjb25zdCBzaXplID0gMTA0O1xuICAgIGNvbnN0IHB3ID0gTWF0aC5yb3VuZChwICogc2l6ZSk7XG4gICAgY29uc3QgcXcgPSBzaXplIC0gcHc7XG5cbiAgICBjb25zdCB4MCA9IHBhZDtcbiAgICBjb25zdCB5MCA9IHBhZDtcbiAgICBjb25zdCB4MSA9IHgwICsgcHc7XG4gICAgY29uc3QgeTEgPSB5MCArIHB3O1xuXG4gICAgdGhpcy5wdW5uZXR0U3ZnLmlubmVySFRNTCA9IGBcbiAgICAgIDx0ZXh0IHg9XCIke3gwICsgcHcgLyAyfVwiIHk9XCIxMlwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1mYW1pbHk9XCJTcGFjZU1vbm9cIiBmb250LXNpemU9XCI5LjVcIiBmb250LXdlaWdodD1cIjcwMFwiIGZpbGw9XCIjMzk0ODk5XCI+cD0ke3BSYXcudG9GaXhlZCgyKX08L3RleHQ+XG4gICAgICA8dGV4dCB4PVwiJHt4MSArIHF3IC8gMn1cIiB5PVwiMTJcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vXCIgZm9udC1zaXplPVwiOS41XCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmaWxsPVwiI2Q0N2IxY1wiPnE9JHtxUmF3LnRvRml4ZWQoMil9PC90ZXh0PlxuICAgICAgPHRleHQgeD1cIjhcIiB5PVwiJHt5MCArIHB3IC8gMiArIDN9XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmb250LWZhbWlseT1cIlNwYWNlTW9ub1wiIGZvbnQtc2l6ZT1cIjkuNVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cIiMzOTQ4OTlcIj5wPC90ZXh0PlxuICAgICAgPHRleHQgeD1cIjhcIiB5PVwiJHt5MSArIHF3IC8gMiArIDN9XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmb250LWZhbWlseT1cIlNwYWNlTW9ub1wiIGZvbnQtc2l6ZT1cIjkuNVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cIiNkNDdiMWNcIj5xPC90ZXh0PlxuXG4gICAgICA8cmVjdCB4PVwiJHt4MH1cIiB5PVwiJHt5MH1cIiB3aWR0aD1cIiR7cHd9XCIgaGVpZ2h0PVwiJHtwd31cIiBmaWxsPVwicmdiYSg1Nyw3MiwxNTMsMC44MilcIiBzdHJva2U9XCIjZjhmM2U2XCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuICAgICAgPHJlY3QgeD1cIiR7eDF9XCIgeT1cIiR7eTB9XCIgd2lkdGg9XCIke3F3fVwiIGhlaWdodD1cIiR7cHd9XCIgZmlsbD1cInJnYmEoMjksMTM4LDEyMywwLjc4KVwiIHN0cm9rZT1cIiNmOGYzZTZcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICA8cmVjdCB4PVwiJHt4MH1cIiB5PVwiJHt5MX1cIiB3aWR0aD1cIiR7cHd9XCIgaGVpZ2h0PVwiJHtxd31cIiBmaWxsPVwicmdiYSgyOSwxMzgsMTIzLDAuNzgpXCIgc3Ryb2tlPVwiI2Y4ZjNlNlwiIHN0cm9rZS13aWR0aD1cIjEuNVwiLz5cbiAgICAgIDxyZWN0IHg9XCIke3gxfVwiIHk9XCIke3kxfVwiIHdpZHRoPVwiJHtxd31cIiBoZWlnaHQ9XCIke3F3fVwiIGZpbGw9XCJyZ2JhKDIxMiwxMjMsMjgsMC44NSlcIiBzdHJva2U9XCIjZjhmM2U2XCIgc3Ryb2tlLXdpZHRoPVwiMS41XCIvPlxuXG4gICAgICAke3B3ID49IDI2ID8gYDx0ZXh0IHg9XCIke3gwICsgcHcgLyAyfVwiIHk9XCIke3kwICsgcHcgLyAyICsgM31cIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vXCIgZm9udC1zaXplPVwiMTBcIiBmb250LXdlaWdodD1cIjcwMFwiIGZpbGw9XCIjZmZmXCI+cFx1MDBCMjwvdGV4dD5gIDogJyd9XG4gICAgICAke3F3ID49IDIyICYmIHB3ID49IDIyID8gYDx0ZXh0IHg9XCIke3gxICsgcXcgLyAyfVwiIHk9XCIke3kwICsgcHcgLyAyICsgM31cIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vXCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cIiNmZmZcIj5wcTwvdGV4dD5gIDogJyd9XG4gICAgICAke3B3ID49IDIyICYmIHF3ID49IDIyID8gYDx0ZXh0IHg9XCIke3gwICsgcHcgLyAyfVwiIHk9XCIke3kxICsgcXcgLyAyICsgM31cIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vXCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cIiNmZmZcIj5wcTwvdGV4dD5gIDogJyd9XG4gICAgICAke3F3ID49IDI0ID8gYDx0ZXh0IHg9XCIke3gxICsgcXcgLyAyfVwiIHk9XCIke3kxICsgcXcgLyAyICsgM31cIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtZmFtaWx5PVwiU3BhY2VNb25vXCIgZm9udC1zaXplPVwiMTBcIiBmb250LXdlaWdodD1cIjcwMFwiIGZpbGw9XCIjZmZmXCI+cVx1MDBCMjwvdGV4dD5gIDogJyd9XG4gICAgYDtcbiAgfVxuXG4gIHB1YmxpYyBzaG93U3RhbXAodmVyZGljdDogJ2VxdWlsaWJyaXVtJyB8ICdldm9sdmluZycpOiB2b2lkIHtcbiAgICB0aGlzLmNlbnN1c1N0YW1wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdzdGFtcC1ldm9sdmluZycpO1xuICAgIC8vIEZvcmNlIGFuaW1hdGlvbiByZXN0YXJ0XG4gICAgdm9pZCB0aGlzLmNlbnN1c1N0YW1wLm9mZnNldFdpZHRoO1xuICAgIGlmICh2ZXJkaWN0ID09PSAnZXF1aWxpYnJpdW0nKSB7XG4gICAgICB0aGlzLmNlbnN1c1N0YW1wVGV4dC50ZXh0Q29udGVudCA9ICdFUVVJTElCUklVTSBWRVJJRklFRCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2Vuc3VzU3RhbXAuY2xhc3NMaXN0LmFkZCgnc3RhbXAtZXZvbHZpbmcnKTtcbiAgICAgIHRoaXMuY2Vuc3VzU3RhbXBUZXh0LnRleHRDb250ZW50ID0gJ0VWT0xVVElPTiBERVRFQ1RFRCc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5JbnZlc3RpZ2F0aW9uKFxuICAgIHNjZW5hcmlvOiBHZW5lcmF0aW9uU2NlbmFyaW8sXG4gICAgc3RhdHM6IENlbnN1c1N0YXRzLFxuICAgIHByZXZQOiBudW1iZXIgfCBudWxsLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjb25kID0gc2NlbmFyaW8uYnJva2VuQ29uZGl0aW9uXG4gICAgICA/IEhXX0NPTkRJVElPTlNbc2NlbmFyaW8uYnJva2VuQ29uZGl0aW9uXVxuICAgICAgOiBudWxsO1xuICAgIHRoaXMuaW52Q2x1ZVRpdGxlLnRleHRDb250ZW50ID0gY29uZCA/IGNvbmQuY2x1ZVRpdGxlIDogJ01lYWRvdyBFdmlkZW5jZSc7XG4gICAgdGhpcy5pbnZDbHVlVGV4dC50ZXh0Q29udGVudCA9IHNjZW5hcmlvLmNsdWVQcm9tcHQ7XG4gICAgY29uc3QgZHBUZXh0ID1cbiAgICAgIHByZXZQID09PSBudWxsXG4gICAgICAgID8gJ0Jhc2VsaW5lJ1xuICAgICAgICA6IGBcdTAzOTRwID0gJHsoc3RhdHMucCAtIHByZXZQID49IDAgPyAnKycgOiAnJyl9JHsoc3RhdHMucCAtIHByZXZQKS50b0ZpeGVkKDIpfWA7XG4gICAgY29uc3QgbXV0VGV4dCA9IHN0YXRzLmNvdW50cy5tdXRhbnQgPiAwID8gYCBcdTAwQjcgTXV0YW50IEEqOiAke3N0YXRzLmNvdW50cy5tdXRhbnR9YCA6ICcnO1xuICAgIHRoaXMuaW52Q2x1ZU1ldHJpY3MudGV4dENvbnRlbnQgPSBgcD0ke3N0YXRzLnAudG9GaXhlZCgyKX0sIHE9JHtzdGF0cy5xLnRvRml4ZWQoMil9IFx1MDBCNyAke2RwVGV4dH0gXHUwMEI3IE1heCBcdTAzOTRHPSR7TWF0aC5yb3VuZChzdGF0cy5tYXhHZW5vdHlwZURpZmYgKiAxMDApfSUke211dFRleHR9YDtcbiAgICB0aGlzLmludk1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlSW52ZXN0aWdhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmludk1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dHZW5lcmF0aW9uVG9hc3QoXG4gICAgY29ycmVjdDogYm9vbGVhbixcbiAgICBiYWRnZTogc3RyaW5nLFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgZGVzY3JpcHRpb246IHN0cmluZyxcbiAgICBpc0ZpbmFsR2VuOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmdlblRvYXN0QmFkZ2UudGV4dENvbnRlbnQgPSBiYWRnZTtcbiAgICB0aGlzLmdlblRvYXN0QmFkZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsICFjb3JyZWN0KTtcbiAgICB0aGlzLmdlblRvYXN0VGl0bGUudGV4dENvbnRlbnQgPSB0aXRsZTtcbiAgICB0aGlzLmdlblRvYXN0RGVzYy50ZXh0Q29udGVudCA9IGRlc2NyaXB0aW9uO1xuICAgIHRoaXMuYnRuTmV4dEdlbi50ZXh0Q29udGVudCA9IGlzRmluYWxHZW4gPyAnVmlldyBSZXBvcnQgXHUyMTkyJyA6ICdOZXh0IEdlbiBcdTIxOTInO1xuICAgIHRoaXMuZ2VuVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0ZpbmFsUmVwb3J0KFxuICAgIHJlc3VsdHM6IEdlbmVyYXRpb25SZXN1bHRbXSxcbiAgICBzY29yZTogbnVtYmVyLFxuICAgIGhpZ2hTY29yZTogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmdlblRvYXN0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW52TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICBsZXQgY29ycmVjdENoZWNrcyA9IDA7XG4gICAgbGV0IHRvdGFsQ2hlY2tzID0gMDtcbiAgICB0aGlzLnJlcG9ydFJvd3MuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgcmVzdWx0cykge1xuICAgICAgdG90YWxDaGVja3MgKz0gMTtcbiAgICAgIGlmIChyLnZlcmRpY3RDb3JyZWN0KSBjb3JyZWN0Q2hlY2tzICs9IDE7XG4gICAgICBpZiAoci5leHBlY3RlZENvbmRpdGlvbikge1xuICAgICAgICB0b3RhbENoZWNrcyArPSAxO1xuICAgICAgICBpZiAoci5jb25kaXRpb25Db3JyZWN0KSBjb3JyZWN0Q2hlY2tzICs9IDE7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHBlcmZlY3QgPSByLnZlcmRpY3RDb3JyZWN0ICYmICghci5leHBlY3RlZENvbmRpdGlvbiB8fCByLmNvbmRpdGlvbkNvcnJlY3QpO1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3JlcC1yb3cnO1xuICAgICAgY29uc3QgZGV0YWlsID0gci5leHBlY3RlZENvbmRpdGlvblxuICAgICAgICA/IEhXX0NPTkRJVElPTlNbci5leHBlY3RlZENvbmRpdGlvbl0uc2hvcnROYW1lXG4gICAgICAgIDogJ0hhcmR5LVdlaW5iZXJnIEVxdWlsaWJyaXVtJztcbiAgICAgIHJvdy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPHN0cm9uZz5HZW4gJHtyLmdlbmVyYXRpb259Ojwvc3Ryb25nPiAke2RldGFpbH1cbiAgICAgICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOiM1MzYxNWI7Zm9udC1mYW1pbHk6U3BhY2VNb25vO2ZvbnQtc2l6ZToxMXB4O21hcmdpbi1sZWZ0OjZweDtcIj5wPSR7ci5zdGF0cy5wLnRvRml4ZWQoMil9IHE9JHtyLnN0YXRzLnEudG9GaXhlZCgyKX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cInJlcC10YWcgJHtwZXJmZWN0ID8gJ29rJyA6ICdtaXNzJ31cIj4ke3BlcmZlY3QgPyBgKyR7ci5wb2ludHNFYXJuZWR9YCA6ICdSZXZpZXcnfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICB0aGlzLnJlcG9ydFJvd3MuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9XG5cbiAgICBjb25zdCBhY2MgPSB0b3RhbENoZWNrcyA+IDAgPyBNYXRoLnJvdW5kKChjb3JyZWN0Q2hlY2tzIC8gdG90YWxDaGVja3MpICogMTAwKSA6IDEwMDtcbiAgICB0aGlzLnJlcFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcbiAgICB0aGlzLnJlcEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgIHRoaXMucmVwSGlnaHNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgubWF4KHNjb3JlLCBoaWdoU2NvcmUpKTtcblxuICAgIHRoaXMucmVwb3J0TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHZW5lcmF0aW9uU2NlbmFyaW8sIE1vcnBoVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQnV0dGVyZmx5RW50aXR5IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBtb3JwaDogTW9ycGhUeXBlO1xuICBpc011dGFudDogYm9vbGVhbjtcbiAgdGFnZ2VkOiBib29sZWFuO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB3YW5kZXJBbmdsZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBob21lUmFkaXVzOiBudW1iZXI7XG4gIGRhbmNlQW5nbGU6IG51bWJlcjtcbiAgZGFuY2VSYWRpdXM6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIHBoYXNlT2Zmc2V0OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQcmVkYXRvckVudGl0eSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgYW5nbGU6IG51bWJlcjtcbiAgb3JiaXRSeDogbnVtYmVyO1xuICBvcmJpdFJ5OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBY3RpdmVUcmFwIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB0aW1lTGVmdDogbnVtYmVyO1xuICB0YWdUaW1lcjogbnVtYmVyO1xuICB0YWdnZWRDb3VudDogbnVtYmVyO1xuICBtYXhUYWdzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBbWJpZW50TW90ZSB7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNZWFkb3dTY2VuZUNhbGxiYWNrcyB7XG4gIG9uUmVhZHk6ICgpID0+IHZvaWQ7XG4gIG9uQnV0dGVyZmx5VGFnZ2VkOiAobW9ycGg6IE1vcnBoVHlwZSwgaXNNdXRhbnQ6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uTmV0U3dvb3NoOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgTWVhZG93U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNiITogTWVhZG93U2NlbmVDYWxsYmFja3M7XG4gIHByaXZhdGUgbWVhZG93QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBtZWFkb3dXYXNoITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBlZmZlY3RHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbmV0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZsb3dlcnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYnV0dGVyZmxpZXM6IEJ1dHRlcmZseUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcHJlZGF0b3JzOiBQcmVkYXRvckVudGl0eVtdID0gW107XG4gIHByaXZhdGUgbW90ZXM6IEFtYmllbnRNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVUcmFwOiBBY3RpdmVUcmFwIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzY2VuYXJpbzogR2VuZXJhdGlvblNjZW5hcmlvIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNTYW1wbGluZ0VuYWJsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc0RhbmNpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkYW5jZVRpbWVyID0gMDtcblxuICBwcml2YXRlIGlzRHJhZ2dpbmdOZXQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBuZXRYID0gMDtcbiAgcHJpdmF0ZSBuZXRZID0gMDtcbiAgcHJpdmF0ZSBsYXN0U3dvb3NoVGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBwbGF5Qm91bmRzID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSg2MCwgMTAwLCA3NjAsIDUyMCk7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ01lYWRvd1NjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q2FsbGJhY2tzKGNiOiBNZWFkb3dTY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWVhZG93X3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL21lYWRvd190aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnV0dGVyZmx5X0FBX3N0YXRpYycsICdhc3NldHMvc3ByaXRlcy9idXR0ZXJmbHlfQUEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdidXR0ZXJmbHlfQWFfc3RhdGljJywgJ2Fzc2V0cy9zcHJpdGVzL2J1dHRlcmZseV9BYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1dHRlcmZseV9hYV9zdGF0aWMnLCAnYXNzZXRzL3Nwcml0ZXMvYnV0dGVyZmx5X2FhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnV0dGVyZmx5X211dGFudCcsICdhc3NldHMvc3ByaXRlcy9idXR0ZXJmbHlfbXV0YW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJhcF9zZW5zb3InLCAnYXNzZXRzL3Nwcml0ZXMvdHJhcF9zZW5zb3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmVkYXRvcl9kcmFnb25mbHlfc3RhdGljJywgJ2Fzc2V0cy9zcHJpdGVzL3ByZWRhdG9yX2RyYWdvbmZseS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dpbGRmbG93ZXJfY2x1c3RlcicsICdhc3NldHMvc3ByaXRlcy93aWxkZmxvd2VyX2NsdXN0ZXIucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2J1dHRlcmZseV9BQV9mbHknLCAnYXNzZXRzL3Nwcml0ZXMvYnV0dGVyZmx5X0FBX2ZseV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2J1dHRlcmZseV9BYV9mbHknLCAnYXNzZXRzL3Nwcml0ZXMvYnV0dGVyZmx5X0FhX2ZseV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2J1dHRlcmZseV9hYV9mbHknLCAnYXNzZXRzL3Nwcml0ZXMvYnV0dGVyZmx5X2FhX2ZseV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoXG4gICAgICAncHJlZGF0b3JfZHJhZ29uZmx5X2ZseScsXG4gICAgICAnYXNzZXRzL3Nwcml0ZXMvcHJlZGF0b3JfZHJhZ29uZmx5X2ZseV84eDQucG5nJyxcbiAgICAgIHtcbiAgICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgICAgfSxcbiAgICApO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzRHJhZ2dpbmdOZXQgPSBmYWxzZTtcbiAgICB0aGlzLm5ldFggPSAwO1xuICAgIHRoaXMubmV0WSA9IDA7XG4gICAgdGhpcy5sYXN0U3dvb3NoVGltZSA9IDA7XG4gICAgdGhpcy5jcmVhdGVBbmltYXRpb25zKCk7XG4gICAgdGhpcy5jb21wdXRlUGxheUJvdW5kcygpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gU2VhbWxlc3MgdGlsZWQgc2FuY3R1YXJ5IG1lYWRvdyBiYWNrZHJvcCB3aXRoIHNvZnQgYXRtb3NwaGVyaWMgd2FzaCBzbyBidXR0ZXJmbGllcyBwb3BcbiAgICB0aGlzLm1lYWRvd0JnID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnbWVhZG93X3RpbGUnKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5tZWFkb3dCZy5zZXRUaW50KDB4ZjJmN2VjKTtcbiAgICB0aGlzLm1lYWRvd1dhc2ggPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCB3LCBoLCAweGRmZTlkNiwgMC4zNClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgxKTtcblxuICAgIHRoaXMuZWZmZWN0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLm5ldEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy5zcGF3bldpbGRmbG93ZXJzKCk7XG4gICAgdGhpcy5zcGF3blRpdGxlQnV0dGVyZmxpZXMoKTtcblxuICAgIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb246IGNsaWNrL3RhcCBvciBkcmFnIHN3ZWVwIG5ldFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNTYW1wbGluZ0VuYWJsZWQpIHJldHVybjtcbiAgICAgIGlmICghdGhpcy5pc0luc2lkZU1lYWRvd0lucHV0KHBvaW50ZXIueCwgcG9pbnRlci55KSkgcmV0dXJuO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nTmV0ID0gdHJ1ZTtcbiAgICAgIHRoaXMubmV0WCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMubmV0WSA9IHBvaW50ZXIueTtcbiAgICAgIHRoaXMudHJ5TmV0U3dlZXAocG9pbnRlci54LCBwb2ludGVyLnksIHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc1NhbXBsaW5nRW5hYmxlZCB8fCAhdGhpcy5pc0RyYWdnaW5nTmV0KSByZXR1cm47XG4gICAgICBpZiAoIXBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZ05ldCA9IGZhbHNlO1xuICAgICAgICB0aGlzLm5ldEdmeC5jbGVhcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLm5ldFggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLm5ldFkgPSBwb2ludGVyLnk7XG4gICAgICB0aGlzLnRyeU5ldFN3ZWVwKHBvaW50ZXIueCwgcG9pbnRlci55LCBmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdOZXQgPSBmYWxzZTtcbiAgICAgIHRoaXMubmV0R2Z4LmNsZWFyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYj8ub25SZWFkeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBbmltYXRpb25zKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2FuaW1fQUFfZmx5JykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYW5pbV9BQV9mbHknLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2J1dHRlcmZseV9BQV9mbHknLCB7IHN0YXJ0OiAyLCBlbmQ6IDI0IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2FuaW1fQWFfZmx5JykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYW5pbV9BYV9mbHknLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2J1dHRlcmZseV9BYV9mbHknLCB7IHN0YXJ0OiAyLCBlbmQ6IDI1IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2FuaW1fYWFfZmx5JykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYW5pbV9hYV9mbHknLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2J1dHRlcmZseV9hYV9mbHknLCB7IHN0YXJ0OiAyLCBlbmQ6IDI0IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2FuaW1fZHJhZ29uZmx5X2ZseScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2FuaW1fZHJhZ29uZmx5X2ZseScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygncHJlZGF0b3JfZHJhZ29uZmx5X2ZseScsIHsgc3RhcnQ6IDEsIGVuZDogMTggfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTQsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVQbGF5Qm91bmRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjbGlwYm9hcmRXaWR0aCA9IHcgPD0gOTAwID8gMjk0IDogMzQ2O1xuICAgIGNvbnN0IHJpZ2h0TWFyZ2luID0gTWF0aC5taW4oY2xpcGJvYXJkV2lkdGgsIE1hdGgubWF4KDI0MCwgdyAqIDAuMzYpKTtcbiAgICBjb25zdCBsZWZ0UGFkID0gNDg7XG4gICAgY29uc3QgdG9wUGFkID0gaCA8IDQ4MCA/IDg2IDogMTE4O1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGggPCA0ODAgPyA3NCA6IDk2O1xuXG4gICAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KDI0MCwgdyAtIHJpZ2h0TWFyZ2luIC0gbGVmdFBhZCAtIDE4KTtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wUGFkIC0gYm90dG9tUGFkKTtcbiAgICB0aGlzLnBsYXlCb3VuZHMuc2V0VG8obGVmdFBhZCwgdG9wUGFkLCB1c2FibGVXLCB1c2FibGVIKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNJbnNpZGVNZWFkb3dJbnB1dCh4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIHJldHVybiB4IDwgdGhpcy5wbGF5Qm91bmRzLnJpZ2h0ICsgMTYgJiYgeSA+IDQwO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm1lYWRvd0JnKSByZXR1cm47XG4gICAgdGhpcy5tZWFkb3dCZy5zZXRTaXplKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm1lYWRvd1dhc2g/LnNldFNpemUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuY29tcHV0ZVBsYXlCb3VuZHMoKTtcbiAgICB0aGlzLnJlcG9zaXRpb25XaWxkZmxvd2VycygpO1xuICAgIHRoaXMucmVkcmF3U2NlbmFyaW9CYWNrZHJvcCgpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1dHRlcmZsaWVzKSB7XG4gICAgICBiLnNwcml0ZS54ID0gUGhhc2VyLk1hdGguQ2xhbXAoYi5zcHJpdGUueCwgdGhpcy5wbGF5Qm91bmRzLmxlZnQsIHRoaXMucGxheUJvdW5kcy5yaWdodCk7XG4gICAgICBiLnNwcml0ZS55ID0gUGhhc2VyLk1hdGguQ2xhbXAoYi5zcHJpdGUueSwgdGhpcy5wbGF5Qm91bmRzLnRvcCwgdGhpcy5wbGF5Qm91bmRzLmJvdHRvbSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bldpbGRmbG93ZXJzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsb3dlcnMpIGYuZGVzdHJveSgpO1xuICAgIHRoaXMuZmxvd2VycyA9IFtdO1xuXG4gICAgY29uc3QgcG9zaXRpb25zID0gW1xuICAgICAgeyByeDogMC4xNCwgcnk6IDAuMjIsIHM6IDAuMzQgfSxcbiAgICAgIHsgcng6IDAuODIsIHJ5OiAwLjE4LCBzOiAwLjMyIH0sXG4gICAgICB7IHJ4OiAwLjI0LCByeTogMC43OCwgczogMC4zNiB9LFxuICAgICAgeyByeDogMC43Niwgcnk6IDAuODIsIHM6IDAuMzUgfSxcbiAgICAgIHsgcng6IDAuNTIsIHJ5OiAwLjQ4LCBzOiAwLjI4IH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgcG9zaXRpb25zKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoXG4gICAgICAgICAgdGhpcy5wbGF5Qm91bmRzLmxlZnQgKyB0aGlzLnBsYXlCb3VuZHMud2lkdGggKiBwLnJ4LFxuICAgICAgICAgIHRoaXMucGxheUJvdW5kcy50b3AgKyB0aGlzLnBsYXlCb3VuZHMuaGVpZ2h0ICogcC5yeSxcbiAgICAgICAgICAnd2lsZGZsb3dlcl9jbHVzdGVyJyxcbiAgICAgICAgKVxuICAgICAgICAuc2V0U2NhbGUocC5zKVxuICAgICAgICAuc2V0QWxwaGEoMC44NilcbiAgICAgICAgLnNldERlcHRoKDIpXG4gICAgICAgIC5zZXREYXRhKCdyeCcsIHAucngpXG4gICAgICAgIC5zZXREYXRhKCdyeScsIHAucnkpO1xuICAgICAgdGhpcy5mbG93ZXJzLnB1c2goaW1nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlcG9zaXRpb25XaWxkZmxvd2VycygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbG93ZXJzKSB7XG4gICAgICBjb25zdCByeCA9IChmLmdldERhdGEoJ3J4JykgYXMgbnVtYmVyKSA/PyAwLjU7XG4gICAgICBjb25zdCByeSA9IChmLmdldERhdGEoJ3J5JykgYXMgbnVtYmVyKSA/PyAwLjU7XG4gICAgICBmLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLnBsYXlCb3VuZHMubGVmdCArIHRoaXMucGxheUJvdW5kcy53aWR0aCAqIHJ4LFxuICAgICAgICB0aGlzLnBsYXlCb3VuZHMudG9wICsgdGhpcy5wbGF5Qm91bmRzLmhlaWdodCAqIHJ5LFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnV0dGVyZmxpZXMpIHtcbiAgICAgIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGIuc2hhZG93LmRlc3Ryb3koKTtcbiAgICAgIGIucmluZy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuYnV0dGVyZmxpZXMgPSBbXTtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByZWRhdG9ycykge1xuICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnByZWRhdG9ycyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0uZ2Z4LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuXG4gICAgaWYgKHRoaXMuYWN0aXZlVHJhcCkge1xuICAgICAgdGhpcy5hY3RpdmVUcmFwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmFjdGl2ZVRyYXAucmluZy5kZXN0cm95KCk7XG4gICAgICB0aGlzLmFjdGl2ZVRyYXAgPSBudWxsO1xuICAgIH1cblxuICAgIHRoaXMuZWZmZWN0R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5uZXRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmlzRGFuY2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZGFuY2VUaW1lciA9IDA7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVGl0bGVCdXR0ZXJmbGllcygpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyRW50aXRpZXMoKTtcbiAgICB0aGlzLmlzU2FtcGxpbmdFbmFibGVkID0gZmFsc2U7XG4gICAgY29uc3QgbW9ycGhzOiBNb3JwaFR5cGVbXSA9IFsnQUEnLCAnQWEnLCAnYWEnLCAnQUEnLCAnQWEnLCAnYWEnLCAnQWEnLCAnQUEnLCAnYWEnLCAnQWEnXTtcbiAgICBtb3JwaHMuZm9yRWFjaCgobSwgaSkgPT4ge1xuICAgICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkJldHdlZW4oODAsIE1hdGgubWF4KDIwMCwgdGhpcy5zY2FsZS53aWR0aCAtIDgwKSk7XG4gICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig4MCwgTWF0aC5tYXgoMjAwLCB0aGlzLnNjYWxlLmhlaWdodCAtIDgwKSk7XG4gICAgICB0aGlzLmNyZWF0ZUJ1dHRlcmZseShtLCBmYWxzZSwgeCwgeSwgeCwgeSwgMjIwLCBpKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkU2NlbmFyaW8oc2NlbmFyaW86IEdlbmVyYXRpb25TY2VuYXJpbyk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmFyaW8gPSBzY2VuYXJpbztcbiAgICB0aGlzLmlzU2FtcGxpbmdFbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLmNsZWFyRW50aXRpZXMoKTtcbiAgICB0aGlzLmNvbXB1dGVQbGF5Qm91bmRzKCk7XG4gICAgdGhpcy5yZWRyYXdTY2VuYXJpb0JhY2tkcm9wKCk7XG5cbiAgICBjb25zdCBjeCA9IHRoaXMucGxheUJvdW5kcy5jZW50ZXJYO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5wbGF5Qm91bmRzLmNlbnRlclk7XG5cbiAgICAvLyBCdWlsZCBidXR0ZXJmbHkgbGlzdFxuICAgIGNvbnN0IGxpc3Q6IEFycmF5PHsgbW9ycGg6IE1vcnBoVHlwZTsgaXNNdXRhbnQ6IGJvb2xlYW4gfT4gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNjZW5hcmlvLnRhcmdldENvdW50cy5BQTsgaSsrKSBsaXN0LnB1c2goeyBtb3JwaDogJ0FBJywgaXNNdXRhbnQ6IGZhbHNlIH0pO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2NlbmFyaW8udGFyZ2V0Q291bnRzLkFhOyBpKyspIGxpc3QucHVzaCh7IG1vcnBoOiAnQWEnLCBpc011dGFudDogZmFsc2UgfSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzY2VuYXJpby50YXJnZXRDb3VudHMuYWE7IGkrKykgbGlzdC5wdXNoKHsgbW9ycGg6ICdhYScsIGlzTXV0YW50OiBmYWxzZSB9KTtcblxuICAgIC8vIE1hcmsgc29tZSBhcyBjYXJyeWluZyB2aXNpYmxlIG5vdmVsIHdpbmctc3BvdCBtdXRhdGlvbnMgaW4gbXV0YXRpb24gc2NlbmFyaW9cbiAgICBsZXQgbXV0UmVtYWluaW5nID0gc2NlbmFyaW8udGFyZ2V0Q291bnRzLm11dGFudDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxpc3QubGVuZ3RoICYmIG11dFJlbWFpbmluZyA+IDA7IGkgKz0gMykge1xuICAgICAgbGlzdFtpXS5pc011dGFudCA9IHRydWU7XG4gICAgICBtdXRSZW1haW5pbmctLTtcbiAgICB9XG5cbiAgICBQaGFzZXIuVXRpbHMuQXJyYXkuU2h1ZmZsZShsaXN0KTtcblxuICAgIGxpc3QuZm9yRWFjaCgoaXRlbSwgaWR4KSA9PiB7XG4gICAgICBsZXQgeCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih0aGlzLnBsYXlCb3VuZHMubGVmdCArIDIwLCB0aGlzLnBsYXlCb3VuZHMucmlnaHQgLSAyMCk7XG4gICAgICBsZXQgeSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih0aGlzLnBsYXlCb3VuZHMudG9wICsgMjAsIHRoaXMucGxheUJvdW5kcy5ib3R0b20gLSAyMCk7XG4gICAgICBsZXQgaG9tZVggPSBjeDtcbiAgICAgIGxldCBob21lWSA9IGN5O1xuICAgICAgbGV0IGhvbWVSID0gTWF0aC5tYXgodGhpcy5wbGF5Qm91bmRzLndpZHRoLCB0aGlzLnBsYXlCb3VuZHMuaGVpZ2h0KSAqIDAuNjtcblxuICAgICAgaWYgKHNjZW5hcmlvLm1lYWRvd0VmZmVjdCA9PT0gJ3dpbGRmaXJlX2JvdHRsZW5lY2snKSB7XG4gICAgICAgIGNvbnN0IHJlZnVnZVIgPSBNYXRoLm1pbih0aGlzLnBsYXlCb3VuZHMud2lkdGgsIHRoaXMucGxheUJvdW5kcy5oZWlnaHQpICogMC4yODtcbiAgICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgZCA9IE1hdGgucmFuZG9tKCkgKiByZWZ1Z2VSICogMC44NTtcbiAgICAgICAgeCA9IGN4ICsgTWF0aC5jb3MoYSkgKiBkO1xuICAgICAgICB5ID0gY3kgKyBNYXRoLnNpbihhKSAqIGQ7XG4gICAgICAgIGhvbWVYID0gY3g7XG4gICAgICAgIGhvbWVZID0gY3k7XG4gICAgICAgIGhvbWVSID0gcmVmdWdlUjtcbiAgICAgIH0gZWxzZSBpZiAoc2NlbmFyaW8ubWVhZG93RWZmZWN0ID09PSAnbWF0aW5nX2NsdXN0ZXJzJykge1xuICAgICAgICBpZiAoaXRlbS5tb3JwaCA9PT0gJ0FBJykge1xuICAgICAgICAgIGhvbWVYID0gdGhpcy5wbGF5Qm91bmRzLmxlZnQgKyB0aGlzLnBsYXlCb3VuZHMud2lkdGggKiAwLjI4O1xuICAgICAgICAgIGhvbWVZID0gdGhpcy5wbGF5Qm91bmRzLnRvcCArIHRoaXMucGxheUJvdW5kcy5oZWlnaHQgKiAwLjM0O1xuICAgICAgICAgIGhvbWVSID0gTWF0aC5taW4odGhpcy5wbGF5Qm91bmRzLndpZHRoLCB0aGlzLnBsYXlCb3VuZHMuaGVpZ2h0KSAqIDAuMjI7XG4gICAgICAgIH0gZWxzZSBpZiAoaXRlbS5tb3JwaCA9PT0gJ2FhJykge1xuICAgICAgICAgIGhvbWVYID0gdGhpcy5wbGF5Qm91bmRzLmxlZnQgKyB0aGlzLnBsYXlCb3VuZHMud2lkdGggKiAwLjcyO1xuICAgICAgICAgIGhvbWVZID0gdGhpcy5wbGF5Qm91bmRzLnRvcCArIHRoaXMucGxheUJvdW5kcy5oZWlnaHQgKiAwLjY4O1xuICAgICAgICAgIGhvbWVSID0gTWF0aC5taW4odGhpcy5wbGF5Qm91bmRzLndpZHRoLCB0aGlzLnBsYXlCb3VuZHMuaGVpZ2h0KSAqIDAuMjI7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaG9tZVggPSBjeDtcbiAgICAgICAgICBob21lWSA9IGN5O1xuICAgICAgICAgIGhvbWVSID0gOTA7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgZCA9IE1hdGgucmFuZG9tKCkgKiBob21lUiAqIDAuNzU7XG4gICAgICAgIHggPSBob21lWCArIE1hdGguY29zKGEpICogZDtcbiAgICAgICAgeSA9IGhvbWVZICsgTWF0aC5zaW4oYSkgKiBkO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmNyZWF0ZUJ1dHRlcmZseShpdGVtLm1vcnBoLCBpdGVtLmlzTXV0YW50LCB4LCB5LCBob21lWCwgaG9tZVksIGhvbWVSLCBpZHgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3Bhd24gc2NlbmFyaW8tc3BlY2lmaWMgZWNvbG9naWNhbCBldmlkZW5jZVxuICAgIGlmIChzY2VuYXJpby5tZWFkb3dFZmZlY3QgPT09ICdwcmVkYXRvcicpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkXG4gICAgICAgICAgLnNwcml0ZShjeCwgY3ksICdwcmVkYXRvcl9kcmFnb25mbHlfZmx5JylcbiAgICAgICAgICAuc2V0U2NhbGUoMC4zMilcbiAgICAgICAgICAuc2V0RGVwdGgoMTgpO1xuICAgICAgICBzcHIucGxheSgnYW5pbV9kcmFnb25mbHlfZmx5Jyk7XG4gICAgICAgIHRoaXMucHJlZGF0b3JzLnB1c2goe1xuICAgICAgICAgIHNwcml0ZTogc3ByLFxuICAgICAgICAgIGFuZ2xlOiBpICogTWF0aC5QSSxcbiAgICAgICAgICBvcmJpdFJ4OiB0aGlzLnBsYXlCb3VuZHMud2lkdGggKiAwLjM0LFxuICAgICAgICAgIG9yYml0Unk6IHRoaXMucGxheUJvdW5kcy5oZWlnaHQgKiAwLjMsXG4gICAgICAgICAgc3BlZWQ6IDEuMDUgKyBpICogMC4yNSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzY2VuYXJpby5tZWFkb3dFZmZlY3QgPT09ICdtaWdyYXRpb25fd2luZCcpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4odGhpcy5wbGF5Qm91bmRzLmxlZnQsIHRoaXMucGxheUJvdW5kcy5yaWdodCksXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4odGhpcy5wbGF5Qm91bmRzLnRvcCwgdGhpcy5wbGF5Qm91bmRzLmJvdHRvbSksXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMiwgNCksXG4gICAgICAgICAgICAweGZmZjVkYyxcbiAgICAgICAgICAgIDAuNTUsXG4gICAgICAgICAgKVxuICAgICAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgICAgZ2Z4OiBkb3QsXG4gICAgICAgICAgdng6IC1QaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNzUsIDEzMCksXG4gICAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTIsIDEyKSxcbiAgICAgICAgICBhbHBoYTogMC41NSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzY2VuYXJpby5tZWFkb3dFZmZlY3QgPT09ICd3aWxkZmlyZV9ib3R0bGVuZWNrJykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkXG4gICAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih0aGlzLnBsYXlCb3VuZHMubGVmdCwgdGhpcy5wbGF5Qm91bmRzLnJpZ2h0KSxcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih0aGlzLnBsYXlCb3VuZHMudG9wLCB0aGlzLnBsYXlCb3VuZHMuYm90dG9tKSxcbiAgICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLCAzLjgpLFxuICAgICAgICAgICAgMHhmZjdhMmYsXG4gICAgICAgICAgICAwLjcsXG4gICAgICAgICAgKVxuICAgICAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgICAgZ2Z4OiBkb3QsXG4gICAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTgsIDE4KSxcbiAgICAgICAgICB2eTogLVBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyNCwgNTIpLFxuICAgICAgICAgIGFscGhhOiAwLjcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc2NlbmFyaW8ubWVhZG93RWZmZWN0ID09PSAnbXV0YW50X3Nwb3JlcycpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjA7IGkrKykge1xuICAgICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4odGhpcy5wbGF5Qm91bmRzLmxlZnQsIHRoaXMucGxheUJvdW5kcy5yaWdodCksXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4odGhpcy5wbGF5Qm91bmRzLnRvcCwgdGhpcy5wbGF5Qm91bmRzLmJvdHRvbSksXG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMi41LCA0LjUpLFxuICAgICAgICAgICAgMHhlMjY2ZmYsXG4gICAgICAgICAgICAwLjY1LFxuICAgICAgICAgIClcbiAgICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICAgIGdmeDogZG90LFxuICAgICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTE2LCAxNiksXG4gICAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTYsIDE2KSxcbiAgICAgICAgICBhbHBoYTogMC42NSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdTY2VuYXJpb0JhY2tkcm9wKCk6IHZvaWQge1xuICAgIHRoaXMuZWZmZWN0R2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNjZW5hcmlvKSByZXR1cm47XG4gICAgY29uc3QgY3ggPSB0aGlzLnBsYXlCb3VuZHMuY2VudGVyWDtcbiAgICBjb25zdCBjeSA9IHRoaXMucGxheUJvdW5kcy5jZW50ZXJZO1xuXG4gICAgaWYgKHRoaXMuc2NlbmFyaW8ubWVhZG93RWZmZWN0ID09PSAnd2lsZGZpcmVfYm90dGxlbmVjaycpIHtcbiAgICAgIGNvbnN0IHJlZnVnZVIgPSBNYXRoLm1pbih0aGlzLnBsYXlCb3VuZHMud2lkdGgsIHRoaXMucGxheUJvdW5kcy5oZWlnaHQpICogMC4zMTtcbiAgICAgIC8vIE91dGVyIHNjb3JjaGVkIHJpbmcgaW5kaWNhdGluZyB3aWxkZmlyZSBoYWJpdGF0IGxvc3NcbiAgICAgIHRoaXMuZWZmZWN0R2Z4LmxpbmVTdHlsZSg1NCwgMHgyYzFiMTIsIDAuNTgpO1xuICAgICAgdGhpcy5lZmZlY3RHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcmVmdWdlUiArIDM2KTtcbiAgICAgIHRoaXMuZWZmZWN0R2Z4LmxpbmVTdHlsZSgzLCAweGU4NzMyYSwgMC43Mik7XG4gICAgICB0aGlzLmVmZmVjdEdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCByZWZ1Z2VSICsgOCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjZW5hcmlvLm1lYWRvd0VmZmVjdCA9PT0gJ21hdGluZ19jbHVzdGVycycpIHtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1pbih0aGlzLnBsYXlCb3VuZHMud2lkdGgsIHRoaXMucGxheUJvdW5kcy5oZWlnaHQpICogMC4yNDtcbiAgICAgIGNvbnN0IGF4ID0gdGhpcy5wbGF5Qm91bmRzLmxlZnQgKyB0aGlzLnBsYXlCb3VuZHMud2lkdGggKiAwLjI4O1xuICAgICAgY29uc3QgYXkgPSB0aGlzLnBsYXlCb3VuZHMudG9wICsgdGhpcy5wbGF5Qm91bmRzLmhlaWdodCAqIDAuMzQ7XG4gICAgICBjb25zdCBieCA9IHRoaXMucGxheUJvdW5kcy5sZWZ0ICsgdGhpcy5wbGF5Qm91bmRzLndpZHRoICogMC43MjtcbiAgICAgIGNvbnN0IGJ5ID0gdGhpcy5wbGF5Qm91bmRzLnRvcCArIHRoaXMucGxheUJvdW5kcy5oZWlnaHQgKiAwLjY4O1xuXG4gICAgICB0aGlzLmVmZmVjdEdmeC5maWxsU3R5bGUoMHgzOTQ4OTksIDAuMTQpO1xuICAgICAgdGhpcy5lZmZlY3RHZnguZmlsbENpcmNsZShheCwgYXksIHIpO1xuICAgICAgdGhpcy5lZmZlY3RHZngubGluZVN0eWxlKDIsIDB4Mzk0ODk5LCAwLjU1KTtcbiAgICAgIHRoaXMuZWZmZWN0R2Z4LnN0cm9rZUNpcmNsZShheCwgYXksIHIpO1xuXG4gICAgICB0aGlzLmVmZmVjdEdmeC5maWxsU3R5bGUoMHhkNDdiMWMsIDAuMTUpO1xuICAgICAgdGhpcy5lZmZlY3RHZnguZmlsbENpcmNsZShieCwgYnksIHIpO1xuICAgICAgdGhpcy5lZmZlY3RHZngubGluZVN0eWxlKDIsIDB4ZDQ3YjFjLCAwLjU1KTtcbiAgICAgIHRoaXMuZWZmZWN0R2Z4LnN0cm9rZUNpcmNsZShieCwgYnksIHIpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY2VuYXJpby5tZWFkb3dFZmZlY3QgPT09ICdtaWdyYXRpb25fd2luZCcpIHtcbiAgICAgIHRoaXMuZWZmZWN0R2Z4LmxpbmVTdHlsZSgyLCAweGY4ZjNlNiwgMC40NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBjb25zdCB5ID0gdGhpcy5wbGF5Qm91bmRzLnRvcCArIHRoaXMucGxheUJvdW5kcy5oZWlnaHQgKiAoMC4yICsgaSAqIDAuMik7XG4gICAgICAgIHRoaXMuZWZmZWN0R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmVmZmVjdEdmeC5tb3ZlVG8odGhpcy5wbGF5Qm91bmRzLnJpZ2h0ICsgMTAsIHkpO1xuICAgICAgICB0aGlzLmVmZmVjdEdmeC5saW5lVG8odGhpcy5wbGF5Qm91bmRzLmxlZnQgKyA0MCwgeSArIDEwKTtcbiAgICAgICAgdGhpcy5lZmZlY3RHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQnV0dGVyZmx5KFxuICAgIG1vcnBoOiBNb3JwaFR5cGUsXG4gICAgaXNNdXRhbnQ6IGJvb2xlYW4sXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBob21lWDogbnVtYmVyLFxuICAgIGhvbWVZOiBudW1iZXIsXG4gICAgaG9tZVJhZGl1czogbnVtYmVyLFxuICAgIGluZGV4OiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNDgwID8gMC4yMSA6IDAuMjQ7XG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZSh4ICsgNiwgeSArIDEwLCAzNCwgMjIsIDB4MTYyNjFkLCAwLjIyKS5zZXREZXB0aCg3KTtcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoeCwgeSwgMjYsIGlzTXV0YW50ID8gMHhkOTQ2ZWYgOiAweGY0ZDM1ZSwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIGlzTXV0YW50ID8gMHhlODc5ZjkgOiAweGY0ZDM1ZSwgaXNNdXRhbnQgPyAwLjY1IDogMClcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIGNvbnN0IHRleEtleSA9IGlzTXV0YW50XG4gICAgICA/ICdidXR0ZXJmbHlfbXV0YW50J1xuICAgICAgOiBtb3JwaCA9PT0gJ0FBJ1xuICAgICAgICA/ICdidXR0ZXJmbHlfQUFfZmx5J1xuICAgICAgICA6IG1vcnBoID09PSAnQWEnXG4gICAgICAgICAgPyAnYnV0dGVyZmx5X0FhX2ZseSdcbiAgICAgICAgICA6ICdidXR0ZXJmbHlfYWFfZmx5JztcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSh4LCB5LCB0ZXhLZXkpLnNldFNjYWxlKGJhc2VTY2FsZSkuc2V0RGVwdGgoMTApO1xuICAgIGlmICghaXNNdXRhbnQpIHtcbiAgICAgIGNvbnN0IGFuaW1LZXkgPVxuICAgICAgICBtb3JwaCA9PT0gJ0FBJyA/ICdhbmltX0FBX2ZseScgOiBtb3JwaCA9PT0gJ0FhJyA/ICdhbmltX0FhX2ZseScgOiAnYW5pbV9hYV9mbHknO1xuICAgICAgc3ByaXRlLnBsYXkoeyBrZXk6IGFuaW1LZXksIHN0YXJ0RnJhbWU6IGluZGV4ICUgMTIgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3Qgc3BlZWQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMzgsIDY2KTtcblxuICAgIHRoaXMuYnV0dGVyZmxpZXMucHVzaCh7XG4gICAgICBzcHJpdGUsXG4gICAgICBzaGFkb3csXG4gICAgICByaW5nLFxuICAgICAgbW9ycGgsXG4gICAgICBpc011dGFudCxcbiAgICAgIHRhZ2dlZDogZmFsc2UsXG4gICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICB3YW5kZXJBbmdsZTogYW5nbGUsXG4gICAgICBzcGVlZCxcbiAgICAgIGhvbWVYLFxuICAgICAgaG9tZVksXG4gICAgICBob21lUmFkaXVzLFxuICAgICAgZGFuY2VBbmdsZTogKGluZGV4IC8gMjUpICogTWF0aC5QSSAqIDIsXG4gICAgICBkYW5jZVJhZGl1czogNjAgKyAoaW5kZXggJSAzKSAqIDQyLFxuICAgICAgYmFzZVNjYWxlLFxuICAgICAgcGhhc2VPZmZzZXQ6IGluZGV4ICogMC43LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlOZXRTd2VlcCh4OiBudW1iZXIsIHk6IG51bWJlciwgaXNJbml0aWFsVGFwOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgbm93ID0gdGhpcy50aW1lLm5vdztcbiAgICBpZiAoaXNJbml0aWFsVGFwIHx8IG5vdyAtIHRoaXMubGFzdFN3b29zaFRpbWUgPiAyNjApIHtcbiAgICAgIHRoaXMubGFzdFN3b29zaFRpbWUgPSBub3c7XG4gICAgICB0aGlzLmNiPy5vbk5ldFN3b29zaCgpO1xuICAgIH1cblxuICAgIC8vIERyYXcgY3Jpc3AgYnJhc3MtYW5kLWdhdXplIHN3ZWVwIG5ldCByaW5nXG4gICAgY29uc3QgcmFkaXVzID0gaXNJbml0aWFsVGFwID8gNTQgOiA0ODtcbiAgICB0aGlzLm5ldEdmeC5jbGVhcigpO1xuICAgIHRoaXMubmV0R2Z4LmZpbGxTdHlsZSgweGY4ZjNlNiwgMC4yMik7XG4gICAgdGhpcy5uZXRHZnguZmlsbENpcmNsZSh4LCB5LCByYWRpdXMpO1xuICAgIHRoaXMubmV0R2Z4LmxpbmVTdHlsZSgzLCAweGQ0YTk1MywgMC45Mik7XG4gICAgdGhpcy5uZXRHZnguc3Ryb2tlQ2lyY2xlKHgsIHksIHJhZGl1cyk7XG5cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idXR0ZXJmbGllcykge1xuICAgICAgaWYgKGIudGFnZ2VkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIGIuc3ByaXRlLngsIGIuc3ByaXRlLnkpO1xuICAgICAgaWYgKGRpc3QgPD0gcmFkaXVzICsgMTYpIHtcbiAgICAgICAgdGhpcy50YWdCdXR0ZXJmbHkoYik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGlzSW5pdGlhbFRhcCkge1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDE1MCwgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ05ldCkgdGhpcy5uZXRHZnguY2xlYXIoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdGFnQnV0dGVyZmx5KGI6IEJ1dHRlcmZseUVudGl0eSk6IHZvaWQge1xuICAgIGlmIChiLnRhZ2dlZCkgcmV0dXJuO1xuICAgIGIudGFnZ2VkID0gdHJ1ZTtcblxuICAgIGNvbnN0IHRhZ0NvbG9yID0gYi5pc011dGFudFxuICAgICAgPyAweGU4NzlmOVxuICAgICAgOiBiLm1vcnBoID09PSAnQUEnXG4gICAgICAgID8gMHg2Mzc3ZTZcbiAgICAgICAgOiBiLm1vcnBoID09PSAnQWEnXG4gICAgICAgICAgPyAweDJlYzRiNlxuICAgICAgICAgIDogMHhmNGEyMzY7XG5cbiAgICBiLnJpbmcuc2V0U3Ryb2tlU3R5bGUoMywgdGFnQ29sb3IsIDAuOTUpO1xuICAgIGIucmluZy5zZXRGaWxsU3R5bGUodGFnQ29sb3IsIDAuMTQpO1xuXG4gICAgLy8gUG9wIHR3ZWVuIG9uIHNwcml0ZVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBiLnNwcml0ZSxcbiAgICAgIHNjYWxlWDogYi5iYXNlU2NhbGUgKiAxLjI0LFxuICAgICAgc2NhbGVZOiBiLmJhc2VTY2FsZSAqIDEuMjQsXG4gICAgICBkdXJhdGlvbjogMTMwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gRmxvYXRpbmcgZWRpdG9yaWFsIGdlbm90eXBlIHBpbmcgbGFiZWxcbiAgICBjb25zdCBsYWJlbFN0ciA9IGIuaXNNdXRhbnQgPyBgKyR7Yi5tb3JwaH0gKEEqKWAgOiBgKyR7Yi5tb3JwaH1gO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChiLnNwcml0ZS54LCBiLnNwcml0ZS55IC0gMjAsIGxhYmVsU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IGIuaXNNdXRhbnRcbiAgICAgICAgICA/ICcjOWEyZjhjJ1xuICAgICAgICAgIDogYi5tb3JwaCA9PT0gJ0FBJ1xuICAgICAgICAgICAgPyAnIzM5NDg5OSdcbiAgICAgICAgICAgIDogYi5tb3JwaCA9PT0gJ0FhJ1xuICAgICAgICAgICAgICA/ICcjMWQ4YTdiJ1xuICAgICAgICAgICAgICA6ICcjZDQ3YjFjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjgpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHR4dC55IC0gMzQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA3NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5jYj8ub25CdXR0ZXJmbHlUYWdnZWQoYi5tb3JwaCwgYi5pc011dGFudCk7XG4gIH1cblxuICBwdWJsaWMgZGVwbG95QXV0b1RyYXAoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmlzU2FtcGxpbmdFbmFibGVkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuYWN0aXZlVHJhcCkge1xuICAgICAgdGhpcy5hY3RpdmVUcmFwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmFjdGl2ZVRyYXAucmluZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgY29uc3QgeCA9IHRoaXMucGxheUJvdW5kcy5jZW50ZXJYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNjAsIDYwKTtcbiAgICBjb25zdCB5ID0gdGhpcy5wbGF5Qm91bmRzLmNlbnRlclkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01MCwgNTApO1xuXG4gICAgY29uc3QgcmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHgsIHksIDI0LCAweDViZTNiOCwgMC4xNilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4NWJlM2I4LCAwLjkpXG4gICAgICAuc2V0RGVwdGgoNik7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgJ3RyYXBfc2Vuc29yJykuc2V0U2NhbGUoMC4yNCkuc2V0RGVwdGgoMTQpO1xuXG4gICAgdGhpcy5hY3RpdmVUcmFwID0ge1xuICAgICAgc3ByaXRlLFxuICAgICAgcmluZyxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdGltZUxlZnQ6IDQuMCxcbiAgICAgIHRhZ1RpbWVyOiAwLjQ1LFxuICAgICAgdGFnZ2VkQ291bnQ6IDAsXG4gICAgICBtYXhUYWdzOiA1LFxuICAgIH07XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckdlbFNjYW5uZXIoKTogeyB0YWdnZWQ6IG51bWJlcjsgZm91bmRNdXRhbnQ6IGJvb2xlYW4gfSB7XG4gICAgaWYgKCF0aGlzLmlzU2FtcGxpbmdFbmFibGVkKSByZXR1cm4geyB0YWdnZWQ6IDAsIGZvdW5kTXV0YW50OiBmYWxzZSB9O1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLnBsYXlCb3VuZHMuY2VudGVyWDtcbiAgICBjb25zdCBjeSA9IHRoaXMucGxheUJvdW5kcy5jZW50ZXJZO1xuICAgIGNvbnN0IHB1bHNlID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoY3gsIGN5LCAyNCwgMHgzOGQ5YTksIDAuMTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoNCwgMHgzOGQ5YTksIDAuOTUpXG4gICAgICAuc2V0RGVwdGgoMjYpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHB1bHNlLFxuICAgICAgcmFkaXVzOiBNYXRoLm1heCh0aGlzLnBsYXlCb3VuZHMud2lkdGgsIHRoaXMucGxheUJvdW5kcy5oZWlnaHQpICogMC42NSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDU4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHB1bHNlLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHVudGFnZ2VkID0gdGhpcy5idXR0ZXJmbGllcy5maWx0ZXIoKGIpID0+ICFiLnRhZ2dlZCk7XG4gICAgY29uc3QgYmF0Y2ggPSB1bnRhZ2dlZC5zbGljZSgwLCA2KTtcbiAgICBsZXQgZm91bmRNdXRhbnQgPSBmYWxzZTtcbiAgICBiYXRjaC5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICAgIGlmIChiLmlzTXV0YW50KSBmb3VuZE11dGFudCA9IHRydWU7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoaWR4ICogNjUsICgpID0+IHtcbiAgICAgICAgaWYgKCFiLnRhZ2dlZCkgdGhpcy50YWdCdXR0ZXJmbHkoYik7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGFueU11dGFudCA9IGZvdW5kTXV0YW50IHx8IHRoaXMuYnV0dGVyZmxpZXMuc29tZSgoYikgPT4gYi5pc011dGFudCk7XG4gICAgcmV0dXJuIHsgdGFnZ2VkOiBiYXRjaC5sZW5ndGgsIGZvdW5kTXV0YW50OiBhbnlNdXRhbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB0YWdBbGxSZW1haW5pbmdGb3JUZXN0KCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1dHRlcmZsaWVzKSB7XG4gICAgICBpZiAoIWIudGFnZ2VkKSB0aGlzLnRhZ0J1dHRlcmZseShiKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0U2FtcGxpbmdFbmFibGVkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzU2FtcGxpbmdFbmFibGVkID0gZW5hYmxlZDtcbiAgICBpZiAoIWVuYWJsZWQpIHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ05ldCA9IGZhbHNlO1xuICAgICAgdGhpcy5uZXRHZnguY2xlYXIoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheU1vcnBoRGFuY2UoKTogdm9pZCB7XG4gICAgdGhpcy5pc1NhbXBsaW5nRW5hYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuaXNEYW5jaW5nID0gdHJ1ZTtcbiAgICB0aGlzLmRhbmNlVGltZXIgPSAwO1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLnBsYXlCb3VuZHMuY2VudGVyWDtcbiAgICBjb25zdCBjeSA9IHRoaXMucGxheUJvdW5kcy5jZW50ZXJZO1xuXG4gICAgLy8gQ2VsZWJyYXRvcnkgZ29sZGVuIHNwYXJrbGUgYnVyc3RcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIwOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIDIwKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3RhciA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoY3gsIGN5LCBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMywgNiksIGkgJSAyID09PSAwID8gMHhmNmQ1NmEgOiAweDViZTNiOCwgMC45NSlcbiAgICAgICAgLnNldERlcHRoKDI5KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHN0YXIsXG4gICAgICAgIHg6IGN4ICsgTWF0aC5jb3MoYSkgKiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oODAsIDE4MCksXG4gICAgICAgIHk6IGN5ICsgTWF0aC5zaW4oYSkgKiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oODAsIDE2MCksXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogOTAwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHN0YXIuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFBsYXllckN1cnNvcigpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7IHg6IE1hdGgucm91bmQodGhpcy5uZXRYKSwgeTogTWF0aC5yb3VuZCh0aGlzLm5ldFkpIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zaW1TdGVwKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzaW1TdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMucGxheUJvdW5kcy5jZW50ZXJYO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5wbGF5Qm91bmRzLmNlbnRlclk7XG5cbiAgICAvLyBVcGRhdGUgYnV0dGVyZmxpZXNcbiAgICBpZiAodGhpcy5pc0RhbmNpbmcpIHtcbiAgICAgIHRoaXMuZGFuY2VUaW1lciArPSBkdDtcbiAgICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1dHRlcmZsaWVzKSB7XG4gICAgICAgIGIuZGFuY2VBbmdsZSArPSBkdCAqIDIuMTtcbiAgICAgICAgY29uc3QgciA9IGIuZGFuY2VSYWRpdXMgKyBNYXRoLnNpbih0aGlzLmRhbmNlVGltZXIgKiA0ICsgYi5waGFzZU9mZnNldCkgKiAxNDtcbiAgICAgICAgY29uc3QgdHggPSBjeCArIE1hdGguY29zKGIuZGFuY2VBbmdsZSkgKiByO1xuICAgICAgICBjb25zdCB0eSA9IGN5ICsgTWF0aC5zaW4oYi5kYW5jZUFuZ2xlKSAqIHIgKiAwLjc4O1xuICAgICAgICBjb25zdCBkeCA9IHR4IC0gYi5zcHJpdGUueDtcbiAgICAgICAgY29uc3QgZHkgPSB0eSAtIGIuc3ByaXRlLnk7XG4gICAgICAgIGIuc3ByaXRlLnggKz0gZHggKiBNYXRoLm1pbigxLCBkdCAqIDQuNSk7XG4gICAgICAgIGIuc3ByaXRlLnkgKz0gZHkgKiBNYXRoLm1pbigxLCBkdCAqIDQuNSk7XG4gICAgICAgIGIuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5hdGFuMihkeSwgZHgpICsgTWF0aC5QSSAvIDI7XG4gICAgICAgIGIuc2hhZG93LnNldFBvc2l0aW9uKGIuc3ByaXRlLnggKyA2LCBiLnNwcml0ZS55ICsgMTApO1xuICAgICAgICBiLnJpbmcuc2V0UG9zaXRpb24oYi5zcHJpdGUueCwgYi5zcHJpdGUueSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1dHRlcmZsaWVzKSB7XG4gICAgICAgIGIud2FuZGVyQW5nbGUgKz0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yLjIsIDIuMikgKiBkdDtcblxuICAgICAgICAvLyBHZW50bGUgbHVyZSB0b3dhcmQgYWN0aXZlIHRyYXAgaWYgdW50YWdnZWRcbiAgICAgICAgaWYgKHRoaXMuYWN0aXZlVHJhcCAmJiAhYi50YWdnZWQpIHtcbiAgICAgICAgICBjb25zdCBkVHJhcCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgICAgICBiLnNwcml0ZS54LFxuICAgICAgICAgICAgYi5zcHJpdGUueSxcbiAgICAgICAgICAgIHRoaXMuYWN0aXZlVHJhcC54LFxuICAgICAgICAgICAgdGhpcy5hY3RpdmVUcmFwLnksXG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAoZFRyYXAgPCAyMjApIHtcbiAgICAgICAgICAgIGNvbnN0IHRvVHJhcCA9IE1hdGguYXRhbjIoXG4gICAgICAgICAgICAgIHRoaXMuYWN0aXZlVHJhcC55IC0gYi5zcHJpdGUueSxcbiAgICAgICAgICAgICAgdGhpcy5hY3RpdmVUcmFwLnggLSBiLnNwcml0ZS54LFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIGIud2FuZGVyQW5nbGUgPSBQaGFzZXIuTWF0aC5BbmdsZS5Sb3RhdGVUbyhiLndhbmRlckFuZ2xlLCB0b1RyYXAsIGR0ICogMy41KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBNaWdyYXRpb24gYnJlZXplIHB1c2hcbiAgICAgICAgbGV0IHdpbmRWeCA9IDA7XG4gICAgICAgIGlmICh0aGlzLnNjZW5hcmlvPy5tZWFkb3dFZmZlY3QgPT09ICdtaWdyYXRpb25fd2luZCcgJiYgYi5tb3JwaCA9PT0gJ2FhJykge1xuICAgICAgICAgIHdpbmRWeCA9IC0yNDtcbiAgICAgICAgfVxuXG4gICAgICAgIGIudnggPSBNYXRoLmNvcyhiLndhbmRlckFuZ2xlKSAqIGIuc3BlZWQgKyB3aW5kVng7XG4gICAgICAgIGIudnkgPSBNYXRoLnNpbihiLndhbmRlckFuZ2xlKSAqIGIuc3BlZWQ7XG5cbiAgICAgICAgYi5zcHJpdGUueCArPSBiLnZ4ICogZHQ7XG4gICAgICAgIGIuc3ByaXRlLnkgKz0gYi52eSAqIGR0O1xuXG4gICAgICAgIC8vIFNvZnQgY29udGFpbm1lbnQgaW5zaWRlIGhvbWUgcmFkaXVzIGZvciB3aWxkZmlyZSBib3R0bGVuZWNrIG9yIG1hdGluZyBjbHVzdGVyc1xuICAgICAgICBpZiAoXG4gICAgICAgICAgdGhpcy5zY2VuYXJpbz8ubWVhZG93RWZmZWN0ID09PSAnd2lsZGZpcmVfYm90dGxlbmVjaycgfHxcbiAgICAgICAgICB0aGlzLnNjZW5hcmlvPy5tZWFkb3dFZmZlY3QgPT09ICdtYXRpbmdfY2x1c3RlcnMnXG4gICAgICAgICkge1xuICAgICAgICAgIGNvbnN0IGRpc3RIb21lID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgICAgICAgIGIuc3ByaXRlLngsXG4gICAgICAgICAgICBiLnNwcml0ZS55LFxuICAgICAgICAgICAgYi5ob21lWCxcbiAgICAgICAgICAgIGIuaG9tZVksXG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAoZGlzdEhvbWUgPiBiLmhvbWVSYWRpdXMpIHtcbiAgICAgICAgICAgIGIud2FuZGVyQW5nbGUgPSBNYXRoLmF0YW4yKGIuaG9tZVkgLSBiLnNwcml0ZS55LCBiLmhvbWVYIC0gYi5zcHJpdGUueCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gS2VlcCBpbnNpZGUgcGxheWFibGUgbWVhZG93IGJvdW5kc1xuICAgICAgICBjb25zdCBwYWQgPSAxNjtcbiAgICAgICAgaWYgKGIuc3ByaXRlLnggPCB0aGlzLnBsYXlCb3VuZHMubGVmdCArIHBhZCkge1xuICAgICAgICAgIGlmICh0aGlzLnNjZW5hcmlvPy5tZWFkb3dFZmZlY3QgPT09ICdtaWdyYXRpb25fd2luZCcgJiYgYi5tb3JwaCA9PT0gJ2FhJykge1xuICAgICAgICAgICAgYi5zcHJpdGUueCA9IHRoaXMucGxheUJvdW5kcy5yaWdodCAtIHBhZDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgYi5zcHJpdGUueCA9IHRoaXMucGxheUJvdW5kcy5sZWZ0ICsgcGFkO1xuICAgICAgICAgICAgYi53YW5kZXJBbmdsZSA9IE1hdGguUEkgLSBiLndhbmRlckFuZ2xlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChiLnNwcml0ZS54ID4gdGhpcy5wbGF5Qm91bmRzLnJpZ2h0IC0gcGFkKSB7XG4gICAgICAgICAgYi5zcHJpdGUueCA9IHRoaXMucGxheUJvdW5kcy5yaWdodCAtIHBhZDtcbiAgICAgICAgICBiLndhbmRlckFuZ2xlID0gTWF0aC5QSSAtIGIud2FuZGVyQW5nbGU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGIuc3ByaXRlLnkgPCB0aGlzLnBsYXlCb3VuZHMudG9wICsgcGFkKSB7XG4gICAgICAgICAgYi5zcHJpdGUueSA9IHRoaXMucGxheUJvdW5kcy50b3AgKyBwYWQ7XG4gICAgICAgICAgYi53YW5kZXJBbmdsZSA9IC1iLndhbmRlckFuZ2xlO1xuICAgICAgICB9IGVsc2UgaWYgKGIuc3ByaXRlLnkgPiB0aGlzLnBsYXlCb3VuZHMuYm90dG9tIC0gcGFkKSB7XG4gICAgICAgICAgYi5zcHJpdGUueSA9IHRoaXMucGxheUJvdW5kcy5ib3R0b20gLSBwYWQ7XG4gICAgICAgICAgYi53YW5kZXJBbmdsZSA9IC1iLndhbmRlckFuZ2xlO1xuICAgICAgICB9XG5cbiAgICAgICAgYi5zcHJpdGUucm90YXRpb24gPSBNYXRoLmF0YW4yKGIudnksIGIudngpICsgTWF0aC5QSSAvIDI7XG5cbiAgICAgICAgLy8gU3VidGxlIHdpbmctYmVhdCBwdWxzZSBmb3IgbXV0YW50IHN0YXRpYyBzcHJpdGVcbiAgICAgICAgaWYgKGIuaXNNdXRhbnQpIHtcbiAgICAgICAgICBjb25zdCBiZWF0ID0gMSArIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxNCArIGIucGhhc2VPZmZzZXQpICogMC4xO1xuICAgICAgICAgIGIuc3ByaXRlLnNldFNjYWxlKGIuYmFzZVNjYWxlICogYmVhdCwgYi5iYXNlU2NhbGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgYi5zaGFkb3cuc2V0UG9zaXRpb24oYi5zcHJpdGUueCArIDYsIGIuc3ByaXRlLnkgKyAxMCk7XG4gICAgICAgIGIucmluZy5zZXRQb3NpdGlvbihiLnNwcml0ZS54LCBiLnNwcml0ZS55KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcHJlZGF0b3JzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJlZGF0b3JzKSB7XG4gICAgICBwLmFuZ2xlICs9IHAuc3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IG54ID0gY3ggKyBNYXRoLmNvcyhwLmFuZ2xlKSAqIHAub3JiaXRSeDtcbiAgICAgIGNvbnN0IG55ID0gY3kgKyBNYXRoLnNpbihwLmFuZ2xlICogMS40KSAqIHAub3JiaXRSeTtcbiAgICAgIGNvbnN0IGR4ID0gbnggLSBwLnNwcml0ZS54O1xuICAgICAgY29uc3QgZHkgPSBueSAtIHAuc3ByaXRlLnk7XG4gICAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbihueCwgbnkpO1xuICAgICAgcC5zcHJpdGUucm90YXRpb24gPSBNYXRoLmF0YW4yKGR5LCBkeCkgKyBNYXRoLlBJIC8gMjtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW1iaWVudCBtb3RlcyAod2luZCwgZW1iZXJzLCBtdXRhbnQgcG9sbGVuKVxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLmdmeC54ICs9IG0udnggKiBkdDtcbiAgICAgIG0uZ2Z4LnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0uZ2Z4LnggPCB0aGlzLnBsYXlCb3VuZHMubGVmdCkgbS5nZngueCA9IHRoaXMucGxheUJvdW5kcy5yaWdodDtcbiAgICAgIGlmIChtLmdmeC54ID4gdGhpcy5wbGF5Qm91bmRzLnJpZ2h0KSBtLmdmeC54ID0gdGhpcy5wbGF5Qm91bmRzLmxlZnQ7XG4gICAgICBpZiAobS5nZngueSA8IHRoaXMucGxheUJvdW5kcy50b3ApIG0uZ2Z4LnkgPSB0aGlzLnBsYXlCb3VuZHMuYm90dG9tO1xuICAgICAgaWYgKG0uZ2Z4LnkgPiB0aGlzLnBsYXlCb3VuZHMuYm90dG9tKSBtLmdmeC55ID0gdGhpcy5wbGF5Qm91bmRzLnRvcDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYWN0aXZlIGF1dG8tdHJhcCBzZW5zb3JcbiAgICBpZiAodGhpcy5hY3RpdmVUcmFwKSB7XG4gICAgICB0aGlzLmFjdGl2ZVRyYXAudGltZUxlZnQgLT0gZHQ7XG4gICAgICB0aGlzLmFjdGl2ZVRyYXAudGFnVGltZXIgLT0gZHQ7XG4gICAgICBjb25zdCBwdWxzZVIgPSAyNiArICgodGhpcy50aW1lLm5vdyAqIDAuMDcpICUgNTgpO1xuICAgICAgdGhpcy5hY3RpdmVUcmFwLnJpbmcuc2V0UmFkaXVzKHB1bHNlUik7XG4gICAgICB0aGlzLmFjdGl2ZVRyYXAucmluZy5zZXRBbHBoYShNYXRoLm1heCgwLjA4LCAxIC0gcHVsc2VSIC8gOTApKTtcblxuICAgICAgaWYgKFxuICAgICAgICB0aGlzLmFjdGl2ZVRyYXAudGFnVGltZXIgPD0gMCAmJlxuICAgICAgICB0aGlzLmFjdGl2ZVRyYXAudGFnZ2VkQ291bnQgPCB0aGlzLmFjdGl2ZVRyYXAubWF4VGFnc1xuICAgICAgKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlVHJhcC50YWdUaW1lciA9IDAuNTU7XG4gICAgICAgIC8vIFRhZyBuZWFyZXN0IHVudGFnZ2VkIGJ1dHRlcmZseVxuICAgICAgICBsZXQgYmVzdDogQnV0dGVyZmx5RW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idXR0ZXJmbGllcykge1xuICAgICAgICAgIGlmIChiLnRhZ2dlZCkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgICAgICB0aGlzLmFjdGl2ZVRyYXAueCxcbiAgICAgICAgICAgIHRoaXMuYWN0aXZlVHJhcC55LFxuICAgICAgICAgICAgYi5zcHJpdGUueCxcbiAgICAgICAgICAgIGIuc3ByaXRlLnksXG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgICBiZXN0ID0gYjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGJlc3QpIHtcbiAgICAgICAgICB0aGlzLnRhZ0J1dHRlcmZseShiZXN0KTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZVRyYXAudGFnZ2VkQ291bnQgKz0gMTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuYWN0aXZlVHJhcC50aW1lTGVmdCA8PSAwIHx8XG4gICAgICAgIHRoaXMuYWN0aXZlVHJhcC50YWdnZWRDb3VudCA+PSB0aGlzLmFjdGl2ZVRyYXAubWF4VGFnc1xuICAgICAgKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlVHJhcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmFjdGl2ZVRyYXAucmluZy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuYWN0aXZlVHJhcCA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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SztBQUFBLFVBQ2IsT0FBTyxLQUFLO0FBQUEsVUFDWixPQUFPLEtBQUs7QUFBQSxVQUNaLE9BQU87QUFBQSxVQUNQLFlBQVksS0FBSyxXQUFXO0FBQUEsVUFDNUIsY0FBYyxLQUFLLE1BQU07QUFBQSxVQUN6QixjQUFjO0FBQUEsVUFDZCxHQUFHLE9BQU8sS0FBSyxNQUFNLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxVQUNqQyxHQUFHLE9BQU8sS0FBSyxNQUFNLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxVQUNqQyxRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ3ZCO0FBQUEsUUFDQSxLQUFLLENBQUMsWUFBb0I7QUFDeEIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxPQUFPLFFBQVEsRUFBRTtBQUN0QixpQkFBSyxjQUFjLEVBQUU7QUFBQSxVQUN2QjtBQUNBLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFBQSxRQUNBLE9BQU8sTUFBTTtBQUNYLGVBQUssV0FBVztBQUNoQixlQUFLLE9BQU8sTUFBTSxNQUFNO0FBQUEsUUFDMUI7QUFBQSxRQUNBLFFBQVEsTUFBTTtBQUNaLGVBQUssV0FBVztBQUNoQixlQUFLLE9BQU8sTUFBTSxPQUFPO0FBQUEsUUFDM0I7QUFBQSxRQUNBLFlBQVksTUFBTSxLQUFLLFlBQVk7QUFBQSxRQUNuQyxnQkFBZ0IsTUFBTSxLQUFLLE9BQU8sdUJBQXVCO0FBQUEsTUFDM0Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsVUFBSSxDQUFDLE9BQU8sS0FBTTtBQUNsQixhQUFPLEtBQUssUUFBUTtBQUFBLFFBQ2xCLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU87QUFBQSxRQUNQLFlBQVksS0FBSyxXQUFXO0FBQUEsUUFDNUIsY0FBYyxLQUFLLE1BQU07QUFBQSxRQUN6QixjQUFjO0FBQUEsUUFDZCxHQUFHLE9BQU8sS0FBSyxNQUFNLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxRQUNqQyxHQUFHLE9BQU8sS0FBSyxNQUFNLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxRQUNqQyxRQUFRLEtBQUssUUFBUSxLQUFLLE1BQU0sZ0JBQWdCLElBQUksRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDbkU7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxPQUFLLElBQUksS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
