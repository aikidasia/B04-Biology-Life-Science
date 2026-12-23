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

  // ../tmp/pf-build-phaser-shim-6JMzJz/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-6JMzJz/phaser-global-shim.cjs"(exports, module) {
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
  var SFX_TRACKS = {
    bgm: "assets/audio/bgm_osmosis.mp3",
    gate_open: "assets/audio/sfx_gate_open.wav",
    gate_close: "assets/audio/sfx_gate_close.wav",
    tear_alert: "assets/audio/sfx_tear_alert.wav",
    tear_patch: "assets/audio/sfx_tear_patch.wav",
    vacuole_pump: "assets/audio/sfx_vacuole_pump.wav",
    buffer_release: "assets/audio/sfx_buffer_release.wav",
    jam_alarm: "assets/audio/sfx_jam_alarm.wav",
    overheat: "assets/audio/sfx_overheat.wav",
    blowout: "assets/audio/sfx_blowout.wav",
    warning_pulse: "assets/audio/sfx_warning_pulse.wav",
    wave_clear: "assets/audio/sfx_wave_clear.wav",
    cell_fail: "assets/audio/sfx_cell_fail.wav",
    ui_click: "assets/audio/sfx_ui_click.wav"
  };
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "membrane_gatekeeper_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(SFX_TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      if (key === "bgm") return;
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/scenes/MembraneScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/waves.ts
  var ISOTONIC_SOLUTE = 0.9;
  var SAFE_VOL_MIN = 32;
  var SAFE_VOL_MAX = 68;
  var WARN_VOL_MIN = 20;
  var WARN_VOL_MAX = 80;
  var WAVES = [
    {
      waveNumber: 1,
      title: "Osmotic Equilibrium",
      cellType: "rbc",
      durationSec: 34,
      baseExtSolute: 0.9,
      shiftAmplitude: 0.55,
      shiftPeriodSec: 17,
      waveIntervalSec: 11,
      waveStrength: 0.35,
      tearIntervalSec: 0,
      // no tears in Wave 1
      jamIntervalSec: 0,
      // no jams in Wave 1
      blowoutEnabled: false,
      hint: "Water flows toward higher solute. Open Aquaporins to move H2O; close them to block extreme shifts."
    },
    {
      waveNumber: 2,
      title: "Freshwater Paramecium",
      cellType: "paramecium",
      durationSec: 38,
      baseExtSolute: 0.38,
      shiftAmplitude: 0.25,
      shiftPeriodSec: 15,
      waveIntervalSec: 10,
      waveStrength: 0.32,
      tearIntervalSec: 16,
      jamIntervalSec: 0,
      blowoutEnabled: false,
      hint: "Hypotonic pond water rushes in! Pump the Contractile Vacuole [V] to expel excess water and prevent lysis."
    },
    {
      waveNumber: 3,
      title: "Saline Surge & Tears",
      cellType: "rbc",
      durationSec: 40,
      baseExtSolute: 1.25,
      shiftAmplitude: 0.52,
      shiftPeriodSec: 16,
      waveIntervalSec: 9.5,
      waveStrength: 0.45,
      tearIntervalSec: 12.5,
      jamIntervalSec: 0,
      blowoutEnabled: false,
      hint: "Hypertonic saltwater causes crenation! Use Solute Gates [3/4] to equalize salt and click tears to patch."
    },
    {
      waveNumber: 4,
      title: "Brackish Estuary",
      cellType: "paramecium",
      durationSec: 42,
      baseExtSolute: 0.72,
      shiftAmplitude: 0.65,
      shiftPeriodSec: 14,
      waveIntervalSec: 8.5,
      waveStrength: 0.52,
      tearIntervalSec: 11.5,
      jamIntervalSec: 14,
      blowoutEnabled: false,
      hint: "Channel jams lock gates! Click jammed gates to clear them or rely on backup channels."
    },
    {
      waveNumber: 5,
      title: "Osmotic Pressure Storm",
      cellType: "rbc",
      durationSec: 44,
      baseExtSolute: 0.95,
      shiftAmplitude: 0.78,
      shiftPeriodSec: 13,
      waveIntervalSec: 7.5,
      waveStrength: 0.62,
      tearIntervalSec: 10.5,
      jamIntervalSec: 13,
      blowoutEnabled: true,
      hint: "Watch gate heat! Overused gates lock out, and extreme pressure triggers blowouts. Use Buffer [SPACE]."
    },
    {
      waveNumber: 6,
      title: "Homeostasis Mastery",
      cellType: "paramecium",
      durationSec: 48,
      baseExtSolute: 0.65,
      shiftAmplitude: 0.82,
      shiftPeriodSec: 12,
      waveIntervalSec: 7,
      waveStrength: 0.68,
      tearIntervalSec: 9.5,
      jamIntervalSec: 12,
      blowoutEnabled: true,
      hint: "Master Aquaporins, Solute Gates, Vacuole pumps, and Isotonic Buffers across violent tonicity swings!"
    }
  ];
  function getWaveConfig(waveNum) {
    if (waveNum <= WAVES.length) {
      return WAVES[Math.max(0, waveNum - 1)];
    }
    const extra = waveNum - WAVES.length;
    const isParamecium = waveNum % 2 === 0;
    return {
      waveNumber: waveNum,
      title: isParamecium ? `Endless Paramecium ${extra}` : `Endless Blood Cell ${extra}`,
      cellType: isParamecium ? "paramecium" : "rbc",
      durationSec: 46,
      baseExtSolute: isParamecium ? 0.6 : 1,
      shiftAmplitude: Math.min(0.88, 0.78 + extra * 0.03),
      shiftPeriodSec: Math.max(9.5, 12 - extra * 0.4),
      waveIntervalSec: Math.max(5.5, 7 - extra * 0.25),
      waveStrength: Math.min(0.8, 0.68 + extra * 0.03),
      tearIntervalSec: Math.max(7.5, 9.5 - extra * 0.3),
      jamIntervalSec: Math.max(9.5, 12 - extra * 0.3),
      blowoutEnabled: true,
      hint: "Maintain dynamic homeostasis across escalating osmotic storms!"
    };
  }

  // src/simulation.ts
  var GATE_ANGLES = [
    -Math.PI * 0.72,
    // Top-Left: Aquaporin 1
    -Math.PI * 0.28,
    // Top-Right: Aquaporin 2
    Math.PI * 0.72,
    // Bottom-Left: Solute Gate 1
    Math.PI * 0.28
    // Bottom-Right: Solute Gate 2
  ];
  var OsmosisSimulation = class extends eventemitter3_default {
    screen = "title";
    score = 0;
    highScore = 0;
    lives = 3;
    waveNumber = 1;
    waveTime = 0;
    waveConfig = WAVES[0];
    cellType = "rbc";
    failReason = null;
    // Core osmotic physics variables
    volume = 50;
    // 0..100 (50 is ideal isotonic; <2 crenation fail, >98 lysis fail)
    extSolute = ISOTONIC_SOLUTE;
    // % NaCl equivalent outside (0.05..2.0)
    intSolute = ISOTONIC_SOLUTE;
    // % NaCl equivalent inside (0.2..1.8)
    bufferTimer = 0;
    // active isotonic buffer effect seconds
    bufferCooldown = 0;
    // seconds until buffer can be used again
    bufferMaxCooldown = 11;
    // Paramecium contractile vacuole
    vacuoleCharge = 35;
    // 0..100
    vacuolePumpAnim = 0;
    // 0..1 visual contraction pulse
    // Entities
    gates = [];
    tears = [];
    salinityWaves = [];
    particles = [];
    // Visual / feel timers
    simTime = 0;
    distortionIntensity = 0;
    // 0..1 fluid warping
    blowoutFlash = 0;
    recoveryInvuln = 0;
    warningPulseCooldown = 0;
    stableStreak = 0;
    // Spawners
    nextSalinityWaveTimer = 6;
    nextTearTimer = 10;
    nextJamTimer = 14;
    nextBlowoutCooldown = 8;
    nextEntityId = 1;
    constructor() {
      super();
      this.initGates();
      this.initParticles();
    }
    initGates() {
      this.gates = [
        {
          id: 0,
          kind: "aquaporin",
          label: "AQP-1",
          hotkey: "1",
          angle: GATE_ANGLES[0],
          open: false,
          heat: 0,
          overheated: false,
          overheatTimer: 0,
          jammed: false,
          jamTimer: 0,
          flashTimer: 0
        },
        {
          id: 1,
          kind: "aquaporin",
          label: "AQP-2",
          hotkey: "2",
          angle: GATE_ANGLES[1],
          open: false,
          heat: 0,
          overheated: false,
          overheatTimer: 0,
          jammed: false,
          jamTimer: 0,
          flashTimer: 0
        },
        {
          id: 2,
          kind: "solute",
          label: "ION-1",
          hotkey: "3",
          angle: GATE_ANGLES[2],
          open: false,
          heat: 0,
          overheated: false,
          overheatTimer: 0,
          jammed: false,
          jamTimer: 0,
          flashTimer: 0
        },
        {
          id: 3,
          kind: "solute",
          label: "ION-2",
          hotkey: "4",
          angle: GATE_ANGLES[3],
          open: false,
          heat: 0,
          overheated: false,
          overheatTimer: 0,
          jammed: false,
          jamTimer: 0,
          flashTimer: 0
        }
      ];
    }
    initParticles() {
      this.particles = [];
      const waterCount = 110;
      const soluteCount = 74;
      for (let i = 0; i < waterCount; i++) {
        const inside = i < waterCount * 0.45;
        const angle = Math.random() * Math.PI * 2;
        const r = inside ? 0.15 + Math.random() * 0.72 : 1.18 + Math.random() * 1.1;
        this.particles.push({
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          kind: "water",
          inside,
          size: 2.6 + Math.random() * 2.2,
          alpha: 0.6 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          streamingGateId: null,
          streamingTearId: null
        });
      }
      for (let i = 0; i < soluteCount; i++) {
        const inside = i < soluteCount * 0.42;
        const angle = Math.random() * Math.PI * 2;
        const r = inside ? 0.16 + Math.random() * 0.7 : 1.16 + Math.random() * 1.12;
        this.particles.push({
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          kind: "solute",
          inside,
          size: 3 + Math.random() * 2.2,
          alpha: 0.7 + Math.random() * 0.3,
          phase: Math.random() * Math.PI * 2,
          streamingGateId: null,
          streamingTearId: null
        });
      }
    }
    startNewGame() {
      this.screen = "playing";
      this.score = 0;
      this.lives = 3;
      this.failReason = null;
      this.loadWave(1);
    }
    loadWave(waveNum) {
      this.waveNumber = waveNum;
      this.waveConfig = getWaveConfig(waveNum);
      this.cellType = this.waveConfig.cellType;
      this.waveTime = 0;
      this.volume = 50;
      this.intSolute = ISOTONIC_SOLUTE;
      this.extSolute = this.waveConfig.baseExtSolute;
      this.bufferTimer = 0;
      this.bufferCooldown = 0;
      this.vacuoleCharge = this.cellType === "paramecium" ? 40 : 0;
      this.vacuolePumpAnim = 0;
      this.tears = [];
      this.salinityWaves = [];
      this.recoveryInvuln = 1.2;
      this.stableStreak = 0;
      this.initGates();
      this.nextSalinityWaveTimer = Math.max(4.5, this.waveConfig.waveIntervalSec * 0.6);
      this.nextTearTimer = this.waveConfig.tearIntervalSec > 0 ? this.waveConfig.tearIntervalSec * 0.7 : 999;
      this.nextJamTimer = this.waveConfig.jamIntervalSec > 0 ? this.waveConfig.jamIntervalSec * 0.75 : 999;
      this.nextBlowoutCooldown = 9;
    }
    getTonicity() {
      const diff = this.extSolute - this.intSolute;
      if (diff < -0.14) return "hypotonic";
      if (diff > 0.14) return "hypertonic";
      return "isotonic";
    }
    getOsmoticGradient() {
      return this.intSolute - this.extSolute;
    }
    toggleGate(index) {
      if (this.screen !== "playing") return false;
      const gate = this.gates[index];
      if (!gate) return false;
      if (gate.jammed) {
        gate.jammed = false;
        gate.jamTimer = 0;
        gate.flashTimer = 0.35;
        this.score += 35;
        this.emit("gateUnjammed", gate);
        this.emit("floatingText", `${gate.label} CLEARED +35`, "#7ef9ff", Math.cos(gate.angle) * 0.9, Math.sin(gate.angle) * 0.9);
        return true;
      }
      if (gate.overheated) {
        gate.flashTimer = 0.25;
        this.emit("floatingText", `${gate.label} COOLING!`, "#ff8a4c", Math.cos(gate.angle) * 0.9, Math.sin(gate.angle) * 0.9);
        return false;
      }
      gate.open = !gate.open;
      gate.flashTimer = 0.2;
      this.emit("gateToggled", gate);
      return true;
    }
    triggerBuffer() {
      if (this.screen !== "playing") return false;
      if (this.bufferCooldown > 0) return false;
      this.bufferTimer = 4.2;
      this.bufferCooldown = this.bufferMaxCooldown;
      this.extSolute += (this.intSolute - this.extSolute) * 0.45;
      this.emit("bufferReleased");
      this.emit("floatingText", "ISOTONIC BUFFER ACTIVE", "#4fffb0", 0, -0.55);
      return true;
    }
    triggerVacuole() {
      if (this.screen !== "playing") return false;
      if (this.cellType !== "paramecium") return false;
      if (this.vacuoleCharge < 25) {
        this.emit("floatingText", "VACUOLE CHARGING...", "#88e8ff", 0, 0.1);
        return false;
      }
      const expel = Math.min(22, 10 + this.vacuoleCharge / 100 * 14);
      this.volume = Math.max(16, this.volume - expel);
      this.vacuoleCharge = 0;
      this.vacuolePumpAnim = 1;
      this.score += 40;
      this.emit("vacuolePumped", expel);
      this.emit("floatingText", `H2O EXPELLED -${Math.round(expel)}%`, "#66f7ff", 0, 0.15);
      return true;
    }
    patchTear(tearId) {
      if (this.screen !== "playing") return false;
      const idx = this.tears.findIndex((t) => t.id === tearId);
      if (idx === -1) return false;
      const [tear] = this.tears.splice(idx, 1);
      const bonus = 50;
      this.score += bonus;
      this.emit("tearPatched", tear, bonus);
      this.emit("floatingText", `TEAR PATCHED +${bonus}`, "#72ffbf", Math.cos(tear.angle) * 1, Math.sin(tear.angle) * 1);
      return true;
    }
    patchNearestTear() {
      if (this.tears.length === 0) return false;
      return this.patchTear(this.tears[0].id);
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.simTime += clampedDt;
      if (this.screen === "title") {
        this.extSolute = ISOTONIC_SOLUTE + Math.sin(this.simTime * 0.45) * 0.35;
        this.volume = 50 + Math.sin(this.simTime * 0.65) * 10;
        this.distortionIntensity = 0.08 + Math.abs(Math.sin(this.simTime * 0.5)) * 0.12;
        this.updateParticles(clampedDt);
        return;
      }
      if (this.screen !== "playing") {
        return;
      }
      this.waveTime += clampedDt;
      if (this.recoveryInvuln > 0) this.recoveryInvuln = Math.max(0, this.recoveryInvuln - clampedDt);
      if (this.bufferTimer > 0) this.bufferTimer = Math.max(0, this.bufferTimer - clampedDt);
      if (this.bufferCooldown > 0) this.bufferCooldown = Math.max(0, this.bufferCooldown - clampedDt);
      if (this.vacuolePumpAnim > 0) this.vacuolePumpAnim = Math.max(0, this.vacuolePumpAnim - clampedDt * 2.2);
      if (this.blowoutFlash > 0) this.blowoutFlash = Math.max(0, this.blowoutFlash - clampedDt * 2.5);
      if (this.warningPulseCooldown > 0) this.warningPulseCooldown = Math.max(0, this.warningPulseCooldown - clampedDt);
      const cfg = this.waveConfig;
      const gradualTarget = cfg.baseExtSolute + Math.sin(this.waveTime / cfg.shiftPeriodSec * Math.PI * 2) * cfg.shiftAmplitude;
      this.nextSalinityWaveTimer -= clampedDt;
      if (this.nextSalinityWaveTimer <= 0) {
        this.nextSalinityWaveTimer = cfg.waveIntervalSec * (0.85 + Math.random() * 0.3);
        const isSaltWave = this.cellType === "paramecium" ? Math.random() < 0.38 : Math.random() < 0.55;
        this.salinityWaves.push({
          id: this.nextEntityId++,
          x: -0.18,
          speed: 0.16 + Math.random() * 0.06,
          deltaSolute: (isSaltWave ? 1 : -1) * cfg.waveStrength * (0.85 + Math.random() * 0.3),
          width: 0.24 + Math.random() * 0.08,
          active: true
        });
      }
      let waveInfluence = 0;
      for (let i = this.salinityWaves.length - 1; i >= 0; i--) {
        const sw = this.salinityWaves[i];
        sw.x += sw.speed * clampedDt;
        const dist = Math.abs(sw.x - 0.5);
        if (dist < sw.width) {
          const weight = Math.cos(dist / sw.width * (Math.PI * 0.5));
          waveInfluence += sw.deltaSolute * weight;
        }
        if (sw.x > 1.25) {
          this.salinityWaves.splice(i, 1);
        }
      }
      let targetExt = Math.max(0.05, Math.min(2, gradualTarget + waveInfluence));
      if (this.bufferTimer > 0) {
        targetExt = targetExt * 0.25 + this.intSolute * 0.75;
      }
      this.extSolute += (targetExt - this.extSolute) * Math.min(1, clampedDt * 1.4);
      let openAquaporins = 0;
      let openSoluteGates = 0;
      for (const gate of this.gates) {
        if (gate.flashTimer > 0) gate.flashTimer = Math.max(0, gate.flashTimer - clampedDt);
        if (gate.jammed) {
          gate.jamTimer -= clampedDt;
          if (gate.jamTimer <= 0) {
            gate.jammed = false;
            this.emit("gateUnjammed", gate);
          }
        }
        if (gate.overheated) {
          gate.overheatTimer -= clampedDt;
          gate.heat = Math.max(0, gate.heat - 24 * clampedDt);
          if (gate.overheatTimer <= 0 || gate.heat <= 10) {
            gate.overheated = false;
            gate.heat = Math.min(gate.heat, 15);
          }
        } else if (gate.open) {
          const heatRate = this.waveNumber >= 5 ? 16.5 : this.waveNumber >= 3 ? 12.5 : 8.5;
          gate.heat = Math.min(100, gate.heat + heatRate * clampedDt);
          if (gate.heat >= 100) {
            gate.overheated = true;
            gate.overheatTimer = 4.2;
            gate.open = false;
            gate.flashTimer = 0.5;
            this.emit("gateOverheated", gate);
            this.emit("floatingText", `${gate.label} OVERHEAT!`, "#ff6b3d", Math.cos(gate.angle) * 0.9, Math.sin(gate.angle) * 0.9);
          }
        } else {
          gate.heat = Math.max(0, gate.heat - 22 * clampedDt);
        }
        if (gate.open) {
          if (gate.kind === "aquaporin") openAquaporins++;
          else openSoluteGates++;
        }
      }
      if (cfg.tearIntervalSec > 0) {
        this.nextTearTimer -= clampedDt;
        if (this.nextTearTimer <= 0 && this.tears.length < 2) {
          this.nextTearTimer = cfg.tearIntervalSec * (0.85 + Math.random() * 0.3);
          const candidateAngles = [0, Math.PI, -Math.PI * 0.5, Math.PI * 0.5];
          const angle = candidateAngles[Math.floor(Math.random() * candidateAngles.length)] + (Math.random() - 0.5) * 0.25;
          const tear = {
            id: this.nextEntityId++,
            angle,
            severity: 0.75 + Math.random() * 0.35,
            age: 0,
            pulsePhase: 0
          };
          this.tears.push(tear);
          this.emit("tearOpened", tear);
        }
      }
      for (const tear of this.tears) {
        tear.age += clampedDt;
        tear.pulsePhase += clampedDt * 6;
      }
      if (cfg.jamIntervalSec > 0) {
        this.nextJamTimer -= clampedDt;
        if (this.nextJamTimer <= 0) {
          this.nextJamTimer = cfg.jamIntervalSec * (0.85 + Math.random() * 0.35);
          const unjammed = this.gates.filter((g) => !g.jammed && !g.overheated);
          if (unjammed.length > 1) {
            const target = unjammed[Math.floor(Math.random() * unjammed.length)];
            target.jammed = true;
            target.jamTimer = 7.5;
            target.flashTimer = 0.6;
            this.emit("gateJammed", target);
            this.emit("floatingText", `${target.label} JAMMED!`, "#ffd147", Math.cos(target.angle) * 0.9, Math.sin(target.angle) * 0.9);
          }
        }
      }
      const osmoticGradient = this.intSolute - this.extSolute;
      const baseBilayerPermeability = 3.2;
      const aquaporinFlux = openAquaporins * 9.5;
      let tearWaterLeak = 0;
      let tearSoluteLeak = 0;
      for (const tear of this.tears) {
        tearWaterLeak += 7.2 * tear.severity;
        tearSoluteLeak += 0.14 * tear.severity;
      }
      const totalWaterPermeability = baseBilayerPermeability + aquaporinFlux + tearWaterLeak;
      let volumeDelta = osmoticGradient * totalWaterPermeability * clampedDt;
      if (Math.abs(osmoticGradient) < 0.14 && this.tears.length === 0) {
        volumeDelta += (50 - this.volume) * 0.35 * clampedDt;
      }
      const solutePermeability = openSoluteGates * 0.24 + tearSoluteLeak;
      if (solutePermeability > 0) {
        const soluteDelta = (this.extSolute - this.intSolute) * solutePermeability * clampedDt;
        this.intSolute = Math.max(0.2, Math.min(1.8, this.intSolute + soluteDelta));
      }
      this.intSolute += (ISOTONIC_SOLUTE - this.intSolute) * 0.035 * clampedDt;
      if (this.cellType === "paramecium") {
        const fillRate = 11 + Math.max(0, (this.volume - 45) * 0.45);
        this.vacuoleCharge = Math.min(100, this.vacuoleCharge + fillRate * clampedDt);
      }
      const pressureStress = Math.abs(osmoticGradient) * 0.7 + Math.abs(this.volume - 50) / 50;
      if (cfg.blowoutEnabled) {
        this.nextBlowoutCooldown -= clampedDt;
        if (this.nextBlowoutCooldown <= 0 && pressureStress > 1.05) {
          this.nextBlowoutCooldown = 10.5;
          const stressedGate = this.gates[Math.floor(Math.random() * this.gates.length)];
          const inward = osmoticGradient > 0;
          const jolt = inward ? 10.5 : -10.5;
          this.volume = Math.max(4, Math.min(96, this.volume + jolt));
          this.blowoutFlash = 1;
          stressedGate.flashTimer = 0.7;
          this.emit("pressureBlowout", stressedGate.angle, inward);
          this.emit("floatingText", "PRESSURE BLOWOUT!", "#ff5277", Math.cos(stressedGate.angle) * 0.85, Math.sin(stressedGate.angle) * 0.85);
        }
      }
      this.volume = Math.max(0, Math.min(100, this.volume + volumeDelta));
      const excessDist = Math.max(0, SAFE_VOL_MIN - this.volume, this.volume - SAFE_VOL_MAX) / 32;
      this.distortionIntensity = Math.min(1, excessDist * 0.95 + this.blowoutFlash * 0.5);
      const inSafeZone = this.volume >= SAFE_VOL_MIN && this.volume <= SAFE_VOL_MAX;
      if (inSafeZone) {
        this.stableStreak += clampedDt;
        const multiplier = this.stableStreak > 8 ? 2 : 1;
        this.score += Math.round(12 * multiplier * clampedDt * 10) / 10;
      } else {
        this.stableStreak = 0;
        if ((this.volume >= WARN_VOL_MAX || this.volume <= WARN_VOL_MIN) && this.warningPulseCooldown <= 0) {
          this.warningPulseCooldown = 0.85;
          this.emit("warningPulse", this.volume >= WARN_VOL_MAX ? "lysis" : "crenation");
        }
      }
      if (this.score > this.highScore) {
        this.highScore = Math.floor(this.score);
      }
      if (this.recoveryInvuln <= 0 && (this.volume >= 98 || this.volume <= 2)) {
        const reason = this.volume >= 98 ? "lysis" : "crenation";
        this.lives -= 1;
        if (this.lives <= 0) {
          this.failReason = reason;
          this.screen = "gameover";
          this.score = Math.floor(this.score);
          this.highScore = Math.max(this.highScore, this.score);
          this.emit("gameOver", reason, this.score);
        } else {
          this.volume = 50;
          this.intSolute = ISOTONIC_SOLUTE;
          this.extSolute = this.extSolute * 0.4 + ISOTONIC_SOLUTE * 0.6;
          this.tears = [];
          this.recoveryInvuln = 2.5;
          this.emit("lifeLost", reason, this.lives);
        }
        return;
      }
      if (this.waveTime >= cfg.durationSec) {
        const waveBonus = 200 + this.waveNumber * 50;
        this.score = Math.floor(this.score + waveBonus);
        this.highScore = Math.max(this.highScore, this.score);
        const clearedNum = this.waveNumber;
        this.loadWave(this.waveNumber + 1);
        this.emit("waveCleared", clearedNum, this.waveConfig);
      }
      this.updateParticles(clampedDt);
    }
    updateParticles(dt) {
      const grad = this.getOsmoticGradient();
      const soluteGrad = this.extSolute - this.intSolute;
      const openAqps = this.gates.filter((g) => g.kind === "aquaporin" && g.open);
      const openIons = this.gates.filter((g) => g.kind === "solute" && g.open);
      for (const p of this.particles) {
        p.phase += dt * 3.2;
        p.vx += (Math.cos(p.phase * 1.7 + p.y * 3) * 0.35 + (Math.random() - 0.5) * 0.4) * dt;
        p.vy += (Math.sin(p.phase * 1.3 + p.x * 3) * 0.35 + (Math.random() - 0.5) * 0.4) * dt;
        if (!p.inside) {
          p.vx += 0.08 * dt;
        }
        let attracted = false;
        if (p.kind === "water" && (openAqps.length > 0 || this.tears.length > 0)) {
          const flowIn = grad > 0.05;
          const flowOut = grad < -0.05;
          if (flowIn && !p.inside || flowOut && p.inside) {
            let bestAngle = null;
            let bestDist = 0.65;
            for (const g of openAqps) {
              const gx = Math.cos(g.angle);
              const gy = Math.sin(g.angle);
              const d = Math.hypot(p.x - gx, p.y - gy);
              if (d < bestDist) {
                bestDist = d;
                bestAngle = g.angle;
              }
            }
            for (const t of this.tears) {
              const tx = Math.cos(t.angle);
              const ty = Math.sin(t.angle);
              const d = Math.hypot(p.x - tx, p.y - ty);
              if (d < bestDist) {
                bestDist = d;
                bestAngle = t.angle;
              }
            }
            if (bestAngle !== null) {
              const gx = Math.cos(bestAngle) * (flowIn ? 0.72 : 1.28);
              const gy = Math.sin(bestAngle) * (flowIn ? 0.72 : 1.28);
              const dx = gx - p.x;
              const dy = gy - p.y;
              const len = Math.hypot(dx, dy) || 1;
              const speed = 1.6 + Math.abs(grad) * 1.8;
              p.vx += dx / len * speed * dt * 4;
              p.vy += dy / len * speed * dt * 4;
              attracted = true;
            }
          }
        } else if (p.kind === "solute" && (openIons.length > 0 || this.tears.length > 0)) {
          const flowIn = soluteGrad > 0.08;
          const flowOut = soluteGrad < -0.08;
          if (flowIn && !p.inside || flowOut && p.inside) {
            let bestAngle = null;
            let bestDist = 0.62;
            for (const g of openIons) {
              const gx = Math.cos(g.angle);
              const gy = Math.sin(g.angle);
              const d = Math.hypot(p.x - gx, p.y - gy);
              if (d < bestDist) {
                bestDist = d;
                bestAngle = g.angle;
              }
            }
            if (bestAngle !== null) {
              const gx = Math.cos(bestAngle) * (flowIn ? 0.72 : 1.28);
              const gy = Math.sin(bestAngle) * (flowIn ? 0.72 : 1.28);
              const dx = gx - p.x;
              const dy = gy - p.y;
              const len = Math.hypot(dx, dy) || 1;
              const speed = 1.3 + Math.abs(soluteGrad) * 1.5;
              p.vx += dx / len * speed * dt * 4;
              p.vy += dy / len * speed * dt * 4;
              attracted = true;
            }
          }
        }
        p.vx *= Math.pow(0.25, dt);
        p.vy *= Math.pow(0.25, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const r = Math.hypot(p.x, p.y) || 1e-3;
        const nx = p.x / r;
        const ny = p.y / r;
        if (attracted) {
          if (p.inside && r > 1.12) {
            p.inside = false;
          } else if (!p.inside && r < 0.88) {
            p.inside = true;
          }
        } else {
          if (p.inside && r > 0.86) {
            p.x = nx * 0.86;
            p.y = ny * 0.86;
            p.vx -= nx * 0.4;
            p.vy -= ny * 0.4;
          } else if (!p.inside && r < 1.14) {
            p.x = nx * 1.14;
            p.y = ny * 1.14;
            p.vx += nx * 0.4;
            p.vy += ny * 0.4;
          }
        }
        if (!p.inside && r > 2.35) {
          const wrapAngle = Math.random() * Math.PI * 2;
          const wrapR = 1.3 + Math.random() * 0.9;
          p.x = Math.cos(wrapAngle) * wrapR;
          p.y = Math.sin(wrapAngle) * wrapR;
          p.vx = 0;
          p.vy = 0;
        }
      }
    }
  };

  // src/scenes/MembraneScene.ts
  var MembraneScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    onScoreSaved;
    isTouchDevice = false;
    isPaused = false;
    // Layout geometry
    viewW = 1280;
    viewH = 720;
    cellCenterX = 640;
    cellCenterY = 380;
    baseCellRadius = 155;
    // World display objects
    bgImage;
    fluidOverlayGfx;
    cellGfx;
    bilayerGfx;
    particleGfx;
    fxGfx;
    vacuoleSprite;
    bufferIconSprite;
    gateSprites = [];
    gateLabels = [];
    gateStatusLabels = [];
    tearHitZones = [];
    // HUD elements
    hudGfx;
    cellBadgeText;
    waveTitleText;
    tonicityTitleText;
    tonicitySubText;
    gaugeLeftText;
    gaugeMidText;
    gaugeRightText;
    scoreText;
    livesText;
    warningBannerText;
    hintBannerText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    pauseBtnContainer;
    pauseBtnBg;
    pauseBtnText;
    dockButtons = [];
    // Overlays
    titleContainer;
    titleBgGfx;
    titleHeading;
    titleSub;
    titleRule;
    titleBestText;
    titlePlayBtn;
    titlePlayBg;
    titlePlayLabel;
    modalContainer;
    modalGfx;
    modalHeading;
    modalBody;
    modalStats;
    modalBtn;
    modalBtnBg;
    modalBtnLabel;
    // Dynamic visual effects
    floatingLabels = [];
    ripples = [];
    waveBannerTimer = 0;
    waveBannerText = "";
    screenShakeTimer = 0;
    screenShakeMag = 0;
    lastGamepadButtons = [];
    resizeHandler;
    constructor(sim, audio, onScoreSaved) {
      super({ key: "MembraneScene" });
      if (sim) this.sim = sim;
      if (audio) this.audio = audio;
      if (onScoreSaved) this.onScoreSaved = onScoreSaved;
    }
    init(data) {
      this.isPaused = false;
      this.floatingLabels = [];
      this.ripples = [];
      this.tearHitZones = [];
      this.waveBannerTimer = 0;
      this.screenShakeTimer = 0;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      if (data?.sim) this.sim = data.sim;
      if (data?.audio) this.audio = data.audio;
      if (data?.onScoreSaved) this.onScoreSaved = data.onScoreSaved;
      if (!this.sim) this.sim = new OsmosisSimulation();
      if (!this.audio) this.audio = new GameAudio();
    }
    preload() {
      if (!this.textures.exists("bg_fluid")) {
        this.load.image("bg_fluid", "assets/backgrounds/fluid_chamber_bg.png");
      }
      if (!this.textures.exists("aquaporin_gate")) {
        this.load.spritesheet("aquaporin_gate", "assets/sprites/aquaporin_gate_2x1.png", {
          frameWidth: 256,
          frameHeight: 256
        });
      }
      if (!this.textures.exists("solute_gate")) {
        this.load.spritesheet("solute_gate", "assets/sprites/solute_gate_2x1.png", {
          frameWidth: 512,
          frameHeight: 512
        });
      }
      if (!this.textures.exists("vacuole")) {
        this.load.image("vacuole", "assets/sprites/vacuole_organelle.png");
      }
      if (!this.textures.exists("buffer_pod")) {
        this.load.image("buffer_pod", "assets/sprites/buffer_capsule.png");
      }
    }
    create() {
      this.audio.preload();
      this.bgImage = this.add.image(0, 0, "bg_fluid").setOrigin(0.5, 0.5).setDepth(0);
      this.fluidOverlayGfx = this.add.graphics().setDepth(2);
      this.cellGfx = this.add.graphics().setDepth(5);
      this.vacuoleSprite = this.add.image(0, 0, "vacuole").setOrigin(0.5, 0.5).setDepth(7).setVisible(false).setInteractive({ useHandCursor: true });
      this.vacuoleSprite.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.sim.triggerVacuole();
      });
      this.bilayerGfx = this.add.graphics().setDepth(10);
      this.particleGfx = this.add.graphics().setDepth(12);
      this.fxGfx = this.add.graphics().setDepth(18);
      this.gateSprites = [];
      this.gateLabels = [];
      this.gateStatusLabels = [];
      for (let i = 0; i < 4; i++) {
        const gate = this.sim.gates[i];
        const texKey = gate.kind === "aquaporin" ? "aquaporin_gate" : "solute_gate";
        const spr = this.add.sprite(0, 0, texKey, 0).setOrigin(0.5, 0.5).setDepth(15).setInteractive({ useHandCursor: true });
        spr.on("pointerdown", () => {
          this.audio.unlockAndStartBgm();
          this.sim.toggleGate(i);
        });
        const lbl = this.add.text(0, 0, `${gate.label} [${gate.hotkey}]`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "13px",
          fontStyle: "bold",
          color: gate.kind === "aquaporin" ? "#a8f5ff" : "#ffe39b",
          stroke: "#04121c",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(19);
        const stLbl = this.add.text(0, 0, "", {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffdf6b",
          stroke: "#04121c",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(20);
        this.gateSprites.push(spr);
        this.gateLabels.push(lbl);
        this.gateStatusLabels.push(stLbl);
      }
      this.bufferIconSprite = this.add.image(0, 0, "buffer_pod").setOrigin(0.5, 0.5).setDepth(17).setAlpha(0).setScale(0.25);
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.sim.screen !== "playing" || this.isPaused) return;
        for (const tz of this.tearHitZones) {
          const d = Math.hypot(pointer.x - tz.x, pointer.y - tz.y);
          if (d <= tz.r) {
            this.sim.patchTear(tz.tearId);
            return;
          }
        }
      });
      this.createHUD();
      this.createTitleOverlay();
      this.createModalOverlay();
      this.bindSimEvents();
      this.bindKeyboard();
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.sim.removeAllListeners();
      });
      this.layoutScene(this.scale.width, this.scale.height);
      this.syncOverlayVisibility();
    }
    createHUD() {
      this.hudGfx = this.add.graphics().setDepth(30);
      this.cellBadgeText = this.add.text(0, 0, "RED BLOOD CELL", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ff969e"
      }).setOrigin(0, 0.5).setDepth(32);
      this.waveTitleText = this.add.text(0, 0, "WAVE 1/6 \xB7 Osmotic Equilibrium", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        color: "#b8e3f0"
      }).setOrigin(0, 0.5).setDepth(32);
      this.tonicityTitleText = this.add.text(0, 0, "ISOTONIC", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "17px",
        fontStyle: "bold",
        color: "#63ffb8"
      }).setOrigin(0.5, 0.5).setDepth(32);
      this.tonicitySubText = this.add.text(0, 0, "EXT 0.9% \xB7 INT 0.9% \xB7 BALANCED", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#d4f3ff"
      }).setOrigin(0.5, 0.5).setDepth(32);
      this.gaugeLeftText = this.add.text(0, 0, "CRENATION", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffbe63"
      }).setOrigin(0, 0.5).setDepth(32);
      this.gaugeMidText = this.add.text(0, 0, "SAFE ISOTONIC", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#6affbe"
      }).setOrigin(0.5, 0.5).setDepth(32);
      this.gaugeRightText = this.add.text(0, 0, "LYSIS", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ff7088"
      }).setOrigin(1, 0.5).setDepth(32);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#e6fbff"
      }).setOrigin(1, 0.5).setDepth(32);
      this.livesText = this.add.text(0, 0, "CELLS \u25CF\u25CF\u25CF", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ff8da1"
      }).setOrigin(1, 0.5).setDepth(32);
      this.warningBannerText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ff5c7a",
        stroke: "#050e17",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(34).setVisible(false);
      this.hintBannerText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        color: "#c7f1ff",
        stroke: "#04111b",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(32);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#c9f5ff"
      }).setOrigin(0.5, 0.5);
      this.muteBtnContainer = this.add.container(0, 0, [this.muteBtnBg, this.muteBtnText]).setDepth(35).setSize(44, 44).setInteractive({ useHandCursor: true });
      this.muteBtnContainer.on("pointerdown", () => {
        this.audio.toggleMute();
        this.audio.playSfx("ui_click", { volume: 0.4 });
        this.updateControlButtonStyles();
      });
      this.pauseBtnBg = this.add.graphics();
      this.pauseBtnText = this.add.text(0, 0, "II", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#c9f5ff"
      }).setOrigin(0.5, 0.5);
      this.pauseBtnContainer = this.add.container(0, 0, [this.pauseBtnBg, this.pauseBtnText]).setDepth(35).setSize(44, 44).setInteractive({ useHandCursor: true });
      this.pauseBtnContainer.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("ui_click", { volume: 0.4 });
        if (this.sim.screen === "playing") {
          this.togglePause();
        }
      });
      this.dockButtons = [];
      const defs = [
        { id: "gate_0", title: "AQP-1", sub: "[1] CLOSED", onPress: () => this.sim.toggleGate(0) },
        { id: "gate_1", title: "AQP-2", sub: "[2] CLOSED", onPress: () => this.sim.toggleGate(1) },
        { id: "gate_2", title: "ION-1", sub: "[3] CLOSED", onPress: () => this.sim.toggleGate(2) },
        { id: "gate_3", title: "ION-2", sub: "[4] CLOSED", onPress: () => this.sim.toggleGate(3) },
        { id: "buffer", title: "BUFFER", sub: "[SPC] READY", onPress: () => this.sim.triggerBuffer() },
        { id: "vacuole", title: "VACUOLE", sub: "[V] PUMP", onPress: () => this.sim.triggerVacuole() }
      ];
      for (const d of defs) {
        const bg = this.add.graphics();
        const titleText = this.add.text(0, -10, d.title, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "14px",
          fontStyle: "bold",
          color: "#e8fbff"
        }).setOrigin(0.5, 0.5);
        const subText = this.add.text(0, 10, d.sub, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          color: "#9ad8eb"
        }).setOrigin(0.5, 0.5);
        const container = this.add.container(0, 0, [bg, titleText, subText]).setDepth(35).setSize(104, 48).setInteractive({ useHandCursor: true });
        container.on("pointerdown", () => {
          this.audio.unlockAndStartBgm();
          d.onPress();
        });
        this.dockButtons.push({
          id: d.id,
          container,
          bg,
          titleText,
          subText,
          width: 104,
          height: 48,
          onPress: d.onPress
        });
      }
    }
    createTitleOverlay() {
      this.titleBgGfx = this.add.graphics();
      this.titleHeading = this.add.text(0, -82, "MEMBRANE GATEKEEPER", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "42px",
        fontStyle: "bold",
        color: "#e8fdff",
        stroke: "#031724",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      this.titleSub = this.add.text(0, -38, "OSMOSIS \xB7 DIFFUSION \xB7 TONICITY SIM", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        color: "#69f2ff"
      }).setOrigin(0.5, 0.5);
      this.titleRule = this.add.text(
        0,
        10,
        "Water diffuses toward higher solute. Toggle Aquaporins & Ion Gates,\npatch membrane tears, and keep cell volume in the green Isotonic zone.",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "15px",
          color: "#d4f3fc",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5, 0.5);
      this.titleBestText = this.add.text(0, 118, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#8de9c8"
      }).setOrigin(0.5, 0.5);
      this.titlePlayBg = this.add.graphics();
      this.titlePlayLabel = this.add.text(0, 0, "PLAY", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "22px",
        fontStyle: "bold",
        color: "#031b24"
      }).setOrigin(0.5, 0.5);
      this.titlePlayBtn = this.add.container(0, 74, [this.titlePlayBg, this.titlePlayLabel]).setSize(190, 52).setInteractive({ useHandCursor: true });
      this.titlePlayBtn.on("pointerdown", () => {
        this.startFromTitle();
      });
      this.titleContainer = this.add.container(0, 0, [
        this.titleBgGfx,
        this.titleHeading,
        this.titleSub,
        this.titleRule,
        this.titlePlayBtn,
        this.titleBestText
      ]).setDepth(50);
    }
    createModalOverlay() {
      this.modalGfx = this.add.graphics();
      this.modalHeading = this.add.text(0, -76, "PAUSED", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "32px",
        fontStyle: "bold",
        color: "#e8fdff"
      }).setOrigin(0.5, 0.5);
      this.modalBody = this.add.text(0, -18, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        color: "#d2f2fc",
        align: "center",
        wordWrap: { width: 420 }
      }).setOrigin(0.5, 0.5);
      this.modalStats = this.add.text(0, 28, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        color: "#7ef7c9",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.modalBtnBg = this.add.graphics();
      this.modalBtnLabel = this.add.text(0, 0, "RESUME", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "19px",
        fontStyle: "bold",
        color: "#031b24"
      }).setOrigin(0.5, 0.5);
      this.modalBtn = this.add.container(0, 82, [this.modalBtnBg, this.modalBtnLabel]).setSize(190, 48).setInteractive({ useHandCursor: true });
      this.modalBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("ui_click", { volume: 0.45 });
        if (this.sim.screen === "gameover") {
          this.sim.startNewGame();
          this.isPaused = false;
          this.waveBannerText = `WAVE 1 \xB7 ${this.sim.waveConfig.title.toUpperCase()}`;
          this.waveBannerTimer = 2.4;
          this.syncOverlayVisibility();
        } else if (this.isPaused) {
          this.togglePause();
        }
      });
      this.modalContainer = this.add.container(0, 0, [
        this.modalGfx,
        this.modalHeading,
        this.modalBody,
        this.modalStats,
        this.modalBtn
      ]).setDepth(60).setVisible(false);
    }
    bindSimEvents() {
      this.sim.on("gateToggled", (gate) => {
        this.audio.playSfx(gate.open ? "gate_open" : "gate_close", { volume: 0.55, jitter: 0.06 });
        const pos = this.getGateWorldPos(gate);
        this.ripples.push({
          x: pos.x,
          y: pos.y,
          radius: 10,
          maxRadius: 52,
          color: gate.kind === "aquaporin" ? 4584191 : 16762957,
          alpha: 0.85
        });
      });
      this.sim.on("gateJammed", (gate) => {
        this.audio.playSfx("jam_alarm", { volume: 0.65 });
        const pos = this.getGateWorldPos(gate);
        this.ripples.push({ x: pos.x, y: pos.y, radius: 12, maxRadius: 68, color: 16762941, alpha: 0.95 });
      });
      this.sim.on("gateUnjammed", () => {
        this.audio.playSfx("tear_patch", { volume: 0.55 });
      });
      this.sim.on("gateOverheated", (gate) => {
        this.audio.playSfx("overheat", { volume: 0.65 });
        const pos = this.getGateWorldPos(gate);
        this.ripples.push({ x: pos.x, y: pos.y, radius: 10, maxRadius: 62, color: 16739133, alpha: 0.9 });
      });
      this.sim.on("tearOpened", (tear) => {
        this.audio.playSfx("tear_alert", { volume: 0.68 });
        const r = this.getCurrentMembraneRadius();
        this.ripples.push({
          x: this.cellCenterX + Math.cos(tear.angle) * r,
          y: this.cellCenterY + Math.sin(tear.angle) * r,
          radius: 8,
          maxRadius: 72,
          color: 16729961,
          alpha: 0.95
        });
      });
      this.sim.on("tearPatched", (tear) => {
        this.audio.playSfx("tear_patch", { volume: 0.65 });
        const r = this.getCurrentMembraneRadius();
        this.ripples.push({
          x: this.cellCenterX + Math.cos(tear.angle) * r,
          y: this.cellCenterY + Math.sin(tear.angle) * r,
          radius: 10,
          maxRadius: 68,
          color: 6225842,
          alpha: 0.9
        });
      });
      this.sim.on("vacuolePumped", () => {
        this.audio.playSfx("vacuole_pump", { volume: 0.72 });
        this.ripples.push({
          x: this.cellCenterX,
          y: this.cellCenterY,
          radius: 22,
          maxRadius: this.baseCellRadius * 1.45,
          color: 7273471,
          alpha: 0.92
        });
      });
      this.sim.on("bufferReleased", () => {
        this.audio.playSfx("buffer_release", { volume: 0.72 });
        this.ripples.push({
          x: this.cellCenterX,
          y: this.cellCenterY,
          radius: this.baseCellRadius * 0.6,
          maxRadius: this.baseCellRadius * 1.9,
          color: 5439405,
          alpha: 0.9
        });
        this.bufferIconSprite.setPosition(this.cellCenterX, this.cellCenterY).setAlpha(0.95).setScale(0.2);
        this.tweens.add({
          targets: this.bufferIconSprite,
          scale: 0.62,
          alpha: 0,
          duration: 650,
          ease: "Cubic.easeOut"
        });
      });
      this.sim.on("pressureBlowout", (angle) => {
        this.audio.playSfx("blowout", { volume: 0.78 });
        this.screenShakeTimer = 0.32;
        this.screenShakeMag = 7;
        const r = this.getCurrentMembraneRadius();
        this.ripples.push({
          x: this.cellCenterX + Math.cos(angle) * r,
          y: this.cellCenterY + Math.sin(angle) * r,
          radius: 16,
          maxRadius: 120,
          color: 16732027,
          alpha: 1
        });
      });
      this.sim.on("warningPulse", () => {
        this.audio.playSfx("warning_pulse", { volume: 0.42, minGapMs: 700 });
      });
      this.sim.on("waveCleared", (_clearedNum, nextConfig) => {
        this.audio.playSfx("wave_clear", { volume: 0.72 });
        this.waveBannerText = `WAVE ${nextConfig.waveNumber} \xB7 ${nextConfig.title.toUpperCase()}`;
        this.waveBannerTimer = 2.8;
        this.onScoreSaved?.(Math.floor(this.sim.score), nextConfig.waveNumber);
      });
      this.sim.on("lifeLost", (reason, livesRemaining) => {
        this.audio.playSfx("cell_fail", { volume: 0.78 });
        this.screenShakeTimer = 0.45;
        this.screenShakeMag = 10;
        const msg = reason === "lysis" ? "CELL LYSIS! EMERGENCY RECOVERY" : "CELL CRENATION! EMERGENCY RECOVERY";
        this.spawnFloatingText(msg, "#ff6884", 0, -0.35);
        this.waveBannerText = `${livesRemaining} CELL${livesRemaining === 1 ? "" : "S"} REMAINING`;
        this.waveBannerTimer = 2;
      });
      this.sim.on("gameOver", (reason, score) => {
        this.audio.playSfx("cell_fail", { volume: 0.85 });
        this.screenShakeTimer = 0.5;
        this.screenShakeMag = 12;
        this.onScoreSaved?.(score, this.sim.waveNumber);
        this.showGameOverModal(reason);
      });
      this.sim.on("floatingText", (text, color, xNorm, yNorm) => {
        this.spawnFloatingText(text, color, xNorm, yNorm);
      });
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ONE", () => this.handleHotkey(() => this.sim.toggleGate(0)));
      kb.on("keydown-Q", () => this.handleHotkey(() => this.sim.toggleGate(0)));
      kb.on("keydown-TWO", () => this.handleHotkey(() => this.sim.toggleGate(1)));
      kb.on("keydown-W", () => this.handleHotkey(() => this.sim.toggleGate(1)));
      kb.on("keydown-THREE", () => this.handleHotkey(() => this.sim.toggleGate(2)));
      kb.on("keydown-E", () => this.handleHotkey(() => this.sim.toggleGate(2)));
      kb.on("keydown-FOUR", () => this.handleHotkey(() => this.sim.toggleGate(3)));
      kb.on("keydown-R", () => this.handleHotkey(() => this.sim.toggleGate(3)));
      kb.on("keydown-SPACE", () => {
        if (this.sim.screen === "title") {
          this.startFromTitle();
        } else {
          this.handleHotkey(() => this.sim.triggerBuffer());
        }
      });
      kb.on("keydown-ENTER", () => {
        if (this.sim.screen === "title") {
          this.startFromTitle();
        } else if (this.sim.screen === "gameover") {
          this.sim.startNewGame();
          this.syncOverlayVisibility();
        }
      });
      kb.on("keydown-V", () => this.handleHotkey(() => this.sim.triggerVacuole()));
      kb.on("keydown-F", () => this.handleHotkey(() => this.sim.patchNearestTear()));
      kb.on("keydown-P", () => {
        if (this.sim.screen === "playing") this.togglePause();
      });
      kb.on("keydown-ESC", () => {
        if (this.sim.screen === "playing") this.togglePause();
      });
      kb.on("keydown-M", () => {
        this.audio.toggleMute();
        this.updateControlButtonStyles();
      });
    }
    handleHotkey(fn) {
      this.audio.unlockAndStartBgm();
      if (this.sim.screen === "playing" && !this.isPaused) {
        fn();
      }
    }
    startFromTitle() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("ui_click", { volume: 0.5 });
      this.sim.startNewGame();
      this.isPaused = false;
      this.waveBannerText = `WAVE 1 \xB7 ${this.sim.waveConfig.title.toUpperCase()}`;
      this.waveBannerTimer = 2.5;
      this.syncOverlayVisibility();
    }
    togglePause() {
      if (this.sim.screen !== "playing") return;
      this.isPaused = !this.isPaused;
      if (this.isPaused) {
        this.modalHeading.setText("SIMULATION PAUSED");
        this.modalBody.setText(
          "Osmosis Reminder:\nWater diffuses across the bilayer toward higher solute concentration."
        );
        this.modalStats.setText(`WAVE ${this.sim.waveNumber} \xB7 SCORE ${Math.floor(this.sim.score)}`);
        this.modalBtnLabel.setText("RESUME");
        this.modalContainer.setVisible(true);
      } else {
        this.modalContainer.setVisible(false);
      }
      this.drawModalPanel();
    }
    showGameOverModal(reason) {
      this.isPaused = false;
      this.modalHeading.setText(reason === "lysis" ? "CELL LYSIS" : "CELL CRENATION");
      this.modalBody.setText(
        reason === "lysis" ? "Hypotonic water rushed into the cell until internal pressure burst the phospholipid bilayer!" : "Hypertonic saltwater pulled water out of the cell until the cytoplasm shriveled!"
      );
      this.modalStats.setText(
        `SCORE ${Math.floor(this.sim.score)}  \xB7  BEST ${this.sim.highScore}  \xB7  WAVE ${this.sim.waveNumber}`
      );
      this.modalBtnLabel.setText("PLAY AGAIN");
      this.modalContainer.setVisible(true);
      this.drawModalPanel();
    }
    syncOverlayVisibility() {
      const isTitle = this.sim.screen === "title";
      const isPlaying = this.sim.screen === "playing";
      this.titleContainer.setVisible(isTitle);
      if (isTitle) {
        this.titleBestText.setText(this.sim.highScore > 0 ? `BEST SCORE: ${this.sim.highScore}` : "");
      }
      if (isPlaying && !this.isPaused) {
        this.modalContainer.setVisible(false);
      }
      const hudVisible = !isTitle;
      this.cellBadgeText.setVisible(hudVisible);
      this.waveTitleText.setVisible(hudVisible);
      this.tonicityTitleText.setVisible(hudVisible);
      this.tonicitySubText.setVisible(hudVisible);
      this.gaugeLeftText.setVisible(hudVisible);
      this.gaugeMidText.setVisible(hudVisible);
      this.gaugeRightText.setVisible(hudVisible);
      this.scoreText.setVisible(hudVisible);
      this.livesText.setVisible(hudVisible);
      this.hintBannerText.setVisible(hudVisible);
      this.muteBtnContainer.setVisible(hudVisible);
      this.pauseBtnContainer.setVisible(hudVisible);
      for (const b of this.dockButtons) {
        b.container.setVisible(hudVisible);
      }
      for (let i = 0; i < 4; i++) {
        this.gateLabels[i].setVisible(hudVisible);
        this.gateStatusLabels[i].setVisible(hudVisible);
      }
    }
    layoutScene(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      const compact = this.viewH < 480 || this.viewW < 760;
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgImage.setScale(bgScale);
      const topSafe = compact ? 74 : 106;
      const bottomSafe = compact ? 66 : 86;
      const availH = Math.max(140, this.viewH - topSafe - bottomSafe);
      this.cellCenterX = this.viewW * 0.5;
      this.cellCenterY = topSafe + availH * 0.5;
      this.baseCellRadius = Math.max(72, Math.min(availH * 0.36, this.viewW * 0.21, 168));
      const leftPad = compact ? 54 : 22;
      this.cellBadgeText.setFontSize(compact ? "13px" : "16px").setPosition(leftPad, compact ? 18 : 24);
      this.waveTitleText.setFontSize(compact ? "11px" : "13px").setPosition(leftPad, compact ? 36 : 46);
      const cx = this.viewW * 0.5;
      this.tonicityTitleText.setFontSize(compact ? "14px" : "17px").setPosition(cx, compact ? 16 : 22);
      this.tonicitySubText.setFontSize(compact ? "10px" : "12px").setPosition(cx, compact ? 32 : 42);
      const gaugeW = Math.min(compact ? 248 : 310, this.viewW * 0.36);
      const gaugeY = compact ? 52 : 68;
      this.gaugeLeftText.setText(compact ? "CREN." : "CRENATION").setFontSize(compact ? "10px" : "11px").setPosition(cx - gaugeW * 0.5, gaugeY + 14);
      this.gaugeMidText.setText(compact ? "ISOTONIC" : "SAFE ISOTONIC").setFontSize(compact ? "10px" : "11px").setPosition(cx, gaugeY + 14);
      this.gaugeRightText.setFontSize(compact ? "10px" : "11px").setPosition(cx + gaugeW * 0.5, gaugeY + 14);
      const rightPad = compact ? 14 : 22;
      const btnSize = 44;
      const pauseX = this.viewW - rightPad - btnSize * 0.5;
      const muteX = pauseX - btnSize - 8;
      const btnY = compact ? 26 : 32;
      this.pauseBtnContainer.setPosition(pauseX, btnY);
      this.muteBtnContainer.setPosition(muteX, btnY);
      const scoreRight = muteX - btnSize * 0.5 - 12;
      this.scoreText.setFontSize(compact ? "13px" : "15px").setPosition(scoreRight, compact ? 18 : 24);
      this.livesText.setFontSize(compact ? "11px" : "13px").setPosition(scoreRight, compact ? 36 : 45);
      this.warningBannerText.setFontSize(compact ? "14px" : "18px").setPosition(cx, topSafe + (compact ? 10 : 16));
      this.hintBannerText.setFontSize(compact ? "11px" : "13px").setPosition(cx, this.viewH - bottomSafe - (compact ? 4 : 12));
      const btnCount = this.dockButtons.length;
      const gap = compact ? 6 : 10;
      const maxDockW = this.viewW - 24;
      const btnW = Math.min(compact ? 94 : 114, Math.floor((maxDockW - gap * (btnCount - 1)) / btnCount));
      const btnH = compact ? 44 : 50;
      const totalW = btnCount * btnW + (btnCount - 1) * gap;
      const startX = cx - totalW * 0.5 + btnW * 0.5;
      const dockY = this.viewH - (compact ? 28 : 36);
      for (let i = 0; i < btnCount; i++) {
        const b = this.dockButtons[i];
        b.width = btnW;
        b.height = btnH;
        b.container.setPosition(startX + i * (btnW + gap), dockY);
        b.container.setSize(btnW, btnH);
        b.titleText.setFontSize(compact ? "12px" : "14px").setY(compact ? -8 : -9);
        b.subText.setFontSize(compact ? "9px" : "11px").setY(compact ? 9 : 11);
      }
      this.titleContainer.setPosition(this.viewW * 0.5, this.viewH * 0.5);
      const titleScale = compact ? Math.min(1, this.viewH / 410) : 1;
      this.titleContainer.setScale(titleScale);
      this.drawTitlePanel();
      this.modalContainer.setPosition(this.viewW * 0.5, this.viewH * 0.5);
      this.modalContainer.setScale(titleScale);
      this.drawModalPanel();
      this.updateControlButtonStyles();
    }
    drawTitlePanel() {
      const g = this.titleBgGfx;
      g.clear();
      g.fillStyle(200988, 0.84);
      g.fillRoundedRect(-295, -130, 590, 275, 18);
      g.lineStyle(2, 4124927, 0.65);
      g.strokeRoundedRect(-295, -130, 590, 275, 18);
      const pb = this.titlePlayBg;
      pb.clear();
      pb.fillStyle(4978128, 1);
      pb.fillRoundedRect(-95, -26, 190, 52, 12);
      pb.lineStyle(2, 14221303, 0.9);
      pb.strokeRoundedRect(-95, -26, 190, 52, 12);
    }
    drawModalPanel() {
      const g = this.modalGfx;
      g.clear();
      g.fillStyle(266782, 0.92);
      g.fillRoundedRect(-255, -124, 510, 248, 16);
      g.lineStyle(2, 5433599, 0.7);
      g.strokeRoundedRect(-255, -124, 510, 248, 16);
      const b = this.modalBtnBg;
      b.clear();
      b.fillStyle(4978128, 1);
      b.fillRoundedRect(-95, -24, 190, 48, 11);
      b.lineStyle(2, 14221303, 0.9);
      b.strokeRoundedRect(-95, -24, 190, 48, 11);
    }
    updateControlButtonStyles() {
      const muted = this.audio.isMuted();
      this.muteBtnText.setText(muted ? "MUTE" : "SFX");
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(muted ? 3807270 : 665917, 0.88);
      this.muteBtnBg.fillRoundedRect(-22, -22, 44, 44, 9);
      this.muteBtnBg.lineStyle(1.5, muted ? 16739208 : 5171455, 0.7);
      this.muteBtnBg.strokeRoundedRect(-22, -22, 44, 44, 9);
      this.pauseBtnBg.clear();
      this.pauseBtnBg.fillStyle(665917, 0.88);
      this.pauseBtnBg.fillRoundedRect(-22, -22, 44, 44, 9);
      this.pauseBtnBg.lineStyle(1.5, 5171455, 0.7);
      this.pauseBtnBg.strokeRoundedRect(-22, -22, 44, 44, 9);
    }
    spawnFloatingText(msg, color, xNorm, yNorm) {
      const x = this.cellCenterX + xNorm * this.baseCellRadius;
      const y = this.cellCenterY + yNorm * this.baseCellRadius;
      const txt = this.add.text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#03101a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(40);
      this.floatingLabels.push({
        text: txt,
        vy: -36,
        life: 1.25,
        maxLife: 1.25
      });
    }
    getCurrentMembraneRadius() {
      const volFactor = 0.64 + this.sim.volume / 100 * 0.68;
      return this.baseCellRadius * volFactor;
    }
    getMembranePoint(angle, radiusOffset = 0) {
      const baseR = this.getCurrentMembraneRadius() + radiusOffset;
      const t = this.sim.simTime;
      const dist = this.sim.distortionIntensity;
      const ovalX = this.sim.cellType === "paramecium" ? 1.22 : 1;
      const ovalY = this.sim.cellType === "paramecium" ? 0.82 : 1;
      let ripple = Math.sin(angle * 6 + t * 2.6) * 2.2 + Math.cos(angle * 4 - t * 1.9) * 1.6;
      if (this.sim.volume > SAFE_VOL_MAX) {
        ripple += Math.sin(angle * 8 + t * 9.5) * dist * 11;
      } else if (this.sim.volume < SAFE_VOL_MIN) {
        ripple += Math.abs(Math.sin(angle * 7 + t * 3.5)) * -dist * 16 + Math.cos(angle * 14) * dist * 6;
      }
      if (this.sim.blowoutFlash > 0) {
        ripple += Math.sin(angle * 12 + t * 24) * this.sim.blowoutFlash * 10;
      }
      const r = Math.max(36, baseR + ripple);
      return {
        x: this.cellCenterX + Math.cos(angle) * r * ovalX,
        y: this.cellCenterY + Math.sin(angle) * r * ovalY
      };
    }
    getGateWorldPos(gate) {
      return this.getMembranePoint(gate.angle, 0);
    }
    stepSimulation(dt) {
      if (!this.fluidOverlayGfx) return;
      if (!this.isPaused) {
        this.sim.step(dt);
      }
      this.updateVisualFX(dt);
      this.renderAll();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollGamepad();
      this.stepSimulation(dt);
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx) => pressed[idx] && !this.lastGamepadButtons[idx];
      if (this.sim.screen === "title") {
        if (justPressed(0) || justPressed(9)) this.startFromTitle();
      } else if (this.sim.screen === "playing" && !this.isPaused) {
        if (justPressed(2)) this.sim.toggleGate(0);
        if (justPressed(3)) this.sim.toggleGate(1);
        if (justPressed(0)) this.sim.toggleGate(2);
        if (justPressed(1)) this.sim.toggleGate(3);
        if (justPressed(4)) this.sim.triggerBuffer();
        if (justPressed(5)) this.sim.triggerVacuole();
        if (justPressed(9)) this.togglePause();
      }
      this.lastGamepadButtons = pressed;
    }
    updateVisualFX(dt) {
      if (this.waveBannerTimer > 0) {
        this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
      }
      if (this.screenShakeTimer > 0) {
        this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
        const sx = (Math.random() - 0.5) * this.screenShakeMag * 2;
        const sy = (Math.random() - 0.5) * this.screenShakeMag * 2;
        this.cameras.main.setScroll(sx, sy);
      } else {
        this.cameras.main.setScroll(0, 0);
      }
      for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
        const fl = this.floatingLabels[i];
        fl.life -= dt;
        fl.text.y += fl.vy * dt;
        fl.text.setAlpha(Math.max(0, fl.life / fl.maxLife));
        if (fl.life <= 0) {
          fl.text.destroy();
          this.floatingLabels.splice(i, 1);
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.radius += (rp.maxRadius - rp.radius) * Math.min(1, dt * 6.5) + 45 * dt;
        rp.alpha -= dt * 1.5;
        if (rp.alpha <= 0 || rp.radius >= rp.maxRadius) {
          this.ripples.splice(i, 1);
        }
      }
    }
    renderAll() {
      this.renderFluidEnvironment();
      this.renderCellInterior();
      this.renderPhospholipidBilayer();
      this.renderGates();
      this.renderParticles();
      this.renderEffectsAndWarnings();
      if (this.sim.screen !== "title") {
        this.renderHUD();
      }
    }
    renderFluidEnvironment() {
      const g = this.fluidOverlayGfx;
      g.clear();
      const tonicity = this.sim.getTonicity();
      if (tonicity === "hypotonic") {
        const strength = Math.min(0.24, Math.abs(this.sim.intSolute - this.sim.extSolute) * 0.25);
        g.fillStyle(2672639, strength);
        g.fillRect(0, 0, this.viewW, this.viewH);
      } else if (tonicity === "hypertonic") {
        const strength = Math.min(0.24, Math.abs(this.sim.extSolute - this.sim.intSolute) * 0.25);
        g.fillStyle(16754217, strength);
        g.fillRect(0, 0, this.viewW, this.viewH);
      }
      if (this.sim.bufferTimer > 0) {
        g.fillStyle(3604383, 0.1 * Math.min(1, this.sim.bufferTimer));
        g.fillRect(0, 0, this.viewW, this.viewH);
      }
      for (const sw of this.sim.salinityWaves) {
        const wx = sw.x * this.viewW;
        const ww = sw.width * this.viewW;
        const isSalt = sw.deltaSolute > 0;
        const col = isSalt ? 16757558 : 3859199;
        g.fillStyle(col, 0.12);
        g.fillRect(wx - ww * 0.5, 0, ww, this.viewH);
        g.lineStyle(2, col, 0.38);
        g.beginPath();
        for (let y = 0; y <= this.viewH; y += 28) {
          const waveX = wx + Math.sin(y * 0.025 + this.sim.simTime * 4) * 14;
          if (y === 0) g.moveTo(waveX, y);
          else g.lineTo(waveX, y);
        }
        g.strokePath();
      }
    }
    renderCellInterior() {
      const g = this.cellGfx;
      g.clear();
      const segments = 64;
      const isRBC = this.sim.cellType === "rbc";
      const baseFill = isRBC ? 8198448 : 1068110;
      const innerGlow = isRBC ? 11873095 : 2062966;
      const dimpleCol = isRBC ? 5377824 : 735291;
      if (!isRBC) {
        g.lineStyle(2, 9369060, 0.55);
        const ciliaCount = 56;
        for (let i = 0; i < ciliaCount; i++) {
          const a = i / ciliaCount * Math.PI * 2;
          const p0 = this.getMembranePoint(a, 10);
          const beat = Math.sin(this.sim.simTime * 11 + i * 0.65) * 0.32;
          const len = 14;
          const p1x = p0.x + Math.cos(a + beat) * len;
          const p1y = p0.y + Math.sin(a + beat) * len;
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(p1x, p1y);
          g.strokePath();
        }
      }
      g.fillStyle(baseFill, 0.78);
      g.beginPath();
      for (let i = 0; i <= segments; i++) {
        const a = i / segments * Math.PI * 2;
        const pt = this.getMembranePoint(a, -4);
        if (i === 0) g.moveTo(pt.x, pt.y);
        else g.lineTo(pt.x, pt.y);
      }
      g.closePath();
      g.fillPath();
      g.fillStyle(innerGlow, 0.35);
      g.beginPath();
      for (let i = 0; i <= segments; i++) {
        const a = i / segments * Math.PI * 2;
        const pt = this.getMembranePoint(a, -22);
        if (i === 0) g.moveTo(pt.x, pt.y);
        else g.lineTo(pt.x, pt.y);
      }
      g.closePath();
      g.fillPath();
      if (isRBC) {
        const dimpleR = this.getCurrentMembraneRadius() * 0.44;
        g.fillStyle(dimpleCol, 0.45);
        g.fillCircle(this.cellCenterX, this.cellCenterY, dimpleR);
        g.lineStyle(2, 16743059, 0.22);
        g.strokeCircle(this.cellCenterX, this.cellCenterY, dimpleR * 1.08);
        this.vacuoleSprite.setVisible(false);
      } else {
        this.vacuoleSprite.setVisible(true);
        const chargeNorm = this.sim.vacuoleCharge / 100;
        const pumpSquash = 1 - this.sim.vacuolePumpAnim * 0.42;
        const vacScale = this.baseCellRadius / 256 * (0.45 + chargeNorm * 0.35) * pumpSquash;
        this.vacuoleSprite.setPosition(this.cellCenterX, this.cellCenterY).setScale(vacScale).setRotation(this.sim.simTime * 0.35);
        g.lineStyle(3, chargeNorm >= 0.25 ? 6944767 : 3897989, 0.8);
        g.beginPath();
        g.arc(
          this.cellCenterX,
          this.cellCenterY,
          this.baseCellRadius * 0.36,
          -Math.PI * 0.5,
          -Math.PI * 0.5 + Math.PI * 2 * chargeNorm
        );
        g.strokePath();
      }
    }
    renderPhospholipidBilayer() {
      const g = this.bilayerGfx;
      g.clear();
      this.tearHitZones = [];
      const headCount = 64;
      const headRadius = Math.max(3.2, this.baseCellRadius * 0.032);
      const layerHalfThick = Math.max(7, this.baseCellRadius * 0.068);
      const isRBC = this.sim.cellType === "rbc";
      const outerHeadCol = isRBC ? 16752304 : 8323039;
      const innerHeadCol = isRBC ? 16762575 : 11468009;
      const tailCol = isRBC ? 14248060 : 4572336;
      for (let i = 0; i < headCount; i++) {
        const angle = i / headCount * Math.PI * 2 - Math.PI;
        let inTear = false;
        for (const tear of this.sim.tears) {
          const diff = Math.abs(import_phaser.default.Math.Angle.Wrap(angle - tear.angle));
          if (diff < 0.16) {
            inTear = true;
            break;
          }
        }
        if (inTear) continue;
        const bob = Math.sin(this.sim.simTime * 5.2 + i * 0.85) * 2.2;
        const pOuter = this.getMembranePoint(angle, layerHalfThick + bob);
        const pInner = this.getMembranePoint(angle, -layerHalfThick - bob * 0.8);
        const perpX = -Math.sin(angle) * 2.1;
        const perpY = Math.cos(angle) * 2.1;
        g.lineStyle(1.4, tailCol, 0.65);
        g.beginPath();
        g.moveTo(pOuter.x + perpX, pOuter.y + perpY);
        g.lineTo(pInner.x + perpX, pInner.y + perpY);
        g.moveTo(pOuter.x - perpX, pOuter.y - perpY);
        g.lineTo(pInner.x - perpX, pInner.y - perpY);
        g.strokePath();
        g.fillStyle(outerHeadCol, 0.94);
        g.fillCircle(pOuter.x, pOuter.y, headRadius);
        g.fillStyle(innerHeadCol, 0.88);
        g.fillCircle(pInner.x, pInner.y, headRadius * 0.92);
      }
      for (const tear of this.sim.tears) {
        const pt = this.getMembranePoint(tear.angle, 0);
        const pulse = 0.5 + 0.5 * Math.sin(tear.pulsePhase * 2);
        const r = 24 + pulse * 8;
        g.fillStyle(16724828, 0.25 + pulse * 0.25);
        g.fillCircle(pt.x, pt.y, r);
        g.lineStyle(3, 16765255, 0.85 + pulse * 0.15);
        g.strokeCircle(pt.x, pt.y, r);
        g.lineStyle(3, 16732791, 1);
        g.beginPath();
        g.moveTo(pt.x - 10, pt.y - 10);
        g.lineTo(pt.x + 10, pt.y + 10);
        g.moveTo(pt.x + 10, pt.y - 10);
        g.lineTo(pt.x - 10, pt.y + 10);
        g.strokePath();
        this.tearHitZones.push({ tearId: tear.id, x: pt.x, y: pt.y, r: Math.max(40, r + 14) });
      }
    }
    renderGates() {
      const g = this.fxGfx;
      g.clear();
      const targetGatePx = Math.max(44, Math.min(64, this.baseCellRadius * 0.38));
      for (let i = 0; i < this.sim.gates.length; i++) {
        const gate = this.sim.gates[i];
        const spr = this.gateSprites[i];
        const lbl = this.gateLabels[i];
        const stLbl = this.gateStatusLabels[i];
        const pos = this.getGateWorldPos(gate);
        spr.setPosition(pos.x, pos.y);
        spr.setFrame(gate.open ? 1 : 0);
        const bodyPx = gate.kind === "aquaporin" ? 220 : 254;
        const pulse = gate.open ? 1 + Math.sin(this.sim.simTime * 7 + i) * 0.05 : 1;
        spr.setScale(targetGatePx / bodyPx * pulse);
        spr.setRotation(gate.angle + Math.PI * 0.5);
        if (gate.overheated) {
          spr.setTint(16739133).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else if (gate.jammed) {
          spr.setTint(16768857).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else {
          spr.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
        if (gate.jammed || gate.overheated) {
          const flash = 0.5 + 0.5 * Math.sin(this.sim.simTime * 16);
          const col = gate.jammed ? 16767053 : 16735288;
          g.lineStyle(3.5, col, 0.45 + flash * 0.55);
          g.strokeCircle(pos.x, pos.y, targetGatePx * 0.62 + flash * 6);
        } else if (gate.open) {
          const glowCol = gate.kind === "aquaporin" ? 4584191 : 16762957;
          g.lineStyle(2.5, glowCol, 0.72);
          g.strokeCircle(pos.x, pos.y, targetGatePx * 0.56);
        }
        if (gate.heat > 5) {
          const heatCol = gate.overheated ? 16729917 : gate.heat > 70 ? 16749629 : 16769126;
          g.lineStyle(3.5, heatCol, 0.9);
          g.beginPath();
          g.arc(
            pos.x,
            pos.y,
            targetGatePx * 0.58,
            -Math.PI * 0.5,
            -Math.PI * 0.5 + Math.PI * 2 * gate.heat / 100
          );
          g.strokePath();
        }
        const outX = Math.cos(gate.angle);
        const outY = Math.sin(gate.angle);
        const labelDist = targetGatePx * 0.78 + 10;
        lbl.setPosition(pos.x + outX * labelDist, pos.y + outY * labelDist);
        if (gate.jammed) {
          stLbl.setText(this.isTouchDevice ? "JAMMED \xB7 TAP!" : "JAMMED \xB7 CLICK!").setColor("#ffe052").setPosition(pos.x, pos.y - targetGatePx * 0.65).setVisible(this.sim.screen !== "title");
        } else if (gate.overheated) {
          stLbl.setText("OVERHEAT").setColor("#ff7247").setPosition(pos.x, pos.y - targetGatePx * 0.65).setVisible(this.sim.screen !== "title");
        } else {
          stLbl.setVisible(false);
        }
      }
    }
    renderParticles() {
      const g = this.particleGfx;
      g.clear();
      const rScale = this.getCurrentMembraneRadius();
      const ovalX = this.sim.cellType === "paramecium" ? 1.22 : 1;
      const ovalY = this.sim.cellType === "paramecium" ? 0.82 : 1;
      for (const p of this.sim.particles) {
        const px = this.cellCenterX + p.x * rScale * ovalX;
        const py = this.cellCenterY + p.y * rScale * ovalY;
        if (px < -10 || px > this.viewW + 10 || py < -10 || py > this.viewH + 10) continue;
        const shimmer = 0.72 + 0.28 * Math.sin(p.phase * 2.2);
        if (p.kind === "water") {
          g.fillStyle(3991295, p.alpha * shimmer * 0.35);
          g.fillCircle(px, py, p.size * 1.7);
          g.fillStyle(10287103, p.alpha * shimmer);
          g.fillCircle(px, py, p.size * 0.9);
        } else {
          const s = p.size * 1.15;
          g.fillStyle(16763207, p.alpha * shimmer);
          g.beginPath();
          g.moveTo(px, py - s);
          g.lineTo(px + s, py);
          g.lineTo(px, py + s);
          g.lineTo(px - s, py);
          g.closePath();
          g.fillPath();
          g.fillStyle(16774604, p.alpha * shimmer * 0.85);
          g.fillCircle(px, py, s * 0.35);
        }
      }
    }
    renderEffectsAndWarnings() {
      const g = this.fxGfx;
      for (const rp of this.ripples) {
        g.lineStyle(3, rp.color, Math.max(0, rp.alpha));
        g.strokeCircle(rp.x, rp.y, rp.radius);
      }
      const lysisDanger = this.sim.volume >= WARN_VOL_MAX;
      const crenationDanger = this.sim.volume <= WARN_VOL_MIN;
      if (this.sim.screen === "playing" && (lysisDanger || crenationDanger)) {
        const pulse = 0.5 + 0.5 * Math.sin(this.sim.simTime * 14);
        const warnCol = lysisDanger ? 16726882 : 16755251;
        g.lineStyle(5 + pulse * 4, warnCol, 0.4 + pulse * 0.55);
        g.beginPath();
        const segs = 56;
        for (let i = 0; i <= segs; i++) {
          const a = i / segs * Math.PI * 2;
          const pt = this.getMembranePoint(a, 14);
          if (i === 0) g.moveTo(pt.x, pt.y);
          else g.lineTo(pt.x, pt.y);
        }
        g.closePath();
        g.strokePath();
        g.lineStyle(8, warnCol, 0.2 + pulse * 0.3);
        g.strokeRect(4, 4, this.viewW - 8, this.viewH - 8);
        this.warningBannerText.setText(lysisDanger ? "WARNING: LYSIS IMMINENT (CELL SWELLING!)" : "WARNING: CRENATION IMMINENT (CELL SHRIVELING!)").setColor(lysisDanger ? "#ff5e7e" : "#ffc252").setAlpha(0.6 + pulse * 0.4).setVisible(true);
      } else if (this.waveBannerTimer > 0 && this.sim.screen === "playing") {
        this.warningBannerText.setText(this.waveBannerText).setColor("#72ffd2").setAlpha(Math.min(1, this.waveBannerTimer)).setVisible(true);
      } else {
        this.warningBannerText.setVisible(false);
      }
    }
    renderHUD() {
      const g = this.hudGfx;
      g.clear();
      const compact = this.viewH < 480 || this.viewW < 760;
      const cx = this.viewW * 0.5;
      const topBarH = compact ? 68 : 92;
      g.fillStyle(200988, 0.72);
      g.fillRect(0, 0, this.viewW, topBarH);
      g.lineStyle(1.5, 2919334, 0.45);
      g.beginPath();
      g.moveTo(0, topBarH);
      g.lineTo(this.viewW, topBarH);
      g.strokePath();
      const isRBC = this.sim.cellType === "rbc";
      this.cellBadgeText.setText(isRBC ? "RED BLOOD CELL" : "FRESHWATER PARAMECIUM").setColor(isRBC ? "#ff94a2" : "#72ffde");
      this.waveTitleText.setText(
        `WAVE ${this.sim.waveNumber}/${WAVES.length} \xB7 ${this.sim.waveConfig.title}`
      );
      const leftPad = compact ? 54 : 22;
      const progW = compact ? 130 : 190;
      const progY = compact ? 50 : 62;
      const progFrac = Math.min(1, this.sim.waveTime / this.sim.waveConfig.durationSec);
      g.fillStyle(928315, 0.95);
      g.fillRoundedRect(leftPad, progY, progW, 7, 3);
      g.fillStyle(4978128, 0.95);
      g.fillRoundedRect(leftPad, progY, Math.max(4, progW * progFrac), 7, 3);
      const tonicity = this.sim.getTonicity();
      const tonColor = tonicity === "hypotonic" ? "#5ae2ff" : tonicity === "hypertonic" ? "#ffc44d" : "#63ffb8";
      const flowDir = this.sim.getOsmoticGradient() > 0.12 ? "H2O -> IN" : this.sim.getOsmoticGradient() < -0.12 ? "H2O -> OUT" : "BALANCED";
      this.tonicityTitleText.setText(tonicity.toUpperCase()).setColor(tonColor);
      this.tonicitySubText.setText(
        `EXT ${this.sim.extSolute.toFixed(2)}% \xB7 INT ${this.sim.intSolute.toFixed(2)}% \xB7 ${flowDir}`
      );
      const gaugeW = Math.min(compact ? 248 : 310, this.viewW * 0.36);
      const gaugeX = cx - gaugeW * 0.5;
      const gaugeY = compact ? 44 : 58;
      const gaugeH = compact ? 10 : 12;
      g.fillStyle(597291, 0.95);
      g.fillRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 5);
      const safeStart = gaugeX + SAFE_VOL_MIN / 100 * gaugeW;
      const safeWidth = (SAFE_VOL_MAX - SAFE_VOL_MIN) / 100 * gaugeW;
      g.fillStyle(16754995, 0.32);
      g.fillRoundedRect(gaugeX, gaugeY, WARN_VOL_MIN / 100 * gaugeW, gaugeH, 4);
      g.fillStyle(16728680, 0.35);
      g.fillRoundedRect(
        gaugeX + WARN_VOL_MAX / 100 * gaugeW,
        gaugeY,
        (100 - WARN_VOL_MAX) / 100 * gaugeW,
        gaugeH,
        4
      );
      g.fillStyle(4388266, 0.42);
      g.fillRect(safeStart, gaugeY, safeWidth, gaugeH);
      g.lineStyle(1.5, 6936304, 0.55);
      g.strokeRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 5);
      const needleX = gaugeX + this.sim.volume / 100 * gaugeW;
      const needleCol = this.sim.volume >= SAFE_VOL_MIN && this.sim.volume <= SAFE_VOL_MAX ? 8323015 : this.sim.volume > SAFE_VOL_MAX ? 16732791 : 16760647;
      g.fillStyle(needleCol, 1);
      g.fillRoundedRect(needleX - 3, gaugeY - 3, 6, gaugeH + 6, 3);
      this.scoreText.setText(`SCORE ${Math.floor(this.sim.score)}`);
      const hearts = "\u25CF".repeat(Math.max(0, this.sim.lives)) + "\u25CB".repeat(Math.max(0, 3 - this.sim.lives));
      this.livesText.setText(`CELLS ${hearts}`);
      if (this.sim.tears.length > 0) {
        this.hintBannerText.setText(
          this.isTouchDevice ? "MEMBRANE TEAR! Tap the flashing breach to patch it!" : "MEMBRANE TEAR! Click the flashing breach (or press [F]) to patch!"
        ).setColor("#ffdf66");
      } else {
        this.hintBannerText.setText(this.sim.waveConfig.hint).setColor("#bdebf7");
      }
      for (let i = 0; i < this.dockButtons.length; i++) {
        const btn = this.dockButtons[i];
        const bg = btn.bg;
        bg.clear();
        const hw = btn.width * 0.5;
        const hh = btn.height * 0.5;
        if (i < 4) {
          const gate = this.sim.gates[i];
          const isAqp = gate.kind === "aquaporin";
          let fill = gate.open ? isAqp ? 1136752 : 7030544 : 466478;
          let stroke = gate.open ? isAqp ? 5109247 : 16763986 : 2912135;
          let status = gate.open ? "OPEN" : "CLOSED";
          if (gate.jammed) {
            fill = 6046217;
            stroke = 16769095;
            status = "JAMMED!";
          } else if (gate.overheated) {
            fill = 5511186;
            stroke = 16736827;
            status = "HOT!";
          }
          bg.fillStyle(fill, 0.92);
          bg.fillRoundedRect(-hw, -hh, btn.width, btn.height, 9);
          bg.lineStyle(2, stroke, 0.9);
          bg.strokeRoundedRect(-hw, -hh, btn.width, btn.height, 9);
          if (gate.heat > 3) {
            bg.fillStyle(gate.overheated ? 16731965 : 16758855, 0.9);
            bg.fillRoundedRect(-hw + 4, hh - 5, (btn.width - 8) * gate.heat / 100, 3, 1.5);
          }
          btn.titleText.setColor(isAqp ? "#b3f7ff" : "#ffe6a3");
          btn.subText.setText(this.isTouchDevice ? status : `[${gate.hotkey}] ${status}`);
        } else if (btn.id === "buffer") {
          const ready = this.sim.bufferCooldown <= 0;
          const active = this.sim.bufferTimer > 0;
          const fill = active ? 1270600 : ready ? 735794 : 465446;
          const stroke = active || ready ? 5570485 : 2709862;
          bg.fillStyle(fill, 0.92);
          bg.fillRoundedRect(-hw, -hh, btn.width, btn.height, 9);
          bg.lineStyle(2, stroke, 0.9);
          bg.strokeRoundedRect(-hw, -hh, btn.width, btn.height, 9);
          const label = active ? "ACTIVE" : ready ? this.isTouchDevice ? "READY" : "[SPC] READY" : `${Math.ceil(this.sim.bufferCooldown)}s`;
          btn.titleText.setColor(ready || active ? "#8dffcd" : "#6c9aa8");
          btn.subText.setText(label);
        } else if (btn.id === "vacuole") {
          const isPara = this.sim.cellType === "paramecium";
          const ready = isPara && this.sim.vacuoleCharge >= 25;
          const fill = ready ? 1068380 : 464932;
          const stroke = ready ? 7075839 : 2247257;
          bg.fillStyle(fill, isPara ? 0.92 : 0.45);
          bg.fillRoundedRect(-hw, -hh, btn.width, btn.height, 9);
          bg.lineStyle(2, stroke, isPara ? 0.9 : 0.35);
          bg.strokeRoundedRect(-hw, -hh, btn.width, btn.height, 9);
          if (isPara) {
            bg.fillStyle(6551039, 0.85);
            bg.fillRoundedRect(-hw + 4, hh - 5, (btn.width - 8) * this.sim.vacuoleCharge / 100, 3, 1.5);
          }
          btn.titleText.setColor(isPara ? "#a6f9ff" : "#4a6b78");
          btn.subText.setText(
            !isPara ? "RBC N/A" : ready ? this.isTouchDevice ? "PUMP!" : "[V] PUMP!" : `${Math.floor(this.sim.vacuoleCharge)}%`
          );
        }
      }
    }
    getDebugState() {
      const openAquaporins = this.sim.gates.filter((g) => g.kind === "aquaporin" && g.open).length;
      const openSoluteGates = this.sim.gates.filter((g) => g.kind === "solute" && g.open).length;
      return {
        screen: this.isPaused ? "paused" : this.sim.screen,
        score: Math.floor(this.sim.score),
        highScore: this.sim.highScore,
        lives: this.sim.lives,
        wave: this.sim.waveNumber,
        totalWaves: WAVES.length,
        waveProgress: Number((this.sim.waveTime / this.sim.waveConfig.durationSec).toFixed(3)),
        cellType: this.sim.cellType,
        tonicity: this.sim.getTonicity(),
        volume: Number(this.sim.volume.toFixed(1)),
        extSolute: Number(this.sim.extSolute.toFixed(2)),
        intSolute: Number(this.sim.intSolute.toFixed(2)),
        osmoticGradient: Number(this.sim.getOsmoticGradient().toFixed(2)),
        vacuoleCharge: Number(this.sim.vacuoleCharge.toFixed(1)),
        bufferCooldown: Number(this.sim.bufferCooldown.toFixed(1)),
        activeTears: this.sim.tears.length,
        jammedGates: this.sim.gates.filter((g) => g.jammed).length,
        overheatedGates: this.sim.gates.filter((g) => g.overheated).length,
        failReason: this.sim.failReason,
        player: {
          openAquaporins,
          openSoluteGates,
          muted: this.audio.isMuted()
        }
      };
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestWave: 1,
    cellsSaved: 0
  };
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const saveData = { ...DEFAULT_SAVE };
    const sim = new OsmosisSimulation();
    const audio = new GameAudio();
    void loadState("membrane_gatekeeper_save", DEFAULT_SAVE).then((rawSave) => {
      saveData.highScore = Number.isFinite(rawSave?.highScore) ? Number(rawSave.highScore) : 0;
      saveData.bestWave = Number.isFinite(rawSave?.bestWave) ? Math.max(1, Number(rawSave.bestWave)) : 1;
      saveData.cellsSaved = Number.isFinite(rawSave?.cellsSaved) ? Number(rawSave.cellsSaved) : 0;
      sim.highScore = Math.max(sim.highScore, saveData.highScore);
    });
    const persistProgress = (score, wave) => {
      saveData.highScore = Math.max(saveData.highScore, Math.floor(score));
      saveData.bestWave = Math.max(saveData.bestWave, wave);
      sim.highScore = saveData.highScore;
      void saveState("membrane_gatekeeper_save", saveData);
    };
    registerAutoSave(
      () => {
        saveData.highScore = Math.max(saveData.highScore, Math.floor(sim.score));
        saveData.bestWave = Math.max(saveData.bestWave, sim.waveNumber);
        return { membrane_gatekeeper_save: saveData };
      },
      { intervalMs: 12e3 }
    );
    const membraneScene = new MembraneScene(sim, audio, persistProgress);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#04101a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [membraneScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        return membraneScene.getDebugState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          membraneScene.stepSimulation(dt);
        }
      },
      pause() {
        if (sim.screen === "playing" && membraneScene.getDebugState().screen === "playing") {
          membraneScene.togglePause();
        }
      },
      resume() {
        if (membraneScene.getDebugState().screen === "paused") {
          membraneScene.togglePause();
        }
      },
      startGame() {
        membraneScene.startFromTitle();
      },
      toggleGate(index) {
        sim.toggleGate(index);
      },
      triggerBuffer() {
        sim.triggerBuffer();
      },
      triggerVacuole() {
        sim.triggerVacuole();
      },
      patchNearestTear() {
        return sim.patchNearestTear();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTZKTXpKei9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWVtYnJhbmVTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy93YXZlcy50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTWVtYnJhbmVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01lbWJyYW5lU2NlbmUnO1xuaW1wb3J0IHsgT3Ntb3Npc1NpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0V2F2ZTogMSxcbiAgY2VsbHNTYXZlZDogMCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIGZvbnRzIHNvIGNhbnZhcyB0ZXh0IHJlbmRlcnMgY2xlYW5seSBvbiBmaXJzdCBmcmFtZVxuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBpZiBmb250cyBBUEkgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIGNvbnN0IHNpbSA9IG5ldyBPc21vc2lzU2ltdWxhdGlvbigpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlbnQgc2F2ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGluaXRpYWwgc2NlbmUgYm9vdFxuICB2b2lkIGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ21lbWJyYW5lX2dhdGVrZWVwZXJfc2F2ZScsIERFRkFVTFRfU0FWRSkudGhlbigocmF3U2F2ZSkgPT4ge1xuICAgIHNhdmVEYXRhLmhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlPy5oaWdoU2NvcmUpID8gTnVtYmVyKHJhd1NhdmUuaGlnaFNjb3JlKSA6IDA7XG4gICAgc2F2ZURhdGEuYmVzdFdhdmUgPSBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZT8uYmVzdFdhdmUpID8gTWF0aC5tYXgoMSwgTnVtYmVyKHJhd1NhdmUuYmVzdFdhdmUpKSA6IDE7XG4gICAgc2F2ZURhdGEuY2VsbHNTYXZlZCA9IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlPy5jZWxsc1NhdmVkKSA/IE51bWJlcihyYXdTYXZlLmNlbGxzU2F2ZWQpIDogMDtcbiAgICBzaW0uaGlnaFNjb3JlID0gTWF0aC5tYXgoc2ltLmhpZ2hTY29yZSwgc2F2ZURhdGEuaGlnaFNjb3JlKTtcbiAgfSk7XG5cbiAgY29uc3QgcGVyc2lzdFByb2dyZXNzID0gKHNjb3JlOiBudW1iZXIsIHdhdmU6IG51bWJlcikgPT4ge1xuICAgIHNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHNhdmVEYXRhLmhpZ2hTY29yZSwgTWF0aC5mbG9vcihzY29yZSkpO1xuICAgIHNhdmVEYXRhLmJlc3RXYXZlID0gTWF0aC5tYXgoc2F2ZURhdGEuYmVzdFdhdmUsIHdhdmUpO1xuICAgIHNpbS5oaWdoU2NvcmUgPSBzYXZlRGF0YS5oaWdoU2NvcmU7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ21lbWJyYW5lX2dhdGVrZWVwZXJfc2F2ZScsIHNhdmVEYXRhKTtcbiAgfTtcblxuICByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+IHtcbiAgICAgIHNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHNhdmVEYXRhLmhpZ2hTY29yZSwgTWF0aC5mbG9vcihzaW0uc2NvcmUpKTtcbiAgICAgIHNhdmVEYXRhLmJlc3RXYXZlID0gTWF0aC5tYXgoc2F2ZURhdGEuYmVzdFdhdmUsIHNpbS53YXZlTnVtYmVyKTtcbiAgICAgIHJldHVybiB7IG1lbWJyYW5lX2dhdGVrZWVwZXJfc2F2ZTogc2F2ZURhdGEgfTtcbiAgICB9LFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICApO1xuXG4gIGNvbnN0IG1lbWJyYW5lU2NlbmUgPSBuZXcgTWVtYnJhbmVTY2VuZShzaW0sIGF1ZGlvLCBwZXJzaXN0UHJvZ3Jlc3MpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDQxMDFhJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFttZW1icmFuZVNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBtZW1icmFuZVNjZW5lLmdldERlYnVnU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIG1lbWJyYW5lU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIG1lbWJyYW5lU2NlbmUuZ2V0RGVidWdTdGF0ZSgpLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIG1lbWJyYW5lU2NlbmUudG9nZ2xlUGF1c2UoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGlmIChtZW1icmFuZVNjZW5lLmdldERlYnVnU3RhdGUoKS5zY3JlZW4gPT09ICdwYXVzZWQnKSB7XG4gICAgICAgIG1lbWJyYW5lU2NlbmUudG9nZ2xlUGF1c2UoKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIG1lbWJyYW5lU2NlbmUuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICB9LFxuICAgIHRvZ2dsZUdhdGUoaW5kZXg6IG51bWJlcikge1xuICAgICAgc2ltLnRvZ2dsZUdhdGUoaW5kZXgpO1xuICAgIH0sXG4gICAgdHJpZ2dlckJ1ZmZlcigpIHtcbiAgICAgIHNpbS50cmlnZ2VyQnVmZmVyKCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyVmFjdW9sZSgpIHtcbiAgICAgIHNpbS50cmlnZ2VyVmFjdW9sZSgpO1xuICAgIH0sXG4gICAgcGF0Y2hOZWFyZXN0VGVhcigpIHtcbiAgICAgIHJldHVybiBzaW0ucGF0Y2hOZWFyZXN0VGVhcigpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBTRlhfVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX29zbW9zaXMubXAzJyxcbiAgZ2F0ZV9vcGVuOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYXRlX29wZW4ud2F2JyxcbiAgZ2F0ZV9jbG9zZTogJ2Fzc2V0cy9hdWRpby9zZnhfZ2F0ZV9jbG9zZS53YXYnLFxuICB0ZWFyX2FsZXJ0OiAnYXNzZXRzL2F1ZGlvL3NmeF90ZWFyX2FsZXJ0LndhdicsXG4gIHRlYXJfcGF0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X3RlYXJfcGF0Y2gud2F2JyxcbiAgdmFjdW9sZV9wdW1wOiAnYXNzZXRzL2F1ZGlvL3NmeF92YWN1b2xlX3B1bXAud2F2JyxcbiAgYnVmZmVyX3JlbGVhc2U6ICdhc3NldHMvYXVkaW8vc2Z4X2J1ZmZlcl9yZWxlYXNlLndhdicsXG4gIGphbV9hbGFybTogJ2Fzc2V0cy9hdWRpby9zZnhfamFtX2FsYXJtLndhdicsXG4gIG92ZXJoZWF0OiAnYXNzZXRzL2F1ZGlvL3NmeF9vdmVyaGVhdC53YXYnLFxuICBibG93b3V0OiAnYXNzZXRzL2F1ZGlvL3NmeF9ibG93b3V0LndhdicsXG4gIHdhcm5pbmdfcHVsc2U6ICdhc3NldHMvYXVkaW8vc2Z4X3dhcm5pbmdfcHVsc2Uud2F2JyxcbiAgd2F2ZV9jbGVhcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZV9jbGVhci53YXYnLFxuICBjZWxsX2ZhaWw6ICdhc3NldHMvYXVkaW8vc2Z4X2NlbGxfZmFpbC53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbWVtYnJhbmVfZ2F0ZWtlZXBlcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDU1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFNGWF9UUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChcbiAgICBrZXk6IGtleW9mIHR5cGVvZiBTRlhfVFJBQ0tTLFxuICAgIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyOyBtaW5HYXBNcz86IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIGlmIChrZXkgPT09ICdiZ20nKSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBPc21vc2lzU2ltdWxhdGlvbiB9IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgR2FtZURlYnVnU3RhdGUsIEdhdGVTdGF0ZSwgVG9uaWNpdHlTdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFNBRkVfVk9MX01BWCwgU0FGRV9WT0xfTUlOLCBXQVJOX1ZPTF9NQVgsIFdBUk5fVk9MX01JTiwgV0FWRVMgfSBmcm9tICcuLi93YXZlcyc7XG5cbmludGVyZmFjZSBEb2NrQnV0dG9uIHtcbiAgaWQ6IHN0cmluZztcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0aXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIG9uUHJlc3M6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ0xhYmVsIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmlwcGxlRWZmZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1lbWJyYW5lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgc2ltITogT3Ntb3Npc1NpbXVsYXRpb247XG4gIHB1YmxpYyBhdWRpbyE6IEdhbWVBdWRpbztcbiAgcHVibGljIG9uU2NvcmVTYXZlZD86IChzY29yZTogbnVtYmVyLCB3YXZlOiBudW1iZXIpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgY2VsbENlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgY2VsbENlbnRlclkgPSAzODA7XG4gIHByaXZhdGUgYmFzZUNlbGxSYWRpdXMgPSAxNTU7XG5cbiAgLy8gV29ybGQgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmbHVpZE92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2VsbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiaWxheWVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhcnRpY2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgdmFjdW9sZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBidWZmZXJJY29uU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdhdGVTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBnYXRlTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgZ2F0ZVN0YXR1c0xhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHRlYXJIaXRab25lczogeyB0ZWFySWQ6IG51bWJlcjsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlciB9W10gPSBbXTtcblxuICAvLyBIVUQgZWxlbWVudHNcbiAgcHJpdmF0ZSBodWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2VsbEJhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdhdmVUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b25pY2l0eVRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvbmljaXR5U3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdhdWdlTGVmdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnYXVnZU1pZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnYXVnZVJpZ2h0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxpdmVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdhcm5pbmdCYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGludEJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIG11dGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgcGF1c2VCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBhdXNlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGF1c2VCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBkb2NrQnV0dG9uczogRG9ja0J1dHRvbltdID0gW107XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVCZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZUhlYWRpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlUnVsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlQmVzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVBsYXlCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlUGxheUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpdGxlUGxheUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBtb2RhbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbW9kYWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbW9kYWxIZWFkaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbW9kYWxCb2R5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbW9kYWxTdGF0cyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1vZGFsQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb2RhbEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1vZGFsQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBEeW5hbWljIHZpc3VhbCBlZmZlY3RzXG4gIHByaXZhdGUgZmxvYXRpbmdMYWJlbHM6IEZsb2F0aW5nTGFiZWxbXSA9IFtdO1xuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZUVmZmVjdFtdID0gW107XG4gIHByaXZhdGUgd2F2ZUJhbm5lclRpbWVyID0gMDtcbiAgcHJpdmF0ZSB3YXZlQmFubmVyVGV4dCA9ICcnO1xuICBwcml2YXRlIHNjcmVlblNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIHNjcmVlblNoYWtlTWFnID0gMDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBzaW0/OiBPc21vc2lzU2ltdWxhdGlvbixcbiAgICBhdWRpbz86IEdhbWVBdWRpbyxcbiAgICBvblNjb3JlU2F2ZWQ/OiAoc2NvcmU6IG51bWJlciwgd2F2ZTogbnVtYmVyKSA9PiB2b2lkXG4gICkge1xuICAgIHN1cGVyKHsga2V5OiAnTWVtYnJhbmVTY2VuZScgfSk7XG4gICAgaWYgKHNpbSkgdGhpcy5zaW0gPSBzaW07XG4gICAgaWYgKGF1ZGlvKSB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgaWYgKG9uU2NvcmVTYXZlZCkgdGhpcy5vblNjb3JlU2F2ZWQgPSBvblNjb3JlU2F2ZWQ7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBzaW0/OiBPc21vc2lzU2ltdWxhdGlvbjsgYXVkaW8/OiBHYW1lQXVkaW87IG9uU2NvcmVTYXZlZD86IChzY29yZTogbnVtYmVyLCB3YXZlOiBudW1iZXIpID0+IHZvaWQgfSk6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZsb2F0aW5nTGFiZWxzID0gW107XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG4gICAgdGhpcy50ZWFySGl0Wm9uZXMgPSBbXTtcbiAgICB0aGlzLndhdmVCYW5uZXJUaW1lciA9IDA7XG4gICAgdGhpcy5zY3JlZW5TaGFrZVRpbWVyID0gMDtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHwgJ29udG91Y2hzdGFydCcgaW4gd2luZG93KTtcblxuICAgIGlmIChkYXRhPy5zaW0pIHRoaXMuc2ltID0gZGF0YS5zaW07XG4gICAgaWYgKGRhdGE/LmF1ZGlvKSB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICBpZiAoZGF0YT8ub25TY29yZVNhdmVkKSB0aGlzLm9uU2NvcmVTYXZlZCA9IGRhdGEub25TY29yZVNhdmVkO1xuXG4gICAgaWYgKCF0aGlzLnNpbSkgdGhpcy5zaW0gPSBuZXcgT3Ntb3Npc1NpbXVsYXRpb24oKTtcbiAgICBpZiAoIXRoaXMuYXVkaW8pIHRoaXMuYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdiZ19mbHVpZCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2ZsdWlkJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9mbHVpZF9jaGFtYmVyX2JnLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdhcXVhcG9yaW5fZ2F0ZScpKSB7XG4gICAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2FxdWFwb3Jpbl9nYXRlJywgJ2Fzc2V0cy9zcHJpdGVzL2FxdWFwb3Jpbl9nYXRlXzJ4MS5wbmcnLCB7XG4gICAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzb2x1dGVfZ2F0ZScpKSB7XG4gICAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3NvbHV0ZV9nYXRlJywgJ2Fzc2V0cy9zcHJpdGVzL3NvbHV0ZV9nYXRlXzJ4MS5wbmcnLCB7XG4gICAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd2YWN1b2xlJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgndmFjdW9sZScsICdhc3NldHMvc3ByaXRlcy92YWN1b2xlX29yZ2FuZWxsZS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnYnVmZmVyX3BvZCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1ZmZlcl9wb2QnLCAnYXNzZXRzL3Nwcml0ZXMvYnVmZmVyX2NhcHN1bGUucG5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnByZWxvYWQoKTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgJiBXb3JsZCBsYXllcnNcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfZmx1aWQnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZmx1aWRPdmVybGF5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmNlbGxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMudmFjdW9sZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3ZhY3VvbGUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy52YWN1b2xlU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2ltLnRyaWdnZXJWYWN1b2xlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbGF5ZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnBhcnRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gMi4gRm91ciBUcmFuc21lbWJyYW5lIENoYW5uZWwgR2F0ZXNcbiAgICB0aGlzLmdhdGVTcHJpdGVzID0gW107XG4gICAgdGhpcy5nYXRlTGFiZWxzID0gW107XG4gICAgdGhpcy5nYXRlU3RhdHVzTGFiZWxzID0gW107XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgZ2F0ZSA9IHRoaXMuc2ltLmdhdGVzW2ldO1xuICAgICAgY29uc3QgdGV4S2V5ID0gZ2F0ZS5raW5kID09PSAnYXF1YXBvcmluJyA/ICdhcXVhcG9yaW5fZ2F0ZScgOiAnc29sdXRlX2dhdGUnO1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZSgwLCAwLCB0ZXhLZXksIDApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgc3ByLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNpbS50b2dnbGVHYXRlKGkpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGAke2dhdGUubGFiZWx9IFske2dhdGUuaG90a2V5fV1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGdhdGUua2luZCA9PT0gJ2FxdWFwb3JpbicgPyAnI2E4ZjVmZicgOiAnI2ZmZTM5YicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MTIxYycsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTkpO1xuXG4gICAgICBjb25zdCBzdExibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZkZjZiJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDQxMjFjJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgyMCk7XG5cbiAgICAgIHRoaXMuZ2F0ZVNwcml0ZXMucHVzaChzcHIpO1xuICAgICAgdGhpcy5nYXRlTGFiZWxzLnB1c2gobGJsKTtcbiAgICAgIHRoaXMuZ2F0ZVN0YXR1c0xhYmVscy5wdXNoKHN0TGJsKTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBidWZmZXIgcG9kIGRlY29yYXRpdmUgc3ByaXRlIChicmllZmx5IGFuaW1hdGVzIHdoZW4gYnVmZmVyIGlzIHRyaWdnZXJlZClcbiAgICB0aGlzLmJ1ZmZlckljb25TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdidWZmZXJfcG9kJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTcpXG4gICAgICAuc2V0QWxwaGEoMClcbiAgICAgIC5zZXRTY2FsZSgwLjI1KTtcblxuICAgIC8vIDMuIENsaWNrIG9uIGNhbnZhcyB0byBwYXRjaCBtZW1icmFuZSB0ZWFyc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgICAgZm9yIChjb25zdCB0eiBvZiB0aGlzLnRlYXJIaXRab25lcykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChwb2ludGVyLnggLSB0ei54LCBwb2ludGVyLnkgLSB0ei55KTtcbiAgICAgICAgaWYgKGQgPD0gdHoucikge1xuICAgICAgICAgIHRoaXMuc2ltLnBhdGNoVGVhcih0ei50ZWFySWQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gNC4gSFVEIExheWVyXG4gICAgdGhpcy5jcmVhdGVIVUQoKTtcbiAgICB0aGlzLmNyZWF0ZVRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuY3JlYXRlTW9kYWxPdmVybGF5KCk7XG5cbiAgICAvLyA1LiBCaW5kIFNpbXVsYXRpb24gRXZlbnRzXG4gICAgdGhpcy5iaW5kU2ltRXZlbnRzKCk7XG5cbiAgICAvLyA2LiBLZXlib2FyZCBDb250cm9sc1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG5cbiAgICAvLyA3LiBSZXNwb25zaXZlIExheW91dFxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5zaW0ucmVtb3ZlQWxsTGlzdGVuZXJzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNPdmVybGF5VmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIVUQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcblxuICAgIHRoaXMuY2VsbEJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUkVEIEJMT09EIENFTEwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmOTY5ZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpO1xuXG4gICAgdGhpcy53YXZlVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXQVZFIDEvNiBcdTAwQjcgT3Ntb3RpYyBFcXVpbGlicml1bScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNiOGUzZjAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDMyKTtcblxuICAgIHRoaXMudG9uaWNpdHlUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0lTT1RPTklDJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM2M2ZmYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpO1xuXG4gICAgdGhpcy50b25pY2l0eVN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VYVCAwLjklIFx1MDBCNyBJTlQgMC45JSBcdTAwQjcgQkFMQU5DRUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZDRmM2ZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMyKTtcblxuICAgIHRoaXMuZ2F1Z2VMZWZ0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ1JFTkFUSU9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmJlNjMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDMyKTtcblxuICAgIHRoaXMuZ2F1Z2VNaWRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQUZFIElTT1RPTklDJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM2YWZmYmUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpO1xuXG4gICAgdGhpcy5nYXVnZVJpZ2h0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTFlTSVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmNzA4OCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U2ZmJmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpO1xuXG4gICAgdGhpcy5saXZlc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NFTExTIFx1MjVDRlx1MjVDRlx1MjVDRicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmY4ZGExJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMik7XG5cbiAgICB0aGlzLndhcm5pbmdCYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmNWM3YScsXG4gICAgICAgIHN0cm9rZTogJyMwNTBlMTcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuaGludEJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNjN2YxZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDQxMTFiJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpO1xuXG4gICAgLy8gTXV0ZSAmIFBhdXNlIGJ1dHRvbnMgKDQ0eDQ0IHRhcCB0YXJnZXRzKVxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2M5ZjVmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMCwgW3RoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVCdG5UZXh0XSlcbiAgICAgIC5zZXREZXB0aCgzNSlcbiAgICAgIC5zZXRTaXplKDQ0LCA0NClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjQgfSk7XG4gICAgICB0aGlzLnVwZGF0ZUNvbnRyb2xCdXR0b25TdHlsZXMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucGF1c2VCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wYXVzZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0lJJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNjOWY1ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMucGF1c2VCdG5Db250YWluZXIgPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5wYXVzZUJ0bkJnLCB0aGlzLnBhdXNlQnRuVGV4dF0pXG4gICAgICAuc2V0RGVwdGgoMzUpXG4gICAgICAuc2V0U2l6ZSg0NCwgNDQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMucGF1c2VCdG5Db250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjQgfSk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy50b2dnbGVQYXVzZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIERvY2sgQWN0aW9uIEJ1dHRvbnNcbiAgICB0aGlzLmRvY2tCdXR0b25zID0gW107XG4gICAgY29uc3QgZGVmcyA9IFtcbiAgICAgIHsgaWQ6ICdnYXRlXzAnLCB0aXRsZTogJ0FRUC0xJywgc3ViOiAnWzFdIENMT1NFRCcsIG9uUHJlc3M6ICgpID0+IHRoaXMuc2ltLnRvZ2dsZUdhdGUoMCkgfSxcbiAgICAgIHsgaWQ6ICdnYXRlXzEnLCB0aXRsZTogJ0FRUC0yJywgc3ViOiAnWzJdIENMT1NFRCcsIG9uUHJlc3M6ICgpID0+IHRoaXMuc2ltLnRvZ2dsZUdhdGUoMSkgfSxcbiAgICAgIHsgaWQ6ICdnYXRlXzInLCB0aXRsZTogJ0lPTi0xJywgc3ViOiAnWzNdIENMT1NFRCcsIG9uUHJlc3M6ICgpID0+IHRoaXMuc2ltLnRvZ2dsZUdhdGUoMikgfSxcbiAgICAgIHsgaWQ6ICdnYXRlXzMnLCB0aXRsZTogJ0lPTi0yJywgc3ViOiAnWzRdIENMT1NFRCcsIG9uUHJlc3M6ICgpID0+IHRoaXMuc2ltLnRvZ2dsZUdhdGUoMykgfSxcbiAgICAgIHsgaWQ6ICdidWZmZXInLCB0aXRsZTogJ0JVRkZFUicsIHN1YjogJ1tTUENdIFJFQURZJywgb25QcmVzczogKCkgPT4gdGhpcy5zaW0udHJpZ2dlckJ1ZmZlcigpIH0sXG4gICAgICB7IGlkOiAndmFjdW9sZScsIHRpdGxlOiAnVkFDVU9MRScsIHN1YjogJ1tWXSBQVU1QJywgb25QcmVzczogKCkgPT4gdGhpcy5zaW0udHJpZ2dlclZhY3VvbGUoKSB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IGQgb2YgZGVmcykge1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTEwLCBkLnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZThmYmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMTAsIGQuc3ViLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjOWFkOGViJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkXG4gICAgICAgIC5jb250YWluZXIoMCwgMCwgW2JnLCB0aXRsZVRleHQsIHN1YlRleHRdKVxuICAgICAgICAuc2V0RGVwdGgoMzUpXG4gICAgICAgIC5zZXRTaXplKDEwNCwgNDgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgZC5vblByZXNzKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5kb2NrQnV0dG9ucy5wdXNoKHtcbiAgICAgICAgaWQ6IGQuaWQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmcsXG4gICAgICAgIHRpdGxlVGV4dCxcbiAgICAgICAgc3ViVGV4dCxcbiAgICAgICAgd2lkdGg6IDEwNCxcbiAgICAgICAgaGVpZ2h0OiA0OCxcbiAgICAgICAgb25QcmVzczogZC5vblByZXNzLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMudGl0bGVIZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC04MiwgJ01FTUJSQU5FIEdBVEVLRUVQRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmRmZicsXG4gICAgICAgIHN0cm9rZTogJyMwMzE3MjQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlU3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0zOCwgJ09TTU9TSVMgXHUwMEI3IERJRkZVU0lPTiBcdTAwQjcgVE9OSUNJVFkgU0lNJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzY5ZjJmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlUnVsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMTAsXG4gICAgICAgICdXYXRlciBkaWZmdXNlcyB0b3dhcmQgaGlnaGVyIHNvbHV0ZS4gVG9nZ2xlIEFxdWFwb3JpbnMgJiBJb24gR2F0ZXMsXFxucGF0Y2ggbWVtYnJhbmUgdGVhcnMsIGFuZCBrZWVwIGNlbGwgdm9sdW1lIGluIHRoZSBncmVlbiBJc290b25pYyB6b25lLicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNkNGYzZmMnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlQmVzdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTE4LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzhkZTljOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlUGxheUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRpdGxlUGxheUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQTEFZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwMzFiMjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZVBsYXlCdG4gPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCA3NCwgW3RoaXMudGl0bGVQbGF5QmcsIHRoaXMudGl0bGVQbGF5TGFiZWxdKVxuICAgICAgLnNldFNpemUoMTkwLCA1MilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLnRpdGxlUGxheUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMCwgW1xuICAgICAgICB0aGlzLnRpdGxlQmdHZngsXG4gICAgICAgIHRoaXMudGl0bGVIZWFkaW5nLFxuICAgICAgICB0aGlzLnRpdGxlU3ViLFxuICAgICAgICB0aGlzLnRpdGxlUnVsZSxcbiAgICAgICAgdGhpcy50aXRsZVBsYXlCdG4sXG4gICAgICAgIHRoaXMudGl0bGVCZXN0VGV4dCxcbiAgICAgIF0pXG4gICAgICAuc2V0RGVwdGgoNTApO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVNb2RhbE92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLm1vZGFsSGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNzYsICdQQVVTRUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmRmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsQm9keSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTgsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZDJmMmZjJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogNDIwIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsU3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjgsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjN2VmN2M5JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5tb2RhbEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm1vZGFsQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JFU1VNRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDMxYjI0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMubW9kYWxCdG4gPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCA4MiwgW3RoaXMubW9kYWxCdG5CZywgdGhpcy5tb2RhbEJ0bkxhYmVsXSlcbiAgICAgIC5zZXRTaXplKDE5MCwgNDgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5tb2RhbEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMud2F2ZUJhbm5lclRleHQgPSBgV0FWRSAxIFx1MDBCNyAke3RoaXMuc2ltLndhdmVDb25maWcudGl0bGUudG9VcHBlckNhc2UoKX1gO1xuICAgICAgICB0aGlzLndhdmVCYW5uZXJUaW1lciA9IDIuNDtcbiAgICAgICAgdGhpcy5zeW5jT3ZlcmxheVZpc2liaWxpdHkoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5pc1BhdXNlZCkge1xuICAgICAgICB0aGlzLnRvZ2dsZVBhdXNlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMCwgW1xuICAgICAgICB0aGlzLm1vZGFsR2Z4LFxuICAgICAgICB0aGlzLm1vZGFsSGVhZGluZyxcbiAgICAgICAgdGhpcy5tb2RhbEJvZHksXG4gICAgICAgIHRoaXMubW9kYWxTdGF0cyxcbiAgICAgICAgdGhpcy5tb2RhbEJ0bixcbiAgICAgIF0pXG4gICAgICAuc2V0RGVwdGgoNjApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ub24oJ2dhdGVUb2dnbGVkJywgKGdhdGU6IEdhdGVTdGF0ZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KGdhdGUub3BlbiA/ICdnYXRlX29wZW4nIDogJ2dhdGVfY2xvc2UnLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA2IH0pO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRHYXRlV29ybGRQb3MoZ2F0ZSk7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHg6IHBvcy54LFxuICAgICAgICB5OiBwb3MueSxcbiAgICAgICAgcmFkaXVzOiAxMCxcbiAgICAgICAgbWF4UmFkaXVzOiA1MixcbiAgICAgICAgY29sb3I6IGdhdGUua2luZCA9PT0gJ2FxdWFwb3JpbicgPyAweDQ1ZjJmZiA6IDB4ZmZjODRkLFxuICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2dhdGVKYW1tZWQnLCAoZ2F0ZTogR2F0ZVN0YXRlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2phbV9hbGFybScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRHYXRlV29ybGRQb3MoZ2F0ZSk7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7IHg6IHBvcy54LCB5OiBwb3MueSwgcmFkaXVzOiAxMiwgbWF4UmFkaXVzOiA2OCwgY29sb3I6IDB4ZmZjODNkLCBhbHBoYTogMC45NSB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdnYXRlVW5qYW1tZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RlYXJfcGF0Y2gnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdnYXRlT3ZlcmhlYXRlZCcsIChnYXRlOiBHYXRlU3RhdGUpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnb3ZlcmhlYXQnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0R2F0ZVdvcmxkUG9zKGdhdGUpO1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goeyB4OiBwb3MueCwgeTogcG9zLnksIHJhZGl1czogMTAsIG1heFJhZGl1czogNjIsIGNvbG9yOiAweGZmNmIzZCwgYWxwaGE6IDAuOSB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCd0ZWFyT3BlbmVkJywgKHRlYXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndGVhcl9hbGVydCcsIHsgdm9sdW1lOiAwLjY4IH0pO1xuICAgICAgY29uc3QgciA9IHRoaXMuZ2V0Q3VycmVudE1lbWJyYW5lUmFkaXVzKCk7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMuY2VsbENlbnRlclggKyBNYXRoLmNvcyh0ZWFyLmFuZ2xlKSAqIHIsXG4gICAgICAgIHk6IHRoaXMuY2VsbENlbnRlclkgKyBNYXRoLnNpbih0ZWFyLmFuZ2xlKSAqIHIsXG4gICAgICAgIHJhZGl1czogOCxcbiAgICAgICAgbWF4UmFkaXVzOiA3MixcbiAgICAgICAgY29sb3I6IDB4ZmY0NzY5LFxuICAgICAgICBhbHBoYTogMC45NSxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3RlYXJQYXRjaGVkJywgKHRlYXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndGVhcl9wYXRjaCcsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgY29uc3QgciA9IHRoaXMuZ2V0Q3VycmVudE1lbWJyYW5lUmFkaXVzKCk7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMuY2VsbENlbnRlclggKyBNYXRoLmNvcyh0ZWFyLmFuZ2xlKSAqIHIsXG4gICAgICAgIHk6IHRoaXMuY2VsbENlbnRlclkgKyBNYXRoLnNpbih0ZWFyLmFuZ2xlKSAqIHIsXG4gICAgICAgIHJhZGl1czogMTAsXG4gICAgICAgIG1heFJhZGl1czogNjgsXG4gICAgICAgIGNvbG9yOiAweDVlZmZiMixcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3ZhY3VvbGVQdW1wZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3ZhY3VvbGVfcHVtcCcsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmNlbGxDZW50ZXJYLFxuICAgICAgICB5OiB0aGlzLmNlbGxDZW50ZXJZLFxuICAgICAgICByYWRpdXM6IDIyLFxuICAgICAgICBtYXhSYWRpdXM6IHRoaXMuYmFzZUNlbGxSYWRpdXMgKiAxLjQ1LFxuICAgICAgICBjb2xvcjogMHg2ZWZiZmYsXG4gICAgICAgIGFscGhhOiAwLjkyLFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignYnVmZmVyUmVsZWFzZWQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2J1ZmZlcl9yZWxlYXNlJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMuY2VsbENlbnRlclgsXG4gICAgICAgIHk6IHRoaXMuY2VsbENlbnRlclksXG4gICAgICAgIHJhZGl1czogdGhpcy5iYXNlQ2VsbFJhZGl1cyAqIDAuNixcbiAgICAgICAgbWF4UmFkaXVzOiB0aGlzLmJhc2VDZWxsUmFkaXVzICogMS45LFxuICAgICAgICBjb2xvcjogMHg1MmZmYWQsXG4gICAgICAgIGFscGhhOiAwLjksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYnVmZmVySWNvblNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmNlbGxDZW50ZXJYLCB0aGlzLmNlbGxDZW50ZXJZKS5zZXRBbHBoYSgwLjk1KS5zZXRTY2FsZSgwLjIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5idWZmZXJJY29uU3ByaXRlLFxuICAgICAgICBzY2FsZTogMC42MixcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA2NTAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3ByZXNzdXJlQmxvd291dCcsIChhbmdsZSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdibG93b3V0JywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgICB0aGlzLnNjcmVlblNoYWtlVGltZXIgPSAwLjMyO1xuICAgICAgdGhpcy5zY3JlZW5TaGFrZU1hZyA9IDc7XG4gICAgICBjb25zdCByID0gdGhpcy5nZXRDdXJyZW50TWVtYnJhbmVSYWRpdXMoKTtcbiAgICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5jZWxsQ2VudGVyWCArIE1hdGguY29zKGFuZ2xlKSAqIHIsXG4gICAgICAgIHk6IHRoaXMuY2VsbENlbnRlclkgKyBNYXRoLnNpbihhbmdsZSkgKiByLFxuICAgICAgICByYWRpdXM6IDE2LFxuICAgICAgICBtYXhSYWRpdXM6IDEyMCxcbiAgICAgICAgY29sb3I6IDB4ZmY0ZjdiLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3dhcm5pbmdQdWxzZScsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2FybmluZ19wdWxzZScsIHsgdm9sdW1lOiAwLjQyLCBtaW5HYXBNczogNzAwIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ3dhdmVDbGVhcmVkJywgKF9jbGVhcmVkTnVtLCBuZXh0Q29uZmlnKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dhdmVfY2xlYXInLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICAgIHRoaXMud2F2ZUJhbm5lclRleHQgPSBgV0FWRSAke25leHRDb25maWcud2F2ZU51bWJlcn0gXHUwMEI3ICR7bmV4dENvbmZpZy50aXRsZS50b1VwcGVyQ2FzZSgpfWA7XG4gICAgICB0aGlzLndhdmVCYW5uZXJUaW1lciA9IDIuODtcbiAgICAgIHRoaXMub25TY29yZVNhdmVkPy4oTWF0aC5mbG9vcih0aGlzLnNpbS5zY29yZSksIG5leHRDb25maWcud2F2ZU51bWJlcik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignbGlmZUxvc3QnLCAocmVhc29uLCBsaXZlc1JlbWFpbmluZykgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjZWxsX2ZhaWwnLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgICAgIHRoaXMuc2NyZWVuU2hha2VUaW1lciA9IDAuNDU7XG4gICAgICB0aGlzLnNjcmVlblNoYWtlTWFnID0gMTA7XG4gICAgICBjb25zdCBtc2cgPSByZWFzb24gPT09ICdseXNpcycgPyAnQ0VMTCBMWVNJUyEgRU1FUkdFTkNZIFJFQ09WRVJZJyA6ICdDRUxMIENSRU5BVElPTiEgRU1FUkdFTkNZIFJFQ09WRVJZJztcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobXNnLCAnI2ZmNjg4NCcsIDAsIC0wLjM1KTtcbiAgICAgIHRoaXMud2F2ZUJhbm5lclRleHQgPSBgJHtsaXZlc1JlbWFpbmluZ30gQ0VMTCR7bGl2ZXNSZW1haW5pbmcgPT09IDEgPyAnJyA6ICdTJ30gUkVNQUlOSU5HYDtcbiAgICAgIHRoaXMud2F2ZUJhbm5lclRpbWVyID0gMi4wO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0ub24oJ2dhbWVPdmVyJywgKHJlYXNvbiwgc2NvcmUpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2VsbF9mYWlsJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB0aGlzLnNjcmVlblNoYWtlVGltZXIgPSAwLjU7XG4gICAgICB0aGlzLnNjcmVlblNoYWtlTWFnID0gMTI7XG4gICAgICB0aGlzLm9uU2NvcmVTYXZlZD8uKHNjb3JlLCB0aGlzLnNpbS53YXZlTnVtYmVyKTtcbiAgICAgIHRoaXMuc2hvd0dhbWVPdmVyTW9kYWwocmVhc29uKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdmbG9hdGluZ1RleHQnLCAodGV4dCwgY29sb3IsIHhOb3JtLCB5Tm9ybSkgPT4ge1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0ZXh0LCBjb2xvciwgeE5vcm0sIHlOb3JtKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB0aGlzLmhhbmRsZUhvdGtleSgoKSA9PiB0aGlzLnNpbS50b2dnbGVHYXRlKDApKSk7XG4gICAga2Iub24oJ2tleWRvd24tUScsICgpID0+IHRoaXMuaGFuZGxlSG90a2V5KCgpID0+IHRoaXMuc2ltLnRvZ2dsZUdhdGUoMCkpKTtcbiAgICBrYi5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB0aGlzLmhhbmRsZUhvdGtleSgoKSA9PiB0aGlzLnNpbS50b2dnbGVHYXRlKDEpKSk7XG4gICAga2Iub24oJ2tleWRvd24tVycsICgpID0+IHRoaXMuaGFuZGxlSG90a2V5KCgpID0+IHRoaXMuc2ltLnRvZ2dsZUdhdGUoMSkpKTtcbiAgICBrYi5vbigna2V5ZG93bi1USFJFRScsICgpID0+IHRoaXMuaGFuZGxlSG90a2V5KCgpID0+IHRoaXMuc2ltLnRvZ2dsZUdhdGUoMikpKTtcbiAgICBrYi5vbigna2V5ZG93bi1FJywgKCkgPT4gdGhpcy5oYW5kbGVIb3RrZXkoKCkgPT4gdGhpcy5zaW0udG9nZ2xlR2F0ZSgyKSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUZPVVInLCAoKSA9PiB0aGlzLmhhbmRsZUhvdGtleSgoKSA9PiB0aGlzLnNpbS50b2dnbGVHYXRlKDMpKSk7XG4gICAga2Iub24oJ2tleWRvd24tUicsICgpID0+IHRoaXMuaGFuZGxlSG90a2V5KCgpID0+IHRoaXMuc2ltLnRvZ2dsZUdhdGUoMykpKTtcbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydEZyb21UaXRsZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5oYW5kbGVIb3RrZXkoKCkgPT4gdGhpcy5zaW0udHJpZ2dlckJ1ZmZlcigpKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydEZyb21UaXRsZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5zaW0uc3RhcnROZXdHYW1lKCk7XG4gICAgICAgIHRoaXMuc3luY092ZXJsYXlWaXNpYmlsaXR5KCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tVicsICgpID0+IHRoaXMuaGFuZGxlSG90a2V5KCgpID0+IHRoaXMuc2ltLnRyaWdnZXJWYWN1b2xlKCkpKTtcbiAgICBrYi5vbigna2V5ZG93bi1GJywgKCkgPT4gdGhpcy5oYW5kbGVIb3RrZXkoKCkgPT4gdGhpcy5zaW0ucGF0Y2hOZWFyZXN0VGVhcigpKSk7XG4gICAga2Iub24oJ2tleWRvd24tUCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy50b2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLUVTQycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy50b2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLU0nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlQ29udHJvbEJ1dHRvblN0eWxlcygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVIb3RrZXkoZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzUGF1c2VkKSB7XG4gICAgICBmbigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydEZyb21UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgdGhpcy5zaW0uc3RhcnROZXdHYW1lKCk7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMud2F2ZUJhbm5lclRleHQgPSBgV0FWRSAxIFx1MDBCNyAke3RoaXMuc2ltLndhdmVDb25maWcudGl0bGUudG9VcHBlckNhc2UoKX1gO1xuICAgIHRoaXMud2F2ZUJhbm5lclRpbWVyID0gMi41O1xuICAgIHRoaXMuc3luY092ZXJsYXlWaXNpYmlsaXR5KCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5pc1BhdXNlZCA9ICF0aGlzLmlzUGF1c2VkO1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSB7XG4gICAgICB0aGlzLm1vZGFsSGVhZGluZy5zZXRUZXh0KCdTSU1VTEFUSU9OIFBBVVNFRCcpO1xuICAgICAgdGhpcy5tb2RhbEJvZHkuc2V0VGV4dChcbiAgICAgICAgJ09zbW9zaXMgUmVtaW5kZXI6XFxuV2F0ZXIgZGlmZnVzZXMgYWNyb3NzIHRoZSBiaWxheWVyIHRvd2FyZCBoaWdoZXIgc29sdXRlIGNvbmNlbnRyYXRpb24uJ1xuICAgICAgKTtcbiAgICAgIHRoaXMubW9kYWxTdGF0cy5zZXRUZXh0KGBXQVZFICR7dGhpcy5zaW0ud2F2ZU51bWJlcn0gXHUwMEI3IFNDT1JFICR7TWF0aC5mbG9vcih0aGlzLnNpbS5zY29yZSl9YCk7XG4gICAgICB0aGlzLm1vZGFsQnRuTGFiZWwuc2V0VGV4dCgnUkVTVU1FJyk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMuZHJhd01vZGFsUGFuZWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dhbWVPdmVyTW9kYWwocmVhc29uOiAnbHlzaXMnIHwgJ2NyZW5hdGlvbicpOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbEhlYWRpbmcuc2V0VGV4dChyZWFzb24gPT09ICdseXNpcycgPyAnQ0VMTCBMWVNJUycgOiAnQ0VMTCBDUkVOQVRJT04nKTtcbiAgICB0aGlzLm1vZGFsQm9keS5zZXRUZXh0KFxuICAgICAgcmVhc29uID09PSAnbHlzaXMnXG4gICAgICAgID8gJ0h5cG90b25pYyB3YXRlciBydXNoZWQgaW50byB0aGUgY2VsbCB1bnRpbCBpbnRlcm5hbCBwcmVzc3VyZSBidXJzdCB0aGUgcGhvc3Bob2xpcGlkIGJpbGF5ZXIhJ1xuICAgICAgICA6ICdIeXBlcnRvbmljIHNhbHR3YXRlciBwdWxsZWQgd2F0ZXIgb3V0IG9mIHRoZSBjZWxsIHVudGlsIHRoZSBjeXRvcGxhc20gc2hyaXZlbGVkISdcbiAgICApO1xuICAgIHRoaXMubW9kYWxTdGF0cy5zZXRUZXh0KFxuICAgICAgYFNDT1JFICR7TWF0aC5mbG9vcih0aGlzLnNpbS5zY29yZSl9ICBcdTAwQjcgIEJFU1QgJHt0aGlzLnNpbS5oaWdoU2NvcmV9ICBcdTAwQjcgIFdBVkUgJHt0aGlzLnNpbS53YXZlTnVtYmVyfWBcbiAgICApO1xuICAgIHRoaXMubW9kYWxCdG5MYWJlbC5zZXRUZXh0KCdQTEFZIEFHQUlOJyk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuZHJhd01vZGFsUGFuZWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY092ZXJsYXlWaXNpYmlsaXR5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKGlzVGl0bGUpO1xuICAgIGlmIChpc1RpdGxlKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdFRleHQuc2V0VGV4dCh0aGlzLnNpbS5oaWdoU2NvcmUgPiAwID8gYEJFU1QgU0NPUkU6ICR7dGhpcy5zaW0uaGlnaFNjb3JlfWAgOiAnJyk7XG4gICAgfVxuICAgIGlmIChpc1BsYXlpbmcgJiYgIXRoaXMuaXNQYXVzZWQpIHtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgY29uc3QgaHVkVmlzaWJsZSA9ICFpc1RpdGxlO1xuICAgIHRoaXMuY2VsbEJhZGdlVGV4dC5zZXRWaXNpYmxlKGh1ZFZpc2libGUpO1xuICAgIHRoaXMud2F2ZVRpdGxlVGV4dC5zZXRWaXNpYmxlKGh1ZFZpc2libGUpO1xuICAgIHRoaXMudG9uaWNpdHlUaXRsZVRleHQuc2V0VmlzaWJsZShodWRWaXNpYmxlKTtcbiAgICB0aGlzLnRvbmljaXR5U3ViVGV4dC5zZXRWaXNpYmxlKGh1ZFZpc2libGUpO1xuICAgIHRoaXMuZ2F1Z2VMZWZ0VGV4dC5zZXRWaXNpYmxlKGh1ZFZpc2libGUpO1xuICAgIHRoaXMuZ2F1Z2VNaWRUZXh0LnNldFZpc2libGUoaHVkVmlzaWJsZSk7XG4gICAgdGhpcy5nYXVnZVJpZ2h0VGV4dC5zZXRWaXNpYmxlKGh1ZFZpc2libGUpO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFZpc2libGUoaHVkVmlzaWJsZSk7XG4gICAgdGhpcy5saXZlc1RleHQuc2V0VmlzaWJsZShodWRWaXNpYmxlKTtcbiAgICB0aGlzLmhpbnRCYW5uZXJUZXh0LnNldFZpc2libGUoaHVkVmlzaWJsZSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldFZpc2libGUoaHVkVmlzaWJsZSk7XG4gICAgdGhpcy5wYXVzZUJ0bkNvbnRhaW5lci5zZXRWaXNpYmxlKGh1ZFZpc2libGUpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmRvY2tCdXR0b25zKSB7XG4gICAgICBiLmNvbnRhaW5lci5zZXRWaXNpYmxlKGh1ZFZpc2libGUpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgdGhpcy5nYXRlTGFiZWxzW2ldLnNldFZpc2libGUoaHVkVmlzaWJsZSk7XG4gICAgICB0aGlzLmdhdGVTdGF0dXNMYWJlbHNbaV0uc2V0VmlzaWJsZShodWRWaXNpYmxlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgyNDAsIGhlaWdodCk7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld0ggPCA0ODAgfHwgdGhpcy52aWV3VyA8IDc2MDtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgcHJvcG9ydGlvbmFsbHlcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCAqIDAuNSk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHRoaXMudmlld1cgLyAyMDQ4LCB0aGlzLnZpZXdIIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gQ2VsbCBjdXRhd2F5IHBsYWNlbWVudCAoY2VudGVyZWQgYmV0d2VlbiB0b3AgSFVEIGFuZCBib3R0b20gZG9jaylcbiAgICBjb25zdCB0b3BTYWZlID0gY29tcGFjdCA/IDc0IDogMTA2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBjb21wYWN0ID8gNjYgOiA4NjtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNDAsIHRoaXMudmlld0ggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG4gICAgdGhpcy5jZWxsQ2VudGVyWCA9IHRoaXMudmlld1cgKiAwLjU7XG4gICAgdGhpcy5jZWxsQ2VudGVyWSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjU7XG4gICAgdGhpcy5iYXNlQ2VsbFJhZGl1cyA9IE1hdGgubWF4KDcyLCBNYXRoLm1pbihhdmFpbEggKiAwLjM2LCB0aGlzLnZpZXdXICogMC4yMSwgMTY4KSk7XG5cbiAgICAvLyBUb3AtTGVmdCBIVUQgKGxlYXZlIHNhZmUgbWFyZ2luIG9uIGxlZnQgZm9yIGhvc3QgbWVudSBvbiBtb2JpbGUpXG4gICAgY29uc3QgbGVmdFBhZCA9IGNvbXBhY3QgPyA1NCA6IDIyO1xuICAgIHRoaXMuY2VsbEJhZGdlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnKS5zZXRQb3NpdGlvbihsZWZ0UGFkLCBjb21wYWN0ID8gMTggOiAyNCk7XG4gICAgdGhpcy53YXZlVGl0bGVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpLnNldFBvc2l0aW9uKGxlZnRQYWQsIGNvbXBhY3QgPyAzNiA6IDQ2KTtcblxuICAgIC8vIFRvcC1DZW50ZXIgVG9uaWNpdHkgJiBWb2x1bWUgR2F1Z2VcbiAgICBjb25zdCBjeCA9IHRoaXMudmlld1cgKiAwLjU7XG4gICAgdGhpcy50b25pY2l0eVRpdGxlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKS5zZXRQb3NpdGlvbihjeCwgY29tcGFjdCA/IDE2IDogMjIpO1xuICAgIHRoaXMudG9uaWNpdHlTdWJUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpLnNldFBvc2l0aW9uKGN4LCBjb21wYWN0ID8gMzIgOiA0Mik7XG5cbiAgICBjb25zdCBnYXVnZVcgPSBNYXRoLm1pbihjb21wYWN0ID8gMjQ4IDogMzEwLCB0aGlzLnZpZXdXICogMC4zNik7XG4gICAgY29uc3QgZ2F1Z2VZID0gY29tcGFjdCA/IDUyIDogNjg7XG4gICAgdGhpcy5nYXVnZUxlZnRUZXh0XG4gICAgICAuc2V0VGV4dChjb21wYWN0ID8gJ0NSRU4uJyA6ICdDUkVOQVRJT04nKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY3ggLSBnYXVnZVcgKiAwLjUsIGdhdWdlWSArIDE0KTtcbiAgICB0aGlzLmdhdWdlTWlkVGV4dFxuICAgICAgLnNldFRleHQoY29tcGFjdCA/ICdJU09UT05JQycgOiAnU0FGRSBJU09UT05JQycpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgZ2F1Z2VZICsgMTQpO1xuICAgIHRoaXMuZ2F1Z2VSaWdodFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4ICsgZ2F1Z2VXICogMC41LCBnYXVnZVkgKyAxNCk7XG5cbiAgICAvLyBUb3AtUmlnaHQgU2NvcmUsIExpdmVzICYgTXV0ZS9QYXVzZSBCdXR0b25zXG4gICAgY29uc3QgcmlnaHRQYWQgPSBjb21wYWN0ID8gMTQgOiAyMjtcbiAgICBjb25zdCBidG5TaXplID0gNDQ7XG4gICAgY29uc3QgcGF1c2VYID0gdGhpcy52aWV3VyAtIHJpZ2h0UGFkIC0gYnRuU2l6ZSAqIDAuNTtcbiAgICBjb25zdCBtdXRlWCA9IHBhdXNlWCAtIGJ0blNpemUgLSA4O1xuICAgIGNvbnN0IGJ0blkgPSBjb21wYWN0ID8gMjYgOiAzMjtcblxuICAgIHRoaXMucGF1c2VCdG5Db250YWluZXIuc2V0UG9zaXRpb24ocGF1c2VYLCBidG5ZKTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0UG9zaXRpb24obXV0ZVgsIGJ0blkpO1xuXG4gICAgY29uc3Qgc2NvcmVSaWdodCA9IG11dGVYIC0gYnRuU2l6ZSAqIDAuNSAtIDEyO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpLnNldFBvc2l0aW9uKHNjb3JlUmlnaHQsIGNvbXBhY3QgPyAxOCA6IDI0KTtcbiAgICB0aGlzLmxpdmVzVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKS5zZXRQb3NpdGlvbihzY29yZVJpZ2h0LCBjb21wYWN0ID8gMzYgOiA0NSk7XG5cbiAgICB0aGlzLndhcm5pbmdCYW5uZXJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgdG9wU2FmZSArIChjb21wYWN0ID8gMTAgOiAxNikpO1xuICAgIHRoaXMuaGludEJhbm5lclRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCB0aGlzLnZpZXdIIC0gYm90dG9tU2FmZSAtIChjb21wYWN0ID8gNCA6IDEyKSk7XG5cbiAgICAvLyBCb3R0b20gRG9jayBCdXR0b25zXG4gICAgY29uc3QgYnRuQ291bnQgPSB0aGlzLmRvY2tCdXR0b25zLmxlbmd0aDtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gNiA6IDEwO1xuICAgIGNvbnN0IG1heERvY2tXID0gdGhpcy52aWV3VyAtIDI0O1xuICAgIGNvbnN0IGJ0blcgPSBNYXRoLm1pbihjb21wYWN0ID8gOTQgOiAxMTQsIE1hdGguZmxvb3IoKG1heERvY2tXIC0gZ2FwICogKGJ0bkNvdW50IC0gMSkpIC8gYnRuQ291bnQpKTtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ0IDogNTA7XG4gICAgY29uc3QgdG90YWxXID0gYnRuQ291bnQgKiBidG5XICsgKGJ0bkNvdW50IC0gMSkgKiBnYXA7XG4gICAgY29uc3Qgc3RhcnRYID0gY3ggLSB0b3RhbFcgKiAwLjUgKyBidG5XICogMC41O1xuICAgIGNvbnN0IGRvY2tZID0gdGhpcy52aWV3SCAtIChjb21wYWN0ID8gMjggOiAzNik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ0bkNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmRvY2tCdXR0b25zW2ldO1xuICAgICAgYi53aWR0aCA9IGJ0blc7XG4gICAgICBiLmhlaWdodCA9IGJ0bkg7XG4gICAgICBiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzdGFydFggKyBpICogKGJ0blcgKyBnYXApLCBkb2NrWSk7XG4gICAgICBiLmNvbnRhaW5lci5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICAgICAgYi50aXRsZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jykuc2V0WShjb21wYWN0ID8gLTggOiAtOSk7XG4gICAgICBiLnN1YlRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzExcHgnKS5zZXRZKGNvbXBhY3QgPyA5IDogMTEpO1xuICAgIH1cblxuICAgIC8vIFRpdGxlIE92ZXJsYXkgY2VudGVyaW5nXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41KTtcbiAgICBjb25zdCB0aXRsZVNjYWxlID0gY29tcGFjdCA/IE1hdGgubWluKDEsIHRoaXMudmlld0ggLyA0MTApIDogMTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFNjYWxlKHRpdGxlU2NhbGUpO1xuICAgIHRoaXMuZHJhd1RpdGxlUGFuZWwoKTtcblxuICAgIC8vIE1vZGFsIE92ZXJsYXkgY2VudGVyaW5nXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41KTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFNjYWxlKHRpdGxlU2NhbGUpO1xuICAgIHRoaXMuZHJhd01vZGFsUGFuZWwoKTtcblxuICAgIHRoaXMudXBkYXRlQ29udHJvbEJ1dHRvblN0eWxlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGl0bGVQYW5lbCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy50aXRsZUJnR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmZpbGxTdHlsZSgweDAzMTExYywgMC44NCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLTI5NSwgLTEzMCwgNTkwLCAyNzUsIDE4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDNlZjBmZiwgMC42NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMjk1LCAtMTMwLCA1OTAsIDI3NSwgMTgpO1xuXG4gICAgY29uc3QgcGIgPSB0aGlzLnRpdGxlUGxheUJnO1xuICAgIHBiLmNsZWFyKCk7XG4gICAgcGIuZmlsbFN0eWxlKDB4NGJmNWQwLCAxKTtcbiAgICBwYi5maWxsUm91bmRlZFJlY3QoLTk1LCAtMjYsIDE5MCwgNTIsIDEyKTtcbiAgICBwYi5saW5lU3R5bGUoMiwgMHhkOGZmZjcsIDAuOSk7XG4gICAgcGIuc3Ryb2tlUm91bmRlZFJlY3QoLTk1LCAtMjYsIDE5MCwgNTIsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01vZGFsUGFuZWwoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMubW9kYWxHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKDB4MDQxMjFlLCAwLjkyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtMjU1LCAtMTI0LCA1MTAsIDI0OCwgMTYpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4NTJlOGZmLCAwLjcpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTI1NSwgLTEyNCwgNTEwLCAyNDgsIDE2KTtcblxuICAgIGNvbnN0IGIgPSB0aGlzLm1vZGFsQnRuQmc7XG4gICAgYi5jbGVhcigpO1xuICAgIGIuZmlsbFN0eWxlKDB4NGJmNWQwLCAxKTtcbiAgICBiLmZpbGxSb3VuZGVkUmVjdCgtOTUsIC0yNCwgMTkwLCA0OCwgMTEpO1xuICAgIGIubGluZVN0eWxlKDIsIDB4ZDhmZmY3LCAwLjkpO1xuICAgIGIuc3Ryb2tlUm91bmRlZFJlY3QoLTk1LCAtMjQsIDE5MCwgNDgsIDExKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ29udHJvbEJ1dHRvblN0eWxlcygpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZShtdXRlZCA/IDB4M2ExODI2IDogMHgwYTI5M2QsIDAuODgpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtMjIsIC0yMiwgNDQsIDQ0LCA5KTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMS41LCBtdXRlZCA/IDB4ZmY2Yjg4IDogMHg0ZWU4ZmYsIDAuNyk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTIyLCAtMjIsIDQ0LCA0NCwgOSk7XG5cbiAgICB0aGlzLnBhdXNlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnBhdXNlQnRuQmcuZmlsbFN0eWxlKDB4MGEyOTNkLCAwLjg4KTtcbiAgICB0aGlzLnBhdXNlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC0yMiwgLTIyLCA0NCwgNDQsIDkpO1xuICAgIHRoaXMucGF1c2VCdG5CZy5saW5lU3R5bGUoMS41LCAweDRlZThmZiwgMC43KTtcbiAgICB0aGlzLnBhdXNlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTIyLCAtMjIsIDQ0LCA0NCwgOSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KG1zZzogc3RyaW5nLCBjb2xvcjogc3RyaW5nLCB4Tm9ybTogbnVtYmVyLCB5Tm9ybTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgeCA9IHRoaXMuY2VsbENlbnRlclggKyB4Tm9ybSAqIHRoaXMuYmFzZUNlbGxSYWRpdXM7XG4gICAgY29uc3QgeSA9IHRoaXMuY2VsbENlbnRlclkgKyB5Tm9ybSAqIHRoaXMuYmFzZUNlbGxSYWRpdXM7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzAzMTAxYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQwKTtcblxuICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMucHVzaCh7XG4gICAgICB0ZXh0OiB0eHQsXG4gICAgICB2eTogLTM2LFxuICAgICAgbGlmZTogMS4yNSxcbiAgICAgIG1heExpZmU6IDEuMjUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRNZW1icmFuZVJhZGl1cygpOiBudW1iZXIge1xuICAgIC8vIFZvbHVtZSA1MCA9PiAxLjB4IHJhZGl1czsgVm9sdW1lIDAgPT4gMC42NHggKGNyZW5hdGVkKTsgVm9sdW1lIDEwMCA9PiAxLjMyeCAoc3dvbGxlbilcbiAgICBjb25zdCB2b2xGYWN0b3IgPSAwLjY0ICsgKHRoaXMuc2ltLnZvbHVtZSAvIDEwMCkgKiAwLjY4O1xuICAgIHJldHVybiB0aGlzLmJhc2VDZWxsUmFkaXVzICogdm9sRmFjdG9yO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRNZW1icmFuZVBvaW50KGFuZ2xlOiBudW1iZXIsIHJhZGl1c09mZnNldCA9IDApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGJhc2VSID0gdGhpcy5nZXRDdXJyZW50TWVtYnJhbmVSYWRpdXMoKSArIHJhZGl1c09mZnNldDtcbiAgICBjb25zdCB0ID0gdGhpcy5zaW0uc2ltVGltZTtcbiAgICBjb25zdCBkaXN0ID0gdGhpcy5zaW0uZGlzdG9ydGlvbkludGVuc2l0eTtcblxuICAgIC8vIFBhcmFtZWNpdW0gaGFzIGFuIGVsb25nYXRlZCBvdmFsIHNsaXBwZXIgc2lsaG91ZXR0ZTsgUkJDIGlzIGNpcmN1bGFyIGJpY29uY2F2ZVxuICAgIGNvbnN0IG92YWxYID0gdGhpcy5zaW0uY2VsbFR5cGUgPT09ICdwYXJhbWVjaXVtJyA/IDEuMjIgOiAxLjA7XG4gICAgY29uc3Qgb3ZhbFkgPSB0aGlzLnNpbS5jZWxsVHlwZSA9PT0gJ3BhcmFtZWNpdW0nID8gMC44MiA6IDEuMDtcblxuICAgIC8vIEdlbnRsZSBvcmdhbmljIGZsdWlkIGJyZWF0aGluZ1xuICAgIGxldCByaXBwbGUgPSBNYXRoLnNpbihhbmdsZSAqIDYgKyB0ICogMi42KSAqIDIuMiArIE1hdGguY29zKGFuZ2xlICogNCAtIHQgKiAxLjkpICogMS42O1xuXG4gICAgLy8gSGVhdnkgZmx1aWQtcHJlc3N1cmUgd2FycGluZyB3aGVuIHZvbHVtZSBhcHByb2FjaGVzIEx5c2lzIG9yIENyZW5hdGlvblxuICAgIGlmICh0aGlzLnNpbS52b2x1bWUgPiBTQUZFX1ZPTF9NQVgpIHtcbiAgICAgIC8vIEhpZ2ggdHVyZ29yIGJ1bGdpbmcgaGFybW9uaWMgd2F2ZXNcbiAgICAgIHJpcHBsZSArPSBNYXRoLnNpbihhbmdsZSAqIDggKyB0ICogOS41KSAqIGRpc3QgKiAxMTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2ltLnZvbHVtZSA8IFNBRkVfVk9MX01JTikge1xuICAgICAgLy8gQ3JlbmF0aW9uIHNjYWxsb3BlZCBzcGlreSBzaHJpdmVsaW5nXG4gICAgICByaXBwbGUgKz0gTWF0aC5hYnMoTWF0aC5zaW4oYW5nbGUgKiA3ICsgdCAqIDMuNSkpICogLWRpc3QgKiAxNiArIE1hdGguY29zKGFuZ2xlICogMTQpICogZGlzdCAqIDY7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLmJsb3dvdXRGbGFzaCA+IDApIHtcbiAgICAgIHJpcHBsZSArPSBNYXRoLnNpbihhbmdsZSAqIDEyICsgdCAqIDI0KSAqIHRoaXMuc2ltLmJsb3dvdXRGbGFzaCAqIDEwO1xuICAgIH1cblxuICAgIGNvbnN0IHIgPSBNYXRoLm1heCgzNiwgYmFzZVIgKyByaXBwbGUpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmNlbGxDZW50ZXJYICsgTWF0aC5jb3MoYW5nbGUpICogciAqIG92YWxYLFxuICAgICAgeTogdGhpcy5jZWxsQ2VudGVyWSArIE1hdGguc2luKGFuZ2xlKSAqIHIgKiBvdmFsWSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRHYXRlV29ybGRQb3MoZ2F0ZTogR2F0ZVN0YXRlKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4gdGhpcy5nZXRNZW1icmFuZVBvaW50KGdhdGUuYW5nbGUsIDApO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZmx1aWRPdmVybGF5R2Z4KSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmlzUGF1c2VkKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVWaXN1YWxGWChkdCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWRbaWR4XSAmJiAhdGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCg5KSkgdGhpcy5zdGFydEZyb21UaXRsZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuaXNQYXVzZWQpIHtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgyKSkgdGhpcy5zaW0udG9nZ2xlR2F0ZSgwKTsgLy8gWCAtPiBBUVAtMVxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDMpKSB0aGlzLnNpbS50b2dnbGVHYXRlKDEpOyAvLyBZIC0+IEFRUC0yXG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkpIHRoaXMuc2ltLnRvZ2dsZUdhdGUoMik7IC8vIEEgLT4gSU9OLTFcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgxKSkgdGhpcy5zaW0udG9nZ2xlR2F0ZSgzKTsgLy8gQiAtPiBJT04tMlxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDQpKSB0aGlzLnNpbS50cmlnZ2VyQnVmZmVyKCk7IC8vIExCIC0+IEJ1ZmZlclxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDUpKSB0aGlzLnNpbS50cmlnZ2VyVmFjdW9sZSgpOyAvLyBSQiAtPiBWYWN1b2xlXG4gICAgICBpZiAoanVzdFByZXNzZWQoOSkpIHRoaXMudG9nZ2xlUGF1c2UoKTsgLy8gU3RhcnQgLT4gUGF1c2VcbiAgICB9XG4gICAgdGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnMgPSBwcmVzc2VkO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVWaXN1YWxGWChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMud2F2ZUJhbm5lclRpbWVyID4gMCkge1xuICAgICAgdGhpcy53YXZlQmFubmVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLndhdmVCYW5uZXJUaW1lciAtIGR0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuU2hha2VUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuU2hha2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2NyZWVuU2hha2VUaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IHN4ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5zY3JlZW5TaGFrZU1hZyAqIDI7XG4gICAgICBjb25zdCBzeSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMuc2NyZWVuU2hha2VNYWcgKiAyO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0U2Nyb2xsKHN4LCBzeSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFNjcm9sbCgwLCAwKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ0xhYmVscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZmwgPSB0aGlzLmZsb2F0aW5nTGFiZWxzW2ldO1xuICAgICAgZmwubGlmZSAtPSBkdDtcbiAgICAgIGZsLnRleHQueSArPSBmbC52eSAqIGR0O1xuICAgICAgZmwudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCBmbC5saWZlIC8gZmwubWF4TGlmZSkpO1xuICAgICAgaWYgKGZsLmxpZmUgPD0gMCkge1xuICAgICAgICBmbC50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ0xhYmVscy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcnAgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICBycC5yYWRpdXMgKz0gKHJwLm1heFJhZGl1cyAtIHJwLnJhZGl1cykgKiBNYXRoLm1pbigxLCBkdCAqIDYuNSkgKyA0NSAqIGR0O1xuICAgICAgcnAuYWxwaGEgLT0gZHQgKiAxLjU7XG4gICAgICBpZiAocnAuYWxwaGEgPD0gMCB8fCBycC5yYWRpdXMgPj0gcnAubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJGbHVpZEVudmlyb25tZW50KCk7XG4gICAgdGhpcy5yZW5kZXJDZWxsSW50ZXJpb3IoKTtcbiAgICB0aGlzLnJlbmRlclBob3NwaG9saXBpZEJpbGF5ZXIoKTtcbiAgICB0aGlzLnJlbmRlckdhdGVzKCk7XG4gICAgdGhpcy5yZW5kZXJQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnJlbmRlckVmZmVjdHNBbmRXYXJuaW5ncygpO1xuICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucmVuZGVySFVEKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGbHVpZEVudmlyb25tZW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZsdWlkT3ZlcmxheUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCB0b25pY2l0eTogVG9uaWNpdHlTdGF0ZSA9IHRoaXMuc2ltLmdldFRvbmljaXR5KCk7XG4gICAgLy8gU3VidGxlIGVudmlyb25tZW50YWwgdGludCBiYXNlZCBvbiBleHRyYWNlbGx1bGFyIHNhbGluaXR5XG4gICAgaWYgKHRvbmljaXR5ID09PSAnaHlwb3RvbmljJykge1xuICAgICAgY29uc3Qgc3RyZW5ndGggPSBNYXRoLm1pbigwLjI0LCBNYXRoLmFicyh0aGlzLnNpbS5pbnRTb2x1dGUgLSB0aGlzLnNpbS5leHRTb2x1dGUpICogMC4yNSk7XG4gICAgICBnLmZpbGxTdHlsZSgweDI4YzdmZiwgc3RyZW5ndGgpO1xuICAgICAgZy5maWxsUmVjdCgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgICB9IGVsc2UgaWYgKHRvbmljaXR5ID09PSAnaHlwZXJ0b25pYycpIHtcbiAgICAgIGNvbnN0IHN0cmVuZ3RoID0gTWF0aC5taW4oMC4yNCwgTWF0aC5hYnModGhpcy5zaW0uZXh0U29sdXRlIC0gdGhpcy5zaW0uaW50U29sdXRlKSAqIDAuMjUpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmE2MjksIHN0cmVuZ3RoKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2ltLmJ1ZmZlclRpbWVyID4gMCkge1xuICAgICAgZy5maWxsU3R5bGUoMHgzNmZmOWYsIDAuMSAqIE1hdGgubWluKDEsIHRoaXMuc2ltLmJ1ZmZlclRpbWVyKSk7XG4gICAgICBnLmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIH1cblxuICAgIC8vIFN3ZWVwaW5nIFNhbGluaXR5IFdhdmVzIGFjcm9zcyBleHRyYWNlbGx1bGFyIGNoYW1iZXJcbiAgICBmb3IgKGNvbnN0IHN3IG9mIHRoaXMuc2ltLnNhbGluaXR5V2F2ZXMpIHtcbiAgICAgIGNvbnN0IHd4ID0gc3cueCAqIHRoaXMudmlld1c7XG4gICAgICBjb25zdCB3dyA9IHN3LndpZHRoICogdGhpcy52aWV3VztcbiAgICAgIGNvbnN0IGlzU2FsdCA9IHN3LmRlbHRhU29sdXRlID4gMDtcbiAgICAgIGNvbnN0IGNvbCA9IGlzU2FsdCA/IDB4ZmZiMzM2IDogMHgzYWUyZmY7XG4gICAgICBnLmZpbGxTdHlsZShjb2wsIDAuMTIpO1xuICAgICAgZy5maWxsUmVjdCh3eCAtIHd3ICogMC41LCAwLCB3dywgdGhpcy52aWV3SCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCBjb2wsIDAuMzgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHkgPSAwOyB5IDw9IHRoaXMudmlld0g7IHkgKz0gMjgpIHtcbiAgICAgICAgY29uc3Qgd2F2ZVggPSB3eCArIE1hdGguc2luKHkgKiAwLjAyNSArIHRoaXMuc2ltLnNpbVRpbWUgKiA0KSAqIDE0O1xuICAgICAgICBpZiAoeSA9PT0gMCkgZy5tb3ZlVG8od2F2ZVgsIHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHdhdmVYLCB5KTtcbiAgICAgIH1cbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2VsbEludGVyaW9yKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmNlbGxHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc2VnbWVudHMgPSA2NDtcbiAgICBjb25zdCBpc1JCQyA9IHRoaXMuc2ltLmNlbGxUeXBlID09PSAncmJjJztcbiAgICBjb25zdCBiYXNlRmlsbCA9IGlzUkJDID8gMHg3ZDE5MzAgOiAweDEwNGM0ZTtcbiAgICBjb25zdCBpbm5lckdsb3cgPSBpc1JCQyA/IDB4YjUyYjQ3IDogMHgxZjdhNzY7XG4gICAgY29uc3QgZGltcGxlQ29sID0gaXNSQkMgPyAweDUyMGYyMCA6IDB4MGIzODNiO1xuXG4gICAgLy8gRHJhdyBwYXJhbWVjaXVtIGJlYXRpbmcgY2lsaWEgZnJpbmdlIGFyb3VuZCB0aGUgb3V0ZXIgcGVyaW1ldGVyXG4gICAgaWYgKCFpc1JCQykge1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHg4ZWY1ZTQsIDAuNTUpO1xuICAgICAgY29uc3QgY2lsaWFDb3VudCA9IDU2O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjaWxpYUNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpIC8gY2lsaWFDb3VudCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgcDAgPSB0aGlzLmdldE1lbWJyYW5lUG9pbnQoYSwgMTApO1xuICAgICAgICBjb25zdCBiZWF0ID0gTWF0aC5zaW4odGhpcy5zaW0uc2ltVGltZSAqIDExICsgaSAqIDAuNjUpICogMC4zMjtcbiAgICAgICAgY29uc3QgbGVuID0gMTQ7XG4gICAgICAgIGNvbnN0IHAxeCA9IHAwLnggKyBNYXRoLmNvcyhhICsgYmVhdCkgKiBsZW47XG4gICAgICAgIGNvbnN0IHAxeSA9IHAwLnkgKyBNYXRoLnNpbihhICsgYmVhdCkgKiBsZW47XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgICAgICBnLmxpbmVUbyhwMXgsIHAxeSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE91dGVyIGN5dG9wbGFzbSBmaWxsXG4gICAgZy5maWxsU3R5bGUoYmFzZUZpbGwsIDAuNzgpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnbWVudHM7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChpIC8gc2VnbWVudHMpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0TWVtYnJhbmVQb2ludChhLCAtNCk7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocHQueCwgcHQueSk7XG4gICAgICBlbHNlIGcubGluZVRvKHB0LngsIHB0LnkpO1xuICAgIH1cbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIFNvZnQgaW5uZXIgY3l0b3BsYXNtIHNoZWVuXG4gICAgZy5maWxsU3R5bGUoaW5uZXJHbG93LCAwLjM1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNlZ21lbnRzOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAvIHNlZ21lbnRzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmdldE1lbWJyYW5lUG9pbnQoYSwgLTIyKTtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhwdC54LCBwdC55KTtcbiAgICAgIGVsc2UgZy5saW5lVG8ocHQueCwgcHQueSk7XG4gICAgfVxuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gUkJDIGJpY29uY2F2ZSBjZW50cmFsIHBhbGxvciBkZXByZXNzaW9uIE9SIFBhcmFtZWNpdW0gY29udHJhY3RpbGUgdmFjdW9sZVxuICAgIGlmIChpc1JCQykge1xuICAgICAgY29uc3QgZGltcGxlUiA9IHRoaXMuZ2V0Q3VycmVudE1lbWJyYW5lUmFkaXVzKCkgKiAwLjQ0O1xuICAgICAgZy5maWxsU3R5bGUoZGltcGxlQ29sLCAwLjQ1KTtcbiAgICAgIGcuZmlsbENpcmNsZSh0aGlzLmNlbGxDZW50ZXJYLCB0aGlzLmNlbGxDZW50ZXJZLCBkaW1wbGVSKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmY3YTkzLCAwLjIyKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHRoaXMuY2VsbENlbnRlclgsIHRoaXMuY2VsbENlbnRlclksIGRpbXBsZVIgKiAxLjA4KTtcbiAgICAgIHRoaXMudmFjdW9sZVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRnJlc2h3YXRlciBQYXJhbWVjaXVtIENvbnRyYWN0aWxlIFZhY3VvbGVcbiAgICAgIHRoaXMudmFjdW9sZVNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgY29uc3QgY2hhcmdlTm9ybSA9IHRoaXMuc2ltLnZhY3VvbGVDaGFyZ2UgLyAxMDA7XG4gICAgICBjb25zdCBwdW1wU3F1YXNoID0gMSAtIHRoaXMuc2ltLnZhY3VvbGVQdW1wQW5pbSAqIDAuNDI7XG4gICAgICBjb25zdCB2YWNTY2FsZSA9ICh0aGlzLmJhc2VDZWxsUmFkaXVzIC8gMjU2KSAqICgwLjQ1ICsgY2hhcmdlTm9ybSAqIDAuMzUpICogcHVtcFNxdWFzaDtcbiAgICAgIHRoaXMudmFjdW9sZVNwcml0ZVxuICAgICAgICAuc2V0UG9zaXRpb24odGhpcy5jZWxsQ2VudGVyWCwgdGhpcy5jZWxsQ2VudGVyWSlcbiAgICAgICAgLnNldFNjYWxlKHZhY1NjYWxlKVxuICAgICAgICAuc2V0Um90YXRpb24odGhpcy5zaW0uc2ltVGltZSAqIDAuMzUpO1xuXG4gICAgICAvLyBWYWN1b2xlIGNoYXJnZSByaW5nXG4gICAgICBnLmxpbmVTdHlsZSgzLCBjaGFyZ2VOb3JtID49IDAuMjUgPyAweDY5ZjdmZiA6IDB4M2I3YTg1LCAwLjgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKFxuICAgICAgICB0aGlzLmNlbGxDZW50ZXJYLFxuICAgICAgICB0aGlzLmNlbGxDZW50ZXJZLFxuICAgICAgICB0aGlzLmJhc2VDZWxsUmFkaXVzICogMC4zNixcbiAgICAgICAgLU1hdGguUEkgKiAwLjUsXG4gICAgICAgIC1NYXRoLlBJICogMC41ICsgTWF0aC5QSSAqIDIgKiBjaGFyZ2VOb3JtXG4gICAgICApO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaG9zcGhvbGlwaWRCaWxheWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmJpbGF5ZXJHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIHRoaXMudGVhckhpdFpvbmVzID0gW107XG5cbiAgICBjb25zdCBoZWFkQ291bnQgPSA2NDtcbiAgICBjb25zdCBoZWFkUmFkaXVzID0gTWF0aC5tYXgoMy4yLCB0aGlzLmJhc2VDZWxsUmFkaXVzICogMC4wMzIpO1xuICAgIGNvbnN0IGxheWVySGFsZlRoaWNrID0gTWF0aC5tYXgoNywgdGhpcy5iYXNlQ2VsbFJhZGl1cyAqIDAuMDY4KTtcblxuICAgIGNvbnN0IGlzUkJDID0gdGhpcy5zaW0uY2VsbFR5cGUgPT09ICdyYmMnO1xuICAgIGNvbnN0IG91dGVySGVhZENvbCA9IGlzUkJDID8gMHhmZjllYjAgOiAweDdlZmZkZjtcbiAgICBjb25zdCBpbm5lckhlYWRDb2wgPSBpc1JCQyA/IDB4ZmZjNmNmIDogMHhhZWZjZTk7XG4gICAgY29uc3QgdGFpbENvbCA9IGlzUkJDID8gMHhkOTY4N2MgOiAweDQ1YzRiMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgaGVhZENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKGkgLyBoZWFkQ291bnQpICogTWF0aC5QSSAqIDIgLSBNYXRoLlBJO1xuXG4gICAgICAvLyBTa2lwIGhlYWRzIHdoZXJlIGFuIGFjdGl2ZSBNZW1icmFuZSBUZWFyIHNpdHNcbiAgICAgIGxldCBpblRlYXIgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3QgdGVhciBvZiB0aGlzLnNpbS50ZWFycykge1xuICAgICAgICBjb25zdCBkaWZmID0gTWF0aC5hYnMoUGhhc2VyLk1hdGguQW5nbGUuV3JhcChhbmdsZSAtIHRlYXIuYW5nbGUpKTtcbiAgICAgICAgaWYgKGRpZmYgPCAwLjE2KSB7XG4gICAgICAgICAgaW5UZWFyID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGluVGVhcikgY29udGludWU7XG5cbiAgICAgIC8vIEJvYmJpbmcgaHlkcm9waGlsaWMgcGhvc3Bob2xpcGlkIGhlYWRzXG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnNpbS5zaW1UaW1lICogNS4yICsgaSAqIDAuODUpICogMi4yO1xuICAgICAgY29uc3QgcE91dGVyID0gdGhpcy5nZXRNZW1icmFuZVBvaW50KGFuZ2xlLCBsYXllckhhbGZUaGljayArIGJvYik7XG4gICAgICBjb25zdCBwSW5uZXIgPSB0aGlzLmdldE1lbWJyYW5lUG9pbnQoYW5nbGUsIC1sYXllckhhbGZUaGljayAtIGJvYiAqIDAuOCk7XG5cbiAgICAgIC8vIEh5ZHJvcGhvYmljIGZhdHR5LWFjaWQgdGFpbHMgKHBhaXIgb2Ygc2xpZ2h0bHkgd2F2eSBsaW5lcylcbiAgICAgIGNvbnN0IHBlcnBYID0gLU1hdGguc2luKGFuZ2xlKSAqIDIuMTtcbiAgICAgIGNvbnN0IHBlcnBZID0gTWF0aC5jb3MoYW5nbGUpICogMi4xO1xuICAgICAgZy5saW5lU3R5bGUoMS40LCB0YWlsQ29sLCAwLjY1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwT3V0ZXIueCArIHBlcnBYLCBwT3V0ZXIueSArIHBlcnBZKTtcbiAgICAgIGcubGluZVRvKHBJbm5lci54ICsgcGVycFgsIHBJbm5lci55ICsgcGVycFkpO1xuICAgICAgZy5tb3ZlVG8ocE91dGVyLnggLSBwZXJwWCwgcE91dGVyLnkgLSBwZXJwWSk7XG4gICAgICBnLmxpbmVUbyhwSW5uZXIueCAtIHBlcnBYLCBwSW5uZXIueSAtIHBlcnBZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBIeWRyb3BoaWxpYyBoZWFkc1xuICAgICAgZy5maWxsU3R5bGUob3V0ZXJIZWFkQ29sLCAwLjk0KTtcbiAgICAgIGcuZmlsbENpcmNsZShwT3V0ZXIueCwgcE91dGVyLnksIGhlYWRSYWRpdXMpO1xuICAgICAgZy5maWxsU3R5bGUoaW5uZXJIZWFkQ29sLCAwLjg4KTtcbiAgICAgIGcuZmlsbENpcmNsZShwSW5uZXIueCwgcElubmVyLnksIGhlYWRSYWRpdXMgKiAwLjkyKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgYWN0aXZlIE1lbWJyYW5lIFRlYXJzIHdpdGggZmxhc2hpbmcgYnJlYWNoIG1hcmtlcnNcbiAgICBmb3IgKGNvbnN0IHRlYXIgb2YgdGhpcy5zaW0udGVhcnMpIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRNZW1icmFuZVBvaW50KHRlYXIuYW5nbGUsIDApO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0ZWFyLnB1bHNlUGhhc2UgKiAyKTtcbiAgICAgIGNvbnN0IHIgPSAyNCArIHB1bHNlICogODtcblxuICAgICAgZy5maWxsU3R5bGUoMHhmZjMzNWMsIDAuMjUgKyBwdWxzZSAqIDAuMjUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHIpO1xuICAgICAgZy5saW5lU3R5bGUoMywgMHhmZmQxNDcsIDAuODUgKyBwdWxzZSAqIDAuMTUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUocHQueCwgcHQueSwgcik7XG5cbiAgICAgIC8vIEphZ2dlZCB0ZWFyIGNyb3NzXG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGZmNTI3NywgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHQueCAtIDEwLCBwdC55IC0gMTApO1xuICAgICAgZy5saW5lVG8ocHQueCArIDEwLCBwdC55ICsgMTApO1xuICAgICAgZy5tb3ZlVG8ocHQueCArIDEwLCBwdC55IC0gMTApO1xuICAgICAgZy5saW5lVG8ocHQueCAtIDEwLCBwdC55ICsgMTApO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIHRoaXMudGVhckhpdFpvbmVzLnB1c2goeyB0ZWFySWQ6IHRlYXIuaWQsIHg6IHB0LngsIHk6IHB0LnksIHI6IE1hdGgubWF4KDQwLCByICsgMTQpIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyR2F0ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgdGFyZ2V0R2F0ZVB4ID0gTWF0aC5tYXgoNDQsIE1hdGgubWluKDY0LCB0aGlzLmJhc2VDZWxsUmFkaXVzICogMC4zOCkpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNpbS5nYXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZ2F0ZSA9IHRoaXMuc2ltLmdhdGVzW2ldO1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5nYXRlU3ByaXRlc1tpXTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuZ2F0ZUxhYmVsc1tpXTtcbiAgICAgIGNvbnN0IHN0TGJsID0gdGhpcy5nYXRlU3RhdHVzTGFiZWxzW2ldO1xuXG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldEdhdGVXb3JsZFBvcyhnYXRlKTtcbiAgICAgIHNwci5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgc3ByLnNldEZyYW1lKGdhdGUub3BlbiA/IDEgOiAwKTtcblxuICAgICAgLy8gVW5pZm9ybSB2aXN1YWwgYm9keSBzY2FsaW5nIChhcXVhcG9yaW4gYm9keT0yMjBweCwgc29sdXRlIGJvZHk9MjU0cHgpXG4gICAgICBjb25zdCBib2R5UHggPSBnYXRlLmtpbmQgPT09ICdhcXVhcG9yaW4nID8gMjIwIDogMjU0O1xuICAgICAgY29uc3QgcHVsc2UgPSBnYXRlLm9wZW4gPyAxICsgTWF0aC5zaW4odGhpcy5zaW0uc2ltVGltZSAqIDcgKyBpKSAqIDAuMDUgOiAxO1xuICAgICAgc3ByLnNldFNjYWxlKCh0YXJnZXRHYXRlUHggLyBib2R5UHgpICogcHVsc2UpO1xuICAgICAgc3ByLnNldFJvdGF0aW9uKGdhdGUuYW5nbGUgKyBNYXRoLlBJICogMC41KTtcblxuICAgICAgLy8gVGludCBmZWVkYmFjayBmb3IgamFtIC8gb3ZlcmhlYXRcbiAgICAgIGlmIChnYXRlLm92ZXJoZWF0ZWQpIHtcbiAgICAgICAgc3ByLnNldFRpbnQoMHhmZjZiM2QpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfSBlbHNlIGlmIChnYXRlLmphbW1lZCkge1xuICAgICAgICBzcHIuc2V0VGludCgweGZmZGY1OSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcHIuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEZsYXNoaW5nIG1hcmtlciBoaWdobGlnaHQgb24gZGFtYWdlZCAvIGphbW1lZCAvIG92ZXJoZWF0ZWQgZ2F0ZXNcbiAgICAgIGlmIChnYXRlLmphbW1lZCB8fCBnYXRlLm92ZXJoZWF0ZWQpIHtcbiAgICAgICAgY29uc3QgZmxhc2ggPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbS5zaW1UaW1lICogMTYpO1xuICAgICAgICBjb25zdCBjb2wgPSBnYXRlLmphbW1lZCA/IDB4ZmZkODRkIDogMHhmZjVjMzg7XG4gICAgICAgIGcubGluZVN0eWxlKDMuNSwgY29sLCAwLjQ1ICsgZmxhc2ggKiAwLjU1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCB0YXJnZXRHYXRlUHggKiAwLjYyICsgZmxhc2ggKiA2KTtcbiAgICAgIH0gZWxzZSBpZiAoZ2F0ZS5vcGVuKSB7XG4gICAgICAgIGNvbnN0IGdsb3dDb2wgPSBnYXRlLmtpbmQgPT09ICdhcXVhcG9yaW4nID8gMHg0NWYyZmYgOiAweGZmYzg0ZDtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCBnbG93Q29sLCAwLjcyKTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocG9zLngsIHBvcy55LCB0YXJnZXRHYXRlUHggKiAwLjU2KTtcbiAgICAgIH1cblxuICAgICAgLy8gSGVhdCBidWlsZHVwIGFyYyBhcm91bmQgZ2F0ZVxuICAgICAgaWYgKGdhdGUuaGVhdCA+IDUpIHtcbiAgICAgICAgY29uc3QgaGVhdENvbCA9IGdhdGUub3ZlcmhlYXRlZCA/IDB4ZmY0NzNkIDogZ2F0ZS5oZWF0ID4gNzAgPyAweGZmOTQzZCA6IDB4ZmZlMDY2O1xuICAgICAgICBnLmxpbmVTdHlsZSgzLjUsIGhlYXRDb2wsIDAuOSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKFxuICAgICAgICAgIHBvcy54LFxuICAgICAgICAgIHBvcy55LFxuICAgICAgICAgIHRhcmdldEdhdGVQeCAqIDAuNTgsXG4gICAgICAgICAgLU1hdGguUEkgKiAwLjUsXG4gICAgICAgICAgLU1hdGguUEkgKiAwLjUgKyAoTWF0aC5QSSAqIDIgKiBnYXRlLmhlYXQpIC8gMTAwXG4gICAgICAgICk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBHYXRlIGxhYmVsIG9mZnNldCBvdXR3YXJkIGZyb20gY2VsbCBjZW50ZXJcbiAgICAgIGNvbnN0IG91dFggPSBNYXRoLmNvcyhnYXRlLmFuZ2xlKTtcbiAgICAgIGNvbnN0IG91dFkgPSBNYXRoLnNpbihnYXRlLmFuZ2xlKTtcbiAgICAgIGNvbnN0IGxhYmVsRGlzdCA9IHRhcmdldEdhdGVQeCAqIDAuNzggKyAxMDtcbiAgICAgIGxibC5zZXRQb3NpdGlvbihwb3MueCArIG91dFggKiBsYWJlbERpc3QsIHBvcy55ICsgb3V0WSAqIGxhYmVsRGlzdCk7XG5cbiAgICAgIGlmIChnYXRlLmphbW1lZCkge1xuICAgICAgICBzdExibFxuICAgICAgICAgIC5zZXRUZXh0KHRoaXMuaXNUb3VjaERldmljZSA/ICdKQU1NRUQgXHUwMEI3IFRBUCEnIDogJ0pBTU1FRCBcdTAwQjcgQ0xJQ0shJylcbiAgICAgICAgICAuc2V0Q29sb3IoJyNmZmUwNTInKVxuICAgICAgICAgIC5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkgLSB0YXJnZXRHYXRlUHggKiAwLjY1KVxuICAgICAgICAgIC5zZXRWaXNpYmxlKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgICB9IGVsc2UgaWYgKGdhdGUub3ZlcmhlYXRlZCkge1xuICAgICAgICBzdExibFxuICAgICAgICAgIC5zZXRUZXh0KCdPVkVSSEVBVCcpXG4gICAgICAgICAgLnNldENvbG9yKCcjZmY3MjQ3JylcbiAgICAgICAgICAuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55IC0gdGFyZ2V0R2F0ZVB4ICogMC42NSlcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0aGlzLnNpbS5zY3JlZW4gIT09ICd0aXRsZScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3RMYmwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucGFydGljbGVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgclNjYWxlID0gdGhpcy5nZXRDdXJyZW50TWVtYnJhbmVSYWRpdXMoKTtcbiAgICBjb25zdCBvdmFsWCA9IHRoaXMuc2ltLmNlbGxUeXBlID09PSAncGFyYW1lY2l1bScgPyAxLjIyIDogMS4wO1xuICAgIGNvbnN0IG92YWxZID0gdGhpcy5zaW0uY2VsbFR5cGUgPT09ICdwYXJhbWVjaXVtJyA/IDAuODIgOiAxLjA7XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zaW0ucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBweCA9IHRoaXMuY2VsbENlbnRlclggKyBwLnggKiByU2NhbGUgKiBvdmFsWDtcbiAgICAgIGNvbnN0IHB5ID0gdGhpcy5jZWxsQ2VudGVyWSArIHAueSAqIHJTY2FsZSAqIG92YWxZO1xuICAgICAgaWYgKHB4IDwgLTEwIHx8IHB4ID4gdGhpcy52aWV3VyArIDEwIHx8IHB5IDwgLTEwIHx8IHB5ID4gdGhpcy52aWV3SCArIDEwKSBjb250aW51ZTtcblxuICAgICAgY29uc3Qgc2hpbW1lciA9IDAuNzIgKyAwLjI4ICogTWF0aC5zaW4ocC5waGFzZSAqIDIuMik7XG5cbiAgICAgIGlmIChwLmtpbmQgPT09ICd3YXRlcicpIHtcbiAgICAgICAgLy8gU2hpbW1lcmluZyBIMk8gbW9sZWN1bGUgKGNvb2wgY3lhbiBkcm9wbGV0ICsgYnJpZ2h0IGhpZ2hsaWdodCBjb3JlKVxuICAgICAgICBnLmZpbGxTdHlsZSgweDNjZTZmZiwgcC5hbHBoYSAqIHNoaW1tZXIgKiAwLjM1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgcC5zaXplICogMS43KTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHg5Y2Y3ZmYsIHAuYWxwaGEgKiBzaGltbWVyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgcC5zaXplICogMC45KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIE5hQ2wgU29sdXRlIGlvbiAoY3Jpc3AgYW1iZXItZ29sZCBkaWFtb25kIGNyeXN0YWwpXG4gICAgICAgIGNvbnN0IHMgPSBwLnNpemUgKiAxLjE1O1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmYzk0NywgcC5hbHBoYSAqIHNoaW1tZXIpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhweCwgcHkgLSBzKTtcbiAgICAgICAgZy5saW5lVG8ocHggKyBzLCBweSk7XG4gICAgICAgIGcubGluZVRvKHB4LCBweSArIHMpO1xuICAgICAgICBnLmxpbmVUbyhweCAtIHMsIHB5KTtcbiAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgICAgZy5maWxsUGF0aCgpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZjVjYywgcC5hbHBoYSAqIHNoaW1tZXIgKiAwLjg1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LCBweSwgcyAqIDAuMzUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRWZmZWN0c0FuZFdhcm5pbmdzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuXG4gICAgLy8gRXhwYW5kaW5nIHJpcHBsZXNcbiAgICBmb3IgKGNvbnN0IHJwIG9mIHRoaXMucmlwcGxlcykge1xuICAgICAgZy5saW5lU3R5bGUoMywgcnAuY29sb3IsIE1hdGgubWF4KDAsIHJwLmFscGhhKSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShycC54LCBycC55LCBycC5yYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIEZsYXNoaW5nIHdhcm5pbmcgcmltcyBvbiBtZW1icmFuZSAmIHZpZXdwb3J0IGVkZ2VzIHdoZW4gYXBwcm9hY2hpbmcgTHlzaXMgb3IgQ3JlbmF0aW9uXG4gICAgY29uc3QgbHlzaXNEYW5nZXIgPSB0aGlzLnNpbS52b2x1bWUgPj0gV0FSTl9WT0xfTUFYO1xuICAgIGNvbnN0IGNyZW5hdGlvbkRhbmdlciA9IHRoaXMuc2ltLnZvbHVtZSA8PSBXQVJOX1ZPTF9NSU47XG5cbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgKGx5c2lzRGFuZ2VyIHx8IGNyZW5hdGlvbkRhbmdlcikpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW0uc2ltVGltZSAqIDE0KTtcbiAgICAgIGNvbnN0IHdhcm5Db2wgPSBseXNpc0RhbmdlciA/IDB4ZmYzYjYyIDogMHhmZmFhMzM7XG5cbiAgICAgIC8vIEZsYXNoaW5nIG1lbWJyYW5lIHdhcm5pbmcgcmltXG4gICAgICBnLmxpbmVTdHlsZSg1ICsgcHVsc2UgKiA0LCB3YXJuQ29sLCAwLjQgKyBwdWxzZSAqIDAuNTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHNlZ3MgPSA1NjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNlZ3M7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgLyBzZWdzKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0TWVtYnJhbmVQb2ludChhLCAxNCk7XG4gICAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhwdC54LCBwdC55KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICAgIH1cbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gVmlld3BvcnQgZWRnZSBhbGVydCBib3JkZXJcbiAgICAgIGcubGluZVN0eWxlKDgsIHdhcm5Db2wsIDAuMiArIHB1bHNlICogMC4zKTtcbiAgICAgIGcuc3Ryb2tlUmVjdCg0LCA0LCB0aGlzLnZpZXdXIC0gOCwgdGhpcy52aWV3SCAtIDgpO1xuXG4gICAgICB0aGlzLndhcm5pbmdCYW5uZXJUZXh0XG4gICAgICAgIC5zZXRUZXh0KGx5c2lzRGFuZ2VyID8gJ1dBUk5JTkc6IExZU0lTIElNTUlORU5UIChDRUxMIFNXRUxMSU5HISknIDogJ1dBUk5JTkc6IENSRU5BVElPTiBJTU1JTkVOVCAoQ0VMTCBTSFJJVkVMSU5HISknKVxuICAgICAgICAuc2V0Q29sb3IobHlzaXNEYW5nZXIgPyAnI2ZmNWU3ZScgOiAnI2ZmYzI1MicpXG4gICAgICAgIC5zZXRBbHBoYSgwLjYgKyBwdWxzZSAqIDAuNClcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLndhdmVCYW5uZXJUaW1lciA+IDAgJiYgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMud2FybmluZ0Jhbm5lclRleHRcbiAgICAgICAgLnNldFRleHQodGhpcy53YXZlQmFubmVyVGV4dClcbiAgICAgICAgLnNldENvbG9yKCcjNzJmZmQyJylcbiAgICAgICAgLnNldEFscGhhKE1hdGgubWluKDEsIHRoaXMud2F2ZUJhbm5lclRpbWVyKSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2FybmluZ0Jhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIVUQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuaHVkR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwIHx8IHRoaXMudmlld1cgPCA3NjA7XG4gICAgY29uc3QgY3ggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNjggOiA5MjtcblxuICAgIC8vIFNsZWVrIGRhcmstYmlvIHRvcCB0ZWxlbWV0cnkgYmFyIGJhY2tpbmdcbiAgICBnLmZpbGxTdHlsZSgweDAzMTExYywgMC43Mik7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB0aGlzLnZpZXdXLCB0b3BCYXJIKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MmM4YmE2LCAwLjQ1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDAsIHRvcEJhckgpO1xuICAgIGcubGluZVRvKHRoaXMudmlld1csIHRvcEJhckgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gVXBkYXRlIFRvcC1MZWZ0IENlbGwgVHlwZSAmIFdhdmUgUHJvZ3Jlc3NcbiAgICBjb25zdCBpc1JCQyA9IHRoaXMuc2ltLmNlbGxUeXBlID09PSAncmJjJztcbiAgICB0aGlzLmNlbGxCYWRnZVRleHRcbiAgICAgIC5zZXRUZXh0KGlzUkJDID8gJ1JFRCBCTE9PRCBDRUxMJyA6ICdGUkVTSFdBVEVSIFBBUkFNRUNJVU0nKVxuICAgICAgLnNldENvbG9yKGlzUkJDID8gJyNmZjk0YTInIDogJyM3MmZmZGUnKTtcbiAgICB0aGlzLndhdmVUaXRsZVRleHQuc2V0VGV4dChcbiAgICAgIGBXQVZFICR7dGhpcy5zaW0ud2F2ZU51bWJlcn0vJHtXQVZFUy5sZW5ndGh9IFx1MDBCNyAke3RoaXMuc2ltLndhdmVDb25maWcudGl0bGV9YFxuICAgICk7XG5cbiAgICBjb25zdCBsZWZ0UGFkID0gY29tcGFjdCA/IDU0IDogMjI7XG4gICAgY29uc3QgcHJvZ1cgPSBjb21wYWN0ID8gMTMwIDogMTkwO1xuICAgIGNvbnN0IHByb2dZID0gY29tcGFjdCA/IDUwIDogNjI7XG4gICAgY29uc3QgcHJvZ0ZyYWMgPSBNYXRoLm1pbigxLCB0aGlzLnNpbS53YXZlVGltZSAvIHRoaXMuc2ltLndhdmVDb25maWcuZHVyYXRpb25TZWMpO1xuICAgIGcuZmlsbFN0eWxlKDB4MGUyYTNiLCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0UGFkLCBwcm9nWSwgcHJvZ1csIDcsIDMpO1xuICAgIGcuZmlsbFN0eWxlKDB4NGJmNWQwLCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0UGFkLCBwcm9nWSwgTWF0aC5tYXgoNCwgcHJvZ1cgKiBwcm9nRnJhYyksIDcsIDMpO1xuXG4gICAgLy8gVXBkYXRlIFRvcC1DZW50ZXIgVG9uaWNpdHkgUmVhZG91dFxuICAgIGNvbnN0IHRvbmljaXR5ID0gdGhpcy5zaW0uZ2V0VG9uaWNpdHkoKTtcbiAgICBjb25zdCB0b25Db2xvciA9XG4gICAgICB0b25pY2l0eSA9PT0gJ2h5cG90b25pYycgPyAnIzVhZTJmZicgOiB0b25pY2l0eSA9PT0gJ2h5cGVydG9uaWMnID8gJyNmZmM0NGQnIDogJyM2M2ZmYjgnO1xuICAgIGNvbnN0IGZsb3dEaXIgPVxuICAgICAgdGhpcy5zaW0uZ2V0T3Ntb3RpY0dyYWRpZW50KCkgPiAwLjEyXG4gICAgICAgID8gJ0gyTyAtPiBJTidcbiAgICAgICAgOiB0aGlzLnNpbS5nZXRPc21vdGljR3JhZGllbnQoKSA8IC0wLjEyXG4gICAgICAgICAgPyAnSDJPIC0+IE9VVCdcbiAgICAgICAgICA6ICdCQUxBTkNFRCc7XG5cbiAgICB0aGlzLnRvbmljaXR5VGl0bGVUZXh0LnNldFRleHQodG9uaWNpdHkudG9VcHBlckNhc2UoKSkuc2V0Q29sb3IodG9uQ29sb3IpO1xuICAgIHRoaXMudG9uaWNpdHlTdWJUZXh0LnNldFRleHQoXG4gICAgICBgRVhUICR7dGhpcy5zaW0uZXh0U29sdXRlLnRvRml4ZWQoMil9JSBcdTAwQjcgSU5UICR7dGhpcy5zaW0uaW50U29sdXRlLnRvRml4ZWQoMil9JSBcdTAwQjcgJHtmbG93RGlyfWBcbiAgICApO1xuXG4gICAgLy8gQ2VsbCBWb2x1bWUgLyBPc21vdGljIEJhbGFuY2UgR2F1Z2VcbiAgICBjb25zdCBnYXVnZVcgPSBNYXRoLm1pbihjb21wYWN0ID8gMjQ4IDogMzEwLCB0aGlzLnZpZXdXICogMC4zNik7XG4gICAgY29uc3QgZ2F1Z2VYID0gY3ggLSBnYXVnZVcgKiAwLjU7XG4gICAgY29uc3QgZ2F1Z2VZID0gY29tcGFjdCA/IDQ0IDogNTg7XG4gICAgY29uc3QgZ2F1Z2VIID0gY29tcGFjdCA/IDEwIDogMTI7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHRyYWNrXG4gICAgZy5maWxsU3R5bGUoMHgwOTFkMmIsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGdhdWdlWCwgZ2F1Z2VZLCBnYXVnZVcsIGdhdWdlSCwgNSk7XG5cbiAgICAvLyBEYW5nZXIgem9uZXMgKGxlZnQgY3JlbmF0aW9uLCByaWdodCBseXNpcykgJiBTYWZlIElzb3RvbmljIGNlbnRlciB6b25lXG4gICAgY29uc3Qgc2FmZVN0YXJ0ID0gZ2F1Z2VYICsgKFNBRkVfVk9MX01JTiAvIDEwMCkgKiBnYXVnZVc7XG4gICAgY29uc3Qgc2FmZVdpZHRoID0gKChTQUZFX1ZPTF9NQVggLSBTQUZFX1ZPTF9NSU4pIC8gMTAwKSAqIGdhdWdlVztcbiAgICBnLmZpbGxTdHlsZSgweGZmYTkzMywgMC4zMik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZ2F1Z2VYLCBnYXVnZVksIChXQVJOX1ZPTF9NSU4gLyAxMDApICogZ2F1Z2VXLCBnYXVnZUgsIDQpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmY0MjY4LCAwLjM1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIGdhdWdlWCArIChXQVJOX1ZPTF9NQVggLyAxMDApICogZ2F1Z2VXLFxuICAgICAgZ2F1Z2VZLFxuICAgICAgKCgxMDAgLSBXQVJOX1ZPTF9NQVgpIC8gMTAwKSAqIGdhdWdlVyxcbiAgICAgIGdhdWdlSCxcbiAgICAgIDRcbiAgICApO1xuICAgIGcuZmlsbFN0eWxlKDB4NDJmNWFhLCAwLjQyKTtcbiAgICBnLmZpbGxSZWN0KHNhZmVTdGFydCwgZ2F1Z2VZLCBzYWZlV2lkdGgsIGdhdWdlSCk7XG5cbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NjlkNmYwLCAwLjU1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGdhdWdlWCwgZ2F1Z2VZLCBnYXVnZVcsIGdhdWdlSCwgNSk7XG5cbiAgICAvLyBWb2x1bWUgbmVlZGxlIG1hcmtlclxuICAgIGNvbnN0IG5lZWRsZVggPSBnYXVnZVggKyAodGhpcy5zaW0udm9sdW1lIC8gMTAwKSAqIGdhdWdlVztcbiAgICBjb25zdCBuZWVkbGVDb2wgPVxuICAgICAgdGhpcy5zaW0udm9sdW1lID49IFNBRkVfVk9MX01JTiAmJiB0aGlzLnNpbS52b2x1bWUgPD0gU0FGRV9WT0xfTUFYXG4gICAgICAgID8gMHg3ZWZmYzdcbiAgICAgICAgOiB0aGlzLnNpbS52b2x1bWUgPiBTQUZFX1ZPTF9NQVhcbiAgICAgICAgICA/IDB4ZmY1Mjc3XG4gICAgICAgICAgOiAweGZmYmY0NztcbiAgICBnLmZpbGxTdHlsZShuZWVkbGVDb2wsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KG5lZWRsZVggLSAzLCBnYXVnZVkgLSAzLCA2LCBnYXVnZUggKyA2LCAzKTtcblxuICAgIC8vIFRvcC1SaWdodCBTY29yZSAmIExpdmVzXG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHtNYXRoLmZsb29yKHRoaXMuc2ltLnNjb3JlKX1gKTtcbiAgICBjb25zdCBoZWFydHMgPSAnXHUyNUNGJy5yZXBlYXQoTWF0aC5tYXgoMCwgdGhpcy5zaW0ubGl2ZXMpKSArICdcdTI1Q0InLnJlcGVhdChNYXRoLm1heCgwLCAzIC0gdGhpcy5zaW0ubGl2ZXMpKTtcbiAgICB0aGlzLmxpdmVzVGV4dC5zZXRUZXh0KGBDRUxMUyAke2hlYXJ0c31gKTtcblxuICAgIC8vIENvbnRleHR1YWwgaGludCBvciB0ZWFyIGFsZXJ0IGFib3ZlIGRvY2tcbiAgICBpZiAodGhpcy5zaW0udGVhcnMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5oaW50QmFubmVyVGV4dFxuICAgICAgICAuc2V0VGV4dChcbiAgICAgICAgICB0aGlzLmlzVG91Y2hEZXZpY2VcbiAgICAgICAgICAgID8gJ01FTUJSQU5FIFRFQVIhIFRhcCB0aGUgZmxhc2hpbmcgYnJlYWNoIHRvIHBhdGNoIGl0ISdcbiAgICAgICAgICAgIDogJ01FTUJSQU5FIFRFQVIhIENsaWNrIHRoZSBmbGFzaGluZyBicmVhY2ggKG9yIHByZXNzIFtGXSkgdG8gcGF0Y2ghJ1xuICAgICAgICApXG4gICAgICAgIC5zZXRDb2xvcignI2ZmZGY2NicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhpbnRCYW5uZXJUZXh0LnNldFRleHQodGhpcy5zaW0ud2F2ZUNvbmZpZy5oaW50KS5zZXRDb2xvcignI2JkZWJmNycpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBCb3R0b20gRG9jayBCdXR0b25zXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmRvY2tCdXR0b25zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmRvY2tCdXR0b25zW2ldO1xuICAgICAgY29uc3QgYmcgPSBidG4uYmc7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgY29uc3QgaHcgPSBidG4ud2lkdGggKiAwLjU7XG4gICAgICBjb25zdCBoaCA9IGJ0bi5oZWlnaHQgKiAwLjU7XG5cbiAgICAgIGlmIChpIDwgNCkge1xuICAgICAgICBjb25zdCBnYXRlID0gdGhpcy5zaW0uZ2F0ZXNbaV07XG4gICAgICAgIGNvbnN0IGlzQXFwID0gZ2F0ZS5raW5kID09PSAnYXF1YXBvcmluJztcbiAgICAgICAgbGV0IGZpbGwgPSBnYXRlLm9wZW4gPyAoaXNBcXAgPyAweDExNTg3MCA6IDB4NmI0NzEwKSA6IDB4MDcxZTJlO1xuICAgICAgICBsZXQgc3Ryb2tlID0gZ2F0ZS5vcGVuID8gKGlzQXFwID8gMHg0ZGY1ZmYgOiAweGZmY2M1MikgOiAweDJjNmY4NztcbiAgICAgICAgbGV0IHN0YXR1cyA9IGdhdGUub3BlbiA/ICdPUEVOJyA6ICdDTE9TRUQnO1xuXG4gICAgICAgIGlmIChnYXRlLmphbW1lZCkge1xuICAgICAgICAgIGZpbGwgPSAweDVjNDIwOTtcbiAgICAgICAgICBzdHJva2UgPSAweGZmZTA0NztcbiAgICAgICAgICBzdGF0dXMgPSAnSkFNTUVEISc7XG4gICAgICAgIH0gZWxzZSBpZiAoZ2F0ZS5vdmVyaGVhdGVkKSB7XG4gICAgICAgICAgZmlsbCA9IDB4NTQxODEyO1xuICAgICAgICAgIHN0cm9rZSA9IDB4ZmY2MjNiO1xuICAgICAgICAgIHN0YXR1cyA9ICdIT1QhJztcbiAgICAgICAgfVxuXG4gICAgICAgIGJnLmZpbGxTdHlsZShmaWxsLCAwLjkyKTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoLCBidG4ud2lkdGgsIGJ0bi5oZWlnaHQsIDkpO1xuICAgICAgICBiZy5saW5lU3R5bGUoMiwgc3Ryb2tlLCAwLjkpO1xuICAgICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcsIC1oaCwgYnRuLndpZHRoLCBidG4uaGVpZ2h0LCA5KTtcblxuICAgICAgICAvLyBNaW5pIGhlYXQgYmFyIGF0IGJvdHRvbSBlZGdlIG9mIGJ1dHRvblxuICAgICAgICBpZiAoZ2F0ZS5oZWF0ID4gMykge1xuICAgICAgICAgIGJnLmZpbGxTdHlsZShnYXRlLm92ZXJoZWF0ZWQgPyAweGZmNGYzZCA6IDB4ZmZiODQ3LCAwLjkpO1xuICAgICAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtaHcgKyA0LCBoaCAtIDUsICgoYnRuLndpZHRoIC0gOCkgKiBnYXRlLmhlYXQpIC8gMTAwLCAzLCAxLjUpO1xuICAgICAgICB9XG5cbiAgICAgICAgYnRuLnRpdGxlVGV4dC5zZXRDb2xvcihpc0FxcCA/ICcjYjNmN2ZmJyA6ICcjZmZlNmEzJyk7XG4gICAgICAgIGJ0bi5zdWJUZXh0LnNldFRleHQodGhpcy5pc1RvdWNoRGV2aWNlID8gc3RhdHVzIDogYFske2dhdGUuaG90a2V5fV0gJHtzdGF0dXN9YCk7XG4gICAgICB9IGVsc2UgaWYgKGJ0bi5pZCA9PT0gJ2J1ZmZlcicpIHtcbiAgICAgICAgY29uc3QgcmVhZHkgPSB0aGlzLnNpbS5idWZmZXJDb29sZG93biA8PSAwO1xuICAgICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnNpbS5idWZmZXJUaW1lciA+IDA7XG4gICAgICAgIGNvbnN0IGZpbGwgPSBhY3RpdmUgPyAweDEzNjM0OCA6IHJlYWR5ID8gMHgwYjNhMzIgOiAweDA3MWEyNjtcbiAgICAgICAgY29uc3Qgc3Ryb2tlID0gYWN0aXZlIHx8IHJlYWR5ID8gMHg1NGZmYjUgOiAweDI5NTk2NjtcblxuICAgICAgICBiZy5maWxsU3R5bGUoZmlsbCwgMC45Mik7XG4gICAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtaHcsIC1oaCwgYnRuLndpZHRoLCBidG4uaGVpZ2h0LCA5KTtcbiAgICAgICAgYmcubGluZVN0eWxlKDIsIHN0cm9rZSwgMC45KTtcbiAgICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLWh3LCAtaGgsIGJ0bi53aWR0aCwgYnRuLmhlaWdodCwgOSk7XG5cbiAgICAgICAgY29uc3QgbGFiZWwgPSBhY3RpdmVcbiAgICAgICAgICA/ICdBQ1RJVkUnXG4gICAgICAgICAgOiByZWFkeVxuICAgICAgICAgICAgPyB0aGlzLmlzVG91Y2hEZXZpY2VcbiAgICAgICAgICAgICAgPyAnUkVBRFknXG4gICAgICAgICAgICAgIDogJ1tTUENdIFJFQURZJ1xuICAgICAgICAgICAgOiBgJHtNYXRoLmNlaWwodGhpcy5zaW0uYnVmZmVyQ29vbGRvd24pfXNgO1xuICAgICAgICBidG4udGl0bGVUZXh0LnNldENvbG9yKHJlYWR5IHx8IGFjdGl2ZSA/ICcjOGRmZmNkJyA6ICcjNmM5YWE4Jyk7XG4gICAgICAgIGJ0bi5zdWJUZXh0LnNldFRleHQobGFiZWwpO1xuICAgICAgfSBlbHNlIGlmIChidG4uaWQgPT09ICd2YWN1b2xlJykge1xuICAgICAgICBjb25zdCBpc1BhcmEgPSB0aGlzLnNpbS5jZWxsVHlwZSA9PT0gJ3BhcmFtZWNpdW0nO1xuICAgICAgICBjb25zdCByZWFkeSA9IGlzUGFyYSAmJiB0aGlzLnNpbS52YWN1b2xlQ2hhcmdlID49IDI1O1xuICAgICAgICBjb25zdCBmaWxsID0gcmVhZHkgPyAweDEwNGQ1YyA6IDB4MDcxODI0O1xuICAgICAgICBjb25zdCBzdHJva2UgPSByZWFkeSA/IDB4NmJmN2ZmIDogMHgyMjRhNTk7XG5cbiAgICAgICAgYmcuZmlsbFN0eWxlKGZpbGwsIGlzUGFyYSA/IDAuOTIgOiAwLjQ1KTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoLCBidG4ud2lkdGgsIGJ0bi5oZWlnaHQsIDkpO1xuICAgICAgICBiZy5saW5lU3R5bGUoMiwgc3Ryb2tlLCBpc1BhcmEgPyAwLjkgOiAwLjM1KTtcbiAgICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLWh3LCAtaGgsIGJ0bi53aWR0aCwgYnRuLmhlaWdodCwgOSk7XG5cbiAgICAgICAgaWYgKGlzUGFyYSkge1xuICAgICAgICAgIGJnLmZpbGxTdHlsZSgweDYzZjVmZiwgMC44NSk7XG4gICAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1odyArIDQsIGhoIC0gNSwgKChidG4ud2lkdGggLSA4KSAqIHRoaXMuc2ltLnZhY3VvbGVDaGFyZ2UpIC8gMTAwLCAzLCAxLjUpO1xuICAgICAgICB9XG5cbiAgICAgICAgYnRuLnRpdGxlVGV4dC5zZXRDb2xvcihpc1BhcmEgPyAnI2E2ZjlmZicgOiAnIzRhNmI3OCcpO1xuICAgICAgICBidG4uc3ViVGV4dC5zZXRUZXh0KFxuICAgICAgICAgICFpc1BhcmFcbiAgICAgICAgICAgID8gJ1JCQyBOL0EnXG4gICAgICAgICAgICA6IHJlYWR5XG4gICAgICAgICAgICAgID8gdGhpcy5pc1RvdWNoRGV2aWNlXG4gICAgICAgICAgICAgICAgPyAnUFVNUCEnXG4gICAgICAgICAgICAgICAgOiAnW1ZdIFBVTVAhJ1xuICAgICAgICAgICAgICA6IGAke01hdGguZmxvb3IodGhpcy5zaW0udmFjdW9sZUNoYXJnZSl9JWBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0RGVidWdTdGF0ZSgpOiBHYW1lRGVidWdTdGF0ZSB7XG4gICAgY29uc3Qgb3BlbkFxdWFwb3JpbnMgPSB0aGlzLnNpbS5nYXRlcy5maWx0ZXIoKGcpID0+IGcua2luZCA9PT0gJ2FxdWFwb3JpbicgJiYgZy5vcGVuKS5sZW5ndGg7XG4gICAgY29uc3Qgb3BlblNvbHV0ZUdhdGVzID0gdGhpcy5zaW0uZ2F0ZXMuZmlsdGVyKChnKSA9PiBnLmtpbmQgPT09ICdzb2x1dGUnICYmIGcub3BlbikubGVuZ3RoO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuaXNQYXVzZWQgPyAncGF1c2VkJyA6IHRoaXMuc2ltLnNjcmVlbixcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHRoaXMuc2ltLnNjb3JlKSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zaW0uaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuc2ltLmxpdmVzLFxuICAgICAgd2F2ZTogdGhpcy5zaW0ud2F2ZU51bWJlcixcbiAgICAgIHRvdGFsV2F2ZXM6IFdBVkVTLmxlbmd0aCxcbiAgICAgIHdhdmVQcm9ncmVzczogTnVtYmVyKCh0aGlzLnNpbS53YXZlVGltZSAvIHRoaXMuc2ltLndhdmVDb25maWcuZHVyYXRpb25TZWMpLnRvRml4ZWQoMykpLFxuICAgICAgY2VsbFR5cGU6IHRoaXMuc2ltLmNlbGxUeXBlLFxuICAgICAgdG9uaWNpdHk6IHRoaXMuc2ltLmdldFRvbmljaXR5KCksXG4gICAgICB2b2x1bWU6IE51bWJlcih0aGlzLnNpbS52b2x1bWUudG9GaXhlZCgxKSksXG4gICAgICBleHRTb2x1dGU6IE51bWJlcih0aGlzLnNpbS5leHRTb2x1dGUudG9GaXhlZCgyKSksXG4gICAgICBpbnRTb2x1dGU6IE51bWJlcih0aGlzLnNpbS5pbnRTb2x1dGUudG9GaXhlZCgyKSksXG4gICAgICBvc21vdGljR3JhZGllbnQ6IE51bWJlcih0aGlzLnNpbS5nZXRPc21vdGljR3JhZGllbnQoKS50b0ZpeGVkKDIpKSxcbiAgICAgIHZhY3VvbGVDaGFyZ2U6IE51bWJlcih0aGlzLnNpbS52YWN1b2xlQ2hhcmdlLnRvRml4ZWQoMSkpLFxuICAgICAgYnVmZmVyQ29vbGRvd246IE51bWJlcih0aGlzLnNpbS5idWZmZXJDb29sZG93bi50b0ZpeGVkKDEpKSxcbiAgICAgIGFjdGl2ZVRlYXJzOiB0aGlzLnNpbS50ZWFycy5sZW5ndGgsXG4gICAgICBqYW1tZWRHYXRlczogdGhpcy5zaW0uZ2F0ZXMuZmlsdGVyKChnKSA9PiBnLmphbW1lZCkubGVuZ3RoLFxuICAgICAgb3ZlcmhlYXRlZEdhdGVzOiB0aGlzLnNpbS5nYXRlcy5maWx0ZXIoKGcpID0+IGcub3ZlcmhlYXRlZCkubGVuZ3RoLFxuICAgICAgZmFpbFJlYXNvbjogdGhpcy5zaW0uZmFpbFJlYXNvbixcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBvcGVuQXF1YXBvcmlucyxcbiAgICAgICAgb3BlblNvbHV0ZUdhdGVzLFxuICAgICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgeyBXYXZlQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBJU09UT05JQ19TT0xVVEUgPSAwLjk7IC8vIDAuOSUgTmFDbCBwaHlzaW9sb2dpY2FsIGJhc2VsaW5lXG5leHBvcnQgY29uc3QgU0FGRV9WT0xfTUlOID0gMzI7XG5leHBvcnQgY29uc3QgU0FGRV9WT0xfTUFYID0gNjg7XG5leHBvcnQgY29uc3QgV0FSTl9WT0xfTUlOID0gMjA7XG5leHBvcnQgY29uc3QgV0FSTl9WT0xfTUFYID0gODA7XG5cbmV4cG9ydCBjb25zdCBXQVZFUzogV2F2ZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgd2F2ZU51bWJlcjogMSxcbiAgICB0aXRsZTogJ09zbW90aWMgRXF1aWxpYnJpdW0nLFxuICAgIGNlbGxUeXBlOiAncmJjJyxcbiAgICBkdXJhdGlvblNlYzogMzQsXG4gICAgYmFzZUV4dFNvbHV0ZTogMC45LFxuICAgIHNoaWZ0QW1wbGl0dWRlOiAwLjU1LFxuICAgIHNoaWZ0UGVyaW9kU2VjOiAxNyxcbiAgICB3YXZlSW50ZXJ2YWxTZWM6IDExLFxuICAgIHdhdmVTdHJlbmd0aDogMC4zNSxcbiAgICB0ZWFySW50ZXJ2YWxTZWM6IDAsIC8vIG5vIHRlYXJzIGluIFdhdmUgMVxuICAgIGphbUludGVydmFsU2VjOiAwLCAvLyBubyBqYW1zIGluIFdhdmUgMVxuICAgIGJsb3dvdXRFbmFibGVkOiBmYWxzZSxcbiAgICBoaW50OiAnV2F0ZXIgZmxvd3MgdG93YXJkIGhpZ2hlciBzb2x1dGUuIE9wZW4gQXF1YXBvcmlucyB0byBtb3ZlIEgyTzsgY2xvc2UgdGhlbSB0byBibG9jayBleHRyZW1lIHNoaWZ0cy4nLFxuICB9LFxuICB7XG4gICAgd2F2ZU51bWJlcjogMixcbiAgICB0aXRsZTogJ0ZyZXNod2F0ZXIgUGFyYW1lY2l1bScsXG4gICAgY2VsbFR5cGU6ICdwYXJhbWVjaXVtJyxcbiAgICBkdXJhdGlvblNlYzogMzgsXG4gICAgYmFzZUV4dFNvbHV0ZTogMC4zOCxcbiAgICBzaGlmdEFtcGxpdHVkZTogMC4yNSxcbiAgICBzaGlmdFBlcmlvZFNlYzogMTUsXG4gICAgd2F2ZUludGVydmFsU2VjOiAxMCxcbiAgICB3YXZlU3RyZW5ndGg6IDAuMzIsXG4gICAgdGVhckludGVydmFsU2VjOiAxNixcbiAgICBqYW1JbnRlcnZhbFNlYzogMCxcbiAgICBibG93b3V0RW5hYmxlZDogZmFsc2UsXG4gICAgaGludDogJ0h5cG90b25pYyBwb25kIHdhdGVyIHJ1c2hlcyBpbiEgUHVtcCB0aGUgQ29udHJhY3RpbGUgVmFjdW9sZSBbVl0gdG8gZXhwZWwgZXhjZXNzIHdhdGVyIGFuZCBwcmV2ZW50IGx5c2lzLicsXG4gIH0sXG4gIHtcbiAgICB3YXZlTnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnU2FsaW5lIFN1cmdlICYgVGVhcnMnLFxuICAgIGNlbGxUeXBlOiAncmJjJyxcbiAgICBkdXJhdGlvblNlYzogNDAsXG4gICAgYmFzZUV4dFNvbHV0ZTogMS4yNSxcbiAgICBzaGlmdEFtcGxpdHVkZTogMC41MixcbiAgICBzaGlmdFBlcmlvZFNlYzogMTYsXG4gICAgd2F2ZUludGVydmFsU2VjOiA5LjUsXG4gICAgd2F2ZVN0cmVuZ3RoOiAwLjQ1LFxuICAgIHRlYXJJbnRlcnZhbFNlYzogMTIuNSxcbiAgICBqYW1JbnRlcnZhbFNlYzogMCxcbiAgICBibG93b3V0RW5hYmxlZDogZmFsc2UsXG4gICAgaGludDogJ0h5cGVydG9uaWMgc2FsdHdhdGVyIGNhdXNlcyBjcmVuYXRpb24hIFVzZSBTb2x1dGUgR2F0ZXMgWzMvNF0gdG8gZXF1YWxpemUgc2FsdCBhbmQgY2xpY2sgdGVhcnMgdG8gcGF0Y2guJyxcbiAgfSxcbiAge1xuICAgIHdhdmVOdW1iZXI6IDQsXG4gICAgdGl0bGU6ICdCcmFja2lzaCBFc3R1YXJ5JyxcbiAgICBjZWxsVHlwZTogJ3BhcmFtZWNpdW0nLFxuICAgIGR1cmF0aW9uU2VjOiA0MixcbiAgICBiYXNlRXh0U29sdXRlOiAwLjcyLFxuICAgIHNoaWZ0QW1wbGl0dWRlOiAwLjY1LFxuICAgIHNoaWZ0UGVyaW9kU2VjOiAxNCxcbiAgICB3YXZlSW50ZXJ2YWxTZWM6IDguNSxcbiAgICB3YXZlU3RyZW5ndGg6IDAuNTIsXG4gICAgdGVhckludGVydmFsU2VjOiAxMS41LFxuICAgIGphbUludGVydmFsU2VjOiAxNCxcbiAgICBibG93b3V0RW5hYmxlZDogZmFsc2UsXG4gICAgaGludDogJ0NoYW5uZWwgamFtcyBsb2NrIGdhdGVzISBDbGljayBqYW1tZWQgZ2F0ZXMgdG8gY2xlYXIgdGhlbSBvciByZWx5IG9uIGJhY2t1cCBjaGFubmVscy4nLFxuICB9LFxuICB7XG4gICAgd2F2ZU51bWJlcjogNSxcbiAgICB0aXRsZTogJ09zbW90aWMgUHJlc3N1cmUgU3Rvcm0nLFxuICAgIGNlbGxUeXBlOiAncmJjJyxcbiAgICBkdXJhdGlvblNlYzogNDQsXG4gICAgYmFzZUV4dFNvbHV0ZTogMC45NSxcbiAgICBzaGlmdEFtcGxpdHVkZTogMC43OCxcbiAgICBzaGlmdFBlcmlvZFNlYzogMTMsXG4gICAgd2F2ZUludGVydmFsU2VjOiA3LjUsXG4gICAgd2F2ZVN0cmVuZ3RoOiAwLjYyLFxuICAgIHRlYXJJbnRlcnZhbFNlYzogMTAuNSxcbiAgICBqYW1JbnRlcnZhbFNlYzogMTMsXG4gICAgYmxvd291dEVuYWJsZWQ6IHRydWUsXG4gICAgaGludDogJ1dhdGNoIGdhdGUgaGVhdCEgT3ZlcnVzZWQgZ2F0ZXMgbG9jayBvdXQsIGFuZCBleHRyZW1lIHByZXNzdXJlIHRyaWdnZXJzIGJsb3dvdXRzLiBVc2UgQnVmZmVyIFtTUEFDRV0uJyxcbiAgfSxcbiAge1xuICAgIHdhdmVOdW1iZXI6IDYsXG4gICAgdGl0bGU6ICdIb21lb3N0YXNpcyBNYXN0ZXJ5JyxcbiAgICBjZWxsVHlwZTogJ3BhcmFtZWNpdW0nLFxuICAgIGR1cmF0aW9uU2VjOiA0OCxcbiAgICBiYXNlRXh0U29sdXRlOiAwLjY1LFxuICAgIHNoaWZ0QW1wbGl0dWRlOiAwLjgyLFxuICAgIHNoaWZ0UGVyaW9kU2VjOiAxMixcbiAgICB3YXZlSW50ZXJ2YWxTZWM6IDcuMCxcbiAgICB3YXZlU3RyZW5ndGg6IDAuNjgsXG4gICAgdGVhckludGVydmFsU2VjOiA5LjUsXG4gICAgamFtSW50ZXJ2YWxTZWM6IDEyLFxuICAgIGJsb3dvdXRFbmFibGVkOiB0cnVlLFxuICAgIGhpbnQ6ICdNYXN0ZXIgQXF1YXBvcmlucywgU29sdXRlIEdhdGVzLCBWYWN1b2xlIHB1bXBzLCBhbmQgSXNvdG9uaWMgQnVmZmVycyBhY3Jvc3MgdmlvbGVudCB0b25pY2l0eSBzd2luZ3MhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRXYXZlQ29uZmlnKHdhdmVOdW06IG51bWJlcik6IFdhdmVDb25maWcge1xuICBpZiAod2F2ZU51bSA8PSBXQVZFUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gV0FWRVNbTWF0aC5tYXgoMCwgd2F2ZU51bSAtIDEpXTtcbiAgfVxuICAvLyBFbmRsZXNzIHdhdmVzIHNjYWxlIHNtb290aGx5IGJleW9uZCBXYXZlIDZcbiAgY29uc3QgZXh0cmEgPSB3YXZlTnVtIC0gV0FWRVMubGVuZ3RoO1xuICBjb25zdCBpc1BhcmFtZWNpdW0gPSB3YXZlTnVtICUgMiA9PT0gMDtcbiAgcmV0dXJuIHtcbiAgICB3YXZlTnVtYmVyOiB3YXZlTnVtLFxuICAgIHRpdGxlOiBpc1BhcmFtZWNpdW0gPyBgRW5kbGVzcyBQYXJhbWVjaXVtICR7ZXh0cmF9YCA6IGBFbmRsZXNzIEJsb29kIENlbGwgJHtleHRyYX1gLFxuICAgIGNlbGxUeXBlOiBpc1BhcmFtZWNpdW0gPyAncGFyYW1lY2l1bScgOiAncmJjJyxcbiAgICBkdXJhdGlvblNlYzogNDYsXG4gICAgYmFzZUV4dFNvbHV0ZTogaXNQYXJhbWVjaXVtID8gMC42IDogMS4wLFxuICAgIHNoaWZ0QW1wbGl0dWRlOiBNYXRoLm1pbigwLjg4LCAwLjc4ICsgZXh0cmEgKiAwLjAzKSxcbiAgICBzaGlmdFBlcmlvZFNlYzogTWF0aC5tYXgoOS41LCAxMiAtIGV4dHJhICogMC40KSxcbiAgICB3YXZlSW50ZXJ2YWxTZWM6IE1hdGgubWF4KDUuNSwgNy4wIC0gZXh0cmEgKiAwLjI1KSxcbiAgICB3YXZlU3RyZW5ndGg6IE1hdGgubWluKDAuOCwgMC42OCArIGV4dHJhICogMC4wMyksXG4gICAgdGVhckludGVydmFsU2VjOiBNYXRoLm1heCg3LjUsIDkuNSAtIGV4dHJhICogMC4zKSxcbiAgICBqYW1JbnRlcnZhbFNlYzogTWF0aC5tYXgoOS41LCAxMiAtIGV4dHJhICogMC4zKSxcbiAgICBibG93b3V0RW5hYmxlZDogdHJ1ZSxcbiAgICBoaW50OiAnTWFpbnRhaW4gZHluYW1pYyBob21lb3N0YXNpcyBhY3Jvc3MgZXNjYWxhdGluZyBvc21vdGljIHN0b3JtcyEnLFxuICB9O1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDZWxsVHlwZSxcbiAgRmFpbFJlYXNvbixcbiAgRmx1aWRQYXJ0aWNsZSxcbiAgR2F0ZVN0YXRlLFxuICBNZW1icmFuZVRlYXIsXG4gIFNhbGluaXR5V2F2ZSxcbiAgU2NyZWVuU3RhdGUsXG4gIFRvbmljaXR5U3RhdGUsXG4gIFdhdmVDb25maWcsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgZ2V0V2F2ZUNvbmZpZyxcbiAgSVNPVE9OSUNfU09MVVRFLFxuICBTQUZFX1ZPTF9NQVgsXG4gIFNBRkVfVk9MX01JTixcbiAgV0FSTl9WT0xfTUFYLFxuICBXQVJOX1ZPTF9NSU4sXG4gIFdBVkVTLFxufSBmcm9tICcuL3dhdmVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBnYXRlVG9nZ2xlZDogKGdhdGU6IEdhdGVTdGF0ZSkgPT4gdm9pZDtcbiAgZ2F0ZUphbW1lZDogKGdhdGU6IEdhdGVTdGF0ZSkgPT4gdm9pZDtcbiAgZ2F0ZVVuamFtbWVkOiAoZ2F0ZTogR2F0ZVN0YXRlKSA9PiB2b2lkO1xuICBnYXRlT3ZlcmhlYXRlZDogKGdhdGU6IEdhdGVTdGF0ZSkgPT4gdm9pZDtcbiAgdGVhck9wZW5lZDogKHRlYXI6IE1lbWJyYW5lVGVhcikgPT4gdm9pZDtcbiAgdGVhclBhdGNoZWQ6ICh0ZWFyOiBNZW1icmFuZVRlYXIsIGJvbnVzOiBudW1iZXIpID0+IHZvaWQ7XG4gIHZhY3VvbGVQdW1wZWQ6IChleHBlbGxlZEFtb3VudDogbnVtYmVyKSA9PiB2b2lkO1xuICBidWZmZXJSZWxlYXNlZDogKCkgPT4gdm9pZDtcbiAgcHJlc3N1cmVCbG93b3V0OiAoYW5nbGU6IG51bWJlciwgaW53YXJkOiBib29sZWFuKSA9PiB2b2lkO1xuICB3YXJuaW5nUHVsc2U6IChyZWFzb246ICdseXNpcycgfCAnY3JlbmF0aW9uJykgPT4gdm9pZDtcbiAgd2F2ZUNsZWFyZWQ6ICh3YXZlTnVtYmVyOiBudW1iZXIsIG5leHRDb25maWc6IFdhdmVDb25maWcpID0+IHZvaWQ7XG4gIGxpZmVMb3N0OiAocmVhc29uOiAnbHlzaXMnIHwgJ2NyZW5hdGlvbicsIGxpdmVzUmVtYWluaW5nOiBudW1iZXIpID0+IHZvaWQ7XG4gIGdhbWVPdmVyOiAocmVhc29uOiAnbHlzaXMnIHwgJ2NyZW5hdGlvbicsIHNjb3JlOiBudW1iZXIpID0+IHZvaWQ7XG4gIGZsb2F0aW5nVGV4dDogKHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZywgeE5vcm06IG51bWJlciwgeU5vcm06IG51bWJlcikgPT4gdm9pZDtcbn1cblxuY29uc3QgR0FURV9BTkdMRVMgPSBbXG4gIC1NYXRoLlBJICogMC43MiwgLy8gVG9wLUxlZnQ6IEFxdWFwb3JpbiAxXG4gIC1NYXRoLlBJICogMC4yOCwgLy8gVG9wLVJpZ2h0OiBBcXVhcG9yaW4gMlxuICBNYXRoLlBJICogMC43MiwgIC8vIEJvdHRvbS1MZWZ0OiBTb2x1dGUgR2F0ZSAxXG4gIE1hdGguUEkgKiAwLjI4LCAgLy8gQm90dG9tLVJpZ2h0OiBTb2x1dGUgR2F0ZSAyXG5dO1xuXG5leHBvcnQgY2xhc3MgT3Ntb3Npc1NpbXVsYXRpb24gZXh0ZW5kcyBFdmVudEVtaXR0ZXI8U2ltRXZlbnRzPiB7XG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGhpZ2hTY29yZSA9IDA7XG4gIHB1YmxpYyBsaXZlcyA9IDM7XG4gIHB1YmxpYyB3YXZlTnVtYmVyID0gMTtcbiAgcHVibGljIHdhdmVUaW1lID0gMDtcbiAgcHVibGljIHdhdmVDb25maWc6IFdhdmVDb25maWcgPSBXQVZFU1swXTtcbiAgcHVibGljIGNlbGxUeXBlOiBDZWxsVHlwZSA9ICdyYmMnO1xuICBwdWJsaWMgZmFpbFJlYXNvbjogRmFpbFJlYXNvbiA9IG51bGw7XG5cbiAgLy8gQ29yZSBvc21vdGljIHBoeXNpY3MgdmFyaWFibGVzXG4gIHB1YmxpYyB2b2x1bWUgPSA1MDsgLy8gMC4uMTAwICg1MCBpcyBpZGVhbCBpc290b25pYzsgPDIgY3JlbmF0aW9uIGZhaWwsID45OCBseXNpcyBmYWlsKVxuICBwdWJsaWMgZXh0U29sdXRlID0gSVNPVE9OSUNfU09MVVRFOyAvLyAlIE5hQ2wgZXF1aXZhbGVudCBvdXRzaWRlICgwLjA1Li4yLjApXG4gIHB1YmxpYyBpbnRTb2x1dGUgPSBJU09UT05JQ19TT0xVVEU7IC8vICUgTmFDbCBlcXVpdmFsZW50IGluc2lkZSAoMC4yLi4xLjgpXG4gIHB1YmxpYyBidWZmZXJUaW1lciA9IDA7IC8vIGFjdGl2ZSBpc290b25pYyBidWZmZXIgZWZmZWN0IHNlY29uZHNcbiAgcHVibGljIGJ1ZmZlckNvb2xkb3duID0gMDsgLy8gc2Vjb25kcyB1bnRpbCBidWZmZXIgY2FuIGJlIHVzZWQgYWdhaW5cbiAgcHVibGljIHJlYWRvbmx5IGJ1ZmZlck1heENvb2xkb3duID0gMTE7XG5cbiAgLy8gUGFyYW1lY2l1bSBjb250cmFjdGlsZSB2YWN1b2xlXG4gIHB1YmxpYyB2YWN1b2xlQ2hhcmdlID0gMzU7IC8vIDAuLjEwMFxuICBwdWJsaWMgdmFjdW9sZVB1bXBBbmltID0gMDsgLy8gMC4uMSB2aXN1YWwgY29udHJhY3Rpb24gcHVsc2VcblxuICAvLyBFbnRpdGllc1xuICBwdWJsaWMgZ2F0ZXM6IEdhdGVTdGF0ZVtdID0gW107XG4gIHB1YmxpYyB0ZWFyczogTWVtYnJhbmVUZWFyW10gPSBbXTtcbiAgcHVibGljIHNhbGluaXR5V2F2ZXM6IFNhbGluaXR5V2F2ZVtdID0gW107XG4gIHB1YmxpYyBwYXJ0aWNsZXM6IEZsdWlkUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIFZpc3VhbCAvIGZlZWwgdGltZXJzXG4gIHB1YmxpYyBzaW1UaW1lID0gMDtcbiAgcHVibGljIGRpc3RvcnRpb25JbnRlbnNpdHkgPSAwOyAvLyAwLi4xIGZsdWlkIHdhcnBpbmdcbiAgcHVibGljIGJsb3dvdXRGbGFzaCA9IDA7XG4gIHB1YmxpYyByZWNvdmVyeUludnVsbiA9IDA7XG4gIHB1YmxpYyB3YXJuaW5nUHVsc2VDb29sZG93biA9IDA7XG4gIHB1YmxpYyBzdGFibGVTdHJlYWsgPSAwO1xuXG4gIC8vIFNwYXduZXJzXG4gIHByaXZhdGUgbmV4dFNhbGluaXR5V2F2ZVRpbWVyID0gNjtcbiAgcHJpdmF0ZSBuZXh0VGVhclRpbWVyID0gMTA7XG4gIHByaXZhdGUgbmV4dEphbVRpbWVyID0gMTQ7XG4gIHByaXZhdGUgbmV4dEJsb3dvdXRDb29sZG93biA9IDg7XG4gIHByaXZhdGUgbmV4dEVudGl0eUlkID0gMTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuaW5pdEdhdGVzKCk7XG4gICAgdGhpcy5pbml0UGFydGljbGVzKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRHYXRlcygpOiB2b2lkIHtcbiAgICB0aGlzLmdhdGVzID0gW1xuICAgICAge1xuICAgICAgICBpZDogMCxcbiAgICAgICAga2luZDogJ2FxdWFwb3JpbicsXG4gICAgICAgIGxhYmVsOiAnQVFQLTEnLFxuICAgICAgICBob3RrZXk6ICcxJyxcbiAgICAgICAgYW5nbGU6IEdBVEVfQU5HTEVTWzBdLFxuICAgICAgICBvcGVuOiBmYWxzZSxcbiAgICAgICAgaGVhdDogMCxcbiAgICAgICAgb3ZlcmhlYXRlZDogZmFsc2UsXG4gICAgICAgIG92ZXJoZWF0VGltZXI6IDAsXG4gICAgICAgIGphbW1lZDogZmFsc2UsXG4gICAgICAgIGphbVRpbWVyOiAwLFxuICAgICAgICBmbGFzaFRpbWVyOiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6IDEsXG4gICAgICAgIGtpbmQ6ICdhcXVhcG9yaW4nLFxuICAgICAgICBsYWJlbDogJ0FRUC0yJyxcbiAgICAgICAgaG90a2V5OiAnMicsXG4gICAgICAgIGFuZ2xlOiBHQVRFX0FOR0xFU1sxXSxcbiAgICAgICAgb3BlbjogZmFsc2UsXG4gICAgICAgIGhlYXQ6IDAsXG4gICAgICAgIG92ZXJoZWF0ZWQ6IGZhbHNlLFxuICAgICAgICBvdmVyaGVhdFRpbWVyOiAwLFxuICAgICAgICBqYW1tZWQ6IGZhbHNlLFxuICAgICAgICBqYW1UaW1lcjogMCxcbiAgICAgICAgZmxhc2hUaW1lcjogMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAyLFxuICAgICAgICBraW5kOiAnc29sdXRlJyxcbiAgICAgICAgbGFiZWw6ICdJT04tMScsXG4gICAgICAgIGhvdGtleTogJzMnLFxuICAgICAgICBhbmdsZTogR0FURV9BTkdMRVNbMl0sXG4gICAgICAgIG9wZW46IGZhbHNlLFxuICAgICAgICBoZWF0OiAwLFxuICAgICAgICBvdmVyaGVhdGVkOiBmYWxzZSxcbiAgICAgICAgb3ZlcmhlYXRUaW1lcjogMCxcbiAgICAgICAgamFtbWVkOiBmYWxzZSxcbiAgICAgICAgamFtVGltZXI6IDAsXG4gICAgICAgIGZsYXNoVGltZXI6IDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogMyxcbiAgICAgICAga2luZDogJ3NvbHV0ZScsXG4gICAgICAgIGxhYmVsOiAnSU9OLTInLFxuICAgICAgICBob3RrZXk6ICc0JyxcbiAgICAgICAgYW5nbGU6IEdBVEVfQU5HTEVTWzNdLFxuICAgICAgICBvcGVuOiBmYWxzZSxcbiAgICAgICAgaGVhdDogMCxcbiAgICAgICAgb3ZlcmhlYXRlZDogZmFsc2UsXG4gICAgICAgIG92ZXJoZWF0VGltZXI6IDAsXG4gICAgICAgIGphbW1lZDogZmFsc2UsXG4gICAgICAgIGphbVRpbWVyOiAwLFxuICAgICAgICBmbGFzaFRpbWVyOiAwLFxuICAgICAgfSxcbiAgICBdO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgLy8gTm9ybWFsaXplZCBjb29yZGluYXRlcyByZWxhdGl2ZSB0byBjZWxsIGNlbnRlcjogcmFkaXVzIH4gMS4wIGlzIHRoZSBjZWxsIG1lbWJyYW5lXG4gICAgY29uc3Qgd2F0ZXJDb3VudCA9IDExMDtcbiAgICBjb25zdCBzb2x1dGVDb3VudCA9IDc0O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB3YXRlckNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGluc2lkZSA9IGkgPCB3YXRlckNvdW50ICogMC40NTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgciA9IGluc2lkZSA/IDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC43MiA6IDEuMTggKyBNYXRoLnJhbmRvbSgpICogMS4xO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGguY29zKGFuZ2xlKSAqIHIsXG4gICAgICAgIHk6IE1hdGguc2luKGFuZ2xlKSAqIHIsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjMsXG4gICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjMsXG4gICAgICAgIGtpbmQ6ICd3YXRlcicsXG4gICAgICAgIGluc2lkZSxcbiAgICAgICAgc2l6ZTogMi42ICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgYWxwaGE6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBzdHJlYW1pbmdHYXRlSWQ6IG51bGwsXG4gICAgICAgIHN0cmVhbWluZ1RlYXJJZDogbnVsbCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc29sdXRlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgaW5zaWRlID0gaSA8IHNvbHV0ZUNvdW50ICogMC40MjtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgciA9IGluc2lkZSA/IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC43IDogMS4xNiArIE1hdGgucmFuZG9tKCkgKiAxLjEyO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGguY29zKGFuZ2xlKSAqIHIsXG4gICAgICAgIHk6IE1hdGguc2luKGFuZ2xlKSAqIHIsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjIyLFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yMixcbiAgICAgICAga2luZDogJ3NvbHV0ZScsXG4gICAgICAgIGluc2lkZSxcbiAgICAgICAgc2l6ZTogMy4wICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgYWxwaGE6IDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHN0cmVhbWluZ0dhdGVJZDogbnVsbCxcbiAgICAgICAgc3RyZWFtaW5nVGVhcklkOiBudWxsLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmZhaWxSZWFzb24gPSBudWxsO1xuICAgIHRoaXMubG9hZFdhdmUoMSk7XG4gIH1cblxuICBwdWJsaWMgbG9hZFdhdmUod2F2ZU51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53YXZlTnVtYmVyID0gd2F2ZU51bTtcbiAgICB0aGlzLndhdmVDb25maWcgPSBnZXRXYXZlQ29uZmlnKHdhdmVOdW0pO1xuICAgIHRoaXMuY2VsbFR5cGUgPSB0aGlzLndhdmVDb25maWcuY2VsbFR5cGU7XG4gICAgdGhpcy53YXZlVGltZSA9IDA7XG4gICAgdGhpcy52b2x1bWUgPSA1MDtcbiAgICB0aGlzLmludFNvbHV0ZSA9IElTT1RPTklDX1NPTFVURTtcbiAgICB0aGlzLmV4dFNvbHV0ZSA9IHRoaXMud2F2ZUNvbmZpZy5iYXNlRXh0U29sdXRlO1xuICAgIHRoaXMuYnVmZmVyVGltZXIgPSAwO1xuICAgIHRoaXMuYnVmZmVyQ29vbGRvd24gPSAwO1xuICAgIHRoaXMudmFjdW9sZUNoYXJnZSA9IHRoaXMuY2VsbFR5cGUgPT09ICdwYXJhbWVjaXVtJyA/IDQwIDogMDtcbiAgICB0aGlzLnZhY3VvbGVQdW1wQW5pbSA9IDA7XG4gICAgdGhpcy50ZWFycyA9IFtdO1xuICAgIHRoaXMuc2FsaW5pdHlXYXZlcyA9IFtdO1xuICAgIHRoaXMucmVjb3ZlcnlJbnZ1bG4gPSAxLjI7XG4gICAgdGhpcy5zdGFibGVTdHJlYWsgPSAwO1xuXG4gICAgdGhpcy5pbml0R2F0ZXMoKTtcbiAgICB0aGlzLm5leHRTYWxpbml0eVdhdmVUaW1lciA9IE1hdGgubWF4KDQuNSwgdGhpcy53YXZlQ29uZmlnLndhdmVJbnRlcnZhbFNlYyAqIDAuNik7XG4gICAgdGhpcy5uZXh0VGVhclRpbWVyID0gdGhpcy53YXZlQ29uZmlnLnRlYXJJbnRlcnZhbFNlYyA+IDAgPyB0aGlzLndhdmVDb25maWcudGVhckludGVydmFsU2VjICogMC43IDogOTk5O1xuICAgIHRoaXMubmV4dEphbVRpbWVyID0gdGhpcy53YXZlQ29uZmlnLmphbUludGVydmFsU2VjID4gMCA/IHRoaXMud2F2ZUNvbmZpZy5qYW1JbnRlcnZhbFNlYyAqIDAuNzUgOiA5OTk7XG4gICAgdGhpcy5uZXh0Qmxvd291dENvb2xkb3duID0gOTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUb25pY2l0eSgpOiBUb25pY2l0eVN0YXRlIHtcbiAgICBjb25zdCBkaWZmID0gdGhpcy5leHRTb2x1dGUgLSB0aGlzLmludFNvbHV0ZTtcbiAgICBpZiAoZGlmZiA8IC0wLjE0KSByZXR1cm4gJ2h5cG90b25pYyc7XG4gICAgaWYgKGRpZmYgPiAwLjE0KSByZXR1cm4gJ2h5cGVydG9uaWMnO1xuICAgIHJldHVybiAnaXNvdG9uaWMnO1xuICB9XG5cbiAgcHVibGljIGdldE9zbW90aWNHcmFkaWVudCgpOiBudW1iZXIge1xuICAgIC8vIFBvc2l0aXZlID0gaGlnaGVyIHNvbHV0ZSBpbnNpZGUgPT4gd2F0ZXIgZGlmZnVzZXMgSU4gKHN3ZWxsaW5nKVxuICAgIC8vIE5lZ2F0aXZlID0gaGlnaGVyIHNvbHV0ZSBvdXRzaWRlID0+IHdhdGVyIGRpZmZ1c2VzIE9VVCAoc2hyaXZlbGluZylcbiAgICByZXR1cm4gdGhpcy5pbnRTb2x1dGUgLSB0aGlzLmV4dFNvbHV0ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVHYXRlKGluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGdhdGUgPSB0aGlzLmdhdGVzW2luZGV4XTtcbiAgICBpZiAoIWdhdGUpIHJldHVybiBmYWxzZTtcblxuICAgIC8vIENsaWNraW5nIGEgamFtbWVkIGdhdGUgcmVwYWlycy9jbGVhcnMgdGhlIGphbSFcbiAgICBpZiAoZ2F0ZS5qYW1tZWQpIHtcbiAgICAgIGdhdGUuamFtbWVkID0gZmFsc2U7XG4gICAgICBnYXRlLmphbVRpbWVyID0gMDtcbiAgICAgIGdhdGUuZmxhc2hUaW1lciA9IDAuMzU7XG4gICAgICB0aGlzLnNjb3JlICs9IDM1O1xuICAgICAgdGhpcy5lbWl0KCdnYXRlVW5qYW1tZWQnLCBnYXRlKTtcbiAgICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgYCR7Z2F0ZS5sYWJlbH0gQ0xFQVJFRCArMzVgLCAnIzdlZjlmZicsIE1hdGguY29zKGdhdGUuYW5nbGUpICogMC45LCBNYXRoLnNpbihnYXRlLmFuZ2xlKSAqIDAuOSk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoZ2F0ZS5vdmVyaGVhdGVkKSB7XG4gICAgICBnYXRlLmZsYXNoVGltZXIgPSAwLjI1O1xuICAgICAgdGhpcy5lbWl0KCdmbG9hdGluZ1RleHQnLCBgJHtnYXRlLmxhYmVsfSBDT09MSU5HIWAsICcjZmY4YTRjJywgTWF0aC5jb3MoZ2F0ZS5hbmdsZSkgKiAwLjksIE1hdGguc2luKGdhdGUuYW5nbGUpICogMC45KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBnYXRlLm9wZW4gPSAhZ2F0ZS5vcGVuO1xuICAgIGdhdGUuZmxhc2hUaW1lciA9IDAuMjtcbiAgICB0aGlzLmVtaXQoJ2dhdGVUb2dnbGVkJywgZ2F0ZSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckJ1ZmZlcigpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmJ1ZmZlckNvb2xkb3duID4gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5idWZmZXJUaW1lciA9IDQuMjtcbiAgICB0aGlzLmJ1ZmZlckNvb2xkb3duID0gdGhpcy5idWZmZXJNYXhDb29sZG93bjtcbiAgICAvLyBJbW1lZGlhdGUgcGFydGlhbCBzdGFiaWxpemF0aW9uIHRvd2FyZCBpc290b25pY1xuICAgIHRoaXMuZXh0U29sdXRlICs9ICh0aGlzLmludFNvbHV0ZSAtIHRoaXMuZXh0U29sdXRlKSAqIDAuNDU7XG4gICAgdGhpcy5lbWl0KCdidWZmZXJSZWxlYXNlZCcpO1xuICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgJ0lTT1RPTklDIEJVRkZFUiBBQ1RJVkUnLCAnIzRmZmZiMCcsIDAsIC0wLjU1KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyVmFjdW9sZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmNlbGxUeXBlICE9PSAncGFyYW1lY2l1bScpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy52YWN1b2xlQ2hhcmdlIDwgMjUpIHtcbiAgICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgJ1ZBQ1VPTEUgQ0hBUkdJTkcuLi4nLCAnIzg4ZThmZicsIDAsIDAuMSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgZXhwZWwgPSBNYXRoLm1pbigyMiwgMTAgKyAodGhpcy52YWN1b2xlQ2hhcmdlIC8gMTAwKSAqIDE0KTtcbiAgICB0aGlzLnZvbHVtZSA9IE1hdGgubWF4KDE2LCB0aGlzLnZvbHVtZSAtIGV4cGVsKTtcbiAgICB0aGlzLnZhY3VvbGVDaGFyZ2UgPSAwO1xuICAgIHRoaXMudmFjdW9sZVB1bXBBbmltID0gMS4wO1xuICAgIHRoaXMuc2NvcmUgKz0gNDA7XG4gICAgdGhpcy5lbWl0KCd2YWN1b2xlUHVtcGVkJywgZXhwZWwpO1xuICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgYEgyTyBFWFBFTExFRCAtJHtNYXRoLnJvdW5kKGV4cGVsKX0lYCwgJyM2NmY3ZmYnLCAwLCAwLjE1KTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBwYXRjaFRlYXIodGVhcklkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGlkeCA9IHRoaXMudGVhcnMuZmluZEluZGV4KCh0KSA9PiB0LmlkID09PSB0ZWFySWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgW3RlYXJdID0gdGhpcy50ZWFycy5zcGxpY2UoaWR4LCAxKTtcbiAgICBjb25zdCBib251cyA9IDUwO1xuICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgdGhpcy5lbWl0KCd0ZWFyUGF0Y2hlZCcsIHRlYXIsIGJvbnVzKTtcbiAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nVGV4dCcsIGBURUFSIFBBVENIRUQgKyR7Ym9udXN9YCwgJyM3MmZmYmYnLCBNYXRoLmNvcyh0ZWFyLmFuZ2xlKSAqIDEuMCwgTWF0aC5zaW4odGVhci5hbmdsZSkgKiAxLjApO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHBhdGNoTmVhcmVzdFRlYXIoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMudGVhcnMubGVuZ3RoID09PSAwKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRoaXMucGF0Y2hUZWFyKHRoaXMudGVhcnNbMF0uaWQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLnNpbVRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBHZW50bGUgbGl2aW5nIGFuaW1hdGlvbiBvbiB0aXRsZSBzY3JlZW5cbiAgICAgIHRoaXMuZXh0U29sdXRlID0gSVNPVE9OSUNfU09MVVRFICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC40NSkgKiAwLjM1O1xuICAgICAgdGhpcy52b2x1bWUgPSA1MCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuNjUpICogMTA7XG4gICAgICB0aGlzLmRpc3RvcnRpb25JbnRlbnNpdHkgPSAwLjA4ICsgTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC41KSkgKiAwLjEyO1xuICAgICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoY2xhbXBlZER0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMud2F2ZVRpbWUgKz0gY2xhbXBlZER0O1xuICAgIGlmICh0aGlzLnJlY292ZXJ5SW52dWxuID4gMCkgdGhpcy5yZWNvdmVyeUludnVsbiA9IE1hdGgubWF4KDAsIHRoaXMucmVjb3ZlcnlJbnZ1bG4gLSBjbGFtcGVkRHQpO1xuICAgIGlmICh0aGlzLmJ1ZmZlclRpbWVyID4gMCkgdGhpcy5idWZmZXJUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYnVmZmVyVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgIGlmICh0aGlzLmJ1ZmZlckNvb2xkb3duID4gMCkgdGhpcy5idWZmZXJDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuYnVmZmVyQ29vbGRvd24gLSBjbGFtcGVkRHQpO1xuICAgIGlmICh0aGlzLnZhY3VvbGVQdW1wQW5pbSA+IDApIHRoaXMudmFjdW9sZVB1bXBBbmltID0gTWF0aC5tYXgoMCwgdGhpcy52YWN1b2xlUHVtcEFuaW0gLSBjbGFtcGVkRHQgKiAyLjIpO1xuICAgIGlmICh0aGlzLmJsb3dvdXRGbGFzaCA+IDApIHRoaXMuYmxvd291dEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5ibG93b3V0Rmxhc2ggLSBjbGFtcGVkRHQgKiAyLjUpO1xuICAgIGlmICh0aGlzLndhcm5pbmdQdWxzZUNvb2xkb3duID4gMCkgdGhpcy53YXJuaW5nUHVsc2VDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMud2FybmluZ1B1bHNlQ29vbGRvd24gLSBjbGFtcGVkRHQpO1xuXG4gICAgLy8gMS4gVXBkYXRlIGV4dGVybmFsIHNhbGluaXR5IGVudmlyb25tZW50IChncmFkdWFsIG9zbW90aWMgc2hpZnQgKyBzd2VlcGluZyBzYWxpbml0eSB3YXZlcylcbiAgICBjb25zdCBjZmcgPSB0aGlzLndhdmVDb25maWc7XG4gICAgY29uc3QgZ3JhZHVhbFRhcmdldCA9XG4gICAgICBjZmcuYmFzZUV4dFNvbHV0ZSArXG4gICAgICBNYXRoLnNpbigodGhpcy53YXZlVGltZSAvIGNmZy5zaGlmdFBlcmlvZFNlYykgKiBNYXRoLlBJICogMikgKiBjZmcuc2hpZnRBbXBsaXR1ZGU7XG5cbiAgICAvLyBTcGF3biBzd2VlcGluZyBzYWxpbml0eSB3YXZlc1xuICAgIHRoaXMubmV4dFNhbGluaXR5V2F2ZVRpbWVyIC09IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy5uZXh0U2FsaW5pdHlXYXZlVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5uZXh0U2FsaW5pdHlXYXZlVGltZXIgPSBjZmcud2F2ZUludGVydmFsU2VjICogKDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC4zKTtcbiAgICAgIGNvbnN0IGlzU2FsdFdhdmUgPSB0aGlzLmNlbGxUeXBlID09PSAncGFyYW1lY2l1bSdcbiAgICAgICAgPyBNYXRoLnJhbmRvbSgpIDwgMC4zOCAvLyBQYXJhbWVjaXVtIGZhY2VzIG1vcmUgaHlwb3RvbmljIGZyZXNod2F0ZXIgd2F2ZXNcbiAgICAgICAgOiBNYXRoLnJhbmRvbSgpIDwgMC41NTtcbiAgICAgIHRoaXMuc2FsaW5pdHlXYXZlcy5wdXNoKHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dEVudGl0eUlkKyssXG4gICAgICAgIHg6IC0wLjE4LFxuICAgICAgICBzcGVlZDogMC4xNiArIE1hdGgucmFuZG9tKCkgKiAwLjA2LFxuICAgICAgICBkZWx0YVNvbHV0ZTogKGlzU2FsdFdhdmUgPyAxIDogLTEpICogY2ZnLndhdmVTdHJlbmd0aCAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyksXG4gICAgICAgIHdpZHRoOiAwLjI0ICsgTWF0aC5yYW5kb20oKSAqIDAuMDgsXG4gICAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGxldCB3YXZlSW5mbHVlbmNlID0gMDtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zYWxpbml0eVdhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzdyA9IHRoaXMuc2FsaW5pdHlXYXZlc1tpXTtcbiAgICAgIHN3LnggKz0gc3cuc3BlZWQgKiBjbGFtcGVkRHQ7XG4gICAgICAvLyBDZWxsIHNpdHMgYXQgeCA9IDAuNVxuICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKHN3LnggLSAwLjUpO1xuICAgICAgaWYgKGRpc3QgPCBzdy53aWR0aCkge1xuICAgICAgICBjb25zdCB3ZWlnaHQgPSBNYXRoLmNvcygoZGlzdCAvIHN3LndpZHRoKSAqIChNYXRoLlBJICogMC41KSk7XG4gICAgICAgIHdhdmVJbmZsdWVuY2UgKz0gc3cuZGVsdGFTb2x1dGUgKiB3ZWlnaHQ7XG4gICAgICB9XG4gICAgICBpZiAoc3cueCA+IDEuMjUpIHtcbiAgICAgICAgdGhpcy5zYWxpbml0eVdhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgdGFyZ2V0RXh0ID0gTWF0aC5tYXgoMC4wNSwgTWF0aC5taW4oMi4wLCBncmFkdWFsVGFyZ2V0ICsgd2F2ZUluZmx1ZW5jZSkpO1xuICAgIGlmICh0aGlzLmJ1ZmZlclRpbWVyID4gMCkge1xuICAgICAgLy8gQnVmZmVyIHB1bGxzIGV4dGVybmFsIHNvbHV0ZSBzdHJvbmdseSB0b3dhcmQgaW50cmFjZWxsdWxhciBzb2x1dGUgKGlzb3RvbmljKVxuICAgICAgdGFyZ2V0RXh0ID0gdGFyZ2V0RXh0ICogMC4yNSArIHRoaXMuaW50U29sdXRlICogMC43NTtcbiAgICB9XG4gICAgdGhpcy5leHRTb2x1dGUgKz0gKHRhcmdldEV4dCAtIHRoaXMuZXh0U29sdXRlKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDEuNCk7XG5cbiAgICAvLyAyLiBVcGRhdGUgZ2F0ZXMgKGhlYXQgYnVpbGR1cCwgb3ZlcmhlYXQgbG9ja291dHMsIGphbXMpXG4gICAgbGV0IG9wZW5BcXVhcG9yaW5zID0gMDtcbiAgICBsZXQgb3BlblNvbHV0ZUdhdGVzID0gMDtcbiAgICBmb3IgKGNvbnN0IGdhdGUgb2YgdGhpcy5nYXRlcykge1xuICAgICAgaWYgKGdhdGUuZmxhc2hUaW1lciA+IDApIGdhdGUuZmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIGdhdGUuZmxhc2hUaW1lciAtIGNsYW1wZWREdCk7XG5cbiAgICAgIGlmIChnYXRlLmphbW1lZCkge1xuICAgICAgICBnYXRlLmphbVRpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgICAgaWYgKGdhdGUuamFtVGltZXIgPD0gMCkge1xuICAgICAgICAgIGdhdGUuamFtbWVkID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5lbWl0KCdnYXRlVW5qYW1tZWQnLCBnYXRlKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoZ2F0ZS5vdmVyaGVhdGVkKSB7XG4gICAgICAgIGdhdGUub3ZlcmhlYXRUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIGdhdGUuaGVhdCA9IE1hdGgubWF4KDAsIGdhdGUuaGVhdCAtIDI0ICogY2xhbXBlZER0KTtcbiAgICAgICAgaWYgKGdhdGUub3ZlcmhlYXRUaW1lciA8PSAwIHx8IGdhdGUuaGVhdCA8PSAxMCkge1xuICAgICAgICAgIGdhdGUub3ZlcmhlYXRlZCA9IGZhbHNlO1xuICAgICAgICAgIGdhdGUuaGVhdCA9IE1hdGgubWluKGdhdGUuaGVhdCwgMTUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGdhdGUub3Blbikge1xuICAgICAgICAvLyBIZWF0IGJ1aWxkcyBmYXN0ZXIgaW4gbGF0ZXIgd2F2ZXNcbiAgICAgICAgY29uc3QgaGVhdFJhdGUgPSB0aGlzLndhdmVOdW1iZXIgPj0gNSA/IDE2LjUgOiB0aGlzLndhdmVOdW1iZXIgPj0gMyA/IDEyLjUgOiA4LjU7XG4gICAgICAgIGdhdGUuaGVhdCA9IE1hdGgubWluKDEwMCwgZ2F0ZS5oZWF0ICsgaGVhdFJhdGUgKiBjbGFtcGVkRHQpO1xuICAgICAgICBpZiAoZ2F0ZS5oZWF0ID49IDEwMCkge1xuICAgICAgICAgIGdhdGUub3ZlcmhlYXRlZCA9IHRydWU7XG4gICAgICAgICAgZ2F0ZS5vdmVyaGVhdFRpbWVyID0gNC4yO1xuICAgICAgICAgIGdhdGUub3BlbiA9IGZhbHNlO1xuICAgICAgICAgIGdhdGUuZmxhc2hUaW1lciA9IDAuNTtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2dhdGVPdmVyaGVhdGVkJywgZ2F0ZSk7XG4gICAgICAgICAgdGhpcy5lbWl0KCdmbG9hdGluZ1RleHQnLCBgJHtnYXRlLmxhYmVsfSBPVkVSSEVBVCFgLCAnI2ZmNmIzZCcsIE1hdGguY29zKGdhdGUuYW5nbGUpICogMC45LCBNYXRoLnNpbihnYXRlLmFuZ2xlKSAqIDAuOSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhdGUuaGVhdCA9IE1hdGgubWF4KDAsIGdhdGUuaGVhdCAtIDIyICogY2xhbXBlZER0KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGdhdGUub3Blbikge1xuICAgICAgICBpZiAoZ2F0ZS5raW5kID09PSAnYXF1YXBvcmluJykgb3BlbkFxdWFwb3JpbnMrKztcbiAgICAgICAgZWxzZSBvcGVuU29sdXRlR2F0ZXMrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBTcGF3biBtZW1icmFuZSB0ZWFyc1xuICAgIGlmIChjZmcudGVhckludGVydmFsU2VjID4gMCkge1xuICAgICAgdGhpcy5uZXh0VGVhclRpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLm5leHRUZWFyVGltZXIgPD0gMCAmJiB0aGlzLnRlYXJzLmxlbmd0aCA8IDIpIHtcbiAgICAgICAgdGhpcy5uZXh0VGVhclRpbWVyID0gY2ZnLnRlYXJJbnRlcnZhbFNlYyAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyk7XG4gICAgICAgIC8vIFBpY2sgYW4gYW5nbGUgY2xlYXIgb2YgZXhpc3RpbmcgZ2F0ZXNcbiAgICAgICAgY29uc3QgY2FuZGlkYXRlQW5nbGVzID0gWzAsIE1hdGguUEksIC1NYXRoLlBJICogMC41LCBNYXRoLlBJICogMC41XTtcbiAgICAgICAgY29uc3QgYW5nbGUgPSBjYW5kaWRhdGVBbmdsZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY2FuZGlkYXRlQW5nbGVzLmxlbmd0aCldICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yNTtcbiAgICAgICAgY29uc3QgdGVhcjogTWVtYnJhbmVUZWFyID0ge1xuICAgICAgICAgIGlkOiB0aGlzLm5leHRFbnRpdHlJZCsrLFxuICAgICAgICAgIGFuZ2xlLFxuICAgICAgICAgIHNldmVyaXR5OiAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgICAgYWdlOiAwLFxuICAgICAgICAgIHB1bHNlUGhhc2U6IDAsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMudGVhcnMucHVzaCh0ZWFyKTtcbiAgICAgICAgdGhpcy5lbWl0KCd0ZWFyT3BlbmVkJywgdGVhcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCB0ZWFyIG9mIHRoaXMudGVhcnMpIHtcbiAgICAgIHRlYXIuYWdlICs9IGNsYW1wZWREdDtcbiAgICAgIHRlYXIucHVsc2VQaGFzZSArPSBjbGFtcGVkRHQgKiA2O1xuICAgIH1cblxuICAgIC8vIDQuIFNwYXduIHRlbXBvcmFyeSBnYXRlIGphbXNcbiAgICBpZiAoY2ZnLmphbUludGVydmFsU2VjID4gMCkge1xuICAgICAgdGhpcy5uZXh0SmFtVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMubmV4dEphbVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5uZXh0SmFtVGltZXIgPSBjZmcuamFtSW50ZXJ2YWxTZWMgKiAoMC44NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1KTtcbiAgICAgICAgY29uc3QgdW5qYW1tZWQgPSB0aGlzLmdhdGVzLmZpbHRlcigoZykgPT4gIWcuamFtbWVkICYmICFnLm92ZXJoZWF0ZWQpO1xuICAgICAgICBpZiAodW5qYW1tZWQubGVuZ3RoID4gMSkge1xuICAgICAgICAgIGNvbnN0IHRhcmdldCA9IHVuamFtbWVkW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHVuamFtbWVkLmxlbmd0aCldO1xuICAgICAgICAgIHRhcmdldC5qYW1tZWQgPSB0cnVlO1xuICAgICAgICAgIHRhcmdldC5qYW1UaW1lciA9IDcuNTtcbiAgICAgICAgICB0YXJnZXQuZmxhc2hUaW1lciA9IDAuNjtcbiAgICAgICAgICB0aGlzLmVtaXQoJ2dhdGVKYW1tZWQnLCB0YXJnZXQpO1xuICAgICAgICAgIHRoaXMuZW1pdCgnZmxvYXRpbmdUZXh0JywgYCR7dGFyZ2V0LmxhYmVsfSBKQU1NRUQhYCwgJyNmZmQxNDcnLCBNYXRoLmNvcyh0YXJnZXQuYW5nbGUpICogMC45LCBNYXRoLnNpbih0YXJnZXQuYW5nbGUpICogMC45KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIE9zbW9zaXMgJiBEaWZmdXNpb24gUGh5c2ljc1xuICAgIGNvbnN0IG9zbW90aWNHcmFkaWVudCA9IHRoaXMuaW50U29sdXRlIC0gdGhpcy5leHRTb2x1dGU7IC8vID4wIHdhdGVyIGVudGVyczsgPDAgd2F0ZXIgbGVhdmVzXG5cbiAgICAvLyBCYXNlbGluZSBzZW1pcGVybWVhYmxlIGJpbGF5ZXIgd2F0ZXIgZGlmZnVzaW9uICsgb3BlbiBhcXVhcG9yaW4gZmx1eCArIHRlYXIgbGVha1xuICAgIGNvbnN0IGJhc2VCaWxheWVyUGVybWVhYmlsaXR5ID0gMy4yO1xuICAgIGNvbnN0IGFxdWFwb3JpbkZsdXggPSBvcGVuQXF1YXBvcmlucyAqIDkuNTtcbiAgICBsZXQgdGVhcldhdGVyTGVhayA9IDA7XG4gICAgbGV0IHRlYXJTb2x1dGVMZWFrID0gMDtcbiAgICBmb3IgKGNvbnN0IHRlYXIgb2YgdGhpcy50ZWFycykge1xuICAgICAgdGVhcldhdGVyTGVhayArPSA3LjIgKiB0ZWFyLnNldmVyaXR5O1xuICAgICAgdGVhclNvbHV0ZUxlYWsgKz0gMC4xNCAqIHRlYXIuc2V2ZXJpdHk7XG4gICAgfVxuXG4gICAgY29uc3QgdG90YWxXYXRlclBlcm1lYWJpbGl0eSA9IGJhc2VCaWxheWVyUGVybWVhYmlsaXR5ICsgYXF1YXBvcmluRmx1eCArIHRlYXJXYXRlckxlYWs7XG4gICAgbGV0IHZvbHVtZURlbHRhID0gb3Ntb3RpY0dyYWRpZW50ICogdG90YWxXYXRlclBlcm1lYWJpbGl0eSAqIGNsYW1wZWREdDtcblxuICAgIC8vIEdlbnRsZSBob21lb3N0YXRpYyByZXN0b3JhdGl2ZSBkcmlmdCB3aGVuIG5lYXJseSBpc290b25pY1xuICAgIGlmIChNYXRoLmFicyhvc21vdGljR3JhZGllbnQpIDwgMC4xNCAmJiB0aGlzLnRlYXJzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdm9sdW1lRGVsdGEgKz0gKDUwIC0gdGhpcy52b2x1bWUpICogMC4zNSAqIGNsYW1wZWREdDtcbiAgICB9XG5cbiAgICAvLyBTb2x1dGUgZGlmZnVzaW9uIGFjcm9zcyBvcGVuIHNvbHV0ZSBnYXRlcyAoZXF1YWxpemVzIGludGVybmFsIHNvbHV0ZSB0b3dhcmQgZXh0ZXJuYWwgc29sdXRlKVxuICAgIGNvbnN0IHNvbHV0ZVBlcm1lYWJpbGl0eSA9IG9wZW5Tb2x1dGVHYXRlcyAqIDAuMjQgKyB0ZWFyU29sdXRlTGVhaztcbiAgICBpZiAoc29sdXRlUGVybWVhYmlsaXR5ID4gMCkge1xuICAgICAgY29uc3Qgc29sdXRlRGVsdGEgPSAodGhpcy5leHRTb2x1dGUgLSB0aGlzLmludFNvbHV0ZSkgKiBzb2x1dGVQZXJtZWFiaWxpdHkgKiBjbGFtcGVkRHQ7XG4gICAgICB0aGlzLmludFNvbHV0ZSA9IE1hdGgubWF4KDAuMiwgTWF0aC5taW4oMS44LCB0aGlzLmludFNvbHV0ZSArIHNvbHV0ZURlbHRhKSk7XG4gICAgfVxuXG4gICAgLy8gU2xpZ2h0IG5hdHVyYWwgY2VsbHVsYXIgbWV0YWJvbGlzbSBudWRnZXMgaW50ZXJuYWwgc29sdXRlIHNsb3dseSBiYWNrIHRvd2FyZCAwLjklIGJhc2VsaW5lXG4gICAgdGhpcy5pbnRTb2x1dGUgKz0gKElTT1RPTklDX1NPTFVURSAtIHRoaXMuaW50U29sdXRlKSAqIDAuMDM1ICogY2xhbXBlZER0O1xuXG4gICAgLy8gUGFyYW1lY2l1bSBjb250cmFjdGlsZSB2YWN1b2xlIGZpbGxzIG5hdHVyYWxseSwgZmFzdGVyIHdoZW4gY2VsbCB2b2x1bWUgaXMgaGlnaFxuICAgIGlmICh0aGlzLmNlbGxUeXBlID09PSAncGFyYW1lY2l1bScpIHtcbiAgICAgIGNvbnN0IGZpbGxSYXRlID0gMTEgKyBNYXRoLm1heCgwLCAodGhpcy52b2x1bWUgLSA0NSkgKiAwLjQ1KTtcbiAgICAgIHRoaXMudmFjdW9sZUNoYXJnZSA9IE1hdGgubWluKDEwMCwgdGhpcy52YWN1b2xlQ2hhcmdlICsgZmlsbFJhdGUgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIDYuIFByZXNzdXJlIEJsb3dvdXRzIChleHRyZW1lIHByZXNzdXJlICsgYWN0aXZlIHdhdmUgNSspXG4gICAgY29uc3QgcHJlc3N1cmVTdHJlc3MgPSBNYXRoLmFicyhvc21vdGljR3JhZGllbnQpICogMC43ICsgTWF0aC5hYnModGhpcy52b2x1bWUgLSA1MCkgLyA1MDtcbiAgICBpZiAoY2ZnLmJsb3dvdXRFbmFibGVkKSB7XG4gICAgICB0aGlzLm5leHRCbG93b3V0Q29vbGRvd24gLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMubmV4dEJsb3dvdXRDb29sZG93biA8PSAwICYmIHByZXNzdXJlU3RyZXNzID4gMS4wNSkge1xuICAgICAgICB0aGlzLm5leHRCbG93b3V0Q29vbGRvd24gPSAxMC41O1xuICAgICAgICBjb25zdCBzdHJlc3NlZEdhdGUgPSB0aGlzLmdhdGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHRoaXMuZ2F0ZXMubGVuZ3RoKV07XG4gICAgICAgIGNvbnN0IGlud2FyZCA9IG9zbW90aWNHcmFkaWVudCA+IDA7XG4gICAgICAgIGNvbnN0IGpvbHQgPSBpbndhcmQgPyAxMC41IDogLTEwLjU7XG4gICAgICAgIHRoaXMudm9sdW1lID0gTWF0aC5tYXgoNCwgTWF0aC5taW4oOTYsIHRoaXMudm9sdW1lICsgam9sdCkpO1xuICAgICAgICB0aGlzLmJsb3dvdXRGbGFzaCA9IDEuMDtcbiAgICAgICAgc3RyZXNzZWRHYXRlLmZsYXNoVGltZXIgPSAwLjc7XG4gICAgICAgIHRoaXMuZW1pdCgncHJlc3N1cmVCbG93b3V0Jywgc3RyZXNzZWRHYXRlLmFuZ2xlLCBpbndhcmQpO1xuICAgICAgICB0aGlzLmVtaXQoJ2Zsb2F0aW5nVGV4dCcsICdQUkVTU1VSRSBCTE9XT1VUIScsICcjZmY1Mjc3JywgTWF0aC5jb3Moc3RyZXNzZWRHYXRlLmFuZ2xlKSAqIDAuODUsIE1hdGguc2luKHN0cmVzc2VkR2F0ZS5hbmdsZSkgKiAwLjg1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnZvbHVtZSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgdGhpcy52b2x1bWUgKyB2b2x1bWVEZWx0YSkpO1xuXG4gICAgLy8gRGlzdG9ydGlvbiBpbnRlbnNpdHkgc2NhbGVzIHdpdGggaG93IGZhciB2b2x1bWUgaXMgZnJvbSBzYWZlIHpvbmUgKyBibG93b3V0XG4gICAgY29uc3QgZXhjZXNzRGlzdCA9IE1hdGgubWF4KDAsIFNBRkVfVk9MX01JTiAtIHRoaXMudm9sdW1lLCB0aGlzLnZvbHVtZSAtIFNBRkVfVk9MX01BWCkgLyAzMjtcbiAgICB0aGlzLmRpc3RvcnRpb25JbnRlbnNpdHkgPSBNYXRoLm1pbigxLCBleGNlc3NEaXN0ICogMC45NSArIHRoaXMuYmxvd291dEZsYXNoICogMC41KTtcblxuICAgIC8vIDcuIFNjb3JpbmcgJiBXYXJuaW5nc1xuICAgIGNvbnN0IGluU2FmZVpvbmUgPSB0aGlzLnZvbHVtZSA+PSBTQUZFX1ZPTF9NSU4gJiYgdGhpcy52b2x1bWUgPD0gU0FGRV9WT0xfTUFYO1xuICAgIGlmIChpblNhZmVab25lKSB7XG4gICAgICB0aGlzLnN0YWJsZVN0cmVhayArPSBjbGFtcGVkRHQ7XG4gICAgICBjb25zdCBtdWx0aXBsaWVyID0gdGhpcy5zdGFibGVTdHJlYWsgPiA4ID8gMiA6IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQoMTIgKiBtdWx0aXBsaWVyICogY2xhbXBlZER0ICogMTApIC8gMTA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhYmxlU3RyZWFrID0gMDtcbiAgICAgIGlmICgodGhpcy52b2x1bWUgPj0gV0FSTl9WT0xfTUFYIHx8IHRoaXMudm9sdW1lIDw9IFdBUk5fVk9MX01JTikgJiYgdGhpcy53YXJuaW5nUHVsc2VDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMud2FybmluZ1B1bHNlQ29vbGRvd24gPSAwLjg1O1xuICAgICAgICB0aGlzLmVtaXQoJ3dhcm5pbmdQdWxzZScsIHRoaXMudm9sdW1lID49IFdBUk5fVk9MX01BWCA/ICdseXNpcycgOiAnY3JlbmF0aW9uJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLmZsb29yKHRoaXMuc2NvcmUpO1xuICAgIH1cblxuICAgIC8vIDguIENoZWNrIEx5c2lzIC8gQ3JlbmF0aW9uIGZhaWx1cmVcbiAgICBpZiAodGhpcy5yZWNvdmVyeUludnVsbiA8PSAwICYmICh0aGlzLnZvbHVtZSA+PSA5OCB8fCB0aGlzLnZvbHVtZSA8PSAyKSkge1xuICAgICAgY29uc3QgcmVhc29uOiAnbHlzaXMnIHwgJ2NyZW5hdGlvbicgPSB0aGlzLnZvbHVtZSA+PSA5OCA/ICdseXNpcycgOiAnY3JlbmF0aW9uJztcbiAgICAgIHRoaXMubGl2ZXMgLT0gMTtcbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy5mYWlsUmVhc29uID0gcmVhc29uO1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLmZsb29yKHRoaXMuc2NvcmUpO1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgICAgdGhpcy5lbWl0KCdnYW1lT3ZlcicsIHJlYXNvbiwgdGhpcy5zY29yZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBFbWVyZ2VuY3kgY2VsbHVsYXIgcmVjb3ZlcnlcbiAgICAgICAgdGhpcy52b2x1bWUgPSA1MDtcbiAgICAgICAgdGhpcy5pbnRTb2x1dGUgPSBJU09UT05JQ19TT0xVVEU7XG4gICAgICAgIHRoaXMuZXh0U29sdXRlID0gdGhpcy5leHRTb2x1dGUgKiAwLjQgKyBJU09UT05JQ19TT0xVVEUgKiAwLjY7XG4gICAgICAgIHRoaXMudGVhcnMgPSBbXTtcbiAgICAgICAgdGhpcy5yZWNvdmVyeUludnVsbiA9IDIuNTtcbiAgICAgICAgdGhpcy5lbWl0KCdsaWZlTG9zdCcsIHJlYXNvbiwgdGhpcy5saXZlcyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gOS4gQ2hlY2sgV2F2ZSBDbGVhclxuICAgIGlmICh0aGlzLndhdmVUaW1lID49IGNmZy5kdXJhdGlvblNlYykge1xuICAgICAgY29uc3Qgd2F2ZUJvbnVzID0gMjAwICsgdGhpcy53YXZlTnVtYmVyICogNTA7XG4gICAgICB0aGlzLnNjb3JlID0gTWF0aC5mbG9vcih0aGlzLnNjb3JlICsgd2F2ZUJvbnVzKTtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgY29uc3QgY2xlYXJlZE51bSA9IHRoaXMud2F2ZU51bWJlcjtcbiAgICAgIHRoaXMubG9hZFdhdmUodGhpcy53YXZlTnVtYmVyICsgMSk7XG4gICAgICB0aGlzLmVtaXQoJ3dhdmVDbGVhcmVkJywgY2xlYXJlZE51bSwgdGhpcy53YXZlQ29uZmlnKTtcbiAgICB9XG5cbiAgICAvLyAxMC4gVXBkYXRlIGZsdWlkIHBhcnRpY2xlc1xuICAgIHRoaXMudXBkYXRlUGFydGljbGVzKGNsYW1wZWREdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZ3JhZCA9IHRoaXMuZ2V0T3Ntb3RpY0dyYWRpZW50KCk7IC8vID4wIHdhdGVyIGVudGVycywgPDAgd2F0ZXIgbGVhdmVzXG4gICAgY29uc3Qgc29sdXRlR3JhZCA9IHRoaXMuZXh0U29sdXRlIC0gdGhpcy5pbnRTb2x1dGU7IC8vID4wIHNvbHV0ZSBlbnRlcnMsIDwwIHNvbHV0ZSBsZWF2ZXNcbiAgICBjb25zdCBvcGVuQXFwcyA9IHRoaXMuZ2F0ZXMuZmlsdGVyKChnKSA9PiBnLmtpbmQgPT09ICdhcXVhcG9yaW4nICYmIGcub3Blbik7XG4gICAgY29uc3Qgb3BlbklvbnMgPSB0aGlzLmdhdGVzLmZpbHRlcigoZykgPT4gZy5raW5kID09PSAnc29sdXRlJyAmJiBnLm9wZW4pO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBwLnBoYXNlICs9IGR0ICogMy4yO1xuXG4gICAgICAvLyBBbWJpZW50IEJyb3duaWFuIHRoZXJtYWwgZHJpZnRcbiAgICAgIHAudnggKz0gKE1hdGguY29zKHAucGhhc2UgKiAxLjcgKyBwLnkgKiAzKSAqIDAuMzUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQpICogZHQ7XG4gICAgICBwLnZ5ICs9IChNYXRoLnNpbihwLnBoYXNlICogMS4zICsgcC54ICogMykgKiAwLjM1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40KSAqIGR0O1xuXG4gICAgICAvLyBTdWJ0bGUgZXh0cmFjZWxsdWxhciBzYWxpbml0eSB3YXZlIGN1cnJlbnRcbiAgICAgIGlmICghcC5pbnNpZGUpIHtcbiAgICAgICAgcC52eCArPSAwLjA4ICogZHQ7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIHN0cmVhbWluZyBhdHRyYWN0aW9uIHRvd2FyZCBvcGVuIGdhdGVzIG9yIG1lbWJyYW5lIHRlYXJzXG4gICAgICBsZXQgYXR0cmFjdGVkID0gZmFsc2U7XG4gICAgICBpZiAocC5raW5kID09PSAnd2F0ZXInICYmIChvcGVuQXFwcy5sZW5ndGggPiAwIHx8IHRoaXMudGVhcnMubGVuZ3RoID4gMCkpIHtcbiAgICAgICAgY29uc3QgZmxvd0luID0gZ3JhZCA+IDAuMDU7XG4gICAgICAgIGNvbnN0IGZsb3dPdXQgPSBncmFkIDwgLTAuMDU7XG4gICAgICAgIGlmICgoZmxvd0luICYmICFwLmluc2lkZSkgfHwgKGZsb3dPdXQgJiYgcC5pbnNpZGUpKSB7XG4gICAgICAgICAgLy8gRmluZCBuZWFyZXN0IG9wZW4gYXF1YXBvcmluIG9yIHRlYXJcbiAgICAgICAgICBsZXQgYmVzdEFuZ2xlOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICAgICAgICBsZXQgYmVzdERpc3QgPSAwLjY1O1xuICAgICAgICAgIGZvciAoY29uc3QgZyBvZiBvcGVuQXFwcykge1xuICAgICAgICAgICAgY29uc3QgZ3ggPSBNYXRoLmNvcyhnLmFuZ2xlKTtcbiAgICAgICAgICAgIGNvbnN0IGd5ID0gTWF0aC5zaW4oZy5hbmdsZSk7XG4gICAgICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChwLnggLSBneCwgcC55IC0gZ3kpO1xuICAgICAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgICAgIGJlc3RBbmdsZSA9IGcuYW5nbGU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRlYXJzKSB7XG4gICAgICAgICAgICBjb25zdCB0eCA9IE1hdGguY29zKHQuYW5nbGUpO1xuICAgICAgICAgICAgY29uc3QgdHkgPSBNYXRoLnNpbih0LmFuZ2xlKTtcbiAgICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHAueCAtIHR4LCBwLnkgLSB0eSk7XG4gICAgICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICAgICAgYmVzdEFuZ2xlID0gdC5hbmdsZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKGJlc3RBbmdsZSAhPT0gbnVsbCkge1xuICAgICAgICAgICAgY29uc3QgZ3ggPSBNYXRoLmNvcyhiZXN0QW5nbGUpICogKGZsb3dJbiA/IDAuNzIgOiAxLjI4KTtcbiAgICAgICAgICAgIGNvbnN0IGd5ID0gTWF0aC5zaW4oYmVzdEFuZ2xlKSAqIChmbG93SW4gPyAwLjcyIDogMS4yOCk7XG4gICAgICAgICAgICBjb25zdCBkeCA9IGd4IC0gcC54O1xuICAgICAgICAgICAgY29uc3QgZHkgPSBneSAtIHAueTtcbiAgICAgICAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgICAgICAgICAgY29uc3Qgc3BlZWQgPSAxLjYgKyBNYXRoLmFicyhncmFkKSAqIDEuODtcbiAgICAgICAgICAgIHAudnggKz0gKGR4IC8gbGVuKSAqIHNwZWVkICogZHQgKiA0O1xuICAgICAgICAgICAgcC52eSArPSAoZHkgLyBsZW4pICogc3BlZWQgKiBkdCAqIDQ7XG4gICAgICAgICAgICBhdHRyYWN0ZWQgPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdzb2x1dGUnICYmIChvcGVuSW9ucy5sZW5ndGggPiAwIHx8IHRoaXMudGVhcnMubGVuZ3RoID4gMCkpIHtcbiAgICAgICAgY29uc3QgZmxvd0luID0gc29sdXRlR3JhZCA+IDAuMDg7XG4gICAgICAgIGNvbnN0IGZsb3dPdXQgPSBzb2x1dGVHcmFkIDwgLTAuMDg7XG4gICAgICAgIGlmICgoZmxvd0luICYmICFwLmluc2lkZSkgfHwgKGZsb3dPdXQgJiYgcC5pbnNpZGUpKSB7XG4gICAgICAgICAgbGV0IGJlc3RBbmdsZTogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgICAgICAgbGV0IGJlc3REaXN0ID0gMC42MjtcbiAgICAgICAgICBmb3IgKGNvbnN0IGcgb2Ygb3BlbklvbnMpIHtcbiAgICAgICAgICAgIGNvbnN0IGd4ID0gTWF0aC5jb3MoZy5hbmdsZSk7XG4gICAgICAgICAgICBjb25zdCBneSA9IE1hdGguc2luKGcuYW5nbGUpO1xuICAgICAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocC54IC0gZ3gsIHAueSAtIGd5KTtcbiAgICAgICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgICAgICBiZXN0QW5nbGUgPSBnLmFuZ2xlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoYmVzdEFuZ2xlICE9PSBudWxsKSB7XG4gICAgICAgICAgICBjb25zdCBneCA9IE1hdGguY29zKGJlc3RBbmdsZSkgKiAoZmxvd0luID8gMC43MiA6IDEuMjgpO1xuICAgICAgICAgICAgY29uc3QgZ3kgPSBNYXRoLnNpbihiZXN0QW5nbGUpICogKGZsb3dJbiA/IDAuNzIgOiAxLjI4KTtcbiAgICAgICAgICAgIGNvbnN0IGR4ID0gZ3ggLSBwLng7XG4gICAgICAgICAgICBjb25zdCBkeSA9IGd5IC0gcC55O1xuICAgICAgICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgICAgICAgICBjb25zdCBzcGVlZCA9IDEuMyArIE1hdGguYWJzKHNvbHV0ZUdyYWQpICogMS41O1xuICAgICAgICAgICAgcC52eCArPSAoZHggLyBsZW4pICogc3BlZWQgKiBkdCAqIDQ7XG4gICAgICAgICAgICBwLnZ5ICs9IChkeSAvIGxlbikgKiBzcGVlZCAqIGR0ICogNDtcbiAgICAgICAgICAgIGF0dHJhY3RlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIERhbXBpbmdcbiAgICAgIHAudnggKj0gTWF0aC5wb3coMC4yNSwgZHQpO1xuICAgICAgcC52eSAqPSBNYXRoLnBvdygwLjI1LCBkdCk7XG5cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuXG4gICAgICBjb25zdCByID0gTWF0aC5oeXBvdChwLngsIHAueSkgfHwgMC4wMDE7XG4gICAgICBjb25zdCBueCA9IHAueCAvIHI7XG4gICAgICBjb25zdCBueSA9IHAueSAvIHI7XG5cbiAgICAgIGlmIChhdHRyYWN0ZWQpIHtcbiAgICAgICAgLy8gQWxsb3cgY3Jvc3NpbmcgdGhlIG1lbWJyYW5lIHNtb290aGx5IHdoZW4gc3RyZWFtaW5nXG4gICAgICAgIGlmIChwLmluc2lkZSAmJiByID4gMS4xMikge1xuICAgICAgICAgIHAuaW5zaWRlID0gZmFsc2U7XG4gICAgICAgIH0gZWxzZSBpZiAoIXAuaW5zaWRlICYmIHIgPCAwLjg4KSB7XG4gICAgICAgICAgcC5pbnNpZGUgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBLZWVwIHNlcGFyYXRlZCBieSB0aGUgcGhvc3Bob2xpcGlkIGJpbGF5ZXJcbiAgICAgICAgaWYgKHAuaW5zaWRlICYmIHIgPiAwLjg2KSB7XG4gICAgICAgICAgcC54ID0gbnggKiAwLjg2O1xuICAgICAgICAgIHAueSA9IG55ICogMC44NjtcbiAgICAgICAgICBwLnZ4IC09IG54ICogMC40O1xuICAgICAgICAgIHAudnkgLT0gbnkgKiAwLjQ7XG4gICAgICAgIH0gZWxzZSBpZiAoIXAuaW5zaWRlICYmIHIgPCAxLjE0KSB7XG4gICAgICAgICAgcC54ID0gbnggKiAxLjE0O1xuICAgICAgICAgIHAueSA9IG55ICogMS4xNDtcbiAgICAgICAgICBwLnZ4ICs9IG54ICogMC40O1xuICAgICAgICAgIHAudnkgKz0gbnkgKiAwLjQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gT3V0ZXIgY2hhbWJlciB3cmFwLWFyb3VuZCBib3VuZHNcbiAgICAgIGlmICghcC5pbnNpZGUgJiYgciA+IDIuMzUpIHtcbiAgICAgICAgY29uc3Qgd3JhcEFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICBjb25zdCB3cmFwUiA9IDEuMyArIE1hdGgucmFuZG9tKCkgKiAwLjk7XG4gICAgICAgIHAueCA9IE1hdGguY29zKHdyYXBBbmdsZSkgKiB3cmFwUjtcbiAgICAgICAgcC55ID0gTWF0aC5zaW4od3JhcEFuZ2xlKSAqIHdyYXBSO1xuICAgICAgICBwLnZ4ID0gMDtcbiAgICAgICAgcC52eSA9IDA7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNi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LFFBQU8sS0FBSztBQUFBLE1BQzNCLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU8sY0FBYztBQUFBLFFBQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsUUFDOUIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsYUFBYTtBQUFBLElBQ3ZCLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxjQUFjLGNBQWM7QUFBQSxNQUNyQztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFdBQVcsSUFBSSxHQUFHLENBQUM7QUFDeEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHdCQUFjLGVBQWUsRUFBRTtBQUFBLFFBQ2pDO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksSUFBSSxXQUFXLGFBQWEsY0FBYyxjQUFjLEVBQUUsV0FBVyxXQUFXO0FBQ2xGLHdCQUFjLFlBQVk7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLGNBQWMsY0FBYyxFQUFFLFdBQVcsVUFBVTtBQUNyRCx3QkFBYyxZQUFZO0FBQUEsUUFDNUI7QUFBQSxNQUNGO0FBQUEsTUFDQSxZQUFZO0FBQ1Ysc0JBQWMsZUFBZTtBQUFBLE1BQy9CO0FBQUEsTUFDQSxXQUFXLE9BQWU7QUFDeEIsWUFBSSxXQUFXLEtBQUs7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsZ0JBQWdCO0FBQ2QsWUFBSSxjQUFjO0FBQUEsTUFDcEI7QUFBQSxNQUNBLGlCQUFpQjtBQUNmLFlBQUksZUFBZTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxtQkFBbUI7QUFDakIsZUFBTyxJQUFJLGlCQUFpQjtBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
