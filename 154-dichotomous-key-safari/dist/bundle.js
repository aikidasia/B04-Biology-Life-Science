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

  // ../tmp/pf-build-phaser-shim-ACG4ap/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ACG4ap/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm: "assets/audio/jungle_camp_bgm.mp3",
    page_flip: "assets/audio/page_flip.wav",
    gate_yes: "assets/audio/gate_yes.wav",
    stamp_thud: "assets/audio/stamp_thud.wav",
    watercolor_chime: "assets/audio/watercolor_chime.wav",
    wrong_choice: "assets/audio/wrong_choice.wav",
    lens_slide: "assets/audio/lens_slide.wav",
    panic_tick: "assets/audio/panic_tick.wav"
  };
  var SafariAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "dks_muted_v1",
        defaultSfxMinGapMs: 70
      });
    }
    async unlockAndStart() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playPageFlip() {
      this.mgr.playSfx("page_flip", { volume: 0.65, jitter: 0.08 });
    }
    playGateStep() {
      this.mgr.playSfx("gate_yes", { volume: 0.62, jitter: 0.05 });
    }
    playCatalogCelebration() {
      this.mgr.playSfx("stamp_thud", { volume: 0.85, jitter: 0.03 });
      window.setTimeout(() => {
        this.mgr.playSfx("watercolor_chime", { volume: 0.62, jitter: 0.04 });
      }, 110);
    }
    playWrongChoice() {
      this.mgr.playSfx("wrong_choice", { volume: 0.75, jitter: 0.04 });
    }
    playLensFocus() {
      this.mgr.playSfx("lens_slide", { volume: 0.24, jitter: 0.1, minGapMs: 260 });
    }
    playPanicTick() {
      this.mgr.playSfx("panic_tick", { volume: 0.35, minGapMs: 850 });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/data/taxonomy.ts
  var SPECIMENS = [
    // ==================== RAINFOREST BEETLES (4) ====================
    {
      id: "emerald_stag",
      commonName: "Emerald Stag Beetle",
      scientificName: "Dynastes smaragdus",
      category: "beetle",
      categoryLabel: "Rainforest Coleoptera",
      textureKey: "spec_emerald_stag",
      assetPath: "assets/sprites/beetle_emerald_stag.png",
      tag: "RARE",
      glowColor: 4122280,
      fieldNote: "Nocturnal canopy beetle whose glowing emerald elytra spots signal mates through monsoon mist.",
      path: [true, true, true, true],
      hotspots: [
        { nx: 0, ny: -0.34, label: "Curved Pincer Horns" },
        { nx: -0.24, ny: 0.06, label: "Segmented Jointed Legs" },
        { nx: 0.04, ny: 0.16, label: "Glowing Emerald Spots" }
      ]
    },
    {
      id: "obsidian_rhino",
      commonName: "Obsidian Rhinoceros Beetle",
      scientificName: "Goliathus onyx",
      category: "beetle",
      categoryLabel: "Rainforest Coleoptera",
      textureKey: "spec_obsidian_rhino",
      assetPath: "assets/sprites/beetle_obsidian_rhino.png",
      tag: "VENOMOUS",
      glowColor: 12094011,
      fieldNote: "Heavy-armored horned beetle capable of secreting caustic defensive alkaloids when misidentified.",
      path: [true, true, true, false],
      hotspots: [
        { nx: 0, ny: -0.36, label: "Prominent Cephalic Horn" },
        { nx: -0.24, ny: 0.05, label: "Segmented Spiny Legs" },
        { nx: 0.02, ny: 0.18, label: "Solid Matte Elytra" }
      ]
    },
    {
      id: "gilded_scarab",
      commonName: "Gilded Jewel Scarab",
      scientificName: "Chrysina aurea",
      category: "beetle",
      categoryLabel: "Rainforest Coleoptera",
      textureKey: "spec_gilded_scarab",
      assetPath: "assets/sprites/beetle_gilded_scarab.png",
      tag: "RARE",
      glowColor: 16043880,
      fieldNote: "Prized cloud-forest scarab with parallel metallic gold wing venation and a smooth hornless head.",
      path: [true, true, false, true],
      hotspots: [
        { nx: 0, ny: -0.3, label: "Smooth Hornless Head" },
        { nx: -0.26, ny: 0.02, label: "Segmented Legs" },
        { nx: 0.04, ny: 0.14, label: "Gold Longitudinal Ridges" }
      ]
    },
    {
      id: "crimson_lady",
      commonName: "Crimson Canopy Ladybeetle",
      scientificName: "Coccinella rubra",
      category: "beetle",
      categoryLabel: "Rainforest Coleoptera",
      textureKey: "spec_crimson_lady",
      assetPath: "assets/sprites/beetle_crimson_lady.png",
      tag: "COMMON",
      glowColor: 15754563,
      fieldNote: "Smooth-headed vermilion beetle with distinct dark ink spots and aphid-hunting mandibles.",
      path: [true, true, false, false],
      hotspots: [
        { nx: 0, ny: -0.28, label: "Smooth Rounded Head" },
        { nx: -0.28, ny: 0.04, label: "Segmented Jointed Legs" },
        { nx: 0.05, ny: 0.12, label: "Dark Spots (No Ridges)" }
      ]
    },
    // ==================== TROPICAL LEAVES (4) ====================
    {
      id: "starlight_canopy",
      commonName: "Starlight Canopy Leaf",
      scientificName: "Cecropia stella",
      category: "leaf",
      categoryLabel: "Botanical Flora",
      textureKey: "spec_starlight_canopy",
      assetPath: "assets/sprites/leaf_starlight_canopy.png",
      tag: "RARE",
      glowColor: 5108440,
      fieldNote: "Five-lobed palmate leaf whose serrated teeth and bioluminescent veins radiate from one base point.",
      path: [false, true, true],
      hotspots: [
        { nx: 0, ny: 0.06, label: "Palmate Radiating Veins" },
        { nx: 0.28, ny: -0.14, label: "Serrated Toothed Margin" },
        { nx: -0.18, ny: -0.22, label: "Glowing Cyan Venation" }
      ]
    },
    {
      id: "fire_nettle",
      commonName: "Fire-Edge Nettle Leaf",
      scientificName: "Urtica pyra",
      category: "leaf",
      categoryLabel: "Botanical Flora",
      textureKey: "spec_fire_nettle",
      assetPath: "assets/sprites/leaf_fire_nettle.png",
      tag: "VENOMOUS",
      glowColor: 15891771,
      fieldNote: "Pinnately veined stinging nettle with fiery orange serrated teeth\u2014handle with brass forceps!",
      path: [false, true, false],
      hotspots: [
        { nx: 0, ny: 0, label: "Central Pinnate Midrib" },
        { nx: 0.22, ny: -0.12, label: "Fiery Serrated Teeth" },
        { nx: -0.18, ny: 0.18, label: "Feather-Like Side Veins" }
      ]
    },
    {
      id: "moonlit_fenestra",
      commonName: "Moonlit Fenestra Leaf",
      scientificName: "Monstera luna",
      category: "leaf",
      categoryLabel: "Botanical Flora",
      textureKey: "spec_moonlit_fenestra",
      assetPath: "assets/sprites/leaf_moonlit_fenestra.png",
      tag: "RARE",
      glowColor: 10285268,
      fieldNote: "Smooth-margined aroid leaf perforated with natural oval fenestrations that let monsoon rain pass through.",
      path: [false, false, true],
      hotspots: [
        { nx: 0.28, ny: -0.05, label: "Smooth Unbroken Margin" },
        { nx: -0.14, ny: -0.06, label: "Fenestrated Blade Holes" },
        { nx: 0.14, ny: 0.16, label: "Deep Natural Splits" }
      ]
    },
    {
      id: "peacock_calathea",
      commonName: "Bioluminescent Peacock Leaf",
      scientificName: "Calathea irides",
      category: "leaf",
      categoryLabel: "Botanical Flora",
      textureKey: "spec_peacock_calathea",
      assetPath: "assets/sprites/leaf_peacock_calathea.png",
      tag: "COMMON",
      glowColor: 14247624,
      fieldNote: "Intact oval understory leaf with smooth unbroken edges and iridescent magenta-cyan feather bands.",
      path: [false, false, false],
      hotspots: [
        { nx: 0.24, ny: 0.02, label: "Smooth Entire Margin" },
        { nx: -0.06, ny: -0.1, label: "Solid Unsplit Blade" },
        { nx: 0.04, ny: 0.14, label: "Luminous Feather Stripes" }
      ]
    },
    // ==================== REEF FISH (4) ====================
    {
      id: "twilight_lion",
      commonName: "Twilight Reef Lionfish",
      scientificName: "Pterois noctis",
      category: "fish",
      categoryLabel: "Coral Reef Ichthyology",
      textureKey: "spec_twilight_lion",
      assetPath: "assets/sprites/fish_twilight_lion.png",
      tag: "VENOMOUS",
      glowColor: 15096924,
      fieldNote: "Bold crimson-and-ivory warning bands advertise its venomous elongated feather-like dorsal spines.",
      path: [true, false, true, true],
      hotspots: [
        { nx: -0.04, ny: -0.26, label: "Elongated Spiny Fin Rays" },
        { nx: 0.06, ny: 0.06, label: "Crimson & Ivory Stripes" },
        { nx: 0.26, ny: 0.02, label: "Gill Cover & Scales" }
      ]
    },
    {
      id: "lantern_stone",
      commonName: "Lantern Reef Stonefish",
      scientificName: "Synanceia lumina",
      category: "fish",
      categoryLabel: "Coral Reef Ichthyology",
      textureKey: "spec_lantern_stone",
      assetPath: "assets/sprites/fish_lantern_stone.png",
      tag: "VENOMOUS",
      glowColor: 15775817,
      fieldNote: "Camouflaged venomous benthic fish armed with jagged dorsal spines and glowing amber nodules.",
      path: [true, false, true, false],
      hotspots: [
        { nx: -0.02, ny: -0.2, label: "Venomous Jagged Spines" },
        { nx: 0.08, ny: 0.04, label: "Mottled Glow Nodules" },
        { nx: 0.24, ny: 0.06, label: "No Vertical Stripes" }
      ]
    },
    {
      id: "sapphire_chromis",
      commonName: "Sapphire Reef Chromis",
      scientificName: "Chromis cyanea",
      category: "fish",
      categoryLabel: "Coral Reef Ichthyology",
      textureKey: "spec_sapphire_chromis",
      assetPath: "assets/sprites/fish_sapphire_chromis.png",
      tag: "RARE",
      glowColor: 4576255,
      fieldNote: "Agile twilight reef swimmer with a smooth dorsal fin, deeply forked crescent tail, and glowing cyan spots.",
      path: [true, false, false, true],
      hotspots: [
        { nx: -0.32, ny: 0, label: "Deeply Forked Crescent Tail" },
        { nx: 0.04, ny: -0.14, label: "Smooth Low Dorsal Fin" },
        { nx: 0.06, ny: 0.04, label: "Bioluminescent Cyan Spots" }
      ]
    },
    {
      id: "sunburst_butterfly",
      commonName: "Sunburst Butterflyfish",
      scientificName: "Chaetodon solis",
      category: "fish",
      categoryLabel: "Coral Reef Ichthyology",
      textureKey: "spec_sunburst_butterfly",
      assetPath: "assets/sprites/fish_sunburst_butterfly.png",
      tag: "COMMON",
      glowColor: 16236107,
      fieldNote: "Golden disc-shaped coral grazer with a smooth continuous dorsal fin, rounded fan tail, and dark eye band.",
      path: [true, false, false, false],
      hotspots: [
        { nx: -0.32, ny: 0.02, label: "Rounded Fan Tail Fin" },
        { nx: 0, ny: -0.22, label: "Smooth Continuous Fin" },
        { nx: 0.24, ny: -0.02, label: "Dark Sepia Eye Band" }
      ]
    }
  ];
  var SPECIMEN_BY_ID = Object.fromEntries(
    SPECIMENS.map((s) => [s.id, s])
  );
  var DICHOTOMOUS_TREE = {
    root: {
      id: "root",
      stepNumber: 1,
      question: "Is this an animal specimen (bilateral body with eyes, legs, or fins) rather than a botanical leaf?",
      tip: "Inspect for eyes, segmented limbs, or fins vs. woody plant veins.",
      yesLabel: "Animal body plan",
      noLabel: "Botanical leaf",
      yesCrumb: "Animalia",
      noCrumb: "Plantae (Leaf)",
      yesNext: "animal_limbs",
      noNext: "leaf_margin"
    },
    // ---- Animal Branch ----
    animal_limbs: {
      id: "animal_limbs",
      stepNumber: 2,
      question: "Does the specimen have six segmented legs and hardened wing covers (elytra)?",
      tip: "Compare jointed arthropod legs & antennae against scales, gills, and fins.",
      yesLabel: "Segmented legs (Beetle)",
      noLabel: "Fins & gills (Fish)",
      yesCrumb: "Coleoptera",
      noCrumb: "Reef Fish",
      yesNext: "beetle_horns",
      noNext: "fish_dorsal"
    },
    // ---- Beetle Sub-Branch ----
    beetle_horns: {
      id: "beetle_horns",
      stepNumber: 3,
      question: "Does the head display prominent curved horns or antler-like pincers?",
      tip: "Move the lens to the anterior head to inspect for mandibles or a horn.",
      yesLabel: "Horned / Pincers",
      noLabel: "Smooth rounded head",
      yesCrumb: "Horned",
      noCrumb: "Hornless",
      yesNext: "beetle_horned_spots",
      noNext: "beetle_smooth_ridges"
    },
    beetle_horned_spots: {
      id: "beetle_horned_spots",
      stepNumber: 4,
      question: "Are the wing covers dotted with glowing emerald bioluminescent spots?",
      tip: "Examine the elytra surface closely under the magnifying lens.",
      yesLabel: "Glowing emerald spots",
      noLabel: "Solid matte black",
      yesCrumb: "Bioluminescent",
      noCrumb: "Matte Onyx",
      yesNext: "species:emerald_stag",
      noNext: "species:obsidian_rhino"
    },
    beetle_smooth_ridges: {
      id: "beetle_smooth_ridges",
      stepNumber: 4,
      question: "Are the wing covers marked with metallic gold longitudinal ridges (venation)?",
      tip: "Distinguish parallel gold ridges from smooth red spotted elytra.",
      yesLabel: "Gold parallel ridges",
      noLabel: "Crimson w/ dark spots",
      yesCrumb: "Gold Venation",
      noCrumb: "Spotted Red",
      yesNext: "species:gilded_scarab",
      noNext: "species:crimson_lady"
    },
    // ---- Leaf Sub-Branch ----
    leaf_margin: {
      id: "leaf_margin",
      stepNumber: 2,
      question: "Are the outer leaf margins sharply serrated (saw-toothed)?",
      tip: "Trace the outer edge of the leaf blade under the brass lens.",
      yesLabel: "Serrated / Toothed",
      noLabel: "Smooth / Entire",
      yesCrumb: "Serrated Edge",
      noCrumb: "Smooth Edge",
      yesNext: "leaf_venation",
      noNext: "leaf_fenestra"
    },
    leaf_venation: {
      id: "leaf_venation",
      stepNumber: 3,
      question: "Do the major veins radiate outward from a single base point (palmate star shape)?",
      tip: "Compare star-like palmate lobes against a single central pinnate midrib.",
      yesLabel: "Palmate (Star-lobed)",
      noLabel: "Pinnate (Central midrib)",
      yesCrumb: "Palmate Veins",
      noCrumb: "Pinnate Veins",
      yesNext: "species:starlight_canopy",
      noNext: "species:fire_nettle"
    },
    leaf_fenestra: {
      id: "leaf_fenestra",
      stepNumber: 3,
      question: "Does the leaf blade contain natural fenestrated holes or deep splits?",
      tip: "Look across the center of the blade for oval perforations.",
      yesLabel: "Holes & deep splits",
      noLabel: "Solid intact oval",
      yesCrumb: "Fenestrated",
      noCrumb: "Intact Blade",
      yesNext: "species:moonlit_fenestra",
      noNext: "species:peacock_calathea"
    },
    // ---- Reef Fish Sub-Branch ----
    fish_dorsal: {
      id: "fish_dorsal",
      stepNumber: 3,
      question: "Does the dorsal fin feature prominent venomous spiky or elongated feather-like spines?",
      tip: "Inspect the upper ridge along the fish\u2019s back for separated spiky rays.",
      yesLabel: "Spiny venomous rays",
      noLabel: "Smooth dorsal fin",
      yesCrumb: "Venomous Spines",
      noCrumb: "Smooth Dorsal",
      yesNext: "fish_stripes",
      noNext: "fish_tail"
    },
    fish_stripes: {
      id: "fish_stripes",
      stepNumber: 4,
      question: "Does the body show bold vertical crimson-and-ivory warning stripes?",
      tip: "Compare crisp zebra-like crimson bands against mottled mossy camouflage.",
      yesLabel: "Vertical crimson bands",
      noLabel: "Mottled amber nodules",
      yesCrumb: "Banded",
      noCrumb: "Mottled",
      yesNext: "species:twilight_lion",
      noNext: "species:lantern_stone"
    },
    fish_tail: {
      id: "fish_tail",
      stepNumber: 4,
      question: "Is the tail fin deeply forked into a crescent moon shape with glowing cyan spots?",
      tip: "Inspect the caudal tail shape and flank coloration.",
      yesLabel: "Forked crescent tail",
      noLabel: "Rounded fan tail",
      yesCrumb: "Forked Tail",
      noCrumb: "Fan Tail",
      yesNext: "species:sapphire_chromis",
      noNext: "species:sunburst_butterfly"
    }
  };

  // src/ui/FieldJournalUI.ts
  var FieldJournalUI = class {
    hudBar;
    playfieldLayer;
    titleOverlay;
    summaryOverlay;
    hudReputation;
    hudCataloged;
    hudQuarantine;
    hudTimer;
    pillTimer;
    pillReputation;
    btnMute;
    paceStatus;
    paceSeconds;
    paceFill;
    lensHint;
    ledgerCategory;
    ledgerPlate;
    breadcrumbTrail;
    questionStep;
    questionText;
    traitTip;
    btnYes;
    btnNo;
    btnYesSub;
    btnNoSub;
    feedbackBanner;
    ledgerStreak;
    ledgerScore;
    btnStart;
    btnReplay;
    titleControlNote;
    summaryKicker;
    summaryTitle;
    summaryDesc;
    sumScore;
    sumCataloged;
    sumBest;
    summaryCatalogList;
    constructor(handlers) {
      this.hudBar = document.getElementById("hud-bar");
      this.playfieldLayer = document.getElementById("playfield-layer");
      this.titleOverlay = document.getElementById("title-overlay");
      this.summaryOverlay = document.getElementById("summary-overlay");
      this.hudReputation = document.getElementById("hud-reputation");
      this.hudCataloged = document.getElementById("hud-cataloged");
      this.hudQuarantine = document.getElementById("hud-quarantine");
      this.hudTimer = document.getElementById("hud-timer");
      this.pillTimer = document.getElementById("pill-timer");
      this.pillReputation = document.getElementById("pill-reputation");
      this.btnMute = document.getElementById("btn-mute");
      this.paceStatus = document.getElementById("pace-status");
      this.paceSeconds = document.getElementById("pace-seconds");
      this.paceFill = document.getElementById("pace-fill");
      this.lensHint = document.getElementById("lens-hint");
      this.ledgerCategory = document.getElementById("ledger-category");
      this.ledgerPlate = document.getElementById("ledger-plate");
      this.breadcrumbTrail = document.getElementById("breadcrumb-trail");
      this.questionStep = document.getElementById("question-step");
      this.questionText = document.getElementById("question-text");
      this.traitTip = document.getElementById("trait-tip");
      this.btnYes = document.getElementById("btn-yes");
      this.btnNo = document.getElementById("btn-no");
      this.btnYesSub = document.getElementById("btn-yes-sub");
      this.btnNoSub = document.getElementById("btn-no-sub");
      this.feedbackBanner = document.getElementById("feedback-banner");
      this.ledgerStreak = document.getElementById("ledger-streak");
      this.ledgerScore = document.getElementById("ledger-score");
      this.btnStart = document.getElementById("btn-start");
      this.btnReplay = document.getElementById("btn-replay");
      this.titleControlNote = document.getElementById("title-control-note");
      this.summaryKicker = document.getElementById("summary-kicker");
      this.summaryTitle = document.getElementById("summary-title");
      this.summaryDesc = document.getElementById("summary-desc");
      this.sumScore = document.getElementById("sum-score");
      this.sumCataloged = document.getElementById("sum-cataloged");
      this.sumBest = document.getElementById("sum-best");
      this.summaryCatalogList = document.getElementById("summary-catalog-list");
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isCoarse) {
        this.titleControlNote.textContent = "Drag magnifying lens over specimen \u2022 Tap YES or NO to classify";
        this.lensHint.textContent = "Drag magnifying glass across specimen to inspect traits";
      }
      this.btnStart.addEventListener("click", () => handlers.onStart());
      this.btnReplay.addEventListener("click", () => handlers.onReplay());
      this.btnYes.addEventListener("click", () => handlers.onAnswer(true));
      this.btnNo.addEventListener("click", () => handlers.onAnswer(false));
      this.btnMute.addEventListener("click", () => handlers.onToggleMute());
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
    }
    showTitle() {
      this.titleOverlay.classList.add("visible");
      this.summaryOverlay.classList.remove("visible");
      this.hudBar.classList.remove("visible");
      this.playfieldLayer.classList.remove("visible");
    }
    showPlaying() {
      this.titleOverlay.classList.remove("visible");
      this.summaryOverlay.classList.remove("visible");
      this.hudBar.classList.add("visible");
      this.playfieldLayer.classList.add("visible");
    }
    showSummary(summary) {
      this.titleOverlay.classList.remove("visible");
      this.hudBar.classList.remove("visible");
      this.playfieldLayer.classList.remove("visible");
      this.summaryOverlay.classList.add("visible");
      this.summaryKicker.textContent = summary.victory ? "Expedition Triumphant" : "Expedition Concluded";
      this.summaryTitle.textContent = summary.victory ? "All 12 Species Archived!" : "Museum Deadline Reached";
      this.summaryDesc.textContent = `${summary.reason} Accuracy: ${summary.accuracyPct}% \u2022 Final Reputation: ${summary.reputation}.`;
      this.sumScore.textContent = String(summary.score);
      this.sumCataloged.textContent = `${summary.catalogedIds.length}/${summary.totalSpecies}`;
      this.sumBest.textContent = String(summary.highScore);
      this.summaryCatalogList.innerHTML = "";
      if (summary.catalogedIds.length === 0) {
        const empty = document.createElement("span");
        empty.textContent = "No specimens completed this expedition. Inspect closely under the lens!";
        this.summaryCatalogList.appendChild(empty);
      } else {
        for (const id of summary.catalogedIds) {
          const spec = SPECIMEN_BY_ID[id];
          if (!spec) continue;
          const chip = document.createElement("span");
          chip.className = "catalog-chip";
          chip.innerHTML = `<strong>${spec.commonName}</strong> <em>(${spec.scientificName})</em>`;
          this.summaryCatalogList.appendChild(chip);
        }
      }
    }
    updateHud(state, maxTurnGrace) {
      this.hudReputation.textContent = String(Math.max(0, Math.round(state.reputation)));
      this.hudCataloged.textContent = `${state.catalogedCount}/${state.totalSpecies}`;
      this.hudQuarantine.textContent = String(state.quarantinedCount);
      const secs = Math.max(0, Math.ceil(state.deadlineRemaining));
      const mm = String(Math.floor(secs / 60)).padStart(2, "0");
      const ss = String(secs % 60).padStart(2, "0");
      this.hudTimer.textContent = `${mm}:${ss}`;
      this.pillTimer.classList.toggle("panic", state.inPanic || secs <= 25);
      this.pillReputation.classList.toggle("panic", state.reputation <= 30);
      const ratio = Math.max(0, Math.min(1, state.turnGraceRemaining / Math.max(1, maxTurnGrace)));
      this.paceFill.style.width = `${Math.round(ratio * 100)}%`;
      this.paceFill.classList.toggle("danger", state.inPanic);
      this.paceFill.classList.toggle("warn", !state.inPanic && ratio < 0.4);
      this.paceStatus.textContent = state.inPanic ? "DEADLINE PANIC (-2 PTS)" : "Inspection Pace";
      this.paceSeconds.textContent = state.inPanic ? "HURRY!" : `${Math.ceil(state.turnGraceRemaining)}s`;
      this.ledgerStreak.textContent = `Streak: ${state.streak}`;
      this.ledgerScore.textContent = `Research Pts: ${state.score}`;
    }
    renderNode(node, plateNumber, crumbs, isReinspection) {
      this.ledgerCategory.textContent = isReinspection ? `Re-Inspection \u2014 Gate ${node.stepNumber}` : `Dichotomous Key \u2014 Gate ${node.stepNumber}`;
      this.ledgerPlate.textContent = `PLATE #${String(plateNumber).padStart(2, "0")}`;
      this.breadcrumbTrail.innerHTML = "";
      if (crumbs.length === 0) {
        const startCrumb = document.createElement("span");
        startCrumb.className = "crumb";
        startCrumb.textContent = "Unclassified Specimen";
        this.breadcrumbTrail.appendChild(startCrumb);
      } else {
        for (const c of crumbs) {
          const el = document.createElement("span");
          el.className = "crumb";
          el.textContent = `\u2713 ${c}`;
          this.breadcrumbTrail.appendChild(el);
        }
      }
      this.questionStep.textContent = `Observable Trait Gate ${node.stepNumber}`;
      this.questionText.textContent = node.question;
      this.traitTip.textContent = node.tip;
      this.btnYesSub.textContent = node.yesLabel;
      this.btnNoSub.textContent = node.noLabel;
    }
    setButtonsEnabled(enabled) {
      this.btnYes.disabled = !enabled;
      this.btnNo.disabled = !enabled;
    }
    clearFeedback() {
      this.feedbackBanner.className = "feedback-banner";
      this.feedbackBanner.innerHTML = "";
    }
    showCatalogedBanner(specimen, bonusPts) {
      const tagClass = specimen.tag.toLowerCase();
      this.feedbackBanner.className = "feedback-banner visible success";
      this.feedbackBanner.innerHTML = `
      <div>
        <strong>CATALOGED!</strong> +${bonusPts} Research Pts
        <span class="badge ${tagClass}">${specimen.tag}</span>
      </div>
      <div class="species-binomial">${specimen.commonName} \u2014 ${specimen.scientificName}</div>
      <div>${specimen.fieldNote}</div>
    `;
    }
    showQuarantineBanner(expectedLabel, penaltyRep) {
      this.feedbackBanner.className = "feedback-banner visible quarantine";
      this.feedbackBanner.innerHTML = `
      <div><strong>SPECIMEN QUARANTINED!</strong> (-${penaltyRep} Reputation \u2022 Next Turn Rushed)</div>
      <div>Mismatched trait gate \u2014 observed trait was <strong>${expectedLabel}</strong>. Returned to Field Tents for re-inspection.</div>
    `;
    }
    setLensHotspotHint(label) {
      if (label) {
        this.lensHint.textContent = `Observed Trait: ${label}`;
      } else {
        const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
        this.lensHint.textContent = isCoarse ? "Drag magnifying glass across specimen to inspect traits" : "Move magnifying lens over specimen to inspect fine traits";
      }
    }
  };

  // src/scenes/SafariDeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var EXPEDITION_DEADLINE_SEC = 180;
  var BASE_TURN_GRACE_SEC = 16;
  var RUSHED_TURN_GRACE_SEC = 11;
  var REPUTATION_START = 100;
  var REPUTATION_PENALTY = 15;
  var PANIC_DRAIN_INTERVAL_SEC = 3;
  var SafariDeskScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    onHighScoreUpdate;
    // Game progression state
    screen = "title";
    paused = false;
    score = 0;
    highScore = 0;
    reputation = REPUTATION_START;
    deadlineRemaining = EXPEDITION_DEADLINE_SEC;
    turnGraceRemaining = BASE_TURN_GRACE_SEC;
    currentMaxGrace = BASE_TURN_GRACE_SEC;
    panicDrainAccum = 0;
    inPanic = false;
    streak = 0;
    totalAnswers = 0;
    correctAnswers = 0;
    queue = [];
    catalogedIds = [];
    quarantinedSet = /* @__PURE__ */ new Set();
    currentSpecimen = null;
    currentNodeId = "root";
    stepIndex = 0;
    crumbs = [];
    plateCounter = 1;
    transitionLock = false;
    transitionTimer = 0;
    pendingNextAction = null;
    rushNextEntry = false;
    // Layout metrics (computed in layoutScene)
    plateX = 320;
    plateY = 360;
    plateScale = 0.65;
    lensRadius = 78;
    lensX = 320;
    lensY = 360;
    targetLensX = 320;
    targetLensY = 360;
    pointerActive = false;
    lastHotspotLabel = null;
    // Display objects
    bgImage;
    glowGfx;
    watercolorGfx;
    specimenSprite;
    lensCanvasTex;
    lensCanvasImg;
    lensGlassGfx;
    magnifierFrame;
    glintGfx;
    stampSprite;
    quarantineGfx;
    hotspotGfx;
    atmosphereGfx;
    sparksGfx;
    hotspotText;
    // Atmospheric & celebration pools
    fireflies = [];
    rainDrops = [];
    rainRipples = [];
    fogWisps = [];
    sparks = [];
    blooms = [];
    glintProgress = -1;
    elapsedSec = 0;
    gamepadPrevButtons = [false, false, false, false];
    boundResizeHandler;
    boundKeyHandler;
    constructor() {
      super("SafariDeskScene");
    }
    configure(audio, ui, initialHighScore, onHighScoreUpdate) {
      this.audio = audio;
      this.ui = ui;
      this.highScore = initialHighScore;
      this.onHighScoreUpdate = onHighScoreUpdate;
    }
    preload() {
      this.load.image("camp_desk", "assets/backgrounds/camp_desk.png");
      this.load.image("magnifier_frame", "assets/sprites/magnifier_frame.png");
      this.load.image("museum_stamp", "assets/sprites/museum_stamp.png");
      for (const s of SPECIMENS) {
        this.load.image(s.textureKey, s.assetPath);
      }
    }
    create() {
      this.transitionLock = false;
      this.pendingNextAction = null;
      this.sparks = [];
      this.blooms = [];
      this.glintProgress = -1;
      this.bgImage = this.add.image(0, 0, "camp_desk").setDepth(0);
      this.watercolorGfx = this.add.graphics().setDepth(2);
      this.glowGfx = this.add.graphics().setDepth(3);
      this.specimenSprite = this.add.image(0, 0, SPECIMENS[0].textureKey).setDepth(5).setVisible(true);
      if (this.textures.exists("optical_lens_canvas")) {
        this.lensCanvasTex = this.textures.get("optical_lens_canvas");
      } else {
        this.lensCanvasTex = this.textures.createCanvas("optical_lens_canvas", 256, 256);
      }
      this.lensCanvasImg = this.add.image(0, 0, "optical_lens_canvas").setDepth(8);
      this.lensGlassGfx = this.add.graphics().setDepth(9);
      this.magnifierFrame = this.add.image(0, 0, "magnifier_frame").setOrigin(0.3115, 0.285).setDepth(10);
      this.glintGfx = this.add.graphics().setDepth(11);
      this.stampSprite = this.add.image(0, 0, "museum_stamp").setDepth(12).setAlpha(0).setScale(0.5);
      this.quarantineGfx = this.add.graphics().setDepth(13);
      this.hotspotGfx = this.add.graphics().setDepth(14);
      this.hotspotText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f8eed6",
        backgroundColor: "#241911",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 1).setDepth(15).setVisible(false);
      this.sparksGfx = this.add.graphics().setDepth(16);
      this.atmosphereGfx = this.add.graphics().setDepth(17);
      this.initAtmosphere();
      this.layoutScene();
      this.boundResizeHandler = () => this.layoutScene();
      this.scale.on("resize", this.boundResizeHandler);
      this.input.on("pointermove", (p) => {
        if (this.screen !== "playing" && this.screen !== "title") return;
        this.pointerActive = true;
        this.setLensTargetClamped(p.x, p.y);
      });
      this.input.on("pointerdown", (p) => {
        this.pointerActive = true;
        this.setLensTargetClamped(p.x, p.y);
      });
      this.boundKeyHandler = (e) => {
        if (e.repeat) return;
        const k = e.key.toLowerCase();
        if (k === "m") {
          const muted = this.audio.toggleMute();
          this.ui.setMutedLabel(muted);
          return;
        }
        if (this.screen === "title" && (k === "enter" || k === " ")) {
          e.preventDefault();
          this.startNewExpedition();
          return;
        }
        if (this.screen === "gameover" && (k === "enter" || k === " ")) {
          e.preventDefault();
          this.startNewExpedition();
          return;
        }
        if (this.screen === "playing" && !this.transitionLock) {
          if (k === "y" || k === "arrowleft") {
            this.answerGate(true);
          } else if (k === "n" || k === "arrowright") {
            this.answerGate(false);
          }
        }
      };
      window.addEventListener("keydown", this.boundKeyHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
        }
        if (this.boundKeyHandler) {
          window.removeEventListener("keydown", this.boundKeyHandler);
        }
      });
      this.currentSpecimen = SPECIMENS[0];
      this.applySpecimenTexture(this.currentSpecimen);
      this.ui.showTitle();
    }
    initAtmosphere() {
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      this.fireflies = [];
      for (let i = 0; i < 18; i++) {
        this.fireflies.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 18,
          phase: Math.random() * Math.PI * 2,
          radius: 2 + Math.random() * 2.4,
          color: i % 3 === 0 ? 6222550 : 15069292
        });
      }
      this.rainDrops = [];
      for (let i = 0; i < 34; i++) {
        this.rainDrops.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 14 + Math.random() * 18,
          speed: 380 + Math.random() * 220,
          alpha: 0.14 + Math.random() * 0.18
        });
      }
      this.fogWisps = [];
      for (let i = 0; i < 7; i++) {
        this.fogWisps.push({
          x: Math.random() * w,
          y: i / 7 * h,
          rx: 150 + Math.random() * 140,
          ry: 45 + Math.random() * 45,
          speed: 10 + Math.random() * 14,
          alpha: 0.045 + Math.random() * 0.04
        });
      }
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (!this.bgImage || w <= 0 || h <= 0) return;
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(coverScale);
      const isPortrait = h > w && w < 720;
      if (isPortrait) {
        this.plateX = w * 0.5;
        this.plateY = h * 0.27;
        const minDim = Math.min(w * 0.72, h * 0.34);
        this.plateScale = minDim / 512;
        this.lensRadius = Math.max(46, Math.min(72, minDim * 0.34));
      } else {
        this.plateX = w * 0.295;
        this.plateY = h * 0.49;
        const availW = w * 0.34;
        const availH = h * 0.56;
        const targetSize = Math.min(availW, availH, 360);
        this.plateScale = Math.max(0.32, targetSize / 512);
        this.lensRadius = Math.max(50, Math.min(84, targetSize * 0.24));
      }
      this.specimenSprite.setPosition(this.plateX, this.plateY).setScale(this.plateScale);
      this.lensCanvasImg.setDisplaySize(this.lensRadius * 2, this.lensRadius * 2);
      const frameScale = this.lensRadius / 106;
      this.magnifierFrame.setScale(frameScale);
      if (!this.pointerActive) {
        this.lensX = this.plateX + this.lensRadius * 0.35;
        this.lensY = this.plateY - this.lensRadius * 0.25;
        this.targetLensX = this.lensX;
        this.targetLensY = this.lensY;
      } else {
        this.setLensTargetClamped(this.targetLensX, this.targetLensY);
      }
      this.updateLensVisuals();
    }
    setLensTargetClamped(x, y) {
      const reach = 256 * this.plateScale + 42;
      this.targetLensX = import_phaser.default.Math.Clamp(x, this.plateX - reach, this.plateX + reach);
      this.targetLensY = import_phaser.default.Math.Clamp(y, this.plateY - reach, this.plateY + reach);
    }
    // ==================== EXPEDITION LIFECYCLE ====================
    startNewExpedition() {
      void this.audio.unlockAndStart();
      this.audio.playPageFlip();
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.reputation = REPUTATION_START;
      this.deadlineRemaining = EXPEDITION_DEADLINE_SEC;
      this.turnGraceRemaining = BASE_TURN_GRACE_SEC;
      this.currentMaxGrace = BASE_TURN_GRACE_SEC;
      this.panicDrainAccum = 0;
      this.inPanic = false;
      this.streak = 0;
      this.totalAnswers = 0;
      this.correctAnswers = 0;
      this.catalogedIds = [];
      this.quarantinedSet.clear();
      this.plateCounter = 1;
      this.transitionLock = false;
      this.pendingNextAction = null;
      this.rushNextEntry = false;
      this.sparks = [];
      this.blooms = [];
      this.glintProgress = -1;
      const beetles = SPECIMENS.filter((s) => s.category === "beetle").map((s) => s.id);
      const leaves = SPECIMENS.filter((s) => s.category === "leaf").map((s) => s.id);
      const fish = SPECIMENS.filter((s) => s.category === "fish").map((s) => s.id);
      import_phaser.default.Utils.Array.Shuffle(beetles);
      import_phaser.default.Utils.Array.Shuffle(leaves);
      import_phaser.default.Utils.Array.Shuffle(fish);
      this.queue = [];
      for (let i = 0; i < 4; i++) {
        this.queue.push(beetles[i], leaves[i], fish[i]);
      }
      this.ui.showPlaying();
      this.loadNextSpecimen();
    }
    loadNextSpecimen() {
      this.transitionLock = false;
      this.pendingNextAction = null;
      this.ui.clearFeedback();
      this.ui.setButtonsEnabled(true);
      this.stampSprite.setAlpha(0);
      this.quarantineGfx.clear();
      if (this.queue.length === 0) {
        this.finishExpedition(true, "Every specimen in the jungle camp has been accurately archived!");
        return;
      }
      const nextId = this.queue.shift();
      const spec = SPECIMEN_BY_ID[nextId];
      this.currentSpecimen = spec;
      this.currentNodeId = "root";
      this.stepIndex = 0;
      this.crumbs = [];
      const isReinspection = this.quarantinedSet.has(spec.id);
      this.currentMaxGrace = this.rushNextEntry ? RUSHED_TURN_GRACE_SEC : BASE_TURN_GRACE_SEC;
      this.turnGraceRemaining = this.currentMaxGrace;
      this.rushNextEntry = false;
      this.inPanic = false;
      this.panicDrainAccum = 0;
      this.applySpecimenTexture(spec);
      this.specimenSprite.setAlpha(0).setPosition(this.plateX - 36, this.plateY);
      this.tweens.add({
        targets: this.specimenSprite,
        x: this.plateX,
        alpha: 1,
        duration: 280,
        ease: "Cubic.Out"
      });
      const node = DICHOTOMOUS_TREE[this.currentNodeId];
      this.ui.renderNode(node, this.plateCounter, this.crumbs, isReinspection);
      this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);
    }
    applySpecimenTexture(spec) {
      this.specimenSprite.setTexture(spec.textureKey).setScale(this.plateScale);
      this.updateLensVisuals();
    }
    // ==================== BINARY GATE LOGIC ====================
    getExpectedAnswer() {
      if (this.screen !== "playing" || !this.currentSpecimen) return null;
      if (this.stepIndex >= this.currentSpecimen.path.length) return null;
      return this.currentSpecimen.path[this.stepIndex];
    }
    answerGate(choice) {
      if (this.screen !== "playing" || this.transitionLock || !this.currentSpecimen) return;
      void this.audio.unlockAndStart();
      const node = DICHOTOMOUS_TREE[this.currentNodeId];
      const expected = this.currentSpecimen.path[this.stepIndex];
      this.totalAnswers++;
      if (choice === expected) {
        this.correctAnswers++;
        this.turnGraceRemaining = this.currentMaxGrace;
        this.inPanic = false;
        this.panicDrainAccum = 0;
        this.crumbs.push(choice ? node.yesCrumb : node.noCrumb);
        const nextTarget = choice ? node.yesNext : node.noNext;
        if (nextTarget.startsWith("species:")) {
          this.handleSpecimenCataloged(this.currentSpecimen);
        } else {
          this.audio.playGateStep();
          this.currentNodeId = nextTarget;
          this.stepIndex++;
          const nextNode = DICHOTOMOUS_TREE[this.currentNodeId];
          this.ui.renderNode(
            nextNode,
            this.plateCounter,
            this.crumbs,
            this.quarantinedSet.has(this.currentSpecimen.id)
          );
          this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);
        }
      } else {
        this.handleWrongTraitChoice(expected ? node.yesLabel : node.noLabel);
      }
    }
    handleSpecimenCataloged(spec) {
      this.transitionLock = true;
      this.ui.setButtonsEnabled(false);
      this.quarantinedSet.delete(spec.id);
      if (!this.catalogedIds.includes(spec.id)) {
        this.catalogedIds.push(spec.id);
      }
      this.streak++;
      const rarityBonus = spec.tag === "RARE" ? 40 : spec.tag === "VENOMOUS" ? 30 : 15;
      const speedBonus = Math.round(this.turnGraceRemaining * 2);
      const streakBonus = Math.min(50, (this.streak - 1) * 10);
      const gained = 100 + rarityBonus + speedBonus + streakBonus;
      this.score += gained;
      this.reputation = Math.min(100, this.reputation + 5);
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.onHighScoreUpdate(this.highScore);
      }
      this.audio.playCatalogCelebration();
      this.triggerMuseumStamp();
      this.triggerMagnifierGlint();
      this.triggerWatercolorWash(spec.glowColor);
      this.ui.showCatalogedBanner(spec, gained);
      this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);
      this.plateCounter++;
      this.transitionTimer = 1.65;
      this.pendingNextAction = () => {
        this.audio.playPageFlip();
        this.loadNextSpecimen();
      };
    }
    handleWrongTraitChoice(expectedLabel) {
      if (!this.currentSpecimen) return;
      this.transitionLock = true;
      this.ui.setButtonsEnabled(false);
      this.audio.playWrongChoice();
      this.streak = 0;
      this.reputation = Math.max(0, this.reputation - REPUTATION_PENALTY);
      this.rushNextEntry = true;
      const specId = this.currentSpecimen.id;
      this.quarantinedSet.add(specId);
      const insertIdx = Math.min(2, this.queue.length);
      this.queue.splice(insertIdx, 0, specId);
      this.cameras.main.shake(180, 6e-3);
      this.drawQuarantineFlash();
      this.tweens.add({
        targets: this.specimenSprite,
        x: this.plateX - 64,
        alpha: 0.2,
        duration: 420,
        ease: "Quad.In"
      });
      this.ui.showQuarantineBanner(expectedLabel, REPUTATION_PENALTY);
      this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);
      if (this.reputation <= 0) {
        this.transitionTimer = 1.1;
        this.pendingNextAction = () => this.finishExpedition(
          false,
          "Research funding was depleted after repeated specimen mislabeling."
        );
        return;
      }
      this.transitionTimer = 1.45;
      this.pendingNextAction = () => {
        this.audio.playPageFlip();
        this.loadNextSpecimen();
      };
    }
    finishExpedition(victory, reason) {
      this.screen = "gameover";
      this.transitionLock = false;
      this.pendingNextAction = null;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.onHighScoreUpdate(this.highScore);
      }
      const accuracyPct = this.totalAnswers > 0 ? Math.round(this.correctAnswers / this.totalAnswers * 100) : 100;
      const summary = {
        victory,
        reason,
        score: this.score,
        highScore: this.highScore,
        catalogedIds: [...this.catalogedIds],
        totalSpecies: SPECIMENS.length,
        reputation: Math.round(this.reputation),
        accuracyPct
      };
      this.ui.showSummary(summary);
    }
    // ==================== CELEBRATORY & SETBACK VFX ====================
    triggerMuseumStamp() {
      const sx = this.plateX + 82 * this.plateScale + 18;
      const sy = this.plateY + 95 * this.plateScale + 14;
      const finalScale = Math.max(0.24, this.plateScale * 0.44);
      this.stampSprite.setPosition(sx, sy).setRotation(-0.18).setAlpha(0.95).setScale(finalScale * 1.85);
      this.tweens.add({
        targets: this.stampSprite,
        scale: finalScale,
        duration: 180,
        ease: "Back.Out",
        onComplete: () => {
          this.cameras.main.shake(110, 4e-3);
          for (let i = 0; i < 26; i++) {
            const ang = Math.PI * 2 * i / 26 + (Math.random() - 0.5) * 0.25;
            const spd = 75 + Math.random() * 145;
            this.sparks.push({
              x: sx,
              y: sy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.35,
              color: i % 2 === 0 ? 16242027 : 5697720,
              size: 2 + Math.random() * 3
            });
          }
        }
      });
    }
    triggerMagnifierGlint() {
      this.glintProgress = 0;
    }
    triggerWatercolorWash(accentColor) {
      const palette = [accentColor, 3717257, 5155038, 15249483, 14051483];
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI * 2 * i / 6 + Math.random() * 0.5;
        const dist = 35 + Math.random() * 85;
        this.blooms.push({
          x: this.plateX + Math.cos(ang) * dist,
          y: this.plateY + Math.sin(ang) * dist,
          r: 12,
          maxR: 65 + Math.random() * 75,
          color: palette[i % palette.length],
          alpha: 0.26,
          life: 0,
          maxLife: 1.45 + Math.random() * 0.3
        });
      }
    }
    drawQuarantineFlash() {
      this.quarantineGfx.clear();
      const r = 135 * this.plateScale + 24;
      this.quarantineGfx.lineStyle(5, 11019557, 0.78);
      this.quarantineGfx.strokeCircle(this.plateX, this.plateY, r);
      this.quarantineGfx.lineStyle(4, 11019557, 0.65);
      this.quarantineGfx.beginPath();
      this.quarantineGfx.moveTo(this.plateX - r * 0.55, this.plateY - r * 0.55);
      this.quarantineGfx.lineTo(this.plateX + r * 0.55, this.plateY + r * 0.55);
      this.quarantineGfx.moveTo(this.plateX + r * 0.55, this.plateY - r * 0.55);
      this.quarantineGfx.lineTo(this.plateX - r * 0.55, this.plateY + r * 0.55);
      this.quarantineGfx.strokePath();
    }
    // ==================== UPDATE & DETERMINISTIC SIM ====================
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedSec += dt;
      this.pollGamepad(dt);
      if (!this.pointerActive) {
        const orbit = 55 * this.plateScale;
        this.targetLensX = this.plateX + Math.cos(this.elapsedSec * 0.7) * orbit;
        this.targetLensY = this.plateY + Math.sin(this.elapsedSec * 1.1) * (orbit * 0.65);
      }
      const lerp = Math.min(1, dt * 14);
      this.lensX += (this.targetLensX - this.lensX) * lerp;
      this.lensY += (this.targetLensY - this.lensY) * lerp;
      if (this.screen === "playing") {
        if (this.transitionLock) {
          this.transitionTimer -= dt;
          if (this.transitionTimer <= 0 && this.pendingNextAction) {
            const fn = this.pendingNextAction;
            this.pendingNextAction = null;
            fn();
          }
        } else {
          this.deadlineRemaining = Math.max(0, this.deadlineRemaining - dt);
          if (this.deadlineRemaining <= 0) {
            this.finishExpedition(
              false,
              "The museum courier departed before all specimens could be classified."
            );
            return;
          }
          if (this.turnGraceRemaining > 0) {
            this.turnGraceRemaining = Math.max(0, this.turnGraceRemaining - dt);
          } else {
            this.inPanic = true;
            this.panicDrainAccum += dt;
            if (this.panicDrainAccum >= PANIC_DRAIN_INTERVAL_SEC) {
              this.panicDrainAccum -= PANIC_DRAIN_INTERVAL_SEC;
              this.score = Math.max(0, this.score - 2);
              this.audio.playPanicTick();
            }
          }
          this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);
        }
      }
      this.updateLensVisuals();
      this.updateHotspots();
      this.updateAtmosphereAndVfx(dt);
    }
    pollGamepad(dt) {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const ax = Math.abs(pad.axes[0] || 0) > 0.18 ? pad.axes[0] : 0;
      const ay = Math.abs(pad.axes[1] || 0) > 0.18 ? pad.axes[1] : 0;
      if (ax !== 0 || ay !== 0) {
        this.pointerActive = true;
        this.setLensTargetClamped(this.targetLensX + ax * 260 * dt, this.targetLensY + ay * 260 * dt);
      }
      const aDown = Boolean(pad.buttons[0]?.pressed);
      const bDown = Boolean(pad.buttons[1]?.pressed);
      const startDown = Boolean(pad.buttons[9]?.pressed);
      if (this.screen === "playing" && !this.transitionLock) {
        if (aDown && !this.gamepadPrevButtons[0]) this.answerGate(true);
        if (bDown && !this.gamepadPrevButtons[1]) this.answerGate(false);
      } else if (aDown && !this.gamepadPrevButtons[0] || startDown && !this.gamepadPrevButtons[2]) {
        this.startNewExpedition();
      }
      this.gamepadPrevButtons[0] = aDown;
      this.gamepadPrevButtons[1] = bDown;
      this.gamepadPrevButtons[2] = startDown;
    }
    updateLensVisuals() {
      const zoomFactor = 2.25;
      const texSize = 256;
      const half = texSize / 2;
      this.lensCanvasImg.setPosition(this.lensX, this.lensY);
      this.magnifierFrame.setPosition(this.lensX, this.lensY);
      const ctx = this.lensCanvasTex.context;
      ctx.clearRect(0, 0, texSize, texSize);
      ctx.save();
      ctx.beginPath();
      ctx.arc(half, half, half - 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#f5ead2";
      ctx.fillRect(0, 0, texSize, texSize);
      if (this.currentSpecimen && this.specimenSprite.alpha > 0.02) {
        const tex = this.textures.get(this.currentSpecimen.textureKey);
        const srcImg = tex?.getSourceImage();
        if (srcImg && srcImg.width > 0) {
          const imgW = srcImg.width;
          const imgH = srcImg.height;
          const pxPerWorld = half / Math.max(1, this.lensRadius);
          const drawW = imgW * this.plateScale * zoomFactor * pxPerWorld;
          const drawH = imgH * this.plateScale * zoomFactor * pxPerWorld;
          const dx = (this.specimenSprite.x - this.lensX) * zoomFactor * pxPerWorld;
          const dy = (this.specimenSprite.y - this.lensY) * zoomFactor * pxPerWorld;
          ctx.globalAlpha = this.specimenSprite.alpha;
          ctx.drawImage(srcImg, half + dx - drawW / 2, half + dy - drawH / 2, drawW, drawH);
          ctx.globalAlpha = 1;
        }
      }
      const fogPulse = 0.24 + Math.sin(this.elapsedSec * 1.4) * 0.06;
      const fogGrad = ctx.createRadialGradient(half, half, half * 0.56, half, half, half);
      fogGrad.addColorStop(0, "rgba(220, 245, 236, 0)");
      fogGrad.addColorStop(0.76, `rgba(210, 238, 228, ${fogPulse * 0.35})`);
      fogGrad.addColorStop(1, `rgba(195, 230, 220, ${fogPulse})`);
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, texSize, texSize);
      ctx.restore();
      this.lensCanvasTex.refresh();
      this.lensGlassGfx.clear();
      this.lensGlassGfx.lineStyle(2.5, 16777215, 0.42);
      this.lensGlassGfx.beginPath();
      this.lensGlassGfx.arc(
        this.lensX,
        this.lensY,
        this.lensRadius * 0.78,
        import_phaser.default.Math.DegToRad(210),
        import_phaser.default.Math.DegToRad(262)
      );
      this.lensGlassGfx.strokePath();
      this.lensGlassGfx.lineStyle(1, 3877404, 0.26);
      this.lensGlassGfx.lineBetween(this.lensX - 10, this.lensY, this.lensX + 10, this.lensY);
      this.lensGlassGfx.lineBetween(this.lensX, this.lensY - 10, this.lensX, this.lensY + 10);
    }
    updateHotspots() {
      this.hotspotGfx.clear();
      if (!this.currentSpecimen || this.screen !== "playing" || this.transitionLock) {
        this.hotspotText.setVisible(false);
        return;
      }
      const specDim = 512 * this.plateScale;
      let activeLabel = null;
      let activeX = 0;
      let activeY = 0;
      for (const h of this.currentSpecimen.hotspots) {
        const hx = this.plateX + h.nx * specDim;
        const hy = this.plateY + h.ny * specDim;
        const dist = import_phaser.default.Math.Distance.Between(this.lensX, this.lensY, hx, hy);
        const pulse = 0.35 + 0.25 * Math.sin(this.elapsedSec * 3.2 + hx);
        this.hotspotGfx.fillStyle(this.currentSpecimen.glowColor, pulse);
        this.hotspotGfx.fillCircle(hx, hy, 4.5);
        if (dist <= this.lensRadius * 0.65 && !activeLabel) {
          activeLabel = h.label;
          activeX = hx;
          activeY = hy;
          this.hotspotGfx.lineStyle(2, 16242027, 0.9);
          this.hotspotGfx.strokeCircle(hx, hy, 11);
        }
      }
      if (activeLabel) {
        if (activeLabel !== this.lastHotspotLabel) {
          this.audio.playLensFocus();
          this.lastHotspotLabel = activeLabel;
          this.ui.setLensHotspotHint(activeLabel);
        }
        this.hotspotText.setText(activeLabel).setPosition(
          import_phaser.default.Math.Clamp(activeX, 110, this.scale.width * 0.48),
          Math.max(76, activeY - 18)
        ).setVisible(true);
      } else {
        if (this.lastHotspotLabel !== null) {
          this.lastHotspotLabel = null;
          this.ui.setLensHotspotHint(null);
        }
        this.hotspotText.setVisible(false);
      }
    }
    updateAtmosphereAndVfx(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.glowGfx.clear();
      if (this.currentSpecimen) {
        const pulse = 0.14 + Math.sin(this.elapsedSec * 2.2) * 0.05;
        const glowR = 145 * this.plateScale + 28;
        this.glowGfx.fillStyle(this.currentSpecimen.glowColor, pulse * 0.55);
        this.glowGfx.fillCircle(this.plateX, this.plateY, glowR);
        this.glowGfx.fillStyle(this.currentSpecimen.glowColor, pulse);
        this.glowGfx.fillCircle(this.plateX, this.plateY, glowR * 0.62);
      }
      this.watercolorGfx.clear();
      for (let i = this.blooms.length - 1; i >= 0; i--) {
        const b = this.blooms[i];
        b.life += dt;
        const p = b.life / b.maxLife;
        if (p >= 1) {
          this.blooms.splice(i, 1);
          continue;
        }
        const easeOut = 1 - Math.pow(1 - p, 3);
        const rad = b.r + (b.maxR - b.r) * easeOut;
        const a = b.alpha * (1 - p * 0.75);
        this.watercolorGfx.fillStyle(b.color, a);
        this.watercolorGfx.fillCircle(b.x, b.y, rad);
        this.watercolorGfx.lineStyle(2, b.color, a * 1.4);
        this.watercolorGfx.strokeCircle(b.x, b.y, rad * 0.92);
      }
      this.glintGfx.clear();
      if (this.glintProgress >= 0) {
        this.glintProgress += dt * 1.85;
        if (this.glintProgress > 1) {
          this.glintProgress = -1;
        } else {
          const sweepX = this.plateX - 180 + this.glintProgress * 360;
          const alpha = Math.sin(this.glintProgress * Math.PI) * 0.75;
          this.glintGfx.lineStyle(18, 16775388, alpha * 0.45);
          this.glintGfx.lineBetween(sweepX - 55, this.plateY + 130, sweepX + 55, this.plateY - 130);
          this.glintGfx.lineStyle(5, 16777215, alpha * 0.9);
          this.glintGfx.lineBetween(sweepX - 55, this.plateY + 130, sweepX + 55, this.plateY - 130);
        }
      }
      this.sparksGfx.clear();
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.95;
        s.vy *= 0.95;
        const a = 1 - s.life / s.maxLife;
        this.sparksGfx.fillStyle(s.color, a);
        this.sparksGfx.fillCircle(s.x, s.y, s.size * a + 0.8);
      }
      this.atmosphereGfx.clear();
      for (const f of this.fogWisps) {
        f.x += f.speed * dt;
        if (f.x - f.rx > w) f.x = -f.rx;
        this.atmosphereGfx.fillStyle(14217190, f.alpha);
        this.atmosphereGfx.fillEllipse(f.x, f.y, f.rx * 2, f.ry * 2);
      }
      for (const r of this.rainDrops) {
        r.x -= r.speed * 0.22 * dt;
        r.y += r.speed * dt;
        if (r.y > h + 20 || r.x < -20) {
          r.x = Math.random() * (w + 120);
          r.y = -20 - Math.random() * 60;
          if (Math.random() < 0.28 && this.rainRipples.length < 14) {
            const edgeX = Math.random() < 0.5 ? Math.random() * w * 0.12 : w - Math.random() * w * 0.12;
            this.rainRipples.push({
              x: edgeX,
              y: Math.random() * h,
              r: 2,
              maxR: 16 + Math.random() * 14,
              alpha: 0.35
            });
          }
        }
        this.atmosphereGfx.lineStyle(1.2, 13101296, r.alpha);
        this.atmosphereGfx.lineBetween(r.x, r.y, r.x + r.len * 0.22, r.y - r.len);
      }
      for (let i = this.rainRipples.length - 1; i >= 0; i--) {
        const rp = this.rainRipples[i];
        rp.r += 28 * dt;
        rp.alpha -= 0.45 * dt;
        if (rp.alpha <= 0 || rp.r >= rp.maxR) {
          this.rainRipples.splice(i, 1);
          continue;
        }
        this.atmosphereGfx.lineStyle(1.2, 12576752, rp.alpha);
        this.atmosphereGfx.strokeCircle(rp.x, rp.y, rp.r);
      }
      for (const ff of this.fireflies) {
        ff.phase += dt * 2.3;
        ff.x += (ff.vx + Math.sin(ff.phase) * 14) * dt;
        ff.y += (ff.vy + Math.cos(ff.phase * 0.8) * 10) * dt;
        if (ff.x < -10) ff.x = w + 10;
        if (ff.x > w + 10) ff.x = -10;
        if (ff.y < -10) ff.y = h + 10;
        if (ff.y > h + 10) ff.y = -10;
        const glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(ff.phase * 1.4));
        this.atmosphereGfx.fillStyle(ff.color, glow * 0.22);
        this.atmosphereGfx.fillCircle(ff.x, ff.y, ff.radius * 4.2);
        this.atmosphereGfx.fillStyle(ff.color, glow * 0.85);
        this.atmosphereGfx.fillCircle(ff.x, ff.y, ff.radius);
      }
    }
    // ==================== STATE SNAPSHOT & HANDLE ====================
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: Math.max(0, Math.ceil(this.reputation / REPUTATION_PENALTY)),
        reputation: Math.round(this.reputation),
        catalogedCount: this.catalogedIds.length,
        totalSpecies: SPECIMENS.length,
        quarantinedCount: this.quarantinedSet.size,
        deadlineRemaining: Number(this.deadlineRemaining.toFixed(2)),
        turnGraceRemaining: Number(this.turnGraceRemaining.toFixed(2)),
        inPanic: this.inPanic,
        streak: this.streak,
        currentSpecimenId: this.currentSpecimen?.id ?? null,
        currentNodeId: this.currentNodeId,
        highScore: this.highScore,
        player: { x: Math.round(this.lensX), y: Math.round(this.lensY) }
      };
    }
    setPaused(p) {
      this.paused = p;
    }
  };

  // src/main.ts
  var HIGH_SCORE_KEY = "dks_high_score_v1";
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const savedHigh = await loadState(HIGH_SCORE_KEY, 0);
    const initialHighScore = Number.isFinite(savedHigh) ? savedHigh : 0;
    const audio = new SafariAudio();
    const deskScene = new SafariDeskScene();
    const ui = new FieldJournalUI({
      onStart: () => deskScene.startNewExpedition(),
      onReplay: () => deskScene.startNewExpedition(),
      onAnswer: (choice) => deskScene.answerGate(choice),
      onToggleMute: () => {
        const muted = audio.toggleMute();
        ui.setMutedLabel(muted);
      }
    });
    ui.setMutedLabel(audio.isMuted());
    deskScene.configure(audio, ui, initialHighScore, (newHigh) => {
      void saveState(HIGH_SCORE_KEY, newHigh);
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#141c17",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [deskScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
          deskScene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          deskScene.setPaused(false);
        });
      }
    });
    window.game = {
      get state() {
        return deskScene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          deskScene.stepSimulation(dt);
        }
      },
      pause() {
        deskScene.setPaused(true);
      },
      resume() {
        deskScene.setPaused(false);
      },
      startGame() {
        deskScene.startNewExpedition();
      },
      answerGate(choice) {
        deskScene.answerGate(choice);
      },
      getExpectedAnswer() {
        return deskScene.getExpectedAnswer();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUFDRzRhcC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvdGF4b25vbXkudHMiLCAiLi4vc3JjL3VpL0ZpZWxkSm91cm5hbFVJLnRzIiwgIi4uL3NyYy9zY2VuZXMvU2FmYXJpRGVza1NjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYWZhcmlBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRmllbGRKb3VybmFsVUkgfSBmcm9tICcuL3VpL0ZpZWxkSm91cm5hbFVJJztcbmltcG9ydCB7IFNhZmFyaURlc2tTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1NhZmFyaURlc2tTY2VuZSc7XG5cbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2Rrc19oaWdoX3Njb3JlX3YxJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBzYXZlZEhpZ2ggPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCk7XG4gIGNvbnN0IGluaXRpYWxIaWdoU2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWRIaWdoKSA/IHNhdmVkSGlnaCA6IDA7XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgU2FmYXJpQXVkaW8oKTtcbiAgY29uc3QgZGVza1NjZW5lID0gbmV3IFNhZmFyaURlc2tTY2VuZSgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IEZpZWxkSm91cm5hbFVJKHtcbiAgICBvblN0YXJ0OiAoKSA9PiBkZXNrU2NlbmUuc3RhcnROZXdFeHBlZGl0aW9uKCksXG4gICAgb25SZXBsYXk6ICgpID0+IGRlc2tTY2VuZS5zdGFydE5ld0V4cGVkaXRpb24oKSxcbiAgICBvbkFuc3dlcjogKGNob2ljZTogYm9vbGVhbikgPT4gZGVza1NjZW5lLmFuc3dlckdhdGUoY2hvaWNlKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkuc2V0TXV0ZWRMYWJlbChtdXRlZCk7XG4gICAgfSxcbiAgfSk7XG4gIHVpLnNldE11dGVkTGFiZWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBkZXNrU2NlbmUuY29uZmlndXJlKGF1ZGlvLCB1aSwgaW5pdGlhbEhpZ2hTY29yZSwgKG5ld0hpZ2g6IG51bWJlcikgPT4ge1xuICAgIHZvaWQgc2F2ZVN0YXRlKEhJR0hfU0NPUkVfS0VZLCBuZXdIaWdoKTtcbiAgfSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTQxYzE3JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgICB9LFxuICAgIHNjZW5lOiBbZGVza1NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgZGVza1NjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBkZXNrU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZGVza1NjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZGVza1NjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZGVza1NjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGRlc2tTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgZGVza1NjZW5lLnN0YXJ0TmV3RXhwZWRpdGlvbigpO1xuICAgIH0sXG4gICAgYW5zd2VyR2F0ZShjaG9pY2U6IGJvb2xlYW4pIHtcbiAgICAgIGRlc2tTY2VuZS5hbnN3ZXJHYXRlKGNob2ljZSk7XG4gICAgfSxcbiAgICBnZXRFeHBlY3RlZEFuc3dlcigpIHtcbiAgICAgIHJldHVybiBkZXNrU2NlbmUuZ2V0RXhwZWN0ZWRBbnN3ZXIoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vanVuZ2xlX2NhbXBfYmdtLm1wMycsXG4gIHBhZ2VfZmxpcDogJ2Fzc2V0cy9hdWRpby9wYWdlX2ZsaXAud2F2JyxcbiAgZ2F0ZV95ZXM6ICdhc3NldHMvYXVkaW8vZ2F0ZV95ZXMud2F2JyxcbiAgc3RhbXBfdGh1ZDogJ2Fzc2V0cy9hdWRpby9zdGFtcF90aHVkLndhdicsXG4gIHdhdGVyY29sb3JfY2hpbWU6ICdhc3NldHMvYXVkaW8vd2F0ZXJjb2xvcl9jaGltZS53YXYnLFxuICB3cm9uZ19jaG9pY2U6ICdhc3NldHMvYXVkaW8vd3JvbmdfY2hvaWNlLndhdicsXG4gIGxlbnNfc2xpZGU6ICdhc3NldHMvYXVkaW8vbGVuc19zbGlkZS53YXYnLFxuICBwYW5pY190aWNrOiAnYXNzZXRzL2F1ZGlvL3BhbmljX3RpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTYWZhcmlBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdka3NfbXV0ZWRfdjEnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA3MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyB1bmxvY2tBbmRTdGFydCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGFnZUZsaXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncGFnZV9mbGlwJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5R2F0ZVN0ZXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZ2F0ZV95ZXMnLCB7IHZvbHVtZTogMC42Miwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDYXRhbG9nQ2VsZWJyYXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3RhbXBfdGh1ZCcsIHsgdm9sdW1lOiAwLjg1LCBqaXR0ZXI6IDAuMDMgfSk7XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5tZ3IucGxheVNmeCgnd2F0ZXJjb2xvcl9jaGltZScsIHsgdm9sdW1lOiAwLjYyLCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgfSwgMTEwKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V3JvbmdDaG9pY2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnd3JvbmdfY2hvaWNlJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TGVuc0ZvY3VzKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2xlbnNfc2xpZGUnLCB7IHZvbHVtZTogMC4yNCwgaml0dGVyOiAwLjEsIG1pbkdhcE1zOiAyNjAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBhbmljVGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwYW5pY190aWNrJywgeyB2b2x1bWU6IDAuMzUsIG1pbkdhcE1zOiA4NTAgfSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBEaWNob3RvbW91c05vZGUsIFNwZWNpbWVuIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1BFQ0lNRU5TOiBTcGVjaW1lbltdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PT09PSBSQUlORk9SRVNUIEJFRVRMRVMgKDQpID09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2VtZXJhbGRfc3RhZycsXG4gICAgY29tbW9uTmFtZTogJ0VtZXJhbGQgU3RhZyBCZWV0bGUnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnRHluYXN0ZXMgc21hcmFnZHVzJyxcbiAgICBjYXRlZ29yeTogJ2JlZXRsZScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1JhaW5mb3Jlc3QgQ29sZW9wdGVyYScsXG4gICAgdGV4dHVyZUtleTogJ3NwZWNfZW1lcmFsZF9zdGFnJyxcbiAgICBhc3NldFBhdGg6ICdhc3NldHMvc3ByaXRlcy9iZWV0bGVfZW1lcmFsZF9zdGFnLnBuZycsXG4gICAgdGFnOiAnUkFSRScsXG4gICAgZ2xvd0NvbG9yOiAweDNlZTZhOCxcbiAgICBmaWVsZE5vdGU6ICdOb2N0dXJuYWwgY2Fub3B5IGJlZXRsZSB3aG9zZSBnbG93aW5nIGVtZXJhbGQgZWx5dHJhIHNwb3RzIHNpZ25hbCBtYXRlcyB0aHJvdWdoIG1vbnNvb24gbWlzdC4nLFxuICAgIHBhdGg6IFt0cnVlLCB0cnVlLCB0cnVlLCB0cnVlXSxcbiAgICBob3RzcG90czogW1xuICAgICAgeyBueDogMCwgbnk6IC0wLjM0LCBsYWJlbDogJ0N1cnZlZCBQaW5jZXIgSG9ybnMnIH0sXG4gICAgICB7IG54OiAtMC4yNCwgbnk6IDAuMDYsIGxhYmVsOiAnU2VnbWVudGVkIEpvaW50ZWQgTGVncycgfSxcbiAgICAgIHsgbng6IDAuMDQsIG55OiAwLjE2LCBsYWJlbDogJ0dsb3dpbmcgRW1lcmFsZCBTcG90cycgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvYnNpZGlhbl9yaGlubycsXG4gICAgY29tbW9uTmFtZTogJ09ic2lkaWFuIFJoaW5vY2Vyb3MgQmVldGxlJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0dvbGlhdGh1cyBvbnl4JyxcbiAgICBjYXRlZ29yeTogJ2JlZXRsZScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1JhaW5mb3Jlc3QgQ29sZW9wdGVyYScsXG4gICAgdGV4dHVyZUtleTogJ3NwZWNfb2JzaWRpYW5fcmhpbm8nLFxuICAgIGFzc2V0UGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2JlZXRsZV9vYnNpZGlhbl9yaGluby5wbmcnLFxuICAgIHRhZzogJ1ZFTk9NT1VTJyxcbiAgICBnbG93Q29sb3I6IDB4Yjg4YTNiLFxuICAgIGZpZWxkTm90ZTogJ0hlYXZ5LWFybW9yZWQgaG9ybmVkIGJlZXRsZSBjYXBhYmxlIG9mIHNlY3JldGluZyBjYXVzdGljIGRlZmVuc2l2ZSBhbGthbG9pZHMgd2hlbiBtaXNpZGVudGlmaWVkLicsXG4gICAgcGF0aDogW3RydWUsIHRydWUsIHRydWUsIGZhbHNlXSxcbiAgICBob3RzcG90czogW1xuICAgICAgeyBueDogMCwgbnk6IC0wLjM2LCBsYWJlbDogJ1Byb21pbmVudCBDZXBoYWxpYyBIb3JuJyB9LFxuICAgICAgeyBueDogLTAuMjQsIG55OiAwLjA1LCBsYWJlbDogJ1NlZ21lbnRlZCBTcGlueSBMZWdzJyB9LFxuICAgICAgeyBueDogMC4wMiwgbnk6IDAuMTgsIGxhYmVsOiAnU29saWQgTWF0dGUgRWx5dHJhJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dpbGRlZF9zY2FyYWInLFxuICAgIGNvbW1vbk5hbWU6ICdHaWxkZWQgSmV3ZWwgU2NhcmFiJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0NocnlzaW5hIGF1cmVhJyxcbiAgICBjYXRlZ29yeTogJ2JlZXRsZScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1JhaW5mb3Jlc3QgQ29sZW9wdGVyYScsXG4gICAgdGV4dHVyZUtleTogJ3NwZWNfZ2lsZGVkX3NjYXJhYicsXG4gICAgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmVldGxlX2dpbGRlZF9zY2FyYWIucG5nJyxcbiAgICB0YWc6ICdSQVJFJyxcbiAgICBnbG93Q29sb3I6IDB4ZjRjZjY4LFxuICAgIGZpZWxkTm90ZTogJ1ByaXplZCBjbG91ZC1mb3Jlc3Qgc2NhcmFiIHdpdGggcGFyYWxsZWwgbWV0YWxsaWMgZ29sZCB3aW5nIHZlbmF0aW9uIGFuZCBhIHNtb290aCBob3JubGVzcyBoZWFkLicsXG4gICAgcGF0aDogW3RydWUsIHRydWUsIGZhbHNlLCB0cnVlXSxcbiAgICBob3RzcG90czogW1xuICAgICAgeyBueDogMCwgbnk6IC0wLjMsIGxhYmVsOiAnU21vb3RoIEhvcm5sZXNzIEhlYWQnIH0sXG4gICAgICB7IG54OiAtMC4yNiwgbnk6IDAuMDIsIGxhYmVsOiAnU2VnbWVudGVkIExlZ3MnIH0sXG4gICAgICB7IG54OiAwLjA0LCBueTogMC4xNCwgbGFiZWw6ICdHb2xkIExvbmdpdHVkaW5hbCBSaWRnZXMnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3JpbXNvbl9sYWR5JyxcbiAgICBjb21tb25OYW1lOiAnQ3JpbXNvbiBDYW5vcHkgTGFkeWJlZXRsZScsXG4gICAgc2NpZW50aWZpY05hbWU6ICdDb2NjaW5lbGxhIHJ1YnJhJyxcbiAgICBjYXRlZ29yeTogJ2JlZXRsZScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ1JhaW5mb3Jlc3QgQ29sZW9wdGVyYScsXG4gICAgdGV4dHVyZUtleTogJ3NwZWNfY3JpbXNvbl9sYWR5JyxcbiAgICBhc3NldFBhdGg6ICdhc3NldHMvc3ByaXRlcy9iZWV0bGVfY3JpbXNvbl9sYWR5LnBuZycsXG4gICAgdGFnOiAnQ09NTU9OJyxcbiAgICBnbG93Q29sb3I6IDB4ZjA2NTQzLFxuICAgIGZpZWxkTm90ZTogJ1Ntb290aC1oZWFkZWQgdmVybWlsaW9uIGJlZXRsZSB3aXRoIGRpc3RpbmN0IGRhcmsgaW5rIHNwb3RzIGFuZCBhcGhpZC1odW50aW5nIG1hbmRpYmxlcy4nLFxuICAgIHBhdGg6IFt0cnVlLCB0cnVlLCBmYWxzZSwgZmFsc2VdLFxuICAgIGhvdHNwb3RzOiBbXG4gICAgICB7IG54OiAwLCBueTogLTAuMjgsIGxhYmVsOiAnU21vb3RoIFJvdW5kZWQgSGVhZCcgfSxcbiAgICAgIHsgbng6IC0wLjI4LCBueTogMC4wNCwgbGFiZWw6ICdTZWdtZW50ZWQgSm9pbnRlZCBMZWdzJyB9LFxuICAgICAgeyBueDogMC4wNSwgbnk6IDAuMTIsIGxhYmVsOiAnRGFyayBTcG90cyAoTm8gUmlkZ2VzKScgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFRST1BJQ0FMIExFQVZFUyAoNCkgPT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnc3RhcmxpZ2h0X2Nhbm9weScsXG4gICAgY29tbW9uTmFtZTogJ1N0YXJsaWdodCBDYW5vcHkgTGVhZicsXG4gICAgc2NpZW50aWZpY05hbWU6ICdDZWNyb3BpYSBzdGVsbGEnLFxuICAgIGNhdGVnb3J5OiAnbGVhZicsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0JvdGFuaWNhbCBGbG9yYScsXG4gICAgdGV4dHVyZUtleTogJ3NwZWNfc3RhcmxpZ2h0X2Nhbm9weScsXG4gICAgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbGVhZl9zdGFybGlnaHRfY2Fub3B5LnBuZycsXG4gICAgdGFnOiAnUkFSRScsXG4gICAgZ2xvd0NvbG9yOiAweDRkZjJkOCxcbiAgICBmaWVsZE5vdGU6ICdGaXZlLWxvYmVkIHBhbG1hdGUgbGVhZiB3aG9zZSBzZXJyYXRlZCB0ZWV0aCBhbmQgYmlvbHVtaW5lc2NlbnQgdmVpbnMgcmFkaWF0ZSBmcm9tIG9uZSBiYXNlIHBvaW50LicsXG4gICAgcGF0aDogW2ZhbHNlLCB0cnVlLCB0cnVlXSxcbiAgICBob3RzcG90czogW1xuICAgICAgeyBueDogMCwgbnk6IDAuMDYsIGxhYmVsOiAnUGFsbWF0ZSBSYWRpYXRpbmcgVmVpbnMnIH0sXG4gICAgICB7IG54OiAwLjI4LCBueTogLTAuMTQsIGxhYmVsOiAnU2VycmF0ZWQgVG9vdGhlZCBNYXJnaW4nIH0sXG4gICAgICB7IG54OiAtMC4xOCwgbnk6IC0wLjIyLCBsYWJlbDogJ0dsb3dpbmcgQ3lhbiBWZW5hdGlvbicgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmaXJlX25ldHRsZScsXG4gICAgY29tbW9uTmFtZTogJ0ZpcmUtRWRnZSBOZXR0bGUgTGVhZicsXG4gICAgc2NpZW50aWZpY05hbWU6ICdVcnRpY2EgcHlyYScsXG4gICAgY2F0ZWdvcnk6ICdsZWFmJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQm90YW5pY2FsIEZsb3JhJyxcbiAgICB0ZXh0dXJlS2V5OiAnc3BlY19maXJlX25ldHRsZScsXG4gICAgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbGVhZl9maXJlX25ldHRsZS5wbmcnLFxuICAgIHRhZzogJ1ZFTk9NT1VTJyxcbiAgICBnbG93Q29sb3I6IDB4ZjI3ZDNiLFxuICAgIGZpZWxkTm90ZTogJ1Bpbm5hdGVseSB2ZWluZWQgc3RpbmdpbmcgbmV0dGxlIHdpdGggZmllcnkgb3JhbmdlIHNlcnJhdGVkIHRlZXRoXHUyMDE0aGFuZGxlIHdpdGggYnJhc3MgZm9yY2VwcyEnLFxuICAgIHBhdGg6IFtmYWxzZSwgdHJ1ZSwgZmFsc2VdLFxuICAgIGhvdHNwb3RzOiBbXG4gICAgICB7IG54OiAwLCBueTogMC4wLCBsYWJlbDogJ0NlbnRyYWwgUGlubmF0ZSBNaWRyaWInIH0sXG4gICAgICB7IG54OiAwLjIyLCBueTogLTAuMTIsIGxhYmVsOiAnRmllcnkgU2VycmF0ZWQgVGVldGgnIH0sXG4gICAgICB7IG54OiAtMC4xOCwgbnk6IDAuMTgsIGxhYmVsOiAnRmVhdGhlci1MaWtlIFNpZGUgVmVpbnMnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9vbmxpdF9mZW5lc3RyYScsXG4gICAgY29tbW9uTmFtZTogJ01vb25saXQgRmVuZXN0cmEgTGVhZicsXG4gICAgc2NpZW50aWZpY05hbWU6ICdNb25zdGVyYSBsdW5hJyxcbiAgICBjYXRlZ29yeTogJ2xlYWYnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdCb3RhbmljYWwgRmxvcmEnLFxuICAgIHRleHR1cmVLZXk6ICdzcGVjX21vb25saXRfZmVuZXN0cmEnLFxuICAgIGFzc2V0UGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2xlYWZfbW9vbmxpdF9mZW5lc3RyYS5wbmcnLFxuICAgIHRhZzogJ1JBUkUnLFxuICAgIGdsb3dDb2xvcjogMHg5Y2YwZDQsXG4gICAgZmllbGROb3RlOiAnU21vb3RoLW1hcmdpbmVkIGFyb2lkIGxlYWYgcGVyZm9yYXRlZCB3aXRoIG5hdHVyYWwgb3ZhbCBmZW5lc3RyYXRpb25zIHRoYXQgbGV0IG1vbnNvb24gcmFpbiBwYXNzIHRocm91Z2guJyxcbiAgICBwYXRoOiBbZmFsc2UsIGZhbHNlLCB0cnVlXSxcbiAgICBob3RzcG90czogW1xuICAgICAgeyBueDogMC4yOCwgbnk6IC0wLjA1LCBsYWJlbDogJ1Ntb290aCBVbmJyb2tlbiBNYXJnaW4nIH0sXG4gICAgICB7IG54OiAtMC4xNCwgbnk6IC0wLjA2LCBsYWJlbDogJ0ZlbmVzdHJhdGVkIEJsYWRlIEhvbGVzJyB9LFxuICAgICAgeyBueDogMC4xNCwgbnk6IDAuMTYsIGxhYmVsOiAnRGVlcCBOYXR1cmFsIFNwbGl0cycgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZWFjb2NrX2NhbGF0aGVhJyxcbiAgICBjb21tb25OYW1lOiAnQmlvbHVtaW5lc2NlbnQgUGVhY29jayBMZWFmJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0NhbGF0aGVhIGlyaWRlcycsXG4gICAgY2F0ZWdvcnk6ICdsZWFmJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQm90YW5pY2FsIEZsb3JhJyxcbiAgICB0ZXh0dXJlS2V5OiAnc3BlY19wZWFjb2NrX2NhbGF0aGVhJyxcbiAgICBhc3NldFBhdGg6ICdhc3NldHMvc3ByaXRlcy9sZWFmX3BlYWNvY2tfY2FsYXRoZWEucG5nJyxcbiAgICB0YWc6ICdDT01NT04nLFxuICAgIGdsb3dDb2xvcjogMHhkOTY2YzgsXG4gICAgZmllbGROb3RlOiAnSW50YWN0IG92YWwgdW5kZXJzdG9yeSBsZWFmIHdpdGggc21vb3RoIHVuYnJva2VuIGVkZ2VzIGFuZCBpcmlkZXNjZW50IG1hZ2VudGEtY3lhbiBmZWF0aGVyIGJhbmRzLicsXG4gICAgcGF0aDogW2ZhbHNlLCBmYWxzZSwgZmFsc2VdLFxuICAgIGhvdHNwb3RzOiBbXG4gICAgICB7IG54OiAwLjI0LCBueTogMC4wMiwgbGFiZWw6ICdTbW9vdGggRW50aXJlIE1hcmdpbicgfSxcbiAgICAgIHsgbng6IC0wLjA2LCBueTogLTAuMSwgbGFiZWw6ICdTb2xpZCBVbnNwbGl0IEJsYWRlJyB9LFxuICAgICAgeyBueDogMC4wNCwgbnk6IDAuMTQsIGxhYmVsOiAnTHVtaW5vdXMgRmVhdGhlciBTdHJpcGVzJyB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gUkVFRiBGSVNIICg0KSA9PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICd0d2lsaWdodF9saW9uJyxcbiAgICBjb21tb25OYW1lOiAnVHdpbGlnaHQgUmVlZiBMaW9uZmlzaCcsXG4gICAgc2NpZW50aWZpY05hbWU6ICdQdGVyb2lzIG5vY3RpcycsXG4gICAgY2F0ZWdvcnk6ICdmaXNoJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQ29yYWwgUmVlZiBJY2h0aHlvbG9neScsXG4gICAgdGV4dHVyZUtleTogJ3NwZWNfdHdpbGlnaHRfbGlvbicsXG4gICAgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvZmlzaF90d2lsaWdodF9saW9uLnBuZycsXG4gICAgdGFnOiAnVkVOT01PVVMnLFxuICAgIGdsb3dDb2xvcjogMHhlNjVjNWMsXG4gICAgZmllbGROb3RlOiAnQm9sZCBjcmltc29uLWFuZC1pdm9yeSB3YXJuaW5nIGJhbmRzIGFkdmVydGlzZSBpdHMgdmVub21vdXMgZWxvbmdhdGVkIGZlYXRoZXItbGlrZSBkb3JzYWwgc3BpbmVzLicsXG4gICAgcGF0aDogW3RydWUsIGZhbHNlLCB0cnVlLCB0cnVlXSxcbiAgICBob3RzcG90czogW1xuICAgICAgeyBueDogLTAuMDQsIG55OiAtMC4yNiwgbGFiZWw6ICdFbG9uZ2F0ZWQgU3BpbnkgRmluIFJheXMnIH0sXG4gICAgICB7IG54OiAwLjA2LCBueTogMC4wNiwgbGFiZWw6ICdDcmltc29uICYgSXZvcnkgU3RyaXBlcycgfSxcbiAgICAgIHsgbng6IDAuMjYsIG55OiAwLjAyLCBsYWJlbDogJ0dpbGwgQ292ZXIgJiBTY2FsZXMnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGFudGVybl9zdG9uZScsXG4gICAgY29tbW9uTmFtZTogJ0xhbnRlcm4gUmVlZiBTdG9uZWZpc2gnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnU3luYW5jZWlhIGx1bWluYScsXG4gICAgY2F0ZWdvcnk6ICdmaXNoJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQ29yYWwgUmVlZiBJY2h0aHlvbG9neScsXG4gICAgdGV4dHVyZUtleTogJ3NwZWNfbGFudGVybl9zdG9uZScsXG4gICAgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvZmlzaF9sYW50ZXJuX3N0b25lLnBuZycsXG4gICAgdGFnOiAnVkVOT01PVVMnLFxuICAgIGdsb3dDb2xvcjogMHhmMGI4NDksXG4gICAgZmllbGROb3RlOiAnQ2Ftb3VmbGFnZWQgdmVub21vdXMgYmVudGhpYyBmaXNoIGFybWVkIHdpdGggamFnZ2VkIGRvcnNhbCBzcGluZXMgYW5kIGdsb3dpbmcgYW1iZXIgbm9kdWxlcy4nLFxuICAgIHBhdGg6IFt0cnVlLCBmYWxzZSwgdHJ1ZSwgZmFsc2VdLFxuICAgIGhvdHNwb3RzOiBbXG4gICAgICB7IG54OiAtMC4wMiwgbnk6IC0wLjIsIGxhYmVsOiAnVmVub21vdXMgSmFnZ2VkIFNwaW5lcycgfSxcbiAgICAgIHsgbng6IDAuMDgsIG55OiAwLjA0LCBsYWJlbDogJ01vdHRsZWQgR2xvdyBOb2R1bGVzJyB9LFxuICAgICAgeyBueDogMC4yNCwgbnk6IDAuMDYsIGxhYmVsOiAnTm8gVmVydGljYWwgU3RyaXBlcycgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzYXBwaGlyZV9jaHJvbWlzJyxcbiAgICBjb21tb25OYW1lOiAnU2FwcGhpcmUgUmVlZiBDaHJvbWlzJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0Nocm9taXMgY3lhbmVhJyxcbiAgICBjYXRlZ29yeTogJ2Zpc2gnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdDb3JhbCBSZWVmIEljaHRoeW9sb2d5JyxcbiAgICB0ZXh0dXJlS2V5OiAnc3BlY19zYXBwaGlyZV9jaHJvbWlzJyxcbiAgICBhc3NldFBhdGg6ICdhc3NldHMvc3ByaXRlcy9maXNoX3NhcHBoaXJlX2Nocm9taXMucG5nJyxcbiAgICB0YWc6ICdSQVJFJyxcbiAgICBnbG93Q29sb3I6IDB4NDVkM2ZmLFxuICAgIGZpZWxkTm90ZTogJ0FnaWxlIHR3aWxpZ2h0IHJlZWYgc3dpbW1lciB3aXRoIGEgc21vb3RoIGRvcnNhbCBmaW4sIGRlZXBseSBmb3JrZWQgY3Jlc2NlbnQgdGFpbCwgYW5kIGdsb3dpbmcgY3lhbiBzcG90cy4nLFxuICAgIHBhdGg6IFt0cnVlLCBmYWxzZSwgZmFsc2UsIHRydWVdLFxuICAgIGhvdHNwb3RzOiBbXG4gICAgICB7IG54OiAtMC4zMiwgbnk6IDAuMCwgbGFiZWw6ICdEZWVwbHkgRm9ya2VkIENyZXNjZW50IFRhaWwnIH0sXG4gICAgICB7IG54OiAwLjA0LCBueTogLTAuMTQsIGxhYmVsOiAnU21vb3RoIExvdyBEb3JzYWwgRmluJyB9LFxuICAgICAgeyBueDogMC4wNiwgbnk6IDAuMDQsIGxhYmVsOiAnQmlvbHVtaW5lc2NlbnQgQ3lhbiBTcG90cycgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdW5idXJzdF9idXR0ZXJmbHknLFxuICAgIGNvbW1vbk5hbWU6ICdTdW5idXJzdCBCdXR0ZXJmbHlmaXNoJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ0NoYWV0b2RvbiBzb2xpcycsXG4gICAgY2F0ZWdvcnk6ICdmaXNoJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQ29yYWwgUmVlZiBJY2h0aHlvbG9neScsXG4gICAgdGV4dHVyZUtleTogJ3NwZWNfc3VuYnVyc3RfYnV0dGVyZmx5JyxcbiAgICBhc3NldFBhdGg6ICdhc3NldHMvc3ByaXRlcy9maXNoX3N1bmJ1cnN0X2J1dHRlcmZseS5wbmcnLFxuICAgIHRhZzogJ0NPTU1PTicsXG4gICAgZ2xvd0NvbG9yOiAweGY3YmU0YixcbiAgICBmaWVsZE5vdGU6ICdHb2xkZW4gZGlzYy1zaGFwZWQgY29yYWwgZ3JhemVyIHdpdGggYSBzbW9vdGggY29udGludW91cyBkb3JzYWwgZmluLCByb3VuZGVkIGZhbiB0YWlsLCBhbmQgZGFyayBleWUgYmFuZC4nLFxuICAgIHBhdGg6IFt0cnVlLCBmYWxzZSwgZmFsc2UsIGZhbHNlXSxcbiAgICBob3RzcG90czogW1xuICAgICAgeyBueDogLTAuMzIsIG55OiAwLjAyLCBsYWJlbDogJ1JvdW5kZWQgRmFuIFRhaWwgRmluJyB9LFxuICAgICAgeyBueDogMC4wLCBueTogLTAuMjIsIGxhYmVsOiAnU21vb3RoIENvbnRpbnVvdXMgRmluJyB9LFxuICAgICAgeyBueDogMC4yNCwgbnk6IC0wLjAyLCBsYWJlbDogJ0RhcmsgU2VwaWEgRXllIEJhbmQnIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTUEVDSU1FTl9CWV9JRDogUmVjb3JkPHN0cmluZywgU3BlY2ltZW4+ID0gT2JqZWN0LmZyb21FbnRyaWVzKFxuICBTUEVDSU1FTlMubWFwKChzKSA9PiBbcy5pZCwgc10pLFxuKTtcblxuZXhwb3J0IGNvbnN0IERJQ0hPVE9NT1VTX1RSRUU6IFJlY29yZDxzdHJpbmcsIERpY2hvdG9tb3VzTm9kZT4gPSB7XG4gIHJvb3Q6IHtcbiAgICBpZDogJ3Jvb3QnLFxuICAgIHN0ZXBOdW1iZXI6IDEsXG4gICAgcXVlc3Rpb246ICdJcyB0aGlzIGFuIGFuaW1hbCBzcGVjaW1lbiAoYmlsYXRlcmFsIGJvZHkgd2l0aCBleWVzLCBsZWdzLCBvciBmaW5zKSByYXRoZXIgdGhhbiBhIGJvdGFuaWNhbCBsZWFmPycsXG4gICAgdGlwOiAnSW5zcGVjdCBmb3IgZXllcywgc2VnbWVudGVkIGxpbWJzLCBvciBmaW5zIHZzLiB3b29keSBwbGFudCB2ZWlucy4nLFxuICAgIHllc0xhYmVsOiAnQW5pbWFsIGJvZHkgcGxhbicsXG4gICAgbm9MYWJlbDogJ0JvdGFuaWNhbCBsZWFmJyxcbiAgICB5ZXNDcnVtYjogJ0FuaW1hbGlhJyxcbiAgICBub0NydW1iOiAnUGxhbnRhZSAoTGVhZiknLFxuICAgIHllc05leHQ6ICdhbmltYWxfbGltYnMnLFxuICAgIG5vTmV4dDogJ2xlYWZfbWFyZ2luJyxcbiAgfSxcblxuICAvLyAtLS0tIEFuaW1hbCBCcmFuY2ggLS0tLVxuICBhbmltYWxfbGltYnM6IHtcbiAgICBpZDogJ2FuaW1hbF9saW1icycsXG4gICAgc3RlcE51bWJlcjogMixcbiAgICBxdWVzdGlvbjogJ0RvZXMgdGhlIHNwZWNpbWVuIGhhdmUgc2l4IHNlZ21lbnRlZCBsZWdzIGFuZCBoYXJkZW5lZCB3aW5nIGNvdmVycyAoZWx5dHJhKT8nLFxuICAgIHRpcDogJ0NvbXBhcmUgam9pbnRlZCBhcnRocm9wb2QgbGVncyAmIGFudGVubmFlIGFnYWluc3Qgc2NhbGVzLCBnaWxscywgYW5kIGZpbnMuJyxcbiAgICB5ZXNMYWJlbDogJ1NlZ21lbnRlZCBsZWdzIChCZWV0bGUpJyxcbiAgICBub0xhYmVsOiAnRmlucyAmIGdpbGxzIChGaXNoKScsXG4gICAgeWVzQ3J1bWI6ICdDb2xlb3B0ZXJhJyxcbiAgICBub0NydW1iOiAnUmVlZiBGaXNoJyxcbiAgICB5ZXNOZXh0OiAnYmVldGxlX2hvcm5zJyxcbiAgICBub05leHQ6ICdmaXNoX2RvcnNhbCcsXG4gIH0sXG5cbiAgLy8gLS0tLSBCZWV0bGUgU3ViLUJyYW5jaCAtLS0tXG4gIGJlZXRsZV9ob3Juczoge1xuICAgIGlkOiAnYmVldGxlX2hvcm5zJyxcbiAgICBzdGVwTnVtYmVyOiAzLFxuICAgIHF1ZXN0aW9uOiAnRG9lcyB0aGUgaGVhZCBkaXNwbGF5IHByb21pbmVudCBjdXJ2ZWQgaG9ybnMgb3IgYW50bGVyLWxpa2UgcGluY2Vycz8nLFxuICAgIHRpcDogJ01vdmUgdGhlIGxlbnMgdG8gdGhlIGFudGVyaW9yIGhlYWQgdG8gaW5zcGVjdCBmb3IgbWFuZGlibGVzIG9yIGEgaG9ybi4nLFxuICAgIHllc0xhYmVsOiAnSG9ybmVkIC8gUGluY2VycycsXG4gICAgbm9MYWJlbDogJ1Ntb290aCByb3VuZGVkIGhlYWQnLFxuICAgIHllc0NydW1iOiAnSG9ybmVkJyxcbiAgICBub0NydW1iOiAnSG9ybmxlc3MnLFxuICAgIHllc05leHQ6ICdiZWV0bGVfaG9ybmVkX3Nwb3RzJyxcbiAgICBub05leHQ6ICdiZWV0bGVfc21vb3RoX3JpZGdlcycsXG4gIH0sXG4gIGJlZXRsZV9ob3JuZWRfc3BvdHM6IHtcbiAgICBpZDogJ2JlZXRsZV9ob3JuZWRfc3BvdHMnLFxuICAgIHN0ZXBOdW1iZXI6IDQsXG4gICAgcXVlc3Rpb246ICdBcmUgdGhlIHdpbmcgY292ZXJzIGRvdHRlZCB3aXRoIGdsb3dpbmcgZW1lcmFsZCBiaW9sdW1pbmVzY2VudCBzcG90cz8nLFxuICAgIHRpcDogJ0V4YW1pbmUgdGhlIGVseXRyYSBzdXJmYWNlIGNsb3NlbHkgdW5kZXIgdGhlIG1hZ25pZnlpbmcgbGVucy4nLFxuICAgIHllc0xhYmVsOiAnR2xvd2luZyBlbWVyYWxkIHNwb3RzJyxcbiAgICBub0xhYmVsOiAnU29saWQgbWF0dGUgYmxhY2snLFxuICAgIHllc0NydW1iOiAnQmlvbHVtaW5lc2NlbnQnLFxuICAgIG5vQ3J1bWI6ICdNYXR0ZSBPbnl4JyxcbiAgICB5ZXNOZXh0OiAnc3BlY2llczplbWVyYWxkX3N0YWcnLFxuICAgIG5vTmV4dDogJ3NwZWNpZXM6b2JzaWRpYW5fcmhpbm8nLFxuICB9LFxuICBiZWV0bGVfc21vb3RoX3JpZGdlczoge1xuICAgIGlkOiAnYmVldGxlX3Ntb290aF9yaWRnZXMnLFxuICAgIHN0ZXBOdW1iZXI6IDQsXG4gICAgcXVlc3Rpb246ICdBcmUgdGhlIHdpbmcgY292ZXJzIG1hcmtlZCB3aXRoIG1ldGFsbGljIGdvbGQgbG9uZ2l0dWRpbmFsIHJpZGdlcyAodmVuYXRpb24pPycsXG4gICAgdGlwOiAnRGlzdGluZ3Vpc2ggcGFyYWxsZWwgZ29sZCByaWRnZXMgZnJvbSBzbW9vdGggcmVkIHNwb3R0ZWQgZWx5dHJhLicsXG4gICAgeWVzTGFiZWw6ICdHb2xkIHBhcmFsbGVsIHJpZGdlcycsXG4gICAgbm9MYWJlbDogJ0NyaW1zb24gdy8gZGFyayBzcG90cycsXG4gICAgeWVzQ3J1bWI6ICdHb2xkIFZlbmF0aW9uJyxcbiAgICBub0NydW1iOiAnU3BvdHRlZCBSZWQnLFxuICAgIHllc05leHQ6ICdzcGVjaWVzOmdpbGRlZF9zY2FyYWInLFxuICAgIG5vTmV4dDogJ3NwZWNpZXM6Y3JpbXNvbl9sYWR5JyxcbiAgfSxcblxuICAvLyAtLS0tIExlYWYgU3ViLUJyYW5jaCAtLS0tXG4gIGxlYWZfbWFyZ2luOiB7XG4gICAgaWQ6ICdsZWFmX21hcmdpbicsXG4gICAgc3RlcE51bWJlcjogMixcbiAgICBxdWVzdGlvbjogJ0FyZSB0aGUgb3V0ZXIgbGVhZiBtYXJnaW5zIHNoYXJwbHkgc2VycmF0ZWQgKHNhdy10b290aGVkKT8nLFxuICAgIHRpcDogJ1RyYWNlIHRoZSBvdXRlciBlZGdlIG9mIHRoZSBsZWFmIGJsYWRlIHVuZGVyIHRoZSBicmFzcyBsZW5zLicsXG4gICAgeWVzTGFiZWw6ICdTZXJyYXRlZCAvIFRvb3RoZWQnLFxuICAgIG5vTGFiZWw6ICdTbW9vdGggLyBFbnRpcmUnLFxuICAgIHllc0NydW1iOiAnU2VycmF0ZWQgRWRnZScsXG4gICAgbm9DcnVtYjogJ1Ntb290aCBFZGdlJyxcbiAgICB5ZXNOZXh0OiAnbGVhZl92ZW5hdGlvbicsXG4gICAgbm9OZXh0OiAnbGVhZl9mZW5lc3RyYScsXG4gIH0sXG4gIGxlYWZfdmVuYXRpb246IHtcbiAgICBpZDogJ2xlYWZfdmVuYXRpb24nLFxuICAgIHN0ZXBOdW1iZXI6IDMsXG4gICAgcXVlc3Rpb246ICdEbyB0aGUgbWFqb3IgdmVpbnMgcmFkaWF0ZSBvdXR3YXJkIGZyb20gYSBzaW5nbGUgYmFzZSBwb2ludCAocGFsbWF0ZSBzdGFyIHNoYXBlKT8nLFxuICAgIHRpcDogJ0NvbXBhcmUgc3Rhci1saWtlIHBhbG1hdGUgbG9iZXMgYWdhaW5zdCBhIHNpbmdsZSBjZW50cmFsIHBpbm5hdGUgbWlkcmliLicsXG4gICAgeWVzTGFiZWw6ICdQYWxtYXRlIChTdGFyLWxvYmVkKScsXG4gICAgbm9MYWJlbDogJ1Bpbm5hdGUgKENlbnRyYWwgbWlkcmliKScsXG4gICAgeWVzQ3J1bWI6ICdQYWxtYXRlIFZlaW5zJyxcbiAgICBub0NydW1iOiAnUGlubmF0ZSBWZWlucycsXG4gICAgeWVzTmV4dDogJ3NwZWNpZXM6c3RhcmxpZ2h0X2Nhbm9weScsXG4gICAgbm9OZXh0OiAnc3BlY2llczpmaXJlX25ldHRsZScsXG4gIH0sXG4gIGxlYWZfZmVuZXN0cmE6IHtcbiAgICBpZDogJ2xlYWZfZmVuZXN0cmEnLFxuICAgIHN0ZXBOdW1iZXI6IDMsXG4gICAgcXVlc3Rpb246ICdEb2VzIHRoZSBsZWFmIGJsYWRlIGNvbnRhaW4gbmF0dXJhbCBmZW5lc3RyYXRlZCBob2xlcyBvciBkZWVwIHNwbGl0cz8nLFxuICAgIHRpcDogJ0xvb2sgYWNyb3NzIHRoZSBjZW50ZXIgb2YgdGhlIGJsYWRlIGZvciBvdmFsIHBlcmZvcmF0aW9ucy4nLFxuICAgIHllc0xhYmVsOiAnSG9sZXMgJiBkZWVwIHNwbGl0cycsXG4gICAgbm9MYWJlbDogJ1NvbGlkIGludGFjdCBvdmFsJyxcbiAgICB5ZXNDcnVtYjogJ0ZlbmVzdHJhdGVkJyxcbiAgICBub0NydW1iOiAnSW50YWN0IEJsYWRlJyxcbiAgICB5ZXNOZXh0OiAnc3BlY2llczptb29ubGl0X2ZlbmVzdHJhJyxcbiAgICBub05leHQ6ICdzcGVjaWVzOnBlYWNvY2tfY2FsYXRoZWEnLFxuICB9LFxuXG4gIC8vIC0tLS0gUmVlZiBGaXNoIFN1Yi1CcmFuY2ggLS0tLVxuICBmaXNoX2RvcnNhbDoge1xuICAgIGlkOiAnZmlzaF9kb3JzYWwnLFxuICAgIHN0ZXBOdW1iZXI6IDMsXG4gICAgcXVlc3Rpb246ICdEb2VzIHRoZSBkb3JzYWwgZmluIGZlYXR1cmUgcHJvbWluZW50IHZlbm9tb3VzIHNwaWt5IG9yIGVsb25nYXRlZCBmZWF0aGVyLWxpa2Ugc3BpbmVzPycsXG4gICAgdGlwOiAnSW5zcGVjdCB0aGUgdXBwZXIgcmlkZ2UgYWxvbmcgdGhlIGZpc2hcdTIwMTlzIGJhY2sgZm9yIHNlcGFyYXRlZCBzcGlreSByYXlzLicsXG4gICAgeWVzTGFiZWw6ICdTcGlueSB2ZW5vbW91cyByYXlzJyxcbiAgICBub0xhYmVsOiAnU21vb3RoIGRvcnNhbCBmaW4nLFxuICAgIHllc0NydW1iOiAnVmVub21vdXMgU3BpbmVzJyxcbiAgICBub0NydW1iOiAnU21vb3RoIERvcnNhbCcsXG4gICAgeWVzTmV4dDogJ2Zpc2hfc3RyaXBlcycsXG4gICAgbm9OZXh0OiAnZmlzaF90YWlsJyxcbiAgfSxcbiAgZmlzaF9zdHJpcGVzOiB7XG4gICAgaWQ6ICdmaXNoX3N0cmlwZXMnLFxuICAgIHN0ZXBOdW1iZXI6IDQsXG4gICAgcXVlc3Rpb246ICdEb2VzIHRoZSBib2R5IHNob3cgYm9sZCB2ZXJ0aWNhbCBjcmltc29uLWFuZC1pdm9yeSB3YXJuaW5nIHN0cmlwZXM/JyxcbiAgICB0aXA6ICdDb21wYXJlIGNyaXNwIHplYnJhLWxpa2UgY3JpbXNvbiBiYW5kcyBhZ2FpbnN0IG1vdHRsZWQgbW9zc3kgY2Ftb3VmbGFnZS4nLFxuICAgIHllc0xhYmVsOiAnVmVydGljYWwgY3JpbXNvbiBiYW5kcycsXG4gICAgbm9MYWJlbDogJ01vdHRsZWQgYW1iZXIgbm9kdWxlcycsXG4gICAgeWVzQ3J1bWI6ICdCYW5kZWQnLFxuICAgIG5vQ3J1bWI6ICdNb3R0bGVkJyxcbiAgICB5ZXNOZXh0OiAnc3BlY2llczp0d2lsaWdodF9saW9uJyxcbiAgICBub05leHQ6ICdzcGVjaWVzOmxhbnRlcm5fc3RvbmUnLFxuICB9LFxuICBmaXNoX3RhaWw6IHtcbiAgICBpZDogJ2Zpc2hfdGFpbCcsXG4gICAgc3RlcE51bWJlcjogNCxcbiAgICBxdWVzdGlvbjogJ0lzIHRoZSB0YWlsIGZpbiBkZWVwbHkgZm9ya2VkIGludG8gYSBjcmVzY2VudCBtb29uIHNoYXBlIHdpdGggZ2xvd2luZyBjeWFuIHNwb3RzPycsXG4gICAgdGlwOiAnSW5zcGVjdCB0aGUgY2F1ZGFsIHRhaWwgc2hhcGUgYW5kIGZsYW5rIGNvbG9yYXRpb24uJyxcbiAgICB5ZXNMYWJlbDogJ0ZvcmtlZCBjcmVzY2VudCB0YWlsJyxcbiAgICBub0xhYmVsOiAnUm91bmRlZCBmYW4gdGFpbCcsXG4gICAgeWVzQ3J1bWI6ICdGb3JrZWQgVGFpbCcsXG4gICAgbm9DcnVtYjogJ0ZhbiBUYWlsJyxcbiAgICB5ZXNOZXh0OiAnc3BlY2llczpzYXBwaGlyZV9jaHJvbWlzJyxcbiAgICBub05leHQ6ICdzcGVjaWVzOnN1bmJ1cnN0X2J1dHRlcmZseScsXG4gIH0sXG59O1xuIiwgImltcG9ydCB7IFNQRUNJTUVOX0JZX0lEIH0gZnJvbSAnLi4vZGF0YS90YXhvbm9teSc7XG5pbXBvcnQgdHlwZSB7XG4gIERpY2hvdG9tb3VzTm9kZSxcbiAgRXhwZWRpdGlvblN1bW1hcnksXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBTcGVjaW1lbixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJSGFuZGxlcnMge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlcGxheTogKCkgPT4gdm9pZDtcbiAgb25BbnN3ZXI6IChjaG9pY2U6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEZpZWxkSm91cm5hbFVJIHtcbiAgcHJpdmF0ZSBodWRCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBsYXlmaWVsZExheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlPdmVybGF5OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFJlcHV0YXRpb246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZENhdGFsb2dlZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUXVhcmFudGluZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVGltZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBpbGxUaW1lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGlsbFJlcHV0YXRpb246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcGFjZVN0YXR1czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGFjZVNlY29uZHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBhY2VGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZW5zSGludDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsZWRnZXJDYXRlZ29yeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGVkZ2VyUGxhdGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJyZWFkY3J1bWJUcmFpbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcXVlc3Rpb25TdGVwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBxdWVzdGlvblRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRyYWl0VGlwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5ZZXM6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5vOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5ZZXNTdWI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk5vU3ViOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGVkZ2VyU3RyZWFrOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsZWRnZXJTY29yZTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUNvbnRyb2xOb3RlOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHN1bW1hcnlLaWNrZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeURlc2M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bVNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1DYXRhbG9nZWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bUJlc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlDYXRhbG9nTGlzdDogSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoaGFuZGxlcnM6IFVJSGFuZGxlcnMpIHtcbiAgICB0aGlzLmh1ZEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmFyJykhO1xuICAgIHRoaXMucGxheWZpZWxkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheWZpZWxkLWxheWVyJykhO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSE7XG5cbiAgICB0aGlzLmh1ZFJlcHV0YXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJlcHV0YXRpb24nKSE7XG4gICAgdGhpcy5odWRDYXRhbG9nZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhdGFsb2dlZCcpITtcbiAgICB0aGlzLmh1ZFF1YXJhbnRpbmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXF1YXJhbnRpbmUnKSE7XG4gICAgdGhpcy5odWRUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXInKSE7XG4gICAgdGhpcy5waWxsVGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlsbC10aW1lcicpITtcbiAgICB0aGlzLnBpbGxSZXB1dGF0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpbGwtcmVwdXRhdGlvbicpITtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucGFjZVN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYWNlLXN0YXR1cycpITtcbiAgICB0aGlzLnBhY2VTZWNvbmRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhY2Utc2Vjb25kcycpITtcbiAgICB0aGlzLnBhY2VGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhY2UtZmlsbCcpITtcbiAgICB0aGlzLmxlbnNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlbnMtaGludCcpITtcblxuICAgIHRoaXMubGVkZ2VyQ2F0ZWdvcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVkZ2VyLWNhdGVnb3J5JykhO1xuICAgIHRoaXMubGVkZ2VyUGxhdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVkZ2VyLXBsYXRlJykhO1xuICAgIHRoaXMuYnJlYWRjcnVtYlRyYWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JyZWFkY3J1bWItdHJhaWwnKSE7XG4gICAgdGhpcy5xdWVzdGlvblN0ZXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVlc3Rpb24tc3RlcCcpITtcbiAgICB0aGlzLnF1ZXN0aW9uVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdWVzdGlvbi10ZXh0JykhO1xuICAgIHRoaXMudHJhaXRUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhaXQtdGlwJykhO1xuICAgIHRoaXMuYnRuWWVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi15ZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk5vID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ubycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuWWVzU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi15ZXMtc3ViJykhO1xuICAgIHRoaXMuYnRuTm9TdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5vLXN1YicpITtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhbm5lcicpITtcbiAgICB0aGlzLmxlZGdlclN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWRnZXItc3RyZWFrJykhO1xuICAgIHRoaXMubGVkZ2VyU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVkZ2VyLXNjb3JlJykhO1xuXG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy50aXRsZUNvbnRyb2xOb3RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2wtbm90ZScpITtcblxuICAgIHRoaXMuc3VtbWFyeUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWtpY2tlcicpITtcbiAgICB0aGlzLnN1bW1hcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRpdGxlJykhO1xuICAgIHRoaXMuc3VtbWFyeURlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1kZXNjJykhO1xuICAgIHRoaXMuc3VtU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXNjb3JlJykhO1xuICAgIHRoaXMuc3VtQ2F0YWxvZ2VkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1jYXRhbG9nZWQnKSE7XG4gICAgdGhpcy5zdW1CZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1iZXN0JykhO1xuICAgIHRoaXMuc3VtbWFyeUNhdGFsb2dMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktY2F0YWxvZy1saXN0JykhO1xuXG4gICAgLy8gRGV2aWNlLWF3YXJlIGNvbnRyb2wgY29weVxuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMudGl0bGVDb250cm9sTm90ZS50ZXh0Q29udGVudCA9XG4gICAgICAgICdEcmFnIG1hZ25pZnlpbmcgbGVucyBvdmVyIHNwZWNpbWVuIFx1MjAyMiBUYXAgWUVTIG9yIE5PIHRvIGNsYXNzaWZ5JztcbiAgICAgIHRoaXMubGVuc0hpbnQudGV4dENvbnRlbnQgPSAnRHJhZyBtYWduaWZ5aW5nIGdsYXNzIGFjcm9zcyBzcGVjaW1lbiB0byBpbnNwZWN0IHRyYWl0cyc7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhhbmRsZXJzLm9uU3RhcnQoKSk7XG4gICAgdGhpcy5idG5SZXBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBoYW5kbGVycy5vblJlcGxheSgpKTtcbiAgICB0aGlzLmJ0blllcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhhbmRsZXJzLm9uQW5zd2VyKHRydWUpKTtcbiAgICB0aGlzLmJ0bk5vLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gaGFuZGxlcnMub25BbnN3ZXIoZmFsc2UpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBoYW5kbGVycy5vblRvZ2dsZU11dGUoKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWRMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMucGxheWZpZWxkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICB9XG5cbiAgcHVibGljIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5wbGF5ZmllbGRMYXllci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1N1bW1hcnkoc3VtbWFyeTogRXhwZWRpdGlvblN1bW1hcnkpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMucGxheWZpZWxkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuXG4gICAgdGhpcy5zdW1tYXJ5S2lja2VyLnRleHRDb250ZW50ID0gc3VtbWFyeS52aWN0b3J5XG4gICAgICA/ICdFeHBlZGl0aW9uIFRyaXVtcGhhbnQnXG4gICAgICA6ICdFeHBlZGl0aW9uIENvbmNsdWRlZCc7XG4gICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSBzdW1tYXJ5LnZpY3RvcnlcbiAgICAgID8gJ0FsbCAxMiBTcGVjaWVzIEFyY2hpdmVkISdcbiAgICAgIDogJ011c2V1bSBEZWFkbGluZSBSZWFjaGVkJztcbiAgICB0aGlzLnN1bW1hcnlEZXNjLnRleHRDb250ZW50ID0gYCR7c3VtbWFyeS5yZWFzb259IEFjY3VyYWN5OiAke3N1bW1hcnkuYWNjdXJhY3lQY3R9JSBcdTIwMjIgRmluYWwgUmVwdXRhdGlvbjogJHtzdW1tYXJ5LnJlcHV0YXRpb259LmA7XG5cbiAgICB0aGlzLnN1bVNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN1bW1hcnkuc2NvcmUpO1xuICAgIHRoaXMuc3VtQ2F0YWxvZ2VkLnRleHRDb250ZW50ID0gYCR7c3VtbWFyeS5jYXRhbG9nZWRJZHMubGVuZ3RofS8ke3N1bW1hcnkudG90YWxTcGVjaWVzfWA7XG4gICAgdGhpcy5zdW1CZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHN1bW1hcnkuaGlnaFNjb3JlKTtcblxuICAgIHRoaXMuc3VtbWFyeUNhdGFsb2dMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGlmIChzdW1tYXJ5LmNhdGFsb2dlZElkcy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IGVtcHR5ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZW1wdHkudGV4dENvbnRlbnQgPSAnTm8gc3BlY2ltZW5zIGNvbXBsZXRlZCB0aGlzIGV4cGVkaXRpb24uIEluc3BlY3QgY2xvc2VseSB1bmRlciB0aGUgbGVucyEnO1xuICAgICAgdGhpcy5zdW1tYXJ5Q2F0YWxvZ0xpc3QuYXBwZW5kQ2hpbGQoZW1wdHkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IGlkIG9mIHN1bW1hcnkuY2F0YWxvZ2VkSWRzKSB7XG4gICAgICAgIGNvbnN0IHNwZWMgPSBTUEVDSU1FTl9CWV9JRFtpZF07XG4gICAgICAgIGlmICghc3BlYykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGNoaXAuY2xhc3NOYW1lID0gJ2NhdGFsb2ctY2hpcCc7XG4gICAgICAgIGNoaXAuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtzcGVjLmNvbW1vbk5hbWV9PC9zdHJvbmc+IDxlbT4oJHtzcGVjLnNjaWVudGlmaWNOYW1lfSk8L2VtPmA7XG4gICAgICAgIHRoaXMuc3VtbWFyeUNhdGFsb2dMaXN0LmFwcGVuZENoaWxkKGNoaXApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90LCBtYXhUdXJuR3JhY2U6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkUmVwdXRhdGlvbi50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHN0YXRlLnJlcHV0YXRpb24pKSk7XG4gICAgdGhpcy5odWRDYXRhbG9nZWQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5jYXRhbG9nZWRDb3VudH0vJHtzdGF0ZS50b3RhbFNwZWNpZXN9YDtcbiAgICB0aGlzLmh1ZFF1YXJhbnRpbmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUucXVhcmFudGluZWRDb3VudCk7XG5cbiAgICBjb25zdCBzZWNzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHN0YXRlLmRlYWRsaW5lUmVtYWluaW5nKSk7XG4gICAgY29uc3QgbW0gPSBTdHJpbmcoTWF0aC5mbG9vcihzZWNzIC8gNjApKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgIGNvbnN0IHNzID0gU3RyaW5nKHNlY3MgJSA2MCkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICB0aGlzLmh1ZFRpbWVyLnRleHRDb250ZW50ID0gYCR7bW19OiR7c3N9YDtcblxuICAgIHRoaXMucGlsbFRpbWVyLmNsYXNzTGlzdC50b2dnbGUoJ3BhbmljJywgc3RhdGUuaW5QYW5pYyB8fCBzZWNzIDw9IDI1KTtcbiAgICB0aGlzLnBpbGxSZXB1dGF0aW9uLmNsYXNzTGlzdC50b2dnbGUoJ3BhbmljJywgc3RhdGUucmVwdXRhdGlvbiA8PSAzMCk7XG5cbiAgICBjb25zdCByYXRpbyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHN0YXRlLnR1cm5HcmFjZVJlbWFpbmluZyAvIE1hdGgubWF4KDEsIG1heFR1cm5HcmFjZSkpKTtcbiAgICB0aGlzLnBhY2VGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5yb3VuZChyYXRpbyAqIDEwMCl9JWA7XG4gICAgdGhpcy5wYWNlRmlsbC5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBzdGF0ZS5pblBhbmljKTtcbiAgICB0aGlzLnBhY2VGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCAhc3RhdGUuaW5QYW5pYyAmJiByYXRpbyA8IDAuNCk7XG4gICAgdGhpcy5wYWNlU3RhdHVzLnRleHRDb250ZW50ID0gc3RhdGUuaW5QYW5pYyA/ICdERUFETElORSBQQU5JQyAoLTIgUFRTKScgOiAnSW5zcGVjdGlvbiBQYWNlJztcbiAgICB0aGlzLnBhY2VTZWNvbmRzLnRleHRDb250ZW50ID0gc3RhdGUuaW5QYW5pY1xuICAgICAgPyAnSFVSUlkhJ1xuICAgICAgOiBgJHtNYXRoLmNlaWwoc3RhdGUudHVybkdyYWNlUmVtYWluaW5nKX1zYDtcblxuICAgIHRoaXMubGVkZ2VyU3RyZWFrLnRleHRDb250ZW50ID0gYFN0cmVhazogJHtzdGF0ZS5zdHJlYWt9YDtcbiAgICB0aGlzLmxlZGdlclNjb3JlLnRleHRDb250ZW50ID0gYFJlc2VhcmNoIFB0czogJHtzdGF0ZS5zY29yZX1gO1xuICB9XG5cbiAgcHVibGljIHJlbmRlck5vZGUoXG4gICAgbm9kZTogRGljaG90b21vdXNOb2RlLFxuICAgIHBsYXRlTnVtYmVyOiBudW1iZXIsXG4gICAgY3J1bWJzOiBzdHJpbmdbXSxcbiAgICBpc1JlaW5zcGVjdGlvbjogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5sZWRnZXJDYXRlZ29yeS50ZXh0Q29udGVudCA9IGlzUmVpbnNwZWN0aW9uXG4gICAgICA/IGBSZS1JbnNwZWN0aW9uIFx1MjAxNCBHYXRlICR7bm9kZS5zdGVwTnVtYmVyfWBcbiAgICAgIDogYERpY2hvdG9tb3VzIEtleSBcdTIwMTQgR2F0ZSAke25vZGUuc3RlcE51bWJlcn1gO1xuICAgIHRoaXMubGVkZ2VyUGxhdGUudGV4dENvbnRlbnQgPSBgUExBVEUgIyR7U3RyaW5nKHBsYXRlTnVtYmVyKS5wYWRTdGFydCgyLCAnMCcpfWA7XG5cbiAgICB0aGlzLmJyZWFkY3J1bWJUcmFpbC5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAoY3J1bWJzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3Qgc3RhcnRDcnVtYiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHN0YXJ0Q3J1bWIuY2xhc3NOYW1lID0gJ2NydW1iJztcbiAgICAgIHN0YXJ0Q3J1bWIudGV4dENvbnRlbnQgPSAnVW5jbGFzc2lmaWVkIFNwZWNpbWVuJztcbiAgICAgIHRoaXMuYnJlYWRjcnVtYlRyYWlsLmFwcGVuZENoaWxkKHN0YXJ0Q3J1bWIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IGMgb2YgY3J1bWJzKSB7XG4gICAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBlbC5jbGFzc05hbWUgPSAnY3J1bWInO1xuICAgICAgICBlbC50ZXh0Q29udGVudCA9IGBcdTI3MTMgJHtjfWA7XG4gICAgICAgIHRoaXMuYnJlYWRjcnVtYlRyYWlsLmFwcGVuZENoaWxkKGVsKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnF1ZXN0aW9uU3RlcC50ZXh0Q29udGVudCA9IGBPYnNlcnZhYmxlIFRyYWl0IEdhdGUgJHtub2RlLnN0ZXBOdW1iZXJ9YDtcbiAgICB0aGlzLnF1ZXN0aW9uVGV4dC50ZXh0Q29udGVudCA9IG5vZGUucXVlc3Rpb247XG4gICAgdGhpcy50cmFpdFRpcC50ZXh0Q29udGVudCA9IG5vZGUudGlwO1xuICAgIHRoaXMuYnRuWWVzU3ViLnRleHRDb250ZW50ID0gbm9kZS55ZXNMYWJlbDtcbiAgICB0aGlzLmJ0bk5vU3ViLnRleHRDb250ZW50ID0gbm9kZS5ub0xhYmVsO1xuICB9XG5cbiAgcHVibGljIHNldEJ1dHRvbnNFbmFibGVkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blllcy5kaXNhYmxlZCA9ICFlbmFibGVkO1xuICAgIHRoaXMuYnRuTm8uZGlzYWJsZWQgPSAhZW5hYmxlZDtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckZlZWRiYWNrKCk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJhbm5lcic7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci5pbm5lckhUTUwgPSAnJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q2F0YWxvZ2VkQmFubmVyKHNwZWNpbWVuOiBTcGVjaW1lbiwgYm9udXNQdHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRhZ0NsYXNzID0gc3BlY2ltZW4udGFnLnRvTG93ZXJDYXNlKCk7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc05hbWUgPSAnZmVlZGJhY2stYmFubmVyIHZpc2libGUgc3VjY2Vzcyc7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2PlxuICAgICAgICA8c3Ryb25nPkNBVEFMT0dFRCE8L3N0cm9uZz4gKyR7Ym9udXNQdHN9IFJlc2VhcmNoIFB0c1xuICAgICAgICA8c3BhbiBjbGFzcz1cImJhZGdlICR7dGFnQ2xhc3N9XCI+JHtzcGVjaW1lbi50YWd9PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3BlY2llcy1iaW5vbWlhbFwiPiR7c3BlY2ltZW4uY29tbW9uTmFtZX0gXHUyMDE0ICR7c3BlY2ltZW4uc2NpZW50aWZpY05hbWV9PC9kaXY+XG4gICAgICA8ZGl2PiR7c3BlY2ltZW4uZmllbGROb3RlfTwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwdWJsaWMgc2hvd1F1YXJhbnRpbmVCYW5uZXIoZXhwZWN0ZWRMYWJlbDogc3RyaW5nLCBwZW5hbHR5UmVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTmFtZSA9ICdmZWVkYmFjay1iYW5uZXIgdmlzaWJsZSBxdWFyYW50aW5lJztcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXY+PHN0cm9uZz5TUEVDSU1FTiBRVUFSQU5USU5FRCE8L3N0cm9uZz4gKC0ke3BlbmFsdHlSZXB9IFJlcHV0YXRpb24gXHUyMDIyIE5leHQgVHVybiBSdXNoZWQpPC9kaXY+XG4gICAgICA8ZGl2Pk1pc21hdGNoZWQgdHJhaXQgZ2F0ZSBcdTIwMTQgb2JzZXJ2ZWQgdHJhaXQgd2FzIDxzdHJvbmc+JHtleHBlY3RlZExhYmVsfTwvc3Ryb25nPi4gUmV0dXJuZWQgdG8gRmllbGQgVGVudHMgZm9yIHJlLWluc3BlY3Rpb24uPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRMZW5zSG90c3BvdEhpbnQobGFiZWw6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICBpZiAobGFiZWwpIHtcbiAgICAgIHRoaXMubGVuc0hpbnQudGV4dENvbnRlbnQgPSBgT2JzZXJ2ZWQgVHJhaXQ6ICR7bGFiZWx9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgICAgdGhpcy5sZW5zSGludC50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICAgID8gJ0RyYWcgbWFnbmlmeWluZyBnbGFzcyBhY3Jvc3Mgc3BlY2ltZW4gdG8gaW5zcGVjdCB0cmFpdHMnXG4gICAgICAgIDogJ01vdmUgbWFnbmlmeWluZyBsZW5zIG92ZXIgc3BlY2ltZW4gdG8gaW5zcGVjdCBmaW5lIHRyYWl0cyc7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRElDSE9UT01PVVNfVFJFRSwgU1BFQ0lNRU5TLCBTUEVDSU1FTl9CWV9JRCB9IGZyb20gJy4uL2RhdGEvdGF4b25vbXknO1xuaW1wb3J0IHR5cGUge1xuICBFeHBlZGl0aW9uU3VtbWFyeSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNwZWNpbWVuLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFNhZmFyaUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBGaWVsZEpvdXJuYWxVSSB9IGZyb20gJy4uL3VpL0ZpZWxkSm91cm5hbFVJJztcblxuaW50ZXJmYWNlIEZpcmVmbHkge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSYWluRHJvcCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJhaW5SaXBwbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBtYXhSOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGb2dXaXNwIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJ4OiBudW1iZXI7XG4gIHJ5OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2F0ZXJjb2xvckJsb29tIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgbWF4UjogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgRVhQRURJVElPTl9ERUFETElORV9TRUMgPSAxODA7XG5jb25zdCBCQVNFX1RVUk5fR1JBQ0VfU0VDID0gMTY7XG5jb25zdCBSVVNIRURfVFVSTl9HUkFDRV9TRUMgPSAxMTtcbmNvbnN0IFJFUFVUQVRJT05fU1RBUlQgPSAxMDA7XG5jb25zdCBSRVBVVEFUSU9OX1BFTkFMVFkgPSAxNTtcbmNvbnN0IFBBTklDX0RSQUlOX0lOVEVSVkFMX1NFQyA9IDM7XG5cbmV4cG9ydCBjbGFzcyBTYWZhcmlEZXNrU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogU2FmYXJpQXVkaW87XG4gIHByaXZhdGUgdWkhOiBGaWVsZEpvdXJuYWxVSTtcbiAgcHJpdmF0ZSBvbkhpZ2hTY29yZVVwZGF0ZSE6IChzY29yZTogbnVtYmVyKSA9PiB2b2lkO1xuXG4gIC8vIEdhbWUgcHJvZ3Jlc3Npb24gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIHJlcHV0YXRpb24gPSBSRVBVVEFUSU9OX1NUQVJUO1xuICBwcml2YXRlIGRlYWRsaW5lUmVtYWluaW5nID0gRVhQRURJVElPTl9ERUFETElORV9TRUM7XG4gIHByaXZhdGUgdHVybkdyYWNlUmVtYWluaW5nID0gQkFTRV9UVVJOX0dSQUNFX1NFQztcbiAgcHJpdmF0ZSBjdXJyZW50TWF4R3JhY2UgPSBCQVNFX1RVUk5fR1JBQ0VfU0VDO1xuICBwcml2YXRlIHBhbmljRHJhaW5BY2N1bSA9IDA7XG4gIHByaXZhdGUgaW5QYW5pYyA9IGZhbHNlO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgdG90YWxBbnN3ZXJzID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0QW5zd2VycyA9IDA7XG5cbiAgcHJpdmF0ZSBxdWV1ZTogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBjYXRhbG9nZWRJZHM6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgcXVhcmFudGluZWRTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBjdXJyZW50U3BlY2ltZW46IFNwZWNpbWVuIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY3VycmVudE5vZGVJZCA9ICdyb290JztcbiAgcHJpdmF0ZSBzdGVwSW5kZXggPSAwO1xuICBwcml2YXRlIGNydW1iczogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBwbGF0ZUNvdW50ZXIgPSAxO1xuICBwcml2YXRlIHRyYW5zaXRpb25Mb2NrID0gZmFsc2U7XG4gIHByaXZhdGUgdHJhbnNpdGlvblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nTmV4dEFjdGlvbjogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcnVzaE5leHRFbnRyeSA9IGZhbHNlO1xuXG4gIC8vIExheW91dCBtZXRyaWNzIChjb21wdXRlZCBpbiBsYXlvdXRTY2VuZSlcbiAgcHJpdmF0ZSBwbGF0ZVggPSAzMjA7XG4gIHByaXZhdGUgcGxhdGVZID0gMzYwO1xuICBwcml2YXRlIHBsYXRlU2NhbGUgPSAwLjY1O1xuICBwcml2YXRlIGxlbnNSYWRpdXMgPSA3ODtcbiAgcHJpdmF0ZSBsZW5zWCA9IDMyMDtcbiAgcHJpdmF0ZSBsZW5zWSA9IDM2MDtcbiAgcHJpdmF0ZSB0YXJnZXRMZW5zWCA9IDMyMDtcbiAgcHJpdmF0ZSB0YXJnZXRMZW5zWSA9IDM2MDtcbiAgcHJpdmF0ZSBwb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEhvdHNwb3RMYWJlbDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhdGVyY29sb3JHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BlY2ltZW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVuc0NhbnZhc1RleCE6IFBoYXNlci5UZXh0dXJlcy5DYW52YXNUZXh0dXJlO1xuICBwcml2YXRlIGxlbnNDYW52YXNJbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVuc0dsYXNzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1hZ25pZmllckZyYW1lITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdsaW50R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YW1wU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHF1YXJhbnRpbmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaG90c3BvdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhdG1vc3BoZXJlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwYXJrc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob3RzcG90VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEF0bW9zcGhlcmljICYgY2VsZWJyYXRpb24gcG9vbHNcbiAgcHJpdmF0ZSBmaXJlZmxpZXM6IEZpcmVmbHlbXSA9IFtdO1xuICBwcml2YXRlIHJhaW5Ecm9wczogUmFpbkRyb3BbXSA9IFtdO1xuICBwcml2YXRlIHJhaW5SaXBwbGVzOiBSYWluUmlwcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBmb2dXaXNwczogRm9nV2lzcFtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1tdID0gW107XG4gIHByaXZhdGUgYmxvb21zOiBXYXRlcmNvbG9yQmxvb21bXSA9IFtdO1xuICBwcml2YXRlIGdsaW50UHJvZ3Jlc3MgPSAtMTtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkUHJldkJ1dHRvbnMgPSBbZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2VdO1xuXG4gIHByaXZhdGUgYm91bmRSZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZEtleUhhbmRsZXI/OiAoZTogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignU2FmYXJpRGVza1NjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKFxuICAgIGF1ZGlvOiBTYWZhcmlBdWRpbyxcbiAgICB1aTogRmllbGRKb3VybmFsVUksXG4gICAgaW5pdGlhbEhpZ2hTY29yZTogbnVtYmVyLFxuICAgIG9uSGlnaFNjb3JlVXBkYXRlOiAoc2NvcmU6IG51bWJlcikgPT4gdm9pZCxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMudWkgPSB1aTtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IGluaXRpYWxIaWdoU2NvcmU7XG4gICAgdGhpcy5vbkhpZ2hTY29yZVVwZGF0ZSA9IG9uSGlnaFNjb3JlVXBkYXRlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYW1wX2Rlc2snLCAnYXNzZXRzL2JhY2tncm91bmRzL2NhbXBfZGVzay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hZ25pZmllcl9mcmFtZScsICdhc3NldHMvc3ByaXRlcy9tYWduaWZpZXJfZnJhbWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtdXNldW1fc3RhbXAnLCAnYXNzZXRzL3Nwcml0ZXMvbXVzZXVtX3N0YW1wLnBuZycpO1xuICAgIGZvciAoY29uc3QgcyBvZiBTUEVDSU1FTlMpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZShzLnRleHR1cmVLZXksIHMuYXNzZXRQYXRoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gZmxhZ3NcbiAgICB0aGlzLnRyYW5zaXRpb25Mb2NrID0gZmFsc2U7XG4gICAgdGhpcy5wZW5kaW5nTmV4dEFjdGlvbiA9IG51bGw7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmJsb29tcyA9IFtdO1xuICAgIHRoaXMuZ2xpbnRQcm9ncmVzcyA9IC0xO1xuXG4gICAgLy8gMS4gQ2FtcCBkZXNrIGJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2FtcF9kZXNrJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBXYXRlcmNvbG9yIGNlbGVicmF0aW9uIHdhc2ggbGF5ZXIgKG9uIHBhcmNobWVudCBiZWhpbmQgc3BlY2ltZW4pXG4gICAgdGhpcy53YXRlcmNvbG9yR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIDMuIEJpb2x1bWluZXNjZW50IGF1cmEgZ2xvdyBiZWhpbmQgc3BlY2ltZW5cbiAgICB0aGlzLmdsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gNC4gU3BlY2ltZW4gc3ByaXRlIChub3JtYWwgMXggdmlldyBvbiBwYXJjaG1lbnQpXG4gICAgdGhpcy5zcGVjaW1lblNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgU1BFQ0lNRU5TWzBdLnRleHR1cmVLZXkpXG4gICAgICAuc2V0RGVwdGgoNSlcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgLy8gNS4gQ3Jpc3AgY2lyY3VsYXIgb3B0aWNhbCBtYWduaWZ5aW5nIGxlbnMgYmFja2VkIGJ5IGEgcmV1c2FibGUgQ2FudmFzVGV4dHVyZVxuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnb3B0aWNhbF9sZW5zX2NhbnZhcycpKSB7XG4gICAgICB0aGlzLmxlbnNDYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmdldCgnb3B0aWNhbF9sZW5zX2NhbnZhcycpIGFzIFBoYXNlci5UZXh0dXJlcy5DYW52YXNUZXh0dXJlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxlbnNDYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnb3B0aWNhbF9sZW5zX2NhbnZhcycsIDI1NiwgMjU2KSE7XG4gICAgfVxuICAgIHRoaXMubGVuc0NhbnZhc0ltZyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ29wdGljYWxfbGVuc19jYW52YXMnKVxuICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgLy8gNi4gTGVucyBpbnRlcmlvciBnbGFzcyB0aW50LCBmb2cgcmltLCByZXRpY2xlcyAmIHN1YnRsZSBnbGludFxuICAgIHRoaXMubGVuc0dsYXNzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcblxuICAgIC8vIDcuIEJyYXNzIG1hZ25pZnlpbmcgZ2xhc3MgZnJhbWUgc3ByaXRlIChvcmlnaW4gY2VudGVyZWQgb24gYmV6ZWwgaG9sZTogMC4zMTE1LCAwLjI4NSlcbiAgICB0aGlzLm1hZ25pZmllckZyYW1lID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnbWFnbmlmaWVyX2ZyYW1lJylcbiAgICAgIC5zZXRPcmlnaW4oMC4zMTE1LCAwLjI4NSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyA4LiBQcmlzbWF0aWMgbGVucyBmbGFyZSBzd2VlcCBvdmVybGF5XG4gICAgdGhpcy5nbGludEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTEpO1xuXG4gICAgLy8gOS4gTXVzZXVtIGNhdGFsb2cgc3RhbXAgc2VhbFxuICAgIHRoaXMuc3RhbXBTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdtdXNldW1fc3RhbXAnKVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldEFscGhhKDApXG4gICAgICAuc2V0U2NhbGUoMC41KTtcblxuICAgIC8vIDEwLiBRdWFyYW50aW5lIHJlZC1pbmsgZmxhc2ggb3ZlcmxheVxuICAgIHRoaXMucXVhcmFudGluZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTMpO1xuXG4gICAgLy8gMTEuIFRyYWl0IGhvdHNwb3QgcmV0aWNsZSAmIGRpZWdldGljIHNlcGlhIGxhYmVsXG4gICAgdGhpcy5ob3RzcG90R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5ob3RzcG90VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZWVkNicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyNDE5MTEnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgxNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDEyLiBHb2xkZW4gc3BhcmtzICYgYXRtb3NwaGVyaWMgbGF5ZXIgKHJhaW4sIGp1bmdsZSBmb2csIGZpcmVmbGllcylcbiAgICB0aGlzLnNwYXJrc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMuYXRtb3NwaGVyZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTcpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBhdG1vc3BoZXJpYyBwYXJ0aWNsZXNcbiAgICB0aGlzLmluaXRBdG1vc3BoZXJlKCk7XG5cbiAgICAvLyBMYXlvdXQgZm9yIGN1cnJlbnQgdmlld3BvcnQgJiBsaXN0ZW4gZm9yIHJlc2l6ZVxuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLmJvdW5kUmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyBQb2ludGVyIGlucHV0IGZvciBtb3ZpbmcvZHJhZ2dpbmcgbWFnbmlmeWluZyBnbGFzc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyAmJiB0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2V0TGVuc1RhcmdldENsYW1wZWQocC54LCBwLnkpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5zZXRMZW5zVGFyZ2V0Q2xhbXBlZChwLngsIHAueSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmJvdW5kS2V5SGFuZGxlciA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoZS5yZXBlYXQpIHJldHVybjtcbiAgICAgIGNvbnN0IGsgPSBlLmtleS50b0xvd2VyQ2FzZSgpO1xuICAgICAgaWYgKGsgPT09ICdtJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnVpLnNldE11dGVkTGFiZWwobXV0ZWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGsgPT09ICdlbnRlcicgfHwgayA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdFeHBlZGl0aW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoayA9PT0gJ2VudGVyJyB8fCBrID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld0V4cGVkaXRpb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMudHJhbnNpdGlvbkxvY2spIHtcbiAgICAgICAgaWYgKGsgPT09ICd5JyB8fCBrID09PSAnYXJyb3dsZWZ0Jykge1xuICAgICAgICAgIHRoaXMuYW5zd2VyR2F0ZSh0cnVlKTtcbiAgICAgICAgfSBlbHNlIGlmIChrID09PSAnbicgfHwgayA9PT0gJ2Fycm93cmlnaHQnKSB7XG4gICAgICAgICAgdGhpcy5hbnN3ZXJHYXRlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmJvdW5kS2V5SGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kUmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYm91bmRLZXlIYW5kbGVyKSB7XG4gICAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5ib3VuZEtleUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2hvdyBhIHByZXZpZXcgc3BlY2ltZW4gb24gdGhlIGxpdmUgZGVzayBiZWhpbmQgdGhlIFRpdGxlIHNjcmVlblxuICAgIHRoaXMuY3VycmVudFNwZWNpbWVuID0gU1BFQ0lNRU5TWzBdO1xuICAgIHRoaXMuYXBwbHlTcGVjaW1lblRleHR1cmUodGhpcy5jdXJyZW50U3BlY2ltZW4pO1xuICAgIHRoaXMudWkuc2hvd1RpdGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGluaXRBdG1vc3BoZXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoIHx8IDEyODA7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0IHx8IDcyMDtcblxuICAgIHRoaXMuZmlyZWZsaWVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICB0aGlzLmZpcmVmbGllcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHcsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiBoLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgcmFkaXVzOiAyICsgTWF0aC5yYW5kb20oKSAqIDIuNCxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gMHg1ZWYyZDYgOiAweGU1ZjA2YyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmFpbkRyb3BzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNDsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW5Ecm9wcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHcsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiBoLFxuICAgICAgICBsZW46IDE0ICsgTWF0aC5yYW5kb20oKSAqIDE4LFxuICAgICAgICBzcGVlZDogMzgwICsgTWF0aC5yYW5kb20oKSAqIDIyMCxcbiAgICAgICAgYWxwaGE6IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC4xOCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZm9nV2lzcHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDc7IGkrKykge1xuICAgICAgdGhpcy5mb2dXaXNwcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHcsXG4gICAgICAgIHk6IChpIC8gNykgKiBoLFxuICAgICAgICByeDogMTUwICsgTWF0aC5yYW5kb20oKSAqIDE0MCxcbiAgICAgICAgcnk6IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDQ1LFxuICAgICAgICBzcGVlZDogMTAgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIGFscGhhOiAwLjA0NSArIE1hdGgucmFuZG9tKCkgKiAwLjA0LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UgfHwgdyA8PSAwIHx8IGggPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgZnVsbCB2aWV3cG9ydCB3aXRoIGNhbXBfZGVzay5wbmdcbiAgICBjb25zdCBzY2FsZVggPSB3IC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuXG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3ICYmIHcgPCA3MjA7XG4gICAgaWYgKGlzUG9ydHJhaXQpIHtcbiAgICAgIHRoaXMucGxhdGVYID0gdyAqIDAuNTtcbiAgICAgIHRoaXMucGxhdGVZID0gaCAqIDAuMjc7XG4gICAgICBjb25zdCBtaW5EaW0gPSBNYXRoLm1pbih3ICogMC43MiwgaCAqIDAuMzQpO1xuICAgICAgdGhpcy5wbGF0ZVNjYWxlID0gbWluRGltIC8gNTEyO1xuICAgICAgdGhpcy5sZW5zUmFkaXVzID0gTWF0aC5tYXgoNDYsIE1hdGgubWluKDcyLCBtaW5EaW0gKiAwLjM0KSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExlZnQgcGFnZSBvZiBvcGVuIHBhcmNobWVudCBqb3VybmFsIHNwcmVhZCAoY2VudGVyZWQgY2xlYXIgb2YgbGVmdCBib3RhbmljYWwgYm9yZGVyKVxuICAgICAgdGhpcy5wbGF0ZVggPSB3ICogMC4yOTU7XG4gICAgICB0aGlzLnBsYXRlWSA9IGggKiAwLjQ5O1xuICAgICAgY29uc3QgYXZhaWxXID0gdyAqIDAuMzQ7XG4gICAgICBjb25zdCBhdmFpbEggPSBoICogMC41NjtcbiAgICAgIGNvbnN0IHRhcmdldFNpemUgPSBNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCwgMzYwKTtcbiAgICAgIHRoaXMucGxhdGVTY2FsZSA9IE1hdGgubWF4KDAuMzIsIHRhcmdldFNpemUgLyA1MTIpO1xuICAgICAgdGhpcy5sZW5zUmFkaXVzID0gTWF0aC5tYXgoNTAsIE1hdGgubWluKDg0LCB0YXJnZXRTaXplICogMC4yNCkpO1xuICAgIH1cblxuICAgIHRoaXMuc3BlY2ltZW5TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wbGF0ZVgsIHRoaXMucGxhdGVZKS5zZXRTY2FsZSh0aGlzLnBsYXRlU2NhbGUpO1xuICAgIHRoaXMubGVuc0NhbnZhc0ltZy5zZXREaXNwbGF5U2l6ZSh0aGlzLmxlbnNSYWRpdXMgKiAyLCB0aGlzLmxlbnNSYWRpdXMgKiAyKTtcblxuICAgIC8vIE1hZ25pZmllciBmcmFtZSBiZXplbCBpbm5lciByYWRpdXMgaXMgfjEwOCBweCBpbiA1MTJweCBzb3VyY2UgdGV4dHVyZVxuICAgIGNvbnN0IGZyYW1lU2NhbGUgPSB0aGlzLmxlbnNSYWRpdXMgLyAxMDY7XG4gICAgdGhpcy5tYWduaWZpZXJGcmFtZS5zZXRTY2FsZShmcmFtZVNjYWxlKTtcblxuICAgIGlmICghdGhpcy5wb2ludGVyQWN0aXZlKSB7XG4gICAgICB0aGlzLmxlbnNYID0gdGhpcy5wbGF0ZVggKyB0aGlzLmxlbnNSYWRpdXMgKiAwLjM1O1xuICAgICAgdGhpcy5sZW5zWSA9IHRoaXMucGxhdGVZIC0gdGhpcy5sZW5zUmFkaXVzICogMC4yNTtcbiAgICAgIHRoaXMudGFyZ2V0TGVuc1ggPSB0aGlzLmxlbnNYO1xuICAgICAgdGhpcy50YXJnZXRMZW5zWSA9IHRoaXMubGVuc1k7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2V0TGVuc1RhcmdldENsYW1wZWQodGhpcy50YXJnZXRMZW5zWCwgdGhpcy50YXJnZXRMZW5zWSk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVMZW5zVmlzdWFscygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRMZW5zVGFyZ2V0Q2xhbXBlZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJlYWNoID0gMjU2ICogdGhpcy5wbGF0ZVNjYWxlICsgNDI7XG4gICAgdGhpcy50YXJnZXRMZW5zWCA9IFBoYXNlci5NYXRoLkNsYW1wKHgsIHRoaXMucGxhdGVYIC0gcmVhY2gsIHRoaXMucGxhdGVYICsgcmVhY2gpO1xuICAgIHRoaXMudGFyZ2V0TGVuc1kgPSBQaGFzZXIuTWF0aC5DbGFtcCh5LCB0aGlzLnBsYXRlWSAtIHJlYWNoLCB0aGlzLnBsYXRlWSArIHJlYWNoKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IEVYUEVESVRJT04gTElGRUNZQ0xFID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIHN0YXJ0TmV3RXhwZWRpdGlvbigpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlQYWdlRmxpcCgpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnJlcHV0YXRpb24gPSBSRVBVVEFUSU9OX1NUQVJUO1xuICAgIHRoaXMuZGVhZGxpbmVSZW1haW5pbmcgPSBFWFBFRElUSU9OX0RFQURMSU5FX1NFQztcbiAgICB0aGlzLnR1cm5HcmFjZVJlbWFpbmluZyA9IEJBU0VfVFVSTl9HUkFDRV9TRUM7XG4gICAgdGhpcy5jdXJyZW50TWF4R3JhY2UgPSBCQVNFX1RVUk5fR1JBQ0VfU0VDO1xuICAgIHRoaXMucGFuaWNEcmFpbkFjY3VtID0gMDtcbiAgICB0aGlzLmluUGFuaWMgPSBmYWxzZTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy50b3RhbEFuc3dlcnMgPSAwO1xuICAgIHRoaXMuY29ycmVjdEFuc3dlcnMgPSAwO1xuICAgIHRoaXMuY2F0YWxvZ2VkSWRzID0gW107XG4gICAgdGhpcy5xdWFyYW50aW5lZFNldC5jbGVhcigpO1xuICAgIHRoaXMucGxhdGVDb3VudGVyID0gMTtcbiAgICB0aGlzLnRyYW5zaXRpb25Mb2NrID0gZmFsc2U7XG4gICAgdGhpcy5wZW5kaW5nTmV4dEFjdGlvbiA9IG51bGw7XG4gICAgdGhpcy5ydXNoTmV4dEVudHJ5ID0gZmFsc2U7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmJsb29tcyA9IFtdO1xuICAgIHRoaXMuZ2xpbnRQcm9ncmVzcyA9IC0xO1xuXG4gICAgLy8gU2h1ZmZsZWQgZXhwZWRpdGlvbiBxdWV1ZSBlbnN1cmluZyBhIHZhcmlldHkgb2YgYmVldGxlcywgbGVhdmVzLCBhbmQgZmlzaCBlYXJseVxuICAgIGNvbnN0IGJlZXRsZXMgPSBTUEVDSU1FTlMuZmlsdGVyKChzKSA9PiBzLmNhdGVnb3J5ID09PSAnYmVldGxlJykubWFwKChzKSA9PiBzLmlkKTtcbiAgICBjb25zdCBsZWF2ZXMgPSBTUEVDSU1FTlMuZmlsdGVyKChzKSA9PiBzLmNhdGVnb3J5ID09PSAnbGVhZicpLm1hcCgocykgPT4gcy5pZCk7XG4gICAgY29uc3QgZmlzaCA9IFNQRUNJTUVOUy5maWx0ZXIoKHMpID0+IHMuY2F0ZWdvcnkgPT09ICdmaXNoJykubWFwKChzKSA9PiBzLmlkKTtcbiAgICBQaGFzZXIuVXRpbHMuQXJyYXkuU2h1ZmZsZShiZWV0bGVzKTtcbiAgICBQaGFzZXIuVXRpbHMuQXJyYXkuU2h1ZmZsZShsZWF2ZXMpO1xuICAgIFBoYXNlci5VdGlscy5BcnJheS5TaHVmZmxlKGZpc2gpO1xuICAgIHRoaXMucXVldWUgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgdGhpcy5xdWV1ZS5wdXNoKGJlZXRsZXNbaV0sIGxlYXZlc1tpXSwgZmlzaFtpXSk7XG4gICAgfVxuXG4gICAgdGhpcy51aS5zaG93UGxheWluZygpO1xuICAgIHRoaXMubG9hZE5leHRTcGVjaW1lbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTmV4dFNwZWNpbWVuKCk6IHZvaWQge1xuICAgIHRoaXMudHJhbnNpdGlvbkxvY2sgPSBmYWxzZTtcbiAgICB0aGlzLnBlbmRpbmdOZXh0QWN0aW9uID0gbnVsbDtcbiAgICB0aGlzLnVpLmNsZWFyRmVlZGJhY2soKTtcbiAgICB0aGlzLnVpLnNldEJ1dHRvbnNFbmFibGVkKHRydWUpO1xuICAgIHRoaXMuc3RhbXBTcHJpdGUuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5xdWFyYW50aW5lR2Z4LmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5xdWV1ZS5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuZmluaXNoRXhwZWRpdGlvbih0cnVlLCAnRXZlcnkgc3BlY2ltZW4gaW4gdGhlIGp1bmdsZSBjYW1wIGhhcyBiZWVuIGFjY3VyYXRlbHkgYXJjaGl2ZWQhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgbmV4dElkID0gdGhpcy5xdWV1ZS5zaGlmdCgpITtcbiAgICBjb25zdCBzcGVjID0gU1BFQ0lNRU5fQllfSURbbmV4dElkXTtcbiAgICB0aGlzLmN1cnJlbnRTcGVjaW1lbiA9IHNwZWM7XG4gICAgdGhpcy5jdXJyZW50Tm9kZUlkID0gJ3Jvb3QnO1xuICAgIHRoaXMuc3RlcEluZGV4ID0gMDtcbiAgICB0aGlzLmNydW1icyA9IFtdO1xuXG4gICAgY29uc3QgaXNSZWluc3BlY3Rpb24gPSB0aGlzLnF1YXJhbnRpbmVkU2V0LmhhcyhzcGVjLmlkKTtcbiAgICB0aGlzLmN1cnJlbnRNYXhHcmFjZSA9IHRoaXMucnVzaE5leHRFbnRyeSA/IFJVU0hFRF9UVVJOX0dSQUNFX1NFQyA6IEJBU0VfVFVSTl9HUkFDRV9TRUM7XG4gICAgdGhpcy50dXJuR3JhY2VSZW1haW5pbmcgPSB0aGlzLmN1cnJlbnRNYXhHcmFjZTtcbiAgICB0aGlzLnJ1c2hOZXh0RW50cnkgPSBmYWxzZTtcbiAgICB0aGlzLmluUGFuaWMgPSBmYWxzZTtcbiAgICB0aGlzLnBhbmljRHJhaW5BY2N1bSA9IDA7XG5cbiAgICB0aGlzLmFwcGx5U3BlY2ltZW5UZXh0dXJlKHNwZWMpO1xuXG4gICAgLy8gU3VidGxlIHBhcGVyIHNsaWRlLWluIHR3ZWVuXG4gICAgdGhpcy5zcGVjaW1lblNwcml0ZS5zZXRBbHBoYSgwKS5zZXRQb3NpdGlvbih0aGlzLnBsYXRlWCAtIDM2LCB0aGlzLnBsYXRlWSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3BlY2ltZW5TcHJpdGUsXG4gICAgICB4OiB0aGlzLnBsYXRlWCxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5PdXQnLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgbm9kZSA9IERJQ0hPVE9NT1VTX1RSRUVbdGhpcy5jdXJyZW50Tm9kZUlkXTtcbiAgICB0aGlzLnVpLnJlbmRlck5vZGUobm9kZSwgdGhpcy5wbGF0ZUNvdW50ZXIsIHRoaXMuY3J1bWJzLCBpc1JlaW5zcGVjdGlvbik7XG4gICAgdGhpcy51aS51cGRhdGVIdWQodGhpcy5nZXRTdGF0ZVNuYXBzaG90KCksIHRoaXMuY3VycmVudE1heEdyYWNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlTcGVjaW1lblRleHR1cmUoc3BlYzogU3BlY2ltZW4pOiB2b2lkIHtcbiAgICB0aGlzLnNwZWNpbWVuU3ByaXRlLnNldFRleHR1cmUoc3BlYy50ZXh0dXJlS2V5KS5zZXRTY2FsZSh0aGlzLnBsYXRlU2NhbGUpO1xuICAgIHRoaXMudXBkYXRlTGVuc1Zpc3VhbHMoKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IEJJTkFSWSBHQVRFIExPR0lDID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIGdldEV4cGVjdGVkQW5zd2VyKCk6IGJvb2xlYW4gfCBudWxsIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5jdXJyZW50U3BlY2ltZW4pIHJldHVybiBudWxsO1xuICAgIGlmICh0aGlzLnN0ZXBJbmRleCA+PSB0aGlzLmN1cnJlbnRTcGVjaW1lbi5wYXRoLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudFNwZWNpbWVuLnBhdGhbdGhpcy5zdGVwSW5kZXhdO1xuICB9XG5cbiAgcHVibGljIGFuc3dlckdhdGUoY2hvaWNlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy50cmFuc2l0aW9uTG9jayB8fCAhdGhpcy5jdXJyZW50U3BlY2ltZW4pIHJldHVybjtcblxuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIGNvbnN0IG5vZGUgPSBESUNIT1RPTU9VU19UUkVFW3RoaXMuY3VycmVudE5vZGVJZF07XG4gICAgY29uc3QgZXhwZWN0ZWQgPSB0aGlzLmN1cnJlbnRTcGVjaW1lbi5wYXRoW3RoaXMuc3RlcEluZGV4XTtcbiAgICB0aGlzLnRvdGFsQW5zd2VycysrO1xuXG4gICAgaWYgKGNob2ljZSA9PT0gZXhwZWN0ZWQpIHtcbiAgICAgIHRoaXMuY29ycmVjdEFuc3dlcnMrKztcbiAgICAgIC8vIFJlc2V0IHR1cm4gcGFjZSBvbiBldmVyeSB2YWxpZCBnYXRlIHN0ZXAgc28gYWN0aXZlIHBsYXllcnMgYXZvaWQgcGFuaWNcbiAgICAgIHRoaXMudHVybkdyYWNlUmVtYWluaW5nID0gdGhpcy5jdXJyZW50TWF4R3JhY2U7XG4gICAgICB0aGlzLmluUGFuaWMgPSBmYWxzZTtcbiAgICAgIHRoaXMucGFuaWNEcmFpbkFjY3VtID0gMDtcblxuICAgICAgdGhpcy5jcnVtYnMucHVzaChjaG9pY2UgPyBub2RlLnllc0NydW1iIDogbm9kZS5ub0NydW1iKTtcbiAgICAgIGNvbnN0IG5leHRUYXJnZXQgPSBjaG9pY2UgPyBub2RlLnllc05leHQgOiBub2RlLm5vTmV4dDtcblxuICAgICAgaWYgKG5leHRUYXJnZXQuc3RhcnRzV2l0aCgnc3BlY2llczonKSkge1xuICAgICAgICB0aGlzLmhhbmRsZVNwZWNpbWVuQ2F0YWxvZ2VkKHRoaXMuY3VycmVudFNwZWNpbWVuKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUdhdGVTdGVwKCk7XG4gICAgICAgIHRoaXMuY3VycmVudE5vZGVJZCA9IG5leHRUYXJnZXQ7XG4gICAgICAgIHRoaXMuc3RlcEluZGV4Kys7XG4gICAgICAgIGNvbnN0IG5leHROb2RlID0gRElDSE9UT01PVVNfVFJFRVt0aGlzLmN1cnJlbnROb2RlSWRdO1xuICAgICAgICB0aGlzLnVpLnJlbmRlck5vZGUoXG4gICAgICAgICAgbmV4dE5vZGUsXG4gICAgICAgICAgdGhpcy5wbGF0ZUNvdW50ZXIsXG4gICAgICAgICAgdGhpcy5jcnVtYnMsXG4gICAgICAgICAgdGhpcy5xdWFyYW50aW5lZFNldC5oYXModGhpcy5jdXJyZW50U3BlY2ltZW4uaWQpLFxuICAgICAgICApO1xuICAgICAgICB0aGlzLnVpLnVwZGF0ZUh1ZCh0aGlzLmdldFN0YXRlU25hcHNob3QoKSwgdGhpcy5jdXJyZW50TWF4R3JhY2UpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhbmRsZVdyb25nVHJhaXRDaG9pY2UoZXhwZWN0ZWQgPyBub2RlLnllc0xhYmVsIDogbm9kZS5ub0xhYmVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNwZWNpbWVuQ2F0YWxvZ2VkKHNwZWM6IFNwZWNpbWVuKTogdm9pZCB7XG4gICAgdGhpcy50cmFuc2l0aW9uTG9jayA9IHRydWU7XG4gICAgdGhpcy51aS5zZXRCdXR0b25zRW5hYmxlZChmYWxzZSk7XG5cbiAgICB0aGlzLnF1YXJhbnRpbmVkU2V0LmRlbGV0ZShzcGVjLmlkKTtcbiAgICBpZiAoIXRoaXMuY2F0YWxvZ2VkSWRzLmluY2x1ZGVzKHNwZWMuaWQpKSB7XG4gICAgICB0aGlzLmNhdGFsb2dlZElkcy5wdXNoKHNwZWMuaWQpO1xuICAgIH1cbiAgICB0aGlzLnN0cmVhaysrO1xuICAgIGNvbnN0IHJhcml0eUJvbnVzID0gc3BlYy50YWcgPT09ICdSQVJFJyA/IDQwIDogc3BlYy50YWcgPT09ICdWRU5PTU9VUycgPyAzMCA6IDE1O1xuICAgIGNvbnN0IHNwZWVkQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMudHVybkdyYWNlUmVtYWluaW5nICogMik7XG4gICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbig1MCwgKHRoaXMuc3RyZWFrIC0gMSkgKiAxMCk7XG4gICAgY29uc3QgZ2FpbmVkID0gMTAwICsgcmFyaXR5Qm9udXMgKyBzcGVlZEJvbnVzICsgc3RyZWFrQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG4gICAgdGhpcy5yZXB1dGF0aW9uID0gTWF0aC5taW4oMTAwLCB0aGlzLnJlcHV0YXRpb24gKyA1KTtcblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMub25IaWdoU2NvcmVVcGRhdGUodGhpcy5oaWdoU2NvcmUpO1xuICAgIH1cblxuICAgIC8vIFBsYXkgYXVkaW8gKyAzIGNlbGVicmF0b3J5IHZpc3VhbCBlZmZlY3RzXG4gICAgdGhpcy5hdWRpby5wbGF5Q2F0YWxvZ0NlbGVicmF0aW9uKCk7XG4gICAgdGhpcy50cmlnZ2VyTXVzZXVtU3RhbXAoKTtcbiAgICB0aGlzLnRyaWdnZXJNYWduaWZpZXJHbGludCgpO1xuICAgIHRoaXMudHJpZ2dlcldhdGVyY29sb3JXYXNoKHNwZWMuZ2xvd0NvbG9yKTtcblxuICAgIHRoaXMudWkuc2hvd0NhdGFsb2dlZEJhbm5lcihzcGVjLCBnYWluZWQpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpLCB0aGlzLmN1cnJlbnRNYXhHcmFjZSk7XG5cbiAgICB0aGlzLnBsYXRlQ291bnRlcisrO1xuICAgIHRoaXMudHJhbnNpdGlvblRpbWVyID0gMS42NTtcbiAgICB0aGlzLnBlbmRpbmdOZXh0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UGFnZUZsaXAoKTtcbiAgICAgIHRoaXMubG9hZE5leHRTcGVjaW1lbigpO1xuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVdyb25nVHJhaXRDaG9pY2UoZXhwZWN0ZWRMYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRTcGVjaW1lbikgcmV0dXJuO1xuICAgIHRoaXMudHJhbnNpdGlvbkxvY2sgPSB0cnVlO1xuICAgIHRoaXMudWkuc2V0QnV0dG9uc0VuYWJsZWQoZmFsc2UpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5V3JvbmdDaG9pY2UoKTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG5cbiAgICAvLyBTZXRiYWNrIDE6IFJlcHV0YXRpb24gcGVuYWx0eSArIHJ1c2ggbmV4dCBlbnRyeVxuICAgIHRoaXMucmVwdXRhdGlvbiA9IE1hdGgubWF4KDAsIHRoaXMucmVwdXRhdGlvbiAtIFJFUFVUQVRJT05fUEVOQUxUWSk7XG4gICAgdGhpcy5ydXNoTmV4dEVudHJ5ID0gdHJ1ZTtcblxuICAgIC8vIFNldGJhY2sgMjogU3BlY2ltZW4gUXVhcmFudGluZSAtPiBzZW50IGJhY2sgdG8gZmllbGQgdGVudHMgZm9yIHJlLWluc3BlY3Rpb25cbiAgICBjb25zdCBzcGVjSWQgPSB0aGlzLmN1cnJlbnRTcGVjaW1lbi5pZDtcbiAgICB0aGlzLnF1YXJhbnRpbmVkU2V0LmFkZChzcGVjSWQpO1xuICAgIGNvbnN0IGluc2VydElkeCA9IE1hdGgubWluKDIsIHRoaXMucXVldWUubGVuZ3RoKTtcbiAgICB0aGlzLnF1ZXVlLnNwbGljZShpbnNlcnRJZHgsIDAsIHNwZWNJZCk7XG5cbiAgICAvLyBWaXN1YWwgcXVhcmFudGluZSBzaGFrZSAmIHJlZCBpbmsgZmxhc2hcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA2KTtcbiAgICB0aGlzLmRyYXdRdWFyYW50aW5lRmxhc2goKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnNwZWNpbWVuU3ByaXRlLFxuICAgICAgeDogdGhpcy5wbGF0ZVggLSA2NCxcbiAgICAgIGFscGhhOiAwLjIsXG4gICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgZWFzZTogJ1F1YWQuSW4nLFxuICAgIH0pO1xuXG4gICAgdGhpcy51aS5zaG93UXVhcmFudGluZUJhbm5lcihleHBlY3RlZExhYmVsLCBSRVBVVEFUSU9OX1BFTkFMVFkpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpLCB0aGlzLmN1cnJlbnRNYXhHcmFjZSk7XG5cbiAgICBpZiAodGhpcy5yZXB1dGF0aW9uIDw9IDApIHtcbiAgICAgIHRoaXMudHJhbnNpdGlvblRpbWVyID0gMS4xO1xuICAgICAgdGhpcy5wZW5kaW5nTmV4dEFjdGlvbiA9ICgpID0+XG4gICAgICAgIHRoaXMuZmluaXNoRXhwZWRpdGlvbihcbiAgICAgICAgICBmYWxzZSxcbiAgICAgICAgICAnUmVzZWFyY2ggZnVuZGluZyB3YXMgZGVwbGV0ZWQgYWZ0ZXIgcmVwZWF0ZWQgc3BlY2ltZW4gbWlzbGFiZWxpbmcuJyxcbiAgICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnRyYW5zaXRpb25UaW1lciA9IDEuNDU7XG4gICAgdGhpcy5wZW5kaW5nTmV4dEFjdGlvbiA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBhZ2VGbGlwKCk7XG4gICAgICB0aGlzLmxvYWROZXh0U3BlY2ltZW4oKTtcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hFeHBlZGl0aW9uKHZpY3Rvcnk6IGJvb2xlYW4sIHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMudHJhbnNpdGlvbkxvY2sgPSBmYWxzZTtcbiAgICB0aGlzLnBlbmRpbmdOZXh0QWN0aW9uID0gbnVsbDtcblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMub25IaWdoU2NvcmVVcGRhdGUodGhpcy5oaWdoU2NvcmUpO1xuICAgIH1cblxuICAgIGNvbnN0IGFjY3VyYWN5UGN0ID1cbiAgICAgIHRoaXMudG90YWxBbnN3ZXJzID4gMCA/IE1hdGgucm91bmQoKHRoaXMuY29ycmVjdEFuc3dlcnMgLyB0aGlzLnRvdGFsQW5zd2VycykgKiAxMDApIDogMTAwO1xuXG4gICAgY29uc3Qgc3VtbWFyeTogRXhwZWRpdGlvblN1bW1hcnkgPSB7XG4gICAgICB2aWN0b3J5LFxuICAgICAgcmVhc29uLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgY2F0YWxvZ2VkSWRzOiBbLi4udGhpcy5jYXRhbG9nZWRJZHNdLFxuICAgICAgdG90YWxTcGVjaWVzOiBTUEVDSU1FTlMubGVuZ3RoLFxuICAgICAgcmVwdXRhdGlvbjogTWF0aC5yb3VuZCh0aGlzLnJlcHV0YXRpb24pLFxuICAgICAgYWNjdXJhY3lQY3QsXG4gICAgfTtcbiAgICB0aGlzLnVpLnNob3dTdW1tYXJ5KHN1bW1hcnkpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gQ0VMRUJSQVRPUlkgJiBTRVRCQUNLIFZGWCA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgdHJpZ2dlck11c2V1bVN0YW1wKCk6IHZvaWQge1xuICAgIGNvbnN0IHN4ID0gdGhpcy5wbGF0ZVggKyA4MiAqIHRoaXMucGxhdGVTY2FsZSArIDE4O1xuICAgIGNvbnN0IHN5ID0gdGhpcy5wbGF0ZVkgKyA5NSAqIHRoaXMucGxhdGVTY2FsZSArIDE0O1xuICAgIGNvbnN0IGZpbmFsU2NhbGUgPSBNYXRoLm1heCgwLjI0LCB0aGlzLnBsYXRlU2NhbGUgKiAwLjQ0KTtcblxuICAgIHRoaXMuc3RhbXBTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihzeCwgc3kpXG4gICAgICAuc2V0Um90YXRpb24oLTAuMTgpXG4gICAgICAuc2V0QWxwaGEoMC45NSlcbiAgICAgIC5zZXRTY2FsZShmaW5hbFNjYWxlICogMS44NSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zdGFtcFNwcml0ZSxcbiAgICAgIHNjYWxlOiBmaW5hbFNjYWxlLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDExMCwgMC4wMDQpO1xuICAgICAgICAvLyBCdXJzdCBnb2xkZW4gaW5rIHNwYXJrcyBhcm91bmQgdGhlIG11c2V1bSBzdGFtcFxuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI2OyBpKyspIHtcbiAgICAgICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDI2ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yNTtcbiAgICAgICAgICBjb25zdCBzcGQgPSA3NSArIE1hdGgucmFuZG9tKCkgKiAxNDU7XG4gICAgICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgICAgICB4OiBzeCxcbiAgICAgICAgICAgIHk6IHN5LFxuICAgICAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweGY3ZDU2YiA6IDB4NTZmMGI4LFxuICAgICAgICAgICAgc2l6ZTogMiArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTWFnbmlmaWVyR2xpbnQoKTogdm9pZCB7XG4gICAgdGhpcy5nbGludFByb2dyZXNzID0gMDtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlcldhdGVyY29sb3JXYXNoKGFjY2VudENvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwYWxldHRlID0gW2FjY2VudENvbG9yLCAweDM4Yjg4OSwgMHg0ZWE4ZGUsIDB4ZThiMDRiLCAweGQ2Njg5Yl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gNiArIE1hdGgucmFuZG9tKCkgKiAwLjU7XG4gICAgICBjb25zdCBkaXN0ID0gMzUgKyBNYXRoLnJhbmRvbSgpICogODU7XG4gICAgICB0aGlzLmJsb29tcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5wbGF0ZVggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogdGhpcy5wbGF0ZVkgKyBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgcjogMTIsXG4gICAgICAgIG1heFI6IDY1ICsgTWF0aC5yYW5kb20oKSAqIDc1LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgICBhbHBoYTogMC4yNixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS40NSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdRdWFyYW50aW5lRmxhc2goKTogdm9pZCB7XG4gICAgdGhpcy5xdWFyYW50aW5lR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgciA9IDEzNSAqIHRoaXMucGxhdGVTY2FsZSArIDI0O1xuICAgIHRoaXMucXVhcmFudGluZUdmeC5saW5lU3R5bGUoNSwgMHhhODI1MjUsIDAuNzgpO1xuICAgIHRoaXMucXVhcmFudGluZUdmeC5zdHJva2VDaXJjbGUodGhpcy5wbGF0ZVgsIHRoaXMucGxhdGVZLCByKTtcbiAgICB0aGlzLnF1YXJhbnRpbmVHZngubGluZVN0eWxlKDQsIDB4YTgyNTI1LCAwLjY1KTtcbiAgICB0aGlzLnF1YXJhbnRpbmVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5xdWFyYW50aW5lR2Z4Lm1vdmVUbyh0aGlzLnBsYXRlWCAtIHIgKiAwLjU1LCB0aGlzLnBsYXRlWSAtIHIgKiAwLjU1KTtcbiAgICB0aGlzLnF1YXJhbnRpbmVHZngubGluZVRvKHRoaXMucGxhdGVYICsgciAqIDAuNTUsIHRoaXMucGxhdGVZICsgciAqIDAuNTUpO1xuICAgIHRoaXMucXVhcmFudGluZUdmeC5tb3ZlVG8odGhpcy5wbGF0ZVggKyByICogMC41NSwgdGhpcy5wbGF0ZVkgLSByICogMC41NSk7XG4gICAgdGhpcy5xdWFyYW50aW5lR2Z4LmxpbmVUbyh0aGlzLnBsYXRlWCAtIHIgKiAwLjU1LCB0aGlzLnBsYXRlWSArIHIgKiAwLjU1KTtcbiAgICB0aGlzLnF1YXJhbnRpbmVHZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gVVBEQVRFICYgREVURVJNSU5JU1RJQyBTSU0gPT09PT09PT09PT09PT09PT09PT1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcblxuICAgIC8vIFBvbGwgaGFyZHdhcmUgZ2FtZXBhZCBpZiBjb25uZWN0ZWRcbiAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcblxuICAgIC8vIFNtb290aGx5IG1vdmUgbWFnbmlmeWluZyBsZW5zIChnZW50bGUgZmlndXJlLWVpZ2h0IGRyaWZ0IHdoZW4gaWRsZSlcbiAgICBpZiAoIXRoaXMucG9pbnRlckFjdGl2ZSkge1xuICAgICAgY29uc3Qgb3JiaXQgPSA1NSAqIHRoaXMucGxhdGVTY2FsZTtcbiAgICAgIHRoaXMudGFyZ2V0TGVuc1ggPSB0aGlzLnBsYXRlWCArIE1hdGguY29zKHRoaXMuZWxhcHNlZFNlYyAqIDAuNykgKiBvcmJpdDtcbiAgICAgIHRoaXMudGFyZ2V0TGVuc1kgPSB0aGlzLnBsYXRlWSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDEuMSkgKiAob3JiaXQgKiAwLjY1KTtcbiAgICB9XG4gICAgY29uc3QgbGVycCA9IE1hdGgubWluKDEsIGR0ICogMTQpO1xuICAgIHRoaXMubGVuc1ggKz0gKHRoaXMudGFyZ2V0TGVuc1ggLSB0aGlzLmxlbnNYKSAqIGxlcnA7XG4gICAgdGhpcy5sZW5zWSArPSAodGhpcy50YXJnZXRMZW5zWSAtIHRoaXMubGVuc1kpICogbGVycDtcblxuICAgIC8vIFBsYXlpbmcgdGltZXJzICYgU2V0YmFjayAzIChUaW1lIFRyaWFsIFBhbmljKVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy50cmFuc2l0aW9uTG9jaykge1xuICAgICAgICB0aGlzLnRyYW5zaXRpb25UaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMudHJhbnNpdGlvblRpbWVyIDw9IDAgJiYgdGhpcy5wZW5kaW5nTmV4dEFjdGlvbikge1xuICAgICAgICAgIGNvbnN0IGZuID0gdGhpcy5wZW5kaW5nTmV4dEFjdGlvbjtcbiAgICAgICAgICB0aGlzLnBlbmRpbmdOZXh0QWN0aW9uID0gbnVsbDtcbiAgICAgICAgICBmbigpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRlYWRsaW5lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5kZWFkbGluZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgICAgaWYgKHRoaXMuZGVhZGxpbmVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZmluaXNoRXhwZWRpdGlvbihcbiAgICAgICAgICAgIGZhbHNlLFxuICAgICAgICAgICAgJ1RoZSBtdXNldW0gY291cmllciBkZXBhcnRlZCBiZWZvcmUgYWxsIHNwZWNpbWVucyBjb3VsZCBiZSBjbGFzc2lmaWVkLicsXG4gICAgICAgICAgKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGhpcy50dXJuR3JhY2VSZW1haW5pbmcgPiAwKSB7XG4gICAgICAgICAgdGhpcy50dXJuR3JhY2VSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnR1cm5HcmFjZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBFbnRlciBUaW1lIFRyaWFsIFBhbmljOiBkcmFpbiBSZXNlYXJjaCBQb2ludHMgZXZlcnkgMyBzZWNvbmRzXG4gICAgICAgICAgdGhpcy5pblBhbmljID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnBhbmljRHJhaW5BY2N1bSArPSBkdDtcbiAgICAgICAgICBpZiAodGhpcy5wYW5pY0RyYWluQWNjdW0gPj0gUEFOSUNfRFJBSU5fSU5URVJWQUxfU0VDKSB7XG4gICAgICAgICAgICB0aGlzLnBhbmljRHJhaW5BY2N1bSAtPSBQQU5JQ19EUkFJTl9JTlRFUlZBTF9TRUM7XG4gICAgICAgICAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIDIpO1xuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5UGFuaWNUaWNrKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpLCB0aGlzLmN1cnJlbnRNYXhHcmFjZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVMZW5zVmlzdWFscygpO1xuICAgIHRoaXMudXBkYXRlSG90c3BvdHMoKTtcbiAgICB0aGlzLnVwZGF0ZUF0bW9zcGhlcmVBbmRWZngoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXggPSBNYXRoLmFicyhwYWQuYXhlc1swXSB8fCAwKSA+IDAuMTggPyBwYWQuYXhlc1swXSA6IDA7XG4gICAgY29uc3QgYXkgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSB8fCAwKSA+IDAuMTggPyBwYWQuYXhlc1sxXSA6IDA7XG4gICAgaWYgKGF4ICE9PSAwIHx8IGF5ICE9PSAwKSB7XG4gICAgICB0aGlzLnBvaW50ZXJBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5zZXRMZW5zVGFyZ2V0Q2xhbXBlZCh0aGlzLnRhcmdldExlbnNYICsgYXggKiAyNjAgKiBkdCwgdGhpcy50YXJnZXRMZW5zWSArIGF5ICogMjYwICogZHQpO1xuICAgIH1cblxuICAgIGNvbnN0IGFEb3duID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgY29uc3QgYkRvd24gPSBCb29sZWFuKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBzdGFydERvd24gPSBCb29sZWFuKHBhZC5idXR0b25zWzldPy5wcmVzc2VkKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnRyYW5zaXRpb25Mb2NrKSB7XG4gICAgICBpZiAoYURvd24gJiYgIXRoaXMuZ2FtZXBhZFByZXZCdXR0b25zWzBdKSB0aGlzLmFuc3dlckdhdGUodHJ1ZSk7XG4gICAgICBpZiAoYkRvd24gJiYgIXRoaXMuZ2FtZXBhZFByZXZCdXR0b25zWzFdKSB0aGlzLmFuc3dlckdhdGUoZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAoKGFEb3duICYmICF0aGlzLmdhbWVwYWRQcmV2QnV0dG9uc1swXSkgfHwgKHN0YXJ0RG93biAmJiAhdGhpcy5nYW1lcGFkUHJldkJ1dHRvbnNbMl0pKSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3RXhwZWRpdGlvbigpO1xuICAgIH1cblxuICAgIHRoaXMuZ2FtZXBhZFByZXZCdXR0b25zWzBdID0gYURvd247XG4gICAgdGhpcy5nYW1lcGFkUHJldkJ1dHRvbnNbMV0gPSBiRG93bjtcbiAgICB0aGlzLmdhbWVwYWRQcmV2QnV0dG9uc1syXSA9IHN0YXJ0RG93bjtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTGVuc1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgem9vbUZhY3RvciA9IDIuMjU7XG4gICAgY29uc3QgdGV4U2l6ZSA9IDI1NjtcbiAgICBjb25zdCBoYWxmID0gdGV4U2l6ZSAvIDI7XG5cbiAgICB0aGlzLmxlbnNDYW52YXNJbWcuc2V0UG9zaXRpb24odGhpcy5sZW5zWCwgdGhpcy5sZW5zWSk7XG4gICAgdGhpcy5tYWduaWZpZXJGcmFtZS5zZXRQb3NpdGlvbih0aGlzLmxlbnNYLCB0aGlzLmxlbnNZKTtcblxuICAgIGNvbnN0IGN0eCA9IHRoaXMubGVuc0NhbnZhc1RleC5jb250ZXh0O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdGV4U2l6ZSwgdGV4U2l6ZSk7XG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIENpcmN1bGFyIG9wdGljYWwgbGVucyBjbGlwXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoaGFsZiwgaGFsZiwgaGFsZiAtIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIGlsbHVtaW5hdGVkIHBhcmNobWVudCBsZW5zIGJhc2Ugc28gbWFnbmlmaWVkIGRldGFpbHMgcG9wIGNyaXNwbHlcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNWVhZDInO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0ZXhTaXplLCB0ZXhTaXplKTtcblxuICAgIC8vIERyYXcgbWFnbmlmaWVkIHNwZWNpbWVuIGltYWdlIGFsaWduZWQgdG8gKGxlbnNYLCBsZW5zWSlcbiAgICBpZiAodGhpcy5jdXJyZW50U3BlY2ltZW4gJiYgdGhpcy5zcGVjaW1lblNwcml0ZS5hbHBoYSA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuZ2V0KHRoaXMuY3VycmVudFNwZWNpbWVuLnRleHR1cmVLZXkpO1xuICAgICAgY29uc3Qgc3JjSW1nID0gdGV4Py5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQgfCBIVE1MQ2FudmFzRWxlbWVudCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChzcmNJbWcgJiYgKHNyY0ltZyBhcyBIVE1MSW1hZ2VFbGVtZW50KS53aWR0aCA+IDApIHtcbiAgICAgICAgY29uc3QgaW1nVyA9IChzcmNJbWcgYXMgSFRNTEltYWdlRWxlbWVudCkud2lkdGg7XG4gICAgICAgIGNvbnN0IGltZ0ggPSAoc3JjSW1nIGFzIEhUTUxJbWFnZUVsZW1lbnQpLmhlaWdodDtcbiAgICAgICAgY29uc3QgcHhQZXJXb3JsZCA9IGhhbGYgLyBNYXRoLm1heCgxLCB0aGlzLmxlbnNSYWRpdXMpO1xuICAgICAgICBjb25zdCBkcmF3VyA9IGltZ1cgKiB0aGlzLnBsYXRlU2NhbGUgKiB6b29tRmFjdG9yICogcHhQZXJXb3JsZDtcbiAgICAgICAgY29uc3QgZHJhd0ggPSBpbWdIICogdGhpcy5wbGF0ZVNjYWxlICogem9vbUZhY3RvciAqIHB4UGVyV29ybGQ7XG4gICAgICAgIGNvbnN0IGR4ID0gKHRoaXMuc3BlY2ltZW5TcHJpdGUueCAtIHRoaXMubGVuc1gpICogem9vbUZhY3RvciAqIHB4UGVyV29ybGQ7XG4gICAgICAgIGNvbnN0IGR5ID0gKHRoaXMuc3BlY2ltZW5TcHJpdGUueSAtIHRoaXMubGVuc1kpICogem9vbUZhY3RvciAqIHB4UGVyV29ybGQ7XG5cbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gdGhpcy5zcGVjaW1lblNwcml0ZS5hbHBoYTtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShzcmNJbWcsIGhhbGYgKyBkeCAtIGRyYXdXIC8gMiwgaGFsZiArIGR5IC0gZHJhd0ggLyAyLCBkcmF3VywgZHJhd0gpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNvZnQganVuZ2xlIGZvZyByYWRpYWwgbWlzdCBjb25kZW5zaW5nIGFyb3VuZCB0aGUgb3V0ZXIgZ2xhc3MgZWRnZVxuICAgIGNvbnN0IGZvZ1B1bHNlID0gMC4yNCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDEuNCkgKiAwLjA2O1xuICAgIGNvbnN0IGZvZ0dyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoaGFsZiwgaGFsZiwgaGFsZiAqIDAuNTYsIGhhbGYsIGhhbGYsIGhhbGYpO1xuICAgIGZvZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIyMCwgMjQ1LCAyMzYsIDApJyk7XG4gICAgZm9nR3JhZC5hZGRDb2xvclN0b3AoMC43NiwgYHJnYmEoMjEwLCAyMzgsIDIyOCwgJHtmb2dQdWxzZSAqIDAuMzV9KWApO1xuICAgIGZvZ0dyYWQuYWRkQ29sb3JTdG9wKDEsIGByZ2JhKDE5NSwgMjMwLCAyMjAsICR7Zm9nUHVsc2V9KWApO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmb2dHcmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0ZXhTaXplLCB0ZXhTaXplKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgdGhpcy5sZW5zQ2FudmFzVGV4LnJlZnJlc2goKTtcblxuICAgIC8vIERlbGljYXRlIHNwZWN1bGFyIGdsYXNzIHJlZmxlY3Rpb24gYXJjICYgZmluZSBuYXR1cmFsaXN0IHJldGljbGUgdGlja3NcbiAgICB0aGlzLmxlbnNHbGFzc0dmeC5jbGVhcigpO1xuICAgIHRoaXMubGVuc0dsYXNzR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjQyKTtcbiAgICB0aGlzLmxlbnNHbGFzc0dmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmxlbnNHbGFzc0dmeC5hcmMoXG4gICAgICB0aGlzLmxlbnNYLFxuICAgICAgdGhpcy5sZW5zWSxcbiAgICAgIHRoaXMubGVuc1JhZGl1cyAqIDAuNzgsXG4gICAgICBQaGFzZXIuTWF0aC5EZWdUb1JhZCgyMTApLFxuICAgICAgUGhhc2VyLk1hdGguRGVnVG9SYWQoMjYyKSxcbiAgICApO1xuICAgIHRoaXMubGVuc0dsYXNzR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIHRoaXMubGVuc0dsYXNzR2Z4LmxpbmVTdHlsZSgxLCAweDNiMmExYywgMC4yNik7XG4gICAgdGhpcy5sZW5zR2xhc3NHZngubGluZUJldHdlZW4odGhpcy5sZW5zWCAtIDEwLCB0aGlzLmxlbnNZLCB0aGlzLmxlbnNYICsgMTAsIHRoaXMubGVuc1kpO1xuICAgIHRoaXMubGVuc0dsYXNzR2Z4LmxpbmVCZXR3ZWVuKHRoaXMubGVuc1gsIHRoaXMubGVuc1kgLSAxMCwgdGhpcy5sZW5zWCwgdGhpcy5sZW5zWSArIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSG90c3BvdHMoKTogdm9pZCB7XG4gICAgdGhpcy5ob3RzcG90R2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRTcGVjaW1lbiB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudHJhbnNpdGlvbkxvY2spIHtcbiAgICAgIHRoaXMuaG90c3BvdFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc3BlY0RpbSA9IDUxMiAqIHRoaXMucGxhdGVTY2FsZTtcbiAgICBsZXQgYWN0aXZlTGFiZWw6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGxldCBhY3RpdmVYID0gMDtcbiAgICBsZXQgYWN0aXZlWSA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5jdXJyZW50U3BlY2ltZW4uaG90c3BvdHMpIHtcbiAgICAgIGNvbnN0IGh4ID0gdGhpcy5wbGF0ZVggKyBoLm54ICogc3BlY0RpbTtcbiAgICAgIGNvbnN0IGh5ID0gdGhpcy5wbGF0ZVkgKyBoLm55ICogc3BlY0RpbTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMubGVuc1gsIHRoaXMubGVuc1ksIGh4LCBoeSk7XG5cbiAgICAgIC8vIFN1YnRsZSBnbG93aW5nIGJyYXNzIHBpbiBkb3Qgb24gc3BlY2ltZW5cbiAgICAgIGNvbnN0IHB1bHNlID0gMC4zNSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAzLjIgKyBoeCk7XG4gICAgICB0aGlzLmhvdHNwb3RHZnguZmlsbFN0eWxlKHRoaXMuY3VycmVudFNwZWNpbWVuLmdsb3dDb2xvciwgcHVsc2UpO1xuICAgICAgdGhpcy5ob3RzcG90R2Z4LmZpbGxDaXJjbGUoaHgsIGh5LCA0LjUpO1xuXG4gICAgICBpZiAoZGlzdCA8PSB0aGlzLmxlbnNSYWRpdXMgKiAwLjY1ICYmICFhY3RpdmVMYWJlbCkge1xuICAgICAgICBhY3RpdmVMYWJlbCA9IGgubGFiZWw7XG4gICAgICAgIGFjdGl2ZVggPSBoeDtcbiAgICAgICAgYWN0aXZlWSA9IGh5O1xuICAgICAgICB0aGlzLmhvdHNwb3RHZngubGluZVN0eWxlKDIsIDB4ZjdkNTZiLCAwLjkpO1xuICAgICAgICB0aGlzLmhvdHNwb3RHZnguc3Ryb2tlQ2lyY2xlKGh4LCBoeSwgMTEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChhY3RpdmVMYWJlbCkge1xuICAgICAgaWYgKGFjdGl2ZUxhYmVsICE9PSB0aGlzLmxhc3RIb3RzcG90TGFiZWwpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5TGVuc0ZvY3VzKCk7XG4gICAgICAgIHRoaXMubGFzdEhvdHNwb3RMYWJlbCA9IGFjdGl2ZUxhYmVsO1xuICAgICAgICB0aGlzLnVpLnNldExlbnNIb3RzcG90SGludChhY3RpdmVMYWJlbCk7XG4gICAgICB9XG4gICAgICB0aGlzLmhvdHNwb3RUZXh0XG4gICAgICAgIC5zZXRUZXh0KGFjdGl2ZUxhYmVsKVxuICAgICAgICAuc2V0UG9zaXRpb24oXG4gICAgICAgICAgUGhhc2VyLk1hdGguQ2xhbXAoYWN0aXZlWCwgMTEwLCB0aGlzLnNjYWxlLndpZHRoICogMC40OCksXG4gICAgICAgICAgTWF0aC5tYXgoNzYsIGFjdGl2ZVkgLSAxOCksXG4gICAgICAgIClcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLmxhc3RIb3RzcG90TGFiZWwgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5sYXN0SG90c3BvdExhYmVsID0gbnVsbDtcbiAgICAgICAgdGhpcy51aS5zZXRMZW5zSG90c3BvdEhpbnQobnVsbCk7XG4gICAgICB9XG4gICAgICB0aGlzLmhvdHNwb3RUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQXRtb3NwaGVyZUFuZFZmeChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gMS4gU3BlY2ltZW4gYmlvbHVtaW5lc2NlbnQgZHVzayBhdXJhXG4gICAgdGhpcy5nbG93R2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuY3VycmVudFNwZWNpbWVuKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMTQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAyLjIpICogMC4wNTtcbiAgICAgIGNvbnN0IGdsb3dSID0gMTQ1ICogdGhpcy5wbGF0ZVNjYWxlICsgMjg7XG4gICAgICB0aGlzLmdsb3dHZnguZmlsbFN0eWxlKHRoaXMuY3VycmVudFNwZWNpbWVuLmdsb3dDb2xvciwgcHVsc2UgKiAwLjU1KTtcbiAgICAgIHRoaXMuZ2xvd0dmeC5maWxsQ2lyY2xlKHRoaXMucGxhdGVYLCB0aGlzLnBsYXRlWSwgZ2xvd1IpO1xuICAgICAgdGhpcy5nbG93R2Z4LmZpbGxTdHlsZSh0aGlzLmN1cnJlbnRTcGVjaW1lbi5nbG93Q29sb3IsIHB1bHNlKTtcbiAgICAgIHRoaXMuZ2xvd0dmeC5maWxsQ2lyY2xlKHRoaXMucGxhdGVYLCB0aGlzLnBsYXRlWSwgZ2xvd1IgKiAwLjYyKTtcbiAgICB9XG5cbiAgICAvLyAyLiBXYXRlcmNvbG9yIGJsb29tcyAoY2VsZWJyYXRpb24pXG4gICAgdGhpcy53YXRlcmNvbG9yR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmxvb21zLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5ibG9vbXNbaV07XG4gICAgICBiLmxpZmUgKz0gZHQ7XG4gICAgICBjb25zdCBwID0gYi5saWZlIC8gYi5tYXhMaWZlO1xuICAgICAgaWYgKHAgPj0gMSkge1xuICAgICAgICB0aGlzLmJsb29tcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgZWFzZU91dCA9IDEgLSBNYXRoLnBvdygxIC0gcCwgMyk7XG4gICAgICBjb25zdCByYWQgPSBiLnIgKyAoYi5tYXhSIC0gYi5yKSAqIGVhc2VPdXQ7XG4gICAgICBjb25zdCBhID0gYi5hbHBoYSAqICgxIC0gcCAqIDAuNzUpO1xuICAgICAgdGhpcy53YXRlcmNvbG9yR2Z4LmZpbGxTdHlsZShiLmNvbG9yLCBhKTtcbiAgICAgIHRoaXMud2F0ZXJjb2xvckdmeC5maWxsQ2lyY2xlKGIueCwgYi55LCByYWQpO1xuICAgICAgdGhpcy53YXRlcmNvbG9yR2Z4LmxpbmVTdHlsZSgyLCBiLmNvbG9yLCBhICogMS40KTtcbiAgICAgIHRoaXMud2F0ZXJjb2xvckdmeC5zdHJva2VDaXJjbGUoYi54LCBiLnksIHJhZCAqIDAuOTIpO1xuICAgIH1cblxuICAgIC8vIDMuIE1hZ25pZmllciBnbGludCBzd2VlcCAoY2VsZWJyYXRpb24pXG4gICAgdGhpcy5nbGludEdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmdsaW50UHJvZ3Jlc3MgPj0gMCkge1xuICAgICAgdGhpcy5nbGludFByb2dyZXNzICs9IGR0ICogMS44NTtcbiAgICAgIGlmICh0aGlzLmdsaW50UHJvZ3Jlc3MgPiAxKSB7XG4gICAgICAgIHRoaXMuZ2xpbnRQcm9ncmVzcyA9IC0xO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc3dlZXBYID0gdGhpcy5wbGF0ZVggLSAxODAgKyB0aGlzLmdsaW50UHJvZ3Jlc3MgKiAzNjA7XG4gICAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4odGhpcy5nbGludFByb2dyZXNzICogTWF0aC5QSSkgKiAwLjc1O1xuICAgICAgICB0aGlzLmdsaW50R2Z4LmxpbmVTdHlsZSgxOCwgMHhmZmY4ZGMsIGFscGhhICogMC40NSk7XG4gICAgICAgIHRoaXMuZ2xpbnRHZngubGluZUJldHdlZW4oc3dlZXBYIC0gNTUsIHRoaXMucGxhdGVZICsgMTMwLCBzd2VlcFggKyA1NSwgdGhpcy5wbGF0ZVkgLSAxMzApO1xuICAgICAgICB0aGlzLmdsaW50R2Z4LmxpbmVTdHlsZSg1LCAweGZmZmZmZiwgYWxwaGEgKiAwLjkpO1xuICAgICAgICB0aGlzLmdsaW50R2Z4LmxpbmVCZXR3ZWVuKHN3ZWVwWCAtIDU1LCB0aGlzLnBsYXRlWSArIDEzMCwgc3dlZXBYICsgNTUsIHRoaXMucGxhdGVZIC0gMTMwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBHb2xkZW4gc3BhcmtzIChjZWxlYnJhdGlvbilcbiAgICB0aGlzLnNwYXJrc0dmeC5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlICs9IGR0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eCAqPSAwLjk1O1xuICAgICAgcy52eSAqPSAwLjk1O1xuICAgICAgY29uc3QgYSA9IDEgLSBzLmxpZmUgLyBzLm1heExpZmU7XG4gICAgICB0aGlzLnNwYXJrc0dmeC5maWxsU3R5bGUocy5jb2xvciwgYSk7XG4gICAgICB0aGlzLnNwYXJrc0dmeC5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnNpemUgKiBhICsgMC44KTtcbiAgICB9XG5cbiAgICAvLyA1LiBNb25zb29uIGRvd25wb3VyLCBKdW5nbGUgZm9nIHdpc3BzLCBhbmQgQmlvbHVtaW5lc2NlbnQgRHVzayBmaXJlZmxpZXNcbiAgICB0aGlzLmF0bW9zcGhlcmVHZnguY2xlYXIoKTtcblxuICAgIC8vIFJvbGxpbmcganVuZ2xlIGZvZyB3aXNwcyBhbG9uZyBlZGdlc1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZvZ1dpc3BzKSB7XG4gICAgICBmLnggKz0gZi5zcGVlZCAqIGR0O1xuICAgICAgaWYgKGYueCAtIGYucnggPiB3KSBmLnggPSAtZi5yeDtcbiAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5maWxsU3R5bGUoMHhkOGVmZTYsIGYuYWxwaGEpO1xuICAgICAgdGhpcy5hdG1vc3BoZXJlR2Z4LmZpbGxFbGxpcHNlKGYueCwgZi55LCBmLnJ4ICogMiwgZi5yeSAqIDIpO1xuICAgIH1cblxuICAgIC8vIE1vbnNvb24gcmFpbiBzdHJlYWtzIChzdWJ0bHkgY29uY2VudHJhdGVkIG5lYXIgZWRnZXMgJiB0ZW50IHJvb2YgcGVyaW1ldGVyKVxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgci54IC09IHIuc3BlZWQgKiAwLjIyICogZHQ7XG4gICAgICByLnkgKz0gci5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHIueSA+IGggKyAyMCB8fCByLnggPCAtMjApIHtcbiAgICAgICAgci54ID0gTWF0aC5yYW5kb20oKSAqICh3ICsgMTIwKTtcbiAgICAgICAgci55ID0gLTIwIC0gTWF0aC5yYW5kb20oKSAqIDYwO1xuICAgICAgICAvLyBPY2Nhc2lvbmFsbHkgc3Bhd24gYSByaXBwbGUgYWxvbmcgdGhlIG91dGVyIHRlYWsgZGVzayBib3JkZXJcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjI4ICYmIHRoaXMucmFpblJpcHBsZXMubGVuZ3RoIDwgMTQpIHtcbiAgICAgICAgICBjb25zdCBlZGdlWCA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyBNYXRoLnJhbmRvbSgpICogdyAqIDAuMTIgOiB3IC0gTWF0aC5yYW5kb20oKSAqIHcgKiAwLjEyO1xuICAgICAgICAgIHRoaXMucmFpblJpcHBsZXMucHVzaCh7XG4gICAgICAgICAgICB4OiBlZGdlWCxcbiAgICAgICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiBoLFxuICAgICAgICAgICAgcjogMixcbiAgICAgICAgICAgIG1heFI6IDE2ICsgTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICAgICAgYWxwaGE6IDAuMzUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5saW5lU3R5bGUoMS4yLCAweGM3ZThmMCwgci5hbHBoYSk7XG4gICAgICB0aGlzLmF0bW9zcGhlcmVHZngubGluZUJldHdlZW4oci54LCByLnksIHIueCArIHIubGVuICogMC4yMiwgci55IC0gci5sZW4pO1xuICAgIH1cblxuICAgIC8vIEV4cGFuZGluZyByYWluIHJpcHBsZXMgYXQgY2FtcCBlZGdlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJhaW5SaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBycCA9IHRoaXMucmFpblJpcHBsZXNbaV07XG4gICAgICBycC5yICs9IDI4ICogZHQ7XG4gICAgICBycC5hbHBoYSAtPSAwLjQ1ICogZHQ7XG4gICAgICBpZiAocnAuYWxwaGEgPD0gMCB8fCBycC5yID49IHJwLm1heFIpIHtcbiAgICAgICAgdGhpcy5yYWluUmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5hdG1vc3BoZXJlR2Z4LmxpbmVTdHlsZSgxLjIsIDB4YmZlN2YwLCBycC5hbHBoYSk7XG4gICAgICB0aGlzLmF0bW9zcGhlcmVHZnguc3Ryb2tlQ2lyY2xlKHJwLngsIHJwLnksIHJwLnIpO1xuICAgIH1cblxuICAgIC8vIEJpb2x1bWluZXNjZW50IGR1c2sgZmlyZWZsaWVzXG4gICAgZm9yIChjb25zdCBmZiBvZiB0aGlzLmZpcmVmbGllcykge1xuICAgICAgZmYucGhhc2UgKz0gZHQgKiAyLjM7XG4gICAgICBmZi54ICs9IChmZi52eCArIE1hdGguc2luKGZmLnBoYXNlKSAqIDE0KSAqIGR0O1xuICAgICAgZmYueSArPSAoZmYudnkgKyBNYXRoLmNvcyhmZi5waGFzZSAqIDAuOCkgKiAxMCkgKiBkdDtcbiAgICAgIGlmIChmZi54IDwgLTEwKSBmZi54ID0gdyArIDEwO1xuICAgICAgaWYgKGZmLnggPiB3ICsgMTApIGZmLnggPSAtMTA7XG4gICAgICBpZiAoZmYueSA8IC0xMCkgZmYueSA9IGggKyAxMDtcbiAgICAgIGlmIChmZi55ID4gaCArIDEwKSBmZi55ID0gLTEwO1xuXG4gICAgICBjb25zdCBnbG93ID0gMC4yNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4oZmYucGhhc2UgKiAxLjQpKTtcbiAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5maWxsU3R5bGUoZmYuY29sb3IsIGdsb3cgKiAwLjIyKTtcbiAgICAgIHRoaXMuYXRtb3NwaGVyZUdmeC5maWxsQ2lyY2xlKGZmLngsIGZmLnksIGZmLnJhZGl1cyAqIDQuMik7XG4gICAgICB0aGlzLmF0bW9zcGhlcmVHZnguZmlsbFN0eWxlKGZmLmNvbG9yLCBnbG93ICogMC44NSk7XG4gICAgICB0aGlzLmF0bW9zcGhlcmVHZnguZmlsbENpcmNsZShmZi54LCBmZi55LCBmZi5yYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFNUQVRFIFNOQVBTSE9UICYgSEFORExFID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMucmVwdXRhdGlvbiAvIFJFUFVUQVRJT05fUEVOQUxUWSkpLFxuICAgICAgcmVwdXRhdGlvbjogTWF0aC5yb3VuZCh0aGlzLnJlcHV0YXRpb24pLFxuICAgICAgY2F0YWxvZ2VkQ291bnQ6IHRoaXMuY2F0YWxvZ2VkSWRzLmxlbmd0aCxcbiAgICAgIHRvdGFsU3BlY2llczogU1BFQ0lNRU5TLmxlbmd0aCxcbiAgICAgIHF1YXJhbnRpbmVkQ291bnQ6IHRoaXMucXVhcmFudGluZWRTZXQuc2l6ZSxcbiAgICAgIGRlYWRsaW5lUmVtYWluaW5nOiBOdW1iZXIodGhpcy5kZWFkbGluZVJlbWFpbmluZy50b0ZpeGVkKDIpKSxcbiAgICAgIHR1cm5HcmFjZVJlbWFpbmluZzogTnVtYmVyKHRoaXMudHVybkdyYWNlUmVtYWluaW5nLnRvRml4ZWQoMikpLFxuICAgICAgaW5QYW5pYzogdGhpcy5pblBhbmljLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGN1cnJlbnRTcGVjaW1lbklkOiB0aGlzLmN1cnJlbnRTcGVjaW1lbj8uaWQgPz8gbnVsbCxcbiAgICAgIGN1cnJlbnROb2RlSWQ6IHRoaXMuY3VycmVudE5vZGVJZCxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLmxlbnNYKSwgeTogTWF0aC5yb3VuZCh0aGlzLmxlbnNZKSB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFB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UztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBLGVBQWU7QUFBQSxNQUNiLElBQUk7QUFBQSxNQUNKLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLEtBQUs7QUFBQSxNQUNMLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFFBQVE7QUFBQSxJQUNWO0FBQUE7QUFBQSxJQUdBLGFBQWE7QUFBQSxNQUNYLElBQUk7QUFBQSxNQUNKLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLEtBQUs7QUFBQSxNQUNMLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNULFNBQVM7QUFBQSxNQUNULFFBQVE7QUFBQSxJQUNWO0FBQUEsSUFDQSxjQUFjO0FBQUEsTUFDWixJQUFJO0FBQUEsTUFDSixZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixLQUFLO0FBQUEsTUFDTCxVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxTQUFTO0FBQUEsTUFDVCxRQUFRO0FBQUEsSUFDVjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsSUFBSTtBQUFBLE1BQ0osWUFBWTtBQUFBLE1BQ1osVUFBVTtBQUFBLE1BQ1YsS0FBSztBQUFBLE1BQ0wsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsU0FBUztBQUFBLE1BQ1QsUUFBUTtBQUFBLElBQ1Y7QUFBQSxFQUNGOzs7QUNwV08sTUFBTSxpQkFBTixNQUFxQjtBQUFBLElBQ2xCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElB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
