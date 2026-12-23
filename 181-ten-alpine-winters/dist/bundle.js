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

  // ../tmp/pf-build-phaser-shim-eT72Af/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-eT72Af/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm: "assets/audio/alpine_ambience.mp3",
    click: "assets/audio/sfx_click.wav",
    blockade: "assets/audio/sfx_blockade.wav",
    season: "assets/audio/sfx_season.wav",
    blizzard: "assets/audio/sfx_blizzard.wav",
    report: "assets/audio/sfx_report.wav",
    perk: "assets/audio/sfx_perk.wav",
    warning: "assets/audio/sfx_warning.wav"
  };
  var AlpineAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    loadingPromise = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.65,
        muteStorageKey: "ten_alpine_winters_muted",
        defaultSfxMinGapMs: 60
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 900 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
      }
    }
    play(key, volume = 0.7) {
      if (!this.loaded) return;
      this.audio.playSfx(key, { volume, jitter: 0.04 });
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/ValleyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var WORLD_W = 2048;
  var WORLD_H = 1024;
  var ValleyScene = class extends import_phaser.default.Scene {
    sim;
    onZoneToggle;
    bgSpring;
    bgAutumn;
    bgWinter;
    trackGfx;
    weatherGfx;
    zoneVisuals = [];
    wolves = [];
    deer = [];
    tracks = [];
    particles = [];
    currentSeason = "spring";
    springAlpha = 1;
    autumnAlpha = 0;
    winterAlpha = 0;
    onSeasonChangedBound;
    onResizeBound;
    constructor() {
      super({ key: "ValleyScene" });
    }
    init(data) {
      if (data?.sim) this.sim = data.sim;
      if (data?.onZoneToggle) this.onZoneToggle = data.onZoneToggle;
      this.zoneVisuals = [];
      this.wolves = [];
      this.deer = [];
      this.tracks = [];
      this.particles = [];
      this.currentSeason = this.sim ? this.sim.season : "spring";
      this.springAlpha = this.currentSeason === "spring" ? 1 : 0;
      this.autumnAlpha = this.currentSeason === "autumn" ? 1 : 0;
      this.winterAlpha = this.currentSeason === "winter" ? 1 : 0;
    }
    preload() {
      this.load.image("valley_spring", "assets/backgrounds/valley_spring.png");
      this.load.image("valley_autumn", "assets/backgrounds/valley_autumn.png");
      this.load.image("valley_winter", "assets/backgrounds/valley_winter.png");
      this.load.image("wolf", "assets/sprites/wolf.png");
      this.load.image("deer", "assets/sprites/deer.png");
      this.load.image("blockade", "assets/sprites/blockade.png");
      this.load.image("forage_patch", "assets/sprites/forage_patch.png");
    }
    create() {
      this.bgSpring = this.add.image(WORLD_W / 2, WORLD_H / 2, "valley_spring").setDepth(0);
      this.bgAutumn = this.add.image(WORLD_W / 2, WORLD_H / 2, "valley_autumn").setDepth(1).setAlpha(this.autumnAlpha);
      this.bgWinter = this.add.image(WORLD_W / 2, WORLD_H / 2, "valley_winter").setDepth(2).setAlpha(this.winterAlpha);
      this.trackGfx = this.add.graphics().setDepth(4);
      const zones = this.sim ? this.sim.zones : [];
      for (let i = 0; i < zones.length; i++) {
        this.createZoneVisual(zones[i], i);
      }
      this.weatherGfx = this.add.graphics().setDepth(30);
      this.initWeatherParticles();
      this.syncAnimalCounts();
      this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
      this.updateCameraLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.updateCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      if (this.sim) {
        this.onSeasonChangedBound = (season) => {
          this.currentSeason = season;
          if (season !== "winter") {
            this.tracks.length = 0;
          }
        };
        this.sim.on("season-changed", this.onSeasonChangedBound);
      }
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.sim && this.onSeasonChangedBound) {
          this.sim.off("season-changed", this.onSeasonChangedBound);
        }
      });
    }
    createZoneVisual(zone, index) {
      const x = zone.nx * WORLD_W;
      const y = zone.ny * WORLD_H;
      const offsets = [
        { dx: -56, dy: -22, s: 0.34, rot: 0.2 },
        { dx: 48, dy: -16, s: 0.3, rot: 1.7 },
        { dx: 4, dy: 34, s: 0.36, rot: 3.1 }
      ];
      const forageSprites = offsets.map(
        (o) => this.add.image(x + o.dx, y + o.dy, "forage_patch").setScale(o.s).setRotation(o.rot).setDepth(3).setAlpha(0.88)
      );
      const ringGfx = this.add.graphics().setDepth(5);
      const blockadeSprite = this.add.image(x, y, "blockade").setScale(0.72).setDepth(6).setAlpha(0);
      const labelContainer = this.add.container(x, y + 84).setDepth(20);
      const labelBg = this.add.graphics();
      const labelText = this.add.text(0, -9, zone.name, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "21px",
        fontStyle: "bold",
        color: "#1e2a24"
      }).setOrigin(0.5);
      const subText = this.add.text(0, 12, "Forage 80%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#2d6138"
      }).setOrigin(0.5);
      labelContainer.add([labelBg, labelText, subText]);
      const hitZone = this.add.zone(x, y + 10, 260, 210).setInteractive({ useHandCursor: true }).setDepth(22);
      hitZone.on("pointerdown", () => {
        if (this.sim && this.sim.screen === "playing" && this.onZoneToggle) {
          this.onZoneToggle(index);
        }
      });
      hitZone.on("pointerover", () => {
        if (this.sim && this.sim.screen === "playing") {
          labelContainer.setScale(1.06);
        }
      });
      hitZone.on("pointerout", () => {
        labelContainer.setScale(1);
      });
      this.zoneVisuals.push({
        index,
        x,
        y,
        hitZone,
        forageSprites,
        blockadeSprite,
        ringGfx,
        labelContainer,
        labelBg,
        labelText,
        subText
      });
    }
    updateCameraLayout(viewW, viewH) {
      const cam = this.cameras.main;
      if (!cam) return;
      const coverZoom = Math.max(viewW / WORLD_W, viewH / WORLD_H);
      const containZoom = Math.min(viewW / WORLD_W, viewH / WORLD_H);
      const zoom = import_phaser.default.Math.Clamp(containZoom * 1.12, containZoom, coverZoom);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2);
    }
    initWeatherParticles() {
      this.particles = [];
      for (let i = 0; i < 85; i++) {
        this.particles.push({
          x: Math.random() * WORLD_W,
          y: Math.random() * WORLD_H,
          vx: -18 - Math.random() * 26,
          vy: 35 + Math.random() * 55,
          size: 2.2 + Math.random() * 3.4,
          alpha: 0.4 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      if (this.sim) {
        this.sim.step(dt);
      }
      const targetSpring = this.currentSeason === "spring" ? 1 : 0;
      const targetAutumn = this.currentSeason === "autumn" ? 1 : 0;
      const targetWinter = this.currentSeason === "winter" ? 1 : 0;
      const fadeRate = dt * 1.8;
      this.springAlpha = import_phaser.default.Math.Linear(this.springAlpha, targetSpring, Math.min(1, fadeRate));
      this.autumnAlpha = import_phaser.default.Math.Linear(this.autumnAlpha, targetAutumn, Math.min(1, fadeRate));
      this.winterAlpha = import_phaser.default.Math.Linear(this.winterAlpha, targetWinter, Math.min(1, fadeRate));
      this.bgSpring.setAlpha(1);
      this.bgAutumn.setAlpha(this.autumnAlpha);
      this.bgWinter.setAlpha(this.winterAlpha);
      this.updateZoneVisuals(dt);
      this.syncAnimalCounts();
      this.updateAnimals(dt);
      this.updateSnowTracks(dt);
      this.updateWeather(dt);
    }
    updateZoneVisuals(dt) {
      if (!this.sim) return;
      const zones = this.sim.zones;
      for (let i = 0; i < this.zoneVisuals.length; i++) {
        const vis = this.zoneVisuals[i];
        const z = zones[i];
        if (!z) continue;
        const forageRatio = import_phaser.default.Math.Clamp(z.forage / 100, 0, 1);
        for (let j = 0; j < vis.forageSprites.length; j++) {
          const sp = vis.forageSprites[j];
          const baseScale = j === 0 ? 0.34 : j === 1 ? 0.3 : 0.36;
          const targetScale = baseScale * (0.35 + 0.72 * forageRatio);
          sp.setScale(import_phaser.default.Math.Linear(sp.scaleX, targetScale, Math.min(1, dt * 4)));
          if (this.currentSeason === "winter") {
            sp.setAlpha(0.14 * forageRatio);
            sp.setTint(z.barkDamage > 0.25 ? 9071954 : 14412530);
          } else if (z.blighted) {
            sp.setAlpha(0.75);
            sp.setTint(11901788);
          } else if (forageRatio < 0.38) {
            sp.setAlpha(0.7);
            sp.setTint(12094282);
          } else if (this.currentSeason === "autumn") {
            sp.setAlpha(0.84);
            sp.setTint(14923362);
          } else {
            sp.setAlpha(0.92);
            sp.clearTint();
          }
        }
        const targetBlockAlpha = z.blockaded ? 0.94 : 0;
        vis.blockadeSprite.setAlpha(
          import_phaser.default.Math.Linear(vis.blockadeSprite.alpha, targetBlockAlpha, Math.min(1, dt * 8))
        );
        vis.ringGfx.clear();
        if (z.blockaded) {
          vis.ringGfx.lineStyle(4, 2377012, 0.55);
          vis.ringGfx.strokeCircle(vis.x, vis.y, 102);
        } else if (z.forage < 35) {
          vis.ringGfx.lineStyle(4, 11022893, 0.52);
          vis.ringGfx.strokeCircle(vis.x, vis.y, 96);
        } else if (z.blighted) {
          vis.ringGfx.lineStyle(3, 11889700, 0.5);
          vis.ringGfx.strokeCircle(vis.x, vis.y, 96);
        }
        const pct = Math.round(z.forage);
        const statusSuffix = z.blockaded ? " \u2022 PROTECTED" : z.blighted ? " \u2022 BLIGHT" : z.forage < 35 ? " \u2022 LOW" : "";
        vis.subText.setText(`Forage ${pct}%${statusSuffix}`);
        vis.subText.setColor(
          z.blockaded ? "#244534" : z.forage < 35 ? "#a8322d" : z.blighted ? "#9e5c16" : "#2d6138"
        );
        const pillW = Math.max(158, vis.subText.width + 26);
        const pillH = 50;
        vis.labelBg.clear();
        vis.labelBg.fillStyle(16051935, 0.9);
        vis.labelBg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 10);
        vis.labelBg.lineStyle(2.5, z.blockaded ? 2377012 : z.forage < 35 ? 11022893 : 9200931, 0.8);
        vis.labelBg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 10);
      }
    }
    syncAnimalCounts() {
      if (!this.sim) return;
      const desiredWolves = Math.max(0, Math.min(16, Math.round(this.sim.wolves / 2.2)));
      const desiredDeer = Math.max(0, Math.min(30, Math.round(this.sim.deer / 6.5)));
      while (this.wolves.length < desiredWolves) {
        this.wolves.push(this.spawnAnimal("wolf"));
      }
      while (this.wolves.length > desiredWolves) {
        const removed = this.wolves.pop();
        removed?.sprite.destroy();
      }
      while (this.deer.length < desiredDeer) {
        this.deer.push(this.spawnAnimal("deer"));
      }
      while (this.deer.length > desiredDeer) {
        const removed = this.deer.pop();
        removed?.sprite.destroy();
      }
    }
    spawnAnimal(species) {
      const zones = this.sim.zones;
      const zIdx = Math.floor(Math.random() * zones.length);
      const z = zones[zIdx];
      const angle = Math.random() * Math.PI * 2;
      const radius = 35 + Math.random() * 95;
      const x = import_phaser.default.Math.Clamp(z.nx * WORLD_W + Math.cos(angle) * radius, 220, WORLD_W - 220);
      const y = import_phaser.default.Math.Clamp(z.ny * WORLD_H + Math.sin(angle) * radius, 160, WORLD_H - 160);
      const sprite = this.add.image(x, y, species).setScale(species === "wolf" ? 0.24 : 0.23).setDepth(species === "wolf" ? 12 : 10);
      return {
        species,
        sprite,
        x,
        y,
        vx: Math.cos(angle) * 20,
        vy: Math.sin(angle) * 20,
        targetZone: zIdx,
        retargetTimer: 1.5 + Math.random() * 3.5,
        trackTimer: Math.random() * 0.4,
        stridePhase: Math.random() * Math.PI * 2
      };
    }
    updateAnimals(dt) {
      const zones = this.sim ? this.sim.zones : [];
      const speedMult = this.sim && !this.sim.paused ? this.sim.speed : 0.55;
      const isWinter = this.currentSeason === "winter";
      const stepGroup = (group, baseSpeed) => {
        for (const a of group) {
          a.retargetTimer -= dt;
          if (a.retargetTimer <= 0 && zones.length > 0) {
            a.retargetTimer = 2.6 + Math.random() * 4.2;
            if (a.species === "deer") {
              const candidates = zones.map((z, idx) => ({ idx, weight: (z.blockaded ? 0.12 : 1) * (15 + z.forage) })).sort((u, v) => v.weight * Math.random() - u.weight * Math.random());
              a.targetZone = candidates[0].idx;
            } else {
              a.targetZone = Math.floor(Math.random() * zones.length);
            }
          }
          const tz = zones[a.targetZone];
          if (tz) {
            const tx = tz.nx * WORLD_W + Math.sin(a.stridePhase * 0.4) * 115;
            const ty = tz.ny * WORLD_H + Math.cos(a.stridePhase * 0.35) * 85;
            const dx = tx - a.x;
            const dy = ty - a.y;
            const dist = Math.hypot(dx, dy) || 1;
            const desiredVx = dx / dist * baseSpeed * speedMult;
            const desiredVy = dy / dist * baseSpeed * speedMult;
            a.vx = import_phaser.default.Math.Linear(a.vx, desiredVx, Math.min(1, dt * 1.9));
            a.vy = import_phaser.default.Math.Linear(a.vy, desiredVy, Math.min(1, dt * 1.9));
          }
          a.x = import_phaser.default.Math.Clamp(a.x + a.vx * dt, 190, WORLD_W - 190);
          a.y = import_phaser.default.Math.Clamp(a.y + a.vy * dt, 140, WORLD_H - 140);
          a.stridePhase += dt * (a.species === "wolf" ? 6.5 : 5) * speedMult;
          const heading = Math.atan2(a.vy, a.vx);
          a.sprite.setPosition(a.x, a.y);
          a.sprite.setRotation(heading);
          const baseScale = a.species === "wolf" ? 0.24 : 0.23;
          const bob = 1 + Math.sin(a.stridePhase) * 0.04;
          a.sprite.setScale(baseScale * bob, baseScale * (2 - bob));
          if (isWinter) {
            a.trackTimer -= dt * speedMult;
            if (a.trackTimer <= 0) {
              a.trackTimer = a.species === "wolf" ? 0.34 : 0.42;
              this.tracks.push({
                x: a.x,
                y: a.y,
                angle: heading,
                species: a.species,
                life: 5.5,
                maxLife: 5.5
              });
              if (this.tracks.length > 260) {
                this.tracks.shift();
              }
            }
          }
        }
      };
      stepGroup(this.deer, 34);
      stepGroup(this.wolves, 52);
    }
    updateSnowTracks(dt) {
      this.trackGfx.clear();
      if (this.tracks.length === 0) return;
      for (let i = this.tracks.length - 1; i >= 0; i--) {
        const tr = this.tracks[i];
        tr.life -= dt;
        if (tr.life <= 0) {
          this.tracks.splice(i, 1);
          continue;
        }
        const alpha = tr.life / tr.maxLife * 0.55;
        const color = tr.species === "wolf" ? 3889528 : 8214582;
        const perpX = -Math.sin(tr.angle) * 4;
        const perpY = Math.cos(tr.angle) * 4;
        this.trackGfx.fillStyle(color, alpha);
        this.trackGfx.fillCircle(tr.x + perpX, tr.y + perpY, tr.species === "wolf" ? 2.4 : 2);
        this.trackGfx.fillCircle(tr.x - perpX, tr.y - perpY, tr.species === "wolf" ? 2.4 : 2);
      }
    }
    updateWeather(dt) {
      this.weatherGfx.clear();
      const isWinter = this.currentSeason === "winter";
      const isAutumn = this.currentSeason === "autumn";
      const isBlizzard = Boolean(isWinter && this.sim?.activeEvent?.isBlizzard);
      const activeCount = isBlizzard ? this.particles.length : isWinter ? 68 : isAutumn ? 34 : 24;
      for (let i = 0; i < activeCount; i++) {
        const p = this.particles[i];
        p.phase += dt * 2.2;
        const windX = isBlizzard ? -240 : isWinter ? -42 : isAutumn ? -28 : 14;
        const fallY = isBlizzard ? 170 : isWinter ? 78 : isAutumn ? 46 : 22;
        p.x += (windX + Math.sin(p.phase) * 18) * dt;
        p.y += (fallY + p.vy * 0.3) * dt;
        if (p.x < -20) p.x = WORLD_W + 20;
        if (p.x > WORLD_W + 20) p.x = -20;
        if (p.y > WORLD_H + 20) {
          p.y = -20;
          p.x = Math.random() * WORLD_W;
        }
        if (isWinter) {
          this.weatherGfx.fillStyle(16777215, isBlizzard ? p.alpha * 0.95 : p.alpha * 0.78);
          if (isBlizzard) {
            this.weatherGfx.fillEllipse(p.x, p.y, p.size * 2.6, p.size * 0.85);
          } else {
            this.weatherGfx.fillCircle(p.x, p.y, p.size);
          }
        } else if (isAutumn) {
          this.weatherGfx.fillStyle(i % 2 === 0 ? 14256683 : 11883300, p.alpha * 0.75);
          this.weatherGfx.fillEllipse(p.x, p.y, p.size * 1.9, p.size * 0.9);
        } else {
          this.weatherGfx.fillStyle(i % 2 === 0 ? 16775382 : 15005135, p.alpha * 0.55);
          this.weatherGfx.fillCircle(p.x, p.y, p.size * 0.8);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/ecology.ts
  var SEASON_ORDER = ["spring", "autumn", "winter"];
  var SEASON_DURATION_SEC = 11.5;
  var TOTAL_WINTERS = 10;
  var PERK_POOL = [
    {
      id: "willow_restoration",
      name: "Riparian Willow Restoration",
      summary: "+16% alpine forage regrowth during Spring and Autumn.",
      forageRegenBonus: 0.16
    },
    {
      id: "snow_telemetry",
      name: "Snow-Track Telemetry",
      summary: "+1 maximum active migration blockade (up to 3 meadows).",
      extraBlockade: 1
    },
    {
      id: "bark_guards",
      name: "Sapling Bark Guards",
      summary: "-45% winter bark-stripping damage when deer overgraze.",
      barkResistance: 0.45
    },
    {
      id: "wolf_corridors",
      name: "Ridge Pack Corridors",
      summary: "Stabilizes wolf winter survival (-22% starvation loss).",
      wolfWinterSurvival: 0.22
    },
    {
      id: "rotational_grazing",
      name: "Rotational Grazing Plan",
      summary: "+15% meadow carrying capacity (K) across all four zones.",
      carryingCapacityBonus: 0.15
    },
    {
      id: "windbreak_shelters",
      name: "Subalpine Windbreaks",
      summary: "Softens blizzard winter mortality for deer by 20%.",
      deerWinterResilience: 0.2
    }
  ];
  var SEASONAL_EVENTS = [
    {
      id: "severe_blizzard",
      title: "Severe Alpine Blizzard",
      description: "Deep snowpack buries forage and increases winter mortality across exposed ridges.",
      severity: "danger",
      winterSeverityMult: 1.45,
      isBlizzard: true
    },
    {
      id: "forage_blight",
      title: "Alpine Sedge Blight",
      description: "Fungal blight slows forage regeneration in one meadow zone this year.",
      severity: "warning",
      forageRegenMult: 0.72,
      blightZoneIndex: 0
    },
    {
      id: "deer_migration",
      title: "Surprise Deer Migration",
      description: "Neighboring valley snow pushes +32 deer into your meadows. Watch forage levels!",
      severity: "warning",
      deerInflux: 32
    },
    {
      id: "predator_illness",
      title: "Pack Distemper Outbreak",
      description: "Illness weakens the wolf packs, elevating wolf mortality this year.",
      severity: "danger",
      wolfMortalityMult: 1.55
    },
    {
      id: "early_thaw",
      title: "Lush Spring Snowmelt",
      description: "Abundant snowmelt supercharges alpine wildflowers (+25% forage regrowth).",
      severity: "info",
      forageRegenMult: 1.25
    },
    {
      id: "wolf_dispersal",
      title: "Ridge Wolf Dispersal",
      description: "A roaming pack of +5 wolves crosses the high pass into the valley.",
      severity: "info",
      wolfInflux: 5
    }
  ];
  function createInitialZones() {
    return [
      { id: "north_basin", name: "North Basin", nx: 0.3, ny: 0.3, forage: 80, blockaded: false, blighted: false, barkDamage: 0 },
      { id: "east_bench", name: "East Bench", nx: 0.69, ny: 0.3, forage: 76, blockaded: false, blighted: false, barkDamage: 0 },
      { id: "west_glade", name: "West Glade", nx: 0.33, ny: 0.6, forage: 78, blockaded: false, blighted: false, barkDamage: 0 },
      { id: "south_flats", name: "South Flats", nx: 0.67, ny: 0.6, forage: 82, blockaded: false, blighted: false, barkDamage: 0 }
    ];
  }
  var EcologySim = class extends eventemitter3_default {
    screen = "title";
    winter = 1;
    seasonIndex = 0;
    // 0: spring, 1: autumn, 2: winter
    seasonProgress = 0;
    // 0..1
    // Continuous populations for smooth Lotka-Volterra integration
    wolves = 18;
    deer = 128;
    zones = createInitialZones();
    wolfCull = 0;
    deerCull = 0;
    perks = [];
    activeEvent = null;
    barkStripping = false;
    paused = false;
    speed = 1;
    score = 0;
    bestWinters = 0;
    collapseReason = null;
    lastReport = null;
    history = [];
    winterStartTotalPop = 146;
    barkStrippingThisWinter = false;
    cullAppliedThisYear = false;
    historySampleAccum = 0;
    rngState = 1812026;
    constructor(bestWinters = 0) {
      super();
      this.bestWinters = bestWinters;
      this.recordHistoryPoint();
    }
    nextRand() {
      this.rngState = this.rngState * 48271 % 2147483647;
      return (this.rngState - 1) / 2147483646;
    }
    get season() {
      return SEASON_ORDER[this.seasonIndex];
    }
    get meanForage() {
      const sum = this.zones.reduce((acc, z) => acc + z.forage, 0);
      return sum / this.zones.length;
    }
    get maxBlockades() {
      const extra = this.perks.reduce((acc, p) => acc + (p.extraBlockade ?? 0), 0);
      return Math.min(3, 2 + extra);
    }
    get activeBlockades() {
      return this.zones.filter((z) => z.blockaded).length;
    }
    get carryingCapacity() {
      const kBonus = 1 + this.perks.reduce((acc, p) => acc + (p.carryingCapacityBonus ?? 0), 0);
      return Math.max(25, this.meanForage / 100 * 230 * kBonus);
    }
    reset(startPlaying = false) {
      this.screen = startPlaying ? "playing" : "title";
      this.winter = 1;
      this.seasonIndex = 0;
      this.seasonProgress = 0;
      this.wolves = 18;
      this.deer = 128;
      this.zones = createInitialZones();
      this.wolfCull = 0;
      this.deerCull = 0;
      this.perks = [];
      this.activeEvent = {
        id: "spring_opening",
        title: "Year 1 Spring Survey",
        description: "Snow-track counts look balanced. Protect vulnerable meadows and adjust culls before winter.",
        severity: "info"
      };
      this.barkStripping = false;
      this.barkStrippingThisWinter = false;
      this.cullAppliedThisYear = false;
      this.paused = false;
      this.speed = 1;
      this.score = 0;
      this.collapseReason = null;
      this.lastReport = null;
      this.history = [];
      this.historySampleAccum = 0;
      this.rngState = 1812026;
      this.winterStartTotalPop = this.wolves + this.deer;
      this.recordHistoryPoint();
      this.emit("state", this.getSnapshot());
      this.emit("season-changed", this.season, this.winter);
    }
    startGame() {
      if (this.screen === "title") {
        this.reset(true);
      }
    }
    setCull(species, level) {
      if (species === "wolf") this.wolfCull = level;
      else this.deerCull = level;
      this.emit("state", this.getSnapshot());
    }
    toggleBlockade(zoneIndex) {
      const z = this.zones[zoneIndex];
      if (!z) return false;
      if (z.blockaded) {
        z.blockaded = false;
      } else {
        if (this.activeBlockades >= this.maxBlockades) {
          const firstActive = this.zones.find((item) => item.blockaded);
          if (firstActive) firstActive.blockaded = false;
        }
        z.blockaded = true;
      }
      this.emit("blockade-changed", zoneIndex, z.blockaded);
      this.emit("state", this.getSnapshot());
      return z.blockaded;
    }
    togglePause() {
      if (this.screen !== "playing") return;
      this.paused = !this.paused;
      this.emit("state", this.getSnapshot());
    }
    toggleSpeed() {
      this.speed = this.speed === 1 ? 2 : 1;
      this.emit("state", this.getSnapshot());
    }
    /** Advance directly to the end of the current season (running the ecological math smoothly in substeps) */
    skipCurrentSeason() {
      if (this.screen !== "playing") return;
      const remainingSec = Math.max(0.1, (1 - this.seasonProgress) * SEASON_DURATION_SEC + 0.05);
      const step = 0.25;
      let left = remainingSec;
      while (left > 0 && this.screen === "playing") {
        const dt = Math.min(step, left);
        this.stepSimulation(dt, true);
        left -= dt;
      }
      this.emit("state", this.getSnapshot());
    }
    choosePerkAndContinue(perkId) {
      if (this.screen !== "report") return;
      if (perkId && this.lastReport) {
        const chosen = this.lastReport.perkChoices.find((p) => p.id === perkId);
        if (chosen && !this.perks.some((p) => p.id === chosen.id)) {
          this.perks.push(chosen);
          this.emit("perk-chosen", chosen);
        }
      }
      if (this.winter >= TOTAL_WINTERS) {
        this.screen = "victory";
        this.bestWinters = Math.max(this.bestWinters, TOTAL_WINTERS);
        this.emit("victory", this.getSnapshot());
        this.emit("state", this.getSnapshot());
        return;
      }
      this.winter += 1;
      this.seasonIndex = 0;
      this.seasonProgress = 0;
      this.cullAppliedThisYear = false;
      this.barkStripping = false;
      this.barkStrippingThisWinter = false;
      this.screen = "playing";
      this.rollYearlyEvent();
      this.emit("season-changed", this.season, this.winter);
      this.emit("state", this.getSnapshot());
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.paused) return;
      const scaled = Math.min(dtSeconds, 0.25) * this.speed;
      this.stepSimulation(scaled, false);
    }
    /** Deterministic step usable by window.game.sim() even if paused */
    stepForced(dtSeconds) {
      if (this.screen !== "playing") return;
      let remaining = dtSeconds;
      while (remaining > 0 && this.screen === "playing") {
        const dt = Math.min(0.1, remaining);
        this.stepSimulation(dt, true);
        remaining -= dt;
      }
      this.emit("state", this.getSnapshot());
    }
    stepSimulation(dt, silent = false) {
      const seasonFraction = dt / SEASON_DURATION_SEC;
      this.seasonProgress += seasonFraction;
      this.integrateEcology(seasonFraction);
      this.historySampleAccum += seasonFraction;
      if (this.historySampleAccum >= 0.18) {
        this.historySampleAccum = 0;
        this.recordHistoryPoint();
      }
      if (this.checkCollapse()) {
        return;
      }
      if (this.seasonProgress >= 1) {
        this.seasonProgress -= 1;
        this.advanceSeason();
      }
      if (!silent) {
        this.emit("state", this.getSnapshot());
      }
    }
    integrateEcology(dSeason) {
      const season = this.season;
      const ev = this.activeEvent;
      const foragePerk = 1 + this.perks.reduce((a, p) => a + (p.forageRegenBonus ?? 0), 0);
      const barkResist = 1 - Math.min(0.75, this.perks.reduce((a, p) => a + (p.barkResistance ?? 0), 0));
      const wolfSurvBonus = 1 - Math.min(0.55, this.perks.reduce((a, p) => a + (p.wolfWinterSurvival ?? 0), 0));
      const deerResilBonus = 1 - Math.min(0.5, this.perks.reduce((a, p) => a + (p.deerWinterResilience ?? 0), 0));
      const eventForageMult = ev?.forageRegenMult ?? 1;
      const eventWolfMort = ev?.wolfMortalityMult ?? 1;
      const eventWinterSev = season === "winter" ? ev?.winterSeverityMult ?? 1 : 1;
      const weights = this.zones.map((z) => {
        const access = z.blockaded ? 0.28 : 1;
        return access * (0.35 + 0.65 * (z.forage / 100));
      });
      const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
      let overgrazedZones = 0;
      for (let i = 0; i < this.zones.length; i++) {
        const z = this.zones[i];
        const localDeerShare = this.deer * (weights[i] / totalWeight);
        const baseRegen = season === "spring" ? 42 : season === "autumn" ? 20 : 2.5;
        const blightMult = z.blighted ? 0.45 : 1;
        const blockadeBoost = z.blockaded ? 1.32 : 1;
        const barkPenalty = Math.max(0.45, 1 - z.barkDamage * 0.55);
        const regen = baseRegen * foragePerk * eventForageMult * blightMult * blockadeBoost * barkPenalty * (1 - z.forage / 105);
        const grazeRate = season === "winter" ? 0.46 : 0.36;
        const grazing = localDeerShare * grazeRate;
        let barkLoss = 0;
        if (season === "winter" && z.forage < 36 && localDeerShare > 22) {
          overgrazedZones++;
          barkLoss = (localDeerShare - 20) * 0.42 * barkResist;
          z.barkDamage = Math.min(1, z.barkDamage + 0.35 * dSeason * barkResist);
        } else if (season === "spring") {
          z.barkDamage = Math.max(0, z.barkDamage - 0.35 * dSeason);
        }
        z.forage = Math.max(0, Math.min(100, z.forage + (regen - grazing - barkLoss) * dSeason));
      }
      const wasBark = this.barkStripping;
      this.barkStripping = overgrazedZones > 0 || season === "winter" && this.meanForage < 32 && this.deer > 105;
      if (this.barkStripping) {
        this.barkStrippingThisWinter = true;
        if (!wasBark) {
          this.emit("warning", "Winter Bark-Stripping! Overgrazed deer are stripping sapling bark.");
        }
      }
      const D = Math.max(0.1, this.deer);
      const W = Math.max(0.1, this.wolves);
      const K = this.carryingCapacity;
      const forageRatio = this.meanForage / 100;
      const attackRate = season === "winter" ? 0.015 : 0.011;
      const handlingTime = 55e-4;
      const predationPerWolf = attackRate * D / (1 + attackRate * handlingTime * D);
      const totalPredation = predationPerWolf * W;
      let deerGrowth = 0;
      if (season === "spring") {
        deerGrowth = 0.64 * D * (1 - D / (K * 1.25));
      } else if (season === "autumn") {
        deerGrowth = 0.28 * D * (1 - D / (K * 1.1));
      } else {
        const foodDeficit = Math.max(0, D / K - 0.78);
        const famineFactor = forageRatio < 0.32 ? (0.32 - forageRatio) * 1.75 : 0;
        const winterMort = (0.07 + foodDeficit * 0.36 + famineFactor) * eventWinterSev * deerResilBonus;
        deerGrowth = -winterMort * D;
      }
      const conversion = season === "spring" ? 0.21 : season === "autumn" ? 0.13 : 0.07;
      const baseWolfMort = season === "winter" ? 0.22 * eventWinterSev * wolfSurvBonus : 0.12;
      const wolfStarve = D < 55 ? (55 - D) / 55 * 0.34 : 0;
      const wolfGrowth = conversion * totalPredation - (baseWolfMort * eventWolfMort + wolfStarve) * W;
      this.deer = Math.max(0, Math.min(340, this.deer + (deerGrowth - totalPredation) * dSeason));
      this.wolves = Math.max(0, Math.min(80, this.wolves + wolfGrowth * dSeason));
    }
    advanceSeason() {
      this.recordHistoryPoint();
      if (this.seasonIndex === 1 && !this.cullAppliedThisYear) {
        this.applyManagementCulls();
        this.cullAppliedThisYear = true;
      }
      if (this.seasonIndex < 2) {
        this.seasonIndex += 1;
        if (this.season === "winter") {
          this.winterStartTotalPop = Math.max(1, this.wolves + this.deer);
          if (this.activeEvent?.isBlizzard) {
            this.emit("blizzard-start");
          }
        }
        this.emit("season-changed", this.season, this.winter);
      } else {
        this.finishWinter();
      }
    }
    applyManagementCulls() {
      const cullFractions = { 0: 0, 1: 0.14, 2: 0.28, 3: 0.48 };
      const wFrac = cullFractions[this.wolfCull];
      const dFrac = cullFractions[this.deerCull];
      if (wFrac > 0) {
        this.wolves = Math.max(0, this.wolves * (1 - wFrac));
      }
      if (dFrac > 0) {
        this.deer = Math.max(0, this.deer * (1 - dFrac));
      }
    }
    checkCollapse() {
      if (this.wolves < 1.5) {
        this.triggerCollapse(
          "Wolf Pack Extinction \u2014 Without apex predators, deer herds will explode unchecked and strip the alpine valley bare."
        );
        return true;
      }
      if (this.deer < 12) {
        this.triggerCollapse(
          "Deer Herd Collapse \u2014 Too few prey remain to sustain the valley\u2019s wolf packs through another mountain winter."
        );
        return true;
      }
      if (this.meanForage < 10) {
        this.triggerCollapse(
          "Meadow Forage Collapse \u2014 Severe overgrazing and winter bark-stripping exhausted the valley\u2019s carrying capacity (K)."
        );
        return true;
      }
      return false;
    }
    triggerCollapse(reason) {
      this.screen = "gameover";
      this.collapseReason = reason;
      this.bestWinters = Math.max(this.bestWinters, this.winter - 1);
      this.recordHistoryPoint();
      this.emit("collapse", this.getSnapshot());
      this.emit("state", this.getSnapshot());
    }
    finishWinter() {
      const wolves = Math.round(this.wolves);
      const deer = Math.round(this.deer);
      const forage = Math.round(this.meanForage);
      const endPop = wolves + deer;
      const survivalRate = Math.min(100, Math.max(15, Math.round(endPop / Math.max(1, this.winterStartTotalPop) * 100)));
      const wolfTarget = [10, 28];
      const deerTarget = [80, 175];
      const forageTarget = 52;
      const wolfMet = wolves >= wolfTarget[0] && wolves <= wolfTarget[1];
      const deerMet = deer >= deerTarget[0] && deer <= deerTarget[1];
      const forageMet = forage >= forageTarget;
      const targetsMet = (wolfMet ? 1 : 0) + (deerMet ? 1 : 0) + (forageMet ? 1 : 0);
      let grade = "C";
      if (targetsMet === 3 && forage >= 65 && !this.barkStrippingThisWinter) grade = "A+";
      else if (targetsMet === 3) grade = "A";
      else if (targetsMet === 2) grade = "B";
      else if (targetsMet === 1) grade = "C";
      else grade = "D";
      let note = "Balanced wolf predation kept deer near carrying capacity (K), allowing alpine meadows to endure winter intact.";
      if (this.barkStrippingThisWinter) {
        note = "High deer density triggered winter bark-stripping. Ease wolf culls or blockade stressed meadows next spring.";
      } else if (wolves < wolfTarget[0]) {
        note = "Wolf numbers dipped low\u2014watch for a spring deer boom that could overgraze the meadows.";
      } else if (deer > deerTarget[1]) {
        note = "Deer herd is overshooting meadow capacity. Consider a light deer cull and rotating timber blockades.";
      } else if (forage < forageTarget) {
        note = "Forage reserves are thin. Rotate migration blockades onto depleted meadows during spring regrowth.";
      } else if (wolves > wolfTarget[1]) {
        note = "Large wolf packs are pressing hard on the deer herd\u2014a light wolf quota may stabilize next winter.";
      }
      this.score += targetsMet * 120 + Math.round(forage * 1.5) + (grade === "A+" ? 100 : 0);
      this.bestWinters = Math.max(this.bestWinters, this.winter);
      const remainingPerks = PERK_POOL.filter((p) => !this.perks.some((owned) => owned.id === p.id));
      let perkChoices = [];
      if (targetsMet >= 2 && remainingPerks.length > 0 && this.winter < TOTAL_WINTERS) {
        const shuffled = [...remainingPerks].sort(() => this.nextRand() - 0.5);
        perkChoices = shuffled.slice(0, 2);
      }
      this.lastReport = {
        winter: this.winter,
        wolves,
        deer,
        forage,
        survivalRate,
        wolfTarget,
        deerTarget,
        forageTarget,
        wolfMet,
        deerMet,
        forageMet,
        targetsMet,
        grade,
        note,
        barkStrippingOccurred: this.barkStrippingThisWinter,
        perkChoices
      };
      this.screen = "report";
      this.emit("winter-report", this.lastReport);
      this.emit("state", this.getSnapshot());
    }
    rollYearlyEvent() {
      for (const z of this.zones) z.blighted = false;
      const idx = Math.floor(this.nextRand() * SEASONAL_EVENTS.length);
      const template = SEASONAL_EVENTS[idx];
      const ev = { ...template };
      if (ev.id === "forage_blight") {
        const zi = Math.floor(this.nextRand() * this.zones.length);
        ev.blightZoneIndex = zi;
        this.zones[zi].blighted = true;
        ev.description = `Fungal blight slows forage regrowth in ${this.zones[zi].name} this year.`;
      }
      if (ev.deerInflux) {
        this.deer = Math.min(320, this.deer + ev.deerInflux);
      }
      if (ev.wolfInflux) {
        this.wolves = Math.min(75, this.wolves + ev.wolfInflux);
      }
      this.activeEvent = ev;
      this.emit("event-triggered", ev);
    }
    recordHistoryPoint() {
      const time = this.winter - 1 + (this.seasonIndex + this.seasonProgress) / 3;
      this.history.push({
        time,
        wolves: Number(this.wolves.toFixed(1)),
        deer: Number(this.deer.toFixed(1)),
        forage: Number(this.meanForage.toFixed(1))
      });
      if (this.history.length > 180) {
        this.history.shift();
      }
    }
    getSnapshot() {
      return {
        screen: this.screen,
        winter: this.winter,
        season: this.season,
        seasonProgress: this.seasonProgress,
        wolves: Math.round(this.wolves),
        deer: Math.round(this.deer),
        forage: Math.round(this.meanForage),
        carryingCapacity: Math.round(this.carryingCapacity),
        wolfCull: this.wolfCull,
        deerCull: this.deerCull,
        maxBlockades: this.maxBlockades,
        activeBlockades: this.activeBlockades,
        zones: this.zones.map((z) => ({ ...z })),
        history: this.history,
        activeEvent: this.activeEvent,
        barkStripping: this.barkStripping,
        perks: [...this.perks],
        score: this.score,
        bestWinters: this.bestWinters,
        paused: this.paused,
        speed: this.speed,
        collapseReason: this.collapseReason,
        lastReport: this.lastReport
      };
    }
  };

  // src/ui/JournalUI.ts
  var JournalUI = class {
    sim;
    audio;
    onStart;
    onRestart;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudWinter = document.getElementById("hud-winter");
    hudSeason = document.getElementById("hud-season");
    hudSeasonFill = document.getElementById("hud-season-fill");
    hudWolves = document.getElementById("hud-wolves");
    hudDeer = document.getElementById("hud-deer");
    hudForage = document.getElementById("hud-forage");
    hudForageFill = document.getElementById("hud-forage-fill");
    hudBlockades = document.getElementById("hud-blockades");
    hudBest = document.getElementById("hud-best");
    blockadeHint = document.getElementById("blockade-hint");
    perksStrip = document.getElementById("perks-strip");
    eventBanner = document.getElementById("event-banner");
    eventTag = document.getElementById("event-tag");
    eventText = document.getElementById("event-text");
    bannerTimer = null;
    btnPause = document.getElementById("btn-pause");
    btnSpeed = document.getElementById("btn-speed");
    btnSkip = document.getElementById("btn-skip");
    btnMute = document.getElementById("btn-mute");
    wolfCullGroup = document.getElementById("wolf-cull-group");
    deerCullGroup = document.getElementById("deer-cull-group");
    graphCanvas = document.getElementById("pop-graph");
    graphCtx = this.graphCanvas.getContext("2d");
    titleModal = document.getElementById("title-modal");
    titleRecord = document.getElementById("title-record");
    btnStart = document.getElementById("btn-start");
    reportModal = document.getElementById("report-modal");
    reportKicker = document.getElementById("report-kicker");
    reportGrade = document.getElementById("report-grade");
    reportMetrics = document.getElementById("report-metrics");
    reportNote = document.getElementById("report-note");
    perkPickerWrap = document.getElementById("perk-picker-wrap");
    perkChoicesEl = document.getElementById("perk-choices");
    btnNextYear = document.getElementById("btn-next-year");
    endModal = document.getElementById("end-modal");
    endKicker = document.getElementById("end-kicker");
    endTitle = document.getElementById("end-title");
    endSummary = document.getElementById("end-summary");
    endMetrics = document.getElementById("end-metrics");
    btnRestart = document.getElementById("btn-restart");
    selectedPerkId = null;
    constructor(sim, audio, callbacks) {
      this.sim = sim;
      this.audio = audio;
      this.onStart = callbacks.onStart;
      this.onRestart = callbacks.onRestart;
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.blockadeHint.textContent = isCoarse ? "Tap any meadow to toggle blockade" : "Click any meadow to toggle blockade";
      this.bindControls();
      this.bindSimEvents();
      this.render(this.sim.getSnapshot());
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click", 0.65);
        this.onStart();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click", 0.65);
        this.onRestart();
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.play("click", 0.55);
        this.sim.togglePause();
      });
      this.btnSpeed.addEventListener("click", () => {
        this.audio.play("click", 0.55);
        this.sim.toggleSpeed();
      });
      this.btnSkip.addEventListener("click", () => {
        this.audio.play("click", 0.6);
        this.sim.skipCurrentSeason();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.wolfCullGroup.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.play("click", 0.55);
          const level = Number(btn.dataset.level);
          this.sim.setCull("wolf", level);
        });
      });
      this.deerCullGroup.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.audio.play("click", 0.55);
          const level = Number(btn.dataset.level);
          this.sim.setCull("deer", level);
        });
      });
      this.btnNextYear.addEventListener("click", () => {
        this.audio.play(this.selectedPerkId ? "perk" : "season", 0.72);
        this.sim.choosePerkAndContinue(this.selectedPerkId);
      });
    }
    bindSimEvents() {
      this.sim.on("state", (snap) => {
        this.render(snap);
      });
      this.sim.on("season-changed", (season, winter) => {
        if (this.sim.screen === "playing") {
          this.audio.play("season", 0.58);
          if (season === "spring" && this.sim.activeEvent) {
            this.showEventBanner(this.sim.activeEvent);
          } else if (season === "winter") {
            this.showBanner("WINTER", `Winter ${winter} arrives \u2014 snow-track census underway.`, "info");
          }
        }
      });
      this.sim.on("blizzard-start", () => {
        this.audio.play("blizzard", 0.78);
        this.showBanner("BLIZZARD", "Severe Alpine Blizzard! Deep snow strains winter survival.", "danger");
      });
      this.sim.on("warning", (msg) => {
        this.audio.play("warning", 0.68);
        this.showBanner("WARNING", msg, "danger");
      });
      this.sim.on("winter-report", (report) => {
        this.audio.play("report", 0.75);
        this.populateReportModal(report);
      });
      this.sim.on("collapse", (snap) => {
        this.audio.play("warning", 0.85);
        this.populateEndModal(snap, false);
      });
      this.sim.on("victory", (snap) => {
        this.audio.play("perk", 0.85);
        this.populateEndModal(snap, true);
      });
    }
    showEventBanner(ev) {
      this.showBanner(ev.title, ev.description, ev.severity);
    }
    showBanner(tag, text, severity = "info") {
      this.eventTag.textContent = tag;
      this.eventText.textContent = text;
      this.eventBanner.classList.toggle("danger", severity === "danger");
      this.eventBanner.classList.add("visible");
      if (this.bannerTimer !== null) {
        window.clearTimeout(this.bannerTimer);
      }
      this.bannerTimer = window.setTimeout(() => {
        this.eventBanner.classList.remove("visible");
      }, 5200);
    }
    render(snap) {
      const isPlaying = snap.screen === "playing";
      const isTitle = snap.screen === "title";
      const isReport = snap.screen === "report";
      const isEnd = snap.screen === "victory" || snap.screen === "gameover";
      this.hudTop.classList.toggle("hidden", isTitle);
      this.hudBottom.classList.toggle("hidden", isTitle);
      this.titleModal.classList.toggle("hidden", !isTitle);
      this.reportModal.classList.toggle("hidden", !isReport);
      this.endModal.classList.toggle("hidden", !isEnd);
      this.titleRecord.textContent = `Record: ${snap.bestWinters} / 10 Winters`;
      this.hudBest.textContent = `Best: ${snap.bestWinters}/10`;
      this.hudWinter.textContent = `WINTER ${snap.winter} / 10`;
      const seasonLabel = snap.season.charAt(0).toUpperCase() + snap.season.slice(1);
      this.hudSeason.textContent = seasonLabel;
      this.hudSeason.className = `season-pill ${snap.season}`;
      this.hudSeasonFill.style.width = `${Math.round(snap.seasonProgress * 100)}%`;
      this.hudWolves.textContent = String(snap.wolves);
      this.hudWolves.classList.toggle("warn", snap.wolves <= 6 || snap.wolves >= 36);
      this.hudDeer.textContent = String(snap.deer);
      this.hudDeer.classList.toggle("warn", snap.deer <= 35 || snap.deer >= 205);
      this.hudForage.textContent = `${snap.forage}%`;
      this.hudForage.classList.toggle("warn", snap.forage < 38);
      this.hudForageFill.style.width = `${snap.forage}%`;
      this.hudForageFill.style.background = snap.forage < 36 ? "#a8322d" : snap.forage < 55 ? "#c47c24" : "#3d7d47";
      this.btnPause.textContent = snap.paused ? "Resume" : "Pause";
      this.btnPause.classList.toggle("active", snap.paused);
      this.btnSpeed.textContent = `${snap.speed}\xD7`;
      this.btnSpeed.classList.toggle("active", snap.speed === 2);
      this.btnSkip.disabled = !isPlaying;
      this.btnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      this.hudBlockades.textContent = `Blockades: ${snap.activeBlockades}/${snap.maxBlockades}`;
      this.wolfCullGroup.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.level) === snap.wolfCull);
      });
      this.deerCullGroup.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.level) === snap.deerCull);
      });
      this.perksStrip.innerHTML = "";
      for (const p of snap.perks) {
        const chip = document.createElement("span");
        chip.className = "perk-chip";
        chip.textContent = p.name;
        chip.title = p.summary;
        this.perksStrip.appendChild(chip);
      }
      this.drawPopulationGraph(snap);
    }
    drawPopulationGraph(snap) {
      const ctx = this.graphCtx;
      const w = this.graphCanvas.width;
      const h = this.graphCanvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(36, 69, 52, 0.14)";
      ctx.lineWidth = 1;
      for (const frac of [0.25, 0.5, 0.75]) {
        const y = h * frac;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      const pts = snap.history;
      if (pts.length < 2) return;
      const maxTime = Math.max(2, pts[pts.length - 1].time);
      const minTime = Math.max(0, maxTime - 5);
      const span = Math.max(1, maxTime - minTime);
      const drawSeries = (color, getVal, maxVal) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.lineJoin = "round";
        let started = false;
        for (const p of pts) {
          if (p.time < minTime - 0.1) continue;
          const x = (p.time - minTime) / span * (w - 8) + 4;
          const norm = Math.max(0, Math.min(1, getVal(p) / maxVal));
          const y = h - 6 - norm * (h - 14);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      };
      drawSeries("#3d7d47", (p) => p.forage, 100);
      drawSeries("#b86c2c", (p) => p.deer, 260);
      drawSeries("#446685", (p) => p.wolves, 45);
    }
    populateReportModal(report) {
      this.reportKicker.textContent = `Winter ${report.winter} of 10 \u2022 Snow-Track Census`;
      this.reportGrade.textContent = report.grade;
      this.reportGrade.classList.toggle("low", report.grade === "C" || report.grade === "D");
      this.reportNote.textContent = report.note;
      this.reportMetrics.innerHTML = `
      <div class="metric-card">
        <div class="metric-top">
          <span>Wolves</span>
          <span class="metric-status ${report.wolfMet ? "ok" : "warn"}">${report.wolfMet ? "ON TARGET" : "OFF TARGET"}</span>
        </div>
        <div class="metric-value" style="color: var(--wolf);">${report.wolves}</div>
        <div class="metric-target">Target: ${report.wolfTarget[0]}\u2013${report.wolfTarget[1]}</div>
      </div>
      <div class="metric-card">
        <div class="metric-top">
          <span>Deer Herd</span>
          <span class="metric-status ${report.deerMet ? "ok" : "warn"}">${report.deerMet ? "ON TARGET" : "OFF TARGET"}</span>
        </div>
        <div class="metric-value" style="color: var(--deer);">${report.deer}</div>
        <div class="metric-target">Target: ${report.deerTarget[0]}\u2013${report.deerTarget[1]}</div>
      </div>
      <div class="metric-card">
        <div class="metric-top">
          <span>Meadow Forage (K)</span>
          <span class="metric-status ${report.forageMet ? "ok" : "warn"}">${report.forageMet ? "HEALTHY" : "STRESSED"}</span>
        </div>
        <div class="metric-value" style="color: var(--forage);">${report.forage}%</div>
        <div class="metric-target">Target: \u2265 ${report.forageTarget}%</div>
      </div>
      <div class="metric-card">
        <div class="metric-top">
          <span>Winter Survival</span>
          <span class="metric-status ${report.survivalRate >= 70 ? "ok" : "warn"}">${report.barkStrippingOccurred ? "BARK STRIP" : "STABLE"}</span>
        </div>
        <div class="metric-value">${report.survivalRate}%</div>
        <div class="metric-target">Score: ${this.sim.score}</div>
      </div>
    `;
      this.selectedPerkId = null;
      if (report.perkChoices.length > 0) {
        this.perkPickerWrap.classList.remove("hidden");
        this.perkChoicesEl.innerHTML = "";
        this.selectedPerkId = report.perkChoices[0].id;
        report.perkChoices.forEach((perk, idx) => {
          const card = document.createElement("button");
          card.type = "button";
          card.className = `perk-card ${idx === 0 ? "selected" : ""}`;
          card.innerHTML = `<h5>${perk.name}</h5><p>${perk.summary}</p>`;
          card.addEventListener("click", () => {
            this.audio.play("click", 0.55);
            this.selectedPerkId = perk.id;
            this.perkChoicesEl.querySelectorAll(".perk-card").forEach((c) => c.classList.remove("selected"));
            card.classList.add("selected");
          });
          this.perkChoicesEl.appendChild(card);
        });
      } else {
        this.perkPickerWrap.classList.add("hidden");
      }
      this.btnNextYear.textContent = report.winter >= 10 ? "Complete 10-Year Study" : `Begin Spring (Year ${report.winter + 1})`;
    }
    populateEndModal(snap, victory) {
      this.endKicker.textContent = victory ? "Ten-Year National Park Commendation" : `Ecological Collapse \u2022 Winter ${snap.winter}`;
      this.endTitle.textContent = victory ? "Alpine Valley Balanced" : "Ecosystem Collapsed";
      this.endSummary.textContent = victory ? `You guided the alpine valley across all ten mountain winters! Balanced wolf predation stabilized deer herds near carrying capacity (K) and kept the meadows thriving.` : snap.collapseReason ?? "The valley ecosystem collapsed under severe imbalance.";
      this.endMetrics.innerHTML = `
      <div class="metric-card">
        <div class="metric-top"><span>Winters Survived</span></div>
        <div class="metric-value">${victory ? 10 : Math.max(0, snap.winter - 1)} / 10</div>
        <div class="metric-target">Best Record: ${snap.bestWinters} / 10</div>
      </div>
      <div class="metric-card">
        <div class="metric-top"><span>Final Score</span></div>
        <div class="metric-value">${snap.score}</div>
        <div class="metric-target">Perks Earned: ${snap.perks.length}</div>
      </div>
      <div class="metric-card">
        <div class="metric-top"><span>Final Populations</span></div>
        <div class="metric-value" style="font-size: 16px;">${snap.wolves} Wolves \xB7 ${snap.deer} Deer</div>
        <div class="metric-target">Forage Health: ${snap.forage}%</div>
      </div>
      <div class="metric-card">
        <div class="metric-top"><span>Carrying Capacity (K)</span></div>
        <div class="metric-value">${snap.carryingCapacity}</div>
        <div class="metric-target">Sustainable Deer Cap</div>
      </div>
    `;
      this.btnRestart.textContent = victory ? "New 10-Year Study" : "Restart Field Study";
    }
  };

  // src/main.ts
  var SAVE_KEY = "ten_alpine_winters_v1";
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
      } catch {
      }
    }
    const saved = await loadState(SAVE_KEY, { bestWinters: 0, bestScore: 0 });
    const sim = new EcologySim(saved.bestWinters);
    const audio = new AlpineAudio();
    const persistBest = () => {
      const next = {
        bestWinters: Math.max(saved.bestWinters, sim.bestWinters),
        bestScore: Math.max(saved.bestScore, sim.score)
      };
      saved.bestWinters = next.bestWinters;
      saved.bestScore = next.bestScore;
      void saveState(SAVE_KEY, next);
    };
    sim.on("winter-report", persistBest);
    sim.on("victory", persistBest);
    sim.on("collapse", persistBest);
    const handleZoneToggle = (zoneIndex) => {
      audio.unlockAndStartBgm();
      const active = sim.toggleBlockade(zoneIndex);
      audio.play("blockade", 0.72);
      const zone = sim.zones[zoneIndex];
      if (zone) {
        ui.showBanner(
          active ? "BLOCKADE PLACED" : "BLOCKADE REMOVED",
          active ? `${zone.name} protected \u2014 deer grazing deflected so forage can regenerate.` : `${zone.name} reopened to valley grazing.`,
          "info"
        );
      }
    };
    const ui = new JournalUI(sim, audio, {
      onStart: () => {
        sim.startGame();
      },
      onRestart: () => {
        sim.reset(true);
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#17231e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: []
    };
    const game = new import_phaser2.default.Game(config);
    game.scene.add("ValleyScene", ValleyScene, true, {
      sim,
      onZoneToggle: handleZoneToggle
    });
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        sim.paused = true;
      });
    }
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && sim.screen === "playing") {
        e.preventDefault();
        sim.togglePause();
      } else if (e.code === "Enter") {
        if (sim.screen === "title") {
          audio.unlockAndStartBgm();
          sim.startGame();
        } else if (sim.screen === "victory" || sim.screen === "gameover") {
          sim.reset(true);
        }
      } else if (e.key === "1" && sim.screen === "playing") {
        sim.speed = 1;
        ui.render(sim.getSnapshot());
      } else if (e.key === "2" && sim.screen === "playing") {
        sim.speed = 2;
        ui.render(sim.getSnapshot());
      }
    });
    const handle = {
      get state() {
        const s = sim.getSnapshot();
        const mappedScreen = s.screen === "title" ? "title" : s.screen === "gameover" || s.screen === "victory" ? "gameover" : "playing";
        return {
          screen: mappedScreen,
          subScreen: s.screen,
          score: s.score,
          lives: s.wolves > 0 && s.deer > 0 && s.forage > 0 ? 1 : 0,
          winter: s.winter,
          season: s.season,
          wolves: s.wolves,
          deer: s.deer,
          forage: s.forage,
          activeBlockades: s.activeBlockades,
          player: { x: 1024, y: 512 }
        };
      },
      sim(seconds) {
        sim.stepForced(seconds);
      },
      pause() {
        sim.paused = true;
        ui.render(sim.getSnapshot());
      },
      resume() {
        sim.paused = false;
        ui.render(sim.getSnapshot());
      },
      startGame() {
        sim.startGame();
      },
      skipSeason() {
        sim.skipCurrentSeason();
      },
      toggleBlockade(zoneIndex) {
        handleZoneToggle(zoneIndex);
      },
      setCull(species, level) {
        sim.setCull(species, level);
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWVUNzJBZi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvVmFsbGV5U2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltL2Vjb2xvZ3kudHMiLCAiLi4vc3JjL3VpL0pvdXJuYWxVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEFscGluZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBWYWxsZXlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1ZhbGxleVNjZW5lJztcbmltcG9ydCB7IEVjb2xvZ3lTaW0gfSBmcm9tICcuL3NpbS9lY29sb2d5JztcbmltcG9ydCB0eXBlIHsgQ3VsbExldmVsLCBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBKb3VybmFsVUkgfSBmcm9tICcuL3VpL0pvdXJuYWxVSSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3Rlbl9hbHBpbmVfd2ludGVyc192MSc7XG5cbmludGVyZmFjZSBTYXZlZFJlY29yZCB7XG4gIGJlc3RXaW50ZXJzOiBudW1iZXI7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcyBsYWJlbHNcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbZG9jdW1lbnQuZm9udHMucmVhZHksIG5ldyBQcm9taXNlKChyKSA9PiBzZXRUaW1lb3V0KHIsIDgwMCkpXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgZm9udCBsb2FkaW5nIHRpbWVvdXRcbiAgICB9XG4gIH1cblxuICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFJlY29yZD4oU0FWRV9LRVksIHsgYmVzdFdpbnRlcnM6IDAsIGJlc3RTY29yZTogMCB9KTtcbiAgY29uc3Qgc2ltID0gbmV3IEVjb2xvZ3lTaW0oc2F2ZWQuYmVzdFdpbnRlcnMpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBBbHBpbmVBdWRpbygpO1xuXG4gIGNvbnN0IHBlcnNpc3RCZXN0ID0gKCkgPT4ge1xuICAgIGNvbnN0IG5leHQ6IFNhdmVkUmVjb3JkID0ge1xuICAgICAgYmVzdFdpbnRlcnM6IE1hdGgubWF4KHNhdmVkLmJlc3RXaW50ZXJzLCBzaW0uYmVzdFdpbnRlcnMpLFxuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heChzYXZlZC5iZXN0U2NvcmUsIHNpbS5zY29yZSksXG4gICAgfTtcbiAgICBzYXZlZC5iZXN0V2ludGVycyA9IG5leHQuYmVzdFdpbnRlcnM7XG4gICAgc2F2ZWQuYmVzdFNjb3JlID0gbmV4dC5iZXN0U2NvcmU7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIG5leHQpO1xuICB9O1xuXG4gIHNpbS5vbignd2ludGVyLXJlcG9ydCcsIHBlcnNpc3RCZXN0KTtcbiAgc2ltLm9uKCd2aWN0b3J5JywgcGVyc2lzdEJlc3QpO1xuICBzaW0ub24oJ2NvbGxhcHNlJywgcGVyc2lzdEJlc3QpO1xuXG4gIGNvbnN0IGhhbmRsZVpvbmVUb2dnbGUgPSAoem9uZUluZGV4OiBudW1iZXIpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHNpbS50b2dnbGVCbG9ja2FkZSh6b25lSW5kZXgpO1xuICAgIGF1ZGlvLnBsYXkoJ2Jsb2NrYWRlJywgMC43Mik7XG4gICAgY29uc3Qgem9uZSA9IHNpbS56b25lc1t6b25lSW5kZXhdO1xuICAgIGlmICh6b25lKSB7XG4gICAgICB1aS5zaG93QmFubmVyKFxuICAgICAgICBhY3RpdmUgPyAnQkxPQ0tBREUgUExBQ0VEJyA6ICdCTE9DS0FERSBSRU1PVkVEJyxcbiAgICAgICAgYWN0aXZlXG4gICAgICAgICAgPyBgJHt6b25lLm5hbWV9IHByb3RlY3RlZCBcdTIwMTQgZGVlciBncmF6aW5nIGRlZmxlY3RlZCBzbyBmb3JhZ2UgY2FuIHJlZ2VuZXJhdGUuYFxuICAgICAgICAgIDogYCR7em9uZS5uYW1lfSByZW9wZW5lZCB0byB2YWxsZXkgZ3JhemluZy5gLFxuICAgICAgICAnaW5mbydcbiAgICAgICk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHVpID0gbmV3IEpvdXJuYWxVSShzaW0sIGF1ZGlvLCB7XG4gICAgb25TdGFydDogKCkgPT4ge1xuICAgICAgc2ltLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgb25SZXN0YXJ0OiAoKSA9PiB7XG4gICAgICBzaW0ucmVzZXQodHJ1ZSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gQm9vdCBQaGFzZXIgNCBpbiBSRVNJWkUgbW9kZSBmb3IgY3Jpc3AgcmVzcG9uc2l2ZSBmcmFtaW5nIG9uIGRlc2t0b3AgJiBtb2JpbGVcbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzE3MjMxZScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW10sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuICBnYW1lLnNjZW5lLmFkZCgnVmFsbGV5U2NlbmUnLCBWYWxsZXlTY2VuZSwgdHJ1ZSwge1xuICAgIHNpbSxcbiAgICBvblpvbmVUb2dnbGU6IGhhbmRsZVpvbmVUb2dnbGUsXG4gIH0pO1xuXG4gIC8vIFdlYkdMIGNvbnRleHQgbG9zcyBzYWZldHlcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0ucGF1c2VkID0gdHJ1ZTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyAmJiBzaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBzaW0uc3RhcnRHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHNpbS5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCBzaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHNpbS5yZXNldCh0cnVlKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScgJiYgc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzaW0uc3BlZWQgPSAxO1xuICAgICAgdWkucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicgJiYgc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzaW0uc3BlZWQgPSAyO1xuICAgICAgdWkucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgYXV0b21hdGVkIHBsYXl0ZXN0cyAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHMgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgIGNvbnN0IG1hcHBlZFNjcmVlbiA9XG4gICAgICAgIHMuc2NyZWVuID09PSAndGl0bGUnXG4gICAgICAgICAgPyAndGl0bGUnXG4gICAgICAgICAgOiBzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyB8fCBzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknXG4gICAgICAgICAgPyAnZ2FtZW92ZXInXG4gICAgICAgICAgOiAncGxheWluZyc7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IG1hcHBlZFNjcmVlbixcbiAgICAgICAgc3ViU2NyZWVuOiBzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzLndvbHZlcyA+IDAgJiYgcy5kZWVyID4gMCAmJiBzLmZvcmFnZSA+IDAgPyAxIDogMCxcbiAgICAgICAgd2ludGVyOiBzLndpbnRlcixcbiAgICAgICAgc2Vhc29uOiBzLnNlYXNvbixcbiAgICAgICAgd29sdmVzOiBzLndvbHZlcyxcbiAgICAgICAgZGVlcjogcy5kZWVyLFxuICAgICAgICBmb3JhZ2U6IHMuZm9yYWdlLFxuICAgICAgICBhY3RpdmVCbG9ja2FkZXM6IHMuYWN0aXZlQmxvY2thZGVzLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMTAyNCwgeTogNTEyIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgc2ltLnN0ZXBGb3JjZWQoc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgICAgdWkucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIHVpLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzaW0uc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBza2lwU2Vhc29uKCkge1xuICAgICAgc2ltLnNraXBDdXJyZW50U2Vhc29uKCk7XG4gICAgfSxcbiAgICB0b2dnbGVCbG9ja2FkZSh6b25lSW5kZXg6IG51bWJlcikge1xuICAgICAgaGFuZGxlWm9uZVRvZ2dsZSh6b25lSW5kZXgpO1xuICAgIH0sXG4gICAgc2V0Q3VsbChzcGVjaWVzOiAnd29sZicgfCAnZGVlcicsIGxldmVsOiBDdWxsTGV2ZWwpIHtcbiAgICAgIHNpbS5zZXRDdWxsKHNwZWNpZXMsIGxldmVsKTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAnYmxvY2thZGUnXG4gIHwgJ3NlYXNvbidcbiAgfCAnYmxpenphcmQnXG4gIHwgJ3JlcG9ydCdcbiAgfCAncGVyaydcbiAgfCAnd2FybmluZyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2FscGluZV9hbWJpZW5jZS5tcDMnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgYmxvY2thZGU6ICdhc3NldHMvYXVkaW8vc2Z4X2Jsb2NrYWRlLndhdicsXG4gIHNlYXNvbjogJ2Fzc2V0cy9hdWRpby9zZnhfc2Vhc29uLndhdicsXG4gIGJsaXp6YXJkOiAnYXNzZXRzL2F1ZGlvL3NmeF9ibGl6emFyZC53YXYnLFxuICByZXBvcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X3JlcG9ydC53YXYnLFxuICBwZXJrOiAnYXNzZXRzL2F1ZGlvL3NmeF9wZXJrLndhdicsXG4gIHdhcm5pbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3dhcm5pbmcud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBbHBpbmVBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0ZW5fYWxwaW5lX3dpbnRlcnNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMuYXVkaW9cbiAgICAgICAgLmxvYWQoVFJBQ0tTKVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIC8vIEdyYWNlZnVsIGZhbGxiYWNrIGlmIGF1ZGlvIHVuYXZhaWxhYmxlIGluIGhlYWRsZXNzIHRlc3RcbiAgICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCB7IHZvbHVtZSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEVjb2xvZ3lTaW0gfSBmcm9tICcuLi9zaW0vZWNvbG9neSc7XG5pbXBvcnQgdHlwZSB7IE1lYWRvd1pvbmUsIFNlYXNvbk5hbWUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFdPUkxEX1cgPSAyMDQ4O1xuY29uc3QgV09STERfSCA9IDEwMjQ7XG5cbmludGVyZmFjZSBab25lVmlzdWFsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBmb3JhZ2VTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXTtcbiAgYmxvY2thZGVTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZ0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbENvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgbGFiZWxCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIEFuaW1hbEFnZW50IHtcbiAgc3BlY2llczogJ3dvbGYnIHwgJ2RlZXInO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHRhcmdldFpvbmU6IG51bWJlcjtcbiAgcmV0YXJnZXRUaW1lcjogbnVtYmVyO1xuICB0cmFja1RpbWVyOiBudW1iZXI7XG4gIHN0cmlkZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTbm93VHJhY2sge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgc3BlY2llczogJ3dvbGYnIHwgJ2RlZXInO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdlYXRoZXJQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBWYWxsZXlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogRWNvbG9neVNpbTtcbiAgcHJpdmF0ZSBvblpvbmVUb2dnbGUhOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcblxuICBwcml2YXRlIGJnU3ByaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnQXV0dW1uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnV2ludGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgdHJhY2tHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2VhdGhlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHpvbmVWaXN1YWxzOiBab25lVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSB3b2x2ZXM6IEFuaW1hbEFnZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBkZWVyOiBBbmltYWxBZ2VudFtdID0gW107XG4gIHByaXZhdGUgdHJhY2tzOiBTbm93VHJhY2tbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogV2VhdGhlclBhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIGN1cnJlbnRTZWFzb246IFNlYXNvbk5hbWUgPSAnc3ByaW5nJztcbiAgcHJpdmF0ZSBzcHJpbmdBbHBoYSA9IDE7XG4gIHByaXZhdGUgYXV0dW1uQWxwaGEgPSAwO1xuICBwcml2YXRlIHdpbnRlckFscGhhID0gMDtcblxuICBwcml2YXRlIG9uU2Vhc29uQ2hhbmdlZEJvdW5kPzogKHNlYXNvbjogU2Vhc29uTmFtZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVmFsbGV5U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YTogeyBzaW0/OiBFY29sb2d5U2ltOyBvblpvbmVUb2dnbGU/OiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZCB9KTogdm9pZCB7XG4gICAgaWYgKGRhdGE/LnNpbSkgdGhpcy5zaW0gPSBkYXRhLnNpbTtcbiAgICBpZiAoZGF0YT8ub25ab25lVG9nZ2xlKSB0aGlzLm9uWm9uZVRvZ2dsZSA9IGRhdGEub25ab25lVG9nZ2xlO1xuICAgIHRoaXMuem9uZVZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLndvbHZlcyA9IFtdO1xuICAgIHRoaXMuZGVlciA9IFtdO1xuICAgIHRoaXMudHJhY2tzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmN1cnJlbnRTZWFzb24gPSB0aGlzLnNpbSA/IHRoaXMuc2ltLnNlYXNvbiA6ICdzcHJpbmcnO1xuICAgIHRoaXMuc3ByaW5nQWxwaGEgPSB0aGlzLmN1cnJlbnRTZWFzb24gPT09ICdzcHJpbmcnID8gMSA6IDA7XG4gICAgdGhpcy5hdXR1bW5BbHBoYSA9IHRoaXMuY3VycmVudFNlYXNvbiA9PT0gJ2F1dHVtbicgPyAxIDogMDtcbiAgICB0aGlzLndpbnRlckFscGhhID0gdGhpcy5jdXJyZW50U2Vhc29uID09PSAnd2ludGVyJyA/IDEgOiAwO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2YWxsZXlfc3ByaW5nJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy92YWxsZXlfc3ByaW5nLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmFsbGV5X2F1dHVtbicsICdhc3NldHMvYmFja2dyb3VuZHMvdmFsbGV5X2F1dHVtbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZhbGxleV93aW50ZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL3ZhbGxleV93aW50ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b2xmJywgJ2Fzc2V0cy9zcHJpdGVzL3dvbGYucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZWVyJywgJ2Fzc2V0cy9zcHJpdGVzL2RlZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdibG9ja2FkZScsICdhc3NldHMvc3ByaXRlcy9ibG9ja2FkZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZvcmFnZV9wYXRjaCcsICdhc3NldHMvc3ByaXRlcy9mb3JhZ2VfcGF0Y2gucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFRocmVlIHNlYXNvbmFsIHBhaW50ZWQgdmFsbGV5IGxheWVycyBzdGFja2VkIGZvciBzbW9vdGggY3Jvc3NmYWRpbmdcbiAgICB0aGlzLmJnU3ByaW5nID0gdGhpcy5hZGQuaW1hZ2UoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCAndmFsbGV5X3NwcmluZycpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdBdXR1bW4gPSB0aGlzLmFkZC5pbWFnZShXT1JMRF9XIC8gMiwgV09STERfSCAvIDIsICd2YWxsZXlfYXV0dW1uJykuc2V0RGVwdGgoMSkuc2V0QWxwaGEodGhpcy5hdXR1bW5BbHBoYSk7XG4gICAgdGhpcy5iZ1dpbnRlciA9IHRoaXMuYWRkLmltYWdlKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMiwgJ3ZhbGxleV93aW50ZXInKS5zZXREZXB0aCgyKS5zZXRBbHBoYSh0aGlzLndpbnRlckFscGhhKTtcblxuICAgIC8vIFNub3cgdHJhY2tzIGxheWVyIChhYm92ZSBncm91bmQsIGJlbG93IGFuaW1hbHMpXG4gICAgdGhpcy50cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBCdWlsZCA0IGludGVyYWN0aXZlIG1lYWRvdyB6b25lc1xuICAgIGNvbnN0IHpvbmVzID0gdGhpcy5zaW0gPyB0aGlzLnNpbS56b25lcyA6IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgem9uZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuY3JlYXRlWm9uZVZpc3VhbCh6b25lc1tpXSwgaSk7XG4gICAgfVxuXG4gICAgLy8gV2VhdGhlciBwYXJ0aWNsZXMgbGF5ZXIgKHNjcmVlbi93b3JsZCBvdmVybGF5IGFib3ZlIGFuaW1hbHMpXG4gICAgdGhpcy53ZWF0aGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5pbml0V2VhdGhlclBhcnRpY2xlcygpO1xuXG4gICAgLy8gU2VlZCBpbml0aWFsIHZpc2libGUgYW5pbWFsc1xuICAgIHRoaXMuc3luY0FuaW1hbENvdW50cygpO1xuXG4gICAgLy8gQ2FtZXJhIGZyYW1pbmdcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgV09STERfVywgV09STERfSCk7XG4gICAgdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMub25TZWFzb25DaGFuZ2VkQm91bmQgPSAoc2Vhc29uOiBTZWFzb25OYW1lKSA9PiB7XG4gICAgICAgIHRoaXMuY3VycmVudFNlYXNvbiA9IHNlYXNvbjtcbiAgICAgICAgaWYgKHNlYXNvbiAhPT0gJ3dpbnRlcicpIHtcbiAgICAgICAgICB0aGlzLnRyYWNrcy5sZW5ndGggPSAwO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgdGhpcy5zaW0ub24oJ3NlYXNvbi1jaGFuZ2VkJywgdGhpcy5vblNlYXNvbkNoYW5nZWRCb3VuZCk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2ltICYmIHRoaXMub25TZWFzb25DaGFuZ2VkQm91bmQpIHtcbiAgICAgICAgdGhpcy5zaW0ub2ZmKCdzZWFzb24tY2hhbmdlZCcsIHRoaXMub25TZWFzb25DaGFuZ2VkQm91bmQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVab25lVmlzdWFsKHpvbmU6IE1lYWRvd1pvbmUsIGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB4ID0gem9uZS5ueCAqIFdPUkxEX1c7XG4gICAgY29uc3QgeSA9IHpvbmUubnkgKiBXT1JMRF9IO1xuXG4gICAgLy8gMyBvcmdhbmljIGZvcmFnZSBwYXRjaGVzIHBlciBtZWFkb3cgem9uZVxuICAgIGNvbnN0IG9mZnNldHMgPSBbXG4gICAgICB7IGR4OiAtNTYsIGR5OiAtMjIsIHM6IDAuMzQsIHJvdDogMC4yIH0sXG4gICAgICB7IGR4OiA0OCwgZHk6IC0xNiwgczogMC4zMCwgcm90OiAxLjcgfSxcbiAgICAgIHsgZHg6IDQsIGR5OiAzNCwgczogMC4zNiwgcm90OiAzLjEgfSxcbiAgICBdO1xuICAgIGNvbnN0IGZvcmFnZVNwcml0ZXMgPSBvZmZzZXRzLm1hcCgobykgPT5cbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4ICsgby5keCwgeSArIG8uZHksICdmb3JhZ2VfcGF0Y2gnKVxuICAgICAgICAuc2V0U2NhbGUoby5zKVxuICAgICAgICAuc2V0Um90YXRpb24oby5yb3QpXG4gICAgICAgIC5zZXREZXB0aCgzKVxuICAgICAgICAuc2V0QWxwaGEoMC44OClcbiAgICApO1xuXG4gICAgY29uc3QgcmluZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBUaW1iZXIgbWlncmF0aW9uIGJsb2NrYWRlIHNwcml0ZSAoc2hvd24gd2hlbiBibG9ja2FkZWQpXG4gICAgY29uc3QgYmxvY2thZGVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHksICdibG9ja2FkZScpXG4gICAgICAuc2V0U2NhbGUoMC43MilcbiAgICAgIC5zZXREZXB0aCg2KVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgLy8gRGllZ2V0aWMgcGFpbnRlZCBmaWVsZC10YWcgYmFkZ2UgZm9yIHRoZSBtZWFkb3dcbiAgICBjb25zdCBsYWJlbENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5ICsgODQpLnNldERlcHRoKDIwKTtcbiAgICBjb25zdCBsYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTksIHpvbmUubmFtZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFlMmEyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IHN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTIsICdGb3JhZ2UgODAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMmQ2MTM4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBsYWJlbENvbnRhaW5lci5hZGQoW2xhYmVsQmcsIGxhYmVsVGV4dCwgc3ViVGV4dF0pO1xuXG4gICAgLy8gR2VuZXJvdXMgaW50ZXJhY3RpdmUgaGl0IGFyZWEgb3ZlciB0aGUgZW50aXJlIG1lYWRvdyBjbGVhcmluZ1xuICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoeCwgeSArIDEwLCAyNjAsIDIxMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbSAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLm9uWm9uZVRvZ2dsZSkge1xuICAgICAgICB0aGlzLm9uWm9uZVRvZ2dsZShpbmRleCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbSAmJiB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBsYWJlbENvbnRhaW5lci5zZXRTY2FsZSgxLjA2KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgbGFiZWxDb250YWluZXIuc2V0U2NhbGUoMS4wKTtcbiAgICB9KTtcblxuICAgIHRoaXMuem9uZVZpc3VhbHMucHVzaCh7XG4gICAgICBpbmRleCxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgaGl0Wm9uZSxcbiAgICAgIGZvcmFnZVNwcml0ZXMsXG4gICAgICBibG9ja2FkZVNwcml0ZSxcbiAgICAgIHJpbmdHZngsXG4gICAgICBsYWJlbENvbnRhaW5lcixcbiAgICAgIGxhYmVsQmcsXG4gICAgICBsYWJlbFRleHQsXG4gICAgICBzdWJUZXh0LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQodmlld1c6IG51bWJlciwgdmlld0g6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgLy8gRnJhbWUgdGhlIGZ1bGwgdmFsbGV5IHdpZHRoL2hlaWdodCBncmFjZWZ1bGx5IHNvIGFsbCA0IG1lYWRvd3Mgc3RheSBjbGVhcmx5IHZpc2libGVcbiAgICBjb25zdCBjb3Zlclpvb20gPSBNYXRoLm1heCh2aWV3VyAvIFdPUkxEX1csIHZpZXdIIC8gV09STERfSCk7XG4gICAgY29uc3QgY29udGFpblpvb20gPSBNYXRoLm1pbih2aWV3VyAvIFdPUkxEX1csIHZpZXdIIC8gV09STERfSCk7XG4gICAgLy8gQmxlbmQgdG93YXJkIGNvdmVyIG9uIHdpZGUgc2NyZWVucyB3aGlsZSBlbnN1cmluZyBhbGwgNCBtZWFkb3cgcXVhZHJhbnRzIHN0YXkgaW5zaWRlIHNhZmUgbWFyZ2luc1xuICAgIGNvbnN0IHpvb20gPSBQaGFzZXIuTWF0aC5DbGFtcChjb250YWluWm9vbSAqIDEuMTIsIGNvbnRhaW5ab29tLCBjb3Zlclpvb20pO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIGNhbS5jZW50ZXJPbihXT1JMRF9XIC8gMiwgV09STERfSCAvIDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0V2VhdGhlclBhcnRpY2xlcygpOiB2b2lkIHtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODU7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiBXT1JMRF9XLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogV09STERfSCxcbiAgICAgICAgdng6IC0xOCAtIE1hdGgucmFuZG9tKCkgKiAyNixcbiAgICAgICAgdnk6IDM1ICsgTWF0aC5yYW5kb20oKSAqIDU1LFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMy40LFxuICAgICAgICBhbHBoYTogMC40ICsgTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuXG4gICAgLy8gU3RlcCBlY29sb2dpY2FsIHNpbXVsYXRpb24gd2hlbiBhY3RpdmVcbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgIH1cblxuICAgIC8vIDEuIENyb3NzZmFkZSBzZWFzb25hbCB2YWxsZXkgbWFwcyBzbW9vdGhseVxuICAgIGNvbnN0IHRhcmdldFNwcmluZyA9IHRoaXMuY3VycmVudFNlYXNvbiA9PT0gJ3NwcmluZycgPyAxIDogMDtcbiAgICBjb25zdCB0YXJnZXRBdXR1bW4gPSB0aGlzLmN1cnJlbnRTZWFzb24gPT09ICdhdXR1bW4nID8gMSA6IDA7XG4gICAgY29uc3QgdGFyZ2V0V2ludGVyID0gdGhpcy5jdXJyZW50U2Vhc29uID09PSAnd2ludGVyJyA/IDEgOiAwO1xuICAgIGNvbnN0IGZhZGVSYXRlID0gZHQgKiAxLjg7XG5cbiAgICB0aGlzLnNwcmluZ0FscGhhID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc3ByaW5nQWxwaGEsIHRhcmdldFNwcmluZywgTWF0aC5taW4oMSwgZmFkZVJhdGUpKTtcbiAgICB0aGlzLmF1dHVtbkFscGhhID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuYXV0dW1uQWxwaGEsIHRhcmdldEF1dHVtbiwgTWF0aC5taW4oMSwgZmFkZVJhdGUpKTtcbiAgICB0aGlzLndpbnRlckFscGhhID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMud2ludGVyQWxwaGEsIHRhcmdldFdpbnRlciwgTWF0aC5taW4oMSwgZmFkZVJhdGUpKTtcblxuICAgIHRoaXMuYmdTcHJpbmcuc2V0QWxwaGEoMSk7IC8vIEJhc2UgYWx3YXlzIG9wYXF1ZSBiZWhpbmQgZmFkZXNcbiAgICB0aGlzLmJnQXV0dW1uLnNldEFscGhhKHRoaXMuYXV0dW1uQWxwaGEpO1xuICAgIHRoaXMuYmdXaW50ZXIuc2V0QWxwaGEodGhpcy53aW50ZXJBbHBoYSk7XG5cbiAgICAvLyAyLiBVcGRhdGUgbWVhZG93IHpvbmUgdmlzdWFscyAoZm9yYWdlIHZpdGFsaXR5LCBibG9ja2FkZXMsIGJhZGdlcylcbiAgICB0aGlzLnVwZGF0ZVpvbmVWaXN1YWxzKGR0KTtcblxuICAgIC8vIDMuIFN5bmMgdmlzaWJsZSBhbmltYWwgc3ByaXRlcyB0byBsaXZlIGVjb2xvZ2ljYWwgY291bnRzICYgc3RlZXIgdGhlbVxuICAgIHRoaXMuc3luY0FuaW1hbENvdW50cygpO1xuICAgIHRoaXMudXBkYXRlQW5pbWFscyhkdCk7XG5cbiAgICAvLyA0LiBEcmF3IHdpbnRlciBzbm93IHRyYWNrcyAmIHNlYXNvbmFsIHdlYXRoZXIgcGFydGljbGVzXG4gICAgdGhpcy51cGRhdGVTbm93VHJhY2tzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVdlYXRoZXIoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVab25lVmlzdWFscyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIGNvbnN0IHpvbmVzID0gdGhpcy5zaW0uem9uZXM7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuem9uZVZpc3VhbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuem9uZVZpc3VhbHNbaV07XG4gICAgICBjb25zdCB6ID0gem9uZXNbaV07XG4gICAgICBpZiAoIXopIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBmb3JhZ2VSYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHouZm9yYWdlIC8gMTAwLCAwLCAxKTtcblxuICAgICAgLy8gU2NhbGUgJiB0aW50IGZvcmFnZSBwYXRjaGVzIHRvIHZpc3VhbGx5IGNvbW11bmljYXRlIG1lYWRvdyBoZWFsdGhcbiAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgdmlzLmZvcmFnZVNwcml0ZXMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3Qgc3AgPSB2aXMuZm9yYWdlU3ByaXRlc1tqXTtcbiAgICAgICAgY29uc3QgYmFzZVNjYWxlID0gaiA9PT0gMCA/IDAuMzQgOiBqID09PSAxID8gMC4zMCA6IDAuMzY7XG4gICAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gYmFzZVNjYWxlICogKDAuMzUgKyAwLjcyICogZm9yYWdlUmF0aW8pO1xuICAgICAgICBzcC5zZXRTY2FsZShQaGFzZXIuTWF0aC5MaW5lYXIoc3Auc2NhbGVYLCB0YXJnZXRTY2FsZSwgTWF0aC5taW4oMSwgZHQgKiA0KSkpO1xuXG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRTZWFzb24gPT09ICd3aW50ZXInKSB7XG4gICAgICAgICAgc3Auc2V0QWxwaGEoMC4xNCAqIGZvcmFnZVJhdGlvKTtcbiAgICAgICAgICBzcC5zZXRUaW50KHouYmFya0RhbWFnZSA+IDAuMjUgPyAweDhhNmQ1MiA6IDB4ZGJlYWYyKTtcbiAgICAgICAgfSBlbHNlIGlmICh6LmJsaWdodGVkKSB7XG4gICAgICAgICAgc3Auc2V0QWxwaGEoMC43NSk7XG4gICAgICAgICAgc3Auc2V0VGludCgweGI1OWI1Yyk7XG4gICAgICAgIH0gZWxzZSBpZiAoZm9yYWdlUmF0aW8gPCAwLjM4KSB7XG4gICAgICAgICAgc3Auc2V0QWxwaGEoMC43KTtcbiAgICAgICAgICBzcC5zZXRUaW50KDB4Yjg4YjRhKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmN1cnJlbnRTZWFzb24gPT09ICdhdXR1bW4nKSB7XG4gICAgICAgICAgc3Auc2V0QWxwaGEoMC44NCk7XG4gICAgICAgICAgc3Auc2V0VGludCgweGUzYjY2Mik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3Auc2V0QWxwaGEoMC45Mik7XG4gICAgICAgICAgc3AuY2xlYXJUaW50KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQmxvY2thZGUgc21vb3RoIHBvcC1pblxuICAgICAgY29uc3QgdGFyZ2V0QmxvY2tBbHBoYSA9IHouYmxvY2thZGVkID8gMC45NCA6IDA7XG4gICAgICB2aXMuYmxvY2thZGVTcHJpdGUuc2V0QWxwaGEoXG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih2aXMuYmxvY2thZGVTcHJpdGUuYWxwaGEsIHRhcmdldEJsb2NrQWxwaGEsIE1hdGgubWluKDEsIGR0ICogOCkpXG4gICAgICApO1xuXG4gICAgICAvLyBTdWJ0bGUgbWVhZG93IGJvdW5kYXJ5IHJpbmcgd2hlbiBibG9ja2FkZWQgb3Igc3RyZXNzZWRcbiAgICAgIHZpcy5yaW5nR2Z4LmNsZWFyKCk7XG4gICAgICBpZiAoei5ibG9ja2FkZWQpIHtcbiAgICAgICAgdmlzLnJpbmdHZngubGluZVN0eWxlKDQsIDB4MjQ0NTM0LCAwLjU1KTtcbiAgICAgICAgdmlzLnJpbmdHZnguc3Ryb2tlQ2lyY2xlKHZpcy54LCB2aXMueSwgMTAyKTtcbiAgICAgIH0gZWxzZSBpZiAoei5mb3JhZ2UgPCAzNSkge1xuICAgICAgICB2aXMucmluZ0dmeC5saW5lU3R5bGUoNCwgMHhhODMyMmQsIDAuNTIpO1xuICAgICAgICB2aXMucmluZ0dmeC5zdHJva2VDaXJjbGUodmlzLngsIHZpcy55LCA5Nik7XG4gICAgICB9IGVsc2UgaWYgKHouYmxpZ2h0ZWQpIHtcbiAgICAgICAgdmlzLnJpbmdHZngubGluZVN0eWxlKDMsIDB4YjU2YzI0LCAwLjUpO1xuICAgICAgICB2aXMucmluZ0dmeC5zdHJva2VDaXJjbGUodmlzLngsIHZpcy55LCA5Nik7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSBkaWVnZXRpYyBtZWFkb3cgdGFnXG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHouZm9yYWdlKTtcbiAgICAgIGNvbnN0IHN0YXR1c1N1ZmZpeCA9IHouYmxvY2thZGVkID8gJyBcdTIwMjIgUFJPVEVDVEVEJyA6IHouYmxpZ2h0ZWQgPyAnIFx1MjAyMiBCTElHSFQnIDogei5mb3JhZ2UgPCAzNSA/ICcgXHUyMDIyIExPVycgOiAnJztcbiAgICAgIHZpcy5zdWJUZXh0LnNldFRleHQoYEZvcmFnZSAke3BjdH0lJHtzdGF0dXNTdWZmaXh9YCk7XG4gICAgICB2aXMuc3ViVGV4dC5zZXRDb2xvcihcbiAgICAgICAgei5ibG9ja2FkZWQgPyAnIzI0NDUzNCcgOiB6LmZvcmFnZSA8IDM1ID8gJyNhODMyMmQnIDogei5ibGlnaHRlZCA/ICcjOWU1YzE2JyA6ICcjMmQ2MTM4J1xuICAgICAgKTtcblxuICAgICAgY29uc3QgcGlsbFcgPSBNYXRoLm1heCgxNTgsIHZpcy5zdWJUZXh0LndpZHRoICsgMjYpO1xuICAgICAgY29uc3QgcGlsbEggPSA1MDtcbiAgICAgIHZpcy5sYWJlbEJnLmNsZWFyKCk7XG4gICAgICB2aXMubGFiZWxCZy5maWxsU3R5bGUoMHhmNGVlZGYsIDAuOSk7XG4gICAgICB2aXMubGFiZWxCZy5maWxsUm91bmRlZFJlY3QoLXBpbGxXIC8gMiwgLXBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCAxMCk7XG4gICAgICB2aXMubGFiZWxCZy5saW5lU3R5bGUoMi41LCB6LmJsb2NrYWRlZCA/IDB4MjQ0NTM0IDogei5mb3JhZ2UgPCAzNSA/IDB4YTgzMjJkIDogMHg4YzY1MjMsIDAuOCk7XG4gICAgICB2aXMubGFiZWxCZy5zdHJva2VSb3VuZGVkUmVjdCgtcGlsbFcgLyAyLCAtcGlsbEggLyAyLCBwaWxsVywgcGlsbEgsIDEwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNBbmltYWxDb3VudHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIC8vIE1hcCBjb250aW51b3VzIGVjb2xvZ2ljYWwgcG9wdWxhdGlvbnMgdG8gcmVhZGFibGUgdG9wLWRvd24gd2lsZGxpZmUgc3ByaXRlc1xuICAgIGNvbnN0IGRlc2lyZWRXb2x2ZXMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxNiwgTWF0aC5yb3VuZCh0aGlzLnNpbS53b2x2ZXMgLyAyLjIpKSk7XG4gICAgY29uc3QgZGVzaXJlZERlZXIgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigzMCwgTWF0aC5yb3VuZCh0aGlzLnNpbS5kZWVyIC8gNi41KSkpO1xuXG4gICAgd2hpbGUgKHRoaXMud29sdmVzLmxlbmd0aCA8IGRlc2lyZWRXb2x2ZXMpIHtcbiAgICAgIHRoaXMud29sdmVzLnB1c2godGhpcy5zcGF3bkFuaW1hbCgnd29sZicpKTtcbiAgICB9XG4gICAgd2hpbGUgKHRoaXMud29sdmVzLmxlbmd0aCA+IGRlc2lyZWRXb2x2ZXMpIHtcbiAgICAgIGNvbnN0IHJlbW92ZWQgPSB0aGlzLndvbHZlcy5wb3AoKTtcbiAgICAgIHJlbW92ZWQ/LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgd2hpbGUgKHRoaXMuZGVlci5sZW5ndGggPCBkZXNpcmVkRGVlcikge1xuICAgICAgdGhpcy5kZWVyLnB1c2godGhpcy5zcGF3bkFuaW1hbCgnZGVlcicpKTtcbiAgICB9XG4gICAgd2hpbGUgKHRoaXMuZGVlci5sZW5ndGggPiBkZXNpcmVkRGVlcikge1xuICAgICAgY29uc3QgcmVtb3ZlZCA9IHRoaXMuZGVlci5wb3AoKTtcbiAgICAgIHJlbW92ZWQ/LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkFuaW1hbChzcGVjaWVzOiAnd29sZicgfCAnZGVlcicpOiBBbmltYWxBZ2VudCB7XG4gICAgY29uc3Qgem9uZXMgPSB0aGlzLnNpbS56b25lcztcbiAgICBjb25zdCB6SWR4ID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogem9uZXMubGVuZ3RoKTtcbiAgICBjb25zdCB6ID0gem9uZXNbeklkeF07XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3QgcmFkaXVzID0gMzUgKyBNYXRoLnJhbmRvbSgpICogOTU7XG4gICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkNsYW1wKHoubnggKiBXT1JMRF9XICsgTWF0aC5jb3MoYW5nbGUpICogcmFkaXVzLCAyMjAsIFdPUkxEX1cgLSAyMjApO1xuICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5DbGFtcCh6Lm55ICogV09STERfSCArIE1hdGguc2luKGFuZ2xlKSAqIHJhZGl1cywgMTYwLCBXT1JMRF9IIC0gMTYwKTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoeCwgeSwgc3BlY2llcylcbiAgICAgIC5zZXRTY2FsZShzcGVjaWVzID09PSAnd29sZicgPyAwLjI0IDogMC4yMylcbiAgICAgIC5zZXREZXB0aChzcGVjaWVzID09PSAnd29sZicgPyAxMiA6IDEwKTtcblxuICAgIHJldHVybiB7XG4gICAgICBzcGVjaWVzLFxuICAgICAgc3ByaXRlLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogMjAsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogMjAsXG4gICAgICB0YXJnZXRab25lOiB6SWR4LFxuICAgICAgcmV0YXJnZXRUaW1lcjogMS41ICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgIHRyYWNrVGltZXI6IE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICBzdHJpZGVQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuaW1hbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHpvbmVzID0gdGhpcy5zaW0gPyB0aGlzLnNpbS56b25lcyA6IFtdO1xuICAgIGNvbnN0IHNwZWVkTXVsdCA9IHRoaXMuc2ltICYmICF0aGlzLnNpbS5wYXVzZWQgPyB0aGlzLnNpbS5zcGVlZCA6IDAuNTU7XG4gICAgY29uc3QgaXNXaW50ZXIgPSB0aGlzLmN1cnJlbnRTZWFzb24gPT09ICd3aW50ZXInO1xuXG4gICAgY29uc3Qgc3RlcEdyb3VwID0gKGdyb3VwOiBBbmltYWxBZ2VudFtdLCBiYXNlU3BlZWQ6IG51bWJlcikgPT4ge1xuICAgICAgZm9yIChjb25zdCBhIG9mIGdyb3VwKSB7XG4gICAgICAgIGEucmV0YXJnZXRUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKGEucmV0YXJnZXRUaW1lciA8PSAwICYmIHpvbmVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICBhLnJldGFyZ2V0VGltZXIgPSAyLjYgKyBNYXRoLnJhbmRvbSgpICogNC4yO1xuICAgICAgICAgIGlmIChhLnNwZWNpZXMgPT09ICdkZWVyJykge1xuICAgICAgICAgICAgLy8gRGVlciBzdHJvbmdseSBwcmVmZXIgdW4tYmxvY2thZGVkIG1lYWRvd3Mgd2l0aCBoaWdoZXIgZm9yYWdlXG4gICAgICAgICAgICBjb25zdCBjYW5kaWRhdGVzID0gem9uZXNcbiAgICAgICAgICAgICAgLm1hcCgoeiwgaWR4KSA9PiAoeyBpZHgsIHdlaWdodDogKHouYmxvY2thZGVkID8gMC4xMiA6IDEuMCkgKiAoMTUgKyB6LmZvcmFnZSkgfSkpXG4gICAgICAgICAgICAgIC5zb3J0KCh1LCB2KSA9PiB2LndlaWdodCAqIE1hdGgucmFuZG9tKCkgLSB1LndlaWdodCAqIE1hdGgucmFuZG9tKCkpO1xuICAgICAgICAgICAgYS50YXJnZXRab25lID0gY2FuZGlkYXRlc1swXS5pZHg7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIC8vIFdvbHZlcyBwYXRyb2wgYWNyb3NzIGFsbCBmb3VyIG1lYWRvdyBiYXNpbnNcbiAgICAgICAgICAgIGEudGFyZ2V0Wm9uZSA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHpvbmVzLmxlbmd0aCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgdHogPSB6b25lc1thLnRhcmdldFpvbmVdO1xuICAgICAgICBpZiAodHopIHtcbiAgICAgICAgICBjb25zdCB0eCA9IHR6Lm54ICogV09STERfVyArIE1hdGguc2luKGEuc3RyaWRlUGhhc2UgKiAwLjQpICogMTE1O1xuICAgICAgICAgIGNvbnN0IHR5ID0gdHoubnkgKiBXT1JMRF9IICsgTWF0aC5jb3MoYS5zdHJpZGVQaGFzZSAqIDAuMzUpICogODU7XG4gICAgICAgICAgY29uc3QgZHggPSB0eCAtIGEueDtcbiAgICAgICAgICBjb25zdCBkeSA9IHR5IC0gYS55O1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgICAgICBjb25zdCBkZXNpcmVkVnggPSAoZHggLyBkaXN0KSAqIGJhc2VTcGVlZCAqIHNwZWVkTXVsdDtcbiAgICAgICAgICBjb25zdCBkZXNpcmVkVnkgPSAoZHkgLyBkaXN0KSAqIGJhc2VTcGVlZCAqIHNwZWVkTXVsdDtcbiAgICAgICAgICBhLnZ4ID0gUGhhc2VyLk1hdGguTGluZWFyKGEudngsIGRlc2lyZWRWeCwgTWF0aC5taW4oMSwgZHQgKiAxLjkpKTtcbiAgICAgICAgICBhLnZ5ID0gUGhhc2VyLk1hdGguTGluZWFyKGEudnksIGRlc2lyZWRWeSwgTWF0aC5taW4oMSwgZHQgKiAxLjkpKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGEueCA9IFBoYXNlci5NYXRoLkNsYW1wKGEueCArIGEudnggKiBkdCwgMTkwLCBXT1JMRF9XIC0gMTkwKTtcbiAgICAgICAgYS55ID0gUGhhc2VyLk1hdGguQ2xhbXAoYS55ICsgYS52eSAqIGR0LCAxNDAsIFdPUkxEX0ggLSAxNDApO1xuICAgICAgICBhLnN0cmlkZVBoYXNlICs9IGR0ICogKGEuc3BlY2llcyA9PT0gJ3dvbGYnID8gNi41IDogNS4wKSAqIHNwZWVkTXVsdDtcblxuICAgICAgICBjb25zdCBoZWFkaW5nID0gTWF0aC5hdGFuMihhLnZ5LCBhLnZ4KTtcbiAgICAgICAgYS5zcHJpdGUuc2V0UG9zaXRpb24oYS54LCBhLnkpO1xuICAgICAgICBhLnNwcml0ZS5zZXRSb3RhdGlvbihoZWFkaW5nKTtcbiAgICAgICAgLy8gU3VidGxlIG9yZ2FuaWMgZ2FpdCBib2IgaW4gc2NhbGVcbiAgICAgICAgY29uc3QgYmFzZVNjYWxlID0gYS5zcGVjaWVzID09PSAnd29sZicgPyAwLjI0IDogMC4yMztcbiAgICAgICAgY29uc3QgYm9iID0gMSArIE1hdGguc2luKGEuc3RyaWRlUGhhc2UpICogMC4wNDtcbiAgICAgICAgYS5zcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlICogYm9iLCBiYXNlU2NhbGUgKiAoMiAtIGJvYikpO1xuXG4gICAgICAgIC8vIExlYXZlIHZpc2libGUgc25vdyB0cmFja3MgZHVyaW5nIFdpbnRlclxuICAgICAgICBpZiAoaXNXaW50ZXIpIHtcbiAgICAgICAgICBhLnRyYWNrVGltZXIgLT0gZHQgKiBzcGVlZE11bHQ7XG4gICAgICAgICAgaWYgKGEudHJhY2tUaW1lciA8PSAwKSB7XG4gICAgICAgICAgICBhLnRyYWNrVGltZXIgPSBhLnNwZWNpZXMgPT09ICd3b2xmJyA/IDAuMzQgOiAwLjQyO1xuICAgICAgICAgICAgdGhpcy50cmFja3MucHVzaCh7XG4gICAgICAgICAgICAgIHg6IGEueCxcbiAgICAgICAgICAgICAgeTogYS55LFxuICAgICAgICAgICAgICBhbmdsZTogaGVhZGluZyxcbiAgICAgICAgICAgICAgc3BlY2llczogYS5zcGVjaWVzLFxuICAgICAgICAgICAgICBsaWZlOiA1LjUsXG4gICAgICAgICAgICAgIG1heExpZmU6IDUuNSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgaWYgKHRoaXMudHJhY2tzLmxlbmd0aCA+IDI2MCkge1xuICAgICAgICAgICAgICB0aGlzLnRyYWNrcy5zaGlmdCgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH07XG5cbiAgICBzdGVwR3JvdXAodGhpcy5kZWVyLCAzNCk7XG4gICAgc3RlcEdyb3VwKHRoaXMud29sdmVzLCA1Mik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNub3dUcmFja3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudHJhY2tHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy50cmFja3MubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy50cmFja3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHRyID0gdGhpcy50cmFja3NbaV07XG4gICAgICB0ci5saWZlIC09IGR0O1xuICAgICAgaWYgKHRyLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnRyYWNrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgYWxwaGEgPSAodHIubGlmZSAvIHRyLm1heExpZmUpICogMC41NTtcbiAgICAgIGNvbnN0IGNvbG9yID0gdHIuc3BlY2llcyA9PT0gJ3dvbGYnID8gMHgzYjU5NzggOiAweDdkNTgzNjtcbiAgICAgIGNvbnN0IHBlcnBYID0gLU1hdGguc2luKHRyLmFuZ2xlKSAqIDQ7XG4gICAgICBjb25zdCBwZXJwWSA9IE1hdGguY29zKHRyLmFuZ2xlKSAqIDQ7XG4gICAgICB0aGlzLnRyYWNrR2Z4LmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy50cmFja0dmeC5maWxsQ2lyY2xlKHRyLnggKyBwZXJwWCwgdHIueSArIHBlcnBZLCB0ci5zcGVjaWVzID09PSAnd29sZicgPyAyLjQgOiAyLjApO1xuICAgICAgdGhpcy50cmFja0dmeC5maWxsQ2lyY2xlKHRyLnggLSBwZXJwWCwgdHIueSAtIHBlcnBZLCB0ci5zcGVjaWVzID09PSAnd29sZicgPyAyLjQgOiAyLjApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2VhdGhlcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53ZWF0aGVyR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgaXNXaW50ZXIgPSB0aGlzLmN1cnJlbnRTZWFzb24gPT09ICd3aW50ZXInO1xuICAgIGNvbnN0IGlzQXV0dW1uID0gdGhpcy5jdXJyZW50U2Vhc29uID09PSAnYXV0dW1uJztcbiAgICBjb25zdCBpc0JsaXp6YXJkID0gQm9vbGVhbihpc1dpbnRlciAmJiB0aGlzLnNpbT8uYWN0aXZlRXZlbnQ/LmlzQmxpenphcmQpO1xuXG4gICAgY29uc3QgYWN0aXZlQ291bnQgPSBpc0JsaXp6YXJkID8gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDogaXNXaW50ZXIgPyA2OCA6IGlzQXV0dW1uID8gMzQgOiAyNDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYWN0aXZlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5waGFzZSArPSBkdCAqIDIuMjtcbiAgICAgIGNvbnN0IHdpbmRYID0gaXNCbGl6emFyZCA/IC0yNDAgOiBpc1dpbnRlciA/IC00MiA6IGlzQXV0dW1uID8gLTI4IDogMTQ7XG4gICAgICBjb25zdCBmYWxsWSA9IGlzQmxpenphcmQgPyAxNzAgOiBpc1dpbnRlciA/IDc4IDogaXNBdXR1bW4gPyA0NiA6IDIyO1xuXG4gICAgICBwLnggKz0gKHdpbmRYICsgTWF0aC5zaW4ocC5waGFzZSkgKiAxOCkgKiBkdDtcbiAgICAgIHAueSArPSAoZmFsbFkgKyBwLnZ5ICogMC4zKSAqIGR0O1xuXG4gICAgICBpZiAocC54IDwgLTIwKSBwLnggPSBXT1JMRF9XICsgMjA7XG4gICAgICBpZiAocC54ID4gV09STERfVyArIDIwKSBwLnggPSAtMjA7XG4gICAgICBpZiAocC55ID4gV09STERfSCArIDIwKSB7XG4gICAgICAgIHAueSA9IC0yMDtcbiAgICAgICAgcC54ID0gTWF0aC5yYW5kb20oKSAqIFdPUkxEX1c7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc1dpbnRlcikge1xuICAgICAgICB0aGlzLndlYXRoZXJHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCBpc0JsaXp6YXJkID8gcC5hbHBoYSAqIDAuOTUgOiBwLmFscGhhICogMC43OCk7XG4gICAgICAgIGlmIChpc0JsaXp6YXJkKSB7XG4gICAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxFbGxpcHNlKHAueCwgcC55LCBwLnNpemUgKiAyLjYsIHAuc2l6ZSAqIDAuODUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGlzQXV0dW1uKSB7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoaSAlIDIgPT09IDAgPyAweGQ5OGEyYiA6IDB4YjU1MzI0LCBwLmFscGhhICogMC43NSk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsRWxsaXBzZShwLngsIHAueSwgcC5zaXplICogMS45LCBwLnNpemUgKiAwLjkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU3ByaW5nIGFscGluZSBwb2xsZW4gLyB3aGl0ZS1nb2xkIHdpbGRmbG93ZXIgcGV0YWxzXG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoaSAlIDIgPT09IDAgPyAweGZmZjhkNiA6IDB4ZTRmNWNmLCBwLmFscGhhICogMC41NSk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiAwLjgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbnNlcnZhdGlvblBlcmssXG4gIEN1bGxMZXZlbCxcbiAgR2FtZVNjcmVlbixcbiAgSGlzdG9yeVBvaW50LFxuICBNZWFkb3dab25lLFxuICBTZWFzb25hbEV2ZW50LFxuICBTZWFzb25OYW1lLFxuICBTaW1TbmFwc2hvdCxcbiAgV2ludGVyUmVwb3J0LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTRUFTT05fT1JERVI6IFNlYXNvbk5hbWVbXSA9IFsnc3ByaW5nJywgJ2F1dHVtbicsICd3aW50ZXInXTtcbmV4cG9ydCBjb25zdCBTRUFTT05fRFVSQVRJT05fU0VDID0gMTEuNTsgLy8gU2Vjb25kcyBwZXIgc2Vhc29uIGF0IDF4IHNwZWVkXG5leHBvcnQgY29uc3QgVE9UQUxfV0lOVEVSUyA9IDEwO1xuXG5jb25zdCBQRVJLX1BPT0w6IENvbnNlcnZhdGlvblBlcmtbXSA9IFtcbiAge1xuICAgIGlkOiAnd2lsbG93X3Jlc3RvcmF0aW9uJyxcbiAgICBuYW1lOiAnUmlwYXJpYW4gV2lsbG93IFJlc3RvcmF0aW9uJyxcbiAgICBzdW1tYXJ5OiAnKzE2JSBhbHBpbmUgZm9yYWdlIHJlZ3Jvd3RoIGR1cmluZyBTcHJpbmcgYW5kIEF1dHVtbi4nLFxuICAgIGZvcmFnZVJlZ2VuQm9udXM6IDAuMTYsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Nub3dfdGVsZW1ldHJ5JyxcbiAgICBuYW1lOiAnU25vdy1UcmFjayBUZWxlbWV0cnknLFxuICAgIHN1bW1hcnk6ICcrMSBtYXhpbXVtIGFjdGl2ZSBtaWdyYXRpb24gYmxvY2thZGUgKHVwIHRvIDMgbWVhZG93cykuJyxcbiAgICBleHRyYUJsb2NrYWRlOiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiYXJrX2d1YXJkcycsXG4gICAgbmFtZTogJ1NhcGxpbmcgQmFyayBHdWFyZHMnLFxuICAgIHN1bW1hcnk6ICctNDUlIHdpbnRlciBiYXJrLXN0cmlwcGluZyBkYW1hZ2Ugd2hlbiBkZWVyIG92ZXJncmF6ZS4nLFxuICAgIGJhcmtSZXNpc3RhbmNlOiAwLjQ1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd3b2xmX2NvcnJpZG9ycycsXG4gICAgbmFtZTogJ1JpZGdlIFBhY2sgQ29ycmlkb3JzJyxcbiAgICBzdW1tYXJ5OiAnU3RhYmlsaXplcyB3b2xmIHdpbnRlciBzdXJ2aXZhbCAoLTIyJSBzdGFydmF0aW9uIGxvc3MpLicsXG4gICAgd29sZldpbnRlclN1cnZpdmFsOiAwLjIyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyb3RhdGlvbmFsX2dyYXppbmcnLFxuICAgIG5hbWU6ICdSb3RhdGlvbmFsIEdyYXppbmcgUGxhbicsXG4gICAgc3VtbWFyeTogJysxNSUgbWVhZG93IGNhcnJ5aW5nIGNhcGFjaXR5IChLKSBhY3Jvc3MgYWxsIGZvdXIgem9uZXMuJyxcbiAgICBjYXJyeWluZ0NhcGFjaXR5Qm9udXM6IDAuMTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dpbmRicmVha19zaGVsdGVycycsXG4gICAgbmFtZTogJ1N1YmFscGluZSBXaW5kYnJlYWtzJyxcbiAgICBzdW1tYXJ5OiAnU29mdGVucyBibGl6emFyZCB3aW50ZXIgbW9ydGFsaXR5IGZvciBkZWVyIGJ5IDIwJS4nLFxuICAgIGRlZXJXaW50ZXJSZXNpbGllbmNlOiAwLjIsXG4gIH0sXG5dO1xuXG5jb25zdCBTRUFTT05BTF9FVkVOVFM6IFNlYXNvbmFsRXZlbnRbXSA9IFtcbiAge1xuICAgIGlkOiAnc2V2ZXJlX2JsaXp6YXJkJyxcbiAgICB0aXRsZTogJ1NldmVyZSBBbHBpbmUgQmxpenphcmQnLFxuICAgIGRlc2NyaXB0aW9uOiAnRGVlcCBzbm93cGFjayBidXJpZXMgZm9yYWdlIGFuZCBpbmNyZWFzZXMgd2ludGVyIG1vcnRhbGl0eSBhY3Jvc3MgZXhwb3NlZCByaWRnZXMuJyxcbiAgICBzZXZlcml0eTogJ2RhbmdlcicsXG4gICAgd2ludGVyU2V2ZXJpdHlNdWx0OiAxLjQ1LFxuICAgIGlzQmxpenphcmQ6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZvcmFnZV9ibGlnaHQnLFxuICAgIHRpdGxlOiAnQWxwaW5lIFNlZGdlIEJsaWdodCcsXG4gICAgZGVzY3JpcHRpb246ICdGdW5nYWwgYmxpZ2h0IHNsb3dzIGZvcmFnZSByZWdlbmVyYXRpb24gaW4gb25lIG1lYWRvdyB6b25lIHRoaXMgeWVhci4nLFxuICAgIHNldmVyaXR5OiAnd2FybmluZycsXG4gICAgZm9yYWdlUmVnZW5NdWx0OiAwLjcyLFxuICAgIGJsaWdodFpvbmVJbmRleDogMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGVlcl9taWdyYXRpb24nLFxuICAgIHRpdGxlOiAnU3VycHJpc2UgRGVlciBNaWdyYXRpb24nLFxuICAgIGRlc2NyaXB0aW9uOiAnTmVpZ2hib3JpbmcgdmFsbGV5IHNub3cgcHVzaGVzICszMiBkZWVyIGludG8geW91ciBtZWFkb3dzLiBXYXRjaCBmb3JhZ2UgbGV2ZWxzIScsXG4gICAgc2V2ZXJpdHk6ICd3YXJuaW5nJyxcbiAgICBkZWVySW5mbHV4OiAzMixcbiAgfSxcbiAge1xuICAgIGlkOiAncHJlZGF0b3JfaWxsbmVzcycsXG4gICAgdGl0bGU6ICdQYWNrIERpc3RlbXBlciBPdXRicmVhaycsXG4gICAgZGVzY3JpcHRpb246ICdJbGxuZXNzIHdlYWtlbnMgdGhlIHdvbGYgcGFja3MsIGVsZXZhdGluZyB3b2xmIG1vcnRhbGl0eSB0aGlzIHllYXIuJyxcbiAgICBzZXZlcml0eTogJ2RhbmdlcicsXG4gICAgd29sZk1vcnRhbGl0eU11bHQ6IDEuNTUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Vhcmx5X3RoYXcnLFxuICAgIHRpdGxlOiAnTHVzaCBTcHJpbmcgU25vd21lbHQnLFxuICAgIGRlc2NyaXB0aW9uOiAnQWJ1bmRhbnQgc25vd21lbHQgc3VwZXJjaGFyZ2VzIGFscGluZSB3aWxkZmxvd2VycyAoKzI1JSBmb3JhZ2UgcmVncm93dGgpLicsXG4gICAgc2V2ZXJpdHk6ICdpbmZvJyxcbiAgICBmb3JhZ2VSZWdlbk11bHQ6IDEuMjUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dvbGZfZGlzcGVyc2FsJyxcbiAgICB0aXRsZTogJ1JpZGdlIFdvbGYgRGlzcGVyc2FsJyxcbiAgICBkZXNjcmlwdGlvbjogJ0Egcm9hbWluZyBwYWNrIG9mICs1IHdvbHZlcyBjcm9zc2VzIHRoZSBoaWdoIHBhc3MgaW50byB0aGUgdmFsbGV5LicsXG4gICAgc2V2ZXJpdHk6ICdpbmZvJyxcbiAgICB3b2xmSW5mbHV4OiA1LFxuICB9LFxuXTtcblxuZnVuY3Rpb24gY3JlYXRlSW5pdGlhbFpvbmVzKCk6IE1lYWRvd1pvbmVbXSB7XG4gIHJldHVybiBbXG4gICAgeyBpZDogJ25vcnRoX2Jhc2luJywgbmFtZTogJ05vcnRoIEJhc2luJywgbng6IDAuMzAsIG55OiAwLjMwLCBmb3JhZ2U6IDgwLCBibG9ja2FkZWQ6IGZhbHNlLCBibGlnaHRlZDogZmFsc2UsIGJhcmtEYW1hZ2U6IDAgfSxcbiAgICB7IGlkOiAnZWFzdF9iZW5jaCcsIG5hbWU6ICdFYXN0IEJlbmNoJywgbng6IDAuNjksIG55OiAwLjMwLCBmb3JhZ2U6IDc2LCBibG9ja2FkZWQ6IGZhbHNlLCBibGlnaHRlZDogZmFsc2UsIGJhcmtEYW1hZ2U6IDAgfSxcbiAgICB7IGlkOiAnd2VzdF9nbGFkZScsIG5hbWU6ICdXZXN0IEdsYWRlJywgbng6IDAuMzMsIG55OiAwLjYwLCBmb3JhZ2U6IDc4LCBibG9ja2FkZWQ6IGZhbHNlLCBibGlnaHRlZDogZmFsc2UsIGJhcmtEYW1hZ2U6IDAgfSxcbiAgICB7IGlkOiAnc291dGhfZmxhdHMnLCBuYW1lOiAnU291dGggRmxhdHMnLCBueDogMC42Nywgbnk6IDAuNjAsIGZvcmFnZTogODIsIGJsb2NrYWRlZDogZmFsc2UsIGJsaWdodGVkOiBmYWxzZSwgYmFya0RhbWFnZTogMCB9LFxuICBdO1xufVxuXG5leHBvcnQgY2xhc3MgRWNvbG9neVNpbSBleHRlbmRzIEV2ZW50RW1pdHRlciB7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgd2ludGVyID0gMTtcbiAgcHVibGljIHNlYXNvbkluZGV4ID0gMDsgLy8gMDogc3ByaW5nLCAxOiBhdXR1bW4sIDI6IHdpbnRlclxuICBwdWJsaWMgc2Vhc29uUHJvZ3Jlc3MgPSAwOyAvLyAwLi4xXG5cbiAgLy8gQ29udGludW91cyBwb3B1bGF0aW9ucyBmb3Igc21vb3RoIExvdGthLVZvbHRlcnJhIGludGVncmF0aW9uXG4gIHB1YmxpYyB3b2x2ZXMgPSAxODtcbiAgcHVibGljIGRlZXIgPSAxMjg7XG4gIHB1YmxpYyB6b25lczogTWVhZG93Wm9uZVtdID0gY3JlYXRlSW5pdGlhbFpvbmVzKCk7XG5cbiAgcHVibGljIHdvbGZDdWxsOiBDdWxsTGV2ZWwgPSAwO1xuICBwdWJsaWMgZGVlckN1bGw6IEN1bGxMZXZlbCA9IDA7XG4gIHB1YmxpYyBwZXJrczogQ29uc2VydmF0aW9uUGVya1tdID0gW107XG4gIHB1YmxpYyBhY3RpdmVFdmVudDogU2Vhc29uYWxFdmVudCB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgYmFya1N0cmlwcGluZyA9IGZhbHNlO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG4gIHB1YmxpYyBzcGVlZDogMSB8IDIgPSAxO1xuXG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBiZXN0V2ludGVycyA9IDA7XG4gIHB1YmxpYyBjb2xsYXBzZVJlYXNvbjogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBsYXN0UmVwb3J0OiBXaW50ZXJSZXBvcnQgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGhpc3Rvcnk6IEhpc3RvcnlQb2ludFtdID0gW107XG5cbiAgcHJpdmF0ZSB3aW50ZXJTdGFydFRvdGFsUG9wID0gMTQ2O1xuICBwcml2YXRlIGJhcmtTdHJpcHBpbmdUaGlzV2ludGVyID0gZmFsc2U7XG4gIHByaXZhdGUgY3VsbEFwcGxpZWRUaGlzWWVhciA9IGZhbHNlO1xuICBwcml2YXRlIGhpc3RvcnlTYW1wbGVBY2N1bSA9IDA7XG4gIHByaXZhdGUgcm5nU3RhdGUgPSAxODEyMDI2O1xuXG4gIGNvbnN0cnVjdG9yKGJlc3RXaW50ZXJzID0gMCkge1xuICAgIHN1cGVyKCk7XG4gICAgdGhpcy5iZXN0V2ludGVycyA9IGJlc3RXaW50ZXJzO1xuICAgIHRoaXMucmVjb3JkSGlzdG9yeVBvaW50KCk7XG4gIH1cblxuICBwcml2YXRlIG5leHRSYW5kKCk6IG51bWJlciB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBMZWhtZXIgUFJORyBmb3IgcmVwcm9kdWNpYmxlIHBsYXl0ZXN0aW5nXG4gICAgdGhpcy5ybmdTdGF0ZSA9ICh0aGlzLnJuZ1N0YXRlICogNDgyNzEpICUgMjE0NzQ4MzY0NztcbiAgICByZXR1cm4gKHRoaXMucm5nU3RhdGUgLSAxKSAvIDIxNDc0ODM2NDY7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHNlYXNvbigpOiBTZWFzb25OYW1lIHtcbiAgICByZXR1cm4gU0VBU09OX09SREVSW3RoaXMuc2Vhc29uSW5kZXhdO1xuICB9XG5cbiAgcHVibGljIGdldCBtZWFuRm9yYWdlKCk6IG51bWJlciB7XG4gICAgY29uc3Qgc3VtID0gdGhpcy56b25lcy5yZWR1Y2UoKGFjYywgeikgPT4gYWNjICsgei5mb3JhZ2UsIDApO1xuICAgIHJldHVybiBzdW0gLyB0aGlzLnpvbmVzLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgbWF4QmxvY2thZGVzKCk6IG51bWJlciB7XG4gICAgY29uc3QgZXh0cmEgPSB0aGlzLnBlcmtzLnJlZHVjZSgoYWNjLCBwKSA9PiBhY2MgKyAocC5leHRyYUJsb2NrYWRlID8/IDApLCAwKTtcbiAgICByZXR1cm4gTWF0aC5taW4oMywgMiArIGV4dHJhKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgYWN0aXZlQmxvY2thZGVzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuem9uZXMuZmlsdGVyKCh6KSA9PiB6LmJsb2NrYWRlZCkubGVuZ3RoO1xuICB9XG5cbiAgcHVibGljIGdldCBjYXJyeWluZ0NhcGFjaXR5KCk6IG51bWJlciB7XG4gICAgY29uc3Qga0JvbnVzID0gMSArIHRoaXMucGVya3MucmVkdWNlKChhY2MsIHApID0+IGFjYyArIChwLmNhcnJ5aW5nQ2FwYWNpdHlCb251cyA/PyAwKSwgMCk7XG4gICAgLy8gQmFzZSBjYXJyeWluZyBjYXBhY2l0eSBLIHNjYWxlcyBsaW5lYXJseSB3aXRoIG1lYW4gbWVhZG93IGZvcmFnZSAoMC4uMTAwJSlcbiAgICByZXR1cm4gTWF0aC5tYXgoMjUsICh0aGlzLm1lYW5Gb3JhZ2UgLyAxMDApICogMjMwICoga0JvbnVzKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChzdGFydFBsYXlpbmcgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gc3RhcnRQbGF5aW5nID8gJ3BsYXlpbmcnIDogJ3RpdGxlJztcbiAgICB0aGlzLndpbnRlciA9IDE7XG4gICAgdGhpcy5zZWFzb25JbmRleCA9IDA7XG4gICAgdGhpcy5zZWFzb25Qcm9ncmVzcyA9IDA7XG4gICAgdGhpcy53b2x2ZXMgPSAxODtcbiAgICB0aGlzLmRlZXIgPSAxMjg7XG4gICAgdGhpcy56b25lcyA9IGNyZWF0ZUluaXRpYWxab25lcygpO1xuICAgIHRoaXMud29sZkN1bGwgPSAwO1xuICAgIHRoaXMuZGVlckN1bGwgPSAwO1xuICAgIHRoaXMucGVya3MgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUV2ZW50ID0ge1xuICAgICAgaWQ6ICdzcHJpbmdfb3BlbmluZycsXG4gICAgICB0aXRsZTogJ1llYXIgMSBTcHJpbmcgU3VydmV5JyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnU25vdy10cmFjayBjb3VudHMgbG9vayBiYWxhbmNlZC4gUHJvdGVjdCB2dWxuZXJhYmxlIG1lYWRvd3MgYW5kIGFkanVzdCBjdWxscyBiZWZvcmUgd2ludGVyLicsXG4gICAgICBzZXZlcml0eTogJ2luZm8nLFxuICAgIH07XG4gICAgdGhpcy5iYXJrU3RyaXBwaW5nID0gZmFsc2U7XG4gICAgdGhpcy5iYXJrU3RyaXBwaW5nVGhpc1dpbnRlciA9IGZhbHNlO1xuICAgIHRoaXMuY3VsbEFwcGxpZWRUaGlzWWVhciA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zcGVlZCA9IDE7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5jb2xsYXBzZVJlYXNvbiA9IG51bGw7XG4gICAgdGhpcy5sYXN0UmVwb3J0ID0gbnVsbDtcbiAgICB0aGlzLmhpc3RvcnkgPSBbXTtcbiAgICB0aGlzLmhpc3RvcnlTYW1wbGVBY2N1bSA9IDA7XG4gICAgdGhpcy5ybmdTdGF0ZSA9IDE4MTIwMjY7XG4gICAgdGhpcy53aW50ZXJTdGFydFRvdGFsUG9wID0gdGhpcy53b2x2ZXMgKyB0aGlzLmRlZXI7XG4gICAgdGhpcy5yZWNvcmRIaXN0b3J5UG9pbnQoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICB0aGlzLmVtaXQoJ3NlYXNvbi1jaGFuZ2VkJywgdGhpcy5zZWFzb24sIHRoaXMud2ludGVyKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlc2V0KHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRDdWxsKHNwZWNpZXM6ICd3b2xmJyB8ICdkZWVyJywgbGV2ZWw6IEN1bGxMZXZlbCk6IHZvaWQge1xuICAgIGlmIChzcGVjaWVzID09PSAnd29sZicpIHRoaXMud29sZkN1bGwgPSBsZXZlbDtcbiAgICBlbHNlIHRoaXMuZGVlckN1bGwgPSBsZXZlbDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVCbG9ja2FkZSh6b25lSW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHogPSB0aGlzLnpvbmVzW3pvbmVJbmRleF07XG4gICAgaWYgKCF6KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHouYmxvY2thZGVkKSB7XG4gICAgICB6LmJsb2NrYWRlZCA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVCbG9ja2FkZXMgPj0gdGhpcy5tYXhCbG9ja2FkZXMpIHtcbiAgICAgICAgLy8gUm90YXRlIG9sZGVzdCBibG9ja2FkZWQgem9uZSBvZmYgc28gdGFwcGluZyBhbHdheXMgZmVlbHMgcmVzcG9uc2l2ZVxuICAgICAgICBjb25zdCBmaXJzdEFjdGl2ZSA9IHRoaXMuem9uZXMuZmluZCgoaXRlbSkgPT4gaXRlbS5ibG9ja2FkZWQpO1xuICAgICAgICBpZiAoZmlyc3RBY3RpdmUpIGZpcnN0QWN0aXZlLmJsb2NrYWRlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgICAgei5ibG9ja2FkZWQgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ2Jsb2NrYWRlLWNoYW5nZWQnLCB6b25lSW5kZXgsIHouYmxvY2thZGVkKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICByZXR1cm4gei5ibG9ja2FkZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUGF1c2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnBhdXNlZCA9ICF0aGlzLnBhdXNlZDtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVTcGVlZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWVkID0gdGhpcy5zcGVlZCA9PT0gMSA/IDIgOiAxO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgLyoqIEFkdmFuY2UgZGlyZWN0bHkgdG8gdGhlIGVuZCBvZiB0aGUgY3VycmVudCBzZWFzb24gKHJ1bm5pbmcgdGhlIGVjb2xvZ2ljYWwgbWF0aCBzbW9vdGhseSBpbiBzdWJzdGVwcykgKi9cbiAgcHVibGljIHNraXBDdXJyZW50U2Vhc29uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcmVtYWluaW5nU2VjID0gTWF0aC5tYXgoMC4xLCAoMSAtIHRoaXMuc2Vhc29uUHJvZ3Jlc3MpICogU0VBU09OX0RVUkFUSU9OX1NFQyArIDAuMDUpO1xuICAgIGNvbnN0IHN0ZXAgPSAwLjI1O1xuICAgIGxldCBsZWZ0ID0gcmVtYWluaW5nU2VjO1xuICAgIHdoaWxlIChsZWZ0ID4gMCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIGxlZnQpO1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCwgdHJ1ZSk7XG4gICAgICBsZWZ0IC09IGR0O1xuICAgIH1cbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBjaG9vc2VQZXJrQW5kQ29udGludWUocGVya0lkOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncmVwb3J0JykgcmV0dXJuO1xuICAgIGlmIChwZXJrSWQgJiYgdGhpcy5sYXN0UmVwb3J0KSB7XG4gICAgICBjb25zdCBjaG9zZW4gPSB0aGlzLmxhc3RSZXBvcnQucGVya0Nob2ljZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gcGVya0lkKTtcbiAgICAgIGlmIChjaG9zZW4gJiYgIXRoaXMucGVya3Muc29tZSgocCkgPT4gcC5pZCA9PT0gY2hvc2VuLmlkKSkge1xuICAgICAgICB0aGlzLnBlcmtzLnB1c2goY2hvc2VuKTtcbiAgICAgICAgdGhpcy5lbWl0KCdwZXJrLWNob3NlbicsIGNob3Nlbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMud2ludGVyID49IFRPVEFMX1dJTlRFUlMpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5iZXN0V2ludGVycyA9IE1hdGgubWF4KHRoaXMuYmVzdFdpbnRlcnMsIFRPVEFMX1dJTlRFUlMpO1xuICAgICAgdGhpcy5lbWl0KCd2aWN0b3J5JywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMud2ludGVyICs9IDE7XG4gICAgdGhpcy5zZWFzb25JbmRleCA9IDA7XG4gICAgdGhpcy5zZWFzb25Qcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5jdWxsQXBwbGllZFRoaXNZZWFyID0gZmFsc2U7XG4gICAgdGhpcy5iYXJrU3RyaXBwaW5nID0gZmFsc2U7XG4gICAgdGhpcy5iYXJrU3RyaXBwaW5nVGhpc1dpbnRlciA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuXG4gICAgdGhpcy5yb2xsWWVhcmx5RXZlbnQoKTtcbiAgICB0aGlzLmVtaXQoJ3NlYXNvbi1jaGFuZ2VkJywgdGhpcy5zZWFzb24sIHRoaXMud2ludGVyKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBzY2FsZWQgPSBNYXRoLm1pbihkdFNlY29uZHMsIDAuMjUpICogdGhpcy5zcGVlZDtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKHNjYWxlZCwgZmFsc2UpO1xuICB9XG5cbiAgLyoqIERldGVybWluaXN0aWMgc3RlcCB1c2FibGUgYnkgd2luZG93LmdhbWUuc2ltKCkgZXZlbiBpZiBwYXVzZWQgKi9cbiAgcHVibGljIHN0ZXBGb3JjZWQoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGxldCByZW1haW5pbmcgPSBkdFNlY29uZHM7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0LCB0cnVlKTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gICAgdGhpcy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIsIHNpbGVudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3Qgc2Vhc29uRnJhY3Rpb24gPSBkdCAvIFNFQVNPTl9EVVJBVElPTl9TRUM7XG4gICAgdGhpcy5zZWFzb25Qcm9ncmVzcyArPSBzZWFzb25GcmFjdGlvbjtcblxuICAgIC8vIEludGVncmF0ZSBjb3VwbGVkIExvdGthLVZvbHRlcnJhICsgQ2FycnlpbmcgQ2FwYWNpdHkgT0RFIG92ZXIgdGhpcyBmcmFjdGlvbiBvZiBhIHNlYXNvblxuICAgIHRoaXMuaW50ZWdyYXRlRWNvbG9neShzZWFzb25GcmFjdGlvbik7XG5cbiAgICAvLyBTYW1wbGUgcG9wdWxhdGlvbiB0cmVuZCBncmFwaFxuICAgIHRoaXMuaGlzdG9yeVNhbXBsZUFjY3VtICs9IHNlYXNvbkZyYWN0aW9uO1xuICAgIGlmICh0aGlzLmhpc3RvcnlTYW1wbGVBY2N1bSA+PSAwLjE4KSB7XG4gICAgICB0aGlzLmhpc3RvcnlTYW1wbGVBY2N1bSA9IDA7XG4gICAgICB0aGlzLnJlY29yZEhpc3RvcnlQb2ludCgpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGVjb2xvZ2ljYWwgY29sbGFwc2UgY29uZGl0aW9uc1xuICAgIGlmICh0aGlzLmNoZWNrQ29sbGFwc2UoKSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNlYXNvbiB0cmFuc2l0aW9uXG4gICAgaWYgKHRoaXMuc2Vhc29uUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgdGhpcy5zZWFzb25Qcm9ncmVzcyAtPSAxO1xuICAgICAgdGhpcy5hZHZhbmNlU2Vhc29uKCk7XG4gICAgfVxuXG4gICAgaWYgKCFzaWxlbnQpIHtcbiAgICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW50ZWdyYXRlRWNvbG9neShkU2Vhc29uOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzZWFzb24gPSB0aGlzLnNlYXNvbjtcbiAgICBjb25zdCBldiA9IHRoaXMuYWN0aXZlRXZlbnQ7XG5cbiAgICBjb25zdCBmb3JhZ2VQZXJrID0gMSArIHRoaXMucGVya3MucmVkdWNlKChhLCBwKSA9PiBhICsgKHAuZm9yYWdlUmVnZW5Cb251cyA/PyAwKSwgMCk7XG4gICAgY29uc3QgYmFya1Jlc2lzdCA9IDEgLSBNYXRoLm1pbigwLjc1LCB0aGlzLnBlcmtzLnJlZHVjZSgoYSwgcCkgPT4gYSArIChwLmJhcmtSZXNpc3RhbmNlID8/IDApLCAwKSk7XG4gICAgY29uc3Qgd29sZlN1cnZCb251cyA9IDEgLSBNYXRoLm1pbigwLjU1LCB0aGlzLnBlcmtzLnJlZHVjZSgoYSwgcCkgPT4gYSArIChwLndvbGZXaW50ZXJTdXJ2aXZhbCA/PyAwKSwgMCkpO1xuICAgIGNvbnN0IGRlZXJSZXNpbEJvbnVzID0gMSAtIE1hdGgubWluKDAuNSwgdGhpcy5wZXJrcy5yZWR1Y2UoKGEsIHApID0+IGEgKyAocC5kZWVyV2ludGVyUmVzaWxpZW5jZSA/PyAwKSwgMCkpO1xuXG4gICAgY29uc3QgZXZlbnRGb3JhZ2VNdWx0ID0gZXY/LmZvcmFnZVJlZ2VuTXVsdCA/PyAxO1xuICAgIGNvbnN0IGV2ZW50V29sZk1vcnQgPSBldj8ud29sZk1vcnRhbGl0eU11bHQgPz8gMTtcbiAgICBjb25zdCBldmVudFdpbnRlclNldiA9IHNlYXNvbiA9PT0gJ3dpbnRlcicgPyAoZXY/LndpbnRlclNldmVyaXR5TXVsdCA/PyAxKSA6IDE7XG5cbiAgICAvLyAxLiBVcGRhdGUgZWFjaCBtZWFkb3cgem9uZSdzIGZvcmFnZSAoQ2FycnlpbmcgQ2FwYWNpdHkgSylcbiAgICAvLyBEaXN0cmlidXRlIGRlZXIgZ3JhemluZyBwcmVzc3VyZSBhY3Jvc3Mgem9uZXM7IGJsb2NrYWRlZCB6b25lcyBkZWZsZWN0IDcyJSBvZiBncmF6aW5nXG4gICAgY29uc3Qgd2VpZ2h0cyA9IHRoaXMuem9uZXMubWFwKCh6KSA9PiB7XG4gICAgICBjb25zdCBhY2Nlc3MgPSB6LmJsb2NrYWRlZCA/IDAuMjggOiAxLjA7XG4gICAgICByZXR1cm4gYWNjZXNzICogKDAuMzUgKyAwLjY1ICogKHouZm9yYWdlIC8gMTAwKSk7XG4gICAgfSk7XG4gICAgY29uc3QgdG90YWxXZWlnaHQgPSB3ZWlnaHRzLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApIHx8IDE7XG5cbiAgICBsZXQgb3ZlcmdyYXplZFpvbmVzID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuem9uZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHogPSB0aGlzLnpvbmVzW2ldO1xuICAgICAgY29uc3QgbG9jYWxEZWVyU2hhcmUgPSB0aGlzLmRlZXIgKiAod2VpZ2h0c1tpXSAvIHRvdGFsV2VpZ2h0KTtcblxuICAgICAgLy8gTG9naXN0aWMgZm9yYWdlIHJlZ2VuZXJhdGlvbiBkdXJpbmcgU3ByaW5nIChzdHJvbmcpICYgQXV0dW1uIChtb2RlcmF0ZSksIGRvcm1hbnQgaW4gV2ludGVyXG4gICAgICBjb25zdCBiYXNlUmVnZW4gPSBzZWFzb24gPT09ICdzcHJpbmcnID8gNDIgOiBzZWFzb24gPT09ICdhdXR1bW4nID8gMjAgOiAyLjU7XG4gICAgICBjb25zdCBibGlnaHRNdWx0ID0gei5ibGlnaHRlZCA/IDAuNDUgOiAxLjA7XG4gICAgICBjb25zdCBibG9ja2FkZUJvb3N0ID0gei5ibG9ja2FkZWQgPyAxLjMyIDogMS4wO1xuICAgICAgY29uc3QgYmFya1BlbmFsdHkgPSBNYXRoLm1heCgwLjQ1LCAxIC0gei5iYXJrRGFtYWdlICogMC41NSk7XG4gICAgICBjb25zdCByZWdlbiA9IGJhc2VSZWdlbiAqIGZvcmFnZVBlcmsgKiBldmVudEZvcmFnZU11bHQgKiBibGlnaHRNdWx0ICogYmxvY2thZGVCb29zdCAqIGJhcmtQZW5hbHR5ICogKDEgLSB6LmZvcmFnZSAvIDEwNSk7XG5cbiAgICAgIC8vIEdyYXppbmcgZGVwbGV0aW9uIHByb3BvcnRpb25hbCB0byBsb2NhbCBkZWVyIGRlbnNpdHlcbiAgICAgIGNvbnN0IGdyYXplUmF0ZSA9IHNlYXNvbiA9PT0gJ3dpbnRlcicgPyAwLjQ2IDogMC4zNjtcbiAgICAgIGNvbnN0IGdyYXppbmcgPSBsb2NhbERlZXJTaGFyZSAqIGdyYXplUmF0ZTtcblxuICAgICAgLy8gV2ludGVyIGJhcmstc3RyaXBwaW5nIHdoZW4gZGVlciBjcm93ZCBhIGRlcGxldGVkIG1lYWRvdyAoPCAzNiUgZm9yYWdlKVxuICAgICAgbGV0IGJhcmtMb3NzID0gMDtcbiAgICAgIGlmIChzZWFzb24gPT09ICd3aW50ZXInICYmIHouZm9yYWdlIDwgMzYgJiYgbG9jYWxEZWVyU2hhcmUgPiAyMikge1xuICAgICAgICBvdmVyZ3JhemVkWm9uZXMrKztcbiAgICAgICAgYmFya0xvc3MgPSAobG9jYWxEZWVyU2hhcmUgLSAyMCkgKiAwLjQyICogYmFya1Jlc2lzdDtcbiAgICAgICAgei5iYXJrRGFtYWdlID0gTWF0aC5taW4oMSwgei5iYXJrRGFtYWdlICsgMC4zNSAqIGRTZWFzb24gKiBiYXJrUmVzaXN0KTtcbiAgICAgIH0gZWxzZSBpZiAoc2Vhc29uID09PSAnc3ByaW5nJykge1xuICAgICAgICB6LmJhcmtEYW1hZ2UgPSBNYXRoLm1heCgwLCB6LmJhcmtEYW1hZ2UgLSAwLjM1ICogZFNlYXNvbik7XG4gICAgICB9XG5cbiAgICAgIHouZm9yYWdlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCB6LmZvcmFnZSArIChyZWdlbiAtIGdyYXppbmcgLSBiYXJrTG9zcykgKiBkU2Vhc29uKSk7XG4gICAgfVxuXG4gICAgY29uc3Qgd2FzQmFyayA9IHRoaXMuYmFya1N0cmlwcGluZztcbiAgICB0aGlzLmJhcmtTdHJpcHBpbmcgPSBvdmVyZ3JhemVkWm9uZXMgPiAwIHx8IChzZWFzb24gPT09ICd3aW50ZXInICYmIHRoaXMubWVhbkZvcmFnZSA8IDMyICYmIHRoaXMuZGVlciA+IDEwNSk7XG4gICAgaWYgKHRoaXMuYmFya1N0cmlwcGluZykge1xuICAgICAgdGhpcy5iYXJrU3RyaXBwaW5nVGhpc1dpbnRlciA9IHRydWU7XG4gICAgICBpZiAoIXdhc0JhcmspIHtcbiAgICAgICAgdGhpcy5lbWl0KCd3YXJuaW5nJywgJ1dpbnRlciBCYXJrLVN0cmlwcGluZyEgT3ZlcmdyYXplZCBkZWVyIGFyZSBzdHJpcHBpbmcgc2FwbGluZyBiYXJrLicpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENvdXBsZWQgTG90a2EtVm9sdGVycmEgKyBMb2dpc3RpYyBDYXJyeWluZyBDYXBhY2l0eSBmb3IgRGVlciAoUHJleSkgYW5kIFdvbHZlcyAoUHJlZGF0b3JzKVxuICAgIGNvbnN0IEQgPSBNYXRoLm1heCgwLjEsIHRoaXMuZGVlcik7XG4gICAgY29uc3QgVyA9IE1hdGgubWF4KDAuMSwgdGhpcy53b2x2ZXMpO1xuICAgIGNvbnN0IEsgPSB0aGlzLmNhcnJ5aW5nQ2FwYWNpdHk7XG4gICAgY29uc3QgZm9yYWdlUmF0aW8gPSB0aGlzLm1lYW5Gb3JhZ2UgLyAxMDA7XG5cbiAgICAvLyBIb2xsaW5nIFR5cGUgSUkgZnVuY3Rpb25hbCByZXNwb25zZToga2lsbHMgcGVyIHdvbGYgcGVyIHNlYXNvblxuICAgIGNvbnN0IGF0dGFja1JhdGUgPSBzZWFzb24gPT09ICd3aW50ZXInID8gMC4wMTUgOiAwLjAxMTtcbiAgICBjb25zdCBoYW5kbGluZ1RpbWUgPSAwLjAwNTU7XG4gICAgY29uc3QgcHJlZGF0aW9uUGVyV29sZiA9IChhdHRhY2tSYXRlICogRCkgLyAoMSArIGF0dGFja1JhdGUgKiBoYW5kbGluZ1RpbWUgKiBEKTtcbiAgICBjb25zdCB0b3RhbFByZWRhdGlvbiA9IHByZWRhdGlvblBlcldvbGYgKiBXO1xuXG4gICAgLy8gRGVlciBpbnRyaW5zaWMgZ3Jvd3RoIChzcHJpbmcgZmF3bmluZywgYXV0dW1uIGJyb3dzaW5nLCB3aW50ZXIgc3RhcnZhdGlvbiBwcmVzc3VyZSlcbiAgICBsZXQgZGVlckdyb3d0aCA9IDA7XG4gICAgaWYgKHNlYXNvbiA9PT0gJ3NwcmluZycpIHtcbiAgICAgIGRlZXJHcm93dGggPSAwLjY0ICogRCAqICgxIC0gRCAvIChLICogMS4yNSkpO1xuICAgIH0gZWxzZSBpZiAoc2Vhc29uID09PSAnYXV0dW1uJykge1xuICAgICAgZGVlckdyb3d0aCA9IDAuMjggKiBEICogKDEgLSBEIC8gKEsgKiAxLjEpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV2ludGVyOiBubyBiaXJ0aHM7IHN0YXJ2YXRpb24gcmlzZXMgc2hhcnBseSB3aGVuIEQgPiBLIG9yIGZvcmFnZSA8IDM1JVxuICAgICAgY29uc3QgZm9vZERlZmljaXQgPSBNYXRoLm1heCgwLCAoRCAvIEspIC0gMC43OCk7XG4gICAgICBjb25zdCBmYW1pbmVGYWN0b3IgPSBmb3JhZ2VSYXRpbyA8IDAuMzIgPyAoMC4zMiAtIGZvcmFnZVJhdGlvKSAqIDEuNzUgOiAwO1xuICAgICAgY29uc3Qgd2ludGVyTW9ydCA9ICgwLjA3ICsgZm9vZERlZmljaXQgKiAwLjM2ICsgZmFtaW5lRmFjdG9yKSAqIGV2ZW50V2ludGVyU2V2ICogZGVlclJlc2lsQm9udXM7XG4gICAgICBkZWVyR3Jvd3RoID0gLXdpbnRlck1vcnQgKiBEO1xuICAgIH1cblxuICAgIC8vIFdvbHZlczogbnVtZXJpY2FsIHJlc3BvbnNlIGZyb20gcHJlZGF0aW9uIG1pbnVzIG5hdHVyYWwvd2ludGVyIG1vcnRhbGl0eVxuICAgIGNvbnN0IGNvbnZlcnNpb24gPSBzZWFzb24gPT09ICdzcHJpbmcnID8gMC4yMSA6IHNlYXNvbiA9PT0gJ2F1dHVtbicgPyAwLjEzIDogMC4wNztcbiAgICBjb25zdCBiYXNlV29sZk1vcnQgPSBzZWFzb24gPT09ICd3aW50ZXInID8gMC4yMiAqIGV2ZW50V2ludGVyU2V2ICogd29sZlN1cnZCb251cyA6IDAuMTI7XG4gICAgY29uc3Qgd29sZlN0YXJ2ZSA9IEQgPCA1NSA/ICgoNTUgLSBEKSAvIDU1KSAqIDAuMzQgOiAwO1xuICAgIGNvbnN0IHdvbGZHcm93dGggPSBjb252ZXJzaW9uICogdG90YWxQcmVkYXRpb24gLSAoYmFzZVdvbGZNb3J0ICogZXZlbnRXb2xmTW9ydCArIHdvbGZTdGFydmUpICogVztcblxuICAgIHRoaXMuZGVlciA9IE1hdGgubWF4KDAsIE1hdGgubWluKDM0MCwgdGhpcy5kZWVyICsgKGRlZXJHcm93dGggLSB0b3RhbFByZWRhdGlvbikgKiBkU2Vhc29uKSk7XG4gICAgdGhpcy53b2x2ZXMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig4MCwgdGhpcy53b2x2ZXMgKyB3b2xmR3Jvd3RoICogZFNlYXNvbikpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlU2Vhc29uKCk6IHZvaWQge1xuICAgIHRoaXMucmVjb3JkSGlzdG9yeVBvaW50KCk7XG5cbiAgICAvLyBBcHBseSBBdXR1bW4vV2ludGVyIHdpbGRsaWZlIG1hbmFnZW1lbnQgY3VsbHMgd2hlbiBlbnRlcmluZyBXaW50ZXJcbiAgICBpZiAodGhpcy5zZWFzb25JbmRleCA9PT0gMSAmJiAhdGhpcy5jdWxsQXBwbGllZFRoaXNZZWFyKSB7XG4gICAgICB0aGlzLmFwcGx5TWFuYWdlbWVudEN1bGxzKCk7XG4gICAgICB0aGlzLmN1bGxBcHBsaWVkVGhpc1llYXIgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlYXNvbkluZGV4IDwgMikge1xuICAgICAgdGhpcy5zZWFzb25JbmRleCArPSAxO1xuICAgICAgaWYgKHRoaXMuc2Vhc29uID09PSAnd2ludGVyJykge1xuICAgICAgICB0aGlzLndpbnRlclN0YXJ0VG90YWxQb3AgPSBNYXRoLm1heCgxLCB0aGlzLndvbHZlcyArIHRoaXMuZGVlcik7XG4gICAgICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50Py5pc0JsaXp6YXJkKSB7XG4gICAgICAgICAgdGhpcy5lbWl0KCdibGl6emFyZC1zdGFydCcpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXQoJ3NlYXNvbi1jaGFuZ2VkJywgdGhpcy5zZWFzb24sIHRoaXMud2ludGVyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRW5kIG9mIFdpbnRlciAtPiBXaW50ZXIgUmVwb3J0IENhcmRcbiAgICAgIHRoaXMuZmluaXNoV2ludGVyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseU1hbmFnZW1lbnRDdWxscygpOiB2b2lkIHtcbiAgICBjb25zdCBjdWxsRnJhY3Rpb25zOiBSZWNvcmQ8Q3VsbExldmVsLCBudW1iZXI+ID0geyAwOiAwLCAxOiAwLjE0LCAyOiAwLjI4LCAzOiAwLjQ4IH07XG4gICAgY29uc3Qgd0ZyYWMgPSBjdWxsRnJhY3Rpb25zW3RoaXMud29sZkN1bGxdO1xuICAgIGNvbnN0IGRGcmFjID0gY3VsbEZyYWN0aW9uc1t0aGlzLmRlZXJDdWxsXTtcbiAgICBpZiAod0ZyYWMgPiAwKSB7XG4gICAgICB0aGlzLndvbHZlcyA9IE1hdGgubWF4KDAsIHRoaXMud29sdmVzICogKDEgLSB3RnJhYykpO1xuICAgIH1cbiAgICBpZiAoZEZyYWMgPiAwKSB7XG4gICAgICB0aGlzLmRlZXIgPSBNYXRoLm1heCgwLCB0aGlzLmRlZXIgKiAoMSAtIGRGcmFjKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0NvbGxhcHNlKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLndvbHZlcyA8IDEuNSkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29sbGFwc2UoXG4gICAgICAgICdXb2xmIFBhY2sgRXh0aW5jdGlvbiBcdTIwMTQgV2l0aG91dCBhcGV4IHByZWRhdG9ycywgZGVlciBoZXJkcyB3aWxsIGV4cGxvZGUgdW5jaGVja2VkIGFuZCBzdHJpcCB0aGUgYWxwaW5lIHZhbGxleSBiYXJlLidcbiAgICAgICk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZGVlciA8IDEyKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDb2xsYXBzZShcbiAgICAgICAgJ0RlZXIgSGVyZCBDb2xsYXBzZSBcdTIwMTQgVG9vIGZldyBwcmV5IHJlbWFpbiB0byBzdXN0YWluIHRoZSB2YWxsZXlcdTIwMTlzIHdvbGYgcGFja3MgdGhyb3VnaCBhbm90aGVyIG1vdW50YWluIHdpbnRlci4nXG4gICAgICApO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIGlmICh0aGlzLm1lYW5Gb3JhZ2UgPCAxMCkge1xuICAgICAgdGhpcy50cmlnZ2VyQ29sbGFwc2UoXG4gICAgICAgICdNZWFkb3cgRm9yYWdlIENvbGxhcHNlIFx1MjAxNCBTZXZlcmUgb3ZlcmdyYXppbmcgYW5kIHdpbnRlciBiYXJrLXN0cmlwcGluZyBleGhhdXN0ZWQgdGhlIHZhbGxleVx1MjAxOXMgY2FycnlpbmcgY2FwYWNpdHkgKEspLidcbiAgICAgICk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ29sbGFwc2UocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5jb2xsYXBzZVJlYXNvbiA9IHJlYXNvbjtcbiAgICB0aGlzLmJlc3RXaW50ZXJzID0gTWF0aC5tYXgodGhpcy5iZXN0V2ludGVycywgdGhpcy53aW50ZXIgLSAxKTtcbiAgICB0aGlzLnJlY29yZEhpc3RvcnlQb2ludCgpO1xuICAgIHRoaXMuZW1pdCgnY29sbGFwc2UnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIHRoaXMuZW1pdCgnc3RhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hXaW50ZXIoKTogdm9pZCB7XG4gICAgY29uc3Qgd29sdmVzID0gTWF0aC5yb3VuZCh0aGlzLndvbHZlcyk7XG4gICAgY29uc3QgZGVlciA9IE1hdGgucm91bmQodGhpcy5kZWVyKTtcbiAgICBjb25zdCBmb3JhZ2UgPSBNYXRoLnJvdW5kKHRoaXMubWVhbkZvcmFnZSk7XG4gICAgY29uc3QgZW5kUG9wID0gd29sdmVzICsgZGVlcjtcbiAgICBjb25zdCBzdXJ2aXZhbFJhdGUgPSBNYXRoLm1pbigxMDAsIE1hdGgubWF4KDE1LCBNYXRoLnJvdW5kKChlbmRQb3AgLyBNYXRoLm1heCgxLCB0aGlzLndpbnRlclN0YXJ0VG90YWxQb3ApKSAqIDEwMCkpKTtcblxuICAgIGNvbnN0IHdvbGZUYXJnZXQ6IFtudW1iZXIsIG51bWJlcl0gPSBbMTAsIDI4XTtcbiAgICBjb25zdCBkZWVyVGFyZ2V0OiBbbnVtYmVyLCBudW1iZXJdID0gWzgwLCAxNzVdO1xuICAgIGNvbnN0IGZvcmFnZVRhcmdldCA9IDUyO1xuXG4gICAgY29uc3Qgd29sZk1ldCA9IHdvbHZlcyA+PSB3b2xmVGFyZ2V0WzBdICYmIHdvbHZlcyA8PSB3b2xmVGFyZ2V0WzFdO1xuICAgIGNvbnN0IGRlZXJNZXQgPSBkZWVyID49IGRlZXJUYXJnZXRbMF0gJiYgZGVlciA8PSBkZWVyVGFyZ2V0WzFdO1xuICAgIGNvbnN0IGZvcmFnZU1ldCA9IGZvcmFnZSA+PSBmb3JhZ2VUYXJnZXQ7XG4gICAgY29uc3QgdGFyZ2V0c01ldCA9ICh3b2xmTWV0ID8gMSA6IDApICsgKGRlZXJNZXQgPyAxIDogMCkgKyAoZm9yYWdlTWV0ID8gMSA6IDApO1xuXG4gICAgbGV0IGdyYWRlOiBXaW50ZXJSZXBvcnRbJ2dyYWRlJ10gPSAnQyc7XG4gICAgaWYgKHRhcmdldHNNZXQgPT09IDMgJiYgZm9yYWdlID49IDY1ICYmICF0aGlzLmJhcmtTdHJpcHBpbmdUaGlzV2ludGVyKSBncmFkZSA9ICdBKyc7XG4gICAgZWxzZSBpZiAodGFyZ2V0c01ldCA9PT0gMykgZ3JhZGUgPSAnQSc7XG4gICAgZWxzZSBpZiAodGFyZ2V0c01ldCA9PT0gMikgZ3JhZGUgPSAnQic7XG4gICAgZWxzZSBpZiAodGFyZ2V0c01ldCA9PT0gMSkgZ3JhZGUgPSAnQyc7XG4gICAgZWxzZSBncmFkZSA9ICdEJztcblxuICAgIGxldCBub3RlID0gJ0JhbGFuY2VkIHdvbGYgcHJlZGF0aW9uIGtlcHQgZGVlciBuZWFyIGNhcnJ5aW5nIGNhcGFjaXR5IChLKSwgYWxsb3dpbmcgYWxwaW5lIG1lYWRvd3MgdG8gZW5kdXJlIHdpbnRlciBpbnRhY3QuJztcbiAgICBpZiAodGhpcy5iYXJrU3RyaXBwaW5nVGhpc1dpbnRlcikge1xuICAgICAgbm90ZSA9ICdIaWdoIGRlZXIgZGVuc2l0eSB0cmlnZ2VyZWQgd2ludGVyIGJhcmstc3RyaXBwaW5nLiBFYXNlIHdvbGYgY3VsbHMgb3IgYmxvY2thZGUgc3RyZXNzZWQgbWVhZG93cyBuZXh0IHNwcmluZy4nO1xuICAgIH0gZWxzZSBpZiAod29sdmVzIDwgd29sZlRhcmdldFswXSkge1xuICAgICAgbm90ZSA9ICdXb2xmIG51bWJlcnMgZGlwcGVkIGxvd1x1MjAxNHdhdGNoIGZvciBhIHNwcmluZyBkZWVyIGJvb20gdGhhdCBjb3VsZCBvdmVyZ3JhemUgdGhlIG1lYWRvd3MuJztcbiAgICB9IGVsc2UgaWYgKGRlZXIgPiBkZWVyVGFyZ2V0WzFdKSB7XG4gICAgICBub3RlID0gJ0RlZXIgaGVyZCBpcyBvdmVyc2hvb3RpbmcgbWVhZG93IGNhcGFjaXR5LiBDb25zaWRlciBhIGxpZ2h0IGRlZXIgY3VsbCBhbmQgcm90YXRpbmcgdGltYmVyIGJsb2NrYWRlcy4nO1xuICAgIH0gZWxzZSBpZiAoZm9yYWdlIDwgZm9yYWdlVGFyZ2V0KSB7XG4gICAgICBub3RlID0gJ0ZvcmFnZSByZXNlcnZlcyBhcmUgdGhpbi4gUm90YXRlIG1pZ3JhdGlvbiBibG9ja2FkZXMgb250byBkZXBsZXRlZCBtZWFkb3dzIGR1cmluZyBzcHJpbmcgcmVncm93dGguJztcbiAgICB9IGVsc2UgaWYgKHdvbHZlcyA+IHdvbGZUYXJnZXRbMV0pIHtcbiAgICAgIG5vdGUgPSAnTGFyZ2Ugd29sZiBwYWNrcyBhcmUgcHJlc3NpbmcgaGFyZCBvbiB0aGUgZGVlciBoZXJkXHUyMDE0YSBsaWdodCB3b2xmIHF1b3RhIG1heSBzdGFiaWxpemUgbmV4dCB3aW50ZXIuJztcbiAgICB9XG5cbiAgICAvLyBTY29yZSAmIE1vbWVudHVtIFBlcmtzXG4gICAgdGhpcy5zY29yZSArPSB0YXJnZXRzTWV0ICogMTIwICsgTWF0aC5yb3VuZChmb3JhZ2UgKiAxLjUpICsgKGdyYWRlID09PSAnQSsnID8gMTAwIDogMCk7XG4gICAgdGhpcy5iZXN0V2ludGVycyA9IE1hdGgubWF4KHRoaXMuYmVzdFdpbnRlcnMsIHRoaXMud2ludGVyKTtcblxuICAgIGNvbnN0IHJlbWFpbmluZ1BlcmtzID0gUEVSS19QT09MLmZpbHRlcigocCkgPT4gIXRoaXMucGVya3Muc29tZSgob3duZWQpID0+IG93bmVkLmlkID09PSBwLmlkKSk7XG4gICAgbGV0IHBlcmtDaG9pY2VzOiBDb25zZXJ2YXRpb25QZXJrW10gPSBbXTtcbiAgICBpZiAodGFyZ2V0c01ldCA+PSAyICYmIHJlbWFpbmluZ1BlcmtzLmxlbmd0aCA+IDAgJiYgdGhpcy53aW50ZXIgPCBUT1RBTF9XSU5URVJTKSB7XG4gICAgICBjb25zdCBzaHVmZmxlZCA9IFsuLi5yZW1haW5pbmdQZXJrc10uc29ydCgoKSA9PiB0aGlzLm5leHRSYW5kKCkgLSAwLjUpO1xuICAgICAgcGVya0Nob2ljZXMgPSBzaHVmZmxlZC5zbGljZSgwLCAyKTtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RSZXBvcnQgPSB7XG4gICAgICB3aW50ZXI6IHRoaXMud2ludGVyLFxuICAgICAgd29sdmVzLFxuICAgICAgZGVlcixcbiAgICAgIGZvcmFnZSxcbiAgICAgIHN1cnZpdmFsUmF0ZSxcbiAgICAgIHdvbGZUYXJnZXQsXG4gICAgICBkZWVyVGFyZ2V0LFxuICAgICAgZm9yYWdlVGFyZ2V0LFxuICAgICAgd29sZk1ldCxcbiAgICAgIGRlZXJNZXQsXG4gICAgICBmb3JhZ2VNZXQsXG4gICAgICB0YXJnZXRzTWV0LFxuICAgICAgZ3JhZGUsXG4gICAgICBub3RlLFxuICAgICAgYmFya1N0cmlwcGluZ09jY3VycmVkOiB0aGlzLmJhcmtTdHJpcHBpbmdUaGlzV2ludGVyLFxuICAgICAgcGVya0Nob2ljZXMsXG4gICAgfTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3JlcG9ydCc7XG4gICAgdGhpcy5lbWl0KCd3aW50ZXItcmVwb3J0JywgdGhpcy5sYXN0UmVwb3J0KTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcm9sbFllYXJseUV2ZW50KCk6IHZvaWQge1xuICAgIC8vIENsZWFyIHByZXZpb3VzIHpvbmUgYmxpZ2h0c1xuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnpvbmVzKSB6LmJsaWdodGVkID0gZmFsc2U7XG5cbiAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKHRoaXMubmV4dFJhbmQoKSAqIFNFQVNPTkFMX0VWRU5UUy5sZW5ndGgpO1xuICAgIGNvbnN0IHRlbXBsYXRlID0gU0VBU09OQUxfRVZFTlRTW2lkeF07XG4gICAgY29uc3QgZXY6IFNlYXNvbmFsRXZlbnQgPSB7IC4uLnRlbXBsYXRlIH07XG5cbiAgICBpZiAoZXYuaWQgPT09ICdmb3JhZ2VfYmxpZ2h0Jykge1xuICAgICAgY29uc3QgemkgPSBNYXRoLmZsb29yKHRoaXMubmV4dFJhbmQoKSAqIHRoaXMuem9uZXMubGVuZ3RoKTtcbiAgICAgIGV2LmJsaWdodFpvbmVJbmRleCA9IHppO1xuICAgICAgdGhpcy56b25lc1t6aV0uYmxpZ2h0ZWQgPSB0cnVlO1xuICAgICAgZXYuZGVzY3JpcHRpb24gPSBgRnVuZ2FsIGJsaWdodCBzbG93cyBmb3JhZ2UgcmVncm93dGggaW4gJHt0aGlzLnpvbmVzW3ppXS5uYW1lfSB0aGlzIHllYXIuYDtcbiAgICB9XG4gICAgaWYgKGV2LmRlZXJJbmZsdXgpIHtcbiAgICAgIHRoaXMuZGVlciA9IE1hdGgubWluKDMyMCwgdGhpcy5kZWVyICsgZXYuZGVlckluZmx1eCk7XG4gICAgfVxuICAgIGlmIChldi53b2xmSW5mbHV4KSB7XG4gICAgICB0aGlzLndvbHZlcyA9IE1hdGgubWluKDc1LCB0aGlzLndvbHZlcyArIGV2LndvbGZJbmZsdXgpO1xuICAgIH1cblxuICAgIHRoaXMuYWN0aXZlRXZlbnQgPSBldjtcbiAgICB0aGlzLmVtaXQoJ2V2ZW50LXRyaWdnZXJlZCcsIGV2KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb3JkSGlzdG9yeVBvaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IHRpbWUgPSAodGhpcy53aW50ZXIgLSAxKSArICh0aGlzLnNlYXNvbkluZGV4ICsgdGhpcy5zZWFzb25Qcm9ncmVzcykgLyAzO1xuICAgIHRoaXMuaGlzdG9yeS5wdXNoKHtcbiAgICAgIHRpbWUsXG4gICAgICB3b2x2ZXM6IE51bWJlcih0aGlzLndvbHZlcy50b0ZpeGVkKDEpKSxcbiAgICAgIGRlZXI6IE51bWJlcih0aGlzLmRlZXIudG9GaXhlZCgxKSksXG4gICAgICBmb3JhZ2U6IE51bWJlcih0aGlzLm1lYW5Gb3JhZ2UudG9GaXhlZCgxKSksXG4gICAgfSk7XG4gICAgaWYgKHRoaXMuaGlzdG9yeS5sZW5ndGggPiAxODApIHtcbiAgICAgIHRoaXMuaGlzdG9yeS5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICB3aW50ZXI6IHRoaXMud2ludGVyLFxuICAgICAgc2Vhc29uOiB0aGlzLnNlYXNvbixcbiAgICAgIHNlYXNvblByb2dyZXNzOiB0aGlzLnNlYXNvblByb2dyZXNzLFxuICAgICAgd29sdmVzOiBNYXRoLnJvdW5kKHRoaXMud29sdmVzKSxcbiAgICAgIGRlZXI6IE1hdGgucm91bmQodGhpcy5kZWVyKSxcbiAgICAgIGZvcmFnZTogTWF0aC5yb3VuZCh0aGlzLm1lYW5Gb3JhZ2UpLFxuICAgICAgY2FycnlpbmdDYXBhY2l0eTogTWF0aC5yb3VuZCh0aGlzLmNhcnJ5aW5nQ2FwYWNpdHkpLFxuICAgICAgd29sZkN1bGw6IHRoaXMud29sZkN1bGwsXG4gICAgICBkZWVyQ3VsbDogdGhpcy5kZWVyQ3VsbCxcbiAgICAgIG1heEJsb2NrYWRlczogdGhpcy5tYXhCbG9ja2FkZXMsXG4gICAgICBhY3RpdmVCbG9ja2FkZXM6IHRoaXMuYWN0aXZlQmxvY2thZGVzLFxuICAgICAgem9uZXM6IHRoaXMuem9uZXMubWFwKCh6KSA9PiAoeyAuLi56IH0pKSxcbiAgICAgIGhpc3Rvcnk6IHRoaXMuaGlzdG9yeSxcbiAgICAgIGFjdGl2ZUV2ZW50OiB0aGlzLmFjdGl2ZUV2ZW50LFxuICAgICAgYmFya1N0cmlwcGluZzogdGhpcy5iYXJrU3RyaXBwaW5nLFxuICAgICAgcGVya3M6IFsuLi50aGlzLnBlcmtzXSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFdpbnRlcnM6IHRoaXMuYmVzdFdpbnRlcnMsXG4gICAgICBwYXVzZWQ6IHRoaXMucGF1c2VkLFxuICAgICAgc3BlZWQ6IHRoaXMuc3BlZWQsXG4gICAgICBjb2xsYXBzZVJlYXNvbjogdGhpcy5jb2xsYXBzZVJlYXNvbixcbiAgICAgIGxhc3RSZXBvcnQ6IHRoaXMubGFzdFJlcG9ydCxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBbHBpbmVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgRWNvbG9neVNpbSB9IGZyb20gJy4uL3NpbS9lY29sb2d5JztcbmltcG9ydCB0eXBlIHsgQ3VsbExldmVsLCBTZWFzb25hbEV2ZW50LCBTaW1TbmFwc2hvdCwgV2ludGVyUmVwb3J0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSm91cm5hbFVJIHtcbiAgcHJpdmF0ZSBzaW06IEVjb2xvZ3lTaW07XG4gIHByaXZhdGUgYXVkaW86IEFscGluZUF1ZGlvO1xuICBwcml2YXRlIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gIHByaXZhdGUgaHVkV2ludGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13aW50ZXInKSE7XG4gIHByaXZhdGUgaHVkU2Vhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zZWFzb24nKSE7XG4gIHByaXZhdGUgaHVkU2Vhc29uRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2Vhc29uLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkV29sdmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13b2x2ZXMnKSE7XG4gIHByaXZhdGUgaHVkRGVlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGVlcicpITtcbiAgcHJpdmF0ZSBodWRGb3JhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWZvcmFnZScpITtcbiAgcHJpdmF0ZSBodWRGb3JhZ2VGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1mb3JhZ2UtZmlsbCcpITtcbiAgcHJpdmF0ZSBodWRCbG9ja2FkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJsb2NrYWRlcycpITtcbiAgcHJpdmF0ZSBodWRCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iZXN0JykhO1xuICBwcml2YXRlIGJsb2NrYWRlSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdibG9ja2FkZS1oaW50JykhO1xuICBwcml2YXRlIHBlcmtzU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGVya3Mtc3RyaXAnKSE7XG5cbiAgcHJpdmF0ZSBldmVudEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1iYW5uZXInKSE7XG4gIHByaXZhdGUgZXZlbnRUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdGFnJykhO1xuICBwcml2YXRlIGV2ZW50VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC10ZXh0JykhO1xuICBwcml2YXRlIGJhbm5lclRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blNraXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB3b2xmQ3VsbEdyb3VwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvbGYtY3VsbC1ncm91cCcpITtcbiAgcHJpdmF0ZSBkZWVyQ3VsbEdyb3VwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZXItY3VsbC1ncm91cCcpITtcblxuICBwcml2YXRlIGdyYXBoQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvcC1ncmFwaCcpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGdyYXBoQ3R4ID0gdGhpcy5ncmFwaENhbnZhcy5nZXRDb250ZXh0KCcyZCcpITtcblxuICBwcml2YXRlIHRpdGxlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgdGl0bGVSZWNvcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtcmVjb3JkJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVwb3J0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LW1vZGFsJykhO1xuICBwcml2YXRlIHJlcG9ydEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQta2lja2VyJykhO1xuICBwcml2YXRlIHJlcG9ydEdyYWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1ncmFkZScpITtcbiAgcHJpdmF0ZSByZXBvcnRNZXRyaWNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC1tZXRyaWNzJykhO1xuICBwcml2YXRlIHJlcG9ydE5vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LW5vdGUnKSE7XG4gIHByaXZhdGUgcGVya1BpY2tlcldyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGVyay1waWNrZXItd3JhcCcpITtcbiAgcHJpdmF0ZSBwZXJrQ2hvaWNlc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BlcmstY2hvaWNlcycpITtcbiAgcHJpdmF0ZSBidG5OZXh0WWVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC15ZWFyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbmRNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbW9kYWwnKSE7XG4gIHByaXZhdGUgZW5kS2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1raWNrZXInKSE7XG4gIHByaXZhdGUgZW5kVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhO1xuICBwcml2YXRlIGVuZFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN1bW1hcnknKSE7XG4gIHByaXZhdGUgZW5kTWV0cmljcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtbWV0cmljcycpITtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZFBlcmtJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgc2ltOiBFY29sb2d5U2ltLFxuICAgIGF1ZGlvOiBBbHBpbmVBdWRpbyxcbiAgICBjYWxsYmFja3M6IHsgb25TdGFydDogKCkgPT4gdm9pZDsgb25SZXN0YXJ0OiAoKSA9PiB2b2lkIH1cbiAgKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMub25TdGFydCA9IGNhbGxiYWNrcy5vblN0YXJ0O1xuICAgIHRoaXMub25SZXN0YXJ0ID0gY2FsbGJhY2tzLm9uUmVzdGFydDtcblxuICAgIC8vIERldmljZS1hd2FyZSBwb2ludGVyIGNvcHlcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmJsb2NrYWRlSGludC50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICA/ICdUYXAgYW55IG1lYWRvdyB0byB0b2dnbGUgYmxvY2thZGUnXG4gICAgICA6ICdDbGljayBhbnkgbWVhZG93IHRvIHRvZ2dsZSBibG9ja2FkZSc7XG5cbiAgICB0aGlzLmJpbmRDb250cm9scygpO1xuICAgIHRoaXMuYmluZFNpbUV2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyKHRoaXMuc2ltLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjY1KTtcbiAgICAgIHRoaXMub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNjUpO1xuICAgICAgdGhpcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGF1c2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41NSk7XG4gICAgICB0aGlzLnNpbS50b2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjU1KTtcbiAgICAgIHRoaXMuc2ltLnRvZ2dsZVNwZWVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNraXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC42KTtcbiAgICAgIHRoaXMuc2ltLnNraXBDdXJyZW50U2Vhc29uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIH0pO1xuXG4gICAgdGhpcy53b2xmQ3VsbEdyb3VwLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuc2VnLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41NSk7XG4gICAgICAgIGNvbnN0IGxldmVsID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmxldmVsKSBhcyBDdWxsTGV2ZWw7XG4gICAgICAgIHRoaXMuc2ltLnNldEN1bGwoJ3dvbGYnLCBsZXZlbCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuZGVlckN1bGxHcm91cC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNlZy1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNTUpO1xuICAgICAgICBjb25zdCBsZXZlbCA9IE51bWJlcihidG4uZGF0YXNldC5sZXZlbCkgYXMgQ3VsbExldmVsO1xuICAgICAgICB0aGlzLnNpbS5zZXRDdWxsKCdkZWVyJywgbGV2ZWwpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRZZWFyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KHRoaXMuc2VsZWN0ZWRQZXJrSWQgPyAncGVyaycgOiAnc2Vhc29uJywgMC43Mik7XG4gICAgICB0aGlzLnNpbS5jaG9vc2VQZXJrQW5kQ29udGludWUodGhpcy5zZWxlY3RlZFBlcmtJZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTaW1FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0ub24oJ3N0YXRlJywgKHNuYXA6IFNpbVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcihzbmFwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCdzZWFzb24tY2hhbmdlZCcsIChzZWFzb246IHN0cmluZywgd2ludGVyOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlYXNvbicsIDAuNTgpO1xuICAgICAgICBpZiAoc2Vhc29uID09PSAnc3ByaW5nJyAmJiB0aGlzLnNpbS5hY3RpdmVFdmVudCkge1xuICAgICAgICAgIHRoaXMuc2hvd0V2ZW50QmFubmVyKHRoaXMuc2ltLmFjdGl2ZUV2ZW50KTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWFzb24gPT09ICd3aW50ZXInKSB7XG4gICAgICAgICAgdGhpcy5zaG93QmFubmVyKCdXSU5URVInLCBgV2ludGVyICR7d2ludGVyfSBhcnJpdmVzIFx1MjAxNCBzbm93LXRyYWNrIGNlbnN1cyB1bmRlcndheS5gLCAnaW5mbycpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignYmxpenphcmQtc3RhcnQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JsaXp6YXJkJywgMC43OCk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoJ0JMSVpaQVJEJywgJ1NldmVyZSBBbHBpbmUgQmxpenphcmQhIERlZXAgc25vdyBzdHJhaW5zIHdpbnRlciBzdXJ2aXZhbC4nLCAnZGFuZ2VyJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignd2FybmluZycsIChtc2c6IHN0cmluZykgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd3YXJuaW5nJywgMC42OCk7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoJ1dBUk5JTkcnLCBtc2csICdkYW5nZXInKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCd3aW50ZXItcmVwb3J0JywgKHJlcG9ydDogV2ludGVyUmVwb3J0KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3JlcG9ydCcsIDAuNzUpO1xuICAgICAgdGhpcy5wb3B1bGF0ZVJlcG9ydE1vZGFsKHJlcG9ydCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNpbS5vbignY29sbGFwc2UnLCAoc25hcDogU2ltU25hcHNob3QpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2FybmluZycsIDAuODUpO1xuICAgICAgdGhpcy5wb3B1bGF0ZUVuZE1vZGFsKHNuYXAsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2ltLm9uKCd2aWN0b3J5JywgKHNuYXA6IFNpbVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3BlcmsnLCAwLjg1KTtcbiAgICAgIHRoaXMucG9wdWxhdGVFbmRNb2RhbChzbmFwLCB0cnVlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0V2ZW50QmFubmVyKGV2OiBTZWFzb25hbEV2ZW50KTogdm9pZCB7XG4gICAgdGhpcy5zaG93QmFubmVyKGV2LnRpdGxlLCBldi5kZXNjcmlwdGlvbiwgZXYuc2V2ZXJpdHkpO1xuICB9XG5cbiAgcHVibGljIHNob3dCYW5uZXIodGFnOiBzdHJpbmcsIHRleHQ6IHN0cmluZywgc2V2ZXJpdHk6ICdpbmZvJyB8ICd3YXJuaW5nJyB8ICdkYW5nZXInID0gJ2luZm8nKTogdm9pZCB7XG4gICAgdGhpcy5ldmVudFRhZy50ZXh0Q29udGVudCA9IHRhZztcbiAgICB0aGlzLmV2ZW50VGV4dC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBzZXZlcml0eSA9PT0gJ2RhbmdlcicpO1xuICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuXG4gICAgaWYgKHRoaXMuYmFubmVyVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuYmFubmVyVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9LCA1MjAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogU2ltU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1JlcG9ydCA9IHNuYXAuc2NyZWVuID09PSAncmVwb3J0JztcbiAgICBjb25zdCBpc0VuZCA9IHNuYXAuc2NyZWVuID09PSAndmljdG9yeScgfHwgc25hcC5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMucmVwb3J0TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUmVwb3J0KTtcbiAgICB0aGlzLmVuZE1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc0VuZCk7XG5cbiAgICB0aGlzLnRpdGxlUmVjb3JkLnRleHRDb250ZW50ID0gYFJlY29yZDogJHtzbmFwLmJlc3RXaW50ZXJzfSAvIDEwIFdpbnRlcnNgO1xuICAgIHRoaXMuaHVkQmVzdC50ZXh0Q29udGVudCA9IGBCZXN0OiAke3NuYXAuYmVzdFdpbnRlcnN9LzEwYDtcblxuICAgIC8vIFNlYXNvbiAmIHRlbGVtZXRyeVxuICAgIHRoaXMuaHVkV2ludGVyLnRleHRDb250ZW50ID0gYFdJTlRFUiAke3NuYXAud2ludGVyfSAvIDEwYDtcbiAgICBjb25zdCBzZWFzb25MYWJlbCA9IHNuYXAuc2Vhc29uLmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpICsgc25hcC5zZWFzb24uc2xpY2UoMSk7XG4gICAgdGhpcy5odWRTZWFzb24udGV4dENvbnRlbnQgPSBzZWFzb25MYWJlbDtcbiAgICB0aGlzLmh1ZFNlYXNvbi5jbGFzc05hbWUgPSBgc2Vhc29uLXBpbGwgJHtzbmFwLnNlYXNvbn1gO1xuICAgIHRoaXMuaHVkU2Vhc29uRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoc25hcC5zZWFzb25Qcm9ncmVzcyAqIDEwMCl9JWA7XG5cbiAgICB0aGlzLmh1ZFdvbHZlcy50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLndvbHZlcyk7XG4gICAgdGhpcy5odWRXb2x2ZXMuY2xhc3NMaXN0LnRvZ2dsZSgnd2FybicsIHNuYXAud29sdmVzIDw9IDYgfHwgc25hcC53b2x2ZXMgPj0gMzYpO1xuXG4gICAgdGhpcy5odWREZWVyLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuZGVlcik7XG4gICAgdGhpcy5odWREZWVyLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBzbmFwLmRlZXIgPD0gMzUgfHwgc25hcC5kZWVyID49IDIwNSk7XG5cbiAgICB0aGlzLmh1ZEZvcmFnZS50ZXh0Q29udGVudCA9IGAke3NuYXAuZm9yYWdlfSVgO1xuICAgIHRoaXMuaHVkRm9yYWdlLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBzbmFwLmZvcmFnZSA8IDM4KTtcbiAgICB0aGlzLmh1ZEZvcmFnZUZpbGwuc3R5bGUud2lkdGggPSBgJHtzbmFwLmZvcmFnZX0lYDtcbiAgICB0aGlzLmh1ZEZvcmFnZUZpbGwuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBzbmFwLmZvcmFnZSA8IDM2ID8gJyNhODMyMmQnIDogc25hcC5mb3JhZ2UgPCA1NSA/ICcjYzQ3YzI0JyA6ICcjM2Q3ZDQ3JztcblxuICAgIC8vIENvbnRyb2xzIHN0YXRlXG4gICAgdGhpcy5idG5QYXVzZS50ZXh0Q29udGVudCA9IHNuYXAucGF1c2VkID8gJ1Jlc3VtZScgOiAnUGF1c2UnO1xuICAgIHRoaXMuYnRuUGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5wYXVzZWQpO1xuICAgIHRoaXMuYnRuU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzbmFwLnNwZWVkfVx1MDBEN2A7XG4gICAgdGhpcy5idG5TcGVlZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkID09PSAyKTtcbiAgICB0aGlzLmJ0blNraXAuZGlzYWJsZWQgPSAhaXNQbGF5aW5nO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcblxuICAgIHRoaXMuaHVkQmxvY2thZGVzLnRleHRDb250ZW50ID0gYEJsb2NrYWRlczogJHtzbmFwLmFjdGl2ZUJsb2NrYWRlc30vJHtzbmFwLm1heEJsb2NrYWRlc31gO1xuXG4gICAgLy8gQ3VsbCBzZWdtZW50ZWQgYnV0dG9uc1xuICAgIHRoaXMud29sZkN1bGxHcm91cC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNlZy1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBOdW1iZXIoYnRuLmRhdGFzZXQubGV2ZWwpID09PSBzbmFwLndvbGZDdWxsKTtcbiAgICB9KTtcbiAgICB0aGlzLmRlZXJDdWxsR3JvdXAucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zZWctYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTnVtYmVyKGJ0bi5kYXRhc2V0LmxldmVsKSA9PT0gc25hcC5kZWVyQ3VsbCk7XG4gICAgfSk7XG5cbiAgICAvLyBBY3RpdmUgcGVya3MgY2hpcHNcbiAgICB0aGlzLnBlcmtzU3RyaXAuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBwIG9mIHNuYXAucGVya3MpIHtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9ICdwZXJrLWNoaXAnO1xuICAgICAgY2hpcC50ZXh0Q29udGVudCA9IHAubmFtZTtcbiAgICAgIGNoaXAudGl0bGUgPSBwLnN1bW1hcnk7XG4gICAgICB0aGlzLnBlcmtzU3RyaXAuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBMb3RrYS1Wb2x0ZXJyYSBjeWNsZSBncmFwaFxuICAgIHRoaXMuZHJhd1BvcHVsYXRpb25HcmFwaChzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BvcHVsYXRpb25HcmFwaChzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ3JhcGhDdHg7XG4gICAgY29uc3QgdyA9IHRoaXMuZ3JhcGhDYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuZ3JhcGhDYW52YXMuaGVpZ2h0O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgaG9yaXpvbnRhbCBncmlkbGluZXMgKDI1JSwgNTAlLCA3NSUpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMzYsIDY5LCA1MiwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMC4yNSwgMC41LCAwLjc1XSkge1xuICAgICAgY29uc3QgeSA9IGggKiBmcmFjO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCB5KTtcbiAgICAgIGN0eC5saW5lVG8odywgeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgcHRzID0gc25hcC5oaXN0b3J5O1xuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuXG4gICAgY29uc3QgbWF4VGltZSA9IE1hdGgubWF4KDIsIHB0c1twdHMubGVuZ3RoIC0gMV0udGltZSk7XG4gICAgY29uc3QgbWluVGltZSA9IE1hdGgubWF4KDAsIG1heFRpbWUgLSA1KTtcbiAgICBjb25zdCBzcGFuID0gTWF0aC5tYXgoMSwgbWF4VGltZSAtIG1pblRpbWUpO1xuXG4gICAgY29uc3QgZHJhd1NlcmllcyA9IChcbiAgICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgICBnZXRWYWw6IChwOiAodHlwZW9mIHB0cylbbnVtYmVyXSkgPT4gbnVtYmVyLFxuICAgICAgbWF4VmFsOiBudW1iZXJcbiAgICApID0+IHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuMjtcbiAgICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgICBsZXQgc3RhcnRlZCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBwIG9mIHB0cykge1xuICAgICAgICBpZiAocC50aW1lIDwgbWluVGltZSAtIDAuMSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHggPSAoKHAudGltZSAtIG1pblRpbWUpIC8gc3BhbikgKiAodyAtIDgpICsgNDtcbiAgICAgICAgY29uc3Qgbm9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGdldFZhbChwKSAvIG1heFZhbCkpO1xuICAgICAgICBjb25zdCB5ID0gaCAtIDYgLSBub3JtICogKGggLSAxNCk7XG4gICAgICAgIGlmICghc3RhcnRlZCkge1xuICAgICAgICAgIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgICAgc3RhcnRlZCA9IHRydWU7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH07XG5cbiAgICAvLyBGb3JhZ2UgKDAuLjEwMCUpLCBEZWVyICgwLi4yNjApLCBXb2x2ZXMgKDAuLjQ1KVxuICAgIGRyYXdTZXJpZXMoJyMzZDdkNDcnLCAocCkgPT4gcC5mb3JhZ2UsIDEwMCk7XG4gICAgZHJhd1NlcmllcygnI2I4NmMyYycsIChwKSA9PiBwLmRlZXIsIDI2MCk7XG4gICAgZHJhd1NlcmllcygnIzQ0NjY4NScsIChwKSA9PiBwLndvbHZlcywgNDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZVJlcG9ydE1vZGFsKHJlcG9ydDogV2ludGVyUmVwb3J0KTogdm9pZCB7XG4gICAgdGhpcy5yZXBvcnRLaWNrZXIudGV4dENvbnRlbnQgPSBgV2ludGVyICR7cmVwb3J0LndpbnRlcn0gb2YgMTAgXHUyMDIyIFNub3ctVHJhY2sgQ2Vuc3VzYDtcbiAgICB0aGlzLnJlcG9ydEdyYWRlLnRleHRDb250ZW50ID0gcmVwb3J0LmdyYWRlO1xuICAgIHRoaXMucmVwb3J0R3JhZGUuY2xhc3NMaXN0LnRvZ2dsZSgnbG93JywgcmVwb3J0LmdyYWRlID09PSAnQycgfHwgcmVwb3J0LmdyYWRlID09PSAnRCcpO1xuICAgIHRoaXMucmVwb3J0Tm90ZS50ZXh0Q29udGVudCA9IHJlcG9ydC5ub3RlO1xuXG4gICAgdGhpcy5yZXBvcnRNZXRyaWNzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRvcFwiPlxuICAgICAgICAgIDxzcGFuPldvbHZlczwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1zdGF0dXMgJHtyZXBvcnQud29sZk1ldCA/ICdvaycgOiAnd2Fybid9XCI+JHtyZXBvcnQud29sZk1ldCA/ICdPTiBUQVJHRVQnIDogJ09GRiBUQVJHRVQnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS13b2xmKTtcIj4ke3JlcG9ydC53b2x2ZXN9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdGFyZ2V0XCI+VGFyZ2V0OiAke3JlcG9ydC53b2xmVGFyZ2V0WzBdfVx1MjAxMyR7cmVwb3J0LndvbGZUYXJnZXRbMV19PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRvcFwiPlxuICAgICAgICAgIDxzcGFuPkRlZXIgSGVyZDwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1zdGF0dXMgJHtyZXBvcnQuZGVlck1ldCA/ICdvaycgOiAnd2Fybid9XCI+JHtyZXBvcnQuZGVlck1ldCA/ICdPTiBUQVJHRVQnIDogJ09GRiBUQVJHRVQnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS1kZWVyKTtcIj4ke3JlcG9ydC5kZWVyfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRhcmdldFwiPlRhcmdldDogJHtyZXBvcnQuZGVlclRhcmdldFswXX1cdTIwMTMke3JlcG9ydC5kZWVyVGFyZ2V0WzFdfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLWNhcmRcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy10b3BcIj5cbiAgICAgICAgICA8c3Bhbj5NZWFkb3cgRm9yYWdlIChLKTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldHJpYy1zdGF0dXMgJHtyZXBvcnQuZm9yYWdlTWV0ID8gJ29rJyA6ICd3YXJuJ31cIj4ke3JlcG9ydC5mb3JhZ2VNZXQgPyAnSEVBTFRIWScgOiAnU1RSRVNTRUQnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIiBzdHlsZT1cImNvbG9yOiB2YXIoLS1mb3JhZ2UpO1wiPiR7cmVwb3J0LmZvcmFnZX0lPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdGFyZ2V0XCI+VGFyZ2V0OiBcdTIyNjUgJHtyZXBvcnQuZm9yYWdlVGFyZ2V0fSU8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdG9wXCI+XG4gICAgICAgICAgPHNwYW4+V2ludGVyIFN1cnZpdmFsPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWV0cmljLXN0YXR1cyAke3JlcG9ydC5zdXJ2aXZhbFJhdGUgPj0gNzAgPyAnb2snIDogJ3dhcm4nfVwiPiR7cmVwb3J0LmJhcmtTdHJpcHBpbmdPY2N1cnJlZCA/ICdCQVJLIFNUUklQJyA6ICdTVEFCTEUnfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIj4ke3JlcG9ydC5zdXJ2aXZhbFJhdGV9JTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRhcmdldFwiPlNjb3JlOiAke3RoaXMuc2ltLnNjb3JlfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIC8vIENvbnNlcnZhdGlvbiBQZXJrIFBpY2tlclxuICAgIHRoaXMuc2VsZWN0ZWRQZXJrSWQgPSBudWxsO1xuICAgIGlmIChyZXBvcnQucGVya0Nob2ljZXMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5wZXJrUGlja2VyV3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucGVya0Nob2ljZXNFbC5pbm5lckhUTUwgPSAnJztcbiAgICAgIHRoaXMuc2VsZWN0ZWRQZXJrSWQgPSByZXBvcnQucGVya0Nob2ljZXNbMF0uaWQ7XG5cbiAgICAgIHJlcG9ydC5wZXJrQ2hvaWNlcy5mb3JFYWNoKChwZXJrLCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgY2FyZC5jbGFzc05hbWUgPSBgcGVyay1jYXJkICR7aWR4ID09PSAwID8gJ3NlbGVjdGVkJyA6ICcnfWA7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYDxoNT4ke3BlcmsubmFtZX08L2g1PjxwPiR7cGVyay5zdW1tYXJ5fTwvcD5gO1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjU1KTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkUGVya0lkID0gcGVyay5pZDtcbiAgICAgICAgICB0aGlzLnBlcmtDaG9pY2VzRWwucXVlcnlTZWxlY3RvckFsbCgnLnBlcmstY2FyZCcpLmZvckVhY2goKGMpID0+IGMuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKSk7XG4gICAgICAgICAgY2FyZC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5wZXJrQ2hvaWNlc0VsLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGVya1BpY2tlcldyYXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5OZXh0WWVhci50ZXh0Q29udGVudCA9XG4gICAgICByZXBvcnQud2ludGVyID49IDEwID8gJ0NvbXBsZXRlIDEwLVllYXIgU3R1ZHknIDogYEJlZ2luIFNwcmluZyAoWWVhciAke3JlcG9ydC53aW50ZXIgKyAxfSlgO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZUVuZE1vZGFsKHNuYXA6IFNpbVNuYXBzaG90LCB2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5lbmRLaWNrZXIudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/ICdUZW4tWWVhciBOYXRpb25hbCBQYXJrIENvbW1lbmRhdGlvbidcbiAgICAgIDogYEVjb2xvZ2ljYWwgQ29sbGFwc2UgXHUyMDIyIFdpbnRlciAke3NuYXAud2ludGVyfWA7XG4gICAgdGhpcy5lbmRUaXRsZS50ZXh0Q29udGVudCA9IHZpY3RvcnkgPyAnQWxwaW5lIFZhbGxleSBCYWxhbmNlZCcgOiAnRWNvc3lzdGVtIENvbGxhcHNlZCc7XG4gICAgdGhpcy5lbmRTdW1tYXJ5LnRleHRDb250ZW50ID0gdmljdG9yeVxuICAgICAgPyBgWW91IGd1aWRlZCB0aGUgYWxwaW5lIHZhbGxleSBhY3Jvc3MgYWxsIHRlbiBtb3VudGFpbiB3aW50ZXJzISBCYWxhbmNlZCB3b2xmIHByZWRhdGlvbiBzdGFiaWxpemVkIGRlZXIgaGVyZHMgbmVhciBjYXJyeWluZyBjYXBhY2l0eSAoSykgYW5kIGtlcHQgdGhlIG1lYWRvd3MgdGhyaXZpbmcuYFxuICAgICAgOiBzbmFwLmNvbGxhcHNlUmVhc29uID8/ICdUaGUgdmFsbGV5IGVjb3N5c3RlbSBjb2xsYXBzZWQgdW5kZXIgc2V2ZXJlIGltYmFsYW5jZS4nO1xuXG4gICAgdGhpcy5lbmRNZXRyaWNzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRvcFwiPjxzcGFuPldpbnRlcnMgU3Vydml2ZWQ8L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIj4ke3ZpY3RvcnkgPyAxMCA6IE1hdGgubWF4KDAsIHNuYXAud2ludGVyIC0gMSl9IC8gMTA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy10YXJnZXRcIj5CZXN0IFJlY29yZDogJHtzbmFwLmJlc3RXaW50ZXJzfSAvIDEwPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRvcFwiPjxzcGFuPkZpbmFsIFNjb3JlPC9zcGFuPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXZhbHVlXCI+JHtzbmFwLnNjb3JlfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRhcmdldFwiPlBlcmtzIEVhcm5lZDogJHtzbmFwLnBlcmtzLmxlbmd0aH08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy1jYXJkXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdG9wXCI+PHNwYW4+RmluYWwgUG9wdWxhdGlvbnM8L3NwYW4+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdmFsdWVcIiBzdHlsZT1cImZvbnQtc2l6ZTogMTZweDtcIj4ke3NuYXAud29sdmVzfSBXb2x2ZXMgXHUwMEI3ICR7c25hcC5kZWVyfSBEZWVyPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtdGFyZ2V0XCI+Rm9yYWdlIEhlYWx0aDogJHtzbmFwLmZvcmFnZX0lPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJtZXRyaWMtY2FyZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRvcFwiPjxzcGFuPkNhcnJ5aW5nIENhcGFjaXR5IChLKTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1ldHJpYy12YWx1ZVwiPiR7c25hcC5jYXJyeWluZ0NhcGFjaXR5fTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0cmljLXRhcmdldFwiPlN1c3RhaW5hYmxlIERlZXIgQ2FwPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LnRleHRDb250ZW50ID0gdmljdG9yeSA/ICdOZXcgMTAtWWVhciBTdHVkeScgOiAnUmVzdGFydCBGaWVsZCBTdHVkeSc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FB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QUFBQSxNQUM3QixXQUFXLEVBQUUsUUFBUSxPQUFPLElBQUksV0FBVyxXQUFXO0FBQ3BELFlBQUksUUFBUTtBQUNaLFdBQUcsT0FBTyxJQUFJLFlBQVksQ0FBQztBQUFBLE1BQzdCO0FBQUEsSUFDRixDQUFDO0FBR0QsVUFBTSxTQUFxQjtBQUFBLE1BQ3pCLElBQUksUUFBUTtBQUNWLGNBQU0sSUFBSSxJQUFJLFlBQVk7QUFDMUIsY0FBTSxlQUNKLEVBQUUsV0FBVyxVQUNULFVBQ0EsRUFBRSxXQUFXLGNBQWMsRUFBRSxXQUFXLFlBQ3hDLGFBQ0E7QUFDTixlQUFPO0FBQUEsVUFDTCxRQUFRO0FBQUEsVUFDUixXQUFXLEVBQUU7QUFBQSxVQUNiLE9BQU8sRUFBRTtBQUFBLFVBQ1QsT0FBTyxFQUFFLFNBQVMsS0FBSyxFQUFFLE9BQU8sS0FBSyxFQUFFLFNBQVMsSUFBSSxJQUFJO0FBQUEsVUFDeEQsUUFBUSxFQUFFO0FBQUEsVUFDVixRQUFRLEVBQUU7QUFBQSxVQUNWLFFBQVEsRUFBRTtBQUFBLFVBQ1YsTUFBTSxFQUFFO0FBQUEsVUFDUixRQUFRLEVBQUU7QUFBQSxVQUNWLGlCQUFpQixFQUFFO0FBQUEsVUFDbkIsUUFBUSxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsWUFBSSxXQUFXLE9BQU87QUFBQSxNQUN4QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksU0FBUztBQUNiLFdBQUcsT0FBTyxJQUFJLFlBQVksQ0FBQztBQUFBLE1BQzdCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxTQUFTO0FBQ2IsV0FBRyxPQUFPLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLFVBQVU7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsYUFBYTtBQUNYLFlBQUksa0JBQWtCO0FBQUEsTUFDeEI7QUFBQSxNQUNBLGVBQWUsV0FBbUI7QUFDaEMseUJBQWlCLFNBQVM7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsUUFBUSxTQUEwQixPQUFrQjtBQUNsRCxZQUFJLFFBQVEsU0FBUyxLQUFLO0FBQUEsTUFDNUI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIl0KfQo=
