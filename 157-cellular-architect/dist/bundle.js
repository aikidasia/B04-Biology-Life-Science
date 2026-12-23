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

  // ../tmp/pf-build-phaser-shim-r8G2oC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-r8G2oC/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    heartbeatAcc = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "cellular_architect_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/bgm_microscope.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    getCtx() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playSnap() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    playRemove() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.1);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    playLocked() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.setValueAtTime(115, now + 0.06);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    playHarvest() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const freqs = [660, 990];
      freqs.forEach((f, i) => {
        const osc = s.ctx.createOscillator();
        const gain = s.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        osc.frequency.exponentialRampToValueAtTime(f * 1.18, now + i * 0.04 + 0.11);
        gain.gain.setValueAtTime(0.13, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.04 + 0.15);
        osc.connect(gain);
        gain.connect(s.out);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.16);
      });
    }
    playWater() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.15);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now);
      osc.stop(now + 0.16);
    }
    playPulse() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.28);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.3);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now);
      osc.stop(now + 0.32);
    }
    playEnemyPop() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.11);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    playDamage() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const osc = s.ctx.createOscillator();
      const gain = s.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.2);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      osc.connect(gain);
      gain.connect(s.out);
      osc.start(now);
      osc.stop(now + 0.23);
    }
    playVictory() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => {
        const osc = s.ctx.createOscillator();
        const gain = s.ctx.createGain();
        osc.type = "triangle";
        const t = now + idx * 0.08;
        osc.frequency.setValueAtTime(n, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.36);
        osc.connect(gain);
        gain.connect(s.out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    playGameOver() {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const notes = [330, 293.66, 220];
      notes.forEach((n, idx) => {
        const osc = s.ctx.createOscillator();
        const gain = s.ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.16;
        osc.frequency.setValueAtTime(n, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.35);
        osc.connect(gain);
        gain.connect(s.out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    /**
     * Heartbeat sound quickens as the environment becomes hostile or energy/water drops.
     * stress in [0, 1]
     */
    updateHeartbeat(dt, stress) {
      if (stress <= 0.12) {
        this.heartbeatAcc = 0;
        return;
      }
      const clamped = Math.min(1, Math.max(0, stress));
      const bpm = 64 + clamped * 92;
      const interval = 60 / bpm;
      this.heartbeatAcc += dt;
      if (this.heartbeatAcc >= interval) {
        this.heartbeatAcc -= interval;
        this.playHeartbeatThump(0.1 + clamped * 0.18);
      }
    }
    playHeartbeatThump(vol) {
      const s = this.getCtx();
      if (!s) return;
      const now = s.ctx.currentTime;
      const beats = [
        { delay: 0, freq: 68, gain: vol },
        { delay: 0.13, freq: 56, gain: vol * 0.72 }
      ];
      for (const b of beats) {
        const osc = s.ctx.createOscillator();
        const gain = s.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(b.freq, now + b.delay);
        osc.frequency.exponentialRampToValueAtTime(34, now + b.delay + 0.1);
        gain.gain.setValueAtTime(b.gain, now + b.delay);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + b.delay + 0.12);
        osc.connect(gain);
        gain.connect(s.out);
        osc.start(now + b.delay);
        osc.stop(now + b.delay + 0.13);
      }
    }
  };

  // src/game/MicroscopeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/biology.ts
  var HABITAT_ORDER = ["meadow", "bloodstream", "vent"];
  var HABITATS = {
    meadow: {
      id: "meadow",
      name: "Sunlit Dry Meadow",
      cellType: "plant",
      cellLabel: "Plant Cell",
      bgKey: "bg_meadow",
      primaryColor: 3470760,
      accentHex: "#34f5a8",
      abilityName: "Turgor Pulse",
      abilityDesc: "Release osmotic pressure wave to repel pathogens & draw nearby sunlight.",
      mobileHint: "Tap sunlight & dew drops \xB7 Tap Turgor Pulse to repel pathogens",
      desktopHint: "Click/hover sunlight & dew \xB7 SPACE for Turgor Pulse",
      shiftName: "DROUGHT & OSMOTIC SPIKE",
      shiftDesc: "Evaporation surges! Central Vacuole & Cellulose Wall protect turgor.",
      resourceName: "Sunlight Mote",
      defaultOrganelles: ["cell_wall", "central_vacuole", "chloroplast"]
    },
    bloodstream: {
      id: "bloodstream",
      name: "Mobile Bloodstream",
      cellType: "animal",
      cellLabel: "Animal Cell",
      bgKey: "bg_bloodstream",
      primaryColor: 12614655,
      accentHex: "#c07bff",
      abilityName: "Lysosome Burst",
      abilityDesc: "Unleash digestive enzymes to neutralize nearby rogue pathogens.",
      mobileHint: "Drag anywhere to swim & engulf prey \xB7 Tap Lysosome Burst",
      desktopHint: "WASD / Arrows or Drag to swim & engulf \xB7 SPACE for Lysosome Burst",
      shiftName: "IMMUNE PATHOGEN SURGE",
      shiftDesc: "Hostile phages & bacteria flood the plasma! Digest or evade!",
      resourceName: "Nutrient Prey",
      defaultOrganelles: ["flexible_membrane", "nucleus", "lysosome"]
    },
    vent: {
      id: "vent",
      name: "Hot Volcanic Vent",
      cellType: "prokaryote",
      cellLabel: "Prokaryote",
      bgKey: "bg_vent",
      primaryColor: 16760399,
      accentHex: "#ffbe4f",
      abilityName: "Flagellum Dash",
      abilityDesc: "Whip flagellum for a high-speed thermal-shielded dodge burst.",
      mobileHint: "Drag to dart & harvest minerals \xB7 Tap Flagellum Dash to dodge flares",
      desktopHint: "WASD / Arrows or Drag to dart \xB7 SPACE for Flagellum Dash",
      shiftName: "THERMAL VENT FLARE",
      shiftDesc: "Superheated plumes erupt! Dash clear or brace with Peptidoglycan.",
      resourceName: "Thermal Mineral",
      defaultOrganelles: ["peptidoglycan", "nucleoid", "flagellum"]
    }
  };
  var ORGANELLES = [
    {
      id: "cell_wall",
      name: "Cellulose Wall",
      shortTag: "+DEF +TURG",
      spriteKey: null,
      swatchIcon: "\u2B21",
      color: "#34f5a8",
      allowedCellTypes: ["plant"],
      isEnvelope: true,
      maxCount: 2,
      description: "Rigid cellulose barrier that prevents osmotic bursting and shields against pathogen attacks.",
      lockReasons: {
        animal: "Animal cells lack rigid cell walls so they can move and engulf prey.",
        prokaryote: "Prokaryotes use peptidoglycan walls, not plant cellulose walls."
      },
      stats: { energy: 0, turgor: 20, defense: 22, mobility: 0 }
    },
    {
      id: "central_vacuole",
      name: "Central Vacuole",
      shortTag: "+WATER",
      spriteKey: "org_vacuole",
      swatchIcon: "\u25C9",
      color: "#38e8ff",
      allowedCellTypes: ["plant"],
      maxCount: 2,
      description: "Large water reservoir that maintains turgor pressure during dry meadow droughts.",
      lockReasons: {
        animal: "Large central vacuoles are specialized plant cell structures.",
        prokaryote: "Prokaryotes lack large membrane-bound central vacuoles."
      },
      stats: { energy: 5, turgor: 35, defense: 8, mobility: 0 }
    },
    {
      id: "chloroplast",
      name: "Chloroplast",
      shortTag: "+SOLAR",
      spriteKey: "org_chloroplast",
      swatchIcon: "\u25C8",
      color: "#2df578",
      allowedCellTypes: ["plant"],
      maxCount: 4,
      description: "Emerald photosynthetic organelle that harvests sunlight motes into cellular energy.",
      lockReasons: {
        animal: "Plant cells only \u2014 animal cells cannot photosynthesize.",
        prokaryote: "Prokaryotes lack membrane-bound chloroplasts."
      },
      stats: { energy: 28, turgor: 0, defense: 0, mobility: 0 }
    },
    {
      id: "nucleus",
      name: "Violet Nucleus",
      shortTag: "+CONTROL",
      spriteKey: "org_nucleus",
      swatchIcon: "\u25CE",
      color: "#c07bff",
      allowedCellTypes: ["plant", "animal"],
      maxCount: 1,
      description: "Eukaryotic genetic command center. Boosts organelle efficiency and passive hull repair.",
      lockReasons: {
        prokaryote: "Prokaryotes lack membrane-bound nuclei; DNA floats in a nucleoid."
      },
      stats: { energy: 15, turgor: 10, defense: 10, mobility: 8 }
    },
    {
      id: "mitochondrion",
      name: "Mitochondrion",
      shortTag: "+ATP",
      spriteKey: "org_mitochondrion",
      swatchIcon: "\u2756",
      color: "#ff9d3b",
      allowedCellTypes: ["plant", "animal"],
      maxCount: 3,
      description: "Eukaryotic ATP powerhouse that converts nutrients into sustained energy reserves.",
      lockReasons: {
        prokaryote: "Prokaryotes lack membrane-bound mitochondria."
      },
      stats: { energy: 26, turgor: 0, defense: 0, mobility: 12 }
    },
    {
      id: "flexible_membrane",
      name: "Flex Membrane",
      shortTag: "+ENGULF",
      spriteKey: null,
      swatchIcon: "\u25EF",
      color: "#b48eff",
      allowedCellTypes: ["animal"],
      isEnvelope: true,
      maxCount: 2,
      description: "Pliable phospholipid plasma membrane enabling swift steering and engulfing prey.",
      lockReasons: {
        plant: "Plant cells are enclosed by a rigid cellulose wall instead of a bare flexible membrane.",
        prokaryote: "Volcanic prokaryotes require a tough peptidoglycan capsule."
      },
      stats: { energy: 5, turgor: 10, defense: 8, mobility: 28 }
    },
    {
      id: "lysosome",
      name: "Lysosome",
      shortTag: "+DIGEST",
      spriteKey: "org_lysosome",
      swatchIcon: "\u2726",
      color: "#ff5eb8",
      allowedCellTypes: ["animal"],
      maxCount: 3,
      description: "Enzyme-packed vesicle that digests engulfed prey and obliterates attacking pathogens.",
      lockReasons: {
        plant: "Animal cells specialize in lysosomes for phagocytic digestion.",
        prokaryote: "Prokaryotes lack membrane-bound lysosomes."
      },
      stats: { energy: 10, turgor: 0, defense: 18, mobility: 4 }
    },
    {
      id: "contractile_vesicle",
      name: "Water Vesicle",
      shortTag: "+OSMO",
      spriteKey: "org_vacuole",
      swatchIcon: "\u25CC",
      color: "#52d1ff",
      allowedCellTypes: ["animal"],
      maxCount: 2,
      description: "Compact animal osmoregulatory vesicle that stabilizes water balance in the bloodstream.",
      lockReasons: {
        plant: "Plant cells rely on their Central Vacuole for turgor regulation.",
        prokaryote: "Prokaryotes lack membrane-bound contractile vesicles."
      },
      stats: { energy: 0, turgor: 25, defense: 6, mobility: 6 }
    },
    {
      id: "peptidoglycan",
      name: "Peptido Capsule",
      shortTag: "+HEAT DEF",
      spriteKey: null,
      swatchIcon: "\u2B2D",
      color: "#ffbe4f",
      allowedCellTypes: ["prokaryote"],
      isEnvelope: true,
      maxCount: 2,
      description: "Heat-resistant prokaryotic peptidoglycan envelope shielding against volcanic vent flares.",
      lockReasons: {
        plant: "Plant cells build cellulose walls rather than bacterial peptidoglycan.",
        animal: "Animal cells have no cell wall or bacterial capsule."
      },
      stats: { energy: 0, turgor: 20, defense: 24, mobility: 4 }
    },
    {
      id: "nucleoid",
      name: "Circular Nucleoid",
      shortTag: "+ADAPT",
      spriteKey: "org_nucleoid",
      swatchIcon: "\u221E",
      color: "#38e8ff",
      allowedCellTypes: ["prokaryote"],
      maxCount: 1,
      description: "Free-floating circular bacterial DNA ring enabling rapid protein synthesis & cloning.",
      lockReasons: {
        plant: "Eukaryotic plant cells house DNA inside a membrane-bound Violet Nucleus.",
        animal: "Eukaryotic animal cells house DNA inside a membrane-bound Violet Nucleus."
      },
      stats: { energy: 16, turgor: 12, defense: 10, mobility: 10 }
    },
    {
      id: "ribosome",
      name: "Ribosome Chain",
      shortTag: "+REPAIR",
      spriteKey: "org_ribosome",
      swatchIcon: "\u22EF",
      color: "#7cffcb",
      allowedCellTypes: ["plant", "animal", "prokaryote"],
      maxCount: 3,
      description: "Universal protein factory present in ALL cell types! Accelerates repair & nutrient yield.",
      lockReasons: {},
      stats: { energy: 14, turgor: 8, defense: 8, mobility: 6 }
    },
    {
      id: "flagellum",
      name: "Flagellum Whip",
      shortTag: "+DASH",
      spriteKey: null,
      swatchIcon: "\u3030",
      color: "#4ef7ff",
      allowedCellTypes: ["prokaryote"],
      isEnvelope: true,
      maxCount: 2,
      description: "Rotary prokaryotic tail whip granting blistering speed and dash-dodging.",
      lockReasons: {
        plant: "Anchored plant cells do not grow propulsion flagella.",
        animal: "This mobile macrophage steers via its Flexible Membrane instead."
      },
      stats: { energy: 0, turgor: 0, defense: 4, mobility: 34 }
    },
    {
      id: "chemo_vent",
      name: "Chemo-Vent Synth",
      shortTag: "+CHEMO",
      spriteKey: "org_chemo_vent",
      swatchIcon: "\u2734",
      color: "#ff9d3b",
      allowedCellTypes: ["prokaryote"],
      maxCount: 3,
      description: "Extremophile enzyme complex converting volcanic sulfur minerals directly into energy.",
      lockReasons: {
        plant: "Exclusive to extremophile prokaryotes; plant cells use Chloroplasts.",
        animal: "Exclusive to extremophile prokaryotes."
      },
      stats: { energy: 30, turgor: 10, defense: 6, mobility: 0 }
    }
  ];
  var ORGANELLE_MAP = ORGANELLES.reduce(
    (acc, o) => {
      acc[o.id] = o;
      return acc;
    },
    {}
  );
  var MUTATIONS = [
    {
      id: "hyper_photosynth",
      name: "Hyper-Metabolism",
      tag: "+35% ENERGY GAIN",
      desc: "Chloroplasts, Mitochondria, and Chemo-Vents yield 35% more energy from every resource.",
      apply: (m) => {
        m.energyGainMult *= 1.35;
        m.solarMult *= 1.3;
      }
    },
    {
      id: "osmotic_buffer",
      name: "Osmotic Aquaporins",
      tag: "-30% WATER DRAIN",
      desc: "Selective water channels cut drought & salinity evaporation by 30%.",
      apply: (m) => {
        m.waterDrainMult *= 0.7;
      }
    },
    {
      id: "reinforced_envelope",
      name: "Cross-Linked Armor",
      tag: "+35% DEFENSE",
      desc: "Fortifies cell walls, membranes, and capsules against pathogen bites & thermal flares.",
      apply: (m) => {
        m.defenseMult *= 1.35;
      }
    },
    {
      id: "enzyme_overdrive",
      name: "Catalytic Surge",
      tag: "+45% PULSE POWER",
      desc: "Amplifies Turgor Pulse, Lysosome Burst, and Flagellum Dash radius & knockback.",
      apply: (m) => {
        m.abilityPowerMult *= 1.45;
      }
    },
    {
      id: "cytoskeleton_boost",
      name: "Dynamic Cytoskeleton",
      tag: "+1 ORGANELLE SLOT",
      desc: "Expands internal cellular scaffolding to fit +1 additional organelle in Build Phase.",
      apply: (m) => {
        m.extraSlots += 1;
      }
    },
    {
      id: "kinetic_cilia",
      name: "Hydrodynamic Glide",
      tag: "+30% MOBILITY",
      desc: "Boosts swimming thrust, engulf speed, and flagellum propulsion velocity.",
      apply: (m) => {
        m.mobilityMult *= 1.3;
      }
    }
  ];
  var SPECIMEN_SKINS = [
    {
      id: "emerald_fluor",
      name: "Emerald Fluorescence",
      desc: "Classic luminous green-cyan lab stain.",
      membraneTint: 3470760,
      glowTint: 3729663,
      cytoplasmTint: 735798,
      accentHex: "#34f5a8"
    },
    {
      id: "ultraviolet_stain",
      name: "Ultraviolet Stain",
      desc: "Vivid royal violet & magenta DAPI fluorescence.",
      membraneTint: 12614655,
      glowTint: 16739302,
      cytoplasmTint: 2495042,
      accentHex: "#c07bff"
    },
    {
      id: "amber_darkfield",
      name: "Amber Darkfield",
      desc: "Golden-ochre hydrothermal contrast stain.",
      membraneTint: 16760399,
      glowTint: 16743224,
      cytoplasmTint: 3810318,
      accentHex: "#ffbe4f"
    },
    {
      id: "abyssal_cyan",
      name: "Bioluminescent Abyss",
      desc: "Electric glacier-blue deep-sea fluorescence.",
      membraneTint: 3729663,
      glowTint: 5439435,
      cytoplasmTint: 666434,
      accentHex: "#38e8ff"
    }
  ];
  function createDefaultModifiers(skinId = "emerald_fluor") {
    return {
      solarMult: 1,
      defenseMult: 1,
      waterDrainMult: 1,
      mobilityMult: 1,
      abilityPowerMult: 1,
      energyGainMult: 1,
      cloneMultiplier: 1,
      extraSlots: 0,
      skinId,
      mutations: []
    };
  }
  function computeCellStats(habitatId, placed, mods) {
    const hab = HABITATS[habitatId];
    let maxEnergy = 100;
    let maxWater = 100;
    let maxHp = 100;
    let defense = hab.cellType === "plant" ? 14 : hab.cellType === "prokaryote" ? 12 : 8;
    let mobility = hab.cellType === "plant" ? 0 : hab.cellType === "animal" ? 150 : 185;
    let solarRate = 0;
    let chemoRate = 0;
    let waterRegen = 0.5;
    let atpEfficiency = 1;
    let lysosomePower = 1;
    let repairRate = 0.4;
    for (const item of placed) {
      const def = ORGANELLE_MAP[item.id];
      if (!def) continue;
      maxEnergy += def.stats.energy * 0.6;
      maxWater += def.stats.turgor * 0.7;
      defense += def.stats.defense;
      maxHp += def.stats.defense * 1.1;
      if (hab.cellType !== "plant") {
        mobility += def.stats.mobility * 2.4;
      }
      if (item.id === "chloroplast") solarRate += 3.6;
      if (item.id === "chemo_vent") chemoRate += 3.4;
      if (item.id === "central_vacuole") waterRegen += 2.6;
      if (item.id === "contractile_vesicle") waterRegen += 2;
      if (item.id === "mitochondrion") atpEfficiency += 0.25;
      if (item.id === "lysosome") lysosomePower += 0.45;
      if (item.id === "nucleus" || item.id === "nucleoid") {
        repairRate += 1.4;
        atpEfficiency += 0.15;
      }
      if (item.id === "ribosome") {
        repairRate += 1.2;
        atpEfficiency += 0.12;
      }
    }
    return {
      maxEnergy: Math.round(maxEnergy),
      maxWater: Math.round(maxWater),
      maxHp: Math.round(maxHp),
      defense: Math.round(defense * mods.defenseMult),
      mobility: hab.cellType === "plant" ? 0 : Math.round(mobility * mods.mobilityMult),
      solarRate: solarRate * mods.solarMult,
      chemoRate: chemoRate * mods.energyGainMult,
      waterRegen,
      atpEfficiency: atpEfficiency * mods.energyGainMult,
      lysosomePower: lysosomePower * mods.abilityPowerMult,
      repairRate
    };
  }
  function getSkinById(id) {
    return SPECIMEN_SKINS.find((s) => s.id === id) ?? SPECIMEN_SKINS[0];
  }

  // src/game/MicroscopeScene.ts
  var SLOT_OFFSETS = [
    { x: 0, y: 0 },
    { x: -46, y: -26 },
    { x: 46, y: -24 },
    { x: -44, y: 30 },
    { x: 44, y: 28 },
    { x: 0, y: -50 },
    { x: 0, y: 50 },
    { x: -64, y: 2 },
    { x: 64, y: 2 }
  ];
  var MicroscopeScene = class extends import_phaser.default.Scene {
    phase = "title";
    habitatId = "meadow";
    round = 1;
    score = 0;
    bestScore = 0;
    modifiers = createDefaultModifiers();
    placed = [];
    // Survival vitals
    energy = 100;
    water = 100;
    hp = 100;
    stats = computeCellStats("meadow", [], this.modifiers);
    timer = 45;
    abilityCooldown = 0;
    abilityMaxCooldown = 4.5;
    dashTimer = 0;
    // Player cell world position
    cellX = 640;
    cellY = 360;
    cellVx = 0;
    cellVy = 0;
    cellAngle = 0;
    ui;
    sfx;
    onSaveBest;
    // Display layers
    bgTile;
    reticleGfx;
    hazardGfx;
    cellEnvelopeGfx;
    fxGfx;
    organelleSprites = /* @__PURE__ */ new Map();
    // Simulation entities
    resources = [];
    pathogens = [];
    flares = [];
    shockwaves = [];
    beams = [];
    popups = [];
    // Timers & feedback
    elapsed = 0;
    resourceSpawnTimer = 0;
    pathogenSpawnTimer = 0;
    shiftState = {
      active: false,
      remaining: 0,
      count: 0,
      banner: null
    };
    wiggleTimer = 0;
    glowDimTimer = 0;
    engulfRippleTimer = 0;
    isPaused = false;
    simAccumulator = 0;
    // Input state
    cursors;
    wasd;
    pointerDown = false;
    pointerX = 0;
    pointerY = 0;
    resizeHandler;
    dragOverHandler;
    dropHandler;
    constructor() {
      super({ key: "MicroscopeScene" });
    }
    attachServices(ui, sfx, bestScore, skinId, onSaveBest) {
      this.ui = ui;
      this.sfx = sfx;
      this.bestScore = bestScore;
      this.modifiers.skinId = skinId;
      this.onSaveBest = onSaveBest;
    }
    preload() {
      this.load.image("bg_meadow", "assets/backgrounds/bg_meadow.png");
      this.load.image("bg_bloodstream", "assets/backgrounds/bg_bloodstream.png");
      this.load.image("bg_vent", "assets/backgrounds/bg_vent.png");
      this.load.image("org_chloroplast", "assets/sprites/org_chloroplast.png");
      this.load.image("org_nucleus", "assets/sprites/org_nucleus.png");
      this.load.image("org_mitochondrion", "assets/sprites/org_mitochondrion.png");
      this.load.image("org_vacuole", "assets/sprites/org_vacuole.png");
      this.load.image("org_lysosome", "assets/sprites/org_lysosome.png");
      this.load.image("org_nucleoid", "assets/sprites/org_nucleoid.png");
      this.load.image("org_ribosome", "assets/sprites/org_ribosome.png");
      this.load.image("org_chemo_vent", "assets/sprites/org_chemo_vent.png");
      this.load.image("enemy_phage", "assets/sprites/enemy_phage.png");
      this.load.image("enemy_amoeba", "assets/sprites/enemy_amoeba.png");
      this.load.image("enemy_bacterium", "assets/sprites/enemy_bacterium.png");
      this.load.image("item_nutrient", "assets/sprites/item_nutrient.png");
      this.load.image("item_water", "assets/sprites/item_water.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.cellX = w * 0.5;
      this.cellY = h * 0.5;
      this.bgTile = this.add.tileSprite(0, 0, w, h, HABITATS[this.habitatId].bgKey).setOrigin(0, 0).setDepth(0);
      this.bgTile.setTint(12115168);
      this.reticleGfx = this.add.graphics().setDepth(2);
      this.hazardGfx = this.add.graphics().setDepth(4);
      this.cellEnvelopeGfx = this.add.graphics().setDepth(8);
      this.fxGfx = this.add.graphics().setDepth(25);
      this.setupInputs();
      this.bindCanvasDrop();
      this.drawReticle(w, h);
      this.resizeHandler = (gameSize) => {
        const nw = gameSize.width;
        const nh = gameSize.height;
        if (this.bgTile) this.bgTile.setSize(nw, nh);
        if (this.phase === "title" || this.phase === "build") {
          this.cellX = nw * 0.5;
          this.cellY = nh * (this.phase === "build" ? 0.44 : 0.5);
        } else {
          this.cellX = import_phaser.default.Math.Clamp(this.cellX, 90, nw - 90);
          this.cellY = import_phaser.default.Math.Clamp(this.cellY, 90, nh - 90);
        }
        this.drawReticle(nw, nh);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.dragOverHandler) window.removeEventListener("dragover", this.dragOverHandler);
        if (this.dropHandler) window.removeEventListener("drop", this.dropHandler);
      });
      this.loadDefaultBuildForHabitat(this.habitatId);
      this.enterTitle();
    }
    setupInputs() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE)
        };
        this.wasd.SPACE.on("down", () => {
          if (this.phase === "playing") this.triggerAbility();
        });
      }
      this.input.on("pointerdown", (p) => {
        this.sfx.unlockAndStartBgm();
        this.pointerDown = true;
        this.pointerX = p.x;
        this.pointerY = p.y;
        if (this.phase === "build") {
          this.handleBuildCanvasClick(p.x, p.y);
        } else if (this.phase === "playing") {
          this.handleSurvivalPointerTap(p.x, p.y);
        }
      });
      this.input.on("pointermove", (p) => {
        this.pointerX = p.x;
        this.pointerY = p.y;
        if (this.phase === "playing" && HABITATS[this.habitatId].cellType === "plant") {
          this.attractResourcesNear(p.x, p.y, 110);
        }
      });
      this.input.on("pointerup", () => {
        this.pointerDown = false;
      });
    }
    bindCanvasDrop() {
      this.dragOverHandler = (e) => {
        if (this.phase === "build") {
          e.preventDefault();
        }
      };
      this.dropHandler = (e) => {
        if (this.phase !== "build") return;
        e.preventDefault();
        const orgId = e.dataTransfer?.getData("text/plain");
        if (!orgId || !ORGANELLE_MAP[orgId]) return;
        const rect = this.game.canvas.getBoundingClientRect();
        const dropX = e.clientX - rect.left;
        const dropY = e.clientY - rect.top;
        this.tryAddOrganelle(orgId, dropX - this.cellX, dropY - this.cellY);
      };
      window.addEventListener("dragover", this.dragOverHandler);
      window.addEventListener("drop", this.dropHandler);
    }
    // ==================== PUBLIC STATE TRANSITIONS ====================
    enterTitle() {
      this.clearSurvivalEntities();
      this.phase = "title";
      this.cellX = this.scale.width * 0.5;
      this.cellY = this.scale.height * 0.5;
      this.ui.setBestScore(this.bestScore);
      this.ui.setPhase("title");
    }
    previewHabitat(habId) {
      this.habitatId = habId;
      if (this.bgTile) this.bgTile.setTexture(HABITATS[habId].bgKey);
      this.loadDefaultBuildForHabitat(habId);
    }
    startNewRun(startHabitat) {
      this.sfx.unlockAndStartBgm();
      this.round = 1;
      this.score = 0;
      this.modifiers = createDefaultModifiers(this.modifiers.skinId);
      this.enterBuildPhase(startHabitat);
    }
    enterBuildPhase(habId) {
      this.clearSurvivalEntities();
      this.habitatId = habId;
      this.phase = "build";
      if (this.bgTile) this.bgTile.setTexture(HABITATS[habId].bgKey);
      this.cellX = this.scale.width * 0.5;
      this.cellY = this.scale.height * 0.44;
      this.cellVx = 0;
      this.cellVy = 0;
      this.wiggleTimer = 0;
      this.glowDimTimer = 0;
      this.loadDefaultBuildForHabitat(habId);
      this.ui.setPhase("build");
      this.refreshBuildUI();
    }
    getMaxSlots() {
      return 5 + Math.min(3, this.round - 1) + this.modifiers.extraSlots;
    }
    loadDefaultBuildForHabitat(habId) {
      this.clearOrganelleSprites();
      this.placed = [];
      const defaults = HABITATS[habId].defaultOrganelles;
      defaults.forEach((id, idx) => {
        const slot = SLOT_OFFSETS[idx] ?? { x: 0, y: 0 };
        this.placed.push({
          uid: `${id}_${idx}_${Date.now()}`,
          id,
          offsetX: slot.x,
          offsetY: slot.y
        });
      });
      this.rebuildOrganelleSprites();
    }
    tryAddOrganelle(id, customOffsetX, customOffsetY) {
      if (this.phase !== "build") return false;
      const hab = HABITATS[this.habitatId];
      const def = ORGANELLE_MAP[id];
      if (!def || !def.allowedCellTypes.includes(hab.cellType)) {
        this.sfx.playLocked();
        return false;
      }
      const maxSlots = this.getMaxSlots();
      if (this.placed.length >= maxSlots) {
        this.sfx.playLocked();
        this.spawnPopup(this.cellX, this.cellY - 95, "Max Slots Reached", "#ffbe4f");
        return false;
      }
      const existingCount = this.placed.filter((p) => p.id === id).length;
      if (existingCount >= def.maxCount) {
        this.sfx.playLocked();
        this.spawnPopup(this.cellX, this.cellY - 95, `Max ${def.maxCount} ${def.name}`, "#ffbe4f");
        return false;
      }
      let ox = 0;
      let oy = 0;
      if (customOffsetX !== void 0 && customOffsetY !== void 0) {
        const dist = Math.hypot(customOffsetX, customOffsetY);
        const clampedDist = Math.min(dist, 68);
        const ang = Math.atan2(customOffsetY, customOffsetX);
        ox = Math.cos(ang) * clampedDist;
        oy = Math.sin(ang) * clampedDist;
      } else {
        const used = this.placed.filter((p) => !ORGANELLE_MAP[p.id].isEnvelope);
        const slot = SLOT_OFFSETS[used.length % SLOT_OFFSETS.length];
        ox = slot.x;
        oy = slot.y;
      }
      this.placed.push({
        uid: `${id}_${Math.random().toString(36).slice(2, 8)}`,
        id,
        offsetX: ox,
        offsetY: oy
      });
      this.sfx.playSnap();
      this.rebuildOrganelleSprites();
      this.refreshBuildUI();
      this.spawnPopup(this.cellX + ox, this.cellY + oy - 24, `+${def.name}`, def.color);
      return true;
    }
    handleBuildCanvasClick(px, py) {
      for (let i = this.placed.length - 1; i >= 0; i--) {
        const p = this.placed[i];
        const def = ORGANELLE_MAP[p.id];
        if (def.isEnvelope) continue;
        const sx = this.cellX + p.offsetX;
        const sy = this.cellY + p.offsetY;
        if (Math.hypot(px - sx, py - sy) < 28) {
          this.placed.splice(i, 1);
          this.sfx.playRemove();
          this.rebuildOrganelleSprites();
          this.refreshBuildUI();
          this.spawnPopup(sx, sy - 16, `Removed ${def.name}`, "#ff9eb0");
          return;
        }
      }
    }
    refreshBuildUI() {
      this.stats = computeCellStats(this.habitatId, this.placed, this.modifiers);
      this.ui.renderBuildPhase(this.habitatId, this.round, this.placed, this.getMaxSlots(), this.modifiers);
    }
    launchSurvival() {
      this.sfx.unlockAndStartBgm();
      this.clearSurvivalEntities();
      this.phase = "playing";
      this.stats = computeCellStats(this.habitatId, this.placed, this.modifiers);
      this.energy = this.stats.maxEnergy;
      this.water = this.stats.maxWater;
      this.hp = this.stats.maxHp;
      this.timer = 45;
      this.abilityCooldown = 0;
      this.dashTimer = 0;
      this.resourceSpawnTimer = 0.6;
      this.pathogenSpawnTimer = 2;
      this.shiftState = { active: false, remaining: 0, count: 0, banner: null };
      this.cellX = this.scale.width * 0.5;
      this.cellY = this.scale.height * 0.5;
      this.cellVx = 0;
      this.cellVy = 0;
      this.ui.setPhase("playing");
      this.sfx.playPulse();
      for (let i = 0; i < 4; i++) {
        this.spawnResource(i % 2 === 0 ? "energy" : "water");
      }
      this.pushHudSnapshot();
    }
    triggerAbility() {
      if (this.phase !== "playing" || this.abilityCooldown > 0) return;
      const hab = HABITATS[this.habitatId];
      this.sfx.playPulse();
      if (hab.cellType === "plant") {
        this.abilityMaxCooldown = 4.2;
        this.abilityCooldown = this.abilityMaxCooldown;
        const radius = 210 * this.modifiers.abilityPowerMult;
        this.shockwaves.push({ x: this.cellX, y: this.cellY, r: 40, maxR: radius, color: 3470760, alpha: 0.95 });
        this.repelAndDamagePathogens(radius, 35 * this.modifiers.abilityPowerMult, 340);
        this.attractResourcesNear(this.cellX, this.cellY, radius * 1.25);
        this.water = Math.min(this.stats.maxWater, this.water + 10);
        this.spawnPopup(this.cellX, this.cellY - 75, "TURGOR PULSE!", "#34f5a8");
      } else if (hab.cellType === "animal") {
        this.abilityMaxCooldown = 3.8;
        this.abilityCooldown = this.abilityMaxCooldown;
        const radius = 195 * this.modifiers.abilityPowerMult;
        this.shockwaves.push({ x: this.cellX, y: this.cellY, r: 35, maxR: radius, color: 16735928, alpha: 0.95 });
        this.repelAndDamagePathogens(radius, 55 * this.stats.lysosomePower, 290);
        this.spawnPopup(this.cellX, this.cellY - 75, "LYSOSOME BURST!", "#ff5eb8");
      } else {
        this.abilityMaxCooldown = 3;
        this.abilityCooldown = this.abilityMaxCooldown;
        this.dashTimer = 0.55;
        const dashSpeed = 520 * this.modifiers.mobilityMult;
        const ang = Math.hypot(this.cellVx, this.cellVy) > 10 ? Math.atan2(this.cellVy, this.cellVx) : this.cellAngle;
        this.cellVx = Math.cos(ang) * dashSpeed;
        this.cellVy = Math.sin(ang) * dashSpeed;
        this.shockwaves.push({ x: this.cellX, y: this.cellY, r: 28, maxR: 135, color: 3729663, alpha: 0.9 });
        this.repelAndDamagePathogens(140, 30 * this.modifiers.abilityPowerMult, 300);
        this.spawnPopup(this.cellX, this.cellY - 70, "FLAGELLUM DASH!", "#38e8ff");
      }
    }
    confirmLabChoices(choice) {
      if (choice.mutationId) {
        const mut = MUTATIONS.find((m) => m.id === choice.mutationId);
        if (mut) {
          mut.apply(this.modifiers);
          this.modifiers.mutations.push(mut.id);
        }
      }
      this.modifiers.cloneMultiplier = Number((this.modifiers.cloneMultiplier + choice.cloneBonus).toFixed(2));
      if (choice.skinId) {
        this.modifiers.skinId = choice.skinId;
      }
      this.round += 1;
      const nextIdx = (HABITAT_ORDER.indexOf(this.habitatId) + 1) % HABITAT_ORDER.length;
      const nextHab = HABITAT_ORDER[nextIdx];
      this.onSaveBest(this.bestScore, this.round, this.modifiers.skinId);
      this.enterBuildPhase(nextHab);
    }
    retryCurrentRound() {
      this.enterBuildPhase(this.habitatId);
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    // ==================== MAIN UPDATE & DETERMINISTIC SIM ====================
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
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
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.bgTile) {
        const driftX = this.habitatId === "bloodstream" ? 32 : 8;
        const driftY = this.habitatId === "vent" ? -18 : 5;
        this.bgTile.tilePositionX += driftX * dt;
        this.bgTile.tilePositionY += driftY * dt;
      }
      if (this.wiggleTimer > 0) this.wiggleTimer = Math.max(0, this.wiggleTimer - dt);
      if (this.glowDimTimer > 0) this.glowDimTimer = Math.max(0, this.glowDimTimer - dt);
      if (this.engulfRippleTimer > 0) this.engulfRippleTimer = Math.max(0, this.engulfRippleTimer - dt);
      if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
      if (this.phase === "playing") {
        this.updateSurvival(dt);
      }
      this.updateEffects(dt);
      this.renderCellAndOrganelles();
      this.renderHazardsAndFx();
    }
    updateSurvival(dt) {
      const hab = HABITATS[this.habitatId];
      this.timer -= dt;
      if (this.abilityCooldown > 0) {
        this.abilityCooldown = Math.max(0, this.abilityCooldown - dt);
      }
      if (this.shiftState.count === 0 && this.timer <= 31) {
        this.triggerEnvironmentalShift(1);
      } else if (this.shiftState.count === 1 && this.timer <= 15) {
        this.triggerEnvironmentalShift(2);
      }
      if (this.shiftState.active) {
        this.shiftState.remaining -= dt;
        if (this.shiftState.remaining <= 0) {
          this.shiftState.active = false;
          this.shiftState.banner = null;
        }
      }
      if (hab.cellType !== "plant") {
        this.updateCellMovement(dt);
      }
      const baseEnergyDrain = (hab.cellType === "plant" ? 4.4 : 5.2) + (this.round - 1) * 0.45;
      const baseWaterDrain = (this.habitatId === "meadow" ? 4.6 : 3.2) * this.modifiers.waterDrainMult;
      const shiftWaterExtra = this.shiftState.active && this.habitatId === "meadow" ? 5.2 * this.modifiers.waterDrainMult : 0;
      const passiveEnergyGain = (this.stats.solarRate + this.stats.chemoRate) * 0.55;
      this.energy = import_phaser.default.Math.Clamp(this.energy + (passiveEnergyGain - baseEnergyDrain) * dt, 0, this.stats.maxEnergy);
      this.water = import_phaser.default.Math.Clamp(
        this.water + (this.stats.waterRegen - baseWaterDrain - shiftWaterExtra) * dt,
        0,
        this.stats.maxWater
      );
      if (this.energy > this.stats.maxEnergy * 0.25 && this.hp < this.stats.maxHp) {
        this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.repairRate * dt);
      }
      this.score += 12 * this.modifiers.cloneMultiplier * dt;
      this.resourceSpawnTimer -= dt;
      if (this.resourceSpawnTimer <= 0 && this.resources.length < 10) {
        this.resourceSpawnTimer = 1.65;
        const kind = Math.random() < 0.62 ? "energy" : "water";
        this.spawnResource(kind);
      }
      this.pathogenSpawnTimer -= dt;
      const maxEnemies = 4 + this.round * 2 + (this.shiftState.active && this.habitatId === "bloodstream" ? 3 : 0);
      if (this.pathogenSpawnTimer <= 0 && this.pathogens.length < maxEnemies) {
        const rate = this.shiftState.active ? 1.55 : Math.max(1.4, 2.8 - this.round * 0.22);
        this.pathogenSpawnTimer = rate;
        this.spawnPathogen();
      }
      if (this.habitatId === "vent" && this.shiftState.active && Math.random() < dt * 0.9 && this.flares.length < 3) {
        this.spawnThermalFlare();
      }
      this.updateResources(dt);
      this.updatePathogens(dt);
      this.updateThermalFlares(dt);
      const eRatio = this.energy / this.stats.maxEnergy;
      const wRatio = this.water / this.stats.maxWater;
      const hRatio = this.hp / this.stats.maxHp;
      const lowest = Math.min(eRatio, wRatio, hRatio);
      const lowStress = lowest < 0.38 ? (0.38 - lowest) / 0.38 : 0;
      const shiftStress = this.shiftState.active ? 0.38 : 0;
      const stress = Math.min(1, Math.max(lowStress, shiftStress));
      this.sfx.updateHeartbeat(dt, stress);
      if (this.energy <= 0) {
        this.triggerGameOver("Energy Depleted", "Add Chloroplasts, Mitochondria, or Chemo-Vents and harvest glowing motes before energy runs dry.");
        return;
      }
      if (this.water <= 0) {
        this.triggerGameOver("Osmotic Collapse", "Equip a Central Vacuole or Water Vesicle and collect cyan water droplets during droughts.");
        return;
      }
      if (this.hp <= 0) {
        this.triggerGameOver("Membrane Breached", "Reinforce your Cellulose Wall or Peptidoglycan Capsule and trigger your Pulse ability when pathogens swarm.");
        return;
      }
      if (this.timer <= 0) {
        this.completeRound();
        return;
      }
      this.pushHudSnapshot(stress);
    }
    updateCellMovement(dt) {
      let ax = 0;
      let ay = 0;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) ax -= 1;
      if (this.cursors?.right.isDown || this.wasd?.D.isDown) ax += 1;
      if (this.cursors?.up.isDown || this.wasd?.W.isDown) ay -= 1;
      if (this.cursors?.down.isDown || this.wasd?.S.isDown) ay += 1;
      const pads = navigator.getGamepads?.();
      if (pads && pads[0]) {
        const gx = pads[0].axes[0] ?? 0;
        const gy = pads[0].axes[1] ?? 0;
        if (Math.abs(gx) > 0.2) ax += gx;
        if (Math.abs(gy) > 0.2) ay += gy;
        if (pads[0].buttons[0]?.pressed) this.triggerAbility();
      }
      if (this.pointerDown && Math.hypot(ax, ay) < 0.1) {
        const dx = this.pointerX - this.cellX;
        const dy = this.pointerY - this.cellY;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          ax = dx / dist;
          ay = dy / dist;
        }
      }
      const mag = Math.hypot(ax, ay);
      if (mag > 0.05) {
        ax /= mag;
        ay /= mag;
        const speed = Math.max(130, this.stats.mobility);
        this.cellVx += (ax * speed - this.cellVx) * Math.min(1, dt * 7);
        this.cellVy += (ay * speed - this.cellVy) * Math.min(1, dt * 7);
        this.cellAngle = Math.atan2(this.cellVy, this.cellVx);
      } else if (this.dashTimer <= 0) {
        this.cellVx *= Math.pow(0.08, dt);
        this.cellVy *= Math.pow(0.08, dt);
      }
      this.cellX += this.cellVx * dt;
      this.cellY += this.cellVy * dt;
      const pad = 74;
      this.cellX = import_phaser.default.Math.Clamp(this.cellX, pad, this.scale.width - pad);
      this.cellY = import_phaser.default.Math.Clamp(this.cellY, pad + 36, this.scale.height - pad);
    }
    handleSurvivalPointerTap(px, py) {
      const hab = HABITATS[this.habitatId];
      if (hab.cellType === "plant") {
        this.attractResourcesNear(px, py, 145);
        if (Math.hypot(px - this.cellX, py - this.cellY) < 88) {
          this.triggerAbility();
        }
      }
    }
    attractResourcesNear(px, py, radius) {
      for (const r of this.resources) {
        const d = Math.hypot(r.sprite.x - px, r.sprite.y - py);
        if (d < radius) {
          const ang = Math.atan2(this.cellY - r.sprite.y, this.cellX - r.sprite.x);
          r.vx = Math.cos(ang) * 290;
          r.vy = Math.sin(ang) * 290;
          this.beams.push({
            x1: this.cellX,
            y1: this.cellY,
            x2: r.sprite.x,
            y2: r.sprite.y,
            color: r.kind === "water" ? 3729663 : 3470760,
            life: 0.14
          });
        }
      }
    }
    spawnResource(kind) {
      const w = this.scale.width;
      const h = this.scale.height;
      let x = import_phaser.default.Math.Between(90, Math.max(120, w - 90));
      let y = import_phaser.default.Math.Between(110, Math.max(140, h - 90));
      if (Math.hypot(x - this.cellX, y - this.cellY) < 130) {
        x = x < w * 0.5 ? Math.max(80, x - 140) : Math.min(w - 80, x + 140);
      }
      const key = kind === "water" ? "item_water" : "item_nutrient";
      const sprite = this.add.image(x, y, key).setDepth(12).setScale(0.18);
      if (kind === "energy" && this.habitatId === "vent") {
        sprite.setTint(16760399);
      } else if (kind === "energy" && this.habitatId === "bloodstream") {
        sprite.setTint(16748256);
      }
      const ang = Math.random() * Math.PI * 2;
      this.resources.push({
        sprite,
        kind,
        vx: Math.cos(ang) * 24,
        vy: Math.sin(ang) * 24,
        value: kind === "water" ? 22 : 20,
        pulsePhase: Math.random() * Math.PI * 2,
        life: 16
      });
    }
    updateResources(dt) {
      const isPlant = HABITATS[this.habitatId].cellType === "plant";
      const autoPullRadius = isPlant ? 155 + this.stats.solarRate * 12 : 98;
      const collectRadius = 74;
      for (let i = this.resources.length - 1; i >= 0; i--) {
        const r = this.resources[i];
        r.life -= dt;
        r.pulsePhase += dt * 4;
        const sc = 0.17 + Math.sin(r.pulsePhase) * 0.018;
        r.sprite.setScale(sc);
        r.sprite.rotation += dt * 0.8;
        const dx = this.cellX - r.sprite.x;
        const dy = this.cellY - r.sprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist < autoPullRadius && dist > 1) {
          const pull = isPlant ? 195 : 240;
          r.vx += (dx / dist * pull - r.vx) * Math.min(1, dt * 5);
          r.vy += (dy / dist * pull - r.vy) * Math.min(1, dt * 5);
        }
        r.sprite.x += r.vx * dt;
        r.sprite.y += r.vy * dt;
        if (dist < collectRadius) {
          if (r.kind === "energy") {
            const gain = r.value * this.stats.atpEfficiency;
            this.energy = Math.min(this.stats.maxEnergy, this.energy + gain);
            this.score += 35 * this.modifiers.cloneMultiplier;
            this.sfx.playHarvest();
            this.engulfRippleTimer = 0.25;
            this.spawnPopup(r.sprite.x, r.sprite.y - 12, `+${Math.round(gain)} Energy`, "#34f5a8");
          } else {
            const gain = r.value;
            this.water = Math.min(this.stats.maxWater, this.water + gain);
            this.score += 25 * this.modifiers.cloneMultiplier;
            this.sfx.playWater();
            this.engulfRippleTimer = 0.25;
            this.spawnPopup(r.sprite.x, r.sprite.y - 12, `+${Math.round(gain)} Water`, "#38e8ff");
          }
          r.sprite.destroy();
          this.resources.splice(i, 1);
          continue;
        }
        if (r.life <= 0) {
          r.sprite.destroy();
          this.resources.splice(i, 1);
        }
      }
    }
    spawnPathogen() {
      const w = this.scale.width;
      const h = this.scale.height;
      const edge = import_phaser.default.Math.Between(0, 3);
      let x = 0;
      let y = 0;
      if (edge === 0) {
        x = import_phaser.default.Math.Between(0, w);
        y = -30;
      } else if (edge === 1) {
        x = w + 30;
        y = import_phaser.default.Math.Between(0, h);
      } else if (edge === 2) {
        x = import_phaser.default.Math.Between(0, w);
        y = h + 30;
      } else {
        x = -30;
        y = import_phaser.default.Math.Between(0, h);
      }
      const roll = Math.random();
      const kind = roll < 0.42 ? "phage" : roll < 0.72 ? "bacterium" : "amoeba";
      const key = kind === "phage" ? "enemy_phage" : kind === "amoeba" ? "enemy_amoeba" : "enemy_bacterium";
      const sprite = this.add.image(x, y, key).setDepth(14).setScale(kind === "amoeba" ? 0.24 : 0.2);
      const hpScale = 1 + (this.round - 1) * 0.22;
      this.pathogens.push({
        sprite,
        kind,
        hp: Math.round((kind === "amoeba" ? 52 : 30) * hpScale),
        maxHp: Math.round((kind === "amoeba" ? 52 : 30) * hpScale),
        speed: (kind === "phage" ? 92 : kind === "bacterium" ? 78 : 58) + this.round * 5,
        damage: (kind === "amoeba" ? 14 : 9) + this.round * 1.5,
        attackCd: 0,
        knockVx: 0,
        knockVy: 0,
        wobble: Math.random() * Math.PI * 2
      });
    }
    updatePathogens(dt) {
      const contactDist = 82;
      for (let i = this.pathogens.length - 1; i >= 0; i--) {
        const p = this.pathogens[i];
        p.wobble += dt * 5;
        if (p.attackCd > 0) p.attackCd -= dt;
        const dx = this.cellX - p.sprite.x;
        const dy = this.cellY - p.sprite.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = dx / dist;
        const ny = dy / dist;
        p.knockVx *= Math.pow(0.05, dt);
        p.knockVy *= Math.pow(0.05, dt);
        if (dist > contactDist - 6) {
          p.sprite.x += (nx * p.speed + p.knockVx) * dt;
          p.sprite.y += (ny * p.speed + p.knockVy) * dt;
        } else {
          p.sprite.x += p.knockVx * dt;
          p.sprite.y += p.knockVy * dt;
          if (p.attackCd <= 0) {
            p.attackCd = 1.05;
            if (this.dashTimer > 0) {
              p.knockVx = -nx * 320;
              p.knockVy = -ny * 320;
              p.hp -= 22;
            } else {
              this.applyCellDamage(p.damage);
              const counterDmg = this.stats.defense * 0.25 + (this.habitatId === "bloodstream" ? this.stats.lysosomePower * 8 : 0);
              p.hp -= counterDmg;
              p.knockVx = -nx * 140;
              p.knockVy = -ny * 140;
            }
          }
        }
        p.sprite.rotation = Math.atan2(dy, dx) + Math.sin(p.wobble) * 0.16;
        if (p.hp <= 0) {
          this.sfx.playEnemyPop();
          this.score += 50 * this.modifiers.cloneMultiplier;
          this.shockwaves.push({ x: p.sprite.x, y: p.sprite.y, r: 8, maxR: 48, color: 16735928, alpha: 0.85 });
          this.spawnPopup(p.sprite.x, p.sprite.y - 12, `+${Math.round(50 * this.modifiers.cloneMultiplier)}`, "#ff9eb0");
          p.sprite.destroy();
          this.pathogens.splice(i, 1);
        }
      }
    }
    repelAndDamagePathogens(radius, dmg, knock) {
      for (const p of this.pathogens) {
        const dx = p.sprite.x - this.cellX;
        const dy = p.sprite.y - this.cellY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist <= radius) {
          p.hp -= dmg;
          p.knockVx = dx / dist * knock;
          p.knockVy = dy / dist * knock;
          p.sprite.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
          this.time.delayedCall(90, () => {
            if (p.sprite && p.sprite.active) {
              p.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
            }
          });
        }
      }
    }
    spawnThermalFlare() {
      const x = import_phaser.default.Math.Clamp(this.cellX + import_phaser.default.Math.Between(-220, 220), 110, this.scale.width - 110);
      const y = import_phaser.default.Math.Clamp(this.cellY + import_phaser.default.Math.Between(-160, 160), 110, this.scale.height - 110);
      this.flares.push({
        x,
        y,
        radius: 95,
        age: 0,
        warmup: 1.35,
        duration: 2.2,
        active: false
      });
    }
    updateThermalFlares(dt) {
      for (let i = this.flares.length - 1; i >= 0; i--) {
        const f = this.flares[i];
        f.age += dt;
        f.active = f.age >= f.warmup;
        if (f.active && this.dashTimer <= 0) {
          const dist = Math.hypot(this.cellX - f.x, this.cellY - f.y);
          if (dist < f.radius + 36) {
            this.applyCellDamage(16 * dt, true);
          }
        }
        if (f.age >= f.warmup + f.duration) {
          this.flares.splice(i, 1);
        }
      }
    }
    applyCellDamage(rawDamage, continuous = false) {
      const mitigation = Math.min(0.68, this.stats.defense / (this.stats.defense + 65));
      const finalDmg = Math.max(0.5, rawDamage * (1 - mitigation));
      this.hp = Math.max(0, this.hp - finalDmg);
      if (!continuous) {
        this.wiggleTimer = 0.36;
        this.glowDimTimer = 0.42;
        this.sfx.playDamage();
        this.spawnPopup(this.cellX, this.cellY - 68, `-${Math.round(finalDmg)}`, "#ff4b6e");
      } else if (this.wiggleTimer <= 0) {
        this.wiggleTimer = 0.2;
        this.glowDimTimer = 0.25;
      }
    }
    triggerEnvironmentalShift(waveIndex) {
      const hab = HABITATS[this.habitatId];
      this.shiftState.count = waveIndex;
      this.shiftState.active = true;
      this.shiftState.remaining = 8.5;
      this.shiftState.banner = `${hab.shiftName} \u2014 ${hab.shiftDesc}`;
      this.sfx.playPulse();
      if (this.habitatId === "vent") {
        this.spawnThermalFlare();
      }
    }
    completeRound() {
      this.clearSurvivalEntities();
      this.phase = "lab";
      const roundBonus = Math.round(250 * this.round * this.modifiers.cloneMultiplier);
      this.score += roundBonus;
      if (this.score > this.bestScore) {
        this.bestScore = Math.floor(this.score);
      }
      this.onSaveBest(this.bestScore, this.round, this.modifiers.skinId);
      this.sfx.playVictory();
      const nextIdx = (HABITAT_ORDER.indexOf(this.habitatId) + 1) % HABITAT_ORDER.length;
      this.ui.setPhase("lab");
      this.ui.renderEvolutionLab(this.round, this.score, this.modifiers, HABITAT_ORDER[nextIdx]);
    }
    triggerGameOver(reason, tip) {
      this.clearSurvivalEntities();
      this.phase = "gameover";
      if (this.score > this.bestScore) {
        this.bestScore = Math.floor(this.score);
        this.onSaveBest(this.bestScore, this.round, this.modifiers.skinId);
      }
      this.sfx.playGameOver();
      this.ui.setPhase("gameover");
      this.ui.renderGameOver(reason, tip, this.score, this.round, this.bestScore);
    }
    // ==================== VISUAL RENDERING ====================
    drawReticle(w, h) {
      const g = this.reticleGfx;
      g.clear();
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * 0.46;
      g.lineStyle(1, 3729663, 0.05);
      const step = 64;
      for (let x = cx % step; x < w; x += step) {
        g.lineBetween(x, 0, x, h);
      }
      for (let y = cy % step; y < h; y += step) {
        g.lineBetween(0, y, w, y);
      }
      g.lineStyle(1.5, 3470760, 0.14);
      g.strokeCircle(cx, cy, maxR);
      g.lineStyle(1, 3729663, 0.09);
      g.strokeCircle(cx, cy, maxR * 0.68);
      g.strokeCircle(cx, cy, maxR * 0.34);
      g.lineStyle(1, 3729663, 0.12);
      g.lineBetween(cx - maxR - 12, cy, cx - maxR + 18, cy);
      g.lineBetween(cx + maxR - 18, cy, cx + maxR + 12, cy);
      g.lineBetween(cx, cy - maxR - 12, cx, cy - maxR + 18);
      g.lineBetween(cx, cy + maxR - 18, cx, cy + maxR + 12);
    }
    rebuildOrganelleSprites() {
      this.clearOrganelleSprites();
      for (const item of this.placed) {
        const def = ORGANELLE_MAP[item.id];
        if (!def || !def.spriteKey) continue;
        const img = this.add.image(this.cellX + item.offsetX, this.cellY + item.offsetY, def.spriteKey);
        img.setDepth(11);
        const scale = item.id === "central_vacuole" ? 0.24 : item.id === "nucleus" ? 0.21 : 0.18;
        img.setScale(scale);
        this.organelleSprites.set(item.uid, img);
      }
    }
    clearOrganelleSprites() {
      for (const img of this.organelleSprites.values()) {
        img.destroy();
      }
      this.organelleSprites.clear();
    }
    renderCellAndOrganelles() {
      const g = this.cellEnvelopeGfx;
      g.clear();
      const hab = HABITATS[this.habitatId];
      const skin = getSkinById(this.modifiers.skinId);
      const wiggleX = this.wiggleTimer > 0 ? Math.sin(this.wiggleTimer * 52) * 10 * (this.wiggleTimer / 0.36) : 0;
      const wiggleY = this.wiggleTimer > 0 ? Math.cos(this.wiggleTimer * 44) * 6 * (this.wiggleTimer / 0.36) : 0;
      const dimFactor = this.glowDimTimer > 0 ? 0.42 : 1;
      const rippleScale = this.engulfRippleTimer > 0 ? 1 + Math.sin(this.engulfRippleTimer * 24) * 0.06 : 1;
      const cx = this.cellX + wiggleX;
      const cy = this.cellY + wiggleY;
      const baseR = (this.phase === "build" ? 104 : 74) * rippleScale;
      const wallCount = this.placed.filter((p) => p.id === "cell_wall").length;
      const flexCount = this.placed.filter((p) => p.id === "flexible_membrane").length;
      const peptidoCount = this.placed.filter((p) => p.id === "peptidoglycan").length;
      const flagellumCount = this.placed.filter((p) => p.id === "flagellum").length;
      const memColor = skin.id === "emerald_fluor" ? hab.primaryColor : skin.membraneTint;
      const glowColor = skin.glowTint;
      if (hab.cellType === "plant") {
        const pts = [];
        for (let i = 0; i < 6; i++) {
          const ang = Math.PI / 3 * i - Math.PI / 6;
          pts.push({ x: cx + Math.cos(ang) * baseR, y: cy + Math.sin(ang) * baseR });
        }
        g.fillStyle(memColor, 0.1 * dimFactor);
        this.drawRoundedPoly(g, cx, cy, baseR + 12, 6, -Math.PI / 6, true);
        g.fillStyle(skin.cytoplasmTint, 0.72 * dimFactor);
        this.drawRoundedPoly(g, cx, cy, baseR - 4, 6, -Math.PI / 6, true);
        g.lineStyle(wallCount > 0 ? 7 + wallCount * 2 : 3, memColor, 0.9 * dimFactor);
        this.drawRoundedPoly(g, cx, cy, baseR, 6, -Math.PI / 6, false);
        g.lineStyle(2, glowColor, 0.55 * dimFactor);
        this.drawRoundedPoly(g, cx, cy, baseR - 10, 6, -Math.PI / 6, false);
      } else if (hab.cellType === "animal") {
        const verts = 28;
        const polyPts = [];
        for (let i = 0; i < verts; i++) {
          const a = i / verts * Math.PI * 2;
          const wave = Math.sin(a * 4 + this.elapsed * 3.2) * (4 + flexCount * 1.5) + Math.cos(a * 3 - this.elapsed * 2.4) * 3;
          const r = baseR + wave;
          polyPts.push(new import_phaser.default.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
        }
        g.fillStyle(memColor, 0.13 * dimFactor);
        g.fillCircle(cx, cy, baseR + 12);
        g.fillStyle(skin.cytoplasmTint, 0.72 * dimFactor);
        g.fillPoints(polyPts, true);
        g.lineStyle(3.5 + flexCount * 1.2, memColor, 0.92 * dimFactor);
        g.strokePoints(polyPts, true);
        g.lineStyle(1.5, glowColor, 0.5 * dimFactor);
        g.strokeCircle(cx, cy, baseR - 9);
      } else {
        const ang = this.phase === "playing" ? this.cellAngle : 0;
        if (flagellumCount > 0) {
          const tailBaseX = cx - Math.cos(ang) * (baseR * 0.92);
          const tailBaseY = cy - Math.sin(ang) * (baseR * 0.92);
          const tailCount = Math.min(2, flagellumCount);
          for (let t = 0; t < tailCount; t++) {
            const offset = (t - (tailCount - 1) * 0.5) * 14;
            const drawWhip = (width, color, alpha) => {
              g.lineStyle(width, color, alpha * dimFactor);
              g.beginPath();
              for (let s = 0; s <= 14; s++) {
                const frac = s / 14;
                const len = frac * 94;
                const whip = Math.sin(this.elapsed * (this.dashTimer > 0 ? 28 : 13) - frac * 5.2 + t) * (14 * frac);
                const perpX = -Math.sin(ang);
                const perpY = Math.cos(ang);
                const px = tailBaseX - Math.cos(ang) * len + perpX * (whip + offset);
                const py = tailBaseY - Math.sin(ang) * len + perpY * (whip + offset);
                if (s === 0) g.moveTo(px, py);
                else g.lineTo(px, py);
              }
              g.strokePath();
            };
            drawWhip(8, 3729663, 0.25);
            drawWhip(3.8, 8322303, 0.95);
          }
        }
        const rx = baseR * 1.18;
        const ry = baseR * 0.78;
        const verts = 24;
        const pts = [];
        for (let i = 0; i < verts; i++) {
          const a = i / verts * Math.PI * 2;
          const lx = Math.cos(a) * rx;
          const ly = Math.sin(a) * ry;
          pts.push(
            new import_phaser.default.Math.Vector2(
              cx + lx * Math.cos(ang) - ly * Math.sin(ang),
              cy + lx * Math.sin(ang) + ly * Math.cos(ang)
            )
          );
        }
        g.fillStyle(memColor, 0.14 * dimFactor);
        g.fillCircle(cx, cy, baseR + 10);
        g.fillStyle(skin.cytoplasmTint, 0.75 * dimFactor);
        g.fillPoints(pts, true);
        g.lineStyle(peptidoCount > 0 ? 6 + peptidoCount * 2 : 3.5, memColor, 0.92 * dimFactor);
        g.strokePoints(pts, true);
        if (this.dashTimer > 0) {
          g.lineStyle(3, 3729663, 0.95);
          g.strokeCircle(cx, cy, baseR + 14);
        }
      }
      if (this.phase === "build") {
        g.lineStyle(1, 3729663, 0.25);
        for (let i = 0; i < Math.min(this.getMaxSlots(), SLOT_OFFSETS.length); i++) {
          const sl = SLOT_OFFSETS[i];
          g.strokeCircle(cx + sl.x, cy + sl.y, 16);
        }
      }
      const scaleFactor = this.phase === "build" ? 1.15 : 0.86;
      let idx = 0;
      for (const item of this.placed) {
        const spr = this.organelleSprites.get(item.uid);
        if (!spr) continue;
        idx++;
        const bobX = Math.sin(this.elapsed * 2.1 + idx * 1.3) * 2.5;
        const bobY = Math.cos(this.elapsed * 1.9 + idx * 1.7) * 2.5;
        spr.setPosition(cx + item.offsetX * (this.phase === "build" ? 1 : 0.72) + bobX, cy + item.offsetY * (this.phase === "build" ? 1 : 0.72) + bobY);
        spr.setAlpha(dimFactor);
        const baseScale = item.id === "central_vacuole" ? 0.22 : item.id === "nucleus" ? 0.2 : 0.16;
        spr.setScale(baseScale * scaleFactor);
      }
    }
    drawRoundedPoly(g, cx, cy, r, sides, rot, fill) {
      const pts = [];
      for (let i = 0; i < sides; i++) {
        const a = rot + i / sides * Math.PI * 2;
        pts.push(new import_phaser.default.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
      }
      if (fill) g.fillPoints(pts, true);
      else g.strokePoints(pts, true);
    }
    updateEffects(dt) {
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const s = this.shockwaves[i];
        s.r += (s.maxR - s.r) * Math.min(1, dt * 8) + 90 * dt;
        s.alpha -= dt * 2.1;
        if (s.alpha <= 0 || s.r >= s.maxR) {
          this.shockwaves.splice(i, 1);
        }
      }
      for (let i = this.beams.length - 1; i >= 0; i--) {
        this.beams[i].life -= dt;
        if (this.beams[i].life <= 0) this.beams.splice(i, 1);
      }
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
    }
    renderHazardsAndFx() {
      this.hazardGfx.clear();
      for (const f of this.flares) {
        if (!f.active) {
          const prog = f.age / f.warmup;
          this.hazardGfx.lineStyle(2, 16760399, 0.75);
          this.hazardGfx.strokeCircle(f.x, f.y, f.radius);
          this.hazardGfx.fillStyle(16739115, 0.16 * prog);
          this.hazardGfx.fillCircle(f.x, f.y, f.radius * prog);
        } else {
          const pulse = 0.35 + Math.sin(this.elapsed * 18) * 0.12;
          this.hazardGfx.fillStyle(16729368, pulse);
          this.hazardGfx.fillCircle(f.x, f.y, f.radius);
          this.hazardGfx.lineStyle(4, 16760399, 0.9);
          this.hazardGfx.strokeCircle(f.x, f.y, f.radius);
        }
      }
      this.fxGfx.clear();
      for (const s of this.shockwaves) {
        this.fxGfx.lineStyle(4, s.color, Math.max(0, s.alpha));
        this.fxGfx.strokeCircle(s.x, s.y, s.r);
      }
      for (const b of this.beams) {
        this.fxGfx.lineStyle(2.5, b.color, Math.min(1, b.life * 6));
        this.fxGfx.lineBetween(b.x1, b.y1, b.x2, b.y2);
      }
    }
    spawnPopup(x, y, label, colorHex) {
      const txt = this.add.text(x, y, label, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: colorHex,
        stroke: "#031015",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(30);
      this.popups.push({ text: txt, vy: -34, life: 0.85, maxLife: 0.85 });
    }
    clearSurvivalEntities() {
      for (const r of this.resources) r.sprite.destroy();
      this.resources = [];
      for (const p of this.pathogens) p.sprite.destroy();
      this.pathogens = [];
      this.flares = [];
      this.shockwaves = [];
      this.beams = [];
      for (const pop of this.popups) pop.text.destroy();
      this.popups = [];
    }
    pushHudSnapshot(stress = 0) {
      const hab = HABITATS[this.habitatId];
      const dangerPulse = stress > 0.18 ? (0.28 + 0.52 * stress) * (0.55 + 0.45 * Math.sin(this.elapsed * (6 + stress * 10))) : 0;
      this.ui.updateSurvivalHud({
        energy: this.energy,
        maxEnergy: this.stats.maxEnergy,
        water: this.water,
        maxWater: this.stats.maxWater,
        hp: this.hp,
        maxHp: this.stats.maxHp,
        timer: this.timer,
        score: this.score,
        cloneMultiplier: this.modifiers.cloneMultiplier,
        abilityCooldown: this.abilityCooldown,
        abilityMaxCooldown: this.abilityMaxCooldown,
        abilityName: hab.abilityName,
        shiftBanner: this.shiftState.banner,
        shiftDanger: this.shiftState.active,
        dangerPulse: Math.max(0, Math.min(1, dangerPulse))
      });
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    events = new eventemitter3_default();
    titleScreen = document.getElementById("title-screen");
    buildUI = document.getElementById("build-ui");
    survivalUI = document.getElementById("survival-ui");
    labScreen = document.getElementById("lab-screen");
    gameoverScreen = document.getElementById("gameover-screen");
    dangerVignette = document.getElementById("danger-vignette");
    titleHabitats = document.getElementById("title-habitats");
    titleBestScore = document.getElementById("title-best-score");
    btnStartGame = document.getElementById("btn-start-game");
    btnMute = document.getElementById("btn-mute");
    buildBadge = document.getElementById("build-habitat-badge");
    buildName = document.getElementById("build-habitat-name");
    statEnergy = document.getElementById("stat-energy");
    statTurgor = document.getElementById("stat-turgor");
    statDefense = document.getElementById("stat-defense");
    statMobility = document.getElementById("stat-mobility");
    buildTooltip = document.getElementById("build-tooltip");
    organelleDock = document.getElementById("organelle-dock");
    buildSlotCounter = document.getElementById("build-slot-counter");
    btnLaunchSurvival = document.getElementById("btn-launch-survival");
    valEnergy = document.getElementById("val-energy");
    barEnergy = document.getElementById("bar-energy");
    valWater = document.getElementById("val-water");
    barWater = document.getElementById("bar-water");
    valHp = document.getElementById("val-hp");
    barHp = document.getElementById("bar-hp");
    valTimer = document.getElementById("val-timer");
    valScore = document.getElementById("val-score");
    valMult = document.getElementById("val-mult");
    eventBanner = document.getElementById("event-banner");
    survControlHint = document.getElementById("surv-control-hint");
    btnAbility = document.getElementById("btn-ability");
    labTitle = document.getElementById("lab-title");
    labScoreDisplay = document.getElementById("lab-score-display");
    labMutations = document.getElementById("lab-mutations");
    labClonesSkins = document.getElementById("lab-clones-skins");
    labNextHabitatInfo = document.getElementById("lab-next-habitat-info");
    btnNextRound = document.getElementById("btn-next-round");
    gameoverReason = document.getElementById("gameover-reason");
    gameoverTip = document.getElementById("gameover-tip");
    goScore = document.getElementById("go-score");
    goRound = document.getElementById("go-round");
    goBest = document.getElementById("go-best");
    btnRetryRound = document.getElementById("btn-retry-round");
    btnBackTitle = document.getElementById("btn-back-title");
    selectedStartHabitat = "meadow";
    pickedMutationId = null;
    pickedCloneBonus = 0.5;
    pickedSkinId = null;
    constructor() {
      this.renderTitleHabitats();
      this.bindStaticEvents();
    }
    bindStaticEvents() {
      this.btnStartGame.addEventListener("click", () => {
        this.events.emit("start-game", this.selectedStartHabitat);
      });
      this.btnMute.addEventListener("click", () => {
        this.events.emit("toggle-mute");
      });
      this.btnLaunchSurvival.addEventListener("click", () => {
        this.events.emit("launch-survival");
      });
      this.btnAbility.addEventListener("click", () => {
        this.events.emit("trigger-ability");
      });
      this.btnNextRound.addEventListener("click", () => {
        this.events.emit("lab-confirm", {
          mutationId: this.pickedMutationId,
          cloneBonus: this.pickedCloneBonus,
          skinId: this.pickedSkinId
        });
      });
      this.btnRetryRound.addEventListener("click", () => {
        this.events.emit("retry-round");
      });
      this.btnBackTitle.addEventListener("click", () => {
        this.events.emit("back-title");
      });
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "OFF" : "SFX";
      this.btnMute.style.opacity = muted ? "0.55" : "1";
    }
    setBestScore(best) {
      this.titleBestScore.textContent = `Best Bio-Score: ${best}`;
    }
    setPhase(phase) {
      this.titleScreen.classList.toggle("hidden", phase !== "title");
      this.buildUI.classList.toggle("hidden", phase !== "build");
      this.survivalUI.classList.toggle("hidden", phase !== "playing");
      this.labScreen.classList.toggle("hidden", phase !== "lab");
      this.gameoverScreen.classList.toggle("hidden", phase !== "gameover");
      if (phase !== "playing") {
        this.dangerVignette.style.opacity = "0";
        this.eventBanner.classList.add("hidden");
      }
    }
    renderTitleHabitats() {
      this.titleHabitats.innerHTML = "";
      for (const id of HABITAT_ORDER) {
        const hab = HABITATS[id];
        const btn = document.createElement("button");
        btn.className = `habitat-btn${id === this.selectedStartHabitat ? " selected" : ""}`;
        btn.innerHTML = `
        <span class="hab-type" style="color:${hab.accentHex}">${hab.cellLabel}</span>
        <span class="hab-name">${hab.name}</span>
      `;
        btn.addEventListener("click", () => {
          this.selectedStartHabitat = id;
          this.renderTitleHabitats();
          this.events.emit("preview-habitat", id);
        });
        this.titleHabitats.appendChild(btn);
      }
    }
    renderBuildPhase(habitatId, round, placed, maxSlots, mods) {
      const hab = HABITATS[habitatId];
      this.buildBadge.textContent = `ROUND ${round} \xB7 ${hab.cellLabel.toUpperCase()}`;
      this.buildBadge.style.color = hab.accentHex;
      this.buildName.textContent = hab.name;
      const stats = computeCellStats(habitatId, placed, mods);
      this.statEnergy.textContent = String(stats.maxEnergy);
      this.statTurgor.textContent = String(stats.maxWater);
      this.statDefense.textContent = String(stats.defense);
      this.statMobility.textContent = stats.mobility > 0 ? String(stats.mobility) : "Fixed";
      this.buildSlotCounter.textContent = `Slots: ${placed.length} / ${maxSlots}`;
      const compatible = ORGANELLES.filter((o) => o.allowedCellTypes.includes(hab.cellType));
      const keyLockedIds = {
        meadow: ["flexible_membrane", "lysosome", "nucleoid"],
        bloodstream: ["cell_wall", "chloroplast", "nucleoid"],
        vent: ["nucleus", "chloroplast", "mitochondrion"]
      };
      const lockedPool = keyLockedIds[habitatId].map((id) => ORGANELLES.find((o) => o.id === id)).filter((o) => Boolean(o));
      const maxLocked = Math.max(2, 8 - compatible.length);
      const displayed = [...compatible, ...lockedPool.slice(0, maxLocked)];
      this.organelleDock.innerHTML = "";
      for (const org of displayed) {
        const allowed = org.allowedCellTypes.includes(hab.cellType);
        const count = placed.filter((p) => p.id === org.id).length;
        const atMax = count >= org.maxCount;
        const card = document.createElement("button");
        card.className = `org-card${!allowed ? " locked" : ""}`;
        card.draggable = allowed && !atMax && placed.length < maxSlots;
        const iconHtml = org.spriteKey ? `<img src="assets/sprites/${org.spriteKey}.png" alt="${org.name}" />` : `<div class="org-swatch" style="color:${org.color};border-color:${org.color}">${org.swatchIcon}</div>`;
        const tagText = !allowed ? "LOCKED" : count > 0 ? `${count}/${org.maxCount} \xB7 ${org.shortTag}` : org.shortTag;
        card.innerHTML = `
        ${iconHtml}
        <span class="org-name">${org.name}</span>
        <span class="org-tag">${tagText}</span>
      `;
        const showTip = () => {
          if (!allowed) {
            const reason = org.lockReasons[hab.cellType] ?? "Incompatible with this cell type.";
            this.buildTooltip.textContent = `LOCKED (${org.name}): ${reason}`;
            this.buildTooltip.classList.add("locked-tip");
          } else {
            this.buildTooltip.textContent = `${org.name}: ${org.description}`;
            this.buildTooltip.classList.remove("locked-tip");
          }
        };
        card.addEventListener("pointerenter", showTip);
        card.addEventListener("focus", showTip);
        card.addEventListener("click", () => {
          showTip();
          if (!allowed) {
            this.events.emit("organelle-locked", org.id);
            return;
          }
          this.events.emit("organelle-add", { id: org.id });
        });
        card.addEventListener("dragstart", (e) => {
          if (!allowed) {
            e.preventDefault();
            return;
          }
          showTip();
          e.dataTransfer?.setData("text/plain", org.id);
          this.events.emit("organelle-drag-start", org.id);
        });
        this.organelleDock.appendChild(card);
      }
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      this.survControlHint.textContent = isCoarse ? hab.mobileHint : hab.desktopHint;
    }
    updateSurvivalHud(snap) {
      const ePct = Math.max(0, Math.min(100, Math.round(snap.energy / snap.maxEnergy * 100)));
      const wPct = Math.max(0, Math.min(100, Math.round(snap.water / snap.maxWater * 100)));
      const hPct = Math.max(0, Math.min(100, Math.round(snap.hp / snap.maxHp * 100)));
      this.valEnergy.textContent = `${ePct}%`;
      this.barEnergy.style.width = `${ePct}%`;
      this.valWater.textContent = `${wPct}%`;
      this.barWater.style.width = `${wPct}%`;
      this.valHp.textContent = `${hPct}%`;
      this.barHp.style.width = `${hPct}%`;
      this.valTimer.textContent = `${Math.max(0, Math.ceil(snap.timer))}s`;
      this.valScore.textContent = String(Math.floor(snap.score));
      this.valMult.textContent = `x${snap.cloneMultiplier.toFixed(1)}`;
      if (snap.abilityCooldown > 0.05) {
        this.btnAbility.disabled = true;
        this.btnAbility.textContent = `${snap.abilityName} (${snap.abilityCooldown.toFixed(1)}s)`;
      } else {
        this.btnAbility.disabled = false;
        this.btnAbility.textContent = snap.abilityName;
      }
      if (snap.shiftBanner) {
        this.eventBanner.textContent = snap.shiftBanner;
        this.eventBanner.classList.remove("hidden");
        this.eventBanner.classList.toggle("danger", snap.shiftDanger);
      } else {
        this.eventBanner.classList.add("hidden");
      }
      this.dangerVignette.style.opacity = String(snap.dangerPulse.toFixed(3));
    }
    renderEvolutionLab(roundCompleted, score, mods, nextHabitatId) {
      const nextHab = HABITATS[nextHabitatId];
      this.labTitle.textContent = `Round ${roundCompleted} Survived!`;
      this.labScoreDisplay.textContent = `Score: ${Math.floor(score)} \xB7 Clone x${mods.cloneMultiplier.toFixed(1)}`;
      this.labNextHabitatInfo.textContent = `Next Habitat: ${nextHab.name} (${nextHab.cellLabel})`;
      const pool = [...MUTATIONS].sort(() => Math.random() - 0.5).slice(0, 3);
      this.pickedMutationId = pool[0].id;
      this.pickedCloneBonus = 0.5;
      this.pickedSkinId = mods.skinId;
      const renderMutCards = () => {
        this.labMutations.innerHTML = "";
        pool.forEach((mut) => {
          const el = document.createElement("button");
          el.className = `lab-option${this.pickedMutationId === mut.id ? " picked" : ""}`;
          el.innerHTML = `
          <span class="opt-tag">${mut.tag}</span>
          <span class="opt-title">${mut.name}</span>
          <span class="opt-desc">${mut.desc}</span>
        `;
          el.addEventListener("click", () => {
            this.pickedMutationId = mut.id;
            renderMutCards();
          });
          this.labMutations.appendChild(el);
        });
      };
      renderMutCards();
      const renderCloneAndSkins = () => {
        this.labClonesSkins.innerHTML = "";
        const cloneCard = document.createElement("button");
        cloneCard.className = "lab-option picked";
        cloneCard.innerHTML = `
        <span class="opt-tag" style="color:#34f5a8">CLONING BOOST</span>
        <span class="opt-title">Mitosis x${(mods.cloneMultiplier + 0.5).toFixed(1)}</span>
        <span class="opt-desc">Automatically boosts Bio-Score & resource multipliers for the next round.</span>
      `;
        this.labClonesSkins.appendChild(cloneCard);
        const skinChoices = SPECIMEN_SKINS.filter((s) => s.id !== mods.skinId).slice(0, 2);
        for (const skin of skinChoices) {
          const el = document.createElement("button");
          el.className = `lab-option${this.pickedSkinId === skin.id ? " picked" : ""}`;
          el.innerHTML = `
          <span class="opt-tag" style="color:${skin.accentHex}">SPECIMEN SKIN</span>
          <span class="opt-title">${skin.name}</span>
          <span class="opt-desc">${skin.desc}</span>
        `;
          el.addEventListener("click", () => {
            this.pickedSkinId = this.pickedSkinId === skin.id ? mods.skinId : skin.id;
            renderCloneAndSkins();
          });
          this.labClonesSkins.appendChild(el);
        }
      };
      renderCloneAndSkins();
    }
    renderGameOver(reason, tip, score, round, best) {
      this.gameoverReason.textContent = reason;
      this.gameoverTip.textContent = tip;
      this.goScore.textContent = String(Math.floor(score));
      this.goRound.textContent = String(round);
      this.goBest.textContent = String(Math.floor(best));
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    highestRound: 1,
    unlockedSkins: ["emerald_fluor"],
    selectedSkin: "emerald_fluor"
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
    const rawSave = await loadState("cellular_architect_save", DEFAULT_SAVE);
    const save = {
      ...DEFAULT_SAVE,
      ...rawSave && typeof rawSave === "object" ? rawSave : {},
      bestScore: Number.isFinite(rawSave?.bestScore) ? Number(rawSave.bestScore) : 0,
      highestRound: Number.isFinite(rawSave?.highestRound) ? Number(rawSave.highestRound) : 1,
      selectedSkin: typeof rawSave?.selectedSkin === "string" ? rawSave.selectedSkin : "emerald_fluor"
    };
    const sfx = new SoundEngine();
    void sfx.preload();
    const ui = new OverlayUI();
    ui.setMutedLabel(sfx.isMuted());
    ui.setBestScore(save.bestScore);
    const scene = new MicroscopeScene();
    scene.attachServices(ui, sfx, save.bestScore, save.selectedSkin, (best, round, skinId) => {
      save.bestScore = Math.max(save.bestScore, best);
      save.highestRound = Math.max(save.highestRound, round);
      save.selectedSkin = skinId;
      void saveState("cellular_architect_save", save);
    });
    ui.events.on("preview-habitat", (habId) => {
      sfx.unlockAndStartBgm();
      sfx.playSnap();
      scene.previewHabitat(habId);
    });
    ui.events.on("start-game", (habId) => {
      scene.startNewRun(habId);
    });
    ui.events.on("toggle-mute", () => {
      const muted = sfx.toggleMute();
      ui.setMutedLabel(muted);
    });
    ui.events.on("organelle-add", (payload) => {
      sfx.unlockAndStartBgm();
      scene.tryAddOrganelle(payload.id);
    });
    ui.events.on("organelle-locked", () => {
      sfx.unlockAndStartBgm();
      sfx.playLocked();
    });
    ui.events.on("launch-survival", () => {
      scene.launchSurvival();
    });
    ui.events.on("trigger-ability", () => {
      scene.triggerAbility();
    });
    ui.events.on(
      "lab-confirm",
      (choice) => {
        scene.confirmLabChoices(choice);
      }
    );
    ui.events.on("retry-round", () => {
      scene.retryCurrentRound();
    });
    ui.events.on("back-title", () => {
      scene.enterTitle();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#040d12",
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
      scene.setPaused(true);
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      scene.setPaused(false);
    });
    window.game = {
      get state() {
        return {
          screen: scene.phase,
          score: Math.floor(scene.score),
          lives: scene.hp > 0 ? 1 : 0,
          round: scene.round,
          habitat: scene.habitatId,
          energy: Math.round(scene.energy),
          water: Math.round(scene.water),
          health: Math.round(scene.hp),
          timer: Number(scene.timer.toFixed(2)),
          cloneMultiplier: scene.modifiers.cloneMultiplier,
          player: { x: Math.round(scene.cellX), y: Math.round(scene.cellY) },
          placedOrganelles: scene.placed.map((p) => p.id)
        };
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
      startHabitat(habitatId) {
        scene.startNewRun(habitatId ?? "meadow");
      },
      launchSurvival() {
        scene.launchSurvival();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXI4RzJvQy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NvdW5kRW5naW5lLnRzIiwgIi4uL3NyYy9nYW1lL01pY3Jvc2NvcGVTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9iaW9sb2d5LnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3VpL092ZXJsYXlVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kRW5naW5lIH0gZnJvbSAnLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBNaWNyb3Njb3BlU2NlbmUgfSBmcm9tICcuL2dhbWUvTWljcm9zY29wZVNjZW5lJztcbmltcG9ydCB7IE92ZXJsYXlVSSB9IGZyb20gJy4vdWkvT3ZlcmxheVVJJztcbmltcG9ydCB0eXBlIHsgSGFiaXRhdElkLCBPcmdhbmVsbGVJZCwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBoaWdoZXN0Um91bmQ6IDEsXG4gIHVubG9ja2VkU2tpbnM6IFsnZW1lcmFsZF9mbHVvciddLFxuICBzZWxlY3RlZFNraW46ICdlbWVyYWxkX2ZsdW9yJyxcbn07XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IHJhd1NhdmUgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCdjZWxsdWxhcl9hcmNoaXRlY3Rfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gIGNvbnN0IHNhdmU6IFNhdmVEYXRhID0ge1xuICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAuLi4ocmF3U2F2ZSAmJiB0eXBlb2YgcmF3U2F2ZSA9PT0gJ29iamVjdCcgPyByYXdTYXZlIDoge30pLFxuICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmU/LmJlc3RTY29yZSkgPyBOdW1iZXIocmF3U2F2ZS5iZXN0U2NvcmUpIDogMCxcbiAgICBoaWdoZXN0Um91bmQ6IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlPy5oaWdoZXN0Um91bmQpID8gTnVtYmVyKHJhd1NhdmUuaGlnaGVzdFJvdW5kKSA6IDEsXG4gICAgc2VsZWN0ZWRTa2luOiB0eXBlb2YgcmF3U2F2ZT8uc2VsZWN0ZWRTa2luID09PSAnc3RyaW5nJyA/IHJhd1NhdmUuc2VsZWN0ZWRTa2luIDogJ2VtZXJhbGRfZmx1b3InLFxuICB9O1xuXG4gIGNvbnN0IHNmeCA9IG5ldyBTb3VuZEVuZ2luZSgpO1xuICB2b2lkIHNmeC5wcmVsb2FkKCk7XG5cbiAgY29uc3QgdWkgPSBuZXcgT3ZlcmxheVVJKCk7XG4gIHVpLnNldE11dGVkTGFiZWwoc2Z4LmlzTXV0ZWQoKSk7XG4gIHVpLnNldEJlc3RTY29yZShzYXZlLmJlc3RTY29yZSk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgTWljcm9zY29wZVNjZW5lKCk7XG4gIHNjZW5lLmF0dGFjaFNlcnZpY2VzKHVpLCBzZngsIHNhdmUuYmVzdFNjb3JlLCBzYXZlLnNlbGVjdGVkU2tpbiwgKGJlc3QsIHJvdW5kLCBza2luSWQpID0+IHtcbiAgICBzYXZlLmJlc3RTY29yZSA9IE1hdGgubWF4KHNhdmUuYmVzdFNjb3JlLCBiZXN0KTtcbiAgICBzYXZlLmhpZ2hlc3RSb3VuZCA9IE1hdGgubWF4KHNhdmUuaGlnaGVzdFJvdW5kLCByb3VuZCk7XG4gICAgc2F2ZS5zZWxlY3RlZFNraW4gPSBza2luSWQ7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2NlbGx1bGFyX2FyY2hpdGVjdF9zYXZlJywgc2F2ZSk7XG4gIH0pO1xuXG4gIC8vIFdpcmUgVUkgZXZlbnRzIHRvIFNjZW5lXG4gIHVpLmV2ZW50cy5vbigncHJldmlldy1oYWJpdGF0JywgKGhhYklkOiBIYWJpdGF0SWQpID0+IHtcbiAgICBzZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzZngucGxheVNuYXAoKTtcbiAgICBzY2VuZS5wcmV2aWV3SGFiaXRhdChoYWJJZCk7XG4gIH0pO1xuXG4gIHVpLmV2ZW50cy5vbignc3RhcnQtZ2FtZScsIChoYWJJZDogSGFiaXRhdElkKSA9PiB7XG4gICAgc2NlbmUuc3RhcnROZXdSdW4oaGFiSWQpO1xuICB9KTtcblxuICB1aS5ldmVudHMub24oJ3RvZ2dsZS1tdXRlJywgKCkgPT4ge1xuICAgIGNvbnN0IG11dGVkID0gc2Z4LnRvZ2dsZU11dGUoKTtcbiAgICB1aS5zZXRNdXRlZExhYmVsKG11dGVkKTtcbiAgfSk7XG5cbiAgdWkuZXZlbnRzLm9uKCdvcmdhbmVsbGUtYWRkJywgKHBheWxvYWQ6IHsgaWQ6IE9yZ2FuZWxsZUlkIH0pID0+IHtcbiAgICBzZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzY2VuZS50cnlBZGRPcmdhbmVsbGUocGF5bG9hZC5pZCk7XG4gIH0pO1xuXG4gIHVpLmV2ZW50cy5vbignb3JnYW5lbGxlLWxvY2tlZCcsICgpID0+IHtcbiAgICBzZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzZngucGxheUxvY2tlZCgpO1xuICB9KTtcblxuICB1aS5ldmVudHMub24oJ2xhdW5jaC1zdXJ2aXZhbCcsICgpID0+IHtcbiAgICBzY2VuZS5sYXVuY2hTdXJ2aXZhbCgpO1xuICB9KTtcblxuICB1aS5ldmVudHMub24oJ3RyaWdnZXItYWJpbGl0eScsICgpID0+IHtcbiAgICBzY2VuZS50cmlnZ2VyQWJpbGl0eSgpO1xuICB9KTtcblxuICB1aS5ldmVudHMub24oXG4gICAgJ2xhYi1jb25maXJtJyxcbiAgICAoY2hvaWNlOiB7IG11dGF0aW9uSWQ6IHN0cmluZyB8IG51bGw7IGNsb25lQm9udXM6IG51bWJlcjsgc2tpbklkOiBzdHJpbmcgfCBudWxsIH0pID0+IHtcbiAgICAgIHNjZW5lLmNvbmZpcm1MYWJDaG9pY2VzKGNob2ljZSk7XG4gICAgfVxuICApO1xuXG4gIHVpLmV2ZW50cy5vbigncmV0cnktcm91bmQnLCAoKSA9PiB7XG4gICAgc2NlbmUucmV0cnlDdXJyZW50Um91bmQoKTtcbiAgfSk7XG5cbiAgdWkuZXZlbnRzLm9uKCdiYWNrLXRpdGxlJywgKCkgPT4ge1xuICAgIHNjZW5lLmVudGVyVGl0bGUoKTtcbiAgfSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDQwZDEyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gIH0pO1xuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzY2VuZS5waGFzZSxcbiAgICAgICAgc2NvcmU6IE1hdGguZmxvb3Ioc2NlbmUuc2NvcmUpLFxuICAgICAgICBsaXZlczogc2NlbmUuaHAgPiAwID8gMSA6IDAsXG4gICAgICAgIHJvdW5kOiBzY2VuZS5yb3VuZCxcbiAgICAgICAgaGFiaXRhdDogc2NlbmUuaGFiaXRhdElkLFxuICAgICAgICBlbmVyZ3k6IE1hdGgucm91bmQoc2NlbmUuZW5lcmd5KSxcbiAgICAgICAgd2F0ZXI6IE1hdGgucm91bmQoc2NlbmUud2F0ZXIpLFxuICAgICAgICBoZWFsdGg6IE1hdGgucm91bmQoc2NlbmUuaHApLFxuICAgICAgICB0aW1lcjogTnVtYmVyKHNjZW5lLnRpbWVyLnRvRml4ZWQoMikpLFxuICAgICAgICBjbG9uZU11bHRpcGxpZXI6IHNjZW5lLm1vZGlmaWVycy5jbG9uZU11bHRpcGxpZXIsXG4gICAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHNjZW5lLmNlbGxYKSwgeTogTWF0aC5yb3VuZChzY2VuZS5jZWxsWSkgfSxcbiAgICAgICAgcGxhY2VkT3JnYW5lbGxlczogc2NlbmUucGxhY2VkLm1hcCgocCkgPT4gcC5pZCksXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgc2NlbmUuc2ltKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRIYWJpdGF0KGhhYml0YXRJZD86IEhhYml0YXRJZCkge1xuICAgICAgc2NlbmUuc3RhcnROZXdSdW4oaGFiaXRhdElkID8/ICdtZWFkb3cnKTtcbiAgICB9LFxuICAgIGxhdW5jaFN1cnZpdmFsKCkge1xuICAgICAgc2NlbmUubGF1bmNoU3Vydml2YWwoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgaGVhcnRiZWF0QWNjID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjZWxsdWxhcl9hcmNoaXRlY3RfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX21pY3Jvc2NvcGUubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgcHVibGljIHBsYXlTbmFwKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghcykgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNTIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuMDkpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE0KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qocy5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlSZW1vdmUoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFzKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNDAsIG5vdyArIDAuMSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTIpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChzLm91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMyk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxvY2tlZCgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDUsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMTUsIG5vdyArIDAuMDYpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTQpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChzLm91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUhhcnZlc3QoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFzKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgZnJlcXMgPSBbNjYwLCA5OTBdO1xuICAgIGZyZXFzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IHMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgbm93ICsgaSAqIDAuMDQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGYgKiAxLjE4LCBub3cgKyBpICogMC4wNCArIDAuMTEpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTMsIG5vdyArIGkgKiAwLjA0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpICogMC4wNCArIDAuMTUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qocy5vdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIGkgKiAwLjA0KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGkgKiAwLjA0ICsgMC4xNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVdhdGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghcykgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3NjAsIG5vdyArIDAuMTIpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE1LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qocy5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMTYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlQdWxzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyODAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkwLCBub3cgKyAwLjI4KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qocy5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMzIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlFbmVteVBvcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQ4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTYwLCBub3cgKyAwLjA5KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHMub3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RGFtYWdlKCk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghcykgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTgsIG5vdyArIDAuMik7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjIpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChzLm91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4yMyk7XG4gIH1cblxuICBwdWJsaWMgcGxheVZpY3RvcnkoKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFzKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNDQwLCA1NTQuMzcsIDY1OS4yNSwgODgwXTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IHMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wODtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUobiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzYpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qocy5vdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMzgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFszMzAsIDI5My42NiwgMjIwXTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IHMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjE2O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShuLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zNSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChzLm91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zOCk7XG4gICAgfSk7XG4gIH1cblxuICAvKipcbiAgICogSGVhcnRiZWF0IHNvdW5kIHF1aWNrZW5zIGFzIHRoZSBlbnZpcm9ubWVudCBiZWNvbWVzIGhvc3RpbGUgb3IgZW5lcmd5L3dhdGVyIGRyb3BzLlxuICAgKiBzdHJlc3MgaW4gWzAsIDFdXG4gICAqL1xuICBwdWJsaWMgdXBkYXRlSGVhcnRiZWF0KGR0OiBudW1iZXIsIHN0cmVzczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHN0cmVzcyA8PSAwLjEyKSB7XG4gICAgICB0aGlzLmhlYXJ0YmVhdEFjYyA9IDA7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCBzdHJlc3MpKTtcbiAgICBjb25zdCBicG0gPSA2NCArIGNsYW1wZWQgKiA5MjsgLy8gNjQgQlBNIHVwIHRvIDE1NiBCUE1cbiAgICBjb25zdCBpbnRlcnZhbCA9IDYwIC8gYnBtO1xuICAgIHRoaXMuaGVhcnRiZWF0QWNjICs9IGR0O1xuICAgIGlmICh0aGlzLmhlYXJ0YmVhdEFjYyA+PSBpbnRlcnZhbCkge1xuICAgICAgdGhpcy5oZWFydGJlYXRBY2MgLT0gaW50ZXJ2YWw7XG4gICAgICB0aGlzLnBsYXlIZWFydGJlYXRUaHVtcCgwLjEgKyBjbGFtcGVkICogMC4xOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5SGVhcnRiZWF0VGh1bXAodm9sOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIXMpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBzLmN0eC5jdXJyZW50VGltZTtcbiAgICAvLyBMdWItZHViIGRvdWJsZSB0aHVtcFxuICAgIGNvbnN0IGJlYXRzID0gW1xuICAgICAgeyBkZWxheTogMCwgZnJlcTogNjgsIGdhaW46IHZvbCB9LFxuICAgICAgeyBkZWxheTogMC4xMywgZnJlcTogNTYsIGdhaW46IHZvbCAqIDAuNzIgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgYiBvZiBiZWF0cykge1xuICAgICAgY29uc3Qgb3NjID0gcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiLmZyZXEsIG5vdyArIGIuZGVsYXkpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDM0LCBub3cgKyBiLmRlbGF5ICsgMC4xKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShiLmdhaW4sIG5vdyArIGIuZGVsYXkpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGIuZGVsYXkgKyAwLjEyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHMub3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBiLmRlbGF5KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGIuZGVsYXkgKyAwLjEzKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBIQUJJVEFUUyxcbiAgSEFCSVRBVF9PUkRFUixcbiAgTVVUQVRJT05TLFxuICBPUkdBTkVMTEVfTUFQLFxuICBjb21wdXRlQ2VsbFN0YXRzLFxuICBjcmVhdGVEZWZhdWx0TW9kaWZpZXJzLFxuICBnZXRTa2luQnlJZCxcbn0gZnJvbSAnLi4vZGF0YS9iaW9sb2d5JztcbmltcG9ydCB0eXBlIHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5pbXBvcnQgdHlwZSB7IE92ZXJsYXlVSSB9IGZyb20gJy4uL3VpL092ZXJsYXlVSSc7XG5pbXBvcnQgdHlwZSB7XG4gIENlbGxTdGF0cyxcbiAgR2FtZVBoYXNlLFxuICBIYWJpdGF0SWQsXG4gIE9yZ2FuZWxsZUlkLFxuICBQbGFjZWRPcmdhbmVsbGUsXG4gIFJ1bk1vZGlmaWVycyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUmVzb3VyY2VOb2RlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGtpbmQ6ICdlbmVyZ3knIHwgJ3dhdGVyJztcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdmFsdWU6IG51bWJlcjtcbiAgcHVsc2VQaGFzZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQYXRob2dlbk5vZGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAga2luZDogJ3BoYWdlJyB8ICdhbW9lYmEnIHwgJ2JhY3Rlcml1bSc7XG4gIGhwOiBudW1iZXI7XG4gIG1heEhwOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGRhbWFnZTogbnVtYmVyO1xuICBhdHRhY2tDZDogbnVtYmVyO1xuICBrbm9ja1Z4OiBudW1iZXI7XG4gIGtub2NrVnk6IG51bWJlcjtcbiAgd29iYmxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUaGVybWFsRmxhcmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICB3YXJtdXA6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgYWN0aXZlOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdUZXh0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5jb25zdCBTTE9UX09GRlNFVFM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXG4gIHsgeDogMCwgeTogMCB9LFxuICB7IHg6IC00NiwgeTogLTI2IH0sXG4gIHsgeDogNDYsIHk6IC0yNCB9LFxuICB7IHg6IC00NCwgeTogMzAgfSxcbiAgeyB4OiA0NCwgeTogMjggfSxcbiAgeyB4OiAwLCB5OiAtNTAgfSxcbiAgeyB4OiAwLCB5OiA1MCB9LFxuICB7IHg6IC02NCwgeTogMiB9LFxuICB7IHg6IDY0LCB5OiAyIH0sXG5dO1xuXG5leHBvcnQgY2xhc3MgTWljcm9zY29wZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwdWJsaWMgaGFiaXRhdElkOiBIYWJpdGF0SWQgPSAnbWVhZG93JztcbiAgcHVibGljIHJvdW5kID0gMTtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGJlc3RTY29yZSA9IDA7XG4gIHB1YmxpYyBtb2RpZmllcnM6IFJ1bk1vZGlmaWVycyA9IGNyZWF0ZURlZmF1bHRNb2RpZmllcnMoKTtcbiAgcHVibGljIHBsYWNlZDogUGxhY2VkT3JnYW5lbGxlW10gPSBbXTtcblxuICAvLyBTdXJ2aXZhbCB2aXRhbHNcbiAgcHVibGljIGVuZXJneSA9IDEwMDtcbiAgcHVibGljIHdhdGVyID0gMTAwO1xuICBwdWJsaWMgaHAgPSAxMDA7XG4gIHB1YmxpYyBzdGF0czogQ2VsbFN0YXRzID0gY29tcHV0ZUNlbGxTdGF0cygnbWVhZG93JywgW10sIHRoaXMubW9kaWZpZXJzKTtcbiAgcHVibGljIHRpbWVyID0gNDU7XG4gIHB1YmxpYyBhYmlsaXR5Q29vbGRvd24gPSAwO1xuICBwdWJsaWMgYWJpbGl0eU1heENvb2xkb3duID0gNC41O1xuICBwdWJsaWMgZGFzaFRpbWVyID0gMDtcblxuICAvLyBQbGF5ZXIgY2VsbCB3b3JsZCBwb3NpdGlvblxuICBwdWJsaWMgY2VsbFggPSA2NDA7XG4gIHB1YmxpYyBjZWxsWSA9IDM2MDtcbiAgcHVibGljIGNlbGxWeCA9IDA7XG4gIHB1YmxpYyBjZWxsVnkgPSAwO1xuICBwdWJsaWMgY2VsbEFuZ2xlID0gMDtcblxuICBwcml2YXRlIHVpITogT3ZlcmxheVVJO1xuICBwcml2YXRlIHNmeCE6IFNvdW5kRW5naW5lO1xuICBwcml2YXRlIG9uU2F2ZUJlc3QhOiAoYmVzdDogbnVtYmVyLCByb3VuZDogbnVtYmVyLCBza2luSWQ6IHN0cmluZykgPT4gdm9pZDtcblxuICAvLyBEaXNwbGF5IGxheWVyc1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHJldGljbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGF6YXJkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNlbGxFbnZlbG9wZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvcmdhbmVsbGVTcHJpdGVzOiBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+ID0gbmV3IE1hcCgpO1xuXG4gIC8vIFNpbXVsYXRpb24gZW50aXRpZXNcbiAgcHJpdmF0ZSByZXNvdXJjZXM6IFJlc291cmNlTm9kZVtdID0gW107XG4gIHByaXZhdGUgcGF0aG9nZW5zOiBQYXRob2dlbk5vZGVbXSA9IFtdO1xuICBwcml2YXRlIGZsYXJlczogVGhlcm1hbEZsYXJlW10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByOiBudW1iZXI7IG1heFI6IG51bWJlcjsgY29sb3I6IG51bWJlcjsgYWxwaGE6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIGJlYW1zOiBBcnJheTx7IHgxOiBudW1iZXI7IHkxOiBudW1iZXI7IHgyOiBudW1iZXI7IHkyOiBudW1iZXI7IGNvbG9yOiBudW1iZXI7IGxpZmU6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHBvcHVwczogRmxvYXRpbmdUZXh0W10gPSBbXTtcblxuICAvLyBUaW1lcnMgJiBmZWVkYmFja1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHJlc291cmNlU3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgcGF0aG9nZW5TcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaGlmdFN0YXRlOiB7IGFjdGl2ZTogYm9vbGVhbjsgcmVtYWluaW5nOiBudW1iZXI7IGNvdW50OiBudW1iZXI7IGJhbm5lcjogc3RyaW5nIHwgbnVsbCB9ID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgcmVtYWluaW5nOiAwLFxuICAgIGNvdW50OiAwLFxuICAgIGJhbm5lcjogbnVsbCxcbiAgfTtcbiAgcHJpdmF0ZSB3aWdnbGVUaW1lciA9IDA7XG4gIHByaXZhdGUgZ2xvd0RpbVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBlbmd1bGZSaXBwbGVUaW1lciA9IDA7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1BY2N1bXVsYXRvciA9IDA7XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUgd2FzZD86IHsgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTsgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTsgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTsgRDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTsgU1BBQ0U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXkgfTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93biA9IGZhbHNlO1xuICBwcml2YXRlIHBvaW50ZXJYID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDA7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGRyYWdPdmVySGFuZGxlcj86IChlOiBEcmFnRXZlbnQpID0+IHZvaWQ7XG4gIHByaXZhdGUgZHJvcEhhbmRsZXI/OiAoZTogRHJhZ0V2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWljcm9zY29wZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRhY2hTZXJ2aWNlcyhcbiAgICB1aTogT3ZlcmxheVVJLFxuICAgIHNmeDogU291bmRFbmdpbmUsXG4gICAgYmVzdFNjb3JlOiBudW1iZXIsXG4gICAgc2tpbklkOiBzdHJpbmcsXG4gICAgb25TYXZlQmVzdDogKGJlc3Q6IG51bWJlciwgcm91bmQ6IG51bWJlciwgc2tpbklkOiBzdHJpbmcpID0+IHZvaWRcbiAgKTogdm9pZCB7XG4gICAgdGhpcy51aSA9IHVpO1xuICAgIHRoaXMuc2Z4ID0gc2Z4O1xuICAgIHRoaXMuYmVzdFNjb3JlID0gYmVzdFNjb3JlO1xuICAgIHRoaXMubW9kaWZpZXJzLnNraW5JZCA9IHNraW5JZDtcbiAgICB0aGlzLm9uU2F2ZUJlc3QgPSBvblNhdmVCZXN0O1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19tZWFkb3cnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX21lYWRvdy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2Jsb29kc3RyZWFtJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ19ibG9vZHN0cmVhbS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3ZlbnQnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX3ZlbnQucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29yZ19jaGxvcm9wbGFzdCcsICdhc3NldHMvc3ByaXRlcy9vcmdfY2hsb3JvcGxhc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvcmdfbnVjbGV1cycsICdhc3NldHMvc3ByaXRlcy9vcmdfbnVjbGV1cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29yZ19taXRvY2hvbmRyaW9uJywgJ2Fzc2V0cy9zcHJpdGVzL29yZ19taXRvY2hvbmRyaW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3JnX3ZhY3VvbGUnLCAnYXNzZXRzL3Nwcml0ZXMvb3JnX3ZhY3VvbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvcmdfbHlzb3NvbWUnLCAnYXNzZXRzL3Nwcml0ZXMvb3JnX2x5c29zb21lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3JnX251Y2xlb2lkJywgJ2Fzc2V0cy9zcHJpdGVzL29yZ19udWNsZW9pZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29yZ19yaWJvc29tZScsICdhc3NldHMvc3ByaXRlcy9vcmdfcmlib3NvbWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvcmdfY2hlbW9fdmVudCcsICdhc3NldHMvc3ByaXRlcy9vcmdfY2hlbW9fdmVudC5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5lbXlfcGhhZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvZW5lbXlfcGhhZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbmVteV9hbW9lYmEnLCAnYXNzZXRzL3Nwcml0ZXMvZW5lbXlfYW1vZWJhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5lbXlfYmFjdGVyaXVtJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZW15X2JhY3Rlcml1bS5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnaXRlbV9udXRyaWVudCcsICdhc3NldHMvc3ByaXRlcy9pdGVtX251dHJpZW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaXRlbV93YXRlcicsICdhc3NldHMvc3ByaXRlcy9pdGVtX3dhdGVyLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgdGhpcy5jZWxsWCA9IHcgKiAwLjU7XG4gICAgdGhpcy5jZWxsWSA9IGggKiAwLjU7XG5cbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdywgaCwgSEFCSVRBVFNbdGhpcy5oYWJpdGF0SWRdLmJnS2V5KS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGludCgweGI4ZGNlMCk7XG5cbiAgICB0aGlzLnJldGljbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuaGF6YXJkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmNlbGxFbnZlbG9wZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuXG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuICAgIHRoaXMuYmluZENhbnZhc0Ryb3AoKTtcbiAgICB0aGlzLmRyYXdSZXRpY2xlKHcsIGgpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBjb25zdCBudyA9IGdhbWVTaXplLndpZHRoO1xuICAgICAgY29uc3QgbmggPSBnYW1lU2l6ZS5oZWlnaHQ7XG4gICAgICBpZiAodGhpcy5iZ1RpbGUpIHRoaXMuYmdUaWxlLnNldFNpemUobncsIG5oKTtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnIHx8IHRoaXMucGhhc2UgPT09ICdidWlsZCcpIHtcbiAgICAgICAgdGhpcy5jZWxsWCA9IG53ICogMC41O1xuICAgICAgICB0aGlzLmNlbGxZID0gbmggKiAodGhpcy5waGFzZSA9PT0gJ2J1aWxkJyA/IDAuNDQgOiAwLjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jZWxsWCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2VsbFgsIDkwLCBudyAtIDkwKTtcbiAgICAgICAgdGhpcy5jZWxsWSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2VsbFksIDkwLCBuaCAtIDkwKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhd1JldGljbGUobncsIG5oKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgaWYgKHRoaXMuZHJhZ092ZXJIYW5kbGVyKSB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCB0aGlzLmRyYWdPdmVySGFuZGxlcik7XG4gICAgICBpZiAodGhpcy5kcm9wSGFuZGxlcikgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Ryb3AnLCB0aGlzLmRyb3BIYW5kbGVyKTtcbiAgICB9KTtcblxuICAgIC8vIFBvcHVsYXRlIHNob3djYXNlIGNlbGwgZm9yIFRpdGxlIHNjcmVlblxuICAgIHRoaXMubG9hZERlZmF1bHRCdWlsZEZvckhhYml0YXQodGhpcy5oYWJpdGF0SWQpO1xuICAgIHRoaXMuZW50ZXJUaXRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLndhc2QgPSB7XG4gICAgICAgIFc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgQTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIEQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgU1BBQ0U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICB9O1xuICAgICAgdGhpcy53YXNkLlNQQUNFLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYXlpbmcnKSB0aGlzLnRyaWdnZXJBYmlsaXR5KCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMucG9pbnRlckRvd24gPSB0cnVlO1xuICAgICAgdGhpcy5wb2ludGVyWCA9IHAueDtcbiAgICAgIHRoaXMucG9pbnRlclkgPSBwLnk7XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYnVpbGQnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlQnVpbGRDYW52YXNDbGljayhwLngsIHAueSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmhhbmRsZVN1cnZpdmFsUG9pbnRlclRhcChwLngsIHAueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyWCA9IHAueDtcbiAgICAgIHRoaXMucG9pbnRlclkgPSBwLnk7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYXlpbmcnICYmIEhBQklUQVRTW3RoaXMuaGFiaXRhdElkXS5jZWxsVHlwZSA9PT0gJ3BsYW50Jykge1xuICAgICAgICB0aGlzLmF0dHJhY3RSZXNvdXJjZXNOZWFyKHAueCwgcC55LCAxMTApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ2FudmFzRHJvcCgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdPdmVySGFuZGxlciA9IChlOiBEcmFnRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYnVpbGQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuZHJvcEhhbmRsZXIgPSAoZTogRHJhZ0V2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkJykgcmV0dXJuO1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29uc3Qgb3JnSWQgPSBlLmRhdGFUcmFuc2Zlcj8uZ2V0RGF0YSgndGV4dC9wbGFpbicpIGFzIE9yZ2FuZWxsZUlkIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKCFvcmdJZCB8fCAhT1JHQU5FTExFX01BUFtvcmdJZF0pIHJldHVybjtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmdhbWUuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgZHJvcFggPSBlLmNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgICBjb25zdCBkcm9wWSA9IGUuY2xpZW50WSAtIHJlY3QudG9wO1xuICAgICAgdGhpcy50cnlBZGRPcmdhbmVsbGUob3JnSWQsIGRyb3BYIC0gdGhpcy5jZWxsWCwgZHJvcFkgLSB0aGlzLmNlbGxZKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdkcmFnb3ZlcicsIHRoaXMuZHJhZ092ZXJIYW5kbGVyKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignZHJvcCcsIHRoaXMuZHJvcEhhbmRsZXIpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gUFVCTElDIFNUQVRFIFRSQU5TSVRJT05TID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIGVudGVyVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclN1cnZpdmFsRW50aXRpZXMoKTtcbiAgICB0aGlzLnBoYXNlID0gJ3RpdGxlJztcbiAgICB0aGlzLmNlbGxYID0gdGhpcy5zY2FsZS53aWR0aCAqIDAuNTtcbiAgICB0aGlzLmNlbGxZID0gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjU7XG4gICAgdGhpcy51aS5zZXRCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgIHRoaXMudWkuc2V0UGhhc2UoJ3RpdGxlJyk7XG4gIH1cblxuICBwdWJsaWMgcHJldmlld0hhYml0YXQoaGFiSWQ6IEhhYml0YXRJZCk6IHZvaWQge1xuICAgIHRoaXMuaGFiaXRhdElkID0gaGFiSWQ7XG4gICAgaWYgKHRoaXMuYmdUaWxlKSB0aGlzLmJnVGlsZS5zZXRUZXh0dXJlKEhBQklUQVRTW2hhYklkXS5iZ0tleSk7XG4gICAgdGhpcy5sb2FkRGVmYXVsdEJ1aWxkRm9ySGFiaXRhdChoYWJJZCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdSdW4oc3RhcnRIYWJpdGF0OiBIYWJpdGF0SWQpOiB2b2lkIHtcbiAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubW9kaWZpZXJzID0gY3JlYXRlRGVmYXVsdE1vZGlmaWVycyh0aGlzLm1vZGlmaWVycy5za2luSWQpO1xuICAgIHRoaXMuZW50ZXJCdWlsZFBoYXNlKHN0YXJ0SGFiaXRhdCk7XG4gIH1cblxuICBwdWJsaWMgZW50ZXJCdWlsZFBoYXNlKGhhYklkOiBIYWJpdGF0SWQpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyU3Vydml2YWxFbnRpdGllcygpO1xuICAgIHRoaXMuaGFiaXRhdElkID0gaGFiSWQ7XG4gICAgdGhpcy5waGFzZSA9ICdidWlsZCc7XG4gICAgaWYgKHRoaXMuYmdUaWxlKSB0aGlzLmJnVGlsZS5zZXRUZXh0dXJlKEhBQklUQVRTW2hhYklkXS5iZ0tleSk7XG4gICAgdGhpcy5jZWxsWCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjU7XG4gICAgdGhpcy5jZWxsWSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NDtcbiAgICB0aGlzLmNlbGxWeCA9IDA7XG4gICAgdGhpcy5jZWxsVnkgPSAwO1xuICAgIHRoaXMud2lnZ2xlVGltZXIgPSAwO1xuICAgIHRoaXMuZ2xvd0RpbVRpbWVyID0gMDtcblxuICAgIHRoaXMubG9hZERlZmF1bHRCdWlsZEZvckhhYml0YXQoaGFiSWQpO1xuICAgIHRoaXMudWkuc2V0UGhhc2UoJ2J1aWxkJyk7XG4gICAgdGhpcy5yZWZyZXNoQnVpbGRVSSgpO1xuICB9XG5cbiAgcHVibGljIGdldE1heFNsb3RzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIDUgKyBNYXRoLm1pbigzLCB0aGlzLnJvdW5kIC0gMSkgKyB0aGlzLm1vZGlmaWVycy5leHRyYVNsb3RzO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkRGVmYXVsdEJ1aWxkRm9ySGFiaXRhdChoYWJJZDogSGFiaXRhdElkKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhck9yZ2FuZWxsZVNwcml0ZXMoKTtcbiAgICB0aGlzLnBsYWNlZCA9IFtdO1xuICAgIGNvbnN0IGRlZmF1bHRzID0gSEFCSVRBVFNbaGFiSWRdLmRlZmF1bHRPcmdhbmVsbGVzO1xuICAgIGRlZmF1bHRzLmZvckVhY2goKGlkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNsb3QgPSBTTE9UX09GRlNFVFNbaWR4XSA/PyB7IHg6IDAsIHk6IDAgfTtcbiAgICAgIHRoaXMucGxhY2VkLnB1c2goe1xuICAgICAgICB1aWQ6IGAke2lkfV8ke2lkeH1fJHtEYXRlLm5vdygpfWAsXG4gICAgICAgIGlkLFxuICAgICAgICBvZmZzZXRYOiBzbG90LngsXG4gICAgICAgIG9mZnNldFk6IHNsb3QueSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICAgIHRoaXMucmVidWlsZE9yZ2FuZWxsZVNwcml0ZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cnlBZGRPcmdhbmVsbGUoaWQ6IE9yZ2FuZWxsZUlkLCBjdXN0b21PZmZzZXRYPzogbnVtYmVyLCBjdXN0b21PZmZzZXRZPzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdidWlsZCcpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBoYWIgPSBIQUJJVEFUU1t0aGlzLmhhYml0YXRJZF07XG4gICAgY29uc3QgZGVmID0gT1JHQU5FTExFX01BUFtpZF07XG4gICAgaWYgKCFkZWYgfHwgIWRlZi5hbGxvd2VkQ2VsbFR5cGVzLmluY2x1ZGVzKGhhYi5jZWxsVHlwZSkpIHtcbiAgICAgIHRoaXMuc2Z4LnBsYXlMb2NrZWQoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBtYXhTbG90cyA9IHRoaXMuZ2V0TWF4U2xvdHMoKTtcbiAgICBpZiAodGhpcy5wbGFjZWQubGVuZ3RoID49IG1heFNsb3RzKSB7XG4gICAgICB0aGlzLnNmeC5wbGF5TG9ja2VkKCk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAodGhpcy5jZWxsWCwgdGhpcy5jZWxsWSAtIDk1LCAnTWF4IFNsb3RzIFJlYWNoZWQnLCAnI2ZmYmU0ZicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGV4aXN0aW5nQ291bnQgPSB0aGlzLnBsYWNlZC5maWx0ZXIoKHApID0+IHAuaWQgPT09IGlkKS5sZW5ndGg7XG4gICAgaWYgKGV4aXN0aW5nQ291bnQgPj0gZGVmLm1heENvdW50KSB7XG4gICAgICB0aGlzLnNmeC5wbGF5TG9ja2VkKCk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAodGhpcy5jZWxsWCwgdGhpcy5jZWxsWSAtIDk1LCBgTWF4ICR7ZGVmLm1heENvdW50fSAke2RlZi5uYW1lfWAsICcjZmZiZTRmJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgbGV0IG94ID0gMDtcbiAgICBsZXQgb3kgPSAwO1xuICAgIGlmIChjdXN0b21PZmZzZXRYICE9PSB1bmRlZmluZWQgJiYgY3VzdG9tT2Zmc2V0WSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChjdXN0b21PZmZzZXRYLCBjdXN0b21PZmZzZXRZKTtcbiAgICAgIGNvbnN0IGNsYW1wZWREaXN0ID0gTWF0aC5taW4oZGlzdCwgNjgpO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihjdXN0b21PZmZzZXRZLCBjdXN0b21PZmZzZXRYKTtcbiAgICAgIG94ID0gTWF0aC5jb3MoYW5nKSAqIGNsYW1wZWREaXN0O1xuICAgICAgb3kgPSBNYXRoLnNpbihhbmcpICogY2xhbXBlZERpc3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFBpY2sgZmlyc3QgdW5vY2N1cGllZCBzbG90IG9mZnNldFxuICAgICAgY29uc3QgdXNlZCA9IHRoaXMucGxhY2VkLmZpbHRlcigocCkgPT4gIU9SR0FORUxMRV9NQVBbcC5pZF0uaXNFbnZlbG9wZSk7XG4gICAgICBjb25zdCBzbG90ID0gU0xPVF9PRkZTRVRTW3VzZWQubGVuZ3RoICUgU0xPVF9PRkZTRVRTLmxlbmd0aF07XG4gICAgICBveCA9IHNsb3QueDtcbiAgICAgIG95ID0gc2xvdC55O1xuICAgIH1cblxuICAgIHRoaXMucGxhY2VkLnB1c2goe1xuICAgICAgdWlkOiBgJHtpZH1fJHtNYXRoLnJhbmRvbSgpLnRvU3RyaW5nKDM2KS5zbGljZSgyLCA4KX1gLFxuICAgICAgaWQsXG4gICAgICBvZmZzZXRYOiBveCxcbiAgICAgIG9mZnNldFk6IG95LFxuICAgIH0pO1xuXG4gICAgdGhpcy5zZngucGxheVNuYXAoKTtcbiAgICB0aGlzLnJlYnVpbGRPcmdhbmVsbGVTcHJpdGVzKCk7XG4gICAgdGhpcy5yZWZyZXNoQnVpbGRVSSgpO1xuICAgIHRoaXMuc3Bhd25Qb3B1cCh0aGlzLmNlbGxYICsgb3gsIHRoaXMuY2VsbFkgKyBveSAtIDI0LCBgKyR7ZGVmLm5hbWV9YCwgZGVmLmNvbG9yKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQnVpbGRDYW52YXNDbGljayhweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ2hlY2sgaWYgcGxheWVyIGNsaWNrZWQgYW4gZXhpc3RpbmcgcGxhY2VkIGN5dG9wbGFzbWljIG9yZ2FuZWxsZSB0byByZW1vdmUgaXRcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wbGFjZWQubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBsYWNlZFtpXTtcbiAgICAgIGNvbnN0IGRlZiA9IE9SR0FORUxMRV9NQVBbcC5pZF07XG4gICAgICBpZiAoZGVmLmlzRW52ZWxvcGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmNlbGxYICsgcC5vZmZzZXRYO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLmNlbGxZICsgcC5vZmZzZXRZO1xuICAgICAgaWYgKE1hdGguaHlwb3QocHggLSBzeCwgcHkgLSBzeSkgPCAyOCkge1xuICAgICAgICB0aGlzLnBsYWNlZC5zcGxpY2UoaSwgMSk7XG4gICAgICAgIHRoaXMuc2Z4LnBsYXlSZW1vdmUoKTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkT3JnYW5lbGxlU3ByaXRlcygpO1xuICAgICAgICB0aGlzLnJlZnJlc2hCdWlsZFVJKCk7XG4gICAgICAgIHRoaXMuc3Bhd25Qb3B1cChzeCwgc3kgLSAxNiwgYFJlbW92ZWQgJHtkZWYubmFtZX1gLCAnI2ZmOWViMCcpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoQnVpbGRVSSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRzID0gY29tcHV0ZUNlbGxTdGF0cyh0aGlzLmhhYml0YXRJZCwgdGhpcy5wbGFjZWQsIHRoaXMubW9kaWZpZXJzKTtcbiAgICB0aGlzLnVpLnJlbmRlckJ1aWxkUGhhc2UodGhpcy5oYWJpdGF0SWQsIHRoaXMucm91bmQsIHRoaXMucGxhY2VkLCB0aGlzLmdldE1heFNsb3RzKCksIHRoaXMubW9kaWZpZXJzKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hTdXJ2aXZhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuY2xlYXJTdXJ2aXZhbEVudGl0aWVzKCk7XG4gICAgdGhpcy5waGFzZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRzID0gY29tcHV0ZUNlbGxTdGF0cyh0aGlzLmhhYml0YXRJZCwgdGhpcy5wbGFjZWQsIHRoaXMubW9kaWZpZXJzKTtcbiAgICB0aGlzLmVuZXJneSA9IHRoaXMuc3RhdHMubWF4RW5lcmd5O1xuICAgIHRoaXMud2F0ZXIgPSB0aGlzLnN0YXRzLm1heFdhdGVyO1xuICAgIHRoaXMuaHAgPSB0aGlzLnN0YXRzLm1heEhwO1xuICAgIHRoaXMudGltZXIgPSA0NTtcbiAgICB0aGlzLmFiaWxpdHlDb29sZG93biA9IDA7XG4gICAgdGhpcy5kYXNoVGltZXIgPSAwO1xuICAgIHRoaXMucmVzb3VyY2VTcGF3blRpbWVyID0gMC42O1xuICAgIHRoaXMucGF0aG9nZW5TcGF3blRpbWVyID0gMi4wO1xuICAgIHRoaXMuc2hpZnRTdGF0ZSA9IHsgYWN0aXZlOiBmYWxzZSwgcmVtYWluaW5nOiAwLCBjb3VudDogMCwgYmFubmVyOiBudWxsIH07XG4gICAgdGhpcy5jZWxsWCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjU7XG4gICAgdGhpcy5jZWxsWSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41O1xuICAgIHRoaXMuY2VsbFZ4ID0gMDtcbiAgICB0aGlzLmNlbGxWeSA9IDA7XG5cbiAgICB0aGlzLnVpLnNldFBoYXNlKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5zZngucGxheVB1bHNlKCk7XG5cbiAgICAvLyBTcGF3biBpbml0aWFsIHJlc291cmNlcyBzbyB0aGUgZmllbGQgaW1tZWRpYXRlbHkgZmVlbHMgYWxpdmVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgdGhpcy5zcGF3blJlc291cmNlKGkgJSAyID09PSAwID8gJ2VuZXJneScgOiAnd2F0ZXInKTtcbiAgICB9XG4gICAgdGhpcy5wdXNoSHVkU25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQWJpbGl0eSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWJpbGl0eUNvb2xkb3duID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGhhYiA9IEhBQklUQVRTW3RoaXMuaGFiaXRhdElkXTtcbiAgICB0aGlzLnNmeC5wbGF5UHVsc2UoKTtcblxuICAgIGlmIChoYWIuY2VsbFR5cGUgPT09ICdwbGFudCcpIHtcbiAgICAgIC8vIFR1cmdvciBQdWxzZTogc2hvY2t3YXZlIHJlcGVscyBwYXRob2dlbnMgKyBwdWxscyBuZWFyYnkgc3VubGlnaHQvd2F0ZXIgKyByZXN0b3JlcyBzbWFsbCB3YXRlclxuICAgICAgdGhpcy5hYmlsaXR5TWF4Q29vbGRvd24gPSA0LjI7XG4gICAgICB0aGlzLmFiaWxpdHlDb29sZG93biA9IHRoaXMuYWJpbGl0eU1heENvb2xkb3duO1xuICAgICAgY29uc3QgcmFkaXVzID0gMjEwICogdGhpcy5tb2RpZmllcnMuYWJpbGl0eVBvd2VyTXVsdDtcbiAgICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHsgeDogdGhpcy5jZWxsWCwgeTogdGhpcy5jZWxsWSwgcjogNDAsIG1heFI6IHJhZGl1cywgY29sb3I6IDB4MzRmNWE4LCBhbHBoYTogMC45NSB9KTtcbiAgICAgIHRoaXMucmVwZWxBbmREYW1hZ2VQYXRob2dlbnMocmFkaXVzLCAzNSAqIHRoaXMubW9kaWZpZXJzLmFiaWxpdHlQb3dlck11bHQsIDM0MCk7XG4gICAgICB0aGlzLmF0dHJhY3RSZXNvdXJjZXNOZWFyKHRoaXMuY2VsbFgsIHRoaXMuY2VsbFksIHJhZGl1cyAqIDEuMjUpO1xuICAgICAgdGhpcy53YXRlciA9IE1hdGgubWluKHRoaXMuc3RhdHMubWF4V2F0ZXIsIHRoaXMud2F0ZXIgKyAxMCk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAodGhpcy5jZWxsWCwgdGhpcy5jZWxsWSAtIDc1LCAnVFVSR09SIFBVTFNFIScsICcjMzRmNWE4Jyk7XG4gICAgfSBlbHNlIGlmIChoYWIuY2VsbFR5cGUgPT09ICdhbmltYWwnKSB7XG4gICAgICAvLyBMeXNvc29tZSBCdXJzdDogaGlnaCBkYW1hZ2UgZGlnZXN0aXZlIGVuenltZSBibGFzdFxuICAgICAgdGhpcy5hYmlsaXR5TWF4Q29vbGRvd24gPSAzLjg7XG4gICAgICB0aGlzLmFiaWxpdHlDb29sZG93biA9IHRoaXMuYWJpbGl0eU1heENvb2xkb3duO1xuICAgICAgY29uc3QgcmFkaXVzID0gMTk1ICogdGhpcy5tb2RpZmllcnMuYWJpbGl0eVBvd2VyTXVsdDtcbiAgICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHsgeDogdGhpcy5jZWxsWCwgeTogdGhpcy5jZWxsWSwgcjogMzUsIG1heFI6IHJhZGl1cywgY29sb3I6IDB4ZmY1ZWI4LCBhbHBoYTogMC45NSB9KTtcbiAgICAgIHRoaXMucmVwZWxBbmREYW1hZ2VQYXRob2dlbnMocmFkaXVzLCA1NSAqIHRoaXMuc3RhdHMubHlzb3NvbWVQb3dlciwgMjkwKTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cCh0aGlzLmNlbGxYLCB0aGlzLmNlbGxZIC0gNzUsICdMWVNPU09NRSBCVVJTVCEnLCAnI2ZmNWViOCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBGbGFnZWxsdW0gRGFzaDogYnVyc3Qgc3BlZWQgKyB0aGVybWFsIHNoaWVsZFxuICAgICAgdGhpcy5hYmlsaXR5TWF4Q29vbGRvd24gPSAzLjA7XG4gICAgICB0aGlzLmFiaWxpdHlDb29sZG93biA9IHRoaXMuYWJpbGl0eU1heENvb2xkb3duO1xuICAgICAgdGhpcy5kYXNoVGltZXIgPSAwLjU1O1xuICAgICAgY29uc3QgZGFzaFNwZWVkID0gNTIwICogdGhpcy5tb2RpZmllcnMubW9iaWxpdHlNdWx0O1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5oeXBvdCh0aGlzLmNlbGxWeCwgdGhpcy5jZWxsVnkpID4gMTAgPyBNYXRoLmF0YW4yKHRoaXMuY2VsbFZ5LCB0aGlzLmNlbGxWeCkgOiB0aGlzLmNlbGxBbmdsZTtcbiAgICAgIHRoaXMuY2VsbFZ4ID0gTWF0aC5jb3MoYW5nKSAqIGRhc2hTcGVlZDtcbiAgICAgIHRoaXMuY2VsbFZ5ID0gTWF0aC5zaW4oYW5nKSAqIGRhc2hTcGVlZDtcbiAgICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHsgeDogdGhpcy5jZWxsWCwgeTogdGhpcy5jZWxsWSwgcjogMjgsIG1heFI6IDEzNSwgY29sb3I6IDB4MzhlOGZmLCBhbHBoYTogMC45IH0pO1xuICAgICAgdGhpcy5yZXBlbEFuZERhbWFnZVBhdGhvZ2VucygxNDAsIDMwICogdGhpcy5tb2RpZmllcnMuYWJpbGl0eVBvd2VyTXVsdCwgMzAwKTtcbiAgICAgIHRoaXMuc3Bhd25Qb3B1cCh0aGlzLmNlbGxYLCB0aGlzLmNlbGxZIC0gNzAsICdGTEFHRUxMVU0gREFTSCEnLCAnIzM4ZThmZicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjb25maXJtTGFiQ2hvaWNlcyhjaG9pY2U6IHsgbXV0YXRpb25JZDogc3RyaW5nIHwgbnVsbDsgY2xvbmVCb251czogbnVtYmVyOyBza2luSWQ6IHN0cmluZyB8IG51bGwgfSk6IHZvaWQge1xuICAgIGlmIChjaG9pY2UubXV0YXRpb25JZCkge1xuICAgICAgY29uc3QgbXV0ID0gTVVUQVRJT05TLmZpbmQoKG0pID0+IG0uaWQgPT09IGNob2ljZS5tdXRhdGlvbklkKTtcbiAgICAgIGlmIChtdXQpIHtcbiAgICAgICAgbXV0LmFwcGx5KHRoaXMubW9kaWZpZXJzKTtcbiAgICAgICAgdGhpcy5tb2RpZmllcnMubXV0YXRpb25zLnB1c2gobXV0LmlkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5tb2RpZmllcnMuY2xvbmVNdWx0aXBsaWVyID0gTnVtYmVyKCh0aGlzLm1vZGlmaWVycy5jbG9uZU11bHRpcGxpZXIgKyBjaG9pY2UuY2xvbmVCb251cykudG9GaXhlZCgyKSk7XG4gICAgaWYgKGNob2ljZS5za2luSWQpIHtcbiAgICAgIHRoaXMubW9kaWZpZXJzLnNraW5JZCA9IGNob2ljZS5za2luSWQ7XG4gICAgfVxuXG4gICAgdGhpcy5yb3VuZCArPSAxO1xuICAgIGNvbnN0IG5leHRJZHggPSAoSEFCSVRBVF9PUkRFUi5pbmRleE9mKHRoaXMuaGFiaXRhdElkKSArIDEpICUgSEFCSVRBVF9PUkRFUi5sZW5ndGg7XG4gICAgY29uc3QgbmV4dEhhYiA9IEhBQklUQVRfT1JERVJbbmV4dElkeF07XG4gICAgdGhpcy5vblNhdmVCZXN0KHRoaXMuYmVzdFNjb3JlLCB0aGlzLnJvdW5kLCB0aGlzLm1vZGlmaWVycy5za2luSWQpO1xuICAgIHRoaXMuZW50ZXJCdWlsZFBoYXNlKG5leHRIYWIpO1xuICB9XG5cbiAgcHVibGljIHJldHJ5Q3VycmVudFJvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuZW50ZXJCdWlsZFBoYXNlKHRoaXMuaGFiaXRhdElkKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IE1BSU4gVVBEQVRFICYgREVURVJNSU5JU1RJQyBTSU0gPT09PT09PT09PT09PT09PT09PT1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDAuMDAwMSkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIG1pY3Jvc2NvcGUgZmx1aWQgZHJpZnRcbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIGNvbnN0IGRyaWZ0WCA9IHRoaXMuaGFiaXRhdElkID09PSAnYmxvb2RzdHJlYW0nID8gMzIgOiA4O1xuICAgICAgY29uc3QgZHJpZnRZID0gdGhpcy5oYWJpdGF0SWQgPT09ICd2ZW50JyA/IC0xOCA6IDU7XG4gICAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9IGRyaWZ0WCAqIGR0O1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWSArPSBkcmlmdFkgKiBkdDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy53aWdnbGVUaW1lciA+IDApIHRoaXMud2lnZ2xlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLndpZ2dsZVRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLmdsb3dEaW1UaW1lciA+IDApIHRoaXMuZ2xvd0RpbVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5nbG93RGltVGltZXIgLSBkdCk7XG4gICAgaWYgKHRoaXMuZW5ndWxmUmlwcGxlVGltZXIgPiAwKSB0aGlzLmVuZ3VsZlJpcHBsZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5lbmd1bGZSaXBwbGVUaW1lciAtIGR0KTtcbiAgICBpZiAodGhpcy5kYXNoVGltZXIgPiAwKSB0aGlzLmRhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZGFzaFRpbWVyIC0gZHQpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51cGRhdGVTdXJ2aXZhbChkdCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVFZmZlY3RzKGR0KTtcbiAgICB0aGlzLnJlbmRlckNlbGxBbmRPcmdhbmVsbGVzKCk7XG4gICAgdGhpcy5yZW5kZXJIYXphcmRzQW5kRngoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3Vydml2YWwoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhhYiA9IEhBQklUQVRTW3RoaXMuaGFiaXRhdElkXTtcblxuICAgIC8vIENvdW50ZG93biB0aW1lclxuICAgIHRoaXMudGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuYWJpbGl0eUNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5hYmlsaXR5Q29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmFiaWxpdHlDb29sZG93biAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIEVudmlyb25tZW50YWwgU2hpZnRzIGF0IDMxcyBhbmQgMTVzIHJlbWFpbmluZ1xuICAgIGlmICh0aGlzLnNoaWZ0U3RhdGUuY291bnQgPT09IDAgJiYgdGhpcy50aW1lciA8PSAzMSkge1xuICAgICAgdGhpcy50cmlnZ2VyRW52aXJvbm1lbnRhbFNoaWZ0KDEpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaGlmdFN0YXRlLmNvdW50ID09PSAxICYmIHRoaXMudGltZXIgPD0gMTUpIHtcbiAgICAgIHRoaXMudHJpZ2dlckVudmlyb25tZW50YWxTaGlmdCgyKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaGlmdFN0YXRlLmFjdGl2ZSkge1xuICAgICAgdGhpcy5zaGlmdFN0YXRlLnJlbWFpbmluZyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNoaWZ0U3RhdGUucmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5zaGlmdFN0YXRlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNoaWZ0U3RhdGUuYmFubmVyID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNb3ZlbWVudCBmb3IgbW9iaWxlIGNlbGxzIChBbmltYWwgJiBQcm9rYXJ5b3RlKVxuICAgIGlmIChoYWIuY2VsbFR5cGUgIT09ICdwbGFudCcpIHtcbiAgICAgIHRoaXMudXBkYXRlQ2VsbE1vdmVtZW50KGR0KTtcbiAgICB9XG5cbiAgICAvLyBQYXNzaXZlIG1ldGFib2xpc20sIHNvbGFyL2NoZW1vIGdlbmVyYXRpb24sIHdhdGVyIGJhbGFuY2VcbiAgICBjb25zdCBiYXNlRW5lcmd5RHJhaW4gPSAoaGFiLmNlbGxUeXBlID09PSAncGxhbnQnID8gNC40IDogNS4yKSArICh0aGlzLnJvdW5kIC0gMSkgKiAwLjQ1O1xuICAgIGNvbnN0IGJhc2VXYXRlckRyYWluID0gKHRoaXMuaGFiaXRhdElkID09PSAnbWVhZG93JyA/IDQuNiA6IDMuMikgKiB0aGlzLm1vZGlmaWVycy53YXRlckRyYWluTXVsdDtcbiAgICBjb25zdCBzaGlmdFdhdGVyRXh0cmEgPSB0aGlzLnNoaWZ0U3RhdGUuYWN0aXZlICYmIHRoaXMuaGFiaXRhdElkID09PSAnbWVhZG93JyA/IDUuMiAqIHRoaXMubW9kaWZpZXJzLndhdGVyRHJhaW5NdWx0IDogMDtcblxuICAgIGNvbnN0IHBhc3NpdmVFbmVyZ3lHYWluID0gKHRoaXMuc3RhdHMuc29sYXJSYXRlICsgdGhpcy5zdGF0cy5jaGVtb1JhdGUpICogMC41NTtcbiAgICB0aGlzLmVuZXJneSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZW5lcmd5ICsgKHBhc3NpdmVFbmVyZ3lHYWluIC0gYmFzZUVuZXJneURyYWluKSAqIGR0LCAwLCB0aGlzLnN0YXRzLm1heEVuZXJneSk7XG4gICAgdGhpcy53YXRlciA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgdGhpcy53YXRlciArICh0aGlzLnN0YXRzLndhdGVyUmVnZW4gLSBiYXNlV2F0ZXJEcmFpbiAtIHNoaWZ0V2F0ZXJFeHRyYSkgKiBkdCxcbiAgICAgIDAsXG4gICAgICB0aGlzLnN0YXRzLm1heFdhdGVyXG4gICAgKTtcblxuICAgIC8vIFN1YnRsZSBwYXNzaXZlIGh1bGwgcmVwYWlyIGZyb20gTnVjbGV1cyAvIE51Y2xlb2lkIC8gUmlib3NvbWVzXG4gICAgaWYgKHRoaXMuZW5lcmd5ID4gdGhpcy5zdGF0cy5tYXhFbmVyZ3kgKiAwLjI1ICYmIHRoaXMuaHAgPCB0aGlzLnN0YXRzLm1heEhwKSB7XG4gICAgICB0aGlzLmhwID0gTWF0aC5taW4odGhpcy5zdGF0cy5tYXhIcCwgdGhpcy5ocCArIHRoaXMuc3RhdHMucmVwYWlyUmF0ZSAqIGR0KTtcbiAgICB9XG5cbiAgICAvLyBTY29yZSB0aWNrcyBzdGVhZGlseSB3aXRoIHN1cnZpdmFsICYgY2xvbmluZyBtdWx0aXBsaWVyXG4gICAgdGhpcy5zY29yZSArPSAxMiAqIHRoaXMubW9kaWZpZXJzLmNsb25lTXVsdGlwbGllciAqIGR0O1xuXG4gICAgLy8gU3Bhd24gcmVzb3VyY2VzXG4gICAgdGhpcy5yZXNvdXJjZVNwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMucmVzb3VyY2VTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5yZXNvdXJjZXMubGVuZ3RoIDwgMTApIHtcbiAgICAgIHRoaXMucmVzb3VyY2VTcGF3blRpbWVyID0gMS42NTtcbiAgICAgIGNvbnN0IGtpbmQgPSBNYXRoLnJhbmRvbSgpIDwgMC42MiA/ICdlbmVyZ3knIDogJ3dhdGVyJztcbiAgICAgIHRoaXMuc3Bhd25SZXNvdXJjZShraW5kKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBwYXRob2dlbnNcbiAgICB0aGlzLnBhdGhvZ2VuU3Bhd25UaW1lciAtPSBkdDtcbiAgICBjb25zdCBtYXhFbmVtaWVzID0gNCArIHRoaXMucm91bmQgKiAyICsgKHRoaXMuc2hpZnRTdGF0ZS5hY3RpdmUgJiYgdGhpcy5oYWJpdGF0SWQgPT09ICdibG9vZHN0cmVhbScgPyAzIDogMCk7XG4gICAgaWYgKHRoaXMucGF0aG9nZW5TcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5wYXRob2dlbnMubGVuZ3RoIDwgbWF4RW5lbWllcykge1xuICAgICAgY29uc3QgcmF0ZSA9IHRoaXMuc2hpZnRTdGF0ZS5hY3RpdmUgPyAxLjU1IDogTWF0aC5tYXgoMS40LCAyLjggLSB0aGlzLnJvdW5kICogMC4yMik7XG4gICAgICB0aGlzLnBhdGhvZ2VuU3Bhd25UaW1lciA9IHJhdGU7XG4gICAgICB0aGlzLnNwYXduUGF0aG9nZW4oKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biB0aGVybWFsIHZlbnQgZmxhcmVzIGR1cmluZyBWZW50IGhhYml0YXRcbiAgICBpZiAodGhpcy5oYWJpdGF0SWQgPT09ICd2ZW50JyAmJiB0aGlzLnNoaWZ0U3RhdGUuYWN0aXZlICYmIE1hdGgucmFuZG9tKCkgPCBkdCAqIDAuOSAmJiB0aGlzLmZsYXJlcy5sZW5ndGggPCAzKSB7XG4gICAgICB0aGlzLnNwYXduVGhlcm1hbEZsYXJlKCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVSZXNvdXJjZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlUGF0aG9nZW5zKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVRoZXJtYWxGbGFyZXMoZHQpO1xuXG4gICAgLy8gSGVhcnRiZWF0ICYgZGFuZ2VyIHB1bHNlIGNhbGN1bGF0aW9uXG4gICAgY29uc3QgZVJhdGlvID0gdGhpcy5lbmVyZ3kgLyB0aGlzLnN0YXRzLm1heEVuZXJneTtcbiAgICBjb25zdCB3UmF0aW8gPSB0aGlzLndhdGVyIC8gdGhpcy5zdGF0cy5tYXhXYXRlcjtcbiAgICBjb25zdCBoUmF0aW8gPSB0aGlzLmhwIC8gdGhpcy5zdGF0cy5tYXhIcDtcbiAgICBjb25zdCBsb3dlc3QgPSBNYXRoLm1pbihlUmF0aW8sIHdSYXRpbywgaFJhdGlvKTtcbiAgICBjb25zdCBsb3dTdHJlc3MgPSBsb3dlc3QgPCAwLjM4ID8gKDAuMzggLSBsb3dlc3QpIC8gMC4zOCA6IDA7XG4gICAgY29uc3Qgc2hpZnRTdHJlc3MgPSB0aGlzLnNoaWZ0U3RhdGUuYWN0aXZlID8gMC4zOCA6IDA7XG4gICAgY29uc3Qgc3RyZXNzID0gTWF0aC5taW4oMSwgTWF0aC5tYXgobG93U3RyZXNzLCBzaGlmdFN0cmVzcykpO1xuICAgIHRoaXMuc2Z4LnVwZGF0ZUhlYXJ0YmVhdChkdCwgc3RyZXNzKTtcblxuICAgIC8vIENoZWNrIGxvc3MgY29uZGl0aW9uc1xuICAgIGlmICh0aGlzLmVuZXJneSA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignRW5lcmd5IERlcGxldGVkJywgJ0FkZCBDaGxvcm9wbGFzdHMsIE1pdG9jaG9uZHJpYSwgb3IgQ2hlbW8tVmVudHMgYW5kIGhhcnZlc3QgZ2xvd2luZyBtb3RlcyBiZWZvcmUgZW5lcmd5IHJ1bnMgZHJ5LicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy53YXRlciA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignT3Ntb3RpYyBDb2xsYXBzZScsICdFcXVpcCBhIENlbnRyYWwgVmFjdW9sZSBvciBXYXRlciBWZXNpY2xlIGFuZCBjb2xsZWN0IGN5YW4gd2F0ZXIgZHJvcGxldHMgZHVyaW5nIGRyb3VnaHRzLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5ocCA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignTWVtYnJhbmUgQnJlYWNoZWQnLCAnUmVpbmZvcmNlIHlvdXIgQ2VsbHVsb3NlIFdhbGwgb3IgUGVwdGlkb2dseWNhbiBDYXBzdWxlIGFuZCB0cmlnZ2VyIHlvdXIgUHVsc2UgYWJpbGl0eSB3aGVuIHBhdGhvZ2VucyBzd2FybS4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayByb3VuZCB2aWN0b3J5XG4gICAgaWYgKHRoaXMudGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5jb21wbGV0ZVJvdW5kKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wdXNoSHVkU25hcHNob3Qoc3RyZXNzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2VsbE1vdmVtZW50KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgYXggPSAwO1xuICAgIGxldCBheSA9IDA7XG5cbiAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLndhc2Q/LkEuaXNEb3duKSBheCAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLndhc2Q/LkQuaXNEb3duKSBheCArPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnVwLmlzRG93biB8fCB0aGlzLndhc2Q/LlcuaXNEb3duKSBheSAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMud2FzZD8uUy5pc0Rvd24pIGF5ICs9IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAocGFkcyAmJiBwYWRzWzBdKSB7XG4gICAgICBjb25zdCBneCA9IHBhZHNbMF0uYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgZ3kgPSBwYWRzWzBdLmF4ZXNbMV0gPz8gMDtcbiAgICAgIGlmIChNYXRoLmFicyhneCkgPiAwLjIpIGF4ICs9IGd4O1xuICAgICAgaWYgKE1hdGguYWJzKGd5KSA+IDAuMikgYXkgKz0gZ3k7XG4gICAgICBpZiAocGFkc1swXS5idXR0b25zWzBdPy5wcmVzc2VkKSB0aGlzLnRyaWdnZXJBYmlsaXR5KCk7XG4gICAgfVxuXG4gICAgLy8gVG91Y2ggLyBwb2ludGVyIGRyYWcgc3RlZXJpbmdcbiAgICBpZiAodGhpcy5wb2ludGVyRG93biAmJiBNYXRoLmh5cG90KGF4LCBheSkgPCAwLjEpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5wb2ludGVyWCAtIHRoaXMuY2VsbFg7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucG9pbnRlclkgLSB0aGlzLmNlbGxZO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0ID4gMTgpIHtcbiAgICAgICAgYXggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGF5ID0gZHkgLyBkaXN0O1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IG1hZyA9IE1hdGguaHlwb3QoYXgsIGF5KTtcbiAgICBpZiAobWFnID4gMC4wNSkge1xuICAgICAgYXggLz0gbWFnO1xuICAgICAgYXkgLz0gbWFnO1xuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLm1heCgxMzAsIHRoaXMuc3RhdHMubW9iaWxpdHkpO1xuICAgICAgdGhpcy5jZWxsVnggKz0gKGF4ICogc3BlZWQgLSB0aGlzLmNlbGxWeCkgKiBNYXRoLm1pbigxLCBkdCAqIDcpO1xuICAgICAgdGhpcy5jZWxsVnkgKz0gKGF5ICogc3BlZWQgLSB0aGlzLmNlbGxWeSkgKiBNYXRoLm1pbigxLCBkdCAqIDcpO1xuICAgICAgdGhpcy5jZWxsQW5nbGUgPSBNYXRoLmF0YW4yKHRoaXMuY2VsbFZ5LCB0aGlzLmNlbGxWeCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmRhc2hUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmNlbGxWeCAqPSBNYXRoLnBvdygwLjA4LCBkdCk7XG4gICAgICB0aGlzLmNlbGxWeSAqPSBNYXRoLnBvdygwLjA4LCBkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5jZWxsWCArPSB0aGlzLmNlbGxWeCAqIGR0O1xuICAgIHRoaXMuY2VsbFkgKz0gdGhpcy5jZWxsVnkgKiBkdDtcblxuICAgIGNvbnN0IHBhZCA9IDc0O1xuICAgIHRoaXMuY2VsbFggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNlbGxYLCBwYWQsIHRoaXMuc2NhbGUud2lkdGggLSBwYWQpO1xuICAgIHRoaXMuY2VsbFkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNlbGxZLCBwYWQgKyAzNiwgdGhpcy5zY2FsZS5oZWlnaHQgLSBwYWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTdXJ2aXZhbFBvaW50ZXJUYXAocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhhYiA9IEhBQklUQVRTW3RoaXMuaGFiaXRhdElkXTtcbiAgICBpZiAoaGFiLmNlbGxUeXBlID09PSAncGxhbnQnKSB7XG4gICAgICB0aGlzLmF0dHJhY3RSZXNvdXJjZXNOZWFyKHB4LCBweSwgMTQ1KTtcbiAgICAgIC8vIFRhcHBpbmcgZGlyZWN0bHkgb24gdGhlIHBsYW50IGNlbGwgdHJpZ2dlcnMgVHVyZ29yIFB1bHNlIGlmIHJlYWR5XG4gICAgICBpZiAoTWF0aC5oeXBvdChweCAtIHRoaXMuY2VsbFgsIHB5IC0gdGhpcy5jZWxsWSkgPCA4OCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJBYmlsaXR5KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhdHRyYWN0UmVzb3VyY2VzTmVhcihweDogbnVtYmVyLCBweTogbnVtYmVyLCByYWRpdXM6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJlc291cmNlcykge1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3Qoci5zcHJpdGUueCAtIHB4LCByLnNwcml0ZS55IC0gcHkpO1xuICAgICAgaWYgKGQgPCByYWRpdXMpIHtcbiAgICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMih0aGlzLmNlbGxZIC0gci5zcHJpdGUueSwgdGhpcy5jZWxsWCAtIHIuc3ByaXRlLngpO1xuICAgICAgICByLnZ4ID0gTWF0aC5jb3MoYW5nKSAqIDI5MDtcbiAgICAgICAgci52eSA9IE1hdGguc2luKGFuZykgKiAyOTA7XG4gICAgICAgIHRoaXMuYmVhbXMucHVzaCh7XG4gICAgICAgICAgeDE6IHRoaXMuY2VsbFgsXG4gICAgICAgICAgeTE6IHRoaXMuY2VsbFksXG4gICAgICAgICAgeDI6IHIuc3ByaXRlLngsXG4gICAgICAgICAgeTI6IHIuc3ByaXRlLnksXG4gICAgICAgICAgY29sb3I6IHIua2luZCA9PT0gJ3dhdGVyJyA/IDB4MzhlOGZmIDogMHgzNGY1YTgsXG4gICAgICAgICAgbGlmZTogMC4xNCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJlc291cmNlKGtpbmQ6ICdlbmVyZ3knIHwgJ3dhdGVyJyk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBsZXQgeCA9IFBoYXNlci5NYXRoLkJldHdlZW4oOTAsIE1hdGgubWF4KDEyMCwgdyAtIDkwKSk7XG4gICAgbGV0IHkgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDExMCwgTWF0aC5tYXgoMTQwLCBoIC0gOTApKTtcbiAgICAvLyBBdm9pZCBzcGF3bmluZyBkaXJlY3RseSBvbiB0b3Agb2YgdGhlIGNlbGxcbiAgICBpZiAoTWF0aC5oeXBvdCh4IC0gdGhpcy5jZWxsWCwgeSAtIHRoaXMuY2VsbFkpIDwgMTMwKSB7XG4gICAgICB4ID0geCA8IHcgKiAwLjUgPyBNYXRoLm1heCg4MCwgeCAtIDE0MCkgOiBNYXRoLm1pbih3IC0gODAsIHggKyAxNDApO1xuICAgIH1cblxuICAgIGNvbnN0IGtleSA9IGtpbmQgPT09ICd3YXRlcicgPyAnaXRlbV93YXRlcicgOiAnaXRlbV9udXRyaWVudCc7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwga2V5KS5zZXREZXB0aCgxMikuc2V0U2NhbGUoMC4xOCk7XG4gICAgaWYgKGtpbmQgPT09ICdlbmVyZ3knICYmIHRoaXMuaGFiaXRhdElkID09PSAndmVudCcpIHtcbiAgICAgIHNwcml0ZS5zZXRUaW50KDB4ZmZiZTRmKTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdlbmVyZ3knICYmIHRoaXMuaGFiaXRhdElkID09PSAnYmxvb2RzdHJlYW0nKSB7XG4gICAgICBzcHJpdGUuc2V0VGludCgweGZmOGVlMCk7XG4gICAgfVxuXG4gICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIHRoaXMucmVzb3VyY2VzLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAga2luZCxcbiAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogMjQsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIDI0LFxuICAgICAgdmFsdWU6IGtpbmQgPT09ICd3YXRlcicgPyAyMiA6IDIwLFxuICAgICAgcHVsc2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgbGlmZTogMTYsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJlc291cmNlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNQbGFudCA9IEhBQklUQVRTW3RoaXMuaGFiaXRhdElkXS5jZWxsVHlwZSA9PT0gJ3BsYW50JztcbiAgICBjb25zdCBhdXRvUHVsbFJhZGl1cyA9IGlzUGxhbnQgPyAxNTUgKyB0aGlzLnN0YXRzLnNvbGFyUmF0ZSAqIDEyIDogOTg7XG4gICAgY29uc3QgY29sbGVjdFJhZGl1cyA9IDc0O1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmVzb3VyY2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yZXNvdXJjZXNbaV07XG4gICAgICByLmxpZmUgLT0gZHQ7XG4gICAgICByLnB1bHNlUGhhc2UgKz0gZHQgKiA0O1xuICAgICAgY29uc3Qgc2MgPSAwLjE3ICsgTWF0aC5zaW4oci5wdWxzZVBoYXNlKSAqIDAuMDE4O1xuICAgICAgci5zcHJpdGUuc2V0U2NhbGUoc2MpO1xuICAgICAgci5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAwLjg7XG5cbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5jZWxsWCAtIHIuc3ByaXRlLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuY2VsbFkgLSByLnNwcml0ZS55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcblxuICAgICAgaWYgKGRpc3QgPCBhdXRvUHVsbFJhZGl1cyAmJiBkaXN0ID4gMSkge1xuICAgICAgICBjb25zdCBwdWxsID0gaXNQbGFudCA/IDE5NSA6IDI0MDtcbiAgICAgICAgci52eCArPSAoKGR4IC8gZGlzdCkgKiBwdWxsIC0gci52eCkgKiBNYXRoLm1pbigxLCBkdCAqIDUpO1xuICAgICAgICByLnZ5ICs9ICgoZHkgLyBkaXN0KSAqIHB1bGwgLSByLnZ5KSAqIE1hdGgubWluKDEsIGR0ICogNSk7XG4gICAgICB9XG5cbiAgICAgIHIuc3ByaXRlLnggKz0gci52eCAqIGR0O1xuICAgICAgci5zcHJpdGUueSArPSByLnZ5ICogZHQ7XG5cbiAgICAgIGlmIChkaXN0IDwgY29sbGVjdFJhZGl1cykge1xuICAgICAgICBpZiAoci5raW5kID09PSAnZW5lcmd5Jykge1xuICAgICAgICAgIGNvbnN0IGdhaW4gPSByLnZhbHVlICogdGhpcy5zdGF0cy5hdHBFZmZpY2llbmN5O1xuICAgICAgICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5zdGF0cy5tYXhFbmVyZ3ksIHRoaXMuZW5lcmd5ICsgZ2Fpbik7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAzNSAqIHRoaXMubW9kaWZpZXJzLmNsb25lTXVsdGlwbGllcjtcbiAgICAgICAgICB0aGlzLnNmeC5wbGF5SGFydmVzdCgpO1xuICAgICAgICAgIHRoaXMuZW5ndWxmUmlwcGxlVGltZXIgPSAwLjI1O1xuICAgICAgICAgIHRoaXMuc3Bhd25Qb3B1cChyLnNwcml0ZS54LCByLnNwcml0ZS55IC0gMTIsIGArJHtNYXRoLnJvdW5kKGdhaW4pfSBFbmVyZ3lgLCAnIzM0ZjVhOCcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGdhaW4gPSByLnZhbHVlO1xuICAgICAgICAgIHRoaXMud2F0ZXIgPSBNYXRoLm1pbih0aGlzLnN0YXRzLm1heFdhdGVyLCB0aGlzLndhdGVyICsgZ2Fpbik7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSAyNSAqIHRoaXMubW9kaWZpZXJzLmNsb25lTXVsdGlwbGllcjtcbiAgICAgICAgICB0aGlzLnNmeC5wbGF5V2F0ZXIoKTtcbiAgICAgICAgICB0aGlzLmVuZ3VsZlJpcHBsZVRpbWVyID0gMC4yNTtcbiAgICAgICAgICB0aGlzLnNwYXduUG9wdXAoci5zcHJpdGUueCwgci5zcHJpdGUueSAtIDEyLCBgKyR7TWF0aC5yb3VuZChnYWluKX0gV2F0ZXJgLCAnIzM4ZThmZicpO1xuICAgICAgICB9XG4gICAgICAgIHIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5yZXNvdXJjZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKHIubGlmZSA8PSAwKSB7XG4gICAgICAgIHIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5yZXNvdXJjZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QYXRob2dlbigpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgZWRnZSA9IFBoYXNlci5NYXRoLkJldHdlZW4oMCwgMyk7XG4gICAgbGV0IHggPSAwO1xuICAgIGxldCB5ID0gMDtcbiAgICBpZiAoZWRnZSA9PT0gMCkgeyB4ID0gUGhhc2VyLk1hdGguQmV0d2VlbigwLCB3KTsgeSA9IC0zMDsgfVxuICAgIGVsc2UgaWYgKGVkZ2UgPT09IDEpIHsgeCA9IHcgKyAzMDsgeSA9IFBoYXNlci5NYXRoLkJldHdlZW4oMCwgaCk7IH1cbiAgICBlbHNlIGlmIChlZGdlID09PSAyKSB7IHggPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHcpOyB5ID0gaCArIDMwOyB9XG4gICAgZWxzZSB7IHggPSAtMzA7IHkgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIGgpOyB9XG5cbiAgICBjb25zdCByb2xsID0gTWF0aC5yYW5kb20oKTtcbiAgICBjb25zdCBraW5kOiAncGhhZ2UnIHwgJ2Ftb2ViYScgfCAnYmFjdGVyaXVtJyA9XG4gICAgICByb2xsIDwgMC40MiA/ICdwaGFnZScgOiByb2xsIDwgMC43MiA/ICdiYWN0ZXJpdW0nIDogJ2Ftb2ViYSc7XG4gICAgY29uc3Qga2V5ID0ga2luZCA9PT0gJ3BoYWdlJyA/ICdlbmVteV9waGFnZScgOiBraW5kID09PSAnYW1vZWJhJyA/ICdlbmVteV9hbW9lYmEnIDogJ2VuZW15X2JhY3Rlcml1bSc7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwga2V5KS5zZXREZXB0aCgxNCkuc2V0U2NhbGUoa2luZCA9PT0gJ2Ftb2ViYScgPyAwLjI0IDogMC4yKTtcblxuICAgIGNvbnN0IGhwU2NhbGUgPSAxICsgKHRoaXMucm91bmQgLSAxKSAqIDAuMjI7XG4gICAgdGhpcy5wYXRob2dlbnMucHVzaCh7XG4gICAgICBzcHJpdGUsXG4gICAgICBraW5kLFxuICAgICAgaHA6IE1hdGgucm91bmQoKGtpbmQgPT09ICdhbW9lYmEnID8gNTIgOiAzMCkgKiBocFNjYWxlKSxcbiAgICAgIG1heEhwOiBNYXRoLnJvdW5kKChraW5kID09PSAnYW1vZWJhJyA/IDUyIDogMzApICogaHBTY2FsZSksXG4gICAgICBzcGVlZDogKGtpbmQgPT09ICdwaGFnZScgPyA5MiA6IGtpbmQgPT09ICdiYWN0ZXJpdW0nID8gNzggOiA1OCkgKyB0aGlzLnJvdW5kICogNSxcbiAgICAgIGRhbWFnZTogKGtpbmQgPT09ICdhbW9lYmEnID8gMTQgOiA5KSArIHRoaXMucm91bmQgKiAxLjUsXG4gICAgICBhdHRhY2tDZDogMCxcbiAgICAgIGtub2NrVng6IDAsXG4gICAgICBrbm9ja1Z5OiAwLFxuICAgICAgd29iYmxlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhdGhvZ2VucyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFjdERpc3QgPSA4MjtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXRob2dlbnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhdGhvZ2Vuc1tpXTtcbiAgICAgIHAud29iYmxlICs9IGR0ICogNTtcbiAgICAgIGlmIChwLmF0dGFja0NkID4gMCkgcC5hdHRhY2tDZCAtPSBkdDtcblxuICAgICAgY29uc3QgZHggPSB0aGlzLmNlbGxYIC0gcC5zcHJpdGUueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5jZWxsWSAtIHAuc3ByaXRlLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgICBjb25zdCBueCA9IGR4IC8gZGlzdDtcbiAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuXG4gICAgICBwLmtub2NrVnggKj0gTWF0aC5wb3coMC4wNSwgZHQpO1xuICAgICAgcC5rbm9ja1Z5ICo9IE1hdGgucG93KDAuMDUsIGR0KTtcblxuICAgICAgaWYgKGRpc3QgPiBjb250YWN0RGlzdCAtIDYpIHtcbiAgICAgICAgcC5zcHJpdGUueCArPSAobnggKiBwLnNwZWVkICsgcC5rbm9ja1Z4KSAqIGR0O1xuICAgICAgICBwLnNwcml0ZS55ICs9IChueSAqIHAuc3BlZWQgKyBwLmtub2NrVnkpICogZHQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLnNwcml0ZS54ICs9IHAua25vY2tWeCAqIGR0O1xuICAgICAgICBwLnNwcml0ZS55ICs9IHAua25vY2tWeSAqIGR0O1xuICAgICAgICBpZiAocC5hdHRhY2tDZCA8PSAwKSB7XG4gICAgICAgICAgcC5hdHRhY2tDZCA9IDEuMDU7XG4gICAgICAgICAgaWYgKHRoaXMuZGFzaFRpbWVyID4gMCkge1xuICAgICAgICAgICAgLy8gRmxhZ2VsbHVtIGRhc2ggcmFtcyBwYXRob2dlbnMgYXdheSFcbiAgICAgICAgICAgIHAua25vY2tWeCA9IC1ueCAqIDMyMDtcbiAgICAgICAgICAgIHAua25vY2tWeSA9IC1ueSAqIDMyMDtcbiAgICAgICAgICAgIHAuaHAgLT0gMjI7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuYXBwbHlDZWxsRGFtYWdlKHAuZGFtYWdlKTtcbiAgICAgICAgICAgIC8vIFBhc3NpdmUgY29udGFjdCBkZWZlbnNlIGZyb20gTHlzb3NvbWVzIC8gUmlnaWQgQ2VsbCBXYWxsXG4gICAgICAgICAgICBjb25zdCBjb3VudGVyRG1nID0gdGhpcy5zdGF0cy5kZWZlbnNlICogMC4yNSArICh0aGlzLmhhYml0YXRJZCA9PT0gJ2Jsb29kc3RyZWFtJyA/IHRoaXMuc3RhdHMubHlzb3NvbWVQb3dlciAqIDggOiAwKTtcbiAgICAgICAgICAgIHAuaHAgLT0gY291bnRlckRtZztcbiAgICAgICAgICAgIHAua25vY2tWeCA9IC1ueCAqIDE0MDtcbiAgICAgICAgICAgIHAua25vY2tWeSA9IC1ueSAqIDE0MDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcC5zcHJpdGUucm90YXRpb24gPSBNYXRoLmF0YW4yKGR5LCBkeCkgKyBNYXRoLnNpbihwLndvYmJsZSkgKiAwLjE2O1xuXG4gICAgICBpZiAocC5ocCA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2Z4LnBsYXlFbmVteVBvcCgpO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDUwICogdGhpcy5tb2RpZmllcnMuY2xvbmVNdWx0aXBsaWVyO1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7IHg6IHAuc3ByaXRlLngsIHk6IHAuc3ByaXRlLnksIHI6IDgsIG1heFI6IDQ4LCBjb2xvcjogMHhmZjVlYjgsIGFscGhhOiAwLjg1IH0pO1xuICAgICAgICB0aGlzLnNwYXduUG9wdXAocC5zcHJpdGUueCwgcC5zcHJpdGUueSAtIDEyLCBgKyR7TWF0aC5yb3VuZCg1MCAqIHRoaXMubW9kaWZpZXJzLmNsb25lTXVsdGlwbGllcil9YCwgJyNmZjllYjAnKTtcbiAgICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhdGhvZ2Vucy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXBlbEFuZERhbWFnZVBhdGhvZ2VucyhyYWRpdXM6IG51bWJlciwgZG1nOiBudW1iZXIsIGtub2NrOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRob2dlbnMpIHtcbiAgICAgIGNvbnN0IGR4ID0gcC5zcHJpdGUueCAtIHRoaXMuY2VsbFg7XG4gICAgICBjb25zdCBkeSA9IHAuc3ByaXRlLnkgLSB0aGlzLmNlbGxZO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgICAgaWYgKGRpc3QgPD0gcmFkaXVzKSB7XG4gICAgICAgIHAuaHAgLT0gZG1nO1xuICAgICAgICBwLmtub2NrVnggPSAoZHggLyBkaXN0KSAqIGtub2NrO1xuICAgICAgICBwLmtub2NrVnkgPSAoZHkgLyBkaXN0KSAqIGtub2NrO1xuICAgICAgICBwLnNwcml0ZS5zZXRUaW50KDB4ZmZmZmZmKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTAsICgpID0+IHtcbiAgICAgICAgICBpZiAocC5zcHJpdGUgJiYgcC5zcHJpdGUuYWN0aXZlKSB7XG4gICAgICAgICAgICBwLnNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25UaGVybWFsRmxhcmUoKTogdm9pZCB7XG4gICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2VsbFggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yMjAsIDIyMCksIDExMCwgdGhpcy5zY2FsZS53aWR0aCAtIDExMCk7XG4gICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2VsbFkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNjAsIDE2MCksIDExMCwgdGhpcy5zY2FsZS5oZWlnaHQgLSAxMTApO1xuICAgIHRoaXMuZmxhcmVzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDk1LFxuICAgICAgYWdlOiAwLFxuICAgICAgd2FybXVwOiAxLjM1LFxuICAgICAgZHVyYXRpb246IDIuMixcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRoZXJtYWxGbGFyZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsYXJlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZiA9IHRoaXMuZmxhcmVzW2ldO1xuICAgICAgZi5hZ2UgKz0gZHQ7XG4gICAgICBmLmFjdGl2ZSA9IGYuYWdlID49IGYud2FybXVwO1xuICAgICAgaWYgKGYuYWN0aXZlICYmIHRoaXMuZGFzaFRpbWVyIDw9IDApIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QodGhpcy5jZWxsWCAtIGYueCwgdGhpcy5jZWxsWSAtIGYueSk7XG4gICAgICAgIGlmIChkaXN0IDwgZi5yYWRpdXMgKyAzNikge1xuICAgICAgICAgIHRoaXMuYXBwbHlDZWxsRGFtYWdlKDE2ICogZHQsIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoZi5hZ2UgPj0gZi53YXJtdXAgKyBmLmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuZmxhcmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Q2VsbERhbWFnZShyYXdEYW1hZ2U6IG51bWJlciwgY29udGludW91cyA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgbWl0aWdhdGlvbiA9IE1hdGgubWluKDAuNjgsIHRoaXMuc3RhdHMuZGVmZW5zZSAvICh0aGlzLnN0YXRzLmRlZmVuc2UgKyA2NSkpO1xuICAgIGNvbnN0IGZpbmFsRG1nID0gTWF0aC5tYXgoMC41LCByYXdEYW1hZ2UgKiAoMSAtIG1pdGlnYXRpb24pKTtcbiAgICB0aGlzLmhwID0gTWF0aC5tYXgoMCwgdGhpcy5ocCAtIGZpbmFsRG1nKTtcblxuICAgIGlmICghY29udGludW91cykge1xuICAgICAgdGhpcy53aWdnbGVUaW1lciA9IDAuMzY7XG4gICAgICB0aGlzLmdsb3dEaW1UaW1lciA9IDAuNDI7XG4gICAgICB0aGlzLnNmeC5wbGF5RGFtYWdlKCk7XG4gICAgICB0aGlzLnNwYXduUG9wdXAodGhpcy5jZWxsWCwgdGhpcy5jZWxsWSAtIDY4LCBgLSR7TWF0aC5yb3VuZChmaW5hbERtZyl9YCwgJyNmZjRiNmUnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMud2lnZ2xlVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy53aWdnbGVUaW1lciA9IDAuMjtcbiAgICAgIHRoaXMuZ2xvd0RpbVRpbWVyID0gMC4yNTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJFbnZpcm9ubWVudGFsU2hpZnQod2F2ZUluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBoYWIgPSBIQUJJVEFUU1t0aGlzLmhhYml0YXRJZF07XG4gICAgdGhpcy5zaGlmdFN0YXRlLmNvdW50ID0gd2F2ZUluZGV4O1xuICAgIHRoaXMuc2hpZnRTdGF0ZS5hY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuc2hpZnRTdGF0ZS5yZW1haW5pbmcgPSA4LjU7XG4gICAgdGhpcy5zaGlmdFN0YXRlLmJhbm5lciA9IGAke2hhYi5zaGlmdE5hbWV9IFx1MjAxNCAke2hhYi5zaGlmdERlc2N9YDtcbiAgICB0aGlzLnNmeC5wbGF5UHVsc2UoKTtcbiAgICBpZiAodGhpcy5oYWJpdGF0SWQgPT09ICd2ZW50Jykge1xuICAgICAgdGhpcy5zcGF3blRoZXJtYWxGbGFyZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVSb3VuZCgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyU3Vydml2YWxFbnRpdGllcygpO1xuICAgIHRoaXMucGhhc2UgPSAnbGFiJztcbiAgICBjb25zdCByb3VuZEJvbnVzID0gTWF0aC5yb3VuZCgyNTAgKiB0aGlzLnJvdW5kICogdGhpcy5tb2RpZmllcnMuY2xvbmVNdWx0aXBsaWVyKTtcbiAgICB0aGlzLnNjb3JlICs9IHJvdW5kQm9udXM7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLmZsb29yKHRoaXMuc2NvcmUpO1xuICAgIH1cbiAgICB0aGlzLm9uU2F2ZUJlc3QodGhpcy5iZXN0U2NvcmUsIHRoaXMucm91bmQsIHRoaXMubW9kaWZpZXJzLnNraW5JZCk7XG4gICAgdGhpcy5zZngucGxheVZpY3RvcnkoKTtcblxuICAgIGNvbnN0IG5leHRJZHggPSAoSEFCSVRBVF9PUkRFUi5pbmRleE9mKHRoaXMuaGFiaXRhdElkKSArIDEpICUgSEFCSVRBVF9PUkRFUi5sZW5ndGg7XG4gICAgdGhpcy51aS5zZXRQaGFzZSgnbGFiJyk7XG4gICAgdGhpcy51aS5yZW5kZXJFdm9sdXRpb25MYWIodGhpcy5yb3VuZCwgdGhpcy5zY29yZSwgdGhpcy5tb2RpZmllcnMsIEhBQklUQVRfT1JERVJbbmV4dElkeF0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIocmVhc29uOiBzdHJpbmcsIHRpcDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclN1cnZpdmFsRW50aXRpZXMoKTtcbiAgICB0aGlzLnBoYXNlID0gJ2dhbWVvdmVyJztcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGguZmxvb3IodGhpcy5zY29yZSk7XG4gICAgICB0aGlzLm9uU2F2ZUJlc3QodGhpcy5iZXN0U2NvcmUsIHRoaXMucm91bmQsIHRoaXMubW9kaWZpZXJzLnNraW5JZCk7XG4gICAgfVxuICAgIHRoaXMuc2Z4LnBsYXlHYW1lT3ZlcigpO1xuICAgIHRoaXMudWkuc2V0UGhhc2UoJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy51aS5yZW5kZXJHYW1lT3ZlcihyZWFzb24sIHRpcCwgdGhpcy5zY29yZSwgdGhpcy5yb3VuZCwgdGhpcy5iZXN0U2NvcmUpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gVklTVUFMIFJFTkRFUklORyA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgZHJhd1JldGljbGUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yZXRpY2xlR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuICAgIGNvbnN0IG1heFIgPSBNYXRoLm1pbih3LCBoKSAqIDAuNDY7XG5cbiAgICAvLyBTdWJ0bGUgc2NpZW50aWZpYyBncmlkXG4gICAgZy5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMDUpO1xuICAgIGNvbnN0IHN0ZXAgPSA2NDtcbiAgICBmb3IgKGxldCB4ID0gY3ggJSBzdGVwOyB4IDwgdzsgeCArPSBzdGVwKSB7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgsIDAsIHgsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gY3kgJSBzdGVwOyB5IDwgaDsgeSArPSBzdGVwKSB7XG4gICAgICBnLmxpbmVCZXR3ZWVuKDAsIHksIHcsIHkpO1xuICAgIH1cblxuICAgIC8vIE1pY3Jvc2NvcGUgZXllcGllY2Ugb3B0aWNhbCByaW5nc1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgzNGY1YTgsIDAuMTQpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgbWF4Uik7XG4gICAgZy5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMDkpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgbWF4UiAqIDAuNjgpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgbWF4UiAqIDAuMzQpO1xuXG4gICAgLy8gU3VidGxlIGNyb3NzaGFpciB0aWNrc1xuICAgIGcubGluZVN0eWxlKDEsIDB4MzhlOGZmLCAwLjEyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gbWF4UiAtIDEyLCBjeSwgY3ggLSBtYXhSICsgMTgsIGN5KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4ICsgbWF4UiAtIDE4LCBjeSwgY3ggKyBtYXhSICsgMTIsIGN5KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4LCBjeSAtIG1heFIgLSAxMiwgY3gsIGN5IC0gbWF4UiArIDE4KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4LCBjeSArIG1heFIgLSAxOCwgY3gsIGN5ICsgbWF4UiArIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZE9yZ2FuZWxsZVNwcml0ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhck9yZ2FuZWxsZVNwcml0ZXMoKTtcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgdGhpcy5wbGFjZWQpIHtcbiAgICAgIGNvbnN0IGRlZiA9IE9SR0FORUxMRV9NQVBbaXRlbS5pZF07XG4gICAgICBpZiAoIWRlZiB8fCAhZGVmLnNwcml0ZUtleSkgY29udGludWU7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLmNlbGxYICsgaXRlbS5vZmZzZXRYLCB0aGlzLmNlbGxZICsgaXRlbS5vZmZzZXRZLCBkZWYuc3ByaXRlS2V5KTtcbiAgICAgIGltZy5zZXREZXB0aCgxMSk7XG4gICAgICBjb25zdCBzY2FsZSA9IGl0ZW0uaWQgPT09ICdjZW50cmFsX3ZhY3VvbGUnID8gMC4yNCA6IGl0ZW0uaWQgPT09ICdudWNsZXVzJyA/IDAuMjEgOiAwLjE4O1xuICAgICAgaW1nLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIHRoaXMub3JnYW5lbGxlU3ByaXRlcy5zZXQoaXRlbS51aWQsIGltZyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhck9yZ2FuZWxsZVNwcml0ZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpbWcgb2YgdGhpcy5vcmdhbmVsbGVTcHJpdGVzLnZhbHVlcygpKSB7XG4gICAgICBpbWcuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLm9yZ2FuZWxsZVNwcml0ZXMuY2xlYXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2VsbEFuZE9yZ2FuZWxsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY2VsbEVudmVsb3BlR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGhhYiA9IEhBQklUQVRTW3RoaXMuaGFiaXRhdElkXTtcbiAgICBjb25zdCBza2luID0gZ2V0U2tpbkJ5SWQodGhpcy5tb2RpZmllcnMuc2tpbklkKTtcblxuICAgIC8vIERhbWFnZSB3aWdnbGUgJiBkaW1taW5nIGdsb3dcbiAgICBjb25zdCB3aWdnbGVYID0gdGhpcy53aWdnbGVUaW1lciA+IDAgPyBNYXRoLnNpbih0aGlzLndpZ2dsZVRpbWVyICogNTIpICogMTAgKiAodGhpcy53aWdnbGVUaW1lciAvIDAuMzYpIDogMDtcbiAgICBjb25zdCB3aWdnbGVZID0gdGhpcy53aWdnbGVUaW1lciA+IDAgPyBNYXRoLmNvcyh0aGlzLndpZ2dsZVRpbWVyICogNDQpICogNiAqICh0aGlzLndpZ2dsZVRpbWVyIC8gMC4zNikgOiAwO1xuICAgIGNvbnN0IGRpbUZhY3RvciA9IHRoaXMuZ2xvd0RpbVRpbWVyID4gMCA/IDAuNDIgOiAxLjA7XG4gICAgY29uc3QgcmlwcGxlU2NhbGUgPSB0aGlzLmVuZ3VsZlJpcHBsZVRpbWVyID4gMCA/IDEgKyBNYXRoLnNpbih0aGlzLmVuZ3VsZlJpcHBsZVRpbWVyICogMjQpICogMC4wNiA6IDE7XG5cbiAgICBjb25zdCBjeCA9IHRoaXMuY2VsbFggKyB3aWdnbGVYO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5jZWxsWSArIHdpZ2dsZVk7XG4gICAgY29uc3QgYmFzZVIgPSAodGhpcy5waGFzZSA9PT0gJ2J1aWxkJyA/IDEwNCA6IDc0KSAqIHJpcHBsZVNjYWxlO1xuXG4gICAgY29uc3Qgd2FsbENvdW50ID0gdGhpcy5wbGFjZWQuZmlsdGVyKChwKSA9PiBwLmlkID09PSAnY2VsbF93YWxsJykubGVuZ3RoO1xuICAgIGNvbnN0IGZsZXhDb3VudCA9IHRoaXMucGxhY2VkLmZpbHRlcigocCkgPT4gcC5pZCA9PT0gJ2ZsZXhpYmxlX21lbWJyYW5lJykubGVuZ3RoO1xuICAgIGNvbnN0IHBlcHRpZG9Db3VudCA9IHRoaXMucGxhY2VkLmZpbHRlcigocCkgPT4gcC5pZCA9PT0gJ3BlcHRpZG9nbHljYW4nKS5sZW5ndGg7XG4gICAgY29uc3QgZmxhZ2VsbHVtQ291bnQgPSB0aGlzLnBsYWNlZC5maWx0ZXIoKHApID0+IHAuaWQgPT09ICdmbGFnZWxsdW0nKS5sZW5ndGg7XG5cbiAgICBjb25zdCBtZW1Db2xvciA9IHNraW4uaWQgPT09ICdlbWVyYWxkX2ZsdW9yJyA/IGhhYi5wcmltYXJ5Q29sb3IgOiBza2luLm1lbWJyYW5lVGludDtcbiAgICBjb25zdCBnbG93Q29sb3IgPSBza2luLmdsb3dUaW50O1xuXG4gICAgaWYgKGhhYi5jZWxsVHlwZSA9PT0gJ3BsYW50Jykge1xuICAgICAgLy8gSGV4YWdvbmFsIHJpZ2lkIHBsYW50IGNlbGwgY3Jvc3Mtc2VjdGlvblxuICAgICAgY29uc3QgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAvIDMpICogaSAtIE1hdGguUEkgLyA2O1xuICAgICAgICBwdHMucHVzaCh7IHg6IGN4ICsgTWF0aC5jb3MoYW5nKSAqIGJhc2VSLCB5OiBjeSArIE1hdGguc2luKGFuZykgKiBiYXNlUiB9KTtcbiAgICAgIH1cbiAgICAgIC8vIE91dGVyIGx1bWluZXNjZW5jZVxuICAgICAgZy5maWxsU3R5bGUobWVtQ29sb3IsIDAuMSAqIGRpbUZhY3Rvcik7XG4gICAgICB0aGlzLmRyYXdSb3VuZGVkUG9seShnLCBjeCwgY3ksIGJhc2VSICsgMTIsIDYsIC1NYXRoLlBJIC8gNiwgdHJ1ZSk7XG4gICAgICAvLyBDeXRvcGxhc20gZmlsbFxuICAgICAgZy5maWxsU3R5bGUoc2tpbi5jeXRvcGxhc21UaW50LCAwLjcyICogZGltRmFjdG9yKTtcbiAgICAgIHRoaXMuZHJhd1JvdW5kZWRQb2x5KGcsIGN4LCBjeSwgYmFzZVIgLSA0LCA2LCAtTWF0aC5QSSAvIDYsIHRydWUpO1xuICAgICAgLy8gUmlnaWQgQ2VsbHVsb3NlIENlbGwgV2FsbCByaW5nc1xuICAgICAgZy5saW5lU3R5bGUod2FsbENvdW50ID4gMCA/IDcgKyB3YWxsQ291bnQgKiAyIDogMywgbWVtQ29sb3IsIDAuOSAqIGRpbUZhY3Rvcik7XG4gICAgICB0aGlzLmRyYXdSb3VuZGVkUG9seShnLCBjeCwgY3ksIGJhc2VSLCA2LCAtTWF0aC5QSSAvIDYsIGZhbHNlKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIGdsb3dDb2xvciwgMC41NSAqIGRpbUZhY3Rvcik7XG4gICAgICB0aGlzLmRyYXdSb3VuZGVkUG9seShnLCBjeCwgY3ksIGJhc2VSIC0gMTAsIDYsIC1NYXRoLlBJIC8gNiwgZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAoaGFiLmNlbGxUeXBlID09PSAnYW5pbWFsJykge1xuICAgICAgLy8gT3JnYW5pYyB1bmR1bGF0aW5nIGZsZXhpYmxlIGFuaW1hbCBwbGFzbWEgbWVtYnJhbmVcbiAgICAgIGNvbnN0IHZlcnRzID0gMjg7XG4gICAgICBjb25zdCBwb2x5UHRzOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdmVydHM7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgLyB2ZXJ0cykgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3Qgd2F2ZSA9XG4gICAgICAgICAgTWF0aC5zaW4oYSAqIDQgKyB0aGlzLmVsYXBzZWQgKiAzLjIpICogKDQgKyBmbGV4Q291bnQgKiAxLjUpICtcbiAgICAgICAgICBNYXRoLmNvcyhhICogMyAtIHRoaXMuZWxhcHNlZCAqIDIuNCkgKiAzO1xuICAgICAgICBjb25zdCByID0gYmFzZVIgKyB3YXZlO1xuICAgICAgICBwb2x5UHRzLnB1c2gobmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3ggKyBNYXRoLmNvcyhhKSAqIHIsIGN5ICsgTWF0aC5zaW4oYSkgKiByKSk7XG4gICAgICB9XG4gICAgICBnLmZpbGxTdHlsZShtZW1Db2xvciwgMC4xMyAqIGRpbUZhY3Rvcik7XG4gICAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCBiYXNlUiArIDEyKTtcbiAgICAgIGcuZmlsbFN0eWxlKHNraW4uY3l0b3BsYXNtVGludCwgMC43MiAqIGRpbUZhY3Rvcik7XG4gICAgICBnLmZpbGxQb2ludHMocG9seVB0cywgdHJ1ZSk7XG4gICAgICBnLmxpbmVTdHlsZSgzLjUgKyBmbGV4Q291bnQgKiAxLjIsIG1lbUNvbG9yLCAwLjkyICogZGltRmFjdG9yKTtcbiAgICAgIGcuc3Ryb2tlUG9pbnRzKHBvbHlQdHMsIHRydWUpO1xuICAgICAgZy5saW5lU3R5bGUoMS41LCBnbG93Q29sb3IsIDAuNSAqIGRpbUZhY3Rvcik7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIGJhc2VSIC0gOSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFByb2thcnlvdGU6IENhcHN1bGUgKyBQZXB0aWRvZ2x5Y2FuIGVudmVsb3BlICsgQW5pbWF0ZWQgRmxhZ2VsbHVtIHdoaXAhXG4gICAgICBjb25zdCBhbmcgPSB0aGlzLnBoYXNlID09PSAncGxheWluZycgPyB0aGlzLmNlbGxBbmdsZSA6IDA7XG4gICAgICBpZiAoZmxhZ2VsbHVtQ291bnQgPiAwKSB7XG4gICAgICAgIGNvbnN0IHRhaWxCYXNlWCA9IGN4IC0gTWF0aC5jb3MoYW5nKSAqIChiYXNlUiAqIDAuOTIpO1xuICAgICAgICBjb25zdCB0YWlsQmFzZVkgPSBjeSAtIE1hdGguc2luKGFuZykgKiAoYmFzZVIgKiAwLjkyKTtcbiAgICAgICAgY29uc3QgdGFpbENvdW50ID0gTWF0aC5taW4oMiwgZmxhZ2VsbHVtQ291bnQpO1xuICAgICAgICBmb3IgKGxldCB0ID0gMDsgdCA8IHRhaWxDb3VudDsgdCsrKSB7XG4gICAgICAgICAgY29uc3Qgb2Zmc2V0ID0gKHQgLSAodGFpbENvdW50IC0gMSkgKiAwLjUpICogMTQ7XG4gICAgICAgICAgY29uc3QgZHJhd1doaXAgPSAod2lkdGg6IG51bWJlciwgY29sb3I6IG51bWJlciwgYWxwaGE6IG51bWJlcikgPT4ge1xuICAgICAgICAgICAgZy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSAqIGRpbUZhY3Rvcik7XG4gICAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gMTQ7IHMrKykge1xuICAgICAgICAgICAgICBjb25zdCBmcmFjID0gcyAvIDE0O1xuICAgICAgICAgICAgICBjb25zdCBsZW4gPSBmcmFjICogOTQ7XG4gICAgICAgICAgICAgIGNvbnN0IHdoaXAgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAodGhpcy5kYXNoVGltZXIgPiAwID8gMjggOiAxMykgLSBmcmFjICogNS4yICsgdCkgKiAoMTQgKiBmcmFjKTtcbiAgICAgICAgICAgICAgY29uc3QgcGVycFggPSAtTWF0aC5zaW4oYW5nKTtcbiAgICAgICAgICAgICAgY29uc3QgcGVycFkgPSBNYXRoLmNvcyhhbmcpO1xuICAgICAgICAgICAgICBjb25zdCBweCA9IHRhaWxCYXNlWCAtIE1hdGguY29zKGFuZykgKiBsZW4gKyBwZXJwWCAqICh3aGlwICsgb2Zmc2V0KTtcbiAgICAgICAgICAgICAgY29uc3QgcHkgPSB0YWlsQmFzZVkgLSBNYXRoLnNpbihhbmcpICogbGVuICsgcGVycFkgKiAod2hpcCArIG9mZnNldCk7XG4gICAgICAgICAgICAgIGlmIChzID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICAgICAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIGRyYXdXaGlwKDgsIDB4MzhlOGZmLCAwLjI1KTtcbiAgICAgICAgICBkcmF3V2hpcCgzLjgsIDB4N2VmY2ZmLCAwLjk1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDYXBzdWxlIGJvZHkgKGVsb25nYXRlZCBlbGxpcHNlIHJvdGF0ZWQgYWxvbmcgaGVhZGluZylcbiAgICAgIGNvbnN0IHJ4ID0gYmFzZVIgKiAxLjE4O1xuICAgICAgY29uc3QgcnkgPSBiYXNlUiAqIDAuNzg7XG4gICAgICBjb25zdCB2ZXJ0cyA9IDI0O1xuICAgICAgY29uc3QgcHRzOiBQaGFzZXIuTWF0aC5WZWN0b3IyW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdmVydHM7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgLyB2ZXJ0cykgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgbHggPSBNYXRoLmNvcyhhKSAqIHJ4O1xuICAgICAgICBjb25zdCBseSA9IE1hdGguc2luKGEpICogcnk7XG4gICAgICAgIHB0cy5wdXNoKFxuICAgICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKFxuICAgICAgICAgICAgY3ggKyBseCAqIE1hdGguY29zKGFuZykgLSBseSAqIE1hdGguc2luKGFuZyksXG4gICAgICAgICAgICBjeSArIGx4ICogTWF0aC5zaW4oYW5nKSArIGx5ICogTWF0aC5jb3MoYW5nKVxuICAgICAgICAgIClcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIGcuZmlsbFN0eWxlKG1lbUNvbG9yLCAwLjE0ICogZGltRmFjdG9yKTtcbiAgICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIGJhc2VSICsgMTApO1xuICAgICAgZy5maWxsU3R5bGUoc2tpbi5jeXRvcGxhc21UaW50LCAwLjc1ICogZGltRmFjdG9yKTtcbiAgICAgIGcuZmlsbFBvaW50cyhwdHMsIHRydWUpO1xuICAgICAgZy5saW5lU3R5bGUocGVwdGlkb0NvdW50ID4gMCA/IDYgKyBwZXB0aWRvQ291bnQgKiAyIDogMy41LCBtZW1Db2xvciwgMC45MiAqIGRpbUZhY3Rvcik7XG4gICAgICBnLnN0cm9rZVBvaW50cyhwdHMsIHRydWUpO1xuICAgICAgaWYgKHRoaXMuZGFzaFRpbWVyID4gMCkge1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCAweDM4ZThmZiwgMC45NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgYmFzZVIgKyAxNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgUGhhc2Ugc2xvdCBndWlkZXNcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2J1aWxkJykge1xuICAgICAgZy5saW5lU3R5bGUoMSwgMHgzOGU4ZmYsIDAuMjUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNYXRoLm1pbih0aGlzLmdldE1heFNsb3RzKCksIFNMT1RfT0ZGU0VUUy5sZW5ndGgpOyBpKyspIHtcbiAgICAgICAgY29uc3Qgc2wgPSBTTE9UX09GRlNFVFNbaV07XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4ICsgc2wueCwgY3kgKyBzbC55LCAxNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3luYyBvcmdhbmVsbGUgc3ByaXRlcyB0byBjZWxsIHBvc2l0aW9uIHdpdGggZ2VudGxlIG9yZ2FuaWMgZmxvYXRcbiAgICBjb25zdCBzY2FsZUZhY3RvciA9IHRoaXMucGhhc2UgPT09ICdidWlsZCcgPyAxLjE1IDogMC44NjtcbiAgICBsZXQgaWR4ID0gMDtcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgdGhpcy5wbGFjZWQpIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMub3JnYW5lbGxlU3ByaXRlcy5nZXQoaXRlbS51aWQpO1xuICAgICAgaWYgKCFzcHIpIGNvbnRpbnVlO1xuICAgICAgaWR4Kys7XG4gICAgICBjb25zdCBib2JYID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4xICsgaWR4ICogMS4zKSAqIDIuNTtcbiAgICAgIGNvbnN0IGJvYlkgPSBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAxLjkgKyBpZHggKiAxLjcpICogMi41O1xuICAgICAgc3ByLnNldFBvc2l0aW9uKGN4ICsgaXRlbS5vZmZzZXRYICogKHRoaXMucGhhc2UgPT09ICdidWlsZCcgPyAxIDogMC43MikgKyBib2JYLCBjeSArIGl0ZW0ub2Zmc2V0WSAqICh0aGlzLnBoYXNlID09PSAnYnVpbGQnID8gMSA6IDAuNzIpICsgYm9iWSk7XG4gICAgICBzcHIuc2V0QWxwaGEoZGltRmFjdG9yKTtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IGl0ZW0uaWQgPT09ICdjZW50cmFsX3ZhY3VvbGUnID8gMC4yMiA6IGl0ZW0uaWQgPT09ICdudWNsZXVzJyA/IDAuMiA6IDAuMTY7XG4gICAgICBzcHIuc2V0U2NhbGUoYmFzZVNjYWxlICogc2NhbGVGYWN0b3IpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JvdW5kZWRQb2x5KFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIHNpZGVzOiBudW1iZXIsXG4gICAgcm90OiBudW1iZXIsXG4gICAgZmlsbDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwdHM6IFBoYXNlci5NYXRoLlZlY3RvcjJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2lkZXM7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHJvdCArIChpIC8gc2lkZXMpICogTWF0aC5QSSAqIDI7XG4gICAgICBwdHMucHVzaChuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjeCArIE1hdGguY29zKGEpICogciwgY3kgKyBNYXRoLnNpbihhKSAqIHIpKTtcbiAgICB9XG4gICAgaWYgKGZpbGwpIGcuZmlsbFBvaW50cyhwdHMsIHRydWUpO1xuICAgIGVsc2UgZy5zdHJva2VQb2ludHMocHRzLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc2hvY2t3YXZlc1tpXTtcbiAgICAgIHMuciArPSAocy5tYXhSIC0gcy5yKSAqIE1hdGgubWluKDEsIGR0ICogOCkgKyA5MCAqIGR0O1xuICAgICAgcy5hbHBoYSAtPSBkdCAqIDIuMTtcbiAgICAgIGlmIChzLmFscGhhIDw9IDAgfHwgcy5yID49IHMubWF4Uikge1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmJlYW1zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLmJlYW1zW2ldLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5iZWFtc1tpXS5saWZlIDw9IDApIHRoaXMuYmVhbXMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBvcHVwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucG9wdXBzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgcC50ZXh0LnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSkpO1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHAudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucG9wdXBzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhhemFyZHNBbmRGeCgpOiB2b2lkIHtcbiAgICB0aGlzLmhhemFyZEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsYXJlcykge1xuICAgICAgaWYgKCFmLmFjdGl2ZSkge1xuICAgICAgICBjb25zdCBwcm9nID0gZi5hZ2UgLyBmLndhcm11cDtcbiAgICAgICAgdGhpcy5oYXphcmRHZngubGluZVN0eWxlKDIsIDB4ZmZiZTRmLCAwLjc1KTtcbiAgICAgICAgdGhpcy5oYXphcmRHZnguc3Ryb2tlQ2lyY2xlKGYueCwgZi55LCBmLnJhZGl1cyk7XG4gICAgICAgIHRoaXMuaGF6YXJkR2Z4LmZpbGxTdHlsZSgweGZmNmIyYiwgMC4xNiAqIHByb2cpO1xuICAgICAgICB0aGlzLmhhemFyZEdmeC5maWxsQ2lyY2xlKGYueCwgZi55LCBmLnJhZGl1cyAqIHByb2cpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjM1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTgpICogMC4xMjtcbiAgICAgICAgdGhpcy5oYXphcmRHZnguZmlsbFN0eWxlKDB4ZmY0NTE4LCBwdWxzZSk7XG4gICAgICAgIHRoaXMuaGF6YXJkR2Z4LmZpbGxDaXJjbGUoZi54LCBmLnksIGYucmFkaXVzKTtcbiAgICAgICAgdGhpcy5oYXphcmRHZngubGluZVN0eWxlKDQsIDB4ZmZiZTRmLCAwLjkpO1xuICAgICAgICB0aGlzLmhhemFyZEdmeC5zdHJva2VDaXJjbGUoZi54LCBmLnksIGYucmFkaXVzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2hvY2t3YXZlcykge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNCwgcy5jb2xvciwgTWF0aC5tYXgoMCwgcy5hbHBoYSkpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUocy54LCBzLnksIHMucik7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYW1zKSB7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLjUsIGIuY29sb3IsIE1hdGgubWluKDEsIGIubGlmZSAqIDYpKTtcbiAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4oYi54MSwgYi55MSwgYi54MiwgYi55Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBvcHVwKHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvckhleDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGNvbG9ySGV4LFxuICAgICAgICBzdHJva2U6ICcjMDMxMDE1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMwKTtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHsgdGV4dDogdHh0LCB2eTogLTM0LCBsaWZlOiAwLjg1LCBtYXhMaWZlOiAwLjg1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclN1cnZpdmFsRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmVzb3VyY2VzKSByLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5yZXNvdXJjZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRob2dlbnMpIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLnBhdGhvZ2VucyA9IFtdO1xuICAgIHRoaXMuZmxhcmVzID0gW107XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5iZWFtcyA9IFtdO1xuICAgIGZvciAoY29uc3QgcG9wIG9mIHRoaXMucG9wdXBzKSBwb3AudGV4dC5kZXN0cm95KCk7XG4gICAgdGhpcy5wb3B1cHMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaEh1ZFNuYXBzaG90KHN0cmVzcyA9IDApOiB2b2lkIHtcbiAgICBjb25zdCBoYWIgPSBIQUJJVEFUU1t0aGlzLmhhYml0YXRJZF07XG4gICAgY29uc3QgZGFuZ2VyUHVsc2UgPSBzdHJlc3MgPiAwLjE4ID8gKDAuMjggKyAwLjUyICogc3RyZXNzKSAqICgwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqICg2ICsgc3RyZXNzICogMTApKSkgOiAwO1xuICAgIHRoaXMudWkudXBkYXRlU3Vydml2YWxIdWQoe1xuICAgICAgZW5lcmd5OiB0aGlzLmVuZXJneSxcbiAgICAgIG1heEVuZXJneTogdGhpcy5zdGF0cy5tYXhFbmVyZ3ksXG4gICAgICB3YXRlcjogdGhpcy53YXRlcixcbiAgICAgIG1heFdhdGVyOiB0aGlzLnN0YXRzLm1heFdhdGVyLFxuICAgICAgaHA6IHRoaXMuaHAsXG4gICAgICBtYXhIcDogdGhpcy5zdGF0cy5tYXhIcCxcbiAgICAgIHRpbWVyOiB0aGlzLnRpbWVyLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBjbG9uZU11bHRpcGxpZXI6IHRoaXMubW9kaWZpZXJzLmNsb25lTXVsdGlwbGllcixcbiAgICAgIGFiaWxpdHlDb29sZG93bjogdGhpcy5hYmlsaXR5Q29vbGRvd24sXG4gICAgICBhYmlsaXR5TWF4Q29vbGRvd246IHRoaXMuYWJpbGl0eU1heENvb2xkb3duLFxuICAgICAgYWJpbGl0eU5hbWU6IGhhYi5hYmlsaXR5TmFtZSxcbiAgICAgIHNoaWZ0QmFubmVyOiB0aGlzLnNoaWZ0U3RhdGUuYmFubmVyLFxuICAgICAgc2hpZnREYW5nZXI6IHRoaXMuc2hpZnRTdGF0ZS5hY3RpdmUsXG4gICAgICBkYW5nZXJQdWxzZTogTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgZGFuZ2VyUHVsc2UpKSxcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ2VsbFN0YXRzLFxuICBIYWJpdGF0RGVmLFxuICBIYWJpdGF0SWQsXG4gIE11dGF0aW9uRGVmLFxuICBPcmdhbmVsbGVEZWYsXG4gIE9yZ2FuZWxsZUlkLFxuICBQbGFjZWRPcmdhbmVsbGUsXG4gIFJ1bk1vZGlmaWVycyxcbiAgU3BlY2ltZW5Ta2luLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBIQUJJVEFUX09SREVSOiBIYWJpdGF0SWRbXSA9IFsnbWVhZG93JywgJ2Jsb29kc3RyZWFtJywgJ3ZlbnQnXTtcblxuZXhwb3J0IGNvbnN0IEhBQklUQVRTOiBSZWNvcmQ8SGFiaXRhdElkLCBIYWJpdGF0RGVmPiA9IHtcbiAgbWVhZG93OiB7XG4gICAgaWQ6ICdtZWFkb3cnLFxuICAgIG5hbWU6ICdTdW5saXQgRHJ5IE1lYWRvdycsXG4gICAgY2VsbFR5cGU6ICdwbGFudCcsXG4gICAgY2VsbExhYmVsOiAnUGxhbnQgQ2VsbCcsXG4gICAgYmdLZXk6ICdiZ19tZWFkb3cnLFxuICAgIHByaW1hcnlDb2xvcjogMHgzNGY1YTgsXG4gICAgYWNjZW50SGV4OiAnIzM0ZjVhOCcsXG4gICAgYWJpbGl0eU5hbWU6ICdUdXJnb3IgUHVsc2UnLFxuICAgIGFiaWxpdHlEZXNjOiAnUmVsZWFzZSBvc21vdGljIHByZXNzdXJlIHdhdmUgdG8gcmVwZWwgcGF0aG9nZW5zICYgZHJhdyBuZWFyYnkgc3VubGlnaHQuJyxcbiAgICBtb2JpbGVIaW50OiAnVGFwIHN1bmxpZ2h0ICYgZGV3IGRyb3BzIFx1MDBCNyBUYXAgVHVyZ29yIFB1bHNlIHRvIHJlcGVsIHBhdGhvZ2VucycsXG4gICAgZGVza3RvcEhpbnQ6ICdDbGljay9ob3ZlciBzdW5saWdodCAmIGRldyBcdTAwQjcgU1BBQ0UgZm9yIFR1cmdvciBQdWxzZScsXG4gICAgc2hpZnROYW1lOiAnRFJPVUdIVCAmIE9TTU9USUMgU1BJS0UnLFxuICAgIHNoaWZ0RGVzYzogJ0V2YXBvcmF0aW9uIHN1cmdlcyEgQ2VudHJhbCBWYWN1b2xlICYgQ2VsbHVsb3NlIFdhbGwgcHJvdGVjdCB0dXJnb3IuJyxcbiAgICByZXNvdXJjZU5hbWU6ICdTdW5saWdodCBNb3RlJyxcbiAgICBkZWZhdWx0T3JnYW5lbGxlczogWydjZWxsX3dhbGwnLCAnY2VudHJhbF92YWN1b2xlJywgJ2NobG9yb3BsYXN0J10sXG4gIH0sXG4gIGJsb29kc3RyZWFtOiB7XG4gICAgaWQ6ICdibG9vZHN0cmVhbScsXG4gICAgbmFtZTogJ01vYmlsZSBCbG9vZHN0cmVhbScsXG4gICAgY2VsbFR5cGU6ICdhbmltYWwnLFxuICAgIGNlbGxMYWJlbDogJ0FuaW1hbCBDZWxsJyxcbiAgICBiZ0tleTogJ2JnX2Jsb29kc3RyZWFtJyxcbiAgICBwcmltYXJ5Q29sb3I6IDB4YzA3YmZmLFxuICAgIGFjY2VudEhleDogJyNjMDdiZmYnLFxuICAgIGFiaWxpdHlOYW1lOiAnTHlzb3NvbWUgQnVyc3QnLFxuICAgIGFiaWxpdHlEZXNjOiAnVW5sZWFzaCBkaWdlc3RpdmUgZW56eW1lcyB0byBuZXV0cmFsaXplIG5lYXJieSByb2d1ZSBwYXRob2dlbnMuJyxcbiAgICBtb2JpbGVIaW50OiAnRHJhZyBhbnl3aGVyZSB0byBzd2ltICYgZW5ndWxmIHByZXkgXHUwMEI3IFRhcCBMeXNvc29tZSBCdXJzdCcsXG4gICAgZGVza3RvcEhpbnQ6ICdXQVNEIC8gQXJyb3dzIG9yIERyYWcgdG8gc3dpbSAmIGVuZ3VsZiBcdTAwQjcgU1BBQ0UgZm9yIEx5c29zb21lIEJ1cnN0JyxcbiAgICBzaGlmdE5hbWU6ICdJTU1VTkUgUEFUSE9HRU4gU1VSR0UnLFxuICAgIHNoaWZ0RGVzYzogJ0hvc3RpbGUgcGhhZ2VzICYgYmFjdGVyaWEgZmxvb2QgdGhlIHBsYXNtYSEgRGlnZXN0IG9yIGV2YWRlIScsXG4gICAgcmVzb3VyY2VOYW1lOiAnTnV0cmllbnQgUHJleScsXG4gICAgZGVmYXVsdE9yZ2FuZWxsZXM6IFsnZmxleGlibGVfbWVtYnJhbmUnLCAnbnVjbGV1cycsICdseXNvc29tZSddLFxuICB9LFxuICB2ZW50OiB7XG4gICAgaWQ6ICd2ZW50JyxcbiAgICBuYW1lOiAnSG90IFZvbGNhbmljIFZlbnQnLFxuICAgIGNlbGxUeXBlOiAncHJva2FyeW90ZScsXG4gICAgY2VsbExhYmVsOiAnUHJva2FyeW90ZScsXG4gICAgYmdLZXk6ICdiZ192ZW50JyxcbiAgICBwcmltYXJ5Q29sb3I6IDB4ZmZiZTRmLFxuICAgIGFjY2VudEhleDogJyNmZmJlNGYnLFxuICAgIGFiaWxpdHlOYW1lOiAnRmxhZ2VsbHVtIERhc2gnLFxuICAgIGFiaWxpdHlEZXNjOiAnV2hpcCBmbGFnZWxsdW0gZm9yIGEgaGlnaC1zcGVlZCB0aGVybWFsLXNoaWVsZGVkIGRvZGdlIGJ1cnN0LicsXG4gICAgbW9iaWxlSGludDogJ0RyYWcgdG8gZGFydCAmIGhhcnZlc3QgbWluZXJhbHMgXHUwMEI3IFRhcCBGbGFnZWxsdW0gRGFzaCB0byBkb2RnZSBmbGFyZXMnLFxuICAgIGRlc2t0b3BIaW50OiAnV0FTRCAvIEFycm93cyBvciBEcmFnIHRvIGRhcnQgXHUwMEI3IFNQQUNFIGZvciBGbGFnZWxsdW0gRGFzaCcsXG4gICAgc2hpZnROYW1lOiAnVEhFUk1BTCBWRU5UIEZMQVJFJyxcbiAgICBzaGlmdERlc2M6ICdTdXBlcmhlYXRlZCBwbHVtZXMgZXJ1cHQhIERhc2ggY2xlYXIgb3IgYnJhY2Ugd2l0aCBQZXB0aWRvZ2x5Y2FuLicsXG4gICAgcmVzb3VyY2VOYW1lOiAnVGhlcm1hbCBNaW5lcmFsJyxcbiAgICBkZWZhdWx0T3JnYW5lbGxlczogWydwZXB0aWRvZ2x5Y2FuJywgJ251Y2xlb2lkJywgJ2ZsYWdlbGx1bSddLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE9SR0FORUxMRVM6IE9yZ2FuZWxsZURlZltdID0gW1xuICB7XG4gICAgaWQ6ICdjZWxsX3dhbGwnLFxuICAgIG5hbWU6ICdDZWxsdWxvc2UgV2FsbCcsXG4gICAgc2hvcnRUYWc6ICcrREVGICtUVVJHJyxcbiAgICBzcHJpdGVLZXk6IG51bGwsXG4gICAgc3dhdGNoSWNvbjogJ1x1MkIyMScsXG4gICAgY29sb3I6ICcjMzRmNWE4JyxcbiAgICBhbGxvd2VkQ2VsbFR5cGVzOiBbJ3BsYW50J10sXG4gICAgaXNFbnZlbG9wZTogdHJ1ZSxcbiAgICBtYXhDb3VudDogMixcbiAgICBkZXNjcmlwdGlvbjogJ1JpZ2lkIGNlbGx1bG9zZSBiYXJyaWVyIHRoYXQgcHJldmVudHMgb3Ntb3RpYyBidXJzdGluZyBhbmQgc2hpZWxkcyBhZ2FpbnN0IHBhdGhvZ2VuIGF0dGFja3MuJyxcbiAgICBsb2NrUmVhc29uczoge1xuICAgICAgYW5pbWFsOiAnQW5pbWFsIGNlbGxzIGxhY2sgcmlnaWQgY2VsbCB3YWxscyBzbyB0aGV5IGNhbiBtb3ZlIGFuZCBlbmd1bGYgcHJleS4nLFxuICAgICAgcHJva2FyeW90ZTogJ1Byb2thcnlvdGVzIHVzZSBwZXB0aWRvZ2x5Y2FuIHdhbGxzLCBub3QgcGxhbnQgY2VsbHVsb3NlIHdhbGxzLicsXG4gICAgfSxcbiAgICBzdGF0czogeyBlbmVyZ3k6IDAsIHR1cmdvcjogMjAsIGRlZmVuc2U6IDIyLCBtb2JpbGl0eTogMCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjZW50cmFsX3ZhY3VvbGUnLFxuICAgIG5hbWU6ICdDZW50cmFsIFZhY3VvbGUnLFxuICAgIHNob3J0VGFnOiAnK1dBVEVSJyxcbiAgICBzcHJpdGVLZXk6ICdvcmdfdmFjdW9sZScsXG4gICAgc3dhdGNoSWNvbjogJ1x1MjVDOScsXG4gICAgY29sb3I6ICcjMzhlOGZmJyxcbiAgICBhbGxvd2VkQ2VsbFR5cGVzOiBbJ3BsYW50J10sXG4gICAgbWF4Q291bnQ6IDIsXG4gICAgZGVzY3JpcHRpb246ICdMYXJnZSB3YXRlciByZXNlcnZvaXIgdGhhdCBtYWludGFpbnMgdHVyZ29yIHByZXNzdXJlIGR1cmluZyBkcnkgbWVhZG93IGRyb3VnaHRzLicsXG4gICAgbG9ja1JlYXNvbnM6IHtcbiAgICAgIGFuaW1hbDogJ0xhcmdlIGNlbnRyYWwgdmFjdW9sZXMgYXJlIHNwZWNpYWxpemVkIHBsYW50IGNlbGwgc3RydWN0dXJlcy4nLFxuICAgICAgcHJva2FyeW90ZTogJ1Byb2thcnlvdGVzIGxhY2sgbGFyZ2UgbWVtYnJhbmUtYm91bmQgY2VudHJhbCB2YWN1b2xlcy4nLFxuICAgIH0sXG4gICAgc3RhdHM6IHsgZW5lcmd5OiA1LCB0dXJnb3I6IDM1LCBkZWZlbnNlOiA4LCBtb2JpbGl0eTogMCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaGxvcm9wbGFzdCcsXG4gICAgbmFtZTogJ0NobG9yb3BsYXN0JyxcbiAgICBzaG9ydFRhZzogJytTT0xBUicsXG4gICAgc3ByaXRlS2V5OiAnb3JnX2NobG9yb3BsYXN0JyxcbiAgICBzd2F0Y2hJY29uOiAnXHUyNUM4JyxcbiAgICBjb2xvcjogJyMyZGY1NzgnLFxuICAgIGFsbG93ZWRDZWxsVHlwZXM6IFsncGxhbnQnXSxcbiAgICBtYXhDb3VudDogNCxcbiAgICBkZXNjcmlwdGlvbjogJ0VtZXJhbGQgcGhvdG9zeW50aGV0aWMgb3JnYW5lbGxlIHRoYXQgaGFydmVzdHMgc3VubGlnaHQgbW90ZXMgaW50byBjZWxsdWxhciBlbmVyZ3kuJyxcbiAgICBsb2NrUmVhc29uczoge1xuICAgICAgYW5pbWFsOiAnUGxhbnQgY2VsbHMgb25seSBcdTIwMTQgYW5pbWFsIGNlbGxzIGNhbm5vdCBwaG90b3N5bnRoZXNpemUuJyxcbiAgICAgIHByb2thcnlvdGU6ICdQcm9rYXJ5b3RlcyBsYWNrIG1lbWJyYW5lLWJvdW5kIGNobG9yb3BsYXN0cy4nLFxuICAgIH0sXG4gICAgc3RhdHM6IHsgZW5lcmd5OiAyOCwgdHVyZ29yOiAwLCBkZWZlbnNlOiAwLCBtb2JpbGl0eTogMCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdudWNsZXVzJyxcbiAgICBuYW1lOiAnVmlvbGV0IE51Y2xldXMnLFxuICAgIHNob3J0VGFnOiAnK0NPTlRST0wnLFxuICAgIHNwcml0ZUtleTogJ29yZ19udWNsZXVzJyxcbiAgICBzd2F0Y2hJY29uOiAnXHUyNUNFJyxcbiAgICBjb2xvcjogJyNjMDdiZmYnLFxuICAgIGFsbG93ZWRDZWxsVHlwZXM6IFsncGxhbnQnLCAnYW5pbWFsJ10sXG4gICAgbWF4Q291bnQ6IDEsXG4gICAgZGVzY3JpcHRpb246ICdFdWthcnlvdGljIGdlbmV0aWMgY29tbWFuZCBjZW50ZXIuIEJvb3N0cyBvcmdhbmVsbGUgZWZmaWNpZW5jeSBhbmQgcGFzc2l2ZSBodWxsIHJlcGFpci4nLFxuICAgIGxvY2tSZWFzb25zOiB7XG4gICAgICBwcm9rYXJ5b3RlOiAnUHJva2FyeW90ZXMgbGFjayBtZW1icmFuZS1ib3VuZCBudWNsZWk7IEROQSBmbG9hdHMgaW4gYSBudWNsZW9pZC4nLFxuICAgIH0sXG4gICAgc3RhdHM6IHsgZW5lcmd5OiAxNSwgdHVyZ29yOiAxMCwgZGVmZW5zZTogMTAsIG1vYmlsaXR5OiA4IH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ21pdG9jaG9uZHJpb24nLFxuICAgIG5hbWU6ICdNaXRvY2hvbmRyaW9uJyxcbiAgICBzaG9ydFRhZzogJytBVFAnLFxuICAgIHNwcml0ZUtleTogJ29yZ19taXRvY2hvbmRyaW9uJyxcbiAgICBzd2F0Y2hJY29uOiAnXHUyNzU2JyxcbiAgICBjb2xvcjogJyNmZjlkM2InLFxuICAgIGFsbG93ZWRDZWxsVHlwZXM6IFsncGxhbnQnLCAnYW5pbWFsJ10sXG4gICAgbWF4Q291bnQ6IDMsXG4gICAgZGVzY3JpcHRpb246ICdFdWthcnlvdGljIEFUUCBwb3dlcmhvdXNlIHRoYXQgY29udmVydHMgbnV0cmllbnRzIGludG8gc3VzdGFpbmVkIGVuZXJneSByZXNlcnZlcy4nLFxuICAgIGxvY2tSZWFzb25zOiB7XG4gICAgICBwcm9rYXJ5b3RlOiAnUHJva2FyeW90ZXMgbGFjayBtZW1icmFuZS1ib3VuZCBtaXRvY2hvbmRyaWEuJyxcbiAgICB9LFxuICAgIHN0YXRzOiB7IGVuZXJneTogMjYsIHR1cmdvcjogMCwgZGVmZW5zZTogMCwgbW9iaWxpdHk6IDEyIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZsZXhpYmxlX21lbWJyYW5lJyxcbiAgICBuYW1lOiAnRmxleCBNZW1icmFuZScsXG4gICAgc2hvcnRUYWc6ICcrRU5HVUxGJyxcbiAgICBzcHJpdGVLZXk6IG51bGwsXG4gICAgc3dhdGNoSWNvbjogJ1x1MjVFRicsXG4gICAgY29sb3I6ICcjYjQ4ZWZmJyxcbiAgICBhbGxvd2VkQ2VsbFR5cGVzOiBbJ2FuaW1hbCddLFxuICAgIGlzRW52ZWxvcGU6IHRydWUsXG4gICAgbWF4Q291bnQ6IDIsXG4gICAgZGVzY3JpcHRpb246ICdQbGlhYmxlIHBob3NwaG9saXBpZCBwbGFzbWEgbWVtYnJhbmUgZW5hYmxpbmcgc3dpZnQgc3RlZXJpbmcgYW5kIGVuZ3VsZmluZyBwcmV5LicsXG4gICAgbG9ja1JlYXNvbnM6IHtcbiAgICAgIHBsYW50OiAnUGxhbnQgY2VsbHMgYXJlIGVuY2xvc2VkIGJ5IGEgcmlnaWQgY2VsbHVsb3NlIHdhbGwgaW5zdGVhZCBvZiBhIGJhcmUgZmxleGlibGUgbWVtYnJhbmUuJyxcbiAgICAgIHByb2thcnlvdGU6ICdWb2xjYW5pYyBwcm9rYXJ5b3RlcyByZXF1aXJlIGEgdG91Z2ggcGVwdGlkb2dseWNhbiBjYXBzdWxlLicsXG4gICAgfSxcbiAgICBzdGF0czogeyBlbmVyZ3k6IDUsIHR1cmdvcjogMTAsIGRlZmVuc2U6IDgsIG1vYmlsaXR5OiAyOCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdseXNvc29tZScsXG4gICAgbmFtZTogJ0x5c29zb21lJyxcbiAgICBzaG9ydFRhZzogJytESUdFU1QnLFxuICAgIHNwcml0ZUtleTogJ29yZ19seXNvc29tZScsXG4gICAgc3dhdGNoSWNvbjogJ1x1MjcyNicsXG4gICAgY29sb3I6ICcjZmY1ZWI4JyxcbiAgICBhbGxvd2VkQ2VsbFR5cGVzOiBbJ2FuaW1hbCddLFxuICAgIG1heENvdW50OiAzLFxuICAgIGRlc2NyaXB0aW9uOiAnRW56eW1lLXBhY2tlZCB2ZXNpY2xlIHRoYXQgZGlnZXN0cyBlbmd1bGZlZCBwcmV5IGFuZCBvYmxpdGVyYXRlcyBhdHRhY2tpbmcgcGF0aG9nZW5zLicsXG4gICAgbG9ja1JlYXNvbnM6IHtcbiAgICAgIHBsYW50OiAnQW5pbWFsIGNlbGxzIHNwZWNpYWxpemUgaW4gbHlzb3NvbWVzIGZvciBwaGFnb2N5dGljIGRpZ2VzdGlvbi4nLFxuICAgICAgcHJva2FyeW90ZTogJ1Byb2thcnlvdGVzIGxhY2sgbWVtYnJhbmUtYm91bmQgbHlzb3NvbWVzLicsXG4gICAgfSxcbiAgICBzdGF0czogeyBlbmVyZ3k6IDEwLCB0dXJnb3I6IDAsIGRlZmVuc2U6IDE4LCBtb2JpbGl0eTogNCB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb250cmFjdGlsZV92ZXNpY2xlJyxcbiAgICBuYW1lOiAnV2F0ZXIgVmVzaWNsZScsXG4gICAgc2hvcnRUYWc6ICcrT1NNTycsXG4gICAgc3ByaXRlS2V5OiAnb3JnX3ZhY3VvbGUnLFxuICAgIHN3YXRjaEljb246ICdcdTI1Q0MnLFxuICAgIGNvbG9yOiAnIzUyZDFmZicsXG4gICAgYWxsb3dlZENlbGxUeXBlczogWydhbmltYWwnXSxcbiAgICBtYXhDb3VudDogMixcbiAgICBkZXNjcmlwdGlvbjogJ0NvbXBhY3QgYW5pbWFsIG9zbW9yZWd1bGF0b3J5IHZlc2ljbGUgdGhhdCBzdGFiaWxpemVzIHdhdGVyIGJhbGFuY2UgaW4gdGhlIGJsb29kc3RyZWFtLicsXG4gICAgbG9ja1JlYXNvbnM6IHtcbiAgICAgIHBsYW50OiAnUGxhbnQgY2VsbHMgcmVseSBvbiB0aGVpciBDZW50cmFsIFZhY3VvbGUgZm9yIHR1cmdvciByZWd1bGF0aW9uLicsXG4gICAgICBwcm9rYXJ5b3RlOiAnUHJva2FyeW90ZXMgbGFjayBtZW1icmFuZS1ib3VuZCBjb250cmFjdGlsZSB2ZXNpY2xlcy4nLFxuICAgIH0sXG4gICAgc3RhdHM6IHsgZW5lcmd5OiAwLCB0dXJnb3I6IDI1LCBkZWZlbnNlOiA2LCBtb2JpbGl0eTogNiB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXB0aWRvZ2x5Y2FuJyxcbiAgICBuYW1lOiAnUGVwdGlkbyBDYXBzdWxlJyxcbiAgICBzaG9ydFRhZzogJytIRUFUIERFRicsXG4gICAgc3ByaXRlS2V5OiBudWxsLFxuICAgIHN3YXRjaEljb246ICdcdTJCMkQnLFxuICAgIGNvbG9yOiAnI2ZmYmU0ZicsXG4gICAgYWxsb3dlZENlbGxUeXBlczogWydwcm9rYXJ5b3RlJ10sXG4gICAgaXNFbnZlbG9wZTogdHJ1ZSxcbiAgICBtYXhDb3VudDogMixcbiAgICBkZXNjcmlwdGlvbjogJ0hlYXQtcmVzaXN0YW50IHByb2thcnlvdGljIHBlcHRpZG9nbHljYW4gZW52ZWxvcGUgc2hpZWxkaW5nIGFnYWluc3Qgdm9sY2FuaWMgdmVudCBmbGFyZXMuJyxcbiAgICBsb2NrUmVhc29uczoge1xuICAgICAgcGxhbnQ6ICdQbGFudCBjZWxscyBidWlsZCBjZWxsdWxvc2Ugd2FsbHMgcmF0aGVyIHRoYW4gYmFjdGVyaWFsIHBlcHRpZG9nbHljYW4uJyxcbiAgICAgIGFuaW1hbDogJ0FuaW1hbCBjZWxscyBoYXZlIG5vIGNlbGwgd2FsbCBvciBiYWN0ZXJpYWwgY2Fwc3VsZS4nLFxuICAgIH0sXG4gICAgc3RhdHM6IHsgZW5lcmd5OiAwLCB0dXJnb3I6IDIwLCBkZWZlbnNlOiAyNCwgbW9iaWxpdHk6IDQgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbnVjbGVvaWQnLFxuICAgIG5hbWU6ICdDaXJjdWxhciBOdWNsZW9pZCcsXG4gICAgc2hvcnRUYWc6ICcrQURBUFQnLFxuICAgIHNwcml0ZUtleTogJ29yZ19udWNsZW9pZCcsXG4gICAgc3dhdGNoSWNvbjogJ1x1MjIxRScsXG4gICAgY29sb3I6ICcjMzhlOGZmJyxcbiAgICBhbGxvd2VkQ2VsbFR5cGVzOiBbJ3Byb2thcnlvdGUnXSxcbiAgICBtYXhDb3VudDogMSxcbiAgICBkZXNjcmlwdGlvbjogJ0ZyZWUtZmxvYXRpbmcgY2lyY3VsYXIgYmFjdGVyaWFsIEROQSByaW5nIGVuYWJsaW5nIHJhcGlkIHByb3RlaW4gc3ludGhlc2lzICYgY2xvbmluZy4nLFxuICAgIGxvY2tSZWFzb25zOiB7XG4gICAgICBwbGFudDogJ0V1a2FyeW90aWMgcGxhbnQgY2VsbHMgaG91c2UgRE5BIGluc2lkZSBhIG1lbWJyYW5lLWJvdW5kIFZpb2xldCBOdWNsZXVzLicsXG4gICAgICBhbmltYWw6ICdFdWthcnlvdGljIGFuaW1hbCBjZWxscyBob3VzZSBETkEgaW5zaWRlIGEgbWVtYnJhbmUtYm91bmQgVmlvbGV0IE51Y2xldXMuJyxcbiAgICB9LFxuICAgIHN0YXRzOiB7IGVuZXJneTogMTYsIHR1cmdvcjogMTIsIGRlZmVuc2U6IDEwLCBtb2JpbGl0eTogMTAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAncmlib3NvbWUnLFxuICAgIG5hbWU6ICdSaWJvc29tZSBDaGFpbicsXG4gICAgc2hvcnRUYWc6ICcrUkVQQUlSJyxcbiAgICBzcHJpdGVLZXk6ICdvcmdfcmlib3NvbWUnLFxuICAgIHN3YXRjaEljb246ICdcdTIyRUYnLFxuICAgIGNvbG9yOiAnIzdjZmZjYicsXG4gICAgYWxsb3dlZENlbGxUeXBlczogWydwbGFudCcsICdhbmltYWwnLCAncHJva2FyeW90ZSddLFxuICAgIG1heENvdW50OiAzLFxuICAgIGRlc2NyaXB0aW9uOiAnVW5pdmVyc2FsIHByb3RlaW4gZmFjdG9yeSBwcmVzZW50IGluIEFMTCBjZWxsIHR5cGVzISBBY2NlbGVyYXRlcyByZXBhaXIgJiBudXRyaWVudCB5aWVsZC4nLFxuICAgIGxvY2tSZWFzb25zOiB7fSxcbiAgICBzdGF0czogeyBlbmVyZ3k6IDE0LCB0dXJnb3I6IDgsIGRlZmVuc2U6IDgsIG1vYmlsaXR5OiA2IH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZsYWdlbGx1bScsXG4gICAgbmFtZTogJ0ZsYWdlbGx1bSBXaGlwJyxcbiAgICBzaG9ydFRhZzogJytEQVNIJyxcbiAgICBzcHJpdGVLZXk6IG51bGwsXG4gICAgc3dhdGNoSWNvbjogJ1x1MzAzMCcsXG4gICAgY29sb3I6ICcjNGVmN2ZmJyxcbiAgICBhbGxvd2VkQ2VsbFR5cGVzOiBbJ3Byb2thcnlvdGUnXSxcbiAgICBpc0VudmVsb3BlOiB0cnVlLFxuICAgIG1heENvdW50OiAyLFxuICAgIGRlc2NyaXB0aW9uOiAnUm90YXJ5IHByb2thcnlvdGljIHRhaWwgd2hpcCBncmFudGluZyBibGlzdGVyaW5nIHNwZWVkIGFuZCBkYXNoLWRvZGdpbmcuJyxcbiAgICBsb2NrUmVhc29uczoge1xuICAgICAgcGxhbnQ6ICdBbmNob3JlZCBwbGFudCBjZWxscyBkbyBub3QgZ3JvdyBwcm9wdWxzaW9uIGZsYWdlbGxhLicsXG4gICAgICBhbmltYWw6ICdUaGlzIG1vYmlsZSBtYWNyb3BoYWdlIHN0ZWVycyB2aWEgaXRzIEZsZXhpYmxlIE1lbWJyYW5lIGluc3RlYWQuJyxcbiAgICB9LFxuICAgIHN0YXRzOiB7IGVuZXJneTogMCwgdHVyZ29yOiAwLCBkZWZlbnNlOiA0LCBtb2JpbGl0eTogMzQgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hlbW9fdmVudCcsXG4gICAgbmFtZTogJ0NoZW1vLVZlbnQgU3ludGgnLFxuICAgIHNob3J0VGFnOiAnK0NIRU1PJyxcbiAgICBzcHJpdGVLZXk6ICdvcmdfY2hlbW9fdmVudCcsXG4gICAgc3dhdGNoSWNvbjogJ1x1MjczNCcsXG4gICAgY29sb3I6ICcjZmY5ZDNiJyxcbiAgICBhbGxvd2VkQ2VsbFR5cGVzOiBbJ3Byb2thcnlvdGUnXSxcbiAgICBtYXhDb3VudDogMyxcbiAgICBkZXNjcmlwdGlvbjogJ0V4dHJlbW9waGlsZSBlbnp5bWUgY29tcGxleCBjb252ZXJ0aW5nIHZvbGNhbmljIHN1bGZ1ciBtaW5lcmFscyBkaXJlY3RseSBpbnRvIGVuZXJneS4nLFxuICAgIGxvY2tSZWFzb25zOiB7XG4gICAgICBwbGFudDogJ0V4Y2x1c2l2ZSB0byBleHRyZW1vcGhpbGUgcHJva2FyeW90ZXM7IHBsYW50IGNlbGxzIHVzZSBDaGxvcm9wbGFzdHMuJyxcbiAgICAgIGFuaW1hbDogJ0V4Y2x1c2l2ZSB0byBleHRyZW1vcGhpbGUgcHJva2FyeW90ZXMuJyxcbiAgICB9LFxuICAgIHN0YXRzOiB7IGVuZXJneTogMzAsIHR1cmdvcjogMTAsIGRlZmVuc2U6IDYsIG1vYmlsaXR5OiAwIH0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgT1JHQU5FTExFX01BUDogUmVjb3JkPE9yZ2FuZWxsZUlkLCBPcmdhbmVsbGVEZWY+ID0gT1JHQU5FTExFUy5yZWR1Y2UoXG4gIChhY2MsIG8pID0+IHtcbiAgICBhY2Nbby5pZF0gPSBvO1xuICAgIHJldHVybiBhY2M7XG4gIH0sXG4gIHt9IGFzIFJlY29yZDxPcmdhbmVsbGVJZCwgT3JnYW5lbGxlRGVmPlxuKTtcblxuZXhwb3J0IGNvbnN0IE1VVEFUSU9OUzogTXV0YXRpb25EZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnaHlwZXJfcGhvdG9zeW50aCcsXG4gICAgbmFtZTogJ0h5cGVyLU1ldGFib2xpc20nLFxuICAgIHRhZzogJyszNSUgRU5FUkdZIEdBSU4nLFxuICAgIGRlc2M6ICdDaGxvcm9wbGFzdHMsIE1pdG9jaG9uZHJpYSwgYW5kIENoZW1vLVZlbnRzIHlpZWxkIDM1JSBtb3JlIGVuZXJneSBmcm9tIGV2ZXJ5IHJlc291cmNlLicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLmVuZXJneUdhaW5NdWx0ICo9IDEuMzU7XG4gICAgICBtLnNvbGFyTXVsdCAqPSAxLjM7XG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3Ntb3RpY19idWZmZXInLFxuICAgIG5hbWU6ICdPc21vdGljIEFxdWFwb3JpbnMnLFxuICAgIHRhZzogJy0zMCUgV0FURVIgRFJBSU4nLFxuICAgIGRlc2M6ICdTZWxlY3RpdmUgd2F0ZXIgY2hhbm5lbHMgY3V0IGRyb3VnaHQgJiBzYWxpbml0eSBldmFwb3JhdGlvbiBieSAzMCUuJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0ud2F0ZXJEcmFpbk11bHQgKj0gMC43O1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlaW5mb3JjZWRfZW52ZWxvcGUnLFxuICAgIG5hbWU6ICdDcm9zcy1MaW5rZWQgQXJtb3InLFxuICAgIHRhZzogJyszNSUgREVGRU5TRScsXG4gICAgZGVzYzogJ0ZvcnRpZmllcyBjZWxsIHdhbGxzLCBtZW1icmFuZXMsIGFuZCBjYXBzdWxlcyBhZ2FpbnN0IHBhdGhvZ2VuIGJpdGVzICYgdGhlcm1hbCBmbGFyZXMuJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0uZGVmZW5zZU11bHQgKj0gMS4zNTtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdlbnp5bWVfb3ZlcmRyaXZlJyxcbiAgICBuYW1lOiAnQ2F0YWx5dGljIFN1cmdlJyxcbiAgICB0YWc6ICcrNDUlIFBVTFNFIFBPV0VSJyxcbiAgICBkZXNjOiAnQW1wbGlmaWVzIFR1cmdvciBQdWxzZSwgTHlzb3NvbWUgQnVyc3QsIGFuZCBGbGFnZWxsdW0gRGFzaCByYWRpdXMgJiBrbm9ja2JhY2suJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0uYWJpbGl0eVBvd2VyTXVsdCAqPSAxLjQ1O1xuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2N5dG9za2VsZXRvbl9ib29zdCcsXG4gICAgbmFtZTogJ0R5bmFtaWMgQ3l0b3NrZWxldG9uJyxcbiAgICB0YWc6ICcrMSBPUkdBTkVMTEUgU0xPVCcsXG4gICAgZGVzYzogJ0V4cGFuZHMgaW50ZXJuYWwgY2VsbHVsYXIgc2NhZmZvbGRpbmcgdG8gZml0ICsxIGFkZGl0aW9uYWwgb3JnYW5lbGxlIGluIEJ1aWxkIFBoYXNlLicsXG4gICAgYXBwbHk6IChtKSA9PiB7XG4gICAgICBtLmV4dHJhU2xvdHMgKz0gMTtcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdraW5ldGljX2NpbGlhJyxcbiAgICBuYW1lOiAnSHlkcm9keW5hbWljIEdsaWRlJyxcbiAgICB0YWc6ICcrMzAlIE1PQklMSVRZJyxcbiAgICBkZXNjOiAnQm9vc3RzIHN3aW1taW5nIHRocnVzdCwgZW5ndWxmIHNwZWVkLCBhbmQgZmxhZ2VsbHVtIHByb3B1bHNpb24gdmVsb2NpdHkuJyxcbiAgICBhcHBseTogKG0pID0+IHtcbiAgICAgIG0ubW9iaWxpdHlNdWx0ICo9IDEuMztcbiAgICB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNQRUNJTUVOX1NLSU5TOiBTcGVjaW1lblNraW5bXSA9IFtcbiAge1xuICAgIGlkOiAnZW1lcmFsZF9mbHVvcicsXG4gICAgbmFtZTogJ0VtZXJhbGQgRmx1b3Jlc2NlbmNlJyxcbiAgICBkZXNjOiAnQ2xhc3NpYyBsdW1pbm91cyBncmVlbi1jeWFuIGxhYiBzdGFpbi4nLFxuICAgIG1lbWJyYW5lVGludDogMHgzNGY1YTgsXG4gICAgZ2xvd1RpbnQ6IDB4MzhlOGZmLFxuICAgIGN5dG9wbGFzbVRpbnQ6IDB4MGIzYTM2LFxuICAgIGFjY2VudEhleDogJyMzNGY1YTgnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd1bHRyYXZpb2xldF9zdGFpbicsXG4gICAgbmFtZTogJ1VsdHJhdmlvbGV0IFN0YWluJyxcbiAgICBkZXNjOiAnVml2aWQgcm95YWwgdmlvbGV0ICYgbWFnZW50YSBEQVBJIGZsdW9yZXNjZW5jZS4nLFxuICAgIG1lbWJyYW5lVGludDogMHhjMDdiZmYsXG4gICAgZ2xvd1RpbnQ6IDB4ZmY2YmU2LFxuICAgIGN5dG9wbGFzbVRpbnQ6IDB4MjYxMjQyLFxuICAgIGFjY2VudEhleDogJyNjMDdiZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhbWJlcl9kYXJrZmllbGQnLFxuICAgIG5hbWU6ICdBbWJlciBEYXJrZmllbGQnLFxuICAgIGRlc2M6ICdHb2xkZW4tb2NocmUgaHlkcm90aGVybWFsIGNvbnRyYXN0IHN0YWluLicsXG4gICAgbWVtYnJhbmVUaW50OiAweGZmYmU0ZixcbiAgICBnbG93VGludDogMHhmZjdiMzgsXG4gICAgY3l0b3BsYXNtVGludDogMHgzYTI0MGUsXG4gICAgYWNjZW50SGV4OiAnI2ZmYmU0ZicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FieXNzYWxfY3lhbicsXG4gICAgbmFtZTogJ0Jpb2x1bWluZXNjZW50IEFieXNzJyxcbiAgICBkZXNjOiAnRWxlY3RyaWMgZ2xhY2llci1ibHVlIGRlZXAtc2VhIGZsdW9yZXNjZW5jZS4nLFxuICAgIG1lbWJyYW5lVGludDogMHgzOGU4ZmYsXG4gICAgZ2xvd1RpbnQ6IDB4NTJmZmNiLFxuICAgIGN5dG9wbGFzbVRpbnQ6IDB4MGEyYjQyLFxuICAgIGFjY2VudEhleDogJyMzOGU4ZmYnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRNb2RpZmllcnMoc2tpbklkID0gJ2VtZXJhbGRfZmx1b3InKTogUnVuTW9kaWZpZXJzIHtcbiAgcmV0dXJuIHtcbiAgICBzb2xhck11bHQ6IDEsXG4gICAgZGVmZW5zZU11bHQ6IDEsXG4gICAgd2F0ZXJEcmFpbk11bHQ6IDEsXG4gICAgbW9iaWxpdHlNdWx0OiAxLFxuICAgIGFiaWxpdHlQb3dlck11bHQ6IDEsXG4gICAgZW5lcmd5R2Fpbk11bHQ6IDEsXG4gICAgY2xvbmVNdWx0aXBsaWVyOiAxLjAsXG4gICAgZXh0cmFTbG90czogMCxcbiAgICBza2luSWQsXG4gICAgbXV0YXRpb25zOiBbXSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVDZWxsU3RhdHMoXG4gIGhhYml0YXRJZDogSGFiaXRhdElkLFxuICBwbGFjZWQ6IFBsYWNlZE9yZ2FuZWxsZVtdLFxuICBtb2RzOiBSdW5Nb2RpZmllcnNcbik6IENlbGxTdGF0cyB7XG4gIGNvbnN0IGhhYiA9IEhBQklUQVRTW2hhYml0YXRJZF07XG4gIGxldCBtYXhFbmVyZ3kgPSAxMDA7XG4gIGxldCBtYXhXYXRlciA9IDEwMDtcbiAgbGV0IG1heEhwID0gMTAwO1xuICBsZXQgZGVmZW5zZSA9IGhhYi5jZWxsVHlwZSA9PT0gJ3BsYW50JyA/IDE0IDogaGFiLmNlbGxUeXBlID09PSAncHJva2FyeW90ZScgPyAxMiA6IDg7XG4gIGxldCBtb2JpbGl0eSA9IGhhYi5jZWxsVHlwZSA9PT0gJ3BsYW50JyA/IDAgOiBoYWIuY2VsbFR5cGUgPT09ICdhbmltYWwnID8gMTUwIDogMTg1O1xuICBsZXQgc29sYXJSYXRlID0gMDtcbiAgbGV0IGNoZW1vUmF0ZSA9IDA7XG4gIGxldCB3YXRlclJlZ2VuID0gMC41O1xuICBsZXQgYXRwRWZmaWNpZW5jeSA9IDE7XG4gIGxldCBseXNvc29tZVBvd2VyID0gMTtcbiAgbGV0IHJlcGFpclJhdGUgPSAwLjQ7XG5cbiAgZm9yIChjb25zdCBpdGVtIG9mIHBsYWNlZCkge1xuICAgIGNvbnN0IGRlZiA9IE9SR0FORUxMRV9NQVBbaXRlbS5pZF07XG4gICAgaWYgKCFkZWYpIGNvbnRpbnVlO1xuICAgIG1heEVuZXJneSArPSBkZWYuc3RhdHMuZW5lcmd5ICogMC42O1xuICAgIG1heFdhdGVyICs9IGRlZi5zdGF0cy50dXJnb3IgKiAwLjc7XG4gICAgZGVmZW5zZSArPSBkZWYuc3RhdHMuZGVmZW5zZTtcbiAgICBtYXhIcCArPSBkZWYuc3RhdHMuZGVmZW5zZSAqIDEuMTtcbiAgICBpZiAoaGFiLmNlbGxUeXBlICE9PSAncGxhbnQnKSB7XG4gICAgICBtb2JpbGl0eSArPSBkZWYuc3RhdHMubW9iaWxpdHkgKiAyLjQ7XG4gICAgfVxuXG4gICAgaWYgKGl0ZW0uaWQgPT09ICdjaGxvcm9wbGFzdCcpIHNvbGFyUmF0ZSArPSAzLjY7XG4gICAgaWYgKGl0ZW0uaWQgPT09ICdjaGVtb192ZW50JykgY2hlbW9SYXRlICs9IDMuNDtcbiAgICBpZiAoaXRlbS5pZCA9PT0gJ2NlbnRyYWxfdmFjdW9sZScpIHdhdGVyUmVnZW4gKz0gMi42O1xuICAgIGlmIChpdGVtLmlkID09PSAnY29udHJhY3RpbGVfdmVzaWNsZScpIHdhdGVyUmVnZW4gKz0gMi4wO1xuICAgIGlmIChpdGVtLmlkID09PSAnbWl0b2Nob25kcmlvbicpIGF0cEVmZmljaWVuY3kgKz0gMC4yNTtcbiAgICBpZiAoaXRlbS5pZCA9PT0gJ2x5c29zb21lJykgbHlzb3NvbWVQb3dlciArPSAwLjQ1O1xuICAgIGlmIChpdGVtLmlkID09PSAnbnVjbGV1cycgfHwgaXRlbS5pZCA9PT0gJ251Y2xlb2lkJykge1xuICAgICAgcmVwYWlyUmF0ZSArPSAxLjQ7XG4gICAgICBhdHBFZmZpY2llbmN5ICs9IDAuMTU7XG4gICAgfVxuICAgIGlmIChpdGVtLmlkID09PSAncmlib3NvbWUnKSB7XG4gICAgICByZXBhaXJSYXRlICs9IDEuMjtcbiAgICAgIGF0cEVmZmljaWVuY3kgKz0gMC4xMjtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG1heEVuZXJneTogTWF0aC5yb3VuZChtYXhFbmVyZ3kpLFxuICAgIG1heFdhdGVyOiBNYXRoLnJvdW5kKG1heFdhdGVyKSxcbiAgICBtYXhIcDogTWF0aC5yb3VuZChtYXhIcCksXG4gICAgZGVmZW5zZTogTWF0aC5yb3VuZChkZWZlbnNlICogbW9kcy5kZWZlbnNlTXVsdCksXG4gICAgbW9iaWxpdHk6IGhhYi5jZWxsVHlwZSA9PT0gJ3BsYW50JyA/IDAgOiBNYXRoLnJvdW5kKG1vYmlsaXR5ICogbW9kcy5tb2JpbGl0eU11bHQpLFxuICAgIHNvbGFyUmF0ZTogc29sYXJSYXRlICogbW9kcy5zb2xhck11bHQsXG4gICAgY2hlbW9SYXRlOiBjaGVtb1JhdGUgKiBtb2RzLmVuZXJneUdhaW5NdWx0LFxuICAgIHdhdGVyUmVnZW4sXG4gICAgYXRwRWZmaWNpZW5jeTogYXRwRWZmaWNpZW5jeSAqIG1vZHMuZW5lcmd5R2Fpbk11bHQsXG4gICAgbHlzb3NvbWVQb3dlcjogbHlzb3NvbWVQb3dlciAqIG1vZHMuYWJpbGl0eVBvd2VyTXVsdCxcbiAgICByZXBhaXJSYXRlLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2tpbkJ5SWQoaWQ6IHN0cmluZyk6IFNwZWNpbWVuU2tpbiB7XG4gIHJldHVybiBTUEVDSU1FTl9TS0lOUy5maW5kKChzKSA9PiBzLmlkID09PSBpZCkgPz8gU1BFQ0lNRU5fU0tJTlNbMF07XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEhBQklUQVRTLFxuICBIQUJJVEFUX09SREVSLFxuICBNVVRBVElPTlMsXG4gIE9SR0FORUxMRVMsXG4gIFNQRUNJTUVOX1NLSU5TLFxuICBjb21wdXRlQ2VsbFN0YXRzLFxufSBmcm9tICcuLi9kYXRhL2Jpb2xvZ3knO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lUGhhc2UsXG4gIEhhYml0YXRJZCxcbiAgTXV0YXRpb25EZWYsXG4gIE9yZ2FuZWxsZUlkLFxuICBQbGFjZWRPcmdhbmVsbGUsXG4gIFJ1bk1vZGlmaWVycyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZFNuYXBzaG90IHtcbiAgZW5lcmd5OiBudW1iZXI7XG4gIG1heEVuZXJneTogbnVtYmVyO1xuICB3YXRlcjogbnVtYmVyO1xuICBtYXhXYXRlcjogbnVtYmVyO1xuICBocDogbnVtYmVyO1xuICBtYXhIcDogbnVtYmVyO1xuICB0aW1lcjogbnVtYmVyO1xuICBzY29yZTogbnVtYmVyO1xuICBjbG9uZU11bHRpcGxpZXI6IG51bWJlcjtcbiAgYWJpbGl0eUNvb2xkb3duOiBudW1iZXI7XG4gIGFiaWxpdHlNYXhDb29sZG93bjogbnVtYmVyO1xuICBhYmlsaXR5TmFtZTogc3RyaW5nO1xuICBzaGlmdEJhbm5lcjogc3RyaW5nIHwgbnVsbDtcbiAgc2hpZnREYW5nZXI6IGJvb2xlYW47XG4gIGRhbmdlclB1bHNlOiBudW1iZXI7IC8vIDAuLjFcbn1cblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlVSSB7XG4gIHB1YmxpYyByZWFkb25seSBldmVudHMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG5cbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgYnVpbGRVSSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWlsZC11aScpITtcbiAgcHJpdmF0ZSBzdXJ2aXZhbFVJID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1cnZpdmFsLXVpJykhO1xuICBwcml2YXRlIGxhYlNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItc2NyZWVuJykhO1xuICBwcml2YXRlIGdhbWVvdmVyU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXNjcmVlbicpITtcbiAgcHJpdmF0ZSBkYW5nZXJWaWduZXR0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkYW5nZXItdmlnbmV0dGUnKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZUhhYml0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhhYml0YXRzJykhO1xuICBwcml2YXRlIHRpdGxlQmVzdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKSE7XG4gIHByaXZhdGUgYnRuU3RhcnRHYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYnVpbGRCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWlsZC1oYWJpdGF0LWJhZGdlJykhO1xuICBwcml2YXRlIGJ1aWxkTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWlsZC1oYWJpdGF0LW5hbWUnKSE7XG4gIHByaXZhdGUgc3RhdEVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWVuZXJneScpITtcbiAgcHJpdmF0ZSBzdGF0VHVyZ29yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtdHVyZ29yJykhO1xuICBwcml2YXRlIHN0YXREZWZlbnNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtZGVmZW5zZScpITtcbiAgcHJpdmF0ZSBzdGF0TW9iaWxpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1tb2JpbGl0eScpITtcbiAgcHJpdmF0ZSBidWlsZFRvb2x0aXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnVpbGQtdG9vbHRpcCcpITtcbiAgcHJpdmF0ZSBvcmdhbmVsbGVEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZ2FuZWxsZS1kb2NrJykhO1xuICBwcml2YXRlIGJ1aWxkU2xvdENvdW50ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnVpbGQtc2xvdC1jb3VudGVyJykhO1xuICBwcml2YXRlIGJ0bkxhdW5jaFN1cnZpdmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gtc3Vydml2YWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZhbEVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZW5lcmd5JykhO1xuICBwcml2YXRlIGJhckVuZXJneSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItZW5lcmd5JykhO1xuICBwcml2YXRlIHZhbFdhdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC13YXRlcicpITtcbiAgcHJpdmF0ZSBiYXJXYXRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItd2F0ZXInKSE7XG4gIHByaXZhdGUgdmFsSHAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWhwJykhO1xuICBwcml2YXRlIGJhckhwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1ocCcpITtcbiAgcHJpdmF0ZSB2YWxUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdGltZXInKSE7XG4gIHByaXZhdGUgdmFsU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNjb3JlJykhO1xuICBwcml2YXRlIHZhbE11bHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLW11bHQnKSE7XG4gIHByaXZhdGUgZXZlbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtYmFubmVyJykhO1xuICBwcml2YXRlIHN1cnZDb250cm9sSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdXJ2LWNvbnRyb2wtaGludCcpITtcbiAgcHJpdmF0ZSBidG5BYmlsaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hYmlsaXR5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYWJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItdGl0bGUnKSE7XG4gIHByaXZhdGUgbGFiU2NvcmVEaXNwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1zY29yZS1kaXNwbGF5JykhO1xuICBwcml2YXRlIGxhYk11dGF0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYWItbXV0YXRpb25zJykhO1xuICBwcml2YXRlIGxhYkNsb25lc1NraW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1jbG9uZXMtc2tpbnMnKSE7XG4gIHByaXZhdGUgbGFiTmV4dEhhYml0YXRJbmZvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xhYi1uZXh0LWhhYml0YXQtaW5mbycpITtcbiAgcHJpdmF0ZSBidG5OZXh0Um91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtcm91bmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdhbWVvdmVyUmVhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXJlYXNvbicpITtcbiAgcHJpdmF0ZSBnYW1lb3ZlclRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci10aXAnKSE7XG4gIHByaXZhdGUgZ29TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zY29yZScpITtcbiAgcHJpdmF0ZSBnb1JvdW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXJvdW5kJykhO1xuICBwcml2YXRlIGdvQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1iZXN0JykhO1xuICBwcml2YXRlIGJ0blJldHJ5Um91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LXJvdW5kJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQmFja1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1iYWNrLXRpdGxlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZFN0YXJ0SGFiaXRhdDogSGFiaXRhdElkID0gJ21lYWRvdyc7XG4gIHByaXZhdGUgcGlja2VkTXV0YXRpb25JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGlja2VkQ2xvbmVCb251cyA9IDAuNTtcbiAgcHJpdmF0ZSBwaWNrZWRTa2luSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMucmVuZGVyVGl0bGVIYWJpdGF0cygpO1xuICAgIHRoaXMuYmluZFN0YXRpY0V2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnRHYW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhcnQtZ2FtZScsIHRoaXMuc2VsZWN0ZWRTdGFydEhhYml0YXQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgndG9nZ2xlLW11dGUnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTGF1bmNoU3Vydml2YWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdsYXVuY2gtc3Vydml2YWwnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQWJpbGl0eS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3RyaWdnZXItYWJpbGl0eScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0Um91bmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdsYWItY29uZmlybScsIHtcbiAgICAgICAgbXV0YXRpb25JZDogdGhpcy5waWNrZWRNdXRhdGlvbklkLFxuICAgICAgICBjbG9uZUJvbnVzOiB0aGlzLnBpY2tlZENsb25lQm9udXMsXG4gICAgICAgIHNraW5JZDogdGhpcy5waWNrZWRTa2luSWQsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmV0cnlSb3VuZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3JldHJ5LXJvdW5kJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkJhY2tUaXRsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2JhY2stdGl0bGUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZExhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnT0ZGJyA6ICdTRlgnO1xuICAgIHRoaXMuYnRuTXV0ZS5zdHlsZS5vcGFjaXR5ID0gbXV0ZWQgPyAnMC41NScgOiAnMSc7XG4gIH1cblxuICBwdWJsaWMgc2V0QmVzdFNjb3JlKGJlc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPSBgQmVzdCBCaW8tU2NvcmU6ICR7YmVzdH1gO1xuICB9XG5cbiAgcHVibGljIHNldFBoYXNlKHBoYXNlOiBHYW1lUGhhc2UpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmJ1aWxkVUkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdidWlsZCcpO1xuICAgIHRoaXMuc3Vydml2YWxVSS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmxhYlNjcmVlbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ2xhYicpO1xuICAgIHRoaXMuZ2FtZW92ZXJTY3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgaWYgKHBoYXNlICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuZGFuZ2VyVmlnbmV0dGUuc3R5bGUub3BhY2l0eSA9ICcwJztcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZUhhYml0YXRzKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVIYWJpdGF0cy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGlkIG9mIEhBQklUQVRfT1JERVIpIHtcbiAgICAgIGNvbnN0IGhhYiA9IEhBQklUQVRTW2lkXTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBoYWJpdGF0LWJ0biR7aWQgPT09IHRoaXMuc2VsZWN0ZWRTdGFydEhhYml0YXQgPyAnIHNlbGVjdGVkJyA6ICcnfWA7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImhhYi10eXBlXCIgc3R5bGU9XCJjb2xvcjoke2hhYi5hY2NlbnRIZXh9XCI+JHtoYWIuY2VsbExhYmVsfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJoYWItbmFtZVwiPiR7aGFiLm5hbWV9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFN0YXJ0SGFiaXRhdCA9IGlkO1xuICAgICAgICB0aGlzLnJlbmRlclRpdGxlSGFiaXRhdHMoKTtcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgncHJldmlldy1oYWJpdGF0JywgaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnRpdGxlSGFiaXRhdHMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyQnVpbGRQaGFzZShcbiAgICBoYWJpdGF0SWQ6IEhhYml0YXRJZCxcbiAgICByb3VuZDogbnVtYmVyLFxuICAgIHBsYWNlZDogUGxhY2VkT3JnYW5lbGxlW10sXG4gICAgbWF4U2xvdHM6IG51bWJlcixcbiAgICBtb2RzOiBSdW5Nb2RpZmllcnNcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaGFiID0gSEFCSVRBVFNbaGFiaXRhdElkXTtcbiAgICB0aGlzLmJ1aWxkQmFkZ2UudGV4dENvbnRlbnQgPSBgUk9VTkQgJHtyb3VuZH0gXHUwMEI3ICR7aGFiLmNlbGxMYWJlbC50b1VwcGVyQ2FzZSgpfWA7XG4gICAgdGhpcy5idWlsZEJhZGdlLnN0eWxlLmNvbG9yID0gaGFiLmFjY2VudEhleDtcbiAgICB0aGlzLmJ1aWxkTmFtZS50ZXh0Q29udGVudCA9IGhhYi5uYW1lO1xuXG4gICAgY29uc3Qgc3RhdHMgPSBjb21wdXRlQ2VsbFN0YXRzKGhhYml0YXRJZCwgcGxhY2VkLCBtb2RzKTtcbiAgICB0aGlzLnN0YXRFbmVyZ3kudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdHMubWF4RW5lcmd5KTtcbiAgICB0aGlzLnN0YXRUdXJnb3IudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdHMubWF4V2F0ZXIpO1xuICAgIHRoaXMuc3RhdERlZmVuc2UudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdHMuZGVmZW5zZSk7XG4gICAgdGhpcy5zdGF0TW9iaWxpdHkudGV4dENvbnRlbnQgPSBzdGF0cy5tb2JpbGl0eSA+IDAgPyBTdHJpbmcoc3RhdHMubW9iaWxpdHkpIDogJ0ZpeGVkJztcbiAgICB0aGlzLmJ1aWxkU2xvdENvdW50ZXIudGV4dENvbnRlbnQgPSBgU2xvdHM6ICR7cGxhY2VkLmxlbmd0aH0gLyAke21heFNsb3RzfWA7XG5cbiAgICAvLyBTaG93IGFsbCBsZWdhbGx5IGNvbXBhdGlibGUgb3JnYW5lbGxlcyBmb3IgdGhpcyBjZWxsIHR5cGUgcGx1cyB0aGUgbW9zdCBpbnN0cnVjdGl2ZVxuICAgIC8vIGNvbnRyYXN0aW5nIGxvY2tlZCBvcmdhbmVsbGVzIChjYXBwZWQgYXQgOCB0b3RhbCBzbyBldmVyeSBjYXJkIGZpdHMgY2xlYW5seSB3aXRob3V0IGNsaXBwaW5nKS5cbiAgICBjb25zdCBjb21wYXRpYmxlID0gT1JHQU5FTExFUy5maWx0ZXIoKG8pID0+IG8uYWxsb3dlZENlbGxUeXBlcy5pbmNsdWRlcyhoYWIuY2VsbFR5cGUpKTtcbiAgICBjb25zdCBrZXlMb2NrZWRJZHM6IFJlY29yZDxIYWJpdGF0SWQsIE9yZ2FuZWxsZUlkW10+ID0ge1xuICAgICAgbWVhZG93OiBbJ2ZsZXhpYmxlX21lbWJyYW5lJywgJ2x5c29zb21lJywgJ251Y2xlb2lkJ10sXG4gICAgICBibG9vZHN0cmVhbTogWydjZWxsX3dhbGwnLCAnY2hsb3JvcGxhc3QnLCAnbnVjbGVvaWQnXSxcbiAgICAgIHZlbnQ6IFsnbnVjbGV1cycsICdjaGxvcm9wbGFzdCcsICdtaXRvY2hvbmRyaW9uJ10sXG4gICAgfTtcbiAgICBjb25zdCBsb2NrZWRQb29sID0ga2V5TG9ja2VkSWRzW2hhYml0YXRJZF1cbiAgICAgIC5tYXAoKGlkKSA9PiBPUkdBTkVMTEVTLmZpbmQoKG8pID0+IG8uaWQgPT09IGlkKSlcbiAgICAgIC5maWx0ZXIoKG8pOiBvIGlzICh0eXBlb2YgT1JHQU5FTExFUylbbnVtYmVyXSA9PiBCb29sZWFuKG8pKTtcbiAgICBjb25zdCBtYXhMb2NrZWQgPSBNYXRoLm1heCgyLCA4IC0gY29tcGF0aWJsZS5sZW5ndGgpO1xuICAgIGNvbnN0IGRpc3BsYXllZCA9IFsuLi5jb21wYXRpYmxlLCAuLi5sb2NrZWRQb29sLnNsaWNlKDAsIG1heExvY2tlZCldO1xuXG4gICAgdGhpcy5vcmdhbmVsbGVEb2NrLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgb3JnIG9mIGRpc3BsYXllZCkge1xuICAgICAgY29uc3QgYWxsb3dlZCA9IG9yZy5hbGxvd2VkQ2VsbFR5cGVzLmluY2x1ZGVzKGhhYi5jZWxsVHlwZSk7XG4gICAgICBjb25zdCBjb3VudCA9IHBsYWNlZC5maWx0ZXIoKHApID0+IHAuaWQgPT09IG9yZy5pZCkubGVuZ3RoO1xuICAgICAgY29uc3QgYXRNYXggPSBjb3VudCA+PSBvcmcubWF4Q291bnQ7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBvcmctY2FyZCR7IWFsbG93ZWQgPyAnIGxvY2tlZCcgOiAnJ31gO1xuICAgICAgY2FyZC5kcmFnZ2FibGUgPSBhbGxvd2VkICYmICFhdE1heCAmJiBwbGFjZWQubGVuZ3RoIDwgbWF4U2xvdHM7XG5cbiAgICAgIGNvbnN0IGljb25IdG1sID0gb3JnLnNwcml0ZUtleVxuICAgICAgICA/IGA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzLyR7b3JnLnNwcml0ZUtleX0ucG5nXCIgYWx0PVwiJHtvcmcubmFtZX1cIiAvPmBcbiAgICAgICAgOiBgPGRpdiBjbGFzcz1cIm9yZy1zd2F0Y2hcIiBzdHlsZT1cImNvbG9yOiR7b3JnLmNvbG9yfTtib3JkZXItY29sb3I6JHtvcmcuY29sb3J9XCI+JHtvcmcuc3dhdGNoSWNvbn08L2Rpdj5gO1xuXG4gICAgICBjb25zdCB0YWdUZXh0ID0gIWFsbG93ZWRcbiAgICAgICAgPyAnTE9DS0VEJ1xuICAgICAgICA6IGNvdW50ID4gMFxuICAgICAgICAgID8gYCR7Y291bnR9LyR7b3JnLm1heENvdW50fSBcdTAwQjcgJHtvcmcuc2hvcnRUYWd9YFxuICAgICAgICAgIDogb3JnLnNob3J0VGFnO1xuXG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgJHtpY29uSHRtbH1cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJvcmctbmFtZVwiPiR7b3JnLm5hbWV9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cIm9yZy10YWdcIj4ke3RhZ1RleHR9PC9zcGFuPlxuICAgICAgYDtcblxuICAgICAgY29uc3Qgc2hvd1RpcCA9ICgpID0+IHtcbiAgICAgICAgaWYgKCFhbGxvd2VkKSB7XG4gICAgICAgICAgY29uc3QgcmVhc29uID0gb3JnLmxvY2tSZWFzb25zW2hhYi5jZWxsVHlwZV0gPz8gJ0luY29tcGF0aWJsZSB3aXRoIHRoaXMgY2VsbCB0eXBlLic7XG4gICAgICAgICAgdGhpcy5idWlsZFRvb2x0aXAudGV4dENvbnRlbnQgPSBgTE9DS0VEICgke29yZy5uYW1lfSk6ICR7cmVhc29ufWA7XG4gICAgICAgICAgdGhpcy5idWlsZFRvb2x0aXAuY2xhc3NMaXN0LmFkZCgnbG9ja2VkLXRpcCcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuYnVpbGRUb29sdGlwLnRleHRDb250ZW50ID0gYCR7b3JnLm5hbWV9OiAke29yZy5kZXNjcmlwdGlvbn1gO1xuICAgICAgICAgIHRoaXMuYnVpbGRUb29sdGlwLmNsYXNzTGlzdC5yZW1vdmUoJ2xvY2tlZC10aXAnKTtcbiAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZW50ZXInLCBzaG93VGlwKTtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignZm9jdXMnLCBzaG93VGlwKTtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNob3dUaXAoKTtcbiAgICAgICAgaWYgKCFhbGxvd2VkKSB7XG4gICAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnb3JnYW5lbGxlLWxvY2tlZCcsIG9yZy5pZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ29yZ2FuZWxsZS1hZGQnLCB7IGlkOiBvcmcuaWQgfSk7XG4gICAgICB9KTtcblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdkcmFnc3RhcnQnLCAoZSkgPT4ge1xuICAgICAgICBpZiAoIWFsbG93ZWQpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHNob3dUaXAoKTtcbiAgICAgICAgZS5kYXRhVHJhbnNmZXI/LnNldERhdGEoJ3RleHQvcGxhaW4nLCBvcmcuaWQpO1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdvcmdhbmVsbGUtZHJhZy1zdGFydCcsIG9yZy5pZCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5vcmdhbmVsbGVEb2NrLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLnN1cnZDb250cm9sSGludC50ZXh0Q29udGVudCA9IGlzQ29hcnNlID8gaGFiLm1vYmlsZUhpbnQgOiBoYWIuZGVza3RvcEhpbnQ7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU3Vydml2YWxIdWQoc25hcDogSHVkU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBlUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChzbmFwLmVuZXJneSAvIHNuYXAubWF4RW5lcmd5KSAqIDEwMCkpKTtcbiAgICBjb25zdCB3UGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKChzbmFwLndhdGVyIC8gc25hcC5tYXhXYXRlcikgKiAxMDApKSk7XG4gICAgY29uc3QgaFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgoc25hcC5ocCAvIHNuYXAubWF4SHApICogMTAwKSkpO1xuXG4gICAgdGhpcy52YWxFbmVyZ3kudGV4dENvbnRlbnQgPSBgJHtlUGN0fSVgO1xuICAgIHRoaXMuYmFyRW5lcmd5LnN0eWxlLndpZHRoID0gYCR7ZVBjdH0lYDtcbiAgICB0aGlzLnZhbFdhdGVyLnRleHRDb250ZW50ID0gYCR7d1BjdH0lYDtcbiAgICB0aGlzLmJhcldhdGVyLnN0eWxlLndpZHRoID0gYCR7d1BjdH0lYDtcbiAgICB0aGlzLnZhbEhwLnRleHRDb250ZW50ID0gYCR7aFBjdH0lYDtcbiAgICB0aGlzLmJhckhwLnN0eWxlLndpZHRoID0gYCR7aFBjdH0lYDtcblxuICAgIHRoaXMudmFsVGltZXIudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCgwLCBNYXRoLmNlaWwoc25hcC50aW1lcikpfXNgO1xuICAgIHRoaXMudmFsU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihzbmFwLnNjb3JlKSk7XG4gICAgdGhpcy52YWxNdWx0LnRleHRDb250ZW50ID0gYHgke3NuYXAuY2xvbmVNdWx0aXBsaWVyLnRvRml4ZWQoMSl9YDtcblxuICAgIGlmIChzbmFwLmFiaWxpdHlDb29sZG93biA+IDAuMDUpIHtcbiAgICAgIHRoaXMuYnRuQWJpbGl0eS5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ0bkFiaWxpdHkudGV4dENvbnRlbnQgPSBgJHtzbmFwLmFiaWxpdHlOYW1lfSAoJHtzbmFwLmFiaWxpdHlDb29sZG93bi50b0ZpeGVkKDEpfXMpYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5BYmlsaXR5LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmJ0bkFiaWxpdHkudGV4dENvbnRlbnQgPSBzbmFwLmFiaWxpdHlOYW1lO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnNoaWZ0QmFubmVyKSB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLnRleHRDb250ZW50ID0gc25hcC5zaGlmdEJhbm5lcjtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIHNuYXAuc2hpZnREYW5nZXIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMuZGFuZ2VyVmlnbmV0dGUuc3R5bGUub3BhY2l0eSA9IFN0cmluZyhzbmFwLmRhbmdlclB1bHNlLnRvRml4ZWQoMykpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlckV2b2x1dGlvbkxhYihcbiAgICByb3VuZENvbXBsZXRlZDogbnVtYmVyLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgbW9kczogUnVuTW9kaWZpZXJzLFxuICAgIG5leHRIYWJpdGF0SWQ6IEhhYml0YXRJZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0SGFiID0gSEFCSVRBVFNbbmV4dEhhYml0YXRJZF07XG4gICAgdGhpcy5sYWJUaXRsZS50ZXh0Q29udGVudCA9IGBSb3VuZCAke3JvdW5kQ29tcGxldGVkfSBTdXJ2aXZlZCFgO1xuICAgIHRoaXMubGFiU2NvcmVEaXNwbGF5LnRleHRDb250ZW50ID0gYFNjb3JlOiAke01hdGguZmxvb3Ioc2NvcmUpfSBcdTAwQjcgQ2xvbmUgeCR7bW9kcy5jbG9uZU11bHRpcGxpZXIudG9GaXhlZCgxKX1gO1xuICAgIHRoaXMubGFiTmV4dEhhYml0YXRJbmZvLnRleHRDb250ZW50ID0gYE5leHQgSGFiaXRhdDogJHtuZXh0SGFiLm5hbWV9ICgke25leHRIYWIuY2VsbExhYmVsfSlgO1xuXG4gICAgLy8gUGljayAzIHJhbmRvbSBtdXRhdGlvbnNcbiAgICBjb25zdCBwb29sID0gWy4uLk1VVEFUSU9OU10uc29ydCgoKSA9PiBNYXRoLnJhbmRvbSgpIC0gMC41KS5zbGljZSgwLCAzKTtcbiAgICB0aGlzLnBpY2tlZE11dGF0aW9uSWQgPSBwb29sWzBdLmlkO1xuICAgIHRoaXMucGlja2VkQ2xvbmVCb251cyA9IDAuNTtcbiAgICB0aGlzLnBpY2tlZFNraW5JZCA9IG1vZHMuc2tpbklkO1xuXG4gICAgY29uc3QgcmVuZGVyTXV0Q2FyZHMgPSAoKSA9PiB7XG4gICAgICB0aGlzLmxhYk11dGF0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICAgIHBvb2wuZm9yRWFjaCgobXV0OiBNdXRhdGlvbkRlZikgPT4ge1xuICAgICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBlbC5jbGFzc05hbWUgPSBgbGFiLW9wdGlvbiR7dGhpcy5waWNrZWRNdXRhdGlvbklkID09PSBtdXQuaWQgPyAnIHBpY2tlZCcgOiAnJ31gO1xuICAgICAgICBlbC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJvcHQtdGFnXCI+JHttdXQudGFnfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm9wdC10aXRsZVwiPiR7bXV0Lm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwib3B0LWRlc2NcIj4ke211dC5kZXNjfTwvc3Bhbj5cbiAgICAgICAgYDtcbiAgICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5waWNrZWRNdXRhdGlvbklkID0gbXV0LmlkO1xuICAgICAgICAgIHJlbmRlck11dENhcmRzKCk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmxhYk11dGF0aW9ucy5hcHBlbmRDaGlsZChlbCk7XG4gICAgICB9KTtcbiAgICB9O1xuICAgIHJlbmRlck11dENhcmRzKCk7XG5cbiAgICBjb25zdCByZW5kZXJDbG9uZUFuZFNraW5zID0gKCkgPT4ge1xuICAgICAgdGhpcy5sYWJDbG9uZXNTa2lucy5pbm5lckhUTUwgPSAnJztcbiAgICAgIC8vIENhcmQgMTogQ2xvbmluZyBNdWx0aXBsaWVyIFVwZ3JhZGVcbiAgICAgIGNvbnN0IGNsb25lQ2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2xvbmVDYXJkLmNsYXNzTmFtZSA9ICdsYWItb3B0aW9uIHBpY2tlZCc7XG4gICAgICBjbG9uZUNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cIm9wdC10YWdcIiBzdHlsZT1cImNvbG9yOiMzNGY1YThcIj5DTE9OSU5HIEJPT1NUPC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cIm9wdC10aXRsZVwiPk1pdG9zaXMgeCR7KG1vZHMuY2xvbmVNdWx0aXBsaWVyICsgMC41KS50b0ZpeGVkKDEpfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJvcHQtZGVzY1wiPkF1dG9tYXRpY2FsbHkgYm9vc3RzIEJpby1TY29yZSAmIHJlc291cmNlIG11bHRpcGxpZXJzIGZvciB0aGUgbmV4dCByb3VuZC48L3NwYW4+XG4gICAgICBgO1xuICAgICAgdGhpcy5sYWJDbG9uZXNTa2lucy5hcHBlbmRDaGlsZChjbG9uZUNhcmQpO1xuXG4gICAgICAvLyBDYXJkcyAyICYgMzogU3BlY2ltZW4gQ2F0YWxvZyBTa2luc1xuICAgICAgY29uc3Qgc2tpbkNob2ljZXMgPSBTUEVDSU1FTl9TS0lOUy5maWx0ZXIoKHMpID0+IHMuaWQgIT09IG1vZHMuc2tpbklkKS5zbGljZSgwLCAyKTtcbiAgICAgIGZvciAoY29uc3Qgc2tpbiBvZiBza2luQ2hvaWNlcykge1xuICAgICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBlbC5jbGFzc05hbWUgPSBgbGFiLW9wdGlvbiR7dGhpcy5waWNrZWRTa2luSWQgPT09IHNraW4uaWQgPyAnIHBpY2tlZCcgOiAnJ31gO1xuICAgICAgICBlbC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJvcHQtdGFnXCIgc3R5bGU9XCJjb2xvcjoke3NraW4uYWNjZW50SGV4fVwiPlNQRUNJTUVOIFNLSU48L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJvcHQtdGl0bGVcIj4ke3NraW4ubmFtZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJvcHQtZGVzY1wiPiR7c2tpbi5kZXNjfTwvc3Bhbj5cbiAgICAgICAgYDtcbiAgICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5waWNrZWRTa2luSWQgPSB0aGlzLnBpY2tlZFNraW5JZCA9PT0gc2tpbi5pZCA/IG1vZHMuc2tpbklkIDogc2tpbi5pZDtcbiAgICAgICAgICByZW5kZXJDbG9uZUFuZFNraW5zKCk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmxhYkNsb25lc1NraW5zLmFwcGVuZENoaWxkKGVsKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHJlbmRlckNsb25lQW5kU2tpbnMoKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJHYW1lT3ZlcihyZWFzb246IHN0cmluZywgdGlwOiBzdHJpbmcsIHNjb3JlOiBudW1iZXIsIHJvdW5kOiBudW1iZXIsIGJlc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZ2FtZW92ZXJSZWFzb24udGV4dENvbnRlbnQgPSByZWFzb247XG4gICAgdGhpcy5nYW1lb3ZlclRpcC50ZXh0Q29udGVudCA9IHRpcDtcbiAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihzY29yZSkpO1xuICAgIHRoaXMuZ29Sb3VuZC50ZXh0Q29udGVudCA9IFN0cmluZyhyb3VuZCk7XG4gICAgdGhpcy5nb0Jlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoTWF0aC5mbG9vcihiZXN0KSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNBQVMsU0FBUyxRQUFRO0FBRXBDLFlBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxFQUFHLFNBQVEsUUFBUSxHQUFHLElBQUksVUFBVSxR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
