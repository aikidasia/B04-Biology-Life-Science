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

  // ../tmp/pf-build-phaser-shim-RiXjKD/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-RiXjKD/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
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
  var TRACKS = {
    bgm: "assets/audio/lab_bgm.mp3",
    crossover: "assets/audio/sfx_crossover.wav",
    split: "assets/audio/sfx_split.wav",
    flip: "assets/audio/sfx_flip.wav",
    error: "assets/audio/sfx_error.wav",
    powerup: "assets/audio/sfx_powerup.wav",
    mutation: "assets/audio/sfx_mutation.wav",
    rayClear: "assets/audio/sfx_ray_clear.wav",
    victory: "assets/audio/sfx_victory.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var LabAudio = class {
    mgr;
    loadingStarted = false;
    loadedReady = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.65,
        muteStorageKey: "meiosis_gene_shuffle_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async unlockAndStart() {
      await this.mgr.unlock();
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        await this.mgr.load(TRACKS);
        this.loadedReady = true;
      }
      if (this.loadedReady && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    safeSfx(key, opts) {
      if (!this.loadedReady) return;
      this.mgr.playSfx(key, opts);
    }
    playCrossover(combo) {
      const rate = Math.min(1.45, 0.96 + combo * 0.08);
      this.safeSfx("crossover", { volume: 0.7, rate });
    }
    playSplit() {
      this.safeSfx("split", { volume: 0.72, jitter: 0.05 });
    }
    playFlip() {
      this.safeSfx("flip", { volume: 0.58, jitter: 0.06 });
    }
    playError() {
      this.safeSfx("error", { volume: 0.78 });
    }
    playPowerup() {
      this.safeSfx("powerup", { volume: 0.75 });
    }
    playMutation() {
      this.safeSfx("mutation", { volume: 0.78 });
    }
    playRayClear() {
      this.safeSfx("rayClear", { volume: 0.65, jitter: 0.08 });
    }
    playVictory() {
      this.safeSfx("victory", { volume: 0.8 });
    }
    playClick() {
      this.safeSfx("click", { volume: 0.45 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var labAudio = new LabAudio();

  // src/genetics.ts
  var SPECIES_MILESTONES = [
    {
      id: "snow_leopard",
      name: "Snow Leopard",
      trait: "Alpine Coat Camouflage",
      threshold: 400,
      badgeFrame: 0,
      accentColor: 3732223,
      description: "High-altitude thermal coat & hypoxia adaptation unlocked."
    },
    {
      id: "sea_turtle",
      name: "Hawksbill Sea Turtle",
      trait: "Geomagnetic Navigation",
      threshold: 1e3,
      badgeFrame: 1,
      accentColor: 2549941,
      description: "Oceanic migration compass & reef foraging genetics unlocked."
    },
    {
      id: "staghorn_coral",
      name: "Staghorn Coral",
      trait: "Thermal Bleaching Resilience",
      threshold: 1800,
      badgeFrame: 2,
      accentColor: 16734855,
      description: "Heat-tolerant zooxanthellae symbiosis trait unlocked."
    },
    {
      id: "monarch_butterfly",
      name: "Monarch Butterfly",
      trait: "Multi-Gen Migration Endurance",
      threshold: 2800,
      badgeFrame: 3,
      accentColor: 16762949,
      description: "Long-range wing musculature & circadian navigation unlocked."
    }
  ];
  var PAIR_TEMPLATES = [
    {
      name: "Pair 1 (Morphology)",
      loci: ["A", "B", "C", "D"],
      traits: ["Coat", "Vision", "Agility", "Immunity"]
    },
    {
      name: "Pair 2 (Adaptation)",
      loci: ["E", "F", "G", "H"],
      traits: ["Thermal", "Compass", "Metabolic", "Repair"]
    },
    {
      name: "Pair 3 (Resilience)",
      loci: ["J", "K", "L", "M"],
      traits: ["Oxygen", "Enzyme", "Membrane", "Fertility"]
    }
  ];
  function computeChromatidSignature(alleles) {
    return alleles.map((a) => `${a.label}:${a.origin}`).join("|");
  }
  function makeAlleles(loci, origin) {
    return loci.map((letter) => ({
      locusId: letter,
      label: origin === "maternal" ? letter.toUpperCase() : letter.toLowerCase(),
      origin,
      mutated: false
    }));
  }
  function makeChromatid(id, pairId, alleles) {
    const cloned = alleles.map((a) => ({ ...a }));
    return {
      id,
      pairId,
      alleles: cloned,
      signature: computeChromatidSignature(cloned)
    };
  }
  function createHomologousPairs(pairCount, round) {
    const count = Math.max(2, Math.min(3, pairCount));
    const pairs = [];
    for (let i = 0; i < count; i++) {
      const tpl = PAIR_TEMPLATES[i % PAIR_TEMPLATES.length];
      const matAlleles = makeAlleles(tpl.loci, "maternal");
      const patAlleles = makeAlleles(tpl.loci, "paternal");
      const maternal = {
        id: `p${i}_mat`,
        pairId: i,
        baseOrigin: "maternal",
        chromatids: [
          makeChromatid(`p${i}_m0`, i, matAlleles),
          makeChromatid(`p${i}_m1`, i, matAlleles)
        ],
        splitInM2: false,
        m2Error: false,
        x: 0,
        y: 0,
        targetX: 0,
        targetY: 0,
        oscPhase: i * 1.4
      };
      const paternal = {
        id: `p${i}_pat`,
        pairId: i,
        baseOrigin: "paternal",
        chromatids: [
          makeChromatid(`p${i}_p0`, i, patAlleles),
          makeChromatid(`p${i}_p1`, i, patAlleles)
        ],
        splitInM2: false,
        m2Error: false,
        x: 0,
        y: 0,
        targetX: 0,
        targetY: 0,
        oscPhase: i * 1.4 + 0.9
      };
      pairs.push({
        pairId: i,
        name: tpl.name,
        traitNames: [...tpl.traits],
        maternal,
        paternal,
        flipped: false,
        crossovers: 0,
        crossedLoci: [false, false, false, false],
        separated: false,
        m1Error: false,
        m1ErrorSide: null,
        oscPhase: i * 1.7,
        oscSpeed: 1.55 + round * 0.14 + i * 0.18
      });
    }
    return pairs;
  }
  function performCrossingOver(pair, locusIndex, mutationChance = 0.14) {
    if (locusIndex < 0 || locusIndex >= 4) {
      return { swapped: false, mutated: false, diversityGain: 0, locusLabel: "" };
    }
    const matInner = pair.maternal.chromatids[1];
    const patInner = pair.paternal.chromatids[0];
    const temp = { ...matInner.alleles[locusIndex] };
    matInner.alleles[locusIndex] = { ...patInner.alleles[locusIndex] };
    patInner.alleles[locusIndex] = temp;
    let mutated = false;
    if (Math.random() < mutationChance && !matInner.alleles[locusIndex].mutated) {
      mutated = true;
      const targetChrom = Math.random() < 0.5 ? matInner : patInner;
      const baseLetter = targetChrom.alleles[locusIndex].locusId;
      targetChrom.alleles[locusIndex] = {
        locusId: baseLetter,
        label: `${baseLetter}*`,
        origin: "mutation",
        mutated: true
      };
    }
    matInner.signature = computeChromatidSignature(matInner.alleles);
    patInner.signature = computeChromatidSignature(patInner.alleles);
    const wasAlreadyCrossed = pair.crossedLoci[locusIndex];
    pair.crossedLoci[locusIndex] = !wasAlreadyCrossed;
    pair.crossovers += 1;
    const matOrigins = new Set(matInner.alleles.map((a) => a.origin));
    const patOrigins = new Set(patInner.alleles.map((a) => a.origin));
    const isRecombinant = matOrigins.size > 1 || patOrigins.size > 1;
    const diversityGain = isRecombinant ? mutated ? 40 : 25 : 10;
    return {
      swapped: true,
      mutated,
      diversityGain,
      locusLabel: pair.traitNames[locusIndex]
    };
  }
  function scrambleLocusByRadiation(pair) {
    const locusIndex = Math.floor(Math.random() * 4);
    const targetChrom = Math.random() < 0.5 ? pair.maternal.chromatids[0] : pair.paternal.chromatids[1];
    const current = targetChrom.alleles[locusIndex];
    const nextOrigin = current.origin === "maternal" ? "paternal" : "maternal";
    targetChrom.alleles[locusIndex] = {
      locusId: current.locusId,
      label: nextOrigin === "maternal" ? current.locusId.toUpperCase() : current.locusId.toLowerCase(),
      origin: nextOrigin,
      mutated: false
    };
    targetChrom.signature = computeChromatidSignature(targetChrom.alleles);
    return { locusIndex, trait: pair.traitNames[locusIndex] };
  }
  function createEmptyDaughterCells() {
    const makeGamete = (index, label) => ({
      index,
      label,
      chromatids: [],
      ploidyStatus: "haploid",
      isUnique: false,
      hasRecombinant: false,
      hasMutation: false,
      signature: ""
    });
    return [
      {
        side: "left",
        chromosomes: [],
        gametes: [makeGamete(0, "Gamete 1"), makeGamete(1, "Gamete 2")]
      },
      {
        side: "right",
        chromosomes: [],
        gametes: [makeGamete(2, "Gamete 3"), makeGamete(3, "Gamete 4")]
      }
    ];
  }
  function separatePairMeiosisI(pair, cells, clean) {
    const leftChrom = pair.flipped ? pair.paternal : pair.maternal;
    const rightChrom = pair.flipped ? pair.maternal : pair.paternal;
    pair.separated = true;
    if (clean) {
      pair.m1Error = false;
      pair.m1ErrorSide = null;
      cells[0].chromosomes.push(leftChrom);
      cells[1].chromosomes.push(rightChrom);
      return { errorSide: null };
    } else {
      const errorSide = Math.random() < 0.5 ? "left" : "right";
      pair.m1Error = true;
      pair.m1ErrorSide = errorSide;
      if (errorSide === "left") {
        cells[0].chromosomes.push(leftChrom, rightChrom);
      } else {
        cells[1].chromosomes.push(leftChrom, rightChrom);
      }
      return { errorSide };
    }
  }
  function repairMeiosisIError(pairs, cells) {
    const broken = pairs.find((p) => p.separated && p.m1Error);
    if (!broken) return null;
    const fromCell = broken.m1ErrorSide === "left" ? cells[0] : cells[1];
    const toCell = broken.m1ErrorSide === "left" ? cells[1] : cells[0];
    const idx = fromCell.chromosomes.findIndex((c) => c.pairId === broken.pairId);
    if (idx >= 0) {
      const [moved] = fromCell.chromosomes.splice(idx, 1);
      toCell.chromosomes.push(moved);
    }
    broken.m1Error = false;
    broken.m1ErrorSide = null;
    return broken;
  }
  function splitChromatidMeiosisII(cell, chromIndex, clean) {
    const chrom = cell.chromosomes[chromIndex];
    if (!chrom || chrom.splitInM2) return { error: false };
    chrom.splitInM2 = true;
    if (clean) {
      chrom.m2Error = false;
      cell.gametes[0].chromatids.push(chrom.chromatids[0]);
      cell.gametes[1].chromatids.push(chrom.chromatids[1]);
      return { error: false };
    } else {
      chrom.m2Error = true;
      const target = Math.random() < 0.5 ? 0 : 1;
      cell.gametes[target].chromatids.push(chrom.chromatids[0], chrom.chromatids[1]);
      return { error: true };
    }
  }
  function repairMeiosisIIError(cells) {
    for (const cell of cells) {
      const broken = cell.chromosomes.find((c) => c.splitInM2 && c.m2Error);
      if (!broken) continue;
      const g0HasBoth = cell.gametes[0].chromatids.filter((ch) => ch.pairId === broken.pairId).length > cell.gametes[1].chromatids.filter((ch) => ch.pairId === broken.pairId).length;
      const fromG = g0HasBoth ? cell.gametes[0] : cell.gametes[1];
      const toG = g0HasBoth ? cell.gametes[1] : cell.gametes[0];
      const idx = fromG.chromatids.findIndex((ch) => ch.pairId === broken.pairId);
      if (idx >= 0) {
        const [moved] = fromG.chromatids.splice(idx, 1);
        toG.chromatids.push(moved);
      }
      broken.m2Error = false;
      return true;
    }
    return false;
  }
  function evaluateGametes(cells, expectedN, currentConservationPoints, unlockedIds, viability, combo) {
    const allGametes = [
      cells[0].gametes[0],
      cells[0].gametes[1],
      cells[1].gametes[0],
      cells[1].gametes[1]
    ];
    const sigCounts = /* @__PURE__ */ new Map();
    for (const g of allGametes) {
      const pairIds = new Set(g.chromatids.map((c) => c.pairId));
      if (g.chromatids.length > expectedN) {
        g.ploidyStatus = "trisomy";
      } else if (g.chromatids.length < expectedN || pairIds.size < expectedN) {
        g.ploidyStatus = "monosomy";
      } else {
        g.ploidyStatus = "haploid";
      }
      g.hasRecombinant = g.chromatids.some((ch) => {
        const origins = new Set(ch.alleles.map((a) => a.origin));
        return origins.size > 1;
      });
      g.hasMutation = g.chromatids.some((ch) => ch.alleles.some((a) => a.mutated));
      const sortedSigs = [...g.chromatids].sort((a, b) => a.pairId - b.pairId).map((c) => c.signature).join("||");
      g.signature = `${g.ploidyStatus}::${sortedSigs}`;
      sigCounts.set(g.signature, (sigCounts.get(g.signature) ?? 0) + 1);
    }
    let haploidCount = 0;
    let recombinantCount = 0;
    let mutationCount = 0;
    const seenUnique = /* @__PURE__ */ new Set();
    for (const g of allGametes) {
      if (g.ploidyStatus === "haploid") haploidCount++;
      if (g.hasRecombinant) recombinantCount++;
      if (g.hasMutation) mutationCount++;
      g.isUnique = (sigCounts.get(g.signature) ?? 0) === 1;
      seenUnique.add(g.signature);
    }
    const uniqueCount = seenUnique.size;
    const perfectPloidy = haploidCount === 4;
    const allUnique = uniqueCount === 4;
    const baseScore = haploidCount * 90 + uniqueCount * 75 + recombinantCount * 45 + mutationCount * 80 + (perfectPloidy ? 150 : 0) + (allUnique ? 150 : 0);
    const viabilityMult = 0.5 + Math.max(0, viability) / 100 * 0.5;
    const comboBonus = 1 + Math.min(combo, 4) * 0.1;
    const roundScore = Math.round(baseScore * viabilityMult * comboBonus);
    const conservationEarned = Math.round(roundScore * 0.65);
    const nextTotal = currentConservationPoints + conservationEarned;
    const newlyUnlockedSpecies = SPECIES_MILESTONES.find(
      (m) => nextTotal >= m.threshold && !unlockedIds.includes(m.id)
    ) ?? null;
    return {
      gametes: allGametes,
      expectedN,
      haploidCount,
      uniqueCount,
      recombinantCount,
      mutationCount,
      roundScore,
      conservationEarned,
      newlyUnlockedSpecies,
      perfectPloidy,
      allUnique
    };
  }

  // src/renderer.ts
  var PALETTE = {
    bg: 461598,
    panelBg: 725810,
    panelBorder: 2381450,
    maternal: 2289919,
    maternalDark: 748424,
    paternal: 16726938,
    paternalDark: 8852813,
    mutation: 15007549,
    mutationDark: 8292880,
    spindle: 16765286,
    emerald: 2684328,
    danger: 16729690,
    amber: 16758832,
    textLight: "#E8F7FF",
    textMuted: "#88B4D6",
    textCyan: "#3CF4FF",
    textMagenta: "#FF6BB8",
    textGold: "#FFE066"
  };
  function alleleColor(origin) {
    if (origin === "maternal") return PALETTE.maternal;
    if (origin === "paternal") return PALETTE.paternal;
    return PALETTE.mutation;
  }
  function alleleDarkColor(origin) {
    if (origin === "maternal") return PALETTE.maternalDark;
    if (origin === "paternal") return PALETTE.paternalDark;
    return PALETTE.mutationDark;
  }
  function drawCellMembrane(g, cx, cy, rx, ry, borderColor = 2785279, alpha = 0.9, fillColor = 792122) {
    g.lineStyle(10, borderColor, 0.08 * alpha);
    g.strokeEllipse(cx, cy, rx * 2 + 12, ry * 2 + 12);
    g.fillStyle(fillColor, 0.42 * alpha);
    g.fillEllipse(cx, cy, rx * 2, ry * 2);
    g.lineStyle(2.5, borderColor, 0.72 * alpha);
    g.strokeEllipse(cx, cy, rx * 2, ry * 2);
    g.lineStyle(1, 8186111, 0.25 * alpha);
    g.strokeEllipse(cx, cy, rx * 2 - 8, ry * 2 - 8);
  }
  function drawSingleChromatid(g, chromatid, cx, cy, width, height, angleRad = 0, highlightLocus = -1) {
    const halfH = height / 2;
    const bandGap = Math.max(2, height * 0.04);
    const centromereGap = Math.max(4, height * 0.08);
    const usableH = height - bandGap * 2 - centromereGap;
    const bandH = usableH / 4;
    const radius = Math.max(3, width * 0.44);
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const rot = (lx, ly) => ({
      x: cx + lx * cos - ly * sin,
      y: cy + lx * sin + ly * cos
    });
    const bandYCenters = [
      -halfH + bandH * 0.5,
      -centromereGap * 0.5 - bandH * 0.5,
      centromereGap * 0.5 + bandH * 0.5,
      halfH - bandH * 0.5
    ];
    const locusPoints = [];
    const pTop = rot(0, -halfH + bandH * 0.5);
    const pBot = rot(0, halfH - bandH * 0.5);
    g.lineStyle(Math.max(2, width * 0.35), 1780569, 0.9);
    g.beginPath();
    g.moveTo(pTop.x, pTop.y);
    g.lineTo(pBot.x, pBot.y);
    g.strokePath();
    for (let i = 0; i < 4; i++) {
      const allele = chromatid.alleles[i];
      const col = alleleColor(allele.origin);
      const dark = alleleDarkColor(allele.origin);
      const localY = bandYCenters[i];
      const pt = rot(0, localY);
      locusPoints.push(pt);
      const isHot = i === highlightLocus;
      const w = width * (isHot ? 1.18 : 1);
      const h = bandH;
      if (Math.abs(angleRad) < 0.02) {
        g.fillStyle(col, isHot ? 0.36 : 0.18);
        g.fillRoundedRect(pt.x - w * 0.8, pt.y - h * 0.58, w * 1.6, h * 1.16, radius + 3);
        g.fillStyle(dark, 0.95);
        g.fillRoundedRect(pt.x - w / 2, pt.y - h / 2, w, h, radius);
        g.fillStyle(col, 0.96);
        g.fillRoundedRect(pt.x - w * 0.38, pt.y - h * 0.42, w * 0.76, h * 0.84, Math.max(2, radius * 0.7));
        g.fillStyle(16777215, isHot ? 0.85 : 0.45);
        g.fillRoundedRect(pt.x - w * 0.14, pt.y - h * 0.34, w * 0.28, h * 0.68, Math.max(1, radius * 0.35));
        if (allele.mutated) {
          g.lineStyle(1.8, 16777215, 0.9);
          g.strokeRoundedRect(pt.x - w * 0.56, pt.y - h * 0.52, w * 1.12, h * 1.04, radius + 1);
        }
      } else {
        const segA = rot(0, localY - h * 0.35);
        const segB = rot(0, localY + h * 0.35);
        g.lineStyle(w * 1.5, col, isHot ? 0.34 : 0.16);
        g.beginPath();
        g.moveTo(segA.x, segA.y);
        g.lineTo(segB.x, segB.y);
        g.strokePath();
        g.lineStyle(w, col, 0.95);
        g.beginPath();
        g.moveTo(segA.x, segA.y);
        g.lineTo(segB.x, segB.y);
        g.strokePath();
        g.lineStyle(w * 0.35, 16777215, 0.5);
        g.beginPath();
        g.moveTo(segA.x, segA.y);
        g.lineTo(segB.x, segB.y);
        g.strokePath();
      }
    }
    g.fillStyle(16777215, 0.92);
    g.fillCircle(cx, cy, Math.max(2.5, width * 0.32));
    g.lineStyle(1.5, 16769126, 0.85);
    g.strokeCircle(cx, cy, Math.max(3.5, width * 0.44));
    return { locusPoints };
  }
  function drawDuplicatedChromosome(g, chrom, cx, cy, chromatidW, chromatidH, sisterGap, highlightLocus = -1, horizontal = false) {
    if (!horizontal) {
      const leftRes = drawSingleChromatid(
        g,
        chrom.chromatids[0],
        cx - sisterGap * 0.5,
        cy,
        chromatidW,
        chromatidH,
        0,
        highlightLocus
      );
      const rightRes = drawSingleChromatid(
        g,
        chrom.chromatids[1],
        cx + sisterGap * 0.5,
        cy,
        chromatidW,
        chromatidH,
        0,
        highlightLocus
      );
      g.lineStyle(Math.max(3, chromatidW * 0.42), 16769126, 0.85);
      g.beginPath();
      g.moveTo(cx - sisterGap * 0.5, cy);
      g.lineTo(cx + sisterGap * 0.5, cy);
      g.strokePath();
      g.fillStyle(16777215, 0.95);
      g.fillCircle(cx, cy, Math.max(3.5, chromatidW * 0.38));
      return {
        leftLoci: leftRes.locusPoints,
        rightLoci: rightRes.locusPoints
      };
    } else {
      const topRes = drawSingleChromatid(
        g,
        chrom.chromatids[0],
        cx,
        cy - sisterGap * 0.5,
        chromatidW,
        chromatidH,
        Math.PI / 2,
        highlightLocus
      );
      const botRes = drawSingleChromatid(
        g,
        chrom.chromatids[1],
        cx,
        cy + sisterGap * 0.5,
        chromatidW,
        chromatidH,
        Math.PI / 2,
        highlightLocus
      );
      g.lineStyle(Math.max(3, chromatidW * 0.42), 16769126, 0.85);
      g.beginPath();
      g.moveTo(cx, cy - sisterGap * 0.5);
      g.lineTo(cx, cy + sisterGap * 0.5);
      g.strokePath();
      g.fillStyle(16777215, 0.95);
      g.fillCircle(cx, cy, Math.max(3.5, chromatidW * 0.38));
      return {
        leftLoci: topRes.locusPoints,
        rightLoci: botRes.locusPoints
      };
    }
  }
  function drawSpindleFiber(g, x1, y1, x2, y2, color = PALETTE.spindle, alpha = 0.55) {
    g.lineStyle(4, color, alpha * 0.2);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokePath();
    g.lineStyle(1.4, color, alpha);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokePath();
  }
  function drawDashedLine(g, x1, y1, x2, y2, color, alpha, dashLen = 10, gapLen = 8) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const ux = dx / dist;
    const uy = dy / dist;
    g.lineStyle(2, color, alpha);
    let d = 0;
    while (d < dist) {
      const end = Math.min(dist, d + dashLen);
      g.beginPath();
      g.moveTo(x1 + ux * d, y1 + uy * d);
      g.lineTo(x1 + ux * end, y1 + uy * end);
      g.strokePath();
      d += dashLen + gapLen;
    }
  }

  // src/scenes/GameScene.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    conservationPoints: 0,
    unlockedSpeciesIds: [],
    bestRound: 1,
    totalGametesProduced: 0
  };
  var GameScene = class extends import_phaser.default.Scene {
    // Persistent save & run state
    saveData = { ...DEFAULT_SAVE };
    unsubscribeAutoSave = null;
    screen = "title";
    phase = "prophase1";
    round = 1;
    score = 0;
    viability = 100;
    energy = 100;
    maxEnergy = 100;
    heat = 37;
    timeRemaining = 75;
    maxTime = 75;
    combo = 1;
    comboTimer = 0;
    rushTimer = 0;
    enzymeTimer = 0;
    repairShieldActive = false;
    nondisjunctionCount = 0;
    crossoversDone = 0;
    powerUps = { enzyme: 2, repair: 2, beacon: 2 };
    isPaused = false;
    helpVisible = false;
    isCoarsePointer = false;
    // Genetics models
    pairs = [];
    daughterCells = createEmptyDaughterCells();
    lastEvaluation = null;
    // Hazards (Radiation Drift)
    cosmicRays = [];
    nextRayId = 1;
    raySpawnTimer = 3.5;
    // Layout & Graphics layers
    layout = {
      w: 1280,
      h: 720,
      compact: false,
      portrait: false,
      topH: 64,
      botH: 76,
      cx: 640,
      cy: 360,
      playW: 1200,
      playH: 560,
      scale: 1
    };
    bgImage;
    fieldGfx;
    fxGfx;
    centrosomes = [];
    // Dynamic pooled text labels for loci & in-world badges
    worldLabelPool = [];
    worldLabelCount = 0;
    // Interactive hotspots rebuilt each frame/layout
    hotspots = [];
    hoveredHotspotId = null;
    draggingHotspot = null;
    dragStartX = 0;
    dragStartY = 0;
    // Particles & floating combat/bio text
    particles = [];
    floatingLabels = [];
    animClock = 0;
    // Title background ambient chromosomes
    titlePairs = [];
    // UI Containers
    hudContainer;
    titleContainer;
    alertContainer;
    evaluationContainer;
    gameOverContainer;
    helpContainer;
    // HUD dynamic elements
    hudBgGfx;
    hudRoundText;
    hudPhaseTexts = [];
    hudViabilityText;
    hudHeatText;
    hudEnergyText;
    hudScoreText;
    hudComboText;
    hudPromptText;
    hudMuteBtnText;
    hudNextBtnContainer;
    hudNextBtnBg;
    hudNextBtnText;
    powerUpButtons = [];
    // Alert banner state
    alertText;
    alertSubText;
    alertBg;
    alertTimer = 0;
    // Bound resize handler ref for clean shutdown
    onResizeBound;
    gamepadCooldown = 0;
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      this.load.image("microscope_bg", "assets/backgrounds/microscope_bg.png");
      this.load.image("centrosome", "assets/sprites/centrosome.png");
      this.load.image("cosmic_ray", "assets/sprites/cosmic_ray.png");
      this.load.image("powerup_enzyme", "assets/sprites/powerup_enzyme.png");
      this.load.image("powerup_repair", "assets/sprites/powerup_repair.png");
      this.load.image("powerup_beacon", "assets/sprites/powerup_beacon.png");
      this.load.spritesheet("species_badges", "assets/sprites/species_badges_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.screen = "title";
      this.phase = "prophase1";
      this.round = 1;
      this.score = 0;
      this.viability = 100;
      this.energy = 100;
      this.heat = 37;
      this.combo = 1;
      this.comboTimer = 0;
      this.rushTimer = 0;
      this.enzymeTimer = 0;
      this.repairShieldActive = false;
      this.nondisjunctionCount = 0;
      this.crossoversDone = 0;
      this.isPaused = false;
      this.helpVisible = false;
      this.particles = [];
      this.floatingLabels = [];
      this.cosmicRays = [];
      this.worldLabelPool = [];
      this.worldLabelCount = 0;
      this.hotspots = [];
      this.centrosomes = [];
      this.isCoarsePointer = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches);
      this.computeLayout(this.scale.width, this.scale.height);
      this.bgImage = this.add.image(this.layout.cx, this.layout.cy, "microscope_bg");
      this.bgImage.setDepth(0);
      this.fieldGfx = this.add.graphics().setDepth(10);
      this.fxGfx = this.add.graphics().setDepth(40);
      for (let i = 0; i < 4; i++) {
        const c = this.add.image(0, 0, "centrosome").setDepth(15).setVisible(false);
        this.centrosomes.push(c);
      }
      this.titlePairs = createHomologousPairs(2, 1);
      performCrossingOver(this.titlePairs[0], 1, 0);
      performCrossingOver(this.titlePairs[1], 2, 0.99);
      this.buildHud();
      this.buildAlertBanner();
      this.buildTitleOverlay();
      this.buildHelpModal();
      this.evaluationContainer = this.add.container(0, 0).setDepth(120).setVisible(false);
      this.gameOverContainer = this.add.container(0, 0).setDepth(130).setVisible(false);
      this.setupInput();
      void this.hydrateSave();
      this.applyLayout();
      this.onResizeBound = (gameSize) => {
        this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.registerWindowHandle();
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("meiosis_save_v1", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.saveData = {
            ...DEFAULT_SAVE,
            ...loaded,
            highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
            conservationPoints: Number.isFinite(loaded.conservationPoints) ? loaded.conservationPoints : 0,
            bestRound: Number.isFinite(loaded.bestRound) ? loaded.bestRound : 1,
            totalGametesProduced: Number.isFinite(loaded.totalGametesProduced) ? loaded.totalGametesProduced : 0,
            unlockedSpeciesIds: Array.isArray(loaded.unlockedSpeciesIds) ? loaded.unlockedSpeciesIds : []
          };
        }
      } catch {
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          meiosis_save_v1: {
            ...this.saveData,
            highScore: Math.max(this.saveData.highScore, this.score),
            bestRound: Math.max(this.saveData.bestRound, this.round)
          }
        }),
        { intervalMs: 12e3 }
      );
      if (this.screen === "title") {
        this.rebuildTitleContent();
      }
    }
    persistProgress() {
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.bestRound = Math.max(this.saveData.bestRound, this.round);
      void saveState("meiosis_save_v1", this.saveData);
    }
    computeLayout(w, h) {
      const safeW = Math.max(320, w);
      const safeH = Math.max(320, h);
      const portrait = safeH > safeW * 1.05;
      const compact = safeW < 900 || safeH < 480;
      const topH = safeH < 440 ? 52 : portrait ? 78 : 64;
      const botH = safeH < 440 ? 60 : portrait ? 92 : 76;
      const playW = safeW - 24;
      const playH = Math.max(180, safeH - topH - botH - 12);
      const scale = import_phaser.default.Math.Clamp(Math.min(playW / 780, playH / 440), 0.48, 1.2);
      this.layout = {
        w: safeW,
        h: safeH,
        compact,
        portrait,
        topH,
        botH,
        cx: safeW / 2,
        cy: topH + playH / 2 + 6,
        playW,
        playH,
        scale
      };
    }
    applyLayout() {
      const { w, h, cx, cy } = this.layout;
      if (this.bgImage) {
        this.bgImage.setPosition(w / 2, h / 2);
        const scaleX = w / this.bgImage.width;
        const scaleY = h / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      this.layoutHud();
      this.layoutAlertBanner();
      this.rebuildTitleContent();
      this.rebuildHelpContent();
      if (this.evaluationContainer.visible && this.lastEvaluation) {
        this.showEvaluationOverlay(this.lastEvaluation);
      }
      if (this.gameOverContainer.visible) {
        this.showGameOverOverlay();
      }
      void cx;
      void cy;
    }
    // ---------------------------------------------------------------------------
    // HUD Construction & Layout
    // ---------------------------------------------------------------------------
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(80).setVisible(false);
      this.hudBgGfx = this.add.graphics();
      this.hudContainer.add(this.hudBgGfx);
      const fontTitle = "'Chakra Petch', sans-serif";
      const fontMono = "'Space Mono', monospace";
      this.hudRoundText = this.add.text(0, 0, "SPECIMEN #1", {
        fontFamily: fontTitle,
        fontSize: "15px",
        fontStyle: "bold",
        color: PALETTE.textCyan
      });
      this.hudContainer.add(this.hudRoundText);
      const phaseNames = ["1. PROPHASE I", "2. MEIOSIS I", "3. MEIOSIS II", "4. GAMETES"];
      this.hudPhaseTexts = phaseNames.map((label) => {
        const t = this.add.text(0, 0, label, {
          fontFamily: fontTitle,
          fontSize: "12px",
          fontStyle: "bold",
          color: "#6C8BB2"
        });
        this.hudContainer.add(t);
        return t;
      });
      this.hudViabilityText = this.add.text(0, 0, "VIABILITY 100%", {
        fontFamily: fontMono,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#28F5A8"
      });
      this.hudHeatText = this.add.text(0, 0, "37.0\xB0C  75s", {
        fontFamily: fontMono,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#FFB830"
      });
      this.hudEnergyText = this.add.text(0, 0, "ENERGY 100%", {
        fontFamily: fontMono,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#3CF4FF"
      });
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: fontMono,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#E8F7FF"
      });
      this.hudComboText = this.add.text(0, 0, "COMBO x1", {
        fontFamily: fontTitle,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#FFE066"
      });
      this.hudContainer.add([
        this.hudViabilityText,
        this.hudHeatText,
        this.hudEnergyText,
        this.hudScoreText,
        this.hudComboText
      ]);
      this.hudMuteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: fontTitle,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#88B4D6",
        backgroundColor: "#101D47",
        padding: { x: 8, y: 5 }
      }).setInteractive({ useHandCursor: true }).on("pointerdown", (p) => {
        p.event?.stopPropagation();
        void labAudio.unlockAndStart();
        const muted = labAudio.toggleMute();
        this.hudMuteBtnText.setText(muted ? "MUTED" : "SFX ON");
        this.hudMuteBtnText.setColor(muted ? "#FF6B8A" : "#88B4D6");
      });
      const helpBtn = this.add.text(0, 0, "?", {
        fontFamily: fontTitle,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#3CF4FF",
        backgroundColor: "#101D47",
        padding: { x: 10, y: 4 }
      }).setName("helpBtn").setInteractive({ useHandCursor: true }).on("pointerdown", (p) => {
        p.event?.stopPropagation();
        labAudio.playClick();
        this.toggleHelp();
      });
      this.hudContainer.add([this.hudMuteBtnText, helpBtn]);
      this.hudPromptText = this.add.text(0, 0, "", {
        fontFamily: fontTitle,
        fontSize: "14px",
        color: "#C7E7FF"
      });
      this.hudContainer.add(this.hudPromptText);
      const defs = [
        { type: "enzyme", key: "powerup_enzyme", label: "ENZYME", hotkey: "1" },
        { type: "repair", key: "powerup_repair", label: "REPAIR", hotkey: "2" },
        { type: "beacon", key: "powerup_beacon", label: "SPLICE", hotkey: "3" }
      ];
      this.powerUpButtons = defs.map((def) => {
        const c = this.add.container(0, 0);
        const bg = this.add.graphics();
        const icon = this.add.image(0, 0, def.key).setDisplaySize(34, 34);
        const labelText = this.add.text(0, 0, def.label, {
          fontFamily: fontTitle,
          fontSize: "11px",
          fontStyle: "bold",
          color: "#D8F3FF"
        }).setOrigin(0, 0.5);
        const countText = this.add.text(0, 0, "x2", {
          fontFamily: fontMono,
          fontSize: "12px",
          fontStyle: "bold",
          color: "#FFE066"
        }).setOrigin(0, 0.5);
        c.add([bg, icon, labelText, countText]);
        c.setSize(116, 46);
        c.setInteractive({ useHandCursor: true });
        c.on("pointerdown", (p) => {
          p.event?.stopPropagation();
          this.usePowerUp(def.type);
        });
        this.hudContainer.add(c);
        return { type: def.type, container: c, bg, countText, labelText, icon };
      });
      this.hudNextBtnContainer = this.add.container(0, 0);
      this.hudNextBtnBg = this.add.graphics();
      this.hudNextBtnText = this.add.text(0, 0, "MEIOSIS I \u2192", {
        fontFamily: fontTitle,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#071124"
      }).setOrigin(0.5);
      this.hudNextBtnContainer.add([this.hudNextBtnBg, this.hudNextBtnText]);
      this.hudNextBtnContainer.setSize(164, 46);
      this.hudNextBtnContainer.setInteractive({ useHandCursor: true });
      this.hudNextBtnContainer.on("pointerdown", (p) => {
        p.event?.stopPropagation();
        this.advancePhase();
      });
      this.hudContainer.add(this.hudNextBtnContainer);
    }
    layoutHud() {
      const { w, h, topH, botH, compact, portrait } = this.layout;
      const g = this.hudBgGfx;
      g.clear();
      g.fillStyle(PALETTE.panelBg, 0.88);
      g.fillRect(0, 0, w, topH);
      g.lineStyle(1.5, PALETTE.panelBorder, 0.85);
      g.lineBetween(0, topH, w, topH);
      const botY = h - botH;
      g.fillStyle(PALETTE.panelBg, 0.88);
      g.fillRect(0, botY, w, botH);
      g.lineStyle(1.5, PALETTE.panelBorder, 0.85);
      g.lineBetween(0, botY, w, botY);
      const padX = compact ? 14 : 20;
      const row1Y = portrait ? 10 : 8;
      const row2Y = portrait ? 38 : topH - 22;
      this.hudRoundText.setPosition(padX, row1Y);
      const phaseStepW = portrait ? (w - padX * 2) / 4 : compact ? 64 : 112;
      this.hudPhaseTexts.forEach((txt, idx) => {
        const shortLabels = ["PRO I", "MEIO I", "MEIO II", "GAM"];
        const fullLabels = ["1. PROPHASE I", "2. MEIOSIS I", "3. MEIOSIS II", "4. GAMETES"];
        txt.setText(compact || portrait ? shortLabels[idx] : fullLabels[idx]);
        txt.setFontSize(compact || portrait ? "11px" : "12px");
        txt.setPosition(padX + idx * phaseStepW, row2Y);
      });
      const helpBtn = this.hudContainer.getByName("helpBtn");
      const rightEdge = w - padX;
      if (helpBtn) {
        helpBtn.setPosition(rightEdge - helpBtn.width, row1Y);
      }
      const muteX = rightEdge - (helpBtn ? helpBtn.width + 8 : 0) - this.hudMuteBtnText.width;
      this.hudMuteBtnText.setPosition(muteX, row1Y);
      if (portrait) {
        this.hudScoreText.setPosition(w * 0.44, row1Y);
        this.hudComboText.setPosition(w * 0.44, row1Y + 16);
        this.hudViabilityText.setPosition(padX, topH - 18).setFontSize("11px");
        this.hudHeatText.setPosition(w * 0.37, topH - 18).setFontSize("11px");
        this.hudEnergyText.setPosition(w * 0.69, topH - 18).setFontSize("11px");
      } else {
        const statsCenterX = compact ? w * 0.56 : w * 0.52;
        this.hudViabilityText.setFontSize(compact ? "12px" : "13px");
        this.hudHeatText.setFontSize(compact ? "12px" : "13px");
        this.hudEnergyText.setFontSize(compact ? "12px" : "13px");
        this.hudScoreText.setFontSize(compact ? "13px" : "14px");
        this.hudViabilityText.setPosition(statsCenterX - (compact ? 148 : 185), row1Y + 2);
        this.hudHeatText.setPosition(statsCenterX - (compact ? 22 : 18), row1Y + 2);
        this.hudEnergyText.setPosition(statsCenterX + (compact ? 96 : 138), row1Y + 2);
        this.hudScoreText.setPosition(statsCenterX - (compact ? 148 : 185), row2Y);
        this.hudComboText.setPosition(statsCenterX - (compact ? 22 : 18), row2Y);
      }
      const btnW = compact || portrait ? 92 : 114;
      const btnH = 44;
      const btnGap = compact || portrait ? 8 : 12;
      if (portrait) {
        this.hudPromptText.setFontSize("12px").setOrigin(0.5, 0).setWordWrapWidth(w - padX * 2).setPosition(w / 2, botY + 6);
        const startX = padX + btnW / 2;
        const pY = botY + botH - 28;
        this.powerUpButtons.forEach((btn, i) => {
          btn.container.setPosition(startX + i * (btnW + btnGap), pY);
          btn.container.setSize(btnW, btnH);
          btn.icon.setPosition(-btnW / 2 + 20, 0).setDisplaySize(28, 28);
          btn.labelText.setPosition(-btnW / 2 + 38, -7).setFontSize("10px");
          btn.countText.setPosition(-btnW / 2 + 38, 8).setFontSize("11px");
        });
        const ctaW = Math.max(96, w - padX * 2 - 3 * (btnW + btnGap));
        this.hudNextBtnContainer.setPosition(w - padX - ctaW / 2, pY);
        this.hudNextBtnContainer.setSize(ctaW, btnH);
        this.hudNextBtnText.setFontSize("12px");
      } else {
        const dockMidY = botY + botH / 2;
        const totalPowerW = 3 * btnW + 2 * btnGap;
        const ctaW = compact ? 128 : 164;
        const powerStartX = w - padX - ctaW - 14 - totalPowerW + btnW / 2;
        const promptMaxW = Math.max(120, powerStartX - btnW / 2 - padX - 14);
        this.hudPromptText.setFontSize(compact ? "12px" : "14px").setOrigin(0, 0.5).setWordWrapWidth(promptMaxW).setPosition(padX, dockMidY);
        this.powerUpButtons.forEach((btn, i) => {
          btn.container.setPosition(powerStartX + i * (btnW + btnGap), dockMidY);
          btn.container.setSize(btnW, btnH);
          btn.icon.setPosition(-btnW / 2 + 22, 0).setDisplaySize(32, 32);
          btn.labelText.setPosition(-btnW / 2 + 42, -8).setFontSize(compact ? "10px" : "11px");
          btn.countText.setPosition(-btnW / 2 + 42, 8).setFontSize("12px");
        });
        this.hudNextBtnContainer.setPosition(w - padX - ctaW / 2, dockMidY);
        this.hudNextBtnContainer.setSize(ctaW, btnH);
        this.hudNextBtnText.setFontSize(compact ? "13px" : "15px");
      }
      this.refreshHudVisuals();
    }
    refreshHudVisuals() {
      const phaseOrder = ["prophase1", "meiosis1", "meiosis2", "gametes"];
      const activeIdx = phaseOrder.indexOf(this.phase);
      this.hudRoundText.setText(
        `SPECIMEN #${this.round}  (${this.pairs.length}n\u2192n)`
      );
      this.hudPhaseTexts.forEach((t, idx) => {
        if (idx === activeIdx) {
          t.setColor("#3CF4FF");
        } else if (idx < activeIdx) {
          t.setColor("#28F5A8");
        } else {
          t.setColor("#5C78A0");
        }
      });
      const viab = Math.max(0, Math.round(this.viability));
      this.hudViabilityText.setText(`VIAB ${viab}%`);
      this.hudViabilityText.setColor(
        viab >= 70 ? "#28F5A8" : viab >= 40 ? "#FFB830" : "#FF465A"
      );
      const tSec = Math.max(0, Math.ceil(this.timeRemaining));
      this.hudHeatText.setText(`${this.heat.toFixed(1)}\xB0C  ${tSec}s`);
      this.hudHeatText.setColor(
        this.enzymeTimer > 0 ? "#28F5A8" : this.heat >= 40.5 ? "#FF465A" : "#FFB830"
      );
      const eng = Math.max(0, Math.round(this.energy));
      this.hudEnergyText.setText(`ENRG ${eng}%`);
      this.hudEnergyText.setColor(eng >= 45 ? "#3CF4FF" : "#FF6B8A");
      this.hudScoreText.setText(`SCORE ${this.score}`);
      if (this.rushTimer > 0) {
        this.hudComboText.setText(`RUSH x${this.combo}!`);
        this.hudComboText.setColor("#E4FF3D");
      } else {
        this.hudComboText.setText(`COMBO x${this.combo}`);
        this.hudComboText.setColor(this.combo >= 3 ? "#FFE066" : "#88B4D6");
      }
      this.powerUpButtons.forEach((btn) => {
        const count = this.powerUps[btn.type];
        const w = btn.container.width;
        const h = btn.container.height;
        const isActive = btn.type === "enzyme" && this.enzymeTimer > 0 || btn.type === "repair" && this.repairShieldActive;
        btn.countText.setText(isActive ? "ACTIVE" : `x${count}`);
        btn.countText.setColor(isActive ? "#28F5A8" : count > 0 ? "#FFE066" : "#5A6E8C");
        btn.icon.setAlpha(count > 0 || isActive ? 1 : 0.35);
        btn.labelText.setAlpha(count > 0 || isActive ? 1 : 0.45);
        btn.bg.clear();
        btn.bg.fillStyle(isActive ? 1063487 : 1055810, 0.95);
        btn.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
        btn.bg.lineStyle(
          isActive ? 2 : 1.5,
          isActive ? PALETTE.emerald : count > 0 ? 3042216 : 1846090,
          0.95
        );
        btn.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      });
      const ctaW = this.hudNextBtnContainer.width;
      const ctaH = this.hudNextBtnContainer.height;
      let ctaEnabled = false;
      let ctaLabel = "MEIOSIS I \u2192";
      if (this.phase === "prophase1") {
        ctaEnabled = this.crossoversDone >= 1;
        ctaLabel = this.crossoversDone >= 1 ? "MEIOSIS I \u2192" : "SWAP 1+ LOCI";
      } else if (this.phase === "meiosis1") {
        const allSep = this.pairs.every((p) => p.separated);
        ctaEnabled = allSep;
        ctaLabel = allSep ? "MEIOSIS II \u2192" : "SPLIT PAIRS";
      } else if (this.phase === "meiosis2") {
        const allSplit = this.daughterCells.every((c) => c.chromosomes.every((ch) => ch.splitInM2));
        ctaEnabled = allSplit;
        ctaLabel = allSplit ? "EVALUATE \u2192" : "SPLIT SISTERS";
      } else {
        ctaEnabled = true;
        ctaLabel = "NEXT LAB \u2192";
      }
      this.hudNextBtnText.setText(ctaLabel);
      this.hudNextBtnText.setColor(ctaEnabled ? "#071124" : "#6A83A8");
      this.hudNextBtnBg.clear();
      this.hudNextBtnBg.fillStyle(ctaEnabled ? PALETTE.maternal : 1319498, 0.95);
      this.hudNextBtnBg.fillRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 9);
      this.hudNextBtnBg.lineStyle(1.5, ctaEnabled ? 16777215 : 2637934, 0.8);
      this.hudNextBtnBg.strokeRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 9);
      const verb = this.isCoarsePointer ? "Tap/drag" : "Click/drag";
      if (this.phase === "prophase1") {
        this.hudPromptText.setText(
          `${verb} glowing bridge bands to swap alleles (Crossing Over). Tap cosmic rays to zap!`
        );
      } else if (this.phase === "meiosis1") {
        this.hudPromptText.setText(
          `FLIP pairs for Independent Assortment, then SPLIT on the green ring!`
        );
      } else if (this.phase === "meiosis2") {
        this.hudPromptText.setText(
          `${verb} each chromosome's green ring to split sister chromatids into 4 haploid (n) gametes.`
        );
      } else {
        this.hudPromptText.setText("Four gametes sequenced! Review genetic uniqueness & ploidy.");
      }
    }
    // ---------------------------------------------------------------------------
    // Alert Banner (Nondisjunction / Mutation / Rush)
    // ---------------------------------------------------------------------------
    buildAlertBanner() {
      this.alertContainer = this.add.container(0, 0).setDepth(95).setVisible(false);
      this.alertBg = this.add.graphics();
      this.alertText = this.add.text(0, -8, "", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }).setOrigin(0.5);
      this.alertSubText = this.add.text(0, 12, "", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "12px",
        color: "#FFE6EC"
      }).setOrigin(0.5);
      this.alertContainer.add([this.alertBg, this.alertText, this.alertSubText]);
    }
    layoutAlertBanner() {
      this.alertContainer.setPosition(this.layout.w / 2, this.layout.topH + 34);
    }
    showBanner(title, subtitle, color, duration = 2.6) {
      this.alertText.setText(title);
      this.alertSubText.setText(subtitle);
      const bw = Math.min(this.layout.w - 32, Math.max(320, Math.max(this.alertText.width, this.alertSubText.width) + 44));
      const bh = 52;
      this.alertBg.clear();
      this.alertBg.fillStyle(725547, 0.94);
      this.alertBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.alertBg.lineStyle(2, color, 0.95);
      this.alertBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.alertText.setColor(color === PALETTE.danger ? "#FF6B7D" : color === PALETTE.mutation ? "#E4FF3D" : "#3CF4FF");
      this.alertContainer.setVisible(true);
      this.alertTimer = duration;
    }
    // ---------------------------------------------------------------------------
    // Title Overlay (Rendered over live animated fluorescence chromosomes)
    // ---------------------------------------------------------------------------
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(100);
      this.rebuildTitleContent();
    }
    rebuildTitleContent() {
      if (!this.titleContainer) return;
      this.titleContainer.removeAll(true);
      const { w, h, compact, portrait } = this.layout;
      const cx = w / 2;
      const cy = h / 2;
      const cardW = Math.min(w - 32, portrait ? 360 : 620);
      const cardH = Math.min(h - 32, portrait ? 440 : 350);
      const panel = this.add.graphics();
      panel.fillStyle(462374, 0.82);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      panel.lineStyle(2, PALETTE.maternal, 0.65);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      panel.lineStyle(1, PALETTE.paternal, 0.4);
      panel.strokeRoundedRect(cx - cardW / 2 + 5, cy - cardH / 2 + 5, cardW - 10, cardH - 10, 12);
      this.titleContainer.add(panel);
      const badge = this.add.text(cx, cy - cardH / 2 + 28, "CONSERVATION GENETICS LAB  \u2022  HS BIOLOGY", {
        fontFamily: "'Space Mono', monospace",
        fontSize: compact ? "11px" : "12px",
        fontStyle: "bold",
        color: "#3CF4FF"
      }).setOrigin(0.5);
      const title = this.add.text(cx, cy - cardH / 2 + 68, "MEIOSIS GENE SHUFFLE", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: portrait ? "28px" : compact ? "34px" : "42px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }).setOrigin(0.5);
      title.setShadow(0, 0, "#22F0FF", 12, false, true);
      const subtitle = this.add.text(
        cx,
        cy - cardH / 2 + (portrait ? 118 : 112),
        "Cross over homologous chromosomes, assort pairs independently,\nand split sister chromatids into 4 unique haploid (n) gametes.",
        {
          fontFamily: "'Chakra Petch', sans-serif",
          fontSize: portrait ? "13px" : "15px",
          color: "#B8D8F4",
          align: "center",
          wordWrap: { width: cardW - 44 }
        }
      ).setOrigin(0.5);
      const legendY = cy + (portrait ? 4 : -4);
      const legendText = this.add.text(
        cx,
        legendY,
        "CYAN: Maternal   \u2022   MAGENTA: Paternal   \u2022   GOLD: Rare Mutation",
        {
          fontFamily: "'Space Mono', monospace",
          fontSize: portrait ? "10px" : "12px",
          fontStyle: "bold",
          color: "#D8F3FF"
        }
      ).setOrigin(0.5);
      const badgeRowY = cy + (portrait ? 66 : 48);
      const badgeSpacing = portrait ? 68 : 88;
      const startBX = cx - badgeSpacing * 1.5;
      SPECIES_MILESTONES.forEach((sp, i) => {
        const unlocked = this.saveData.unlockedSpeciesIds.includes(sp.id);
        const bx = startBX + i * badgeSpacing;
        const img = this.add.image(bx, badgeRowY, "species_badges", sp.badgeFrame).setDisplaySize(portrait ? 44 : 52, portrait ? 44 : 52).setAlpha(unlocked ? 1 : 0.28);
        const lbl = this.add.text(bx, badgeRowY + (portrait ? 30 : 34), sp.name.split(" ")[0], {
          fontFamily: "'Chakra Petch', sans-serif",
          fontSize: "11px",
          color: unlocked ? "#3CF4FF" : "#587094"
        }).setOrigin(0.5);
        this.titleContainer.add([img, lbl]);
      });
      const btnY = cy + cardH / 2 - 46;
      const btnW = 220;
      const btnH = 50;
      const btn = this.add.container(cx, btnY);
      const btnGfx = this.add.graphics();
      btnGfx.fillStyle(PALETTE.maternal, 1);
      btnGfx.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      btnGfx.lineStyle(2, 16777215, 0.85);
      btnGfx.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      const btnLabel = this.add.text(0, 0, "START LAB", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#061124"
      }).setOrigin(0.5);
      btn.add([btnGfx, btnLabel]);
      btn.setSize(btnW, btnH);
      btn.setInteractive({ useHandCursor: true });
      btn.on("pointerdown", (p) => {
        p.event?.stopPropagation();
        this.startNewRun();
      });
      const bestText = this.add.text(
        cx,
        btnY + 34,
        this.saveData.highScore > 0 ? `BEST SCORE: ${this.saveData.highScore}  \u2022  RESERVE: ${this.saveData.conservationPoints} CP` : "TAP START LAB OR PRESS SPACE TO BEGIN",
        {
          fontFamily: "'Space Mono', monospace",
          fontSize: "11px",
          color: "#7EA5C9"
        }
      ).setOrigin(0.5);
      this.titleContainer.add([badge, title, subtitle, legendText, btn, bestText]);
      this.titleContainer.setVisible(this.screen === "title");
    }
    // ---------------------------------------------------------------------------
    // Help / Biology Reference Modal
    // ---------------------------------------------------------------------------
    buildHelpModal() {
      this.helpContainer = this.add.container(0, 0).setDepth(140).setVisible(false);
      this.rebuildHelpContent();
    }
    rebuildHelpContent() {
      if (!this.helpContainer) return;
      this.helpContainer.removeAll(true);
      const { w, h, portrait } = this.layout;
      const cx = w / 2;
      const cy = h / 2;
      const cardW = Math.min(w - 32, 560);
      const cardH = Math.min(h - 40, portrait ? 460 : 390);
      const dim = this.add.rectangle(cx, cy, w, h, 263954, 0.72).setInteractive().on("pointerdown", () => this.toggleHelp(false));
      const panel = this.add.graphics();
      panel.fillStyle(726068, 0.98);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      panel.lineStyle(2, PALETTE.maternal, 0.85);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      const header = this.add.text(cx, cy - cardH / 2 + 28, "MEIOSIS LAB PROTOCOL", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#3CF4FF"
      }).setOrigin(0.5);
      const bodyText = [
        "1. PROPHASE I (Crossing Over): Click/tap glowing bridges between",
        "   maternal (cyan) & paternal (magenta) inner chromatids to swap alleles.",
        "   Chain swaps for Combo Rush & rare gold Spontaneous Mutations!",
        "",
        "2. MEIOSIS I (Independent Assortment): Click FLIP to orient pairs,",
        "   then click/drag SPLIT while the target ring is GREEN. Mis-timed",
        "   splits cause Nondisjunction (Trisomy n+1 / Monosomy n-1).",
        "",
        "3. MEIOSIS II (Chromatid Split): Split sister chromatids cleanly",
        "   in both daughter cells to yield 4 unique haploid (n) gametes.",
        "",
        "HAZARDS: Rising Heat speeds spindles \u2022 Tap Cosmic Rays to zap",
        "TOOLS: [1] Enzyme Slow-Mo \u2022 [2] Repair Kit \u2022 [3] Gene Splice Beacon"
      ].join("\n");
      const body = this.add.text(cx - cardW / 2 + 22, cy - cardH / 2 + 58, bodyText, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: portrait ? "12px" : "13px",
        color: "#D6ECFF",
        lineSpacing: 4,
        wordWrap: { width: cardW - 44 }
      }).setOrigin(0, 0);
      const closeBtn = this.add.text(cx, cy + cardH / 2 - 30, "RESUME LAB", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#071124",
        backgroundColor: "#22F0FF",
        padding: { x: 22, y: 8 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", (p) => {
        p.event?.stopPropagation();
        labAudio.playClick();
        this.toggleHelp(false);
      });
      this.helpContainer.add([dim, panel, header, body, closeBtn]);
      this.helpContainer.setVisible(this.helpVisible);
    }
    toggleHelp(force) {
      this.helpVisible = force !== void 0 ? force : !this.helpVisible;
      this.helpContainer.setVisible(this.helpVisible);
    }
    // ---------------------------------------------------------------------------
    // Game Flow: Start, Rounds, Phases
    // ---------------------------------------------------------------------------
    startNewRun() {
      void labAudio.unlockAndStart();
      labAudio.playClick();
      this.screen = "playing";
      this.round = 1;
      this.score = 0;
      this.viability = 100;
      this.energy = 100;
      this.combo = 1;
      this.comboTimer = 0;
      this.rushTimer = 0;
      this.enzymeTimer = 0;
      this.repairShieldActive = false;
      this.nondisjunctionCount = 0;
      this.powerUps = { enzyme: 2, repair: 2, beacon: 2 };
      this.titleContainer.setVisible(false);
      this.gameOverContainer.setVisible(false);
      this.evaluationContainer.setVisible(false);
      this.hudContainer.setVisible(true);
      this.startRound(1);
    }
    startRound(roundNum) {
      this.round = roundNum;
      this.phase = "prophase1";
      this.crossoversDone = 0;
      this.lastEvaluation = null;
      this.clearCosmicRays();
      const pairCount = roundNum === 1 ? 2 : 3;
      this.pairs = createHomologousPairs(pairCount, roundNum);
      this.daughterCells = createEmptyDaughterCells();
      this.heat = 37 + Math.min(2.2, (roundNum - 1) * 0.45);
      this.maxTime = Math.max(48, 78 - (roundNum - 1) * 4);
      this.timeRemaining = this.maxTime;
      this.energy = Math.min(this.maxEnergy, Math.max(this.energy, 75) + 25);
      this.raySpawnTimer = Math.max(2, 4.2 - roundNum * 0.35);
      if (roundNum > 1) {
        this.powerUps.enzyme = Math.min(4, this.powerUps.enzyme + 1);
        this.powerUps.repair = Math.min(4, this.powerUps.repair + 1);
        this.powerUps.beacon = Math.min(4, this.powerUps.beacon + 1);
      }
      this.evaluationContainer.setVisible(false);
      this.gameOverContainer.setVisible(false);
      this.refreshHudVisuals();
      this.showBanner(
        `SPECIMEN #${roundNum} \u2014 PROPHASE I`,
        "Swap alleles between homologous pairs to build genetic diversity!",
        PALETTE.maternal,
        2.4
      );
    }
    advancePhase() {
      if (this.screen !== "playing") return;
      if (this.phase === "prophase1") {
        if (this.crossoversDone < 1) {
          this.showBanner(
            "CROSSING OVER REQUIRED",
            "Swap at least 1 allele bridge before entering Meiosis I!",
            PALETTE.amber,
            2
          );
          labAudio.playError();
          return;
        }
        labAudio.playClick();
        this.phase = "meiosis1";
        this.daughterCells = createEmptyDaughterCells();
        this.refreshHudVisuals();
        this.showBanner(
          "MEIOSIS I \u2014 METAPHASE & ANAPHASE I",
          "FLIP pairs to assort independently, then SPLIT on the green ring!",
          PALETTE.maternal,
          2.6
        );
      } else if (this.phase === "meiosis1") {
        if (!this.pairs.every((p) => p.separated)) {
          this.showBanner(
            "SEPARATE ALL PAIRS",
            "Split every homologous pair before entering Meiosis II.",
            PALETTE.amber,
            1.8
          );
          return;
        }
        labAudio.playClick();
        this.phase = "meiosis2";
        this.refreshHudVisuals();
        this.showBanner(
          "MEIOSIS II \u2014 SISTER CHROMATID SPLIT",
          "Split sister chromatids in both daughter cells to produce 4 haploid gametes!",
          PALETTE.emerald,
          2.6
        );
      } else if (this.phase === "meiosis2") {
        const allSplit = this.daughterCells.every((c) => c.chromosomes.every((ch) => ch.splitInM2));
        if (!allSplit) {
          this.showBanner(
            "SPLIT ALL CHROMATIDS",
            "Finish splitting sister chromatids in both daughter cells.",
            PALETTE.amber,
            1.8
          );
          return;
        }
        this.enterGametesEvaluation();
      } else if (this.phase === "gametes") {
        labAudio.playClick();
        this.startRound(this.round + 1);
      }
    }
    enterGametesEvaluation() {
      this.phase = "gametes";
      this.alertTimer = 0;
      this.alertContainer.setVisible(false);
      this.clearCosmicRays();
      const summary = evaluateGametes(
        this.daughterCells,
        this.pairs.length,
        this.saveData.conservationPoints,
        this.saveData.unlockedSpeciesIds,
        this.viability,
        this.combo
      );
      this.lastEvaluation = summary;
      this.score += summary.roundScore;
      this.saveData.conservationPoints += summary.conservationEarned;
      this.saveData.totalGametesProduced += summary.haploidCount;
      if (summary.newlyUnlockedSpecies) {
        this.saveData.unlockedSpeciesIds.push(summary.newlyUnlockedSpecies.id);
      }
      this.persistProgress();
      labAudio.playVictory();
      this.refreshHudVisuals();
      this.showEvaluationOverlay(summary);
    }
    triggerGameOver(reason) {
      if (this.screen === "gameover") return;
      this.screen = "gameover";
      this.alertTimer = 0;
      this.alertContainer.setVisible(false);
      this.clearCosmicRays();
      this.persistProgress();
      labAudio.playError();
      this.showGameOverOverlay(reason);
    }
    // ---------------------------------------------------------------------------
    // Core Mechanics Actions (Also exposed to window.game)
    // ---------------------------------------------------------------------------
    triggerCrossover(pairIndex, locusIndex) {
      if (this.screen !== "playing" || this.phase !== "prophase1") return false;
      const pair = this.pairs[pairIndex];
      if (!pair) return false;
      const mutChance = this.rushTimer > 0 ? 0.28 : 0.14;
      const outcome = performCrossingOver(pair, locusIndex, mutChance);
      if (!outcome.swapped) return false;
      this.crossoversDone += 1;
      this.combo = Math.min(4, this.combo + 1);
      this.comboTimer = 5.5;
      const rushMult = this.rushTimer > 0 ? 1.5 : 1;
      const pts = Math.round(outcome.diversityGain * this.combo * rushMult);
      this.score += pts;
      if (this.combo >= 3 && this.rushTimer <= 0) {
        this.rushTimer = 6;
        this.energy = Math.min(this.maxEnergy, this.energy + 12);
        this.showBanner(
          "GENE-SYNTHESIS RUSH!",
          "Combo x3+ active \u2014 1.5x diversity score & boosted rare mutation rate!",
          PALETTE.mutation,
          2.5
        );
      }
      const spot = this.hotspots.find(
        (h) => h.kind === "crossover" && h.pairIndex === pairIndex && h.locusIndex === locusIndex
      );
      const fxX = spot ? spot.x : this.layout.cx;
      const fxY = spot ? spot.y : this.layout.cy;
      if (outcome.mutated) {
        labAudio.playMutation();
        this.spawnBurst(fxX, fxY, PALETTE.mutation, 22);
        this.spawnFloatingText(fxX, fxY - 14, `RARE MUTATION! +${pts}`, "#E4FF3D");
        this.showBanner(
          "SPONTANEOUS MUTATION!",
          `Beneficial rare allele sparked at ${outcome.locusLabel} locus!`,
          PALETTE.mutation,
          2.2
        );
      } else {
        labAudio.playCrossover(this.combo);
        this.spawnBurst(fxX, fxY, PALETTE.maternal, 10);
        this.spawnBurst(fxX, fxY, PALETTE.paternal, 10);
        this.spawnFloatingText(fxX, fxY - 12, `CROSSOVER +${pts}`, "#3CF4FF");
      }
      if (navigator.vibrate) navigator.vibrate(12);
      this.refreshHudVisuals();
      return true;
    }
    flipPair(pairIndex) {
      if (this.screen !== "playing" || this.phase !== "meiosis1") return false;
      const pair = this.pairs[pairIndex];
      if (!pair || pair.separated) return false;
      pair.flipped = !pair.flipped;
      labAudio.playFlip();
      this.score += 15;
      const spot = this.hotspots.find((h) => h.kind === "flip" && h.pairIndex === pairIndex);
      if (spot) {
        this.spawnBurst(spot.x, spot.y, PALETTE.spindle, 8);
        this.spawnFloatingText(spot.x, spot.y - 14, "ASSORTED!", "#FFE066");
      }
      this.refreshHudVisuals();
      return true;
    }
    splitPairM1(pairIndex, forceClean) {
      if (this.screen !== "playing" || this.phase !== "meiosis1") return false;
      const pair = this.pairs[pairIndex];
      if (!pair || pair.separated) return false;
      const isAligned = forceClean !== void 0 ? forceClean : this.isOscAligned(pair.oscPhase);
      let clean = isAligned;
      if (!clean && this.repairShieldActive) {
        clean = true;
        this.repairShieldActive = false;
        this.showBanner(
          "REPAIR SHIELD SAVED SPLIT!",
          "Cellular Repair Kit prevented Meiosis I nondisjunction!",
          PALETTE.emerald,
          2
        );
      }
      const { errorSide } = separatePairMeiosisI(pair, this.daughterCells, clean);
      const spot = this.hotspots.find((h) => h.kind === "splitM1" && h.pairIndex === pairIndex);
      const fxX = spot ? spot.x : this.layout.cx;
      const fxY = spot ? spot.y : this.layout.cy;
      if (clean) {
        labAudio.playSplit();
        this.combo = Math.min(4, this.combo + 1);
        this.comboTimer = 5.5;
        const pts = 80 * this.combo;
        this.score += pts;
        this.spawnBurst(fxX, fxY, PALETTE.emerald, 18);
        this.spawnFloatingText(fxX, fxY - 12, `CLEAN SPLIT +${pts}`, "#28F5A8");
      } else {
        labAudio.playError();
        this.nondisjunctionCount += 1;
        this.combo = 1;
        this.viability = Math.max(0, this.viability - 22);
        this.energy = Math.max(0, this.energy - 18);
        this.cameras.main.shake(220, 8e-3);
        this.spawnBurst(fxX, fxY, PALETTE.danger, 24);
        this.spawnFloatingText(fxX, fxY - 12, "NONDISJUNCTION!", "#FF465A");
        this.showBanner(
          "NONDISJUNCTION ALERT \u2014 TRISOMY (n+1) / MONOSOMY (n-1)",
          `Both homologs pulled ${errorSide?.toUpperCase()}! Use REPAIR KIT [2] to fix!`,
          PALETTE.danger,
          3.2
        );
      }
      if (this.viability <= 0) {
        this.triggerGameOver("Cell viability dropped to 0% due to nondisjunction errors.");
        return true;
      }
      if (this.energy <= 0) {
        this.triggerGameOver("Cellular fatigue depleted all ATP energy reserves.");
        return true;
      }
      if (this.pairs.every((p) => p.separated) && !this.pairs.some((p) => p.m1Error)) {
        this.time.delayedCall(650, () => {
          if (this.screen === "playing" && this.phase === "meiosis1") {
            this.advancePhase();
          }
        });
      }
      this.refreshHudVisuals();
      return true;
    }
    splitChromM2(cellIndex, chromIndex, forceClean) {
      if (this.screen !== "playing" || this.phase !== "meiosis2") return false;
      const cell = this.daughterCells[cellIndex];
      if (!cell) return false;
      const chrom = cell.chromosomes[chromIndex];
      if (!chrom || chrom.splitInM2) return false;
      const isAligned = forceClean !== void 0 ? forceClean : this.isOscAligned(chrom.oscPhase);
      let clean = isAligned;
      if (!clean && this.repairShieldActive) {
        clean = true;
        this.repairShieldActive = false;
        this.showBanner(
          "REPAIR SHIELD SAVED SPLIT!",
          "Cellular Repair Kit prevented Meiosis II nondisjunction!",
          PALETTE.emerald,
          2
        );
      }
      const { error } = splitChromatidMeiosisII(cell, chromIndex, clean);
      const spot = this.hotspots.find(
        (h) => h.kind === "splitM2" && h.cellIndex === cellIndex && h.chromIndex === chromIndex
      );
      const fxX = spot ? spot.x : this.layout.cx;
      const fxY = spot ? spot.y : this.layout.cy;
      if (!error) {
        labAudio.playSplit();
        this.combo = Math.min(4, this.combo + 1);
        this.comboTimer = 5.5;
        const pts = 70 * this.combo;
        this.score += pts;
        this.spawnBurst(fxX, fxY, PALETTE.emerald, 16);
        this.spawnFloatingText(fxX, fxY - 12, `HAPLOID SPLIT +${pts}`, "#28F5A8");
      } else {
        labAudio.playError();
        this.nondisjunctionCount += 1;
        this.combo = 1;
        this.viability = Math.max(0, this.viability - 20);
        this.energy = Math.max(0, this.energy - 16);
        this.cameras.main.shake(220, 8e-3);
        this.spawnBurst(fxX, fxY, PALETTE.danger, 22);
        this.spawnFloatingText(fxX, fxY - 12, "M2 NONDISJUNCTION!", "#FF465A");
        this.showBanner(
          "MEIOSIS II NONDISJUNCTION \u2014 ANEUPLOID GAMETES!",
          "Sister chromatids failed to separate! Use REPAIR KIT [2] before evaluation!",
          PALETTE.danger,
          3.2
        );
      }
      if (this.viability <= 0) {
        this.triggerGameOver("Cell viability dropped to 0% during Meiosis II.");
        return true;
      }
      if (this.energy <= 0) {
        this.triggerGameOver("Cellular fatigue depleted all ATP energy reserves.");
        return true;
      }
      const allSplit = this.daughterCells.every((c) => c.chromosomes.every((ch) => ch.splitInM2));
      const anyError = this.daughterCells.some((c) => c.chromosomes.some((ch) => ch.m2Error));
      if (allSplit && !anyError) {
        this.time.delayedCall(650, () => {
          if (this.screen === "playing" && this.phase === "meiosis2") {
            this.enterGametesEvaluation();
          }
        });
      }
      this.refreshHudVisuals();
      return true;
    }
    usePowerUp(type) {
      if (this.screen !== "playing" || this.phase === "gametes") return false;
      if (this.powerUps[type] <= 0) {
        labAudio.playError();
        return false;
      }
      if (type === "enzyme") {
        this.powerUps.enzyme -= 1;
        this.enzymeTimer = 6.5;
        labAudio.playPowerup();
        this.spawnBurst(this.layout.cx, this.layout.cy, PALETTE.emerald, 24);
        this.showBanner(
          "ENZYME BOOST ACTIVE (6.5s)",
          "Slowdown field stabilizes spindles, heat timer & cosmic rays!",
          PALETTE.emerald,
          2.4
        );
        this.refreshHudVisuals();
        return true;
      }
      if (type === "repair") {
        let fixed = false;
        if (this.phase === "meiosis1") {
          fixed = repairMeiosisIError(this.pairs, this.daughterCells) !== null;
        } else if (this.phase === "meiosis2") {
          fixed = repairMeiosisIIError(this.daughterCells);
        }
        this.powerUps.repair -= 1;
        labAudio.playPowerup();
        if (fixed) {
          this.viability = Math.min(100, this.viability + 20);
          this.energy = Math.min(this.maxEnergy, this.energy + 12);
          this.spawnBurst(this.layout.cx, this.layout.cy, PALETTE.maternal, 26);
          this.showBanner(
            "CELLULAR REPAIR COMPLETE!",
            "Trisomy/Monosomy corrected \u2014 +20% Viability restored!",
            PALETTE.emerald,
            2.4
          );
        } else {
          this.repairShieldActive = true;
          this.viability = Math.min(100, this.viability + 10);
          this.spawnBurst(this.layout.cx, this.layout.cy, PALETTE.maternal, 18);
          this.showBanner(
            "REPAIR SHIELD ARMED",
            "Next chromatid split is protected against nondisjunction (+10% Viab).",
            PALETTE.maternal,
            2.2
          );
        }
        this.refreshHudVisuals();
        return true;
      }
      if (type === "beacon") {
        this.powerUps.beacon -= 1;
        labAudio.playPowerup();
        if (this.phase === "prophase1") {
          const targetPairIdx = this.pairs.reduce(
            (best, p, i) => p.crossovers < this.pairs[best].crossovers ? i : best,
            0
          );
          const pair = this.pairs[targetPairIdx];
          const locusIdx = pair.crossedLoci.findIndex((c) => !c);
          const finalLocus = locusIdx >= 0 ? locusIdx : Math.floor(Math.random() * 4);
          this.triggerCrossover(targetPairIdx, finalLocus);
          this.showBanner(
            "GENE SPLICE BEACON FIRED!",
            `Forced optimal chiasma recombination on ${pair.name}!`,
            PALETTE.paternal,
            2.2
          );
        } else if (this.phase === "meiosis1") {
          const nextIdx = this.pairs.findIndex((p) => !p.separated);
          if (nextIdx >= 0) {
            this.splitPairM1(nextIdx, true);
          }
        } else if (this.phase === "meiosis2") {
          for (let ci = 0; ci < this.daughterCells.length; ci++) {
            const idx = this.daughterCells[ci].chromosomes.findIndex((ch) => !ch.splitInM2);
            if (idx >= 0) {
              this.splitChromM2(ci, idx, true);
              break;
            }
          }
        }
        this.refreshHudVisuals();
        return true;
      }
      return false;
    }
    isOscAligned(phaseRad) {
      const threshold = this.enzymeTimer > 0 ? -0.75 : -0.32;
      return Math.sin(phaseRad) >= threshold;
    }
    // ---------------------------------------------------------------------------
    // Cosmic Ray Radiation Drift Hazard
    // ---------------------------------------------------------------------------
    spawnCosmicRay() {
      const { w, h, topH, botH, cx, cy } = this.layout;
      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft ? -24 : w + 24;
      const startY = import_phaser.default.Math.Between(topH + 40, h - botH - 40);
      const angle = Math.atan2(cy - startY + import_phaser.default.Math.Between(-90, 90), cx - startX);
      const speed = 58 + this.round * 10;
      const sprite = this.add.image(startX, startY, "cosmic_ray").setDisplaySize(54 * this.layout.scale, 54 * this.layout.scale).setDepth(55).setInteractive({ useHandCursor: true });
      const ray = {
        id: this.nextRayId++,
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 26 * this.layout.scale,
        active: true,
        sprite
      };
      sprite.on("pointerdown", (p) => {
        p.event?.stopPropagation();
        this.neutralizeCosmicRay(ray);
      });
      this.cosmicRays.push(ray);
    }
    neutralizeCosmicRay(ray) {
      if (!ray.active) return;
      ray.active = false;
      labAudio.playRayClear();
      this.score += 35;
      this.spawnBurst(ray.x, ray.y, 11757311, 14);
      this.spawnFloatingText(ray.x, ray.y - 10, "RAY ZAPPED +35", "#D699FF");
      ray.sprite?.destroy();
      this.cosmicRays = this.cosmicRays.filter((r) => r.active);
      this.refreshHudVisuals();
    }
    clearCosmicRays() {
      for (const r of this.cosmicRays) {
        r.sprite?.destroy();
      }
      this.cosmicRays = [];
    }
    // ---------------------------------------------------------------------------
    // Input (Mouse Click/Drag, Touch Tap/Drag, Keyboard, Hardware Gamepad)
    // ---------------------------------------------------------------------------
    setupInput() {
      this.input.on("pointermove", (p) => {
        if (this.screen !== "playing" || this.helpVisible) return;
        const hit = this.findHotspotAt(p.x, p.y);
        this.hoveredHotspotId = hit ? hit.id : null;
        if (p.isDown && this.draggingHotspot) {
          const dist = Math.hypot(p.x - this.dragStartX, p.y - this.dragStartY);
          if (dist > 22) {
            const spot = this.draggingHotspot;
            this.draggingHotspot = null;
            this.activateHotspot(spot);
          }
        }
      });
      this.input.on("pointerdown", (p) => {
        void labAudio.unlockAndStart();
        if (this.screen === "title") {
          this.startNewRun();
          return;
        }
        if (this.screen !== "playing" || this.helpVisible) return;
        const hit = this.findHotspotAt(p.x, p.y);
        if (hit) {
          this.draggingHotspot = hit;
          this.dragStartX = p.x;
          this.dragStartY = p.y;
        }
      });
      this.input.on("pointerup", (p) => {
        if (this.screen !== "playing" || this.helpVisible) {
          this.draggingHotspot = null;
          return;
        }
        if (this.draggingHotspot) {
          const spot = this.draggingHotspot;
          this.draggingHotspot = null;
          const stillNear = Math.hypot(p.x - spot.x, p.y - spot.y) < Math.max(spot.w, spot.h) * 1.1;
          if (stillNear) {
            this.activateHotspot(spot);
          }
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (ev.code === "Space" || ev.code === "Enter") {
          void labAudio.unlockAndStart();
          if (this.screen === "title") {
            this.startNewRun();
          } else if (this.screen === "gameover") {
            this.startNewRun();
          } else if (this.helpVisible) {
            this.toggleHelp(false);
          } else if (this.phase === "gametes") {
            this.advancePhase();
          } else if (this.phase === "prophase1" && this.crossoversDone >= 1) {
            this.advancePhase();
          }
        } else if (ev.key === "1") {
          this.usePowerUp("enzyme");
        } else if (ev.key === "2") {
          this.usePowerUp("repair");
        } else if (ev.key === "3") {
          this.usePowerUp("beacon");
        } else if (ev.key === "m" || ev.key === "M") {
          const muted = labAudio.toggleMute();
          this.hudMuteBtnText.setText(muted ? "MUTED" : "SFX ON");
        } else if (ev.key === "h" || ev.key === "H" || ev.key === "?") {
          if (this.screen === "playing") this.toggleHelp();
        }
      });
    }
    findHotspotAt(x, y) {
      for (let i = this.hotspots.length - 1; i >= 0; i--) {
        const h = this.hotspots[i];
        if (Math.abs(x - h.x) <= h.w / 2 && Math.abs(y - h.y) <= h.h / 2) {
          return h;
        }
      }
      return null;
    }
    activateHotspot(spot) {
      if (spot.kind === "crossover" && spot.locusIndex !== void 0) {
        this.triggerCrossover(spot.pairIndex, spot.locusIndex);
      } else if (spot.kind === "flip") {
        this.flipPair(spot.pairIndex);
      } else if (spot.kind === "splitM1") {
        this.splitPairM1(spot.pairIndex);
      } else if (spot.kind === "splitM2" && spot.cellIndex !== void 0 && spot.chromIndex !== void 0) {
        this.splitChromM2(spot.cellIndex, spot.chromIndex);
      }
    }
    pollHardwareGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed) {
          this.gamepadCooldown = 0.25;
          if (this.screen === "title" || this.screen === "gameover") {
            this.startNewRun();
          } else if (this.phase === "prophase1") {
            const pIdx = this.crossoversDone % this.pairs.length;
            const lIdx = this.crossoversDone % 4;
            this.triggerCrossover(pIdx, lIdx);
          } else if (this.phase === "meiosis1") {
            const next = this.pairs.findIndex((p) => !p.separated);
            if (next >= 0) this.splitPairM1(next);
            else this.advancePhase();
          } else if (this.phase === "meiosis2") {
            let acted = false;
            for (let ci = 0; ci < this.daughterCells.length && !acted; ci++) {
              const idx = this.daughterCells[ci].chromosomes.findIndex((c) => !c.splitInM2);
              if (idx >= 0) {
                this.splitChromM2(ci, idx);
                acted = true;
              }
            }
            if (!acted) this.advancePhase();
          } else {
            this.advancePhase();
          }
          break;
        }
        if (pad.buttons[2]?.pressed && this.screen === "playing") {
          this.gamepadCooldown = 0.3;
          this.usePowerUp("enzyme");
          break;
        }
        if (pad.buttons[3]?.pressed && this.screen === "playing") {
          this.gamepadCooldown = 0.3;
          this.usePowerUp("repair");
          break;
        }
        if (pad.buttons[1]?.pressed && this.screen === "playing") {
          this.gamepadCooldown = 0.3;
          this.advancePhase();
          break;
        }
      }
    }
    // ---------------------------------------------------------------------------
    // Main Simulation & Rendering Loop
    // ---------------------------------------------------------------------------
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.isPaused) return;
      this.animClock += dt;
      this.pollHardwareGamepad(dt);
      if (this.alertTimer > 0) {
        this.alertTimer -= dt;
        if (this.alertTimer <= 0) {
          this.alertContainer.setVisible(false);
        }
      }
      this.updateEffects(dt);
      if (this.screen === "playing" && !this.helpVisible && this.phase !== "gametes") {
        const slowMult = this.enzymeTimer > 0 ? 0.38 : 1;
        if (this.enzymeTimer > 0) {
          this.enzymeTimer = Math.max(0, this.enzymeTimer - dt);
        }
        if (this.rushTimer > 0) {
          this.rushTimer = Math.max(0, this.rushTimer - dt);
        }
        if (this.comboTimer > 0) {
          this.comboTimer -= dt;
          if (this.comboTimer <= 0) {
            this.combo = 1;
          }
        }
        const heatRate = (0.045 + this.round * 0.012) * slowMult;
        this.heat = Math.min(42.5, this.heat + heatRate * dt);
        const thermalSpeedMult = 1 + Math.max(0, this.heat - 37) * 0.14;
        this.timeRemaining = Math.max(0, this.timeRemaining - dt * thermalSpeedMult * slowMult);
        if (this.timeRemaining <= 0) {
          this.triggerGameOver("Thermal stress overheated the incubation slide before meiosis completed.");
        }
        for (const pair of this.pairs) {
          if (!pair.separated) {
            pair.oscPhase += dt * pair.oscSpeed * thermalSpeedMult * slowMult;
          }
        }
        for (const cell of this.daughterCells) {
          for (const chrom of cell.chromosomes) {
            if (!chrom.splitInM2) {
              chrom.oscPhase += dt * (1.7 + this.round * 0.15) * thermalSpeedMult * slowMult;
            }
          }
        }
        if (this.phase === "prophase1" || this.phase === "meiosis1") {
          this.raySpawnTimer -= dt * slowMult;
          if (this.raySpawnTimer <= 0 && this.cosmicRays.length < 2 + Math.min(2, this.round)) {
            this.spawnCosmicRay();
            this.raySpawnTimer = Math.max(2.6, 5.2 - this.round * 0.45);
          }
        }
        for (const ray of this.cosmicRays) {
          if (!ray.active) continue;
          ray.x += ray.vx * dt * slowMult;
          ray.y += ray.vy * dt * slowMult;
          if (ray.sprite) {
            ray.sprite.setPosition(ray.x, ray.y);
            ray.sprite.rotation += dt * 2.2 * slowMult;
          }
          const distToCenter = Math.hypot(ray.x - this.layout.cx, ray.y - this.layout.cy);
          if (distToCenter < 92 * this.layout.scale) {
            ray.active = false;
            ray.sprite?.destroy();
            this.handleCosmicRayImpact(ray.x, ray.y);
          } else if (ray.x < -80 || ray.x > this.layout.w + 80 || ray.y < -80 || ray.y > this.layout.h + 80) {
            ray.active = false;
            ray.sprite?.destroy();
          }
        }
        this.cosmicRays = this.cosmicRays.filter((r) => r.active);
        this.refreshHudVisuals();
      }
      this.renderMicroscopeStage();
    }
    handleCosmicRayImpact(x, y) {
      labAudio.playError();
      this.energy = Math.max(0, this.energy - 10);
      this.viability = Math.max(0, this.viability - 6);
      this.spawnBurst(x, y, 16742195, 18);
      if (this.phase === "prophase1" && this.pairs.length > 0) {
        const targetPair = this.pairs[Math.floor(Math.random() * this.pairs.length)];
        const res = scrambleLocusByRadiation(targetPair);
        this.spawnFloatingText(x, y - 12, `SCRAMBLED ${res.trait}!`, "#FF944D");
        this.showBanner(
          "RADIATION DRIFT IMPACT!",
          `Cosmic ray scrambled ${res.trait} allele (-10% Energy). Tap rays to zap!`,
          PALETTE.amber,
          2.2
        );
      } else {
        this.spawnFloatingText(x, y - 12, "RADIATION HIT -10% ENRG", "#FF944D");
      }
      if (this.energy <= 0) {
        this.triggerGameOver("Radiation drift & cellular fatigue drained all ATP reserves.");
      }
    }
    // ---------------------------------------------------------------------------
    // Stage Rendering per Phase
    // ---------------------------------------------------------------------------
    resetWorldLabels() {
      for (let i = 0; i < this.worldLabelCount; i++) {
        this.worldLabelPool[i].setVisible(false);
      }
      this.worldLabelCount = 0;
    }
    placeWorldLabel(x, y, text, color, fontSize = 12, bold = true, bg) {
      let lbl;
      if (this.worldLabelCount < this.worldLabelPool.length) {
        lbl = this.worldLabelPool[this.worldLabelCount];
      } else {
        lbl = this.add.text(0, 0, "", {
          fontFamily: "'Space Mono', monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#FFFFFF"
        }).setOrigin(0.5).setDepth(32);
        this.worldLabelPool.push(lbl);
      }
      this.worldLabelCount++;
      lbl.setPosition(x, y).setText(text).setColor(color).setFontSize(`${fontSize}px`).setFontStyle(bold ? "bold" : "normal").setBackgroundColor(bg ?? "").setPadding(bg ? { x: 6, y: 2 } : { x: 0, y: 0 }).setVisible(true);
      return lbl;
    }
    renderMicroscopeStage() {
      const g = this.fieldGfx;
      g.clear();
      this.hotspots = [];
      this.resetWorldLabels();
      for (const c of this.centrosomes) {
        c.setVisible(false);
      }
      if (this.screen === "title") {
        this.renderTitleBackdrop(g);
        return;
      }
      if (this.enzymeTimer > 0) {
        const pulse = 0.12 + 0.05 * Math.sin(this.animClock * 5);
        g.fillStyle(PALETTE.emerald, pulse);
        g.fillCircle(this.layout.cx, this.layout.cy, Math.min(this.layout.playW, this.layout.playH) * 0.48);
        g.lineStyle(2.5, PALETTE.emerald, 0.55);
        g.strokeCircle(this.layout.cx, this.layout.cy, Math.min(this.layout.playW, this.layout.playH) * 0.48);
      }
      if (this.rushTimer > 0) {
        const pulse = 0.35 + 0.25 * Math.sin(this.animClock * 9);
        g.lineStyle(4, PALETTE.mutation, pulse);
        g.strokeRoundedRect(
          10,
          this.layout.topH + 6,
          this.layout.w - 20,
          this.layout.h - this.layout.topH - this.layout.botH - 12,
          14
        );
      }
      if (this.phase === "prophase1") {
        this.renderProphase1(g);
      } else if (this.phase === "meiosis1") {
        this.renderMeiosis1(g);
      } else if (this.phase === "meiosis2") {
        this.renderMeiosis2(g);
      } else if (this.phase === "gametes") {
        this.renderGametesStage(g);
      }
      this.renderEffects();
    }
    renderTitleBackdrop(g) {
      const { cx, cy, scale } = this.layout;
      drawCellMembrane(g, cx, cy, 310 * scale, 200 * scale, 2267647, 0.55);
      const drift1 = Math.sin(this.animClock * 1.1) * 14 * scale;
      const drift2 = Math.cos(this.animClock * 0.9) * 14 * scale;
      if (this.titlePairs.length >= 2) {
        drawDuplicatedChromosome(
          g,
          this.titlePairs[0].maternal,
          cx - 190 * scale,
          cy + drift1,
          15 * scale,
          145 * scale,
          24 * scale
        );
        drawDuplicatedChromosome(
          g,
          this.titlePairs[0].paternal,
          cx - 120 * scale,
          cy - drift1,
          15 * scale,
          145 * scale,
          24 * scale
        );
        drawDuplicatedChromosome(
          g,
          this.titlePairs[1].maternal,
          cx + 120 * scale,
          cy + drift2,
          15 * scale,
          145 * scale,
          24 * scale
        );
        drawDuplicatedChromosome(
          g,
          this.titlePairs[1].paternal,
          cx + 190 * scale,
          cy - drift2,
          15 * scale,
          145 * scale,
          24 * scale
        );
      }
    }
    renderProphase1(g) {
      const { cx, cy, scale, playW, playH } = this.layout;
      const rx = Math.min(playW * 0.47, 370 * scale);
      const ry = Math.min(playH * 0.46, 205 * scale);
      drawCellMembrane(g, cx, cy, rx, ry, 2788607, 0.92);
      g.lineStyle(1.5, 5425151, 0.3);
      g.strokeEllipse(cx, cy, rx * 1.72, ry * 1.66);
      const count = this.pairs.length;
      const pairSpan = Math.min(235 * scale, rx * 1.65 / count);
      const startX = cx - (count - 1) * pairSpan / 2;
      const chromW = Math.max(10, 15 * scale);
      const chromH = Math.min(ry * 1.32, 196 * scale);
      const sisterGap = chromW * 1.55;
      const homologGap = chromW * 4.4;
      for (let i = 0; i < count; i++) {
        const pair = this.pairs[i];
        const px = startX + i * pairSpan;
        const py = cy + 6 * scale;
        this.placeWorldLabel(
          px,
          py - chromH / 2 - 22 * scale,
          `${pair.name.split(" ")[0]} ${pair.pairId + 1}`,
          "#9BD4FF",
          Math.max(11, Math.round(12 * scale))
        );
        const matX = px - homologGap * 0.5;
        const patX = px + homologGap * 0.5;
        let hotLocus = -1;
        for (let li = 0; li < 4; li++) {
          if (this.hoveredHotspotId === `xo_${i}_${li}`) hotLocus = li;
        }
        const matPts = drawDuplicatedChromosome(
          g,
          pair.maternal,
          matX,
          py,
          chromW,
          chromH,
          sisterGap,
          hotLocus
        );
        const patPts = drawDuplicatedChromosome(
          g,
          pair.paternal,
          patX,
          py,
          chromW,
          chromH,
          sisterGap,
          hotLocus
        );
        for (let li = 0; li < 4; li++) {
          const leftPt = matPts.rightLoci[li];
          const rightPt = patPts.leftLoci[li];
          const midX = (leftPt.x + rightPt.x) / 2;
          const midY = (leftPt.y + rightPt.y) / 2;
          const spotId = `xo_${i}_${li}`;
          const isHovered = this.hoveredHotspotId === spotId;
          const crossed = pair.crossedLoci[li];
          const pulse = 0.55 + 0.35 * Math.sin(this.animClock * 4.2 + i + li * 0.9);
          const bridgeColor = crossed ? PALETTE.mutation : isHovered ? 16777215 : PALETTE.emerald;
          g.lineStyle(isHovered ? 3.2 : 2, bridgeColor, isHovered ? 0.95 : pulse);
          g.beginPath();
          g.moveTo(leftPt.x + chromW * 0.4, leftPt.y - 6 * scale);
          g.lineTo(rightPt.x - chromW * 0.4, rightPt.y + 6 * scale);
          g.moveTo(leftPt.x + chromW * 0.4, leftPt.y + 6 * scale);
          g.lineTo(rightPt.x - chromW * 0.4, rightPt.y - 6 * scale);
          g.strokePath();
          const nodeR = Math.max(9, (isHovered ? 13 : 10.5) * scale);
          g.fillStyle(crossed ? 3095312 : 729922, 0.95);
          g.fillCircle(midX, midY, nodeR);
          g.lineStyle(isHovered ? 2.4 : 1.6, bridgeColor, 0.95);
          g.strokeCircle(midX, midY, nodeR);
          const matAllele = pair.maternal.chromatids[1].alleles[li];
          this.placeWorldLabel(
            midX,
            midY,
            matAllele.label,
            matAllele.mutated ? "#E4FF3D" : "#FFFFFF",
            Math.max(10, Math.round(11 * scale))
          );
          this.hotspots.push({
            id: spotId,
            kind: "crossover",
            x: midX,
            y: midY,
            w: Math.max(44, homologGap * 0.95),
            h: Math.max(38, chromH / 4 * 0.95),
            pairIndex: i,
            locusIndex: li
          });
        }
      }
    }
    renderMeiosis1(g) {
      const { cx, cy, scale, playW, playH } = this.layout;
      const rx = Math.min(playW * 0.46, 375 * scale);
      const ry = Math.min(playH * 0.45, 200 * scale);
      drawCellMembrane(g, cx, cy, rx, ry, 3709183, 0.92);
      drawDashedLine(g, cx, cy - ry + 14, cx, cy + ry - 14, 5105407, 0.48, 8, 8);
      this.placeWorldLabel(cx, cy - ry - 14, "METAPHASE I PLATE", "#6CDFFF", Math.max(10, Math.round(11 * scale)));
      const leftPoleX = cx - rx + 34 * scale;
      const rightPoleX = cx + rx - 34 * scale;
      const poleSize = Math.max(40, 62 * scale);
      this.centrosomes[0].setPosition(leftPoleX, cy).setDisplaySize(poleSize, poleSize).setVisible(true);
      this.centrosomes[0].rotation = this.animClock * 0.35;
      this.centrosomes[1].setPosition(rightPoleX, cy).setDisplaySize(poleSize, poleSize).setVisible(true);
      this.centrosomes[1].rotation = -this.animClock * 0.35;
      const count = this.pairs.length;
      const rowStep = Math.min(115 * scale, ry * 1.62 / count);
      const startY = cy - (count - 1) * rowStep / 2;
      const chromW = Math.max(9, 12 * scale);
      const chromH = Math.min(rowStep * 0.72, 78 * scale);
      const sisterGap = chromW * 1.45;
      for (let i = 0; i < count; i++) {
        const pair = this.pairs[i];
        const py = startY + i * rowStep;
        const leftChrom = pair.flipped ? pair.paternal : pair.maternal;
        const rightChrom = pair.flipped ? pair.maternal : pair.paternal;
        if (!pair.separated) {
          const osc = Math.sin(pair.oscPhase);
          const aligned = this.isOscAligned(pair.oscPhase);
          const wobbleX = (1 - Math.abs(osc)) * 8 * scale * Math.cos(pair.oscPhase);
          const pairOffset = 38 * scale;
          const lx = cx - pairOffset + wobbleX;
          const rxPos = cx + pairOffset + wobbleX;
          drawSpindleFiber(g, leftPoleX, cy, lx, py, aligned ? PALETTE.emerald : PALETTE.amber, 0.65);
          drawSpindleFiber(g, rightPoleX, cy, rxPos, py, aligned ? PALETTE.emerald : PALETTE.amber, 0.65);
          drawDuplicatedChromosome(g, leftChrom, lx, py, chromW, chromH, sisterGap);
          drawDuplicatedChromosome(g, rightChrom, rxPos, py, chromW, chromH, sisterGap);
          const ringColor = aligned ? PALETTE.emerald : PALETTE.danger;
          const ringR = (17 + 4 * Math.abs(osc)) * scale;
          g.fillStyle(595764, 0.92);
          g.fillCircle(cx, py, 16 * scale);
          g.lineStyle(3, ringColor, 0.95);
          g.strokeCircle(cx, py, ringR);
          this.placeWorldLabel(
            cx,
            py,
            "SPLIT",
            aligned ? "#28F5A8" : "#FF5A6E",
            Math.max(9, Math.round(10 * scale))
          );
          this.hotspots.push({
            id: `split1_${i}`,
            kind: "splitM1",
            x: cx,
            y: py,
            w: Math.max(54, 62 * scale),
            h: Math.max(46, 52 * scale),
            pairIndex: i,
            isCleanNow: aligned
          });
          const flipX = cx - 112 * scale;
          const flipHovered = this.hoveredHotspotId === `flip_${i}`;
          g.fillStyle(flipHovered ? 1783659 : 991304, 0.94);
          g.fillRoundedRect(flipX - 30 * scale, py - 15 * scale, 60 * scale, 30 * scale, 8);
          g.lineStyle(1.6, PALETTE.spindle, flipHovered ? 1 : 0.78);
          g.strokeRoundedRect(flipX - 30 * scale, py - 15 * scale, 60 * scale, 30 * scale, 8);
          this.placeWorldLabel(
            flipX,
            py,
            "\u21C4 FLIP",
            "#FFE066",
            Math.max(10, Math.round(11 * scale))
          );
          this.hotspots.push({
            id: `flip_${i}`,
            kind: "flip",
            x: flipX,
            y: py,
            w: Math.max(58, 66 * scale),
            h: Math.max(44, 44 * scale),
            pairIndex: i
          });
        } else {
          const leftDest = leftPoleX + 78 * scale;
          const rightDest = rightPoleX - 78 * scale;
          if (!pair.m1Error) {
            drawSpindleFiber(g, leftPoleX, cy, leftDest, py, PALETTE.emerald, 0.4);
            drawSpindleFiber(g, rightPoleX, cy, rightDest, py, PALETTE.emerald, 0.4);
            drawDuplicatedChromosome(g, leftChrom, leftDest, py, chromW, chromH, sisterGap);
            drawDuplicatedChromosome(g, rightChrom, rightDest, py, chromW, chromH, sisterGap);
          } else {
            const destX = pair.m1ErrorSide === "left" ? leftDest : rightDest;
            const poleX = pair.m1ErrorSide === "left" ? leftPoleX : rightPoleX;
            drawSpindleFiber(g, poleX, cy, destX, py, PALETTE.danger, 0.75);
            drawDuplicatedChromosome(g, leftChrom, destX - 18 * scale, py, chromW, chromH, sisterGap);
            drawDuplicatedChromosome(g, rightChrom, destX + 18 * scale, py, chromW, chromH, sisterGap);
            this.placeWorldLabel(
              destX,
              py - chromH * 0.6,
              "TRISOMY!",
              "#FF465A",
              Math.max(10, Math.round(11 * scale)),
              true,
              "#2B0A16"
            );
          }
        }
      }
    }
    renderMeiosis2(g) {
      const { cx, cy, scale, playW, playH } = this.layout;
      const cellRx = Math.min(playW * 0.225, 195 * scale);
      const cellRy = Math.min(playH * 0.45, 200 * scale);
      const cellOffsetX = Math.min(playW * 0.245, 210 * scale);
      const poleSize = Math.max(34, 48 * scale);
      for (let ci = 0; ci < 2; ci++) {
        const cell = this.daughterCells[ci];
        const cellX = ci === 0 ? cx - cellOffsetX : cx + cellOffsetX;
        const cellY = cy;
        const hasPloidyIssue = cell.chromosomes.length !== this.pairs.length;
        drawCellMembrane(
          g,
          cellX,
          cellY,
          cellRx,
          cellRy,
          hasPloidyIssue ? PALETTE.danger : 2549941,
          0.92
        );
        this.placeWorldLabel(
          cellX,
          cellY - cellRy - 14,
          `DAUGHTER CELL ${ci + 1} (${cell.chromosomes.length} chr)`,
          hasPloidyIssue ? "#FF6B7D" : "#28F5A8",
          Math.max(10, Math.round(11 * scale))
        );
        drawDashedLine(g, cellX - cellRx + 16, cellY, cellX + cellRx - 16, cellY, 2684328, 0.42, 7, 7);
        const topPoleY = cellY - cellRy + 28 * scale;
        const botPoleY = cellY + cellRy - 28 * scale;
        this.centrosomes[ci * 2].setPosition(cellX, topPoleY).setDisplaySize(poleSize, poleSize).setVisible(true);
        this.centrosomes[ci * 2].rotation = this.animClock * 0.4;
        this.centrosomes[ci * 2 + 1].setPosition(cellX, botPoleY).setDisplaySize(poleSize, poleSize).setVisible(true);
        this.centrosomes[ci * 2 + 1].rotation = -this.animClock * 0.4;
        const count = Math.max(1, cell.chromosomes.length);
        const colStep = Math.min(104 * scale, cellRx * 1.55 / count);
        const startX = cellX - (count - 1) * colStep / 2;
        const chromW = Math.max(8, 10.5 * scale);
        const chromH = Math.min(colStep * 0.72, 68 * scale);
        const sisterGap = chromW * 1.65;
        for (let k = 0; k < cell.chromosomes.length; k++) {
          const chrom = cell.chromosomes[k];
          const kx = startX + k * colStep;
          if (!chrom.splitInM2) {
            const osc = Math.sin(chrom.oscPhase);
            const aligned = this.isOscAligned(chrom.oscPhase);
            const wobbleY = (1 - Math.abs(osc)) * 6 * scale * Math.cos(chrom.oscPhase);
            const ky = cellY + wobbleY;
            drawSpindleFiber(g, cellX, topPoleY, kx, ky - sisterGap * 0.5, aligned ? PALETTE.emerald : PALETTE.amber, 0.6);
            drawSpindleFiber(g, cellX, botPoleY, kx, ky + sisterGap * 0.5, aligned ? PALETTE.emerald : PALETTE.amber, 0.6);
            drawDuplicatedChromosome(g, chrom, kx, ky, chromW, chromH, sisterGap, -1, true);
            const ringColor = aligned ? PALETTE.emerald : PALETTE.danger;
            const ringR = (15 + 3.5 * Math.abs(osc)) * scale;
            g.fillStyle(595764, 0.9);
            g.fillCircle(kx, ky, 13 * scale);
            g.lineStyle(2.6, ringColor, 0.95);
            g.strokeCircle(kx, ky, ringR);
            this.placeWorldLabel(
              kx,
              ky,
              "SPLIT",
              aligned ? "#28F5A8" : "#FF5A6E",
              Math.max(8, Math.round(9 * scale))
            );
            this.hotspots.push({
              id: `split2_${ci}_${k}`,
              kind: "splitM2",
              x: kx,
              y: ky,
              w: Math.max(48, 56 * scale),
              h: Math.max(46, 52 * scale),
              pairIndex: chrom.pairId,
              cellIndex: ci,
              chromIndex: k,
              isCleanNow: aligned
            });
          } else {
            const topDestY = topPoleY + 48 * scale;
            const botDestY = botPoleY - 48 * scale;
            if (!chrom.m2Error) {
              drawSpindleFiber(g, cellX, topPoleY, kx, topDestY, PALETTE.emerald, 0.35);
              drawSpindleFiber(g, cellX, botPoleY, kx, botDestY, PALETTE.emerald, 0.35);
              drawSingleChromatid(g, chrom.chromatids[0], kx, topDestY, chromW, chromH, Math.PI / 2);
              drawSingleChromatid(g, chrom.chromatids[1], kx, botDestY, chromW, chromH, Math.PI / 2);
            } else {
              drawSpindleFiber(g, cellX, topPoleY, kx, topDestY, PALETTE.danger, 0.7);
              drawSingleChromatid(g, chrom.chromatids[0], kx, topDestY - 8 * scale, chromW, chromH, Math.PI / 2);
              drawSingleChromatid(g, chrom.chromatids[1], kx, topDestY + 8 * scale, chromW, chromH, Math.PI / 2);
              this.placeWorldLabel(kx, topDestY - 22 * scale, "ERROR", "#FF465A", 10);
            }
          }
        }
      }
    }
    renderGametesStage(g) {
      const { cx, cy, scale } = this.layout;
      drawCellMembrane(g, cx, cy, 320 * scale, 185 * scale, PALETTE.emerald, 0.35);
    }
    // ---------------------------------------------------------------------------
    // Gametes Evaluation Overlay & Game Over Overlay
    // ---------------------------------------------------------------------------
    showEvaluationOverlay(summary) {
      this.evaluationContainer.removeAll(true);
      const { w, h, topH, botH, portrait, compact } = this.layout;
      const cx = w / 2;
      const availH = h - topH - botH - 16;
      const cy = topH + availH / 2 + 8;
      const cardW = Math.min(w - 24, portrait ? 364 : 740);
      const cardH = Math.min(availH, portrait ? 480 : 410);
      const panel = this.add.graphics();
      panel.fillStyle(594478, 0.96);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      panel.lineStyle(2, summary.perfectPloidy ? PALETTE.emerald : PALETTE.amber, 0.9);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      this.evaluationContainer.add(panel);
      const titleStr = summary.perfectPloidy && summary.allUnique ? "PERFECT HAPLOID DIVERSITY!" : summary.perfectPloidy ? "4 HAPLOID GAMETES PRODUCED" : "GAMETES SEQUENCED (ANEUPLOIDY DETECTED)";
      const header = this.add.text(cx, cy - cardH / 2 + 24, titleStr, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: portrait ? "16px" : "21px",
        fontStyle: "bold",
        color: summary.perfectPloidy ? "#28F5A8" : "#FFB830"
      }).setOrigin(0.5);
      this.evaluationContainer.add(header);
      const sub = this.add.text(
        cx,
        cy - cardH / 2 + 48,
        `Haploid (n): ${summary.haploidCount}/4  \u2022  Unique: ${summary.uniqueCount}/4  \u2022  Recombinant: ${summary.recombinantCount}/4  \u2022  +${summary.roundScore} PTS`,
        {
          fontFamily: "'Space Mono', monospace",
          fontSize: portrait ? "10px" : "12px",
          color: "#C7E7FF"
        }
      ).setOrigin(0.5);
      this.evaluationContainer.add(sub);
      const chromGfx = this.add.graphics();
      this.evaluationContainer.add(chromGfx);
      const cols = portrait ? 2 : 4;
      const rows = portrait ? 2 : 1;
      const cellW = (cardW - 36) / cols;
      const cellH = portrait ? 124 : 172;
      const gridTop = cy - cardH / 2 + 70;
      summary.gametes.forEach((gamete, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const gx = cx - cardW / 2 + 18 + cellW * (col + 0.5);
        const gy = gridTop + cellH * (row + 0.5);
        const rx = Math.min(cellW * 0.44, 72);
        const ry = Math.min(cellH * 0.36, 56);
        const borderCol = gamete.ploidyStatus === "haploid" ? gamete.isUnique ? PALETTE.emerald : PALETTE.maternal : PALETTE.danger;
        drawCellMembrane(chromGfx, gx, gy - 8, rx, ry, borderCol, 0.92);
        const cCount = Math.max(1, gamete.chromatids.length);
        const cStep = Math.min(26, rx * 1.45 / cCount);
        const cStart = gx - (cCount - 1) * cStep / 2;
        gamete.chromatids.forEach((ch, ci) => {
          drawSingleChromatid(chromGfx, ch, cStart + ci * cStep, gy - 8, 9, ry * 1.28);
        });
        const statusLabel = gamete.ploidyStatus === "haploid" ? `n=${gamete.chromatids.length} ${gamete.isUnique ? "UNIQUE" : "DUP"}` : gamete.ploidyStatus === "trisomy" ? `n+1 TRISOMY` : `n-1 MONOSOMY`;
        const lbl = this.add.text(gx, gy + ry + 6, `${gamete.label}: ${statusLabel}`, {
          fontFamily: "'Space Mono', monospace",
          fontSize: portrait ? "9px" : "11px",
          fontStyle: "bold",
          color: gamete.ploidyStatus === "haploid" ? "#3CF4FF" : "#FF5A6E"
        }).setOrigin(0.5);
        this.evaluationContainer.add(lbl);
      });
      const reserveY = gridTop + cellH * rows + (portrait ? 26 : 36);
      const nextMilestone = SPECIES_MILESTONES.find((m) => !this.saveData.unlockedSpeciesIds.includes(m.id)) ?? SPECIES_MILESTONES[SPECIES_MILESTONES.length - 1];
      const milestoneBanner = summary.newlyUnlockedSpecies ? `UNLOCKED: ${summary.newlyUnlockedSpecies.name.toUpperCase()} \u2014 ${summary.newlyUnlockedSpecies.trait}!` : `RESERVE: ${this.saveData.conservationPoints} CP  \u2022  NEXT: ${nextMilestone.name} (${nextMilestone.threshold} CP)`;
      const resTxt = this.add.text(cx, reserveY, milestoneBanner, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: portrait || compact ? "12px" : "14px",
        fontStyle: "bold",
        color: summary.newlyUnlockedSpecies ? "#E4FF3D" : "#FFE066"
      }).setOrigin(0.5);
      this.evaluationContainer.add(resTxt);
      if (summary.newlyUnlockedSpecies) {
        const spImg = this.add.image(cx - cardW / 2 + 44, reserveY + 28, "species_badges", summary.newlyUnlockedSpecies.badgeFrame).setDisplaySize(46, 46);
        const spDesc = this.add.text(cx - cardW / 2 + 78, reserveY + 28, summary.newlyUnlockedSpecies.description, {
          fontFamily: "'Chakra Petch', sans-serif",
          fontSize: "12px",
          color: "#D8F3FF"
        }).setOrigin(0, 0.5);
        this.evaluationContainer.add([spImg, spDesc]);
      }
      const btnY = cy + cardH / 2 - 32;
      const btnW = 210;
      const btnH = 44;
      const nextBtn = this.add.container(cx, btnY);
      const nBg = this.add.graphics();
      nBg.fillStyle(PALETTE.emerald, 1);
      nBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
      const nLbl = this.add.text(0, 0, `NEXT SPECIMEN (#${this.round + 1})`, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#061420"
      }).setOrigin(0.5);
      nextBtn.add([nBg, nLbl]);
      nextBtn.setSize(btnW, btnH).setInteractive({ useHandCursor: true });
      nextBtn.on("pointerdown", (p) => {
        p.event?.stopPropagation();
        this.advancePhase();
      });
      this.evaluationContainer.add(nextBtn);
      this.evaluationContainer.setVisible(true);
    }
    showGameOverOverlay(reason = "Cell division halted.") {
      this.gameOverContainer.removeAll(true);
      const { w, h } = this.layout;
      const cx = w / 2;
      const cy = h / 2;
      const cardW = Math.min(w - 32, 480);
      const cardH = 290;
      const dim = this.add.rectangle(cx, cy, w, h, 263954, 0.72);
      const panel = this.add.graphics();
      panel.fillStyle(725550, 0.97);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      panel.lineStyle(2, PALETTE.danger, 0.9);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
      const header = this.add.text(cx, cy - cardH / 2 + 36, "CELL CYCLE ARRESTED", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#FF5A6E"
      }).setOrigin(0.5);
      const desc = this.add.text(cx, cy - 34, reason, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "14px",
        color: "#D6ECFF",
        align: "center",
        wordWrap: { width: cardW - 44 }
      }).setOrigin(0.5);
      const stats = this.add.text(
        cx,
        cy + 26,
        `FINAL SCORE: ${this.score}   \u2022   BEST: ${this.saveData.highScore}
SPECIMENS REACHED: #${this.round}   \u2022   RESERVE: ${this.saveData.conservationPoints} CP`,
        {
          fontFamily: "'Space Mono', monospace",
          fontSize: "12px",
          color: "#FFE066",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      const retryBtn = this.add.container(cx, cy + cardH / 2 - 44);
      const rBg = this.add.graphics();
      rBg.fillStyle(PALETTE.maternal, 1);
      rBg.fillRoundedRect(-105, -23, 210, 46, 9);
      const rLbl = this.add.text(0, 0, "RESTART LAB", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#061124"
      }).setOrigin(0.5);
      retryBtn.add([rBg, rLbl]);
      retryBtn.setSize(210, 46).setInteractive({ useHandCursor: true });
      retryBtn.on("pointerdown", (p) => {
        p.event?.stopPropagation();
        this.startNewRun();
      });
      this.gameOverContainer.add([dim, panel, header, desc, stats, retryBtn]);
      this.gameOverContainer.setVisible(true);
    }
    // ---------------------------------------------------------------------------
    // Particles & Floating Labels
    // ---------------------------------------------------------------------------
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 45 + Math.random() * 130;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color,
          size: 2.5 + Math.random() * 3.5,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8
        });
      }
      if (this.particles.length > 140) {
        this.particles.splice(0, this.particles.length - 140);
      }
    }
    spawnFloatingText(x, y, msg, color) {
      const t = this.add.text(x, y, msg, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color
      }).setOrigin(0.5).setDepth(90);
      t.setShadow(0, 2, "#040814", 4, false, true);
      this.floatingLabels.push({ text: t, vy: -34, life: 1.05, maxLife: 1.05 });
    }
    updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
      for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
        const f = this.floatingLabels[i];
        f.life -= dt;
        f.text.y += f.vy * dt;
        f.text.setAlpha(Math.max(0, f.life / f.maxLife));
        if (f.life <= 0) {
          f.text.destroy();
          this.floatingLabels.splice(i, 1);
        }
      }
    }
    renderEffects() {
      const g = this.fxGfx;
      g.clear();
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
    // ---------------------------------------------------------------------------
    // window.game Handle (Deterministic Inspection & Playtesting)
    // ---------------------------------------------------------------------------
    getStateSnapshot() {
      return {
        screen: this.screen,
        phase: this.phase,
        round: this.round,
        score: this.score,
        highScore: Math.max(this.saveData.highScore, this.score),
        viability: Math.round(this.viability),
        energy: Math.round(this.energy),
        maxEnergy: this.maxEnergy,
        heat: Number(this.heat.toFixed(1)),
        timeRemaining: Number(this.timeRemaining.toFixed(1)),
        combo: this.combo,
        rushActive: this.rushTimer > 0,
        enzymeActive: this.enzymeTimer > 0,
        nondisjunctionCount: this.nondisjunctionCount,
        pairCount: this.pairs.length,
        crossoversDone: this.crossoversDone,
        conservationPoints: this.saveData.conservationPoints,
        unlockedSpecies: [...this.saveData.unlockedSpeciesIds],
        powerUps: { ...this.powerUps },
        lives: Math.max(0, Math.ceil(this.viability / 25)),
        player: { x: Math.round(this.layout.cx), y: Math.round(this.layout.cy) }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.isPaused = true;
        },
        resume() {
          self.isPaused = false;
        },
        startLab() {
          self.startNewRun();
        },
        advancePhase() {
          self.advancePhase();
        },
        usePowerUp(type) {
          return self.usePowerUp(type);
        },
        triggerCrossover(pairIndex, locusIndex) {
          return self.triggerCrossover(pairIndex, locusIndex);
        },
        flipPair(pairIndex) {
          return self.flipPair(pairIndex);
        },
        splitPairM1(pairIndex, forceClean) {
          return self.splitPairM1(pairIndex, forceClean);
        },
        splitChromM2(cellIndex, chromIndex, forceClean) {
          return self.splitChromM2(cellIndex, chromIndex, forceClean);
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const parent = document.getElementById("game-root") ?? document.body;
    const config = {
      type: import_phaser2.default.AUTO,
      parent,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#070B1E",
      antialias: true,
      roundPixels: false,
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER,
        width: window.innerWidth,
        height: window.innerHeight
      },
      scene: [GameScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
        });
      }
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVJpWGpLRC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2dlbmV0aWNzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnQgaWYgbmVlZGVkXG4gICAgfVxuICB9XG5cbiAgY29uc3QgcGFyZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtcm9vdCcpID8/IGRvY3VtZW50LmJvZHk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudCxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MEIxRScsXG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgc2NlbmU6IFtHYW1lU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBHdWFyZCBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldmVudCkgPT4ge1xuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgU1BFQ0lFU19NSUxFU1RPTkVTLFxuICBjcmVhdGVFbXB0eURhdWdodGVyQ2VsbHMsXG4gIGNyZWF0ZUhvbW9sb2dvdXNQYWlycyxcbiAgZXZhbHVhdGVHYW1ldGVzLFxuICBwZXJmb3JtQ3Jvc3NpbmdPdmVyLFxuICByZXBhaXJNZWlvc2lzSUVycm9yLFxuICByZXBhaXJNZWlvc2lzSUlFcnJvcixcbiAgc2NyYW1ibGVMb2N1c0J5UmFkaWF0aW9uLFxuICBzZXBhcmF0ZVBhaXJNZWlvc2lzSSxcbiAgc3BsaXRDaHJvbWF0aWRNZWlvc2lzSUksXG59IGZyb20gJy4uL2dlbmV0aWNzJztcbmltcG9ydCB7XG4gIFBBTEVUVEUsXG4gIGRyYXdDZWxsTWVtYnJhbmUsXG4gIGRyYXdEYXNoZWRMaW5lLFxuICBkcmF3RHVwbGljYXRlZENocm9tb3NvbWUsXG4gIGRyYXdTaW5nbGVDaHJvbWF0aWQsXG4gIGRyYXdTcGluZGxlRmliZXIsXG59IGZyb20gJy4uL3JlbmRlcmVyJztcbmltcG9ydCB0eXBlIHtcbiAgQ29zbWljUmF5SGF6YXJkLFxuICBEYXVnaHRlckNlbGwsXG4gIEV2YWx1YXRpb25TdW1tYXJ5LFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgSG9tb2xvZ291c1BhaXIsXG4gIE1laW9zaXNQaGFzZSxcbiAgUG93ZXJVcFR5cGUsXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5Nb2RlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgY29uc2VydmF0aW9uUG9pbnRzOiAwLFxuICB1bmxvY2tlZFNwZWNpZXNJZHM6IFtdLFxuICBiZXN0Um91bmQ6IDEsXG4gIHRvdGFsR2FtZXRlc1Byb2R1Y2VkOiAwLFxufTtcblxuaW50ZXJmYWNlIEludGVyYWN0aXZlSG90c3BvdCB7XG4gIGlkOiBzdHJpbmc7XG4gIGtpbmQ6ICdjcm9zc292ZXInIHwgJ2ZsaXAnIHwgJ3NwbGl0TTEnIHwgJ3NwbGl0TTInO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIHBhaXJJbmRleDogbnVtYmVyO1xuICBsb2N1c0luZGV4PzogbnVtYmVyO1xuICBjZWxsSW5kZXg/OiBudW1iZXI7XG4gIGNocm9tSW5kZXg/OiBudW1iZXI7XG4gIGlzQ2xlYW5Ob3c/OiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdMYWJlbCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFN0YWdlTGF5b3V0IHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHBvcnRyYWl0OiBib29sZWFuO1xuICB0b3BIOiBudW1iZXI7XG4gIGJvdEg6IG51bWJlcjtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbiAgcGxheVc6IG51bWJlcjtcbiAgcGxheUg6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIFBlcnNpc3RlbnQgc2F2ZSAmIHJ1biBzdGF0ZVxuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBNZWlvc2lzUGhhc2UgPSAncHJvcGhhc2UxJztcbiAgcHJpdmF0ZSByb3VuZCA9IDE7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHZpYWJpbGl0eSA9IDEwMDtcbiAgcHJpdmF0ZSBlbmVyZ3kgPSAxMDA7XG4gIHByaXZhdGUgbWF4RW5lcmd5ID0gMTAwO1xuICBwcml2YXRlIGhlYXQgPSAzNy4wO1xuICBwcml2YXRlIHRpbWVSZW1haW5pbmcgPSA3NTtcbiAgcHJpdmF0ZSBtYXhUaW1lID0gNzU7XG4gIHByaXZhdGUgY29tYm8gPSAxO1xuICBwcml2YXRlIGNvbWJvVGltZXIgPSAwO1xuICBwcml2YXRlIHJ1c2hUaW1lciA9IDA7XG4gIHByaXZhdGUgZW56eW1lVGltZXIgPSAwO1xuICBwcml2YXRlIHJlcGFpclNoaWVsZEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIG5vbmRpc2p1bmN0aW9uQ291bnQgPSAwO1xuICBwcml2YXRlIGNyb3Nzb3ZlcnNEb25lID0gMDtcbiAgcHJpdmF0ZSBwb3dlclVwczogUmVjb3JkPFBvd2VyVXBUeXBlLCBudW1iZXI+ID0geyBlbnp5bWU6IDIsIHJlcGFpcjogMiwgYmVhY29uOiAyIH07XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBoZWxwVmlzaWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuXG4gIC8vIEdlbmV0aWNzIG1vZGVsc1xuICBwcml2YXRlIHBhaXJzOiBIb21vbG9nb3VzUGFpcltdID0gW107XG4gIHByaXZhdGUgZGF1Z2h0ZXJDZWxsczogW0RhdWdodGVyQ2VsbCwgRGF1Z2h0ZXJDZWxsXSA9IGNyZWF0ZUVtcHR5RGF1Z2h0ZXJDZWxscygpO1xuICBwcml2YXRlIGxhc3RFdmFsdWF0aW9uOiBFdmFsdWF0aW9uU3VtbWFyeSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEhhemFyZHMgKFJhZGlhdGlvbiBEcmlmdClcbiAgcHJpdmF0ZSBjb3NtaWNSYXlzOiBDb3NtaWNSYXlIYXphcmRbXSA9IFtdO1xuICBwcml2YXRlIG5leHRSYXlJZCA9IDE7XG4gIHByaXZhdGUgcmF5U3Bhd25UaW1lciA9IDMuNTtcblxuICAvLyBMYXlvdXQgJiBHcmFwaGljcyBsYXllcnNcbiAgcHJpdmF0ZSBsYXlvdXQ6IFN0YWdlTGF5b3V0ID0ge1xuICAgIHc6IDEyODAsXG4gICAgaDogNzIwLFxuICAgIGNvbXBhY3Q6IGZhbHNlLFxuICAgIHBvcnRyYWl0OiBmYWxzZSxcbiAgICB0b3BIOiA2NCxcbiAgICBib3RIOiA3NixcbiAgICBjeDogNjQwLFxuICAgIGN5OiAzNjAsXG4gICAgcGxheVc6IDEyMDAsXG4gICAgcGxheUg6IDU2MCxcbiAgICBzY2FsZTogMSxcbiAgfTtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZmllbGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2VudHJvc29tZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG5cbiAgLy8gRHluYW1pYyBwb29sZWQgdGV4dCBsYWJlbHMgZm9yIGxvY2kgJiBpbi13b3JsZCBiYWRnZXNcbiAgcHJpdmF0ZSB3b3JsZExhYmVsUG9vbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHdvcmxkTGFiZWxDb3VudCA9IDA7XG5cbiAgLy8gSW50ZXJhY3RpdmUgaG90c3BvdHMgcmVidWlsdCBlYWNoIGZyYW1lL2xheW91dFxuICBwcml2YXRlIGhvdHNwb3RzOiBJbnRlcmFjdGl2ZUhvdHNwb3RbXSA9IFtdO1xuICBwcml2YXRlIGhvdmVyZWRIb3RzcG90SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nSG90c3BvdDogSW50ZXJhY3RpdmVIb3RzcG90IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG5cbiAgLy8gUGFydGljbGVzICYgZmxvYXRpbmcgY29tYmF0L2JpbyB0ZXh0XG4gIHByaXZhdGUgcGFydGljbGVzOiBCdXJzdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ0xhYmVsczogRmxvYXRpbmdMYWJlbFtdID0gW107XG4gIHByaXZhdGUgYW5pbUNsb2NrID0gMDtcblxuICAvLyBUaXRsZSBiYWNrZ3JvdW5kIGFtYmllbnQgY2hyb21vc29tZXNcbiAgcHJpdmF0ZSB0aXRsZVBhaXJzOiBIb21vbG9nb3VzUGFpcltdID0gW107XG5cbiAgLy8gVUkgQ29udGFpbmVyc1xuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGFsZXJ0Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBldmFsdWF0aW9uQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lT3ZlckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaGVscENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gSFVEIGR5bmFtaWMgZWxlbWVudHNcbiAgcHJpdmF0ZSBodWRCZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRSb3VuZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRQaGFzZVRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgaHVkVmlhYmlsaXR5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEhlYXRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkRW5lcmd5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZENvbWJvVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFByb21wdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRNdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZE5leHRCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZE5leHRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWROZXh0QnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBvd2VyVXBCdXR0b25zOiBBcnJheTx7XG4gICAgdHlwZTogUG93ZXJVcFR5cGU7XG4gICAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICAgIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgY291bnRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGljb246IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgfT4gPSBbXTtcblxuICAvLyBBbGVydCBiYW5uZXIgc3RhdGVcbiAgcHJpdmF0ZSBhbGVydFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhbGVydFN1YlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhbGVydEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFsZXJ0VGltZXIgPSAwO1xuXG4gIC8vIEJvdW5kIHJlc2l6ZSBoYW5kbGVyIHJlZiBmb3IgY2xlYW4gc2h1dGRvd25cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaWNyb3Njb3BlX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9taWNyb3Njb3BlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2VudHJvc29tZScsICdhc3NldHMvc3ByaXRlcy9jZW50cm9zb21lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29zbWljX3JheScsICdhc3NldHMvc3ByaXRlcy9jb3NtaWNfcmF5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG93ZXJ1cF9lbnp5bWUnLCAnYXNzZXRzL3Nwcml0ZXMvcG93ZXJ1cF9lbnp5bWUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwb3dlcnVwX3JlcGFpcicsICdhc3NldHMvc3ByaXRlcy9wb3dlcnVwX3JlcGFpci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Bvd2VydXBfYmVhY29uJywgJ2Fzc2V0cy9zcHJpdGVzL3Bvd2VydXBfYmVhY29uLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnc3BlY2llc19iYWRnZXMnLCAnYXNzZXRzL3Nwcml0ZXMvc3BlY2llc19iYWRnZXNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHNpbmdsZXRvbiBzY2VuZSBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGhhc2UgPSAncHJvcGhhc2UxJztcbiAgICB0aGlzLnJvdW5kID0gMTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnZpYWJpbGl0eSA9IDEwMDtcbiAgICB0aGlzLmVuZXJneSA9IDEwMDtcbiAgICB0aGlzLmhlYXQgPSAzNy4wO1xuICAgIHRoaXMuY29tYm8gPSAxO1xuICAgIHRoaXMuY29tYm9UaW1lciA9IDA7XG4gICAgdGhpcy5ydXNoVGltZXIgPSAwO1xuICAgIHRoaXMuZW56eW1lVGltZXIgPSAwO1xuICAgIHRoaXMucmVwYWlyU2hpZWxkQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5ub25kaXNqdW5jdGlvbkNvdW50ID0gMDtcbiAgICB0aGlzLmNyb3Nzb3ZlcnNEb25lID0gMDtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5oZWxwVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ0xhYmVscyA9IFtdO1xuICAgIHRoaXMuY29zbWljUmF5cyA9IFtdO1xuICAgIHRoaXMud29ybGRMYWJlbFBvb2wgPSBbXTtcbiAgICB0aGlzLndvcmxkTGFiZWxDb3VudCA9IDA7XG4gICAgdGhpcy5ob3RzcG90cyA9IFtdO1xuICAgIHRoaXMuY2VudHJvc29tZXMgPSBbXTtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgQm9vbGVhbih3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMpO1xuXG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIEJhY2tncm91bmQgZmx1b3Jlc2NlbmNlIG1pY3Jvc2NvcGUgc3RhZ2VcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLmxheW91dC5jeCwgdGhpcy5sYXlvdXQuY3ksICdtaWNyb3Njb3BlX2JnJyk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldERlcHRoKDApO1xuXG4gICAgLy8gTWFpbiB2ZWN0b3IgZ3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy5maWVsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQwKTtcblxuICAgIC8vIENlbnRyb3NvbWUgc3ByaXRlcyAodXAgdG8gNCBmb3IgTWVpb3NpcyBJSSlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgYyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjZW50cm9zb21lJykuc2V0RGVwdGgoMTUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jZW50cm9zb21lcy5wdXNoKGMpO1xuICAgIH1cblxuICAgIC8vIExpdmUgYW5pbWF0ZWQgY2hyb21vc29tZXMgZm9yIHRpdGxlIHNjcmVlbiBiYWNrZHJvcFxuICAgIHRoaXMudGl0bGVQYWlycyA9IGNyZWF0ZUhvbW9sb2dvdXNQYWlycygyLCAxKTtcbiAgICBwZXJmb3JtQ3Jvc3NpbmdPdmVyKHRoaXMudGl0bGVQYWlyc1swXSwgMSwgMCk7XG4gICAgcGVyZm9ybUNyb3NzaW5nT3Zlcih0aGlzLnRpdGxlUGFpcnNbMV0sIDIsIDAuOTkpO1xuXG4gICAgLy8gQnVpbGQgSFVELCBUaXRsZSwgQWxlcnQsIEV2YWx1YXRpb24sIEdhbWVPdmVyLCBIZWxwIGxheWVyc1xuICAgIHRoaXMuYnVpbGRIdWQoKTtcbiAgICB0aGlzLmJ1aWxkQWxlcnRCYW5uZXIoKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVPdmVybGF5KCk7XG4gICAgdGhpcy5idWlsZEhlbHBNb2RhbCgpO1xuICAgIHRoaXMuZXZhbHVhdGlvbkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMjApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTMwKS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIElucHV0IGhhbmRsZXJzXG4gICAgdGhpcy5zZXR1cElucHV0KCk7XG5cbiAgICAvLyBMb2FkIHBlcnNpc3RlZCBjb25zZXJ2YXRpb24gcHJvZ3Jlc3NcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0IHBhc3NcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG5cbiAgICAvLyBTdWJzY3JpYmUgdG8gUGhhc2VyIFNjYWxlIHJlc2l6ZSBhbmQgY2xlYW4gdXAgb24gc2h1dGRvd25cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPignbWVpb3Npc19zYXZlX3YxJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gbG9hZGVkLmhpZ2hTY29yZSA6IDAsXG4gICAgICAgICAgY29uc2VydmF0aW9uUG9pbnRzOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmNvbnNlcnZhdGlvblBvaW50cylcbiAgICAgICAgICAgID8gbG9hZGVkLmNvbnNlcnZhdGlvblBvaW50c1xuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIGJlc3RSb3VuZDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0Um91bmQpID8gbG9hZGVkLmJlc3RSb3VuZCA6IDEsXG4gICAgICAgICAgdG90YWxHYW1ldGVzUHJvZHVjZWQ6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQudG90YWxHYW1ldGVzUHJvZHVjZWQpXG4gICAgICAgICAgICA/IGxvYWRlZC50b3RhbEdhbWV0ZXNQcm9kdWNlZFxuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIHVubG9ja2VkU3BlY2llc0lkczogQXJyYXkuaXNBcnJheShsb2FkZWQudW5sb2NrZWRTcGVjaWVzSWRzKVxuICAgICAgICAgICAgPyBsb2FkZWQudW5sb2NrZWRTcGVjaWVzSWRzXG4gICAgICAgICAgICA6IFtdLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHN0b3JhZ2UgZXJyb3JzIGluIHJlc3RyaWN0ZWQgZW52aXJvbm1lbnRzXG4gICAgfVxuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIG1laW9zaXNfc2F2ZV92MToge1xuICAgICAgICAgIC4uLnRoaXMuc2F2ZURhdGEsXG4gICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICAgICAgYmVzdFJvdW5kOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RSb3VuZCwgdGhpcy5yb3VuZCksXG4gICAgICAgIH0sXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucmVidWlsZFRpdGxlQ29udGVudCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFByb2dyZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdFJvdW5kID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0Um91bmQsIHRoaXMucm91bmQpO1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdtZWlvc2lzX3NhdmVfdjEnLCB0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICBjb25zdCBzYWZlSCA9IE1hdGgubWF4KDMyMCwgaCk7XG4gICAgY29uc3QgcG9ydHJhaXQgPSBzYWZlSCA+IHNhZmVXICogMS4wNTtcbiAgICBjb25zdCBjb21wYWN0ID0gc2FmZVcgPCA5MDAgfHwgc2FmZUggPCA0ODA7XG4gICAgY29uc3QgdG9wSCA9IHNhZmVIIDwgNDQwID8gNTIgOiBwb3J0cmFpdCA/IDc4IDogNjQ7XG4gICAgY29uc3QgYm90SCA9IHNhZmVIIDwgNDQwID8gNjAgOiBwb3J0cmFpdCA/IDkyIDogNzY7XG4gICAgY29uc3QgcGxheVcgPSBzYWZlVyAtIDI0O1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMTgwLCBzYWZlSCAtIHRvcEggLSBib3RIIC0gMTIpO1xuICAgIGNvbnN0IHNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4ocGxheVcgLyA3ODAsIHBsYXlIIC8gNDQwKSwgMC40OCwgMS4yKTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgdzogc2FmZVcsXG4gICAgICBoOiBzYWZlSCxcbiAgICAgIGNvbXBhY3QsXG4gICAgICBwb3J0cmFpdCxcbiAgICAgIHRvcEgsXG4gICAgICBib3RILFxuICAgICAgY3g6IHNhZmVXIC8gMixcbiAgICAgIGN5OiB0b3BIICsgcGxheUggLyAyICsgNixcbiAgICAgIHBsYXlXLFxuICAgICAgcGxheUgsXG4gICAgICBzY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHcsIGgsIGN4LCBjeSB9ID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBtaWNyb3Njb3BlIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRIdWQoKTtcbiAgICB0aGlzLmxheW91dEFsZXJ0QmFubmVyKCk7XG4gICAgdGhpcy5yZWJ1aWxkVGl0bGVDb250ZW50KCk7XG4gICAgdGhpcy5yZWJ1aWxkSGVscENvbnRlbnQoKTtcblxuICAgIGlmICh0aGlzLmV2YWx1YXRpb25Db250YWluZXIudmlzaWJsZSAmJiB0aGlzLmxhc3RFdmFsdWF0aW9uKSB7XG4gICAgICB0aGlzLnNob3dFdmFsdWF0aW9uT3ZlcmxheSh0aGlzLmxhc3RFdmFsdWF0aW9uKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZ2FtZU92ZXJDb250YWluZXIudmlzaWJsZSkge1xuICAgICAgdGhpcy5zaG93R2FtZU92ZXJPdmVybGF5KCk7XG4gICAgfVxuXG4gICAgLy8gS2VlcCBwbGF5ZmllbGQgY2VudGVyZWRcbiAgICB2b2lkIGN4O1xuICAgIHZvaWQgY3k7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gSFVEIENvbnN0cnVjdGlvbiAmIExheW91dFxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuICBwcml2YXRlIGJ1aWxkSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmh1ZEJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5odWRCZ0dmeCk7XG5cbiAgICBjb25zdCBmb250VGl0bGUgPSBcIidDaGFrcmEgUGV0Y2gnLCBzYW5zLXNlcmlmXCI7XG4gICAgY29uc3QgZm9udE1vbm8gPSBcIidTcGFjZSBNb25vJywgbW9ub3NwYWNlXCI7XG5cbiAgICB0aGlzLmh1ZFJvdW5kVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NQRUNJTUVOICMxJywge1xuICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IFBBTEVUVEUudGV4dEN5YW4sXG4gICAgfSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMuaHVkUm91bmRUZXh0KTtcblxuICAgIGNvbnN0IHBoYXNlTmFtZXMgPSBbJzEuIFBST1BIQVNFIEknLCAnMi4gTUVJT1NJUyBJJywgJzMuIE1FSU9TSVMgSUknLCAnNC4gR0FNRVRFUyddO1xuICAgIHRoaXMuaHVkUGhhc2VUZXh0cyA9IHBoYXNlTmFtZXMubWFwKChsYWJlbCkgPT4ge1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNkM4QkIyJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5odWRDb250YWluZXIuYWRkKHQpO1xuICAgICAgcmV0dXJuIHQ7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZFZpYWJpbGl0eVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdWSUFCSUxJVFkgMTAwJScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMjhGNUE4JyxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZEhlYXRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMzcuMFx1MDBCMEMgIDc1cycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjRkZCODMwJyxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZEVuZXJneVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFTkVSR1kgMTAwJScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjM0NGNEZGJyxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI0U4RjdGRicsXG4gICAgfSk7XG4gICAgdGhpcy5odWRDb21ib1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdDT01CTyB4MScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRUaXRsZSxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI0ZGRTA2NicsXG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5odWRWaWFiaWxpdHlUZXh0LFxuICAgICAgdGhpcy5odWRIZWF0VGV4dCxcbiAgICAgIHRoaXMuaHVkRW5lcmd5VGV4dCxcbiAgICAgIHRoaXMuaHVkU2NvcmVUZXh0LFxuICAgICAgdGhpcy5odWRDb21ib1RleHQsXG4gICAgXSk7XG5cbiAgICAvLyBNdXRlICYgSGVscCBjb21wYWN0IGljb24gYnV0dG9ucyBpbiB0b3AtcmlnaHRcbiAgICB0aGlzLmh1ZE11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGZvbnRUaXRsZSxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzg4QjRENicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxMDFENDcnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHAuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB2b2lkIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICAgIGNvbnN0IG11dGVkID0gbGFiQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmh1ZE11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnTVVURUQnIDogJ1NGWCBPTicpO1xuICAgICAgICB0aGlzLmh1ZE11dGVCdG5UZXh0LnNldENvbG9yKG11dGVkID8gJyNGRjZCOEEnIDogJyM4OEI0RDYnKTtcbiAgICAgIH0pO1xuXG4gICAgY29uc3QgaGVscEJ0biA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnPycsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjM0NGNEZGJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzEwMUQ0NycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0TmFtZSgnaGVscEJ0bicpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHAuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBsYWJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy50b2dnbGVIZWxwKCk7XG4gICAgICB9KTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbdGhpcy5odWRNdXRlQnRuVGV4dCwgaGVscEJ0bl0pO1xuXG4gICAgLy8gQm90dG9tIHByb21wdCB0ZXh0XG4gICAgdGhpcy5odWRQcm9tcHRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnI0M3RTdGRicsXG4gICAgfSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMuaHVkUHJvbXB0VGV4dCk7XG5cbiAgICAvLyAzIFBvd2VyLXVwIGJ1dHRvbnNcbiAgICBjb25zdCBkZWZzOiBBcnJheTx7IHR5cGU6IFBvd2VyVXBUeXBlOyBrZXk6IHN0cmluZzsgbGFiZWw6IHN0cmluZzsgaG90a2V5OiBzdHJpbmcgfT4gPSBbXG4gICAgICB7IHR5cGU6ICdlbnp5bWUnLCBrZXk6ICdwb3dlcnVwX2VuenltZScsIGxhYmVsOiAnRU5aWU1FJywgaG90a2V5OiAnMScgfSxcbiAgICAgIHsgdHlwZTogJ3JlcGFpcicsIGtleTogJ3Bvd2VydXBfcmVwYWlyJywgbGFiZWw6ICdSRVBBSVInLCBob3RrZXk6ICcyJyB9LFxuICAgICAgeyB0eXBlOiAnYmVhY29uJywga2V5OiAncG93ZXJ1cF9iZWFjb24nLCBsYWJlbDogJ1NQTElDRScsIGhvdGtleTogJzMnIH0sXG4gICAgXTtcblxuICAgIHRoaXMucG93ZXJVcEJ1dHRvbnMgPSBkZWZzLm1hcCgoZGVmKSA9PiB7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGRlZi5rZXkpLnNldERpc3BsYXlTaXplKDM0LCAzNCk7XG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBkZWYubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBmb250VGl0bGUsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNEOEYzRkYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBjb25zdCBjb3VudFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAneDInLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkUwNjYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBjLmFkZChbYmcsIGljb24sIGxhYmVsVGV4dCwgY291bnRUZXh0XSk7XG4gICAgICBjLnNldFNpemUoMTE2LCA0Nik7XG4gICAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGMub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHAuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLnVzZVBvd2VyVXAoZGVmLnR5cGUpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoYyk7XG4gICAgICByZXR1cm4geyB0eXBlOiBkZWYudHlwZSwgY29udGFpbmVyOiBjLCBiZywgY291bnRUZXh0LCBsYWJlbFRleHQsIGljb24gfTtcbiAgICB9KTtcblxuICAgIC8vIFByaW1hcnkgUGhhc2UgQ1RBIGJ1dHRvbiAoYm90dG9tLXJpZ2h0KVxuICAgIHRoaXMuaHVkTmV4dEJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmh1ZE5leHRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWROZXh0QnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTUVJT1NJUyBJIFx1MjE5MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogZm9udFRpdGxlLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDcxMTI0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5odWROZXh0QnRuQ29udGFpbmVyLmFkZChbdGhpcy5odWROZXh0QnRuQmcsIHRoaXMuaHVkTmV4dEJ0blRleHRdKTtcbiAgICB0aGlzLmh1ZE5leHRCdG5Db250YWluZXIuc2V0U2l6ZSgxNjQsIDQ2KTtcbiAgICB0aGlzLmh1ZE5leHRCdG5Db250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuaHVkTmV4dEJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHAuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5hZHZhbmNlUGhhc2UoKTtcbiAgICB9KTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5odWROZXh0QnRuQ29udGFpbmVyKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0SHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCwgdG9wSCwgYm90SCwgY29tcGFjdCwgcG9ydHJhaXQgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGcgPSB0aGlzLmh1ZEJnR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFRvcCBiYXIgYmFja2luZyBwbGF0ZVxuICAgIGcuZmlsbFN0eWxlKFBBTEVUVEUucGFuZWxCZywgMC44OCk7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB3LCB0b3BIKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIFBBTEVUVEUucGFuZWxCb3JkZXIsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4oMCwgdG9wSCwgdywgdG9wSCk7XG5cbiAgICAvLyBCb3R0b20gZG9jayBiYWNraW5nIHBsYXRlXG4gICAgY29uc3QgYm90WSA9IGggLSBib3RIO1xuICAgIGcuZmlsbFN0eWxlKFBBTEVUVEUucGFuZWxCZywgMC44OCk7XG4gICAgZy5maWxsUmVjdCgwLCBib3RZLCB3LCBib3RIKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIFBBTEVUVEUucGFuZWxCb3JkZXIsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4oMCwgYm90WSwgdywgYm90WSk7XG5cbiAgICAvLyBUb3AtbGVmdCBzYWZlIGluc2V0IChsZWF2ZSAxNnB4IG1hcmdpbjsgZXh0cmEgYnJlYXRoaW5nIHJvb20gb24gc21hbGwgc2NyZWVucylcbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDE0IDogMjA7XG4gICAgY29uc3Qgcm93MVkgPSBwb3J0cmFpdCA/IDEwIDogODtcbiAgICBjb25zdCByb3cyWSA9IHBvcnRyYWl0ID8gMzggOiB0b3BIIC0gMjI7XG5cbiAgICB0aGlzLmh1ZFJvdW5kVGV4dC5zZXRQb3NpdGlvbihwYWRYLCByb3cxWSk7XG5cbiAgICAvLyBQaGFzZSBzdGVwcGVyIGNoaXBzXG4gICAgY29uc3QgcGhhc2VTdGVwVyA9IHBvcnRyYWl0ID8gKHcgLSBwYWRYICogMikgLyA0IDogY29tcGFjdCA/IDY0IDogMTEyO1xuICAgIHRoaXMuaHVkUGhhc2VUZXh0cy5mb3JFYWNoKCh0eHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc2hvcnRMYWJlbHMgPSBbJ1BSTyBJJywgJ01FSU8gSScsICdNRUlPIElJJywgJ0dBTSddO1xuICAgICAgY29uc3QgZnVsbExhYmVscyA9IFsnMS4gUFJPUEhBU0UgSScsICcyLiBNRUlPU0lTIEknLCAnMy4gTUVJT1NJUyBJSScsICc0LiBHQU1FVEVTJ107XG4gICAgICB0eHQuc2V0VGV4dChjb21wYWN0IHx8IHBvcnRyYWl0ID8gc2hvcnRMYWJlbHNbaWR4XSA6IGZ1bGxMYWJlbHNbaWR4XSk7XG4gICAgICB0eHQuc2V0Rm9udFNpemUoY29tcGFjdCB8fCBwb3J0cmFpdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgICB0eHQuc2V0UG9zaXRpb24ocGFkWCArIGlkeCAqIHBoYXNlU3RlcFcsIHJvdzJZKTtcbiAgICB9KTtcblxuICAgIC8vIFRlbGVtZXRyeSBnYXVnZXMgKGNlbnRlci1yaWdodClcbiAgICBjb25zdCBoZWxwQnRuID0gdGhpcy5odWRDb250YWluZXIuZ2V0QnlOYW1lKCdoZWxwQnRuJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsO1xuICAgIGNvbnN0IHJpZ2h0RWRnZSA9IHcgLSBwYWRYO1xuICAgIGlmIChoZWxwQnRuKSB7XG4gICAgICBoZWxwQnRuLnNldFBvc2l0aW9uKHJpZ2h0RWRnZSAtIGhlbHBCdG4ud2lkdGgsIHJvdzFZKTtcbiAgICB9XG4gICAgY29uc3QgbXV0ZVggPSByaWdodEVkZ2UgLSAoaGVscEJ0biA/IGhlbHBCdG4ud2lkdGggKyA4IDogMCkgLSB0aGlzLmh1ZE11dGVCdG5UZXh0LndpZHRoO1xuICAgIHRoaXMuaHVkTXV0ZUJ0blRleHQuc2V0UG9zaXRpb24obXV0ZVgsIHJvdzFZKTtcblxuICAgIGlmIChwb3J0cmFpdCkge1xuICAgICAgdGhpcy5odWRTY29yZVRleHQuc2V0UG9zaXRpb24odyAqIDAuNDQsIHJvdzFZKTtcbiAgICAgIHRoaXMuaHVkQ29tYm9UZXh0LnNldFBvc2l0aW9uKHcgKiAwLjQ0LCByb3cxWSArIDE2KTtcbiAgICAgIHRoaXMuaHVkVmlhYmlsaXR5VGV4dC5zZXRQb3NpdGlvbihwYWRYLCB0b3BIIC0gMTgpLnNldEZvbnRTaXplKCcxMXB4Jyk7XG4gICAgICB0aGlzLmh1ZEhlYXRUZXh0LnNldFBvc2l0aW9uKHcgKiAwLjM3LCB0b3BIIC0gMTgpLnNldEZvbnRTaXplKCcxMXB4Jyk7XG4gICAgICB0aGlzLmh1ZEVuZXJneVRleHQuc2V0UG9zaXRpb24odyAqIDAuNjksIHRvcEggLSAxOCkuc2V0Rm9udFNpemUoJzExcHgnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc3RhdHNDZW50ZXJYID0gY29tcGFjdCA/IHcgKiAwLjU2IDogdyAqIDAuNTI7XG4gICAgICB0aGlzLmh1ZFZpYWJpbGl0eVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4Jyk7XG4gICAgICB0aGlzLmh1ZEhlYXRUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpO1xuICAgICAgdGhpcy5odWRFbmVyZ3lUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpO1xuICAgICAgdGhpcy5odWRTY29yZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNHB4Jyk7XG5cbiAgICAgIHRoaXMuaHVkVmlhYmlsaXR5VGV4dC5zZXRQb3NpdGlvbihzdGF0c0NlbnRlclggLSAoY29tcGFjdCA/IDE0OCA6IDE4NSksIHJvdzFZICsgMik7XG4gICAgICB0aGlzLmh1ZEhlYXRUZXh0LnNldFBvc2l0aW9uKHN0YXRzQ2VudGVyWCAtIChjb21wYWN0ID8gMjIgOiAxOCksIHJvdzFZICsgMik7XG4gICAgICB0aGlzLmh1ZEVuZXJneVRleHQuc2V0UG9zaXRpb24oc3RhdHNDZW50ZXJYICsgKGNvbXBhY3QgPyA5NiA6IDEzOCksIHJvdzFZICsgMik7XG5cbiAgICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFBvc2l0aW9uKHN0YXRzQ2VudGVyWCAtIChjb21wYWN0ID8gMTQ4IDogMTg1KSwgcm93MlkpO1xuICAgICAgdGhpcy5odWRDb21ib1RleHQuc2V0UG9zaXRpb24oc3RhdHNDZW50ZXJYIC0gKGNvbXBhY3QgPyAyMiA6IDE4KSwgcm93MlkpO1xuICAgIH1cblxuICAgIC8vIEJvdHRvbSBEb2NrOiBQb3dlci11cHMgKyBQcm9tcHQgKyBOZXh0IENUQVxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0IHx8IHBvcnRyYWl0ID8gOTIgOiAxMTQ7XG4gICAgY29uc3QgYnRuSCA9IDQ0O1xuICAgIGNvbnN0IGJ0bkdhcCA9IGNvbXBhY3QgfHwgcG9ydHJhaXQgPyA4IDogMTI7XG5cbiAgICBpZiAocG9ydHJhaXQpIHtcbiAgICAgIC8vIFByb21wdCBvbiB0b3Agcm93IG9mIGJvdHRvbSBkb2NrLCBidXR0b25zIG9uIGJvdHRvbSByb3dcbiAgICAgIHRoaXMuaHVkUHJvbXB0VGV4dFxuICAgICAgICAuc2V0Rm9udFNpemUoJzEycHgnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgICAgLnNldFdvcmRXcmFwV2lkdGgodyAtIHBhZFggKiAyKVxuICAgICAgICAuc2V0UG9zaXRpb24odyAvIDIsIGJvdFkgKyA2KTtcblxuICAgICAgY29uc3Qgc3RhcnRYID0gcGFkWCArIGJ0blcgLyAyO1xuICAgICAgY29uc3QgcFkgPSBib3RZICsgYm90SCAtIDI4O1xuICAgICAgdGhpcy5wb3dlclVwQnV0dG9ucy5mb3JFYWNoKChidG4sIGkpID0+IHtcbiAgICAgICAgYnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzdGFydFggKyBpICogKGJ0blcgKyBidG5HYXApLCBwWSk7XG4gICAgICAgIGJ0bi5jb250YWluZXIuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICAgICAgYnRuLmljb24uc2V0UG9zaXRpb24oLWJ0blcgLyAyICsgMjAsIDApLnNldERpc3BsYXlTaXplKDI4LCAyOCk7XG4gICAgICAgIGJ0bi5sYWJlbFRleHQuc2V0UG9zaXRpb24oLWJ0blcgLyAyICsgMzgsIC03KS5zZXRGb250U2l6ZSgnMTBweCcpO1xuICAgICAgICBidG4uY291bnRUZXh0LnNldFBvc2l0aW9uKC1idG5XIC8gMiArIDM4LCA4KS5zZXRGb250U2l6ZSgnMTFweCcpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGN0YVcgPSBNYXRoLm1heCg5NiwgdyAtIHBhZFggKiAyIC0gMyAqIChidG5XICsgYnRuR2FwKSk7XG4gICAgICB0aGlzLmh1ZE5leHRCdG5Db250YWluZXIuc2V0UG9zaXRpb24odyAtIHBhZFggLSBjdGFXIC8gMiwgcFkpO1xuICAgICAgdGhpcy5odWROZXh0QnRuQ29udGFpbmVyLnNldFNpemUoY3RhVywgYnRuSCk7XG4gICAgICB0aGlzLmh1ZE5leHRCdG5UZXh0LnNldEZvbnRTaXplKCcxMnB4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGRvY2tNaWRZID0gYm90WSArIGJvdEggLyAyO1xuICAgICAgY29uc3QgdG90YWxQb3dlclcgPSAzICogYnRuVyArIDIgKiBidG5HYXA7XG4gICAgICBjb25zdCBjdGFXID0gY29tcGFjdCA/IDEyOCA6IDE2NDtcbiAgICAgIGNvbnN0IHBvd2VyU3RhcnRYID0gdyAtIHBhZFggLSBjdGFXIC0gMTQgLSB0b3RhbFBvd2VyVyArIGJ0blcgLyAyO1xuICAgICAgY29uc3QgcHJvbXB0TWF4VyA9IE1hdGgubWF4KDEyMCwgcG93ZXJTdGFydFggLSBidG5XIC8gMiAtIHBhZFggLSAxNCk7XG5cbiAgICAgIHRoaXMuaHVkUHJvbXB0VGV4dFxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKHByb21wdE1heFcpXG4gICAgICAgIC5zZXRQb3NpdGlvbihwYWRYLCBkb2NrTWlkWSk7XG5cbiAgICAgIHRoaXMucG93ZXJVcEJ1dHRvbnMuZm9yRWFjaCgoYnRuLCBpKSA9PiB7XG4gICAgICAgIGJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24ocG93ZXJTdGFydFggKyBpICogKGJ0blcgKyBidG5HYXApLCBkb2NrTWlkWSk7XG4gICAgICAgIGJ0bi5jb250YWluZXIuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICAgICAgYnRuLmljb24uc2V0UG9zaXRpb24oLWJ0blcgLyAyICsgMjIsIDApLnNldERpc3BsYXlTaXplKDMyLCAzMik7XG4gICAgICAgIGJ0bi5sYWJlbFRleHQuc2V0UG9zaXRpb24oLWJ0blcgLyAyICsgNDIsIC04KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcbiAgICAgICAgYnRuLmNvdW50VGV4dC5zZXRQb3NpdGlvbigtYnRuVyAvIDIgKyA0MiwgOCkuc2V0Rm9udFNpemUoJzEycHgnKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmh1ZE5leHRCdG5Db250YWluZXIuc2V0UG9zaXRpb24odyAtIHBhZFggLSBjdGFXIC8gMiwgZG9ja01pZFkpO1xuICAgICAgdGhpcy5odWROZXh0QnRuQ29udGFpbmVyLnNldFNpemUoY3RhVywgYnRuSCk7XG4gICAgICB0aGlzLmh1ZE5leHRCdG5UZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZFZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgcGhhc2VPcmRlcjogTWVpb3Npc1BoYXNlW10gPSBbJ3Byb3BoYXNlMScsICdtZWlvc2lzMScsICdtZWlvc2lzMicsICdnYW1ldGVzJ107XG4gICAgY29uc3QgYWN0aXZlSWR4ID0gcGhhc2VPcmRlci5pbmRleE9mKHRoaXMucGhhc2UpO1xuXG4gICAgdGhpcy5odWRSb3VuZFRleHQuc2V0VGV4dChcbiAgICAgIGBTUEVDSU1FTiAjJHt0aGlzLnJvdW5kfSAgKCR7dGhpcy5wYWlycy5sZW5ndGh9blx1MjE5Mm4pYFxuICAgICk7XG5cbiAgICB0aGlzLmh1ZFBoYXNlVGV4dHMuZm9yRWFjaCgodCwgaWR4KSA9PiB7XG4gICAgICBpZiAoaWR4ID09PSBhY3RpdmVJZHgpIHtcbiAgICAgICAgdC5zZXRDb2xvcignIzNDRjRGRicpO1xuICAgICAgfSBlbHNlIGlmIChpZHggPCBhY3RpdmVJZHgpIHtcbiAgICAgICAgdC5zZXRDb2xvcignIzI4RjVBOCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdC5zZXRDb2xvcignIzVDNzhBMCcpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3QgdmlhYiA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQodGhpcy52aWFiaWxpdHkpKTtcbiAgICB0aGlzLmh1ZFZpYWJpbGl0eVRleHQuc2V0VGV4dChgVklBQiAke3ZpYWJ9JWApO1xuICAgIHRoaXMuaHVkVmlhYmlsaXR5VGV4dC5zZXRDb2xvcihcbiAgICAgIHZpYWIgPj0gNzAgPyAnIzI4RjVBOCcgOiB2aWFiID49IDQwID8gJyNGRkI4MzAnIDogJyNGRjQ2NUEnXG4gICAgKTtcblxuICAgIGNvbnN0IHRTZWMgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKSk7XG4gICAgdGhpcy5odWRIZWF0VGV4dC5zZXRUZXh0KGAke3RoaXMuaGVhdC50b0ZpeGVkKDEpfVx1MDBCMEMgICR7dFNlY31zYCk7XG4gICAgdGhpcy5odWRIZWF0VGV4dC5zZXRDb2xvcihcbiAgICAgIHRoaXMuZW56eW1lVGltZXIgPiAwID8gJyMyOEY1QTgnIDogdGhpcy5oZWF0ID49IDQwLjUgPyAnI0ZGNDY1QScgOiAnI0ZGQjgzMCdcbiAgICApO1xuXG4gICAgY29uc3QgZW5nID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLmVuZXJneSkpO1xuICAgIHRoaXMuaHVkRW5lcmd5VGV4dC5zZXRUZXh0KGBFTlJHICR7ZW5nfSVgKTtcbiAgICB0aGlzLmh1ZEVuZXJneVRleHQuc2V0Q29sb3IoZW5nID49IDQ1ID8gJyMzQ0Y0RkYnIDogJyNGRjZCOEEnKTtcblxuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICBpZiAodGhpcy5ydXNoVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmh1ZENvbWJvVGV4dC5zZXRUZXh0KGBSVVNIIHgke3RoaXMuY29tYm99IWApO1xuICAgICAgdGhpcy5odWRDb21ib1RleHQuc2V0Q29sb3IoJyNFNEZGM0QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRDb21ib1RleHQuc2V0VGV4dChgQ09NQk8geCR7dGhpcy5jb21ib31gKTtcbiAgICAgIHRoaXMuaHVkQ29tYm9UZXh0LnNldENvbG9yKHRoaXMuY29tYm8gPj0gMyA/ICcjRkZFMDY2JyA6ICcjODhCNEQ2Jyk7XG4gICAgfVxuXG4gICAgLy8gUG93ZXItdXAgYnV0dG9uc1xuICAgIHRoaXMucG93ZXJVcEJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBjb3VudCA9IHRoaXMucG93ZXJVcHNbYnRuLnR5cGVdO1xuICAgICAgY29uc3QgdyA9IGJ0bi5jb250YWluZXIud2lkdGg7XG4gICAgICBjb25zdCBoID0gYnRuLmNvbnRhaW5lci5oZWlnaHQ7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9XG4gICAgICAgIChidG4udHlwZSA9PT0gJ2VuenltZScgJiYgdGhpcy5lbnp5bWVUaW1lciA+IDApIHx8XG4gICAgICAgIChidG4udHlwZSA9PT0gJ3JlcGFpcicgJiYgdGhpcy5yZXBhaXJTaGllbGRBY3RpdmUpO1xuXG4gICAgICBidG4uY291bnRUZXh0LnNldFRleHQoaXNBY3RpdmUgPyAnQUNUSVZFJyA6IGB4JHtjb3VudH1gKTtcbiAgICAgIGJ0bi5jb3VudFRleHQuc2V0Q29sb3IoaXNBY3RpdmUgPyAnIzI4RjVBOCcgOiBjb3VudCA+IDAgPyAnI0ZGRTA2NicgOiAnIzVBNkU4QycpO1xuICAgICAgYnRuLmljb24uc2V0QWxwaGEoY291bnQgPiAwIHx8IGlzQWN0aXZlID8gMSA6IDAuMzUpO1xuICAgICAgYnRuLmxhYmVsVGV4dC5zZXRBbHBoYShjb3VudCA+IDAgfHwgaXNBY3RpdmUgPyAxIDogMC40NSk7XG5cbiAgICAgIGJ0bi5iZy5jbGVhcigpO1xuICAgICAgYnRuLmJnLmZpbGxTdHlsZShpc0FjdGl2ZSA/IDB4MTAzYTNmIDogMHgxMDFjNDIsIDAuOTUpO1xuICAgICAgYnRuLmJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgICBidG4uYmcubGluZVN0eWxlKFxuICAgICAgICBpc0FjdGl2ZSA/IDIgOiAxLjUsXG4gICAgICAgIGlzQWN0aXZlID8gUEFMRVRURS5lbWVyYWxkIDogY291bnQgPiAwID8gMHgyZTZiYTggOiAweDFjMmI0YSxcbiAgICAgICAgMC45NVxuICAgICAgKTtcbiAgICAgIGJ0bi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IENUQSB2aXNpYmlsaXR5ICYgY29weVxuICAgIGNvbnN0IGN0YVcgPSB0aGlzLmh1ZE5leHRCdG5Db250YWluZXIud2lkdGg7XG4gICAgY29uc3QgY3RhSCA9IHRoaXMuaHVkTmV4dEJ0bkNvbnRhaW5lci5oZWlnaHQ7XG4gICAgbGV0IGN0YUVuYWJsZWQgPSBmYWxzZTtcbiAgICBsZXQgY3RhTGFiZWwgPSAnTUVJT1NJUyBJIFx1MjE5Mic7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3Byb3BoYXNlMScpIHtcbiAgICAgIGN0YUVuYWJsZWQgPSB0aGlzLmNyb3Nzb3ZlcnNEb25lID49IDE7XG4gICAgICBjdGFMYWJlbCA9IHRoaXMuY3Jvc3NvdmVyc0RvbmUgPj0gMSA/ICdNRUlPU0lTIEkgXHUyMTkyJyA6ICdTV0FQIDErIExPQ0knO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ21laW9zaXMxJykge1xuICAgICAgY29uc3QgYWxsU2VwID0gdGhpcy5wYWlycy5ldmVyeSgocCkgPT4gcC5zZXBhcmF0ZWQpO1xuICAgICAgY3RhRW5hYmxlZCA9IGFsbFNlcDtcbiAgICAgIGN0YUxhYmVsID0gYWxsU2VwID8gJ01FSU9TSVMgSUkgXHUyMTkyJyA6ICdTUExJVCBQQUlSUyc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbWVpb3NpczInKSB7XG4gICAgICBjb25zdCBhbGxTcGxpdCA9IHRoaXMuZGF1Z2h0ZXJDZWxscy5ldmVyeSgoYykgPT4gYy5jaHJvbW9zb21lcy5ldmVyeSgoY2gpID0+IGNoLnNwbGl0SW5NMikpO1xuICAgICAgY3RhRW5hYmxlZCA9IGFsbFNwbGl0O1xuICAgICAgY3RhTGFiZWwgPSBhbGxTcGxpdCA/ICdFVkFMVUFURSBcdTIxOTInIDogJ1NQTElUIFNJU1RFUlMnO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdGFFbmFibGVkID0gdHJ1ZTtcbiAgICAgIGN0YUxhYmVsID0gJ05FWFQgTEFCIFx1MjE5Mic7XG4gICAgfVxuXG4gICAgdGhpcy5odWROZXh0QnRuVGV4dC5zZXRUZXh0KGN0YUxhYmVsKTtcbiAgICB0aGlzLmh1ZE5leHRCdG5UZXh0LnNldENvbG9yKGN0YUVuYWJsZWQgPyAnIzA3MTEyNCcgOiAnIzZBODNBOCcpO1xuICAgIHRoaXMuaHVkTmV4dEJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWROZXh0QnRuQmcuZmlsbFN0eWxlKGN0YUVuYWJsZWQgPyBQQUxFVFRFLm1hdGVybmFsIDogMHgxNDIyNGEsIDAuOTUpO1xuICAgIHRoaXMuaHVkTmV4dEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtY3RhVyAvIDIsIC1jdGFIIC8gMiwgY3RhVywgY3RhSCwgOSk7XG4gICAgdGhpcy5odWROZXh0QnRuQmcubGluZVN0eWxlKDEuNSwgY3RhRW5hYmxlZCA/IDB4ZmZmZmZmIDogMHgyODQwNmUsIDAuOCk7XG4gICAgdGhpcy5odWROZXh0QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWN0YVcgLyAyLCAtY3RhSCAvIDIsIGN0YVcsIGN0YUgsIDkpO1xuXG4gICAgLy8gQ29udGV4dHVhbCBhY3Rpb24gcHJvbXB0IChkZXZpY2UtYXdhcmUpXG4gICAgY29uc3QgdmVyYiA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyID8gJ1RhcC9kcmFnJyA6ICdDbGljay9kcmFnJztcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3Byb3BoYXNlMScpIHtcbiAgICAgIHRoaXMuaHVkUHJvbXB0VGV4dC5zZXRUZXh0KFxuICAgICAgICBgJHt2ZXJifSBnbG93aW5nIGJyaWRnZSBiYW5kcyB0byBzd2FwIGFsbGVsZXMgKENyb3NzaW5nIE92ZXIpLiBUYXAgY29zbWljIHJheXMgdG8gemFwIWBcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbWVpb3NpczEnKSB7XG4gICAgICB0aGlzLmh1ZFByb21wdFRleHQuc2V0VGV4dChcbiAgICAgICAgYEZMSVAgcGFpcnMgZm9yIEluZGVwZW5kZW50IEFzc29ydG1lbnQsIHRoZW4gU1BMSVQgb24gdGhlIGdyZWVuIHJpbmchYFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMicpIHtcbiAgICAgIHRoaXMuaHVkUHJvbXB0VGV4dC5zZXRUZXh0KFxuICAgICAgICBgJHt2ZXJifSBlYWNoIGNocm9tb3NvbWUncyBncmVlbiByaW5nIHRvIHNwbGl0IHNpc3RlciBjaHJvbWF0aWRzIGludG8gNCBoYXBsb2lkIChuKSBnYW1ldGVzLmBcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkUHJvbXB0VGV4dC5zZXRUZXh0KCdGb3VyIGdhbWV0ZXMgc2VxdWVuY2VkISBSZXZpZXcgZ2VuZXRpYyB1bmlxdWVuZXNzICYgcGxvaWR5LicpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBBbGVydCBCYW5uZXIgKE5vbmRpc2p1bmN0aW9uIC8gTXV0YXRpb24gLyBSdXNoKVxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuICBwcml2YXRlIGJ1aWxkQWxlcnRCYW5uZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hbGVydENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg5NSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5hbGVydEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmFsZXJ0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtOCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgc2Fucy1zZXJpZlwiLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZGRkZGJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5hbGVydFN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTIsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjRkZFNkVDJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5hbGVydENvbnRhaW5lci5hZGQoW3RoaXMuYWxlcnRCZywgdGhpcy5hbGVydFRleHQsIHRoaXMuYWxlcnRTdWJUZXh0XSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEFsZXJ0QmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuYWxlcnRDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQudyAvIDIsIHRoaXMubGF5b3V0LnRvcEggKyAzNCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dCYW5uZXIodGl0bGU6IHN0cmluZywgc3VidGl0bGU6IHN0cmluZywgY29sb3I6IG51bWJlciwgZHVyYXRpb24gPSAyLjYpOiB2b2lkIHtcbiAgICB0aGlzLmFsZXJ0VGV4dC5zZXRUZXh0KHRpdGxlKTtcbiAgICB0aGlzLmFsZXJ0U3ViVGV4dC5zZXRUZXh0KHN1YnRpdGxlKTtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHRoaXMubGF5b3V0LncgLSAzMiwgTWF0aC5tYXgoMzIwLCBNYXRoLm1heCh0aGlzLmFsZXJ0VGV4dC53aWR0aCwgdGhpcy5hbGVydFN1YlRleHQud2lkdGgpICsgNDQpKTtcbiAgICBjb25zdCBiaCA9IDUyO1xuICAgIHRoaXMuYWxlcnRCZy5jbGVhcigpO1xuICAgIHRoaXMuYWxlcnRCZy5maWxsU3R5bGUoMHgwYjEyMmIsIDAuOTQpO1xuICAgIHRoaXMuYWxlcnRCZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgdGhpcy5hbGVydEJnLmxpbmVTdHlsZSgyLCBjb2xvciwgMC45NSk7XG4gICAgdGhpcy5hbGVydEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTApO1xuICAgIHRoaXMuYWxlcnRUZXh0LnNldENvbG9yKGNvbG9yID09PSBQQUxFVFRFLmRhbmdlciA/ICcjRkY2QjdEJyA6IGNvbG9yID09PSBQQUxFVFRFLm11dGF0aW9uID8gJyNFNEZGM0QnIDogJyMzQ0Y0RkYnKTtcbiAgICB0aGlzLmFsZXJ0Q29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5hbGVydFRpbWVyID0gZHVyYXRpb247XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gVGl0bGUgT3ZlcmxheSAoUmVuZGVyZWQgb3ZlciBsaXZlIGFuaW1hdGVkIGZsdW9yZXNjZW5jZSBjaHJvbW9zb21lcylcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMCk7XG4gICAgdGhpcy5yZWJ1aWxkVGl0bGVDb250ZW50KCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRUaXRsZUNvbnRlbnQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRpdGxlQ29udGFpbmVyKSByZXR1cm47XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCB7IHcsIGgsIGNvbXBhY3QsIHBvcnRyYWl0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG5cbiAgICAvLyBTdWJ0bGUgZGFyay1pbmRpZ28gZnJhbWluZyB2aWduZXR0ZSBwbGF0ZSBzbyB0aXRsZSB0ZXh0IGhhcyByYXpvci1zaGFycCBjb250cmFzdFxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCBwb3J0cmFpdCA/IDM2MCA6IDYyMCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoIC0gMzIsIHBvcnRyYWl0ID8gNDQwIDogMzUwKTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgwNzBlMjYsIDAuODIpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgyLCBQQUxFVFRFLm1hdGVybmFsLCAwLjY1KTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgxLCBQQUxFVFRFLnBhdGVybmFsLCAwLjQpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyICsgNSwgY3kgLSBjYXJkSCAvIDIgKyA1LCBjYXJkVyAtIDEwLCBjYXJkSCAtIDEwLCAxMik7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQocGFuZWwpO1xuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggLyAyICsgMjgsICdDT05TRVJWQVRJT04gR0VORVRJQ1MgTEFCICBcdTIwMjIgIEhTIEJJT0xPR1knLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ1NwYWNlIE1vbm8nLCBtb25vc3BhY2VcIixcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzQ0Y0RkYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIIC8gMiArIDY4LCAnTUVJT1NJUyBHRU5FIFNIVUZGTEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6IHBvcnRyYWl0ID8gJzI4cHgnIDogY29tcGFjdCA/ICczNHB4JyA6ICc0MnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGRkZGRicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRpdGxlLnNldFNoYWRvdygwLCAwLCAnIzIyRjBGRicsIDEyLCBmYWxzZSwgdHJ1ZSk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGN5IC0gY2FyZEggLyAyICsgKHBvcnRyYWl0ID8gMTE4IDogMTEyKSxcbiAgICAgICAgJ0Nyb3NzIG92ZXIgaG9tb2xvZ291cyBjaHJvbW9zb21lcywgYXNzb3J0IHBhaXJzIGluZGVwZW5kZW50bHksXFxuYW5kIHNwbGl0IHNpc3RlciBjaHJvbWF0aWRzIGludG8gNCB1bmlxdWUgaGFwbG9pZCAobikgZ2FtZXRlcy4nLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgc2Fucy1zZXJpZlwiLFxuICAgICAgICAgIGZvbnRTaXplOiBwb3J0cmFpdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNCOEQ4RjQnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA0NCB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBNaW5pIHZpc3VhbCBsZWdlbmQ6IE1hdGVybmFsIEN5YW4gdnMgUGF0ZXJuYWwgTWFnZW50YSB2cyBNdXRhdGlvbiBHb2xkXG4gICAgY29uc3QgbGVnZW5kWSA9IGN5ICsgKHBvcnRyYWl0ID8gNCA6IC00KTtcbiAgICBjb25zdCBsZWdlbmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgbGVnZW5kWSxcbiAgICAgICAgJ0NZQU46IE1hdGVybmFsICAgXHUyMDIyICAgTUFHRU5UQTogUGF0ZXJuYWwgICBcdTIwMjIgICBHT0xEOiBSYXJlIE11dGF0aW9uJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IFwiJ1NwYWNlIE1vbm8nLCBtb25vc3BhY2VcIixcbiAgICAgICAgICBmb250U2l6ZTogcG9ydHJhaXQgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjRDhGM0ZGJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gU3BlY2llcyByZXNlcnZlIGJhZGdlcyByb3dcbiAgICBjb25zdCBiYWRnZVJvd1kgPSBjeSArIChwb3J0cmFpdCA/IDY2IDogNDgpO1xuICAgIGNvbnN0IGJhZGdlU3BhY2luZyA9IHBvcnRyYWl0ID8gNjggOiA4ODtcbiAgICBjb25zdCBzdGFydEJYID0gY3ggLSBiYWRnZVNwYWNpbmcgKiAxLjU7XG4gICAgU1BFQ0lFU19NSUxFU1RPTkVTLmZvckVhY2goKHNwLCBpKSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTcGVjaWVzSWRzLmluY2x1ZGVzKHNwLmlkKTtcbiAgICAgIGNvbnN0IGJ4ID0gc3RhcnRCWCArIGkgKiBiYWRnZVNwYWNpbmc7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoYngsIGJhZGdlUm93WSwgJ3NwZWNpZXNfYmFkZ2VzJywgc3AuYmFkZ2VGcmFtZSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKHBvcnRyYWl0ID8gNDQgOiA1MiwgcG9ydHJhaXQgPyA0NCA6IDUyKVxuICAgICAgICAuc2V0QWxwaGEodW5sb2NrZWQgPyAxIDogMC4yOCk7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChieCwgYmFkZ2VSb3dZICsgKHBvcnRyYWl0ID8gMzAgOiAzNCksIHNwLm5hbWUuc3BsaXQoJyAnKVswXSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiB1bmxvY2tlZCA/ICcjM0NGNEZGJyA6ICcjNTg3MDk0JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQoW2ltZywgbGJsXSk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IFNUQVJUIExBQiBDVEEgYnV0dG9uXG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gNDY7XG4gICAgY29uc3QgYnRuVyA9IDIyMDtcbiAgICBjb25zdCBidG5IID0gNTA7XG4gICAgY29uc3QgYnRuID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBidG5ZKTtcbiAgICBjb25zdCBidG5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJ0bkdmeC5maWxsU3R5bGUoUEFMRVRURS5tYXRlcm5hbCwgMSk7XG4gICAgYnRuR2Z4LmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgIGJ0bkdmeC5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuODUpO1xuICAgIGJ0bkdmeC5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQVJUIExBQicsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgc2Fucy1zZXJpZlwiLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDYxMTI0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBidG4uYWRkKFtidG5HZngsIGJ0bkxhYmVsXSk7XG4gICAgYnRuLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgYnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidG4ub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGJlc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgYnRuWSArIDM0LFxuICAgICAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA+IDBcbiAgICAgICAgICA/IGBCRVNUIFNDT1JFOiAke3RoaXMuc2F2ZURhdGEuaGlnaFNjb3JlfSAgXHUyMDIyICBSRVNFUlZFOiAke3RoaXMuc2F2ZURhdGEuY29uc2VydmF0aW9uUG9pbnRzfSBDUGBcbiAgICAgICAgICA6ICdUQVAgU1RBUlQgTEFCIE9SIFBSRVNTIFNQQUNFIFRPIEJFR0lOJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IFwiJ1NwYWNlIE1vbm8nLCBtb25vc3BhY2VcIixcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzdFQTVDOScsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFtiYWRnZSwgdGl0bGUsIHN1YnRpdGxlLCBsZWdlbmRUZXh0LCBidG4sIGJlc3RUZXh0XSk7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBIZWxwIC8gQmlvbG9neSBSZWZlcmVuY2UgTW9kYWxcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBidWlsZEhlbHBNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmhlbHBDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTQwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJlYnVpbGRIZWxwQ29udGVudCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkSGVscENvbnRlbnQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmhlbHBDb250YWluZXIpIHJldHVybjtcbiAgICB0aGlzLmhlbHBDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHsgdywgaCwgcG9ydHJhaXQgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzMiwgNTYwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGggLSA0MCwgcG9ydHJhaXQgPyA0NjAgOiAzOTApO1xuXG4gICAgY29uc3QgZGltID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3gsIGN5LCB3LCBoLCAweDA0MDcxMiwgMC43MilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSgpXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy50b2dnbGVIZWxwKGZhbHNlKSk7XG5cbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4MGIxNDM0LCAwLjk4KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMiwgUEFMRVRURS5tYXRlcm5hbCwgMC44NSk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyAyOCwgJ01FSU9TSVMgTEFCIFBST1RPQ09MJywge1xuICAgICAgICBmb250RmFtaWx5OiBcIidDaGFrcmEgUGV0Y2gnLCBzYW5zLXNlcmlmXCIsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzQ0Y0RkYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJvZHlUZXh0ID0gW1xuICAgICAgJzEuIFBST1BIQVNFIEkgKENyb3NzaW5nIE92ZXIpOiBDbGljay90YXAgZ2xvd2luZyBicmlkZ2VzIGJldHdlZW4nLFxuICAgICAgJyAgIG1hdGVybmFsIChjeWFuKSAmIHBhdGVybmFsIChtYWdlbnRhKSBpbm5lciBjaHJvbWF0aWRzIHRvIHN3YXAgYWxsZWxlcy4nLFxuICAgICAgJyAgIENoYWluIHN3YXBzIGZvciBDb21ibyBSdXNoICYgcmFyZSBnb2xkIFNwb250YW5lb3VzIE11dGF0aW9ucyEnLFxuICAgICAgJycsXG4gICAgICAnMi4gTUVJT1NJUyBJIChJbmRlcGVuZGVudCBBc3NvcnRtZW50KTogQ2xpY2sgRkxJUCB0byBvcmllbnQgcGFpcnMsJyxcbiAgICAgICcgICB0aGVuIGNsaWNrL2RyYWcgU1BMSVQgd2hpbGUgdGhlIHRhcmdldCByaW5nIGlzIEdSRUVOLiBNaXMtdGltZWQnLFxuICAgICAgJyAgIHNwbGl0cyBjYXVzZSBOb25kaXNqdW5jdGlvbiAoVHJpc29teSBuKzEgLyBNb25vc29teSBuLTEpLicsXG4gICAgICAnJyxcbiAgICAgICczLiBNRUlPU0lTIElJIChDaHJvbWF0aWQgU3BsaXQpOiBTcGxpdCBzaXN0ZXIgY2hyb21hdGlkcyBjbGVhbmx5JyxcbiAgICAgICcgICBpbiBib3RoIGRhdWdodGVyIGNlbGxzIHRvIHlpZWxkIDQgdW5pcXVlIGhhcGxvaWQgKG4pIGdhbWV0ZXMuJyxcbiAgICAgICcnLFxuICAgICAgJ0hBWkFSRFM6IFJpc2luZyBIZWF0IHNwZWVkcyBzcGluZGxlcyBcdTIwMjIgVGFwIENvc21pYyBSYXlzIHRvIHphcCcsXG4gICAgICAnVE9PTFM6IFsxXSBFbnp5bWUgU2xvdy1NbyBcdTIwMjIgWzJdIFJlcGFpciBLaXQgXHUyMDIyIFszXSBHZW5lIFNwbGljZSBCZWFjb24nLFxuICAgIF0uam9pbignXFxuJyk7XG5cbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4IC0gY2FyZFcgLyAyICsgMjIsIGN5IC0gY2FyZEggLyAyICsgNTgsIGJvZHlUZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6IHBvcnRyYWl0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNENkVDRkYnLFxuICAgICAgICBsaW5lU3BhY2luZzogNCxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgY29uc3QgY2xvc2VCdG4gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5ICsgY2FyZEggLyAyIC0gMzAsICdSRVNVTUUgTEFCJywge1xuICAgICAgICBmb250RmFtaWx5OiBcIidDaGFrcmEgUGV0Y2gnLCBzYW5zLXNlcmlmXCIsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwNzExMjQnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjJGMEZGJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAyMiwgeTogOCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMudG9nZ2xlSGVscChmYWxzZSk7XG4gICAgICB9KTtcblxuICAgIHRoaXMuaGVscENvbnRhaW5lci5hZGQoW2RpbSwgcGFuZWwsIGhlYWRlciwgYm9keSwgY2xvc2VCdG5dKTtcbiAgICB0aGlzLmhlbHBDb250YWluZXIuc2V0VmlzaWJsZSh0aGlzLmhlbHBWaXNpYmxlKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlSGVscChmb3JjZT86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmhlbHBWaXNpYmxlID0gZm9yY2UgIT09IHVuZGVmaW5lZCA/IGZvcmNlIDogIXRoaXMuaGVscFZpc2libGU7XG4gICAgdGhpcy5oZWxwQ29udGFpbmVyLnNldFZpc2libGUodGhpcy5oZWxwVmlzaWJsZSk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gR2FtZSBGbG93OiBTdGFydCwgUm91bmRzLCBQaGFzZXNcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHZvaWQgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICBsYWJBdWRpby5wbGF5Q2xpY2soKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudmlhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMuZW5lcmd5ID0gMTAwO1xuICAgIHRoaXMuY29tYm8gPSAxO1xuICAgIHRoaXMuY29tYm9UaW1lciA9IDA7XG4gICAgdGhpcy5ydXNoVGltZXIgPSAwO1xuICAgIHRoaXMuZW56eW1lVGltZXIgPSAwO1xuICAgIHRoaXMucmVwYWlyU2hpZWxkQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5ub25kaXNqdW5jdGlvbkNvdW50ID0gMDtcbiAgICB0aGlzLnBvd2VyVXBzID0geyBlbnp5bWU6IDIsIHJlcGFpcjogMiwgYmVhY29uOiAyIH07XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ldmFsdWF0aW9uQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLnN0YXJ0Um91bmQoMSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0Um91bmQocm91bmROdW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucm91bmQgPSByb3VuZE51bTtcbiAgICB0aGlzLnBoYXNlID0gJ3Byb3BoYXNlMSc7XG4gICAgdGhpcy5jcm9zc292ZXJzRG9uZSA9IDA7XG4gICAgdGhpcy5sYXN0RXZhbHVhdGlvbiA9IG51bGw7XG4gICAgdGhpcy5jbGVhckNvc21pY1JheXMoKTtcblxuICAgIC8vIFNjYWxlIGNvbXBsZXhpdHkgc21vb3RobHk6IFJvdW5kIDEgPSAyIHBhaXJzLCBSb3VuZCAyKyA9IDMgcGFpcnNcbiAgICBjb25zdCBwYWlyQ291bnQgPSByb3VuZE51bSA9PT0gMSA/IDIgOiAzO1xuICAgIHRoaXMucGFpcnMgPSBjcmVhdGVIb21vbG9nb3VzUGFpcnMocGFpckNvdW50LCByb3VuZE51bSk7XG4gICAgdGhpcy5kYXVnaHRlckNlbGxzID0gY3JlYXRlRW1wdHlEYXVnaHRlckNlbGxzKCk7XG5cbiAgICAvLyBUaGVybWFsIHN0cmVzcyAmIHRpbWVyIHNjYWxlIGdlbnRseSBwZXIgcm91bmRcbiAgICB0aGlzLmhlYXQgPSAzNy4wICsgTWF0aC5taW4oMi4yLCAocm91bmROdW0gLSAxKSAqIDAuNDUpO1xuICAgIHRoaXMubWF4VGltZSA9IE1hdGgubWF4KDQ4LCA3OCAtIChyb3VuZE51bSAtIDEpICogNCk7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gdGhpcy5tYXhUaW1lO1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4odGhpcy5tYXhFbmVyZ3ksIE1hdGgubWF4KHRoaXMuZW5lcmd5LCA3NSkgKyAyNSk7XG4gICAgdGhpcy5yYXlTcGF3blRpbWVyID0gTWF0aC5tYXgoMi4wLCA0LjIgLSByb3VuZE51bSAqIDAuMzUpO1xuXG4gICAgLy8gUmVmaWxsIDEgcG93ZXItdXAgZWFjaCBuZXcgcm91bmQgYWZ0ZXIgcm91bmQgMVxuICAgIGlmIChyb3VuZE51bSA+IDEpIHtcbiAgICAgIHRoaXMucG93ZXJVcHMuZW56eW1lID0gTWF0aC5taW4oNCwgdGhpcy5wb3dlclVwcy5lbnp5bWUgKyAxKTtcbiAgICAgIHRoaXMucG93ZXJVcHMucmVwYWlyID0gTWF0aC5taW4oNCwgdGhpcy5wb3dlclVwcy5yZXBhaXIgKyAxKTtcbiAgICAgIHRoaXMucG93ZXJVcHMuYmVhY29uID0gTWF0aC5taW4oNCwgdGhpcy5wb3dlclVwcy5iZWFjb24gKyAxKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2YWx1YXRpb25Db250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nYW1lT3ZlckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRWaXN1YWxzKCk7XG4gICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgYFNQRUNJTUVOICMke3JvdW5kTnVtfSBcdTIwMTQgUFJPUEhBU0UgSWAsXG4gICAgICAnU3dhcCBhbGxlbGVzIGJldHdlZW4gaG9tb2xvZ291cyBwYWlycyB0byBidWlsZCBnZW5ldGljIGRpdmVyc2l0eSEnLFxuICAgICAgUEFMRVRURS5tYXRlcm5hbCxcbiAgICAgIDIuNFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZVBoYXNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3Byb3BoYXNlMScpIHtcbiAgICAgIGlmICh0aGlzLmNyb3Nzb3ZlcnNEb25lIDwgMSkge1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAgICAgJ0NST1NTSU5HIE9WRVIgUkVRVUlSRUQnLFxuICAgICAgICAgICdTd2FwIGF0IGxlYXN0IDEgYWxsZWxlIGJyaWRnZSBiZWZvcmUgZW50ZXJpbmcgTWVpb3NpcyBJIScsXG4gICAgICAgICAgUEFMRVRURS5hbWJlcixcbiAgICAgICAgICAyLjBcbiAgICAgICAgKTtcbiAgICAgICAgbGFiQXVkaW8ucGxheUVycm9yKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGxhYkF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5waGFzZSA9ICdtZWlvc2lzMSc7XG4gICAgICB0aGlzLmRhdWdodGVyQ2VsbHMgPSBjcmVhdGVFbXB0eURhdWdodGVyQ2VsbHMoKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ01FSU9TSVMgSSBcdTIwMTQgTUVUQVBIQVNFICYgQU5BUEhBU0UgSScsXG4gICAgICAgICdGTElQIHBhaXJzIHRvIGFzc29ydCBpbmRlcGVuZGVudGx5LCB0aGVuIFNQTElUIG9uIHRoZSBncmVlbiByaW5nIScsXG4gICAgICAgIFBBTEVUVEUubWF0ZXJuYWwsXG4gICAgICAgIDIuNlxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMScpIHtcbiAgICAgIGlmICghdGhpcy5wYWlycy5ldmVyeSgocCkgPT4gcC5zZXBhcmF0ZWQpKSB7XG4gICAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgICAnU0VQQVJBVEUgQUxMIFBBSVJTJyxcbiAgICAgICAgICAnU3BsaXQgZXZlcnkgaG9tb2xvZ291cyBwYWlyIGJlZm9yZSBlbnRlcmluZyBNZWlvc2lzIElJLicsXG4gICAgICAgICAgUEFMRVRURS5hbWJlcixcbiAgICAgICAgICAxLjhcbiAgICAgICAgKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgbGFiQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnBoYXNlID0gJ21laW9zaXMyJztcbiAgICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ01FSU9TSVMgSUkgXHUyMDE0IFNJU1RFUiBDSFJPTUFUSUQgU1BMSVQnLFxuICAgICAgICAnU3BsaXQgc2lzdGVyIGNocm9tYXRpZHMgaW4gYm90aCBkYXVnaHRlciBjZWxscyB0byBwcm9kdWNlIDQgaGFwbG9pZCBnYW1ldGVzIScsXG4gICAgICAgIFBBTEVUVEUuZW1lcmFsZCxcbiAgICAgICAgMi42XG4gICAgICApO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ21laW9zaXMyJykge1xuICAgICAgY29uc3QgYWxsU3BsaXQgPSB0aGlzLmRhdWdodGVyQ2VsbHMuZXZlcnkoKGMpID0+IGMuY2hyb21vc29tZXMuZXZlcnkoKGNoKSA9PiBjaC5zcGxpdEluTTIpKTtcbiAgICAgIGlmICghYWxsU3BsaXQpIHtcbiAgICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAgICdTUExJVCBBTEwgQ0hST01BVElEUycsXG4gICAgICAgICAgJ0ZpbmlzaCBzcGxpdHRpbmcgc2lzdGVyIGNocm9tYXRpZHMgaW4gYm90aCBkYXVnaHRlciBjZWxscy4nLFxuICAgICAgICAgIFBBTEVUVEUuYW1iZXIsXG4gICAgICAgICAgMS44XG4gICAgICAgICk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW50ZXJHYW1ldGVzRXZhbHVhdGlvbigpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2dhbWV0ZXMnKSB7XG4gICAgICBsYWJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRSb3VuZCh0aGlzLnJvdW5kICsgMSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnRlckdhbWV0ZXNFdmFsdWF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnZ2FtZXRlcyc7XG4gICAgdGhpcy5hbGVydFRpbWVyID0gMDtcbiAgICB0aGlzLmFsZXJ0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY2xlYXJDb3NtaWNSYXlzKCk7XG5cbiAgICBjb25zdCBzdW1tYXJ5ID0gZXZhbHVhdGVHYW1ldGVzKFxuICAgICAgdGhpcy5kYXVnaHRlckNlbGxzLFxuICAgICAgdGhpcy5wYWlycy5sZW5ndGgsXG4gICAgICB0aGlzLnNhdmVEYXRhLmNvbnNlcnZhdGlvblBvaW50cyxcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTcGVjaWVzSWRzLFxuICAgICAgdGhpcy52aWFiaWxpdHksXG4gICAgICB0aGlzLmNvbWJvXG4gICAgKTtcbiAgICB0aGlzLmxhc3RFdmFsdWF0aW9uID0gc3VtbWFyeTtcblxuICAgIHRoaXMuc2NvcmUgKz0gc3VtbWFyeS5yb3VuZFNjb3JlO1xuICAgIHRoaXMuc2F2ZURhdGEuY29uc2VydmF0aW9uUG9pbnRzICs9IHN1bW1hcnkuY29uc2VydmF0aW9uRWFybmVkO1xuICAgIHRoaXMuc2F2ZURhdGEudG90YWxHYW1ldGVzUHJvZHVjZWQgKz0gc3VtbWFyeS5oYXBsb2lkQ291bnQ7XG5cbiAgICBpZiAoc3VtbWFyeS5uZXdseVVubG9ja2VkU3BlY2llcykge1xuICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFNwZWNpZXNJZHMucHVzaChzdW1tYXJ5Lm5ld2x5VW5sb2NrZWRTcGVjaWVzLmlkKTtcbiAgICB9XG5cbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgIGxhYkF1ZGlvLnBsYXlWaWN0b3J5KCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIHRoaXMuc2hvd0V2YWx1YXRpb25PdmVybGF5KHN1bW1hcnkpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5hbGVydFRpbWVyID0gMDtcbiAgICB0aGlzLmFsZXJ0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY2xlYXJDb3NtaWNSYXlzKCk7XG4gICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICBsYWJBdWRpby5wbGF5RXJyb3IoKTtcbiAgICB0aGlzLnNob3dHYW1lT3Zlck92ZXJsYXkocmVhc29uKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBDb3JlIE1lY2hhbmljcyBBY3Rpb25zIChBbHNvIGV4cG9zZWQgdG8gd2luZG93LmdhbWUpXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ3Jvc3NvdmVyKHBhaXJJbmRleDogbnVtYmVyLCBsb2N1c0luZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAncHJvcGhhc2UxJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLnBhaXJzW3BhaXJJbmRleF07XG4gICAgaWYgKCFwYWlyKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBtdXRDaGFuY2UgPSB0aGlzLnJ1c2hUaW1lciA+IDAgPyAwLjI4IDogMC4xNDtcbiAgICBjb25zdCBvdXRjb21lID0gcGVyZm9ybUNyb3NzaW5nT3ZlcihwYWlyLCBsb2N1c0luZGV4LCBtdXRDaGFuY2UpO1xuICAgIGlmICghb3V0Y29tZS5zd2FwcGVkKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmNyb3Nzb3ZlcnNEb25lICs9IDE7XG4gICAgdGhpcy5jb21ibyA9IE1hdGgubWluKDQsIHRoaXMuY29tYm8gKyAxKTtcbiAgICB0aGlzLmNvbWJvVGltZXIgPSA1LjU7XG5cbiAgICBjb25zdCBydXNoTXVsdCA9IHRoaXMucnVzaFRpbWVyID4gMCA/IDEuNSA6IDEuMDtcbiAgICBjb25zdCBwdHMgPSBNYXRoLnJvdW5kKG91dGNvbWUuZGl2ZXJzaXR5R2FpbiAqIHRoaXMuY29tYm8gKiBydXNoTXVsdCk7XG4gICAgdGhpcy5zY29yZSArPSBwdHM7XG5cbiAgICBpZiAodGhpcy5jb21ibyA+PSAzICYmIHRoaXMucnVzaFRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMucnVzaFRpbWVyID0gNi4wO1xuICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbih0aGlzLm1heEVuZXJneSwgdGhpcy5lbmVyZ3kgKyAxMik7XG4gICAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAgICdHRU5FLVNZTlRIRVNJUyBSVVNIIScsXG4gICAgICAgICdDb21ibyB4MysgYWN0aXZlIFx1MjAxNCAxLjV4IGRpdmVyc2l0eSBzY29yZSAmIGJvb3N0ZWQgcmFyZSBtdXRhdGlvbiByYXRlIScsXG4gICAgICAgIFBBTEVUVEUubXV0YXRpb24sXG4gICAgICAgIDIuNVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBWaXN1YWwgJiBBdWRpbyBmZWVkYmFja1xuICAgIGNvbnN0IHNwb3QgPSB0aGlzLmhvdHNwb3RzLmZpbmQoXG4gICAgICAoaCkgPT4gaC5raW5kID09PSAnY3Jvc3NvdmVyJyAmJiBoLnBhaXJJbmRleCA9PT0gcGFpckluZGV4ICYmIGgubG9jdXNJbmRleCA9PT0gbG9jdXNJbmRleFxuICAgICk7XG4gICAgY29uc3QgZnhYID0gc3BvdCA/IHNwb3QueCA6IHRoaXMubGF5b3V0LmN4O1xuICAgIGNvbnN0IGZ4WSA9IHNwb3QgPyBzcG90LnkgOiB0aGlzLmxheW91dC5jeTtcblxuICAgIGlmIChvdXRjb21lLm11dGF0ZWQpIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlNdXRhdGlvbigpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGZ4WCwgZnhZLCBQQUxFVFRFLm11dGF0aW9uLCAyMik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGZ4WCwgZnhZIC0gMTQsIGBSQVJFIE1VVEFUSU9OISArJHtwdHN9YCwgJyNFNEZGM0QnKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ1NQT05UQU5FT1VTIE1VVEFUSU9OIScsXG4gICAgICAgIGBCZW5lZmljaWFsIHJhcmUgYWxsZWxlIHNwYXJrZWQgYXQgJHtvdXRjb21lLmxvY3VzTGFiZWx9IGxvY3VzIWAsXG4gICAgICAgIFBBTEVUVEUubXV0YXRpb24sXG4gICAgICAgIDIuMlxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgbGFiQXVkaW8ucGxheUNyb3Nzb3Zlcih0aGlzLmNvbWJvKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChmeFgsIGZ4WSwgUEFMRVRURS5tYXRlcm5hbCwgMTApO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGZ4WCwgZnhZLCBQQUxFVFRFLnBhdGVybmFsLCAxMCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGZ4WCwgZnhZIC0gMTIsIGBDUk9TU09WRVIgKyR7cHRzfWAsICcjM0NGNEZGJyk7XG4gICAgfVxuXG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxMik7XG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGZsaXBQYWlyKHBhaXJJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ21laW9zaXMxJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLnBhaXJzW3BhaXJJbmRleF07XG4gICAgaWYgKCFwYWlyIHx8IHBhaXIuc2VwYXJhdGVkKSByZXR1cm4gZmFsc2U7XG5cbiAgICBwYWlyLmZsaXBwZWQgPSAhcGFpci5mbGlwcGVkO1xuICAgIGxhYkF1ZGlvLnBsYXlGbGlwKCk7XG4gICAgdGhpcy5zY29yZSArPSAxNTtcblxuICAgIGNvbnN0IHNwb3QgPSB0aGlzLmhvdHNwb3RzLmZpbmQoKGgpID0+IGgua2luZCA9PT0gJ2ZsaXAnICYmIGgucGFpckluZGV4ID09PSBwYWlySW5kZXgpO1xuICAgIGlmIChzcG90KSB7XG4gICAgICB0aGlzLnNwYXduQnVyc3Qoc3BvdC54LCBzcG90LnksIFBBTEVUVEUuc3BpbmRsZSwgOCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHNwb3QueCwgc3BvdC55IC0gMTQsICdBU1NPUlRFRCEnLCAnI0ZGRTA2NicpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hIdWRWaXN1YWxzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3BsaXRQYWlyTTEocGFpckluZGV4OiBudW1iZXIsIGZvcmNlQ2xlYW4/OiBib29sZWFuKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ21laW9zaXMxJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLnBhaXJzW3BhaXJJbmRleF07XG4gICAgaWYgKCFwYWlyIHx8IHBhaXIuc2VwYXJhdGVkKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBpc0FsaWduZWQgPSBmb3JjZUNsZWFuICE9PSB1bmRlZmluZWQgPyBmb3JjZUNsZWFuIDogdGhpcy5pc09zY0FsaWduZWQocGFpci5vc2NQaGFzZSk7XG4gICAgbGV0IGNsZWFuID0gaXNBbGlnbmVkO1xuXG4gICAgaWYgKCFjbGVhbiAmJiB0aGlzLnJlcGFpclNoaWVsZEFjdGl2ZSkge1xuICAgICAgY2xlYW4gPSB0cnVlO1xuICAgICAgdGhpcy5yZXBhaXJTaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ1JFUEFJUiBTSElFTEQgU0FWRUQgU1BMSVQhJyxcbiAgICAgICAgJ0NlbGx1bGFyIFJlcGFpciBLaXQgcHJldmVudGVkIE1laW9zaXMgSSBub25kaXNqdW5jdGlvbiEnLFxuICAgICAgICBQQUxFVFRFLmVtZXJhbGQsXG4gICAgICAgIDIuMFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBjb25zdCB7IGVycm9yU2lkZSB9ID0gc2VwYXJhdGVQYWlyTWVpb3Npc0kocGFpciwgdGhpcy5kYXVnaHRlckNlbGxzLCBjbGVhbik7XG4gICAgY29uc3Qgc3BvdCA9IHRoaXMuaG90c3BvdHMuZmluZCgoaCkgPT4gaC5raW5kID09PSAnc3BsaXRNMScgJiYgaC5wYWlySW5kZXggPT09IHBhaXJJbmRleCk7XG4gICAgY29uc3QgZnhYID0gc3BvdCA/IHNwb3QueCA6IHRoaXMubGF5b3V0LmN4O1xuICAgIGNvbnN0IGZ4WSA9IHNwb3QgPyBzcG90LnkgOiB0aGlzLmxheW91dC5jeTtcblxuICAgIGlmIChjbGVhbikge1xuICAgICAgbGFiQXVkaW8ucGxheVNwbGl0KCk7XG4gICAgICB0aGlzLmNvbWJvID0gTWF0aC5taW4oNCwgdGhpcy5jb21ibyArIDEpO1xuICAgICAgdGhpcy5jb21ib1RpbWVyID0gNS41O1xuICAgICAgY29uc3QgcHRzID0gODAgKiB0aGlzLmNvbWJvO1xuICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICB0aGlzLnNwYXduQnVyc3QoZnhYLCBmeFksIFBBTEVUVEUuZW1lcmFsZCwgMTgpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChmeFgsIGZ4WSAtIDEyLCBgQ0xFQU4gU1BMSVQgKyR7cHRzfWAsICcjMjhGNUE4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGxhYkF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgdGhpcy5ub25kaXNqdW5jdGlvbkNvdW50ICs9IDE7XG4gICAgICB0aGlzLmNvbWJvID0gMTtcbiAgICAgIHRoaXMudmlhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy52aWFiaWxpdHkgLSAyMik7XG4gICAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gMTgpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwOCk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QoZnhYLCBmeFksIFBBTEVUVEUuZGFuZ2VyLCAyNCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGZ4WCwgZnhZIC0gMTIsICdOT05ESVNKVU5DVElPTiEnLCAnI0ZGNDY1QScpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAnTk9ORElTSlVOQ1RJT04gQUxFUlQgXHUyMDE0IFRSSVNPTVkgKG4rMSkgLyBNT05PU09NWSAobi0xKScsXG4gICAgICAgIGBCb3RoIGhvbW9sb2dzIHB1bGxlZCAke2Vycm9yU2lkZT8udG9VcHBlckNhc2UoKX0hIFVzZSBSRVBBSVIgS0lUIFsyXSB0byBmaXghYCxcbiAgICAgICAgUEFMRVRURS5kYW5nZXIsXG4gICAgICAgIDMuMlxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy52aWFiaWxpdHkgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ0NlbGwgdmlhYmlsaXR5IGRyb3BwZWQgdG8gMCUgZHVlIHRvIG5vbmRpc2p1bmN0aW9uIGVycm9ycy4nKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy5lbmVyZ3kgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ0NlbGx1bGFyIGZhdGlndWUgZGVwbGV0ZWQgYWxsIEFUUCBlbmVyZ3kgcmVzZXJ2ZXMuJyk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBBdXRvLWFkdmFuY2UgdG8gTWVpb3NpcyBJSSBzaG9ydGx5IGFmdGVyIGFsbCBwYWlycyBzZXBhcmF0ZWQgY2xlYW5seSAob3IgbGV0IHBsYXllciByZXBhaXIgZmlyc3QpXG4gICAgaWYgKHRoaXMucGFpcnMuZXZlcnkoKHApID0+IHAuc2VwYXJhdGVkKSAmJiAhdGhpcy5wYWlycy5zb21lKChwKSA9PiBwLm0xRXJyb3IpKSB7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjUwLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMScpIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VQaGFzZSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hIdWRWaXN1YWxzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3BsaXRDaHJvbU0yKGNlbGxJbmRleDogbnVtYmVyLCBjaHJvbUluZGV4OiBudW1iZXIsIGZvcmNlQ2xlYW4/OiBib29sZWFuKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ21laW9zaXMyJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNlbGwgPSB0aGlzLmRhdWdodGVyQ2VsbHNbY2VsbEluZGV4XTtcbiAgICBpZiAoIWNlbGwpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjaHJvbSA9IGNlbGwuY2hyb21vc29tZXNbY2hyb21JbmRleF07XG4gICAgaWYgKCFjaHJvbSB8fCBjaHJvbS5zcGxpdEluTTIpIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGlzQWxpZ25lZCA9IGZvcmNlQ2xlYW4gIT09IHVuZGVmaW5lZCA/IGZvcmNlQ2xlYW4gOiB0aGlzLmlzT3NjQWxpZ25lZChjaHJvbS5vc2NQaGFzZSk7XG4gICAgbGV0IGNsZWFuID0gaXNBbGlnbmVkO1xuXG4gICAgaWYgKCFjbGVhbiAmJiB0aGlzLnJlcGFpclNoaWVsZEFjdGl2ZSkge1xuICAgICAgY2xlYW4gPSB0cnVlO1xuICAgICAgdGhpcy5yZXBhaXJTaGllbGRBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ1JFUEFJUiBTSElFTEQgU0FWRUQgU1BMSVQhJyxcbiAgICAgICAgJ0NlbGx1bGFyIFJlcGFpciBLaXQgcHJldmVudGVkIE1laW9zaXMgSUkgbm9uZGlzanVuY3Rpb24hJyxcbiAgICAgICAgUEFMRVRURS5lbWVyYWxkLFxuICAgICAgICAyLjBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgY29uc3QgeyBlcnJvciB9ID0gc3BsaXRDaHJvbWF0aWRNZWlvc2lzSUkoY2VsbCwgY2hyb21JbmRleCwgY2xlYW4pO1xuICAgIGNvbnN0IHNwb3QgPSB0aGlzLmhvdHNwb3RzLmZpbmQoXG4gICAgICAoaCkgPT4gaC5raW5kID09PSAnc3BsaXRNMicgJiYgaC5jZWxsSW5kZXggPT09IGNlbGxJbmRleCAmJiBoLmNocm9tSW5kZXggPT09IGNocm9tSW5kZXhcbiAgICApO1xuICAgIGNvbnN0IGZ4WCA9IHNwb3QgPyBzcG90LnggOiB0aGlzLmxheW91dC5jeDtcbiAgICBjb25zdCBmeFkgPSBzcG90ID8gc3BvdC55IDogdGhpcy5sYXlvdXQuY3k7XG5cbiAgICBpZiAoIWVycm9yKSB7XG4gICAgICBsYWJBdWRpby5wbGF5U3BsaXQoKTtcbiAgICAgIHRoaXMuY29tYm8gPSBNYXRoLm1pbig0LCB0aGlzLmNvbWJvICsgMSk7XG4gICAgICB0aGlzLmNvbWJvVGltZXIgPSA1LjU7XG4gICAgICBjb25zdCBwdHMgPSA3MCAqIHRoaXMuY29tYm87XG4gICAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChmeFgsIGZ4WSwgUEFMRVRURS5lbWVyYWxkLCAxNik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGZ4WCwgZnhZIC0gMTIsIGBIQVBMT0lEIFNQTElUICske3B0c31gLCAnIzI4RjVBOCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBsYWJBdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMubm9uZGlzanVuY3Rpb25Db3VudCArPSAxO1xuICAgICAgdGhpcy5jb21ibyA9IDE7XG4gICAgICB0aGlzLnZpYWJpbGl0eSA9IE1hdGgubWF4KDAsIHRoaXMudmlhYmlsaXR5IC0gMjApO1xuICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1heCgwLCB0aGlzLmVuZXJneSAtIDE2KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDgpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGZ4WCwgZnhZLCBQQUxFVFRFLmRhbmdlciwgMjIpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChmeFgsIGZ4WSAtIDEyLCAnTTIgTk9ORElTSlVOQ1RJT04hJywgJyNGRjQ2NUEnKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ01FSU9TSVMgSUkgTk9ORElTSlVOQ1RJT04gXHUyMDE0IEFORVVQTE9JRCBHQU1FVEVTIScsXG4gICAgICAgICdTaXN0ZXIgY2hyb21hdGlkcyBmYWlsZWQgdG8gc2VwYXJhdGUhIFVzZSBSRVBBSVIgS0lUIFsyXSBiZWZvcmUgZXZhbHVhdGlvbiEnLFxuICAgICAgICBQQUxFVFRFLmRhbmdlcixcbiAgICAgICAgMy4yXG4gICAgICApO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnZpYWJpbGl0eSA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignQ2VsbCB2aWFiaWxpdHkgZHJvcHBlZCB0byAwJSBkdXJpbmcgTWVpb3NpcyBJSS4nKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy5lbmVyZ3kgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ0NlbGx1bGFyIGZhdGlndWUgZGVwbGV0ZWQgYWxsIEFUUCBlbmVyZ3kgcmVzZXJ2ZXMuJyk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBjb25zdCBhbGxTcGxpdCA9IHRoaXMuZGF1Z2h0ZXJDZWxscy5ldmVyeSgoYykgPT4gYy5jaHJvbW9zb21lcy5ldmVyeSgoY2gpID0+IGNoLnNwbGl0SW5NMikpO1xuICAgIGNvbnN0IGFueUVycm9yID0gdGhpcy5kYXVnaHRlckNlbGxzLnNvbWUoKGMpID0+IGMuY2hyb21vc29tZXMuc29tZSgoY2gpID0+IGNoLm0yRXJyb3IpKTtcbiAgICBpZiAoYWxsU3BsaXQgJiYgIWFueUVycm9yKSB7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjUwLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMicpIHtcbiAgICAgICAgICB0aGlzLmVudGVyR2FtZXRlc0V2YWx1YXRpb24oKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHVzZVBvd2VyVXAodHlwZTogUG93ZXJVcFR5cGUpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlID09PSAnZ2FtZXRlcycpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5wb3dlclVwc1t0eXBlXSA8PSAwKSB7XG4gICAgICBsYWJBdWRpby5wbGF5RXJyb3IoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ2VuenltZScpIHtcbiAgICAgIHRoaXMucG93ZXJVcHMuZW56eW1lIC09IDE7XG4gICAgICB0aGlzLmVuenltZVRpbWVyID0gNi41O1xuICAgICAgbGFiQXVkaW8ucGxheVBvd2VydXAoKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmxheW91dC5jeCwgdGhpcy5sYXlvdXQuY3ksIFBBTEVUVEUuZW1lcmFsZCwgMjQpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAnRU5aWU1FIEJPT1NUIEFDVElWRSAoNi41cyknLFxuICAgICAgICAnU2xvd2Rvd24gZmllbGQgc3RhYmlsaXplcyBzcGluZGxlcywgaGVhdCB0aW1lciAmIGNvc21pYyByYXlzIScsXG4gICAgICAgIFBBTEVUVEUuZW1lcmFsZCxcbiAgICAgICAgMi40XG4gICAgICApO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHR5cGUgPT09ICdyZXBhaXInKSB7XG4gICAgICAvLyBGaXggYW4gZXhpc3RpbmcgTWVpb3NpcyBJIG9yIElJIG5vbmRpc2p1bmN0aW9uIGVycm9yIGltbWVkaWF0ZWx5LCBPUiBhY3RpdmF0ZSBzaGllbGQgZm9yIG5leHQgc3BsaXRcbiAgICAgIGxldCBmaXhlZCA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMScpIHtcbiAgICAgICAgZml4ZWQgPSByZXBhaXJNZWlvc2lzSUVycm9yKHRoaXMucGFpcnMsIHRoaXMuZGF1Z2h0ZXJDZWxscykgIT09IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMicpIHtcbiAgICAgICAgZml4ZWQgPSByZXBhaXJNZWlvc2lzSUlFcnJvcih0aGlzLmRhdWdodGVyQ2VsbHMpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnBvd2VyVXBzLnJlcGFpciAtPSAxO1xuICAgICAgbGFiQXVkaW8ucGxheVBvd2VydXAoKTtcblxuICAgICAgaWYgKGZpeGVkKSB7XG4gICAgICAgIHRoaXMudmlhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnZpYWJpbGl0eSArIDIwKTtcbiAgICAgICAgdGhpcy5lbmVyZ3kgPSBNYXRoLm1pbih0aGlzLm1heEVuZXJneSwgdGhpcy5lbmVyZ3kgKyAxMik7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmxheW91dC5jeCwgdGhpcy5sYXlvdXQuY3ksIFBBTEVUVEUubWF0ZXJuYWwsIDI2KTtcbiAgICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAgICdDRUxMVUxBUiBSRVBBSVIgQ09NUExFVEUhJyxcbiAgICAgICAgICAnVHJpc29teS9Nb25vc29teSBjb3JyZWN0ZWQgXHUyMDE0ICsyMCUgVmlhYmlsaXR5IHJlc3RvcmVkIScsXG4gICAgICAgICAgUEFMRVRURS5lbWVyYWxkLFxuICAgICAgICAgIDIuNFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZXBhaXJTaGllbGRBY3RpdmUgPSB0cnVlO1xuICAgICAgICB0aGlzLnZpYWJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy52aWFiaWxpdHkgKyAxMCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmxheW91dC5jeCwgdGhpcy5sYXlvdXQuY3ksIFBBTEVUVEUubWF0ZXJuYWwsIDE4KTtcbiAgICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAgICdSRVBBSVIgU0hJRUxEIEFSTUVEJyxcbiAgICAgICAgICAnTmV4dCBjaHJvbWF0aWQgc3BsaXQgaXMgcHJvdGVjdGVkIGFnYWluc3Qgbm9uZGlzanVuY3Rpb24gKCsxMCUgVmlhYikuJyxcbiAgICAgICAgICBQQUxFVFRFLm1hdGVybmFsLFxuICAgICAgICAgIDIuMlxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHR5cGUgPT09ICdiZWFjb24nKSB7XG4gICAgICB0aGlzLnBvd2VyVXBzLmJlYWNvbiAtPSAxO1xuICAgICAgbGFiQXVkaW8ucGxheVBvd2VydXAoKTtcblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdwcm9waGFzZTEnKSB7XG4gICAgICAgIC8vIFBpY2sgdGhlIHBhaXIgd2l0aCBmZXdlc3QgY3Jvc3NvdmVycyBhbmQgYW4gdW5jcm9zc2VkIGxvY3VzXG4gICAgICAgIGNvbnN0IHRhcmdldFBhaXJJZHggPSB0aGlzLnBhaXJzLnJlZHVjZShcbiAgICAgICAgICAoYmVzdCwgcCwgaSkgPT4gKHAuY3Jvc3NvdmVycyA8IHRoaXMucGFpcnNbYmVzdF0uY3Jvc3NvdmVycyA/IGkgOiBiZXN0KSxcbiAgICAgICAgICAwXG4gICAgICAgICk7XG4gICAgICAgIGNvbnN0IHBhaXIgPSB0aGlzLnBhaXJzW3RhcmdldFBhaXJJZHhdO1xuICAgICAgICBjb25zdCBsb2N1c0lkeCA9IHBhaXIuY3Jvc3NlZExvY2kuZmluZEluZGV4KChjKSA9PiAhYyk7XG4gICAgICAgIGNvbnN0IGZpbmFsTG9jdXMgPSBsb2N1c0lkeCA+PSAwID8gbG9jdXNJZHggOiBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiA0KTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ3Jvc3NvdmVyKHRhcmdldFBhaXJJZHgsIGZpbmFsTG9jdXMpO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoXG4gICAgICAgICAgJ0dFTkUgU1BMSUNFIEJFQUNPTiBGSVJFRCEnLFxuICAgICAgICAgIGBGb3JjZWQgb3B0aW1hbCBjaGlhc21hIHJlY29tYmluYXRpb24gb24gJHtwYWlyLm5hbWV9IWAsXG4gICAgICAgICAgUEFMRVRURS5wYXRlcm5hbCxcbiAgICAgICAgICAyLjJcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ21laW9zaXMxJykge1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gdGhpcy5wYWlycy5maW5kSW5kZXgoKHApID0+ICFwLnNlcGFyYXRlZCk7XG4gICAgICAgIGlmIChuZXh0SWR4ID49IDApIHtcbiAgICAgICAgICB0aGlzLnNwbGl0UGFpck0xKG5leHRJZHgsIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMicpIHtcbiAgICAgICAgZm9yIChsZXQgY2kgPSAwOyBjaSA8IHRoaXMuZGF1Z2h0ZXJDZWxscy5sZW5ndGg7IGNpKyspIHtcbiAgICAgICAgICBjb25zdCBpZHggPSB0aGlzLmRhdWdodGVyQ2VsbHNbY2ldLmNocm9tb3NvbWVzLmZpbmRJbmRleCgoY2gpID0+ICFjaC5zcGxpdEluTTIpO1xuICAgICAgICAgIGlmIChpZHggPj0gMCkge1xuICAgICAgICAgICAgdGhpcy5zcGxpdENocm9tTTIoY2ksIGlkeCwgdHJ1ZSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgaXNPc2NBbGlnbmVkKHBoYXNlUmFkOiBudW1iZXIpOiBib29sZWFuIHtcbiAgICAvLyBHZW5lcm91cywgcmVhZGFibGUgY2xlYW4gYWxpZ25tZW50IHpvbmUgKHNpbihwaGFzZSkgPj0gLTAuMzUgLT4gfjYxJSBvZiBjeWNsZSwgODUlIHdpdGggRW56eW1lIEJvb3N0KVxuICAgIGNvbnN0IHRocmVzaG9sZCA9IHRoaXMuZW56eW1lVGltZXIgPiAwID8gLTAuNzUgOiAtMC4zMjtcbiAgICByZXR1cm4gTWF0aC5zaW4ocGhhc2VSYWQpID49IHRocmVzaG9sZDtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBDb3NtaWMgUmF5IFJhZGlhdGlvbiBEcmlmdCBIYXphcmRcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBzcGF3bkNvc21pY1JheSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHcsIGgsIHRvcEgsIGJvdEgsIGN4LCBjeSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgZnJvbUxlZnQgPSBNYXRoLnJhbmRvbSgpIDwgMC41O1xuICAgIGNvbnN0IHN0YXJ0WCA9IGZyb21MZWZ0ID8gLTI0IDogdyArIDI0O1xuICAgIGNvbnN0IHN0YXJ0WSA9IFBoYXNlci5NYXRoLkJldHdlZW4odG9wSCArIDQwLCBoIC0gYm90SCAtIDQwKTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoY3kgLSBzdGFydFkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC05MCwgOTApLCBjeCAtIHN0YXJ0WCk7XG4gICAgY29uc3Qgc3BlZWQgPSA1OCArIHRoaXMucm91bmQgKiAxMDtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc3RhcnRYLCBzdGFydFksICdjb3NtaWNfcmF5JylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSg1NCAqIHRoaXMubGF5b3V0LnNjYWxlLCA1NCAqIHRoaXMubGF5b3V0LnNjYWxlKVxuICAgICAgLnNldERlcHRoKDU1KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnN0IHJheTogQ29zbWljUmF5SGF6YXJkID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFJheUlkKyssXG4gICAgICB4OiBzdGFydFgsXG4gICAgICB5OiBzdGFydFksXG4gICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICByYWRpdXM6IDI2ICogdGhpcy5sYXlvdXQuc2NhbGUsXG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICBzcHJpdGUsXG4gICAgfTtcblxuICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHAuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5uZXV0cmFsaXplQ29zbWljUmF5KHJheSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvc21pY1JheXMucHVzaChyYXkpO1xuICB9XG5cbiAgcHJpdmF0ZSBuZXV0cmFsaXplQ29zbWljUmF5KHJheTogQ29zbWljUmF5SGF6YXJkKTogdm9pZCB7XG4gICAgaWYgKCFyYXkuYWN0aXZlKSByZXR1cm47XG4gICAgcmF5LmFjdGl2ZSA9IGZhbHNlO1xuICAgIGxhYkF1ZGlvLnBsYXlSYXlDbGVhcigpO1xuICAgIHRoaXMuc2NvcmUgKz0gMzU7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHJheS54LCByYXkueSwgMHhiMzY2ZmYsIDE0KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHJheS54LCByYXkueSAtIDEwLCAnUkFZIFpBUFBFRCArMzUnLCAnI0Q2OTlGRicpO1xuICAgIHJheS5zcHJpdGU/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmNvc21pY1JheXMgPSB0aGlzLmNvc21pY1JheXMuZmlsdGVyKChyKSA9PiByLmFjdGl2ZSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckNvc21pY1JheXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMuY29zbWljUmF5cykge1xuICAgICAgci5zcHJpdGU/LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jb3NtaWNSYXlzID0gW107XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gSW5wdXQgKE1vdXNlIENsaWNrL0RyYWcsIFRvdWNoIFRhcC9EcmFnLCBLZXlib2FyZCwgSGFyZHdhcmUgR2FtZXBhZClcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmhlbHBWaXNpYmxlKSByZXR1cm47XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmZpbmRIb3RzcG90QXQocC54LCBwLnkpO1xuICAgICAgdGhpcy5ob3ZlcmVkSG90c3BvdElkID0gaGl0ID8gaGl0LmlkIDogbnVsbDtcblxuICAgICAgLy8gU3VwcG9ydCBkcmFnLWFjcm9zcyBjcm9zc2luZyBvdmVyIGluIFByb3BoYXNlIEkgYW5kIGRyYWctdG8tc3BsaXQgaW4gTWVpb3NpcyBJL0lJXG4gICAgICBpZiAocC5pc0Rvd24gJiYgdGhpcy5kcmFnZ2luZ0hvdHNwb3QpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocC54IC0gdGhpcy5kcmFnU3RhcnRYLCBwLnkgLSB0aGlzLmRyYWdTdGFydFkpO1xuICAgICAgICBpZiAoZGlzdCA+IDIyKSB7XG4gICAgICAgICAgY29uc3Qgc3BvdCA9IHRoaXMuZHJhZ2dpbmdIb3RzcG90O1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdIb3RzcG90ID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmFjdGl2YXRlSG90c3BvdChzcG90KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHZvaWQgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaGVscFZpc2libGUpIHJldHVybjtcblxuICAgICAgY29uc3QgaGl0ID0gdGhpcy5maW5kSG90c3BvdEF0KHAueCwgcC55KTtcbiAgICAgIGlmIChoaXQpIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0hvdHNwb3QgPSBoaXQ7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IHAueDtcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRZID0gcC55O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmhlbHBWaXNpYmxlKSB7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdIb3RzcG90ID0gbnVsbDtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdIb3RzcG90KSB7XG4gICAgICAgIGNvbnN0IHNwb3QgPSB0aGlzLmRyYWdnaW5nSG90c3BvdDtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0hvdHNwb3QgPSBudWxsO1xuICAgICAgICBjb25zdCBzdGlsbE5lYXIgPSBNYXRoLmh5cG90KHAueCAtIHNwb3QueCwgcC55IC0gc3BvdC55KSA8IE1hdGgubWF4KHNwb3Qudywgc3BvdC5oKSAqIDEuMTtcbiAgICAgICAgaWYgKHN0aWxsTmVhcikge1xuICAgICAgICAgIHRoaXMuYWN0aXZhdGVIb3RzcG90KHNwb3QpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIHZvaWQgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuaGVscFZpc2libGUpIHtcbiAgICAgICAgICB0aGlzLnRvZ2dsZUhlbHAoZmFsc2UpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdnYW1ldGVzJykge1xuICAgICAgICAgIHRoaXMuYWR2YW5jZVBoYXNlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3Byb3BoYXNlMScgJiYgdGhpcy5jcm9zc292ZXJzRG9uZSA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5hZHZhbmNlUGhhc2UoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICcxJykge1xuICAgICAgICB0aGlzLnVzZVBvd2VyVXAoJ2VuenltZScpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICcyJykge1xuICAgICAgICB0aGlzLnVzZVBvd2VyVXAoJ3JlcGFpcicpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICczJykge1xuICAgICAgICB0aGlzLnVzZVBvd2VyVXAoJ2JlYWNvbicpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdtJyB8fCBldi5rZXkgPT09ICdNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IGxhYkF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5odWRNdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnaCcgfHwgZXYua2V5ID09PSAnSCcgfHwgZXYua2V5ID09PSAnPycpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudG9nZ2xlSGVscCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kSG90c3BvdEF0KHg6IG51bWJlciwgeTogbnVtYmVyKTogSW50ZXJhY3RpdmVIb3RzcG90IHwgbnVsbCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaG90c3BvdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGggPSB0aGlzLmhvdHNwb3RzW2ldO1xuICAgICAgaWYgKE1hdGguYWJzKHggLSBoLngpIDw9IGgudyAvIDIgJiYgTWF0aC5hYnMoeSAtIGgueSkgPD0gaC5oIC8gMikge1xuICAgICAgICByZXR1cm4gaDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlSG90c3BvdChzcG90OiBJbnRlcmFjdGl2ZUhvdHNwb3QpOiB2b2lkIHtcbiAgICBpZiAoc3BvdC5raW5kID09PSAnY3Jvc3NvdmVyJyAmJiBzcG90LmxvY3VzSW5kZXggIT09IHVuZGVmaW5lZCkge1xuICAgICAgdGhpcy50cmlnZ2VyQ3Jvc3NvdmVyKHNwb3QucGFpckluZGV4LCBzcG90LmxvY3VzSW5kZXgpO1xuICAgIH0gZWxzZSBpZiAoc3BvdC5raW5kID09PSAnZmxpcCcpIHtcbiAgICAgIHRoaXMuZmxpcFBhaXIoc3BvdC5wYWlySW5kZXgpO1xuICAgIH0gZWxzZSBpZiAoc3BvdC5raW5kID09PSAnc3BsaXRNMScpIHtcbiAgICAgIHRoaXMuc3BsaXRQYWlyTTEoc3BvdC5wYWlySW5kZXgpO1xuICAgIH0gZWxzZSBpZiAoXG4gICAgICBzcG90LmtpbmQgPT09ICdzcGxpdE0yJyAmJlxuICAgICAgc3BvdC5jZWxsSW5kZXggIT09IHVuZGVmaW5lZCAmJlxuICAgICAgc3BvdC5jaHJvbUluZGV4ICE9PSB1bmRlZmluZWRcbiAgICApIHtcbiAgICAgIHRoaXMuc3BsaXRDaHJvbU0yKHNwb3QuY2VsbEluZGV4LCBzcG90LmNocm9tSW5kZXgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gLT0gZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjU7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAncHJvcGhhc2UxJykge1xuICAgICAgICAgIGNvbnN0IHBJZHggPSB0aGlzLmNyb3Nzb3ZlcnNEb25lICUgdGhpcy5wYWlycy5sZW5ndGg7XG4gICAgICAgICAgY29uc3QgbElkeCA9IHRoaXMuY3Jvc3NvdmVyc0RvbmUgJSA0O1xuICAgICAgICAgIHRoaXMudHJpZ2dlckNyb3Nzb3ZlcihwSWR4LCBsSWR4KTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbWVpb3NpczEnKSB7XG4gICAgICAgICAgY29uc3QgbmV4dCA9IHRoaXMucGFpcnMuZmluZEluZGV4KChwKSA9PiAhcC5zZXBhcmF0ZWQpO1xuICAgICAgICAgIGlmIChuZXh0ID49IDApIHRoaXMuc3BsaXRQYWlyTTEobmV4dCk7XG4gICAgICAgICAgZWxzZSB0aGlzLmFkdmFuY2VQaGFzZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMicpIHtcbiAgICAgICAgICBsZXQgYWN0ZWQgPSBmYWxzZTtcbiAgICAgICAgICBmb3IgKGxldCBjaSA9IDA7IGNpIDwgdGhpcy5kYXVnaHRlckNlbGxzLmxlbmd0aCAmJiAhYWN0ZWQ7IGNpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGlkeCA9IHRoaXMuZGF1Z2h0ZXJDZWxsc1tjaV0uY2hyb21vc29tZXMuZmluZEluZGV4KChjKSA9PiAhYy5zcGxpdEluTTIpO1xuICAgICAgICAgICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICAgICAgICAgIHRoaXMuc3BsaXRDaHJvbU0yKGNpLCBpZHgpO1xuICAgICAgICAgICAgICBhY3RlZCA9IHRydWU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICghYWN0ZWQpIHRoaXMuYWR2YW5jZVBoYXNlKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5hZHZhbmNlUGhhc2UoKTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgICAgICB0aGlzLnVzZVBvd2VyVXAoJ2VuenltZScpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1szXT8ucHJlc3NlZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgICAgICB0aGlzLnVzZVBvd2VyVXAoJ3JlcGFpcicpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgICAgICB0aGlzLmFkdmFuY2VQaGFzZSgpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gTWFpbiBTaW11bGF0aW9uICYgUmVuZGVyaW5nIExvb3BcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuYW5pbUNsb2NrICs9IGR0O1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZChkdCk7XG5cbiAgICAvLyBVcGRhdGUgYmFubmVyIHRpbWVvdXRcbiAgICBpZiAodGhpcy5hbGVydFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5hbGVydFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYWxlcnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWxlcnRDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHBhcnRpY2xlcyAmIGZsb2F0aW5nIHRleHRzXG4gICAgdGhpcy51cGRhdGVFZmZlY3RzKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmhlbHBWaXNpYmxlICYmIHRoaXMucGhhc2UgIT09ICdnYW1ldGVzJykge1xuICAgICAgY29uc3Qgc2xvd011bHQgPSB0aGlzLmVuenltZVRpbWVyID4gMCA/IDAuMzggOiAxLjA7XG5cbiAgICAgIGlmICh0aGlzLmVuenltZVRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmVuenltZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5lbnp5bWVUaW1lciAtIGR0KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnJ1c2hUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5ydXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnJ1c2hUaW1lciAtIGR0KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNvbWJvVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuY29tYm9UaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuY29tYm9UaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5jb21ibyA9IDE7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGhlcm1hbCBzdHJlc3M6IGluY3ViYXRpb24gaGVhdCByaXNlcyBnZW50bHksIHNwZWVkaW5nIHRpbWVyICYgc3BpbmRsZXNcbiAgICAgIGNvbnN0IGhlYXRSYXRlID0gKDAuMDQ1ICsgdGhpcy5yb3VuZCAqIDAuMDEyKSAqIHNsb3dNdWx0O1xuICAgICAgdGhpcy5oZWF0ID0gTWF0aC5taW4oNDIuNSwgdGhpcy5oZWF0ICsgaGVhdFJhdGUgKiBkdCk7XG4gICAgICBjb25zdCB0aGVybWFsU3BlZWRNdWx0ID0gMSArIE1hdGgubWF4KDAsIHRoaXMuaGVhdCAtIDM3LjApICogMC4xNDtcblxuICAgICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHQgKiB0aGVybWFsU3BlZWRNdWx0ICogc2xvd011bHQpO1xuICAgICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdUaGVybWFsIHN0cmVzcyBvdmVyaGVhdGVkIHRoZSBpbmN1YmF0aW9uIHNsaWRlIGJlZm9yZSBtZWlvc2lzIGNvbXBsZXRlZC4nKTtcbiAgICAgIH1cblxuICAgICAgLy8gT3NjaWxsYXRlIHNwaW5kbGUgdGltaW5nIHBoYXNlc1xuICAgICAgZm9yIChjb25zdCBwYWlyIG9mIHRoaXMucGFpcnMpIHtcbiAgICAgICAgaWYgKCFwYWlyLnNlcGFyYXRlZCkge1xuICAgICAgICAgIHBhaXIub3NjUGhhc2UgKz0gZHQgKiBwYWlyLm9zY1NwZWVkICogdGhlcm1hbFNwZWVkTXVsdCAqIHNsb3dNdWx0O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdGhpcy5kYXVnaHRlckNlbGxzKSB7XG4gICAgICAgIGZvciAoY29uc3QgY2hyb20gb2YgY2VsbC5jaHJvbW9zb21lcykge1xuICAgICAgICAgIGlmICghY2hyb20uc3BsaXRJbk0yKSB7XG4gICAgICAgICAgICBjaHJvbS5vc2NQaGFzZSArPSBkdCAqICgxLjcgKyB0aGlzLnJvdW5kICogMC4xNSkgKiB0aGVybWFsU3BlZWRNdWx0ICogc2xvd011bHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJhZGlhdGlvbiBEcmlmdCAoQ29zbWljIFJheXMpIGR1cmluZyBQcm9waGFzZSBJICYgTWVpb3NpcyBJXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3Byb3BoYXNlMScgfHwgdGhpcy5waGFzZSA9PT0gJ21laW9zaXMxJykge1xuICAgICAgICB0aGlzLnJheVNwYXduVGltZXIgLT0gZHQgKiBzbG93TXVsdDtcbiAgICAgICAgaWYgKHRoaXMucmF5U3Bhd25UaW1lciA8PSAwICYmIHRoaXMuY29zbWljUmF5cy5sZW5ndGggPCAyICsgTWF0aC5taW4oMiwgdGhpcy5yb3VuZCkpIHtcbiAgICAgICAgICB0aGlzLnNwYXduQ29zbWljUmF5KCk7XG4gICAgICAgICAgdGhpcy5yYXlTcGF3blRpbWVyID0gTWF0aC5tYXgoMi42LCA1LjIgLSB0aGlzLnJvdW5kICogMC40NSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCByYXkgb2YgdGhpcy5jb3NtaWNSYXlzKSB7XG4gICAgICAgIGlmICghcmF5LmFjdGl2ZSkgY29udGludWU7XG4gICAgICAgIHJheS54ICs9IHJheS52eCAqIGR0ICogc2xvd011bHQ7XG4gICAgICAgIHJheS55ICs9IHJheS52eSAqIGR0ICogc2xvd011bHQ7XG4gICAgICAgIGlmIChyYXkuc3ByaXRlKSB7XG4gICAgICAgICAgcmF5LnNwcml0ZS5zZXRQb3NpdGlvbihyYXkueCwgcmF5LnkpO1xuICAgICAgICAgIHJheS5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAyLjIgKiBzbG93TXVsdDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGNvbGxpc2lvbiB3aXRoIGNlbnRyYWwgY2VsbCB6b25lXG4gICAgICAgIGNvbnN0IGRpc3RUb0NlbnRlciA9IE1hdGguaHlwb3QocmF5LnggLSB0aGlzLmxheW91dC5jeCwgcmF5LnkgLSB0aGlzLmxheW91dC5jeSk7XG4gICAgICAgIGlmIChkaXN0VG9DZW50ZXIgPCA5MiAqIHRoaXMubGF5b3V0LnNjYWxlKSB7XG4gICAgICAgICAgcmF5LmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHJheS5zcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZUNvc21pY1JheUltcGFjdChyYXkueCwgcmF5LnkpO1xuICAgICAgICB9IGVsc2UgaWYgKFxuICAgICAgICAgIHJheS54IDwgLTgwIHx8XG4gICAgICAgICAgcmF5LnggPiB0aGlzLmxheW91dC53ICsgODAgfHxcbiAgICAgICAgICByYXkueSA8IC04MCB8fFxuICAgICAgICAgIHJheS55ID4gdGhpcy5sYXlvdXQuaCArIDgwXG4gICAgICAgICkge1xuICAgICAgICAgIHJheS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICByYXkuc3ByaXRlPy5kZXN0cm95KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuY29zbWljUmF5cyA9IHRoaXMuY29zbWljUmF5cy5maWx0ZXIoKHIpID0+IHIuYWN0aXZlKTtcblxuICAgICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBhY3RpdmUgZmx1b3Jlc2NlbmNlIG1pY3Jvc2NvcGUgc2NlbmVcbiAgICB0aGlzLnJlbmRlck1pY3Jvc2NvcGVTdGFnZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb3NtaWNSYXlJbXBhY3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsYWJBdWRpby5wbGF5RXJyb3IoKTtcbiAgICB0aGlzLmVuZXJneSA9IE1hdGgubWF4KDAsIHRoaXMuZW5lcmd5IC0gMTApO1xuICAgIHRoaXMudmlhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy52aWFiaWxpdHkgLSA2KTtcbiAgICB0aGlzLnNwYXduQnVyc3QoeCwgeSwgMHhmZjc3MzMsIDE4KTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncHJvcGhhc2UxJyAmJiB0aGlzLnBhaXJzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IHRhcmdldFBhaXIgPSB0aGlzLnBhaXJzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHRoaXMucGFpcnMubGVuZ3RoKV07XG4gICAgICBjb25zdCByZXMgPSBzY3JhbWJsZUxvY3VzQnlSYWRpYXRpb24odGFyZ2V0UGFpcik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHgsIHkgLSAxMiwgYFNDUkFNQkxFRCAke3Jlcy50cmFpdH0hYCwgJyNGRjk0NEQnKTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgICAgJ1JBRElBVElPTiBEUklGVCBJTVBBQ1QhJyxcbiAgICAgICAgYENvc21pYyByYXkgc2NyYW1ibGVkICR7cmVzLnRyYWl0fSBhbGxlbGUgKC0xMCUgRW5lcmd5KS4gVGFwIHJheXMgdG8gemFwIWAsXG4gICAgICAgIFBBTEVUVEUuYW1iZXIsXG4gICAgICAgIDIuMlxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh4LCB5IC0gMTIsICdSQURJQVRJT04gSElUIC0xMCUgRU5SRycsICcjRkY5NDREJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZW5lcmd5IDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdSYWRpYXRpb24gZHJpZnQgJiBjZWxsdWxhciBmYXRpZ3VlIGRyYWluZWQgYWxsIEFUUCByZXNlcnZlcy4nKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gU3RhZ2UgUmVuZGVyaW5nIHBlciBQaGFzZVxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuICBwcml2YXRlIHJlc2V0V29ybGRMYWJlbHMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLndvcmxkTGFiZWxDb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLndvcmxkTGFiZWxQb29sW2ldLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLndvcmxkTGFiZWxDb3VudCA9IDA7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlV29ybGRMYWJlbChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGZvbnRTaXplID0gMTIsXG4gICAgYm9sZCA9IHRydWUsXG4gICAgYmc/OiBzdHJpbmdcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQge1xuICAgIGxldCBsYmw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGlmICh0aGlzLndvcmxkTGFiZWxDb3VudCA8IHRoaXMud29ybGRMYWJlbFBvb2wubGVuZ3RoKSB7XG4gICAgICBsYmwgPSB0aGlzLndvcmxkTGFiZWxQb29sW3RoaXMud29ybGRMYWJlbENvdW50XTtcbiAgICB9IGVsc2Uge1xuICAgICAgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBcIidTcGFjZSBNb25vJywgbW9ub3NwYWNlXCIsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNGRkZGRkYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDMyKTtcbiAgICAgIHRoaXMud29ybGRMYWJlbFBvb2wucHVzaChsYmwpO1xuICAgIH1cbiAgICB0aGlzLndvcmxkTGFiZWxDb3VudCsrO1xuICAgIGxibFxuICAgICAgLnNldFBvc2l0aW9uKHgsIHkpXG4gICAgICAuc2V0VGV4dCh0ZXh0KVxuICAgICAgLnNldENvbG9yKGNvbG9yKVxuICAgICAgLnNldEZvbnRTaXplKGAke2ZvbnRTaXplfXB4YClcbiAgICAgIC5zZXRGb250U3R5bGUoYm9sZCA/ICdib2xkJyA6ICdub3JtYWwnKVxuICAgICAgLnNldEJhY2tncm91bmRDb2xvcihiZyA/PyAnJylcbiAgICAgIC5zZXRQYWRkaW5nKGJnID8geyB4OiA2LCB5OiAyIH0gOiB7IHg6IDAsIHk6IDAgfSlcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHJldHVybiBsYmw7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1pY3Jvc2NvcGVTdGFnZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5maWVsZEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgdGhpcy5ob3RzcG90cyA9IFtdO1xuICAgIHRoaXMucmVzZXRXb3JsZExhYmVscygpO1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VudHJvc29tZXMpIHtcbiAgICAgIGMuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnJlbmRlclRpdGxlQmFja2Ryb3AoZyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRW56eW1lIHNsb3dkb3duIGZpZWxkIGF1cmFcbiAgICBpZiAodGhpcy5lbnp5bWVUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4xMiArIDAuMDUgKiBNYXRoLnNpbih0aGlzLmFuaW1DbG9jayAqIDUpO1xuICAgICAgZy5maWxsU3R5bGUoUEFMRVRURS5lbWVyYWxkLCBwdWxzZSk7XG4gICAgICBnLmZpbGxDaXJjbGUodGhpcy5sYXlvdXQuY3gsIHRoaXMubGF5b3V0LmN5LCBNYXRoLm1pbih0aGlzLmxheW91dC5wbGF5VywgdGhpcy5sYXlvdXQucGxheUgpICogMC40OCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIFBBTEVUVEUuZW1lcmFsZCwgMC41NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLmxheW91dC5jeCwgdGhpcy5sYXlvdXQuY3ksIE1hdGgubWluKHRoaXMubGF5b3V0LnBsYXlXLCB0aGlzLmxheW91dC5wbGF5SCkgKiAwLjQ4KTtcbiAgICB9XG5cbiAgICAvLyBHZW5lLVN5bnRoZXNpcyBSdXNoIGdvbGRlbiBwZXJpbWV0ZXIgcHVsc2VcbiAgICBpZiAodGhpcy5ydXNoVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMzUgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5hbmltQ2xvY2sgKiA5KTtcbiAgICAgIGcubGluZVN0eWxlKDQsIFBBTEVUVEUubXV0YXRpb24sIHB1bHNlKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgIDEwLFxuICAgICAgICB0aGlzLmxheW91dC50b3BIICsgNixcbiAgICAgICAgdGhpcy5sYXlvdXQudyAtIDIwLFxuICAgICAgICB0aGlzLmxheW91dC5oIC0gdGhpcy5sYXlvdXQudG9wSCAtIHRoaXMubGF5b3V0LmJvdEggLSAxMixcbiAgICAgICAgMTRcbiAgICAgICk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwcm9waGFzZTEnKSB7XG4gICAgICB0aGlzLnJlbmRlclByb3BoYXNlMShnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdtZWlvc2lzMScpIHtcbiAgICAgIHRoaXMucmVuZGVyTWVpb3NpczEoZyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbWVpb3NpczInKSB7XG4gICAgICB0aGlzLnJlbmRlck1laW9zaXMyKGcpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2dhbWV0ZXMnKSB7XG4gICAgICB0aGlzLnJlbmRlckdhbWV0ZXNTdGFnZShnKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckVmZmVjdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVCYWNrZHJvcChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgc2NhbGUgfSA9IHRoaXMubGF5b3V0O1xuICAgIGRyYXdDZWxsTWVtYnJhbmUoZywgY3gsIGN5LCAzMTAgKiBzY2FsZSwgMjAwICogc2NhbGUsIDB4MjI5OWZmLCAwLjU1KTtcblxuICAgIGNvbnN0IGRyaWZ0MSA9IE1hdGguc2luKHRoaXMuYW5pbUNsb2NrICogMS4xKSAqIDE0ICogc2NhbGU7XG4gICAgY29uc3QgZHJpZnQyID0gTWF0aC5jb3ModGhpcy5hbmltQ2xvY2sgKiAwLjkpICogMTQgKiBzY2FsZTtcblxuICAgIGlmICh0aGlzLnRpdGxlUGFpcnMubGVuZ3RoID49IDIpIHtcbiAgICAgIGRyYXdEdXBsaWNhdGVkQ2hyb21vc29tZShcbiAgICAgICAgZyxcbiAgICAgICAgdGhpcy50aXRsZVBhaXJzWzBdLm1hdGVybmFsLFxuICAgICAgICBjeCAtIDE5MCAqIHNjYWxlLFxuICAgICAgICBjeSArIGRyaWZ0MSxcbiAgICAgICAgMTUgKiBzY2FsZSxcbiAgICAgICAgMTQ1ICogc2NhbGUsXG4gICAgICAgIDI0ICogc2NhbGVcbiAgICAgICk7XG4gICAgICBkcmF3RHVwbGljYXRlZENocm9tb3NvbWUoXG4gICAgICAgIGcsXG4gICAgICAgIHRoaXMudGl0bGVQYWlyc1swXS5wYXRlcm5hbCxcbiAgICAgICAgY3ggLSAxMjAgKiBzY2FsZSxcbiAgICAgICAgY3kgLSBkcmlmdDEsXG4gICAgICAgIDE1ICogc2NhbGUsXG4gICAgICAgIDE0NSAqIHNjYWxlLFxuICAgICAgICAyNCAqIHNjYWxlXG4gICAgICApO1xuICAgICAgZHJhd0R1cGxpY2F0ZWRDaHJvbW9zb21lKFxuICAgICAgICBnLFxuICAgICAgICB0aGlzLnRpdGxlUGFpcnNbMV0ubWF0ZXJuYWwsXG4gICAgICAgIGN4ICsgMTIwICogc2NhbGUsXG4gICAgICAgIGN5ICsgZHJpZnQyLFxuICAgICAgICAxNSAqIHNjYWxlLFxuICAgICAgICAxNDUgKiBzY2FsZSxcbiAgICAgICAgMjQgKiBzY2FsZVxuICAgICAgKTtcbiAgICAgIGRyYXdEdXBsaWNhdGVkQ2hyb21vc29tZShcbiAgICAgICAgZyxcbiAgICAgICAgdGhpcy50aXRsZVBhaXJzWzFdLnBhdGVybmFsLFxuICAgICAgICBjeCArIDE5MCAqIHNjYWxlLFxuICAgICAgICBjeSAtIGRyaWZ0MixcbiAgICAgICAgMTUgKiBzY2FsZSxcbiAgICAgICAgMTQ1ICogc2NhbGUsXG4gICAgICAgIDI0ICogc2NhbGVcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQcm9waGFzZTEoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3ksIHNjYWxlLCBwbGF5VywgcGxheUggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHJ4ID0gTWF0aC5taW4ocGxheVcgKiAwLjQ3LCAzNzAgKiBzY2FsZSk7XG4gICAgY29uc3QgcnkgPSBNYXRoLm1pbihwbGF5SCAqIDAuNDYsIDIwNSAqIHNjYWxlKTtcblxuICAgIGRyYXdDZWxsTWVtYnJhbmUoZywgY3gsIGN5LCByeCwgcnksIDB4MmE4Y2ZmLCAwLjkyKTtcblxuICAgIC8vIFN1YnRsZSBudWNsZWFyIGVudmVsb3BlIGRhc2hlZCByaW5nXG4gICAgZy5saW5lU3R5bGUoMS41LCAweDUyYzdmZiwgMC4zKTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3gsIGN5LCByeCAqIDEuNzIsIHJ5ICogMS42Nik7XG5cbiAgICBjb25zdCBjb3VudCA9IHRoaXMucGFpcnMubGVuZ3RoO1xuICAgIGNvbnN0IHBhaXJTcGFuID0gTWF0aC5taW4oMjM1ICogc2NhbGUsIChyeCAqIDEuNjUpIC8gY291bnQpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IGN4IC0gKChjb3VudCAtIDEpICogcGFpclNwYW4pIC8gMjtcbiAgICBjb25zdCBjaHJvbVcgPSBNYXRoLm1heCgxMCwgMTUgKiBzY2FsZSk7XG4gICAgY29uc3QgY2hyb21IID0gTWF0aC5taW4ocnkgKiAxLjMyLCAxOTYgKiBzY2FsZSk7XG4gICAgY29uc3Qgc2lzdGVyR2FwID0gY2hyb21XICogMS41NTtcbiAgICBjb25zdCBob21vbG9nR2FwID0gY2hyb21XICogNC40O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwYWlyID0gdGhpcy5wYWlyc1tpXTtcbiAgICAgIGNvbnN0IHB4ID0gc3RhcnRYICsgaSAqIHBhaXJTcGFuO1xuICAgICAgY29uc3QgcHkgPSBjeSArIDYgKiBzY2FsZTtcblxuICAgICAgLy8gUGFpciBoZWFkZXIgbGFiZWxcbiAgICAgIHRoaXMucGxhY2VXb3JsZExhYmVsKFxuICAgICAgICBweCxcbiAgICAgICAgcHkgLSBjaHJvbUggLyAyIC0gMjIgKiBzY2FsZSxcbiAgICAgICAgYCR7cGFpci5uYW1lLnNwbGl0KCcgJylbMF19ICR7cGFpci5wYWlySWQgKyAxfWAsXG4gICAgICAgICcjOUJENEZGJyxcbiAgICAgICAgTWF0aC5tYXgoMTEsIE1hdGgucm91bmQoMTIgKiBzY2FsZSkpXG4gICAgICApO1xuXG4gICAgICBjb25zdCBtYXRYID0gcHggLSBob21vbG9nR2FwICogMC41O1xuICAgICAgY29uc3QgcGF0WCA9IHB4ICsgaG9tb2xvZ0dhcCAqIDAuNTtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdmVyZWQgbG9jdXMgZm9yIGhpZ2hsaWdodFxuICAgICAgbGV0IGhvdExvY3VzID0gLTE7XG4gICAgICBmb3IgKGxldCBsaSA9IDA7IGxpIDwgNDsgbGkrKykge1xuICAgICAgICBpZiAodGhpcy5ob3ZlcmVkSG90c3BvdElkID09PSBgeG9fJHtpfV8ke2xpfWApIGhvdExvY3VzID0gbGk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG1hdFB0cyA9IGRyYXdEdXBsaWNhdGVkQ2hyb21vc29tZShcbiAgICAgICAgZyxcbiAgICAgICAgcGFpci5tYXRlcm5hbCxcbiAgICAgICAgbWF0WCxcbiAgICAgICAgcHksXG4gICAgICAgIGNocm9tVyxcbiAgICAgICAgY2hyb21ILFxuICAgICAgICBzaXN0ZXJHYXAsXG4gICAgICAgIGhvdExvY3VzXG4gICAgICApO1xuICAgICAgY29uc3QgcGF0UHRzID0gZHJhd0R1cGxpY2F0ZWRDaHJvbW9zb21lKFxuICAgICAgICBnLFxuICAgICAgICBwYWlyLnBhdGVybmFsLFxuICAgICAgICBwYXRYLFxuICAgICAgICBweSxcbiAgICAgICAgY2hyb21XLFxuICAgICAgICBjaHJvbUgsXG4gICAgICAgIHNpc3RlckdhcCxcbiAgICAgICAgaG90TG9jdXNcbiAgICAgICk7XG5cbiAgICAgIC8vIERyYXcgaW50ZXJhY3RpdmUgQ3Jvc3NpbmcgT3ZlciAoQ2hpYXNtYSkgYnJpZGdlcyBiZXR3ZWVuIGlubmVyIGNocm9tYXRpZHNcbiAgICAgIGZvciAobGV0IGxpID0gMDsgbGkgPCA0OyBsaSsrKSB7XG4gICAgICAgIGNvbnN0IGxlZnRQdCA9IG1hdFB0cy5yaWdodExvY2lbbGldO1xuICAgICAgICBjb25zdCByaWdodFB0ID0gcGF0UHRzLmxlZnRMb2NpW2xpXTtcbiAgICAgICAgY29uc3QgbWlkWCA9IChsZWZ0UHQueCArIHJpZ2h0UHQueCkgLyAyO1xuICAgICAgICBjb25zdCBtaWRZID0gKGxlZnRQdC55ICsgcmlnaHRQdC55KSAvIDI7XG4gICAgICAgIGNvbnN0IHNwb3RJZCA9IGB4b18ke2l9XyR7bGl9YDtcbiAgICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkSG90c3BvdElkID09PSBzcG90SWQ7XG4gICAgICAgIGNvbnN0IGNyb3NzZWQgPSBwYWlyLmNyb3NzZWRMb2NpW2xpXTtcblxuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5hbmltQ2xvY2sgKiA0LjIgKyBpICsgbGkgKiAwLjkpO1xuICAgICAgICBjb25zdCBicmlkZ2VDb2xvciA9IGNyb3NzZWQgPyBQQUxFVFRFLm11dGF0aW9uIDogaXNIb3ZlcmVkID8gMHhmZmZmZmYgOiBQQUxFVFRFLmVtZXJhbGQ7XG5cbiAgICAgICAgLy8gR2xvd2luZyBYIGNoaWFzbWEgYXJjIGJldHdlZW4gaW5uZXIgY2hyb21hdGlkc1xuICAgICAgICBnLmxpbmVTdHlsZShpc0hvdmVyZWQgPyAzLjIgOiAyLCBicmlkZ2VDb2xvciwgaXNIb3ZlcmVkID8gMC45NSA6IHB1bHNlKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8obGVmdFB0LnggKyBjaHJvbVcgKiAwLjQsIGxlZnRQdC55IC0gNiAqIHNjYWxlKTtcbiAgICAgICAgZy5saW5lVG8ocmlnaHRQdC54IC0gY2hyb21XICogMC40LCByaWdodFB0LnkgKyA2ICogc2NhbGUpO1xuICAgICAgICBnLm1vdmVUbyhsZWZ0UHQueCArIGNocm9tVyAqIDAuNCwgbGVmdFB0LnkgKyA2ICogc2NhbGUpO1xuICAgICAgICBnLmxpbmVUbyhyaWdodFB0LnggLSBjaHJvbVcgKiAwLjQsIHJpZ2h0UHQueSAtIDYgKiBzY2FsZSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIENlbnRyYWwgY2xpY2thYmxlIGJyaWRnZSBub2RlXG4gICAgICAgIGNvbnN0IG5vZGVSID0gTWF0aC5tYXgoOSwgKGlzSG92ZXJlZCA/IDEzIDogMTAuNSkgKiBzY2FsZSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKGNyb3NzZWQgPyAweDJmM2IxMCA6IDB4MGIyMzQyLCAwLjk1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKG1pZFgsIG1pZFksIG5vZGVSKTtcbiAgICAgICAgZy5saW5lU3R5bGUoaXNIb3ZlcmVkID8gMi40IDogMS42LCBicmlkZ2VDb2xvciwgMC45NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKG1pZFgsIG1pZFksIG5vZGVSKTtcblxuICAgICAgICAvLyBBbGxlbGUgbGV0dGVyIGluc2lkZSB0aGUgbm9kZVxuICAgICAgICBjb25zdCBtYXRBbGxlbGUgPSBwYWlyLm1hdGVybmFsLmNocm9tYXRpZHNbMV0uYWxsZWxlc1tsaV07XG4gICAgICAgIHRoaXMucGxhY2VXb3JsZExhYmVsKFxuICAgICAgICAgIG1pZFgsXG4gICAgICAgICAgbWlkWSxcbiAgICAgICAgICBtYXRBbGxlbGUubGFiZWwsXG4gICAgICAgICAgbWF0QWxsZWxlLm11dGF0ZWQgPyAnI0U0RkYzRCcgOiAnI0ZGRkZGRicsXG4gICAgICAgICAgTWF0aC5tYXgoMTAsIE1hdGgucm91bmQoMTEgKiBzY2FsZSkpXG4gICAgICAgICk7XG5cbiAgICAgICAgdGhpcy5ob3RzcG90cy5wdXNoKHtcbiAgICAgICAgICBpZDogc3BvdElkLFxuICAgICAgICAgIGtpbmQ6ICdjcm9zc292ZXInLFxuICAgICAgICAgIHg6IG1pZFgsXG4gICAgICAgICAgeTogbWlkWSxcbiAgICAgICAgICB3OiBNYXRoLm1heCg0NCwgaG9tb2xvZ0dhcCAqIDAuOTUpLFxuICAgICAgICAgIGg6IE1hdGgubWF4KDM4LCAoY2hyb21IIC8gNCkgKiAwLjk1KSxcbiAgICAgICAgICBwYWlySW5kZXg6IGksXG4gICAgICAgICAgbG9jdXNJbmRleDogbGksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTWVpb3NpczEoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3ksIHNjYWxlLCBwbGF5VywgcGxheUggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHJ4ID0gTWF0aC5taW4ocGxheVcgKiAwLjQ2LCAzNzUgKiBzY2FsZSk7XG4gICAgY29uc3QgcnkgPSBNYXRoLm1pbihwbGF5SCAqIDAuNDUsIDIwMCAqIHNjYWxlKTtcblxuICAgIGRyYXdDZWxsTWVtYnJhbmUoZywgY3gsIGN5LCByeCwgcnksIDB4Mzg5OGZmLCAwLjkyKTtcblxuICAgIC8vIE1ldGFwaGFzZSBJIFBsYXRlICh2ZXJ0aWNhbCBkYXNoZWQgZXF1YXRvcilcbiAgICBkcmF3RGFzaGVkTGluZShnLCBjeCwgY3kgLSByeSArIDE0LCBjeCwgY3kgKyByeSAtIDE0LCAweDRkZTZmZiwgMC40OCwgOCwgOCk7XG4gICAgdGhpcy5wbGFjZVdvcmxkTGFiZWwoY3gsIGN5IC0gcnkgLSAxNCwgJ01FVEFQSEFTRSBJIFBMQVRFJywgJyM2Q0RGRkYnLCBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCgxMSAqIHNjYWxlKSkpO1xuXG4gICAgLy8gTGVmdCBhbmQgUmlnaHQgQ2VudHJvc29tZXMgKHNwaW5kbGUgcG9sZXMpXG4gICAgY29uc3QgbGVmdFBvbGVYID0gY3ggLSByeCArIDM0ICogc2NhbGU7XG4gICAgY29uc3QgcmlnaHRQb2xlWCA9IGN4ICsgcnggLSAzNCAqIHNjYWxlO1xuICAgIGNvbnN0IHBvbGVTaXplID0gTWF0aC5tYXgoNDAsIDYyICogc2NhbGUpO1xuXG4gICAgdGhpcy5jZW50cm9zb21lc1swXS5zZXRQb3NpdGlvbihsZWZ0UG9sZVgsIGN5KS5zZXREaXNwbGF5U2l6ZShwb2xlU2l6ZSwgcG9sZVNpemUpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5jZW50cm9zb21lc1swXS5yb3RhdGlvbiA9IHRoaXMuYW5pbUNsb2NrICogMC4zNTtcbiAgICB0aGlzLmNlbnRyb3NvbWVzWzFdLnNldFBvc2l0aW9uKHJpZ2h0UG9sZVgsIGN5KS5zZXREaXNwbGF5U2l6ZShwb2xlU2l6ZSwgcG9sZVNpemUpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5jZW50cm9zb21lc1sxXS5yb3RhdGlvbiA9IC10aGlzLmFuaW1DbG9jayAqIDAuMzU7XG5cbiAgICBjb25zdCBjb3VudCA9IHRoaXMucGFpcnMubGVuZ3RoO1xuICAgIGNvbnN0IHJvd1N0ZXAgPSBNYXRoLm1pbigxMTUgKiBzY2FsZSwgKHJ5ICogMS42MikgLyBjb3VudCk7XG4gICAgY29uc3Qgc3RhcnRZID0gY3kgLSAoKGNvdW50IC0gMSkgKiByb3dTdGVwKSAvIDI7XG4gICAgY29uc3QgY2hyb21XID0gTWF0aC5tYXgoOSwgMTIgKiBzY2FsZSk7XG4gICAgY29uc3QgY2hyb21IID0gTWF0aC5taW4ocm93U3RlcCAqIDAuNzIsIDc4ICogc2NhbGUpO1xuICAgIGNvbnN0IHNpc3RlckdhcCA9IGNocm9tVyAqIDEuNDU7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHBhaXIgPSB0aGlzLnBhaXJzW2ldO1xuICAgICAgY29uc3QgcHkgPSBzdGFydFkgKyBpICogcm93U3RlcDtcblxuICAgICAgY29uc3QgbGVmdENocm9tID0gcGFpci5mbGlwcGVkID8gcGFpci5wYXRlcm5hbCA6IHBhaXIubWF0ZXJuYWw7XG4gICAgICBjb25zdCByaWdodENocm9tID0gcGFpci5mbGlwcGVkID8gcGFpci5tYXRlcm5hbCA6IHBhaXIucGF0ZXJuYWw7XG5cbiAgICAgIGlmICghcGFpci5zZXBhcmF0ZWQpIHtcbiAgICAgICAgY29uc3Qgb3NjID0gTWF0aC5zaW4ocGFpci5vc2NQaGFzZSk7XG4gICAgICAgIGNvbnN0IGFsaWduZWQgPSB0aGlzLmlzT3NjQWxpZ25lZChwYWlyLm9zY1BoYXNlKTtcbiAgICAgICAgY29uc3Qgd29iYmxlWCA9ICgxIC0gTWF0aC5hYnMob3NjKSkgKiA4ICogc2NhbGUgKiBNYXRoLmNvcyhwYWlyLm9zY1BoYXNlKTtcbiAgICAgICAgY29uc3QgcGFpck9mZnNldCA9IDM4ICogc2NhbGU7XG4gICAgICAgIGNvbnN0IGx4ID0gY3ggLSBwYWlyT2Zmc2V0ICsgd29iYmxlWDtcbiAgICAgICAgY29uc3QgcnhQb3MgPSBjeCArIHBhaXJPZmZzZXQgKyB3b2JibGVYO1xuXG4gICAgICAgIC8vIFNwaW5kbGUgZmliZXJzIGZyb20gcG9sZXMgdG8ga2luZXRvY2hvcmVzXG4gICAgICAgIGRyYXdTcGluZGxlRmliZXIoZywgbGVmdFBvbGVYLCBjeSwgbHgsIHB5LCBhbGlnbmVkID8gUEFMRVRURS5lbWVyYWxkIDogUEFMRVRURS5hbWJlciwgMC42NSk7XG4gICAgICAgIGRyYXdTcGluZGxlRmliZXIoZywgcmlnaHRQb2xlWCwgY3ksIHJ4UG9zLCBweSwgYWxpZ25lZCA/IFBBTEVUVEUuZW1lcmFsZCA6IFBBTEVUVEUuYW1iZXIsIDAuNjUpO1xuXG4gICAgICAgIGRyYXdEdXBsaWNhdGVkQ2hyb21vc29tZShnLCBsZWZ0Q2hyb20sIGx4LCBweSwgY2hyb21XLCBjaHJvbUgsIHNpc3RlckdhcCk7XG4gICAgICAgIGRyYXdEdXBsaWNhdGVkQ2hyb21vc29tZShnLCByaWdodENocm9tLCByeFBvcywgcHksIGNocm9tVywgY2hyb21ILCBzaXN0ZXJHYXApO1xuXG4gICAgICAgIC8vIENlbnRyYWwgU1BMSVQgdGFyZ2V0IHJpbmcgKHB1bHNpbmcgZ3JlZW4gd2hlbiBhbGlnbmVkLCByZWQvYW1iZXIgd2hlbiBtaXNhbGlnbmVkKVxuICAgICAgICBjb25zdCByaW5nQ29sb3IgPSBhbGlnbmVkID8gUEFMRVRURS5lbWVyYWxkIDogUEFMRVRURS5kYW5nZXI7XG4gICAgICAgIGNvbnN0IHJpbmdSID0gKDE3ICsgNCAqIE1hdGguYWJzKG9zYykpICogc2NhbGU7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MDkxNzM0LCAwLjkyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGN4LCBweSwgMTYgKiBzY2FsZSk7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIHJpbmdDb2xvciwgMC45NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBweSwgcmluZ1IpO1xuXG4gICAgICAgIHRoaXMucGxhY2VXb3JsZExhYmVsKFxuICAgICAgICAgIGN4LFxuICAgICAgICAgIHB5LFxuICAgICAgICAgICdTUExJVCcsXG4gICAgICAgICAgYWxpZ25lZCA/ICcjMjhGNUE4JyA6ICcjRkY1QTZFJyxcbiAgICAgICAgICBNYXRoLm1heCg5LCBNYXRoLnJvdW5kKDEwICogc2NhbGUpKVxuICAgICAgICApO1xuXG4gICAgICAgIHRoaXMuaG90c3BvdHMucHVzaCh7XG4gICAgICAgICAgaWQ6IGBzcGxpdDFfJHtpfWAsXG4gICAgICAgICAga2luZDogJ3NwbGl0TTEnLFxuICAgICAgICAgIHg6IGN4LFxuICAgICAgICAgIHk6IHB5LFxuICAgICAgICAgIHc6IE1hdGgubWF4KDU0LCA2MiAqIHNjYWxlKSxcbiAgICAgICAgICBoOiBNYXRoLm1heCg0NiwgNTIgKiBzY2FsZSksXG4gICAgICAgICAgcGFpckluZGV4OiBpLFxuICAgICAgICAgIGlzQ2xlYW5Ob3c6IGFsaWduZWQsXG4gICAgICAgIH0pO1xuXG4gICAgICAgIC8vIEZMSVAgYnV0dG9uIHRvIHRoZSBsZWZ0LXNpZGUgb2YgdGhlIHBhaXIgKEluZGVwZW5kZW50IEFzc29ydG1lbnQpXG4gICAgICAgIGNvbnN0IGZsaXBYID0gY3ggLSAxMTIgKiBzY2FsZTtcbiAgICAgICAgY29uc3QgZmxpcEhvdmVyZWQgPSB0aGlzLmhvdmVyZWRIb3RzcG90SWQgPT09IGBmbGlwXyR7aX1gO1xuICAgICAgICBnLmZpbGxTdHlsZShmbGlwSG92ZXJlZCA/IDB4MWIzNzZiIDogMHgwZjIwNDgsIDAuOTQpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChmbGlwWCAtIDMwICogc2NhbGUsIHB5IC0gMTUgKiBzY2FsZSwgNjAgKiBzY2FsZSwgMzAgKiBzY2FsZSwgOCk7XG4gICAgICAgIGcubGluZVN0eWxlKDEuNiwgUEFMRVRURS5zcGluZGxlLCBmbGlwSG92ZXJlZCA/IDEgOiAwLjc4KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChmbGlwWCAtIDMwICogc2NhbGUsIHB5IC0gMTUgKiBzY2FsZSwgNjAgKiBzY2FsZSwgMzAgKiBzY2FsZSwgOCk7XG5cbiAgICAgICAgdGhpcy5wbGFjZVdvcmxkTGFiZWwoXG4gICAgICAgICAgZmxpcFgsXG4gICAgICAgICAgcHksXG4gICAgICAgICAgJ1x1MjFDNCBGTElQJyxcbiAgICAgICAgICAnI0ZGRTA2NicsXG4gICAgICAgICAgTWF0aC5tYXgoMTAsIE1hdGgucm91bmQoMTEgKiBzY2FsZSkpXG4gICAgICAgICk7XG5cbiAgICAgICAgdGhpcy5ob3RzcG90cy5wdXNoKHtcbiAgICAgICAgICBpZDogYGZsaXBfJHtpfWAsXG4gICAgICAgICAga2luZDogJ2ZsaXAnLFxuICAgICAgICAgIHg6IGZsaXBYLFxuICAgICAgICAgIHk6IHB5LFxuICAgICAgICAgIHc6IE1hdGgubWF4KDU4LCA2NiAqIHNjYWxlKSxcbiAgICAgICAgICBoOiBNYXRoLm1heCg0NCwgNDQgKiBzY2FsZSksXG4gICAgICAgICAgcGFpckluZGV4OiBpLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFNlcGFyYXRlZCBob21vbG9ncyBwdWxsZWQgdG93YXJkIG9wcG9zaXRlIHBvbGVzIChvciBzYW1lIHBvbGUgb24gbm9uZGlzanVuY3Rpb24hKVxuICAgICAgICBjb25zdCBsZWZ0RGVzdCA9IGxlZnRQb2xlWCArIDc4ICogc2NhbGU7XG4gICAgICAgIGNvbnN0IHJpZ2h0RGVzdCA9IHJpZ2h0UG9sZVggLSA3OCAqIHNjYWxlO1xuXG4gICAgICAgIGlmICghcGFpci5tMUVycm9yKSB7XG4gICAgICAgICAgZHJhd1NwaW5kbGVGaWJlcihnLCBsZWZ0UG9sZVgsIGN5LCBsZWZ0RGVzdCwgcHksIFBBTEVUVEUuZW1lcmFsZCwgMC40KTtcbiAgICAgICAgICBkcmF3U3BpbmRsZUZpYmVyKGcsIHJpZ2h0UG9sZVgsIGN5LCByaWdodERlc3QsIHB5LCBQQUxFVFRFLmVtZXJhbGQsIDAuNCk7XG4gICAgICAgICAgZHJhd0R1cGxpY2F0ZWRDaHJvbW9zb21lKGcsIGxlZnRDaHJvbSwgbGVmdERlc3QsIHB5LCBjaHJvbVcsIGNocm9tSCwgc2lzdGVyR2FwKTtcbiAgICAgICAgICBkcmF3RHVwbGljYXRlZENocm9tb3NvbWUoZywgcmlnaHRDaHJvbSwgcmlnaHREZXN0LCBweSwgY2hyb21XLCBjaHJvbUgsIHNpc3RlckdhcCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgZGVzdFggPSBwYWlyLm0xRXJyb3JTaWRlID09PSAnbGVmdCcgPyBsZWZ0RGVzdCA6IHJpZ2h0RGVzdDtcbiAgICAgICAgICBjb25zdCBwb2xlWCA9IHBhaXIubTFFcnJvclNpZGUgPT09ICdsZWZ0JyA/IGxlZnRQb2xlWCA6IHJpZ2h0UG9sZVg7XG4gICAgICAgICAgZHJhd1NwaW5kbGVGaWJlcihnLCBwb2xlWCwgY3ksIGRlc3RYLCBweSwgUEFMRVRURS5kYW5nZXIsIDAuNzUpO1xuICAgICAgICAgIGRyYXdEdXBsaWNhdGVkQ2hyb21vc29tZShnLCBsZWZ0Q2hyb20sIGRlc3RYIC0gMTggKiBzY2FsZSwgcHksIGNocm9tVywgY2hyb21ILCBzaXN0ZXJHYXApO1xuICAgICAgICAgIGRyYXdEdXBsaWNhdGVkQ2hyb21vc29tZShnLCByaWdodENocm9tLCBkZXN0WCArIDE4ICogc2NhbGUsIHB5LCBjaHJvbVcsIGNocm9tSCwgc2lzdGVyR2FwKTtcbiAgICAgICAgICB0aGlzLnBsYWNlV29ybGRMYWJlbChcbiAgICAgICAgICAgIGRlc3RYLFxuICAgICAgICAgICAgcHkgLSBjaHJvbUggKiAwLjYsXG4gICAgICAgICAgICAnVFJJU09NWSEnLFxuICAgICAgICAgICAgJyNGRjQ2NUEnLFxuICAgICAgICAgICAgTWF0aC5tYXgoMTAsIE1hdGgucm91bmQoMTEgKiBzY2FsZSkpLFxuICAgICAgICAgICAgdHJ1ZSxcbiAgICAgICAgICAgICcjMkIwQTE2J1xuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck1laW9zaXMyKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyk6IHZvaWQge1xuICAgIGNvbnN0IHsgY3gsIGN5LCBzY2FsZSwgcGxheVcsIHBsYXlIIH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjZWxsUnggPSBNYXRoLm1pbihwbGF5VyAqIDAuMjI1LCAxOTUgKiBzY2FsZSk7XG4gICAgY29uc3QgY2VsbFJ5ID0gTWF0aC5taW4ocGxheUggKiAwLjQ1LCAyMDAgKiBzY2FsZSk7XG4gICAgY29uc3QgY2VsbE9mZnNldFggPSBNYXRoLm1pbihwbGF5VyAqIDAuMjQ1LCAyMTAgKiBzY2FsZSk7XG4gICAgY29uc3QgcG9sZVNpemUgPSBNYXRoLm1heCgzNCwgNDggKiBzY2FsZSk7XG5cbiAgICBmb3IgKGxldCBjaSA9IDA7IGNpIDwgMjsgY2krKykge1xuICAgICAgY29uc3QgY2VsbCA9IHRoaXMuZGF1Z2h0ZXJDZWxsc1tjaV07XG4gICAgICBjb25zdCBjZWxsWCA9IGNpID09PSAwID8gY3ggLSBjZWxsT2Zmc2V0WCA6IGN4ICsgY2VsbE9mZnNldFg7XG4gICAgICBjb25zdCBjZWxsWSA9IGN5O1xuXG4gICAgICBjb25zdCBoYXNQbG9pZHlJc3N1ZSA9IGNlbGwuY2hyb21vc29tZXMubGVuZ3RoICE9PSB0aGlzLnBhaXJzLmxlbmd0aDtcbiAgICAgIGRyYXdDZWxsTWVtYnJhbmUoXG4gICAgICAgIGcsXG4gICAgICAgIGNlbGxYLFxuICAgICAgICBjZWxsWSxcbiAgICAgICAgY2VsbFJ4LFxuICAgICAgICBjZWxsUnksXG4gICAgICAgIGhhc1Bsb2lkeUlzc3VlID8gUEFMRVRURS5kYW5nZXIgOiAweDI2ZThiNSxcbiAgICAgICAgMC45MlxuICAgICAgKTtcblxuICAgICAgdGhpcy5wbGFjZVdvcmxkTGFiZWwoXG4gICAgICAgIGNlbGxYLFxuICAgICAgICBjZWxsWSAtIGNlbGxSeSAtIDE0LFxuICAgICAgICBgREFVR0hURVIgQ0VMTCAke2NpICsgMX0gKCR7Y2VsbC5jaHJvbW9zb21lcy5sZW5ndGh9IGNocilgLFxuICAgICAgICBoYXNQbG9pZHlJc3N1ZSA/ICcjRkY2QjdEJyA6ICcjMjhGNUE4JyxcbiAgICAgICAgTWF0aC5tYXgoMTAsIE1hdGgucm91bmQoMTEgKiBzY2FsZSkpXG4gICAgICApO1xuXG4gICAgICAvLyBIb3Jpem9udGFsIE1ldGFwaGFzZSBJSSBQbGF0ZVxuICAgICAgZHJhd0Rhc2hlZExpbmUoZywgY2VsbFggLSBjZWxsUnggKyAxNiwgY2VsbFksIGNlbGxYICsgY2VsbFJ4IC0gMTYsIGNlbGxZLCAweDI4ZjVhOCwgMC40MiwgNywgNyk7XG5cbiAgICAgIC8vIFRvcCAmIEJvdHRvbSBDZW50cm9zb21lcyBmb3IgdGhpcyBkYXVnaHRlciBjZWxsXG4gICAgICBjb25zdCB0b3BQb2xlWSA9IGNlbGxZIC0gY2VsbFJ5ICsgMjggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGJvdFBvbGVZID0gY2VsbFkgKyBjZWxsUnkgLSAyOCAqIHNjYWxlO1xuICAgICAgdGhpcy5jZW50cm9zb21lc1tjaSAqIDJdLnNldFBvc2l0aW9uKGNlbGxYLCB0b3BQb2xlWSkuc2V0RGlzcGxheVNpemUocG9sZVNpemUsIHBvbGVTaXplKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5jZW50cm9zb21lc1tjaSAqIDJdLnJvdGF0aW9uID0gdGhpcy5hbmltQ2xvY2sgKiAwLjQ7XG4gICAgICB0aGlzLmNlbnRyb3NvbWVzW2NpICogMiArIDFdLnNldFBvc2l0aW9uKGNlbGxYLCBib3RQb2xlWSkuc2V0RGlzcGxheVNpemUocG9sZVNpemUsIHBvbGVTaXplKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5jZW50cm9zb21lc1tjaSAqIDIgKyAxXS5yb3RhdGlvbiA9IC10aGlzLmFuaW1DbG9jayAqIDAuNDtcblxuICAgICAgY29uc3QgY291bnQgPSBNYXRoLm1heCgxLCBjZWxsLmNocm9tb3NvbWVzLmxlbmd0aCk7XG4gICAgICBjb25zdCBjb2xTdGVwID0gTWF0aC5taW4oMTA0ICogc2NhbGUsIChjZWxsUnggKiAxLjU1KSAvIGNvdW50KTtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGNlbGxYIC0gKChjb3VudCAtIDEpICogY29sU3RlcCkgLyAyO1xuICAgICAgY29uc3QgY2hyb21XID0gTWF0aC5tYXgoOCwgMTAuNSAqIHNjYWxlKTtcbiAgICAgIGNvbnN0IGNocm9tSCA9IE1hdGgubWluKGNvbFN0ZXAgKiAwLjcyLCA2OCAqIHNjYWxlKTtcbiAgICAgIGNvbnN0IHNpc3RlckdhcCA9IGNocm9tVyAqIDEuNjU7XG5cbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgY2VsbC5jaHJvbW9zb21lcy5sZW5ndGg7IGsrKykge1xuICAgICAgICBjb25zdCBjaHJvbSA9IGNlbGwuY2hyb21vc29tZXNba107XG4gICAgICAgIGNvbnN0IGt4ID0gc3RhcnRYICsgayAqIGNvbFN0ZXA7XG5cbiAgICAgICAgaWYgKCFjaHJvbS5zcGxpdEluTTIpIHtcbiAgICAgICAgICBjb25zdCBvc2MgPSBNYXRoLnNpbihjaHJvbS5vc2NQaGFzZSk7XG4gICAgICAgICAgY29uc3QgYWxpZ25lZCA9IHRoaXMuaXNPc2NBbGlnbmVkKGNocm9tLm9zY1BoYXNlKTtcbiAgICAgICAgICBjb25zdCB3b2JibGVZID0gKDEgLSBNYXRoLmFicyhvc2MpKSAqIDYgKiBzY2FsZSAqIE1hdGguY29zKGNocm9tLm9zY1BoYXNlKTtcbiAgICAgICAgICBjb25zdCBreSA9IGNlbGxZICsgd29iYmxlWTtcblxuICAgICAgICAgIGRyYXdTcGluZGxlRmliZXIoZywgY2VsbFgsIHRvcFBvbGVZLCBreCwga3kgLSBzaXN0ZXJHYXAgKiAwLjUsIGFsaWduZWQgPyBQQUxFVFRFLmVtZXJhbGQgOiBQQUxFVFRFLmFtYmVyLCAwLjYpO1xuICAgICAgICAgIGRyYXdTcGluZGxlRmliZXIoZywgY2VsbFgsIGJvdFBvbGVZLCBreCwga3kgKyBzaXN0ZXJHYXAgKiAwLjUsIGFsaWduZWQgPyBQQUxFVFRFLmVtZXJhbGQgOiBQQUxFVFRFLmFtYmVyLCAwLjYpO1xuXG4gICAgICAgICAgZHJhd0R1cGxpY2F0ZWRDaHJvbW9zb21lKGcsIGNocm9tLCBreCwga3ksIGNocm9tVywgY2hyb21ILCBzaXN0ZXJHYXAsIC0xLCB0cnVlKTtcblxuICAgICAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGFsaWduZWQgPyBQQUxFVFRFLmVtZXJhbGQgOiBQQUxFVFRFLmRhbmdlcjtcbiAgICAgICAgICBjb25zdCByaW5nUiA9ICgxNSArIDMuNSAqIE1hdGguYWJzKG9zYykpICogc2NhbGU7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHgwOTE3MzQsIDAuOSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKGt4LCBreSwgMTMgKiBzY2FsZSk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMi42LCByaW5nQ29sb3IsIDAuOTUpO1xuICAgICAgICAgIGcuc3Ryb2tlQ2lyY2xlKGt4LCBreSwgcmluZ1IpO1xuXG4gICAgICAgICAgdGhpcy5wbGFjZVdvcmxkTGFiZWwoXG4gICAgICAgICAgICBreCxcbiAgICAgICAgICAgIGt5LFxuICAgICAgICAgICAgJ1NQTElUJyxcbiAgICAgICAgICAgIGFsaWduZWQgPyAnIzI4RjVBOCcgOiAnI0ZGNUE2RScsXG4gICAgICAgICAgICBNYXRoLm1heCg4LCBNYXRoLnJvdW5kKDkgKiBzY2FsZSkpXG4gICAgICAgICAgKTtcblxuICAgICAgICAgIHRoaXMuaG90c3BvdHMucHVzaCh7XG4gICAgICAgICAgICBpZDogYHNwbGl0Ml8ke2NpfV8ke2t9YCxcbiAgICAgICAgICAgIGtpbmQ6ICdzcGxpdE0yJyxcbiAgICAgICAgICAgIHg6IGt4LFxuICAgICAgICAgICAgeToga3ksXG4gICAgICAgICAgICB3OiBNYXRoLm1heCg0OCwgNTYgKiBzY2FsZSksXG4gICAgICAgICAgICBoOiBNYXRoLm1heCg0NiwgNTIgKiBzY2FsZSksXG4gICAgICAgICAgICBwYWlySW5kZXg6IGNocm9tLnBhaXJJZCxcbiAgICAgICAgICAgIGNlbGxJbmRleDogY2ksXG4gICAgICAgICAgICBjaHJvbUluZGV4OiBrLFxuICAgICAgICAgICAgaXNDbGVhbk5vdzogYWxpZ25lZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb25zdCB0b3BEZXN0WSA9IHRvcFBvbGVZICsgNDggKiBzY2FsZTtcbiAgICAgICAgICBjb25zdCBib3REZXN0WSA9IGJvdFBvbGVZIC0gNDggKiBzY2FsZTtcblxuICAgICAgICAgIGlmICghY2hyb20ubTJFcnJvcikge1xuICAgICAgICAgICAgZHJhd1NwaW5kbGVGaWJlcihnLCBjZWxsWCwgdG9wUG9sZVksIGt4LCB0b3BEZXN0WSwgUEFMRVRURS5lbWVyYWxkLCAwLjM1KTtcbiAgICAgICAgICAgIGRyYXdTcGluZGxlRmliZXIoZywgY2VsbFgsIGJvdFBvbGVZLCBreCwgYm90RGVzdFksIFBBTEVUVEUuZW1lcmFsZCwgMC4zNSk7XG4gICAgICAgICAgICBkcmF3U2luZ2xlQ2hyb21hdGlkKGcsIGNocm9tLmNocm9tYXRpZHNbMF0sIGt4LCB0b3BEZXN0WSwgY2hyb21XLCBjaHJvbUgsIE1hdGguUEkgLyAyKTtcbiAgICAgICAgICAgIGRyYXdTaW5nbGVDaHJvbWF0aWQoZywgY2hyb20uY2hyb21hdGlkc1sxXSwga3gsIGJvdERlc3RZLCBjaHJvbVcsIGNocm9tSCwgTWF0aC5QSSAvIDIpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBkcmF3U3BpbmRsZUZpYmVyKGcsIGNlbGxYLCB0b3BQb2xlWSwga3gsIHRvcERlc3RZLCBQQUxFVFRFLmRhbmdlciwgMC43KTtcbiAgICAgICAgICAgIGRyYXdTaW5nbGVDaHJvbWF0aWQoZywgY2hyb20uY2hyb21hdGlkc1swXSwga3gsIHRvcERlc3RZIC0gOCAqIHNjYWxlLCBjaHJvbVcsIGNocm9tSCwgTWF0aC5QSSAvIDIpO1xuICAgICAgICAgICAgZHJhd1NpbmdsZUNocm9tYXRpZChnLCBjaHJvbS5jaHJvbWF0aWRzWzFdLCBreCwgdG9wRGVzdFkgKyA4ICogc2NhbGUsIGNocm9tVywgY2hyb21ILCBNYXRoLlBJIC8gMik7XG4gICAgICAgICAgICB0aGlzLnBsYWNlV29ybGRMYWJlbChreCwgdG9wRGVzdFkgLSAyMiAqIHNjYWxlLCAnRVJST1InLCAnI0ZGNDY1QScsIDEwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdhbWV0ZXNTdGFnZShnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MpOiB2b2lkIHtcbiAgICAvLyBTdWJ0bGUgY2VsZWJyYXRvcnkgZ2xvdyBiZWhpbmQgdGhlIGV2YWx1YXRpb24gb3ZlcmxheVxuICAgIGNvbnN0IHsgY3gsIGN5LCBzY2FsZSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgZHJhd0NlbGxNZW1icmFuZShnLCBjeCwgY3ksIDMyMCAqIHNjYWxlLCAxODUgKiBzY2FsZSwgUEFMRVRURS5lbWVyYWxkLCAwLjM1KTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBHYW1ldGVzIEV2YWx1YXRpb24gT3ZlcmxheSAmIEdhbWUgT3ZlciBPdmVybGF5XG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgc2hvd0V2YWx1YXRpb25PdmVybGF5KHN1bW1hcnk6IEV2YWx1YXRpb25TdW1tYXJ5KTogdm9pZCB7XG4gICAgdGhpcy5ldmFsdWF0aW9uQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IHsgdywgaCwgdG9wSCwgYm90SCwgcG9ydHJhaXQsIGNvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgYXZhaWxIID0gaCAtIHRvcEggLSBib3RIIC0gMTY7XG4gICAgY29uc3QgY3kgPSB0b3BIICsgYXZhaWxIIC8gMiArIDg7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAyNCwgcG9ydHJhaXQgPyAzNjQgOiA3NDApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oYXZhaWxILCBwb3J0cmFpdCA/IDQ4MCA6IDQxMCk7XG5cbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4MDkxMjJlLCAwLjk2KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMiwgc3VtbWFyeS5wZXJmZWN0UGxvaWR5ID8gUEFMRVRURS5lbWVyYWxkIDogUEFMRVRURS5hbWJlciwgMC45KTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTQpO1xuICAgIHRoaXMuZXZhbHVhdGlvbkNvbnRhaW5lci5hZGQocGFuZWwpO1xuXG4gICAgY29uc3QgdGl0bGVTdHIgPVxuICAgICAgc3VtbWFyeS5wZXJmZWN0UGxvaWR5ICYmIHN1bW1hcnkuYWxsVW5pcXVlXG4gICAgICAgID8gJ1BFUkZFQ1QgSEFQTE9JRCBESVZFUlNJVFkhJ1xuICAgICAgICA6IHN1bW1hcnkucGVyZmVjdFBsb2lkeVxuICAgICAgICA/ICc0IEhBUExPSUQgR0FNRVRFUyBQUk9EVUNFRCdcbiAgICAgICAgOiAnR0FNRVRFUyBTRVFVRU5DRUQgKEFORVVQTE9JRFkgREVURUNURUQpJztcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyAyNCwgdGl0bGVTdHIsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgc2Fucy1zZXJpZlwiLFxuICAgICAgICBmb250U2l6ZTogcG9ydHJhaXQgPyAnMTZweCcgOiAnMjFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogc3VtbWFyeS5wZXJmZWN0UGxvaWR5ID8gJyMyOEY1QTgnIDogJyNGRkI4MzAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmV2YWx1YXRpb25Db250YWluZXIuYWRkKGhlYWRlcik7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIGNhcmRIIC8gMiArIDQ4LFxuICAgICAgICBgSGFwbG9pZCAobik6ICR7c3VtbWFyeS5oYXBsb2lkQ291bnR9LzQgIFx1MjAyMiAgVW5pcXVlOiAke3N1bW1hcnkudW5pcXVlQ291bnR9LzQgIFx1MjAyMiAgUmVjb21iaW5hbnQ6ICR7c3VtbWFyeS5yZWNvbWJpbmFudENvdW50fS80ICBcdTIwMjIgICske3N1bW1hcnkucm91bmRTY29yZX0gUFRTYCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IFwiJ1NwYWNlIE1vbm8nLCBtb25vc3BhY2VcIixcbiAgICAgICAgICBmb250U2l6ZTogcG9ydHJhaXQgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjQzdFN0ZGJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZXZhbHVhdGlvbkNvbnRhaW5lci5hZGQoc3ViKTtcblxuICAgIC8vIERyYXcgdGhlIDQgZ2FtZXRlIGNlbGxzIHdpdGggdGhlaXIgYWN0dWFsIGNocm9tYXRpZHMhXG4gICAgY29uc3QgY2hyb21HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZXZhbHVhdGlvbkNvbnRhaW5lci5hZGQoY2hyb21HZngpO1xuXG4gICAgY29uc3QgY29scyA9IHBvcnRyYWl0ID8gMiA6IDQ7XG4gICAgY29uc3Qgcm93cyA9IHBvcnRyYWl0ID8gMiA6IDE7XG4gICAgY29uc3QgY2VsbFcgPSAoY2FyZFcgLSAzNikgLyBjb2xzO1xuICAgIGNvbnN0IGNlbGxIID0gcG9ydHJhaXQgPyAxMjQgOiAxNzI7XG4gICAgY29uc3QgZ3JpZFRvcCA9IGN5IC0gY2FyZEggLyAyICsgNzA7XG5cbiAgICBzdW1tYXJ5LmdhbWV0ZXMuZm9yRWFjaCgoZ2FtZXRlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbCA9IGlkeCAlIGNvbHM7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGlkeCAvIGNvbHMpO1xuICAgICAgY29uc3QgZ3ggPSBjeCAtIGNhcmRXIC8gMiArIDE4ICsgY2VsbFcgKiAoY29sICsgMC41KTtcbiAgICAgIGNvbnN0IGd5ID0gZ3JpZFRvcCArIGNlbGxIICogKHJvdyArIDAuNSk7XG4gICAgICBjb25zdCByeCA9IE1hdGgubWluKGNlbGxXICogMC40NCwgNzIpO1xuICAgICAgY29uc3QgcnkgPSBNYXRoLm1pbihjZWxsSCAqIDAuMzYsIDU2KTtcblxuICAgICAgY29uc3QgYm9yZGVyQ29sID1cbiAgICAgICAgZ2FtZXRlLnBsb2lkeVN0YXR1cyA9PT0gJ2hhcGxvaWQnXG4gICAgICAgICAgPyBnYW1ldGUuaXNVbmlxdWVcbiAgICAgICAgICAgID8gUEFMRVRURS5lbWVyYWxkXG4gICAgICAgICAgICA6IFBBTEVUVEUubWF0ZXJuYWxcbiAgICAgICAgICA6IFBBTEVUVEUuZGFuZ2VyO1xuXG4gICAgICBkcmF3Q2VsbE1lbWJyYW5lKGNocm9tR2Z4LCBneCwgZ3kgLSA4LCByeCwgcnksIGJvcmRlckNvbCwgMC45Mik7XG5cbiAgICAgIC8vIFJlbmRlciBlYWNoIGNocm9tYXRpZCBpbnNpZGUgdGhpcyBnYW1ldGVcbiAgICAgIGNvbnN0IGNDb3VudCA9IE1hdGgubWF4KDEsIGdhbWV0ZS5jaHJvbWF0aWRzLmxlbmd0aCk7XG4gICAgICBjb25zdCBjU3RlcCA9IE1hdGgubWluKDI2LCAocnggKiAxLjQ1KSAvIGNDb3VudCk7XG4gICAgICBjb25zdCBjU3RhcnQgPSBneCAtICgoY0NvdW50IC0gMSkgKiBjU3RlcCkgLyAyO1xuICAgICAgZ2FtZXRlLmNocm9tYXRpZHMuZm9yRWFjaCgoY2gsIGNpKSA9PiB7XG4gICAgICAgIGRyYXdTaW5nbGVDaHJvbWF0aWQoY2hyb21HZngsIGNoLCBjU3RhcnQgKyBjaSAqIGNTdGVwLCBneSAtIDgsIDksIHJ5ICogMS4yOCk7XG4gICAgICB9KTtcblxuICAgICAgY29uc3Qgc3RhdHVzTGFiZWwgPVxuICAgICAgICBnYW1ldGUucGxvaWR5U3RhdHVzID09PSAnaGFwbG9pZCdcbiAgICAgICAgICA/IGBuPSR7Z2FtZXRlLmNocm9tYXRpZHMubGVuZ3RofSAke2dhbWV0ZS5pc1VuaXF1ZSA/ICdVTklRVUUnIDogJ0RVUCd9YFxuICAgICAgICAgIDogZ2FtZXRlLnBsb2lkeVN0YXR1cyA9PT0gJ3RyaXNvbXknXG4gICAgICAgICAgPyBgbisxIFRSSVNPTVlgXG4gICAgICAgICAgOiBgbi0xIE1PTk9TT01ZYDtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoZ3gsIGd5ICsgcnkgKyA2LCBgJHtnYW1ldGUubGFiZWx9OiAke3N0YXR1c0xhYmVsfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBcIidTcGFjZSBNb25vJywgbW9ub3NwYWNlXCIsXG4gICAgICAgICAgZm9udFNpemU6IHBvcnRyYWl0ID8gJzlweCcgOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGdhbWV0ZS5wbG9pZHlTdGF0dXMgPT09ICdoYXBsb2lkJyA/ICcjM0NGNEZGJyA6ICcjRkY1QTZFJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5ldmFsdWF0aW9uQ29udGFpbmVyLmFkZChsYmwpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29uc2VydmF0aW9uIFJlc2VydmUgUHJvZ3Jlc3MgJiBTcGVjaWVzIE1pbGVzdG9uZSBzZWN0aW9uXG4gICAgY29uc3QgcmVzZXJ2ZVkgPSBncmlkVG9wICsgY2VsbEggKiByb3dzICsgKHBvcnRyYWl0ID8gMjYgOiAzNik7XG4gICAgY29uc3QgbmV4dE1pbGVzdG9uZSA9XG4gICAgICBTUEVDSUVTX01JTEVTVE9ORVMuZmluZCgobSkgPT4gIXRoaXMuc2F2ZURhdGEudW5sb2NrZWRTcGVjaWVzSWRzLmluY2x1ZGVzKG0uaWQpKSA/P1xuICAgICAgU1BFQ0lFU19NSUxFU1RPTkVTW1NQRUNJRVNfTUlMRVNUT05FUy5sZW5ndGggLSAxXTtcblxuICAgIGNvbnN0IG1pbGVzdG9uZUJhbm5lciA9IHN1bW1hcnkubmV3bHlVbmxvY2tlZFNwZWNpZXNcbiAgICAgID8gYFVOTE9DS0VEOiAke3N1bW1hcnkubmV3bHlVbmxvY2tlZFNwZWNpZXMubmFtZS50b1VwcGVyQ2FzZSgpfSBcdTIwMTQgJHtzdW1tYXJ5Lm5ld2x5VW5sb2NrZWRTcGVjaWVzLnRyYWl0fSFgXG4gICAgICA6IGBSRVNFUlZFOiAke3RoaXMuc2F2ZURhdGEuY29uc2VydmF0aW9uUG9pbnRzfSBDUCAgXHUyMDIyICBORVhUOiAke25leHRNaWxlc3RvbmUubmFtZX0gKCR7bmV4dE1pbGVzdG9uZS50aHJlc2hvbGR9IENQKWA7XG5cbiAgICBjb25zdCByZXNUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIHJlc2VydmVZLCBtaWxlc3RvbmVCYW5uZXIsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgc2Fucy1zZXJpZlwiLFxuICAgICAgICBmb250U2l6ZTogcG9ydHJhaXQgfHwgY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBzdW1tYXJ5Lm5ld2x5VW5sb2NrZWRTcGVjaWVzID8gJyNFNEZGM0QnIDogJyNGRkUwNjYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmV2YWx1YXRpb25Db250YWluZXIuYWRkKHJlc1R4dCk7XG5cbiAgICBpZiAoc3VtbWFyeS5uZXdseVVubG9ja2VkU3BlY2llcykge1xuICAgICAgY29uc3Qgc3BJbWcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY3ggLSBjYXJkVyAvIDIgKyA0NCwgcmVzZXJ2ZVkgKyAyOCwgJ3NwZWNpZXNfYmFkZ2VzJywgc3VtbWFyeS5uZXdseVVubG9ja2VkU3BlY2llcy5iYWRnZUZyYW1lKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoNDYsIDQ2KTtcbiAgICAgIGNvbnN0IHNwRGVzYyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4IC0gY2FyZFcgLyAyICsgNzgsIHJlc2VydmVZICsgMjgsIHN1bW1hcnkubmV3bHlVbmxvY2tlZFNwZWNpZXMuZGVzY3JpcHRpb24sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBcIidDaGFrcmEgUGV0Y2gnLCBzYW5zLXNlcmlmXCIsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNEOEYzRkYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICB0aGlzLmV2YWx1YXRpb25Db250YWluZXIuYWRkKFtzcEltZywgc3BEZXNjXSk7XG4gICAgfVxuXG4gICAgLy8gTmV4dCBTcGVjaW1lbiBDVEEgYnV0dG9uXG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gMzI7XG4gICAgY29uc3QgYnRuVyA9IDIxMDtcbiAgICBjb25zdCBidG5IID0gNDQ7XG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgYnRuWSk7XG4gICAgY29uc3QgbkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBuQmcuZmlsbFN0eWxlKFBBTEVUVEUuZW1lcmFsZCwgMSk7XG4gICAgbkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgOSk7XG4gICAgY29uc3QgbkxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgTkVYVCBTUEVDSU1FTiAoIyR7dGhpcy5yb3VuZCArIDF9KWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgc2Fucy1zZXJpZlwiLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDYxNDIwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgbmV4dEJ0bi5hZGQoW25CZywgbkxibF0pO1xuICAgIG5leHRCdG4uc2V0U2l6ZShidG5XLCBidG5IKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbmV4dEJ0bi5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHAuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5hZHZhbmNlUGhhc2UoKTtcbiAgICB9KTtcbiAgICB0aGlzLmV2YWx1YXRpb25Db250YWluZXIuYWRkKG5leHRCdG4pO1xuXG4gICAgdGhpcy5ldmFsdWF0aW9uQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dHYW1lT3Zlck92ZXJsYXkocmVhc29uID0gJ0NlbGwgZGl2aXNpb24gaGFsdGVkLicpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWVPdmVyQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzMiwgNDgwKTtcbiAgICBjb25zdCBjYXJkSCA9IDI5MDtcblxuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIHcsIGgsIDB4MDQwNzEyLCAwLjcyKTtcbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4MGIxMjJlLCAwLjk3KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMiwgUEFMRVRURS5kYW5nZXIsIDAuOSk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyAzNiwgJ0NFTEwgQ1lDTEUgQVJSRVNURUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI0ZGNUE2RScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZGVzYyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSAzNCwgcmVhc29uLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjRDZFQ0ZGJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA0NCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgY3kgKyAyNixcbiAgICAgICAgYEZJTkFMIFNDT1JFOiAke3RoaXMuc2NvcmV9ICAgXHUyMDIyICAgQkVTVDogJHt0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZX1cXG5TUEVDSU1FTlMgUkVBQ0hFRDogIyR7dGhpcy5yb3VuZH0gICBcdTIwMjIgICBSRVNFUlZFOiAke3RoaXMuc2F2ZURhdGEuY29uc2VydmF0aW9uUG9pbnRzfSBDUGAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBcIidTcGFjZSBNb25vJywgbW9ub3NwYWNlXCIsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNGRkUwNjYnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcmV0cnlCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGN5ICsgY2FyZEggLyAyIC0gNDQpO1xuICAgIGNvbnN0IHJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgckJnLmZpbGxTdHlsZShQQUxFVFRFLm1hdGVybmFsLCAxKTtcbiAgICByQmcuZmlsbFJvdW5kZWRSZWN0KC0xMDUsIC0yMywgMjEwLCA0NiwgOSk7XG4gICAgY29uc3QgckxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUkVTVEFSVCBMQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA2MTEyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHJldHJ5QnRuLmFkZChbckJnLCByTGJsXSk7XG4gICAgcmV0cnlCdG4uc2V0U2l6ZSgyMTAsIDQ2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcmV0cnlCdG4ub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuYWRkKFtkaW0sIHBhbmVsLCBoZWFkZXIsIGRlc2MsIHN0YXRzLCByZXRyeUJ0bl0pO1xuICAgIHRoaXMuZ2FtZU92ZXJDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBQYXJ0aWNsZXMgJiBGbG9hdGluZyBMYWJlbHNcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDEzMDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIG1heExpZmU6IDAuOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gMTQwKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoMCwgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTQwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbXNnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDkwKTtcbiAgICB0LnNldFNoYWRvdygwLCAyLCAnIzA0MDgxNCcsIDQsIGZhbHNlLCB0cnVlKTtcbiAgICB0aGlzLmZsb2F0aW5nTGFiZWxzLnB1c2goeyB0ZXh0OiB0LCB2eTogLTM0LCBsaWZlOiAxLjA1LCBtYXhMaWZlOiAxLjA1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFZmZlY3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eCAqPSAwLjk0O1xuICAgICAgcC52eSAqPSAwLjk0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ0xhYmVscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZiA9IHRoaXMuZmxvYXRpbmdMYWJlbHNbaV07XG4gICAgICBmLmxpZmUgLT0gZHQ7XG4gICAgICBmLnRleHQueSArPSBmLnZ5ICogZHQ7XG4gICAgICBmLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgZi5saWZlIC8gZi5tYXhMaWZlKSk7XG4gICAgICBpZiAoZi5saWZlIDw9IDApIHtcbiAgICAgICAgZi50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ0xhYmVscy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFZmZlY3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGcuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogYWxwaGEpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyB3aW5kb3cuZ2FtZSBIYW5kbGUgKERldGVybWluaXN0aWMgSW5zcGVjdGlvbiAmIFBsYXl0ZXN0aW5nKVxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIHZpYWJpbGl0eTogTWF0aC5yb3VuZCh0aGlzLnZpYWJpbGl0eSksXG4gICAgICBlbmVyZ3k6IE1hdGgucm91bmQodGhpcy5lbmVyZ3kpLFxuICAgICAgbWF4RW5lcmd5OiB0aGlzLm1heEVuZXJneSxcbiAgICAgIGhlYXQ6IE51bWJlcih0aGlzLmhlYXQudG9GaXhlZCgxKSksXG4gICAgICB0aW1lUmVtYWluaW5nOiBOdW1iZXIodGhpcy50aW1lUmVtYWluaW5nLnRvRml4ZWQoMSkpLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICBydXNoQWN0aXZlOiB0aGlzLnJ1c2hUaW1lciA+IDAsXG4gICAgICBlbnp5bWVBY3RpdmU6IHRoaXMuZW56eW1lVGltZXIgPiAwLFxuICAgICAgbm9uZGlzanVuY3Rpb25Db3VudDogdGhpcy5ub25kaXNqdW5jdGlvbkNvdW50LFxuICAgICAgcGFpckNvdW50OiB0aGlzLnBhaXJzLmxlbmd0aCxcbiAgICAgIGNyb3Nzb3ZlcnNEb25lOiB0aGlzLmNyb3Nzb3ZlcnNEb25lLFxuICAgICAgY29uc2VydmF0aW9uUG9pbnRzOiB0aGlzLnNhdmVEYXRhLmNvbnNlcnZhdGlvblBvaW50cyxcbiAgICAgIHVubG9ja2VkU3BlY2llczogWy4uLnRoaXMuc2F2ZURhdGEudW5sb2NrZWRTcGVjaWVzSWRzXSxcbiAgICAgIHBvd2VyVXBzOiB7IC4uLnRoaXMucG93ZXJVcHMgfSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy52aWFiaWxpdHkgLyAyNSkpLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5sYXlvdXQuY3gpLCB5OiBNYXRoLnJvdW5kKHRoaXMubGF5b3V0LmN5KSB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydExhYigpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydE5ld1J1bigpO1xuICAgICAgfSxcbiAgICAgIGFkdmFuY2VQaGFzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5hZHZhbmNlUGhhc2UoKTtcbiAgICAgIH0sXG4gICAgICB1c2VQb3dlclVwKHR5cGU6IFBvd2VyVXBUeXBlKTogYm9vbGVhbiB7XG4gICAgICAgIHJldHVybiBzZWxmLnVzZVBvd2VyVXAodHlwZSk7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlckNyb3Nzb3ZlcihwYWlySW5kZXg6IG51bWJlciwgbG9jdXNJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgICAgIHJldHVybiBzZWxmLnRyaWdnZXJDcm9zc292ZXIocGFpckluZGV4LCBsb2N1c0luZGV4KTtcbiAgICAgIH0sXG4gICAgICBmbGlwUGFpcihwYWlySW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2VsZi5mbGlwUGFpcihwYWlySW5kZXgpO1xuICAgICAgfSxcbiAgICAgIHNwbGl0UGFpck0xKHBhaXJJbmRleDogbnVtYmVyLCBmb3JjZUNsZWFuPzogYm9vbGVhbik6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2VsZi5zcGxpdFBhaXJNMShwYWlySW5kZXgsIGZvcmNlQ2xlYW4pO1xuICAgICAgfSxcbiAgICAgIHNwbGl0Q2hyb21NMihjZWxsSW5kZXg6IG51bWJlciwgY2hyb21JbmRleDogbnVtYmVyLCBmb3JjZUNsZWFuPzogYm9vbGVhbik6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2VsZi5zcGxpdENocm9tTTIoY2VsbEluZGV4LCBjaHJvbUluZGV4LCBmb3JjZUNsZWFuKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vbGFiX2JnbS5tcDMnLFxuICBjcm9zc292ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2Nyb3Nzb3Zlci53YXYnLFxuICBzcGxpdDogJ2Fzc2V0cy9hdWRpby9zZnhfc3BsaXQud2F2JyxcbiAgZmxpcDogJ2Fzc2V0cy9hdWRpby9zZnhfZmxpcC53YXYnLFxuICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgcG93ZXJ1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcG93ZXJ1cC53YXYnLFxuICBtdXRhdGlvbjogJ2Fzc2V0cy9hdWRpby9zZnhfbXV0YXRpb24ud2F2JyxcbiAgcmF5Q2xlYXI6ICdhc3NldHMvYXVkaW8vc2Z4X3JheV9jbGVhci53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxufTtcblxuY2xhc3MgTGFiQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGVkUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ21laW9zaXNfZ2VuZV9zaHVmZmxlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgdW5sb2NrQW5kU3RhcnQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgYXdhaXQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkKSB7XG4gICAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoVFJBQ0tTKTtcbiAgICAgIHRoaXMubG9hZGVkUmVhZHkgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy5sb2FkZWRSZWFkeSAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2FmZVNmeChrZXk6IHN0cmluZywgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWRSZWFkeSkgcmV0dXJuO1xuICAgIHRoaXMubWdyLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q3Jvc3NvdmVyKGNvbWJvOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByYXRlID0gTWF0aC5taW4oMS40NSwgMC45NiArIGNvbWJvICogMC4wOCk7XG4gICAgdGhpcy5zYWZlU2Z4KCdjcm9zc292ZXInLCB7IHZvbHVtZTogMC43LCByYXRlIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTcGxpdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVTZngoJ3NwbGl0JywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmxpcCgpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVTZngoJ2ZsaXAnLCB7IHZvbHVtZTogMC41OCwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlFcnJvcigpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVTZngoJ2Vycm9yJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBvd2VydXAoKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlU2Z4KCdwb3dlcnVwJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheU11dGF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2FmZVNmeCgnbXV0YXRpb24nLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UmF5Q2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlU2Z4KCdyYXlDbGVhcicsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlU2Z4KCd2aWN0b3J5JywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlU2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4iLCAiaW1wb3J0IHR5cGUge1xuICBBbGxlbGUsXG4gIENocm9tYXRpZCxcbiAgRGF1Z2h0ZXJDZWxsLFxuICBEdXBsaWNhdGVkQ2hyb21vc29tZSxcbiAgRXZhbHVhdGlvblN1bW1hcnksXG4gIEdhbWV0ZUNlbGwsXG4gIEhvbW9sb2dvdXNQYWlyLFxuICBTcGVjaWVzTWlsZXN0b25lLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNQRUNJRVNfTUlMRVNUT05FUzogU3BlY2llc01pbGVzdG9uZVtdID0gW1xuICB7XG4gICAgaWQ6ICdzbm93X2xlb3BhcmQnLFxuICAgIG5hbWU6ICdTbm93IExlb3BhcmQnLFxuICAgIHRyYWl0OiAnQWxwaW5lIENvYXQgQ2Ftb3VmbGFnZScsXG4gICAgdGhyZXNob2xkOiA0MDAsXG4gICAgYmFkZ2VGcmFtZTogMCxcbiAgICBhY2NlbnRDb2xvcjogMHgzOGYyZmYsXG4gICAgZGVzY3JpcHRpb246ICdIaWdoLWFsdGl0dWRlIHRoZXJtYWwgY29hdCAmIGh5cG94aWEgYWRhcHRhdGlvbiB1bmxvY2tlZC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZWFfdHVydGxlJyxcbiAgICBuYW1lOiAnSGF3a3NiaWxsIFNlYSBUdXJ0bGUnLFxuICAgIHRyYWl0OiAnR2VvbWFnbmV0aWMgTmF2aWdhdGlvbicsXG4gICAgdGhyZXNob2xkOiAxMDAwLFxuICAgIGJhZGdlRnJhbWU6IDEsXG4gICAgYWNjZW50Q29sb3I6IDB4MjZlOGI1LFxuICAgIGRlc2NyaXB0aW9uOiAnT2NlYW5pYyBtaWdyYXRpb24gY29tcGFzcyAmIHJlZWYgZm9yYWdpbmcgZ2VuZXRpY3MgdW5sb2NrZWQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3RhZ2hvcm5fY29yYWwnLFxuICAgIG5hbWU6ICdTdGFnaG9ybiBDb3JhbCcsXG4gICAgdHJhaXQ6ICdUaGVybWFsIEJsZWFjaGluZyBSZXNpbGllbmNlJyxcbiAgICB0aHJlc2hvbGQ6IDE4MDAsXG4gICAgYmFkZ2VGcmFtZTogMixcbiAgICBhY2NlbnRDb2xvcjogMHhmZjVhODcsXG4gICAgZGVzY3JpcHRpb246ICdIZWF0LXRvbGVyYW50IHpvb3hhbnRoZWxsYWUgc3ltYmlvc2lzIHRyYWl0IHVubG9ja2VkLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21vbmFyY2hfYnV0dGVyZmx5JyxcbiAgICBuYW1lOiAnTW9uYXJjaCBCdXR0ZXJmbHknLFxuICAgIHRyYWl0OiAnTXVsdGktR2VuIE1pZ3JhdGlvbiBFbmR1cmFuY2UnLFxuICAgIHRocmVzaG9sZDogMjgwMCxcbiAgICBiYWRnZUZyYW1lOiAzLFxuICAgIGFjY2VudENvbG9yOiAweGZmYzg0NSxcbiAgICBkZXNjcmlwdGlvbjogJ0xvbmctcmFuZ2Ugd2luZyBtdXNjdWxhdHVyZSAmIGNpcmNhZGlhbiBuYXZpZ2F0aW9uIHVubG9ja2VkLicsXG4gIH0sXG5dO1xuXG5pbnRlcmZhY2UgUGFpclRlbXBsYXRlIHtcbiAgbmFtZTogc3RyaW5nO1xuICBsb2NpOiBbc3RyaW5nLCBzdHJpbmcsIHN0cmluZywgc3RyaW5nXTtcbiAgdHJhaXRzOiBbc3RyaW5nLCBzdHJpbmcsIHN0cmluZywgc3RyaW5nXTtcbn1cblxuY29uc3QgUEFJUl9URU1QTEFURVM6IFBhaXJUZW1wbGF0ZVtdID0gW1xuICB7XG4gICAgbmFtZTogJ1BhaXIgMSAoTW9ycGhvbG9neSknLFxuICAgIGxvY2k6IFsnQScsICdCJywgJ0MnLCAnRCddLFxuICAgIHRyYWl0czogWydDb2F0JywgJ1Zpc2lvbicsICdBZ2lsaXR5JywgJ0ltbXVuaXR5J10sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnUGFpciAyIChBZGFwdGF0aW9uKScsXG4gICAgbG9jaTogWydFJywgJ0YnLCAnRycsICdIJ10sXG4gICAgdHJhaXRzOiBbJ1RoZXJtYWwnLCAnQ29tcGFzcycsICdNZXRhYm9saWMnLCAnUmVwYWlyJ10sXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnUGFpciAzIChSZXNpbGllbmNlKScsXG4gICAgbG9jaTogWydKJywgJ0snLCAnTCcsICdNJ10sXG4gICAgdHJhaXRzOiBbJ094eWdlbicsICdFbnp5bWUnLCAnTWVtYnJhbmUnLCAnRmVydGlsaXR5J10sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUNocm9tYXRpZFNpZ25hdHVyZShhbGxlbGVzOiBBbGxlbGVbXSk6IHN0cmluZyB7XG4gIHJldHVybiBhbGxlbGVzLm1hcCgoYSkgPT4gYCR7YS5sYWJlbH06JHthLm9yaWdpbn1gKS5qb2luKCd8Jyk7XG59XG5cbmZ1bmN0aW9uIG1ha2VBbGxlbGVzKGxvY2k6IFtzdHJpbmcsIHN0cmluZywgc3RyaW5nLCBzdHJpbmddLCBvcmlnaW46ICdtYXRlcm5hbCcgfCAncGF0ZXJuYWwnKTogQWxsZWxlW10ge1xuICByZXR1cm4gbG9jaS5tYXAoKGxldHRlcikgPT4gKHtcbiAgICBsb2N1c0lkOiBsZXR0ZXIsXG4gICAgbGFiZWw6IG9yaWdpbiA9PT0gJ21hdGVybmFsJyA/IGxldHRlci50b1VwcGVyQ2FzZSgpIDogbGV0dGVyLnRvTG93ZXJDYXNlKCksXG4gICAgb3JpZ2luLFxuICAgIG11dGF0ZWQ6IGZhbHNlLFxuICB9KSk7XG59XG5cbmZ1bmN0aW9uIG1ha2VDaHJvbWF0aWQoaWQ6IHN0cmluZywgcGFpcklkOiBudW1iZXIsIGFsbGVsZXM6IEFsbGVsZVtdKTogQ2hyb21hdGlkIHtcbiAgY29uc3QgY2xvbmVkID0gYWxsZWxlcy5tYXAoKGEpID0+ICh7IC4uLmEgfSkpO1xuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIHBhaXJJZCxcbiAgICBhbGxlbGVzOiBjbG9uZWQsXG4gICAgc2lnbmF0dXJlOiBjb21wdXRlQ2hyb21hdGlkU2lnbmF0dXJlKGNsb25lZCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVIb21vbG9nb3VzUGFpcnMocGFpckNvdW50OiBudW1iZXIsIHJvdW5kOiBudW1iZXIpOiBIb21vbG9nb3VzUGFpcltdIHtcbiAgY29uc3QgY291bnQgPSBNYXRoLm1heCgyLCBNYXRoLm1pbigzLCBwYWlyQ291bnQpKTtcbiAgY29uc3QgcGFpcnM6IEhvbW9sb2dvdXNQYWlyW10gPSBbXTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICBjb25zdCB0cGwgPSBQQUlSX1RFTVBMQVRFU1tpICUgUEFJUl9URU1QTEFURVMubGVuZ3RoXTtcbiAgICBjb25zdCBtYXRBbGxlbGVzID0gbWFrZUFsbGVsZXModHBsLmxvY2ksICdtYXRlcm5hbCcpO1xuICAgIGNvbnN0IHBhdEFsbGVsZXMgPSBtYWtlQWxsZWxlcyh0cGwubG9jaSwgJ3BhdGVybmFsJyk7XG5cbiAgICBjb25zdCBtYXRlcm5hbDogRHVwbGljYXRlZENocm9tb3NvbWUgPSB7XG4gICAgICBpZDogYHAke2l9X21hdGAsXG4gICAgICBwYWlySWQ6IGksXG4gICAgICBiYXNlT3JpZ2luOiAnbWF0ZXJuYWwnLFxuICAgICAgY2hyb21hdGlkczogW1xuICAgICAgICBtYWtlQ2hyb21hdGlkKGBwJHtpfV9tMGAsIGksIG1hdEFsbGVsZXMpLFxuICAgICAgICBtYWtlQ2hyb21hdGlkKGBwJHtpfV9tMWAsIGksIG1hdEFsbGVsZXMpLFxuICAgICAgXSxcbiAgICAgIHNwbGl0SW5NMjogZmFsc2UsXG4gICAgICBtMkVycm9yOiBmYWxzZSxcbiAgICAgIHg6IDAsXG4gICAgICB5OiAwLFxuICAgICAgdGFyZ2V0WDogMCxcbiAgICAgIHRhcmdldFk6IDAsXG4gICAgICBvc2NQaGFzZTogaSAqIDEuNCxcbiAgICB9O1xuXG4gICAgY29uc3QgcGF0ZXJuYWw6IER1cGxpY2F0ZWRDaHJvbW9zb21lID0ge1xuICAgICAgaWQ6IGBwJHtpfV9wYXRgLFxuICAgICAgcGFpcklkOiBpLFxuICAgICAgYmFzZU9yaWdpbjogJ3BhdGVybmFsJyxcbiAgICAgIGNocm9tYXRpZHM6IFtcbiAgICAgICAgbWFrZUNocm9tYXRpZChgcCR7aX1fcDBgLCBpLCBwYXRBbGxlbGVzKSxcbiAgICAgICAgbWFrZUNocm9tYXRpZChgcCR7aX1fcDFgLCBpLCBwYXRBbGxlbGVzKSxcbiAgICAgIF0sXG4gICAgICBzcGxpdEluTTI6IGZhbHNlLFxuICAgICAgbTJFcnJvcjogZmFsc2UsXG4gICAgICB4OiAwLFxuICAgICAgeTogMCxcbiAgICAgIHRhcmdldFg6IDAsXG4gICAgICB0YXJnZXRZOiAwLFxuICAgICAgb3NjUGhhc2U6IGkgKiAxLjQgKyAwLjksXG4gICAgfTtcblxuICAgIHBhaXJzLnB1c2goe1xuICAgICAgcGFpcklkOiBpLFxuICAgICAgbmFtZTogdHBsLm5hbWUsXG4gICAgICB0cmFpdE5hbWVzOiBbLi4udHBsLnRyYWl0c10gYXMgW3N0cmluZywgc3RyaW5nLCBzdHJpbmcsIHN0cmluZ10sXG4gICAgICBtYXRlcm5hbCxcbiAgICAgIHBhdGVybmFsLFxuICAgICAgZmxpcHBlZDogZmFsc2UsXG4gICAgICBjcm9zc292ZXJzOiAwLFxuICAgICAgY3Jvc3NlZExvY2k6IFtmYWxzZSwgZmFsc2UsIGZhbHNlLCBmYWxzZV0sXG4gICAgICBzZXBhcmF0ZWQ6IGZhbHNlLFxuICAgICAgbTFFcnJvcjogZmFsc2UsXG4gICAgICBtMUVycm9yU2lkZTogbnVsbCxcbiAgICAgIG9zY1BoYXNlOiBpICogMS43LFxuICAgICAgb3NjU3BlZWQ6IDEuNTUgKyByb3VuZCAqIDAuMTQgKyBpICogMC4xOCxcbiAgICB9KTtcbiAgfVxuXG4gIHJldHVybiBwYWlycztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDcm9zc292ZXJPdXRjb21lIHtcbiAgc3dhcHBlZDogYm9vbGVhbjtcbiAgbXV0YXRlZDogYm9vbGVhbjtcbiAgZGl2ZXJzaXR5R2FpbjogbnVtYmVyO1xuICBsb2N1c0xhYmVsOiBzdHJpbmc7XG59XG5cbi8qKlxuICogUGVyZm9ybXMgY3Jvc3Npbmcgb3ZlciAoY2hpYXNtYSkgYmV0d2VlbiB0aGUgdHdvIGlubmVyIG5vbi1zaXN0ZXIgY2hyb21hdGlkc1xuICogb2YgYSBob21vbG9nb3VzIHBhaXIuIFN3YXBzIHRoZSBhbGxlbGUgYXQgYGxvY3VzSW5kZXhgIChhbmQgZGlzdGFsIGFybSBiYW5kXG4gKiBpZiBuZWFyIGEgdGVsb21lcmUpIHNvIGJvdGggaW5uZXIgY2hyb21hdGlkcyBiZWNvbWUgZ2VuZXRpY2FsbHkgcmVjb21iaW5hbnQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwZXJmb3JtQ3Jvc3NpbmdPdmVyKFxuICBwYWlyOiBIb21vbG9nb3VzUGFpcixcbiAgbG9jdXNJbmRleDogbnVtYmVyLFxuICBtdXRhdGlvbkNoYW5jZSA9IDAuMTRcbik6IENyb3Nzb3Zlck91dGNvbWUge1xuICBpZiAobG9jdXNJbmRleCA8IDAgfHwgbG9jdXNJbmRleCA+PSA0KSB7XG4gICAgcmV0dXJuIHsgc3dhcHBlZDogZmFsc2UsIG11dGF0ZWQ6IGZhbHNlLCBkaXZlcnNpdHlHYWluOiAwLCBsb2N1c0xhYmVsOiAnJyB9O1xuICB9XG5cbiAgLy8gSW5uZXIgbm9uLXNpc3RlciBjaHJvbWF0aWRzOiBtYXRlcm5hbC5jaHJvbWF0aWRzWzFdIGFuZCBwYXRlcm5hbC5jaHJvbWF0aWRzWzBdXG4gIGNvbnN0IG1hdElubmVyID0gcGFpci5tYXRlcm5hbC5jaHJvbWF0aWRzWzFdO1xuICBjb25zdCBwYXRJbm5lciA9IHBhaXIucGF0ZXJuYWwuY2hyb21hdGlkc1swXTtcblxuICAvLyBTd2FwIHRoZSBzZWxlY3RlZCBsb2N1cyBiYW5kIGJldHdlZW4gaW5uZXIgY2hyb21hdGlkc1xuICBjb25zdCB0ZW1wID0geyAuLi5tYXRJbm5lci5hbGxlbGVzW2xvY3VzSW5kZXhdIH07XG4gIG1hdElubmVyLmFsbGVsZXNbbG9jdXNJbmRleF0gPSB7IC4uLnBhdElubmVyLmFsbGVsZXNbbG9jdXNJbmRleF0gfTtcbiAgcGF0SW5uZXIuYWxsZWxlc1tsb2N1c0luZGV4XSA9IHRlbXA7XG5cbiAgLy8gUmFyZSBzcG9udGFuZW91cyBiZW5lZmljaWFsIG11dGF0aW9uIG9uIGhpZ2gtY29tYm8gb3IgbHVja3kgY2hpYXNtYVxuICBsZXQgbXV0YXRlZCA9IGZhbHNlO1xuICBpZiAoTWF0aC5yYW5kb20oKSA8IG11dGF0aW9uQ2hhbmNlICYmICFtYXRJbm5lci5hbGxlbGVzW2xvY3VzSW5kZXhdLm11dGF0ZWQpIHtcbiAgICBtdXRhdGVkID0gdHJ1ZTtcbiAgICBjb25zdCB0YXJnZXRDaHJvbSA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyBtYXRJbm5lciA6IHBhdElubmVyO1xuICAgIGNvbnN0IGJhc2VMZXR0ZXIgPSB0YXJnZXRDaHJvbS5hbGxlbGVzW2xvY3VzSW5kZXhdLmxvY3VzSWQ7XG4gICAgdGFyZ2V0Q2hyb20uYWxsZWxlc1tsb2N1c0luZGV4XSA9IHtcbiAgICAgIGxvY3VzSWQ6IGJhc2VMZXR0ZXIsXG4gICAgICBsYWJlbDogYCR7YmFzZUxldHRlcn0qYCxcbiAgICAgIG9yaWdpbjogJ211dGF0aW9uJyxcbiAgICAgIG11dGF0ZWQ6IHRydWUsXG4gICAgfTtcbiAgfVxuXG4gIG1hdElubmVyLnNpZ25hdHVyZSA9IGNvbXB1dGVDaHJvbWF0aWRTaWduYXR1cmUobWF0SW5uZXIuYWxsZWxlcyk7XG4gIHBhdElubmVyLnNpZ25hdHVyZSA9IGNvbXB1dGVDaHJvbWF0aWRTaWduYXR1cmUocGF0SW5uZXIuYWxsZWxlcyk7XG5cbiAgY29uc3Qgd2FzQWxyZWFkeUNyb3NzZWQgPSBwYWlyLmNyb3NzZWRMb2NpW2xvY3VzSW5kZXhdO1xuICBwYWlyLmNyb3NzZWRMb2NpW2xvY3VzSW5kZXhdID0gIXdhc0FscmVhZHlDcm9zc2VkO1xuICBwYWlyLmNyb3Nzb3ZlcnMgKz0gMTtcblxuICAvLyBDaGVjayBpZiBpbm5lciBjaHJvbWF0aWRzIGFyZSBnZW51aW5lbHkgcmVjb21iaW5hbnQgKGNvbnRhaW4gbWl4ZWQgb3JpZ2lucylcbiAgY29uc3QgbWF0T3JpZ2lucyA9IG5ldyBTZXQobWF0SW5uZXIuYWxsZWxlcy5tYXAoKGEpID0+IGEub3JpZ2luKSk7XG4gIGNvbnN0IHBhdE9yaWdpbnMgPSBuZXcgU2V0KHBhdElubmVyLmFsbGVsZXMubWFwKChhKSA9PiBhLm9yaWdpbikpO1xuICBjb25zdCBpc1JlY29tYmluYW50ID0gbWF0T3JpZ2lucy5zaXplID4gMSB8fCBwYXRPcmlnaW5zLnNpemUgPiAxO1xuICBjb25zdCBkaXZlcnNpdHlHYWluID0gaXNSZWNvbWJpbmFudCA/IChtdXRhdGVkID8gNDAgOiAyNSkgOiAxMDtcblxuICByZXR1cm4ge1xuICAgIHN3YXBwZWQ6IHRydWUsXG4gICAgbXV0YXRlZCxcbiAgICBkaXZlcnNpdHlHYWluLFxuICAgIGxvY3VzTGFiZWw6IHBhaXIudHJhaXROYW1lc1tsb2N1c0luZGV4XSxcbiAgfTtcbn1cblxuLyoqXG4gKiBSYWRpYXRpb24gZHJpZnQgc2NyYW1ibGVzIGFuIHVucGFpcmVkL3VucHJvdGVjdGVkIGxvY3VzIG9uIGEgcmFuZG9tIGNocm9tYXRpZCxcbiAqIHBvdGVudGlhbGx5IHJldmVydGluZyBhIHJlY29tYmluYW50IHN3YXAgb3IgaW50cm9kdWNpbmcgbm9pc2UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzY3JhbWJsZUxvY3VzQnlSYWRpYXRpb24ocGFpcjogSG9tb2xvZ291c1BhaXIpOiB7IGxvY3VzSW5kZXg6IG51bWJlcjsgdHJhaXQ6IHN0cmluZyB9IHtcbiAgY29uc3QgbG9jdXNJbmRleCA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDQpO1xuICBjb25zdCB0YXJnZXRDaHJvbSA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyBwYWlyLm1hdGVybmFsLmNocm9tYXRpZHNbMF0gOiBwYWlyLnBhdGVybmFsLmNocm9tYXRpZHNbMV07XG4gIGNvbnN0IGN1cnJlbnQgPSB0YXJnZXRDaHJvbS5hbGxlbGVzW2xvY3VzSW5kZXhdO1xuICAvLyBGbGlwIG9yaWdpbiBiYWNrIHRvIG9wcG9zaXRlIHdpdGhvdXQgbXV0YXRpb25cbiAgY29uc3QgbmV4dE9yaWdpbjogJ21hdGVybmFsJyB8ICdwYXRlcm5hbCcgPSBjdXJyZW50Lm9yaWdpbiA9PT0gJ21hdGVybmFsJyA/ICdwYXRlcm5hbCcgOiAnbWF0ZXJuYWwnO1xuICB0YXJnZXRDaHJvbS5hbGxlbGVzW2xvY3VzSW5kZXhdID0ge1xuICAgIGxvY3VzSWQ6IGN1cnJlbnQubG9jdXNJZCxcbiAgICBsYWJlbDogbmV4dE9yaWdpbiA9PT0gJ21hdGVybmFsJyA/IGN1cnJlbnQubG9jdXNJZC50b1VwcGVyQ2FzZSgpIDogY3VycmVudC5sb2N1c0lkLnRvTG93ZXJDYXNlKCksXG4gICAgb3JpZ2luOiBuZXh0T3JpZ2luLFxuICAgIG11dGF0ZWQ6IGZhbHNlLFxuICB9O1xuICB0YXJnZXRDaHJvbS5zaWduYXR1cmUgPSBjb21wdXRlQ2hyb21hdGlkU2lnbmF0dXJlKHRhcmdldENocm9tLmFsbGVsZXMpO1xuICByZXR1cm4geyBsb2N1c0luZGV4LCB0cmFpdDogcGFpci50cmFpdE5hbWVzW2xvY3VzSW5kZXhdIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVFbXB0eURhdWdodGVyQ2VsbHMoKTogW0RhdWdodGVyQ2VsbCwgRGF1Z2h0ZXJDZWxsXSB7XG4gIGNvbnN0IG1ha2VHYW1ldGUgPSAoaW5kZXg6IG51bWJlciwgbGFiZWw6IHN0cmluZyk6IEdhbWV0ZUNlbGwgPT4gKHtcbiAgICBpbmRleCxcbiAgICBsYWJlbCxcbiAgICBjaHJvbWF0aWRzOiBbXSxcbiAgICBwbG9pZHlTdGF0dXM6ICdoYXBsb2lkJyxcbiAgICBpc1VuaXF1ZTogZmFsc2UsXG4gICAgaGFzUmVjb21iaW5hbnQ6IGZhbHNlLFxuICAgIGhhc011dGF0aW9uOiBmYWxzZSxcbiAgICBzaWduYXR1cmU6ICcnLFxuICB9KTtcblxuICByZXR1cm4gW1xuICAgIHtcbiAgICAgIHNpZGU6ICdsZWZ0JyxcbiAgICAgIGNocm9tb3NvbWVzOiBbXSxcbiAgICAgIGdhbWV0ZXM6IFttYWtlR2FtZXRlKDAsICdHYW1ldGUgMScpLCBtYWtlR2FtZXRlKDEsICdHYW1ldGUgMicpXSxcbiAgICB9LFxuICAgIHtcbiAgICAgIHNpZGU6ICdyaWdodCcsXG4gICAgICBjaHJvbW9zb21lczogW10sXG4gICAgICBnYW1ldGVzOiBbbWFrZUdhbWV0ZSgyLCAnR2FtZXRlIDMnKSwgbWFrZUdhbWV0ZSgzLCAnR2FtZXRlIDQnKV0sXG4gICAgfSxcbiAgXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNlcGFyYXRlUGFpck1laW9zaXNJKFxuICBwYWlyOiBIb21vbG9nb3VzUGFpcixcbiAgY2VsbHM6IFtEYXVnaHRlckNlbGwsIERhdWdodGVyQ2VsbF0sXG4gIGNsZWFuOiBib29sZWFuXG4pOiB7IGVycm9yU2lkZTogJ2xlZnQnIHwgJ3JpZ2h0JyB8IG51bGwgfSB7XG4gIGNvbnN0IGxlZnRDaHJvbSA9IHBhaXIuZmxpcHBlZCA/IHBhaXIucGF0ZXJuYWwgOiBwYWlyLm1hdGVybmFsO1xuICBjb25zdCByaWdodENocm9tID0gcGFpci5mbGlwcGVkID8gcGFpci5tYXRlcm5hbCA6IHBhaXIucGF0ZXJuYWw7XG5cbiAgcGFpci5zZXBhcmF0ZWQgPSB0cnVlO1xuICBpZiAoY2xlYW4pIHtcbiAgICBwYWlyLm0xRXJyb3IgPSBmYWxzZTtcbiAgICBwYWlyLm0xRXJyb3JTaWRlID0gbnVsbDtcbiAgICBjZWxsc1swXS5jaHJvbW9zb21lcy5wdXNoKGxlZnRDaHJvbSk7XG4gICAgY2VsbHNbMV0uY2hyb21vc29tZXMucHVzaChyaWdodENocm9tKTtcbiAgICByZXR1cm4geyBlcnJvclNpZGU6IG51bGwgfTtcbiAgfSBlbHNlIHtcbiAgICAvLyBOb25kaXNqdW5jdGlvbiBpbiBNZWlvc2lzIEk6IGJvdGggaG9tb2xvZ3MgbWlncmF0ZSB0byBvbmUgZGF1Z2h0ZXIgY2VsbFxuICAgIGNvbnN0IGVycm9yU2lkZTogJ2xlZnQnIHwgJ3JpZ2h0JyA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAnbGVmdCcgOiAncmlnaHQnO1xuICAgIHBhaXIubTFFcnJvciA9IHRydWU7XG4gICAgcGFpci5tMUVycm9yU2lkZSA9IGVycm9yU2lkZTtcbiAgICBpZiAoZXJyb3JTaWRlID09PSAnbGVmdCcpIHtcbiAgICAgIGNlbGxzWzBdLmNocm9tb3NvbWVzLnB1c2gobGVmdENocm9tLCByaWdodENocm9tKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2VsbHNbMV0uY2hyb21vc29tZXMucHVzaChsZWZ0Q2hyb20sIHJpZ2h0Q2hyb20pO1xuICAgIH1cbiAgICByZXR1cm4geyBlcnJvclNpZGUgfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVwYWlyTWVpb3Npc0lFcnJvcihcbiAgcGFpcnM6IEhvbW9sb2dvdXNQYWlyW10sXG4gIGNlbGxzOiBbRGF1Z2h0ZXJDZWxsLCBEYXVnaHRlckNlbGxdXG4pOiBIb21vbG9nb3VzUGFpciB8IG51bGwge1xuICBjb25zdCBicm9rZW4gPSBwYWlycy5maW5kKChwKSA9PiBwLnNlcGFyYXRlZCAmJiBwLm0xRXJyb3IpO1xuICBpZiAoIWJyb2tlbikgcmV0dXJuIG51bGw7XG5cbiAgY29uc3QgZnJvbUNlbGwgPSBicm9rZW4ubTFFcnJvclNpZGUgPT09ICdsZWZ0JyA/IGNlbGxzWzBdIDogY2VsbHNbMV07XG4gIGNvbnN0IHRvQ2VsbCA9IGJyb2tlbi5tMUVycm9yU2lkZSA9PT0gJ2xlZnQnID8gY2VsbHNbMV0gOiBjZWxsc1swXTtcblxuICAvLyBGaW5kIG9uZSBvZiB0aGUgdHdvIGhvbW9sb2dzIGJlbG9uZ2luZyB0byBgYnJva2VuLnBhaXJJZGAgaW4gYGZyb21DZWxsYCBhbmQgbW92ZSBpdCB0byBgdG9DZWxsYFxuICBjb25zdCBpZHggPSBmcm9tQ2VsbC5jaHJvbW9zb21lcy5maW5kSW5kZXgoKGMpID0+IGMucGFpcklkID09PSBicm9rZW4ucGFpcklkKTtcbiAgaWYgKGlkeCA+PSAwKSB7XG4gICAgY29uc3QgW21vdmVkXSA9IGZyb21DZWxsLmNocm9tb3NvbWVzLnNwbGljZShpZHgsIDEpO1xuICAgIHRvQ2VsbC5jaHJvbW9zb21lcy5wdXNoKG1vdmVkKTtcbiAgfVxuICBicm9rZW4ubTFFcnJvciA9IGZhbHNlO1xuICBicm9rZW4ubTFFcnJvclNpZGUgPSBudWxsO1xuICByZXR1cm4gYnJva2VuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3BsaXRDaHJvbWF0aWRNZWlvc2lzSUkoXG4gIGNlbGw6IERhdWdodGVyQ2VsbCxcbiAgY2hyb21JbmRleDogbnVtYmVyLFxuICBjbGVhbjogYm9vbGVhblxuKTogeyBlcnJvcjogYm9vbGVhbiB9IHtcbiAgY29uc3QgY2hyb20gPSBjZWxsLmNocm9tb3NvbWVzW2Nocm9tSW5kZXhdO1xuICBpZiAoIWNocm9tIHx8IGNocm9tLnNwbGl0SW5NMikgcmV0dXJuIHsgZXJyb3I6IGZhbHNlIH07XG5cbiAgY2hyb20uc3BsaXRJbk0yID0gdHJ1ZTtcbiAgaWYgKGNsZWFuKSB7XG4gICAgY2hyb20ubTJFcnJvciA9IGZhbHNlO1xuICAgIGNlbGwuZ2FtZXRlc1swXS5jaHJvbWF0aWRzLnB1c2goY2hyb20uY2hyb21hdGlkc1swXSk7XG4gICAgY2VsbC5nYW1ldGVzWzFdLmNocm9tYXRpZHMucHVzaChjaHJvbS5jaHJvbWF0aWRzWzFdKTtcbiAgICByZXR1cm4geyBlcnJvcjogZmFsc2UgfTtcbiAgfSBlbHNlIHtcbiAgICAvLyBOb25kaXNqdW5jdGlvbiBpbiBNZWlvc2lzIElJOiBib3RoIHNpc3RlciBjaHJvbWF0aWRzIGdvIHRvIG9uZSBnYW1ldGVcbiAgICBjaHJvbS5tMkVycm9yID0gdHJ1ZTtcbiAgICBjb25zdCB0YXJnZXQgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMCA6IDE7XG4gICAgY2VsbC5nYW1ldGVzW3RhcmdldF0uY2hyb21hdGlkcy5wdXNoKGNocm9tLmNocm9tYXRpZHNbMF0sIGNocm9tLmNocm9tYXRpZHNbMV0pO1xuICAgIHJldHVybiB7IGVycm9yOiB0cnVlIH07XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlcGFpck1laW9zaXNJSUVycm9yKGNlbGxzOiBbRGF1Z2h0ZXJDZWxsLCBEYXVnaHRlckNlbGxdKTogYm9vbGVhbiB7XG4gIGZvciAoY29uc3QgY2VsbCBvZiBjZWxscykge1xuICAgIGNvbnN0IGJyb2tlbiA9IGNlbGwuY2hyb21vc29tZXMuZmluZCgoYykgPT4gYy5zcGxpdEluTTIgJiYgYy5tMkVycm9yKTtcbiAgICBpZiAoIWJyb2tlbikgY29udGludWU7XG5cbiAgICAvLyBNb3ZlIG9uZSBvZiBpdHMgc2lzdGVyIGNocm9tYXRpZHMgZnJvbSB0aGUgb3ZlcmxvYWRlZCBnYW1ldGUgdG8gdGhlIHVuZGVybG9hZGVkIGdhbWV0ZVxuICAgIGNvbnN0IGcwSGFzQm90aCA9XG4gICAgICBjZWxsLmdhbWV0ZXNbMF0uY2hyb21hdGlkcy5maWx0ZXIoKGNoKSA9PiBjaC5wYWlySWQgPT09IGJyb2tlbi5wYWlySWQpLmxlbmd0aCA+XG4gICAgICBjZWxsLmdhbWV0ZXNbMV0uY2hyb21hdGlkcy5maWx0ZXIoKGNoKSA9PiBjaC5wYWlySWQgPT09IGJyb2tlbi5wYWlySWQpLmxlbmd0aDtcbiAgICBjb25zdCBmcm9tRyA9IGcwSGFzQm90aCA/IGNlbGwuZ2FtZXRlc1swXSA6IGNlbGwuZ2FtZXRlc1sxXTtcbiAgICBjb25zdCB0b0cgPSBnMEhhc0JvdGggPyBjZWxsLmdhbWV0ZXNbMV0gOiBjZWxsLmdhbWV0ZXNbMF07XG4gICAgY29uc3QgaWR4ID0gZnJvbUcuY2hyb21hdGlkcy5maW5kSW5kZXgoKGNoKSA9PiBjaC5wYWlySWQgPT09IGJyb2tlbi5wYWlySWQpO1xuICAgIGlmIChpZHggPj0gMCkge1xuICAgICAgY29uc3QgW21vdmVkXSA9IGZyb21HLmNocm9tYXRpZHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB0b0cuY2hyb21hdGlkcy5wdXNoKG1vdmVkKTtcbiAgICB9XG4gICAgYnJva2VuLm0yRXJyb3IgPSBmYWxzZTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuICByZXR1cm4gZmFsc2U7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUdhbWV0ZXMoXG4gIGNlbGxzOiBbRGF1Z2h0ZXJDZWxsLCBEYXVnaHRlckNlbGxdLFxuICBleHBlY3RlZE46IG51bWJlcixcbiAgY3VycmVudENvbnNlcnZhdGlvblBvaW50czogbnVtYmVyLFxuICB1bmxvY2tlZElkczogc3RyaW5nW10sXG4gIHZpYWJpbGl0eTogbnVtYmVyLFxuICBjb21ibzogbnVtYmVyXG4pOiBFdmFsdWF0aW9uU3VtbWFyeSB7XG4gIGNvbnN0IGFsbEdhbWV0ZXM6IEdhbWV0ZUNlbGxbXSA9IFtcbiAgICBjZWxsc1swXS5nYW1ldGVzWzBdLFxuICAgIGNlbGxzWzBdLmdhbWV0ZXNbMV0sXG4gICAgY2VsbHNbMV0uZ2FtZXRlc1swXSxcbiAgICBjZWxsc1sxXS5nYW1ldGVzWzFdLFxuICBdO1xuXG4gIC8vIEJ1aWxkIHNvcnRlZCBnZW5ldGljIHNpZ25hdHVyZXMgZm9yIGVhY2ggZ2FtZXRlXG4gIGNvbnN0IHNpZ0NvdW50cyA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgZm9yIChjb25zdCBnIG9mIGFsbEdhbWV0ZXMpIHtcbiAgICAvLyBQbG9pZHkgY2hlY2s6IG11c3QgaGF2ZSBleGFjdGx5IGBleHBlY3RlZE5gIGNocm9tYXRpZHMgQU5EIG9uZSBwZXIgcGFpcklkXG4gICAgY29uc3QgcGFpcklkcyA9IG5ldyBTZXQoZy5jaHJvbWF0aWRzLm1hcCgoYykgPT4gYy5wYWlySWQpKTtcbiAgICBpZiAoZy5jaHJvbWF0aWRzLmxlbmd0aCA+IGV4cGVjdGVkTikge1xuICAgICAgZy5wbG9pZHlTdGF0dXMgPSAndHJpc29teSc7XG4gICAgfSBlbHNlIGlmIChnLmNocm9tYXRpZHMubGVuZ3RoIDwgZXhwZWN0ZWROIHx8IHBhaXJJZHMuc2l6ZSA8IGV4cGVjdGVkTikge1xuICAgICAgZy5wbG9pZHlTdGF0dXMgPSAnbW9ub3NvbXknO1xuICAgIH0gZWxzZSB7XG4gICAgICBnLnBsb2lkeVN0YXR1cyA9ICdoYXBsb2lkJztcbiAgICB9XG5cbiAgICBnLmhhc1JlY29tYmluYW50ID0gZy5jaHJvbWF0aWRzLnNvbWUoKGNoKSA9PiB7XG4gICAgICBjb25zdCBvcmlnaW5zID0gbmV3IFNldChjaC5hbGxlbGVzLm1hcCgoYSkgPT4gYS5vcmlnaW4pKTtcbiAgICAgIHJldHVybiBvcmlnaW5zLnNpemUgPiAxO1xuICAgIH0pO1xuICAgIGcuaGFzTXV0YXRpb24gPSBnLmNocm9tYXRpZHMuc29tZSgoY2gpID0+IGNoLmFsbGVsZXMuc29tZSgoYSkgPT4gYS5tdXRhdGVkKSk7XG5cbiAgICBjb25zdCBzb3J0ZWRTaWdzID0gWy4uLmcuY2hyb21hdGlkc11cbiAgICAgIC5zb3J0KChhLCBiKSA9PiBhLnBhaXJJZCAtIGIucGFpcklkKVxuICAgICAgLm1hcCgoYykgPT4gYy5zaWduYXR1cmUpXG4gICAgICAuam9pbignfHwnKTtcbiAgICBnLnNpZ25hdHVyZSA9IGAke2cucGxvaWR5U3RhdHVzfTo6JHtzb3J0ZWRTaWdzfWA7XG4gICAgc2lnQ291bnRzLnNldChnLnNpZ25hdHVyZSwgKHNpZ0NvdW50cy5nZXQoZy5zaWduYXR1cmUpID8/IDApICsgMSk7XG4gIH1cblxuICBsZXQgaGFwbG9pZENvdW50ID0gMDtcbiAgbGV0IHJlY29tYmluYW50Q291bnQgPSAwO1xuICBsZXQgbXV0YXRpb25Db3VudCA9IDA7XG4gIGNvbnN0IHNlZW5VbmlxdWUgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICBmb3IgKGNvbnN0IGcgb2YgYWxsR2FtZXRlcykge1xuICAgIGlmIChnLnBsb2lkeVN0YXR1cyA9PT0gJ2hhcGxvaWQnKSBoYXBsb2lkQ291bnQrKztcbiAgICBpZiAoZy5oYXNSZWNvbWJpbmFudCkgcmVjb21iaW5hbnRDb3VudCsrO1xuICAgIGlmIChnLmhhc011dGF0aW9uKSBtdXRhdGlvbkNvdW50Kys7XG4gICAgZy5pc1VuaXF1ZSA9IChzaWdDb3VudHMuZ2V0KGcuc2lnbmF0dXJlKSA/PyAwKSA9PT0gMTtcbiAgICBzZWVuVW5pcXVlLmFkZChnLnNpZ25hdHVyZSk7XG4gIH1cblxuICBjb25zdCB1bmlxdWVDb3VudCA9IHNlZW5VbmlxdWUuc2l6ZTtcbiAgY29uc3QgcGVyZmVjdFBsb2lkeSA9IGhhcGxvaWRDb3VudCA9PT0gNDtcbiAgY29uc3QgYWxsVW5pcXVlID0gdW5pcXVlQ291bnQgPT09IDQ7XG5cbiAgY29uc3QgYmFzZVNjb3JlID1cbiAgICBoYXBsb2lkQ291bnQgKiA5MCArXG4gICAgdW5pcXVlQ291bnQgKiA3NSArXG4gICAgcmVjb21iaW5hbnRDb3VudCAqIDQ1ICtcbiAgICBtdXRhdGlvbkNvdW50ICogODAgK1xuICAgIChwZXJmZWN0UGxvaWR5ID8gMTUwIDogMCkgK1xuICAgIChhbGxVbmlxdWUgPyAxNTAgOiAwKTtcblxuICBjb25zdCB2aWFiaWxpdHlNdWx0ID0gMC41ICsgKE1hdGgubWF4KDAsIHZpYWJpbGl0eSkgLyAxMDApICogMC41O1xuICBjb25zdCBjb21ib0JvbnVzID0gMSArIE1hdGgubWluKGNvbWJvLCA0KSAqIDAuMTtcbiAgY29uc3Qgcm91bmRTY29yZSA9IE1hdGgucm91bmQoYmFzZVNjb3JlICogdmlhYmlsaXR5TXVsdCAqIGNvbWJvQm9udXMpO1xuICBjb25zdCBjb25zZXJ2YXRpb25FYXJuZWQgPSBNYXRoLnJvdW5kKHJvdW5kU2NvcmUgKiAwLjY1KTtcblxuICBjb25zdCBuZXh0VG90YWwgPSBjdXJyZW50Q29uc2VydmF0aW9uUG9pbnRzICsgY29uc2VydmF0aW9uRWFybmVkO1xuICBjb25zdCBuZXdseVVubG9ja2VkU3BlY2llcyA9XG4gICAgU1BFQ0lFU19NSUxFU1RPTkVTLmZpbmQoXG4gICAgICAobSkgPT4gbmV4dFRvdGFsID49IG0udGhyZXNob2xkICYmICF1bmxvY2tlZElkcy5pbmNsdWRlcyhtLmlkKVxuICAgICkgPz8gbnVsbDtcblxuICByZXR1cm4ge1xuICAgIGdhbWV0ZXM6IGFsbEdhbWV0ZXMsXG4gICAgZXhwZWN0ZWROLFxuICAgIGhhcGxvaWRDb3VudCxcbiAgICB1bmlxdWVDb3VudCxcbiAgICByZWNvbWJpbmFudENvdW50LFxuICAgIG11dGF0aW9uQ291bnQsXG4gICAgcm91bmRTY29yZSxcbiAgICBjb25zZXJ2YXRpb25FYXJuZWQsXG4gICAgbmV3bHlVbmxvY2tlZFNwZWNpZXMsXG4gICAgcGVyZmVjdFBsb2lkeSxcbiAgICBhbGxVbmlxdWUsXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBBbGxlbGVPcmlnaW4sIENocm9tYXRpZCwgRHVwbGljYXRlZENocm9tb3NvbWUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBBTEVUVEUgPSB7XG4gIGJnOiAweDA3MGIxZSxcbiAgcGFuZWxCZzogMHgwYjEzMzIsXG4gIHBhbmVsQm9yZGVyOiAweDI0NTY4YSxcbiAgbWF0ZXJuYWw6IDB4MjJmMGZmLFxuICBtYXRlcm5hbERhcms6IDB4MGI2Yjg4LFxuICBwYXRlcm5hbDogMHhmZjNiOWEsXG4gIHBhdGVybmFsRGFyazogMHg4NzE1NGQsXG4gIG11dGF0aW9uOiAweGU0ZmYzZCxcbiAgbXV0YXRpb25EYXJrOiAweDdlOGExMCxcbiAgc3BpbmRsZTogMHhmZmQxNjYsXG4gIGVtZXJhbGQ6IDB4MjhmNWE4LFxuICBkYW5nZXI6IDB4ZmY0NjVhLFxuICBhbWJlcjogMHhmZmI4MzAsXG4gIHRleHRMaWdodDogJyNFOEY3RkYnLFxuICB0ZXh0TXV0ZWQ6ICcjODhCNEQ2JyxcbiAgdGV4dEN5YW46ICcjM0NGNEZGJyxcbiAgdGV4dE1hZ2VudGE6ICcjRkY2QkI4JyxcbiAgdGV4dEdvbGQ6ICcjRkZFMDY2Jyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBhbGxlbGVDb2xvcihvcmlnaW46IEFsbGVsZU9yaWdpbik6IG51bWJlciB7XG4gIGlmIChvcmlnaW4gPT09ICdtYXRlcm5hbCcpIHJldHVybiBQQUxFVFRFLm1hdGVybmFsO1xuICBpZiAob3JpZ2luID09PSAncGF0ZXJuYWwnKSByZXR1cm4gUEFMRVRURS5wYXRlcm5hbDtcbiAgcmV0dXJuIFBBTEVUVEUubXV0YXRpb247XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhbGxlbGVEYXJrQ29sb3Iob3JpZ2luOiBBbGxlbGVPcmlnaW4pOiBudW1iZXIge1xuICBpZiAob3JpZ2luID09PSAnbWF0ZXJuYWwnKSByZXR1cm4gUEFMRVRURS5tYXRlcm5hbERhcms7XG4gIGlmIChvcmlnaW4gPT09ICdwYXRlcm5hbCcpIHJldHVybiBQQUxFVFRFLnBhdGVybmFsRGFyaztcbiAgcmV0dXJuIFBBTEVUVEUubXV0YXRpb25EYXJrO1xufVxuXG4vKipcbiAqIERyYXdzIGEgbHVtaW5vdXMgZmx1b3Jlc2NlbmNlIGNlbGwgbWVtYnJhbmUgKGRvdWJsZS1yaW5nIHdpdGggc3VidGxlIGlubmVyIGdsb3cpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZHJhd0NlbGxNZW1icmFuZShcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICByeDogbnVtYmVyLFxuICByeTogbnVtYmVyLFxuICBib3JkZXJDb2xvciA9IDB4MmE3ZmZmLFxuICBhbHBoYSA9IDAuOSxcbiAgZmlsbENvbG9yID0gMHgwYzE2M2Fcbik6IHZvaWQge1xuICAvLyBPdXRlciBzb2Z0IGhhbG9cbiAgZy5saW5lU3R5bGUoMTAsIGJvcmRlckNvbG9yLCAwLjA4ICogYWxwaGEpO1xuICBnLnN0cm9rZUVsbGlwc2UoY3gsIGN5LCByeCAqIDIgKyAxMiwgcnkgKiAyICsgMTIpO1xuXG4gIC8vIElubmVyIGN5dG9wbGFzbWljIHRpbnRcbiAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCAwLjQyICogYWxwaGEpO1xuICBnLmZpbGxFbGxpcHNlKGN4LCBjeSwgcnggKiAyLCByeSAqIDIpO1xuXG4gIC8vIE91dGVyIGxpcGlkIGJpbGF5ZXIgcmluZ1xuICBnLmxpbmVTdHlsZSgyLjUsIGJvcmRlckNvbG9yLCAwLjcyICogYWxwaGEpO1xuICBnLnN0cm9rZUVsbGlwc2UoY3gsIGN5LCByeCAqIDIsIHJ5ICogMik7XG5cbiAgLy8gSW5uZXIgbWVtYnJhbmUgaGlnaGxpZ2h0XG4gIGcubGluZVN0eWxlKDEsIDB4N2NlOGZmLCAwLjI1ICogYWxwaGEpO1xuICBnLnN0cm9rZUVsbGlwc2UoY3gsIGN5LCByeCAqIDIgLSA4LCByeSAqIDIgLSA4KTtcbn1cblxuLyoqXG4gKiBEcmF3cyBhIHNpbmdsZSBjaHJvbWF0aWQgdmVydGljYWxseSBjZW50ZXJlZCBhdCAoY3gsIGN5KSB3aXRoIDQgZ2xvd2luZyBhbGxlbGUgYmFuZHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3U2luZ2xlQ2hyb21hdGlkKFxuICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gIGNocm9tYXRpZDogQ2hyb21hdGlkLFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICB3aWR0aDogbnVtYmVyLFxuICBoZWlnaHQ6IG51bWJlcixcbiAgYW5nbGVSYWQgPSAwLFxuICBoaWdobGlnaHRMb2N1cyA9IC0xXG4pOiB7IGxvY3VzUG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+IH0ge1xuICBjb25zdCBoYWxmSCA9IGhlaWdodCAvIDI7XG4gIGNvbnN0IGJhbmRHYXAgPSBNYXRoLm1heCgyLCBoZWlnaHQgKiAwLjA0KTtcbiAgY29uc3QgY2VudHJvbWVyZUdhcCA9IE1hdGgubWF4KDQsIGhlaWdodCAqIDAuMDgpO1xuICBjb25zdCB1c2FibGVIID0gaGVpZ2h0IC0gYmFuZEdhcCAqIDIgLSBjZW50cm9tZXJlR2FwO1xuICBjb25zdCBiYW5kSCA9IHVzYWJsZUggLyA0O1xuICBjb25zdCByYWRpdXMgPSBNYXRoLm1heCgzLCB3aWR0aCAqIDAuNDQpO1xuXG4gIGNvbnN0IGNvcyA9IE1hdGguY29zKGFuZ2xlUmFkKTtcbiAgY29uc3Qgc2luID0gTWF0aC5zaW4oYW5nbGVSYWQpO1xuICBjb25zdCByb3QgPSAobHg6IG51bWJlciwgbHk6IG51bWJlcikgPT4gKHtcbiAgICB4OiBjeCArIGx4ICogY29zIC0gbHkgKiBzaW4sXG4gICAgeTogY3kgKyBseCAqIHNpbiArIGx5ICogY29zLFxuICB9KTtcblxuICAvLyBDb21wdXRlIHZlcnRpY2FsIGNlbnRlciBvZiBlYWNoIG9mIHRoZSA0IGJhbmRzXG4gIGNvbnN0IGJhbmRZQ2VudGVycyA9IFtcbiAgICAtaGFsZkggKyBiYW5kSCAqIDAuNSxcbiAgICAtY2VudHJvbWVyZUdhcCAqIDAuNSAtIGJhbmRIICogMC41LFxuICAgIGNlbnRyb21lcmVHYXAgKiAwLjUgKyBiYW5kSCAqIDAuNSxcbiAgICBoYWxmSCAtIGJhbmRIICogMC41LFxuICBdO1xuXG4gIGNvbnN0IGxvY3VzUG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+ID0gW107XG5cbiAgLy8gU3BpbmUgY29ubmVjdG9yIHRocm91Z2ggY2VudHJvbWVyZVxuICBjb25zdCBwVG9wID0gcm90KDAsIC1oYWxmSCArIGJhbmRIICogMC41KTtcbiAgY29uc3QgcEJvdCA9IHJvdCgwLCBoYWxmSCAtIGJhbmRIICogMC41KTtcbiAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMiwgd2lkdGggKiAwLjM1KSwgMHgxYjJiNTksIDAuOSk7XG4gIGcuYmVnaW5QYXRoKCk7XG4gIGcubW92ZVRvKHBUb3AueCwgcFRvcC55KTtcbiAgZy5saW5lVG8ocEJvdC54LCBwQm90LnkpO1xuICBnLnN0cm9rZVBhdGgoKTtcblxuICAvLyBEcmF3IGVhY2ggYWxsZWxlIGJhbmQgYXMgYSBnbG93aW5nIGNhcHN1bGUgKG9yaWVudGVkIGFsb25nIGFuZ2xlUmFkKVxuICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgIGNvbnN0IGFsbGVsZSA9IGNocm9tYXRpZC5hbGxlbGVzW2ldO1xuICAgIGNvbnN0IGNvbCA9IGFsbGVsZUNvbG9yKGFsbGVsZS5vcmlnaW4pO1xuICAgIGNvbnN0IGRhcmsgPSBhbGxlbGVEYXJrQ29sb3IoYWxsZWxlLm9yaWdpbik7XG4gICAgY29uc3QgbG9jYWxZID0gYmFuZFlDZW50ZXJzW2ldO1xuICAgIGNvbnN0IHB0ID0gcm90KDAsIGxvY2FsWSk7XG4gICAgbG9jdXNQb2ludHMucHVzaChwdCk7XG5cbiAgICBjb25zdCBpc0hvdCA9IGkgPT09IGhpZ2hsaWdodExvY3VzO1xuICAgIGNvbnN0IHcgPSB3aWR0aCAqIChpc0hvdCA/IDEuMTggOiAxLjApO1xuICAgIGNvbnN0IGggPSBiYW5kSDtcblxuICAgIGlmIChNYXRoLmFicyhhbmdsZVJhZCkgPCAwLjAyKSB7XG4gICAgICAvLyBGYXN0IGF4aXMtYWxpZ25lZCByb3VuZGVkIHJlY3Qgd2l0aCBmbHVvcmVzY2VudCBoYWxvXG4gICAgICBnLmZpbGxTdHlsZShjb2wsIGlzSG90ID8gMC4zNiA6IDAuMTgpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QocHQueCAtIHcgKiAwLjgsIHB0LnkgLSBoICogMC41OCwgdyAqIDEuNiwgaCAqIDEuMTYsIHJhZGl1cyArIDMpO1xuXG4gICAgICBnLmZpbGxTdHlsZShkYXJrLCAwLjk1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHB0LnggLSB3IC8gMiwgcHQueSAtIGggLyAyLCB3LCBoLCByYWRpdXMpO1xuXG4gICAgICBnLmZpbGxTdHlsZShjb2wsIDAuOTYpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QocHQueCAtIHcgKiAwLjM4LCBwdC55IC0gaCAqIDAuNDIsIHcgKiAwLjc2LCBoICogMC44NCwgTWF0aC5tYXgoMiwgcmFkaXVzICogMC43KSk7XG5cbiAgICAgIC8vIEJyaWdodCBmbHVvcmVzY2VuY2UgY29yZSBoaWdobGlnaHRcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCBpc0hvdCA/IDAuODUgOiAwLjQ1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHB0LnggLSB3ICogMC4xNCwgcHQueSAtIGggKiAwLjM0LCB3ICogMC4yOCwgaCAqIDAuNjgsIE1hdGgubWF4KDEsIHJhZGl1cyAqIDAuMzUpKTtcblxuICAgICAgaWYgKGFsbGVsZS5tdXRhdGVkKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDEuOCwgMHhmZmZmZmYsIDAuOSk7XG4gICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocHQueCAtIHcgKiAwLjU2LCBwdC55IC0gaCAqIDAuNTIsIHcgKiAxLjEyLCBoICogMS4wNCwgcmFkaXVzICsgMSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEFuZ2xlZCBjYXBzdWxlIGFwcHJveGltYXRlZCBhcyB0aGljayByb3VuZC1jYXBwZWQgc3Ryb2tlXG4gICAgICBjb25zdCBzZWdBID0gcm90KDAsIGxvY2FsWSAtIGggKiAwLjM1KTtcbiAgICAgIGNvbnN0IHNlZ0IgPSByb3QoMCwgbG9jYWxZICsgaCAqIDAuMzUpO1xuICAgICAgZy5saW5lU3R5bGUodyAqIDEuNSwgY29sLCBpc0hvdCA/IDAuMzQgOiAwLjE2KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzZWdBLngsIHNlZ0EueSk7XG4gICAgICBnLmxpbmVUbyhzZWdCLngsIHNlZ0IueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgZy5saW5lU3R5bGUodywgY29sLCAwLjk1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzZWdBLngsIHNlZ0EueSk7XG4gICAgICBnLmxpbmVUbyhzZWdCLngsIHNlZ0IueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgZy5saW5lU3R5bGUodyAqIDAuMzUsIDB4ZmZmZmZmLCAwLjUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHNlZ0EueCwgc2VnQS55KTtcbiAgICAgIGcubGluZVRvKHNlZ0IueCwgc2VnQi55KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIENlbnRyb21lcmUgcGluY2ggYmVhZFxuICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45Mik7XG4gIGcuZmlsbENpcmNsZShjeCwgY3ksIE1hdGgubWF4KDIuNSwgd2lkdGggKiAwLjMyKSk7XG4gIGcubGluZVN0eWxlKDEuNSwgMHhmZmUwNjYsIDAuODUpO1xuICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIE1hdGgubWF4KDMuNSwgd2lkdGggKiAwLjQ0KSk7XG5cbiAgcmV0dXJuIHsgbG9jdXNQb2ludHMgfTtcbn1cblxuLyoqXG4gKiBEcmF3cyBhIGR1cGxpY2F0ZWQgY2hyb21vc29tZSAoMiBzaXN0ZXIgY2hyb21hdGlkcyBqb2luZWQgYXQgYSBnbG93aW5nIGNlbnRyb21lcmUpLlxuICogV2hlbiBgc3luYXBzaXNTcHJlYWRgIGlzIHNtYWxsLCBjaHJvbWF0aWRzIHN0YXkgdGlnaHQ7IHdoZW4gbGFyZ2VyLCB0aGV5IGZsYXJlIHNsaWdodGx5IGxpa2UgYW4gWC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdEdXBsaWNhdGVkQ2hyb21vc29tZShcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICBjaHJvbTogRHVwbGljYXRlZENocm9tb3NvbWUsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIGNocm9tYXRpZFc6IG51bWJlcixcbiAgY2hyb21hdGlkSDogbnVtYmVyLFxuICBzaXN0ZXJHYXA6IG51bWJlcixcbiAgaGlnaGxpZ2h0TG9jdXMgPSAtMSxcbiAgaG9yaXpvbnRhbCA9IGZhbHNlXG4pOiB7XG4gIGxlZnRMb2NpOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+O1xuICByaWdodExvY2k6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT47XG59IHtcbiAgaWYgKCFob3Jpem9udGFsKSB7XG4gICAgY29uc3QgbGVmdFJlcyA9IGRyYXdTaW5nbGVDaHJvbWF0aWQoXG4gICAgICBnLFxuICAgICAgY2hyb20uY2hyb21hdGlkc1swXSxcbiAgICAgIGN4IC0gc2lzdGVyR2FwICogMC41LFxuICAgICAgY3ksXG4gICAgICBjaHJvbWF0aWRXLFxuICAgICAgY2hyb21hdGlkSCxcbiAgICAgIDAsXG4gICAgICBoaWdobGlnaHRMb2N1c1xuICAgICk7XG4gICAgY29uc3QgcmlnaHRSZXMgPSBkcmF3U2luZ2xlQ2hyb21hdGlkKFxuICAgICAgZyxcbiAgICAgIGNocm9tLmNocm9tYXRpZHNbMV0sXG4gICAgICBjeCArIHNpc3RlckdhcCAqIDAuNSxcbiAgICAgIGN5LFxuICAgICAgY2hyb21hdGlkVyxcbiAgICAgIGNocm9tYXRpZEgsXG4gICAgICAwLFxuICAgICAgaGlnaGxpZ2h0TG9jdXNcbiAgICApO1xuXG4gICAgLy8gQ2VudHJvbWVyZSBicmlkZ2Ugam9pbmluZyB0aGUgdHdvIHNpc3RlciBjaHJvbWF0aWRzXG4gICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMywgY2hyb21hdGlkVyAqIDAuNDIpLCAweGZmZTA2NiwgMC44NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhjeCAtIHNpc3RlckdhcCAqIDAuNSwgY3kpO1xuICAgIGcubGluZVRvKGN4ICsgc2lzdGVyR2FwICogMC41LCBjeSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgTWF0aC5tYXgoMy41LCBjaHJvbWF0aWRXICogMC4zOCkpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGxlZnRMb2NpOiBsZWZ0UmVzLmxvY3VzUG9pbnRzLFxuICAgICAgcmlnaHRMb2NpOiByaWdodFJlcy5sb2N1c1BvaW50cyxcbiAgICB9O1xuICB9IGVsc2Uge1xuICAgIC8vIEhvcml6b250YWwgb3JpZW50YXRpb24gZm9yIE1laW9zaXMgSUkgKHNpc3RlciBjaHJvbWF0aWRzIHN0YWNrZWQgdG9wICYgYm90dG9tIHNvIHRoZXkgc3BsaXQgdmVydGljYWxseSlcbiAgICBjb25zdCB0b3BSZXMgPSBkcmF3U2luZ2xlQ2hyb21hdGlkKFxuICAgICAgZyxcbiAgICAgIGNocm9tLmNocm9tYXRpZHNbMF0sXG4gICAgICBjeCxcbiAgICAgIGN5IC0gc2lzdGVyR2FwICogMC41LFxuICAgICAgY2hyb21hdGlkVyxcbiAgICAgIGNocm9tYXRpZEgsXG4gICAgICBNYXRoLlBJIC8gMixcbiAgICAgIGhpZ2hsaWdodExvY3VzXG4gICAgKTtcbiAgICBjb25zdCBib3RSZXMgPSBkcmF3U2luZ2xlQ2hyb21hdGlkKFxuICAgICAgZyxcbiAgICAgIGNocm9tLmNocm9tYXRpZHNbMV0sXG4gICAgICBjeCxcbiAgICAgIGN5ICsgc2lzdGVyR2FwICogMC41LFxuICAgICAgY2hyb21hdGlkVyxcbiAgICAgIGNocm9tYXRpZEgsXG4gICAgICBNYXRoLlBJIC8gMixcbiAgICAgIGhpZ2hsaWdodExvY3VzXG4gICAgKTtcblxuICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDMsIGNocm9tYXRpZFcgKiAwLjQyKSwgMHhmZmUwNjYsIDAuODUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oY3gsIGN5IC0gc2lzdGVyR2FwICogMC41KTtcbiAgICBnLmxpbmVUbyhjeCwgY3kgKyBzaXN0ZXJHYXAgKiAwLjUpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTUpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIE1hdGgubWF4KDMuNSwgY2hyb21hdGlkVyAqIDAuMzgpKTtcblxuICAgIHJldHVybiB7XG4gICAgICBsZWZ0TG9jaTogdG9wUmVzLmxvY3VzUG9pbnRzLFxuICAgICAgcmlnaHRMb2NpOiBib3RSZXMubG9jdXNQb2ludHMsXG4gICAgfTtcbiAgfVxufVxuXG4vKipcbiAqIERyYXdzIGEgZ2xvd2luZyBjdXJ2ZWQgc3BpbmRsZSBmaWJlciBmcm9tIGEgY2VudHJvc29tZSBwb2xlIHRvIGEga2luZXRvY2hvcmUgcG9pbnQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3U3BpbmRsZUZpYmVyKFxuICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gIHgxOiBudW1iZXIsXG4gIHkxOiBudW1iZXIsXG4gIHgyOiBudW1iZXIsXG4gIHkyOiBudW1iZXIsXG4gIGNvbG9yID0gUEFMRVRURS5zcGluZGxlLFxuICBhbHBoYSA9IDAuNTVcbik6IHZvaWQge1xuICBnLmxpbmVTdHlsZSg0LCBjb2xvciwgYWxwaGEgKiAwLjIpO1xuICBnLmJlZ2luUGF0aCgpO1xuICBnLm1vdmVUbyh4MSwgeTEpO1xuICBnLmxpbmVUbyh4MiwgeTIpO1xuICBnLnN0cm9rZVBhdGgoKTtcblxuICBnLmxpbmVTdHlsZSgxLjQsIGNvbG9yLCBhbHBoYSk7XG4gIGcuYmVnaW5QYXRoKCk7XG4gIGcubW92ZVRvKHgxLCB5MSk7XG4gIGcubGluZVRvKHgyLCB5Mik7XG4gIGcuc3Ryb2tlUGF0aCgpO1xufVxuXG4vKipcbiAqIERyYXdzIGEgZGFzaGVkIGdsb3dpbmcgbWV0YXBoYXNlIHBsYXRlIGxpbmUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkcmF3RGFzaGVkTGluZShcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICB4MTogbnVtYmVyLFxuICB5MTogbnVtYmVyLFxuICB4MjogbnVtYmVyLFxuICB5MjogbnVtYmVyLFxuICBjb2xvcjogbnVtYmVyLFxuICBhbHBoYTogbnVtYmVyLFxuICBkYXNoTGVuID0gMTAsXG4gIGdhcExlbiA9IDhcbik6IHZvaWQge1xuICBjb25zdCBkeCA9IHgyIC0geDE7XG4gIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgaWYgKGRpc3QgPCAxKSByZXR1cm47XG4gIGNvbnN0IHV4ID0gZHggLyBkaXN0O1xuICBjb25zdCB1eSA9IGR5IC8gZGlzdDtcblxuICBnLmxpbmVTdHlsZSgyLCBjb2xvciwgYWxwaGEpO1xuICBsZXQgZCA9IDA7XG4gIHdoaWxlIChkIDwgZGlzdCkge1xuICAgIGNvbnN0IGVuZCA9IE1hdGgubWluKGRpc3QsIGQgKyBkYXNoTGVuKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHgxICsgdXggKiBkLCB5MSArIHV5ICogZCk7XG4gICAgZy5saW5lVG8oeDEgKyB1eCAqIGVuZCwgeTEgKyB1eSAqIGVuZCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gICAgZCArPSBkYXNoTGVuICsgZ2FwTGVuO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FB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
