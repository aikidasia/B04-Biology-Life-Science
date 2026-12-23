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

  // ../tmp/pf-build-phaser-shim-Dp3gdo/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Dp3gdo/phaser-global-shim.cjs"(exports, module) {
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
  var SoundController = class {
    audio;
    loadStarted = false;
    loadReady = false;
    bgmStarted = false;
    lastChimeTime = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.62,
        muteStorageKey: "speciation_canyon_muted",
        defaultSfxMinGapMs: 70
      });
    }
    async initAndUnlock() {
      this.audio.unlock();
      if (!this.loadStarted) {
        this.loadStarted = true;
        await this.audio.load({
          bgm: "assets/audio/ambient_bgm.mp3",
          canyon: "assets/audio/sfx_canyon.wav",
          river: "assets/audio/sfx_river.wav",
          climate: "assets/audio/sfx_climate.wav",
          predator: "assets/audio/sfx_predator.wav",
          volcano: "assets/audio/sfx_volcano.wav",
          remove: "assets/audio/sfx_remove.wav",
          click: "assets/audio/sfx_click.wav",
          speciation: "assets/audio/sfx_speciation.wav"
        });
        this.loadReady = true;
      }
      if (!this.bgmStarted && this.loadReady) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 1e3 });
      }
    }
    playSfx(key, opts) {
      if (!this.loadReady || this.audio.isMuted()) return;
      this.audio.playSfx(key, opts);
    }
    /**
     * Synthesize a delicate organic mating-song chime on the shared WebAudio context
     * routed through audio.sfxGain so mute/volume buses apply automatically.
     * Distinct evolved populations literally sing at different pitches and rhythms!
     */
    playMatingSongChime(songPitch, songRhythm) {
      if (this.audio.isMuted()) return;
      const ctx = this.audio.context;
      const dest = this.audio.sfxGain;
      if (!ctx || !dest || ctx.state !== "running") return;
      const nowMs = performance.now();
      if (nowMs - this.lastChimeTime < 550) return;
      this.lastChimeTime = nowMs;
      const now = ctx.currentTime;
      const baseFreq = 380 + songPitch * 680;
      const secondOffset = 0.08 + (1 - songRhythm) * 0.11;
      const secondFreq = baseFreq * (songRhythm > 0.5 ? 1.25 : 1.125);
      const playNote = (startTime, freq, gainPeak) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = songPitch > 0.55 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, startTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.03, startTime + 0.09);
        gain.gain.setValueAtTime(1e-4, startTime);
        gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, startTime + 0.18);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(startTime);
        osc.stop(startTime + 0.2);
      };
      playNote(now, baseFreq, 0.11);
      playNote(now + secondOffset, secondFreq, 0.085);
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/ValleyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/sim/WorldGrid.ts
  var WORLD_W = 1600;
  var WORLD_H = 900;
  var GRID_COLS = 64;
  var GRID_ROWS = 36;
  var CELL_W = WORLD_W / GRID_COLS;
  var CELL_H = WORLD_H / GRID_ROWS;
  var WorldGrid = class {
    cells = [];
    regionSizes = /* @__PURE__ */ new Map();
    regionCount = 1;
    predators = [];
    dirty = true;
    nextPredatorId = 1;
    constructor() {
      this.reset();
    }
    reset() {
      this.cells = [];
      this.predators = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const nx = c / (GRID_COLS - 1) * 2 - 1;
          const ny = r / (GRID_ROWS - 1) * 2 - 1;
          const ridge = Math.sin(c * 0.22) * Math.cos(r * 0.27) * 0.18;
          const rim = Math.min(1, Math.hypot(nx * 0.85, ny * 0.9) * 0.72);
          const elevation = Math.max(0, Math.min(1, 0.22 + rim * 0.55 + ridge));
          let biome = "valley";
          if (c < 8 && r < 12) biome = "alpine";
          else if (c > GRID_COLS - 9 && r > GRID_ROWS - 13) biome = "arid";
          this.cells.push({
            col: c,
            row: r,
            barrier: "none",
            biome,
            regionId: 0,
            scarcity: 0,
            ashTimer: 0,
            floodPulse: 0,
            elevation
          });
        }
      }
      this.recomputeRegions();
      this.dirty = true;
    }
    idx(col, row) {
      return row * GRID_COLS + col;
    }
    inBounds(col, row) {
      return col >= 0 && col < GRID_COLS && row >= 0 && row < GRID_ROWS;
    }
    getCell(col, row) {
      if (!this.inBounds(col, row)) return null;
      return this.cells[this.idx(col, row)];
    }
    getCellAtWorld(x, y) {
      const col = Math.floor(x / CELL_W);
      const row = Math.floor(y / CELL_H);
      return this.getCell(col, row);
    }
    isPassableWorld(x, y) {
      if (x < 24 || x > WORLD_W - 24 || y < 24 || y > WORLD_H - 24) return false;
      const cell = this.getCellAtWorld(x, y);
      return !!cell && cell.barrier === "none";
    }
    paintBarrier(worldX, worldY, barrier, radiusCells = 1.6) {
      const cx = worldX / CELL_W;
      const cy = worldY / CELL_H;
      const rCeil = Math.ceil(radiusCells);
      let changed = false;
      for (let r = Math.floor(cy) - rCeil; r <= Math.floor(cy) + rCeil; r++) {
        for (let c = Math.floor(cx) - rCeil; c <= Math.floor(cx) + rCeil; c++) {
          const cell = this.getCell(c, r);
          if (!cell) continue;
          const dist = Math.hypot(c + 0.5 - cx, r + 0.5 - cy);
          if (dist <= radiusCells) {
            if (cell.barrier !== barrier) {
              cell.barrier = barrier;
              if (barrier === "canyon") cell.elevation = Math.min(1, cell.elevation + 0.35);
              changed = true;
            }
          }
        }
      }
      if (changed) {
        this.recomputeRegions();
        this.dirty = true;
      }
      return changed;
    }
    paintBiome(worldX, worldY, biome, radiusCells = 4.2) {
      const cx = worldX / CELL_W;
      const cy = worldY / CELL_H;
      const rCeil = Math.ceil(radiusCells);
      let changed = false;
      for (let r = Math.floor(cy) - rCeil; r <= Math.floor(cy) + rCeil; r++) {
        for (let c = Math.floor(cx) - rCeil; c <= Math.floor(cx) + rCeil; c++) {
          const cell = this.getCell(c, r);
          if (!cell) continue;
          const dist = Math.hypot(c + 0.5 - cx, r + 0.5 - cy);
          if (dist <= radiusCells) {
            if (cell.biome !== biome) {
              cell.biome = biome;
              changed = true;
            }
            if (biome === "ash") {
              cell.ashTimer = 18;
            }
          }
        }
      }
      if (changed) this.dirty = true;
      return changed;
    }
    paintScarcity(worldX, worldY, radiusCells = 4.2) {
      const cx = worldX / CELL_W;
      const cy = worldY / CELL_H;
      const rCeil = Math.ceil(radiusCells);
      let changed = false;
      for (let r = Math.floor(cy) - rCeil; r <= Math.floor(cy) + rCeil; r++) {
        for (let c = Math.floor(cx) - rCeil; c <= Math.floor(cx) + rCeil; c++) {
          const cell = this.getCell(c, r);
          if (!cell) continue;
          const dist = Math.hypot(c + 0.5 - cx, r + 0.5 - cy);
          if (dist <= radiusCells) {
            const next = Math.min(1, cell.scarcity + 0.55);
            if (Math.abs(next - cell.scarcity) > 0.01) {
              cell.scarcity = next;
              changed = true;
            }
          }
        }
      }
      if (changed) this.dirty = true;
      return changed;
    }
    addPredatorZone(x, y) {
      if (this.predators.length >= 4) {
        this.predators.shift();
      }
      const zone = {
        id: this.nextPredatorId++,
        x: Math.max(80, Math.min(WORLD_W - 80, x)),
        y: Math.max(80, Math.min(WORLD_H - 80, y)),
        radius: 145,
        angle: Math.random() * Math.PI * 2,
        ttl: 45
      };
      this.predators.push(zone);
      return zone;
    }
    clearAllBarriers() {
      let changed = false;
      for (const cell of this.cells) {
        if (cell.barrier !== "none") {
          cell.barrier = "none";
          changed = true;
        }
      }
      if (changed) {
        this.recomputeRegions();
        this.dirty = true;
      }
      return changed;
    }
    /**
     * Builds a clean natural S-curved canyon ridge & contrasting biomes so players
     * can immediately see allopatric speciation in action via Quick Split or manual painting.
     */
    applyQuickSplit() {
      for (let r = 0; r < GRID_ROWS; r++) {
        const wave = Math.sin(r * 0.24) * 2.4;
        const centerCol = Math.round(GRID_COLS * 0.5 + wave);
        for (let dc = -1; dc <= 1; dc++) {
          const cell = this.getCell(centerCol + dc, r);
          if (cell) {
            cell.barrier = r > 14 && r < 23 && dc === 0 ? "river" : "canyon";
            if (cell.barrier === "canyon") cell.elevation = Math.min(1, cell.elevation + 0.35);
          }
        }
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.getCell(c, r);
          if (!cell) continue;
          if (c < centerCol - 4) {
            cell.biome = "alpine";
          } else if (c > centerCol + 4) {
            cell.biome = "arid";
          }
        }
      }
      this.recomputeRegions();
      this.dirty = true;
    }
    triggerRiverFlood() {
      let hasRiver = false;
      for (const cell of this.cells) {
        if (cell.barrier === "river") {
          cell.floodPulse = 3.2;
          hasRiver = true;
        }
      }
      if (hasRiver) this.dirty = true;
      return hasRiver;
    }
    update(dt) {
      let visualDirty = false;
      for (const cell of this.cells) {
        if (cell.ashTimer > 0) {
          cell.ashTimer = Math.max(0, cell.ashTimer - dt);
          if (cell.ashTimer === 0 && cell.biome === "ash") {
            cell.biome = "valley";
            visualDirty = true;
          }
        }
        if (cell.floodPulse > 0) {
          cell.floodPulse = Math.max(0, cell.floodPulse - dt);
          if (cell.floodPulse === 0) visualDirty = true;
        }
        if (cell.scarcity > 0) {
          cell.scarcity = Math.max(0, cell.scarcity - dt * 8e-3);
        }
      }
      for (let i = this.predators.length - 1; i >= 0; i--) {
        const p = this.predators[i];
        p.angle += dt * 0.85;
        p.ttl -= dt;
        if (p.ttl <= 0) {
          this.predators.splice(i, 1);
        }
      }
      if (visualDirty) this.dirty = true;
    }
    /**
     * 4-connected BFS flood fill to identify isolated geographic habitat regions.
     */
    recomputeRegions() {
      for (const cell of this.cells) {
        cell.regionId = -1;
      }
      this.regionSizes.clear();
      let nextRegion = 0;
      const queue = [];
      for (let i = 0; i < this.cells.length; i++) {
        const start = this.cells[i];
        if (start.barrier !== "none" || start.regionId !== -1) continue;
        const rid = nextRegion++;
        let count = 0;
        start.regionId = rid;
        queue.length = 0;
        queue.push(i);
        let head = 0;
        while (head < queue.length) {
          const curIdx = queue[head++];
          const cur = this.cells[curIdx];
          count++;
          const neighbors = [
            [cur.col - 1, cur.row],
            [cur.col + 1, cur.row],
            [cur.col, cur.row - 1],
            [cur.col, cur.row + 1]
          ];
          for (const [nc, nr] of neighbors) {
            if (!this.inBounds(nc, nr)) continue;
            const nIdx = this.idx(nc, nr);
            const nCell = this.cells[nIdx];
            if (nCell.barrier === "none" && nCell.regionId === -1) {
              nCell.regionId = rid;
              queue.push(nIdx);
            }
          }
        }
        this.regionSizes.set(rid, count);
      }
      let meaningful = 0;
      for (const sz of this.regionSizes.values()) {
        if (sz >= 24) meaningful++;
      }
      this.regionCount = Math.max(1, meaningful);
    }
    hasAnyBarrier() {
      for (const cell of this.cells) {
        if (cell.barrier !== "none") return true;
      }
      return false;
    }
  };

  // src/scenes/ValleyScene.ts
  var CLADE_TINT_HEX = [15918284, 9028794, 15902054, 12819432];
  var ValleyScene = class extends import_phaser.default.Scene {
    grid;
    sim;
    audioCtrl;
    activeTool = "canyon";
    climateSubMode = "arid";
    pressureSubMode = "predator";
    volcanoSubMode = "ash";
    playing = false;
    floorTile;
    biomeGraphics;
    riverGraphics;
    canyonLayer;
    pineLayer;
    creatureSprites = /* @__PURE__ */ new Map();
    crestGraphics;
    hawkSprites = /* @__PURE__ */ new Map();
    hawkShadows = /* @__PURE__ */ new Map();
    brushReticle;
    floatingNotes = [];
    ashPuffs = [];
    isPointerPainting = false;
    lastPaintSfxTime = 0;
    riverAnimPhase = 0;
    onResizeBound;
    onSongBound;
    onVolcanoBound;
    constructor() {
      super({ key: "ValleyScene" });
    }
    init(data) {
      if (data?.grid) this.grid = data.grid;
      if (data?.sim) this.sim = data.sim;
      if (data?.audioCtrl) this.audioCtrl = data.audioCtrl;
      this.isPointerPainting = false;
      this.lastPaintSfxTime = 0;
      this.floatingNotes = [];
      this.ashPuffs = [];
      this.creatureSprites.clear();
      this.hawkSprites.clear();
      this.hawkShadows.clear();
    }
    preload() {
      if (!this.textures.exists("valley_floor")) {
        this.load.image("valley_floor", "assets/backgrounds/valley_floor.png");
      }
      if (!this.textures.exists("squirrel_base")) {
        this.load.image("squirrel_base", "assets/sprites/squirrel_base.png");
      }
      if (!this.textures.exists("cichlid_base")) {
        this.load.image("cichlid_base", "assets/sprites/cichlid_base.png");
      }
      if (!this.textures.exists("predator_hawk")) {
        this.load.image("predator_hawk", "assets/sprites/predator_hawk.png");
      }
      if (!this.textures.exists("canyon_rock")) {
        this.load.image("canyon_rock", "assets/sprites/canyon_rock.png");
      }
      if (!this.textures.exists("pine_cluster")) {
        this.load.image("pine_cluster", "assets/sprites/pine_cluster.png");
      }
    }
    create() {
      this.floorTile = this.add.tileSprite(WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W, WORLD_H, "valley_floor");
      this.floorTile.setDepth(0);
      this.biomeGraphics = this.add.graphics().setDepth(2);
      this.riverGraphics = this.add.graphics().setDepth(4);
      this.pineLayer = this.add.container(0, 0).setDepth(6);
      this.canyonLayer = this.add.container(0, 0).setDepth(8);
      this.crestGraphics = this.add.graphics().setDepth(13);
      this.brushReticle = this.add.graphics().setDepth(30);
      this.rebuildTerrainVisuals();
      this.updateCameraLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.updateCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.input.on("pointerdown", (pointer) => {
        if (!this.playing) return;
        this.isPointerPainting = true;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.applyToolAt(wp.x, wp.y, true);
      });
      this.input.on("pointermove", (pointer) => {
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.drawBrushReticle(wp.x, wp.y);
        if (this.playing && this.isPointerPainting && pointer.isDown) {
          if (this.activeTool === "canyon" || this.activeTool === "river" || this.activeTool === "climate" || this.activeTool === "remove" || this.activeTool === "pressure" && this.pressureSubMode === "scarcity") {
            this.applyToolAt(wp.x, wp.y, false);
          }
        }
      });
      this.input.on("pointerup", () => {
        this.isPointerPainting = false;
      });
      this.onSongBound = (ev) => this.spawnSongNote(ev);
      this.onVolcanoBound = (ev) => this.spawnVolcanoPlume(ev.x, ev.y);
      this.sim.events.on("song", this.onSongBound);
      this.sim.events.on("volcano", this.onVolcanoBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.onSongBound) this.sim.events.off("song", this.onSongBound);
        if (this.onVolcanoBound) this.sim.events.off("volcano", this.onVolcanoBound);
      });
      this.game.events.emit("valley-ready");
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.riverAnimPhase += dt * 2.6;
      if (this.playing) {
        this.sim.step(dt);
      } else {
        const prevSpeed = this.sim.speed;
        this.sim.speed = 0.45;
        this.sim.step(dt);
        this.sim.speed = prevSpeed;
      }
      if (this.grid.dirty) {
        this.rebuildTerrainVisuals();
        this.grid.dirty = false;
      }
      this.renderRivers();
      this.syncCreatures();
      this.syncPredators();
      this.updateEffects(dt);
    }
    updateCameraLayout(viewW, viewH) {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoomX = viewW / WORLD_W;
      const zoomY = viewH / WORLD_H;
      const zoom = Math.max(Math.min(zoomX, zoomY), Math.min(zoomX, zoomY) * 1);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W * 0.5, WORLD_H * 0.5);
      cam.setBackgroundColor("#2c342a");
    }
    applyToolAt(worldX, worldY, isClick) {
      if (worldX < 0 || worldX > WORLD_W || worldY < 0 || worldY > WORLD_H) return;
      const now = performance.now();
      const canSfx = isClick || now - this.lastPaintSfxTime > 150;
      switch (this.activeTool) {
        case "canyon": {
          const changed = this.grid.paintBarrier(worldX, worldY, "canyon", 1.65);
          if (changed && canSfx) {
            this.audioCtrl.playSfx("canyon", { jitter: 0.14 });
            this.lastPaintSfxTime = now;
          }
          break;
        }
        case "river": {
          const changed = this.grid.paintBarrier(worldX, worldY, "river", 1.55);
          if (changed && canSfx) {
            this.audioCtrl.playSfx("river", { jitter: 0.15 });
            this.lastPaintSfxTime = now;
          }
          break;
        }
        case "climate": {
          const changed = this.grid.paintBiome(worldX, worldY, this.climateSubMode, 4.4);
          if (changed && canSfx) {
            this.audioCtrl.playSfx("climate", { jitter: 0.12 });
            this.lastPaintSfxTime = now;
          }
          break;
        }
        case "pressure": {
          if (this.pressureSubMode === "predator") {
            if (isClick) {
              this.grid.addPredatorZone(worldX, worldY);
              this.audioCtrl.playSfx("predator", { jitter: 0.08 });
            }
          } else {
            const changed = this.grid.paintScarcity(worldX, worldY, 4.4);
            if (changed && canSfx) {
              this.audioCtrl.playSfx("climate", { rate: 0.72, jitter: 0.1 });
              this.lastPaintSfxTime = now;
            }
          }
          break;
        }
        case "volcano": {
          if (!isClick) return;
          if (this.volcanoSubMode === "ash") {
            this.sim.triggerVolcanicAsh(worldX, worldY);
            this.audioCtrl.playSfx("volcano");
          } else {
            const count = this.sim.triggerIslandHop(worldX, worldY);
            if (count > 0) {
              this.audioCtrl.playSfx("climate", { rate: 1.25 });
              this.spawnIslandHopRing(worldX, worldY);
            }
          }
          break;
        }
        case "remove": {
          const changed = this.grid.paintBarrier(worldX, worldY, "none", 2.4);
          if (changed) {
            this.sim.notifyBarrierRemoved();
            if (canSfx) {
              this.audioCtrl.playSfx("remove", { jitter: 0.12 });
              this.lastPaintSfxTime = now;
            }
          }
          break;
        }
      }
    }
    drawBrushReticle(worldX, worldY) {
      this.brushReticle.clear();
      if (!this.playing) return;
      if (worldX < 0 || worldX > WORLD_W || worldY < 0 || worldY > WORLD_H) return;
      let radius = 42;
      let color = 14250296;
      if (this.activeTool === "river") {
        radius = 39;
        color = 2923191;
      } else if (this.activeTool === "climate") {
        radius = 108;
        color = this.climateSubMode === "arid" ? 14721347 : this.climateSubMode === "alpine" ? 3897973 : 7054184;
      } else if (this.activeTool === "pressure") {
        radius = this.pressureSubMode === "predator" ? 140 : 108;
        color = 12073770;
      } else if (this.activeTool === "volcano") {
        radius = this.volcanoSubMode === "ash" ? 115 : 54;
        color = this.volcanoSubMode === "ash" ? 6048583 : 9134015;
      } else if (this.activeTool === "remove") {
        radius = 60;
        color = 5023339;
      }
      this.brushReticle.lineStyle(2.5, color, 0.85);
      this.brushReticle.strokeCircle(worldX, worldY, radius);
      this.brushReticle.fillStyle(color, 0.1);
      this.brushReticle.fillCircle(worldX, worldY, radius);
    }
    rebuildTerrainVisuals() {
      this.biomeGraphics.clear();
      this.canyonLayer.removeAll(true);
      this.pineLayer.removeAll(true);
      for (const cell of this.grid.cells) {
        const x = cell.col * CELL_W;
        const y = cell.row * CELL_H;
        if (cell.biome === "arid") {
          this.biomeGraphics.fillStyle(15051084, 0.38);
          this.biomeGraphics.fillRect(x, y, CELL_W, CELL_H);
        } else if (cell.biome === "alpine") {
          this.biomeGraphics.fillStyle(2973272, 0.34);
          this.biomeGraphics.fillRect(x, y, CELL_W, CELL_H);
        } else if (cell.biome === "ash") {
          this.biomeGraphics.fillStyle(3813936, 0.58);
          this.biomeGraphics.fillRect(x, y, CELL_W, CELL_H);
        }
        if (cell.scarcity > 0.15 && cell.barrier === "none") {
          this.biomeGraphics.lineStyle(1.5, 9197096, cell.scarcity * 0.45);
          this.biomeGraphics.lineBetween(x + 4, y + CELL_H - 4, x + CELL_W - 4, y + 4);
        }
        const right = this.grid.getCell(cell.col + 1, cell.row);
        const down = this.grid.getCell(cell.col, cell.row + 1);
        if (right && right.biome !== cell.biome) {
          this.biomeGraphics.lineStyle(1.5, 3812640, 0.25);
          this.biomeGraphics.lineBetween(x + CELL_W, y, x + CELL_W, y + CELL_H);
        }
        if (down && down.biome !== cell.biome) {
          this.biomeGraphics.lineStyle(1.5, 3812640, 0.25);
          this.biomeGraphics.lineBetween(x, y + CELL_H, x + CELL_W, y + CELL_H);
        }
      }
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid.getCell(c, r);
          if (!cell) continue;
          const cx = c * CELL_W + CELL_W * 0.5;
          const cy = r * CELL_H + CELL_H * 0.5;
          if (cell.barrier === "canyon") {
            this.biomeGraphics.fillStyle(4006933, 0.42);
            this.biomeGraphics.fillCircle(cx + 3, cy + 4, CELL_W * 0.72);
            if ((c + r) % 2 === 0) {
              const rock = this.add.image(cx, cy, "canyon_rock");
              const seed = (c * 37 + r * 73) % 100 / 100;
              rock.setScale(0.22 + seed * 0.08);
              rock.setRotation(seed * Math.PI * 2);
              this.canyonLayer.add(rock);
            }
          } else if (cell.barrier === "none" && cell.biome === "alpine" && (c * 13 + r * 29) % 19 === 0) {
            const pine = this.add.image(cx, cy, "pine_cluster");
            pine.setScale(0.18 + (c + r) % 3 * 0.03);
            pine.setAlpha(0.88);
            this.pineLayer.add(pine);
          }
        }
      }
    }
    renderRivers() {
      this.riverGraphics.clear();
      const phase = this.riverAnimPhase;
      for (const cell of this.grid.cells) {
        if (cell.barrier !== "river") continue;
        const cx = cell.col * CELL_W + CELL_W * 0.5;
        const cy = cell.row * CELL_H + CELL_H * 0.5;
        const surge = cell.floodPulse > 0 ? 1.32 : 1;
        this.riverGraphics.fillStyle(2121070, 0.65);
        this.riverGraphics.fillCircle(cx, cy, CELL_W * 0.78 * surge);
        this.riverGraphics.fillStyle(cell.floodPulse > 0 ? 5686236 : 3775669, 0.92);
        this.riverGraphics.fillCircle(cx, cy, CELL_W * 0.62 * surge);
        const waveOffset = Math.sin(phase + cell.row * 0.7 + cell.col * 0.4) * 5;
        this.riverGraphics.lineStyle(2, 15268863, 0.6);
        this.riverGraphics.lineBetween(cx - 4, cy - 5 + waveOffset, cx + 4, cy + 5 + waveOffset);
      }
    }
    syncCreatures() {
      const aliveIds = /* @__PURE__ */ new Set();
      const texKey = this.sim.speciesMode === "squirrel" ? "squirrel_base" : "cichlid_base";
      this.crestGraphics.clear();
      for (const c of this.sim.creatures) {
        aliveIds.add(c.id);
        let sprite = this.creatureSprites.get(c.id);
        if (!sprite) {
          sprite = this.add.sprite(c.x, c.y, texKey);
          sprite.setDepth(12);
          this.creatureSprites.set(c.id, sprite);
        } else if (sprite.texture.key !== texKey) {
          sprite.setTexture(texKey);
        }
        sprite.setPosition(c.x, c.y);
        sprite.setRotation(c.angle + Math.PI * 0.5);
        const baseScale = this.sim.speciesMode === "squirrel" ? 0.165 : 0.16;
        const scaleX = baseScale * (0.82 + c.genome.bodySize * 0.36);
        const scaleY = baseScale * (0.82 + c.genome.earTailSize * 0.42);
        sprite.setScale(scaleX, scaleY);
        const tint = this.computePhenotypeTint(c);
        sprite.setTint(tint);
        if (c.cladeId > 0) {
          const cladeHex = CLADE_TINT_HEX[c.cladeId] ?? 15918284;
          this.crestGraphics.lineStyle(1.6, cladeHex, 0.55);
          this.crestGraphics.strokeCircle(c.x, c.y, 14 + c.genome.crestMark * 4);
        }
      }
      for (const [id, sprite] of this.creatureSprites.entries()) {
        if (!aliveIds.has(id)) {
          sprite.destroy();
          this.creatureSprites.delete(id);
        }
      }
    }
    computePhenotypeTint(c) {
      const t = c.genome.coatTone;
      let r;
      let g;
      let b;
      if (t < 0.5) {
        const k = t * 2;
        r = Math.round(247 + (220 - 247) * k);
        g = Math.round(216 + (185 - 216) * k);
        b = Math.round(156 + (138 - 156) * k);
      } else {
        const k = (t - 0.5) * 2;
        r = Math.round(220 + (103 - 220) * k);
        g = Math.round(185 + (141 - 185) * k);
        b = Math.round(138 + (148 - 138) * k);
      }
      return import_phaser.default.Display.Color.GetColor(r, g, b);
    }
    syncPredators() {
      const activeIds = /* @__PURE__ */ new Set();
      for (const p of this.grid.predators) {
        activeIds.add(p.id);
        const hx = p.x + Math.cos(p.angle) * (p.radius * 0.58);
        const hy = p.y + Math.sin(p.angle) * (p.radius * 0.58);
        let shadow = this.hawkShadows.get(p.id);
        if (!shadow) {
          shadow = this.add.ellipse(hx + 16, hy + 22, 46, 28, 1709072, 0.25).setDepth(15);
          this.hawkShadows.set(p.id, shadow);
        }
        shadow.setPosition(hx + 18, hy + 24);
        let hawk = this.hawkSprites.get(p.id);
        if (!hawk) {
          hawk = this.add.sprite(hx, hy, "predator_hawk").setScale(0.28).setDepth(22);
          this.hawkSprites.set(p.id, hawk);
        }
        hawk.setPosition(hx, hy);
        hawk.setRotation(p.angle + Math.PI);
      }
      for (const [id, hawk] of this.hawkSprites.entries()) {
        if (!activeIds.has(id)) {
          hawk.destroy();
          this.hawkSprites.delete(id);
          const sh = this.hawkShadows.get(id);
          if (sh) {
            sh.destroy();
            this.hawkShadows.delete(id);
          }
        }
      }
    }
    spawnSongNote(ev) {
      if (this.floatingNotes.length > 26) return;
      const symbol = ev.rejected ? "\u2715" : ev.songRhythm > 0.55 ? "\u266B" : "\u266A";
      const colors = ["#f7f1e3", "#52e0c4", "#ff9d4d", "#d39bff"];
      const color = ev.rejected ? "#ff5959" : colors[ev.cladeId] ?? "#f7f1e3";
      const txt = this.add.text(ev.x, ev.y - 12, symbol, {
        fontFamily: "Space Mono, monospace",
        fontSize: ev.rejected ? "18px" : "16px",
        color,
        stroke: "#231f1a",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(24);
      this.floatingNotes.push({
        text: txt,
        life: 0,
        maxLife: 1.15,
        vy: -24,
        vx: (Math.random() - 0.5) * 14
      });
      if (this.playing && !ev.rejected && Math.random() < 0.35) {
        this.audioCtrl.playMatingSongChime(ev.songPitch, ev.songRhythm);
      }
    }
    spawnVolcanoPlume(x, y) {
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 20 + Math.random() * 65;
        const puff = this.add.circle(x, y, 10 + Math.random() * 14, i % 3 === 0 ? 14245177 : 3879728, 0.75).setDepth(25);
        this.ashPuffs.push({
          gfx: puff,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 12
        });
      }
    }
    spawnIslandHopRing(x, y) {
      const ring = this.add.circle(x, y, 14, 9134015, 0.35).setDepth(25);
      ring.setStrokeStyle(3, 15259135, 0.9);
      this.tweens.add({
        targets: ring,
        scale: 3.4,
        alpha: 0,
        duration: 650,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    updateEffects(dt) {
      for (let i = this.floatingNotes.length - 1; i >= 0; i--) {
        const n = this.floatingNotes[i];
        n.life += dt;
        n.text.x += n.vx * dt;
        n.text.y += n.vy * dt;
        n.text.setAlpha(Math.max(0, 1 - n.life / n.maxLife));
        if (n.life >= n.maxLife) {
          n.text.destroy();
          this.floatingNotes.splice(i, 1);
        }
      }
      for (let i = this.ashPuffs.length - 1; i >= 0; i--) {
        const p = this.ashPuffs[i];
        p.life += dt;
        p.gfx.x += p.vx * dt;
        p.gfx.y += p.vy * dt;
        p.gfx.setScale(1 + p.life / p.maxLife * 1.4);
        p.gfx.setAlpha(Math.max(0, 0.75 * (1 - p.life / p.maxLife)));
        if (p.life >= p.maxLife) {
          p.gfx.destroy();
          this.ashPuffs.splice(i, 1);
        }
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/sim/EvolutionSim.ts
  var CLADE_COLORS = ["#c69c6d", "#3e847b", "#d97138", "#8b5fbf"];
  var CLADE_NAMES_SQUIRREL = [
    "Ancestral Valley Squirrel",
    "Alpine Pine Squirrel",
    "Mesa Canyon Squirrel",
    "Plateau Founder Squirrel"
  ];
  var CLADE_NAMES_CICHLID = [
    "Ancestral Rift Cichlid",
    "Deep Sapphire Cichlid",
    "Sunlit Amber Cichlid",
    "Atoll Founder Cichlid"
  ];
  function clamp012(v) {
    return Math.max(0, Math.min(1, v));
  }
  function circularDist01(a, b) {
    const d = Math.abs(a - b);
    return Math.min(d, 1 - d);
  }
  function cloneGenome(g) {
    return {
      coatTone: g.coatTone,
      earTailSize: g.earTailSize,
      bodySize: g.bodySize,
      crestMark: g.crestMark,
      songPitch: g.songPitch,
      songRhythm: g.songRhythm,
      breedSeason: g.breedSeason,
      danceStyle: g.danceStyle,
      geneticSeq: [...g.geneticSeq]
    };
  }
  function createAncestralGenome() {
    return {
      coatTone: 0.48 + (Math.random() - 0.5) * 0.08,
      earTailSize: 0.5 + (Math.random() - 0.5) * 0.08,
      bodySize: 0.5 + (Math.random() - 0.5) * 0.08,
      crestMark: 0.25 + (Math.random() - 0.5) * 0.08,
      songPitch: 0.5 + (Math.random() - 0.5) * 0.06,
      songRhythm: 0.5 + (Math.random() - 0.5) * 0.06,
      breedSeason: 0.45 + (Math.random() - 0.5) * 0.06,
      danceStyle: 0.5 + (Math.random() - 0.5) * 0.06,
      geneticSeq: Array.from({ length: 8 }, () => 0.5 + (Math.random() - 0.5) * 0.06)
    };
  }
  function biomeOptima(biome) {
    switch (biome) {
      case "arid":
        return {
          coatTone: 0.08,
          earTailSize: 0.94,
          bodySize: 0.24,
          breedSeason: 0.12,
          songPitch: 0.88,
          songRhythm: 0.86,
          danceStyle: 0.88,
          crestMark: 0.85
        };
      case "alpine":
        return {
          coatTone: 0.94,
          earTailSize: 0.08,
          bodySize: 0.86,
          breedSeason: 0.64,
          songPitch: 0.14,
          songRhythm: 0.16,
          danceStyle: 0.14,
          crestMark: 0.72
        };
      case "ash":
        return {
          coatTone: 0.82,
          earTailSize: 0.45,
          bodySize: 0.42,
          breedSeason: 0.82,
          songPitch: 0.28,
          songRhythm: 0.78,
          danceStyle: 0.75,
          crestMark: 0.92
        };
      default:
        return {
          coatTone: 0.48,
          earTailSize: 0.5,
          bodySize: 0.5,
          breedSeason: 0.45,
          songPitch: 0.5,
          songRhythm: 0.5,
          danceStyle: 0.5,
          crestMark: 0.28
        };
    }
  }
  var EvolutionSim = class {
    grid;
    events = new eventemitter3_default();
    creatures = [];
    millennia = 0;
    // in kyr (thousands of years)
    speed = 1;
    speciesMode = "squirrel";
    metrics = {
      geneFlow: 100,
      behavioral: 0,
      temporal: 0,
      genetic: 0,
      combined: 0,
      regionCount: 1,
      speciesCount: 1,
      speciationAchieved: false,
      barrierTested: false,
      barrierTestResult: "none",
      hybridAttempts: 0,
      hybridRejections: 0
    };
    branches = [];
    nextCreatureId = 1;
    metricAccum = 0;
    floodTimer = 18;
    hadSplitBeforeRemoval = false;
    splitStartKyr = null;
    founderCladeCreated = false;
    speciationNotified = false;
    testResultNotified = false;
    constructor(grid) {
      this.grid = grid;
      this.reset();
    }
    reset() {
      this.grid.reset();
      this.creatures = [];
      this.millennia = 0;
      this.metricAccum = 0;
      this.floodTimer = 18;
      this.hadSplitBeforeRemoval = false;
      this.splitStartKyr = null;
      this.founderCladeCreated = false;
      this.speciationNotified = false;
      this.testResultNotified = false;
      this.metrics = {
        geneFlow: 100,
        behavioral: 0,
        temporal: 0,
        genetic: 0,
        combined: 0,
        regionCount: 1,
        speciesCount: 1,
        speciationAchieved: false,
        barrierTested: false,
        barrierTestResult: "none",
        hybridAttempts: 0,
        hybridRejections: 0
      };
      const names = this.speciesMode === "squirrel" ? CLADE_NAMES_SQUIRREL : CLADE_NAMES_CICHLID;
      this.branches = [
        {
          id: 0,
          parentId: null,
          name: names[0],
          color: CLADE_COLORS[0],
          startKyr: 0,
          divergence: 0,
          population: 56,
          speciated: false,
          dominantBiome: "valley",
          avgSongPitch: 0.5
        }
      ];
      for (let i = 0; i < 56; i++) {
        const x = 140 + Math.random() * (WORLD_W - 280);
        const y = 120 + Math.random() * (WORLD_H - 240);
        this.spawnCreature(x, y, createAncestralGenome(), 0);
      }
      this.recomputeMetrics();
    }
    setSpeciesMode(mode) {
      if (this.speciesMode === mode) return;
      this.speciesMode = mode;
      const names = mode === "squirrel" ? CLADE_NAMES_SQUIRREL : CLADE_NAMES_CICHLID;
      for (const b of this.branches) {
        b.name = names[b.id] ?? b.name;
      }
      this.events.emit("speciesModeChanged", mode);
    }
    spawnCreature(x, y, genome, cladeId) {
      const cell = this.grid.getCellAtWorld(x, y);
      const angle = Math.random() * Math.PI * 2;
      const c = {
        id: this.nextCreatureId++,
        x,
        y,
        vx: Math.cos(angle) * 28,
        vy: Math.sin(angle) * 28,
        angle,
        age: Math.random() * 14,
        energy: 0.75 + Math.random() * 0.25,
        matingCooldown: 2 + Math.random() * 4,
        songTimer: 1.5 + Math.random() * 5,
        regionId: cell ? cell.regionId : 0,
        cladeId,
        genome,
        alertness: 0.4 + Math.random() * 0.2,
        alive: true
      };
      this.creatures.push(c);
      return c;
    }
    /**
     * Volcanic ash blast: localized mass die-off bottleneck + rapid drift on survivors.
     */
    triggerVolcanicAsh(worldX, worldY) {
      this.grid.paintBiome(worldX, worldY, "ash", 4.5);
      let casualties = 0;
      for (const c of this.creatures) {
        if (!c.alive) continue;
        const d = Math.hypot(c.x - worldX, c.y - worldY);
        if (d < 155) {
          if (Math.random() < 0.62 && this.creatures.length - casualties > 16) {
            c.alive = false;
            casualties++;
          } else {
            for (let i = 0; i < c.genome.geneticSeq.length; i++) {
              c.genome.geneticSeq[i] = clamp012(c.genome.geneticSeq[i] + (Math.random() - 0.5) * 0.22);
            }
            c.genome.coatTone = clamp012(c.genome.coatTone + 0.14);
          }
        }
      }
      this.creatures = this.creatures.filter((c) => c.alive);
      this.events.emit("volcano", { x: worldX, y: worldY, casualties });
      return casualties;
    }
    /**
     * Island Hopping: transfers a small founder group onto a target pocket plateau
     * with immediate Founder Effect divergence.
     */
    triggerIslandHop(worldX, worldY) {
      if (!this.grid.isPassableWorld(worldX, worldY)) return 0;
      if (this.creatures.length === 0) return 0;
      const source = this.creatures[Math.floor(Math.random() * this.creatures.length)];
      const founderBase = cloneGenome(source.genome);
      founderBase.coatTone = clamp012(founderBase.coatTone + (Math.random() > 0.5 ? 0.22 : -0.22));
      founderBase.songPitch = clamp012(founderBase.songPitch + (Math.random() > 0.5 ? 0.25 : -0.25));
      founderBase.breedSeason = (founderBase.breedSeason + 0.28) % 1;
      for (let i = 0; i < founderBase.geneticSeq.length; i++) {
        founderBase.geneticSeq[i] = clamp012(founderBase.geneticSeq[i] + (Math.random() - 0.5) * 0.3);
      }
      const cladeId = 3;
      let spawned = 0;
      for (let i = 0; i < 6; i++) {
        if (this.creatures.length >= 96) break;
        const ox = worldX + (Math.random() - 0.5) * 44;
        const oy = worldY + (Math.random() - 0.5) * 44;
        if (this.grid.isPassableWorld(ox, oy)) {
          const g = cloneGenome(founderBase);
          g.coatTone = clamp012(g.coatTone + (Math.random() - 0.5) * 0.06);
          this.spawnCreature(ox, oy, g, cladeId);
          spawned++;
        }
      }
      if (spawned > 0 && !this.founderCladeCreated) {
        this.founderCladeCreated = true;
        const names = this.speciesMode === "squirrel" ? CLADE_NAMES_SQUIRREL : CLADE_NAMES_CICHLID;
        this.branches.push({
          id: 3,
          parentId: 0,
          name: names[3],
          color: CLADE_COLORS[3],
          startKyr: this.millennia,
          divergence: 0.35,
          population: spawned,
          speciated: false,
          dominantBiome: this.grid.getCellAtWorld(worldX, worldY)?.biome ?? "valley",
          avgSongPitch: founderBase.songPitch
        });
      }
      this.events.emit("islandHop", { x: worldX, y: worldY, count: spawned });
      return spawned;
    }
    notifyBarrierRemoved() {
      if (this.hadSplitBeforeRemoval && this.grid.regionCount === 1) {
        this.metrics.barrierTested = true;
      }
    }
    step(rawDt) {
      const dt = Math.min(rawDt, 0.08) * this.speed;
      if (dt <= 0) return;
      this.millennia += dt * 2.4;
      this.grid.update(dt);
      this.floodTimer -= dt;
      if (this.floodTimer <= 0) {
        this.floodTimer = 14 + Math.random() * 10;
        if (this.grid.triggerRiverFlood()) {
          let washedCount = 0;
          for (const c of this.creatures) {
            const cell = this.grid.getCellAtWorld(c.x, c.y);
            if (!cell) continue;
            const nearRiver = this.grid.getCell(cell.col - 1, cell.row)?.barrier === "river" || this.grid.getCell(cell.col + 1, cell.row)?.barrier === "river" || this.grid.getCell(cell.col, cell.row - 1)?.barrier === "river" || this.grid.getCell(cell.col, cell.row + 1)?.barrier === "river";
            if (nearRiver) {
              c.vy += 45;
              if (Math.random() < 0.25 && this.creatures.length - washedCount > 18) {
                c.alive = false;
                washedCount++;
              }
            }
          }
          if (washedCount > 0) {
            this.creatures = this.creatures.filter((c) => c.alive);
            this.events.emit("flood", { washedCount });
          }
        }
      }
      if (this.grid.regionCount >= 2 && !this.hadSplitBeforeRemoval) {
        this.hadSplitBeforeRemoval = true;
        this.splitStartKyr = this.millennia;
        this.ensureSplitBranches();
      }
      const newborn = [];
      const maxPop = 88;
      for (const c of this.creatures) {
        if (!c.alive) continue;
        c.age += dt;
        c.matingCooldown = Math.max(0, c.matingCooldown - dt);
        c.songTimer -= dt;
        const cell = this.grid.getCellAtWorld(c.x, c.y);
        if (cell && cell.barrier !== "none") {
          this.nudgeOutOfBarrier(c);
        }
        const curCell = this.grid.getCellAtWorld(c.x, c.y);
        if (curCell) {
          c.regionId = curCell.regionId;
          if (this.grid.regionCount >= 2 && c.cladeId === 0) {
            c.cladeId = c.x < WORLD_W * 0.5 ? 1 : 2;
          }
        }
        const turn = (Math.random() - 0.5) * 2.6 * dt;
        const speedMag = 26 + (1 - c.genome.bodySize) * 18;
        let desiredAngle = c.angle + turn;
        for (const pred of this.grid.predators) {
          const dx = c.x - pred.x;
          const dy = c.y - pred.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pred.radius) {
            desiredAngle = Math.atan2(dy, dx);
            const opt2 = biomeOptima(curCell?.biome ?? "valley");
            const camoMismatch = Math.abs(c.genome.coatTone - opt2.coatTone);
            const risk = (0.045 + camoMismatch * 0.22 - c.alertness * 0.04) * dt;
            if (Math.random() < risk && this.creatures.length > 20) {
              c.alive = false;
              break;
            }
            c.alertness = clamp012(c.alertness + dt * 0.03);
          }
        }
        if (!c.alive) continue;
        const nx = c.x + Math.cos(desiredAngle) * speedMag * dt;
        const ny = c.y + Math.sin(desiredAngle) * speedMag * dt;
        if (this.grid.isPassableWorld(nx, ny)) {
          c.x = nx;
          c.y = ny;
          c.angle = desiredAngle;
        } else {
          c.angle += Math.PI * 0.65 + (Math.random() - 0.5) * 0.8;
        }
        const biome = curCell?.biome ?? "valley";
        const opt = biomeOptima(biome);
        const scarcity = curCell?.scarcity ?? 0;
        const isIsolated = this.grid.regionCount >= 2 || this.metrics.combined > 85;
        const adaptRate = (isIsolated ? 0.052 : 0.012) * (1 + scarcity * 0.9) * dt;
        if (biome !== "valley" || isIsolated) {
          const cladeBias = c.cladeId === 1 ? -1 : c.cladeId === 2 ? 1 : 0.6;
          const targetCoat = biome === "valley" ? clamp012(0.5 + cladeBias * 0.32) : opt.coatTone;
          const targetEar = biome === "valley" ? clamp012(0.5 + cladeBias * 0.34) : opt.earTailSize;
          const targetBody = biome === "valley" ? clamp012(0.5 - cladeBias * 0.28) : opt.bodySize;
          const targetSongPitch = biome === "valley" ? clamp012(0.5 + cladeBias * 0.42) : opt.songPitch;
          const targetSongRhythm = biome === "valley" ? clamp012(0.5 + cladeBias * 0.4) : opt.songRhythm;
          const targetDance = biome === "valley" ? clamp012(0.5 + cladeBias * 0.42) : opt.danceStyle;
          const targetSeason = biome === "valley" ? (0.45 + cladeBias * 0.25 + 1) % 1 : opt.breedSeason;
          c.genome.coatTone = clamp012(c.genome.coatTone + (targetCoat - c.genome.coatTone) * adaptRate);
          c.genome.earTailSize = clamp012(c.genome.earTailSize + (targetEar - c.genome.earTailSize) * adaptRate);
          c.genome.bodySize = clamp012(c.genome.bodySize + (targetBody - c.genome.bodySize) * adaptRate);
          c.genome.crestMark = clamp012(c.genome.crestMark + (opt.crestMark - c.genome.crestMark) * adaptRate * 0.8);
          c.genome.songPitch = clamp012(c.genome.songPitch + (targetSongPitch - c.genome.songPitch) * adaptRate * 1.15);
          c.genome.songRhythm = clamp012(c.genome.songRhythm + (targetSongRhythm - c.genome.songRhythm) * adaptRate * 1.15);
          c.genome.danceStyle = clamp012(c.genome.danceStyle + (targetDance - c.genome.danceStyle) * adaptRate * 1.15);
          const seasonDiff = (targetSeason - c.genome.breedSeason + 1.5) % 1 - 0.5;
          c.genome.breedSeason = (c.genome.breedSeason + seasonDiff * adaptRate * 1.2 + 1) % 1;
          for (let l = 0; l < c.genome.geneticSeq.length; l++) {
            const locusTarget = c.cladeId === 1 ? l % 2 === 0 ? 0.1 : 0.9 : c.cladeId === 2 ? l % 2 === 0 ? 0.9 : 0.1 : l % 3 === 0 ? 0.92 : 0.15;
            c.genome.geneticSeq[l] = clamp012(
              c.genome.geneticSeq[l] + (locusTarget - c.genome.geneticSeq[l]) * adaptRate * 0.95
            );
          }
        }
        if (c.songTimer <= 0) {
          c.songTimer = 3.2 + Math.random() * 4.5;
          this.events.emit("song", {
            x: c.x,
            y: c.y,
            cladeId: c.cladeId,
            songPitch: c.genome.songPitch,
            songRhythm: c.genome.songRhythm
          });
        }
        if (c.matingCooldown <= 0 && this.creatures.length + newborn.length < maxPop) {
          const partner = this.findNearbyMate(c);
          if (partner) {
            const compat = this.computeCompatibility(c.genome, partner.genome);
            const crossClade = c.cladeId !== partner.cladeId && c.cladeId !== 0 && partner.cladeId !== 0;
            if (crossClade) {
              this.metrics.hybridAttempts++;
            }
            if (compat >= 0.42 && Math.random() < compat) {
              c.matingCooldown = 6.5;
              partner.matingCooldown = 6.5;
              const childGenome = this.recombine(c.genome, partner.genome);
              const childClade = crossClade ? 0 : c.cladeId;
              if (crossClade && this.metrics.barrierTested && this.metrics.combined < 85) {
                c.cladeId = 0;
                partner.cladeId = 0;
              }
              const child = this.spawnDeferredChild(c.x, c.y, childGenome, childClade);
              newborn.push(child);
            } else if (crossClade) {
              this.metrics.hybridRejections++;
              c.matingCooldown = 2.5;
              this.events.emit("song", {
                x: (c.x + partner.x) * 0.5,
                y: (c.y + partner.y) * 0.5,
                cladeId: c.cladeId,
                songPitch: c.genome.songPitch,
                songRhythm: c.genome.songRhythm,
                rejected: true
              });
            }
          }
        }
        if (c.age > 34 + Math.random() * 14 && this.creatures.length > 26) {
          c.alive = false;
        }
      }
      if (newborn.length > 0) {
        for (const n of newborn) this.creatures.push(n);
      }
      this.creatures = this.creatures.filter((c) => c.alive);
      if (this.creatures.length < 22) {
        const ref = this.creatures[0];
        const g = ref ? cloneGenome(ref.genome) : createAncestralGenome();
        const x = 140 + Math.random() * (WORLD_W - 280);
        const y = 120 + Math.random() * (WORLD_H - 240);
        if (this.grid.isPassableWorld(x, y)) {
          this.spawnCreature(x, y, g, ref ? ref.cladeId : 0);
        }
      }
      this.metricAccum += rawDt;
      if (this.metricAccum >= 0.25) {
        this.metricAccum = 0;
        this.recomputeMetrics();
      }
    }
    spawnDeferredChild(x, y, genome, cladeId) {
      const cell = this.grid.getCellAtWorld(x, y);
      const angle = Math.random() * Math.PI * 2;
      return {
        id: this.nextCreatureId++,
        x,
        y,
        vx: Math.cos(angle) * 28,
        vy: Math.sin(angle) * 28,
        angle,
        age: 0,
        energy: 0.9,
        matingCooldown: 4,
        songTimer: 2 + Math.random() * 3,
        regionId: cell ? cell.regionId : 0,
        cladeId,
        genome,
        alertness: 0.45,
        alive: true
      };
    }
    findNearbyMate(c) {
      let best = null;
      let bestDist = 85;
      for (const other of this.creatures) {
        if (other.id === c.id || !other.alive || other.matingCooldown > 0) continue;
        if (other.regionId !== c.regionId) continue;
        const d = Math.hypot(other.x - c.x, other.y - c.y);
        if (d < bestDist) {
          bestDist = d;
          best = other;
        }
      }
      return best;
    }
    computeCompatibility(a, b) {
      const behavDist = (Math.abs(a.songPitch - b.songPitch) + Math.abs(a.songRhythm - b.songRhythm) + Math.abs(a.danceStyle - b.danceStyle)) / 3;
      const tempDist = circularDist01(a.breedSeason, b.breedSeason) * 2;
      let genSum = 0;
      for (let i = 0; i < a.geneticSeq.length; i++) {
        genSum += Math.abs(a.geneticSeq[i] - b.geneticSeq[i]);
      }
      const genDist = genSum / a.geneticSeq.length;
      const totalDiv = behavDist * 0.36 + tempDist * 0.3 + genDist * 0.34;
      return clamp012(1 - totalDiv * 1.45);
    }
    recombine(a, b) {
      const mut = (v, mag = 0.035) => clamp012(v + (Math.random() - 0.5) * mag);
      return {
        coatTone: mut((a.coatTone + b.coatTone) * 0.5),
        earTailSize: mut((a.earTailSize + b.earTailSize) * 0.5),
        bodySize: mut((a.bodySize + b.bodySize) * 0.5),
        crestMark: mut((a.crestMark + b.crestMark) * 0.5),
        songPitch: mut((a.songPitch + b.songPitch) * 0.5, 0.045),
        songRhythm: mut((a.songRhythm + b.songRhythm) * 0.5, 0.045),
        breedSeason: (a.breedSeason + ((b.breedSeason - a.breedSeason + 1.5) % 1 - 0.5) * 0.5 + (Math.random() - 0.5) * 0.04 + 1) % 1,
        danceStyle: mut((a.danceStyle + b.danceStyle) * 0.5, 0.045),
        geneticSeq: a.geneticSeq.map((val, i) => mut((val + b.geneticSeq[i]) * 0.5, 0.05))
      };
    }
    nudgeOutOfBarrier(c) {
      const step = 26;
      for (let r = 1; r <= 6; r++) {
        const dirs = [
          [r * step, 0],
          [-r * step, 0],
          [0, r * step],
          [0, -r * step]
        ];
        for (const [dx, dy] of dirs) {
          if (this.grid.isPassableWorld(c.x + dx, c.y + dy)) {
            c.x += dx;
            c.y += dy;
            return;
          }
        }
      }
    }
    ensureSplitBranches() {
      if (this.branches.some((b) => b.id === 1)) return;
      const names = this.speciesMode === "squirrel" ? CLADE_NAMES_SQUIRREL : CLADE_NAMES_CICHLID;
      const startKyr = this.splitStartKyr ?? this.millennia;
      this.branches.push(
        {
          id: 1,
          parentId: 0,
          name: names[1],
          color: CLADE_COLORS[1],
          startKyr,
          divergence: 0.05,
          population: 0,
          speciated: false,
          dominantBiome: "alpine",
          avgSongPitch: 0.5
        },
        {
          id: 2,
          parentId: 0,
          name: names[2],
          color: CLADE_COLORS[2],
          startKyr,
          divergence: 0.05,
          population: 0,
          speciated: false,
          dominantBiome: "arid",
          avgSongPitch: 0.5
        }
      );
    }
    recomputeMetrics() {
      this.metrics.regionCount = this.grid.regionCount;
      const groups = /* @__PURE__ */ new Map();
      for (const c of this.creatures) {
        const key = c.cladeId > 0 ? c.cladeId : this.grid.regionCount >= 2 ? c.x < WORLD_W * 0.5 ? 1 : 2 : 0;
        const list = groups.get(key) ?? [];
        list.push(c);
        groups.set(key, list);
      }
      for (const b of this.branches) {
        const list = groups.get(b.id) ?? [];
        b.population = list.length;
        if (list.length > 0) {
          b.avgSongPitch = list.reduce((acc, c) => acc + c.genome.songPitch, 0) / list.length;
        }
      }
      const sortedClades = [...groups.entries()].filter(([id, list]) => id !== 0 && list.length >= 3).sort((a, b) => b[1].length - a[1].length);
      if (sortedClades.length >= 2) {
        const popA = sortedClades[0][1];
        const popB = sortedClades[1][1];
        const meanA = this.meanGenome(popA);
        const meanB = this.meanGenome(popB);
        const behavRaw = (Math.abs(meanA.songPitch - meanB.songPitch) + Math.abs(meanA.songRhythm - meanB.songRhythm) + Math.abs(meanA.danceStyle - meanB.danceStyle)) / 3;
        const behavioral = clamp012(behavRaw / 0.66) * 100;
        const tempRaw = circularDist01(meanA.breedSeason, meanB.breedSeason) * 2;
        const temporal = clamp012(tempRaw / 0.72) * 100;
        let genSum = 0;
        for (let i = 0; i < meanA.geneticSeq.length; i++) {
          genSum += Math.abs(meanA.geneticSeq[i] - meanB.geneticSeq[i]);
        }
        const genRaw = genSum / meanA.geneticSeq.length;
        const genetic = clamp012(genRaw / 0.68) * 100;
        const combined = clamp012((behavioral * 0.36 + temporal * 0.3 + genetic * 0.34) / 100) * 100;
        this.metrics.behavioral = Math.round(behavioral);
        this.metrics.temporal = Math.round(temporal);
        this.metrics.genetic = Math.round(genetic);
        this.metrics.combined = Math.round(combined);
        if (this.grid.regionCount >= 2) {
          this.metrics.geneFlow = 0;
        } else {
          this.metrics.geneFlow = Math.round(Math.max(0, 100 - combined * 1.08));
        }
        for (const b of this.branches) {
          if (b.id > 0) {
            b.divergence = combined / 100;
            if (combined >= 96) b.speciated = true;
          }
        }
        if (combined >= 96 && !this.metrics.speciationAchieved) {
          this.metrics.speciationAchieved = true;
          this.metrics.speciesCount = Math.max(2, sortedClades.length);
          if (!this.speciationNotified) {
            this.speciationNotified = true;
            this.events.emit("speciationAchieved", this.metrics);
          }
        } else if (this.metrics.speciationAchieved) {
          this.metrics.speciesCount = Math.max(2, sortedClades.length);
        }
        if (this.metrics.barrierTested && this.grid.regionCount === 1 && !this.testResultNotified) {
          if (combined >= 88 && (this.metrics.hybridRejections >= 2 || this.metrics.speciationAchieved)) {
            this.metrics.barrierTestResult = "confirmed";
            this.testResultNotified = true;
            this.events.emit("barrierTestResult", "confirmed");
          } else if (combined < 75 && this.metrics.geneFlow > 35) {
            this.metrics.barrierTestResult = "merged";
            this.testResultNotified = true;
            this.events.emit("barrierTestResult", "merged");
          }
        }
      } else {
        this.metrics.geneFlow = this.grid.regionCount >= 2 ? 12 : 100;
        this.metrics.behavioral = Math.max(0, this.metrics.behavioral - 3);
        this.metrics.temporal = Math.max(0, this.metrics.temporal - 3);
        this.metrics.genetic = Math.max(0, this.metrics.genetic - 2);
        this.metrics.combined = Math.round(
          this.metrics.behavioral * 0.36 + this.metrics.temporal * 0.3 + this.metrics.genetic * 0.34
        );
        if (this.metrics.barrierTested && this.metrics.combined < 40 && !this.testResultNotified) {
          this.metrics.barrierTestResult = "merged";
          this.testResultNotified = true;
          this.events.emit("barrierTestResult", "merged");
        }
      }
    }
    meanGenome(list) {
      const n = Math.max(1, list.length);
      const out = {
        coatTone: 0,
        earTailSize: 0,
        bodySize: 0,
        crestMark: 0,
        songPitch: 0,
        songRhythm: 0,
        breedSeason: 0,
        danceStyle: 0,
        geneticSeq: Array(8).fill(0)
      };
      let sinSeason = 0;
      let cosSeason = 0;
      for (const c of list) {
        out.coatTone += c.genome.coatTone;
        out.earTailSize += c.genome.earTailSize;
        out.bodySize += c.genome.bodySize;
        out.crestMark += c.genome.crestMark;
        out.songPitch += c.genome.songPitch;
        out.songRhythm += c.genome.songRhythm;
        out.danceStyle += c.genome.danceStyle;
        sinSeason += Math.sin(c.genome.breedSeason * Math.PI * 2);
        cosSeason += Math.cos(c.genome.breedSeason * Math.PI * 2);
        for (let i = 0; i < 8; i++) out.geneticSeq[i] += c.genome.geneticSeq[i];
      }
      out.coatTone /= n;
      out.earTailSize /= n;
      out.bodySize /= n;
      out.crestMark /= n;
      out.songPitch /= n;
      out.songRhythm /= n;
      out.danceStyle /= n;
      out.breedSeason = (Math.atan2(sinSeason, cosSeason) / (Math.PI * 2) + 1) % 1;
      for (let i = 0; i < 8; i++) out.geneticSeq[i] /= n;
      return out;
    }
    getSnapshot() {
      let objectiveStep = "STEP 1 \xB7 ISOLATE";
      let objectiveText = "Raise a Canyon Ridge or Carve a River across the valley to cut Gene Flow to 0%.";
      let showQuickSplit = !this.grid.hasAnyBarrier();
      if (this.metrics.barrierTestResult === "confirmed") {
        objectiveStep = "SPECIATION PROVEN";
        objectiveText = "Both species coexist without interbreeding! Try Island Hopping or Volcanic Ash to radiate a 3rd species.";
        showQuickSplit = false;
      } else if (this.metrics.speciationAchieved) {
        objectiveStep = "STEP 3 \xB7 TEST";
        objectiveText = "100% Reproductive Isolation reached! Use Remove Barrier to lower the canyon and verify they do not merge.";
        showQuickSplit = false;
      } else if (this.grid.regionCount >= 2) {
        objectiveStep = "STEP 2 \xB7 DIVERGE";
        objectiveText = `Gene Flow cut! Shift Climates, add Predators, or speed up (2x\u20134x) until Isolation hits 100% (${this.metrics.combined}%).`;
        showQuickSplit = false;
      } else if (this.metrics.barrierTestResult === "merged") {
        objectiveStep = "MERGED BACK";
        objectiveText = "Barrier lowered too early\u2014populations interbred! Rebuild the barrier and let isolation reach 100%.";
        showQuickSplit = true;
      }
      return {
        millennia: this.millennia,
        population: this.creatures.length,
        speed: this.speed,
        speciesMode: this.speciesMode,
        metrics: { ...this.metrics },
        branches: this.branches.map((b) => ({ ...b })),
        objectiveText,
        objectiveStep,
        showQuickSplit
      };
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    scene;
    sound;
    onStartCallback;
    titleOverlay;
    hudRoot;
    valMillennia;
    valPop;
    valGeneFlow;
    barGeneFlow;
    valIsolation;
    barIsolation;
    valBehav;
    valTemp;
    valGen;
    objStep;
    objText;
    btnQuickSplit;
    lineagePanel;
    lineageSvg;
    cladeLegend;
    valSpeciesCount;
    submodeBar;
    milestoneBanner;
    milestoneBadge;
    milestoneTitle;
    milestoneBody;
    btnTestBarrier;
    lblSpeciesSwitch;
    lblMute;
    constructor(sim, scene, sound, onStartCallback) {
      this.sim = sim;
      this.scene = scene;
      this.sound = sound;
      this.onStartCallback = onStartCallback;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudRoot = document.getElementById("hud-root");
      this.valMillennia = document.getElementById("val-millennia");
      this.valPop = document.getElementById("val-pop");
      this.valGeneFlow = document.getElementById("val-geneflow");
      this.barGeneFlow = document.getElementById("bar-geneflow");
      this.valIsolation = document.getElementById("val-isolation");
      this.barIsolation = document.getElementById("bar-isolation");
      this.valBehav = document.getElementById("val-behav");
      this.valTemp = document.getElementById("val-temp");
      this.valGen = document.getElementById("val-gen");
      this.objStep = document.getElementById("obj-step");
      this.objText = document.getElementById("obj-text");
      this.btnQuickSplit = document.getElementById("btn-quick-split");
      this.lineagePanel = document.getElementById("lineage-panel");
      this.lineageSvg = document.getElementById("lineage-svg");
      this.cladeLegend = document.getElementById("clade-legend");
      this.valSpeciesCount = document.getElementById("val-species-count");
      this.submodeBar = document.getElementById("submode-bar");
      this.milestoneBanner = document.getElementById("milestone-banner");
      this.milestoneBadge = document.getElementById("milestone-badge");
      this.milestoneTitle = document.getElementById("milestone-title");
      this.milestoneBody = document.getElementById("milestone-body");
      this.btnTestBarrier = document.getElementById("btn-test-barrier");
      this.lblSpeciesSwitch = document.getElementById("lbl-species-switch");
      this.lblMute = document.getElementById("lbl-mute");
      this.bindControls();
      this.updatePointerCopy();
      this.syncMuteLabel();
      this.renderSubmodeBar();
    }
    updatePointerCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      const hint = document.getElementById("title-control-hint");
      if (hint && isCoarse) {
        hint.textContent = "Tap or drag across the valley to shape barriers & habitats";
      }
      if (window.innerHeight <= 460) {
        this.lineagePanel.classList.add("hidden");
      }
    }
    bindControls() {
      const pickSquirrel = document.getElementById("pick-squirrel");
      const pickCichlid = document.getElementById("pick-cichlid");
      const setPick = (mode) => {
        this.sim.setSpeciesMode(mode);
        pickSquirrel.classList.toggle("active", mode === "squirrel");
        pickCichlid.classList.toggle("active", mode === "cichlid");
        this.lblSpeciesSwitch.textContent = mode === "squirrel" ? "Squirrels" : "Cichlids";
        this.sound.playSfx("click");
      };
      pickSquirrel.addEventListener("click", () => setPick("squirrel"));
      pickCichlid.addEventListener("click", () => setPick("cichlid"));
      const btnStart = document.getElementById("btn-start");
      btnStart.addEventListener("click", () => {
        void this.sound.initAndUnlock();
        this.sound.playSfx("click");
        this.startGameplay();
      });
      document.querySelectorAll(".speed-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const spd = Number(btn.dataset.speed ?? "1");
          this.sim.speed = spd;
          document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          this.sound.playSfx("click");
        });
      });
      document.querySelectorAll(".tool-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tool = btn.dataset.tool ?? "canyon";
          this.setActiveTool(tool);
          this.sound.playSfx("click");
        });
      });
      this.btnQuickSplit.addEventListener("click", () => {
        void this.sound.initAndUnlock();
        this.scene.grid.applyQuickSplit();
        this.sound.playSfx("canyon");
        this.setSpeed(2);
      });
      const btnLineage = document.getElementById("btn-lineage-toggle");
      btnLineage.classList.toggle("active", !this.lineagePanel.classList.contains("hidden"));
      btnLineage.addEventListener("click", () => {
        const hidden = this.lineagePanel.classList.toggle("hidden");
        btnLineage.classList.toggle("active", !hidden);
        this.sound.playSfx("click");
      });
      document.getElementById("btn-species-switch").addEventListener("click", () => {
        const next = this.sim.speciesMode === "squirrel" ? "cichlid" : "squirrel";
        setPick(next);
      });
      document.getElementById("btn-mute").addEventListener("click", () => {
        this.sound.toggleMute();
        this.syncMuteLabel();
      });
      document.getElementById("btn-reset").addEventListener("click", () => {
        this.sound.playSfx("remove");
        this.sim.reset();
        this.milestoneBanner.classList.add("hidden");
        this.setSpeed(1);
      });
      this.btnTestBarrier.addEventListener("click", () => {
        this.lowerBarrierAndTest();
      });
      document.getElementById("btn-dismiss-milestone").addEventListener("click", () => {
        this.milestoneBanner.classList.add("hidden");
        this.sound.playSfx("click");
      });
      this.sim.events.on("speciationAchieved", () => {
        this.sound.playSfx("speciation");
        this.milestoneBadge.textContent = "SPECIATION ACHIEVED";
        this.milestoneTitle.textContent = "Two Biological Species Formed!";
        this.milestoneBody.innerHTML = "Mating songs, breeding seasons, and genetics have fully diverged. Lower the barrier to prove they no longer interbreed!";
        this.btnTestBarrier.classList.remove("hidden");
        this.milestoneBanner.classList.remove("hidden");
      });
      this.sim.events.on("barrierTestResult", (result) => {
        if (result === "confirmed") {
          this.sound.playSfx("speciation");
          this.milestoneBadge.textContent = "SPECIATION CONFIRMED";
          this.milestoneTitle.textContent = "Reproductive Isolation Proven!";
          this.milestoneBody.innerHTML = "Even with the valley reconnected, the two species reject each other\u2019s courtship songs and seasons. Gene flow remains blocked!";
        } else {
          this.sound.playSfx("remove");
          this.milestoneBadge.textContent = "INCOMPLETE ISOLATION";
          this.milestoneTitle.textContent = "Populations Merged Back Together";
          this.milestoneBody.innerHTML = "The barrier was removed before isolation reached 100%. Interbreeding restored gene flow\u2014rebuild the barrier to complete speciation!";
        }
        this.btnTestBarrier.classList.add("hidden");
        this.milestoneBanner.classList.remove("hidden");
      });
      window.addEventListener("keydown", (e) => {
        if (!this.scene.playing) return;
        const toolMap = {
          "1": "canyon",
          "2": "river",
          "3": "climate",
          "4": "pressure",
          "5": "volcano",
          "6": "remove"
        };
        if (toolMap[e.key]) {
          this.setActiveTool(toolMap[e.key]);
        } else if (e.code === "Space") {
          e.preventDefault();
          this.setSpeed(this.sim.speed === 0 ? 1 : 0);
        }
      });
    }
    startGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.hudRoot.classList.remove("hidden");
      this.scene.playing = true;
      this.onStartCallback();
    }
    setSpeed(spd) {
      this.sim.speed = spd;
      document.querySelectorAll(".speed-btn").forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.speed) === spd);
      });
    }
    setActiveTool(tool) {
      this.scene.activeTool = tool;
      document.querySelectorAll(".tool-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.tool === tool);
      });
      this.renderSubmodeBar();
    }
    lowerBarrierAndTest() {
      this.milestoneBanner.classList.add("hidden");
      this.scene.grid.clearAllBarriers();
      this.sim.notifyBarrierRemoved();
      this.sound.playSfx("remove");
      this.setActiveTool("remove");
    }
    renderSubmodeBar() {
      const tool = this.scene.activeTool;
      this.submodeBar.innerHTML = "";
      if (tool === "climate") {
        this.submodeBar.classList.remove("hidden");
        const modes = [
          { id: "arid", label: "Arid Plateau" },
          { id: "alpine", label: "Misty Alpine" },
          { id: "valley", label: "Lush Valley" }
        ];
        for (const m of modes) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = `submode-btn ${this.scene.climateSubMode === m.id ? "active" : ""}`;
          b.textContent = m.label;
          b.addEventListener("click", () => {
            this.scene.climateSubMode = m.id;
            this.sound.playSfx("click");
            this.renderSubmodeBar();
          });
          this.submodeBar.appendChild(b);
        }
      } else if (tool === "pressure") {
        this.submodeBar.classList.remove("hidden");
        const modes = [
          { id: "predator", label: "Hawk Predator (Camo)" },
          { id: "scarcity", label: "Resource Scarcity" }
        ];
        for (const m of modes) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = `submode-btn ${this.scene.pressureSubMode === m.id ? "active" : ""}`;
          b.textContent = m.label;
          b.addEventListener("click", () => {
            this.scene.pressureSubMode = m.id;
            this.sound.playSfx("click");
            this.renderSubmodeBar();
          });
          this.submodeBar.appendChild(b);
        }
      } else if (tool === "volcano") {
        this.submodeBar.classList.remove("hidden");
        const modes = [
          { id: "ash", label: "Volcanic Ash (Bottleneck)" },
          { id: "island_hop", label: "Island Hop (Founders)" }
        ];
        for (const m of modes) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = `submode-btn ${this.scene.volcanoSubMode === m.id ? "active" : ""}`;
          b.textContent = m.label;
          b.addEventListener("click", () => {
            this.scene.volcanoSubMode = m.id;
            this.sound.playSfx("click");
            this.renderSubmodeBar();
          });
          this.submodeBar.appendChild(b);
        }
      } else {
        this.submodeBar.classList.add("hidden");
      }
    }
    syncMuteLabel() {
      this.lblMute.textContent = this.sound.isMuted() ? "Muted" : "Sound On";
    }
    updateFromSnapshot(snap) {
      this.valMillennia.textContent = `${snap.millennia.toFixed(1)} kyr`;
      this.valPop.textContent = `${snap.population}`;
      this.valGeneFlow.textContent = `${snap.metrics.geneFlow}%`;
      this.barGeneFlow.style.width = `${snap.metrics.geneFlow}%`;
      this.valIsolation.textContent = `${snap.metrics.combined}%`;
      this.barIsolation.style.width = `${snap.metrics.combined}%`;
      this.valBehav.textContent = `${snap.metrics.behavioral}%`;
      this.valTemp.textContent = `${snap.metrics.temporal}%`;
      this.valGen.textContent = `${snap.metrics.genetic}%`;
      this.objStep.textContent = snap.objectiveStep;
      this.objText.textContent = snap.objectiveText;
      this.btnQuickSplit.classList.toggle("hidden", !snap.showQuickSplit);
      this.valSpeciesCount.textContent = snap.metrics.speciesCount === 1 ? "1 Species" : `${snap.metrics.speciesCount} Species`;
      this.renderLineageSvg(snap.branches, snap.millennia);
    }
    renderLineageSvg(branches, currentKyr) {
      const svgNS = "http://www.w3.org/2000/svg";
      this.lineageSvg.innerHTML = "";
      const addEl = (tag, attrs) => {
        const el = document.createElementNS(svgNS, tag);
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        this.lineageSvg.appendChild(el);
        return el;
      };
      addEl("line", { x1: "18", y1: "122", x2: "216", y2: "122", stroke: "#b8aa93", "stroke-width": "1" });
      const axisLabel = addEl("text", {
        x: "214",
        y: "134",
        "text-anchor": "end",
        "font-family": "Space Mono, monospace",
        "font-size": "9",
        fill: "#5c5044"
      });
      axisLabel.textContent = `${currentKyr.toFixed(0)} kyr`;
      const originLabel = addEl("text", {
        x: "18",
        y: "134",
        "font-family": "Space Mono, monospace",
        "font-size": "9",
        fill: "#5c5044"
      });
      originLabel.textContent = "0 kyr";
      const rootY = 64;
      const hasSplit = branches.some((b) => b.id === 1 || b.id === 2);
      const splitX = hasSplit ? 84 : 206;
      addEl("line", {
        x1: "18",
        y1: String(rootY),
        x2: String(splitX),
        y2: String(rootY),
        stroke: "#8a6b48",
        "stroke-width": "4",
        "stroke-linecap": "round"
      });
      addEl("circle", { cx: "18", cy: String(rootY), r: "4", fill: "#8a6b48" });
      if (!hasSplit) {
        addEl("circle", { cx: "206", cy: String(rootY), r: "5", fill: "#c69c6d", stroke: "#231f1a", "stroke-width": "1.5" });
      } else {
        const children = branches.filter((b) => b.id > 0);
        children.forEach((b, idx) => {
          const spread = 14 + b.divergence * 32;
          const targetY = b.id === 1 ? rootY - spread : b.id === 2 ? rootY + spread : rootY + (idx % 2 === 0 ? -42 : 42);
          const endX = 206;
          const pathD = `M ${splitX} ${rootY} C ${splitX + 35} ${rootY}, ${splitX + 45} ${targetY}, ${endX} ${targetY}`;
          addEl("path", {
            d: pathD,
            fill: "none",
            stroke: b.color,
            "stroke-width": b.speciated ? "4.5" : "3",
            "stroke-linecap": "round"
          });
          addEl("circle", {
            cx: String(endX),
            cy: String(targetY),
            r: b.speciated ? "6" : "4.5",
            fill: b.color,
            stroke: "#231f1a",
            "stroke-width": "1.5"
          });
          if (b.speciated) {
            const star = addEl("text", {
              x: String(endX - 14),
              y: String(targetY - 7),
              "font-family": "Space Mono, monospace",
              "font-size": "9",
              "font-weight": "700",
              fill: "#2f6b4b"
            });
            star.textContent = "NEW SP.";
          }
        });
      }
      this.cladeLegend.innerHTML = "";
      const activeBranches = branches.filter((b) => b.population > 0 || b.id === 0);
      for (const b of activeBranches.slice(0, 4)) {
        if (hasSplit && b.id === 0 && b.population === 0) continue;
        const row = document.createElement("div");
        row.className = "clade-item";
        const pitchTag = b.avgSongPitch < 0.38 ? "Low \u266A" : b.avgSongPitch > 0.62 ? "High \u266B" : "Mid \u266A";
        row.innerHTML = `
        <span class="clade-swatch" style="background:${b.color}"></span>
        <span class="clade-name">${b.name}</span>
        <span class="clade-meta">${b.population} \xB7 ${pitchTag}</span>
      `;
        this.cladeLegend.appendChild(row);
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
  function bootstrap() {
    const grid = new WorldGrid();
    const sim = new EvolutionSim(grid);
    const sound = new SoundController();
    const valleyScene = new ValleyScene();
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2c342a",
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
      scene: []
    };
    const game = new import_phaser2.default.Game(config);
    game.scene.add("ValleyScene", valleyScene, true, { sim, grid, audioCtrl: sound });
    let hud = null;
    let screenState = "title";
    const syncWindowGameState = () => {
      if (!window.game) return;
      window.game.state.screen = screenState;
      window.game.state.score = sim.metrics.combined;
      window.game.state.millennia = Number(sim.millennia.toFixed(1));
      window.game.state.population = sim.creatures.length;
      window.game.state.geneFlow = sim.metrics.geneFlow;
      window.game.state.isolation = sim.metrics.combined;
      window.game.state.speciationAchieved = sim.metrics.speciationAchieved;
      window.game.state.speciesCount = sim.metrics.speciesCount;
      window.game.state.activeTool = valleyScene.activeTool;
    };
    hud = new HudController(sim, valleyScene, sound, () => {
      screenState = "playing";
      syncWindowGameState();
    });
    window.setInterval(() => {
      if (hud) {
        hud.updateFromSnapshot(sim.getSnapshot());
      }
      syncWindowGameState();
    }, 160);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      state: {
        screen: "title",
        score: 0,
        millennia: 0,
        population: sim.creatures.length,
        geneFlow: 100,
        isolation: 0,
        speciationAchieved: false,
        speciesCount: 1,
        activeTool: "canyon"
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        sim.recomputeMetrics();
        if (hud) hud.updateFromSnapshot(sim.getSnapshot());
        syncWindowGameState();
      },
      pause() {
        sim.speed = 0;
        if (hud) hud.setSpeed(0);
      },
      resume() {
        if (sim.speed === 0) sim.speed = 1;
        if (hud) hud.setSpeed(sim.speed);
      },
      startGame() {
        if (hud) hud.startGameplay();
      },
      quickSplit() {
        grid.applyQuickSplit();
        sim.recomputeMetrics();
        if (hud) hud.updateFromSnapshot(sim.getSnapshot());
        syncWindowGameState();
      },
      lowerBarrierTest() {
        if (hud) hud.lowerBarrierAndTest();
        sim.recomputeMetrics();
        syncWindowGameState();
      }
    };
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURwM2dkby9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvVmFsbGV5U2NlbmUudHMiLCAiLi4vc3JjL3NpbS9Xb3JsZEdyaWQudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvc2ltL0V2b2x1dGlvblNpbS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBWYWxsZXlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1ZhbGxleVNjZW5lJztcbmltcG9ydCB7IEV2b2x1dGlvblNpbSB9IGZyb20gJy4vc2ltL0V2b2x1dGlvblNpbSc7XG5pbXBvcnQgeyBXb3JsZEdyaWQgfSBmcm9tICcuL3NpbS9Xb3JsZEdyaWQnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmZ1bmN0aW9uIGJvb3RzdHJhcCgpOiB2b2lkIHtcbiAgY29uc3QgZ3JpZCA9IG5ldyBXb3JsZEdyaWQoKTtcbiAgY29uc3Qgc2ltID0gbmV3IEV2b2x1dGlvblNpbShncmlkKTtcbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHZhbGxleVNjZW5lID0gbmV3IFZhbGxleVNjZW5lKCk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzJjMzQyYScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW10sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuICBnYW1lLnNjZW5lLmFkZCgnVmFsbGV5U2NlbmUnLCB2YWxsZXlTY2VuZSwgdHJ1ZSwgeyBzaW0sIGdyaWQsIGF1ZGlvQ3RybDogc291bmQgfSk7XG5cbiAgbGV0IGh1ZDogSHVkQ29udHJvbGxlciB8IG51bGwgPSBudWxsO1xuICBsZXQgc2NyZWVuU3RhdGU6ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcblxuICBjb25zdCBzeW5jV2luZG93R2FtZVN0YXRlID0gKCkgPT4ge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSBzY3JlZW5TdGF0ZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHNpbS5tZXRyaWNzLmNvbWJpbmVkO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1pbGxlbm5pYSA9IE51bWJlcihzaW0ubWlsbGVubmlhLnRvRml4ZWQoMSkpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBvcHVsYXRpb24gPSBzaW0uY3JlYXR1cmVzLmxlbmd0aDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5nZW5lRmxvdyA9IHNpbS5tZXRyaWNzLmdlbmVGbG93O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmlzb2xhdGlvbiA9IHNpbS5tZXRyaWNzLmNvbWJpbmVkO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNwZWNpYXRpb25BY2hpZXZlZCA9IHNpbS5tZXRyaWNzLnNwZWNpYXRpb25BY2hpZXZlZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zcGVjaWVzQ291bnQgPSBzaW0ubWV0cmljcy5zcGVjaWVzQ291bnQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYWN0aXZlVG9vbCA9IHZhbGxleVNjZW5lLmFjdGl2ZVRvb2w7XG4gIH07XG5cbiAgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2ltLCB2YWxsZXlTY2VuZSwgc291bmQsICgpID0+IHtcbiAgICBzY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gIH0pO1xuXG4gIC8vIFBlcmlvZGljIEhVRCByZWZyZXNoICg2IEh6KVxuICB3aW5kb3cuc2V0SW50ZXJ2YWwoKCkgPT4ge1xuICAgIGlmIChodWQpIHtcbiAgICAgIGh1ZC51cGRhdGVGcm9tU25hcHNob3Qoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gIH0sIDE2MCk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBkZWJ1ZyAmIHBsYXl0ZXN0IGhhbmRsZVxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZToge1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBtaWxsZW5uaWE6IDAsXG4gICAgICBwb3B1bGF0aW9uOiBzaW0uY3JlYXR1cmVzLmxlbmd0aCxcbiAgICAgIGdlbmVGbG93OiAxMDAsXG4gICAgICBpc29sYXRpb246IDAsXG4gICAgICBzcGVjaWF0aW9uQWNoaWV2ZWQ6IGZhbHNlLFxuICAgICAgc3BlY2llc0NvdW50OiAxLFxuICAgICAgYWN0aXZlVG9vbDogJ2NhbnlvbicsXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgc2ltLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICAgIGlmIChodWQpIGh1ZC51cGRhdGVGcm9tU25hcHNob3Qoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBzaW0uc3BlZWQgPSAwO1xuICAgICAgaWYgKGh1ZCkgaHVkLnNldFNwZWVkKDApO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgaWYgKHNpbS5zcGVlZCA9PT0gMCkgc2ltLnNwZWVkID0gMTtcbiAgICAgIGlmIChodWQpIGh1ZC5zZXRTcGVlZChzaW0uc3BlZWQpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgaWYgKGh1ZCkgaHVkLnN0YXJ0R2FtZXBsYXkoKTtcbiAgICB9LFxuICAgIHF1aWNrU3BsaXQoKTogdm9pZCB7XG4gICAgICBncmlkLmFwcGx5UXVpY2tTcGxpdCgpO1xuICAgICAgc2ltLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICAgIGlmIChodWQpIGh1ZC51cGRhdGVGcm9tU25hcHNob3Qoc2ltLmdldFNuYXBzaG90KCkpO1xuICAgICAgc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICAgIH0sXG4gICAgbG93ZXJCYXJyaWVyVGVzdCgpOiB2b2lkIHtcbiAgICAgIGlmIChodWQpIGh1ZC5sb3dlckJhcnJpZXJBbmRUZXN0KCk7XG4gICAgICBzaW0ucmVjb21wdXRlTWV0cmljcygpO1xuICAgICAgc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbmlmIChkb2N1bWVudC5yZWFkeVN0YXRlID09PSAnbG9hZGluZycpIHtcbiAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsIGJvb3RzdHJhcCk7XG59IGVsc2Uge1xuICBib290c3RyYXAoKTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZFN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdENoaW1lVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC42MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3BlY2lhdGlvbl9jYW55b25fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRTdGFydGVkKSB7XG4gICAgICB0aGlzLmxvYWRTdGFydGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9hbWJpZW50X2JnbS5tcDMnLFxuICAgICAgICBjYW55b246ICdhc3NldHMvYXVkaW8vc2Z4X2Nhbnlvbi53YXYnLFxuICAgICAgICByaXZlcjogJ2Fzc2V0cy9hdWRpby9zZnhfcml2ZXIud2F2JyxcbiAgICAgICAgY2xpbWF0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpbWF0ZS53YXYnLFxuICAgICAgICBwcmVkYXRvcjogJ2Fzc2V0cy9hdWRpby9zZnhfcHJlZGF0b3Iud2F2JyxcbiAgICAgICAgdm9sY2FubzogJ2Fzc2V0cy9hdWRpby9zZnhfdm9sY2Fuby53YXYnLFxuICAgICAgICByZW1vdmU6ICdhc3NldHMvYXVkaW8vc2Z4X3JlbW92ZS53YXYnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgc3BlY2lhdGlvbjogJ2Fzc2V0cy9hdWRpby9zZnhfc3BlY2lhdGlvbi53YXYnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmxvYWRSZWFkeSA9IHRydWU7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmIHRoaXMubG9hZFJlYWR5KSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiAxMDAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KFxuICAgIGtleTogJ2NhbnlvbicgfCAncml2ZXInIHwgJ2NsaW1hdGUnIHwgJ3ByZWRhdG9yJyB8ICd2b2xjYW5vJyB8ICdyZW1vdmUnIHwgJ2NsaWNrJyB8ICdzcGVjaWF0aW9uJyxcbiAgICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkUmVhZHkgfHwgdGhpcy5hdWRpby5pc011dGVkKCkpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBTeW50aGVzaXplIGEgZGVsaWNhdGUgb3JnYW5pYyBtYXRpbmctc29uZyBjaGltZSBvbiB0aGUgc2hhcmVkIFdlYkF1ZGlvIGNvbnRleHRcbiAgICogcm91dGVkIHRocm91Z2ggYXVkaW8uc2Z4R2FpbiBzbyBtdXRlL3ZvbHVtZSBidXNlcyBhcHBseSBhdXRvbWF0aWNhbGx5LlxuICAgKiBEaXN0aW5jdCBldm9sdmVkIHBvcHVsYXRpb25zIGxpdGVyYWxseSBzaW5nIGF0IGRpZmZlcmVudCBwaXRjaGVzIGFuZCByaHl0aG1zIVxuICAgKi9cbiAgcHVibGljIHBsYXlNYXRpbmdTb25nQ2hpbWUoc29uZ1BpdGNoOiBudW1iZXIsIHNvbmdSaHl0aG06IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBkZXN0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFkZXN0IHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdENoaW1lVGltZSA8IDU1MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdENoaW1lVGltZSA9IG5vd01zO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIC8vIE1hcCBzb25nUGl0Y2ggMC4uMSB0byBwZW50YXRvbmljLWZyaWVuZGx5IHdhcm0gYmlyZC9tYXJpbWJhIHJhbmdlICgzODAgSHogLi4gMTA4MCBIeilcbiAgICBjb25zdCBiYXNlRnJlcSA9IDM4MCArIHNvbmdQaXRjaCAqIDY4MDtcbiAgICBjb25zdCBzZWNvbmRPZmZzZXQgPSAwLjA4ICsgKDEgLSBzb25nUmh5dGhtKSAqIDAuMTE7XG4gICAgY29uc3Qgc2Vjb25kRnJlcSA9IGJhc2VGcmVxICogKHNvbmdSaHl0aG0gPiAwLjUgPyAxLjI1IDogMS4xMjUpO1xuXG4gICAgY29uc3QgcGxheU5vdGUgPSAoc3RhcnRUaW1lOiBudW1iZXIsIGZyZXE6IG51bWJlciwgZ2FpblBlYWs6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBzb25nUGl0Y2ggPiAwLjU1ID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnRUaW1lKTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4wMywgc3RhcnRUaW1lICsgMC4wOSk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHN0YXJ0VGltZSk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoZ2FpblBlYWssIHN0YXJ0VGltZSArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgc3RhcnRUaW1lICsgMC4xOCk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KHN0YXJ0VGltZSk7XG4gICAgICBvc2Muc3RvcChzdGFydFRpbWUgKyAwLjIpO1xuICAgIH07XG5cbiAgICBwbGF5Tm90ZShub3csIGJhc2VGcmVxLCAwLjExKTtcbiAgICBwbGF5Tm90ZShub3cgKyBzZWNvbmRPZmZzZXQsIHNlY29uZEZyZXEsIDAuMDg1KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgRXZvbHV0aW9uU2ltLCB0eXBlIFNvbmdFdmVudCB9IGZyb20gJy4uL3NpbS9Fdm9sdXRpb25TaW0nO1xuaW1wb3J0IHtcbiAgQ0VMTF9ILFxuICBDRUxMX1csXG4gIEdSSURfQ09MUyxcbiAgR1JJRF9ST1dTLFxuICBXT1JMRF9ILFxuICBXT1JMRF9XLFxuICBXb3JsZEdyaWQsXG59IGZyb20gJy4uL3NpbS9Xb3JsZEdyaWQnO1xuaW1wb3J0IHR5cGUge1xuICBDbGltYXRlU3ViTW9kZSxcbiAgQ3JlYXR1cmUsXG4gIFByZXNzdXJlU3ViTW9kZSxcbiAgVG9vbElkLFxuICBWb2xjYW5vU3ViTW9kZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRmxvYXRpbmdOb3RlIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQXNoUHVmZiB7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG59XG5cbmNvbnN0IENMQURFX1RJTlRfSEVYID0gWzB4ZjJlNGNjLCAweDg5YzRiYSwgMHhmMmE1NjYsIDB4YzM5YmU4XTtcblxuZXhwb3J0IGNsYXNzIFZhbGxleVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGdyaWQhOiBXb3JsZEdyaWQ7XG4gIHB1YmxpYyBzaW0hOiBFdm9sdXRpb25TaW07XG4gIHB1YmxpYyBhdWRpb0N0cmwhOiBTb3VuZENvbnRyb2xsZXI7XG5cbiAgcHVibGljIGFjdGl2ZVRvb2w6IFRvb2xJZCA9ICdjYW55b24nO1xuICBwdWJsaWMgY2xpbWF0ZVN1Yk1vZGU6IENsaW1hdGVTdWJNb2RlID0gJ2FyaWQnO1xuICBwdWJsaWMgcHJlc3N1cmVTdWJNb2RlOiBQcmVzc3VyZVN1Yk1vZGUgPSAncHJlZGF0b3InO1xuICBwdWJsaWMgdm9sY2Fub1N1Yk1vZGU6IFZvbGNhbm9TdWJNb2RlID0gJ2FzaCc7XG4gIHB1YmxpYyBwbGF5aW5nID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBmbG9vclRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiaW9tZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJpdmVyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2FueW9uTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBpbmVMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY3JlYXR1cmVTcHJpdGVzOiBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBjcmVzdEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhhd2tTcHJpdGVzOiBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBoYXdrU2hhZG93czogTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGJydXNoUmV0aWNsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGZsb2F0aW5nTm90ZXM6IEZsb2F0aW5nTm90ZVtdID0gW107XG4gIHByaXZhdGUgYXNoUHVmZnM6IEFzaFB1ZmZbXSA9IFtdO1xuICBwcml2YXRlIGlzUG9pbnRlclBhaW50aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFBhaW50U2Z4VGltZSA9IDA7XG4gIHByaXZhdGUgcml2ZXJBbmltUGhhc2UgPSAwO1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblNvbmdCb3VuZD86IChldjogU29uZ0V2ZW50KSA9PiB2b2lkO1xuICBwcml2YXRlIG9uVm9sY2Fub0JvdW5kPzogKGV2OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBjYXN1YWx0aWVzOiBudW1iZXIgfSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1ZhbGxleVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiB7IHNpbT86IEV2b2x1dGlvblNpbTsgZ3JpZD86IFdvcmxkR3JpZDsgYXVkaW9DdHJsPzogU291bmRDb250cm9sbGVyIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uZ3JpZCkgdGhpcy5ncmlkID0gZGF0YS5ncmlkO1xuICAgIGlmIChkYXRhPy5zaW0pIHRoaXMuc2ltID0gZGF0YS5zaW07XG4gICAgaWYgKGRhdGE/LmF1ZGlvQ3RybCkgdGhpcy5hdWRpb0N0cmwgPSBkYXRhLmF1ZGlvQ3RybDtcbiAgICB0aGlzLmlzUG9pbnRlclBhaW50aW5nID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0UGFpbnRTZnhUaW1lID0gMDtcbiAgICB0aGlzLmZsb2F0aW5nTm90ZXMgPSBbXTtcbiAgICB0aGlzLmFzaFB1ZmZzID0gW107XG4gICAgdGhpcy5jcmVhdHVyZVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmhhd2tTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5oYXdrU2hhZG93cy5jbGVhcigpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygndmFsbGV5X2Zsb29yJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgndmFsbGV5X2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy92YWxsZXlfZmxvb3IucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NxdWlycmVsX2Jhc2UnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdzcXVpcnJlbF9iYXNlJywgJ2Fzc2V0cy9zcHJpdGVzL3NxdWlycmVsX2Jhc2UucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2NpY2hsaWRfYmFzZScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NpY2hsaWRfYmFzZScsICdhc3NldHMvc3ByaXRlcy9jaWNobGlkX2Jhc2UucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3ByZWRhdG9yX2hhd2snKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdwcmVkYXRvcl9oYXdrJywgJ2Fzc2V0cy9zcHJpdGVzL3ByZWRhdG9yX2hhd2sucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Nhbnlvbl9yb2NrJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnY2FueW9uX3JvY2snLCAnYXNzZXRzL3Nwcml0ZXMvY2FueW9uX3JvY2sucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BpbmVfY2x1c3RlcicpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpbmVfY2x1c3RlcicsICdhc3NldHMvc3ByaXRlcy9waW5lX2NsdXN0ZXIucG5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyAxLiBTZWFtbGVzcyB2YWxsZXkgZmxvb3IgVGlsZVNwcml0ZVxuICAgIHRoaXMuZmxvb3JUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZShXT1JMRF9XICogMC41LCBXT1JMRF9IICogMC41LCBXT1JMRF9XLCBXT1JMRF9ILCAndmFsbGV5X2Zsb29yJyk7XG4gICAgdGhpcy5mbG9vclRpbGUuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBCaW9tZSB3YXNoICYgY2FydG9ncmFwaGljIGNvbnRvdXIgZ3JhcGhpY3MgbGF5ZXJcbiAgICB0aGlzLmJpb21lR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gMy4gRmxvd2luZyByaXZlciBsYXllclxuICAgIHRoaXMucml2ZXJHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyA0LiBQaW5lIGNsdXN0ZXJzICYgc2FuZHN0b25lIGNhbnlvbiByaWRnZSBjb250YWluZXJzXG4gICAgdGhpcy5waW5lTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5jYW55b25MYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4KTtcblxuICAgIC8vIDUuIENyZXN0ICYgY291cnRzaGlwIHJpbmcgb3ZlcmxheSBkcmF3biBiZW5lYXRoL292ZXIgY3JlYXR1cmVzXG4gICAgdGhpcy5jcmVzdEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMyk7XG5cbiAgICAvLyA2LiBCcnVzaCByZXRpY2xlIHByZXZpZXdcbiAgICB0aGlzLmJydXNoUmV0aWNsZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gSW5pdGlhbCB0ZXJyYWluIGRyYXdcbiAgICB0aGlzLnJlYnVpbGRUZXJyYWluVmlzdWFscygpO1xuXG4gICAgLy8gQ2FtZXJhIGZyYW1pbmcgJiByZXNwb25zaXZlIHJlc2l6ZSBsaXN0ZW5lclxuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIC8vIElucHV0IHBvaW50ZXIgcGFpbnRpbmdcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBsYXlpbmcpIHJldHVybjtcbiAgICAgIHRoaXMuaXNQb2ludGVyUGFpbnRpbmcgPSB0cnVlO1xuICAgICAgY29uc3Qgd3AgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuYXBwbHlUb29sQXQod3AueCwgd3AueSwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgY29uc3Qgd3AgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuZHJhd0JydXNoUmV0aWNsZSh3cC54LCB3cC55KTtcbiAgICAgIGlmICh0aGlzLnBsYXlpbmcgJiYgdGhpcy5pc1BvaW50ZXJQYWludGluZyAmJiBwb2ludGVyLmlzRG93bikge1xuICAgICAgICAvLyBDb250aW51b3VzIGRyYWcgdG9vbHM6IGNhbnlvbiwgcml2ZXIsIGNsaW1hdGUsIHJlbW92ZSwgc2NhcmNpdHlcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2NhbnlvbicgfHxcbiAgICAgICAgICB0aGlzLmFjdGl2ZVRvb2wgPT09ICdyaXZlcicgfHxcbiAgICAgICAgICB0aGlzLmFjdGl2ZVRvb2wgPT09ICdjbGltYXRlJyB8fFxuICAgICAgICAgIHRoaXMuYWN0aXZlVG9vbCA9PT0gJ3JlbW92ZScgfHxcbiAgICAgICAgICAodGhpcy5hY3RpdmVUb29sID09PSAncHJlc3N1cmUnICYmIHRoaXMucHJlc3N1cmVTdWJNb2RlID09PSAnc2NhcmNpdHknKVxuICAgICAgICApIHtcbiAgICAgICAgICB0aGlzLmFwcGx5VG9vbEF0KHdwLngsIHdwLnksIGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc1BvaW50ZXJQYWludGluZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gTGlzdGVuIHRvIHNpbXVsYXRpb24gZXZlbnRzIGZvciB2aXN1YWwgbm90ZXMgJiB2b2xjYW5pYyBwbHVtZXNcbiAgICB0aGlzLm9uU29uZ0JvdW5kID0gKGV2OiBTb25nRXZlbnQpID0+IHRoaXMuc3Bhd25Tb25nTm90ZShldik7XG4gICAgdGhpcy5vblZvbGNhbm9Cb3VuZCA9IChldikgPT4gdGhpcy5zcGF3blZvbGNhbm9QbHVtZShldi54LCBldi55KTtcbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ3NvbmcnLCB0aGlzLm9uU29uZ0JvdW5kKTtcbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ3ZvbGNhbm8nLCB0aGlzLm9uVm9sY2Fub0JvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICBpZiAodGhpcy5vblNvbmdCb3VuZCkgdGhpcy5zaW0uZXZlbnRzLm9mZignc29uZycsIHRoaXMub25Tb25nQm91bmQpO1xuICAgICAgaWYgKHRoaXMub25Wb2xjYW5vQm91bmQpIHRoaXMuc2ltLmV2ZW50cy5vZmYoJ3ZvbGNhbm8nLCB0aGlzLm9uVm9sY2Fub0JvdW5kKTtcbiAgICB9KTtcblxuICAgIC8vIFNpZ25hbCByZWFkeSBmb3IgZXh0ZXJuYWwgYm9vdHN0cmFwXG4gICAgdGhpcy5nYW1lLmV2ZW50cy5lbWl0KCd2YWxsZXktcmVhZHknKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnJpdmVyQW5pbVBoYXNlICs9IGR0ICogMi42O1xuXG4gICAgLy8gRXZlbiBvbiB0aXRsZSBzY3JlZW4sIGxldCBjcmVhdHVyZXMgZ2VudGx5IHdhbmRlciBhdCAwLjV4IHNvIHRoZSBsaXZlIHdvcmxkIGZlZWxzIGFsaXZlIVxuICAgIGlmICh0aGlzLnBsYXlpbmcpIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwcmV2U3BlZWQgPSB0aGlzLnNpbS5zcGVlZDtcbiAgICAgIHRoaXMuc2ltLnNwZWVkID0gMC40NTtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuICAgICAgdGhpcy5zaW0uc3BlZWQgPSBwcmV2U3BlZWQ7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZ3JpZC5kaXJ0eSkge1xuICAgICAgdGhpcy5yZWJ1aWxkVGVycmFpblZpc3VhbHMoKTtcbiAgICAgIHRoaXMuZ3JpZC5kaXJ0eSA9IGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyUml2ZXJzKCk7XG4gICAgdGhpcy5zeW5jQ3JlYXR1cmVzKCk7XG4gICAgdGhpcy5zeW5jUHJlZGF0b3JzKCk7XG4gICAgdGhpcy51cGRhdGVFZmZlY3RzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2FtZXJhTGF5b3V0KHZpZXdXOiBudW1iZXIsIHZpZXdIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIGNvbnN0IHpvb21YID0gdmlld1cgLyBXT1JMRF9XO1xuICAgIGNvbnN0IHpvb21ZID0gdmlld0ggLyBXT1JMRF9IO1xuICAgIC8vIENvdmVyLWZpdCBzbGlnaHRseSBvciBjb250YWluLWZpdCBjbGVhbmx5IHNvIHRoZSBlbnRpcmUgc3BsaXQgdmFsbGV5IGlzIHZpc2libGUgd2l0aG91dCBjcm9wcGluZ1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1heChNYXRoLm1pbih6b29tWCwgem9vbVkpLCBNYXRoLm1pbih6b29tWCwgem9vbVkpICogMS4wKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfVyAqIDAuNSwgV09STERfSCAqIDAuNSk7XG4gICAgY2FtLnNldEJhY2tncm91bmRDb2xvcignIzJjMzQyYScpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVRvb2xBdCh3b3JsZFg6IG51bWJlciwgd29ybGRZOiBudW1iZXIsIGlzQ2xpY2s6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAod29ybGRYIDwgMCB8fCB3b3JsZFggPiBXT1JMRF9XIHx8IHdvcmxkWSA8IDAgfHwgd29ybGRZID4gV09STERfSCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IGNhblNmeCA9IGlzQ2xpY2sgfHwgbm93IC0gdGhpcy5sYXN0UGFpbnRTZnhUaW1lID4gMTUwO1xuXG4gICAgc3dpdGNoICh0aGlzLmFjdGl2ZVRvb2wpIHtcbiAgICAgIGNhc2UgJ2Nhbnlvbic6IHtcbiAgICAgICAgY29uc3QgY2hhbmdlZCA9IHRoaXMuZ3JpZC5wYWludEJhcnJpZXIod29ybGRYLCB3b3JsZFksICdjYW55b24nLCAxLjY1KTtcbiAgICAgICAgaWYgKGNoYW5nZWQgJiYgY2FuU2Z4KSB7XG4gICAgICAgICAgdGhpcy5hdWRpb0N0cmwucGxheVNmeCgnY2FueW9uJywgeyBqaXR0ZXI6IDAuMTQgfSk7XG4gICAgICAgICAgdGhpcy5sYXN0UGFpbnRTZnhUaW1lID0gbm93O1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAncml2ZXInOiB7XG4gICAgICAgIGNvbnN0IGNoYW5nZWQgPSB0aGlzLmdyaWQucGFpbnRCYXJyaWVyKHdvcmxkWCwgd29ybGRZLCAncml2ZXInLCAxLjU1KTtcbiAgICAgICAgaWYgKGNoYW5nZWQgJiYgY2FuU2Z4KSB7XG4gICAgICAgICAgdGhpcy5hdWRpb0N0cmwucGxheVNmeCgncml2ZXInLCB7IGppdHRlcjogMC4xNSB9KTtcbiAgICAgICAgICB0aGlzLmxhc3RQYWludFNmeFRpbWUgPSBub3c7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdjbGltYXRlJzoge1xuICAgICAgICBjb25zdCBjaGFuZ2VkID0gdGhpcy5ncmlkLnBhaW50QmlvbWUod29ybGRYLCB3b3JsZFksIHRoaXMuY2xpbWF0ZVN1Yk1vZGUsIDQuNCk7XG4gICAgICAgIGlmIChjaGFuZ2VkICYmIGNhblNmeCkge1xuICAgICAgICAgIHRoaXMuYXVkaW9DdHJsLnBsYXlTZngoJ2NsaW1hdGUnLCB7IGppdHRlcjogMC4xMiB9KTtcbiAgICAgICAgICB0aGlzLmxhc3RQYWludFNmeFRpbWUgPSBub3c7XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdwcmVzc3VyZSc6IHtcbiAgICAgICAgaWYgKHRoaXMucHJlc3N1cmVTdWJNb2RlID09PSAncHJlZGF0b3InKSB7XG4gICAgICAgICAgaWYgKGlzQ2xpY2spIHtcbiAgICAgICAgICAgIHRoaXMuZ3JpZC5hZGRQcmVkYXRvclpvbmUod29ybGRYLCB3b3JsZFkpO1xuICAgICAgICAgICAgdGhpcy5hdWRpb0N0cmwucGxheVNmeCgncHJlZGF0b3InLCB7IGppdHRlcjogMC4wOCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgY2hhbmdlZCA9IHRoaXMuZ3JpZC5wYWludFNjYXJjaXR5KHdvcmxkWCwgd29ybGRZLCA0LjQpO1xuICAgICAgICAgIGlmIChjaGFuZ2VkICYmIGNhblNmeCkge1xuICAgICAgICAgICAgdGhpcy5hdWRpb0N0cmwucGxheVNmeCgnY2xpbWF0ZScsIHsgcmF0ZTogMC43Miwgaml0dGVyOiAwLjEgfSk7XG4gICAgICAgICAgICB0aGlzLmxhc3RQYWludFNmeFRpbWUgPSBub3c7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAndm9sY2Fubyc6IHtcbiAgICAgICAgaWYgKCFpc0NsaWNrKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLnZvbGNhbm9TdWJNb2RlID09PSAnYXNoJykge1xuICAgICAgICAgIHRoaXMuc2ltLnRyaWdnZXJWb2xjYW5pY0FzaCh3b3JsZFgsIHdvcmxkWSk7XG4gICAgICAgICAgdGhpcy5hdWRpb0N0cmwucGxheVNmeCgndm9sY2FubycpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGNvdW50ID0gdGhpcy5zaW0udHJpZ2dlcklzbGFuZEhvcCh3b3JsZFgsIHdvcmxkWSk7XG4gICAgICAgICAgaWYgKGNvdW50ID4gMCkge1xuICAgICAgICAgICAgdGhpcy5hdWRpb0N0cmwucGxheVNmeCgnY2xpbWF0ZScsIHsgcmF0ZTogMS4yNSB9KTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25Jc2xhbmRIb3BSaW5nKHdvcmxkWCwgd29ybGRZKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdyZW1vdmUnOiB7XG4gICAgICAgIGNvbnN0IGNoYW5nZWQgPSB0aGlzLmdyaWQucGFpbnRCYXJyaWVyKHdvcmxkWCwgd29ybGRZLCAnbm9uZScsIDIuNCk7XG4gICAgICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICAgICAgdGhpcy5zaW0ubm90aWZ5QmFycmllclJlbW92ZWQoKTtcbiAgICAgICAgICBpZiAoY2FuU2Z4KSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvQ3RybC5wbGF5U2Z4KCdyZW1vdmUnLCB7IGppdHRlcjogMC4xMiB9KTtcbiAgICAgICAgICAgIHRoaXMubGFzdFBhaW50U2Z4VGltZSA9IG5vdztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnJ1c2hSZXRpY2xlKHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYnJ1c2hSZXRpY2xlLmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnBsYXlpbmcpIHJldHVybjtcbiAgICBpZiAod29ybGRYIDwgMCB8fCB3b3JsZFggPiBXT1JMRF9XIHx8IHdvcmxkWSA8IDAgfHwgd29ybGRZID4gV09STERfSCkgcmV0dXJuO1xuXG4gICAgbGV0IHJhZGl1cyA9IDQyO1xuICAgIGxldCBjb2xvciA9IDB4ZDk3MTM4O1xuICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICdyaXZlcicpIHtcbiAgICAgIHJhZGl1cyA9IDM5O1xuICAgICAgY29sb3IgPSAweDJjOWFiNztcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2NsaW1hdGUnKSB7XG4gICAgICByYWRpdXMgPSAxMDg7XG4gICAgICBjb2xvciA9IHRoaXMuY2xpbWF0ZVN1Yk1vZGUgPT09ICdhcmlkJyA/IDB4ZTBhMTQzIDogdGhpcy5jbGltYXRlU3ViTW9kZSA9PT0gJ2FscGluZScgPyAweDNiN2E3NSA6IDB4NmJhMzY4O1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVUb29sID09PSAncHJlc3N1cmUnKSB7XG4gICAgICByYWRpdXMgPSB0aGlzLnByZXNzdXJlU3ViTW9kZSA9PT0gJ3ByZWRhdG9yJyA/IDE0MCA6IDEwODtcbiAgICAgIGNvbG9yID0gMHhiODNiMmE7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVRvb2wgPT09ICd2b2xjYW5vJykge1xuICAgICAgcmFkaXVzID0gdGhpcy52b2xjYW5vU3ViTW9kZSA9PT0gJ2FzaCcgPyAxMTUgOiA1NDtcbiAgICAgIGNvbG9yID0gdGhpcy52b2xjYW5vU3ViTW9kZSA9PT0gJ2FzaCcgPyAweDVjNGI0NyA6IDB4OGI1ZmJmO1xuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVUb29sID09PSAncmVtb3ZlJykge1xuICAgICAgcmFkaXVzID0gNjA7XG4gICAgICBjb2xvciA9IDB4NGNhNjZiO1xuICAgIH1cblxuICAgIHRoaXMuYnJ1c2hSZXRpY2xlLmxpbmVTdHlsZSgyLjUsIGNvbG9yLCAwLjg1KTtcbiAgICB0aGlzLmJydXNoUmV0aWNsZS5zdHJva2VDaXJjbGUod29ybGRYLCB3b3JsZFksIHJhZGl1cyk7XG4gICAgdGhpcy5icnVzaFJldGljbGUuZmlsbFN0eWxlKGNvbG9yLCAwLjEpO1xuICAgIHRoaXMuYnJ1c2hSZXRpY2xlLmZpbGxDaXJjbGUod29ybGRYLCB3b3JsZFksIHJhZGl1cyk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRUZXJyYWluVmlzdWFscygpOiB2b2lkIHtcbiAgICB0aGlzLmJpb21lR3JhcGhpY3MuY2xlYXIoKTtcbiAgICB0aGlzLmNhbnlvbkxheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnBpbmVMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICAvLyAxLiBCaW9tZSB3YXRlcmNvbG9yIHRpbnRzICsgc2NhcmNpdHkgZHJ5IGNyb3NzaGF0Y2hcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5ncmlkLmNlbGxzKSB7XG4gICAgICBjb25zdCB4ID0gY2VsbC5jb2wgKiBDRUxMX1c7XG4gICAgICBjb25zdCB5ID0gY2VsbC5yb3cgKiBDRUxMX0g7XG5cbiAgICAgIGlmIChjZWxsLmJpb21lID09PSAnYXJpZCcpIHtcbiAgICAgICAgdGhpcy5iaW9tZUdyYXBoaWNzLmZpbGxTdHlsZSgweGU1YTk0YywgMC4zOCk7XG4gICAgICAgIHRoaXMuYmlvbWVHcmFwaGljcy5maWxsUmVjdCh4LCB5LCBDRUxMX1csIENFTExfSCk7XG4gICAgICB9IGVsc2UgaWYgKGNlbGwuYmlvbWUgPT09ICdhbHBpbmUnKSB7XG4gICAgICAgIHRoaXMuYmlvbWVHcmFwaGljcy5maWxsU3R5bGUoMHgyZDVlNTgsIDAuMzQpO1xuICAgICAgICB0aGlzLmJpb21lR3JhcGhpY3MuZmlsbFJlY3QoeCwgeSwgQ0VMTF9XLCBDRUxMX0gpO1xuICAgICAgfSBlbHNlIGlmIChjZWxsLmJpb21lID09PSAnYXNoJykge1xuICAgICAgICB0aGlzLmJpb21lR3JhcGhpY3MuZmlsbFN0eWxlKDB4M2EzMjMwLCAwLjU4KTtcbiAgICAgICAgdGhpcy5iaW9tZUdyYXBoaWNzLmZpbGxSZWN0KHgsIHksIENFTExfVywgQ0VMTF9IKTtcbiAgICAgIH1cblxuICAgICAgaWYgKGNlbGwuc2NhcmNpdHkgPiAwLjE1ICYmIGNlbGwuYmFycmllciA9PT0gJ25vbmUnKSB7XG4gICAgICAgIHRoaXMuYmlvbWVHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweDhjNTYyOCwgY2VsbC5zY2FyY2l0eSAqIDAuNDUpO1xuICAgICAgICB0aGlzLmJpb21lR3JhcGhpY3MubGluZUJldHdlZW4oeCArIDQsIHkgKyBDRUxMX0ggLSA0LCB4ICsgQ0VMTF9XIC0gNCwgeSArIDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBTdWJ0bGUgdG9wb2dyYXBoaWMgY29udG91ciBib3JkZXJzIHdoZXJlIGJpb21lIGNoYW5nZXNcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5ncmlkLmdldENlbGwoY2VsbC5jb2wgKyAxLCBjZWxsLnJvdyk7XG4gICAgICBjb25zdCBkb3duID0gdGhpcy5ncmlkLmdldENlbGwoY2VsbC5jb2wsIGNlbGwucm93ICsgMSk7XG4gICAgICBpZiAocmlnaHQgJiYgcmlnaHQuYmlvbWUgIT09IGNlbGwuYmlvbWUpIHtcbiAgICAgICAgdGhpcy5iaW9tZUdyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4M2EyZDIwLCAwLjI1KTtcbiAgICAgICAgdGhpcy5iaW9tZUdyYXBoaWNzLmxpbmVCZXR3ZWVuKHggKyBDRUxMX1csIHksIHggKyBDRUxMX1csIHkgKyBDRUxMX0gpO1xuICAgICAgfVxuICAgICAgaWYgKGRvd24gJiYgZG93bi5iaW9tZSAhPT0gY2VsbC5iaW9tZSkge1xuICAgICAgICB0aGlzLmJpb21lR3JhcGhpY3MubGluZVN0eWxlKDEuNSwgMHgzYTJkMjAsIDAuMjUpO1xuICAgICAgICB0aGlzLmJpb21lR3JhcGhpY3MubGluZUJldHdlZW4oeCwgeSArIENFTExfSCwgeCArIENFTExfVywgeSArIENFTExfSCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gU3RhbXAgY3Jpc3AgcmFzdGVyIGNhbnlvbiByb2NrcyBvbiBjYW55b24gY2VsbHMgKHN0cmlkZWQgY2xlYW5seSB0byBhdm9pZCBvdmVybGFwIGNsdXR0ZXIpXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5ncmlkLmdldENlbGwoYywgcik7XG4gICAgICAgIGlmICghY2VsbCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGN4ID0gYyAqIENFTExfVyArIENFTExfVyAqIDAuNTtcbiAgICAgICAgY29uc3QgY3kgPSByICogQ0VMTF9IICsgQ0VMTF9IICogMC41O1xuXG4gICAgICAgIGlmIChjZWxsLmJhcnJpZXIgPT09ICdjYW55b24nKSB7XG4gICAgICAgICAgLy8gRGFyayBjYW55b24gc2hhZG93IGJhc2UgdW5kZXIgcm9ja3NcbiAgICAgICAgICB0aGlzLmJpb21lR3JhcGhpY3MuZmlsbFN0eWxlKDB4M2QyNDE1LCAwLjQyKTtcbiAgICAgICAgICB0aGlzLmJpb21lR3JhcGhpY3MuZmlsbENpcmNsZShjeCArIDMsIGN5ICsgNCwgQ0VMTF9XICogMC43Mik7XG5cbiAgICAgICAgICBpZiAoKGMgKyByKSAlIDIgPT09IDApIHtcbiAgICAgICAgICAgIGNvbnN0IHJvY2sgPSB0aGlzLmFkZC5pbWFnZShjeCwgY3ksICdjYW55b25fcm9jaycpO1xuICAgICAgICAgICAgY29uc3Qgc2VlZCA9ICgoYyAqIDM3ICsgciAqIDczKSAlIDEwMCkgLyAxMDA7XG4gICAgICAgICAgICByb2NrLnNldFNjYWxlKDAuMjIgKyBzZWVkICogMC4wOCk7XG4gICAgICAgICAgICByb2NrLnNldFJvdGF0aW9uKHNlZWQgKiBNYXRoLlBJICogMik7XG4gICAgICAgICAgICB0aGlzLmNhbnlvbkxheWVyLmFkZChyb2NrKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoY2VsbC5iYXJyaWVyID09PSAnbm9uZScgJiYgY2VsbC5iaW9tZSA9PT0gJ2FscGluZScgJiYgKGMgKiAxMyArIHIgKiAyOSkgJSAxOSA9PT0gMCkge1xuICAgICAgICAgIGNvbnN0IHBpbmUgPSB0aGlzLmFkZC5pbWFnZShjeCwgY3ksICdwaW5lX2NsdXN0ZXInKTtcbiAgICAgICAgICBwaW5lLnNldFNjYWxlKDAuMTggKyAoKGMgKyByKSAlIDMpICogMC4wMyk7XG4gICAgICAgICAgcGluZS5zZXRBbHBoYSgwLjg4KTtcbiAgICAgICAgICB0aGlzLnBpbmVMYXllci5hZGQocGluZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJpdmVycygpOiB2b2lkIHtcbiAgICB0aGlzLnJpdmVyR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCBwaGFzZSA9IHRoaXMucml2ZXJBbmltUGhhc2U7XG5cbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5ncmlkLmNlbGxzKSB7XG4gICAgICBpZiAoY2VsbC5iYXJyaWVyICE9PSAncml2ZXInKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGN4ID0gY2VsbC5jb2wgKiBDRUxMX1cgKyBDRUxMX1cgKiAwLjU7XG4gICAgICBjb25zdCBjeSA9IGNlbGwucm93ICogQ0VMTF9IICsgQ0VMTF9IICogMC41O1xuICAgICAgY29uc3Qgc3VyZ2UgPSBjZWxsLmZsb29kUHVsc2UgPiAwID8gMS4zMiA6IDEuMDtcblxuICAgICAgLy8gUml2ZXJiYW5rIHNpbHQgZWRnZVxuICAgICAgdGhpcy5yaXZlckdyYXBoaWNzLmZpbGxTdHlsZSgweDIwNWQ2ZSwgMC42NSk7XG4gICAgICB0aGlzLnJpdmVyR3JhcGhpY3MuZmlsbENpcmNsZShjeCwgY3ksIENFTExfVyAqIDAuNzggKiBzdXJnZSk7XG5cbiAgICAgIC8vIFZpYnJhbnQgdHVycXVvaXNlIHJpdmVyIGNvcmVcbiAgICAgIHRoaXMucml2ZXJHcmFwaGljcy5maWxsU3R5bGUoY2VsbC5mbG9vZFB1bHNlID4gMCA/IDB4NTZjM2RjIDogMHgzOTljYjUsIDAuOTIpO1xuICAgICAgdGhpcy5yaXZlckdyYXBoaWNzLmZpbGxDaXJjbGUoY3gsIGN5LCBDRUxMX1cgKiAwLjYyICogc3VyZ2UpO1xuXG4gICAgICAvLyBBbmltYXRlZCB3aGl0ZSBmb2FtIGN1cnJlbnQgc3RyZWFrc1xuICAgICAgY29uc3Qgd2F2ZU9mZnNldCA9IE1hdGguc2luKHBoYXNlICsgY2VsbC5yb3cgKiAwLjcgKyBjZWxsLmNvbCAqIDAuNCkgKiA1O1xuICAgICAgdGhpcy5yaXZlckdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweGU4ZmJmZiwgMC42KTtcbiAgICAgIHRoaXMucml2ZXJHcmFwaGljcy5saW5lQmV0d2VlbihjeCAtIDQsIGN5IC0gNSArIHdhdmVPZmZzZXQsIGN4ICsgNCwgY3kgKyA1ICsgd2F2ZU9mZnNldCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQ3JlYXR1cmVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFsaXZlSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgY29uc3QgdGV4S2V5ID0gdGhpcy5zaW0uc3BlY2llc01vZGUgPT09ICdzcXVpcnJlbCcgPyAnc3F1aXJyZWxfYmFzZScgOiAnY2ljaGxpZF9iYXNlJztcbiAgICB0aGlzLmNyZXN0R3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnNpbS5jcmVhdHVyZXMpIHtcbiAgICAgIGFsaXZlSWRzLmFkZChjLmlkKTtcbiAgICAgIGxldCBzcHJpdGUgPSB0aGlzLmNyZWF0dXJlU3ByaXRlcy5nZXQoYy5pZCk7XG4gICAgICBpZiAoIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoYy54LCBjLnksIHRleEtleSk7XG4gICAgICAgIHNwcml0ZS5zZXREZXB0aCgxMik7XG4gICAgICAgIHRoaXMuY3JlYXR1cmVTcHJpdGVzLnNldChjLmlkLCBzcHJpdGUpO1xuICAgICAgfSBlbHNlIGlmIChzcHJpdGUudGV4dHVyZS5rZXkgIT09IHRleEtleSkge1xuICAgICAgICBzcHJpdGUuc2V0VGV4dHVyZSh0ZXhLZXkpO1xuICAgICAgfVxuXG4gICAgICBzcHJpdGUuc2V0UG9zaXRpb24oYy54LCBjLnkpO1xuICAgICAgLy8gVG9wLWRvd24gc3ByaXRlcyBmYWNlIHVwd2FyZCAoLVBJLzIpLCBzbyBhZGQgUEkvMiB0byBhbGlnbiB3aXRoIG1vdmVtZW50IGFuZ2xlXG4gICAgICBzcHJpdGUuc2V0Um90YXRpb24oYy5hbmdsZSArIE1hdGguUEkgKiAwLjUpO1xuXG4gICAgICAvLyBQaGVub3R5cGUgbW9ycGhpbmc6IGJvZHlTaXplICsgZWFyVGFpbFNpemUgdmlzdWFsbHkgcmVzaGFwZSB0aGUgY3JlYXR1cmUgaW4gcmVhbCB0aW1lIVxuICAgICAgY29uc3QgYmFzZVNjYWxlID0gdGhpcy5zaW0uc3BlY2llc01vZGUgPT09ICdzcXVpcnJlbCcgPyAwLjE2NSA6IDAuMTY7XG4gICAgICBjb25zdCBzY2FsZVggPSBiYXNlU2NhbGUgKiAoMC44MiArIGMuZ2Vub21lLmJvZHlTaXplICogMC4zNik7XG4gICAgICBjb25zdCBzY2FsZVkgPSBiYXNlU2NhbGUgKiAoMC44MiArIGMuZ2Vub21lLmVhclRhaWxTaXplICogMC40Mik7XG4gICAgICBzcHJpdGUuc2V0U2NhbGUoc2NhbGVYLCBzY2FsZVkpO1xuXG4gICAgICAvLyBDb2F0IGNvbG9yIHRpbnQgYmxlbmRzIGNvYXRUb25lIChwYWxlIGRlc2VydCBvY2hyZSAtPiB3YXJtIHZhbGxleSAtPiBkZWVwIGFscGluZSBzbGF0ZSlcbiAgICAgIGNvbnN0IHRpbnQgPSB0aGlzLmNvbXB1dGVQaGVub3R5cGVUaW50KGMpO1xuICAgICAgc3ByaXRlLnNldFRpbnQodGludCk7XG5cbiAgICAgIC8vIFN1YnRsZSBjbGFkZSBsaW5lYWdlIGhhbG8gJiBvcm5hbWVudGFsIGNvdXJ0c2hpcCBjcmVzdCBtYXJrIHdoZW4gZGl2ZXJnZWRcbiAgICAgIGlmIChjLmNsYWRlSWQgPiAwKSB7XG4gICAgICAgIGNvbnN0IGNsYWRlSGV4ID0gQ0xBREVfVElOVF9IRVhbYy5jbGFkZUlkXSA/PyAweGYyZTRjYztcbiAgICAgICAgdGhpcy5jcmVzdEdyYXBoaWNzLmxpbmVTdHlsZSgxLjYsIGNsYWRlSGV4LCAwLjU1KTtcbiAgICAgICAgdGhpcy5jcmVzdEdyYXBoaWNzLnN0cm9rZUNpcmNsZShjLngsIGMueSwgMTQgKyBjLmdlbm9tZS5jcmVzdE1hcmsgKiA0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZW1vdmUgZGVhZCBzcHJpdGVzXG4gICAgZm9yIChjb25zdCBbaWQsIHNwcml0ZV0gb2YgdGhpcy5jcmVhdHVyZVNwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFsaXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jcmVhdHVyZVNwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVQaGVub3R5cGVUaW50KGM6IENyZWF0dXJlKTogbnVtYmVyIHtcbiAgICAvLyBJbnRlcnBvbGF0ZSBjb2F0VG9uZTogMCA9IGJyaWdodCBzYW5keSBnb2xkICgweGY3ZDg5YyksIDAuNSA9IHdhcm0gdGFuICgweGRjYjk4YSksIDEgPSBjb29sIGFscGluZSB0ZWFsLXNsYXRlICgweDY3OGQ5NClcbiAgICBjb25zdCB0ID0gYy5nZW5vbWUuY29hdFRvbmU7XG4gICAgbGV0IHI6IG51bWJlcjtcbiAgICBsZXQgZzogbnVtYmVyO1xuICAgIGxldCBiOiBudW1iZXI7XG4gICAgaWYgKHQgPCAwLjUpIHtcbiAgICAgIGNvbnN0IGsgPSB0ICogMjtcbiAgICAgIHIgPSBNYXRoLnJvdW5kKDI0NyArICgyMjAgLSAyNDcpICogayk7XG4gICAgICBnID0gTWF0aC5yb3VuZCgyMTYgKyAoMTg1IC0gMjE2KSAqIGspO1xuICAgICAgYiA9IE1hdGgucm91bmQoMTU2ICsgKDEzOCAtIDE1NikgKiBrKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgayA9ICh0IC0gMC41KSAqIDI7XG4gICAgICByID0gTWF0aC5yb3VuZCgyMjAgKyAoMTAzIC0gMjIwKSAqIGspO1xuICAgICAgZyA9IE1hdGgucm91bmQoMTg1ICsgKDE0MSAtIDE4NSkgKiBrKTtcbiAgICAgIGIgPSBNYXRoLnJvdW5kKDEzOCArICgxNDggLSAxMzgpICogayk7XG4gICAgfVxuICAgIHJldHVybiBQaGFzZXIuRGlzcGxheS5Db2xvci5HZXRDb2xvcihyLCBnLCBiKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1ByZWRhdG9ycygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5ncmlkLnByZWRhdG9ycykge1xuICAgICAgYWN0aXZlSWRzLmFkZChwLmlkKTtcbiAgICAgIGNvbnN0IGh4ID0gcC54ICsgTWF0aC5jb3MocC5hbmdsZSkgKiAocC5yYWRpdXMgKiAwLjU4KTtcbiAgICAgIGNvbnN0IGh5ID0gcC55ICsgTWF0aC5zaW4ocC5hbmdsZSkgKiAocC5yYWRpdXMgKiAwLjU4KTtcblxuICAgICAgbGV0IHNoYWRvdyA9IHRoaXMuaGF3a1NoYWRvd3MuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCFzaGFkb3cpIHtcbiAgICAgICAgc2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZShoeCArIDE2LCBoeSArIDIyLCA0NiwgMjgsIDB4MWExNDEwLCAwLjI1KS5zZXREZXB0aCgxNSk7XG4gICAgICAgIHRoaXMuaGF3a1NoYWRvd3Muc2V0KHAuaWQsIHNoYWRvdyk7XG4gICAgICB9XG4gICAgICBzaGFkb3cuc2V0UG9zaXRpb24oaHggKyAxOCwgaHkgKyAyNCk7XG5cbiAgICAgIGxldCBoYXdrID0gdGhpcy5oYXdrU3ByaXRlcy5nZXQocC5pZCk7XG4gICAgICBpZiAoIWhhd2spIHtcbiAgICAgICAgaGF3ayA9IHRoaXMuYWRkLnNwcml0ZShoeCwgaHksICdwcmVkYXRvcl9oYXdrJykuc2V0U2NhbGUoMC4yOCkuc2V0RGVwdGgoMjIpO1xuICAgICAgICB0aGlzLmhhd2tTcHJpdGVzLnNldChwLmlkLCBoYXdrKTtcbiAgICAgIH1cbiAgICAgIGhhd2suc2V0UG9zaXRpb24oaHgsIGh5KTtcbiAgICAgIC8vIFRhbmdlbnQgdG8gY2lyY3VsYXIgZ2xpZGUgcGF0aFxuICAgICAgaGF3ay5zZXRSb3RhdGlvbihwLmFuZ2xlICsgTWF0aC5QSSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIGhhd2tdIG9mIHRoaXMuaGF3a1Nwcml0ZXMuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIGhhd2suZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmhhd2tTcHJpdGVzLmRlbGV0ZShpZCk7XG4gICAgICAgIGNvbnN0IHNoID0gdGhpcy5oYXdrU2hhZG93cy5nZXQoaWQpO1xuICAgICAgICBpZiAoc2gpIHtcbiAgICAgICAgICBzaC5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5oYXdrU2hhZG93cy5kZWxldGUoaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNvbmdOb3RlKGV2OiBTb25nRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mbG9hdGluZ05vdGVzLmxlbmd0aCA+IDI2KSByZXR1cm47XG4gICAgY29uc3Qgc3ltYm9sID0gZXYucmVqZWN0ZWQgPyAnXHUyNzE1JyA6IGV2LnNvbmdSaHl0aG0gPiAwLjU1ID8gJ1x1MjY2QicgOiAnXHUyNjZBJztcbiAgICBjb25zdCBjb2xvcnMgPSBbJyNmN2YxZTMnLCAnIzUyZTBjNCcsICcjZmY5ZDRkJywgJyNkMzliZmYnXTtcbiAgICBjb25zdCBjb2xvciA9IGV2LnJlamVjdGVkID8gJyNmZjU5NTknIDogY29sb3JzW2V2LmNsYWRlSWRdID8/ICcjZjdmMWUzJztcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChldi54LCBldi55IC0gMTIsIHN5bWJvbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGV2LnJlamVjdGVkID8gJzE4cHgnIDogJzE2cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzIzMWYxYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNCk7XG5cbiAgICB0aGlzLmZsb2F0aW5nTm90ZXMucHVzaCh7XG4gICAgICB0ZXh0OiB0eHQsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4xNSxcbiAgICAgIHZ5OiAtMjQsXG4gICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5wbGF5aW5nICYmICFldi5yZWplY3RlZCAmJiBNYXRoLnJhbmRvbSgpIDwgMC4zNSkge1xuICAgICAgdGhpcy5hdWRpb0N0cmwucGxheU1hdGluZ1NvbmdDaGltZShldi5zb25nUGl0Y2gsIGV2LnNvbmdSaHl0aG0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Wb2xjYW5vUGx1bWUoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDIwICsgTWF0aC5yYW5kb20oKSAqIDY1O1xuICAgICAgY29uc3QgcHVmZiA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoeCwgeSwgMTAgKyBNYXRoLnJhbmRvbSgpICogMTQsIGkgJSAzID09PSAwID8gMHhkOTVkMzkgOiAweDNiMzMzMCwgMC43NSlcbiAgICAgICAgLnNldERlcHRoKDI1KTtcbiAgICAgIHRoaXMuYXNoUHVmZnMucHVzaCh7XG4gICAgICAgIGdmeDogcHVmZixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gMTIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduSXNsYW5kSG9wUmluZyh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMTQsIDB4OGI1ZmJmLCAwLjM1KS5zZXREZXB0aCgyNSk7XG4gICAgcmluZy5zZXRTdHJva2VTdHlsZSgzLCAweGU4ZDVmZiwgMC45KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlOiAzLjQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA2NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdOb3Rlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbiA9IHRoaXMuZmxvYXRpbmdOb3Rlc1tpXTtcbiAgICAgIG4ubGlmZSArPSBkdDtcbiAgICAgIG4udGV4dC54ICs9IG4udnggKiBkdDtcbiAgICAgIG4udGV4dC55ICs9IG4udnkgKiBkdDtcbiAgICAgIG4udGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gbi5saWZlIC8gbi5tYXhMaWZlKSk7XG4gICAgICBpZiAobi5saWZlID49IG4ubWF4TGlmZSkge1xuICAgICAgICBuLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmZsb2F0aW5nTm90ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmFzaFB1ZmZzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5hc2hQdWZmc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIHAuZ2Z4LnggKz0gcC52eCAqIGR0O1xuICAgICAgcC5nZngueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLmdmeC5zZXRTY2FsZSgxICsgKHAubGlmZSAvIHAubWF4TGlmZSkgKiAxLjQpO1xuICAgICAgcC5nZnguc2V0QWxwaGEoTWF0aC5tYXgoMCwgMC43NSAqICgxIC0gcC5saWZlIC8gcC5tYXhMaWZlKSkpO1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC5nZnguZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmFzaFB1ZmZzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJhcnJpZXJUeXBlLCBCaW9tZVR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XID0gMTYwMDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IID0gOTAwO1xuZXhwb3J0IGNvbnN0IEdSSURfQ09MUyA9IDY0O1xuZXhwb3J0IGNvbnN0IEdSSURfUk9XUyA9IDM2O1xuZXhwb3J0IGNvbnN0IENFTExfVyA9IFdPUkxEX1cgLyBHUklEX0NPTFM7IC8vIDI1XG5leHBvcnQgY29uc3QgQ0VMTF9IID0gV09STERfSCAvIEdSSURfUk9XUzsgLy8gMjVcblxuZXhwb3J0IGludGVyZmFjZSBHcmlkQ2VsbCB7XG4gIGNvbDogbnVtYmVyO1xuICByb3c6IG51bWJlcjtcbiAgYmFycmllcjogQmFycmllclR5cGU7XG4gIGJpb21lOiBCaW9tZVR5cGU7XG4gIHJlZ2lvbklkOiBudW1iZXI7ICAgICAvLyBjb25uZWN0ZWQgY29tcG9uZW50IGlkICgtMSBmb3IgYmFycmllcilcbiAgc2NhcmNpdHk6IG51bWJlcjsgICAgIC8vIDAuLjEgKGhpZ2hlciA9IHNjYXJjZXIgZm9vZClcbiAgYXNoVGltZXI6IG51bWJlcjsgICAgIC8vID4gMCBtZWFucyBzbW9sZGVyaW5nIHZvbGNhbmljIGFzaFxuICBmbG9vZFB1bHNlOiBudW1iZXI7ICAgLy8gPiAwIG1lYW5zIHJpdmVyIGN1cnJlbnRseSBzdXJnaW5nXG4gIGVsZXZhdGlvbjogbnVtYmVyOyAgICAvLyAwLi4xIHN1YnRsZSBuYXR1cmFsIHRvcG9ncmFwaHkgZm9yIGNvbnRvdXIgbGluZXNcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQcmVkYXRvclpvbmUge1xuICBpZDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHR0bDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgV29ybGRHcmlkIHtcbiAgcHVibGljIGNlbGxzOiBHcmlkQ2VsbFtdID0gW107XG4gIHB1YmxpYyByZWdpb25TaXplczogTWFwPG51bWJlciwgbnVtYmVyPiA9IG5ldyBNYXAoKTtcbiAgcHVibGljIHJlZ2lvbkNvdW50ID0gMTtcbiAgcHVibGljIHByZWRhdG9yczogUHJlZGF0b3Jab25lW10gPSBbXTtcbiAgcHVibGljIGRpcnR5ID0gdHJ1ZTtcbiAgcHJpdmF0ZSBuZXh0UHJlZGF0b3JJZCA9IDE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5yZXNldCgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KCk6IHZvaWQge1xuICAgIHRoaXMuY2VsbHMgPSBbXTtcbiAgICB0aGlzLnByZWRhdG9ycyA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgLy8gR2VudGxlIGRldGVybWluaXN0aWMgdmFsbGV5IHRvcG9ncmFwaHkgKGhpZ2hlciBhdCBvdXRlciByaW1zLCBsdXNoIGZsb29yIGluIGNlbnRlcilcbiAgICAgICAgY29uc3QgbnggPSAoYyAvIChHUklEX0NPTFMgLSAxKSkgKiAyIC0gMTtcbiAgICAgICAgY29uc3QgbnkgPSAociAvIChHUklEX1JPV1MgLSAxKSkgKiAyIC0gMTtcbiAgICAgICAgY29uc3QgcmlkZ2UgPSBNYXRoLnNpbihjICogMC4yMikgKiBNYXRoLmNvcyhyICogMC4yNykgKiAwLjE4O1xuICAgICAgICBjb25zdCByaW0gPSBNYXRoLm1pbigxLCBNYXRoLmh5cG90KG54ICogMC44NSwgbnkgKiAwLjkpICogMC43Mik7XG4gICAgICAgIGNvbnN0IGVsZXZhdGlvbiA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIDAuMjIgKyByaW0gKiAwLjU1ICsgcmlkZ2UpKTtcblxuICAgICAgICAvLyBTbGlnaHQgbmF0dXJhbCBiaW9tZSBhY2NlbnRzIG9uIGZhciBjb3JuZXJzLCBtb3N0bHkgbHVzaCB2YWxsZXkgZmxvb3JcbiAgICAgICAgbGV0IGJpb21lOiBCaW9tZVR5cGUgPSAndmFsbGV5JztcbiAgICAgICAgaWYgKGMgPCA4ICYmIHIgPCAxMikgYmlvbWUgPSAnYWxwaW5lJztcbiAgICAgICAgZWxzZSBpZiAoYyA+IEdSSURfQ09MUyAtIDkgJiYgciA+IEdSSURfUk9XUyAtIDEzKSBiaW9tZSA9ICdhcmlkJztcblxuICAgICAgICB0aGlzLmNlbGxzLnB1c2goe1xuICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgYmFycmllcjogJ25vbmUnLFxuICAgICAgICAgIGJpb21lLFxuICAgICAgICAgIHJlZ2lvbklkOiAwLFxuICAgICAgICAgIHNjYXJjaXR5OiAwLFxuICAgICAgICAgIGFzaFRpbWVyOiAwLFxuICAgICAgICAgIGZsb29kUHVsc2U6IDAsXG4gICAgICAgICAgZWxldmF0aW9uLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVSZWdpb25zKCk7XG4gICAgdGhpcy5kaXJ0eSA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgaWR4KGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIHJvdyAqIEdSSURfQ09MUyArIGNvbDtcbiAgfVxuXG4gIHB1YmxpYyBpbkJvdW5kcyhjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICByZXR1cm4gY29sID49IDAgJiYgY29sIDwgR1JJRF9DT0xTICYmIHJvdyA+PSAwICYmIHJvdyA8IEdSSURfUk9XUztcbiAgfVxuXG4gIHB1YmxpYyBnZXRDZWxsKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IEdyaWRDZWxsIHwgbnVsbCB7XG4gICAgaWYgKCF0aGlzLmluQm91bmRzKGNvbCwgcm93KSkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHRoaXMuY2VsbHNbdGhpcy5pZHgoY29sLCByb3cpXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDZWxsQXRXb3JsZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IEdyaWRDZWxsIHwgbnVsbCB7XG4gICAgY29uc3QgY29sID0gTWF0aC5mbG9vcih4IC8gQ0VMTF9XKTtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKHkgLyBDRUxMX0gpO1xuICAgIHJldHVybiB0aGlzLmdldENlbGwoY29sLCByb3cpO1xuICB9XG5cbiAgcHVibGljIGlzUGFzc2FibGVXb3JsZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh4IDwgMjQgfHwgeCA+IFdPUkxEX1cgLSAyNCB8fCB5IDwgMjQgfHwgeSA+IFdPUkxEX0ggLSAyNCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdldENlbGxBdFdvcmxkKHgsIHkpO1xuICAgIHJldHVybiAhIWNlbGwgJiYgY2VsbC5iYXJyaWVyID09PSAnbm9uZSc7XG4gIH1cblxuICBwdWJsaWMgcGFpbnRCYXJyaWVyKHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlciwgYmFycmllcjogQmFycmllclR5cGUsIHJhZGl1c0NlbGxzID0gMS42KTogYm9vbGVhbiB7XG4gICAgY29uc3QgY3ggPSB3b3JsZFggLyBDRUxMX1c7XG4gICAgY29uc3QgY3kgPSB3b3JsZFkgLyBDRUxMX0g7XG4gICAgY29uc3QgckNlaWwgPSBNYXRoLmNlaWwocmFkaXVzQ2VsbHMpO1xuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG5cbiAgICBmb3IgKGxldCByID0gTWF0aC5mbG9vcihjeSkgLSByQ2VpbDsgciA8PSBNYXRoLmZsb29yKGN5KSArIHJDZWlsOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSBNYXRoLmZsb29yKGN4KSAtIHJDZWlsOyBjIDw9IE1hdGguZmxvb3IoY3gpICsgckNlaWw7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5nZXRDZWxsKGMsIHIpO1xuICAgICAgICBpZiAoIWNlbGwpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChjICsgMC41IC0gY3gsIHIgKyAwLjUgLSBjeSk7XG4gICAgICAgIGlmIChkaXN0IDw9IHJhZGl1c0NlbGxzKSB7XG4gICAgICAgICAgaWYgKGNlbGwuYmFycmllciAhPT0gYmFycmllcikge1xuICAgICAgICAgICAgY2VsbC5iYXJyaWVyID0gYmFycmllcjtcbiAgICAgICAgICAgIGlmIChiYXJyaWVyID09PSAnY2FueW9uJykgY2VsbC5lbGV2YXRpb24gPSBNYXRoLm1pbigxLCBjZWxsLmVsZXZhdGlvbiArIDAuMzUpO1xuICAgICAgICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGNoYW5nZWQpIHtcbiAgICAgIHRoaXMucmVjb21wdXRlUmVnaW9ucygpO1xuICAgICAgdGhpcy5kaXJ0eSA9IHRydWU7XG4gICAgfVxuICAgIHJldHVybiBjaGFuZ2VkO1xuICB9XG5cbiAgcHVibGljIHBhaW50QmlvbWUod29ybGRYOiBudW1iZXIsIHdvcmxkWTogbnVtYmVyLCBiaW9tZTogQmlvbWVUeXBlLCByYWRpdXNDZWxscyA9IDQuMik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGN4ID0gd29ybGRYIC8gQ0VMTF9XO1xuICAgIGNvbnN0IGN5ID0gd29ybGRZIC8gQ0VMTF9IO1xuICAgIGNvbnN0IHJDZWlsID0gTWF0aC5jZWlsKHJhZGl1c0NlbGxzKTtcbiAgICBsZXQgY2hhbmdlZCA9IGZhbHNlO1xuXG4gICAgZm9yIChsZXQgciA9IE1hdGguZmxvb3IoY3kpIC0gckNlaWw7IHIgPD0gTWF0aC5mbG9vcihjeSkgKyByQ2VpbDsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gTWF0aC5mbG9vcihjeCkgLSByQ2VpbDsgYyA8PSBNYXRoLmZsb29yKGN4KSArIHJDZWlsOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ2V0Q2VsbChjLCByKTtcbiAgICAgICAgaWYgKCFjZWxsKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoYyArIDAuNSAtIGN4LCByICsgMC41IC0gY3kpO1xuICAgICAgICBpZiAoZGlzdCA8PSByYWRpdXNDZWxscykge1xuICAgICAgICAgIGlmIChjZWxsLmJpb21lICE9PSBiaW9tZSkge1xuICAgICAgICAgICAgY2VsbC5iaW9tZSA9IGJpb21lO1xuICAgICAgICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChiaW9tZSA9PT0gJ2FzaCcpIHtcbiAgICAgICAgICAgIGNlbGwuYXNoVGltZXIgPSAxODtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoY2hhbmdlZCkgdGhpcy5kaXJ0eSA9IHRydWU7XG4gICAgcmV0dXJuIGNoYW5nZWQ7XG4gIH1cblxuICBwdWJsaWMgcGFpbnRTY2FyY2l0eSh3b3JsZFg6IG51bWJlciwgd29ybGRZOiBudW1iZXIsIHJhZGl1c0NlbGxzID0gNC4yKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY3ggPSB3b3JsZFggLyBDRUxMX1c7XG4gICAgY29uc3QgY3kgPSB3b3JsZFkgLyBDRUxMX0g7XG4gICAgY29uc3QgckNlaWwgPSBNYXRoLmNlaWwocmFkaXVzQ2VsbHMpO1xuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG5cbiAgICBmb3IgKGxldCByID0gTWF0aC5mbG9vcihjeSkgLSByQ2VpbDsgciA8PSBNYXRoLmZsb29yKGN5KSArIHJDZWlsOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSBNYXRoLmZsb29yKGN4KSAtIHJDZWlsOyBjIDw9IE1hdGguZmxvb3IoY3gpICsgckNlaWw7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5nZXRDZWxsKGMsIHIpO1xuICAgICAgICBpZiAoIWNlbGwpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChjICsgMC41IC0gY3gsIHIgKyAwLjUgLSBjeSk7XG4gICAgICAgIGlmIChkaXN0IDw9IHJhZGl1c0NlbGxzKSB7XG4gICAgICAgICAgY29uc3QgbmV4dCA9IE1hdGgubWluKDEsIGNlbGwuc2NhcmNpdHkgKyAwLjU1KTtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMobmV4dCAtIGNlbGwuc2NhcmNpdHkpID4gMC4wMSkge1xuICAgICAgICAgICAgY2VsbC5zY2FyY2l0eSA9IG5leHQ7XG4gICAgICAgICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGNoYW5nZWQpIHRoaXMuZGlydHkgPSB0cnVlO1xuICAgIHJldHVybiBjaGFuZ2VkO1xuICB9XG5cbiAgcHVibGljIGFkZFByZWRhdG9yWm9uZSh4OiBudW1iZXIsIHk6IG51bWJlcik6IFByZWRhdG9yWm9uZSB7XG4gICAgLy8gS2VlcCBtYXggNCBhY3RpdmUgaGF3a3M7IHJlcGxhY2Ugb2xkZXN0IGlmIG5lZWRlZFxuICAgIGlmICh0aGlzLnByZWRhdG9ycy5sZW5ndGggPj0gNCkge1xuICAgICAgdGhpcy5wcmVkYXRvcnMuc2hpZnQoKTtcbiAgICB9XG4gICAgY29uc3Qgem9uZTogUHJlZGF0b3Jab25lID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFByZWRhdG9ySWQrKyxcbiAgICAgIHg6IE1hdGgubWF4KDgwLCBNYXRoLm1pbihXT1JMRF9XIC0gODAsIHgpKSxcbiAgICAgIHk6IE1hdGgubWF4KDgwLCBNYXRoLm1pbihXT1JMRF9IIC0gODAsIHkpKSxcbiAgICAgIHJhZGl1czogMTQ1LFxuICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHR0bDogNDUsXG4gICAgfTtcbiAgICB0aGlzLnByZWRhdG9ycy5wdXNoKHpvbmUpO1xuICAgIHJldHVybiB6b25lO1xuICB9XG5cbiAgcHVibGljIGNsZWFyQWxsQmFycmllcnMoKTogYm9vbGVhbiB7XG4gICAgbGV0IGNoYW5nZWQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5jZWxscykge1xuICAgICAgaWYgKGNlbGwuYmFycmllciAhPT0gJ25vbmUnKSB7XG4gICAgICAgIGNlbGwuYmFycmllciA9ICdub25lJztcbiAgICAgICAgY2hhbmdlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICB0aGlzLnJlY29tcHV0ZVJlZ2lvbnMoKTtcbiAgICAgIHRoaXMuZGlydHkgPSB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gY2hhbmdlZDtcbiAgfVxuXG4gIC8qKlxuICAgKiBCdWlsZHMgYSBjbGVhbiBuYXR1cmFsIFMtY3VydmVkIGNhbnlvbiByaWRnZSAmIGNvbnRyYXN0aW5nIGJpb21lcyBzbyBwbGF5ZXJzXG4gICAqIGNhbiBpbW1lZGlhdGVseSBzZWUgYWxsb3BhdHJpYyBzcGVjaWF0aW9uIGluIGFjdGlvbiB2aWEgUXVpY2sgU3BsaXQgb3IgbWFudWFsIHBhaW50aW5nLlxuICAgKi9cbiAgcHVibGljIGFwcGx5UXVpY2tTcGxpdCgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4ociAqIDAuMjQpICogMi40O1xuICAgICAgY29uc3QgY2VudGVyQ29sID0gTWF0aC5yb3VuZChHUklEX0NPTFMgKiAwLjUgKyB3YXZlKTtcbiAgICAgIGZvciAobGV0IGRjID0gLTE7IGRjIDw9IDE7IGRjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZ2V0Q2VsbChjZW50ZXJDb2wgKyBkYywgcik7XG4gICAgICAgIGlmIChjZWxsKSB7XG4gICAgICAgICAgY2VsbC5iYXJyaWVyID0gciA+IDE0ICYmIHIgPCAyMyAmJiBkYyA9PT0gMCA/ICdyaXZlcicgOiAnY2FueW9uJztcbiAgICAgICAgICBpZiAoY2VsbC5iYXJyaWVyID09PSAnY2FueW9uJykgY2VsbC5lbGV2YXRpb24gPSBNYXRoLm1pbigxLCBjZWxsLmVsZXZhdGlvbiArIDAuMzUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICAvLyBTaGlmdCBXZXN0IHNpZGUgdG93YXJkIGNvb2wgTWlzdHkgQWxwaW5lIGFuZCBFYXN0IHNpZGUgdG93YXJkIEFyaWQgSGlnaCBQbGF0ZWF1XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfQ09MUzsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdldENlbGwoYywgcik7XG4gICAgICAgIGlmICghY2VsbCkgY29udGludWU7XG4gICAgICAgIGlmIChjIDwgY2VudGVyQ29sIC0gNCkge1xuICAgICAgICAgIGNlbGwuYmlvbWUgPSAnYWxwaW5lJztcbiAgICAgICAgfSBlbHNlIGlmIChjID4gY2VudGVyQ29sICsgNCkge1xuICAgICAgICAgIGNlbGwuYmlvbWUgPSAnYXJpZCc7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVSZWdpb25zKCk7XG4gICAgdGhpcy5kaXJ0eSA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclJpdmVyRmxvb2QoKTogYm9vbGVhbiB7XG4gICAgbGV0IGhhc1JpdmVyID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBjZWxsIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIGlmIChjZWxsLmJhcnJpZXIgPT09ICdyaXZlcicpIHtcbiAgICAgICAgY2VsbC5mbG9vZFB1bHNlID0gMy4yO1xuICAgICAgICBoYXNSaXZlciA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChoYXNSaXZlcikgdGhpcy5kaXJ0eSA9IHRydWU7XG4gICAgcmV0dXJuIGhhc1JpdmVyO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHZpc3VhbERpcnR5ID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBjZWxsIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIGlmIChjZWxsLmFzaFRpbWVyID4gMCkge1xuICAgICAgICBjZWxsLmFzaFRpbWVyID0gTWF0aC5tYXgoMCwgY2VsbC5hc2hUaW1lciAtIGR0KTtcbiAgICAgICAgaWYgKGNlbGwuYXNoVGltZXIgPT09IDAgJiYgY2VsbC5iaW9tZSA9PT0gJ2FzaCcpIHtcbiAgICAgICAgICBjZWxsLmJpb21lID0gJ3ZhbGxleSc7XG4gICAgICAgICAgdmlzdWFsRGlydHkgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoY2VsbC5mbG9vZFB1bHNlID4gMCkge1xuICAgICAgICBjZWxsLmZsb29kUHVsc2UgPSBNYXRoLm1heCgwLCBjZWxsLmZsb29kUHVsc2UgLSBkdCk7XG4gICAgICAgIGlmIChjZWxsLmZsb29kUHVsc2UgPT09IDApIHZpc3VhbERpcnR5ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChjZWxsLnNjYXJjaXR5ID4gMCkge1xuICAgICAgICBjZWxsLnNjYXJjaXR5ID0gTWF0aC5tYXgoMCwgY2VsbC5zY2FyY2l0eSAtIGR0ICogMC4wMDgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnByZWRhdG9ycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucHJlZGF0b3JzW2ldO1xuICAgICAgcC5hbmdsZSArPSBkdCAqIDAuODU7XG4gICAgICBwLnR0bCAtPSBkdDtcbiAgICAgIGlmIChwLnR0bCA8PSAwKSB7XG4gICAgICAgIHRoaXMucHJlZGF0b3JzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodmlzdWFsRGlydHkpIHRoaXMuZGlydHkgPSB0cnVlO1xuICB9XG5cbiAgLyoqXG4gICAqIDQtY29ubmVjdGVkIEJGUyBmbG9vZCBmaWxsIHRvIGlkZW50aWZ5IGlzb2xhdGVkIGdlb2dyYXBoaWMgaGFiaXRhdCByZWdpb25zLlxuICAgKi9cbiAgcHVibGljIHJlY29tcHV0ZVJlZ2lvbnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjZWxsIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIGNlbGwucmVnaW9uSWQgPSAtMTtcbiAgICB9XG4gICAgdGhpcy5yZWdpb25TaXplcy5jbGVhcigpO1xuXG4gICAgbGV0IG5leHRSZWdpb24gPSAwO1xuICAgIGNvbnN0IHF1ZXVlOiBudW1iZXJbXSA9IFtdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNlbGxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzdGFydCA9IHRoaXMuY2VsbHNbaV07XG4gICAgICBpZiAoc3RhcnQuYmFycmllciAhPT0gJ25vbmUnIHx8IHN0YXJ0LnJlZ2lvbklkICE9PSAtMSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHJpZCA9IG5leHRSZWdpb24rKztcbiAgICAgIGxldCBjb3VudCA9IDA7XG4gICAgICBzdGFydC5yZWdpb25JZCA9IHJpZDtcbiAgICAgIHF1ZXVlLmxlbmd0aCA9IDA7XG4gICAgICBxdWV1ZS5wdXNoKGkpO1xuXG4gICAgICBsZXQgaGVhZCA9IDA7XG4gICAgICB3aGlsZSAoaGVhZCA8IHF1ZXVlLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBjdXJJZHggPSBxdWV1ZVtoZWFkKytdO1xuICAgICAgICBjb25zdCBjdXIgPSB0aGlzLmNlbGxzW2N1cklkeF07XG4gICAgICAgIGNvdW50Kys7XG5cbiAgICAgICAgY29uc3QgbmVpZ2hib3JzID0gW1xuICAgICAgICAgIFtjdXIuY29sIC0gMSwgY3VyLnJvd10sXG4gICAgICAgICAgW2N1ci5jb2wgKyAxLCBjdXIucm93XSxcbiAgICAgICAgICBbY3VyLmNvbCwgY3VyLnJvdyAtIDFdLFxuICAgICAgICAgIFtjdXIuY29sLCBjdXIucm93ICsgMV0sXG4gICAgICAgIF07XG4gICAgICAgIGZvciAoY29uc3QgW25jLCBucl0gb2YgbmVpZ2hib3JzKSB7XG4gICAgICAgICAgaWYgKCF0aGlzLmluQm91bmRzKG5jLCBucikpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IG5JZHggPSB0aGlzLmlkeChuYywgbnIpO1xuICAgICAgICAgIGNvbnN0IG5DZWxsID0gdGhpcy5jZWxsc1tuSWR4XTtcbiAgICAgICAgICBpZiAobkNlbGwuYmFycmllciA9PT0gJ25vbmUnICYmIG5DZWxsLnJlZ2lvbklkID09PSAtMSkge1xuICAgICAgICAgICAgbkNlbGwucmVnaW9uSWQgPSByaWQ7XG4gICAgICAgICAgICBxdWV1ZS5wdXNoKG5JZHgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnJlZ2lvblNpemVzLnNldChyaWQsIGNvdW50KTtcbiAgICB9XG5cbiAgICAvLyBDb3VudCBtZWFuaW5nZnVsIHJlZ2lvbnMgKD49IDI0IGNlbGxzKVxuICAgIGxldCBtZWFuaW5nZnVsID0gMDtcbiAgICBmb3IgKGNvbnN0IHN6IG9mIHRoaXMucmVnaW9uU2l6ZXMudmFsdWVzKCkpIHtcbiAgICAgIGlmIChzeiA+PSAyNCkgbWVhbmluZ2Z1bCsrO1xuICAgIH1cbiAgICB0aGlzLnJlZ2lvbkNvdW50ID0gTWF0aC5tYXgoMSwgbWVhbmluZ2Z1bCk7XG4gIH1cblxuICBwdWJsaWMgaGFzQW55QmFycmllcigpOiBib29sZWFuIHtcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5jZWxscykge1xuICAgICAgaWYgKGNlbGwuYmFycmllciAhPT0gJ25vbmUnKSByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB0eXBlIHtcbiAgQmlvbWVUeXBlLFxuICBDcmVhdHVyZSxcbiAgR2Vub21lLFxuICBJc29sYXRpb25NZXRyaWNzLFxuICBMaW5lYWdlQnJhbmNoLFxuICBTaW1TbmFwc2hvdCxcbiAgU3BlY2llc01vZGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFdPUkxEX0gsIFdPUkxEX1csIFdvcmxkR3JpZCB9IGZyb20gJy4vV29ybGRHcmlkJztcblxuZXhwb3J0IGludGVyZmFjZSBTb25nRXZlbnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgY2xhZGVJZDogbnVtYmVyO1xuICBzb25nUGl0Y2g6IG51bWJlcjtcbiAgc29uZ1JoeXRobTogbnVtYmVyO1xuICByZWplY3RlZD86IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRmxvb2RFdmVudCB7XG4gIHdhc2hlZENvdW50OiBudW1iZXI7XG59XG5cbmNvbnN0IENMQURFX0NPTE9SUyA9IFsnI2M2OWM2ZCcsICcjM2U4NDdiJywgJyNkOTcxMzgnLCAnIzhiNWZiZiddO1xuY29uc3QgQ0xBREVfTkFNRVNfU1FVSVJSRUwgPSBbXG4gICdBbmNlc3RyYWwgVmFsbGV5IFNxdWlycmVsJyxcbiAgJ0FscGluZSBQaW5lIFNxdWlycmVsJyxcbiAgJ01lc2EgQ2FueW9uIFNxdWlycmVsJyxcbiAgJ1BsYXRlYXUgRm91bmRlciBTcXVpcnJlbCcsXG5dO1xuY29uc3QgQ0xBREVfTkFNRVNfQ0lDSExJRCA9IFtcbiAgJ0FuY2VzdHJhbCBSaWZ0IENpY2hsaWQnLFxuICAnRGVlcCBTYXBwaGlyZSBDaWNobGlkJyxcbiAgJ1N1bmxpdCBBbWJlciBDaWNobGlkJyxcbiAgJ0F0b2xsIEZvdW5kZXIgQ2ljaGxpZCcsXG5dO1xuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB2KSk7XG59XG5cbmZ1bmN0aW9uIGNpcmN1bGFyRGlzdDAxKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgZCA9IE1hdGguYWJzKGEgLSBiKTtcbiAgcmV0dXJuIE1hdGgubWluKGQsIDEgLSBkKTtcbn1cblxuZnVuY3Rpb24gY2xvbmVHZW5vbWUoZzogR2Vub21lKTogR2Vub21lIHtcbiAgcmV0dXJuIHtcbiAgICBjb2F0VG9uZTogZy5jb2F0VG9uZSxcbiAgICBlYXJUYWlsU2l6ZTogZy5lYXJUYWlsU2l6ZSxcbiAgICBib2R5U2l6ZTogZy5ib2R5U2l6ZSxcbiAgICBjcmVzdE1hcms6IGcuY3Jlc3RNYXJrLFxuICAgIHNvbmdQaXRjaDogZy5zb25nUGl0Y2gsXG4gICAgc29uZ1JoeXRobTogZy5zb25nUmh5dGhtLFxuICAgIGJyZWVkU2Vhc29uOiBnLmJyZWVkU2Vhc29uLFxuICAgIGRhbmNlU3R5bGU6IGcuZGFuY2VTdHlsZSxcbiAgICBnZW5ldGljU2VxOiBbLi4uZy5nZW5ldGljU2VxXSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlQW5jZXN0cmFsR2Vub21lKCk6IEdlbm9tZSB7XG4gIHJldHVybiB7XG4gICAgY29hdFRvbmU6IDAuNDggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA4LFxuICAgIGVhclRhaWxTaXplOiAwLjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA4LFxuICAgIGJvZHlTaXplOiAwLjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA4LFxuICAgIGNyZXN0TWFyazogMC4yNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDgsXG4gICAgc29uZ1BpdGNoOiAwLjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA2LFxuICAgIHNvbmdSaHl0aG06IDAuNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDYsXG4gICAgYnJlZWRTZWFzb246IDAuNDUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA2LFxuICAgIGRhbmNlU3R5bGU6IDAuNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDYsXG4gICAgZ2VuZXRpY1NlcTogQXJyYXkuZnJvbSh7IGxlbmd0aDogOCB9LCAoKSA9PiAwLjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA2KSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gYmlvbWVPcHRpbWEoYmlvbWU6IEJpb21lVHlwZSk6IHtcbiAgY29hdFRvbmU6IG51bWJlcjtcbiAgZWFyVGFpbFNpemU6IG51bWJlcjtcbiAgYm9keVNpemU6IG51bWJlcjtcbiAgYnJlZWRTZWFzb246IG51bWJlcjtcbiAgc29uZ1BpdGNoOiBudW1iZXI7XG4gIHNvbmdSaHl0aG06IG51bWJlcjtcbiAgZGFuY2VTdHlsZTogbnVtYmVyO1xuICBjcmVzdE1hcms6IG51bWJlcjtcbn0ge1xuICBzd2l0Y2ggKGJpb21lKSB7XG4gICAgY2FzZSAnYXJpZCc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICBjb2F0VG9uZTogMC4wOCxcbiAgICAgICAgZWFyVGFpbFNpemU6IDAuOTQsXG4gICAgICAgIGJvZHlTaXplOiAwLjI0LFxuICAgICAgICBicmVlZFNlYXNvbjogMC4xMixcbiAgICAgICAgc29uZ1BpdGNoOiAwLjg4LFxuICAgICAgICBzb25nUmh5dGhtOiAwLjg2LFxuICAgICAgICBkYW5jZVN0eWxlOiAwLjg4LFxuICAgICAgICBjcmVzdE1hcms6IDAuODUsXG4gICAgICB9O1xuICAgIGNhc2UgJ2FscGluZSc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICBjb2F0VG9uZTogMC45NCxcbiAgICAgICAgZWFyVGFpbFNpemU6IDAuMDgsXG4gICAgICAgIGJvZHlTaXplOiAwLjg2LFxuICAgICAgICBicmVlZFNlYXNvbjogMC42NCxcbiAgICAgICAgc29uZ1BpdGNoOiAwLjE0LFxuICAgICAgICBzb25nUmh5dGhtOiAwLjE2LFxuICAgICAgICBkYW5jZVN0eWxlOiAwLjE0LFxuICAgICAgICBjcmVzdE1hcms6IDAuNzIsXG4gICAgICB9O1xuICAgIGNhc2UgJ2FzaCc6XG4gICAgICByZXR1cm4ge1xuICAgICAgICBjb2F0VG9uZTogMC44MixcbiAgICAgICAgZWFyVGFpbFNpemU6IDAuNDUsXG4gICAgICAgIGJvZHlTaXplOiAwLjQyLFxuICAgICAgICBicmVlZFNlYXNvbjogMC44MixcbiAgICAgICAgc29uZ1BpdGNoOiAwLjI4LFxuICAgICAgICBzb25nUmh5dGhtOiAwLjc4LFxuICAgICAgICBkYW5jZVN0eWxlOiAwLjc1LFxuICAgICAgICBjcmVzdE1hcms6IDAuOTIsXG4gICAgICB9O1xuICAgIGRlZmF1bHQ6XG4gICAgICByZXR1cm4ge1xuICAgICAgICBjb2F0VG9uZTogMC40OCxcbiAgICAgICAgZWFyVGFpbFNpemU6IDAuNSxcbiAgICAgICAgYm9keVNpemU6IDAuNSxcbiAgICAgICAgYnJlZWRTZWFzb246IDAuNDUsXG4gICAgICAgIHNvbmdQaXRjaDogMC41LFxuICAgICAgICBzb25nUmh5dGhtOiAwLjUsXG4gICAgICAgIGRhbmNlU3R5bGU6IDAuNSxcbiAgICAgICAgY3Jlc3RNYXJrOiAwLjI4LFxuICAgICAgfTtcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRXZvbHV0aW9uU2ltIHtcbiAgcHVibGljIHJlYWRvbmx5IGdyaWQ6IFdvcmxkR3JpZDtcbiAgcHVibGljIHJlYWRvbmx5IGV2ZW50cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcbiAgcHVibGljIGNyZWF0dXJlczogQ3JlYXR1cmVbXSA9IFtdO1xuICBwdWJsaWMgbWlsbGVubmlhID0gMDsgLy8gaW4ga3lyICh0aG91c2FuZHMgb2YgeWVhcnMpXG4gIHB1YmxpYyBzcGVlZCA9IDE7XG4gIHB1YmxpYyBzcGVjaWVzTW9kZTogU3BlY2llc01vZGUgPSAnc3F1aXJyZWwnO1xuXG4gIHB1YmxpYyBtZXRyaWNzOiBJc29sYXRpb25NZXRyaWNzID0ge1xuICAgIGdlbmVGbG93OiAxMDAsXG4gICAgYmVoYXZpb3JhbDogMCxcbiAgICB0ZW1wb3JhbDogMCxcbiAgICBnZW5ldGljOiAwLFxuICAgIGNvbWJpbmVkOiAwLFxuICAgIHJlZ2lvbkNvdW50OiAxLFxuICAgIHNwZWNpZXNDb3VudDogMSxcbiAgICBzcGVjaWF0aW9uQWNoaWV2ZWQ6IGZhbHNlLFxuICAgIGJhcnJpZXJUZXN0ZWQ6IGZhbHNlLFxuICAgIGJhcnJpZXJUZXN0UmVzdWx0OiAnbm9uZScsXG4gICAgaHlicmlkQXR0ZW1wdHM6IDAsXG4gICAgaHlicmlkUmVqZWN0aW9uczogMCxcbiAgfTtcblxuICBwdWJsaWMgYnJhbmNoZXM6IExpbmVhZ2VCcmFuY2hbXSA9IFtdO1xuXG4gIHByaXZhdGUgbmV4dENyZWF0dXJlSWQgPSAxO1xuICBwcml2YXRlIG1ldHJpY0FjY3VtID0gMDtcbiAgcHJpdmF0ZSBmbG9vZFRpbWVyID0gMTg7XG4gIHByaXZhdGUgaGFkU3BsaXRCZWZvcmVSZW1vdmFsID0gZmFsc2U7XG4gIHByaXZhdGUgc3BsaXRTdGFydEt5cjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZm91bmRlckNsYWRlQ3JlYXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNwZWNpYXRpb25Ob3RpZmllZCA9IGZhbHNlO1xuICBwcml2YXRlIHRlc3RSZXN1bHROb3RpZmllZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGdyaWQ6IFdvcmxkR3JpZCkge1xuICAgIHRoaXMuZ3JpZCA9IGdyaWQ7XG4gICAgdGhpcy5yZXNldCgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KCk6IHZvaWQge1xuICAgIHRoaXMuZ3JpZC5yZXNldCgpO1xuICAgIHRoaXMuY3JlYXR1cmVzID0gW107XG4gICAgdGhpcy5taWxsZW5uaWEgPSAwO1xuICAgIHRoaXMubWV0cmljQWNjdW0gPSAwO1xuICAgIHRoaXMuZmxvb2RUaW1lciA9IDE4O1xuICAgIHRoaXMuaGFkU3BsaXRCZWZvcmVSZW1vdmFsID0gZmFsc2U7XG4gICAgdGhpcy5zcGxpdFN0YXJ0S3lyID0gbnVsbDtcbiAgICB0aGlzLmZvdW5kZXJDbGFkZUNyZWF0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwZWNpYXRpb25Ob3RpZmllZCA9IGZhbHNlO1xuICAgIHRoaXMudGVzdFJlc3VsdE5vdGlmaWVkID0gZmFsc2U7XG5cbiAgICB0aGlzLm1ldHJpY3MgPSB7XG4gICAgICBnZW5lRmxvdzogMTAwLFxuICAgICAgYmVoYXZpb3JhbDogMCxcbiAgICAgIHRlbXBvcmFsOiAwLFxuICAgICAgZ2VuZXRpYzogMCxcbiAgICAgIGNvbWJpbmVkOiAwLFxuICAgICAgcmVnaW9uQ291bnQ6IDEsXG4gICAgICBzcGVjaWVzQ291bnQ6IDEsXG4gICAgICBzcGVjaWF0aW9uQWNoaWV2ZWQ6IGZhbHNlLFxuICAgICAgYmFycmllclRlc3RlZDogZmFsc2UsXG4gICAgICBiYXJyaWVyVGVzdFJlc3VsdDogJ25vbmUnLFxuICAgICAgaHlicmlkQXR0ZW1wdHM6IDAsXG4gICAgICBoeWJyaWRSZWplY3Rpb25zOiAwLFxuICAgIH07XG5cbiAgICBjb25zdCBuYW1lcyA9IHRoaXMuc3BlY2llc01vZGUgPT09ICdzcXVpcnJlbCcgPyBDTEFERV9OQU1FU19TUVVJUlJFTCA6IENMQURFX05BTUVTX0NJQ0hMSUQ7XG4gICAgdGhpcy5icmFuY2hlcyA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6IDAsXG4gICAgICAgIHBhcmVudElkOiBudWxsLFxuICAgICAgICBuYW1lOiBuYW1lc1swXSxcbiAgICAgICAgY29sb3I6IENMQURFX0NPTE9SU1swXSxcbiAgICAgICAgc3RhcnRLeXI6IDAsXG4gICAgICAgIGRpdmVyZ2VuY2U6IDAsXG4gICAgICAgIHBvcHVsYXRpb246IDU2LFxuICAgICAgICBzcGVjaWF0ZWQ6IGZhbHNlLFxuICAgICAgICBkb21pbmFudEJpb21lOiAndmFsbGV5JyxcbiAgICAgICAgYXZnU29uZ1BpdGNoOiAwLjUsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICAvLyBTcGF3biBpbml0aWFsIGFuY2VzdHJhbCBwb3B1bGF0aW9uIGRpc3RyaWJ1dGVkIHNtb290aGx5IGFjcm9zcyB0aGUgdmFsbGV5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1NjsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gMTQwICsgTWF0aC5yYW5kb20oKSAqIChXT1JMRF9XIC0gMjgwKTtcbiAgICAgIGNvbnN0IHkgPSAxMjAgKyBNYXRoLnJhbmRvbSgpICogKFdPUkxEX0ggLSAyNDApO1xuICAgICAgdGhpcy5zcGF3bkNyZWF0dXJlKHgsIHksIGNyZWF0ZUFuY2VzdHJhbEdlbm9tZSgpLCAwKTtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3BlY2llc01vZGUobW9kZTogU3BlY2llc01vZGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zcGVjaWVzTW9kZSA9PT0gbW9kZSkgcmV0dXJuO1xuICAgIHRoaXMuc3BlY2llc01vZGUgPSBtb2RlO1xuICAgIGNvbnN0IG5hbWVzID0gbW9kZSA9PT0gJ3NxdWlycmVsJyA/IENMQURFX05BTUVTX1NRVUlSUkVMIDogQ0xBREVfTkFNRVNfQ0lDSExJRDtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5icmFuY2hlcykge1xuICAgICAgYi5uYW1lID0gbmFtZXNbYi5pZF0gPz8gYi5uYW1lO1xuICAgIH1cbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzcGVjaWVzTW9kZUNoYW5nZWQnLCBtb2RlKTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3bkNyZWF0dXJlKHg6IG51bWJlciwgeTogbnVtYmVyLCBnZW5vbWU6IEdlbm9tZSwgY2xhZGVJZDogbnVtYmVyKTogQ3JlYXR1cmUge1xuICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWQuZ2V0Q2VsbEF0V29ybGQoeCwgeSk7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3QgYzogQ3JlYXR1cmUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0Q3JlYXR1cmVJZCsrLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogMjgsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogMjgsXG4gICAgICBhbmdsZSxcbiAgICAgIGFnZTogTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgZW5lcmd5OiAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICBtYXRpbmdDb29sZG93bjogMiArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgc29uZ1RpbWVyOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgIHJlZ2lvbklkOiBjZWxsID8gY2VsbC5yZWdpb25JZCA6IDAsXG4gICAgICBjbGFkZUlkLFxuICAgICAgZ2Vub21lLFxuICAgICAgYWxlcnRuZXNzOiAwLjQgKyBNYXRoLnJhbmRvbSgpICogMC4yLFxuICAgICAgYWxpdmU6IHRydWUsXG4gICAgfTtcbiAgICB0aGlzLmNyZWF0dXJlcy5wdXNoKGMpO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgLyoqXG4gICAqIFZvbGNhbmljIGFzaCBibGFzdDogbG9jYWxpemVkIG1hc3MgZGllLW9mZiBib3R0bGVuZWNrICsgcmFwaWQgZHJpZnQgb24gc3Vydml2b3JzLlxuICAgKi9cbiAgcHVibGljIHRyaWdnZXJWb2xjYW5pY0FzaCh3b3JsZFg6IG51bWJlciwgd29ybGRZOiBudW1iZXIpOiBudW1iZXIge1xuICAgIHRoaXMuZ3JpZC5wYWludEJpb21lKHdvcmxkWCwgd29ybGRZLCAnYXNoJywgNC41KTtcbiAgICBsZXQgY2FzdWFsdGllcyA9IDA7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3JlYXR1cmVzKSB7XG4gICAgICBpZiAoIWMuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoYy54IC0gd29ybGRYLCBjLnkgLSB3b3JsZFkpO1xuICAgICAgaWYgKGQgPCAxNTUpIHtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjYyICYmIHRoaXMuY3JlYXR1cmVzLmxlbmd0aCAtIGNhc3VhbHRpZXMgPiAxNikge1xuICAgICAgICAgIGMuYWxpdmUgPSBmYWxzZTtcbiAgICAgICAgICBjYXN1YWx0aWVzKys7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gQm90dGxlbmVjayBzdXJ2aXZvcnMgdW5kZXJnbyBzdHJvbmcgZ2VuZXRpYyBkcmlmdCBzaGlmdFxuICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYy5nZW5vbWUuZ2VuZXRpY1NlcS5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgYy5nZW5vbWUuZ2VuZXRpY1NlcVtpXSA9IGNsYW1wMDEoYy5nZW5vbWUuZ2VuZXRpY1NlcVtpXSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjIpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjLmdlbm9tZS5jb2F0VG9uZSA9IGNsYW1wMDEoYy5nZW5vbWUuY29hdFRvbmUgKyAwLjE0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmNyZWF0dXJlcyA9IHRoaXMuY3JlYXR1cmVzLmZpbHRlcigoYykgPT4gYy5hbGl2ZSk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgndm9sY2FubycsIHsgeDogd29ybGRYLCB5OiB3b3JsZFksIGNhc3VhbHRpZXMgfSk7XG4gICAgcmV0dXJuIGNhc3VhbHRpZXM7XG4gIH1cblxuICAvKipcbiAgICogSXNsYW5kIEhvcHBpbmc6IHRyYW5zZmVycyBhIHNtYWxsIGZvdW5kZXIgZ3JvdXAgb250byBhIHRhcmdldCBwb2NrZXQgcGxhdGVhdVxuICAgKiB3aXRoIGltbWVkaWF0ZSBGb3VuZGVyIEVmZmVjdCBkaXZlcmdlbmNlLlxuICAgKi9cbiAgcHVibGljIHRyaWdnZXJJc2xhbmRIb3Aod29ybGRYOiBudW1iZXIsIHdvcmxkWTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBpZiAoIXRoaXMuZ3JpZC5pc1Bhc3NhYmxlV29ybGQod29ybGRYLCB3b3JsZFkpKSByZXR1cm4gMDtcbiAgICBpZiAodGhpcy5jcmVhdHVyZXMubGVuZ3RoID09PSAwKSByZXR1cm4gMDtcblxuICAgIC8vIFBpY2sgYSBmb3VuZGVyIGdlbm9tZSBmcm9tIGFuIGV4aXN0aW5nIGNyZWF0dXJlIGFuZCBhcHBseSBGb3VuZGVyIEVmZmVjdCBkcmlmdFxuICAgIGNvbnN0IHNvdXJjZSA9IHRoaXMuY3JlYXR1cmVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHRoaXMuY3JlYXR1cmVzLmxlbmd0aCldO1xuICAgIGNvbnN0IGZvdW5kZXJCYXNlID0gY2xvbmVHZW5vbWUoc291cmNlLmdlbm9tZSk7XG4gICAgZm91bmRlckJhc2UuY29hdFRvbmUgPSBjbGFtcDAxKGZvdW5kZXJCYXNlLmNvYXRUb25lICsgKE1hdGgucmFuZG9tKCkgPiAwLjUgPyAwLjIyIDogLTAuMjIpKTtcbiAgICBmb3VuZGVyQmFzZS5zb25nUGl0Y2ggPSBjbGFtcDAxKGZvdW5kZXJCYXNlLnNvbmdQaXRjaCArIChNYXRoLnJhbmRvbSgpID4gMC41ID8gMC4yNSA6IC0wLjI1KSk7XG4gICAgZm91bmRlckJhc2UuYnJlZWRTZWFzb24gPSAoZm91bmRlckJhc2UuYnJlZWRTZWFzb24gKyAwLjI4KSAlIDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBmb3VuZGVyQmFzZS5nZW5ldGljU2VxLmxlbmd0aDsgaSsrKSB7XG4gICAgICBmb3VuZGVyQmFzZS5nZW5ldGljU2VxW2ldID0gY2xhbXAwMShmb3VuZGVyQmFzZS5nZW5ldGljU2VxW2ldICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4zKTtcbiAgICB9XG5cbiAgICBjb25zdCBjbGFkZUlkID0gMztcbiAgICBsZXQgc3Bhd25lZCA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGlmICh0aGlzLmNyZWF0dXJlcy5sZW5ndGggPj0gOTYpIGJyZWFrO1xuICAgICAgY29uc3Qgb3ggPSB3b3JsZFggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NDtcbiAgICAgIGNvbnN0IG95ID0gd29ybGRZICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDQ7XG4gICAgICBpZiAodGhpcy5ncmlkLmlzUGFzc2FibGVXb3JsZChveCwgb3kpKSB7XG4gICAgICAgIGNvbnN0IGcgPSBjbG9uZUdlbm9tZShmb3VuZGVyQmFzZSk7XG4gICAgICAgIGcuY29hdFRvbmUgPSBjbGFtcDAxKGcuY29hdFRvbmUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjA2KTtcbiAgICAgICAgdGhpcy5zcGF3bkNyZWF0dXJlKG94LCBveSwgZywgY2xhZGVJZCk7XG4gICAgICAgIHNwYXduZWQrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc3Bhd25lZCA+IDAgJiYgIXRoaXMuZm91bmRlckNsYWRlQ3JlYXRlZCkge1xuICAgICAgdGhpcy5mb3VuZGVyQ2xhZGVDcmVhdGVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IG5hbWVzID0gdGhpcy5zcGVjaWVzTW9kZSA9PT0gJ3NxdWlycmVsJyA/IENMQURFX05BTUVTX1NRVUlSUkVMIDogQ0xBREVfTkFNRVNfQ0lDSExJRDtcbiAgICAgIHRoaXMuYnJhbmNoZXMucHVzaCh7XG4gICAgICAgIGlkOiAzLFxuICAgICAgICBwYXJlbnRJZDogMCxcbiAgICAgICAgbmFtZTogbmFtZXNbM10sXG4gICAgICAgIGNvbG9yOiBDTEFERV9DT0xPUlNbM10sXG4gICAgICAgIHN0YXJ0S3lyOiB0aGlzLm1pbGxlbm5pYSxcbiAgICAgICAgZGl2ZXJnZW5jZTogMC4zNSxcbiAgICAgICAgcG9wdWxhdGlvbjogc3Bhd25lZCxcbiAgICAgICAgc3BlY2lhdGVkOiBmYWxzZSxcbiAgICAgICAgZG9taW5hbnRCaW9tZTogdGhpcy5ncmlkLmdldENlbGxBdFdvcmxkKHdvcmxkWCwgd29ybGRZKT8uYmlvbWUgPz8gJ3ZhbGxleScsXG4gICAgICAgIGF2Z1NvbmdQaXRjaDogZm91bmRlckJhc2Uuc29uZ1BpdGNoLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ2lzbGFuZEhvcCcsIHsgeDogd29ybGRYLCB5OiB3b3JsZFksIGNvdW50OiBzcGF3bmVkIH0pO1xuICAgIHJldHVybiBzcGF3bmVkO1xuICB9XG5cbiAgcHVibGljIG5vdGlmeUJhcnJpZXJSZW1vdmVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmhhZFNwbGl0QmVmb3JlUmVtb3ZhbCAmJiB0aGlzLmdyaWQucmVnaW9uQ291bnQgPT09IDEpIHtcbiAgICAgIHRoaXMubWV0cmljcy5iYXJyaWVyVGVzdGVkID0gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChyYXdEdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihyYXdEdCwgMC4wOCkgKiB0aGlzLnNwZWVkO1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyAxIHJlYWwgc2Vjb25kIGF0IDF4IHNwZWVkID0gfjIuNCBtaWxsZW5uaWEgKGt5cikgc28gYSBmdWxsIHNwZWNpYXRpb24gYXJjIHRha2VzIH4zMC01MHMgYXQgMngtNHhcbiAgICB0aGlzLm1pbGxlbm5pYSArPSBkdCAqIDIuNDtcbiAgICB0aGlzLmdyaWQudXBkYXRlKGR0KTtcblxuICAgIC8vIE9jY2FzaW9uYWwgcml2ZXIgZmxvb2QgcHVsc2VcbiAgICB0aGlzLmZsb29kVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuZmxvb2RUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmZsb29kVGltZXIgPSAxNCArIE1hdGgucmFuZG9tKCkgKiAxMDtcbiAgICAgIGlmICh0aGlzLmdyaWQudHJpZ2dlclJpdmVyRmxvb2QoKSkge1xuICAgICAgICBsZXQgd2FzaGVkQ291bnQgPSAwO1xuICAgICAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcmVhdHVyZXMpIHtcbiAgICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5ncmlkLmdldENlbGxBdFdvcmxkKGMueCwgYy55KTtcbiAgICAgICAgICBpZiAoIWNlbGwpIGNvbnRpbnVlO1xuICAgICAgICAgIC8vIENoZWNrIGFkamFjZW50IHJpdmVyIGNlbGxcbiAgICAgICAgICBjb25zdCBuZWFyUml2ZXIgPVxuICAgICAgICAgICAgdGhpcy5ncmlkLmdldENlbGwoY2VsbC5jb2wgLSAxLCBjZWxsLnJvdyk/LmJhcnJpZXIgPT09ICdyaXZlcicgfHxcbiAgICAgICAgICAgIHRoaXMuZ3JpZC5nZXRDZWxsKGNlbGwuY29sICsgMSwgY2VsbC5yb3cpPy5iYXJyaWVyID09PSAncml2ZXInIHx8XG4gICAgICAgICAgICB0aGlzLmdyaWQuZ2V0Q2VsbChjZWxsLmNvbCwgY2VsbC5yb3cgLSAxKT8uYmFycmllciA9PT0gJ3JpdmVyJyB8fFxuICAgICAgICAgICAgdGhpcy5ncmlkLmdldENlbGwoY2VsbC5jb2wsIGNlbGwucm93ICsgMSk/LmJhcnJpZXIgPT09ICdyaXZlcic7XG4gICAgICAgICAgaWYgKG5lYXJSaXZlcikge1xuICAgICAgICAgICAgYy52eSArPSA0NTtcbiAgICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC4yNSAmJiB0aGlzLmNyZWF0dXJlcy5sZW5ndGggLSB3YXNoZWRDb3VudCA+IDE4KSB7XG4gICAgICAgICAgICAgIGMuYWxpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgICAgd2FzaGVkQ291bnQrKztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHdhc2hlZENvdW50ID4gMCkge1xuICAgICAgICAgIHRoaXMuY3JlYXR1cmVzID0gdGhpcy5jcmVhdHVyZXMuZmlsdGVyKChjKSA9PiBjLmFsaXZlKTtcbiAgICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdmbG9vZCcsIHsgd2FzaGVkQ291bnQgfSBhcyBGbG9vZEV2ZW50KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRyYWNrIHdoZXRoZXIgdGhlIGxhbmRzY2FwZSBoYXMgYmVlbiBzcGxpdCBpbnRvID49MiBwb3B1bGF0ZWQgcmVnaW9uc1xuICAgIGlmICh0aGlzLmdyaWQucmVnaW9uQ291bnQgPj0gMiAmJiAhdGhpcy5oYWRTcGxpdEJlZm9yZVJlbW92YWwpIHtcbiAgICAgIHRoaXMuaGFkU3BsaXRCZWZvcmVSZW1vdmFsID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3BsaXRTdGFydEt5ciA9IHRoaXMubWlsbGVubmlhO1xuICAgICAgdGhpcy5lbnN1cmVTcGxpdEJyYW5jaGVzKCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGVhY2ggY3JlYXR1cmUncyBtb3ZlbWVudCwgYWRhcHRhdGlvbiwgcHJlZGF0aW9uLCBhbmQgY291cnRzaGlwXG4gICAgY29uc3QgbmV3Ym9ybjogQ3JlYXR1cmVbXSA9IFtdO1xuICAgIGNvbnN0IG1heFBvcCA9IDg4O1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3JlYXR1cmVzKSB7XG4gICAgICBpZiAoIWMuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgYy5hZ2UgKz0gZHQ7XG4gICAgICBjLm1hdGluZ0Nvb2xkb3duID0gTWF0aC5tYXgoMCwgYy5tYXRpbmdDb29sZG93biAtIGR0KTtcbiAgICAgIGMuc29uZ1RpbWVyIC09IGR0O1xuXG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5ncmlkLmdldENlbGxBdFdvcmxkKGMueCwgYy55KTtcbiAgICAgIGlmIChjZWxsICYmIGNlbGwuYmFycmllciAhPT0gJ25vbmUnKSB7XG4gICAgICAgIC8vIFB1c2ggY3JlYXR1cmUgc21vb3RobHkgb2ZmIG5ld2x5IHBsYWNlZCBiYXJyaWVyIGludG8gbmVhcmVzdCBwYXNzYWJsZSBjZWxsXG4gICAgICAgIHRoaXMubnVkZ2VPdXRPZkJhcnJpZXIoYyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGN1ckNlbGwgPSB0aGlzLmdyaWQuZ2V0Q2VsbEF0V29ybGQoYy54LCBjLnkpO1xuICAgICAgaWYgKGN1ckNlbGwpIHtcbiAgICAgICAgYy5yZWdpb25JZCA9IGN1ckNlbGwucmVnaW9uSWQ7XG4gICAgICAgIC8vIEFzc2lnbiBjbGFkZSBJRCBjbGVhbmx5IHdoZW4gc3BsaXQgaW50byBkaXN0aW5jdCBnZW9ncmFwaGljIHJlZ2lvbnMgKFdlc3QgdnMgRWFzdClcbiAgICAgICAgaWYgKHRoaXMuZ3JpZC5yZWdpb25Db3VudCA+PSAyICYmIGMuY2xhZGVJZCA9PT0gMCkge1xuICAgICAgICAgIGMuY2xhZGVJZCA9IGMueCA8IFdPUkxEX1cgKiAwLjUgPyAxIDogMjtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZW50bGUgd2FuZGVyaW5nICsgb2JzdGFjbGUgYXZvaWRhbmNlIHN0ZWVyaW5nXG4gICAgICBjb25zdCB0dXJuID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMi42ICogZHQ7XG4gICAgICBjb25zdCBzcGVlZE1hZyA9IDI2ICsgKDEgLSBjLmdlbm9tZS5ib2R5U2l6ZSkgKiAxODtcbiAgICAgIGxldCBkZXNpcmVkQW5nbGUgPSBjLmFuZ2xlICsgdHVybjtcblxuICAgICAgLy8gRmxlZSBwcmVkYXRvcnMgaWYgaW5zaWRlIGEgaGF3ayBodW50aW5nIGNpcmNsZVxuICAgICAgZm9yIChjb25zdCBwcmVkIG9mIHRoaXMuZ3JpZC5wcmVkYXRvcnMpIHtcbiAgICAgICAgY29uc3QgZHggPSBjLnggLSBwcmVkLng7XG4gICAgICAgIGNvbnN0IGR5ID0gYy55IC0gcHJlZC55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAoZGlzdCA8IHByZWQucmFkaXVzKSB7XG4gICAgICAgICAgZGVzaXJlZEFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgICAgICAgIC8vIENhbW91ZmxhZ2Ugc3Vydml2YWwgY2hlY2s6IG1pc21hdGNoIGJldHdlZW4gY29hdFRvbmUgYW5kIGJpb21lIGluY3JlYXNlcyBwcmVkYXRpb24gcmlza1xuICAgICAgICAgIGNvbnN0IG9wdCA9IGJpb21lT3B0aW1hKGN1ckNlbGw/LmJpb21lID8/ICd2YWxsZXknKTtcbiAgICAgICAgICBjb25zdCBjYW1vTWlzbWF0Y2ggPSBNYXRoLmFicyhjLmdlbm9tZS5jb2F0VG9uZSAtIG9wdC5jb2F0VG9uZSk7XG4gICAgICAgICAgY29uc3QgcmlzayA9ICgwLjA0NSArIGNhbW9NaXNtYXRjaCAqIDAuMjIgLSBjLmFsZXJ0bmVzcyAqIDAuMDQpICogZHQ7XG4gICAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCByaXNrICYmIHRoaXMuY3JlYXR1cmVzLmxlbmd0aCA+IDIwKSB7XG4gICAgICAgICAgICBjLmFsaXZlID0gZmFsc2U7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gU3Vydml2aW5nIHByZWRhdG9ycyBpbmNyZWFzZXMgYWxlcnRuZXNzIHRyYWl0XG4gICAgICAgICAgYy5hbGVydG5lc3MgPSBjbGFtcDAxKGMuYWxlcnRuZXNzICsgZHQgKiAwLjAzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCFjLmFsaXZlKSBjb250aW51ZTtcblxuICAgICAgLy8gVGVzdCBuZXh0IHBvc2l0aW9uOyBib3VuY2UgZ2VudGx5IG9mZiB3YWxscyAmIGJhcnJpZXJzXG4gICAgICBjb25zdCBueCA9IGMueCArIE1hdGguY29zKGRlc2lyZWRBbmdsZSkgKiBzcGVlZE1hZyAqIGR0O1xuICAgICAgY29uc3QgbnkgPSBjLnkgKyBNYXRoLnNpbihkZXNpcmVkQW5nbGUpICogc3BlZWRNYWcgKiBkdDtcbiAgICAgIGlmICh0aGlzLmdyaWQuaXNQYXNzYWJsZVdvcmxkKG54LCBueSkpIHtcbiAgICAgICAgYy54ID0gbng7XG4gICAgICAgIGMueSA9IG55O1xuICAgICAgICBjLmFuZ2xlID0gZGVzaXJlZEFuZ2xlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmVmbGVjdCAvIHN0ZWVyIGFsb25nIGJhcnJpZXJcbiAgICAgICAgYy5hbmdsZSArPSBNYXRoLlBJICogMC42NSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuODtcbiAgICAgIH1cblxuICAgICAgLy8gTG9jYWwgc2VsZWN0aW9uIHByZXNzdXJlICYgZXZvbHV0aW9uYXJ5IGRyaWZ0IHdoZW4gaXNvbGF0ZWQgb3IgdW5kZXIgc3Ryb25nIGJpb21lIHByZXNzdXJlXG4gICAgICBjb25zdCBiaW9tZSA9IGN1ckNlbGw/LmJpb21lID8/ICd2YWxsZXknO1xuICAgICAgY29uc3Qgb3B0ID0gYmlvbWVPcHRpbWEoYmlvbWUpO1xuICAgICAgY29uc3Qgc2NhcmNpdHkgPSBjdXJDZWxsPy5zY2FyY2l0eSA/PyAwO1xuICAgICAgY29uc3QgaXNJc29sYXRlZCA9IHRoaXMuZ3JpZC5yZWdpb25Db3VudCA+PSAyIHx8IHRoaXMubWV0cmljcy5jb21iaW5lZCA+IDg1O1xuICAgICAgY29uc3QgYWRhcHRSYXRlID0gKGlzSXNvbGF0ZWQgPyAwLjA1MiA6IDAuMDEyKSAqICgxICsgc2NhcmNpdHkgKiAwLjkpICogZHQ7XG5cbiAgICAgIC8vIFNlbGVjdGlvbiBudWRnZXMgcG9wdWxhdGlvbiB0cmFpdHMgb3ZlciBnZW5lcmF0aW9uc1xuICAgICAgaWYgKGJpb21lICE9PSAndmFsbGV5JyB8fCBpc0lzb2xhdGVkKSB7XG4gICAgICAgIC8vIEV2ZW4gaW4gdmFsbGV5IHZzIHZhbGxleSwgc2VwYXJhdGVkIGNsYWRlcyBkcmlmdCBpbiBvcHBvc2l0ZSBzb25nL3NlYXNvbiBkaXJlY3Rpb25zIVxuICAgICAgICBjb25zdCBjbGFkZUJpYXMgPSBjLmNsYWRlSWQgPT09IDEgPyAtMSA6IGMuY2xhZGVJZCA9PT0gMiA/IDEgOiAwLjY7XG4gICAgICAgIGNvbnN0IHRhcmdldENvYXQgPSBiaW9tZSA9PT0gJ3ZhbGxleScgPyBjbGFtcDAxKDAuNSArIGNsYWRlQmlhcyAqIDAuMzIpIDogb3B0LmNvYXRUb25lO1xuICAgICAgICBjb25zdCB0YXJnZXRFYXIgPSBiaW9tZSA9PT0gJ3ZhbGxleScgPyBjbGFtcDAxKDAuNSArIGNsYWRlQmlhcyAqIDAuMzQpIDogb3B0LmVhclRhaWxTaXplO1xuICAgICAgICBjb25zdCB0YXJnZXRCb2R5ID0gYmlvbWUgPT09ICd2YWxsZXknID8gY2xhbXAwMSgwLjUgLSBjbGFkZUJpYXMgKiAwLjI4KSA6IG9wdC5ib2R5U2l6ZTtcbiAgICAgICAgY29uc3QgdGFyZ2V0U29uZ1BpdGNoID0gYmlvbWUgPT09ICd2YWxsZXknID8gY2xhbXAwMSgwLjUgKyBjbGFkZUJpYXMgKiAwLjQyKSA6IG9wdC5zb25nUGl0Y2g7XG4gICAgICAgIGNvbnN0IHRhcmdldFNvbmdSaHl0aG0gPSBiaW9tZSA9PT0gJ3ZhbGxleScgPyBjbGFtcDAxKDAuNSArIGNsYWRlQmlhcyAqIDAuNCkgOiBvcHQuc29uZ1JoeXRobTtcbiAgICAgICAgY29uc3QgdGFyZ2V0RGFuY2UgPSBiaW9tZSA9PT0gJ3ZhbGxleScgPyBjbGFtcDAxKDAuNSArIGNsYWRlQmlhcyAqIDAuNDIpIDogb3B0LmRhbmNlU3R5bGU7XG4gICAgICAgIGNvbnN0IHRhcmdldFNlYXNvbiA9IGJpb21lID09PSAndmFsbGV5JyA/ICgwLjQ1ICsgY2xhZGVCaWFzICogMC4yNSArIDEpICUgMSA6IG9wdC5icmVlZFNlYXNvbjtcblxuICAgICAgICBjLmdlbm9tZS5jb2F0VG9uZSA9IGNsYW1wMDEoYy5nZW5vbWUuY29hdFRvbmUgKyAodGFyZ2V0Q29hdCAtIGMuZ2Vub21lLmNvYXRUb25lKSAqIGFkYXB0UmF0ZSk7XG4gICAgICAgIGMuZ2Vub21lLmVhclRhaWxTaXplID0gY2xhbXAwMShjLmdlbm9tZS5lYXJUYWlsU2l6ZSArICh0YXJnZXRFYXIgLSBjLmdlbm9tZS5lYXJUYWlsU2l6ZSkgKiBhZGFwdFJhdGUpO1xuICAgICAgICBjLmdlbm9tZS5ib2R5U2l6ZSA9IGNsYW1wMDEoYy5nZW5vbWUuYm9keVNpemUgKyAodGFyZ2V0Qm9keSAtIGMuZ2Vub21lLmJvZHlTaXplKSAqIGFkYXB0UmF0ZSk7XG4gICAgICAgIGMuZ2Vub21lLmNyZXN0TWFyayA9IGNsYW1wMDEoYy5nZW5vbWUuY3Jlc3RNYXJrICsgKG9wdC5jcmVzdE1hcmsgLSBjLmdlbm9tZS5jcmVzdE1hcmspICogYWRhcHRSYXRlICogMC44KTtcbiAgICAgICAgYy5nZW5vbWUuc29uZ1BpdGNoID0gY2xhbXAwMShjLmdlbm9tZS5zb25nUGl0Y2ggKyAodGFyZ2V0U29uZ1BpdGNoIC0gYy5nZW5vbWUuc29uZ1BpdGNoKSAqIGFkYXB0UmF0ZSAqIDEuMTUpO1xuICAgICAgICBjLmdlbm9tZS5zb25nUmh5dGhtID0gY2xhbXAwMShjLmdlbm9tZS5zb25nUmh5dGhtICsgKHRhcmdldFNvbmdSaHl0aG0gLSBjLmdlbm9tZS5zb25nUmh5dGhtKSAqIGFkYXB0UmF0ZSAqIDEuMTUpO1xuICAgICAgICBjLmdlbm9tZS5kYW5jZVN0eWxlID0gY2xhbXAwMShjLmdlbm9tZS5kYW5jZVN0eWxlICsgKHRhcmdldERhbmNlIC0gYy5nZW5vbWUuZGFuY2VTdHlsZSkgKiBhZGFwdFJhdGUgKiAxLjE1KTtcblxuICAgICAgICAvLyBDeWNsaWMgYnJlZWRpbmcgc2Vhc29uIHNoaWZ0XG4gICAgICAgIGNvbnN0IHNlYXNvbkRpZmYgPSAoKHRhcmdldFNlYXNvbiAtIGMuZ2Vub21lLmJyZWVkU2Vhc29uICsgMS41KSAlIDEpIC0gMC41O1xuICAgICAgICBjLmdlbm9tZS5icmVlZFNlYXNvbiA9IChjLmdlbm9tZS5icmVlZFNlYXNvbiArIHNlYXNvbkRpZmYgKiBhZGFwdFJhdGUgKiAxLjIgKyAxKSAlIDE7XG5cbiAgICAgICAgLy8gSW5kZXBlbmRlbnQgZ2VuZXRpYyBsb2N1cyBkaXZlcmdlbmNlIChEb2J6aGFuc2t5LU11bGxlciBhY2N1bXVsYXRpb24pXG4gICAgICAgIGZvciAobGV0IGwgPSAwOyBsIDwgYy5nZW5vbWUuZ2VuZXRpY1NlcS5sZW5ndGg7IGwrKykge1xuICAgICAgICAgIGNvbnN0IGxvY3VzVGFyZ2V0ID0gYy5jbGFkZUlkID09PSAxXG4gICAgICAgICAgICA/IChsICUgMiA9PT0gMCA/IDAuMSA6IDAuOSlcbiAgICAgICAgICAgIDogYy5jbGFkZUlkID09PSAyXG4gICAgICAgICAgICAgID8gKGwgJSAyID09PSAwID8gMC45IDogMC4xKVxuICAgICAgICAgICAgICA6IChsICUgMyA9PT0gMCA/IDAuOTIgOiAwLjE1KTtcbiAgICAgICAgICBjLmdlbm9tZS5nZW5ldGljU2VxW2xdID0gY2xhbXAwMShcbiAgICAgICAgICAgIGMuZ2Vub21lLmdlbmV0aWNTZXFbbF0gKyAobG9jdXNUYXJnZXQgLSBjLmdlbm9tZS5nZW5ldGljU2VxW2xdKSAqIGFkYXB0UmF0ZSAqIDAuOTVcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEVtaXQgcGVyaW9kaWMgY291cnRzaGlwIG1hdGluZyBzb25nIHZpc3VhbCArIGF1ZGlvIGN1ZVxuICAgICAgaWYgKGMuc29uZ1RpbWVyIDw9IDApIHtcbiAgICAgICAgYy5zb25nVGltZXIgPSAzLjIgKyBNYXRoLnJhbmRvbSgpICogNC41O1xuICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdzb25nJywge1xuICAgICAgICAgIHg6IGMueCxcbiAgICAgICAgICB5OiBjLnksXG4gICAgICAgICAgY2xhZGVJZDogYy5jbGFkZUlkLFxuICAgICAgICAgIHNvbmdQaXRjaDogYy5nZW5vbWUuc29uZ1BpdGNoLFxuICAgICAgICAgIHNvbmdSaHl0aG06IGMuZ2Vub21lLnNvbmdSaHl0aG0sXG4gICAgICAgIH0gYXMgU29uZ0V2ZW50KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWF0aW5nICYgZ2VuZSBmbG93IGJldHdlZW4gbmVhcmJ5IGNyZWF0dXJlcyBpbiB0aGUgU0FNRSByZWFjaGFibGUgcmVnaW9uXG4gICAgICBpZiAoYy5tYXRpbmdDb29sZG93biA8PSAwICYmIHRoaXMuY3JlYXR1cmVzLmxlbmd0aCArIG5ld2Jvcm4ubGVuZ3RoIDwgbWF4UG9wKSB7XG4gICAgICAgIGNvbnN0IHBhcnRuZXIgPSB0aGlzLmZpbmROZWFyYnlNYXRlKGMpO1xuICAgICAgICBpZiAocGFydG5lcikge1xuICAgICAgICAgIGNvbnN0IGNvbXBhdCA9IHRoaXMuY29tcHV0ZUNvbXBhdGliaWxpdHkoYy5nZW5vbWUsIHBhcnRuZXIuZ2Vub21lKTtcbiAgICAgICAgICBjb25zdCBjcm9zc0NsYWRlID0gYy5jbGFkZUlkICE9PSBwYXJ0bmVyLmNsYWRlSWQgJiYgYy5jbGFkZUlkICE9PSAwICYmIHBhcnRuZXIuY2xhZGVJZCAhPT0gMDtcblxuICAgICAgICAgIGlmIChjcm9zc0NsYWRlKSB7XG4gICAgICAgICAgICB0aGlzLm1ldHJpY3MuaHlicmlkQXR0ZW1wdHMrKztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoY29tcGF0ID49IDAuNDIgJiYgTWF0aC5yYW5kb20oKSA8IGNvbXBhdCkge1xuICAgICAgICAgICAgLy8gU3VjY2Vzc2Z1bCBpbnRlcmJyZWVkaW5nIVxuICAgICAgICAgICAgYy5tYXRpbmdDb29sZG93biA9IDYuNTtcbiAgICAgICAgICAgIHBhcnRuZXIubWF0aW5nQ29vbGRvd24gPSA2LjU7XG4gICAgICAgICAgICBjb25zdCBjaGlsZEdlbm9tZSA9IHRoaXMucmVjb21iaW5lKGMuZ2Vub21lLCBwYXJ0bmVyLmdlbm9tZSk7XG4gICAgICAgICAgICBjb25zdCBjaGlsZENsYWRlID0gY3Jvc3NDbGFkZSA/IDAgOiBjLmNsYWRlSWQ7XG4gICAgICAgICAgICAvLyBJZiBjcm9zcy1jbGFkZSBpbnRlcmJyZWVkaW5nIHN1Y2NlZWRzIGFmdGVyIGJhcnJpZXIgcmVtb3ZhbCwgdHJhaXRzIGJsZW5kIVxuICAgICAgICAgICAgaWYgKGNyb3NzQ2xhZGUgJiYgdGhpcy5tZXRyaWNzLmJhcnJpZXJUZXN0ZWQgJiYgdGhpcy5tZXRyaWNzLmNvbWJpbmVkIDwgODUpIHtcbiAgICAgICAgICAgICAgYy5jbGFkZUlkID0gMDtcbiAgICAgICAgICAgICAgcGFydG5lci5jbGFkZUlkID0gMDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGNvbnN0IGNoaWxkID0gdGhpcy5zcGF3bkRlZmVycmVkQ2hpbGQoYy54LCBjLnksIGNoaWxkR2Vub21lLCBjaGlsZENsYWRlKTtcbiAgICAgICAgICAgIG5ld2Jvcm4ucHVzaChjaGlsZCk7XG4gICAgICAgICAgfSBlbHNlIGlmIChjcm9zc0NsYWRlKSB7XG4gICAgICAgICAgICAvLyBSZXByb2R1Y3RpdmUgaXNvbGF0aW9uIGluIGFjdGlvbjogY291cnRzaGlwIHJlamVjdGVkIVxuICAgICAgICAgICAgdGhpcy5tZXRyaWNzLmh5YnJpZFJlamVjdGlvbnMrKztcbiAgICAgICAgICAgIGMubWF0aW5nQ29vbGRvd24gPSAyLjU7XG4gICAgICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdzb25nJywge1xuICAgICAgICAgICAgICB4OiAoYy54ICsgcGFydG5lci54KSAqIDAuNSxcbiAgICAgICAgICAgICAgeTogKGMueSArIHBhcnRuZXIueSkgKiAwLjUsXG4gICAgICAgICAgICAgIGNsYWRlSWQ6IGMuY2xhZGVJZCxcbiAgICAgICAgICAgICAgc29uZ1BpdGNoOiBjLmdlbm9tZS5zb25nUGl0Y2gsXG4gICAgICAgICAgICAgIHNvbmdSaHl0aG06IGMuZ2Vub21lLnNvbmdSaHl0aG0sXG4gICAgICAgICAgICAgIHJlamVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgfSBhcyBTb25nRXZlbnQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBOYXR1cmFsIGxpZmVzcGFuIHR1cm5vdmVyIChrZWVwcyBnZW5lcmF0aW9ucyBjeWNsaW5nISlcbiAgICAgIGlmIChjLmFnZSA+IDM0ICsgTWF0aC5yYW5kb20oKSAqIDE0ICYmIHRoaXMuY3JlYXR1cmVzLmxlbmd0aCA+IDI2KSB7XG4gICAgICAgIGMuYWxpdmUgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAobmV3Ym9ybi5sZW5ndGggPiAwKSB7XG4gICAgICBmb3IgKGNvbnN0IG4gb2YgbmV3Ym9ybikgdGhpcy5jcmVhdHVyZXMucHVzaChuKTtcbiAgICB9XG4gICAgdGhpcy5jcmVhdHVyZXMgPSB0aGlzLmNyZWF0dXJlcy5maWx0ZXIoKGMpID0+IGMuYWxpdmUpO1xuXG4gICAgLy8gRW5zdXJlIG1pbmltdW0gdmlhYmxlIHBvcHVsYXRpb24gbmV2ZXIgY3Jhc2hlcyB0byAwXG4gICAgaWYgKHRoaXMuY3JlYXR1cmVzLmxlbmd0aCA8IDIyKSB7XG4gICAgICBjb25zdCByZWYgPSB0aGlzLmNyZWF0dXJlc1swXTtcbiAgICAgIGNvbnN0IGcgPSByZWYgPyBjbG9uZUdlbm9tZShyZWYuZ2Vub21lKSA6IGNyZWF0ZUFuY2VzdHJhbEdlbm9tZSgpO1xuICAgICAgY29uc3QgeCA9IDE0MCArIE1hdGgucmFuZG9tKCkgKiAoV09STERfVyAtIDI4MCk7XG4gICAgICBjb25zdCB5ID0gMTIwICsgTWF0aC5yYW5kb20oKSAqIChXT1JMRF9IIC0gMjQwKTtcbiAgICAgIGlmICh0aGlzLmdyaWQuaXNQYXNzYWJsZVdvcmxkKHgsIHkpKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DcmVhdHVyZSh4LCB5LCBnLCByZWYgPyByZWYuY2xhZGVJZCA6IDApO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMubWV0cmljQWNjdW0gKz0gcmF3RHQ7XG4gICAgaWYgKHRoaXMubWV0cmljQWNjdW0gPj0gMC4yNSkge1xuICAgICAgdGhpcy5tZXRyaWNBY2N1bSA9IDA7XG4gICAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRGVmZXJyZWRDaGlsZCh4OiBudW1iZXIsIHk6IG51bWJlciwgZ2Vub21lOiBHZW5vbWUsIGNsYWRlSWQ6IG51bWJlcik6IENyZWF0dXJlIHtcbiAgICBjb25zdCBjZWxsID0gdGhpcy5ncmlkLmdldENlbGxBdFdvcmxkKHgsIHkpO1xuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgIHJldHVybiB7XG4gICAgICBpZDogdGhpcy5uZXh0Q3JlYXR1cmVJZCsrLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogMjgsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogMjgsXG4gICAgICBhbmdsZSxcbiAgICAgIGFnZTogMCxcbiAgICAgIGVuZXJneTogMC45LFxuICAgICAgbWF0aW5nQ29vbGRvd246IDQsXG4gICAgICBzb25nVGltZXI6IDIgKyBNYXRoLnJhbmRvbSgpICogMyxcbiAgICAgIHJlZ2lvbklkOiBjZWxsID8gY2VsbC5yZWdpb25JZCA6IDAsXG4gICAgICBjbGFkZUlkLFxuICAgICAgZ2Vub21lLFxuICAgICAgYWxlcnRuZXNzOiAwLjQ1LFxuICAgICAgYWxpdmU6IHRydWUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJieU1hdGUoYzogQ3JlYXR1cmUpOiBDcmVhdHVyZSB8IG51bGwge1xuICAgIGxldCBiZXN0OiBDcmVhdHVyZSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IDg1O1xuICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5jcmVhdHVyZXMpIHtcbiAgICAgIGlmIChvdGhlci5pZCA9PT0gYy5pZCB8fCAhb3RoZXIuYWxpdmUgfHwgb3RoZXIubWF0aW5nQ29vbGRvd24gPiAwKSBjb250aW51ZTtcbiAgICAgIGlmIChvdGhlci5yZWdpb25JZCAhPT0gYy5yZWdpb25JZCkgY29udGludWU7IC8vIEdlb2dyYXBoaWMgYmFycmllciBibG9ja3MgbWF0aW5nIVxuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3Qob3RoZXIueCAtIGMueCwgb3RoZXIueSAtIGMueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IG90aGVyO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUNvbXBhdGliaWxpdHkoYTogR2Vub21lLCBiOiBHZW5vbWUpOiBudW1iZXIge1xuICAgIGNvbnN0IGJlaGF2RGlzdCA9XG4gICAgICAoTWF0aC5hYnMoYS5zb25nUGl0Y2ggLSBiLnNvbmdQaXRjaCkgK1xuICAgICAgICBNYXRoLmFicyhhLnNvbmdSaHl0aG0gLSBiLnNvbmdSaHl0aG0pICtcbiAgICAgICAgTWF0aC5hYnMoYS5kYW5jZVN0eWxlIC0gYi5kYW5jZVN0eWxlKSkgL1xuICAgICAgMztcbiAgICBjb25zdCB0ZW1wRGlzdCA9IGNpcmN1bGFyRGlzdDAxKGEuYnJlZWRTZWFzb24sIGIuYnJlZWRTZWFzb24pICogMjsgLy8gMC4uMVxuICAgIGxldCBnZW5TdW0gPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYS5nZW5ldGljU2VxLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnZW5TdW0gKz0gTWF0aC5hYnMoYS5nZW5ldGljU2VxW2ldIC0gYi5nZW5ldGljU2VxW2ldKTtcbiAgICB9XG4gICAgY29uc3QgZ2VuRGlzdCA9IGdlblN1bSAvIGEuZ2VuZXRpY1NlcS5sZW5ndGg7XG5cbiAgICBjb25zdCB0b3RhbERpdiA9IGJlaGF2RGlzdCAqIDAuMzYgKyB0ZW1wRGlzdCAqIDAuMyArIGdlbkRpc3QgKiAwLjM0O1xuICAgIHJldHVybiBjbGFtcDAxKDEgLSB0b3RhbERpdiAqIDEuNDUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbWJpbmUoYTogR2Vub21lLCBiOiBHZW5vbWUpOiBHZW5vbWUge1xuICAgIGNvbnN0IG11dCA9ICh2OiBudW1iZXIsIG1hZyA9IDAuMDM1KSA9PiBjbGFtcDAxKHYgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWcpO1xuICAgIHJldHVybiB7XG4gICAgICBjb2F0VG9uZTogbXV0KChhLmNvYXRUb25lICsgYi5jb2F0VG9uZSkgKiAwLjUpLFxuICAgICAgZWFyVGFpbFNpemU6IG11dCgoYS5lYXJUYWlsU2l6ZSArIGIuZWFyVGFpbFNpemUpICogMC41KSxcbiAgICAgIGJvZHlTaXplOiBtdXQoKGEuYm9keVNpemUgKyBiLmJvZHlTaXplKSAqIDAuNSksXG4gICAgICBjcmVzdE1hcms6IG11dCgoYS5jcmVzdE1hcmsgKyBiLmNyZXN0TWFyaykgKiAwLjUpLFxuICAgICAgc29uZ1BpdGNoOiBtdXQoKGEuc29uZ1BpdGNoICsgYi5zb25nUGl0Y2gpICogMC41LCAwLjA0NSksXG4gICAgICBzb25nUmh5dGhtOiBtdXQoKGEuc29uZ1JoeXRobSArIGIuc29uZ1JoeXRobSkgKiAwLjUsIDAuMDQ1KSxcbiAgICAgIGJyZWVkU2Vhc29uOiAoYS5icmVlZFNlYXNvbiArICgoKGIuYnJlZWRTZWFzb24gLSBhLmJyZWVkU2Vhc29uICsgMS41KSAlIDEpIC0gMC41KSAqIDAuNSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDQgKyAxKSAlIDEsXG4gICAgICBkYW5jZVN0eWxlOiBtdXQoKGEuZGFuY2VTdHlsZSArIGIuZGFuY2VTdHlsZSkgKiAwLjUsIDAuMDQ1KSxcbiAgICAgIGdlbmV0aWNTZXE6IGEuZ2VuZXRpY1NlcS5tYXAoKHZhbCwgaSkgPT4gbXV0KCh2YWwgKyBiLmdlbmV0aWNTZXFbaV0pICogMC41LCAwLjA1KSksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgbnVkZ2VPdXRPZkJhcnJpZXIoYzogQ3JlYXR1cmUpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMjY7XG4gICAgZm9yIChsZXQgciA9IDE7IHIgPD0gNjsgcisrKSB7XG4gICAgICBjb25zdCBkaXJzID0gW1xuICAgICAgICBbciAqIHN0ZXAsIDBdLFxuICAgICAgICBbLXIgKiBzdGVwLCAwXSxcbiAgICAgICAgWzAsIHIgKiBzdGVwXSxcbiAgICAgICAgWzAsIC1yICogc3RlcF0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBkaXJzKSB7XG4gICAgICAgIGlmICh0aGlzLmdyaWQuaXNQYXNzYWJsZVdvcmxkKGMueCArIGR4LCBjLnkgKyBkeSkpIHtcbiAgICAgICAgICBjLnggKz0gZHg7XG4gICAgICAgICAgYy55ICs9IGR5O1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlU3BsaXRCcmFuY2hlcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5icmFuY2hlcy5zb21lKChiKSA9PiBiLmlkID09PSAxKSkgcmV0dXJuO1xuICAgIGNvbnN0IG5hbWVzID0gdGhpcy5zcGVjaWVzTW9kZSA9PT0gJ3NxdWlycmVsJyA/IENMQURFX05BTUVTX1NRVUlSUkVMIDogQ0xBREVfTkFNRVNfQ0lDSExJRDtcbiAgICBjb25zdCBzdGFydEt5ciA9IHRoaXMuc3BsaXRTdGFydEt5ciA/PyB0aGlzLm1pbGxlbm5pYTtcbiAgICB0aGlzLmJyYW5jaGVzLnB1c2goXG4gICAgICB7XG4gICAgICAgIGlkOiAxLFxuICAgICAgICBwYXJlbnRJZDogMCxcbiAgICAgICAgbmFtZTogbmFtZXNbMV0sXG4gICAgICAgIGNvbG9yOiBDTEFERV9DT0xPUlNbMV0sXG4gICAgICAgIHN0YXJ0S3lyLFxuICAgICAgICBkaXZlcmdlbmNlOiAwLjA1LFxuICAgICAgICBwb3B1bGF0aW9uOiAwLFxuICAgICAgICBzcGVjaWF0ZWQ6IGZhbHNlLFxuICAgICAgICBkb21pbmFudEJpb21lOiAnYWxwaW5lJyxcbiAgICAgICAgYXZnU29uZ1BpdGNoOiAwLjUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogMixcbiAgICAgICAgcGFyZW50SWQ6IDAsXG4gICAgICAgIG5hbWU6IG5hbWVzWzJdLFxuICAgICAgICBjb2xvcjogQ0xBREVfQ09MT1JTWzJdLFxuICAgICAgICBzdGFydEt5cixcbiAgICAgICAgZGl2ZXJnZW5jZTogMC4wNSxcbiAgICAgICAgcG9wdWxhdGlvbjogMCxcbiAgICAgICAgc3BlY2lhdGVkOiBmYWxzZSxcbiAgICAgICAgZG9taW5hbnRCaW9tZTogJ2FyaWQnLFxuICAgICAgICBhdmdTb25nUGl0Y2g6IDAuNSxcbiAgICAgIH1cbiAgICApO1xuICB9XG5cbiAgcHVibGljIHJlY29tcHV0ZU1ldHJpY3MoKTogdm9pZCB7XG4gICAgdGhpcy5tZXRyaWNzLnJlZ2lvbkNvdW50ID0gdGhpcy5ncmlkLnJlZ2lvbkNvdW50O1xuXG4gICAgLy8gR3JvdXAgY3JlYXR1cmVzIGJ5IGNsYWRlICgxLCAyLCAzKSBvciBieSBXZXN0L0Vhc3QgaGFsZiBpZiBzdGlsbCBjbGFkZSAwXG4gICAgY29uc3QgZ3JvdXBzID0gbmV3IE1hcDxudW1iZXIsIENyZWF0dXJlW10+KCk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3JlYXR1cmVzKSB7XG4gICAgICBjb25zdCBrZXkgPSBjLmNsYWRlSWQgPiAwID8gYy5jbGFkZUlkIDogKHRoaXMuZ3JpZC5yZWdpb25Db3VudCA+PSAyID8gKGMueCA8IFdPUkxEX1cgKiAwLjUgPyAxIDogMikgOiAwKTtcbiAgICAgIGNvbnN0IGxpc3QgPSBncm91cHMuZ2V0KGtleSkgPz8gW107XG4gICAgICBsaXN0LnB1c2goYyk7XG4gICAgICBncm91cHMuc2V0KGtleSwgbGlzdCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGJyYW5jaCBwb3B1bGF0aW9ucyAmIGF2ZXJhZ2UgdHJhaXRzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnJhbmNoZXMpIHtcbiAgICAgIGNvbnN0IGxpc3QgPSBncm91cHMuZ2V0KGIuaWQpID8/IFtdO1xuICAgICAgYi5wb3B1bGF0aW9uID0gbGlzdC5sZW5ndGg7XG4gICAgICBpZiAobGlzdC5sZW5ndGggPiAwKSB7XG4gICAgICAgIGIuYXZnU29uZ1BpdGNoID0gbGlzdC5yZWR1Y2UoKGFjYywgYykgPT4gYWNjICsgYy5nZW5vbWUuc29uZ1BpdGNoLCAwKSAvIGxpc3QubGVuZ3RoO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZpbmQgdGhlIHR3byBsYXJnZXN0IGRpc3RpbmN0IGNsYWRlcy9yZWdpb25zIHRvIG1lYXN1cmUgcmVwcm9kdWN0aXZlIGlzb2xhdGlvblxuICAgIGNvbnN0IHNvcnRlZENsYWRlcyA9IFsuLi5ncm91cHMuZW50cmllcygpXVxuICAgICAgLmZpbHRlcigoW2lkLCBsaXN0XSkgPT4gaWQgIT09IDAgJiYgbGlzdC5sZW5ndGggPj0gMylcbiAgICAgIC5zb3J0KChhLCBiKSA9PiBiWzFdLmxlbmd0aCAtIGFbMV0ubGVuZ3RoKTtcblxuICAgIGlmIChzb3J0ZWRDbGFkZXMubGVuZ3RoID49IDIpIHtcbiAgICAgIGNvbnN0IHBvcEEgPSBzb3J0ZWRDbGFkZXNbMF1bMV07XG4gICAgICBjb25zdCBwb3BCID0gc29ydGVkQ2xhZGVzWzFdWzFdO1xuICAgICAgY29uc3QgbWVhbkEgPSB0aGlzLm1lYW5HZW5vbWUocG9wQSk7XG4gICAgICBjb25zdCBtZWFuQiA9IHRoaXMubWVhbkdlbm9tZShwb3BCKTtcblxuICAgICAgLy8gMS4gQmVoYXZpb3JhbCBJc29sYXRpb24gKHNvbmcgcGl0Y2gsIHJoeXRobSwgZGFuY2Ugc3R5bGUpXG4gICAgICBjb25zdCBiZWhhdlJhdyA9XG4gICAgICAgIChNYXRoLmFicyhtZWFuQS5zb25nUGl0Y2ggLSBtZWFuQi5zb25nUGl0Y2gpICtcbiAgICAgICAgICBNYXRoLmFicyhtZWFuQS5zb25nUmh5dGhtIC0gbWVhbkIuc29uZ1JoeXRobSkgK1xuICAgICAgICAgIE1hdGguYWJzKG1lYW5BLmRhbmNlU3R5bGUgLSBtZWFuQi5kYW5jZVN0eWxlKSkgL1xuICAgICAgICAzO1xuICAgICAgY29uc3QgYmVoYXZpb3JhbCA9IGNsYW1wMDEoYmVoYXZSYXcgLyAwLjY2KSAqIDEwMDtcblxuICAgICAgLy8gMi4gVGVtcG9yYWwgSXNvbGF0aW9uIChicmVlZGluZyBzZWFzb24gc2hpZnQpXG4gICAgICBjb25zdCB0ZW1wUmF3ID0gY2lyY3VsYXJEaXN0MDEobWVhbkEuYnJlZWRTZWFzb24sIG1lYW5CLmJyZWVkU2Vhc29uKSAqIDI7XG4gICAgICBjb25zdCB0ZW1wb3JhbCA9IGNsYW1wMDEodGVtcFJhdyAvIDAuNzIpICogMTAwO1xuXG4gICAgICAvLyAzLiBHZW5ldGljIElzb2xhdGlvbiAoOC1sb2N1cyBzZXF1ZW5jZSBkaXN0YW5jZSlcbiAgICAgIGxldCBnZW5TdW0gPSAwO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBtZWFuQS5nZW5ldGljU2VxLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGdlblN1bSArPSBNYXRoLmFicyhtZWFuQS5nZW5ldGljU2VxW2ldIC0gbWVhbkIuZ2VuZXRpY1NlcVtpXSk7XG4gICAgICB9XG4gICAgICBjb25zdCBnZW5SYXcgPSBnZW5TdW0gLyBtZWFuQS5nZW5ldGljU2VxLmxlbmd0aDtcbiAgICAgIGNvbnN0IGdlbmV0aWMgPSBjbGFtcDAxKGdlblJhdyAvIDAuNjgpICogMTAwO1xuXG4gICAgICBjb25zdCBjb21iaW5lZCA9IGNsYW1wMDEoKGJlaGF2aW9yYWwgKiAwLjM2ICsgdGVtcG9yYWwgKiAwLjMgKyBnZW5ldGljICogMC4zNCkgLyAxMDApICogMTAwO1xuXG4gICAgICB0aGlzLm1ldHJpY3MuYmVoYXZpb3JhbCA9IE1hdGgucm91bmQoYmVoYXZpb3JhbCk7XG4gICAgICB0aGlzLm1ldHJpY3MudGVtcG9yYWwgPSBNYXRoLnJvdW5kKHRlbXBvcmFsKTtcbiAgICAgIHRoaXMubWV0cmljcy5nZW5ldGljID0gTWF0aC5yb3VuZChnZW5ldGljKTtcbiAgICAgIHRoaXMubWV0cmljcy5jb21iaW5lZCA9IE1hdGgucm91bmQoY29tYmluZWQpO1xuXG4gICAgICAvLyBHZW5lIGZsb3c6IDAlIHdoZW4gZ2VvZ3JhcGhpY2FsbHkgc2VwYXJhdGVkOyBpZiBiYXJyaWVyIHJlbW92ZWQsIGRlcGVuZHMgb24gcmVtYWluaW5nIGNvbXBhdGliaWxpdHlcbiAgICAgIGlmICh0aGlzLmdyaWQucmVnaW9uQ291bnQgPj0gMikge1xuICAgICAgICB0aGlzLm1ldHJpY3MuZ2VuZUZsb3cgPSAwO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5tZXRyaWNzLmdlbmVGbG93ID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCAxMDAgLSBjb21iaW5lZCAqIDEuMDgpKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIGJyYW5jaCBkaXZlcmdlbmNlICYgc3BlY2lhdGlvbiBmbGFnc1xuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnJhbmNoZXMpIHtcbiAgICAgICAgaWYgKGIuaWQgPiAwKSB7XG4gICAgICAgICAgYi5kaXZlcmdlbmNlID0gY29tYmluZWQgLyAxMDA7XG4gICAgICAgICAgaWYgKGNvbWJpbmVkID49IDk2KSBiLnNwZWNpYXRlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNvbWJpbmVkID49IDk2ICYmICF0aGlzLm1ldHJpY3Muc3BlY2lhdGlvbkFjaGlldmVkKSB7XG4gICAgICAgIHRoaXMubWV0cmljcy5zcGVjaWF0aW9uQWNoaWV2ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1ldHJpY3Muc3BlY2llc0NvdW50ID0gTWF0aC5tYXgoMiwgc29ydGVkQ2xhZGVzLmxlbmd0aCk7XG4gICAgICAgIGlmICghdGhpcy5zcGVjaWF0aW9uTm90aWZpZWQpIHtcbiAgICAgICAgICB0aGlzLnNwZWNpYXRpb25Ob3RpZmllZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3BlY2lhdGlvbkFjaGlldmVkJywgdGhpcy5tZXRyaWNzKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLm1ldHJpY3Muc3BlY2lhdGlvbkFjaGlldmVkKSB7XG4gICAgICAgIHRoaXMubWV0cmljcy5zcGVjaWVzQ291bnQgPSBNYXRoLm1heCgyLCBzb3J0ZWRDbGFkZXMubGVuZ3RoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRXZhbHVhdGUgQmFycmllciBSZW1vdmFsIFRlc3QgaWYgdGhlIHBsYXllciBsb3dlcmVkIHRoZSBiYXJyaWVyXG4gICAgICBpZiAodGhpcy5tZXRyaWNzLmJhcnJpZXJUZXN0ZWQgJiYgdGhpcy5ncmlkLnJlZ2lvbkNvdW50ID09PSAxICYmICF0aGlzLnRlc3RSZXN1bHROb3RpZmllZCkge1xuICAgICAgICBpZiAoY29tYmluZWQgPj0gODggJiYgKHRoaXMubWV0cmljcy5oeWJyaWRSZWplY3Rpb25zID49IDIgfHwgdGhpcy5tZXRyaWNzLnNwZWNpYXRpb25BY2hpZXZlZCkpIHtcbiAgICAgICAgICB0aGlzLm1ldHJpY3MuYmFycmllclRlc3RSZXN1bHQgPSAnY29uZmlybWVkJztcbiAgICAgICAgICB0aGlzLnRlc3RSZXN1bHROb3RpZmllZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnYmFycmllclRlc3RSZXN1bHQnLCAnY29uZmlybWVkJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoY29tYmluZWQgPCA3NSAmJiB0aGlzLm1ldHJpY3MuZ2VuZUZsb3cgPiAzNSkge1xuICAgICAgICAgIHRoaXMubWV0cmljcy5iYXJyaWVyVGVzdFJlc3VsdCA9ICdtZXJnZWQnO1xuICAgICAgICAgIHRoaXMudGVzdFJlc3VsdE5vdGlmaWVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmV2ZW50cy5lbWl0KCdiYXJyaWVyVGVzdFJlc3VsdCcsICdtZXJnZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTaW5nbGUgcGFubWljdGljIHBvcHVsYXRpb25cbiAgICAgIHRoaXMubWV0cmljcy5nZW5lRmxvdyA9IHRoaXMuZ3JpZC5yZWdpb25Db3VudCA+PSAyID8gMTIgOiAxMDA7XG4gICAgICB0aGlzLm1ldHJpY3MuYmVoYXZpb3JhbCA9IE1hdGgubWF4KDAsIHRoaXMubWV0cmljcy5iZWhhdmlvcmFsIC0gMyk7XG4gICAgICB0aGlzLm1ldHJpY3MudGVtcG9yYWwgPSBNYXRoLm1heCgwLCB0aGlzLm1ldHJpY3MudGVtcG9yYWwgLSAzKTtcbiAgICAgIHRoaXMubWV0cmljcy5nZW5ldGljID0gTWF0aC5tYXgoMCwgdGhpcy5tZXRyaWNzLmdlbmV0aWMgLSAyKTtcbiAgICAgIHRoaXMubWV0cmljcy5jb21iaW5lZCA9IE1hdGgucm91bmQoXG4gICAgICAgIHRoaXMubWV0cmljcy5iZWhhdmlvcmFsICogMC4zNiArIHRoaXMubWV0cmljcy50ZW1wb3JhbCAqIDAuMyArIHRoaXMubWV0cmljcy5nZW5ldGljICogMC4zNFxuICAgICAgKTtcbiAgICAgIGlmICh0aGlzLm1ldHJpY3MuYmFycmllclRlc3RlZCAmJiB0aGlzLm1ldHJpY3MuY29tYmluZWQgPCA0MCAmJiAhdGhpcy50ZXN0UmVzdWx0Tm90aWZpZWQpIHtcbiAgICAgICAgdGhpcy5tZXRyaWNzLmJhcnJpZXJUZXN0UmVzdWx0ID0gJ21lcmdlZCc7XG4gICAgICAgIHRoaXMudGVzdFJlc3VsdE5vdGlmaWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnYmFycmllclRlc3RSZXN1bHQnLCAnbWVyZ2VkJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBtZWFuR2Vub21lKGxpc3Q6IENyZWF0dXJlW10pOiBHZW5vbWUge1xuICAgIGNvbnN0IG4gPSBNYXRoLm1heCgxLCBsaXN0Lmxlbmd0aCk7XG4gICAgY29uc3Qgb3V0OiBHZW5vbWUgPSB7XG4gICAgICBjb2F0VG9uZTogMCxcbiAgICAgIGVhclRhaWxTaXplOiAwLFxuICAgICAgYm9keVNpemU6IDAsXG4gICAgICBjcmVzdE1hcms6IDAsXG4gICAgICBzb25nUGl0Y2g6IDAsXG4gICAgICBzb25nUmh5dGhtOiAwLFxuICAgICAgYnJlZWRTZWFzb246IDAsXG4gICAgICBkYW5jZVN0eWxlOiAwLFxuICAgICAgZ2VuZXRpY1NlcTogQXJyYXkoOCkuZmlsbCgwKSxcbiAgICB9O1xuICAgIGxldCBzaW5TZWFzb24gPSAwO1xuICAgIGxldCBjb3NTZWFzb24gPSAwO1xuICAgIGZvciAoY29uc3QgYyBvZiBsaXN0KSB7XG4gICAgICBvdXQuY29hdFRvbmUgKz0gYy5nZW5vbWUuY29hdFRvbmU7XG4gICAgICBvdXQuZWFyVGFpbFNpemUgKz0gYy5nZW5vbWUuZWFyVGFpbFNpemU7XG4gICAgICBvdXQuYm9keVNpemUgKz0gYy5nZW5vbWUuYm9keVNpemU7XG4gICAgICBvdXQuY3Jlc3RNYXJrICs9IGMuZ2Vub21lLmNyZXN0TWFyaztcbiAgICAgIG91dC5zb25nUGl0Y2ggKz0gYy5nZW5vbWUuc29uZ1BpdGNoO1xuICAgICAgb3V0LnNvbmdSaHl0aG0gKz0gYy5nZW5vbWUuc29uZ1JoeXRobTtcbiAgICAgIG91dC5kYW5jZVN0eWxlICs9IGMuZ2Vub21lLmRhbmNlU3R5bGU7XG4gICAgICBzaW5TZWFzb24gKz0gTWF0aC5zaW4oYy5nZW5vbWUuYnJlZWRTZWFzb24gKiBNYXRoLlBJICogMik7XG4gICAgICBjb3NTZWFzb24gKz0gTWF0aC5jb3MoYy5nZW5vbWUuYnJlZWRTZWFzb24gKiBNYXRoLlBJICogMik7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykgb3V0LmdlbmV0aWNTZXFbaV0gKz0gYy5nZW5vbWUuZ2VuZXRpY1NlcVtpXTtcbiAgICB9XG4gICAgb3V0LmNvYXRUb25lIC89IG47XG4gICAgb3V0LmVhclRhaWxTaXplIC89IG47XG4gICAgb3V0LmJvZHlTaXplIC89IG47XG4gICAgb3V0LmNyZXN0TWFyayAvPSBuO1xuICAgIG91dC5zb25nUGl0Y2ggLz0gbjtcbiAgICBvdXQuc29uZ1JoeXRobSAvPSBuO1xuICAgIG91dC5kYW5jZVN0eWxlIC89IG47XG4gICAgb3V0LmJyZWVkU2Vhc29uID0gKChNYXRoLmF0YW4yKHNpblNlYXNvbiwgY29zU2Vhc29uKSAvIChNYXRoLlBJICogMikpICsgMSkgJSAxO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSBvdXQuZ2VuZXRpY1NlcVtpXSAvPSBuO1xuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogU2ltU25hcHNob3Qge1xuICAgIGxldCBvYmplY3RpdmVTdGVwID0gJ1NURVAgMSBcdTAwQjcgSVNPTEFURSc7XG4gICAgbGV0IG9iamVjdGl2ZVRleHQgPSAnUmFpc2UgYSBDYW55b24gUmlkZ2Ugb3IgQ2FydmUgYSBSaXZlciBhY3Jvc3MgdGhlIHZhbGxleSB0byBjdXQgR2VuZSBGbG93IHRvIDAlLic7XG4gICAgbGV0IHNob3dRdWlja1NwbGl0ID0gIXRoaXMuZ3JpZC5oYXNBbnlCYXJyaWVyKCk7XG5cbiAgICBpZiAodGhpcy5tZXRyaWNzLmJhcnJpZXJUZXN0UmVzdWx0ID09PSAnY29uZmlybWVkJykge1xuICAgICAgb2JqZWN0aXZlU3RlcCA9ICdTUEVDSUFUSU9OIFBST1ZFTic7XG4gICAgICBvYmplY3RpdmVUZXh0ID0gJ0JvdGggc3BlY2llcyBjb2V4aXN0IHdpdGhvdXQgaW50ZXJicmVlZGluZyEgVHJ5IElzbGFuZCBIb3BwaW5nIG9yIFZvbGNhbmljIEFzaCB0byByYWRpYXRlIGEgM3JkIHNwZWNpZXMuJztcbiAgICAgIHNob3dRdWlja1NwbGl0ID0gZmFsc2U7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1ldHJpY3Muc3BlY2lhdGlvbkFjaGlldmVkKSB7XG4gICAgICBvYmplY3RpdmVTdGVwID0gJ1NURVAgMyBcdTAwQjcgVEVTVCc7XG4gICAgICBvYmplY3RpdmVUZXh0ID0gJzEwMCUgUmVwcm9kdWN0aXZlIElzb2xhdGlvbiByZWFjaGVkISBVc2UgUmVtb3ZlIEJhcnJpZXIgdG8gbG93ZXIgdGhlIGNhbnlvbiBhbmQgdmVyaWZ5IHRoZXkgZG8gbm90IG1lcmdlLic7XG4gICAgICBzaG93UXVpY2tTcGxpdCA9IGZhbHNlO1xuICAgIH0gZWxzZSBpZiAodGhpcy5ncmlkLnJlZ2lvbkNvdW50ID49IDIpIHtcbiAgICAgIG9iamVjdGl2ZVN0ZXAgPSAnU1RFUCAyIFx1MDBCNyBESVZFUkdFJztcbiAgICAgIG9iamVjdGl2ZVRleHQgPSBgR2VuZSBGbG93IGN1dCEgU2hpZnQgQ2xpbWF0ZXMsIGFkZCBQcmVkYXRvcnMsIG9yIHNwZWVkIHVwICgyeFx1MjAxMzR4KSB1bnRpbCBJc29sYXRpb24gaGl0cyAxMDAlICgke3RoaXMubWV0cmljcy5jb21iaW5lZH0lKS5gO1xuICAgICAgc2hvd1F1aWNrU3BsaXQgPSBmYWxzZTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubWV0cmljcy5iYXJyaWVyVGVzdFJlc3VsdCA9PT0gJ21lcmdlZCcpIHtcbiAgICAgIG9iamVjdGl2ZVN0ZXAgPSAnTUVSR0VEIEJBQ0snO1xuICAgICAgb2JqZWN0aXZlVGV4dCA9ICdCYXJyaWVyIGxvd2VyZWQgdG9vIGVhcmx5XHUyMDE0cG9wdWxhdGlvbnMgaW50ZXJicmVkISBSZWJ1aWxkIHRoZSBiYXJyaWVyIGFuZCBsZXQgaXNvbGF0aW9uIHJlYWNoIDEwMCUuJztcbiAgICAgIHNob3dRdWlja1NwbGl0ID0gdHJ1ZTtcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgbWlsbGVubmlhOiB0aGlzLm1pbGxlbm5pYSxcbiAgICAgIHBvcHVsYXRpb246IHRoaXMuY3JlYXR1cmVzLmxlbmd0aCxcbiAgICAgIHNwZWVkOiB0aGlzLnNwZWVkLFxuICAgICAgc3BlY2llc01vZGU6IHRoaXMuc3BlY2llc01vZGUsXG4gICAgICBtZXRyaWNzOiB7IC4uLnRoaXMubWV0cmljcyB9LFxuICAgICAgYnJhbmNoZXM6IHRoaXMuYnJhbmNoZXMubWFwKChiKSA9PiAoeyAuLi5iIH0pKSxcbiAgICAgIG9iamVjdGl2ZVRleHQsXG4gICAgICBvYmplY3RpdmVTdGVwLFxuICAgICAgc2hvd1F1aWNrU3BsaXQsXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBWYWxsZXlTY2VuZSB9IGZyb20gJy4uL3NjZW5lcy9WYWxsZXlTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEV2b2x1dGlvblNpbSB9IGZyb20gJy4uL3NpbS9Fdm9sdXRpb25TaW0nO1xuaW1wb3J0IHR5cGUge1xuICBDbGltYXRlU3ViTW9kZSxcbiAgTGluZWFnZUJyYW5jaCxcbiAgUHJlc3N1cmVTdWJNb2RlLFxuICBTaW1TbmFwc2hvdCxcbiAgU3BlY2llc01vZGUsXG4gIFRvb2xJZCxcbiAgVm9sY2Fub1N1Yk1vZGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogRXZvbHV0aW9uU2ltO1xuICBwcml2YXRlIHNjZW5lOiBWYWxsZXlTY2VuZTtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRDb250cm9sbGVyO1xuICBwcml2YXRlIG9uU3RhcnRDYWxsYmFjazogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsTWlsbGVubmlhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxQb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEdlbmVGbG93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJHZW5lRmxvdzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsSXNvbGF0aW9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBiYXJJc29sYXRpb246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEJlaGF2OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxUZW1wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxHZW46IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9ialN0ZXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9ialRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blF1aWNrU3BsaXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxpbmVhZ2VQYW5lbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGluZWFnZVN2ZzogU1ZHU1ZHRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGFkZUxlZ2VuZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsU3BlY2llc0NvdW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdWJtb2RlQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaWxlc3RvbmVCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1pbGVzdG9uZUJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaWxlc3RvbmVUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlsZXN0b25lQm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGVzdEJhcnJpZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxibFNwZWNpZXNTd2l0Y2g6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxibE11dGU6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHNpbTogRXZvbHV0aW9uU2ltLFxuICAgIHNjZW5lOiBWYWxsZXlTY2VuZSxcbiAgICBzb3VuZDogU291bmRDb250cm9sbGVyLFxuICAgIG9uU3RhcnRDYWxsYmFjazogKCkgPT4gdm9pZFxuICApIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuICAgIHRoaXMub25TdGFydENhbGxiYWNrID0gb25TdGFydENhbGxiYWNrO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSE7XG4gICAgdGhpcy52YWxNaWxsZW5uaWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLW1pbGxlbm5pYScpITtcbiAgICB0aGlzLnZhbFBvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcG9wJykhO1xuICAgIHRoaXMudmFsR2VuZUZsb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWdlbmVmbG93JykhO1xuICAgIHRoaXMuYmFyR2VuZUZsb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWdlbmVmbG93JykhO1xuICAgIHRoaXMudmFsSXNvbGF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1pc29sYXRpb24nKSE7XG4gICAgdGhpcy5iYXJJc29sYXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFyLWlzb2xhdGlvbicpITtcbiAgICB0aGlzLnZhbEJlaGF2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1iZWhhdicpITtcbiAgICB0aGlzLnZhbFRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXRlbXAnKSE7XG4gICAgdGhpcy52YWxHZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWdlbicpITtcbiAgICB0aGlzLm9ialN0ZXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JqLXN0ZXAnKSE7XG4gICAgdGhpcy5vYmpUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29iai10ZXh0JykhO1xuICAgIHRoaXMuYnRuUXVpY2tTcGxpdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcXVpY2stc3BsaXQnKSE7XG4gICAgdGhpcy5saW5lYWdlUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGluZWFnZS1wYW5lbCcpITtcbiAgICB0aGlzLmxpbmVhZ2VTdmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGluZWFnZS1zdmcnKSBhcyB1bmtub3duIGFzIFNWR1NWR0VsZW1lbnQ7XG4gICAgdGhpcy5jbGFkZUxlZ2VuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFkZS1sZWdlbmQnKSE7XG4gICAgdGhpcy52YWxTcGVjaWVzQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNwZWNpZXMtY291bnQnKSE7XG4gICAgdGhpcy5zdWJtb2RlQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1Ym1vZGUtYmFyJykhO1xuICAgIHRoaXMubWlsZXN0b25lQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbGVzdG9uZS1iYW5uZXInKSE7XG4gICAgdGhpcy5taWxlc3RvbmVCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaWxlc3RvbmUtYmFkZ2UnKSE7XG4gICAgdGhpcy5taWxlc3RvbmVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtaWxlc3RvbmUtdGl0bGUnKSE7XG4gICAgdGhpcy5taWxlc3RvbmVCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbGVzdG9uZS1ib2R5JykhO1xuICAgIHRoaXMuYnRuVGVzdEJhcnJpZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRlc3QtYmFycmllcicpITtcbiAgICB0aGlzLmxibFNwZWNpZXNTd2l0Y2ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGJsLXNwZWNpZXMtc3dpdGNoJykhO1xuICAgIHRoaXMubGJsTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsYmwtbXV0ZScpITtcblxuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy51cGRhdGVQb2ludGVyQ29weSgpO1xuICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICAgIHRoaXMucmVuZGVyU3VibW9kZUJhcigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQb2ludGVyQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXM7XG4gICAgY29uc3QgaGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9sLWhpbnQnKTtcbiAgICBpZiAoaGludCAmJiBpc0NvYXJzZSkge1xuICAgICAgaGludC50ZXh0Q29udGVudCA9ICdUYXAgb3IgZHJhZyBhY3Jvc3MgdGhlIHZhbGxleSB0byBzaGFwZSBiYXJyaWVycyAmIGhhYml0YXRzJztcbiAgICB9XG4gICAgLy8gQ29sbGFwc2UgbGluZWFnZSBwYW5lbCBieSBkZWZhdWx0IG9uIHNob3J0IGxhbmRzY2FwZSBwaG9uZSBzY3JlZW5zIHRvIG1heGltaXplIG1hcCBzcGFjZVxuICAgIGlmICh3aW5kb3cuaW5uZXJIZWlnaHQgPD0gNDYwKSB7XG4gICAgICB0aGlzLmxpbmVhZ2VQYW5lbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSBzY3JlZW4gc3BlY2llcyBwaWNrZXJcbiAgICBjb25zdCBwaWNrU3F1aXJyZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGljay1zcXVpcnJlbCcpITtcbiAgICBjb25zdCBwaWNrQ2ljaGxpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWNrLWNpY2hsaWQnKSE7XG4gICAgY29uc3Qgc2V0UGljayA9IChtb2RlOiBTcGVjaWVzTW9kZSkgPT4ge1xuICAgICAgdGhpcy5zaW0uc2V0U3BlY2llc01vZGUobW9kZSk7XG4gICAgICBwaWNrU3F1aXJyZWwuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbW9kZSA9PT0gJ3NxdWlycmVsJyk7XG4gICAgICBwaWNrQ2ljaGxpZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBtb2RlID09PSAnY2ljaGxpZCcpO1xuICAgICAgdGhpcy5sYmxTcGVjaWVzU3dpdGNoLnRleHRDb250ZW50ID0gbW9kZSA9PT0gJ3NxdWlycmVsJyA/ICdTcXVpcnJlbHMnIDogJ0NpY2hsaWRzJztcbiAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICB9O1xuICAgIHBpY2tTcXVpcnJlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHNldFBpY2soJ3NxdWlycmVsJykpO1xuICAgIHBpY2tDaWNobGlkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2V0UGljaygnY2ljaGxpZCcpKTtcblxuICAgIC8vIFN0YXJ0IENUQVxuICAgIGNvbnN0IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcbiAgICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC5pbml0QW5kVW5sb2NrKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZXBsYXkoKTtcbiAgICB9KTtcblxuICAgIC8vIFNwZWVkIGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNwZWVkLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzcGQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQgPz8gJzEnKTtcbiAgICAgICAgdGhpcy5zaW0uc3BlZWQgPSBzcGQ7XG4gICAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5zcGVlZC1idG4nKS5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFRvb2xiZWx0IGJ1dHRvbnNcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRvb2wtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHRvb2wgPSAoYnRuLmRhdGFzZXQudG9vbCA/PyAnY2FueW9uJykgYXMgVG9vbElkO1xuICAgICAgICB0aGlzLnNldEFjdGl2ZVRvb2wodG9vbCk7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gUXVpY2sgU3BsaXQgaGVscGVyIGJ1dHRvblxuICAgIHRoaXMuYnRuUXVpY2tTcGxpdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgdGhpcy5zb3VuZC5pbml0QW5kVW5sb2NrKCk7XG4gICAgICB0aGlzLnNjZW5lLmdyaWQuYXBwbHlRdWlja1NwbGl0KCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ2NhbnlvbicpO1xuICAgICAgLy8gU3BlZWQgdXAgc2xpZ2h0bHkgdG8gMnggc28gcGxheWVyIHdhdGNoZXMgZGl2ZXJnZW5jZSB1bmZvbGQgc21vb3RobHlcbiAgICAgIHRoaXMuc2V0U3BlZWQoMik7XG4gICAgfSk7XG5cbiAgICAvLyBUb3AtcmlnaHQgYWN0aW9uc1xuICAgIGNvbnN0IGJ0bkxpbmVhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxpbmVhZ2UtdG9nZ2xlJykhO1xuICAgIGJ0bkxpbmVhZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIXRoaXMubGluZWFnZVBhbmVsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpO1xuICAgIGJ0bkxpbmVhZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBoaWRkZW4gPSB0aGlzLmxpbmVhZ2VQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nKTtcbiAgICAgIGJ0bkxpbmVhZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgIWhpZGRlbik7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWNpZXMtc3dpdGNoJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dDogU3BlY2llc01vZGUgPSB0aGlzLnNpbS5zcGVjaWVzTW9kZSA9PT0gJ3NxdWlycmVsJyA/ICdjaWNobGlkJyA6ICdzcXVpcnJlbCc7XG4gICAgICBzZXRQaWNrKG5leHQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnN5bmNNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ3JlbW92ZScpO1xuICAgICAgdGhpcy5zaW0ucmVzZXQoKTtcbiAgICAgIHRoaXMubWlsZXN0b25lQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zZXRTcGVlZCgxKTtcbiAgICB9KTtcblxuICAgIC8vIE1pbGVzdG9uZSBhY3Rpb25zXG4gICAgdGhpcy5idG5UZXN0QmFycmllci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMubG93ZXJCYXJyaWVyQW5kVGVzdCgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzbWlzcy1taWxlc3RvbmUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1pbGVzdG9uZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICB9KTtcblxuICAgIC8vIFNpbXVsYXRpb24gbWlsZXN0b25lIG5vdGlmaWNhdGlvbnNcbiAgICB0aGlzLnNpbS5ldmVudHMub24oJ3NwZWNpYXRpb25BY2hpZXZlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVNmeCgnc3BlY2lhdGlvbicpO1xuICAgICAgdGhpcy5taWxlc3RvbmVCYWRnZS50ZXh0Q29udGVudCA9ICdTUEVDSUFUSU9OIEFDSElFVkVEJztcbiAgICAgIHRoaXMubWlsZXN0b25lVGl0bGUudGV4dENvbnRlbnQgPSAnVHdvIEJpb2xvZ2ljYWwgU3BlY2llcyBGb3JtZWQhJztcbiAgICAgIHRoaXMubWlsZXN0b25lQm9keS5pbm5lckhUTUwgPVxuICAgICAgICAnTWF0aW5nIHNvbmdzLCBicmVlZGluZyBzZWFzb25zLCBhbmQgZ2VuZXRpY3MgaGF2ZSBmdWxseSBkaXZlcmdlZC4gTG93ZXIgdGhlIGJhcnJpZXIgdG8gcHJvdmUgdGhleSBubyBsb25nZXIgaW50ZXJicmVlZCEnO1xuICAgICAgdGhpcy5idG5UZXN0QmFycmllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubWlsZXN0b25lQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdiYXJyaWVyVGVzdFJlc3VsdCcsIChyZXN1bHQ6ICdjb25maXJtZWQnIHwgJ21lcmdlZCcpID0+IHtcbiAgICAgIGlmIChyZXN1bHQgPT09ICdjb25maXJtZWQnKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheVNmeCgnc3BlY2lhdGlvbicpO1xuICAgICAgICB0aGlzLm1pbGVzdG9uZUJhZGdlLnRleHRDb250ZW50ID0gJ1NQRUNJQVRJT04gQ09ORklSTUVEJztcbiAgICAgICAgdGhpcy5taWxlc3RvbmVUaXRsZS50ZXh0Q29udGVudCA9ICdSZXByb2R1Y3RpdmUgSXNvbGF0aW9uIFByb3ZlbiEnO1xuICAgICAgICB0aGlzLm1pbGVzdG9uZUJvZHkuaW5uZXJIVE1MID1cbiAgICAgICAgICAnRXZlbiB3aXRoIHRoZSB2YWxsZXkgcmVjb25uZWN0ZWQsIHRoZSB0d28gc3BlY2llcyByZWplY3QgZWFjaCBvdGhlclx1MjAxOXMgY291cnRzaGlwIHNvbmdzIGFuZCBzZWFzb25zLiBHZW5lIGZsb3cgcmVtYWlucyBibG9ja2VkISc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ3JlbW92ZScpO1xuICAgICAgICB0aGlzLm1pbGVzdG9uZUJhZGdlLnRleHRDb250ZW50ID0gJ0lOQ09NUExFVEUgSVNPTEFUSU9OJztcbiAgICAgICAgdGhpcy5taWxlc3RvbmVUaXRsZS50ZXh0Q29udGVudCA9ICdQb3B1bGF0aW9ucyBNZXJnZWQgQmFjayBUb2dldGhlcic7XG4gICAgICAgIHRoaXMubWlsZXN0b25lQm9keS5pbm5lckhUTUwgPVxuICAgICAgICAgICdUaGUgYmFycmllciB3YXMgcmVtb3ZlZCBiZWZvcmUgaXNvbGF0aW9uIHJlYWNoZWQgMTAwJS4gSW50ZXJicmVlZGluZyByZXN0b3JlZCBnZW5lIGZsb3dcdTIwMTRyZWJ1aWxkIHRoZSBiYXJyaWVyIHRvIGNvbXBsZXRlIHNwZWNpYXRpb24hJztcbiAgICAgIH1cbiAgICAgIHRoaXMuYnRuVGVzdEJhcnJpZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1pbGVzdG9uZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoMS02IHRvb2xzLCBTcGFjZSBwYXVzZSlcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUucGxheWluZykgcmV0dXJuO1xuICAgICAgY29uc3QgdG9vbE1hcDogUmVjb3JkPHN0cmluZywgVG9vbElkPiA9IHtcbiAgICAgICAgJzEnOiAnY2FueW9uJyxcbiAgICAgICAgJzInOiAncml2ZXInLFxuICAgICAgICAnMyc6ICdjbGltYXRlJyxcbiAgICAgICAgJzQnOiAncHJlc3N1cmUnLFxuICAgICAgICAnNSc6ICd2b2xjYW5vJyxcbiAgICAgICAgJzYnOiAncmVtb3ZlJyxcbiAgICAgIH07XG4gICAgICBpZiAodG9vbE1hcFtlLmtleV0pIHtcbiAgICAgICAgdGhpcy5zZXRBY3RpdmVUb29sKHRvb2xNYXBbZS5rZXldKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zZXRTcGVlZCh0aGlzLnNpbS5zcGVlZCA9PT0gMCA/IDEgOiAwKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjZW5lLnBsYXlpbmcgPSB0cnVlO1xuICAgIHRoaXMub25TdGFydENhbGxiYWNrKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3BlZWQoc3BkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5zcGVlZCA9IHNwZDtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnNwZWVkLWJ0bicpLmZvckVhY2goKGIpID0+IHtcbiAgICAgIGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTnVtYmVyKGIuZGF0YXNldC5zcGVlZCkgPT09IHNwZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0QWN0aXZlVG9vbCh0b29sOiBUb29sSWQpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLmFjdGl2ZVRvb2wgPSB0b29sO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcudG9vbC1idG4nKS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICBiLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGIuZGF0YXNldC50b29sID09PSB0b29sKTtcbiAgICB9KTtcbiAgICB0aGlzLnJlbmRlclN1Ym1vZGVCYXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBsb3dlckJhcnJpZXJBbmRUZXN0KCk6IHZvaWQge1xuICAgIHRoaXMubWlsZXN0b25lQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2NlbmUuZ3JpZC5jbGVhckFsbEJhcnJpZXJzKCk7XG4gICAgdGhpcy5zaW0ubm90aWZ5QmFycmllclJlbW92ZWQoKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlTZngoJ3JlbW92ZScpO1xuICAgIHRoaXMuc2V0QWN0aXZlVG9vbCgncmVtb3ZlJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN1Ym1vZGVCYXIoKTogdm9pZCB7XG4gICAgY29uc3QgdG9vbCA9IHRoaXMuc2NlbmUuYWN0aXZlVG9vbDtcbiAgICB0aGlzLnN1Ym1vZGVCYXIuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAodG9vbCA9PT0gJ2NsaW1hdGUnKSB7XG4gICAgICB0aGlzLnN1Ym1vZGVCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBtb2RlczogeyBpZDogQ2xpbWF0ZVN1Yk1vZGU7IGxhYmVsOiBzdHJpbmcgfVtdID0gW1xuICAgICAgICB7IGlkOiAnYXJpZCcsIGxhYmVsOiAnQXJpZCBQbGF0ZWF1JyB9LFxuICAgICAgICB7IGlkOiAnYWxwaW5lJywgbGFiZWw6ICdNaXN0eSBBbHBpbmUnIH0sXG4gICAgICAgIHsgaWQ6ICd2YWxsZXknLCBsYWJlbDogJ0x1c2ggVmFsbGV5JyB9LFxuICAgICAgXTtcbiAgICAgIGZvciAoY29uc3QgbSBvZiBtb2Rlcykge1xuICAgICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGIudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBiLmNsYXNzTmFtZSA9IGBzdWJtb2RlLWJ0biAke3RoaXMuc2NlbmUuY2xpbWF0ZVN1Yk1vZGUgPT09IG0uaWQgPyAnYWN0aXZlJyA6ICcnfWA7XG4gICAgICAgIGIudGV4dENvbnRlbnQgPSBtLmxhYmVsO1xuICAgICAgICBiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc2NlbmUuY2xpbWF0ZVN1Yk1vZGUgPSBtLmlkO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLnJlbmRlclN1Ym1vZGVCYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc3VibW9kZUJhci5hcHBlbmRDaGlsZChiKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRvb2wgPT09ICdwcmVzc3VyZScpIHtcbiAgICAgIHRoaXMuc3VibW9kZUJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IG1vZGVzOiB7IGlkOiBQcmVzc3VyZVN1Yk1vZGU7IGxhYmVsOiBzdHJpbmcgfVtdID0gW1xuICAgICAgICB7IGlkOiAncHJlZGF0b3InLCBsYWJlbDogJ0hhd2sgUHJlZGF0b3IgKENhbW8pJyB9LFxuICAgICAgICB7IGlkOiAnc2NhcmNpdHknLCBsYWJlbDogJ1Jlc291cmNlIFNjYXJjaXR5JyB9LFxuICAgICAgXTtcbiAgICAgIGZvciAoY29uc3QgbSBvZiBtb2Rlcykge1xuICAgICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGIudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBiLmNsYXNzTmFtZSA9IGBzdWJtb2RlLWJ0biAke3RoaXMuc2NlbmUucHJlc3N1cmVTdWJNb2RlID09PSBtLmlkID8gJ2FjdGl2ZScgOiAnJ31gO1xuICAgICAgICBiLnRleHRDb250ZW50ID0gbS5sYWJlbDtcbiAgICAgICAgYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNjZW5lLnByZXNzdXJlU3ViTW9kZSA9IG0uaWQ7XG4gICAgICAgICAgdGhpcy5zb3VuZC5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMucmVuZGVyU3VibW9kZUJhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zdWJtb2RlQmFyLmFwcGVuZENoaWxkKGIpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodG9vbCA9PT0gJ3ZvbGNhbm8nKSB7XG4gICAgICB0aGlzLnN1Ym1vZGVCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBtb2RlczogeyBpZDogVm9sY2Fub1N1Yk1vZGU7IGxhYmVsOiBzdHJpbmcgfVtdID0gW1xuICAgICAgICB7IGlkOiAnYXNoJywgbGFiZWw6ICdWb2xjYW5pYyBBc2ggKEJvdHRsZW5lY2spJyB9LFxuICAgICAgICB7IGlkOiAnaXNsYW5kX2hvcCcsIGxhYmVsOiAnSXNsYW5kIEhvcCAoRm91bmRlcnMpJyB9LFxuICAgICAgXTtcbiAgICAgIGZvciAoY29uc3QgbSBvZiBtb2Rlcykge1xuICAgICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGIudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBiLmNsYXNzTmFtZSA9IGBzdWJtb2RlLWJ0biAke3RoaXMuc2NlbmUudm9sY2Fub1N1Yk1vZGUgPT09IG0uaWQgPyAnYWN0aXZlJyA6ICcnfWA7XG4gICAgICAgIGIudGV4dENvbnRlbnQgPSBtLmxhYmVsO1xuICAgICAgICBiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc2NlbmUudm9sY2Fub1N1Yk1vZGUgPSBtLmlkO1xuICAgICAgICAgIHRoaXMuc291bmQucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLnJlbmRlclN1Ym1vZGVCYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc3VibW9kZUJhci5hcHBlbmRDaGlsZChiKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdWJtb2RlQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmxibE11dGUudGV4dENvbnRlbnQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUZyb21TbmFwc2hvdChzbmFwOiBTaW1TbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMudmFsTWlsbGVubmlhLnRleHRDb250ZW50ID0gYCR7c25hcC5taWxsZW5uaWEudG9GaXhlZCgxKX0ga3lyYDtcbiAgICB0aGlzLnZhbFBvcC50ZXh0Q29udGVudCA9IGAke3NuYXAucG9wdWxhdGlvbn1gO1xuXG4gICAgdGhpcy52YWxHZW5lRmxvdy50ZXh0Q29udGVudCA9IGAke3NuYXAubWV0cmljcy5nZW5lRmxvd30lYDtcbiAgICB0aGlzLmJhckdlbmVGbG93LnN0eWxlLndpZHRoID0gYCR7c25hcC5tZXRyaWNzLmdlbmVGbG93fSVgO1xuXG4gICAgdGhpcy52YWxJc29sYXRpb24udGV4dENvbnRlbnQgPSBgJHtzbmFwLm1ldHJpY3MuY29tYmluZWR9JWA7XG4gICAgdGhpcy5iYXJJc29sYXRpb24uc3R5bGUud2lkdGggPSBgJHtzbmFwLm1ldHJpY3MuY29tYmluZWR9JWA7XG5cbiAgICB0aGlzLnZhbEJlaGF2LnRleHRDb250ZW50ID0gYCR7c25hcC5tZXRyaWNzLmJlaGF2aW9yYWx9JWA7XG4gICAgdGhpcy52YWxUZW1wLnRleHRDb250ZW50ID0gYCR7c25hcC5tZXRyaWNzLnRlbXBvcmFsfSVgO1xuICAgIHRoaXMudmFsR2VuLnRleHRDb250ZW50ID0gYCR7c25hcC5tZXRyaWNzLmdlbmV0aWN9JWA7XG5cbiAgICB0aGlzLm9ialN0ZXAudGV4dENvbnRlbnQgPSBzbmFwLm9iamVjdGl2ZVN0ZXA7XG4gICAgdGhpcy5vYmpUZXh0LnRleHRDb250ZW50ID0gc25hcC5vYmplY3RpdmVUZXh0O1xuICAgIHRoaXMuYnRuUXVpY2tTcGxpdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc25hcC5zaG93UXVpY2tTcGxpdCk7XG5cbiAgICB0aGlzLnZhbFNwZWNpZXNDb3VudC50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwLm1ldHJpY3Muc3BlY2llc0NvdW50ID09PSAxID8gJzEgU3BlY2llcycgOiBgJHtzbmFwLm1ldHJpY3Muc3BlY2llc0NvdW50fSBTcGVjaWVzYDtcblxuICAgIHRoaXMucmVuZGVyTGluZWFnZVN2ZyhzbmFwLmJyYW5jaGVzLCBzbmFwLm1pbGxlbm5pYSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxpbmVhZ2VTdmcoYnJhbmNoZXM6IExpbmVhZ2VCcmFuY2hbXSwgY3VycmVudEt5cjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3ZnTlMgPSAnaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnO1xuICAgIHRoaXMubGluZWFnZVN2Zy5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IGFkZEVsID0gKHRhZzogc3RyaW5nLCBhdHRyczogUmVjb3JkPHN0cmluZywgc3RyaW5nPikgPT4ge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMoc3ZnTlMsIHRhZyk7XG4gICAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhhdHRycykpIGVsLnNldEF0dHJpYnV0ZShrLCB2KTtcbiAgICAgIHRoaXMubGluZWFnZVN2Zy5hcHBlbmRDaGlsZChlbCk7XG4gICAgICByZXR1cm4gZWw7XG4gICAgfTtcblxuICAgIC8vIFN1YnRsZSB0aW1lbGluZSBncmlkIGxpbmVzXG4gICAgYWRkRWwoJ2xpbmUnLCB7IHgxOiAnMTgnLCB5MTogJzEyMicsIHgyOiAnMjE2JywgeTI6ICcxMjInLCBzdHJva2U6ICcjYjhhYTkzJywgJ3N0cm9rZS13aWR0aCc6ICcxJyB9KTtcbiAgICBjb25zdCBheGlzTGFiZWwgPSBhZGRFbCgndGV4dCcsIHtcbiAgICAgIHg6ICcyMTQnLFxuICAgICAgeTogJzEzNCcsXG4gICAgICAndGV4dC1hbmNob3InOiAnZW5kJyxcbiAgICAgICdmb250LWZhbWlseSc6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgJ2ZvbnQtc2l6ZSc6ICc5JyxcbiAgICAgIGZpbGw6ICcjNWM1MDQ0JyxcbiAgICB9KTtcbiAgICBheGlzTGFiZWwudGV4dENvbnRlbnQgPSBgJHtjdXJyZW50S3lyLnRvRml4ZWQoMCl9IGt5cmA7XG5cbiAgICBjb25zdCBvcmlnaW5MYWJlbCA9IGFkZEVsKCd0ZXh0Jywge1xuICAgICAgeDogJzE4JyxcbiAgICAgIHk6ICcxMzQnLFxuICAgICAgJ2ZvbnQtZmFtaWx5JzogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAnZm9udC1zaXplJzogJzknLFxuICAgICAgZmlsbDogJyM1YzUwNDQnLFxuICAgIH0pO1xuICAgIG9yaWdpbkxhYmVsLnRleHRDb250ZW50ID0gJzAga3lyJztcblxuICAgIGNvbnN0IHJvb3RZID0gNjQ7XG4gICAgY29uc3QgaGFzU3BsaXQgPSBicmFuY2hlcy5zb21lKChiKSA9PiBiLmlkID09PSAxIHx8IGIuaWQgPT09IDIpO1xuICAgIGNvbnN0IHNwbGl0WCA9IGhhc1NwbGl0ID8gODQgOiAyMDY7XG5cbiAgICAvLyBBbmNlc3RyYWwgdHJ1bmtcbiAgICBhZGRFbCgnbGluZScsIHtcbiAgICAgIHgxOiAnMTgnLFxuICAgICAgeTE6IFN0cmluZyhyb290WSksXG4gICAgICB4MjogU3RyaW5nKHNwbGl0WCksXG4gICAgICB5MjogU3RyaW5nKHJvb3RZKSxcbiAgICAgIHN0cm9rZTogJyM4YTZiNDgnLFxuICAgICAgJ3N0cm9rZS13aWR0aCc6ICc0JyxcbiAgICAgICdzdHJva2UtbGluZWNhcCc6ICdyb3VuZCcsXG4gICAgfSk7XG4gICAgYWRkRWwoJ2NpcmNsZScsIHsgY3g6ICcxOCcsIGN5OiBTdHJpbmcocm9vdFkpLCByOiAnNCcsIGZpbGw6ICcjOGE2YjQ4JyB9KTtcblxuICAgIGlmICghaGFzU3BsaXQpIHtcbiAgICAgIGFkZEVsKCdjaXJjbGUnLCB7IGN4OiAnMjA2JywgY3k6IFN0cmluZyhyb290WSksIHI6ICc1JywgZmlsbDogJyNjNjljNmQnLCBzdHJva2U6ICcjMjMxZjFhJywgJ3N0cm9rZS13aWR0aCc6ICcxLjUnIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjaGlsZHJlbiA9IGJyYW5jaGVzLmZpbHRlcigoYikgPT4gYi5pZCA+IDApO1xuICAgICAgY2hpbGRyZW4uZm9yRWFjaCgoYiwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHNwcmVhZCA9IDE0ICsgYi5kaXZlcmdlbmNlICogMzI7XG4gICAgICAgIGNvbnN0IHRhcmdldFkgPVxuICAgICAgICAgIGIuaWQgPT09IDEgPyByb290WSAtIHNwcmVhZCA6IGIuaWQgPT09IDIgPyByb290WSArIHNwcmVhZCA6IHJvb3RZICsgKGlkeCAlIDIgPT09IDAgPyAtNDIgOiA0Mik7XG4gICAgICAgIGNvbnN0IGVuZFggPSAyMDY7XG4gICAgICAgIGNvbnN0IHBhdGhEID0gYE0gJHtzcGxpdFh9ICR7cm9vdFl9IEMgJHtzcGxpdFggKyAzNX0gJHtyb290WX0sICR7c3BsaXRYICsgNDV9ICR7dGFyZ2V0WX0sICR7ZW5kWH0gJHt0YXJnZXRZfWA7XG4gICAgICAgIGFkZEVsKCdwYXRoJywge1xuICAgICAgICAgIGQ6IHBhdGhELFxuICAgICAgICAgIGZpbGw6ICdub25lJyxcbiAgICAgICAgICBzdHJva2U6IGIuY29sb3IsXG4gICAgICAgICAgJ3N0cm9rZS13aWR0aCc6IGIuc3BlY2lhdGVkID8gJzQuNScgOiAnMycsXG4gICAgICAgICAgJ3N0cm9rZS1saW5lY2FwJzogJ3JvdW5kJyxcbiAgICAgICAgfSk7XG4gICAgICAgIGFkZEVsKCdjaXJjbGUnLCB7XG4gICAgICAgICAgY3g6IFN0cmluZyhlbmRYKSxcbiAgICAgICAgICBjeTogU3RyaW5nKHRhcmdldFkpLFxuICAgICAgICAgIHI6IGIuc3BlY2lhdGVkID8gJzYnIDogJzQuNScsXG4gICAgICAgICAgZmlsbDogYi5jb2xvcixcbiAgICAgICAgICBzdHJva2U6ICcjMjMxZjFhJyxcbiAgICAgICAgICAnc3Ryb2tlLXdpZHRoJzogJzEuNScsXG4gICAgICAgIH0pO1xuICAgICAgICBpZiAoYi5zcGVjaWF0ZWQpIHtcbiAgICAgICAgICBjb25zdCBzdGFyID0gYWRkRWwoJ3RleHQnLCB7XG4gICAgICAgICAgICB4OiBTdHJpbmcoZW5kWCAtIDE0KSxcbiAgICAgICAgICAgIHk6IFN0cmluZyh0YXJnZXRZIC0gNyksXG4gICAgICAgICAgICAnZm9udC1mYW1pbHknOiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICAgICdmb250LXNpemUnOiAnOScsXG4gICAgICAgICAgICAnZm9udC13ZWlnaHQnOiAnNzAwJyxcbiAgICAgICAgICAgIGZpbGw6ICcjMmY2YjRiJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBzdGFyLnRleHRDb250ZW50ID0gJ05FVyBTUC4nO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgbGVnZW5kIGxpc3RcbiAgICB0aGlzLmNsYWRlTGVnZW5kLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGFjdGl2ZUJyYW5jaGVzID0gYnJhbmNoZXMuZmlsdGVyKChiKSA9PiBiLnBvcHVsYXRpb24gPiAwIHx8IGIuaWQgPT09IDApO1xuICAgIGZvciAoY29uc3QgYiBvZiBhY3RpdmVCcmFuY2hlcy5zbGljZSgwLCA0KSkge1xuICAgICAgaWYgKGhhc1NwbGl0ICYmIGIuaWQgPT09IDAgJiYgYi5wb3B1bGF0aW9uID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdjbGFkZS1pdGVtJztcbiAgICAgIGNvbnN0IHBpdGNoVGFnID0gYi5hdmdTb25nUGl0Y2ggPCAwLjM4ID8gJ0xvdyBcdTI2NkEnIDogYi5hdmdTb25nUGl0Y2ggPiAwLjYyID8gJ0hpZ2ggXHUyNjZCJyA6ICdNaWQgXHUyNjZBJztcbiAgICAgIHJvdy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2xhZGUtc3dhdGNoXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Yi5jb2xvcn1cIj48L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2xhZGUtbmFtZVwiPiR7Yi5uYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjbGFkZS1tZXRhXCI+JHtiLnBvcHVsYXRpb259IFx1MDBCNyAke3BpdGNoVGFnfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmNsYWRlTGVnZW5kLmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUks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U0FBUyxDQUFDO0FBQUEsTUFDekI7QUFBQSxNQUNBLFNBQWU7QUFDYixZQUFJLElBQUksVUFBVSxFQUFHLEtBQUksUUFBUTtBQUNqQyxZQUFJLElBQUssS0FBSSxTQUFTLElBQUksS0FBSztBQUFBLE1BQ2pDO0FBQUEsTUFDQSxZQUFrQjtBQUNoQixZQUFJLElBQUssS0FBSSxjQUFjO0FBQUEsTUFDN0I7QUFBQSxNQUNBLGFBQW1CO0FBQ2pCLGFBQUssZ0JBQWdCO0FBQ3JCLFlBQUksaUJBQWlCO0FBQ3JCLFlBQUksSUFBSyxLQUFJLG1CQUFtQixJQUFJLFlBQVksQ0FBQztBQUNqRCw0QkFBb0I7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsbUJBQXlCO0FBQ3ZCLFlBQUksSUFBSyxLQUFJLG9CQUFvQjtBQUNqQyxZQUFJLGlCQUFpQjtBQUNyQiw0QkFBb0I7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBSSxTQUFTLGVBQWUsV0FBVztBQUNyQyxhQUFTLGlCQUFpQixvQkFBb0IsU0FBUztBQUFBLEVBQ3pELE9BQU87QUFDTCxjQUFVO0FBQUEsRUFDWjsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJjbGFtcDAxIiwgIm9wdCIsICJQaGFzZXIiXQp9Cg==
