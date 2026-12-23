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

  // ../tmp/pf-build-phaser-shim-tIObio/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-tIObio/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "ncfs_muted",
        defaultSfxMinGapMs: 65
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/pastoral_bgm.mp3",
        plant: "assets/audio/plant.wav",
        water: "assets/audio/water.wav",
        fertilize: "assets/audio/fertilize.wav",
        harvest: "assets/audio/harvest.wav",
        upgrade: "assets/audio/upgrade.wav",
        alert: "assets/audio/alert.wav",
        click: "assets/audio/click.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, jitter = 0.06) {
      this.audio.unlock();
      this.audio.playSfx(key, { jitter });
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/FarmScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/config.ts
  var NUM_PLOTS = 5;
  var STARTING_COINS = 45;
  var FERTILIZER_COST = 15;
  var IRRIGATE_COST = 2;
  var CROP_CONFIG = {
    clover: {
      label: "Red Clover",
      cost: 5,
      baseGrowSec: 11,
      nitrogenNeedPerSec: 0,
      nitrogenFixPerSec: 3.4,
      harvestCoins: 12,
      harvestScore: 30,
      tillOrganicN: 34
    },
    wheat: {
      label: "Golden Wheat",
      cost: 10,
      baseGrowSec: 13,
      nitrogenNeedPerSec: 3.2,
      nitrogenFixPerSec: 0,
      harvestCoins: 46,
      harvestScore: 120,
      tillOrganicN: 0
    },
    marigold: {
      label: "Marigold",
      cost: 10,
      baseGrowSec: 12,
      nitrogenNeedPerSec: 1.1,
      nitrogenFixPerSec: 0,
      harvestCoins: 24,
      harvestScore: 60,
      tillOrganicN: 8
    }
  };
  var UPGRADE_CONFIG = {
    soilLab: {
      name: "Soil Lab",
      costs: [40, 75, 115],
      descriptions: [
        "Unlocks live Bacteria readout & boosts Clover N\u2082 fixation +35%.",
        "Refines nitrifying cultures: Clover fixes N\u2082 +70% faster.",
        "Master bio-lab: Clover fixes N\u2082 +105% faster & restores soil microbes."
      ]
    },
    seedVault: {
      name: "Heirloom Vault",
      costs: [45, 80, 125],
      descriptions: [
        "Crops grow 22% faster, yield +20% coins, and resist heat & pests.",
        "Resilient heritage lines: +44% growth speed & +40% harvest value.",
        "Golden steward cultivars: +66% growth speed & +65% harvest value."
      ]
    },
    wetlandBuffer: {
      name: "Wetland Buffer",
      costs: [45, 85, 125],
      descriptions: [
        "Plants marsh reeds on the bank, filtering 50% of nitrate runoff.",
        "Deep cattail rootbed filters 72% of runoff & boosts pond O\u2082 recovery.",
        "Lush riparian marsh filters 90% of runoff & protects pond clarity."
      ]
    }
  };
  var SEASONS = [
    {
      seasonNumber: 1,
      name: "Spring Year 1",
      weather: "gentle_rain",
      weatherLabel: "Gentle Showers",
      isHazard: false,
      durationSec: 36,
      rainIntensity: 0.28,
      heatIntensity: 0.15,
      pestPressure: 0,
      tip: "Plant Clover on low-N plots to fix N\u2082 naturally, and Wheat on rich plots for harvest coins!"
    },
    {
      seasonNumber: 2,
      name: "Summer Year 1",
      weather: "heatwave",
      weatherLabel: "Heatwave",
      isHazard: true,
      durationSec: 36,
      rainIntensity: 0,
      heatIntensity: 0.92,
      pestPressure: 0.15,
      tip: "Heatwave! Soil moisture drops fast \u2014 use Irrigate (5) to keep crops thriving."
    },
    {
      seasonNumber: 3,
      name: "Autumn Year 1",
      weather: "heavy_rain",
      weatherLabel: "Heavy Rainstorm",
      isHazard: true,
      durationSec: 38,
      rainIntensity: 1,
      heatIntensity: 0.05,
      pestPressure: 0,
      tip: "Heavy Rainstorm! Excess Synthetic Fertilizer washes straight into the pond \u2014 rely on Clover!"
    },
    {
      seasonNumber: 4,
      name: "Spring Year 2",
      weather: "pest_outbreak",
      weatherLabel: "Pest Outbreak",
      isHazard: true,
      durationSec: 38,
      rainIntensity: 0.2,
      heatIntensity: 0.3,
      pestPressure: 0.95,
      tip: "Pest Outbreak! Plant Marigolds (3) next to Wheat to deter beetles from neighboring plots."
    },
    {
      seasonNumber: 5,
      name: "Summer Year 2",
      weather: "drought_pests",
      weatherLabel: "Scorching Pests",
      isHazard: true,
      durationSec: 40,
      rainIntensity: 0.05,
      heatIntensity: 0.85,
      pestPressure: 0.78,
      tip: "Dry heat + pests! Combine Marigold companions, Irrigation, and Clover rotations."
    },
    {
      seasonNumber: 6,
      name: "Autumn Year 2",
      weather: "monsoon",
      weatherLabel: "Monsoon Harvest",
      isHazard: true,
      durationSec: 42,
      rainIntensity: 1,
      heatIntensity: 0.1,
      pestPressure: 0.35,
      tip: "Final Season! Bring in a bumper Wheat harvest while keeping Pond O\u2082 healthy!"
    }
  ];
  var WETLAND_FILTER_RATES = [0, 0.5, 0.72, 0.9];

  // src/scenes/FarmScene.ts
  var FarmScene = class extends import_phaser.default.Scene {
    sim;
    layout;
    skyImage;
    barnImage;
    soilTile;
    wetlandSprite;
    backdropGfx;
    soilOverlayGfx;
    pondGfx;
    particleGfx;
    weatherGfx;
    cropSprites = [];
    pestSprites = [];
    plotHitZones = [];
    plotLabels = [];
    pondLabel;
    bufferLabel;
    fishVisuals = [];
    particles = [];
    hoveredPlotId = -1;
    animTime = 0;
    hudSyncTimer = 0;
    uiSyncCallback;
    onResizeBound;
    constructor() {
      super({ key: "FarmScene" });
    }
    attachSimulation(sim, onHudTick) {
      this.sim = sim;
      this.uiSyncCallback = onHudTick;
    }
    preload() {
      this.load.image("pastoral_sky", "assets/backgrounds/pastoral_sky.png");
      this.load.image("soil_cutaway", "assets/backgrounds/soil_cutaway.png");
      this.load.image("barn", "assets/sprites/barn.png");
      this.load.image("wetland_reeds", "assets/sprites/wetland_reeds.png");
      this.load.spritesheet("clover_stages", "assets/sprites/clover_stages_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("wheat_stages", "assets/sprites/wheat_stages_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("marigold_stages", "assets/sprites/marigold_stages_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("fish_swim", "assets/sprites/fish_swim_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("pest_fly", "assets/sprites/pest_fly_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.hoveredPlotId = -1;
      this.particles = [];
      this.cropSprites = [];
      this.pestSprites = [];
      this.plotHitZones = [];
      this.plotLabels = [];
      this.fishVisuals = [];
      if (!this.anims.exists("fish_swim_loop")) {
        this.anims.create({
          key: "fish_swim_loop",
          frames: this.anims.generateFrameNumbers("fish_swim", { start: 0, end: 24 }),
          frameRate: 10,
          repeat: -1
        });
      }
      if (!this.anims.exists("pest_fly_loop")) {
        this.anims.create({
          key: "pest_fly_loop",
          frames: this.anims.generateFrameNumbers("pest_fly", { start: 6, end: 18 }),
          frameRate: 12,
          repeat: -1
        });
      }
      this.skyImage = this.add.image(0, 0, "pastoral_sky").setOrigin(0.5, 0).setDepth(0);
      this.barnImage = this.add.image(0, 0, "barn").setOrigin(0, 1).setDepth(3);
      this.soilTile = this.add.tileSprite(0, 0, 800, 300, "soil_cutaway").setOrigin(0, 0).setDepth(4);
      this.backdropGfx = this.add.graphics().setDepth(5);
      this.soilOverlayGfx = this.add.graphics().setDepth(8);
      this.pondGfx = this.add.graphics().setDepth(6);
      this.wetlandSprite = this.add.image(0, 0, "wetland_reeds").setOrigin(0.5, 0.94).setDepth(12).setVisible(false);
      for (let i = 0; i < NUM_PLOTS; i++) {
        const crop = this.add.sprite(0, 0, "clover_stages", 0).setOrigin(0.5, 0.95).setDepth(11).setVisible(false);
        this.cropSprites.push(crop);
        const pest = this.add.sprite(0, 0, "pest_fly", 6).setOrigin(0.5, 0.5).setDepth(14).setVisible(false);
        pest.play("pest_fly_loop");
        this.pestSprites.push(pest);
        const label = this.add.text(0, 0, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#fdf5e2",
          backgroundColor: "rgba(42, 26, 15, 0.72)",
          padding: { x: 6, y: 3 },
          align: "center"
        }).setOrigin(0.5, 0.5).setDepth(16);
        this.plotLabels.push(label);
        const zone = this.add.zone(0, 0, 100, 200).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true }).setDepth(20);
        zone.on("pointerover", () => {
          this.hoveredPlotId = i;
        });
        zone.on("pointerout", () => {
          if (this.hoveredPlotId === i) this.hoveredPlotId = -1;
        });
        zone.on("pointerdown", () => {
          if (this.sim) {
            this.sim.interactPlot(i);
          }
        });
        this.plotHitZones.push(zone);
      }
      for (let i = 0; i < 5; i++) {
        const fish = this.add.sprite(0, 0, "fish_swim", i * 5 % 25).setOrigin(0.5, 0.5).setDepth(9);
        fish.play("fish_swim_loop");
        this.fishVisuals.push({
          sprite: fish,
          vx: (i % 2 === 0 ? 1 : -1) * (24 + i * 5),
          baseDepthFrac: 0.28 + i * 0.13,
          phase: i * 1.4
        });
      }
      this.pondLabel = this.add.text(0, 0, "Farm Pond", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        color: "#f7f3e3",
        backgroundColor: "rgba(20, 56, 70, 0.75)",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(16);
      this.bufferLabel = this.add.text(0, 0, "Wetland Buffer", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        color: "#eaffde",
        backgroundColor: "rgba(32, 74, 38, 0.82)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0.5).setDepth(16).setVisible(false);
      this.particleGfx = this.add.graphics().setDepth(15);
      this.weatherGfx = this.add.graphics().setDepth(18);
      if (this.sim) {
        this.bindSimVisualEvents();
      }
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
    }
    bindSimVisualEvents() {
      this.sim.events.on("planted", ({ plotId, crop }) => {
        const cx = this.getPlotCenterX(plotId);
        const label = crop === "clover" ? "Clover Planted!" : crop === "wheat" ? "Wheat Sown!" : "Marigold Planted!";
        this.spawnFloatingText(cx, this.layout.groundY - 58, label, "#f4ffda");
      });
      this.sim.events.on("irrigated", ({ plotId }) => {
        const cx = this.getPlotCenterX(plotId);
        for (let k = 0; k < 12; k++) {
          this.particles.push({
            x: cx + (Math.random() - 0.5) * this.layout.plotWidth * 0.7,
            y: this.layout.groundY - 50 - Math.random() * 25,
            vx: (Math.random() - 0.5) * 18,
            vy: 55 + Math.random() * 45,
            life: 0,
            maxLife: 0.75,
            radius: 3.5,
            color: 6083839,
            kind: "water"
          });
        }
        this.spawnFloatingText(cx, this.layout.groundY - 64, "+Water!", "#a8ecff");
      });
      this.sim.events.on("fertilized", ({ plotId }) => {
        const cx = this.getPlotCenterX(plotId);
        this.spawnFloatingText(cx, this.layout.groundY - 68, "+44 Fast N (Runoff Risk!)", "#ffe094");
      });
      this.sim.events.on("harvested", ({ plotId, crop, coins, bonusN }) => {
        const cx = this.getPlotCenterX(plotId);
        const msg = bonusN > 0 ? `+$${coins} \xB7 +${bonusN} Soil N!` : `+$${coins} ${crop === "wheat" ? "Wheat!" : "Harvest!"}`;
        this.spawnFloatingText(cx, this.layout.groundY - 72, msg, "#fff29c");
      });
      this.sim.events.on("n2_fixed", ({ plotId }) => {
        const cx = this.getPlotCenterX(plotId);
        for (let k = 0; k < 3; k++) {
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 34,
            y: this.layout.groundY - 75 - Math.random() * 35,
            vx: (Math.random() - 0.5) * 8,
            vy: 42 + Math.random() * 14,
            life: 0,
            maxLife: 2.2,
            radius: 3.2,
            color: 12514815,
            kind: "n2"
          });
        }
        for (let k = 0; k < 4; k++) {
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 30,
            y: this.layout.groundY + 34 + Math.random() * 26,
            vx: (Math.random() - 0.5) * 24,
            vy: (Math.random() - 0.5) * 16,
            life: 0,
            maxLife: 1.5,
            radius: 3.6,
            color: 16769126,
            kind: "nitrate"
          });
        }
      });
      this.sim.events.on("runoff", ({ plotId, filtered }) => {
        const startX = this.getPlotCenterX(plotId);
        const targetX = filtered ? this.layout.pondStartX - 18 : this.layout.pondStartX + 36;
        const dist = Math.max(40, targetX - startX);
        for (let k = 0; k < 5; k++) {
          this.particles.push({
            x: startX + Math.random() * 20,
            y: this.layout.groundY + 32 + Math.random() * 48,
            vx: dist / 1.35,
            vy: 8 + Math.random() * 10,
            life: 0,
            maxLife: 1.35,
            radius: 4,
            color: filtered ? 7136146 : 5023487,
            kind: "runoff"
          });
        }
      });
      this.sim.events.on("crop_mature", ({ plotId }) => {
        const cx = this.getPlotCenterX(plotId);
        this.spawnFloatingText(cx, this.layout.groundY - 82, "Ready to Harvest!", "#fff9b0");
      });
    }
    spawnFloatingText(x, y, text, color) {
      const txt = this.add.text(x, y, text, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#2c190c",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(25);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 1450,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    layoutScene(width, height) {
      const w = Math.max(320, width);
      const h = Math.max(320, height);
      const groundY = Math.round(h * 0.52);
      const pondStartX = Math.round(w * 0.65);
      const pondWidth = w - pondStartX;
      const pondWaterTopY = groundY + 12;
      const pondBedY = Math.round(h * 0.86);
      const farmStartX = Math.round(w * 0.085);
      const farmEndX = pondStartX - Math.round(w * 0.045);
      const farmWidth = Math.max(220, farmEndX - farmStartX);
      const plotGap = Math.max(6, Math.round(farmWidth * 0.022));
      const plotWidth = (farmWidth - plotGap * (NUM_PLOTS - 1)) / NUM_PLOTS;
      this.layout = {
        width: w,
        height: h,
        groundY,
        pondStartX,
        pondWidth,
        pondWaterTopY,
        pondBedY,
        farmStartX,
        farmWidth,
        plotWidth,
        plotGap,
        soilTopY: groundY,
        soilHeight: h - groundY
      };
      const skyScale = Math.max(w / 2048, (groundY + 70) / 720);
      this.skyImage.setPosition(w * 0.5, 0).setScale(skyScale);
      const barnScale = Math.min(0.38, w * 0.12 / 310);
      this.barnImage.setPosition(6, groundY + 6).setScale(barnScale);
      this.soilTile.setPosition(0, groundY - 4);
      this.soilTile.setSize(pondStartX + 36, h - groundY + 8);
      const soilScaleY = (h - groundY + 16) / 1024;
      this.soilTile.setTileScale(soilScaleY, soilScaleY);
      const reedScale = Math.min(0.36, h * 0.24 / 360);
      this.wetlandSprite.setPosition(pondStartX - Math.max(18, w * 0.02), groundY + 10).setScale(reedScale);
      this.bufferLabel.setPosition(pondStartX - Math.max(18, w * 0.02), groundY + 34);
      const compact = h < 480;
      const cropTargetH = Math.min(plotWidth * 1.15, h * (compact ? 0.25 : 0.23));
      const cropScale = cropTargetH / 410;
      for (let i = 0; i < NUM_PLOTS; i++) {
        const cx = this.getPlotCenterX(i);
        this.cropSprites[i].setPosition(cx, groundY + 4).setScale(cropScale);
        this.pestSprites[i].setPosition(cx, groundY - cropTargetH * 0.62).setScale(cropScale * 0.9);
        this.plotHitZones[i].setPosition(cx, groundY + 10);
        this.plotHitZones[i].setSize(plotWidth + plotGap * 0.5, h * 0.44);
        this.plotLabels[i].setPosition(cx, Math.min(h - (compact ? 74 : 96), groundY + (compact ? 74 : 112))).setFontSize(compact ? "10px" : "11.5px");
      }
      this.pondLabel.setPosition(pondStartX + pondWidth * 0.52, Math.min(h - (compact ? 72 : 92), pondBedY - 12)).setFontSize(compact ? "11.5px" : "13.5px");
      const fishScale = Math.min(0.28, pondWidth * 0.16 / 220);
      for (let i = 0; i < this.fishVisuals.length; i++) {
        const fv = this.fishVisuals[i];
        const fx = pondStartX + 44 + (i + 0.5) / this.fishVisuals.length * Math.max(40, pondWidth - 84);
        const fy = pondWaterTopY + fv.baseDepthFrac * (pondBedY - pondWaterTopY);
        fv.sprite.setPosition(fx, fy).setScale(fishScale);
      }
    }
    getPlotCenterX(plotId) {
      return this.layout.farmStartX + plotId * (this.layout.plotWidth + this.layout.plotGap) + this.layout.plotWidth * 0.5;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.animTime += dt;
      if (this.sim) {
        this.sim.step(dt);
        this.hudSyncTimer += dt;
        if (this.hudSyncTimer >= 0.15) {
          this.hudSyncTimer = 0;
          this.uiSyncCallback?.();
        }
      }
      this.updateWeatherAndSky(dt);
      this.renderFarmAndSoil();
      this.renderPondAndFish(dt);
      this.updateAndRenderParticles(dt);
    }
    updateWeatherAndSky(dt) {
      const season = this.sim?.getCurrentSeason();
      const rain = season ? season.rainIntensity : 0;
      const heat = season ? season.heatIntensity : 0;
      if (rain >= 0.65) {
        this.skyImage.setTint(11913688);
      } else if (heat >= 0.7) {
        this.skyImage.setTint(16769456);
      } else {
        this.skyImage.clearTint();
      }
      if (rain > 0.1) {
        const count = rain >= 0.8 ? 4 : 1;
        for (let i = 0; i < count; i++) {
          this.particles.push({
            x: Math.random() * (this.layout.width + 80),
            y: -10,
            vx: -65,
            vy: 360 + Math.random() * 140,
            life: 0,
            maxLife: 1.4,
            radius: 1.8,
            color: 14086399,
            kind: "rain"
          });
        }
      }
      this.weatherGfx.clear();
      if (heat >= 0.7) {
        const pulse = 0.08 + Math.sin(this.animTime * 2.4) * 0.03;
        this.weatherGfx.fillStyle(16758832, pulse);
        this.weatherGfx.fillRect(0, 0, this.layout.width, this.layout.groundY);
      } else if (rain >= 0.75) {
        this.weatherGfx.fillStyle(2968166, 0.16);
        this.weatherGfx.fillRect(0, 0, this.layout.width, this.layout.height);
      }
      if (this.particles.length > 160) {
        this.particles.splice(0, this.particles.length - 160);
      }
      void dt;
    }
    renderFarmAndSoil() {
      if (!this.sim) return;
      const { groundY, pondStartX, plotWidth } = this.layout;
      this.backdropGfx.clear();
      this.soilOverlayGfx.clear();
      this.backdropGfx.fillStyle(5410611, 1);
      this.backdropGfx.fillRect(0, groundY - 8, pondStartX + 12, 14);
      this.backdropGfx.fillStyle(7516998, 1);
      this.backdropGfx.fillRect(0, groundY - 8, pondStartX + 6, 5);
      const hasWetland = this.sim.upgrades.wetlandBuffer > 0;
      this.wetlandSprite.setVisible(hasWetland);
      this.bufferLabel.setVisible(hasWetland);
      if (hasWetland) {
        this.bufferLabel.setText(`Buffer Lv${this.sim.upgrades.wetlandBuffer}`);
        const rx = this.wetlandSprite.x;
        this.soilOverlayGfx.lineStyle(2.5, 4554808, 0.75);
        for (let r = -2; r <= 2; r++) {
          this.soilOverlayGfx.beginPath();
          this.soilOverlayGfx.moveTo(rx + r * 7, groundY + 6);
          this.soilOverlayGfx.lineTo(rx + r * 11, groundY + 75 + Math.abs(r) * 8);
          this.soilOverlayGfx.strokePath();
        }
      }
      for (let i = 0; i < NUM_PLOTS; i++) {
        const plot = this.sim.plots[i];
        const cx = this.getPlotCenterX(i);
        const leftX = cx - plotWidth * 0.5;
        const isHovered = this.hoveredPlotId === i && this.sim.screen === "playing";
        const richAlpha = plot.soilNitrogen / 100 * 0.28;
        if (richAlpha > 0.03) {
          this.soilOverlayGfx.fillStyle(2627594, richAlpha);
          this.soilOverlayGfx.fillRoundedRect(leftX + 3, groundY + 6, plotWidth - 6, 125, 8);
        }
        if (plot.protectedByCompanion) {
          this.soilOverlayGfx.lineStyle(2, 16758840, 0.45);
          this.soilOverlayGfx.strokeRoundedRect(leftX + 2, groundY - 7, plotWidth - 4, 15, 6);
        }
        if (isHovered) {
          this.soilOverlayGfx.lineStyle(2.5, 16774064, 0.92);
          this.soilOverlayGfx.strokeRoundedRect(leftX, groundY - 9, plotWidth, 144, 10);
        }
        const soilMoundColor = plot.moisture < 28 ? 10253131 : 6044193;
        this.backdropGfx.fillStyle(soilMoundColor, 1);
        this.backdropGfx.fillRoundedRect(leftX + 4, groundY - 5, plotWidth - 8, 12, 5);
        if (plot.syntheticNitrate > 2) {
          const dotCount = Math.min(14, Math.ceil(plot.syntheticNitrate / 7));
          this.soilOverlayGfx.fillStyle(6211327, 0.85);
          for (let d = 0; d < dotCount; d++) {
            const dx = leftX + 12 + d * 29 % Math.max(20, Math.floor(plotWidth - 24));
            const dy = groundY + 14 + d * 17 % 34;
            this.soilOverlayGfx.fillCircle(dx, dy, 2.7);
          }
        }
        const sprite = this.cropSprites[i];
        const pest = this.pestSprites[i];
        if (plot.crop) {
          const texKey = {
            clover: "clover_stages",
            wheat: "wheat_stages",
            marigold: "marigold_stages"
          };
          const stageFrame = plot.growth < 0.35 ? 0 : plot.growth < 0.82 ? 1 : 2;
          if (sprite.texture.key !== texKey[plot.crop]) {
            sprite.setTexture(texKey[plot.crop], stageFrame);
          } else {
            sprite.setFrame(stageFrame);
          }
          sprite.setVisible(true);
          const sway = Math.sin(this.animTime * 2.2 + i * 1.1) * 0.035;
          sprite.setRotation(sway);
          if (plot.growth >= 1) {
            const glow = 0.85 + Math.sin(this.animTime * 5 + i) * 0.15;
            sprite.setTint(import_phaser.default.Display.Color.GetColor(255, Math.round(240 * glow + 15), 185));
            this.soilOverlayGfx.fillStyle(16771179, 0.9);
            this.soilOverlayGfx.fillCircle(cx, groundY - 6, 4.5);
          } else if (plot.moisture < 22) {
            sprite.setTint(14268556);
          } else {
            sprite.clearTint();
          }
          const rootDepth = 20 + plot.growth * 58;
          this.soilOverlayGfx.lineStyle(2, 14271132, 0.82);
          const branches = [-0.35, -0.15, 0, 0.15, 0.35];
          for (const b of branches) {
            this.soilOverlayGfx.beginPath();
            this.soilOverlayGfx.moveTo(cx, groundY + 6);
            this.soilOverlayGfx.lineTo(cx + b * plotWidth * 0.7, groundY + 6 + rootDepth);
            this.soilOverlayGfx.strokePath();
          }
          if (plot.crop === "clover") {
            const pulse = 0.65 + Math.sin(this.animTime * 4 + i) * 0.35;
            for (let n = 0; n < branches.length; n++) {
              const nx = cx + branches[n] * plotWidth * 0.52;
              const ny = groundY + 18 + (0.35 + n % 2 * 0.35) * rootDepth;
              this.soilOverlayGfx.fillStyle(16771701, 0.25 * pulse);
              this.soilOverlayGfx.fillCircle(nx, ny, 7.5);
              this.soilOverlayGfx.fillStyle(16774328, 0.95);
              this.soilOverlayGfx.fillCircle(nx, ny, 3.6);
            }
          }
          if (plot.hasPests) {
            pest.setVisible(true);
            pest.x = cx + Math.sin(this.animTime * 4.5 + i) * 16;
            pest.y = groundY - 52 + Math.cos(this.animTime * 6 + i) * 7;
          } else {
            pest.setVisible(false);
          }
        } else {
          sprite.setVisible(false);
          pest.setVisible(false);
        }
        const totalN = Math.round(plot.soilNitrogen + plot.syntheticNitrate);
        const waterPct = Math.round(plot.moisture);
        const showBac = this.sim.upgrades.soilLab > 0;
        const bacText = showBac ? ` \xB7 B:${Math.round(plot.soilBacteria)}` : "";
        const synWarn = plot.syntheticNitrate > 12 ? "!" : "";
        this.plotLabels[i].setText(`N:${totalN}${synWarn} \xB7 H\u2082O:${waterPct}%${bacText}`);
      }
    }
    renderPondAndFish(dt) {
      if (!this.sim) return;
      const { width, height, groundY, pondStartX, pondWidth, pondWaterTopY, pondBedY } = this.layout;
      const pond = this.sim.pond;
      this.pondGfx.clear();
      this.pondGfx.fillStyle(5190945, 1);
      this.pondGfx.fillRect(pondStartX - 10, groundY + 4, pondWidth + 10, height - groundY);
      const algaeFrac = import_phaser.default.Math.Clamp(pond.algaeBloom / 100, 0, 1);
      const r = Math.round(import_phaser.default.Math.Linear(38, 86, algaeFrac));
      const g = Math.round(import_phaser.default.Math.Linear(154, 128, algaeFrac));
      const b = Math.round(import_phaser.default.Math.Linear(186, 62, algaeFrac));
      const waterColor = import_phaser.default.Display.Color.GetColor(r, g, b);
      const deepR = Math.round(import_phaser.default.Math.Linear(20, 44, algaeFrac));
      const deepG = Math.round(import_phaser.default.Math.Linear(94, 72, algaeFrac));
      const deepB = Math.round(import_phaser.default.Math.Linear(126, 36, algaeFrac));
      const deepWaterColor = import_phaser.default.Display.Color.GetColor(deepR, deepG, deepB);
      this.pondGfx.fillStyle(waterColor, 0.92);
      this.pondGfx.fillRect(pondStartX, pondWaterTopY, pondWidth, (pondBedY - pondWaterTopY) * 0.55);
      this.pondGfx.fillStyle(deepWaterColor, 0.95);
      this.pondGfx.fillRect(
        pondStartX,
        pondWaterTopY + (pondBedY - pondWaterTopY) * 0.5,
        pondWidth,
        (pondBedY - pondWaterTopY) * 0.52
      );
      this.pondGfx.fillStyle(9073233, 1);
      this.pondGfx.fillRect(pondStartX, pondBedY, pondWidth, height - pondBedY);
      this.pondGfx.lineStyle(3, 12514047, 0.72);
      this.pondGfx.beginPath();
      for (let x = pondStartX; x <= width; x += 14) {
        const wy = pondWaterTopY + Math.sin(this.animTime * 2.6 + x * 0.04) * 2.5;
        if (x === pondStartX) this.pondGfx.moveTo(x, wy);
        else this.pondGfx.lineTo(x, wy);
      }
      this.pondGfx.strokePath();
      const plantCount = 4;
      this.pondGfx.lineStyle(3, 3902546, 0.85);
      for (let p = 0; p < plantCount; p++) {
        const px = pondStartX + 32 + p / plantCount * (pondWidth - 52);
        const sway = Math.sin(this.animTime * 1.8 + p) * 8;
        this.pondGfx.beginPath();
        this.pondGfx.moveTo(px, pondBedY + 2);
        this.pondGfx.lineTo(px + sway, pondBedY - 38 - p % 2 * 14);
        this.pondGfx.strokePath();
      }
      if (pond.algaeBloom > 6) {
        const matThickness = 5 + pond.algaeBloom / 100 * 24;
        this.pondGfx.fillStyle(5089330, 0.88);
        this.pondGfx.fillRect(pondStartX, pondWaterTopY - 2, pondWidth, matThickness);
        this.pondGfx.fillStyle(8377922, 0.68);
        for (let bx = pondStartX + 18; bx < width - 12; bx += 34) {
          const rad = 5 + pond.algaeBloom / 100 * 6;
          this.pondGfx.fillCircle(bx, pondWaterTopY + matThickness * 0.4, rad);
        }
        if (Math.random() < pond.algaeBloom / 100 * 0.35) {
          this.particles.push({
            x: pondStartX + 14 + Math.random() * (pondWidth - 28),
            y: pondWaterTopY + matThickness,
            vx: (Math.random() - 0.5) * 8,
            vy: 18 + Math.random() * 14,
            life: 0,
            maxLife: 3,
            radius: 3.2,
            color: 6059307,
            kind: "decay"
          });
        }
      }
      if (Math.random() < pond.dissolvedOxygen / 100 * 0.22) {
        this.particles.push({
          x: pondStartX + 18 + Math.random() * (pondWidth - 36),
          y: pondBedY - 8,
          vx: (Math.random() - 0.5) * 6,
          vy: -(24 + Math.random() * 20),
          life: 0,
          maxLife: 2.5,
          radius: 2.8,
          color: 14285311,
          kind: "bubble"
        });
      }
      const minX = pondStartX + 36;
      const maxX = Math.max(minX + 20, width - 36);
      const speedFactor = pond.dissolvedOxygen > 40 ? 1 : 0.4;
      for (let i = 0; i < this.fishVisuals.length; i++) {
        const fv = this.fishVisuals[i];
        const alive = i < pond.fishAlive;
        const sp = fv.sprite;
        if (!alive) {
          sp.setFlipY(true);
          sp.y = import_phaser.default.Math.Linear(sp.y, pondWaterTopY + 14, dt * 1.6);
          sp.setTint(10137758);
          sp.anims.pause();
          continue;
        }
        sp.setFlipY(false);
        sp.clearTint();
        if (sp.anims.isPaused) sp.anims.resume();
        sp.x += fv.vx * speedFactor * dt;
        if (sp.x > maxX) {
          sp.x = maxX;
          fv.vx = -Math.abs(fv.vx);
        } else if (sp.x < minX) {
          sp.x = minX;
          fv.vx = Math.abs(fv.vx);
        }
        sp.setFlipX(fv.vx < 0);
        const targetFrac = pond.dissolvedOxygen < 45 ? 0.18 + i * 0.04 : fv.baseDepthFrac;
        const targetY = pondWaterTopY + targetFrac * (pondBedY - pondWaterTopY) + Math.sin(this.animTime * 2.1 + fv.phase) * 6;
        sp.y = import_phaser.default.Math.Linear(sp.y, targetY, dt * 2.2);
      }
      const algaePct = Math.round(pond.algaeBloom);
      const doPct = Math.round(pond.dissolvedOxygen);
      this.pondLabel.setText(
        `Pond O\u2082: ${doPct}% \xB7 Algae: ${algaePct}% \xB7 Fish: ${pond.fishAlive}/5`
      );
    }
    updateAndRenderParticles(dt) {
      this.particleGfx.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        if (p.kind === "rain") {
          this.particleGfx.lineStyle(1.6, p.color, 0.55 * alpha);
          this.particleGfx.beginPath();
          this.particleGfx.moveTo(p.x, p.y);
          this.particleGfx.lineTo(p.x + 5, p.y - 16);
          this.particleGfx.strokePath();
        } else if (p.kind === "bubble") {
          this.particleGfx.lineStyle(1.4, p.color, 0.8 * alpha);
          this.particleGfx.strokeCircle(p.x, p.y, p.radius);
        } else {
          this.particleGfx.fillStyle(p.color, 0.9 * alpha);
          this.particleGfx.fillCircle(p.x, p.y, p.radius);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }
  var FarmSimulation = class {
    events = new eventemitter3_default();
    screen = "title";
    paused = false;
    selectedTool = "clover";
    coins = STARTING_COINS;
    score = 0;
    seasonIndex = 0;
    seasonElapsed = 0;
    plots = [];
    pond = this.createInitialPond();
    upgrades = {
      soilLab: 0,
      seedVault: 0,
      wetlandBuffer: 0
    };
    seasonHarvests = 0;
    seasonCoinsEarned = 0;
    seasonRunoffEvents = 0;
    runoffVisualAccum = 0;
    n2VisualAccum = 0;
    lowDoAlertCooldown = 0;
    dryAlertCooldown = 0;
    pestAlertCooldown = 0;
    constructor() {
      this.resetWorldForDemo();
    }
    createInitialPond() {
      return {
        nitrate: 4,
        algaeBloom: 3,
        decayingAlgae: 1,
        dissolvedOxygen: 92,
        fishAlive: 5,
        lowOxygenTimer: 0
      };
    }
    getCurrentSeason() {
      return SEASONS[clamp(this.seasonIndex, 0, SEASONS.length - 1)];
    }
    getSeasonTimeLeft() {
      return Math.max(0, this.getCurrentSeason().durationSec - this.seasonElapsed);
    }
    resetWorldForDemo() {
      this.screen = "title";
      this.paused = false;
      this.selectedTool = "clover";
      this.coins = STARTING_COINS;
      this.score = 0;
      this.seasonIndex = 0;
      this.seasonElapsed = 0;
      this.seasonHarvests = 0;
      this.seasonCoinsEarned = 0;
      this.seasonRunoffEvents = 0;
      this.upgrades = { soilLab: 0, seedVault: 0, wetlandBuffer: 0 };
      this.pond = this.createInitialPond();
      this.plots = [
        this.makePlot(0, "clover", 0.72, 58, 0, 74, 78),
        this.makePlot(1, "wheat", 0.52, 66, 0, 56, 75),
        this.makePlot(2, null, 0, 26, 0, 42, 72),
        this.makePlot(3, null, 0, 74, 0, 62, 76),
        this.makePlot(4, "marigold", 0.65, 50, 0, 58, 74)
      ];
      this.recomputeCompanionProtection();
      this.events.emit("state_changed");
    }
    startNewGame() {
      this.resetWorldForDemo();
      this.screen = "playing";
      this.events.emit("state_changed");
    }
    makePlot(id, crop, growth, soilNitrogen, syntheticNitrate, soilBacteria, moisture) {
      return {
        id,
        crop,
        growth,
        soilNitrogen,
        syntheticNitrate,
        soilBacteria,
        moisture,
        pestDamage: 0,
        hasPests: false,
        protectedByCompanion: false,
        lastCrop: null,
        matureNotified: growth >= 1
      };
    }
    selectTool(tool) {
      this.selectedTool = tool;
      this.events.emit("state_changed");
    }
    interactPlot(plotId) {
      if (this.screen !== "playing") return false;
      const plot = this.plots[plotId];
      if (!plot) return false;
      if (plot.crop && plot.growth >= 1) {
        return this.harvestPlot(plot);
      }
      if (this.selectedTool === "harvest") {
        if (!plot.crop) {
          this.events.emit("alert", {
            message: "Plot is empty \u2014 select Clover, Wheat, or Marigold to plant.",
            severity: "info"
          });
        } else {
          this.events.emit("alert", {
            message: `${CROP_CONFIG[plot.crop].label} is still growing (${Math.round(plot.growth * 100)}%).`,
            severity: "info"
          });
        }
        return false;
      }
      if (this.selectedTool === "irrigate") {
        if (plot.moisture >= 96) {
          this.events.emit("alert", {
            message: "Soil is already well watered!",
            severity: "info"
          });
          return false;
        }
        if (this.coins < IRRIGATE_COST) {
          this.events.emit("alert", {
            message: `Need $${IRRIGATE_COST} to irrigate!`,
            severity: "warn"
          });
          return false;
        }
        this.coins -= IRRIGATE_COST;
        plot.moisture = 100;
        this.events.emit("irrigated", { plotId });
        this.events.emit("state_changed");
        return true;
      }
      if (this.selectedTool === "fertilizer") {
        if (this.coins < FERTILIZER_COST) {
          this.events.emit("alert", {
            message: `Need $${FERTILIZER_COST} for Synthetic Fertilizer!`,
            severity: "warn"
          });
          return false;
        }
        this.coins -= FERTILIZER_COST;
        plot.syntheticNitrate = clamp(plot.syntheticNitrate + 44, 0, 100);
        plot.soilBacteria = clamp(plot.soilBacteria - 6, 15, 100);
        this.events.emit("fertilized", { plotId });
        if (this.getCurrentSeason().rainIntensity >= 0.6) {
          this.events.emit("alert", {
            message: "Warning: Rain will wash synthetic nitrate into the pond!",
            severity: "warn"
          });
        }
        this.events.emit("state_changed");
        return true;
      }
      const crop = this.selectedTool;
      if (plot.crop !== null) {
        this.events.emit("alert", {
          message: "Wait for this crop to mature before replanting.",
          severity: "info"
        });
        return false;
      }
      const cfg = CROP_CONFIG[crop];
      if (this.coins < cfg.cost) {
        this.events.emit("alert", {
          message: `Need $${cfg.cost} to plant ${cfg.label}!`,
          severity: "warn"
        });
        return false;
      }
      this.coins -= cfg.cost;
      plot.crop = crop;
      plot.growth = 0.04;
      plot.pestDamage = 0;
      plot.hasPests = false;
      plot.matureNotified = false;
      this.recomputeCompanionProtection();
      this.events.emit("planted", { plotId, crop });
      this.events.emit("state_changed");
      return true;
    }
    harvestAllMature() {
      if (this.screen !== "playing") return 0;
      let count = 0;
      for (const plot of this.plots) {
        if (plot.crop && plot.growth >= 1) {
          if (this.harvestPlot(plot)) count++;
        }
      }
      return count;
    }
    harvestPlot(plot) {
      if (!plot.crop || plot.growth < 1) return false;
      const crop = plot.crop;
      const cfg = CROP_CONFIG[crop];
      const seedYieldMult = 1 + this.upgrades.seedVault * 0.22;
      const rotationBonus = crop === "wheat" && plot.lastCrop === "clover" ? 1.2 : 1;
      const healthFactor = clamp(1 - plot.pestDamage * 0.45, 0.45, 1);
      const coinsEarned = Math.round(
        cfg.harvestCoins * seedYieldMult * rotationBonus * healthFactor
      );
      const scoreEarned = Math.round(
        cfg.harvestScore * seedYieldMult * rotationBonus * healthFactor
      );
      this.coins += coinsEarned;
      this.score += scoreEarned;
      this.seasonHarvests += 1;
      this.seasonCoinsEarned += coinsEarned;
      let bonusN = 0;
      if (cfg.tillOrganicN > 0) {
        const labMult = 1 + this.upgrades.soilLab * 0.25;
        bonusN = Math.round(cfg.tillOrganicN * labMult);
        plot.soilNitrogen = clamp(plot.soilNitrogen + bonusN, 0, 100);
        plot.soilBacteria = clamp(plot.soilBacteria + 14, 0, 100);
      }
      plot.lastCrop = crop;
      plot.crop = null;
      plot.growth = 0;
      plot.pestDamage = 0;
      plot.hasPests = false;
      plot.matureNotified = false;
      this.recomputeCompanionProtection();
      this.events.emit("harvested", {
        plotId: plot.id,
        crop,
        coins: coinsEarned,
        score: scoreEarned,
        bonusN
      });
      this.events.emit("state_changed");
      return true;
    }
    buyUpgrade(key) {
      const level = this.upgrades[key];
      if (level >= 3) return false;
      const cost = UPGRADE_CONFIG[key].costs[level];
      if (this.coins < cost) return false;
      this.coins -= cost;
      this.upgrades[key] = level + 1;
      if (key === "soilLab") {
        for (const p of this.plots) {
          p.soilBacteria = clamp(p.soilBacteria + 12, 0, 100);
        }
      } else if (key === "wetlandBuffer") {
        this.pond.dissolvedOxygen = clamp(this.pond.dissolvedOxygen + 8, 0, 100);
      }
      this.events.emit("upgrade_bought", { key, level: this.upgrades[key] });
      this.events.emit("state_changed");
      return true;
    }
    nextSeason() {
      if (this.screen !== "upgrades") return;
      if (this.seasonIndex + 1 >= SEASONS.length) {
        this.screen = "victory";
        this.events.emit("victory", {
          totalScore: this.score,
          pondDO: Math.round(this.pond.dissolvedOxygen)
        });
        this.events.emit("state_changed");
        return;
      }
      this.seasonIndex += 1;
      this.seasonElapsed = 0;
      this.seasonHarvests = 0;
      this.seasonCoinsEarned = 0;
      this.seasonRunoffEvents = 0;
      this.screen = "playing";
      const season = this.getCurrentSeason();
      if (season.rainIntensity > 0.4) {
        for (const p of this.plots) {
          p.moisture = clamp(p.moisture + 25, 0, 100);
        }
      }
      this.events.emit("state_changed");
    }
    recomputeCompanionProtection() {
      for (let i = 0; i < this.plots.length; i++) {
        let protectedPlot = false;
        for (let j = Math.max(0, i - 1); j <= Math.min(NUM_PLOTS - 1, i + 1); j++) {
          if (this.plots[j].crop === "marigold") {
            protectedPlot = true;
            break;
          }
        }
        this.plots[i].protectedByCompanion = protectedPlot;
        if (protectedPlot && this.plots[i].hasPests) {
          this.plots[i].hasPests = false;
          this.events.emit("pest_deterred", { plotId: i });
        }
      }
    }
    step(dt) {
      if (this.paused) return;
      if (this.screen !== "playing") return;
      const clampedDt = Math.min(dt, 0.25);
      const season = this.getCurrentSeason();
      this.seasonElapsed += clampedDt;
      this.lowDoAlertCooldown = Math.max(0, this.lowDoAlertCooldown - clampedDt);
      this.dryAlertCooldown = Math.max(0, this.dryAlertCooldown - clampedDt);
      this.pestAlertCooldown = Math.max(0, this.pestAlertCooldown - clampedDt);
      const labFixMult = 1 + this.upgrades.soilLab * 0.35;
      const seedSpeedMult = 1 + this.upgrades.seedVault * 0.22;
      const seedResist = 1 - this.upgrades.seedVault * 0.22;
      const wetlandFilter = WETLAND_FILTER_RATES[this.upgrades.wetlandBuffer] ?? 0;
      let totalLeachedThisTick = 0;
      let leachingPlotId = -1;
      for (const plot of this.plots) {
        const evapRate = (1.6 + season.heatIntensity * 5.2) * seedResist;
        const rainGain = season.rainIntensity * 6.5;
        plot.moisture = clamp(plot.moisture + (rainGain - evapRate) * clampedDt, 0, 100);
        if (plot.moisture < 20 && plot.crop && this.dryAlertCooldown <= 0) {
          this.dryAlertCooldown = 7;
          this.events.emit("alert", {
            message: "Crops are parched! Select Irrigate (5) and tap dry plots.",
            severity: "warn"
          });
        }
        if (plot.syntheticNitrate > 0.2) {
          const leachRate = 0.65 + season.rainIntensity * 3.8;
          const leached = Math.min(plot.syntheticNitrate, leachRate * clampedDt);
          plot.syntheticNitrate = Math.max(0, plot.syntheticNitrate - leached);
          totalLeachedThisTick += leached;
          leachingPlotId = plot.id;
        }
        if (plot.crop) {
          const cfg = CROP_CONFIG[plot.crop];
          if (season.pestPressure > 0.25 && plot.crop !== "marigold") {
            if (!plot.protectedByCompanion && plot.growth > 0.2 && plot.growth < 1) {
              plot.hasPests = true;
              plot.pestDamage = clamp(
                plot.pestDamage + season.pestPressure * 0.055 * seedResist * clampedDt,
                0,
                0.85
              );
              if (this.pestAlertCooldown <= 0) {
                this.pestAlertCooldown = 8;
                this.events.emit("alert", {
                  message: "Pests attacking crops! Plant Marigold (3) beside Wheat to deter them.",
                  severity: "warn"
                });
              }
            } else {
              plot.hasPests = false;
            }
          } else {
            plot.hasPests = false;
          }
          const moistureFactor = plot.moisture >= 30 ? 1 : 0.25 + plot.moisture / 30 * 0.75;
          const pestFactor = plot.hasPests ? 0.55 : 1;
          if (plot.crop === "clover") {
            const bacteriaFactor = 0.55 + plot.soilBacteria / 100 * 0.85;
            const fixedN = cfg.nitrogenFixPerSec * labFixMult * bacteriaFactor * moistureFactor * clampedDt;
            plot.soilNitrogen = clamp(plot.soilNitrogen + fixedN, 0, 100);
            plot.soilBacteria = clamp(plot.soilBacteria + 2.2 * labFixMult * clampedDt, 0, 100);
            this.n2VisualAccum += clampedDt;
            if (this.n2VisualAccum >= 1.15) {
              this.n2VisualAccum = 0;
              this.events.emit("n2_fixed", { plotId: plot.id, amount: fixedN });
            }
            const growDelta = clampedDt / cfg.baseGrowSec * seedSpeedMult * moistureFactor;
            plot.growth = clamp(plot.growth + growDelta, 0, 1);
          } else {
            const totalAvailableN = plot.soilNitrogen + plot.syntheticNitrate;
            const nFactor = totalAvailableN >= 25 ? 1 + Math.min(0.45, (totalAvailableN - 25) / 140) : 0.22 + totalAvailableN / 25 * 0.78;
            const neededN = cfg.nitrogenNeedPerSec * clampedDt * moistureFactor;
            if (plot.syntheticNitrate >= neededN) {
              plot.syntheticNitrate -= neededN;
            } else {
              const rem = neededN - plot.syntheticNitrate;
              plot.syntheticNitrate = 0;
              plot.soilNitrogen = Math.max(0, plot.soilNitrogen - rem);
            }
            const growDelta = clampedDt / cfg.baseGrowSec * seedSpeedMult * moistureFactor * nFactor * pestFactor;
            plot.growth = clamp(plot.growth + growDelta, 0, 1);
          }
          if (plot.growth >= 1 && !plot.matureNotified) {
            plot.matureNotified = true;
            plot.hasPests = false;
            this.events.emit("crop_mature", { plotId: plot.id, crop: plot.crop });
          }
        } else {
          if (plot.soilNitrogen > 30) {
            plot.soilBacteria = clamp(plot.soilBacteria + 0.45 * clampedDt, 0, 100);
          }
        }
      }
      if (totalLeachedThisTick > 0) {
        const enteringPond = totalLeachedThisTick * (1 - wetlandFilter);
        this.pond.nitrate = clamp(this.pond.nitrate + enteringPond * 1.1, 0, 100);
        this.runoffVisualAccum += clampedDt;
        if (this.runoffVisualAccum >= 0.55) {
          this.runoffVisualAccum = 0;
          this.seasonRunoffEvents += 1;
          this.events.emit("runoff", {
            plotId: leachingPlotId >= 0 ? leachingPlotId : 4,
            amount: enteringPond,
            filtered: wetlandFilter >= 0.45
          });
        }
      }
      if (this.pond.nitrate > 3) {
        const algaeGrowth = this.pond.nitrate * 0.115 * clampedDt;
        this.pond.algaeBloom = clamp(this.pond.algaeBloom + algaeGrowth, 0, 100);
        this.pond.nitrate = Math.max(0, this.pond.nitrate - algaeGrowth * 0.65);
      } else {
        this.pond.algaeBloom = Math.max(0, this.pond.algaeBloom - 1.1 * clampedDt);
      }
      const decayProduction = Math.max(0, this.pond.algaeBloom - 14) * 0.095 * clampedDt;
      this.pond.decayingAlgae = clamp(
        this.pond.decayingAlgae + decayProduction - 1.35 * clampedDt,
        0,
        100
      );
      const oxygenConsumption = (this.pond.decayingAlgae * 0.19 + Math.max(0, this.pond.algaeBloom - 28) * 0.065) * clampedDt;
      const wetlandAerationBonus = this.upgrades.wetlandBuffer * 0.5;
      const naturalAeration = (1.65 + wetlandAerationBonus) * clampedDt;
      this.pond.dissolvedOxygen = clamp(
        this.pond.dissolvedOxygen + naturalAeration - oxygenConsumption,
        0,
        100
      );
      if (this.pond.dissolvedOxygen > 65) {
        this.pond.fishAlive = 5;
        this.pond.lowOxygenTimer = 0;
      } else if (this.pond.dissolvedOxygen > 45) {
        this.pond.fishAlive = 4;
        this.pond.lowOxygenTimer = 0;
      } else if (this.pond.dissolvedOxygen > 25) {
        this.pond.fishAlive = 3;
        this.pond.lowOxygenTimer = 0;
      } else if (this.pond.dissolvedOxygen > 8) {
        this.pond.fishAlive = 2;
        this.pond.lowOxygenTimer = 0;
      } else {
        this.pond.fishAlive = this.pond.dissolvedOxygen <= 1 ? 0 : 1;
        this.pond.lowOxygenTimer += clampedDt;
      }
      if (this.pond.dissolvedOxygen < 42 && this.lowDoAlertCooldown <= 0) {
        this.lowDoAlertCooldown = 6;
        this.events.emit("alert", {
          message: "Algae decay is stripping Pond O\u2082! Stop fertilizer & build Wetland Buffer!",
          severity: "danger"
        });
      }
      if (this.pond.dissolvedOxygen <= 1 && this.pond.lowOxygenTimer >= 1.5) {
        this.screen = "gameover";
        this.events.emit("gameover", {
          reason: "Eutrophication Fish Kill",
          summary: "Excess synthetic nitrate washed into the pond, triggering a massive algae bloom. As the algae died and decomposed, bacteria consumed almost all Dissolved Oxygen (O\u2082), suffocating the pond fish. Rotate nitrogen-fixing Clover and install Wetland Buffers to keep the lake alive!"
        });
        this.events.emit("state_changed");
        return;
      }
      if (this.seasonElapsed >= season.durationSec) {
        if (this.seasonIndex + 1 >= SEASONS.length) {
          const pondBonus = this.pond.dissolvedOxygen >= 75 ? 150 : 60;
          this.score += pondBonus;
          this.screen = "victory";
          this.events.emit("victory", {
            totalScore: this.score,
            pondDO: Math.round(this.pond.dissolvedOxygen)
          });
          this.events.emit("state_changed");
          return;
        }
        const pondDO = Math.round(this.pond.dissolvedOxygen);
        const pondHealthBonus = pondDO >= 80 ? 25 : pondDO >= 60 ? 12 : 0;
        this.coins += pondHealthBonus;
        this.score += pondHealthBonus * 2;
        const eduNote = this.seasonRunoffEvents > 4 ? "Nitrate runoff reached the pond this season! Synthetic fertilizer leaches quickly in rain \u2014 invest in a Wetland Buffer or rotate Red Clover to fix N\u2082 organically." : pondDO >= 80 ? "Excellent stewardship! Healthy root-nodule bacteria fixed atmospheric N\u2082 into soil nitrates without polluting the pond, earning you a Clean Water Bonus!" : "Good progress! Keep rotating Clover before Wheat to build soil microbes and keep Dissolved Oxygen high.";
        const summary = {
          seasonNumber: season.seasonNumber,
          seasonName: season.name,
          harvestsCount: this.seasonHarvests,
          seasonCoinsEarned: this.seasonCoinsEarned,
          pondHealthBonus,
          pondDO,
          runoffEvents: this.seasonRunoffEvents,
          eduNote
        };
        this.screen = "upgrades";
        this.events.emit("season_end", summary);
        this.events.emit("state_changed");
      }
    }
  };

  // src/ui.ts
  var GameUI = class {
    sim;
    audio;
    highScore = 0;
    alertTimer = null;
    currentAlertText = null;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudSeason = document.getElementById("hud-season");
    hudWeather = document.getElementById("hud-weather");
    hudTimer = document.getElementById("hud-timer");
    hudCoins = document.getElementById("hud-coins");
    hudScore = document.getElementById("hud-score");
    hudDoFill = document.getElementById("hud-do-fill");
    hudDoVal = document.getElementById("hud-do-val");
    tipBanner = document.getElementById("tip-banner");
    modalTitle = document.getElementById("modal-title");
    titleBest = document.getElementById("title-best");
    modalUpgrades = document.getElementById("modal-upgrades");
    modalEnd = document.getElementById("modal-end");
    modalGuide = document.getElementById("modal-guide");
    btnStart = document.getElementById("btn-start");
    btnNextSeason = document.getElementById("btn-next-season");
    btnRestart = document.getElementById("btn-restart");
    btnMute = document.getElementById("btn-mute");
    btnHelp = document.getElementById("btn-help");
    btnCloseGuide = document.getElementById("btn-close-guide");
    toolButtons = [];
    constructor(sim, audio) {
      this.sim = sim;
      this.audio = audio;
      this.toolButtons = Array.from(
        document.querySelectorAll("#tool-dock .tool-btn")
      );
      this.bindEvents();
      void this.hydrateBestScore();
      this.syncAll();
    }
    async hydrateBestScore() {
      const saved = await loadState("high_score", 0);
      if (Number.isFinite(saved) && saved > 0) {
        this.highScore = saved;
        this.titleBest.textContent = `Best Stewardship Yield: ${this.highScore}`;
        this.titleBest.style.display = "block";
      }
    }
    async recordScore(score) {
      if (score > this.highScore) {
        this.highScore = score;
        await saveState("high_score", this.highScore);
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.sim.startNewGame();
      });
      this.btnNextSeason.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.nextSeason();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.sim.startNewGame();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "OFF" : "SFX";
      });
      this.btnHelp.addEventListener("click", () => {
        this.audio.play("click");
        this.sim.paused = true;
        this.modalGuide.classList.remove("hidden");
      });
      this.btnCloseGuide.addEventListener("click", () => {
        this.audio.play("click");
        this.modalGuide.classList.add("hidden");
        this.sim.paused = false;
      });
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("click");
          const tool = btn.dataset.tool;
          if (tool) this.sim.selectTool(tool);
        });
      }
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const key = e.key.toLowerCase();
        if (this.sim.screen === "title" && (key === "enter" || key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.play("click");
          this.sim.startNewGame();
          return;
        }
        if (!this.modalGuide.classList.contains("hidden")) {
          if (key === "escape" || key === "h" || key === "enter") {
            this.modalGuide.classList.add("hidden");
            this.sim.paused = false;
          }
          return;
        }
        if (this.sim.screen === "playing") {
          const toolMap = {
            "1": "clover",
            "2": "wheat",
            "3": "marigold",
            "4": "fertilizer",
            "5": "irrigate",
            "6": "harvest"
          };
          if (toolMap[key]) {
            this.audio.unlockAndStartBgm();
            this.audio.play("click");
            this.sim.selectTool(toolMap[key]);
          } else if (key === " ") {
            e.preventDefault();
            this.sim.harvestAllMature();
          } else if (key === "h") {
            this.sim.paused = true;
            this.modalGuide.classList.remove("hidden");
          }
        } else if (this.sim.screen === "upgrades" && key === "enter") {
          this.audio.play("click");
          this.sim.nextSeason();
        } else if ((this.sim.screen === "gameover" || this.sim.screen === "victory") && key === "enter") {
          this.audio.play("click");
          this.sim.startNewGame();
        }
        if (key === "m") {
          const muted = this.audio.toggleMute();
          this.btnMute.textContent = muted ? "OFF" : "SFX";
        }
      });
      this.sim.events.on("state_changed", () => this.syncAll());
      this.sim.events.on("planted", () => this.audio.play("plant"));
      this.sim.events.on("irrigated", () => this.audio.play("water"));
      this.sim.events.on("fertilized", () => this.audio.play("fertilize"));
      this.sim.events.on("harvested", () => this.audio.play("harvest"));
      this.sim.events.on("upgrade_bought", () => {
        this.audio.play("upgrade");
        this.renderUpgradeCards();
      });
      this.sim.events.on("alert", ({ message, severity }) => {
        if (severity !== "info") {
          this.audio.play("alert", 0.02);
        }
        this.showTransientTip(message, severity);
      });
      this.sim.events.on("season_end", (summary) => {
        this.audio.play("upgrade");
        void this.recordScore(this.sim.score);
        this.showUpgradeModal(summary);
      });
      this.sim.events.on("gameover", ({ reason, summary }) => {
        this.audio.play("alert");
        void this.recordScore(this.sim.score);
        this.showEndModal(false, reason, summary);
      });
      this.sim.events.on("victory", ({ totalScore, pondDO }) => {
        this.audio.play("upgrade");
        void this.recordScore(totalScore);
        const summary = `You stewarded the watershed through all ${SEASONS.length} seasons with ${pondDO}% Pond Dissolved Oxygen and ${totalScore} Harvest Yield! By rotating nitrogen-fixing Clover, companion Marigolds, and Wetland Buffers, you proved high-yield farming and thriving aquatic ecosystems go hand in hand.`;
        this.showEndModal(true, "Master Farm Steward!", summary);
      });
    }
    showTransientTip(msg, severity) {
      this.currentAlertText = msg;
      this.tipBanner.textContent = msg;
      this.tipBanner.style.background = severity === "danger" ? "rgba(148, 35, 25, 0.92)" : severity === "warn" ? "rgba(138, 78, 16, 0.92)" : "rgba(52, 33, 19, 0.86)";
      if (this.alertTimer !== null) {
        window.clearTimeout(this.alertTimer);
      }
      this.alertTimer = window.setTimeout(() => {
        this.currentAlertText = null;
        this.tipBanner.style.background = "rgba(52, 33, 19, 0.84)";
        this.syncHud();
      }, 3600);
    }
    showUpgradeModal(summary) {
      document.getElementById("up-title").textContent = `${summary.seasonName} Complete!`;
      document.getElementById("up-coins").textContent = `$${this.sim.coins}`;
      document.getElementById("up-do").textContent = `${summary.pondDO}%`;
      document.getElementById("up-bonus").textContent = `+$${summary.pondHealthBonus}`;
      document.getElementById("up-edu").textContent = summary.eduNote;
      this.renderUpgradeCards();
    }
    renderUpgradeCards() {
      const grid = document.getElementById("upgrade-grid");
      grid.innerHTML = "";
      document.getElementById("up-coins").textContent = `$${this.sim.coins}`;
      const keys = ["soilLab", "seedVault", "wetlandBuffer"];
      for (const key of keys) {
        const cfg = UPGRADE_CONFIG[key];
        const lvl = this.sim.upgrades[key];
        const maxed = lvl >= 3;
        const cost = maxed ? 0 : cfg.costs[lvl];
        const desc = maxed ? cfg.descriptions[2] : cfg.descriptions[lvl];
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <div class="upgrade-head">
            <span class="upgrade-name">${cfg.name}</span>
            <span class="upgrade-lvl">Lv ${lvl}/3</span>
          </div>
          <p class="upgrade-desc">${desc}</p>
        </div>
      `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "buy-btn";
        btn.textContent = maxed ? "Max Level" : `Unlock \xB7 $${cost}`;
        btn.disabled = maxed || this.sim.coins < cost;
        btn.addEventListener("click", () => {
          this.sim.buyUpgrade(key);
        });
        card.appendChild(btn);
        grid.appendChild(card);
      }
    }
    showEndModal(victory, title, eduText) {
      const endTitle = document.getElementById("end-title");
      const endEdu = document.getElementById("end-edu");
      endTitle.textContent = title;
      endEdu.textContent = eduText;
      endEdu.className = victory ? "edu-callout" : "edu-callout danger";
      document.getElementById("end-seasons").textContent = `${this.sim.seasonIndex + 1}/${SEASONS.length}`;
      document.getElementById("end-score").textContent = `${this.sim.score}`;
      document.getElementById("end-best").textContent = `${Math.max(this.highScore, this.sim.score)}`;
    }
    syncAll() {
      const scr = this.sim.screen;
      this.modalTitle.classList.toggle("hidden", scr !== "title");
      this.modalUpgrades.classList.toggle("hidden", scr !== "upgrades");
      this.modalEnd.classList.toggle("hidden", scr !== "gameover" && scr !== "victory");
      const showHud = scr === "playing";
      this.hudTop.classList.toggle("hidden", !showHud);
      this.hudBottom.classList.toggle("hidden", !showHud);
      this.btnMute.textContent = this.audio.isMuted() ? "OFF" : "SFX";
      this.syncHud();
    }
    syncHud() {
      const season = this.sim.getCurrentSeason();
      this.hudSeason.textContent = `S${season.seasonNumber}/${SEASONS.length}`;
      this.hudWeather.textContent = season.weatherLabel;
      this.hudWeather.className = season.isHazard ? "weather-tag warn" : "weather-tag";
      this.hudTimer.textContent = `${Math.ceil(this.sim.getSeasonTimeLeft())}s`;
      this.hudCoins.textContent = `$${this.sim.coins}`;
      this.hudScore.textContent = `${this.sim.score}`;
      const doPct = Math.round(this.sim.pond.dissolvedOxygen);
      this.hudDoVal.textContent = `${doPct}%`;
      this.hudDoFill.style.width = `${doPct}%`;
      this.hudDoFill.className = doPct < 35 ? "meter-fill danger" : doPct < 65 ? "meter-fill warn" : "meter-fill";
      if (!this.currentAlertText) {
        this.tipBanner.textContent = season.tip;
      }
      for (const btn of this.toolButtons) {
        btn.classList.toggle("active", btn.dataset.tool === this.sim.selectedTool);
      }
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
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sim = new FarmSimulation();
    const audio = new GameAudio();
    void audio.init();
    const ui = new GameUI(sim, audio);
    const farmScene = new FarmScene();
    farmScene.attachSimulation(sim, () => ui.syncHud());
    const container = document.getElementById("game-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#d9c28c",
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          const canvas = g.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (ev) => {
              ev.preventDefault();
            });
          }
        }
      },
      scene: [farmScene]
    });
    window.game = {
      get state() {
        return {
          screen: sim.screen,
          score: sim.score,
          lives: sim.pond.fishAlive,
          coins: sim.coins,
          season: sim.getCurrentSeason().seasonNumber,
          pondDO: Math.round(sim.pond.dissolvedOxygen),
          algaeBloom: Math.round(sim.pond.algaeBloom),
          selectedTool: sim.selectedTool,
          player: { x: 0, y: 0 }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        ui.syncAll();
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startGame() {
        audio.unlockAndStartBgm();
        sim.startNewGame();
      },
      nextSeason() {
        sim.nextSeason();
      },
      selectTool(tool) {
        sim.selectTool(tool);
      },
      interactPlot(plotId) {
        return sim.interactPlot(plotId);
      },
      buyUpgrade(key) {
        return sim.buyUpgrade(key);
      }
    };
    void game;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXRJT2Jpby9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvRmFybVNjZW5lLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRmFybVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRmFybVNjZW5lJztcbmltcG9ydCB7IEZhcm1TaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiB1bmtub3duIH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHsgX3JlbmRlck9wdGlvbnM6IHsgd3JhcEZyYW1lOiBib29sZWFuIH0gfVxuICAgIHwgdW5kZWZpbmVkO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7IF9od1JlcGVhdFBhdGNoZWQ/OiBib29sZWFuOyBydW46ICguLi5hcmdzOiB1bmtub3duW10pID0+IHZvaWQ7IGZyYW1lPzogYW55OyB1dk1hdHJpeD86IGFueSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IHVua25vd24sIGdvOiBhbnksIGVsOiB1bmtub3duKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBzaW0gPSBuZXcgRmFybVNpbXVsYXRpb24oKTtcbiAgY29uc3QgYXVkaW8gPSBuZXcgR2FtZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8uaW5pdCgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IEdhbWVVSShzaW0sIGF1ZGlvKTtcbiAgY29uc3QgZmFybVNjZW5lID0gbmV3IEZhcm1TY2VuZSgpO1xuICBmYXJtU2NlbmUuYXR0YWNoU2ltdWxhdGlvbihzaW0sICgpID0+IHVpLnN5bmNIdWQoKSk7XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJykhO1xuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2Q5YzI4YycsXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZykgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZyk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGcuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW2Zhcm1TY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIGRlYnVnL3BsYXl0ZXN0IGhhbmRsZSBvbiB3aW5kb3cuZ2FtZVxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzaW0uc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzaW0ucG9uZC5maXNoQWxpdmUsXG4gICAgICAgIGNvaW5zOiBzaW0uY29pbnMsXG4gICAgICAgIHNlYXNvbjogc2ltLmdldEN1cnJlbnRTZWFzb24oKS5zZWFzb25OdW1iZXIsXG4gICAgICAgIHBvbmRETzogTWF0aC5yb3VuZChzaW0ucG9uZC5kaXNzb2x2ZWRPeHlnZW4pLFxuICAgICAgICBhbGdhZUJsb29tOiBNYXRoLnJvdW5kKHNpbS5wb25kLmFsZ2FlQmxvb20pLFxuICAgICAgICBzZWxlY3RlZFRvb2w6IHNpbS5zZWxlY3RlZFRvb2wsXG4gICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHVpLnN5bmNBbGwoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0sXG4gICAgbmV4dFNlYXNvbigpIHtcbiAgICAgIHNpbS5uZXh0U2Vhc29uKCk7XG4gICAgfSxcbiAgICBzZWxlY3RUb29sKHRvb2wpIHtcbiAgICAgIHNpbS5zZWxlY3RUb29sKHRvb2wpO1xuICAgIH0sXG4gICAgaW50ZXJhY3RQbG90KHBsb3RJZCkge1xuICAgICAgcmV0dXJuIHNpbS5pbnRlcmFjdFBsb3QocGxvdElkKTtcbiAgICB9LFxuICAgIGJ1eVVwZ3JhZGUoa2V5KSB7XG4gICAgICByZXR1cm4gc2ltLmJ1eVVwZ3JhZGUoa2V5KTtcbiAgICB9LFxuICB9O1xuXG4gIC8vIFByZXZlbnQgdW51c2VkIHZhciBsaW50IHdhcm5pbmdcbiAgdm9pZCBnYW1lO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ25jZnNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vcGFzdG9yYWxfYmdtLm1wMycsXG4gICAgICBwbGFudDogJ2Fzc2V0cy9hdWRpby9wbGFudC53YXYnLFxuICAgICAgd2F0ZXI6ICdhc3NldHMvYXVkaW8vd2F0ZXIud2F2JyxcbiAgICAgIGZlcnRpbGl6ZTogJ2Fzc2V0cy9hdWRpby9mZXJ0aWxpemUud2F2JyxcbiAgICAgIGhhcnZlc3Q6ICdhc3NldHMvYXVkaW8vaGFydmVzdC53YXYnLFxuICAgICAgdXBncmFkZTogJ2Fzc2V0cy9hdWRpby91cGdyYWRlLndhdicsXG4gICAgICBhbGVydDogJ2Fzc2V0cy9hdWRpby9hbGVydC53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vY2xpY2sud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogJ3BsYW50JyB8ICd3YXRlcicgfCAnZmVydGlsaXplJyB8ICdoYXJ2ZXN0JyB8ICd1cGdyYWRlJyB8ICdhbGVydCcgfCAnY2xpY2snLCBqaXR0ZXIgPSAwLjA2KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IGppdHRlciB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTlVNX1BMT1RTIH0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IEZhcm1TaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBDcm9wVHlwZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgZ3JvdW5kWTogbnVtYmVyO1xuICBwb25kU3RhcnRYOiBudW1iZXI7XG4gIHBvbmRXaWR0aDogbnVtYmVyO1xuICBwb25kV2F0ZXJUb3BZOiBudW1iZXI7XG4gIHBvbmRCZWRZOiBudW1iZXI7XG4gIGZhcm1TdGFydFg6IG51bWJlcjtcbiAgZmFybVdpZHRoOiBudW1iZXI7XG4gIHBsb3RXaWR0aDogbnVtYmVyO1xuICBwbG90R2FwOiBudW1iZXI7XG4gIHNvaWxUb3BZOiBudW1iZXI7XG4gIHNvaWxIZWlnaHQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZpc2hWaXN1YWwge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHZ4OiBudW1iZXI7XG4gIGJhc2VEZXB0aEZyYWM6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBraW5kOiAnbjInIHwgJ25pdHJhdGUnIHwgJ3J1bm9mZicgfCAnYnViYmxlJyB8ICdkZWNheScgfCAnd2F0ZXInIHwgJ3JhaW4nO1xufVxuXG5leHBvcnQgY2xhc3MgRmFybVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBGYXJtU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuXG4gIHByaXZhdGUgc2t5SW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmFybkltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNvaWxUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgd2V0bGFuZFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIGJhY2tkcm9wR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNvaWxPdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBvbmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFydGljbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2VhdGhlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGNyb3BTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBwZXN0U3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZVtdID0gW107XG4gIHByaXZhdGUgcGxvdEhpdFpvbmVzOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZVtdID0gW107XG4gIHByaXZhdGUgcGxvdExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHBvbmRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJ1ZmZlckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBmaXNoVmlzdWFsczogRmlzaFZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBGbG9hdGluZ1BhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIGhvdmVyZWRQbG90SWQgPSAtMTtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgaHVkU3luY1RpbWVyID0gMDtcbiAgcHJpdmF0ZSB1aVN5bmNDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Zhcm1TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYXR0YWNoU2ltdWxhdGlvbihzaW06IEZhcm1TaW11bGF0aW9uLCBvbkh1ZFRpY2s6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLnVpU3luY0NhbGxiYWNrID0gb25IdWRUaWNrO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYXN0b3JhbF9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL3Bhc3RvcmFsX3NreS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvaWxfY3V0YXdheScsICdhc3NldHMvYmFja2dyb3VuZHMvc29pbF9jdXRhd2F5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFybicsICdhc3NldHMvc3ByaXRlcy9iYXJuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2V0bGFuZF9yZWVkcycsICdhc3NldHMvc3ByaXRlcy93ZXRsYW5kX3JlZWRzLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjbG92ZXJfc3RhZ2VzJywgJ2Fzc2V0cy9zcHJpdGVzL2Nsb3Zlcl9zdGFnZXNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCd3aGVhdF9zdGFnZXMnLCAnYXNzZXRzL3Nwcml0ZXMvd2hlYXRfc3RhZ2VzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnbWFyaWdvbGRfc3RhZ2VzJywgJ2Fzc2V0cy9zcHJpdGVzL21hcmlnb2xkX3N0YWdlc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2Zpc2hfc3dpbScsICdhc3NldHMvc3ByaXRlcy9maXNoX3N3aW1fOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwZXN0X2ZseScsICdhc3NldHMvc3ByaXRlcy9wZXN0X2ZseV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5ob3ZlcmVkUGxvdElkID0gLTE7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmNyb3BTcHJpdGVzID0gW107XG4gICAgdGhpcy5wZXN0U3ByaXRlcyA9IFtdO1xuICAgIHRoaXMucGxvdEhpdFpvbmVzID0gW107XG4gICAgdGhpcy5wbG90TGFiZWxzID0gW107XG4gICAgdGhpcy5maXNoVmlzdWFscyA9IFtdO1xuXG4gICAgLy8gQW5pbWF0aW9ucyAoZ3VhcmQgYWdhaW5zdCBkdXBsaWNhdGUgY3JlYXRpb24gYWNyb3NzIHJlc3RhcnRzKVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2Zpc2hfc3dpbV9sb29wJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnZmlzaF9zd2ltX2xvb3AnLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2Zpc2hfc3dpbScsIHsgc3RhcnQ6IDAsIGVuZDogMjQgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTAsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygncGVzdF9mbHlfbG9vcCcpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ3Blc3RfZmx5X2xvb3AnLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ3Blc3RfZmx5JywgeyBzdGFydDogNiwgZW5kOiAxOCB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDEuIFNreSAmIEJhcm5cbiAgICB0aGlzLnNreUltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Bhc3RvcmFsX3NreScpLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmFybkltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jhcm4nKS5zZXRPcmlnaW4oMCwgMSkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyAyLiBDdXRhd2F5IHNvaWwgJiBwb25kIGdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMuc29pbFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgODAwLCAzMDAsICdzb2lsX2N1dGF3YXknKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDQpO1xuICAgIHRoaXMuYmFja2Ryb3BHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuc29pbE92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMucG9uZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyAzLiBXZXRsYW5kIEJ1ZmZlciBSZWVkc1xuICAgIHRoaXMud2V0bGFuZFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3dldGxhbmRfcmVlZHMnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuOTQpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA0LiBDcm9wcywgUGVzdHMsIEhpdCBab25lcywgYW5kIFVuZGVyZ3JvdW5kIFBsb3QgUmVhZG91dHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE5VTV9QTE9UUzsgaSsrKSB7XG4gICAgICBjb25zdCBjcm9wID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZSgwLCAwLCAnY2xvdmVyX3N0YWdlcycsIDApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjk1KVxuICAgICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuY3JvcFNwcml0ZXMucHVzaChjcm9wKTtcblxuICAgICAgY29uc3QgcGVzdCA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoMCwgMCwgJ3Blc3RfZmx5JywgNilcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBwZXN0LnBsYXkoJ3Blc3RfZmx5X2xvb3AnKTtcbiAgICAgIHRoaXMucGVzdFNwcml0ZXMucHVzaChwZXN0KTtcblxuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZGY1ZTInLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNDIsIDI2LCAxNSwgMC43MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDE2KTtcbiAgICAgIHRoaXMucGxvdExhYmVscy5wdXNoKGxhYmVsKTtcblxuICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKDAsIDAsIDEwMCwgMjAwKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgyMCk7XG5cbiAgICAgIHpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmhvdmVyZWRQbG90SWQgPSBpO1xuICAgICAgfSk7XG4gICAgICB6b25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5ob3ZlcmVkUGxvdElkID09PSBpKSB0aGlzLmhvdmVyZWRQbG90SWQgPSAtMTtcbiAgICAgIH0pO1xuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgICAgIHRoaXMuc2ltLmludGVyYWN0UGxvdChpKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLnBsb3RIaXRab25lcy5wdXNoKHpvbmUpO1xuICAgIH1cblxuICAgIC8vIDUuIFBvbmQgU3dpbW1pbmcgRmlzaCAoNSB0cm91dClcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3QgZmlzaCA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoMCwgMCwgJ2Zpc2hfc3dpbScsIChpICogNSkgJSAyNSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDkpO1xuICAgICAgZmlzaC5wbGF5KCdmaXNoX3N3aW1fbG9vcCcpO1xuICAgICAgdGhpcy5maXNoVmlzdWFscy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBmaXNoLFxuICAgICAgICB2eDogKGkgJSAyID09PSAwID8gMSA6IC0xKSAqICgyNCArIGkgKiA1KSxcbiAgICAgICAgYmFzZURlcHRoRnJhYzogMC4yOCArIGkgKiAwLjEzLFxuICAgICAgICBwaGFzZTogaSAqIDEuNCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDYuIFBvbmQgJiBXZXRsYW5kIERpZWdldGljIExhYmVsc1xuICAgIHRoaXMucG9uZExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdGYXJtIFBvbmQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmN2YzZTMnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDIwLCA1NiwgNzAsIDAuNzUpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLmJ1ZmZlckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXZXRsYW5kIEJ1ZmZlcicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZWFmZmRlJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgzMiwgNzQsIDM4LCAwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTYpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA3LiBQYXJ0aWNsZXMgJiBXZWF0aGVyIE92ZXJsYXlcbiAgICB0aGlzLnBhcnRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy53ZWF0aGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxOCk7XG5cbiAgICAvLyA4LiBCaW5kIHNpbXVsYXRpb24gZXZlbnRzIGZvciBqdWljeSB2aXN1YWwgZmVlZGJhY2tcbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuYmluZFNpbVZpc3VhbEV2ZW50cygpO1xuICAgIH1cblxuICAgIC8vIDkuIEluaXRpYWwgbGF5b3V0ICsgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNpbVZpc3VhbEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ3BsYW50ZWQnLCAoeyBwbG90SWQsIGNyb3AgfSkgPT4ge1xuICAgICAgY29uc3QgY3ggPSB0aGlzLmdldFBsb3RDZW50ZXJYKHBsb3RJZCk7XG4gICAgICBjb25zdCBsYWJlbCA9IGNyb3AgPT09ICdjbG92ZXInID8gJ0Nsb3ZlciBQbGFudGVkIScgOiBjcm9wID09PSAnd2hlYXQnID8gJ1doZWF0IFNvd24hJyA6ICdNYXJpZ29sZCBQbGFudGVkISc7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGN4LCB0aGlzLmxheW91dC5ncm91bmRZIC0gNTgsIGxhYmVsLCAnI2Y0ZmZkYScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdpcnJpZ2F0ZWQnLCAoeyBwbG90SWQgfSkgPT4ge1xuICAgICAgY29uc3QgY3ggPSB0aGlzLmdldFBsb3RDZW50ZXJYKHBsb3RJZCk7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDEyOyBrKyspIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLmxheW91dC5wbG90V2lkdGggKiAwLjcsXG4gICAgICAgICAgeTogdGhpcy5sYXlvdXQuZ3JvdW5kWSAtIDUwIC0gTWF0aC5yYW5kb20oKSAqIDI1LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgICB2eTogNTUgKyBNYXRoLnJhbmRvbSgpICogNDUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjc1LFxuICAgICAgICAgIHJhZGl1czogMy41LFxuICAgICAgICAgIGNvbG9yOiAweDVjZDRmZixcbiAgICAgICAgICBraW5kOiAnd2F0ZXInLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoY3gsIHRoaXMubGF5b3V0Lmdyb3VuZFkgLSA2NCwgJytXYXRlciEnLCAnI2E4ZWNmZicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdmZXJ0aWxpemVkJywgKHsgcGxvdElkIH0pID0+IHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5nZXRQbG90Q2VudGVyWChwbG90SWQpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChjeCwgdGhpcy5sYXlvdXQuZ3JvdW5kWSAtIDY4LCAnKzQ0IEZhc3QgTiAoUnVub2ZmIFJpc2shKScsICcjZmZlMDk0Jyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2hhcnZlc3RlZCcsICh7IHBsb3RJZCwgY3JvcCwgY29pbnMsIGJvbnVzTiB9KSA9PiB7XG4gICAgICBjb25zdCBjeCA9IHRoaXMuZ2V0UGxvdENlbnRlclgocGxvdElkKTtcbiAgICAgIGNvbnN0IG1zZyA9XG4gICAgICAgIGJvbnVzTiA+IDAgPyBgKyQke2NvaW5zfSBcdTAwQjcgKyR7Ym9udXNOfSBTb2lsIE4hYCA6IGArJCR7Y29pbnN9ICR7Y3JvcCA9PT0gJ3doZWF0JyA/ICdXaGVhdCEnIDogJ0hhcnZlc3QhJ31gO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChjeCwgdGhpcy5sYXlvdXQuZ3JvdW5kWSAtIDcyLCBtc2csICcjZmZmMjljJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ24yX2ZpeGVkJywgKHsgcGxvdElkIH0pID0+IHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5nZXRQbG90Q2VudGVyWChwbG90SWQpO1xuICAgICAgLy8gQXRtb3NwaGVyaWMgTjIgZHJpZnRpbmcgZG93biBpbnRvIGNsb3ZlciBub2R1bGVzXG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDM7IGsrKykge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM0LFxuICAgICAgICAgIHk6IHRoaXMubGF5b3V0Lmdyb3VuZFkgLSA3NSAtIE1hdGgucmFuZG9tKCkgKiAzNSxcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgICAgICB2eTogNDIgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAyLjIsXG4gICAgICAgICAgcmFkaXVzOiAzLjIsXG4gICAgICAgICAgY29sb3I6IDB4YmVmNWZmLFxuICAgICAgICAgIGtpbmQ6ICduMicsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgLy8gRml4ZWQgZ29sZGVuIG5pdHJhdGVzIHJhZGlhdGluZyBpbiBzb2lsIGFyb3VuZCBub2R1bGVzXG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDQ7IGsrKykge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMwLFxuICAgICAgICAgIHk6IHRoaXMubGF5b3V0Lmdyb3VuZFkgKyAzNCArIE1hdGgucmFuZG9tKCkgKiAyNixcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMS41LFxuICAgICAgICAgIHJhZGl1czogMy42LFxuICAgICAgICAgIGNvbG9yOiAweGZmZTA2NixcbiAgICAgICAgICBraW5kOiAnbml0cmF0ZScsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdydW5vZmYnLCAoeyBwbG90SWQsIGZpbHRlcmVkIH0pID0+IHtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMuZ2V0UGxvdENlbnRlclgocGxvdElkKTtcbiAgICAgIGNvbnN0IHRhcmdldFggPSBmaWx0ZXJlZFxuICAgICAgICA/IHRoaXMubGF5b3V0LnBvbmRTdGFydFggLSAxOFxuICAgICAgICA6IHRoaXMubGF5b3V0LnBvbmRTdGFydFggKyAzNjtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLm1heCg0MCwgdGFyZ2V0WCAtIHN0YXJ0WCk7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDU7IGsrKykge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBzdGFydFggKyBNYXRoLnJhbmRvbSgpICogMjAsXG4gICAgICAgICAgeTogdGhpcy5sYXlvdXQuZ3JvdW5kWSArIDMyICsgTWF0aC5yYW5kb20oKSAqIDQ4LFxuICAgICAgICAgIHZ4OiBkaXN0IC8gMS4zNSxcbiAgICAgICAgICB2eTogOCArIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDEuMzUsXG4gICAgICAgICAgcmFkaXVzOiA0LFxuICAgICAgICAgIGNvbG9yOiBmaWx0ZXJlZCA/IDB4NmNlMzkyIDogMHg0Y2E2ZmYsXG4gICAgICAgICAga2luZDogJ3J1bm9mZicsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdjcm9wX21hdHVyZScsICh7IHBsb3RJZCB9KSA9PiB7XG4gICAgICBjb25zdCBjeCA9IHRoaXMuZ2V0UGxvdENlbnRlclgocGxvdElkKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoY3gsIHRoaXMubGF5b3V0Lmdyb3VuZFkgLSA4MiwgJ1JlYWR5IHRvIEhhcnZlc3QhJywgJyNmZmY5YjAnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzJjMTkwYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB5IC0gMzQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxNDUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDMyMCwgaGVpZ2h0KTtcblxuICAgIGNvbnN0IGdyb3VuZFkgPSBNYXRoLnJvdW5kKGggKiAwLjUyKTtcbiAgICBjb25zdCBwb25kU3RhcnRYID0gTWF0aC5yb3VuZCh3ICogMC42NSk7XG4gICAgY29uc3QgcG9uZFdpZHRoID0gdyAtIHBvbmRTdGFydFg7XG4gICAgY29uc3QgcG9uZFdhdGVyVG9wWSA9IGdyb3VuZFkgKyAxMjtcbiAgICBjb25zdCBwb25kQmVkWSA9IE1hdGgucm91bmQoaCAqIDAuODYpO1xuXG4gICAgY29uc3QgZmFybVN0YXJ0WCA9IE1hdGgucm91bmQodyAqIDAuMDg1KTtcbiAgICBjb25zdCBmYXJtRW5kWCA9IHBvbmRTdGFydFggLSBNYXRoLnJvdW5kKHcgKiAwLjA0NSk7XG4gICAgY29uc3QgZmFybVdpZHRoID0gTWF0aC5tYXgoMjIwLCBmYXJtRW5kWCAtIGZhcm1TdGFydFgpO1xuICAgIGNvbnN0IHBsb3RHYXAgPSBNYXRoLm1heCg2LCBNYXRoLnJvdW5kKGZhcm1XaWR0aCAqIDAuMDIyKSk7XG4gICAgY29uc3QgcGxvdFdpZHRoID0gKGZhcm1XaWR0aCAtIHBsb3RHYXAgKiAoTlVNX1BMT1RTIC0gMSkpIC8gTlVNX1BMT1RTO1xuXG4gICAgdGhpcy5sYXlvdXQgPSB7XG4gICAgICB3aWR0aDogdyxcbiAgICAgIGhlaWdodDogaCxcbiAgICAgIGdyb3VuZFksXG4gICAgICBwb25kU3RhcnRYLFxuICAgICAgcG9uZFdpZHRoLFxuICAgICAgcG9uZFdhdGVyVG9wWSxcbiAgICAgIHBvbmRCZWRZLFxuICAgICAgZmFybVN0YXJ0WCxcbiAgICAgIGZhcm1XaWR0aCxcbiAgICAgIHBsb3RXaWR0aCxcbiAgICAgIHBsb3RHYXAsXG4gICAgICBzb2lsVG9wWTogZ3JvdW5kWSxcbiAgICAgIHNvaWxIZWlnaHQ6IGggLSBncm91bmRZLFxuICAgIH07XG5cbiAgICAvLyBTa3kgYmFja2dyb3VuZCBzaXplZCBjbGVhbmx5IHRvIGNvdmVyIHVwcGVyIHNreSAmIGhvcml6b25cbiAgICBjb25zdCBza3lTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCAoZ3JvdW5kWSArIDcwKSAvIDcyMCk7XG4gICAgdGhpcy5za3lJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCAwKS5zZXRTY2FsZShza3lTY2FsZSk7XG5cbiAgICAvLyBCYXJuIG5lc3RsZWQgb24gdGhlIGZhciBsZWZ0IGhpbGxzaWRlICh1bmNsaXBwZWQgaW5zaWRlIGxlZnQgbWFyZ2luKVxuICAgIGNvbnN0IGJhcm5TY2FsZSA9IE1hdGgubWluKDAuMzgsICh3ICogMC4xMikgLyAzMTApO1xuICAgIHRoaXMuYmFybkltYWdlLnNldFBvc2l0aW9uKDYsIGdyb3VuZFkgKyA2KS5zZXRTY2FsZShiYXJuU2NhbGUpO1xuXG4gICAgLy8gU29pbCBjdXRhd2F5IHRpbGUgc3ByaXRlIGFjcm9zcyB0aGUgbGVmdC9jZW50ZXIgZmFybSBjdXRhd2F5XG4gICAgdGhpcy5zb2lsVGlsZS5zZXRQb3NpdGlvbigwLCBncm91bmRZIC0gNCk7XG4gICAgdGhpcy5zb2lsVGlsZS5zZXRTaXplKHBvbmRTdGFydFggKyAzNiwgaCAtIGdyb3VuZFkgKyA4KTtcbiAgICBjb25zdCBzb2lsU2NhbGVZID0gKGggLSBncm91bmRZICsgMTYpIC8gMTAyNDtcbiAgICB0aGlzLnNvaWxUaWxlLnNldFRpbGVTY2FsZShzb2lsU2NhbGVZLCBzb2lsU2NhbGVZKTtcblxuICAgIC8vIFdldGxhbmQgYnVmZmVyIHJlZWRzIG9uIHRoZSBiYW5rIGJldHdlZW4gUGxvdCA1IGFuZCBQb25kXG4gICAgY29uc3QgcmVlZFNjYWxlID0gTWF0aC5taW4oMC4zNiwgKGggKiAwLjI0KSAvIDM2MCk7XG4gICAgdGhpcy53ZXRsYW5kU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24ocG9uZFN0YXJ0WCAtIE1hdGgubWF4KDE4LCB3ICogMC4wMiksIGdyb3VuZFkgKyAxMClcbiAgICAgIC5zZXRTY2FsZShyZWVkU2NhbGUpO1xuICAgIHRoaXMuYnVmZmVyTGFiZWwuc2V0UG9zaXRpb24ocG9uZFN0YXJ0WCAtIE1hdGgubWF4KDE4LCB3ICogMC4wMiksIGdyb3VuZFkgKyAzNCk7XG5cbiAgICAvLyBQb3NpdGlvbiBwbG90IHNwcml0ZXMsIGhpdCB6b25lcywgYW5kIHVuZGVyZ3JvdW5kIGxhYmVsc1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwO1xuICAgIGNvbnN0IGNyb3BUYXJnZXRIID0gTWF0aC5taW4ocGxvdFdpZHRoICogMS4xNSwgaCAqIChjb21wYWN0ID8gMC4yNSA6IDAuMjMpKTtcbiAgICBjb25zdCBjcm9wU2NhbGUgPSBjcm9wVGFyZ2V0SCAvIDQxMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTlVNX1BMT1RTOyBpKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5nZXRQbG90Q2VudGVyWChpKTtcbiAgICAgIHRoaXMuY3JvcFNwcml0ZXNbaV0uc2V0UG9zaXRpb24oY3gsIGdyb3VuZFkgKyA0KS5zZXRTY2FsZShjcm9wU2NhbGUpO1xuICAgICAgdGhpcy5wZXN0U3ByaXRlc1tpXS5zZXRQb3NpdGlvbihjeCwgZ3JvdW5kWSAtIGNyb3BUYXJnZXRIICogMC42Mikuc2V0U2NhbGUoY3JvcFNjYWxlICogMC45KTtcblxuICAgICAgdGhpcy5wbG90SGl0Wm9uZXNbaV0uc2V0UG9zaXRpb24oY3gsIGdyb3VuZFkgKyAxMCk7XG4gICAgICB0aGlzLnBsb3RIaXRab25lc1tpXS5zZXRTaXplKHBsb3RXaWR0aCArIHBsb3RHYXAgKiAwLjUsIGggKiAwLjQ0KTtcblxuICAgICAgdGhpcy5wbG90TGFiZWxzW2ldXG4gICAgICAgIC5zZXRQb3NpdGlvbihjeCwgTWF0aC5taW4oaCAtIChjb21wYWN0ID8gNzQgOiA5NiksIGdyb3VuZFkgKyAoY29tcGFjdCA/IDc0IDogMTEyKSkpXG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzExLjVweCcpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIHBvbmQgbGFiZWxcbiAgICB0aGlzLnBvbmRMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHBvbmRTdGFydFggKyBwb25kV2lkdGggKiAwLjUyLCBNYXRoLm1pbihoIC0gKGNvbXBhY3QgPyA3MiA6IDkyKSwgcG9uZEJlZFkgLSAxMikpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMS41cHgnIDogJzEzLjVweCcpO1xuXG4gICAgLy8gUG9zaXRpb24gc3dpbW1pbmcgZmlzaCBpbnNpZGUgcG9uZCBib3VuZHNcbiAgICBjb25zdCBmaXNoU2NhbGUgPSBNYXRoLm1pbigwLjI4LCAocG9uZFdpZHRoICogMC4xNikgLyAyMjApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5maXNoVmlzdWFscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZnYgPSB0aGlzLmZpc2hWaXN1YWxzW2ldO1xuICAgICAgY29uc3QgZnggPSBwb25kU3RhcnRYICsgNDQgKyAoKGkgKyAwLjUpIC8gdGhpcy5maXNoVmlzdWFscy5sZW5ndGgpICogTWF0aC5tYXgoNDAsIHBvbmRXaWR0aCAtIDg0KTtcbiAgICAgIGNvbnN0IGZ5ID0gcG9uZFdhdGVyVG9wWSArIGZ2LmJhc2VEZXB0aEZyYWMgKiAocG9uZEJlZFkgLSBwb25kV2F0ZXJUb3BZKTtcbiAgICAgIGZ2LnNwcml0ZS5zZXRQb3NpdGlvbihmeCwgZnkpLnNldFNjYWxlKGZpc2hTY2FsZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQbG90Q2VudGVyWChwbG90SWQ6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIChcbiAgICAgIHRoaXMubGF5b3V0LmZhcm1TdGFydFggK1xuICAgICAgcGxvdElkICogKHRoaXMubGF5b3V0LnBsb3RXaWR0aCArIHRoaXMubGF5b3V0LnBsb3RHYXApICtcbiAgICAgIHRoaXMubGF5b3V0LnBsb3RXaWR0aCAqIDAuNVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2ltKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKGR0KTtcbiAgICAgIHRoaXMuaHVkU3luY1RpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuaHVkU3luY1RpbWVyID49IDAuMTUpIHtcbiAgICAgICAgdGhpcy5odWRTeW5jVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnVpU3luY0NhbGxiYWNrPy4oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVdlYXRoZXJBbmRTa3koZHQpO1xuICAgIHRoaXMucmVuZGVyRmFybUFuZFNvaWwoKTtcbiAgICB0aGlzLnJlbmRlclBvbmRBbmRGaXNoKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUFuZFJlbmRlclBhcnRpY2xlcyhkdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdlYXRoZXJBbmRTa3koZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNlYXNvbiA9IHRoaXMuc2ltPy5nZXRDdXJyZW50U2Vhc29uKCk7XG4gICAgY29uc3QgcmFpbiA9IHNlYXNvbiA/IHNlYXNvbi5yYWluSW50ZW5zaXR5IDogMDtcbiAgICBjb25zdCBoZWF0ID0gc2Vhc29uID8gc2Vhc29uLmhlYXRJbnRlbnNpdHkgOiAwO1xuXG4gICAgLy8gU3VidGxlIHNreSB0aW50IGJ5IHdlYXRoZXJcbiAgICBpZiAocmFpbiA+PSAwLjY1KSB7XG4gICAgICB0aGlzLnNreUltYWdlLnNldFRpbnQoMHhiNWM5ZDgpO1xuICAgIH0gZWxzZSBpZiAoaGVhdCA+PSAwLjcpIHtcbiAgICAgIHRoaXMuc2t5SW1hZ2Uuc2V0VGludCgweGZmZTFiMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2t5SW1hZ2UuY2xlYXJUaW50KCk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gcmFpbiBkcm9wbGV0c1xuICAgIGlmIChyYWluID4gMC4xKSB7XG4gICAgICBjb25zdCBjb3VudCA9IHJhaW4gPj0gMC44ID8gNCA6IDE7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqICh0aGlzLmxheW91dC53aWR0aCArIDgwKSxcbiAgICAgICAgICB5OiAtMTAsXG4gICAgICAgICAgdng6IC02NSxcbiAgICAgICAgICB2eTogMzYwICsgTWF0aC5yYW5kb20oKSAqIDE0MCxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDEuNCxcbiAgICAgICAgICByYWRpdXM6IDEuOCxcbiAgICAgICAgICBjb2xvcjogMHhkNmYwZmYsXG4gICAgICAgICAga2luZDogJ3JhaW4nLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXZWF0aGVyIGF0bW9zcGhlcmUgb3ZlcmxheSAoc3VuIGhhemUgZHVyaW5nIGhlYXR3YXZlcywgc29mdCByYWluIHZlaWwpXG4gICAgdGhpcy53ZWF0aGVyR2Z4LmNsZWFyKCk7XG4gICAgaWYgKGhlYXQgPj0gMC43KSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMDggKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMi40KSAqIDAuMDM7XG4gICAgICB0aGlzLndlYXRoZXJHZnguZmlsbFN0eWxlKDB4ZmZiODMwLCBwdWxzZSk7XG4gICAgICB0aGlzLndlYXRoZXJHZnguZmlsbFJlY3QoMCwgMCwgdGhpcy5sYXlvdXQud2lkdGgsIHRoaXMubGF5b3V0Lmdyb3VuZFkpO1xuICAgIH0gZWxzZSBpZiAocmFpbiA+PSAwLjc1KSB7XG4gICAgICB0aGlzLndlYXRoZXJHZnguZmlsbFN0eWxlKDB4MmQ0YTY2LCAwLjE2KTtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsUmVjdCgwLCAwLCB0aGlzLmxheW91dC53aWR0aCwgdGhpcy5sYXlvdXQuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICAvLyBLZWVwIHBhcnRpY2xlIGNvdW50IGJvdW5kZWQgZm9yIHNtb290aCBtb2JpbGUgNjBmcHNcbiAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gMTYwKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoMCwgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTYwKTtcbiAgICB9XG4gICAgdm9pZCBkdDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRmFybUFuZFNvaWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgZ3JvdW5kWSwgcG9uZFN0YXJ0WCwgcGxvdFdpZHRoIH0gPSB0aGlzLmxheW91dDtcblxuICAgIHRoaXMuYmFja2Ryb3BHZnguY2xlYXIoKTtcbiAgICB0aGlzLnNvaWxPdmVybGF5R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBMdXNoIGdyZWVuIGdyYXNzIHR1cmYgY2FwIG92ZXIgdGhlIHNvaWwgY3V0YXdheSBzZWFtXG4gICAgdGhpcy5iYWNrZHJvcEdmeC5maWxsU3R5bGUoMHg1MjhmMzMsIDEpO1xuICAgIHRoaXMuYmFja2Ryb3BHZnguZmlsbFJlY3QoMCwgZ3JvdW5kWSAtIDgsIHBvbmRTdGFydFggKyAxMiwgMTQpO1xuICAgIHRoaXMuYmFja2Ryb3BHZnguZmlsbFN0eWxlKDB4NzJiMzQ2LCAxKTtcbiAgICB0aGlzLmJhY2tkcm9wR2Z4LmZpbGxSZWN0KDAsIGdyb3VuZFkgLSA4LCBwb25kU3RhcnRYICsgNiwgNSk7XG5cbiAgICAvLyBXZXRsYW5kIGJ1ZmZlciB2aXN1YWwgc3RhdGVcbiAgICBjb25zdCBoYXNXZXRsYW5kID0gdGhpcy5zaW0udXBncmFkZXMud2V0bGFuZEJ1ZmZlciA+IDA7XG4gICAgdGhpcy53ZXRsYW5kU3ByaXRlLnNldFZpc2libGUoaGFzV2V0bGFuZCk7XG4gICAgdGhpcy5idWZmZXJMYWJlbC5zZXRWaXNpYmxlKGhhc1dldGxhbmQpO1xuICAgIGlmIChoYXNXZXRsYW5kKSB7XG4gICAgICB0aGlzLmJ1ZmZlckxhYmVsLnNldFRleHQoYEJ1ZmZlciBMdiR7dGhpcy5zaW0udXBncmFkZXMud2V0bGFuZEJ1ZmZlcn1gKTtcbiAgICAgIC8vIERlZXAgZmlsdGVyaW5nIHJvb3RzIGJlbG93IHJlZWRzXG4gICAgICBjb25zdCByeCA9IHRoaXMud2V0bGFuZFNwcml0ZS54O1xuICAgICAgdGhpcy5zb2lsT3ZlcmxheUdmeC5saW5lU3R5bGUoMi41LCAweDQ1ODAzOCwgMC43NSk7XG4gICAgICBmb3IgKGxldCByID0gLTI7IHIgPD0gMjsgcisrKSB7XG4gICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZngubW92ZVRvKHJ4ICsgciAqIDcsIGdyb3VuZFkgKyA2KTtcbiAgICAgICAgdGhpcy5zb2lsT3ZlcmxheUdmeC5saW5lVG8ocnggKyByICogMTEsIGdyb3VuZFkgKyA3NSArIE1hdGguYWJzKHIpICogOCk7XG4gICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlbmRlciBlYWNoIGZhcm0gcGxvdDogdGlsbGVkIHNvaWwgYmVkLCByb290cywgbm9kdWxlcywgc3ludGhldGljIGdyYW51bGVzLCBjcm9wIHNwcml0ZSwgcGVzdHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE5VTV9QTE9UUzsgaSsrKSB7XG4gICAgICBjb25zdCBwbG90ID0gdGhpcy5zaW0ucGxvdHNbaV07XG4gICAgICBjb25zdCBjeCA9IHRoaXMuZ2V0UGxvdENlbnRlclgoaSk7XG4gICAgICBjb25zdCBsZWZ0WCA9IGN4IC0gcGxvdFdpZHRoICogMC41O1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkUGxvdElkID09PSBpICYmIHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuXG4gICAgICAvLyBVbmRlcmdyb3VuZCBzb2lsIGNvbHVtbiBzdWJ0bGUgc2hhZGluZyBiYXNlZCBvbiByaWNobmVzcyAmIG1vaXN0dXJlXG4gICAgICBjb25zdCByaWNoQWxwaGEgPSAocGxvdC5zb2lsTml0cm9nZW4gLyAxMDApICogMC4yODtcbiAgICAgIGlmIChyaWNoQWxwaGEgPiAwLjAzKSB7XG4gICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguZmlsbFN0eWxlKDB4MjgxODBhLCByaWNoQWxwaGEpO1xuICAgICAgICB0aGlzLnNvaWxPdmVybGF5R2Z4LmZpbGxSb3VuZGVkUmVjdChsZWZ0WCArIDMsIGdyb3VuZFkgKyA2LCBwbG90V2lkdGggLSA2LCAxMjUsIDgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wYW5pb24gcHJvdGVjdGlvbiBzdWJ0bGUgZ29sZGVuIGF1cmEgcmluZyBvbiB0dXJmXG4gICAgICBpZiAocGxvdC5wcm90ZWN0ZWRCeUNvbXBhbmlvbikge1xuICAgICAgICB0aGlzLnNvaWxPdmVybGF5R2Z4LmxpbmVTdHlsZSgyLCAweGZmYjgzOCwgMC40NSk7XG4gICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QobGVmdFggKyAyLCBncm91bmRZIC0gNywgcGxvdFdpZHRoIC0gNCwgMTUsIDYpO1xuICAgICAgfVxuXG4gICAgICAvLyBIb3ZlciBoaWdobGlnaHQgZnJhbWVcbiAgICAgIGlmIChpc0hvdmVyZWQpIHtcbiAgICAgICAgdGhpcy5zb2lsT3ZlcmxheUdmeC5saW5lU3R5bGUoMi41LCAweGZmZjNiMCwgMC45Mik7XG4gICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QobGVmdFgsIGdyb3VuZFkgLSA5LCBwbG90V2lkdGgsIDE0NCwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBUaWxsZWQgc29pbCBtb3VuZCBvbiBzdXJmYWNlXG4gICAgICBjb25zdCBzb2lsTW91bmRDb2xvciA9IHBsb3QubW9pc3R1cmUgPCAyOCA/IDB4OWM3MzRiIDogMHg1YzNhMjE7XG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LmZpbGxTdHlsZShzb2lsTW91bmRDb2xvciwgMSk7XG4gICAgICB0aGlzLmJhY2tkcm9wR2Z4LmZpbGxSb3VuZGVkUmVjdChsZWZ0WCArIDQsIGdyb3VuZFkgLSA1LCBwbG90V2lkdGggLSA4LCAxMiwgNSk7XG5cbiAgICAgIC8vIFN5bnRoZXRpYyBmZXJ0aWxpemVyIGJsdWUtd2hpdGUgZ3JhbnVsZXMgdmlzaWJseSBzaXR0aW5nIGluIHVwcGVyIHNvaWxcbiAgICAgIGlmIChwbG90LnN5bnRoZXRpY05pdHJhdGUgPiAyKSB7XG4gICAgICAgIGNvbnN0IGRvdENvdW50ID0gTWF0aC5taW4oMTQsIE1hdGguY2VpbChwbG90LnN5bnRoZXRpY05pdHJhdGUgLyA3KSk7XG4gICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguZmlsbFN0eWxlKDB4NWVjNmZmLCAwLjg1KTtcbiAgICAgICAgZm9yIChsZXQgZCA9IDA7IGQgPCBkb3RDb3VudDsgZCsrKSB7XG4gICAgICAgICAgY29uc3QgZHggPSBsZWZ0WCArIDEyICsgKChkICogMjkpICUgTWF0aC5tYXgoMjAsIE1hdGguZmxvb3IocGxvdFdpZHRoIC0gMjQpKSk7XG4gICAgICAgICAgY29uc3QgZHkgPSBncm91bmRZICsgMTQgKyAoKGQgKiAxNykgJSAzNCk7XG4gICAgICAgICAgdGhpcy5zb2lsT3ZlcmxheUdmeC5maWxsQ2lyY2xlKGR4LCBkeSwgMi43KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDcm9wIHNwcml0ZSArIHVuZGVyZ3JvdW5kIHJvb3Qgc3lzdGVtXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmNyb3BTcHJpdGVzW2ldO1xuICAgICAgY29uc3QgcGVzdCA9IHRoaXMucGVzdFNwcml0ZXNbaV07XG5cbiAgICAgIGlmIChwbG90LmNyb3ApIHtcbiAgICAgICAgY29uc3QgdGV4S2V5OiBSZWNvcmQ8Q3JvcFR5cGUsIHN0cmluZz4gPSB7XG4gICAgICAgICAgY2xvdmVyOiAnY2xvdmVyX3N0YWdlcycsXG4gICAgICAgICAgd2hlYXQ6ICd3aGVhdF9zdGFnZXMnLFxuICAgICAgICAgIG1hcmlnb2xkOiAnbWFyaWdvbGRfc3RhZ2VzJyxcbiAgICAgICAgfTtcbiAgICAgICAgY29uc3Qgc3RhZ2VGcmFtZSA9IHBsb3QuZ3Jvd3RoIDwgMC4zNSA/IDAgOiBwbG90Lmdyb3d0aCA8IDAuODIgPyAxIDogMjtcbiAgICAgICAgaWYgKHNwcml0ZS50ZXh0dXJlLmtleSAhPT0gdGV4S2V5W3Bsb3QuY3JvcF0pIHtcbiAgICAgICAgICBzcHJpdGUuc2V0VGV4dHVyZSh0ZXhLZXlbcGxvdC5jcm9wXSwgc3RhZ2VGcmFtZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3ByaXRlLnNldEZyYW1lKHN0YWdlRnJhbWUpO1xuICAgICAgICB9XG4gICAgICAgIHNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgICAgIC8vIEdlbnRsZSB3aW5kIHN3YXkgKyBtYXR1cmUgZ29sZGVuIHB1bHNlXG4gICAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMi4yICsgaSAqIDEuMSkgKiAwLjAzNTtcbiAgICAgICAgc3ByaXRlLnNldFJvdGF0aW9uKHN3YXkpO1xuICAgICAgICBpZiAocGxvdC5ncm93dGggPj0gMSkge1xuICAgICAgICAgIGNvbnN0IGdsb3cgPSAwLjg1ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDUgKyBpKSAqIDAuMTU7XG4gICAgICAgICAgc3ByaXRlLnNldFRpbnQoUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3IoMjU1LCBNYXRoLnJvdW5kKDI0MCAqIGdsb3cgKyAxNSksIDE4NSkpO1xuICAgICAgICAgIC8vIFN1YnRsZSBoYXJ2ZXN0IHJlYWR5IGJlYWNvbiBhYm92ZSBjcm9wXG4gICAgICAgICAgdGhpcy5zb2lsT3ZlcmxheUdmeC5maWxsU3R5bGUoMHhmZmU4NmIsIDAuOSk7XG4gICAgICAgICAgdGhpcy5zb2lsT3ZlcmxheUdmeC5maWxsQ2lyY2xlKGN4LCBncm91bmRZIC0gNiwgNC41KTtcbiAgICAgICAgfSBlbHNlIGlmIChwbG90Lm1vaXN0dXJlIDwgMjIpIHtcbiAgICAgICAgICBzcHJpdGUuc2V0VGludCgweGQ5Yjg4Yyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRHJhdyB1bmRlcmdyb3VuZCByb290IHN5c3RlbVxuICAgICAgICBjb25zdCByb290RGVwdGggPSAyMCArIHBsb3QuZ3Jvd3RoICogNTg7XG4gICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZngubGluZVN0eWxlKDIsIDB4ZDljMjljLCAwLjgyKTtcbiAgICAgICAgY29uc3QgYnJhbmNoZXMgPSBbLTAuMzUsIC0wLjE1LCAwLCAwLjE1LCAwLjM1XTtcbiAgICAgICAgZm9yIChjb25zdCBiIG9mIGJyYW5jaGVzKSB7XG4gICAgICAgICAgdGhpcy5zb2lsT3ZlcmxheUdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgICB0aGlzLnNvaWxPdmVybGF5R2Z4Lm1vdmVUbyhjeCwgZ3JvdW5kWSArIDYpO1xuICAgICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZngubGluZVRvKGN4ICsgYiAqIHBsb3RXaWR0aCAqIDAuNywgZ3JvdW5kWSArIDYgKyByb290RGVwdGgpO1xuICAgICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gR2xvd2luZyBDbG92ZXIgUm9vdCBOb2R1bGVzIChSaGl6b2JpdW0gbml0cm9nZW4tZml4aW5nIGJhY3RlcmlhISlcbiAgICAgICAgaWYgKHBsb3QuY3JvcCA9PT0gJ2Nsb3ZlcicpIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNCArIGkpICogMC4zNTtcbiAgICAgICAgICBmb3IgKGxldCBuID0gMDsgbiA8IGJyYW5jaGVzLmxlbmd0aDsgbisrKSB7XG4gICAgICAgICAgICBjb25zdCBueCA9IGN4ICsgYnJhbmNoZXNbbl0gKiBwbG90V2lkdGggKiAwLjUyO1xuICAgICAgICAgICAgY29uc3QgbnkgPSBncm91bmRZICsgMTggKyAoMC4zNSArIChuICUgMikgKiAwLjM1KSAqIHJvb3REZXB0aDtcbiAgICAgICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguZmlsbFN0eWxlKDB4ZmZlYTc1LCAwLjI1ICogcHVsc2UpO1xuICAgICAgICAgICAgdGhpcy5zb2lsT3ZlcmxheUdmeC5maWxsQ2lyY2xlKG54LCBueSwgNy41KTtcbiAgICAgICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguZmlsbFN0eWxlKDB4ZmZmNGI4LCAwLjk1KTtcbiAgICAgICAgICAgIHRoaXMuc29pbE92ZXJsYXlHZnguZmlsbENpcmNsZShueCwgbnksIDMuNik7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGVzdCBzd2FybSBhbmltYXRpb24gaWYgdW5wcm90ZWN0ZWRcbiAgICAgICAgaWYgKHBsb3QuaGFzUGVzdHMpIHtcbiAgICAgICAgICBwZXN0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgICAgcGVzdC54ID0gY3ggKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNC41ICsgaSkgKiAxNjtcbiAgICAgICAgICBwZXN0LnkgPSBncm91bmRZIC0gNTIgKyBNYXRoLmNvcyh0aGlzLmFuaW1UaW1lICogNiArIGkpICogNztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwZXN0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHBlc3Quc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVuZGVyZ3JvdW5kIGNoZW1pc3RyeSByZWFkb3V0IGxhYmVsXG4gICAgICBjb25zdCB0b3RhbE4gPSBNYXRoLnJvdW5kKHBsb3Quc29pbE5pdHJvZ2VuICsgcGxvdC5zeW50aGV0aWNOaXRyYXRlKTtcbiAgICAgIGNvbnN0IHdhdGVyUGN0ID0gTWF0aC5yb3VuZChwbG90Lm1vaXN0dXJlKTtcbiAgICAgIGNvbnN0IHNob3dCYWMgPSB0aGlzLnNpbS51cGdyYWRlcy5zb2lsTGFiID4gMDtcbiAgICAgIGNvbnN0IGJhY1RleHQgPSBzaG93QmFjID8gYCBcdTAwQjcgQjoke01hdGgucm91bmQocGxvdC5zb2lsQmFjdGVyaWEpfWAgOiAnJztcbiAgICAgIGNvbnN0IHN5bldhcm4gPSBwbG90LnN5bnRoZXRpY05pdHJhdGUgPiAxMiA/ICchJyA6ICcnO1xuICAgICAgdGhpcy5wbG90TGFiZWxzW2ldLnNldFRleHQoYE46JHt0b3RhbE59JHtzeW5XYXJufSBcdTAwQjcgSFx1MjA4Mk86JHt3YXRlclBjdH0lJHtiYWNUZXh0fWApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUG9uZEFuZEZpc2goZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQsIGdyb3VuZFksIHBvbmRTdGFydFgsIHBvbmRXaWR0aCwgcG9uZFdhdGVyVG9wWSwgcG9uZEJlZFkgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHBvbmQgPSB0aGlzLnNpbS5wb25kO1xuXG4gICAgdGhpcy5wb25kR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBQb25kIGJhc2luIGVhcnRoZW4gYmFuayBjdXRhd2F5IGJlaGluZCB3YXRlclxuICAgIHRoaXMucG9uZEdmeC5maWxsU3R5bGUoMHg0ZjM1MjEsIDEpO1xuICAgIHRoaXMucG9uZEdmeC5maWxsUmVjdChwb25kU3RhcnRYIC0gMTAsIGdyb3VuZFkgKyA0LCBwb25kV2lkdGggKyAxMCwgaGVpZ2h0IC0gZ3JvdW5kWSk7XG5cbiAgICAvLyBXYXRlciBjb2xvciBzaGlmdHMgc21vb3RobHkgZnJvbSBjcnlzdGFsIGNlcnVsZWFuIHRvIG11cmt5IG9saXZlLWdyZWVuIGFzIGFsZ2FlIGluY3JlYXNlc1xuICAgIGNvbnN0IGFsZ2FlRnJhYyA9IFBoYXNlci5NYXRoLkNsYW1wKHBvbmQuYWxnYWVCbG9vbSAvIDEwMCwgMCwgMSk7XG4gICAgY29uc3QgciA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguTGluZWFyKDM4LCA4NiwgYWxnYWVGcmFjKSk7XG4gICAgY29uc3QgZyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguTGluZWFyKDE1NCwgMTI4LCBhbGdhZUZyYWMpKTtcbiAgICBjb25zdCBiID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoMTg2LCA2MiwgYWxnYWVGcmFjKSk7XG4gICAgY29uc3Qgd2F0ZXJDb2xvciA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkdldENvbG9yKHIsIGcsIGIpO1xuXG4gICAgY29uc3QgZGVlcFIgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkxpbmVhcigyMCwgNDQsIGFsZ2FlRnJhYykpO1xuICAgIGNvbnN0IGRlZXBHID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoOTQsIDcyLCBhbGdhZUZyYWMpKTtcbiAgICBjb25zdCBkZWVwQiA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguTGluZWFyKDEyNiwgMzYsIGFsZ2FlRnJhYykpO1xuICAgIGNvbnN0IGRlZXBXYXRlckNvbG9yID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3IoZGVlcFIsIGRlZXBHLCBkZWVwQik7XG5cbiAgICAvLyBXYXRlciBib2R5XG4gICAgdGhpcy5wb25kR2Z4LmZpbGxTdHlsZSh3YXRlckNvbG9yLCAwLjkyKTtcbiAgICB0aGlzLnBvbmRHZnguZmlsbFJlY3QocG9uZFN0YXJ0WCwgcG9uZFdhdGVyVG9wWSwgcG9uZFdpZHRoLCAocG9uZEJlZFkgLSBwb25kV2F0ZXJUb3BZKSAqIDAuNTUpO1xuICAgIHRoaXMucG9uZEdmeC5maWxsU3R5bGUoZGVlcFdhdGVyQ29sb3IsIDAuOTUpO1xuICAgIHRoaXMucG9uZEdmeC5maWxsUmVjdChcbiAgICAgIHBvbmRTdGFydFgsXG4gICAgICBwb25kV2F0ZXJUb3BZICsgKHBvbmRCZWRZIC0gcG9uZFdhdGVyVG9wWSkgKiAwLjUsXG4gICAgICBwb25kV2lkdGgsXG4gICAgICAocG9uZEJlZFkgLSBwb25kV2F0ZXJUb3BZKSAqIDAuNTJcbiAgICApO1xuXG4gICAgLy8gU2FuZHkvcGViYmx5IHBvbmQgYmVkXG4gICAgdGhpcy5wb25kR2Z4LmZpbGxTdHlsZSgweDhhNzI1MSwgMSk7XG4gICAgdGhpcy5wb25kR2Z4LmZpbGxSZWN0KHBvbmRTdGFydFgsIHBvbmRCZWRZLCBwb25kV2lkdGgsIGhlaWdodCAtIHBvbmRCZWRZKTtcblxuICAgIC8vIEdlbnRsZSBzdW5saXQgc3VyZmFjZSBzaGltbWVyIHdhdmVcbiAgICB0aGlzLnBvbmRHZngubGluZVN0eWxlKDMsIDB4YmVmMmZmLCAwLjcyKTtcbiAgICB0aGlzLnBvbmRHZnguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IHBvbmRTdGFydFg7IHggPD0gd2lkdGg7IHggKz0gMTQpIHtcbiAgICAgIGNvbnN0IHd5ID0gcG9uZFdhdGVyVG9wWSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjYgKyB4ICogMC4wNCkgKiAyLjU7XG4gICAgICBpZiAoeCA9PT0gcG9uZFN0YXJ0WCkgdGhpcy5wb25kR2Z4Lm1vdmVUbyh4LCB3eSk7XG4gICAgICBlbHNlIHRoaXMucG9uZEdmeC5saW5lVG8oeCwgd3kpO1xuICAgIH1cbiAgICB0aGlzLnBvbmRHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gU3dheWluZyBhcXVhdGljIHBsYW50cyBvbiBwb25kIGJlZFxuICAgIGNvbnN0IHBsYW50Q291bnQgPSA0O1xuICAgIHRoaXMucG9uZEdmeC5saW5lU3R5bGUoMywgMHgzYjhjNTIsIDAuODUpO1xuICAgIGZvciAobGV0IHAgPSAwOyBwIDwgcGxhbnRDb3VudDsgcCsrKSB7XG4gICAgICBjb25zdCBweCA9IHBvbmRTdGFydFggKyAzMiArIChwIC8gcGxhbnRDb3VudCkgKiAocG9uZFdpZHRoIC0gNTIpO1xuICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjggKyBwKSAqIDg7XG4gICAgICB0aGlzLnBvbmRHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnBvbmRHZngubW92ZVRvKHB4LCBwb25kQmVkWSArIDIpO1xuICAgICAgdGhpcy5wb25kR2Z4LmxpbmVUbyhweCArIHN3YXksIHBvbmRCZWRZIC0gMzggLSAocCAlIDIpICogMTQpO1xuICAgICAgdGhpcy5wb25kR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBTdXJmYWNlIEFsZ2FlIEJsb29tIE1hdCFcbiAgICBpZiAocG9uZC5hbGdhZUJsb29tID4gNikge1xuICAgICAgY29uc3QgbWF0VGhpY2tuZXNzID0gNSArIChwb25kLmFsZ2FlQmxvb20gLyAxMDApICogMjQ7XG4gICAgICB0aGlzLnBvbmRHZnguZmlsbFN0eWxlKDB4NGRhODMyLCAwLjg4KTtcbiAgICAgIHRoaXMucG9uZEdmeC5maWxsUmVjdChwb25kU3RhcnRYLCBwb25kV2F0ZXJUb3BZIC0gMiwgcG9uZFdpZHRoLCBtYXRUaGlja25lc3MpO1xuICAgICAgdGhpcy5wb25kR2Z4LmZpbGxTdHlsZSgweDdmZDY0MiwgMC42OCk7XG4gICAgICBmb3IgKGxldCBieCA9IHBvbmRTdGFydFggKyAxODsgYnggPCB3aWR0aCAtIDEyOyBieCArPSAzNCkge1xuICAgICAgICBjb25zdCByYWQgPSA1ICsgKHBvbmQuYWxnYWVCbG9vbSAvIDEwMCkgKiA2O1xuICAgICAgICB0aGlzLnBvbmRHZnguZmlsbENpcmNsZShieCwgcG9uZFdhdGVyVG9wWSArIG1hdFRoaWNrbmVzcyAqIDAuNCwgcmFkKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3Bhd24gc2lua2luZyBkZWNheWluZyBhbGdhZSBmbGFrZXNcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgKHBvbmQuYWxnYWVCbG9vbSAvIDEwMCkgKiAwLjM1KSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHBvbmRTdGFydFggKyAxNCArIE1hdGgucmFuZG9tKCkgKiAocG9uZFdpZHRoIC0gMjgpLFxuICAgICAgICAgIHk6IHBvbmRXYXRlclRvcFkgKyBtYXRUaGlja25lc3MsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgICAgdnk6IDE4ICsgTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMy4wLFxuICAgICAgICAgIHJhZGl1czogMy4yLFxuICAgICAgICAgIGNvbG9yOiAweDVjNzUyYixcbiAgICAgICAgICBraW5kOiAnZGVjYXknLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBPeHlnZW4gYnViYmxlcyByaXNpbmcgaW4gaGVhbHRoeSBwb25kXG4gICAgaWYgKE1hdGgucmFuZG9tKCkgPCAocG9uZC5kaXNzb2x2ZWRPeHlnZW4gLyAxMDApICogMC4yMikge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHBvbmRTdGFydFggKyAxOCArIE1hdGgucmFuZG9tKCkgKiAocG9uZFdpZHRoIC0gMzYpLFxuICAgICAgICB5OiBwb25kQmVkWSAtIDgsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgICB2eTogLSgyNCArIE1hdGgucmFuZG9tKCkgKiAyMCksXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDIuNSxcbiAgICAgICAgcmFkaXVzOiAyLjgsXG4gICAgICAgIGNvbG9yOiAweGQ5ZjlmZixcbiAgICAgICAga2luZDogJ2J1YmJsZScsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3dpbW1pbmcgdHJvdXRcbiAgICBjb25zdCBtaW5YID0gcG9uZFN0YXJ0WCArIDM2O1xuICAgIGNvbnN0IG1heFggPSBNYXRoLm1heChtaW5YICsgMjAsIHdpZHRoIC0gMzYpO1xuICAgIGNvbnN0IHNwZWVkRmFjdG9yID0gcG9uZC5kaXNzb2x2ZWRPeHlnZW4gPiA0MCA/IDEuMCA6IDAuNDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5maXNoVmlzdWFscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZnYgPSB0aGlzLmZpc2hWaXN1YWxzW2ldO1xuICAgICAgY29uc3QgYWxpdmUgPSBpIDwgcG9uZC5maXNoQWxpdmU7XG4gICAgICBjb25zdCBzcCA9IGZ2LnNwcml0ZTtcblxuICAgICAgaWYgKCFhbGl2ZSkge1xuICAgICAgICAvLyBCZWxseS11cCBmbG9hdGluZyBuZWFyIHRvcCBvbiBveHlnZW4gZGVwbGV0aW9uXG4gICAgICAgIHNwLnNldEZsaXBZKHRydWUpO1xuICAgICAgICBzcC55ID0gUGhhc2VyLk1hdGguTGluZWFyKHNwLnksIHBvbmRXYXRlclRvcFkgKyAxNCwgZHQgKiAxLjYpO1xuICAgICAgICBzcC5zZXRUaW50KDB4OWFiMDllKTtcbiAgICAgICAgc3AuYW5pbXMucGF1c2UoKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIHNwLnNldEZsaXBZKGZhbHNlKTtcbiAgICAgIHNwLmNsZWFyVGludCgpO1xuICAgICAgaWYgKHNwLmFuaW1zLmlzUGF1c2VkKSBzcC5hbmltcy5yZXN1bWUoKTtcblxuICAgICAgc3AueCArPSBmdi52eCAqIHNwZWVkRmFjdG9yICogZHQ7XG4gICAgICBpZiAoc3AueCA+IG1heFgpIHtcbiAgICAgICAgc3AueCA9IG1heFg7XG4gICAgICAgIGZ2LnZ4ID0gLU1hdGguYWJzKGZ2LnZ4KTtcbiAgICAgIH0gZWxzZSBpZiAoc3AueCA8IG1pblgpIHtcbiAgICAgICAgc3AueCA9IG1pblg7XG4gICAgICAgIGZ2LnZ4ID0gTWF0aC5hYnMoZnYudngpO1xuICAgICAgfVxuICAgICAgc3Auc2V0RmxpcFgoZnYudnggPCAwKTtcblxuICAgICAgLy8gU3RyZXNzZWQgZmlzaCByaXNlIG5lYXIgdGhlIHN1cmZhY2UgdG8gZ2FzcCB3aGVuIERPIDwgNDUlXG4gICAgICBjb25zdCB0YXJnZXRGcmFjID0gcG9uZC5kaXNzb2x2ZWRPeHlnZW4gPCA0NSA/IDAuMTggKyBpICogMC4wNCA6IGZ2LmJhc2VEZXB0aEZyYWM7XG4gICAgICBjb25zdCB0YXJnZXRZID1cbiAgICAgICAgcG9uZFdhdGVyVG9wWSArXG4gICAgICAgIHRhcmdldEZyYWMgKiAocG9uZEJlZFkgLSBwb25kV2F0ZXJUb3BZKSArXG4gICAgICAgIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjEgKyBmdi5waGFzZSkgKiA2O1xuICAgICAgc3AueSA9IFBoYXNlci5NYXRoLkxpbmVhcihzcC55LCB0YXJnZXRZLCBkdCAqIDIuMik7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGRpZWdldGljIHBvbmQgc3RhdHVzIGxhYmVsXG4gICAgY29uc3QgYWxnYWVQY3QgPSBNYXRoLnJvdW5kKHBvbmQuYWxnYWVCbG9vbSk7XG4gICAgY29uc3QgZG9QY3QgPSBNYXRoLnJvdW5kKHBvbmQuZGlzc29sdmVkT3h5Z2VuKTtcbiAgICB0aGlzLnBvbmRMYWJlbC5zZXRUZXh0KFxuICAgICAgYFBvbmQgT1x1MjA4MjogJHtkb1BjdH0lIFx1MDBCNyBBbGdhZTogJHthbGdhZVBjdH0lIFx1MDBCNyBGaXNoOiAke3BvbmQuZmlzaEFsaXZlfS81YFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuZFJlbmRlclBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYXJ0aWNsZUdmeC5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcblxuICAgICAgY29uc3QgYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgaWYgKHAua2luZCA9PT0gJ3JhaW4nKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVHZngubGluZVN0eWxlKDEuNiwgcC5jb2xvciwgMC41NSAqIGFscGhhKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5tb3ZlVG8ocC54LCBwLnkpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlR2Z4LmxpbmVUbyhwLnggKyA1LCBwLnkgLSAxNik7XG4gICAgICAgIHRoaXMucGFydGljbGVHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfSBlbHNlIGlmIChwLmtpbmQgPT09ICdidWJibGUnKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVHZngubGluZVN0eWxlKDEuNCwgcC5jb2xvciwgMC44ICogYWxwaGEpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlR2Z4LnN0cm9rZUNpcmNsZShwLngsIHAueSwgcC5yYWRpdXMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsU3R5bGUocC5jb2xvciwgMC45ICogYWxwaGEpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlR2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAucmFkaXVzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDcm9wVHlwZSwgU2Vhc29uQ29uZmlnLCBVcGdyYWRlS2V5IH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBOVU1fUExPVFMgPSA1O1xuZXhwb3J0IGNvbnN0IFNUQVJUSU5HX0NPSU5TID0gNDU7XG5leHBvcnQgY29uc3QgRkVSVElMSVpFUl9DT1NUID0gMTU7XG5leHBvcnQgY29uc3QgSVJSSUdBVEVfQ09TVCA9IDI7XG5cbmV4cG9ydCBjb25zdCBDUk9QX0NPTkZJRzogUmVjb3JkPFxuICBDcm9wVHlwZSxcbiAge1xuICAgIGxhYmVsOiBzdHJpbmc7XG4gICAgY29zdDogbnVtYmVyO1xuICAgIGJhc2VHcm93U2VjOiBudW1iZXI7XG4gICAgbml0cm9nZW5OZWVkUGVyU2VjOiBudW1iZXI7XG4gICAgbml0cm9nZW5GaXhQZXJTZWM6IG51bWJlcjtcbiAgICBoYXJ2ZXN0Q29pbnM6IG51bWJlcjtcbiAgICBoYXJ2ZXN0U2NvcmU6IG51bWJlcjtcbiAgICB0aWxsT3JnYW5pY046IG51bWJlcjtcbiAgfVxuPiA9IHtcbiAgY2xvdmVyOiB7XG4gICAgbGFiZWw6ICdSZWQgQ2xvdmVyJyxcbiAgICBjb3N0OiA1LFxuICAgIGJhc2VHcm93U2VjOiAxMSxcbiAgICBuaXRyb2dlbk5lZWRQZXJTZWM6IDAsXG4gICAgbml0cm9nZW5GaXhQZXJTZWM6IDMuNCxcbiAgICBoYXJ2ZXN0Q29pbnM6IDEyLFxuICAgIGhhcnZlc3RTY29yZTogMzAsXG4gICAgdGlsbE9yZ2FuaWNOOiAzNCxcbiAgfSxcbiAgd2hlYXQ6IHtcbiAgICBsYWJlbDogJ0dvbGRlbiBXaGVhdCcsXG4gICAgY29zdDogMTAsXG4gICAgYmFzZUdyb3dTZWM6IDEzLFxuICAgIG5pdHJvZ2VuTmVlZFBlclNlYzogMy4yLFxuICAgIG5pdHJvZ2VuRml4UGVyU2VjOiAwLFxuICAgIGhhcnZlc3RDb2luczogNDYsXG4gICAgaGFydmVzdFNjb3JlOiAxMjAsXG4gICAgdGlsbE9yZ2FuaWNOOiAwLFxuICB9LFxuICBtYXJpZ29sZDoge1xuICAgIGxhYmVsOiAnTWFyaWdvbGQnLFxuICAgIGNvc3Q6IDEwLFxuICAgIGJhc2VHcm93U2VjOiAxMixcbiAgICBuaXRyb2dlbk5lZWRQZXJTZWM6IDEuMSxcbiAgICBuaXRyb2dlbkZpeFBlclNlYzogMCxcbiAgICBoYXJ2ZXN0Q29pbnM6IDI0LFxuICAgIGhhcnZlc3RTY29yZTogNjAsXG4gICAgdGlsbE9yZ2FuaWNOOiA4LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFVQR1JBREVfQ09ORklHOiBSZWNvcmQ8XG4gIFVwZ3JhZGVLZXksXG4gIHtcbiAgICBuYW1lOiBzdHJpbmc7XG4gICAgY29zdHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXTtcbiAgICBkZXNjcmlwdGlvbnM6IFtzdHJpbmcsIHN0cmluZywgc3RyaW5nXTtcbiAgfVxuPiA9IHtcbiAgc29pbExhYjoge1xuICAgIG5hbWU6ICdTb2lsIExhYicsXG4gICAgY29zdHM6IFs0MCwgNzUsIDExNV0sXG4gICAgZGVzY3JpcHRpb25zOiBbXG4gICAgICAnVW5sb2NrcyBsaXZlIEJhY3RlcmlhIHJlYWRvdXQgJiBib29zdHMgQ2xvdmVyIE5cdTIwODIgZml4YXRpb24gKzM1JS4nLFxuICAgICAgJ1JlZmluZXMgbml0cmlmeWluZyBjdWx0dXJlczogQ2xvdmVyIGZpeGVzIE5cdTIwODIgKzcwJSBmYXN0ZXIuJyxcbiAgICAgICdNYXN0ZXIgYmlvLWxhYjogQ2xvdmVyIGZpeGVzIE5cdTIwODIgKzEwNSUgZmFzdGVyICYgcmVzdG9yZXMgc29pbCBtaWNyb2Jlcy4nLFxuICAgIF0sXG4gIH0sXG4gIHNlZWRWYXVsdDoge1xuICAgIG5hbWU6ICdIZWlybG9vbSBWYXVsdCcsXG4gICAgY29zdHM6IFs0NSwgODAsIDEyNV0sXG4gICAgZGVzY3JpcHRpb25zOiBbXG4gICAgICAnQ3JvcHMgZ3JvdyAyMiUgZmFzdGVyLCB5aWVsZCArMjAlIGNvaW5zLCBhbmQgcmVzaXN0IGhlYXQgJiBwZXN0cy4nLFxuICAgICAgJ1Jlc2lsaWVudCBoZXJpdGFnZSBsaW5lczogKzQ0JSBncm93dGggc3BlZWQgJiArNDAlIGhhcnZlc3QgdmFsdWUuJyxcbiAgICAgICdHb2xkZW4gc3Rld2FyZCBjdWx0aXZhcnM6ICs2NiUgZ3Jvd3RoIHNwZWVkICYgKzY1JSBoYXJ2ZXN0IHZhbHVlLicsXG4gICAgXSxcbiAgfSxcbiAgd2V0bGFuZEJ1ZmZlcjoge1xuICAgIG5hbWU6ICdXZXRsYW5kIEJ1ZmZlcicsXG4gICAgY29zdHM6IFs0NSwgODUsIDEyNV0sXG4gICAgZGVzY3JpcHRpb25zOiBbXG4gICAgICAnUGxhbnRzIG1hcnNoIHJlZWRzIG9uIHRoZSBiYW5rLCBmaWx0ZXJpbmcgNTAlIG9mIG5pdHJhdGUgcnVub2ZmLicsXG4gICAgICAnRGVlcCBjYXR0YWlsIHJvb3RiZWQgZmlsdGVycyA3MiUgb2YgcnVub2ZmICYgYm9vc3RzIHBvbmQgT1x1MjA4MiByZWNvdmVyeS4nLFxuICAgICAgJ0x1c2ggcmlwYXJpYW4gbWFyc2ggZmlsdGVycyA5MCUgb2YgcnVub2ZmICYgcHJvdGVjdHMgcG9uZCBjbGFyaXR5LicsXG4gICAgXSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTRUFTT05TOiBTZWFzb25Db25maWdbXSA9IFtcbiAge1xuICAgIHNlYXNvbk51bWJlcjogMSxcbiAgICBuYW1lOiAnU3ByaW5nIFllYXIgMScsXG4gICAgd2VhdGhlcjogJ2dlbnRsZV9yYWluJyxcbiAgICB3ZWF0aGVyTGFiZWw6ICdHZW50bGUgU2hvd2VycycsXG4gICAgaXNIYXphcmQ6IGZhbHNlLFxuICAgIGR1cmF0aW9uU2VjOiAzNixcbiAgICByYWluSW50ZW5zaXR5OiAwLjI4LFxuICAgIGhlYXRJbnRlbnNpdHk6IDAuMTUsXG4gICAgcGVzdFByZXNzdXJlOiAwLFxuICAgIHRpcDogJ1BsYW50IENsb3ZlciBvbiBsb3ctTiBwbG90cyB0byBmaXggTlx1MjA4MiBuYXR1cmFsbHksIGFuZCBXaGVhdCBvbiByaWNoIHBsb3RzIGZvciBoYXJ2ZXN0IGNvaW5zIScsXG4gIH0sXG4gIHtcbiAgICBzZWFzb25OdW1iZXI6IDIsXG4gICAgbmFtZTogJ1N1bW1lciBZZWFyIDEnLFxuICAgIHdlYXRoZXI6ICdoZWF0d2F2ZScsXG4gICAgd2VhdGhlckxhYmVsOiAnSGVhdHdhdmUnLFxuICAgIGlzSGF6YXJkOiB0cnVlLFxuICAgIGR1cmF0aW9uU2VjOiAzNixcbiAgICByYWluSW50ZW5zaXR5OiAwLFxuICAgIGhlYXRJbnRlbnNpdHk6IDAuOTIsXG4gICAgcGVzdFByZXNzdXJlOiAwLjE1LFxuICAgIHRpcDogJ0hlYXR3YXZlISBTb2lsIG1vaXN0dXJlIGRyb3BzIGZhc3QgXHUyMDE0IHVzZSBJcnJpZ2F0ZSAoNSkgdG8ga2VlcCBjcm9wcyB0aHJpdmluZy4nLFxuICB9LFxuICB7XG4gICAgc2Vhc29uTnVtYmVyOiAzLFxuICAgIG5hbWU6ICdBdXR1bW4gWWVhciAxJyxcbiAgICB3ZWF0aGVyOiAnaGVhdnlfcmFpbicsXG4gICAgd2VhdGhlckxhYmVsOiAnSGVhdnkgUmFpbnN0b3JtJyxcbiAgICBpc0hhemFyZDogdHJ1ZSxcbiAgICBkdXJhdGlvblNlYzogMzgsXG4gICAgcmFpbkludGVuc2l0eTogMS4wLFxuICAgIGhlYXRJbnRlbnNpdHk6IDAuMDUsXG4gICAgcGVzdFByZXNzdXJlOiAwLFxuICAgIHRpcDogJ0hlYXZ5IFJhaW5zdG9ybSEgRXhjZXNzIFN5bnRoZXRpYyBGZXJ0aWxpemVyIHdhc2hlcyBzdHJhaWdodCBpbnRvIHRoZSBwb25kIFx1MjAxNCByZWx5IG9uIENsb3ZlciEnLFxuICB9LFxuICB7XG4gICAgc2Vhc29uTnVtYmVyOiA0LFxuICAgIG5hbWU6ICdTcHJpbmcgWWVhciAyJyxcbiAgICB3ZWF0aGVyOiAncGVzdF9vdXRicmVhaycsXG4gICAgd2VhdGhlckxhYmVsOiAnUGVzdCBPdXRicmVhaycsXG4gICAgaXNIYXphcmQ6IHRydWUsXG4gICAgZHVyYXRpb25TZWM6IDM4LFxuICAgIHJhaW5JbnRlbnNpdHk6IDAuMixcbiAgICBoZWF0SW50ZW5zaXR5OiAwLjMsXG4gICAgcGVzdFByZXNzdXJlOiAwLjk1LFxuICAgIHRpcDogJ1Blc3QgT3V0YnJlYWshIFBsYW50IE1hcmlnb2xkcyAoMykgbmV4dCB0byBXaGVhdCB0byBkZXRlciBiZWV0bGVzIGZyb20gbmVpZ2hib3JpbmcgcGxvdHMuJyxcbiAgfSxcbiAge1xuICAgIHNlYXNvbk51bWJlcjogNSxcbiAgICBuYW1lOiAnU3VtbWVyIFllYXIgMicsXG4gICAgd2VhdGhlcjogJ2Ryb3VnaHRfcGVzdHMnLFxuICAgIHdlYXRoZXJMYWJlbDogJ1Njb3JjaGluZyBQZXN0cycsXG4gICAgaXNIYXphcmQ6IHRydWUsXG4gICAgZHVyYXRpb25TZWM6IDQwLFxuICAgIHJhaW5JbnRlbnNpdHk6IDAuMDUsXG4gICAgaGVhdEludGVuc2l0eTogMC44NSxcbiAgICBwZXN0UHJlc3N1cmU6IDAuNzgsXG4gICAgdGlwOiAnRHJ5IGhlYXQgKyBwZXN0cyEgQ29tYmluZSBNYXJpZ29sZCBjb21wYW5pb25zLCBJcnJpZ2F0aW9uLCBhbmQgQ2xvdmVyIHJvdGF0aW9ucy4nLFxuICB9LFxuICB7XG4gICAgc2Vhc29uTnVtYmVyOiA2LFxuICAgIG5hbWU6ICdBdXR1bW4gWWVhciAyJyxcbiAgICB3ZWF0aGVyOiAnbW9uc29vbicsXG4gICAgd2VhdGhlckxhYmVsOiAnTW9uc29vbiBIYXJ2ZXN0JyxcbiAgICBpc0hhemFyZDogdHJ1ZSxcbiAgICBkdXJhdGlvblNlYzogNDIsXG4gICAgcmFpbkludGVuc2l0eTogMS4wLFxuICAgIGhlYXRJbnRlbnNpdHk6IDAuMSxcbiAgICBwZXN0UHJlc3N1cmU6IDAuMzUsXG4gICAgdGlwOiAnRmluYWwgU2Vhc29uISBCcmluZyBpbiBhIGJ1bXBlciBXaGVhdCBoYXJ2ZXN0IHdoaWxlIGtlZXBpbmcgUG9uZCBPXHUyMDgyIGhlYWx0aHkhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXRVRMQU5EX0ZJTFRFUl9SQVRFUyA9IFswLCAwLjUsIDAuNzIsIDAuOV07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIENST1BfQ09ORklHLFxuICBGRVJUSUxJWkVSX0NPU1QsXG4gIElSUklHQVRFX0NPU1QsXG4gIE5VTV9QTE9UUyxcbiAgU0VBU09OUyxcbiAgU1RBUlRJTkdfQ09JTlMsXG4gIFVQR1JBREVfQ09ORklHLFxuICBXRVRMQU5EX0ZJTFRFUl9SQVRFUyxcbn0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHtcbiAgQ3JvcFR5cGUsXG4gIFBsb3RTdGF0ZSxcbiAgUG9uZFN0YXRlLFxuICBTY3JlZW5Nb2RlLFxuICBTZWFzb25Db25maWcsXG4gIFNlYXNvblN1bW1hcnksXG4gIFNpbUV2ZW50TWFwLFxuICBUb29sVHlwZSxcbiAgVXBncmFkZUtleSxcbiAgVXBncmFkZXNTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGNsYW1wKHY6IG51bWJlciwgbWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KG1pbiwgTWF0aC5taW4obWF4LCB2KSk7XG59XG5cbmV4cG9ydCBjbGFzcyBGYXJtU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBldmVudHMgPSBuZXcgRXZlbnRFbWl0dGVyPFNpbUV2ZW50TWFwPigpO1xuXG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBzZWxlY3RlZFRvb2w6IFRvb2xUeXBlID0gJ2Nsb3Zlcic7XG5cbiAgcHVibGljIGNvaW5zID0gU1RBUlRJTkdfQ09JTlM7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBzZWFzb25JbmRleCA9IDA7XG4gIHB1YmxpYyBzZWFzb25FbGFwc2VkID0gMDtcblxuICBwdWJsaWMgcGxvdHM6IFBsb3RTdGF0ZVtdID0gW107XG4gIHB1YmxpYyBwb25kOiBQb25kU3RhdGUgPSB0aGlzLmNyZWF0ZUluaXRpYWxQb25kKCk7XG4gIHB1YmxpYyB1cGdyYWRlczogVXBncmFkZXNTdGF0ZSA9IHtcbiAgICBzb2lsTGFiOiAwLFxuICAgIHNlZWRWYXVsdDogMCxcbiAgICB3ZXRsYW5kQnVmZmVyOiAwLFxuICB9O1xuXG4gIHByaXZhdGUgc2Vhc29uSGFydmVzdHMgPSAwO1xuICBwcml2YXRlIHNlYXNvbkNvaW5zRWFybmVkID0gMDtcbiAgcHJpdmF0ZSBzZWFzb25SdW5vZmZFdmVudHMgPSAwO1xuICBwcml2YXRlIHJ1bm9mZlZpc3VhbEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBuMlZpc3VhbEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBsb3dEb0FsZXJ0Q29vbGRvd24gPSAwO1xuICBwcml2YXRlIGRyeUFsZXJ0Q29vbGRvd24gPSAwO1xuICBwcml2YXRlIHBlc3RBbGVydENvb2xkb3duID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnJlc2V0V29ybGRGb3JEZW1vKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxQb25kKCk6IFBvbmRTdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG5pdHJhdGU6IDQsXG4gICAgICBhbGdhZUJsb29tOiAzLFxuICAgICAgZGVjYXlpbmdBbGdhZTogMSxcbiAgICAgIGRpc3NvbHZlZE94eWdlbjogOTIsXG4gICAgICBmaXNoQWxpdmU6IDUsXG4gICAgICBsb3dPeHlnZW5UaW1lcjogMCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRTZWFzb24oKTogU2Vhc29uQ29uZmlnIHtcbiAgICByZXR1cm4gU0VBU09OU1tjbGFtcCh0aGlzLnNlYXNvbkluZGV4LCAwLCBTRUFTT05TLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTZWFzb25UaW1lTGVmdCgpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1heCgwLCB0aGlzLmdldEN1cnJlbnRTZWFzb24oKS5kdXJhdGlvblNlYyAtIHRoaXMuc2Vhc29uRWxhcHNlZCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRXb3JsZEZvckRlbW8oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZFRvb2wgPSAnY2xvdmVyJztcbiAgICB0aGlzLmNvaW5zID0gU1RBUlRJTkdfQ09JTlM7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zZWFzb25JbmRleCA9IDA7XG4gICAgdGhpcy5zZWFzb25FbGFwc2VkID0gMDtcbiAgICB0aGlzLnNlYXNvbkhhcnZlc3RzID0gMDtcbiAgICB0aGlzLnNlYXNvbkNvaW5zRWFybmVkID0gMDtcbiAgICB0aGlzLnNlYXNvblJ1bm9mZkV2ZW50cyA9IDA7XG4gICAgdGhpcy51cGdyYWRlcyA9IHsgc29pbExhYjogMCwgc2VlZFZhdWx0OiAwLCB3ZXRsYW5kQnVmZmVyOiAwIH07XG4gICAgdGhpcy5wb25kID0gdGhpcy5jcmVhdGVJbml0aWFsUG9uZCgpO1xuXG4gICAgdGhpcy5wbG90cyA9IFtcbiAgICAgIHRoaXMubWFrZVBsb3QoMCwgJ2Nsb3ZlcicsIDAuNzIsIDU4LCAwLCA3NCwgNzgpLFxuICAgICAgdGhpcy5tYWtlUGxvdCgxLCAnd2hlYXQnLCAwLjUyLCA2NiwgMCwgNTYsIDc1KSxcbiAgICAgIHRoaXMubWFrZVBsb3QoMiwgbnVsbCwgMCwgMjYsIDAsIDQyLCA3MiksXG4gICAgICB0aGlzLm1ha2VQbG90KDMsIG51bGwsIDAsIDc0LCAwLCA2MiwgNzYpLFxuICAgICAgdGhpcy5tYWtlUGxvdCg0LCAnbWFyaWdvbGQnLCAwLjY1LCA1MCwgMCwgNTgsIDc0KSxcbiAgICBdO1xuICAgIHRoaXMucmVjb21wdXRlQ29tcGFuaW9uUHJvdGVjdGlvbigpO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXRlX2NoYW5nZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFdvcmxkRm9yRGVtbygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXRlX2NoYW5nZWQnKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZVBsb3QoXG4gICAgaWQ6IG51bWJlcixcbiAgICBjcm9wOiBDcm9wVHlwZSB8IG51bGwsXG4gICAgZ3Jvd3RoOiBudW1iZXIsXG4gICAgc29pbE5pdHJvZ2VuOiBudW1iZXIsXG4gICAgc3ludGhldGljTml0cmF0ZTogbnVtYmVyLFxuICAgIHNvaWxCYWN0ZXJpYTogbnVtYmVyLFxuICAgIG1vaXN0dXJlOiBudW1iZXJcbiAgKTogUGxvdFN0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgaWQsXG4gICAgICBjcm9wLFxuICAgICAgZ3Jvd3RoLFxuICAgICAgc29pbE5pdHJvZ2VuLFxuICAgICAgc3ludGhldGljTml0cmF0ZSxcbiAgICAgIHNvaWxCYWN0ZXJpYSxcbiAgICAgIG1vaXN0dXJlLFxuICAgICAgcGVzdERhbWFnZTogMCxcbiAgICAgIGhhc1Blc3RzOiBmYWxzZSxcbiAgICAgIHByb3RlY3RlZEJ5Q29tcGFuaW9uOiBmYWxzZSxcbiAgICAgIGxhc3RDcm9wOiBudWxsLFxuICAgICAgbWF0dXJlTm90aWZpZWQ6IGdyb3d0aCA+PSAxLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0VG9vbCh0b29sOiBUb29sVHlwZSk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gdG9vbDtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzdGF0ZV9jaGFuZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgaW50ZXJhY3RQbG90KHBsb3RJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBwbG90ID0gdGhpcy5wbG90c1twbG90SWRdO1xuICAgIGlmICghcGxvdCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gQXV0by1oYXJ2ZXN0IGFueSBtYXR1cmUgY3JvcCByZWdhcmRsZXNzIG9mIHNlbGVjdGVkIHRvb2wgZm9yIHNtb290aCBVWCFcbiAgICBpZiAocGxvdC5jcm9wICYmIHBsb3QuZ3Jvd3RoID49IDEpIHtcbiAgICAgIHJldHVybiB0aGlzLmhhcnZlc3RQbG90KHBsb3QpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkVG9vbCA9PT0gJ2hhcnZlc3QnKSB7XG4gICAgICBpZiAoIXBsb3QuY3JvcCkge1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgICBtZXNzYWdlOiAnUGxvdCBpcyBlbXB0eSBcdTIwMTQgc2VsZWN0IENsb3ZlciwgV2hlYXQsIG9yIE1hcmlnb2xkIHRvIHBsYW50LicsXG4gICAgICAgICAgc2V2ZXJpdHk6ICdpbmZvJyxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgICBtZXNzYWdlOiBgJHtDUk9QX0NPTkZJR1twbG90LmNyb3BdLmxhYmVsfSBpcyBzdGlsbCBncm93aW5nICgke01hdGgucm91bmQocGxvdC5ncm93dGggKiAxMDApfSUpLmAsXG4gICAgICAgICAgc2V2ZXJpdHk6ICdpbmZvJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRUb29sID09PSAnaXJyaWdhdGUnKSB7XG4gICAgICBpZiAocGxvdC5tb2lzdHVyZSA+PSA5Nikge1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgICBtZXNzYWdlOiAnU29pbCBpcyBhbHJlYWR5IHdlbGwgd2F0ZXJlZCEnLFxuICAgICAgICAgIHNldmVyaXR5OiAnaW5mbycsXG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5jb2lucyA8IElSUklHQVRFX0NPU1QpIHtcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgICAgbWVzc2FnZTogYE5lZWQgJCR7SVJSSUdBVEVfQ09TVH0gdG8gaXJyaWdhdGUhYCxcbiAgICAgICAgICBzZXZlcml0eTogJ3dhcm4nLFxuICAgICAgICB9KTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgICAgdGhpcy5jb2lucyAtPSBJUlJJR0FURV9DT1NUO1xuICAgICAgcGxvdC5tb2lzdHVyZSA9IDEwMDtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2lycmlnYXRlZCcsIHsgcGxvdElkIH0pO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVfY2hhbmdlZCcpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRUb29sID09PSAnZmVydGlsaXplcicpIHtcbiAgICAgIGlmICh0aGlzLmNvaW5zIDwgRkVSVElMSVpFUl9DT1NUKSB7XG4gICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2FsZXJ0Jywge1xuICAgICAgICAgIG1lc3NhZ2U6IGBOZWVkICQke0ZFUlRJTElaRVJfQ09TVH0gZm9yIFN5bnRoZXRpYyBGZXJ0aWxpemVyIWAsXG4gICAgICAgICAgc2V2ZXJpdHk6ICd3YXJuJyxcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY29pbnMgLT0gRkVSVElMSVpFUl9DT1NUO1xuICAgICAgcGxvdC5zeW50aGV0aWNOaXRyYXRlID0gY2xhbXAocGxvdC5zeW50aGV0aWNOaXRyYXRlICsgNDQsIDAsIDEwMCk7XG4gICAgICAvLyBIZWF2eSBzeW50aGV0aWMgZmVydGlsaXplciBzbGlnaHRseSBzdHJlc3NlcyBuYXR1cmFsIHNvaWwgYmFjdGVyaWFcbiAgICAgIHBsb3Quc29pbEJhY3RlcmlhID0gY2xhbXAocGxvdC5zb2lsQmFjdGVyaWEgLSA2LCAxNSwgMTAwKTtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2ZlcnRpbGl6ZWQnLCB7IHBsb3RJZCB9KTtcbiAgICAgIGlmICh0aGlzLmdldEN1cnJlbnRTZWFzb24oKS5yYWluSW50ZW5zaXR5ID49IDAuNikge1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgICBtZXNzYWdlOiAnV2FybmluZzogUmFpbiB3aWxsIHdhc2ggc3ludGhldGljIG5pdHJhdGUgaW50byB0aGUgcG9uZCEnLFxuICAgICAgICAgIHNldmVyaXR5OiAnd2FybicsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVfY2hhbmdlZCcpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gUGxhbnRpbmcgYSBjcm9wXG4gICAgY29uc3QgY3JvcDogQ3JvcFR5cGUgPSB0aGlzLnNlbGVjdGVkVG9vbDtcbiAgICBpZiAocGxvdC5jcm9wICE9PSBudWxsKSB7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdhbGVydCcsIHtcbiAgICAgICAgbWVzc2FnZTogJ1dhaXQgZm9yIHRoaXMgY3JvcCB0byBtYXR1cmUgYmVmb3JlIHJlcGxhbnRpbmcuJyxcbiAgICAgICAgc2V2ZXJpdHk6ICdpbmZvJyxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGNmZyA9IENST1BfQ09ORklHW2Nyb3BdO1xuICAgIGlmICh0aGlzLmNvaW5zIDwgY2ZnLmNvc3QpIHtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2FsZXJ0Jywge1xuICAgICAgICBtZXNzYWdlOiBgTmVlZCAkJHtjZmcuY29zdH0gdG8gcGxhbnQgJHtjZmcubGFiZWx9IWAsXG4gICAgICAgIHNldmVyaXR5OiAnd2FybicsXG4gICAgICB9KTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmNvaW5zIC09IGNmZy5jb3N0O1xuICAgIHBsb3QuY3JvcCA9IGNyb3A7XG4gICAgcGxvdC5ncm93dGggPSAwLjA0O1xuICAgIHBsb3QucGVzdERhbWFnZSA9IDA7XG4gICAgcGxvdC5oYXNQZXN0cyA9IGZhbHNlO1xuICAgIHBsb3QubWF0dXJlTm90aWZpZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJlY29tcHV0ZUNvbXBhbmlvblByb3RlY3Rpb24oKTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdwbGFudGVkJywgeyBwbG90SWQsIGNyb3AgfSk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVfY2hhbmdlZCcpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGhhcnZlc3RBbGxNYXR1cmUoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIDA7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IHBsb3Qgb2YgdGhpcy5wbG90cykge1xuICAgICAgaWYgKHBsb3QuY3JvcCAmJiBwbG90Lmdyb3d0aCA+PSAxKSB7XG4gICAgICAgIGlmICh0aGlzLmhhcnZlc3RQbG90KHBsb3QpKSBjb3VudCsrO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwcml2YXRlIGhhcnZlc3RQbG90KHBsb3Q6IFBsb3RTdGF0ZSk6IGJvb2xlYW4ge1xuICAgIGlmICghcGxvdC5jcm9wIHx8IHBsb3QuZ3Jvd3RoIDwgMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNyb3AgPSBwbG90LmNyb3A7XG4gICAgY29uc3QgY2ZnID0gQ1JPUF9DT05GSUdbY3JvcF07XG5cbiAgICBjb25zdCBzZWVkWWllbGRNdWx0ID0gMSArIHRoaXMudXBncmFkZXMuc2VlZFZhdWx0ICogMC4yMjtcbiAgICBjb25zdCByb3RhdGlvbkJvbnVzID1cbiAgICAgIGNyb3AgPT09ICd3aGVhdCcgJiYgcGxvdC5sYXN0Q3JvcCA9PT0gJ2Nsb3ZlcicgPyAxLjIgOiAxLjA7XG4gICAgY29uc3QgaGVhbHRoRmFjdG9yID0gY2xhbXAoMSAtIHBsb3QucGVzdERhbWFnZSAqIDAuNDUsIDAuNDUsIDEpO1xuXG4gICAgY29uc3QgY29pbnNFYXJuZWQgPSBNYXRoLnJvdW5kKFxuICAgICAgY2ZnLmhhcnZlc3RDb2lucyAqIHNlZWRZaWVsZE11bHQgKiByb3RhdGlvbkJvbnVzICogaGVhbHRoRmFjdG9yXG4gICAgKTtcbiAgICBjb25zdCBzY29yZUVhcm5lZCA9IE1hdGgucm91bmQoXG4gICAgICBjZmcuaGFydmVzdFNjb3JlICogc2VlZFlpZWxkTXVsdCAqIHJvdGF0aW9uQm9udXMgKiBoZWFsdGhGYWN0b3JcbiAgICApO1xuXG4gICAgdGhpcy5jb2lucyArPSBjb2luc0Vhcm5lZDtcbiAgICB0aGlzLnNjb3JlICs9IHNjb3JlRWFybmVkO1xuICAgIHRoaXMuc2Vhc29uSGFydmVzdHMgKz0gMTtcbiAgICB0aGlzLnNlYXNvbkNvaW5zRWFybmVkICs9IGNvaW5zRWFybmVkO1xuXG4gICAgbGV0IGJvbnVzTiA9IDA7XG4gICAgaWYgKGNmZy50aWxsT3JnYW5pY04gPiAwKSB7XG4gICAgICBjb25zdCBsYWJNdWx0ID0gMSArIHRoaXMudXBncmFkZXMuc29pbExhYiAqIDAuMjU7XG4gICAgICBib251c04gPSBNYXRoLnJvdW5kKGNmZy50aWxsT3JnYW5pY04gKiBsYWJNdWx0KTtcbiAgICAgIHBsb3Quc29pbE5pdHJvZ2VuID0gY2xhbXAocGxvdC5zb2lsTml0cm9nZW4gKyBib251c04sIDAsIDEwMCk7XG4gICAgICBwbG90LnNvaWxCYWN0ZXJpYSA9IGNsYW1wKHBsb3Quc29pbEJhY3RlcmlhICsgMTQsIDAsIDEwMCk7XG4gICAgfVxuXG4gICAgcGxvdC5sYXN0Q3JvcCA9IGNyb3A7XG4gICAgcGxvdC5jcm9wID0gbnVsbDtcbiAgICBwbG90Lmdyb3d0aCA9IDA7XG4gICAgcGxvdC5wZXN0RGFtYWdlID0gMDtcbiAgICBwbG90Lmhhc1Blc3RzID0gZmFsc2U7XG4gICAgcGxvdC5tYXR1cmVOb3RpZmllZCA9IGZhbHNlO1xuICAgIHRoaXMucmVjb21wdXRlQ29tcGFuaW9uUHJvdGVjdGlvbigpO1xuXG4gICAgdGhpcy5ldmVudHMuZW1pdCgnaGFydmVzdGVkJywge1xuICAgICAgcGxvdElkOiBwbG90LmlkLFxuICAgICAgY3JvcCxcbiAgICAgIGNvaW5zOiBjb2luc0Vhcm5lZCxcbiAgICAgIHNjb3JlOiBzY29yZUVhcm5lZCxcbiAgICAgIGJvbnVzTixcbiAgICB9KTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzdGF0ZV9jaGFuZ2VkJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgYnV5VXBncmFkZShrZXk6IFVwZ3JhZGVLZXkpOiBib29sZWFuIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMudXBncmFkZXNba2V5XTtcbiAgICBpZiAobGV2ZWwgPj0gMykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSBVUEdSQURFX0NPTkZJR1trZXldLmNvc3RzW2xldmVsXTtcbiAgICBpZiAodGhpcy5jb2lucyA8IGNvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuY29pbnMgLT0gY29zdDtcbiAgICB0aGlzLnVwZ3JhZGVzW2tleV0gPSBsZXZlbCArIDE7XG5cbiAgICAvLyBJbW1lZGlhdGUgdGhlbWF0aWMgYmVuZWZpdFxuICAgIGlmIChrZXkgPT09ICdzb2lsTGFiJykge1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGxvdHMpIHtcbiAgICAgICAgcC5zb2lsQmFjdGVyaWEgPSBjbGFtcChwLnNvaWxCYWN0ZXJpYSArIDEyLCAwLCAxMDApO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnd2V0bGFuZEJ1ZmZlcicpIHtcbiAgICAgIHRoaXMucG9uZC5kaXNzb2x2ZWRPeHlnZW4gPSBjbGFtcCh0aGlzLnBvbmQuZGlzc29sdmVkT3h5Z2VuICsgOCwgMCwgMTAwKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5lbWl0KCd1cGdyYWRlX2JvdWdodCcsIHsga2V5LCBsZXZlbDogdGhpcy51cGdyYWRlc1trZXldIH0pO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXRlX2NoYW5nZWQnKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0U2Vhc29uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3VwZ3JhZGVzJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNlYXNvbkluZGV4ICsgMSA+PSBTRUFTT05TLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCd2aWN0b3J5Jywge1xuICAgICAgICB0b3RhbFNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBwb25kRE86IE1hdGgucm91bmQodGhpcy5wb25kLmRpc3NvbHZlZE94eWdlbiksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXRlX2NoYW5nZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNlYXNvbkluZGV4ICs9IDE7XG4gICAgdGhpcy5zZWFzb25FbGFwc2VkID0gMDtcbiAgICB0aGlzLnNlYXNvbkhhcnZlc3RzID0gMDtcbiAgICB0aGlzLnNlYXNvbkNvaW5zRWFybmVkID0gMDtcbiAgICB0aGlzLnNlYXNvblJ1bm9mZkV2ZW50cyA9IDA7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG5cbiAgICAvLyBHZW50bGUgYmV0d2Vlbi1zZWFzb24gbW9pc3R1cmUgcmVmcmVzaCBpZiByYWlueSBzZWFzb24gYmVnaW5zXG4gICAgY29uc3Qgc2Vhc29uID0gdGhpcy5nZXRDdXJyZW50U2Vhc29uKCk7XG4gICAgaWYgKHNlYXNvbi5yYWluSW50ZW5zaXR5ID4gMC40KSB7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wbG90cykge1xuICAgICAgICBwLm1vaXN0dXJlID0gY2xhbXAocC5tb2lzdHVyZSArIDI1LCAwLCAxMDApO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzdGF0ZV9jaGFuZ2VkJyk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUNvbXBhbmlvblByb3RlY3Rpb24oKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBsZXQgcHJvdGVjdGVkUGxvdCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgaiA9IE1hdGgubWF4KDAsIGkgLSAxKTsgaiA8PSBNYXRoLm1pbihOVU1fUExPVFMgLSAxLCBpICsgMSk7IGorKykge1xuICAgICAgICBpZiAodGhpcy5wbG90c1tqXS5jcm9wID09PSAnbWFyaWdvbGQnKSB7XG4gICAgICAgICAgcHJvdGVjdGVkUGxvdCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucGxvdHNbaV0ucHJvdGVjdGVkQnlDb21wYW5pb24gPSBwcm90ZWN0ZWRQbG90O1xuICAgICAgaWYgKHByb3RlY3RlZFBsb3QgJiYgdGhpcy5wbG90c1tpXS5oYXNQZXN0cykge1xuICAgICAgICB0aGlzLnBsb3RzW2ldLmhhc1Blc3RzID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3Blc3RfZGV0ZXJyZWQnLCB7IHBsb3RJZDogaSB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjI1KTtcbiAgICBjb25zdCBzZWFzb24gPSB0aGlzLmdldEN1cnJlbnRTZWFzb24oKTtcblxuICAgIHRoaXMuc2Vhc29uRWxhcHNlZCArPSBjbGFtcGVkRHQ7XG4gICAgdGhpcy5sb3dEb0FsZXJ0Q29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmxvd0RvQWxlcnRDb29sZG93biAtIGNsYW1wZWREdCk7XG4gICAgdGhpcy5kcnlBbGVydENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5kcnlBbGVydENvb2xkb3duIC0gY2xhbXBlZER0KTtcbiAgICB0aGlzLnBlc3RBbGVydENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5wZXN0QWxlcnRDb29sZG93biAtIGNsYW1wZWREdCk7XG5cbiAgICBjb25zdCBsYWJGaXhNdWx0ID0gMSArIHRoaXMudXBncmFkZXMuc29pbExhYiAqIDAuMzU7XG4gICAgY29uc3Qgc2VlZFNwZWVkTXVsdCA9IDEgKyB0aGlzLnVwZ3JhZGVzLnNlZWRWYXVsdCAqIDAuMjI7XG4gICAgY29uc3Qgc2VlZFJlc2lzdCA9IDEgLSB0aGlzLnVwZ3JhZGVzLnNlZWRWYXVsdCAqIDAuMjI7XG4gICAgY29uc3Qgd2V0bGFuZEZpbHRlciA9IFdFVExBTkRfRklMVEVSX1JBVEVTW3RoaXMudXBncmFkZXMud2V0bGFuZEJ1ZmZlcl0gPz8gMDtcblxuICAgIGxldCB0b3RhbExlYWNoZWRUaGlzVGljayA9IDA7XG4gICAgbGV0IGxlYWNoaW5nUGxvdElkID0gLTE7XG5cbiAgICAvLyAxLiBVcGRhdGUgZWFjaCBmYXJtIHBsb3RcbiAgICBmb3IgKGNvbnN0IHBsb3Qgb2YgdGhpcy5wbG90cykge1xuICAgICAgLy8gTW9pc3R1cmUgYmFsYW5jZVxuICAgICAgY29uc3QgZXZhcFJhdGUgPSAoMS42ICsgc2Vhc29uLmhlYXRJbnRlbnNpdHkgKiA1LjIpICogc2VlZFJlc2lzdDtcbiAgICAgIGNvbnN0IHJhaW5HYWluID0gc2Vhc29uLnJhaW5JbnRlbnNpdHkgKiA2LjU7XG4gICAgICBwbG90Lm1vaXN0dXJlID0gY2xhbXAocGxvdC5tb2lzdHVyZSArIChyYWluR2FpbiAtIGV2YXBSYXRlKSAqIGNsYW1wZWREdCwgMCwgMTAwKTtcblxuICAgICAgaWYgKHBsb3QubW9pc3R1cmUgPCAyMCAmJiBwbG90LmNyb3AgJiYgdGhpcy5kcnlBbGVydENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5kcnlBbGVydENvb2xkb3duID0gNztcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgICAgbWVzc2FnZTogJ0Nyb3BzIGFyZSBwYXJjaGVkISBTZWxlY3QgSXJyaWdhdGUgKDUpIGFuZCB0YXAgZHJ5IHBsb3RzLicsXG4gICAgICAgICAgc2V2ZXJpdHk6ICd3YXJuJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN5bnRoZXRpYyBmZXJ0aWxpemVyIGxlYWNoaW5nIGludG8gZ3JvdW5kd2F0ZXIgLT4gcG9uZFxuICAgICAgaWYgKHBsb3Quc3ludGhldGljTml0cmF0ZSA+IDAuMikge1xuICAgICAgICBjb25zdCBsZWFjaFJhdGUgPSAwLjY1ICsgc2Vhc29uLnJhaW5JbnRlbnNpdHkgKiAzLjg7XG4gICAgICAgIGNvbnN0IGxlYWNoZWQgPSBNYXRoLm1pbihwbG90LnN5bnRoZXRpY05pdHJhdGUsIGxlYWNoUmF0ZSAqIGNsYW1wZWREdCk7XG4gICAgICAgIHBsb3Quc3ludGhldGljTml0cmF0ZSA9IE1hdGgubWF4KDAsIHBsb3Quc3ludGhldGljTml0cmF0ZSAtIGxlYWNoZWQpO1xuICAgICAgICB0b3RhbExlYWNoZWRUaGlzVGljayArPSBsZWFjaGVkO1xuICAgICAgICBsZWFjaGluZ1Bsb3RJZCA9IHBsb3QuaWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIENyb3AgZ3Jvd3RoICYgbml0cm9nZW4gY3ljbGVcbiAgICAgIGlmIChwbG90LmNyb3ApIHtcbiAgICAgICAgY29uc3QgY2ZnID0gQ1JPUF9DT05GSUdbcGxvdC5jcm9wXTtcblxuICAgICAgICAvLyBQZXN0IG91dGJyZWFrIHByZXNzdXJlIG9uIG5vbi1jb21wYW5pb24gY3JvcHMgKGVzcGVjaWFsbHkgbW9ub2N1bHR1cmUgd2hlYXQpXG4gICAgICAgIGlmIChzZWFzb24ucGVzdFByZXNzdXJlID4gMC4yNSAmJiBwbG90LmNyb3AgIT09ICdtYXJpZ29sZCcpIHtcbiAgICAgICAgICBpZiAoIXBsb3QucHJvdGVjdGVkQnlDb21wYW5pb24gJiYgcGxvdC5ncm93dGggPiAwLjIgJiYgcGxvdC5ncm93dGggPCAxKSB7XG4gICAgICAgICAgICBwbG90Lmhhc1Blc3RzID0gdHJ1ZTtcbiAgICAgICAgICAgIHBsb3QucGVzdERhbWFnZSA9IGNsYW1wKFxuICAgICAgICAgICAgICBwbG90LnBlc3REYW1hZ2UgKyBzZWFzb24ucGVzdFByZXNzdXJlICogMC4wNTUgKiBzZWVkUmVzaXN0ICogY2xhbXBlZER0LFxuICAgICAgICAgICAgICAwLFxuICAgICAgICAgICAgICAwLjg1XG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgaWYgKHRoaXMucGVzdEFsZXJ0Q29vbGRvd24gPD0gMCkge1xuICAgICAgICAgICAgICB0aGlzLnBlc3RBbGVydENvb2xkb3duID0gODtcbiAgICAgICAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnYWxlcnQnLCB7XG4gICAgICAgICAgICAgICAgbWVzc2FnZTogJ1Blc3RzIGF0dGFja2luZyBjcm9wcyEgUGxhbnQgTWFyaWdvbGQgKDMpIGJlc2lkZSBXaGVhdCB0byBkZXRlciB0aGVtLicsXG4gICAgICAgICAgICAgICAgc2V2ZXJpdHk6ICd3YXJuJyxcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHBsb3QuaGFzUGVzdHMgPSBmYWxzZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcGxvdC5oYXNQZXN0cyA9IGZhbHNlO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgbW9pc3R1cmVGYWN0b3IgPVxuICAgICAgICAgIHBsb3QubW9pc3R1cmUgPj0gMzAgPyAxLjAgOiAwLjI1ICsgKHBsb3QubW9pc3R1cmUgLyAzMCkgKiAwLjc1O1xuICAgICAgICBjb25zdCBwZXN0RmFjdG9yID0gcGxvdC5oYXNQZXN0cyA/IDAuNTUgOiAxLjA7XG5cbiAgICAgICAgaWYgKHBsb3QuY3JvcCA9PT0gJ2Nsb3ZlcicpIHtcbiAgICAgICAgICAvLyBDbG92ZXIgZml4ZXMgYXRtb3NwaGVyaWMgTjIgdmlhIFJoaXpvYml1bSByb290LW5vZHVsZSBiYWN0ZXJpYSFcbiAgICAgICAgICBjb25zdCBiYWN0ZXJpYUZhY3RvciA9IDAuNTUgKyAocGxvdC5zb2lsQmFjdGVyaWEgLyAxMDApICogMC44NTtcbiAgICAgICAgICBjb25zdCBmaXhlZE4gPVxuICAgICAgICAgICAgY2ZnLm5pdHJvZ2VuRml4UGVyU2VjICogbGFiRml4TXVsdCAqIGJhY3RlcmlhRmFjdG9yICogbW9pc3R1cmVGYWN0b3IgKiBjbGFtcGVkRHQ7XG4gICAgICAgICAgcGxvdC5zb2lsTml0cm9nZW4gPSBjbGFtcChwbG90LnNvaWxOaXRyb2dlbiArIGZpeGVkTiwgMCwgMTAwKTtcbiAgICAgICAgICBwbG90LnNvaWxCYWN0ZXJpYSA9IGNsYW1wKHBsb3Quc29pbEJhY3RlcmlhICsgMi4yICogbGFiRml4TXVsdCAqIGNsYW1wZWREdCwgMCwgMTAwKTtcblxuICAgICAgICAgIHRoaXMubjJWaXN1YWxBY2N1bSArPSBjbGFtcGVkRHQ7XG4gICAgICAgICAgaWYgKHRoaXMubjJWaXN1YWxBY2N1bSA+PSAxLjE1KSB7XG4gICAgICAgICAgICB0aGlzLm4yVmlzdWFsQWNjdW0gPSAwO1xuICAgICAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnbjJfZml4ZWQnLCB7IHBsb3RJZDogcGxvdC5pZCwgYW1vdW50OiBmaXhlZE4gfSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgY29uc3QgZ3Jvd0RlbHRhID0gKGNsYW1wZWREdCAvIGNmZy5iYXNlR3Jvd1NlYykgKiBzZWVkU3BlZWRNdWx0ICogbW9pc3R1cmVGYWN0b3I7XG4gICAgICAgICAgcGxvdC5ncm93dGggPSBjbGFtcChwbG90Lmdyb3d0aCArIGdyb3dEZWx0YSwgMCwgMSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gV2hlYXQgJiBNYXJpZ29sZCBjb25zdW1lIGF2YWlsYWJsZSBzb2lsIG5pdHJvZ2VuIChvcmdhbmljIGZpcnN0IG9yIHN5bnRoZXRpYylcbiAgICAgICAgICBjb25zdCB0b3RhbEF2YWlsYWJsZU4gPSBwbG90LnNvaWxOaXRyb2dlbiArIHBsb3Quc3ludGhldGljTml0cmF0ZTtcbiAgICAgICAgICBjb25zdCBuRmFjdG9yID1cbiAgICAgICAgICAgIHRvdGFsQXZhaWxhYmxlTiA+PSAyNVxuICAgICAgICAgICAgICA/IDEuMCArIE1hdGgubWluKDAuNDUsICh0b3RhbEF2YWlsYWJsZU4gLSAyNSkgLyAxNDApXG4gICAgICAgICAgICAgIDogMC4yMiArICh0b3RhbEF2YWlsYWJsZU4gLyAyNSkgKiAwLjc4O1xuXG4gICAgICAgICAgY29uc3QgbmVlZGVkTiA9IGNmZy5uaXRyb2dlbk5lZWRQZXJTZWMgKiBjbGFtcGVkRHQgKiBtb2lzdHVyZUZhY3RvcjtcbiAgICAgICAgICAvLyBTeW50aGV0aWMgbml0cmF0ZSBpcyBhYnNvcmJlZCBmYXN0IGlmIHByZXNlbnQsIG90aGVyd2lzZSBvcmdhbmljIHNvaWwgTlxuICAgICAgICAgIGlmIChwbG90LnN5bnRoZXRpY05pdHJhdGUgPj0gbmVlZGVkTikge1xuICAgICAgICAgICAgcGxvdC5zeW50aGV0aWNOaXRyYXRlIC09IG5lZWRlZE47XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IHJlbSA9IG5lZWRlZE4gLSBwbG90LnN5bnRoZXRpY05pdHJhdGU7XG4gICAgICAgICAgICBwbG90LnN5bnRoZXRpY05pdHJhdGUgPSAwO1xuICAgICAgICAgICAgcGxvdC5zb2lsTml0cm9nZW4gPSBNYXRoLm1heCgwLCBwbG90LnNvaWxOaXRyb2dlbiAtIHJlbSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgY29uc3QgZ3Jvd0RlbHRhID1cbiAgICAgICAgICAgIChjbGFtcGVkRHQgLyBjZmcuYmFzZUdyb3dTZWMpICpcbiAgICAgICAgICAgIHNlZWRTcGVlZE11bHQgKlxuICAgICAgICAgICAgbW9pc3R1cmVGYWN0b3IgKlxuICAgICAgICAgICAgbkZhY3RvciAqXG4gICAgICAgICAgICBwZXN0RmFjdG9yO1xuICAgICAgICAgIHBsb3QuZ3Jvd3RoID0gY2xhbXAocGxvdC5ncm93dGggKyBncm93RGVsdGEsIDAsIDEpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHBsb3QuZ3Jvd3RoID49IDEgJiYgIXBsb3QubWF0dXJlTm90aWZpZWQpIHtcbiAgICAgICAgICBwbG90Lm1hdHVyZU5vdGlmaWVkID0gdHJ1ZTtcbiAgICAgICAgICBwbG90Lmhhc1Blc3RzID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnY3JvcF9tYXR1cmUnLCB7IHBsb3RJZDogcGxvdC5pZCwgY3JvcDogcGxvdC5jcm9wIH0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBHZW50bGUgbmF0dXJhbCBiYWN0ZXJpYSByZWNvdmVyeSB3aGVuIGZhbGxvdyB3aXRoIG9yZ2FuaWMgbml0cm9nZW5cbiAgICAgICAgaWYgKHBsb3Quc29pbE5pdHJvZ2VuID4gMzApIHtcbiAgICAgICAgICBwbG90LnNvaWxCYWN0ZXJpYSA9IGNsYW1wKHBsb3Quc29pbEJhY3RlcmlhICsgMC40NSAqIGNsYW1wZWREdCwgMCwgMTAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFBvbmQgRXV0cm9waGljYXRpb24gQmlvZ2VvY2hlbWlzdHJ5XG4gICAgaWYgKHRvdGFsTGVhY2hlZFRoaXNUaWNrID4gMCkge1xuICAgICAgY29uc3QgZW50ZXJpbmdQb25kID0gdG90YWxMZWFjaGVkVGhpc1RpY2sgKiAoMSAtIHdldGxhbmRGaWx0ZXIpO1xuICAgICAgdGhpcy5wb25kLm5pdHJhdGUgPSBjbGFtcCh0aGlzLnBvbmQubml0cmF0ZSArIGVudGVyaW5nUG9uZCAqIDEuMSwgMCwgMTAwKTtcblxuICAgICAgdGhpcy5ydW5vZmZWaXN1YWxBY2N1bSArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5ydW5vZmZWaXN1YWxBY2N1bSA+PSAwLjU1KSB7XG4gICAgICAgIHRoaXMucnVub2ZmVmlzdWFsQWNjdW0gPSAwO1xuICAgICAgICB0aGlzLnNlYXNvblJ1bm9mZkV2ZW50cyArPSAxO1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdydW5vZmYnLCB7XG4gICAgICAgICAgcGxvdElkOiBsZWFjaGluZ1Bsb3RJZCA+PSAwID8gbGVhY2hpbmdQbG90SWQgOiA0LFxuICAgICAgICAgIGFtb3VudDogZW50ZXJpbmdQb25kLFxuICAgICAgICAgIGZpbHRlcmVkOiB3ZXRsYW5kRmlsdGVyID49IDAuNDUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvbmQgbml0cmF0ZSBmdWVscyBhbGdhZSBibG9vbTsgYWxnYWUgY29uc3VtZXMgcG9uZCBuaXRyYXRlXG4gICAgaWYgKHRoaXMucG9uZC5uaXRyYXRlID4gMykge1xuICAgICAgY29uc3QgYWxnYWVHcm93dGggPSB0aGlzLnBvbmQubml0cmF0ZSAqIDAuMTE1ICogY2xhbXBlZER0O1xuICAgICAgdGhpcy5wb25kLmFsZ2FlQmxvb20gPSBjbGFtcCh0aGlzLnBvbmQuYWxnYWVCbG9vbSArIGFsZ2FlR3Jvd3RoLCAwLCAxMDApO1xuICAgICAgdGhpcy5wb25kLm5pdHJhdGUgPSBNYXRoLm1heCgwLCB0aGlzLnBvbmQubml0cmF0ZSAtIGFsZ2FlR3Jvd3RoICogMC42NSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE5hdHVyYWwgY2xlYXJpbmcgd2hlbiBuaXRyYXRlIGlzIG1pbmltYWxcbiAgICAgIHRoaXMucG9uZC5hbGdhZUJsb29tID0gTWF0aC5tYXgoMCwgdGhpcy5wb25kLmFsZ2FlQmxvb20gLSAxLjEgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIFRoaWNrIGFsZ2FlIGRpZXMgYW5kIHNpbmtzIC0+IGFlcm9iaWMgZGVjb21wb3NlcnMgc3RyaXAgRGlzc29sdmVkIE94eWdlbiFcbiAgICBjb25zdCBkZWNheVByb2R1Y3Rpb24gPSBNYXRoLm1heCgwLCB0aGlzLnBvbmQuYWxnYWVCbG9vbSAtIDE0KSAqIDAuMDk1ICogY2xhbXBlZER0O1xuICAgIHRoaXMucG9uZC5kZWNheWluZ0FsZ2FlID0gY2xhbXAoXG4gICAgICB0aGlzLnBvbmQuZGVjYXlpbmdBbGdhZSArIGRlY2F5UHJvZHVjdGlvbiAtIDEuMzUgKiBjbGFtcGVkRHQsXG4gICAgICAwLFxuICAgICAgMTAwXG4gICAgKTtcblxuICAgIGNvbnN0IG94eWdlbkNvbnN1bXB0aW9uID1cbiAgICAgICh0aGlzLnBvbmQuZGVjYXlpbmdBbGdhZSAqIDAuMTkgKyBNYXRoLm1heCgwLCB0aGlzLnBvbmQuYWxnYWVCbG9vbSAtIDI4KSAqIDAuMDY1KSAqXG4gICAgICBjbGFtcGVkRHQ7XG4gICAgY29uc3Qgd2V0bGFuZEFlcmF0aW9uQm9udXMgPSB0aGlzLnVwZ3JhZGVzLndldGxhbmRCdWZmZXIgKiAwLjU7XG4gICAgY29uc3QgbmF0dXJhbEFlcmF0aW9uID0gKDEuNjUgKyB3ZXRsYW5kQWVyYXRpb25Cb251cykgKiBjbGFtcGVkRHQ7XG5cbiAgICB0aGlzLnBvbmQuZGlzc29sdmVkT3h5Z2VuID0gY2xhbXAoXG4gICAgICB0aGlzLnBvbmQuZGlzc29sdmVkT3h5Z2VuICsgbmF0dXJhbEFlcmF0aW9uIC0gb3h5Z2VuQ29uc3VtcHRpb24sXG4gICAgICAwLFxuICAgICAgMTAwXG4gICAgKTtcblxuICAgIC8vIFVwZGF0ZSBsaXZlIGZpc2ggY291bnQgYmFzZWQgb24gRE9cbiAgICBpZiAodGhpcy5wb25kLmRpc3NvbHZlZE94eWdlbiA+IDY1KSB7XG4gICAgICB0aGlzLnBvbmQuZmlzaEFsaXZlID0gNTtcbiAgICAgIHRoaXMucG9uZC5sb3dPeHlnZW5UaW1lciA9IDA7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBvbmQuZGlzc29sdmVkT3h5Z2VuID4gNDUpIHtcbiAgICAgIHRoaXMucG9uZC5maXNoQWxpdmUgPSA0O1xuICAgICAgdGhpcy5wb25kLmxvd094eWdlblRpbWVyID0gMDtcbiAgICB9IGVsc2UgaWYgKHRoaXMucG9uZC5kaXNzb2x2ZWRPeHlnZW4gPiAyNSkge1xuICAgICAgdGhpcy5wb25kLmZpc2hBbGl2ZSA9IDM7XG4gICAgICB0aGlzLnBvbmQubG93T3h5Z2VuVGltZXIgPSAwO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wb25kLmRpc3NvbHZlZE94eWdlbiA+IDgpIHtcbiAgICAgIHRoaXMucG9uZC5maXNoQWxpdmUgPSAyO1xuICAgICAgdGhpcy5wb25kLmxvd094eWdlblRpbWVyID0gMDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wb25kLmZpc2hBbGl2ZSA9IHRoaXMucG9uZC5kaXNzb2x2ZWRPeHlnZW4gPD0gMSA/IDAgOiAxO1xuICAgICAgdGhpcy5wb25kLmxvd094eWdlblRpbWVyICs9IGNsYW1wZWREdDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wb25kLmRpc3NvbHZlZE94eWdlbiA8IDQyICYmIHRoaXMubG93RG9BbGVydENvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMubG93RG9BbGVydENvb2xkb3duID0gNjtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2FsZXJ0Jywge1xuICAgICAgICBtZXNzYWdlOiAnQWxnYWUgZGVjYXkgaXMgc3RyaXBwaW5nIFBvbmQgT1x1MjA4MiEgU3RvcCBmZXJ0aWxpemVyICYgYnVpbGQgV2V0bGFuZCBCdWZmZXIhJyxcbiAgICAgICAgc2V2ZXJpdHk6ICdkYW5nZXInLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgRXV0cm9waGljYXRpb24gR2FtZSBPdmVyXG4gICAgaWYgKHRoaXMucG9uZC5kaXNzb2x2ZWRPeHlnZW4gPD0gMSAmJiB0aGlzLnBvbmQubG93T3h5Z2VuVGltZXIgPj0gMS41KSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdnYW1lb3ZlcicsIHtcbiAgICAgICAgcmVhc29uOiAnRXV0cm9waGljYXRpb24gRmlzaCBLaWxsJyxcbiAgICAgICAgc3VtbWFyeTpcbiAgICAgICAgICAnRXhjZXNzIHN5bnRoZXRpYyBuaXRyYXRlIHdhc2hlZCBpbnRvIHRoZSBwb25kLCB0cmlnZ2VyaW5nIGEgbWFzc2l2ZSBhbGdhZSBibG9vbS4gQXMgdGhlIGFsZ2FlIGRpZWQgYW5kIGRlY29tcG9zZWQsIGJhY3RlcmlhIGNvbnN1bWVkIGFsbW9zdCBhbGwgRGlzc29sdmVkIE94eWdlbiAoT1x1MjA4MiksIHN1ZmZvY2F0aW5nIHRoZSBwb25kIGZpc2guIFJvdGF0ZSBuaXRyb2dlbi1maXhpbmcgQ2xvdmVyIGFuZCBpbnN0YWxsIFdldGxhbmQgQnVmZmVycyB0byBrZWVwIHRoZSBsYWtlIGFsaXZlIScsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXRlX2NoYW5nZWQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBFbmQgb2YgU2Vhc29uXG4gICAgaWYgKHRoaXMuc2Vhc29uRWxhcHNlZCA+PSBzZWFzb24uZHVyYXRpb25TZWMpIHtcbiAgICAgIC8vIEZpbmFsIHNlYXNvbiAtPiBWaWN0b3J5IVxuICAgICAgaWYgKHRoaXMuc2Vhc29uSW5kZXggKyAxID49IFNFQVNPTlMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IHBvbmRCb251cyA9IHRoaXMucG9uZC5kaXNzb2x2ZWRPeHlnZW4gPj0gNzUgPyAxNTAgOiA2MDtcbiAgICAgICAgdGhpcy5zY29yZSArPSBwb25kQm9udXM7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCd2aWN0b3J5Jywge1xuICAgICAgICAgIHRvdGFsU2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgICAgcG9uZERPOiBNYXRoLnJvdW5kKHRoaXMucG9uZC5kaXNzb2x2ZWRPeHlnZW4pLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVfY2hhbmdlZCcpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHBvbmRETyA9IE1hdGgucm91bmQodGhpcy5wb25kLmRpc3NvbHZlZE94eWdlbik7XG4gICAgICBjb25zdCBwb25kSGVhbHRoQm9udXMgPSBwb25kRE8gPj0gODAgPyAyNSA6IHBvbmRETyA+PSA2MCA/IDEyIDogMDtcbiAgICAgIHRoaXMuY29pbnMgKz0gcG9uZEhlYWx0aEJvbnVzO1xuICAgICAgdGhpcy5zY29yZSArPSBwb25kSGVhbHRoQm9udXMgKiAyO1xuXG4gICAgICBjb25zdCBlZHVOb3RlID1cbiAgICAgICAgdGhpcy5zZWFzb25SdW5vZmZFdmVudHMgPiA0XG4gICAgICAgICAgPyAnTml0cmF0ZSBydW5vZmYgcmVhY2hlZCB0aGUgcG9uZCB0aGlzIHNlYXNvbiEgU3ludGhldGljIGZlcnRpbGl6ZXIgbGVhY2hlcyBxdWlja2x5IGluIHJhaW4gXHUyMDE0IGludmVzdCBpbiBhIFdldGxhbmQgQnVmZmVyIG9yIHJvdGF0ZSBSZWQgQ2xvdmVyIHRvIGZpeCBOXHUyMDgyIG9yZ2FuaWNhbGx5LidcbiAgICAgICAgICA6IHBvbmRETyA+PSA4MFxuICAgICAgICAgICAgPyAnRXhjZWxsZW50IHN0ZXdhcmRzaGlwISBIZWFsdGh5IHJvb3Qtbm9kdWxlIGJhY3RlcmlhIGZpeGVkIGF0bW9zcGhlcmljIE5cdTIwODIgaW50byBzb2lsIG5pdHJhdGVzIHdpdGhvdXQgcG9sbHV0aW5nIHRoZSBwb25kLCBlYXJuaW5nIHlvdSBhIENsZWFuIFdhdGVyIEJvbnVzISdcbiAgICAgICAgICAgIDogJ0dvb2QgcHJvZ3Jlc3MhIEtlZXAgcm90YXRpbmcgQ2xvdmVyIGJlZm9yZSBXaGVhdCB0byBidWlsZCBzb2lsIG1pY3JvYmVzIGFuZCBrZWVwIERpc3NvbHZlZCBPeHlnZW4gaGlnaC4nO1xuXG4gICAgICBjb25zdCBzdW1tYXJ5OiBTZWFzb25TdW1tYXJ5ID0ge1xuICAgICAgICBzZWFzb25OdW1iZXI6IHNlYXNvbi5zZWFzb25OdW1iZXIsXG4gICAgICAgIHNlYXNvbk5hbWU6IHNlYXNvbi5uYW1lLFxuICAgICAgICBoYXJ2ZXN0c0NvdW50OiB0aGlzLnNlYXNvbkhhcnZlc3RzLFxuICAgICAgICBzZWFzb25Db2luc0Vhcm5lZDogdGhpcy5zZWFzb25Db2luc0Vhcm5lZCxcbiAgICAgICAgcG9uZEhlYWx0aEJvbnVzLFxuICAgICAgICBwb25kRE8sXG4gICAgICAgIHJ1bm9mZkV2ZW50czogdGhpcy5zZWFzb25SdW5vZmZFdmVudHMsXG4gICAgICAgIGVkdU5vdGUsXG4gICAgICB9O1xuICAgICAgdGhpcy5zY3JlZW4gPSAndXBncmFkZXMnO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc2Vhc29uX2VuZCcsIHN1bW1hcnkpO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhdGVfY2hhbmdlZCcpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFNFQVNPTlMsIFVQR1JBREVfQ09ORklHIH0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHsgRmFybVNpbXVsYXRpb24gfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgU2Vhc29uU3VtbWFyeSwgVG9vbFR5cGUsIFVwZ3JhZGVLZXkgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgc2ltOiBGYXJtU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBhdWRpbzogR2FtZUF1ZGlvO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgYWxlcnRUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudEFsZXJ0VGV4dDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBodWRTZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlYXNvbicpITtcbiAgcHJpdmF0ZSBodWRXZWF0aGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13ZWF0aGVyJykhO1xuICBwcml2YXRlIGh1ZFRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lcicpITtcbiAgcHJpdmF0ZSBodWRDb2lucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29pbnMnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZERvRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZG8tZmlsbCcpITtcbiAgcHJpdmF0ZSBodWREb1ZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZG8tdmFsJykhO1xuICBwcml2YXRlIHRpcEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXAtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgbW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpITtcbiAgcHJpdmF0ZSB0aXRsZUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpITtcbiAgcHJpdmF0ZSBtb2RhbFVwZ3JhZGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXVwZ3JhZGVzJykhO1xuICBwcml2YXRlIG1vZGFsRW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWVuZCcpITtcbiAgcHJpdmF0ZSBtb2RhbEd1aWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWd1aWRlJykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICBwcml2YXRlIGJ0bk5leHRTZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtc2Vhc29uJykhO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBidG5IZWxwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWxwJykhO1xuICBwcml2YXRlIGJ0bkNsb3NlR3VpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWd1aWRlJykhO1xuXG4gIHByaXZhdGUgdG9vbEJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihzaW06IEZhcm1TaW11bGF0aW9uLCBhdWRpbzogR2FtZUF1ZGlvKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMudG9vbEJ1dHRvbnMgPSBBcnJheS5mcm9tKFxuICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJyN0b29sLWRvY2sgLnRvb2wtYnRuJylcbiAgICApO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVCZXN0U2NvcmUoKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZUJlc3RTY29yZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KCdoaWdoX3Njb3JlJywgMCk7XG4gICAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZCkgJiYgc2F2ZWQgPiAwKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHNhdmVkO1xuICAgICAgdGhpcy50aXRsZUJlc3QudGV4dENvbnRlbnQgPSBgQmVzdCBTdGV3YXJkc2hpcCBZaWVsZDogJHt0aGlzLmhpZ2hTY29yZX1gO1xuICAgICAgdGhpcy50aXRsZUJlc3Quc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyByZWNvcmRTY29yZShzY29yZTogbnVtYmVyKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gc2NvcmU7XG4gICAgICBhd2FpdCBzYXZlU3RhdGUoJ2hpZ2hfc2NvcmUnLCB0aGlzLmhpZ2hTY29yZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5zdGFydE5ld0dhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dFNlYXNvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLm5leHRTZWFzb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ09GRicgOiAnU0ZYJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgICB0aGlzLm1vZGFsR3VpZGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm1vZGFsR3VpZGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudG9vbEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIGNvbnN0IHRvb2wgPSBidG4uZGF0YXNldC50b29sIGFzIFRvb2xUeXBlO1xuICAgICAgICBpZiAodG9vbCkgdGhpcy5zaW0uc2VsZWN0VG9vbCh0b29sKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnJlcGVhdCkgcmV0dXJuO1xuICAgICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcblxuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoa2V5ID09PSAnZW50ZXInIHx8IGtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNpbS5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMubW9kYWxHdWlkZS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgIGlmIChrZXkgPT09ICdlc2NhcGUnIHx8IGtleSA9PT0gJ2gnIHx8IGtleSA9PT0gJ2VudGVyJykge1xuICAgICAgICAgIHRoaXMubW9kYWxHdWlkZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLnNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCB0b29sTWFwOiBSZWNvcmQ8c3RyaW5nLCBUb29sVHlwZT4gPSB7XG4gICAgICAgICAgJzEnOiAnY2xvdmVyJyxcbiAgICAgICAgICAnMic6ICd3aGVhdCcsXG4gICAgICAgICAgJzMnOiAnbWFyaWdvbGQnLFxuICAgICAgICAgICc0JzogJ2ZlcnRpbGl6ZXInLFxuICAgICAgICAgICc1JzogJ2lycmlnYXRlJyxcbiAgICAgICAgICAnNic6ICdoYXJ2ZXN0JyxcbiAgICAgICAgfTtcbiAgICAgICAgaWYgKHRvb2xNYXBba2V5XSkge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgICAgdGhpcy5zaW0uc2VsZWN0VG9vbCh0b29sTWFwW2tleV0pO1xuICAgICAgICB9IGVsc2UgaWYgKGtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2ltLmhhcnZlc3RBbGxNYXR1cmUoKTtcbiAgICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdoJykge1xuICAgICAgICAgIHRoaXMuc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5tb2RhbEd1aWRlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3VwZ3JhZGVzJyAmJiBrZXkgPT09ICdlbnRlcicpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLnNpbS5uZXh0U2Vhc29uKCk7XG4gICAgICB9IGVsc2UgaWYgKFxuICAgICAgICAodGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3ZpY3RvcnknKSAmJlxuICAgICAgICBrZXkgPT09ICdlbnRlcidcbiAgICAgICkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2ltLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfVxuXG4gICAgICBpZiAoa2V5ID09PSAnbScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnT0ZGJyA6ICdTRlgnO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTGlzdGVuIHRvIHNpbXVsYXRpb24gZXZlbnRzXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdzdGF0ZV9jaGFuZ2VkJywgKCkgPT4gdGhpcy5zeW5jQWxsKCkpO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdwbGFudGVkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5KCdwbGFudCcpKTtcbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ2lycmlnYXRlZCcsICgpID0+IHRoaXMuYXVkaW8ucGxheSgnd2F0ZXInKSk7XG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdmZXJ0aWxpemVkJywgKCkgPT4gdGhpcy5hdWRpby5wbGF5KCdmZXJ0aWxpemUnKSk7XG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdoYXJ2ZXN0ZWQnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXkoJ2hhcnZlc3QnKSk7XG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCd1cGdyYWRlX2JvdWdodCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndXBncmFkZScpO1xuICAgICAgdGhpcy5yZW5kZXJVcGdyYWRlQ2FyZHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLmV2ZW50cy5vbignYWxlcnQnLCAoeyBtZXNzYWdlLCBzZXZlcml0eSB9KSA9PiB7XG4gICAgICBpZiAoc2V2ZXJpdHkgIT09ICdpbmZvJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsZXJ0JywgMC4wMik7XG4gICAgICB9XG4gICAgICB0aGlzLnNob3dUcmFuc2llbnRUaXAobWVzc2FnZSwgc2V2ZXJpdHkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdzZWFzb25fZW5kJywgKHN1bW1hcnkpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndXBncmFkZScpO1xuICAgICAgdm9pZCB0aGlzLnJlY29yZFNjb3JlKHRoaXMuc2ltLnNjb3JlKTtcbiAgICAgIHRoaXMuc2hvd1VwZ3JhZGVNb2RhbChzdW1tYXJ5KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLmV2ZW50cy5vbignZ2FtZW92ZXInLCAoeyByZWFzb24sIHN1bW1hcnkgfSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdhbGVydCcpO1xuICAgICAgdm9pZCB0aGlzLnJlY29yZFNjb3JlKHRoaXMuc2ltLnNjb3JlKTtcbiAgICAgIHRoaXMuc2hvd0VuZE1vZGFsKGZhbHNlLCByZWFzb24sIHN1bW1hcnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCd2aWN0b3J5JywgKHsgdG90YWxTY29yZSwgcG9uZERPIH0pID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndXBncmFkZScpO1xuICAgICAgdm9pZCB0aGlzLnJlY29yZFNjb3JlKHRvdGFsU2NvcmUpO1xuICAgICAgY29uc3Qgc3VtbWFyeSA9IGBZb3Ugc3Rld2FyZGVkIHRoZSB3YXRlcnNoZWQgdGhyb3VnaCBhbGwgJHtTRUFTT05TLmxlbmd0aH0gc2Vhc29ucyB3aXRoICR7cG9uZERPfSUgUG9uZCBEaXNzb2x2ZWQgT3h5Z2VuIGFuZCAke3RvdGFsU2NvcmV9IEhhcnZlc3QgWWllbGQhIEJ5IHJvdGF0aW5nIG5pdHJvZ2VuLWZpeGluZyBDbG92ZXIsIGNvbXBhbmlvbiBNYXJpZ29sZHMsIGFuZCBXZXRsYW5kIEJ1ZmZlcnMsIHlvdSBwcm92ZWQgaGlnaC15aWVsZCBmYXJtaW5nIGFuZCB0aHJpdmluZyBhcXVhdGljIGVjb3N5c3RlbXMgZ28gaGFuZCBpbiBoYW5kLmA7XG4gICAgICB0aGlzLnNob3dFbmRNb2RhbCh0cnVlLCAnTWFzdGVyIEZhcm0gU3Rld2FyZCEnLCBzdW1tYXJ5KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RyYW5zaWVudFRpcChtc2c6IHN0cmluZywgc2V2ZXJpdHk6ICdpbmZvJyB8ICd3YXJuJyB8ICdkYW5nZXInKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50QWxlcnRUZXh0ID0gbXNnO1xuICAgIHRoaXMudGlwQmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudGlwQmFubmVyLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgc2V2ZXJpdHkgPT09ICdkYW5nZXInXG4gICAgICAgID8gJ3JnYmEoMTQ4LCAzNSwgMjUsIDAuOTIpJ1xuICAgICAgICA6IHNldmVyaXR5ID09PSAnd2FybidcbiAgICAgICAgICA/ICdyZ2JhKDEzOCwgNzgsIDE2LCAwLjkyKSdcbiAgICAgICAgICA6ICdyZ2JhKDUyLCAzMywgMTksIDAuODYpJztcblxuICAgIGlmICh0aGlzLmFsZXJ0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5hbGVydFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5hbGVydFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5jdXJyZW50QWxlcnRUZXh0ID0gbnVsbDtcbiAgICAgIHRoaXMudGlwQmFubmVyLnN0eWxlLmJhY2tncm91bmQgPSAncmdiYSg1MiwgMzMsIDE5LCAwLjg0KSc7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9LCAzNjAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1VwZ3JhZGVNb2RhbChzdW1tYXJ5OiBTZWFzb25TdW1tYXJ5KTogdm9pZCB7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwLXRpdGxlJykhLnRleHRDb250ZW50ID0gYCR7c3VtbWFyeS5zZWFzb25OYW1lfSBDb21wbGV0ZSFgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cC1jb2lucycpIS50ZXh0Q29udGVudCA9IGAkJHt0aGlzLnNpbS5jb2luc31gO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cC1kbycpIS50ZXh0Q29udGVudCA9IGAke3N1bW1hcnkucG9uZERPfSVgO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cC1ib251cycpIS50ZXh0Q29udGVudCA9IGArJCR7c3VtbWFyeS5wb25kSGVhbHRoQm9udXN9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXAtZWR1JykhLnRleHRDb250ZW50ID0gc3VtbWFyeS5lZHVOb3RlO1xuICAgIHRoaXMucmVuZGVyVXBncmFkZUNhcmRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclVwZ3JhZGVDYXJkcygpOiB2b2lkIHtcbiAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtZ3JpZCcpITtcbiAgICBncmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cC1jb2lucycpIS50ZXh0Q29udGVudCA9IGAkJHt0aGlzLnNpbS5jb2luc31gO1xuXG4gICAgY29uc3Qga2V5czogVXBncmFkZUtleVtdID0gWydzb2lsTGFiJywgJ3NlZWRWYXVsdCcsICd3ZXRsYW5kQnVmZmVyJ107XG4gICAgZm9yIChjb25zdCBrZXkgb2Yga2V5cykge1xuICAgICAgY29uc3QgY2ZnID0gVVBHUkFERV9DT05GSUdba2V5XTtcbiAgICAgIGNvbnN0IGx2bCA9IHRoaXMuc2ltLnVwZ3JhZGVzW2tleV07XG4gICAgICBjb25zdCBtYXhlZCA9IGx2bCA+PSAzO1xuICAgICAgY29uc3QgY29zdCA9IG1heGVkID8gMCA6IGNmZy5jb3N0c1tsdmxdO1xuICAgICAgY29uc3QgZGVzYyA9IG1heGVkID8gY2ZnLmRlc2NyaXB0aW9uc1syXSA6IGNmZy5kZXNjcmlwdGlvbnNbbHZsXTtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWhlYWRcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidXBncmFkZS1uYW1lXCI+JHtjZmcubmFtZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInVwZ3JhZGUtbHZsXCI+THYgJHtsdmx9LzM8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj4ke2Rlc2N9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnV5LWJ0bic7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBtYXhlZCA/ICdNYXggTGV2ZWwnIDogYFVubG9jayBcdTAwQjcgJCR7Y29zdH1gO1xuICAgICAgYnRuLmRpc2FibGVkID0gbWF4ZWQgfHwgdGhpcy5zaW0uY29pbnMgPCBjb3N0O1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS5idXlVcGdyYWRlKGtleSk7XG4gICAgICB9KTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIGdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kTW9kYWwodmljdG9yeTogYm9vbGVhbiwgdGl0bGU6IHN0cmluZywgZWR1VGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICAgIGNvbnN0IGVuZEVkdSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtZWR1JykhO1xuICAgIGVuZFRpdGxlLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgZW5kRWR1LnRleHRDb250ZW50ID0gZWR1VGV4dDtcbiAgICBlbmRFZHUuY2xhc3NOYW1lID0gdmljdG9yeSA/ICdlZHUtY2FsbG91dCcgOiAnZWR1LWNhbGxvdXQgZGFuZ2VyJztcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc2Vhc29ucycpIS50ZXh0Q29udGVudCA9XG4gICAgICBgJHt0aGlzLnNpbS5zZWFzb25JbmRleCArIDF9LyR7U0VBU09OUy5sZW5ndGh9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXNjb3JlJykhLnRleHRDb250ZW50ID0gYCR7dGhpcy5zaW0uc2NvcmV9YDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWJlc3QnKSEudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zaW0uc2NvcmUpfWA7XG4gIH1cblxuICBwdWJsaWMgc3luY0FsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzY3IgPSB0aGlzLnNpbS5zY3JlZW47XG4gICAgdGhpcy5tb2RhbFRpdGxlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjciAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5tb2RhbFVwZ3JhZGVzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjciAhPT0gJ3VwZ3JhZGVzJyk7XG4gICAgdGhpcy5tb2RhbEVuZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3IgIT09ICdnYW1lb3ZlcicgJiYgc2NyICE9PSAndmljdG9yeScpO1xuXG4gICAgY29uc3Qgc2hvd0h1ZCA9IHNjciA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzaG93SHVkKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd0h1ZCk7XG5cbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdPRkYnIDogJ1NGWCc7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWFzb24gPSB0aGlzLnNpbS5nZXRDdXJyZW50U2Vhc29uKCk7XG4gICAgdGhpcy5odWRTZWFzb24udGV4dENvbnRlbnQgPSBgUyR7c2Vhc29uLnNlYXNvbk51bWJlcn0vJHtTRUFTT05TLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkV2VhdGhlci50ZXh0Q29udGVudCA9IHNlYXNvbi53ZWF0aGVyTGFiZWw7XG4gICAgdGhpcy5odWRXZWF0aGVyLmNsYXNzTmFtZSA9IHNlYXNvbi5pc0hhemFyZCA/ICd3ZWF0aGVyLXRhZyB3YXJuJyA6ICd3ZWF0aGVyLXRhZyc7XG4gICAgdGhpcy5odWRUaW1lci50ZXh0Q29udGVudCA9IGAke01hdGguY2VpbCh0aGlzLnNpbS5nZXRTZWFzb25UaW1lTGVmdCgpKX1zYDtcbiAgICB0aGlzLmh1ZENvaW5zLnRleHRDb250ZW50ID0gYCQke3RoaXMuc2ltLmNvaW5zfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGAke3RoaXMuc2ltLnNjb3JlfWA7XG5cbiAgICBjb25zdCBkb1BjdCA9IE1hdGgucm91bmQodGhpcy5zaW0ucG9uZC5kaXNzb2x2ZWRPeHlnZW4pO1xuICAgIHRoaXMuaHVkRG9WYWwudGV4dENvbnRlbnQgPSBgJHtkb1BjdH0lYDtcbiAgICB0aGlzLmh1ZERvRmlsbC5zdHlsZS53aWR0aCA9IGAke2RvUGN0fSVgO1xuICAgIHRoaXMuaHVkRG9GaWxsLmNsYXNzTmFtZSA9XG4gICAgICBkb1BjdCA8IDM1ID8gJ21ldGVyLWZpbGwgZGFuZ2VyJyA6IGRvUGN0IDwgNjUgPyAnbWV0ZXItZmlsbCB3YXJuJyA6ICdtZXRlci1maWxsJztcblxuICAgIGlmICghdGhpcy5jdXJyZW50QWxlcnRUZXh0KSB7XG4gICAgICB0aGlzLnRpcEJhbm5lci50ZXh0Q29udGVudCA9IHNlYXNvbi50aXA7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0LnRvb2wgPT09IHRoaXMuc2ltLnNlbGVjdGVkVG9vbCk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUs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QUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVLENBQUMsTUFBTTtBQUNmLHlDQUErQixDQUFDO0FBQ2hDLGdCQUFNLFNBQVMsRUFBRTtBQUNqQixjQUFJLFFBQVE7QUFDVixtQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsT0FBTztBQUNsRCxpQkFBRyxlQUFlO0FBQUEsWUFDcEIsQ0FBQztBQUFBLFVBQ0g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFNBQVM7QUFBQSxJQUNuQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPO0FBQUEsVUFDTCxRQUFRLElBQUk7QUFBQSxVQUNaLE9BQU8sSUFBSTtBQUFBLFVBQ1gsT0FBTyxJQUFJLEtBQUs7QUFBQSxVQUNoQixPQUFPLElBQUk7QUFBQSxVQUNYLFFBQVEsSUFBSSxpQkFBaUIsRUFBRTtBQUFBLFVBQy9CLFFBQVEsS0FBSyxNQUFNLElBQUksS0FBSyxlQUFlO0FBQUEsVUFDM0MsWUFBWSxLQUFLLE1BQU0sSUFBSSxLQUFLLFVBQVU7QUFBQSxVQUMxQyxjQUFjLElBQUk7QUFBQSxVQUNsQixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ3ZCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxXQUFHLFFBQVE7QUFBQSxNQUNiO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxTQUFTO0FBQUEsTUFDZjtBQUFBLE1BQ0EsU0FBUztBQUNQLFlBQUksU0FBUztBQUFBLE1BQ2Y7QUFBQSxNQUNBLFlBQVk7QUFDVixjQUFNLGtCQUFrQjtBQUN4QixZQUFJLGFBQWE7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsYUFBYTtBQUNYLFlBQUksV0FBVztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxXQUFXLE1BQU07QUFDZixZQUFJLFdBQVcsSUFBSTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsZUFBTyxJQUFJLGFBQWEsTUFBTTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxXQUFXLEtBQUs7QUFDZCxlQUFPLElBQUksV0FBVyxHQUFHO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBR0EsU0FBSztBQUFBLEVBQ1A7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
