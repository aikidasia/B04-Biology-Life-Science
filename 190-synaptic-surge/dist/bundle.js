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

  // ../tmp/pf-build-phaser-shim-J3lRs6/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-J3lRs6/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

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
  var TRACKS = {
    bgm: "assets/audio/bgm_synaptic.mp3",
    zap: "assets/audio/sfx_zap.wav",
    pulse: "assets/audio/sfx_pulse.wav",
    synapse: "assets/audio/sfx_synapse_chime.wav",
    hazard: "assets/audio/sfx_hazard_buzz.wav",
    blockBreak: "assets/audio/sfx_block_break.wav",
    powerup: "assets/audio/sfx_powerup.wav",
    victory: "assets/audio/sfx_victory.wav",
    burnAlert: "assets/audio/sfx_burn_alert.wav"
  };
  var SoundController = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "synaptic_surge_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load(TRACKS);
      } catch {
      }
    }
    unlockAndPlayBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
      }
    }
    playSfx(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      this.manager.unlock();
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var sound = new SoundController();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("neural_bg", "assets/backgrounds/neural_bg.png");
      this.load.image("neural_mid", "assets/backgrounds/neural_mid.png");
      this.load.image("spark_player", "assets/sprites/spark_player.png");
      this.load.spritesheet("spark_player_anim", "assets/sprites/spark_player_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("myelin_node", "assets/sprites/myelin_node.png");
      this.load.image("synapse_gold", "assets/sprites/synapse_gold.png");
      this.load.image("synapse_inhibitory", "assets/sprites/synapse_inhibitory.png");
      this.load.image("hazard_ion_blockade", "assets/sprites/hazard_ion_blockade.png");
      this.load.image("hazard_tempest", "assets/sprites/hazard_tempest.png");
      this.load.image("hazard_neurotoxin", "assets/sprites/hazard_neurotoxin.png");
      this.load.spritesheet("powerups_sheet", "assets/sprites/powerups_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.createParticleTextures();
      if (!this.anims.exists("spark_zip")) {
        this.anims.create({
          key: "spark_zip",
          frames: this.anims.generateFrameNumbers("spark_player_anim", { start: 0, end: 23 }),
          frameRate: 14,
          repeat: -1
        });
      }
      void sound.preload();
      const fontsReady = typeof document !== "undefined" && document.fonts ? Promise.all([
        document.fonts.load('400 16px "ChakraPetch"'),
        document.fonts.load('700 32px "ChakraPetch"')
      ]).then(() => document.fonts.ready) : Promise.resolve();
      fontsReady.then(() => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("TitleScene");
        }
      });
    }
    createParticleTextures() {
      if (!this.textures.exists("pt_spark")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(16, 16, 10);
        g.fillStyle(6747135, 0.55);
        g.fillCircle(16, 16, 15);
        g.generateTexture("pt_spark", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("pt_ring")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.lineStyle(4, 16777215, 1);
        g.strokeCircle(32, 32, 26);
        g.generateTexture("pt_ring", 64, 64);
        g.destroy();
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function buildStageEntities(stageIndex, length, options) {
    const rng = makeRng(19001 + stageIndex * 7919);
    const entities = [];
    let nextId = 1;
    const push = (kind, x2, lane, extra) => {
      entities.push({ id: nextId++, kind, x: x2, lane, ...extra });
    };
    push("myelin", 420, 1);
    push("myelin", 700, 1);
    push("myelin", 980, stageIndex % 2 === 0 ? 0 : 2);
    const cleftPositions = [];
    const cleftStart = 1280;
    const cleftEnd = length - 520;
    const cleftSpan = cleftEnd - cleftStart;
    for (let c = 0; c < options.cleftCount; c++) {
      const t = options.cleftCount === 1 ? 0.5 : c / (options.cleftCount - 1);
      cleftPositions.push(Math.round(cleftStart + t * cleftSpan));
    }
    let cleftId = 1;
    for (const cx of cleftPositions) {
      const goldLane = Math.floor(rng() * 3);
      for (let lane = 0; lane <= 2; lane = lane + 1) {
        if (lane === goldLane) {
          push("synapse_gold", cx, lane, { cleftId });
        } else {
          push("synapse_inhibitory", cx, lane, { cleftId });
        }
      }
      push("myelin", cx + 240, goldLane);
      cleftId++;
    }
    const nearCleft = (x2) => cleftPositions.some((cx) => Math.abs(x2 - cx) < 270);
    let x = 1120;
    let currentGuideLane = 1;
    let powerupCooldown = 0;
    while (x < length - 340) {
      if (nearCleft(x)) {
        x += 180;
        continue;
      }
      if (rng() < 0.55) {
        const choices = [0, 1, 2].filter((l) => l !== currentGuideLane);
        currentGuideLane = choices[Math.floor(rng() * choices.length)];
      }
      push("myelin", x, currentGuideLane);
      const otherLanes = [0, 1, 2].filter((l) => l !== currentGuideLane);
      const hazardRoll = rng();
      if (hazardRoll < options.density) {
        const availHazards = [];
        if (options.hasIon) availHazards.push("ion_blockade");
        if (options.hasTempest) availHazards.push("tempest");
        if (options.hasNeurotoxin) availHazards.push("neurotoxin");
        if (availHazards.length > 0) {
          const hKind = availHazards[Math.floor(rng() * availHazards.length)];
          const hLane = otherLanes[Math.floor(rng() * otherLanes.length)];
          push(hKind, x + 70, hLane, {
            oscillate: hKind === "tempest" && stageIndex >= 2 && rng() < 0.45
          });
          if (stageIndex >= 2 && rng() < 0.42) {
            const secondLane = otherLanes.find((l) => l !== hLane) ?? currentGuideLane;
            const secondKind = options.hasIon ? "ion_blockade" : hKind;
            if (secondLane !== currentGuideLane) {
              push(secondKind, x + 130, secondLane);
            }
          }
        }
      }
      powerupCooldown--;
      if (powerupCooldown <= 0 && rng() < 0.45) {
        const pPool = ["powerup_atp"];
        if (options.hasShield) pPool.push("powerup_shield");
        if (options.hasAdrenaline) pPool.push("powerup_adrenaline");
        const pKind = pPool[Math.floor(rng() * pPool.length)];
        const pLane = rng() < 0.65 ? currentGuideLane : otherLanes[0];
        push(pKind, x + 150, pLane);
        powerupCooldown = 3;
      }
      x += Math.round(255 + rng() * 65);
    }
    push("myelin", length - 280, 1);
    entities.sort((a, b) => a.x - b.x);
    return entities;
  }
  var STAGES = [
    {
      index: 0,
      code: "STAGE 1",
      name: "SENSORY NEURON",
      subtitle: "Thermoreceptor -> Dorsal Root",
      bioTip: "Chain cyan Myelin Nodes for Saltatory Conduction & Pulse at Gold Synapses!",
      length: 3400,
      baseSpeed: 390,
      maxSpeed: 690,
      burnRatePerSec: 4.1,
      energyDrainPerSec: 3,
      entities: buildStageEntities(0, 3400, {
        hasIon: false,
        hasTempest: false,
        hasNeurotoxin: false,
        hasShield: false,
        hasAdrenaline: false,
        cleftCount: 3,
        density: 0.35
      })
    },
    {
      index: 1,
      code: "STAGE 2",
      name: "INTERNEURON",
      subtitle: "Spinal Dorsal Horn Relay",
      bioTip: "Dodge Ion Blockades or press PULSE right before impact to surge through!",
      length: 4200,
      baseSpeed: 435,
      maxSpeed: 740,
      burnRatePerSec: 4.6,
      energyDrainPerSec: 3.4,
      entities: buildStageEntities(1, 4200, {
        hasIon: true,
        hasTempest: false,
        hasNeurotoxin: false,
        hasShield: true,
        hasAdrenaline: false,
        cleftCount: 4,
        density: 0.58
      })
    },
    {
      index: 2,
      code: "STAGE 3",
      name: "SPINAL REFLEX JUNCTION",
      subtitle: "Bypassing the Slow Brain Detour",
      bioTip: "Tempest Spikes jolt lanes! Pulse through Neurotoxin Pockets to keep speed!",
      length: 4900,
      baseSpeed: 475,
      maxSpeed: 790,
      burnRatePerSec: 5.1,
      energyDrainPerSec: 3.8,
      entities: buildStageEntities(2, 4900, {
        hasIon: true,
        hasTempest: true,
        hasNeurotoxin: true,
        hasShield: true,
        hasAdrenaline: true,
        cleftCount: 4,
        density: 0.72
      })
    },
    {
      index: 3,
      code: "STAGE 4",
      name: "MOTOR NEURON",
      subtitle: "Ventral Root -> Hand Muscle Pull",
      bioTip: "Final sprint! Fire the Neuromuscular Junction before burn damage hits 100%!",
      length: 5600,
      baseSpeed: 515,
      maxSpeed: 840,
      burnRatePerSec: 5.5,
      energyDrainPerSec: 4.1,
      entities: buildStageEntities(3, 5600, {
        hasIon: true,
        hasTempest: true,
        hasNeurotoxin: true,
        hasShield: true,
        hasAdrenaline: true,
        cleftCount: 5,
        density: 0.82
      })
    }
  ];

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bgFar;
    bgMid;
    axonGfx;
    demoSpark;
    demoVesicles = [];
    uiContainer;
    muteLabel;
    starting = false;
    scrollPhase = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.scrollPhase = 0;
      this.demoVesicles = [];
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgFar = this.add.tileSprite(w / 2, h / 2, w, h, "neural_bg").setDepth(0);
      this.bgMid = this.add.tileSprite(w / 2, h / 2, w, h, "neural_mid").setDepth(1).setAlpha(0.75);
      this.axonGfx = this.add.graphics().setDepth(2);
      for (let i = 0; i < 4; i++) {
        const v = this.add.image(w / 4 * i + 120, h * (0.28 + i % 2 * 0.44), "synapse_gold").setDepth(3).setScale(0.24).setAlpha(0.78);
        this.demoVesicles.push(v);
      }
      this.demoSpark = this.add.sprite(w * 0.22, h * 0.5, "spark_player_anim").setDepth(4).setOrigin(0.54, 0.56).setScale(0.32);
      this.demoSpark.play("spark_zip");
      this.uiContainer = this.add.container(0, 0).setDepth(10);
      this.buildUI(w, h);
      if (window.game) {
        window.game.state = {
          screen: "title",
          score: 0,
          lives: 1,
          stage: 0,
          stageName: STAGES[0].name,
          burnDamage: 0,
          reactionMs: 0,
          energy: 100,
          speed: 0,
          chain: 0,
          blocked: false,
          shielded: false,
          adrenalineTime: 0,
          player: { x: this.demoSpark.x, y: this.demoSpark.y, lane: 1 }
        };
        window.game.sim = (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.stepDemo(1 / 60);
          }
        };
        window.game.startStage = (stageIndex) => {
          this.launchStage(stageIndex);
        };
      }
      this.input.keyboard?.on("keydown-SPACE", () => this.launchStage(0));
      this.input.keyboard?.on("keydown-ENTER", () => this.launchStage(0));
      this.input.keyboard?.on("keydown-M", () => this.handleMuteToggle());
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser2.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    buildUI(w, h) {
      this.uiContainer.removeAll(true);
      const isCompact = w < 900 || h < 480;
      const isTouch = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      const vignette = this.add.rectangle(w / 2, h / 2, w, h, 198678, 0.42).setOrigin(0.5);
      this.uiContainer.add(vignette);
      const muteBtnW = 92;
      const muteBtnH = 44;
      const muteX = w - 16 - muteBtnW / 2;
      const muteY = 16 + muteBtnH / 2;
      const muteBg = this.add.rectangle(muteX, muteY, muteBtnW, muteBtnH, 464691, 0.88).setStrokeStyle(2, 2087167, 0.8).setInteractive({ useHandCursor: true });
      this.muteLabel = this.add.text(muteX, muteY, sound.isMuted() ? "AUDIO: OFF" : "AUDIO: ON", {
        fontFamily: "ChakraPetch",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#8ff6ff"
      }).setOrigin(0.5);
      muteBg.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        this.handleMuteToggle();
      });
      this.uiContainer.add([muteBg, this.muteLabel]);
      const centerY = h * 0.48;
      const titleSize = isCompact ? 38 : 60;
      const subSize = isCompact ? 14 : 18;
      const badge = this.add.text(w / 2, centerY - (isCompact ? 96 : 140), "SPINAL REFLEX ARC  \u2022  NERVOUS SYSTEM", {
        fontFamily: "ChakraPetch",
        fontSize: isCompact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#ffd966",
        letterSpacing: 2,
        stroke: "#040a1a",
        strokeThickness: 4
      }).setOrigin(0.5);
      const title = this.add.text(w / 2, centerY - (isCompact ? 58 : 88), "SYNAPTIC SURGE", {
        fontFamily: "ChakraPetch",
        fontSize: `${titleSize}px`,
        fontStyle: "bold",
        color: "#eafcff",
        stroke: "#00a8e8",
        strokeThickness: isCompact ? 5 : 7
      }).setOrigin(0.5);
      title.setShadow(0, 4, "#00385e", 14, true, true);
      const subtitle = this.add.text(
        w / 2,
        centerY - (isCompact ? 16 : 26),
        "Race across myelinated axons to pull a hand off a hot stove in milliseconds!",
        {
          fontFamily: "ChakraPetch",
          fontSize: `${subSize}px`,
          color: "#cdeeff",
          align: "center",
          wordWrap: { width: Math.min(w - 48, 720) },
          stroke: "#030917",
          strokeThickness: 3
        }
      ).setOrigin(0.5);
      const btnW = isCompact ? 248 : 290;
      const btnH = isCompact ? 52 : 60;
      const btnY = centerY + (isCompact ? 42 : 52);
      const btnGlow = this.add.rectangle(w / 2, btnY, btnW + 10, btnH + 10, 58879, 0.22).setOrigin(0.5);
      const btnBg = this.add.rectangle(w / 2, btnY, btnW, btnH, 665933, 0.96).setStrokeStyle(3, 3076863, 1).setOrigin(0.5).setInteractive({ useHandCursor: true });
      const btnText = this.add.text(w / 2, btnY, "INITIATE REFLEX", {
        fontFamily: "ChakraPetch",
        fontSize: isCompact ? "21px" : "25px",
        fontStyle: "bold",
        color: "#ffffff",
        letterSpacing: 1
      }).setOrigin(0.5);
      this.tweens.add({
        targets: btnGlow,
        alpha: { from: 0.16, to: 0.42 },
        scaleX: { from: 1, to: 1.03 },
        scaleY: { from: 1, to: 1.08 },
        duration: 900,
        yoyo: true,
        repeat: -1
      });
      btnBg.on("pointerover", () => {
        btnBg.setFillStyle(1131898, 1);
        btnBg.setStrokeStyle(3, 16767334, 1);
      });
      btnBg.on("pointerout", () => {
        btnBg.setFillStyle(665933, 0.96);
        btnBg.setStrokeStyle(3, 3076863, 1);
      });
      btnBg.on("pointerdown", () => {
        this.launchStage(0);
      });
      const controlsCopy = isTouch ? "SWIPE UP/DOWN or TAP LANES to switch axons  \u2022  TAP PULSE on Myelin Nodes & Gold Synapses" : "UP / DOWN (or W / S) to leap axons  \u2022  SPACE / CLICK to Pulse Myelin Nodes, Release Gold Synapses & Dash";
      const hintY = btnY + (isCompact ? 56 : 72);
      const hintPlateW = Math.min(w - 32, isCompact ? 680 : 780);
      const hintPlateH = isCompact ? 48 : 54;
      const hintBg = this.add.rectangle(w / 2, hintY, hintPlateW, hintPlateH, 397865, 0.82).setStrokeStyle(1.5, 1731228, 0.85).setOrigin(0.5);
      const hintText = this.add.text(w / 2, hintY, controlsCopy, {
        fontFamily: "ChakraPetch",
        fontSize: isCompact ? "13px" : "15px",
        color: "#b6ebff",
        align: "center",
        wordWrap: { width: hintPlateW - 24 }
      }).setOrigin(0.5);
      const legendY = Math.min(h - 26, hintY + (isCompact ? 42 : 52));
      const legendText = this.add.text(
        w / 2,
        legendY,
        "CYAN MYELIN: Speed Boost   \u2022   GOLD SYNAPSE: Excitatory Surge   \u2022   CRIMSON / HAZARDS: Dodge or Pulse!",
        {
          fontFamily: "ChakraPetch",
          fontSize: isCompact ? "12px" : "13px",
          fontStyle: "bold",
          color: "#ffd966",
          stroke: "#030814",
          strokeThickness: 3
        }
      ).setOrigin(0.5);
      this.uiContainer.add([
        badge,
        title,
        subtitle,
        btnGlow,
        btnBg,
        btnText,
        hintBg,
        hintText,
        legendText
      ]);
    }
    handleMuteToggle() {
      const muted = sound.toggleMute();
      if (this.muteLabel) {
        this.muteLabel.setText(muted ? "AUDIO: OFF" : "AUDIO: ON");
      }
    }
    launchStage(stageIndex) {
      if (this.starting) return;
      this.starting = true;
      sound.unlockAndPlayBgm();
      sound.playSfx("pulse", { volume: 0.8 });
      this.scene.start("GameScene", { stageIndex, totalScore: 0 });
    }
    handleResize(gameSize) {
      const w = gameSize.width;
      const h = gameSize.height;
      if (this.bgFar) {
        this.bgFar.setPosition(w / 2, h / 2).setSize(w, h);
      }
      if (this.bgMid) {
        this.bgMid.setPosition(w / 2, h / 2).setSize(w, h);
      }
      this.buildUI(w, h);
    }
    update(_time, delta) {
      this.stepDemo(Math.min(delta, 50) / 1e3);
    }
    stepDemo(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.scrollPhase += dt;
      if (this.bgFar) this.bgFar.tilePositionX += dt * 42;
      if (this.bgMid) this.bgMid.tilePositionX += dt * 95;
      if (this.axonGfx) {
        this.axonGfx.clear();
        const ys = [h * 0.3, h * 0.5, h * 0.7];
        for (const y of ys) {
          this.axonGfx.lineStyle(2, 968191, 0.22);
          this.axonGfx.beginPath();
          this.axonGfx.moveTo(0, y);
          this.axonGfx.lineTo(w, y);
          this.axonGfx.strokePath();
        }
      }
      if (this.demoSpark) {
        this.demoSpark.x += dt * 210;
        if (this.demoSpark.x > w + 90) this.demoSpark.x = -90;
        this.demoSpark.y = h * 0.5 + Math.sin(this.scrollPhase * 4.2) * 14;
      }
      for (let i = 0; i < this.demoVesicles.length; i++) {
        const v = this.demoVesicles[i];
        v.x -= dt * 55;
        if (v.x < -60) v.x = w + 60;
        v.y += Math.sin(this.scrollPhase * 2.2 + i) * dt * 16;
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser3.default.Scene {
    // Stage & run data
    stageIndex = 0;
    stage;
    totalScore = 0;
    stageScore = 0;
    screenState = "playing";
    // Core simulation state
    worldDist = 0;
    playerLane = 1;
    playerY = 0;
    speed = 400;
    burnDamage = 0;
    reactionMs = 0;
    energy = 100;
    chain = 0;
    maxChain = 0;
    blocked = false;
    blockTimer = 0;
    pulseWindow = 0;
    pulseCooldown = 0;
    shielded = false;
    adrenalineTime = 0;
    neurotoxinSlow = 0;
    invulnTime = 0;
    simTime = 0;
    isPaused = false;
    gameOverReason = "";
    // Visual layers
    bgFar;
    bgMid;
    axonGfx;
    trailGfx;
    playerSprite;
    shieldRing;
    blockOverlay;
    terminalGate;
    adrenalineBorder;
    // Dynamic gameplay objects
    entities = [];
    trail = [];
    callouts = [];
    shockwaves = [];
    // HUD elements
    hudContainer;
    stageLabel;
    progressFill;
    progressBarW = 140;
    burnFill;
    burnBarW = 190;
    burnPctText;
    timerText;
    energyFill;
    energyBarW = 140;
    statusBadgeText;
    speedText;
    chainText;
    scoreText;
    muteBtnText;
    pulseBtnContainer;
    pulseBtnBg;
    tipBanner;
    modalContainer;
    // Layout metrics
    laneYs = [220, 360, 500];
    playerScreenX = 210;
    // Input state
    pointerStartY = null;
    pointerStartX = null;
    swipeConsumed = false;
    gamepadPrevUp = false;
    gamepadPrevDown = false;
    gamepadPrevPulse = false;
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      this.stageIndex = import_phaser3.default.Math.Clamp(data?.stageIndex ?? 0, 0, STAGES.length - 1);
      this.stage = STAGES[this.stageIndex];
      this.totalScore = data?.totalScore ?? 0;
      this.stageScore = 0;
      this.screenState = "playing";
      this.worldDist = 0;
      this.playerLane = 1;
      this.speed = this.stage.baseSpeed;
      this.burnDamage = 0;
      this.reactionMs = 0;
      this.energy = 100;
      this.chain = 0;
      this.maxChain = 0;
      this.blocked = false;
      this.blockTimer = 0;
      this.pulseWindow = 0;
      this.pulseCooldown = 0;
      this.shielded = false;
      this.adrenalineTime = 0;
      this.neurotoxinSlow = 0;
      this.invulnTime = 0;
      this.simTime = 0;
      this.isPaused = false;
      this.gameOverReason = "";
      this.entities = [];
      this.trail = [];
      this.callouts = [];
      this.shockwaves = [];
      this.pointerStartY = null;
      this.pointerStartX = null;
      this.swipeConsumed = false;
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.computeLayoutMetrics(w, h);
      this.playerY = this.laneYs[this.playerLane];
      this.bgFar = this.add.tileSprite(w / 2, h / 2, w, h, "neural_bg").setDepth(0);
      this.bgMid = this.add.tileSprite(w / 2, h / 2, w, h, "neural_mid").setDepth(1).setAlpha(0.68);
      this.axonGfx = this.add.graphics().setDepth(2);
      this.trailGfx = this.add.graphics().setDepth(5);
      this.adrenalineBorder = this.add.rectangle(w / 2, h / 2, w - 8, h - 8, 0, 0).setStrokeStyle(6, 16732120, 0.85).setDepth(14).setVisible(false);
      this.spawnStageEntities();
      this.buildTerminalGate();
      this.playerSprite = this.add.sprite(this.playerScreenX, this.playerY, "spark_player_anim").setDepth(8).setOrigin(0.54, 0.56).setScale(this.getPlayerScale());
      this.playerSprite.play("spark_zip");
      this.shieldRing = this.add.circle(this.playerScreenX, this.playerY, 44, 3076863, 0.14).setStrokeStyle(3, 8453119, 0.95).setDepth(9).setVisible(false);
      this.blockOverlay = this.add.container(this.playerScreenX, this.playerY).setDepth(10).setVisible(false);
      const blockHex = this.add.circle(0, 0, 42, 12066126, 0.28).setStrokeStyle(3, 16727415, 1);
      const blockTxt = this.add.text(0, -56, "SYNAPTIC BLOCK!\nTAP PULSE!", {
        fontFamily: "ChakraPetch",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ff6b9d",
        align: "center",
        stroke: "#0a0310",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.blockOverlay.add([blockHex, blockTxt]);
      this.hudContainer = this.add.container(0, 0).setDepth(20);
      this.modalContainer = this.add.container(0, 0).setDepth(30).setVisible(false);
      this.buildHUD(w, h);
      this.showStageTipBanner(w, h);
      this.bindInputs();
      this.syncWindowHandle();
      if (window.game) {
        window.game.sim = (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(1 / 60);
          }
          this.syncWindowHandle();
        };
        window.game.pause = () => {
          this.isPaused = true;
        };
        window.game.resume = () => {
          this.isPaused = false;
        };
        window.game.startStage = (idx) => {
          this.scene.restart({ stageIndex: idx, totalScore: this.totalScore });
        };
      }
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser3.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    computeLayoutMetrics(w, h) {
      const topSafe = h < 480 ? 78 : 96;
      const bottomSafe = h < 480 ? 54 : 68;
      const usableH = Math.max(180, h - topSafe - bottomSafe);
      const centerY = topSafe + usableH * 0.5;
      const laneGap = import_phaser3.default.Math.Clamp(usableH * 0.31, 68, 138);
      this.laneYs = [centerY - laneGap, centerY, centerY + laneGap];
      this.playerScreenX = import_phaser3.default.Math.Clamp(w * 0.2, 115, 250);
    }
    getPlayerScale() {
      return this.scale.height < 480 ? 0.24 : 0.32;
    }
    getEntityScale(kind) {
      const compact = this.scale.height < 480;
      switch (kind) {
        case "myelin":
          return compact ? 0.36 : 0.48;
        case "synapse_gold":
        case "synapse_inhibitory":
          return compact ? 0.26 : 0.34;
        case "ion_blockade":
          return compact ? 0.27 : 0.35;
        case "tempest":
        case "neurotoxin":
          return compact ? 0.26 : 0.34;
        default:
          return compact ? 0.21 : 0.27;
      }
    }
    spawnStageEntities() {
      for (const spec of this.stage.entities) {
        const y = this.laneYs[spec.lane];
        let sprite;
        let pulseHalo;
        if (spec.kind === "powerup_atp" || spec.kind === "powerup_shield" || spec.kind === "powerup_adrenaline") {
          const frame = spec.kind === "powerup_atp" ? 0 : spec.kind === "powerup_shield" ? 1 : 2;
          sprite = this.add.sprite(-999, y, "powerups_sheet", frame).setDepth(6);
        } else {
          const keyMap = {
            myelin: "myelin_node",
            synapse_gold: "synapse_gold",
            synapse_inhibitory: "synapse_inhibitory",
            ion_blockade: "hazard_ion_blockade",
            tempest: "hazard_tempest",
            neurotoxin: "hazard_neurotoxin"
          };
          sprite = this.add.image(-999, y, keyMap[spec.kind]).setDepth(spec.kind === "myelin" ? 4 : 6);
        }
        sprite.setScale(this.getEntityScale(spec.kind));
        if (spec.kind === "synapse_gold") {
          pulseHalo = this.add.circle(-999, y, 42, 16766287, 0.12).setStrokeStyle(2.5, 16769126, 0.85).setDepth(5);
        }
        this.entities.push({
          spec,
          sprite,
          worldX: spec.x,
          baseLane: spec.lane,
          resolved: false,
          missedChecked: false,
          pulseHalo
        });
      }
    }
    buildTerminalGate() {
      const h = this.scale.height;
      this.terminalGate = this.add.container(-999, h * 0.5).setDepth(7);
      const beam = this.add.rectangle(0, 0, 26, h * 0.72, 16767334, 0.25).setStrokeStyle(3, 16770688, 0.95);
      const label = this.add.text(0, -h * 0.34, this.stageIndex === STAGES.length - 1 ? "MOTOR NEURON\nPULL HAND AWAY!" : "SYNAPTIC RELAY\nNEXT NEURON", {
        fontFamily: "ChakraPetch",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffe680",
        align: "center",
        stroke: "#040a1a",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.terminalGate.add([beam, label]);
    }
    buildHUD(w, h) {
      this.hudContainer.removeAll(true);
      const compact = w < 900 || h < 480;
      const topY = compact ? 10 : 14;
      const cardH = compact ? 54 : 64;
      const safeLeft = compact ? 58 : 16;
      const leftW = compact ? 186 : 230;
      const leftBg = this.add.rectangle(safeLeft + leftW / 2, topY + cardH / 2, leftW, cardH, 397865, 0.86).setStrokeStyle(1.5, 2087167, 0.75);
      this.stageLabel = this.add.text(safeLeft + 10, topY + 7, `${this.stage.code}: ${this.stage.name}`, {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "12px" : "13px",
        fontStyle: "bold",
        color: "#8ff6ff"
      }).setOrigin(0, 0);
      this.progressBarW = leftW - 20;
      const progBg = this.add.rectangle(safeLeft + 10, topY + (compact ? 31 : 36), this.progressBarW, 10, 993095, 1).setOrigin(0, 0.5);
      this.progressFill = this.add.rectangle(safeLeft + 10, topY + (compact ? 31 : 36), 4, 10, 3076863, 1).setOrigin(0, 0.5);
      const progLeftCap = this.add.text(safeLeft + 10, topY + (compact ? 40 : 45), "HOT STOVE", {
        fontFamily: "ChakraPetch",
        fontSize: "10px",
        color: "#ffb07c"
      }).setOrigin(0, 0);
      const progRightCap = this.add.text(safeLeft + 10 + this.progressBarW, topY + (compact ? 40 : 45), "MOTOR", {
        fontFamily: "ChakraPetch",
        fontSize: "10px",
        color: "#8ff6ff"
      }).setOrigin(1, 0);
      this.hudContainer.add([leftBg, this.stageLabel, progBg, this.progressFill, progLeftCap, progRightCap]);
      const centerW = compact ? 255 : 330;
      const centerX = w / 2;
      const centerBg = this.add.rectangle(centerX, topY + cardH / 2, centerW, cardH, 659494, 0.9).setStrokeStyle(2, 16743229, 0.85);
      const burnTitle = this.add.text(centerX - centerW / 2 + 12, topY + 6, "BURN DAMAGE", {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "11px" : "12px",
        fontStyle: "bold",
        color: "#ffb07c"
      }).setOrigin(0, 0);
      this.timerText = this.add.text(centerX + centerW / 2 - 12, topY + 5, "000 ms", {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "15px" : "18px",
        fontStyle: "bold",
        color: "#ffe680"
      }).setOrigin(1, 0);
      this.burnBarW = centerW - 70;
      const burnBg = this.add.rectangle(centerX - centerW / 2 + 12, topY + (compact ? 36 : 42), this.burnBarW, 14, 2691355, 1).setStrokeStyle(1, 16739133, 0.55).setOrigin(0, 0.5);
      this.burnFill = this.add.rectangle(centerX - centerW / 2 + 12, topY + (compact ? 36 : 42), 2, 12, 16752440, 1).setOrigin(0, 0.5);
      this.burnPctText = this.add.text(centerX + centerW / 2 - 12, topY + (compact ? 36 : 42), "0%", {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "13px" : "14px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(1, 0.5);
      this.hudContainer.add([centerBg, burnTitle, this.timerText, burnBg, this.burnFill, this.burnPctText]);
      const btnSize = 44;
      const muteX = w - 16 - btnSize / 2;
      const restartX = muteX - btnSize - 8;
      const btnY = topY + cardH / 2;
      const muteBg = this.add.rectangle(muteX, btnY, btnSize, btnSize, 464691, 0.88).setStrokeStyle(1.5, 2087167, 0.8).setInteractive({ useHandCursor: true });
      this.muteBtnText = this.add.text(muteX, btnY, sound.isMuted() ? "MUTE" : "SFX", {
        fontFamily: "ChakraPetch",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#8ff6ff"
      }).setOrigin(0.5);
      muteBg.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        const m = sound.toggleMute();
        this.muteBtnText.setText(m ? "MUTE" : "SFX");
      });
      const restartBg = this.add.rectangle(restartX, btnY, btnSize, btnSize, 464691, 0.88).setStrokeStyle(1.5, 2087167, 0.8).setInteractive({ useHandCursor: true });
      const restartTxt = this.add.text(restartX, btnY, "R", {
        fontFamily: "ChakraPetch",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffe680"
      }).setOrigin(0.5);
      restartBg.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
      });
      const energyCardW = compact ? 132 : 176;
      const energyRightEdge = restartX - btnSize / 2 - 8;
      const energyLeftEdge = energyRightEdge - energyCardW;
      const energyBg = this.add.rectangle(energyLeftEdge + energyCardW / 2, topY + cardH / 2, energyCardW, cardH, 397865, 0.86).setStrokeStyle(1.5, 2087167, 0.75);
      const energyTitle = this.add.text(energyLeftEdge + 10, topY + 7, "IMPULSE ENERGY", {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "10px" : "12px",
        fontStyle: "bold",
        color: "#7ef3ff"
      }).setOrigin(0, 0);
      this.energyBarW = energyCardW - 20;
      const eBarBg = this.add.rectangle(energyLeftEdge + 10, topY + (compact ? 31 : 36), this.energyBarW, 11, 861762, 1).setOrigin(0, 0.5);
      this.energyFill = this.add.rectangle(energyLeftEdge + 10, topY + (compact ? 31 : 36), this.energyBarW, 11, 3076863, 1).setOrigin(0, 0.5);
      this.statusBadgeText = this.add.text(energyLeftEdge + 10, topY + (compact ? 40 : 45), "SALTATORY READY", {
        fontFamily: "ChakraPetch",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#ffe680"
      }).setOrigin(0, 0);
      this.hudContainer.add([
        muteBg,
        this.muteBtnText,
        restartBg,
        restartTxt,
        energyBg,
        energyTitle,
        eBarBg,
        this.energyFill,
        this.statusBadgeText
      ]);
      const botY = h - (compact ? 22 : 28);
      const botW = compact ? 340 : 430;
      const botBg = this.add.rectangle(w / 2, botY, botW, compact ? 32 : 36, 397865, 0.84).setStrokeStyle(1.5, 1731228, 0.8);
      this.speedText = this.add.text(w / 2 - botW / 2 + 14, botY, "85 m/s", {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#6ff6ff"
      }).setOrigin(0, 0.5);
      this.chainText = this.add.text(w / 2, botY, "CHAIN x0", {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#ffd966"
      }).setOrigin(0.5, 0.5);
      this.scoreText = this.add.text(w / 2 + botW / 2 - 14, botY, `SCORE ${this.totalScore}`, {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(1, 0.5);
      this.hudContainer.add([botBg, this.speedText, this.chainText, this.scoreText]);
      const pulseR = compact ? 32 : 36;
      const pulseX = w - 20 - pulseR;
      const pulseY = h - 18 - pulseR;
      this.pulseBtnContainer = this.add.container(pulseX, pulseY);
      this.pulseBtnBg = this.add.circle(0, 0, pulseR, 667220, 0.88).setStrokeStyle(3, 3076863, 0.95).setInteractive({ useHandCursor: true });
      const pulseTxt = this.add.text(0, 0, "PULSE", {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "14px" : "15px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.pulseBtnBg.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        this.triggerPulse();
      });
      this.pulseBtnContainer.add([this.pulseBtnBg, pulseTxt]);
      this.hudContainer.add(this.pulseBtnContainer);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    showStageTipBanner(w, h) {
      const compact = h < 480;
      const bannerY = compact ? 84 : 104;
      const bannerW = Math.min(w - 40, 620);
      this.tipBanner = this.add.container(w / 2, bannerY).setDepth(22);
      const bg = this.add.rectangle(0, 0, bannerW, 34, 465720, 0.9).setStrokeStyle(1.5, 16767334, 0.85);
      const txt = this.add.text(0, 0, this.stage.bioTip, {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "12px" : "14px",
        fontStyle: "bold",
        color: "#fff2b2"
      }).setOrigin(0.5);
      this.tipBanner.add([bg, txt]);
      this.tipBanner.setScrollFactor(0, 0, true);
      this.tweens.add({
        targets: this.tipBanner,
        alpha: 0,
        delay: 3200,
        duration: 600,
        onComplete: () => {
          this.tipBanner?.destroy();
        }
      });
    }
    bindInputs() {
      const kb = this.input.keyboard;
      kb?.on("keydown-UP", () => this.shiftLane(-1));
      kb?.on("keydown-W", () => this.shiftLane(-1));
      kb?.on("keydown-DOWN", () => this.shiftLane(1));
      kb?.on("keydown-S", () => this.shiftLane(1));
      kb?.on("keydown-SPACE", () => this.handlePrimaryAction());
      kb?.on("keydown-RIGHT", () => this.handlePrimaryAction());
      kb?.on("keydown-D", () => this.handlePrimaryAction());
      kb?.on("keydown-ENTER", () => this.handlePrimaryAction());
      kb?.on("keydown-M", () => {
        const m = sound.toggleMute();
        this.muteBtnText?.setText(m ? "MUTE" : "SFX");
      });
      kb?.on("keydown-R", () => {
        this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
      });
      this.input.on("pointerdown", (pointer) => {
        sound.unlockAndPlayBgm();
        if (this.screenState !== "playing") return;
        if (pointer.y < 76) return;
        if (this.blocked) {
          this.triggerPulse();
          return;
        }
        this.pointerStartX = pointer.x;
        this.pointerStartY = pointer.y;
        this.swipeConsumed = false;
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screenState !== "playing" || !pointer.isDown || this.pointerStartY === null || this.swipeConsumed) {
          return;
        }
        const dy = pointer.y - this.pointerStartY;
        if (Math.abs(dy) >= 28) {
          this.swipeConsumed = true;
          this.shiftLane(dy < 0 ? -1 : 1);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (this.screenState !== "playing" || this.pointerStartY === null || this.pointerStartX === null) {
          this.pointerStartX = null;
          this.pointerStartY = null;
          return;
        }
        if (!this.swipeConsumed && pointer.y >= 76) {
          if (pointer.x >= this.scale.width * 0.6) {
            this.triggerPulse();
          } else {
            const targetLane = this.closestLaneForY(pointer.y);
            if (targetLane !== this.playerLane) {
              this.setLane(targetLane);
            } else {
              this.triggerPulse();
            }
          }
        }
        this.pointerStartX = null;
        this.pointerStartY = null;
        this.swipeConsumed = false;
      });
    }
    closestLaneForY(y) {
      let best = 1;
      let bestDist = Infinity;
      for (let i = 0; i <= 2; i = i + 1) {
        const d = Math.abs(y - this.laneYs[i]);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return best;
    }
    handlePrimaryAction() {
      sound.unlockAndPlayBgm();
      if (this.screenState === "playing") {
        this.triggerPulse();
      } else if (this.screenState === "stageclear") {
        this.advanceToNextStage();
      } else if (this.screenState === "gameover") {
        this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
      } else if (this.screenState === "victory") {
        this.scene.restart({ stageIndex: 0, totalScore: 0 });
      }
    }
    shiftLane(delta) {
      if (this.screenState !== "playing" || this.isPaused) return;
      const next = import_phaser3.default.Math.Clamp(this.playerLane + delta, 0, 2);
      this.setLane(next);
    }
    setLane(targetLane) {
      if (targetLane === this.playerLane) return;
      this.playerLane = targetLane;
      sound.playSfx("zap", { volume: 0.55, rate: 0.95 + targetLane * 0.08 });
      this.spawnSparkBurst(this.playerScreenX, this.playerY, 3929599, 8);
    }
    triggerPulse() {
      if (this.screenState !== "playing" || this.isPaused) return;
      if (this.blocked) {
        this.blocked = false;
        this.blockTimer = 0;
        this.blockOverlay.setVisible(false);
        this.speed = Math.max(this.speed, this.stage.baseSpeed * 0.95);
        this.invulnTime = 0.45;
        sound.playSfx("blockBreak", { volume: 0.85 });
        this.spawnShockwave(this.playerScreenX, this.playerY, 3929599, 78);
        this.spawnSparkBurst(this.playerScreenX, this.playerY, 8453119, 14);
        this.spawnCallout(this.playerScreenX, this.playerY - 34, "BLOCK CLEARED!", "#6ff6ff");
        return;
      }
      if (this.pulseCooldown > 0) return;
      this.pulseWindow = 0.28;
      this.pulseCooldown = 0.24;
      this.neurotoxinSlow = 0;
      sound.playSfx("pulse", { volume: 0.72, jitter: 0.05 });
      this.spawnShockwave(this.playerScreenX, this.playerY, 3600383, 66);
      this.spawnSparkBurst(this.playerScreenX, this.playerY, 8255743, 10);
      if (this.pulseBtnBg) {
        this.pulseBtnBg.setFillStyle(3076863, 0.95);
        this.time.delayedCall(120, () => {
          this.pulseBtnBg?.setFillStyle(667220, 0.88);
        });
      }
      this.resolvePulseInteractions();
    }
    resolvePulseInteractions() {
      for (const ent of this.entities) {
        if (ent.resolved) continue;
        const dx = ent.worldX - this.worldDist;
        const onLane = Math.round(ent.baseLane) === this.playerLane;
        if (!onLane) continue;
        if (ent.spec.kind === "synapse_gold" && dx > -55 && dx < 125) {
          this.fireGoldSynapse(ent, true);
        } else if (ent.spec.kind === "ion_blockade" && dx > -40 && dx < 120) {
          ent.resolved = true;
          ent.sprite.setVisible(false);
          this.speed = Math.min(this.stage.maxSpeed, this.speed + 55);
          this.stageScore += 180;
          sound.playSfx("blockBreak", { volume: 0.8 });
          this.spawnShockwave(this.playerScreenX + dx, this.laneYs[this.playerLane], 16757575, 86);
          this.spawnSparkBurst(this.playerScreenX + dx, this.laneYs[this.playerLane], 16767334, 16);
          this.spawnCallout(this.playerScreenX + 20, this.playerY - 36, "ION BREACH! +180", "#ffd966");
        } else if (ent.spec.kind === "myelin" && dx > -50 && dx < 110) {
          this.hitMyelinNode(ent, true);
        }
      }
    }
    update(_time, delta) {
      this.pollGamepad();
      if (this.isPaused || this.screenState !== "playing") return;
      this.stepSimulation(Math.min(delta, 50) / 1e3);
      this.syncWindowHandle();
    }
    pollGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      const up = (gp.buttons[12]?.pressed ?? false) || (gp.axes[1] ?? 0) < -0.5;
      const down = (gp.buttons[13]?.pressed ?? false) || (gp.axes[1] ?? 0) > 0.5;
      const pulse = (gp.buttons[0]?.pressed ?? false) || (gp.buttons[1]?.pressed ?? false) || (gp.buttons[7]?.pressed ?? false);
      if (up && !this.gamepadPrevUp) this.shiftLane(-1);
      if (down && !this.gamepadPrevDown) this.shiftLane(1);
      if (pulse && !this.gamepadPrevPulse) this.handlePrimaryAction();
      this.gamepadPrevUp = up;
      this.gamepadPrevDown = down;
      this.gamepadPrevPulse = pulse;
    }
    stepSimulation(dt) {
      if (this.screenState !== "playing") return;
      this.simTime += dt;
      this.pulseWindow = Math.max(0, this.pulseWindow - dt);
      this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
      this.invulnTime = Math.max(0, this.invulnTime - dt);
      this.neurotoxinSlow = Math.max(0, this.neurotoxinSlow - dt);
      const adrenalineActive = this.adrenalineTime > 0;
      if (adrenalineActive) {
        this.adrenalineTime = Math.max(0, this.adrenalineTime - dt);
      }
      const msScale = adrenalineActive ? 14 : 24;
      this.reactionMs += dt * msScale;
      let targetSpeed = this.stage.baseSpeed + this.chain * 28;
      targetSpeed = Math.min(targetSpeed, this.stage.maxSpeed);
      if (this.blocked) {
        this.blockTimer += dt;
        this.speed = import_phaser3.default.Math.Linear(this.speed, 45, Math.min(1, dt * 12));
      } else if (this.neurotoxinSlow > 0) {
        this.speed = import_phaser3.default.Math.Linear(this.speed, this.stage.baseSpeed * 0.42, Math.min(1, dt * 8));
      } else if (this.pulseWindow > 0) {
        this.speed = import_phaser3.default.Math.Linear(this.speed, Math.min(this.stage.maxSpeed + 90, targetSpeed + 95), Math.min(1, dt * 10));
      } else {
        this.speed = import_phaser3.default.Math.Linear(this.speed, targetSpeed, Math.min(1, dt * 3.5));
      }
      this.worldDist += this.speed * dt;
      const targetY = this.laneYs[this.playerLane];
      this.playerY = import_phaser3.default.Math.Linear(this.playerY, targetY, Math.min(1, dt * 18));
      const slowFactor = this.blocked ? 2.1 : this.neurotoxinSlow > 0 ? 1.55 : this.speed < this.stage.baseSpeed * 0.9 ? 1.3 : 0.85;
      const adrenalineBurnMult = adrenalineActive ? 0.35 : 1;
      this.burnDamage = Math.min(100, this.burnDamage + this.stage.burnRatePerSec * slowFactor * adrenalineBurnMult * dt);
      const eDrainMult = this.neurotoxinSlow > 0 ? 2.6 : this.blocked ? 1.8 : 1;
      this.energy = Math.max(0, this.energy - this.stage.energyDrainPerSec * eDrainMult * dt);
      this.updateEntities(dt, adrenalineActive);
      this.updateVisuals(dt, adrenalineActive);
      if (this.burnDamage >= 100) {
        this.triggerGameOver("BURN DAMAGE REACHED 100%! Too slow to pull hand away.");
        return;
      }
      if (this.energy <= 0) {
        this.triggerGameOver("IMPULSE FIZZLED OUT! Action potential lost energy.");
        return;
      }
      if (this.worldDist >= this.stage.length) {
        this.triggerStageComplete();
      }
    }
    updateEntities(dt, adrenalineActive) {
      const oscSpeed = adrenalineActive ? 1.1 : 2.6;
      for (const ent of this.entities) {
        const screenX = this.playerScreenX + (ent.worldX - this.worldDist);
        let laneY = this.laneYs[ent.baseLane];
        if (ent.spec.oscillate && !ent.resolved) {
          const wave = Math.sin(this.simTime * oscSpeed + ent.spec.id);
          const offset = wave * ((this.laneYs[1] - this.laneYs[0]) * 0.42);
          laneY += offset;
        }
        const visible = !ent.resolved && screenX > -120 && screenX < this.scale.width + 140;
        ent.sprite.setVisible(visible);
        if (visible) {
          ent.sprite.setPosition(screenX, laneY);
          if (ent.spec.kind === "tempest") {
            ent.sprite.angle += (adrenalineActive ? 75 : 195) * dt;
          } else if (ent.spec.kind === "neurotoxin") {
            ent.sprite.angle -= (adrenalineActive ? 25 : 65) * dt;
          } else if (ent.spec.kind === "powerup_atp" || ent.spec.kind === "powerup_shield" || ent.spec.kind === "powerup_adrenaline") {
            ent.sprite.y = laneY + Math.sin(this.simTime * 5 + ent.spec.id) * 6;
          }
        }
        if (ent.pulseHalo) {
          ent.pulseHalo.setVisible(visible);
          if (visible) {
            const s = 1 + Math.sin(this.simTime * 7 + ent.spec.id) * 0.14;
            ent.pulseHalo.setPosition(screenX, laneY).setScale(s);
          }
        }
        if (ent.resolved) continue;
        const dx = ent.worldX - this.worldDist;
        const dy = Math.abs(this.playerY - laneY);
        const hitY = dy < 44;
        if (Math.abs(dx) < 42 && hitY) {
          this.handleEntityCollision(ent, screenX, laneY);
        } else if (!ent.missedChecked && dx < -55) {
          ent.missedChecked = true;
          if (ent.spec.kind === "myelin" && this.chain > 0) {
            this.chain = Math.max(0, this.chain - 1);
            this.energy = Math.max(0, this.energy - 3.5);
            this.burnDamage = Math.min(100, this.burnDamage + 2.2);
            this.spawnCallout(this.playerScreenX, this.playerY - 40, "MISSED NODE!", "#ff9f66");
          }
        }
      }
    }
    handleEntityCollision(ent, sx, sy) {
      const kind = ent.spec.kind;
      if (kind === "myelin") {
        this.hitMyelinNode(ent, this.pulseWindow > 0);
        return;
      }
      if (kind === "synapse_gold") {
        this.fireGoldSynapse(ent, this.pulseWindow > 0);
        return;
      }
      if (kind === "powerup_atp") {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        this.energy = Math.min(100, this.energy + 38);
        this.speed = Math.min(this.stage.maxSpeed + 60, this.speed + 110);
        this.neurotoxinSlow = 0;
        this.stageScore += 220;
        sound.playSfx("powerup", { volume: 0.8 });
        this.spawnShockwave(sx, sy, 16767334, 84);
        this.spawnSparkBurst(sx, sy, 16770688, 16);
        this.spawnCallout(sx, sy - 34, "ATP SURGE! +ENERGY", "#ffe680");
        return;
      }
      if (kind === "powerup_shield") {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        this.shielded = true;
        this.stageScore += 200;
        sound.playSfx("powerup", { volume: 0.8, rate: 1.08 });
        this.spawnShockwave(sx, sy, 5109247, 80);
        this.spawnCallout(sx, sy - 34, "MYELIN SHIELD!", "#7ff8ff");
        return;
      }
      if (kind === "powerup_adrenaline") {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        this.adrenalineTime = 5;
        this.stageScore += 240;
        sound.playSfx("powerup", { volume: 0.85, rate: 1.18 });
        this.spawnShockwave(sx, sy, 16735457, 140);
        this.spawnCallout(sx, sy - 34, "ADRENALINE WAVE!", "#ff85ea");
        return;
      }
      if (this.invulnTime > 0) return;
      if (kind === "ion_blockade") {
        if (this.pulseWindow > 0) {
          ent.resolved = true;
          ent.sprite.setVisible(false);
          this.stageScore += 180;
          sound.playSfx("blockBreak", { volume: 0.8 });
          this.spawnShockwave(sx, sy, 16757575, 82);
          this.spawnCallout(sx, sy - 36, "ION BREACH!", "#ffd966");
          return;
        }
        if (this.consumeShield(sx, sy)) {
          ent.resolved = true;
          ent.sprite.setVisible(false);
          return;
        }
        ent.resolved = true;
        ent.sprite.setVisible(false);
        this.applyMistakePenalty("ION BLOCKADE!", 9.5, 16, true);
        return;
      }
      if (kind === "synapse_inhibitory") {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        if (this.consumeShield(sx, sy)) return;
        this.applyMistakePenalty("INHIBITORY SYNAPSE!", 11, 18, true);
        return;
      }
      if (kind === "tempest") {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        if (this.consumeShield(sx, sy)) return;
        const pushDir = this.playerLane === 0 ? 1 : this.playerLane === 2 ? -1 : Math.random() < 0.5 ? -1 : 1;
        this.playerLane = import_phaser3.default.Math.Clamp(this.playerLane + pushDir, 0, 2);
        this.applyMistakePenalty("TEMPEST JOLT!", 7.5, 11, false);
        return;
      }
      if (kind === "neurotoxin") {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        if (this.pulseWindow > 0) {
          this.stageScore += 140;
          sound.playSfx("pulse", { volume: 0.7 });
          this.spawnCallout(sx, sy - 34, "TOXIN DASHED!", "#5bffb3");
          return;
        }
        if (this.consumeShield(sx, sy)) return;
        this.neurotoxinSlow = 2.1;
        this.chain = 0;
        this.energy = Math.max(0, this.energy - 10);
        this.burnDamage = Math.min(100, this.burnDamage + 5);
        sound.playSfx("hazard", { volume: 0.75 });
        this.spawnCallout(sx, sy - 36, "NEUROTOXIN! TAP PULSE!", "#59ff9e");
        this.cameras.main.shake(140, 6e-3);
      }
    }
    hitMyelinNode(ent, timedPulse) {
      ent.resolved = true;
      ent.sprite.setVisible(false);
      this.chain++;
      this.maxChain = Math.max(this.maxChain, this.chain);
      const boost = timedPulse ? 85 : 42;
      this.speed = Math.min(this.stage.maxSpeed, this.speed + boost);
      this.energy = Math.min(100, this.energy + (timedPulse ? 14 : 8));
      const pts = (timedPulse ? 150 : 90) + this.chain * 20;
      this.stageScore += pts;
      sound.playSfx("zap", { volume: 0.7, rate: 1.05 + Math.min(0.4, this.chain * 0.04) });
      this.spawnSparkBurst(this.playerScreenX, this.playerY, 3929599, timedPulse ? 16 : 10);
      if (timedPulse) {
        this.spawnShockwave(this.playerScreenX, this.playerY, 3929599, 62);
        this.spawnCallout(this.playerScreenX, this.playerY - 34, `SALTATORY x${this.chain}!`, "#6ff6ff");
      }
    }
    fireGoldSynapse(ent, timedPulse) {
      ent.resolved = true;
      ent.sprite.setVisible(false);
      ent.pulseHalo?.setVisible(false);
      this.chain++;
      this.maxChain = Math.max(this.maxChain, this.chain);
      this.energy = Math.min(100, this.energy + (timedPulse ? 30 : 20));
      this.speed = Math.min(this.stage.maxSpeed + 70, this.speed + (timedPulse ? 120 : 75));
      const pts = timedPulse ? 350 : 220;
      this.stageScore += pts;
      sound.playSfx("synapse", { volume: 0.85 });
      this.spawnShockwave(this.playerScreenX + 16, this.playerY, 16767334, 118);
      this.spawnSparkBurst(this.playerScreenX + 16, this.playerY, 16771205, 22);
      this.spawnCallout(
        this.playerScreenX + 16,
        this.playerY - 40,
        timedPulse ? `EXCITATORY SURGE! +${pts}` : `SYNAPSE FIRED! +${pts}`,
        "#ffe680"
      );
    }
    consumeShield(sx, sy) {
      if (!this.shielded) return false;
      this.shielded = false;
      this.invulnTime = 0.55;
      sound.playSfx("blockBreak", { volume: 0.75, rate: 1.25 });
      this.spawnShockwave(sx, sy, 8386815, 88);
      this.spawnCallout(sx, sy - 36, "SHIELD ABSORBED!", "#7ff8ff");
      return true;
    }
    applyMistakePenalty(label, burnAdd, energyLoss, causeBlock) {
      this.chain = 0;
      this.speed = Math.max(140, this.speed * 0.52);
      this.burnDamage = Math.min(100, this.burnDamage + burnAdd);
      this.energy = Math.max(0, this.energy - energyLoss);
      this.invulnTime = 0.5;
      if (causeBlock) {
        this.blocked = true;
        this.blockTimer = 0;
        this.blockOverlay.setVisible(true);
      }
      sound.playSfx("hazard", { volume: 0.85 });
      this.cameras.main.shake(180, 9e-3);
      this.playerSprite.setTint(16726891).setTintMode(import_phaser3.default.TintModes.FILL);
      this.time.delayedCall(150, () => {
        if (this.playerSprite && this.playerSprite.active) {
          this.playerSprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
      });
      this.spawnSparkBurst(this.playerScreenX, this.playerY, 16729982, 14);
      this.spawnCallout(this.playerScreenX, this.playerY - 40, label, "#ff6b9d");
    }
    updateVisuals(dt, adrenalineActive) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgFar.tilePositionX += this.speed * dt * 0.16;
      this.bgMid.tilePositionX += this.speed * dt * 0.42;
      this.axonGfx.clear();
      const dashOffset = this.worldDist * 0.9 % 80;
      for (let i = 0; i < 3; i++) {
        const y = this.laneYs[i];
        const active = i === this.playerLane;
        this.axonGfx.lineStyle(active ? 5 : 2.5, active ? 3076863 : 1072276, active ? 0.55 : 0.32);
        this.axonGfx.beginPath();
        this.axonGfx.moveTo(0, y);
        this.axonGfx.lineTo(w, y);
        this.axonGfx.strokePath();
        this.axonGfx.lineStyle(active ? 2.5 : 1.5, active ? 10287871 : 2401760, active ? 0.7 : 0.28);
        for (let x = -dashOffset; x < w + 80; x += 80) {
          this.axonGfx.beginPath();
          this.axonGfx.moveTo(x, y);
          this.axonGfx.lineTo(x + 28, y);
          this.axonGfx.strokePath();
        }
      }
      this.playerSprite.setPosition(this.playerScreenX, this.playerY);
      this.shieldRing.setPosition(this.playerScreenX, this.playerY).setVisible(this.shielded);
      if (this.shielded) {
        this.shieldRing.setScale(1 + Math.sin(this.simTime * 8) * 0.06);
      }
      this.blockOverlay.setPosition(this.playerScreenX, this.playerY).setVisible(this.blocked);
      this.adrenalineBorder.setVisible(adrenalineActive);
      if (adrenalineActive) {
        this.adrenalineBorder.setAlpha(0.35 + Math.sin(this.simTime * 10) * 0.25);
      }
      this.trail.push({ x: this.playerScreenX - 10, y: this.playerY, life: 0.32 });
      for (let i = this.trail.length - 1; i >= 0; i--) {
        this.trail[i].x -= this.speed * dt;
        this.trail[i].life -= dt;
        if (this.trail[i].life <= 0) {
          this.trail.splice(i, 1);
        }
      }
      this.trailGfx.clear();
      if (this.trail.length > 1) {
        for (let i = 1; i < this.trail.length; i++) {
          const p0 = this.trail[i - 1];
          const p1 = this.trail[i];
          const t = import_phaser3.default.Math.Clamp(p1.life / 0.32, 0, 1);
          const jitter = (1 - t) * 7 * Math.sin(this.simTime * 45 + i * 2.1);
          this.trailGfx.lineStyle(2 + t * 6, this.pulseWindow > 0 ? 16770688 : 3076863, t * 0.8);
          this.trailGfx.beginPath();
          this.trailGfx.moveTo(p0.x, p0.y + jitter);
          this.trailGfx.lineTo(p1.x, p1.y);
          this.trailGfx.strokePath();
          this.trailGfx.lineStyle(1 + t * 2.5, 16777215, t * 0.9);
          this.trailGfx.beginPath();
          this.trailGfx.moveTo(p0.x, p0.y + jitter * 0.4);
          this.trailGfx.lineTo(p1.x, p1.y);
          this.trailGfx.strokePath();
        }
      }
      const termX = this.playerScreenX + (this.stage.length - this.worldDist);
      this.terminalGate.setPosition(termX, h * 0.5).setVisible(termX < w + 160 && termX > -120);
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const p = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.arc.setScale(0.2 + p * (sw.maxR / 24)).setAlpha(1 - p);
        if (sw.life <= 0) {
          sw.arc.destroy();
          this.shockwaves.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life -= dt;
        c.text.y += c.vy * dt;
        c.text.setAlpha(Math.max(0, c.life / c.maxLife));
        if (c.life <= 0) {
          c.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
      const prog = import_phaser3.default.Math.Clamp(this.worldDist / this.stage.length, 0, 1);
      this.progressFill.width = Math.max(4, this.progressBarW * prog);
      const burnRatio = import_phaser3.default.Math.Clamp(this.burnDamage / 100, 0, 1);
      this.burnFill.width = Math.max(2, this.burnBarW * burnRatio);
      this.burnFill.setFillStyle(burnRatio > 0.7 ? 16723533 : burnRatio > 0.4 ? 16743219 : 16757575, 1);
      this.burnPctText.setText(`${Math.round(this.burnDamage)}%`);
      this.timerText.setText(`${String(Math.round(this.reactionMs)).padStart(3, "0")} ms`);
      const energyRatio = import_phaser3.default.Math.Clamp(this.energy / 100, 0, 1);
      this.energyFill.width = Math.max(2, this.energyBarW * energyRatio);
      this.energyFill.setFillStyle(energyRatio < 0.25 ? 16731501 : 3076863, 1);
      if (this.blocked) {
        this.statusBadgeText.setText("BLOCKED! TAP PULSE").setColor("#ff6b9d");
      } else if (adrenalineActive) {
        this.statusBadgeText.setText(`ADRENALINE ${this.adrenalineTime.toFixed(1)}s`).setColor("#ff85ea");
      } else if (this.shielded) {
        this.statusBadgeText.setText("MYELIN SHIELD ON").setColor("#7ff8ff");
      } else if (this.neurotoxinSlow > 0) {
        this.statusBadgeText.setText("TOXIN DRAG! PULSE!").setColor("#59ff9e");
      } else {
        this.statusBadgeText.setText("SALTATORY READY").setColor("#ffe680");
      }
      const conductionMs = Math.round(this.speed * 0.22);
      this.speedText.setText(`${conductionMs} m/s`);
      this.chainText.setText(`CHAIN x${this.chain}`);
      this.scoreText.setText(`SCORE ${this.totalScore + this.stageScore}`);
    }
    spawnSparkBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const p = this.add.image(x, y, "pt_spark").setDepth(11).setTint(color).setScale(0.28 + Math.random() * 0.28);
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 190;
        this.tweens.add({
          targets: p,
          x: x + Math.cos(ang) * spd * 0.35,
          y: y + Math.sin(ang) * spd * 0.35,
          alpha: 0,
          scale: 0.04,
          duration: 240 + Math.random() * 180,
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    spawnShockwave(x, y, color, maxR) {
      const arc = this.add.circle(x, y, 24, color, 0.14).setStrokeStyle(3.5, color, 1).setDepth(10);
      this.shockwaves.push({ arc, maxR, life: 0.36, maxLife: 0.36 });
    }
    spawnCallout(x, y, msg, color) {
      const text = this.add.text(x, y, msg, {
        fontFamily: "ChakraPetch",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#040a1a",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(18);
      this.callouts.push({ text, vy: -52, life: 0.78, maxLife: 0.78 });
    }
    triggerStageComplete() {
      const burnBonus = Math.round((100 - this.burnDamage) * 10);
      this.stageScore += burnBonus;
      this.totalScore += this.stageScore;
      const isFinal = this.stageIndex >= STAGES.length - 1;
      this.screenState = isFinal ? "victory" : "stageclear";
      sound.playSfx("victory", { volume: 0.85 });
      this.spawnShockwave(this.playerScreenX, this.playerY, 16770688, 160);
      this.syncWindowHandle();
      this.showEndModal(
        isFinal ? "HAND PULLED AWAY!" : `${this.stage.name} COMPLETE!`,
        isFinal ? "Spinal Reflex Arc fired in milliseconds\u2014brain detour bypassed, hand saved!" : `Signal relayed cleanly! Next: ${STAGES[this.stageIndex + 1].name}`,
        isFinal ? "PLAY AGAIN" : "NEXT NEURON",
        () => {
          if (isFinal) {
            this.scene.restart({ stageIndex: 0, totalScore: 0 });
          } else {
            this.advanceToNextStage();
          }
        },
        3076863
      );
    }
    triggerGameOver(reason) {
      this.screenState = "gameover";
      this.gameOverReason = reason;
      sound.playSfx("burnAlert", { volume: 0.85 });
      this.cameras.main.shake(260, 0.012);
      this.syncWindowHandle();
      this.showEndModal(
        "REFLEX FAILED!",
        this.gameOverReason,
        "RETRY STAGE",
        () => {
          this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
        },
        16731501
      );
    }
    advanceToNextStage() {
      const nextIdx = Math.min(STAGES.length - 1, this.stageIndex + 1);
      this.scene.restart({ stageIndex: nextIdx, totalScore: this.totalScore });
    }
    showEndModal(titleStr, descStr, btnStr, onAction, accentColor) {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480;
      this.modalContainer.removeAll(true).setVisible(true);
      const dim = this.add.rectangle(w / 2, h / 2, w, h, 198678, 0.72).setInteractive();
      const cardW = Math.min(w - 36, 480);
      const cardH = compact ? 250 : 300;
      const card = this.add.rectangle(w / 2, h / 2, cardW, cardH, 464174, 0.96).setStrokeStyle(2.5, accentColor, 0.95);
      const title = this.add.text(w / 2, h / 2 - cardH * 0.34, titleStr, {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "24px" : "30px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#040a1a",
        strokeThickness: 4
      }).setOrigin(0.5);
      const desc = this.add.text(w / 2, h / 2 - cardH * 0.14, descStr, {
        fontFamily: "ChakraPetch",
        fontSize: compact ? "13px" : "15px",
        color: "#cceeff",
        align: "center",
        wordWrap: { width: cardW - 36 }
      }).setOrigin(0.5);
      const stats = this.add.text(
        w / 2,
        h / 2 + cardH * 0.08,
        `REACTION: ${Math.round(this.reactionMs)} ms   \u2022   BURN: ${Math.round(this.burnDamage)}%
MAX CHAIN: x${this.maxChain}   \u2022   SCORE: ${this.totalScore + (this.screenState === "gameover" ? this.stageScore : 0)}`,
        {
          fontFamily: "ChakraPetch",
          fontSize: compact ? "14px" : "16px",
          fontStyle: "bold",
          color: "#ffe680",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      const btnW = 210;
      const btnH = 48;
      const btnY = h / 2 + cardH * 0.33;
      const btnBg = this.add.rectangle(w / 2, btnY, btnW, btnH, 865894, 1).setStrokeStyle(2.5, accentColor, 1).setInteractive({ useHandCursor: true });
      const btnTxt = this.add.text(w / 2, btnY, btnStr, {
        fontFamily: "ChakraPetch",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      btnBg.on("pointerdown", () => onAction());
      this.modalContainer.add([dim, card, title, desc, stats, btnBg, btnTxt]);
      this.modalContainer.setScrollFactor(0, 0, true);
    }
    handleResize(gameSize) {
      const w = gameSize.width;
      const h = gameSize.height;
      this.computeLayoutMetrics(w, h);
      this.playerY = this.laneYs[this.playerLane];
      this.bgFar?.setPosition(w / 2, h / 2).setSize(w, h);
      this.bgMid?.setPosition(w / 2, h / 2).setSize(w, h);
      this.adrenalineBorder?.setPosition(w / 2, h / 2).setSize(w - 8, h - 8);
      this.playerSprite?.setScale(this.getPlayerScale());
      for (const ent of this.entities) {
        ent.sprite.setScale(this.getEntityScale(ent.spec.kind));
      }
      this.buildHUD(w, h);
      if (this.modalContainer.visible) {
        if (this.screenState === "gameover") {
          this.showEndModal("REFLEX FAILED!", this.gameOverReason, "RETRY STAGE", () => {
            this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
          }, 16731501);
        } else if (this.screenState === "stageclear" || this.screenState === "victory") {
          const isFinal = this.screenState === "victory";
          this.showEndModal(
            isFinal ? "HAND PULLED AWAY!" : `${this.stage.name} COMPLETE!`,
            isFinal ? "Spinal Reflex Arc fired in milliseconds\u2014brain detour bypassed, hand saved!" : `Signal relayed cleanly! Next: ${STAGES[Math.min(STAGES.length - 1, this.stageIndex + 1)].name}`,
            isFinal ? "PLAY AGAIN" : "NEXT NEURON",
            () => {
              if (isFinal) this.scene.restart({ stageIndex: 0, totalScore: 0 });
              else this.advanceToNextStage();
            },
            3076863
          );
        }
      }
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state = {
        screen: this.screenState,
        score: this.totalScore + this.stageScore,
        lives: this.screenState === "gameover" ? 0 : 1,
        stage: this.stageIndex,
        stageName: this.stage.name,
        burnDamage: Math.round(this.burnDamage * 10) / 10,
        reactionMs: Math.round(this.reactionMs),
        energy: Math.round(this.energy * 10) / 10,
        speed: Math.round(this.speed),
        chain: this.chain,
        blocked: this.blocked,
        shielded: this.shielded,
        adrenalineTime: Math.round(this.adrenalineTime * 10) / 10,
        player: {
          x: Math.round(this.worldDist),
          y: Math.round(this.playerY),
          lane: this.playerLane
        }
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser4.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser4.default.Textures.WrapMode.REPEAT && f && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix?.quad) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  window.game = {
    state: {
      screen: "title",
      score: 0,
      lives: 1,
      stage: 0,
      stageName: STAGES[0].name,
      burnDamage: 0,
      reactionMs: 0,
      energy: 100,
      speed: 0,
      chain: 0,
      blocked: false,
      shielded: false,
      adrenalineTime: 0,
      player: { x: 0, y: 0, lane: 1 }
    },
    sim: () => {
    },
    pause: () => {
    },
    resume: () => {
    }
  };
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-root",
    backgroundColor: "#040814",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        if (game.canvas) {
          game.canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, TitleScene, GameScene]
  };
  new import_phaser4.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUozbFJzNi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBTVEFHRVMgfSBmcm9tICcuL2xldmVscyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IHVua25vd24gfSB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhcyB7IF9yZW5kZXJPcHRpb25zPzogeyB3cmFwRnJhbWU/OiBib29sZWFuIH0gfSB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwge1xuICAgICAgICBfaHdSZXBlYXRQYXRjaGVkPzogYm9vbGVhbjtcbiAgICAgICAgcnVuOiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgICBmcmFtZT86IHsgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTPzogbnVtYmVyOyB3cmFwVD86IG51bWJlciB9IH07IHUwOiBudW1iZXI7IHYwOiBudW1iZXI7IHUxOiBudW1iZXI7IHYxOiBudW1iZXIgfTtcbiAgICAgICAgdXZNYXRyaXg/OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gICAgICB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIGlmIChzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMpIHtcbiAgICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgfVxuICAgIGlmIChod1JlcGVhdCAmJiB0aGlzLnV2TWF0cml4Py5xdWFkKSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuLy8gSW5pdGlhbGl6ZSB3aW5kb3cuZ2FtZSBpbW1lZGlhdGVseSBzbyBhdXRvbWF0ZWQgcGxheXRlc3RzIHNlZSBhIHZhbGlkIGhhbmRsZSBkdXJpbmcgYm9vdFxud2luZG93LmdhbWUgPSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiAxLFxuICAgIHN0YWdlOiAwLFxuICAgIHN0YWdlTmFtZTogU1RBR0VTWzBdLm5hbWUsXG4gICAgYnVybkRhbWFnZTogMCxcbiAgICByZWFjdGlvbk1zOiAwLFxuICAgIGVuZXJneTogMTAwLFxuICAgIHNwZWVkOiAwLFxuICAgIGNoYWluOiAwLFxuICAgIGJsb2NrZWQ6IGZhbHNlLFxuICAgIHNoaWVsZGVkOiBmYWxzZSxcbiAgICBhZHJlbmFsaW5lVGltZTogMCxcbiAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgbGFuZTogMSB9LFxuICB9LFxuICBzaW06ICgpID0+IHt9LFxuICBwYXVzZTogKCkgPT4ge30sXG4gIHJlc3VtZTogKCkgPT4ge30sXG59O1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDQwODE0JyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICB9LFxuICBjYWxsYmFja3M6IHtcbiAgICBwb3N0Qm9vdDogKGdhbWUpID0+IHtcbiAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgIGlmIChnYW1lLmNhbnZhcykge1xuICAgICAgICBnYW1lLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0sXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBHYW1lU2NlbmVdLFxufTtcblxubmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbmV1cmFsX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9uZXVyYWxfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCduZXVyYWxfbWlkJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9uZXVyYWxfbWlkLnBuZycpO1xuXG4gICAgLy8gQ29yZSBzcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFya19wbGF5ZXInLCAnYXNzZXRzL3Nwcml0ZXMvc3BhcmtfcGxheWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnc3BhcmtfcGxheWVyX2FuaW0nLCAnYXNzZXRzL3Nwcml0ZXMvc3BhcmtfcGxheWVyX2FuaW1fOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdteWVsaW5fbm9kZScsICdhc3NldHMvc3ByaXRlcy9teWVsaW5fbm9kZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N5bmFwc2VfZ29sZCcsICdhc3NldHMvc3ByaXRlcy9zeW5hcHNlX2dvbGQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzeW5hcHNlX2luaGliaXRvcnknLCAnYXNzZXRzL3Nwcml0ZXMvc3luYXBzZV9pbmhpYml0b3J5LnBuZycpO1xuXG4gICAgLy8gSGF6YXJkc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGF6YXJkX2lvbl9ibG9ja2FkZScsICdhc3NldHMvc3ByaXRlcy9oYXphcmRfaW9uX2Jsb2NrYWRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGF6YXJkX3RlbXBlc3QnLCAnYXNzZXRzL3Nwcml0ZXMvaGF6YXJkX3RlbXBlc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYXphcmRfbmV1cm90b3hpbicsICdhc3NldHMvc3ByaXRlcy9oYXphcmRfbmV1cm90b3hpbi5wbmcnKTtcblxuICAgIC8vIFBvd2VyLXVwcyA0eDEgc2hlZXQgKGZyYW1lcyAwPUFUUCwgMT1TaGllbGQsIDI9QWRyZW5hbGluZSlcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3Bvd2VydXBzX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL3Bvd2VydXBzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTtcblxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3NwYXJrX3ppcCcpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ3NwYXJrX3ppcCcsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnc3BhcmtfcGxheWVyX2FuaW0nLCB7IHN0YXJ0OiAwLCBlbmQ6IDIzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDE0LFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3RhcnQgYXVkaW8gcHJlbG9hZCBpbiBiYWNrZ3JvdW5kXG4gICAgdm9pZCBzb3VuZC5wcmVsb2FkKCk7XG5cbiAgICAvLyBGb3JjZS1sb2FkIGJvdGggQ2hha3JhUGV0Y2ggd2VpZ2h0cyBzbyBUaXRsZVNjZW5lIHJlbmRlcnMgaW4gQ2hha3JhUGV0Y2ggb24gZnJhbWUgMVxuICAgIGNvbnN0IGZvbnRzUmVhZHkgPVxuICAgICAgdHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJyAmJiBkb2N1bWVudC5mb250c1xuICAgICAgICA/IFByb21pc2UuYWxsKFtcbiAgICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCAxNnB4IFwiQ2hha3JhUGV0Y2hcIicpLFxuICAgICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNzAwIDMycHggXCJDaGFrcmFQZXRjaFwiJyksXG4gICAgICAgICAgXSkudGhlbigoKSA9PiBkb2N1bWVudC5mb250cy5yZWFkeSlcbiAgICAgICAgOiBQcm9taXNlLnJlc29sdmUoKTtcblxuICAgIGZvbnRzUmVhZHkudGhlbigoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnQm9vdFNjZW5lJykpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQYXJ0aWNsZVRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3B0X3NwYXJrJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgMTApO1xuICAgICAgZy5maWxsU3R5bGUoMHg2NmYzZmYsIDAuNTUpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgMTUpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3B0X3NwYXJrJywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3B0X3JpbmcnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmxpbmVTdHlsZSg0LCAweGZmZmZmZiwgMSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSgzMiwgMzIsIDI2KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdwdF9yaW5nJywgNjQsIDY0KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3N5bmFwdGljLm1wMycsXG4gIHphcDogJ2Fzc2V0cy9hdWRpby9zZnhfemFwLndhdicsXG4gIHB1bHNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wdWxzZS53YXYnLFxuICBzeW5hcHNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zeW5hcHNlX2NoaW1lLndhdicsXG4gIGhhemFyZDogJ2Fzc2V0cy9hdWRpby9zZnhfaGF6YXJkX2J1enoud2F2JyxcbiAgYmxvY2tCcmVhazogJ2Fzc2V0cy9hdWRpby9zZnhfYmxvY2tfYnJlYWsud2F2JyxcbiAgcG93ZXJ1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcG93ZXJ1cC53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gIGJ1cm5BbGVydDogJ2Fzc2V0cy9hdWRpby9zZnhfYnVybl9hbGVydC53YXYnLFxufTtcblxuY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3luYXB0aWNfc3VyZ2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoVFJBQ0tTKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBsb2FkIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kUGxheUJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KFxuICAgIGtleToga2V5b2YgdHlwZW9mIFRSQUNLUyxcbiAgICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHNvdW5kIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU1RBR0VTIH0gZnJvbSAnLi4vbGV2ZWxzJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnRmFyITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYmdNaWQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBheG9uR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRlbW9TcGFyayE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgZGVtb1Zlc2ljbGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHVpQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHNjcm9sbFBoYXNlID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RpdGxlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2Nyb2xsUGhhc2UgPSAwO1xuICAgIHRoaXMuZGVtb1Zlc2ljbGVzID0gW107XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIExpdmUgYW5pbWF0ZWQgbmV1cmFsIGJhY2tkcm9wXG4gICAgdGhpcy5iZ0ZhciA9IHRoaXMuYWRkLnRpbGVTcHJpdGUodyAvIDIsIGggLyAyLCB3LCBoLCAnbmV1cmFsX2JnJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ01pZCA9IHRoaXMuYWRkLnRpbGVTcHJpdGUodyAvIDIsIGggLyAyLCB3LCBoLCAnbmV1cmFsX21pZCcpLnNldERlcHRoKDEpLnNldEFscGhhKDAuNzUpO1xuICAgIHRoaXMuYXhvbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBGbG9hdGluZyBnb2xkZW4gdmVzaWNsZXMgZHJpZnRpbmcgaW4gdGhlIGxpdmUgc2NlbmVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgdiA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgodyAvIDQpICogaSArIDEyMCwgaCAqICgwLjI4ICsgKGkgJSAyKSAqIDAuNDQpLCAnc3luYXBzZV9nb2xkJylcbiAgICAgICAgLnNldERlcHRoKDMpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI0KVxuICAgICAgICAuc2V0QWxwaGEoMC43OCk7XG4gICAgICB0aGlzLmRlbW9WZXNpY2xlcy5wdXNoKHYpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIGJpby1lbGVjdHJpYyBzaWduYWwgc3BhcmsgY3J1aXNpbmcgYWNyb3NzIHRoZSBjZW50cmFsIGF4b25cbiAgICB0aGlzLmRlbW9TcGFyayA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHcgKiAwLjIyLCBoICogMC41LCAnc3BhcmtfcGxheWVyX2FuaW0nKVxuICAgICAgLnNldERlcHRoKDQpXG4gICAgICAuc2V0T3JpZ2luKDAuNTQsIDAuNTYpXG4gICAgICAuc2V0U2NhbGUoMC4zMik7XG4gICAgdGhpcy5kZW1vU3BhcmsucGxheSgnc3BhcmtfemlwJyk7XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmJ1aWxkVUkodywgaCk7XG5cbiAgICAvLyBSZWdpc3RlciBnbG9iYWwgc3RhdGUgZm9yIHBsYXl0ZXN0aW5nXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIHN0YWdlOiAwLFxuICAgICAgICBzdGFnZU5hbWU6IFNUQUdFU1swXS5uYW1lLFxuICAgICAgICBidXJuRGFtYWdlOiAwLFxuICAgICAgICByZWFjdGlvbk1zOiAwLFxuICAgICAgICBlbmVyZ3k6IDEwMCxcbiAgICAgICAgc3BlZWQ6IDAsXG4gICAgICAgIGNoYWluOiAwLFxuICAgICAgICBibG9ja2VkOiBmYWxzZSxcbiAgICAgICAgc2hpZWxkZWQ6IGZhbHNlLFxuICAgICAgICBhZHJlbmFsaW5lVGltZTogMCxcbiAgICAgICAgcGxheWVyOiB7IHg6IHRoaXMuZGVtb1NwYXJrLngsIHk6IHRoaXMuZGVtb1NwYXJrLnksIGxhbmU6IDEgfSxcbiAgICAgIH07XG4gICAgICB3aW5kb3cuZ2FtZS5zaW0gPSAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwRGVtbygxIC8gNjApO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgd2luZG93LmdhbWUuc3RhcnRTdGFnZSA9IChzdGFnZUluZGV4OiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5sYXVuY2hTdGFnZShzdGFnZUluZGV4KTtcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gS2V5Ym9hcmQgcXVpY2stc3RhcnRcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMubGF1bmNoU3RhZ2UoMCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5sYXVuY2hTdGFnZSgwKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tTScsICgpID0+IHRoaXMuaGFuZGxlTXV0ZVRvZ2dsZSgpKTtcblxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFVJKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy51aUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA0ODA7XG4gICAgY29uc3QgaXNUb3VjaCA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG5cbiAgICAvLyBTdWJ0bGUgZGFyayByZWFkYWJpbGl0eSB2aWduZXR0ZSBiZWhpbmQgdGl0bGVcbiAgICBjb25zdCB2aWduZXR0ZSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgwMzA4MTYsIDAuNDIpXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQodmlnbmV0dGUpO1xuXG4gICAgLy8gVG9wLXJpZ2h0IE11dGUgQnV0dG9uICg+PSA0NHg0NClcbiAgICBjb25zdCBtdXRlQnRuVyA9IDkyO1xuICAgIGNvbnN0IG11dGVCdG5IID0gNDQ7XG4gICAgY29uc3QgbXV0ZVggPSB3IC0gMTYgLSBtdXRlQnRuVyAvIDI7XG4gICAgY29uc3QgbXV0ZVkgPSAxNiArIG11dGVCdG5IIC8gMjtcbiAgICBjb25zdCBtdXRlQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShtdXRlWCwgbXV0ZVksIG11dGVCdG5XLCBtdXRlQnRuSCwgMHgwNzE3MzMsIDAuODgpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgxZmQ4ZmYsIDAuOClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobXV0ZVgsIG11dGVZLCBzb3VuZC5pc011dGVkKCkgPyAnQVVESU86IE9GRicgOiAnQVVESU86IE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGZmNmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgbXV0ZUJnLm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcC5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIHRoaXMuaGFuZGxlTXV0ZVRvZ2dsZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlDb250YWluZXIuYWRkKFttdXRlQmcsIHRoaXMubXV0ZUxhYmVsXSk7XG5cbiAgICAvLyBDZW50cmFsIHRpdGxlIGxheW91dFxuICAgIGNvbnN0IGNlbnRlclkgPSBoICogMC40ODtcbiAgICBjb25zdCB0aXRsZVNpemUgPSBpc0NvbXBhY3QgPyAzOCA6IDYwO1xuICAgIGNvbnN0IHN1YlNpemUgPSBpc0NvbXBhY3QgPyAxNCA6IDE4O1xuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGNlbnRlclkgLSAoaXNDb21wYWN0ID8gOTYgOiAxNDApLCAnU1BJTkFMIFJFRkxFWCBBUkMgIFx1MjAyMiAgTkVSVk9VUyBTWVNURU0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmQ5NjYnLFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAyLFxuICAgICAgICBzdHJva2U6ICcjMDQwYTFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBjZW50ZXJZIC0gKGlzQ29tcGFjdCA/IDU4IDogODgpLCAnU1lOQVBUSUMgU1VSR0UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBgJHt0aXRsZVNpemV9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZWFmY2ZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzAwYThlOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogaXNDb21wYWN0ID8gNSA6IDcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRpdGxlLnNldFNoYWRvdygwLCA0LCAnIzAwMzg1ZScsIDE0LCB0cnVlLCB0cnVlKTtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICB3IC8gMixcbiAgICAgICAgY2VudGVyWSAtIChpc0NvbXBhY3QgPyAxNiA6IDI2KSxcbiAgICAgICAgJ1JhY2UgYWNyb3NzIG15ZWxpbmF0ZWQgYXhvbnMgdG8gcHVsbCBhIGhhbmQgb2ZmIGEgaG90IHN0b3ZlIGluIG1pbGxpc2Vjb25kcyEnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgICBmb250U2l6ZTogYCR7c3ViU2l6ZX1weGAsXG4gICAgICAgICAgY29sb3I6ICcjY2RlZWZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IE1hdGgubWluKHcgLSA0OCwgNzIwKSB9LFxuICAgICAgICAgIHN0cm9rZTogJyMwMzA5MTcnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gUHJpbWFyeSBTdGFydCBDVEEgYnV0dG9uIChsYXJnZSwgdW5taXN0YWthYmxlLCB0YWN0aWxlKVxuICAgIGNvbnN0IGJ0blcgPSBpc0NvbXBhY3QgPyAyNDggOiAyOTA7XG4gICAgY29uc3QgYnRuSCA9IGlzQ29tcGFjdCA/IDUyIDogNjA7XG4gICAgY29uc3QgYnRuWSA9IGNlbnRlclkgKyAoaXNDb21wYWN0ID8gNDIgOiA1Mik7XG5cbiAgICBjb25zdCBidG5HbG93ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAvIDIsIGJ0blksIGJ0blcgKyAxMCwgYnRuSCArIDEwLCAweDAwZTVmZiwgMC4yMilcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBidG5ZLCBidG5XLCBidG5ILCAweDBhMjk0ZCwgMC45NilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweDJlZjJmZiwgMSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBidG5ZLCAnSU5JVElBVEUgUkVGTEVYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzIxcHgnIDogJzI1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYnRuR2xvdyxcbiAgICAgIGFscGhhOiB7IGZyb206IDAuMTYsIHRvOiAwLjQyIH0sXG4gICAgICBzY2FsZVg6IHsgZnJvbTogMSwgdG86IDEuMDMgfSxcbiAgICAgIHNjYWxlWTogeyBmcm9tOiAxLCB0bzogMS4wOCB9LFxuICAgICAgZHVyYXRpb246IDkwMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IC0xLFxuICAgIH0pO1xuXG4gICAgYnRuQmcub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgYnRuQmcuc2V0RmlsbFN0eWxlKDB4MTE0NTdhLCAxKTtcbiAgICAgIGJ0bkJnLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmZkOTY2LCAxKTtcbiAgICB9KTtcbiAgICBidG5CZy5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGJ0bkJnLnNldEZpbGxTdHlsZSgweDBhMjk0ZCwgMC45Nik7XG4gICAgICBidG5CZy5zZXRTdHJva2VTdHlsZSgzLCAweDJlZjJmZiwgMSk7XG4gICAgfSk7XG4gICAgYnRuQmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5sYXVuY2hTdGFnZSgwKTtcbiAgICB9KTtcblxuICAgIC8vIENvbmNpc2UgY29udHJvbCBoaW50IHBsYXRlIGJlbG93IENUQVxuICAgIGNvbnN0IGNvbnRyb2xzQ29weSA9IGlzVG91Y2hcbiAgICAgID8gJ1NXSVBFIFVQL0RPV04gb3IgVEFQIExBTkVTIHRvIHN3aXRjaCBheG9ucyAgXHUyMDIyICBUQVAgUFVMU0Ugb24gTXllbGluIE5vZGVzICYgR29sZCBTeW5hcHNlcydcbiAgICAgIDogJ1VQIC8gRE9XTiAob3IgVyAvIFMpIHRvIGxlYXAgYXhvbnMgIFx1MjAyMiAgU1BBQ0UgLyBDTElDSyB0byBQdWxzZSBNeWVsaW4gTm9kZXMsIFJlbGVhc2UgR29sZCBTeW5hcHNlcyAmIERhc2gnO1xuXG4gICAgY29uc3QgaGludFkgPSBidG5ZICsgKGlzQ29tcGFjdCA/IDU2IDogNzIpO1xuICAgIGNvbnN0IGhpbnRQbGF0ZVcgPSBNYXRoLm1pbih3IC0gMzIsIGlzQ29tcGFjdCA/IDY4MCA6IDc4MCk7XG4gICAgY29uc3QgaGludFBsYXRlSCA9IGlzQ29tcGFjdCA/IDQ4IDogNTQ7XG4gICAgY29uc3QgaGludEJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAvIDIsIGhpbnRZLCBoaW50UGxhdGVXLCBoaW50UGxhdGVILCAweDA2MTIyOSwgMC44MilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4MWE2YTljLCAwLjg1KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBoaW50WSwgY29udHJvbHNDb3B5LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2I2ZWJmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGhpbnRQbGF0ZVcgLSAyNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIENvbXBhY3QgbGVnZW5kIHN0cmlwIGF0IGJvdHRvbVxuICAgIGNvbnN0IGxlZ2VuZFkgPSBNYXRoLm1pbihoIC0gMjYsIGhpbnRZICsgKGlzQ29tcGFjdCA/IDQyIDogNTIpKTtcbiAgICBjb25zdCBsZWdlbmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICB3IC8gMixcbiAgICAgICAgbGVnZW5kWSxcbiAgICAgICAgJ0NZQU4gTVlFTElOOiBTcGVlZCBCb29zdCAgIFx1MjAyMiAgIEdPTEQgU1lOQVBTRTogRXhjaXRhdG9yeSBTdXJnZSAgIFx1MjAyMiAgIENSSU1TT04gLyBIQVpBUkRTOiBEb2RnZSBvciBQdWxzZSEnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZDk2NicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzAzMDgxNCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChbXG4gICAgICBiYWRnZSxcbiAgICAgIHRpdGxlLFxuICAgICAgc3VidGl0bGUsXG4gICAgICBidG5HbG93LFxuICAgICAgYnRuQmcsXG4gICAgICBidG5UZXh0LFxuICAgICAgaGludEJnLFxuICAgICAgaGludFRleHQsXG4gICAgICBsZWdlbmRUZXh0LFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNdXRlVG9nZ2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICh0aGlzLm11dGVMYWJlbCkge1xuICAgICAgdGhpcy5tdXRlTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdBVURJTzogT0ZGJyA6ICdBVURJTzogT04nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxhdW5jaFN0YWdlKHN0YWdlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgc291bmQudW5sb2NrQW5kUGxheUJnbSgpO1xuICAgIHNvdW5kLnBsYXlTZngoJ3B1bHNlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IHN0YWdlSW5kZXgsIHRvdGFsU2NvcmU6IDAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBnYW1lU2l6ZS53aWR0aDtcbiAgICBjb25zdCBoID0gZ2FtZVNpemUuaGVpZ2h0O1xuICAgIGlmICh0aGlzLmJnRmFyKSB7XG4gICAgICB0aGlzLmJnRmFyLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmdNaWQpIHtcbiAgICAgIHRoaXMuYmdNaWQuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTaXplKHcsIGgpO1xuICAgIH1cbiAgICB0aGlzLmJ1aWxkVUkodywgaCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBEZW1vKE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcERlbW8oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLnNjcm9sbFBoYXNlICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuYmdGYXIpIHRoaXMuYmdGYXIudGlsZVBvc2l0aW9uWCArPSBkdCAqIDQyO1xuICAgIGlmICh0aGlzLmJnTWlkKSB0aGlzLmJnTWlkLnRpbGVQb3NpdGlvblggKz0gZHQgKiA5NTtcblxuICAgIC8vIERyYXcgc3VidGxlIGdsb3dpbmcgaG9yaXpvbnRhbCBheG9uIGxpbmVzIGFjcm9zcyBiYWNrZ3JvdW5kXG4gICAgaWYgKHRoaXMuYXhvbkdmeCkge1xuICAgICAgdGhpcy5heG9uR2Z4LmNsZWFyKCk7XG4gICAgICBjb25zdCB5cyA9IFtoICogMC4zLCBoICogMC41LCBoICogMC43XTtcbiAgICAgIGZvciAoY29uc3QgeSBvZiB5cykge1xuICAgICAgICB0aGlzLmF4b25HZngubGluZVN0eWxlKDIsIDB4MGVjNWZmLCAwLjIyKTtcbiAgICAgICAgdGhpcy5heG9uR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmF4b25HZngubW92ZVRvKDAsIHkpO1xuICAgICAgICB0aGlzLmF4b25HZngubGluZVRvKHcsIHkpO1xuICAgICAgICB0aGlzLmF4b25HZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmRlbW9TcGFyaykge1xuICAgICAgdGhpcy5kZW1vU3BhcmsueCArPSBkdCAqIDIxMDtcbiAgICAgIGlmICh0aGlzLmRlbW9TcGFyay54ID4gdyArIDkwKSB0aGlzLmRlbW9TcGFyay54ID0gLTkwO1xuICAgICAgdGhpcy5kZW1vU3BhcmsueSA9IGggKiAwLjUgKyBNYXRoLnNpbih0aGlzLnNjcm9sbFBoYXNlICogNC4yKSAqIDE0O1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5kZW1vVmVzaWNsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHYgPSB0aGlzLmRlbW9WZXNpY2xlc1tpXTtcbiAgICAgIHYueCAtPSBkdCAqIDU1O1xuICAgICAgaWYgKHYueCA8IC02MCkgdi54ID0gdyArIDYwO1xuICAgICAgdi55ICs9IE1hdGguc2luKHRoaXMuc2Nyb2xsUGhhc2UgKiAyLjIgKyBpKSAqIGR0ICogMTY7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxFbnRpdHlTcGVjLCBTdGFnZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBtYWtlUm5nKHNlZWQ6IG51bWJlcik6ICgpID0+IG51bWJlciB7XG4gIGxldCBzID0gc2VlZCA+Pj4gMDtcbiAgcmV0dXJuICgpID0+IHtcbiAgICBzID0gKHMgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHMgLyA0Mjk0OTY3Mjk2O1xuICB9O1xufVxuXG5mdW5jdGlvbiBidWlsZFN0YWdlRW50aXRpZXMoXG4gIHN0YWdlSW5kZXg6IG51bWJlcixcbiAgbGVuZ3RoOiBudW1iZXIsXG4gIG9wdGlvbnM6IHtcbiAgICBoYXNJb246IGJvb2xlYW47XG4gICAgaGFzVGVtcGVzdDogYm9vbGVhbjtcbiAgICBoYXNOZXVyb3RveGluOiBib29sZWFuO1xuICAgIGhhc1NoaWVsZDogYm9vbGVhbjtcbiAgICBoYXNBZHJlbmFsaW5lOiBib29sZWFuO1xuICAgIGNsZWZ0Q291bnQ6IG51bWJlcjtcbiAgICBkZW5zaXR5OiBudW1iZXI7XG4gIH1cbik6IExldmVsRW50aXR5U3BlY1tdIHtcbiAgY29uc3Qgcm5nID0gbWFrZVJuZygxOTAwMSArIHN0YWdlSW5kZXggKiA3OTE5KTtcbiAgY29uc3QgZW50aXRpZXM6IExldmVsRW50aXR5U3BlY1tdID0gW107XG4gIGxldCBuZXh0SWQgPSAxO1xuXG4gIGNvbnN0IHB1c2ggPSAoXG4gICAga2luZDogTGV2ZWxFbnRpdHlTcGVjWydraW5kJ10sXG4gICAgeDogbnVtYmVyLFxuICAgIGxhbmU6IDAgfCAxIHwgMixcbiAgICBleHRyYT86IFBhcnRpYWw8TGV2ZWxFbnRpdHlTcGVjPlxuICApID0+IHtcbiAgICBlbnRpdGllcy5wdXNoKHsgaWQ6IG5leHRJZCsrLCBraW5kLCB4LCBsYW5lLCAuLi5leHRyYSB9KTtcbiAgfTtcblxuICAvLyBPcGVuaW5nIHdlbGNvbWluZyBteWVsaW4gY2hhaW4gb24gbGFuZSAxIC0+IGxhbmUgMC8yXG4gIHB1c2goJ215ZWxpbicsIDQyMCwgMSk7XG4gIHB1c2goJ215ZWxpbicsIDcwMCwgMSk7XG4gIHB1c2goJ215ZWxpbicsIDk4MCwgc3RhZ2VJbmRleCAlIDIgPT09IDAgPyAwIDogMik7XG5cbiAgLy8gUGxhY2Ugc3luYXB0aWMgY2xlZnQgcm91dGluZyBqdW5jdGlvbnMgZXZlbmx5IHRocm91Z2ggdGhlIHN0YWdlXG4gIGNvbnN0IGNsZWZ0UG9zaXRpb25zOiBudW1iZXJbXSA9IFtdO1xuICBjb25zdCBjbGVmdFN0YXJ0ID0gMTI4MDtcbiAgY29uc3QgY2xlZnRFbmQgPSBsZW5ndGggLSA1MjA7XG4gIGNvbnN0IGNsZWZ0U3BhbiA9IGNsZWZ0RW5kIC0gY2xlZnRTdGFydDtcbiAgZm9yIChsZXQgYyA9IDA7IGMgPCBvcHRpb25zLmNsZWZ0Q291bnQ7IGMrKykge1xuICAgIGNvbnN0IHQgPSBvcHRpb25zLmNsZWZ0Q291bnQgPT09IDEgPyAwLjUgOiBjIC8gKG9wdGlvbnMuY2xlZnRDb3VudCAtIDEpO1xuICAgIGNsZWZ0UG9zaXRpb25zLnB1c2goTWF0aC5yb3VuZChjbGVmdFN0YXJ0ICsgdCAqIGNsZWZ0U3BhbikpO1xuICB9XG5cbiAgbGV0IGNsZWZ0SWQgPSAxO1xuICBmb3IgKGNvbnN0IGN4IG9mIGNsZWZ0UG9zaXRpb25zKSB7XG4gICAgY29uc3QgZ29sZExhbmUgPSBNYXRoLmZsb29yKHJuZygpICogMykgYXMgMCB8IDEgfCAyO1xuICAgIGZvciAobGV0IGxhbmUgPSAwIGFzIDAgfCAxIHwgMjsgbGFuZSA8PSAyOyBsYW5lID0gKGxhbmUgKyAxKSBhcyAwIHwgMSB8IDIpIHtcbiAgICAgIGlmIChsYW5lID09PSBnb2xkTGFuZSkge1xuICAgICAgICBwdXNoKCdzeW5hcHNlX2dvbGQnLCBjeCwgbGFuZSwgeyBjbGVmdElkIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcHVzaCgnc3luYXBzZV9pbmhpYml0b3J5JywgY3gsIGxhbmUsIHsgY2xlZnRJZCB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gSGVscGZ1bCBteWVsaW4gbm9kZSByaWdodCBhZnRlciB0aGUgZ29sZCBzeW5hcHNlIHRvIHJld2FyZCBzYWx0YXRvcnkgY2hhaW5pbmdcbiAgICBwdXNoKCdteWVsaW4nLCBjeCArIDI0MCwgZ29sZExhbmUpO1xuICAgIGNsZWZ0SWQrKztcbiAgfVxuXG4gIGNvbnN0IG5lYXJDbGVmdCA9ICh4OiBudW1iZXIpID0+XG4gICAgY2xlZnRQb3NpdGlvbnMuc29tZSgoY3gpID0+IE1hdGguYWJzKHggLSBjeCkgPCAyNzApO1xuXG4gIC8vIEZpbGwgc2VnbWVudHMgYmV0d2VlbiBjbGVmdHMgd2l0aCBteWVsaW4gbm9kZXMsIGhhemFyZHMsIGFuZCBwb3dlci11cHNcbiAgbGV0IHggPSAxMTIwO1xuICBsZXQgY3VycmVudEd1aWRlTGFuZTogMCB8IDEgfCAyID0gMTtcbiAgbGV0IHBvd2VydXBDb29sZG93biA9IDA7XG5cbiAgd2hpbGUgKHggPCBsZW5ndGggLSAzNDApIHtcbiAgICBpZiAobmVhckNsZWZ0KHgpKSB7XG4gICAgICB4ICs9IDE4MDtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cblxuICAgIC8vIE9jY2FzaW9uYWxseSBzaGlmdCB0aGUgaWRlYWwgbXllbGluIGxhbmVcbiAgICBpZiAocm5nKCkgPCAwLjU1KSB7XG4gICAgICBjb25zdCBjaG9pY2VzOiAoMCB8IDEgfCAyKVtdID0gWzAsIDEsIDJdLmZpbHRlcigobCkgPT4gbCAhPT0gY3VycmVudEd1aWRlTGFuZSkgYXMgKDAgfCAxIHwgMilbXTtcbiAgICAgIGN1cnJlbnRHdWlkZUxhbmUgPSBjaG9pY2VzW01hdGguZmxvb3Iocm5nKCkgKiBjaG9pY2VzLmxlbmd0aCldO1xuICAgIH1cblxuICAgIC8vIFBsYWNlIGEgbXllbGluIG5vZGUgb24gdGhlIGd1aWRlIGxhbmVcbiAgICBwdXNoKCdteWVsaW4nLCB4LCBjdXJyZW50R3VpZGVMYW5lKTtcblxuICAgIC8vIFBsYWNlIGhhemFyZHMgb24gb3RoZXIgbGFuZXMgKG9yIG9jY2FzaW9uYWxseSBvbiB0aGUgZ3VpZGUgbGFuZSBpZiBpdCdzIGFuIElvbiBCbG9ja2FkZSAvIE5ldXJvdG94aW4gdG8gZGFzaCB0aHJvdWdoKVxuICAgIGNvbnN0IG90aGVyTGFuZXMgPSAoWzAsIDEsIDJdIGFzICgwIHwgMSB8IDIpW10pLmZpbHRlcigobCkgPT4gbCAhPT0gY3VycmVudEd1aWRlTGFuZSk7XG4gICAgY29uc3QgaGF6YXJkUm9sbCA9IHJuZygpO1xuXG4gICAgaWYgKGhhemFyZFJvbGwgPCBvcHRpb25zLmRlbnNpdHkpIHtcbiAgICAgIGNvbnN0IGF2YWlsSGF6YXJkczogTGV2ZWxFbnRpdHlTcGVjWydraW5kJ11bXSA9IFtdO1xuICAgICAgaWYgKG9wdGlvbnMuaGFzSW9uKSBhdmFpbEhhemFyZHMucHVzaCgnaW9uX2Jsb2NrYWRlJyk7XG4gICAgICBpZiAob3B0aW9ucy5oYXNUZW1wZXN0KSBhdmFpbEhhemFyZHMucHVzaCgndGVtcGVzdCcpO1xuICAgICAgaWYgKG9wdGlvbnMuaGFzTmV1cm90b3hpbikgYXZhaWxIYXphcmRzLnB1c2goJ25ldXJvdG94aW4nKTtcblxuICAgICAgaWYgKGF2YWlsSGF6YXJkcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGhLaW5kID0gYXZhaWxIYXphcmRzW01hdGguZmxvb3Iocm5nKCkgKiBhdmFpbEhhemFyZHMubGVuZ3RoKV07XG4gICAgICAgIGNvbnN0IGhMYW5lID0gb3RoZXJMYW5lc1tNYXRoLmZsb29yKHJuZygpICogb3RoZXJMYW5lcy5sZW5ndGgpXTtcbiAgICAgICAgcHVzaChoS2luZCwgeCArIDcwLCBoTGFuZSwge1xuICAgICAgICAgIG9zY2lsbGF0ZTogaEtpbmQgPT09ICd0ZW1wZXN0JyAmJiBzdGFnZUluZGV4ID49IDIgJiYgcm5nKCkgPCAwLjQ1LFxuICAgICAgICB9KTtcblxuICAgICAgICAvLyBJbiBsYXRlciBzdGFnZXMsIGFkZCBhIHNlY29uZCBoYXphcmQgb24gYW5vdGhlciBsYW5lIChsZWF2aW5nIGF0IGxlYXN0IDEgc2FmZSBsYW5lIG9yIGRhc2hhYmxlIGdhdGUpXG4gICAgICAgIGlmIChzdGFnZUluZGV4ID49IDIgJiYgcm5nKCkgPCAwLjQyKSB7XG4gICAgICAgICAgY29uc3Qgc2Vjb25kTGFuZSA9IG90aGVyTGFuZXMuZmluZCgobCkgPT4gbCAhPT0gaExhbmUpID8/IGN1cnJlbnRHdWlkZUxhbmU7XG4gICAgICAgICAgY29uc3Qgc2Vjb25kS2luZCA9IG9wdGlvbnMuaGFzSW9uID8gJ2lvbl9ibG9ja2FkZScgOiBoS2luZDtcbiAgICAgICAgICBpZiAoc2Vjb25kTGFuZSAhPT0gY3VycmVudEd1aWRlTGFuZSkge1xuICAgICAgICAgICAgcHVzaChzZWNvbmRLaW5kLCB4ICsgMTMwLCBzZWNvbmRMYW5lKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQb3dlci11cCBwbGFjZW1lbnQgZXZlcnkgfjkwMHB4XG4gICAgcG93ZXJ1cENvb2xkb3duLS07XG4gICAgaWYgKHBvd2VydXBDb29sZG93biA8PSAwICYmIHJuZygpIDwgMC40NSkge1xuICAgICAgY29uc3QgcFBvb2w6IExldmVsRW50aXR5U3BlY1sna2luZCddW10gPSBbJ3Bvd2VydXBfYXRwJ107XG4gICAgICBpZiAob3B0aW9ucy5oYXNTaGllbGQpIHBQb29sLnB1c2goJ3Bvd2VydXBfc2hpZWxkJyk7XG4gICAgICBpZiAob3B0aW9ucy5oYXNBZHJlbmFsaW5lKSBwUG9vbC5wdXNoKCdwb3dlcnVwX2FkcmVuYWxpbmUnKTtcbiAgICAgIGNvbnN0IHBLaW5kID0gcFBvb2xbTWF0aC5mbG9vcihybmcoKSAqIHBQb29sLmxlbmd0aCldO1xuICAgICAgY29uc3QgcExhbmUgPSBybmcoKSA8IDAuNjUgPyBjdXJyZW50R3VpZGVMYW5lIDogb3RoZXJMYW5lc1swXTtcbiAgICAgIHB1c2gocEtpbmQsIHggKyAxNTAsIHBMYW5lKTtcbiAgICAgIHBvd2VydXBDb29sZG93biA9IDM7XG4gICAgfVxuXG4gICAgeCArPSBNYXRoLnJvdW5kKDI1NSArIHJuZygpICogNjUpO1xuICB9XG5cbiAgLy8gRmluYWwgc3ByaW50IG15ZWxpbiBwYWlyIGJlZm9yZSB0aGUgTW90b3IgTmV1cm9uIC8gU3RhZ2UgVGVybWluYWxcbiAgcHVzaCgnbXllbGluJywgbGVuZ3RoIC0gMjgwLCAxKTtcblxuICBlbnRpdGllcy5zb3J0KChhLCBiKSA9PiBhLnggLSBiLngpO1xuICByZXR1cm4gZW50aXRpZXM7XG59XG5cbmV4cG9ydCBjb25zdCBTVEFHRVM6IFN0YWdlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICBjb2RlOiAnU1RBR0UgMScsXG4gICAgbmFtZTogJ1NFTlNPUlkgTkVVUk9OJyxcbiAgICBzdWJ0aXRsZTogJ1RoZXJtb3JlY2VwdG9yIC0+IERvcnNhbCBSb290JyxcbiAgICBiaW9UaXA6ICdDaGFpbiBjeWFuIE15ZWxpbiBOb2RlcyBmb3IgU2FsdGF0b3J5IENvbmR1Y3Rpb24gJiBQdWxzZSBhdCBHb2xkIFN5bmFwc2VzIScsXG4gICAgbGVuZ3RoOiAzNDAwLFxuICAgIGJhc2VTcGVlZDogMzkwLFxuICAgIG1heFNwZWVkOiA2OTAsXG4gICAgYnVyblJhdGVQZXJTZWM6IDQuMSxcbiAgICBlbmVyZ3lEcmFpblBlclNlYzogMy4wLFxuICAgIGVudGl0aWVzOiBidWlsZFN0YWdlRW50aXRpZXMoMCwgMzQwMCwge1xuICAgICAgaGFzSW9uOiBmYWxzZSxcbiAgICAgIGhhc1RlbXBlc3Q6IGZhbHNlLFxuICAgICAgaGFzTmV1cm90b3hpbjogZmFsc2UsXG4gICAgICBoYXNTaGllbGQ6IGZhbHNlLFxuICAgICAgaGFzQWRyZW5hbGluZTogZmFsc2UsXG4gICAgICBjbGVmdENvdW50OiAzLFxuICAgICAgZGVuc2l0eTogMC4zNSxcbiAgICB9KSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIGNvZGU6ICdTVEFHRSAyJyxcbiAgICBuYW1lOiAnSU5URVJORVVST04nLFxuICAgIHN1YnRpdGxlOiAnU3BpbmFsIERvcnNhbCBIb3JuIFJlbGF5JyxcbiAgICBiaW9UaXA6ICdEb2RnZSBJb24gQmxvY2thZGVzIG9yIHByZXNzIFBVTFNFIHJpZ2h0IGJlZm9yZSBpbXBhY3QgdG8gc3VyZ2UgdGhyb3VnaCEnLFxuICAgIGxlbmd0aDogNDIwMCxcbiAgICBiYXNlU3BlZWQ6IDQzNSxcbiAgICBtYXhTcGVlZDogNzQwLFxuICAgIGJ1cm5SYXRlUGVyU2VjOiA0LjYsXG4gICAgZW5lcmd5RHJhaW5QZXJTZWM6IDMuNCxcbiAgICBlbnRpdGllczogYnVpbGRTdGFnZUVudGl0aWVzKDEsIDQyMDAsIHtcbiAgICAgIGhhc0lvbjogdHJ1ZSxcbiAgICAgIGhhc1RlbXBlc3Q6IGZhbHNlLFxuICAgICAgaGFzTmV1cm90b3hpbjogZmFsc2UsXG4gICAgICBoYXNTaGllbGQ6IHRydWUsXG4gICAgICBoYXNBZHJlbmFsaW5lOiBmYWxzZSxcbiAgICAgIGNsZWZ0Q291bnQ6IDQsXG4gICAgICBkZW5zaXR5OiAwLjU4LFxuICAgIH0pLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgY29kZTogJ1NUQUdFIDMnLFxuICAgIG5hbWU6ICdTUElOQUwgUkVGTEVYIEpVTkNUSU9OJyxcbiAgICBzdWJ0aXRsZTogJ0J5cGFzc2luZyB0aGUgU2xvdyBCcmFpbiBEZXRvdXInLFxuICAgIGJpb1RpcDogJ1RlbXBlc3QgU3Bpa2VzIGpvbHQgbGFuZXMhIFB1bHNlIHRocm91Z2ggTmV1cm90b3hpbiBQb2NrZXRzIHRvIGtlZXAgc3BlZWQhJyxcbiAgICBsZW5ndGg6IDQ5MDAsXG4gICAgYmFzZVNwZWVkOiA0NzUsXG4gICAgbWF4U3BlZWQ6IDc5MCxcbiAgICBidXJuUmF0ZVBlclNlYzogNS4xLFxuICAgIGVuZXJneURyYWluUGVyU2VjOiAzLjgsXG4gICAgZW50aXRpZXM6IGJ1aWxkU3RhZ2VFbnRpdGllcygyLCA0OTAwLCB7XG4gICAgICBoYXNJb246IHRydWUsXG4gICAgICBoYXNUZW1wZXN0OiB0cnVlLFxuICAgICAgaGFzTmV1cm90b3hpbjogdHJ1ZSxcbiAgICAgIGhhc1NoaWVsZDogdHJ1ZSxcbiAgICAgIGhhc0FkcmVuYWxpbmU6IHRydWUsXG4gICAgICBjbGVmdENvdW50OiA0LFxuICAgICAgZGVuc2l0eTogMC43MixcbiAgICB9KSxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIGNvZGU6ICdTVEFHRSA0JyxcbiAgICBuYW1lOiAnTU9UT1IgTkVVUk9OJyxcbiAgICBzdWJ0aXRsZTogJ1ZlbnRyYWwgUm9vdCAtPiBIYW5kIE11c2NsZSBQdWxsJyxcbiAgICBiaW9UaXA6ICdGaW5hbCBzcHJpbnQhIEZpcmUgdGhlIE5ldXJvbXVzY3VsYXIgSnVuY3Rpb24gYmVmb3JlIGJ1cm4gZGFtYWdlIGhpdHMgMTAwJSEnLFxuICAgIGxlbmd0aDogNTYwMCxcbiAgICBiYXNlU3BlZWQ6IDUxNSxcbiAgICBtYXhTcGVlZDogODQwLFxuICAgIGJ1cm5SYXRlUGVyU2VjOiA1LjUsXG4gICAgZW5lcmd5RHJhaW5QZXJTZWM6IDQuMSxcbiAgICBlbnRpdGllczogYnVpbGRTdGFnZUVudGl0aWVzKDMsIDU2MDAsIHtcbiAgICAgIGhhc0lvbjogdHJ1ZSxcbiAgICAgIGhhc1RlbXBlc3Q6IHRydWUsXG4gICAgICBoYXNOZXVyb3RveGluOiB0cnVlLFxuICAgICAgaGFzU2hpZWxkOiB0cnVlLFxuICAgICAgaGFzQWRyZW5hbGluZTogdHJ1ZSxcbiAgICAgIGNsZWZ0Q291bnQ6IDUsXG4gICAgICBkZW5zaXR5OiAwLjgyLFxuICAgIH0pLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFNUQUdFUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBFbnRpdHlLaW5kLCBMZXZlbEVudGl0eVNwZWMsIFNjcmVlblN0YXRlLCBTdGFnZUNvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEFjdGl2ZUVudGl0eSB7XG4gIHNwZWM6IExldmVsRW50aXR5U3BlYztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICB3b3JsZFg6IG51bWJlcjtcbiAgYmFzZUxhbmU6IG51bWJlcjtcbiAgcmVzb2x2ZWQ6IGJvb2xlYW47XG4gIG1pc3NlZENoZWNrZWQ6IGJvb2xlYW47XG4gIHB1bHNlSGFsbz86IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG59XG5cbmludGVyZmFjZSBUcmFpbFBvaW50IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nQ2FsbG91dCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIFN0YWdlICYgcnVuIGRhdGFcbiAgcHJpdmF0ZSBzdGFnZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzdGFnZSE6IFN0YWdlQ29uZmlnO1xuICBwcml2YXRlIHRvdGFsU2NvcmUgPSAwO1xuICBwcml2YXRlIHN0YWdlU2NvcmUgPSAwO1xuICBwcml2YXRlIHNjcmVlblN0YXRlOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcblxuICAvLyBDb3JlIHNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSB3b3JsZERpc3QgPSAwO1xuICBwcml2YXRlIHBsYXllckxhbmUgPSAxO1xuICBwcml2YXRlIHBsYXllclkgPSAwO1xuICBwcml2YXRlIHNwZWVkID0gNDAwO1xuICBwcml2YXRlIGJ1cm5EYW1hZ2UgPSAwO1xuICBwcml2YXRlIHJlYWN0aW9uTXMgPSAwO1xuICBwcml2YXRlIGVuZXJneSA9IDEwMDtcbiAgcHJpdmF0ZSBjaGFpbiA9IDA7XG4gIHByaXZhdGUgbWF4Q2hhaW4gPSAwO1xuICBwcml2YXRlIGJsb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBibG9ja1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBwdWxzZVdpbmRvdyA9IDA7XG4gIHByaXZhdGUgcHVsc2VDb29sZG93biA9IDA7XG4gIHByaXZhdGUgc2hpZWxkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhZHJlbmFsaW5lVGltZSA9IDA7XG4gIHByaXZhdGUgbmV1cm90b3hpblNsb3cgPSAwO1xuICBwcml2YXRlIGludnVsblRpbWUgPSAwO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgZ2FtZU92ZXJSZWFzb24gPSAnJztcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmdGYXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiZ01pZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGF4b25HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhaWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGxheWVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBzaGllbGRSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBibG9ja092ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRlcm1pbmFsR2F0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYWRyZW5hbGluZUJvcmRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG5cbiAgLy8gRHluYW1pYyBnYW1lcGxheSBvYmplY3RzXG4gIHByaXZhdGUgZW50aXRpZXM6IEFjdGl2ZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgdHJhaWw6IFRyYWlsUG9pbnRbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuICBwcml2YXRlIHNob2Nrd2F2ZXM6IHsgYXJjOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyBtYXhSOiBudW1iZXI7IGxpZmU6IG51bWJlcjsgbWF4TGlmZTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIC8vIEhVRCBlbGVtZW50c1xuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhZ2VMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcHJvZ3Jlc3NCYXJXID0gMTQwO1xuICBwcml2YXRlIGJ1cm5GaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBidXJuQmFyVyA9IDE5MDtcbiAgcHJpdmF0ZSBidXJuUGN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVuZXJneUZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGVuZXJneUJhclcgPSAxNDA7XG4gIHByaXZhdGUgc3RhdHVzQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3BlZWRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2hhaW5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwdWxzZUJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHVsc2VCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgdGlwQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb2RhbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSBsYW5lWXM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFsyMjAsIDM2MCwgNTAwXTtcbiAgcHJpdmF0ZSBwbGF5ZXJTY3JlZW5YID0gMjEwO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUgcG9pbnRlclN0YXJ0WTogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcG9pbnRlclN0YXJ0WDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3dpcGVDb25zdW1lZCA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWRQcmV2VXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldkRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldlB1bHNlID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgc3RhZ2VJbmRleD86IG51bWJlcjsgdG90YWxTY29yZT86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gUGhhc2VyLk1hdGguQ2xhbXAoZGF0YT8uc3RhZ2VJbmRleCA/PyAwLCAwLCBTVEFHRVMubGVuZ3RoIC0gMSk7XG4gICAgdGhpcy5zdGFnZSA9IFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHRoaXMudG90YWxTY29yZSA9IGRhdGE/LnRvdGFsU2NvcmUgPz8gMDtcbiAgICB0aGlzLnN0YWdlU2NvcmUgPSAwO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG5cbiAgICB0aGlzLndvcmxkRGlzdCA9IDA7XG4gICAgdGhpcy5wbGF5ZXJMYW5lID0gMTtcbiAgICB0aGlzLnNwZWVkID0gdGhpcy5zdGFnZS5iYXNlU3BlZWQ7XG4gICAgdGhpcy5idXJuRGFtYWdlID0gMDtcbiAgICB0aGlzLnJlYWN0aW9uTXMgPSAwO1xuICAgIHRoaXMuZW5lcmd5ID0gMTAwO1xuICAgIHRoaXMuY2hhaW4gPSAwO1xuICAgIHRoaXMubWF4Q2hhaW4gPSAwO1xuICAgIHRoaXMuYmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuYmxvY2tUaW1lciA9IDA7XG4gICAgdGhpcy5wdWxzZVdpbmRvdyA9IDA7XG4gICAgdGhpcy5wdWxzZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLnNoaWVsZGVkID0gZmFsc2U7XG4gICAgdGhpcy5hZHJlbmFsaW5lVGltZSA9IDA7XG4gICAgdGhpcy5uZXVyb3RveGluU2xvdyA9IDA7XG4gICAgdGhpcy5pbnZ1bG5UaW1lID0gMDtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gJyc7XG5cbiAgICB0aGlzLmVudGl0aWVzID0gW107XG4gICAgdGhpcy50cmFpbCA9IFtdO1xuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcbiAgICB0aGlzLnBvaW50ZXJTdGFydFkgPSBudWxsO1xuICAgIHRoaXMucG9pbnRlclN0YXJ0WCA9IG51bGw7XG4gICAgdGhpcy5zd2lwZUNvbnN1bWVkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXRNZXRyaWNzKHcsIGgpO1xuICAgIHRoaXMucGxheWVyWSA9IHRoaXMubGFuZVlzW3RoaXMucGxheWVyTGFuZV07XG5cbiAgICAvLyBQYXJhbGxheCBiYWNrZ3JvdW5kc1xuICAgIHRoaXMuYmdGYXIgPSB0aGlzLmFkZC50aWxlU3ByaXRlKHcgLyAyLCBoIC8gMiwgdywgaCwgJ25ldXJhbF9iZycpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdNaWQgPSB0aGlzLmFkZC50aWxlU3ByaXRlKHcgLyAyLCBoIC8gMiwgdywgaCwgJ25ldXJhbF9taWQnKS5zZXREZXB0aCgxKS5zZXRBbHBoYSgwLjY4KTtcblxuICAgIC8vIEF4b24gdHJhY2tzICYgbGlnaHRuaW5nIHRyYWlsIGdyYXBoaWNzXG4gICAgdGhpcy5heG9uR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnRyYWlsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIEFkcmVuYWxpbmUgc2NyZWVuIGJvcmRlciBnbG93XG4gICAgdGhpcy5hZHJlbmFsaW5lQm9yZGVyID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3IC0gOCwgaCAtIDgsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDYsIDB4ZmY0ZmQ4LCAwLjg1KVxuICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gU3Bhd24gc3RhZ2UgZW50aXRpZXNcbiAgICB0aGlzLnNwYXduU3RhZ2VFbnRpdGllcygpO1xuICAgIHRoaXMuYnVpbGRUZXJtaW5hbEdhdGUoKTtcblxuICAgIC8vIFBsYXllciBiaW8tZWxlY3RyaWMgc2lnbmFsIHNwYXJrXG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh0aGlzLnBsYXllclNjcmVlblgsIHRoaXMucGxheWVyWSwgJ3NwYXJrX3BsYXllcl9hbmltJylcbiAgICAgIC5zZXREZXB0aCg4KVxuICAgICAgLnNldE9yaWdpbigwLjU0LCAwLjU2KVxuICAgICAgLnNldFNjYWxlKHRoaXMuZ2V0UGxheWVyU2NhbGUoKSk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUucGxheSgnc3BhcmtfemlwJyk7XG5cbiAgICAvLyBNeWVsaW4gU2hpZWxkIGluc3VsYXRpbmcgaGFsbyBhcm91bmQgcGxheWVyXG4gICAgdGhpcy5zaGllbGRSaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUodGhpcy5wbGF5ZXJTY3JlZW5YLCB0aGlzLnBsYXllclksIDQ0LCAweDJlZjJmZiwgMC4xNClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweDgwZmJmZiwgMC45NSlcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gU3luYXB0aWMgQmxvY2sgY2FnZSBvdmVybGF5IG9uIHBsYXllclxuICAgIHRoaXMuYmxvY2tPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMucGxheWVyU2NyZWVuWCwgdGhpcy5wbGF5ZXJZKS5zZXREZXB0aCgxMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgYmxvY2tIZXggPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNDIsIDB4YjgxZDRlLCAwLjI4KS5zZXRTdHJva2VTdHlsZSgzLCAweGZmM2Q3NywgMSk7XG4gICAgY29uc3QgYmxvY2tUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTU2LCAnU1lOQVBUSUMgQkxPQ0shXFxuVEFQIFBVTFNFIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmNmI5ZCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBhMDMxMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5ibG9ja092ZXJsYXkuYWRkKFtibG9ja0hleCwgYmxvY2tUeHRdKTtcblxuICAgIC8vIEhVRCAmIE1vZGFsIGNvbnRhaW5lcnNcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5idWlsZEhVRCh3LCBoKTtcbiAgICB0aGlzLnNob3dTdGFnZVRpcEJhbm5lcih3LCBoKTtcblxuICAgIC8vIEJpbmQgY29udHJvbHNcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc2ltID0gKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oMSAvIDYwKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH07XG4gICAgICB3aW5kb3cuZ2FtZS5wYXVzZSA9ICgpID0+IHtcbiAgICAgICAgdGhpcy5pc1BhdXNlZCA9IHRydWU7XG4gICAgICB9O1xuICAgICAgd2luZG93LmdhbWUucmVzdW1lID0gKCkgPT4ge1xuICAgICAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9O1xuICAgICAgd2luZG93LmdhbWUuc3RhcnRTdGFnZSA9IChpZHg6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBzdGFnZUluZGV4OiBpZHgsIHRvdGFsU2NvcmU6IHRoaXMudG90YWxTY29yZSB9KTtcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXRNZXRyaWNzKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdG9wU2FmZSA9IGggPCA0ODAgPyA3OCA6IDk2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBoIDwgNDgwID8gNTQgOiA2ODtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IGNlbnRlclkgPSB0b3BTYWZlICsgdXNhYmxlSCAqIDAuNTtcbiAgICBjb25zdCBsYW5lR2FwID0gUGhhc2VyLk1hdGguQ2xhbXAodXNhYmxlSCAqIDAuMzEsIDY4LCAxMzgpO1xuICAgIHRoaXMubGFuZVlzID0gW2NlbnRlclkgLSBsYW5lR2FwLCBjZW50ZXJZLCBjZW50ZXJZICsgbGFuZUdhcF07XG4gICAgdGhpcy5wbGF5ZXJTY3JlZW5YID0gUGhhc2VyLk1hdGguQ2xhbXAodyAqIDAuMiwgMTE1LCAyNTApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQbGF5ZXJTY2FsZSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnNjYWxlLmhlaWdodCA8IDQ4MCA/IDAuMjQgOiAwLjMyO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRFbnRpdHlTY2FsZShraW5kOiBFbnRpdHlLaW5kKTogbnVtYmVyIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5zY2FsZS5oZWlnaHQgPCA0ODA7XG4gICAgc3dpdGNoIChraW5kKSB7XG4gICAgICBjYXNlICdteWVsaW4nOlxuICAgICAgICByZXR1cm4gY29tcGFjdCA/IDAuMzYgOiAwLjQ4O1xuICAgICAgY2FzZSAnc3luYXBzZV9nb2xkJzpcbiAgICAgIGNhc2UgJ3N5bmFwc2VfaW5oaWJpdG9yeSc6XG4gICAgICAgIHJldHVybiBjb21wYWN0ID8gMC4yNiA6IDAuMzQ7XG4gICAgICBjYXNlICdpb25fYmxvY2thZGUnOlxuICAgICAgICByZXR1cm4gY29tcGFjdCA/IDAuMjcgOiAwLjM1O1xuICAgICAgY2FzZSAndGVtcGVzdCc6XG4gICAgICBjYXNlICduZXVyb3RveGluJzpcbiAgICAgICAgcmV0dXJuIGNvbXBhY3QgPyAwLjI2IDogMC4zNDtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHJldHVybiBjb21wYWN0ID8gMC4yMSA6IDAuMjc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0YWdlRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzcGVjIG9mIHRoaXMuc3RhZ2UuZW50aXRpZXMpIHtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmxhbmVZc1tzcGVjLmxhbmVdO1xuICAgICAgbGV0IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgICAgIGxldCBwdWxzZUhhbG86IFBoYXNlci5HYW1lT2JqZWN0cy5BcmMgfCB1bmRlZmluZWQ7XG5cbiAgICAgIGlmIChzcGVjLmtpbmQgPT09ICdwb3dlcnVwX2F0cCcgfHwgc3BlYy5raW5kID09PSAncG93ZXJ1cF9zaGllbGQnIHx8IHNwZWMua2luZCA9PT0gJ3Bvd2VydXBfYWRyZW5hbGluZScpIHtcbiAgICAgICAgY29uc3QgZnJhbWUgPSBzcGVjLmtpbmQgPT09ICdwb3dlcnVwX2F0cCcgPyAwIDogc3BlYy5raW5kID09PSAncG93ZXJ1cF9zaGllbGQnID8gMSA6IDI7XG4gICAgICAgIHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgtOTk5LCB5LCAncG93ZXJ1cHNfc2hlZXQnLCBmcmFtZSkuc2V0RGVwdGgoNik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBrZXlNYXA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gICAgICAgICAgbXllbGluOiAnbXllbGluX25vZGUnLFxuICAgICAgICAgIHN5bmFwc2VfZ29sZDogJ3N5bmFwc2VfZ29sZCcsXG4gICAgICAgICAgc3luYXBzZV9pbmhpYml0b3J5OiAnc3luYXBzZV9pbmhpYml0b3J5JyxcbiAgICAgICAgICBpb25fYmxvY2thZGU6ICdoYXphcmRfaW9uX2Jsb2NrYWRlJyxcbiAgICAgICAgICB0ZW1wZXN0OiAnaGF6YXJkX3RlbXBlc3QnLFxuICAgICAgICAgIG5ldXJvdG94aW46ICdoYXphcmRfbmV1cm90b3hpbicsXG4gICAgICAgIH07XG4gICAgICAgIHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKC05OTksIHksIGtleU1hcFtzcGVjLmtpbmRdKS5zZXREZXB0aChzcGVjLmtpbmQgPT09ICdteWVsaW4nID8gNCA6IDYpO1xuICAgICAgfVxuXG4gICAgICBzcHJpdGUuc2V0U2NhbGUodGhpcy5nZXRFbnRpdHlTY2FsZShzcGVjLmtpbmQpKTtcblxuICAgICAgaWYgKHNwZWMua2luZCA9PT0gJ3N5bmFwc2VfZ29sZCcpIHtcbiAgICAgICAgcHVsc2VIYWxvID0gdGhpcy5hZGRcbiAgICAgICAgICAuY2lyY2xlKC05OTksIHksIDQyLCAweGZmZDU0ZiwgMC4xMilcbiAgICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweGZmZTA2NiwgMC44NSlcbiAgICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZW50aXRpZXMucHVzaCh7XG4gICAgICAgIHNwZWMsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgd29ybGRYOiBzcGVjLngsXG4gICAgICAgIGJhc2VMYW5lOiBzcGVjLmxhbmUsXG4gICAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICAgICAgbWlzc2VkQ2hlY2tlZDogZmFsc2UsXG4gICAgICAgIHB1bHNlSGFsbyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUZXJtaW5hbEdhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMudGVybWluYWxHYXRlID0gdGhpcy5hZGQuY29udGFpbmVyKC05OTksIGggKiAwLjUpLnNldERlcHRoKDcpO1xuXG4gICAgY29uc3QgYmVhbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyNiwgaCAqIDAuNzIsIDB4ZmZkOTY2LCAwLjI1KS5zZXRTdHJva2VTdHlsZSgzLCAweGZmZTY4MCwgMC45NSk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWggKiAwLjM0LCB0aGlzLnN0YWdlSW5kZXggPT09IFNUQUdFUy5sZW5ndGggLSAxID8gJ01PVE9SIE5FVVJPTlxcblBVTEwgSEFORCBBV0FZIScgOiAnU1lOQVBUSUMgUkVMQVlcXG5ORVhUIE5FVVJPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTY4MCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MGExYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50ZXJtaW5hbEdhdGUuYWRkKFtiZWFtLCBsYWJlbF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEhVRCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA0ODA7XG4gICAgY29uc3QgdG9wWSA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDU0IDogNjQ7XG4gICAgLy8gTGVhdmUgc2FmZSB0b3AtbGVmdCByb29tIGZvciBob3N0IFBsYXkgbWVudSBvbiBtb2JpbGUvY29tcGFjdCBzY3JlZW5zXG4gICAgY29uc3Qgc2FmZUxlZnQgPSBjb21wYWN0ID8gNTggOiAxNjtcblxuICAgIC8vIDEuIFRPUC1MRUZUOiBTdGFnZSAmIFJlZmxleCBBcmMgUHJvZ3Jlc3NcbiAgICBjb25zdCBsZWZ0VyA9IGNvbXBhY3QgPyAxODYgOiAyMzA7XG4gICAgY29uc3QgbGVmdEJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoc2FmZUxlZnQgKyBsZWZ0VyAvIDIsIHRvcFkgKyBjYXJkSCAvIDIsIGxlZnRXLCBjYXJkSCwgMHgwNjEyMjksIDAuODYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDFmZDhmZiwgMC43NSk7XG4gICAgdGhpcy5zdGFnZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHNhZmVMZWZ0ICsgMTAsIHRvcFkgKyA3LCBgJHt0aGlzLnN0YWdlLmNvZGV9OiAke3RoaXMuc3RhZ2UubmFtZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGZmNmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5wcm9ncmVzc0JhclcgPSBsZWZ0VyAtIDIwO1xuICAgIGNvbnN0IHByb2dCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHNhZmVMZWZ0ICsgMTAsIHRvcFkgKyAoY29tcGFjdCA/IDMxIDogMzYpLCB0aGlzLnByb2dyZXNzQmFyVywgMTAsIDB4MGYyNzQ3LCAxKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMucHJvZ3Jlc3NGaWxsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoc2FmZUxlZnQgKyAxMCwgdG9wWSArIChjb21wYWN0ID8gMzEgOiAzNiksIDQsIDEwLCAweDJlZjJmZiwgMSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICBjb25zdCBwcm9nTGVmdENhcCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChzYWZlTGVmdCArIDEwLCB0b3BZICsgKGNvbXBhY3QgPyA0MCA6IDQ1KSwgJ0hPVCBTVE9WRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZiMDdjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuICAgIGNvbnN0IHByb2dSaWdodENhcCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChzYWZlTGVmdCArIDEwICsgdGhpcy5wcm9ncmVzc0JhclcsIHRvcFkgKyAoY29tcGFjdCA/IDQwIDogNDUpLCAnTU9UT1InLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnIzhmZjZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbbGVmdEJnLCB0aGlzLnN0YWdlTGFiZWwsIHByb2dCZywgdGhpcy5wcm9ncmVzc0ZpbGwsIHByb2dMZWZ0Q2FwLCBwcm9nUmlnaHRDYXBdKTtcblxuICAgIC8vIDIuIFRPUC1DRU5URVI6IEJ1cm4gRGFtYWdlIE1ldGVyICsgTWlsbGlzZWNvbmQgVGltZXJcbiAgICBjb25zdCBjZW50ZXJXID0gY29tcGFjdCA/IDI1NSA6IDMzMDtcbiAgICBjb25zdCBjZW50ZXJYID0gdyAvIDI7XG4gICAgY29uc3QgY2VudGVyQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShjZW50ZXJYLCB0b3BZICsgY2FyZEggLyAyLCBjZW50ZXJXLCBjYXJkSCwgMHgwYTEwMjYsIDAuOSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGZmN2IzZCwgMC44NSk7XG5cbiAgICBjb25zdCBidXJuVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2VudGVyWCAtIGNlbnRlclcgLyAyICsgMTIsIHRvcFkgKyA2LCAnQlVSTiBEQU1BR0UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZiMDdjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy50aW1lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2VudGVyWCArIGNlbnRlclcgLyAyIC0gMTIsIHRvcFkgKyA1LCAnMDAwIG1zJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTY4MCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIHRoaXMuYnVybkJhclcgPSBjZW50ZXJXIC0gNzA7XG4gICAgY29uc3QgYnVybkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY2VudGVyWCAtIGNlbnRlclcgLyAyICsgMTIsIHRvcFkgKyAoY29tcGFjdCA/IDM2IDogNDIpLCB0aGlzLmJ1cm5CYXJXLCAxNCwgMHgyOTExMWIsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMSwgMHhmZjZiM2QsIDAuNTUpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5idXJuRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGNlbnRlclggLSBjZW50ZXJXIC8gMiArIDEyLCB0b3BZICsgKGNvbXBhY3QgPyAzNiA6IDQyKSwgMiwgMTIsIDB4ZmY5ZjM4LCAxKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuYnVyblBjdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2VudGVyWCArIGNlbnRlclcgLyAyIC0gMTIsIHRvcFkgKyAoY29tcGFjdCA/IDM2IDogNDIpLCAnMCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW2NlbnRlckJnLCBidXJuVGl0bGUsIHRoaXMudGltZXJUZXh0LCBidXJuQmcsIHRoaXMuYnVybkZpbGwsIHRoaXMuYnVyblBjdFRleHRdKTtcblxuICAgIC8vIDMuIFRPUC1SSUdIVDogSW1wdWxzZSBFbmVyZ3kgKyBNdXRlL1Jlc3RhcnQgQnV0dG9uc1xuICAgIGNvbnN0IGJ0blNpemUgPSA0NDtcbiAgICBjb25zdCBtdXRlWCA9IHcgLSAxNiAtIGJ0blNpemUgLyAyO1xuICAgIGNvbnN0IHJlc3RhcnRYID0gbXV0ZVggLSBidG5TaXplIC0gODtcbiAgICBjb25zdCBidG5ZID0gdG9wWSArIGNhcmRIIC8gMjtcblxuICAgIGNvbnN0IG11dGVCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKG11dGVYLCBidG5ZLCBidG5TaXplLCBidG5TaXplLCAweDA3MTczMywgMC44OClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4MWZkOGZmLCAwLjgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobXV0ZVgsIGJ0blksIHNvdW5kLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM4ZmY2ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBtdXRlQmcub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgY29uc3QgbSA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgcmVzdGFydEJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUocmVzdGFydFgsIGJ0blksIGJ0blNpemUsIGJ0blNpemUsIDB4MDcxNzMzLCAwLjg4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgxZmQ4ZmYsIDAuOClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgcmVzdGFydFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChyZXN0YXJ0WCwgYnRuWSwgJ1InLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmU2ODAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICByZXN0YXJ0Qmcub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LCB0b3RhbFNjb3JlOiB0aGlzLnRvdGFsU2NvcmUgfSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmVyZ3lDYXJkVyA9IGNvbXBhY3QgPyAxMzIgOiAxNzY7XG4gICAgY29uc3QgZW5lcmd5UmlnaHRFZGdlID0gcmVzdGFydFggLSBidG5TaXplIC8gMiAtIDg7XG4gICAgY29uc3QgZW5lcmd5TGVmdEVkZ2UgPSBlbmVyZ3lSaWdodEVkZ2UgLSBlbmVyZ3lDYXJkVztcbiAgICBjb25zdCBlbmVyZ3lCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGVuZXJneUxlZnRFZGdlICsgZW5lcmd5Q2FyZFcgLyAyLCB0b3BZICsgY2FyZEggLyAyLCBlbmVyZ3lDYXJkVywgY2FyZEgsIDB4MDYxMjI5LCAwLjg2KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgxZmQ4ZmYsIDAuNzUpO1xuICAgIGNvbnN0IGVuZXJneVRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGVuZXJneUxlZnRFZGdlICsgMTAsIHRvcFkgKyA3LCAnSU1QVUxTRSBFTkVSR1knLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjN2VmM2ZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5lbmVyZ3lCYXJXID0gZW5lcmd5Q2FyZFcgLSAyMDtcbiAgICBjb25zdCBlQmFyQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShlbmVyZ3lMZWZ0RWRnZSArIDEwLCB0b3BZICsgKGNvbXBhY3QgPyAzMSA6IDM2KSwgdGhpcy5lbmVyZ3lCYXJXLCAxMSwgMHgwZDI2NDIsIDEpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5lbmVyZ3lGaWxsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoZW5lcmd5TGVmdEVkZ2UgKyAxMCwgdG9wWSArIChjb21wYWN0ID8gMzEgOiAzNiksIHRoaXMuZW5lcmd5QmFyVywgMTEsIDB4MmVmMmZmLCAxKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuc3RhdHVzQmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGVuZXJneUxlZnRFZGdlICsgMTAsIHRvcFkgKyAoY29tcGFjdCA/IDQwIDogNDUpLCAnU0FMVEFUT1JZIFJFQURZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlNjgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIG11dGVCZyxcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQsXG4gICAgICByZXN0YXJ0QmcsXG4gICAgICByZXN0YXJ0VHh0LFxuICAgICAgZW5lcmd5QmcsXG4gICAgICBlbmVyZ3lUaXRsZSxcbiAgICAgIGVCYXJCZyxcbiAgICAgIHRoaXMuZW5lcmd5RmlsbCxcbiAgICAgIHRoaXMuc3RhdHVzQmFkZ2VUZXh0LFxuICAgIF0pO1xuXG4gICAgLy8gNC4gQk9UVE9NLUNFTlRFUjogU3BlZWQsIENoYWluICYgU2NvcmUgc3RyaXBcbiAgICBjb25zdCBib3RZID0gaCAtIChjb21wYWN0ID8gMjIgOiAyOCk7XG4gICAgY29uc3QgYm90VyA9IGNvbXBhY3QgPyAzNDAgOiA0MzA7XG4gICAgY29uc3QgYm90QmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3IC8gMiwgYm90WSwgYm90VywgY29tcGFjdCA/IDMyIDogMzYsIDB4MDYxMjI5LCAwLjg0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgxYTZhOWMsIDAuOCk7XG5cbiAgICB0aGlzLnNwZWVkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiAtIGJvdFcgLyAyICsgMTQsIGJvdFksICc4NSBtL3MnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNmZmNmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmNoYWluVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgYm90WSwgJ0NIQUlOIHgwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiArIGJvdFcgLyAyIC0gMTQsIGJvdFksIGBTQ09SRSAke3RoaXMudG90YWxTY29yZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW2JvdEJnLCB0aGlzLnNwZWVkVGV4dCwgdGhpcy5jaGFpblRleHQsIHRoaXMuc2NvcmVUZXh0XSk7XG5cbiAgICAvLyA1LiBCT1RUT00tUklHSFQ6IFNsZWVrIGRpZWdldGljIFBVTFNFIC8gREFTSCBidXR0b24gKGFsd2F5cyBhY2Nlc3NpYmxlIG9uIHRvdWNoICYgbW91c2UpXG4gICAgY29uc3QgcHVsc2VSID0gY29tcGFjdCA/IDMyIDogMzY7XG4gICAgY29uc3QgcHVsc2VYID0gdyAtIDIwIC0gcHVsc2VSO1xuICAgIGNvbnN0IHB1bHNlWSA9IGggLSAxOCAtIHB1bHNlUjtcbiAgICB0aGlzLnB1bHNlQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHB1bHNlWCwgcHVsc2VZKTtcbiAgICB0aGlzLnB1bHNlQnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZSgwLCAwLCBwdWxzZVIsIDB4MGEyZTU0LCAwLjg4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4MmVmMmZmLCAwLjk1KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBwdWxzZVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUFVMU0UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wdWxzZUJ0bkJnLm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcC5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIHRoaXMudHJpZ2dlclB1bHNlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5wdWxzZUJ0bkNvbnRhaW5lci5hZGQoW3RoaXMucHVsc2VCdG5CZywgcHVsc2VUeHRdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5wdWxzZUJ0bkNvbnRhaW5lcik7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dTdGFnZVRpcEJhbm5lcih3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwO1xuICAgIGNvbnN0IGJhbm5lclkgPSBjb21wYWN0ID8gODQgOiAxMDQ7XG4gICAgY29uc3QgYmFubmVyVyA9IE1hdGgubWluKHcgLSA0MCwgNjIwKTtcbiAgICB0aGlzLnRpcEJhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih3IC8gMiwgYmFubmVyWSkuc2V0RGVwdGgoMjIpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgYmFubmVyVywgMzQsIDB4MDcxYjM4LCAwLjkpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGZmZDk2NiwgMC44NSk7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRoaXMuc3RhZ2UuYmlvVGlwLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmMmIyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50aXBCYW5uZXIuYWRkKFtiZywgdHh0XSk7XG4gICAgdGhpcy50aXBCYW5uZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMudGlwQmFubmVyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkZWxheTogMzIwMCxcbiAgICAgIGR1cmF0aW9uOiA2MDAsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudGlwQmFubmVyPy5kZXN0cm95KCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBrYj8ub24oJ2tleWRvd24tVVAnLCAoKSA9PiB0aGlzLnNoaWZ0TGFuZSgtMSkpO1xuICAgIGtiPy5vbigna2V5ZG93bi1XJywgKCkgPT4gdGhpcy5zaGlmdExhbmUoLTEpKTtcbiAgICBrYj8ub24oJ2tleWRvd24tRE9XTicsICgpID0+IHRoaXMuc2hpZnRMYW5lKDEpKTtcbiAgICBrYj8ub24oJ2tleWRvd24tUycsICgpID0+IHRoaXMuc2hpZnRMYW5lKDEpKTtcbiAgICBrYj8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLmhhbmRsZVByaW1hcnlBY3Rpb24oKSk7XG4gICAga2I/Lm9uKCdrZXlkb3duLVJJR0hUJywgKCkgPT4gdGhpcy5oYW5kbGVQcmltYXJ5QWN0aW9uKCkpO1xuICAgIGtiPy5vbigna2V5ZG93bi1EJywgKCkgPT4gdGhpcy5oYW5kbGVQcmltYXJ5QWN0aW9uKCkpO1xuICAgIGtiPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuaGFuZGxlUHJpbWFyeUFjdGlvbigpKTtcbiAgICBrYj8ub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIGNvbnN0IG0gPSBzb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0Py5zZXRUZXh0KG0gPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgfSk7XG4gICAga2I/Lm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBzdGFnZUluZGV4OiB0aGlzLnN0YWdlSW5kZXgsIHRvdGFsU2NvcmU6IHRoaXMudG90YWxTY29yZSB9KTtcbiAgICB9KTtcblxuICAgIC8vIFRvdWNoICYgcG9pbnRlciBjb250cm9sczogc3dpcGUgdXAvZG93biBvciB0YXAgbGFuZSBkaXJlY3RseTsgcmlnaHQtc2lkZSB0YXAgPSBQdWxzZVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIC8vIElnbm9yZSB0YXBzIG9uIHRvcCBIVUQgc3RyaXBcbiAgICAgIGlmIChwb2ludGVyLnkgPCA3NikgcmV0dXJuO1xuXG4gICAgICAvLyBJZiBzeW5hcHRpYyBibG9jayBpcyBhY3RpdmUsIGFueSB0YXAgaW1tZWRpYXRlbHkgc2hhdHRlcnMgaXQhXG4gICAgICBpZiAodGhpcy5ibG9ja2VkKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclB1bHNlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgdGhpcy5wb2ludGVyU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5zd2lwZUNvbnN1bWVkID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCAhcG9pbnRlci5pc0Rvd24gfHwgdGhpcy5wb2ludGVyU3RhcnRZID09PSBudWxsIHx8IHRoaXMuc3dpcGVDb25zdW1lZCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMucG9pbnRlclN0YXJ0WTtcbiAgICAgIGlmIChNYXRoLmFicyhkeSkgPj0gMjgpIHtcbiAgICAgICAgdGhpcy5zd2lwZUNvbnN1bWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zaGlmdExhbmUoZHkgPCAwID8gLTEgOiAxKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBvaW50ZXJTdGFydFkgPT09IG51bGwgfHwgdGhpcy5wb2ludGVyU3RhcnRYID09PSBudWxsKSB7XG4gICAgICAgIHRoaXMucG9pbnRlclN0YXJ0WCA9IG51bGw7XG4gICAgICAgIHRoaXMucG9pbnRlclN0YXJ0WSA9IG51bGw7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5zd2lwZUNvbnN1bWVkICYmIHBvaW50ZXIueSA+PSA3Nikge1xuICAgICAgICAvLyBRdWljayB0YXA6IHJpZ2h0IDQwJSBwdWxzZXMsIGxlZnQgNjAlIGp1bXBzIHRvIHRhcHBlZCBsYW5lIChvciBwdWxzZXMgaWYgdGFwcGluZyBjdXJyZW50IGxhbmUpXG4gICAgICAgIGlmIChwb2ludGVyLnggPj0gdGhpcy5zY2FsZS53aWR0aCAqIDAuNikge1xuICAgICAgICAgIHRoaXMudHJpZ2dlclB1bHNlKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0TGFuZSA9IHRoaXMuY2xvc2VzdExhbmVGb3JZKHBvaW50ZXIueSk7XG4gICAgICAgICAgaWYgKHRhcmdldExhbmUgIT09IHRoaXMucGxheWVyTGFuZSkge1xuICAgICAgICAgICAgdGhpcy5zZXRMYW5lKHRhcmdldExhbmUpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJQdWxzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5wb2ludGVyU3RhcnRYID0gbnVsbDtcbiAgICAgIHRoaXMucG9pbnRlclN0YXJ0WSA9IG51bGw7XG4gICAgICB0aGlzLnN3aXBlQ29uc3VtZWQgPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2VzdExhbmVGb3JZKHk6IG51bWJlcik6IDAgfCAxIHwgMiB7XG4gICAgbGV0IGJlc3Q6IDAgfCAxIHwgMiA9IDE7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChsZXQgaSA9IDAgYXMgMCB8IDEgfCAyOyBpIDw9IDI7IGkgPSAoaSArIDEpIGFzIDAgfCAxIHwgMikge1xuICAgICAgY29uc3QgZCA9IE1hdGguYWJzKHkgLSB0aGlzLmxhbmVZc1tpXSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IGk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQcmltYXJ5QWN0aW9uKCk6IHZvaWQge1xuICAgIHNvdW5kLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnRyaWdnZXJQdWxzZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3N0YWdlY2xlYXInKSB7XG4gICAgICB0aGlzLmFkdmFuY2VUb05leHRTdGFnZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LCB0b3RhbFNjb3JlOiB0aGlzLnRvdGFsU2NvcmUgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IHN0YWdlSW5kZXg6IDAsIHRvdGFsU2NvcmU6IDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaGlmdExhbmUoZGVsdGE6IC0xIHwgMSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllckxhbmUgKyBkZWx0YSwgMCwgMikgYXMgMCB8IDEgfCAyO1xuICAgIHRoaXMuc2V0TGFuZShuZXh0KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0TGFuZSh0YXJnZXRMYW5lOiAwIHwgMSB8IDIpOiB2b2lkIHtcbiAgICBpZiAodGFyZ2V0TGFuZSA9PT0gdGhpcy5wbGF5ZXJMYW5lKSByZXR1cm47XG4gICAgdGhpcy5wbGF5ZXJMYW5lID0gdGFyZ2V0TGFuZTtcbiAgICBzb3VuZC5wbGF5U2Z4KCd6YXAnLCB7IHZvbHVtZTogMC41NSwgcmF0ZTogMC45NSArIHRhcmdldExhbmUgKiAwLjA4IH0pO1xuICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KHRoaXMucGxheWVyU2NyZWVuWCwgdGhpcy5wbGF5ZXJZLCAweDNiZjVmZiwgOCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJQdWxzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNQYXVzZWQpIHJldHVybjtcblxuICAgIC8vIDEuIENsZWFyaW5nIGEgU3luYXB0aWMgQmxvY2sgcmVxdWlyZXMgYW4gZXh0cmEgdGFwL3B1bHNlIVxuICAgIGlmICh0aGlzLmJsb2NrZWQpIHtcbiAgICAgIHRoaXMuYmxvY2tlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5ibG9ja1RpbWVyID0gMDtcbiAgICAgIHRoaXMuYmxvY2tPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5zcGVlZCA9IE1hdGgubWF4KHRoaXMuc3BlZWQsIHRoaXMuc3RhZ2UuYmFzZVNwZWVkICogMC45NSk7XG4gICAgICB0aGlzLmludnVsblRpbWUgPSAwLjQ1O1xuICAgICAgc291bmQucGxheVNmeCgnYmxvY2tCcmVhaycsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZSh0aGlzLnBsYXllclNjcmVlblgsIHRoaXMucGxheWVyWSwgMHgzYmY1ZmYsIDc4KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KHRoaXMucGxheWVyU2NyZWVuWCwgdGhpcy5wbGF5ZXJZLCAweDgwZmJmZiwgMTQpO1xuICAgICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy5wbGF5ZXJTY3JlZW5YLCB0aGlzLnBsYXllclkgLSAzNCwgJ0JMT0NLIENMRUFSRUQhJywgJyM2ZmY2ZmYnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wdWxzZUNvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5wdWxzZVdpbmRvdyA9IDAuMjg7XG4gICAgdGhpcy5wdWxzZUNvb2xkb3duID0gMC4yNDtcbiAgICB0aGlzLm5ldXJvdG94aW5TbG93ID0gMDsgLy8gUHVsc2luZyBicmVha3MgZnJlZSBmcm9tIG5ldXJvdG94aW4gZHJhZyFcblxuICAgIHNvdW5kLnBsYXlTZngoJ3B1bHNlJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wNSB9KTtcbiAgICB0aGlzLnNwYXduU2hvY2t3YXZlKHRoaXMucGxheWVyU2NyZWVuWCwgdGhpcy5wbGF5ZXJZLCAweDM2ZWZmZiwgNjYpO1xuICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KHRoaXMucGxheWVyU2NyZWVuWCwgdGhpcy5wbGF5ZXJZLCAweDdkZjhmZiwgMTApO1xuXG4gICAgLy8gVmlzdWFsIGJ1dHRvbiBwb3BcbiAgICBpZiAodGhpcy5wdWxzZUJ0bkJnKSB7XG4gICAgICB0aGlzLnB1bHNlQnRuQmcuc2V0RmlsbFN0eWxlKDB4MmVmMmZmLCAwLjk1KTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxMjAsICgpID0+IHtcbiAgICAgICAgdGhpcy5wdWxzZUJ0bkJnPy5zZXRGaWxsU3R5bGUoMHgwYTJlNTQsIDAuODgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSW1tZWRpYXRlbHkgY2hlY2sgbmVhcmJ5IEdvbGQgU3luYXBzZXMgb3IgSW9uIEJsb2NrYWRlcyBpbiBmcm9udCBvZiBwbGF5ZXJcbiAgICB0aGlzLnJlc29sdmVQdWxzZUludGVyYWN0aW9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlUHVsc2VJbnRlcmFjdGlvbnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBlbnQgb2YgdGhpcy5lbnRpdGllcykge1xuICAgICAgaWYgKGVudC5yZXNvbHZlZCkgY29udGludWU7XG4gICAgICBjb25zdCBkeCA9IGVudC53b3JsZFggLSB0aGlzLndvcmxkRGlzdDtcbiAgICAgIGNvbnN0IG9uTGFuZSA9IE1hdGgucm91bmQoZW50LmJhc2VMYW5lKSA9PT0gdGhpcy5wbGF5ZXJMYW5lO1xuICAgICAgaWYgKCFvbkxhbmUpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoZW50LnNwZWMua2luZCA9PT0gJ3N5bmFwc2VfZ29sZCcgJiYgZHggPiAtNTUgJiYgZHggPCAxMjUpIHtcbiAgICAgICAgdGhpcy5maXJlR29sZFN5bmFwc2UoZW50LCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZW50LnNwZWMua2luZCA9PT0gJ2lvbl9ibG9ja2FkZScgJiYgZHggPiAtNDAgJiYgZHggPCAxMjApIHtcbiAgICAgICAgZW50LnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgICAgZW50LnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5zcGVlZCA9IE1hdGgubWluKHRoaXMuc3RhZ2UubWF4U3BlZWQsIHRoaXMuc3BlZWQgKyA1NSk7XG4gICAgICAgIHRoaXMuc3RhZ2VTY29yZSArPSAxODA7XG4gICAgICAgIHNvdW5kLnBsYXlTZngoJ2Jsb2NrQnJlYWsnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgICB0aGlzLnNwYXduU2hvY2t3YXZlKHRoaXMucGxheWVyU2NyZWVuWCArIGR4LCB0aGlzLmxhbmVZc1t0aGlzLnBsYXllckxhbmVdLCAweGZmYjM0NywgODYpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdCh0aGlzLnBsYXllclNjcmVlblggKyBkeCwgdGhpcy5sYW5lWXNbdGhpcy5wbGF5ZXJMYW5lXSwgMHhmZmQ5NjYsIDE2KTtcbiAgICAgICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy5wbGF5ZXJTY3JlZW5YICsgMjAsIHRoaXMucGxheWVyWSAtIDM2LCAnSU9OIEJSRUFDSCEgKzE4MCcsICcjZmZkOTY2Jyk7XG4gICAgICB9IGVsc2UgaWYgKGVudC5zcGVjLmtpbmQgPT09ICdteWVsaW4nICYmIGR4ID4gLTUwICYmIGR4IDwgMTEwKSB7XG4gICAgICAgIHRoaXMuaGl0TXllbGluTm9kZShlbnQsIHRydWUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCB8fCB0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgZ3AgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdXAgPSAoZ3AuYnV0dG9uc1sxMl0/LnByZXNzZWQgPz8gZmFsc2UpIHx8IChncC5heGVzWzFdID8/IDApIDwgLTAuNTtcbiAgICBjb25zdCBkb3duID0gKGdwLmJ1dHRvbnNbMTNdPy5wcmVzc2VkID8/IGZhbHNlKSB8fCAoZ3AuYXhlc1sxXSA/PyAwKSA+IDAuNTtcbiAgICBjb25zdCBwdWxzZSA9IChncC5idXR0b25zWzBdPy5wcmVzc2VkID8/IGZhbHNlKSB8fCAoZ3AuYnV0dG9uc1sxXT8ucHJlc3NlZCA/PyBmYWxzZSkgfHwgKGdwLmJ1dHRvbnNbN10/LnByZXNzZWQgPz8gZmFsc2UpO1xuXG4gICAgaWYgKHVwICYmICF0aGlzLmdhbWVwYWRQcmV2VXApIHRoaXMuc2hpZnRMYW5lKC0xKTtcbiAgICBpZiAoZG93biAmJiAhdGhpcy5nYW1lcGFkUHJldkRvd24pIHRoaXMuc2hpZnRMYW5lKDEpO1xuICAgIGlmIChwdWxzZSAmJiAhdGhpcy5nYW1lcGFkUHJldlB1bHNlKSB0aGlzLmhhbmRsZVByaW1hcnlBY3Rpb24oKTtcblxuICAgIHRoaXMuZ2FtZXBhZFByZXZVcCA9IHVwO1xuICAgIHRoaXMuZ2FtZXBhZFByZXZEb3duID0gZG93bjtcbiAgICB0aGlzLmdhbWVwYWRQcmV2UHVsc2UgPSBwdWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICB0aGlzLnB1bHNlV2luZG93ID0gTWF0aC5tYXgoMCwgdGhpcy5wdWxzZVdpbmRvdyAtIGR0KTtcbiAgICB0aGlzLnB1bHNlQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnB1bHNlQ29vbGRvd24gLSBkdCk7XG4gICAgdGhpcy5pbnZ1bG5UaW1lID0gTWF0aC5tYXgoMCwgdGhpcy5pbnZ1bG5UaW1lIC0gZHQpO1xuICAgIHRoaXMubmV1cm90b3hpblNsb3cgPSBNYXRoLm1heCgwLCB0aGlzLm5ldXJvdG94aW5TbG93IC0gZHQpO1xuXG4gICAgY29uc3QgYWRyZW5hbGluZUFjdGl2ZSA9IHRoaXMuYWRyZW5hbGluZVRpbWUgPiAwO1xuICAgIGlmIChhZHJlbmFsaW5lQWN0aXZlKSB7XG4gICAgICB0aGlzLmFkcmVuYWxpbmVUaW1lID0gTWF0aC5tYXgoMCwgdGhpcy5hZHJlbmFsaW5lVGltZSAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBSZWFjdGlvbiB0aW1lIGluIG1pbGxpc2Vjb25kcyAoc2NhbGVkIHRvIHJlYWxpc3RpYyBzcGluYWwgcmVmbGV4IH4yNS0xODBtcyByYW5nZSlcbiAgICBjb25zdCBtc1NjYWxlID0gYWRyZW5hbGluZUFjdGl2ZSA/IDE0IDogMjQ7XG4gICAgdGhpcy5yZWFjdGlvbk1zICs9IGR0ICogbXNTY2FsZTtcblxuICAgIC8vIEVmZmVjdGl2ZSBmb3J3YXJkIHNwZWVkXG4gICAgbGV0IHRhcmdldFNwZWVkID0gdGhpcy5zdGFnZS5iYXNlU3BlZWQgKyB0aGlzLmNoYWluICogMjg7XG4gICAgdGFyZ2V0U3BlZWQgPSBNYXRoLm1pbih0YXJnZXRTcGVlZCwgdGhpcy5zdGFnZS5tYXhTcGVlZCk7XG5cbiAgICBpZiAodGhpcy5ibG9ja2VkKSB7XG4gICAgICB0aGlzLmJsb2NrVGltZXIgKz0gZHQ7XG4gICAgICB0aGlzLnNwZWVkID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc3BlZWQsIDQ1LCBNYXRoLm1pbigxLCBkdCAqIDEyKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm5ldXJvdG94aW5TbG93ID4gMCkge1xuICAgICAgdGhpcy5zcGVlZCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnNwZWVkLCB0aGlzLnN0YWdlLmJhc2VTcGVlZCAqIDAuNDIsIE1hdGgubWluKDEsIGR0ICogOCkpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wdWxzZVdpbmRvdyA+IDApIHtcbiAgICAgIHRoaXMuc3BlZWQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5zcGVlZCwgTWF0aC5taW4odGhpcy5zdGFnZS5tYXhTcGVlZCArIDkwLCB0YXJnZXRTcGVlZCArIDk1KSwgTWF0aC5taW4oMSwgZHQgKiAxMCkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwZWVkID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc3BlZWQsIHRhcmdldFNwZWVkLCBNYXRoLm1pbigxLCBkdCAqIDMuNSkpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgYWxvbmcgYXhvblxuICAgIHRoaXMud29ybGREaXN0ICs9IHRoaXMuc3BlZWQgKiBkdDtcblxuICAgIC8vIFNtb290aCB2ZXJ0aWNhbCBsYW5lIGludGVycG9sYXRpb25cbiAgICBjb25zdCB0YXJnZXRZID0gdGhpcy5sYW5lWXNbdGhpcy5wbGF5ZXJMYW5lXTtcbiAgICB0aGlzLnBsYXllclkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5wbGF5ZXJZLCB0YXJnZXRZLCBNYXRoLm1pbigxLCBkdCAqIDE4KSk7XG5cbiAgICAvLyBCdXJuIGRhbWFnZSByaXNlcyBmYXN0ZXIgd2hlbiBzbG93IG9yIGJsb2NrZWQ7IHNsb3dlZCBieSBBZHJlbmFsaW5lIFdhdmVcbiAgICBjb25zdCBzbG93RmFjdG9yID0gdGhpcy5ibG9ja2VkID8gMi4xIDogdGhpcy5uZXVyb3RveGluU2xvdyA+IDAgPyAxLjU1IDogdGhpcy5zcGVlZCA8IHRoaXMuc3RhZ2UuYmFzZVNwZWVkICogMC45ID8gMS4zIDogMC44NTtcbiAgICBjb25zdCBhZHJlbmFsaW5lQnVybk11bHQgPSBhZHJlbmFsaW5lQWN0aXZlID8gMC4zNSA6IDEuMDtcbiAgICB0aGlzLmJ1cm5EYW1hZ2UgPSBNYXRoLm1pbigxMDAsIHRoaXMuYnVybkRhbWFnZSArIHRoaXMuc3RhZ2UuYnVyblJhdGVQZXJTZWMgKiBzbG93RmFjdG9yICogYWRyZW5hbGluZUJ1cm5NdWx0ICogZHQpO1xuXG4gICAgLy8gUGFzc2l2ZSBlbmVyZ3kgZHJhaW4gKGZhc3RlciBpbiBuZXVyb3RveGluIG9yIHdoaWxlIGJsb2NrZWQpXG4gICAgY29uc3QgZURyYWluTXVsdCA9IHRoaXMubmV1cm90b3hpblNsb3cgPiAwID8gMi42IDogdGhpcy5ibG9ja2VkID8gMS44IDogMS4wO1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSB0aGlzLnN0YWdlLmVuZXJneURyYWluUGVyU2VjICogZURyYWluTXVsdCAqIGR0KTtcblxuICAgIC8vIENoZWNrIGVudGl0eSBpbnRlcmFjdGlvbnNcbiAgICB0aGlzLnVwZGF0ZUVudGl0aWVzKGR0LCBhZHJlbmFsaW5lQWN0aXZlKTtcblxuICAgIC8vIFVwZGF0ZSB2aXN1YWxzXG4gICAgdGhpcy51cGRhdGVWaXN1YWxzKGR0LCBhZHJlbmFsaW5lQWN0aXZlKTtcblxuICAgIC8vIENoZWNrIGZhaWx1cmUgY29uZGl0aW9uc1xuICAgIGlmICh0aGlzLmJ1cm5EYW1hZ2UgPj0gMTAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignQlVSTiBEQU1BR0UgUkVBQ0hFRCAxMDAlISBUb28gc2xvdyB0byBwdWxsIGhhbmQgYXdheS4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuZW5lcmd5IDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdJTVBVTFNFIEZJWlpMRUQgT1VUISBBY3Rpb24gcG90ZW50aWFsIGxvc3QgZW5lcmd5LicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHN0YWdlIGNvbXBsZXRpb25cbiAgICBpZiAodGhpcy53b3JsZERpc3QgPj0gdGhpcy5zdGFnZS5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHJpZ2dlclN0YWdlQ29tcGxldGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVudGl0aWVzKGR0OiBudW1iZXIsIGFkcmVuYWxpbmVBY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBvc2NTcGVlZCA9IGFkcmVuYWxpbmVBY3RpdmUgPyAxLjEgOiAyLjY7XG5cbiAgICBmb3IgKGNvbnN0IGVudCBvZiB0aGlzLmVudGl0aWVzKSB7XG4gICAgICBjb25zdCBzY3JlZW5YID0gdGhpcy5wbGF5ZXJTY3JlZW5YICsgKGVudC53b3JsZFggLSB0aGlzLndvcmxkRGlzdCk7XG5cbiAgICAgIC8vIE9zY2lsbGF0aW5nIHRlbXBlc3Qgc3Bpa2VzIGluIGxhdGVyIHN0YWdlc1xuICAgICAgbGV0IGxhbmVZID0gdGhpcy5sYW5lWXNbZW50LmJhc2VMYW5lXTtcbiAgICAgIGlmIChlbnQuc3BlYy5vc2NpbGxhdGUgJiYgIWVudC5yZXNvbHZlZCkge1xuICAgICAgICBjb25zdCB3YXZlID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogb3NjU3BlZWQgKyBlbnQuc3BlYy5pZCk7XG4gICAgICAgIGNvbnN0IG9mZnNldCA9IHdhdmUgKiAoKHRoaXMubGFuZVlzWzFdIC0gdGhpcy5sYW5lWXNbMF0pICogMC40Mik7XG4gICAgICAgIGxhbmVZICs9IG9mZnNldDtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdmlzaWJsZSA9ICFlbnQucmVzb2x2ZWQgJiYgc2NyZWVuWCA+IC0xMjAgJiYgc2NyZWVuWCA8IHRoaXMuc2NhbGUud2lkdGggKyAxNDA7XG4gICAgICBlbnQuc3ByaXRlLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgICBpZiAodmlzaWJsZSkge1xuICAgICAgICBlbnQuc3ByaXRlLnNldFBvc2l0aW9uKHNjcmVlblgsIGxhbmVZKTtcbiAgICAgICAgaWYgKGVudC5zcGVjLmtpbmQgPT09ICd0ZW1wZXN0Jykge1xuICAgICAgICAgIGVudC5zcHJpdGUuYW5nbGUgKz0gKGFkcmVuYWxpbmVBY3RpdmUgPyA3NSA6IDE5NSkgKiBkdDtcbiAgICAgICAgfSBlbHNlIGlmIChlbnQuc3BlYy5raW5kID09PSAnbmV1cm90b3hpbicpIHtcbiAgICAgICAgICBlbnQuc3ByaXRlLmFuZ2xlIC09IChhZHJlbmFsaW5lQWN0aXZlID8gMjUgOiA2NSkgKiBkdDtcbiAgICAgICAgfSBlbHNlIGlmIChcbiAgICAgICAgICBlbnQuc3BlYy5raW5kID09PSAncG93ZXJ1cF9hdHAnIHx8XG4gICAgICAgICAgZW50LnNwZWMua2luZCA9PT0gJ3Bvd2VydXBfc2hpZWxkJyB8fFxuICAgICAgICAgIGVudC5zcGVjLmtpbmQgPT09ICdwb3dlcnVwX2FkcmVuYWxpbmUnXG4gICAgICAgICkge1xuICAgICAgICAgIGVudC5zcHJpdGUueSA9IGxhbmVZICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNSArIGVudC5zcGVjLmlkKSAqIDY7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGVudC5wdWxzZUhhbG8pIHtcbiAgICAgICAgZW50LnB1bHNlSGFsby5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgICAgICBpZiAodmlzaWJsZSkge1xuICAgICAgICAgIGNvbnN0IHMgPSAxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNyArIGVudC5zcGVjLmlkKSAqIDAuMTQ7XG4gICAgICAgICAgZW50LnB1bHNlSGFsby5zZXRQb3NpdGlvbihzY3JlZW5YLCBsYW5lWSkuc2V0U2NhbGUocyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGVudC5yZXNvbHZlZCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGR4ID0gZW50LndvcmxkWCAtIHRoaXMud29ybGREaXN0O1xuICAgICAgY29uc3QgZHkgPSBNYXRoLmFicyh0aGlzLnBsYXllclkgLSBsYW5lWSk7XG4gICAgICBjb25zdCBoaXRZID0gZHkgPCA0NDtcblxuICAgICAgLy8gQ29sbGlzaW9uIGNoZWNrc1xuICAgICAgaWYgKE1hdGguYWJzKGR4KSA8IDQyICYmIGhpdFkpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVFbnRpdHlDb2xsaXNpb24oZW50LCBzY3JlZW5YLCBsYW5lWSk7XG4gICAgICB9IGVsc2UgaWYgKCFlbnQubWlzc2VkQ2hlY2tlZCAmJiBkeCA8IC01NSkge1xuICAgICAgICBlbnQubWlzc2VkQ2hlY2tlZCA9IHRydWU7XG4gICAgICAgIC8vIE1pc3NpbmcgYSBteWVsaW4gbm9kZSBicmVha3MgY2hhaW4gYW5kIGFwcGxpZXMgYSBnZW50bGUgc3BlZWQvZW5lcmd5IHBlbmFsdHlcbiAgICAgICAgaWYgKGVudC5zcGVjLmtpbmQgPT09ICdteWVsaW4nICYmIHRoaXMuY2hhaW4gPiAwKSB7XG4gICAgICAgICAgdGhpcy5jaGFpbiA9IE1hdGgubWF4KDAsIHRoaXMuY2hhaW4gLSAxKTtcbiAgICAgICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gMy41KTtcbiAgICAgICAgICB0aGlzLmJ1cm5EYW1hZ2UgPSBNYXRoLm1pbigxMDAsIHRoaXMuYnVybkRhbWFnZSArIDIuMik7XG4gICAgICAgICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy5wbGF5ZXJTY3JlZW5YLCB0aGlzLnBsYXllclkgLSA0MCwgJ01JU1NFRCBOT0RFIScsICcjZmY5ZjY2Jyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUVudGl0eUNvbGxpc2lvbihlbnQ6IEFjdGl2ZUVudGl0eSwgc3g6IG51bWJlciwgc3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGtpbmQgPSBlbnQuc3BlYy5raW5kO1xuXG4gICAgaWYgKGtpbmQgPT09ICdteWVsaW4nKSB7XG4gICAgICB0aGlzLmhpdE15ZWxpbk5vZGUoZW50LCB0aGlzLnB1bHNlV2luZG93ID4gMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGtpbmQgPT09ICdzeW5hcHNlX2dvbGQnKSB7XG4gICAgICB0aGlzLmZpcmVHb2xkU3luYXBzZShlbnQsIHRoaXMucHVsc2VXaW5kb3cgPiAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoa2luZCA9PT0gJ3Bvd2VydXBfYXRwJykge1xuICAgICAgZW50LnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIGVudC5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWluKDEwMCwgdGhpcy5lbmVyZ3kgKyAzOCk7XG4gICAgICB0aGlzLnNwZWVkID0gTWF0aC5taW4odGhpcy5zdGFnZS5tYXhTcGVlZCArIDYwLCB0aGlzLnNwZWVkICsgMTEwKTtcbiAgICAgIHRoaXMubmV1cm90b3hpblNsb3cgPSAwO1xuICAgICAgdGhpcy5zdGFnZVNjb3JlICs9IDIyMDtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3Bvd2VydXAnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZShzeCwgc3ksIDB4ZmZkOTY2LCA4NCk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChzeCwgc3ksIDB4ZmZlNjgwLCAxNik7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dChzeCwgc3kgLSAzNCwgJ0FUUCBTVVJHRSEgK0VORVJHWScsICcjZmZlNjgwJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGtpbmQgPT09ICdwb3dlcnVwX3NoaWVsZCcpIHtcbiAgICAgIGVudC5yZXNvbHZlZCA9IHRydWU7XG4gICAgICBlbnQuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5zaGllbGRlZCA9IHRydWU7XG4gICAgICB0aGlzLnN0YWdlU2NvcmUgKz0gMjAwO1xuICAgICAgc291bmQucGxheVNmeCgncG93ZXJ1cCcsIHsgdm9sdW1lOiAwLjgsIHJhdGU6IDEuMDggfSk7XG4gICAgICB0aGlzLnNwYXduU2hvY2t3YXZlKHN4LCBzeSwgMHg0ZGY1ZmYsIDgwKTtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHN4LCBzeSAtIDM0LCAnTVlFTElOIFNISUVMRCEnLCAnIzdmZjhmZicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChraW5kID09PSAncG93ZXJ1cF9hZHJlbmFsaW5lJykge1xuICAgICAgZW50LnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIGVudC5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmFkcmVuYWxpbmVUaW1lID0gNS4wO1xuICAgICAgdGhpcy5zdGFnZVNjb3JlICs9IDI0MDtcbiAgICAgIHNvdW5kLnBsYXlTZngoJ3Bvd2VydXAnLCB7IHZvbHVtZTogMC44NSwgcmF0ZTogMS4xOCB9KTtcbiAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUoc3gsIHN5LCAweGZmNWNlMSwgMTQwKTtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHN4LCBzeSAtIDM0LCAnQURSRU5BTElORSBXQVZFIScsICcjZmY4NWVhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gSGF6YXJkb3VzIGNvbGxpc2lvbnNcbiAgICBpZiAodGhpcy5pbnZ1bG5UaW1lID4gMCkgcmV0dXJuO1xuXG4gICAgaWYgKGtpbmQgPT09ICdpb25fYmxvY2thZGUnKSB7XG4gICAgICBpZiAodGhpcy5wdWxzZVdpbmRvdyA+IDApIHtcbiAgICAgICAgZW50LnJlc29sdmVkID0gdHJ1ZTtcbiAgICAgICAgZW50LnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5zdGFnZVNjb3JlICs9IDE4MDtcbiAgICAgICAgc291bmQucGxheVNmeCgnYmxvY2tCcmVhaycsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUoc3gsIHN5LCAweGZmYjM0NywgODIpO1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChzeCwgc3kgLSAzNiwgJ0lPTiBCUkVBQ0ghJywgJyNmZmQ5NjYnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuY29uc3VtZVNoaWVsZChzeCwgc3kpKSB7XG4gICAgICAgIGVudC5yZXNvbHZlZCA9IHRydWU7XG4gICAgICAgIGVudC5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGVudC5yZXNvbHZlZCA9IHRydWU7XG4gICAgICBlbnQuc3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5hcHBseU1pc3Rha2VQZW5hbHR5KCdJT04gQkxPQ0tBREUhJywgOS41LCAxNiwgdHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGtpbmQgPT09ICdzeW5hcHNlX2luaGliaXRvcnknKSB7XG4gICAgICBlbnQucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgZW50LnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGlmICh0aGlzLmNvbnN1bWVTaGllbGQoc3gsIHN5KSkgcmV0dXJuO1xuICAgICAgdGhpcy5hcHBseU1pc3Rha2VQZW5hbHR5KCdJTkhJQklUT1JZIFNZTkFQU0UhJywgMTEsIDE4LCB0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoa2luZCA9PT0gJ3RlbXBlc3QnKSB7XG4gICAgICBlbnQucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgZW50LnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGlmICh0aGlzLmNvbnN1bWVTaGllbGQoc3gsIHN5KSkgcmV0dXJuO1xuICAgICAgLy8gUHVzaCBzaWduYWwgdmlvbGVudGx5IG9mZiBjb3Vyc2UgaW50byBhbiBhZGphY2VudCBsYW5lIVxuICAgICAgY29uc3QgcHVzaERpciA9IHRoaXMucGxheWVyTGFuZSA9PT0gMCA/IDEgOiB0aGlzLnBsYXllckxhbmUgPT09IDIgPyAtMSA6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAtMSA6IDE7XG4gICAgICB0aGlzLnBsYXllckxhbmUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllckxhbmUgKyBwdXNoRGlyLCAwLCAyKTtcbiAgICAgIHRoaXMuYXBwbHlNaXN0YWtlUGVuYWx0eSgnVEVNUEVTVCBKT0xUIScsIDcuNSwgMTEsIGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoa2luZCA9PT0gJ25ldXJvdG94aW4nKSB7XG4gICAgICBlbnQucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgZW50LnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGlmICh0aGlzLnB1bHNlV2luZG93ID4gMCkge1xuICAgICAgICB0aGlzLnN0YWdlU2NvcmUgKz0gMTQwO1xuICAgICAgICBzb3VuZC5wbGF5U2Z4KCdwdWxzZScsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHN4LCBzeSAtIDM0LCAnVE9YSU4gREFTSEVEIScsICcjNWJmZmIzJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNvbnN1bWVTaGllbGQoc3gsIHN5KSkgcmV0dXJuO1xuICAgICAgdGhpcy5uZXVyb3RveGluU2xvdyA9IDIuMTtcbiAgICAgIHRoaXMuY2hhaW4gPSAwO1xuICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLmVuZXJneSAtIDEwKTtcbiAgICAgIHRoaXMuYnVybkRhbWFnZSA9IE1hdGgubWluKDEwMCwgdGhpcy5idXJuRGFtYWdlICsgNSk7XG4gICAgICBzb3VuZC5wbGF5U2Z4KCdoYXphcmQnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHN4LCBzeSAtIDM2LCAnTkVVUk9UT1hJTiEgVEFQIFBVTFNFIScsICcjNTlmZjllJyk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNDAsIDAuMDA2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhpdE15ZWxpbk5vZGUoZW50OiBBY3RpdmVFbnRpdHksIHRpbWVkUHVsc2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBlbnQucmVzb2x2ZWQgPSB0cnVlO1xuICAgIGVudC5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jaGFpbisrO1xuICAgIHRoaXMubWF4Q2hhaW4gPSBNYXRoLm1heCh0aGlzLm1heENoYWluLCB0aGlzLmNoYWluKTtcbiAgICBjb25zdCBib29zdCA9IHRpbWVkUHVsc2UgPyA4NSA6IDQyO1xuICAgIHRoaXMuc3BlZWQgPSBNYXRoLm1pbih0aGlzLnN0YWdlLm1heFNwZWVkLCB0aGlzLnNwZWVkICsgYm9vc3QpO1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZXJneSArICh0aW1lZFB1bHNlID8gMTQgOiA4KSk7XG4gICAgY29uc3QgcHRzID0gKHRpbWVkUHVsc2UgPyAxNTAgOiA5MCkgKyB0aGlzLmNoYWluICogMjA7XG4gICAgdGhpcy5zdGFnZVNjb3JlICs9IHB0cztcblxuICAgIHNvdW5kLnBsYXlTZngoJ3phcCcsIHsgdm9sdW1lOiAwLjcsIHJhdGU6IDEuMDUgKyBNYXRoLm1pbigwLjQsIHRoaXMuY2hhaW4gKiAwLjA0KSB9KTtcbiAgICB0aGlzLnNwYXduU3BhcmtCdXJzdCh0aGlzLnBsYXllclNjcmVlblgsIHRoaXMucGxheWVyWSwgMHgzYmY1ZmYsIHRpbWVkUHVsc2UgPyAxNiA6IDEwKTtcbiAgICBpZiAodGltZWRQdWxzZSkge1xuICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZSh0aGlzLnBsYXllclNjcmVlblgsIHRoaXMucGxheWVyWSwgMHgzYmY1ZmYsIDYyKTtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHRoaXMucGxheWVyU2NyZWVuWCwgdGhpcy5wbGF5ZXJZIC0gMzQsIGBTQUxUQVRPUlkgeCR7dGhpcy5jaGFpbn0hYCwgJyM2ZmY2ZmYnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpcmVHb2xkU3luYXBzZShlbnQ6IEFjdGl2ZUVudGl0eSwgdGltZWRQdWxzZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGVudC5yZXNvbHZlZCA9IHRydWU7XG4gICAgZW50LnNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBlbnQucHVsc2VIYWxvPy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNoYWluKys7XG4gICAgdGhpcy5tYXhDaGFpbiA9IE1hdGgubWF4KHRoaXMubWF4Q2hhaW4sIHRoaXMuY2hhaW4pO1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLmVuZXJneSArICh0aW1lZFB1bHNlID8gMzAgOiAyMCkpO1xuICAgIHRoaXMuc3BlZWQgPSBNYXRoLm1pbih0aGlzLnN0YWdlLm1heFNwZWVkICsgNzAsIHRoaXMuc3BlZWQgKyAodGltZWRQdWxzZSA/IDEyMCA6IDc1KSk7XG4gICAgY29uc3QgcHRzID0gdGltZWRQdWxzZSA/IDM1MCA6IDIyMDtcbiAgICB0aGlzLnN0YWdlU2NvcmUgKz0gcHRzO1xuXG4gICAgc291bmQucGxheVNmeCgnc3luYXBzZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5wbGF5ZXJTY3JlZW5YICsgMTYsIHRoaXMucGxheWVyWSwgMHhmZmQ5NjYsIDExOCk7XG4gICAgdGhpcy5zcGF3blNwYXJrQnVyc3QodGhpcy5wbGF5ZXJTY3JlZW5YICsgMTYsIHRoaXMucGxheWVyWSwgMHhmZmU4ODUsIDIyKTtcbiAgICB0aGlzLnNwYXduQ2FsbG91dChcbiAgICAgIHRoaXMucGxheWVyU2NyZWVuWCArIDE2LFxuICAgICAgdGhpcy5wbGF5ZXJZIC0gNDAsXG4gICAgICB0aW1lZFB1bHNlID8gYEVYQ0lUQVRPUlkgU1VSR0UhICske3B0c31gIDogYFNZTkFQU0UgRklSRUQhICske3B0c31gLFxuICAgICAgJyNmZmU2ODAnXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgY29uc3VtZVNoaWVsZChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLnNoaWVsZGVkKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zaGllbGRlZCA9IGZhbHNlO1xuICAgIHRoaXMuaW52dWxuVGltZSA9IDAuNTU7XG4gICAgc291bmQucGxheVNmeCgnYmxvY2tCcmVhaycsIHsgdm9sdW1lOiAwLjc1LCByYXRlOiAxLjI1IH0pO1xuICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUoc3gsIHN5LCAweDdmZjhmZiwgODgpO1xuICAgIHRoaXMuc3Bhd25DYWxsb3V0KHN4LCBzeSAtIDM2LCAnU0hJRUxEIEFCU09SQkVEIScsICcjN2ZmOGZmJyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TWlzdGFrZVBlbmFsdHkobGFiZWw6IHN0cmluZywgYnVybkFkZDogbnVtYmVyLCBlbmVyZ3lMb3NzOiBudW1iZXIsIGNhdXNlQmxvY2s6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNoYWluID0gMDtcbiAgICB0aGlzLnNwZWVkID0gTWF0aC5tYXgoMTQwLCB0aGlzLnNwZWVkICogMC41Mik7XG4gICAgdGhpcy5idXJuRGFtYWdlID0gTWF0aC5taW4oMTAwLCB0aGlzLmJ1cm5EYW1hZ2UgKyBidXJuQWRkKTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gZW5lcmd5TG9zcyk7XG4gICAgdGhpcy5pbnZ1bG5UaW1lID0gMC41O1xuXG4gICAgaWYgKGNhdXNlQmxvY2spIHtcbiAgICAgIHRoaXMuYmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLmJsb2NrVGltZXIgPSAwO1xuICAgICAgdGhpcy5ibG9ja092ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9XG5cbiAgICBzb3VuZC5wbGF5U2Z4KCdoYXphcmQnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA5KTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRUaW50KDB4ZmYzYjZiKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxNTAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBsYXllclNwcml0ZSAmJiB0aGlzLnBsYXllclNwcml0ZS5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5zcGF3blNwYXJrQnVyc3QodGhpcy5wbGF5ZXJTY3JlZW5YLCB0aGlzLnBsYXllclksIDB4ZmY0NzdlLCAxNCk7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy5wbGF5ZXJTY3JlZW5YLCB0aGlzLnBsYXllclkgLSA0MCwgbGFiZWwsICcjZmY2YjlkJyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVZpc3VhbHMoZHQ6IG51bWJlciwgYWRyZW5hbGluZUFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIFBhcmFsbGF4IHNjcm9sbGluZyBwcm9wb3J0aW9uYWwgdG8gY29uZHVjdGlvbiBzcGVlZFxuICAgIHRoaXMuYmdGYXIudGlsZVBvc2l0aW9uWCArPSB0aGlzLnNwZWVkICogZHQgKiAwLjE2O1xuICAgIHRoaXMuYmdNaWQudGlsZVBvc2l0aW9uWCArPSB0aGlzLnNwZWVkICogZHQgKiAwLjQyO1xuXG4gICAgLy8gRHJhdyBnbG93aW5nIGN5YW4gbmV1cmFsIGF4b24gbGFuZXMgd2l0aCBydXNoaW5nIGN1cnJlbnQgZGFzaGVzXG4gICAgdGhpcy5heG9uR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgZGFzaE9mZnNldCA9ICh0aGlzLndvcmxkRGlzdCAqIDAuOSkgJSA4MDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgeSA9IHRoaXMubGFuZVlzW2ldO1xuICAgICAgY29uc3QgYWN0aXZlID0gaSA9PT0gdGhpcy5wbGF5ZXJMYW5lO1xuICAgICAgdGhpcy5heG9uR2Z4LmxpbmVTdHlsZShhY3RpdmUgPyA1IDogMi41LCBhY3RpdmUgPyAweDJlZjJmZiA6IDB4MTA1Yzk0LCBhY3RpdmUgPyAwLjU1IDogMC4zMik7XG4gICAgICB0aGlzLmF4b25HZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmF4b25HZngubW92ZVRvKDAsIHkpO1xuICAgICAgdGhpcy5heG9uR2Z4LmxpbmVUbyh3LCB5KTtcbiAgICAgIHRoaXMuYXhvbkdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGVsZWN0cmljIGZsb3cgcHVsc2VzIGFsb25nIGF4b25zXG4gICAgICB0aGlzLmF4b25HZngubGluZVN0eWxlKGFjdGl2ZSA/IDIuNSA6IDEuNSwgYWN0aXZlID8gMHg5Y2ZhZmYgOiAweDI0YTVlMCwgYWN0aXZlID8gMC43IDogMC4yOCk7XG4gICAgICBmb3IgKGxldCB4ID0gLWRhc2hPZmZzZXQ7IHggPCB3ICsgODA7IHggKz0gODApIHtcbiAgICAgICAgdGhpcy5heG9uR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmF4b25HZngubW92ZVRvKHgsIHkpO1xuICAgICAgICB0aGlzLmF4b25HZngubGluZVRvKHggKyAyOCwgeSk7XG4gICAgICAgIHRoaXMuYXhvbkdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBsYXllciBzcGFyayBwb3NpdGlvbiAmIGxpbmdlcmluZyBsaWdodG5pbmcgdHJhaWxcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnBsYXllclNjcmVlblgsIHRoaXMucGxheWVyWSk7XG4gICAgdGhpcy5zaGllbGRSaW5nLnNldFBvc2l0aW9uKHRoaXMucGxheWVyU2NyZWVuWCwgdGhpcy5wbGF5ZXJZKS5zZXRWaXNpYmxlKHRoaXMuc2hpZWxkZWQpO1xuICAgIGlmICh0aGlzLnNoaWVsZGVkKSB7XG4gICAgICB0aGlzLnNoaWVsZFJpbmcuc2V0U2NhbGUoMSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDgpICogMC4wNik7XG4gICAgfVxuICAgIHRoaXMuYmxvY2tPdmVybGF5LnNldFBvc2l0aW9uKHRoaXMucGxheWVyU2NyZWVuWCwgdGhpcy5wbGF5ZXJZKS5zZXRWaXNpYmxlKHRoaXMuYmxvY2tlZCk7XG5cbiAgICAvLyBBZHJlbmFsaW5lIHdhdmUgc2NyZWVuIHB1bHNlXG4gICAgdGhpcy5hZHJlbmFsaW5lQm9yZGVyLnNldFZpc2libGUoYWRyZW5hbGluZUFjdGl2ZSk7XG4gICAgaWYgKGFkcmVuYWxpbmVBY3RpdmUpIHtcbiAgICAgIHRoaXMuYWRyZW5hbGluZUJvcmRlci5zZXRBbHBoYSgwLjM1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTApICogMC4yNSk7XG4gICAgfVxuXG4gICAgLy8gTGluZ2VyaW5nIGphZ2dlZCBsaWdodG5pbmcgdHJhaWwgYmVoaW5kIHRoZSBzcGFya1xuICAgIHRoaXMudHJhaWwucHVzaCh7IHg6IHRoaXMucGxheWVyU2NyZWVuWCAtIDEwLCB5OiB0aGlzLnBsYXllclksIGxpZmU6IDAuMzIgfSk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMudHJhaWwubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMudHJhaWxbaV0ueCAtPSB0aGlzLnNwZWVkICogZHQ7XG4gICAgICB0aGlzLnRyYWlsW2ldLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50cmFpbFtpXS5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmFpbC5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy50cmFpbEdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnRyYWlsLmxlbmd0aCA+IDEpIHtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwMCA9IHRoaXMudHJhaWxbaSAtIDFdO1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMudHJhaWxbaV07XG4gICAgICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcChwMS5saWZlIC8gMC4zMiwgMCwgMSk7XG4gICAgICAgIGNvbnN0IGppdHRlciA9ICgxIC0gdCkgKiA3ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNDUgKyBpICogMi4xKTtcbiAgICAgICAgdGhpcy50cmFpbEdmeC5saW5lU3R5bGUoMiArIHQgKiA2LCB0aGlzLnB1bHNlV2luZG93ID4gMCA/IDB4ZmZlNjgwIDogMHgyZWYyZmYsIHQgKiAwLjgpO1xuICAgICAgICB0aGlzLnRyYWlsR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLnRyYWlsR2Z4Lm1vdmVUbyhwMC54LCBwMC55ICsgaml0dGVyKTtcbiAgICAgICAgdGhpcy50cmFpbEdmeC5saW5lVG8ocDEueCwgcDEueSk7XG4gICAgICAgIHRoaXMudHJhaWxHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIHRoaXMudHJhaWxHZngubGluZVN0eWxlKDEgKyB0ICogMi41LCAweGZmZmZmZiwgdCAqIDAuOSk7XG4gICAgICAgIHRoaXMudHJhaWxHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMudHJhaWxHZngubW92ZVRvKHAwLngsIHAwLnkgKyBqaXR0ZXIgKiAwLjQpO1xuICAgICAgICB0aGlzLnRyYWlsR2Z4LmxpbmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgdGhpcy50cmFpbEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVGVybWluYWwgZmluaXNoIGdhdGUgcG9zaXRpb25cbiAgICBjb25zdCB0ZXJtWCA9IHRoaXMucGxheWVyU2NyZWVuWCArICh0aGlzLnN0YWdlLmxlbmd0aCAtIHRoaXMud29ybGREaXN0KTtcbiAgICB0aGlzLnRlcm1pbmFsR2F0ZS5zZXRQb3NpdGlvbih0ZXJtWCwgaCAqIDAuNSkuc2V0VmlzaWJsZSh0ZXJtWCA8IHcgKyAxNjAgJiYgdGVybVggPiAtMTIwKTtcblxuICAgIC8vIFVwZGF0ZSBzaG9ja3dhdmVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3cgPSB0aGlzLnNob2Nrd2F2ZXNbaV07XG4gICAgICBzdy5saWZlIC09IGR0O1xuICAgICAgY29uc3QgcCA9IDEgLSBNYXRoLm1heCgwLCBzdy5saWZlIC8gc3cubWF4TGlmZSk7XG4gICAgICBzdy5hcmMuc2V0U2NhbGUoMC4yICsgcCAqIChzdy5tYXhSIC8gMjQpKS5zZXRBbHBoYSgxIC0gcCk7XG4gICAgICBpZiAoc3cubGlmZSA8PSAwKSB7XG4gICAgICAgIHN3LmFyYy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIGNhbGxvdXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNhbGxvdXRzW2ldO1xuICAgICAgYy5saWZlIC09IGR0O1xuICAgICAgYy50ZXh0LnkgKz0gYy52eSAqIGR0O1xuICAgICAgYy50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIGMubGlmZSAvIGMubWF4TGlmZSkpO1xuICAgICAgaWYgKGMubGlmZSA8PSAwKSB7XG4gICAgICAgIGMudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBIVUQgcmVhZG91dHNcbiAgICBjb25zdCBwcm9nID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy53b3JsZERpc3QgLyB0aGlzLnN0YWdlLmxlbmd0aCwgMCwgMSk7XG4gICAgdGhpcy5wcm9ncmVzc0ZpbGwud2lkdGggPSBNYXRoLm1heCg0LCB0aGlzLnByb2dyZXNzQmFyVyAqIHByb2cpO1xuXG4gICAgY29uc3QgYnVyblJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5idXJuRGFtYWdlIC8gMTAwLCAwLCAxKTtcbiAgICB0aGlzLmJ1cm5GaWxsLndpZHRoID0gTWF0aC5tYXgoMiwgdGhpcy5idXJuQmFyVyAqIGJ1cm5SYXRpbyk7XG4gICAgdGhpcy5idXJuRmlsbC5zZXRGaWxsU3R5bGUoYnVyblJhdGlvID4gMC43ID8gMHhmZjJlNGQgOiBidXJuUmF0aW8gPiAwLjQgPyAweGZmN2IzMyA6IDB4ZmZiMzQ3LCAxKTtcbiAgICB0aGlzLmJ1cm5QY3RUZXh0LnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLmJ1cm5EYW1hZ2UpfSVgKTtcbiAgICB0aGlzLnRpbWVyVGV4dC5zZXRUZXh0KGAke1N0cmluZyhNYXRoLnJvdW5kKHRoaXMucmVhY3Rpb25NcykpLnBhZFN0YXJ0KDMsICcwJyl9IG1zYCk7XG5cbiAgICBjb25zdCBlbmVyZ3lSYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZW5lcmd5IC8gMTAwLCAwLCAxKTtcbiAgICB0aGlzLmVuZXJneUZpbGwud2lkdGggPSBNYXRoLm1heCgyLCB0aGlzLmVuZXJneUJhclcgKiBlbmVyZ3lSYXRpbyk7XG4gICAgdGhpcy5lbmVyZ3lGaWxsLnNldEZpbGxTdHlsZShlbmVyZ3lSYXRpbyA8IDAuMjUgPyAweGZmNGQ2ZCA6IDB4MmVmMmZmLCAxKTtcblxuICAgIGlmICh0aGlzLmJsb2NrZWQpIHtcbiAgICAgIHRoaXMuc3RhdHVzQmFkZ2VUZXh0LnNldFRleHQoJ0JMT0NLRUQhIFRBUCBQVUxTRScpLnNldENvbG9yKCcjZmY2YjlkJyk7XG4gICAgfSBlbHNlIGlmIChhZHJlbmFsaW5lQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YXR1c0JhZGdlVGV4dC5zZXRUZXh0KGBBRFJFTkFMSU5FICR7dGhpcy5hZHJlbmFsaW5lVGltZS50b0ZpeGVkKDEpfXNgKS5zZXRDb2xvcignI2ZmODVlYScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zaGllbGRlZCkge1xuICAgICAgdGhpcy5zdGF0dXNCYWRnZVRleHQuc2V0VGV4dCgnTVlFTElOIFNISUVMRCBPTicpLnNldENvbG9yKCcjN2ZmOGZmJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm5ldXJvdG94aW5TbG93ID4gMCkge1xuICAgICAgdGhpcy5zdGF0dXNCYWRnZVRleHQuc2V0VGV4dCgnVE9YSU4gRFJBRyEgUFVMU0UhJykuc2V0Q29sb3IoJyM1OWZmOWUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGF0dXNCYWRnZVRleHQuc2V0VGV4dCgnU0FMVEFUT1JZIFJFQURZJykuc2V0Q29sb3IoJyNmZmU2ODAnKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb25kdWN0aW9uTXMgPSBNYXRoLnJvdW5kKHRoaXMuc3BlZWQgKiAwLjIyKTtcbiAgICB0aGlzLnNwZWVkVGV4dC5zZXRUZXh0KGAke2NvbmR1Y3Rpb25Nc30gbS9zYCk7XG4gICAgdGhpcy5jaGFpblRleHQuc2V0VGV4dChgQ0hBSU4geCR7dGhpcy5jaGFpbn1gKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMudG90YWxTY29yZSArIHRoaXMuc3RhZ2VTY29yZX1gKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya0J1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgJ3B0X3NwYXJrJykuc2V0RGVwdGgoMTEpLnNldFRpbnQoY29sb3IpLnNldFNjYWxlKDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC4yOCk7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nKSAqIHNwZCAqIDAuMzUsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmcpICogc3BkICogMC4zNSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjA0LFxuICAgICAgICBkdXJhdGlvbjogMjQwICsgTWF0aC5yYW5kb20oKSAqIDE4MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNob2Nrd2F2ZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgbWF4UjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYXJjID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIDI0LCBjb2xvciwgMC4xNCkuc2V0U3Ryb2tlU3R5bGUoMy41LCBjb2xvciwgMSkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHsgYXJjLCBtYXhSLCBsaWZlOiAwLjM2LCBtYXhMaWZlOiAwLjM2IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhbGxvdXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1zZzogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQwYTFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goeyB0ZXh0LCB2eTogLTUyLCBsaWZlOiAwLjc4LCBtYXhMaWZlOiAwLjc4IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU3RhZ2VDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBidXJuQm9udXMgPSBNYXRoLnJvdW5kKCgxMDAgLSB0aGlzLmJ1cm5EYW1hZ2UpICogMTApO1xuICAgIHRoaXMuc3RhZ2VTY29yZSArPSBidXJuQm9udXM7XG4gICAgdGhpcy50b3RhbFNjb3JlICs9IHRoaXMuc3RhZ2VTY29yZTtcblxuICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLnN0YWdlSW5kZXggPj0gU1RBR0VTLmxlbmd0aCAtIDE7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9IGlzRmluYWwgPyAndmljdG9yeScgOiAnc3RhZ2VjbGVhcic7XG4gICAgc291bmQucGxheVNmeCgndmljdG9yeScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUodGhpcy5wbGF5ZXJTY3JlZW5YLCB0aGlzLnBsYXllclksIDB4ZmZlNjgwLCAxNjApO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuXG4gICAgdGhpcy5zaG93RW5kTW9kYWwoXG4gICAgICBpc0ZpbmFsID8gJ0hBTkQgUFVMTEVEIEFXQVkhJyA6IGAke3RoaXMuc3RhZ2UubmFtZX0gQ09NUExFVEUhYCxcbiAgICAgIGlzRmluYWxcbiAgICAgICAgPyAnU3BpbmFsIFJlZmxleCBBcmMgZmlyZWQgaW4gbWlsbGlzZWNvbmRzXHUyMDE0YnJhaW4gZGV0b3VyIGJ5cGFzc2VkLCBoYW5kIHNhdmVkISdcbiAgICAgICAgOiBgU2lnbmFsIHJlbGF5ZWQgY2xlYW5seSEgTmV4dDogJHtTVEFHRVNbdGhpcy5zdGFnZUluZGV4ICsgMV0ubmFtZX1gLFxuICAgICAgaXNGaW5hbCA/ICdQTEFZIEFHQUlOJyA6ICdORVhUIE5FVVJPTicsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGlmIChpc0ZpbmFsKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgc3RhZ2VJbmRleDogMCwgdG90YWxTY29yZTogMCB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRTdGFnZSgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgMHgyZWYyZmZcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gcmVhc29uO1xuICAgIHNvdW5kLnBsYXlTZngoJ2J1cm5BbGVydCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMTIpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuXG4gICAgdGhpcy5zaG93RW5kTW9kYWwoXG4gICAgICAnUkVGTEVYIEZBSUxFRCEnLFxuICAgICAgdGhpcy5nYW1lT3ZlclJlYXNvbixcbiAgICAgICdSRVRSWSBTVEFHRScsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IHN0YWdlSW5kZXg6IHRoaXMuc3RhZ2VJbmRleCwgdG90YWxTY29yZTogdGhpcy50b3RhbFNjb3JlIH0pO1xuICAgICAgfSxcbiAgICAgIDB4ZmY0ZDZkXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVRvTmV4dFN0YWdlKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRJZHggPSBNYXRoLm1pbihTVEFHRVMubGVuZ3RoIC0gMSwgdGhpcy5zdGFnZUluZGV4ICsgMSk7XG4gICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgc3RhZ2VJbmRleDogbmV4dElkeCwgdG90YWxTY29yZTogdGhpcy50b3RhbFNjb3JlIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kTW9kYWwoXG4gICAgdGl0bGVTdHI6IHN0cmluZyxcbiAgICBkZXNjU3RyOiBzdHJpbmcsXG4gICAgYnRuU3RyOiBzdHJpbmcsXG4gICAgb25BY3Rpb246ICgpID0+IHZvaWQsXG4gICAgYWNjZW50Q29sb3I6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODA7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MDMwODE2LCAwLjcyKS5zZXRJbnRlcmFjdGl2ZSgpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMzYsIDQ4MCk7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gMjUwIDogMzAwO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIGNhcmRXLCBjYXJkSCwgMHgwNzE1MmUsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCBhY2NlbnRDb2xvciwgMC45NSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgaCAvIDIgLSBjYXJkSCAqIDAuMzQsIHRpdGxlU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI0cHgnIDogJzMwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MGExYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBkZXNjID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBoIC8gMiAtIGNhcmRIICogMC4xNCwgZGVzY1N0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjY2NlZWZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSAzNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICB3IC8gMixcbiAgICAgICAgaCAvIDIgKyBjYXJkSCAqIDAuMDgsXG4gICAgICAgIGBSRUFDVElPTjogJHtNYXRoLnJvdW5kKHRoaXMucmVhY3Rpb25Ncyl9IG1zICAgXHUyMDIyICAgQlVSTjogJHtNYXRoLnJvdW5kKHRoaXMuYnVybkRhbWFnZSl9JVxcbk1BWCBDSEFJTjogeCR7dGhpcy5tYXhDaGFpbn0gICBcdTIwMjIgICBTQ09SRTogJHt0aGlzLnRvdGFsU2NvcmUgKyAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2dhbWVvdmVyJyA/IHRoaXMuc3RhZ2VTY29yZSA6IDApfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTY4MCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5XID0gMjEwO1xuICAgIGNvbnN0IGJ0bkggPSA0ODtcbiAgICBjb25zdCBidG5ZID0gaCAvIDIgKyBjYXJkSCAqIDAuMzM7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3IC8gMiwgYnRuWSwgYnRuVywgYnRuSCwgMHgwZDM2NjYsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCBhY2NlbnRDb2xvciwgMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgYnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBidG5ZLCBidG5TdHIsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYnRuQmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gb25BY3Rpb24oKSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbZGltLCBjYXJkLCB0aXRsZSwgZGVzYywgc3RhdHMsIGJ0bkJnLCBidG5UeHRdKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IGdhbWVTaXplLndpZHRoO1xuICAgIGNvbnN0IGggPSBnYW1lU2l6ZS5oZWlnaHQ7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0TWV0cmljcyh3LCBoKTtcbiAgICB0aGlzLnBsYXllclkgPSB0aGlzLmxhbmVZc1t0aGlzLnBsYXllckxhbmVdO1xuXG4gICAgdGhpcy5iZ0Zhcj8uc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTaXplKHcsIGgpO1xuICAgIHRoaXMuYmdNaWQ/LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLmFkcmVuYWxpbmVCb3JkZXI/LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3IC0gOCwgaCAtIDgpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlPy5zZXRTY2FsZSh0aGlzLmdldFBsYXllclNjYWxlKCkpO1xuXG4gICAgZm9yIChjb25zdCBlbnQgb2YgdGhpcy5lbnRpdGllcykge1xuICAgICAgZW50LnNwcml0ZS5zZXRTY2FsZSh0aGlzLmdldEVudGl0eVNjYWxlKGVudC5zcGVjLmtpbmQpKTtcbiAgICB9XG5cbiAgICB0aGlzLmJ1aWxkSFVEKHcsIGgpO1xuICAgIGlmICh0aGlzLm1vZGFsQ29udGFpbmVyLnZpc2libGUpIHtcbiAgICAgIC8vIFJlYnVpbGQgbW9kYWwgY2VudGVyZWQgb24gbmV3IHZpZXdwb3J0XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnNob3dFbmRNb2RhbCgnUkVGTEVYIEZBSUxFRCEnLCB0aGlzLmdhbWVPdmVyUmVhc29uLCAnUkVUUlkgU1RBR0UnLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LCB0b3RhbFNjb3JlOiB0aGlzLnRvdGFsU2NvcmUgfSk7XG4gICAgICAgIH0sIDB4ZmY0ZDZkKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3N0YWdlY2xlYXInIHx8IHRoaXMuc2NyZWVuU3RhdGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgICBjb25zdCBpc0ZpbmFsID0gdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3ZpY3RvcnknO1xuICAgICAgICB0aGlzLnNob3dFbmRNb2RhbChcbiAgICAgICAgICBpc0ZpbmFsID8gJ0hBTkQgUFVMTEVEIEFXQVkhJyA6IGAke3RoaXMuc3RhZ2UubmFtZX0gQ09NUExFVEUhYCxcbiAgICAgICAgICBpc0ZpbmFsXG4gICAgICAgICAgICA/ICdTcGluYWwgUmVmbGV4IEFyYyBmaXJlZCBpbiBtaWxsaXNlY29uZHNcdTIwMTRicmFpbiBkZXRvdXIgYnlwYXNzZWQsIGhhbmQgc2F2ZWQhJ1xuICAgICAgICAgICAgOiBgU2lnbmFsIHJlbGF5ZWQgY2xlYW5seSEgTmV4dDogJHtTVEFHRVNbTWF0aC5taW4oU1RBR0VTLmxlbmd0aCAtIDEsIHRoaXMuc3RhZ2VJbmRleCArIDEpXS5uYW1lfWAsXG4gICAgICAgICAgaXNGaW5hbCA/ICdQTEFZIEFHQUlOJyA6ICdORVhUIE5FVVJPTicsXG4gICAgICAgICAgKCkgPT4ge1xuICAgICAgICAgICAgaWYgKGlzRmluYWwpIHRoaXMuc2NlbmUucmVzdGFydCh7IHN0YWdlSW5kZXg6IDAsIHRvdGFsU2NvcmU6IDAgfSk7XG4gICAgICAgICAgICBlbHNlIHRoaXMuYWR2YW5jZVRvTmV4dFN0YWdlKCk7XG4gICAgICAgICAgfSxcbiAgICAgICAgICAweDJlZjJmZlxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuU3RhdGUsXG4gICAgICBzY29yZTogdGhpcy50b3RhbFNjb3JlICsgdGhpcy5zdGFnZVNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicgPyAwIDogMSxcbiAgICAgIHN0YWdlOiB0aGlzLnN0YWdlSW5kZXgsXG4gICAgICBzdGFnZU5hbWU6IHRoaXMuc3RhZ2UubmFtZSxcbiAgICAgIGJ1cm5EYW1hZ2U6IE1hdGgucm91bmQodGhpcy5idXJuRGFtYWdlICogMTApIC8gMTAsXG4gICAgICByZWFjdGlvbk1zOiBNYXRoLnJvdW5kKHRoaXMucmVhY3Rpb25NcyksXG4gICAgICBlbmVyZ3k6IE1hdGgucm91bmQodGhpcy5lbmVyZ3kgKiAxMCkgLyAxMCxcbiAgICAgIHNwZWVkOiBNYXRoLnJvdW5kKHRoaXMuc3BlZWQpLFxuICAgICAgY2hhaW46IHRoaXMuY2hhaW4sXG4gICAgICBibG9ja2VkOiB0aGlzLmJsb2NrZWQsXG4gICAgICBzaGllbGRlZDogdGhpcy5zaGllbGRlZCxcbiAgICAgIGFkcmVuYWxpbmVUaW1lOiBNYXRoLnJvdW5kKHRoaXMuYWRyZW5hbGluZVRpbWUgKiAxMCkgLyAxMCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMud29ybGREaXN0KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBsYXllclkpLFxuICAgICAgICBsYW5lOiB0aGlzLnBsYXllckxhbmUsXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJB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Q2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFHQSxTQUFPLE9BQU87QUFBQSxJQUNaLE9BQU87QUFBQSxNQUNMLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFdBQVcsT0FBTyxDQUFDLEVBQUU7QUFBQSxNQUNyQixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxTQUFTO0FBQUEsTUFDVCxVQUFVO0FBQUEsTUFDVixnQkFBZ0I7QUFBQSxNQUNoQixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLEVBQUU7QUFBQSxJQUNoQztBQUFBLElBQ0EsS0FBSyxNQUFNO0FBQUEsSUFBQztBQUFBLElBQ1osT0FBTyxNQUFNO0FBQUEsSUFBQztBQUFBLElBQ2QsUUFBUSxNQUFNO0FBQUEsSUFBQztBQUFBLEVBQ2pCO0FBRUEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQSxXQUFXO0FBQUEsTUFDVCxVQUFVLENBQUMsU0FBUztBQUNsQix1Q0FBK0IsSUFBSTtBQUNuQyxZQUFJLEtBQUssUUFBUTtBQUNmLGVBQUssT0FBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUN0RCxjQUFFLGVBQWU7QUFBQSxVQUNuQixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxZQUFZLFNBQVM7QUFBQSxFQUMxQztBQUVBLE1BQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAieCIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
